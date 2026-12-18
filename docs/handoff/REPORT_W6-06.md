# REPORT W6-06 · 首小时 / 前 30 分钟实测走查（0.4.0 线上）

- 日期：2026-12-18
- 基线：`origin/main` = **`df151f0`**（0.4.0 发布提交 `d73fd8c` + W6 派单/拍板 docs）；本卡分支 `deliver/W6-06`
- 实测对象：**线上 0.4.0** `https://xiuxian1-a10.pages.dev`（标题 `v0.4.0 · 存档只留本机`，`assets/index-CKLlvKrh.js`）
- 范围：**只核不改**。未改 `src/`、`scenes.html`、`index.html`、任何热文件；只新增本报告与 `docs/review/w6/W6-06/` 证据
- 证据目录：`docs/review/w6/W6-06/`（截图 31 张、`first-hour-timeline.json/.tsv`、`targeted-result.json`、复跑脚本 `tools/`）

> **边界（先说清）**：本次不是真人受试者。主走查是 **真实桌面 Chrome（157.0.8103.38，CDP）实机点击线上页面**；"分钟"用与 R-18-06 同源的人读模型（450 字/分；每张卡另有 6s 决策 + 2s 转场，即 `+8s/卡`；年度行动面板/结果/引导按实际 DOM 字数另计）。**不是真人留存数据，也不冒充真人**。主跑实际浏览器执行 154s，累计"玩家时间" 3601.5s（60.0 分钟）。

---

## 0. 先给结论

1. **线上 0.4.0 首小时主链能走通**：标题 → 启航 → 身份/命格 → 出身卡 → 测灵根 → 第一年账本 → 六件事提示 → 因果账 → 立愿 → 回响；主跑 **console error 0 / page error 0 / network fail 0**，无 UI 死锁。
2. **不达"0 FAIL"**：本卡逐项表 **FAIL 2 项（1 P0 + 1 P1）**：
   - **P0 · 择路保底在主动年度行动路径失效**：60 分钟单线走到 **52 岁、52 张卡，`way=null`，一次 `w_pick`（你要往哪边用力）都没出现**；显式 `skipped=true` 后连续 2 次年度行动（3 年）仍无 `w_pick`，但 `window.__guide.wayDue()` 始终为 `true`。只有**沙漏挂机（`?yearms=300`）**翻年时才会补出 `w_pick`。证据：`first-hour-timeline.json`、`targeted-result.json`、[34-skipped-way-idle.png](../review/w6/W6-06/34-skipped-way-idle.png)。
   - **P1 · "60 秒内第一卡"全读口径不达标**：模拟玩家在 **89.6s** 才看到第一张卡（`o_pick` 出身卡），超过 60s；拆开看是 **命格三选一浮层 422 字 = 62.3s** + 身份层 14.1s + 起名 6s。纯操作延迟只有 **7.1s wall**；若不读/跳过命格，模型到第一卡约 **27.3s**。
3. **其余卡面验收项 PASS**：六件事提示各出现一次、可关、不挡操作；身份页/读卡时沙漏暂停；390/768/820 窄屏下一步与底栏可用；测灵根后方向不冲突；立愿后目标/时限一致；"道行 = 功德 + 悟×4 − 业力×5 + 身上之物"在人物页有解释；账本到期回响没有抢在主线/记忆点前。
4. **节拍对照（R-18-06 40 世中位 118 卡 / 纯读 65 分 / 含决策 81 分）**：
   - 前 30 分钟：**26 卡**（纯读 13.2 分 / 含决策 16.7 分，约 32 岁）；
   - 完整首小时：**52 卡**（纯读 28.9 分 / 含决策 35.8 分，**52 岁**，卡均 249.7 字）；
   - 首小时只到 40 世中位卡数的 **44.1%**、纯读的 **44.5%**、含决策的 **44.2%**；主因不是文本变长（卡均 249.7 字 ≈ 模拟 249.3 字），而是 **年度行动面板/年结/引导占去 24.2 分钟（40.3%）** + **60 分钟只推进到 52 岁（模拟整世中位跑到约 80 岁）** + **6 个无卡年（4 次退避斗法各折 1 年 + 采药失败多折 2 年）**。详见 §2.6 偏离假设。
5. **残留 P2（非阻断，交 lead/后续卡）**：立愿四选项选前仍不显示目标与期限；"功德/道行"仍混用（解释已在人物页）；首小时 0 条旧事回望/世界回声（只有 2 条账本到期回响）；非游历年度行动没有主拍 `eventPool` 抽卡。

### R-18-06 唯一对外数字（本报告不改口径）

> 事件 **687** · 心事 **265** · 人物 **44**（栏 27 / NPCS 11）· 开篇 **42** · 回响 **46** · 主线 4 章 **54** 节点 · 图鉴 10 类 **244** / 去重 **190** · `src/data_*.js` 中文 **324,488** 字 · 重复率 **0.13%** · 40 世中位 **118 卡 / 纯读 65 分 / 含决策 81 分**（实读 71 / 87）· 空档年 **0**。

---

## 1. 实测环境、复现口径与证据

| 项 | 值 |
|---|---|
| 线上 | `https://xiuxian1-a10.pages.dev`；标题 `v0.4.0 · 存档只留本机`；脚本 `assets/index-CKLlvKrh.js` |
| 浏览器 | 系统 Chrome 157.0.8103.38（非 headless，CDP 9222）；视口 1440×900 主跑；390×844 / 768×1024 / 820×1180 辅助 |
| 主跑 | `tools/main-run.mjs --minutes=60`；从清空 `localStorage` 开始；实际执行 154s；模拟玩家时间 3601.5s |
| 读时模型 | 450 字/分（7.5 字/秒）；每卡 6s 决策 + 2s 转场；年度行动/年结/引导/身份/命格/测灵根按实际 DOM 可见字数计阅读时长 + 决策 |
| 单线策略 | 新档 少年/阿青 → 命格推荐「福缘深厚」→ 出身「山里人家」→ 测灵根 → 账本开链选第 1 项（记账）→ 立愿「结丹」→ 命里人第 1 项 → 其余卡优先选**额外耗年最少**且非斗法的选项；底栏年度行动以游历为主，穿插静修/访友/营生/探秘境/休养各至少 1 次（见 §2.2） |
| 证据 | `first-hour-timeline.json`（全部事件/卡/引导/备注/finalSave）、`first-hour-timeline.tsv`、`targeted-result.json`、截图 `docs/review/w6/W6-06/*.png` |

原始运行尾行（主跑）：

```text
title v0.4.0 · 存档只留本机 [ 'https://xiuxian1-a10.pages.dev/assets/index-CKLlvKrh.js' ]
checkpoints 30min: cards=26 pure=13.2 incl=16.7 min=30.2 | 60min: cards=52 pure=28.9 incl=35.8 min=60
errors 0 0 0 [] [] []
```

支持性复跑（本机仓库，未改源码）：

```text
$ node scripts/sim-pace.mjs --runs=40 --seed=20261216
每世事件卡：中位 118 · p10 109 · p90 125 · min 107 · max 131 · mean 117.3
  其中主拍中位 60 · 余拍中位 59
空档年合计：0（40 世）
  时长（450 字/分）：纯阅读中位 65 分钟（p10 57.1 / p90 72.5）· 含决策转场(+8s/卡)中位 81 分钟（p10 72.2 / p90 88.6）

$ node scripts/test-first-hour.mjs
================ 汇总 ================
PASS 88 · FAIL 0 · WARN 1
WARN 项：Ⅲ-7 陈执事记忆点在自然排期里不可靠

$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
事件种类 109
```

> 注：`sim-events` 用 `life.spend(1)+drawEvent` 跑整世，**每年只抽 1 张主拍**且不经过 UI 年度行动/年结，因此 64 次/世、109 种；不能把它当"首小时 UI 卡数"。本卡以 `sim-pace`（主拍+余拍）为 40 世口径。

---

## 2. 首小时 / 前 30 分钟节拍实测

### 2.1 前 30 分钟与完整首小时总表

| 检查点 | 模拟玩家时间 | 游戏内年龄 | 事件卡 | 卡片字数 | 纯读（450字/分） | 含决策（+8s/卡） | 年度行动 | 卡决策 | 无卡年 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 前 30 分钟 | 30.2 分（1813.6s） | 32 岁 | **26** | 5,955 | **13.2 分** | **16.7 分** | 14 | 26 | — |
| 完整首小时 | 60.0 分（3601.5s） | 52 岁 | **52** | 12,986 | **28.9 分** | **35.8 分** | 29 | 52 | 6 |
| 40 世中位（R-18-06 整世） | — | 约 80 岁（本次 sim-pace 中位终局 80） | **118** | 29,417（density）/ 31,978（实读） | **65 分**（实读 71） | **81 分**（实读 87） | 59 | 117 | 0 |

- 首 60 分钟卡均 **249.7 字**（12,986/52），与 `sim-pace` density 口径 249.3 字/卡几乎一致；文本长度不是差异来源。
- 首小时卡数/纯读/含决策分别是 40 世中位的 **44.1% / 44.5% / 44.2%**；年龄只走到 **52 岁**（开局 16 → 36 年；40 世中位走到约 80 岁 = 64 年，56%）。
- 决策数：52 张卡全为可决策卡（每卡至少 2 选项，除单选项结果卡外；本线 52/52 均点击）；年度行动 29 次（`游历 wander` × 22、`静修 seclude` × 2、`访友 visit` × 2、`营生 errand` × 1、`休养 sleep` × 1、`探秘境 herb` × 1）。
- 截图：[20-final-1440.png](../review/w6/W6-06/20-final-1440.png)（60 分钟结束态，52 岁）；30 分钟快照见 `first-hour-timeline.json → checkpoints["30min"]`（当时年龄 32，最后一张卡 `a2e12_unspoken_debt`）。

### 2.2 60 分钟现实玩家时间都花在哪

| 类型 | 分钟 | 次数 | 占比 | 说明 |
|---|---:|---:|---:|---|
| 卡片正文+决策（`card`） | 27.93 | 52 | 46.6% | 阅读 52 张卡（标题/正文/选项） + 6s 决策 |
| 卡片结果+转场（`card_result`） | 7.86 | 52 | 13.1% | 已录结果 + 2s 转场 |
| **年度行动面板（`annual_action_pick`）** | **14.63** | 29 | 24.4% | 每次面板约 210 字，≈34s/次 |
| 年结反馈（`year_result`） | 5.04 | 26 | 8.4% | 每年行动后的「做了什么/得到/付出」 |
| 引导/提示（intro/early3/六提示/面板内嵌） | 2.02 | 8+3 | 3.4% | 八次引导层 + 三次面板内嵌阅读 |
| 开局身份/命格/测灵根/标题等 | 2.57 | — | 4.3% | 命格 1.04 + 测灵根 0.53 + 门面 0.37 + 身份 0.23 + 第一笔 0.18 + 标题/转场 0.14 |

> 卡片口径合计 **35.8 分**（卡正文+决策+结果+转场），与 R-18-06 的"含决策"一致；**其余 24.2 分（40.3%）全在卡片之外**——这是 40 世模拟（只计卡片文本 + 8s/卡）不会体现在 81 分钟里的部分。

### 2.3 关键时间轴（节选；完整见 `first-hour-timeline.tsv`）

| 模拟时间 | 秒 | 事件 | 证据 |
|---|---:|---|---|
| 0:00 | 0.0 | 标题 `v0.4.0 · 存档只留本机`，`index-CKLlvKrh.js` | `01-title-1440.png`；`titleInfo` |
| 0:05–0:26 | 5.0–26.3 | 启航 → 身份层（91 字 14.1s）+ 选少年/起名 6s | `02-first-run-identity-1440.png` |
| 0:26–1:29 | 26.3–88.6 | **命格三选一浮层 422 字 = 62.3s**（选「福缘深厚」） | `03-fate-pick-1440.png` |
| **1:29.6** | **89.6** | **第一张卡 `o_pick`（出身卡）可见**（全读模型；实际 wall 7.1s） | `first_card_visible`；§4 FAIL-2 |
| 2:14 | 134.1 | 出身已录 → 「第一笔已落」→ 去广场测灵根 | `05-first-run-next-1440.png` |
| 3:09.5 | 189.5 | 测灵根结果：**木灵根 · 极品**；下一步「十八岁那年立愿…」；toast「功德 +15 · 分去木灵谷」 | `07-spirit-result-1440.png`；`targeted-result.json` |
| 3:28 | 208.0 | 第一年账本一句引导（intro）→ 回舆图 | `08-year1-intro-1440.png` |
| 3:40 | 220.7 | 舆图再现第一年引导 → 打开「游历」年度行动 | 同上 |
| 5:09–5:33 | 309.5–333.0 | 前三年目标提示（含「看因果」）→ 因果面板内嵌提示 | `09-early3-tip-1440.png`、`14-ledger-panel-tip-1440.png` |
| 5:33–5:44 | 333.0–344.0 | 六行动提示（不挡操作验证：直接点底栏游历可开面板；Esc 后提示回来） | `10-tip-actions-1440.png`；`actions_tip_nonblock` |
| 6:18 | 378.0 | **`lg_med_open`「炉边那碗药」**（18 岁；3 年内第一笔因果） | `ledger-open-lg_med_open-1440.png` |
| 7:26.8 | 446.8 | 账本入账 `lg_med_chen`（due 26，8 年后） | `first-hour-timeline.json → stateChanges` |
| 8:05.3 | 485.3 | 丹道提示（底栏「去」进炼丹房，面板内嵌） | `15-alchemy-panel-tip-1440.png` |
| 8:26–8:46 | 506–526.8 | 人情·送礼提示（× 关闭）→ 云游提示（知道了） | `10-tip-gift-1440.png`、`10-tip-yujian-1440.png` |
| 9:17.8 | 557.8 | **立愿卡 `goal_pick`**（19 岁；选「结丹」） | `11-goal-pick-1440.png` |
| 10:48.6 | 648.6 | 人物页：此生所求「结丹（求一个长生） 还有 31 年 · 道行 14/180」；道行公式解释 | `19-bio-after-goal-1440.png` |
| 12:43.1 | 763.1 | 破境提示（面板内嵌，× 关闭） | `16-break-panel-tip-1440.png` |
| 13:39 | 819.0 | 命里人 `fate_pick`（22 岁；选第 1 项「顾长风」） | `first-hour-timeline.tsv` |
| 25:00.4 | 1500.4 | **账本到期回响 `lg_lg_med_chen_0`**（29 岁） | `echo-lg_lg_med_chen_0.png` |
| 30:55.2 | 1855.2 | 章节签名卡 `ch1_coal`「最后一块炭」（33 岁）→ 入账 `lg_coal_sun_give`（due 45） | `first-hour-timeline.tsv` |
| 50:41.6 | 3041.6 | **账本到期回响 `lg_lg_coal_sun_give_0`**（47 岁） | `echo-lg_lg_coal_sun_give_0.png` |
| 52:14.7 | 3134.7 | `lg_lend_open`「六块灵石」（48 岁；借出，入账 `lg_lend_shen` due 54） | `ledger-open-lg_lend_open-1440.png` |
| 56:27.6 | 3387.6 | `lg_night_open`「替他守一夜」（50 岁；选守夜 −1 年，入账 `lg_night_peiqi` due 57） | `ledger-open-lg_night_open-1440.png` |
| **60:01.5** | **3601.5** | 结束：**52 岁、52 卡、`way=null`、`guide.step=craft`、`guide.skipped=false`** | `first-hour-timeline.json → finalSave` |

### 2.4 阅读段落时长（真实 DOM 字数）

- 单卡阅读时长（正文+选项，450 字/分）：**中位 23.7s**，p25 20.7s，p75 28.3s，p90 40.0s，**最长 56.1s**。最短 8.8s。
- 最长 5 张卡（均 >450 字，单卡 54–56s）：
  - `lg_med_open` 456 字 / 55.1s（6:18，`ledger-open-lg_med_open-1440.png`）
  - `a2e3_last_walk` 530 字 / 55.7s（46 岁）
  - `lg_lend_open` 458 字 / 56.1s（48 岁）
  - `a2e2_road_inn` 485 字 / 54.3s（48 岁）
  - `lg_night_open` 480 字 / 55.7s（50 岁）
- 其他段落：年度行动面板约 **210 字 / 34s**（29 次 = 14.63 分）；年结反馈约 **9.1s/次**（26 次 = 5.04 分）；天命/前三年/六提示单条约 **10–25s**；命格三选一 **422 字 / 62.3s**。

### 2.5 空档与卡住位置

- **无 UI 卡死**：主跑 + 定向脚本 `consoleErrors=0 / pageErrors=0 / netFails=0`；所有面板/事件卡都用真实点击/Esc 收敛。
- **无卡年份 6 个**：`[21, 26, 36, 37, 38, 44]`（16–52 岁共 37 年）。来源可对账：
  - 4 次「山道·拦路」卡牌斗法均选择退避，**每次折 1 年**（t=763.1 / 1245.6 / 2109.8 / 2672.6）；
  - 1 次年度行动「探秘境 · 后山采药」检定败（成算 88% · 掷 91），**多折 2 年**（第 36→39 年，37/38 无卡；`year_result` 原文含 `付出什么 寿元 -3 年 · 灵石 -12 · 受伤：后山擦伤`）；
  - 4 + 2 = 6 个无卡年。即：**无卡年不是抽卡池空了，而是额外扣年/非游历行动不抽主拍造成的**。R-18-06 的 40 世"空档年 0"是模拟口径（不跑斗法退避/采药失败）。
- **真正卡住的位置**：
  1. **择路永远不出**（P0，见 §4 FAIL-1）：52 岁 `way=null`，入门仍停在「学一门手艺」，`window.__guide.wayDue() === true`，但主动点年度行动不触发 `guideWayCard`，`drawEvent` 里的 `WAY_PICK` 又被更高优先级分支年年占住。
  2. **非游历年度行动不抽主拍**：`data_actions.js:127` 只有 `travel` 有 `eventPool: 'map'`；`resolveAnnualOption` 在 `res.eventPool` 为空时只走 `showSideBeat`（`src/scenes.js:1868-1883`），不会调用 `drawEvent`。因此连续点静修/访友/营生/休养/探秘境时，主线/立愿到期/择路/账本开头都没有主拍入口，只能等游历或沙漏。本线 50 岁到期的「结丹」在 60 分钟结束时 52 岁仍未出现还愿卡（12 分钟前最后一次行动是访友，无主拍；下一次游历/沙漏才会计入）。

### 2.6 与 40 世中位的对照及偏离原因假设

| 指标 | 60 分钟实机单线 | 40 世中位（R-18-06） | 比值 |
|---|---:|---:|---:|
| 事件卡 | 52 | 118 | 44.1% |
| 纯读（450 字/分） | 28.9 分 | 65 分 | 44.5% |
| 含决策（+8s/卡） | 35.8 分 | 81 分 | 44.2% |
| 走到年龄 | 52 岁（36 年） | 约 80 岁（64 年） | 56.3% |
| 卡/年 | 1.44 | 1.84 | 78.0% |

**偏离原因假设（按影响排序）**：

1. **比较对象是"整世"不是"首小时"**：40 世中位 118 卡 / 81 分是整世（16→约 80 岁）只算卡片文本的阅读量；本线 60 分钟只推进到 52 岁（36/64 年）。按 81 分钟线性外推也追不上整世，因为越过 52 岁后还有主线/结局/晚年内容。
2. **卡片外 UI 占 40.3%**：29 次年度行动面板 14.63 分 + 26 次年结 5.04 分 + 引导/前三年/身份/命格/测灵根/年结等 4.59 分 = **24.2 分**；`sim-pace` 只按"卡片字数/450 + 8s/卡"计，不含这些真实 UI 阅读与决策。若按"卡片口径"比较，本线 60 分钟只累计 35.8 分钟卡片时间，其余 24.2 分钟是 UI 税。
3. **无卡年与卡/年下降**：4 次退避斗法 + 1 次采药失败额外扣 6 年；非游历年度行动只发余拍不抽主拍（`data_actions.js:127`，`src/scenes.js:1868-1883`）。40 世模拟没有这些"额外耗年"和"无主拍行动"。
4. **单线策略与随机性**：本线自动退避斗法、优先低耗年选项、年度行动以游历为主；真人若战斗、常点静修、或长期挂机等沙漏，曲线会更低/更慢（挂机 60s/年、读卡暂停，且**会**触发 `guideWayCard` 补择路——但那是 P0 的另一条路径）。真人阅读速度、跳字习惯未测，不能把本线当真人留存。
5. **文本长度不是原因**：卡均 249.7 字 vs 模拟 249.3 字；更长的只有 5 张 450+ 字卡（单卡 54–56s），对总盘影响约 4 分钟。

**建议解释给 lead**：如果 1.0 的外部口径继续用"40 世中位 118 卡 / 65 / 81"，需注明它是**整世卡片口径（不含 UI 面板）**；首小时实测单线是 **52 卡 / 28.9 纯读 / 35.8 含决策 + 24.2 分 UI**。两者不可直接当"首小时应看到 118 卡"来验收。

---

## 3. W6-06 卡面逐项验收（PASS / FAIL）

| 项 | 结果 | 证据（file:line + 原始输出/截图） | 说明 |
|---|---|---|---|
| 60 秒内第一卡 | **FAIL（全读）** | 89.6s；`first_card_visible`；`03-fate-pick-1440.png`；`src/scenes.js:8509-8546` | 命格三选一 422 字 = 62.3s；实际 click wall 7.1s；不读命格 27.3s。见 §4 FAIL-2 |
| 3 年内第一笔因果账（`lg_med_open`） | **PASS** | **18 岁 / t=378.0s（6:18）**；`ledger-open-lg_med_open-1440.png`；入账 `lg_med_chen` due 26（7:26.8）；`src/data_ledger.js:92-110`；`src/life.js:5518-5550` | 开局 16 岁→18 岁，2 年内；账本开头 due=18+seenN×3，18 岁首条只 `lg_med_open` 够岁数（`lg_lend_open` ageMin 20） |
| 六件事提示：该出现时出现、只出现一次、可关、不挡操作 | **PASS** | 见 §4 表；`guides` 8 条；最终 `lingxu.hour.v1.done={ledger,actions,alchemy,gift,yujian,break}` 全 1；`actions_tip_nonblock`：`elementFromPoint.hit=dock-action`、`pointer-events:none`，点底栏游历直接开面板，Esc 后提示重现；`src/scenes.js:668-698, 736-762, 784-998`；截图 `10-tip-*.png`、`14/15/16` | 3 条面板内嵌（因果/丹道/破境）+ 3 条浮层（六行动/人情/云游）；无重复提示记录；`×` 与「知道了」都验证 |
| 身份页计时暂停 | **PASS** | `targeted-result.json → identity_pause`：`?yearms=350` 等 2.1s，`year 16→16`；`identity_pause_after_go`、`card_pause` 同样 16→16；`src/scenes.js:8261-8267`（`busy` 含 `body.first-run`）；截图 `35/36` | 身份层、命格层、出身卡（`.ev-panel`）都停表；350ms/年下 2.1s 本应翻 6 年 |
| 跳过引导仍有保底择路 | **FAIL（P0）** | 主跑：52 岁 `way=null`、52 卡无 `w_pick`、`guide.skipped=false`；定向：`skipped=true` 后 2 次年度行动（3 年）仍 `way=null`，`wayDue:true`；`?yearms=300` 沙漏翻年才出现 `w_pick`（`34-skipped-way-idle.png`，前一张 `lg_lg_boy_step_pass_0`）；`src/scenes.js:589-601, 1806-1883, 8303-8312`；`src/life.js:5845, 5964-5971` | 见 §4 FAIL-1（P0）；`guideWayDue` 只在沙漏 `loop()` 里被调用，年度行动路径未调用；`drawEvent` 的 `WAY_PICK` 排在 日常/链/故人/章节/账本开头/主线/年景 之后被挤掉 |
| 窄屏 ≤820 下一步/底栏可用 | **PASS** | `targeted-result.json → viewport_390/768/820`：`hourGuide` 均为「入门 5/7 · 下一步 / 学一门手艺 / 带我去」，`hg-cta` 70×44；底栏按钮全 44px；`dock-guide` 高 44；`scrollWidth==innerWidth`（390/768/820 溢出 0）；390 非舆图（gate）下一步行 y=669 仍可见；点「带我去」打开「炼丹房 · 丹道」；截图 `30-33`；`scenes.html:573-579` | 390 下 `#btn-guide-step` 按 CSS 隐藏（预期），改由 `#hour-guide` 下一步行 + `#dock-guide` 承担；无横向滚动 |
| 测灵根后的方向提示不冲突 | **PASS** | `spirit_result.nextLine`：`下一步：十八岁那年立愿（结丹 / 报仇 / 护山 / 寻人）；想先备药，就往南去迷雾森林采药。`；HUD `入门 2/7 · 立下这一世的愿`；截图 `07-spirit-result-1440.png`；`src/scenes.js:3314-3320` | 不再有固定"往南进迷雾森林"与立愿冲突；森林标为可选备药 |
| 立愿/心愿/目标与时限一致 | **PASS（选后一致；选前 P2）** | `goal_pick` 选「结丹」；`bio_panel_after_goal`：`此生所求 结丹（求一个长生） 还有 31 年 · 道行 14/180`；`upcoming`：`此生所求 · 结丹 \| 道行 14/180 · 还有 31 年`；`run.due=50`，19+31=50；`src/data_goals.js:52-67, 337-372`；`src/scenes.js:10426-10445, 6315-6335`；截图 `11/19` | 选前四选项仍只有名称+口号，不显示"五十岁前/道行 x/180"（A-16 P1-7 未收口，列 P2-1） |
| "功德/道行"用词一致（或文档解释） | **PASS（有解释；P2 混用）** | 人物页原文：`道行 = 功德 + 悟×4 − 业力×5 + 身上之物。境界看道行，不看功德。`（`src/scenes.js:6452`，`19-bio-after-goal-1440.png`）；实测 `功德 15 + 悟1×4 − 业力1×5 = 道行 14`，数值自洽；但测灵根 toast 仍写 `功德 +15 · 分去木灵谷`（`src/scenes.js:3361`），HUD 写 `道行 15`（`src/scenes.js:1458`） | 卡面允许"或文档解释"，故 PASS；混用保留为 P2-2 |
| 回响不抢主线/首小时记忆点优先级 | **PASS（实际排序）** | 时间序：`lg_med_open` y18(6:18) → `lg_lg_med_chen_0` y29(25:00) → `ch1_coal` y33(30:55) → `lg_lg_coal_sun_give_0` y47(50:42) → `lg_lend_open` y48 → `lg_night_open` y50；两条账本回响都在其开链/记忆点之后；首小时无回响插在主线/记忆点之前；`src/life.js:6162-6178` | PASS；但首小时 **旧事回望 0 / 世界回声 0**（详见 P2-3） |
| 0 阻断 | **未达** | 1 个 P0（择路保底）+ 1 个 P1（60 秒第一卡） | 只核不改；修复需另开卡（见 §8/§9） |

---

## 4. 未通过项详情

### FAIL-1（P0）· 主动年度行动路径下，择路保底失效（即使没有跳过引导）

**玩家表现**：新玩家一路按底栏年度行动（游历/静修/访友…）推进，到 60 分钟 / 52 岁仍未见过「修行路线 · 择路（你要往哪边用力）」；人物页一直写「**未择路**」；「入门」停在 5/7 · 学一门手艺。对跳过引导的玩家同样：引导是静默的，但保底也不会出现。

**实测证据**

1. 主跑（`skipped=false`）：`first-hour-timeline.json → finalSave`：`year=52, way=null, guide={skipped:false, step:"craft"}`；52 张卡 id 列表无 `w_pick`（`cards[*].id`）。
2. 定向 `skipped=true` 后（`targeted-result.json`）：

```json
"skip_before": {"year": 52, "way": null, "guide": {"skipped": true}, "wayDue": true}
"skip_active_actions": [{"cards": ["lg_save_open", "a2e9_road_grave"]}]
"skip_after": {"year": 55, "way": null, "guide": {"skipped": true}, "wayDue": true}
```

3. 同一状态改用沙漏挂机 `?scene=map&yearms=300`：

```json
"skip_idle_found": true,
"skip_idle_seq": ["lg_lg_boy_step_pass_0"],
"skip_idle_wpick": {"year": 56, "panelTitle": "你要往哪边用力", "card": "w_pick"}
```

截图 [34-skipped-way-idle.png](../review/w6/W6-06/34-skipped-way-idle.png) 证明 `guideWayCard` 的代码本身能出 `w_pick`——只是**只有沙漏翻年路径会调用它**。

**代码定位**

- `src/scenes.js:589-601`：`guideWayDue()` 返回 `!l.way && l.year >= 20`；`guideWayCard()` 摆 `life.WAY_PICK`。
- `src/scenes.js:8299-8312`：仅在 **沙漏 `loop()` 翻年**完成后调用 `if (ev.id !== 'w_pick' && guideWayDue()) guideWayCard(finishYear)`。
- `src/scenes.js:1806-1883`：`resolveAnnualOption()`（年度行动结算）走 `drawEvent`/`showSideBeat`/年结，**没有** `guideWayDue()` / `guideWayCard()` 调用。
- `src/data_actions.js:127`：只有 `travel` 有 `eventPool:'map'`；其余年度行动 `eventPool` 为空，`resolveAnnualOption` 的 `if (res.eventPool)`（`src/scenes.js:1869`）不成立，不抽主拍。
- `src/life.js:5845`（0.045 日常轮换）、`src/life.js:5964-5971`（0.25 择路）之间还有 链 0.035、故人 0.04、章节 0.1、账本开头 0.66、主线 0.0、年景 0.06、立愿/命里人/愿首卡 0.11/0.105/0.12 等优先分支；`WAY_PICK` 排在它们之后，在「主拍被日常/链/故人/主线/账本轮流占满」的年度行动样本里从未轮到。实测 `drawEvent('map')` 在 25 岁未择路状态下连续返回 `rv_meet / e_purse / ch1_coal / lg_lend_open / mt_peace…`，`way` 仍为 null。
- `scenes.html:573` 窄屏隐藏 `#btn-guide-step` 与此无关；宽屏 60 分钟也未出现。

**F-05/A-16 原验证缺口**：F-05 只断言 `__guide.wayDue()===true`，没走完"年度行动 → 下一拍 UI 实际推出 `w_pick`"；`test-first-hour` 88 PASS 也未覆盖"主动年度行动下 `way` 必须落定"。

**复现步骤**：清空 localStorage → 开新世（可选把 `lingxu.guide.v2.skipped=true`）→ 在舆图连续点底栏「游历」「四处走走」若干年（本线 36 年）→ 检查 `lingxu.save.v1` 的 `life.way` 仍为 `null`，会话卡 id 从未 `w_pick`，`window.__guide.wayDue()` 为 `true`。
**为何 P0**：A-16 P0-1 同因；「剑/丹/符/体」长期未选，后续路线卡与路线文本无法展开。**待 lead 定修复归属/热文件 lane**（本卡只核不改）。

### FAIL-2（P1）· 60 秒内第一卡，全读口径 89.6s

**实测拆解（`first-hour-timeline.tsv` 前 6 行）**

| 阶段 | 字数 | 时长 | 累计 |
|---|---:|---:|---:|
| 标题页阅读+点启航 | — | 5.0s | 5.0s |
| 标题→首局身份层转场 | — | 1.2s | 6.2s |
| 身份层阅读（含「沙漏停着」） | 91 | 14.1s | 20.3s |
| 选少年+起名 | — | 6.0s | 26.3s |
| **命格三选一浮层（3 张命格+说明）** | **422** | **62.3s** | 88.6s |
| 落第一笔→出身卡出现 | — | 1.0s | **89.6s** |

- **实际浏览器操作延迟**：从点启航到第一张卡可见 `wall=7.1s`（`first_card_visible.wall_ms=7067`）。
- **不读/跳过命格的模型值**：5+1.2+14.1+6+1 = **27.3s**（≤60s）。
- 结论：卡面"60 秒内第一卡"在"完整阅读身份层 + 命格三选一所有说明"口径下 **FAIL**；瓶颈是 W5 新增的命格三选一（`src/scenes.js:8405-8546`）排在出身卡之前，422 字阅读 62.3s。**是否算可接受（快读/跳过即可 <60s）、或把命格移后/缩短文案 → 待 lead 定**。

---

## 5. 六件事提示与引导出现/消失（全量实测）

`guides` 共 8 条（same key intro 出现 2 次是设计：广场→舆图各一次；其余 6 件各 1 次）：

| t（s） | 模式/键 | 标题/文本摘要 | 消失方式 | 出现→消失 | 一次性写入 | 截图 |
|---:|---|---|---|---:|---|---|
| 189.5 | intro | 第一世·第一年：这是一世的账本… | 点「回舆图·开始第一年」 | 9.8s | introDone | `08-year1-intro-1440.png` |
| 220.7 | intro | 同上（舆图重挂，CTA 变「第一步·游历一年」） | 点 CTA 开游历行动 | 9.8s | introDone | 同左 |
| 309.5 | early3 | 第一段·前三年：第一幕「踏入筑基」…账本第一笔… | 点「看因果」→ 因果面板 × → Esc | 23.5s | earlyClosed | `09-early3-tip-1440.png` |
| 322.7 | tip/ledger（面板内嵌） | 因果账：到期/了结/缓几年/推掉/12 年宽限 | 面板内 × | 随 early3 | done.ledger=1 | `14-ledger-panel-tip-1440.png` |
| 333.0 | tip/actions | 六行动：静修/游历/访友/营生/探秘境/休养各花一年 | 知道了（先测了非阻断：直接点底栏游历开面板，Esc 后提示再现，再点知道了） | 11.0s | done.actions=1 | `10-tip-actions-1440.png` |
| 485.3 | tip/alchemy | 丹道：疗伤丹 1 草药/武火 86%/文火 +8%… | 底栏「去」开炼丹房 → 面板内 × → Esc | 20.7s | done.alchemy=1 | `15-alchemy-panel-tip-1440.png` |
| 506.0 | tip/gift | 人情·送礼：赠礼 3 回/喜 +6/不收 −5/说说话 +2 | × 关闭 | 11.0s | done.gift=1 | `10-tip-gift-1440.png` |
| 517.0 | tip/yujian | 云游：三区 6 条见闻，每条灵石+2/道行+1 | 知道了 | 9.8s | done.yujian=1 | `10-tip-yujian-1440.png` |
| 763.1 | tip/break | 破境：道行 80 冲筑基/稳破 80%/以药助/强行 | 破境面板内 × → Esc | 24.7s | done.break=1 | `16-break-panel-tip-1440.png` |

- 最终 `lingxu.hour.v1`：`{"done":{"ledger":1,"actions":1,"alchemy":1,"gift":1,"yujian":1,"break":1},"introDone":true,"earlyClosed":true}`；无重复提示记录。
- 不挡操作实测（`actions_tip_nonblock`）：浮层 `pointer-events:none`，`elementFromPoint(底栏游历中心)` 返回 `dock-action`（`dock-act recommend`），直接点击成功打开「游历」年度行动面板；Esc 关闭后提示仍在（未被误标已看），再点「知道了」才写入 `done.actions`。
- 面板内嵌提示（因果/丹道/破境）只嵌正文，不盖按钮；点 × 或离开面板后 `hourMarkDone`（`src/scenes.js:736-762`、`3081`）。

---

## 6. 账本 / 回响 / 首小时记忆点时间序

| 卡片/账 | 年龄 | 模拟时间 | 类型 | 账本/结果 |
|---|---:|---:|---|---|
| `lg_med_open` 炉边那碗药 | 18 | 378.0s（6:18） | 账本开头（记忆点） | 选喝药 → `lg_med_chen` due 26（8 年后），`shown:-99` 未回响 |
| `lg_lg_med_chen_0` 陈执事把账本翻到那一页 | 29 | 1500.4s（25:00） | **账本到期回响** | 选择「装作不记得」；未提前抢主线/记忆点 |
| `ch1_coal` 最后一块炭 | 33 | 1855.2s（30:55） | 主线章节签名卡（记忆点） | 选「把炭留给他」→ `lg_coal_sun_give` due 45 |
| `lg_lg_coal_sun_give_0` 一包炭 | 47 | 3041.6s（50:42） | **账本到期回响** | 选择「替他烧一炉（−4 灵石）」 |
| `lg_lend_open` 六块灵石 | 48 | 3134.7s（52:15） | 账本开头 | 选「借他六块」→ `lg_lend_shen` due 54 |
| `lg_night_open` 替他守一夜 | 50 | 3387.6s（56:28） | 账本开头（记忆点） | 选「守到天亮（−1 年）」→ `lg_night_peiqi` due 57 |
| `lg_rub_old_name` / `lg_boy_step_pass` | 41 / 42 | 2411.6s / 2525.3s | 账本新增（断碑刻名/绕过去） | due 56 / 52 |

- 首小时共 **6 笔入账**、**2 条账本到期回响**；**旧事回望 0、世界回声 0、次年短句不计**。
- 回忆点三点：`lg_med_open`（6:18）、`ch1_coal`（30:55）、`lg_night_open`（56:28）全部在 60 分钟内出现；前 30 分钟内只有 `lg_med_open`（`ch1_coal` 30:55 略晚于 30 分）。
- 排序结论：两条回响均发生在对应开链之后，**没有抢在主线/章节/记忆点之前**；世界回声/旧事回望本轮 0 次，是否加保底槽/独立窗口 → 待 lead 定（A-16 P1-6 遗留）。

---

## 7. 玩家可感知的 10 个变化（相对 0.3.1）

> **证据限制**：线上只能访问 0.4.0，仓库没有 0.3.1 全量截图；"before" 列使用 `docs/review/P-20/*-v0.3.0-*` 旧视觉基线或 A-16/F-05 报告里的改前实测文本，**不伪造 0.3.1 截图**。after 均为本卡线上实机截图/JSON。

| # | 玩家能看到的变化 | after 证据（0.4.0 线上） | before 证据（0.3.1 前态/基线） |
|---:|---|---|---|
| 1 | 首局身份层写明「选人这会儿沙漏停着，不折寿元」，且真的停表 | `02-first-run-identity-1440.png`；`src/scenes.js:8261-8267`；`targeted-result.json`（350ms/年 2.1s 仍 16 岁） | A-16 P0-2：身份层背景仍翻年（`docs/handoff/REPORT_A-16.md`） |
| 2 | 第一年只留一层账本引导（「点卡做选择…−1 年」），带唯一主按钮 | `08-year1-intro-1440.png`；`src/scenes.js:802-900` | A-16「无引导」/F-05 改前无首小时引导层 |
| 3 | 前三年目标 + 因果开链提示；「看因果」一步进账本 | `09-early3-tip-1440.png`、`14-ledger-panel-tip-1440.png` | F-05 报告改前：首十分钟口径混入 22 岁后内容，无因果提示 |
| 4 | 六件事各一条一次性提示（六行动/因果/人情/破境/丹道/云游），可关、不挡操作 | `10-tip-actions/alchemy/gift/yujian/break-1440.png`、`15/16`；`src/scenes.js:668-698, 736-762` | F-05 报告：改前无这 6 条；A-16 P1 系列 |
| 5 | 测灵根结果统一下一步（立愿优先，采药标可选），不再和"往南进森林"打架 | `07-spirit-result-1440.png`；`src/scenes.js:3314-3320` | A-16 P1-4：固定写「往南进迷雾森林」与 HUD 立愿冲突 |
| 6 | 窄屏 390/768/820 出现常驻「入门 n/7 · 下一步 + 带我去」，底栏按钮 44px | `30-mobile-390-map-next.png`、`31-tablet-768-map.png`、`32-tablet-820-map.png`、`33-mobile-390-gate-next.png`；`scenes.html:573-579` | A-16 P1-3：≤820 `#btn-guide-step` 隐藏、非舆图无底栏下一步 |
| 7 | 立愿后人物页/近事显示「此生所求 · 结丹（求一个长生）· 还有 31 年 · 道行 14/180」，与 due 50 一致 | `19-bio-after-goal-1440.png`；`bio_panel_after_goal`；`src/scenes.js:10426-10445` | A-16 P1-7：立愿后只能到命簿里找、选前/选后信息弱 |
| 8 | 首年因果第一笔前置：**18 岁 / 6 分 18 秒**就撞到 `lg_med_open`（炉边那碗药），账本面板写清到期/宽限 | `ledger-open-lg_med_open-1440.png`、`18-ledger-panel-1440.png`；`src/life.js:5518-5550`、`src/data_ledger.js:92` | A-16 模型：因果首笔中位 32–43 分钟、首响 47–59 分钟（`REPORT_A-16.md` §3.1） |
| 9 | 账本到期回响在首小时出现 2 条（`lg_lg_med_chen_0` 25:00、`lg_lg_coal_sun_give_0` 50:42），且不抢主线/记忆点 | `echo-lg_lg_med_chen_0.png`、`echo-lg_lg_coal_sun_give_0.png` | A-16：账本首响 47–59 分钟、整世才见（且旧事/世界回声 0） |
| 10 | 标题页 v0.4.0 + 云游首次提示条（「云游 · 御剑已接入主游戏」）与舆图「御剑云游」入口 | `01-title-1440.png`；`index.html:303,320`；`src/scenes.js:2877-2878, 4903` | `docs/review/P-20/p20-s01-title-v0.3.0-1440x900.png`（标题 v0.3.0、无接入提示）；J-01 在 0.3.1 仍属"下一轮余项"（`LEAD_NOTES.md` 0.3.1 段） |

---

## 8. 卡点清单（复现步骤 + 归属建议）

| 编号 | 级别 | 卡点 | 复现步骤（线上 0.4.0） | 证据 | 建议 |
|---|---|---|---|---|---|
| P0-1 | **P0** | 主动年度行动不触发择路保底；`w_pick` 被更高优先级分支挤掉；非游历行动不抽主拍 | 清档 → 启航 → 通过身份/出身/测灵根 → 在舆图连续点「游历」/其他年度行动到 50+ 岁 → `lingxu.save.v1.life.way` 始终 null；或 `lingxu.guide.v2.skipped=true` 再点 2 次年度行动；`window.__guide.wayDue()` 为 true 但不出卡 | `first-hour-timeline.json`（52 岁 way=null、无 w_pick）；`targeted-result.json`；`src/scenes.js:589-601, 1806-1883, 8303-8312`；`src/life.js:5964-5971`；`data_actions.js:127`；`34-skipped-way-idle.png` | 另开修复卡（需碰 `src/scenes.js` 热文件 lane）：①年度行动结算后若 `guideWayDue()` 补 `guideWayCard`（或独立优先槽）②`WAY_PICK` 优先级前移/独立 `wayDue` 槽 ③非游历行动是否也应走主拍 `drawEvent` 由 lead 定 |
| P1-1 | **P1** | 全读口径第一卡 89.6s > 60s，瓶颈是命格三选一 422 字/62.3s | 清档 → 启航 → 身份层读+选 → 命格三选一完整阅读（不跳过）→ 才见出身卡 | `first-hour-timeline.tsv` 前 6 行；`03-fate-pick-1440.png`；`src/scenes.js:8405-8546` | 若要硬保 60s：命格移到出身卡后/首卡后再弹，或压到一屏 3 短句，或默认 15s 可跳过；**待 lead 定** |
| P2-1 | P2 | 立愿四选项选前仍无「目标/期限/进度」 | 19 岁看 `goal_pick`：只有「结丹·求一个长生」等，没有「五十岁前/道行 0/180」 | `11-goal-pick-1440.png`；`goal_pick options`；A-16 P1-7 | 归 W6-04/文本卡或 lead 拍板；选后信息一致已 PASS |
| P2-2 | P2 | 「功德/道行」混用：toast 写功德+15，HUD/行动写道行 | 测灵根 toast「功德 +15 · 分去木灵谷」；HUD「道行 15」；人物页公式解释 | `spirit_result`；`src/scenes.js:3361, 1458, 6452` | 有解释已 PASS；可统一 toast 为「道行 +15（功德 +15）」 |
| P2-3 | P2 | 首小时旧事回望 0 / 世界回声 0（仅 2 条账本到期回响） | 60 分钟单线：`seenIds` 无 `echo_`；只有 `lg_lg_med_chen_0`、`lg_lg_coal_sun_give_0` | `first-hour-timeline.json → finalSave.seenIds`；`src/life.js:6162-6178` | A-16 P1-6 遗留；是否加独立保底窗口 → 待 lead 定 |
| P2-4 | P2 | 首小时 6 个无卡年来自斗法退避（4×1 年）+ 采药失败（2 年），体感像空档 | 主线 4 次「山道·拦路」退避、1 次后山采药失败；无卡年 `[21,26,36,37,38,44]` | `first-hour-timeline.json`（`card_duel` 4 组、`year_result` 原文） | 属玩法风险/策略结果；若首小时节奏要更稳，可评估退避/失败扣年与年牌补位，**非阻断** |
| P2-5 | P2 | 0.3.1 before 截图缺口 | 仓库无 0.3.1 全量截图，仅 P-20 v0.3.0 与 A-16/F-05 文本前态 | §7 | 证据限制；如需严格 before/after 由 lead 提供旧发布树复拍 |

---

## 9. 复跑步骤

### 9.1 实机走查（主跑 + 定向）

环境：本机系统 Chrome 157，正常窗口（**不要用本沙箱 headless**——本环境 headless 走 Cloudflare 308 `.html→无后缀` 会 `ERR_FAILED`，桌面 Chrome 正常；不是游戏缺陷）。以 `--remote-debugging-port=9222` 启动 Chrome 后：

```bash
mkdir -p /tmp/w606
# 主跑：清库、1440×900、从标题→启航→首小时（约 2.5 分钟 wall；输出截图+first-hour-timeline.json）
CDP_PORT=9222 OUTDIR=/workspace/docs/review/w6/W6-06 \
  node docs/review/w6/W6-06/tools/main-run.mjs --minutes=60

# 定向：窄屏 390/768/820、skipped=true 年度行动 vs 沙漏、身份页/卡面计时暂停
# （复用主跑结束后的本地存档；会清库做最后一项身份暂停）
CDP_PORT=9222 node docs/review/w6/W6-06/tools/targeted.mjs
```

脚本输出：`/tmp/w606/main-run-result.json`、`/tmp/w606/targeted-result.json`（副本已在 `docs/review/w6/W6-06/`）；截图路径 `docs/review/w6/W6-06/`。

### 9.2 关键断言可手工复现

1. **择路 P0**：清档新开 → 只点底栏「游历」若干年 → 控制台 `JSON.parse(localStorage['lingxu.save.v1']).life.way` 为 `null`、`window.__guide.wayDue()` 为 `true`、会话 `lingxu.session.v1.card` 从未 `w_pick`；或 `lingxu.guide.v2.skipped=true` 后再点 2 次年度行动；再改用 `/scenes?scene=map&yearms=300` 挂机等翻年（先关掉可能出现的 `lg_lg_boy_step_pass_0`）→ 会弹 `w_pick`。
2. **第一卡 60s**：清档点启航，逐屏量 `#first-run`（91 字）/ `#fate-pick`（422 字）字数；`450字/分 → 62.3s + 14.1s + 6s + 5s + 2.2s = 89.6s`。
3. **身份页暂停**：`/scenes?first=1&yearms=350`，`#first-run` 可见时等 2.1s，`window.__scene.state().life.year` 仍 16；点 `[data-fp-confirm]` 到出身卡后再等 2.1s 仍 16。
4. **窄屏**：在 390/768/820 视口打开 `/scenes?scene=map`（存档处于入门未取材），检查 `#hour-guide` 含「入门 n/7 · 下一步」「带我去」、`#dock-actions` 按钮高度 44、`document.documentElement.scrollWidth === innerWidth`；非舆图 `/scenes?scene=gate` 同样出现下一步行。
5. **六件事**：清空 `lingxu.hour.v1`，走新世到 20 岁；每出现一条检查 `#hour-guide .hg-kicker`，关闭后 `lingxu.hour.v1.done[key]=1`；浮层 `getComputedStyle(#hour-guide).pointerEvents === 'none'`，`document.elementFromPoint(游历按钮中心)` 命中底栏按钮。

### 9.3 支持性引擎复跑

```bash
node scripts/sim-pace.mjs --runs=40 --seed=20261216   # 118 卡 / 65 / 81，空档 0
node scripts/test-first-hour.mjs                      # PASS 88 / FAIL 0 / WARN 1
node scripts/sim-events.mjs 40                        # 0.80 次/年、64.0 次/世、109 种
```

---

## 10. 交付、证据索引与残留待拍板

### 10.1 改动文件（只新增文档/证据，未改源码）

- `docs/handoff/REPORT_W6-06.md`（本报告）
- `docs/review/w6/W6-06/`：31 张实机截图 + 时间轴 JSON/TSV + 定向结果 + 3 个复跑输出 + `tools/{cdp,main-run,targeted}.mjs`

### 10.2 证据索引

| 证据 | 路径 |
|---|---|
| 主跑全量时间轴/卡/引导/备注 | `docs/review/w6/W6-06/first-hour-timeline.json`、`.tsv` |
| 定向复测（窄屏/跳过择路/计时暂停） | `docs/review/w6/W6-06/targeted-result.json` |
| 首屏→首小时关键截图 | `01-title` … `20-final`（见 §2.3、§5、§7） |
| 窄屏截图 | `30-mobile-390-map-next.png`、`31-tablet-768-map.png`、`32-tablet-820-map.png`、`33-mobile-390-gate-next.png` |
| 择路 P0 证据 | `34-skipped-way-idle.png`、`targeted-result.json → skip_*`、`first-hour-timeline.json → finalSave.way` |
| 计时暂停 | `35-identity-pause.png`、`36-origin-card-pause.png`、`targeted-result.json → identity_pause/card_pause` |
| 引擎复跑原始输出 | `sim-pace-40.out.txt`、`test-first-hour.out.txt`、`sim-events-40.out.txt` |

### 10.3 残留待拍板（待 lead 定）

1. **P0 择路保底修复归属**：改 `src/scenes.js`（年度行动后补 `guideWayCard` / 窄屏下一步）和/或 `src/life.js`（`WAY_PICK` 优先级/独立槽）；是否同时让非游历年度行动也走主拍 `drawEvent`（当前 `data_actions.js:127` 仅游历有 `eventPool`）？热文件 lane 需 lead 排期。
2. **60 秒第一卡口径**：是否接受「快读/跳过命格 <60s，全读 = 89.6s」为 PASS，或将命格三选一移到首卡之后/压缩文案？
3. **立愿选前披露（P2-1）**：四选项是否补「目标 + 期限 + 当前进度」一行，归 W6-04 还是 W6-02？
4. **回响结构（P2-3）**：首小时旧事回望/世界回声 0，是否给独立保底槽（A-16 P1-6）还是接受现状？
5. **术语（P2-2）**：是否把测灵根 toast/部分「功德」统一为「道行」（保留公式解释）？
6. **0.3.1 before 截图**：仓库仅 P-20 v0.3.0 旧图；若验收强制 0.3.1 before/after，需要 lead 提供旧发布树补拍。

> 本卡只核不改；不改 `main`、不 push `main`。

### 10.4 远端证据

- 分支：`deliver/W6-06`（基线 `df151f0`）
- 内容提交：`3cce901a1ade2d9e049557fa31fa31cad1cf23dc`（报告 + 证据）；回填提交：`35ebca1cc3af131afc7828cf17ba318d40ef4df3`（本节 docs 回填）
- 推送：`git push -u origin deliver/W6-06` 成功（新建分支，无 403；未 push `main`）
- 远端 HEAD 以 `git ls-remote origin refs/heads/deliver/W6-06` 为准（回填时实测为 `35ebca1cc3af131afc7828cf17ba318d40ef4df3`，之后仅多本次文档措辞提交）
