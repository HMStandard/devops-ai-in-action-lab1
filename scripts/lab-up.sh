#!/usr/bin/env bash
# Builds the lab, or brings it back after the Codespace was stopped.
# Safe to run as often as you like.
set -euo pipefail
cd "$(dirname "$0")/.."
LOG=/tmp/lab-up.log
exec 9>/tmp/lab-up.lock
flock -n 9 || { echo "The lab is already starting. Run: make wait"; exit 0; }
rm -f /dev/shm/lab-ready /dev/shm/lab-failed
exec > >(tee "$LOG" 9>&-) 2>&1
trap 'touch /dev/shm/lab-failed; echo; echo "LAB SETUP FAILED. Run: make up"; echo "If it fails twice, run: make reset   (full log: $LOG)"' ERR

step() { echo; echo "=== [$(date +%T)] $*"; }

# The guide comes first, so students can watch the hospital systems start.
# 9>&- : it must not hold the lock after this script ends
if ! curl -fs localhost:7000/api/links >/dev/null 2>&1; then
  setsid nohup python3 guide/server.py >/tmp/guide.log 2>&1 9>&- </dev/null &
fi

step "1/5 Docker"
for _ in $(seq 60); do docker info >/dev/null 2>&1 && break; sleep 1; done
docker info >/dev/null

step "2/5 Kubernetes cluster"
CREATED="$HOME/.lab-cluster-created"
if docker inspect devops-lab-control-plane >/dev/null 2>&1 && [ -f "$CREATED" ]; then
  docker start devops-lab-control-plane >/dev/null
  kind export kubeconfig --name devops-lab
else
  # Also clears a cluster whose first start was interrupted halfway
  kind delete cluster --name devops-lab >/dev/null 2>&1 || true
  kind create cluster --config cluster/kind.yaml --wait 120s
  touch "$CREATED"
fi
for _ in $(seq 90); do kubectl get --raw /readyz >/dev/null 2>&1 && break; sleep 2; done
kubectl wait --for=condition=Ready node --all --timeout=120s

step "3/5 AWS sandbox (Moto)"
if docker inspect aws-sandbox >/dev/null 2>&1; then
  docker start aws-sandbox >/dev/null
else
  # On the cluster's network, so pods can reach it as http://aws-sandbox:5000
  docker run -d --name aws-sandbox --network kind -p 127.0.0.1:4566:5000 motoserver/moto:5.2.7 >/dev/null
fi
for _ in $(seq 60); do curl -fs localhost:4566/moto-api/ >/dev/null && break; sleep 1; done
# The sandbox keeps its data in memory. If Terraform had created resources
# before a restart, create them again.
if [ -s infra/terraform.tfstate ] && grep -q aws_sqs_queue infra/terraform.tfstate \
   && ! awslocal sqs get-queue-url --queue-name appointment-reminders >/dev/null 2>&1; then
  echo "Restoring your Terraform resources..."
  { terraform -chdir=infra init -input=false && terraform -chdir=infra apply -auto-approve -input=false; } >/dev/null \
    || echo "Could not restore them. Fix the error above in infra/, then run: cd infra && terraform apply"
fi

step "4/5 Patient records, Argo CD and monitoring (the slow part, first time only)"
kubectl create namespace argocd --dry-run=client -o yaml | kubectl apply -f - >/dev/null
kubectl apply -f k8s/namespace.yaml >/dev/null
kubectl create namespace ehr --dry-run=client -o yaml | kubectl apply -f - >/dev/null
kubectl -n ehr create secret generic ehr-login --dry-run=client -o yaml \
  --from-literal=EHR_TOKEN=practice-token | kubectl apply -f - >/dev/null
kubectl -n hospital create secret generic appointment-api-logins --dry-run=client -o yaml \
  --from-literal=EHR_TOKEN=practice-token \
  --from-literal=AWS_ACCESS_KEY_ID=test --from-literal=AWS_SECRET_ACCESS_KEY=test \
  --from-literal=AWS_DEFAULT_REGION=us-east-1 | kubectl apply -f - >/dev/null

install_ehr() {
  if ! docker exec devops-lab-control-plane crictl images 2>/dev/null | grep -q 'ehr-api *lab'; then
    docker build -q -t ehr-api:lab ehr >/dev/null
    kind load docker-image ehr-api:lab --name devops-lab >/dev/null 2>&1
  fi
  kubectl apply -f cluster/ehr.yaml >/dev/null
}
install_argocd() {
  [ "$(kubectl get ns argocd -o jsonpath='{.metadata.labels.lab}')" = installed ] && return 0
  for try in 1 2 3; do
    kubectl apply -k cluster/argocd --server-side --force-conflicts >/dev/null \
      && kubectl label ns argocd lab=installed --overwrite >/dev/null && return 0
    echo "Argo CD install: retry $try"; sleep 5
  done
  return 1
}
install_monitoring() {
  # Grafana only accepts requests from its own web address
  local origin="${CODESPACE_NAME:-local}-3000.${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN:-app.github.dev}"
  if ! helm -n monitoring status monitoring 2>/dev/null | grep -q '^STATUS: deployed'; then
    for try in 1 2 3; do
      helm upgrade --install monitoring kube-prometheus-stack --version 96.9.4 \
        --repo https://prometheus-community.github.io/helm-charts \
        --namespace monitoring --create-namespace -f cluster/monitoring/values.yaml \
        --set-string "grafana.grafana\.ini.security.csrf_trusted_origins=$origin" >/dev/null && break
      [ "$try" = 3 ] && return 1
      echo "Monitoring install: retry $try"; sleep 5
    done
  fi
  kubectl apply -f cluster/monitoring/dashboard.yaml >/dev/null
}
install_ehr & e=$!
install_argocd & a=$!
install_monitoring & m=$!
failed=0
wait "$e" || failed=1
wait "$a" || failed=1
wait "$m" || failed=1   # wait for both, so a retry never overlaps
[ "$failed" = 0 ]

step "5/5 Waiting for everything to be ready"
kubectl -n ehr rollout status deploy/ehr-api --timeout=5m
kubectl -n argocd rollout status deploy/argocd-server deploy/argocd-repo-server --timeout=10m
kubectl -n argocd rollout status statefulset/argocd-application-controller --timeout=10m
kubectl -n monitoring rollout status deploy/monitoring-grafana deploy/monitoring-kube-prometheus-operator --timeout=10m
for _ in $(seq 120); do curl -fs localhost:9090/-/ready >/dev/null && break; sleep 2; done
curl -fs localhost:9090/-/ready >/dev/null

# Codespaces issues a new login after every restart. Private repositories need it.
if kubectl -n argocd get secret lab-repo >/dev/null 2>&1; then
  bash scripts/gitops.sh || echo "Run: make gitops"
fi

touch /dev/shm/lab-ready
echo
echo "=== LAB READY after ${SECONDS}s. Carry on in the lab guide (Ports tab, 7000)."
