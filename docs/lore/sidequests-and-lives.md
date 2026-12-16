# 灵墟 · 支线 /「活法」20 条（S-08）

> 2026-12-15 · S 轨 · 设计稿，不写代码
> 只写 `docs/lore/sidequests-and-lives.md` + `docs/handoff/REPORT_S-08.md`；不改 `src/`。
> 每条 = 一种活法，3 张事件卡，从开头到收束；状态只用现有的 `story.flags` / `chronicle` / `ledger` / `mind` / `npc` 好感，不新增系统字段、NPC、物品。

## 0. 写法与边界

### 0.1 一条活法的结构

每条活法用 3 张 `event` 卡，id 为 `sqNN_a` / `sqNN_b` / `sqNN_c`：

- 第一张 `_a`：开头。写“你为什么走上这条活法”，落 `sqNN_a` 旗标。
- 第二张 `_b`：回响。`cond: flagOf(s,'sqNN_a')`，写“这条活法开始向你要东西”。
- 第三张 `_c`：收束。`cond: flagOf(s,'sqNN_b')`，写“你决定继续、转手，还是停在这里”。

三张都 `once: true`，都带 `scenes`、`ageMin` / `ageMax`、`cond`。不写 `next`，不新增事件字段；顺序靠旗标 + 年龄窗口，和现有 `EVENTS` 一样。

### 0.2 只用现有系统

| 要表达的东西 | 现有写法 | 不做什么 |
|---|---|---|
| 走到哪一步 | `setFlag(s,'sqNN_a')` / `flagOf(s,'sqNN_a')` | 不加步骤、进度、分支之类的新字段 |
| 欠了谁 | `ledgerAdd(s,{ chain, who, kind, due, note })` | 不新增第 9 条链；chain 只用现有 8 条 |
| 和谁更近 | `addFavor(s, id, n)` / `bond(s, id, n)` | 不新增 NPC；who/npc 只用 `PEOPLE` / `NPCS` 里的 id |
| 心事 | `mindDo(s, key, n)` 推进现有 `MINDS` 的计数；`mindOffer(s, id)` 挂现有心事 | 不新增心事字段；不硬造 `MINDS` 里没有的 id |
| 结局 | 只读 `endingOf` 已认的旗标，或给判词加一句 | 不写 `resolve`；不自己造结局 key |
| 日志 | `log(s,'deed'|'omen'|'bond'|'evil', text, npc?)` | 不新增日志类型 |

### 0.3 触发与代价的尺度

- 年龄窗口按现有主线/事件节奏：山门 18–30，内门 28–45，山底 40–58，井口 55–75。
- 代价至少一项：寿元 `spend(s,1..3)`、灵石 `spendLingshi`、药/丹 `addItem(...,-1)`、好感 `addFavor(...,-4..-8)`、业 `karma+1`、或“错过另一条活法”的旗标。
- 凡是 `addItem(...,-1)` 的选项，都加 `cond: hasItem(s,'id',1)`；凡是 `spendLingshi(s,N)` 的选项，都加 `cond: ensure(s).lingshi >= N`。没有就不显示，不许把物品/灵石扣成负数。
- 功德克制在 `gainMerit 4..8`，悟 `+1`（极少数 `+2`），不靠一条支线把道行堆穿。

---

## 1. 样板两条（第一版待反馈）

### SQ-01 · 看火的人

| 项 | 内容 |
|---|---|
| 活法 | 不争大比，也不下山。你在丹房看火，靠一炉一炉丹换一个“留在山上”的名分。 |
| 触发 | 22–38 岁；`scenes:['alchemy']`；`cond: !flagOf(s,'sq01_a') && favorOf(s,'chen') >= 15` |
| 代价 | 寿元、药材、灵石；看火看久了，手会抖。 |
| 账本钩子 | `chain:'med'`，`who:'chen'`，`kind:'pact'`，`due:+6`：你欠陈执事一炉“看得过去的丹”。到期未还，账本照常记 `dirty`。 |
| 心事钩子 | `mind:'chen_brew'`（开一次炉）、`mind:'chen_last'`（一本火候手记）；用 `mindDo(s,'brew',1)` 推进，不新增心事。 |
| 结局钩子 | `ending:'bound'`：`med` 账未清时，账本结局的判词多一句“丹房那炉火，你还欠着”；`ending:'stele'`：`sq01_c` 选“开一炉”且账清时，碑上多一行小字。只读账本状态，不改 `endingOf`。 |
| 实现 | 3 张 event 卡 `sq01_a/b/c`，`once:true`；`sq01_b` 的 `cond` 读 `sq01_a`，`sq01_c` 读 `sq01_b`；`fx` 只用 `spend` / `spendLingshi` / `gainMerit` / `addFavor` / `ledgerAdd` / `mindDo` / `setFlag` / `log`。不加字段，不加 NPC。 |

**3 步**

1. **`sq01_a` · 看火的人（一）** — 触发：22 岁后，丹房；陈执事把炉门交给你看一夜。
   - A 守到天亮：`spend(s,1)`；`gainMerit(s,4)`；`addFavor(s,'chen',4)`；`setFlag(s,'sq01_a')`；`log(s,'deed','你在丹房看了一夜火，没让炉门灭。','chen')`。
   - B 叫小满来替：`addFavor(s,'chen',-4)`；`addFavor(s,'xiao',2)`；`setFlag(s,'sq01_a')`；`setFlag(s,'sq01_a_xiao')`；`log(s,'omen','你看火看到一半，把小满叫来了。','xiao')`。
   - C 只添一次柴就走：`setFlag(s,'sq01_a')`；`setFlag(s,'sq01_a_cold')`；`log(s,'omen','你给炉子添了一次柴，就走了。','chen')`。
2. **`sq01_b` · 看火的人（二）** — 触发：26 岁后，`flagOf(s,'sq01_a')`；炉火忽然倒灌，陈执事不在。
   - A 按他教的分寸压火：`spend(s,1)`；`mindDo(s,'brew',1)`；`setFlag(s,'sq01_b')`；`setFlag(s,'sq01_b_steady')`；`log(s,'deed','炉火倒灌，你按陈执事教的分寸压住了。','chen')`。
   - B 加一味药把火吊住：`addItem(s,'herb',-1)`；`gainMerit(s,4)`；`setFlag(s,'sq01_b')`；`log(s,'deed','你加了一味药，把炉火吊住了。')`。
   - C 封炉，等他回来：`addFavor(s,'chen',-4)`；`setFlag(s,'sq01_b')`；`setFlag(s,'sq01_b_wait')`；`log(s,'omen','你把炉子封了，等陈执事回来。','chen')`。
3. **`sq01_c` · 看火的人（三）** — 触发：32 岁后，`flagOf(s,'sq01_b')`；陈执事让你自己开一炉。
   - A 开一炉：`addItem(s,'herb',-2)`；`spendLingshi(s,2)`；`gainMerit(s,8)`；`ledgerAdd(s,{ chain:'med', who:'chen', kind:'pact', due:ensure(s).year+6, note:'替陈执事看火，欠一炉像样的丹' })`；`setFlag(s,'sq01_c')`；`setFlag(s,'sq01_c_open')`；`log(s,'deed','你自己开了一炉丹，火没断。','chen')`。
   - B 只守不开：`addFavor(s,'chen',6)`；`mindDo(s,'brew',1)`；`setFlag(s,'sq01_c')`；`setFlag(s,'sq01_c_watch')`；`log(s,'bond','你没有开炉，只替陈执事守了一夜。','chen')`。
   - C 把炉让给小满：`addFavor(s,'xiao',6)`；`addFavor(s,'chen',-2)`；`setFlag(s,'sq01_c')`；`setFlag(s,'sq01_c_give')`；`log(s,'bond','你把第一炉让给了小满。','xiao')`。

---

### SQ-02 · 剑冢的第四夜

| 项 | 内容 |
|---|---|
| 活法 | 不拜师，不在大比上出头。你每天夜里去剑冢，擦一柄没有名字的剑。 |
| 触发 | 24–55 岁；`scenes:['sword']`；`cond: !flagOf(s,'sq02_a') && (favorOf(s,'nvzi') >= 15 || favorOf(s,'baitang') >= 15)` |
| 代价 | 寿元、手伤、业力；剑不是你的，擦久了会认人。 |
| 账本钩子 | 不落新账；只读 `chain:'swordlend'`（白棠借剑）。若这条账还在，第三步“还剑”多一句“你想起白棠那把还没还的剑”。 |
| 心事钩子 | `mind:'nvzi_sword'`（再去一次剑冢）、`mind:'baitang_sword'`（陪她去剑冢）；用 `mindDo(s,'visit_sword',1)` 推进。 |
| 结局钩子 | `ending:'stele'`：`sq02_c` 选“留下剑”且剑冢好感 ≥35 时，碑上多一道剑痕；`ending:'nameless'`：选“熔了”时，判词写“你把名字和剑一起化了”。只读旗标。 |
| 实现 | 3 张 event 卡 `sq02_a/b/c`，`scenes:['sword']`；`sq02_b` 读 `sq02_a`，`sq02_c` 读 `sq02_b`；`fx` 只用 `spend` / `gainMerit` / `addFavor` / `addSpanYears` / `karma` / `setFlag` / `log` / `mindDo`。不新增剑种、不新增 NPC。 |

**3 步**

1. **`sq02_a` · 剑冢的第四夜（一）** — 触发：24 岁后，剑冢关门；你翻墙进去，看见那柄无主剑。
   - A 擦一夜：`spend(s,1)`；`gainMerit(s,4)`；`mindDo(s,'visit_sword',1)`；`setFlag(s,'sq02_a')`；`log(s,'deed','你在剑冢擦了一夜那柄无主剑。')`。
   - B 把剑带走：`karma(s,1)`；`setFlag(s,'sq02_a')`；`setFlag(s,'sq02_a_take')`；`log(s,'evil','你把剑冢里那柄无主剑带走了。')`。
   - C 看一眼就回去：`setFlag(s,'sq02_a')`；`setFlag(s,'sq02_a_look')`；`log(s,'omen','你在剑冢门口站了一会儿，没进去。')`。
2. **`sq02_b` · 剑冢的第四夜（二）** — 触发：30 岁后，`flagOf(s,'sq02_a')`；那柄剑在夜里响。
   - A 拔剑：`spend(s,1)`；`gainMerit(s,6)`；`addFavor(s,'nvzi',4)`；`setFlag(s,'sq02_b')`；`setFlag(s,'sq02_b_draw')`；`log(s,'deed','你在剑冢拔了那柄剑，剑鸣了很久。','nvzi')`。
   - B 听一夜：`spend(s,1)`；`ensure(s).wu += 1`；`setFlag(s,'sq02_b')`；`setFlag(s,'sq02_b_listen')`；`log(s,'omen','你在剑冢听了一夜剑鸣。')`。
   - C 告诉守剑人：`addFavor(s,'nvzi',6)`；`setFlag(s,'sq02_b')`；`setFlag(s,'sq02_b_tell')`；`log(s,'bond','你把剑鸣的事告诉了守剑人。','nvzi')`。
3. **`sq02_c` · 剑冢的第四夜（三）** — 触发：40 岁后，`flagOf(s,'sq02_b')`；剑自己回到你门口。
   - A 留下：`spend(s,1)`；`gainMerit(s,8)`；`setFlag(s,'sq02_c')`；`setFlag(s,'sq02_c_keep')`；`log(s,'deed','那柄剑自己回到你门口，你留下了它。')`。
   - B 还回去：`gainMerit(s,8)`；`addFavor(s,'nvzi',6)`；`setFlag(s,'sq02_c')`；`setFlag(s,'sq02_c_return')`；`log(s,'bond','你把剑还回了剑冢。','nvzi')`。
   - C 熔了：`karma(s,1)`；`addSpanYears(s,-1)`；`setFlag(s,'sq02_c')`；`setFlag(s,'sq02_c_melt')`；`log(s,'evil','你把那柄剑熔了。')`。

---

## 2. 其余十八条（同批起稿）

### SQ-03 · 符纸的背面

| 项 | 内容 |
|---|---|
| 活法 | 在符摊打下手，画符换饭钱。不练剑，也不进丹房。 |
| 触发 | 20–55 岁；`scenes:['map','gate']`；`cond: !flagOf(s,'sq03_a') && favorOf(s,'fu') >= 15` |
| 代价 | 灵石、业力、好感；假符卖出去，账会回来。 |
| 账本钩子 | 不落新账；只读 `chain:'lend'`（沈三借还）。若沈三的账未清，第三步“接摊”多一句“你想起还欠着六块灵石的人”。 |
| 心事钩子 | `mind:'fu_charm'`（一张符）、`mind:'mx_fu_tally'`（赊账本）；用 `mindDo(s,'craft_fu',1)` 推进。 |
| 结局钩子 | `ending:'nameless'`：`sq03_c` 选“收摊”且没留下真符时，判词写“山门的名册上没有你，山道上多了一个画符的”；`ending:'stele'`：选“接摊”且功德 ≥40 时，碑上多一个很小的“符”字。 |
| 实现 | 3 张 event 卡 `sq03_a/b/c`，`scenes:['map','gate']`；`sq03_b` 读 `sq03_a`，`sq03_c` 读 `sq03_b`；`fx` 只用 `spend` / `spendLingshi` / `addLingshi` / `gainMerit` / `addFavor` / `karma` / `setFlag` / `log` / `mindDo`。 |

**3 步**

1. **`sq03_a` · 符纸的背面（一）** — 触发：20 岁后，山道符摊；卖符人让你看半天摊。
   - A 好好看摊：`spend(s,1)`；`addLingshi(s,2)`；`addFavor(s,'fu',4)`；`setFlag(s,'sq03_a')`；`log(s,'deed','你替卖符人看了半天摊，卖出去两张符。','fu')`。
   - B 画一张假符：`karma(s,1)`；`addLingshi(s,3)`；`setFlag(s,'sq03_a')`；`setFlag(s,'sq03_a_fake')`；`log(s,'evil','你画了一张假符，卖给了一个外门弟子。')`。
   - C 只坐着：`setFlag(s,'sq03_a')`；`setFlag(s,'sq03_a_sit')`；`log(s,'omen','你在符摊边坐了半天，一张也没卖。')`。
2. **`sq03_b` · 符纸的背面（二）** — 触发：26 岁后，`flagOf(s,'sq03_a')`；客人拿着符回来退。
   - A 认账，退钱：`spendLingshi(s,2)`；`addFavor(s,'fu',4)`；`gainMerit(s,4)`；`setFlag(s,'sq03_b')`；`log(s,'deed','客人来退符，你认了账。','fu')`。
   - B 不认：`addFavor(s,'fu',-4)`；`karma(s,1)`；`setFlag(s,'sq03_b')`；`setFlag(s,'sq03_b_deny')`；`log(s,'evil','客人来退符，你没有认。')`。
   - C 换一张：`spend(s,1)`；`addFavor(s,'fu',2)`；`setFlag(s,'sq03_b')`；`log(s,'deed','你给客人换了一张符。','fu')`。
3. **`sq03_c` · 符纸的背面（三）** — 触发：34 岁后，`flagOf(s,'sq03_b')`；卖符人让你自己画一张真的。
   - A 画一张真的：`mindDo(s,'craft_fu',1)`；`gainMerit(s,6)`；`setFlag(s,'sq03_c')`；`setFlag(s,'sq03_c_true')`；`log(s,'deed','你画出了第一张真的符。','fu')`。
   - B 把摊子接过来：`spendLingshi(s,3)`；`addLingshi(s,4)`；`setFlag(s,'sq03_c')`；`setFlag(s,'sq03_c_take')`；`log(s,'deed','你把符摊接了过来。','fu')`。
   - C 收摊：`setFlag(s,'sq03_c')`；`setFlag(s,'sq03_c_close')`；`log(s,'omen','你把符摊收了，山道上少了一个摊子。')`。

---

### SQ-04 · 药圃的第三条垄

| 项 | 内容 |
|---|---|
| 活法 | 不练剑，种药、认草，给山门供药。你记得每一株药该在第几年收。 |
| 触发 | 21–45 岁；`scenes:['forest','alchemy']`；`cond: !flagOf(s,'sq04_a') && (favorOf(s,'qingwu') >= 15 || favorOf(s,'xiao') >= 15)` |
| 代价 | 药材、灵石、寿元；药圃旱一次，收成要等三年。 |
| 账本钩子 | `chain:'herbhelp'`，`who:'qingwu'`，`kind:'favor'`，`due:+6`：青梧欠你一批药苗；到期可收，也可免。 |
| 心事钩子 | `mind:'qingwu_basket'`（半篮就够）、`mind:'xiao_herb'`（小满的药）；用 `mindDo(s,'herb',1)` 推进。 |
| 结局钩子 | `ending:'heir'`：`sq04_c` 选“把第三条垄给小满”且小满好感 ≥35 时，大限页的“传”多一句“药圃的第三条垄还有人种”；`ending:'return'`：选“全交山门”且功德 ≥50 时加一句。 |
| 实现 | 3 张 event 卡 `sq04_a/b/c`，`scenes:['forest','alchemy']`；`sq04_b` 读 `sq04_a`，`sq04_c` 读 `sq04_b`；`fx` 只用 `addItem` / `spend` / `spendLingshi` / `addLingshi` / `gainMerit` / `addFavor` / `ledgerAdd` / `setFlag` / `log` / `mindDo`。 |

**3 步**

1. **`sq04_a` · 药圃的第三条垄（一）** — 触发：21 岁后，药圃；青梧让你帮她分根。
   - A 分一下午：`spend(s,1)`；`addItem(s,'herb',-1)`；`addFavor(s,'qingwu',4)`；`mindDo(s,'herb',1)`；`setFlag(s,'sq04_a')`；`log(s,'deed','你帮青梧分了一下午药根。','qingwu')`。
   - B 只挑大株：`addItem(s,'herb',1)`；`karma(s,1)`；`setFlag(s,'sq04_a')`；`setFlag(s,'sq04_a_pick')`；`log(s,'omen','你只挑了大株药，把小的留在垄里。')`。
   - C 不碰：`setFlag(s,'sq04_a')`；`setFlag(s,'sq04_a_leave')`；`log(s,'omen','你从药圃边走过去，没有停。')`。
2. **`sq04_b` · 药圃的第三条垄（二）** — 触发：27 岁后，`flagOf(s,'sq04_a')`；药圃旱了，第三条垄先枯。
   - A 挑水浇：`spend(s,1)`；`addFavor(s,'qingwu',4)`；`setFlag(s,'sq04_b')`；`setFlag(s,'sq04_b_water')`；`log(s,'deed','你挑水浇了药圃的第三条垄。','qingwu')`。
   - B 找小满帮忙：`addFavor(s,'xiao',4)`；`addFavor(s,'qingwu',-2)`；`setFlag(s,'sq04_b')`；`setFlag(s,'sq04_b_xiao')`；`log(s,'bond','你去找小满，一起把药圃浇了。','xiao')`。
   - C 放弃这一垄：`karma(s,1)`；`setFlag(s,'sq04_b')`；`setFlag(s,'sq04_b_give')`；`log(s,'omen','你放弃了药圃的第三条垄。')`。
3. **`sq04_c` · 药圃的第三条垄（三）** — 触发：34 岁后，`flagOf(s,'sq04_b')`；药收了，青梧让你自己分。
   - A 把第三条垄给小满：`addFavor(s,'xiao',6)`；`gainMerit(s,4)`；`setFlag(s,'sq04_c')`；`setFlag(s,'sq04_c_give')`；`log(s,'bond','你把药圃的第三条垄给了小满。','xiao')`。
   - B 全交山门：`addLingshi(s,4)`；`gainMerit(s,8)`；`setFlag(s,'sq04_c')`；`setFlag(s,'sq04_c_sect')`；`log(s,'deed','你把这一季的药全交给了山门。')`。
   - C 留给自己：`addLingshi(s,6)`；`ledgerAdd(s,{ chain:'herbhelp', who:'qingwu', kind:'favor', due:ensure(s).year+6, note:'青梧欠你一批药苗' })`；`setFlag(s,'sq04_c')`；`setFlag(s,'sq04_c_self')`；`log(s,'omen','你把这一季的药留下了。','qingwu')`。

---

### SQ-05 · 账房的灯

| 项 | 内容 |
|---|---|
| 活法 | 不修行，替执事房抄账、对账。你靠一笔一笔的数目，留在山门。 |
| 触发 | 25–55 岁；`scenes:['library','plaza']`；`cond: !flagOf(s,'sq05_a') && (favorOf(s,'zhao') >= 15 || favorOf(s,'elder_03') >= 15)` |
| 代价 | 寿元、灵石、业力；改一个数，后面要用十个数来圆。 |
| 账本钩子 | `chain:'lend'`，`who:'zhao'`，`kind:'pact'`，`due:+6`：你替赵阈平一笔账，他答应在执法堂替你说话；到期未清，账本记 `dirty`。 |
| 心事钩子 | `mind:'mx_self_ledger'`（翻旧账）、`mind:'mx2_lv02_slip'`（一张欠条）；用 `mindDo(s,'copy',1)` 推进。 |
| 结局钩子 | `ending:'bound'`：`lend` 账未清且 `dirty` 时，账本结局的判词多一句“账房的灯还亮着”；`ending:'stele'`：`sq05_c` 选“救账”且账清时加一句。 |
| 实现 | 3 张 event 卡 `sq05_a/b/c`，`scenes:['library','plaza']`；`sq05_b` 读 `sq05_a`，`sq05_c` 读 `sq05_b`；`fx` 只用 `spend` / `spendLingshi` / `addLingshi` / `gainMerit` / `addFavor` / `karma` / `ledgerAdd` / `setFlag` / `log` / `mindDo`。 |

**3 步**

1. **`sq05_a` · 账房的灯（一）** — 触发：25 岁后，藏经阁；赵阈把一页账推给你。
   - A 照抄：`spend(s,1)`；`addFavor(s,'zhao',4)`；`mindDo(s,'copy',1)`；`setFlag(s,'sq05_a')`；`log(s,'deed','你替赵阈抄了一页账。','zhao')`。
   - B 改一个数：`karma(s,1)`；`addLingshi(s,2)`；`setFlag(s,'sq05_a')`；`setFlag(s,'sq05_a_false')`；`log(s,'evil','你替赵阈抄账，改了一个数。')`。
   - C 不接：`addFavor(s,'zhao',-4)`；`setFlag(s,'sq05_a')`；`setFlag(s,'sq05_a_refuse')`；`log(s,'omen','赵阈把账推过来，你又推了回去。','zhao')`。
2. **`sq05_b` · 账房的灯（二）** — 触发：31 岁后，`flagOf(s,'sq05_a')`；年例的账对不上，执事房查到你。
   - A 查到底：`spend(s,1)`；`gainMerit(s,6)`；`setFlag(s,'sq05_b')`；`setFlag(s,'sq05_b_check')`；`log(s,'deed','你把年例的账查到了底。')`。
   - B 认下缺的数：`spendLingshi(s,4)`；`setFlag(s,'sq05_b')`；`setFlag(s,'sq05_b_pay')`；`log(s,'omen','年例的账对不上，你把缺的数认下了。')`。
   - C 报到执法堂：`addFavor(s,'elder_03',4)`；`addFavor(s,'zhao',-6)`；`setFlag(s,'sq05_b')`；`setFlag(s,'sq05_b_report')`；`log(s,'deed','你把账上的事报到了执法堂。','elder_03')`。
3. **`sq05_c` · 账房的灯（三）** — 触发：38 岁后，`flagOf(s,'sq05_b')`；账房失火，账本还在里面。
   - A 救账：`spend(s,1)`；`gainMerit(s,8)`；`ledgerAdd(s,{ chain:'lend', who:'zhao', kind:'pact', due:ensure(s).year+6, note:'替赵阈平一笔账，他答应在执法堂替你说话' })`；`setFlag(s,'sq05_c')`；`setFlag(s,'sq05_c_save')`；`log(s,'deed','账房失火，你先把账本抢了出来。','zhao')`。
   - B 先救自己：`karma(s,1)`；`setFlag(s,'sq05_c')`；`setFlag(s,'sq05_c_self')`；`log(s,'evil','账房失火，你先跑了出来。')`。
   - C 把账带走：`addLingshi(s,5)`；`karma(s,1)`；`setFlag(s,'sq05_c')`；`setFlag(s,'sq05_c_take')`；`log(s,'evil','账房失火，你带走了一本账。')`。

---

### SQ-06 · 厨下的盐

| 项 | 内容 |
|---|---|
| 活法 | 在斋堂帮厨，管一口锅。你不争名次，靠一碗热饭让人记住你。 |
| 触发 | 18–60 岁；`scenes:['plaza','map']`；`cond: !flagOf(s,'sq06_a') && favorOf(s,'w_09') >= 15` |
| 代价 | 灵石、口粮、寿元；盐放多了，一顿饭就毁了。 |
| 账本钩子 | 不落新账；只读 `chain:'save'`（小满）。若小满的账未清，第三步“留一碗”多一句“你想起那个总说吃不饱的药童”。 |
| 心事钩子 | `mind:'mx2_w09_salt'`（汤淡了）、`mind:'mx_self_teabowl'`（茶摊的碗）；用 `mindDo(s,'visit_plaza',1)` 推进。 |
| 结局钩子 | `ending:'nameless'`：`sq06_c` 选“全给自己”时，判词写“山门记得每一顿饭，没记住做饭的人”；`ending:'back'`：选“给井口留一碗”且渡过雷时加一句。 |
| 实现 | 3 张 event 卡 `sq06_a/b/c`，`scenes:['plaza','map']`；`sq06_b` 读 `sq06_a`，`sq06_c` 读 `sq06_b`；`fx` 只用 `spend` / `spendLingshi` / `addLingshi` / `gainMerit` / `addFavor` / `setFlag` / `log` / `mindDo`。 |

**3 步**

1. **`sq06_a` · 厨下的盐（一）** — 触发：18 岁后，斋堂；盲厨子把一锅汤推到你面前。
   - A 尝一口，说淡了：`spend(s,1)`；`addFavor(s,'w_09',4)`；`mindDo(s,'visit_plaza',1)`；`setFlag(s,'sq06_a')`；`log(s,'deed','你替盲厨子尝了汤，说淡了。','w_09')`。
   - B 加一把盐：`spendLingshi(s,1)`；`addFavor(s,'w_09',2)`；`setFlag(s,'sq06_a')`；`setFlag(s,'sq06_a_salt')`；`log(s,'deed','你往汤里加了一把盐。','w_09')`。
   - C 不说：`setFlag(s,'sq06_a')`；`setFlag(s,'sq06_a_silent')`；`log(s,'omen','你尝了汤，没有说。')`。
2. **`sq06_b` · 厨下的盐（二）** — 触发：26 岁后，`flagOf(s,'sq06_a')`；山门断粮，斋堂只够熬一锅粥。
   - A 把自己的口粮添进去：`spend(s,1)`；`gainMerit(s,6)`；`addFavor(s,'w_09',4)`；`setFlag(s,'sq06_b')`；`setFlag(s,'sq06_b_give')`；`log(s,'deed','山门断粮，你把自己的口粮添进了锅里。')`。
   - B 下山买米：`spendLingshi(s,3)`；`gainMerit(s,4)`；`setFlag(s,'sq06_b')`；`setFlag(s,'sq06_b_buy')`；`log(s,'deed','你下山背回半袋米。')`。
   - C 先顾自己：`karma(s,1)`；`setFlag(s,'sq06_b')`；`setFlag(s,'sq06_b_self')`；`log(s,'evil','山门断粮，你先给自己盛了一碗。')`。
3. **`sq06_c` · 厨下的盐（三）** — 触发：34 岁后，`flagOf(s,'sq06_b')`；年夜饭，锅里只剩最后一碗。
   - A 给井口留一碗：`spend(s,1)`；`gainMerit(s,8)`；`setFlag(s,'sq06_c')`；`setFlag(s,'sq06_c_well')`；`log(s,'deed','年夜饭，你把最后一碗留给了井口。')`。
   - B 给守台老人留一碗：`addFavor(s,'laozu',6)`；`gainMerit(s,6)`；`setFlag(s,'sq06_c')`；`setFlag(s,'sq06_c_laozu')`；`log(s,'bond','年夜饭，你把最后一碗端给了守台老人。','laozu')`。
   - C 自己吃了：`karma(s,1)`；`setFlag(s,'sq06_c')`；`setFlag(s,'sq06_c_self')`；`log(s,'omen','年夜饭，你把最后一碗自己吃了。')`。

---

### SQ-07 · 说书人的下一回

| 项 | 内容 |
|---|---|
| 活法 | 跟说书人学讲故事，把山门里的事讲给山下听。你不修仙，修一张嘴。 |
| 触发 | 20–65 岁；`scenes:['plaza','map']`；`cond: !flagOf(s,'sq07_a') && favorOf(s,'w_06') >= 15` |
| 代价 | 寿元、业力、好感；故事讲出去，就收不回来。 |
| 账本钩子 | 不落新账；只读 `chain:'lend'`（沈三借还）。若沈三的账未清，第三步“讲沈三”多一句“那个借灵石的人还没还”。 |
| 心事钩子 | `mind:'mx2_w06_book'`（书里的你）、`mind:'shen_letter'`（内门捎来的信）；用 `mindDo(s,'copy',1)` 推进。 |
| 结局钩子 | `ending:'stele'`：`sq07_c` 选“写下来”且功德 ≥40 时，碑上多一句“有人把你的故事讲到了山下”；`ending:'nameless'`：选“不收钱”时加一句“山门没有你的名字，山下有”。 |
| 实现 | 3 张 event 卡 `sq07_a/b/c`，`scenes:['plaza','map']`；`sq07_b` 读 `sq07_a`，`sq07_c` 读 `sq07_b`；`fx` 只用 `spend` / `addLingshi` / `gainMerit` / `addFavor` / `karma` / `setFlag` / `log` / `mindDo`。 |

**3 步**

1. **`sq07_a` · 说书人的下一回（一）** — 触发：20 岁后，广场；说书人让你替他接一段。
   - A 接一段：`spend(s,1)`；`gainMerit(s,4)`；`addFavor(s,'w_06',4)`；`mindDo(s,'copy',1)`；`setFlag(s,'sq07_a')`；`log(s,'deed','你替说书人接了一段。','w_06')`。
   - B 讲自己的事：`addFavor(s,'w_06',2)`；`setFlag(s,'sq07_a')`；`setFlag(s,'sq07_a_self')`；`log(s,'bond','你把自己的事讲给了说书人。','w_06')`。
   - C 只听：`setFlag(s,'sq07_a')`；`setFlag(s,'sq07_a_listen')`；`log(s,'omen','你站在人群后头，听完了那一回。')`。
2. **`sq07_b` · 说书人的下一回（二）** — 触发：28 岁后，`flagOf(s,'sq07_a')`；有人来对质，说你讲错了。
   - A 认错：`addFavor(s,'w_06',4)`；`gainMerit(s,4)`；`setFlag(s,'sq07_b')`；`setFlag(s,'sq07_b_true')`；`log(s,'deed','有人来对质，你认了错。','w_06')`。
   - B 编下去：`karma(s,1)`；`addLingshi(s,2)`；`setFlag(s,'sq07_b')`；`setFlag(s,'sq07_b_lie')`；`log(s,'evil','有人来对质，你把故事编了下去。')`。
   - C 走开：`addFavor(s,'w_06',-4)`；`setFlag(s,'sq07_b')`；`setFlag(s,'sq07_b_leave')`；`log(s,'omen','有人来对质，你走开了。')`。
3. **`sq07_c` · 说书人的下一回（三）** — 触发：38 岁后，`flagOf(s,'sq07_b')`；说书人让你接摊。
   - A 接摊：`addLingshi(s,3)`；`addFavor(s,'w_06',6)`；`setFlag(s,'sq07_c')`；`setFlag(s,'sq07_c_take')`；`log(s,'deed','你把说书摊接了过来。','w_06')`。
   - B 把故事写下来：`spend(s,1)`；`gainMerit(s,8)`；`setFlag(s,'sq07_c')`；`setFlag(s,'sq07_c_write')`；`log(s,'deed','你把山门的故事写了下来。')`。
   - C 不收钱讲一回：`gainMerit(s,8)`；`setFlag(s,'sq07_c')`；`setFlag(s,'sq07_c_free')`；`log(s,'deed','你不收钱，讲了一回。')`。

---

### SQ-08 · 商队的空驮架

| 项 | 内容 |
|---|---|
| 活法 | 跟商队走货，赚差价。你不靠宗门月例，靠一双脚和一张嘴。 |
| 触发 | 22–55 岁；`scenes:['map','gate']`；`cond: !flagOf(s,'sq08_a') && (favorOf(s,'w_13') >= 15 || ensure(s).lingshi >= 10)` |
| 代价 | 灵石、寿元、业力；货在路上丢了，得自己赔。 |
| 账本钩子 | `chain:'lend'`，`who:'w_13'`，`kind:'pact'`，`due:+8`：你和商队女子合伙进一批货；到期未清，账本记 `dirty`。 |
| 心事钩子 | `mind:'mx2_w13_bead'`（少一颗珠子）、`mind:'mx_fu_scale'`（缺了秤星）；用 `mindDo(s,'visit_map',1)` 推进。 |
| 结局钩子 | `ending:'back'`：`sq08_c` 选“散伙”且下山又回时，判词多一句“你在山道上做过几趟买卖”；`ending:'stele'`：选“入股”且账清时加一句。 |
| 实现 | 3 张 event 卡 `sq08_a/b/c`，`scenes:['map','gate']`；`sq08_b` 读 `sq08_a`，`sq08_c` 读 `sq08_b`；`fx` 只用 `spend` / `spendLingshi` / `addLingshi` / `gainMerit` / `addFavor` / `karma` / `ledgerAdd` / `setFlag` / `log` / `mindDo`。 |

**3 步**

1. **`sq08_a` · 商队的空驮架（一）** — 触发：22 岁后，舆图；商队女子让你看一副空驮架。
   - A 看驮架：`spend(s,1)`；`addLingshi(s,3)`；`mindDo(s,'visit_map',1)`；`setFlag(s,'sq08_a')`；`log(s,'deed','你替商队看了一副驮架。','w_13')`。
   - B 抽一件：`karma(s,1)`；`addLingshi(s,5)`；`setFlag(s,'sq08_a')`；`setFlag(s,'sq08_a_take')`；`log(s,'evil','你从商队的驮架上抽了一件。')`。
   - C 不接：`setFlag(s,'sq08_a')`；`setFlag(s,'sq08_a_refuse')`；`log(s,'omen','商队女子让你看驮架，你没有接。')`。
2. **`sq08_b` · 商队的空驮架（二）** — 触发：30 岁后，`flagOf(s,'sq08_a')`；山道上有人劫道。
   - A 给钱：`spendLingshi(s,4)`；`setFlag(s,'sq08_b')`；`setFlag(s,'sq08_b_pay')`；`log(s,'omen','山道上有人劫道，你把钱给了。')`。
   - B 打：`spend(s,1)`；`gainMerit(s,4)`；`setFlag(s,'sq08_b')`；`setFlag(s,'sq08_b_fight')`；`log(s,'deed','山道上有人劫道，你打了一架。')`。
   - C 跑：`spendLingshi(s,2)`；`setFlag(s,'sq08_b')`；`setFlag(s,'sq08_b_run')`；`log(s,'omen','山道上有人劫道，你跑了。')`。
3. **`sq08_c` · 商队的空驮架（三）** — 触发：38 岁后，`flagOf(s,'sq08_b')`；商队女子让你入股。
   - A 入股：`spendLingshi(s,6)`；`ledgerAdd(s,{ chain:'lend', who:'w_13', kind:'pact', due:ensure(s).year+8, note:'和商队女子合伙进一批货' })`；`setFlag(s,'sq08_c')`；`setFlag(s,'sq08_c_invest')`；`log(s,'deed','你入了商队的一股。','w_13')`。
   - B 只拿工钱：`addLingshi(s,2)`；`setFlag(s,'sq08_c')`；`setFlag(s,'sq08_c_wage')`；`log(s,'omen','你只拿了这一趟的工钱。')`。
   - C 散伙：`setFlag(s,'sq08_c')`；`setFlag(s,'sq08_c_leave')`；`log(s,'omen','你和商队散了伙。','w_13')`。

---

### SQ-09 · 夜路的火把

| 项 | 内容 |
|---|---|
| 活法 | 替人走夜路送信、送货。你不在山上争，靠一双脚赚脚钱。 |
| 触发 | 20–55 岁；`scenes:['forest','gate']`；`cond: !flagOf(s,'sq09_a') && favorOf(s,'peiqi') >= 15` |
| 代价 | 寿元、灵石、业力；夜路走多了，总会碰见一次不该碰见的东西。 |
| 账本钩子 | `chain:'night'`，`who:'peiqi'`，`kind:'favor'`，`due:+6`：裴七欠你一趟夜路；到期可收，也可免。 |
| 心事钩子 | `mind:'peiqi_night'`（守一夜）、`mind:'peiqi_border'`（最后一趟夜路）；用 `mindDo(s,'visit_forest',1)` 推进。 |
| 结局钩子 | `ending:'back'`：`sq09_c` 选“不接”且下山又回时，判词写“你走过很多夜路，最后又走回山门”；`ending:'thunder'`：选“接”且渡劫失败时加一句“那一夜的火把，雷也看见了”。 |
| 实现 | 3 张 event 卡 `sq09_a/b/c`，`scenes:['forest','gate']`；`sq09_b` 读 `sq09_a`，`sq09_c` 读 `sq09_b`；`fx` 只用 `spend` / `spendLingshi` / `addLingshi` / `gainMerit` / `addFavor` / `karma` / `ledgerAdd` / `addSpanYears` / `setFlag` / `log` / `mindDo`。 |

**3 步**

1. **`sq09_a` · 夜路的火把（一）** — 触发：20 岁后，迷雾森林；裴七让你替他走一趟。
   - A 走一趟：`spend(s,1)`；`addLingshi(s,2)`；`mindDo(s,'visit_forest',1)`；`setFlag(s,'sq09_a')`；`log(s,'deed','你替裴七走了一趟夜路。','peiqi')`。
   - B 只送到山脚：`addFavor(s,'peiqi',2)`；`setFlag(s,'sq09_a')`；`setFlag(s,'sq09_a_half')`；`log(s,'omen','你只把裴七送到了山脚。','peiqi')`。
   - C 拒绝：`addFavor(s,'peiqi',-4)`；`setFlag(s,'sq09_a')`；`setFlag(s,'sq09_a_refuse')`；`log(s,'omen','裴七让你走夜路，你拒绝了。','peiqi')`。
2. **`sq09_b` · 夜路的火把（二）** — 触发：27 岁后，`flagOf(s,'sq09_a')`；雾里有人跟着你。
   - A 点火把：`spend(s,1)`；`gainMerit(s,4)`；`setFlag(s,'sq09_b')`；`setFlag(s,'sq09_b_fire')`；`log(s,'deed','雾里有人跟着你，你点了一支火把。')`。
   - B 摸黑走：`addSpanYears(s,-1)`；`gainMerit(s,6)`；`setFlag(s,'sq09_b')`；`setFlag(s,'sq09_b_dark')`；`log(s,'omen','雾里有人跟着你，你摸黑走完了。')`。
   - C 回头：`setFlag(s,'sq09_b')`；`setFlag(s,'sq09_b_back')`；`log(s,'omen','雾里有人跟着你，你回头了。')`。
3. **`sq09_c` · 夜路的火把（三）** — 触发：36 岁后，`flagOf(s,'sq09_b')`；收信人让你再走一趟。
   - A 接：`spend(s,1)`；`ledgerAdd(s,{ chain:'night', who:'peiqi', kind:'favor', due:ensure(s).year+6, note:'裴七欠你一趟夜路' })`；`setFlag(s,'sq09_c')`；`setFlag(s,'sq09_c_take')`；`log(s,'deed','你又接了一趟夜路。','peiqi')`。
   - B 把信烧了：`karma(s,1)`；`setFlag(s,'sq09_c')`；`setFlag(s,'sq09_c_burn')`；`log(s,'evil','你把那封信烧了。')`。
   - C 不接：`addFavor(s,'peiqi',-4)`；`setFlag(s,'sq09_c')`；`setFlag(s,'sq09_c_refuse')`；`log(s,'omen','收信人让你再走一趟，你没有接。','peiqi')`。

---

### SQ-10 · 碑后的空行

| 项 | 内容 |
|---|---|
| 活法 | 不争碑上的位置，替人拓碑、补字。你守的是碑后面的那一块空行。 |
| 触发 | 30–70 岁；`scenes:['sword','plaza']`；`cond: !flagOf(s,'sq10_a') && favorOf(s,'zhao') >= 15` |
| 代价 | 寿元、业力、好感；补错一个字，比不补更难看。 |
| 账本钩子 | 不落新账；只读 `chain:'swordlend'`（白棠借剑）。若那把剑还没还，第三步“刻名”多一句“你想起剑冢里还有一柄没还的剑”。 |
| 心事钩子 | `mind:'zhao_copy'`（磨掉的那几个字）、`mind:'zhao_newstele'`（新碑刻好了）；用 `mindDo(s,'copy',1)` 推进。 |
| 结局钩子 | `ending:'stele'`：`sq10_c` 选“刻自己的名字”且功德 ≥40 时，碑上多一行；`ending:'nameless'`：选“留空”时，判词写“你把空行留给了后来的人”。 |
| 实现 | 3 张 event 卡 `sq10_a/b/c`，`scenes:['sword','plaza']`；`sq10_b` 读 `sq10_a`，`sq10_c` 读 `sq10_b`；`fx` 只用 `spend` / `gainMerit` / `addFavor` / `karma` / `addSpanYears` / `setFlag` / `log` / `mindDo`。 |

**3 步**

1. **`sq10_a` · 碑后的空行（一）** — 触发：30 岁后，剑冢；赵阈让你替他拓一块碑。
   - A 拓：`spend(s,1)`；`addFavor(s,'zhao',4)`；`mindDo(s,'copy',1)`；`setFlag(s,'sq10_a')`；`log(s,'deed','你替赵阈拓了一块碑。','zhao')`。
   - B 拓自己的名字：`karma(s,1)`；`setFlag(s,'sq10_a')`；`setFlag(s,'sq10_a_self')`；`log(s,'evil','你没有拓碑，先拓了自己的名字。')`。
   - C 不拓：`setFlag(s,'sq10_a')`；`setFlag(s,'sq10_a_refuse')`；`log(s,'omen','赵阈让你拓碑，你没有接。','zhao')`。
2. **`sq10_b` · 碑后的空行（二）** — 触发：38 岁后，`flagOf(s,'sq10_a')`；碑上有一个名字被磨平了。
   - A 补字：`spend(s,1)`；`gainMerit(s,6)`；`setFlag(s,'sq10_b')`；`setFlag(s,'sq10_b_fix')`；`log(s,'deed','你把碑上磨平的名字补上了。')`。
   - B 报执法堂：`addFavor(s,'elder_03',4)`；`setFlag(s,'sq10_b')`；`setFlag(s,'sq10_b_report')`；`log(s,'deed','你把碑上的事报到了执法堂。','elder_03')`。
   - C 不管：`karma(s,1)`；`setFlag(s,'sq10_b')`；`setFlag(s,'sq10_b_none')`；`log(s,'omen','碑上有个名字被磨平了，你没有管。')`。
3. **`sq10_c` · 碑后的空行（三）** — 触发：48 岁后，`flagOf(s,'sq10_b')`；新碑刻好了，最后一行空着。
   - A 刻自己的名字：`spend(s,1)`；`addSpanYears(s,-1)`；`gainMerit(s,4)`；`setFlag(s,'sq10_c')`；`setFlag(s,'sq10_c_name')`；`log(s,'deed','新碑最后一行，你刻了自己的名字。')`。
   - B 留空：`gainMerit(s,8)`；`setFlag(s,'sq10_c')`；`setFlag(s,'sq10_c_empty')`；`log(s,'deed','新碑最后一行，你留了空。')`。
   - C 把名字让给别人：`addFavor(s,'zhao',6)`；`gainMerit(s,6)`；`setFlag(s,'sq10_c')`；`setFlag(s,'sq10_c_give')`；`log(s,'bond','新碑最后一行，你让给了别人。','zhao')`。

---

### SQ-11 · 铁砧上的缺口

| 项 | 内容 |
|---|---|
| 活法 | 在铁匠铺打杂，修剑、打农具。你不练剑，靠一双手吃饭。 |
| 触发 | 20–60 岁；`scenes:['sword','map']`；`cond: !flagOf(s,'sq11_a') && (favorOf(s,'w_08') >= 15 || favorOf(s,'baitang') >= 15)` |
| 代价 | 灵石、寿元、手伤；铁砧上的缺口，都是别人砍出来的。 |
| 账本钩子 | 不落新账；只读 `chain:'swordlend'`（白棠借剑）。若那把剑还在你手里，第三步“重打”多一句“白棠的剑，你也修过”。 |
| 心事钩子 | `mind:'mx2_w08_whet'`（土上的字）、`mind:'mx_baitang_scabbard'`（剑鞘裂了）；用 `mindDo(s,'visit_sword',1)` 推进。 |
| 结局钩子 | `ending:'stele'`：`sq11_c` 选“重打”且剑冢好感 ≥35 时，碑上多一道磨痕；`ending:'nameless'`：选“关门”时，判词写“山门少了一个修剑的人”。 |
| 实现 | 3 张 event 卡 `sq11_a/b/c`，`scenes:['sword','map']`；`sq11_b` 读 `sq11_a`，`sq11_c` 读 `sq11_b`；`fx` 只用 `spend` / `spendLingshi` / `addLingshi` / `gainMerit` / `addFavor` / `karma` / `setFlag` / `log` / `mindDo`。 |

**3 步**

1. **`sq11_a` · 铁砧上的缺口（一）** — 触发：20 岁后，剑冢外的铁匠铺；哑剑客把一柄卷刃的剑推给你。
   - A 磨剑：`spend(s,1)`；`gainMerit(s,4)`；`mindDo(s,'visit_sword',1)`；`setFlag(s,'sq11_a')`；`log(s,'deed','你替哑剑客磨了一柄卷刃的剑。','w_08')`。
   - B 收钱：`addLingshi(s,2)`；`setFlag(s,'sq11_a')`；`setFlag(s,'sq11_a_paid')`；`log(s,'omen','你替哑剑客磨了剑，收了钱。','w_08')`。
   - C 不接：`setFlag(s,'sq11_a')`；`setFlag(s,'sq11_a_refuse')`；`log(s,'omen','哑剑客把剑推过来，你没有接。','w_08')`。
2. **`sq11_b` · 铁砧上的缺口（二）** — 触发：28 岁后，`flagOf(s,'sq11_a')`；白棠的剑鞘裂了。
   - A 修：`spend(s,1)`；`addFavor(s,'baitang',4)`；`setFlag(s,'sq11_b')`；`setFlag(s,'sq11_b_fix')`；`log(s,'deed','你替白棠修好了剑鞘。','baitang')`。
   - B 换新的：`spendLingshi(s,3)`；`addFavor(s,'baitang',2)`；`setFlag(s,'sq11_b')`；`setFlag(s,'sq11_b_new')`；`log(s,'deed','你给白棠换了一个新剑鞘。','baitang')`。
   - C 不修：`addFavor(s,'baitang',-4)`；`setFlag(s,'sq11_b')`；`setFlag(s,'sq11_b_refuse')`；`log(s,'omen','白棠的剑鞘裂了，你没有修。','baitang')`。
3. **`sq11_c` · 铁砧上的缺口（三）** — 触发：38 岁后，`flagOf(s,'sq11_b')`；铁砧裂了，铺子要关门。
   - A 把旧剑重打一遍：`spendLingshi(s,4)`；`gainMerit(s,8)`；`setFlag(s,'sq11_c')`；`setFlag(s,'sq11_c_reforge')`；`log(s,'deed','铁砧裂了，你把一柄旧剑重打了一遍。')`。
   - B 把铁砧卖给商队：`addLingshi(s,4)`；`setFlag(s,'sq11_c')`；`setFlag(s,'sq11_c_sell')`；`log(s,'omen','你把铁砧卖给了商队。')`。
   - C 关门：`setFlag(s,'sq11_c')`；`setFlag(s,'sq11_c_close')`；`log(s,'omen','铁匠铺关了门。')`。

---

### SQ-12 · 渡口的空船

| 项 | 内容 |
|---|---|
| 活法 | 在山下渡口摆渡，送人过河。你不修剑，也不炼丹，靠一条船过日子。 |
| 触发 | 22–60 岁；`scenes:['map','forest']`；`cond: !flagOf(s,'sq12_a') && (favorOf(s,'qingwu') >= 15 || favorOf(s,'w_05') >= 15)` |
| 代价 | 灵石、寿元、业力；船漏一次，半年的钱就没了。 |
| 账本钩子 | `chain:'lend'`，`who:'qingwu'`，`kind:'favor'`，`due:+6`：青梧欠你一趟渡船；到期可收，也可免。 |
| 心事钩子 | `mind:'qingwu_sea'`（没走到的海）、`mind:'qingwu_shore'`（这回我自己去）；用 `mindDo(s,'visit_map',1)` 推进。 |
| 结局钩子 | `ending:'back'`：`sq12_c` 选“补船”且下山又回时，判词写“渡口那条船还在，撑船的人换了一回”；`ending:'out'`：只读 `departed`，不自己置；若已置，判词加一句“你从渡口走的，不是从门后”。 |
| 实现 | 3 张 event 卡 `sq12_a/b/c`，`scenes:['map','forest']`；`sq12_b` 读 `sq12_a`，`sq12_c` 读 `sq12_b`；`fx` 只用 `spend` / `spendLingshi` / `addLingshi` / `gainMerit` / `addFavor` / `karma` / `ledgerAdd` / `setFlag` / `log` / `mindDo`。 |

**3 步**

1. **`sq12_a` · 渡口的空船（一）** — 触发：22 岁后，渡口；青梧让你替她看一会儿船。
   - A 看船：`spend(s,1)`；`addLingshi(s,2)`；`mindDo(s,'visit_map',1)`；`setFlag(s,'sq12_a')`；`log(s,'deed','你替青梧看了一会儿渡船。','qingwu')`。
   - B 收船钱：`addLingshi(s,2)`；`setFlag(s,'sq12_a')`；`setFlag(s,'sq12_a_paid')`；`log(s,'omen','你替青梧看船，收了船钱。','qingwu')`。
   - C 不接：`setFlag(s,'sq12_a')`；`setFlag(s,'sq12_a_refuse')`；`log(s,'omen','青梧让你看船，你没有接。','qingwu')`。
2. **`sq12_b` · 渡口的空船（二）** — 触发：30 岁后，`flagOf(s,'sq12_a')`；夜里有人要过河。
   - A 渡：`spend(s,1)`；`gainMerit(s,6)`；`setFlag(s,'sq12_b')`；`setFlag(s,'sq12_b_ferry')`；`log(s,'deed','夜里有人要过河，你渡了他。')`。
   - B 不渡：`karma(s,1)`；`setFlag(s,'sq12_b')`；`setFlag(s,'sq12_b_refuse')`；`log(s,'evil','夜里有人要过河，你没有渡。')`。
   - C 收双倍：`addLingshi(s,4)`；`karma(s,1)`；`setFlag(s,'sq12_b')`；`setFlag(s,'sq12_b_double')`；`log(s,'evil','夜里有人要过河，你收了双倍。')`。
3. **`sq12_c` · 渡口的空船（三）** — 触发：40 岁后，`flagOf(s,'sq12_b')`；船底漏水。
   - A 补船：`spendLingshi(s,3)`；`ledgerAdd(s,{ chain:'lend', who:'qingwu', kind:'favor', due:ensure(s).year+6, note:'青梧欠你一趟渡船' })`；`setFlag(s,'sq12_c')`；`setFlag(s,'sq12_c_fix')`；`log(s,'deed','船底漏水，你把船补好了。','qingwu')`。
   - B 弃船：`setFlag(s,'sq12_c')`；`setFlag(s,'sq12_c_abandon')`；`log(s,'omen','船底漏水，你把船弃在渡口。')`。
   - C 把船卖了：`addLingshi(s,5)`；`setFlag(s,'sq12_c')`；`setFlag(s,'sq12_c_sell')`；`log(s,'omen','你把渡船卖了。')`。

---

### SQ-13 · 井底的第二种名字

| 项 | 内容 |
|---|---|
| 活法 | 学井下的第二种写法，用别人的名字换自己的路。你知道这不是正道，但快。 |
| 触发 | 40–70 岁；`scenes:['realm','tribulation']`；`cond: !flagOf(s,'sq13_a') && (ensure(s).karma >= 2 || flagOf(s,'book'))` |
| 代价 | 业力、寿元、灵石；每写一个别人的名字，自己就少一点。 |
| 账本钩子 | `chain:'jiangdan'`，`who:'jiangyi'`，`kind:'grudge'`，`due:+6`：绛衣记住你用了井下的写法；到期来收，躲不躲得掉看你怎么选。 |
| 心事钩子 | `mind:'jiangyi_tally'`（一件信物）、`mind:'mx_jiangyi_well'`（那口井）；用 `mindDo(s,'visit_realm',1)` 推进。 |
| 结局钩子 | `ending:'demon'`：`sq13_c` 选“写别人”且 `karma >= 6` 时，魔线判词多一句“井底那行字，是你写的”；`ending:'return'`：选“不写”且功德 ≥50 时加一句。 |
| 实现 | 3 张 event 卡 `sq13_a/b/c`，`scenes:['realm','tribulation']`；`sq13_b` 读 `sq13_a`，`sq13_c` 读 `sq13_b`；`fx` 只用 `spend` / `spendLingshi` / `addLingshi` / `gainMerit` / `addFavor` / `karma` / `addSpanYears` / `ledgerAdd` / `setFlag` / `log` / `mindDo`。 |

**3 步**

1. **`sq13_a` · 井底的第二种名字（一）** — 触发：40 岁后，后山秘境；你在井底看见第二种写法。
   - A 抄下来：`spend(s,1)`；`karma(s,1)`；`setFlag(s,'sq13_a')`；`setFlag(s,'sq13_a_copy')`；`log(s,'evil','你把井底的第二种写法抄了下来。')`。
   - B 不看：`setFlag(s,'sq13_a')`；`setFlag(s,'sq13_a_skip')`；`log(s,'omen','井底有第二种写法，你没有看。')`。
   - C 告诉掌门：`gainMerit(s,6)`；`setFlag(s,'sq13_a')`；`setFlag(s,'sq13_a_report')`；`log(s,'deed','你把井底的第二种写法告诉了掌门。')`。
2. **`sq13_b` · 井底的第二种名字（二）** — 触发：48 岁后，`flagOf(s,'sq13_a')`；有人拿一个名字来换。
   - A 换：`addLingshi(s,6)`；`karma(s,1)`；`setFlag(s,'sq13_b')`；`setFlag(s,'sq13_b_trade')`；`log(s,'evil','有人拿一个名字来换，你换了。')`。
   - B 拒绝：`gainMerit(s,6)`；`setFlag(s,'sq13_b')`；`setFlag(s,'sq13_b_refuse')`；`log(s,'deed','有人拿一个名字来换，你拒绝了。')`。
   - C 报到执法堂：`addFavor(s,'elder_03',4)`；`setFlag(s,'sq13_b')`；`setFlag(s,'sq13_b_report')`；`log(s,'deed','你把拿名字来换的人报到了执法堂。','elder_03')`。
3. **`sq13_c` · 井底的第二种名字（三）** — 触发：56 岁后，`flagOf(s,'sq13_b')`；井口要一个名字。
   - A 写别人的：`karma(s,2)`；`ledgerAdd(s,{ chain:'jiangdan', who:'jiangyi', kind:'grudge', due:ensure(s).year+6, note:'绛衣记住你用了井下的写法' })`；`setFlag(s,'sq13_c')`；`setFlag(s,'sq13_c_other')`；`log(s,'evil','井口要一个名字，你写了别人的。')`。
   - B 写自己的：`addSpanYears(s,-2)`；`gainMerit(s,4)`；`setFlag(s,'sq13_c')`；`setFlag(s,'sq13_c_self')`；`log(s,'omen','井口要一个名字，你写了自己的。')`。
   - C 不写：`gainMerit(s,8)`；`setFlag(s,'sq13_c')`；`setFlag(s,'sq13_c_none')`；`log(s,'deed','井口要一个名字，你没有写。')`。

---

### SQ-14 · 斋堂的最后一只碗

| 项 | 内容 |
|---|---|
| 活法 | 在斋堂洗碗、听游方僧讲经。你不杀不争，靠一只碗过完一世。 |
| 触发 | 20–70 岁；`scenes:['plaza','map']`；`cond: !flagOf(s,'sq14_a') && favorOf(s,'w_15') >= 15` |
| 代价 | 灵石、寿元、业力；碗洗得再干净，也洗不掉山门里的账。 |
| 账本钩子 | 不落新账；只读 `chain:'save'`（小满）。若小满的账未清，第三步“给碗”多一句“那个药童还欠着一顿饭”。 |
| 心事钩子 | `mind:'mx2_w15_bowl'`（一碗素的）、`mind:'mx_self_bury'`（埋回去）；用 `mindDo(s,'visit_plaza',1)` 推进。 |
| 结局钩子 | `ending:'nameless'`：`sq14_c` 选“留他讲完”且功德 ≥50 时，判词写“山门没有你的法号，斋堂有一只你洗过的碗”；`ending:'return'`：选“送他一程”时加一句。 |
| 实现 | 3 张 event 卡 `sq14_a/b/c`，`scenes:['plaza','map']`；`sq14_b` 读 `sq14_a`，`sq14_c` 读 `sq14_b`；`fx` 只用 `spend` / `spendLingshi` / `addLingshi` / `gainMerit` / `addFavor` / `karma` / `setFlag` / `log` / `mindDo`。 |

**3 步**

1. **`sq14_a` · 斋堂的最后一只碗（一）** — 触发：20 岁后，斋堂；游方僧把一只空碗推给你。
   - A 洗：`spend(s,1)`；`gainMerit(s,4)`；`addFavor(s,'w_15',4)`；`mindDo(s,'visit_plaza',1)`；`setFlag(s,'sq14_a')`；`log(s,'deed','你替游方僧洗了一只碗。','w_15')`。
   - B 留下：`addLingshi(s,1)`；`karma(s,1)`；`setFlag(s,'sq14_a')`；`setFlag(s,'sq14_a_keep')`；`log(s,'evil','你把游方僧的碗留下了。')`。
   - C 不洗：`setFlag(s,'sq14_a')`；`setFlag(s,'sq14_a_refuse')`；`log(s,'omen','游方僧把碗推过来，你没有洗。','w_15')`。
2. **`sq14_b` · 斋堂的最后一只碗（二）** — 触发：30 岁后，`flagOf(s,'sq14_a')`；有人来讨饭。
   - A 给饭：`spendLingshi(s,2)`；`gainMerit(s,6)`；`setFlag(s,'sq14_b')`；`setFlag(s,'sq14_b_give')`；`log(s,'deed','有人来讨饭，你给了。')`。
   - B 赶走：`karma(s,1)`；`setFlag(s,'sq14_b')`；`setFlag(s,'sq14_b_drive')`；`log(s,'evil','有人来讨饭，你赶走了。')`。
   - C 让他自己洗：`addFavor(s,'w_15',2)`；`setFlag(s,'sq14_b')`；`setFlag(s,'sq14_b_work')`；`log(s,'deed','有人来讨饭，你让他自己洗一只碗。','w_15')`。
3. **`sq14_c` · 斋堂的最后一只碗（三）** — 触发：42 岁后，`flagOf(s,'sq14_b')`；游方僧要走。
   - A 送他一程：`spend(s,1)`；`gainMerit(s,8)`；`setFlag(s,'sq14_c')`；`setFlag(s,'sq14_c_walk')`；`log(s,'deed','游方僧要走，你送了他一程。','w_15')`。
   - B 把碗给他：`addFavor(s,'w_15',6)`；`setFlag(s,'sq14_c')`；`setFlag(s,'sq14_c_give')`；`log(s,'bond','游方僧要走，你把那只碗给了他。','w_15')`。
   - C 留他讲完：`spend(s,1)`；`gainMerit(s,6)`；`setFlag(s,'sq14_c')`；`setFlag(s,'sq14_c_stay')`；`log(s,'deed','游方僧要走，你留他讲完了那一回。','w_15')`。

---

### SQ-15 · 雾里的第三只脚

| 项 | 内容 |
|---|---|
| 活法 | 与雾里的妖修做交易，借它的眼睛看路。你不入正道，也不全入魔道。 |
| 触发 | 25–65 岁；`scenes:['forest']`；`cond: !flagOf(s,'sq15_a') && (favorOf(s,'w_11') >= 15 || flagOf(s,'q2_well_first'))` |
| 代价 | 药材、血、寿元、业力；妖修要的东西，从来不是灵石。 |
| 账本钩子 | 不落新账；只读 `chain:'jiangdan'`（绛衣）。若魔线账还在，第三步“赶走”多一句“你想起绛衣也问过你身上的东西”。 |
| 心事钩子 | `mind:'mx2_w11_tooth'`（藏不住的牙）、`mind:'mx_peiqi_bird'`（一只雀）；用 `mindDo(s,'visit_forest',1)` 推进。 |
| 结局钩子 | `ending:'demon'`：`sq15_c` 选“给名字”且 `karma >= 5` 时，魔线判词多一句“雾里那只脚，踩过你的影子”；`ending:'back'`：选“赶走”且下山又回时加一句。 |
| 实现 | 3 张 event 卡 `sq15_a/b/c`，`scenes:['forest']`；`sq15_b` 读 `sq15_a`，`sq15_c` 读 `sq15_b`；`fx` 只用 `addItem` / `spend` / `gainMerit` / `addFavor` / `karma` / `addSpanYears` / `setFlag` / `log` / `mindDo`。 |

**3 步**

1. **`sq15_a` · 雾里的第三只脚（一）** — 触发：25 岁后，迷雾森林；妖修少年在雾里等你。
   - A 给它药：`addItem(s,'herb',-1)`；`addFavor(s,'w_11',4)`；`mindDo(s,'visit_forest',1)`；`setFlag(s,'sq15_a')`；`log(s,'deed','你在雾里给了妖修少年一株药。','w_11')`。
   - B 拔剑：`spend(s,1)`；`karma(s,1)`；`setFlag(s,'sq15_a')`；`setFlag(s,'sq15_a_fight')`；`log(s,'evil','你在雾里对妖修少年拔了剑。')`。
   - C 走开：`setFlag(s,'sq15_a')`；`setFlag(s,'sq15_a_leave')`；`log(s,'omen','妖修少年在雾里，你走开了。')`。
2. **`sq15_b` · 雾里的第三只脚（二）** — 触发：34 岁后，`flagOf(s,'sq15_a')`；它说能带你走出雾。
   - A 接受：`gainMerit(s,6)`；`karma(s,1)`；`setFlag(s,'sq15_b')`；`setFlag(s,'sq15_b_accept')`；`log(s,'omen','妖修少年带你走出了雾。')`。
   - B 拒绝：`gainMerit(s,4)`；`setFlag(s,'sq15_b')`；`setFlag(s,'sq15_b_refuse')`；`log(s,'deed','妖修少年要带你走，你拒绝了。')`。
   - C 交换名字：`addFavor(s,'w_11',4)`；`setFlag(s,'sq15_b')`；`setFlag(s,'sq15_b_name')`；`log(s,'bond','你和妖修少年交换了名字。','w_11')`。
3. **`sq15_c` · 雾里的第三只脚（三）** — 触发：44 岁后，`flagOf(s,'sq15_b')`；它要你身上的一样东西。
   - A 给血：`addItem(s,'blood',-1)`；`karma(s,1)`；`setFlag(s,'sq15_c')`；`setFlag(s,'sq15_c_blood')`；`log(s,'evil','妖修少年要你身上的东西，你给了血。')`。
   - B 给名字：`addSpanYears(s,-1)`；`karma(s,1)`；`setFlag(s,'sq15_c')`；`setFlag(s,'sq15_c_name')`；`log(s,'evil','妖修少年要你身上的东西，你给了名字。')`。
   - C 赶走：`addFavor(s,'w_11',-6)`；`gainMerit(s,6)`；`setFlag(s,'sq15_c')`；`setFlag(s,'sq15_c_drive')`；`log(s,'deed','妖修少年要你身上的东西，你赶走了它。','w_11')`。

---

### SQ-16 · 面具下的第二张脸

| 项 | 内容 |
|---|---|
| 活法 | 戴面具替人办事，不让人记住自己的脸。你在山门里没有名字，在山门外有好几个。 |
| 触发 | 25–65 岁；`scenes:['realm','map']`；`cond: !flagOf(s,'sq16_a') && favorOf(s,'w_14') >= 15` |
| 代价 | 寿元、业力、好感；面具戴久了，摘下来会疼。 |
| 账本钩子 | 不落新账；只读 `chain:'grudge'`（裴七的仇）。若这条账还在，第二步“否认”多一句“你想起裴七还记着你”。 |
| 心事钩子 | `mind:'mx2_w14_mask'`（摘面具的时候）、`mind:'mx2_w07_cloth'`（衣上的纹）；用 `mindDo(s,'visit_realm',1)` 推进。 |
| 结局钩子 | `ending:'nameless'`：`sq16_c` 选“留下面具”时，判词写“碑上没有你的名字，山门外有”；`ending:'stele'`：选“烧了”且功德 ≥40 时加一句“你摘下面具那天，有人认出了你”。 |
| 实现 | 3 张 event 卡 `sq16_a/b/c`，`scenes:['realm','map']`；`sq16_b` 读 `sq16_a`，`sq16_c` 读 `sq16_b`；`fx` 只用 `spend` / `gainMerit` / `addFavor` / `karma` / `addSpanYears` / `setFlag` / `log` / `mindDo`。 |

**3 步**

1. **`sq16_a` · 面具下的第二张脸（一）** — 触发：25 岁后，后山秘境；面具客让你替他赴一场约。
   - A 戴面具去：`spend(s,1)`；`addFavor(s,'w_14',4)`；`mindDo(s,'visit_realm',1)`；`setFlag(s,'sq16_a')`；`log(s,'deed','你戴上面具，替面具客赴了一场约。','w_14')`。
   - B 不戴：`addFavor(s,'w_14',-4)`；`setFlag(s,'sq16_a')`；`setFlag(s,'sq16_a_open')`；`log(s,'omen','面具客让你戴面具，你没有戴。','w_14')`。
   - C 报到执法堂：`addFavor(s,'elder_03',4)`；`setFlag(s,'sq16_a')`；`setFlag(s,'sq16_a_report')`；`log(s,'deed','你把面具客的事报到了执法堂。','elder_03')`。
2. **`sq16_b` · 面具下的第二张脸（二）** — 触发：34 岁后，`flagOf(s,'sq16_a')`；约上有人认出你。
   - A 承认：`addFavor(s,'w_14',4)`；`setFlag(s,'sq16_b')`；`setFlag(s,'sq16_b_true')`；`log(s,'bond','约上有人认出你，你承认了。','w_14')`。
   - B 否认：`karma(s,1)`；`addFavor(s,'w_14',-2)`；`setFlag(s,'sq16_b')`；`setFlag(s,'sq16_b_deny')`；`log(s,'evil','约上有人认出你，你否认了。')`。
   - C 摘面具：`gainMerit(s,6)`；`setFlag(s,'sq16_b')`；`setFlag(s,'sq16_b_off')`；`log(s,'deed','约上有人认出你，你把面具摘了。')`。
3. **`sq16_c` · 面具下的第二张脸（三）** — 触发：44 岁后，`flagOf(s,'sq16_b')`；面具客要收回面具。
   - A 还：`gainMerit(s,6)`；`setFlag(s,'sq16_c')`；`setFlag(s,'sq16_c_return')`；`log(s,'deed','面具客要收回面具，你还了。','w_14')`。
   - B 留下：`addSpanYears(s,-1)`；`setFlag(s,'sq16_c')`；`setFlag(s,'sq16_c_keep')`；`log(s,'omen','面具客要收回面具，你留下了。')`。
   - C 烧了：`karma(s,1)`；`setFlag(s,'sq16_c')`；`setFlag(s,'sq16_c_burn')`；`log(s,'evil','你把面具烧了。')`。

---

### SQ-17 · 旧伤铺

| 项 | 内容 |
|---|---|
| 活法 | 在药铺替人看旧伤。你不炼丹，只治人；治好了收钱，治不好也收。 |
| 触发 | 22–55 岁；`scenes:['alchemy','forest']`；`cond: !flagOf(s,'sq17_a') && (favorOf(s,'xiao') >= 15 || favorOf(s,'w_05') >= 15)` |
| 代价 | 药材、丹、灵石、寿元；旧伤治到一半，病人可能下不了山。 |
| 账本钩子 | `chain:'save'`，`who:'xiao'`，`kind:'pact'`，`due:+6`：小满把药铺的钥匙押给你；到期未清，账本记 `dirty`。 |
| 心事钩子 | `mind:'xiao_herb'`（小满的药）、`mind:'chen_herb'`（两株药）；用 `mindDo(s,'herb',1)` 推进。 |
| 结局钩子 | `ending:'heir'`：`sq17_c` 选“接手”且小满好感 ≥35 时，大限页的“传”多一句“药铺还有人开门”；`ending:'return'`：选“把药方给病人”且功德 ≥50 时加一句。 |
| 实现 | 3 张 event 卡 `sq17_a/b/c`，`scenes:['alchemy','forest']`；`sq17_b` 读 `sq17_a`，`sq17_c` 读 `sq17_b`；`fx` 只用 `addItem` / `spend` / `spendLingshi` / `addLingshi` / `gainMerit` / `addFavor` / `karma` / `ledgerAdd` / `setFlag` / `log` / `mindDo`。 |

**3 步**

1. **`sq17_a` · 旧伤铺（一）** — 触发：22 岁后，丹房外；落魄散修捂着一条旧伤来找你。
   - A 看伤：`spend(s,1)`；`addItem(s,'herb',-1)`；`gainMerit(s,4)`；`mindDo(s,'herb',1)`；`setFlag(s,'sq17_a')`；`log(s,'deed','你替落魄散修看了一条旧伤。','w_05')`。
   - B 收钱：`addLingshi(s,2)`；`setFlag(s,'sq17_a')`；`setFlag(s,'sq17_a_paid')`；`log(s,'omen','你替落魄散修看伤，收了钱。','w_05')`。
   - C 不治：`setFlag(s,'sq17_a')`；`setFlag(s,'sq17_a_refuse')`；`log(s,'omen','落魄散修来找你看伤，你没有治。','w_05')`。
2. **`sq17_b` · 旧伤铺（二）** — 触发：30 岁后，`flagOf(s,'sq17_a')`；旧伤复发，病人又来了。
   - A 用丹：`addItem(s,'pill',-1)`；`gainMerit(s,6)`；`setFlag(s,'sq17_b')`；`setFlag(s,'sq17_b_pill')`；`log(s,'deed','旧伤复发，你给他用了一颗丹。')`。
   - B 用草药：`addItem(s,'herb',-2)`；`gainMerit(s,4)`；`setFlag(s,'sq17_b')`；`setFlag(s,'sq17_b_herb')`；`log(s,'deed','旧伤复发，你给他用了两株草药。')`。
   - C 让他下山：`karma(s,1)`；`setFlag(s,'sq17_b')`；`setFlag(s,'sq17_b_leave')`；`log(s,'evil','旧伤复发，你让他下山了。')`。
3. **`sq17_c` · 旧伤铺（三）** — 触发：38 岁后，`flagOf(s,'sq17_b')`；药铺要关门，小满把钥匙押给你。
   - A 接手：`spendLingshi(s,4)`；`ledgerAdd(s,{ chain:'save', who:'xiao', kind:'pact', due:ensure(s).year+6, note:'小满把药铺的钥匙押给你' })`；`setFlag(s,'sq17_c')`；`setFlag(s,'sq17_c_take')`；`log(s,'deed','你把药铺接了过来。','xiao')`。
   - B 关门：`setFlag(s,'sq17_c')`；`setFlag(s,'sq17_c_close')`；`log(s,'omen','药铺关了门。','xiao')`。
   - C 把药方给病人：`gainMerit(s,6)`；`setFlag(s,'sq17_c')`；`setFlag(s,'sq17_c_give')`；`log(s,'deed','你把药方给了病人。')`。

---

### SQ-18 · 灯油账

| 项 | 内容 |
|---|---|
| 活法 | 替山门管灯油，算哪盏灯该亮、哪盏该灭。你不守井，守灯。 |
| 触发 | 30–74 岁；`scenes:['gate','tribulation']`；`cond: !flagOf(s,'sq18_a') && (favorOf(s,'laozu') >= 15 || favorOf(s,'xiao') >= 15)` |
| 代价 | 寿元、灵石、业力；灯油只有那么多，给谁留一盏，就有人要摸黑。 |
| 账本钩子 | 不落新账；只读 `chain:'save'`（小满）。若小满的账未清，第三步“留灯”多一句“那个药童还欠着一顿饭”。 |
| 心事钩子 | `mind:'laozu_pill'`（给他一颗丹）、`mind:'mx_pair_lamp'`（两盏灯）；用 `mindDo(s,'visit_tribulation',1)` 推进。 |
| 结局钩子 | `ending:'lamp'`：只读 `lamp_keeper`；`sq18_c` 选“给守台老人留一盏”或“给来问路的孩子留一盏”时，灯结局判词多一句“你管过山门的灯油账”，不自己置 `lamp_keeper`；`ending:'nameless'`：选“全灭”时加一句。 |
| 实现 | 3 张 event 卡 `sq18_a/b/c`，`scenes:['gate','tribulation']`；`sq18_b` 读 `sq18_a`，`sq18_c` 读 `sq18_b`；守台老人 49 岁后不在，`sq18_b/c` 加 `goneOk: true`，正文用“他留下的灯油账”。`fx` 只用 `spend` / `spendLingshi` / `gainMerit` / `addFavor` / `karma` / `setFlag` / `log` / `mindDo`。 |

**3 步**

1. **`sq18_a` · 灯油账（一）** — 触发：30 岁后，渡劫台；守台老人让你记灯油账。
   - A 记：`spend(s,1)`；`addFavor(s,'laozu',4)`；`mindDo(s,'visit_tribulation',1)`；`setFlag(s,'sq18_a')`；`log(s,'deed','你替守台老人记了灯油账。','laozu')`。
   - B 少记一笔：`addLingshi(s,2)`；`karma(s,1)`；`setFlag(s,'sq18_a')`；`setFlag(s,'sq18_a_false')`；`log(s,'evil','你替守台老人记灯油账，少记了一笔。')`。
   - C 不接：`setFlag(s,'sq18_a')`；`setFlag(s,'sq18_a_refuse')`；`log(s,'omen','守台老人让你记灯油账，你没有接。','laozu')`。
2. **`sq18_b` · 灯油账（二）** — 触发：40 岁后，`flagOf(s,'sq18_a')`；灯油只够一半。
   - A 先给井口：`spend(s,1)`；`gainMerit(s,6)`；`setFlag(s,'sq18_b')`；`setFlag(s,'sq18_b_well')`；`log(s,'deed','灯油只够一半，你先给了井口。')`。
   - B 先给山门：`gainMerit(s,6)`；`setFlag(s,'sq18_b')`；`setFlag(s,'sq18_b_gate')`；`log(s,'deed','灯油只够一半，你先给了山门。')`。
   - C 先给自己：`karma(s,1)`；`setFlag(s,'sq18_b')`；`setFlag(s,'sq18_b_self')`；`log(s,'evil','灯油只够一半，你先给自己留了。')`。
3. **`sq18_c` · 灯油账（三）** — 触发：60 岁后，`flagOf(s,'sq18_b')`；最后一夜，灯油只够一盏。
   - A 给守台老人留一盏：`spend(s,1)`；`gainMerit(s,8)`；`setFlag(s,'sq18_c')`；`setFlag(s,'sq18_c_laozu')`；`log(s,'deed','最后一夜，你给守台老人留了一盏灯。','laozu')`。
   - B 给来问路的孩子：`gainMerit(s,8)`；`setFlag(s,'sq18_c')`；`setFlag(s,'sq18_c_child')`；`log(s,'deed','最后一夜，你把灯留给了一个来问路的孩子。')`。
   - C 全灭：`karma(s,1)`；`setFlag(s,'sq18_c')`；`setFlag(s,'sq18_c_dark')`；`log(s,'omen','最后一夜，你把灯全灭了。')`。

---

### SQ-19 · 山脚的第二封信

| 项 | 内容 |
|---|---|
| 活法 | 下山回村，种地、成家，偶尔上山送信。你不再争山门里的位置。 |
| 触发 | 22–55 岁；`scenes:['gate','map']`；`cond: !flagOf(s,'sq19_a') && (favorOf(s,'w_03') >= 15 || favorOf(s,'w_04') >= 15)` |
| 代价 | 寿元、灵石、业力；回去一趟，山门里的位置就可能没了。 |
| 账本钩子 | 不落新账；只读 `chain:'lend'`（沈三借还）。若沈三的账未清，第三步“回去”多一句“你想起还欠着六块灵石的人”。 |
| 心事钩子 | `mind:'mx2_w04_cake'`（背篓里的饼）、`mind:'shen_farewell'`（他走了）；用 `mindDo(s,'visit_map',1)` 推进。 |
| 结局钩子 | `ending:'back'`：`sq19_c` 选“回去”且下山又回时，判词写“你从山脚回来，山门还开着”；`ending:'nameless'`：选“烧信”时加一句“山脚那封信，你没有回”。 |
| 实现 | 3 张 event 卡 `sq19_a/b/c`，`scenes:['gate','map']`；`sq19_b` 读 `sq19_a`，`sq19_c` 读 `sq19_b`；`fx` 只用 `spend` / `spendLingshi` / `addLingshi` / `gainMerit` / `addFavor` / `karma` / `addSpanYears` / `setFlag` / `log` / `mindDo`。 |

**3 步**

1. **`sq19_a` · 山脚的第二封信（一）** — 触发：22 岁后，山门；山脚阿婆托你带一封信上山。
   - A 带：`spend(s,1)`；`addFavor(s,'w_03',4)`；`mindDo(s,'visit_map',1)`；`setFlag(s,'sq19_a')`；`log(s,'deed','你替山脚阿婆带了一封信上山。','w_03')`。
   - B 拆开看：`karma(s,1)`；`setFlag(s,'sq19_a')`；`setFlag(s,'sq19_a_open')`；`log(s,'evil','你把山脚阿婆的信拆开看了。')`。
   - C 不接：`setFlag(s,'sq19_a')`；`setFlag(s,'sq19_a_refuse')`；`log(s,'omen','山脚阿婆托你带信，你没有接。','w_03')`。
2. **`sq19_b` · 山脚的第二封信（二）** — 触发：30 岁后，`flagOf(s,'sq19_a')`；家里来信，让你回去。
   - A 回去：`spend(s,2)`；`gainMerit(s,4)`；`setFlag(s,'sq19_b')`；`setFlag(s,'sq19_b_home')`；`log(s,'deed','家里来信，你回去了一趟。')`。
   - B 不回：`karma(s,1)`；`setFlag(s,'sq19_b')`；`setFlag(s,'sq19_b_stay')`；`log(s,'evil','家里来信，你没有回去。')`。
   - C 寄钱：`spendLingshi(s,4)`；`gainMerit(s,4)`；`setFlag(s,'sq19_b')`；`setFlag(s,'sq19_b_money')`；`log(s,'deed','家里来信，你寄了钱回去。')`。
3. **`sq19_c` · 山脚的第二封信（三）** — 触发：40 岁后，`flagOf(s,'sq19_b')`；第二封信到了。
   - A 回去：`spend(s,1)`；`addSpanYears(s,2)`；`setFlag(s,'sq19_c')`；`setFlag(s,'sq19_c_return')`；`log(s,'deed','第二封信到了，你回了山脚。')`。
   - B 把信烧了：`karma(s,1)`；`setFlag(s,'sq19_c')`；`setFlag(s,'sq19_c_burn')`；`log(s,'evil','第二封信到了，你把它烧了。')`。
   - C 让阿婆念：`gainMerit(s,6)`；`addFavor(s,'w_03',4)`；`setFlag(s,'sq19_c')`；`setFlag(s,'sq19_c_read')`；`log(s,'deed','第二封信到了，你让山脚阿婆念给你听。','w_03')`。

---

### SQ-20 · 没寄出的船票

| 项 | 内容 |
|---|---|
| 活法 | 攒钱买一张船票，从渡口出海，不打算回来。你在山上留下一个空铺位。 |
| 触发 | 25–60 岁；`scenes:['map','forest']`；`cond: !flagOf(s,'sq20_a') && (ensure(s).lingshi >= 12 || favorOf(s,'qingwu') >= 15)` |
| 代价 | 灵石、寿元、业力；船票买了，山门里的位置就空着。 |
| 账本钩子 | 不落新账；只读 `chain:'lend'`（沈三借还）。若沈三的账未清，第二步“退票”多一句“你想起还欠着六块灵石的人”。 |
| 心事钩子 | `mind:'self_sea'`（去看一次海）、`mind:'qingwu_sea'`（没走到的海）；用 `mindDo(s,'visit_map',1)` 推进。 |
| 结局钩子 | `ending:'out'`：只读 `departed`，不自己置；若已置，判词加一句“你从渡口走的，不是从门后”；`ending:'back'`：`sq20_c` 选“退票”且下山又回时加一句。 |
| 实现 | 3 张 event 卡 `sq20_a/b/c`，`scenes:['map','forest']`；`sq20_b` 读 `sq20_a`，`sq20_c` 读 `sq20_b`；`fx` 只用 `spend` / `spendLingshi` / `addLingshi` / `gainMerit` / `addFavor` / `karma` / `addSpanYears` / `setFlag` / `log` / `mindDo`。 |

**3 步**

1. **`sq20_a` · 没寄出的船票（一）** — 触发：25 岁后，渡口；你看见一张去海上的船票。
   - A 买：`spendLingshi(s,6)`；`mindDo(s,'visit_map',1)`；`setFlag(s,'sq20_a')`；`setFlag(s,'sq20_a_buy')`；`log(s,'deed','你在渡口买了一张船票。')`。
   - B 只看：`setFlag(s,'sq20_a')`；`setFlag(s,'sq20_a_look')`；`log(s,'omen','你在渡口看了一张船票，没有买。')`。
   - C 偷：`karma(s,1)`；`setFlag(s,'sq20_a')`；`setFlag(s,'sq20_a_steal')`；`log(s,'evil','你在渡口偷了一张船票。')`。
2. **`sq20_b` · 没寄出的船票（二）** — 触发：32 岁后，`flagOf(s,'sq20_a')`；船期改到三年后。
   - A 等：`spend(s,3)`；`setFlag(s,'sq20_b')`；`setFlag(s,'sq20_b_wait')`；`log(s,'omen','船期改到三年后，你等了。')`。
   - B 退票：`addLingshi(s,4)`；`setFlag(s,'sq20_b')`；`setFlag(s,'sq20_b_refund')`；`log(s,'deed','你把船票退了。')`。
   - C 找青梧：`addFavor(s,'qingwu',4)`；`setFlag(s,'sq20_b')`；`setFlag(s,'sq20_b_qingwu')`；`log(s,'bond','你去渡口找了青梧。','qingwu')`。
3. **`sq20_c` · 没寄出的船票（三）** — 触发：42 岁后，`flagOf(s,'sq20_b')`；船靠岸了。
   - A 上船：`addSpanYears(s,-5)`；`setFlag(s,'sq20_c')`；`setFlag(s,'sq20_c_board')`；`log(s,'omen','船靠岸了，你上了船。')`。
   - B 留下：`gainMerit(s,6)`；`setFlag(s,'sq20_c')`；`setFlag(s,'sq20_c_stay')`；`log(s,'deed','船靠岸了，你没有上。')`。
   - C 把票给青梧：`addFavor(s,'qingwu',6)`；`setFlag(s,'sq20_c')`；`setFlag(s,'sq20_c_give')`；`log(s,'bond','船靠岸了，你把票给了青梧。','qingwu')`。

---

## 3. 汇总表

| # | id | 标题 | 活法 | 主场景 | 账本链 | 心事 | 结局 |
|---|---|---|---|---|---|---|---|
| 01 | `sq01` | 看火的人 | 丹火 | alchemy | med | chen_brew | bound / stele |
| 02 | `sq02` | 剑冢的第四夜 | 剑 | sword | swordlend（只读） | nvzi_sword | stele / nameless |
| 03 | `sq03` | 符纸的背面 | 符 | map / gate | lend（只读） | fu_charm | nameless / stele |
| 04 | `sq04` | 药圃的第三条垄 | 药 | forest / alchemy | herbhelp | qingwu_basket | heir / return |
| 05 | `sq05` | 账房的灯 | 账 | library / plaza | lend | mx_self_ledger | bound / stele |
| 06 | `sq06` | 厨下的盐 | 厨 | plaza / map | save（只读） | mx2_w09_salt | nameless / back |
| 07 | `sq07` | 说书人的下一回 | 书 | plaza / map | lend（只读） | mx2_w06_book | stele / nameless |
| 08 | `sq08` | 商队的空驮架 | 商 | map / gate | lend | mx2_w13_bead | back / stele |
| 09 | `sq09` | 夜路的火把 | 走山 | forest / gate | night | peiqi_night | back / thunder |
| 10 | `sq10` | 碑后的空行 | 守碑 | sword / plaza | swordlend（只读） | zhao_copy | stele / nameless |
| 11 | `sq11` | 铁砧上的缺口 | 匠 | sword / map | swordlend（只读） | mx2_w08_whet | stele / nameless |
| 12 | `sq12` | 渡口的空船 | 渡 | map / forest | lend | qingwu_sea | back / out |
| 13 | `sq13` | 井底的第二种名字 | 魔 | realm / tribulation | jiangdan | jiangyi_tally | demon / return |
| 14 | `sq14` | 斋堂的最后一只碗 | 斋 | plaza / map | save（只读） | mx2_w15_bowl | nameless / return |
| 15 | `sq15` | 雾里的第三只脚 | 妖 | forest | jiangdan（只读） | mx2_w11_tooth | demon / back |
| 16 | `sq16` | 面具下的第二张脸 | 面具 | realm / map | grudge（只读） | mx2_w14_mask | nameless / stele |
| 17 | `sq17` | 旧伤铺 | 医 | alchemy / forest | save | xiao_herb | heir / return |
| 18 | `sq18` | 灯油账 | 灯 | gate / tribulation | save（只读） | laozu_pill | lamp / nameless |
| 19 | `sq19` | 山脚的第二封信 | 归乡 | gate / map | lend（只读） | mx2_w04_cake | back / nameless |
| 20 | `sq20` | 没寄出的船票 | 海 | map / forest | lend（只读） | self_sea | out / back |

## 4. 与现有内容的边界

- 不抢主线：不写 `resolve`，不写 `well_guard` / `lamp_keeper` / `heir` 三个结局旗标；只读，或在判词里加一句。
- 不抢四条副线：愿线 `GOALS`、命里人 `FATE`、周砚 `rv_*`、账本 8 链的专属开头/回响都不改；本稿只借用链名 `ledgerAdd` 和现有心事 id。
- 不新增 NPC：所有 `who` / `npc` / `mind` 都用仓库现有 id；新人物留给 N 轨。
- 不新增物品：所有 `addItem` 只用现有 `herb` / `pill` / `blood`；不造新物品 id。
- 不新增系统字段：状态只落在 `story.flags['sqNN_x']`，进度靠三张卡的 `cond` 串；不写步骤、进度、分支之类的新字段。
- 标题：20 条标题与现有 851 个 `title` 不重；3 步卡标题用 `（一）/（二）/（三）` 后缀，也不重。
