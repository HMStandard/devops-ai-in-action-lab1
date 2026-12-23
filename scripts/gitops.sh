#!/usr/bin/env bash
# Points Argo CD at your own GitHub repository.
set -euo pipefail
cd "$(dirname "$0")/.."
url="$(git remote get-url origin)"
url="$(sed -E 's#^git@github.com:#https://github.com/#; s#https://[^@/]*@#https://#; s#(\.git)?/?$#.git#' <<<"$url")"
case "$url" in https://github.com/*/*) ;; *) echo "origin is not a GitHub repository: $url"; exit 1;; esac

# A private repository needs a login. Reuse the one Codespaces already has.
if ! GIT_TERMINAL_PROMPT=0 git -c credential.helper= ls-remote "$url" >/dev/null 2>&1; then
  if [ -z "${GITHUB_TOKEN:-}" ]; then
    echo "Argo CD cannot read $url. Make the repository public and run this again."; exit 1
  fi
  echo "Private repository: giving Argo CD this Codespace's temporary login."
  kubectl -n argocd create secret generic lab-repo --dry-run=client -o yaml \
    --from-literal=type=git --from-literal=url="$url" \
    --from-literal=username=x-access-token --from-file=password=<(printf %s "$GITHUB_TOKEN") \
    | kubectl apply -f - >/dev/null
  kubectl -n argocd label secret lab-repo argocd.argoproj.io/secret-type=repository --overwrite >/dev/null
fi
sed -i -E "s#^( *repoURL: ).*#\1$url#" gitops/argocd-app.yaml
kubectl apply -f gitops/argocd-app.yaml
echo "Argo CD now deploys the k8s/ folder of $url (branch $(sed -n "s/ *targetRevision: //p" gitops/argocd-app.yaml))."
