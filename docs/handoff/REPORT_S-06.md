# REPORT_S-06 · 12 类结局定稿

> 2026-12-15 · S 轨 · 分支 `deliver/S-06` · 基线 `acc01e5`
> 只写 `docs/lore/endings-2-final.md` + 本报告；`src/` 一个字节没动。

## 给用户的三行话（请转给 lead）
- 交了：`docs/lore/endings-2-final.md` —— 12 类结局最终条件表（渡劫/境界 + 收束/年龄双条件 + 因果/账/旗标）、36 条判词（每类 3 条，最长 31 字）、触发路径与可达性、给 K-07 的 `endingOf` 变量表和 17 条测试、s14/s15/s16 的新门槛。
- 自检：`node /tmp/s06-check.mjs` 全绿（12 key 与 S-04 集合+顺序完全一致；12×3 判词齐、≤60 字；条件式 36 条 / 字段引用 46 处全部落在现有 state 与函数上；参考判定 12 类 + 5 个冲突用例全对）；`node scripts/validate-content.mjs` → ERROR 0 · WARN 2。
- 想请 lead 定：① 结局定局点是否从渡劫台挪到大限/离山（本稿唯一动现有行为的地方）；② `out` 的 `化神+dao900` 在 A-07 数值下 0% 可达，是调门还是标隐藏；③ `demon` 的 `karma>=6`（A-07 平均业力 1.8–2.5）是否降到 5。

## 1. 交付清单

| 文件 | 状态 | 行数 | 说明 |
|---|---|---|---|
| `docs/lore/endings-2-final.md` | 新建 | 353 | 12 类定稿：条件 / 判词 / 路径 / 变量表 / 门槛 / 待定 |
| `docs/handoff/REPORT_S-06.md` | 新建 | 本文件 | 报告 |

- 文档提交：`923831e`（`docs(S-06): 12 类结局定稿…`）；本报告是同一分支上的后一个提交，分支 HEAD 见 `git log -1 deliver/S-06`。
- 自检脚本 `/tmp/s06-check.mjs` 在仓库外，未提交（卡里只允许两个文件）。

## 2. 12 类条件表摘要

完整表在 `endings-2-final.md` §2；这里是压缩版。A = 渡劫/境界，B = 收束（年龄/境界），C = 因果/账/旗标。

| key | 名 | A | B | C | 定局时刻 |
|---|---|---|---|---|---|
| `stele` | 碑 | `tribulation.ok` | 生命结束 | `resolve='up'` 且账干净 | T3 |
| `return` | 还 | `tribulation.ok` | 生命结束 | `resolve='cut'`（需 stele+book+cave） | T3 |
| `push` | 推 | `tribulation.ok` | 生命结束 | `resolve='swap'`（需 `met.zhao`） | T3 |
| `back` | 回 | `tribulation.ok` | 生命结束 | `resolve='flee'` | T3 |
| `nameless` | 无名 | `tribulation.ok` | 生命结束 | `resolve` 缺失 / `blind` | T3 |
| `thunder` | 雷 | `tribulation && !ok` | 重试用尽或余寿 <20 | — | T2 雷落即定 |
| `out` | 出 | `realmIndex>=4`（化神） | 离山 | `departed && daoOf>=900 && mind 空` | T1 |
| `bound` | 账 | `tribulation.ok` | 生命结束 | `resolve='up'` 且 `dirty` | T3 |
| `well` | 井 | `tribulation.ok` | `age>=70` 或 元婴 | `well_guard` | T3 |
| `lamp` | 灯 | `tribulation.ok` | `age>=70` 或 元婴 | `lamp_keeper` | T3 |
| `demon` | 魔 | `tribulation.ok` | 生命结束 | `resolve='up'` 且 `karma>=6` 且 `darkTrack` | T3 |
| `heir` | 传 | `!tribulation` | `age>=70` 或 元婴 或 生命结束 | `disciple.alive` 或 `heir` | T3 |

- 定局顺序（短路，单值）：出 → 传/无 key → 雷 → 井 → 灯 → 魔 → 还 → 推 → 回 → 账 → 碑 → 无名。
- `dirty = mood.refused>=1 || mood.lapsed>=1 || due>=2`；`darkTrack` 读 `l.craft.paths.{dan,fu,zhen}.track==='dark'`。
- **Q4 的双条件怎么落的**：`age>=70 或 realm>=元婴` 写成「或」不写成「且」，是因为 A-07 的境界分布是练气 65–85% / 筑基 15–36%、元婴 0%，写「且」等于把全部结局锁死。反过来也不给碑/还/推/回/账/魔/雷 硬加 70 岁——52 岁登台、58 岁身死的人会被年龄卡成死路。这一处判断写在文档 §1.2，请 lead 过目。
- **s14/s15/s16**：三拍的 `at`（56/58/63）保留，`when` 换成「收束 + 渡劫状态」双条件（文档 §6 给了可直接落地的表达式），不再只靠岁数。

## 3. 自检原始输出（逐字粘贴）

```text
$ node /tmp/s06-check.mjs
（退出码 0）

[1] 12 类 key 与 S-04 一一对应
  S-04 keys (12): stele return push back nameless thunder out bound well lamp demon heir
  S-06 keys (12): stele return push back nameless thunder out bound well lamp demon heir
  ✓ 12 类
  ✓ key 无重复
  ✓ 与 S-04 完全一致（集合 + 顺序）

[2] 每类 3 条判词、单条 ≤60 字
  ✓ stele 3 条
  ✓ return 3 条
  ✓ push 3 条
  ✓ back 3 条
  ✓ nameless 3 条
  ✓ thunder 3 条
  ✓ out 3 条
  ✓ bound 3 条
  ✓ well 3 条
  ✓ lamp 3 条
  ✓ demon 3 条
  ✓ heir 3 条
  ✓ 12 类判词齐
  判词条数: 36；最长: 31 字

[3] 判词禁用词 / 句式
  ✓ 禁用词 0（命运 / 轮回 / 这一刻 / 终于明白 / 而是 / 宿命 / 注定）

[4] 条件表字段能在真实 state 上解析
  ✓ tribulation.ok   [tribulation.ok→state.tribulation.ok（scenes.js:3802/3814 写入）]
  ✓ resolve==='up'   [resolve→l.story.flags.resolve（s13_truth 写）; up→resolve 的取值（s13_truth）]
  ✓ !dirty   [dirty→ledgerMood() + l.ledger + l.year]
  ✓ resolve==='cut'   [resolve→l.story.flags.resolve（s13_truth 写）; cut→resolve 的取值（s13_truth，需 stele+book+cave）]
  ✓ resolve==='swap'   [resolve→l.story.flags.resolve（s13_truth 写）; swap→resolve 的取值（s13_truth，需 met.zhao）]
  ✓ resolve==='flee'   [resolve→l.story.flags.resolve（s13_truth 写）; flee→resolve 的取值（s13_truth）]
  ✓ resolve   [resolve→l.story.flags.resolve（s13_truth 写）]
  ✓ 'blind'   [blind→resolve 的缺省（endingOfBase 里 `f.resolve || "blind"`）]
  ✓ tribulation && !ok   [tribulation→state.tribulation（scenes.js:3802/3814 写入）; ok→state.tribulation.ok（scenes.js:3802 写入）]
  ✓ flags.tribRetryUsed   [flags.tribRetryUsed→l.flags.tribRetryUsed（scenes.js:3777）]
  ✓ yearsLeft<20   [yearsLeft→yearsLeft(state)]
  ✓ realmIndex>=4   [realmIndex→realmIndex(state)]
  ✓ departed   [departed→l.story.flags.departed（GATE_CARD 写）]
  ✓ daoOf>=900   [daoOf→daoOf(state)]
  ✓ mind.length===0   [mind.length→l.mind.length]
  ✓ age>=70   [age→l.year]
  ✓ flag well_guard   [flag→flagOf(state,k) → l.story.flags[k]; well_guard→l.story.flags.well_guard（自由字典，S-02 q2_33 写入）]
  ✓ flag lamp_keeper   [flag→flagOf(state,k) → l.story.flags[k]; lamp_keeper→l.story.flags.lamp_keeper（自由字典，S-02 q2_35 写入）]
  ✓ karma>=6   [karma→l.karma]
  ✓ darkTrack   [darkTrack→l.craft.paths.{dan,fu,zhen}.track（craft.js:119）]
  ✓ l.disciple.alive   [l.disciple.alive→l.disciple.alive]
  ✓ flag heir   [flag→flagOf(state,k) → l.story.flags[k]; heir→l.story.flags.heir（自由字典，S-02 q2_34 写入）]
  ✓ 条件式 36 条、字段引用 46 处，全部落在现有 state / 函数上

[5] 参考实现：12 类可判定 + 5 个优先级冲突
  ✓ 期望 out 实得 out
  ✓ 期望 thunder 实得 thunder
  ✓ 期望 well 实得 well
  ✓ 期望 lamp 实得 lamp
  ✓ 期望 demon 实得 demon
  ✓ 期望 return 实得 return
  ✓ 期望 push 实得 push
  ✓ 期望 back 实得 back
  ✓ 期望 bound 实得 bound
  ✓ 期望 stele 实得 stele
  ✓ 期望 nameless 实得 nameless
  ✓ 期望 heir 实得 heir
  ✓ C1 守井压过封井：期望 well 实得 well
  ✓ C2 魔压过账：期望 demon 实得 demon
  ✓ C3 守灯压过账/碑：期望 lamp 实得 lamp
  ✓ C4 业 5 不算魔：期望 stele 实得 stele
  ✓ C5 没上台、没徒弟 → 无 key：期望 null 实得 null

[6] 12 类都被参考实现走过一遍
  ✓ 12 类全覆盖

=== 全部通过 ===
```

```text
$ node scripts/validate-content.mjs
（尾部）
   qizhi      新格式  回响 2 张
   fuzhang    新格式  回响 2 张
   baoshu     新格式  回响 2 张
   jiuan      新格式  回响 2 张
   yajian     新格式  回响 2 张
   liudeng    新格式  回响 2 张
   huaben     新格式  回响 2 张
   yifan      新格式  回响 2 张
   fuxu       新格式  回响 2 张
   dongshou   新格式  回响 2 张

================================================================
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
================================================================
```

**这个自检做了什么、没做什么**：

- 做到的：结构（key 集合/顺序/判词条数/字数/禁用词）、字段（条件式里每个标识符都拿 `life.newLife()` + `craft.ensureCraft()` 的真实 state 走了一遍，`l.disciple.alive` 是用 `life.setDisciple()` 造出真对象才走的）、判定（按文档 §5.4 的参考实现构造 state，12 类各断一次 + 5 个优先级冲突）。
- 没做到的：没跑 K-07 的真实代码（12 类还没实现），没跑 300 世（那是 A-13 的活）。所以"可达"这一列是静态推演 + A-07 的数值分布，不是模拟结果。

## 4. 与 S-04 / K-07 的接口

### 4.1 与 S-04

| | S-04（`endings-2.md`） | S-06（本稿） |
|---|---|---|
| 12 个 key | `stele return push back nameless thunder out bound well lamp demon heir` | 同，集合与顺序一字不差 |
| 判定顺序 | 出→雷→井→灯→魔→还→推→回→账→碑→无名 | 同（井/灯在雷之后，与 S-04 §1 一致） |
| 定局点 | 渡劫台（沿用现有代码） | **T3/T1**，渡劫台只做预览（§1.4） |
| 判词 | 每类 3 条"样例"，≤40 字 | 每类 3 条定稿，≤60 字，含用法（第 5 行、按 `year%3` 取） |
| `dirty` | refused≥1 \|\| lapsed≥1 \|\| due≥2 | 同 |
| 井/灯 | 要求 `ok` | 同；但另加 B 列 `age>=70 或 元婴` |
| 传 | 大限页 | 同，且明确"没上台也没徒弟 → 无 key，保留大限页" |

只有两处是"定稿对设计稿的收紧"：定局时刻后移、未上台无徒弟不硬造第 13 类。都写进了 §1.4 和 §7。

### 4.2 与 K-07

- 变量表：`endings-2-final.md` §5.2，共 24 行字段（`state.tribulation` / `l.year` / `l.span` / `realmIndex()` / `daoOf()` / `flagOf()` / `resolve` / 三个新旗标 / `l.ledger` / `ledgerDone` / `ledgerLost` / `ledgerMood()` / `l.karma` / `l.craft.paths.*.track` / `l.way` / `l.fate` / `l.disciple` / `l.mind` / `pathEpitaph` 用到的那些）。
- 签名：`endingOf(state, ok, moment)`，`moment ∈ {'settle','trib','preview'}`；返回 `{key,title,lines,verdict,code?}`，`lines` 仍 4 条。
- 参考实现（§5.4，约 25 行）和测试清单（§5.5，12 条 + 5 条冲突）可以直接搬成 `scripts/test-endings.mjs`。
- `codex.js`：`ENDINGS` 追加 5 项，`note: '据说有六种'` → '据说有十二种'，`CODEX_VERSION` 不动。
- **三问的坑**：`TRIB.answers` 只在 `scenes.js` 内存里，不落盘；能落盘的只有 chronicle 的「渡劫台上，你被问…答…」行。本稿 12 类**不依赖三问**，K-07 不用为此改任何东西（§5.3）。

### 4.3 与 A-13 / K-08

- A-13 可直接用 §2 + §4 做判定表与 300 世覆盖；§4 已经标出三类"现在不可达"（`out`、`well`、`lamp`）和一类"稀"（`demon`）。
- K-08 要落 `q2_33` / `q2_34` / `q2_35` 三张卡，`well` / `lamp` / `heir` 才有旗标来源；在 K-08 之前 K-07 可以把代码接好，但上线得等。

## 5. 待 lead 定

1. **定局点后移**（渡劫台 → 大限/离山）：本稿唯一动现有行为的地方。理由与退回方案写在文档 §1.4 / §7.1。
2. **未上台且无徒弟的世没有结局 key**：保留现有大限页，不硬造第 13 类。
3. **`out` 的 `化神+dao>=900`**：A-07 平均道行 145、境界只有练气/筑基，这条 0% 可达。调门（降 `GATE_DAO`）还是标 `rare` 隐藏类，本稿不擅自改数值。
4. **`demon` 的 `karma>=6`**：A-07 平均业力 1.8–2.5。若 A-13 复跑不到 1%，降到 5；别降到 4。
5. **`bound` 的 `due>=2`**：沿用 S-04；若「账」占比 >35% 再改 `>=3`。
6. **三问要不要落盘**：以后若想让某类吃三问，要新字段 `l.flags.tribAnswers`。本稿不需要。
7. **`codex.ENDINGS` 的排列**：建议按"最常见先"，不按本稿编号。

## 6. 改动文件 / 没做的事

- 改动：`docs/lore/endings-2-final.md`（新建）、`docs/handoff/REPORT_S-06.md`（新建）。没有第三个文件。
- 没做：没改 `src/**`（K-07 的活）、没改 `docs/lore/endings-2.md`（S-04 原稿留对照）、没改 `codex.js`、没跑构建/发布/实机、没碰冻结线（剑狱/后山秘境/风回原/心渊/烬灯）、没推 `main`。
- 下一轮：等 lead 通知再做 S-07。
