# LX-INT9 合流冲突清单

- 集成分支：`lingxu/integration`
- 起点（基线）：`7a34b2b`（LX-INT8 文档收尾）
- 合入输入：
  - H-05B `b1cbd51`（`deliver/H-05B`，提交 `002cb59` / `d70c1d1` / `b1cbd51`；改 `src/shijing.js`、`src/shijing/fx.js`、`src/shijing/backmount.js` + 报告）
  - H-04Y `5a9e059`（`deliver/H-04Y`，含 H-04X `7864fd3` + H-04Y `65ffb3b` + 报告 `5a9e059`；改 `src/scenes.js`、`scenes.html` + 新增 `public/assets/endings/`）
- 合流提交：
  - `ad41935`（Merge deliver/H-05B into lingxu/integration）
  - `3a9bea6`（Merge deliver/H-04Y into lingxu/integration）
- 合并基点：
  - H-05B 直接切自 `7a34b2b`，基点 `7a34b2b`
  - H-04Y 切自 `7ea5af1`（H-04W，已是集成线祖先），故合并只应用 `7ea5af1..5a9e059` 的 H-04X/H-04Y 改动，不会回退集成线 `7ea5af1..7a34b2b` 的任何提交
- Git 文本冲突：**0 文件 / 0 处**（两次 `git merge --no-ff` 均自动合并成功；全树无冲突标记）
- 运行时差异（`git diff --stat 7a34b2b 3a9bea6 -- src scenes.html`）：**5 files changed, 243 insertions(+), 32 deletions(-)**

## 1. 输入文件清单与逐处复核

### 1.1 H-05B（`7a34b2b..b1cbd51`，合流后 `ad41935`）

| 文件 | 改动 | 与集成线重叠 | 复核 |
|---|---|---|---|
| `src/shijing.js` | +53 / −16：`QUALITY` 档位（high/mid/low）、五景轮廓光、主光/环境光、镜头呼吸、`state().render` | 否（集成线自 `7a34b2b` 起对 shijing 系列 0 改动） | 自动合并；`?q=high|mid|low` 与 `prefers-reduced-motion` 保留 |
| `src/shijing/fx.js` | +20 / −5：`mob()` 按 `ctx.quality.mob` 减量；天空近日晕/抖动；水面菲涅尔+高光 | 否 | 自动合并；导出给 `shijing.js` 与 `yujian.js` 共用 |
| `src/shijing/backmount.js` | +6 / −6：五景雾密度、心渊潭参数 | 否 | 自动合并 |
| `docs/handoff/REPORT_H-05.md` | 新增 108 行 | 否 | 无冲突新增 |

- 说明：`src/yujian/world.js` 复用 `../shijing/fx.js`，因此 `dist/yujian.js` 也随 `fx.js` 变化 +1,011 B（预期联动，非 H-04Y 改动）。

### 1.2 H-04Y（`7ea5af1..5a9e059`，合流后 `3a9bea6`）

| 文件 | 改动 | 与集成线重叠 | 复核 |
|---|---|---|---|
| `src/scenes.js` | +116 / −5：新增 `ENDING_CGS`/`ENDING_FAMILY`/`endingBanner()`/`markEndingCg()`（现 L359 起）；`openCodex()` 结局四族图鉴（L1884 起）；`panelTribulation` 雷落定局与成功预告（L4825 / L4883）；`showDeparture`（L7296）；`showDeath`（L7487 / L7496 / L7510）；`bindCodex` 入口（L8948） | 集成线在 `scenes.js` 有 A-21F / A-22F 改动，但**改动位置均不重叠**（见 §2） | 自动合并；逐处复核 H-04Y 改动与集成线改动均完整保留 |
| `scenes.html` | +45：`.end-cg` / `.end-cg-fb` / `.end-cg-grid` / `.cg-end-cell` / `.cg-end-badge` 与响应式规则（L3323 起） | 否（集成线自 `7ea5af1` 起对 `scenes.html` 0 改动） | 自动合并 |
| `public/assets/endings/*` | 新增 8 张 JPG（4 族 × 横/竖，共 2,547,229 B） | 否 | 无冲突新增；`vite build` 自动复制到 `dist/assets/endings/` |
| `docs/handoff/REPORT_H-04X.md`、`REPORT_H-04Y.md`、`docs/art/gen/h04x/**`、`scripts/art/build-h04x.py`、`scripts/art/verify-h04x.mjs` | 新增（H-04X 画源与校验脚本） | 否 | 无冲突新增 |

- H-04Y 未改 `src/life.js`、`src/codex.js`、`src/main.js`、`index.html`、`src/pano.js`；未改任何结局判定逻辑与数据。

## 2. 集成线既有改动重叠复核（`7a34b2b` 已含）

### 2.1 `src/scenes.js`

| 集成线改动 | 位置（合并后） | 与 H-04Y 是否同上下文 | 复核 |
|---|---|---|---|
| A-22F：`restoreFromLink` 用 `parseSaveJSON` + `mergeSidecars` | L423 / L455-465 | 否 | 合并后仍在 |
| A-22F：`importSaveText` 导入合并侧键 | L8336-8348 | 否 | 合并后仍在 |
| A-22F：`panelArchive` / `bindArchive` / `panelSaves` 槽位备份携带 sidecars | L8399 / L9063 / L9395-9408 | 否 | 合并后仍在 |
| A-21F：`panelCave()` 维护洞府行、`bindCave()` `#cave-keep` 绑定 | L6234 / L6271-6272 / L6328-6342 | 否 | 合并后仍在 |
| H-04Y：结局 CG 接入（见 §1.2） | L359 / L1884 / L4825 / L4883 / L7296 / L7487-7510 / L8948 | — | 逐处复核通过 |

### 2.2 其余热文件

- `src/shijing*.js`：集成线自 `7a34b2b` 起 0 改动，H-05B 直接合入。
- `src/life.js`、`src/save-keys.js`、`src/saves.js`、`src/main.js`、`src/trial_marks.js`：本次两输入均未触碰，保持 `7a34b2b` 原样（运行 `test-economy` / `test-save` / `test-endings` 等全部通过）。
- `scripts/release-check.mjs`：本次两输入均未改。

## 3. 语义与回归复核

- 全树无冲突标记残留：`grep -rnE '^(<<<<<<<|=======|>>>>>>>)' src scripts scenes.html` 0 命中。
- `node --check src/scenes.js src/shijing.js src/shijing/fx.js src/shijing/backmount.js` 全过。
- 12 项门禁 + `test-economy` 全 exit 0；`release-check` 33/33 PASS（见 `REPORT_INT9.md`）。
- 40 世 economy / pace 与 LX-INT8 逐字节一致（`ECONOMY9.md` / `PACE9.md`）。

## 4. 结论

- Git 文本冲突 **0**；两次合流均为自动合并，无任何输入改动或集成线既有改动被丢弃。
- 最终运行时树 = 基线 `7a34b2b` + H-05B 3 文件 + H-04Y 2 文件 + `public/assets/endings/` 8 图（其余为文档/画源脚本新增）。
