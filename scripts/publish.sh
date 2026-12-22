#!/usr/bin/env bash
# 一键发布：校验 -> 打包 -> 同步 dist-share -> 提交 -> push
# Cloudflare Pages 监听 main，push 后约 1 分钟生效：https://xiuxian1-a10.pages.dev/
# 用法：bash scripts/publish.sh "提交说明"
set -e

export PATH="/c/Users/18007/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/node/bin:$PATH"
export GIT_TERMINAL_PROMPT=0

cd "$(dirname "$0")/.."
ROOT="$(pwd)"

# R-27 A-04：支持 `bash scripts/publish.sh "msg" --verify-live`（或把 --verify-live 放第一个参数）：
# 推送成功后自动跑 scripts/verify-live.mjs 等 CF 生效并核对 index hash / webVersion / scenes.js sha1 / 关键页。
VERIFY_LIVE=0
for a in "$@"; do [ "$a" = "--verify-live" ] && VERIFY_LIVE=1; done
if [ "$1" = "--verify-live" ]; then MSG="${2:-同步最新构建产物}"; else MSG="${1:-同步最新构建产物}"; fi

# W6-18 / P0-2：历史 9 项禁止音频清单（与 scripts/pack.mjs 保持一致；release-check 校验 9 项一致）。
# R-21 H4（2026-12-19）起本脚本实际口径改为 R21_FORBIDDEN_AUDIO：
#   - 旧 8 首 BGM（bgm-1..6 / battle / ending）按用户裁决回旧，不再禁止；
#   - 两条 intro 整段旁白 + intro-amb + intro-a/b.mp4 回补（H3 进场 CG 要用）；
#   - W7 的 5 首 .ogg 与 24 条 sfx-*.ogg 全部剔除（文件保留在源树，不进发布树）。
# R-21 H4 追加：intro-a-full.mp3 / intro-b-full.mp3 已从禁音名单移除（H3 旁白要进发布包）。
# intro-amb.mp3 为项目脚本合成（scripts/make-ambient.py），保留。
FORBIDDEN_AUDIO="assets/voice/bgm/bgm-1.mp3 assets/voice/bgm/bgm-2.mp3 assets/voice/bgm/bgm-3.mp3 assets/voice/bgm/bgm-4.mp3 assets/voice/bgm/bgm-5.mp3 assets/voice/bgm/bgm-6.mp3 assets/voice/bgm/battle.mp3 assets/voice/bgm/ending.mp3 assets/music/tiyuan-01.mp3"
R21_FORBIDDEN_AUDIO="assets/voice/bgm/theme-title-01.ogg assets/voice/bgm/bgm-gate-01.ogg assets/voice/bgm/bgm-main-01.ogg assets/voice/bgm/bgm-backhill-01.ogg assets/voice/bgm/bgm-tribulation-01.ogg assets/music/tiyuan-01.mp3"
R21_REQUIRED_AUDIO="assets/voice/bgm/bgm-1.mp3 assets/voice/bgm/bgm-2.mp3 assets/voice/bgm/bgm-3.mp3 assets/voice/bgm/bgm-4.mp3 assets/voice/bgm/bgm-5.mp3 assets/voice/bgm/bgm-6.mp3 assets/voice/bgm/battle.mp3 assets/voice/bgm/ending.mp3 assets/voice/intro-a-full.mp3 assets/voice/intro-b-full.mp3 assets/voice/intro-amb.mp3 assets/voice/sfx/chest_open.mp3 assets/video/intro-a.mp4 assets/video/intro-b.mp4"
# R-21 H2/H4：标题字体 3 套 + 既有 Noto 子集 + 各自 OFL 原文（共 4 woff2 + 4 LICENSE）
R21_FONT_FILES="NotoSerifSC-subset.woff2 MaShanZheng-subset.woff2 ZCOOLXiaoWei-subset.woff2 LXGWWenKai-subset.woff2 LICENSE-NotoSerifSC.txt LICENSE-MaShanZheng.txt LICENSE-ZCOOLXiaoWei.txt LICENSE-LXGWWenKai.txt"

# 并发保护：两个 AI 不能同时发布，否则会互相覆盖构建产物。
# 用 mkdir 的原子性做锁；锁超过 10 分钟视为残留，自动清掉。
LOCK="$ROOT/../.publish.lock"
if ! mkdir "$LOCK" 2>/dev/null; then
  AGE=$(( $(date +%s) - $(stat -c %Y "$LOCK" 2>/dev/null || echo 0) ))
  if [ "$AGE" -gt 600 ]; then
    echo "  发现 10 分钟前的旧锁（可能上次崩了），清掉重来"
    rm -rf "$LOCK"
    mkdir "$LOCK" 2>/dev/null || { echo "  拿不到发布锁，放弃"; exit 1; }
  else
    echo "  别人正在发布（锁 ${AGE}s），等 12 秒再试一次…"
    sleep 12
    mkdir "$LOCK" 2>/dev/null || { echo "  仍被占用，本次不发布"; exit 1; }
  fi
fi
trap 'rm -rf "$LOCK"' EXIT

echo "[1/5] 语法校验 src/*.js"
for f in src/*.js; do node --check "$f"; done

echo "[2/5] 打包"
# 剑狱首屏 pfx-lite.js：缺失时线上会被 SPA 回退成 200 text/html，先产出再打进 dist
node scripts/build-pixelfx.mjs
node scripts/build-viewer-test.mjs
# 后山秘境（纯代码 3D 五景）：独立构建脚本，产物落 根 shijing.js / dist/shijing.js / dist/shijing.html
if [ -f scripts/build-shijing.mjs ]; then
  echo "  构建后山秘境（纯代码五景）"
  node scripts/build-shijing.mjs
fi
# 云游（3D 御剑外景）：独立构建脚本，产物落 根 yujian.js / dist/yujian.js / dist/yujian.html
if [ -f scripts/build-yujian.mjs ]; then
  echo "  构建云游（3D 御剑外景）"
  node scripts/build-yujian.mjs
fi
# 风回原（2D 御风长卷）：独立构建脚本，产物落 根 petal2d.js / dist/petal2d.js / dist/petal2d.html
if [ -f scripts/build-petal2d.mjs ]; then
  echo "  构建风回原（御风长卷 2D）"
  node scripts/build-petal2d.mjs
fi

echo "[3/5] 同步 dist-share（页面 + 素材）"
# W6-21：干净工作区没有 dist-share，先建目录再拷贝（否则 cp 直接 exit 1）
mkdir -p "$ROOT/dist-share"
cp dist/scenes.html dist/scenes.js dist/panorama.html dist/pano.js dist-share/
cp dist-share/panorama.html dist-share/index.html
# A-18F：主游戏移动端补丁样式 + 网页版离线 SW + 剑狱 pixelfx
for f in scenes-mobile-fix.css sw.js pfx-lite.js; do
  [ -f "dist/$f" ] && cp -f "dist/$f" dist-share/
done
# 后山秘境页：shijing.html + shijing.js 一起进发布目录（未交付时可缺席，不阻塞原有发布）
for f in shijing.html shijing.js petal2d.html petal2d.js; do
  [ -f "dist/$f" ] && cp -f "dist/$f" dist-share/
done
# 云游页：yujian.html + yujian.js 一起进发布目录（未交付时可缺席，不阻塞原有发布）
if [ -f dist/yujian.html ] && [ -f dist/yujian.js ]; then
  cp -f dist/yujian.html dist/yujian.js dist-share/
fi
# R25 样张（预览）：七载命簿独立页 + UI 原型两页 + 它们引用的 ./src/ui-r25* 样式/脚本
for f in r25-play.html ui-r25.html ui-lab.html ui-r25-review.html; do
  [ -f "$ROOT/$f" ] && cp -f "$ROOT/$f" "$ROOT/dist-share/$f"
done
mkdir -p "$ROOT/dist-share/src"
for f in ui-r25.css ui-r25.js ui-r25-routes.js; do
  [ -f "$ROOT/src/$f" ] && cp -f "$ROOT/src/$f" "$ROOT/dist-share/src/$f"
done
# R23-D1 音效试听页（24 类 × 3 候选；只作试听，不接入主流程）
if [ -f "$ROOT/docs/review/audio-audition/index.html" ] && [ -d "$ROOT/docs/review/audio-audition/audio" ]; then
  rm -rf "$ROOT/dist-share/audio-audition"
  mkdir -p "$ROOT/dist-share/audio-audition"
  for f in index.html MANIFEST.md choices.md; do
    [ -f "$ROOT/docs/review/audio-audition/$f" ] && cp -f "$ROOT/docs/review/audio-audition/$f" "$ROOT/dist-share/audio-audition/$f"
  done
  cp -Rf "$ROOT/docs/review/audio-audition/audio" "$ROOT/dist-share/audio-audition/audio"
fi
# 字体子集：shijing.html / 根 fonts.js / H2 标题页都会引用；H-07 起源 + H2 标题字体在 public/assets/fonts，兼容旧根路径
FONT_SRC="$ROOT/public/assets/fonts"
[ -f "$FONT_SRC/NotoSerifSC-subset.woff2" ] || FONT_SRC="$ROOT/assets/fonts"
if [ -d "$FONT_SRC" ]; then
  mkdir -p "$ROOT/dist-share/assets/fonts"
  for f in $R21_FONT_FILES; do
    [ -f "$FONT_SRC/$f" ] && cp -f "$FONT_SRC/$f" "$ROOT/dist-share/assets/fonts/$f"
  done
fi
# W6-15：第三方许可全文随发布树分发（根目录 + dist-share）
[ -f "$ROOT/THIRD_PARTY_LICENSES.txt" ] && cp -f "$ROOT/THIRD_PARTY_LICENSES.txt" "$ROOT/dist-share/"
# app-version.json 以根为准（含 webVersion；此前 dist-share 里的旧副本缺少 webVersion 导致线上口径不一致）
[ -f "$ROOT/app-version.json" ] && cp -f "$ROOT/app-version.json" "$ROOT/dist-share/"
# 只补发布目录里缺的：里面的图是压到显示尺寸的（pano 294KB vs 源码 1.2MB），
# 用 cp -r 整目录覆盖会把线上体积撑大四倍
# W6-15：补 endings（H-04X 8 张结局 CG；此前白名单遗漏导致发布树/线上缺失）
for d in beasts npc pano scenes cg art video voice hero endings; do
  src="public/assets/$d"
  dst="dist-share/assets/$d"
  [ -d "$src" ] || continue
  mkdir -p "$dst"
  # 发布目录不放大图源文件：*-v3.png 与 keyart-v3-*.png 是源图母版，页面只引用 .jpg/.webp（H-03W/H-03）
  (cd "$src" && find . -type f ! -name '*-v3.png' ! -name 'keyart-v3-*.png') | while read -r f; do
    # R-21 H4：W7 的 5 首 .ogg 与 sfx-*.ogg 不进入 dist-share；旧 8 首 + intro-full 回补
    rel="$d/${f#./}"
    case "$rel" in
      voice/bgm/theme-title-01.ogg|voice/bgm/bgm-gate-01.ogg|voice/bgm/bgm-main-01.ogg|voice/bgm/bgm-backhill-01.ogg|voice/bgm/bgm-tribulation-01.ogg|voice/sfx/sfx-*.ogg|music/tiyuan-01.mp3)
        continue ;;
    esac
    # K-16：scenes 下的 PNG 是源绘稿，运行时只用同名 JPG/WebP，不进发布包
    if [ "$d" = "scenes" ] && [[ "$f" == *.png ]]; then continue; fi
    if [ ! -f "$dst/$f" ]; then
      mkdir -p "$(dirname "$dst/$f")"
      cp "$src/$f" "$dst/$f"
      echo "  + assets/$d/$f"
    fi
  done
done
# W7-K1：用 dist 里已瘦身的资源（WebP / 重压 BGM / 剪掉的派生）覆盖发布目录，
# 保证发布树与运行时引用一致（源目录 public/ 保留原始素材）。
for d in scenes cg npc endings textures voice; do
  if [ -d "$ROOT/dist/assets/$d" ]; then
    rm -rf "$ROOT/dist-share/assets/$d"
    mkdir -p "$ROOT/dist-share/assets/$d"
    cp -r "$ROOT/dist/assets/$d/." "$ROOT/dist-share/assets/$d/"
  fi
done
# K-16：清掉旧发布目录里可能残留的未引用场景源图 PNG
find "$ROOT/dist-share/assets/scenes" -maxdepth 1 -name '*.png' -delete 2>/dev/null || true
# R-21 H4：清掉 dist-share 里可能遗留的 W7 ogg / sfx-*.ogg（旧 8 首 + intro-full 回补）
for f in $R21_FORBIDDEN_AUDIO; do rm -f "$ROOT/dist-share/$f"; done
find "$ROOT/dist-share/assets/voice/sfx" -maxdepth 1 -name 'sfx-*.ogg' -delete 2>/dev/null || true
# R-21 H4 / H3：回补旧 8 首 BGM、两条 intro 旁白、intro-amb 与进场 CG 视频（dist-share 必须有）
for rel in $R21_REQUIRED_AUDIO; do
  if [ -f "$ROOT/public/$rel" ]; then
    mkdir -p "$ROOT/dist-share/$(dirname "$rel")"
    cp -f "$ROOT/public/$rel" "$ROOT/dist-share/$rel"
  fi
done

# 首页轻量动态背景是替换过的版本：旧发布目录里已有同名文件，
# 上面「只补缺失」不会覆盖，必须显式同步，否则线上继续用 388KB 老版。
mkdir -p "$ROOT/dist-share/assets/scenes"
cp -f "$ROOT/public/assets/scenes/gate-lite.webp" "$ROOT/dist-share/assets/scenes/gate-lite.webp"

# H-03W 起首页主视觉是 keyart-v3-a：旧发布目录里已有同名文件，
# 上面「只补缺失」不会覆盖，必须显式同步，否则源图更新后线上继续用旧版。
mkdir -p "$ROOT/dist-share/assets/scenes/resp"
cp -f "$ROOT/public/assets/scenes/resp/keyart-v3-a-960.webp" "$ROOT/dist-share/assets/scenes/resp/keyart-v3-a-960.webp"
cp -f "$ROOT/public/assets/scenes/resp/keyart-v3-a-1600.webp" "$ROOT/dist-share/assets/scenes/resp/keyart-v3-a-1600.webp"
cp -f "$ROOT/public/assets/scenes/resp/keyart-v3-a-960.jpg" "$ROOT/dist-share/assets/scenes/resp/keyart-v3-a-960.jpg"
cp -f "$ROOT/public/assets/scenes/resp/keyart-v3-a-1600.jpg" "$ROOT/dist-share/assets/scenes/resp/keyart-v3-a-1600.jpg"
cp -f "$ROOT/public/assets/scenes/keyart-v3-a.jpg" "$ROOT/dist-share/assets/scenes/keyart-v3-a.jpg"
# W7-B8F：标题页三帧接 B1 keyart（public/assets/art/w7/），旧发布目录同样必须显式覆盖同步。
mkdir -p "$ROOT/dist-share/assets/art/w7"
cp -f "$ROOT/public/assets/art/w7/keyart-title-16x9.webp" "$ROOT/dist-share/assets/art/w7/keyart-title-16x9.webp"
cp -f "$ROOT/public/assets/art/w7/keyart-title-16x9.jpg" "$ROOT/dist-share/assets/art/w7/keyart-title-16x9.jpg"
cp -f "$ROOT/public/assets/art/w7/keyart-title-9x16.webp" "$ROOT/dist-share/assets/art/w7/keyart-title-9x16.webp"
cp -f "$ROOT/public/assets/art/w7/keyart-title-9x16.jpg" "$ROOT/dist-share/assets/art/w7/keyart-title-9x16.jpg"
cp -f "$ROOT/public/assets/art/w7/keyart-yujian-16x9.webp" "$ROOT/dist-share/assets/art/w7/keyart-yujian-16x9.webp"
cp -f "$ROOT/public/assets/art/w7/keyart-yujian-16x9.jpg" "$ROOT/dist-share/assets/art/w7/keyart-yujian-16x9.jpg"
cp -f "$ROOT/public/assets/art/w7/keyart-yujian-9x16.webp" "$ROOT/dist-share/assets/art/w7/keyart-yujian-9x16.webp"
cp -f "$ROOT/public/assets/art/w7/keyart-yujian-9x16.jpg" "$ROOT/dist-share/assets/art/w7/keyart-yujian-9x16.jpg"
cp -f "$ROOT/public/assets/art/w7/keyart-backhill-16x9.webp" "$ROOT/dist-share/assets/art/w7/keyart-backhill-16x9.webp"
cp -f "$ROOT/public/assets/art/w7/keyart-backhill-16x9.jpg" "$ROOT/dist-share/assets/art/w7/keyart-backhill-16x9.jpg"
cp -f "$ROOT/public/assets/art/w7/keyart-backhill-9x16.webp" "$ROOT/dist-share/assets/art/w7/keyart-backhill-9x16.webp"
cp -f "$ROOT/public/assets/art/w7/keyart-backhill-9x16.jpg" "$ROOT/dist-share/assets/art/w7/keyart-backhill-9x16.jpg"

# 发布目录里不放大件：world 点云 + glb 只有一个 3D 彩蛋页用得上，
# 但它们会让每次 push 都超时（历史上就是这么把仓库撑到 200MB+ 的）。
rm -rf dist-share/assets/world
find dist-share/assets -maxdepth 1 -name '*.glb' -delete 2>/dev/null || true
# 同格式重编码瘦身（幂等：清单里处理过的会跳过，新增素材才会转）
python scripts/slim-release.py || echo "  跳过瘦身（python 不可用）"
du -sh dist-share

echo "[4/5] 准备发布目录"
PORT="$ROOT/../.publish-tree"
SSH_URL="ssh://git@ssh.github.com:443/Hangee-AI/xiuxian-little-game-.git"
SSH_CMD='ssh -o StrictHostKeyChecking=accept-new -o ConnectTimeout=15 -p 443'
HTTPS_URL="https://x-access-token:$(cat "$ROOT/.publish-token")@github.com/Hangee-AI/xiuxian-little-game-.git"
# 留住上一轮的 .publish-tree：远端 70MB，反复删了重拉在国内网络下常断在半路。
# 只做 fetch + reset；拿不到远端基底就直接放弃，绝不把空树 force push 上去。
# 国内 github.com:443 常被重置，ssh.github.com:443 更稳：克隆先走 SSH，失败再退 https。
if [ ! -d "$PORT/.git" ]; then
  rm -rf "$PORT"
  for i in 1 2 3; do
    echo "  首次拉取远端基底（第 $i 次 · SSH）"
    GIT_SSH_COMMAND="$SSH_CMD" timeout 300 git clone -q --depth 1 "$SSH_URL" "$PORT" && break
    rm -rf "$PORT"
    echo "  SSH 不通，退回 token https 再试"
    GIT_TERMINAL_PROMPT=0 timeout 300 git clone -q --depth 1 "$HTTPS_URL" "$PORT" && break
    rm -rf "$PORT"
    sleep 4
  done
fi

echo "[5/5] 推送发布仓库（先合入对方最新，再叠加本次构建，避免互相覆盖）"
cd "$PORT" 2>/dev/null || { echo "  发布目录没准备好，放弃"; exit 1; }
[ -d .git ] || { echo "  拉不到远端基底，放弃发布"; exit 1; }
git config user.name lead
git config user.email lead@local
git config http.postBuffer 524288000
# 关键：先把远程 main 拉下来当基底，否则 force push 会把对方刚发的成果冲掉。
# 但仓库很大，fetch 常因 pack 超时中断；若 ls-remote 看到远端 HEAD 与本地一致，
# 说明浅克隆拿到的就是同一基底，没必要再拉一遍。
BASE_OK=0
REMOTE_HEAD="$(timeout 60 git ls-remote origin refs/heads/main 2>/dev/null | awk 'NR==1{print $1}')"
[ -z "$REMOTE_HEAD" ] && REMOTE_HEAD="$(GIT_SSH_COMMAND="$SSH_CMD" timeout 60 git ls-remote "$SSH_URL" refs/heads/main 2>/dev/null | awk 'NR==1{print $1}')"
LOCAL_HEAD="$(git rev-parse HEAD 2>/dev/null || true)"
if [ -n "$REMOTE_HEAD" ] && [ "$REMOTE_HEAD" = "$LOCAL_HEAD" ]; then
  echo "  远端基底与本地一致（${LOCAL_HEAD:0:8}），跳过 fetch 与 reset"
  BASE_OK=1
else
  for i in 1 2 3; do timeout 180 git fetch origin main 2>/dev/null && { BASE_OK=1; break; }; sleep 3; done
  if [ "$BASE_OK" = "1" ]; then
    git reset --hard origin/main
  else
    echo "  https fetch 不通，改走 SSH fetch"
    for i in 1 2; do
      if SSH_FETCH_OUT=$(GIT_SSH_COMMAND="$SSH_CMD" timeout 300 git fetch "$SSH_URL" main 2>&1); then
        git reset --hard FETCH_HEAD
        BASE_OK=1
        break
      fi
      printf '%s\n' "$SSH_FETCH_OUT" | tail -2
      sleep 3
    done
  fi
fi
[ "$BASE_OK" = "1" ] || { echo "  远端基底不可用，放弃发布"; exit 1; }
# 叠加本次构建产物（路径用绝对地址，因为当前已在 $PORT 内）
# 首页必须用 Vite 的 dist/index.html：远端 main 当前就是 hash 版入口。
# dist-share/index.html 是 panorama 入口（pano.js），覆盖上去会把线上打回旧版。
cp -f "$ROOT/dist/index.html" "$PORT/index.html"
cp -f "$ROOT/dist-share/scenes.html" "$ROOT/dist-share/panorama.html" \
      "$ROOT/dist-share/scenes.js" "$ROOT/dist-share/pano.js" "$ROOT/dist-share/robots.txt" \
      "$ROOT/dist-share/app-version.json" "$PORT/" 2>/dev/null || true
[ -f "$ROOT/dist-share/THIRD_PARTY_LICENSES.txt" ] && cp -f "$ROOT/dist-share/THIRD_PARTY_LICENSES.txt" "$PORT/"
# A-18F：移动端补丁样式 / 离线 SW / pfx-lite.js 必须落在站点根目录（与 scenes.html / dungeon.html 同层）
for f in scenes-mobile-fix.css sw.js pfx-lite.js; do
  for d in "$ROOT/dist-share" "$ROOT/dist"; do
    if [ -f "$d/$f" ]; then cp -f "$d/$f" "$PORT/$f"; break; fi
  done
done
# 后山秘境页（可选：交付后才有）
# 后山秘境 / 风回原（可选：交付后才有）
# 云游页 yujian.html/yujian.js 同样要在根目录（此前遗漏，线上 /yujian.html 会落到 SPA 回退页）
for f in shijing.html shijing.js petal2d.html petal2d.js yujian.html yujian.js r25-play.html ui-r25.html ui-lab.html ui-r25-review.html; do
  [ -f "$ROOT/dist-share/$f" ] && cp -f "$ROOT/dist-share/$f" "$PORT/"
done
if [ -d "$ROOT/dist-share/src" ]; then
  mkdir -p "$PORT/src"
  cp -f "$ROOT/dist-share/src/"* "$PORT/src/"
fi
if [ -d "$ROOT/dist-share/audio-audition" ]; then
  rm -rf "$PORT/audio-audition"
  cp -Rf "$ROOT/dist-share/audio-audition" "$PORT/audio-audition"
fi
# 只同步 Vite index.html 真正引用的 assets。
# 不能用 index-*.js 通配：dist/assets 里堆着多轮构建的历史 hash，
# 全拷会把旧包一起推上线。
grep -oE '(src|href)="\./assets/[^"]+"' "$ROOT/dist/index.html" |
  sed -E 's/.*"(\.\/assets\/[^"]+)"/\1/' |
  sort -u |
  while read -r ref; do
    rel="${ref#./}"
    mkdir -p "$PORT/$(dirname "$rel")"
    cp -f "$ROOT/dist/$rel" "$PORT/$rel"
  done
# 剑狱：dist-share 的 dungeon.html 是 11 月旧版；以 dist/ 的当次构建为准。
# 主游戏 scenes.js 用 iframe ./dungeon.html 进剑狱，线上缺这个文件会 404。
[ -f "$ROOT/dist/dungeon.html" ] && cp -f "$ROOT/dist/dungeon.html" "$PORT/dungeon.html"
[ -f "$ROOT/_headers" ] && cp -f "$ROOT/_headers" "$PORT/"
mkdir -p "$PORT/assets"
# W6-18 / P0-3：白名单补 endings（H-04X 8 张结局 CG；此前遗漏导致线上全部 SPA 回退）
for d in npc beasts pano scenes cg art video voice music fonts hero endings; do
  [ -d "$ROOT/dist-share/assets/$d" ] && cp -r "$ROOT/dist-share/assets/$d" "$PORT/assets/"
done
# R-21 H4：远端基底可能残留 W7 ogg / sfx-*.ogg，显式删除；旧 8 首 + intro 回补
for f in $R21_FORBIDDEN_AUDIO; do rm -f "$PORT/$f"; done
find "$PORT/assets/voice/sfx" -maxdepth 1 -name 'sfx-*.ogg' -delete 2>/dev/null || true
for rel in $R21_REQUIRED_AUDIO; do
  if [ -f "$ROOT/public/$rel" ]; then
    mkdir -p "$PORT/$(dirname "$rel")"
    cp -f "$ROOT/public/$rel" "$PORT/$rel"
  fi
done
# R-21 H2/H4：标题字体与 OFL 原文必须同步进发布树（4 woff2 + 4 LICENSE）
for f in $R21_FONT_FILES; do
  if [ -f "$FONT_SRC/$f" ]; then
    mkdir -p "$PORT/assets/fonts"
    cp -f "$FONT_SRC/$f" "$PORT/assets/fonts/$f"
  fi
done
# 剑狱素材从 dist/ 取（build-viewer-test 已同步 public/assets 全部，含重绘的 hero3_graded/hero3_meowa）。
# dist-share/assets/dungeon 是旧版且缺重绘，不能用。
if [ -d "$ROOT/dist/assets/dungeon" ]; then
  mkdir -p "$PORT/assets"
  cp -r "$ROOT/dist/assets/dungeon" "$PORT/assets/"
  # 发布仓库 .git 超过 200MB 会让 Cloudflare 构建失败：mp4 与 _old 一律不上线。
  find "$PORT/assets/dungeon" -type f \( -iname '*.mp4' -o -path '*/_old/*' \) -delete 2>/dev/null || true
fi
# 生图提示词是给美术看的，不必挂到线上
rm -f "$PORT/assets/cg/PROMPTS.txt"
# 3D 彩蛋页用的 abyss 批次属于另一路 3D 工作，体量大且由 3D 单独处理，
# 不随本发布上线（沿用「发布目录不放大件 3D」的策略）。
find "$PORT/assets/pano" -name 'abyss-*' -delete 2>/dev/null || true

# R-21 H4：发布树不得残留 W7 ogg / sfx-*.ogg；旧 8 首 + intro 必须齐全
FORBIDDEN_LEFT=""
for f in $R21_FORBIDDEN_AUDIO; do
  if [ -e "$PORT/$f" ]; then FORBIDDEN_LEFT="$FORBIDDEN_LEFT $f"; fi
done
SFX_LEFT="$(find "$PORT/assets/voice/sfx" -maxdepth 1 -name 'sfx-*.ogg' -print 2>/dev/null | tr '\n' ' ')"
if [ -n "$FORBIDDEN_LEFT" ] || [ -n "$SFX_LEFT" ]; then
  echo "  [阻断] 发布树仍含 W7 下线音频（R-21 H4），已中止：" >&2
  for f in $FORBIDDEN_LEFT $SFX_LEFT; do echo "    $f" >&2; done
  exit 1
fi
REQUIRED_MISSING=""
for f in $R21_REQUIRED_AUDIO; do
  if [ ! -e "$PORT/$f" ]; then REQUIRED_MISSING="$REQUIRED_MISSING $f"; fi
done
if [ -n "$REQUIRED_MISSING" ]; then
  echo "  [阻断] 发布树缺少 R-21 H4 回补音频/CG，已中止：" >&2
  for f in $REQUIRED_MISSING; do echo "    $f" >&2; done
  exit 1
fi
FONT_MISSING=""
for f in $R21_FONT_FILES; do
  if [ ! -e "$PORT/assets/fonts/$f" ]; then FONT_MISSING="$FONT_MISSING assets/fonts/$f"; fi
done
if [ -n "$FONT_MISSING" ]; then
  echo "  [阻断] 发布树缺少 R-21 H2/H4 字体或 OFL 许可，已中止：" >&2
  for f in $FONT_MISSING; do echo "    $f" >&2; done
  exit 1
fi
# W6-18 / P0-3：构建断言——dist 存在的 assets/endings/* 必须全部进发布树（W7 起含 webp，至少 8 个文件）
if [ -d "$ROOT/dist/assets/endings" ]; then
  ENDING_TOTAL=0
  ENDING_MISSING=""
  for f in "$ROOT/dist/assets/endings"/*; do
    [ -f "$f" ] || continue
    ENDING_TOTAL=$((ENDING_TOTAL + 1))
    b="$(basename "$f")"
    if [ ! -f "$PORT/assets/endings/$b" ]; then ENDING_MISSING="$ENDING_MISSING assets/endings/$b"; fi
  done
  if [ "$ENDING_TOTAL" -lt 8 ] || [ -n "$ENDING_MISSING" ]; then
    echo "  [阻断] 结局 CG 拷贝不完整（dist=$ENDING_TOTAL，至少 8，缺失：${ENDING_MISSING:-无}）" >&2
    exit 1
  fi
fi
du -sh "$PORT"
git add -A
git diff --cached --quiet && echo "  没有改动" || git commit -q -m "$MSG"
# github.com:443 在国内经常连不上，但 ssh.github.com:443 是通的。
# 先走 SSH（本机 ~/.ssh 里已有 key），失败再退回 token 的 https。
PUSHED=0
# 注意：不能用 `if git push ... | tail -3` 判断成败——管道的退出码是 tail 的，永远为 0，
# 推送失败也会被当成成功。先把输出收进变量，再看整条命令自己的退出码。
echo "  尝试 SSH 推送（ssh.github.com:443）"
if SSH_OUT=$(GIT_SSH_COMMAND="$SSH_CMD" timeout 300 git push -f "$SSH_URL" HEAD:main 2>&1); then
  PUSHED=1
fi
printf '%s\n' "$SSH_OUT" | tail -3
if [ "$PUSHED" = "0" ]; then
  echo "  SSH 不通，退回 https（token）"
  if HTTPS_OUT=$(timeout 300 git push -f origin HEAD:main 2>&1); then PUSHED=1; fi
  printf '%s\n' "$HTTPS_OUT" | tail -3
fi
if [ "$PUSHED" = "1" ]; then
  echo "完成。Cloudflare Pages 约 1 分钟后生效：https://xiuxian1-a10.pages.dev/"
  if [ "$VERIFY_LIVE" = "1" ]; then
    echo "[verify-live] 等待 CF 生效并核对线上版本（最多 240s）…"
    node scripts/verify-live.mjs --wait 240 || { echo "  [verify-live] 线上核对未通过，请看上面的 FAIL 行"; exit 1; }
  fi
else
  echo "  推送失败：github.com:443 与 ssh.github.com:443 都不通，稍后重试"
  exit 1
fi
