#!/usr/bin/env bash
# A-18R 一键复跑（只读，不改源码）
# 依赖：Node 22 + python3(playwright, pillow, numpy) + 本机 Chrome；
#       esbuild@0.28.2 / three@0.170.0（临时目录安装，勿装进仓库）。
# 用法：
#   bash deliver/A-18R/scripts/run_all.sh /workspace/repo /tmp/a18r /tmp/a18r-deps/node_modules
set -euo pipefail
REPO="${1:-/workspace/repo}"
OUT="${2:-/tmp/a18r}"
DEPS="${3:-/tmp/a18r-deps/node_modules}"
PORT_AFTER="${PORT_AFTER:-8812}"
PORT_BEFORE="${PORT_BEFORE:-8813}"
# 避开 4042 / 3003（按任务要求）
if [ "$PORT_AFTER" = "4042" ] || [ "$PORT_AFTER" = "3003" ] || [ "$PORT_BEFORE" = "4042" ] || [ "$PORT_BEFORE" = "3003" ]; then
  echo "拒绝使用保留端口 4042/3003" >&2; exit 2
fi
node "$REPO/deliver/A-18R/scripts/build_sites.mjs" --repo "$REPO" --before-ref 8f0f71f --after-ref HEAD --out "$OUT" --deps "$DEPS"
( cd "$OUT/site-after" && python3 -m http.server "$PORT_AFTER" --bind 127.0.0.1 >/tmp/a18r-http-after.log 2>&1 ) &
PID_A=$!
( cd "$OUT/site-before" && python3 -m http.server "$PORT_BEFORE" --bind 127.0.0.1 >/tmp/a18r-http-before.log 2>&1 ) &
PID_B=$!
trap 'kill $PID_A $PID_B 2>/dev/null || true' EXIT
sleep 1
python3 "$REPO/deliver/A-18R/scripts/audit_a18r.py" --after "http://127.0.0.1:$PORT_AFTER" --before "http://127.0.0.1:$PORT_BEFORE" --out "$REPO/deliver/A-18R"
python3 "$REPO/deliver/A-18R/scripts/check_panel_overlay.py" --after "http://127.0.0.1:$PORT_AFTER" --before "http://127.0.0.1:$PORT_BEFORE" --out "$REPO/deliver/A-18R/results"
python3 "$REPO/deliver/A-18R/scripts/make_report.py"
echo "复跑完成：$REPO/deliver/A-18R/results + shots"
