# LX-INT8 合流冲突清单

- 集成分支：`lingxu/integration`
- 起点（基线）：`71f7d3a`（LX-INT7 文档收尾提交）
- 合入输入：A-22F `a9d8161`（`deliver/A-22F`；代码修复 `a1f7585`，其父 `e46486f` = A-22 文档提交）
- 合流提交：`e872218`（`Merge remote-tracking branch 'refs/remotes/a22f/deliver/A-22F' into lingxu/integration`）
- 合并基点：`8923f25`（K-19V，A-22 所基于）→ 集成线此后推进到 `71f7d3a`（含 A-21F 合流 `da9ee76` 与 LX-INT6/7 文档提交）
- Git 文本冲突：**0 文件 / 0 处**（`git merge --no-ff` 自动合并 `src/life.js`、`src/scenes.js`，其余文件直接合入）
- 运行时差异（`git diff --stat 71f7d3a e872218 -- src scripts`）：**7 files changed, 490 insertions(+), 65 deletions(-)**

## 1. 输入文件清单（A-22F `e46486f..a1f7585` + `a9d8161`）

运行时/测试改动 7 文件：
- `src/trial_marks.js`（72 行）：侧键存在标记 `present`；缺侧键时从旧 `life.grants` / `life.trial` 反推印记（`marksFromBonus` / `legacyMarksFromLife`）；同一世对 `life.grants` / `life.trial` 取 max，只有换世才归零
- `src/save-keys.js`（205 行）：导出升版 `{format:"lingxu.save.bundle", exportVersion:2, save, sidecars}` 带四侧键；`parseSaveJSON` 兼容旧导出；`mergeSidecars` 合并而非覆盖；槽位/备份保存与恢复携带 sidecars；`backupCurrentSave` 同主档但侧键变化时也留新备份
- `src/saves.js`（13 行）：存档台槽位/备份/导入应用并保留 sidecars；文案更新
- `src/scenes.js`（15 行）：旧存档面板/链接/导入合并侧键；槽位保存改为主档本体 + `sidecars`；`panelSaves.getData` 返回主档本体
- `src/main.js`（3 行）：标题页「接回命簿」导入后 `mergeSidecars`
- `src/life.js`（60 行）：`runWorldStep` 不吞 `TypeError/ReferenceError/RangeError`；`initWorld` 空 `folk` 补人；`folkTick` 潮汐取人守卫
- `scripts/test-a22f.mjs`（新增 187 行）：A/B/C 三条回归用例

文档/证据新增：`docs/handoff/REPORT_A-22F.md`、`deliver/A-22F/**`；父提交 `e46486f` 带来的 `deliver/A-22/**`。

A-22F **未改** `scripts/release-check.mjs`。

## 2. 集成线既有改动（`8923f25..71f7d3a`）重叠复核

集成线自 `8923f25` 起（LX-INT6/7 + A-21F 合流）运行时改动仅 2 文件：
- `src/life.js`：61 行（A-21F：`ensure` 初始化 `caveKeep` L479；`spend()` 逐年 `annualTick` L656-669；`caveKeepCost`/`maintainCave` L907-929；`hasDanAccess`/`sellPillCount` L2303-2320；`annualTick` 月俸 `lastSalaryYear` 防重 L9293-9296；`YEAR_POOL` 卖丹 when L11031-11032；`ACTION_API` 导出 `hasDanAccess` L11316）
- `src/scenes.js`：13 行（A-21F：`panelCave()` 维护洞府行 L6157-6167；`bindCave()` `#cave-keep` 绑定 L6229-6238）

`src/trial_marks.js`、`src/save-keys.js`、`src/saves.js`、`src/main.js`：集成线自 `8923f25` 起 **0 行变动**，A-22F 改动直接合入。

### 2.1 `src/life.js`（自动合并，0 冲突；逐处）

| A-22F 改动处 | 位置（合并后） | 集成线是否改同一上下文 | 处理与复核 |
|---|---|---|---|
| 新增 `runWorldStep()`：代码级错误 `console.error` 后抛出，普通数据异常 warn 跳过 | 约 L742 | 否（A-21F 未动 `worldTick` 子步骤） | 自动合并；`worldTick` 改为 6 次 `runWorldStep` 调用（L773 起） |
| `worldTick()` 子步骤统一走 `runWorldStep` | 约 L773-778 | 否 | 自动合并；`test-a22f` C 断言注入 `TypeError` 会抛出且 `console.error` ≥1 |
| `initWorld()` 的 `worldReady` 分支补全条件增加 `|| !l.folk.length` | L8641 | 否 | 自动合并；`test-a22f` C 断言空 folk 补齐 |
| `folkTick()` 甲子潮汐取人前加数组与 `thief.name` 守卫 | L9157-9160 | 否 | 自动合并；空 folk 不崩 |
| （集成线 A-21F 改动 7 处） | L479 / 656-669 / 907-929 / 2303-2320 / 9293-9296 / 11031-11032 / 11316 | — | 合并后逐处仍在，`test-economy` 10/10 通过 |

### 2.2 `src/scenes.js`（自动合并，0 冲突；逐处）

| A-22F 改动处 | 位置（合并后） | 集成线是否改同一上下文 | 处理与复核 |
|---|---|---|---|
| `restoreFromLink()` 用 `parseSaveJSON` 并 `mergeSidecars` | L392-401 | 否 | 自动合并 |
| `importSaveText()` 导入后 `mergeSidecars` | L8236-8237 | 否 | 自动合并 |
| `panelArchive()` 备份体积改按 `state` 本体计 | L8426 | 否 | 自动合并 |
| `bindArchive()` 槽位保存写主档本体 + `sidecars` | L8990 | 否 | 自动合并 |
| 槽位读取/备份恢复后 `mergeSidecars` | L9290 / L9303 | 否 | 自动合并 |
| `panelSaves()` `getData` 返回主档本体 | L9314 | 否 | 自动合并 |
| （集成线 A-21F 改动 2 处） | `panelCave()` L6157-6167 / `bindCave()` L6229-6238 | — | 合并后维护洞府行与点击绑定均在 |

### 2.3 其余文件

- `src/trial_marks.js`：集成线 0 改动；A-22F 的 `present` 标记、`marksFromBonus` / `legacyMarksFromLife`（L142-170）、`syncLifeTrial` 同世取 max（L174 起）直接合入；`test-a22f` A 通过。
- `src/save-keys.js`：集成线 0 改动；`SIDECAR_KEYS`（L31）、`collectSidecars`（L136）、`mergeSidecars`（L239）、`exportSaveText` v2（L258）、`parseSaveJSON` 新封套（L271）及槽位/备份接线直接合入；`test-a22f` B 通过。
- `src/saves.js`：集成线 0 改动；槽位/备份/导入 `mergeSidecars`（L117/133/147）直接合入。
- `src/main.js`：集成线 0 改动；`mergeSidecars` import（L19）与导入后调用（L221）直接合入。
- `scripts/test-a22f.mjs`：无冲突新增。
- `deliver/A-22/**`、`deliver/A-22F/**`、`docs/handoff/REPORT_A-22F.md`：无冲突新增。

## 3. 语义与回归复核

- 全树无冲突标记残留（`grep -rnE '^(<<<<<<<|=======|>>>>>>>)' src scripts` 0 命中）。
- `node --check` 对 6 个修改源码文件 + `scripts/test-a22f.mjs` 全部通过。
- A-22 18 格矩阵复跑 **18 PASS / 0 FAIL**；新增 `test-a22f` **3 PASS / 0 FAIL**；12 项门禁 + `test-economy` 全 exit 0。
- 40 世 economy 与 pace 与 LX-INT7 基线**逐字节一致**（见 `REPORT_INT8.md` §4）。
- 最终运行时树 = 基线 `71f7d3a` + A-22F 6 文件改动 + 新测试脚本（`git diff --stat 71f7d3a e872218 -- src scripts`：7 files changed, 490 insertions(+), 65 deletions(-)）。

## 4. 结论

- Git 文本冲突 0；热文件 `src/life.js`、`src/scenes.js` 自动合并后逐处语义复核通过，A-22F 改动与集成线 A-21F 改动均完整保留；
- 无任何 A-22F 改动或集成线既有改动被丢弃。
