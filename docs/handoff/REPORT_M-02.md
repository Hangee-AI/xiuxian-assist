# REPORT_M-02 · 第二/三幕·高级心事（长线/链式）

## 给用户的三行话（请用户转给 lead）
- 交了：`src/data_mind_ext.js`，24 条 `mx_` 心事，11 条「第二幕→第三幕」双件线 + 2 条两人的事；全部挂在此前已了结的旧事（`after`）上，40 岁后才开口。
- 自检：`node --check` 通过；自写 `out/M-02/check-minds.mjs` 24/24 条「应下→做条件→交差→接下一件」走通、8 个场景叫住均正常；`node scripts/sim-events.mjs 40` 无异常。
- 想请 lead 定：**M-03 里 17 个非核心人物 id 在 `life.NPCS` 里查不到名字（界面会显示 id 本身）**；`chain` 用了新名（不占原链）；两条 party 心事 40 岁后两人是否还在山，需实机确认。详见 §5。

## 1. 逐件清单（第一版 10 条 + 续写 14 条）

| # | id | 人物 | 场景 | 前置 after | need（n） | due | weight | next |
|---|---|---|---|---|---|---|---|---|
| 1 | mx_chen_ash | 陈执事 chen | alchemy | chen_last | visit_alchemy 1 | 8 | 5 | mx_chen_lid |
| 2 | mx_chen_lid | 陈执事 chen | map | mx_chen_ash | visit_map 1 + brew 1 | 10 | 4 | — |
| 3 | mx_nvzi_count | 守剑人 nvzi | sword | nvzi_flat | visit_sword 2 | 10 | 6 | mx_nvzi_leave |
| 4 | mx_nvzi_leave | 守剑人 nvzi | sword | mx_nvzi_count | visit_sword 1 + battle 1 | 12 | 5 | — |
| 5 | mx_laozu_eyes | 守台老人 laozu | tribulation | laozu_last | copy 2 | 9 | 5 | mx_laozu_wait |
| 6 | mx_laozu_wait | 守台老人 laozu | tribulation | mx_laozu_eyes | visit_tribulation 2 | 10 | 6 | — |
| 7 | mx_xiao_ledger | 小满 xiao | forest | xiao_name | herb 2 | 8 | 6 | mx_xiao_share |
| 8 | mx_xiao_share | 小满 xiao | forest | mx_xiao_ledger | visit_forest 1 + herb 1 | 12 | 5 | — |
| 9 | mx_baitang_wine | 白棠 baitang | map | baitang_after | visit_map 1 | 7 | 4 | mx_baitang_guest |
| 10 | mx_baitang_guest | 白棠 baitang | plaza | mx_baitang_wine | battle 1 | 9 | 5 | — |
| 11 | mx_peiqi_stone | 裴七 peiqi | forest | peiqi_border | visit_forest 1 | 7 | 5 | mx_peiqi_flint |
| 12 | mx_peiqi_flint | 裴七 peiqi | forest | mx_peiqi_stone | visit_map 1 | 10 | 4 | — |
| 13 | mx_fu_tally | 卖符的人 fu | library | fu_half | craft_fu 2 | 8 | 5 | mx_fu_last |
| 14 | mx_fu_last | 卖符的人 fu | library | mx_fu_tally | craft_fu 1 + visit_map 1 | 10 | 5 | — |
| 15 | mx_zhao_night | 赵阈 zhao | plaza | zhao_newstele | visit_plaza 1 | 7 | 4 | mx_zhao_erase |
| 16 | mx_zhao_erase | 赵阈 zhao | plaza | mx_zhao_night | copy 2 + visit_plaza 1 | 12 | 5 | — |
| 17 | mx_jiangyi_return | 绛衣 jiangyi | realm | jiangyi_seal | visit_realm 1（cost 玉1） | 9 | 5 | — |
| 18 | mx_qingwu_sand | 青梧 qingwu | map | qingwu_shore | visit_map 1 | 8 | 4 | — |
| 19 | mx_shen_sheath | 沈三 shen | plaza | shen_down | visit_plaza 1 | 7 | 5 | mx_shen_roll |
| 20 | mx_shen_roll | 沈三 shen | library | mx_shen_sheath | copy 2 | 10 | 5 | — |
| 21 | mx_self_ledger | 自己 null | map | — | visit_map 1 | 10 | 3 | mx_self_bury |
| 22 | mx_self_bury | 自己 null | map | mx_self_ledger | visit_map 2 | 12 | 3 | — |
| 23 | mx_pair_lamp | 守台老人+赵阈 | tribulation | pair_names | visit_tribulation 1 + copy 1 | 10 | 6 | — |
| 24 | mx_pair_fire | 陈执事+小满 | alchemy | pair_stove | brew 1 + herb 2（cost 药2） | 10 | 6 | — |

「第一版待反馈」= 第 1–10 条（陈执事/守剑人/守台老人/小满/白棠各两件）。第 11–24 条续写，同一手感，lead 若对前 10 条有改法，后 14 条按同一口径回改。

## 2. 逐线说明

- **陈执事（chenfire）**：不是再教一次火，是炉子塌了、人调走了，只剩一包灰和一张炉盖。灰撒回旧炉，炉盖背下山交给下一任看火的；他不要署名。陈执事线的旧账（`chen_last` 的火候手记）在这里收成一个实物下落，不重复「教火」。
- **守剑人（nvzirest）**：她开始数碑，发现少了三块；找回来以后，轮到她把剑交出去（路要修到剑冢）。上一线是她给你半截断剑，这一线是她从你手里拿走一柄——方向反过来。玩家会记住「一百二十七」。
- **守台老人（laozurest）**：眼睛不行了，让别人念名字；再一幕是台上没人下来，你替他把名字写上。这一线把「守台」从他的话变成你的事，没有让他再讲一遍道理。
- **小满（xiaopatch）**：药圃少了七株，账对不上；查出来是林子里的洞，不是人拿的。第二件是改种，老根分给山下，最后一户不要，她放在门槛上就走。她从「采不满一筐」到给别人分根，跨度落在动作上。
- **白棠（baitanginn）**：捎一坛酒给山脚茶摊阿婆，不许说是谁送的；再一件是她收的孩子上山比试，只让你看，不许替孩子说话、输了不许扶。避开了她自己的剑与南下旧线。
- **裴七（peiqiwest）**：西界的界石要挪，他回山一趟让你去看；第二件是火镰的火石薄了，让你捡一块，不要买新的。都是「旧东西用到见底」，不重复守夜。
- **卖符的人（futally）**：翻出一本赊账本，上头大半是不收钱的记录；第二件他手抖，让你按他的笔意补完半张符送出去。和他已有的「朱砂不够」「不收钱」错开：这次是记账与交笔。
- **赵阈（zhaoste）**：新碑夜里有人刻字，他走不开，让你守一夜；下一件是上头要磨私名，让你先抄一份。与他已有的「碑文被磨」是同一件事往后长，不算新桥段。
- **绛衣（jiangyireturn）**：封门之后她回来讨一块玉，指定要丑的那块。单件，留白：她要回去做什么不说。
- **青梧（qingwusand）**：从海边带回一罐沙，倒一半在你门槛下。单件，接上她「这回我自己去」的结局。
- **沈三（shenback）**：从山外回来，剑没了，鞘还背着；第二件是内门册子上他名字后面添了两个字（除名）。不写他为什么丢剑，只写鞘里没有声音。
- **自己（selflater）**：箱底翻出二十岁那年的册子，有一笔没还；第二件是带那件东西回原处埋了。无 NPC，用来给 40 岁后的玩家一件「跟自己算账」的事。
- **两人的事（mx_pair_lamp / mx_pair_fire）**：前者承接 `pair_names`（守台老人+赵阈），两盏灯一前一后上台；后者承接 `pair_stove`（陈执事+小满），后墙新砌的小炉、半截火候纸。都不再翻旧怨，只写「还在」。

## 3. 自检原始输出（SELFTEST.txt 同内容）

```
### node --check src/data_mind_ext.js
(no output = pass)

### node out/M-02/check-minds.mjs mx
== M-02 data_mind_ext.js ==
条数: 24
场景分布: {"alchemy":2,"map":5,"sword":2,"tribulation":3,"forest":4,"plaza":4,"library":3,"realm":1}
新链: {"chenfire":2,"nvzirest":2,"laozurest":2,"xiaopatch":2,"baitanginn":2,"peiqiwest":2,"futally":2,"zhaoste":2,"jiangyireturn":1,"qingwusand":1,"shenback":2,"selflater":2}
逐条走通: 24 条；跳过: mx_pair_lamp(party) mx_pair_fire(party)
场景叫住 alchemy: offer/chen_herb OK
场景叫住 map: offer/qingwu_basket OK
场景叫住 sword: offer/nvzi_sword OK
场景叫住 tribulation: offer/mx_laozu_eyes OK
场景叫住 forest: offer/peiqi_night OK
场景叫住 plaza: offer/shen_plaza OK
场景叫住 library: offer/fu_charm OK
场景叫住 realm: offer/mx_jiangyi_return OK
RESULT: 全部通过

### node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 66，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```

说明：`check-minds.mjs` 是自写临时脚本（放在 `out/M-02/`，不进 `src/`），逐条构造合法 state：置 `l.year=50`、补 `mindDone[after]`、按 need 计数、必要时塞 cost 物品与 party，然后 `mindOffer→mindFinish`，并检查 `next` 是否接上；24 条全过（其中 2 条 party 也走通，脚本里仍标了 party 供人工复核）。场景叫住是随机抽同场景候选，所以打印的不一定是本包条目，但 `kind=offer` 且场景正确。

## 4. 与既有内容的对照（读过的文件 / 冲突检查）
- 读过 `src/data_mind.js` 全 57 条、`src/life.js` 的 mindTick/mindSceneCall/mindOffer/mindFinish、`src/data_people.js` 28 人。
- 程序化查过：本包 24 条 id、title、chain、keepsake id 与既有 57 条**零重复**；`after`/`next` 全部指向存在的 id；need key 全在允许表、n 全 1–3；scene 只取 8 个既有场景；due 7–12、weight 3–6。
- 刻意避开：陈执事「教火/开炉」、守剑人「报名字/断剑」、守台老人「烧纸/抄名字」、小满「采不满一筐」、白棠「比剑/南下」、裴七「守夜」、卖符「朱砂/不收钱」、赵阈「碑文被磨」的原桥段，全部换成这些事的**后果**。
- 文本扫过禁用词（仿佛/像是/这一刻/命运/齿轮/救赎/绽放/璀璨/心底/某种/说不出）：0 处。

## 5. 待 lead 定 / 风险
1. **非核心人物 id 的显示（重要）**：`life.NPCS` 只有 11 个核心人物；`mindWho`/`mindSceneCall`/`mindTick` 取人名只查 `NPCS`，查不到就把 id 原样显示。本包（M-02）npc 全在 11 人内，不受影响；**M-03 的 17 人受影响**，见 M-03 报告 §5。建议 K 轨把这三处改成 `personDefOf`，或 lead 拍板换写法。
2. **M-01 撞车无法核对**：M-01 的 36 条（57→93）在另一沙箱，本仓库看不到。本包只用 `mx_` 前缀、只写旧线「后事」，理论上不撞；若 lead 比对后有撞题材/撞标题，请回执点名，我按 R 任务改。
3. **chain 命名**：为了不占原链的 step 序号，本包用了新链名（chenfire/nvzirest/…），界面会显示「这条线的第 1/2 件」。若 lead 更希望并回原链（chen step 6/7 这种），一句话可改。
4. **两条 party 心事的可达性**：`mx_pair_lamp`（守台老人+赵阈）、`mx_pair_fire`（陈执事+小满）要求两人同时同行；40 岁后这两人是否还在山（`chen_last` 写陈调后山、`laozu_after` 写台上没人），取决于 `isGone`/folk 状态，需实机抽一次确认。若不可达，建议把 `when` 放宽到 35 岁或改成单人版。
5. **年龄线**：全部 `when: l.year >= 40`（两件线第二件 45）。若 lead 觉得 40 岁后心事池太挤，可整体下调到 36/42。
6. **数值**：`pay.bond` 1–3（引擎 ×8 好感），merit 4–16，keepsake 10 件。按既有条目口径，未通胀；若嫌 keepsake 多，可砍到 5 件。
7. **场景覆盖**：按卡的「8 选 1」，没用 `gate`/`cave`；陈执事的「后山」用 `map` 表述（山门/后山），未新增场景。
