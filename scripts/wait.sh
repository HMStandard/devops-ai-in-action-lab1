#!/usr/bin/env bash
# Shows setup progress until the lab is ready.
echo "Waiting for the lab. The first start takes several minutes..."
last=""
for _ in $(seq 1200); do
  [ -f /dev/shm/lab-ready ] && { echo "The lab is ready."; exit 0; }
  [ -f /dev/shm/lab-failed ] && { tail -n 15 /tmp/lab-up.log; echo "Setup failed. Run: make up"; exit 1; }
  now="$(grep '^===' /tmp/lab-up.log 2>/dev/null | tail -n 1)"
  [ "$now" != "$last" ] && { echo "$now"; last="$now"; }
  sleep 1
done
echo "Still not ready after 20 minutes. Run: make up"; exit 1
