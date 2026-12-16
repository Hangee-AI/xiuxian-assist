# REPORT_A-19 · 12 结局 + 三问 + 判词通审

> 2026-12-16 · W4 · A 轨审计（只报不改）
> 仓库：`https://github.com/Hangee-AI/xiuxian-assist.git` · `origin/main` @ **`432bc8516c15dc54fb8c7bb6798e2a8db24fcfa0`**
> 审的对象：`docs/lore/endings-2.md`（S-04）、`docs/lore/endings-2-final.md`（S-06 定稿，作为最终口径）、`docs/lore/endings-3.md`（S-16，仅对照）、`docs/lore/main-quest-2.md`、`src/life.js`、`src/scenes.js`、`src/codex.js`
> 关键事实：**`src/data_endings.js` 不存在**。12 类结局硬编码在 `src/life.js:7183-7331`（`endingOfBase`）与 `src/codex.js:42-55`（图鉴名）。
> 复现：`node deliver/A-19/probe-a19.mjs`（原始输出 `deliver/A-19/probe-a19.out`）。探针只 import `src/life.js`，不写任何源码。
> 只报不改：本轮 `git diff --stat src/` 为空；未跑 build / vite / release-check / publish。

---

## 给 lead 的五句话

1. **判定条件 12/12 对**（探针 1 全部命中）；但 **定局时刻仍是 S-06 明确要求改掉的 T2（引雷成功那一瞬）**，不是 T3（生命结束）。S-06 §1.4 第 1/3 条未落地，见 `endings-2-final.md:79-86`。
2. 因此 **井 `well` / 灯 `lamp` 在正常流程不可达**：旗标分别在 69/74-75 岁写入，而唯一的 `codex.record` 发生在 52 岁引雷成功时（`scenes.js:4225`）；`showDeath` 不调 `endingOf`（`scenes.js:6489-6499`）。**这两类图鉴永远 0 写入**。
3. **「传」会被误判**：`!l.tribulation` 被当成“没上台”（`scenes.js:6497`），但玩家答完三问、还没点「引雷」时 `tribulation` 仍是 `null`；三问第三问「修」要折 1 年（`life.js:1129`），在余寿 1 年时答完即死，会直接落「传」，而页面文案是“你死在山上，没有渡劫”。
4. 判词：代码每类只有 **1 套 4 行**；S-04 每类设计 3 条样例、S-06 §3 的 **36 条判词 0 条接入**，`endingOf` 也不返回 `verdict` 字段。`lines` 实际 **5–7 行**（`pathEpitaph` 追加），不是 4 行。
5. 三问：**每次引雷必问 3 条**，重试会整组重问；刷新页面也会从第一问重来（`TRIB` 只在内存，`scenes.js:3952`）。**「传」0 次**；「出」只在元婴劫问过 1 次，离山时不再问。

---

## 0. 口径与可复核命令

| 项 | 值 |
|---|---|
| 快照 | `432bc8516c15dc54fb8c7bb6798e2a8db24fcfa0`（`git log -1 --format=%H`） |
| 主要文件 | `src/life.js` 10436 行、`src/scenes.js` 9639 行、`src/codex.js` 257 行、`docs/lore/endings-2.md`、`docs/lore/endings-2-final.md`、`docs/lore/main-quest-2.md`、`docs/lore/endings-3.md` |
| 复现脚本 | `deliver/A-19/probe-a19.mjs` |
| 复现命令 | `node deliver/A-19/probe-a19.mjs` → `deliver/A-19/probe-a19.out` |
| 探针方法 | `newLife()` 后按 S-06 §5.5 的最小构造逐类调用 `endingOf(state, ok)` / `heirEnding(state)`；旧档用裸对象 + `ensure()` 兜底路径；三问用真实 `questions()` / `spend()` |
| 未做 | 没有改 `src/`；没有跑浏览器；没有跑 `audit-story.mjs`（缺 `public/assets/npc`，按 A 轨约定不跑）；没有改任何数据文件或判词 |

---

## 1. 判定表（12 类逐条）

### 1.1 总表

“设计条件”取 S-04 `endings-2.md` 的逐条定义，并用 S-06 定稿 `endings-2-final.md:55-72` 校正。  
“代码实际判定”全部在 `src/life.js` 的 `endingOfBase` 内；短路顺序 = 文件行号顺序。

| # | key / 名 | 设计条件（文档） | 代码实际判定（file:line） | 探针最小构造 → 结果 | 条件一致？ | 端到端偏差 |
|---|---|---|---|---|---|---|
| 1 | `stele` 碑 | `ok && up && !dirty && !well_guard && !lamp_keeper`（`endings-2.md:75-87`；S-06 `:96`） | `res==='up' && !dirty` → 碑（`life.js:7291-7320`） | `up` + 干净账本 → `stele` | 是 | 定局在 T2；死亡页不复述 |
| 2 | `return` 还 | `ok && cut`（`endings-2.md:88-99`；S-06 `:97`） | `res==='cut'` → 还（`life.js:7255-7266`） | `cut` → `return` | 是 | 缺“清空 ledger”副作用（`endings-2.md:96`） |
| 3 | `push` 推 | `ok && swap && met.zhao`（`endings-2.md:101-112`；S-06 `:98`） | `res==='swap'` → 推（`life.js:7267-7278`） | `swap` → `push` | 是 | 定局在 T2 |
| 4 | `back` 回 | `ok && flee`（`endings-2.md:114-125`；S-06 `:99`） | `res==='flee'` → 回（`life.js:7279-7290`） | `flee` → `back` | 是 | 定局在 T2 |
| 5 | `nameless` 无名 | `ok` 且 `resolve` 缺/`blind`（`endings-2.md:127-138`；S-06 `:100`） | 兜底 → 无名（`life.js:7321-7330`） | 无 resolve → `nameless` | 是 | 52 岁前登台会被永久记成无名；52 岁后 s13 才写 resolve |
| 6 | `thunder` 雷 | `!ok` 且重试用尽/余寿不够（`endings-2.md:140-151`；S-06 `:101`） | `!ok` → 雷（`life.js:7202-7214`） | `ok=false` → `thunder` | 是 | 失败瞬间就 `codex.record('thunder')`（`scenes.js:4248`），即使还能重试 |
| 7 | `out` 出 | `departed`（`endings-2.md:153-164`；S-06 `:102`） | `f.departed` 最先短路（`life.js:7187-7198`） | `departed=1` → `out` | 是 | 无；但 `GATE_DAO=900` 数值门槛见 §2-D6 |
| 8 | `bound` 账 | `ok && up && dirty`（`endings-2.md:166-183`；S-06 `:103`） | `up` 后 `dirtyOf` 真 → 账（`life.js:7291-7309`；`dirtyOf` `:7164-7174`） | `up` + 2 笔 due → `bound` | 是 | 定局在 T2；旧档数字型 `ledgerLost` 会被算成 lapsed |
| 9 | `well` 井 | `ok && well_guard`（`endings-2.md:185-198`；S-06 `:104`） | `f.well_guard` → 井（`life.js:7217-7228`） | `well_guard=1` → `well` | 是 | **不可达**：旗标 69 岁才写，T2 在 ~52 岁 |
| 10 | `lamp` 灯 | `ok && lamp_keeper`（`endings-2.md:200-213`；S-06 `:105`） | `f.lamp_keeper` → 灯（`life.js:7229-7240`） | `lamp_keeper=1` → `lamp` | 是 | **不可达**：旗标 74/75 岁才写，T2 在 ~52 岁 |
| 11 | `demon` 魔 | `ok && up && karma>=6 && darkTrack`（`endings-2.md:215-228`；S-06 `:106`） | 同上（`life.js:7242-7253`；`darkTrackOf` `:7177-7181`） | `karma=6` + `dan.dark` → `demon` | 是 | 文档入口 `q2_26` 在 53 岁（`main-quest-2.md:110`），晚于默认 T2 |
| 12 | `heir` 传 | `!tribulation && year>=span && (disciple.alive || heir)`（`endings-2.md:230-243`；S-06 `:107`） | `showDeath`：`!l.tribulation && year>=span` → `heirEnding`（`scenes.js:6497-6498`；`life.js:7334-7347`） | `heir=1` + `year=span` → `heir`，4 行 | 是 | “答完三问未引雷”也被算成 `!tribulation`，见 §2-D3 |

### 1.2 计数

- **条件一致：12/12**（探针 1 全部命中，见 `probe-a19.out` 第 1 节）。
- **端到端（条件 + 定局时刻 + 图鉴写入 + 副作用）完全一致：1/12（仅「出」）**。
- **端到端不一致：11/12**；差异分三类：
  1. 定局时刻 T2→T3 未改：碑、还、推、回、无名、账、魔、井、灯（9 类；井/灯因此不可达）。
  2. 记录点/副作用：雷（失败即记，重试成功同世两条）、还（未清 ledger）。
  3. 边界语义：传（`!tribulation` 把“答完三问未引雷”算成没上台）。
- **正常流程不可达：2/12（井、灯）**；图鉴 0 写入。详见 §2-D1/D2。
- **数值上待确认：1/12（出）**：`GATE_DAO=900`（`life.js:7355`）是全 12 类最高门槛；S-06 §4 `:195` 判“否”，但 A-15 的 1000 世脚本明确未模拟 `departed`（`REPORT_A-15.md:26`），所以 A-15 的 `out=0` 不能当作反证。本报告只标“待复核”，不并入逻辑死路。

---

## 2. 死路清单（按严重度）

### D1（P0）井 / 灯：唯一记录点在旗标写入之前

**证据链**

1. 井/灯的旗标写入点：
   - `s17_well` 69 岁「守下去」→ `well_guard`：`life.js:6678-6679`
   - `q2_71_lastwatch` 71 岁「守下去」→ `well_guard`：`life.js:7110`
   - `s18_last` 75 岁「把最后一盏灯留给守台老人」→ `lamp_keeper`：`life.js:6706-6707`
   - `q2_73_lastlight` 74 岁「送到孤峰下」→ `lamp_keeper`：`life.js:7133`
2. 唯一会写图鉴的成功分支：引雷成功那一瞬
   - `state.tribulation = { ok: true ... }`：`scenes.js:4223`
   - `codex.record(state, 'endings', life.endingOf(state, true).key)`：`scenes.js:4225`
3. 死亡页不再调 `endingOf`：`showDeath` 只处理 `departed` 与 `heir`（`scenes.js:6489-6499`）。
4. 探针实测（`probe-a19.out` 第 3 节）：

```
52 岁（无旗标）           => stele
69 岁（s17 守下去）       => well
75 岁（s18 接灯）         => well  ← well 压过 lamp
=> codex 只可能记到 stele；well/well 无写入点。
```

**结论**：正常流程（渡劫成功 → 点「继续修行」）下，井/灯旗标在 17–23 年后才出现，但结局已在 52 岁定局并写图鉴；`tribSeen` 一旦置 1（`scenes.js:4152`），渡劫台只显示“雷已散”（`scenes.js:4039`），不会再算结局。**井、灯在正常流程不可达；图鉴 12 类里这两项永远 `???`。**

**非预期可见路径**（仅为把“死路”说准，不是推荐）：52 岁成功页不点「继续修行」直接 Esc → 活到 69/75 让 `s17`/`s18` 写旗标 → 重新打开渡劫台，`panelTribulation` 会重新 `endingOf`（`scenes.js:4049`），此时能显示井/灯。但这条路径：① 与“继续修行”主按钮相反；② 不写图鉴；③ 死亡页仍是“大限”，不显示井/灯。

**修改对象（给 K 轨，不在本卡改）**：`src/scenes.js:4225`（成功记录点）、`src/scenes.js:6489-6499`（`showDeath` 增加 `endingOf` 一次）、`src/scenes.js:4039-4067`（渡劫台只做 preview）。对应 S-06 `endings-2-final.md:79-86`。

---

### D2（P0）井吃掉灯：两个“晚年选择”只能留一个

**证据**：`well` 分支在 `lamp` 之前（`life.js:7217` vs `:7229`）。探针 3：

```
69 岁（s17 守下去）       => well
75 岁（s18 接灯）         => well  ← well 压过 lamp
```

一个玩家 69 岁守井、75 岁又把最后一盏灯留给守台老人，结局仍是井，灯被静默丢弃。S-06 顺序确实规定 well→lamp（`endings-2-final.md:63-64`），所以**这是设计顺序与内容入口的冲突，不是实现写错**；但 `s18_last` 仍把「接灯」作为可选项给出去（`life.js:6706`），玩家会以为能改。**待 lead 定**：要么井后不再给接灯选项，要么允许灯覆盖井。

---

### D3（P0）「传」误判：答完三问 / 未引雷也算“没上台”

**证据链**

1. `showDeath` 的“传”门槛是 `!l.tribulation`（`scenes.js:6497`）。
2. `l.tribulation` 只在点「引雷」后才赋值（`scenes.js:4223/4235/4246`）；三问阶段它仍是 `null`。
3. 三问第三问「修」带 `years: 1`（`life.js:1129`）；点击后先 `life.spend(state, o.years)`（`scenes.js:4171`），再 `isDead` → `showDeath`（`scenes.js:4177`）。
4. 探针实测（`probe-a19.out` 第 6 节）：

```
Q3「修」代价              => years=1
答完 Q3 后                => year=80 span=80 dead=true tribulation=false
showDeath 判定            => heir（传）  ← 还没引雷
```

**结论**：余寿 1 年时在渡劫台答第三问，会以「传」收场；而大限页正文写“你死在山上，没有渡劫”（`scenes.js:6510`），三问日志却写“渡劫台上，你被问……答「修」”（`scenes.js:4174`）。同一页自相矛盾。更宽一点：答完三问、看到“登台”页但不点引雷、随后自然寿终的玩家，也会被算「传」。

**修改对象**：`src/scenes.js:6497`（把“上台”判定从 `!l.tribulation` 改成显式的 `everStepped` 标记，或在三问开始时写 `l.flags.tribStarted`）；`src/life.js:7334-7347`（`heirEnding` 不单独承担时机判断）。**待 lead 定**是否新增字段。

---

### D4（P1）井旗标是“吸收态”：后来的「走 / 封井」不能改结局

**证据**：

- `s17_well` 选「守下去」写 `well_guard`（`life.js:6679`）；同一张卡的「走开」只写 `well_walk`（`:6677`），不回退 `well_guard`。
- `q2_71_lastwatch` 的 `when` 只排除 `q2_wellguard/q2_wellseal/q2_wellleave`，**不排除 `well_guard`**（`life.js:7106`）；所以 s17 守井后，71 岁仍会再问一次“井口无人”。
- 即使 71 岁选「走」，`well_guard` 仍在（`:7112` 只写 `q2_wellleave`），结局仍是井；选「封井」（`:7111`）也不清 `well_guard`。
- 选「守下去」会再给 `gainMerit(s,10)` + `ledgerAdd(lg_well_watch)`（`:7110`）；`ledgerAdd` 按 id 去重，但 `gainMerit` 可重复拿。

**结论**：① 同一“井口无人”剧情在 69/71 岁各问一次；② 玩家后来“走”了，结局仍写“你在井口坐了一辈子”，判词与选择矛盾；③ 重复选项可重复拿 10 功德。

**修改对象**：`src/life.js:7106`（`when` 加 `!flagOf(s,'well_guard')`）、`src/life.js:7110-7112`（走/封井时决定是否回退 `well_guard`）、或 `src/life.js:6676-6679`（s17 只保留一个井选项）。

---

### D5（P1）「传」的两个 73 岁节点会重复问同一件事

**证据**：

- `s19_heir` 73 岁，标题「来问你怎么活的人」，无 `when`（`life.js:6683-6693`）。
- `q2_72_heir` 73 岁，同标题「来问你怎么活的人」，`when` 只看 `q2_heir_told/written/silent`（`life.js:7116-7124`）。
- `s19` 选「说给他听 / 不说」不会写 `q2_heir_*`（`:6687-6692`），所以 `q2_72` 仍会在下一年触发，同一孩子再问一次；只有选「写下来」写 `q2_heir_written`（`:6690`）才会挡住。
- 两张卡的正文几乎同义：`s19`“下一辈的孩子站在门口”，`q2_72`“一个十几岁的孩子站在山门口”。

**结论**：「传」的前置节点不是“缺”，而是**双写**；说/不说路线会重复。**修改对象**：`src/life.js:6683-6693` 与 `:7116-7124` 二选一，或在 `s19` 的“说/不说”里同步写 `q2_heir_told/silent`。

---

### D6（P1）「灯」在苦修难度不可达：寿元 70 < 节点 74/75

**证据**：

- `DIFFICULTIES` hard：`span: -10`（`life.js:7405`），开局 80 → 70。
- `isDead = year >= span`（`life.js:523`）；`showDeath` 在 `openPanel` 入口就会接管（`scenes.js:2087`）。
- `q2_73_lastlight` 74 岁（`life.js:7127`）、`s18_last` 75 岁（`:6696`）。

**结论**：苦修难度下，玩家 70 岁死亡，两个灯旗标点都晚于寿元上限；灯只能靠更早的隐藏写入（当前没有）。井仍可走 69 岁的 `s17_well`，但 71 岁的 `q2_71` 也不可达。**修改对象**：`src/life.js:7127/6696` 的 `at` 或 `when`，或 `src/life.js:7405` 的难度寿元。**待 lead 定**是否把“70 岁硬闸”改为“收束”。

---

### D7（P1）「魔」的文档入口 `q2_26` 在 53 岁，晚于默认定局 52 岁

**证据**：

- `q2_26_offer` `at: 53`（`life.js:6896`），`main-quest-2.md:110` 把它写成“邪门 `track`；结局「魔」”的入口。
- 默认 `s13_truth` 52 岁（`life.js:6597`），渡劫可在 52 岁完成；成功即 `codex.record`（`scenes.js:4225`）。
- 探针 7：45 岁先登台 → 无名；52 岁 s13 选 up → 碑；两处 key 不同。

**结论**：如果玩家 52 岁就登台，53 岁的 `q2_26` 对「魔」已经无效；魔要成立，必须**主动把登台推迟到 53 岁以后**，并在此之前通过 `DARK_CARDS`（`data_dark.js:135-137`，`yearMin: 18`）学邪门。文档把 `q2_26` 写成主入口，但默认流程下它不是。**修改对象**：`docs/lore/main-quest-2.md:110`（标明“需推迟登台”）或 `src/life.js:6896`（提前到 50 岁前）。

---

### D8（P1）「雷」会在重试成功的一世里留下两条图鉴

**证据**：

- 失败即 `codex.record(state, 'endings', 'thunder')`（`scenes.js:4248`）。
- 同一世重试成功再 `codex.record(state, 'endings', life.endingOf(state, true).key)`（`scenes.js:4225`）。
- 重试只是 `state.tribulation = null`（`scenes.js:4203`），不清 `codex`。

**结论**：同一世 codex 会同时有「雷」和「碑/还/…」；图鉴次数与“一世一个结局”的语义冲突。S-06 `endings-3.md:236` 已提醒“现有多次记录习惯”，但 S-06 `endings-2-final.md:83` 只允许雷作为例外且“用掉重试/余寿不够”才定局。**修改对象**：`src/scenes.js:4248`（把 thunder 的图鉴记录移到重试不可用之后）。

---

### D9（P2）「还」没有清账本

**证据**：S-04 `endings-2.md:96` 明确“K-07 在「还」里清空 `ledger`，但不写 `ledgerDone`”；S-06 未反对。代码 `return` 分支只返回文本（`life.js:7255-7266`），没有清 `ledger`/`ledgerLost`。探针仍能构造 `cut + 2 due` → `return`（条件优先），但账本行留在存档里。

**结论**：判定不受影响，副作用缺失；后续 `relicOf` 会把未清的账写进遗泽（`life.js:6031-6059`），与“你连道行都不要了，账自然清”冲突。**修改对象**：`src/life.js:7255-7266`。

---

### D10（P2）「出」的 900 门槛待复核

**证据**：`GATE_DAO = 900`（`life.js:7355`）；化神 560（`life.js:7417`）；S-06 §4 `endings-2-final.md:195` 判“现可达 否”。A-15 的 1000 世脚本明确未模拟 `departed`（`REPORT_A-15.md:26`），所以不能用它的 `out=0` 下结论；A-15 另有一档化神 36.7%、道行均值 2599（`REPORT_A-15.md:293`），与 S-06 引用的 A-07 均值 145 冲突。**结论**：逻辑条件成立，数值是否可达**待 lead/A-16 复跑**；不列为逻辑死路。

---

### D11（P2）没上台、也没人接的世没有结局 key

**证据**：S-06 `endings-2-final.md:86,340` 明确“保留现有大限页，不硬造第 13 类”。代码 `showDeath` 在 `heir` 为 null 时走普通大限页（`scenes.js:6497-6524`）。A-15 的 `natural` 占 26.8–27.5%（`REPORT_A-15.md:14`）。

**结论**：这不是 bug，是 S-06 明确保留的空档；但“12 类”并不覆盖所有世。**待 lead 定**是否要补第 13 类。

---

### D12（P2）旧档能进「账」「魔」——与“老档自然进不了新类”的说法冲突

**证据**：

- S-06 `endings-2-final.md:85`：“老档没有三个新旗标，自然进不了新类，这是预期。”
- 但「账」只用旧字段：`dirtyOf` 读 `l.ledger` / `l.ledgerDone` / `l.ledgerLost`（`life.js:7164-7174`）。
- `ledgerMood` 把数字型旧 `ledgerLost` 一律当 `lapsed`（`life.js:4342`）。
- 探针 4：

```
旧 ledgerLost 数字 1 笔   => mood={"done":0,"refused":0,"lapsed":1,...} / key=bound
旧档 2 笔已到期           => bound
旧档 karma6 + 邪门 track  => demon
```

**结论**：旧档只要账本里有过数字型 `ledgerLost`，或有 2 笔过期，就会从旧「碑」改判「账」；有 `karma>=6` + 旧邪门 track 则可能「魔」。这是**可复核的旧档语义变化**，不是崩溃。**待 lead 定**：`bound` 是否要对旧档加“本世账本版本”门槛，或接受这次重判。

---

## 3. 旧档语义（老存档进入新判定会发生什么）

探针 4 全部实跑，未出现异常/空判词。下表“落到哪类”均为 `endingOf` / `heirEnding` 实际返回。

| 旧档形态 | 实际落到 | 崩溃 | 空判词 | 依据 |
|---|---|---|---|---|
| `{year:72, span:80, story:{flags:{}}}` | 无名（5 行） | 否 | 否 | `probe-a19.out` 第 4 节；`life.js:7321-7330` |
| 没有 `story` 字段 | 无名 | 否 | 否 | `ensure` 补 `story`（`life.js:413`） |
| `ledger` 是对象 / 含 `null` / `{}` | 碑 | 否 | 否 | `ensure` 先过滤坏账（`life.js:433,441-443`） |
| 有 1 笔数字型 `ledgerLost` | **账** | 否 | 否 | `life.js:4342` 把数字当 `lapsed`；`dirtyOf` `:7164-7173` |
| 有 2 笔 `ledger` 已过期 | **账** | 否 | 否 | `dirtyOf` 的 `due>=2` |
| `karma>=6` + `craft.paths.*.track='dark'` | **魔** | 否 | 否 | `life.js:7242-7253` |
| 寿终 + `heir` 旗标 | **传**（4 行） | 否 | 否 | `scenes.js:6497-6498`；`life.js:7338` |
| 寿终 + `disciple.alive` | **传**（4 行） | 否 | 否 | `life.js:7337-7338` |
| 寿终 + `tribulation.ok` | **大限页，无结局 key** | 否 | 否（但无结局判词） | `showDeath` 不调 `endingOf`（`scenes.js:6489-6499`） |
| 寿终 + 无 `tribulation` + 无徒弟/无 heir | **大限页，无结局 key** | 否 | 否 | 同上；S-06 明确保留 |
| 旧档 `tribSeen` 缺失、`tribulation.ok` 仍真 | 重开渡劫台会再显示一次结局页 | 否 | 否 | `scenes.js:4039` 只认 `l.flags.tribSeen` |

**额外旧档风险（不是崩溃）**：

- 旧档已死、`tribulation.ok` 真：死亡页不会显示 12 类中的任何 title/判词（`showDeath` 不调 `endingOf`），但 `relicOf` 会在写遗泽时补算一个 key（`life.js:6024-6026`）；下一世第一问会读到“上一世以「X」收场”（`scenes.js:4077-4078`）。**同一份旧档，死亡页无结局、遗泽有结局。**
- 旧档 `codex.cats.endings` 只有旧 7 个 id：图鉴新增 5 项显示未解锁；`migrateCodex` 只补 `v/cats/seeds`，不补 id（`save-keys.js:70-77`），不会崩。
- 旧档 `ledgerLost` 数字型全部算 `lapsed`：这是 `life.js:4342` 的兼容分支，会把“当年散掉的账”重算成“拖过期”，从而推进「账」。见 D12。

---

## 4. 判词 / 演出缺口（逐类）

### 4.1 判词条数

| 项 | 设计 | 代码 | 差额 |
|---|---|---|---|
| 每类判词套数 | S-04 每类 3 条样例（`endings-2.md:79-242`）；S-06 §3 每类 3 条（`endings-2-final.md:117-179`） | 每类只有 1 套 4 行（`life.js:7187-7330`） | **每类少 2 套；S-06 36 条判词接入 0 条** |
| `verdict` 字段 | S-06 §5.1 返回 `{key,title,lines,verdict}`（`endings-2-final.md:216-222`） | `endingOf` 只返回 `{key,title,lines}`（`life.js:7148-7161`） | **缺 `verdict`** |
| `lines` 行数 | 4 行（`endings-2.md:282`；S-06 `:222`） | 4 行 + `pathEpitaph` 1–2 行 + 重试 1 行 + 碑清账 1 行 = **5–7 行** | 探针 5：`stele` 7 行、`nameless` 6 行 |
| 单条字数 | ≤40 字（`endings-2.md:297`） | 实测最长 34 字（探针额外统计） | 达标 |

**探针 5 原文**：

```
stele + 重试 + 清账 + 路线/出身 => 7 行
  1. 雷散了。
  2. 山上的碑多了一块，最上面那一行刻得很深。
  3. 后来有人来拓字，拓下来才发现：那一行底下，还压着六个名字。
  4. 你是第七个。你没有白上来——碑比去年高了一寸。
  5. 你清掉的账，比刻上去的名字多。
  6. 你在剑冢最里面停过一步，没有拔那柄剑。停那一步，也算一种剑。
  7. 这一世没过够。可也不算白过。
```

### 4.2 逐类缺口表

“判词”列：代码现有行数 / S-06 应接入 3 条判词。  
“CG”列：`cgBanner` 实际 keys；`CG_ALT` 见 `scenes.js:4051`。  
“结局前节点”列：现有 mainline 节点（`life.js`）+ 文档要求（`main-quest-2.md`）。

| key | 代码判词 | S-06 判词 | CG | 结局前节点 | 修改对象（文件 + 段落） |
|---|---|---|---|---|---|
| `stele` 碑 | 4 行 + path 1–2 + 重试/清账 0–2 → 5–7 | 0/3 | `end_stele`（`scenes.js:4052`） | `s13_truth`(52) → `s14_night`(56) → `s15_after`(58) → `s16_names`(63) → `s18_last`(75) | 判词：`src/life.js:7310-7319`；S-06 §3.1 `endings-2-final.md:121-124` |
| `return` 还 | 4 行 + path → 5–6 | 0/3 | `end_return` | `s13` 第四项（需 `stele`+`book`+`cave`，`life.js:6607`）；**无还专属收尾节点** | 判词：`src/life.js:7255-7266`；副作用：同段补清账；S-06 §3.2 `:126-129` |
| `push` 推 | 4 行 + path → 5–6 | 0/3 | `end_push` | `s13` 第三项（需 `met.zhao`，`life.js:6605`）；**无赵阈上台后的收尾节点** | 判词：`src/life.js:7267-7278`；S-06 §3.3 `:131-134` |
| `back` 回 | 4 行 + path → 5–6 | 0/3 | `end_back` | `s13` 第二项 + `s15_after`「下山走一趟」(`life.js:6645`) | 判词：`src/life.js:7279-7290`；S-06 §3.4 `:136-139` |
| `nameless` 无名 | 4 行 + path → 5–6 | 0/3 | `end_nameless` | `s09`/`s10` 纸与名册（`life.js:6550-6562`）；52 岁前登台 | 判词：`src/life.js:7321-7330`；S-06 §3.5 `:141-144` |
| `thunder` 雷 | 4 行 + path → 5–6 | 0/3 | **无**：失败页没有 `cgBanner`（`scenes.js:3999-4014`）；`end_thunder` 只作 `demon` 兜底 | 渡劫失败 + 重试（`scenes.js:3983-3998`） | 失败页加 `cgBanner('end_thunder')`：`src/scenes.js:3999-4014`；判词：`src/life.js:7202-7214`；S-06 §3.6 `:146-149` |
| `out` 出 | 4 行 + path → 5–6 | 0/3 | **无**：`showDeparture` 不调 `cgBanner`（`scenes.js:6303-6319`）；`end_out` 在画廊登记但从未使用（`scenes.js:1346`） | `GATE_CARD`（`life.js:7364-7387`） | 加 `cgBanner('end_out')`：`src/scenes.js:6309-6319`；S-06 §3.7 `:151-154` |
| `bound` 账 | 4 行 + path → 5–6 | 0/3 | `CG_ALT.bound → end_stele`（`scenes.js:4051`） | 仅账本（`ledgerTick` / 面板）；**无“上台前点账”节点** | 判词：`src/life.js:7291-7309`；S-06 §3.8 `:156-159` |
| `well` 井 | 4 行 + path → 5–6 | 0/3 | `CG_ALT.well → end_return` | `s17_well`(69)「守下去」(`life.js:6678`) + `q2_71`(71)「守下去」(`:7110`)；两者重复，见 D4 | 节点：`src/life.js:6666-6680`、`:7105-7113`；判词：`src/life.js:7217-7228`；S-06 §3.9 `:161-164` |
| `lamp` 灯 | 4 行 + path → 5–6 | 0/3 | `CG_ALT.lamp → end_stele` | `q2_73`(74)「送到孤峰下」(`life.js:7133`) + `s18_last`(75) 第四项(`:6706`)；苦修 70 岁不可达，见 D6 | 节点：`src/life.js:7127-7135`、`:6696-6709`；判词：`src/life.js:7229-7240`；S-06 §3.10 `:166-169` |
| `demon` 魔 | 4 行 + path → 5–6 | 0/3 | `CG_ALT.demon → end_thunder` | `q2_26`(53)（`life.js:6896`）+ `DARK_CARDS`（`data_dark.js:135-137`）；`q2_26` 晚于默认 T2，见 D7 | 节点：`src/life.js:6896-6917`；判词：`src/life.js:7242-7253`；S-06 §3.11 `:171-174` |
| `heir` 传 | 4 行，无 path/追加 | 0/3 | `death`（`scenes.js:6502`） | `s19_heir`(73)「写下来」(`life.js:6690`) + `q2_72`(73)「写下来」(`:7122`)；两者重复，见 D5 | 节点：`src/life.js:6683-6693`、`:7116-7124`；判词：`src/life.js:7334-7347`；S-06 §3.12 `:176-179` |

**Asset 说明**：本 clone **没有 `public/` / `assets/` 目录**（`git ls-files | grep -c '^assets/'` = 0），所以 `cgBanner` 的 `<img onerror="this.remove()">`（`scenes.js:5740-5745`）会让所有结局图静默消失。本报告只能审“有没有引用”，不能核验图片是否存在；K-07 报告 `REPORT_K-07.md:10` 的“无空图”在本快照无法复核。

---

## 5. 三问审计

### 5.1 触发位置与次数

| 结局路径 | 三问是否触发 | 次数 | 证据 |
|---|---|---|---|
| 碑 / 还 / 推 / 回 / 无名 / 账 / 魔 | 是（引雷前） | 1 次（重试则 2 次） | `scenes.js:4069-4086`（step<3）；`scenes.js:4218-4222` 引雷；重试 `4203-4206` 清空 |
| 雷 | 是（引雷前） | 1 次（重试则 2 次） | 同上；失败页 `3999-4014` |
| 井 / 灯 | 是（元婴劫时） | 1 次 | 旗标在 69/74-75 岁，三问在 52 岁；没有第二次 |
| 出 | 是（元婴劫时） | 1 次 | `gateInner` 只查境界/道行/心事（`life.js:7357-7362`），不查三问；离山时不再问 |
| 传 | **否** | 0 次 | `showDeath` 的 heir 分支在 `scenes.js:6497-6498`，不经渡劫面板 |

### 5.2 漏问 / 重复问

**没有“漏问”的登台路径**：`panelTribulation` 在 `TRIB.step < 3` 时只渲染问题（`scenes.js:4069-4085`），「引雷」按钮只在 step=3 后出现（`scenes.js:4109`）。想跳过三问直接引雷，没有 UI 入口。

**重复问 1：重试整组重问（设计如此，但会重复记账）**

- `TRIB.step = 0; TRIB.bonus = 0; TRIB.answers = []`（`scenes.js:4204-4206`）。
- 每次作答 `life.log(state,'deed',...)`（`scenes.js:4174`），所以重试一世会在命簿里留下 6 条“渡劫台上，你被问……”；结局追加句也写“这道雷，你站了两次才站住”（`life.js:7151-7153`）。**是否算“重复问”由 lead 定；当前是明确的双问双记。**

**重复问 2：刷新页面从第一问重来**

- `TRIB` 是模块内存常量（`scenes.js:3952`），不落盘；每次作答后 `save()`（`scenes.js:4175`）只存 `life`，不存 `TRIB.step`。
- 玩家答到第三问、刷新页面，`TRIB.step` 回 0，会重新问三问；若第三问选「修」，会再 `spend` 1 年（`life.js:1129`），**重复扣寿元**。
- S-06 §5.3 已知此坑（`endings-2-final.md:261-262`）；当前代码没有 `l.flags.tribAnswers` 或 step 落盘。

**重复问 3：`q2_67_tribprep` 是“第四次三问”，且不产生任何加成**

- 卡片 56 岁「先答一遍」，正文“让你在雷来之前先答一遍”（`life.js:7061-7069`）。
- 它的三个选项只给 `gainMerit` + flag（`:7066-7068`），**不改 `tribBoost`**；探针 6：

```
q2_67「答真话」           => tribBoost 0 → 0（不走三问，也不加加成）
```

- `main-quest-2.md:119` 把 `q2_29`（实卡 `q2_67`）写成“`tribBoost`；三问”，与代码不符。且 `at:56` 晚于常见登台 52 岁，会出现“雷来之前先答一遍”在雷后。
- 修改对象：`src/life.js:7061-7069` 与 `docs/lore/main-quest-2.md:119`。**待 lead 定**是删卡、改成真预答（加 `tribBoost`），还是改成渡劫后的复盘。

**三问与 12 类判定无关**：`endingOfBase` 不读 `TRIB.answers`，只读 `resolve/flag/ledger/karma/dark`（`life.js:7183-7331`）。S-06 §5.3 也明确“12 类条件一条都不依赖三问”。所以“三问倾向表”（`endings-2.md:257-270`）当前只是文案倾向，不是判定。

### 5.3 三问落盘情况

- 结构化答案只在 `TRIB.answers`（`scenes.js:4172`），刷新即失；能落盘的只有命簿的 `deed` 文本（`scenes.js:4174`）。
- 因此任何“按三问选结局分支”的设计都无法从存档复核；S-06 已把这条列为“待 lead 定”（`endings-2-final.md:344`）。

---

## 6. 判定顺序与设计文档的逐条对照

S-04 顺序（`endings-2.md:35-48`）与 S-06 顺序（`endings-2-final.md:57-72`）一致；代码顺序（`life.js:7187-7330`）逐行一致：

```
departed → !ok → well → lamp → demon → cut → swap → flee → dirty(up) → up → else
```

探针 2 冲突用例全部按设计短路：

```
demon vs bound            => demon
well vs lamp              => well
well vs flee(回)          => well
lamp vs bound             => lamp
out vs 全部旗标           => out
```

**唯一要 lead 拍板的顺序问题**：`well` 在 `lamp` 前，导致“守井后又接灯”只能拿井（D2）。这是 S-06 明文顺序，不是实现偏差。

---

## 7. 命名一致性 / 文档漂移

| 项 | 现状 | 证据 | 影响 |
|---|---|---|---|
| `src/data_endings.js` | **不存在** | `ls src/data_endings.js` → No such file | 结局数据在 `life.js:7183-7331` + `codex.js:42-55`；任务卡里的路径要改 |
| 12 类 key/名 | 代码 12 个 key 与 `codex.js` 12 项一一对应 | `codex.js:42-55`；探针 1 | 一致 |
| `endings-2.md` 的现状描述 | 仍写“现状 7 个 key / 图鉴 7 项” | `endings-2.md:5,47` | 文档旧；S-04 是设计稿，不改也可，但会误导 |
| `endings-2.md` 的代码行号 | 大量引用旧行号（L6466-6573、L4274-4283、L6344、L6596-6605、L6061、L6473-6476 等） | `endings-2.md:47,58,91,151,155,156,164,180` | 当前 `life.js` 对应位置已整体后移；按文档行号找不到代码 |
| `endings-3.md` 的现状描述 | 仍写“`endingOfBase` 只有旧七类 / `codex.ENDINGS` 七项” | `endings-3.md:7,290` | 与 `432bc85` 不符（实际 12 类）；该稿自称“仅设计”，可作为对照，但不应被当作现状 |
| `main-quest-2.md` 的 q2 编号 | 文档 `q2_33/q2_34/q2_35/q2_29/q2_30`；代码 `q2_71/q2_72/q2_73/q2_67/q2_68` | `main-quest-2.md:119-128` vs `life.js:7061,7105,7116,7127` | 按文档 id 搜不到实卡；S-16 `endings-3.md:68` 已改用 `q2_72` |
| `s17_well` 选项数 | 文档 3 项（下井/封井/走开）；代码 4 项（多「守下去」） | `main-quest-2.md:125` vs `life.js:6670-6680` | 文档没写井旗标来源 |
| `s18_last` 选项数 | 文档 3 项（刻/留/不留）；代码 4 项（多「把最后一盏灯留给守台老人」） | `main-quest-2.md:129` vs `life.js:6700-6708` | 文档没写灯旗标来源 |
| `s19_heir` | 文档没有这一幕；只有 `q2_34` | `main-quest-2.md:127` vs `life.js:6683-6693` | 代码新增节点未回写文档 |
| `main-quest-2.md` 结局分流 | 写 `flee → 回`、`cut → 还` 等按 resolve 分流 | `main-quest-2.md:174-178` | 与代码（well/lamp 先于 resolve）冲突；S-06 顺序才是代码口径 |
| `main-quest-2.md` 大限 | “大限（没上台）→ 传（有 heir）或大限页（无 key，S-04 待定）” | `main-quest-2.md:181` | 与代码一致；但没写 `Q3 折寿` 误判 |

---

## 8. 待 lead 定（按优先级）

1. **定局点 T2 → T3**（S-06 `endings-2-final.md:339` 第 1 条）。若不改，井/灯只能接受“不可达”，且所有结局页/图鉴/遗泽三处可能不一致。**这是本卡最严重的结构问题。**
2. **井/灯是否允许“井后接灯”**（D2）：当前顺序吃掉灯；S-06 顺序与内容入口冲突。
3. **「传」的 `!tribulation` 是否需要新字段 `tribStarted`**（D3）：不加字段就无法区分“没上台”和“答完三问没引雷”。
4. **旧档进「账」/「魔」**（D12）：接受重判，还是给 `bound` 加账本版本门槛。
5. **「魔」的 `karma>=6`**：S-06 `endings-2-final.md:342` 说 A-07 均值 1.8–2.5，6 是“走到底”；A-15 的 1000 世业力均值 8.05（`REPORT_A-15.md:293`），6 在当前经济里不是稀有位。另：代码没有 S-06 `endings-2-final.md:251` 说的“上限 9”（`life.js:653,658` 无 clamp）。
6. **「出」的 `GATE_DAO=900`**：逻辑可达，数值待 A-16 复跑；S-06 `:195` 判否。
7. **`q2_67`（先答一遍）**：删、改成真预答加 `tribBoost`、还是改成渡劫后复盘（§5.2 重复问 3）。
8. **文档回写**：`main-quest-2.md` 的 q2 编号、s17/s18 第四项、s19、结局分流；`endings-2.md` 的行号；`endings-3.md` 的“现状 7 类”。

---

## 9. 附录：探针原始输出

命令：`node deliver/A-19/probe-a19.mjs`  
文件：`deliver/A-19/probe-a19.out`

```
===== 1. 12 类最小构造（ok=true 除雷） =====
stele 干净 up                => stele     碑  lines=5
return cut                 => return    还  lines=5
push swap                  => push      推  lines=5
back flee                 => back      回  lines=5
nameless blind               => nameless  无名  lines=5
nameless 无 resolve         => nameless  无名  lines=5
out departed               => out       出  lines=5
bound up + due2            => bound     账  lines=5
well + cut                 => well      井  lines=5
lamp + up                  => lamp      灯  lines=5
demon up karma6 dark       => demon     魔  lines=5
thunder !ok                => thunder   雷  lines=5
heir 旗标 + 寿终               => heir 传 lines=4
heir 徒弟活着 + 寿终             => heir 传 lines=4

===== 3. 定局时刻：同一世在 52/69/75 岁的 key =====
52 岁（无旗标）           => stele
69 岁（s17 守下去）       => well
75 岁（s18 接灯）         => well  ← well 压过 lamp

===== 4. 旧档 / 缺字段 =====
极简旧档（无 resolve）    => nameless / lines=5
无 story 字段             => nameless
坏 ledger / craft         => stele
旧 ledgerLost 数字 1 笔   => mood={"done":0,"refused":0,"lapsed":1,"up":0,"down":0.01,"delta":-0.01} / key=bound
旧档 2 笔已到期           => bound
旧档 karma6 + 邪门 track  => demon
旧档寿终 + heir 旗标      => dead=true / heir
旧档寿终 无徒弟无 heir    => null（落回大限页，不在 12 类）
旧档寿终 + 渡过劫         => showDeath 不调 endingOf；endingOf 单算=stele

===== 5. 判词条数（design 4 行，代码 5–7 行） =====
stele + 重试 + 清账 + 路线/出身 => 7 行
nameless + 路线/出身      => 6 行

===== 6. 三问 =====
空账本 questions 条数     => 3（你怕死吗？ / 你悔过吗？ / 你还修吗？）
Q3「修」代价              => years=1
答完 Q3 后                => year=80 span=80 dead=true tribulation=false
showDeath 判定            => heir（传）  ← 还没引雷
q2_67「答真话」           => tribBoost 0 → 0（不走三问，也不加加成）

===== 7. 提前登台（45 岁）→ 52 岁才走 s13 =====
45 岁（未走 s13）        => nameless  ← codex 记这个
52 岁（s13 选上去）      => stele  ← 死亡时 relicOf 记这个
结论：同一世 codex=无名、遗泽=碑、结局页=无名，三处不一致。
```

（完整输出含 §2 顺序冲突与 §5 逐行判词，见 `deliver/A-19/probe-a19.out`。）

---

## 10. 本轮交付物

| 路径 | 说明 |
|---|---|
| `docs/handoff/REPORT_A-19.md` | 本报告 |
| `deliver/A-19/probe-a19.mjs` | 可复现探针（只读 `src/life.js`，不改源码） |
| `deliver/A-19/probe-a19.out` | 探针原始输出 |
| `deliver/A-19/README.txt` | 交付清单 / SHA / 复现命令 |

**未改动**：`src/**`、`docs/lore/**`、任何数据文件、任何判词。
