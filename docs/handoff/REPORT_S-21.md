# REPORT_S-21 · 首世 60–90 分钟节拍表 + Demo 脚本 v2

- 卡：S-21 ｜ 轨：S（设计 / Demo 导演脚本） ｜ 分支：`deliver/S-21`
- 基线：`origin/main` @ `e2a579f`（2026-12-16 开工 `git fetch origin && git reset --hard origin/main` 确认）
- 交付文件：
  - 新增 `docs/handoff/S-21-first-life-beats.md`（314 行，7,762 个汉字）
  - 更新 `docs/lore/demo-script.md`（顶部加 2 行 S-21 指针，其余 S-12 原文一行未动）
  - 本报告 `docs/handoff/REPORT_S-21.md`
- 范围：只写文档；`src/`、`scripts/`、HTML/CSS、存档键、`package.json` 零改动；未跑 build / vite / release-check / publish.sh。

## 给用户的三行话（请用户转给 lead）

- 交了：`docs/handoff/S-21-first-life-beats.md`（首世 60–90 分钟逐分钟节拍 + Demo v2 28 分钟截取 + 隐藏系统清单）和 `docs/lore/demo-script.md` 顶部指针；`deliver/S-21` 分支 + 共享盘 bundle。
- 自检：本文自检 **28 PASS / 0 FAIL**；`validate-content` ERROR 0 WARN 2；`test-first-hour` 88 PASS / 0 FAIL / 1 WARN；`test-endings` 41 PASS / 0 FAIL；`sim-events 40`、`density-report` 已复跑；`src/` 零改动。
- 想请 lead 定：① S-12 保留为导演细节还是整篇替换；② Demo 标准版是否保留全部三件新玩法（本文 28 分钟含炼丹+斗法+寻物）；③ G-06/F-08 是否把 `lg_med_open` / `lg_night_open` 压到 ≤25 / ≤26 岁（否则 41 岁后仍会搁账）；④ K-18 是等 G/I 卡合入后开工，还是先做基础版把四拍挂开关。

## 1. 文档结构（卡面要求对照）

| 卡面要求 | 落在本文哪节 | 内容 |
|---|---|---|
| 首世 60–90 分钟节拍表 | §2、§4 | 时间预算 74–87 分钟（快 60–65 / 中速 74–78 / 慢 90）；21 行逐分钟表从 0:00 连续到 90:00，无断档 |
| 3 记忆点 | §3 S21-B2/B3/B5，§4 | `ch1_coal` 19 岁炭房；`lg_med_open` 20 岁陈执事药；`lg_night_open` 22→23 岁裴七守夜；含账 id、到期年、不能串的分支文本 |
| 首回响 | §3 S21-B9，§5 | 28 `med`「陈执事把账本翻到那一页」/ 29 `night`「裴七来还那一夜」/ 31 `coal`「一包炭」；把 `echoNext` / `echoCardFor` / `worldEchoFor` / `ledgerEventFor` 分开记 |
| 首个斗法 | §3 S21-B6，§4 | 24 岁 `foe_outer` 同门试剑（气血 7 / 攻 2），3–5 回合，2–3 分钟；`ch1_coal` 之前不触发；输了只伤不回收进度 |
| 首次炼丹 | §3 S21-B4，§4 | 21 岁回气丹：云雾草 ×2、寿元 −1 年、文火 98% / 武火 88% / 猛火 63% / 三煨 2 年 98%（数值全照 S-20） |
| 首次寻物 | §3 S21-B8，§4 | 25 岁后山 `back` 山坳 5 步、3–5 分钟；空药囊 + 断剑穗；信物进 `l.shijing.tokens`；半份换 `t_chiyan` |
| 第一幕末 | §3 S21-B7，§4 | 当前 `ACTS` 16–24：`s04_bigmeet` 23 → `q2_55_dog` 24 → `s05_oldman` 25 进第二幕；G-11 改五幕时保留这三张岁数 |
| 结局钩子 | §3 S21-B13/B14，§6.2 | 正世 63 `s16_names` / 69 `s17_well` / 75 `s18_last`；Demo 只做「多年以后」闪前，不调用真实选项、不写 `next_* / well_* / last_*`、不调用 `endingOf` |
| Demo 截取点 | §6.2、§6.3 | **28 分钟标准版**；逐岁截取表 + 0:00–28:00 逐分钟表 + 结束页 v2 文案 + 分支/断言 |
| 隐藏系统清单 | §6.6 | 12 行：多周目/成就/存档、剑狱、风回原、后山另四景、道侣/大战/雷劫、道纹悟道、图鉴/宗门/神功、HUD 数值、年度行动全套、付费弹窗等 |
| 给 K-18 | §6、§8 | 9 条新增断言、依赖时序、与 S-12 的分工、缺口表 |

## 2. 当前 main 实测（不抄旧快照）

复跑命令与真实输出（完整原文见 §4）：

| 指标 | 复跑命令 | 2026-12-16 实测 |
|---|---|---:|
| 事件 / 心事 / 账本开头 / 回响链 / 人物 | `node scripts/validate-content.mjs` | 637 / 265 / 42 / 46 / 44；ERROR 0 · WARN 2 |
| 主线 / 章 / 章节签名卡 / 周砚卡 / 幕 / YEAR_POOL | `node -e` 读 `src/life.js`、`src/data_chapters.js` | 54 / 4 / 4 / 4 / 4 / 14 |
| 首小时脚本 | `node scripts/test-first-hour.mjs` | 88 PASS · 0 FAIL · 1 WARN（Ⅲ-7 陈执事 41 岁后搁账） |
| 自然切片（12 种子 × 2 次/年 × 60 年） | 同上 Ⅲ | 唯一卡 54–76（中位 63）；`ch1_coal` 12/12（21–36 岁）；`lg_med_open` 12/12（22–41，中位 28，12/12 搁账）；`lg_night_open` 12/12（22–46，中位 32）；首次账本回响 31–48 |
| 结局脚本 | `node scripts/test-endings.mjs` | 41 PASS · 0 FAIL |
| 事件模拟 | `node scripts/sim-events.mjs 40` | 80 年 0.80 次/年、共 64.0 次；事件种类 109–111（抽样波动） |
| 密度对照 | `node scripts/density-report.mjs --seed=7 --end=60` | 18–60 岁抽 39 张、唯一 38 张、约 6,133 字；中速 18.8 分钟（单路线只抽卡） |
| 另一自测：完整抽卡寿命 | `/tmp/measure-s21.mjs`（12 种子，2 次/年，贪心选账，不含面板） | 抽卡 60–70 张；卡面选项 60–70 次；汉字 5,556–14,302（中位 10,595）；中速估 20.6–40.7 分钟（中位 31.5） |

**为什么需要本文而不是照抄 S-12**：S-12 的 25 分钟 Demo 是三记忆点 + 跳岁导演，当时没有 G-01..G-05 的年度行动/短局斗法/四档丹道/寻物/命格；S-21 要接的是 0.4.0 的 60–90 分钟首世。当前 main 的自然首世仍只有 54–76 张卡、31–48 岁才见首个回响、`med` 12/12 世 41 岁后搁账，所以本文同时给出「目标节拍」与「差距表（§8）」，没有把未合入的 G/I 卡写成已完成。

## 3. 与 S-19 / S-20 / S-12 / S-14 的避撞与分工

- **S-19（共享盘 `S-19/S-19-fun-design.md`，20 条）**：本文不重写 20 条，只在节拍里引用落点：S19-01/02/15 进斗法（§3 B6）、S19-03/18/19 进年度行动（§4）、S19-05/11 进炼丹（§3 B4）、S19-13 进命格三选一（§3 B1 / §6.3）、S19-17 进后山换宝（§3 B8）、S19-20 进渡劫演出（§3 B12）。没有新增 20 条之外的爽点清单。
- **S-20（共享盘 `S-20/S-20-gameplay-spec.md`，五系统规格）**：所有新系统数值、id、API、状态字段、UI 线框一律照 S-20，不另立一套：回气丹 88% 等火候数、12 对手 id、寻物 `back` 5 步、信物三件与半份换宝、命格 12/道纹 12、`trial_duel.js`/`alchemy.js`/`shijing/trial.js`/`fates.js` 文件名都来自 S-20 §0.3。若 S-20 的待定项（`duel.js` 撞名、`data_fate.js` 撞名、火候档名）后续被 lead 改动，本文相应引用的 id 需跟 S-20 一起改。
- **S-12（`docs/lore/demo-script.md`）**：保留为导演状态/固定种子/跳岁检查/异常分支/7 条断言；S-21 v2 覆盖时间轴、截取点、新系统四拍。已在 `demo-script.md` 顶部加指针，明确冲突时的优先级（时间/截取/新系统 → S-21；数值/API → S-20；导演状态与断言 → S-12）。S-12 原文未删改。
- **S-14 首小时引导**：不改逐句提示，只把 0–25 分钟的事件与它对齐；本文没有新增教程系统。
- **命名红线**：沿用 S-19 §0.3 与 S-20 §7.2 的称谓表，没有新增 NPC、场景、货币、物品 id、结局 key 或存档键；只在现有 `lingxu.demo.save.v1` 上给 Demo 设计保证；`s19_heir` 一律写全名，与任务编号 S-19 区分。

## 4. 自检原始输出

### 4.1 文档自检脚本（`/tmp/check-s21.mjs`，未入库）

```text
$ node /tmp/check-s21.mjs
✓ 锚点/词条: 3 记忆点 
✓ 锚点/词条: 记忆点一 
✓ 锚点/词条: 记忆点二 
✓ 锚点/词条: 记忆点三 
✓ 锚点/词条: 首回响 
✓ 锚点/词条: 首个斗法 
✓ 锚点/词条: 首次炼丹 
✓ 锚点/词条: 首次寻物 
✓ 锚点/词条: 第一幕末 
✓ 锚点/词条: 结局钩子 
✓ 锚点/词条: Demo 截取点 
✓ 锚点/词条: 隐藏系统清单 
✓ 锚点/词条: lingxu.demo.save.v1 
✓ 第4节分钟行数 ≥15 21
✓ 分钟从 0:00 起 0
✓ 分钟到 90:00 止 5400
✓ 分钟行无断档 
✓ 引用 main 现有卡/账 id 全部存在 
✓ S-20 新系统 id 均能在 S-20 原文对上 
✓ 禁用词 0 
✓ 当前实测数字写入 
✓ 首小时切片实测区间写入 
✓ 未抄旧快照 588/183/49 
✓ 汉字 ≥ 5000 7762
✓ demo-script 顶部有 S-21 指针 
✓ src/HTML/CSS 零改动 
✓ Demo 逐分钟表 0:00–28:00 连续 12行 末1680
✓ 隐藏清单 ≥8 行 12

=== 汇总 ===
PASS 28 · FAIL 0; 汉字 7762
```

### 4.2 内容与回归脚本（当前 main，有改动前后均只读）

```text
$ node scripts/validate-content.mjs
事件 637 · 心事 265 · 账本开头 42 · 回响链 46 · 人物 44
   [PASS] 637 项 · id 唯一 637 / 标题重复 1 · 错误 0 · 提示 1
   [WARN] EVENTS — 标题重复 2 次：「丹房起火」
   [WARN] LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔（brief 建议 ≥2）
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/test-first-hour.mjs
PASS Ⅰ-10 19 岁一定摆出 ch1_coal · ch1_coal
PASS Ⅰ-24 主线第一幕是 s01_gate · s01_gate@16
PASS Ⅲ-1 全程 HUD 关键状态合法（无 NaN / 越界 / 账目不一致） · 12 世逐拍校验通过
PASS Ⅲ-2 每世都撞上主线入口 · 首幕 17–17 岁
PASS Ⅲ-3 首次回响 ≥90% 世间面（100%） · 首次 31–48 岁
PASS Ⅲ-4 每世至少开出一笔账 · 账面 25–30 笔
PASS Ⅲ-5 单世见过 ≥20 张不同事件卡（D-3 目标是 45） · distinct 54–76 · 中位 63
三个记忆点命中：ch1_coal 12/12（100%，首见 21–36 岁）；lg_med_open 12/12（100%，首见 22–41 岁，中位 28）；lg_night_open 12/12（100%，首见 22–46 岁，中位 32）
PASS Ⅲ-6 炭房记忆点 ≥80% 世界面（100%） · 首见 21–36 岁
WARN Ⅲ-7 陈执事记忆点在自然排期里不可靠 · 100% 世见到开头，其中 12 世在 41 岁离山后被搁账；开场年岁 22–41
PASS Ⅲ-8 裴七记忆点 ≥80% 世界面（100%） · 首见 22–46 岁
================ 汇总 ================
PASS 88 · FAIL 0 · WARN 1
首小时脚本化验收通过（WARN 项按报告口径交 lead 定，不算 FAIL）。

$ node scripts/test-endings.mjs
...（41 条 PASS）
===== 41 PASS / 0 FAIL =====

$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
事件种类 110，最多：o_pick×480 goal_pick×480 ch1_coal×40 ch2_rub×40 ch3_boy×40 lg_lend_open×40

$ node scripts/density-report.mjs --seed=7 --end=60
记录 18-60：有卡 39 年，抽卡空档 0 年，行动占用 3 年，异常未记 1 年
唯一卡=38 重复=1（重复率=2.6%）
卡 39 张 · 标题 173 · 正文 3416 · 选项 1208 · 结算 1336 · 合计 6133 字
中（450 字/分，6s 决策 + 2s 转场）：18.8 分钟
```

> 说明：`sim-events 40` 三次抽样的事件种类为 109 / 110 / 111，`density-report` 的合计字数在 6,133–6,143、18.8–18.9 分钟间浮动（脚本内部还有随机世界钟）；本文与报告取实测区间并注明。

### 4.3 另一自测（完整抽卡寿命，`/tmp/measure-s21.mjs`，未入库）

```text
runs 12
years range 69 73 median 69
cards(抽卡次数) range 60 70 median 68
distinct cards range 60 70 median 68
decision points(card opts) range 60 70 median 68
chars per life median 10595 range 5556 14302
minutes fast median 21.7 mid median 31.5 slow median 48.3
```

口径：12 种子（9001 起，每 137 一个），16 岁起、每年 2 次抽卡（路线按 S-14：`plaza/forest/library/alchemy/gate/sword/plaza/map` 轮换 + `map`），每次有记账选项就接账，否则点第一项；只走 `drawEvent` 与 `applyOption`，不含年度行动面板、斗法、炼丹、后山、命簿翻看。走到寿终会把少部分样本拉到 85–89 岁（丹药/事件续寿），所以本文统一按 0.4.0 的 16→76 岁（60 个年头）口径排，不拿 85–89 当首世标准。

### 4.4 范围检查

```text
$ git diff --stat
 docs/lore/demo-script.md | 2 ++
 1 file changed, 2 insertions(+)
（新增文件：docs/handoff/S-21-first-life-beats.md、docs/handoff/REPORT_S-21.md）
```

`src/`、`scripts/`、HTML/CSS 零改动；`node --check` 不适用（未改 JS）；未跑 build / vite / release-check / publish.sh；未提交 token / keystore / 大图。

## 5. 待 lead 定 / 风险

1. **S-12 定位**：本文保留 S-12 全文作导演细节，只在 `docs/lore/demo-script.md` 顶部加指针；若 lead 希望整篇换成 v2，需要另开一版合并。
2. **Demo 时长口径**：本文 28 分钟标准版含炼丹（2 分）+ 斗法（3 分）+ 寻物（4 分）；若发行坚持 22–25 分钟，建议砍「首次寻物」移到 30 分钟宽松版。
3. **前 25 年排期**：`med` / `night` 要 20 / 22 岁开链；若 G-06 只能做到中位 28 / 32，正世仍会出现 41 岁后搁账，Demo 只能靠导演固定。需 lead 定 `LEDGER_OPENER_GAP`、`med` 保底与 `ch1_coal` 19 岁的具体改法（F-08/F-09 范围）。
4. **K-18 依赖时序**：当前 main 上 G-01..G-05 / I-05 未合入；K-18 要么等合入后按 §6 验收，要么先做 S-12 基础版，把斗法/炼丹/寻物/命格四拍做成「缺模块即隐藏并写正式版可玩」的开关。
5. **G-11 五幕命名**：`DISPATCH` 写五幕（山门/内门/山底/井口/台上），当前 `ACTS` 是 4 幕、`CHAPTERS` 是 4 章；本文第一幕末按当前 `ACTS` 16–24 与 `s04_bigmeet` 23 / `q2_55_dog` 24 / `s05_oldman` 25 写，G-11 改幕界时只改幕名，不改这三张卡岁数。
6. **S-20 待定撞名**：`trial_duel.js` vs 现有 `duel.js`、`fates.js` vs 现有 `data_fate.js`、火候四档名等以 S-20 §9 为准；S-21 的引用会跟 S-20 一起变。
7. **未实机验证**：本文所有分钟是脚本读数 + 阅读模型估算，不是真人实测；真实首世 60–90 分钟、Demo 28 分钟需 K-18 / A-26 实机复核。

## 6. 改动文件清单 / 未做

- 新增：`docs/handoff/S-21-first-life-beats.md`
- 新增：`docs/handoff/REPORT_S-21.md`
- 修改：`docs/lore/demo-script.md`（顶部 2 行 S-21 指针）
- 未做：不改 `src/`、`scripts/`、HTML/CSS、存档键；不新建 `demo.html` / `?demo=1` / `scripts/build-demo.mjs`（K-18 范围）；不跑构建/发布。
- 交付坐标（bundle / SHA / sha256）：见共享盘 `S-21/SELFTEST.txt` 与给用户的最终汇报。
