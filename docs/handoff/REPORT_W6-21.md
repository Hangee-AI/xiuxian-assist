# REPORT_W6-21 · 修 W6-20 复验缺陷：publish.sh 干净工作区 + pack.mjs 禁止音频过滤

- **碰热文件：是**（`scripts/publish.sh`、`scripts/release-check.mjs`；`TASKS_MULTI_AGENT.md` 列为热文件；另改 `scripts/pack.mjs`）
- 日期：2026-12-18（Asia/Shanghai）
- 基线：`lingxu/integration` @ `f6a0c2d`
- 分支：`deliver/W6-21`
- 依据：`docs/handoff/REPORT_W6-20.md`（从 `origin/deliver/W6-20` 读取，基线树内尚未合入该报告）、`docs/handoff/REPORT_W6-18.md`
- 边界：未改 `src/`、`index.html`、`scenes.html`、`vite.config.js`、`main`、`public/`；未碰真实发布仓库、未部署、未 push `main`、未 force；未提交 `node_modules/`、`dist/`、`release/`；token 仅用临时 `GIT_ASKPASS`（Username→`x-access-token`，Password→PAT），`.git/config` 无 `credential.helper`。

---

## 1. 结论摘要

| 项 | 状态 | 说明 |
|---|---|---|
| W6-20 缺陷：干净工作区无 `dist-share` 时 `publish.sh:60` exit 1 | **已修** | 第 3 步开头补 `mkdir -p "$ROOT/dist-share"`；另在 `gate-lite` 显式覆盖前补 `mkdir -p "$ROOT/dist-share/assets/scenes"`。逐项排查第 3 步其余 `cp` 目标，均有前置建目录或已有目录。 |
| `pack.mjs` 未做禁止音频过滤 | **已修** | 新增与 `publish.sh` 同口径的 11 路径 `FORBIDDEN_AUDIO` 数组，`copyFile`/`copyDir` 双重跳过；`intro-amb.mp3` 保留。 |
| `release-check` 缺清单一致性断言 | **已加** | 新增 1 条 `pack.mjs 与 publish.sh 禁止音频清单一致（11 个）`，解析两处清单并排序比对；`release:check` 由 37 PASS 升为 **38 PASS / 0 FAIL**。 |
| 干净临时目录完整发布演练 | **通过** | 无 `dist-share` 起跑 `publish.sh` exit 0；发布树 `assets/endings` 8 个、11 个禁止音频全部 ABSENT、`intro-amb.mp3` 与 `chest_open.mp3` PRESENT。 |
| 注入 `bgm-1.mp3` 阻断演练 | **通过** | `verify-rights-ledger --strict --publish-tree` 与 `release-day-check --publish-tree` 均 exit 1，并列出 `assets/voice/bgm/bgm-1.mp3`。 |
| 回归门禁 | **通过** | `release:check` 38 PASS / 0 FAIL；`verify-rights-ledger` exit 0（130/130，100.00%）；`node --check` checked=751 fail=0；`validate-content` exit 0（ERROR 0 · WARN 2）；`bash -n publish.sh` 通过。 |

---

## 2. 改动文件

| 文件 | 改动 |
|---|---|
| `scripts/publish.sh` | 第 3 步开头新增 `mkdir -p "$ROOT/dist-share"`（修干净工作区 `cp ... dist-share/` 直接 exit 1）；`gate-lite` 覆盖同步前新增 `mkdir -p "$ROOT/dist-share/assets/scenes"`。 |
| `scripts/pack.mjs` | 新增 `FORBIDDEN_AUDIO` 11 路径数组与 `forbiddenAudio` Set；`copyFile` 命中直接返回、`copyDir` 命中跳过子项（覆盖 `voice/bgm/*`、`music/tiyuan-01.mp3`、`voice/intro-a/b-full.mp3`）；`intro-amb.mp3` 不在清单内。 |
| `scripts/release-check.mjs` | 新增 1 条断言：从 `publish.sh` 的 `FORBIDDEN_AUDIO="..."` 与 `pack.mjs` 的 `const FORBIDDEN_AUDIO = [...]` 提取路径，排序比对且要求各 11 个；不一致时列出差异。 |

未改：`src/`、`index.html`、`scenes.html`、`vite.config.js`、`main`、`public/`、线上发布树。

### 2.1 `publish.sh` 第 3 步「先拷贝后建目录」排查

逐项核对第 3 步所有 `cp` 目标目录：

| 位置 | 目标 | 结论 |
|---|---|---|
| 第 3 步开头 `cp dist/scenes.html ... dist-share/` | `dist-share/` | **原缺陷**：无 `mkdir -p`，已补。 |
| 字体子集 `cp ... dist-share/assets/fonts/` | `dist-share/assets/fonts` | 前一行已有 `mkdir -p`，正常。 |
| 素材循环 `cp "$src/$f" "$dst/$f"` | `dist-share/assets/<d>` 及子目录 | 循环内已有 `mkdir -p "$dst"` 与 `mkdir -p "$(dirname "$dst/$f")"`，正常。 |
| `gate-lite.webp` 显式覆盖 | `dist-share/assets/scenes` | 原依赖素材循环间接建目录；已补显式 `mkdir -p`，消除顺序依赖。 |
| `keyart-v3-a` 响应式覆盖 | `dist-share/assets/scenes/resp`、`dist-share/assets/scenes` | 前面已有 `mkdir -p "$ROOT/dist-share/assets/scenes/resp"`，父目录同时成立，正常。 |
| `THIRD_PARTY_LICENSES.txt`、根页面、SW/补丁样式 | `dist-share/` | 已由第 3 步开头的 `mkdir -p "$ROOT/dist-share"` 保证，正常。 |

---

## 3. 干净临时目录发布演练（自测）

演练目录：`/tmp/w621/build`（从工作区复制，排除 `.git`/`node_modules`/`dist`/`dist-share`/`out`，`node_modules` 软链到工作区；起跑前确认 `dist-share` **不存在**）。

演练隔离：

- 本地 bare 仓库：`/tmp/w621/xiuxian-little-game-.git`，初始 `main`（`f051236e`）预置 11 个禁止音频 + `intro-amb.mp3` + `chest_open.mp3` + 旧 `index.html`。
- 演练 worktree 的 `public/assets` 同时预置 11 个禁止音频 + `intro-amb.mp3`（`dist/assets` 构建后实测含 11 个禁止音频，模拟最坏情况）。
- 通过进程级 `GIT_CONFIG_COUNT/KEY/VALUE` 将 `publish.sh` 硬编码的 SSH/HTTPS 发布地址重写到本地 bare 的 `file://` 地址，未改 `publish.sh` 的发布地址；`.publish-token` 为临时 dummy 文件。
- 未触碰真实发布仓库、未部署。

### 3.1 无 `dist-share` 起跑 `publish.sh`

```bash
cd /tmp/w621/build
rm -rf dist-share   # before_dist_share=absent
bash scripts/publish.sh "rehearsal W6-21"
# PUBLISH_EXIT=0
```

关键结果：

```text
[3/5] 同步 dist-share（页面 + 素材）
  + assets/voice/./intro-amb.mp3
  + assets/voice/./sfx/chest_open.mp3
  + assets/endings/./ending-*.jpg（8 个）
...
[5/5] 推送发布仓库（先合入对方最新，再叠加本次构建，避免互相覆盖）
  远端基底与本地一致（f051236e），跳过 fetch 与 reset
To file:///tmp/w621/xiuxian-little-game-.git
   f051236..31f7b63  HEAD -> main
完成。
```

提交后本地 bare `main`（`31f7b63e`）实测：

```text
assets/endings 计数 = 8
  assets/endings/ending-ascend-v1.jpg
  assets/endings/ending-ascend-v1-portrait.jpg
  assets/endings/ending-fall-v1.jpg
  assets/endings/ending-fall-v1-portrait.jpg
  assets/endings/ending-passing-v1.jpg
  assets/endings/ending-passing-v1-portrait.jpg
  assets/endings/ending-retire-v1.jpg
  assets/endings/ending-retire-v1-portrait.jpg
```

```text
ABSENT  assets/voice/bgm/bgm-1.mp3
ABSENT  assets/voice/bgm/bgm-2.mp3
ABSENT  assets/voice/bgm/bgm-3.mp3
ABSENT  assets/voice/bgm/bgm-4.mp3
ABSENT  assets/voice/bgm/bgm-5.mp3
ABSENT  assets/voice/bgm/bgm-6.mp3
ABSENT  assets/voice/bgm/battle.mp3
ABSENT  assets/voice/bgm/ending.mp3
ABSENT  assets/music/tiyuan-01.mp3
ABSENT  assets/voice/intro-a-full.mp3
ABSENT  assets/voice/intro-b-full.mp3
PRESENT assets/voice/intro-amb.mp3
PRESENT assets/voice/sfx/chest_open.mp3
```

`dist-share` 同样：11 个禁止音频全部 ABSENT；`assets/voice/intro-amb.mp3`（22 B 占位）与 `assets/voice/sfx/chest_open.mp3`（31,077 B 真实文件）存在；`dist-share/assets/endings` 8 个。

### 3.2 注入 `bgm-1.mp3`：两处阻断均 exit 1

从提交后的 bare `main` 克隆干净树 `/tmp/w621/clean-tree`，复制为 `/tmp/w621/inject-tree` 后仅加入 `assets/voice/bgm/bgm-1.mp3`：

```bash
cd /tmp/w621/build
node scripts/verify-rights-ledger.mjs --strict --publish-tree /tmp/w621/inject-tree
# VRL_INJECT_EXIT=1
# stderr:
# 发布树含 1 个未授权音频（P0-2，须移除后重建）：
#   - assets/voice/bgm/bgm-1.mp3

node scripts/release-day-check.mjs --phase pre-1h --skip-tests --no-online \
  --publish-tree /tmp/w621/inject-tree --json
# RDC_INJECT_EXIT=1
# RIGHTS-01 status=FAIL
# detail: 发布树含 1 个未授权音频（P0-2，须从发布树移除后重建）：assets/voice/bgm/bgm-1.mp3
```

干净树对照：`RIGHTS-01` 为 PASS（`已检查 /tmp/w621/clean-tree / dist-share：不含 11 个未授权音频；intro-amb 保留`），`verify-rights-ledger` 的 `forbidden_publish_audio.ok=true`；`--strict` 整体仍 exit 1 系既有 `compliance_pass=false` / `G-04,G-06,G-08` 未闭环，与本次改动无关。

### 3.3 `pack.mjs` 过滤实测（同一临时树）

在 `/tmp/w621/build` 按 W6-20 方式补齐轻量 clone 缺失占位（`assets/manifest.js`、6 个 GLB、`gate-v2.jpg`、序章 mp4、world pano、空目录占位）后执行 `node scripts/pack.mjs`：

- `PACK_EXIT=0`，产出 `out/灵墟-local-2026-12-18.zip`。
- 打包前 `dist/assets` 实测含 11 个禁止音频；zip 内 11 个路径全部 **ABSENT**。
- zip 内 `dist/assets/voice/intro-amb.mp3`、`dist/assets/voice/sfx/chest_open.mp3` 均 **PRESENT**。
- zip 内 `dist/assets/endings/*` 恰好 **8 个**。

---

## 4. 工作区复跑结果

环境：Linux / Node v22.23.4 / npm 10.9.9；`ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci` exit 0（423 packages）。为 `release:check` 从演练临时树复制了 `dist/` 与根 `yujian.js`（均不提交，检查后已清理）。

| 命令 | 结果 | 证据摘要 |
|---|---|---|
| `npm run release:check` | **exit 0** | **38 PASS / 0 FAIL「全部通过」**；含新增 `PASS pack.mjs 与 publish.sh 禁止音频清单一致（11 个） · 11 个路径一致` |
| `node scripts/verify-rights-ledger.mjs` | **exit 0** | `pass:true`，130/130，一致率 100.00%；`forbidden_publish_audio.ok=true`（无发布树/`dist-share` 命中） |
| 全量 `node --check`（`git ls-files '*.js' '*.mjs' '*.cjs'`） | **exit 0** | `checked=751 fail=0` |
| `bash -n scripts/publish.sh` | **exit 0** | 语法通过 |
| `node scripts/validate-content.mjs` | **exit 0** | `ERROR 0 · WARN 2`，全绿 |

---

## 5. 待 lead 定 / 未做

- **待 lead 定**：W6-20 提到的 `metrics:gate`（P0-1）路线仍待拍板，本卡未动。
- **待 lead 执行**：真实发布树/线上重建与 `L-02` 发布树台账重生成；`G-04`/`G-08` 外部回执与签收；本卡不碰真实发布仓库、不部署。
- **未做**：未改 `L-02-rights-ledger.json` / `L-02-publish-tree-ledger.json`；未改 `src/`、`main`、`public/`；未提交 `node_modules/`、`dist/`、`out/`。
