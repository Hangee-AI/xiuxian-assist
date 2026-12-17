# REPORT_G-02 · 试炼 · 斗法（Duel）

> **碰热文件：`src/life.js`、`src/scenes.js`、`scenes.html`**（本轮 G-02 唯一持有这三张热文件的卡；未动 `src/main.js`、`index.html`、`src/pano.js`、`src/data_ledger*.js`、`src/data_actions.js`、`src/duel.js`）
>
> **基线 / 依赖**：本分支 `deliver/G-02` 的父提交 = `g01/deliver/G-01` = **`92916fb`**（不是 `origin/main` `4f134a1`，因为 G-01 尚未合入）。
> **lead 合入顺序**：先合 G-01 的 **`92916fb`**，再合 G-02 的提交（本分支已包含 G-01 全部改动）。
> 交付分支：`deliver/G-02`（未推 main、未 push -f）；共享盘 bundle / patch / sha256 见交付回执。

## 1. 改了什么

| 文件 | 改动 |
|---|---|
| 新 `src/data_duel.js` | 斗法数据层：**16 个对手**（剑冢剑灵、同门试剑、守碑人、仇家、劫修、赏金客、游方剑客、血煞邪修、雷猿、雾中狼王、后山守灵、守塔人、心魔、劫云雷将、镜中我、骨傀），每个带气血 / 攻击 / 套路 / 台词 / 胜负退台词 / 奖励 / 罚则；**6 种招式**（攻 / 守 / 借势 / 用符 / 服丹 / 退）；五行符效果；触发点对手池与文案。**未写入 `EVENTS`**，事件口径 637 不变。 |
| 新 `src/duel_cards.js` | 纯状态机（不碰 DOM / 存档 / 随机用可注入 `rng`）：`createCardDuel` / `duelActions` / `duelChoose` / `duelWinChance` / `duelIntentView`。5 回合封顶；攻（剑意）、守（护体 + 减伤 + 反击）、借势（道行 / 灵根 / 气运起势，下一剑更重）、用符（按主灵根分金 / 木 / 水 / 火 / 土）、服丹（递减回血）、退（成功率与脱身）；双方气血 / 势 / 护体 / 对手动向 / 胜率实时可见。 |
| `src/life.js` | 接线：`newLife().duel` 战绩账（`runs/wins/losses/fled/lastAt/lastFoe/seen`，`ensure()` 对老档补白纸并收回坏值）；`duelProfile` / `duelOpponentFor` / `startDuel` / `duelActions` / `duelStep` / `duelWinChance` / `duelSettleCard` / `duelOfferForAction`；`resolveAction` 结算后按节拍挂出 `res.duel`；`ledgerEventFor` 给到期仇账追加「拔剑了断（斗法）」选项（胜→账清业减，负→折寿落伤账仍挂，退→折寿账仍挂），并给非 UI 校验路径提供同步兜底 `fx`。`src/duel.js` 旧人命斗法一字未动（见 §4 文件名冲突说明）。 |
| `src/scenes.js` | 新卡牌斗法浮层 `#card-duel`（`openCardDuel`）：开局 / 每回合 / 结算三段式界面，双方气血、势、护体、符丹数量、对手动向、胜率、逐回合日志、六张招式牌；键盘 1–6 出招、Esc 两按确认退（结算后 Esc/Enter 收起）；命中抖动与数字反馈。接入五类触发：**G-01 年度行动 `res.duel`**、**剑冢试剑按钮**（`#sword-duel`）、**后山寻物守灵试炼按钮 + 秘境心魔 / 内殿守灵**、**渡劫台「先应一场劫试炼」**、**事件卡 `o.duel`（路上高光 / 仇账到期）**；事件选项 chip 标「斗法」；全局 N / Esc / 点击加斗法态保护；`window.__scene.cardDuel / duelStats` 调试口。 |
| `scenes.html` | G-02 浮层样式（桌面 920px 双栏 / 390 单栏 2 列招式牌 / 减少动效 / 命中抖动 / 高对比度沿用全局规则）；`body.in-card-duel` 锁底层点击。 |
| 新 `scripts/test-duel.mjs` | Node 状态机与集成验收：**115 PASS / 0 FAIL**；覆盖数据、六式、胜负与 5 回合封顶、胜率、可复现、16 对手全量、40 场随机、胜 / 负 / 退落账、符丹扣除、仇账选项、年度行动节拍、**首世自然模拟（5 种子）**。 |
| `docs/review/G-02/*.png` | 实机截图 4 张：`01-duel-start-1440.png`、`02-duel-round-1440.png`、`03-duel-result-1440.png`、`04-duel-mobile-390.png`。 |

### 文件名冲突说明（请 lead 知悉）

卡面写「新 `src/duel.js`」，但仓库里 `src/duel.js` 已存在（878 行，旧实时人命斗法浮层，被 `src/dsl.js` 与 `window.__scene.duel` 使用）。为不破坏宗门大比等旧路径，**新斗法状态机落在 `src/duel_cards.js`**，`src/duel.js` 原样保留；数据仍在卡面指定的 `src/data_duel.js`，测试仍在 `scripts/test-duel.mjs`。若 lead 希望统一命名，需先迁走旧 `duel.js` 的调用方（不在 G-02 范围）。

## 2. 改前 → 改后指标

| 检查 | 改前（`92916fb`） | 改后（`deliver/G-02`） |
|---|---|---|
| `node --check`（life / scenes / data_duel / duel_cards / test-duel） | 通过 | **通过** |
| `validate-content` | ERROR 0 · WARN 2 | **ERROR 0 · WARN 2**（无新增 WARN） |
| `test-ledger` | 222 PASS / 0 FAIL | **222 PASS / 0 FAIL** |
| `check-chain` | 0 FAIL | **0 FAIL** |
| `test-actions` | 75 PASS / 0 FAIL | **75 PASS / 0 FAIL** |
| `test-first-hour` | 88 PASS · 0 FAIL · 1 WARN（Ⅲ-7 既有） | **88 PASS · 0 FAIL · 1 WARN（同改前）** |
| `test-endings` / `test-save` | 41 / 15 PASS | **41 / 15 PASS** |
| `sim-events 40` | 不崩 · 0.80 次/年 · 64.0 次/世 | **不崩 · 0.80 次/年 · 64.0 次/世** |
| 事件 / 心事 / 人物 / 开篇 | 637 / 265 / 44 / 42+46 | **637 / 265 / 44 / 42+46（未动内容池；图鉴 190 / 文本口径 261,185 未改既有内容）** |
| `test-duel` | 无（新卡） | **115 PASS / 0 FAIL** |
| 首世自然斗法 | 0（新系统） | **5 个种子：7 / 8 / 7 / 9 / 7 场（最少 7 场）；均 4.7 回合；胜 29 负 9** |
| 浏览器实机 | — | 年度行动 / 剑冢 / 后山 / 渡劫 / 事件五种入口全部打开斗法并可打完；`pageerror 0`；390 无横向溢出；仅 clone 缺素材 404 |

## 3. 复跑命令（真实输出）

```bash
cd <repo>
node --check src/life.js && node --check src/scenes.js && node --check src/data_duel.js && node --check src/duel_cards.js && node --check scripts/test-duel.mjs
node scripts/validate-content.mjs
node scripts/test-ledger.mjs
node scripts/check-chain.mjs
node scripts/sim-events.mjs 40
node scripts/test-duel.mjs
node scripts/test-actions.mjs
node scripts/test-first-hour.mjs
node scripts/test-endings.mjs
node scripts/test-save.mjs
```

关键真实输出：

```text
$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/test-ledger.mjs
===== 222 PASS / 0 FAIL =====

$ node scripts/check-chain.mjs
（exit 0）… OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）

$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
事件种类 110，最多：o_pick×480 goal_pick×480 ch1_coal×40 ch2_rub×40 ch3_boy×40 lg_lend_open×40

$ node scripts/test-duel.mjs
PASS Ⅵ 首世 seed 9001 自然遇到 ≥2 次斗法 · 7 场 · 对手 sect_mate、robber、bounty_hunter、beast_ape · 年岁 20,30,40,50,58,69,76 · 结局 {"win":7,"lose":0,"flee":0}
PASS Ⅵ 首世 seed 9138 自然遇到 ≥2 次斗法 · 8 场 · 对手 beast_ape、sect_mate、robber、mirror_self · 年岁 21,31,43,47,57,62,66,70 · 结局 {"win":5,"lose":3,"flee":0}
PASS Ⅵ 首世 seed 9275 自然遇到 ≥2 次斗法 · 7 场 · 对手 beast_ape、robber、inner_demon、sect_mate · 年岁 20,31,41,51,56,66,76 · 结局 {"win":5,"lose":2,"flee":0}
PASS Ⅵ 首世 seed 9412 自然遇到 ≥2 次斗法 · 9 场 · 对手 sect_mate、robber、beast_ape、bounty_hunter · 年岁 20,24,28,39,49,59,69,75,82 · 结局 {"win":8,"lose":1,"flee":0}
PASS Ⅵ 首世 seed 9549 自然遇到 ≥2 次斗法 · 7 场 · 对手 sect_mate、bounty_hunter、inner_demon、beast_ape · 年岁 20,30,40,50,62,69,79 · 结局 {"win":4,"lose":3,"flee":0}
PASS Ⅵ-1 五个种子都 ≥2 场 · 最少 7 场
PASS Ⅵ-2 单场回合数在 1–5 · 均 4.7 回合（38 场）
PASS Ⅵ-3 首世斗法有胜有负或能收场 · 胜29 负9
===== 115 PASS / 0 FAIL =====

$ node scripts/test-actions.mjs
===== 75 PASS / 0 FAIL =====

$ node scripts/test-first-hour.mjs
PASS 88 · FAIL 0 · WARN 1（Ⅲ-7 陈执事记忆点在自然排期里不可靠；与改前一致）

$ node scripts/test-endings.mjs
===== 41 PASS / 0 FAIL =====

$ node scripts/test-save.mjs
===== 15 PASS / 0 FAIL =====
```

### 浏览器实机冒烟（一次 Playwright 脚本，未入库；clone 无素材，仅 404 无 pageerror）

```text
A annual-duel  {"title":"旧路 · 镜中人 · 第 1 / 5 回合","chance":"78%","buttons":["attack","guard","borrow","charm","pill","retreat"],"year":21,"yrShown":true}
B sword-duel   {"stats":{"runs":1,"wins":2,"losses":0,"lastAt":24,"lastFoe":"剑冢剑灵"},"year":25}
C realm-duel   {"stats":{"runs":2,"wins":3,"lastFoe":"雷猿"},"bag":{"herb":5,"hide":1,"sword":"qingfeng"}}
D event-duel   {"stats":{"runs":3,"wins":4,"lastFoe":"拦路劫修"},"overlay":false}
E mobile       {"scrollW":390,"innerW":390,"panelH":725.09,"acts":6,"overflowX":false}
trib-panel 1 渡劫台 · 登台  → trib-after {"flags":{"tribDuelWon":1},"boost":0.06,"lastFoe":"劫云雷将"}
PAGEERRORS 0 []
```

截图：`docs/review/G-02/01-duel-start-1440.png`、`02-duel-round-1440.png`、`03-duel-result-1440.png`、`04-duel-mobile-390.png`。

## 4. pass-2 改了什么 / 还差什么

### pass-2 改了什么

1. **日志顺序修正**：首版 `finish()` 先写「这一场，你站住了」再补出招句，结果页会出现倒序；改成回合内先写招式 / 受击 / 烧火，最后才写收场句。
2. **数值重排**：首版对手气血偏高，多数场次拖到 5 回合按血比判定；做了两轮实测后调整为 `hpBaseMul 0.65` + 对手攻击 `1.22`，首世模拟均 4.7 回合、胜 29 负 9（会赢也会输），认真带符丹能稳住，乱打会输 / 退。
3. **操作手感**：命中时双方气血条区抖动 + 高亮；Esc 改成两按确认退（防止误触直接把脱身判定交了）；结算后 Esc / Enter 收起；按钮不可用写明原因；事件卡「斗法」chip。
4. **可读性 / 移动端**：桌面浮层 920px、日志与招式说明字号上调；390 下单栏双列按钮，实测 `scrollWidth=390` 无横向溢出、6 个招式都可见。
5. **入口一致性**：后山「守灵试炼」按钮固定用「后山守灵」（首版轮换池会打出雷猿却仍写守灵）；剑冢试剑首场给剑冢剑灵，后续按胜场轮换同门 / 守碑人。
6. **测试与校验兜底**：补了仇账选项的同步 `fx`（非 UI 的 validate / preview 路径不再报 noop / 非函数）；首世模拟接入真实 `vitals` 回血，结论不再被「跨十年不回血」带偏。

### 还差什么 / 待拍板

1. **文件名冲突**：新状态机在 `src/duel_cards.js` 而非卡面写的 `src/duel.js`（旧文件已占用且被 `dsl.js` 使用）；是否统一命名请 lead 定。
2. **新增字段**：`life.duel`（战绩 + 见过哪些对手）是 G-02 玩法落账所必需，已做老档迁移；若卡面口径要求零新字段，需 lead 明确可改存 `flags`。
3. **文本口径**：新增 `src/data_duel.js` 含玩法文本（中国字）；`EVENTS` 仍 637、图鉴仍 190、既有剧情文本未动。若元统计按 `src/data_*.js` 全量重算，会多出玩法文本；建议单列「玩法数据」，请 lead 定。
4. **对手美术**：目前斗法界面为文字 + 进度条（沿用现有无立绘也可玩的风格），没有对手立绘 / 专属动画；留给 H-06 / 后续美术卡。
5. **图鉴 / 战绩页**：斗法对手暂未进图鉴（G-10 范围），目前战只记在 `life.duel` 与剑冢面板一行；成就 / 收集长线待 G-10。
6. **触发节拍**：年度行动首世前 19 岁不触发、20 岁首场、之后 10 年一问、同一年 4 年冷却，另有剑冢练剑 / 后山采药 / 游历 / 守夜的具体概率触发；如果 lead 觉得首世 6–9 场偏高，可在 `duelOfferForAction` 调 `10` 或概率，不动其它系统。
7. **既有 WARN**：`test-first-hour` Ⅲ-7（陈执事 med 账）与改前一致，仍归 F-08 / F-05 / G-06，本次未动。
8. **真人手感**：数值只经 Node 模拟（5 个种子 38 场 + 40 场随机 + 16 对手）和 Playwright 冒烟，未做真人试玩；语气 / 节奏交 A-26。
