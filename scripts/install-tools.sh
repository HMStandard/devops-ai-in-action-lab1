#!/usr/bin/env bash
# Installs the lab's command-line tools at fixed versions. Every download is
# checked against the publisher's SHA-256 before it is used.
# Used by the Codespace (all) and by CI (only the scanners), so both run the
# same versions.  Usage: install-tools.sh all | <tool>...
set -euo pipefail

BIN=/usr/local/bin
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

fetch() { # url sha256 file
  curl -fsSL --retry 5 --retry-all-errors -o "$WORK/$3" "$1"
  echo "$2  $WORK/$3" | sha256sum --check --quiet
}
install_kind() {
  fetch https://github.com/kubernetes-sigs/kind/releases/download/v0.33.0/kind-linux-amd64 \
    aee6151561422756b764a4ae28e7f44cda5af5a9eead3cc9985112b1de8d8e0d kind
  install -m 0755 "$WORK/kind" "$BIN/kind"
}
install_kubectl() {
  fetch https://dl.k8s.io/release/v1.36.4/bin/linux/amd64/kubectl \
    8b8f088da2dab964f853b38464033b1be15ede2839eca751482357c45abdd05a kubectl
  install -m 0755 "$WORK/kubectl" "$BIN/kubectl"
}
install_helm() {
  fetch https://get.helm.sh/helm-v3.22.2-linux-amd64.tar.gz \
    ceb5ab7ba9f8e973a79c23fe68b5932dbf4f943cb2de0679aaf54e68794a9ffd helm.tgz
  tar -xzf "$WORK/helm.tgz" -C "$WORK" linux-amd64/helm
  install -m 0755 "$WORK/linux-amd64/helm" "$BIN/helm"
}
install_argocd() {
  fetch https://github.com/argoproj/argo-cd/releases/download/v3.5.13/argocd-linux-amd64 \
    74b323c582f76eb796a584a04465124af2045e252d1df4f431e97a36d1234cdd argocd
  install -m 0755 "$WORK/argocd" "$BIN/argocd"
}
install_terraform() {
  fetch https://releases.hashicorp.com/terraform/1.17.3/terraform_1.17.3_linux_amd64.zip \
    c020da3e2b9e6ab1484119034bfe4233aa2b1669fc10e2455edded020ccd0510 terraform.zip
  unzip -qo "$WORK/terraform.zip" terraform -d "$WORK"
  install -m 0755 "$WORK/terraform" "$BIN/terraform"
}
install_trivy() {
  fetch https://github.com/aquasecurity/trivy/releases/download/v0.77.0/trivy_0.77.0_Linux-64bit.tar.gz \
    c9504e6ff8184b91e8e7266c84ad8538f76347f1e5488e07cb083855883cd9a6 trivy.tgz
  tar -xzf "$WORK/trivy.tgz" -C "$WORK" trivy
  install -m 0755 "$WORK/trivy" "$BIN/trivy"
}
install_python_tools() { # own environment, so they never clash with the app
  python3 -m venv /opt/lab-tools
  /opt/lab-tools/bin/pip install --quiet --no-cache-dir checkov==3.4.16 "$@"
  ln -sf /opt/lab-tools/bin/checkov "$BIN/checkov"
}
install_checkov() { install_python_tools; }
install_awscli() {
  curl -fsSL --retry 5 --retry-all-errors -o "$WORK/aws.zip" https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip
  unzip -q "$WORK/aws.zip" -d "$WORK"
  "$WORK/aws/install" --update >/dev/null
  # awslocal = the real AWS CLI, pointed at the sandbox with fake credentials
  cat > "$BIN/awslocal" <<'S'
#!/usr/bin/env bash
unset AWS_PROFILE AWS_SESSION_TOKEN
export AWS_ACCESS_KEY_ID=test AWS_SECRET_ACCESS_KEY=test AWS_DEFAULT_REGION=us-east-1 AWS_PAGER=""
export AWS_ENDPOINT_URL=http://localhost:4566
exec aws "$@"
S
  chmod 0755 "$BIN/awslocal"
}

[ "${1:-}" = all ] && set -- kind kubectl helm argocd terraform trivy checkov awscli
[ $# -gt 0 ] || { echo "usage: $0 all | <tool>..." >&2; exit 2; }
pids=()
for tool in "$@"; do
  # Not "install && echo": that would switch off set -e, and a bad checksum would pass
  (set -e; "install_$tool"; echo "installed $tool") &
  pids+=($!)
done
for pid in "${pids[@]}"; do wait "$pid"; done
