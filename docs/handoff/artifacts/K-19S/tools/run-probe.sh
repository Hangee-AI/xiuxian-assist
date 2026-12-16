#!/usr/bin/env bash
set -e
DIST="$1"; OUT="$2"; PAGES="${3:-index.html,灵墟.html,scenes.html,shijing.html,yujian.html,dungeon.html,panorama.html,petal2d.html,abyss.html,backhill.html,secret-realm.html,viewer.html,walk.html,model.html,jindeng.html,petal3d.html}"
PORT=9333
node /tmp/k19s/static-server.mjs "$DIST" 5299 > /tmp/k19s/server.log 2>&1 &
SPID=$!
rm -rf /tmp/k19s/profile
/opt/google/chrome/chrome --headless=new --no-sandbox --disable-gpu --disable-dev-shm-usage --mute-audio --remote-debugging-port=$PORT --user-data-dir=/tmp/k19s/profile --window-size=1440,900 --enable-unsafe-swiftshader --use-gl=angle --use-angle=swiftshader --ignore-gpu-blocklist about:blank > /tmp/k19s/chrome.log 2>&1 &
CPID=$!
trap 'kill $SPID $CPID 2>/dev/null || true' EXIT
for i in $(seq 1 30); do curl -s http://127.0.0.1:$PORT/json/version >/dev/null && break; sleep 0.5; done
curl -s -o /dev/null -w "server-check:%{http_code}\n" http://127.0.0.1:5299/index.html
node /tmp/k19s/probe.mjs $PORT http://127.0.0.1:5299 "$OUT" "$PAGES"
