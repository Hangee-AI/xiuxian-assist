# REPORT_N-08 · 8 位新人物交叉引用（lines 钩子 + join 深化）

> 轨道 N · W3 N-08 · 分支 `deliver/N-08`（基于 `origin/main` = `acc01e5`）
> 只改 `src/data_people_ext.js`、`src/data_people_ext2.js`（内容分别取自 `deliver/N-06` `dfd8e72`、`deliver/N-07` `195262d`）
> 不新增人物 / 系统字段；`art`、`role`、`scene`、`key` 未动；`data_people.js`、`life.js`、`scenes.js`、剑狱线、`dist/assets/public`、发布脚本均未碰。

## 0. 结论

8 人各补 **2 处 `lines` 钩子**（共 16 处）+ **1 条 `join` 深化**（共 8 条）。钩子覆盖账本链 9、心事 3、结局 2、旧人物 2；`validate-content` **ERROR 0**，`sim-events 40` 与基线一致。

## 1. 交付面

| 文件 | 来源 | 本卡改动 |
|---|---|---|
| `src/data_people_ext.js` | `deliver/N-06:src/data_people_ext.js`（4 人） | 4 人各 2 档 `lines` 追加 + `join` 深化 |
| `src/data_people_ext2.js` | `deliver/N-07:src/data_people_ext2.js`（4 人） | 4 人各 2 档 `lines` 追加 + `join` 深化 |

- 相对 N-06/N-07 逐字段比对：除 `lines`、`join` 外，`name/title/role/scene/art/intro/meet/bio/traits/like/hate/gift/invite/combat/dsl` 全部逐字未变。
- 每人只动 2 档 `lines`（掌门/老执事/执尺长老/丹房婆婆/守剑婢/抄书人/符摊小妹为 `[2][3]`；红姑为 `[3][4]`），其余 3 档原句保留。
- `lines` 仍为 0–4 五档（未加 `lines[5]` 之类死档），无新字段。

## 2. 每人新增钩子

### 2.1 `lines` 钩子（16 处）

| id | 档 | 新增句（摘要） | 指向 | 连带旧人物 |
|---|---|---|---|---|
| `zongzhu` 掌门 | 2 | 「沈三要划名字那回，作保的人得把自己的名字也写上去——这规矩，是我定的。」 | 账本链 `shenquit`「名册上那行」 | `shen` 沈三 |
| `zongzhu` 掌门 | 3 | 「名册上的人，后来多半各走各的。走就走吧，名字我留着。」 | 结局 `apart`「各走各的」 | — |
| `lib_clerk` 老执事 | 2 | 「撕下来的页别扔，纸能补，话补不回来。」 | 账本链 `huaben`「撕下来的那页」 | `w_06` 说书人（链主） |
| `lib_clerk` 老执事 | 3 | 「抄一半就停的册子不算书——师叔那本《引气》，停在她筑基那年。」 | 账本链 `jiuan`「抄了一半的册子」 | `lv_04` 师叔 |
| `measure_elder` 执尺长老 | 2 | 「白棠那双手，我量过，是握剑的手。后来肿成那样，可惜。」 | 账本链 `duelstand`「坪下那张字据」 | `baitang` 白棠 |
| `measure_elder` 执尺长老 | 3 | 「赵阈的灵根够听讲。听讲的位子他让了，那是别的事。」 | 账本链 `shicheng`「让出来的名额」 | `zhao` 赵阈 |
| `dan_granny` 丹房婆婆 | 2 | 「陈执事那碗药，账记了八年，他一句没催。」 | 账本链 `med`「炉边那碗药」 | `chen` 陈执事 |
| `dan_granny` 丹房婆婆 | 3 | 「炸炉那年，姓吴的替他添的柴。那一声，我到今天都记得。」 | 账本链 `fuxu`「每年一趟」→「炸炉那年」 | `chen` 陈执事 |
| `swordmaid` 守剑婢 | 2 | 「原先守这儿的那女子去山门交名簿那天，我也在风口。日头落山她才回来。」 | 旧人物 `nvzi`「那个女子」（同时落在 `swordkeep` 开头的交名簿情节） | `nvzi` |
| `swordmaid` 守剑婢 | 3 | 「东边第三排有柄剑，夜里响。我听了三夜，没听出它要什么。」 | 心事 `mx_nvzi_row3`「东边第三排」 | `nvzi` |
| `lib_scribe` 抄书人 | 2 | 「执事说经卷缺人手，抄五卷。我抄到第三卷，手腕就抬不起来了。」 | 心事 `sect_copy`「抄满五卷」 | — |
| `lib_scribe` 抄书人 | 3 | 「阁里老执事说，翻书的声音轻了，就是抄进去了。我到现在也没听出来。」 | 旧人物 `lib_clerk` 老执事（引其 `lines[3]` 原句） | `lib_clerk` |
| `fu_shopgirl` 符摊小妹 | 2 | 「卖符的那位，赊条都写在纸上。纸是我裁的，账不是我记的。」 | 账本链 `fuzhang`「一叠赊条」 | `fu` 卖符的人（链主） |
| `fu_shopgirl` 符摊小妹 | 3 | 「他倒好，一本赊账本，字有一半不是他的，还天天翻。」 | 心事 `mx_fu_tally`「赊账本」 | `fu` 卖符的人 |
| `steward` 红姑 | 3 | 「斋堂那本账，月底也过我手。盲厨子多舀的那一勺，我记着。」 | 账本链 `yifan`「记你账上的一顿」 | `w_09` 盲厨子（链主） |
| `steward` 红姑 | 4 | 「内门的账，人走了也还挂着——欠着，就记着。」 | 结局 `debt`「欠着」 | — |

> 计数口径：每人 2 处，按「主指向」计；链主/在场旧人物放在「连带旧人物」列，不重复计数。旧人物独占 2 处（`nvzi`、`lib_clerk`）。

### 2.2 `join` 深化（8 条）

| id | 深化后的 `join` | 指向 |
|---|---|---|
| `zongzhu` | 「走。今天我不当掌门。名册压在玉牌底下，回来我再写。」 | 名册（`shenquit` 同场景）+ 其 `bio[60]` 玉牌压册的既有动作 |
| `lib_clerk` | 「书在这儿，跑不了。路上要是碰见抄了一半的册子，我认得出是谁的字。」 | `jiuan`「抄了一半的册子」 |
| `measure_elder` | 「尺不带了。白棠那只手要是还没好，路上我看看。」 | `duelstand` 白棠伤手 |
| `dan_granny` | 「陈执事那包炉灰，我替他收在灶边，没人动。」 | 心事 `mx_chen_ash`「一包炉灰」 |
| `swordmaid` | 「数完低声说：少一柄，我回来找。」 | 剑冢三排剑（`swordkeep` 同场景） |
| `lib_scribe` | 「老执事若问，就说我去还一页纸。」 | 旧人物 `lib_clerk` |
| `fu_shopgirl` | 「卖符的那叠赊条，别弄湿，纸一湿就认不出字。」 | `fuzhang`「一叠赊条」 |
| `steward` | 「名册我带上了，谁该销假，路上销。」 | 名册 / 执事房（`shenquit` 同场景） |

## 3. 引用存在性核对

| 类型 | 引用 | 仓库落点 | 结果 |
|---|---|---|---|
| 账本链 | `shenquit` / `huaben` / `jiuan` / `duelstand` / `shicheng` / `med` / `fuxu` / `fuzhang` / `yifan` | `LEDGER_OPENERS` 的 `lg_<chain>_open` + `LEDGER_RETURNS[chain]`（各 2 张回响） | 9/9 存在 |
| 心事 | `mx_nvzi_row3`「东边第三排」、`sect_copy`「抄满五卷」、`mx_fu_tally`「赊账本」、`mx_chen_ash`「一包炉灰」（join） | `MINDS`（心事 135 条内） | 4/4 存在 |
| 结局 | `apart`「各走各的」、`debt`「欠着」 | `src/data_fate.js` `ENDINGS`（`life.ENDINGS` / `FATE_ENDINGS` 同键） | 2/2 存在 |
| 旧人物 | `nvzi`、`lib_clerk`、`shen`、`zhao`、`fu`、`w_09`、`lv_04`、`baitang`、`chen` | `PEOPLE`（含 ext 共 36 人） | 9/9 存在 |

事实核对（不新造设定）：
- `shenquit` 开头：沈三要划名字，「划名字要有人作保，作保的人得把自己的名字也写上去」→ 掌门句只补「规矩是我定的」，不改变链的走法。
- `huaben` 第二幕回响题即「撕下来的那页」；`jiuan` 第二幕回响题即「抄了一半的册子」，且原文写明《引气》是师叔筑基那年抄的。
- `duelstand` 开头：白棠右手缠布、指节肿、握不住剑；`shicheng` 开头：赵阈让出听讲位子、送师父骨殖下山。
- `med` 回响：「八年前那碗药的账……他自己没催」；`fuxu` 回响：「那年炸炉，死了一个人。姓吴。他替我添的柴。」
- `swordkeep` 开头：那个女子要去山门交一册名簿，日头落山前回不来；`mx_nvzi_row3`：东边第三排有柄剑夜里响。
- `sect_copy`：「经卷缺了人手：抄五卷」；`mx_fu_tally`：赊账本「字有一半不是他的」；`yifan`：盲厨子「记你账上」多舀一勺。

## 4. 自检原始输出

```
$ node --check src/data_people_ext.js
$ node --check src/data_people_ext2.js
（均无输出，退出码 0）

$ node --input-type=module -e "import * as life from './src/life.js'; console.log(Object.keys(life.PEOPLE).length, life.PEOPLE_ORDER.length)"
36 19

$ node /tmp/n08/check.mjs     # 临时校验（未入库）
== 1. 8 人字段 / 结构 ==        16 字段齐、bio 5 段 0/15/35/60/85、lines 0..4、invite/combat 齐
== 2. 只动 lines / join ==      逐字段比对 N-06/N-07：除 lines/join 外全未改；art/role/scene 未改
== 3. 引用目标存在 ==           9 链 / 4 心事 / 2 结局 / 9 人物，全部存在
== 4. 台词撞车 ==               36 人全部 lines 无整句重复；16 段新增句均未与其他台词重合
== 5. 每人改动面 ==             8 人均「2 档 lines + join 已深化」
结果：全部通过

$ node scripts/validate-content.mjs
事件 474 · 心事 135 · 账本开头 26 · 回响链 30 · 人物 36
   [PASS] 36 项 · PEOPLE_ORDER 19 人 / NPCS 11 人 · 错误 0 · 提示 0
   [PASS] 36 项 · ext 开头 18 / ext 链 18 · 错误 0 · 提示 0
   [WARN] EVENTS — 标题重复 2 次：「丹房起火」
   [WARN] LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔（brief 建议 ≥2）
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 ×40
事件种类 64，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```

说明：`WARN 2` 是 main 上原本就有的旧账（`丹房起火` 重名、`med` 第一幕选项数），N-06 报告已记录，与本卡无关；本卡未动事件、心事、账本数据。

## 5. 边界与待 lead 定

1. **`PAIR_BONDS` 未加**：N-07 报告写「PAIR_BONDS 留给 N-08」，但本卡限定「只在这两个 ext 文件内」，而 `PAIR_BONDS` 在 `src/data_people.js`。本卡一条没加，关系改由台词交叉引用表达。若 lead 仍要 pair 词条，需另开一张允许改 `data_people.js` 的卡。
2. **守剑婢 × 那个女子（`nvzi`）**：两人同在剑冢风口，`swordkeep` 开头本来就是 `nvzi` 去交名簿。本卡用台词把守剑婢定位成「那天也在风口的人」，不抢 `nvzi` 的交名簿与拔剑主线；若 lead 认为仍太近，删 `lines[2]` 后半句即可退回。
3. **掌门「这规矩，是我定的」**：是对 `shenquit` 作保规则的一句权威追认，不改链的判定；若认为掌门不该背这条规则，删破折号后半句。
4. **两个结局钩子（`apart`/`debt`）**：只是人物口中的话，不写状态、不改 `endingOf`；K-07 仍按现有 `ENDINGS` 条件结算。若 lead 不希望人物台词预支结局口径，可换成同场景账本链。
5. **S-09 未推**：`origin` 上只有 `deliver/S-06`、`S-07`、`S-08`，没有 `docs/lore/new-people-2.md`。本卡钩子依据 N-06/N-07 词条正文 + 现有账本/心事/结局事实，未引 S-09 交叉表；S-09 推上来后可再对一遍。
6. **`lib_scribe` 代词**：沿用 N-07 的「她」（`lib_young_scholar.png` 在 `docs/21` 为女性），本卡未改。

## 6. 提交

- 分支：`deliver/N-08`（`git switch -C deliver/N-08 origin/main`，base `acc01e5`）
- 改动：`src/data_people_ext.js`、`src/data_people_ext2.js`、`docs/handoff/REPORT_N-08.md`
- 只推 `deliver/N-08`，不推 `main`、不 force、token 不落盘。
