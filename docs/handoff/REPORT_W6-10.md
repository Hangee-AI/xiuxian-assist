# REPORT_W6-10 · 性能 / 包体 / 内存独立复测

- 日期：2026-12-18（Asia/Shanghai）
- 卡面：`docs/handoff/DISPATCH_W6_1_0RC.md` §4.1 W6-10
- 分支：`deliver/W6-10`
- 基线：`origin/main` 实际 tip 为 `df151f0`（0.4.0 发布后追加的 handoff 文档提交），其父提交为 **`d73fd8c`（0.4.0 源码发布提交）**；本分支从 `origin/main`（`df151f0`）切出，`src/` / `scripts/` / 构建配置与 `d73fd8c` 一致，未改任何源码/热文件（`src/life.js`、`src/scenes.js` 只读）。
- 口径：对外内容数字只用 R-18-06 一套：**事件 687 · 心事 265 · 人物 44（栏 27 / NPCS 11）· 开篇 42 · 回响 46 · 主线 54 · 图鉴 244 / 去重 190 · data 中文 324,488 · 40 世中位 118 卡 / 纯读 65 / 含决策 81（实读 71/87）· 重复 0.13%**。本报告不改内容、不重算内容口径。

---

## 0. 结论摘要

**结论：包体与本地 2D 首屏 PASS；3D 帧率、真机 GPU、Edge、1 小时长稳在本环境不可测，不能据本报告宣称 60fps / 1h 达标。**

| 项 | 本次独立实测 | 目标 | 结论 |
|---|---|---|---|
| 四步构建 | `npm ci` / `vite build` / `build:all` / `release:check` 全 exit 0；`release-check` **33 PASS / 0 FAIL** | 全过 | **PASS** |
| `dist` 包体 | **151 文件 / 34,402,688 B（32.81 MiB）** | ≤ 400MB | **PASS（8.2%）** |
| JS / CSS | JS 20 文件 raw **18,307,352 B** / gzip-6 **6,074,716 B**；CSS 2 文件 raw **55,078 B** / gzip-6 **12,315 B** | 无独立阈值；对比 K-14 | 见 §3 |
| 本地 `/` 首屏可交互 | 7 次中位 **86 ms**（min 34 / max 105） | ≤ 3s | **PASS** |
| 本地 `/scenes` 首屏可交互 | 7 次中位 **161 ms**（min 144 / max 169） | ≤ 3s | **PASS** |
| 线上 `/` 首屏可交互 | 7 次中位 **995 ms** | ≤ 3s | **PASS** |
| 线上 `/scenes` 首屏可交互 | 7 次中位 **2,031 ms** | ≤ 3s | **PASS** |
| 线上 4G 模拟 `/` / `/scenes` | **1,134 ms** / **3,015 ms** | ≤ 3s | `/` PASS；`/scenes` 临界超 15ms |
| JS heap（本地 1440×900，强制 GC 后） | 标题 **0.63 MiB** · 舆图 **5.35 MiB** · 斗法 **5.19 MiB** · 云游 **8.87 MiB** · 后山 **7.40 MiB** · 战斗 **6.10 MiB** | 无历史基线 | 绝对值记录；线上 1 次同量级 |
| 帧率（无 GPU / SwiftShader） | 事件卡 **57.3** · 人物面板 **57.5** · 战斗 **11.3** fps（1440×900）；云游 **0.35** / 后山 **0.29** fps | 1080p ≥60fps | **不可判定（环境受限）** |
| 连续游玩内存 | 10 分钟循环 **6.14–7.50 MiB**，末次 6.36 MiB / 强制 GC 后 6.37 MiB，无持续上涨；**1 小时曲线未跑满** | 1h 稳定 | **部分完成** |

---

## 1. 环境与测量方法（含限制）

- 机器：Linux，Node v22.23.4 / npm 10.9.9；5 vCPU（Intel Xeon Platinum 8582C），9.8 GiB RAM；**无 `/dev/dri`（无 GPU）**。
- 浏览器：`/opt/google/chrome/chrome` **Google Chrome 157.0.8103.38**，`--headless=new --disable-gpu --enable-unsafe-swiftshader`；WebGL 实测渲染器：`ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)`。**所有 3D 帧率/首屏数值都是软件光栅口径，不是真机 GPU 数据。**
- 可用浏览器只有 Chrome：容器无 Edge / Firefox 二进制（Edge 1h 内存与跨浏览器矩阵未做）。
- 干净 clone：`/workspace` 从 `Hangee-AI/xiuxian-assist` 全新克隆；按 `START_HERE_CLONE.md` 该镜像**不含完整 `public/` 素材**（缺 `public/assets/dungeon`、`public/assets/voice/bgm`、`hero_face.png`、`intro-a-poster.jpg` 等）。这会影响本地构建的 404、剑狱占位素材与本地包体，详见 §6。
- 首屏：直接使用仓库 `scripts/perf-k14.mjs --runs 7`（本地 `dist` 静态服务 `cache-control: no-store`、每次全新 profile、`Network.setCacheDisabled`、1440×900）。线上同一脚本加 `--base https://xiuxian1-a10.pages.dev`；4G 为同脚本临时副本加 CDP `Network.emulateNetworkConditions`（4 Mbps 下行 / 3 Mbps 上行 / 20 ms RTT，5 次），**是协议级模拟，不是真机 4G**。
- JS heap：真实 Chromium 引擎 + CDP，1440×900，每个目标新 Chrome 进程 + 新 profile；页面就绪并静置后执行 `HeapProfiler.collectGarbage` ×2，再取 `Runtime.getHeapUsage.usedSize`（主口径，V8 JS 堆已用）；同时记录 `performance.memory.usedJSHeapSize` 作为页面自报口径。本地每个目标 3 次取中位；线上每个目标 1 次补充。**JS heap 不含 WebGL 纹理/几何/Canvas 像素/音频缓冲等原生内存。**
- 帧率：同一真实 Chromium，在页面内用 `requestAnimationFrame` 计帧（2D 5s、3D 10s，1440×900 与 1920×1080 各 1 次）；3D 另记录页面自带 `fps` 值。
- 测量脚本与原始 JSON 全部在 `docs/review/w6/W6-10/`（见 §9）。

---

## 2. 构建结果（干净 clone 从头）

日志：`docs/review/w6/W6-10/log-01..04-*.log`。

| 步骤 | 命令 | 退出码 | 结果摘要 |
|---:|---|---:|---|
| 1 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci` | 0 | `added 423 packages in 6s` |
| 2 | `npx vite build` | 0 | 15 modules；`built in 421ms`；`assets/index-CKLlvKrh.js` 72.62 kB（gzip 28.22 kB）、`assets/index-C8bpnKBU.css` 52.79 kB（gzip 11.30 kB）、`assets/gate-lite-CvrmtZB1.webp` 163.73 kB |
| 3 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all` | 0 | 子页全部产出；`prune-dist` 清理未引用场景 PNG 15 个 / 21.38 MB；`yujian.js` dist 645 KB、`dist/yujian.html` 27 KB |
| 4 | `npm run release:check` | 0 | **33 PASS / 0 FAIL**，`全部通过` |

- 线上 0.4.0 关键文件与本机构建逐字节 hash 一致：`index-CKLlvKrh.js`（81,449 B）、`index-C8bpnKBU.css`（52,789 B）；`scenes.js` sha1 首 10 位 `2a5b840b2e`、`shijing.js` `712fa55886`、`yujian.js` `ac55852aa9` 均与线上一致；线上 JS 内含 `0.4.0`。
- 注：线上 `/scenes.html` 返回 `308 → /scenes`（`/scenes` 200），本地静态服务直接提供 `/scenes.html`；`perf-k14` 线上会跟随重定向。

---

## 3. 包体（dist 文件数 / 字节 / JS·CSS raw+gzip）

原始清单：`docs/review/w6/W6-10/dist-inventory.json`。

### 3.1 dist 总量

- **151 个文件 / 34,402,688 B = 32.81 MiB**。
- 目标 ≤400MB：**32.81 MiB = 目标的 8.2%，PASS**。

按类型：

| 类型 | 文件数 | 字节 |
|---|---:|---:|
| `.js` | 20 | 18,307,352 |
| `.jpg` | 96 | 11,731,367 |
| `.html` | 13 | 2,050,751 |
| `.woff2` | 1 | 1,497,964 |
| `.webp` | 8 | 485,930 |
| `.png` | 9 | 238,819 |
| `.css` | 2 | 55,078 |
| `.mp3` | 1 | 31,077 |
| `.txt` | 1 | 4,350 |

Top 10 大文件：

| # | 文件 | 字节 |
|---:|---|---:|
| 1 | `scenes.js` | 2,649,209 |
| 2 | `shijing.js` | 2,292,941 |
| 3 | `pano.js` | 2,288,762 |
| 4 | `walk.js` | 1,957,894 |
| 5 | `viewer.js` | 1,933,470 |
| 6 | `assets/fonts/NotoSerifSC-subset.woff2` | 1,497,964 |
| 7 | `transcoder-worker.js` | 1,497,001 |
| 8 | `dungeon.html` | 1,472,953 |
| 9 | `pfx-lite.js` | 1,143,335 |
| 10 | `secret-realm.js` | 972,817 |

### 3.2 JS / CSS raw + gzip-6

| 范围 | 文件数 | raw 字节 | gzip-6 字节 | gzip 比例 |
|---|---:|---:|---:|---:|
| 全部 JS | 20 | **18,307,352** | **6,074,716** | 33.18% |
| 全部 CSS | 2 | **55,078** | **12,315** | 22.36% |
| JS+CSS 合计 | 22 | **18,362,430** | **6,087,031** | 33.15% |
| 入口 `assets/index-CKLlvKrh.js` | 1 | 81,449 | 27,673 | 33.98% |
| 入口 `assets/index-C8bpnKBU.css` | 1 | 52,789 | 11,338 | 21.48% |

关键大文本 gzip-6（供与 K-14 §3.3 对照）：`scenes.js` 2,649,209 → **939,941 B（35.5%）**；`shijing.js` 2,292,941 → **761,365 B（33.2%）**；`dungeon.html` 1,472,953 → **593,811 B（40.3%）**；`pfx-lite.js` 1,143,335 → **463,388 B（40.5%）**。

### 3.3 与 0.4.0 / K-14 基线对比

| 指标 | 本次 | 0.4.0 基线 | vs 0.4.0 | K-14 前基线（8f0f71f） | vs K-14 前 | K-14 交付（deliver/K-14） | vs K-14 交付 |
|---|---:|---:|---:|---:|---:|---:|---:|
| dist 文件数 | 151 | 151 | 0（0.00%） | 166 | −15（−9.04%） | 151 | 0（0.00%） |
| dist 字节 | 34,402,688 | 34,402,688 | 0（0.00%） | 66,705,488 | −32,302,800（−48.43%） | 34,277,567 | +125,121（+0.37%） |
| JS raw | 18,307,352 | —（无 0.4.0 汇总） | — | 28,229,823 | −9,922,471（−35.15%） | 18,215,522 | +91,830（+0.50%） |
| CSS raw | 55,078 | —（无 0.4.0 汇总） | — | 48,982 | +6,096（+12.45%） | 48,982 | +6,096（+12.45%） |

- 0.4.0 基线取发布记录：`dist` 151 文件 / 34,402,688 B（REPORT_INT18；`R-W5B2` 写 34.4MB；GATE-040 写 34,401,703 B，差 985 B 为构建链微差）。本次独立重建与 0.4.0 发布记录 **0 差异**。
- K-14 基线：改前 `8f0f71f` 166 文件 / 66,705,488 B；K-14 交付 151 文件 / 34,277,567 B（REPORT_K-14 §5.1）。
- K-14 交付后 JS raw 18,215,522 B → 本次 18,307,352 B（+0.50%），来自 0.4.0 后续内容/界面合入；CSS +12.45%。
- gzip 汇总基线：K-14 / 0.4.0 报告未给 JS/CSS 汇总 gzip，只给单文件 spot 值；对照：`scenes.js` gzip 939,941 vs K-14 917,589（+2.44%）、`shijing.js` 761,365 vs 756,935（+0.59%）、`dungeon.html` 593,811 vs 593,811（0.00%）、`pfx-lite.js` 463,388 vs 463,388（0.00%）。

---

## 4. 首屏可交互（perf-k14 --runs 7）

原始数据：`docs/review/w6/W6-10/perf-local.json`、`perf-online.json`、`perf-online-4g.json`。

### 4.1 本地 dist（7 次中位）

| 目标 | 可交互中位(ms) | min–max(ms) | FCP(ms) | DCL(ms) | Load(ms) | 请求数 | 传输量(KiB) | 失败请求 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `/` 标题 | **86** | 34–105 | 0 | 79 | 151 | 6 | 1,777.8 | 7（每轮 1 个 404） |
| `/scenes.html` | **161** | 144–169 | 128 | 143 | 162 | 8 | 2,967.9 | 7（每轮 1 个 404） |
| `/yujian.html` | 1,535 | 1,513–1,545 | 84 | 12,435 | 12,435 | 3 | 715.6 | 0 |
| `/shijing.html` | 1,410 | 1,393–1,432 | 116 | 5,830 | 5,830 | 4 | 3,797.6 | 0 |

- 本地 404 来自镜像 clone 缺素材：`perf-k14` 每轮 1 个 404 为标题 `assets/video/intro-a-poster.jpg` / scenes `assets/hero/hero_face.png`；内存测试首次 `pointerdown` 触发 BGM 后另有 `assets/voice/bgm/bgm-*.mp3` 404；线上同路径均 200（见 §6）。
- `/scenes` 传输中位 3,039,085 B（2.90 MiB）；7 次原始字节里 6 次约 3.04MB、1 次 4.51MB（首轮页面存在性探测的 `dungeon.html` 未被完全取消，见 §4.4）。

### 4.2 线上 0.4.0（7 次中位）

| 目标 | 可交互中位(ms) | min–max(ms) | FCP(ms) | DCL(ms) | Load(ms) | 请求数 | 传输量(KiB) | 失败请求 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `/` 标题 | **995** | 790–1,149 | 1,016 | 993 | 0 | 5 | 70.8 | 0 |
| `/scenes`（308 自 `/scenes.html`） | **2,031** | 1,665–2,216 | 1,176 | 2,013 | 2,038 | 3 | 980.5 | 0 |

- 线上传输量是 `perf-k14` 在可交互后约 120ms 截止时已完成的请求（Cloudflare 压缩后：`scenes.js` 941,888 B、`/scenes` 60,747 B、CSS 1,296 B）；**不是完整页面总流量**（字体/BGM 等可能尚未完成）。标题 7 次中位 70.8 KiB 是因为 164KB 的 `gate-lite.webp` 多数轮次未在 120ms 内完成（2/7 轮约 213.6 KiB）；本地静态服务不压缩，故本地传输为 raw。
- 线上 3 个请求完成即可交互；标题 5 个请求完成即可交互（未见 BGM 阻塞首屏）。

### 4.3 线上 4G 模拟（5 次中位，CDP 4Mbps/3Mbps/20ms RTT）

| 目标 | 可交互中位(ms) | min–max(ms) | FCP(ms) | DCL(ms) | 请求数 | 传输量(KiB) |
|---|---:|---:|---:|---:|---:|---:|
| `/` 标题 | **1,134** | 911–1,594 | 1,080 | 1,133 | 5 | 70.8 |
| `/scenes` | **3,015** | 2,974–3,571 | 1,128 | 2,997 | 3 | 980.5 |

- 4G 模拟下 `/` 仍 ≤3s；`/scenes` 中位 **3,015 ms**，比 3s 阈值高 15 ms（+0.5%），处于临界/噪声区，需真机弱网复验（不能据此判真机不达标）。

### 4.4 与 0.4.0 / K-14 基线对比（本地）

| 目标 | 本次中位 | 0.4.0 基线（INT17） | vs 0.4.0 | K-14 前（8f0f71f） | vs K-14 前 | K-14 交付 | vs K-14 交付 |
|---|---:|---:|---:|---:|---:|---:|---:|
| `/` 标题 | 86 ms | 51 ms | +68.63%（+35 ms） | 88 ms | −2.27% | 72 ms | +19.44% |
| `/scenes` | 161 ms | 146 ms | +10.27%（+15 ms） | 235 ms | −31.49% | 144 ms | +11.81% |
| `/yujian` | 1,535 ms | 1,489 ms | +3.09% | 1,576 ms | −2.60% | 1,540 ms | −0.32% |
| `/shijing` | 1,410 ms | 1,370 ms | +2.92% | 1,414 ms | −0.28% | 1,400 ms | +0.71% |
| `/scenes` 传输(KiB) | 2,967.9 | 2,848.5 | +4.19% | 6,522.9（6.37MiB） | −54.50% | 2,764.8（2.70MiB） | +7.35% |

- **0.4.0 基线**取 `REPORT_INT17`（0.4.0 合流前最后一份 perf-k14 记录：title 51 / scenes 146 / yujian 1489 / shijing 1370 / scenes 传输 2848.5KB）。0.4.0 发布后未改标题/首屏加载逻辑（线上/本地构建 hash 一致）。
- **标题 86 ms 与 0.4.0 的 51 ms 差 +35 ms，但单次范围 34–105 ms**，标题页历史记录在 35–88 ms 间波动，属无头调度噪声量级，不是代码回归。
- **`/scenes` 161 ms 比 K-14 前 235 ms 仍低 31.5%**，证明 K-14 的压缩/探测流式化/立绘按需收益保持；相对 K-14 交付 144ms 与 0.4.0 146ms 高 15–17ms（约 10–12%），仍在历史波动区间（INT14 131 / INT15 145 / INT16 161 / INT17 146）。
- **`/scenes` 传输 +119.4KB（+4.2%）** 主要来自 `scenes.js` 从 K-14 的 2,588,413 B 增到 2,649,209 B（+60,796 B）以及 `scenes.html` 增长；无新增首屏大图。K-14 前基线 6.37MiB 的 −54.5% 优化仍成立。

---

## 5. 内存（真实 Chromium，JS heap）

原始数据：`docs/review/w6/W6-10/memory-2d.json`、`memory-3d.json`、`memory-online.json`。

### 5.1 本地 dist（3 次中位，1440×900，强制 GC 后）

| 状态 | 入口/状态 | CDP `usedJSHeapSize` 中位 | min–max | 页面自报 `performance.memory.usedJSHeapSize` | DOM 节点 |
|---|---|---:|---:|---:|---:|
| 标题 | `/`，`#menu-new` 可点、继续禁用 | **659,084 B（0.63 MiB）** | 659,084–659,084 | 747,123 B（0.71 MiB） | 106 |
| 舆图 | `/scenes.html?scene=map`，关闭命格/开场/引导后 `body.on-map`、13 个木牌 | **5,606,784 B（5.35 MiB）** | 5,605,604–5,631,420 | 11,214,908 B（10.70 MiB） | 321 |
| 斗法（主游戏内） | 同一舆图 + `cardDuel` 打开 `#card-duel.on` | **5,444,944 B（5.19 MiB）** | 5,413,324–5,445,968 | 11,156,367 B（10.64 MiB） | 422 |
| 云游 | `/yujian.html`，`window.__yujian.ready`，zone=gate | **9,301,052 B（8.87 MiB）** | 9,299,028–9,301,456 | 20,121,384 B（19.19 MiB） | 158 |
| 后山 | `/shijing.html#back`，`state().started`，scene=back | **7,761,816 B（7.40 MiB）** | 7,755,816–7,771,500 | 11,144,451 B（10.63 MiB） | 168 |
| 战斗 | `/dungeon.html?test=1`，`mode=play` + `stageShot(0,'group',0)` | **6,396,068 B（6.10 MiB）** | 6,144,004–6,865,512 | 15,615,787 B（14.89 MiB） | 24 |

说明：
- 主口径是 CDP `Runtime.getHeapUsage.usedSize`（强制 GC 后）；`performance.memory` 为页面自报值，两者口径不同（页面自报约为 1.3–2.6×），本报告不混用。
- 本地剑狱 clone 缺 `assets/dungeon` 素材，页面走程序化占位（`__lxArtFallback`），见 §6；战斗内存是**占位素材口径**。
- 本地斗法为独立补充项（卡面“战斗”同时覆盖主游戏斗法与剑狱）；5 个必测状态中的“战斗”以剑狱为准。

### 5.2 线上 0.4.0（1 次，同环境同口径）

| 状态 | CDP `usedJSHeapSize` | 页面自报 `performance.memory` | 失败请求 |
|---|---:|---:|---:|
| 标题 | 659,092 B（0.63 MiB） | 747,147 B | 0 |
| 舆图 | 5,563,876 B（5.31 MiB） | 11,171,894 B | 0 |
| 云游 | 9,301,324 B（8.87 MiB） | 20,135,940 B | 0 |
| 后山 | 7,756,096 B（7.40 MiB） | 11,069,487 B | 0 |
| 战斗 | 6,498,756 B（6.20 MiB） | 13,565,828 B | 0 |

- 线上与本地同状态 JS heap 同量级（差 ≤0.1 MiB；战斗线上真实素材比本地占位高 0.10 MiB）；线上 0 失败请求（BGM/dungeon/hero_face/poster 均存在）。
- **0.4.0 / K-14 既有报告未记录 JS heap 基线**（K-14 只测首屏与包体，A-18F 未给出内存数值），因此内存项**无法给基线百分比**；本表为首次可复跑基线。

### 5.3 1 小时内存曲线

- **未跑满 1 小时**（本环境仅完成 10 分钟连续循环；Edge 不可用）。10 分钟结果见 §5.4；1 小时 + Edge 项留待 lead/完整工作区复跑（复跑脚本见 §8）。
- 原因：单次 1h 连续浏览器会占用本任务时长；本卡同时完成了构建/包体/首屏/线上/4G/帧率/内存/循环等全部可并行项。若需硬性 1h 曲线，建议在真机或完整工作区按 §8 命令跑满 60 分钟。

### 5.4 10 分钟连续游玩内存抽样（补充）

- 脚本：`docs/review/w6/W6-10/scripts/soak-memory.mjs --duration 600 --sample 30000`；headless Chrome，1440×900，`scenes.html?scene=map`，每 ~2s 轮换事件卡 / 命簿 / 因果账 / 图鉴 / 心事 / 成就 / 人物 / 宗门面板（共 299 步）；每 30s 取一次 `Runtime.getHeapUsage`（不强制 GC），结束强制 GC 后再取一次。原始文件：`docs/review/w6/W6-10/soak-10min.json`。
- 结果（21 个采样，0–602s）：CDP JS heap 首样 **6.61 MiB**（6,935,452 B）→ 末样 **6.36 MiB**（6,671,360 B，−3.81%）；全程 min **6.14 MiB**（6,440,600 B）/ max **7.50 MiB**（7,860,608 B）；结束强制 GC 后 **6.37 MiB**（6,676,768 B）。页面自报 `performance.memory` 区间 11.51–14.16 MiB。**无单调持续上涨，console error / exception 0。**
- 关键采样点（CDP usedSize）：0s 6.61 → 30s 7.50 → 60s 6.18 → 121s 6.14 → 241s 7.05 → 362s 6.74 → 482s 7.49 → 573s 6.68 → 602s 6.36 MiB。
- **限制**：仅 10 分钟、仅 Chrome、仅 2D 主游戏循环；不能替代 1h 含 3D/战斗的长稳结论。

---

## 6. 帧率抽样（软件渲染，不能替代真机）

原始数据：`docs/review/w6/W6-10/fps.json`；WebGL 渲染器均为 **SwiftShader**。

| 场景 | 1440×900 采样 fps（帧数/时长） | 1920×1080 采样 fps（帧数/时长） | 备注 |
|---|---:|---:|---|
| 事件卡 | **57.25**（287/5,013ms，maxGap 67ms） | **56.90**（285/5,008ms，maxGap 67ms） | 2D 面板，接近无头 60Hz |
| 人物面板（命簿 self） | **57.48**（288/5,010ms，maxGap 50ms） | **54.64**（274/5,014ms，maxGap 117ms） | 2D 面板 |
| 云游飞行（gate，按 W） | **0.35**（4/11,428ms，maxGap 3,850ms） | **0.28**（3/10,729ms，maxGap 5,367ms） | 软件 WebGL；页面自报 fps 0.3/0.2 |
| 后山移动（back，按 W） | **0.29**（4/13,754ms，maxGap 4,600ms） | **0.22**（3/13,568ms，maxGap 6,850ms） | 软件 WebGL；render calls 401/413、三角 2.3–2.4 万 |
| 剑狱战斗（play + 敌群） | **11.28**（57/5,054ms，maxGap 233ms） | **7.12**（36/5,057ms，maxGap 167ms） | 2D Canvas；页面自报 12/7 fps |

- **结论**：2D 事件卡/人物面板在本环境可达 ~55–57fps；**云游/后山在 SwiftShader 下 0.2–0.35fps，完全不能代表真机 GPU**；剑狱 2D Canvas 在 5 vCPU 软渲染下 7–11fps，也不能代表真机。**“1080p ≥60fps”在无 GPU 容器内不可验证**，需真机/带 GPU 环境复测。
- 剑狱本地为占位素材；线上真实素材战斗截图见 `online-battle.jpg`，本地占位见 `local-battle.jpg`。

---

## 7. 大图 / 音效 / BGM 是否拖慢加载

- **标题页最大资源是字体**：`NotoSerifSC-subset.woff2` 1,497,964 B（1.43 MiB），本地标题首屏传输 1,777.8 KiB 中占 84%；`gate-lite.webp` 163.9KB、入口 JS 81.4KB、CSS 52.8KB。本地标题仍 86ms 可交互（回环）；线上 995ms、4G 模拟 1,134ms，未超 3s。字体是标题/后山共同阻塞项，K-14 §3.3 的“标题字体再拆子集”仍未实施。
- **`/scenes` 首屏最大资源是 `scenes.js`**：raw 2,649,209 B / gzip 939,941 B（本地未压缩传输 2.97MiB；线上 Cloudflare 压缩后 941,888 B）。首屏无大图整包加载；K-14 的 PNG 剪枝仍生效（dist PNG 仅 238,819 B / 9 个）。
- **`/shijing` 首屏**：`shijing.js` 2,292,941 B + 字体 1,497,964 B + `realm-v3-960.jpg` 44,058 B ≈ 3.80 MiB（本地 raw）；线上会压缩 JS/字体外的文本，但 3D WebGL 初始化仍主导（软件渲染下 DCL ~5.8s，真机待测）。
- **音效/BGM**：干净 clone 的 `dist` 仅 1 个音频文件 `assets/voice/sfx/chest_open.mp3`（31,077 B），**BGM 文件 0**；但**线上 0.4.0 实测存在**代码引用的全部曲目：`bgm-1..6.mp3` + `battle.mp3` + `ending.mp3`（均 200 / `audio/mpeg`，合计 **11,663,817 B ≈ 11.1 MiB**；其中 `bgm-1` 1,453,004 B、`bgm-2` 2,212,172 B、`bgm-6` 2,620,021 B）。代码 `src/bgm.js` 引用 `bgm-1..6`，缺失时回退程序化古琴；`src/scenes.js` 在首次 `pointerdown`/`keydown` 才 `bgm.start()`，BGM **不在 `perf-k14` 可交互前的已完成请求里（线上标题 5 请求 / scenes 3 请求均未含 BGM），因此不拖慢首屏可交互**；但会增加后台流量（单曲 0.7–2.6MB），且与“BGM 0 文件 / 程序化音景”口径不一致（见 §11 待拍板）。
- 音效本身很小（31KB），不是加载瓶颈；大图为 WebP/JPG 按 `srcset` 选档，首屏未见整包大图。

---

## 8. 复跑命令

```bash
# 0) 干净 clone + 切分支（token 仅用临时 GIT_ASKPASS，不写入 remote URL/文件）
git clone https://github.com/Hangee-AI/xiuxian-assist.git /workspace/lingxu && cd /workspace/lingxu
git checkout -b deliver/W6-10 origin/main

# 1) 四步构建（日志见 docs/review/w6/W6-10/log-*.log）
ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci
npx vite build
ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all
npm run release:check

# 2) dist 清单 / JS·CSS raw+gzip
python3 - <<'PY'
import os,gzip
root='dist'; files=[]
for dp,_,fn in os.walk(root):
  for f in fn:
    p=os.path.join(dp,f); files.append((os.path.relpath(p,root),os.path.getsize(p)))
print(len(files),sum(s for _,s in files))
PY

# 3) 首屏（本地 / 线上 / 线上 4G）
node scripts/perf-k14.mjs --runs 7 --json
node scripts/perf-k14.mjs --base https://xiuxian1-a10.pages.dev --targets title,scenes --runs 7 --json
node docs/review/w6/W6-10/scripts/perf-throttle.mjs --base https://xiuxian1-a10.pages.dev --targets title,scenes --runs 5 --json

# 4) 内存（本地 3 次 / 线上 1 次；真实 Chromium + CDP，强制 GC）
node docs/review/w6/W6-10/scripts/measure-memory.mjs --runs 3 --targets title,map,duel,battle --out /tmp/memory-2d.json --shots /tmp/shots
node docs/review/w6/W6-10/scripts/measure-memory.mjs --runs 3 --targets yujian,shijing --out /tmp/memory-3d.json --shots /tmp/shots
node docs/review/w6/W6-10/scripts/measure-memory.mjs --base https://xiuxian1-a10.pages.dev --runs 1 --targets title,map,yujian,shijing,battle --out /tmp/memory-online.json --shots /tmp/shots-online

# 5) 帧率（1440×900 / 1920×1080，软件渲染环境）
node docs/review/w6/W6-10/scripts/measure-fps.mjs --viewports 1440x900,1920x1080 --dur2d 5000 --dur3d 10000 --out /tmp/fps.json

# 6) 长稳（本次 10 分钟；1h 建议在完整工作区/真机跑 --duration 3600）
node docs/review/w6/W6-10/scripts/soak-memory.mjs --duration 600 --sample 30000 --out /tmp/soak-10min.json
```

---

## 9. 证据与改动文件

- 报告：`docs/handoff/REPORT_W6-10.md`
- 原始数据：`docs/review/w6/W6-10/`
  - `dist-inventory.json`（151 文件/字节/类型/Top20/JS·CSS raw+gzip）
  - `perf-local.json`、`perf-online.json`、`perf-online-4g.json`（perf-k14 原始 7/7/5 次样本与资源）
  - `memory-2d.json`、`memory-3d.json`、`memory-online.json`（JS heap 原始样本与状态快照）
  - `fps.json`（两视口帧率抽样与渲染器信息）
  - `soak-10min.json`（10 分钟连续循环采样；见 §5.4）
  - `log-01-npm-ci.log`、`log-02-vite-build.log`、`log-03-build-all.log`、`log-04-release-check.log`
  - `local-title.jpg`、`local-map.jpg`、`local-yujian.jpg`、`local-shijing.jpg`、`local-battle.jpg`、`local-duel.jpg`、`online-battle.jpg`
  - `scripts/measure-memory.mjs`、`measure-fps.mjs`、`soak-memory.mjs`、`perf-throttle.mjs`（只读复跑脚本，不改 `src/` / `scripts/`）
- 未改任何源码/热文件：`git diff --stat` 仅新增 `docs/handoff/REPORT_W6-10.md` 与 `docs/review/w6/W6-10/*`；`src/life.js`、`src/scenes.js`、`package.json`、构建脚本均未改。
- 玩家可见变化：本卡只核不改，**无代码变更、无玩家可见变化**；交付的是“体感卡在哪”的实测真相（2D 首屏/包体达标；3D 帧率与长稳需真机 GPU 才能下结论；线上 BGM 残留与 clone 素材缺口已暴露）。

---

## 10. 不可测项与原因

| # | 项 | 状态 | 原因 / 已备条件 |
|---:|---|---|---|
| 1 | 1080p ≥60fps（云游/后山/剑狱真机） | **未测/不可判定** | 容器无 `/dev/dri`，Chrome 走 SwiftShader 软渲染；3D 仅 0.2–0.35fps、剑狱 7–11fps，不能代表真机 GPU；需带 GPU 真机复跑 |
| 2 | Edge 内存/性能、Firefox、Win10/11 | **未测** | 容器仅 Chrome 157；无 Edge/Firefox 二进制 |
| 3 | 390×844 两真机 / 触屏 | **未测（本卡）** | 属 QA 矩阵（W6-08/09）；本卡按卡面测 1440/1920 |
| 4 | 1 小时连续内存曲线 | **部分完成** | 仅完成 10 分钟 2D 循环（§5.4）；1h + Edge 未跑满，需在完整工作区/真机按 §8 `--duration 3600` 复跑 |
| 5 | 真机 4G/弱网 | **仅模拟** | CDP 4Mbps/3Mbps/20ms 模拟 + 环境代理；非真实无线网络；`/scenes` 3,015ms 临界超 3s，需真机复验 |
| 6 | 发布树 / 可玩包体积 | **未独立重建** | clean clone 缺 `public/assets/dungeon`、BGM 等素材，`pack/standalone` 需完整素材；本次只核 dist 与线上关键 hash 一致 |
| 7 | 本地剑狱真实素材性能/内存 | **仅占位素材** | 镜像 clone 缺 `assets/dungeon`，本地 `dungeon.html` 走程序化占位；线上已用真实素材测 1 次内存（6.20 MiB）并留 `online-battle.jpg` |
| 8 | JS heap 之外的显存/Canvas/音频原生内存 | **未测** | JS heap 口径不含 WebGL 纹理/几何/Canvas 像素/音频缓冲；3D 页面真实内存占用会高于 JS heap |
| 9 | 线上首屏“完整传输量” | **未完整采样** | `perf-k14` 在可交互后约 120ms 截止；字体/BGM 等后续请求未计入，线上数字仅代表可交互前已完成请求 |
| 10 | 线上 BGM 实际听感/是否自动播放 | **未测** | 本卡不测音频（W6-07）；只确认线上文件存在与请求时机，不在首屏阻塞 |

---

## 11. 残留待拍板

1. **W6-10 是否可按“包体/本地 2D 首屏 PASS + 3D/真机/1h 环境受限”结论收口**，还是要求 lead 在带 GPU 真机 + 完整素材工作区补跑 1080p/60fps、Edge、1h 曲线后再判 PASS。
2. **线上 BGM 文件与文档口径冲突**：线上 0.4.0 存在代码引用的 `bgm-1..6` + `battle.mp3` + `ending.mp3`（均 200 / `audio/mpeg`，合计约 11.1 MiB），代码 `src/bgm.js` 引用 `bgm-1..6` 且首次交互后播放，但 0.4.0 包装/交接文档写“BGM 0 文件 / 程序化音景”，且 clean clone `dist` 无 BGM。请 lead/W6-07/W6-15 确认是保留旧 BGM（则改口径与发布树体积预期）还是移除（则线上应清理并确认回退程序化古琴）。
3. **clean clone 素材缺口**：镜像缺 `public/assets/dungeon`、`public/assets/voice/bgm`、`hero_face.png`、`intro-a-poster.jpg`，导致本地构建 404、剑狱占位素材；是否需要在 lead 完整工作区复跑 W6-10 的本地包体/内存/帧率，以免把“残缺 dist 34.4MB”误当完整发布包。
4. **`/scenes` 首屏传输相对 0.4.0 基线 +4.2%（2,967.9 vs 2,848.5 KiB）**，主要因 `scenes.js` 增长到 2,649,209 B；1.0-rc 前是否接受，或排 K-14 §3.3 的“按年龄/幕次拆 chunk / 字体子集 / 3DGS 体验页出包（约 5.9MB）”。
5. **4G 模拟 `/scenes` 3,015ms 临界超 3s**：3s 阈值是否按本地/常规宽带口径，还是也约束 4G；若约束，需真机弱网复验并考虑字体/首屏 bundle 瘦身。
6. **标题页字体 `NotoSerifSC-subset.woff2` 1.5MB** 仍是标题/后山首屏最大单文件；是否在 1.0-rc 前做标题小号子集（K-14 §3.3 方案 5，需改 `fonts.js`，本卡只读未动）。
7. **线上 `/scenes.html` 308 → `/scenes`**：线上入口依赖重定向（`perf-k14` 已跟随）；是否需在 W6-02 清理/统一入口，避免额外 RTT。

---

## 12. 推送状态

- 分支：`deliver/W6-10`；不推 `main`，不改 `main`。
- 推送方式：临时 `GIT_ASKPASS` 提供 token（不写入 remote URL / 文件 / 提交信息）。
- 证据/报告首次提交：`e194fc457ca0d6ca34d835f89d44f19b7afdf3e8`（`docs(W6-10): 性能/包体/内存独立复测报告与原始证据`）。
- `git push -u origin deliver/W6-10` **成功**（`* [new branch] deliver/W6-10 -> deliver/W6-10`），无 403、未生成 bundle。
- `git ls-remote origin refs/heads/deliver/W6-10` 核对：`e194fc457ca0d6ca34d835f89d44f19b7afdf3e8`（与本地证据提交一致）；本段回填形成紧随其后的 docs 提交并再次推送到同一分支，最终远端 tip 以再次 `git ls-remote` 为准（= 本地 HEAD）。
