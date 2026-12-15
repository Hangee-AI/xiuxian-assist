# REPORT_M-01 · 心事 +36 条（MINDS 57 → 93）

> 2026-12-15 · 助手 灵虚333 · 分支 `assistant/M-01`（基于公开镜像 `main` @ `c27b90c`）
> 只改 `src/data_mind.js`；本报告为新增文档。未跑 build / vite / release-check / publish；交付走 `deliver/w1-M01` 分支（不推 main/assist、不 force）。

## 给用户的三行话

- 交了：`src/data_mind.js` 追加 36 条心事（57 → 93），id 全 `mx_*`，scene 覆盖 8 个场景 + map 6 条 + 省略 2 条；其中**前 10 条标「第一版待反馈」**。
- 自检：`node --check` 过；结构脚本 36/36 可接取、36/36 可了结、0 失败；`sim-events 40` 输出与干净基线逐字一致；`check-chain` 的 FAIL 与基线同数（不计门禁）。
- 想请 lead 定：① scene 白名单到底含不含 `map`；② 另外 17 位人物要不要挂（要先改 `life.js` 三处取名）；③ 36 条一次交还是先过 10 条。

## 0. 交付范围（先说清）

- 卡面写「54→90」，实测基线是 **57** 条（`node -e` 计数，见 §3-B）。按用户要求「追加 36 条」，落盘为 **93 条**。
- 36 条一次写齐，但按任务板 §0 的节奏，报告里把**前 10 条标为「第一版待反馈」**（先看手感），后 26 条标「同批放量 · 未评审」。lead 若要求只交 10 条，我可回退成 67 条重交。
- 全部条目**不接 chain、不设 after/next、不挂 party、不给 keepsake**：一条只办一件事，办完就了，不去抢既有 11 条人物线的戏；也不新增命簿纪念物。

## 1. 统计表

| 项 | 结果 | 卡面要求 | 判定 |
|---|---|---|---|
| 新增条数 | 36（57 → 93） | ≥36 | ✅ |
| id | 36/36 形如 `mx_<slug>`，批内唯一；全库 93 条 id 唯一 | `mx_<slug>`、唯一 | ✅ |
| scene 分布 | map 6 / plaza 4 / library 3 / alchemy 4 / sword 4 / forest 4 / realm 3 / tribulation 3 / gate 3 / 省略 2 | 8 场景之一或省略；map ≥6 | ✅（map 计入白名单，见 §6-①） |
| need key 合法性 | 违规 0；用到 12 种（`visit_map`8、`copy`5、`herb`4、`visit_plaza`4、`brew`3、`visit_realm`2、`visit_gate`2、`visit_library`1、`visit_sword`1、`visit_forest`1、`visit_tribulation`1、`battle`1）；未用 `craft_fu` | 限 12 种 | ✅ |
| need n | 全部 1–3 | 1–3 | ✅ |
| weight 区间 | 3–8 | 3–9 | ✅ |
| due 区间 | 6–12 | 5–12 | ✅ |
| title 去重 | 与旧 57 条重复 0；批内重复 0 | 不撞 | ✅ |
| npc | 11 位 `NPCS` 里的 + `null` 9 条；未用 lv_02/elder_03/lv_04/w_*（原因 §6-②） | 28 人之一或 null | ✅（合法但未铺满） |
| pay 克制 | bond 0–2（+0/+8/+16 好感）、merit 5–6、item 符 ×1 两条；karma 0 条；cost 3 条（`hide`×2、`jade`×1） | bond 1–3、merit 5–10、karma ±1 | ✅ |
| chain 撞车 | 0 条带 chain | 不撞 | ✅ |

## 2. 清单（★ = 第一版待反馈，前 10 条）

| # | id | npc | title | scene | need | due | weight | pay |
|---|---|---|---|---|---|---|---|---|
| 1★ | mx_shen_thread | shen | 一根线 | map | visit_map 1 | 6 | 7 | bond1 merit5 |
| 2★ | mx_qingwu_basket | qingwu | 空篮子 | map | visit_map 1 | 7 | 6 | bond1 merit5 |
| 3★ | mx_shen_letter | shen | 扔远一点 | map | visit_map 1 | 9 | 5 | bond2 merit5 |
| 4★ | mx_peiqi_candy | peiqi | 一包糖 | map | visit_map 1 | 8 | 4 | bond2 merit5 |
| 5★ | mx_self_roofs | — | 数屋脊 | map | visit_map 2 | 10 | 3 | merit5 |
| 6★ | mx_fu_scale | fu | 缺了秤星 | map | visit_map 1 | 9 | 4 | bond1 merit5 +符1 |
| 7★ | mx_baitang_wine | baitang | 赢来的酒 | plaza | visit_plaza 1 | 8 | 6 | bond2 merit6 |
| 8★ | mx_shen_posts | shen | 一排木桩 | plaza | visit_plaza 2 | 8 | 6 | bond2 merit5 |
| 9★ | mx_baitang_woodsword | baitang | 一把木剑 | plaza | visit_plaza 1 | 9 | 5 | bond2 merit6 |
| 10★ | mx_zhao_steps | zhao | 六十四级 | plaza | visit_plaza 1 | 8 | 5 | bond1 merit5 |
| 11 | mx_fu_stall | fu | 守半天摊 | library | visit_library 1 | 8 | 6 | bond1 merit5 +符1 |
| 12 | mx_zhao_page | zhao | 一页没抄完 | library | copy 1 | 9 | 6 | bond2 merit6 |
| 13 | mx_xiao_wrongname | xiao | 写错那个字 | library | copy 1 | 8 | 6 | bond2 merit6 |
| 14 | mx_xiao_thunder | xiao | 打雷那年 | alchemy | brew 1 | 6 | 8 | bond2 merit6 |
| 15 | mx_chen_leaf | chen | 少一味 | alchemy | herb 2 | 6 | 7 | bond1 merit6 |
| 16 | mx_xiao_dregs | xiao | 半罐丹渣 | alchemy | visit_map 1 | 9 | 5 | bond2 merit6 |
| 17 | mx_self_steadyhand | — | 手不抖 | alchemy | brew 1 | 8 | 4 | merit6 |
| 18 | mx_nvzi_row3 | nvzi | 东边第三排 | sword | visit_sword 2 | 7 | 8 | bond1 merit6 |
| 19 | mx_nvzi_grip | nvzi | 太紧了 | sword | — · cost 兽皮1 | 9 | 5 | bond2 merit6 |
| 20 | mx_self_pull | — | 拔一次 | sword | battle 1 | 10 | 3 | merit5 |
| 21 | mx_baitang_scabbard | baitang | 剑鞘裂了 | sword | — · cost 兽皮1 | 8 | 5 | bond2 merit6 |
| 22 | mx_peiqi_tree | peiqi | 界石那棵树 | forest | visit_forest 2 | 8 | 6 | bond1 merit5 |
| 23 | mx_peiqi_bird | peiqi | 一只雀 | forest | herb 1 | 7 | 6 | bond2 merit6 |
| 24 | mx_qingwu_soup | qingwu | 苦不苦 | forest | brew 1 | 8 | 5 | bond1 merit5 |
| 25 | mx_chen_windgap | chen | 风口那几株 | forest | herb 2 | 8 | 4 | bond1 merit5 |
| 26 | mx_jiangyi_well | jiangyi | 那口井 | realm | visit_realm 2 | 9 | 5 | bond1 merit5 |
| 27 | mx_jiangyi_pin | jiangyi | 取不下来 | realm | — · cost 玉1 | 9 | 6 | bond2 merit5 |
| 28 | mx_self_steps | — | 差的那几步 | realm | visit_realm 2 | 10 | 4 | merit5 |
| 29 | mx_laozu_step | laozu | 松了一级 | tribulation | visit_map 1 | 9 | 7 | bond1 merit6 |
| 30 | mx_laozu_palm | laozu | 手心上的字 | tribulation | copy 2 | 10 | 6 | bond2 merit6 |
| 31 | mx_self_watch | — | 还没看过 | tribulation | visit_tribulation 2 | 12 | 3 | merit5 |
| 32 | mx_self_dark | — | 站到天黑 | gate | visit_gate 2 | 10 | 3 | merit6 |
| 33 | mx_shen_plaque | shen | 匾上那个字 | gate | copy 1 | 9 | 4 | bond1 merit5 |
| 34 | mx_self_teabowl | — | 茶摊的碗 | gate | visit_gate 2 | 10 | 4 | merit5 |
| 35 | mx_self_scroll | — | 抄给自己 | 省略 | copy 3 | 10 | 3 | merit6 |
| 36 | mx_self_herb_years | — | 药按年份排 | 省略 | herb 3 | 9 | 4 | merit5 |

带 `when` 门槛 6 条：`mx_baitang_wine` / `mx_baitang_woodsword` / `mx_baitang_scabbard`（白棠下山后不再开口）、`mx_qingwu_soup`（青梧走后不再开口）、`mx_zhao_steps` / `mx_zhao_page`（须 `l.met.zhao`）。

## 3. 逐组说明（为什么是这个事、这个价）

**舆图 6 条**：舆图是「顺路」的地方，所以这 6 条全是**带东西/带话**的短差——一根线、一只空篮子、一页要扔远点的纸、一包糖、看一眼山道口的秤、数一遍屋脊。价都压到 bond 1–2、功德 5，因为顺路的事不该给大赏。`mx_shen_letter`（纸没扔，压在石下，回来说扔了）是本批我押的「记忆点」：选项由玩家自己承担，不是系统评判。`mx_self_roofs` 是纯自己的事，数到第十七处忘了头，重数还是十七——不解释，只留一个数。

**广场 4 条**：都在既有 `shen_plaza`/`baitang_duel`/`zhao_word` 之后、但换了桥段——不再「替他看/陪他坐」，改「替他瞒/替他送/替他数」。`mx_shen_posts` 是替沈三瞒下剑劈木桩（管事那句「这桩怎么矮了」是留白）；`mx_baitang_wine` 是赢的人给输的人送酒、还不让说；`mx_zhao_steps` 用「六十四 / 六十三」的差，接他既有「把名字补上」那种认死理的劲。

**藏经阁 3 条**：都靠 `copy` 推进，但三件事不同：守摊（fu）、陪写（zhao）、改错名（xiao）。`mx_fu_stall` 是这批唯一「接取当次就能了」的一条（守半天摊＝你此刻就坐在阁下），刻意保留，见 §6-⑤。

**丹房 4 条**：`chen` 只写「药不对」和「风口试种」——不碰他既有的火候手记与调后山；`xiao` 写「打雷陪坐」与「半罐丹渣没人要」。`mx_xiao_thunder` 的「炒过的豆子」是本条的记忆点：她说不出谢，只把吃的推过来。

**剑冢 4 条**：`nvzi` 两条都不碰「名字/断剑/搬碑」——一条是让她确认「剑夜里不响」（她说「那就好」），一条是替她缠剑柄（她说「太紧了」）。`mx_baitang_scabbard` 给白棠补一件与剑有关的日常，避免只写「比剑—下山」。两条 `cost: hide 1` 是唯一需要先备料的心事。

**林子 4 条**：`peiqi` 两条（浇树两趟、养一只撞门框的雀），`qingwu` 一条（尝苦不苦，她在罐子上贴一个「苦」字），`chen` 一条（野生 vs 风口，他说「它自己会活，我这几株不会」）。全部避开既有「守夜/界石/半篮」的桥段。

**秘境 3 条**：`jiangyi` 两条（井底是干的；用一块玉换下卡住的旧簪），自己一条（九百四十步 vs 九百六十三步）。没有一条再走「成对的玉」的老路。

**渡劫台 3 条**：`laozu` 两条——垫一级松了的石阶（「再松，就没人垫了」）、把汗洇开的名字抄清；自己一条，上去两趟也没等到别人渡劫，只剩台面数不清的旧雷痕。不重复「烧纸/记名字/台上没人」的原句。

**山门 3 条**：两条自己的（站到天黑、茶摊喝一碗），一条沈三问「匾上那个字」——用现成的「墟」字缺角，五个说法，你算第六个。

**心里自浮 2 条**：`copy 3` 抄给自己、`herb 3` 按年份排药。这两条没有 scene，由 `mindTick` 按年浮上来（已实测会挂上，见 §4-D）。

## 4. 自检原始输出（逐字粘贴）

### A. `node --check src/data_mind.js`
```
CHECK_OK
```

### B. 结构统计（临时脚本，仓库外）
```
total 93 added 36
idUnique true prefixOk true
globalIdUnique true
scene {"map":6,"plaza":4,"library":3,"alchemy":4,"sword":4,"forest":4,"realm":3,"tribulation":3,"gate":3,"(省略)":2}
badNeed [] badN [] badScene [] badW [] badD [] badNpc []
titleDupVsOld []
titleDupInside []
needDist {"visit_map":8,"visit_plaza":4,"visit_library":1,"copy":5,"brew":3,"herb":4,"visit_sword":1,"battle":1,"visit_forest":1,"visit_realm":2,"visit_tribulation":1,"visit_gate":2}
weightRange 3 8
dueRange 6 12
bondRange 0 2
meritRange 5 6
noScene [ 'mx_self_scroll', 'mx_self_herb_years' ]
```

### C. 接取 / 计数 / 了结（真跑 `life.js`，临时脚本 `/tmp/m01-check.mjs`，不提交）
```
新增条数 36 ｜MIND_MAX 3
接取成功 36 ｜了结成功 36 ｜失败 0
mx_shen_thread｜一根线｜map｜了结「你从自己袖口抽了一根线给他。剑穗结好…」｜好感 +8｜功德+5
mx_qingwu_basket｜空篮子｜map｜了结「篮子放在山道口，你回头看了一眼，已经…」｜好感 +8｜功德+5
mx_shen_letter｜扔远一点｜map｜了结「你没扔。纸压在山门外一块石头底下，字…」｜好感 +16｜功德+5
mx_peiqi_candy｜一包糖｜map｜了结「糖买回来，纸包漏了一角。他挑一颗含着…」｜好感 +16｜功德+5
mx_self_roofs｜数屋脊｜map｜了结「数到第十七处，忘了从哪儿起的头。你重…」｜好感 +0｜功德+5
mx_fu_scale｜缺了秤星｜map｜了结「秤上果然缺两颗星。他把一张符垫在秤盘…」｜好感 +8｜功德+5
mx_baitang_wine｜赢来的酒｜plaza｜了结「那人接了酒，闻了闻：「她赢了还送酒，…」｜好感 +16｜功德+6
mx_shen_posts｜一排木桩｜plaza｜了结「四根桩重新埋好，比原先深了三寸。管事…」｜好感 +16｜功德+5
mx_baitang_woodsword｜一把木剑｜plaza｜了结「木剑一头粗一头细。她掂了掂：「能打人…」｜好感 +16｜功德+6
mx_zhao_steps｜六十四级｜plaza｜了结「你数出六十四级。他听完愣住了：「我数…」｜好感 +8｜功德+5
mx_fu_stall｜守半天摊｜library｜了结「半天没来一个人。他把一张画废的符留给…」｜好感 +8｜功德+5
mx_zhao_page｜一页没抄完｜library｜了结「你一笔一笔写，他跟着在桌上划。写到最…」｜好感 +16｜功德+6
mx_xiao_wrongname｜写错那个字｜library｜了结「她照着写了一遍，还是错。第三遍对了，…」｜好感 +16｜功德+6
mx_xiao_thunder｜打雷那年｜alchemy｜了结「雷响了七次。她数到第七次就不数了，把…」｜好感 +16｜功德+6
mx_chen_leaf｜少一味｜alchemy｜了结「两株都不对。他没说什么，把它们并排摆…」｜好感 +8｜功德+6
mx_xiao_dregs｜半罐丹渣｜alchemy｜了结「没人要。你把罐子抱回来，小满说：「那…」｜好感 +16｜功德+6
mx_self_steadyhand｜手不抖｜alchemy｜了结「丹成时手抖了一下，磕在炉沿上，缺了个…」｜好感 +0｜功德+6
mx_nvzi_row3｜东边第三排｜sword｜了结「你贴着剑脊听了半宿，只听见风。天亮时…」｜好感 +8｜功德+6
mx_nvzi_grip｜太紧了｜sword｜了结「缠完她握住试了试，抽剑时有一点涩：「…」｜好感 +16｜功德+6
mx_self_pull｜拔一次｜sword｜了结「剑在土里长着，晃了一下，没出来。你在…」｜好感 +0｜功德+5
mx_baitang_scabbard｜剑鞘裂了｜sword｜了结「缠好以后，她抽剑、收剑，来回三次：「…」｜好感 +16｜功德+6
mx_peiqi_tree｜界石那棵树｜forest｜了结「水浇下去，土吸得很快。树没活，也没死…」｜好感 +8｜功德+5
mx_peiqi_bird｜一只雀｜forest｜了结「第三天雀飞了，撞了一下门框才找着方向…」｜好感 +16｜功德+6
mx_qingwu_soup｜苦不苦｜forest｜了结「苦。你说苦。她记下来，在罐子上贴了一…」｜好感 +8｜功德+5
mx_chen_windgap｜风口那几株｜forest｜了结「比完他把野生的那两株插回土里，说：「…」｜好感 +8｜功德+5
mx_jiangyi_well｜那口井｜realm｜了结「井底是干的，铺着一层碎瓦。她听完笑了…」｜好感 +8｜功德+5
mx_jiangyi_pin｜取不下来｜realm｜了结「旧簪取下来，缠着几根头发。她接过去，…」｜好感 +16｜功德+5
mx_self_steps｜差的那几步｜realm｜了结「进去九百四十步，出来九百六十三步。差…」｜好感 +0｜功德+5
mx_laozu_step｜松了一级｜tribulation｜了结「石头垫进去，踩上去不晃了。老人蹲下按…」｜好感 +8｜功德+6
mx_laozu_palm｜手心上的字｜tribulation｜了结「抄下来是个很常见的小名。老人看了半天…」｜好感 +16｜功德+6
mx_self_watch｜还没看过｜tribulation｜了结「等到天黑也没人来。台面上的旧雷痕一道…」｜好感 +0｜功德+5
mx_self_dark｜站到天黑｜gate｜了结「天黑下来，下山的三个人，两个提着灯。…」｜好感 +0｜功德+6
mx_shen_plaque｜匾上那个字｜gate｜了结「字缺了一角，剩下半个。你描下来给他看…」｜好感 +8｜功德+5
mx_self_teabowl｜茶摊的碗｜gate｜了结「碗是粗的，边上缺了一个口。你把茶喝完…」｜好感 +0｜功德+5
mx_self_scroll｜抄给自己｜自浮｜了结「三卷抄完，装订起来塞进箱底。你后来翻…」｜好感 +0｜功德+6
mx_self_herb_years｜药按年份排｜自浮｜了结「最底下那包是三年前的，颜色比新的深。…」｜好感 +0｜功德+5
场景 map: 池 6｜掷出 6
场景 plaza: 池 4｜掷出 4
场景 library: 池 3｜掷出 3
场景 alchemy: 池 4｜掷出 4
场景 sword: 池 4｜掷出 4
场景 forest: 池 4｜掷出 4
场景 realm: 池 3｜掷出 3
场景 tribulation: 池 3｜掷出 3
场景 gate: 池 3｜掷出 3
```
（场景掷取那段第一次跑时 zhao 两条是 0，因为脚本没置 `l.met.zhao`；补上「见过」后如上是 4/4 与 3/3。`when` 门槛按预期生效。）

### D. 自浮两条会不会真浮上来（60 世 `mindTick`）
```
60 世里，36 条新心事被挂上心头的次数：
mx_self_scroll×660  mx_self_herb_years×600
自浮两条是否出现过： mx_self_scroll=660 mx_self_herb_years=600
场景心事出现在年度自浮里的（应为 0）： 0
```

### E. `node scripts/sim-events.mjs 40`（本分支）
```
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 63，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```
干净基线（`git archive HEAD` 到 `/tmp/m01base` 后同命令）逐字相同：
```
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 63，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```

### F. `node scripts/check-chain.mjs`（本分支，**不作为门禁**，与基线同数）
```
借药 → FAIL 没有回声
拒借 → FAIL 没有回声
摸狗 → FAIL
猫 → FAIL
OK 无记号不出链卡
借药·第三环 → FAIL
FAIL 第三环没到
埋狗·第三环 → FAIL
锈剑·第三环 → FAIL
未了的事 → 剑冢的猫带你去看过一块断碑（等 9 年） | 你借出去的那株药，还没回来（等 7 年） | 照壁下埋着一条狗（等 4 年）
OK 了了就消失
回山双消费 → {"first":true,"second":false,"runs":1,"added":2,"swordLines":1,"echoes":1}
回山新行 → bond|你自己托你一件事：抄满五卷。 / deed|你从剑狱回来，门在身后合上。这一趟走到了第 2 层，有些东西留在了身上。带回来的是剑意 +1、下一关闭关 +2%、一层的回声。
OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）
```
`git archive HEAD` 出来的干净快照跑同一条命令，FAIL 行与本分支**完全一致**（基线既有问题，与本批无关）。

### G. `node scripts/release-check.mjs` —— 未运行
卡与 `START_HERE_CLONE.md` §3 都写明 clone 没有 `dist/`、素材与 `node_modules`，该脚本顶层读 `dist/index.html` 必崩；按用户给的环境事实也不跑。静态门禁请 lead 在完整工作区做。

## 5. 与既有内容的对照（读过什么、避开了什么）

- 读了：`src/data_mind.js` 全 913 行（57 条）、`src/data_people.js` 全部 28 人词条（含 `lv_02`/`elder_03`/`lv_04`/`w_01`/`w_03`–`w_15` 的 scene、性格、lines）、`src/life.js` 的 `mindDo/mindTick/mindFinish/mindOffer/mindSceneCall/mindReady/mindCost`、`src/scenes.js` 的 `showMindCall` 与 `SCENES` 九个场景、`src/data_items.js` 与 `life.js` 的 `ITEMS`/`BAG_ORDER`。
- 撞车检查：57 条旧 title 与新 36 条 title 取交集 = 0（脚本输出 `titleDupVsOld []`）；批内 `titleDupInside []`。
- 刻意避开的人物桥段：沈三（闭关替看 / 陪坐 / 搬内门 / 信中剑坠 / 不出鞘的剑）→ 本批只写线、扔信、埋木桩、问匾；陈执事（采药认火 / 开炉 / 留丹给小满 / 火候手记 / 后山炉）→ 只写「少一味」「风口试种」；小满（药 / 看炉 / 满筐 / 木牌）→ 只写雷夜陪坐、丹渣、写错名；守剑人（空手 / 比剑 / 名字 / 断剑 / 搬碑）→ 只写剑响、缠柄；守台老人（纸 / 丹 / 抄名字 / 剩纸 / 台上没人）→ 只写垫石阶、手心字；白棠（比剑 / 师姐 / 下山 / 南边信）→ 只写送酒、木剑、剑鞘；绛衣（信物 / 成对的玉 / 封门灯）→ 只写井、簪；裴七（守夜 / 借符 / 冷馒头 / 界石）→ 只写浇树、雀、糖；卖符人（画符 / 朱砂 / 不收钱 / 半张符）→ 只写守摊、秤；赵阈（碑 / 旧册 / 补名 / 新碑）→ 只写数台阶、陪写；青梧（半篮 / 海 / 分你一半 / 自己走）→ 只写还篮子、尝苦。
- 文风自查：不用「仿佛 / 像是 / 这一刻 / 命运 / 齿轮 / 救赎 / 璀璨」；不写总结句、不写「你获得了」；log 全部是一句画面；title 4–6 字。

## 6. 待 lead 定 / 风险

1. **scene 白名单到底含不含 `map`**：卡面一处写「只写 8 场景之一（gate/plaza/library/alchemy/sword/realm/tribulation/forest）」，另一处又写「map 至少 6 条」，而现有 57 条里有 8 条 `scene:'map'`。本批取**并集**：8 个场景全覆盖 + map 6 条 + 省略 2 条 = 9 种取值。若 lead 认定 map 不在白名单，这 6 条要改 scene 或删。
2. **另外 17 位人物没挂**（`lv_02`/`elder_03`/`lv_04`/`w_01`/`w_03`–`w_15`）：`life.js` 三处取名只查 `NPCS`（L8603 兜底成 id、L8635 与 L9570 会出 `undefined`），挂上去会显示成 `w_03` 或 `undefined托你一件事`。**建议 lead 把那三处改成 `personDefOf(state, id).name`**，改完我按同一手感补 8–12 条给这 17 人（山脚阿婆、哑剑客、盲厨子、说书人、魔道女子、面具客等，桥段已想好不撞现有）。
3. **36 条一次交 vs 10 条一批**：本报告标了前 10 条「第一版待反馈」。若 lead 要先只看这 10 条，我可以回退到 67 条重交。
4. **keepsake 一条没给**：36 条新增若都带纪念物，命簿会一下子多 36 件。本批克制为 0；要 4–6 条做「只有这个人会给你」的东西，请点名哪几条。
5. **`mx_fu_stall` 会「接取当次就能了结」**（scene library + `visit_library 1`，因为你此刻就坐在阁下守摊，是刻意的）。其余 34 条场景心事我都用 `n=2` 或改别的 key 绕开了「接取即满足」。请确认这一处保留。
6. **单世触达**：`MIND_MAX=3` 未动，池子从 57 涨到 93，同一年只挂 3 件、每个场景每年只开一次口，单世能撞到的新条目会变稀。本卡只验结构，没做 300 世触达率统计（属 A-01），建议 lead 或 A-01 跑一遍再定要不要调权重。
7. 数字口径：卡面「54→90」与实际不符（基线 57，本批 93）。文档数字建议 lead 统一改成「57→93 / 目标 90+」。

## 7. 改动文件清单

| 文件 | 改动 | 行数 |
|---|---|---|
| `src/data_mind.js` | `MINDS` 末尾追加 36 条（含一段批次注释），`MIND_MAX` 未动 | +472 |
| `docs/handoff/REPORT_M-01.md` | 本报告（新增） | 新增 |

`git diff --stat`：
```
 src/data_mind.js | 472 +++++++++++++++++++++++++++++++++++++++++++++++++++++++
 1 file changed, 472 insertions(+)
```
文件本身仍是 LF、UTF-8 无 BOM（打入前已核：`CRLF 0 LF 1385 BOM b'/* '`）。

## 8. 未做的事

- 未跑 `build-*` / `vite` / `release-check` / `publish.sh`，未部署；只推了自己的 `deliver/w1-M01` 分支（未推 main/assist、未 force、未把 token 写进任何文件）。
- 未实机抽卡：clone 无 `dist/`、素材、`node_modules`，无法起页面；「场景口被叫住」的观感请 lead 构建后抽 2–3 处（建议先抽 `mx_nvzi_row3`、`mx_xiao_thunder`、`mx_shen_letter`）。
- 未做 300 世触达/密度统计（属 A-01）；未改 `MIND_MAX`、未调权重曲线。
- 未给新增条目加 `chain` / `after` / `next` / `party` / `keepsake`（见 §6-④）。
- 未动 `src/data_mind.js` 之外任何源码；未改 `docs/handoff/TASKS_MULTI_AGENT.md` 与 `LEAD_NOTES.md`（归 lead）。
