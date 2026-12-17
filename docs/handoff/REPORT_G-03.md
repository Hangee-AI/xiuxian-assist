# REPORT_G-03 · 丹道 · 制符/炼器小玩法

> **碰热文件：`src/life.js`、`src/scenes.js`、`scenes.html`**（G-03 唯一持有这三张热文件的卡；未改 `src/main.js`、`index.html`、`src/pano.js`、`src/data_ledger*.js`、`src/data_actions.js`、`src/data_items.js`、`src/craft.js`、`src/duel_cards.js`、`src/data_shop.js`）
>
> **基线 / 依赖**：本分支 `deliver/G-03` 的父提交 = `g02/deliver/G-02` = **`e419577`**（已含 `deliver/G-01` = **`92916fb`**；不是 `origin/main` `4f134a1`，因为 G 轨尚未合入）。
> **lead 合入顺序**：G-01 **`92916fb`** → G-02 **`e419577`** → G-03。
> 交付：`deliver/G-03`（未推 main、未 push -f）；bundle / patch / sha256 见共享盘 `G-03/`。

## 1. 改了什么

| 文件 | 改动 |
|---|---|
| 新 `src/data_recipes.js` | 丹道/制符数据层：**16 张方子**（丹道 9 + 制符 7）、**16 种产物**（9 丹 + 7 符，含卡面点名的疗伤丹/聚灵丹/渡劫丹/护身符/剑意符/换灵石符）、**火候四档**（文火/武火/猛火/三煨，写明成丹率修正/品质修正/额外耗时/失败退料/炸炉伤/折寿/多出一件概率）、**新增 7 件产物定义**与每世 **16 炉**上限。材料只用现有资源键：`herb/blood/hide/bone/pill` + 三途材料 `m_*`。 |
| 新 `src/alchemy.js` | 纯状态机（不碰 DOM）：`ensureAlchemy`（老档/坏值兜底）、`successParts`（成算拆项：方子 + 火候 + 熟手 + 师承 + 灵根/天赋 − 业力，5%–95% 钳制）、`qualityFor`（品质四档，同方成 5 次手熟再抬一档）、`canCraft`（缺料/满 16 炉拦截，不扣料不耗年）、`craft`（投料→耗时→掷成败→产出/失败退料、炸炉伤、折寿）、`gather`（丹房/符山取材闭环）、`ownedProducts`、`useItem`（统一走 items.use 并补疗伤/剑意特殊效果）。载入时把 7 件新产物注册进 `items.BY_ID / ALL_ITEMS`，于是储物袋、百宝阁、渡劫、斗法、送礼都按同一份物品表认它们。 |
| 新 `scripts/test-alchemy.mjs` | Node 验收：**125 PASS / 0 FAIL**（数据、成功、失败代价、成算/品质、上限/缺料/取材、用途联动、首世 5 种子模拟）。 |
| `src/life.js` | ① `newLife/ensure` 增加 `life.alchemy` 账并对老档/坏值兜底；② `eatPill` 识别新丹（`pillTierOf` 补 4 件）并按这枚丹的 `itemQ` 成色结算；疗伤丹回伤、剑意丹涨剑意、聚灵丹涨悟；③ 斗法：`duelProfile` 计入有名字符，`consumeDuelResource` 同层扣有名字符，护身符挡一次败阵伤，剑意符/剑意丹收场余 1 剑意；④ 账本「以物抵」扩展到炼好的丹/符（无药无符无丹时保留旧提示原文）；⑤ `giveGift` 支持有名字丹符，按丹/符粗类命中人物喜好；⑥ `nextStep` 文案改为「选一张方子，投料，看火候」，余寿提示改用 `pillStock`。 |
| `src/scenes.js` | 炼丹房面板重做为两条线同屏两个页签（丹道·炼丹 / 制符·画符）：选方卡（成算/材料 have-need/耗时/缺料去路）→ 四档火候卡（成算%、品质、产出、耗时、失败代价）→ 结果页（成/败印、成品品质×件数、可用处与百宝阁价、失败损失/伤/折寿、剩余炉次）；材料栏 + 取材按钮；丹匣/符囊（用/卖价/可用时机）+ 山下卖丹；结果页「去储物袋用」；`bindItemUse` 走 `alchemy.useItem`；人物赠礼列表纳入有名字丹符；移除旧一键火候小游戏与 `BREW` 清理。 |
| `scenes.html` | G-03 面板样式（宣纸暗金风格、原料/方子卡、四火候色系、成算条、品质徽章、成败印、结果入场动画；390 宽两列火候卡一屏放下四档、触控按钮 ≥36–44px、无横向溢出、`prefers-reduced-motion` 降级）。 |
| `docs/review/G-03/*.png` | 实机截图 6 张：390 宽 5 张（列表、火候四选一、成丹、炸炉失败、制符结果）+ 1440 总览 1 张。 |

### 设计口径（与旧系统关系）

- **炼丹房面板** = 新 G-03 面板（`act: 'alchemy'`）；制符线在同一面板第二页签，与丹道共用丹匣、炉次上限与结果页。
- 旧 `craft.js` 三途师承/残卷/按方炼**未删**，仍从「本事 → 开炉」进入；旧「符山」扫针小游戏**未动**。两者的去留/是否收束成同一入口，列在 §5 待 lead 定（G-12 入口收束范围）。
- 新产物单独注册，不进 `data_items.js`；`data_shop` 按 `items.BY_ID` 自动收货，新符/丹在百宝阁可卖（如换灵石符 14 灵石/张）。

## 2. 改前 → 改后指标

| 检查 | 改前（`e419577`） | 改后（`deliver/G-03`） |
|---|---|---|
| `node --check`（life / scenes / alchemy / data_recipes / test-alchemy） | 通过 | **通过** |
| `validate-content` | ERROR 0 · WARN 2 | **ERROR 0 · WARN 2**（无新增 WARN） |
| 数字口径 | 事件 637 / 心事 265 / 人物 44 / 开篇 42 + 回响 46 / 图鉴 244 项去重 190 / 既有剧情文本 261,185 字 | **完全未动内容池，同左**（新增 `data_recipes.js` 为玩法数据 1,919 字；与 G-02 `data_duel.js` 同口径，建议元统计单列「玩法数据」） |
| `test-ledger` | 222 PASS / 0 FAIL | **222 PASS / 0 FAIL** |
| `check-chain` | 0 FAIL（exit 0） | **0 FAIL（exit 0）** |
| `sim-events 40` | 不崩 · 0.80 次/年 · 64.0 次/世 | **不崩 · 0.80 次/年 · 64.0 次/世** |
| `test-first-hour` | 88 PASS · 0 FAIL · 1 WARN（Ⅲ-7 既有） | **88 PASS · 0 FAIL · 1 WARN（同改前）** |
| `test-actions` | 75 PASS / 0 FAIL | **75 PASS / 0 FAIL** |
| `test-endings` | 41 PASS / 0 FAIL | **41 PASS / 0 FAIL** |
| `test-save` | 15 PASS / 0 FAIL | **15 PASS / 0 FAIL** |
| `test-duel` | 115 PASS / 0 FAIL | **115 PASS / 0 FAIL** |
| `test-alchemy` | 无（新卡） | **125 PASS / 0 FAIL** |
| 玩法数据 | 炼丹房：一键「药×2+三年」或旧师承方；制符无配方 | **16 方 / 16 产物 / 4 火候 / 每世 16 炉封顶**；丹道 9 方 + 制符 7 方 |
| 失败代价 | 旧一键：炸炉捡 1 颗残丹，无伤无折寿 | **文火/三煨损半料不炸炉；武火全损+20% 炸炉伤；猛火全损+必炸炉伤+折寿 1 年** |
| 首世自然可炼 | 旧面板 1 次（done 后靠自觉） | **5 个种子模拟：3/3/3/3/3 次开炉（成 3/2/3/3/3），全部 ≥2 次** |
| 390 实机 | — | 列表/火候/结果 `scrollWidth=390`、面板 `scrollWidth-clientWidth=0`；火候四卡一屏（面板 scrollH=clientH=627，grid bottom=655）；`pageerror 0` |

## 3. 复跑命令（真实输出）

```bash
cd <repo>
node --check src/life.js && node --check src/scenes.js && node --check src/alchemy.js && node --check src/data_recipes.js && node --check scripts/test-alchemy.mjs
node scripts/validate-content.mjs
node scripts/test-ledger.mjs
node scripts/check-chain.mjs
node scripts/sim-events.mjs 40
node scripts/test-alchemy.mjs
node scripts/test-actions.mjs
node scripts/test-first-hour.mjs
node scripts/test-endings.mjs
node scripts/test-save.mjs
node scripts/test-duel.mjs
```

关键真实输出：

```text
$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/test-ledger.mjs
===== 222 PASS / 0 FAIL =====

$ node scripts/check-chain.mjs
（exit 0）OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）

$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
事件种类 111，最多：o_pick×480 goal_pick×480 ch1_coal×40 ch2_rub×40 ch3_boy×40 lg_lend_open×40

$ node scripts/test-alchemy.mjs
PASS Ⅰ-1b 方子数 · 16 张
PASS Ⅰ-2 产物 ≥12 种 · 16 种
PASS Ⅰ-6 火候四档 · got=["文火","武火","猛火","三煨"]
PASS Ⅱ-16 猛火成功可多出一件 · n=2 q=中品
PASS Ⅲ-12 猛火失败必炸炉伤 · 炸炉烫伤
PASS Ⅲ-13 猛火失败折寿 1 年 · got=[1,79]
PASS Ⅳ-11 上品方：文火→中品 / Ⅳ-13 猛火→极品
PASS Ⅴ-2 满 16 炉→不可开 · got=[false,"limit"]
PASS Ⅵ-7 斗法档案计入有名丹与有名符 · got=[1,2]
PASS Ⅵ-13 拿丹抵账 → 两清 · 以物抵账，两清。
PASS Ⅵ-15 护身符能送出，亲疏上涨 · 0→6 delta=6
PASS Ⅵ-17 百宝阁收换灵石符 · 价 14
PASS Ⅵ-23 休养服丹消耗了有名丹并治好旧伤
PASS Ⅶ seed 9001 首世可炼 ≥2 次 · seed 9001 · 开炉 3 次（成 3）· 年 21 · 丹道 3 制符 0
PASS Ⅶ seed 9138 首世可炼 ≥2 次 · seed 9138 · 开炉 3 次（成 2）· 年 23 · 丹道 3 制符 0
PASS Ⅶ seed 9275 首世可炼 ≥2 次 · seed 9275 · 开炉 3 次（成 3）· 年 21 · 丹道 3 制符 0
PASS Ⅶ seed 9412 首世可炼 ≥2 次 · seed 9412 · 开炉 3 次（成 3）· 年 23 · 丹道 3 制符 0
PASS Ⅶ seed 9549 首世可炼 ≥2 次 · seed 9549 · 开炉 3 次（成 3）· 年 21 · 丹道 3 制符 0
PASS Ⅶ-1 五个种子全都 ≥2 次 · 3/3/3/3/3
PASS Ⅶ-2 首世有炼成（不是全炸） · 3/2/3/3/3
PASS Ⅶ-4 第 16 炉后第 17 炉被拦 · got=[16,0]
===== 125 PASS / 0 FAIL =====

$ node scripts/test-actions.mjs
===== 75 PASS / 0 FAIL =====

$ node scripts/test-first-hour.mjs
PASS 88 · FAIL 0 · WARN 1（Ⅲ-7 陈执事记忆点在自然排期里不可靠；与改前一致）

$ node scripts/test-endings.mjs
===== 41 PASS / 0 FAIL =====

$ node scripts/test-save.mjs
===== 15 PASS / 0 FAIL =====

$ node scripts/test-duel.mjs
===== 115 PASS / 0 FAIL =====
```

### 浏览器实机（pass-2，一次性 Playwright 脚本，未入库；clone 无素材因此背景图 404，`pageerror 0`）

```text
STEP1_GATHER_DAN {"mats":"药 ×5 兽血 ×0 兽皮 ×0 兽骨 ×0 丹 ×0 云雾草 ×1","year":19}
STEP2_DAN_RESULT {"title":"开炉成了 · 回气丹","get":"回气丹 下品 ×2 火候多逼出一件","lines":"可用：随时可用 · 百宝阁收 8 灵石 | 此生开炉 1/16（余 15）","acts":["再开一炉","去储物袋用"]}
STEP3_BAG {"tab":"储物袋","rows":["回气丹×2 青灰一颗，捏在手里还是温的。 炼丹 · 平时 用"],"uses":["p_huiqi"]}
STEP4_USE {"merit":28,"items":{"p_huiqi":1}}
STEP5_FAIL {"cls":"alch-result bad","title":"开炉没成 · 疗伤丹","lines":"材料：药 −1 | 伤：炸炉烫伤（养到第 23 年） | 折寿 1 年 | 此生开炉 2/16（余 14）","wounds":1,"span":79,"year":21,"herb":2}
STEP6_FU_PICK ["r_hushen","r_quhan"]
STEP7_FU_RESULT {"title":"落笔成了 · 护身符","get":"护身符 下品 ×2 火候多逼出一件","lines":"可用：随时可用 · 百宝阁收 7 灵石 | 此生开炉 3/16（余 13）"}
STEP8_SHOP {"sell":["herb","blood","hide","p_huiqi","t_hushen","m_yuncao"]}
STEP9_MOBILE_HEAT {"sw":390,"iw":390,"pOverflow":0,"panel":{"scrollH":627,"clientH":627},"cards":[{"name":"文火","bottom":461},{"name":"武火","bottom":461},{"name":"猛火","bottom":655},{"name":"三煨","bottom":655}]}
STEP10_MOBILE_FAIL_OVERFLOW {"sw":390,"iw":390}
PAGEERRORS 0 []
```

截图：`docs/review/G-03/01-alchemy-list-390.png`、`02-heat-select-390.png`、`03-result-success-390.png`、`04-result-fail-390.png`、`05-fu-result-390.png`、`06-alchemy-list-1440.png`。

## 4. pass-2 改了什么 / 还差什么

### pass-2 改了什么

1. **玩法反馈不再「没感觉」**：旧一键只有一条进度条，成了是「丹×1」、败了塞一颗残丹；现在每炉先看方子成算与缺料去路，再在四档火候里看到 **成算% / 品质→ / 产出 1 件（多出概率）/ 耗时 / 失败具体代价**，结果页给成败印、品质徽章、可用时机与百宝阁价；成丹/炸炉分别有 `good`/`bad` 音效与入场动画。
2. **数值真的有意义**：成算拆项展示（方 86% · 火候 ± · 熟手 +2%/成 · 师承 +4% · 灵根/天赋 +3~4% · 业力 −），每项都能追到出处；品质影响实际效果与卖价（下品回气丹 +6 功德 vs 中品 +8；换灵石符 14 灵石）；三煨多耗 1 年换品质+1；猛火降 15% 成算换品质+1 与 25% 多出一件。
3. **失败有真代价**：文火/三煨退一半料（1 份料不退，仍损）；武火全损 + 20% 炸炉伤；猛火全损 + 必炸炉伤 + 折寿 1 年；失败日志与结果页逐项写出（例：`材料：药 −1 | 伤：炸炉烫伤（养到第 23 年）| 折寿 1 年`）。修了首版 RNG 在「无炸炉概率」火候也空转一次的问题。
4. **名义丹/符真能用**：修了 `pillTierOf` 漏掉新丹导致休养「服丹养身」吃不到炼出来的丹的 bug；`eatPill` 改为按该丹自己的 `itemQ` 成色结算；斗法里护身符替败阵挡一次伤、剑意符/剑意丹余 1 剑意；账本以物抵、赠礼列表、百宝阁卖货、山下卖丹全部接上；渡劫台可点「用」渡劫丹加 `tribBoost`。
5. **界面不再像临时拼的**：丹匣前移到方子之前（有成品先看见）；结果页加「去储物袋用」直达；余寿/耗年按境折算一致（面板写的 = 实际扣的）；390 宽把火候卡压成一屏放得下四档（实测 `scrollH=clientH=627`，四卡底 655 均在面板内），无横向溢出；`prefers-reduced-motion` 下关闭动画/悬停位移。
6. **材料循环闭环**：面板内一屏看到手上的料 + 「丹房后山取材 / 符山取材（一年）」；符山取材若出黄纸→护身符，出银朱→剑意符，不会卡在「取完没方可炼」；缺料卡写明缺几味与去哪凑。

### 还差什么 / 待拍板

1. **入口收束**：旧「符山」扫针小游戏与「本事 → 开炉」旧师承系统仍在；G-03 新制符是炼丹房第二页签。建议 G-12 统一入口/或把符山指向新制符台，本卡未擅自拆旧路径。
2. **图鉴 / 成就**：新 16 方/16 产物未进 `codex.js`（避免改「图鉴 190」口径），待 G-10 统一收口。
3. **美术与音效**：炉子/符纸/四火候只有色系与文字，无专属插画/粒子；留给 H-06/G-09。
4. **数值文本口径**：`src/data_recipes.js` 新玩法数据 1,919 字，与 G-01/G-02 的 `data_actions/data_duel` 一样会抬高 `src/data_*.js` 全量字数；既有剧情口径 261,185 未动。建议 lead 把新玩法数据单列。
5. **旧档**：`life.alchemy` 由 `ensure` 补白纸，老档可直接进炼丹房；若 lead 要求零新增字段需另议（与 G-02 `life.duel` 同情况）。
6. **真人手感**：只经 Node 125 用例 + Playwright 1440/390 冒烟；节奏/文案交 A-26。

## 5. 改动文件清单

- 新：`src/data_recipes.js`、`src/alchemy.js`、`scripts/test-alchemy.mjs`
- 改：`src/life.js`、`src/scenes.js`、`scenes.html`
- 报告/截图：`docs/handoff/REPORT_G-03.md`、`docs/review/G-03/*.png`

交付提交：`deliver/G-03`（父 `e419577`；祖先含 `92916fb`），bundle 引用含 `deliver/G-01`、`deliver/G-02`、`deliver/G-03`。
