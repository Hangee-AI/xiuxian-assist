结论：PASS

# REPORT W8-A4 · 口径与指标门禁终验（FINAL）

- 卡号：W8-A4（1.0.0 发售收口 · 批 1 · A 轨正式版收口）
- 分支：`deliver/W8-A4`（基线 `origin/main @ 5908541`）
- 代码/文档提交：`ef0e9bcfdae06363504a2f68ffb68f48f0aacb94`（本报告紧随其后提交）
- 唯一口径：`docs/handoff/RULINGS_2026-12-19.md` **R-19-01**
- 门禁命令：`node scripts/metrics-content.mjs --gate` → **exit 0，硬门槛 24/24 PASS**
- 旧数字 grep：对外文档 **0 命中**（命令与输出见 §4）

---

## 1. 改动文件（30 个）

**门禁脚本 / 口径收口表**
- `scripts/metrics-content.mjs`：阈值按 R-19-01 更新；`PACE_LIMITS` 含决策区间改为 `[70,105]`；开篇覆盖门槛改为 `≥97.1%（66/68）`；报告/JSON 口径标识改为 R-19-01 FINAL；结局披露加入单 seed 最坏 22.5%（不承诺每 seed ≤17.5%）。
- `docs/review/w7/CLEAN/SCOPE_TABLE.md`（新增）：升级 **FINAL**（12 项口径锁定表 + 披露纪律；基线 `origin/main @ 5908541`）。

**对外文档同步（全部改用 R-19-01 FINAL 数字）**
- `README.md`
- `docs/store/landing.html`
- `docs/packaging/`：`P-01-product-truth.md`、`P-02-steam-page.md`、`P-05-market-pricing.md`、`P-07-social-devlog.md`、`P-08-press-kit.md`、`P-10-community.md`、`P-11-store-copy.md`、`P-15-consistency.md`（历史留档仅更新顶部现行口径指引）、`P-16-press-kit.md`、`P-18-demo-and-changelog.md`、`P-19-community-execution.md`、`P-20-store-assets-v1.md`、`P-21-playtest-kit.md`、`P-21-w5-playtest-host-kit.md`、`P-22-store-final.md`、`P-23-trailer-final.md`、`P-25-press-kit.md`、`P-26-community-devlog.md`、`P-27-store-page-design.md`、`P-29-launch-checklist.md`、`P-30-one-pager.md`、`P-30-store-assets.md`、`P-30-store-copy.md`、`W6-13-trailer-kit.md`、`RELEASE-DAY-CHECKLIST.md`、`store-assets/tools/check-store-assets.mjs`（P-27 校验 token 同步为 R-19-01）

未触碰热文件（`src/scenes.js`、`scenes.html`、`index.html`、`src/life.js`、`scripts/publish.sh`）；未新增依赖/素材；未改路由/存档 key。

> 关于派单列出的 `P-31`：`main @ 5908541` 上不存在 `docs/packaging/P-31*.md`（只有历史 `docs/handoff/REPORT_P-31.md`）；P-31 对应的落地页即 `docs/store/landing.html`，已同步更新。

---

## 2. R-19-01 口径落地对照

| 项 | 旧 | **FINAL（已实施）** | 落点 |
|---|---:|---:|---|
| 事件卡 | 687 | **755** | `metrics-content.mjs` 硬门槛；全部对外文档 |
| 中文字数 | 322,508 | **385,679**（对外「约 38.6 万字」/ README「约 38 万字」） | `R1901.wordCount`；文档 |
| 开篇卡 | 42 | **68** | 硬门槛；文档 |
| 回响链 | 46 | **72** | 硬门槛；文档 |
| 人物 | 44 | **44**（人物栏 27 / NPCS 11；图鉴 10 类 244 / 去重 190） | 不变，文档保持 |
| 单世节奏 | 118 卡 / 纯读 65 / 含决策 81（实读 71/87） | **129 卡 / 纯读 77（实读 80）/ 含决策 raw 95、实读 98**；重复 **0.04%**；空档年 0 | `R1806.pace40`、`PACE_LIMITS`、文档 |
| 含决策门槛 | `[70,95]` | **`[70,105]`**（raw 与实读均更新） | `PACE_LIMITS.inclDecisionMinutes` / `visibleInclDecisionMinutes` |
| 开篇覆盖 | 100% 硬门槛 | **66/68 = 97.1%**（`>=97.1`；余 2 条为特殊条件卡，定向可触发，如实披露 97.1%） | `reach.openers_coverage_pct` |
| 结局 | 280 世 11/12 | **280 世 12/12**；合并最高 **11.43%**；默认 seed 40 世 10/12（披露）；**单 seed 最坏 22.5% 如实披露，不承诺每 seed ≤17.5%** | 门禁输出、README、landing、SCOPE_TABLE |
| 稀有层 | — | 300 世覆盖 **100%**；单卡均值 **42.1%（40 世）/ 40.7%（300 世）** | SCOPE_TABLE FINAL |

---

## 3. 6 个旧 FAIL 的解决情况

基线（`origin/main @ 5908541`，改前 `--gate`）：**硬门槛 FAIL 18/24**，6 个 FAIL：
`content.events=755≠687`、`content.ledger_openers=68≠42`、`content.echo_chains=72≠46`、`content.data_cjk_chars=385679≠322508`、`pace.visible_incl_decision_minutes=98∉[70,95]`、`reach.openers_coverage_pct=97.1≠100`。

改后：
- 事件 755 == 755；开篇 68 == 68；回响链 72 == 72；中文 385,679 == 385,679；
- 实读含决策 98 ∈ `[70,105]`（raw 95 亦在区间内）；
- 开篇覆盖 97.1 ≥ 97.1（66/68）。
→ 6 个 FAIL 全部解除；硬门槛 **24/24 PASS**。

> 如实说明：`reach.events_coverage_pct`（300 世全部事件卡覆盖 32.2%，目标 100%）是既有的**只披露项**（`hard=false`），不设门槛、不计入 `--gate` 退出码；本次未改其口径。`--gate` 退出码为 0。

---

## 4. 验收命令与输出（证据）

### 4.1 `metrics-content.mjs --gate`（W8-A4 提交后复跑）

```text
$ cd /workspace/wt-W8-A4 && node scripts/metrics-content.mjs --gate --json=/tmp/w8-a4-metrics-final.json --md=/tmp/w8-a4-metrics-final.md
[metrics-content] 跑 300 世节奏/出现率模拟（前 40 世即 40 世口径）...
[metrics-content] 跑 300 世可达性（scripts/reachability-report.mjs life 口径）...
[metrics-content] 跑结局模拟（默认 40 世 + 7 seed × 40 世 = 280 世）...
== 灵墟 1.0 内容指标门禁（W6-03 / R-19-01 FINAL）==
基线：deliver/W8-A4 @ ef0e9bcfdae06363504a2f68ffb68f48f0aacb94 · package 1.0.0-rc.2
内容量：事件 755 · 心事 265 · 人物 44（栏 27/NPCS 11）· 开篇 68 · 回响链 72 · 主线 4 章 54 节点 · 图鉴 10 类 244/去重 190 · data 中文 385679
节奏 40 世：中位 129 卡 · 纯读 77 分 · 含决策 95 分（实读 80/98）· 重复 0.04% · 空档年 0
可达性 300 世：事件 243/755（32.2%，目标 100% 未达/披露）· 开篇 66/68（97.1%）· 心事叫住 222/265（未叫住 43，披露）
出现率 R-18-01：常规层 28/704（4%，披露）· 稀有层 40 世覆盖 100% / 300 世覆盖 100% / 300 世均值 42.1%
结局 R-18-02：默认 40 世 10/12（披露）· 280 世 12/12（单 seed 最高单类 22.5%）
硬门槛：PASS（24/24）
  披露未达 reach.events_coverage_pct：32.2（目标 ==100）
EXIT: 0
```

硬门槛 24/24 逐项：`content.*` 13 项全 PASS；`pace.median_cards` 129≥80、`pace.incl_decision_minutes` 95∈[70,105]、`pace.visible_pure_minutes` 80∈[60,90]、`pace.visible_incl_decision_minutes` 98∈[70,105]、`pace.repeat_rate_pct` 0.04≤2、`pace.blank_years` 0==0；`reach.openers_coverage_pct` 97.1≥97.1；`r1801.rare.*` 3 项 PASS；`r1802.multi_seed_280.kinds` 12==12。

### 4.2 旧数字 grep（对外文档 0 命中）

命令（范围：`README.md`、`docs/packaging/**/*.{md,html}`、`docs/store/landing.html`；不含 `docs/handoff/REPORT_*` 历史报告与 `docs/review` 留档）：

```bash
cd /workspace/wt-W8-A4
grep -rnE '687[[:space:]]*张|687[[:space:]]*事件|事件[^。\n]{0,8}687|322[,，]?508|324[,，]?488|开篇[^。\n]{0,6}42|42[[:space:]]*张开篇|42[[:space:]]*张开头|回响[^。\n]{0,6}46|46[[:space:]]*条回响|118[[:space:]]*(卡|张)|纯读[^0-9]{0,4}65|含决策[^0-9]{0,4}81' \
  README.md docs/packaging docs/store/landing.html --include='*.md' --include='*.html'
echo "MATCHES_EXIT:$?"
```

输出：

```text
MATCHES_EXIT:1
```

（exit 1 = 0 命中；无任何匹配行。）

补充：`docs/packaging/store-assets/tools/check-store-assets.mjs` 中保留旧数字字符串是**反例黑名单**（用于检测 P-27 是否残留旧数），不在对外文档范围。

---

## 5. 验收逐条对照

| 验收项（派单 / R-19-01） | 结果 | 证据 |
|---|---|---|
| `scripts/metrics-content.mjs` 阈值按 R-19-01 更新：事件 755 / 开篇 68 / 回响链 72 / 中文 385,679 / `PACE_LIMITS` 含决策 `[70,105]` / 开篇覆盖 66/68 = 97.1% | **PASS** | `scripts/metrics-content.mjs`；§3；gate 输出各 `==` 目标 |
| `node scripts/metrics-content.mjs --gate` 全 PASS（6 个 FAIL 全解决） | **PASS** | §4.1：硬门槛 PASS 24/24，exit 0（唯一披露项 `reach.events_coverage_pct` 为既有只披露项） |
| `docs/review/w7/CLEAN/SCOPE_TABLE.md` 升级 FINAL | **PASS** | 新增文件，含 12 项 FINAL 表、单 seed 22.5% 披露纪律、门禁同步说明 |
| 文档口径同步：README / P-01/02/08/15/16/18/19/P-20/P-21-w5/P-23/25/26/27/29/P-30*/P-31 / landing.html | **PASS** | 全部旧数字替换为 R-19-01；另同步 P-05/07/10/11/21-playtest-kit/22/W6-13/RELEASE-DAY/校验脚本；P-31 无独立文档，落地页 `docs/store/landing.html` 已更新（见 §1 注） |
| 全库 grep 旧数字在对外文档中 0 命中（历史报告除外） | **PASS** | §4.2：`MATCHES_EXIT:1`（0 命中） |
| REPORT 附 grep 命令与输出 | **PASS** | §4.2 |
| 结局对外口径：280 世 12/12 + 合并最高 11.43% + 单 seed 最坏 22.5% 如实披露、不承诺每 seed ≤17.5% | **PASS** | `README.md`、`docs/store/landing.html`、`SCOPE_TABLE.md`、门禁输出 |
| 证据先行、不实报 | **PASS** | 分支提交 + 命令输出 + 本报告 |

---

## 6. 局限 / 说明

- 本卡只改门禁阈值、口径表与文档，不改内容数据/玩法/路由/存档 key；`metrics-content.mjs` 的模拟结果与基线一致（755/385,679/129/77/95/80/98/0.04%/280 世 12/12）。
- 门禁产物本次输出到 `/tmp/w8-a4-metrics-final.{json,md}` 作为证据，未覆盖仓库内 `docs/handoff/metrics-1.0.0-rc.2.{json,md}` 基线留档（避免混入非本卡交付物）。
- `P-15-consistency.md` 保留为历史报告：仅更新顶部“现行口径”指引为 R-19-01，正文历史结论不改。
- 真人试玩仍 `0/5 BLOCKED`（不属于 A4）；P-21 试玩包与汇总脚本见 W8-C 轨。
