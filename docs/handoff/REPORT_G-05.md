# REPORT_G-05 · 命格（开局 build + 传承 + 全系统联动）

> **碰热文件：`src/life.js`、`src/scenes.js`、`scenes.html`**（本卡唯一持有这三张热文件；另新增 `src/data_fates.js`、`src/fates.js`、`scripts/test-fates.mjs`、本报告与 `docs/review/G-05/*.png`；未改 `src/codex.js`、`src/achievements.js`、`src/data_ledger*.js`、`shijing/*`、`data_actions.js`、`data_recipes.js`、`data_duel.js`、`src/alchemy.js`、`src/duel_cards.js`）
>
> **基线 / 父提交**：以 G-10 交付 bundle 的 `g10/deliver/G-10` = **`d4deecf`** 为父切 `deliver/G-05`。
> **合入顺序**：**G-01 `92916fb` → G-02 `e419577` → G-03 `5a0cb78` → G-04 `851e339` → G-10 `d4deecf` → G-05（本分支 `deliver/G-05`）**
> 交付：`deliver/G-05` 单提交；未推 main、未 push -f、未新增依赖、未跑 vite/build-*/release-check/publish。

## 0. 与派单面的差异 / 口径（先说清）

| 项 | 派单 / 卡面原文 | 实际做法 | 为什么 |
|---|---|---|---|
| G-05 是否并入 I-05 | `DISPATCH_W4_ROUND4_80.md` §4 第 254 行写「G-05 并入 I-05（命格/悟道/传承一张卡，不单独做）」；I-05 行写 `src/fate.js`、`src/data_fate.js`、含悟道/道纹 | 按本次任务与 **G-05 卡面**执行：只做 G-05；新文件用卡面指定的 `src/data_fates.js`、`src/fates.js`、`scripts/test-fates.mjs`；**未做**悟道/道纹（I-05 范围） | 用户明确「只做 G-05 一张」「卡面与本条冲突时以卡面为准」；且仓库原本已有 `src/data_fate.js`（命里人 `l.fate`），新文件改复数 `fates` 避开冲突 |
| 命里人 vs 命格 | 仓库已有「命里人」`data_fate.js`（`l.fate` / `l.fateSkipped`） | 命格用独立字段 `l.fateCard / fateOffers / fateBank / fateSeen / fateUnlocked / fateActs`，与命里人**完全分开**；只能改动接口不碰 `l.fate` | 防止两套「命」互相覆盖；旧档 `l.fateCard` 缺省为空 = 原版数值 |
| 图鉴总数 / 新玩法口径 | G-10 已守：旧册 **244 项去重 190 不动**；新玩法单列 6 类 73 项，全册 **317 / 263**；本卡新增内容按 G-10「新玩法单列」规则入账 | `codex.js` 一字未动：旧册 244/190、G-10 新玩法 73/317/263 **原样保留**；G-05 命格 14 项在**图鉴页末尾单列**（由 `scenes.js` 在 `codex.panelHtml` 后追加命格区块），显示「与 G-10 合计 331 / 277」；未写入旧册，也未改 `codex.totals()` | 严格按 G-05 文件清单（不含 `codex.js`）；守住 G-10 的 80 用例与 317/263 口径。若 lead 要把命格计入 `codex.GAMEPLAY_CATS` 总数（329/275 或 331/277 以最终 I-05 口径为准），需放行改 `codex.js` / `achievements.js` |
| 图鉴 / 成就联动 | G-10 行写「结局/命格/观景/斗法/丹方统一口径」 | 图鉴：命格页内单列 + 点击回看长/缺/来源/结局落款；成就：`achievements.js` 不在 G-05 清单，未新增命格成就 | 严格按清单；留待 lead 决定是否补命格成就 |
| 后山页内显示 | 卡面要「接进寻物」 | 在 `life.js` 钩子里让命格真实作用于后山（神识自动点破信物 / 剑骨拔无锋 / 守财换宝 / 药人减火伤），但 `shijing.html` / `shijing.js` 不在清单，后山页面内不新增命格 HUD | 不改清单外文件；主游戏命格页写清联动 |

## 1. 改了什么

| 文件 | 改动 |
|---|---|
| 新 `src/data_fates.js` | 命格数据层：**14 个命格 = 12 常命 + 2 传承命格**（剑骨 / 药人之体 / 天煞孤星 / 福缘深厚 / 守财奴 / 残卷命格 / 早慧 / 晚成 / 情种 / 丹心 / 江湖客 / 苦修者 / 无字命 / 承业）；每个都有 `good`（长处）+ `bad`（短处）+ `line` + `start` + `trait` + `bias`（事件权重）+ `mods`（规则钩子）+ `combat`（斗法）+ `endingLine`（结局落款）；首世推荐 `fuyuan`（福缘深厚，不强制）；传承点/刷新/解锁/福缘化险概率集中在 `FATE_RULES` |
| 新 `src/fates.js` | 纯状态机与联动：① `rollFates / offers / chooseFate / skipFate / unlockFate`（第一世必带推荐；多周目 3 张里有机会出已解锁传承命格；**刷新扣 1 传承点、解锁传承命格扣 1 点**）；② `sync(state)` 把命格天赋幂等写进灵根；③ 规则钩子：`favorMul / lingshiMul / meritMul / secludeMul / pillSpanMul / pillDiminishHalf / tribAdd / gateRatio / settleLingshiMul / treasureLingshiMul / settleMerit / moodUpMul / woundSoften / pillHealWound / fuyuanWard / refuseRule / heirAllowed / heirViaSworn / endingLine`；④ 事件权重 `cardTags / weightOf / weightedPick`；⑤ 同卡不同命格抉择 `fateOptionFor`（14 命格各有专属选项、不同代价/后果，主线幕与换章不注入）；⑥ 账本命格动作 `ledgerOffer / ledgerAct`（守财奴加收利钱 / 残卷翻旧账背面 / 福缘先帮一把 / 情种把话说开 / 天煞一刀两断；链账未露面时守财/天煞动作仍受链锁保护）；⑦ K-09 遗泽读写 `lineageRecord / lineageFromRelic / earnedPoints`（活过 25 岁 +1、金丹 +1、有收场 +1；余额随 `lingxu.relic.v1` 带走；`l.fateBaseBank - l.fateSpent + earned` 幂等） |
| `src/life.js` | ① `newLife/ensure` 增加命格字段与坏值收回（旧档无字段即无命格，所有钩子 no-op）；② `lineageGain/applyLineage/relicOf` 接 K-09：遗泽带 `fates: { key, seen, unlocked, bank, earned, last }`，下一世带入 `fateBank/fateSeen/fateUnlocked/fateLast`；③ 全局钩子：`addFavor`（亲疏倍率）、`addLingshi`（灵石进项）、`gainMerit`（分早/晚/独行/通用倍率）、`addWound`（药人减火伤）、`eatPill`（丹心衰减减半 / 药人服丹养伤 / 剑骨丹力七五折）、`seclude` + `resolveAction`（苦修闭关/静修 +25%）、`tribScore`（福缘/晚成）、`exchangeShijingTreasure`（守财换宝）；④ 斗法：`duelProfile` 带命格、`startDuel` 改攻击/暴击并挂 `duel.fate`、`duelSettleCard` 天煞独行胜场 +剑意 / 江湖客败退少折 1 年、`applyDuelPenalty` 福缘 35% 化险为夷；⑤ `drawEvent` 的 `pick` 改 `fates.weightedPick`（无命格保持原均匀抽、同随机数消耗）；⑥ 账本：`ledgerSettle`（承业清账 +2 道行）、`ledgerMood`（承业问心 ×1.5）、`ledgerOffers/ledgerAct`（守财收债 ×1.5、命格动作、福缘推账多 1 业多伤 4 亲疏、无字推账记「散了」不计问心）；⑦ 结局：`heirEnding`（天煞/无字锁「传」，情种可由生死之交续「传」）、`endingOf` 追命格落款、新增导出 `gateCodexRatio`（残卷 0.25 / 无字 0.3 / 基准 0.4） |
| `src/scenes.js` | ① 开局三选一浮层 `#fate-pick`：首世/新开一世自动弹（首局接在「定下你是谁」之后，不绕过原有启航漏斗；`先不选，按常人走` 不强制；第一世推荐标签；有传承点时显示「换三张」）；② 命格页 `panelFate`（未定可三选一/刷新/跳过；已定显示命格卡、命格抉择次数、传承点、14 命格名录 + 传承命格解锁）；③ 命簿人物页「命格」行 + tag + 入口按钮；④ 图鉴末尾单列命格区块（点击回看长/缺/来源/结局落款，打开命格页）；⑤ 事件卡注入命格抉择（`life.fates.fateOptionFor`），紫色样式 + 「命格 · XX」chip + 提示条；⑥ 卡牌斗法面板显示「命格 · XX」标签；⑦ 账本页次要按钮加入 `off.fate`，`void` 显示「命里无名，散了」；⑧ 开场/测灵根后 `life.fates.sync(state)`；⑨ 门后「出」命簿门槛改用 `life.gateCodexRatio(state)`；⑩ 大限/离山页显示命格 |
| `scenes.html` | G-05 样式：命格三选一浮层（`#fate-pick` / `.fp-*` / `.fate-card` / `.fc-good/bad` 等）、命格页名录、命格抉择紫色选项 `.lx-opt.fate-opt`、卡片提示 `.ev-fate-note`、斗法命格标签；390 宽媒体查询单列卡片、按钮整行、无横向溢出、`prefers-reduced-motion` 降级；新增 `#fate-pick` 浮层 DOM |
| 新 `scripts/test-fates.mjs` | 命格专项 Node 验收：**87 PASS / 0 FAIL**。覆盖：14 命格数据/一优一缺/真实机制、老档默认与坏值收回、无命格 no-op、三选一/推荐/刷新/解锁/传承点、14 命格开局与规则钩子、事件权重（同种子 200 次抽卡偏置 175 vs 28）、同卡不同命格不同抉择（14 个逐个应用验证）、斗法 5 项、丹道 4 项、后山 3 项、账本 10 项、结局可达 5 项、K-09 遗泽往返 4 项、14 命格各开一世 60 岁模拟无异常且同种子事件序列不同 |
| 新 `docs/review/G-05/*.png` | 8 张实机截图：1440 5 张（命格三选一/命格页/图鉴命格单列/同一事件卡剑骨抉择/药人抉择）+ 390 3 张（三选一/命格页/事件卡抉择） |

### 命格一览（一优一缺 + 真影响）

| 命格 | 长处（真实机制） | 短处（真实机制） | 关键联动 |
|---|---|---|---|
| 剑骨 | 斗法攻 +18%、暴击 +6%、得剑骨天赋可拔无锋；剑冢/斗法权重高 | 服丹续命 ×0.75；寿元 −2 | 斗法、后山拔剑、事件抉择「以骨试剑」 |
| 药人之体 | 丹道成算 +4%；炸炉/符火伤减半并轻；服丹顺带养伤 | 斗法攻 −12% | 丹道、后山、事件抉择「以血养药」 |
| 天煞孤星 | 独行道行 +15%、独行斗法攻 +22%、独行胜场另得剑意 | 亲疏 ×0.65；同行斗法攻 −15%；走不到「传」 | 斗法、账本「一刀两断」、结局锁传、事件「断这一缘/一人了断」 |
| 福缘深厚（首世推荐） | 渡劫 +6%；起手灵石 +8；斗法落败 35% 化险为夷；机缘权重高 | 账本事件更多；推账多 1 业、多伤 4 亲疏 | 斗法免罚、账本「先帮一把」、结局落款、事件「顺福缘走」 |
| 守财奴 | 灵石进项 +40%；收债/人情/换宝更多；账本「加收利钱」 | 亲疏 ×0.65；道行 −10% | 账本、后山换宝、事件「先算利钱」 |
| 残卷命格 | 起手悟 +2；书/残卷/回声权重高；门后「出」命簿门槛 0.25；账本「翻旧账背面」 | 寿元 −5 | 图鉴/门后结局、账本、事件「翻到残卷背面」 |
| 早慧 | 起手悟 +3；40 岁前道行 +15%；早年/书卷权重高 | 寿元 −6；40 岁后道行 −10% | 早期事件、事件「先说破」 |
| 晚成 | 寿元 +8；40 岁后道行 +20%、渡劫 +5%；晚年权重高 | 起手悟 −1；40 岁前道行 −15% | 晚年事件、事件「再等十年」 |
| 情种 | 亲疏 +40%；无徒弟可由生死之交续「传」 | 独行斗法攻 −12%；心魔/情劫权重高 | 结局「传」、账本「把话说开」、事件「把话说透」 |
| 丹心 | 丹心天赋（丹道 +4%/火候 +6%）；服丹衰减减半 | 斗法攻 −15% | 丹道、服丹、事件「守这一炉火」 |
| 江湖客 | 起手灵石 +10、历练省 1 年；后山自带神识自动点破信物；败退少折 1 年 | 道行 −10%；宗门/大比权重低 | 后山寻物、斗法败退、事件「走野路绕开」 |
| 苦修者 | 静修/闭关道行 +25% | 亲疏 −30%；游历/访友权重低 | 闭关/年度静修、事件「闭死关」 |
| 无字命（传承） | 推账不背业、不计问心（记「散了」）；门后门槛 0.3 | 亲疏 ×0.6；寿元 −4；走不到「传」 | 账本、结局、事件「不写名字」 |
| 承业（传承） | 清账额外道行 +2；账本问心 ×1.5 | 起手背一笔第 28 年到期「前世旧账」；亲疏 ×0.9 | 账本、事件「接下旧账」 |

## 2. 改前 → 改后指标

| 检查 | 改前（`d4deecf` G-10 基线） | 改后（`deliver/G-05`） |
|---|---|---|
| 命格系统 | 0（G-10 注明「命格未出现，留扩展位」） | **14 命格（12 常 + 2 传承）**；开局三选一、首世推荐不强制、刷新/解锁接 K-09 传承点、命簿/图鉴可见 |
| 命格是否只加称号 | — | 不止：改开局属性、事件权重、同卡命运抉择、斗法/丹道/后山/账本/结局 6 条既有系统 |
| `test-fates`（新） | 无 | **87 PASS / 0 FAIL** |
| 图鉴口径 | 旧册 244 / 去重 190；新玩法 6 类 73；全册 317 / 263 | **旧册 244/190、G-10 新玩法 73/317/263 未动**；命格 14 项图鉴末尾单列，页面显示与 G-10 合计 **331 / 277** |
| `node --check`（life/scenes/data_fates/fates/test-fates） | 通过 | **通过（NODE_CHECK_OK）** |
| `validate-content` | ERROR 0 · WARN 2 | **ERROR 0 · WARN 2（无新增 WARN）** |
| `sim-events 40` | 不崩 · 0.80 次/年 · 64.0 次/世 | **不崩 · 0.80 次/年 · 64.0 次/世（未选命格旧行为原样）** |
| `test-codex` | 80 PASS / 0 FAIL | **80 PASS / 0 FAIL** |
| `test-shijing` | 125 PASS / 0 FAIL | **125 PASS / 0 FAIL** |
| `test-alchemy` | 125 PASS / 0 FAIL | **125 PASS / 0 FAIL** |
| `test-duel` | 115 PASS / 0 FAIL | **115 PASS / 0 FAIL** |
| `test-actions` | 75 PASS / 0 FAIL | **75 PASS / 0 FAIL** |
| `test-first-hour` | 88 PASS / 0 FAIL / 1 WARN | **88 PASS / 0 FAIL / 1 WARN（同改前 Ⅲ-7）** |
| `test-ledger` | 222 PASS / 0 FAIL | **222 PASS / 0 FAIL** |
| `test-endings` | 41 PASS / 0 FAIL | **41 PASS / 0 FAIL** |
| `test-save` | 15 PASS / 0 FAIL | **15 PASS / 0 FAIL** |
| `check-chain` | 0 FAIL（exit 0） | **0 FAIL（exit 0）** |
| 实机 pass-2（两世） | — | 同一张事件卡：剑骨多「以骨试剑」、药人多「以血养药」，选项确实不同；剑骨选了 −1 年/剑意 +2 落账；`pageerror 0`；390 无横向溢出 |
| 截图 390 / 1440 | — | 8 张（见 §5） |

## 3. 复跑命令 + 真实输出

```bash
cd <repo>
node --check src/life.js && node --check src/scenes.js && node --check src/data_fates.js && node --check src/fates.js && node --check scripts/test-fates.mjs
node scripts/validate-content.mjs
node scripts/test-fates.mjs
node scripts/sim-events.mjs 40
node scripts/test-codex.mjs
node scripts/test-shijing.mjs
node scripts/test-alchemy.mjs
node scripts/test-duel.mjs
node scripts/test-actions.mjs
node scripts/test-first-hour.mjs
node scripts/test-ledger.mjs
node scripts/test-endings.mjs
node scripts/test-save.mjs
node scripts/check-chain.mjs
```

关键真实输出：

```text
$ node --check ...
NODE_CHECK_OK

$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/test-fates.mjs
PASS Ⅰ-1 命格数 ≥12（14 个） · got=14 · jiangu/yaoren/tiansha/fuyuan/shoucai/canjuan/zaohui/wancheng/qingzhong/danxin/jianghu/kuxiu/wuzi/chengye
PASS Ⅰ-3 每个命格都有一优一缺（标题与文案不为空且不同）
PASS Ⅱ-1 老档没有命格字段 → fateCard=null，不追认 · null
PASS Ⅱ-4 无命格：亲疏 / 灵石 / 道行与原版一致 · 6/10/10
PASS Ⅲ-1 第一世摇三张，含推荐「福缘深厚」且不重复 · fuyuan/jianghu/tiansha
PASS Ⅲ-6 有传承点：刷新扣 1 点并重出三张 · yaoren/zaohui/wancheng bank=0
PASS Ⅲ-7 用 1 点传承点解锁传承命格 · bank=0
PASS Ⅳ-1 剑骨：寿元 -2、剑意 +2、得 jiangu 天赋
PASS Ⅳ-4 天煞孤星：+6 亲疏只到 +4（六五折） · 4
PASS Ⅳ-6 守财奴：起手 12 灵石、进项 +40% · 26/14
PASS Ⅳ-8 早慧：早段道行 +15%、晚段 -10% · 12/9
PASS Ⅳ-9 晚成：寿元 +8、早段 -15%、晚段 +20% · 9/12
PASS Ⅳ-13 苦修者：闭关/静修 +25%、亲疏 -30%
PASS Ⅴ-2 同种子 200 次加权抽卡：剑骨偏剑（>120）、药人偏药（<80） · 剑骨=175 药人=28
PASS Ⅴ-3 同一张卡：剑骨/药人/守财奴多出三条不同的命格抉择 · 以骨试剑（−1 年 · 剑意 +2） | 以血养药（−1 年 · 药 +2 · 养好一处旧伤） | 先算利钱（灵石 +8 · 亲疏 −2）
PASS Ⅵ-1 剑骨：斗法攻击 +18%、暴击 +6%、duel 带命格标识 · atk 10→13
PASS Ⅵ-2 天煞孤星：独行攻击高于原版、带同行者低于原版 · 12 / 9 vs 10
PASS Ⅵ-4 福缘深厚：斗法落败 35% 化险为夷（免罚则 / 免伤） · 福缘化险
PASS Ⅵ-5 江湖客：败退少折 1 年（3→2） · 19 vs 18
PASS Ⅶ-1 丹心/药人之体：丹道成算高于原版（+4%） · 0.900→0.940
PASS Ⅶ-2 药人之体：炸炉烫伤年数 -1、惩罚更轻 · 0.14→0.08
PASS Ⅶ-3 丹心服丹衰减减半（三颗续命更多）、剑骨丹药难化（更少） · base=25 danxin=28 jiangu=19
PASS Ⅷ-1 江湖客：入山自带「神识」自动点破一件信物 · grove
PASS Ⅷ-2 剑骨：后山可拔「无锋」；无命格不可
PASS Ⅷ-3 守财奴：三信物换宝灵石更多 · 28→59
PASS Ⅸ-1 守财奴：账本多「加收利钱」动作，普通收债灵石 ×1.5 · base=2 sc=16 · 加收利钱（灵石 +6 · 亲疏 −4）
PASS Ⅸ-8 无字命：推掉账记作「散了」，不增业、不计问心 · 推掉了。命里无名，这一笔没留下痕迹。
PASS Ⅹ-2 天煞孤星 / 无字命：走不到「传」
PASS Ⅹ-3 情种：没有徒弟，生死之交接续「传」 · 你死在腊月。沈三把你留下的东西收在一处，没让旁人碰。
PASS Ⅺ-3 applyLineage 把传承点/旧命格/解锁带进下一世 · bank=4 seen=jiangu/wuzi
PASS Ⅻ-1 14 个命格各开一世（60 岁）均无异常、数值有限、有事件 · jiangu(38卡/60岁) yaoren(35卡/60岁) ... chengye(44卡/60岁)
===== 87 PASS / 0 FAIL =====
命格验收通过。

$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 ...（40 个 64）
事件种类 108，最多：o_pick×480 goal_pick×480 ch1_coal×40 ch2_rub×40 ch3_boy×40 lg_lend_open×40

$ node scripts/test-codex.mjs
===== 80 PASS / 0 FAIL =====
$ node scripts/test-shijing.mjs
===== 125 PASS / 0 FAIL =====
$ node scripts/test-alchemy.mjs
===== 125 PASS / 0 FAIL =====
$ node scripts/test-duel.mjs
===== 115 PASS / 0 FAIL =====
$ node scripts/test-actions.mjs
===== 75 PASS / 0 FAIL =====
$ node scripts/test-first-hour.mjs
PASS 88 · FAIL 0 · WARN 1
WARN 项：Ⅲ-7 陈执事记忆点在自然排期里不可靠
$ node scripts/test-ledger.mjs
===== 222 PASS / 0 FAIL =====
$ node scripts/test-endings.mjs
===== 41 PASS / 0 FAIL =====
$ node scripts/test-save.mjs
===== 15 PASS / 0 FAIL =====
$ node scripts/check-chain.mjs
exit 0
OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）
```

### 浏览器实机（Python Playwright + 内存静态服务映射 root/src，未入库；clone 缺 assets 有 404，`pageerror 0`）

两世各开一局（第一世剑骨 / 第二世药人之体，1440；另开 390 宽复验）：

```text
使用同一张事件卡（丹炉边一把旧剑与一页账本 / 药圃旁记着旧账）：
剑骨选项  ["先把剑拿起来","先把账翻一遍","以骨试剑（−1 年 · 剑意 +2）"]
药人选项  ["先把剑拿起来","先把账翻一遍","以血养药（−1 年 · 药 +2 · 养好一处旧伤）"]
剑骨选命格项后：{"year":17,"swordIntent":4,"acts":{"choice":1},
  "res":"已录 · 十七岁　你顺着骨头里那声剑鸣抬手。招式是生来的，接得比想的稳。"}
overlay 推荐徽章 True；命格面板含剑骨 True；图鉴含「命格 · 十四项单列」True
390 宽：命格浮层 sw=390=iw、wrap 372=clientW=372；命格面板 panelW=374、scrollW=372=clientW=372；
        事件卡 sw=390=iw，三项选项完整可读
pageerrors []
```

## 4. pass-2 改了什么 / 还差什么

### pass-2 改了什么

1. **亲疏倍率下限 bug**：`favorMul` 原先钳在 `[1,2]`，导致天煞孤星 0.65 / 苦修者 0.7 / 无字命 0.6 的「短处」实际被抹平成 1，等于只拿好处；pass-2 改成 `[0.2,2]` 并重跑「+6 亲疏只到 +4」等断言。
2. **事件抉择的落点**：带 `npc` 的卡直接改点名人；没有人名的社交卡原来命格选项会空转（亲疏没变化）。pass-2 改为落在「眼下最亲近的人 / 本世同行者」，并在 `test-fates` 验证同一张卡剑骨/药人/守财奴三条选项及后果互不相同。
3. **苦修者抉择不出现**：`cardTags` 原先没有识别「闭关 / 静修 / 洞府 / 打坐」的标签，苦修者选项在洞府类事件上永远不注入；pass-2 补 `seclude` 正则在 14 命格逐个应用测试中通过。
4. **事件标签过宽**：`social` 原先含单字「人/友」、`lore` 含单字「经/书/字」，几乎每张卡都会被标成社交/书卷，命格选项会泛滥且抢戏；pass-2 收窄成词（同门/师父/徒弟/夜话…；藏经/残卷/抄本/卷轴…），并在实机里确认同一事件卡只注入该命格那一条。
5. **链账保护**：守财奴「加收利钱」与天煞「一刀两断」都会结算链账，原实现可绕过「回响未露面不能提前了结」的链锁；pass-2 把 `ledgerChainLocked` 传给命格动作，链未露面时这两个动作不出现/被拦，避免吞掉三幕因果线。
6. **斗法/丹道/后山/账本/结局不是纯百分比**：pass-2 把命格都补成至少一条结构性差异——剑骨拔无锋、药人减火伤/服丹养伤、丹心衰减减半、江湖客后山自带神识+败退少折年、守财亏/残卷/福缘/情种/天煞各有账本专属动作、天煞/无字锁「传」、情种由生死之交续「传」、残卷/无字降门后命簿门槛；实机确认「同一张卡在不同命格下要做不同选择」。
7. **截图可读性**：首版事件卡截图拍在入场动画 0.2s 时选项还没浮出来，pass-2 等动画/提示退场后重拍 1440/390 共 8 张；同时去掉命格选项上重复的「命格 · XX」chip。

### 还差什么（残留待拍板）

1. **G-05 与 I-05 的合并口径**：派单 §4 写「G-05 并入 I-05（命格/悟道/传承一张卡）」，本卡按 G-05 卡面只交付命格；`悟道 / 道纹 12` 未做（I-05 范围），如仍需，由 I-05 单独排期或 lead 拍板并入。
2. **图鉴/成就归属**：为守 G-05 文件清单未改 `codex.js` / `achievements.js`。命格 14 项目前由 `scenes.js` 在图鉴页末尾单列，`codex.totals()` 仍是旧册 244/190 + G-10 新玩法 73（317/263）；页面显示含命格 331/277。若 lead 要统一进 `codex.GAMEPLAY_CATS` 并补「命格收集」成就，需要放行改这两个文件（会影响 `test-codex` 期望的 317/263 断言，需要同卡更新）。
3. **后山页内展示**：命格对后山的联动（神识/拔无锋/换宝/减火伤）已生效，但 `shijing.html` / `shijing.js` 不在 G-05 文件清单，后山页内没有「命格 · XX」HUD；如需要，在后续热文件卡里补一行只读展示。
4. **老档体验**：旧档中途读入不自动弹三选一（默认无命格 = 原版数值），但可在「命簿 → 命格」里补选；是否要让所有旧档首次打开时也弹一次，属于体验取舍，待 lead 定。
5. **数值平衡**：守财奴换宝灵石为 ×1.5（且灵石进项 ×1.4 叠加，实测 28→59），偏强；福缘/情种/天煞在长局模拟中尚未跑 3000 世分布（F-12 收口会统一跑）；当前 `test-fates` 已跑 14 命格各 60 岁无异常，后续可在 F-12 统一调平。
6. **命格文本**：14 个命格文案与结局落款为 G-05 新写，未进字数口径（既有 261,185 字未动）；若纳入「新玩法文本单列」需与 S-20/内容口径统一。
7. **Clone 素材缺失**：截图里头像/场景图为 clone 缺 `assets` 的占位（404），不是本卡引入；实机 `pageerror 0`。

## 5. 截图

`docs/review/G-05/`：

- `01-fate-pick-1440.png` — 1440 开局命格三选一（首世推荐「福缘深厚」，可换三张/先不选）
- `02-fate-panel-1440.png` — 1440 命格页（当前命格 + 14 命格名录 + 传承点）
- `03-fate-codex-1440.png` — 1440 图鉴页末尾命格单列
- `04-event-choice-jiangu-1440.png` — 1440 同一事件卡 · 剑骨命格抉择「以骨试剑」
- `05-event-choice-yaoren-1440.png` — 1440 同一事件卡 · 药人之体命格抉择「以血养药」
- `06-fate-pick-390.png` — 390 开局命格三选一
- `07-fate-panel-390.png` — 390 命格页
- `08-event-choice-390.png` — 390 事件卡命格抉择

## 6. 交付回执

- 分支 / 提交：`deliver/G-05`（父 `d4deecf` G-10；含 G-01→G-02→G-03→G-04→G-10→G-05；精确提交号以 bundle `list-heads` 为准）
- 共享盘产物：`/trae/shared/agv2_5dbbfa59293aa09707061bb1278d46233fc4af9b/G-05/`
  - `G-05.bundle`（六个引用：`deliver/G-01` `92916fb` / `G-02` `e419577` / `G-03` `5a0cb78` / `G-04` `851e339` / `G-10` `d4deecf` / `G-05`（本分支 HEAD））
  - `G-05.patch`（含二进制截图）、`SHA256SUMS.txt`
- 推送：按任务 token 推 `deliver/G-05` 返回 **403 Permission denied to Hangee-AI/xiuxian-assist.git**；按要求**停手、未重试、未推 main、未 push -f、未写 token 到任何文件/.git/config**，保留本地提交与共享盘产物待 lead 处理。
