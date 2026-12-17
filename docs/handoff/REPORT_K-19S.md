# REPORT_K-19S · 构建修复（能把能修的先修掉，修不了的列清单）

> 2026-12-17 · 分支 `deliver/K-19S` · 基线 `deliver/K-19R` @ `2ee0c4a`（基于 `46e25cf`）
> 环境：Linux 沙箱，Node v22.23.4，npm 10.9.9（registry `https://registry.npmmirror.com`），Chrome 157 headless（无 GPU，SwiftShader/llvmpipe 软件渲染）
> 口径：能修的五项全部按任务要求修；构建源/素材缺口不掩盖，写进「已知不含」和 `MISSING-ASSETS.md`。

## 0. 结论（三行话）

- **已修**：`package-lock.json` 与 `package.json` 同步（`npm ci` exit 0）；`build:all` **exit 0**；`dungeon.html` 不再白屏（接入真实 pixelfx 244 特效 + 缺素材时程序化占位画面，console error 1→0）；SW 首访缓存 5→30 项，断网可进 `shijing.html` / `yujian.html`；字体 `@font-face` 移除并保留系统衬线兜底，字体 404 清零。
- **明确不含（已写清原因，不静默删功能）**：`灵墟.html` 单文件版（缺根 `assets/manifest.js` + 全量根 `assets/`）、`jindeng.html`（缺根 62MB `jindeng.html` 归档）、`petal3d.html`（缺根入口 HTML；正式 2D 入口 `petal2d.html` 已构建）。三条均已从 `build:all` 移出/跳过并在 `MISSING-ASSETS.md` 与 `docs/DESKTOP.md` 写明。
- **仍不能直接发**：`release-check` 仍是 3 项 FAIL（都是缺素材/玩法接线，非构建失败）；素材缺口仍在，完整清单见根 `MISSING-ASSETS.md`（根 `assets/` 0 文件；`public/assets/` 仅 30 张未接线的 `*-v3` 场景图）。

## 1. 五项必须修逐条结果

### 1.1 lockfile 与 package.json 不一致 — 已修

- 以 `package.json` 为准执行 `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm install --package-lock-only --no-audit --no-fund`（14s，exit 0），`package-lock.json` 根包版本 `0.1.0 → 0.2.1`，补入 `electron@33.0.0`、`electron-builder@25.1.8` 及全部传递依赖（+5471/-186 行）。
- 清依赖复跑 `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci --no-audit --no-fund`：**exit 0，added 423 packages in 6s**（K-19R：`npm ci` 12.1s exit 1 / 416 条 Missing）。
- `ELECTRON_SKIP_BINARY_DOWNLOAD=1` 已写入文档：
  - `docs/DESKTOP.md` §3 前置 / §4 开发运行（含「真正 `desktop:build` 前需不带该开关安装 Electron 运行时或配镜像」说明）；
  - `README.md` 本地开发命令。
- 未提交 `node_modules/`（`.gitignore` 已忽略）；`release/` 未产生、未提交。

### 1.2 `build:all` 必须 exit 0 — 已修

- `scripts/build-backhill.mjs`：检测根 `jindeng.html` 是否存在；缺失时打印明确 warning 并继续产出 `dist/backhill.html + backhill.js + dungeon.html`，不再因 `buildJindeng` ENOENT 退出 1。输出：
  `! 跳过烬灯（jindeng.html）：根 jindeng.html 缺失，烬灯页面不在本次发布包内`
  `· dist/jindeng.html 未生成（已知不含：缺根 jindeng.html）`
- `package.json`：
  - `build:all` 移出 `standalone`（缺根 `assets/manifest.js`）与 `build:petal3d`（缺根 `petal3d.html`）；
  - 补上 K-19R 指出的漏项：新增 `build:shijing` / `build:petal2d` / `build:yujian` 三个 npm script 并纳入 `build:all`；
  - 最终链：`npm run build && npm run clean:dist && npm run build:shijing && npm run build:petal && npm run build:petal2d && npm run build:yujian && npm run build:viewer`。
- `scripts/build-petal3d.mjs` / `scripts/build-standalone.mjs`：缺源文件时在开头立即给出明确失败信息（退出 1），不静默、不留半截产物。
- **已知不含（页面不在发布包内 + 原因）**：

| 页面 | 状态 | 原因 |
|---|---|---|
| `dist/灵墟.html` | 不在 `build:all` | 缺根 `assets/manifest.js` 与根 `assets/` 全量素材，`build-standalone` 资源校验必然失败；需要素材补齐后才能产出可验收的单文件版。K-19R 探针里的 `灵墟.html` 200 是该脚本报错前写出的半成品。 |
| `dist/jindeng.html` | 不在 `build:all` | 缺根 62MB `jindeng.html` 归档（`build-jindeng` 从中拆 55 个 base64 资源）；`build:backhill` 已显式跳过，补齐后跑 `npm run build:jindeng` 即可恢复。 |
| `dist/petal3d.html` | 不在 `build:all` | 缺根 `petal3d.html` 入口 HTML；旧 3D 骑剑版，正式 2D 入口 `petal2d.html` 正常构建。 |

- 实跑：`ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all` → **exit 0**（日志 `docs/handoff/artifacts/K-19S/build-all.log`）。`dist` 产出 34 个顶层文件（含 `sw.js`、`pfx-lite.js`、`shijing.html/js`、`yujian.html/js`、`petal2d.html/js`、`dungeon.html`、`backhill.html/js` 等）。

### 1.3 `dungeon.html` 空白 + `pfx-lite` 空回退 — 已修

两件事一起做：

1. **接真正的 pixelfx**：从 `patch-gg/pixelfx`（MIT）拉取 `src/` 到 `vendor/pixelfx/`（283 文件 / 2.9MB，附 `LICENSE` / `NOTICE.md`），`scripts/build-pixelfx.mjs` 改为用临时入口 `.pfx-entry.build.mjs`（不再删除仓库里的 `scripts/.pfx-entry.mjs`）并开启 minify。产物 **`pfx-lite.js` 1,143,335 B，244 个特效 / 21 个分类**（K-19R 为 1,189 B 空回退）。
2. **缺素材也能出画面**：`dungeon.html` 的 `loadXianxia()` 在 `assets/dungeon/xianxia/manifest.json` 404 时不再 throw，改为构造 fallback manifest + 程序化像素占位图（三职业 12 动作表、3 类敌人 5 状态、Boss 7 状态、3 个特效、7 个背景、3 张立绘、过场/绘景）；即使清单存在但个别图 404，也逐键补占位图并 `console.warn`，不再整页报错。

实测（`docs/handoff/artifacts/K-19S/dungeon-check.json`）：1280×720，canvas 采样 **9,053 个非空白点**、`window.__lxArtFallback=true`、`consoleErrors=0`、`exceptions=0`；CDP 探针 console error **1 → 0**。仍会请求两条不存在的 manifest 路径（2 个 404，缺素材的客观结果，已列清单）。

### 1.4 SW 缓存 — 已修

`sw.js` 升到 `lingxu-shell-v2`：

- 预缓存清单扩为 **14 个核心页面**（index/scenes/panorama/shijing/yujian/dungeon/backhill/petal2d/abyss/secret-realm/viewer/walk/model + `/`）+ **14 个主 JS/CSS**（scenes/pano/shijing/yujian/petal2d/backhill/abyss/secret-realm/viewer/walk/model/sfx/pfx-lite/scenes-mobile-fix.css）。
- 安装期解析页面 HTML 的本地 `.js/.css`，自动补 vite hashed `assets/index-*.{js,css}`；不再依赖「首访后再刷新一次」。
- 字体子集 `./assets/fonts/NotoSerifSC-subset.woff2` 作为可选预缓存（存在则缓存，缺失 404 不阻塞安装）。
- `navigationFallback` 增加直接命中缓存与 yujian/dungeon/backhill/petal2d/abyss/secret-realm/panorama 兜底分支；离线不再把 shijing/yujian 统一回退标题页。

实测（`sw-offline-results.json`，真断网：杀静态服务后 reload/navigate）：

| 指标 | K-19R | K-19S |
|---|---|---|
| 首访缓存条目 | 5（`lingxu-shell-v1`） | **30**（`lingxu-shell-v2`，含 14 页 + 主 JS + hashed index JS/CSS + pfx-lite） |
| 断网 reload `index.html` | 缺主 JS/CSS，`ERR_FAILED` 2 个 | 标题「灵墟 · 仙途」，0 failed（仅 3 个已知缺素材） |
| 断网 `scenes.html` | 可开，23 个资源失败 | 标题「灵墟 · 仙途」，0 failed |
| 断网 `shijing.html` | 回退标题页「灵墟 · 仙途」 | **「灵墟 · 后山秘境」**，0 failed |
| 断网 `yujian.html` | 回退标题页「灵墟 · 仙途」 | **「灵墟 · 云游」**，仅 `realm.jpg` 1 个已知缺图 |

### 1.5 字体 `NotoSerifSC-subset.woff2` 全站 404 — 已修（兜底）

- 确认仓库与 `dist` 均无任何 `.woff2`，文件确实不在仓库 → 已列入 `MISSING-ASSETS.md` §1.1（必须有，估算 2–4 MB）。
- `src/fonts.js`：`FONT_URL` 置空，不再注入指向缺失文件的 `@font-face`（保留代码：补字体后把 URL 填回即可恢复）。
- `shijing.html`：删除页内 `@font-face`，保留 `--serif` 系统衬线兜底栈 `"Lingxu Serif","Noto Serif SC","Songti SC","STSong","SimSun","Source Han Serif SC",serif`。
- 其余页面 CSS/变量（`src/style.css`、`petal2d.html`、`yujian.html`、canvas font 栈等）本就有系统衬线兜底。
- 探针验证字体 404：`shijing.html` 1→0、`petal2d.html` 1→0、`index.html` 4→3（剩下是缺图）、`scenes.html` 未变（19 个是 NPC/场景图，无字体）。

## 2. 门禁

| 门禁 | 结果 | 证据 |
|---|---|---|
| `node --check` | **exit 0**：693 个 JS/MJS/CJS 文件（仓库 tracked + `vendor/pixelfx/src`，含 `sw.js`/`pfx-lite.js`/3 个内联 script 另测）全部通过 | `docs/handoff/artifacts/K-19S/node-check.log` |
| `vite build` | **exit 0**（278ms；`dist/index.html` + `assets/index-SKYkHkDu.js` 39.91kB + `assets/index-DcE9WfCo.css` 40.65kB） | `docs/handoff/artifacts/K-19S/vite-build.log` |
| `build:all` | **exit 0**（含 pixelfx 244 特效、abyss、backhill、secret-realm、shijing、petal、petal2d、yujian、viewer） | `docs/handoff/artifacts/K-19S/build-all.log` |
| `release-check` | **exit 1**，3 项 FAIL（逐条见下） | `docs/handoff/artifacts/K-19S/release-check.log` |
| 16 页探针 | 已重跑，前后对比见 §3 | `docs/handoff/artifacts/K-19S/page-probe-{before,after,compare.md,compare.json}` |
| SW 断网探针 | 通过（见 §1.4） | `docs/handoff/artifacts/K-19S/sw-offline-after.json` |
| dungeon 渲染探针 | 通过（见 §1.3） | `docs/handoff/artifacts/K-19S/dungeon-check.json` |

### `release-check` 3 项 FAIL 逐条说明（非本次构建修复范围，需素材/产品决策）

1. **`FAIL dist 首页引用轻量动态背景 · 未找到`**
   - `release-check.mjs:27` 要求 `dist/index.html` 里出现 `assets/gate-lite-<hash>.webp`；实际 `index.html:180` 引用的是 `assets/scenes/gate-lite.webp`，而且该文件在 `public/assets/scenes/`、根 `assets/` 均不存在。
   - 不是构建脚本坏了：缺 `gate-lite.webp` + 首页引用路径与 release-check 约定不一致。补齐素材后还要决定是哈希改名还是调整检查规则（**待 lead 定**）。
2. **`FAIL 发布目录 gate-lite 与 public 同步 · 0 / 0`**
   - `public/assets/scenes/gate-lite.webp` 与 `dist-share/assets/scenes/gate-lite.webp` 都是 0 字节（文件不存在；本次构建也没有 `dist-share/` 目录，它是 `publish.sh` 阶段产物）。
   - 同上，补 `gate-lite.webp` 并同步到发布目录即可通过；未伪造空文件掩盖。
3. **`FAIL 构建含 丹成字卡`**
   - `src/scenes.js:10232` 定义了 `function playPillReveal(n, done)`，但全仓库没有任何调用；esbuild 构建 `dist/scenes.js` 时被 tree-shake 掉（`src/scenes.js` 命中 1 次，`dist/scenes.js` 命中 0 次）。
   - 属于玩法接线缺失（补调用）还是检查项过期（删检查），需 lead/玩法负责人拍板；本次未改 `src/scenes.js` 玩法逻辑。

## 3. 16 页探针前后对比（K-19R → K-19S）

完整表见 `docs/handoff/artifacts/K-19S/page-probe-compare.md`；原始 JSON：`page-probe-before.json`（K-19R）/ `page-probe-after.json`（K-19S）。

关键变化：

- **`dungeon.html`**：console error **1 → 0**；仍为 2 个 manifest 404（缺素材），但 canvas 已出画面（见 §1.3 专项探针）。
- **`shijing.html`**：4xx **1 → 0**（字体移除），无报错。
- **`petal2d.html`**：4xx **1 → 0**。
- **`index.html`**：4xx **4 → 3**（字体 1 条消失；剩 `gate-v2.jpg`、`gate-lite.webp`、`intro-a-poster.jpg`）。
- **`viewer.html` / `walk.html`**：仍各 1 条 console error + 1 个 404（缺 `assets/world/*.ply|spz`，已列清单，未修）。
- **`model.html`**：4xx 2→1（字体消失，剩 `tower.glb`）。
- **`jindeng.html` / `petal3d.html`**：仍 404（已知不含，见 §1.2）。
- **`灵墟.html`**：K-19R 200（`build-standalone` 报错前写出的半成品）→ K-19S **404**（已从 `build:all` 移出，已知不含；原因见 §1.2）。
- **`secret-realm.html`**：本次复测 4xx 30→1（仅 `heromask-lite.glb`）；**不代表素材已补齐**——`build-secret-realm` 仍打印 15 个 GLB + 4 个 BGM + 15 个 mega 目录缺失，差异疑为加载时序/首屏只到入口，缺件以 `MISSING-ASSETS.md` 为准。
- 其余页面 FCP/load 波动在软件渲染（SwiftShader）抖动范围内，不作性能结论；abyss/backhill 4xx 11→10（字体那条消失）。

## 4. MISSING-ASSETS.md

已在仓库根新增 `MISSING-ASSETS.md`：

- 按「必须有 / 最好有」分组，每条含：**路径 / 用途 / 优先级 / 期望大小（估算）/ 缺了会怎样**；
- 根 `assets/`（当前 0 文件，目录不存在）与 `public/assets/`（仅 `scenes/*-v3` 30 文件、25.92MiB、代码 0 引用）差异全列，含 `.gitignore` 对大件 GLB/点云的忽略提醒；
- 另列构建源文件缺口（`jindeng.html`、`petal3d.html`、`assets/manifest.js`、`vendor/pixelfx` 已补齐）；
- 末尾给出一次补齐的 P0/P1 顺序建议。

## 5. 改了什么 / 没改什么

**修改（本分支 diff 概览）**

- `package.json` / `package-lock.json`：lock 同步；`build:all` 链调整；新增 `build:shijing` / `build:petal2d` / `build:yujian`。
- `scripts/build-backhill.mjs`：缺 `jindeng.html` 时显式跳过；日志区分是否产出 jindeng。
- `scripts/build-petal3d.mjs` / `scripts/build-standalone.mjs`：缺源时 fail-fast 明确原因。
- `scripts/build-pixelfx.mjs`：临时入口改名避免删 tracked 文件；开启 minify。
- `vendor/pixelfx/**`：新增（MIT，patch-gg/pixelfx `src` + LICENSE/NOTICE）。
- `pfx-lite.js`：重新打包真实 pixelfx（1.14MB，244 特效/21 分类）。
- `dungeon.html`：缺清单/缺图时的程序化占位画面兜底（不改玩法逻辑/数值）。
- `sw.js`：v2 预缓存与离线导航兜底。
- `src/fonts.js`、`shijing.html`：移除缺失字体的 `@font-face`，保留系统衬线兜底。
- `docs/DESKTOP.md`、`README.md`：写入 `ELECTRON_SKIP_BINARY_DOWNLOAD=1` 与「已知不含」。
- 新增 `MISSING-ASSETS.md`、`docs/handoff/REPORT_K-19S.md`、`docs/handoff/artifacts/K-19S/**`。

**未改**

- 未改 `src/scenes.js` 等玩法逻辑以凑 `release-check` 通过；未伪造空素材文件。
- 未改 `scripts/release-check.mjs`、`scripts/publish.sh`、`vite.config.js`。
- 未提交 `node_modules/`、`dist/`、`release/`、token、keystore；未跑 `publish.sh`、未部署、未推 `main`/`assist`。
- Electron 真打包未尝试（沙箱无 Electron 二进制，且任务范围是构建修复）。

## 6. 产物与推送状态

- 本报告：`docs/handoff/REPORT_K-19S.md`
- 缺失清单：`MISSING-ASSETS.md`（仓库根）
- 证据目录：`docs/handoff/artifacts/K-19S/`
  - `page-probe-before.json` / `page-probe-after.json` / `page-probe-compare.md` / `page-probe-compare.json`
  - `sw-offline-before.json` / `sw-offline-after.json`
  - `dungeon-check.json`
  - `release-check.log` / `node-check.log` / `vite-build.log` / `build-all.log`
  - `tools/`（静态服务、16 页 CDP 探针、SW 断网探针、dungeon 渲染探针）
- 交付目录：`/trae/shared/agv2_667baf32a7fa01710c4b0d46f505e2dca1b587be/K-19S/`（bundle + REPORT + MISSING-ASSETS + 前后探针 + SW/门禁证据 + SHA256SUMS；不含 dist 全量二进制）。
- 推送状态：`git push HEAD:refs/heads/deliver/K-19S` → **403 Permission denied**（`remote: Permission to Hangee-AI/xiuxian-assist.git denied to Hangee-AI`，exit 128）；按约定**立即停手、未重试**。交付走 `/trae/shared/agv2_667baf32a7fa01710c4b0d46f505e2dca1b587be/K-19S/`（bundle + 报告 + 缺失清单 + 前后探针 + 门禁日志 + SHA256SUMS）。
