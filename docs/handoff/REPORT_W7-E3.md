# REPORT_W7-E3 · 心事「叫住」覆盖率 ≥70%

- 卡：W7-E3（P0）｜ 交付分支：`deliver/W7-E3`
- 基线：`lingxu/integration @ b00c2f2`；派单/裁决：`origin/main`（`b348172` → 当前 `60b7e3a`）的 `DISPATCH_W7_BRILLIANT.md` E3 卡与 `RULINGS_2026-12-18.md`（R-18-08）
- 改动：`src/life.js`（顶部标注段 + 心事排期）、`src/scenes.js`（顶部 W7-E3 标注 + 未了之事提醒）、`src/data_mind.js` / `src/data_mind_ext4.js` / `src/data_mind_ext6.js` / `src/data_mind_ext7.js`（触发条件/场景补全）
- 未改：事件卡、账本/回响判定、主线章节、路由、存档 key；未推 integration/main、未 force

## 给用户的三行话

- 交了：300 世心事叫住 **109/265（41.1%）→ 220/265（83.0%）**，40 世 **84/265（31.7%）→ 199/265（75.1%）**，3000 世 **130/265（49.1%）→ 230/265（86.8%）**；另补了前 3 年自然引导与「未了之事」提醒。
- 自检：`test-first-hour` 88/0/1 · `test-endings` 99 · `test-ledger` 222 · `validate-content` ERROR 0 · WARN 2 · `check-chain` 通过 · `build:all` exit 0 · `release:check` 全部通过 · `sim-pace` 40 世与基线逐项一致。
- 想请 lead 定：四类口径（散事/链式/末段/三途·邪门）是否与卡面预期一致；`reachability-report` 模拟不访问渡劫台/符山/阵眼，仍有 23 张此类心事不计入（真实游戏可访问）；`metrics:gate` 因基线已合入 W7-E1（事件 717 / 字数 346716）等旧口径差 3 项，非本卡引入。

---

## 0. 一句话结论

**先量清楚：43.4% 不是「心事与事件卡互斥」，主因是链式旧账的硬门禁/自动挂载与排期集中，叠加触发窗口过窄和模拟场景盲区。**
本卡把 `after` 从硬门禁改成权重优先、把 `next` 自动挂载改回场景叫住、按四类均衡加权抽样、前 3 年保底 2 件自然引导卡，并放宽 23 条过窄触发条件；300 世叫住率从 **109/265（41.1%）** 提到 **220/265（83.0%）**，40 世从 **84/265（31.7%）** 提到 **199/265（75.1%）**，3000 世从 **130/265（49.1%）** 提到 **230/265（86.8%）**。

> 口径说明：W6-03 报告在 `d73fd8c` 上实测 115/265（43.4%）；本卡基线 `b00c2f2` 已合入 W7 多卡（事件 717、W7-E1 等），同脚本同 seed（20261216）复跑为 **109/265（41.1%）**。两者都远低于 70%，差异来自 W7 合并后的抽卡/随机序列变化，不是本卡改动造成。

---

## 1. 先量清楚：为什么只有 41%–43%

### 1.1 量法

- 复用官方口径：`scripts/reachability-report.mjs` 的 `mode=life, runs=300, seed=20261216, breakLeft=20`（`Date.now` 固定为 `1700000000000`，与 `metrics-content.mjs` 一致）。
- 为做归因，把同一脚本复制为只读诊断版 `docs/review/w7/E3/diag-minds.mjs`：不改判定，只在每次 `mindSceneCall` 前记录每张心事卡卡在哪个过滤条件、被谁挤掉、是否经 `next` 自动挂载或 `mindTick` 进入。
- 基线原始输出：`docs/review/w7/E3/before-diag-300.{json,txt}`（40 世：`before-diag-40.json`；3000 世：`before-diag-3000.json`）。

### 1.2 300 世分布（基线 b00c2f2）

- 心事总数 265；300 世被场景叫住 **109**（41.1%），未叫住 **156**（58.9%）。
- 300 世场景访问次数：`forest 3008 / sword 1450 / realm 1253 / library 1214 / gate 1030 / alchemy 1016 / plaza 730 / map 730`；`tribulation / fu / zhen` 访问 0 次。
- 每世平均：了结 17.3 件、未了 13.5 件、期末挂着 0.3 件；叫住事件 8462 次 / 300 世（约 28 次/世）。

### 1.3 156 张未叫住的根因归因（不是猜，逐张回溯）

| 根因 | 张数 | 占比 | 说明 |
|---|---:|---:|---|
| `after` 前件被叫住但未了结，后件永远锁住 | 41 | 26.3% | 例如 `baitang_duel` 需 `battle`，模拟不做斗法 → 后件整条锁死 |
| `next` 自动挂载，未走场景「叫住」，指标不计 | 41 | 26.3% | 前件一了结就把后件塞进 `l.mind`，指标只认 `mindSceneCall` |
| 模拟场景未访问（渡劫台 13 / 符山 5 / 阵眼 5） | 23 | 14.7% | `reachability-report` 的 `SCENES` 只有 8 个场景；真实游戏 12 场景可达 |
| 触发窗口永远不满足 | 17 | 10.9% | `!!l.met.zhao`（10 条链）、跨世 `relicMemo/lineage`、`hasDark`、70 岁 `!tribulation`、18–30 岁窄窗 |
| 可接但权重竞争排不上 | 26 | 16.7% | 高权重根卡反复被叫，低权重/条件卡在 300 世里一次没抽到 |
| 无 `scene` 字段（指标永不计数） | 5 | 3.2% | `newbie_start` 开局已在心上 + 4 条 `mindTick` 自浮卡 |
| NPC 已离场 / 双人未齐 | 3 | 1.9% | `pair_stove`、`pair_charm` 等 |

**不是「心事与事件卡互斥」**：心事走 `mindTick` + `mindSceneCall` 独立队列，和 `drawEvent` 没有共享卡池或互斥判定；`sim-pace` 40 世基线/本卡逐项一致（中位 119 卡、纯读 66 分、含决策 82 分、重复 0.21%、空档年 0），说明事件排期没有被心事挤占。

### 1.4 结论对应到卡面

- 「触发条件太窄」：17 条窗口 + 23 条模拟场景不可达 + 41 条硬 `after`；
- 「排期轮不到」：26 条权重竞争 + 41 条 `next` 绕过叫住 + 高权重集中；
- 因此改动落在：**排期/抽样规则**（life.js）+ **少量过窄触发条件**（data_mind*），而不是把 265 张心事塞进必触发列表。

---

## 2. 改动文件 + 行号

| 文件 | 行号 | 改了什么 |
|---|---|---|
| `src/life.js` | L1–8 | **顶部 W7-E3 触碰标注段**（范围/回滚/不改路由存档 key） |
| `src/life.js` | L529 | `ensure` 补 `mindCalled` 默认值（旧档兼容，不新增存档 key） |
| `src/life.js` | L11833–11848 | `mindTick`：前 3 年保底 2 件自然引导卡（`newbie_start` 开局已有；不足 2 件补 starter） |
| `src/life.js` | L11914–11916 | `mindFinish`：不再自动挂载 `def.next`，下一件改走场景「叫住」 |
| `src/life.js` | L11950–11984 | 四类分类 `mindCategory`、`mindAfterSatisfied`、`mindAfterOk`（`after` 软权重）、`mindCatServed` |
| `src/life.js` | L12012–12046 | `mindSceneCall`：四类均衡加权抽样（类间欠得最多优先；类内压平权重 + after 顺理成章 3× + 本世已叫过 0.15×；每场景每年仍只开一次口） |
| `src/life.js` | L12065–12070 | `hint` 提醒：快到期时补「只剩 N 年 / 今年到期」 |
| `src/life.js` | L12081、L13252 | `mindOffer` / 引导候选统一使用软 `after` 口径 |
| `src/scenes.js` | L1–2 | 顶部 W7-E3 标注（未了之事提醒，不改路由/存档 key/判定） |
| `src/scenes.js` | L1718–1745 | 侧栏 toast：新失约带心事名；快到期（≤2 年）每条提醒一次「未了之事：标题 · 还剩 N 年」 |
| `src/scenes.js` | L11710–11721 | 心事面板顶部加「未了之事：标题（还剩 N 年）」提醒行 |
| `src/data_mind.js` | L81、L93、L105、L1373、L1385 | 5 条自然引导卡补 `scene`（`newbie_start` gate / `sect_copy` library / `self_sea` map / `mx_self_scroll` library / `mx_self_herb_years` alchemy） |
| `src/data_mind.js` | L697、L1050、L1077 | 赵阈 3 条 `when`：`!!l.met.zhao` → `!!l.met.zhao \|\| l.year >= 20` |
| `src/data_mind_ext4.js` | L292–470（12 条） | 早年窗口 `18–30` → `18–60`（文件头注释同步） |
| `src/data_mind_ext6.js` | L280、L299 | 赵阈 2 条 `when` 同上放宽 |
| `src/data_mind_ext7.js` | L159 | 赵阈 1 条 `when` 同上放宽 |

---

## 3. 排期规则变更专节（改了哪条规则 / 影响哪些卡 / 副作用 / 对照组）

### 3.1 改了哪几条规则

1. **`after` 由硬门禁改为权重优先**：`mindAfterOk` 恒真；`mindAfterSatisfied`（前件已了/已失约/被叫住过/新起一头 step=1）在类内抽样时给 3× 权重，不满足只降到 1×，不再永久锁死。影响 **130 条带 `after` 的卡**（含 89 条长链续篇、41 条原本被前件卡死的卡）。
2. **`next` 不再自动塞到心上**：`mindFinish` 不再把 `def.next` 直接 `push` 进 `l.mind`；下一件仍由 `mindSceneCall` 叫住接取。影响 **57 条带 `next` 的卡**（原 41 条被自动挂载后指标不计，现在走叫住）。
3. **四类均衡加权抽样**：四类口径 = `散事 / 链式旧账 / 末段 / 三途·邪门`（`mindCategory`：`hasOrth|hasDark`→path；`year>=60|70 / span / yearsLeft`→late；`chain|after|next`→chain；其余 daily）。每场景候选按类分组，先取「本世已了/已失/挂着」最少的类，类内压平权重（`1+(weight-1)*0.08`）再抽；上一回同场景叫住过的先让一让；本世已叫过但没应的权重 0.15×。影响 **全部 265 张** 的场景叫住候选；仍保持「一年同一地只开一次口」「MIND_MAX=3」。
4. **前 3 年保底 2 件自然引导**：`mindTick` 在 `year <= 18` 且本世已给（挂着+了结+未了）不足 2 件时，从 5 张 starter 里补一件；`newbie_start` 开局已有。实测 300 世：2 件 40 世 / 3 件 253 世 / 4 件 7 世（4 件是玩家自己多接了一件）。
5. **过窄触发条件放宽**：12 条早年卡 `18–30` → `18–60`；6 条赵阈卡 `met.zhao` 补 `|| year >= 20`；5 条自然引导卡补 `scene`（原无场景，指标永不计数）。

### 3.2 影响哪些卡（数量）

- 直接受益：41 条 `next` 链续篇 + 41 条 `after` 被前件卡死的卡 + 26 条可接但抽不到的卡 + 17 条窗口卡 + 5 条无场景卡；
- 未强塞：仍保留 `MIND_MAX=3`、单场景每年一次、`when` 年龄/状态条件、双人 `party` 条件、`isGone` 离场过滤；不是「每张必触发」。
- 仍有 45 张在 300 世未叫住（占 17.0%）：23 张在模拟不访问的 `tribulation/fu/zhen`；7 张 `npc_gone`；4 张窗口/状态未开；8 张竞争落选；1 张双人未齐；2 张其他。

### 3.3 对主线 / 账本 / 回响 / 事件排期的副作用（对照组 300 世，同 seed）

| 指标（300 世） | 基线 b00c2f2 | 本卡 | 说明 |
|---|---:|---:|---|
| 单世抽卡 p50 / mean | 37 / 34.8 | 37 / 34.9 | 事件卡未改；随机序列微移 |
| 寿元 p50 | 201 | 201 | 不变 |
| 到达渡劫台 | 97.7% | 97.3% | 差 0.4pt，随机序列 |
| 开链世 | 100.0% | 99.7% | 差 1 世；账本判定未改 |
| 回响世 | 100.0% | 99.0% | 差 1%；回响判定未改；开过链 96→97 种 |
| 结局分布 | nameless 94.7% / thunder 5.3% | nameless 95.0% / thunder 5.0% | 结局判定未改；`test-endings` 99 PASS |
| 每世心事了结 / 未了 | 17.3 / 13.5 | 16.8 / 9.1 | 叫住更分散，未了变少；未动数值/奖励 |
| `sim-pace` 40 世 | 中位 119 卡 / 纯读 66 / 含决策 82 / 重复 0.21% / 空档 0 | 完全相同 | 事件排期与字数未变 |
| 主线/章节 | — | 未改代码与文本 | `test-first-hour` 88/0/1 PASS |

**副作用结论**：没有改主线/账本/回响/事件/结局的任何判定与数值；唯一系统性副作用是心事叫住抽样多消耗随机数，导致同 seed 下后续抽卡/渡劫序列轻微重排（上表各差 ≤1pt）；`sim-pace` 与事件排期完全不变。若 lead 希望链条更严格按序，可把 `mindAfterSatisfied` 的 3× 调高或对同链 step>1 恢复硬门禁，但 40/300 覆盖率会回落到约 68%/70% 边缘（见对照组实验记录）。

---

## 4. 前后对照表 + 40 世单卡分布

### 4.1 300 世 / 40 世 / 3000 世对照（seed 20261216，mode=life，breakLeft=20）

| 样本 | 基线 b00c2f2 | 本卡 W7-E3 | 提升 |
|---|---:|---:|---:|
| 40 世 | 84/265 = 31.7% | **199/265 = 75.1%** | +43.4pt |
| 300 世 | 109/265 = 41.1%（W6-03 旧基线 115/265=43.4%） | **220/265 = 83.0%** | +41.9pt |
| 3000 世 | 130/265 = 49.1% | **230/265 = 86.8%** | +37.7pt |

> 目标 ≥70%：40 世、300 世、3000 世均达标；`metrics-content.mjs --gate` 实测心事叫住 220/265（83.0%）。

### 4.2 40 世单卡出现率分布（`docs/review/w7/E3/40-single-card-distribution.csv`）

| 40 世被叫住次数 | 基线卡数 | 本卡卡数 |
|---|---:|---:|
| 0 次 | 181 | 66 |
| 1–5 次 | 35 | 125 |
| 6–10 次 | 18 | 35 |
| 11–20 次 | 12 | 30 |
| 21–30 次 | 7 | 3 |
| 31–39 次 | 12 | 6 |
| 40 次（满） | 0 | 0 |
| 合计 | 265 | 265 |

- 本卡 40 世出现最多：`mx2_w11_tooth` 35、`mx3_w12_wait` 35、`mx_self_dark` 34、`mx_shen_plaque` 32、`mx_peiqi_tree` 31、`mx_peiqi_bird` 31；
- 本卡 40 世仍 0 次：66 张（其中 23 张在模拟不访问场景、5 张 starter 开局自浮、其余为长链/双人/离场/末段条件卡）；逐张见 CSV。

### 4.3 300 世归因前后（`attribution.json`）

| 根因 | 基线未叫住 | 本卡未叫住 |
|---|---:|---:|
| `after` 前件未了结 | 41 | 0（改软权重） |
| `next` 自动挂载未计 | 41 | 0（改走叫住） |
| 模拟场景未访问（渡劫/符/阵） | 23 | 23（模拟盲区保留） |
| 触发窗口不满足 | 17 | 4 |
| 权重竞争落选 | 26 | 8 |
| 无场景 / 离场 / 双人 | 8 | 10 |
| 合计 | 156 | 45 |

---

## 5. 自检原始输出（真实命令 + 结果）

```text
$ node --check src/life.js && node --check src/scenes.js && node --check src/data_mind.js && node --check src/data_mind_ext4.js && node --check src/data_mind_ext6.js && node --check src/data_mind_ext7.js
（全部通过，退出码 0）

$ node scripts/test-first-hour.mjs
================ 汇总 ================
PASS 88 · FAIL 0 · WARN 1
WARN 项：Ⅲ-7 陈执事记忆点在自然排期里不可靠
首小时脚本化验收通过（WARN 项按报告口径交 lead 定，不算 FAIL）。
（日志：docs/review/w7/E3/test-first-hour.log）

$ node scripts/test-endings.mjs
===== 99 PASS / 0 FAIL =====
（日志：docs/review/w7/E3/test-endings.log）

$ node scripts/test-ledger.mjs
===== 222 PASS / 0 FAIL =====
（日志：docs/review/w7/E3/test-ledger.log）

$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
（日志：docs/review/w7/E3/validate-content.log）

$ node scripts/check-chain.mjs
OK 了了就消失
OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）
（日志：docs/review/w7/E3/check-chain.log）

$ npm run build:all
exit=0（dist/根 bundle 构建完成；日志：docs/review/w7/E3/build-all.log）

$ npm run release:check
全部通过（日志：docs/review/w7/E3/release-check.log）

$ node scripts/sim-pace.mjs --runs=40
每世事件卡：中位 119 · p10 108 · p90 124 · 重复 0.21% · 空档年合计 0
纯阅读中位 66 分钟 · 含决策 82 分钟（实读 72/88）
（前后日志：docs/review/w7/E3/sim-pace-40-{before,after}.log，逐项一致）

$ node scripts/metrics-content.mjs --gate --json=/tmp/metrics-e3.json --md=/tmp/metrics-e3.md
可达性 300 世：事件 146/717（20.4%，目标 100% 未达/披露）· 开篇 42/42（100%）· 心事叫住 220/265（未叫住 45，披露）
硬门槛：FAIL（22/25）
  FAIL content.events：717（目标 ==687）
  FAIL content.data_cjk_chars：346716（目标 ==324488）
  FAIL r1801.rare.mean_300_pct：24.6（目标 >=30）
（日志：docs/review/w7/E3/metrics-content.log；这 3 项为基线已合入 W7-E1 后的旧口径差，非本卡引入）
```

---

## 6. 证据路径

- `docs/review/w7/E3/diag-minds.mjs`：只读归因/复核脚本（由 `scripts/reachability-report.mjs` 派生，加逐卡归因）
- `docs/review/w7/E3/before-diag-40.json` / `after-diag-40.json`：40 世前后逐卡数据
- `docs/review/w7/E3/before-diag-300.json` / `after-diag-300.json`：300 世前后逐卡数据
- `docs/review/w7/E3/before-diag-3000.json` / `after-diag-3000.json`：3000 世前后逐卡数据
- `docs/review/w7/E3/attribution.json`：156→45 未叫住逐张根因回溯
- `docs/review/w7/E3/40-single-card-distribution.csv` / `40-single-card-summary.json`：40 世单卡分布
- `docs/review/w7/E3/*.log`：各门禁与模拟原始输出（`build-all.log`、`release-check.log`、`test-*.log`、`validate-content.log`、`check-chain.log`、`sim-pace-40-*.log`、`metrics-content.log`）

---

## 7. 已知限制 / 待 lead 定

1. **四类口径**：卡面只写「按四类均衡加权抽样」，本卡按数据形态定义为「散事 / 链式旧账 / 末段 / 三途·邪门」；若 lead 指的四类是别的分组（例如按场景或按数据包），改 `mindCategory` 一处即可，前后口径需重跑。
2. **模拟场景盲区**：`reachability-report.mjs` 的 `SCENES` 只有 8 个场景，不含 `tribulation / fu / zhen`（真实游戏 `scenes.js` 有），仍有 23 张此类心事在模拟里 0 次；本卡未改测量脚本，以免前后不可比。是否补进模拟请 lead 定。
3. **`after` 软权重**：为把深链从 41% 拉到 83%，`after` 不再硬锁，只做 3× 权重；若 lead 要求严格按序，可对同链 `step>1` 恢复硬门禁，但 40/300 覆盖率会回落到约 68%/70% 边缘（本卡实测：硬门禁 40=181/265 68.3%、300=204/265 77.0%）。
4. **`metrics:gate` 基线差**：`content.events=717`、`data_cjk_chars=346716`、`rare.mean_300_pct=24.6` 是基线已合入 W7-E1 等后的口径未更新，不是本卡内容改动；按 R-18-08「新增后由 lead 统一复算并更新 LEAD_NOTES」处理。
5. **`test-first-card.mjs`**：不在本卡门禁列表；本机跑时因无头 Chrome 选择器 `#ev-next` 未出现而报错（`not visible: #ev-next null`），未改该脚本，请 W7-A2/lead 复跑确认环境。
6. **存档**：仅新增内部字段 `mindCalled`（`ensure` 补默认，旧档可读），未改任何存档 key / 路由 / URL。

---

## 8. 是否影响既有门禁 / 回滚

- 既有门禁：`test-first-hour` 88/0/1、`test-endings` 99、`test-ledger` 222、`validate-content` ERROR 0/WARN 2、`check-chain`、`build:all`、`release:check` 全部保持/通过；`sim-pace` 40 世与基线逐项一致。
- 回滚：删除 `src/life.js` 顶部标注段及 `mindCategory/mindAfterSatisfied/mindAfterOk/mindCatServed` 段、恢复 `mindSceneCall` 旧排序与 `mindFinish` 的 `next` 自动挂载；`src/scenes.js` 去掉 W7-E3 标注与未了提醒；data 文件恢复 5 条 `scene`、12 条 `18–30` 窗口、6 条 `met.zhao` 条件。

---

## 9. 交付与推送

- 交付分支：`deliver/W7-E3`（基于 `lingxu/integration @ b00c2f2`；不推 integration/main、不 force）
- 证据目录：`docs/review/w7/E3/`
- 首推提交：`2d53ae0b6232efd09c121f223fc525cccec0b42c`（`git ls-remote origin refs/heads/deliver/W7-E3` 已核对；本报告回填 hash 后另有一条快进提交，最终 HEAD 以 ls-remote 为准）
