# REPORT W7-G4 · 兼容 & 离线 & 触屏

> 2026-12-19 · W7-G4（P1，G 工程/门禁/合规轨）· 交付分支 `deliver/W7-G4`
> 基线：`lingxu/integration @ b00c2f2ad20a457cfb8b04ab4b866f9c2c46b845`
> 依据：已 `git fetch origin main`；读 `main@b348172` 的 `docs/handoff/DISPATCH_W7_BRILLIANT.md` G4 原文与 `docs/handoff/RULINGS_2026-12-18.md`（含 R-18-08）。
> 说明：`origin/main` 实际尖端已到 `60b7e3a`，`b348172` 为其祖先；本卡按任务要求读取 `b348172` 的派单/裁决，基线仍按 `lingxu/integration@b00c2f2`。
> 范围：只读验收；未改 `src/`、`index.html`、`scenes.html`、`vite.config.js`、`sw.js`、`package.json`；未 push `integration` / `main`、未 force。本地构建仅用于取得 `dist/` 做离线 SW 与浏览器验收，`dist/`、`node_modules/` 未提交。

---

## 0. 三行结论

1. **G4 卡面 5 项：3 项 PASS、1 项部分 PASS、1 项 FAIL（另有 2 个浏览器环境缺口）**：Chrome/Firefox 冒烟 PASS；离线 SW 首屏 PASS（首屏主视觉+主菜单可用，非关键资源缺缓存记 P2）；键盘全可达 PASS（标题 19/19、身份 3/3、首卡 4/4，焦点样式可见）；390 无横向滚动 PASS（15 页面 + 3 面板 0 溢出）；**触控 ≥44px FAIL**（主页面/面板 23 处 + 开发页 2 处 <44px）。
2. **四浏览器冒烟只完成 2/4**：Chrome 157 与 Firefox 151 真实无头冒烟通过（pageErrors=0）；本机 Linux 无 Edge / Safari，WebKit 26.5 下载后缺 6 个系统库无法启动，**未把 Chromium 结果冒充 Edge/Safari**，列 P1 验收缺口待 Windows/macOS 真机或 CI 补。
3. **零 P0**；P1 4 项（1 项环境缺口 + 3 组触控 <44px，均指名归属卡）；P2 3 项（离线非关键资源 console error、既有 `intro-a-poster.jpg` 404、walk 开发页链接）。证据 `docs/review/w7/G4/`，交付 `deliver/W7-G4/`。

---

## 1. 卡面逐项验收（DISPATCH G4 原文）

> 卡面原文：**W7-G4 兼容 & 离线 & 触屏** [P1] — Chrome/Edge/Safari/Firefox 冒烟各 1 次；离线 SW 首屏；键盘全可达；390 无横向滚动；触控 ≥44px。

| # | 卡面项 | 结果 | 实测数字 / 说明 | 证据 |
|---|---|---|---|---|
| 1 | Chrome 冒烟 1 次 | **PASS** | 标题→新开一世→跳过序章→身份→首卡「你从哪儿来」→选项落定全通；pageErrors=0，consoleErrors=1（既有 poster 404），httpErrors=1 | `g4-audit.json` → `browsers.chrome.smoke`；`screenshots/smoke-chrome-*.png` |
| 2 | Firefox 冒烟 1 次 | **PASS** | 同一流程全通；pageErrors=0，consoleErrors=0，httpErrors=1（同一 poster 404）；Firefox 151.0 | `g4-audit.json` → `browsers.firefox.smoke`；`screenshots/smoke-firefox-*.png` |
| 3 | Edge 冒烟 1 次 | **NOT_TESTED（P1 缺口）** | Linux 环境无 `microsoft-edge` / `msedge` 可执行文件 | `g4-audit.json` → `browsers.edge` |
| 4 | Safari 冒烟 1 次 | **NOT_TESTED（P1 缺口）** | Safari 仅 macOS/iOS；Linux 无 Safari。尝试 Playwright WebKit 26.5：下载成功，启动失败（缺 `libevent-2.1.so.7`、`libgstgl-1.0.so.0`、`libgstcodecparsers-1.0.so.0`、`libavif.so.16`、`libmanette-0.2.so.0`、`libwoff2dec.so.1.0.2`） | `g4-audit.json` → `browsers.safari` / `browsers.webkit` |
| 5 | 离线 SW 首屏 | **PASS（带 P2 残留）** | 真断网：标题页 `ok=true`、`#menu-new` 可见、主视觉 `keyart-v3-a` 加载完成 1440×810、SW `lingxu-shell-v4` controller=true；冷启动新页离线首屏同样通过；`test-sw-nav` 10 PASS / 0 FAIL。残留：title 5 个非关键资源失败、scenes 8 个失败（见 P2-1） | `gates/offline-check-k14.json`、`offline-first-screen.json`、`gates/sw-nav.log`、`screenshots/offline-title-cold-1440.png` |
| 6 | 键盘全可达 | **PASS** | 标题页可见交互 20 个，可聚焦 19/19（`menu-continue` 无存档 disabled，设计如此）；焦点样式可见 19/19；设置 Enter 打开 / Esc 关闭；Enter 进入新开一世；序章跳过按钮 Tab 可达并 Enter；身份层 3/3（少年/少女/名字输入；`first-run-go` 选性别后启用）；首卡 4/4 选项；Enter 选卡成功 | `g4-audit.json` → `keyboard`；`screenshots/keyboard-*.png` |
| 7 | 390 无横向滚动 | **PASS** | 390×844 共 15 个页面状态（10 主页面 + 3 开发页 + 2 个 scenes 阶段）+ 3 个标题面板（设置/命簿/合规）：`scrollWidth > innerWidth+1` 0 个；溢出元素 0 | `g4-audit.json` → `mobile390`；`screenshots/390-*.png` |
| 8 | 触控 ≥44px | **FAIL** | 主页面/面板共 23 处 <44px：标题页 7 + 标题设置面板新增 5 + 合规面板新增 5 + scenes 初始 2 + 身份层 1 + petal2d 3；另 walk 开发页 2 处（P2）。主菜单/主按钮/首卡选项均 ≥44px | `g4-audit.json` → `mobile390`；见 §4 |

---

## 2. 环境与复跑命令（逐项退出码）

环境：Linux / Node v22.23.4 / Python 3.13.5 / Google Chrome 157.0.8103.38 / Playwright Firefox 151.0；`/opt/google/chrome/chrome`。

| # | 命令 | 退出码 | 结果摘要 | 证据 |
|---|---|---|---|---|
| 1 | `git fetch origin main` | 0 | `origin/main` = `60b7e3a`；`b348172` 可读；基线 `lingxu/integration` = `b00c2f2` | 终端 |
| 2 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci --no-audit --no-fund` | 0 | 423 packages；仅本地安装依赖，未提交 `node_modules/` | `gates/build-all.log` 前序 |
| 3 | `npm run build:all` | 0 | 产出 `dist/`（约 60MB）；根目录生成 JS 已清理未入库；`dist/` 被 `.gitignore` 忽略 | `gates/build-all.log` |
| 4 | `python3 deliver/W7-G4/audit_g4.py --dist dist --out docs/review/w7/G4` | **1**（因 3 项检查未通过） | 耗时 159.5s；20 项检查 **17 PASS / 3 FAIL**（FAIL：edge-smoke、safari-smoke、touch-44） | `gates/g4-audit.log`、`g4-audit.json` |
| 5 | `node scripts/offline-check-k14.mjs --dist dist --browser /opt/google/chrome/chrome --json` | 0 | title `ok=true` console=5 failed=5；shijing `ok=true` 0/0；yujian `ok=true` 0/0；scenes `ok=true` console=8 failed=8；SW `lingxu-shell-v4` entries=37 controller=true | `gates/offline-check-k14.json` |
| 6 | `node scripts/test-sw-nav.mjs --dist dist --browser /opt/google/chrome/chrome --json /tmp/g4-sw-nav.json` | 0 | **10 PASS / 0 FAIL**（308 重定向 20/23 次；cache entries=63；1440×900） | `gates/sw-nav.log`、`gates/sw-nav.json` |
| 7 | 冷启动离线首屏（Playwright：在线装 SW → `context.set_offline(True)` → 新页打开 `/`） | 0 | `ok=true`；title「灵墟 · 仙途」；`menuVisible=true`；主视觉 1440×810 complete；controller=true；consoleErrors=1 | `offline-first-screen.json`、`screenshots/offline-title-cold-1440.png` |
| 8 | `node --check sw.js && node --check scripts/offline-check-k14.mjs && node --check scripts/test-sw-nav.mjs` | 0 | 语法通过 | `gates/node-check.log` |
| 9 | `python3 -m playwright install webkit` + 启动探针 | 0 / 启动失败 | WebKit 26.5 下载成功；启动缺系统库（见 §1 #4） | `g4-audit.json` → `browsers.webkit` |

关键断言节选（`audit_g4.py`）：

```text
PASS chrome-smoke · 标题→新开一世→首卡→选项 · pageErrors=0 consoleErrors=1 httpErrors=1
PASS firefox-smoke · 标题→新开一世→首卡→选项 · pageErrors=0 consoleErrors=0 httpErrors=1
FAIL edge-smoke · Linux 环境未安装 Microsoft Edge
FAIL safari-smoke · Safari 仅随 macOS/iOS 提供
PASS 390-no-hscroll · checked=15 overflow=[] panels=[]
FAIL touch-44 · small={'title':7,'scenes-initial':2,'petal2d':3,'walk':2,'scenes-identity':1}
              panels={'title-settings':12,'title-ledger':7,'title-legal':12}
PASS kbd-title-tab · reachable=19/19
PASS kbd-title-focus-visible · missing=[]
PASS kbd-settings · open=True close=True
PASS kbd-scenes-enter · True
PASS kbd-identity-tab · reachable=3/3
PASS kbd-identity-focus-visible · missing=[]
PASS kbd-identity-flow · gender=True name=True go=True
PASS kbd-firstcard-tab · reachable=4/4
PASS kbd-firstcard-focus-visible · missing=[]
PASS kbd-firstcard-choice · True
SUMMARY: 17 PASS / 3 FAIL（含离线 4 项）
```

---

## 3. 逐项实测细节

### 3.1 浏览器冒烟

| 浏览器 | 版本 | 标题加载 | 身份层 | 首卡 | 选卡落定 | pageErrors | consoleErrors | httpErrors |
|---|---|---|---|---|---|---|---|---|
| Chrome | 157.0.8103.38 | ✓ | ✓ | ✓「你从哪儿来」 | ✓ | 0 | 1 | 1（`/assets/video/intro-a-poster.jpg` 404） |
| Firefox | 151.0 | ✓ | ✓ | ✓「你从哪儿来」 | ✓ | 0 | 0 | 1（同一 404） |
| Edge | — | 未测 | — | — | — | — | — | — |
| Safari | — | 未测 | — | — | — | — | — | — |

说明：`intro-a-poster.jpg` 不在本地 `dist/`（大视频/海报未入库），属既有 404，见 P2-2。

### 3.2 离线 SW 首屏

- 在线首访后 SW `lingxu-shell-v4` 安装完成、`controller=true`；核心页缓存 `/index.html` `/scenes.html` `/shijing.html` `/yujian.html` `/dungeon.html` `/backhill.html` 全部存在。
- 真断网（服务端 `socket.destroy`）后：
  - 标题页 `ok=true`、菜单 `#menu-new` 可见、主视觉 `complete=true 1440×810`；`consoleErrors=5`、`failedRequests=5`（均为非关键资源，见 P2-1）。
  - 后山秘境 / 云游：`ok=true`、`ready=true`、`canvas=true`、console 0 / failed 0。
  - 场景页：`ok=true`、`ready=true`、console 8 / failed 8（非关键图片与子页预取，见 P2-1）。
- `test-sw-nav`：10 PASS / 0 FAIL（首访/刷新点击启航、缓存非 redirected、离线直进标题/场景/无后缀/后山/云游/剑狱）。
- 冷启动离线新页：标题「灵墟 · 仙途」、菜单可见、主视觉 1440×810、controller=true、consoleErrors=1。

### 3.3 键盘全可达

| 阶段 | 可见交互 | 可聚焦（非 disabled） | Tab 覆盖 | 焦点样式可见 | 键盘操作 |
|---|---|---|---|---|---|
| 标题页 | 20 | 19（`menu-continue` disabled） | 19/19 | 19/19 | Enter 打开设置 / Esc 关闭；Enter 进新开一世 |
| 序章 | — | — | 跳过按钮 Tab 可达 | — | Enter 跳过 |
| 身份层 | 4 | 3（`first-run-go` 选性别后启用） | 3/3 | 3/3 | 选性别/输入名字/启航全通 |
| 首卡 | 4 | 4 | 4/4 | 4/4 | 选项 Enter 落定 |

补充：`:focus-visible` 样式覆盖标题主/副菜单、合规入口、设置面板、身份层、首卡选项；标题页 `legal-age-badge` 焦点过渡 0.2s，等待 280ms 后采样确认样式变化。

### 3.4 390 无横向滚动

- 390×844 共 15 个页面状态（title、scenes-initial、scenes-identity、scenes-firstcard、shijing、yujian、backhill、dungeon、panorama、abyss、secret-realm、petal2d、walk、model、viewer）全部 `scrollWidth == innerWidth == 390`，溢出元素 0。
- 标题面板（设置 / 命簿 / 合规）打开后同样 0 溢出。

### 3.5 触控 ≥44px（未通过）

| 页面/面板 | 数量 | 具体元素（390×844 实测） | 归属 |
|---|---|---|---|
| 标题页（基础） | 7 | 适龄提示 59×40、健康游戏忠告 59.3×40、用户协议 39.5×40、隐私政策 39.5×40、第三方授权 49.4×40、健康忠告「查看」36.6×40、「×」36×36 | W7-A3 / W7-B7 / K-20R |
| 标题设置面板（新增） | 5 | 适龄 12+ 70.3×40、健康忠告 69.7×40、用户协议 69.7×40、隐私政策 69.7×40、第三方授权 82.1×40 | W7-A3 / W7-B7 |
| 合规面板（新增） | 5 | 5 个 tab 均高 40（前 4 个 75.8×40，第三方授权 89.2×40） | K-20R / W7-B7 |
| scenes 初始（新手引导） | 2 | `hg-x` 28×28、`hg-ok` 68×36 | F-05 / A-16 / W7-B7 |
| scenes 身份层 | 1 | `fr-name` 输入框 190×40 | K-04 / W7-A2 / W7-B7 |
| petal2d（风回原） | 3 | `btn-start` 49.8×14、`btn-calm` 47.7×14、`btn-journal-start` 21.1×13.4（1280×720 舞台按 0.3047 缩放） | W7-B7 / petal2d 维护 |
| walk.html（开发页） | 2 | 高清版 36.3×13、打开静态全景版 84×17 | walk 维护（P2） |

主菜单/主按钮/首卡选项均 ≥44px（`menu-new` 高 66、副菜单高 44、首卡选项高 50–72）。

---

## 4. 问题分级与归属卡

### P0（0 项）

无。未发现白屏、未捕获 JS 异常、横向滚动、键盘不可达或离线首屏不可用。

### P1（4 项）

| ID | 问题 | 实测 | 归属卡 | 建议 |
|---|---|---|---|---|
| G4-P1-1 | Edge / Safari 真机冒烟未完成（环境缺口） | Linux 无 Edge/Safari；WebKit 缺 6 个系统库无法启动 | G4 / lead（环境） | Windows/macOS 真机或 CI 补 Edge/Safari 各 1 次；不得用 Chromium 冒充 |
| G4-P1-2 | 标题页与面板 17 个触控目标 <44px | 底部合规 7 + 设置面板 5 + 合规 tab 5，多为高 40px | W7-A3（标题页）/ W7-B7（390 移动端）/ K-20R（合规横幅） | 底部合规/健康忠告/面板按钮最小高度提到 44px，关闭按钮 ≥44×44 |
| G4-P1-3 | 首局引导与身份层 3 个触控目标 <44px | `hg-x` 28×28、`hg-ok` 68×36、`fr-name` 190×40 | F-05 / A-16（首小时引导）+ K-04 / W7-A2（首局身份层）+ W7-B7 | 引导关闭/确认与输入框统一 44px 高 |
| G4-P1-4 | petal2d 风回原 390 下 3 个 HUD 按钮仅 13–14px 高 | 1280×720 逻辑舞台整体缩放 0.3047；btn-start 49.8×14、btn-calm 47.7×14、btn-journal-start 21.1×13.4 | W7-B7（移动端 390 适配）/ petal2d 维护 | 移动端按实际视口重排 HUD 或扩大热区到 ≥44px |

### P2（3 项）

| ID | 问题 | 实测 | 归属卡 | 建议 |
|---|---|---|---|---|
| G4-P2-1 | 离线首屏非关键资源未预缓存，console error 5（title）/ 8（scenes） | title 失败：`intro-a-poster.jpg`、`gate-lite-CvrmtZB1.webp`、`theme-title-01.ogg`、`keyart-v3-c-1600.webp`、`forest-v3-1440.jpg`；scenes 失败：`/shijing.html` `/abyss.html` `/dungeon.html` `/petal2d.html`、`aheng-jing.png`、`hero_face.png`、`gate-v3-1440.jpg`、`gate.jpg` | K-19S / A-18F（SW 预缓存清单）+ W7-A3（三帧）+ W7-C1/C2（音频）+ W7-B2/B3（图片） | 把三帧关键图/主题曲/高频人物图加入 SW 预缓存，或离线时静默跳过；离线首屏本身已可用 |
| G4-P2-2 | 冒烟/离线存在既有 404 `/assets/video/intro-a-poster.jpg` | Chrome/Firefox 冒烟 httpErrors=1；离线 title 也失败 | W7-A1 / W7-A2 或资源包（待 lead 定） | 确认该海报是否应入库/预缓存或移除引用 |
| G4-P2-3 | walk.html 开发页 2 个链接触控 <44px | 高清版 36.3×13、打开静态全景版 84×17 | walk 维护（非主流程） | 如保留为对外入口再补；否则保持开发页定位 |

---

## 5. 与 G3 的分工/重叠说明

- DISPATCH：G3 = 性能（首屏 ≤3s、云游首帧 ≤2.5s、事件卡切换 ≤100ms、FPS ≥45、内存 ≤600MB、web 包体 ≤30MB，记录 1440/1920/390）；G4 = 兼容/离线/触屏（四浏览器冒烟、离线 SW 首屏、键盘全可达、390 无横向滚动、触控 ≥44px）。
- 重叠仅在「390 视口」和「真实浏览器运行」：本卡**未**测 FPS/内存/包体/首屏耗时门槛，**未**跑 `release-check`、`publish.sh`、全量回归/发布演练（这些归 G3/F7）。
- 本卡为做离线 SW 与浏览器验收，在本地执行了一次 `npm run build:all` 取得 `dist/`（未提交、未推送、未改源码）；未触碰 G3 的指标报告或发布演练产物。

---

## 6. 改动文件与位置

| 文件/目录 | 说明 |
|---|---|
| `deliver/W7-G4/audit_g4.py` | 新增：G4 验收脚本（Python3 + Playwright；Chrome/Firefox 冒烟、390 横向滚动/触控、键盘全可达） |
| `deliver/W7-G4/results.json` | 新增：20 项检查（17 PASS / 3 FAIL）+ 7 项问题分级 + 离线汇总 |
| `deliver/W7-G4/manifest.json` / `README.txt` / `SHA256SUMS.txt` | 新增：交付索引、复跑说明、校验和 |
| `docs/review/w7/G4/g4-audit.json` | 新增：原始审计结果（含 390 每页、键盘 Tab 序列、浏览器日志） |
| `docs/review/w7/G4/offline-first-screen.json` | 新增：冷启动离线首屏实测 |
| `docs/review/w7/G4/gates/` | 新增：`offline-check-k14.json`、`sw-nav.log/json`、`g4-audit.log`、`build-all.log`、`node-check.log` |
| `docs/review/w7/G4/screenshots/` | 新增：27 张实测截图（Chrome/Firefox 冒烟、390 逐页/面板、键盘、离线冷启动） |
| `docs/handoff/REPORT_W7-G4.md` | 本报告 |

**未触碰**：`src/**`、`index.html`、`scenes.html`、`sw.js`、`vite.config.js`、`package.json`、既有 W7 交付/报告/证据、`main` / `lingxu/integration`。`dist/` 与 `node_modules/` 未提交。

---

## 7. 已知限制 / 待 lead 定

1. **Edge / Safari 未测**：Linux 环境无法安装/运行；建议 lead 在 Windows/macOS 真机或 CI 补 2 次冒烟（Chrome/Firefox 已覆盖 Chromium/Gecko 引擎）。
2. **WebKit 仅近似 Safari**：即使补装系统库，Linux WebKit 也不等同 macOS/iOS Safari（字体、媒体、安全区域、触控事件差异）。
3. **无头环境**：Chrome/Firefox 为 headless；未覆盖真机 GPU/移动端软键盘/安全区域 `env(safe-area-inset-*)`。
4. **触控阈值**：按 390×844 CSS 像素、元素 bounding box 宽/高均 ≥44px 判定；内联小字链接/开发页单列，避免与主流程按钮混淆。
5. **既有未决口径未动**：字数 322,508 vs 346,716、事件 687/717/741、280 世 11/12 缺 `out`、88+247 条 BLOCKED、版本 `package.json` 实测 0.4.0 vs 1.0.0-rc.1——均未在本卡裁定或改动，留待 lead。
6. **离线缓存清单**：是否把三帧主视觉/主题曲/人物图纳入 SW 预缓存（影响离线包体）需 lead 定。

---

## 8. 是否影响既有门禁

- 本卡无源码改动，不影响任何既有门禁/测试；未运行 `release-check` / `metrics:gate` / 全量回归（按分工归 G2/G3）。
- 新增脚本 `audit_g4.py` 为 Python，不影响 Node 门禁；`node --check sw.js` 与两个既有 SW 脚本语法通过。

---

## 9. 交付与推送状态

- 交付：`deliver/W7-G4/`（脚本、结果、manifest、README、SHA256SUMS）+ 证据 `docs/review/w7/G4/` + 本报告。
- 推送：`git push origin deliver/W7-G4:deliver/W7-G4` **exit 0**（token 仅经临时 `GIT_ASKPASS`，先清 `credential.helper`，未写入任何文件/报告/日志）。
- `git ls-remote` 实测：`refs/heads/deliver/W7-G4` = `069df7553a745f6458e0c562d44f284ba5c0270d`（首推提交；本回执更新为追加提交，最终远端 hash 以 `git ls-remote` 为准）；`refs/heads/lingxu/integration` = `b00c2f2ad20a457cfb8b04ab4b866f9c2c46b845`（未动）；`refs/heads/main` = `60b7e3abd7e160971e56ede01dc412d49b8c5a16`（未动）。
- 未 push `integration` / `main`，未 force；无 403，未走 bundle。
