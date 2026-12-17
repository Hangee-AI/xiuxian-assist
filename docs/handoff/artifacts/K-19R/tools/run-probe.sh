#!/usr/bin/env bash
set -e
DIST="$1"
OUT="$2"
PAGES="$3"
PORT=9333
node /tmp/k19r/static-server.mjs "$DIST" 5299 > /tmp/k19r/server.log 2>&1 &
SPID=$!
rm -rf /tmp/k19r/profile2
/opt/google/chrome/chrome --headless=new --no-sandbox --disable-gpu --disable-dev-shm-usage --mute-audio --remote-debugging-port=$PORT --user-data-dir=/tmp/k19r/profile2 --window-size=1440,900 --enable-unsafe-swiftshader --use-gl=angle --use-angle=swiftshader --ignore-gpu-blocklist about:blank > /tmp/k19r/chrome.log 2>&1 &
CPID=$!
trap 'kill $SPID $CPID 2>/dev/null || true' EXIT
for i in $(seq 1 20); do curl -s http://127.0.0.1:$PORT/json/version >/dev/null && break; sleep 0.5; done
curl -s -o /dev/null -w "server-check:%{http_code}\n" http://127.0.0.1:5299/index.html
node /tmp/k19r/probe.mjs $PORT http://127.0.0.1:5299 "$OUT" "$PAGES"
