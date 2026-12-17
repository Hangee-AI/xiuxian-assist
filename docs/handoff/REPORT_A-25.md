# REPORT_A-25 · 全站文案校对 v2（只报不改）

> 关卡：W4 A-25「全站文案校对 v2」
> 基线：`origin/main` @ `432bc85`（2026-12-16 `git fetch && git reset --hard`）
> 范围：`src/` 全部文本、`scenes.html`、`README.md`、`docs/lore/`、`docs/packaging/`
> 方式：只读扫描 + 人工复核；**未改任何正文**，只新增本报告
> 交付分支：`deliver/A-25`

## 0. 结论先说

- **P0 12 条**：玩家可见或对外材料的事实/口径错误。
- **P1 13 条**：设定、文档层或术语不一致，玩家不一定第一眼看到，但会误导后续写手。
- **P2 7 条**：文字瑕疵、内部注释、过期自检数字。
- 合计 **32 条**（同类多行合并为一行，行号在「文件:行」里列全）。

**最该先改的 5 条**

1. `P0-04` 女性主角被固定台词称作「师兄」（约 25 处，玩家性别可选「少年/少女」）。
2. `P0-01` 小满（女性）在正文里被写成「他」（15 处代码 + 5 处文档）。
3. `P0-03` 道侣/双修文案里的「TA」占位（33 行、含一行多个「TA」，直接出现在玩家可见正文/按钮）。
4. `P0-02` 守剑人（女性）在试炼与路线正文里被写成「他」（6 处）。
5. `P0-05` / `P0-06` README 与六份包装稿的核心数字仍停在 282/57/28/18/9 万，main 实测已是 550/93/40/54/约 18–20 万。

> 说明：仓库和远端分支里**找不到** `REPORT_A-20.md`、`REPORT_C-20.md`、`REPORT_N-09.md`，无法逐条排除 A-20 的 45 条。本报告把 README/包装数字单列，若与 A-20 重叠，以 A-20 的处置为准；正文层的代词、术语、时间线是本卡新增重点。

## 1. 口径基准（本报告所有「当前值」都按这个表）

| 项 | 当前实测 | 取法 |
|---|---|---|
| 事件卡 `EVENTS` | **550** | `src/life.js` 导出数组长度 |
| 心事 `MINDS` | **93** | `src/data_mind.js` |
| 人物 `PEOPLE` | **40** | `src/data_people.js` + `ext`×3 |
| 因果账开篇卡 `LEDGER_OPENERS` | **34 张** | `src/life.js` |
| 因果账回响链 `LEDGER_RETURNS` | **38 条** | `src/life.js`，按 key 计 |
| 主线 `STORY` | **54 个节点** | `src/life.js` |
| 一世终局 | **12 类** | 碑/还/推/回/无名/雷/出/账/井/灯/魔/传 |
| 功法 | **11 门**（8 通用 + 3 师门） | `src/data_arts.js` |
| 图鉴 | **66 项** | `src/gallery-data.js` |
| 路线卡 | **25 张** | `src/data_way.js` |
| 剧情文本 | **200,943 汉字**（含注释）；**179,590**（剔注释） | `src/data_*.js` 全量正则 |
| 版本 | **0.2.0**（`package.json` / `index.html`） | 2026-12-16 main |

复跑命令见 §6。

## 2. P0（对外可见或事实错误）

| 文件:行 | 原文 | 问题类型 | 建议改法 |
|---|---|---|---|
| `src/data_events_ext.js:93,99,1632,1853`；`src/data_ledger.js:177,643,679`；`src/life.js:5869,5890,5903,5906,5908,6991,7009,7012`；`docs/lore/main-quest-2-cards-2.md:265,313,320,321`；`docs/lore/main-quest-3.md:189` | 「他添柴时手伸得太里」「他被烟呛得直咳」「你把他拖出门」「只改他后续见面」 | 代词错误（小满为女性） | 全部改「她」；`data_people.js` 小满词条已通篇用「她」，正文/日志/文档不要再混用「他」。建议顺手加一条 grep 断言：`小满` 同行不得出现「他」。 |
| `src/data_trial.js:387,460,569,780`；`src/data_way.js:1067,1078` | 「守剑人的名字，他说记不清了」「这疤他见过」「他教你的那一式」 | 代词错误（守剑人为女性） | 全部改「她」；原文「那个女子」与 `w_herb_girl.png` 之外的守剑人立绘均为女性，`data_people.js` 词条用「她」。 |
| `src/data_dao.js:53,57,58,67,83,85,88,94,112,115,121`；`src/life.js:8050,8051,8054,8055,8058,8059,8062,8063,8066,8067,8071,8072,8073,8074,8075,9041,9043,9064,9066,9090,9095,9099` | 「TA也会教人」「TA脸一红」「问TA借几年」 | 占位符/非正文写法 | 用道侣姓名 `n` 或「对方」替换；按钮/标题用「对方」，正文首次出现用姓名，后续用「他/她」按道侣性别。**不要在发行版保留「TA」**。 |
| `src/data_people.js:162,167,169,175,179,466,477,478,484,489`；`src/data_mind.js:405,407,438,451,754`；`src/data_mind_ext2.js:95`；`src/data_events_ext4.js:541,542`；`src/data_events_ext5.js:740`；`src/life.js:3249,3989`；`src/data_way.js:719`；`src/data_act2.js:361`；`src/data_road.js:277`；`src/data_wayflavor.js:463`；`src/data_mid.js:132` | 「师兄……我、我手笨」「他见了你就喊师兄」「师兄，替我在内门说一句」 | 玩家称谓未随性别变化 | 玩家开局可选「少年/少女」，固定文本却一律叫「师兄」。加一个取词函数：`l.gender==='女' ? '师姐' : '师兄'`，或统一改成不分性别的「同门/你」。全文 47 处「师兄」，其中约 25 处是在称呼玩家，需逐条确认。<br>附注：`scenes.js:4949` 用 `f/m` 判断性别，但实际存的是 `男/女`，性别显示可能错；这是代码问题，建议另开卡，不在本卡改。 |
| `README.md:53,64,65,66,67,72,74,157` | 「28 位人物」「事件卡 282 张」「心事 57 条」「8 张开篇卡 + 12 条回响链」「约 9 万字」「18 个节点」 | 对外数字过期 | 按 §1 更新：40 位、550 张、93 条、34 张 + 38 条、约 18–20 万字、54 个节点。`README:53` 的「28 位」同时涉及人物数，见 `P0-09`。 |
| `docs/packaging/P-01-product-truth.md:32-46`；`P-02-steam-page.md:73,96,186-188`；`P-05-market-pricing.md:11,97`；`P-08-press-kit.md:21`；`P-10-community.md:15`；`P-11-store-copy.md:22,26,147`；`P-13-glossary.md:87`；`P-15-consistency.md:326`；`P-16-press-kit.md:32` | P-01 写 282/57/28/18/90,540；P-16 写 474/93/28/18/15 万；P-08 写 10–11 万；P-05 写 9 万、282→450、57→90、12→9–12 | 包装稿之间数字互不一致，且全部落后于 main | 先统一到 §1；**P-15 建议的 474/135/26/30 也不是 main 实测**（那是另一批分支合并后的快照），不要照抄。建议在 P-01 顶部加「口径快照：432bc85」并给出复跑命令，后续只改这一处。 |
| `docs/packaging/P-01-product-truth.md:49`；`P-11-store-copy.md:24,185`；`P-08-press-kit.md:21`；`P-16-press-kit.md:33,313,355` | 「7 类终局」「渡劫结局 7 种」「结局 5 类」「12 类是 K-07 目标」 | 结局数量口径不一致 | main 已是 12 类（K-07 已落地）：出/雷/还/推/回/碑/无名/井/灯/魔/账/传。P-11/P-01 改「12 类」；P-08 的「5 类」是命里人收束，不是一世终局，改标题为「命里人收束 5 类」；P-16 的「K-07 目标」改「已实现」。 |
| `docs/packaging/P-15-consistency.md:7,31,46,151`；`P-16-playtest-plan.md:5`；`P-16-press-kit.md:5,25,72,166`；`P-18-demo-and-changelog.md:4,14,112,162,163,191,202,230,231`；`src/main.js:581`；`src/scenes.js:7592` | 「package 0.1.0」「网页版 v1.0」「v0.1.0」 | 版本号过期/同屏不一致 | `package.json` 与 `index.html` 已是 **0.2.0**；`main.js`/`scenes.js` 的设置页仍写「网页版 v1.0」。统一改成 0.2.0，或改成不带版本号的「网页版」。P-15 的 `main.js:431`/`scenes.js:6921` 行号也已过期（现为 581/7592）。 |
| `README.md:53` | 「28 位人物，各有亲疏、赠礼、邀约与命里人四幕」 | 对外表述过度承诺 | 实际是「人物有亲疏、赠礼、邀约；其中命里人另有四幕，一世只认一个」。建议改成「28 位人物有亲疏、赠礼、邀约；命里人一世人只认一个，另有四幕」，数字同时改 40。 |
| `src/life.js:6764`；`src/life.js:6492`；`src/life.js:129,188`；`docs/lore/main-quest-2-cards.md:91`；`docs/lore/world-bible-2.md:100` | q2_02 在 19 岁写「大比结束，石壁上新刻了一排名字」；s04 在 23 岁写「大比那天你在扫地」；DSL 从 16 岁起每六年一次（首次 22 岁） | 时间线冲突 | 三种锚点互斥：19 岁不可能「大比结束」，DSL 首次是 22 岁，s04 又在 23 岁。建议二选一：① q2_02 改到 23/24 岁，正文保留「大比结束」；② s04 改到 22 岁并同步世界年表。**待 lead 定**以哪个为准。 |
| `src/data_mind_ext4.js:434`；`docs/lore/w4-content-blueprint.md:377`；`src/data_mind_ext2.js:75` | 「师叔看完把纸收了，说他去问是谁写的」「他的批注比正文长」 | 代词错误（师叔为女性） | 代码与文档改「她」；`data_mind_ext2.js:75` 的注释也改。`data_people.js` 师叔词条通篇用「她」。 |
| `src/life.js:6880`；`docs/lore/w4-content-blueprint.md:360,380` | 「执法长老带人来……他在地上捡到一片布」「他叫你另一个名字」「是给他的」 | 代词错误（执法长老为女性） | 改「她」；`elder_03` 词条为女性。 |

## 3. P1（设定/文档不一致）

| 文件:行 | 原文 | 问题类型 | 建议改法 |
|---|---|---|---|
| `docs/lore/main-quest-3.md:205,206,213,214,221,222,229,230` | 「阿拾听见执事房提到划掉你的名字……他知道是谁动的笔」「替他扫完剩下的阶」 | 代词与 N-15 设定冲突 | `src/data_people_ext3.js` 阿拾为女性（通篇「她」）；文档统一改「她」。若 lead 想保留男性，需先改 N-15 档案，不要两边各写一套。 |
| `docs/lore/main-quest-3.md:154,158` | 「他请你以‘上过台的人’的身份在旁边作保」「他问你」 | 苏持代词前后不一致 | `src/data_people_ext3.js` 苏持为女性；同文 `:145` 已写「她要你指出」，统一改「她」。 |
| `docs/lore/cast-and-chains-w4.md:64`；`docs/lore/world-bible-2.md:27`；`src/data_ledger_ext22.js:1` | 「抄书少年」「抄经人」「抄书少年」 | 称谓不一致 | 统一「抄书人」；`data_people_ext2.js:52` 已定 `name: '抄书人'`。`role: '抄书弟子'` 可保留。 |
| `src/data_ledger_ext20.js:1`；`docs/lore/cast-and-chains-w4.md:62`；`src/npc_pool.js:34` | 「测灵执事」「测灵长老」 | 同一人物三个名字 | 角色名统一「执尺长老」（`data_people_ext.js:86`）；「测灵长老」只作 `role`，不要当 `name`。C-20 正文未合入 main（ext20 是空桩），这条是给 C-20 的预防口径。 |
| `src/data_early.js:545`；`src/npc_pool.js:33,63,67`；`src/data_ledger_ext16.js:1,30,83`；`docs/lore/cast-and-chains-w4.md:58` | 「宗主殿」「name: '宗主'」 | 称谓不一致 | 统一「掌门」；建筑可写「主殿」。「宗主」只保留在禁用词说明里（`world-bible-2.md` §6.1、`new-people-2.md:480` 已明确「掌门不叫宗主」）。 |
| `src/npc_pool.js:30,33,34,63,67,71` | `zongzhu.png` 叫「宗主」、`elder_measure.png` 叫「测灵长老」、`a_05.png` 叫「掌事姑姑」、`b_02.png` 叫「符纸丫头」、`dan_old_woman.png` 叫「柳婆婆」 | 同图异名 | 同一张立绘在 `PEOPLE` 与 `NPC_POOL` 里必须同名：掌门、执尺长老、红姑、符摊小妹、丹房婆婆。`new-people-2.md:480` 已列过其中四组，main 仍未改。 |
| `src/data_events_ext6.js:413,418,440,449,453,459,464,468`；`docs/packaging/P-15-consistency.md:18,194` | 「秘境门口换了守门人」「旧守门人去了」 | 术语冲突 + 自检结论过期 | P-15 写「玩家可见 0 处」，但 ext6 这 8 处已接线进 `EVENTS`，玩家可见。若指秘境看门人，建议改「看门的人/守境人」，避免与守剑人混淆；P-15 的 G4 结论同步更新。 |
| `src/life.js:4419,4428,4433,4460,4486,4528,4537`；`src/scenes.js:8907` | 「等回响卡来过，或到期之后再了」 | 玩家可见术语与 P-13 不一致 | P-13 已定「玩家可见文案统一用『回声』」；这些是玩家会看到的账本提示/按钮失败文案，统一改「回声卡」。内部代码注释、变量名可继续叫回响。 |
| `src/scenes.js:4979` | 「旧伤 `${wounds.length + (dungeonInjury ? 1 : 0)}` 处」 | 数字口径错误 | `wounds` 是旧伤，`dungeonInjury` 是剑伤；两者相加却标成「旧伤」。改「旧伤 X 处 · 剑伤 Y 年」，或把标题改成「伤 X 处」与 `:4964` 一致。 |
| `scenes.html:2644,2668` | HUD「寿元 64」；开局页「寿元 80」 | 同一标签两种含义 | `START_SPAN=80` 是总寿元、HUD 64 是剩余。按 `world-bible-2.md` 自己的规则「面板内不混用」，HUD 改「余寿 64」，开局页改「天年 80」；或两处都写清「总寿元/剩余」。 |
| `README.md:53`；`docs/packaging/P-01-product-truth.md:78`；`P-11-store-copy.md:25`；`docs/lore/main-quest-2.md:41`；`src/data_fate.js:182` | 「命里人四幕（相识/共难/分岔/收束）」 | 幕名与代码不一致 | 代码 `ACT_NAMES` 是「相识/共难/岔口/末了」。要么文档改「岔口/末了」，要么代码 UI 改回「分岔/收束」；P-15 G5 已报过但 main 仍在用两套。**待 lead 定**哪套是玩家口径。 |
| `src/abyss/world.js:765` | `g.fillText('心 淵', ...)` | 繁体字残留（UI 标题） | 改「心 渊」；同文件其余 UI 均为简体。 |
| `README.md:21,41,152`；`docs/packaging/P-01-product-truth.md:70,91`；`P-02-steam-page.md:53,65` | 「可以还、可以抵、可以赖、可以拖」「账本可操作（还/抵/赖/延期）」 | 对外四动作口径与代码不一致 | 代码只有「还/以物抵/缓几年/推掉」四支（`ledgerAct`）。P-15 G3 已要求改；对外统一成「还 / 以物抵 / 缓几年 / 推掉」，「赖账扣问心」可保留为后果描述，不要写成第五种动作。 |

## 4. P2（文字瑕疵）

| 文件:行 | 原文 | 问题类型 | 建议改法 |
|---|---|---|---|
| `docs/packaging/P-03-trailer-storyboard.md:24` | 「需帐本有内容」 | 错别字 | 「账本」。全仓正文统一「账本」，`帐` 只应出现在「帐篷」等词。 |
| `docs/lore/world-bible-2.md:237` | 「井口在後山之下」 | 繁体字残留 | 「后山」。 |
| `src/data_echo.js:65` | 「要是同一條」 | 繁体字残留（注释） | 「同一条」。 |
| `src/data_early.js:434` | 「但份量不轻」 | 异形词 | 建议「分量不轻」；若项目统一用「份量」，则忽略。 |
| `src/data_people_over.js:3`；`over2.js:3`；`over3.js:3`；`over4.js:3`；`over5.js:3` | 「已有  人物的字段」 | 双空格 | 删一个空格；5 个文件同一行。 |
| `src/data_ledger_ext16.js:1,30,83`；`src/data_ledger_ext20.js:1`；`src/data_ledger_ext22.js:1` | 注释写「宗主」「测灵执事」「抄书少年」 | 内部注释称谓未跟上正文 | 分别改「掌门」「执尺长老」「抄书人」；只改注释，不动内容。 |
| `docs/packaging/P-15-consistency.md:18` | 「全仓实测 43 次 / 39 行 / 13 个文件」 | 自检数字过期 | 当前 `守门人` 实测 **82 次 / 78 行**（含 ext6 的 8 处玩家可见）；P-15 的 43/39 是旧快照。修完 P1 的守门人条后，这个数还会再变，建议改写成「以 `grep -rn 守门人 --exclude-dir=.git .` 为准」。 |

## 5. 与 N-09 / C-20 / A-20 的对照

| 上游 | 本卡复核结果 |
|---|---|
| N-09 小满「她/他」混用 | **确认未修**。N-09 的 `src/data_people_over.js` 在 main 是空桩；小满正文仍有 15 处代码「他」+ 5 处文档「他」。`data_people.js` 词条本身是女性（「小姑娘」「她」），所以不是设定争议，是纯正文错误。 |
| C-20 称谓差异 | C-20 的 `src/data_ledger_ext20.js` 在 main 是空桩，正文未合入；但 `npc_pool.js` 与 `data_people_ext.js` 仍同图异名（测灵长老/执尺长老），已在 `P1-04`、`P1-06` 报出。C-20 合入时请直接按「执尺长老」写，不要再引入「测灵执事」。 |
| A-20 的 45 条口径 | 仓库与远端均无 `REPORT_A-20.md`，无法逐条排重。本卡的 `P0-05`～`P0-08` 与 A-20 主题重叠，若 A-20 已给出替换值，请以 A-20 为准；本卡只强调「main 实测值」和「P-15 建议值也不是 main」这两点。 |
| A-14 命名审计 | A-14 已报过 `npc_pool` 同图异名、“分岔/收束 vs 岔口/末了”、版本号；main 仍未修，本卡继续列在 `P1-06`、`P1-11`、`P0-08`。 |

## 6. 复跑与自检

```bash
cd <repo> && git fetch origin && git reset --hard origin/main
node --input-type=module -e "
import * as life from './src/life.js';
import {PEOPLE} from './src/data_people.js';
import {MINDS} from './src/data_mind.js';
console.log({
  EVENTS: life.EVENTS.length,
  MINDS: MINDS.length,
  PEOPLE: Object.keys(PEOPLE).length,
  OPENERS: life.LEDGER_OPENERS.length,
  RETURNS: Object.keys(life.LEDGER_RETURNS).length,
  STORY: life.STORY.length,
});
"
python3 - <<'PY'
import re,glob
raw=sum(len(re.findall(r'[\u4e00-\u9fff]',open(f,encoding='utf-8').read())) for f in glob.glob('src/data_*.js'))
print('DATA_HAN_RAW',raw)
PY
grep -rn "小满" src --include=*.js | grep "他"
grep -rn "守剑人" src --include=*.js | grep "他"
grep -rn "回响" src/life.js src/scenes.js
grep -rn "守门人" src/data_events_ext6.js
grep -rn "师兄" src/data_*.js src/life.js | wc -l
```

本卡只跑了只读 `node --input-type=module` 导入和 `grep`/Python 统计；**未跑** `build-*`、`vite`、`release-check`、`publish.sh`，未部署、未 push 正文。

## 7. 待 lead 定

1. **「师兄/师姐」**：加性别取词，还是把所有对玩家的称呼改成「同门/你」？（影响约 25 处，建议加取词，保留宗门味。）
2. **大比时间线**：q2_02 的 19 岁、s04 的 23 岁、DSL 首次 22 岁，以哪个为准？（`P0-10`）
3. **命里人四幕名**：玩家口径用「岔口/末了」还是「分岔/收束」？（`P1-11`）
4. **账本四动作**：对外是否允许「赖/拖」这种口语？严格按代码应写「还/以物抵/缓几年/推掉」。（`P1-13`）
5. **P-15 的数字**：P-15 建议的 474/135/26/30 不是 main 实测；是回退到某个合并快照，还是直接改 P-15 的基线？（`P0-06`）

## 8. 交付清单

- 本报告：`docs/handoff/REPORT_A-25.md`
- 分支：`deliver/A-25`
- 基线：`432bc85`
- 未改任何 `src/`、`README.md`、`scenes.html`、`docs/lore/`、`docs/packaging/` 正文；只新增本文件。
