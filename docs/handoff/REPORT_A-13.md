# REPORT_A-13 · 12 类结局可达性（S-06 定稿对照）

> 2026-12-15 · 质量审计（A 轨）· 任务 A-13 · 基线 `acc01e5`（`origin/main`）· Node v22.23.4
> 只写本报告与 `out/A-13/`；**未改 `src/`、未改现有 `scripts/`、未跑构建/发布、未碰剑狱线**。
> 脚本：`out/A-13/enum-endings.mjs`（枚举）、`out/A-13/sim.mjs`（300 世 × 8 档）、`out/A-13/probe-s13.mjs`（定点复现）。
> 原始输出：`out/A-13/enum.out.txt`、`sim.out.txt`、`sim.fixs13.txt`、`probe-s13.out.txt`、`static.out.txt`、`SELFTEST.txt`。
> **S-06 未合入 `main`**：定稿文件在 `origin/deliver/S-06:docs/lore/endings-2-final.md`，下文所有「S-06 L###」都指该分支文件行号；凡引用它处一律标「按 deliver/S-06 复核」。

---

## 给 lead 的三行话

- 交了：12 类判定表（条件/年龄/境界/账本/三问/变量）+ 23,040 组全量枚举（17/17 用例通过）+ 300 世 × 8 档模拟 + 死路清单 + 每类最小构造路径。
- 最要命：**`s13_truth`（52 岁，`resolve` 的唯一来源）被 `namesGone` 整张丢掉**——它的第三个选项文案里写着「赵阈」，而赵阈 33 岁就离场（`src/life.js:6486` + `:6384` + `:511-516`）。300 世里 `resolve` 为 `null` 的是 **300/300**，于是碑/还/推/回/账/魔六类全部落进「无名」。
- 一句话结论：**12 类里 3 类现状可达（无名/雷/出），9 类死路**；其中「传」只差 K-07 一个分支（数据侧 145/300 可造），「井/灯」差 K-08 接线（旗标 0 个写入点），其余 6 类被上面的 s13 短路。

---

## 0. 结论（按 P0 / P1 / P2）

| 级别 | # | 结论 | 证据 |
|---|---|---|---|
| P0 | 1 | `s13_truth` 在 52 岁被 `namesGone` 判为「点名已离场的人」并 `seen=1` 跳过 → `resolve` 永远缺失 | `src/life.js:6486`、`:552-565`、`:6384`、`:511-516`；`probe-s13.out.txt` 第 3 段；sim `resolve null 300/300` |
| P0 | 2 | 新 5 个 key（`bound/well/lamp/demon/heir`）在 `endingOf` 里没有分支；`showDeath` 也不调 `endingOf` | `src/life.js:6527-6618` 只有 7 个 `key:`；`src/scenes.js:6058-6070` 0 次调用；`enum` 最小构造：bound/demon→stele、well/lamp→nameless、heir→thunder |
| P0 | 3 | `well_guard` / `lamp_keeper` / `heir` 三个旗标**没有任何写入点**；`s17_well`/`s18_last` 写的是另一套旗标 | `static.out.txt` §1/§7；`src/life.js:6442-6468` 写 `well_down/well_seal/well_walk`、`last_name/last_give/last_none` |
| P1 | 1 | `push` 依赖 `met.zhao`，但 `s06_zhao`（28 岁）同样被 `namesGone` 丢掉 → 即便修好 s13，`push` 仍 0/300 | `probe-s13.out.txt` 第 5 段；`sim.fixs13.txt` swap 档 `push 0(0.0%)` |
| P1 | 2 | S-06 §4 L195 说「出」现不可达（0%），实测**强策略 19.0%**（57/300，最高道行 913、化神 59/300） | `sim.out.txt` guide 档；`src/life.js:6625-6632` |
| P1 | 3 | 现码在渡劫成功时记图鉴 → 一世可记 ≥2 个结局 | `src/scenes.js:3804/3815/3827/6062`；sim guide 档「一世记 ≥2 个 key = 89/300」 |
| P1 | 4 | 三问答案不落盘 + 业力无上限钳：刷新可重答并累加业力，可把「魔」的 `karma>=6` 刷出来 | `src/scenes.js:3536`、`:3749-3751`；`src/life.js:630`、`:6385`、`:6436`；sim 业力最大 10（S-06 §5.2 写 0–9） |
| P2 | 1 | `codex` 说明写「据说有六种」，名录实为 7 条（12 类落地后应为 12） | `src/codex.js:80` vs `:42-60` |
| P2 | 2 | 优先级把「井/灯」排在「还/碑/账/魔」之前：先选过封井/接灯的人，拿不到原来的收场 | S-06 L63-L65；`enum` 短路矩阵 `well>return 320`、`lamp>bound 96` 组 |
| P2 | 3 | `bound` 的 `dirty` 把「还没回响的链账」也算进去，账多的人更容易落「账」；实测 27.0%，低于 S-06 §7-5 的 35% 阈值，暂不必收紧到 `>=3` | `src/life.js:4314-4324`；`sim.fixs13.txt` guide `bound 81(27.0%)` |
| P2 | 4 | `return` 修复后仅 1.3%（4/300），刚过 Q4 的 1% 线；构造路径本身 100% 可落 | `sim.fixs13.txt` cut 档；`enum` 用例 6 |

**12 类现状（`acc01e5` + 现有数据，不做任何代码改动）：**

| 可达 | key | 说明 |
|---|---|---|
| 是 | `nameless` | 47.7%（143/300，guide），拐杖类 |
| 是 | `thunder` | 6.3%（19/300，guide 最终态）；图鉴里会记 56/300（首败即记） |
| 是 | `out` | 19.0%（57/300，guide）；强策略下门真的会开 |
| 死 | `stele/return/push/back/bound/demon` | 全部依赖 `resolve`；`resolve null 300/300`（P0-1） |
| 死 | `well/lamp` | 旗标 0 写入点（P0-3） |
| 死 | `heir` | 条件可满足（sect 档 145/300 有活徒弟），但 `endingOf` 无分支、`showDeath` 不判（P0-2） |

> 口径说明：这里的「可达」= 300 世里 ≥1 例最终落进该类；「死」= 300 世 0 例且能从源码找到结构性原因。

---

## 1. 12 类判定表

A = 渡劫/境界；B = 收束（年龄/境界）；C = 因果/账/旗标。S-06 §2（L94-L107）三条都成立才落这一类。
「账本」「三问」两列只写**是否参与判定**；不参与的写「不改 key」，并给源码证据。

| key | A 渡劫/境界 | B 收束（年龄/境界） | C 因果/账/旗标 | 账本 | 三问 | 现状（acc01e5） |
|---|---|---|---|---|---|---|
| `stele` 碑 | `trib.ok` | 生命结束 T3 | `resolve==='up'` 且 `!dirty` | 参与（`dirty` 决定碑/账） | 不改 key | **0%**：`resolve` 缺失 → `nameless`（`src/life.js:6596-6618`） |
| `return` 还 | `trib.ok` | T3 | `resolve==='cut'` | 不参与 | 不改 key | **0%**：同一短路（`:6560-6571` 分支在，入口没了） |
| `push` 推 | `trib.ok` | T3 | `resolve==='swap'`（选项 `cond: met.zhao`） | 不参与 | 不改 key | **0%**：s13 短路 + s06 也短路（`:6572-6583`、`:6384`） |
| `back` 回 | `trib.ok` | T3 | `resolve==='flee'` | 不参与 | 不改 key | **0%**：同一短路（`:6584-6595`） |
| `nameless` 无名 | `trib.ok` | T3 | `resolve` 缺失/`'blind'` | 不参与 | 不改 key | **47.7%**（兜底，`:6608-6617`） |
| `thunder` 雷 | `!trib.ok` | 重试用尽或 `yearsLeft<20` | — | 不参与 | 只经渡劫率间接 | **6.3%**（`:6546-6558`；重试逻辑 `src/scenes.js:3767-3790`） |
| `out` 出 | `realmIndex>=4` + `dao>=900` + `mind.length===0` | 离山 T1 | `departed` | 不参与 | 不参与 | **19.0%**（`:6627-6632`、`:6641-6650`） |
| `bound` 账 | `trib.ok` | T3 | `resolve==='up'` 且 `dirty` | **参与**：`refused>=1 / lapsed>=1 / due>=2` | 不改 key | **0%**：无分支；最小构造落 `stele`（`:6596` 只有一刀切） |
| `well` 井 | `trib.ok` | `year>=70` 或 元婴 | `flag well_guard` | 不参与 | 不改 key | **0%**：旗标无人写（`static §1`） |
| `lamp` 灯 | `trib.ok` | `year>=70` 或 元婴 | `flag lamp_keeper` | 不参与 | 不改 key | **0%**：同上 |
| `demon` 魔 | `trib.ok` | T3 | `resolve==='up'` + `karma>=6` + `darkTrack` | 不参与 | **间接**：三问可 ±业力 | **0%**：无分支；暗门与业力都能造（sim dark 203/300、业力最大 10） |
| `heir` 传 | `!tribulation` | `year>=70` / 元婴 / T3 | `disciple.alive` 或 `flag heir` | 不参与 | 不改 key | **0%**：无分支、`showDeath` 不判；数据侧 145/300（sect 档） |

### 1.1 变量表（S-06 §5.2，L225-L258；逐项在 src 复核）

| 变量 | 读法 | src 位置 | 本报告用途 |
|---|---|---|---|
| `tribulation.ok` / `retried` | 登台、成没成 | `src/scenes.js:3802/3814` | 10 类的总闸 |
| `flags.tribRetryUsed` | 重试用掉 | `src/scenes.js:3777` | 雷的 B 条件 |
| `yearsLeft` | 余寿 | `src/life.js:463` | 雷的 B 条件 |
| `year` / `span` | 年龄 / 寿元 | `src/life.js:150-200` | 70 岁臂、`isDead`（`:500`） |
| `realm` / `realmIndex` | 破境层级 | `src/life.js:7069` | 元婴臂、出的化神臂 |
| `daoOf` | 道行 | `src/life.js:929` | 出的 `>=900` |
| `flagOf` / `setFlag` | 旗标 | `src/life.js:6180` | 井/灯/传 |
| `story.flags.resolve` | `up/cut/swap/flee` | `src/life.js:6379-6388` | 六类的分叉 |
| `ledger` + `ledgerMood` | 到期笔数/推掉/过期 | `src/life.js:4314-4324` | `dirty`（`bound` vs `stele`） |
| `karma` | 业力 | `src/life.js:150-200`、`:630` | 魔的 `>=6` |
| `craft.paths.*.track` | 邪门 | `src/craft.js:119` | 魔 |
| `disciple.alive` | 徒弟活着 | `src/life.js:7622` | 传 |
| `mind` | 心事清空 | `src/life.js:230` | 出的硬条件 |

---

## 2. 枚举覆盖（`out/A-13/enum-endings.mjs`）

命令与退出码见 §7。枚举把 S-06 §1.3（L57-L72）的定局顺序照抄成参考实现，对 9 个判定维度做全量笛卡尔积：
`departed × trib(null/fail/ok) × well × lamp × resolve(6 值) × karma(0/5/6/9) × dark × dirty(5 态) × disciple × heirFlag`
= **23,040 组**。

### 2.1 S-06 §5.5 的 17 条用例：17/17 PASS

```
用例 1-12（12 类）与 C1-C5（冲突）全部 PASS；表见 out/A-13/enum.out.txt 第 1 段。
```

参考实现与 S-06 原文逐条一致，说明**判定表本身是自洽的**；问题全部在「入口/旗标/代码分支」，不在条件写法。

### 2.2 每类的「自称条件」命中数 vs 实际定局数（23,040 组）

| key | 条件命中 | 实际定局 | 被更高优先级压掉 |
|---|---:|---:|---:|
| `out` | 11,520 | 11,520 | 0 |
| `heir` | 5,760 | 2,880 | 2,880 |
| `thunder` | 7,680 | 3,840 | 3,840 |
| `well` | 3,840 | 1,920 | 1,920 |
| `lamp` | 3,840 | 960 | 2,880 |
| `demon` | 320 | 40 | 280 |
| `return` | 1,280 | 160 | 1,120 |
| `push` | 1,280 | 160 | 1,120 |
| `back` | 1,280 | 160 | 1,120 |
| `bound` | 768 | 72 | 696 |
| `stele` | 512 | 48 | 464 |
| `nameless` | 2,560 | 320 | 2,240 |

无 key（大限页兜底）960 组；**同时命中 ≥2 类 13,480 组（58.5%）**——优先级不是边角料，它决定了一半以上的逻辑状态。注意这是「条件同时为真」的均匀枚举，**不是实际玩家分布**；实际分布见 §3。

### 2.3 谁压谁（S-06 L57-L72 的短路面，只列 >0）

`out > thunder 3840` · `out > heir 2880` · `out > lamp 1920` · `out > well 1920` · `out > nameless 1280` ·
`well > lamp 960` · `well > nameless 640` · `out > return/push/back 各 640` · `out > bound 384` ·
`lamp > nameless 320` · `well > return/push/back 各 320` · `out > stele 256` · `well > bound 192` ·
`lamp > return/push/back 各 160` · `out > demon 160` · `well > stele 128` · `lamp > bound 96` · `well > demon 80` ·
`lamp > stele 64` · `lamp > demon 40` · `demon > bound 24` · `demon > stele 16`。

判读：
1. **`out` 是绝对优先**：门一开，哪怕已经渡过劫、立了传，也只算「出」。
2. **「井」压「灯」**：两个旗标同时为真时，`well` 拿走（S-06 的 C1 只测了 well vs cut，没测 well vs lamp）。
3. **「井/灯」压过「还/推/回/碑/账/魔」**：`q2_33`(71)/`q2_35`(74) 在 s13(52) 之后，玩家先答过 up/cut/swap/flee，再选择守井/接灯，最终收场被改写——这是 S-06 的设计，但**UI 没有告诉玩家「这一选会覆盖你原来的收场」**（P2-2）。
4. `demon > bound` 只有 24 组（魔必须 `karma>=6 && dark`，与「账」重叠面很小）。

---

## 3. 300 世模拟（`out/A-13/sim.mjs`）

8 档玩家 × 300 世，固定 seed `20261215`；地点/渡劫/破境/主线/抽卡/心事/账本全部走 `src` 真实函数，只有「玩家的手」参数化。
- `guide`：广场→藏经阁→剑冢→后山→丹房 → 能破就破 → 够门槛就登台；主线点第一个（s13=「我上去」）。
- `cut` / `swap` / `flee`：同 guide，只在 s13 分别点「地脉能不能不填 / 换一个人上去 / 我不去」。
- `demon`：同 guide + 按 `craft.drawPathCard` 的真实入口去碰邪门师承（`d_dan/d_fu/d_zhen`）。
- `three`：只走三处（凑不齐 `need=4`，永不上台）。
- `sect`：走四处 + 破境到金丹 + 宗门面板领位子 + 收徒，但不上台。
- `casual`：随缘抽卡、不刻意走地点、只破一次境（A-01 casual 口径）。

### 3.1 现状（`node out/A-13/sim.mjs`）

| 档 | 碑 | 还 | 推 | 回 | 无名 | 雷 | 出 | 账 | 井 | 灯 | 魔 | 传 | 无key |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| guide | 0 | 0 | 0 | 0 | **143** | **19** | **57** | 0 | 0 | 0 | 0 | 0 | 81 |
| cut | 0 | 0 | 0 | 0 | 160 | 23 | 52 | 0 | 0 | 0 | 0 | 0 | 65 |
| swap | 0 | 0 | 0 | 0 | 149 | 18 | 50 | 0 | 0 | 0 | 0 | 0 | 83 |
| flee | 0 | 0 | 0 | 0 | 155 | 18 | 48 | 0 | 0 | 0 | 0 | 0 | 79 |
| demon | 0 | 0 | 0 | 0 | 151 | 13 | 64 | 0 | 0 | 0 | 0 | 0 | 72 |
| three | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | **300** |
| sect | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | **145** | 155 |
| casual | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | **300** |

同时在每一世记录的硬数字（guide 档）：
- `resolve` 分布：`null 300 / 300`（cut/swap/flee/demon 档同样 300/300）→ 六类 `resolve` 结局全灭。
- `dirty`：106/300；`departed`：57；`gateInner`：57；`well_guard/lamp_keeper/heir`：0/0/0。
- 境界分布（最大境界口径）：练气 81 / 筑基 96 / 金丹 49 / 元婴 15 / 化神 59；道行最大 **913**；终年均值 450.7。
- 业力：均值 1.15、最大 **9**；`demon` 档 dark 203/300、业力最大 **10**。
- 现在图鉴会记的 key（guide）：`nameless 200 · out 57 · thunder 56`；**一世记 ≥2 个 key 的 89 世**（P1-3）。

`three` 档 300/300 无 key，是 D-2「只走三处永远上不了台」的结局侧证据：这批玩家连大限页都没有结局标题。

### 3.2 模拟侧预览：只给 `s13_truth` 加 `goneOk`（`--fixs13=1`，不改 src）

| 档 | 碑 | 还 | 推 | 回 | 无名 | 雷 | 出 | 账 | 井 | 灯 | 魔 | 传 | 无key |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| guide | **44** | 0 | 0 | 0 | 30 | 12 | 61 | **81** | 0 | 0 | 0 | 0 | 72 |
| cut | 55 | **4** | 0 | 0 | 28 | 19 | 52 | 70 | 0 | 0 | 0 | 0 | 72 |
| swap | 56 | 0 | **0** | 0 | 27 | 14 | 56 | 82 | 0 | 0 | 0 | 0 | 65 |
| flee | 0 | 0 | 0 | **131** | 29 | 9 | 53 | 0 | 0 | 0 | 0 | 0 | 78 |
| demon | 56 | 0 | 0 | 0 | 25 | 13 | 55 | 64 | 0 | 0 | **5** | 0 | 82 |
| sect | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | **148** | 152 |

判读：
1. 修 s13 后，`stele/return/back/bound/demon` 五类立刻出现；`push` 仍 **0/300**（P1-1：`met.zhao` 的来路 s06 也被同一规则丢掉）。
2. `bound` 占 guide 的 **27.0%**（81/300），低于 S-06 §7-5 的 35% 阈值 → 不建议把 `due>=2` 收紧到 `>=3`。
3. `return` 只有 **4/300（1.3%）**：cut 选项要 `stele+book+cave` 三旗标；早期主线一旦被「>12 年」作废，就凑不齐。刚好过 Q4 的 1% 线。
4. `demon` **5/300（1.7%）**：dark 203/300 能拿到，卡在「同时 karma>=6」；与 S-06 §7-4「不到 1% 降到 5」的预案相比，1.7% 不必降。
5. 图鉴仍按旧码记（如 guide 档 `stele 177`），与定稿分布（碑 44 + 账 81）完全对不上——再次说明 P0-2/P1-3。

---

## 4. 死路清单（不可达 / 互斥 / 被优先级短路）

### 4.1 不可达（结构性）

| # | 类 | 类型 | 证据（原始输出/源码） |
|---|---|---|---|
| D1 | `stele/return/push/back/bound/demon` | **入口被丢弃** | `probe-s13.out.txt` §3：52 岁 nextBeat 依次给 s11→s12→null，`seen.s13_truth=1`、`resolve=undefined`；`namesGone(s13_truth)=true`，命中项是「换一个人上去。」的 `res`（含「赵阈」，`src/life.js:6384`）；赵阈 33 岁离场（`src/life.js:511-516` + `:6486`） |
| D2 | `well` | **旗标无来源** | `static.out.txt` §1：`well_guard = 0 处`；`q2_33 = 0 处`；`s17_well` 写 `well_down/well_seal/well_walk`（`src/life.js:6442-6454`） |
| D3 | `lamp` | **旗标无来源** | 同上：`lamp_keeper = 0 处`；`q2_35 = 0 处`；`s18_last` 写 `last_name/last_give/last_none`（`:6456-6468`） |
| D4 | `bound/demon/well/lamp/heir` | **代码无分支** | `static.out.txt` §4：`endingOfBase` 只有 7 个 `key:`；`showDeath` 里 `endingOf` 调用 0 次（§5）；最小构造：bound/demon→`stele`，well/lamp→`nameless`，heir→`thunder` |

### 4.2 互斥（设计内，已复核）

| 对 | 结论 | 证据 |
|---|---|---|
| `heir` × `well/lamp` | 互斥成立：heir 要求「没登台」，well/lamp 要求「登台过」 | S-06 L112；sect 档 148 传、0 井/灯 |
| `thunder` × `heir` | 失败过劫 → 雷，不会落传 | S-06 L62；sim guide 雷 12、传 0 |
| `stele` × `bound` | `dirty` 二选一 | `src/life.js:6519-6520` 只追加两行文案，不换 key |
| `well` × `lamp` | **井压灯**（同一世两个旗标都拿到时灯拿不到） | `enum` `well>lamp 960` |
| `demon` × `bound/stele` | 魔压账/碑 | `enum` `demon>bound 24`；S-06 L65/L77 |

### 4.3 被优先级短路（不是 bug，但要知道）

- **`out` 压一切**：57–64 世开了门，其中一部分已经渡过劫；定稿里只算「出」（S-06 L58）。
- **井/灯压过 s13 的分叉**：玩家 52 岁答了「我上去/地脉/换人/不去」，71/74 岁再选守井/接灯，最终收场被覆盖；`enum` 里 `well>return 320`、`lamp>return 160` 组。
- **「无名」是最大吸收器**：现状 143/300；修 s13 后降到 30/300，剩下的都是「52 岁前就登台」的世（S-06 L100 写明这是兜底）。

---

## 5. 每类最小构造路径

12 条都能在 Node 里用 `src` 真实入口复现（`out/A-13/enum-endings.mjs` 的 WITNESS 表）；「现状列」= 今天 `endingOf` 的返回。

| key | 最小构造（入口 → 旗标/条件） | 现状 | 证据 |
|---|---|---|---|
| `stele` | `s07_stele` 拓碑(`stele`) → `s11_book` 照批注(`book`) → `s12_cave` 问脸(`cave`) → `s13_truth`「我上去」(`resolve=up`) → 渡劫成 → 账干净 | ✅ 分支在，**入口被 s13 短路** | `src/life.js:6311/6359/6370/6381`；enum 用例 10 |
| `return` | 同上三旗标 → `s13`「地脉能不能不填」(`cut`) → 渡劫成 | ✅ 分支在，入口同上 | `:6386`；用例 6 |
| `push` | `s06_zhao` 问册子 → `bond(zhao)` 置 `met.zhao` → `s13`「换一个人上去」(`swap`) → 渡劫成 | ✅ 分支在；**s06 也被 namesGone 丢** | `:6300`、`:6384`；用例 7；probe §5 |
| `back` | `s13`「我不去」(`flee`) → 仍登台且成 | ✅ 分支在，入口同上 | `:6383`；用例 8 |
| `nameless` | 52 岁前登台（没走过 s13，`resolve` 缺失） | ✅ 可达 47.7% | `:6608`；用例 11 |
| `thunder` | 渡劫失败，且 `tribRetryUsed` 或 `yearsLeft<20` | ✅ 可达 6.3% | `:6546`；`src/scenes.js:3767`；用例 2 |
| `out` | 化神 + `dao>=900` + `mind` 清空 → `GATE_CARD`「走出去」→ `departed` | ✅ 可达 19.0% | `:6627-6650`；用例 1；sim guide 57/300 |
| `bound` | `s13`「我上去」+ 2 笔到期账（或推过/拖过期 1 笔） | ❌ 无分支 → 落 `stele` | `:6519` 只加文案；用例 9 |
| `well` | 渡劫成 + `flag well_guard`（S-02 `q2_33`，未接线） | ❌ 旗标无人写 → 落 `nameless` | `static §1`；用例 3 |
| `lamp` | 渡劫成 + `flag lamp_keeper`（S-02 `q2_35`，未接线） | ❌ 同上 | 用例 4 |
| `demon` | `s13`「我上去」+ 业力 ≥6 + `craft.paths.dan.track='dark'`（`d_dan` 或 `learnPath(...,'xie')`） | ❌ 无分支 → 落 `stele`；修 s13 后 1.7% | `src/craft.js:113-121`、`src/data_dark.js:137-170`；用例 5；sim demon 5/300 |
| `heir` | 金丹 → 宗门领位子（`sect.becomeElder`）→ 收徒（`setDisciple`）→ 不上台，自然大限 | ❌ 无分支；数据侧 145/300 | `src/sect.js:74-129`、`src/life.js:7622`；用例 12；sim sect 145/300 |

---

## 6. 三问审计（S-06 §5.3 复核）

结论：**12 类条件一条都不读三问答案**，S-06 L262-L263 成立；但三问有两个「间接/副作用」必须写进账：

1. **三问只进渡劫率**：`TRIB.bonus += o.d * 0.5`（`src/scenes.js:3747`），最终经 `tribChance` 钳 5–75%（`src/life.js:1228-1231`）。所以它只改变「雷」的概率，不改变碑/还/推/回/账/魔的分叉。
2. **三问会改业力**：`if (o.karma) life.karma(state, o.karma)`（`src/scenes.js:3749`）。问二「不悔」`karma:+1`（`src/life.js:1078`）、问一第三项 `karma:-1`（`:1060-1061`）。→ **魔的 `karma>=6` 可以被三问推**，这是唯一的判定关联。
3. **答案不落盘**：`const TRIB = { step: 0, bonus: 0, answers: [] }`（`src/scenes.js:3536`），`tribAnswers` 全仓 0 处（`static §6`）。刷新后 step 归零，但每次作答的 `karma` 已落账（`:3749` + 后续 `save()`）。
   - 复现路径：先有 1 点业力（任何 `evil` 日志都会 +1，`src/life.js:630`）→ 进渡劫台答问二「不悔」（+1）→ 刷新 → 再答 → 6 次后 `karma=6`。这会把「魔」的业力门槛变成可刷项；建议 K-07 顺手把三问答案/已答标记落盘（`l.flags.tribAnswers`，S-06 §5.3 的「待 lead 定」）。
4. **业力没有 9 的上限**：`life.js:630` 的 `log(kind==='evil')` 直接 `+=1`；`:6385/:6436` 也直接 `+=1`；`data_trial.js:630` 甚至钳到 20。S-06 §5.2 写「0–9」不成立；sim 实测最大 **10**（guide/demon/casual 档）。对 `>=6` 的判定不致命，但会让「隐藏结局」的稀有度失真（P1-4）。

---

## 7. 自检（可复跑）

```bash
cd <clone>
node --check out/A-13/enum-endings.mjs          # exit 0
node --check out/A-13/sim.mjs                   # exit 0
node --check out/A-13/probe-s13.mjs             # exit 0
node out/A-13/enum-endings.mjs                  # exit 0；写 out/A-13/enum.out.txt
node out/A-13/probe-s13.mjs                     # exit 0；写 out/A-13/probe-s13.out.txt
node out/A-13/sim.mjs                           # exit 0；8 档 × 300 世；写 out/A-13/sim.out.txt
node out/A-13/sim.mjs --fixs13=1                # exit 0；修 s13 预览；写 out/A-13/sim.fixs13.txt

# 复跑一致性
node out/A-13/enum-endings.mjs > /tmp/e2.txt && cmp out/A-13/enum.out.txt /tmp/e2.txt   # 逐字一致
node out/A-13/sim.mjs --runs=60 --profile=guide > /tmp/s1.txt
node out/A-13/sim.mjs --runs=60 --profile=guide > /tmp/s2.txt && cmp /tmp/s1.txt /tmp/s2.txt  # 逐字一致
```

`out/A-13/SELFTEST.txt` 是上面这一串的原始记录（含每步 exit code）。

模拟口径限制（不影响结论，但读数时要扣）：
- 不伪造未接线的卡（`q2_23/q2_26/q2_33/q2_34/q2_35`），井/灯/传的证据来自「旗标写入点」而不是模拟。
- 玩家策略是参数化的（固定点第一个选项 / 能破就破 / 心事齐了就交）；换成真人会降低上台率与化神率。
- 渡劫失败按 `src/scenes.js:3844-3846` 的「余寿两成、封 20–60 年」结算；重试按 `:3767-3790`。

---

## 8. S-06 未合入 `main` 的部分（统一标「按 deliver/S-06 复核」）

| 项 | `main` 现状 | `deliver/S-06` |
|---|---|---|
| 定稿文件 | 无 `docs/lore/endings-2-final.md` | 有（353 行） |
| 12 类 key | `endingOf` 7 类、`codex` 7 条 | 12 类（§0/§2） |
| 定局点 | 渡劫成功即算 key + 记图鉴（`src/scenes.js:3804/3815`） | 挪到 T3/T1，台面只预览（§1.4 L81-L84） |
| `heir` 显示 | `showDeath` 不调 `endingOf` | `showDeath` 增一次判定（§1.4 L84） |
| s14/s15/s16 | 只在 56/58/63 岁；`s15 when=!!tribulation`、`s16 when=ok` | 收束双条件（§6 L327-L329） |
| `q2_23/q2_26/q2_33/q2_34/q2_35` | 0 处 | 井/灯/传/魔的入口（§2/§4） |
| 判词 | 每类 4 行正文 | 每类 +3 条判词（§3），K-07 接 |
| codex 文案 | 「据说有六种」+ 7 条 | 应变 12 条（§1.4 L86 的待定项） |

---

## 9. 待 lead 定

1. **s13 的修法**（P0-1）：① 给 `s13_truth` 加 `goneOk: true`（一行，最小）；② 把 swap 选项 `res` 里的「赵阈」改成「那个人」（文案级）；③ 让 `namesGone` 只看 `cond` 通过的选项（机制级，影响面最大）。推荐 ①，并把 s06 一起加 `goneOk` 或改文案（否则 `push` 仍 0%）。
2. **「出」是留还是标隐藏**（P1-2）：实测强策略 19.0%，与 S-06 §4 L195 的「0%」不符。要么承认它是可玩目标，要么把 `GATE_DAO` 再抬 / 在 codex 标 `rare`。
3. **`demon` 的 `karma>=6`**：修 s13 后 1.7%（5/300），不建议降到 5；但先把业力钳回 9、并堵住三问刷新（P1-4）。
4. **`bound` 的 `due>=2`**：实测 27.0%，低于 35%，维持 `>=2`。
5. **井/灯的覆盖提示**（P2-2）：K-07/K-08 接 `q2_33/q2_35` 时，卡面必须写明「这会改掉你原来的收场」。
6. **`heir` 的图鉴记点**：S-06 §7-7 说在 `showDeath` 记；`out` 在 `showDeparture` 记（`src/scenes.js:6061-6062`）。两处要统一去重，避免 P1-3 的「一世两个 key」。
7. **codex 文案**：「据说有六种」→「据说有十二种」（或按未解锁数动态写），属于 P-15 的口径一致性，先报不改。

---

## 10. 复现清单（本报告每个数字的来源）

| 数字 | 来源文件 | 段落 |
|---|---|---|
| 17/17 用例、23,040 组、58.5% 歧义、短路矩阵 | `out/A-13/enum.out.txt` | 第 1–3 段 |
| `resolve null 300/300`、无 key 81、图鉴多记 89 | `out/A-13/sim.out.txt` | guide 段 |
| 修 s13 后 碑 44 / 账 81 / 回 131 / 魔 5 / 传 148 | `out/A-13/sim.fixs13.txt` | 各档段 |
| s13 被 namesGone 丢弃、s06 同样、5 个主线节点被丢 | `out/A-13/probe-s13.out.txt` | §2–§6 |
| 旗标 0 写入点、7 个 key、showDeath 不判、TRIB 不落盘 | `out/A-13/static.out.txt` | §1–§11 |
| 每步退出码与逐字复跑 | `out/A-13/SELFTEST.txt` | 全文 |
