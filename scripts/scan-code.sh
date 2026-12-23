#!/usr/bin/env bash
# Scans Terraform, the Dockerfile and the Kubernetes files. CI runs this too.
set -euo pipefail
cd "$(dirname "$0")/.."
exec checkov --config-file .checkov.yaml
