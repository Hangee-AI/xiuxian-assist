# 《灵墟》结局 2.0 · 12 类定稿（S-06）

> 2026-12-15 · S 轨 · 定稿文档，不写代码
> 上游：S-04 `docs/lore/endings-2.md`、`RULINGS_2026-12-15.md` Q4、D-2（渡劫台可达性）；下游：K-07（代码接入）、A-13（可达性审计）。
> 本文只定 key / 条件 / 判词 / 触发路径 / 给 K-07 的变量表；**不改 `src/`**。

---

## 0. 一页纸

| # | key | 名 | 定局时刻 | 一句话 | S-04 |
|---|---|---|---|---|---|
| 1 | `stele` | 碑 | T3 生命结束 | 上去了，站住了，名字刻得比上面几行都深 | 已有 |
| 2 | `return` | 还 | T3 生命结束 | 把道行倒回井里，山没枯 | 已有 |
| 3 | `push` | 推 | T3 生命结束 | 台上站着别人，你在台下数雷 | 已有 |
| 4 | `back` | 回 | T3 生命结束 | 下了山又回来，山门照旧 | 已有 |
| 5 | `nameless` | 无名 | T3 生命结束 | 雷散了，你不知道自己为什么还站着 | 已有 |
| 6 | `thunder` | 雷 | T2 雷落即定 | 没站住，台上焦了一块 | 已有 |
| 7 | `out` | 出 | T1 离山 | 从门后走出去，不算死在这座山上 | 已有 |
| 8 | `bound` | 账 | T3 生命结束 | 站住了，账没清，碑上给你留了一块空 | 新增 |
| 9 | `well` | 井 | T3 生命结束 | 不上去也不下去，守着井口 | 新增 |
| 10 | `lamp` | 灯 | T3 生命结束 | 接守台老人的火钳，替后来的人记名字 | 新增 |
| 11 | `demon` | 魔 | T3 生命结束 | 用邪门的路站住了，雷拐了个弯 | 新增 |
| 12 | `heir` | 传 | T3 生命结束 | 没上台，死在山上；有人接着你的活法 | 新增（大限页） |

12 个 key 与 S-04 一一对应，顺序不动，不增不减。`heir` 不进 `endingOf` 的渡劫分支，但在定局函数里仍返回同一个形状（§5.1）。

---

## 1. 三个时刻、收束、定局顺序

### 1.1 时刻

| 时刻 | 触发 | 代码位置 | 谁能在这里定局 |
|---|---|---|---|
| **T1 离山** | `flagOf(s,'departed')`（`GATE_CARD` 选「走出去」） | `life.js` `GATE_CARD` / `scenes.js:6061` | 出 |
| **T2 雷落** | `state.tribulation` 第一次产生 | `scenes.js:3802/3814` | 雷（且只用掉重试或余寿不够） |
| **T3 生命结束** | `isDead(state)`（`year >= span`；身死也是把 `year` 写到 `span`） | `life.js:500` / `scenes.js:6058` `showDeath` | 其余 10 类 |

### 1.2 收束（Q4 的「年龄为辅」怎么落地）

```
收束(state) = !!state.tribulation          // 登过台
           || l.year >= 70                  // 活到七十
           || realmIndex(state) >= 3        // 元婴
```

三处用途，一处不用：

1. **s14 / s15 / s16 的 `when`**（§6）——这是 Q4 点名要改的地方，`56/58/63` 单年龄门槛换成「收束 + 渡劫状态」。
2. **提前收山**（可选，K-07 做不做都行）：70 岁后玩家主动收山，可以用同一函数算一次 preview，只显示判词、不记图鉴。
3. **大限页的兜底**：70 岁以后死的人，收束恒真，不会出现「到年龄但没结局」。
4. **不用在 T2 类结局门上**。碑/还/推/回/无名/账/魔/雷 不加 `age>=70`：52 岁登台、58 岁身死的人若被 70 岁卡住，现有 7 类立刻变死路，等于把 Q4 的「不得境界锁死」换成「不得年龄锁死」。本稿按「登台即算收束」处理；要改成硬 70 岁，得同时把渡劫台整体后移，那是 D-2 之外的另一件事，**待 lead 定**。

### 1.3 定局顺序（短路，单值）

```
0  departed                                     → out
1  !tribulation
     disciple.alive || flag heir                 → heir
     否则                                        → 无 key（保留现有大限页）
2  !tribulation.ok                               → thunder
3  well_guard                                    → well
4  lamp_keeper                                   → lamp
5  ok && resolve==='up' && karma>=6 && darkTrack → demon
6  ok && resolve==='cut'                         → return
7  ok && resolve==='swap'                        → push
8  ok && resolve==='flee'                        → back
9  ok && resolve==='up' && dirty                 → bound
10 ok && resolve==='up'                          → stele
11 ok 其余（blind / resolve 缺失）                → nameless
```

- 顺序与 S-04 一致，只把「井/灯」写在「雷」之后（S-04 也是这个顺序；没站住的人还有一次重试，重试也失败才是雷）。
- `dirty = mood.refused >= 1 || mood.lapsed >= 1 || due >= 2`，`mood = ledgerMood(state)`，`due = l.ledger.filter(e => l.year >= e.due).length`。
- `darkTrack = ['dan','fu','zhen'].some(p => l.craft?.paths?.[p]?.track === 'dark')`。
- 「魔」压过「账」：已经不在那套账里了；「账」压过「碑」：站住了但没清账。

### 1.4 与现有代码的差异（K-07 必读）

1. **定局点从渡劫台挪到 T3/T1**。现在 `scenes.js:3633` 与 `3804` 在渡劫成功时就算出 key 并 `codex.record`；定稿改为：渡劫台页只显示同一函数的结果当预览，**不记图鉴**；图鉴在 `showDeath` / `showDeparture` 记。
   理由：井/灯/传 三个入口都在 69–75 岁之后。58 岁记了「碑」，74 岁又选了接灯，一个人会拿到两个结局，结局页与命簿互相打架。
2. **`thunder` 例外**：雷落且用掉重试/余寿不够，当场定局、当场记图鉴（现有 `panelTribulation` 行为不变）。
3. **`showDeath` 增加一次 `endingOf(state)`**：有 key 就出标题 + 判词（传/井/灯 落在这里），没有就保持现在的大限页。
4. **旧档**：已记进 `codex.cats.endings` 的 7 个 id 不清、不迁、不补。老档没有三个新旗标，自然进不了新类，这是预期。
5. 未上台也没有 heir 的世，仍然**没有结局 key**。不硬造第 13 类来填空（多一类会动 `codex` 的「据说有十二种」），**待 lead 定**。

---

## 2. 最终条件表（12 类）

A = 渡劫/境界条件；B = 收束（年龄/境界）；C = 因果/账/旗标。三条都成立才落这一类。

| key | A 渡劫/境界 | B 收束（年龄/境界） | C 因果/账/旗标 | 触发路径 |
|---|---|---|---|---|
| `stele` | `tribulation.ok` | 生命结束（T3） | `resolve==='up'` 且 `!dirty` 且非守井/守灯 | `s13_truth`(52) 选「我上去」→ 渡劫成 → 活到结束 |
| `return` | `tribulation.ok` | 生命结束（T3） | `resolve==='cut'` | `s13` 选「地脉能不能不填」（需 `stele`+`book`+`cave` 三旗标）→ 渡劫成 |
| `push` | `tribulation.ok` | 生命结束（T3） | `resolve==='swap'` | `s13` 选「换一个人上去」（需 `met.zhao`）→ 渡劫成 |
| `back` | `tribulation.ok` | 生命结束（T3） | `resolve==='flee'` | `s13` 选「我不去」→ 仍登台且成 |
| `nameless` | `tribulation.ok` | 生命结束（T3） | `resolve` 缺失或 `'blind'` | 52 岁前登台，没走过 `s13` |
| `thunder` | `tribulation && !ok` | 重试用尽（`flags.tribRetryUsed`）或 `yearsLeft<20` | — | 渡劫失败且不再重试 |
| `out` | `realmIndex>=4`（化神） | 离山（T1） | `departed` 且 `daoOf>=900` 且 `mind.length===0` | `GATE_CARD` 选「走出去」 |
| `bound` | `tribulation.ok` | 生命结束（T3） | `resolve==='up'` 且 `dirty` | 同上「碑」，但推过账/拖过期/到期未清 2 笔 |
| `well` | `tribulation.ok` | `age>=70` 或 元婴 | `flag well_guard` | `s17_well`(69) → `q2_33`(71) 选「守下去」 |
| `lamp` | `tribulation.ok` | `age>=70` 或 元婴 | `flag lamp_keeper` | `s18_last`(75) 前的 `q2_35`(74) 选「给守台老人」 |
| `demon` | `tribulation.ok` | 生命结束（T3） | `resolve==='up'` 且 `karma>=6` 且 `darkTrack` | `q2_26` 开邪门 → 业攒到 6 → `s13` 选上去 → 渡劫成 |
| `heir` | `!tribulation`（没登台） | `age>=70` 或 元婴 或 生命结束 | `l.disciple.alive` 或 `flag heir` | `q2_23`(49) 收徒，或 `q2_34`(73) 选「写下来」→ 自然大限 |

逐条补两点只有写下来才说得清的：

- **`well` / `lamp` 的 B 列不是虚设**：`q2_33` 在 71 岁、`q2_35` 在 74 岁，写这两张卡时年龄已经过 70；B 列真正的用处是挡住「40 岁靠隐藏卡拿到旗标就提前收束」的情况。
- **`heir` 与 `well` / `lamp` 互斥**：`heir` 要求没登台，`well` / `lamp` 要求登台过。一个人只能落在一边，不用再排优先级。
- **`out` 的境界臂是硬条件，不是年龄替代**：门的语义是「化神之后再修 340」，不允许用 70 岁顶。现在这条臂在 A-07 的数值下不可达（§4），要么调门，要么认它是隐藏类，**待 lead 定**。

---

## 3. 判词（每类 3 条，单条 ≤60 字）

用法：接在 `lines` 末尾（第 5 行），旧 4 行一个字不动；按 `l.year % 3` 取一条；图鉴 `desc` 用①。三问不参与取哪一条。

### 3.1 碑 `stele`
- 判词①：雷散了。碑上添了一行，刻得比上面那六行都深。
- 判词②：后来有人来拓字，拓到最下面一行，纸总是先破。
- 判词③：你走的那年，山门的石阶换了新的。碑没换。

### 3.2 还 `return`
- 判词①：剑插在井口，道行一滴一滴倒回去。井水漫上来，是温的。
- 判词②：第二年开春，广场的石缝里长草，扫地的老人没扫那一块。
- 判词③：你没有飞升，山也没有枯。这笔账，两边都不记。

### 3.3 推 `push`
- 判词①：台上站着赵阈。你在台下数到第七下，雷才停。
- 判词②：内门给了你一张桌子、一杆笔。笔尖是新的，你一直没削。
- 判词③：每年腊月你去烧纸，烧完就走。有一年你多站了一会儿。

### 3.4 回 `back`
- 判词①：你下山走过一次。走到第三年，自己回来了。
- 判词②：扫帚还在墙角，只是换了个人拿。没人问你这些年去了哪。
- 判词③：碑上有你的名字。山门里有两个人，还记得你原来的样子。

### 3.5 无名 `nameless`
- 判词①：雷散了。你不知道自己为什么还站着。
- 判词②：碑上刻了你的名字，很小，在边上。刻完那人就走了。
- 判词③：一年三百炉丹。到死你也没弄清，另外那两百九十七炉填了什么。

### 3.6 雷 `thunder`
- 判词①：雷落下来时，你想起的不是道，也不是剑。
- 判词②：你想起山门口那句「今年满了」。说这话的人，去年就不在了。
- 判词③：你写名字的时候手很稳。只是写得小了一点。

### 3.7 出 `out`
- 判词①：门里没有路，也没有光。你回头看了一眼：井、碑、墙角的扫帚。
- 判词②：都在，都没动。你迈过去，雾往两边让了让。
- 判词③：碑上没有你的名字。走出去的人，不算死在这座山上。

### 3.8 账 `bound`
- 判词①：雷散了。你站在台上，听见山下有人一笔一笔数你欠过谁。
- 判词②：碑上刻了你的名字，旁边留了一块空。空处不刻字，留给没还的账。
- 判词③：后来很多年，你每年腊月下山一趟。去了谁家，你不说。

### 3.9 井 `well`
- 判词①：你没有再上台。井口的白气一年比一年低，你每年往石缝里塞一张纸。
- 判词②：山门换了三任掌门。名册上你那一页，一直空着。
- 判词③：有人问下面有什么。你说：有名字。他等你往下说，你没有。

### 3.10 灯 `lamp`
- 判词①：守台老人走的那年，把火钳留给了你。柄被他握细了一圈。
- 判词②：你开始数纸。数到第七个名字，停下来，念了一遍。
- 判词③：后来上台的人不认识你。他们只知道台边有个烧纸的，纸不够自己带。

### 3.11 魔 `demon`
- 判词①：雷落到头顶三寸，拐了个弯。你听见云里有人「咦」了一声。
- 判词②：碑上刻了你的名字。刻字的人第二天病了，说不记得刻过。
- 判词③：山门没赶你走。只是从那年起，丹房的炉子夜里总自己响。

### 3.12 传 `heir`
- 判词①：你死在腊月。徒弟把你那半亩地翻了一遍，种上去年留下的药种。
- 判词②：名册上你那一页空着。徒弟在旁边添了一行：此人教过我握剑。
- 判词③：山门没给你立碑。后来有人在剑冢的石头上，看见你教过的那一式。

---

## 4. 触发路径与可达性

「现可达」按当前 `main`（`acc01e5`）判定，数值参照 A-07（三种玩法各 400 世）。

| key | 入口卡 / 旗标 | 最早年龄 | 依赖 | 现可达 | 说明 |
|---|---|---|---|---|---|
| `stele` | `s13_truth` → 渡劫 | 52 | `tribulation.ok` | 是 | 渡劫台现门槛 `dao>=150` + 走完 4 处；D-2 落地后降到 120 + 3 处 |
| `return` | `s13` 第四项 | 52 | `stele`+`book`+`cave` 三旗标 | 是（稀） | 三个旗标分别来自 `s07_stele` / 抄经 / 后山，正常一世能凑齐 |
| `push` | `s13` 第三项 | 52 | `met.zhao` | 是 | 见过赵阈即可 |
| `back` | `s13` 第二项 | 52 | 之后仍登台且成 | 是 | 「我不去」不挡登台 |
| `nameless` | 无 | 40 前后 | 52 岁前渡劫成 | 是 | 兜底，不会空 |
| `thunder` | 渡劫失败 | 40 前后 | `!ok` + 不再重试 | 是 | A-07 通过率 41–51%，失败面约一半 |
| `out` | `GATE_CARD` | — | 化神 + `dao>=900` + 心事空 | **否** | A-07 平均道行 145；`GATE_DAO=900` 在现数值下是 0%（§7 第 3 条） |
| `bound` | 账本 | 52 | `dirty` | 是 | 推过 1 笔、拖过期 1 笔、或到期未清 2 笔都算 |
| `well` | `q2_33_lastwatch` | 71 | S-02 卡未接线 | **否（待 K-08）** | 旗标 `well_guard` 现在没有任何卡写；K-08 接 `q2_33` 后可达 |
| `lamp` | `q2_35_lastlight` | 74 | S-02 卡未接线 | **否（待 K-08）** | 同上，`lamp_keeper` |
| `demon` | `q2_26` + 邪门 | 53 | `karma>=6` + `track==='dark'` | 是（稀） | A-07 平均业力 1.8–2.5；要连走 3 张以上邪门才到 6，属"走到底才拿得到" |
| `heir` | `q2_23` / `q2_34` | 49 / 73 | 徒弟活着或 `heir` 旗标 + 未登台 | 部分 | `q2_23` 的收徒在现有 `data_sect` 有对应（`setDisciple`），徒弟活着即可；`q2_34` 未接线 |

三条要写进 A-13 的账：

1. **元婴臂在现数值下≈0%**：A-07 境界分布 练气 65–85% / 筑基 15–36%，没有元婴。所以 §1.2 的「或元婴」在可预见的将来等于「或 70 岁」，`well`/`lamp`/`heir` 的 B 列靠年龄臂承重。这也正是 Q4 要求写「或」而不是「且」的原因。
2. **`out` 要么调门，要么标隐藏**：`GATE_DAO=900` 与化神 560 都远在 A-07 平均值之外。RULINGS Q4 要求每类 300 世 ≥1%；本稿不改数值，把选择权交给 lead（§7 第 3 条）。
3. **`well`/`lamp` 在 K-08 之前是 0%**：不是条件写错，是旗标没有来源。K-07 可以先把代码接好（返回形状对、测试过），上线等 K-08。

---

## 5. 给 K-07 的 `endingOf` 变量表

### 5.1 签名与返回形状

```js
// life.js
export function endingOf(state, ok = !!(state.tribulation && state.tribulation.ok), moment = 'settle')
//   moment: 'settle'（T3/T1 定局）| 'trib'（T2 雷落）| 'preview'（提前收山，可选）
// 返回（保持现有形状，只多两个可选字段）
{ key, title, lines: [...], verdict: '第 5 行判词', code?: 'needs-wiring' }
```

- `key` / `title` / `lines` 与现在一致（`lines` 4 条），`verdict` 是本稿 §3 的判词（K-07 可以只在 `showDeath`/图鉴里读，不硬塞进 `lines`）。
- 不要改 `title` 的类型：结局这边是字符串；`data_fate.js` 的 `ENDINGS.title` 是函数，两套别混。

### 5.2 可用字段

| 字段 | 类型/取值 | 位置 | 用途 | 注意 |
|---|---|---|---|---|
| `state.tribulation` | `{ok, rate, retried, saved?}` \| `null` | `scenes.js:3802/3814` | 登台与否、成没成 | `retried` 为真时现有代码会给 `lines` 追加一句，保留 |
| `state.tribulation.ok` | bool | 同上 | 雷/碑/还/推/回/无名/账/魔/井/灯 的总闸 | `saved`（气运）仍是 `ok:true` |
| `state.tribulation.retried` | bool | 同上 | 雷的 B 条件、追加句 | — |
| `l.flags.tribRetryUsed` | 1 \| undefined | `scenes.js:3777` | 雷的 B 条件 | 与 `tribRetryUsed` 同名，别写成 `tribRetry` |
| `l.year` | number（16 起） | `newLife()` | 年龄臂 `>=70` | 也用于判词取模 |
| `l.span` | number（80 起，难度 ±） | `newLife()` / `DIFFICULTIES` | `isDead` | 身死也是把 `year` 写到 `span` |
| `yearsLeft(state)` | number | `life.js` | 雷的 B 条件（`<20` 不能重试） | 与 `scenes.js:3568` 一致 |
| `l.realm` | 0–4 | `newLife()` | 境界臂 | 破境写入 |
| `realmIndex(state)` | 0–4 | `life.js:7069` | 取 `realm` 与道行算出的较高者 | **不用自己比 `RANKS`** |
| `rankOf(state)` | `{name, note}` | `life.js:976` | 结局页/雷的显示 | 元婴 = `RANKS[3]` |
| `daoOf(state)` | number | `life.js:929` | `out` 的 `>=900` | 与 `GATE_DAO` 比，不要写死 900 |
| `flagOf(state,k)` | any | `life.js:6180` | 所有旗标 | 只读，不写 |
| `l.story.flags.departed` | 1 | `GATE_CARD` | 出 | 优先级 0 |
| `l.story.flags.gateClosed` | 1 | `GATE_CARD` | 不影响 key | 只影响门再开 |
| `l.story.flags.resolve` | `'up'\|'cut'\|'swap'\|'flee'` \| undefined | `s13_truth`(52) | 碑/还/推/回/无名/账/魔 | 缺失按 `'blind'` |
| `l.story.flags.well_guard` | 1/年份 | S-02 `q2_33`（未接线） | 井 | 现在没有任何卡写 |
| `l.story.flags.lamp_keeper` | 1/年份 | S-02 `q2_35`（未接线） | 灯 | 同上 |
| `l.story.flags.heir` | 1 | S-02 `q2_34`（未接线） | 传 | 同上 |
| `l.ledger` | `[{id,due,kind,who,chain,amount}]` | `life.js` | `dirty` 的 `due` | 只数 `l.year >= e.due` 的 |
| `l.ledgerDone` | `{[id]:…}` | 同上 | `ledgerMood.done` | 不参与 `dirty` |
| `l.ledgerLost` | `{[id]:{why:'refused'\|'lapsed'}}` | 同上 | `dirty` | 合法旧值是数字，按 `lapsed` 算 |
| `ledgerMood(state)` | `{done,refused,lapsed,up,down,delta}` | `life.js:4314` | `dirty` | 自己别重算 |
| `l.karma` | 0–9 | `newLife()` | 魔的 `>=6` | 上限 9 |
| `l.craft.paths.{dan,fu,zhen}.track` | `'dark'`/`'orth'` | `craft.js:119` | 魔 | `l.craft` 可能不存在，要短路 |
| `l.way` | `'sword'\|'dan'\|'fu'\|'body'` \| null | `data_way.js` | 判词/`wayEpitaph` | 不是三途，是活法 |
| `l.fate` | `{id,act,path[],resolved,ending}` \| null | `data_fate.js` | 判词里的"那个人" | `ending` 取值见 `ENDINGS` |
| `l.disciple` | `{name,stage,alive}` \| null | `life.js:7624` | 传 | `alive` 可能被派差写坏，判 `!== false` |
| `l.mind` | array | `newLife()` | 出的 `length===0` | 与 `gateInner` 同源 |
| `l.origin` / `l.run` / `l.chapter.done` / `l.dsl` / `l.dungeon` / `l.battle.wins` / `l.swordIntent` | — | 各处 | 判词附加（`pathEpitaph`） | 现有 `endingOf` 已追加 2 行，保留 |

### 5.3 三问怎么读（坑）

- 三问的作答只存在 `scenes.js` 的内存里：`const TRIB = { step, bonus, answers }`（`scenes.js:3536`），**不落盘**，刷新即失。
- 能落盘的只有账本行：每次作答写一条 `deed`「渡劫台上，你被问「X」，答「Y」。」（`scenes.js:3753`）。K-07 要用三问，就从 `l.chronicle` 正则取，或者让 `scenes.js` 落一份 `l.flags.tribAnswers`（**新字段，待 lead 定**）。
- **本稿 12 类条件一条都不依赖三问**。三问只改 `TRIB.bonus`（即渡劫率），S-04 §3.2 的表是"倾向"不是判定。所以 K-07 不必为了结局去动三问。

### 5.4 参考实现（K-07 照着落，不要直接抄进 `life.js`）

```js
function endingKey(state) {
  const l = ensure(state);
  if (flagOf(state, 'departed')) return 'out';
  const trib = state.tribulation;
  if (!trib) {
    const d = l.disciple;
    if ((d && d.alive !== false) || flagOf(state, 'heir')) return 'heir';
    return null;                       // 保留现有大限页
  }
  if (!trib.ok) return 'thunder';
  if (flagOf(state, 'well_guard')) return 'well';
  if (flagOf(state, 'lamp_keeper')) return 'lamp';
  const res = (l.story.flags || {}).resolve;
  const dark = !!l.craft && ['dan','fu','zhen'].some((p) => l.craft.paths
    && l.craft.paths[p] && l.craft.paths[p].track === 'dark');
  if (res === 'up' && (l.karma || 0) >= 6 && dark) return 'demon';
  if (res === 'cut') return 'return';
  if (res === 'swap') return 'push';
  if (res === 'flee') return 'back';
  if (res === 'up') return dirtyOf(state) ? 'bound' : 'stele';
  return 'nameless';
}
const dirtyOf = (state) => {
  const m = ledgerMood(state);
  const due = (ensure(state).ledger || []).filter((e) => ensure(state).year >= e.due).length;
  return m.refused >= 1 || m.lapsed >= 1 || due >= 2;
};
```

### 5.5 K-07 的测试清单（Node 枚举，12 + 5）

| 用例 | 构造 | 期望 |
|---|---|---|
| 1 | `departed=1` | `out` |
| 2 | `tribulation={ok:false}` | `thunder` |
| 3 | `ok` + `well_guard=1` | `well` |
| 4 | `ok` + `lamp_keeper=1` | `lamp` |
| 5 | `ok` + `resolve='up'` + `karma=6` + `craft.paths.dan.track='dark'` | `demon` |
| 6 | `ok` + `resolve='cut'` | `return` |
| 7 | `ok` + `resolve='swap'` | `push` |
| 8 | `ok` + `resolve='flee'` | `back` |
| 9 | `ok` + `resolve='up'` + 2 笔 `due` 账 | `bound` |
| 10 | `ok` + `resolve='up'` + 干净账本 | `stele` |
| 11 | `ok` + 无 `resolve` | `nameless` |
| 12 | 无 `tribulation` + `disciple.alive` + `year>=span` | `heir` |
| C1 | `ok` + `cut` + `well_guard=1` | `well`（守井压过封井） |
| C2 | `ok` + `up` + `karma=6` + 2 笔 `due` 账 | `demon`（魔压过账） |
| C3 | `ok` + `up` + `dirty` + `lamp_keeper=1` | `lamp`（守灯压过账/碑） |
| C4 | `ok` + `up` + `karma=5` + `dark` | `stele`（差 1 点业力不算魔） |
| C5 | 无 `tribulation` + 无徒弟 + 无 `heir` | `null`（大限页照旧） |

---

## 6. s14 / s15 / s16 的新门槛（Q4 点名）

现 `STORY` 里三拍都靠 `at` 的岁数（56 / 58 / 63）单门槛；S-02 已经指出「56 岁可能还是金丹，雷不会来」。改成「收束 + 渡劫状态」双条件：

| 节点 | 现在 | 定稿 `when` | 说明 |
|---|---|---|---|
| `s14_night`(56) | 只有 `at: 56` | `(daoOf(s) >= 120 && PLACES 走完 3 处) \|\| l.year >= 70 \|\| realmIndex(s) >= 3` | 「上台前一夜」要么真到了上台门口，要么七十了还没上——两种都得有这一夜 |
| `s15_after`(58) | `!!s.tribulation` | `!!s.tribulation \|\| l.year >= 70` | 没上台的人七十岁也听见雷声（正文已有 `!ok` 版本，K-08 再补一版"没上台"） |
| `s16_names`(63) | `tribulation.ok` | `(s.tribulation && s.tribulation.ok) \|\| l.year >= 70` | 名册递过来这件事不该只给元婴候补；七十岁还在山上的人也该被问一次 |

- `daoOf >= 120` 与「走完 3 处」取自 D-2 拍板（现值 150 / 4 处，尚未落地）。K-08 落地时若 D-2 已改，直接读 `DAO_GATE` / `need` 的常量，不要复制数字。
- 三拍的 `at` 保留，`when` 只做"提前/延后"的闸；`nextBeat` 的 `l.year - b.at > 12` 过期逻辑不动。
- 不改 `s13_truth`（52 岁，`resolve` 的入口）——那是全 12 类的分叉点，动它等于重做主线。

---

## 7. 待 lead 定

1. **定局点从渡劫台挪到大限/离山**（§1.4 第 1 条）：这是本稿唯一动到现有行为的地方。不接受的话，退回方案是「渡劫台仍定局，但井/灯/传 只在从未登台的世生效」，代价是这三类与碑/账/魔互斥得更死，且与 S-04 的「井/灯要求 ok」冲突。
2. **未上台且无徒弟的世没有结局 key**：保留现有大限页，不硬造第 13 类。
3. **`out` 的门槛**：`化神(560) + dao 900 + 心事空` 在 A-07 数值下 0%。要么 A-13/数值那边放开，要么承认它是隐藏类并在 `codex` 标 `rare`。本稿不改数值。
4. **`demon` 的 `karma>=6`**：A-07 平均业力 1.8–2.5，6 是"走到底"。若 A-13 复跑 300 世不到 1%，降到 5；不要降到 4，4 会让普通玩家也落进来。
5. **`bound` 的 `due>=2`**：沿用 S-04，若「账」占比 >35% 再改 `>=3`（A-13 复跑后再定）。
6. **三问要不要落盘**：若以后想让某类结局吃三问，需要在 `scenes.js` 写 `l.flags.tribAnswers`（新字段）。本稿不需要。
7. **`heir` 的图鉴记录点**：`showDeath` 里记，与 `out` 在 `showDeparture` 记并列；`codex.ENDINGS` 顺序建议按"最常见先"排，不按本稿编号。

---

## 8. 本稿动到的文件

- 只写这一个文件：`docs/lore/endings-2-final.md`。
- 不改：`src/**`（K-07 接）、`src/data_fate.js`（命里人，另一套 `ENDINGS`，只是判词风格的参照）、`src/codex.js`（K-07 扩 12 项）、`docs/lore/endings-2.md`（S-04 原稿，留作对照）。
- 对接：K-07 用 §1.3 / §2 / §5；A-13 用 §2 / §4 做 300 世可达性表；S-07 若要给井/灯/传补台词，从 §3 的判词下面接着写，不要重写这三类的落点。
