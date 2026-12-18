# REPORT_W6-20 · W6-17 三条 P0 独立复验与 1.0-rc 发布判定

- 日期：2026-12-18（Asia/Shanghai）
- 基线：`lingxu/integration` @ `f6a0c2d`（LX-INT21，已并 W6-18 / W6-19）
- 分支：`deliver/W6-20`（只提交本报告；未改 `src/`、未改 `main`、未改任何源码/脚本/内容）
- 独立复跑：新克隆仓库 → `npm ci` → 在独立 worktree 重建 `dist` → 临时 bare 仓库做发布演练 → 本地静态服务探测；不采信前序报告数字。
- 边界：未碰真实发布仓库、未部署、未 push `main`；token 仅用临时 `GIT_ASKPASS`（Username→`x-access-token`，Password→PAT），已确认 `.git/config` 无 `credential.helper`。

---

## 0. 结论摘要

| 项 | 独立复验结果 | 是否可判关闭 |
|---|---|---|
| **P0-3 结局 CG** | `publish.sh` 第 3 步（`scripts/publish.sh:87`）与第 5 步（`scripts/publish.sh:227`）白名单均含 `endings`；演练中 8 张 CG 全部进入 `dist-share` 与发布树；`pack.mjs:81` 也把 8 张打进本地包；本地静态服务 8 路径全部 `200 image/jpeg`（127–152 KB）。**但**：干净 clone 无 `dist-share` 时 `publish.sh:60` 直接 `cp ... dist-share/` 失败 exit 1（全脚本没有 `mkdir -p dist-share`）。 | **脚本层基本通过，但有 1 个可复现缺陷（见 §1.6）；线上/真实发布树未重建 → P0-3 尚未真正关闭（lead）** |
| **P0-2 未授权音频** | 临时发布树基底预置 11 个禁止音频 + `intro-amb`，并把 11 个禁止音频同时塞进 `public/assets` 模拟最坏情况：`publish.sh` 第 3 步跳过/清理（`scripts/publish.sh:94-112`）、第 5 步从发布树删除（`:231`）并做残留断言（`:247-255`）；提交后的发布树 11 个全部 ABSENT，`intro-amb.mp3` / `chest_open.mp3` PRESENT。注入 1 个 `bgm-1.mp3` 后：`verify-rights-ledger --strict --publish-tree` exit 1 且 stderr/JSON 列出路径；`release-day-check --phase pre-1h --skip-tests --no-online --publish-tree` 的 `RIGHTS-01` FAIL 并列出路径、整体 exit 1。 | **脚本/门禁层通过；真实发布树与 L-02 台账未重建，`G-06` 仍 BLOCKED → P0-2 尚未真正关闭（lead）** |
| **`test-fates`** | 独立复跑 **87 PASS / 0 FAIL**，exit 0。W6-19 的修法是修测试模拟（补答必答卡），不改产品逻辑；断言未放宽，命格差异在 `@7` 真实出现（剑骨 `a2e8_tofu_rope` / 药人 `rv_meet`）。**结论：站得住，未掩盖真实产品问题**（§3 有语义核对与残留说明）。 | **可判关闭（P1-1）** |
| **`metrics:gate`** | 独立复跑 **exit 1，22/25 FAIL**：`322,508` 字（目标 324,488）、纯读 `59` 分（目标 60–90）、280 世 `11/12` 缺 `out`；未改它。 | **仍 FAIL（P0-1）；改口径 vs 补内容/修可达性两条路线代价见 §4** |
| **最终判定** | **当前基线不可以发布 1.0-rc（No-Go）**。即使把 B 栏（只能 lead/用户关的动作）全部视为已完成，团队侧仍有 `publish.sh` 缺 `mkdir -p dist-share` 的缺陷，且 P0-1 的路线（改口径签字或修 `out`/补内容）尚未拍板落地。 | **No-Go** |

---

## 1. P0-3 结局 CG 复验（临时 bare 仓库演练）

### 1.1 独立构建（不采信前序数字）

在独立 worktree `/tmp/w620/build`（detached `f6a0c2d`）执行 `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all`，exit 0：

```text
dist 文件数：151
dist 字节数：34,409,683
dist/assets/endings：8 个文件
  ending-ascend-v1.jpg / ending-ascend-v1-portrait.jpg
  ending-fall-v1.jpg / ending-fall-v1-portrait.jpg
  ending-passing-v1.jpg / ending-passing-v1-portrait.jpg
  ending-retire-v1.jpg / ending-retire-v1-portrait.jpg
```

`dist/assets/endings` 8 个文件名与 `public/assets/endings` 一致。

### 1.2 演练隔离方式

- 临时 bare：`/tmp/w620/xiuxian-little-game-.git`（初始 `main` 为 `/tmp/w620/base`，预置 11 个禁止音频、`intro-amb.mp3`、`chest_open.mp3`、旧 `index.html`）。
- 临时发布树：`/tmp/w620/.publish-tree`（从上述 bare clone，`origin` 指向临时 bare）。
- 演练用 worktree 的 `ROOT=/tmp/w620/build`，因此 `PORT="$ROOT/../.publish-tree"` 正好落在 `/tmp/w620/.publish-tree`，**不碰真实发布仓库**。
- 通过进程级 `GIT_CONFIG_COUNT/KEY/VALUE` 把 `publish.sh` 里硬编码的 `SSH_URL` 与 `HTTPS_URL` 都重写到 `file:///tmp/w620/xiuxian-little-game-.git`，没有修改 `publish.sh` 一行。
- 同时把 11 个禁止音频与 `intro-amb.mp3` 预置进演练 worktree 的 `public/assets`（模拟完整工作区里旧素材还在源目录的最坏情况），`dist/assets` 也在演练中同步到了这些文件。

### 1.3 首次原样执行：干净工作区失败（发现缺陷）

```bash
cd /tmp/w620/build
bash scripts/publish.sh "rehearsal W6-20 run1"
```

原始输出（exit 1）：

```text
[1/5] 语法校验 src/*.js
[2/5] 打包
✓ pfx-lite.js 打包完成：244 个特效 / 21 个分类
✓ 清理未引用场景 PNG 15 个 · 21.38 MB
✓ dist/viewer.html(1888 KB) + dist/walk.html(1912 KB) + dist/model.js(565 KB) + workers
  构建后山秘境（纯代码五景）
✓ 后山秘境构建完成：shijing.js(3389 KB) · dist/shijing.js(2235 KB) · dist/shijing.html(52 KB)
  构建云游（3D 御剑外景）
✓ 云游构建完成：yujian.js(1.15 MB) · dist/yujian.js(647 KB) · dist/yujian.html(27 KB)
  构建风回原（御风长卷 2D）
✓ dist/petal2d.html + dist/petal2d.js (73 KB) · 根 petal2d.js (118 KB)
[3/5] 同步 dist-share（页面 + 素材）
cp: target 'dist-share/': 没有那个文件或目录
```

原因：`scripts/publish.sh:60` 直接向 `dist-share/` 拷贝，但全脚本没有 `mkdir -p "$ROOT/dist-share"`（仅 `:78` 建 `dist-share/assets/fonts`、`:120` 建 `dist-share/assets/scenes/resp`）。干净 clone/新 worktree 里 `dist-share` 不存在，`set -e` 直接中止；`git ls-files | grep '^dist-share'` = 0，说明它也不在仓库里。

### 1.4 预置 `dist-share` 后重跑：第 3/5 步与结局 CG 断言通过

```bash
mkdir -p /tmp/w620/build/dist-share
bash scripts/publish.sh "rehearsal W6-20 run2"
# EXIT=0
```

关键原始输出：

```text
[3/5] 同步 dist-share（页面 + 素材）
  + assets/voice/./intro-amb.mp3
  + assets/voice/./sfx/chest_open.mp3
  + assets/endings/./ending-retire-v1-portrait.jpg
  + assets/endings/./ending-passing-v1-portrait.jpg
  + assets/endings/./ending-ascend-v1-portrait.jpg
  + assets/endings/./ending-passing-v1.jpg
  + assets/endings/./ending-retire-v1.jpg
  + assets/endings/./ending-fall-v1-portrait.jpg
  + assets/endings/./ending-fall-v1.jpg
  + assets/endings/./ending-ascend-v1.jpg
...
[4/5] 准备发布目录
[5/5] 推送发布仓库（先合入对方最新，再叠加本次构建，避免互相覆盖）
  远端基底与本地一致（3f51d4cd），跳过 fetch 与 reset
22M	/tmp/w620/build/../.publish-tree
  尝试 SSH 推送（ssh.github.com:443）
To file:///tmp/w620/xiuxian-little-game-.git
   3f51d4c..80610f9  HEAD -> main
完成。Cloudflare Pages 约 1 分钟后生效：https://xiuxian1-a10.pages.dev/
```

提交后发布树（临时 bare `main` = `80610f9`）实测：

```text
$ git -C /tmp/w620/.publish-tree ls-tree -r --name-only HEAD assets/endings | sort
assets/endings/ending-ascend-v1.jpg
assets/endings/ending-ascend-v1-portrait.jpg
assets/endings/ending-fall-v1.jpg
assets/endings/ending-fall-v1-portrait.jpg
assets/endings/ending-passing-v1.jpg
assets/endings/ending-passing-v1-portrait.jpg
assets/endings/ending-retire-v1.jpg
assets/endings/ending-retire-v1-portrait.jpg
count=8
```

### 1.5 本地静态服务探测（8 个路径均为 image/jpeg）

把临时 bare 的 `main` clone 到 `/tmp/w620/serve-tree`，`python3 -m http.server 18321 --bind 127.0.0.1 --directory /tmp/w620/serve-tree`，`curl` 原始输出：

```text
=== endings ===
assets/endings/ending-ascend-v1.jpg 200 image/jpeg 127173
assets/endings/ending-ascend-v1-portrait.jpg 200 image/jpeg 130614
assets/endings/ending-passing-v1.jpg 200 image/jpeg 141607
assets/endings/ending-passing-v1-portrait.jpg 200 image/jpeg 136538
assets/endings/ending-fall-v1.jpg 200 image/jpeg 151568
assets/endings/ending-fall-v1-portrait.jpg 200 image/jpeg 148819
assets/endings/ending-retire-v1.jpg 200 image/jpeg 140778
assets/endings/ending-retire-v1-portrait.jpg 200 image/jpeg 144137
```

8/8 为 `image/jpeg`，不是 HTML；体积因 `slim-release.py` 重编码后仍在 127–152 KB。

### 1.6 `pack.mjs` 演练

`pack.mjs` 第 2 步 `copyDir` 目录清单已含 `endings`（`scripts/pack.mjs:81`）。

说明：轻量 clone 缺根 `assets/manifest.js`、`gate-v2.jpg`、序章视频、GLB、`hero/`/`music/` 等大件（`MISSING-ASSETS.md` 已列为已知不含），原样运行 `pack.mjs` 会在 `build-standalone` / 缺目录处失败。为验证真实 `pack.mjs` 拷贝路径，在临时副本 `/tmp/w620/pack-run` 里用最小占位文件补齐这些缺失项（`assets/manifest.js` 导出 `{nodes:{},world:{}}`、120 KB 的假 mp4/glb、复用真实 jpg 占位 `gate-v2.jpg` / pano），再原样执行 `node scripts/pack.mjs`：

```text
[2/4] 组装本地预览包
  ✓ 137 个文件 · 39.7 MB
[4/4] 打 zip
打好了 140 个文件 · 35.8MB → /tmp/w620/pack-run/out/灵墟-local-2026-12-18.zip
✓ 本地预览包已生成
```

检查 zip 条目：

```text
$ unzip -Z1 out/灵墟-local-2026-12-18.zip | grep '^dist/assets/endings/' | sort
dist/assets/endings/ending-ascend-v1.jpg
dist/assets/endings/ending-ascend-v1-portrait.jpg
dist/assets/endings/ending-fall-v1.jpg
dist/assets/endings/ending-fall-v1-portrait.jpg
dist/assets/endings/ending-passing-v1.jpg
dist/assets/endings/ending-passing-v1-portrait.jpg
dist/assets/endings/ending-retire-v1.jpg
dist/assets/endings/ending-retire-v1-portrait.jpg
count=8
```

同时检查 zip 内 11 个禁止音频均为 ABSENT（演练 dist 中本身不含这些文件；`pack.mjs` 本身没有禁止音频过滤，若完整工作区的 `dist` 残留旧音频会被原样拷入，见 §6）。

### 1.7 P0-3 判定

- 结局 CG 的**脚本修复本身成立**：`publish.sh` 第 3 步 / 第 5 步、`pack.mjs` 都会带上 8 张 CG，发布树与静态服务验证 8/8 `image/jpeg`。
- **但 P0-3 仍未真正关闭**：
  1. 真实发布树/线上仍是旧版，未重建（lead 侧）；
  2. 新发现 `publish.sh:60` 在无 `dist-share` 的干净工作区直接 exit 1，团队侧需补 `mkdir -p "$ROOT/dist-share"`（或 lead 确认完整工作区始终预置 `dist-share`，但脚本本身仍不健壮）。

---

## 2. P0-2 未授权音频复验（同一演练）

### 2.1 发布树与 dist-share 排除结果

同一 `run2` 中，基底发布树原本含全部 11 个禁止音频，且演练 `public/assets` 也预置了 11 个禁止音频 + `intro-amb.mp3`。`publish.sh` 第 3 步按 case 跳过（`scripts/publish.sh:94-100`）并清理 `dist-share`（`:112`），第 5 步从 `$PORT` 显式删除（`:231`）后提交。

提交后发布树实测（`git cat-file -e HEAD:<path>`）：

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

`dist-share` 实测同样 11 个全部 ABSENT，`dist-share/assets/voice/intro-amb.mp3`、`chest_open.mp3` 存在，`dist-share/assets/endings` 8 个。

本地静态服务探测：

```text
=== forbidden audio ===
assets/voice/bgm/bgm-1.mp3 404 text/html;charset=utf-8 335
assets/voice/bgm/bgm-2.mp3 404 text/html;charset=utf-8 335
assets/voice/bgm/bgm-3.mp3 404 text/html;charset=utf-8 335
assets/voice/bgm/bgm-4.mp3 404 text/html;charset=utf-8 335
assets/voice/bgm/bgm-5.mp3 404 text/html;charset=utf-8 335
assets/voice/bgm/bgm-6.mp3 404 text/html;charset=utf-8 335
assets/voice/bgm/battle.mp3 404 text/html;charset=utf-8 335
assets/voice/bgm/ending.mp3 404 text/html;charset=utf-8 335
assets/music/tiyuan-01.mp3 404 text/html;charset=utf-8 335
assets/voice/intro-a-full.mp3 404 text/html;charset=utf-8 335
assets/voice/intro-b-full.mp3 404 text/html;charset=utf-8 335
=== keep ===
assets/voice/intro-amb.mp3 200 audio/mpeg 16
assets/voice/sfx/chest_open.mp3 200 audio/mpeg 31077
```

（`intro-amb.mp3` 在演练里是 16 B 占位文本，但 HTTP 类型为 `audio/mpeg`；真实文件在 lead 完整工作区。）

### 2.2 故意注入 1 个禁止音频：两个门禁均 exit 1 并列出路径

构造 `/tmp/w620/inject-tree`（复制干净发布树，仅加入 `assets/voice/bgm/bgm-1.mp3`），在 `/tmp/w620/build` 执行：

```bash
node scripts/verify-rights-ledger.mjs --strict --publish-tree /tmp/w620/inject-tree
# EXIT=1
node scripts/release-day-check.mjs --phase pre-1h --skip-tests --no-online \
  --publish-tree /tmp/w620/inject-tree --json
# EXIT=1
```

`verify-rights-ledger --strict` 原始 stderr 与 JSON 字段：

```text
发布树含 1 个未授权音频（P0-2，须移除后重建）：
  - assets/voice/bgm/bgm-1.mp3
```

```json
"forbidden_publish_audio": {
  "tree": "/tmp/w620/inject-tree",
  "found": ["assets/voice/bgm/bgm-1.mp3"],
  "ok": false
}
```

`release-day-check` 的 `RIGHTS-01` 原始结果：

```json
{"status":"FAIL","detail":"发布树含 1 个未授权音频（P0-2，须从发布树移除后重建）：assets/voice/bgm/bgm-1.mp3"}
```

干净树对照：

```text
VRL clean  pass=false compliance_pass=false forbidden={"ok":true,"found":[]}
RDC clean  [{"status":"PASS","detail":"已检查 /tmp/w620/serve-tree / dist-share：不含 11 个未授权音频；intro-amb 保留"}]
```

说明：干净树 `verify-rights-ledger --strict` 仍 exit 1，原因是 `compliance_pass=false`、`open_blockers=[G-04,G-06,G-08]`，且 L-02 台账仍记录旧发布树的 11 个 P0 音频（`p0_audio_files_in_publish_tree` 非空）；`forbidden_publish_audio.ok` 本身为 `true`。这与脚本回归无关，但说明真实发布树重建后还需 lead 重生成台账才能闭环 `G-06`。

### 2.3 P0-2 判定

- **脚本与前置门禁行为成立**：11 个禁止音频不会进入 `dist-share`/发布树（即使源目录与基底都有），注入 1 个会立刻被 `verify-rights-ledger --strict` 与 `RIGHTS-01` 拦下并列路径，`intro-amb` 保留。
- **P0-2 尚未真正关闭**：真实发布树/线上仍是旧文件，L-02 台账未重建，`G-06` 仍 BLOCKED（lead 侧）。

---

## 3. `test-fates` 与 W6-19 修法语义审计

### 3.1 独立复跑

```bash
cd /workspace/xiuxian-assist
node --check scripts/test-fates.mjs && node scripts/test-fates.mjs
```

原始结尾输出：

```text
PASS Ⅻ-1 14 个命格各开一世（60 岁）均无异常、数值有限、有事件 · jiangu(39卡/61岁) yaoren(26卡/60岁) tiansha(39卡/60岁) fuyuan(25卡/60岁) shoucai(44卡/60岁) canjuan(37卡/60岁) zaohui(44卡/60岁) wancheng(42卡/60岁) qingzhong(41卡/60岁) danxin(27卡/60岁) jianghu(44卡/60岁) kuxiu(42卡/60岁) wuzi(44卡/60岁) chengye(44卡/60岁)
PASS Ⅻ-2 同种子下不同命格撞见的事件序列不同 · 首个差异 @7：剑骨=a2e8_tofu_rope / 药人=rv_meet · 前 6 张：剑骨=o_pick>goal_pick>w_pick>wx_sword_1>lg_lend_open>fate_pick / 药人=o_pick>goal_pick>w_pick>wx_sword_1>lg_lend_open>fate_pick

===== 87 PASS / 0 FAIL =====
命格验收通过。
```

exit 0，**87 PASS / 0 FAIL**。

### 3.2 W6-19 改动的语义

`git show 62ba984 -- scripts/test-fates.mjs` 只有两处：

1. `scripts/test-fates.mjs:575-581`：`lifeRun()` 抽到必答卡时，用 `life.applyOption(st, c.opts[0], c)` 选第一项后 `continue`；判定条件为 `c.originPick || c.wayPick || c.id === 'goal_pick' || c.id === 'fate_pick'`。
2. `scripts/test-fates.mjs:604-609`：断言 `runJg.ids.join(',') !== runYr.ids.join(',')` **保持原样**，只把明细补充为首个差异位置 + 双方卡 id + 前 6 张。

核对产品侧字段/入口：

- 出身卡 `ORIGIN_PICK`：`src/data_origin.js:61-63`，`id: 'o_pick'`、`originPick: true`，有 `opts`。
- 择路卡 `WAY_PICK`：`src/data_way.js:133-135`，`id: 'w_pick'`、`wayPick: true`，有 `opts`。
- 立愿卡 `GOAL_PICK`：`src/data_goals.js:376`，`id: 'goal_pick'`，有 `opts`。
- 命里人 `fatePick()`：`src/data_fate.js:127` 起，返回 `id: 'fate_pick'`，`opts` 含候选人 + 「先顾自己」。
- 产品侧 `drawEvent()` 在未选出身/未立愿/未择路/未认命里人时，会按设计反复返回对应必答卡（`src/life.js:5744`、`:5752`、`:5758`；`wayPickDue` 在 `src/life.js:657`）；`WAY_PICK` 的 18 岁硬保底正是 W6-06F 的修复目标。

### 3.3 是否掩盖真实问题？

**结论：不掩盖，W6-19 修法站得住。**

- 旧测试的 `lifeRun()` 从未回答任何必答卡，导致同种子下两个命格的序列都被 `o_pick/o_pick/...` 占满；这是**测试模拟失真**，不是产品逻辑回归。真实玩法里玩家必然要选出出身/立愿/择路/命里人（UI 是必答卡），选完才会进入普通事件池。
- 新逻辑只对四类必答卡选第一项，两个命格用同一选项，隔离出命格权重差异；断言仍是完整序列比较，没有放宽。
- 修后首个差异出现在 `@7`（剑骨 `a2e8_tofu_rope` / 药人 `rv_meet`），证明真的进入了命格加权事件池，而不是靠必答卡差异凑 PASS。
- 产品逻辑零改动：`src/life.js` 的 `wayPickDue` / `WAY_PICK` 优先槽未动；W6-17 记录的 `test-way-fallback 21/0` 仍由既有回归覆盖。

**残留（如实记录，非阻断）**：`lifeRun()` 对普通事件卡仍只应用命格选项、不应用普通选项（既有测试设计），因此 Ⅻ 节是“序列差异/无异常”的窄口径模拟，不是完整玩家行为模拟；这与 W6-19 改动无关，建议后续需要更强整世覆盖时另开卡，而不是把它算成 W6-19 的掩盖。

---

## 4. 指标口径复跑与两条路线代价

### 4.1 独立复跑（未改阈值/未改内容）

```bash
cd /workspace/xiuxian-assist
node scripts/metrics-content.mjs --gate --json=/tmp/w620-metrics.json --md=/tmp/w620-metrics.md
# EXIT=1
```

原始输出：

```text
== 灵墟 1.0 内容指标门禁（W6-03）==
基线：deliver/W6-20 @ f6a0c2d799f2ca18365b302ac5e829240eca670e · package 0.4.0
内容量：事件 687 · 心事 265 · 人物 44（栏 27/NPCS 11）· 开篇 42 · 回响链 46 · 主线 4 章 54 节点 · 图鉴 10 类 244/去重 190 · data 中文 322508
节奏 40 世：中位 117 卡 · 纯读 59 分 · 含决策 74 分（实读 64/79）· 重复 0.26% · 空档年 0
可达性 300 世：事件 147/687（21.4%，目标 100% 未达/披露）· 开篇 42/42（100%）· 心事叫住 109/265（未叫住 156，披露）
出现率 R-18-01：常规层 30/636（4.7%，披露）· 稀有层 40 世覆盖 100% / 300 世覆盖 100% / 300 世均值 34.7%
结局 R-18-02：默认 40 世 11/12（披露）· 280 世 11/12（单 seed 最高单类 30%）
硬门槛：FAIL（22/25）
  FAIL content.data_cjk_chars：322508（目标 ==324488）
  FAIL pace.pure_minutes：59（目标 range60–90）
  FAIL r1802.multi_seed_280.kinds：11（目标 ==12）
```

附加独立核对：

- `src/data_*.js`（93 文件）中文字符直接统计 = **322,508**。
- `sim-endings --runs=40 --seed=4` 独立复跑：`out` = **0**（`stele 6 / bound 11 / thunder 3 / return 3 / push 3 / back 3 / well 3 / lamp 1 / demon 1 / heir 3 / nameless 2 / none_none 1`）。
- 门禁定义位置：`scripts/metrics-content.mjs:70`（324,488）、`:85`（纯读 60–90）、`:620` / `:624` / `:662`（三项硬门槛）。

### 4.2 路线 A：改口径（不补内容/不改产品）

**要改什么**：lead 出 R-18-xx 更新 R-18-06 / R-18-02：把 `scripts/metrics-content.mjs:70` 的 `dataCjkChars` 目标改为 322,508（或合理区间 ≥320,000）；把 `:85` 的 `pureMinutes` 下限由 60 调到 58/59 或改用实读口径（当前 64，仍在 60–90）；把 `:662` 的 280 世 `kinds == 12` 改为「11/12 + `out` 定向测试 PASS」或调整 `out` 判定口径；同步 `docs/handoff/metrics-0.4.0.{json,md}` 与 README / P-01 / P-02 / P-14 / R-18-06 等 22+ 处对外数字，并重新走对外文案审核。

**代价**：不动游戏内容、回归风险最低，P0-1 最快能变绿；但需要 lead 明确签字承担「对外数字从 324,488 改为 322,508、纯读 59 分、280 世 11/12」的口径变更，且 22+ 处文档/商店/发布材料要一次同步，任何一处漏改就会重新出现「文档与实测不一致」；同时把 12/12 降为 11/12 会削弱现有 R-18-02 的硬承诺，需要对外说明 `out` 仅定向可达。

### 4.3 路线 B：补内容 / 修 `out` 可达性（不改口径）

**要改什么**：
- `data_*.js` 中文字符需从 322,508 补到 324,488（**+1,980 字**），且必须补进能被 40 世中位读到的位置，否则纯读分钟仍可能卡在 59；按 450 字/分口径，纯读 59→60 至少要让中位每世多约 400–450 可见字（或等效增加 1 张可达卡）。补字必须另开审稿卡，避免重复句/AI 味回潮，且不能新增事件卡（否则 `content.events == 687` 等其他硬门槛又会失败，需同步改口径）。
- `out` 在 280 世里 0 次命中：需查 `sim-endings.mjs` 的 `out` 路线（`scripts/sim-endings.mjs:183` 预置百册、`:346` 的 `realm>=4 && dao>=900 && gateReady` 门后条件）与 `src/life.js` 的抽卡/年岁流，让 280 世至少 1 例满足门后条件并走出；改抽卡/PRNG 或门槛会影响其它结局分布与节奏，必须重跑 `test-endings`（99/0）、`sim-pace`、`metrics:gate`、`test-fates`、`test-first-hour` 等全套门禁，确认不引入新的 11/12 或节奏越界。

**代价**：保留 R-18-06 对外数字与 R-18-02 12/12，不用改口径签字；但需要真实内容创作 + 审稿 + 可达性调参，任何对 `drawEvent`/PRNG/结局门槛的改动都可能改变 280 世/300 世分布，回归面远大于路线 A；且最终仍要 lead 对新增内容与对外数字变化签字。两条路线都不是「只改一行」能收口，**待 lead 拍板**。

---

## 5. 最终判定与 A/B 清单

### 5.1 明确结论

**当前基线（`f6a0c2d`）不可以发布 1.0-rc：No-Go。**

即使**排除 B 栏（只能 lead/用户关的动作）**，团队侧仍不能直接宣布可发：

1. `scripts/publish.sh:60` 在干净工作区缺 `mkdir -p "$ROOT/dist-share"`，`publish.sh` 在无 `dist-share` 时 [3/5] exit 1；团队需补这一行（或 lead 明确完整工作区预置 `dist-share` 并写入操作手册）。
2. P0-1 `metrics:gate` 仍 exit 1（22/25 FAIL）；路线 A 需 lead 口径签字，路线 B 需团队补内容/修 `out` 可达性，目前两者都未落地。
3. P0-2 / P0-3 的**脚本层**已通过本次演练，但真实发布树/线上/台账尚未重建，仍依赖 B 栏的 lead 动作。

### 5.2 A 栏：团队还能关的

| # | 项 | 证据/动作 | 状态 |
|---|---|---|---|
| A-1 | `publish.sh` 干净工作区缺 `dist-share` 目录 | `scripts/publish.sh:60`（全脚本无 `mkdir -p "$ROOT/dist-share"`）；本次 run1 原始输出 `cp: target 'dist-share/': 没有那个文件或目录` exit 1。修法：在 `[3/5]` 前加 `mkdir -p "$ROOT/dist-share"`。 | **待团队修**（本卡只核不改） |
| A-2 | P0-1 路线 B（若 lead 选补内容/修 `out`） | 补 1,980 中文字符且保证 40 世纯读 ≥60；修 `out` 在 280 世可达；重跑全量测试/指标。 | **待 lead 选路线后团队执行** |
| A-3 | `pack.mjs` 无禁止音频过滤 | `scripts/pack.mjs:81` 整目录 `copyDir` `voice`/`music`，未复用 `FORBIDDEN_AUDIO`；本次演练因 dist 无旧音频而 zip 干净，但完整工作区若 `dist` 残留旧音频会被打进本地包。是否要给 `pack.mjs` 加同口径过滤/说明。 | **观察项，待 lead 定** |
| A-4 | P0-1 路线 A 的代码/文档同步（若 lead 选改口径） | 改 `scripts/metrics-content.mjs:70,85,662` 及 22+ 处文档；需 lead 先签字。 | **待 lead 签字后团队执行** |

### 5.3 B 栏：只能 lead/用户关的

| # | 项 | 关闭条件 | 当前证据 |
|---|---|---|---|
| B-1 | 真实发布树重建（P0-2 + P0-3 实际生效） | lead 在完整工作区执行 `publish.sh` 重建发布；确认 11 个禁止音频不再返回 `audio/mpeg`、8 张 endings 为 `200 image/jpeg`、`intro-amb` 保留、`THIRD_PARTY_LICENSES.txt` 为真实文本；重生成 `L-02-publish-tree-ledger.json` 与发布树快照。 | 本次只在临时 bare 验证；线上/真实发布树未碰。`verify-rights-ledger --strict` 仍 `G-06 BLOCKED`、`p0_audio_files_in_publish_tree` 11 个。 |
| B-2 | Steam AI 内容披露回执（G-04） | 用户/lead 提供 Steamworks AI 披露回执并归档，重跑 `verify-rights-ledger --strict`。 | 本次 `verify-rights-ledger` 输出 `G-04 BLOCKED`。 |
| B-3 | 法务/lead 对 OpenRAIL 与 AI 披露口径签收（G-08） | 法务/lead 签收归档。 | 本次输出 `G-08 BLOCKED`。 |
| B-4 | 真人试玩 5 人 | 用户侧完成 5 人试玩并回填 P-21 v2 记录表/汇总。 | 前序为 0/5；本卡未取得任何真人数据。 |
| B-5 | P0-1 口径签字 | lead 对路线 A（改口径）或路线 B（补内容/修可达性）拍板并签字；若选 A，需同步对外数字与文档。 | 本次 `metrics:gate` 仍 22/25 FAIL；无签字记录。 |
| B-6 | 候选包复验与发布后线上复验 | lead 提供候选 zip 并按 W6-17 §5 四项校验；发布后复验 `sw.js`、入口 hash、8 张 CG、11 个音频、`release-day-check`。 | 本沙箱无候选 zip；本次未部署。 |

---

## 6. 观察项 / 待 lead 定

1. **`publish.sh:60` 缺 `mkdir -p dist-share`**：列为团队侧 A-1；若 lead 认为完整工作区必然已有 `dist-share`，也建议补上以免换机/干净 clone 重建失败。
2. **`pack.mjs` 未过滤 11 个禁止音频**：本地预览包不是发布树，但若对外分发需确认是否也排除；当前仅在发布树/`dist-share` 做了排除。
3. **`verify-rights-ledger --strict` 在干净演练树上仍 exit 1**：不是 `forbidden_publish_audio` 失败（`ok:true`），而是 `G-04/G-06/G-08` 与旧 L-02 台账未更新；lead 重建发布后必须执行 `build-publish-tree-ledger.mjs` 再复跑，否则 `G-06` 不会自动变绿。
4. **P0-1 路线代价**：见 §4.2 / §4.3，待 lead 拍板；本卡未改 `metrics-content.mjs` 阈值，也未改任何内容。

---

## 7. 本次复跑脚本与命令（可复现）

```bash
# 0) 克隆与基线（token 仅临时 GIT_ASKPASS，已清 .git/config credential.helper）
git clone --no-single-branch https://github.com/Hangee-AI/xiuxian-assist.git /workspace/xiuxian-assist
cd /workspace/xiuxian-assist
git checkout -B deliver/W6-20 f6a0c2d
ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci

# 1) 独立构建（不污染主工作区）
git worktree add --detach /tmp/w620/build f6a0c2d
ln -s /workspace/xiuxian-assist/node_modules /tmp/w620/build/node_modules
cd /tmp/w620/build && ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all

# 2) 临时 bare 基底（11 个禁止音频 + intro-amb + chest_open）
mkdir -p /tmp/w620/base/assets/{voice/bgm,voice/sfx,music,endings}
# ...写入 11 个假 mp3、intro-amb.mp3、chest_open.mp3、旧 index.html，git init -b main，commit
git init -q --bare /tmp/w620/xiuxian-little-game-.git
git -C /tmp/w620/xiuxian-little-game-.git symbolic-ref HEAD refs/heads/main
git -C /tmp/w620/base push -q /tmp/w620/xiuxian-little-game-.git main
git clone -q /tmp/w620/xiuxian-little-game-.git /tmp/w620/.publish-tree

# 3) 在演练 worktree 预置最坏情况素材 + dummy .publish-token
#    public/assets/voice/bgm/bgm-1..6/battle/ending.mp3、music/tiyuan-01.mp3、
#    voice/intro-a-full.mp3、voice/intro-b-full.mp3、voice/intro-amb.mp3
# 4) 把 publish.sh 硬编码远端重写到临时 bare（不改脚本）
export GIT_CONFIG_COUNT=2
export GIT_CONFIG_KEY_0='url.file:///tmp/w620/xiuxian-little-game-.git.insteadOf'
export GIT_CONFIG_VALUE_0='ssh://git@ssh.github.com:443/Hangee-AI/xiuxian-little-game-.git'
export GIT_CONFIG_KEY_1='url.file:///tmp/w620/xiuxian-little-game-.git.insteadOf'
export GIT_CONFIG_VALUE_1='https://x-access-token:dummy@github.com/Hangee-AI/xiuxian-little-game-.git'

# 5) 原样运行（预期暴露 dist-share 缺失），再 mkdir 后复跑
cd /tmp/w620/build && bash scripts/publish.sh "rehearsal W6-20 run1"   # exit 1
mkdir -p /tmp/w620/build/dist-share
bash scripts/publish.sh "rehearsal W6-20 run2"                          # exit 0

# 6) 校验提交树
cd /tmp/w620/.publish-tree
git ls-tree -r --name-only HEAD assets/endings | sort
for f in assets/voice/bgm/bgm-{1,2,3,4,5,6}.mp3 assets/voice/bgm/battle.mp3 \
         assets/voice/bgm/ending.mp3 assets/music/tiyuan-01.mp3 \
         assets/voice/intro-a-full.mp3 assets/voice/intro-b-full.mp3; do
  git cat-file -e HEAD:"$f" 2>/dev/null && echo "PRESENT $f" || echo "ABSENT  $f"
done
git cat-file -e HEAD:assets/voice/intro-amb.mp3 && echo "PRESENT intro-amb"

# 7) 本地静态服务
git clone -q /tmp/w620/xiuxian-little-game-.git /tmp/w620/serve-tree
python3 -m http.server 18321 --bind 127.0.0.1 --directory /tmp/w620/serve-tree &
for f in ending-ascend-v1.jpg ending-ascend-v1-portrait.jpg \
         ending-passing-v1.jpg ending-passing-v1-portrait.jpg \
         ending-fall-v1.jpg ending-fall-v1-portrait.jpg \
         ending-retire-v1.jpg ending-retire-v1-portrait.jpg; do
  curl -sS -o /dev/null -w "assets/endings/$f %{http_code} %{content_type} %{size_download}\n" \
    "http://127.0.0.1:18321/assets/endings/$f"
done

# 8) 注入测试
cp -a /tmp/w620/serve-tree /tmp/w620/inject-tree
mkdir -p /tmp/w620/inject-tree/assets/voice/bgm
printf 'FAKE-FORBIDDEN-injected\n' > /tmp/w620/inject-tree/assets/voice/bgm/bgm-1.mp3
cd /tmp/w620/build
node scripts/verify-rights-ledger.mjs --strict --publish-tree /tmp/w620/inject-tree
node scripts/release-day-check.mjs --phase pre-1h --skip-tests --no-online \
  --publish-tree /tmp/w620/inject-tree --json

# 9) pack.mjs 演练（临时副本补齐轻量 clone 缺失占位后原样跑）
cd /tmp/w620/pack-run && node scripts/pack.mjs
unzip -Z1 out/灵墟-local-2026-12-18.zip | grep '^dist/assets/endings/' | sort

# 10) test-fates / metrics:gate
cd /workspace/xiuxian-assist
node --check scripts/test-fates.mjs && node scripts/test-fates.mjs
node scripts/metrics-content.mjs --gate --json=/tmp/w620-metrics.json --md=/tmp/w620-metrics.md
node scripts/sim-endings.mjs --runs=40 --seed=4
```
