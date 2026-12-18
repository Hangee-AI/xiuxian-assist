# REPORT W7-D7 · 玩法可达性验证（40 世模拟 + 两视口证据）

- 日期：2026-12-19（Asia/Shanghai）
- 基线：`lingxu/integration@b00c2f2`；派单：`main@b348172` 的 `docs/handoff/DISPATCH_W7_BRILLIANT.md` **W7-D7** + `RULINGS_2026-12-18.md`（含 R-18-08）
- 交付分支：`deliver/W7-D7`（未推 `integration`/`main`，未 force）
- 范围：只做 **D7 玩法可达性验证**；不重做/不回退 D1 斗法 2.0、D2 云游斗法点、D3 丹符手感、D5 破境演出（`deliver/W7-D5`）与已合入的 A5；不改路由、存档 key、版本号、内容数字口径。

> **碰热文件顶部标注段**
> - **本卡 D7 自身未改任何玩法热文件**：`src/life.js`、`scenes.html`、`src/main.js` 在 D7 中 diff = 0。
> - 为使 D2 可达性可在本分支运行，本分支持有前置合入 `origin/deliver/W7-D2`（原提交 `02fe400`，基线 `d769fbb`；未改写、未回退、未 force）：
>   - `src/scenes.js`（热文件）：仅 D2 合入段——`L1-7` `W7-D2 标注段`；`L6009-6029` `tryClaimYujianReturn` 合并 `claim.duelFresh / claim.duelLingshi`（相对基线 16 行）。
>   - 非热文件：`src/yujian/duel.js`（新增）、`src/yujian/world.js`、`src/yujian/main.js`、`src/yujian-bridge.js`、`yujian.html`、`scripts/test-yujian-duel.mjs`（均为 `deliver/W7-D2` 原样）。
>   - 既有热文件段（D1/D3/D5/A5）未改动、未回退；D2 合入后 A5 在 `scenes.html`/`scenes.js` 的改动完整保留（`git diff b00c2f2 -- scenes.html` 为空）。
> - D7 新增文件均为非热文件：`scripts/sim-reach-d7.mjs`、`docs/handoff/W7/D7.md`、`docs/handoff/REPORT_W7-D7.md`、`docs/review/w7/D7/`、`deliver/W7-D7/`。
> - 未改路由与存档 key（D2 仍只写 `lingxu.yujian.v1`；D7 不新增任何存储字段/键）。

---

## 1. 结论摘要

| 验收项（卡面） | 阈值 | 实测（40 世，首世窗口 16–22 岁） | 首见年龄 | 结果 |
|---|---|---:|---:|---|
| D1 斗法 2.0 | 首世 6 年内 ≥1 次 ≥85% | **40/40 = 100.0%** | 18 | **PASS** |
| D3 丹符手感 | 首世 6 年内 ≥1 次 ≥85% | **40/40 = 100.0%** | 16 | **PASS** |
| D5 破境试炼 | 首世 6 年内 ≥1 次 ≥85% | **38/40 = 95.0%** | 21–22 | **PASS** |
| D2 云游斗法点 | 18 岁后 ≥1 次 ≥80% | **40/40 = 100.0%** | 18 | **PASS** |
| `docs/handoff/W7/D7.md` + 截图 10 张 | 必须 | 已产出；`docs/review/w7/D7/shots/` 1440/390 共 **38 张** | — | **PASS** |
| 证据 1440/390 截图 + 录屏 | 必须 | 38 张截图 + 3 段录屏（14.60s / 59.48s / 33.92s，均 ≤60s） | — | **PASS** |
| 专项测试 / 门禁 | 0 FAIL | 全部 0 FAIL（见 §6） | — | **PASS** |

- 40 世模拟全部使用真实函数：`life.js`（年度行动 `resolveAction`、事件 `drawEvent/drawSideEvent`、破境 `breakGate/breakthrough`、22 岁 `dslFinish`）、`alchemy.js`（`canCraft/craft`）、`vitals.js`（斗法气血回写）、`src/yujian/duel.js`（三区斗法状态机）。
- 两视口（1440×900 / 390×844）真实 Chromium 采集：D1 三回合二选一可打赢；D3 选方→火候→投料→火候条可达；D5 三选一→演出正常收场（正常 4000.0–4000.8ms，reduceMotion 2996.7–2997.1ms，低画质 2998.2–2998.3ms）；D2 三区斗法点三剑全中 9600ms；`pageerror=0`、无横向溢出。
- 随机乱点对照组（`--policy=random`，如实披露，非门禁）：D1 40/40、D2 40/40、D3 0/40、D5 1/40。结论：D3/D5 的「6 年内」可达依赖玩家按开局指引走「测灵根 → 首炉疗伤丹 → 营生·跑腿攒道行 → 破境」；这是可达性验证口径（愿意按指引走时是否可达），不是随机乱点的必然性。若 lead 要求「乱点也 ≥85%」，需在 1.0.1 合入 W7-A6/F-05 的自然引导或调整开局节奏；本卡为验证卡，未擅改数值与引导。

---

## 2. 改了什么（文件 + 关键行）

| 文件 | 改动 |
|---|---|
| `scripts/sim-reach-d7.mjs`（新增，367 行） | W7-D7 40 世可达性模拟：`L1–27` 口径说明；`L29–37` CLI（`--runs/--seed/--policy/--json/--verbose`）；`L39–40` 窗口 `START_YEAR(16)–22` 与阈值 `D1/D3/D5 0.85 · D2 0.80`；`L75–150` 轻选项策略（`costsYears/isLight/pickLight`）、D1 斗法 2.0 实打（`playCardDuel`）与 D2 三区状态机实走（`probeYujianDuel`）；`L152–265` 单世模拟（测灵根 +15 → 首炉疗伤丹文火 → 营生·跑腿 → 22 岁大比 2 场 1 胜保守入账 → 稳破）；`L320–366` 汇总断言、可复现性、JSON 输出与退出码。 |
| `docs/review/w7/D7/capture.py`（新增，557 行） | 真实 Chromium 采集：D1/D3/D5/D2 两视口截图、D5 reduceMotion/低画质、D2 reduceMotion/低画质、两视口录屏（`ffmpeg` 转 H.264，>60s 自动截尾 ≤60s）与 `browser-evidence.json`。 |
| `docs/review/w7/D7/`（新增） | `shots/` 38 张 PNG（1440/390）、`videos/` 3 段 MP4、`browser-evidence.json`、`sim-reach-d7.json`、`sim-reach-d7-random.json`、`logs/` 19 份门禁/测试/采集日志。 |
| `docs/handoff/W7/D7.md`（新增） | 卡面交付摘要（口径、结果、门禁、边界）。 |
| `docs/handoff/REPORT_W7-D7.md`（新增） | 本报告。 |
| `deliver/W7-D7/`（新增） | 交付目录：报告/摘要副本、`scripts/sim-reach-d7.mjs`、`capture.py`、`browser-evidence.json`、`sim-reach-d7*.json`、`shots/`、`videos/`、`logs/`、`diffstat.txt`、`git-log.txt`、`HANDOFF.txt`、`SHA256SUMS.txt`。 |
| 前置合入 `deliver/W7-D2`（未改写） | `src/scenes.js`（+16/-?，仅 `duelFresh/duelLingshi` 合并段与顶部标注）、`src/yujian/duel.js`（+201）、`src/yujian/world.js`（+23）、`src/yujian/main.js`（+431）、`src/yujian-bridge.js`（+33）、`yujian.html`（+123）、`scripts/test-yujian-duel.mjs`（+214）及 D2 原交付/证据目录。 |

**未改**：`src/life.js`、`scenes.html`、`src/main.js`（D7 自身）；`src/duel_v2.js`、`src/alchemy.js`、`src/break-cine.js`、`src/settings.js`、`src/data_*.js`、`src/save-keys.js`、`package.json`；路由、存档 key、版本号。

---

## 3. 40 世模拟口径与结果

### 3.1 口径（对齐 W7-A6 的 16–22 岁窗口）

- **窗口**：首世 `START_YEAR=16` 起 6 个年度推进，观测 16–22 岁（含 22 岁节点；与 A6 `WINDOW={from:16,to:22}` 同口径）。
- **种子**：40 世，`seed = 9001 + 137·i`（i=0..39）；`Math.random` 按种子 LCG 替换；同 seed 两次结果 JSON 完全一致（断言通过）。
- **玩家模型（默认 `--policy=guided`，可达性口径）**：
  1. 开局测灵根：真实 `rollSpirit()` + 场景 `gain('gate', 15)`（`life.gainMerit(state, 15)`）；
  2. 首炉丹药：真实 `alchemy.craft(state, 'r_liaoshang', 'wen')`（药 ×1，耗 1 年，文火成算 94% 起）；首次炼成触发场景 `gain('alchemy', 22)`；失败则下一年有药继续；
  3. 每年年度行动：`life.resolveAction(state, 'work', 'errand', { mode:'v2' })`（营生·跑腿：道行 +8/年，与 6 年攒到 80 破境的目标一致）；若触发斗法即真实开打 3 回合 2 选 1 并 `duelSettleCard` + 气血回写；
  4. 事件：每年真实 `drawEvent('map')` + `drawSideEvent('map')`，按 `pickLight`（优先记账/不耗年头/不额外跳年，与 A6 `policy=light` 同思路）吃选项；
  5. 22 岁宗门大比：真实 `annualTick` 置 `dsl.due`；按 2 场 1 胜保守折算彩头道行 `gainMerit(6 + 1×2)` 并 `life.dslFinish(state, 1, 2)`；
  6. D5：每步检查 `life.breakGate(state).ok`；一旦在窗口内可破，真实调用 `life.breakthrough(state, 'steady')`，成功/失败都计入「D5 试炼演出可遇」（演出层成功、失败都播放）。
- **D2 口径**：D2 云游斗法点在独立 `yujian.html`，无年龄锁；按卡面「D2 ≥80%（18 岁后）」，逐世在首世 18 岁后接入并实走三区状态机（`gate/sword/backhill` 各 1 次），三剑全中且总时长 9600ms（8–12 秒）记为命中。
- **对照组**：`--policy=random`（年度行动/卡选项随机、不主动炼丹）仅作下界披露，不参与门禁。

### 3.2 逐项结果（`docs/review/w7/D7/logs/sim-reach-d7.log` / `sim-reach-d7.json`）

```text
W7-D7 玩法可达性 40 世模拟 · runs=40 · policy=guided · seed=9001+137·i · 窗口 16–22 岁
D1 斗法 2.0：40/40（100.0%）· 首见 18–18 岁 · 中位 18 岁
D3 丹符手感：40/40（100.0%）· 首见 16–16 岁 · 中位 16 岁
D5 破境试炼：38/40（95.0%）· 首见 21–22 岁 · 中位 22 岁
D2 云游斗法点（18 岁后）：40/40（100.0%）· 首见 18–18 岁 · 中位 18 岁
PASS D1 斗法 2.0 首世 6 年内 ≥1 次 ≥85% · 40/40 = 100.0%（阈值 85%）· 18–18 岁
PASS D3 丹符手感 首世 6 年内 ≥1 次 ≥85% · 40/40 = 100.0%（阈值 85%）· 16–16 岁
PASS D5 破境试炼 首世 6 年内 ≥1 次 ≥85% · 38/40 = 95.0%（阈值 85%）· 21–22 岁
PASS D2 云游斗法点 18 岁后 ≥1 次 ≥80% · 40/40 = 100.0%（阈值 80%）· 18–18 岁
PASS 40 世全程无异常 / 无卡死 · 40 世 clean
PASS D2 三区斗法点均三剑可胜且 8–12 秒 · 样本 40 · 时长 9600ms
PASS 同 seed 两次结果完全一致 · seed 9001
================ 汇总 ================
PASS 7 · FAIL 0
```

- D5 2 个未命中世为 seed `9275`、`13248`（首炉文火失手多耗 1 年，22 岁大比入账后道行已到 84/94 但年度推进已跨到 23 岁，未落入 16–22 窗口）；38/40 = 95.0% 仍高于 85% 阈值。D5 命中世中成功/失败均有（如 seed 9001 在 22 岁稳破失败仍算演出可遇）。
- D3 40/40 全部在 16 岁进入炼丹房并完成首炉流程（个别首炉成算失手，重试后成功；D3 手感演出均已发生）。
- 对照组 `sim-reach-d7-random.log`：D1 40/40、D2 40/40、D3 0/40、D5 1/40（`PASS 5 · FAIL 2`，纳入披露但**不作为 D7 门禁**）；说明随机乱点时 D3/D5 的 6 年可达性不足，需靠开局指引/自然引导。

---

## 4. 实机耗时 / 遮挡上限 / reduceMotion / 低画质降级（复核表）

> D7 两视口实测补充见 `docs/review/w7/D7/browser-evidence.json`；D1/D2/D3/D5 原专项实测与实现行号同时列出来源，便于复核。

| 玩法 | 实测耗时（D7 复核 / 原专项） | 遮挡上限 / 面板占比 | reduceMotion 路径 | 低画质路径 | 输入/降级后仍可辨 |
|---|---|---|---|---|---|
| **D1 斗法 2.0** | 3 回合 × 2 选 1；D7 实打 3 回合收场；原 D1：模拟真人 5s/回合中位 **17.33s**（15–25s 内），快打中位 2.65s；出招反馈 **360ms** | 模态对局面板：D7 实测 1440 `920×537` = **38.08%**；390 `374×656` = **74.59%**；无横向溢出（`scrollW==innerW`）；面板 `max-width:920px`、内滚 `max-height:calc(100vh-36px)` | `html[data-motion="reduce"] *` / `prefers-reduced-motion` 把装饰动画与过渡压到 1ms（`scenes.html L2690–2708`）；逻辑/回合/反馈仍可完成 | 纯 2D DOM 卡牌（无 3D/粒子），无独立低画质分支；低画质设置下不降功能 | D7：1440/390 均打到「胜 · 灵石+3 剑意+1 道行+5」，`pageerror=0` |
| **D2 云游斗法点** | 固定 3×(2000+1200)=**9600ms**（8–12s）；D7 两视口三区各 3 剑全中 **9600ms** | 面板/视口 ≤30%（`DUEL_OCCLUSION_CAP=0.30`）；D7 破绽窗口实测 1440 `620×209` = **10.00%**、390 `374×177` = **20.11%**；原 D2 最大 10.76%（1440）/ 26.35%（390 结果态）；无横向溢出 | `#duel.reduced`：圆环/中心静态、无动画过渡、跳过 3D 命中特效与震屏（`yujian.html`/`src/yujian/main.js`）；D7 实测 reduced=true 仍 3 剑胜 9600ms | 与 reduceMotion 同一 `#duel.reduced`；另首帧 `pixelRatio=0.7`、关阴影/抗锯齿（`src/yujian/main.js`）；D7 实测 low 仍 3 剑胜 9600ms，面板占比不变 | D7：1440/390 正常/reduced/low 均 `outcome=win, hits=3, elapsedMs=9600`，`pageerror=0` |
| **D3 丹符手感** | 五拍（选方→起火/铺纸→投料→火候/一笔→开炉→成/败）5 手势；原 D3 实测整炉 **2.6–4.7s**（≤10s）；D7 复核选方→起火→投料→火候条出现 **1.69–2.12s**（含 300ms 截图等待）；火候扫条 1.05s（reduceMotion 0.26s）；开炉停顿 620ms（reduceMotion 160ms） | 常规宽面板（非全屏遮罩）：D7 实测 1440 `880×469` = **31.86%**；390 `374×429` = **48.83%**；无横向溢出 | `alchReduceMotion()`（`src/scenes.js L4656–4659`）：投料 120ms、火候 260ms、开炉 160ms，均按 `data-motion=reduce`/`prefers-reduced-motion` 生效；规则/成算不变 | 纯 2D DOM（无 3D），无独立低画质分支；低画质不降功能，走同一流程 | D7：1440/390 列表→火候→火候条均可见，`pageerror=0`；原 D3 34/0 两视口实测失败/成功/重试均走通 |
| **D5 破境试炼演出** | 硬上限 **5000ms**（`break-cine.js L15`）；正常 4.0–4.8s、降级 3.0–3.2s；D7 实测正常 **4000.8ms（1440）/4000.0ms（390）**、reduceMotion **2997.1/2996.7ms**、低画质 **2998.2/2998.3ms**；原 D5 最大 4799.3ms、跳过 373.5–420.0ms | 全屏演出层，任意时刻点一下/空格/Enter/Esc 跳过；自动关闭先 `pointer-events:none` 再淡出；硬阻塞 ≤5000ms；无横向溢出 | `buildBreakCinePlan` 的 `restrained`（`break-cine.js L135–140`）：无动效/无闪白/一次给全信息，2996.7–2997.1ms；`flash` 可关（标题页/游戏内同一设置） | `quality:'low'` → `restrained` 同一克制版，2998.2–2998.3ms；无闪白；D7 实测 `reduced=1`/`low=1` | D7：1440/390 正常/reduced/low 均截图可辨；`pageerror=0` |

> 说明：D1/D3 无「全屏遮罩」语义，上表给的是面板实际占比；D2/D5 的遮挡上限按原卡口径（≤30% / ≤5000ms）列出。D5 reduceMotion 与低画质截图在 D7 中为同一克制版（原 D5 报告亦同）。

---

## 5. 证据清单（`docs/review/w7/D7/`）

- **截图 38 张**（`shots/`）：
  - D1 斗法 2.0（1440/390）：`*-d1-duel-start.png`、`*-d1-duel-round2.png`、`*-d1-duel-result.png`（6 张）
  - D3 丹符手感（1440/390）：`*-d3-alchemy-list.png`、`*-d3-alchemy-heat.png`、`*-d3-alchemy-firebar.png`（6 张）
  - D5 破境演出（1440/390）：`*-d5-break-panel.png`、`*-d5-break-cine.png`、`*-d5-break-reduced.png`、`*-d5-break-low.png`（8 张）
  - D2 云游斗法（1440/390）：`*-d2-duel-approach/window/win.png`、`*-d2-duel-reduced-*.png`、`*-d2-duel-low-*.png`（18 张）
- **录屏 3 段**（`videos/`，均 ≤60s）：
  - `D7-reach-1440-scenes.mp4`（14.60s，1440×900）：D1 斗法 → D3 炼丹投料/火候 → D5 破境演出；
  - `D7-reach-1440-d2.mp4`（59.48s，1440×900）：云游斗法点（截尾 ≤60s）；
  - `D7-reach-390.mp4`（33.92s，390×844）：D1 → D3 → D5 → D2 总览。
- `browser-evidence.json`：两视口全部场景的面板/时长/降级/错误/录屏探针（全部 `pageerror=0`、`consoleError=0`、无横向溢出）。
- `sim-reach-d7.json` / `sim-reach-d7-random.json`：40 世逐世数据（seed/年岁/命中/道行/异常）。
- `logs/`：`sim-reach-d7.log`、`sim-reach-d7-random.log`、`node-check.log`、`validate-content.log`、`test-first-hour.log`、`test-endings.log`、`check-chain.log`、`build-all.log`、`release-check.log`、`capture.log` 及专项测试日志。
- 可复跑脚本：`scripts/sim-reach-d7.mjs`、`docs/review/w7/D7/capture.py`（`npm run build:all` 后运行）。

---

## 6. 门禁与复跑输出

```text
$ node --check scripts/sim-reach-d7.mjs && node --check src/life.js src/scenes.js src/alchemy.js src/break-cine.js src/duel_v2.js src/yujian/duel.js src/yujian/main.js src/yujian/world.js src/yujian-bridge.js
NODE_CHECK_OK（退出码 0）

$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/test-first-hour.mjs
PASS 88 · FAIL 0 · WARN 1（既有 Ⅲ-7）
首小时脚本化验收通过

$ node scripts/test-endings.mjs
===== 99 PASS / 0 FAIL =====

$ node scripts/check-chain.mjs
OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）

$ node scripts/test-duel.mjs          → 199 PASS / 0 FAIL
$ node scripts/test-alchemy.mjs       → 125 PASS / 0 FAIL
$ node scripts/test-alchemy-feel.mjs  → 14 PASS / 0 FAIL
$ node scripts/test-breaking.mjs      → 108 PASS / 0 FAIL
$ node scripts/test-breaking-cine.mjs → 135 PASS / 0 FAIL
$ node scripts/test-yujian.mjs        → 39 PASS / 0 FAIL
$ node scripts/test-yujian-duel.mjs   → 63 PASS / 0 FAIL
$ node scripts/test-actions.mjs       → 75 PASS / 0 FAIL
$ node scripts/test-fates.mjs         → 87 PASS / 0 FAIL
$ node scripts/test-save.mjs          → 15 PASS / 0 FAIL
$ node scripts/sim-reach-d7.mjs       → 7 PASS / 0 FAIL（D1 40/40 · D3 40/40 · D5 38/40 · D2 40/40）

$ npm run build:all
exit 0（dist 构建完成）

$ node scripts/release-check.mjs
全部通过（退出码 0）
```

- 既有 `test-first-hour` WARN Ⅲ-7（陈执事记忆点自然排期）按 R-18-03 保留，非 D7 引入。
- 新增模拟 `sim-reach-d7.mjs` 默认 policy=guided 退出码 0；`--policy=random` 对照组如实输出 `PASS 5 · FAIL 2`（D3 0%、D5 2.5%），仅作披露，不纳入门禁。

---

## 7. 已知限制 / 待 lead

1. **可达性口径依赖指引**：`policy=guided` 按开局指引（测灵根→炼丹→营生→破境）走，40 世 D1/D3/D5/D2 分别 100%/100%/95%/100%；随机乱点对照组 D3 0%、D5 2.5%。若 lead 要求「任何玩家乱点也 ≥85%」，需合入 A6/F-05 自然引导或调开局节奏，本卡未改数值/引导。
2. **D2 前置合入**：基线 `b00c2f2` 未含 `deliver/W7-D2`；本分支为可验证 D2 合入 `origin/deliver/W7-D2`（原提交未改写），lead 可按正常合并流程处理；未回退 A5/D1/D3/D5。
3. **D5 两次未命中**：seed 9275 / 13248 因首炉失手+22 岁大比后跨年（23 岁）未在窗口内尝试破境；38/40=95% 达标。如需 100%，可让玩家在 22 岁前失败后不重复耗年，或核对是否把「22 岁大比入账后」窗口放宽到 23 岁；本卡按 A6 的 16–22 口径未放宽。
4. **无头浏览器证据**：D2 3D 页沿用 D2 卡的口径——无头 SwiftShader 帧率低，时间轴用页面调试口 `__yujian.sim(0.05)` 推进，输入仍走真实键盘/鼠标事件；D1/D3/D5 为真实 DOM 点击/按键。
5. **录屏**：`D7-reach-1440-d2.mp4` 为无头原始 80.88s 截尾 59.5s（保留 D2 段）；另配 `D7-reach-1440-scenes.mp4`（14.60s，D1/D3/D5）与 390 总览（33.92s）。均为 headless 静音（无音轨）。
6. **未改**：路由、存档 key、版本号、内容数字口径（R-18-08）、`src/life.js`、`scenes.html`、`src/main.js`；未推 `integration`/`main`，未 force。

---

## 8. 交付与推送状态

- 分支：`deliver/W7-D7`（基线 `lingxu/integration@b00c2f2`）
- 前置合入提交：`46bbd61`（Merge `origin/deliver/W7-D2`，原提交 `02fe400`、`6aeea0d`、`e4f9dd8`，未改写/未回退）
- 代码/报告/证据提交：`50d3da0`（`feat(W7-D7): 40 世玩法可达性验证（D1/D3/D5 首世 6 年 + D2 18 岁后）+ 两视口证据`）
- 推送命令（临时 `GIT_ASKPASS`，先清 `credential.helper`；不 force；token 未写入仓库/报告/remote/日志，用后删除）：
  - `git push origin refs/heads/deliver/W7-D7:refs/heads/deliver/W7-D7` → `rc=0`（`* [new branch] deliver/W7-D7 -> deliver/W7-D7`，无 403，未走 bundle）
- `ls-remote` 回读（2026-12-19，推送后）：
  - `deliver/W7-D7` = `50d3da05a202fe51a99beec9231b96345a0f72c5`（回执提交随后快进；最终 tip 以 `ls-remote` 为准）
  - `lingxu/integration` = `b00c2f2ad20a457cfb8b04ab4b866f9c2c46b845`（未动）
  - `main` = `60b7e3abd7e160971e56ede01dc412d49b8c5a16`（未动）
- 未 push `integration`/`main`、未 force；未提交 `node_modules/`、`dist/`、`release/`；交付目录 `deliver/W7-D7/`（报告副本、脚本、证据、`HANDOFF.txt`、`SHA256SUMS.txt`）。
