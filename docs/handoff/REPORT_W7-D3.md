# REPORT W7-D3 · 丹道 / 制符手感

- 日期：2026-12-18（Asia/Shanghai）
- 基线：`lingxu/integration` @ `2d1fa4f`（1.0-rc 候选）；派单 `main` @ `b348172`、`RULINGS_2026-12-18.md`（含 R-18-08）已读
- 交付分支：`deliver/W7-D3`（未基于 `deliver/W7-A2`，未带入 A2/D1/D5；未改 `integration`/`main`）
- 范围：只做 **D3 炼丹 / 制符手感**；未碰斗法（D1）、破境（D5）、路由、存档 key、`src/life.js`、`src/data_*.js`（含 `data_ledger*.js`）

> **碰热文件顶部标注段**
> - 碰热文件：`src/scenes.js`、`scenes.html`。
> - `src/scenes.js`
>   - `L3185` `closePanel`：关闭面板时清理丹符手感的计时器 / RAF / pointer 监听。
>   - `L3230` `openPanel`：切去其他面板时收掉手感计时，防止旧炉动画回写当前面板。
>   - `L4174–4310` W7-D3 状态（`ALCH.stage/heatId/feel`）、节奏计时、步骤条、`alchHeatInfo`。
>   - `L4330–4434` 选火候页：按钮改为「起火 / 铺纸」进入手感流程，并加一行手感提示。
>   - `L4436–4658` 新增各段视图：投料 `alchFeedView`、火候 `alchHeatGameView`、制符一笔画 `alchStrokeView`、失误重试 `alchMissView`、开炉 `alchFireView`、开炉停顿 `alchFiringView`；`alchResultView` 增成色 / 火候评价 / 差多少 / 差一点。
>   - `L4671–4935` 交互绑定：`alchStartFeedDrop`、`bindAlchHeatBar`（按住/松开绿区）、`bindAlchStroke`（按住轨迹一笔画）、`alchCommit`（开炉才调用 `alchemy.craft`）。
>   - `L4937–5082` `bindAlchemy`：选方 / 换方 / 重试 / 再开一炉等清理与绑定。
>   - `L9479` `window.__scene`：只增 `alch: () => ALCH` 诊断口，供手感实测读取阶段/落点。
> - `scenes.html`
>   - `L2899–3034` 只增 `.alch-*` 手感样式（步骤条、投料落炉、火候条绿区、一笔画轨迹、开炉停顿、成色印章光晕、差一点进度条/抖动），以及 ≤560px 适配；未改既有面板/其它玩法样式。
> - `src/alchemy.js`
>   - `L214–222` 把既有 `rng()` 结果落成 `roll / rollPct / marginPct / nearMiss`（仍是**同一枚随机数、同一次调用**）；`L270–277` 失败返回、`L312–319` 成功返回带上这四个回传字段。
> - **未碰**：`src/life.js`、`src/data_*.js`（含 `data_recipes.js`、`data_ledger*.js`）、`src/audio.js`、`scripts/release-check.mjs`、`package.json`、路由与存档 key。

---

## 1. 改了什么

| 文件 | 改动 |
|---|---|
| `src/alchemy.js` | 不改成算/品质/产出/失败代价；只把既有 `rng()` 的落点原样回传：`roll`、`rollPct`、`marginPct`（差/稳多少百分点）、`nearMiss`（失败且 `roll - 成算 ≤ 10%`）。不新增随机调用，失败/成功分支与既有规则一致。 |
| `src/scenes.js` | 把「选方 → 选火候 → 一键结算」改为五拍：**选方 → 投料 → 火候/一笔 → 开炉 → 成丹/成符**。丹道：按住炉门蓄火，指针进绿区（52–78%）松手定火；制符：按住笔锋起点，顺朱砂轨迹一笔画到底。失误（松早/偏线/松手出绿区）进入「差一点」页，可原地重试，不扣料不扣年；只有点「开炉 / 落笔成符」才真正调用 `alchemy.craft` 结算。结果页增加成色差异（品质印章光晕/颜色）、火候或笔意评价、成算与落点、差多少分与「差一点」叙事。 |
| `scenes.html` | 只增 W7-D3 CSS：步骤条、投料落炉动效、火候条/绿区/指针、SVG 轨迹与朱砂墨线、开炉/落笔停顿、品质印章逐档光晕、失败「差一点」进度条与轻微抖动；`≤560px` 提高火候条/按钮触控高度到 48px。已有全局 `prefers-reduced-motion` / `html[data-motion="reduce"]` 规则自动压掉动效。 |
| `scripts/test-alchemy-feel.mjs`（新增） | 14 条纯 Node 不变量：落点字段、成败仍等于 `roll < 成算`、差一点阈值、失败/成功随机调用次数不变（1/2 次）、128 次矩阵抽样 `roll` 原样且成败一致、制符线同样成立。 |
| `scripts/test-alchemy.mjs` / `scripts/test-actions.mjs` | **未改**；分别保持 **125 PASS / 0 FAIL**、**75 PASS / 0 FAIL**。 |
| 证据 | `docs/review/w7/D3/`：1920×1080 截图 6 张 + 390×844 截图 6 张、两视口实测 JSON、日志、`tools/feeltest.mjs`（真实无头 Chrome CDP）。 |

### 1.1 手感设计（只做手感层，不改规则）

- **投料**：点「投料入炉 / 铺纸·投料」→ 逐样落料动效（每样错开 150ms）+ 轻响；投料段约 0.57–0.95 秒，不耗年不结算。
- **火候（丹）**：按住蓄火（约 1.05 秒扫过一整条；`reduceMotion` 约 0.26 秒），松手时在 52–78% 绿区即「定火」，离绿区中心越近越可能是「正中」；松手早了/晚了进入「差一点 · 松手早了（落在 X%）」重试页，不耗料不耗年。
- **一笔画（符）**：SVG 轨迹（`M 42 150 C 96 42 168 190 232 96 S 326 38 378 122`），按住起点后沿轨迹拖到终点；离轨迹过远判「笔锋出了朱砂线」，松早了判「笔已经走到 X%，最后一截没接上」；一笔贯通 / 笔意圆融 / 笔锋略滞只作手感评价，不改成算。失误同样可原地重试，不扣料不扣年。
- **开炉**：玩家再次点「开炉 / 落笔成符」才调用 `alchemy.craft`；随后 620ms 炉火 / 落笔停顿（`reduceMotion` 160ms），再放成/败音效并揭晓结果。
- **成丹 / 成符**：成色印章/光晕按 `下品 / 中品 / 上品 / 极品` 分档；成功页写「火候 · 正中 / 笔意 · 一笔贯通」与「成算 X% · 落在 Y% · 稳 Z 分」。
- **失败**：不再只有一句失败。结果页固定给出 `成算 X% · 这一手落在 Y% · 差 Z 分` + 绿线（成算）/滑块（落点）示意；`nearMiss`（差 ≤10 分）标「差一点」并配「炉里已经起了丹香，再稳半息就成了 / 符已成了大半，最后一笔没收住」；差得远标「未成」但同样写清差多少分与下次方向。原有的热量失败文案、配方失败文案、损料/炸炉/折寿与日志全部保留。
- **音效**：全部复用现有合成音（`click`/`page`/`seal`/`bad`/`alchemy_start`/`alchemy_done`/`alchemy_boom`/`fu_start`/`fu_done`），未新增音频文件、未碰 `src/audio.js`。

---

## 2. 改前 → 改后

| 环节 | 改前（`2d1fa4f` 基线） | 改后（W7-D3） |
|---|---|---|
| 流程 | 选方 → 点某一档火候按钮 → **即时**结算结果 | 选方 → 点火候按钮「起火/铺纸」→ 投料 → 火候条或一笔画 → 点「开炉/落笔成符」→ 620ms 停顿 → 结果 |
| 互动 | 0 次手感操作；一炉 2 次点击（选方 + 开炉）结束 | 一炉 **5 次手势**（选方、起火/铺纸、投料、按住/松开或按住拖画、开炉）；小游戏失误重试 +1 次 |
| 节奏 | 无停顿、无分段 | 投料 0.57–0.95s → 火候/一笔约 0.7–1.9s → 开炉停顿 620ms；整炉 2.6–4.7s（自动化实测，均 ≤10s） |
| 失败表达 | 一句 failText + 材料/伤/寿元清单 | 成算 vs 落点 vs 差多少分；≤10 分标「差一点」+ 叙事；仍保留原 failText 与全部代价 |
| 成色 | 只有小巧的品名 tag | 成功印章逐档光晕/颜色 + 火候/笔意手感评语 + 稳多少分；品质与产出仍由 `alchemy.craft` 决定 |
| 失误 | 不存在手感失误；点开炉就扣年扣料 | 手感失误可原地重试（不扣料不扣年），并明确写出差在哪；重试后仍按原成算掷骰 |
| 成功率 / 结果 | `alchemy.craft(state, r, heat)` | 完全同一函数、同一次 `rng()`、同成算/同品质/同额外件/同失败代价；只多回传落点字段 |

---

## 3. 手感实测数据（真实无头 Chrome CDP）

测试脚本：`docs/review/w7/D3/tools/feeltest.mjs`（会真实点按 DOM、按住火候条松手、沿 SVG 轨迹拖笔、覆写 `Math.random` 固定成/败以对照同一流程）。结果 JSON：`docs/review/w7/D3/feel-measure-1920.json`、`feel-measure-390.json`（均 **34 PASS / 0 FAIL**）。

### 3.1 每段耗时与点击次数（1920×1080，ms）

| 流程 | 选方→投料可点 | 投料段 | 火候 / 一笔段 | 开炉→结果 | 总耗时（选方→结果页） | 手势数 |
|---|---:|---:|---:|---:|---:|---:|
| 丹·成功（疗伤丹/三煨，成算 91%，roll 1%） | 310 | 581（落料 575） | 1025（蓄火 798 + 停顿 221） | 628（fireStart→result 640） | **2957** | 5 |
| 丹·差一点失败（疗伤丹/武火，成算 86%，roll 90%，差 4 分） | 94 | 587（落料 573） | 1149（蓄火 938 + 停顿 221） | 646（落笔→结果 628） | **2830** | 5 |
| 符·成功（护身符/武火，成算 84%，roll 1%，一笔贯通） | 100 | 777（落料 762） | 2870（含截图停顿；实际拖笔 41 点 / 1967ms） | 631 | **4715** | 5 |
| 丹失误重试（松手早，落在 ~5%） | — | — | 进入差一点页后可点「再蓄一次」+1 次 | — | — | 重试 +1 |
| 符失误重试（短松，走到 30%） | — | — | 进入差一点页后可点「再落一笔」+1 次 | — | — | 重试 +1 |

390×844 移动视口：丹·成功 **2991ms**、丹·差一点 **2556ms**、符·成功 **2887ms**（拖笔 41 点 / 680ms），三项均 **5 次手势**、**34 PASS / 0 FAIL**；无横向溢出，火候条与主按钮高 48px。

### 3.2 成功 / 失败对比（确定性同流程）

| 项 | 丹·成功 | 丹·差一点失败 |
|---|---|---|
| 成算 / 落点 | 91% / 1% | 86% / 90% |
| 结果字段 | `ok=true, quality=中品, n=2`（三煨抬成色 + 额外一件） | `ok=false, quality=null, n=0, marginPct=4, nearMiss=true` |
| 成本 | 耗 2 年；药 −1；成品进袋 | 耗 1 年；药 −1 全损（武火，未掷中炸炉）；日志记「没成」 |
| 页面表达 | `火候 · 正中 · 稳 90 分`；中品印章金色光晕；「火候多逼出一件」 | `alch-result bad near`；`差一点` 章；`火候 · 正中 · 成算 86% · 这一手落在 90% · 差 4 分`；「炉里已经起了丹香，再稳半息就成了。」+ 原失败文案 |
| 音效 | `alchemy_start`（开炉）→ 620ms → `alchemy_done` | `alchemy_start`（开炉）→ 620ms → `alchemy_boom` |

- 制符成功：成算 84% / 落在 1% / `笔意 · 一笔贯通`（`avg=1.1, maxOff=2.2`）/ 下品 ×2（武火额外件）。
- 手感失误：丹文火松手落在 5% → `差一点 · 松手早了（落在 5%，绿区 52–78%）`；符短松走到 30% → `差一点 · 笔已经走到 30%，最后一截没接上`；两者重试前后 `year=16、herb=30` 完全不变。

### 3.3 规则不变量（Node，新增 14 条）

```text
$ node scripts/test-alchemy-feel.mjs
PASS Ⅰ-1 成功仍按 roll < 成算 判定 · roll=0.01 total=0.91
PASS Ⅰ-2 成功返回 roll/rollPct/marginPct/nearMiss · got=[0.01,1,90,false]
PASS Ⅱ-2 差一点：marginPct / nearMiss 精确 · got=[4,true]
PASS Ⅱ-4 武火失败两次随机（成败 + 炸炉） · got=2
PASS Ⅱ-6 文火失败只调一次随机（不炸炉） · got=1
PASS Ⅲ-1 32×4 抽样：roll 原样保留、成败仍取决于原成算 · got=0
PASS Ⅳ-1 符失败仍有差多少与差一点 · chance=84% roll=90% margin=6
===== 14 PASS / 0 FAIL =====
```

---

## 4. 证据（`docs/review/w7/D3/`）

| 证据 | 路径 |
|---|---|
| 1920 炼丹成功 / 成色与手感 | `docs/review/w7/D3/01-dan-success.png` |
| 1920 炼丹失败「差一点」/ 成算-落点-差 4 分 | `docs/review/w7/D3/02-dan-near-miss.png` |
| 1920 制符一笔画轨迹 | `docs/review/w7/D3/03-fu-stroke.png` |
| 1920 炼丹火候失误「差一点」重试页 | `docs/review/w7/D3/04-dan-miss-retry.png` |
| 1920 制符成符结果（笔意/成色） | `docs/review/w7/D3/05-fu-success.png` |
| 1920 制符一笔画短松失误页（朱砂 30%） | `docs/review/w7/D3/06-fu-miss-retry.png` |
| 390 移动视口 6 张 | `docs/review/w7/D3/mobile/01…06-*.png` |
| 手感实测 JSON（含每段耗时 / 手势数 / 成功失败对比） | `docs/review/w7/D3/feel-measure-1920.json`、`feel-measure-390.json` |
| 测试日志 | `docs/review/w7/D3/logs/node-check.log`、`test-alchemy.log`、`test-actions.log`、`test-alchemy-feel.log`、`test-first-hour.log` |
| 真实浏览器手感脚本 | `docs/review/w7/D3/tools/feeltest.mjs` |

---

## 5. 复跑命令

```bash
# 1) 规则层（Node，不依赖浏览器 / dist）
node --check src/scenes.js
node --check src/alchemy.js
node scripts/test-alchemy.mjs          # 期望 125 PASS / 0 FAIL
node scripts/test-actions.mjs          # 期望 75 PASS / 0 FAIL
node scripts/test-alchemy-feel.mjs     # 期望 14 PASS / 0 FAIL
node scripts/test-first-hour.mjs       # 期望 88 PASS / 0 FAIL · 1 既有 WARN（Ⅲ-7）

# 2) 真实无头 Chrome 手感验收（干净 clone 无 dist 时，先按项目正式构建得到 dist/scenes.js：
#    ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci && npx vite build && node scripts/_scenes-only.mjs）
node docs/review/w7/D3/tools/feeltest.mjs \
  --bundle dist/scenes.js \
  --shots docs/review/w7/D3 \
  --json docs/review/w7/D3/feel-measure-1920.json \
  --width 1920 --height 1080       # 期望 34 PASS / 0 FAIL

node docs/review/w7/D3/tools/feeltest.mjs \
  --bundle dist/scenes.js \
  --shots docs/review/w7/D3/mobile \
  --json docs/review/w7/D3/feel-measure-390.json \
  --width 390 --height 844         # 期望 34 PASS / 0 FAIL
```

> 本卡证据打包说明：为遵守「不跑 vite / build-*」，证据用的 `scenes.js` 是用项目同版本 `esbuild@0.28.2`、按 `scripts/_scenes-only.mjs` 同参数把 `src/scenes.js` 打到了 `/tmp/lx-build/scenes.js`（未写入仓库 `dist/`）；脚本默认会优先读 `dist/scenes.js`，也可用 `--bundle` 指定。

### 5.1 原始回归摘要

```text
$ node scripts/test-alchemy.mjs
===== 125 PASS / 0 FAIL =====

$ node scripts/test-actions.mjs
================ 汇总 ================
===== 75 PASS / 0 FAIL =====
年度行动验收通过。

$ node scripts/test-first-hour.mjs
================ 汇总 ================
PASS 88 · FAIL 0 · WARN 1
WARN 项：Ⅲ-7 陈执事记忆点在自然排期里不可靠

$ node docs/review/w7/D3/tools/feeltest.mjs --width 1920 --height 1080
===== 34 PASS / 0 FAIL =====
$ node docs/review/w7/D3/tools/feeltest.mjs --width 390 --height 844
===== 34 PASS / 0 FAIL =====
```

---

## 6. 残留待拍板 / 已知限制

1. **小游戏是否只做手感、不碰成算**：按卡面「成功率/结果与既有效果一致」实现为**纯手感层**——火候/一笔画命中只影响评语与流程推进，失误可原地重试且不扣料不扣年；成算、品质、额外件、失败代价全部沿用 `alchemy.craft`。若 lead 希望手感命中给实际加成/风险（会改变既有数值口径与 `test-alchemy`），需另开裁决。
2. **快速连刷**：旧版一炉 2 击即时结算，现在一炉 5 击 + 约 2.6–4.7 秒；每世 16 炉封顶。是否需要「跳过手感直接结算」开关（默认关）待 lead 定，本卡未加。
3. **音效协同**：目前复用既有合成音，未改 `src/audio.js`、未新增音频文件；C3 若统一上新音效，可直接替换/叠加这里的 `alchemy_* / fu_* / seal / bad` 调用点（`src/scenes.js` L4671–4935）。
4. **新测试是否入 G2**：新增 `scripts/test-alchemy-feel.mjs`（14 条）只测规则不变量；是否纳入 `release-check` 由 G2 决定（本卡未改 `release-check`）。
5. **未运行**：未跑 vite / build-* / `release:check` / `publish.sh` / 未部署；未 push `integration` / `main`、未 force；未改路由与存档 key。
6. **既有 WARN**：`test-first-hour` 的 WARN Ⅲ-7（陈执事记忆点自然排期不可靠）为既有项，与 D3 无关，按 `R-18-03` 保留。

---

## 7. 交付与推送记录

- 分支：`deliver/W7-D3`（基线 `lingxu/integration` @ `2d1fa4f`）
- 代码/证据提交：`8e9e5e7`（`feat(W7-D3): 丹道/制符手感 — 投料/火候条/一笔画/开炉/差一点`）
- 回执回填提交：`3ec0d52`（`docs(W7-D3): 回填推送回执与 ls-remote hash`）
- 推送：`git push https://github.com/Hangee-AI/xiuxian-assist.git refs/heads/deliver/W7-D3:refs/heads/deliver/W7-D3` 成功（无 403，未走 bundle；未 push `integration`/`main`；token 仅经临时 `GIT_ASKPASS` 传入，未写入仓库/报告/`.git/config`，用后删除）。
- `ls-remote` 回读（2026-12-18）：
  - `3ec0d5269831146068018d7c9b599f0d9eec2dc5 refs/heads/deliver/W7-D3`（含 `8e9e5e7` 代码/证据提交；其后仅补本节文字回执）
  - `2d1fa4fec060c0daf404aae9ff39698c41dabf6d refs/heads/lingxu/integration`（未动）
  - `b3481726310f27e6ca13061634a942356891c92e refs/heads/main`（未动）
- 交付目录：`deliver/W7-D3/`（报告副本 + `scripts/test-alchemy-feel.mjs` + `docs/review/w7/D3/` 证据副本）；证据源目录：`docs/review/w7/D3/`。
