# A-18 · 性能 / 兼容 / 移动 / 长时审计

> 2026-12-16 · 基线 `476da2c`（`git fetch origin && git reset --hard origin/main` 后 `HEAD=476da2c`；比派单基线 `6260ed4` 新，以最新为准）· **只报不改**：`src/`、`scripts/`、HTML 一行未改
> 线上实测对象：`https://xiuxian1-a10.pages.dev/`（标题页底部 `v0.2.1`；实测窗口 2026-12-16 23:02–23:59 CST）
> 测量环境：Linux x64 容器 · Node v22.23.4 · 无头 `Chrome/157.0.8103.38`（`/opt/google/chrome/chrome`）· WebGL = **SwiftShader 软件渲染** · 容器出口实测约 `0.1–0.3 MB/s`（≈1.6Mbps，见 §2 注）
> 本卡交付：`docs/handoff/REPORT_A-18.md` + `deliver/A-18/`（`audit-a18.mjs`、`measure-dist.mjs`、`CHECKLIST.md`、`results/*`、`shots/*`）
> 未运行：`build-*`、`vite`、`release-check`、`publish.sh`、`audit-story.mjs`；未部署、未 push。

## 0. 结论与 Gate 判定（先看这里）

| Gate 项 | 实测结论 | 判定 |
|---|---|---|
| 首屏 ≤3s | FCP 中位全档达标（标题 1.08–1.90s；主游戏 0.73–2.06s，冷缓存）；但 **LCP 冷缓存 1.3–22.7s、load 8–32s（1920 主游戏冷缓存 60s 超时 2/2）**（容器出口≈1.6Mbps 主导）；热缓存 FCP 0.64–2.11s、load 0.81–3.55s。**口径待 lead 定：若≤3s 指 FCP 则 PASS；若指 LCP/可交互则 FAIL** | **待定（FCP PASS / LCP FAIL）** |
| 包体 ≤400MB | **BLOCKED**：clone 无 `dist/`、`dist-share/`、`public/assets/`、`assets/`、`node_modules`（`results/static-repo.json`），不编造 dist 体积。线上侧：6 入口页 union 118 请求 / **9578KB transfer / 18337KB decoded**；单页最重 = 主游戏首屏 **4355KB**；`scenes.js` 字面量引用 20 个资产 **9.27MB**。未发现单页接近 400MB 的证据，但**完整 dist 总包需 lead 在完整工作区复跑 `measure-dist.mjs`** | **BLOCKED（需复跑）** |
| 1080p ≥60fps | 主游戏 1440/1920/390 均 **60.1fps**（p50 16.7ms）；标题 1440 **32.7fps** / 1920 **25.5fps**（p50 33.3/33.4ms，p95 83.3ms@1920）；后山 3D 1440/1920 **0.2fps**、390 **1.5fps**（SwiftShader 软件渲染保守下限）。**真 GPU 帧率 BLOCKED**；后山 3D 与标题需真机复测并做低配降级 | **BLOCKED（软件渲染下限不达）** |
| 1h 内存稳定 | 线上 `/scenes?first=1` 60 分钟实测（61 采样 / 235 次交互 / 0 error）：稳态 heapUsed **10.08–12.11MB**（末 11.52MB，较 1min +14.3%，峰值后回落），Nodes 523–1097（末 674），Listeners 114–187（末 141），无泄漏信号 | **PASS（页面/交互范围见 §6）** |
| 浏览器×分辨率矩阵 | Chromium 实测 1440×900 / 1920×1080 / 2560×1440 / 390×844：横向溢出 **0**；独立 HUD 内容块重叠 **0**；5 个 390 面板全屏 `overflowX=0`。**Win10/11 × Chrome/Edge/Firefox 与 390 两真机 BLOCKED**（脚本+检查表已交） | **部分实测 / 真机 BLOCKED** |
| 390×844 移动 | 无横向滚动、面板全屏；**但触控目标 <44px**：主游戏 HUD 6 键 57×40、标题次级菜单 7 键高 25px、后山顶栏高 26px、底部 tab 高 34px；`#vitalcard` top=118 与 `#hud` 底边=120 **2px 接触重叠**；`safe-area` 仅 1 处（`scenes.html:1253`） | **FAIL（P1）** |
| 离线 | **FAIL**：线上无 Service Worker（`getRegistrations()=0`、`controller=false`、`caches.keys()=[]`）；断网 reload `/` 与断网点击「启航」均 `chrome-error://` / `ERR_INTERNET_DISCONNECTED` | **FAIL（P0，或按口径待 lead 定）** |
| 弱网 | 4G 标题 FCP 2596ms / 主游戏 FCP 956ms；Fast 3G 标题 FCP 2104ms、主游戏 load 超 45s 超时；Slow 3G 标题 FCP 4824ms 且 25s 超时 | **WARN→FAIL（慢档）** |
| 阻断项 | P0×1（离线，口径待定）、P1×7、P2×4（见 §8） | **有阻断** |

---

## 1. 口径、环境与证据

- **基线**：`476da2c1bbc34a0b4b2b910e62c0ed839a564645`（`docs(proposal): 风回原→3D 御剑云游…`）；线上标题 `v0.2.1`、`app-version.json` `version=10`（2026-11-09 发布包，仓库 `package.json` `0.2.1`）。实测以**线上页面**为准；静态源码以本 clone 为准。
- **环境偏差（必须一起读数字）**：
  - 浏览器为 Linux 无头 Chrome 157，WebGL renderer = `ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)` → 3D/大画布 FPS 是**保守下限**，不能直接当 Win 真机结论。
  - 容器出口实测：`NotoSerifSC-subset.woff2` 1142752B 用时 3.85s（296KB/s）；`gate-lite.webp` 747008B 用时 3.46s（215KB/s）；`scenes.js` 971062B 用时 8.22s（118KB/s）。即**本机≈Slow 4G/1.6Mbps**，冷缓存 load 时间被网络放大，不代表正常宽带。
  - 以上偏差在表内保留原始数字，并标 **BLOCKED** 项；未编造真机/静态 dist 数值。
- **脚本**：`deliver/A-18/audit-a18.mjs`（零依赖 Node CDP；`--task static|first|bundle|fps|matrix|network|soak|all`）、`deliver/A-18/measure-dist.mjs`（完整工作区量 dist，clone 无 dist 时输出 BLOCKED）、`deliver/A-18/CHECKLIST.md`。
- **复跑**：
  ```bash
  node deliver/A-18/audit-a18.mjs --base https://xiuxian1-a10.pages.dev \
       --browser "<chrome/edge>" --out deliver/A-18 --task all
  node deliver/A-18/measure-dist.mjs --root "<完整工作区>"
  ```

---

## 2. 首屏预算表（线上冷/热缓存；1440 / 1920 / 390）

原始数据：`deliver/A-18/results/first-screen.json`、`first-screen.csv`。每档冷缓存 2 次（每次清浏览器缓存 + localStorage），随后热缓存 reload 1 次。

| 页面 | 分辨率 | 冷 FCP 中位(min–max) | 冷 LCP 中位 | 冷 DCL 中位 | 冷 load 中位 | 冷传输 KB | 资源数 | 热 FCP / DCL / load | 错误 |
|---|---|---|---:|---:|---:|---:|---:|---|---:|
| 标题 `/` | 1440×900 | **1080ms** (916–1244) | 1286ms | 1149ms | 11852ms | 2094 | 6 | 740 / 596 / 809ms | 0 |
| 标题 `/` | 1920×1080 | **1896ms** (1176–2616) | 19838ms* | 1695ms | 26799ms | 2095 | 6 | 1228 / 1166 / 1343ms | 0 |
| 标题 `/` | 390×844 | **1658ms** (1008–2308) | 6642ms | 1479ms | 19173ms | 2095 | 6 | 644 / 595 / 830ms | 0 |
| 主游戏 `/scenes?first=1` | 1440×900 | **766ms** (612–920) | 6254ms | 6170ms | 26379ms | 4355 | 24 | 1116 / 1224 / 1398ms | 0 |
| 主游戏 `/scenes?first=1` | 1920×1080 | **2060ms** (1212–2908) | 22740ms* | 22632ms* | **超时(2/2, 60s)** | 2986* | 14.5* | 2112 / 2641 / 3552ms | 0 |
| 主游戏 `/scenes?first=1` | 390×844 | **730ms** (676–784) | 7126ms | 7078ms | 27672ms | 4355 | 24 | 1000 / 1168 / 1353ms | 0 |

\* 本容器网络波动大（出口≈0.1–0.3MB/s + 并发采样）；1920 主游戏冷缓存两次均在 60s 内未触发 `load`（资源只抓到 13–16/24 个），LCP 中位含未完成加载的尾部大图，仅作风险提示，不作为真实宽带数值。**冷缓存 FCP 全部 ≤3s；冷缓存 LCP 与 load 均 >3s（且 load 被 1.1MB 字体 + 0.7MB 首图拖到 8–32s）；热缓存首屏 0.64–2.11s（load ≤3.55s）。**

**首屏关键资源（`results/bundle.json`）**：
- 标题 2080–2095KB：`NotoSerifSC-subset.woff2` **1116KB** + `gate-lite.webp` **730KB** + `gate-v2.jpg` **209KB** + JS 15KB + CSS 9KB + poster 16KB。字体 + 两张 gate 图 = **98%**。源码：`src/fonts.js:9-12` 每页注入 `@font-face`（全量 1 个 woff2，无 `unicode-range` 分片）；`index.html:178-179` 同时放 `gate-v2.jpg` 与 `gate-lite.webp` 两个 `<img>`（`prefers-reduced-motion` 时仅 `display:none`，仍会下载）。
- 主游戏 4355KB：`scenes.js?v=20261124` **949KB**（decoded 3.98MB，gzip 4.2×）+ **`dungeon.html` 587KB（首载即抓）** + `gate.jpg` 512KB + 18 张人物/卡图 2285KB（img 合计 19 张 2797KB）。源码：`src/scenes.js:6990` 在首屏直接 `fetch('./dungeon.html', { cache: 'no-store' })` 做可用性探测（同处还抓 `abyss.html`/`petal2d.html`/`shijing.html`），587KB 对首屏是纯浪费，应改按需/延迟/HEAD 或清单标记。
- 后山 1812KB = 字体 1116KB + `shijing.js` 696KB（decoded 2.77MB）；风回原 1142KB = 字体 1116KB + `petal2d.js` 26KB（**98% 是字体**）。
- 全景 1410KB = `pano.js` 832KB（decoded 3.73MB）+ `gate-sphere.jpg` 500KB + poster 78KB。
- 剑狱 1012KB / 83 请求（8s 口径）= 序章/立绘/精灵图；另有 `pfx-lite.js` 报错（见 §8 P1-2）。

**首屏预算建议（供 K-23 收口对照；非现行实测）**：

| 入口 | 现行 transfer | 建议首屏预算 | 主要动作 |
|---|---:|---:|---|
| 标题 `/` | 2.08MB | ≤700KB（HTML+JS+CSS ≤80KB + 字体 ≤300KB 分片/子集 + 单张 gate ≤250KB） | 去双 gate；字体按页/字形分片；首屏只留一张 LCP 图，动效层延后 |
| 主游戏 `/scenes?first=1` | 4.36MB | 首屏 ≤1.2MB、可交互 ≤2.5MB | 取消 587KB `dungeon.html` 预取；18 张人物/卡图（2.28MB）懒加载；`scenes.js` 拆路线/人物/第二幕按需 chunk；背景 gate 图压到 ≤250KB |
| 后山 `/shijing` | 1.81MB | ≤1.0MB（含字体） | 同字体策略；three 代码按需；3D 画质档 |
| 风回原 `/petal2d` | 1.14MB | ≤250KB（不含字体或字体 ≤100KB） | 不为 26KB 脚本下载 1.1MB 字体 |

---

## 3. 包体表（线上实载实测 + 静态 clone 状态）

### 3.1 静态 clone（`dist/` 缺失 → BLOCKED）

| 目录/文件 | 大小 | 文件数 | 备注 |
|---|---:|---:|---|
| `src/` | 6.79MB（7,124,994B） | 207 | 205 js / 1 css / 1 html；最大 `src/life.js` 540KB、`src/scenes.js` 478KB、`src/data_*` 若干 |
| 根 HTML（13 个） | 约 2.14MB | 13 | `dungeon.html` 1465070B、`scenes.html` 189409B、`panorama.html` 49951B、`shijing.html` 39894B、`index.html` 15626B |
| `docs/` | 40.79MB | 448 | 不进 dist |
| `scripts/` | 1.34MB | 344 | 不进 dist |
| `desktop/` | 12KB | 2 | — |
| `dist/`、`dist-share/`、`public/assets/`、`assets/`、`node_modules/` | **不存在** | 0 | **BLOCKED**：无法量静态 dist 总包体 |

- 说明：README 已声明「仓库是纯前端源码树，不含美术/音频素材与构建产物」；`.gitignore` 忽略 `dist/`、`public/assets/world/**` 等。静态总包 ≤400MB 的结论需完整工作区复跑：`node deliver/A-18/measure-dist.mjs --root "<完整工作区>"`（会输出 `static-dist.json`：`totalMB`、`underBudget`、`top20`、`over5MB`）。

### 3.2 线上 6 入口页实载（冷缓存，1440×900；`results/bundle.json`）

| 页面 | 请求数 | 传输 KB | 解码 KB | 错误 | 最大资源 Top3 |
|---|---:|---:|---:|---:|---|
| 标题 `/` | 6 | 2080 | 2137 | 0 | font 1116KB / gate-lite 730KB / gate-v2 209KB |
| 主游戏 `/scenes?first=1` | 24 | **4355** | 8187 | 0 | scenes.js 949KB / **dungeon.html 587KB** / gate.jpg 512KB |
| 后山 `/shijing` | 2 | 1812 | 3820 | 0 | font 1116KB / shijing.js 696KB |
| 山门 `/panorama` | 3 | 1410 | 4216 | 0 | pano.js 832KB / gate-sphere.jpg 500KB |
| 剑狱 `/dungeon`（8s 口径） | 83 | 1012 | 1018 | **1** | cg_prologue 198KB / stage_0 185KB / sword 89KB |
| 风回原 `/petal2d` | 2 | 1142 | 1192 | 0 | font 1116KB / petal2d.js 26KB |
| **6 页 union（去重）** | **118** | **9578** | **18337** | — | — |

- `scenes.js` 字面量可发现的 `assets/*` 引用：**20 个 / 9.27MB**（`results/bundle.json.discoveredAssets`；最大 `NotoSerifSC-subset.woff2` 1.14MB、`sect-map-hi.jpg` 821KB、`plaza.jpg` 707KB、`pano/library.jpg` 700KB、`pano/realm.jpg` 681KB），缺 404 = 0。该清单**只覆盖 scenes.js 字符串**，不含其它页面/动态拼接，不能当 dist 全量。
- 包体判断：线上单页最大 4.36MB，未见接近 400MB 的迹象；但**完整素材/视频/音频未纳入本快照**，≤400MB 结论保守标 **BLOCKED**。

---

## 4. 60fps 实测（SwiftShader 保守下限；真 GPU BLOCKED）

样本：每页/每档载入后 rAF 采样（标题/主游戏 7s，后山 3D 10s）；`results/fps.json` / `fps.csv`。

| 页面 | 分辨率 | 平均 FPS | p50 帧(ms) | p95 帧(ms) | >33ms | >50ms | 长任务 | renderer |
|---|---|---:|---:|---:|---:|---:|---:|---|
| 主游戏 | 1440×900 | **60.1** | 16.7 | 16.7 | 0 | 0 | 1 | SwiftShader |
| 主游戏 | 1920×1080 | **60.1** | 16.7 | 16.7 | 0 | 0 | 0 | SwiftShader |
| 主游戏 | 390×844 | **60.1** | 16.7 | 16.8 | 0 | 0 | 0 | SwiftShader |
| 标题 | 1440×900 | **32.7** | 33.3 | 33.4 | 29 | 0 | 0 | SwiftShader |
| 标题 | 1920×1080 | **25.5** | 33.4 | 83.3 | 79 | 17 | 0 | SwiftShader |
| 标题 | 390×844 | 60.1 | 16.7 | 16.7 | 0 | 0 | 0 | SwiftShader |
| 后山 3D | 1440×900 | **0.2** | 4350 | 4383 | 3/3 | 3/3 | 6 | SwiftShader |
| 后山 3D | 1920×1080 | **0.2** | 6533 | 6550 | 2/2 | 2/2 | 4 | SwiftShader |
| 后山 3D | 390×844 | **1.5** | 683 | 700 | 15/15 | 15/15 | 20 | SwiftShader |

- 主游戏（2D）在 3 档均 60fps，动画层是 CSS/轻量，无明显掉帧；标题在 1440/1920 掉到 25–33fps（大尺寸背景动效/视频层在软件渲染下重）；后山 3D 在 SwiftShader 下完全不可玩（0.2–1.5fps）。
- **不能据此判真机**：真机 GPU 需复跑 `--task fps` 并确认 `webglRenderer` 不是 SwiftShader。后山 3D 目前**无画质档可降**（`src/shijing/*`、`shijing.html` 无 `q` 解析；`?q=low` 只在 `src/secret-realm/core.js:23`、`src/petal3d/main.js:173`、`src/abyss/main.js:29`、`src/jindeng/loader.js:9`、`src/render/quality.js:26` 等），H-05 的「≥55fps@1440」必须真机实测。

---

## 5. 分辨率 / 移动矩阵（Chromium 实测；真机 BLOCKED）

原始数据：`results/matrix.json` / `matrix.csv`；截图：`deliver/A-18/shots/title-*.jpg`、`scenes-*.jpg`（6 张，共约 644KB）。

| 页面 | 分辨率 | 横向溢出 | 纵向溢出 | 独立 HUD 块重叠* | 交互元素 | <44px 触控目标 | 出屏元素 | 备注 |
|---|---|---:|---:|---:|---:|---:|---:|---|
| 标题 | 1440×900 | 0 | 0 | 0 | — | 7（次级菜单高 25px） | 0 | 无滚动 |
| 标题 | 1920×1080 | 0 | 0 | 0 | — | 7 | 0 | 无滚动 |
| 标题 | 2560×1440 | 0 | 0 | 0 | — | 7 | 0 | 无滚动 |
| 标题 | 390×844 | 0 | 0 | 0 | — | 7（均高 25px，宽 59–90px） | 0 | 无滚动 |
| 主游戏 | 1440×900 | 0 | 0 | 0 | 29 | 29（HUD 按钮高 40px 等） | 10（people-rail 收起在屏外） | — |
| 主游戏 | 1920×1080 | 0 | 0 | 0 | 11 | 11 | 0 | — |
| 主游戏 | 2560×1440 | 0 | 0 | 0 | 9 | 9 | 0 | — |
| 主游戏 | 390×844 | 0 | 0 | 0 | 8 | 8（HUD 6 键 57×40 + people-toggle 40×74 + gal-btn 69×25） | 0 | 见下 |
| 后山 | 1440×900 | 0 | 0 | 0 | 9 | 9 | 0 | opening 显示时与 hud 容器相交（非内容块） |
| 后山 | 1920×1080 | 0 | 0 | 0 | 9 | 9 | 0 | 同上 |
| 后山 | 2560×1440 | 0 | 0 | 0 | 9 | 9 | 0 | 同上 |
| 后山 | 390×844 | 0 | 0 | 0 | 9 | 9（顶栏 4 钮 69–80×26；底部 5 tab 69×34） | 0 | 无 safe-area |

\* 独立内容块 = `#vitalcard` / `#hud-right` / `#hud-line` / `#hud-btns` / `#hud-more` / `#btn-more` / `#btn-year` / `#dock-left` / `#dock-next` / `#vc-res` / `#people-rail` / `#map-dock`（排除父子包含与 `#hud` 背景容器；`matrix.json` 12 行 `overlapCount` 均为 0，原始 `rects` 一并保留在 `matrix.json` 里）。

**390×844 关键实测（Chromium）**：
- `#hud` = 0,0 390×120；`#hud-right` = 12,46 366×66（底 112）；`#hud-btns` = 12,72 366×40；`#btn-more` = 321,72 57×40。
- `#vitalcard` = 18,**118** 242×105（底 223）→ 与 `#hud` 底边 120 **2px 重叠**；与 `#hud-right` 间距 6px（无重叠）。源码 `scenes.html:1334` 注释自述「留 118px 刚好接上」，实际 HUD 高 120px。
- 390 打开 `#btn-bio`/`#btn-mind`/`#btn-ledger`/`#btn-bag` → `#panel-root` 均 390×844 全屏、`overflowX=0`、`docOverflowX=0`；`#btn-more` → `#hud-more` 138×392（x240–378, y120–512），不溢出。
- 触控目标实测：主游戏 HUD 6 键 **57×40**（<44 高，`scenes.html:623-627` `padding:4px 12px`，`scenes.html:1368-1369` 移动端仅设 `padding:0 4px` 未设 `min-height`）；标题次级 7 键高 **25px**（`src/style.css:353-362` `padding:4px 0` + 移动端 `index.html:24` `padding:7px 2px 6px`，字号 17px）；后山 `.tbtn` 高 **26px**（`shijing.html:100-106` `padding:8px 12px`，移动端 `shijing.html:521` `padding:6px 8px`），`.sw` 高 **34px**（`shijing.html:167-175`、`:538`）。
- `safe-area`：全仓仅 `scenes.html:1253` 使用 `env(safe-area-inset-bottom)`；`shijing.html`、`index.html` 0 处（grep `safe-area`）。
- 真机矩阵（Win10/11 Chrome/Edge/Firefox、390×844 两真机）**BLOCKED**：本容器 Linux 无头 Chrome 157 无法替代；复跑命令与逐格验收见 `deliver/A-18/CHECKLIST.md` §2/§3。

---

## 6. 1 小时内存曲线（线上 `/scenes?first=1`；60 分钟）

原始曲线：`deliver/A-18/results/soak-memory.csv`；元数据：`results/soak-meta.json`。
方法：1440×900 无头 Chrome 157，打开线上 `/scenes?first=1` 完成首局落地，之后每 3s 自动点击（事件选项/继续/面板开合/年度按钮/场景光点），每 60s 采一次 `performance.memory` + CDP `Performance.getMetrics`（JSHeapUsedSize/Nodes/JSEventListeners/Documents/Layout/RecalcStyle），全程同一页面不刷新。

**实测完成**：`2026-12-16 14:58:37Z → 15:58:37Z`，连续 **3600.1s（60 分钟）**，61 个采样，235 次自动交互，**errors=0**。第 0 分钟样本是进入首局前的瞬时态（`documents=7`、heap=12.07MB），不计入稳态；下表为 t=1–60min 的 60 个稳态采样。

| 指标（稳态 1–60min） | 最小 | 最大 / 峰值时刻 | 均值 | 1min 首值 | 60min 末值 | 结论 |
|---|---:|---|---:|---:|---:|---|
| `performance.memory.usedJSHeapSize` | 10.08MB | 12.11MB（t=30） | 11.26MB | 10.08MB | **11.52MB** | 末值较 1min +1.44MB（+14.3%），峰值后回落（t=50 为 11.27MB），**无单调爬升** |
| CDP `JSHeapUsedSize` | 5.72MB | 7.74MB（t=30） | 6.91MB | 5.72MB | **7.17MB** | 与 `performance.memory` 同趋势 |
| `JSHeapTotalSize` | — | — | — | 10.84MB | 14.17MB | 峰值 17.17MB（t≈），随 GC 波动 |
| DOM `Nodes` | 523 | 1097（t=30） | 684 | 523 | **674** | 峰值来自面板展开，随后回落，无持续抬升 |
| `JSEventListeners` | 114 | 187（t=30） | 138 | 114 | **141** | 同步回落，无监听器泄漏迹象 |
| `Documents` | 1 | 1 | 1 | 1 | 1 | 无多文档残留 |
| `LayoutCount` / `RecalcStyleCount` | 595 / 2598 | 41036 / 192592 | — | 595 / 2598 | 41036 / 192592 | 随 235 次交互线性增长（正常动作计数） |
| `errors` | 0 | 0 | — | 0 | **0** | 无脚本/控制台错误 |

分时采样（10 分钟粒度）：

| 时间(min) | heap_used(MB) | CDP JSHeap(MB) | nodes | listeners | actions |
|---:|---:|---:|---:|---:|---:|
| 0* | 12.07* | 6.31* | 1290* | 181* | 0 |
| 1 | 10.08 | 5.72 | 523 | 114 | 0 |
| 10 | 11.41 | 7.05 | 578 | 123 | 41 |
| 20 | 11.58 | 7.23 | 616 | 130 | 77 |
| 30 | 12.11 | 7.74 | 1004 | 171 | 119 |
| 40 | 11.36 | 7.00 | 650 | 137 | 162 |
| 50 | 11.27 | 6.92 | 669 | 141 | 197 |
| 60 | 11.52 | 7.17 | 674 | 141 | 235 |

\* t=0 为进入首局前瞬态（7 个文档/面板）；稳态判读以 t=1–60 为准。线性回归斜率 **+0.0128MB/min ≈ +0.77MB/h**，单步最大涨跌 +0.93 / −0.71MB；全小时仅 1 个样本 ≥12MB（12.11MB），无 ≥13MB 样本。

**判读**：60 分钟内存 **稳定 / 无泄漏信号**（PASS，判读标准：首尾 JSHeap 增长 ≤20%、Nodes/Listeners 有涨有落、errors=0）。**限制**：单页面单标签、1440×900、无头 Chrome 157、自动点击以首局出身卡/事件选项/面板开合/年度按钮为主（`events_done` 仅 `{"gate": true}`），未覆盖完整多世通关或后山 3D/剑狱页面；3D 页面与多世内存需 A-27/真机另行复跑。Node 复跑脚本已内置：`node deliver/A-18/audit-a18.mjs --task soak --soak-min 60 --soak-interval 60 --out deliver/A-18`；本次 Python 抓取器保存在 `deliver/A-18/soak-memory-runner.py`（同字段输出）。

---

## 7. 离线 / 弱网矩阵（实测；`results/network.json` / `network.csv`）

| 场景 | 档位 | 页面 | FCP | LCP | DCL | load | 传输 KB | 结果 | 证据 |
|---|---|---:|---:|---:|---:|---:|---:|---|---|
| 在线加载后断网 reload | offline | 标题 | — | — | — | — | — | **FAIL** | `swRegistrations=0`, `controller=false`, `caches.keys=[]` → `chrome-error://chromewebdata/` `ERR_INTERNET_DISCONNECTED` |
| 在线开标题后断网点「启航」 | offline | 标题→scenes | — | — | — | — | — | **FAIL** | 跳转 `chrome-error://`；`hasHud=false`,`hasFirstRun=false` |
| 弱网 4G（20ms/4Mbps/3Mbps） | 4g | 标题 | 2596ms | 8636ms | 2474ms | 9747ms | 2095 | FCP PASS(≤3s) | load 9.7s |
| 弱网 4G | 4g | 主游戏 | 956ms | 5344ms | 5267ms | 23183ms | 4355 | FCP PASS | load 23.2s |
| 弱网 Fast 3G（562.5ms/1.6Mbps/750kbps） | fast3g | 标题 | 2104ms | 2432ms | 2271ms | 16219ms | 2083 | FCP PASS | load 16.2s |
| 弱网 Fast 3G | fast3g | 主游戏 | 1064ms | 10348ms | 10252ms | **>45s 超时** | 3973 | **TIMEOUT** | 47.7s 未触发 load；22 资源 |
| 弱网 Slow 3G（2000ms/400kbps） | slow3g | 标题 | 4824ms | 5192ms | 5043ms | **>25s 超时** | 237 | **FAIL(>3s)+TIMEOUT** | FCP 4.8s；25s 只下 237KB |

- 离线根因：全仓无 Service Worker / Cache Storage（`grep -rn "serviceWorker\|sw.js" src/*.js index.html scenes.html shijing.html` → 0 命中）；页面资源靠 HTTP 缓存（HTML `cache-control: public, max-age=0, must-revalidate`）。若 Gate 的「离线」指**网页版离线可用**，当前直接阻断；若指**桌面版（K-22 Electron file://）离线**，则需在报告中改口径并把网页离线列为已知限制 → **待 lead 定**。
- 弱网：FCP 基本能 ≤3s（Slow 3G 除外，4.8s）；瓶颈是首屏之后 2–4MB 资源把 load 拖到 16–47s+；字体 1.1MB 与未按需加载的场景/人物图是主因。

---

## 8. 阻断清单（P0/P1/P2）与可执行修复建议

### P0
1. **离线（网页版）不可用** — `offline_*` 全部 FAIL；无 SW/Cache Storage。若按 Gate 字面「离线」= 阻断。
   - 建议（K-23/工程）：① 若要求网页离线：加极简 SW（预缓存 `/`、`scenes.html`、`scenes.js`、`index.html`、CSS、字体 ~1.2MB + 关键 gate 图；SVG/图缓存优先、HTML network-first + 离线回退页），`scripts/publish.sh` 产物加 `sw.js`；② 若离线只指桌面：在 Gate/README 写清「网页需联网、桌面离线由 K-22 承担」，A-18 记例外；③ 无论哪种，断网时给可理解提示（当前是浏览器原生 `ERR_INTERNET_DISCONNECTED`）。

### P1
1. **首屏/主游戏首载过重（网络预算）** — 标题 2.08MB（字体 1116KB + gate 两张 939KB）；主游戏 4.36MB；后山/风回原各背 1116KB 字体（占风回原 98%）。
   - 证据：`results/bundle.json`；`src/fonts.js:9-12`；`index.html:178-179`；`src/scenes.js:6990`。
   - 修复：① `src/scenes.js:6976-6998`（dungeon 在 `6990`）的 4 个首屏可用性探测（`dungeon.html` 587KB / `abyss.html` / `petal2d.html` / `shijing.html`）改为**按需**：进入「更多/秘境」或点击时再探测，或用构建期清单 JSON（几百字节）替代整页 HTML；最低限度 `dungeon.html` 不要首屏 `cache:'no-store'` 抓。② 字体按页/字形拆分：只对主游戏/标题关键文本用子集（目标 ≤300KB）或 `unicode-range` 分片，风回原/后山可回落系统衬线或延迟注入；保留 `font-display:swap`。③ `index.html:178-179` 双 gate 图改 `<picture>` + `media`（宽/动效档二选一）或仅保留 1 张 + CSS 动效；`prefers-reduced-motion` 用 `loading=lazy`/JS 决定不下载。④ 主游戏 18 张人物/卡图（2.28MB）改懒加载（打开面板/遇人时再载），`<img loading="lazy" decoding="async">` + 首屏只留背景 gate.jpg。
2. **`/dungeon` 首屏脚本 404（SPA 回退成 HTML）** — 控制台错误：`Refused to execute script from '.../pfx-lite.js' because its MIME type ('text/html') is not executable`；`curl -sI` 返回 `200 text/html`。
   - 证据：`dungeon.html:44`；`scripts/build-backhill.mjs:45-50`（仅当根目录已有 `pfx-lite.js` 才复制）；`scripts/build-pixelfx.mjs:8` 才生成它，但 `package.json` 的 `build` 链未调用；本 clone 根目录无 `pfx-lite.js`。
   - 修复：把 `node scripts/build-pixelfx.mjs` 加入 `package.json` `build`/`publish.sh` 步骤，或在 `dungeon.html:44` 去掉该脚本并内联所需特效；发布前 `release-check`/`verify-release` 加断言：`/pfx-lite.js` 响应 `content-type` 必须是 JS 且 ≠ HTML。
3. **390×844 触控目标 <44px** — 主游戏 6 个 HUD 按钮 **57×40**、标题次级 7 键 **高 25px**、后山顶栏 **高 26px**、底部 5 tab **高 34px**（`results/matrix.json`）。
   - 证据：`scenes.html:623-627`（padding 4px 12px 无 min-height）、`scenes.html:1368-1369`（移动端仅 padding 0 4px）、`src/style.css:353-362` + `index.html:24`、`shijing.html:100-106` + `:521`、`shijing.html:167-175` + `:538`。
   - 修复：移动媒体查询统一 `min-height:44px`（或热区伪元素 ≥44）；`#hud-btns button` 移动端 `min-height:44px` 后重算 HUD 高（见 P1-4）；标题次级加 `padding:12px 0`/行高 44；后山 `.tbtn`、`.sw` 移动端 `min-height:44px` 或扩大点击热区；同时 `gap` 保持 ≥6px。
4. **390×844 `#vitalcard` 与 `#hud` 2px 重叠 + safe-area 缺位**
   - 证据：实测 `#hud` 底=120，`#vitalcard` top=118（`scenes.html:1334`）；`safe-area` 仅 `scenes.html:1253` 一处，`shijing.html`/`index.html` 0 处。
   - 修复：`@media (max-width:820px)` 改 `#vitalcard { top: 122px; }`（或 `calc(var(--hud-h) + 2px)`），并给 `#hud`/标题/后山上下内边距加 `env(safe-area-inset-top/bottom)`。
5. **后山 3D 帧率风险（SwiftShader 0.2–1.5fps）& 无画质档**
   - 证据：`results/fps.json`（1440/1920 0.2fps，390 1.5fps；renderer=SwiftShader）；`src/shijing/*`、`shijing.html` 无 `q` 解析；README 宣称 `?q=low|medium|high` 但仅部分页支持（`src/secret-realm/core.js:23` 等）。
   - 修复：真机先复测（`--task fps`）；若真机 <55fps@1440，给 `shijing` 加画质档（`?q=low`：DPR≤1、关/降粒子与后处理、减源码阴影/雾层），或自动按 FPS/设备降级；README 的 `q` 说明与实际支持页对齐。
6. **标题页大画布在软件/低端下掉帧（1440 32.7fps / 1920 25.5fps，p95 83ms@1920）**
   - 证据：`results/fps.json`；`index.html:168` video/背景动效 + `index.html:179` gate-lite。
   - 修复：真机复测；若低端真实掉帧：`prefers-reduced-motion` 外再加低配降级（小屏/低端不加载 gate-lite 动效层，仅 static gate-v2），或降低背景动效尺寸/帧率。
7. **弱网长尾超时（Fast 3G 主游戏 load >45s；Slow 3G FCP 4.8s + 25s 超时）**
   - 证据：§7 表；主因 P1-1 资源体积与无懒加载。
   - 修复：按 P1-1 减首屏资源后复测；给图片加 `decoding=async`、`fetchpriority=high` 仅给 LCP 图；必要时给主游戏加轻量骨架/分阶段加载（先可交互、背景图后补）。

### P2
1. **JS 解码体积大**：`scenes.js` transfer 949KB / decoded **3.98MB**；`pano.js` 832KB/3.73MB；`shijing.js` 696KB/2.77MB。建议构建期拆分路线数据/第二幕/人物数据为按需 chunk 或延迟 import；先压缩素材再上，保住 gzip 4× 同时降解析。
2. **缓存头重复/低 max-age**：线上 `scenes.js?v=...` 返回 `cache-control: public, max-age=0, must-revalidate, public, max-age=600`（HTML 也带 max-age=0）；建议 hashed 资产（`assets/*-[hash]`）设 `public, max-age=31536000, immutable`，HTML 保持 must-revalidate；减少回访/弱网重复验证。
3. **README/口径**：`README.md:118` 宣称 `?q=low|medium|high` 与 `?test=1`/`?debug=1` 全站可用，实测 `shijing` 无 `q` 解析；请按实际支持的页面标注或补齐。
4. **首屏资源探测日志/状态**：`src/scenes.js:6976-6998` 在每次进主游戏都 fetch 4 个页面（含 1.4MB dungeon.html 解码前仅 587KB）且 `cache:'no-store'`，即使改成按需也建议用清单 JSON + `HEAD` 校验。

### 建议优先级（ROI）
1. P1-1 主游戏首屏 defer `dungeon.html` + 字体减重（预计主游戏省 ~0.6–1.0MB、标题省 ~0.8–1.0MB）。
2. P1-3/P1-4 390 触控/2px 重叠/safe-area（小改动，K-29/H-07 验收直接受益）。
3. P1-2 `pfx-lite.js` 构建链修复（一条构建命令，消除控制台错误）。
4. P0/P1 离线口径拍板 + 若需网页离线则 SW。
5. 真机复跑 `fps`/`first`/`matrix`/`measure-dist`，补齐 BLOCKED 项。

---

## 9. 复跑命令与证据索引

- 测量脚本：`deliver/A-18/audit-a18.mjs`（`--task all` / 单任务；`--viewports`；`--no-shots`；`--soak-min`）。
- 静态包体脚本：`deliver/A-18/measure-dist.mjs`（完整工作区；本 clone 输出 BLOCKED）。
- 真机/矩阵检查表：`deliver/A-18/CHECKLIST.md`。
- 结果：`deliver/A-18/results/`
  - `static-repo.json`（基线/环境/dist 缺失状态/目录体积/HTML 体积）
  - `static-dist.json`（clone BLOCKED 记录；完整工作区复跑覆盖）
  - `first-screen.json` / `first-screen.csv`
  - `bundle.json` / `bundle-pages.csv` / `bundle-resources.csv`
  - `fps.json` / `fps.csv`
  - `matrix.json` / `matrix.csv`
  - `network.json` / `network.csv`
  - `soak-memory.csv` / `soak-meta.json`
  - `summary.json`
- 截图：`deliver/A-18/shots/`（标题/主游戏 × 1440×900、1920×1080、2560×1440、390×844，共 8 张约 644KB；jpeg 62 质量）。

---

## 10. 残留 / 待拍板（BLOCKED 项与 owner）

| 项 | 状态 | 原因 / 需要什么 | 负责人/下一步 |
|---|---|---|---|
| 静态 `dist/` 总包 ≤400MB | **BLOCKED** | clone 无 `dist/`、素材、`node_modules` | lead 在完整工作区 `npm run build:all` 后跑 `node deliver/A-18/measure-dist.mjs --root <工作区>` |
| Win10/11 × Chrome/Edge/Firefox | **BLOCKED** | 容器 Linux 无头 Chrome 157 | 真机按 `CHECKLIST.md` §2 逐格跑 `audit-a18.mjs` |
| 1080p ≥60fps（真 GPU） | **BLOCKED** | SwiftShader 软件渲染（后山 0.2fps、标题 25–33fps） | 真机跑 `--task fps`，核对 `webglRenderer`；必要时按 P1-5/P1-6 降级 |
| 390×844 两真机 | **BLOCKED** | 无真机 | 真机跑 `CHECKLIST.md` §3（重点 <44px、safe-area、2px 重叠） |
| 真实网络（离线/弱网） | **BLOCKED** | 容器出口≈1.6Mbps + 代理 | 真网跑 `--task network`；离线口径待 lead 定（网页 SW vs 桌面 K-22） |
| 首屏 ≤3s 口径 | **待 lead 定** | FCP 达标、LCP/load 冷缓存超标；容器网络放大了 load | 明确验收以 FCP 还是 LCP/可交互为准，再按真机复跑判定 |
| 线上版本与 HEAD 对齐 | **待 lead 确认** | 线上标题 `v0.2.1`；仓库 HEAD `476da2c` 为文档提交（其上为 `8f74ccc 0.2.1`）；live JS 为 hashed/v 参数构建物，无法从 clone 直接比字节 | lead 确认线上构建 = 目标提交后，以本报告线上实测为基线；后续 K-23/K-29 合入后复跑 |
| 长时内存深度 | **已测 60min（单页/自动点）** | 交互脚本以首局落地/事件/面板/年度为主，未跑完整多世通关；单标签 | 真机/多世可复用 `audit-a18.mjs --task soak --soak-min 60`；如需覆盖多世由 A-27 结合 |

> 本卡未改任何源码；仅新增 `docs/handoff/REPORT_A-18.md`、`deliver/A-18/**`。4042/3003 未触发。
