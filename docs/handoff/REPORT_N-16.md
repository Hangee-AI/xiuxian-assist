# REPORT_N-16 · 新人物 4 人（4/4：洛清 / 宋绫 / 顾青 / 阿九）

## 给用户的三行话（请转给 lead）

- 交了：`deliver/N-16` 在 `7dda030` 之上补 `painter` 顾青、`night_walker` 阿九，`PEOPLE_ORDER_EXT4` 补齐 4 人；前两位洛清、宋绫逐字未动。
- 自检：`node --check` 0；`validate-content` 人物段 PASS 44 项（ORDER 27）、ERROR 0 · WARN 2；`test-ledger` 222 PASS；`sim-events 40` 年均 0.80 / 64 次；两人 `talkTo`/赠礼/邀约/战斗实跑通过。
- 想请 lead 定：`c_08/c_09` 与随机 NPC 图池（书斋女子 / 蒙面客）撞图怎么处理、顾青 85 段「停笔无名坟」是否与 M 轨画像线冲突、阿九 `like` 里的 `tally` 是否合适。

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
- `painter` 顾青与 `DISCIPLES` 里 `d_gu` 同名的问题（`docs/lore/main-quest-3.md` §5.7）：lead 已放行，按「入门前的顾青」写，不另造第二个画师、不改名。
- 第二轮（2026-12-16）：`painter`、`night_walker` 已补齐，`PEOPLE_ORDER_EXT4` 现为 4 人；详见 §7。

## 7. 第二轮补交：`painter` / `night_walker`（4/4）

### 7.1 本轮两人清单

| id | 姓名 / 称谓 | scene | art（未改） | bio 段数 | lines 档位 | invite.need | combat | like（现有物品 key） / hate |
|---|---|---|---|---:|---:|---:|---|---|
| `painter` | 顾青 · 山门外画师 | `plaza` | `c_08.png` | 5（0/15/35/60/85） | 5（0..4） | 35 | 援 / 5 | `herb`、`tally` / `blood` |
| `night_walker` | 阿九 · 夜行送货人 | `gate` | `c_09.png` | 5（0/15/35/60/85） | 5（0..4） | 35 | 援 / 6 | `hide`、`tally` / `jade` |

`PEOPLE_ORDER_EXT4 = ['noble_lady', 'red_blade', 'painter', 'night_walker']`；前两位的正文未动，本轮只追加两人并补 ORDER。

### 7.2 两人各一句定位

- **顾青：画活人难、画死人易的手艺人。** 话少、手稳、不改样；画舆图先自己走一遍，没走过的近路给钱也不画；画像不收定金，没人取的纸边黄了也不扔。写的是「入门前的顾青」，不碰 `d_gu` 的药圃、徒弟阶段和「我没有别的地方可去」那句入门台词，避免和 `DISCIPLES` 抢同一个人。
- **阿九：只认托付、不认人的夜路送货人。** 接货只问送到哪儿、交给谁、急不急；不拆包，不是不好奇，是「拆了就得替里头的东西做主」；认路不认脸，送到的信被当面烧了也不追问。她不是魔道、不是全知情报口，只提供「送到」和「没送到」。

与近邻的分界：顾青不碰赵阈的抄碑、老执事的抄经、说书人的旧事，只落在纸、墨、舆图、遗像上；阿九不碰裴七的「欠人必还」、绛衣的旧物鉴定、`w_13` 的商队账，只落在布包、信筒、鞋底、夜路。

### 7.3 自检原始输出（第二轮）

```text
$ node --check src/data_people_ext4.js
CHECK OK（退出码 0）

$ node scripts/validate-content.mjs
事件 550 · 心事 183 · 账本开头 34 · 回响链 38 · 人物 44

-- 3. 人物 PEOPLE --
   [PASS] 44 项 · PEOPLE_ORDER 27 人 / NPCS 11 人 · 错误 0 · 提示 0

-- 问题明细 --
   [WARN] EVENTS — 标题重复 2 次：「丹房起火」
   [WARN] LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔（brief 建议 ≥2）
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/test-ledger.mjs
===== 222 PASS / 0 FAIL =====

$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
事件种类 77，最多：o_pick×480 goal_pick×480 mt_calamity×360 q2_57_bigmeet2×40 s07_stele×40 q2_59_duel×40

$ node /tmp/n16check3.mjs
== painter ==
name=顾青 scene=plaza art=c_08.png bio=5 at=0/15/35/60/85 lines=01234 need=35 combat=援/5
like keys valid: true hate keys valid: true | like= herb+tally hate= blood
talk: 「坐。半个时辰。别动。」
gift like: 他接过去看了看，搁在桌角：「这个能入画。」当天就添了两笔。
gift ok: 「放着吧。」他把东西挪到纸边，继续画。
gift hate: 他没接：「血一干就发黑。画不了人。」
invite(未到门槛): 「这张还没干。你自去。」
invite(到门槛): 「成。等我收笔。」他把纸压好，笔别在袖口。
combat: 顾青把砚台里的残墨泼出去，趁对面闭眼，拉着你退 | 「墨进了眼，得洗半天。」他蹲下去捡笔。 | 他横过画板替你挡了一下，纸破了一层，人没退
== night_walker ==
name=阿九 scene=gate art=c_09.png bio=5 at=0/15/35/60/85 lines=01234 need=35 combat=援/6
like keys valid: true hate keys valid: true | like= hide+tally hate= jade
talk: 「有东西要送？说地方。别的不必讲。」
gift like: 她翻看了一下，收进内袋：「路上用得着。」没道谢，先问下一趟什么时候走。
gift ok: 「收下了。」她掂了掂，塞进包里，没多话。
gift hate: 她把玉推回来：「这个太亮。夜里走路，不带惹眼的东西。」
invite(未到门槛): 「这单还没送到。你等下一趟。」
invite(到门槛): 「成。你走前头，我断后——夜里，后头比前头要紧。」
combat: 阿九把信筒掷出去，人已经贴到墙根 | 「东西还在。走。」 | 她拽住你后领往墙根一带，自己贴着墙站定
PEOPLE = 44 ORDER = 27 | 4 人齐 = true
整句重复 = 0
```

两条 WARN 仍是基线旧账，非本卡新增；`sim-events` 的「事件种类」在 77–80 间浮动，年均 0.80 / 64 次不变。

### 7.4 待 lead 定（第二轮）

1. **`c_08` / `c_09` 撞随机图池**：`c_08.png` 在 `src/npc_pool.js` 附近标「书斋女子」（`e_shuzhai` 也在用），`c_09.png` 标「蒙面客」（`c09` / `wander`）。本卡按卡面保留 art；要不要给随机池或事件换图，请 lead 定。
2. **顾青 85 段的「无名坟」**：只写他停笔、把纸压在坟前，不替玩家选「画坟还是画空石」，也不写碑上名字；若与 M 轨 `mq3_gu_02_nameless` 的演出撞画面，我把这段改成「画到后山，他把纸压在石下」即可。
3. **阿九 `like` 里的 `tally`**：`tally` 的道具说明是「秘境里带出来的旧物」。若 lead 觉得她只该收布、皮、鞋底一类，可删掉 `tally`，只留 `hide`，结构不动。
4. **顾青 `like` 里的 `herb`**：这是给「入门前的顾青」留的一点药圃影子（与 `d_gu` 同人）；若 lead 最终认定 `painter` 与 `d_gu` 是两个人，我把 `herb` 换成 `jade`，避免提前绑定。
5. **阿九的 `scene`**：静态档案落 `gate`；主线夜送卡还会用到 `library`，但本卡不新增昼夜判定。若 lead 要她只在夜里出现，需要另接系统，不在 N-16 范围。
