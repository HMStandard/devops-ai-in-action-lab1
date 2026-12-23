#!/usr/bin/env bash
# Checks your work for one step. Usage: make check STEP=2
cd "$(dirname "$0")/.."
fails=0
t() { # description, hint, command...
  local d="$1" h="$2"; shift 2
  if "$@" >/dev/null 2>&1; then echo "  PASS  $d"; else echo "  FAIL  $d"; echo "        Hint: $h"; fails=$((fails+1)); fi
}
sh_() { bash -c "$1"; }
prom() { curl -fsG localhost:9090/api/v1/query --data-urlencode "query=$1" | jq -e '.data.result | length > 0'; }
app() { kubectl -n argocd get application appointment-api -o json | jq -e "$1"; }

# Remove the "no past times" rule from a copy of the app. A useful test must now fail.
past_slot_test() {
  local d; d="$(mktemp -d)"; cp app/*.py "$d"
  sed -i 's/^        if datetime.fromisoformat.*<= datetime.now.*:$/        if False:/' "$d/main.py"
  python -m pytest -q -p no:cacheprovider "$d"; [ $? -eq 1 ]
}

# Must answer SHUT. An error in kubectl does not count as a locked gate.
back_gate_shut() {
  kubectl -n hospital exec deploy/appointment-api -- python -c "
import socket
try:
    socket.create_connection(('1.1.1.1', 443), 4); print('OPEN')
except OSError:
    print('SHUT')" | grep -q SHUT
}

case "${1:-}" in
1) t "Kubernetes node is ready" "run: make up" sh_ "kubectl get nodes | grep -qw Ready"
   t "Argo CD answers" "run: make up" curl -fs localhost:8080/healthz
   t "Patient records system answers" "run: make up" curl -fs localhost:8090/health
   t "Grafana answers" "run: make up" curl -fs localhost:3000/api/health
   t "AWS sandbox answers" "run: make up" awslocal sts get-caller-identity
   t "All unit tests pass" "run: python -m pytest app" python -m pytest -q app
   t "A test covers times that have already passed" "add the test from AI Checkpoint 1 to app/test_main.py" past_slot_test ;;
2) t "Security scan of the code passes" "run: make scan-code" bash scripts/scan-code.sh
   t "S3 bucket exists" "run terraform apply in infra/" sh_ "awslocal s3 ls | grep -q rgh-patient-documents"
   t "S3 bucket blocks public access" "run terraform apply in infra/" \
     sh_ 'awslocal s3api get-public-access-block --bucket "$(terraform -chdir=infra output -raw s3_bucket_name)" | jq -e ".PublicAccessBlockConfiguration.BlockPublicPolicy"'
   t "SQS queue exists" "run terraform apply in infra/" awslocal sqs get-queue-url --queue-name appointment-reminders
   t "After 5 failed reads, reminders go to a dead-letter queue" "add the dead-letter queue (maxReceiveCount = 5) in infra/main.tf and run terraform apply" \
     sh_ "awslocal sqs get-queue-attributes --queue-url http://localhost:4566/123456789012/appointment-reminders --attribute-names RedrivePolicy | jq -e '.Attributes.RedrivePolicy | fromjson | (.maxReceiveCount | tonumber) == 5'"
   t "ECR repository exists" "run terraform apply in infra/" awslocal ecr describe-repositories --repository-names appointment-api ;;
3) t "Image appointment-api:v1.0.0 is built" "run: docker build -t appointment-api:v1.0.0 app" docker image inspect appointment-api:v1.0.0
   t "Image does not run as root" "check the USER line in app/Dockerfile" \
     sh_ "[ \"\$(docker image inspect -f '{{.Config.User}}' appointment-api:v1.0.0)\" = 10001 ]"
   t "Image has no fixable HIGH/CRITICAL vulnerabilities" "run: make scan-image" bash scripts/scan-image.sh appointment-api:v1.0.0
   t "Image is loaded in the cluster" "run: kind load docker-image appointment-api:v1.0.0 --name devops-lab" \
     sh_ "docker exec devops-lab-control-plane crictl images | grep -E 'appointment-api +v1.0.0'" ;;
4) t "Argo CD is connected to your repository" "run: make gitops" app '.spec.source.repoURL | contains("YOUR_") | not'
   t "Argo CD: Synced" "open Argo CD and read the error on the application" app '.status.sync.status == "Synced"'
   t "Argo CD: Healthy" "run: kubectl get pods -n hospital" app '.status.health.status == "Healthy"'
   t "Two pods are ready" "run: kubectl get pods -n hospital" \
     sh_ "[ \"\$(kubectl -n hospital get deploy appointment-api -o jsonpath='{.status.readyReplicas}')\" = 2 ]"
   t "A booking works and its reminder reaches the queue" "did you finish Step 2? run: kubectl logs -n hospital deploy/appointment-api" \
     python3 scripts/patients.py once ;;
5) t "You tested the gate with a risky change" "do the first part of the chapter: USER root on the branch risky-change" \
     sh_ "git log --all -S'USER root' --oneline -- app/Dockerfile | grep -q ."
   t "Your Dockerfile runs as non-root again" "restore USER 10001" sh_ "grep -E '^USER' app/Dockerfile | tail -1 | grep -q 10001"
   t "Security scan of the code passes" "run: make scan-code" bash scripts/scan-code.sh
   t "Outgoing traffic is restricted" "add an Egress policy to k8s/networkpolicy.yaml, push, wait for Argo CD" \
     sh_ "kubectl -n hospital get networkpolicy appointment-api -o json | jq -e '.spec.policyTypes | index(\"Egress\")'"
   t "Pods cannot reach the internet" "the Egress policy must allow only DNS and ports 8090 and 5000" \
     back_gate_shut
   t "Booking still works" "the Egress policy must allow DNS (53), the patient records system (8090) and the AWS sandbox (5000)" \
     python3 scripts/patients.py once ;;
6) t "Prometheus collects your booking numbers" "run: make traffic, then wait 30 seconds" prom 'appointments_booked_total'
   t "Prometheus loaded the SlowBookings alert" "push k8s/prometheusrule.yaml and wait for Argo CD" \
     sh_ "curl -fs localhost:9090/api/v1/rules | jq -e '[.data.groups[].rules[].name] | index(\"SlowBookings\")'"
   t "You released the slow version" "set INSURANCE_CHECK_SECONDS to \"1\", commit and push" \
     sh_ "git log -S'value: \"1\"' --oneline -- k8s/deployment.yaml | grep -q ."
   t "The alert noticed the slow bookings" "release the slow version again, run: make traffic SECS=300, and watch the alert. Still nothing? Compare your rule with solutions/step6_prometheusrule.yaml" \
     prom 'max_over_time(ALERTS{alertname="SlowBookings"}[1d])'
   t "The slow release was rolled back" "set INSURANCE_CHECK_SECONDS back to \"0\" with git revert, push, wait for Argo CD" \
     sh_ "kubectl -n hospital get deploy appointment-api -o json | jq -e '.spec.template.spec.containers[0].env[] | select(.name==\"INSURANCE_CHECK_SECONDS\").value == \"0\"'"
   t "Argo CD: Synced and Healthy" "open Argo CD and read the status" app '.status.sync.status == "Synced" and .status.health.status == "Healthy"' ;;
*) echo "Usage: make check STEP=1   (1 to 6)"; exit 2 ;;
esac
echo
if [ $fails -eq 0 ]; then echo "Step $1 complete."; else echo "$fails check(s) to fix."; exit 1; fi
