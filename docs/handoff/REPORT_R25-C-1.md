# REPORT_R25-C-1 · 灵墟 R25 卡 C 美术重构组（48h 样张门）

> 日期：2026-12-21 · 卡：R25-C-1 · 交付分支：`deliver/R25-C-1`
> 基线：`main @ 46e34853`（`docs(handoff): R-25 内容+UI/美术重构·新团队开放任务包`）
> 约束：未推 `main`、未改版本号、未发布、未删旧素材、未 force；未跑 `build-*` / `vite` / `release-check` / `publish.sh`；未改 `src/`。
> Token 使用：仅进程环境变量 + 临时 `GIT_ASKPASS`，已 `unset credential.helper`，脚本用完即删，未落盘。

---

## 0. 结论

| 交付 | 状态 | 位置 / 证据 |
|---|---|---|
| 3 张风格样张（标题 key art / 人物立绘 / 事件插画） | **已交** | `public/assets/r25/{keyart,portraits,events}/**`；同屏对比 `docs/art/R25/compare/01-three-samples-1920x1080.png` |
| 1 页 style bible 摘要 | **已交** | `docs/art/R25/STYLE-BIBLE-1P.md` + 视觉版 `docs/art/R25/compare/07-style-bible-1p-1920x1080.png` |
| 完整 STYLE-BIBLE | **已交** | `docs/art/R25/STYLE-BIBLE.md` |
| B 可直接引用的 token | **已交** | `docs/art/R25/tokens.css` / `tokens.json`（镜像 `public/assets/r25/tokens.css` / `tokens.json`） |
| ASSET-MAP（12 旧场景逐张判定 / v3 限制 / 3D / 字体） | **已交** | `docs/art/R25/ASSET-MAP.md` + 视觉版 `docs/art/R25/compare/06-asset-map-12-scenes-1920x1080.png` |
| 对比截图 | **已交** | `docs/art/R25/compare/` 9 张（1920×1080 + 390×844） |
| 预览页（可离线看） | **已交** | `docs/art/R25/preview/r25-preview.html`（含方案 A 字体预览副本，OFL 许可随附） |
| 旧素材零删除 | **已核** | `git diff --diff-filter=D --name-only main` 为空；只新增 `public/assets/r25/**`、`docs/art/R25/**`、本报告 |
| 标题字方案 A 未换 | **已核** | `tokens.css` 仍指向 `"Lingxu Title A","Ma Shan Zheng"`；未复制/替换字体文件 |
| `*-v3` 未回场景背景 | **已核** | 本卡未改 `src/scenes.js`；`ASSET-MAP.md` §3 列禁回清单；`main` 现状仍指向 v3，合并需带 `deliver/R23-C3F` H1 归位（见 §6 待 lead 定） |

**一句话方向**：夜墨青绿 · 暖灯旧纸 · 一点朱砂。3 张样张同一套色温/干笔/旧纸/单暖源/朱砂 ≤3%，放一起是同一个世界。

---

## 1. 交付物清单

### 1.1 新增资产（`public/assets/r25/`）

| 文件 | 尺寸 | 说明 |
|---|---|---|
| `keyart/r25-title-keyart-16x9.webp` / `.jpg` | 2560×1440 | 标题 key art 样张：左 40% 深青墨留白给标题/菜单；右侧山门、石阶、孤影、朱砂红带、一盏暖灯 |
| `portraits/r25-portrait-baitang-3x4.webp` / `.jpg` | 1680×2240 | 人物立绘样张：白棠（高马尾青带、旧白交领袍、铜线缠鞘剑、朱砂流苏；深青夜雾底） |
| `events/r25-event-alchemy-16x9.webp` / `.jpg` | 2560×1440 | 事件插画样张：丹房药账（陈执事递药、左手烧伤疤、年轻弟子、空账册 + 朱砂红线、三足铜炉、单盏油灯） |
| `tokens.css` / `tokens.json` | — | 与 `docs/art/R25/` 镜像 |
| `manifest.json` | — | 路径/尺寸/sha256/用途/限制/AI 披露 |

### 1.2 文档（`docs/art/R25/`）

- `STYLE-BIBLE.md`：完整版（诊断、色板、笔触/材质、光向、字体、3D 桥接、token、资产治理、AI 披露、验收清单）。
- `STYLE-BIBLE-1P.md`：**1 页摘要**（色板、笔触/材质、光向、必须有/绝对不许、字体、旧图/v3/3D 一句话、三张样张）。
- `ASSET-MAP.md`：12 旧场景逐张判定；v3 允许/禁止用途；旧素材零删除台账；字体与 3D 归属；R25 新增资产。
- `tokens.css` / `tokens.json`：色板、字体、光、3D 桥接、旧变量别名。
- `gen/prompts.md`：AI 生成记录、提示词、候选与披露口径。
- `gen/raw/`：原始候选（最终稿 + 未采用候选，均保留）。
- `preview/r25-preview.html`：对比/预览页；`preview/fonts/` 仅放方案 A 预览副本 + OFL 许可（不替代 `public/assets/fonts/`）。
- `compare/`：9 张对比截图（见 §5）。

### 1.3 报告

- `docs/handoff/REPORT_R25-C-1.md`（本文件）。

---

## 2. 三张样张：怎么保证“同一个世界”

| 维度 | 三张共同口径 |
|---|---|
| 色温 | 冷青主导（样张均值 R<G/B），暖色只从画面内一盏灯/侧后轮廓来 |
| 色板 | 青墨 `#0b1b1f`、夜墨 `#05070c`、雾青 `#9fb0a8`、旧纸 `#d9cba8`、暖灯 `#e0b36a`、朱砂 `#b23b32`（≤3%） |
| 笔触 | 干笔飞白 + 断线墨线 + 矿物水洗 2–3 层 + 旧宣纸颗粒；非塑料、非 3D 渲染、非赛璐璐 |
| 光向 | 冷雾从左上/远处来；暖灯从画面内单灯来；人物侧后暖轮廓光 |
| 构图母题 | 门/阶/山/松/灯/册/剑/符；朱砂只做“一点”（红带/流苏/红线） |
| 画面内文字 | 一律无文字、无印章、无水印、无 logo、无 UI |
| 实测 | 标题 `lum 0.400 / sat 0.115 / R−B −0.088`；立绘 `0.439 / 0.121 / −0.040`；事件 `0.359 / 0.086 / −0.011` |

**AI 披露**：3 张均为 **AI 文生图**（Trae `GenerateImage`，2026-12-21），非人工手绘；未使用第三方艺术家姓名或受版权保护的具体作品/角色。提示词、候选、披露口径见 `docs/art/R25/gen/prompts.md`。后续商店页/宣传物料按 P-01/P-02/P-04 口径标注“AI 辅助生成”。

**未采用候选**（保留在 `gen/raw/`）：`title-keyart-r25.jpg`（偏亮浅纸底，金色标题对比不足）、`portrait-baitang-r25.jpg`（浅纸底，与夜景并置偏亮）；最终采用 `-b` 深青墨夜景版。

---

## 3. Style Bible 摘要（1 页，详见 `STYLE-BIBLE-1P.md`）

- **色板**：夜墨 `#05070c` / 青墨 `#0b1b1f`（55–65%）/ 中景青 `#1b3a3d` / 雾青 `#9fb0a8`（15–25%）/ 旧纸 `#d9cba8`（10–20%）/ 暖灯 `#e0b36a`（5–10%）/ 朱砂 `#b23b32`（≤3%）/ 灵玉 `#8fd0a8`（≤2%）。
- **笔触/材质**：旧宣纸/绢本肌理、干笔飞白断线、矿物水洗、暗部青墨叠、至少 30% 留白/雾。
- **光向**：冷雾左上/远处 + 暖灯画面内单灯 + 人物侧后暖轮廓；禁正面平光/无源霓虹/多色补光。
- **必须有**：旧纸肌理、青墨暗部、雾青远山、单暖源、朱砂点睛、东方母题、画面内无文字。
- **绝对不许**：纯黑死黑大面积、荧光青/紫/赛博、3D 塑料/玻璃进 2D、二次元赛璐璐厚涂、大面积红/金、西式奇幻/日式鸟居/欧式书架/现代物件、把 v3 放回场景背景、删除旧素材、替换标题方案 A 字体。
- **标题字**：方案 A **Ma Shan Zheng** 不动；字号沿用 H2 实测 112 / 98.35 / 58.5px（1920/1366/390）；优化建议只提“单行、0.02em 字距、软阴影、左侧深墨托底”，不擅自换字。
- **正文/题记**：Noto Serif SC 16px/1.75；LXGW WenKai 可选作短题记；不新增第四套中文字体。
- **3D 后山/云游**：保留低模 `flatShading` 切面；雾统一 `#9fb0a8/#aebfbb`、曝光 `1.0–1.1`、饱和 `0.85`、暖阳 `#ffd8a4`、冷半球 `#bfd8e2`、粗糙度 `0.86–0.96`；切面即“皴法”，不追求写实贴图；本卡不改 3D 代码。

---

## 4. ASSET-MAP 摘要（详见 `docs/art/R25/ASSET-MAP.md`）

### 4.1 12 张旧水墨场景（零删除）

| 判定 | 数量 | 场景 |
|---|---|---|
| 保留 | 8 | 01 宗门舆图、02 山门、04 藏经阁、07 剑冢、09 渡劫台、10 符山·朱砂崖、11 阵眼·旧阵窟、12 百宝阁 |
| 保留 + 轻调色 | 2 | 03 宗门广场（压高光/加雾）、05 迷雾森林（降饱和/加青雾） |
| 计划重制 | 1 | 06 丹房（去紫/单暖源，R25 重制候选 #1；旧图保留归档，新图未就绪前仍用旧图） |
| 让位给新图 | 1 | 08 秘境（荧光青蓝洞窟让位给 **R25 新绘水墨**，不是 v3；旧图保留归档/画廊，新图未就绪前仍用旧图） |

- 12 张旧场景仍是**场景背景唯一来源**；旧图不删、不覆盖。
- `main` 的 `src/scenes.js` 目前仍指向 `*-v3`；`deliver/R23-C3F` 的 H1 已做 12 处归位。**合并时必须保留 H1 归位**，B 改 UI 不得回退（禁回清单见 ASSET-MAP §3）。

### 4.2 `*-v3`（只做事件 CG / 画廊 / 商店图）

- 12 组 `*-v3` + `keyart-v3-*`：允许事件 CG / 过场 / 画廊 / 商店图；**禁止回到场景背景**。
- 现有 `src/break-cine.js` 用 `cave-v3` / `tribulation-v3` / `realm-v3` 作破境过场，`src/prologue.js` 用 `keyart-v3-a` 作序章，均属事件过场，允许。
- 场景背景对应旧图清单：`gate-v2.jpg`、`sect-map-hi.jpg`、`plaza.jpg`、`pano/library.jpg`、`pano/forest.jpg`、`pano/alchemy.jpg`、`pano/sword.jpg`、`pano/realm.jpg`、`scenes/tribulation.jpg`、`pano/fu.jpg`、`pano/zhen.jpg`、`pano/shop.jpg`。

### 4.3 字体 / 3D / 其他旧资产

- 标题方案 A：`MaShanZheng-subset.woff2` 在 `deliver/R23-A1`（OFL 1.1），合并后路径 `public/assets/fonts/MaShanZheng-subset.woff2`；本卡不改字、不替换。
- W7 16 张立绘、H04R 头像/图标、既有 CG、8 张结局图、W7 标题 keyart 全部保留；R25 新图只作候选/基准，不覆盖。
- 3D 后山/云游：保留低模；桥接数值见 bible §5；本卡不改 `src/shijing.js` / `src/yujian/*`。

---

## 5. 对比截图（`docs/art/R25/compare/`）

| 文件 | 视口 | 内容 |
|---|---|---|
| `01-three-samples-1920x1080.png` / `01-three-samples-390x844.png` | 桌面/手机 | 三张样张同屏 + 8 色板，验证同一世界 |
| `02-title-in-context-1920x1080.png` / `02-title-in-context-390x844.png` | 桌面/手机 | 新 key art + 标题方案 A（Ma Shan Zheng 112/58.5px）上下文，验证左侧留白/金色对比/竖屏裁切 |
| `03-style-bridge-1920x1080.png` | 桌面 | 旧水墨山门 / v3 山门 / R25 keyart / 3D 后山四联对比 |
| `04-portrait-before-after-1920x1080.png` | 桌面 | W7 白棠旧立绘（保留）vs R25 白棠样张 |
| `05-event-before-after-1920x1080.png` | 桌面 | 既有 CG `s01_gate`（保留）vs R25 丹房药账样张 |
| `06-asset-map-12-scenes-1920x1080.png` | 桌面 | 12 张旧场景逐张判定总览（保留/轻调色/重制/让位） |
| `07-style-bible-1p-1920x1080.png` | 桌面 | 一页 style bible 视觉版 |

预览页：`docs/art/R25/preview/r25-preview.html`（离线可开；相对路径指向仓库内素材；标题字体为方案 A 预览副本 + OFL 许可）。

---

## 6. 验证记录

| 项 | 结果 |
|---|---|
| `tokens.json` / `manifest.json` JSON 解析 | OK |
| 样张尺寸 | keyart 2560×1440、portrait 1680×2240、event 2560×1440，均 WebP/JPG 双格式 |
| 对比截图尺寸 | 9 张：1920×1080（7）+ 390×844（2） |
| 预览页（Playwright/Chrome 1920×1080） | `images_all_ok: True`、`title_font_loaded: True`、pageerrors 0、console errors 0 |
| `git diff --stat main -- src package.json` | 空（未改源码/版本号） |
| `git diff --diff-filter=D --name-only main` | 空（零删除） |
| `git status --short` | 仅 `?? docs/art/R25/`、`?? public/assets/r25/`（加本报告后提交） |
| 未跑命令 | 未跑 `build-*` / `vite` / `release-check` / `publish.sh`；未部署；未 push main |

> 说明：为拍对比截图，仅用 `python3 -m http.server` 起本地静态服务 + Playwright 打开预览页，不是项目构建；服务已停、临时脚本已删。

---

## 7. 与卡 B 协调 / 待 lead 定

### 7.1 给卡 B（可直接引用）

- Token：`docs/art/R25/tokens.css`（镜像 `public/assets/r25/tokens.css`）；B 可复制为 `src/r25-tokens.css` 并全局引入；旧变量 `--bg/--ink/--gold/--line/--panel/--serif/--lx-*` 已在文件末尾做别名，组件无需改名。
- 字体 token：`--r25-font-display`（方案 A）、`--r25-font-serif`、`--r25-font-kai`、`--r25-font-ui`；标题字号 token 112/98.35/58.5px。
- 3D token：`--r25-3d-fog`、`--r25-3d-fog-density`、`--r25-3d-exposure`、`--r25-3d-saturation`、`--r25-3d-sun`、`--r25-3d-hemi-sky` 等。
- 占位资产：`public/assets/r25/keyart/r25-title-keyart-16x9.webp`、`public/assets/r25/portraits/r25-portrait-baitang-3x4.webp`、`public/assets/r25/events/r25-event-alchemy-16x9.webp`（样张，不是全量替换）。
- 防回退：B 改 UI/场景卡时不要把 `*-v3` 放回场景背景；场景背景以 `ASSET-MAP.md` §3 旧图清单为准。

### 7.2 待 lead 定

1. **H1 归位合并**：`main` 的 `src/scenes.js` 仍指向 `*-v3`；`deliver/R23-C3F` 已做 12 处旧图归位。本卡未改 `src/scenes.js`，合并时请带上 H1（或指定一张卡合入），避免主线回退。
2. **标题页换图**：是否把标题主视觉换成 `r25-title-keyart-16x9`（当前仍用 W7 keyart）；换用需同步 9:16 竖版裁切。
3. **旧场景后续批次**：06 丹房重制、08 秘境让位给 R25 新水墨的排期；03/05 轻调色走 CSS/后期还是重导图。
4. **3D 桥接落地**：`shijing.js` 当前无雾，建议补 `FogExp2(#9fb0a8, 0.004–0.006)`；与 `yujian` 的 `#aebfbb 0.0055` 统一；由哪张卡改代码。
5. **AI 披露口径**：本卡按“AI 辅助生成 / 非人工手绘”记录；商店页/宣传物料最终口径按 P-02/P-04 执行。
6. **字体合并**：方案 A `MaShanZheng-subset.woff2` 仍在 `deliver/R23-A1`；需随标题方案 A 合并进 `public/assets/fonts/`，本卡未重复提交字体到主目录。

---

## 8. 未做 / 边界

- 未删除、未覆盖任何旧素材；未改 `src/`、未改版本号、未发布、未推 `main`、未 force。
- 未跑构建/发布门禁（按本卡要求）；未做全量资产重绘（本卡只交 48h 样张门 + 归属/口径）。
- 未把 R25 keyart 接到标题页（等 lead 定）；未改 3D 代码（等后山/云游卡/lead 定）。
- 未使用外部市场数字；本报告所有宣称均有仓库路径依据。

---

## 9. 提交与推送

- 分支：`deliver/R25-C-1`（从 `main @ 46e34853` 拉出）。
- 提交内容：`docs/art/R25/**`、`public/assets/r25/**`、`docs/handoff/REPORT_R25-C-1.md`。
- 推送：仅推 `deliver/R25-C-1` 到 `origin`（`Hangee-AI/xiuxian-assist`）；未推 `main`；提交哈希见分支 HEAD。
