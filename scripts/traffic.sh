#!/usr/bin/env bash
# Sends orders for a number of seconds. Usage: traffic.sh [seconds]
items=(gpu-node k8s-cluster db-server); end=$((SECONDS + ${1:-60})); ok=0; bad=0
echo "Sending orders for ${1:-60} seconds..."
while [ $SECONDS -lt $end ]; do
  if curl -fs -m 10 -o /dev/null -X POST localhost:8000/orders -H 'Content-Type: application/json' \
    -d "{\"item\":\"${items[RANDOM % 3]}\",\"quantity\":1}"; then ok=$((ok+1)); else bad=$((bad+1)); fi
  sleep 0.2
done
echo "Accepted: $ok   Failed: $bad"; [ "$ok" -gt 0 ]
