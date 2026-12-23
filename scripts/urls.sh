#!/usr/bin/env bash
# Prints the lab's web addresses and logins.
url() {
  if [ -n "${CODESPACE_NAME:-}" ]; then
    echo "https://${CODESPACE_NAME}-$1.${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN:-app.github.dev}"
  else echo "http://localhost:$1"; fi
}
pw="$(kubectl -n argocd get secret argocd-initial-admin-secret -o jsonpath='{.data.password}' 2>/dev/null | base64 -d)"
echo "Lab guide        $(url 7000)"
echo "Booking website  $(url 8000)"
echo "Patient records  $(url 8090)/docs"
echo "Argo CD          $(url 8080)      user: admin   password: ${pw:-not ready yet}"
echo "Grafana          $(url 3000)/d/appointment-api      user: admin   password: devops-lab"
echo "Prometheus       $(url 9090)/alerts"
