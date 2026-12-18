# REPORT W7-G3 · 性能（首屏 / 云游首帧 / 事件卡切换 / FPS / 内存 / web 包体）

> 2026-12-19 · W7-G3（P1，G 工程轨）· 交付分支 `deliver/W7-G3` · 基线 `lingxu/integration@b00c2f2`
> 卡面来源：`origin/main` 的 `docs/handoff/DISPATCH_W7_BRILLIANT.md` §3 G3（任务写 `main@b348172`；实测远端 `main` 已前进到 `60b7e3a`，二者 G3 原文一致，`b348172` 为 `60b7e3a` 的祖先）
> 口径来源：`docs/handoff/RULINGS_2026-12-18.md`（R-18-06 / R-18-08；本卡只测性能，不改内容/指标口径）
> 边界：**只核不改**。未改 `src/**`、`index.html`、`scenes.html`、`sw.js`、素材、门禁脚本；只新增报告、证据与测量工具。未 push `main`/`integration`、未 force、未部署。
> 与 G2 的分界：G2 已做门禁审计（`release-check` 52 项、`metrics:gate` 按 R-18-08、授权台账、波 2 分支/交付缺口）。**本卡不重复** `release-check` / `metrics:gate` / `validate-content` / 单元/浏览器回归 / 授权台账，也不重判字数、事件数、结局 11/12、BLOCKED 条数、B8 P0、版本号等待办；这些仍归 G2/对应卡与 lead。为测量包体与真实性能，需要构建 `dist`（只读构建产物，不入库）。

---

## 0. 结论（先看）

| G3 指标 | 目标 | 实测（1440 / 1920 / 390） | 结论 |
|---|---|---|---|
| 首屏（本地冷启可交互） | ≤3s | 标题 **275 / 310 / 272 ms**；`/scenes` **170 / 160 / 158 ms** | **PASS**（三视口均 <0.4s） |
| 首屏（4G 模拟，`/scenes`） | ≤3s | raw **6,225 ms**；gzip **2,213 ms**（1440） | 本地压缩口径 **PASS**；**raw 未压缩 4G FAIL**（依赖线上 gzip/br） |
| 云游首帧 | ≤2.5s | **2,347 / 2,310 / 2,109 ms**（SwiftShader 软渲染，无 GPU） | **PASS（软渲染下限，余量 150–390ms）**；真机中端 GPU 未复测 |
| 事件卡切换 | ≤100ms | 卡片构建 **7.0 ms** / 选项结果渲染 **10.1 ms**；点「继续」→下一张卡 DOM **501 / 517 / 490 ms**；墨幕收尽 **1,354 / 1,417 / 1,285 ms**（减少动效仍 **480 ms**） | **DOM 渲染 PASS；用户感知切换 FAIL（1.3–1.4s）**；口径冲突，**待 lead 定**（见 P1-2） |
| FPS（1440 中端） | ≥45 | 2D 事件卡 **54.2 / 51.0 / 60.0 fps**；3D 云游 **0.23 fps**、后山 **0.22 fps**（SwiftShader 软渲染，439 draw calls / 185,266 tris） | **2D PASS；3D 不可判定**（容器无 GPU，需真机中端 GPU 复测，见 P1-4） |
| 桌面内存 | ≤600MB | 进程 PSS 合计：1440 **669 / 730 / 818 / 697 MB**（标题/舆图/云游/后山）；1920 **717 / 761 / 821 / 730 MB**；390 **576 / 567 / 709 / 664 MB**；JS heap 仅 1.3–9.9MB | **FAIL（本环境总进程 PSS 超 600MB）**；含无头 Chrome+SwiftShader 基线，需真机/桌面壳复测（见 P1-3） |
| web 包体 | ≤30MB | `dist` **674 文件 / 60,549,291 B = 57.74 MiB**；按 `publish.sh` 同步清单估算发布树 **43.25 MiB**；文本 gzip-6 传输估算 **43.39 MiB** | **FAIL**（超 30MB 目标 27.74 MiB / 92.5%，见 P1-1） |

其余：`npm ci` exit 0；`npm run build:all` exit 0；全部测量脚本 exit 0。G3 范围内**未发现新的 P0**（G3 未重复核 G2 的 P0，见 §5 待办）。

---

## 1. 基线、环境与测量方法

- 基线：`git rev-parse lingxu/integration` → **`b00c2f2ad20a457cfb8b04ab4b866f9c2c46b845`**（含 A5 补合 `2729edd` + `b00c2f2`）；工作分支 `deliver/W7-G3` 从此切出。`package.json` 版本 `0.4.0`。
- 环境：Linux 5 vCPU（Intel Xeon Platinum 8582C）、10,070 MiB RAM、**无 `/dev/dri`（无 GPU）**；Node v22.23.4 / npm 10.9.9；Chrome **157.0.8103.38**（`/opt/google/chrome/chrome`），WebGL 实测 `ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)`。
- 构建：`ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci` exit 0（`logs/npm-ci.log`）；`ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all` exit 0（`logs/build-all.log`）。`dist` 未入库（gitignored）。
- 首屏/云游首帧：沿用并扩展仓库既有 `scripts/perf-k14.mjs`（① 每次全新 profile + 新 Chrome 进程、Cache disabled、本地静态服务 `no-store`、页面内 `performance.now()` 从导航开始计时；② 1440 原脚本 5 次中位；③ 1920/390 用同源副本 `tools/perf-k14-vp.mjs`，3 次中位）。**云游首帧**不是只等 `window.__yujian`，而是在 `debug.loadMs` 写入点（`src/yujian/main.js:1320`，第一帧 `frame(t)` 的 `renderer.render()` `L1082` 返回之后）精确打点；等待条件与停帧逻辑都在工具里，不改源码。
- 4G 模拟：CDP `Network.emulateNetworkConditions`（4 Mbps 下行 / 3 Mbps 上行 / 20 ms RTT），本地 `no-store` 分别跑 raw 与 gzip 两种响应（3 次中位）；是协议级模拟，不是真机 4G。
- 事件卡切换/帧率/内存：`tools/perf-g3.py`（Playwright 驱动同一 Chrome；事件卡用真实 `showEventCard` 流程 + 连续两张测试卡；帧率页面内 `requestAnimationFrame` 5s；内存同时记录 `/proc/<pid>/smaps_rollup` 的 RSS/PSS 合计与 CDP `Runtime.getHeapUsage` 强制 GC 后 JS heap）。
- 包体：`tools/measure-bundle.mjs` 遍历 `dist`；发布树为按 `scripts/publish.sh` 复制清单的**静态估算**（未跑 `publish.sh`）。
- 已知环境限制（与 W6-10 相同）：干净镜像缺 `public/assets/video` 等完整素材，标题页 `intro-a-poster.jpg` 每轮 404（`index.html:381` 引用），线上/完整工作区应 200；不计入性能失败。

---

## 2. 首屏 / 云游首帧（1440 / 1920 / 390）

### 2.1 本地冷启可交互（每次新进程 + 新 profile + Cache disabled，5/3 次中位）

| 入口 | 1440×900（5 次） | 1920×1080（3 次） | 390×844（3 次） | 目标 | 结果 |
|---|---:|---:|---:|---:|---|
| 标题 `/` 可交互 | **275 ms**（224–347） | **310 ms**（223–335） | **272 ms**（266–276） | ≤3s | PASS |
| 标题 `/` FCP | 80 ms | 128 ms | 52 ms | — | — |
| `/scenes.html` 可交互 | **170 ms**（159–192） | **160 ms**（146–163） | **158 ms**（153–170） | ≤3s | PASS |
| `/scenes.html` FCP | 136 ms | 152 ms | 100 ms | — | — |
| `/yujian.html` 初始化就绪（`window.__yujian`） | 1,486 ms（5 次，1469–1512） | — | — | — | 参考 |
| `/shijing.html` 就绪（`window.__shijing`） | 1,402 ms（5 次，1379–1464） | — | — | — | 参考 |

首屏传输（本地 `no-store` raw）：标题 2,966 KiB（含字体 1.46MiB、主题曲 ogg 0.96MiB）、`/scenes` 3,411 KiB（`scenes.js` 2.86MB、`scenes.html` 317KB），三视口同量级。标题每轮 1 个 404（`assets/video/intro-a-poster.jpg`），见 §1 已知限制；`/scenes` 0 失败。

### 2.2 云游首帧（`debug.loadMs` 精确打点，全新进程，3 次中位）

| 视口 | 首帧（导航→首帧完成） | `BOOT_AT` 前 | build | 首帧渲染 | 目标 | 结果 |
|---|---:|---:|---:|---:|---:|---|
| 1440×900 | **2,347 ms**（2,335–2,367） | ~61 ms | 1,296 ms | 2,286 ms（`debug.loadMs`） | ≤2,500ms | PASS（余量 153ms） |
| 1920×1080 | **2,310 ms**（2,296–2,362） | ~61 ms | 1,281 ms | 2,249 ms | ≤2,500ms | PASS（余量 190ms） |
| 390×844 | **2,109 ms**（2,082–2,180） | ~48 ms | 1,247 ms | 2,061 ms | ≤2,500ms | PASS（余量 391ms） |

说明：以上是无 GPU 的 SwiftShader **软渲染**口径；首帧时间由 `renderer.render()` 主导，真机中端 GPU 应更低，但本环境无法验证中端 GPU（与 FPS 同因）。页面 `load` 事件在 SwiftShader 下被后续合成拖到 4.2–10.7s，**不是首帧完成时间**，不能拿来判首帧（`perf-k14-vp` 已把两者分开记录）。

### 2.3 4G 模拟（1440×900，CDP 4Mbps/3Mbps/20ms，3 次中位）

| 入口 | 口径 | 可交互 | FCP | 传输字节 | 失败 | 目标 ≤3s |
|---|---|---:|---:|---:|---:|---|
| 标题 `/` | raw | 647 ms | 460 ms | 223,021 B（可交互前） | 3（1/轮 404） | PASS |
| 标题 `/` | gzip | 253 ms | 176 ms | 53,740 B | 3（同上） | PASS |
| `/scenes` | raw | **6,225 ms** | 708 ms | 3,178,933 B | 0 | **FAIL** |
| `/scenes` | gzip | **2,213 ms** | 244 ms | 1,085,250 B | 0 | PASS |

结论：本地与线上有 gzip 时 `scenes` 首屏 ≤3s；若部署/回源未压缩（或弱网更差），raw 4G 会到 6.2s。运行环境必须保证文本 gzip/brotli（Cloudflare 默认压缩）；这是部署约束，不是本地代码回归。

---

## 3. 事件卡切换与帧率

### 3.1 事件卡切换（真实 `showEventCard` 两连卡，4 次中位 / 减少动效 2 次）

| 视口 | 模式 | 卡片同步构建（`__scene.card`） | 选项→结果 DOM | 点「继续」→下一张卡 DOM | 墨幕收尽 / 可交互 | 目标 ≤100ms |
|---|---|---:|---:|---:|---:|---|
| 1440×900 | 正常 | 7.0 ms | 10.1 ms | **500.9 ms** | **1,353.8 ms** | 渲染 PASS / 端到端 FAIL |
| 1440×900 | 减少动效 | 9.8 ms | 22.7 ms | **480.1 ms** | 480.4 ms | FAIL（480ms） |
| 1920×1080 | 正常 | 7.0 ms | 18.6 ms | **516.8 ms** | **1,417.2 ms** | 渲染 PASS / 端到端 FAIL |
| 1920×1080 | 减少动效 | 11.7 ms | 23.8 ms | **480.1 ms** | 480.2 ms | FAIL（480ms） |
| 390×844 | 正常 | 7.6 ms | 11.2 ms | **490.4 ms** | **1,285.2 ms** | 渲染 PASS / 端到端 FAIL |
| 390×844 | 减少动效 | 16.5 ms | 27.0 ms | **488.0 ms** | 488.1 ms | FAIL（488ms） |

拆解（与 G3 口径直接相关）：
- **纯渲染与状态更新都 <100ms**：卡片构建 6–24ms、选项结果渲染 10–38ms（首轮 226ms 冷缓存异常值，中位仍 10.1ms）。
- **用户可见的下一张卡需要 ~0.5s**：`src/scenes.js:8633` `setTimeout(finish, 470)` 是固定 470ms 退场等待，即使 `reduceMotion` 也保留（实测 480ms）。
- **正常模式约 1.3–1.4s**：A5 在 `src/scenes.js:2416–2417` 给 `cardIn`/`cardOut` 各 620ms，`showEventCard` 在 `src/scenes.js:8523–8535` 触发 `cardIn`，`go()` 在 `src/scenes.js:8632` 触发 `cardOut`，两张墨幕叠加到 ~1.29–1.42s 才可看清/点下一张（`inkTransition` 实现见 `src/scenes.js:2581–2655`）。
- 结论：若「事件卡切换 ≤100ms」指渲染耗时，**PASS**；若指玩家从点「继续」到下一张卡可见/可操作，**FAIL**（且与 A5「事件卡出现/收合 0.6–1.2s」卡面直接冲突）。**待 lead 定口径**（见 P1-2）。

### 3.2 帧率（页面内 rAF 5s；GPU = SwiftShader）

| 视口 | 2D 事件卡 | 3D 云游 | 3D 后山 | 目标 ≥45（1440 中端） |
|---|---:|---:|---:|---|
| 1440×900 | **54.22 fps**（272 帧/5.02s，p99 50ms） | **0.23 fps**（2 帧/8.88s；439 calls / 185,266 tris） | **0.22 fps**（2 帧/9.05s） | 2D PASS；3D 不可判定 |
| 1920×1080 | **51.03 fps**（256 帧/5.02s，p99 66.7ms） | — | — | 2D PASS |
| 390×844 | **60.00 fps**（301 帧/5.02s，p99 16.8ms） | **1.22 fps**（7 帧/5.73s；331 calls / 180,354 tris） | — | 2D PASS；3D 不可判定 |

说明：本容器无 `/dev/dri`，Chrome 只能走 SwiftShader 软件光栅，3D 帧率不能代表真机中端 GPU（与 W6-10 同口径），因此 **FPS≥45（1440 中端）的 3D 部分未验证**；需带 GPU 的桌面/中端真机复测。2D 事件卡在软渲染下三视口均 ≥51fps。

---

## 4. 桌面内存与包体

### 4.1 桌面内存（Chrome 进程 RSS/PSS 合计 + 强制 GC 后 JS heap）

| 视口 | 状态 | 进程 RSS 合计 | 进程 PSS 合计 | JS heap（CDP） | 备注 |
|---|---|---:|---:|---:|---|
| 1440×900 | 标题 | 1,030.1 MB | **668.8 MB** | 1.32 MB | 11 进程（renderer 328MB PSS + browser 97 + gpu 79 + utility 92…） |
| 1440×900 | 舆图 | 1,137.0 MB | **730.1 MB** | 5.82 MB | 主 renderer 427MB PSS |
| 1440×900 | 云游 | 1,202.0 MB | **817.8 MB** | 9.88 MB | gpu-process 224MB PSS（SwiftShader） |
| 1440×900 | 后山 | 1,111.9 MB | **696.8 MB** | 9.55 MB | — |
| 1920×1080 | 标题 / 舆图 / 云游 / 后山 | 1,121 / 1,201 / 1,242 / 1,070 MB | **717 / 761 / 821 / 730 MB** | 1.3 / 5.8 / 9.9 / 9.5 MB | 全部 >600MB |
| 390×844 | 标题 / 舆图 / 云游 / 后山 | 853 / 883 / 1,045 / 1,007 MB | **576 / 567 / 709 / 664 MB** | 1.3 / 5.9 / 9.4 / 9.1 MB | 3D 两态 >600MB |

- 目标 ≤600MB：按本环境**总进程 PSS** 1440/1920 全部超出（669–821MB），390 标题/舆图略低于 600MB，但云游 709MB。**若目标指 JS heap，则远低于 600MB（1.3–9.9MB）**；术语需 lead 明确（P1-3）。
- 归因补充（1440 标题实测对照）：同一 Chrome 允许 SW 时 PSS 660.7MB；**阻止 Service Worker 后 542.8MB（−118MB）**；`file://` 加载同页仅 371.7MB。`sw.js` 首访安装会预缓存 **37 个 URL / 20.26 MiB**（含 `viewer.js`/`walk.js`/`model.js` 等 3DGS 调试页与全部大 JS；见 `raw/sw-precache-size.txt`）。无头 Chrome+SwiftShader 自身基线也占大头（空白页 `about:blank` PSS 323MB、RSS 813MB）。因此 600MB 需在真机/桌面壳与明确口径（PSS/RSS/JS heap）下复测，不能只据本表宣称真机达标/不达标。

### 4.2 web 包体（`dist`；构建产物不入库）

- **`dist`：674 文件 / 60,549,291 B = 57.74 MiB**；目标 ≤30MB → **FAIL（+27.74 MiB / +92.5%）**。
- 按 `publish.sh` 同步清单（dist 根入口 + index 引用 hashed 资源 + 白名单 assets 目录，排除禁用音频/场景源 PNG/3DGS 大件）估算发布树 **43.25 MiB（234 文件）**，同样 >30MB；文本 gzip-6 传输估算 **43.39 MiB**（JS raw 20,485,210 B、gzip 后仍是主要文本开销）。
- 目录分布（完整见 `raw/dist-inventory.json`、`raw/bundle-breakdown.txt`）：

| 目录 | 文件数 | 大小 | 主要来源/归属 |
|---|---:|---:|---|
| `(root)` | 32 | 19.82 MiB | `scenes.js` 2.86MB、`shijing.js` 2.40MB、`pano.js` 2.40MB、`walk.js` 1.96MB、`viewer.js` 1.93MB、`transcoder-worker.js` 1.50MB、`dungeon.html` 1.47MB、`pfx-lite.js` 1.14MB 等 |
| `assets/cg/` | 60 | 9.03 MiB | W7-B2 / E1 30 张 CG（jpg+webp） |
| `assets/scenes/` | 76 | 8.21 MiB | 场景/主视觉图 |
| `assets/voice/` | 30 | 7.58 MiB | W7-C1/C2 BGM + 音效（5 首 ogg ≈7.3 MiB） |
| `assets/npc/` | 40 | 3.27 MiB | W7-B3 立绘/表情（含 404 图标） |
| `assets/art/` | 12 | 3.11 MiB | W7-B1 主视觉 3 张 × 横竖 × jpg/webp |
| `assets/endings/` | 8 | 2.43 MiB | 结局 CG |
| `assets/`（根级） | 5 | 1.94 MiB | font/keyart 等 |
| `assets/fonts/` | 2 | 1.43 MiB | NotoSerifSC 子集 |
| `assets/icons/` | 404 | 0.55 MiB | W7-B4 图标（注意：`publish.sh` 白名单未含 `icons`/`art`，本条仅记录，不在 G3 下修） |
| 其他 | 6 | 0.36 MiB | textures + abyss |

> 口径提醒：若要降到 ≤30MB，仅去掉 3DGS 调试页（`viewer.js`+`walk.js`+`model.js` ≈4.47MB）仍不够；需要 lead 在 B2 CG / C1-C2 音频 / B1-B3 素材的格式与体积上做取舍（G3 只报不改）。

---

## 5. 问题清单（P0 / P1 / P2，指名归属）

### P0
- 本卡范围内**无新增 P0**。既有 P0/待办（E2 `out` 结局 11/12、B8 图库 30 张、F1 预告片等、88 条 BLOCKED、B8 P0 9 条）按边界不重复核，沿用 G2 报告与 lead 待办清单。

### P1
1. **P1-1 · web 包体 57.74 MiB，超 ≤30MB 目标 92.5%（FAIL）**
   - 证据：`raw/dist-inventory.json`（674 文件 / 60,549,291 B）、`raw/bundle-breakdown.txt`、`logs/measure-bundle.log`；发布树估算 43.25 MiB、gzip 传输估算 43.39 MiB。
   - 归属：**W7-G3 目标 / lead 决策**；主要体积贡献卡 **W7-B2/E1（cg 9.03MiB）、W7-C1/C2（voice 7.58MiB）、W7-B1（art 3.11MiB）、W7-B3（npc 3.27MiB）、E1 内容（root scenes.js 增量）** 与 3DGS 调试页（`walk/viewer/model` 4.47MiB，K-14 遗留）。
   - 建议：lead 定「≤30MB 是否含 3DGS 调试页/BGM/双格式 CG」并指派拆分/压缩；G3 不改任何资产。

2. **P1-2 · 事件卡切换口径冲突：渲染 <20ms，但用户感知 1.29–1.42s（正常）/ 480ms（减少动效）**
   - 证据：`raw/perf-g3.json` → `event_switch`；代码位置 `src/scenes.js:2416–2417`（`cardIn/cardOut` 620ms）、`:2581–2655`（`inkTransition`）、`:8523–8535`（`cardIn`）、`:8632–8633`（`cardOut` + 固定 `setTimeout(finish, 470)`）。
   - 归属：**W7-A5**（620ms×2 墨幕）+ 既有 470ms 退场等待 `src/scenes.js:8633` + **W7-G3 / lead 口径**。
   - 说明：A5 卡面本身要求「事件卡出现/收合 0.6–1.2s」，与 G3「事件卡切换 ≤100ms」直接冲突。**待 lead 定**：若 100ms 指 DOM 渲染/结果更新 → PASS；若指玩家可见/可操作 → FAIL。

3. **P1-3 · 桌面内存超 ≤600MB（本环境总进程 PSS 669–821MB @1440/1920）**
   - 证据：`raw/perf-g3.json` → `memory`；1440 标题/舆图/云游/后山 669/730/818/697MB PSS；1920 717/761/821/730MB；JS heap 1.3–9.9MB。补充对照：SW 允许 660.7MB vs 阻止 SW 542.8MB（−118MB）；`file://` 371.7MB；空白页 PSS 323MB。
   - 归属：**W7-G3 目标 / lead 口径**（PSS vs RSS vs JS heap、是否含无头/软渲染）；**W7-G4 / A-18F·K-19S（`sw.js` 首访预缓存 20.26MiB，含 3DGS 调试页）**；需真机/桌面壳复测。
   - 备注：本环境无 GPU，SwiftShader 的 gpu-process（1440 云游 224MB PSS）与无头 Chrome 基线显著抬高总内存；不能直接等同真机桌面壳，也不能据 JS heap 宣称总内存达标。

4. **P1-4 · FPS ≥45（1440 中端）的 3D 部分无法验证；2D 通过**
   - 证据：`raw/perf-g3.json` → `fps`；2D 54.22/51.03/60.00fps（1440/1920/390）；云游 0.23fps/后山 0.22fps（SwiftShader，439 draw calls、185,266 tris）。设备无 `/dev/dri`。
   - 归属：**W7-B5（云游性能/首帧） + W7-G3 + lead**（需带中端 GPU 环境复测；G3 不据此判真机不达标）。

### P2
5. **P2-1 · 4G 弱网下 `/scenes` raw 未压缩 6,225ms；有 gzip 时 2,213ms**
   - 证据：`raw/perf-g3.json` → `throttle_4g`。归属：**lead / 部署（Cloudflare 压缩策略）/ K-14**；需保证文本 gzip/br 与缓存头，否则首屏 ≤3s 不成立。标题 4G raw 647ms（可交互）/ FCP 460ms，不受影响。
6. **P2-2 · 首访 Service Worker 预缓存 20.26MiB（37 URL），含 `viewer/walk/model` 等 3DGS 调试页；并抬高内存约 118MB PSS**
   - 证据：`raw/sw-precache-size.txt`、`sw.js:11–59`；对照实验 SW 允许 660.7MB vs 阻止 542.8MB PSS（标题 1440）。归属：**W7-G4（离线）/ A-18F·K-19S（sw.js）**；建议按需缓存或移出非核心 3DGS 页（G3 只报不改）。
7. **P2-3 · 标题页每轮 404 `assets/video/intro-a-poster.jpg`（1 次/轮）**
   - 证据：`raw/perf-k14-1440.json`、`raw/perf-vp-*` errors；`index.html:381`、镜像缺 `public/assets/video`（W6-10 已知干净 clone 缺素材）。归属：**lead/完整工作区素材**；不影响本环境指标，但不能据此报「0 失败」。

---

## 6. 逐项命令与退出码

| # | 命令 | 退出码 | 关键输出/证据 |
|---:|---|---:|---|
| 1 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci` | 0 | added 423 packages；`logs/npm-ci.log` |
| 2 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all` | 0 | dist 674 文件 / 60,549,291 B；`logs/build-all.log` |
| 3 | `node scripts/perf-k14.mjs --runs 5 --json > docs/review/w7/G3/raw/perf-k14-1440.json` | 0 | title 275ms / scenes 170ms / yujian 1486ms / shijing 1402ms；title 1×404/轮 |
| 4 | `node docs/review/w7/G3/tools/perf-k14-vp.mjs --width 1440 --height 900 --targets yujianFrame --runs 3 --json > .../perf-vp-1440x900.json` | 0 | 云游首帧 2,347ms（3/3 ready） |
| 5 | `node docs/review/w7/G3/tools/perf-k14-vp.mjs --width 1920 --height 1080 --targets title,scenes,yujianFrame --runs 3 --json > .../perf-vp-1920x1080.json` | 0 | 310 / 160 / 2,310ms |
| 6 | `node docs/review/w7/G3/tools/perf-k14-vp.mjs --width 390 --height 844 --targets title,scenes,yujianFrame --runs 3 --json > .../perf-vp-390x844.json` | 0 | 272 / 158 / 2,109ms |
| 7 | `python3 docs/review/w7/G3/tools/perf-g3.py --sections throttle,event,fps,memory --out docs/review/w7/G3/raw/perf-g3.json` | 0 | 4G / 事件卡 / FPS / 内存全量原始 JSON；`logs/perf-g3.log` |
| 8 | `node docs/review/w7/G3/tools/measure-bundle.mjs` | 0 | 57.74 MiB / gzip 估算 43.39 MiB / SW 预缓存 20.26 MiB；`logs/measure-bundle.log` |

> 按 G2 分界未运行：`release-check`、`metrics:gate`、`validate-content`、`test-*`、`verify-rights-ledger`、`sim-*`、`audit-story`（已知缺 `public/assets/npc` 会崩）、`publish.sh`、部署/推送 integration/main。测量 0 个源码改动；`git diff --name-only b00c2f2` 仅含 `docs/review/w7/G3/**`、`docs/handoff/REPORT_W7-G3.md`、`deliver/W7-G3/**`。

---

## 7. 证据与交付

- 报告：`docs/handoff/REPORT_W7-G3.md`
- 证据目录：`docs/review/w7/G3/`
  - `raw/`：`perf-k14-1440.json`、`perf-vp-1440x900.json`、`perf-vp-1920x1080.json`、`perf-vp-390x844.json`、`perf-g3.json`、`dist-inventory.json`、`bundle-breakdown.txt`、`sw-precache-size.txt`
  - `logs/`：`npm-ci.log/.rc`、`build-all.log/.rc`、`perf-k14-1440.err/.rc`、`perf-vp-*.err/.rc`、`perf-g3.log/.rc`、`measure-bundle.log`
  - `tools/`：`perf-k14-vp.mjs`（视口版 perf-k14 + 云游首帧打点）、`perf-g3.py`（4G/事件卡/FPS/内存）、`measure-bundle.mjs`（包体/SW 预缓存）
- 交付镜像：`deliver/W7-G3/`（本报告 + `manifest.txt` + `SHA256SUMS.txt`）
- 共享目录 bundle（若需 lead 离线取）：`/trae/shared/agv2_f15dc815ec75bb45107e3bf6787ec4890bc54a10/W7-G3/W7-G3.bundle`（本次推送未遇 403，非必需；分支远端已 Verify，见 §7.1）

### 7.1 远端证据（回填）

- 代码/报告提交：`2418eca08250485e6e3e19329fc818ea2e6d0bc8`（`git rev-parse HEAD`）
- `git push origin HEAD:refs/heads/deliver/W7-G3`（exit 0）：`* [new branch] HEAD -> deliver/W7-G3`
- `git ls-remote origin refs/heads/deliver/W7-G3 refs/heads/main refs/heads/lingxu/integration`（`logs/push-ls-remote.txt`）：

```text
2418eca08250485e6e3e19329fc818ea2e6d0bc8	refs/heads/deliver/W7-G3
b00c2f2ad20a457cfb8b04ab4b866f9c2c46b845	refs/heads/lingxu/integration
60b7e3abd7e160971e56ede01dc412d49b8c5a16	refs/heads/main
```

- 说明：只推 `deliver/W7-G3`，`main` / `lingxu/integration` 未动，未 force；随后文档回填形成 docs-only 提交并推送，最终远端 HEAD 以 `git ls-remote` 复核为准。

---

## 8. 复跑命令（最小集）

```bash
# 基线（b00c2f2）
git clone https://github.com/Hangee-AI/xiuxian-assist.git /workspace/lingxu && cd /workspace/lingxu
git fetch origin main
git checkout -b deliver/W7-G3 b00c2f2

ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci
ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all

node scripts/perf-k14.mjs --runs 5 --json > docs/review/w7/G3/raw/perf-k14-1440.json
node docs/review/w7/G3/tools/perf-k14-vp.mjs --width 1440 --height 900 --targets yujianFrame --runs 3 --json > docs/review/w7/G3/raw/perf-vp-1440x900.json
node docs/review/w7/G3/tools/perf-k14-vp.mjs --width 1920 --height 1080 --targets title,scenes,yujianFrame --runs 3 --json > docs/review/w7/G3/raw/perf-vp-1920x1080.json
node docs/review/w7/G3/tools/perf-k14-vp.mjs --width 390 --height 844 --targets title,scenes,yujianFrame --runs 3 --json > docs/review/w7/G3/raw/perf-vp-390x844.json
python3 docs/review/w7/G3/tools/perf-g3.py --sections throttle,event,fps,memory --out docs/review/w7/G3/raw/perf-g3.json
node docs/review/w7/G3/tools/measure-bundle.mjs
```

---

## 9. 已知限制

- 无 GPU（`/dev/dri` 不存在）：所有 3D 首帧/FPS/内存为 SwiftShader 软渲染口径，3D FPS 与 600MB 桌面内存不能据本报告直接下真机结论；需 lead 安排带中端 GPU 的桌面/真机复测（归属 W7-B5/G4/G3）。
- 干净 clone 缺 `public/assets/video` 等完整素材：标题 404 `intro-a-poster.jpg` 为环境口径（线上应 200）；发布树体积为按 `publish.sh` 清单的静态估算，未跑 `publish.sh`，真实发布树可能因完整素材更大（只会使 ≤30MB 更难达成）。
- 4G 为 CDP 协议级模拟（4/3 Mbps、20ms RTT），不是真机弱网；raw/gzip 两口径均给出。
- 未重复 G2 门禁与内容口径；R-18-08 字数/事件/结局等待办不因本卡改变，仍由 lead 按既有清单/口径处理。
