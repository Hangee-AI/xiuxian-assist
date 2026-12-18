碰热文件：`src/life.js`、`src/scenes.js`、`scenes.html`（另改 `src/data_actions.js`，新增 `scripts/test-risk.mjs`）

# REPORT_G-08 · 检定与风险（让选择有真正的风险感）

结论：**PASS**（交付分支 `deliver/G-08`，基线 `lingxu/integration` @ `567f690`）

## 1. 改了什么

| 文件 | 行 | 改动 |
|---|---|---|
| `src/life.js` | 8892 | `breakDemonPenalty` 改为导出；G-08 所有检定沿用 I-03/I-04 的「每点心魔 −5%、封顶 −20%」口径，另写一套惩罚。 |
| `src/life.js` | 9668-9930 | G-08 检定引擎：`RISK_KINDS`（秘境/险行/人情/抵偿四类）、`riskRateParts`、`riskCheck`、`riskChipText`、`checkLineText`、`riskRealmProbe`、`riskFavorGamble`、`riskLedgerOffset`、`lastCheckResult`/`clearLastCheck`。成算只由既有属性（境 `realm`、道行 `daoOf`、悟 `wu`、心魔 `heartDemon`、人情 `favor`）推导；不新增存档字段、不新增人物/物品。 |
| `src/life.js` | 9933-10231、11467 | 15 张现有事件卡各追加 1 条风险选项（原 2 选保留、2 选变 3 选）：秘境 4 张 `e_mirror`/`e_oldgate`/`e_hc3`/`e_sword_stone`；险行 4 张 `e_cliff`/`e_flood`/`e_nameless`/`e_daoke`；人情 4 张 `e_wager`/`e_loan`/`e_betray`/`e_beggar_2`；抵偿 3 张 `m_creditor`/`m_stall`/`e_borrow`。败了若数值/账本都没动，兜底「折 1 年」，不许什么都没发生。 |
| `src/life.js` | 5184-5200、5222-5224 | 账本 `ledgerOffers` 增加 `risk`（抵偿检定）按钮数据：成算、代价、败果（灵石 −2、亲疏 −6、结仇另记一笔仇账）；`ledgerAct(..., 'risk')` 接到 `riskLedgerOffset`。旧四动作语义不变，链账未露面仍置灰。 |
| `src/life.js` | 6775-6776、12661、12755-12775 | `previewOption` 跳过风险选项（不在副本预掷）；`ACTION_API` 注入 `riskRate`/`riskCheck`；`resolveAction` 每回清空并回传 `check`。 |
| `src/data_actions.js` | 18-24、200-233、462-507、528-590 | 5 个破境外高风险行动改成可见检定：后山采药、替人守夜、坊市打杂、替人捎信、剑冢练剑。牌面 preview 写成算/败果，失败走原有替代分支并补足真实代价（受伤/折年/半薪）。`test-actions` 75 条仍全过。 |
| `src/scenes.js` | 1506-1510、4388-4487、4938-4948 | 年度行动年结加检定成/败行；秘境面板加「秘境探路 · 检定」按钮与失败成算提示，结果留在面板顶部的成/败字卡。 |
| `src/scenes.js` | 6873-6900、7183、10409-10413、10545、10632-10634、10709 | `checkCardHtml` 成/败字卡（成算/因子/掷点/原因）；事件卡风险选项 chip 写成算与败果，结果页加成/败字卡；账本行加抵偿检定按钮+风险说明，结果写回账本顶部字卡；人物面板加「押人情 · 检定」按钮与成败提示、结果字卡。 |
| `scenes.html` | 4032-4055 | 成/败字卡、风险 note、风险按钮、390 窄屏样式（实测 390 无横向溢出：event/realm/person 三视图 `scrollWidth=390=innerWidth`）。 |
| `scripts/test-risk.mjs` | 新增 559 行 | 97 条断言：四类检定结构/属性推导/不新增字段物品、15 张事件卡成/败、5 个高风险行动、秘境/人情/抵偿、40 世模拟分布与失败代价统计。 |
| `deliver/G-08/` | 新增 | `shots/` 26 张截图（1440/390 各 13 张）、`evidence/` 验收日志与 40 世 JSON、`shots-verify.py`、本报告副本。 |

### 机制口径

- **四类检定**：`realm` 秘境（底 52%）、`action` 险行（底 80%）、`favor` 人情（底 32%）、`ledger` 抵偿（底 42%）。
- **成算只由既有属性推**：境（每层 +2%–5%）、道行（按 `daoOf` 线性，封顶 6%–10%）、悟（每点 0.6%–1%，封顶 6%–10%）、人情（亲疏 0–100，按类封顶 3%–40%）、心魔（`breakDemonPenalty`，每点 −5%、封顶 −20%）；再叠各选项固定底/偏置，整体钳在 5%–95%。牌面与结果页同时给出因子拆账，不暗箱。
- **失败必有真实代价**：损寿元（折 1–6 年）、损灵石（−2~−4）、损亲疏（−6~−10）、心魔 +1、业 +1、添旧伤、结仇（另记一笔 `grudge` 账，6 年后到期），且每次失败至少触发其一。
- **反馈**：所有检定写 `chronicle`「【检定·成/败】…（成算 N%：因子…）」；事件卡结果页、年度行动年结、秘境/账本/人物面板都有成/败字卡与原因。
- **与既有系统对齐**：心魔沿用 I-03/I-04 的 `heartDemon` 与 `breakDemonPenalty`；破境原有三选一（稳破/以药助/强行）未改；未新增系统字段、人物、物品；旧档无需迁移。

## 2. 玩家可见（对应派单 §2）

- **V2 新玩法可感知度**：事件卡/年度行动/秘境面板/因果账/人物面板五处都能看到「检定 · 成算 N% · 败：…」，选完有明确成/败字卡与数值变化。
- **选择不再「点了就知道结果」**：秘境探路可能折年+心魔；后山采药/守夜/打杂/捎信/练剑成败影响资源与伤；押人情可能赢亲疏+道行+灵石，也可能亲疏大伤并结仇。
- **账本**：旧「了结/以物抵/缓/推」一个没动，新增「抵偿检定（成算 N%）」，成则不耗物两清，败则灵石 −2、亲疏 −6、另记一笔仇账。

## 3. 验收命令与原始输出摘要

```text
$ node scripts/test-risk.mjs
...
  模拟摘要：40 世 · 检定 1800 次 · 无死锁=true · 非法状态=0
  realm  尝试 552 · 成 290 / 败 262（成率 53%）· 失败有代价 262/262
  action 尝试 552 · 成 408 / 败 144（成率 74%）· 失败有代价 144/144
  favor  尝试 552 · 成 263 / 败 289（成率 48%）· 失败有代价 289/289
  ledger 尝试 144 · 成  72 / 败  72（成率 50%）· 失败有代价 72/72
===== 97 PASS / 0 FAIL =====

$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/test-ledger.mjs
===== 222 PASS / 0 FAIL =====

$ node scripts/test-first-hour.mjs
PASS 88 · FAIL 0 · WARN 1（基线已有）

$ node scripts/test-endings.mjs
===== 41 PASS / 0 FAIL =====

$ node scripts/test-save.mjs
===== 15 PASS / 0 FAIL =====

$ node scripts/check-chain.mjs
... OK 剑狱账只多一行、runs 只 +1（退出码 0）

$ node scripts/test-actions.mjs
===== 75 PASS / 0 FAIL =====
# 额外回归：test-breaking 108/0、test-heartdemon 75/0、test-fates 87/0、test-alchemy 125/0、
# test-codex 80/0、test-duel 115/0、test-economy 10/0、test-shijing 125/0、test-yujian 39/0、
# test-goals 41/0、audit-gated-cards 16/16。
```

### 40 世模拟：各类检定成功/失败分布与失败代价统计（脚本 `--json` 摘要）

| 检定类 | 尝试 | 成 | 败 | 成率 | 每次失败都有代价 | 失败代价累计（extraYears / 灵石 / 亲疏 / 心魔 / 业 / 结仇账 / 伤） |
|---|---:|---:|---:|---:|---:|---|
| 秘境 `realm` | 552 | 290 | 262 | 53% | 262/262 | 286 年 / 0 / 0 / 212 / 0 / 0 / 21 |
| 险行 `action` | 552 | 408 | 144 | 74% | 144/144 | 338 年 / 78 / 0 / 15 / 0 / 0 / 47 |
| 人情 `favor` | 552 | 263 | 289 | 48% | 289/289 | 0 / 987 / 2610 / 0 / 0 / 64 / 0 |
| 抵偿 `ledger` | 144 | 72 | 72 | 50% | 72/72 | 150 年 / 188 / 0 / 23 / 47 / 0 / 0 |

- 40 世模拟全程无死锁（`deadLocks=0`）、无 NaN/负值（`badStates=0`），终年 95–138。
- 原始 JSON：`deliver/G-08/evidence/risk-40lives.json`；验收日志：`deliver/G-08/evidence/*.log`。

## 4. 截图（真实点击，headless Chromium + 本地静态服务；1440/390 各 13 张）

截图在 `deliver/G-08/shots/`，由 `deliver/G-08/shots-verify.py` 驱动真实点击生成（用 `Math.random` 固定掷点分辨成/败；自动走查，非真人试玩）。

| 场景 | 1440×900 | 390×844 |
|---|---|---|
| 事件卡·秘境风险选项（三选一） | `1440-01-event-risk-choice.png` | `390-01-event-risk-choice.png` |
| 事件卡·检定成字卡 | `1440-02-event-risk-success.png` | `390-02-event-risk-success.png` |
| 事件卡·人情豪赌检定败字卡 | `1440-03-event-risk-fail.png` | `390-03-event-risk-fail.png` |
| 年度行动·探秘境牌面成算/败果 | `1440-04-action-risk-choice.png` | `390-04-action-risk-choice.png` |
| 年度行动·后山采药检定败年结 | `1440-05-action-risk-result.png` | `390-05-action-risk-result.png` |
| 秘境面板·探路检定牌面 | `1440-06-realm-risk-choice.png` | `390-06-realm-risk-choice.png` |
| 秘境面板·探路成 | `1440-07-realm-risk-success.png` | `390-07-realm-risk-success.png` |
| 秘境面板·探路败字卡 | `1440-08-realm-risk-fail.png` | `390-08-realm-risk-fail.png` |
| 账本·抵偿检定牌面 + 败果 | `1440-09-ledger-risk-choice.png` | `390-09-ledger-risk-choice.png` |
| 账本·抵偿检定败字卡 | `1440-10-ledger-risk-fail.png` | `390-10-ledger-risk-fail.png` |
| 人物·押人情检定牌面 | `1440-11-person-gamble-choice.png` | `390-11-person-gamble-choice.png` |
| 人物·押人情成 | `1440-12-person-gamble-success.png` | `390-12-person-gamble-success.png` |
| 人物·押人情败 | `1440-13-person-gamble-fail.png` | `390-13-person-gamble-fail.png` |

## 5. 旧档兼容 / 未做与限制

- 不新增任何 `life` 字段；旧档直接 `ensure` 即可用，无需迁移（`test-risk` Ⅰ-14/Ⅰ-15 断言）。人物数仍为 44（`PEOPLE_ORDER` 27），物品表仍为 10 项（Ⅰ-16/Ⅰ-17）。
- 未改 `src/data_events*.js` 原文，15 条风险选项由 `src/life.js` 在模块加载时追加（原选项对象原样保留）；`validate-content` 仍 ERROR 0 / WARN 2（WARN 为基线已有）。
- 截图来自 headless Chromium 自动点击 + 固定随机数，不是真人试玩数据；未部署、未改线上。
- 未跑 `vite build` / `release-check`（按工程约定由 lead 在完整工作区构建）；本机仅为截图用 `scripts/_scenes-only.mjs` 生成了临时 `dist/`（不入库）。
- 未新增图鉴独立分类；检定结果写入既有 `chronicle`/账本/数值，可供后续引用。

## 6. 推送与远端证据

分支：`deliver/G-08`（从 `lingxu/integration` @ `567f690` 切出）

```text
$ git rev-parse HEAD
9c1c8d807baad7f1bc70cb6f92b1469b4fb07d75

$ git ls-remote origin refs/heads/deliver/G-08
9c1c8d807baad7f1bc70cb6f92b1469b4fb07d75	refs/heads/deliver/G-08
```

推送结果见下（本报告文件本身为回填提交，追加在其后；最终远端 HEAD 以交付回执里的 `git ls-remote` 复核为准）。
