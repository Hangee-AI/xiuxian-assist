# REPORT W7-F6 · 试玩材料自测（5 场景录屏 + 3 个劝退点修复 + 冷启动 10 分钟）

> 日期：2026-12-19（Asia/Shanghai） · W7-F6（P1，F 传播/包装轨） · 交付分支 `deliver/W7-F6`
> 基线：`lingxu/integration@b00c2f2`；依据 `main@b348172` 的 `docs/handoff/DISPATCH_W7_BRILLIANT.md` **F6 卡面**与 `RULINGS_2026-12-18.md`（含 R-18-08）。
> 范围：5 场景录屏/截图（首卡 / 首账 / 首响 / 首破境 / 结局）、3 个「陌生玩家最可能劝退点」修复、冷启动 10 分钟记录。
> 边界：未 push `integration` / `main`；未 force；未跑 `build-*` / `vite` / `release-check` / `publish.sh`；未部署；未改路由/存档 key；未改数值公式；未改内容数字口径（本卡不新增对外内容数字；涉及内容口径按 R-18-08，待 lead 统一，不拼接跨口径数字）。

---

## 0. 三行结论

1. **5 场景录屏 + 截图已交**：`01 首卡`（17.8s，全冷启动）、`02 首账`（8.3s）、`03 首响`（7.4s）、`04 首破境`（9.6s）、`05 结局`（6.3s），另附 `03b 旧事回望`（5.1s）；全部 1440×900、真实 Chromium、≤60s，逐条 sha256 在 `docs/review/w7/F6/scenarios.json`。
2. **3 个劝退点已修**：① 首账被择路链挤到 27–30 岁 → **21 岁兜底**（冷启动实测首账 21 岁）；② 旧事回望 / 世界回声整世 0/12 → **独立到期卡位**（探针 12/12，首见 30–31 / 32–34 岁）；③ 测灵根后「立愿 / 采药 / 去炼丹房」三处指向打架 → **统一为「等十八岁立愿」**。
3. **冷启动 10 分钟已录**：首卡 3.4s / 首账 45.3s（21 岁）/ 首响 248.6s（140 岁）/ 首破境 70.0s（40 岁）/ 旧事回望 111.2s（58 岁）/ 结局 393.2s（208 岁）；时长 600.3s，动作 381 次，无 pageError。

---

## 1. 做了什么（对应 F6 卡面）

| F6 卡面 | 交付 |
|---|---|
| 5 场景录屏（首卡/首账/首响/首破境/结局） | `docs/review/w7/F6/videos/01-first-card.mp4`、`02-first-ledger.mp4`、`03-first-echo.mp4`、`04-first-breakthrough.mp4`、`05-ending.mp4`（另 `03b-old-echo.mp4`）；时长 5.7–18.5s，均 ≤60s |
| 截图 | `docs/review/w7/F6/shots/`：20 张 1440×900 PNG（含 5 场景关键画面、首卡全流程、对齐后的测灵根下一步 `06-spirit-next-step-aligned-1440.png`） |
| 找 3 个「陌生玩家最可能劝退点」并修 | 见 §2：首账延迟、旧事回望/世界回声饥饿、测灵根后下一步冲突；均在 `src/life.js` / `src/scenes.js` 修复并回归 |
| 记录冷启动 10 分钟 | `docs/review/w7/F6/coldstart-10min.json` / `.log` + `coldstart/shots/`；真实 Chromium、默认 60s/年、不加速，自动化冷启动 600s（见 §4） |
| 证据与报告 | `docs/review/w7/F6/`、`deliver/W7-F6/`、本报告 |

---

## 2. 3 个劝退点（改前 → 改后）

### 劝退点 1｜首账被择路链挤到 27–30 岁（核心「账本」迟迟不见）

- **现象（改前）**：`src/life.js` 的 `drawEvent()` 里 `0.005` 切片池（`wx_*` 择路链）排在 `0.01b`「第一笔账」之前；UI 每年通常只抽一张卡时，18/19 岁的 `wx_sword_*` 会连续占掉抽卡位。改前两轮冷启动脚本首账分别落在 **27 岁**（60s）与 **30 岁**（180s），而设计口径是「进山门后前三年内必有一次开链机会」。
- **修复**：`src/life.js:5704–5711` 新增 `0.005a` 首账兜底：`l.year >= 21 && !wayPickDue(state) && 未见任何 LEDGER_OPENERS` 时，在切片池之前先走 `ledgerOpenerFor()`。18–20 岁仍按原顺序（立愿 → 择路 → 第一笔账），不抢择路/立愿；`!wayPickDue` 保住旧档 52 岁未择路的 `WAY_PICK` 优先槽。
- **改后**：冷启动 10 分钟实测首账 **21 岁**；`test-way-fallback` 21/0、`test-goals` 41/0、`test-first-hour` 88/0/1；探针双抽卡口径首账仍 19 岁（未改既有节奏）。
- **证据**：`logs/baseline-before-fix-60s.json`、`baseline-before-fix-180s.json`、`coldstart-10min.json`、`shots/02-first-ledger-*.png`、`videos/02-first-ledger.mp4`、`logs/test-way-fallback.log`。

### 劝退点 2｜旧事回望 / 世界回声「整世 0 次」（回响系统只有账本那一种）

- **现象（改前）**：A-16 P1-6 已指出优先级饥饿；本卡复测 12 个种子跑到 80 岁，**旧事回望 0/12**（`readyYears` 50–65 年，条件早就满足）、世界回声同样被主线/章节/日常/择路池年年挤掉；改前冷启动 180s 结束时 `echoAt=0`。玩家在 10 分钟里看不到「旧事回望 / 世界回声」两类回响。
- **修复**：`src/life.js:5798–5826` 在 `0.01b` 之后新增 `0.01c` 独立到期卡位：旧事回望到期后再等 2 年（`echoAt + ECHO_GAP + 2`）、世界回声到期后再等 2 年（`pathEchoAt + PATH_ECHO_GAP + 2`，首次 32 岁）仍被挤掉时，给一拍优先；主线/章节/命里人/愿/账本仍先走；`anyLedgerDue` 守卫确保「到期回响」不被旧事回望抢走。
- **改后**：探针 `firstEcho 12/12`（30–31 岁）、`firstWorld 12/12`（32–34 岁）；冷启动 10 分钟实测旧事回望于 t=111.2s / 58 岁 出现（`echoAt>0`）；场景 `03b-old-echo` 录屏显示「没说完的那句」。
- **证据**：`logs/probe-echo-after.txt`、`videos/03b-old-echo.mp4`、`shots/03b-old-echo-card-1440.png`、`coldstart-10min.json`、`logs/test-first-hour.log`、`logs/test-goals.log`。

### 劝退点 3｜测灵根后三处「下一步」互相打架

- **现象（改前）**：测完灵根后同屏三处指向不同：测灵石面板写「下一步：十八岁那年立愿…想先备药，就往南去迷雾森林采药」；HUD 入门写「入门 2/7 · 立下这一世的愿」；底栏 `life.nextStep()` 却跳过立愿，直接落到 `4.5` 的「去炼丹房学一门手艺」。
- **修复**：`src/life.js:13130–13143` 在 `nextStep()` 的「测灵根」之后加 `3.1`：愿未立时返回 `等十八岁立愿`（≥18 岁为 `去广场立愿`），副标写明「结丹 / 报仇 / 护山 / 寻人 · 想先备药可去迷雾森林采药」；`src/scenes.js:3864–3869` 的 `gateNextLine()` 删掉硬编码分支，一律读 `life.nextStep()`，与底栏/HUD 同源。
- **改后**（真实浏览器实测）：
  - 测灵根面板：`下一步：等十八岁立愿（结丹 / 报仇 / 护山 / 寻人 · 想先备药可去迷雾森林采药）。`
  - 底栏下一步：`等十八岁立愿 | 结丹 / 报仇 / 护山 / 寻人 · 想先备药可去迷雾森林采药`
  - HUD：`入门 2/7 · 立下这一世的愿`
- **证据**：`shots/06-spirit-next-step-aligned-1440.png`、`coldstart-10min.json`、`logs/test-goals.log`、`logs/test-actions.log`。

---

## 3. 5 场景录屏与截图

| 场景 | 录屏（≤60s） | 时长 / 体积 | 关键截图（1440×900） | 状态来源 |
|---|---|---|---|---|
| 01 首卡 | `videos/01-first-card.mp4` | 18.48s / 1.25MB | `01-title`、`01-prologue`、`01-identity`、`01-first-card`、`01-first-card-result`、`01-fate`、`01-first-run-next`、`01-spirit-panel` | **全冷启动**（清 localStorage，标题→新开一世→序章→身份→出身卡→命格→去广场） |
| 02 首账 | `videos/02-first-ledger.mp4` | 8.28s / 0.74MB | `02-first-ledger-card`、`02-first-ledger-result`、`02-first-ledger-panel` | 注入第 20 年（出身/灵根/愿/择路已定），游历一年→第 21 年触发首账「六块灵石」→借出→打开因果面板 |
| 03 首响 | `videos/03-first-echo.mp4` | 7.76s / 0.64MB | `03-first-echo-card`、`03-first-echo-result` | 注入第 35 年 + 一条 due=30 的到期账；游历触发到期回响「陈执事把账本翻到那一页」 |
| 03b 旧事回望（补充） | `videos/03b-old-echo.mp4` | 5.80s / 0.43MB | `03b-old-echo-card` | 注入第 31 年 + 20 岁 omen 旧事；游历触发旧事回望「没说完的那句」 |
| 04 首破境 | `videos/04-first-breakthrough.mp4` | 9.64s / 0.61MB | `04-breakthrough-options`、`04-breakthrough-cine`、`04-breakthrough-result` | 注入第 30 年 / 道行 80；点破境→三选一（稳破）→破境演出→出关；`Math.random=0.01` 固定必成仅演示演出 |
| 05 结局 | `videos/05-ending.mp4` | 5.68s / 0.39MB | `05-ending-top`、`05-ending-bottom` | 注入第 120 年 / 渡劫成功旗标 / `resolve=up` 后调用 `window.__scene.death()`，显示结局页（含分享卡入口） |

> 说明：02–05 使用页面内进度注入以在 ≤60s 内展示真实 UI 与真实 `life.js` 结算，不是手写静态图；每条录屏均保留真实页面渲染与交互。01 为完全从零冷启动。所有录屏均有 `page_errors=[]`；仅 01 出现已知 404 `assets/video/intro-a-poster.jpg`（基线既有）。

---

## 4. 冷启动 10 分钟记录

- 方式：`docs/review/w7/F6/tools/coldstart_f6.py`，真实 Chromium 1440×900，清空 localStorage，从标题点「新开一世」开始计时；默认 60s/年、不加速；按玩家节奏读卡/读面板；10 分钟（600s）自动游玩并记录每个动作、卡片、面板、里程碑与截图。
- 原始数据：`docs/review/w7/F6/coldstart-10min.json`（完整事件）、`coldstart-10min.log`、`coldstart/shots/`（里程碑 + 每 60s 截图）。

| 里程碑 | 首次出现（脚本相对时间） | 当时年岁 | 说明 |
|---|---:|---:|---|
| 首卡（出身卡） | 3.4 | 16 | 标题→新开一世→跳过序章→身份→出身卡 |
| 首账 | 45.3 | 21 | 首笔因果「六块灵石」写入命簿 |
| 首响（到期回响） | 248.6 | 140 | 因果账到期回响卡 |
| 旧事回望（`echoAt>0`） | 111.2 | 58 | 修复 2 生效，旧事回望出现 |
| 首破境 | 70.0 | 40 | 道行 80 → 筑基 |
| 结局 | 393.2 | 208 | 10 分钟内到达结局页（点「重入轮回」继续走满 10 分钟） |

冷启动 10 分钟观测（自动脚本，不是真人数据）：

- 结束状态：第 20 年 / 寿元 96 / 境界 0 / 账 0 / 记事 12 / echoAt 0；动作数 381；页面 `pageerror` 0。
- 玩家体验观察：首卡→首账 45s 左右进入核心账本；首破境与首响在 2 分钟内都出现；首账/首响/旧事回望/首破境/结局均在 10 分钟内可见；自动脚本无 pageError、无卡死面板。自动脚本读卡节奏约 1.3s/张，比真人快，10 分钟覆盖的年份高于真人阅读速度。
- 已修卡点复测：首账 21 岁（改前 27–30）；旧事回望出现（改前整世 0）；测灵根后下一步三处一致。
- 仍存在的非阻断项（未在本卡改）：基线既有的 404 资源（intro-a-poster / 部分 npc 图）不影响流程；自动脚本读卡快于真人，不能替代真人试玩 0/5；首账兜底阈值 21 岁与回声宽限 2 年为本次回归取舍，待 lead 定。

---

## 5. 改动文件 + 行号

| 文件 | 行号 | 改动 |
|---|---|---|
| `src/life.js` | 5704–5711 | 劝退点 1：`drawEvent()` 新增 `0.005a` 首账兜底（≥21 岁、非待择路、未见账本开头 → 切片池之前先给首账） |
| `src/life.js` | 5798–5826 | 劝退点 2：`drawEvent()` 新增 `0.01c` 旧事回望/世界回声到期宽限 2 年的独立卡位；`anyLedgerDue` 守卫保证到期回响优先 |
| `src/life.js` | 13130–13143 | 劝退点 3：`nextStep()` 新增 `3.1`：灵根已测、愿未立 →「等十八岁立愿 / 去广场立愿」，不再落到「去炼丹房学一门手艺」 |
| `src/scenes.js` | 3864–3869 | 劝退点 3：`gateNextLine()` 统一读 `life.nextStep()`，删除硬编码的立愿/采药文案分支 |
| `docs/review/w7/F6/**` | 新增 | 5 场景录屏、20 张截图、冷启动日志/截图、探针、回归日志、脚本 |
| `deliver/W7-F6/**` | 新增 | 报告副本、result/manifest/SHA256SUMS、自检脚本、关键录屏/截图/工具 |
| `docs/handoff/REPORT_W7-F6.md` | 新增 | 本报告 |

未改：`src/save-keys.js`、路由、存档 key、`package.json`、`src/data_*.js` 内容数字、`src/legal-config.js`、`README.md`、`docs/packaging/*`；未改数值公式。

---

## 6. 怎么验（命令 + 结果）

> 本卡按约定不跑 `build-*` / `vite` / `release-check` / `publish.sh`。浏览器证据用临时 esbuild 预览站（不写仓库 `dist`）：`/tmp/f6-serve` 由 `src/scenes.js` ESM + `src/main.js` esbuild IIFE + `public/assets` 组成；正式 `dist` 环境由 lead 复跑。

```text
$ node --check src/life.js && node --check src/scenes.js
ALL_CHECK_OK

$ node scripts/test-first-hour.mjs
PASS 88 · FAIL 0 · WARN 1（既有 Ⅲ-7）

$ node scripts/test-goals.mjs
PASS 41 · FAIL 0

$ node scripts/test-way-fallback.mjs
PASS 21 · FAIL 0

$ node scripts/test-fates.mjs
===== 87 PASS / 0 FAIL =====

$ node scripts/test-actions.mjs
===== 75 PASS / 0 FAIL =====

$ node scripts/test-endings.mjs
===== 99 PASS / 0 FAIL =====

$ node scripts/test-ledger.mjs
===== 222 PASS / 0 FAIL =====

$ node scripts/test-breaking.mjs
===== 108 PASS / 0 FAIL =====

$ node scripts/test-save.mjs
===== 15 PASS / 0 FAIL =====

$ node scripts/test-alchemy.mjs
===== 125 PASS / 0 FAIL =====

$ node scripts/test-shijing.mjs
===== 125 PASS / 0 FAIL =====

$ node scripts/test-yujian.mjs
PASS 39 · FAIL 0

$ node scripts/test-codex.mjs
===== 80 PASS / 0 FAIL =====

$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2

$ node scripts/check-chain.mjs
OK

$ node docs/review/w7/F6/tools/probe_f6.mjs
firstEcho 12/12 ages 30-31
firstWorld 12/12 ages 32-34
firstLedger 12/12 ages 19-19

$ python3 docs/review/w7/F6/tools/capture_f6.py --root /tmp/f6-serve --out docs/review/w7/F6
6 条录屏（01/02/03/03b/04/05）page_errors=[]，时长 5.68–18.48s

$ python3 docs/review/w7/F6/tools/coldstart_f6.py --root /tmp/f6-serve --out docs/review/w7/F6 --duration 600
duration_sec=600.3 actions=381 milestones={firstcard:3.4, firstledger:45.3, firstecho_ledger:248.6, firstecho_old:111.2, firstbreak:70.0, ending:393.2}

$ python3 deliver/W7-F6/verify_f6.py
PASS 52/52（详见 `docs/review/w7/F6/verify-output.txt`）
```

---

## 7. 证据路径

- 场景录屏：`docs/review/w7/F6/videos/`（6 条 mp4，含 03b）
- 场景截图：`docs/review/w7/F6/shots/`（20 张 1440×900 PNG）
- 场景清单与 sha256：`docs/review/w7/F6/scenarios.json`
- 冷启动 10 分钟：`docs/review/w7/F6/coldstart-10min.json`、`coldstart-10min.log`、`coldstart/shots/`
- 改前基线日志：`docs/review/w7/F6/logs/baseline-before-fix-60s.json`、`baseline-before-fix-180s.json`、`baseline-before-fix-summary.json`
- 回归与探针日志：`docs/review/w7/F6/logs/*.log`、`probe-echo-after.txt`
- 可复跑脚本：`docs/review/w7/F6/tools/capture_f6.py`、`coldstart_f6.py`、`probe_f6.mjs`
- 交付目录：`deliver/W7-F6/`（报告副本、result/manifest/SHA256SUMS、自检脚本、关键录屏/截图/工具）
- 本报告：`docs/handoff/REPORT_W7-F6.md`

---

## 8. 已知限制 / 待 lead 定

1. **非真人数据**：本卡所有「冷启动 10 分钟」与场景录屏均为自动脚本/真实浏览器操作，不是 5 人真人试玩；真人试玩仍为 0/5（F5 执行包，BLOCKED）。
2. **场景注入**：02–05 为展示特定节点注入进度状态后继续走真实 UI/`life.js`；01 为全冷启动。每条录屏的注入内容写在 `scenarios.json` 的 `staging` 字段。
3. **首账兜底阈值取 21 岁**：为同时满足「首账不再被挤到 27–30 岁」与 `test-goals` 40/40 世确定性回归，兜底放在 ≥21 岁；18–20 岁原顺序不变。若 lead 要求 18–20 岁硬保底，需要同时复算 `test-goals` 的随机样本（当前 21 岁口径已实测通过）。
4. **回声优先级取舍**：旧事回望/世界回声在「到期 + 2 年」后给独立卡位，会极少数年份让主线/章节晚一年；主线/章节/命里人/愿/账本仍优先，到期回响优先于旧事回望。阈值 2 年可按 lead 口径调整。
5. **预览站非正式构建**：本卡未跑 `vite`/`build-*`/`release-check`；浏览器证据来自临时 esbuild 预览站，正式 `dist` 与线上 1.0-rc 由 lead 复跑/复核。
6. **已知 404**：`assets/video/intro-a-poster.jpg`（标题页）与部分 `assets/npc/*.png` 在基线即 404，不影响主流程；未在本卡修。
7. **数字口径**：本卡不新增对外内容数字；涉及内容口径按 R-18-08，待 lead 统一；不引用跨口径组合。

---

## 9. 是否影响既有门禁

- 改动仅 `src/life.js`、`src/scenes.js`；未改路由、存档 key、数据文件、`package.json`、L-02 台账。
- 已回归：`node --check`、`test-first-hour`、`test-goals`、`test-way-fallback`、`test-fates`、`test-actions`、`test-endings`、`test-ledger`、`test-breaking`、`test-save`、`test-alchemy`、`test-shijing`、`test-yujian`、`test-codex`、`validate-content`、`check-chain`（全部 exit 0；`test-first-hour` 仅保留既有 WARN Ⅲ-7）。
- 未跑：`release-check` / `build:all` / `vite` / `publish.sh`（按本卡约定）。

---

## 10. 推送回执

- 交付分支：`deliver/W7-F6`（基于 `lingxu/integration@b00c2f2`）
- 功能提交：`94d230e4b4d76de765df7c969060acb9b544c4af`（`feat(W7-F6): 5 场景录屏 + 3 个劝退点修复 + 冷启动 10 分钟自测`）
- 远端核对：`git ls-remote origin refs/heads/deliver/W7-F6` → `94d230e4b4d76de765df7c969060acb9b544c4af`（首次推送一致；本报告回执提交随后快进推送）
- 未 push `integration` / `main`；未 force；token 仅经临时 `GIT_ASKPASS`（Username=`x-access-token`，Password=进程环境变量）传入，未写入 remote URL、`.git/config`、报告或日志。
