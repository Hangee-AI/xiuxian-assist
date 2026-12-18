# REPORT_W6-03 · 1.0 内容指标门禁脚本

- 卡：W6-03（立即批）｜ 交付分支：`deliver/W6-03`
- 基线：`origin/main` = `df151f0`（`d73fd8c` 的下一提交，仅新增 4 份 W6 派单/拍板文档；`git diff --stat d73fd8c..df151f0` 只含 `docs/handoff/`，代码与内容与 `d73fd8c` 完全一致）
- 改动文件：`scripts/metrics-content.mjs`（新增）、`package.json`（新增 `metrics:content` / `metrics:gate` 并接入 `release` 链）、`docs/handoff/metrics-0.4.0.json`、`docs/handoff/metrics-0.4.0.md`、`docs/handoff/REPORT_W6-03.md`
- 未改：`src/`、`scenes.js`、`scenes.html`、`src/data_*.js`（热文件只读）；未推 `main`、未构建/部署

---

## 0. 一句话结论

新增只读门禁脚本 `scripts/metrics-content.mjs`，一次跑出 JSON + Markdown 人读摘要并支持 `--gate`。在基线内容上复跑：

- **R-18-06 全部内容量与 40 世节奏数字逐项精确成立**（事件 687 · 心事 265 · 人物 44（栏 27/NPCS 11）· 开篇 42 · 回响链 46 · 主线 4 章 54 节点 · 图鉴 10 类 244/去重 190 · data 中文 324,488 · 40 世中位 118 卡 / 纯读 65 / 含决策 81（实读 71/87）· 重复 0.13% · 空档年 0）。
- 硬门槛 **25/25 PASS**，`node scripts/metrics-content.mjs --gate` 退出码 **0**。
- 同时发现 1 项卡面目标与基线不符，已如实披露、未改阈值凑数：**300 世全事件卡覆盖率实测 155/687（22.6%），目标 100%**（缺口 532 张；F-01 已记录 3000 世 383/588 未出现，W6-03 只读不能修排期）。该指标保留目标 100% 并标 `FAIL（披露）`，未计入 `--gate` 退出码，列入「待拍板」。

---

## 1. 脚本用法

```bash
# 报告模式：生成 docs/handoff/metrics-0.4.0.{json,md}，退出码 0
node scripts/metrics-content.mjs

# 门禁模式：任一硬门槛越界退出码 1（当前退出 0）
node scripts/metrics-content.mjs --gate

# 自定义输出位置
node scripts/metrics-content.mjs --gate --json=/tmp/metrics.json --md=/tmp/metrics.md
node scripts/metrics-content.mjs --out-dir=docs/handoff

# npm 门禁链入口
npm run metrics:content
npm run metrics:gate
```

- 默认输出：`docs/handoff/metrics-0.4.0.json`（机器可读）与 `docs/handoff/metrics-0.4.0.md`（人读摘要）。
- 退出码：`--gate` 时硬门槛全过 = 0，任一硬门槛失败 = 1；不加 `--gate` 只报告、退出 0。
- 门禁链接入：`package.json` 新增 `metrics:content` / `metrics:gate`，并把 `metrics:gate` 串入现有 `release` 链（`build:all && metrics:gate && regress`）。单卡复跑仍可用 `node scripts/metrics-content.mjs --gate`（W6-17 全量 Gate 口径）。
- 运行时间：约 2 分 15 秒（300 世节奏/出现率模拟 + 300 世可达性 + 默认 40 世与 7 seed×40 世结局模拟）。

---

## 2. 输出样例

### 2.1 控制台摘要（`node scripts/metrics-content.mjs --gate`，退出码 0）

```text
== 灵墟 1.0 内容指标门禁（W6-03）==
基线：deliver/W6-03 @ df151f0733ffdf13dd9b0cf81448916da5b4fdef · package 0.4.0
内容量：事件 687 · 心事 265 · 人物 44（栏 27/NPCS 11）· 开篇 42 · 回响链 46 · 主线 4 章 54 节点 · 图鉴 10 类 244/去重 190 · data 中文 324488
节奏 40 世：中位 118 卡 · 纯读 65 分 · 含决策 81 分（实读 71/87）· 重复 0.13% · 空档年 0
可达性 300 世：事件 155/687（22.6%，目标 100% 未达/披露）· 开篇 42/42（100%）· 心事叫住 115/265（未叫住 150，披露）
出现率 R-18-01：常规层 38/636（6%，披露）· 稀有层 40 世覆盖 100% / 300 世覆盖 100% / 300 世均值 35.9%
结局 R-18-02：默认 40 世 10/12（披露）· 280 世 12/12（单 seed 最高单类 22.5%）
硬门槛：PASS（25/25）
  披露未达 reach.events_coverage_pct：22.6（目标 ==100）
输出：docs/handoff/metrics-0.4.0.json · docs/handoff/metrics-0.4.0.md
```

### 2.2 JSON 结构（节选）

```json
{
  "schema": "lingxu.metrics-content/1",
  "baseline": { "branch": "deliver/W6-03", "commit": "df151f0...", "package_version": "0.4.0" },
  "content": {
    "events": 687, "minds": 265, "people": 44, "people_order": 27, "npcs": 11,
    "ledger_openers": 42, "echo_chains": 46, "story_chapters": 4, "story_nodes": 54,
    "codex_categories": 10, "codex_total": 244, "codex_dedup": 190,
    "codex_combined_total": 317, "codex_combined_dedup": 263,
    "data_cjk_chars": 324488, "data_files": 93
  },
  "pace": { "forty_lives": { "median_cards": 118, "pure_minutes": 65, "incl_decision_minutes": 81, "visible_pure_minutes": 71, "visible_incl_decision_minutes": 87, "repeat_rate_pct": 0.13, "blank_years": 0 } },
  "reachability": { "events_covered": 155, "events_total": 687, "events_coverage_pct": 22.6, "openers_covered": 42, "openers_total": 42, "openers_coverage_pct": 100, "minds_called": 115, "minds_not_called": 150, "minds_total": 265 },
  "summary": { "hard_total": 25, "hard_passed": 25, "hard_failed": [], "ok": true }
}
```

完整字段见 `docs/handoff/metrics-0.4.0.json`（含 gates 逐项断言、稀有层分批、结局逐 seed 分布等）。

---

## 3. 与目标值实际对比（R-18-06）

> 先复跑确认：以下数字在基线 `d73fd8c` 代码/内容上全部成立，`Δ` 均为 0。旧 588 / 637 两套口径作废，脚本未引用。

### 3.1 内容量（硬门槛，允许 ±0）

| 指标 | 目标（R-18-06） | 实测 | 差 |
|---|---:|---:|---:|
| 事件卡 | 687 | 687 | 0 |
| 心事 | 265 | 265 | 0 |
| 人物 | 44 | 44 | 0 |
| 人物栏（PEOPLE_ORDER） | 27 | 27 | 0 |
| NPCS | 11 | 11 | 0 |
| 开篇（账本开头） | 42 | 42 | 0 |
| 回响链 | 46 | 46 | 0 |
| 主线 | 4 章 / 54 节点 | 4 / 54 | 0 |
| 图鉴 | 10 类 / 244 / 去重 190 | 10 / 244 / 190 | 0 |
| `src/data_*.js` 中文字符 | 324,488 | 324,488（93 文件） | 0 |

补充披露：图鉴全册（旧册 + 新玩法）317 / 去重 263；R-18-06 仍以旧册 244/190 为口径。

### 3.2 40 世节奏（seed 20261216）

| 指标 | 目标（R-18-06） | 实测 | 差 | 卡面门槛 |
|---|---:|---:|---:|---|
| 中位卡数 | 118 | 118（p10 109 / p90 125） | 0 | ≥80 PASS |
| 纯读分钟 | 65 | 65 | 0 | 60–90 PASS |
| 含决策分钟 | 81 | 81 | 0 | 70–95 PASS |
| 实读纯读分钟 | 71 | 71 | 0 | 60–90 PASS |
| 实读含决策分钟 | 87 | 87 | 0 | 70–95 PASS |
| 重复率 | 0.13% | 0.13%（6/4,693） | 0 | ≤2% PASS |
| 空档年 | 0 | 0 | 0 | =0 PASS |

补充：300 世加跑（seed 20261216）中位 117 卡 / 纯读 63 分 / 含决策 79 分（实读 69/85）/ 重复 0.29% / 空档年 0，与 GATE-040 记录一致。

---

## 4. 卡面其他指标：硬门槛 vs 只披露

| 指标 | 实测 | 目标/口径 | 类型 | 状态 |
|---|---|---|---|---|
| 300 世账本开头覆盖 | 42/42（100%） | 卡面 100% | 硬门槛 | PASS |
| 300 世全事件卡覆盖 | 155/687（22.6%，缺 532） | 卡面 100% | 披露（保留目标 100%，未凑数） | **FAIL（披露）** |
| 300 世心事叫住覆盖 | 115/265（43.4%，未叫住 150） | 只披露不设门槛 | 只披露 | 披露 |
| R-18-01 稀有层 E-14/15/16 | 40 世覆盖 50/50 · 300 世覆盖 50/50 · 300 世均值 35.9% | 40 世覆盖 100% + 300 世覆盖 100% + 300 世均值 ≥30% | 硬门槛 | PASS |
| R-18-01 常规层 40 世单卡 ≥60% 达标率 | 38/636（6.0%） | 卡面只要求输出达标率 | 只披露 | 披露 |
| R-18-02 280 世（7 seed）结局 | 12/12；单 seed 最高单类 22.5%（合并最高 18.6%） | 12/12 | 硬门槛 | PASS |
| R-18-02 默认 seed 40 世结局 | 10/12（缺 魔/出；无结局 4） | 10/12 不保底，同时披露 | 只披露 | 披露 |

稀有层分批（R-18-01）：

| 批次 | 卡数 | 40 世覆盖 | 300 世覆盖 | 40 世均值 | 300 世均值 | 40 世区间 |
|---|---:|---:|---:|---:|---:|---|
| E-14（`data_events_ext12.js`） | 16 | 16/16（100%） | 16/16（100%） | 34.1% | 35.2% | 22.5–47.5% |
| E-15（`data_events_ext13.js`） | 18 | 18/18（100%） | 18/18（100%） | 33.6% | 36.8% | 22.5–45.0% |
| E-16（`data_events_ext14.js`） | 16 | 16/16（100%） | 16/16（100%） | 36.9% | 35.6% | 17.5–50.0% |

常规层分类明细（40 世单卡 ≥60% 达标率）：mid 0/290 · daily 11/153 · other 10/63 · chain 0/46 · ledger 9/42 · way 8/42；合计 38/636 = 6.0%。

### 口径说明

- 节奏模拟复刻 `scripts/sim-pace.mjs`（真实 `newLife` / `rollSpirit` / `initWorld` / `drawEvent` / `drawSideEvent` / `applyOption`；450 字/分、+8s/卡；种子 `20261216 + run*2654435761`）。300 世一次跑，前 40 世即 40 世口径，结果与 `node scripts/sim-pace.mjs --runs=40` 逐项一致。
- 可达性复用 `scripts/reachability-report.mjs --runs=300 --seed=20261216 --mode=life --breakLeft=20`；因原脚本未固定 `Date.now`（`newLife` 会用它补 seed），门禁脚本用 `node -e` 包装固定 `Date.now` 后再导入，保证同参数复跑一致（未改原脚本）。
- 结局复用 `scripts/sim-endings.mjs`：默认 seed `20261216` 40 世 + 7 seed（1/2/3/4/5/100/999）× 40 = 280 世，与 GATE-040 口径一致。
- `--gate` 只对 `hard: true` 的 25 项断言；披露项（`hard: false`）在 JSON/Markdown 中明确标出，不改变退出码。

---

## 5. 残留待拍板

1. **300 世全事件卡覆盖 100% vs 实测 22.6%（155/687，缺 532 张）**：卡面写「可达性（300 世）：所有事件卡覆盖 100%」，但基线 life 口径 300 世仅覆盖 155/687；F-01 报告在 3000 世也记录 383/588 未出现（含排他分支、a2 中段池、试炼/剑狱等）。W6-03 只读、不能改排期；脚本保留 100% 目标并标 `FAIL（披露）`，未计入 `--gate` 退出码，也未把阈值改成 22.6%。请 lead 拍板：① 该指标按「只披露」或只对 E-14/15/16 新卡要求 100%（已 50/50）；② 或另开内容排期卡修不可达事件。
2. **常规层 40 世单卡 ≥60% 达标率仅 6.0%（38/636）**：R-18-01 明确常规层「维持 40 世单卡 ≥60%」，但未给「达标率」门槛；现状 mid/chain 为 0%。当前只披露，是否升级为硬门槛或另开卡待拍板。
3. **300 世心事未叫住 150/265（已叫住 115/265）**：按卡面只披露不设门槛；F-01 3000 世基线为 136/265 未叫住。
4. **默认 seed 40 世结局 10/12（缺 魔/出）**：按 R-18-02 不保底、不强制操控；280 世 7 seed 已达 12/12。
5. **门禁耗时**：单次约 2 分 15 秒；已接入 `npm run release` 链（在 `regress` 前），如发布流程嫌慢可改为独立步骤/并行，请 lead 定。

---

## 6. 玩家可见变化

无（发布门禁用，不改游戏逻辑/界面/数值）。1.0 的「内容够不够、口径有没有漂」从此有一条可复跑依据：`node scripts/metrics-content.mjs --gate` 退出 0 即硬门槛通过，输出 JSON/MD 可直接存档/对比。

---

## 7. 复跑命令（验收）

```bash
# 基线确认（与 R-18-06 对照）
node scripts/metrics-content.mjs --gate
echo $?        # 期望 0

# 产物核对
ls -l docs/handoff/metrics-0.4.0.json docs/handoff/metrics-0.4.0.md
node -e "const j=require('./docs/handoff/metrics-0.4.0.json'); console.log(j.summary, j.content.events, j.pace.forty_lives.median_cards)"

# 对照原口径脚本（可选）
node scripts/sim-pace.mjs --runs=40 | head -8
```

输出文件已随分支提交：`docs/handoff/metrics-0.4.0.json`、`docs/handoff/metrics-0.4.0.md`。
