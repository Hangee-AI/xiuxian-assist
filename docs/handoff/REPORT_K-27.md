# REPORT_K-27 · 多档存档 / 自动备份 / 导出导入 / 坏档恢复（三档位 + 标题/设置入口）

- 卡：K-27 ｜ 轨：K（W4） ｜ 分支：`deliver/K-27`
- 代码提交：`0a802133e3f05c34151d0cf79ad7c716e433b3e2`（基于 `origin/main` `432bc85`）
- 交付方式：仓库无匿名写权限（`No anonymous write access`），未 push；分支 bundle 与自检原始日志已放共享目录 `K-27/`
- 交付文件：`src/saves.js`（新，392 行）、`src/main.js`（+18）、`src/scenes.js`（+39/−6）、`index.html`（+29）、`scenes.html`（+28）、`docs/SAVES.md`（新，80 行）
- 未改：`src/save-keys.js`、`src/life.js`、`src/data_ledger*.js`、`src/pano.js`、K-26 成就文件、`dist/`、`assets/`、发布脚本

## 给 lead 的短版

- **三档位**：玩家只看到 3 个档位；存储仍沿用 `lingxu.slots.v1`，写回时保留第 4–9 项，**不会抹掉全景页旧槽位**。
- **自动备份 / 坏档恢复**：沿用 K-05 的 `lingxu.save.backup.v1`（最多 3 份、每 60 秒最多一份）与 `lingxu.save.corrupt.v1`；开场恢复逻辑未改，新面板把备份恢复、删除、坏档留底下载/丢弃露出来。
- **导出 / 导入**：标题页与主体设置共用 `src/saves.js`；导入统一走 `parseSaveJSON()` → 可选 `life.ensure()` → 先备份 → `tryWriteSave()` 回读校验。
- **入口**：标题页次级菜单新增「存档」；主体 `更多 → 命簿 → 设置 → 存档` 新增入口，另加独立 `saves` 面板。
- **主档语义未动**：`lingxu.save.v1` 键名、结构、`saveVersion` 维护逻辑都没改；本次只读/写档位与备份。
- **K-26 边界**：K-26 未合入，仓库里没有 `src/achievements.js` / `src/data_achievements.js`；本卡没有创建或修改任何成就文件，也没有占用成就面板入口。K-26 合入时只需在 `scenes.js` 增加自己的入口；与本卡的 `saves` 面板互不依赖。
- **待 lead 定**：① 全景页 `pano.js` 仍显示 9 格旧槽位，本卡按文件范围没动它；是否下一张卡统一成 3 格，请 lead 定。② 是否保留「命簿」页原有单份导出/接回入口（本卡保留了，和「存档」页并不冲突）。

## 1. 完成内容（逐条对卡面）

| 卡面要求 | 做到 | 落点 |
|---|---|---|
| 3 档位 | 是 | `src/saves.js:24` `SLOT_COUNT = 3`；`readVisibleSlots()` / `writeVisibleSlots()` 只暴露前 3 档，写回保留 4–9 |
| 自动备份 | 是 | 沿用 `save-keys.js` 的 `backupCurrentSave()` / `listBackups()` / `removeBackup()`；主体 `save()` 仍每 60 秒最多一份 |
| JSON 导出/导入 | 是 | `exportSaveText()` / `parseSaveJSON()` / `tryWriteSave()`；面板提供下载、复制、文件导入、粘贴导入 |
| 坏档恢复 | 是 | 沿用 `recoverSaveIfNeeded()`（主档 → 备份 → 档位）；面板可见损坏留底，支持下载/丢弃 |
| 标题入口 | 是 | `index.html:152` 新增 `menu-saves`；`src/main.js:400` `openSaves()`；`src/main.js:835` 绑定 |
| 设置入口 | 是 | `src/scenes.js:7583` 设置页入口；`src/scenes.js:8072` `panelSaves()`；`src/scenes.js:8083` `bindSaves()` |
| 不改 `lingxu.save.v1` 语义 | 是 | 未改 `src/save-keys.js`；只调用既有读写 API；主档键名/结构/saveVersion 逻辑原样 |
| 新 `src/saves.js` | 是 | 392 行，逻辑与面板共用；标题页、主体设置、主体 `saves` 面板三处复用 |
| `docs/SAVES.md` | 是 | 80 行：入口、三档、备份、导入导出、坏档恢复、边界、手工验收 |

### 改了什么

- 新增 `src/saves.js`：3 档读写（保留旧 9 格后 6 项）、读档/恢复备份/导入的“先备份再覆盖”流程、导出/下载、坏档留底读取/清理、`createSaveDesk()` 面板控制器。
- `src/main.js`：标题页「存档」入口与面板；原有「命簿 → 带走/接回命簿」保留。
- `src/scenes.js`：槽位数量从 9 改为玩家可见 3（存储兼容）；设置页加入口；新增 `saves` 面板；主体读档/导入成功后回 `scenes.html?scene=map`。
- `index.html` / `scenes.html`：入口按钮与 `.sv-*` 存档台样式；两页共用同一份 markup 口径。
- `docs/SAVES.md`：存储键、上限、入口、恢复顺序、手工验收。

### 没改什么

- `lingxu.save.v1` 主档字段、键名、迁移规则；
- `src/save-keys.js`、`src/life.js`、`src/data_ledger*.js`、`src/pano.js`；
- K-26 的 `src/achievements.js` / `src/data_achievements.js` / 成就面板 / Steam 映射；
- `dist/`、`assets/`、`.publish-token`、keystore、构建与发布脚本。

## 2. 自检输出（原始输出尾部）

### `node --check`

```text
src/saves.js OK
src/main.js OK
src/scenes.js OK
```

### `node scripts/validate-content.mjs`

```text
================================================================
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
================================================================
```

### `node scripts/test-ledger.mjs`

```text
PASS L15 情转手后 who=青梧 · got=qingwu want=qingwu
PASS L15b 转手不算清账 · got=0 want=0

===== 222 PASS / 0 FAIL =====
```

### `node scripts/sim-events.mjs 40`

```text
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 76，最多：o_pick×480 goal_pick×480 mt_calamity×360 q2_57_bigmeet2×40 s07_stele×40 q2_59_duel×40
```

> `sim-events` 的事件种类数每次随机覆盖略有浮动（本次 76；此前基线跑过 78/80），40 世 × 64 次/世与既有节奏一致，没有因本卡变化。

### `node scripts/test-save.mjs`（K-05 既有存档测试，回归）

```text
PASS A14 单份存档超过备份上限时只留 1 份，不无限长
PASS A15 损坏留底可清掉；备份可单删

===== 15 PASS / 0 FAIL =====
```

### 卡面专项：K-27 逻辑（`/tmp/test-k27.mjs`，仓库外临时脚本）

```text
PASS K27a SLOT_COUNT=3 · got=3
PASS K27b 存入档位 1
PASS K27c 保留第 4–9 项 · slot6=88
PASS K27d 读档成功
PASS K27e 读档前自动备份 · n=1
PASS K27f 空档读取被拒
PASS K27g 删除档位
PASS K27h JSON 导入
PASS K27i 坏 JSON 拒绝
PASS K27j 缺 life/灵根被拒
PASS K27k 备份恢复 · want=21
PASS K27l 坏档留底可读
PASS K27m 坏档留底可清
PASS K27n 旧档标签
PASS K27o 存档台四块齐全

===== 15 PASS / 0 FAIL =====
```

### 卡面专项：静态接线（`/tmp/check-k27-static.mjs`）

```text
PASS UI1 标题页有「存档」入口
PASS UI2 main.js 绑定标题入口
PASS UI3 主体设置有存档入口
PASS UI4 主体注册 saves 面板
PASS UI5 三档常量
PASS UI6 保留第 4–9 项
PASS UI7 自动备份/坏档已有实现
PASS UI8 导出/导入
PASS UI9 标题页样式
PASS UI10 主体样式
PASS UI11 存档说明文档
PASS UI12 未改主档键名

===== 12 PASS / 0 FAIL =====
```

## 3. 风险与回归清单

- 风险 1：档位从 9 改为可见 3，旧玩家第 4–9 格在全景页仍可见/可用；主界面不再显示，但数据保留。已在 `docs/SAVES.md` 写明，待 lead 决定是否统一。
- 风险 2：标题页读档后 `location.reload()`；主体读档/导入后跳 `scenes.html?scene=map`。与 K-05 原有的落点一致。
- 风险 3：新面板与「命簿」页原有槽位/备份区并存；两处读写同一套存储，行为一致（都调用 `src/saves.js` 或 `save-keys.js` 同一组函数）。
- 回归：`validate-content`（ERROR 0 / WARN 2）、`test-ledger`（222 PASS）、`test-save`（15 PASS）、`sim-events 40` 均通过；未跑 vite/build/release-check/publish。

## 4. 与谁有依赖 / 待 lead 定事项

- **K-26（成就）**：未合入，未与本卡交叉。K-26 的文件 `src/achievements.js`、`src/data_achievements.js`、成就面板与 Steam 映射本卡一律未碰；K-26 合入时在 `scenes.js` 另加入口即可，和本卡 `saves` 面板不共享状态。
- **K-21（首小时脚本）**：未合入，本卡不依赖；本卡没有改首小时脚本或主线入口。
- **lead 定 1**：`src/pano.js` 仍显示 9 格旧槽位；本卡按文件范围不动它，是否下一张卡统一成 3 格。
- **lead 定 2**：标题页「命簿」里原有单份导出/接回是否保留（本卡保留，功能与「存档」页不冲突）。
- **lead 定 3**：自动备份仍按 K-05 的“落笔时每 60 秒最多一份”节奏；如果希望标题页打开时也主动备一份，需要再定，避免把旧备份挤掉。

## 5. 已知不足 / 下一步

- 本卡未做实机浏览器截图：clone 没有 `dist/`、素材与 `node_modules`，按任务要求未跑 vite/build/release-check；已用 Node 逻辑测试 + 静态接线检查覆盖三档、备份、导入导出、坏档四条链路。实机验收请 lead 在完整工作区走一遍 `docs/SAVES.md` §7 的 6 步。
- 三档位的 UI 目前是“覆盖/读取/删除”，没有重命名档位；卡面没有要求，未加。
- 下一张（K-28）再动 `main.js` 时，本卡新增的 `openSaves()` 与 `menu-saves` 绑定已隔离，合并冲突面很小。
