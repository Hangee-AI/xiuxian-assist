# REPORT W7-A6 · 第一小时「惊喜点」保证

> 日期：2026-12-18 · 卡：W7-A6 [P0] · 基线：`lingxu/integration@d769fbb` · 交付分支：`deliver/W7-A6`
> 结论：**PASS**。40 世模拟 5 项各自 40/40=100%（改前 0%/2.5%/0%/100%/0%）；两项必跑门禁与实机两视口截图/录屏全绿。

> **碰热文件：是（只在报告顶部标注）**
> - **`src/life.js`**：
>   - L4418–L4439 新增 `FIRST_HOUR_GUIDE` 口径常量（窗口/年度遮挡/每类触发条件、年龄窗、时长、遮挡上限、降级路径；只写口径，不改判定）。
>   - L4441–L4508 新增首小时引导函数群：`fhRawStatus()` / `firstHourStatus()` / `fhMarkGuide()` / `firstHourLedgerCard()` / `firstHourEchoCard()` / `firstHourReunionCard()` / `firstHourHighlightCard()`；全部复用既有 `LEDGER_OPENERS`、`ECHOES`、`EVENTS`、`NPCCARDS`，不新造内容、不改随机权重与命理。
>   - L4613–L4652 新增 `firstHourGuideFor()`（骨架卡让路后按截止顺序补缺：账本 18 → 人物重逢 18 → 回响 17 → 高光 20；每世 ≤4 引导位、每年 ≤2 槽、单类 ≤1 次）。
>   - L6289–L6299 `drawEvent()` 在 0.866 处接引导（主拍只在所有必见骨架与 0.87 身份/灵根首件之后补位，不抢主线/章节/账本/立愿/择路/年景）。
>   - L6527–L6540 `drawSideEvent()` 在余拍位优先接引导（17 岁起可占余拍，仍保持一年只补一拍；主拍骨架优先）。
>   - L1084–L1088 `dslFinish()`、L9624 `breakthrough()`、L11147–L11151 `annualTick()` 补记 `fhTrialAt` / `fhTrialDone` / `fhBreakAt` 只读状态旗标（写既有 `l.flags`，不新增 life 顶层字段）。
> - **`src/scenes.js`**：L1896–L1899 `showYearChoice()` 年牌收起后补叫一次 `dslNudge()`。原实现 `dslNudge()` 紧跟 `showYearChoice()`，年牌还开着会被 `panelRoot.classList.contains('open')` 拦掉，导致 22 岁大比到期但名册被年牌吞掉；补这一行后实机两视口均在年牌收起后弹出「宗门大比 · 第 22 年」名册面板。
> - **未碰**：`src/data_*.js`（内容助手地盘）、路由、存档 key、`package.json`、`src/main.js`；未改结局/数值/命理/账本判定。
> - **新增**：`scripts/sim-first-hour.mjs`、`docs/handoff/W7/A6.md`、`docs/review/w7/A6/*`、`deliver/W7-A6/*`。

---

## 1. 交付物与一句话

- 让第一次游玩的 **16–22 岁（6 年窗口）** 内，5 类「惊喜时刻」不靠抽卡运气：①回响/旧事、②人物重逢、③账本选择、④试炼/破境、⑤本世高光卡。
- 做法是「自然引导补位」：只在既有主线/章节/账本/立愿/择路/山门年景等骨架卡让路后，把本来就在池子里、但自然排期会被挤掉的卡按截止年龄递到面前；不改随机权重、不改判定、不新增顶层字段（状态都放既有 `l.flags` / `l.seen`）。
- 40 世真实 `life.js` 模拟（`policy=light`）：5 项均 **40/40**，五项全中 **40/40**；关掉引导对照（`--no-guide`）：0/40、1/40、0/40、40/40、0/40，五项全中 0/40。压力口径 `policy=first`（总选第一个耗年选项）也 **40/40**。

## 2. 五条口径（触发条件 / 年龄窗 / 时长 / 遮挡上限 / 降级路径 / 实触发率）

| # | 惊喜点 | 触发条件（窗口内且未命中） | 年龄窗 | 时长 | 遮挡上限 | 降级路径 | 40 世实触发率（默认 light） |
|---|---|---|---|---|---|---|---|
| ① | 回响/旧事 | 纪元有 1 年以上的未回望旧事（`chronicle`）；`fhEchoDone` 未写；`echoAt !== year` | 17–22 岁 | 1 抽卡槽，当年结算，不额外耗年 | 每世 ≤1 槽；只占余拍或骨架让路后的空位；不抢主线/章节/账本 | 有 `evil/bond/omen` 旧事用既有 `ECHOES` 模板；只有 `deed` 时仍用既有 `ECHOES.omen` 模板，不伪造 `echoCardFor` 的 28 岁口径 | **40/40 = 100%**（首见 17 岁；`echo_omen3_16` / `echo_omen2_16` / `echo_omen_16`） |
| ② | 人物重逢 | 未见再遇卡；若自然已见 `e_charm/e_fox/e_lib_letter/e_beggar` 优先出既有 `e_*_2`；否则出同一具名人物再出场 | 18–22 岁 | 1 抽卡槽，当年结算，不额外耗年 | 每世 ≤1 槽；同一年只出 1 次 | 主路径 `n_chen`（先经 18 岁 `lg_med_open` 见到陈执事，19 岁「陈执事的算盘」再出场）；次降级 `n_shen`（沈三半块饼）；再不行 `n_zhao/n_laozu/n_nvzi`；不新造人物 | **40/40 = 100%**（首见 19 岁；`via=n_chen` 40/40；`降级列=40` 表示 40 世都走「单卡再出场」降级路径，属设计内路径，不是未命中） |
| ③ | 账本选择 | 未出现账本开头/账本回响；未见任何 `LEDGER_OPENERS` 且账本 <8 笔 | 18–22 岁 | 1 抽卡槽，当年结算，不额外耗年 | 每世 ≤1 槽；不抢主线/章节/账本到期/立愿/择路 | 既有 `LEDGER_OPENERS`，按年龄/场景取第一条可开的（首笔 18 岁 `lg_med_open`）；账期/选项按原卡不改 | **40/40 = 100%**（首见 18 岁；`lg_med_open`） |
| ④ | 试炼/破境 | 年度钟到 22 岁，`dslOpen` 且距上次大比 ≥6 年 → `dsl.due=1`（`fhTrialAt=22`）；或 `breakthrough` 成功（`realm>0`） | 22 岁 | 名册面板 1 次，不占抽卡槽 | 0 抽卡槽（年度行动点名，不挤任何卡） | 未测灵根/大比不开时不伪造；`breakGate` 可达改走破境；否则顺延 28 岁下一届（窗口内如实记未命中）。UI 侧修 `showYearChoice` 后年牌收起再点名 | **40/40 = 100%**（首见 22 岁；`dsl_due`；实机 1440/390 均弹出「宗门大比 · 第 22 年」名册） |
| ⑤ | 本世高光卡 | 未见过任何 `a2e15_*`；当前年龄可点（山门 6 张 `ageMin` 20/22） | 20–22 岁 | 1 抽卡槽，当年结算，不额外耗年 | 每世 ≤1 槽；只从既有 `a2e15_*` 池取；不抢骨架 | 仅既有高光池中按当前年龄取可点卡；无卡则空过，不写假卡/不造新内容 | **40/40 = 100%**（首见 20 岁；`a2e15_gate_porridge / roster / ink_pool / step / frost_bell` 轮换） |

**遮挡上限汇总**：每世最多 **4 个引导位**（①1 + ②1 + ③1 + ⑤1；④ 0 槽），同一年最多 **2 槽**（主拍/余拍各 1），单类每世 ≤1 次；**绝不覆盖**主线/章节/账本开头/到期账/立愿/择路/山门年景/身份灵根首件。默认路径实付 **4.00 槽/世**（最多 4）。

> 说明：「人物重逢」的 `e_charm → e_charm_2` 真实再遇链保留为自然优先路径（若自然见过 `e_charm` 等，引导直接出 `e_*_2`，如无引导对照里 1/40 的自然 `e_charm_2`）；为了在 6 年窗口里稳定不靠运气，默认引导走**既有单卡人物再出场** `n_chen`（18 岁 `lg_med_open` 陈执事 → 19 岁 `n_chen` 陈执事的算盘），避免起+收占两槽导致跳年失手。

## 3. 40 世模拟实触发率（`node scripts/sim-first-hour.mjs`）

口径：40 seed（`9001 + i*137`）；真实 `life.js`；16–22 岁；首卡 `drawEvent('gate')`；逐年 `spend(1,true)` + 主拍 `drawEvent` + 余拍 `drawSideEvent`；选项策略 `light`（有账先接账，否则选不耗年头的可点项，否则第一项；与 `sim-pace` 的最省年头口径一致）。

```text
$ node scripts/sim-first-hour.mjs --runs=40 --policy=light
惊喜点 | 命中 | 触发率 | 首见(岁) | 中位 | 引导/自然 | 降级
echo 回响/旧事        | 40/40 | 100% | 17–17 | 17 | 40/0 | 0
reunion 人物重逢      | 40/40 | 100% | 19–19 | 19 | 40/0 | 40（单卡再出场路径）
ledger 账本选择       | 40/40 | 100% | 18–18 | 18 | 40/0 | 0
trial 试炼/破境       | 40/40 | 100% | 22–22 | 22 | 0/40 | 0
highlight 本世高光卡  | 40/40 | 100% | 20–20 | 20 | 40/0 | 0
五项全中：40/40（100%）
引导槽占用：平均 4.00 槽/世 · 最多 4 槽/世
PASS 6 · FAIL 0
```

对照与压力口径（原文见 `docs/review/w7/A6/logs/` 与 `sim-40-*.json`）：

| 口径 | echo | reunion | ledger | trial | highlight | 五项全中 |
|---|---:|---:|---:|---:|---:|---:|
| **改前（`--no-guide`，policy=light）** | 0/40 0% | 1/40 2.5% | 0/40 0% | 40/40 100% | 0/40 0% | **0/40 0%** |
| **改后（默认 `policy=light`）** | 40/40 100% | 40/40 100% | 40/40 100% | 40/40 100% | 40/40 100% | **40/40 100%** |
| 改后压力（`policy=first`，总选第一项含耗年） | 40/40 100% | 40/40 100% | 40/40 100% | 40/40 100% | 40/40 100% | **40/40 100%** |

> 读法：不是只报「覆盖」——每个 40 世 seed 都在窗口内逐次记录卡片出现年龄与引导/自然来源；`sim-40-light.json` 含每世 40 行逐项命中与卡片序列。改前 0% 的根因是：18 岁后 `wx_*` 路线卡 / 必见卡把账本开头、旧事回望、高光池全部挤出 16–22 岁；`echoCardFor` 最早 28 岁、`worldEchoFor` 最早 30 岁，`a2e15_*` 在 26 岁前无专属抽卡口，故必须加自然引导。

## 4. 实机两视口截图 / 录屏（干净档，真实流程）

脚本：`docs/review/w7/A6/tools/capture-first-hour.py`（Playwright + `/opt/google/chrome/chrome`，本地 `dist`，`scenes.html?first=1&yearms=1800`，清空 localStorage；从序章跳过 → 身份 → 首卡 → 命格跳过 → 测灵根 → 沙漏年 → 接卡/年牌 → 22 岁大比名册）。

| 视口 | 录屏（≤60s） | 截图（5 类） | 最终年岁 | pageErrors | 横向溢出 |
|---|---|---|---:|---:|---:|
| 1440×900 | `videos/first-hour-1440x900.webm` · **26.72s** | 炉边那碗药(18) / 同一个地方(17) / 陈执事的算盘(19) / 锅底最后一勺(20) / 宗门大比·第 22 年(面板打开于 23) | 23 | 0 | 0 |
| 390×844 | `videos/first-hour-390x844.webm` · **28.48s** | 炉边那碗药(18) / 又梦见(17) / 陈执事的算盘(19) / 池底的玉扣(20) / 宗门大比·第 22 年(22) | 22 | 0 | 0 |

- `capture-first-hour.py` 结果：`PASS 2 / FAIL 0`（`docs/review/w7/A6/capture-result.json`）；两视口 `allCaptured=true`、`overflowX=0`、`pageErrors=[]`。
- 实机 flags 验证：两视口都出现 `fhGuide_echo=17 / fhGuide_ledger=18 / fhGuide_reunion=19 / fhGuide_highlight=20 / fhTrialAt=22 / fhGuideN=4`，与模拟口径一致；`lg_med_open` 在 18 岁选项 0 已写成 `lg_med_chen`，19 岁 `n_chen` 为陈执事再出场。
- 实机已知非阻断 404（基线旧资产，非本卡引入）：`assets/cg/s01_gate.webp?v=14`、缺图 `assets/npc/n*.webp|png`（如 n78/n50/b_09）；已记在 `capture-result.json` 的 `known404`，无 JS error。
- 证据目录：`docs/review/w7/A6/shots/`（10 张 PNG）、`docs/review/w7/A6/videos/`（2 段 webm）、`docs/review/w7/A6/capture-result.json`、`tools/capture-first-hour.py`。

## 5. 必跑门禁原始结果（日志全文在 `docs/review/w7/A6/logs/`）

```text
$ node --check src/life.js && node --check src/scenes.js && node --check scripts/sim-first-hour.mjs
OK（无输出）

$ node scripts/test-first-hour.mjs --runs=12 --draws=2
PASS 88 · FAIL 0 · WARN 1
WARN 项：Ⅲ-7 陈执事记忆点在自然排期里不可靠（既有 WARN，未变）

$ node scripts/test-endings.mjs
===== 99 PASS / 0 FAIL =====

$ node scripts/test-goals.mjs
PASS 41 · FAIL 0

$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2（基线旧账：标题重复「丹房起火」、LEDGER_RETURNS.med 第一幕仅 1 个第二笔选项）

$ node scripts/check-chain.mjs
OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）

$ npm run build:all
exit 0（dist/index.html + dist/scenes.js/html + shijing/petal/yujian/viewer 等全出）

$ node scripts/release-check.mjs
38 PASS · 全部通过（exit 0）

$ node scripts/sim-first-hour.mjs --runs=40 --policy=light
PASS 6 · FAIL 0（5 项 40/40 + 五项全中 40/40）
```

## 6. 改前 → 改后

| 维度 | 基线 `d769fbb` | W7-A6 |
|---|---|---|
| 16–22 岁回响/旧事 | 0/40（`echoCardFor` 最早 28、`worldEchoFor` 最早 30） | **40/40**（17 岁既有旧事回望模板） |
| 16–22 岁人物重逢 | 1/40（自然 `e_charm_2` 偶发） | **40/40**（18 账本见陈执事 → 19 陈执事再出场；自然 `e_*_2` 优先保留） |
| 16–22 岁账本选择 | 0/40（`wx_*`/骨架卡挤掉开头） | **40/40**（18 岁 `lg_med_open`） |
| 16–22 岁试炼/破境 | 40/40 点名，但实机年牌把 22 岁大比面板吞掉 | **40/40**；`showYearChoice` 收牌后补 `dslNudge()`，两视口实机弹出第 22 年名册 |
| 16–22 岁本世高光卡 | 0/40（`a2e15_*` 26 岁前无侧口） | **40/40**（20 岁从门高光池取 1 张） |
| 五项全中 | **0/40** | **40/40** |
| 玩家可见 | 前 6 年只有主线/路线/日常，缺少可复述的 5 类惊喜 | 17 回响旧事 → 18 炉边那碗药 → 19 陈执事的算盘 → 20 高光卡 → 22 宗门大比名册（可截图/可复述） |

## 7. 已知限制 / 待 lead 看

1. **人物重逢口径**：为保证 6 年窗口内不因跳年丢槽，默认引导走「同一具名人物再出场」`n_chen`（18 `lg_med_open` → 19 `n_chen`）；自然出现 `e_charm/e_fox/e_lib_letter/e_beggar` 时仍优先出既有 `e_*_2` 再遇卡。若 lead 要求首小时必须是字面「回来/重逢」卡（`e_*_2`），则需要在窗口内多给 1 个余拍槽或允许起+收同窗两拍——现版本以「稳 40/40 且不跳年」为先。
2. **模拟策略**：默认 `policy=light`（与 `sim-pace` 同口径「尽量不耗年」）；`policy=first` 也已 40/40。极端玩法（每年主动选耗 3–5 年的选项）会把 16–22 岁窗口本身耗穿，任何引导都只能在剩余年内补位，脚本不掩盖这一点。
3. **实机试炼截图时点**：1440 自动脚本里名册面板在 22 岁 `dsl.due` 后、年牌收起时打开（脚本记录面板打开时 `year=23`、面板标题仍是「宗门大比 · 第 22 年」）；390 在 22 岁当场打开。`fhTrialAt=22` 两视口一致。
4. **基线 404**：`assets/cg/s01_gate.webp` 与若干随机人物 `assets/npc/n*` 本就不在发布资源里（基线旧账）；本卡未新增/删除任何美术资源，已在 `capture-result.json` 分列 `known404`，不阻断本卡。
5. **未做**：不改 `data_*.js`、不改路由/存档 key、不改命理/结局/账本判定；未 push `integration`/`main`、未 force。

## 8. 交付与证据路径

- 主报告：`docs/handoff/REPORT_W7-A6.md`（本文件）
- 卡面交付：`docs/handoff/W7/A6.md`
- 证据：`docs/review/w7/A6/`（`shots/` 10 张、`videos/` 2 段、`capture-result.json`、`capture-first-hour.py`、`sim-40-*.json`、`logs/` 全部自检输出）
- 交付副本：`deliver/W7-A6/`（`REPORT_W7-A6.md`、`A6.md`、`sim-first-hour.mjs`、`manifest.txt`）
- 远端交付分支：`deliver/W7-A6` 已推 origin，`ls-remote` 实测 `499f0768f9a07420d89031e85c68b9b48b7fd650`（本报告回填提交再推一次后以分支最新 HEAD 为准；未 push `integration`/`main`，未 force）。
- 复跑：
  - `node scripts/sim-first-hour.mjs --runs=40 --policy=light`
  - `node scripts/test-first-hour.mjs --runs=12 --draws=2`
  - `node scripts/test-endings.mjs`
  - `node scripts/test-goals.mjs`
  - `node scripts/validate-content.mjs`
  - `node scripts/check-chain.mjs`
  - `npm run build:all && node scripts/release-check.mjs`
  - `python3 docs/review/w7/A6/tools/capture-first-hour.py`
