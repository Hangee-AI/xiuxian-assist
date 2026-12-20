结论：**PASS（A1 范围内定稿）**——方案 A（马善政毛笔楷书）从「试排通过」推到「标题页排版定稿」：字重/字号/字距/行距/颜色成文并锁定；1920×1080 / 1366×768 / 390×844 三档实机截图与计算样式留档；横版/方版字标（透明底 PNG + 纯轮廓 SVG 矢量源）、单色/反白、最小尺寸、净空区、与小图标共存对照全部交付。**A2 另见 `REPORT_R23-A2.md`；本卡未动 A2 流程、未删旧文件、未改路由/存档 key。**

> 日期：2026-12-20 · 卡：R-23 A1 标题定稿与字标
> 基线：`deliver/W8-INT2 @ fb2852fbedc8c7a0f6f6525c2be71b679984fa83`（含 H1–H4 终版）
> 工作分支：`deliver/R23-A1`
> 口径：`docs/handoff/DISPATCH_R23_LAUNCH_GRADE.md` §1 / §2-A1 / §5

## 1. 做了什么（定稿结论）

| 项 | 定稿结果 |
|---|---|
| 标题字 | 方案 A 正式默认：`Lingxu Title A` = **Ma Shan Zheng（马善政毛笔楷书）**，本地子集 `public/assets/fonts/MaShanZheng-subset.woff2`（OFL 1.1，不引外链）；`?title=B/C` 仍可切换，文件/样式未删 |
| 字体统一 | 本轮补齐 H2 遗留：标题页副标、副句、菜单英文、8 个副菜单按钮、命簿条、页脚、合规入口全部显式使用 **Lingxu Serif**（`NotoSerifSC-subset.woff2`），按钮显式继承，避免 `<button>` 回落系统 Arial；逐项锁定行高 |
| 主视觉 | **保留** `public/assets/art/w7/keyart-title-16x9.webp`（竖屏 `keyart-title-9x16.webp`）；结构不动（2 主菜单 + 8 副菜单 + 命簿条 + 页脚/合规条） |
| 三档实机 | 1920×1080、1366×768、390×844 全部实机截图；无 JS 错误、无失败请求、无横向滚动、标题不裁切；首帧标题可见 27–74 ms（导航起算，见 §4） |
| 字标 | 横版/方版各一套：透明底 PNG（1600×623 / 1200×1200）+ 纯轮廓 SVG 矢量源；主色 / 单色 / 反白三版本；另出「墟」印图标 512/128/64/48/32 px；与小图标共存对照见 §5 |
| 说明 | §2 逐项数值、§3 字重与压暗理由、§4 三档验收、§5 字标规范、§6 改动/证据/门禁/残留 |

## 2. 标题页排版定稿规格（三档实测计算值）

> 取样方式：Playwright + 系统 Chrome 157 打开构建产物 `dist/` 缺省 `/`（无 `?title=`，即 A），`document.fonts.ready` 后取 `getComputedStyle`；原始值见 `docs/review/r23/A1/title-styles.json`。视口高度不足 520 的横屏断点未在三档内，沿用既有压缩规则。

### 2.1 标题 / 副标 / 副句

| 元素（选择器） | 1920×1080 | 1366×768 | 390×844 | 颜色 / 字体 / 说明 |
|---|---|---|---|---|
| 标题「灵墟」`.intro-title` | **112 px** · ls **17.92 px**（.16em）· lh **117.6 px**（1.05） | **98.35 px** · ls **15.74 px**（.16em）· lh **103.27 px**（1.05） | **58.5 px** · ls **7.02 px**（.12em）· lh **61.43 px**（1.05） | `#E8C98A`（rgb 232,201,138）；`Lingxu Title A` 400；阴影 `0 1px 0 rgba(24,14,7,.55), 0 2px 12px rgba(3,7,10,.62), 0 0 30px rgba(232,201,138,.16)`，5.6 s 呼吸（金晕 26↔42 px）；`font-size: clamp(64px, 7.2vw, 112px)`，≤700px 改 `clamp(50px,15vw,64px)` |
| 副标题 `LINGXU · 仙途` `.title-en` | **10.5 px** · ls **5.88 px**（.56em）· lh **14.91 px**（1.42） | 10.5 px · 5.88 px · 14.91 px | **12 px** · ls **6.72 px**（.56em）· lh **17.04 px**（1.42） | `rgba(199,181,148,.72)`；`Lingxu Serif`；阴影 `0 1px 8px rgba(3,7,10,.6)`；`margin-top: 8px` |
| 副句「入此墟者…」`.intro-sub` | **13.5 px** · ls **4.05 px**（.30em）· lh **19.98 px**（1.48） | 13.5 px · 4.05 px · 19.98 px | **12 px** · ls **2.64 px**（.22em）· lh **17.76 px**（1.48） | `rgba(224,209,184,.78)`；`Lingxu Serif`；阴影 `0 1px 10px rgba(3,4,8,.4)`；前置 26×1 px 金线（`rgba(232,201,138,.72)→transparent`） |
| 朱印「墟」`.intro-seal` | 58×58 px / 字 27 px | 58×58 / 27 px | 46×46 / 22 px | 字 `#E8C98A`；1 px `rgba(232,201,138,.36)` 边；底 `linear-gradient(155deg, rgba(12,25,31,.86), rgba(6,12,17,.82))` |

### 2.2 菜单字

| 元素（选择器） | 1920×1080 | 1366×768 | 390×844 | 颜色 / 字体 / 容器 |
|---|---|---|---|---|
| 主项「新开一世」`.title-item.primary .ti-cn` | **24 px** · ls **5.76 px**（.24em）· lh **33.6 px**（1.4） | 24 px · 5.76 px · 33.6 px | **19 px** · ls **3.80 px**（.20em）· lh **26.6 px**（1.4） | `#F7EFE1`（rgb 247,239,225）；`Lingxu Serif`；阴影 `0 1px 10px rgba(2,4,8,.5), 0 0 18px rgba(232,201,138,.18)`；主项 `min-height: 60px`，左 2 px `rgba(232,201,138,.70)`，底 1 px `rgba(232,201,138,.16)`，底纹 `linear-gradient(90deg, rgba(232,201,138,.16), rgba(8,20,26,.28) 70%, transparent 94%)` |
| 主项英文 `NEW LIFE` `.title-item.primary .ti-en` | **10 px** · ls **2.80 px**（.28em）· lh **12 px**（1.2） | 10 px · 2.80 px · 12 px | **12 px** · ls **3.36 px**（.28em）· lh **14.4 px**（1.2） | `rgba(208,187,150,.66)`；`Lingxu Serif` |
| 次项「继续命途」`.title-item .ti-cn` | **22 px** · ls **5.28 px**（.24em）· lh **30.8 px**（1.4） | 22 px · 5.28 px · 30.8 px | **19 px** · ls **3.80 px**（.20em）· lh **26.6 px**（1.4） | `#F3EADB`（rgb 243,234,219）；`Lingxu Serif`；次项左 1 px `rgba(232,201,138,.26)`、底 1 px `rgba(232,201,138,.10)`、底纹 `rgba(6,18,24,.34)→.08 72%→transparent 92%` |
| 次项英文 `CONTINUE` `.title-item .ti-en` | **10 px** · ls **2.80 px**（.28em）· lh **12 px**（1.2） | 10 px · 2.80 px · 12 px | **12 px** · ls **3.36 px**（.28em）· lh **14.4 px**（1.2） | `rgba(202,184,154,.48)`；`Lingxu Serif` |
| 8 个副菜单按钮 `.title-secondary button` | **12 px** · ls **2.16 px**（.18em）· lh **14.4 px**（1.2） | 12 px · 2.16 px · 14.4 px | **12 px** · ls **0.96 px**（.08em）· lh **14.4 px**（1.2） | `rgba(224,214,196,.62)`；`Lingxu Serif`；3 列网格，宽 400 px / 400 px / 334 px，`min-height: 44px`，容器上边 `rgba(232,201,138,.10)`、单项底边 `rgba(232,201,138,.06)` |
| 入口说明 `.title-quick` | **12 px** · ls **1.20 px**（.10em）· lh **17.04 px**（1.42） | 12 px · 1.20 px · 17.04 px | **12 px** · ls **0.72 px**（.06em）· lh **18.6 px**（1.55） | `rgba(205,194,174,.56)`；`Lingxu Serif` |
| 命簿条 `.title-save` | 标签 11 px ls 2.2 px；正文 13 px ls 0.78 px lh 20.8 px（1.6） | 同 1920 | 标签 12 px ls 2.4 px；正文 12 px ls 0.72 px lh 19.2 px（1.6） | 标签 `#E8C98A`；正文 `rgba(242,232,213,.72)`；`Lingxu Serif`；左边 1 px `rgba(232,201,138,.28)` |

> 按钮容器尺寸：主项/次项统一 `padding: 13px 14px 12px`（≤700px `11px 12px 10px`），主菜单宽 400 px（移动端 100%）；菜单字统一 `Lingxu Serif`，不随平台系统字体漂移。

### 2.3 页脚 / 合规条

| 元素（选择器） | 1920×1080 | 1366×768 | 390×844 | 颜色 / 说明 |
|---|---|---|---|---|
| 按键提示 `.title-keys` | **11.5 px** · ls **1.15 px**（.10em）· lh **16.1 px**（1.4） | 11.5 px · 1.15 px · 16.1 px | **隐藏**（`display:none`，390 不占位） | `rgba(200,189,170,.46)`；按键名 `rgba(232,201,138,.72)`；`Lingxu Serif` |
| 版本/提示 `.title-meta` | **10.5 px** · ls **1.68 px**（.16em）· lh **14.7 px**（1.4） | 10.5 px · 1.68 px · 14.7 px | **12 px** · ls **1.92 px**（.16em）· lh **16.8 px**（1.4） | `rgba(200,189,170,.46)`；上边 1 px `rgba(232,201,138,.08)`；`Lingxu Serif` |
| 合规入口 `.title-legal button` | **10 px** · ls **0.60 px**（.06em）· lh **12 px**（1.2） | 10 px · 0.60 px · 12 px | **12 px** · ls **0.48 px**（.04em）· lh **14.4 px**（1.2） | `rgba(217,211,198,.48)`；`min-height: 44px`；`Lingxu Serif`；390 上「第三方授权」自然换到第二行，未裁切 |
| 页脚总高 `.title-foot` | 101.8 px（top 790.9 / bottom 892.7） | 101.8 px（top 627.7 / bottom 729.5） | 139.6 px（top 612.3 / bottom 751.9） | 均在视口内 |

## 3. 定稿说明：为什么是这个字重、这个压暗方式

### 3.1 字重：为什么固定 400

- **Ma Shan Zheng 只有 400 一档**；用真实 400 轮廓呈现毛笔提按与飞白，不做合成加粗。合成 bold 会把笔锋糊成金块，直接破坏「手写题字」质感。
- 标题页是「细金线 + 暖白菜单 + 写实山门」的结构：主标题 400 的墨迹粗细与 1 px 金线、`Lingxu Serif` 400 的小字同一量级，不会压过右侧山门/灯/人影；如果加粗，左侧会变成一块高对比金块，视觉重心从「山门」被拉回「字」。
- 390 下标题降到 58.5 px，400 仍保留笔画间隙；合成加粗会糊掉「灵」「墟」的细笔，触屏小尺寸反而更难认。
- 兜底 `NotoSerifSC-subset` 同为 400，字体加载失败/切换 B/C 时字重不跳变。

### 3.2 压暗：为什么是「左侧渐变 + 极淡径向」而不是黑幕/毛玻璃箱

- 主视觉明暗分布是**右亮左暗**：右侧有灯笼、山门匾额、石阶和红披风人影（第一眼焦点），左侧是深色山壁与雾。文字占左侧 560 px，因此只在左侧加暗，右侧主视觉不被压灰：
  - `.title-shade` 两层：横向 `linear-gradient(96deg, rgba(4,12,17,.86) 0%, rgba(4,12,17,.68) 26%, rgba(4,10,14,.32) 52%, rgba(4,8,12,.10) 78%, rgba(4,8,12,.28) 100%)`；纵向 `rgba(3,8,12,.38) → transparent 24%–60% → rgba(2,5,8,.78)`。横向在 52% 已降到 .32，保证山门、灯笼仍透亮。
  - `.title-shell::before` 只做局部托底：`radial-gradient(120% 110% at 0% 50%, rgba(6,20,27,.50) 0%, rgba(6,20,27,.28) 40%, rgba(6,20,27,.08) 68%, transparent 86%)`，`inset: -40px -84px -32px -64px`，**无边、无圆角、无 backdrop-filter**；底图另做 `brightness(.8) saturate(.98) contrast(1.06)`。
- 为什么不是全屏黑幕：会把山门/灯/人物一起压死，标题页看起来像「暗色模板 + 贴图」；为什么不是毛玻璃/实心卡片：会在写实水墨上切出明显矩形，正是 §1 要避免的「AI 拼贴感」；为什么不用纯黑文字底：保留暗青（#04121A 系）与青绿主色一致，不把画面切成冷暖两块。
- 可读性靠「压底 + 墨影 + 金晕」三层：标题 `0 1px 0 rgba(24,14,7,.55)`、`0 2px 12px rgba(3,7,10,.62)`、`0 0 30px rgba(232,201,138,.16)`，在左侧雾最亮的 390 竖屏也不发虚；菜单不用实心按钮，改左细金线 + 极淡底，主项 2 px 金线，层次靠线宽/字重而不是色块。
- 压暗被限制在左侧，使右侧灯笼（暖橙）与左侧暖金字形成呼应；第一眼仍是「山门 + 入墟者」，第二眼才是标题与菜单。

## 4. 三档实机验收（证据）

证据：`docs/review/r23/A1/shots/title-{1920x1080,1366x768,390x844}.png`；原始计算值/布局/字体/错误：`docs/review/r23/A1/title-styles.json`；复跑脚本：`docs/review/r23/A1/tools/capture-title.py`。

| 视口 | 截图 | 布局（`.title-shell` top/bottom；`.title-foot` bottom） | 横向溢出 / 标题裁切 | 字体加载 | JS 错误 / 失败请求 | 首帧（导航起算） |
|---|---|---|---|---|---:|---:|
| 1920×1080 | `title-1920x1080.png`（1920×1080） | 155.3 / 924.7；foot 892.7（视口 1080） | `overflowX=false`；title scrollW=clientW=278 | `Lingxu Title A` + `Lingxu Serif` 已 loaded | 0 / 0 | title 74.1 ms，bg 74.1 ms（`bgReady`） |
| 1366×768 | `title-1366x768.png`（1366×768） | 6.5 / 761.5；foot 729.5（视口 768） | `overflowX=false`；title scrollW=clientW=244 | 同上 | 0 / 0 | title 30.5 ms，bg 22.0 ms |
| 390×844 | `title-390x844.png`（390×844） | 70.1 / 773.9；foot 751.9（视口 844） | `overflowX=false`；title scrollW=clientW=156 | 同上 | 0 / 0 | title 27.3 ms，bg 64.5 ms |

- 三档均命中 `html[data-title="A"]`（缺省即 A），主菜单 2 项 + 副菜单 8 项 = 10 个按钮；存档条文本可见。
- 1366×768 垂直余量较小（shell bottom 761.5 / 768，余 6.5 px），本轮锁定行高后未溢出；后续若再增页脚行需复测此档。
- 截图前已写 `lingxu.legal.health.v1=1`（隐藏健康忠告底栏）与 `lingxu.hint.yujian.v1=1`（不弹首次云游提示），与 H2 口径一致；适龄徽标保留。

## 5. 字标（logo）系统

### 5.1 交付文件（`docs/packaging/logo/`）

| 类型 | 文件 | 规格 | 用途 |
|---|---|---|---|
| 横版字标 | `lingxu-wordmark-horizontal-primary.svg` / `.png` | SVG 纯轮廓 viewBox 703.38×273.85；PNG **1600×623** 透明底；主字 `#E8C98A` + 副标 `#C7B594`；比例约 2.57:1 | 标题页/商店页/预告片尾卡/导航条等横向主位 |
| 横版单色 | `lingxu-wordmark-horizontal-mono.svg` / `.png` | 单色 `#14110D`；1600×623 透明底 | 浅底文档、press kit、印刷品 |
| 横版反白 | `lingxu-wordmark-horizontal-inverse.svg` / `.png` | 单色 `#FFFFFF`；1600×623 透明底 | 深色背景/截图叠标 |
| 方版字标 | `lingxu-wordmark-square-primary.svg` / `.png` | SVG 600×600；PNG **1200×1200** 透明底；`#E8C98A` + `#C7B594` | 方形 tile、分享卡、头像位、胶囊底字 |
| 方版单色 / 反白 | `lingxu-wordmark-square-mono.svg/.png`、`lingxu-wordmark-square-inverse.svg/.png` | 同上方版规格，单色 `#14110D` / `#FFFFFF` | 单色印刷 / 深底反白 |
| 小图标（共存用） | `lingxu-icon.svg`、`lingxu-icon-{512,128,64,48,32}.png` | 512×512 SVG/PNG，圆角墨底 `#0A1118` + 朱砂印 `#A63D30` + 金线 + 宋体「墟」`#F4E8DE`；透明圆角外 | 应用图标、favicon 32/48、与横版字标并排的 32/48/64 小图标 |
| 对照预览 | `docs/review/r23/A1/logo/logo-preview.png` | 深底/浅底/单色/反白/共存 1420×900 | 验收与规范示意 |
| 度量记录 | `docs/packaging/logo/logo-metrics.json` | 字形轮廓来源、viewBox、主字墨迹高、净空区计算 | 复核最小尺寸/净空区 |
| 生成脚本 | `docs/review/r23/A1/tools/make_wordmark.py`、`render_assets.py` | 从仓库 OFL 子集字体取真实轮廓 → SVG → Chromium 透明底 PNG | 可复跑；不依赖系统字体/外链 |

> 矢量源为**纯 `<path>` 轮廓**（无 `<text>`、无外链字体）：主字标取自 `public/assets/fonts/MaShanZheng-subset.woff2`，副标与图标「墟」取自 `public/assets/fonts/NotoSerifSC-subset.woff2`；两者均为 OFL 1.1，沿用仓库现有 `LICENSE-MaShanZheng.txt` / `LICENSE-NotoSerifSC.txt`（未改授权文件）。

### 5.2 最小使用尺寸

| 版本 | 屏幕最小 | 印刷最小 | 低于此尺寸 |
|---|---:|---:|---|
| 横版字标（primary/mono/inverse） | **宽 ≥ 240 px**（高约 93 px） | 宽 ≥ 45 mm | 改用方版或小图标，不要继续缩小副标 |
| 方版字标（primary/mono/inverse） | **≥ 96 × 96 px** | ≥ 18 × 18 mm | 改用 `lingxu-icon`（32/48/64 px） |
| 小图标 | **≥ 32 px**（favicon 32、应用图标 512） | ≥ 8 mm | 16 px 以下只保留「墟」字印章轮廓，不用本套细节版 |

### 5.3 净空区（clear space）

- 定义 `X = 主字标「灵墟」墨迹高度`（横版 SVG 中 182.57 单位；输出 PNG 中约 415 px；方版 162.48 单位 / 约 325 px）。
- **横版净空区 = 0.25X**，已烘进 SVG/PNG 透明边距（SVG 四边 45.64 单位；1600 px 输出约 104 px），外部不得再压字/压线。
- **方版净空区 ≥ 0.5X**，资产本身透明边距为 129.24 单位（约 0.795X），大于下限；放置时四周至少保留 0.5X。
- 与小图标并排时：**图标高 ≥ 32 px，图标与字标间距 = 0.5 × 图标高**（32→16 px、48→24 px、64→32 px）；字标宽度不得低于最小 240 px。预览图已按 64/48/32 px 三档验证：32 px 时朱砂印与「墟」仍可辨；三档横版字标均保持 242 px 实宽（≥240 px 最小宽）。

### 5.4 单色 / 反白规则

- **主色**：仅用于深色/暗青背景（标题页、商店深底、预告片）。主字 `#E8C98A`、副标 `#C7B594`，不得改红/改白；主色不用于浅底。
- **单色 `mono`**：全标统一 `#14110D`，仅用于浅底（纸张/白底文档）；不保留副标透明灰，统一一色。
- **反白 `inverse`**：全标统一 `#FFFFFF`，用于深色照片/截图/视频叠标，确保对比；不描边、不加外发光。
- 不改变字标比例、字距、主副字相对位置；不把朱砂印单独染色或旋转。

### 5.5 与 favicon / 应用图标的共存

- 小图标 `lingxu-icon` 与标题页左侧「墟」印章同源（红底金线 + 宋体「墟」），可与横版字标并排、也可单独作为 favicon/应用图标；预览图 `docs/review/r23/A1/logo/logo-preview.png` 展示 32/48/64 px 图标 + 横版字标（间距 0.5×图标高）与深/浅底三版本。
- 本轮**未改** `index.html` 现有内联 favicon 与 `press-kit/logo/` 旧资产（不删旧文件、不改路由）；新图标接入 favicon/应用图标/胶囊底字/尾卡属 A6/E 轨，待 lead 排期。

## 6. 改动文件、命令与残留

### 6.1 改动文件

- `index.html`：L368–380 新增 R-23 A1 定稿样式段（标题页文字统一 `Lingxu Serif`、按钮显式继承、逐项行高锁定）；未改 H2 的 `@font-face` / 三方案切换 / 主视觉 / 路由 / 存档 key。
- 新增（不覆盖旧资产）：`docs/packaging/logo/*`（18 个 SVG/PNG + `logo-metrics.json`）、`docs/review/r23/A1/**`（3 张截图、`title-styles.json`、`logo-preview.png`、`tools/*.py`）、本报告。
- 未改：`src/*`、`scenes.html`、`panorama.html`、`scripts/*`、`package.json`、版本号；未删除任何旧文件。

### 6.2 命令与门禁

- 标题实机截图/计算样式：`python3 docs/review/r23/A1/tools/capture-title.py` → 3 视口 `errors 0 failed 0`，写 `title-styles.json`。
- 字标生成/渲染：`python3 docs/review/r23/A1/tools/make_wordmark.py`、`python3 docs/review/r23/A1/tools/render_assets.py` → 退出 0，全部 PNG `RGBA`、alpha 0–255（透明底）。
- 门禁结果（与 A2 同批，日志在 `docs/review/r23/gates/`）：
  - `node --check src/*.js` → **PASS 157 / FAIL 0**（`gates/node-check.log`）。
  - `node scripts/validate-content.mjs` → **ERROR 0 · WARN 2**，退出 0（`gates/validate-content.log`）。
  - `node scripts/release-check.mjs` → **66 PASS / 0 FAIL**，退出 0（`gates/release-check.log`）。
  - 全量 `test-*` 30 个逐个跑（180 s 超时/个）→ **30/30 `rc=0`**，含 `test-title-page`、`test-first-card`、`test-w7-b5`、`test-w7-j00`（`gates/tests-summary.txt`；各测试日志 `gates/tests/`）。

> 注：为产出 `release-check` 与实机截图，本地执行了 `npm install --ignore-scripts`、`npm run build:all` 与一次增量 `npx vite build`（`dist/` 为 `.gitignore` 产物，不入库）；未改 `scripts/publish.sh`、未部署、未 push main/integration。

### 6.3 已知残留 / 待定

1. **favicon / 应用图标 / 胶囊底字尚未接入新字标**：本轮只交付字标资产与共存验证；`index.html` 现有内联 32×32「墟」favicon 与 `press-kit/logo/` 旧 logo 保留未动（不删旧文件）。接入属 A6（统一小件）/A4（Steam 胶囊）/E 轨，**待 lead 排期**。
2. **子集边界**：MaShanZheng/NotoSerifSC 子集覆盖当前标题页字符；字标只用了「灵墟 / LINGXU / 仙途 / 墟」，已全部在子集内。若后续把标题字体扩用到其它页面，需重新子集化（同 H2 残留）。
3. **1366×768 垂直余量 6.5 px**：定稿行高已锁定并验证不溢出；后续若增加页脚/菜单行需重跑 `capture-title.py` 复测。
4. **颜色口径是 rgba 叠在写实图上**：不同截图底色下实际合成色会略变，规格以 `title-styles.json` 的 CSS 计算值为准，不另做纯色背景版。
5. **字标中文主标 400 轮廓**：Ma Shan Zheng 无其它字重；若未来更换标题字体，需同步重跑 `make_wordmark.py` 更新矢量源与 PNG。
