# A-18 复测检查表（lead / 真机执行）

> 线上基线：`https://xiuxian1-a10.pages.dev/`（标题页底部 `v0.2.1`；2026-12-16 23:00–23:5x CST 实测）
> 仓库基线：`476da2c`（`git fetch origin && git reset --hard origin/main` 后）
> 本 clone 明确 **BLOCKED** 的项：静态 `dist/` 包体、Win10/11 真机浏览器矩阵、真机 GPU 帧率、390×844 真机、真实网络离线/弱网（本机走容器代理，出口约 0.1–0.3MB/s）。

## 0. 一键复跑命令

```bash
# 快速全量（首屏/包体/FPS/分辨率矩阵/离线弱网；约 10–15 分钟，视网络）
node deliver/A-18/audit-a18.mjs \
  --base https://xiuxian1-a10.pages.dev \
  --browser "<chrome/edge 可执行文件>" \
  --out deliver/A-18 --task all

# 单独任务
node deliver/A-18/audit-a18.mjs --task first   --out deliver/A-18   # 1440x900/1920x1080/390x844 冷+热首屏
node deliver/A-18/audit-a18.mjs --task bundle  --out deliver/A-18   # 6 入口页实载流量 + 引用资产
node deliver/A-18/audit-a18.mjs --task fps     --out deliver/A-18   # 标题/主游戏/后山 3D rAF 采样
node deliver/A-18/audit-a18.mjs --task matrix  --out deliver/A-18   # 溢出/重叠/<44px 触控目标/面板 + 截图
node deliver/A-18/audit-a18.mjs --task network --out deliver/A-18   # 离线 + 4G/Fast 3G/Slow 3G
node deliver/A-18/audit-a18.mjs --task soak --soak-min 60 --soak-interval 60 --out deliver/A-18

# 静态 dist 包体（必须在有素材的完整工作区先 npm run build:all）
node deliver/A-18/measure-dist.mjs --root "<完整工作区>"
```

脚本零 npm 依赖，Node ≥22（内置 WebSocket），只读、只 GET，不上传、不改源码。Windows 直接用 `--browser "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"` 或 Chrome 路径；macOS/Linux 自动探测 Chrome/Chromium。

## 1. 静态包体（BLOCKED → 完整工作区复测）

- 本 clone 无 `dist/`、`dist-share/`、`public/assets/`、`assets/`、`node_modules/`（见 `results/static-repo.json`），**不编造 dist 体积**。
- 复测步骤：
  1. 在完整工作区 `npm run build:all`；
  2. `node deliver/A-18/measure-dist.mjs --root "<完整工作区>"`；
  3. 看 `results/static-dist.json`：`totalMB ≤ 400` 为 PASS；`over5MB` 列大件；`byExt` 看图片/音频/字体占比。
- 必填字段：`totalMB`、`totalFiles`、`underBudget`、`byGroup`、`top20`、`over5MB`。
- 已实测的线上侧替代表：6 入口页实载（`results/bundle.json`），union 118 请求 / 9578KB transfer / 18337KB decoded；scenes.js 引出 20 个 `assets/` 引用共 9.27MB（只覆盖 scenes.js 字面量，不代表 dist 全量）。

## 2. 浏览器 × 分辨率矩阵（Win10/11 真机 BLOCKED）

每格执行 `node deliver/A-18/audit-a18.mjs --task first --viewports <WxH> --out ... --browser <...>`（Chrome/Edge）并按下表判定；Firefox 用同页面人工过一遍关键项。

| 环境 | 分辨率 | 首屏 FCP ≤3s | LCP ≤3s | 加载/可交互 | 横向溢出 0 | 控制台 0 error |
|---|---|---:|---:|---|---|---|
| Win10 Chrome | 1920×1080 | ☐ | ☐ | ☐ | ☐ | ☐ |
| Win10 Chrome | 1440×900 | ☐ | ☐ | ☐ | ☐ | ☐ |
| Win10 Chrome | 2560×1440 | ☐ | ☐ | ☐ | ☐ | ☐ |
| Win11 Chrome | 1920×1080 | ☐ | ☐ | ☐ | ☐ | ☐ |
| Win11 Edge | 1920×1080 | ☐ | ☐ | ☐ | ☐ | ☐ |
| Win10/11 Firefox | 1920×1080 / 1440×900 | ☐ | ☐ | ☐ | ☐ | ☐ |
| 桌面 | 390×844（模拟） | ☐ | ☐ | ☐ | ☐ | ☐ |
| 真机 A（Android） | 390×844 等效 | ☐ | ☐ | ☐ | ☐ | ☐ |
| 真机 B（iPhone） | 390×844 等效 | ☐ | ☐ | ☐ | ☐ | ☐ |

本容器已实测 Chromium 1440/1920/2560/390 的结果见 `docs/handoff/REPORT_A-18.md` 与 `results/first-screen.csv` / `results/matrix.csv`。

## 3. 390×844 移动端专项（本容器已测 Chromium；真机 BLOCKED）

已发现（Chromium 390×844，详见 REPORT）：
- 主游戏 `#hud-btns` 6 个按钮 57×40px（高度 40 < 44）；标题页次级菜单 7 个按钮高 25px；后山顶部按钮高 26px、底部五景 tab 高 34px。
- 玩家卡 `#vitalcard` top=118px，顶部 `#hud` 底边=120px → 2px 接触重叠（`scenes.html:1334` 注释写「留 118px 刚好接上」）。
- 标题/主游戏/后山 390：`documentElement.scrollWidth - innerWidth = 0`；人物/心事/因果/袋子/更多 5 个面板均 390×844 全屏、`overflowX=0`。
- `safe-area` 仅 `scenes.html:1253` 一处；`shijing.html`、标题页未见 `env(safe-area-inset-*)`。

真机复核清单（每项 ☐）：
- ☐ 标题页/主游戏/后山/剑狱/风回原竖屏与横屏均无横向滚动、无按钮溢出屏幕
- ☐ 所有可点元素 ≥44×44 CSS px（或有效热区 ≥44）
- ☐ 顶部/底部不被刘海/手势条遮挡（safe-area）
- ☐ `#vitalcard` 与 `#hud-right`/年岁行不重叠、不压名字与气血条
- ☐ 面板全屏开合、滚动、Esc/返回可关闭
- ☐ 触屏拖动环视、虚拟摇杆、点击事件选项无卡死
- ☐ 横屏提示/竖屏提示符合预期

## 4. 60fps 真机（本容器软件渲染，BLOCKED）

- 本容器 WebGL renderer = `SwiftShader`（软件渲染），实测：主游戏 60fps、标题 1440 32.7fps / 1920 25.5fps、后山 3D 1440 0.2fps / 1920 0.2fps（保守下限，不代表真机 GPU）。
- 真机执行：`node deliver/A-18/audit-a18.mjs --task fps --browser "<真机 Chrome/Edge>"`；同时记录 `results/fps.json` 的 `webglRenderer`（必须是非 SwiftShader 的真实 GPU）。
- 验收：1920×1080 主游戏/标题/后山均 ≥60fps（H-05 后山 ≥55fps@1440）；p95 帧时间 ≤33ms；`over50ms` 事件接近 0。
- 低配降级项：`?q=low` 目前只覆盖 `src/secret-realm/core.js:23`、`src/petal3d/main.js:173`、`src/abyss/main.js:29`、`src/jindeng/loader.js:9` 等；`shijing` 3D 未见画质档（`src/shijing/*`、`shijing.html` 无 `q` 解析）。

## 5. 离线 / 弱网（本容器已测线上；真网 BLOCKED）

已实测：
- 无 Service Worker（`navigator.serviceWorker.getRegistrations()=0`，`controller=false`，`caches.keys()=[]`）；断网 reload `/` → `ERR_INTERNET_DISCONNECTED`；在线开标题后断网点「启航」→ `ERR_INTERNET_DISCONNECTED`。**网页版离线不可用**（需 lead 确认 Gate「离线」是网页还是桌面 K-22）。
- 弱网（CDP）：4G 标题 FCP 2596ms / 主游戏 FCP 956ms；Fast 3G 标题 FCP 2104ms / 主游戏 load 超 45s 超时；Slow 3G 标题 FCP 4824ms 且 load 超 25s 超时。

真网复测清单：
- ☐ 宽带有线冷启动：标题/主游戏 FCP ≤3s、LCP/可交互满足验收口径
- ☐ 4G / Fast 3G / Slow 3G 各跑一次 `--task network`，记录 FCP/LCP/load
- ☐ 断网重载/断网跳转行为符合口径（若要求离线：必须有 SW 或本地桌面版）
- ☐ 弱网下无白屏、无脚本错误、有可理解的加载/失败提示

## 6. 1 小时内存（本容器已跑 60 分钟线上实机；真机可复跑）

- 复跑命令：`node deliver/A-18/audit-a18.mjs --task soak --soak-min 60 --soak-interval 60 --out deliver/A-18`
- 记录字段：`elapsed_min`、`heap_used_mb`、`heap_total_mb`、`js_heap_cdp_mb`、`nodes`、`listeners`、`documents`、`layouts`、`recalc_styles`、`year`、`actions`、`errors`（`results/soak-memory.csv`）。
- 判读：首尾 JSHeapUsed 增长 ≤20% 且无单调爬升；Nodes/Listeners 有涨有落不持续抬升；`errors=0`；卡死需记录最后 `year`/`actions`。
- 当前线上 60 分钟结果见 REPORT §6。

## 7. BLOCKED 汇总（本卡交付口径）

| 项 | 状态 | 原因 | 解除方式 |
|---|---|---|---|
| 静态 `dist/` 总包体 ≤400MB | **BLOCKED** | clone 无 `dist/`、`public/assets/`、`assets/`、`node_modules/` | 完整工作区 `npm run build:all` → `node deliver/A-18/measure-dist.mjs` |
| Win10/11 × Chrome/Edge/Firefox | **BLOCKED** | 本容器为 Linux x64 无头 Chrome 157 | 真机跑 §2 表 + `audit-a18.mjs` |
| 1080p ≥60fps（真 GPU） | **BLOCKED** | 本容器 SwiftShader 软件渲染 | 真机跑 `--task fps`，核对 `webglRenderer` |
| 390×844 两真机 | **BLOCKED** | 无真机 | 真机跑 §3 清单 |
| 真实网络（离线/弱网） | **BLOCKED** | 容器经代理，出口约 0.1–0.3MB/s | 真网跑 `--task network` |
