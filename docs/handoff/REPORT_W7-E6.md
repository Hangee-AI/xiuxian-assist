# REPORT W7-E6 · 抽卡平衡与覆盖

> 2026-12-19 · W7-E6 · 交付分支 `deliver/W7-E6` · 基线 `lingxu/integration@d769fbb`
> 源改动只有 1 个文件：`src/life.js`（L5879–5919，`drawEvent` 的 0.045 让拍槽位）；未新增/修改任何卡面数据、人物、物品、修为来源、路由、存档 key；未 push `integration` / `main`，未 force。

> **口径先对齐（重要）**：`docs/handoff/DISPATCH_W7_BRILLIANT.md@b348172` 的 **W7-E6 原文是「抽卡平衡与覆盖」[P1]**——「300 世事件覆盖 ≥30%（当前 21.4%）、重复 ≤0.2%、单世 ≥117 卡不降、空档年 0；`sim-pace` 40/300 世报告；`test-fates`/`test-first-hour` 全绿」。
> 派单消息里提到的「E6 卡面 / E6 桥段与 E1/E4/E5 错开 / artKey 建议 / 每张卡截图」与 DISPATCH 原文不一致；按「内容以 DISPATCH 原文为准」，本卡按原文做**抽卡平衡与覆盖**，**没有新增任何卡面/桥段/artKey**，也没有重复 E1（`a2e15_*`）、E4（交付分支 `deliver/W7-E4`）、E5（交付分支 `deliver/W7-E5`）的任何内容。若 lead 实际想另开一批 E6 卡面，请另给 ID/数量/主题，本卡不拿派单消息去替代 DISPATCH。

## 给用户的三行话

- 交了：**W7-E6 抽卡平衡与覆盖**——`src/life.js` 一处让拍槽位由「只发日常`e_/m_/d_`」改为「中段`a2*/a2e*` / 日常`e_/m_/d_/y_` / 续篇 / 其它」只发未见新卡的轮换（不改骨架顺序、不加存档字段、不加专属排期）。300 世事件覆盖 **147/717（20.5%）→ 258/717（36.0%）**；40 世重复 **0.21%→0.15%**、300 世 **0.29%→0.13%**；40 世中位卡 **119→121**、300 世中位 **118→121**；空档年 **0→0**；R-18-01 稀有层 300 世均值 **24.6%→30.8%**（硬门槛转 PASS）。全 717 张既有卡的 40/300 世出现率见 `docs/review/w7/E6/occurrence-40/300.{txt,json}`。
- 自检：`node --check` 绿；`validate-content` **ERROR 0 · WARN 2**；`test-first-hour` **88/0/1**；`test-fates` **87/0**；`test-endings` **99**；`test-ledger` **222**；`check-chain` exit 0；`audit-cards` **30/30**（基线 E1 工具）；`sim-pace` 40/300 与可达性 300 世报告全在本报告 §4 与 `docs/review/w7/E6/logs/`。
- 想请 lead 定：① `src/life.js` 这处通用抽卡平衡是否接受（**不是 E5 那种单批专属排期**、不新增字段；代价见 §3，可整块 revert）；② 派单描述与 DISPATCH E6 原文的「卡面任务」冲突，按原文未新增卡/artKey/逐卡截图（待 lead 确认）；③ `metrics:gate` 剩余 3 项 FAIL 是基线/口径项（内容数 717/346716 按 R-18-08 待统一复算、280 世 11/12 按 R-18-08 1.0-rc 接受且 `test-endings` 99 PASS），本卡未改常量与判定。

## 1. 做了什么

**问题**：基线（`d769fbb`，含 E1 30 张后事件池 717）在 `reachability-report --mode=life --runs=300` 下只覆盖 **147/717 = 20.5%**（DISPATCH 写的 21.4% 是 E1 合入前 147/687 的口径）。根因是主拍 `0.045` 槽位只发 `e_/m_/d_`，而 `a2*/a2e*`（370 张，含 E1 30 张、E-14/15/16 稀有层 50 张）只在后面的 `0.85+` 中段口与末尾整池出现；主线/章节/账本/择路/周砚等骨架年年先出牌，中段池在 300 世里 **0 张**露头（基线前缀覆盖：`a2* = 0/370`、`sys=0/46`、`dun=0/19`、`a2e15=0/30`）。

**改法（1 处，`src/life.js` L5879–5919）**：

- 原 `0.045 日常轮换`：每 3 年、一世最多 6 张、只从 `e_/m_/d_` 抽。
- 现 `0.045 事件轮换`：同样每 3 年、一世最多 6 张、同样的位置（章节签名卡 / 账本开头 / 主线之前）；池子改为按既有前缀分类：
  - `mid`：`a2_` / `a2e*`（中段事件，含 E-14/15/16）
  - `daily`：`e_` / `m_` / `d_` / `y_` 及 `early`
  - `chain`：`e.chain` / `e.seq > 1` / `_2` 结尾
  - `other`：其余非骨架卡
- 轮转序列 `['mid','daily','mid','other','mid']`（中段 3 拍、日常 1 拍、其它 1 拍；轮到的池没牌就顺延下一池），**只发这一世 `!l.seen` 的新卡**；骨架卡（主线 `s`/`q2_`/`ch`、账本 `lg_`、择路 `wx_`、剑狱 `dg_/dc_/ts_`、周砚 `rv_`、出身 `o_`、灵根 `sp_`、愿 `g_`、路线 `w_`、`*_pick`、`lineage_`）一律不进轮换池（口径同 `drawSideEvent` 的 `isBone`）。
- **不新增存档字段**：轮转计数沿用既有 `l.dailyAt` / `l.dailyN`（`< 6`），不改结构、不迁移旧档；不改主拍骨架顺序、不改 `drawSideEvent`、不改 `applyOption` / 结局 / 账本 / 存档 key / 路由。
- 没有按批次或卡名做任何专属排期（没有 E5 式 `e5ArcCardFor`）；E1/E4/E5 数据文件一行未动。

**与 E1/E4/E5 的关系**：E6 未新增卡面文本、桥段、插画位或 `artKey`，因此不存在与三批撞桥段/占 B2 `w7-e1..e30` 的问题；三批已完成内容原样保留（E1 已并入基线，E4/E5 在各自交付分支，本卡未改动）。

## 2. 改动文件 + 行号

| 文件 | 类型 | 改动 |
|---|---|---|
| `src/life.js` L5879–5919 | 唯一源改动 | `drawEvent` 0.045 让拍槽：池子由「仅日常」改为「中段/日常/续篇/其它」未见新卡轮换；注释同步；不改任何导出签名/字段/其他分支 |
| `docs/handoff/REPORT_W7-E6.md` | 新增 | 本报告 |
| `docs/review/w7/E6/**` | 新增证据 | `logs/`（改前/改后 sim-pace 40/300、reachability 300、metrics-content、全部门禁日志）、`occurrence-40/300.{txt,json}`（全 717 张逐卡出现率）、`tools/occurrence-all.mjs`、`SELFTEST.txt` |
| `deliver/W7-E6/**` | 新增交付 | 报告副本、`life.patch`、`SELFTEST.txt`、`occurrence-40/300.{txt,json}`、`metrics-after.md`、`manifest.txt` |

- 未改：`src/data_*.js`（含 E1 `data_events_ext15.js`）、`src/scenes.js`、`scenes.html`、`index.html`、`src/main.js`、`package.json`、`scripts/*`（测试/模拟脚本都只读运行）、路由表、`lingxu.save.v1` 存档 key。
- 未提交 `node_modules` / `dist` / `release` / 凭据。

## 3. 代价与待 lead 拍板

**改动代价（同一 seed base 20261216 的实测）**：

| 指标 | 改前 | 改后 | 要求/区间 |
|---|---:|---:|---|
| 300 世事件覆盖（reachability life） | 147/717 = 20.5% | **258/717 = 36.0%** | ≥30% ✅ |
| 40 世覆盖（sim-pace 口径 occurrence-all） | —（基线未单跑该探针） | 342/717 = 47.7% | 披露 |
| 300 世覆盖（sim-pace 口径 occurrence-all） | —（基线未单跑该探针） | 436/717 = 60.8% | 披露 |
| 重复率 40 世 | 0.21%（10/4700） | **0.15%（7/4792）** | ≤0.2% ✅ |
| 重复率 300 世 | 0.29%（103/35184） | **0.13%（47/35989）** | ≤0.2% ✅ |
| 单世中位卡 40 世 | 119 | **121** | ≥117 不降 ✅ |
| 单世中位卡 300 世 | 118 | **121** | 不降 ✅ |
| 空档年 40/300 世 | 0 / 0 | **0 / 0** | 0 ✅ |
| 纯读中位（40 世） | 66 分 | 70 分 | 60–90 ✅ |
| 含决策中位（40 世） | 82 分 | 86 分 | 70–95 ✅ |
| 实读纯读 / 含决策（40 世） | 72 / 88 分 | 76 / 92 分 | 60–90 / 70–95 ✅（距上限 3 分） |
| R-18-01 稀有层 300 世均值 | 24.6% | **30.8%** | ≥30% ✅ |
| 分类占比（40 世合计） | ledger 1442 / daily 1088 / mid 973 / other 471 / way 320 / story 247 / chain 79 | ledger 1491 / mid 1199 / daily 902 / other 475 / way 320 / story 247 / chain 78 | 披露 |

**代价说明**：主拍里中段事件（`a2*`）明显变多、日常（`e_/m_/d_`）变少，单世阅读时长中位 +4 分（实读含决策 88→92 分，仍在区间内但离 95 分上限只剩 3 分）。首小时结构未变（`test-first-hour` 88/0/1；Ⅲ-7 仍是基线既有 WARN）。若 lead 认为「中段 3 拍」过密，可把 L5899 的 `CATS` 从 `['mid','daily','mid','other','mid']` 调回更均衡的 4 池，或直接 revert 整块（单 block，无迁移成本）。

**待 lead 拍板**：

1. `src/life.js` 抽卡平衡改动是否接受合入（通用轮换，非单批专属排期；代价如上）。
2. 派单消息里的「E6 卡面 / E6 桥段与 E1/E4/E5 错开 / artKey / 每张卡 1440/390 截图」与 `DISPATCH_W7_BRILLIANT.md@b348172` 的 E6 原文不符：本次按原文未新增卡面、未给 artKey、未逐卡截图；如需另开卡面批次请另派 ID。全 717 张既有卡的 40/300 世逐卡出现率已给（`occurrence-40/300.{txt,json}`）；本卡无新卡，截图缘由 E1/E4/E5 批次各自证据承担（本卡未改 UI）。
3. `metrics:gate` 剩余 3 项硬门槛 FAIL 均为基线/口径项：`content.events` 717≠687、`content.data_cjk_chars` 346716≠324488（R-18-08 明确新增内容后由 lead 统一复算新口径）；`r1802.multi_seed_280.kinds` 11≠12（R-18-08 1.0-rc 接受 280 世 11/12 + `out` 定向 PASS，`test-endings` 99 PASS）。
4. 基线 `d769fbb` 未含 E4/E5；合入 E4/E5 后事件池/覆盖分母会变，建议 lead 合流后按同一 `sim-pace` / `reachability-report` 命令复跑一次（本卡未改任何模拟脚本）。

## 4. 怎么验（命令 + 结果，原始日志在 `docs/review/w7/E6/logs/` 与 `docs/review/w7/E6/SELFTEST.txt`）

**门禁（必须项）**

| 命令 | 结果 |
|---|---|
| `node --check src/life.js` | `NODE_CHECK_OK` |
| `node scripts/validate-content.mjs` | **ERROR 0 · WARN 2**（退出码 0） |
| `node scripts/test-first-hour.mjs` | **PASS 88 · FAIL 0 · WARN 1**（基线既有 WARN：Ⅲ-7 陈执事记忆点） |
| `node scripts/test-fates.mjs` | **87 PASS / 0 FAIL** |
| `node scripts/test-endings.mjs` | **99 PASS / 0 FAIL** |
| `node scripts/test-ledger.mjs` | **222 PASS / 0 FAIL** |
| `node scripts/check-chain.mjs` | exit 0 |
| `node docs/review/w7/E1/tools/audit-cards.mjs` | **PASS 30 / 30**（E1 30 张卡面检查，全过） |
| `node scripts/test-duel.mjs` | 199 PASS / 0 FAIL |
| `node scripts/test-goals.mjs` | 41 PASS / 0 FAIL |
| `node scripts/test-way-fallback.mjs` | 21 PASS / 0 FAIL |

**DISPATCH E6 验收**

- `300 世事件覆盖 ≥30%`：`reachability-report.mjs --runs=300 --seed=20261216 --mode=life --breakLeft=20`（外层固定 `Date.now`）→ `事件未出现 459 张` → **258/717 = 36.0%**（改前 570 未出现 / 147 = 20.5%）。✅
- `重复 ≤0.2%`：`sim-pace` 40 世 **0.15%**、300 世 **0.13%**。✅
- `单世 ≥117 卡不降`：40 世中位 **121**（改前 119）、300 世 **121**（改前 118）。✅
- `空档年 0`：40 世 0、300 世 0。✅
- `sim-pace` 40/300 世报告：`logs/after-sim-pace-40.log/.json`、`logs/after-sim-pace-300.log/.json`（改前 `logs/before-*.log`）。✅
- `test-fates` / `test-first-hour` 全绿：87/0、88/0/1。✅
- 附：`metrics-content.mjs` 全量复跑（改后）：覆盖 36.0%、重复 0.15%、稀有层 300 世均值 30.8% PASS、280 世 11/12（基线同值）；硬门槛 22/25（3 项为上述口径/基线项）。日志 `logs/metrics-after.{log,json,md}`，改前 `logs/before-metrics.*`。
- 逐卡出现率：`node docs/review/w7/E6/tools/occurrence-all.mjs 40|300 --json=... --txt=...` → `occurrence-40.json`（342/717=47.7%）、`occurrence-300.json`（436/717=60.8%）；探针口径同 `sim-pace`（逐年 `drawEvent`+`drawSideEvent`、最省年选项、固定种子）。

**改前 → 改后关键行（原文见 `SELFTEST.txt`）**

```text
改前 40 世：中位 119 卡 · 重复 0.21% · 空档年 0 · 纯读 66 分 / 含决策 82 分（实读 72/88）
改后 40 世：中位 121 卡 · 重复 0.15% · 空档年 0 · 纯读 70 分 / 含决策 86 分（实读 76/92）
改前 300 世：中位 118 卡 · 重复 0.29% · 空档年 0
改后 300 世：中位 121 卡 · 重复 0.13% · 空档年 0
改前可达性 300 世：事件未出现 570 张 → 147/717 = 20.5%
改后可达性 300 世：事件未出现 459 张 → 258/717 = 36.0%
```

## 5. 与既有内容的对照 / 冲突检查

- 只读改 `src/life.js` 的 `drawEvent` 0.045 槽；`git diff d769fbb --name-only` 源码侧仅 `src/life.js`，无任何 `src/data_*.js` 改动。
- 未新增卡/桥段/artKey/人物/物品/修为来源/系统字段；E1 30 张 `a2e15_*` 的 `audit-cards` 仍 30/30，且其在 300 世可达性中由 **0/30 → 30/30**（`occurrence-all` 与可达性 after 日志均无 `a2e15_*` 缺失）。
- 抽样核对改后不可达前列（451→459 张中仍含的 `a2_ext_*`、`a2e_*`、`sys` 46 张等）：本轮未为它们破骨架优先级；覆盖已达 36.0%，未追求 100%，避免把主线/账本/章节槽位让空。
- 未改 `scripts/`（`sim-pace.mjs`、`reachability-report.mjs`、`metrics-content.mjs`、各 `test-*.mjs` 均为基线原样只读运行）。

## 6. 已知限制 / 下一轮建议（可选）

- `sys`（出身/灵根/愿/路线首件，46 张）与 `dun`（剑狱，19 张）在 `reachability life` 300 世仍 0 覆盖；如需继续抬覆盖，建议下一轮单独评估「出身/灵根/愿首件」的触发口，不要继续挤 0.045 槽位（会拉长首世时长）。
- 实读含决策中位 92 分已接近 70–95 分上限；若合入 E4/E5 后时长继续上探，建议先回调 `CATS` 中段权重或把 0.045 上限 6 拍降为 5 拍，再复跑 `sim-pace`。
- E4/E5 尚未合入 `d769fbb`；合流后事件池变大，需由 lead 在同一命令下重测覆盖/重复/时长并统一 R-18-08 口径数字。

## 7. 推送回执

- 分支：`deliver/W7-E6`（基于 `lingxu/integration@d769fbb`）；首推提交 `0d50d5466079b8f29ad9ddf0c9abe888cad05093`，`git ls-remote origin refs/heads/deliver/W7-E6` 返回同 hash。
- 未 push `integration` / `main`，未 force，未改路由/存档 key；凭据仅经临时 `GIT_ASKPASS` 使用后删除，未写入仓库。

