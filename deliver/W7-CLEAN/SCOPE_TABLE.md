# W7-CLEAN · 数字化口径收口清单（给 lead 一句话拍板）

> 基线：`lingxu/integration @ 746dfc6`（1.0-rc.1）。**本表只列事实与来源，不替 lead 选口径。**
> 实测值来自本轮 `docs/review/w7/CLEAN/json/metrics-gate.json`、`clean_static_scan.mjs`、`sim-pace-40.json`、`endings-summary-baseline.json`。
> 定义统一口径：`scripts/metrics-content.mjs` 当前计算函数；历史规则见 `docs/handoff/RULINGS_2026-12-18.md`（R-18-06）与 `origin/main` 同名文件 R-18-08（2026-12-18 签字）。

## 0. 一句话拍板表

| # | 口径项 | 候选值（定义 / 来源） | 当前代码实测 | 影响文档（对外/现行） | lead 选定后需改文件 | 待 lead 一句话 |
|---|---|---|---|---|---|---|
| 1 | **事件卡数** | **687** = R-18-06 目标，W7-E1 前基线<br>**717** = E1(+30 高光) 后 W7-G2/F2 期间实测<br>**755** = 当前 `life.EVENTS.length`（合入 E1/E4/E5/E7 后） | **755**（`metrics-content.mjs`：`(life.EVENTS\|\|[]).length`；本轮实测） | 687：`docs/packaging/P-01/02/05/08/10/11/15/16/18/19/20/21-w5-host/22/23/25/26/27-store-page-design/29/30-one-pager/30-store-assets/30-store-copy`、`W6-13-trailer-kit`、`W7-F4-share-card`、`RELEASE-DAY-CHECKLIST`<br>717：`README.md`、`P-27-store-page-2.0.md`、`P-31-landing-2.0.md`、`docs/store/landing.html`、`W7-release-checklist.md`<br>755：仅 `metrics-gate` 与 `REPORT_INT25/26/W7-CAL/W7-GATE`（对外文档尚未写 755） | `scripts/metrics-content.mjs`（`R1806.events`、`content.events` 目标与注释）；`docs/handoff/RULINGS_2026-12-18.md` 新增/修订 R-18-xx；上列全部对外文档（687/717/755 三选一统一，禁止混用）；`P-01-product-truth.md` 来源行 | 事件数统一按 **687 / 717 / 755** 哪一个？（若 755，是否同步发布新 R-18 口径） |
| 2 | **字数（`src/data_*.js` 中文）** | **322,508** = R-18-08 签字口径；`countDataCjk()` 对 94 个 `src/data_*.js` 全文匹配 `[\u4e00-\u9fff]`（含注释/title/body/opts/res），W6-04 清理后、E1 前；R-18-06 旧值 **324,488**<br>**346,716** = E1 合入后（94 文件，+`data_events_ext15.js` 24,208）<br>**385,508** = W7-CAL 实测合流树 `1933538`（97 文件；+ext26 16,563 +ext27 12,833 +ext16 9,375 +ext15 注释 21）<br>**385,679** = 当前 `746dfc6` 实测（97 文件，较 385,508 +171） | **385,679 / 97 文件**（本轮 `metrics-content.mjs` 实测） | 322,508：`scripts/metrics-content.mjs`（`R1808.wordCount`）、`README.md`、`P-21-playtest-kit.md`、`P-27-store-page-2.0.md`、`P-31-landing-2.0.md`、`W7-F4-share-card.md`、`docs/store/landing.html`<br>324,488：`P-01/02/08/15/16/18/19/20/21-w5-host/23/25/26/27-store-page-design/29/30-*/W6-13/RELEASE-DAY` 等（R-18-06 残留）<br>346,716：`W7-release-checklist.md`<br>385,508 / 385,679：仅报告与 `metrics-gate.json`（对外文档未写） | `scripts/metrics-content.mjs`（`R1808.wordCount`、`R1806.dataCjkChars`、`content.data_cjk_chars` 目标/注释）；`RULINGS_2026-12-18.md`/新 R-18；上列全部对外文档（README/packaging/landing）；若选 385,679 同步口径说明「97 文件 · 含注释/选项/结算」 | 字数对外写 **322,508 / 346,716 / 385,508 / 385,679** 哪一个？（并注明是否含注释/选项/结算） |
| 3 | **开篇 / 账本开头** | **42** = R-18-06 目标，W7-E4/E5 前 `LEDGER_OPENERS.length`<br>**68** = 当前实测（E4 +14、E5 +12）；`content.ledger_openers` | **68**；另 300 世覆盖 **66/68 = 97.1%**（缺 2 条，`reach.openers_coverage_pct` 硬门槛 FAIL） | 42：上列全部写「开篇 42 / 42 张开篇」的 packaging 文档（`P-01/02/08/10/11/16/18/19/20/23/25/26/27-*/29/30-*/W6-13/W7-F4/RELEASE-DAY`）、`README.md`、`P-27-store-page-2.0.md`、`P-31-landing-2.0.md`、`docs/store/landing.html`<br>68：仅报告与 `metrics-gate` | `scripts/metrics-content.mjs`（`R1806.ledgerOpeners`、`content.ledger_openers` 目标/注释）；`RULINGS_2026-12-18.md`/新 R-18；上列全部对外文档；若同时保留 100% 覆盖目标，另需修 `reach.openers_coverage_pct`（补 2 条排期/改 300 世口径） | 开篇统一写 **42 / 68** 哪一个？覆盖率门槛继续要求 **100%** 还是接受 **97.1%（66/68）**？ |
| 4 | **回响链** | **46** = R-18-06 目标，E4/E5 前 `Object.keys(LEDGER_RETURNS).length`<br>**72** = 当前实测（E4 +14、E5 +12） | **72**（`content.echo_chains`，本轮实测） | 46：上列全部写「回响 46 / 46 条回响链」的 packaging 文档、`README.md`、`P-27-store-page-2.0.md`、`P-31-landing-2.0.md`、`docs/store/landing.html`<br>72：仅报告与 `metrics-gate` | `scripts/metrics-content.mjs`（`R1806.echoChains`、`content.echo_chains` 目标/注释）；`RULINGS_2026-12-18.md`/新 R-18；上列全部对外文档（46→72） | 回响链统一写 **46 / 72** 哪一个？ |
| 5 | **40 世含决策时长** | **81** = R-18-06 目标（raw，W6-03 基线）<br>**95** = 当前 `sim-pace` raw 含决策中位（450 字/分、纯读 77 分 + 8s/卡；正好在上限 95）<br>**98** = 当前实读 visible 含决策中位（正文函数代入，纯读 80 分）；门槛区间 `[70,95]` | raw **95 PASS（边界）**；实读 **98 FAIL（>95）**；`pace.visible_incl_decision_minutes` 是 `metrics:gate` 第 5 项 FAIL | 81：上列写「含决策 81（实读 71/87）」的 packaging 文档（`P-01/02/08/10/16/20/23/25/26/27-store-page-design/29/30-*/W6-13/W7-F4/RELEASE-DAY`）<br>95/98：`scripts/metrics-content.mjs` 报告/JSON、`REPORT_W7-GATE/INT26/CAL` | `scripts/metrics-content.mjs`（`PACE_LIMITS.inclDecisionMinutes` / `visibleInclDecisionMinutes`、`R1806.pace40` 参照、报告表）；`RULINGS_2026-12-18.md`/新 R-18；若改上限，同步上列全部对外文档的「含决策 81/95/98」与报告 | 含决策时长对外/门槛按 **81 / 95 / 98** 哪套？上限 95 保持并压节奏，还是调整区间（如放宽到 98）？ |
| 6 | **40 世节奏其它项（关联）** | 中位卡 **118**（R-18-06）→ **123**（CAL）→ **129**（当前）<br>纯读 raw **65**（R-18-06）→ **71**（CAL）→ **77**（当前）；实读 **80**<br>重复率 **0.13%**（R-18-06）→ **0.04%**（当前） | 当前 129 卡 / raw 77 / 实读 80 / 实读含决策 98 / 重复 0.04% / 空档 0（`sim-pace-40.json`） | 同第 5 项的 packaging 文档与 `REPORT_W7-GATE/INT26/CAL`；`metrics:gate` 的 `r1806.*` 参照项全为 FAIL（披露） | `scripts/metrics-content.mjs`（`R1806.pace40`、报告文字）；上列对外文档的「118 卡 / 纯读 65 / 含决策 81（实读 71/87）/ 重复 0.13%」整组替换 | 对外节奏数字整组按 **R-18-06 旧值 / 当前实测（129/77/95/80/98/0.04%）** 哪套重发？ |
| 7 | **开篇 300 世覆盖率** | **100%** = 42/42 旧基线（R-18-06/W6-03 硬门槛）<br>**97.1%** = 当前 66/68（缺 2 条）<br>**100%** = W7-CAL 记录过 68/68（`REPORT_W7-CAL` §4 称 100%） | 当前 `reach.openers_coverage_pct` = **97.1%**（FAIL）；W7-CAL 曾记录 68/68=100%（种子/路径差异） | `scripts/metrics-content.mjs`、`REPORT_W7-CAL`、`REPORT_INT26`、`REPORT_W7-GATE`、`docs/review/w7/CLEAN/json/metrics-gate.json` | `scripts/metrics-content.mjs`（硬门槛 100 是否保留）；若保留须补排期让 2 条开头入 300 世；若改披露则改 R-18 口径与报告 | 开篇覆盖率门槛按 **100%（需修排期）/ 97.1%（接受披露）** 哪条？ |
| 8 | **单 seed 结局占比上限** | **17.5%** = 单 seed 40 世上限（最多 7 世）<br>**11.43%** = 280 世合并最高（雷/账 32/280）；**12/12** 达标<br>**22.5%** = seed1 雷 9/40（本轮复现；同一扫描 1..25+100/999/默认中还有 seed7 20%、seed9 20%、seed10 22.5%、默认 20%） | 当前 `metrics:gate` 同时输出 `max_share_per_seed_pct=22.5`；280 世 12/12；默认 40 世 10/12 | `scripts/metrics-content.mjs`、`scripts/sim-endings.mjs` 注释、`REPORT_W7-GATE/CAL/INT26`、本报告 | 若采「单 seed 上限」→ 需另开票（本票约束不动卡池/排期权重，未找到不改权重的合法最小修）；若采「280 合并」→ 改门槛/报告说明口径 | 17.5% 上限是**逐 seed 生效**，还是只看 **280 世合并**？ |
| 9 | **新卡出现率（E1/E4/E5）** | **单卡 40 世 ≥60%**（R-18-01 常规层口径）<br>**批次覆盖 100%**（40/300 世，稀有层/本批口径）<br>**300 世均值 ≥30%**（稀有层口径；当前稀有层 42.1%） | E1 单卡均值 16.4%（0/30 ≥60%）/ 批次覆盖 100%；E4 卡片覆盖 29/44=65.9%（主口径）；E5 单卡均值 63.5%（29/48 ≥60%） | `docs/handoff/RULINGS_2026-12-18.md` R-18-01、`docs/review/w7/GATE/json/occurrence-gate.json`、`REPORT_W7-E1/E4/E5/W7-GATE` | 若沿用 R-18-01 分层 → 在 `metrics-content.mjs` 增批次/单卡口径；若要求单卡 60% → 需调排期（超出本票不动权重约束） | E1/E4/E5 新卡出现率按 **单卡 60% / 批次覆盖 100% / 分层（覆盖+均值）** 哪套验收？ |

## 1. 逐项来源与确认数字

### 1.1 事件数（687 / 717 / 755）
- 计算：`scripts/metrics-content.mjs:204` `events: (life.EVENTS || []).length`。
- 687：`docs/handoff/RULINGS_2026-12-18.md` R-18-06（2026-12-18）；`docs/packaging/P-01-product-truth.md:32/61/125`。
- 717：`README.md:70,170`；`docs/packaging/P-27-store-page-2.0.md:23,79,129`；`P-31-landing-2.0.md:13,57,101,121,144,146`；`docs/store/landing.html:7,444,505,510`；`W7-release-checklist.md:22,113,235`（来源 W7-E1 +30）。
- 755：本轮 `metrics-gate` 实测（`docs/review/w7/CLEAN/json/metrics-gate.json` `content.events=755`）；`REPORT_INT25.md:166,175,186`、`REPORT_INT26.md:136`、`REPORT_W7-CAL.md:119`、`REPORT_W7-GATE.md §2.9`。
- 中间值 741：`REPORT_W7-E5.md`（E5 单支预估 717→741）已过时，不建议作为候选。

### 1.2 字数（322,508 / 346,716 / 385,508 / 385,679；旧 324,488）
- 计算：`scripts/metrics-content.mjs:186-197` `countDataCjk()`：`src/data_*.js` 全文、正则 `[\u4e00-\u9fff]`、逐文件求和（含文件头注释、kicker/title/body/opts/res/log 全部中文）。
- 322,508：`R-18-08`（`origin/main:docs/handoff/RULINGS_2026-12-18.md:46-51`，2026-12-18 签字；取代 R-18-06 的 324,488）；`scripts/metrics-content.mjs:61` `R1808.wordCount=322508`；`docs/review/w7/CAL/evidence/word-count-attribution.json`（94 文件，E1 前）。
- 346,716：W7-E1 后（94 文件，+24,208）；`docs/review/w7/G2/evidence/metrics-gate.json`、`W7-release-checklist.md:22,116,236`；`word-count-attribution.json`。
- 385,508：W7-CAL 合流树 `1933538`（97 文件；+`data_ledger_ext26.js` 16,563 +`data_ledger_ext27.js` 12,833 +`data_events_ext16.js` 9,375 +`data_events_ext15.js` 注释 21）；`REPORT_W7-CAL.md:134-144`、`word-count-attribution.json`。
- 385,679：本轮 746dfc6 实测（97 文件，较 385,508 **+171**）；`metrics-gate.json` `content.data_cjk_chars=385679, data_files=97`；`REPORT_INT26.md:137`。
- 324,488：R-18-06 旧值（`RULINGS_2026-12-18.md:38`），仍出现在 `P-01/02/08/15/16/18/19/20/21-w5-host/23/25/26/27-store-page-design/29/30-*/W6-13/RELEASE-DAY` 等文案里；若选 322,508/385,xxx，这些也要同步清掉。

### 1.3 开篇 / 回响链（42/68、46/72）
- 计算：`scripts/metrics-content.mjs:205-206` `ledger_openers: (life.LEDGER_OPENERS||[]).length`；`echo_chains: Object.keys(life.LEDGER_RETURNS||{}).length`。
- 42 / 46：`RULINGS_2026-12-18.md` R-18-06（W7-E4/E5 前）；`P-01/P-02/P-08/...` 与 `README.md:73,170`、`P-27-store-page-2.0.md`、`P-31-landing-2.0.md`、`docs/store/landing.html` 仍写 42/46。
- 68 / 72：本轮实测（E4 +14 开头/+14 链，E5 +12 开头/+12 链）；`metrics-gate.json` `content.ledger_openers=68, content.echo_chains=72`；`REPORT_W7-E5.md:10` 记录 42→54 / 46→58、E4 报 46→60、合流后 68/72（`REPORT_INT25.md:186`）。
- 关联覆盖率：`reach.openers_coverage_pct=97.1`（66/68，缺 2）；W7-CAL 报告曾写 68/68=100%，本轮当前树复跑为 97.1%。

### 1.4 含决策时长（81 / 95 / 98）
- 计算：`sim-pace.mjs` / `metrics-content.mjs` 40 世（seed `20261216`）；raw = 450 字/分 + 8s/卡（`SEC_PER_CARD=8`）；实读 = 把正文函数代入后的真实可见字符口径。
- 当前：`sim-pace-40.json`：中位 129 卡，raw 纯读 **77**、含决策 **95**；实读纯读 **80**、含决策 **98**。
- 门槛：`scripts/metrics-content.mjs:93-96` `PACE_LIMITS.inclDecisionMinutes=[70,95]`、`visibleInclDecisionMinutes=[70,95]`；`pace.visible_incl_decision_minutes=98` 本轮硬 FAIL。
- 81（实读 71/87）：R-18-06 目标（`metrics-content.mjs:83-85` `R1806.pace40`）；`docs/packaging/P-01/P-02/P-08/P-10/P-16/P-20/P-23/P-25/P-26/P-27-store-page-design/P-29/P-30-*/W6-13/W7-F4/RELEASE-DAY` 仍写这一组。

## 2. 一句话汇总（供 lead 复制回话）

> 请 lead 一次定完：① 事件数 = 687/717/755；② 字数 = 322,508/346,716/385,508/385,679（是否含注释/选项/结算）；③ 开篇 = 42/68（覆盖率 100% 还是接受 97.1%）；④ 回响链 = 46/72；⑤ 含决策时长 = 81/95/98 与上限是否仍 95；⑥ 40 世节奏是否整组重发（129 卡/77/95/80/98/0.04%）；⑦ 单 seed 结局上限 17.5% 是否生效（seed1 22.5%，280 合并 11.43% / 12/12）；⑧ E1/E4/E5 新卡出现率按单卡 60%/批次覆盖/分层哪套。
> 本票未改任何上述阈值/对外数字，也未替 lead 选择。
