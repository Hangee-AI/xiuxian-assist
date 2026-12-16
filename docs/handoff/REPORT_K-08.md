# REPORT_K-08 · 主线 2.0 接线

> 分支 `deliver/K-08`（基于 `deliver/K-07` @ `00b6953`）。文件只动 `src/life.js`，`src/data_chapters.js`、`src/scenes.js` 无需改（理由见 §4）。不 force、只推本分支。

## 给 lead 的短版

- **`STORY` 18 → 54 个节点**（19 个旧 `s*` + 35 张 `q2_*`），超过卡的 ≥45。文本逐字来自 `docs/lore/main-quest-2-cards.md`（S-05，15 张）与 `deliver/S-07:docs/lore/main-quest-2-cards-2.md`（20 张，`q2_54`–`q2_73`）；S-02 的 18 个旧节点未改文案。
- **旧档能续**：拿「19 个旧节点已看、55 岁」的存档跑 36 年，无异常，只补未来窗口内的 15 个节点，没有把开头几十年的卡一次性涌出来。
- **S-06 §6 一起做了**：`s14/s15/s16` 从单年龄门槛改成「收束 + 渡劫状态」；`s14` 同时补 `noStale`（否则过期后「上台前一夜」永远不来）。**12 类判定一行未动**，300 世 12 类仍全部 >0。
- **门禁**：`node --check` 全过、`test-ledger 169 PASS`、`test-save 15 PASS`、`validate-content ERROR 0 / WARN 2`、`sim-events 40 = 64.0 次·年`、`sim-story 300` 无 fx 抛错且 35 张 `q2_*` **0 张从未出现**。`check-chain` 8 个 FAIL 与基线逐条一致（见 §6），不是本次引入。
- **卡片缺口（没有编文本）**：`q2_26_offer` 的「学邪门方子」没有接 `craft.applyEff`（`life.js` 不 import `craft`），只落了 `q2_dark_learn` 旗标；`q2_23_disciple` 的候选用 `DISCIPLES[0]/[4]`，没做 UI 三选一；`q2_69` 道谢的账收成固定文案。三处都在 §5 列清，需要时由后续卡补。

## 1. 接线清单

| 来源 | 张数 | id | 位置 |
|---|---|---|---|
| S-05 第一批 | 15 | `q2_01_rice` … `q2_28_wellseal` | `life.js` L6579–L6830 |
| S-07 第二批 | 20 | `q2_54_water` … `q2_73_lastlight` | `life.js` L6830–L6964 |
| S-02 旧节点 | 19 | `s01_gate` … `s19_heir` | 原位置不动 |
| 合计 | **54** | | `STORY.sort((a, b) => a.at - b.at)` L6966 |

- 每张卡的 `at` 取「触发」里的岁数；`scene` 取「地点」；`when` 取「旗标」全否定 + 触发里的前置（境界、`seen.s11`、`seen.s17`、`next_pick`、`tribulation.ok`、未收徒、业力 ≥2）。
- `act` 按年龄切：≤30 第一幕、≤43 第二幕、≤58 第三幕、其余第四幕。
- `STORY.sort` 后 `s18_last`(@75) 仍是最后一幕，`nextBeat` 的「陈年旧幕」兜底只会补它——这是 K-07 结局可达性依赖的细节，排序后专门验过（`STORY[STORY.length-1].id === 's18_last'`）。
- `storyDone` 用 `seen >= STORY.length`，自动变成 54，不用改。

## 2. S-06 §6 收束门槛

| 节点 | 原 | 现 |
|---|---|---|
| `s14_night`(56) | 只有 `at` | `dao>=120 && 走完 3 处 ‖ year>=70 ‖ realm>=3`，并补 `noStale` |
| `s15_after`(58) | `!!tribulation` | `!!tribulation ‖ year>=70` |
| `s16_names`(63) | `tribulation.ok` | `ok ‖ year>=70` |

`dao>=120` / `3 处` 按 S-06 注释取自 D-2 拍板前的过渡值；没有复制渡劫台的 150/4（那两个常量在 `scenes.js`，`life.js` 读不到）。D-2 若改，只需改这一行。

## 3. 300 世与旧档

**12 类不回退**（`/tmp/k07/sim300.mjs`，seed 20261215，与 K-07 同口径）：

| 碑 | 还 | 推 | 回 | 无名 | 雷 | 出 | 账 | 井 | 灯 | 魔 | 传 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3 | 4 | 4 | 10 | 10 | 84 | 8 | 16 | 8 | 9 | 9 | 19 |

`0 次：无`。井/灯仍 ≥1，未改判定。

**旧档续跑**（19 个旧 `seen`、55 岁起）：

```
旧档续跑：STORY=54，旧 seen=19，跑到 91 岁，无异常
新出现的节点 15 个：55:m_disciple 57:q2_20_descent 59:e_aunt_gate 63:rv_meet_4 65:m_root1
67:q2_28_wellseal 69:e_pq1 71:q2_69_firstday 73:e_knock 75:q2_71_lastwatch 77:e_stone
81:q2_72_heir 85:q2_73_lastlight 87:chintro_1 89:mt_rebuild
```

只出现未来窗口内的卡（>12 年的旧 `q2_*` 按 `nextBeat` 规则跳过），没有「临死涌一堆」。

## 4. 为什么没动 `data_chapters.js` / `scenes.js`

- `data_chapters.js` 是 `CHAPTERS`/`RIVAL` 数据，`CHAPTER_CARDS` 在本仓库里不存在（S-02 稿里的名字）；`STORY` 只在 `life.js` 定义。把节点放 `data_chapters.js` 再 import 回 `life.js` 会造成 `life.js ↔ data_chapters.js` 循环（后者 import `life.js` 的 helper），所以按实际结构落在 `life.js`。
- `scenes.js` 的「故事 x/54」直接读 `life.STORY.length`（L4947），无需改；主线卡的渲染、选项、`cond` 过滤都走现有 `showEventCard`，没有新 UI。
- 没有新增 `GOALS`：本批 35 张卡没有定义 goal，S-02 的 `GOALS` 条目仍由 `data_goals.js` 负责，不在本卡文本内。

## 5. 缺口（未编文本，按卡能接的都接了）

1. **`q2_26_offer` A 没学邪门方子**：S-05 写的是 `craft.applyEff(s,{learn:'dan',track:'dark'})`，但 `life.js` 不能 import `craft.js`（会循环）。现在只落 `q2_dark_learn` 旗标 + 业力 + 文本；要真学，需 `scenes.js` 的卡执行层加一个 `eff` 分支（卡里允许改 `scenes.js`，但那是另一套机制，未擅自加）。
2. **`q2_23_disciple` 候选取死**：卡里写「UI 传 `cand`」，现有 `setDisciple(state, cand, stages)` 需要候选对象。接线用 `DISCIPLES[0]`（手上茧）与 `DISCIPLES[4]`（看剑的），没有做三选一面板。文本与账都对，只是少了「挑哪个孩子」的 UI。
3. **`q2_71` / `q2_73` 的旗标**：按 S-07 原文落 `q2_wellguard` / `q2_lamp_laozu` 等，**没有**改写成结局用的 `well_guard` / `lamp_keeper`。井/灯的结局写入点仍是 K-07 的 `s17_well` / `s18_last`；这两张是叙事回响，避免同一世两条写入路径打架。
4. **`q2_69` 的账**：S-05 原文只给了半句（`ledgerAdd` 被截断），现在收成「命里人存在才落 `lg_after_thanks`，due = 当年 +5」，没编新的账名。
5. **S-05 分支不在远端**：`deliver/S-05` 不存在，S-05 的 15 张用的是仓库里已有的 `docs/lore/main-quest-2-cards.md`（与 S-07 §0.2 声明一致）；S-07 的 20 张取自 `deliver/S-07`。

## 6. 门禁原始输出

```
$ for f in src/*.js; do node --check "$f"; done
（无输出）

$ node scripts/test-ledger.mjs | tail -1
===== 169 PASS / 0 FAIL =====

$ node scripts/test-save.mjs | tail -1
===== 15 PASS / 0 FAIL =====

$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
事件种类 81，最多：o_pick×480 goal_pick×480 mt_calamity×360 q2_57_bigmeet2×40 s07_stele×40 q2_59_duel×40

$ node scripts/sim-story.mjs --runs=300
故事覆盖模拟：300 世，共抽到 8364 张卡，事件池 474 张
一次都没出现：294 张（其中 q2_* = 0 张）
出现率 ≥50%：4 张（rv_meet / rv_meet_2 / rv_meet_3 / rv_meet_4，周砚线，K-01 既有）
（无「选项 fx 抛错」行）

$ node scripts/check-chain.mjs | grep -c FAIL
8
```

`check-chain` 的 8 个 FAIL（摸狗 / 猫 / 借药第三环 / 埋狗第三环 / 锈剑第三环等）**与 K-07 基线逐条相同**：在 `git stash` 后重跑基线得到同一组 8 条，不是本次接线引入；未在本卡范围里修（属于链式回声卡，文件是 `data_chain*.js`，不在 K-08 清单）。

## 7. 三档视口

| 视口 | 主线卡（`q2_54_water` 挑水） | 命簿/人物「故事 x/54」 | pageerror | console.error | HTTP≥400 |
|---|---|---|---|---|---|
| 1024×536 | 标题「挑水」+ 3 选项（−2 灵石 / −1 年 / 业 +1） | 故事 3/54 | 0 | 0 | 0 |
| 390×844 | 同上，按钮不裁切 | 故事 3/54 | 0 | 0 | 0 |
| 1280×800 | 同上 | 故事 3/54 | 0 | 0 | 0 |

截图 `docs/handoff/artifacts/K-08/`：`story-{1024x536,390x844,1280x800}.png`（真实 `STORY` 节点渲染）、`bio-{...}.png`（人物页故事计数）。

## 8. 回滚

- 单笔 revert 本次 commit 即回到 18 节点、s14/s15/s16 旧门槛；`STORY.sort` 与 `DISCIPLES` import 一并回退。
- 旧档不受影响：`seen` 里多出来的 id 在回退后只是被忽略。
