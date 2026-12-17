#!/usr/bin/env bash
set -e
OUT="$1"; PORT=9335
rm -rf /tmp/k19r/profile-sw2
/opt/google/chrome/chrome --headless=new --no-sandbox --disable-gpu --disable-dev-shm-usage --mute-audio --remote-debugging-port=$PORT --user-data-dir=/tmp/k19r/profile-sw2 --window-size=1440,900 about:blank > /tmp/k19r/chrome-sw2.log 2>&1 &
CPID=$!
trap 'kill $CPID 2>/dev/null || true' EXIT
for i in $(seq 1 20); do curl -s http://127.0.0.1:$PORT/json/version >/dev/null && break; sleep 0.5; done
node /tmp/k19r/sw-probe2.mjs $PORT "$OUT"
