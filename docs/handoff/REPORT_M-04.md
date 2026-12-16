# REPORT_M-04 · 第二/三幕长线链式心事（+20 条）

## 给用户的三行话（请用户转给 lead）
- 交了：`src/data_mind_ext3.js`，20 条 `mx3_` 心事，10 组「起头 → `after` 前一条」二段线，全部 `when` ≥40 岁；每条都接在一笔旧账后面，第二件带真实代价（玉 / 符 / 丹 / 药）。
- 自检：`node --check` 通过；`node scripts/validate-content.mjs` ERROR 0 / WARN 2（均为旧账）；`node scripts/sim-events.mjs 40` 不崩、退出 0；另用临时脚本把 10 组「应下→做条件→交差→接下一件」逐条走通。
- 想请 lead 定：N-06/N-07 的 8 位新人尚未进仓库，本包只用现有 28 人；其中 `elder_03 / lv_02 / lv_04 / w_09 / w_12` 不在 `life.NPCS`，界面可能回显 id（M-03 已报过的同一问题，按 RULINGS Q3 等 K 轨修）。

## 0. 首轮核对修正（2026-12-15）
- 首轮核对用 `mx3_` 前缀数到 24 个唯一 id，其中 **20 个是心事条目，4 个是 `keepsake.id`**（当票 / 旧缠绳 / 空罐 / 带槽碎石）。不是 12 组，也没有多写 2 组。
- 已把这 4 个 `keepsake.id` 从 `mx3_keep_*` 改为 `mx3k_*`，现在 `grep "id: 'mx3_"` 得到 **20 个条目 / 10 组**，与卡面 +20 条一致；心事内容一条未删。
- 本修正不动 `need / after / next / pay / due`，只改 keepsake 的内部 id；首轮存档里还没有这批 keepsake，改名不影响旧档。

## 1. 交付范围与「第一版待反馈」
- **第一版待反馈 = 第 1–4 条**（沈三、守剑人各一组二段线）。这 4 条的手感、旧账写法、代价力度若需改，后 16 条按同一口径回改。
- 第 5–20 条为同一手感的续写，已一并落盘，不等反馈。

## 2. 逐条清单（20 条 / 10 组）

| # | id | 人物 | 场景 | after | need / cost | due | weight | 标题 |
|---|---|---|---|---|---|---|---|---|
| 1 | `mx3_shen_lodging` | 沈三 `shen` | map | `mx_shen_roll` | visit_map 1 | 8 | 5 | 三个月的房钱 |
| 2 | `mx3_shen_sheath` | 沈三 `shen` | map | `mx3_shen_lodging` | visit_map 1；cost 玉 1 | 10 | 4 | 鞘押在柜上 |
| 3 | `mx3_nvzi_owner` | 守剑人 `nvzi` | sword | `mx_nvzi_leave` | visit_sword 1 | 8 | 6 | 认剑的人 |
| 4 | `mx3_nvzi_trial` | 守剑人 `nvzi` | sword | `mx3_nvzi_owner` | visit_sword 1 + battle 1；cost 符 1 | 10 | 5 | 碑前对一次 |
| 5 | `mx3_xiao_deadroot` | 小满 `xiao` | forest | `mx_xiao_share` | visit_forest 1 | 8 | 5 | 种死的那一垄 |
| 6 | `mx3_xiao_makeup` | 小满 `xiao` | forest | `mx3_xiao_deadroot` | herb 2 + visit_forest 1；cost 药 2 | 10 | 4 | 赔一垄 |
| 7 | `mx3_qingwu_door` | 青梧 `qingwu` | map | `mx_qingwu_sand` | visit_map 1 | 8 | 4 | 收沙的人搬走了 |
| 8 | `mx3_qingwu_half` | 青梧 `qingwu` | map | `mx3_qingwu_door` | visit_map 1；cost 玉 1 | 10 | 4 | 剩下一半 |
| 9 | `mx3_jiangyi_ransom` | 绛衣 `jiangyi` | realm | `mx_jiangyi_return` | visit_realm 1 | 8 | 5 | 赎金 |
| 10 | `mx3_jiangyi_balance` | 绛衣 `jiangyi` | realm | `mx3_jiangyi_ransom` | visit_realm 1；cost 玉 1 | 10 | 4 | 补那一块 |
| 11 | `mx3_elder_wood` | 执法长老 `elder_03` | forest | `mx2_elder_rule` | visit_forest 1 | 8 | 5 | 戒尺的木料 |
| 12 | `mx3_elder_ruler` | 执法长老 `elder_03` | plaza | `mx3_elder_wood` | visit_plaza 1；cost 玉 1 | 10 | 5 | 新尺旧缝 |
| 13 | `mx3_lv04_number` | 师叔 `lv_04` | library | `mx2_lv04_cover` | copy 1 | 8 | 4 | 腰牌上的号 |
| 14 | `mx3_lv04_name` | 师叔 `lv_04` | map | `mx3_lv04_number` | visit_map 1；cost 丹 1 | 10 | 4 | 名册上的空位 |
| 15 | `mx3_lv02_wall` | 沈红绡 `lv_02` | plaza | `mx2_lv02_slip` | visit_plaza 1 | 8 | 5 | 墙上的名字 |
| 16 | `mx3_lv02_interest` | 沈红绡 `lv_02` | map | `mx3_lv02_wall` | visit_map 2；cost 玉 1 | 10 | 4 | 月底的利 |
| 17 | `mx3_w09_pot` | 盲厨子 `w_09` | plaza | `mx2_w09_salt` | visit_plaza 1 | 8 | 4 | 那口旧锅 |
| 18 | `mx3_w09_meal` | 盲厨子 `w_09` | map | `mx3_w09_pot` | visit_map 1；cost 药 1 | 10 | 4 | 还一顿饭 |
| 19 | `mx3_w12_wrong` | 游方老道 `w_12` | map | `mx2_w12_hex` | visit_map 1 | 8 | 4 | 算错的那一卦 |
| 20 | `mx3_w12_wait` | 游方老道 `w_12` | gate | `mx3_w12_wrong` | visit_gate 1；cost 符 1 | 10 | 4 | 山门等一夜 |

## 3. 逐线说明（旧账是什么、代价落在哪）
- **沈三 `sheninn`**：`mx_shen_roll` 里名字后面添了「除名」；这一线写他下山后的房钱。鞘押在客栈柜上，赎回来要一块玉；他要的只是鞘里那根旧绳。代价：玉，鞘归你，人没回来拿。
- **守剑人 `nvzihilt`**：`mx_nvzi_leave` 里她拔走一柄剑；这一线原主的徒弟来认剑。碑上没有那个名字，只能碑前比一场。代价：一张符、一场斗；剑插回土里，谁也没拿走。
- **小满 `xiaoroot`**：`mx_xiao_share` 把老根分给山下；这一线有一户种死了。她拿两株药苗去补，不说是赔。代价：两株药；那户人家只从门缝里接走半截烂根。
- **青梧 `qingwushell`**：`mx_qingwu_sand` 那罐沙是替人捎的；收沙的人搬走了。沙倒在空门口，剩一半倒进溪里，沉一块玉做记号。代价：一块玉；罐子空了，她给你。
- **绛衣 `jiangyijade`**：`mx_jiangyi_return` 讨回丑玉；这一线写赎回它还差一块。玉补进封门石缝，不再归她。代价：一块玉；门里没有风。
- **执法长老 `elderruler`**：`mx2_elder_rule` 的裂戒尺；这一线揭出槐木是她当年私砍的，账没还。找一截断枝做新尺，裂缝留着不补。代价：一块玉；新尺不上漆。
- **师叔 `lv04badge`**：`mx2_lv04_cover` 的旧腰牌；这一线号对不上内门名册。查清后把牌还回去，管事的说早注销了。代价：一颗丹；他站在门外，没进去。
- **沈红绡 `lv02interest`**：`mx2_lv02_slip` 的赌坊欠条；这一线本钱还了、利息没还，名字被写到墙上。陪她去划掉。代价：一块玉；划到最后一笔她先走了。
- **盲厨子 `w09pot`**：`mx2_w09_salt` 的斋堂汤；这一线斋堂换锅，旧锅要还山下铁匠铺。锅还了，铁匠留饭，他让你带一包盐去。代价：一株药；桌上只有一碗汤。
- **游方老道 `w12hex`**：`mx2_w12_hex` 的卦摊；这一线他承认二十年前算错一卦，一个货郎走错了路。去山门旧路看一趟，再在门洞下等一夜。代价：一张符；天亮没人，他说等过了就不欠了。

## 4. 条数 / 分布 / 合法性核对
```
条数 20
场景分布 {"map":8,"sword":2,"forest":3,"realm":2,"plaza":3,"library":1,"gate":1}
id 唯一 20（`mx3_` 条目 20；4 个 keepsake 已改用 `mx3k_`，不计入）
need keys visit_map,visit_sword,battle,visit_forest,herb,visit_realm,visit_plaza,copy,visit_gate
npc shen,nvzi,xiao,qingwu,jiangyi,elder_03,lv_04,lv_02,w_09,w_12
链数 10 二段数 10
due 范围 8 - 10
正文字数范围 120 - 132
keepsake 4
与包外标题重复 0
```
- `need.key` 全部在 14 种白名单内；`npc` 全部是 `PEOPLE` 现有 28 人；`after` / `next` 全部指向存在的 id；`scene` 全部合法。
- `pay.bond` 1–2、`merit` 5–8，无 karma；`keepsake` 4 件（沈三当票、守剑人旧缠绳、青梧空罐、绛衣带槽碎石），都挂在 `NPCS` 内的核心人物上，不会出现 `from` 回显 id。
- 每条总数 120–132 字（`say` + `call` + `pay.log`），避开排比、总结式抒情与「仿佛/像是/命运」类词。

## 5. 自检原始输出

```
$ node --check src/data_mind_ext3.js
(no output = pass)

$ node scripts/validate-content.mjs
================================================================
灵墟 · 内容统一校验（K-03）
================================================================
事件 474 · 心事 155 · 账本开头 26 · 回响链 30 · 人物 28

-- 1. 事件卡 EVENTS --
   [PASS] 474 项 · id 唯一 474 / 标题重复 1 · 错误 0 · 提示 1
-- 2. 心事 MINDS --
   [PASS] 155 项 · id 唯一 155 · 错误 0 · 提示 0
-- 3. 人物 PEOPLE --
   [PASS] 28 项 · PEOPLE_ORDER 11 人 / NPCS 11 人 · 错误 0 · 提示 0
-- 4. 因果链 · 结构 --
   [PASS] 30 项 · 开头 26 张 / 回响 30 链 · three-act 23 · legacy-single 4 · branched 3 · 错误 0 · 提示 1
-- 5. 因果链 · 运行时闭合 --
   [PASS] 26 项 · 模拟 26 条 / 44 个开头选项 · 错误 0 · 提示 0
-- 6. 扩展包接线 / id 前缀 --
   [PASS] 36 项 · ext 开头 18 / ext 链 18 · 错误 0 · 提示 0
-- 7. 数值阈值 / log 类型 --
   [PASS] 1459 项 · 扫描 1459 个 fx · 硬上限 {"favor":20,"merit":30,"lingshi":100,"spendLingshi":100,"span":5,"trib":0.1,"intent":10,"wu":5}

-- 问题明细 --
   [WARN] EVENTS — 标题重复 2 次：「丹房起火」
   [WARN] LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔（brief 建议 ≥2）
...
================================================================
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
================================================================

$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 63，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```

补充：临时脚本逐组跑 `mindOffer → mindReady → mindFinish → next → mindFinish`（脚本在 `/tmp/m04-check-minds.mjs`，不提交）。10 组结果均为 `offer/ready1/finish1/next/afterGate/finish2/done = true`：

```
{"chain":"sheninn","first":"mx3_shen_lodging","second":"mx3_shen_sheath","offer":true,"ready1":true,"finish1":true,"next":true,"afterGate":true,"finish2":true,"done":true}
{"chain":"nvzihilt","first":"mx3_nvzi_owner","second":"mx3_nvzi_trial","offer":true,"ready1":true,"finish1":true,"next":true,"afterGate":true,"finish2":true,"done":true}
{"chain":"xiaoroot","first":"mx3_xiao_deadroot","second":"mx3_xiao_makeup","offer":true,"ready1":true,"finish1":true,"next":true,"afterGate":true,"finish2":true,"done":true}
{"chain":"qingwushell","first":"mx3_qingwu_door","second":"mx3_qingwu_half","offer":true,"ready1":true,"finish1":true,"next":true,"afterGate":true,"finish2":true,"done":true}
{"chain":"jiangyijade","first":"mx3_jiangyi_ransom","second":"mx3_jiangyi_balance","offer":true,"ready1":true,"finish1":true,"next":true,"afterGate":true,"finish2":true,"done":true}
{"chain":"elderruler","first":"mx3_elder_wood","second":"mx3_elder_ruler","offer":true,"ready1":true,"finish1":true,"next":true,"afterGate":true,"finish2":true,"done":true}
{"chain":"lv04badge","first":"mx3_lv04_number","second":"mx3_lv04_name","offer":true,"ready1":true,"finish1":true,"next":true,"afterGate":true,"finish2":true,"done":true}
{"chain":"lv02interest","first":"mx3_lv02_wall","second":"mx3_lv02_interest","offer":true,"ready1":true,"finish1":true,"next":true,"afterGate":true,"finish2":true,"done":true}
{"chain":"w09pot","first":"mx3_w09_pot","second":"mx3_w09_meal","offer":true,"ready1":true,"finish1":true,"next":true,"afterGate":true,"finish2":true,"done":true}
{"chain":"w12hex","first":"mx3_w12_wrong","second":"mx3_w12_wait","offer":true,"ready1":true,"finish1":true,"next":true,"afterGate":true,"finish2":true,"done":true}
pairs 10 pass true
```

## 6. 与既有内容的对照（先 grep，再写）
- 读过：`src/data_mind.js` 全 57 条、`src/data_mind_ext.js` 24 条（M-02）、`src/data_mind_ext2.js` 18 条（M-03）、`src/data_people.js` 28 人、`src/life.js` 的 `mindTick / mindSceneCall / mindOffer / mindFinish`。
- 程序化核对：20 条 id 全局唯一；title 与包外 135 条零重复；`after` / `next` 全存在；need key 全合法；npc 全存在；scene 全合法。
- 刻意避开：陈执事炉火/炉灰（M-02 `chenfire`）、守剑人少三块碑/修路（M-02、旧链）、小满药圃少七株/分根（只承接分根的后果，不重写分根）、白棠比剑/南下、裴七守夜/火镰、卖符赊账/不收钱、赵阈碑文、绛衣封门吹灯（只承接讨回丑玉的后果）、青梧看海（只承接那罐沙）、沈三丢剑/除名（只写除名后的房钱）。
- 刻意换题：执法长老没用「旧案/案宗」——`data_ledger_ext6.js` 已写师叔旧案；改成「私砍槐木、裂尺重做」。沈红绡没用「欠条」当标题——M-03 已有一张欠条；这条写利息与墙上的名字。
- 没用 `chen / zhao / laozu`：三人分别在 41 / 33 / 49 岁离山或身死，40 岁后的心事会被 `isGone` 过滤；改用 40 岁后仍在山的 10 人。

## 7. 依赖 / 待定
1. **N-06/N-07（新人物）**：本包未用 8 位新人（仓库当前只有 28 人），因此不依赖 N-06/N-07。若 lead 要求「新人物也各接一条」，等 N-06/N-07 合并后再补一组，不动现有 20 条。
2. **非 NPCS 人物显示**：`elder_03 / lv_02 / lv_04 / w_09 / w_12` 在 `PEOPLE` 中，但不在 `life.NPCS`（11 人）。`mindWho / mindSceneCall / mindFinish` 取名字只查 `NPCS`，界面可能回显 id；这是 M-03 §5 已报的同一问题，按 `RULINGS Q3` 等 K 轨改 `personDefOf`。本包按卡要求保留真实 people id。
3. **`gate` 场景**：`mx3_w12_wait` 用 `scene: 'gate'`（校验器允许）。M-02/M-03 为稳妥都落到了 `map`；若 lead 希望统一，改成 `map` 一行即可，但「山门等一夜」在 gate 更顺。
4. **前置深度**：起头卡的 `after` 多为 M-02 第二件或 M-03 单条，需要前置完成才开口，属于长线设计；若实测太稀，可把 `when` 从 40/45 下调到 36/42，或把 `after` 改成旧链末条。
5. **M-05 避让**：M-05 若也写 `w_09 / w_12 / lv_02 / lv_04 / elder_03`，请避开本包这 5 条旧账（房钱、赌坊利息、腰牌号、旧锅、算错卦）。
6. **数值**：`pay.bond` 1–2、`merit` 5–8，无 karma；`cost` 用玉 4 / 药 3 / 符 2 / 丹 1（按条目分布），没有寿元、道行、灵石改动。

## 8. 文件清单 / 提交
- 改动文件：`src/data_mind_ext3.js`（20 条，339 行新增）
- 报告文件：`docs/handoff/REPORT_M-04.md`
- 未改：`src/data_mind.js`、`src/life.js`、`src/scenes.js`、其它 ext、`dist/assets/public/发布脚本`
- 分支：`deliver/M-04`
- 代码提交：`73610a45e101ab5c60fbbcb3a47860b7d6862744`（`feat(M-04): +20 条第二/三幕长线链式心事`）
- 首轮核对修正提交：`ad37f36575eac9025a23ad07b9b7a06f9c983de6`（keepsake id 改 `mx3k_`，`mx3_` 条目回到 20）
- 最终条数：**20 条 / 10 组**；`mx3_` 唯一 id 20；4 个 keepsake 用 `mx3k_`
- 报告提交：本文件所在提交（在首轮修正提交之后）
