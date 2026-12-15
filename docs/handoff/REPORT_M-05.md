# REPORT_M-05 · 结局前 / 大限前心事（主体 +16 条；附 12 条额外产出）

## 给用户的三行话（请用户转给 lead）
- 交了：`src/data_mind_ext4.js`，**M-05 主体 16 条** `mx4_`（70 岁后、`!state.tribulation` 渡劫前；放下 / 托付 / 见最后一面），前 4 条标「第一版待反馈」。
- 原 12 条 30 岁前「提前响」没有删，已移到文件末尾作**额外产出**，报告单列，不混在 M-05 主体里。
- 自检：`node --check` 通过；`validate-content` ERROR 0 / WARN 2（旧账）；`sim-events 40` 退出 0；28 条逐条 `mindOffer→mindFinish` 全过（主体 16 / 额外 12）。

## 0. 卡面修正说明
- 上一版把 M-05 理解成「30 岁前提前响」，与卡面「70 岁后 / 渡劫前 / 放下 / 托付 / 见最后一面」不符。本版按卡面重做主体。
- 旧的 12 条未删，移到 `data_mind_ext4.js` 末尾的「附：额外产出」段；`mx4_` 前缀保留，但报告中与主体分开统计。若 lead 不要这批，回执点名后整段删除即可。

## 1. M-05 主体 16 条（第一版待反馈 = 第 1–4 条）

| # | id | 人物 | 场景 | need | 类别 | due | weight | 标题 |
|---|---|---|---|---|---|---|---|---|
| 1 | `mx4_shen_wall` | 沈三 `shen` | plaza | visit_plaza 1 | 放下 | 9 | 5 | 剑挂回墙上 |
| 2 | `mx4_nvzi_name` | 守剑人 `nvzi` | sword | visit_sword 1 | 见最后一面 | 10 | 5 | 刻在碑上 |
| 3 | `mx4_xiao_key` | 小满 `xiao` | forest | visit_forest 1 | 托付 | 8 | 5 | 药圃的钥匙 |
| 4 | `mx4_fu_close` | 卖符的人 `fu` | library | craft_fu 1 | 放下 | 8 | 5 | 收摊 |
| 5 | `mx4_baitang_meal` | 白棠 `baitang` | map | visit_map 1 | 见最后一面 | 9 | 5 | 南边最后一顿饭 |
| 6 | `mx4_jiangyi_door` | 绛衣 `jiangyi` | realm | visit_realm 1 | 托付 | 10 | 5 | 门里的位置 |
| 7 | `mx4_peiqi_flint` | 裴七 `peiqi` | forest | visit_forest 1 | 放下 | 9 | 4 | 火镰埋回去 |
| 8 | `mx4_qingwu_sea` | 青梧 `qingwu` | map | visit_map 1 | 见最后一面 | 10 | 4 | 把罐子送到海边 |
| 9 | `mx4_elder_hang` | 执法长老 `elder_03` | plaza | visit_plaza 1 | 放下 | 9 | 5 | 戒尺挂起来 |
| 10 | `mx4_w01_roster` | 小弟子 `w_01` | plaza | visit_plaza 1 | 托付 | 8 | 5 | 名册最后一页 |
| 11 | `mx4_w03_coal` | 山脚阿婆 `w_03` | gate | visit_gate 1 | 托付 | 9 | 4 | 最后一篮炭 |
| 12 | `mx4_w06_burn` | 说书人 `w_06` | plaza | visit_plaza 1 | 放下 | 9 | 5 | 烧书 |
| 13 | `mx4_w08_bury` | 哑剑客 `w_08` | sword | visit_sword 1 | 放下 | 10 | 5 | 埋剑 |
| 14 | `mx4_w10_fog` | 雾里小童 `w_10` | forest | visit_forest 1 | 见最后一面 | 9 | 4 | 雾散了 |
| 15 | `mx4_w13_lastrun` | 商队女子 `w_13` | gate | visit_gate 1 | 托付 | 9 | 4 | 最后一趟车 |
| 16 | `mx4_w15_bowl` | 游方僧 `w_15` | gate | visit_gate 1 | 托付 | 10 | 5 | 空碗 |

**年龄 / 渡劫条件（16 条统一）**

```js
when: (l, s) => l.year >= 70 && !s.tribulation
```

`state.tribulation` 一旦存在（无论成败），这批心事就不再开口；这是「渡劫前」的硬条件。若 lead 希望渡劫失败后也能补见最后一面，把 `!s.tribulation` 改成 `!(s.tribulation && s.tribulation.ok)` 即可。

## 2. 主体写法（放下 / 托付 / 见最后一面各落在哪）
- **放下（6 条）**：沈三把剑挂回广场的墙；卖符的人收摊烧纸；裴七把火镰埋回界石下；执法长老把新戒尺挂上墙、旧尺垫桌脚；说书人烧掉最后一本编不下去的书；哑剑客把缺口剑埋进剑冢。
- **托付（6 条）**：小满把药圃后门钥匙交给下一任；绛衣托你记住封门里那盏灯的位置；小弟子让你把名字写在名册最后一页；山脚阿婆让你把最后一篮炭提上山；商队女子把算盘交给车队的年轻人；游方僧把空碗留给你。
- **见最后一面（4 条）**：守剑人让你把她的名字刻在碑上；白棠在南边小馆子请你吃最后一顿；青梧走不动了，托你去海边装一罐沙；雾里小童陪你站到雾散。
- 每条都有一个能记住的实物：墙上的钉子、没字的青石、红绳钥匙、没画完的符、南边的剑穗、石缝里的灯油味、薄得透光的火石、门槛下的湿沙、垫桌脚的旧尺、名册最后一页、篮底碎炭、火盆里的灰、散开的剑柄布条、被踩倒的草、哑了的算盘、碗底的「够」字。

## 3. 附：额外产出 12 条（30 岁前「提前响」，不属于 M-05 主体）
这 12 条保留原写法，`when` 18–30，主题是「第一次在别人嘴里听见自己的事」。lead 可单独验收、单独合并或整段删除。

| # | id | 人物 | 场景 | 标题 |
|---|---|---|---|---|
| A1 | `mx4_herb_trial` | 农妇 `w_04` | map | 活人试药 |
| A2 | `mx4_fu_fire` | 卖符的人 `fu` | library | 烧了房子 |
| A3 | `mx4_w01_alias` | 小弟子 `w_01` | plaza | 冒名 |
| A4 | `mx4_w11_blood` | 妖修少年 `w_11` | forest | 妖血 |
| A5 | `mx4_w08_steal` | 哑剑客 `w_08` | sword | 偷来的剑 |
| A6 | `mx4_w12_thirty` | 游方老道 `w_12` | map | 活不过三十 |
| A7 | `mx4_w14_relic` | 面具客 `w_14` | realm | 带出来的东西 |
| A8 | `mx4_chen_pill` | 陈执事 `chen` | alchemy | 吃死人的丹 |
| A9 | `mx4_w15_debt` | 游方僧 `w_15` | gate | 命债 |
| A10 | `mx4_lv04_mark` | 师叔 `lv_04` | library | 名字旁边的字 |
| A11 | `mx4_w05_heavy` | 落魄散修 `w_05` | plaza | 下手重 |
| A12 | `mx4_w13_goods` | 商队女子 `w_13` | map | 不该拿的货 |

## 4. 分布 / 合法性核对
```
total 28 main 16 extra 12
主体场景 {"plaza":4,"sword":2,"forest":3,"library":1,"map":2,"realm":1,"gate":3}
主体正文字数 120 - 127
额外正文字数 121 - 139
main when guard true（70 岁可接 / 69 岁不可 / 已渡劫不可）
id 唯一 28（mx4_ 条目 28；keepsake 用 mx4k_，不计入）
全局 id 重复 0
标题重复 0（与包外 135 条）
keepsake mx4k_garden_key, mx4k_last_charm, mx4k_empty_bowl
```
- `need.key` 全部在 14 种白名单内；`npc` 全部是 `PEOPLE` 现有 28 人；`scene` 全部合法；主体 `due` 8–10、`weight` 4–5。
- 主体 `pay.bond` 1–2、`merit` 7–8，无 karma；3 个 keepsake（药圃钥匙 / 最后一张符 / 空碗），id 用 `mx4k_`，不会混进 `mx4_` 条数。
- 16 位人物不重复：shen / nvzi / xiao / fu / baitang / jiangyi / peiqi / qingwu / elder_03 / w_01 / w_03 / w_06 / w_08 / w_10 / w_13 / w_15。

## 5. 自检原始输出

```
$ node --check src/data_mind_ext4.js
(no output = pass)

$ node scripts/validate-content.mjs
================================================================
灵墟 · 内容统一校验（K-03）
================================================================
事件 474 · 心事 163 · 账本开头 26 · 回响链 30 · 人物 28

-- 1. 事件卡 EVENTS --
   [PASS] 474 项 · id 唯一 474 / 标题重复 1 · 错误 0 · 提示 1
-- 2. 心事 MINDS --
   [PASS] 163 项 · id 唯一 163 · 错误 0 · 提示 0
-- 3. 人物 PEOPLE --
   [PASS] 28 项 · PEOPLE_ORDER 11 人 / NPCS 11 人 · 错误 0 · 提示 0
-- 4. 因果链 · 结构 --
   [PASS] 30 项 · 开头 26 张 / 回响 30 链 · three-act 23 · legacy-single 4 · branched 3 · 错误 0 · 提示 1
-- 5. 因果链 · 运行时闭合 --
   [PASS] 26 项 · 模拟 26 条 / 44 个开头选项 · 错误 0 · 提示 0
-- 6. 扩展包接线 / id 前缀 --
   [PASS] 36 项 · ext 开头 18 / ext 链 18 · 错误 0 · 提示 0
-- 7. 数值阈值 / log 类型 --
   [PASS] 1459 项 · 扫描 1459 个 fx · 硬上限 {"favor":20,"merit":30,"lingshi":100,"spendLingshi":100,"span":5,"trib":0.1,"intent":10,"wu":5} · 错误 0 · 提示 0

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
事件种类 62，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```

逐条 walkthrough（临时脚本 `/tmp/m05-check-all.mjs`，不提交；主体在 75 岁、无 `tribulation`，额外在 25 岁）：

```
{"kind":"main","id":"mx4_shen_wall","whenOk":true,"offered":true,"ready":true,"finished":true,"done":true}
{"kind":"main","id":"mx4_nvzi_name","whenOk":true,"offered":true,"ready":true,"finished":true,"done":true}
{"kind":"main","id":"mx4_xiao_key","whenOk":true,"offered":true,"ready":true,"finished":true,"done":true}
{"kind":"main","id":"mx4_fu_close","whenOk":true,"offered":true,"ready":true,"finished":true,"done":true}
{"kind":"main","id":"mx4_baitang_meal","whenOk":true,"offered":true,"ready":true,"finished":true,"done":true}
{"kind":"main","id":"mx4_jiangyi_door","whenOk":true,"offered":true,"ready":true,"finished":true,"done":true}
{"kind":"main","id":"mx4_peiqi_flint","whenOk":true,"offered":true,"ready":true,"finished":true,"done":true}
{"kind":"main","id":"mx4_qingwu_sea","whenOk":true,"offered":true,"ready":true,"finished":true,"done":true}
{"kind":"main","id":"mx4_elder_hang","whenOk":true,"offered":true,"ready":true,"finished":true,"done":true}
{"kind":"main","id":"mx4_w01_roster","whenOk":true,"offered":true,"ready":true,"finished":true,"done":true}
{"kind":"main","id":"mx4_w03_coal","whenOk":true,"offered":true,"ready":true,"finished":true,"done":true}
{"kind":"main","id":"mx4_w06_burn","whenOk":true,"offered":true,"ready":true,"finished":true,"done":true}
{"kind":"main","id":"mx4_w08_bury","whenOk":true,"offered":true,"ready":true,"finished":true,"done":true}
{"kind":"main","id":"mx4_w10_fog","whenOk":true,"offered":true,"ready":true,"finished":true,"done":true}
{"kind":"main","id":"mx4_w13_lastrun","whenOk":true,"offered":true,"ready":true,"finished":true,"done":true}
{"kind":"main","id":"mx4_w15_bowl","whenOk":true,"offered":true,"ready":true,"finished":true,"done":true}
{"kind":"extra","id":"mx4_herb_trial","whenOk":true,"offered":true,"ready":true,"finished":true,"done":true}
{"kind":"extra","id":"mx4_fu_fire","whenOk":true,"offered":true,"ready":true,"finished":true,"done":true}
{"kind":"extra","id":"mx4_w01_alias","whenOk":true,"offered":true,"ready":true,"finished":true,"done":true}
{"kind":"extra","id":"mx4_w11_blood","whenOk":true,"offered":true,"ready":true,"finished":true,"done":true}
{"kind":"extra","id":"mx4_w08_steal","whenOk":true,"offered":true,"ready":true,"finished":true,"done":true}
{"kind":"extra","id":"mx4_w12_thirty","whenOk":true,"offered":true,"ready":true,"finished":true,"done":true}
{"kind":"extra","id":"mx4_w14_relic","whenOk":true,"offered":true,"ready":true,"finished":true,"done":true}
{"kind":"extra","id":"mx4_chen_pill","whenOk":true,"offered":true,"ready":true,"finished":true,"done":true}
{"kind":"extra","id":"mx4_w15_debt","whenOk":true,"offered":true,"ready":true,"finished":true,"done":true}
{"kind":"extra","id":"mx4_lv04_mark","whenOk":true,"offered":true,"ready":true,"finished":true,"done":true}
{"kind":"extra","id":"mx4_w05_heavy","whenOk":true,"offered":true,"ready":true,"finished":true,"done":true}
{"kind":"extra","id":"mx4_w13_goods","whenOk":true,"offered":true,"ready":true,"finished":true,"done":true}
main 16 extra 12 pass true
```

## 6. 与既有内容的对照（先 grep，再写）
- 读过：`src/data_mind.js` 57 条、`src/data_mind_ext.js` 24 条（M-02）、`src/data_mind_ext2.js` 18 条（M-03）、`src/data_mind_ext3.js` 20 条（M-04，不在本分支）、`src/data_people.js` 28 人、`src/life.js` 的 `mindTick / mindSceneCall / mindOffer / mindFinish`。
- 程序化核对：28 条 id 全局唯一；title 与包外 135 条零重复；need key 全合法；npc 全存在；scene 全合法；主体 `when(75, 无 tribulation)=true`、`when(69)=false`、`when(80, 已有 tribulation)=false`。
- 刻意避开：
  - 说书人「书里的你」（M-03）：主体改成他烧掉最后一本编不下去的书，不再让他编你。
  - 沈三「除名」、赵阈碑文（M-02）：主体写沈三把剑挂回墙上，不碰名册。
  - 小满药圃少七株/分根（M-02、M-04）：主体只交代钥匙交给下一任。
  - 卖符「朱砂不够/不收钱」（旧链、M-02）：主体写收摊烧纸，不碰赊账。
  - 守剑人少三块碑/拔剑（M-02）：主体写她把名字刻上碑，不数碑、不拔剑。
  - 绛衣封门吹灯（旧链）：主体只托你记住灯的位置，不再进秘境吹灯。
  - 裴七守夜/火镰（旧链、M-02）：主体把火镰埋回去，是那条线的终点，不重复守夜。
  - 青梧看海/一罐沙（旧链、M-04）：主体让她走不动，托你去海边装沙，是她那条线的收束。
  - 陈执事炉火（旧链、M-04）：主体 16 条没有用陈执事；陈只在额外 12 条的「吃死人的丹」里出现。
- 禁用词扫描（仿佛/像是/命运/轮回/齿轮/救赎/绽放/璀璨/心底/某种/说不出/这一刻/「不是…而是」）：0 处。

## 7. 依赖 / 待定
1. **非 NPCS 人物显示**：主体 16 人中 `elder_03 / w_01 / w_03 / w_06 / w_08 / w_10 / w_13 / w_15` 在 `PEOPLE` 中，但不在 `life.NPCS`（11 人）。`mindWho / mindSceneCall / mindFinish` 只查 `NPCS`，界面可能回显 id；这是 M-03/M-04 已报的同一问题，按 `RULINGS Q3` 等 K 轨改 `personDefOf`。
2. **70 岁 / 渡劫前硬条件**：`!s.tribulation`。一旦玩家渡过劫（无论成败），主体 16 条不再开口。若 lead 希望「渡劫失败后仍可见最后一面」，改成 `!(s.tribulation && s.tribulation.ok)`；这一行在 16 条里统一，改起来是批量替换。
3. **渡劫台场景未用**：主体场景用 plaza/sword/forest/library/map/realm/gate，没有 `tribulation`；这批是「渡劫前」的日常告别，放在渡劫台上反而像仪式。若 lead 想要一张台上告别，可把 `mx4_jiangyi_door` 或 `mx4_nvzi_name` 改到 `tribulation`。
4. **额外 12 条**：不属于 M-05 卡面，已在文件末尾单独分段；若 lead 不收，整段删除即可，不影响主体 16 条。
5. **N-06/N-07**：本包没用 8 位新人（仓库当前 28 人）；若 lead 要求新人物各接一条，等 N-06/N-07 合并后再补，不动这 16 条。

## 8. 文件清单 / 提交
- 改动文件：`src/data_mind_ext4.js`（主体 16 条 + 附录 12 条，28 条；268 行新增）
- 报告文件：`docs/handoff/REPORT_M-05.md`
- 未改：`src/data_mind.js`、`src/data_mind_ext3.js`、`src/life.js`、`src/scenes.js`、其它 ext、`dist/assets/public/发布脚本`
- 分支：`deliver/M-05`
- 额外 12 条原始提交：`faca77f9c47491eac0def5a24445c42b4927d242`
- 主体 16 条提交：`94563bf10ffc428b4b002c6fd5aebfa5a5b31587`
- 最终条数：**主体 16 条 + 额外 12 条 = 28 条**；`mx4_` 唯一 id 28；3 个 keepsake 用 `mx4k_`
- 报告提交：本文件所在提交（在主体提交之后）
