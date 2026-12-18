#!/usr/bin/env bash
# W7-F7 · clean-directory build:all + release-check + publish rehearsal
#
# 用途：在干净临时目录复现「构建 → 发布前门禁 → 发布链」演练，不触碰真实发布仓库。
# 约束：不 push 真实远端、不部署、不读取真实 token；发布地址经临时 GIT_CONFIG_GLOBAL
#       重写到本地 bare 仓库，.publish-token 为 dummy 文本。
#
# 用法：
#   bash deliver/W7-F7/rehearsal.sh [--out <证据目录>]
#   环境变量：W7F7_WORK（默认 /tmp/w7f7-rehearsal）
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
OUT=""
while [ $# -gt 0 ]; do
  case "$1" in
    --out) OUT="${2:-}"; shift 2 ;;
    -h|--help) sed -n '1,20p' "$0"; exit 0 ;;
    *) echo "未知参数：$1" >&2; exit 2 ;;
  esac
done
if [ -z "$OUT" ]; then OUT="/tmp/w7f7-rehearsal-out"; fi
mkdir -p "$OUT"
OUT="$(cd "$OUT" && pwd)"

WORK="${W7F7_WORK:-/tmp/w7f7-rehearsal}"
case "$WORK" in
  ""|"/"|"/tmp"|"/home"|"/root"|"/workspace") echo "拒绝使用不安全的工作目录：$WORK" >&2; exit 2 ;;
esac

if [ ! -d "$ROOT/node_modules" ]; then
  echo "缺少 $ROOT/node_modules；先执行：ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci" >&2
  exit 2
fi

echo "[1/6] 准备干净目录：$WORK/build"
rm -rf -- "$WORK"
mkdir -p "$WORK/build"
(
  cd "$ROOT"
  tar \
    --exclude=./.git \
    --exclude=./node_modules \
    --exclude=./dist \
    --exclude=./dist-share \
    --exclude=./out \
    --exclude=./release \
    --exclude=./.trae-html-share-packages \
    --exclude=./.publish-token \
    -cf - .
) | tar -xf - -C "$WORK/build"
ln -s "$ROOT/node_modules" "$WORK/build/node_modules"
if [ -e "$WORK/build/dist" ] || [ -e "$WORK/build/dist-share" ]; then
  echo "干净目录准备失败：dist/dist-share 仍存在" >&2
  exit 2
fi

echo "[2/6] 准备本地 bare 发布仓库与 URL 重写（不触碰真实远端）"
git init --bare -b main "$WORK/publish.git" >/dev/null
mkdir -p "$WORK/seed/assets/voice/bgm" "$WORK/seed/assets/voice/sfx" "$WORK/seed/assets/music"
(
  cd "$WORK/seed"
  git init -b main >/dev/null
  git config user.name rehearse
  git config user.email rehearse@local
  printf 'forbidden bgm1\n' > assets/voice/bgm/bgm-1.mp3
  printf 'forbidden battle\n' > assets/voice/bgm/battle.mp3
  printf 'forbidden tiyuan\n' > assets/music/tiyuan-01.mp3
  printf 'keep ambient\n' > assets/voice/intro-amb.mp3
  printf 'keep chest\n' > assets/voice/sfx/chest_open.mp3
  printf '<!doctype html><title>old</title>\n' > index.html
  git add -A
  git commit -q -m "seed publish tree"
  git remote add origin "$WORK/publish.git"
  git push -q origin main
)
cat > "$WORK/gitconfig" <<EOF
[url "file://$WORK/publish.git"]
	insteadOf = ssh://git@ssh.github.com:443/Hangee-AI/xiuxian-little-game-.git
	insteadOf = https://x-access-token:rehearsal-dummy-token@github.com/Hangee-AI/xiuxian-little-game-.git
EOF
printf 'rehearsal-dummy-token\n' > "$WORK/build/.publish-token"

run_step() {
  local name="$1" rcfile="$2" log="$3"
  shift 3
  set +e
  "$@" > "$log" 2>&1
  local rc=$?
  set -e
  printf '\n%s_EXIT=%s\n' "$name" "$rc" >> "$log"
  printf '%s' "$rc" > "$rcfile"
  return "$rc"
}

echo "[3/6] build:all"
run_step BUILD_ALL "$WORK/build_all.rc" "$OUT/build-all.log" \
  env -C "$WORK/build" npm run build:all || { echo "build:all 失败，见 $OUT/build-all.log" >&2; exit 1; }

echo "[4/6] release-check"
run_step RELEASE_CHECK "$WORK/release_check.rc" "$OUT/release-check.log" \
  env -C "$WORK/build" node scripts/release-check.mjs || { echo "release-check 失败，见 $OUT/release-check.log" >&2; exit 1; }

echo "[5/6] publish.sh（本地 bare 重写）"
export GIT_CONFIG_NOSYSTEM=1
export GIT_CONFIG_GLOBAL="$WORK/gitconfig"
export GIT_TERMINAL_PROMPT=0
if ! run_step PUBLISH "$WORK/publish.rc" "$OUT/publish.log" \
  bash -c 'cd "$1" && bash scripts/publish.sh "rehearsal W7-F7 clean publish"' _ "$WORK/build"; then
  echo "publish 演练失败，见 $OUT/publish.log" >&2
  exit 1
fi
unset GIT_CONFIG_NOSYSTEM GIT_CONFIG_GLOBAL GIT_TERMINAL_PROMPT

echo "[6/6] 收集哈希与摘要"
mkdir -p "$WORK/published-tree"
git --git-dir="$WORK/publish.git" archive HEAD | tar -x -C "$WORK/published-tree"

python3 - "$ROOT" "$WORK" "$OUT" <<'PY'
import hashlib, json, os, subprocess, sys, datetime
root, work, out = sys.argv[1:4]

def read_rc(p):
    return int(open(p).read().strip())

def sha256(p):
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for chunk in iter(lambda: f.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()

def walk(base):
    n = b = 0
    for r, _, fs in os.walk(base):
        for f in fs:
            p = os.path.join(r, f)
            n += 1
            b += os.path.getsize(p)
    return n, b

def git(*args, cwd=None):
    return subprocess.check_output(['git', *args], cwd=cwd, text=True).strip()

dist = os.path.join(work, 'build', 'dist')
ptree = os.path.join(work, 'published-tree')
dist_n, dist_b = walk(dist)
pub_n, pub_b = walk(ptree)
key_files = [
    'index.html', 'scenes.js', 'scenes.html', 'pano.js', 'panorama.html',
    'shijing.js', 'shijing.html', 'yujian.js', 'yujian.html',
    'petal2d.js', 'dungeon.html', 'sw.js', 'pfx-lite.js',
]
key_hashes = {}
for rel in key_files:
    dp = os.path.join(dist, rel)
    pp = os.path.join(ptree, rel)
    key_hashes[rel] = {
        'dist_bytes': os.path.getsize(dp) if os.path.exists(dp) else None,
        'dist_sha256': sha256(dp) if os.path.exists(dp) else None,
        'published_sha256': sha256(pp) if os.path.exists(pp) else None,
        'match': (os.path.exists(dp) and os.path.exists(pp) and sha256(dp) == sha256(pp)),
    }
for extra in ['assets/index-CKKHFe_A.js', 'assets/index-C8bpnKBU.css', 'assets/gate-lite-CvrmtZB1.webp']:
    dp = os.path.join(dist, extra)
    key_hashes[extra] = {
        'dist_bytes': os.path.getsize(dp) if os.path.exists(dp) else None,
        'dist_sha256': sha256(dp) if os.path.exists(dp) else None,
    }

forbidden = [
    'assets/voice/bgm/bgm-1.mp3', 'assets/voice/bgm/bgm-2.mp3',
    'assets/voice/bgm/bgm-3.mp3', 'assets/voice/bgm/bgm-4.mp3',
    'assets/voice/bgm/bgm-5.mp3', 'assets/voice/bgm/bgm-6.mp3',
    'assets/voice/bgm/battle.mp3', 'assets/voice/bgm/ending.mp3',
    'assets/music/tiyuan-01.mp3', 'assets/voice/intro-a-full.mp3',
    'assets/voice/intro-b-full.mp3',
]
absences = {f: (not os.path.exists(os.path.join(ptree, f))) for f in forbidden}
keep = {f: os.path.exists(os.path.join(ptree, f)) for f in ['assets/voice/intro-amb.mp3', 'assets/voice/sfx/chest_open.mp3']}
endings_dir = os.path.join(ptree, 'assets', 'endings')
endings = sorted(os.listdir(endings_dir)) if os.path.isdir(endings_dir) else []

release_log = open(os.path.join(out, 'release-check.log'), encoding='utf-8', errors='replace').read()
publish_log = open(os.path.join(out, 'publish.log'), encoding='utf-8', errors='replace').read()
summary = {
    'task': 'W7-F7',
    'generated_at': datetime.datetime.now(datetime.timezone.utc).isoformat(),
    'source': {
        'root': root,
        'root_head': git('rev-parse', 'HEAD', cwd=root),
        'root_dirty': bool(git('status', '--porcelain', cwd=root)),
        'node': subprocess.check_output(['node', '-v'], text=True).strip(),
        'npm': subprocess.check_output(['npm', '-v'], text=True).strip(),
    },
    'rehearsal': {
        'work_dir': work,
        'local_publish_repo': os.path.join(work, 'publish.git'),
        'publish_head': git('--git-dir=' + os.path.join(work, 'publish.git'), 'rev-parse', 'HEAD'),
        'publish_commit_subject': git('--git-dir=' + os.path.join(work, 'publish.git'), 'log', '-1', '--format=%s'),
    },
    'steps': {
        'build_all': {'exit': read_rc(os.path.join(work, 'build_all.rc')), 'log': os.path.join(out, 'build-all.log')},
        'release_check': {
            'exit': read_rc(os.path.join(work, 'release_check.rc')),
            'log': os.path.join(out, 'release-check.log'),
            'pass_lines': release_log.count('\nPASS ') + (1 if release_log.startswith('PASS ') else 0),
            'fail_lines': release_log.count('\nFAIL ') + (1 if release_log.startswith('FAIL ') else 0),
        },
        'publish': {'exit': read_rc(os.path.join(work, 'publish.rc')), 'log': os.path.join(out, 'publish.log')},
    },
    'dist': {'files': dist_n, 'bytes': dist_b},
    'published_tree': {
        'files': pub_n,
        'bytes': pub_b,
        'endings_count': len(endings),
        'endings': endings,
        'forbidden_audio_absent': absences,
        'forbidden_audio_all_absent': all(absences.values()),
        'keep_files_present': keep,
        'keep_files_all_present': all(keep.values()),
    },
    'key_hashes': key_hashes,
    'publish_log_tail': publish_log.strip().splitlines()[-12:],
}
with open(os.path.join(out, 'rehearsal-summary.json'), 'w', encoding='utf-8') as f:
    json.dump(summary, f, ensure_ascii=False, indent=2)
    f.write('\n')
print(json.dumps({
    'build_all_exit': summary['steps']['build_all']['exit'],
    'release_check_exit': summary['steps']['release_check']['exit'],
    'publish_exit': summary['steps']['publish']['exit'],
    'dist': summary['dist'],
    'published_tree': {k: summary['published_tree'][k] for k in ['files', 'bytes', 'endings_count', 'forbidden_audio_all_absent', 'keep_files_all_present']},
    'publish_head': summary['rehearsal']['publish_head'],
}, ensure_ascii=False, indent=2))
PY

echo "完成：证据输出 $OUT"
