# REPORT_W6-02 · 已知 P2 清理包

> 2026-12-18 · W6-02 · 交付分支 `deliver/W6-02`
> 基线：`origin/main` = `df151f0`（0.4.0 发布提交 `d73fd8c` + W6 派单/拍板文档）
> 提交：`1d7b3f7`（已推送 `origin/deliver/W6-02`，`git ls-remote` 复核一致）
> 范围：只清 P2；不改玩法与数值，不加新入口。

## 碰热文件

- **`src/scenes.js`**（热文件，本批独占）改了 2 段：
  1. `hourFloatHtml()` 的 `early3` 首小时引导文案（L854）：在既有「账本第一笔」提示末尾补一条陈执事药钱的自然提示（R-18-03 允许；不改排期/数值）。
  2. `panelArchive()` 设置页「说明」段（L9382）：本机记录口径从「命簿与设置」改为「命簿、设置与图鉴/成就等记录」，与多槽位/备份/图鉴/成就现状一致。
- **`scenes.html`**（舆图样式）新增 1 条媒体查询（L3124–3128）：641–1180 宽下把「宗门广场 · 测灵根」木牌上移 16px，消除与「宗门百宝阁」的相交。
- **`src/life.js` 未碰**；未改任何事件/数值/排期。
- 另改 `src/main.js` 说明页隐私一行（L656，过期文案：不再写「只留一份命簿和一条设置」）。

## 1. 逐项改前 → 改后

| 项 | 改前 | 改后 |
|---|---|---|
| 768/820/1100 木牌重叠 | 768×1024：宗门广场 × 百宝阁 `14.9×5px`（75.4px²）；1100×800：`2.3×14px`（32.6px²）；820×1180 本环境实测 0（GATE-040 记录 8.6×10） | `scenes.html` 加 `@media (min-width:641px) and (max-width:1180px)`，仅第 2 块木牌 `margin-top:-16px`；三视口交集均为 0，无横向滚动 |
| `scripts/audit-act2.mjs` | 旧阈值 8–12；当前 64 张 → `exit 1`，`FAIL：数量不在 8–12 之间` | 阈值改为 R-18-06 口径（事件 687 / 第二幕 64）；逐卡按 drawEvent 同一套门禁（scene/年龄窗/cond/origin/spirit/goal/namesGone/中段池）验证可达年份 + 每选项 fx；`64/64 通过`，`exit 0`；单世实跑观测平均 1.1 张/世 |
| `app-version.json` | `note` 只有旧更新描述 | `note` 前缀注明「Android 旧包（与 Web 版本号无关）」，保留整数 10 与旧 URL |
| `docs/packaging/P-18-demo-and-changelog.md` | 标题/正文多处 `0.2.0`、事件 637、人物 42、旧 Demo 规格与未做项 | 改为 0.4.0 口径：Demo 清单只保留现有事实（687/265/44/42/46/54/244·190/324,488/118·65·81），CHANGELOG 写 0.4.0 已上线事实，版本号规范改为 `package.json 0.4.0` → `legal-config.js` 读取、`app-version.json` 注明 Android 旧包 |
| WARN Ⅲ-7 | `test-first-hour` 88/0/1（WARN 陈执事自然排期不可靠） | 按 R-18-03 仍为 accepted WARN；在首小时前三年提示补陈执事药钱自然提示（不改排期/数值）；复跑仍 `88 PASS / 0 FAIL / 1 WARN` |
| `README.md` | 事件 637、文本 261,185、单世「未实测」 | 事件 687、文本 324,488（约 32 万字）、40 世中位 118 卡 / 纯读 65 / 含决策 81（实读 71/87）、重复 0.13%、空档年 0 |
| `docs/packaging/P-01-product-truth.md` | 事件 637、文本 261,185、旧节奏/未实测、旧历史口径 | 全套 R-18-06：687 / 265 / 44（人物栏 27 / NPCS 11）/ 42 / 46 / 54 / 244·190 / 324,488 / 118·65·81（实读 71/87）/ 重复 0.13% / 空档年 0；注明旧 588、637、261,185、113 卡两套作废 |
| `docs/packaging/P-02-steam-page.md` | 637、261,185、「未做本机计时实测」、旧目标/旧计划 | 同步 R-18-06 与实测节奏；路线/FAQ/一致性表去掉旧数 |
| `docs/packaging/P-27-store-page-design.md` | 637 / 261,185 / 113 卡 / 21,876 字 / 49 分 / 64 分，版本 v0.3.0 | 数字改 R-18-06；版本口径改 v0.4.0，并注明 §3 截图仍是 v0.3.0 实机（0.4.0 重拍归 W6-12） |
| `docs/packaging/P-15-consistency.md` | 顶部「现行口径」仍引 588/240,121 | 顶部历史说明改引 R-18-06（687/324,488），正文历史留档不动 |
| 说明页过期文案 | 说明页/设置页写「只留一份命簿和一条设置」 | 改为命簿（含槽位与自动备份）、设置、图鉴/成就等本地记录；版本仍由 `legal-config.js` 读 `package.json` 显示 v0.4.0 |

### 木牌重叠量测（同一脚本、同一本地 dist 口径）

| 视口 | 改前交集（宗门广场 × 百宝阁） | 改后交集 | 横向溢出 |
|---|---|---|---|
| 768×1024 | 14.9×5 / 75.4px² | **0** | 0 / 768 |
| 820×1180 | 0（本环境） | **0** | 0 / 820 |
| 1100×800 | 2.3×14 / 32.6px² | **0** | 0 / 1100 |

证据：`docs/review/w6/W6-02/map-overlap-before.json`、`map-overlap-after.json`。

Before / After 截图（全页 768×1024 / 820×1180 / 1100×800）：

| 视口 | Before | After |
|---|---|---|
| 768×1024 | [before-map-768x1024.png](../review/w6/W6-02/before-map-768x1024.png) | [after-map-768x1024.png](../review/w6/W6-02/after-map-768x1024.png) |
| 820×1180 | [before-map-820x1180.png](../review/w6/W6-02/before-map-820x1180.png) | [after-map-820x1180.png](../review/w6/W6-02/after-map-820x1180.png) |
| 1100×800 | [before-map-1100x800.png](../review/w6/W6-02/before-map-1100x800.png) | [after-map-1100x800.png](../review/w6/W6-02/after-map-1100x800.png) |

## 2. 复跑命令与结果

| 命令 | 退出码 | 结果 |
|---|---:|---|
| `node --check src/scenes.js && node --check src/main.js && node --check scripts/audit-act2.mjs` | 0 | OK |
| `node scripts/validate-content.mjs` | 0 | `ERROR 0 · WARN 2`（既有 WARN） |
| `node scripts/test-first-hour.mjs` | 0 | `PASS 88 · FAIL 0 · WARN 1`（Ⅲ-7，同改前） |
| `node scripts/test-endings.mjs` | 0 | `99 PASS / 0 FAIL` |
| `node scripts/check-chain.mjs` | 0 | 通过（无 FAIL） |
| `node scripts/audit-act2.mjs` | 0 | `事件总池：687 张 · 第二幕卡：64 张` / `汇总：64/64 通过` |
| `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci` | 0 | `added 423 packages` |
| `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npx vite build` | 0 | `assets/index-zR0I_6LY.js` / `index-C8bpnKBU.css` |
| `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all` | 0 | 子页全部产出；`清理未引用场景 PNG 15 个 · 21.38 MB` |
| `npm run release:check` | 0 | `33 PASS / 0 FAIL`（全部通过） |

> 说明：`release:check` 后 `dist` 内 `scenes.html` 已带 W6-02 媒体查询；根目录 `abyss.js/petal2d.js/...` 为构建副产物，未提交。

## 3. 残留 / 待拍板

1. **WARN Ⅲ-7**：按 R-18-03 仍为 accepted WARN；本次只加自然提示，未改排期/数值，`test-first-hour` 仍 88/0/1。
2. **P-27 截图**：文档版本已写 v0.4.0，但现有 28 张截图仍是 v0.3.0 实机（文件名未动）；按派单归 W6-12 重拍 0.4.0。
3. **其他包装文档旧数**：`P-20/P-23/P-25/P-26/P-29/P-30` 等仍见 637 / 261,185 / 113 旧口径，不在 W6-02 卡面与本次点名文件内，留给 W6-14 统一核对（或 lead 另派）。
4. **P-18 结构**：已按「只保留事实，不写未做项」移除旧 Demo 规格/未做清单；若 lead 仍需独立 Demo 规格，请另开卡，避免与本卡事实清单混写。
5. **820×1180**：本环境改前实测交集为 0（GATE-040 记 8.6×10）；本次媒体查询覆盖 641–1180 全段，820 仍为 0。
