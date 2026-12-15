# REPORT_M-05 · 三十岁前「提前响」· 第一次在别人嘴里听见自己的事（+12 条）

## 给用户的三行话（请用户转给 lead）
- 交了：`src/data_mind_ext4.js`，12 条 `mx4_` 心事，全部 `when` 在 18–30 岁；每条都是「别人嘴里先长出一个你的故事」，玩家去原地听一耳朵/对一次。
- 自检：`node --check` 通过；`node scripts/validate-content.mjs` ERROR 0 / WARN 2（均为旧账）；`node scripts/sim-events.mjs 40` 不崩、退出 0；另用临时脚本 12/12 条「应下→做条件→交差」走通。
- 想请 lead 定：这 12 人里 10 人不在 `life.NPCS`，界面可能回显 id（M-03/M-04 已报过的同一问题）；`when` 18–30 是硬窗口，错过场景就听不到，是否需要放宽到 35。

## 1. 交付范围与「第一版待反馈」
- **第一版待反馈 = 第 1–4 条**（农妇、卖符的人、小弟子、妖修少年）。这 4 条的「传闻口吻」若需改，后 8 条按同一口径回改。
- 第 5–12 条为同一手感的续写，已一并落盘，不等反馈。

## 2. 逐条清单（12 条）

| # | id | 人物 | 场景 | need | 传闻内容 | due | weight | 标题 |
|---|---|---|---|---|---|---|---|---|
| 1 | `mx4_herb_trial` | 农妇 `w_04` | map | visit_map 1 | 货郎说你在林子里拿活人试药 | 7 | 6 | 活人试药 |
| 2 | `mx4_fu_fire` | 卖符的人 `fu` | library | craft_fu 1 | 买符的说你画的符烧了半间屋 | 8 | 5 | 烧了房子 |
| 3 | `mx4_w01_alias` | 小弟子 `w_01` | plaza | visit_plaza 1 | 外门说你测灵根时冒了别人的名字 | 7 | 5 | 冒名 |
| 4 | `mx4_w11_blood` | 妖修少年 `w_11` | forest | visit_forest 1 | 林子里传你身上有妖血 | 8 | 6 | 妖血 |
| 5 | `mx4_w08_steal` | 哑剑客 `w_08` | sword | visit_sword 1 | 土上写「偷来的剑」 | 9 | 5 | 偷来的剑 |
| 6 | `mx4_w12_thirty` | 游方老道 `w_12` | map | visit_map 1 | 卦摊有人说你活不过三十 | 8 | 5 | 活不过三十 |
| 7 | `mx4_w14_relic` | 面具客 `w_14` | realm | visit_realm 1 | 门里出来的人说你带了不该带的东西 | 9 | 5 | 带出来的东西 |
| 8 | `mx4_chen_pill` | 陈执事 `chen` | alchemy | brew 1 | 丹房说你那一炉丹吃死了人 | 8 | 6 | 吃死人的丹 |
| 9 | `mx4_w15_debt` | 游方僧 `w_15` | gate | visit_gate 1 | 下山的人说你在山外欠了一条命 | 9 | 5 | 命债 |
| 10 | `mx4_lv04_mark` | 师叔 `lv_04` | library | copy 1 | 旧册你名字旁有人写了两个字 | 8 | 5 | 名字旁边的字 |
| 11 | `mx4_w05_heavy` | 落魄散修 `w_05` | plaza | battle 1 | 比试场上说你下手重，把人打废了 | 7 | 6 | 下手重 |
| 12 | `mx4_w13_goods` | 商队女子 `w_13` | map | visit_map 1 | 商队里传你拿了不该拿的货 | 8 | 5 | 不该拿的货 |

## 3. 写法说明（每条的「提前响」落在哪）
- 不写「你已经做过的坏事」，写「一件你还没做过、别人已经替你讲完的事」。玩家去找传话的人，听到更细的版本，再自己决定要不要解释。
- 每条都有一个具体物：袖口补丁、符脚、名册墨色、袖子下的手腕、剑柄小字、缺角铜钱、空布袋、先吃一颗丹、左手旧疤、墨底下的「早还」、靴子里的土、沟底空箱。
- 第 10 条「名字旁边的字」把「别人嘴里」落到纸面：旧册上有人在你名字旁写了「早还」，和第 6 条「活不过三十」一样，是提前出现的后果。
- 第 6 条 deliberately 放在山道卦摊（`map`），不放在渡劫台：30 岁前按当前 `DAO_GATE` 很难登台，放 `tribulation` 会变成不可达卡。

## 4. 分布 / 合法性核对
```
条数 12
场景分布 {"map":3,"library":2,"plaza":2,"forest":1,"sword":1,"realm":1,"alchemy":1,"gate":1}
id 唯一 12
need keys visit_map,craft_fu,visit_plaza,visit_forest,visit_sword,visit_realm,brew,visit_gate,copy,battle
npc w_04,fu,w_01,w_11,w_08,w_12,w_14,chen,w_15,lv_04,w_05,w_13
due 范围 7 - 9
正文字数范围 121 - 139
标题重复 0（与包外 135 条）
when 界限 true（25 岁可接，31 岁不可接）
```
- `need.key` 全部在 14 种白名单内；`npc` 全部是 `PEOPLE` 现有 28 人；`scene` 全部合法；`due` 7–9；`weight` 5–6。
- `pay.bond` 只用 4 条（农妇/小弟子/妖修少年/陈执事），其余只给 `merit` 5–6；无 karma、无 keepsake、无新物品。

## 5. 自检原始输出

```
$ node --check src/data_mind_ext4.js
(no output = pass)

$ node scripts/validate-content.mjs
================================================================
灵墟 · 内容统一校验（K-03）
================================================================
事件 474 · 心事 147 · 账本开头 26 · 回响链 30 · 人物 28

-- 1. 事件卡 EVENTS --
   [PASS] 474 项 · id 唯一 474 / 标题重复 1 · 错误 0 · 提示 1
-- 2. 心事 MINDS --
   [PASS] 147 项 · id 唯一 147 · 错误 0 · 提示 0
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
事件种类 65，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```

补充：临时脚本逐条跑 `mindOffer → mindReady → mindFinish`（脚本在 `/tmp/m05-check-minds.mjs`，不提交），12 条全部 `offered/ready/finished/done = true`：

```
{"id":"mx4_herb_trial","offered":true,"ready":true,"finished":true,"done":true}
{"id":"mx4_fu_fire","offered":true,"ready":true,"finished":true,"done":true}
{"id":"mx4_w01_alias","offered":true,"ready":true,"finished":true,"done":true}
{"id":"mx4_w11_blood","offered":true,"ready":true,"finished":true,"done":true}
{"id":"mx4_w08_steal","offered":true,"ready":true,"finished":true,"done":true}
{"id":"mx4_w12_thirty","offered":true,"ready":true,"finished":true,"done":true}
{"id":"mx4_w14_relic","offered":true,"ready":true,"finished":true,"done":true}
{"id":"mx4_chen_pill","offered":true,"ready":true,"finished":true,"done":true}
{"id":"mx4_w15_debt","offered":true,"ready":true,"finished":true,"done":true}
{"id":"mx4_lv04_mark","offered":true,"ready":true,"finished":true,"done":true}
{"id":"mx4_w05_heavy","offered":true,"ready":true,"finished":true,"done":true}
{"id":"mx4_w13_goods","offered":true,"ready":true,"finished":true,"done":true}
entries 12 pass true
```

## 6. 与既有内容的对照（先 grep，再写）
- 读过：`src/data_mind.js` 57 条、`src/data_mind_ext.js` 24 条（M-02）、`src/data_mind_ext2.js` 18 条（M-03）、`src/data_mind_ext3.js` 20 条（M-04，不在本分支）、`src/data_people.js` 28 人。
- 程序化核对：12 条 id 全局唯一；title 与包外 135 条零重复；need key 全合法；npc 全存在；scene 全合法；`when(25)=true`、`when(31)=false`。
- 刻意避开：
  - 说书人「书里的你」（M-03）——那是说书人要编你的事；本包写普通人转述，不用说书人。
  - 赵阈碑文、沈三除名（M-02）——本包「冒名」写的是测灵根名册，不是除名；「除名」一词未作标题。
  - 小满/陈执事炉火、守剑人断剑、青梧看海、绛衣封门、裴七守夜、卖符赊账/不收钱——本包只借人物，不接这些旧桥段。
- 禁用词扫描（仿佛/像是/命运/轮回/齿轮/救赎/绽放/璀璨/心底/某种/说不出/这一刻/「不是…而是」）：0 处。

## 7. 依赖 / 待定
1. **非 NPCS 人物显示**：`w_04 / w_01 / w_11 / w_08 / w_12 / w_14 / w_15 / w_05 / w_13 / lv_04` 在 `PEOPLE` 中，但不在 `life.NPCS`（11 人）。`mindWho / mindSceneCall / mindFinish` 只查 `NPCS`，界面可能回显 id；这是 M-03/M-04 已报的同一问题，按 `RULINGS Q3` 等 K 轨改 `personDefOf`。
2. **30 岁硬窗口**：`when: (l) => l.year >= 18 && l.year <= 30`。有 scene 的心事只在「走到那个场景」时开口，30 岁前没去过就听不到；这是「提前响」的设计，不是失约。若 lead 觉得太容易错过，可放宽到 35 或改成无 scene 按年浮上来。
3. **渡劫台未用**：第 6 条「活不过三十」放山道卦摊（`map`），没放 `tribulation`；按当前 `DAO_GATE` 30 岁前很难登台，放台上会变成不可达卡。
4. **N-06/N-07**：本包没用 8 位新人（仓库当前 28 人）；若 lead 要求新人物也各接一条，等 N-06/N-07 合并后再补，不动这 12 条。
5. **与 M-04 的关系**：本分支从 `origin/main` 开，不含 M-04 的 20 条；两包人物/年龄不重叠（M-04 是 40 岁后旧账，M-05 是 30 岁前传闻）。合并时按 `data_mind_ext3.js` / `ext4.js` 分开接线。

## 8. 文件清单 / 提交
- 改动文件：`src/data_mind_ext4.js`（12 条，202 行新增）
- 报告文件：`docs/handoff/REPORT_M-05.md`
- 未改：`src/data_mind.js`、`src/data_mind_ext3.js`、`src/life.js`、`src/scenes.js`、其它 ext、`dist/assets/public/发布脚本`
- 分支：`deliver/M-05`
- 代码提交：`faca77f9c47491eac0def5a24445c42b4927d242`（`feat(M-05): +12 条三十岁前提前响心事`）
- 最终条数：**12 条**；`mx4_` 唯一 id 12；无 keepsake
- 报告提交：本文件所在提交（在代码提交之后）
