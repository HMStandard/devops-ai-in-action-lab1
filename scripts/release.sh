#!/usr/bin/env bash
# Tests, builds, scans and loads a new version, then updates the Kubernetes
# manifest. Nothing is deployed until you push the manifest to Git.
set -euo pipefail
cd "$(dirname "$0")/.."
v="${1:-}"; v="${v#v}"
[[ "$v" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo "Usage: make release VERSION=1.1.0"; exit 2; }
image="appointment-api:v$v"
echo "== Test";  python -m pytest -q app
echo "== Build"; docker build -q -t "$image" app
echo "== Scan";  bash scripts/scan-image.sh "$image"
echo "== Load into the cluster"; kind load docker-image "$image" --name devops-lab
sed -i -E "s#image: appointment-api:.*#image: $image#; /name: APP_VERSION/{n;s#value: .*#value: \"$v\"#}" k8s/deployment.yaml
echo; git --no-pager diff --stat -- k8s
echo "Version $v is ready, but not released yet. It goes live when you push k8s/ to Git."
