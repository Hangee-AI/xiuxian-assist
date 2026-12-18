# REPORT W6-06F · 修 W6-06 P0：择路保底在主动年度行动路径失效

> 2026-12-18 · W6-06F · 交付分支 `deliver/W6-06F`
> 基线：`deliver/W6-05` = `1771c29`（保留 W6-02 与 W6-05 的全部改动，不回退）
> 范围：修 W6-06 实测 P0（择路保底只在沙漏 `loop()` 生效），新增自动化测试 `scripts/test-way-fallback.mjs`，真实浏览器复跑并留证。

## 碰热文件

- **`src/life.js`**（热文件，本轮独占）改了 3 段：
  1. `yearsLeft` 后新增 `WAY_DUE_YEAR = 18` 与 `wayPickDue(state)`（`!l.way && l.year >= 18`），作为择路保底唯一口径（L654–660）。
  2. `drawEvent()` 把 `WAY_PICK` 从原 `0.25` 槽前移到 `0.01` 槽（立愿 `GOAL_PICK` 之后、第一笔账 / 命里人 / 早年 / 链 / 周砚 / 日常 / 章节 / 账本 / 主线 / 年景之前），保证任何走主拍的路径在 18 岁后都先给择路（L5755–5762）。
  3. `drawEvent()` 删除原 `0.25` 的 `WAY_PICK` 分支；第一笔账 `0.01b` 顺延到择路之后（L5764–5772），仍保持「立愿 → 择路 → 第一笔账」的必答顺序。
- **`src/scenes.js`**（热文件，本轮独占）改了 7 段：
  1. `guideWayDue()` 改为直接读 `life.wayPickDue(state)`，不再自己写 `year >= 20`，也不读引导 `skipped`（L626–630）。
  2. 新增统一兜底：`guideWayCard(after, onCancel)`（`wayCardOpen` 防重入 + Esc 复位）、`settleWayDue(after)`、`wayUiBusy()`、`scheduleWayDue()`（L632–683）。
  3. `syncHud()` 末尾接 `scheduleWayDue()`（L1650）。
  4. `showYearChoice()` 选牌结算后接 `scheduleWayDue()`（L1790）。
  5. `resolveAnnualOption()` 的 `showFeedback()` 接 `scheduleWayDue()`（L1929）。
  6. `doYear()` 静修一年收尾接 `scheduleWayDue()`（L2208）；`closePanel()` 在非 Esc 撤销关闭时接 `scheduleWayDue()`（L3183–3186），覆盖面板内折年路径。
  7. `showEventCard()` 的 `finish()`（普通与插曲分支）在 `done` 流程走完后接 `scheduleWayDue()`（L7585–7597）；沙漏 `loop()` 删除旧的「只在 loop 里查 `guideWayDue()`」补丁，改为统一 `settleWayDue(finishYear)`（L8403–8411）。
- **未碰**：`src/data_*.js`（含 `data_actions.js` / `data_way.js`）、`src/codex.js`、`scenes.html`、`scripts/release-check.mjs`、W6-02/W6-05 已有代码与证据；未改 `main`。

## 给用户的三行话

- 交了：把择路保底从「只挂在沙漏 loop 的一处补丁」改成「年岁推进后的统一收尾」；`drawEvent` 的 `WAY_PICK` 前移；新增 `scripts/test-way-fallback.mjs`（40 世主动年度行动 40/40 + 折年 5 例 + 挂机 4 例 + 接线 8 项）。
- 自检：`test-way-fallback` 21/0；`test-first-hour` 88/0/1、`test-endings` 99、`test-goals` 41、`validate-content` ERROR 0/WARN 2、`check-chain` exit 0、四步构建全 exit 0、`release:check` 33/33；真实浏览器主路径与 `skipped=true` 路径都在 18 岁出 `w_pick` 并设上 `way=sword`，截图/JSON 在 `docs/review/w6/W6-06F/`。
- 想请 lead 定：保底口径统一为 **18 岁**（与 `drawEvent` 原 `!l.way && l.year >= 18` 及引导文案「十八岁那年」一致；原 `guideWayDue` 写的是 20）。若 lead 要保留「满 20 岁才补」，只改 `life.js` 的 `WAY_DUE_YEAR` 一个常量即可，测试范围 18–20 仍成立。

---

## 1. 根因

不是年度行动少了一行调用，而是**择路保底本身被做成了 UI 某一条路径的补丁**，且引擎抽卡顺序也在挤掉它：

1. **UI 侧根因**：`guideWayDue()` / `guideWayCard()` 只在沙漏 `loop()` 的翻年分支里被调用（原 `src/scenes.js:8355,8358`）。主动年度行动走 `resolveAnnualOption()` → `resolveAction()`，非游历行动 `eventPool` 为空，只走 `showSideBeat()`，不抽主拍、也不查择路；游历虽然调 `drawEvent()`，但 `WAY_PICK` 优先级被压住；卡选项折年 / 面板折年 / 年度行动失败折年只调 `life.spend()`，更没有收尾检查。
2. **引擎侧根因**：`drawEvent()` 的 `WAY_PICK` 排在 `0.25`，前面有第一笔账、立愿、命里人、早年、链、周砚、日常、章节、账本、主线、年景等必见/保底卡。W6-06 实测 52 岁未择路时 `drawEvent('map')` 连续返回 `rv_meet / e_purse / ch1_coal / lg_lend_open / mt_peace…`，永远轮不到 `w_pick`。
3. **口径分裂**：`drawEvent` 是 `year >= 18`，`guideWayDue` 是 `year >= 20`；两处各自判断，导致「18 岁该来」和「20 岁兜底」互相依赖，谁都没落地。

所以只修「年度行动结算后补一行 `guideWayCard`」只能治游历，治不了非游历、折年、面板折年和旧档；本次改为**单一规则 + 单一收尾入口**。

## 2. 改法

### 2.1 引擎：一个口径 + 一个优先槽

- `life.js` 新增 `WAY_DUE_YEAR = 18` / `wayPickDue(state)`：`!l.way && l.year >= WAY_DUE_YEAR`。
- `drawEvent()` 把 `WAY_PICK` 前移到 `0.01`（立愿之后、第一笔账之前），保留「立愿先于择路」的原设计，同时不再被日常 / 链 / 故人 / 章节 / 账本 / 主线 / 年景挤掉。旧档 52 岁未择路时，`drawEvent('map')` 直接返回 `w_pick`（测试 Ⅲ-4 覆盖）。

### 2.2 UI：统一收尾，不打断当前卡

`scenes.js` 新增：

- `settleWayDue(after)`：若未择路则弹 `WAY_PICK`，选完/已择路再执行 `after`；`wayCardOpen` 保证同一时间只弹一张，玩家已择路直接放行。
- `scheduleWayDue()`：延迟到当前同步流程结束后，若 `wayUiBusy()` 为真（面板/事件卡打开、斗法、转场、首局身份层、开场、命格层、目标卡、演出停顿）则不抢，等下一个收尾点；Esc 取消择路卡时 `guideWayCard` 的 `onCancel` 复位 `wayCardOpen`，`closePanel()` 对 `cancel` 分支不追着弹，避免「Esc 后立刻重开」。
- 接线点：`showEventCard` 的 `finish()`（覆盖所有卡选项折年）、`syncHud()`、`resolveAnnualOption()` 反馈、`showYearChoice()`、`doYear()`、`closePanel()`（覆盖闭关/抄经/渡劫三问/秘境等面板内 `life.spend`）、`loop()` 沙漏翻年。`loop()` 原 `if (ev.id !== 'w_pick' && guideWayDue())` 补丁删除，统一走 `settleWayDue(finishYear)`。
- `guideWayDue()` 保持对外 API（`window.__guide.wayDue()` 仍可用），内部改为 `life.wayPickDue(state)`；`skipped=true` 不再参与任何判断。

### 2.3 自动化测试

新增 `scripts/test-way-fallback.mjs`（不改既有测试计数）：
- Ⅰ：40 世只走主动年度行动，`way` 在 18–20 岁内设上，40/40；择路后继续走年度行动，不再出现 `w_pick`。
- Ⅱ：折年 5 例——`lg_night_open` 折 1 年、`e_cliff` 折 2 年、游历·替人捎信失败多折 1 年、探秘境·后山采药失败多折 2 年、斗法退避折 1 年。
- Ⅲ：挂机 4 例——3 个种子沙漏逐年 `spend + drawEvent('map')`；旧档 52 岁未择路时 `drawEvent` 直接返回 `w_pick`。
- Ⅳ：接线 8 项——`guideWayDue` 读 `life.wayPickDue` 且不读 `skipped`、统一兜底入口存在、loop/年度行动/卡片/面板已接、busy 守卫、防重入、引擎优先槽。

## 3. 40/40 与测试结果

```text
$ node scripts/test-way-fallback.mjs
== Ⅰ. 40 世只走主动年度行动：way 必须在 18–20 岁内设上（40/40） ==
PASS Ⅰ-1 40/40 世 way 在 18–20 岁内设上 · 命中 40/40 · 年龄分布 [18,19,20]
PASS Ⅰ-2 玩家已择路后不再重复触发 w_pick · 40 世后续年度行动均未再出 w_pick

== Ⅱ. 折年路径（≥3 个用例）：折年后补择路，且不打断当前卡 ==
PASS Ⅱ-1 lg_night_open 折 1 年 · year 17→18 · wayDue=true · wayAt=18
PASS Ⅱ-2 e_cliff 折 2 年 · year 17→19 · wayDue=true · wayAt=19
PASS Ⅱ-3 游历·替人捎信失败折年 · year 16→18 · wayDue=true · wayAt=18 · 寿元 -2 年
PASS Ⅱ-4 探秘境·后山采药失败折年 · year 16→19 · wayDue=true · wayAt=19 · 寿元 -3 年 · 受伤：后山擦伤
PASS Ⅱ-5 斗法退避折 1 年 · year 17→18 · wayDue=true · wayAt=18 · 寿元 -1 年
PASS Ⅱ-6 折年用例 ≥3 · 5 个

== Ⅲ. 挂机路径（≥3 个用例）：沙漏翻年 / 旧档补择路 ==
PASS Ⅲ-1 沙漏挂机 seed=101 · year 16→18 · wayAt=18
PASS Ⅲ-2 沙漏挂机 seed=202 · year 16→18 · wayAt=18
PASS Ⅲ-3 沙漏挂机 seed=303 · year 16→18 · wayAt=18
PASS Ⅲ-4 旧档 52 岁未择路（drawEvent 优先槽） · year 52→52 · wayAt=52 · draw=w_pick
PASS Ⅲ-5 挂机用例 ≥3 · 4 个

== Ⅳ. 接线：统一兜底入口 · 引导跳过不再取消保底 ==
PASS Ⅳ-1 .. Ⅳ-8（8 项全过）

================ 汇总 ================
PASS 21 · FAIL 0
W6-06F 择路保底验收通过。
```

## 4. 改前 → 改后

| 路径 | 改前（W6-06 实测 / 基线代码） | 改后（W6-06F） |
|---|---|---|
| 主动年度行动（游历/静修/访友/营生/探秘境/休养） | 52 岁 `way=null`，52 张卡无 `w_pick`；非游历不抽主拍，游历主拍 `WAY_PICK` 被高优先级卡挤掉 | 18 岁由统一收尾补 `w_pick`；40 世主动年度行动 40/40 在 18–20 岁设上 `way` |
| 折年（卡选项 `spend` / 行动失败多折 / 斗法退避） | 年岁涨了但无任何择路检查 | `showEventCard` finish / `resolveAnnualOption` / `closePanel` 收尾统一补；测试 5 例 |
| 沙漏挂机（`?yearms=`） | 只有这条路径有 `guideWayDue()` → `guideWayCard()` | `loop()` 改用 `settleWayDue`；`drawEvent` 优先槽；旧档 52 岁 `drawEvent` 直接 `w_pick` |
| 引导跳过 `skipped=true` | 旧 A-16 修过一次「不因 skipped 取消」，但仍只在沙漏生效 | `guideWayDue` 只读 `life.wayPickDue`；`skipped=true` 路径 18 岁出 `w_pick` |
| 重复弹 / 打断 | 无防重入；UI 只在一处判断 | `wayCardOpen` 单卡互斥 + `wayUiBusy` 守卫；卡内选项折年等卡收完再补；Esc 不追着弹 |
| `drawEvent` 抽卡顺序 | `WAY_PICK` 在 0.25，被账本/主线/日常年年挤掉 | 前移到 0.01（立愿之后、第一笔账之前），旧档 52 岁未择路直接返回 `w_pick` |

### 4.1 真实浏览器复跑（本地 `dist`，Playwright + Chromium，1440×900）

复跑 W6-06 同一条路径：清档 → 标题「启航」→ 身份/命格 → 出身卡 → 测灵根 → 只点底栏主动年度行动（`travel` 为主，穿插 `seclude / visit / work / rest / explore`），并额外跑一遍 `lingxu.guide.v2.skipped=true`。

| 场景 | 结果 | 证据 |
|---|---|---|
| 主路径（`skipped=false`） | `way=sword`，`wayAt=18`；第 5 张卡 `w_pick@18`（前一张 `y_shoe@18`，不打断在读卡）；`wPickCount=1`（后续无重复）；`pageErrors=0` | [main-w-pick-18.png](../review/w6/W6-06F/main-w-pick-18.png)、[main-final.png](../review/w6/W6-06F/main-final.png)、[way-fallback-result.json](../review/w6/W6-06F/way-fallback-result.json) |
| 引导跳过（`skipped=true`） | `way=sword`，`wayAt=18`；`w_pick@18`；`wPickCount=1`；`pageErrors=0` | [skipped-w-pick-18.png](../review/w6/W6-06F/skipped-w-pick-18.png)、[way-fallback-result.json](../review/w6/W6-06F/way-fallback-result.json) |
| 改前对照（W6-06 报告） | 52 岁 52 张卡 `way=null`、无 `w_pick`；`skipped=true` 后 2 次年度行动（55 岁）仍 `way=null`；仅 `?yearms=300` 沙漏出 `w_pick` | `docs/handoff/REPORT_W6-06.md` §4 FAIL-1 / `docs/review/w6/W6-06/targeted-result.json`（W6-06 分支） |

主路径卡序（JSON 摘要）：`o_pick@16 → s01_gate@17 → goal_pick@18 → y_shoe@18 → w_pick@18 → e_rival@19 → wx_sword_1@20 → y_stone@20`；`skipped=true` 同样在 18 岁出 `w_pick`。

> 说明：本地 `dist` 由快照构建，缺少量美术资源（如 `/assets/npc/b_01.png`），浏览器 console 只报这些 404 资源错误；无 JS `pageErrors`（`pageErrors: []`）。

## 5. 复跑命令

```text
# 1) 语法与新增测试
node --check src/life.js && node --check src/scenes.js && node --check scripts/test-way-fallback.mjs
node scripts/test-way-fallback.mjs

# 2) 既有回归
node scripts/validate-content.mjs
node scripts/test-first-hour.mjs
node scripts/test-endings.mjs
node scripts/test-goals.mjs
node scripts/check-chain.mjs

# 3) 四步构建 + release:check
ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci
ELECTRON_SKIP_BINARY_DOWNLOAD=1 npx vite build
ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all
npm run release:check

# 4) 真实浏览器复跑（需要 python3 + playwright + /opt/google/chrome/chrome）
python3 docs/review/w6/W6-06F/tools/w606f-run.py
```

### 5.1 回归原始输出

```text
$ node --check src/life.js && node --check src/scenes.js && node --check scripts/test-way-fallback.mjs
NODE_CHECK_OK

$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/test-first-hour.mjs
PASS 88 · FAIL 0 · WARN 1
WARN 项：Ⅲ-7 陈执事记忆点在自然排期里不可靠
首小时脚本化验收通过（WARN 项按报告口径交 lead 定，不算 FAIL）。

$ node scripts/test-endings.mjs
===== 99 PASS / 0 FAIL =====

$ node scripts/test-goals.mjs
PASS 41 · FAIL 0
五幕目标验收通过。

$ node scripts/check-chain.mjs
OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）
exit=0

$ node scripts/test-way-fallback.mjs
PASS 21 · FAIL 0
W6-06F 择路保底验收通过。

$ npm run release:check
PASS 33 / FAIL 0
全部通过
```

四步构建日志（全部 exit 0）：

```text
1) ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci → added 423 packages in 6s
2) ELECTRON_SKIP_BINARY_DOWNLOAD=1 npx vite build → built in 409ms
3) ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all → exit 0
4) npm run release:check → 33 PASS / 0 FAIL · 全部通过
```

## 6. 改动文件清单

| 文件 | 改动 |
|---|---|
| `src/life.js` | 新增 `WAY_DUE_YEAR` / `wayPickDue`；`drawEvent` 的 `WAY_PICK` 前移至 0.01（立愿后、第一笔账前），删除旧 0.25 分支 |
| `src/scenes.js` | `guideWayDue` 统一口径；新增 `wayCardOpen` / `settleWayDue` / `wayUiBusy` / `scheduleWayDue`；接入 `syncHud` / `showYearChoice` / `resolveAnnualOption` / `doYear` / `closePanel` / `showEventCard` / `loop` |
| `scripts/test-way-fallback.mjs` | 新增自动化验收（40 世主动年度行动 + 折年 5 例 + 挂机 4 例 + 接线 8 项） |
| `docs/review/w6/W6-06F/` | 真实浏览器截图（主路径/跳过引导）、`way-fallback-result.json`、复跑脚本 `tools/w606f-run.py` |
| `docs/handoff/REPORT_W6-06F.md` | 本报告 |

**未碰**：`src/data_*.js`、`scenes.html`、`scripts/release-check.mjs`、`package.json`、W6-02/W6-05 既有改动；构建副产物（根目录 `abyss.js/petal2d.js/secret-realm.bundle.js/shijing.js/walk.js/yujian.js`）未提交；未推 `main`。

## 7. 交付与推送记录

- 分支：`deliver/W6-06F`
- 基线：`deliver/W6-05` @ `1771c29`
- 代码/测试/证据提交：`448e2fce21dc75a63df358f4572dadb04d5e490f`
- 推送：`git push -u origin deliver/W6-06F` 成功（无 403）；token 仅经临时 `GIT_ASKPASS` 进程环境变量传入，未写入任何文件/报告/`.git/config`。
- `git ls-remote` 原始输出（回填时远端 = 代码提交 `448e2fc`）：

```text
448e2fce21dc75a63df358f4572dadb04d5e490f	refs/heads/deliver/W6-06F
```

- 说明：随后仅追加上面本节回填（docs-only）再推一次；代码/测试/截图未变。远端分支：`https://github.com/Hangee-AI/xiuxian-assist/tree/deliver/W6-06F`。
