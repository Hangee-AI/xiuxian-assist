# REPORT_N-16 · 新人物 4 人（第一版 2/4 样板，待反馈）

## 给用户的三行话（请转给 lead）

- 交了：`noble_lady` 洛清、`red_blade` 宋绫 两人完整词条（**第一版待反馈**），写在 `src/data_people_ext4.js`；`painter`、`night_walker` 等 `R-N-16` 回执后再补。
- 自检：`node --check` 0；`validate-content` 人物段 PASS 42 项、ERROR 0 · WARN 2；`sim-events 40` 退出 0；两人 `talkTo`/赠礼/邀约/战斗字段实跑通过。
- 想请 lead 定：洛清的 `scene` 取 `gate` 是否合适、`c_06/c_07` 与随机 NPC 图池撞脸怎么处理、「她要找的旧东西」留白要不要在 M 轨或后续卡里定死。

## 0. 交付信息

- 卡：N-16 ｜ 轨：N ｜ 基线：`origin/main` @ `432bc85` ｜ 分支：`deliver/N-16`
- 交付文件：`src/data_people_ext4.js`（仅此一文件）、`docs/handoff/REPORT_N-16.md`（本报告）。
- 未改 `data_people.js`、未改既有 40 人、未改其他 ext 文件；未新增系统字段、未新增物品。

## 1. 本轮两人清单

| id | 姓名 / 称谓 | scene | art（未改） | bio 段数 | lines 档位 | invite.need | combat | like（现有物品 key） / hate |
|---|---|---|---|---:|---:|---:|---|---|
| `noble_lady` | 洛清 · 外宗来客 | `gate` | `c_06.png` | 5（0/15/35/60/85） | 5（0..4） | 60 | 援 / 8 | `jade`、`tally` / `blood` |
| `red_blade` | 宋绫 · 镖路红刀 | `map` | `c_07.png` | 5（0/15/35/60/85） | 5（0..4） | 35 | 攻 / 10 | `hide`、`pill` / `charm` |

`name`/`art` 按卡面原样；`PEOPLE_ORDER_EXT4 = ['noble_lady', 'red_blade']`，等另两人补齐后再追加。

## 2. 逐条对卡面

- 两人均含：`name,title,role,scene,art,intro,meet,bio,traits,like,hate,lines,gift,invite,join,combat`。
- `bio` 均 5 段，`at` 依次 `0/15/35/60/85`，每段落在一个具体物件或动作上：洛清的拜帖、车内薄册、旧历、磨白的帖角；宋绫的红布刀柄、刻痕、垫轴的红刀、门后的刀。
- `lines` 均五档 `0..4`；`gift` 均含 `like/ok/hate`；`invite` 均含 `need/accept/refuse`；`join` 一句；`combat` 均含 `role/power/atk/win/cover`。
- `like/hate` 只用 `life.ITEMS` 里现有的 key：`jade`、`tally`、`blood`、`hide`、`pill`、`charm`（校验器逐项通过）。
- 场景合法：`gate`、`map`。`dsl` 为可选，与 N-15 一致未写。
- 未新增物品、事件、心事、账本、系统字段；`data_people.js` 末尾既有的 ext4 合并逻辑直接生效。

## 3. 两人怎么区分（写的时候盯的几条）

- **洛清：问句多、答句少。** 话里带「贵宗」「叨扰」「礼数」，礼数就是墙；她数人、记日子、留拜帖，不亮来意。台词落到纸、册、帖、玉这些能收进袖子里的东西上。
- **宋绫：先给吃的，再说钱和路。** 短句、嗓门大、开口就是「喂」「跟不跟」「扣一天钱」；不绕弯，也不装客气。她的细节是刀、车、货、脚钱、饼，不讲礼数。
- 两人不共用意象：洛清没有刀和酒，宋绫没有帖和册；洛清的战斗是「点到为止」，宋绫的是「货在人在」。
- 与既有近邻的边界：洛清不和 `w_13` 抢商队、不和 `jiangyi` 抢旧物鉴定，只记外宗看见的东西；宋绫不碰沈红绡的赌坊欠条，也不接周砚的对手位（按 `docs/lore/cast-and-chains-w4.md` 的口径）。

## 4. 自检原始输出

### `node --check src/data_people_ext4.js`

```text
node --check exit=0
```

### `node scripts/validate-content.mjs`

```text
-- 3. 人物 PEOPLE --
   [PASS] 42 项 · PEOPLE_ORDER 25 人 / NPCS 11 人 · 错误 0 · 提示 0
```

```text
================================================================
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
================================================================
```

两条 WARN 为基线原有（`EVENTS` 标题重复「丹房起火」、`LEDGER_RETURNS.med` 第一幕只挂 1 个第二笔），非本卡新增。

### `node scripts/sim-events.mjs 40`

```text
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 78，最多：o_pick×480 goal_pick×480 mt_calamity×360 q2_57_bigmeet2×40 s07_stele×40 q2_59_duel×40
```

退出码 0，无异常。

### 人物运行检查（临时 Node 脚本，未入库）

```text
== noble_lady ==
name=洛清 scene=gate art=c_06.png bio=5 lines=5 need=60 combat=援/8 汉字=665
talkTo ok=true delta=2 favor=2 text=「叨扰。借问一句——贵宗今年，收几人？」
gift jade: ok=true delta=6 favor=8 text=她接过去，先看边角的磨损，再看上面的旧痕：「有人戴过很多年。成色另说，我收。」
gift hide: ok=true delta=1 favor=9 text=「礼数到了。」她收下，让随行的人记了一笔，又问你想要什么回礼。
gift charm: ok=true delta=1 favor=10 text=「礼数到了。」她收下，让随行的人记了一笔，又问你想要什么回礼。
invite(未到门槛) ok=false text=「今日不成。我若跟你走，山门外那几辆车就没人看。」
invite(到门槛) ok=true text=她回头看了一眼随行的人，那人退开两步：「可以。路上若有人问我是谁，你来答。」
combat atk=洛清袖中一串玉珠弹出，正打在对方手腕上 win=「点到为止。贵宗的地方，我不取人性命。」 cover=她解下披风兜住来势，玉扣崩了一颗，滚进草里

== red_blade ==
name=宋绫 scene=map art=c_07.png bio=5 lines=5 need=35 combat=攻/10 汉字=547
talkTo ok=true delta=2 favor=2 text=「喂，山道上的。前头那道弯，最近有人堵没有？」
gift jade: ok=true delta=1 favor=3 text=「给我的？行，记你一功。」她塞进褡裢，拍了拍。
gift hide: ok=true delta=6 favor=9 text=她接过去掂了掂，又翻看边角：「路上用得着。你这人，送东西不送虚的。」
gift charm: ok=true delta=-5 favor=4 text=她把符推回来，晾在桌上：「我不认这个。真要命的时候，符烧得比人快。」
invite(未到门槛) ok=false text=「这趟货主催得急，耽一天扣一天钱。下回，我请你喝酒。」
invite(到门槛) ok=true text=「成。路上听我的，别自己拿主意。」她把刀往肩上一扛。
combat atk=宋绫红刀横着一撩，刀背先到，刃后到 win=「货在人在。这话不是白说的。」 cover=她抢上一步，用刀鞘替你架住，虎口震得发麻

PEOPLE=42 ORDER=25 含 noble_lady=true 含 red_blade=true
like keys: noble_lady=jade+tally/hate:blood | red_blade=hide+pill/hate:charm
ALL OK
```

## 5. 待 lead 定

1. **洛清的 `scene`**：本版取 `gate`（外宗车马停在山门外，人从门房进出）。若要强调她查旧历，也可落 `library`；两个都合法，取哪个由 lead 定，我再改。
2. **立绘与随机 NPC 图池撞脸**：`c_06.png` 在 `src/npc_pool.js` L81 标「师叔」，`c_07.png` L82 标「赭衣刀客」，且 `src/life.js` L8890 的 `e_daoke` 事件正用 `c_07.png`。本版按卡面保留 art 不动；是否给随机池换图或给事件换图，请 lead 定（下一轮 `painter` 用 `c_08.png` 也会撞 `e_shuzhai` 的「书斋女子」）。
3. **洛清「要找的旧东西」留白**：台词 3 只说到「找一样旧东西」，没写明是人、旧册还是交易权，避免与 C-19/C-20/C-25 抢线索。若 lead 要定死，我在下一版收口。
4. **宋绫的两个 like**：`hide`（包刀柄、补皮甲）、`pill`（路上用药）。若设定「走镖的不吃丹药」，可把 `pill` 换成 `bone`（磨刀/压车），不影响结构。
5. **洛清是否入 M 轨心事**：本卡只写人物档案，未写专属心事。按 lore，她缺「来此所要之物」的明确输入，建议 lead 先定再派 M 卡。

## 6. 已知不足 / 下一步

- 未实机看人物面板长文本与立绘裁切；未跑 build/发布，未跑 release-check。
- 汉字数为整份词条粗估（含字段值全文），只作参考，不作验收口径。
- `painter` 顾青与 `DISCIPLES` 里 `d_gu` 同名的问题（`docs/lore/main-quest-3.md` §5.7）仍需 lead 先拍板，下一轮开工前先问，不擅自改名。
- 下一轮：收到 `R-N-16` 后补 `painter`、`night_walker` 两位，再补齐 `PEOPLE_ORDER_EXT4` 四项。
