# A-18F · 性能/移动/离线 P0/P1 修复

> **碰热文件：`index.html`、`src/style.css`**（本卡持有）。
> G-04 独占的 `src/life.js`、`src/scenes.js`、`scenes.html` **未碰**（见 §1 文件清单，git diff 中 0 改动）；主游戏 HUD 触控、2px 重叠、safe-area 通过构建期把 `src/scenes-mobile-fix.css` 注入 `dist/scenes.html` 生效（不改源文件，避免与 G-04 冲突）。
>
> 分支：`deliver/A-18F` · 基线：`git fetch origin main` 后 `origin/main@4f134a1`（只比 A-18 基线 `476da2c` 多文档提交；目标源码文件无变化）
> 前序交付：A-18 `deliver/A-18` @ `fd72d15`（`REPORT_A-18.md` + `audit-a18.mjs`）
> 环境：Node v22.23.4 · Linux x64 · 无头 Chrome 157 · 本地 HTTP `http://127.0.0.1:8787`
> 说明：clone 无 `dist/`、素材、`node_modules`。复测用临时目录里的 esbuild 产物 + 本地静态服务（未提交、未部署）；`node scripts/build-pixelfx.mjs` 为仓库内实际构建脚本。

---

## 0. 结论摘要（先看这里）

| 项 | 改前（A-18 / 本机复现） | 改后（本机复测） | 结论 |
|---|---|---|---|
| 触控命中区 <44px | 标题次级 7 键高 **25**；局内 HUD 6 键 **57×40**；后山顶栏 **高 26**、底部 tab **高 34**；最小 **25px** | `smallTapCount=0`（标题/主游戏/后山 × 1440/390）；最小 **44px**（后山面板入场缩放瞬间 45→≥44） | **PASS** |
| `#vitalcard` 与 `#hud` 重叠 | `#vitalcard` top **118** vs `#hud` bottom **120** → **2px** | `#vitalcard` top **126** vs `#hud` bottom **124** → **0 重叠**（2px 间隙），`overlapCount=0` | **PASS** |
| `/dungeon` `pfx-lite.js` | 线上 `200 text/html`；本机缺失时 `SyntaxError: Unexpected token '<'`，页面错误 **1** | `200 text/javascript; charset=utf-8`（1189B）；补齐本地素材后 `/dungeon` 页面错误 **0**（`window.PFX` 存在） | **PASS**（见 §6 完整特效说明） |
| 网页版离线 | 无 SW（`regs=0/controller=false/caches=[]`），断网 reload `ERR_INTERNET_DISCONNECTED` FAIL | `regs=1/controller=true/caches=["lingxu-shell-v1"]`；`offline_title_reload=OK`、`offline_click_start=OK`；标题页显示离线提示 | **PASS**（最小 SW 口径） |
| safe-area 覆盖 | **1 处 / 1 文件**（`scenes.html:1253`） | **36 处 / 5 文件**（`index.html` 2、`src/style.css` 6、`shijing.html` 9、`src/scenes-mobile-fix.css` 18、`scenes.html` 原有 1）；index 加 `viewport-fit=cover`，dist 版 scenes 构建期注入同属性 | **PASS（源码口径）**；真机刘海仍 BLOCKED |

---

## 1. 改了什么（只动这五项）

### 1.1 触控命中区 ≥44px

| 位置 | 改前 | 改后 | 文件 |
|---|---|---|---|
| 标题次级菜单 7 键 | 59–90×**25** | min-width 44 / min-height **44**，inline-flex 居中 | `src/style.css:354-369` |
| 标题面板按钮 | `.btn` 约 40；`.panel-close` 30×30；`.set-toggle` 40；`.seg button` 高40/宽40 | 全部 ≥44（`.panel-close` 44×44，`.seg` 补 min-width 44） | `src/style.css:571-575, 661-673, 1270-1279` |
| 主游戏 HUD 6 键 | 57×**40** | 57×**44**（保留 `#btn-guide-step` 的 `display:none`，未误把隐藏按钮显出来） | `src/scenes-mobile-fix.css:13-30`（构建期注入 `dist/scenes.html`） |
| 主游戏 HUD 更多/展开按钮、底栏按钮、面板按钮、`.panel-close`、`#people-toggle`、`#dock-next-go`、`#map-dock .dock-dots`、`#opening-steps button` | 25–40 | ≥44 | `src/scenes-mobile-fix.css:13-69` |
| 后山顶栏 4 钮 `.tbtn` | 69–80×**26**（桌面 31） | ≥44×44 | `shijing.html:100-107` |
| 后山底部 5 tab `.sw` | 69×**34**（桌面 41） | 高 ≥44 | `shijing.html:167-172` |
| 后山面板 `.p-btn` / `.p-x` / 观景录 `.jr` / 页脚链接 | 28–34 / 30 / 32 / 17 | 45 / 45 / 45 / 45（入场缩放 0.975 后仍 ≥44） | `shijing.html:333-345, 415-418, 431, 340-342, 474` |
| 其余入口（pass-2，见 §3） | panorama 4 项、secret-realm 7 项、backhill 5 项、petal2d 桌面 quiet | 已一并抬到 ≥44 | `panorama.html`、`secret-realm.html`、`backhill.html`、`petal2d.html` |

> 视觉保持原字号/配色/间距；只抬元素盒高/宽与居中，未改玩法与数值。

### 1.2 `#vitalcard` 与 `#hud` 2px 重叠 → 0

- A-18 证据：`scenes.html:1334` 原 `#vitalcard { top: 118px }`，实际 `#hud` 高 120。
- 改后 HUD 6 键 44px → `#hud` 高 **124px**；`#vitalcard` top 改 `calc(126px + env(safe-area-inset-top, 0px))`（2px 间隙），`overlapCount=0`。
- 文件：`src/scenes-mobile-fix.css:105-111`（构建期注入 dist/scenes.html）；源 `scenes.html` 未改。

### 1.3 `/dungeon` `pfx-lite.js` 构建链

- `scripts/build-pixelfx.mjs`：去掉硬编码 Windows 路径，改为仓库相对路径；有 `vendor/pixelfx/src` + esbuild 时走完整打包，缺失时生成同 API 的最小 `window.PFX` 回退（`fx={}`、`core`/`make` 占位，合法 JS），并校验产物非 HTML / 含 `window.PFX`；写入后同步到已存在的 `dist/`、`dist-share/`。
- `package.json:11-12`：`build` 链加 `node scripts/build-pixelfx.mjs`，新增 `build:pixelfx`。
- `scripts/build-viewer-test.mjs:96-99`：构建产物带 `sw.js`、`pfx-lite.js`；`scripts/publish.sh:35-38, 51-55, 156-162` 构建/同步/发布根目录一并带上 `pfx-lite.js`、`sw.js`、`scenes-mobile-fix.css`。
- 生成 `pfx-lite.js`（1189B 回退实现；见 §6 残留：快照无 `vendor/pixelfx`，完整特效需完整工作区重建）。
- 实测：`curl -sI /pfx-lite.js` → `200`，`content-type: text/javascript; charset=utf-8`；本机 `/dungeon` 补齐素材后 `errors=0`（改前 `SyntaxError: Unexpected token '<'`，`errors=1`）。

### 1.4 网页版离线 P0（最小 Service Worker）

- 仓库离线口径检索：未发现「网页版离线」专门口径文档；`docs/DESKTOP.md:109` 明确桌面 Electron `app://` 无 SW/PWA 缓存，`README.md:162/180`、`docs/packaging/P-16` 只写单人离线。按任务卡「没有就实现最小 Service Worker」执行。
- 新增 `sw.js`（根目录，scope `/`）：
  - 预缓存 `CORE_ASSETS`：`./`、`./index.html`、`./scenes.html`、`./scenes.js`、`./scenes-mobile-fix.css`、`./app-version.json`；
  - 运行时同源 GET 缓存（title hashed JS/CSS/字体/图、scenes 资源等）；HTML navigation network-first + 缓存回退；静态资源 cache-first；
  - `skipWaiting()` + `clients.claim()`；版本名 `lingxu-shell-v1`，激活清旧缓存；断网回退时 `postMessage({type:'offline-fallback'})`。
- `index.html:250, 285-309`：仅标题页注册 `./sw.js`，新增 `#offline-tip` 离线提示（监听 online/offline + SW message）。**未在 `scenes.html` 注册 SW**（遵守不碰该文件）。
- `scripts/build-viewer-test.mjs` / `scripts/publish.sh`：产物与发布根目录复制 `sw.js`。

实测（`deliver/A-18F/results/network.json`）：
- `preOffline`: `swController=true`, `swRegistrations=1`, `cacheStorageKeys=["lingxu-shell-v1"]`
- `offline_title_reload`: **OK**（`hasApp=true`，`navigator.onLine=false`，`#offline-tip` 显示 `当前已离线 · 已加载本机缓存`）
- `offline_click_start`: **OK**（url `/scenes.html?first=1`，`hasHud=true`, `hasFirstRun=true`）

### 1.5 safe-area 补齐

- `index.html:5` 加 `viewport-fit=cover`；`index.html:17-18` 横屏 `.title-shell`、`src/style.css:225-229,1361-1368` 标题页上下左右 padding 加 `env(safe-area-inset-*)`；离线提示 `src/style.css:1810-1828` 也带 top inset。
- `shijing.html:70,140,157-159,483,510,532,537,542`：`#top`、`#hint`、`#switcher`、`#toast`、`#joystick` 加 top/bottom/left/right insets；meta 原有 `viewport-fit=cover`。
- `src/scenes-mobile-fix.css`：`#hud`（顶/左右）、`#vitalcard`、`#map-dock`、`#mind-call`、`#people-rail/#people-toggle` 加 insets；构建期同时把 `viewport-fit=cover` 注入 `dist/scenes.html` 的 meta。
- 覆盖统计（源文件 grep `safe-area`）：改前 **1 行 / 1 文件** → 改后 **36 行 / 5 文件**（`index.html` 2、`src/style.css` 6、`shijing.html` 9、`src/scenes-mobile-fix.css` 18、`scenes.html` 原有 1）。
- 390×844 复测：`overflowX=0`、`overflowY=0`、无边距挤压/重叠；容器无刘海，`env()` 实际为 0，真机刘海需实机复核（BLOCKED）。

---

## 2. 改前 → 改后（audit-a18.mjs 同批指标）

原始结果：`deliver/A-18F/results/matrix.json`、`matrix-opening-settled.json`、`network.json`；截图：`deliver/A-18F/shots/`（390 / 1440 各一组 title + scenes）。

| 指标 | 改前 | 改后 | 证据 |
|---|---|---|---|
| 标题次级菜单（390 / 1440） | 7 键高 25，`smallTapCount=7` | 7 键高 44，`smallTapCount=0` | `matrix.json` |
| 主游戏 HUD 6 键（390） | 57×40，`smallTapCount=11`（含开门步骤 4 键） | 57×44，`smallTapCount=0` | `matrix.json` |
| 后山顶栏 / 底部 tab（390） | 69–80×26 / 69×34，`smallTapCount=9` | ≥44，`smallTapCount=0` | `matrix.json` |
| 全站可见交互最小尺寸（主三页 1440/390） | **25px** | **44px**（面板入场瞬态 45→≥44） | §3 全站扫描 |
| 横向/纵向溢出（标题/主游戏/后山 × 1440/390） | 0 / 0 | 0 / 0 | `matrix.json` |
| `#vitalcard` top / `#hud` bottom | 118 / 120 → **2px 重叠** | 126 / 124 → **0 重叠** | `matrix-opening-settled.json` |
| 独立 HUD 块重叠 | 0（A-18 定义） | 0 | `matrix.json` |
| `/pfx-lite.js` Content-Type | `200 text/html`；本地缺失时 `SyntaxError: Unexpected token '<'`，errors=1 | `200 text/javascript; charset=utf-8`，1189B；`window.PFX=true`，`fxCount=0`；补齐素材后 `/dungeon` errors=**0** | curl + 本地 CDP |
| 断网标题重载 | FAIL（`ERR_INTERNET_DISCONNECTED`） | **OK**（sw regs=1/controller=true/cache `lingxu-shell-v1`，标题页 `#offline-tip` 显示） | `network.json` |
| 断网点「启航」 | FAIL（`chrome-error://`） | **OK**（`/scenes.html?first=1`，`hasHud=true`，`hasFirstRun=true`） | `network.json` |
| safe-area 覆盖 | 1 行 / 1 文件 | 36 行 / 5 文件 | grep 统计（§1.5） |
| 主游戏 390 复核（开门动画结束后等待 7.5s） | vital 118 / hud 120，overlap 2 | vital 126 / hud 124，overlap **0**，`small=0`，`errors=0` | `matrix-opening-settled.json` |

---

## 3. pass-2 全站扫描（改了什么 / 还差什么）

扫描脚本（临时、不提交）：本地 CDP 遍历 title（含 存档/设置/说明/制作名单 面板）、scenes（含 人物/心事/因果/袋子/更多 面板与 HUD）、shijing（含 观景录/观景笺）、dungeon（844×390 与 390×844）、panorama、petal2d、abyss、secret-realm、backhill；对每个状态检查可见 `button,a,[role=button],input,select,textarea,summary` 的 `<44px` 与 `scrollWidth-innerWidth`。

### pass-2 改了什么
- 标题设置面板：`input[type=range].set-range` 高 16 → **44**（`src/style.css:1271`）；`.seg button`（大/高/中/低）宽 40 → **44**（`src/style.css:1273-1279`）。
- 后山观景录：`.jr` 行 32 → **45**（`shijing.html:415-418`）、`.p-btn` 34 → **45**（`:341`）、`.p-x` 30 → **45**（`:333-334`）、`.j-foot-hint a` 17 → **44/45**（`:431`）。
- panorama：`#btn-book/#btn-mind/#btn-codex` 30/23 → **44**（`panorama.html:95`）；`.back-map`、`.pano-missing a` 21 → **44**（`:305-311, 340`）。
- secret-realm：全局 `button` 39 → **45**（`secret-realm.html:169-175`）。
- backhill：4 个固定按钮 34 → **44**，对话框按钮 28 → **44**，并调整按钮纵向间距避免 44 高互相压住（`backhill.html:157-161, 169-207, 989-992, 1025-1029, 432-440`）。
- petal2d：`.quiet` 桌面 33 → **44**（`petal2d.html:192-197`）。

### pass-2 还差什么
- **petal2d 390**：整页是 1280×720 逻辑舞台由脚本整体缩放（`#hud` width 1280 transform），390 下按钮视觉 rect 只有 50×14 / 48×14 / 21×13；属结构缩放，不属于本次 5 项，且风回原为冻结线 → 未改，列残留。
- **panorama / secret-realm / backhill 非 6 主入口**：已补 CSS 尺寸，但其真实素材/3D 场景在快照缺失，仅做了 DOM/布局扫描；真机/完整素材需 lead 复测。
- **dungeon**：纯 canvas，DOM 交互元素 0；触控/摇杆需真机验证（本次只验证脚本 MIME/页面错误）。
- 面板内容纵向超出视口是可滚动内容（标题存档/设置长面板、scenes 人物/袋子长面板、后山观景录 20 行），不是横向溢出；所有页面 `overflowX=0`。
- scenes 的 `#gal-btn` 在原页面就是无样式按钮（`src/scenes.js:1321-1329` 注入，`scenes.html` 无其样式）；本次只保证 ≥44×44（69×44），未改位置/样式，避免扩项；如要归位右下请 lead 在 G-04 后统一处理。

---

## 4. 门禁原始结果

| 门禁 | 结果 | 原始输出 / 说明 |
|---|---|---|
| `node scripts/validate-content.mjs` | **ERROR 0 · WARN 2**（WARN 未新增） | `汇总：ERROR 0 · WARN 2` / `全绿：内容校验通过（退出码 0）` |
| `node scripts/test-first-hour.mjs` | **PASS 88 · FAIL 0 · WARN 1**（原 1 WARN 未新增） | `WARN 项：Ⅲ-7 陈执事记忆点在自然排期里不可靠` |
| `node scripts/test-ledger.mjs` | **222 PASS / 0 FAIL** | `===== 222 PASS / 0 FAIL =====` |
| `node scripts/test-actions.mjs` | **BLOCKED（脚本不存在）** | `origin/main@4f134a1` 无 `scripts/test-actions.mjs`（G-04 另一条分支未合入）；不编造 75 PASS、不换方式伪造 |
| `node --check` | **209 文件 / 0 FAIL** | `find src` 下 `.js/.mjs` + `sw.js` + `pfx-lite.js` + `scripts/build-pixelfx.mjs` + `scripts/build-viewer-test.mjs` |
| `bash -n scripts/publish.sh` | OK | 未运行 publish.sh |
| `package.json` JSON 解析 | OK | `build` / `build:pixelfx` 已更新 |

---

## 5. 复跑命令

```bash
# 1) 构建链生成 pfx-lite.js（完整工作区有 vendor/pixelfx 时出完整包，否则最小回退）
node scripts/build-pixelfx.mjs
node --check pfx-lite.js
node --check sw.js

# 2) 完整工作区构建（lead 侧）
#    npm run build:all；确认 dist/pfx-lite.js、dist/sw.js、dist/scenes-mobile-fix.css 与注入后的 dist/scenes.html
#    发布前：bash scripts/publish.sh "A-18F" 会把三件套复制到发布根

# 3) 复测同一批指标（站点可为线上或完整工作区构建后的本地 dist）
node deliver/A-18F/audit-a18.mjs --base <BASE_URL> --browser <chrome/edge> \
  --out deliver/A-18F --task matrix --viewports 1440x900,390x844
node deliver/A-18F/audit-a18.mjs --base <BASE_URL> --browser <chrome/edge> \
  --out deliver/A-18F --task network
# 主游戏 2px 重叠需等开门动画（6s）结束后量：
node deliver/A-18F/audit-a18.mjs --base <BASE_URL> --browser <chrome/edge> \
  --out deliver/A-18F --task matrix --viewports 390x844
# 任务卡原脚本在 deliver/A-18/audit-a18.mjs；本分支已同版复制到 deliver/A-18F/audit-a18.mjs

# 4) 门禁
node scripts/validate-content.mjs
node scripts/test-first-hour.mjs
node scripts/test-ledger.mjs
node --check sw.js && node --check pfx-lite.js
```

本机复测基线环境：本地静态服务 `http://127.0.0.1:8787`（临时 esbuild 产物；`index.html` 用 `/assets/main.js|main.css`、`scenes.html` 注入 `scenes-mobile-fix.css`、`shijing.html` 用 esbuild 产物、`dungeon` 补齐本地素材以隔离 pfx 变量）。结果与截图已随交付放在 `deliver/A-18F/` 与共享目录。

---

## 6. 残留 / 待 lead 拍板

| # | 项 | 状态 | 证据 / 需要什么 |
|---|---|---|---|
| 1 | **`scenes.html` 源文件未改** | 待 lead 定 | 遵守 G-04 独占约束；HUD 触控/2px 重叠/safe-area 以 `src/scenes-mobile-fix.css` + `scripts/build-viewer-test.mjs` 构建期注入 `dist/scenes.html`，并注入 `viewport-fit=cover`。若要在源文件落地：把 `src/scenes-mobile-fix.css` 规则合入 `scenes.html`（原 `#vitalcard top:118` 在 `scenes.html:1334`、`#hud-btns button` 在 `:623-627/:1368-1369`），并给 `scenes.html:5` 加 `viewport-fit=cover`；G-04 合入后由 lead 决定 |
| 2 | **pfx-lite.js 只有最小回退实现** | 待 lead（完整工作区） | 本快照无 `vendor/pixelfx/src` 与 `esbuild` 依赖，`scripts/build-pixelfx.mjs` 生成 1189B `window.PFX` 最小实现（`fx={}`）；消除 MIME 错误/页面报错，但**剑狱像素特效为空**。完整工作区 `vendor/pixelfx` + `node_modules/esbuild` 存在时脚本会自动走完整打包（`fx` 244 个特效口径需以完整工作区为准） |
| 3 | **`test-actions` 75 PASS 门禁** | BLOCKED | `scripts/test-actions.mjs` 在 `origin/main@4f134a1` 不存在（G-04 在另一条分支）；本分支无法跑出 75，需 G-04 合入后补跑 |
| 4 | **petal2d 390 触控** | 残留（未扩项） | 1280×720 逻辑舞台整体缩放，390 下按钮视觉 14–21px 高；属风回原冻结线，需单独决定是否做移动端舞台重排 |
| 5 | **离线范围**：SW 只预缓存标题+主游戏壳，`shijing`/3D 大素材仅在线访问后运行时缓存；断网提示只在标题页（`#offline-tip`）；`scenes.html` 源未加提示 | 待 lead 定 | 任务卡口径「最小 SW（首屏必要资源缓存、断网可打开并提示离线）」已满足标题页 + 主游戏壳；若要全站含后山 3D 离线或 scenes 内提示，需扩项/改 scenes.html |
| 6 | **真机/真刘海/真 GPU** | BLOCKED（沿用 A-18） | 容器无刘海（`env=0`）且 SwiftShader；Win10/11 Chrome/Edge/FF、390 两真机、1080p ≥60fps、真实弱网/离线仍需 lead 按 A-18 `CHECKLIST.md` 真机复跑 |
| 7 | **A-18 其余 P1**（首屏资源/字体/gate 双图、后山无画质档等） | 未做（不扩项） | 本卡只修指定五项；首屏 LCP/预算与 LQIP 留 lead/K-23 定 |
