# REPORT W7-CAL · 内容并流后的统一重校准

- 日期：2026-12-19（Asia/Shanghai）
- 分支：`deliver/W7-CAL`（基线 `lingxu/integration @ 1933538`，未 push integration/main、未 force）
- 结论摘要：**三项同时达标且互不牺牲**：280 世（7 seed × 40）**12/12**（`out=3`、`demon=5`，合并最高 **13.9%**，单 seed 最高 **15%** ≤17.5%）；稀有层 300 世覆盖 **100%**、300 世单卡均值 **40.7%**（≥30%）；40 世中位卡 **123**（≥118）、纯读 **71 分**（60–90）、实读纯读 **73 分**、重复 **0%**（≤2%）、空档年 **0**。门禁 `test-endings` 107/0、`test-first-hour` 88/0/1、`test-fates` 87/0、`test-ledger` 222/0、`validate-content` ERROR 0 · WARN 2、`check-chain` OK、`build:all` exit 0、`release:check` **52 PASS / 0 FAIL**、`metrics:gate` 如实 **20/24 硬门槛 PASS**（剩余 4 项全是待 lead 统一的内容量/字数口径，未改阈值）。

## 给用户的三行话

- 先归因：关掉 E5 专属排期（数据保留在池）就能把 out 从 0 拉回 8、稀有层 300 世均值 5.9%→20.4%、卡数 103→121；E6 是稀有层与卡数的主要正贡献（E4only vs E6only：稀有层 22.6%→30.8%、卡数 117→121）；E4 只带来轻微稀释（约 −2pt 稀有层、−2 卡），非主因。
- 改动只落在 `src/life.js` 排期权重：E5 余拍让拍收为 **每 4 拍让 1 拍** + E5 名场面不再整块压主线前（改为 0.655/余拍共享让拍）+ 余拍中段权重 2/5 + **稀有层 E-14/15/16 加权（0.6 概率优先）**；未改结局判定、单卡文本/数值、`WAY_PICK`，也未改 E2 轮廓与 E4/E5 开头队列。
- 需 lead 拍板：① 对外字数口径（322,508 / 346,716 / 385,508 三选一，见 §6）；② E5 单卡出现率从 99.4% 降到 84.3%（最低 47.5%，批次覆盖仍 48/48=100%）是否接受；③ 默认 seed 40 世仍 11/12（缺 out），280 世 12/12 已过，`out` 占比 3/280 比 E2 单支 10/280 低，是否要另开 E2 余寿预留票。

---

## 1. 归因：先关排期做二分，再改权重

### 1.1 方法（不改仓库，独立临时副本）

在 `/tmp/variants/*` 复制当前合流树做 8 组笛卡尔积 + 1 组 E5 仅关排期（E5 数据保留在池）：

- `E4 关`：从 `_LEDGER_EXT_OPENERS/_RETURNS` 去掉 `ext26`（E4 唯一接入点 = 14 条开头进队尾 + 30 张回响进链池）。
- `E5 关`：同时去掉 `ext16/ext27` 数据并关闭专属排期；`noE5sched` = 仅令 `e5ArcCardFor()` 返回 null（数据仍留在 EVENTS / LEDGER 池），单独量「排期影响」。
- `E6 关`：`drawEvent` 0.045 槽退回基线「只发 `e_/m_/d_` 日常」。
- 指标口径：`pace/rare` 用与 `metrics-content` 同口径的 300 世探针（前 40 世即 pace40，稀有层 = `EVENTS_EXT12/13/14` 50 张）；`endings` 用 `scripts/sim-endings.mjs --runs=40 --seed=<7 seeds>` 合并 280 世。

原始矩阵：`docs/review/w7/CAL/evidence/attribution-ablation.json`。

### 1.2 数据表（基线合流树 → 各消融组）

| 组 | E4 | E5 | E6 | 40世中位卡 | 纯读(分) | 稀有300均值% | 稀有40/300覆盖% | 280世类数 | out | demon | 合并最高% |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **FULL（合流基线）** | 开 | 开 | 开 | **103** | 63 | **5.9** | 92 / 100 | **10** | **0** | **0** | 16.1 |
| noE4 | 关 | 开 | 开 | 103 | 63 | 6.0 | 92 / 100 | 11 | 0 | 2 | 15.0 |
| noE5（数据+排期关） | 开 | 关 | 开 | 119 | 65 | 28.1 | 100 / 100 | 12 | 5 | 8 | 12.9 |
| **noE5sched（仅关排期，数据保留）** | 开 | 排期关 | 开 | **121** | 77 | **20.4** | 100 / 100 | **12** | **8** | 6 | **11.8** |
| noE6 | 开 | 开 | 关 | 98 | 59 | 2.3 | 68 / 100 | 12 | 1 | 1 | 17.9 |
| E6only | 关 | 关 | 开 | 121 | 70 | 30.8 | 100 / 100 | 12 | 6 | 9 | 12.1 |
| E5only | 关 | 开 | 关 | 99 | 60 | 2.3 | 66 / 100 | 11 | 0 | 3 | 13.9 |
| E4only | 开 | 关 | 关 | 117 | 65 | 22.6 | 100 / 100 | 12 | 11 | 11 | 11.8 |
| none（三者全关） | 关 | 关 | 关 | 119 | 66 | 24.6 | 100 / 100 | 12 | 10 | 13 | 11.1 |

### 1.3 读表结论

1. **E5 专属排期是主因**：FULL→`noE5sched`（仅关 E5 排期、数据全留）卡数 103→121、稀有层 300 均值 5.9→20.4、out 0→8、12/12、合并最高 16.1→11.8。原因是余拍原逻辑「每年先给 E5」把每世 ~49 个余拍全吃掉（实测每世 E5 卡 48 张），中段/稀有层失去出场口；同时 0.6 名场面整块排在主线前，把主线推高龄后放大 `YEAR_FLOW` 的光阴倍率，卡数被摊薄。
2. **E6 是中段/稀有层的正贡献**：E4only→E6only 稀有层 22.6→30.8、卡数 117→121；但 E5 排期在时 E6 的 0.045 槽也会被 E5 挤掉（FULL 仅 5.9，noE6 更低 2.3）。
3. **E4 不是主因**：E6only→noE5（加上 E4）稀有层 30.8→28.1（−2.7pt）、卡数 121→119；E4only vs none 也仅 22.6 vs 24.6。E4 只是把 14 条开头追加到队尾、44 张账卡扩池造成的轻微稀释；不需要关 E4。
4. out 的可达性对 E5 排期极度敏感：E5only(out=0)/FULL(out=0) ↔ noE5sched(out=8)/none(out=10)。另 noE6 虽 12/12 但合并最高 17.9% 超线，说明保留 E6 对分布均衡也有价值。

---

## 2. 改动清单（只改 `src/life.js`，全部是可回滚的排期权重）

| # | 改动 | 位置（`src/life.js`） | 改前 | 改后 |
|---:|---|---|---|---|
| A | **稀有层加权**：E-14/15/16（`a2e12/13/14_`）在池中 60% 概率优先抽未见稀有，否则原池 | 顶部 `RARE_LAYER_RE/pickRareWith`（L5735–5744）；用于 0.045（L5985）、0.85+ 中段（L6175）、余拍池（L6479） | 中段均匀抽，稀有层 300 均值 5.9% | 稀有层 300 均值 **40.7%**（覆盖 40/300 = 100%/100%） |
| B | **E5 余拍让拍份额**：每 4 个余拍让 1 拍给 E5（到期回响优先，其次初遇/名场面），其余 3 拍交还中段/日常/续篇/其它轮转 | `drawSideEvent` L6461–6478 | E5 每年独占余拍（每世 ~48 张 E5），其余池几乎 0 | 卡数 103→123，纯读 63→71，稀有层回到中段池 |
| C | **E5 名场面不再整块压主线前**：删除原 0.6 块，名场面改由 0.655 与余拍共享让拍 | `drawEvent` L6010–6012 | 12 张名场面先占主拍，主线被推高龄后光阴倍率放大 | 主线/账本正常先行，余拍与主拍卡数恢复 |
| D | **让拍槽权重**：余拍 `ORDER` 中段权重 1/4→2/5（`['mid','daily','mid','other','chain']`） | `drawSideEvent` L6454 | mid 25%（70/280 拍内 1 份） | mid 40%（5 拍 2 份），补稀有层与中段出场口 |

**未改**：12 结局判定（`endingOfBase/deathEnding/settleDeath`）、单卡文本与卡面数值、`WAY_PICK` 18 岁无条件优先、E2 的 `sim-endings.mjs` 轮廓与余寿预留、E4/E5 开头队列顺序、任何阈值/测试断言。**E4/E5 开头排队位置**经实测 `reach.openers_coverage_pct = 68/68 = 100%`，无需改动。

### 2.1 每项改动的「改前→改后」与对照组

**A. 稀有层加权（同一最终排期下开关对照）**

| 组 | 40世中位卡 | 纯读(分) | 稀有40覆盖% | 稀有300覆盖% | 稀有300均值% | 结论 |
|---|---:|---:|---:|---:|---:|---|
| 对照：关稀有加权（`final_noRareWeight`） | 124 | 76 | 100 | 100 | 27.3 | 覆盖满分但均值 <30 FAIL |
| **改后：开 0.6 稀有加权（W7-CAL）** | 123 | 71 | 100 | 100 | **40.7** | 均值 +13.4pt，PASS |

原始：`evidence/control-final-noRareWeight.json`、`evidence/control-final-probe.json`。

**B/C/D. E5 让拍份额 + 名场面共享 + 中段权重（对照：合流基线 / 只关 E5 排期上限）**

| 组 | 40世中位卡 | 纯读(分) | 稀有300均值% | 280世类数 | out | demon | 合并最高% |
|---|---:|---:|---:|---:|---:|---:|---:|
| 改前：合流基线 FULL | 103 | 63 | 5.9 | 10 | 0 | 0 | 16.1 |
| 对照上限：noE5sched（只关 E5 排期，数据保留） | 121 | 77 | 20.4 | 12 | 8 | 6 | 11.8 |
| 中间对照：E5 余拍 1/3（cand4，含加权） | 117 | 67 | 31.7%（40世均值） | — | — | — | — |
| **改后：W7-CAL（1/4 轮 + 名场面共享 + 权重 + 加权）** | **123** | **71** | **40.7** | **12** | **3** | **5** | **13.9** |

> 说明：中间对照证明 1/3 份额时中位卡只有 117（<118 硬线），因此收到 1/4；收窄后卡数 121→123、稀有层 38.5→40.7（并入 0.045 中段池后）、out 4→3（仍 12/12）。

### 2.2 三项达标核对

| 目标 | 要求 | 改前（INT25） | 改后（W7-CAL） | 结果 |
|---|---|---:|---:|---|
| 280 世（7 seed×40） | 12/12、合并最高 ≤17.5% | 10/12（缺 out/demon）、16.1% | **12/12**、`out=3`、`demon=5`、合并最高 **13.9%**（单 seed 最高 15%） | ✅ |
| 稀有层 300 世 | 覆盖 ≥30% / 均值 ≥30% | 40世 92% / 300世均值 5.9% | 40世 **100%** / 300世 **100%** / 均值 **40.7%**（E-14 39.4 / E-15 41.5 / E-16 41.0） | ✅ |
| 40 世节奏 | 中位卡 ≥118、纯读 60–90、重复 ≤2% | 103 / 63 / 0.15% | **123** / 纯读 **71**（实读 73）/ 含决策 87（实读 89）/ 重复 **0%** / 空档 0 | ✅ |

---

## 3. 门禁原始结果（日志 `docs/review/w7/CAL/logs/`）

| 门禁 | 退出码 | 结果 |
|---|---:|---|
| `node --check src/life.js` | 0 | NODE_CHECK_OK |
| `test-endings` | 0 | **107 PASS / 0 FAIL** |
| `sim-endings`（默认 40 世） | 0 | 11/12（缺 out；demon=1，`README` 披露项） |
| `sim-endings`（7 seed × 40） | 0 | **12/12**，out=3、demon=5、合并最高 13.9%、none=11（none_none 10 + none_unfinished 1） |
| `test-first-hour` | 0 | **88 PASS / 0 FAIL / 1 WARN**（既有 Ⅲ-7） |
| `test-fates` | 0 | **87 PASS / 0 FAIL** |
| `test-ledger` | 0 | **222 PASS / 0 FAIL** |
| `validate-content` | 0 | **ERROR 0 · WARN 2**（既有两条） |
| `check-chain` | 0 | OK 剑狱账只多一行、runs 只 +1 |
| `build:all` | 0 | vite + shijing/petal/petal2d/yujian/viewer 全成功（构建产物已清理未提交） |
| `release:check` | 0 | **52 PASS / 0 FAIL**（全部通过） |
| `sim-pace --runs=40` | 0 | 中位 **123** 卡（p10 117 / p90 126）· 纯读 71 分 / 含决策 87 分（实读 73/89）· 重复 **0%**（0/4897）· 空档年 0 |
| `metrics:gate` | 1 | 如实 **20/24 硬门槛 PASS**、4 FAIL 均内容量/字数口径（见 §4），未改阈值 |

`metrics:gate` 改前→改后关键行：

```text
改前（INT25@1933538）：节奏 103 卡 / 纯读 63 / 重复 0.15% / 稀有层 40世92% · 300世均值 5.9% / 280世 10/12（单seed最高 22.5%）/ 硬门槛 7/24 PASS
改后（W7-CAL）：        节奏 123 卡 / 纯读 71 / 重复 0%    / 稀有层 40世100% · 300世均值 40.7% / 280世 12/12（单seed最高 15%）/ 硬门槛 20/24 PASS
```

剩余 4 项硬 FAIL（口径项，未改阈值，待 lead 发口径）：`content.events` 755（目标 687）、`content.ledger_openers` 68（目标 42）、`content.echo_chains` 72（目标 46）、`content.data_cjk_chars` 385508（目标 322508）。

另：`release:check` 第 9 项读取 `docs/review/w7/G2/evidence/metrics-gate.json`（旧文件停在 d769fbb 的 11/12）。本卡把该路径刷新为 W7-CAL 真实 `metrics:gate` 输出（并在 `docs/review/w7/CAL/evidence/metrics-gate.*` 留副本），未改任何断言/阈值；原始内容可在 git 历史与 W7-CAL 副本核对。

---

## 4. 牺牲 / 代价（明确写出，交 lead 拍板）

1. **E5 单卡出现率下降（非三项硬目标）**：E5 出现率探针（同 E5 工具口径，40 世，`evidence/e5-occurrence-40.json`）显示：有任意 E5 卡的世 40/40=100%、批次覆盖 48/48=100%、每世中位见 41 张，但单卡均值从 E5 单支的 99.4% 降到 **84.3%**，最低 47.5%（名场面 `w75_zhouyan` 19/40；`e5zongzhu#2` 52.5%；`e5jiangyi#1/#2`、`e5zongzhu#1` 57.5%）。原因是 E5 余拍从独占收为 1/4 份额。若 lead 要求 E5 单卡 ≥95% 必须保留，则会与 40 世中位卡 ≥118 冲突（实测 1/3 份额只有 117 卡），需另行拍板权重取舍。
2. **默认 seed 40 世仍 11/12（缺 out）**；按 R-18-02 默认 40 世不保底，280 世口径 12/12 已过。`out` 次数 3/280（E2 单支 10/280），`demon` 5/280；本卡未改 `scripts/sim-endings.mjs`（E2 轮廓余寿预留保持原样）。若 lead 要更高 out 余量，可另调 E2 轮廓预留/修炼兜底，属于单独小票。
3. **E4/E5 开头队列位置**：未改；`reach.openers_coverage_pct` 300 世仍 68/68=100%，不是问题源。
4. **内容量形态变化**：`metrics:gate` 披露 `reach.events_coverage_pct` 37.1%（基线 37.7%）、常规层 40 世 ≥60% 达标率 4.8%（基线 5.5%），因为稀有层加权把更多中段拍给 E-14/15/16；这两项本来就只是披露项，未改门槛。

---

## 5. 字数口径：322,508 / 346,716 / 385,508 三数定义与来源

统一口径（`scripts/metrics-content.mjs` `countDataCjk()`）：读取 `src/data_*.js` **每个文件全文**，按 `/[\u4e00-\u9fff]/g` 求匹配数并求和；**含文件头中文注释、kicker/title/body/opts/res/log 文本**，不是正文纯净字数。

| 数字 | 口径/时点 | 文件数 | 构成 | 来源 |
|---:|---|---:|---|---|
| **322,508** | W6-04 去重清理后、W7-E1 合入前的同一口径目标值（R-18-08 取代 R-18-06 的 324,488：−1,980） | 94 | 基线 data_*.js 中文合计 | `scripts/metrics-content.mjs` `R1808.wordCount=322508`；`REPORT_W7-G2.md §6` |
| **346,716** | W7-E1 合入后（交付 W7-G2 时基线 `d769fbb`） | 94 | 322,508 + `data_events_ext15.js` 24,208 | `docs/review/w7/G2/evidence/metrics-gate.json`（旧 d769fbb 实测）；`REPORT_W7-G2.md §6`、`REPORT_W7-E1.md §7` |
| **385,508** | 当前合流树 `1933538`（W7-CAL 实测） | 97 | 346,716 + `data_ledger_ext26.js` 16,563（E4）+ `data_ledger_ext27.js` 12,833（E5）+ `data_events_ext16.js` 9,375（E5）+ `data_events_ext15.js` 注释 +21 = 385,508 | W7-CAL 实测 `metrics-content countDataCjk()` + 逐文件 `git show` 校验（`evidence/word-count-attribution.json`） |

**一句话给 lead 选**：建议对外用 **385,508**（当前合流树 `src/data_*.js` 全文中文字符口径，配 755 事件），并注明包含注释/选项/结算；若对外只讲“事件正文”，请另立新口径单独统计，不要再用 322,508 配 755 事件。

---

## 6. 改动文件 / 证据 / 交付

| 路径 | 说明 |
|---|---|
| `src/life.js` | 唯一源码改动：顶部 W7-CAL 标注段 + `RARE_LAYER_RE/pickRareWith` + 三处池调用 + 删除 E5 0.6 名场面优先块 + 余拍 ORDER 中段 2/5 + E5 余拍 1/4 份额 |
| `docs/handoff/REPORT_W7-CAL.md` | 本报告 |
| `docs/review/w7/CAL/evidence/*` | 归因矩阵、改前改后探针、metrics-gate json/md、280 世汇总、40 世 pace json/tsv、字数归因 json |
| `docs/review/w7/CAL/logs/*` | 全部门禁原始日志（node-check/tests/validate/check-chain/build/metrics/sim-pace/sim-endings/release-check） |
| `docs/review/w7/G2/evidence/metrics-gate.{json,md}` | 仅刷新为 W7-CAL 真实实测（供 `release-check` 读取），未改断言/阈值 |
| `deliver/W7-CAL/*` | 交付副本：本报告、`life.patch`、`SELFTEST.txt`、关键证据、`manifest.txt`、`SHA256SUMS.txt` |

## 7. 复跑命令

```bash
node --check src/life.js
node scripts/test-endings.mjs && node scripts/test-first-hour.mjs && node scripts/test-fates.mjs && node scripts/test-ledger.mjs
node scripts/validate-content.mjs && node scripts/check-chain.mjs
node scripts/sim-pace.mjs --runs=40
node scripts/sim-endings.mjs --runs=40 --seed=20261216
for s in 1 2 3 4 5 100 999; do node scripts/sim-endings.mjs --runs=40 --seed=$s; done
node scripts/metrics-content.mjs --gate --json=docs/review/w7/CAL/evidence/metrics-gate.json --md=docs/review/w7/CAL/evidence/metrics-gate.md
ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci && ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all && node scripts/release-check.mjs
```

## 8. 推送回执

- 分支：`deliver/W7-CAL`（基线 `lingxu/integration @ 1933538`）
- 提交：`0629108bf46729bd28511091a78252b6c454d6ed`（`0629108`）
- 推送：`git -c credential.helper= -c core.askPass=<临时脚本> push origin HEAD:refs/heads/deliver/W7-CAL` 成功（未 force；token 仅经临时 `GIT_ASKPASS`，已删除、未写入仓库/remote）。
- `git ls-remote origin refs/heads/deliver/W7-CAL` 实测：`0629108bf46729bd28511091a78252b6c454d6ed refs/heads/deliver/W7-CAL`。未 push `integration` / `main`。
