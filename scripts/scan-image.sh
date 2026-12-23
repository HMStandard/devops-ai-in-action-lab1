#!/usr/bin/env bash
# Fails if the image has HIGH or CRITICAL vulnerabilities that have a fix.
set -euo pipefail
cd "$(dirname "$0")/.."   # so that .trivyignore is found
exec trivy image --scanners vuln --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 \
  --db-repository ghcr.io/aquasecurity/trivy-db:2,public.ecr.aws/aquasecurity/trivy-db:2 \
  --no-progress "${1:?Usage: scan-image.sh image:tag}"
