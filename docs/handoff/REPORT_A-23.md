# A-23 · 人物／心事／链／结局可达性矩阵 v2

> 2026-12-16 · 基线 `432bc85`（`git clone` 后 `git log -1` 核对）· 只读审计，`src/` 一行未改
> 范围：`PEOPLE`（含 W3/W4 ext 合并后）、`MINDS`、`LEDGER_OPENERS`、`EVENTS`、12 类结局、命里人 5 类结局、随机 `folk`
> 与 A-17 分工：A-17 管事件/链排期与 3000 世模拟；本卡只数人物维度，不跑长模拟、不重复跑 3000 世

## 0. 结论（10 条，全部带数字）

1. **人物总数 40，人物栏/图鉴只认 23。** `PEOPLE` 40 键（`src/data_people.js:30`），`PEOPLE_ORDER` 23 键（`src/data_people.js:898`、`src/data_people_ext3.js:140`）。差的 17 人是 cast 池词条（`lv_02`/`elder_03`/`lv_04`/`w_01`…`w_15`），**不在人物栏/图鉴 CAST**（`src/codex.js:73`）。
2. **W4 8 新人只到 4/8。** `elder_su`/`herb_keeper`/`sweeper`/`smith` 有完整档案；`noble_lady`/`red_blade`/`painter`/`night_walker` **在 `PEOPLE` 里不存在**——`src/data_people_ext4.js:15-16` 仍是空导出（`PEOPLE_EXT4 = {}`、`PEOPLE_ORDER_EXT4 = []`）。W4 目标 44 人（`docs/handoff/TASKS_WAVE4.md:30`），实际 40 人。
3. **W4 8 人的内容覆盖全部为 0。** 8 人在 `MINDS` 0 条、`LEDGER_OPENERS` 0 条、全部卡片池（EVENTS/STORY/NPCCARDS/…）**0 次点名**、12 类结局 0 挂钩。4 个有档案的人也只有“通用聊天/赠礼”可涨亲疏（`src/life.js:9569`、`9584`）。
4. **固定人物 40 人没有一个能进入 12 类结局的主判定。** 结局主判定在 `src/life.js:7148`，只读 `flags/karma/craft/ledger/disciple`；唯一的人物入口是「雷」结局尾句 `alliesOf()`（`src/life.js:1256-1261`），而它只遍历 `NPCS` 的 11 个老 id，要求 `l.npc>=2`（亲疏≥35）。W3/W4 的 12 位新固定人物 **0/12 可进**。
5. **命里人 5 类结局只认随机 `folk`。** `data_fate.js:232` 的「同行/欠着/各走各的/反目/死别」由 `computeEnding()`（`data_fate.js:301`）判，人物来自每世随机 7 人 `makeFolk()`（`src/life.js:7542`），**与固定 `PEOPLE` 无 id 关系**。固定人物再深也进不了命里人结局。
6. **随机 `folk` 名池与固定人物重名 4 个：沈三、陈执事、赵阈、小满**（`src/life.js:7458-7459`）。`normalizeAdmirer()` 只排 folk 内部与玩家重名（`src/life.js:7630`），不排固定人物——同一世可出现“两个沈三”，且一个走人物志、一个走命里人。
7. **「只出场一次」事件层 4 人：`swordmaid`、`lv_04`、`w_11`、`w_13`**（`who`/加亲疏级事件恰好 1 次）。其中真正“1 张一次性事件卡、无账本链”的是 `w_11` 妖修少年、`w_13` 商队女子 **2 人**。
8. **16 人没有任何 `who`/加亲疏级事件**；其中 **10 人连心事和链都是 0**（W3 6 人 + W4 4 人）：`lib_clerk`、`measure_elder`、`dan_granny`、`lib_scribe`、`fu_shopgirl`、`steward`、`elder_su`、`herb_keeper`、`sweeper`、`smith`。
9. **17 位非 `PEOPLE_ORDER` 人物没有常规聊天/赠礼/拜访**（年度“去访一个人”只遍历 `PEOPLE_ORDER`，`src/life.js:9785-9791`），只能吃内容触点；其中 **10 人乐观亲疏上限 <60**，即「交心/生死之交」实际不可达。
10. **补线 ROI 前 3：`herb_keeper` → `smith` → `elder_su`**（理由与工作量见 §7）。W3 的 `steward`/`lib_clerk`/`measure_elder`/`dan_granny`/`lib_scribe` 已有 C-18..C-22 派单，**不要重复开线**，等交付即可。

## 1. 口径与证据

- 数据来自运行时模块，不靠正则猜正文：`node` 直接 `import('./src/life.js')`，取 `PEOPLE / PEOPLE_ORDER / MINDS / EVENTS / LEDGER_OPENERS / LEDGER_RETURNS / STORY / NPCCARDS …`。原始汇总输出：`{"people":40,"order":23,"minds":183,"events":550,"openers":34,"returnsChains":38}`。
- **亲疏可涨**：有 `PEOPLE_ORDER` 的 23 人可走 `talkTo`（`src/life.js:9569`，+2）、`giveGift`（`src/life.js:9584`，-5/+1/+6）、年度“去访一个人”（+2，`src/life.js` 的 `visit`）；非 ORDER 的 17 人只能靠心事/链/事件里的 `addFavor`/`bond`，乐观上限 = 所有分支正增量相加（会高估，故称“乐观上限”）。
- **心事条数**：`MINDS` 合并口径 `src/life.js:127`（`MINDS_BASE + EXT..EXT9`），按 `npc===id` 或 `party.includes(id)` 计。
- **账本链条数**：`LEDGER_OPENERS` 34 张开头卡（`src/life.js:63-70`）按 `ledgerAdd({chain,who})` 的 `who` 归人；`LEDGER_RETURNS` 38 条链（其中 `coal/rub/boy/tea` 4 条只有回响、无开头卡，不计入人物链）。
- **卡片触点**：扫 `EVENTS + STORY + CHAPTERS + CHAPTER_CARDS + NPCCARDS + RIVAL_CARDS + FOE_CARDS + GOAL_CARDS + KARMA_CARDS + ORIGIN_CARDS + SPIRIT_CARDS + WAY_CARDS`；“含提及”= 正文/标题/选项出现姓名；“可交互”= `who===姓名/id` 或该卡对本人 `addFavor`/`bond`。**“含提及”对泛称名会误命中**（小童/小弟子/农妇/老执事/丹房婆婆），所以结论一律以“可交互”列为准。
- **结局可达**：12 类 key 见 `src/life.js:7145`（碑、还、推、回、无名、雷、出、账、井、灯、魔、传）；「传」走 `heirEnding()`（`src/life.js:7334`），只认徒弟 `l.disciple`，不认 `PEOPLE`。
- **未运行**：`audit-story.mjs`（缺 `public/assets/npc`，按任务卡不跑）、3000 世模拟（A-17）、`build-*` / `vite` / `release-check` / `publish.sh`。

## 2. 40 人矩阵

说明：`事件触点` 为「含提及 / 可交互」；`△ 雷·尾句` 表示只能作为渡劫失败结局尾句里的“山下等你的人”，不是独立结局；`✗ 无` 表示 12 类结局与命里人结局都没有该人的条件分支。

| # | id | 姓名 | 档案场景 | 亲疏档位 | 心事 | 账本链 | 事件触点(含提及/可交互) | 结局可达 | 人物栏 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `chen` | 陈执事 | alchemy | 可涨（通用+专属触点45） | 12 | 3（med、fuxu、yazhang） | 32 / 30 | △ 雷·尾句（需亲疏≥35） | ✓ |
| 2 | `shen` | 沈三 | plaza | 可涨（通用+专属触点44） | 14 | 2（lend、shenquit） | 30 / 28 | △ 雷·尾句（需亲疏≥35） | ✓ |
| 3 | `nvzi` | 那个女子 | sword | 可涨（通用+专属触点28） | 12 | 1（swordkeep） | 15 / 15 | △ 雷·尾句（需亲疏≥35） | ✓ |
| 4 | `laozu` | 守台老人 | tribulation | 可涨（通用+专属触点28） | 11 | 1（taikeep） | 29 / 16 | △ 雷·尾句；灯·正文点名 | ✓ |
| 5 | `xiao` | 小满 | forest | 可涨（通用+专属触点31） | 15 | 2（save、sweep） | 14 / 14 | △ 雷·尾句（需亲疏≥35） | ✓ |
| 6 | `baitang` | 白棠 | plaza | 可涨（通用+专属触点22） | 11 | 2（swordlend、duelstand） | 9 / 9 | △ 雷·尾句（需亲疏≥35） | ✓ |
| 7 | `jiangyi` | 绛衣 | realm | 可涨（通用+专属触点17） | 10 | 2（jiangdan、qizhi） | 5 / 5 | △ 雷·尾句（需亲疏≥35） | ✓ |
| 8 | `peiqi` | 裴七 | forest | 可涨（通用+专属触点21） | 12 | 2（night、grudge） | 7 / 7 | △ 雷·尾句（需亲疏≥35） | ✓ |
| 9 | `fu` | 卖符的人 | library | 可涨（通用+专属触点22） | 12 | 1（fuzhang） | 13 / 9 | △ 雷·尾句（需亲疏≥35） | ✓ |
| 10 | `zhao` | 赵阈 | plaza | 可涨（通用+专属触点22） | 11 | 2（shicheng、dingming） | 12 / 9 | △ 雷·尾句；推·正文点名 | ✓ |
| 11 | `qingwu` | 青梧 | map | 可涨（通用+专属触点18） | 10 | 3（herbhelp、parcel、dongshou） | 5 / 5 | △ 雷·尾句（需亲疏≥35） | ✓ |
| 12 | `zongzhu` | 掌门 | plaza | 可涨（通用+专属触点3） | 0 | 1（baishi） | 8 / 2 | ✗ 无 | ✓ |
| 13 | `lib_clerk` | 老执事 | library | 可涨（仅通用：聊天/赠礼/拜访） | 0 | 0 | 4 / 0 | ✗ 无 | ✓ |
| 14 | `measure_elder` | 执尺长老 | plaza | 可涨（仅通用：聊天/赠礼/拜访） | 0 | 0 | 0 / 0 | ✗ 无 | ✓ |
| 15 | `dan_granny` | 丹房婆婆 | alchemy | 可涨（仅通用：聊天/赠礼/拜访） | 0 | 0 | 4 / 0 | ✗ 无 | ✓ |
| 16 | `swordmaid` | 守剑婢 | sword | 可涨（通用+专属触点2） | 0 | 1（oldblade） | 1 / 1 | ✗ 无 | ✓ |
| 17 | `lib_scribe` | 抄书人 | library | 可涨（仅通用：聊天/赠礼/拜访） | 0 | 0 | 0 / 0 | ✗ 无 | ✓ |
| 18 | `fu_shopgirl` | 符摊小妹 | plaza | 可涨（仅通用：聊天/赠礼/拜访） | 0 | 0 | 0 / 0 | ✗ 无 | ✓ |
| 19 | `steward` | 红姑 | plaza | 可涨（仅通用：聊天/赠礼/拜访） | 0 | 0 | 0 / 0 | ✗ 无 | ✓ |
| 20 | `elder_su` | 苏持 | plaza | 可涨（仅通用：聊天/赠礼/拜访） | 0 | 0 | 0 / 0 | ✗ 无 | ✓ |
| 21 | `herb_keeper` | 姜蘅 | alchemy | 可涨（仅通用：聊天/赠礼/拜访） | 0 | 0 | 0 / 0 | ✗ 无 | ✓ |
| 22 | `sweeper` | 阿拾 | gate | 可涨（仅通用：聊天/赠礼/拜访） | 0 | 0 | 0 / 0 | ✗ 无 | ✓ |
| 23 | `smith` | 石大壮 | sword | 可涨（仅通用：聊天/赠礼/拜访） | 0 | 0 | 0 / 0 | ✗ 无 | ✓ |
| 24 | `elder_03` | 执法长老 | plaza | 有限（不在人物栏；内容乐观上限 156） | 4 | 2（baoshu、pojie） | 8 / 8 | ✗ 无 | ✗ |
| 25 | `lv_02` | 沈红绡 | plaza | 有限（不在人物栏；内容乐观上限 75） | 3 | 1（daihua） | 2 / 2 | ✗ 无 | ✗ |
| 26 | `lv_04` | 师叔 | plaza | 有限（不在人物栏；内容乐观上限 71） | 4 | 1（jiuan） | 1 / 1 | ✗ 无 | ✗ |
| 27 | `w_01` | 小弟子 | plaza | 有限（不在人物栏；内容乐观上限 12，交心/生死之交不可达） | 3 | 0 | 16 / 15 | ✗ 无 | ✗ |
| 28 | `w_03` | 山脚阿婆 | gate | 有限（不在人物栏；内容乐观上限 73） | 1 | 1（liudeng） | 4 / 4 | ✗ 无 | ✗ |
| 29 | `w_04` | 农妇 | gate | 有限（不在人物栏；内容乐观上限 10，交心/生死之交不可达） | 2 | 0 | 0 / 0 | ✗ 无 | ✗ |
| 30 | `w_05` | 落魄散修 | plaza | 有限（不在人物栏；内容乐观上限 0，交心/生死之交不可达） | 2 | 0 | 0 / 0 | ✗ 无 | ✗ |
| 31 | `w_06` | 说书人 | plaza | 有限（不在人物栏；内容乐观上限 121） | 2 | 2（huaben、gaikou） | 2 / 2 | ✗ 无 | ✗ |
| 32 | `w_07` | 魔道女子 | realm | 有限（不在人物栏；内容乐观上限 55，交心/生死之交不可达） | 1 | 1（wailu） | 2 / 2 | ✗ 无 | ✗ |
| 33 | `w_08` | 哑剑客 | sword | 有限（不在人物栏；内容乐观上限 79） | 3 | 1（yajian） | 3 / 3 | ✗ 无 | ✗ |
| 34 | `w_09` | 盲厨子 | plaza | 有限（不在人物栏；内容乐观上限 128） | 3 | 2（yifan、liuhua） | 3 / 3 | ✗ 无 | ✗ |
| 35 | `w_10` | 小童 | forest | 有限（不在人物栏；内容乐观上限 0，交心/生死之交不可达） | 2 | 0 | 1 / 0 | ✗ 无 | ✗ |
| 36 | `w_11` | 妖修少年 | forest | 有限（不在人物栏；内容乐观上限 2，交心/生死之交不可达） | 2 | 0 | 1 / 1 | ✗ 无 | ✗ |
| 37 | `w_12` | 游方老道 | gate | 有限（不在人物栏；内容乐观上限 0，交心/生死之交不可达） | 4 | 0 | 0 / 0 | ✗ 无 | ✗ |
| 38 | `w_13` | 商队女子 | gate | 有限（不在人物栏；内容乐观上限 1，交心/生死之交不可达） | 3 | 0 | 1 / 1 | ✗ 无 | ✗ |
| 39 | `w_14` | 面具客 | realm | 有限（不在人物栏；内容乐观上限 0，交心/生死之交不可达） | 2 | 0 | 0 / 0 | ✗ 无 | ✗ |
| 40 | `w_15` | 游方僧 | gate | 有限（不在人物栏；内容乐观上限 0，交心/生死之交不可达） | 3 | 0 | 0 / 0 | ✗ 无 | ✗ |

## 3. 「只出场一次」与零出场名单

### 3.1 事件层只出场 1 次：4 人

判定：全卡片池里 `who===本人` 或对本人加亲疏的事件恰好 1 张。

| id | 姓名 | 那 1 张 | 另有 | 备注 |
|---|---|---|---|---|
| `swordmaid` | 守剑婢 | `lg_oldblade_open`（账本开头卡） | 链 `oldblade`（有 2 幕回响） | 事件层 1 次，但链条会再出现 2 次 |
| `lv_04` | 师叔 | `lg_jiuan_open`（账本开头卡） | 4 条心事 | 事件层 1 次，心事层不薄 |
| `w_11` | 妖修少年 | `a2e2_yao_name` | 2 条心事、0 链 | **真正的一次性事件人物** |
| `w_13` | 商队女子 | `a2e2_caravan_lost` | 3 条心事、0 链 | **真正的一次性事件人物** |

- **严格“1 张一次性事件卡 + 无链”= 2 人：`w_11`、`w_13`。**
- 若只按“事件层 1 次”口径，= 4 人（上表）。

### 3.2 完全没有可交互事件（`who`/加亲疏 = 0）：16 人

`lib_clerk`、`measure_elder`、`dan_granny`、`lib_scribe`、`fu_shopgirl`、`steward`、`elder_su`、`herb_keeper`、`sweeper`、`smith`、`w_04`、`w_05`、`w_10`、`w_12`、`w_14`、`w_15`。

其中 **10 人连心事、链都是 0**（第一批 10 人）；后 6 人只有心事：
`w_04`（2 心）、`w_05`（2 心）、`w_10`（2 心）、`w_12`（4 心）、`w_14`（2 心）、`w_15`（3 心）。

> 注：`w_10` 的“小童”、`w_01` 的“小弟子”、`w_04` 的“农妇”、`lib_clerk` 的“老执事”、`dan_granny` 的“丹房婆婆”在正文里是泛称，含提及数会虚高；例如 `e_rain` 的“同路的小童”不是 `w_10`。因此 §2 的“可交互”列才是硬口径。

### 3.3 只在心事里出现、没有事件/链：5 人

`w_04` 农妇、`w_05` 落魄散修、`w_12` 游方老道、`w_14` 面具客、`w_15` 游方僧。

## 4. W4 新人 8 位覆盖缺口

| id | 姓名 | 词条 | 心事 | 账本链 | 卡片点名 | 结局 | 缺口条数 | 关键证据 |
|---|---|---|---|---|---|---|---|---|
| `elder_su` | 苏持 | ✓ | 0 | 0 | 0 | ✗ | **4** | 档案在 `data_people_ext3.js`；心事/链/卡片均 0 |
| `herb_keeper` | 姜蘅 | ✓ | 0 | 0 | 0 | ✗ | **4** | 同上；alchemy 场景 |
| `sweeper` | 阿拾 | ✓ | 0 | 0 | 0 | ✗ | **4** | 同上；gate 场景 |
| `smith` | 石大壮 | ✓ | 0 | 0 | 0 | ✗ | **4** | 同上；sword 场景 |
| `noble_lady` | 洛清 | ✗ | 0 | 0 | 0 | ✗ | **5** | `data_people_ext4.js:15-16` 空导出 |
| `red_blade` | 宋绫 | ✗ | 0 | 0 | 0 | ✗ | **5** | 同上 |
| `painter` | 顾青 | ✗ | 0 | 0 | 0 | ✗ | **5** | 同上；另有 `d_gu` 顾青同名待拍板 |
| `night_walker` | 阿九 | ✗ | 0 | 0 | 0 | ✗ | **5** | 同上 |

- **逐人缺口：前 4 人各 4 条（心事/链/卡片/结局），后 4 人各 5 条（再加“无词条”），合计 36 条。**
- 三个横向问题：
  - **有词条没心事：4 人**（`elder_su`/`herb_keeper`/`sweeper`/`smith`；另 4 人连词条也没有）。
  - **有心事没链：0 人**——8 人连 1 条心事都没有，谈不上“有心事没链”。
  - **进不了任何结局：8/8**。
- 不是单纯“漏交”：`docs/lore/cast-and-chains-w4.md:21-28` 对这 8 人的设计就是“无专属心事 / 无本人新链”，只做主线交叉见证；但设计稿列的 21 个 `q2_*` 挂接点里 **10 个在源码不存在**（`q2_03_water`、`q2_16_tax`、`q2_24_oldcase`、`q2_14_pill`、`q2_18_fire`、`q2_30_shoes`、`q2_34_heir`、`q2_07_wound`、`q2_27_name`、`q2_29_tribprep`），现存 11 个也 **0 处点名这 8 人**。所以即便把 N-16 交齐，8 人在运行时仍是“有卡、无线、无结局”。

## 5. 结局可达性：为什么 40 人全部为“✗ / △”

- **12 类结局**（`src/life.js:7145`）：碑、还、推、回、无名、雷、出、账、井、灯、魔、传。
  - `出` 由 `flags.departed`；`井`/`灯` 由 `well_guard`/`lamp_keeper`；`魔` 由 `karma≥6 + darkTrack`；`账` 由 `dirtyOf()`；`碑/无名/推/回` 由 `story.flags.resolve`；`雷` 由渡劫失败；`传` 由 `l.disciple`。**没有一条读 `PEOPLE` 的 id。**
  - 「推」正文点名赵阈（`src/life.js:7272`）、「灯」正文点名守台老人（`src/life.js:7234`）是**静态文案**，不构成条件分支、不读亲疏。
- **唯一人物挂钩**：`alliesOf()`（`src/life.js:1256-1261`）遍历 `NPCS` 的 11 个老 id（`shen/chen/nvzi/laozu/zhao/xiao/fu/baitang/jiangyi/peiqi/qingwu`），`l.npc>=2` 才在「雷」尾句出现。W3/W4 的 12 位新固定人物不在此表，**0/12 可进**。
- **命里人 5 类结局**（`data_fate.js:232`）只对 `l.fate.id`（每世随机 `folk` 的 `f0..f6`）生效；固定人物即使亲疏 100，也不会成为命里人。
- **重名风险**：`NAMES_M/NAMES_F`（`src/life.js:7458-7459`）含 `沈三/陈执事/赵阈/小满`，与 `PEOPLE` 同名。`makeFolk()`（`src/life.js:7542`）没有排除固定人物名；`normalizeAdmirer()` 只处理 player/folk 内部重名。实际后果：同一世人物栏里有固定沈三，命里人候选里又可能抽到另一个“沈三”，两边亲疏不互通。**待 lead 定：folk 名池是否排除 `PEOPLE` 姓名，或明确同名即同一人。**

## 6. 人物栏/图鉴缺口（17 人）

- `codex.js:73` 的 `CAST = PEOPLE_ORDER.map(...)`，所以图鉴「众生/知己/生死之交」只收录 23 人；17 位 cast 池人物（`lv_02`、`elder_03`、`lv_04`、`w_01`…`w_15`）即使在本世 `state.cast` 里露过面，也不进图鉴。
- 年度“去访一个人”的 `knownPerson()` 只遍历 `PEOPLE_ORDER`（`src/life.js:9785-9791`），17 人无法被常规拜访；`talkTo`/`giveGift` 也只在人物栏可见时可点。因此这 17 人的亲疏只能靠内容触点。
- 实际后果：**10/17 乐观上限 <60**（`w_01` 12、`w_04` 10、`w_05` 0、`w_07` 55、`w_10` 0、`w_11` 2、`w_12` 0、`w_13` 1、`w_14` 0、`w_15` 0）——「交心」「生死之交」两档对他们不可达；只有 `lv_02` 75、`elder_03` 156、`lv_04` 71、`w_03` 73、`w_06` 121、`w_08` 79、`w_09` 128 能过 60。

## 7. 给 lead 的补线建议（按投入产出比）

### 7.1 先排除“已有派单、不要重复补”的人

`steward`（C-18 `data_ledger_ext18.js:27` 空）、`lib_clerk`（C-19 `ext19:27`）、`measure_elder`（C-20 `ext20:27`）、`dan_granny`（C-21 `ext21:27`）、`lib_scribe`（C-22 `ext22:27`）——这 5 人已有链卡派单，`MINDS_EXT5`（M-06，`data_mind_ext5.js:10` 空）还欠 8 条 W3 新人二段线。**先把这些空槽交掉，比新开人更省。**

### 7.2 补线优先级

| 排名 | 人 | 补什么 | 为什么 ROI 高 | 风险/避让 |
|---|---|---|---|---|
| 1 | `herb_keeper` 姜蘅 | **1 条心事 + 1 条账本链** | 档案/立绘/人物栏全就绪；alchemy 场景已有 `chen`（丹炉）、`dan_granny`（旧炉）、`qingwu`（采药/还药），但“灵植/种子/土壤”是空轴；可复用 `visit_alchemy`、`herb` 计数键 | 避开 `qingwu` 的 `herbhelp`（还药）与 `mx_xiao_ledger`（药圃失窃）；写“七株药的去处/土壤或种子异常” |
| 2 | `smith` 石大壮 | **1 条心事 + 1 条账本链** | 剑冢场景有 `nvzi`（守剑）、`swordmaid`（旧刃），但“修剑/炉锤/赔剑”是空轴；与 `w_08` 哑剑客的磨刀石可自然串线 | 不要把 `C-17` 的 `swordmaid` `who` 改成 `smith`；不要直接加渡劫率 |
| 3 | `elder_su` 苏持 | **先 1 条心事；链缓开** | 档案 588 字、`a_02.png`、plaza、人物栏全就绪；戒律堂是强设定 | 与 `elder_03`（执法长老，已有 2 链 `baoshu/pojie`、4 心事、8 卡片）职权重叠；`REPORT_S-15` 已提“苏持与 elder_03 职权未统一”。**待 lead 定分工后再写链**，否则两条执法链撞车 |
| 4 | `sweeper` 阿拾 | **1 条低值短心事，暂不开链** | gate 场景、档案就绪；适合传话/找物 | 与 `xiao` 已有 `sweep` 链、`w_01` 小弟子重叠；开链会撞“扫阶/名册”题材 |
| 5 | `fu_shopgirl` 符摊小妹 | **并入 `fu` 符摊线作配角，不单独开链** | 已有 0 内容，但 `fu`（卖符的人）已有 12 心/1 链/13 卡片，单独开符摊链重复 | 用 `party` 或 `after` 挂到 `fuzhang`，比新链便宜 |
| 6-8 | `noble_lady`/`red_blade`/`painter`/`night_walker` | **先交 N-16 整卡（4 人档案），再谈心心** | 现在连 `PEOPLE` 词条都没有，任何补线都落不了地 | `painter` 顾青与 `DISCIPLES.d_gu` 顾青同名（`docs/lore/main-quest-3.md:337`），**先拍板是否同一人**；`noble_lady` 的 `c_06.png` 与师叔旧图登记错位（`cast-and-chains-w4.md:85`） |

### 7.3 补线前的前置条件

- **10 个 `q2_*` 挂接点不存在**（见 §4）。要么补主线卡，要么把设计稿改挂到现存节点（`q2_01_rice`/`q2_02_wall`/`q2_04_letter`/`q2_06_ledger`/`q2_12_errand`/`q2_15_grave`/`q2_17_visitor`/`q2_19_stolen`/`q2_22_trade`/`q2_26_offer`/`s02_broom`）；否则心事/链写了也不会在对应剧情点开口。
- **W4 8 人按现设计本来就没有专属心事/链**。若 lead 接受“只做见证人”，那本卡的建议降级为“只补 1 条心事，不补链”；若不接受，需要先改 `cast-and-chains-w4.md` 的设计口径，再派 M/C 卡。

## 8. 自检原始输出

```text
$ git log -1 --format='%H %s'
432bc85... content(w4): 合入 C-16 最终 / C-17 / N-15 4/4 + 回执（R-C-16/C-17/N-15）+ W4 二轮派单（DISPATCH_W4_ROUND2）

$ node -e "import('./src/life.js').then(m=>console.log(...))"
{"people":40,"order":23,"minds":183,"events":550,"openers":34,"returnsChains":38}

$ node out/A-23/summary.mjs
ZERO 10 lib_clerk(老执事)、measure_elder(执尺长老)、dan_granny(丹房婆婆)、lib_scribe(抄书人)、fu_shopgirl(符摊小妹)、steward(红姑)、elder_su(苏持)、herb_keeper(姜蘅)、sweeper(阿拾)、smith(石大壮)
MENTION_ONLY 2 lib_clerk(老执事)、dan_granny(丹房婆婆)
ONE_CARD 0
ONE_WITH_CHAIN 1 swordmaid(守剑婢)
ONLY_MIND 5 w_04(农妇)、w_05(落魄散修)、w_12(游方老道)、w_14(面具客)、w_15(游方僧)

$ node out/A-23/summary2.mjs
eventWho==1: 4 swordmaid(守剑婢):1链/0心、lv_04(师叔):1链/4心、w_11(妖修少年):0链/2心、w_13(商队女子):0链/3心
eventWho==0: 16 lib_clerk(老执事)…w_15(游方僧)

$ node -e "check q2 refs"
elder_su q2_03_water:✗ q2_16_tax:✗ q2_24_oldcase:✗ q2_26_offer:✓
herb_keeper q2_12_errand:✓ q2_14_pill:✗ q2_18_fire:✗
sweeper s02_broom:✓ q2_01_rice:✓ q2_06_ledger:✓ q2_30_shoes:✗ q2_34_heir:✗
smith q2_07_wound:✗ q2_19_stolen:✓ q2_29_tribprep:✗
noble_lady q2_17_visitor:✓ q2_22_trade:✓ q2_27_name:✗
red_blade q2_19_stolen:✓ q2_22_trade:✓ q2_26_offer:✓
painter q2_02_wall:✓ q2_15_grave:✓ q2_27_name:✗ q2_30_shoes:✗ q2_34_heir:✗
night_walker q2_04_letter:✓ q2_19_stolen:✓ q2_22_trade:✓ q2_26_offer:✓

$ node -e "scan 8 W4 names in all card pools"
苏持 — / 姜蘅 — / 阿拾 — / 石大壮 — / 洛清 — / 宋绫 — / 顾青 — / 阿九 —

$ node -e "folk 名与 PEOPLE 重名"
folk名与PEOPLE重名: 沈三,陈执事,赵阈,小满
```

空槽证据（行号）：

```text
src/data_people_ext4.js:15-16   PEOPLE_EXT4 = {}; PEOPLE_ORDER_EXT4 = [];
src/data_mind_ext5.js:10        MINDS_EXT5 = [];
src/data_mind_ext6.js:10        MINDS_EXT6 = [];
src/data_mind_ext7.js:10        MINDS_EXT7 = [];
src/data_mind_ext8.js:10        MINDS_EXT8 = [];
src/data_mind_ext9.js:10        MINDS_EXT9 = [];
src/data_ledger_ext18.js:27/31  LEDGER_OPENERS_EXT18 = []; LEDGER_RETURNS_EXT18 = {};
src/data_ledger_ext19.js:27/31  …EXT19 同
src/data_ledger_ext20.js:27/31  …EXT20 同
src/data_ledger_ext21.js:27/31  …EXT21 同
src/data_ledger_ext22.js:27/31  …EXT22 同
src/data_ledger_ext23.js:27/31  …EXT23 同
src/data_ledger_ext24.js:27/31  …EXT24 同
src/data_ledger_ext25.js:27/31  …EXT25 同
src/data_events_ext9.js:19      EVENTS_EXT9 = []
src/data_events_ext10.js:19     EVENTS_EXT10 = []
src/data_events_ext11.js:19     EVENTS_EXT11 = []
src/data_events_ext12.js:19     EVENTS_EXT12 = []
src/data_events_ext13.js:19     EVENTS_EXT13 = []
src/data_events_ext14.js:19     EVENTS_EXT14 = []
```

## 9. 改动文件清单与未做的事

- 新增：`docs/handoff/REPORT_A-23.md`、`deliver/A-23/matrix.md`、`deliver/A-23/matrix.csv`、`deliver/A-23/evidence.json`、`deliver/A-23/audit-a23.mjs`。
- `src/` **零改动**（`git status --short` 只显示 `deliver/A-23/` 与报告）。
- 未做：不改任何源码；不跑 `audit-story`（缺素材会崩）；不跑 3000 世（A-17）；不跑 `build-*`/`vite`/`release-check`/`publish.sh`；不部署、不 push 到 `main`/`assist`。
- **待 lead 定**：
  1. `elder_su` 与 `elder_03` 的职权分工（决定第 3 优先是否转正）。
  2. `painter` 顾青是否 = `DISCIPLES.d_gu` 顾青（重名，影响 N-16 文案）。
  3. 随机 `folk` 名池是否排除 `PEOPLE` 姓名（沈三/陈执事/赵阈/小满 重名）。
  4. W4 8 人是否接受“只做见证、不补专属链”的设计；若不接受，需先改 `cast-and-chains-w4.md` 再派卡。
```
