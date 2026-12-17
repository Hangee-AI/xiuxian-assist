# REPORT_A-28 · 性能预算（只报不改）

- 日期：2026-12-18（Asia/Shanghai）
- 仓库：`https://github.com/Hangee-AI/xiuxian-assist.git`
- 基线：`lingxu/integration` @ `cea59fd`（`git rev-parse HEAD` = `cea59fdb53f0b70180718a0b3bff15a9025bb309`，版本 `0.3.0`）
- 交付分支：`deliver/A-26`（A-26 / A-27 / A-28 同一分支，报告分文件）
- 范围：首屏可交互时间、JS/CSS 体积、dist 包体、云游首进（冷/缓存后）、后山五景帧率、内存
- 纪律：**`src/` 一行未改**；只新增审计脚本、原始输出、截图与报告
- 环境：Linux 容器，Node v22.23.4；`dist/` 由 `npm ci` + `npm run build:all` 本机构建；**headless Chrome 157**（`/opt/google/chrome/chrome`，SwiftShader 软渲染，无 GPU、无网络限速/CPU 降速）；`127.0.0.1` 本地静态服务 `cache-control: no-store`
- 指标口径分两套并明确标注：
  1. **K-14 同口径冷启**：`scripts/perf-k14.mjs --runs 7 --json`（CDP 直连，每次全新浏览器进程 + 新 profile + Cache disabled）；
  2. **补充实测**：`docs/handoff/A-28/audit-a28.py`（Playwright + `--use-gl=swiftshader`，补后山场景完整就绪、五景帧率、内存、云游缓存后）。

---

## 0. 结论：PASS（有 2 条口径/限制说明，无 P0/P1）

**0.3.0 基线数字（本机实测，非真机 GPU）**

| 指标 | 实测（中位） | 备注 |
|---|---:|---|
| `/` 标题冷启可交互 | **68 ms**（7 次：32–89） | 与 K-14 报告 72ms 持平；DCL 66ms / load 132ms；传输 1.74 MiB / 6 请求 |
| `/scenes.html` 冷启可交互 | **145 ms**（7 次：133–149） | 与 K-14 报告 144ms 持平（任务书所述 131ms 为另一轮采样波动）；DCL 122ms / load 140ms；传输 2.78 MiB / 8 请求；FCP 116ms |
| `/yujian.html` 冷启可操作 | **1352 ms**（7 次：1318–1371） | `window.__yujian.ready`；`loadMs` 约 1.9s（首帧）；传输 0.70 MiB / 3 请求 |
| `/shijing.html` 冷启（脚本对象就绪口径） | **1201 ms**（7 次：1184–1236） | **注意**：K-14 口径等 `!!window.__shijing`，该对象在异步 `init()` 之前就存在；完整场景就绪见下 |
| `/shijing.html` 完整场景就绪（补充） | **8068 ms**（Playwright 单次） | 等 `typeof window.__shijing.scene === 'function'`（五景已构建/首帧）；SwiftShader 软渲染口径（质量 high） |
| dist 包体 | **151 文件 / 34,376,233 B = 32.78 MiB** | 与任务书 32.78 MiB 一致；相对 K-14 32.69 MiB +98,666 B（+0.09 MiB，来自 W5 合入的 HTML/JS） |
| JS / CSS 体积 | JS 20 文件 **18,269,592 B（17.42 MiB）**；CSS 2 文件 **57,999 B（0.06 MiB）**；JS+CSS 22 文件 17.48 MiB，gzip-6 **5,930.3 KiB** | 明细见 §2 |
| 内存（JS heap，Chromium CDP） | 标题 **1.88 MiB** / 舆图 **7.71 MiB** / 云游 **26.46 MiB** / 后山 **10.46 MiB** | 加载后 2s 快照；DOM 节点 496 / 973 / 489 / 477 |
| 云游缓存后再开 | `ready_at` 3852 ms（Playwright 同 context 再开页） | 与冷启 `ready_at` 4135ms / `loadMs` 4683ms 同批测试；见 §4 口径说明，≤1.5s 目标**本环境未证实** |
| 后山五景帧率 | SwiftShader 软渲染 **0.4–0.6 fps**（每景 2 帧 / 3.3–5.1s；切景构建 10.5–24.5s） | **不是真机 GPU 帧率**；真机 GPU 帧率**未测**（见 §5） |

---

## 1. 首屏 / 入口冷启（K-14 同口径，7 次）

命令：

```bash
node scripts/perf-k14.mjs --runs 7 --json > docs/handoff/A-28/raw/perf-k14.json
```

原始：`docs/handoff/A-28/raw/perf-k14.json`。

| 入口 | 就绪条件 | 可交互中位 (min–max) | FCP 中位 | DCL 中位 | Load 中位 | 请求数 | 传输字节 | 失败 | 对比 K-14 报告 |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `/` 标题 | `#menu-new` 存在且 `#menu-continue.disabled` | **68 ms**（32–89） | 0* | 66 ms | 132 ms | 6 | 1,823,335 B（1.74 MiB） | 7（缺 intro-a-poster） | 72 → 68 ms（持平） |
| `/scenes.html` | `!!window.__scene` | **145 ms**（133–149） | 116 ms | 122 ms | 140 ms | 8 | 2,911,901 B（2.78 MiB） | 7（缺 hero_face） | 144 → 145 ms（持平） |
| `/yujian.html` | `!!window.__yujian` | **1352 ms**（1318–1371） | 80 ms | 9846 ms | 9846 ms | 3 | 732,797 B（0.70 MiB） | 0 | 1540 → 1352 ms |
| `/shijing.html` | `!!window.__shijing`（对象） | **1201 ms**（1184–1236） | 104 ms | 4637 ms | 4637 ms | 4 | 3,877,320 B（3.70 MiB） | 0 | 1400 → 1201 ms |

\* 标题 FCP 多次为 0（与 K-14 报告现象一致）；均不影响可交互。

**口径 caveat（P2，见 §6）**：`scripts/perf-k14.mjs:82` 对 `shijing` 的等待式是 `!!window.__shijing`，而 `window.__shijing` 在 `src/shijing.js:1709` 顶层赋值、`init()` 里的五景构建/首帧在其后；因此上表 1201ms 是「脚本/对象就绪」，不是可交互。补充实测完整就绪为 **8068 ms**（Playwright + SwiftShader，1440×900，quality=high）。本项无明确预算阈值；建议后续把「对象就绪」与「场景可操作/首帧」拆成两个指标，并在真机 GPU 上补测。

---

## 2. 包体与 JS/CSS 体积

原始：`docs/handoff/A-28/raw/dist-inventory.json`。

- `dist`：**151 文件 / 34,376,233 B / 32.78 MiB**（K-14 32.69 MiB → +98,666 B；按类型：JS +54,070 B、HTML +35,579 B、其余不变）。
- 按类型（Top）：

| 类型 | 文件数 | 字节 | MiB |
|---|---:|---:|---:|
| `.js` | 20 | 18,269,592 | 17.42 |
| `.jpg` | 96 | 11,731,367 | 11.19 |
| `.html` | 13 | 2,059,135 | 1.96 |
| `.woff2` | 1 | 1,497,964 | 1.43 |
| `.webp` | 8 | 485,930 | 0.46 |
| `.png` | 9 | 238,819 | 0.23 |
| `.css` | 2 | 57,999 | 0.06 |
| `.mp3` | 1 | 31,077 | 0.03 |

- JS / CSS 合计：**22 文件 / 18,327,591 B（17.48 MiB）**；gzip-6 后 **6,072,586 B（5,930.3 KiB，压缩比约 33.1%）**。
- CSS（2 个）：`assets/index-CDp8ZexU.css` 55,625 B（gzip 11,831 B）；`scenes-mobile-fix.css` 2,374 B（gzip 1,009 B）。
- JS Top 5（原样 → gzip-6）：`scenes.js` 2,635,267 → 933,903 B；`shijing.js` 2,281,494 → 757,143 B；`pano.js` 2,276,910 → 755,045 B；`walk.js` 1,957,894 → 635,684 B；`viewer.js` 1,933,470 → 626,428 B。

> 说明：构建产物未入库（`dist/` 在 `.gitignore`），以上为当前基线 `cea59fd` 本机构建数值；素材缺件（字体/视频/BGM/点云等）按 DISPATCH §1.2 属 clone 预期，不计入性能问题。

---

## 3. 内存快照（Chromium CDP）

原始：`docs/handoff/A-28/raw/browser-perf.json` → `results.entries`（每页加载后等待 2s，CDP `Performance.getMetrics`）。

| 入口 | JSHeapUsed | JSHeapTotal | DOM Nodes | Documents | LayoutCount | `performance.memory.used` |
|---|---:|---:|---:|---:|---:|---:|
| 标题 `/` | 1.88 MiB | 3.05 MiB | 496 | 5 | 5 | 1.93 MiB |
| 舆图 `/scenes.html` | 7.71 MiB | 10.91 MiB | 973 | 5 | 51 | 9.81 MiB |
| 云游 `/yujian.html` | 26.46 MiB | 35.80 MiB | 489 | 1 | 10 | 39.10 MiB |
| 后山 `/shijing.html` | 10.46 MiB | 19.77 MiB | 477 | 1 | 5 | 15.54 MiB |

- 说明：CDP `JSHeapUsedSize` 与 `performance.memory.usedJSHeapSize` 统计口径不同（后者含更多浏览器堆开销）；上表全部是**单次加载后快照**，未做长时间挂机/反复进出场景的泄漏趋势测试（未测）。
- 均为无头 SwiftShader 口径（3D 页面的 GPU/驱动侧内存不计入 JS heap）；未测 GPU 显存/进程 RSS 峰值。

---

## 4. 云游首进与缓存后

| 测量 | 值 | 口径/说明 |
|---|---:|---|
| 冷启可操作（K-14 CDP，7 次中位） | **1352 ms**（1318–1371） | 每次新进程+新 profile+Cache disabled；`!!window.__yujian` |
| 冷启 `yujian.loadMs`（首帧，单次） | 1944 ms | `src/yujian/main.js` 内置 `loadMs` / `buildMs=1140ms` |
| Playwright 冷启 `ready_at`（单次） | 1327 ms（`loadMs=1944`） | `--use-gl=swiftshader`，全新 context |
| Playwright 同 context 冷/缓存后再开 | 4135 ms / **3852 ms**（`loadMs` 4683 / 4411；`buildMs` 3973 / 3687） | 同一 context 新开页共享 HTTP 缓存；软件渲染下每帧阻塞主线程，`wall` 约 27s；此值受 Playwright/SwiftShader 影响明显，不能等同真机 |
| J-01 卡面目标（首进 ≤3s，缓存后 ≤1.5s） | 首进 **≤3s 达成**（1.35s）；缓存后 **≤1.5s 本环境未证实** | 建议真机 GPU/正常网络复测；本报告不把 Playwright 软件渲染 3.85s 当作真机结论，也不宣称已达标 |

---

## 5. 后山五景帧率 / 云游帧率（SwiftShader，软渲染）

原始：`docs/handoff/A-28/raw/browser-perf.json` → `results.backhill_fps` / `yujian_fps`；截图：`docs/review/A-28/shijing-back-1440.png`、`shijing-deep-1440.png`。
环境：Chromium 157 headless，1440×900，DPR=1；WebGL renderer `ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)`；后山 `quality=high`。

| 后山景 | 切景构建 ms | 采样帧数 / 时长 | 实测 fps |
|---|---:|---:|---:|
| back 后山 | 10506 | 2 帧 / 3507 ms | 0.6 |
| abyss 心渊 | 17642 | 2 帧 / 3317 ms | 0.6 |
| grove 雾林 | 24492 | 2 帧 / 5074 ms | 0.4 |
| burn 烬灯 | 20416 | 2 帧 / 3657 ms | 0.5 |
| deep 深处 | 21681 | 2 帧 / 4316 ms | 0.5 |
| 云游 `/yujian.html` | — | 2 帧 / 3451 ms | 0.6（`stateFps=0.3`） |

**结论**：以上是**无 GPU 的 SwiftShader 软渲染**极限值（每帧 1.7–2.5s，连切景构建都在 10–24s），**不能代表玩家真机/真 GPU 帧率**；按卡面「可测则测，不可测写未测」——本环境可测出软渲染表，**真机 GPU 后山五景/云游帧率：未测**（需 lead/用户在真机或带 GPU 的浏览器补测；建议以 `window.__shijing.go(id)` + `requestAnimationFrame` 计数复测，脚本可直接复用 `docs/handoff/A-28/audit-a28.py` 的 `measure_fps_backhill`）。

---

## 6. 发现（只记录，不改）

**P0 / P1：无。**

**P2-1 · 后山「首屏可交互」口径偏乐观**：`scripts/perf-k14.mjs` 等 `!!window.__shijing`，而该对象在 `src/shijing.js:1709` 顶层就赋值（早于异步 `init()` 的五景构建）；因此 1.2s 只代表脚本/对象就绪。完整场景就绪（`typeof __shijing.scene === 'function'`）在本机 SwiftShader 下 8.07s。建议后续性能卡把指标拆成「脚本就绪 / 场景首帧 / 可操作」并在真机 GPU 测。

**P2-2 · 帧率只有软渲染值**：无头环境使用 SwiftShader，后山五景 0.4–0.6fps、切景 10–24s；真机 GPU 未测。不能据此判性能不达标，也不能宣称 60fps；需真机补测。

**P2-3 · 云游缓存后 ≤1.5s 未证实**：`perf-k14` 冷启 1.35s 达成 ≤3s；缓存后在同 context 复加载的 Playwright 口径为 3.85s（`buildMs=3.7s`），受软件渲染与 Playwright 协议阻塞影响，无法区分是真机代码开销还是环境噪声；**标记未测/待真机复测**。

**观察 · 包体增长 +0.09 MiB**：K-14 32.69 MiB → 当前 32.78 MiB（+98,666 B），来自 W5 合入的 JS（+54KB）与 HTML（+36KB），与任务书 32.78 MiB 口径一致，无异常膨胀。

---

## 7. 复跑命令

```bash
# 前置
ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci --no-audit --no-fund
npm run build:all

# K-14 同口径冷启（7 次中位）
node scripts/perf-k14.mjs --runs 7 --json > docs/handoff/A-28/raw/perf-k14.json

# 包体 / JS-CSS 体积
python3 docs/handoff/A-28/audit-a28.py --section inventory --out docs/handoff/A-28/raw

# 补充实测：完整就绪、内存、云游缓存后再开、后山五景/云游帧率（SwiftShader 下约 6 分钟）
python3 docs/handoff/A-28/audit-a28.py --section browser --out docs/handoff/A-28/raw
```

原始输出：
- `docs/handoff/A-28/raw/perf-k14.json`（7 次冷启原始样本）
- `docs/handoff/A-28/raw/dist-inventory.json`（包体/类型/目录/JS-CSS gzip 明细）
- `docs/handoff/A-28/raw/browser-perf.json`（完整就绪、内存、云游缓存后、五景帧率）
- `docs/handoff/A-28/raw/audit-a28.log`（browser 节日志；inventory 原始见 `dist-inventory.json`）
- 截图：`docs/review/A-28/shijing-back-1440.png`、`shijing-deep-1440.png`
- 脚本：`docs/handoff/A-28/audit-a28.py`

---

## 8. 限制 / 未测

1. **无真机 GPU**：所有 3D 数字来自 Chromium headless + SwiftShader 软件渲染；GPU 帧率、显存、真实设备首屏需另测。
2. **无网络限速/慢 3G**：本地回环、无 CPU 降速；未测弱网首屏/分块场景。
3. **内存仅快照**：未测长时间游玩/反复切景的泄漏曲线；未测渲染进程 RSS/GPU 内存。
4. **`dist` 为本地构建**：未对线上 `https://xiuxian1-a10.pages.dev/` 复测（如需要由 lead 发布后按同脚本 `--base` 复跑）；clone 缺素材按预期不计入包体问题。

---

## 9. 交付与远端证据

- 分支：`deliver/A-26`（基线 `cea59fd`）
- 本卡新增：`docs/handoff/REPORT_A-28.md`、`docs/handoff/A-28/audit-a28.py`、`docs/handoff/A-28/raw/*`、`docs/review/A-28/*.png`
- 未改任何 `src/`、`scenes.html`、`index.html`、`scripts/`、`package.json` 源码/配置。
- 远端证据（提交后回填）：见 §9.1。

### 9.1 远端证据（提交后回填）

- 本地提交：`d69956b342e0e2491c4974cbc41c74af54454110`
- `git push origin HEAD:refs/heads/deliver/A-26`（exit 0）：`* [new branch] HEAD -> deliver/A-26`
- `git ls-remote origin refs/heads/deliver/A-26`：

```text
d69956b342e0e2491c4974cbc41c74af54454110	refs/heads/deliver/A-26
```

- 说明：token 仅经临时 `GIT_ASKPASS` + 环境变量传入，未落盘 / 未写入 remote URL / 报告 / 日志。随后仅回填本证据形成 docs-only 提交并推送。
