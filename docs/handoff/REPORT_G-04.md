# REPORT_G-04 · 后山秘境 · 寻物试炼

> **碰热文件：`src/life.js`、`src/scenes.js`、`scenes.html`**（本卡唯一持有这三张热文件；未动 `src/main.js`、`index.html`、`src/pano.js`、`src/data_ledger*.js`、`src/data_actions.js`、`src/data_recipes.js`、`src/data_duel.js`）
>
> **基线 / 依赖**：本分支 `deliver/G-04` 的父提交 = `g03/deliver/G-03` = **`5a0cb78`**（已含 `deliver/G-01` = **`92916fb`**、`deliver/G-02` = **`e419577`**）。
> **lead 合入顺序**：G-01 **`92916fb`** → G-02 **`e419577`** → G-03 **`5a0cb78`** → G-04。
> 交付分支：`deliver/G-04`（未推 main、未 push -f）；bundle / patch / sha256 见共享盘 `G-04/`。

## 1. 改了什么

| 文件 | 改动 |
|---|---|
| 新 `src/shijing/explore_data.js` | 寻物数据层：五景（山坳 + 雾林 / 心渊 / 烬灯 / 深处）、四件信物（听雾铃 / 铁索扣 / 长明灯花 / 无字碑拓）、**20 个观景点各一句线索**、三柄剑与拔剑成算、四景入景小意外（25%）、三信物「后山宝匣」、规则常量（气力 10 / 入山 1 年 / 伤重阈值 2 / 灯 3 盏 / 采药 2 次等）。纯数据，不 import 任何模块。 |
| 新 `src/shijing/explore.js` | 纯状态机（不碰 DOM / localStorage；`rng` 可注入）：`createRun / view / choicesFor / choose / resolveBattle / settle / exploreStatus / tokenOdds / swordOdds`。山坳选四路、循光观景得线索、取信物、采药、解石阵、剑冢拾剑/试剑、心魔试炼（接 G-02 卡牌斗法）、烬灯点灯（3 盏）、古松休整（寿元 +1 换气力 +2，每趟一次）、气力/伤重被迫退出；出山统一结算回主账本。 |
| `src/life.js` | ① `newLife/ensure` 新增 `life.shijing` 本世账（runs / cleared / tokens / lamps / demons / swords / arrays / extras / best / lastAt / history / **run（进行中的一趟）**），老档补白纸、坏值收回合法值、进行中的坏趟置空；② 新 `exchangeShijingTreasure(state, rng)`：3 件信物换「后山宝匣」（灵石 28 · 道行 12 · 悟 2 · 药 2 · 有名字的丹/符一件，池：洗髓丹/破障丹/镇魂符/固元丹）；③ 新 `shijingSummary(state)` 给主游戏秘境面板只读。 |
| `src/shijing.js` | 后山页面接入寻物：顶栏「入山寻物」按钮 + HUD 进度；面板（入山说明 / 选路 / 行动 / 日志 / 出山结算 / 换宝）；心魔与剑灵就地斗法浮层（复用 `life.startDuel / duelStep / duelSettleCard`，护身符/符丹照常消耗，斗法计入 `life.duel` 与 `life.battle`）；每次行动 `persistSave()` 写回 `lingxu.save.v1`，中途关页/刷新可续；观景点仍可点、观景笺与观景录保留；`window.__shijing.explore` 调试口。 |
| `shijing.html` | 新增寻物面板与后山斗法浮层样式（纸笺暗金风格、桌面 2 列 / 390 两列卡一屏放下六项、`prefers-reduced-motion` 沿用、无横向溢出）；顶栏加入「入山寻物」；旧观景笺 / 观景录 / 开场 / 降级原样保留。 |
| `src/scenes.js` | 2D 秘境面板新增：后山寻物近况行（入山次数 / 三信物齐 / 信物 x/3 / 长明灯 / 心魔破 / 拾剑 / 进行中提示）、「入后山秘境 · 寻物试炼」入口按钮（跳 `./shijing.html?from=realm`）、信物 ≥3 时的「三信物换宝（后山宝匣）」按钮（调 `life.exchangeShijingTreasure` 并重绘）；原有推门 / 心渊 / 剑狱 / 风回原 / 守灵斗法保留。 |
| `scenes.html` | 「更多」抽屉按钮文案改为「后山秘境 · 寻物」（入口原已存在，补明玩法）。 |
| 新 `scripts/test-shijing.mjs` | Node 状态机与联动验收：**125 PASS / 0 FAIL**。覆盖数据、路线数、观景线索、产出/上限、心魔/剑灵斗法、失败代价、老档兼容、换宝、炼丹/斗法/道行/渡劫/旧伤联动、存档往返、5 种子整局与可复现。 |
| `docs/review/G-04/*.png` | 实机截图 9 张：1440 5 张（intro / 深处选择 / 出山结算 / 心魔斗法 / 斗法结算）+ 390 4 张（选择 / 出山结算 / 换宝 / 读档后 intro）。 |

### 玩法口径（一局 3–5 分钟）

- **入山**：从山坳出发，气力 10（体魄 +1）；入四路各耗 1，观景 1，取信物 1，采药 1，点灯 1，解阵 1，剑冢拾剑 2；转回山坳/出山不耗气力。
- **今日风顺**：每趟随机一条顺风路（成算 +20%），山坳观景会把风顺指出来。
- **线索**：每景一处线索让该景信物成算 +35~40%、剑冢成算 +5%；把一景 4 处观景点全部看全，**下一趟自带该景线索**（观景录变成探索优势）。山坳观景另给「先守一息」：心魔开场护体 +12、势 +12。
- **四路**：
  - 雾林：观景得线索 → 寻听雾铃（线索 95% / 无线索 55~80%）；可采药 2 次（有线索无兽袭）；信物附赠 1 药。
  - 心渊：下潭触发 G-02 **心魔斗法**（胜：信物 + 悟 + 剑意 + 道行）；有符/镇魂符/镇心阵/回环阵可「镇心」免斗法；无锋直入；焚心斩魔折寿 2 年；负落「心魔留下的痕」并本趟不可再试。
  - 烬灯：点的每一盏给道行，**3 盏齐得长明灯花** + 悟 + 引雷 +3%；无线索时 12% 灯油爆手。
  - 深处：解九宫石阵（悟 + 灵石 3–6，20% 旧物）；拓无字碑；剑冢拾剑（断水/焚心/无锋，灵根相合 95% / 不合 75% / 无锋需剑骨；失手落「拔剑震伤」且本趟不可再试）；已有剑可「剑冢试剑」打剑灵。
- **失败代价**：气力耗尽/伤重（2 处伤）被迫出山，各多折 1 年；**伤重会掉一枚信物**；气血结算保底留 1，不把玩家打成负血。全程不重置进度、不清空这一世。
- **带出**：灵石 / 药 / 悟 / 道行（名声）/ 剑意 / 剑 / 信物（进 `bag.tally`）/ 长明灯引雷 / 有名字旧物；3 件信物可在出山页或主账本秘境面板换「后山宝匣」。
- **联动**：药可直接进 G-03 炼丹房开炉；剑写入 `bag.sword` 且主游戏剑冢/剑意/斗法认得；剑意直接抬高 G-02 斗法攻击（10 剑意 → atk +4.5）；信物折道行与渡劫成功率；旧伤拖慢主账本闭关/渡劫；斗法计入 `life.duel`。

## 2. 改前 → 改后指标

| 检查 | 改前（`5a0cb78`） | 改后（`deliver/G-04`） |
|---|---|---|
| `node --check`（life / scenes / shijing / explore / explore_data / test-shijing） | 通过 | **通过** |
| `validate-content` | ERROR 0 · WARN 2 | **ERROR 0 · WARN 2**（无新增 WARN） |
| 数字口径 | 事件 637 / 心事 265 / 人物 44 / 开篇 42 + 回响 46 / 图鉴 244 去重 190 / 正文 261,185 字 | **完全未动内容池，同左**；新增玩法数据单列：`explore_data.js` 1,500 中文字 + `explore.js` 状态机文案（不计入 261,185） |
| `test-ledger` | 222 PASS / 0 FAIL | **222 PASS / 0 FAIL** |
| `check-chain` | 0 FAIL（exit 0） | **0 FAIL（exit 0）** |
| `test-first-hour` | 88 PASS · 0 FAIL · 1 WARN（Ⅲ-7 既有） | **88 PASS · 0 FAIL · 1 WARN（同改前）** |
| `test-actions` | 75 PASS / 0 FAIL | **75 PASS / 0 FAIL** |
| `test-endings` | 41 PASS / 0 FAIL | **41 PASS / 0 FAIL** |
| `test-save` | 15 PASS / 0 FAIL | **15 PASS / 0 FAIL** |
| `test-duel` | 115 PASS / 0 FAIL | **115 PASS / 0 FAIL** |
| `test-alchemy` | 125 PASS / 0 FAIL | **125 PASS / 0 FAIL** |
| `sim-events 40` | 不崩 · 0.80 次/年 · 64.0 次/世 | **不崩 · 0.80 次/年 · 64.0 次/世** |
| `test-shijing` | 无（新卡） | **125 PASS / 0 FAIL** |
| 后山五景 | 20 观景点纯观景；无信物/气力/结算 | **五景四路 + 4 信物 + 20 条线索 + 心魔斗法 + 剑冢拾剑 + 烬灯点灯 + 出山结算 + 中途存档续行** |
| 首世寻物模拟 | 无 | **5 种子均整局跑通，3/3/3/3/3 信物 · 16 步 · 寿元 2 年 · 道行 +12，无 NaN** |
| 390 实机 | — | 390 六项选择两列一屏放下、`scrollWidth=390=innerWidth`、无覆盖无横向溢出；结算/换宝/读档后统计均正常；`pageerror 0` |

## 3. 复跑命令（真实输出）

```bash
cd <repo>
node --check src/life.js && node --check src/scenes.js && node --check src/shijing.js && node --check src/shijing/explore.js && node --check src/shijing/explore_data.js && node --check scripts/test-shijing.mjs
node scripts/validate-content.mjs
node scripts/test-shijing.mjs
node scripts/test-ledger.mjs
node scripts/check-chain.mjs
node scripts/sim-events.mjs 40
node scripts/test-actions.mjs
node scripts/test-first-hour.mjs
node scripts/test-alchemy.mjs
node scripts/test-duel.mjs
node scripts/test-endings.mjs
node scripts/test-save.mjs
```

关键真实输出：

```text
$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/test-shijing.mjs
PASS Ⅰ-1 五景 · got=["back","abyss","grove","burn","deep"]
PASS Ⅰ-2 20 观景点 · got=20
PASS Ⅰ-4 山坳可走四路 · got=["grove","abyss","burn","deep"]
PASS Ⅰ-7 气力上限 / 入山寿元 / 信物门槛 · got=[10,1,3]
PASS Ⅴ-1 下潭触发心魔斗法
PASS Ⅴ-3 心魔胜回填信物与剑意 · 心魔散了。铁索扣从潭底浮上来，落在你掌心。 / 得信物「铁索扣」，悟 +1，剑意 +1，道行 +4。
PASS Ⅴ-12 心渊线索给斗法开场护体 · {"shield":12,"momentum":12}
PASS Ⅴ-18 后山剑意直接抬高斗法攻击 · 10 -> 14.5
PASS Ⅵ-2 力竭多折 1 年（入山 1 + 力竭 1） · got=["stamina",2,2]
PASS Ⅵ-5 伤重掉一枚信物并多折 1 年 · lost=听雾铃 years=2
PASS Ⅶ-5 3 信物换宝成功 · {"ok":true,"box":"后山宝匣","lingshi":28,"merit":12,"wu":2,"herb":2,"namedId":"p_xisui","namedName":"洗髓丹","tallyLeft":2}
PASS Ⅶ-9 后山采的药能直接进炼丹房开炉 · herb=5 can=true
PASS Ⅷ seed 901 整局可跑完 · 信物 3 · 步 16 · 年 2 · 道行 +12 · 灵石 +4 · fail=无
PASS Ⅷ seed 1777 整局可跑完 · 信物 3 · 步 16 · 年 2 · 道行 +12 · 灵石 +2 · fail=无
PASS Ⅷ seed 4093 整局可跑完 · 信物 3 · 步 16 · 年 2 · 道行 +12 · 灵石 +4 · fail=无
PASS Ⅷ seed 8017 整局可跑完 · 信物 3 · 步 16 · 年 2 · 道行 +12 · 灵石 +0 · fail=无
PASS Ⅷ seed 12011 整局可跑完 · 信物 3 · 步 16 · 年 2 · 道行 +12 · 灵石 +2 · fail=无
===== 125 PASS / 0 FAIL =====

$ node scripts/test-ledger.mjs
===== 222 PASS / 0 FAIL =====

$ node scripts/check-chain.mjs
（exit 0）OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）

$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
事件种类 109，最多：o_pick×480 goal_pick×480 ch1_coal×40 ch2_rub×40 ch3_boy×40 lg_lend_open×40

$ node scripts/test-actions.mjs
===== 75 PASS / 0 FAIL =====

$ node scripts/test-first-hour.mjs
PASS 88 · FAIL 0 · WARN 1（Ⅲ-7 陈执事记忆点在自然排期里不可靠；与改前一致）

$ node scripts/test-alchemy.mjs
===== 125 PASS / 0 FAIL =====

$ node scripts/test-duel.mjs
===== 115 PASS / 0 FAIL =====

$ node scripts/test-endings.mjs
===== 41 PASS / 0 FAIL =====

$ node scripts/test-save.mjs
===== 15 PASS / 0 FAIL =====
```

### 浏览器实机（一次性 Python Playwright + esbuild 临时 bundle，未入库；clone 缺字体/图片仅 404，`pageerror 0`）

```text
desktop-1440  入山说明 → 进雾林观景(线索) → 听雾铃 → 回山坳歇一口气(寿元+1/气力+2) → 烬灯点 3 盏 → 深处观景 → 拓无字碑 → 出山
  SETTLE  {"years":2,"tokens":["听雾铃","长明灯花","无字碑拓"],"lingshi":4,"merit":12,"wu":4,"swordIntent":1,"lamps":3,"herbs":1}
  EXCHANGE "后山宝匣　灵石 +28 · 道行 +12 · 悟 +2 · 药 +2 · 破障丹 ×1　（余信物 0 件）"
  layout {"sw":1440,"iw":1440,"overflowX":false}
duel-1440   心渊观景(线索) → 下潭 · 心魔斗法：5 回合胜 → "心魔散了。铁索扣从潭底浮上来，落在你掌心。"
  心魔开场 {"shield":12,"momentum":12}；life.duel {"runs":1,"wins":1,"lastFoe":"心魔"}
sword-1440  深处 3 剑 → 拔焚心(95%) → "你顺着石纹一拔到底。「焚心」出石时没有声音" → bag.sword=fenxin
mobile-390  六项选择一屏放下（2 列 3 行，bottom=582，panel bottom=759），sw=390=iw，无溢出
  SETTLE/EXCHANGE/读档："入山 1 次 · 信物累计 3 · 身上 0/3 · 长明灯 3 · 观景录 2/20"，hud 道行 59 · 年 24
resume      进行中趟写回后换上下文重开：scene/stamina/tokens/clues/step 完全一致（back,3,[grove,burn],[grove,deep],13）
main-entry  「更多」抽屉可见「后山秘境 · 寻物」；秘境面板有近况行 + 两按钮；
            点「三信物换宝」→ tally 3→0、items {p_pozhang:1}、toast "后山宝匣 · 灵石 +28 · 道行 +12 · 破障丹 ×1"；
            点「入后山秘境 · 寻物试炼」→ URL /shijing.html?from=realm#back；pageerror 0
```

截图：`docs/review/G-04/01-explore-intro-1440.png`、`02-explore-choices-1440.png`、`03-explore-settlement-1440.png`、`04-explore-duel-1440.png`、`05-explore-duel-result-1440.png`、`06-explore-choices-390.png`、`07-explore-settlement-390.png`、`08-explore-exchange-390.png`、`09-explore-intro-persisted-390.png`。

## 4. pass-2 改了什么 / 还差什么

### pass-2 改了什么

1. **让「走流程没惊喜」变成有变数**：加 25% 入景小意外（四景各 3–4 条，喜/惊都有：拾药、旧钱、悟、剑意、或气血 -3）；加每趟随机「今日风顺」（成算 +20%，山坳观景才指出来）；烬灯第 1/2/3 盏各有递进反馈；线索让信物成算从 55/60% 抬到 90/95%，把「观景录」变成实打实的探索优势（看全一景下趟自带线索）。
2. **让「拿到的东西没用」变成有去处**：实测把药带进 G-03 炼丹房直接可开炉（`r_liaoshang` canCraft=true）；剑写回 `bag.sword` 并驱动主游戏剑冢规则与 G-02 剑意；剑意抬高斗法 atk（10 剑意 +4.5）；信物折道行/渡劫且三件可换宝；长明灯三盏给引雷 +3%；深处阵眼偶尔带出有名字丹/符；落伤进 `life.wounds` 真拖闭关/渡劫。
3. **真打 G-02 斗法**：心魔 / 剑灵都用 `life.startDuel → duelStep → duelSettleCard` 在页内打完（含符/丹消耗、5 回合、胜负记录、护体/势/动向/胜率）；心渊线索给开场护体 12 + 势 12；有符/镇魂符/镇心阵/回环阵可镇心免战；无锋/焚心按旧剑规则各走一条路。斗法用 embedded 收场记统计与消耗，探索奖励在 `resolveBattle` 统一落账，避免双算。
4. **390 与可读性**：首版 390 六项选择被日志压住最后一项；改成 `.ex-body` flex 收缩 + 390 选择两列 3 行，实测六项全在屏内（bottom 582 < panel 759）、`scrollWidth=390` 无横向溢出；状态栏气力点/四信物/灯/线索一屏看清；结算逐项列出「寿元/信物/灵石/药/悟/道行/剑意/引雷/观景所得/灯」；390 结算/换宝/读档后 intro 截图齐。
5. **存档与恢复**：每步行动写回 `lingxu.save.v1`（含进行中的 run 与待了结斗法）；实测进行中趟写回后换上下文重开，scene/stamina/tokens/clues/step 完全一致；结算后清空 run、统计/观景录/物品保留；老档 `ensure` 补 `life.shijing` 白纸并修复坏值（`lamps 99 → 3`、坏 run → null），旧年份/观景录不动。
6. **首版修正**：补了山坳初始缺的「循光观景（指路）」选项；结算补列「观景所得」（观景奖励是实时入账，不重复发）；斗法待了结时关面板不再自动弹出；换宝后按钮改「已换宝」；气力耗尽/伤重退出各多折 1 年且伤重掉一枚信物（不是空手走人）；修掉初始 `toast` 拼写与 390 溢出。
7. **数值实测**：标准 3 信物路线 16 步、寿元 2 年（入山 1 + 歇脚 1）、气力余 2；5 种子全部 3 信物、无 NaN；失败路径（力竭/伤重/拔剑失手/心魔负/石阵反噬）逐项有测试。

### 还差什么 / 待拍板

1. **`shijing.css` 不存在**：卡面列了 `shijing.css`，原仓库没有这个文件（样式都在 `shijing.html` 内联）。本卡把新面板样式继续写进 `shijing.html`，未新增构建产物/CSS 链接，避免 `build-shijing.mjs`（不在本卡文件清单）要额外复制；若 lead 要独立 css 文件，需同时改构建脚本。
2. **观景录/成就**：原有 20 观景点、观景录、旧观景笺全部保留，obs 仍写 `life.obs`；但 `achievements.js` 本来就不在 `shijing.html` 里跑，新增的寻物统计（runs/lamps/心魔/拾剑）还没接成就条目，建议交 G-10 统一收口。
3. **入口收束**：主游戏「更多 → 后山秘境 · 寻物」、2D 秘境面板「入后山秘境 · 寻物试炼」都已可进；但 G-01 年度行动「探秘境 → 探后山秘境」仍打开 2D 秘境面板（`data_actions.js` 不在 G-04 文件范围），由面板里的新按钮跳 3D 寻物；是否把年度行动加一个直入后山寻物的选项，交 G-12 / lead 定。
4. **换宝宝匣池**：固定 4 件有名丹/符（洗髓丹/破障丹/镇魂符/固元丹）+ 灵石/道行/悟/药；未扩到 G-03 新 16 产物，避免改 `data_items.js`；可后续在 G-10/平衡卡扩。
5. **数值平衡**：首版数值只经 Node 125 用例 + 3 场景浏览器实机（标准 3 信物/心魔/拾剑/换宝/读档）；气力 10、入山 1 年、歇脚 1 年是否与 G-06 首世 60–90 分钟节奏合拍，需 A-26/F-12 用 3000 世口径复核（本卡未改 `YEAR_FLOW` 与事件排期）。
6. **斗法收场模式**：心魔/剑灵在寻物里用 `embedded: true` 记战绩与消耗、奖励由寻物结算发；没有走 `DUEL_OPPONENTS` 里心魔/剑灵的通用 reward/penalty（否则会双发）。若 lead 希望秘境斗法也按通用罚则（如 fixed `penalty.years`），需统一口径后再改。
7. **观景/材料素材**：截图在 headless 软件 WebGL 下拍摄，clone 缺字体/图片有 404（不影响功能，`pageerror 0`）；因软件 WebGL 阻塞 CSS 进场动画，截图前测试脚本执行 `document.getAnimations().finish()`，真实 GPU 正常。字号/对比度可交 H-02/H-07。

## 5. 改动文件清单

- 新：`src/shijing/explore_data.js`、`src/shijing/explore.js`、`scripts/test-shijing.mjs`
- 改：`src/life.js`、`src/scenes.js`、`scenes.html`、`shijing.html`、`src/shijing.js`
- 报告/截图：`docs/handoff/REPORT_G-04.md`、`docs/review/G-04/*.png`（9 张）

交付提交：`deliver/G-04`（父 `5a0cb78`；祖先含 `92916fb`、`e419577`、`5a0cb78`），bundle 引用含 `deliver/G-01`、`deliver/G-02`、`deliver/G-03`、`deliver/G-04`。
