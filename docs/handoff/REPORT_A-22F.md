# REPORT_A-22F · 修 A-22 三项问题（试炼侧键迁移 / 导出带侧键 / 空 folk 崩溃）

> 基线：`deliver/A-22` @ `e46486f`（父提交 `deliver/K-19V` @ `8923f25`）
> 分支：`deliver/A-22F`（基于 `e46486f`）
> 范围：只改 A-22F 卡面三条 + 回归用例与证据；未改 A-21F，未跑 `build-*` / `vite` / `release-check` / `publish.sh`，未部署。
> 日期：2026-12-17

## 0. 结论

三条全部修复，且原有行为不回归：

1. **P1 缺侧键迁移**：缺 `lingxu.trial.marks.v1` 时不再用空侧键覆盖主档；从旧 `life.grants`（无 grants 时从 `life.trial` 折算）反推印记写入侧键，同一世保留旧 `life.trial` / `life.grants` 原值。A-22 夹具 ⑤ 实测 `life.trial=6`、`grants.sword=2`、`grants.abyss=1`、`grants.trial=0` 全阶段保留（修复前为 `6→0 / 2→0 / 1→0`）。
2. **P2 导出/槽位/备份丢侧键**：导出升版为 `{format:"lingxu.save.bundle", exportVersion:2, save, sidecars}`，一次带齐 `lingxu.codex.v1` / `lingxu.ach.v1` / `lingxu.relic.v1` / `lingxu.trial.marks.v1`；旧版纯主档导出仍可导入；导入/读档恢复侧键按合并（并集/较大值）而非覆盖；槽位与自动备份同样保存并合并侧键。
3. **P2 空 folk 崩溃与吞异常**：`worldReady=1` 且 `folk=[]` 时 `initWorld` 按 seed 补齐 7 人；`folkTick` 潮汐取人前加空数组守卫；`worldTick` 子步骤不再把 `TypeError / ReferenceError / RangeError` 这类代码级错误吞成 `console.warn`，改为 `console.error` 后抛出。

验证结果：**A-22 矩阵 18/18 PASS**；**新增 A-22F 用例 3/3 PASS**；**十二项门禁 exit 0 全绿**；6 个修改源码文件 + 新测试脚本 `node --check` 全过。

## 1. 三项修复与证据

### 1.1 P1 数据丢失：缺 `lingxu.trial.marks.v1` 时清零旧 `life.trial` / `life.grants`

- 问题根因（基线）：`src/scenes.js:619-620` 开场 `syncLifeTrial(state); save();`；`src/trial_marks.js:140-167`（基线行号）在侧键缺失时 `readStore()` 返回 `at=0 / marks 全 0`，随后 `l.grants={0,0,0}`、`l.trial=0` 并写盘。
- 修法（`src/trial_marks.js`）：
  - `readStore()` 增加 `present` 标记，区分「侧键真的不存在」与「侧键存在且 at=0」（`src/trial_marks.js:55-66`）。
  - 新增 `marksFromBonus()`：只有旧 `life.trial`、没有 `life.grants` 时，按同一折算表（剑狱 ×1.2 / 心渊 ×1 / 试剑坪 ×1.5，0..24）反推最接近且不超上限的印记；`legacyMarksFromLife()` 优先读取旧 `life.grants` 的 `sword/abyss/trial` 层级（`src/trial_marks.js:141-171`）。
  - `syncLifeTrial()` 在 `legacy`（缺侧键）时反推印记并写入侧键；同一世分支（`legacy || store.at===0 || store.at===bornAt`）对 `life.grants` / `life.trial` 取 `max(旧值, 新折算)`，只能补高不能清零；只有 `store.at !== bornAt`（真正换世）才归零（`src/trial_marks.js:174-218`）。
- 实测（A-22 夹具 ⑤，`deliver/A-22F/matrix-6x3.json` 的 `05-pre-g01 [load]`）：
  - 修复前（A-22 报告 §4/§5）：`changed=6`，前 3 条为 `life.trial 6→0`、`life.grants.sword 2→0`、`life.grants.abyss 1→0`。
  - 修复后：`changed=3`，仅剩 3 条立绘补全（`life.folk[0..2].file ''→*.webp`），不再包含 trial/grants。
  - 字段实测：`legacy.trial = 6`；`legacy.grants = {"sword":2,"abyss":1,"trial":0}`；新写侧键 `trialMarks = {"at":1700000000500,"marks":{"sword":2,"abyss":1,"trial":0}}`；`trialRes.bonus = 6`；`reload stateLost=0 stateChanged=0`。
  - 新用例 `scripts/test-a22f.mjs` A：连续两次 `syncLifeTrial` 后仍为 `trial=6 / grants.sword=2 / grants.abyss=1`（防止下一次打开又被折算回 3）。

### 1.2 P2 导出丢数据：导出/导入、槽位、备份只带 `lingxu.save.v1`

- 导出格式升版（`src/save-keys.js:31-33,258-269`）：
  - 常量：`SIDECAR_KEYS = [lingxu.codex.v1, lingxu.ach.v1, lingxu.relic.v1, lingxu.trial.marks.v1]`、`EXPORT_FORMAT = 'lingxu.save.bundle'`、`EXPORT_VERSION = 2`。
  - `exportSaveText(data)` 输出 `{ format, exportVersion:2, save:data, sidecars:{四条侧键} }`；`sidecars` 由 `collectSidecars()` 从当前 localStorage 读取（`src/save-keys.js:136-146`）。
  - `parseSaveJSON(text)` 同时接受新封套与旧版纯主档 JSON：旧导出无 `format` 时仍按原路径解析并返回 `{data}`；新封套返回 `{data, sidecars}`（`src/save-keys.js:271-289`）。
- 导入合并而非覆盖（`src/save-keys.js:149-256`）：
  - 百册 `mergeCodex`：各分类 `cat/id` 取较大计数、`seeds/finished/endings` 取并集/较大值、`totalYears` 取较大值、`lifeNew` 按 seed 取并集。
  - 成就 `mergeAch`：`unlocked` / `endings` / `seeds` 并集取较大值，`ended` 按世并集，`stats` 各计数取较大值。
  - 遗泽 `mergeRelic`：本机已有遗泽时保留本机，不被导入覆盖。
  - 试炼印记 `mergeTrialMarks`：同一 `at` 三枚印记取较大值；`at` 与导入主档 `bornAt` 一致时合并，避免把本机别的世的印记抹掉。
  - `mergeSidecars()` 只处理白名单四键，坏对象丢弃，不拖垮导入。
- 各入口接线：
  - 主体存档台：`src/saves.js:66-81`（写回槽位保留 sidecars）、`src/saves.js:87-95`（存槽位快照 `collectSidecars()`）、`src/saves.js:105-119`（读槽位后 `mergeSidecars`）、`src/saves.js:121-135`（恢复备份后合并）、`src/saves.js:138-150`（导入后合并）；按钮文案同步说明带百册/成就/遗泽/印记。
  - 主体旧存档面板/链接：`src/scenes.js:390-403`（存档链接支持新封套并合并侧键）、`src/scenes.js:8209-8227`（`saveText` 导出封套、`importSaveText` 导入后合并）、`src/scenes.js:8977`（旧槽位保存带 sidecars）、`src/scenes.js:9274-9292`（旧槽位/备份读取后合并）、`src/scenes.js:9301`（存档台 `getData` 返回主档本体，避免把封套当主档存进槽位）。
  - 标题页「带走/接回命簿」：`src/main.js:19,221` 导入成功后合并侧键。
  - 存储层：`src/save-keys.js:304-327`（备份列表带 sidecars）、`src/save-keys.js:344-360`（自动备份快照 sidecars，同主档但侧键变了也会留新备份）、`src/save-keys.js:416-434`（槽位清洗保留 sidecars）、`src/save-keys.js:487-520`（坏档从备份/槽位恢复时合并 sidecars）。
- 新用例 `scripts/test-a22f.mjs` B 实测：新导出格式/版本与四侧键齐全；目标机已有百册/成就/遗泽/印记时导入后 `codex.cats.people.shen` 取大、`recipes.r_local` 与 `seeds.seedA/seedB` 并集保留，成就 `root` 与 `first_year` 并存，本机遗泽不被覆盖，印记逐项取大；旧版 `JSON.stringify(save)` 仍可被 `parseSaveJSON` 导入；槽位与备份均携带侧键。

### 1.3 P2 崩溃：`worldReady=1` 且 `folk=[]` 时 `folkTick` 读 `thief.name` 抛 TypeError 被吞

- 空数组守卫（`src/life.js`）：
  - `initWorld` 的 `worldReady` 分支补全条件由 `!Array.isArray(l.folk)` 改为 `!Array.isArray(l.folk) || !l.folk.length`（`src/life.js:8605`），空数组也按 seed 重建 7 位山里人。
  - `folkTick` 甲子潮汐取 `thief` 前增加 `Array.isArray(l.folk) && l.folk.length` 及 `thief && thief.name` 守卫（`src/life.js:9119-9127`）。
- 不吞关键错误（`src/life.js:734-771`）：
  - 新增 `runWorldStep(name, fn, state)`：`TypeError / ReferenceError / RangeError` 先 `console.error('worldTick/<name> failed', err)` 再原样 `throw`；其它普通数据异常仍 `console.warn` 并跳过该子步骤，不拖垮整年结算。
- 新用例 `scripts/test-a22f.mjs` C 实测：`worldReady=1, folk=[]` 经 `initWorld` 后 `folk.length > 0` 且 `worldTick` 不抛；注入 `folk[0].state` getter 抛 `TypeError('injected folk failure')` 时 `worldTick` 必须 `throws` 且 `console.error` 至少记录 1 次（旧实现会吞成 warn）。

## 2. 验证

### 2.1 A-22 18 格矩阵复跑（`deliver/A-22F/audit-run.out`）

在修复分支直接复跑 A-22 原脚本与 6 个夹具（复制到 `deliver/A-22F/`）：

```text
===== A-22 存档兼容矩阵 · 6 夹具 × 3 动作 =====
PASS 01-earliest [load] · checks=18/18 changed=0 lost=0 filled=240 errors=0
PASS 01-earliest [settle] · checks=12/12 death=none errors=0
PASS 01-earliest [reload] · checks=12/12 stateLost=0 stateChanged=0 errors=0
PASS 02-ledger-no-codex [load] · checks=15/15 changed=1 lost=0 filled=238 errors=0
PASS 02-ledger-no-codex [settle] · checks=8/8 death=none errors=0
PASS 02-ledger-no-codex [reload] · checks=8/8 stateLost=0 stateChanged=0 errors=0
PASS 03-old-craft-fate [load] · checks=27/27 changed=1 lost=0 filled=72 errors=0
PASS 03-old-craft-fate [settle] · checks=27/27 death=none errors=0
PASS 03-old-craft-fate [reload] · checks=27/27 stateLost=0 stateChanged=0 errors=0
PASS 04-old-fu-progress [load] · checks=16/16 changed=3 lost=0 filled=92 errors=0
PASS 04-old-fu-progress [settle] · checks=15/15 death=none errors=0
PASS 04-old-fu-progress [reload] · checks=15/15 stateLost=0 stateChanged=0 errors=0
PASS 05-pre-g01 [load] · checks=11/11 changed=3 lost=0 filled=90 errors=0
PASS 05-pre-g01 [settle] · checks=10/10 death=none errors=0
PASS 05-pre-g01 [reload] · checks=10/10 stateLost=0 stateChanged=0 errors=0
PASS 06-pre-g10 [load] · checks=25/25 changed=3 lost=0 filled=44 errors=0
PASS 06-pre-g10 [settle] · checks=24/24 death=bound errors=0
PASS 06-pre-g10 [reload] · checks=24/24 stateLost=0 stateChanged=0 errors=0

合计：18 PASS / 0 FAIL（18 格）
```

矩阵摘要：`deliver/A-22F/matrix-6x3.json` 的 `summary = {"fixtures":6,"actionsPerFixture":3,"cells":18,"pass":18,"fail":0}`；`matrix-6x3.tsv` 18 行。夹具 ⑤ 唯一变化：`changedOriginal 6 → 3`，3 条均为 `life.folk[*].file` 立绘补全。

### 2.2 新增用例（`scripts/test-a22f.mjs`，输出 `deliver/A-22F/test-a22f.out`）

```text
PASS A 缺侧键：夹具 ⑤ 的 trial 6 / grants.sword 2 / grants.abyss 1 原值保留并补写侧键
PASS B 导出升版带四侧键；导入合并而非覆盖；旧导出仍可导入；槽位/备份带侧键
PASS C worldReady=1 且 folk=[] 不崩；TypeError 等关键错误不被 worldTick 吞成 warn

===== 3 PASS / 0 FAIL =====
```

### 2.3 十二项门禁（`deliver/A-22F/gates-summary.tsv` 与 `deliver/A-22F/gates/*.log`）

| 门禁 | 退出码 | 原始摘要 |
|---|---:|---|
| `validate-content` | 0 | `汇总：ERROR 0 · WARN 2` / `全绿：内容校验通过` |
| `test-ledger` | 0 | `===== 222 PASS / 0 FAIL =====` |
| `test-duel` | 0 | `===== 115 PASS / 0 FAIL =====` |
| `test-alchemy` | 0 | `===== 125 PASS / 0 FAIL =====` |
| `test-shijing` | 0 | `===== 125 PASS / 0 FAIL =====` |
| `test-fates` | 0 | `===== 87 PASS / 0 FAIL =====` / `命格验收通过。` |
| `test-codex` | 0 | `===== 80 PASS / 0 FAIL =====` |
| `test-actions` | 0 | `===== 75 PASS / 0 FAIL =====` / `年度行动验收通过。` |
| `test-first-hour` | 0 | `PASS 88 · FAIL 0 · WARN 1`（Ⅲ-7 既有 WARN） |
| `test-endings` | 0 | `===== 41 PASS / 0 FAIL =====` |
| `test-save` | 0 | `===== 15 PASS / 0 FAIL =====` |
| `check-chain` | 0 | `OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）` |

### 2.4 `node --check`

`src/trial_marks.js`、`src/save-keys.js`、`src/saves.js`、`src/scenes.js`、`src/main.js`、`src/life.js`、`scripts/test-a22f.mjs` 全部通过（`NODE_CHECK_ALL_OK`，exit 0）。

## 3. 修改文件

| 文件 | 改动 |
|---|---|
| `src/trial_marks.js` | 侧键存在标记；缺侧键从 `life.grants` / `life.trial` 反推；同一世对 `life.trial/grants` 取 max 保留 |
| `src/save-keys.js` | 导出封套 v2 + 四侧键；新旧导入解析；侧键合并；槽位/备份保存与恢复携带侧键 |
| `src/saves.js` | 存档台槽位/备份/导入应用侧键并保留 sidecars；界面文案更新 |
| `src/scenes.js` | 主体旧面板/链接/导入应用侧键；槽位保存改为主档本体 + sidecars；存档台 getData 返回主档本体 |
| `src/main.js` | 标题页接回命簿导入后合并侧键 |
| `src/life.js` | 空 folk 补齐与潮汐守卫；worldTick 子步骤关键错误不吞 |
| `scripts/test-a22f.mjs` | 新增 A/B/C 三条回归用例 |
| `deliver/A-22F/**` | 矩阵复跑脚本/夹具/结果、门禁日志、新用例输出 |

## 4. 交付

- 分支 `deliver/A-22F`：代码修复提交 `a1f7585` + 本报告提交（branch HEAD）。
- 共享目录 `/trae/shared/agv2_f15dc815ec75bb45107e3bf6787ec4890bc54a10/A-22F/`：
  - `A-22F.bundle`（`deliver/A-22F` 含基线父提交）
  - `REPORT_A-22F.md`
  - `audit-save-matrix.mjs` / `fixture-01..06.json` / `matrix-6x3.json` / `matrix-6x3.tsv` / `audit-run.out`
  - `test-a22f.mjs` / `test-a22f.out`
  - `gates-summary.tsv` / `gates/*.log`
  - `SHA256SUMS.txt`
- token 未写入任何文件/报告/`.git/config`/日志。
- push 状态：**403，已停手未重试**。原始结果（`push.log`）：
  `remote: Permission to Hangee-AI/xiuxian-assist.git denied to Hangee-AI.` / `The requested URL returned error: 403`。交付以本目录 bundle 为准。
