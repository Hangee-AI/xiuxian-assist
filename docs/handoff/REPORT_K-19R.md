# REPORT_K-19R · 发布构建实测（灵墟现在能不能 build 出能发的包）

> 2026-12-17 · 分支 `deliver/K-19R` · 基线 `lingxu/integration @ 46e25cf`（LX-INT2 bundle：含 H-03 30 张场景图、J-00 御剑、A-18F SW）
> 环境：Linux 沙箱，Node v22.23.4，npm 10.9.9（registry `https://registry.npmmirror.com`），Chrome 157.0.8103.38 headless（无 GPU，SwiftShader/llvmpipe 软件渲染）
> 口径：**能不修就不修**；本次未改任何构建脚本/源码/依赖/锁文件，只新增报告与证据文件。

## 0. 结论（给 lead / 用户的三行话）

- **不能发。** 清 clone 基线后可 `vite build`，但只产出 `index.html` 一个入口；最大可构 dist 为 **66 文件 / 54.12 MiB**，却缺了全站运行素材（根 `assets/`、`public/assets/{pano,npc,hero,video,fonts,dungeon,mega,abyss,world,voice,...}`、GLB、字体）、3 个构建脚本直接报错、`release-check` 3 项 FAIL、`dungeon.html` 首屏即 console error 空白、`viewer/walk` 抛错、`jindeng/petal3d` 404。
- 发布路径上的硬阻断：① `npm ci` 失败（`package-lock.json` 与 `package.json` 失配，416 条 Missing）；② `npm install` 默认在 Electron 二进制下载超时；③ `build-backhill` 缺 `jindeng.html`、`build-petal3d` 缺 `petal3d.html`、`build-standalone` 缺 `assets/manifest.js`；④ `vendor/pixelfx` 缺失，`pfx-lite.js` 只是空回退实现；⑤ 字体 `NotoSerifSC-subset.woff2` 全站 404。
- ≤400MB 门禁：当前残缺 dist **54.12 MiB** 低于门禁，但这是**缺素材的残缺包**，不能作为可发布包体结论。建议先由 lead 在完整工作区补齐素材/源文件后，用本报告 §8 的干净 clone 流程复跑。

---

## 1. 环境与复现入口

```bash
git clone -b lingxu/integration <LX-INT2 bundle> xiuxian-assist   # HEAD=46e25cf591968c948da576f635b7c8ef053ee491
cd xiuxian-assist && git switch -c deliver/K-19R
npm ci                                   # 见 §2.1（失败）
ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm install --no-audit --no-fund   # 见 §2.1（绕过后成功，仅用于取得 vite/esbuild）
npx vite build                           # 见 §2.2
node scripts/build-*.mjs                 # 见 §2.3
```

探针：`python/node` 本地静态服务（`127.0.0.1:5299` 指向 `dist/`）+ `/opt/google/chrome/chrome --headless=new` + 自写 CDP 客户端；1440×900，禁用缓存，每个页面结束后清 Service Worker 与 CacheStorage，避免上一页 SW 干扰下一页。脚本与原始结果在 `docs/handoff/artifacts/K-19R/tools/` 与同目录 JSON。

## 2. 构建实测

### 2.1 `npm ci`（失败，12.1s）与依赖安装

- `npm ci` 耗时 **12.149s**，**exit 1**，日志见 `artifacts/K-19R/logs/npm-ci.log`：
  - `npm ci can only install packages when your package.json and package-lock.json ... are in sync`
  - **416 条 `Missing: ... from lock file`**，含 `electron@33.0.0`、`electron-builder@25.1.8` 及其全部传递依赖（K-02 把两者加入 `package.json` 时未同步 lock）。
  - 版本也不一致：`package-lock.json` 根包 `version 0.1.0`，`package.json` 为 `0.2.1`。
- 退一步 `npm install --no-audit --no-fund`（耗时 **2m28.961s**，**exit 1**，日志 `npm-install-electron-fail.log`）：依赖本体拉完，但 `node_modules/electron` postinstall `node install.js` 下载 Electron 运行时超时：`RequestError: connect ETIMEDOUT 57.155.223.240:443`，npm 回滚。
- 用 `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm install --no-audit --no-fund`：**13.005s**，**exit 0**，`added 423 packages`，`node_modules` 375 MB（pass-2 复跑 16.664s）。仅用于后续 Web 构建；Electron 真包未验证。
- 安装后 `package-lock.json` 被改写，已 `git checkout -- package-lock.json` 还原，未提交。

### 2.2 `npx vite build`（成功，1.05s）

```text
vite v5.4.21 building for production...
✓ 11 modules transformed.
dist/index.html                15.89 kB │ gzip:  5.50 kB
dist/assets/index-DcE9WfCo.css 40.65 kB │ gzip:  9.03 kB
dist/assets/index-CePyBFxO.js  40.31 kB │ gzip: 14.86 kB
✓ built in 251ms
```

- 耗时 **1.047s**（pass-2 1.038s），**exit 0**。
- 产物 **33 文件 / 27,276,553 字节（26.01 MiB）**：`dist/index.html`、`dist/assets/index-*.{js,css}`，以及 `public/` 整体拷贝进来的 **30 张 H-03 场景图**（`assets/scenes/*-v3.{png,jpg}`，25.92 MiB）。
- **只有 `index.html` 一个页面入口**；`scenes.html`、`shijing.html`、`yujian.html`、`dungeon.html`、`panorama.html`、`petal2d.html` 等都不在 `dist/`，需要各自的 `scripts/build-*.mjs`（见 §2.3）。

### 2.3 子页构建脚本逐个实跑

| 脚本 | 结果 | 耗时/产物 | 关键输出/报错 |
|---|---|---|---|
| `build-pixelfx.mjs` | exit 0 | `pfx-lite.js` 1,189 B | `✓ pfx-lite.js 生成最小回退实现（vendor/pixelfx/src 缺失）`——**不是真实 pixelfx，是空实现** |
| `build-abyss.mjs` | exit 0 | `dist/abyss.html` + `abyss.js` 1.50 MB | OK |
| `build-secret-realm.mjs` | exit 0 | `dist/secret-realm.html` + `secret-realm.js` 1.67 MB | 警告缺 18 个文件（`models/char1-model.glb`、`voice/bgm/bgm-1..4.mp3`、`tower-low.glb` 等）与 15 个 `mega/*` 目录 |
| `build-shijing.mjs` | exit 0 | `dist/shijing.html` + `shijing.js` 3,016 KB | `提示：dist/assets/fonts/NotoSerifSC-subset.woff2 不存在` |
| `build-yujian.mjs` | exit 0 | `dist/yujian.html` + `dist/yujian.js` 657 KB（根 `yujian.js` 1.14 MB） | OK |
| `build-petal2d.mjs` | exit 0 | `dist/petal2d.html` + `petal2d.js` 76 KB | OK |
| `build-viewer-test.mjs` | exit 0 | `viewer/walk/scenes/pano/model` + workers | OK |
| `build-backhill.mjs` | **exit 1** | `backhill.js` 1.53 MB、`backhill.html`、`dungeon.html` 已写出后中止 | `Error: ENOENT ... open 'jindeng.html'`（`build-jindeng.mjs:51` 读取历史 62MB 单文件归档，仓库无此文件） |
| `build-petal3d.mjs` | **exit 1** | `dist/petal3d.js` 1.53 MB 已写出后中止 | `Error: ENOENT ... open 'petal3d.html'`（根入口 HTML 不在仓库） |
| `build-standalone.mjs` | **exit 1** | `dist/灵墟.html`（105,940 B）、`dist/scenes.js`、根 `pano.js`/`scenes.js` 已写出后中止 | `Error [ERR_MODULE_NOT_FOUND] Cannot find module '.../assets/manifest.js'`（根 `assets/` 整个不在仓库） |

- `npm run build`（卡片默认构建链）：**exit 1**，在 `build-backhill` 的 `jindeng.html` ENOENT 处中止（日志 `logs/npm-build.log`）。
- `npm run build:all`：**exit 1**，同样在 `npm run build` 内中止（日志 `logs/npm-build-all.log`）；另外脚本本身还漏了 `build:shijing` / `build:petal2d` / `build:yujian`（`publish.sh` 里才有），所以即便跑通也不会“全量”。
- 把 7 个能成功的脚本都跑完后，得到**最大可构部分 dist：66 文件 / 56,751,391 字节（54.12 MiB）**。

## 3. 体积清单与 ≤400MB 门禁

完整清单：`docs/handoff/artifacts/K-19R/dist-sizes.md`、`dist-sizes.json`、`dist-file-list.txt`、`dist-sha256.txt`。

- 总大小：**56,751,391 字节 = 54.12 MiB**，**66 文件**。
- 纯 `vite build` 阶段：33 文件 / 27,276,553 字节（26.01 MiB）。
- 图片：**30 个 / 27,174,551 字节（25.92 MiB）**，全部是 `assets/scenes/*-v3.{png,jpg}`；静态扫描 **dist HTML/JS/CSS 对 `*-v3` 的引用数 = 0**（H-03 图尚未接线，纯死重，占 47.9%）。
- gzip：全量 **34,408,760 字节（32.81 MiB）**（图片压不动）；文本（html/js/css/json，36 文件）**7,264,340 字节（6.93 MiB）**。

最大单文件 Top 10：

| 字节 | MiB | 路径 |
|---:|---:|---|
| 4,439,732 | 4.23 | `scenes.js` |
| 3,973,654 | 3.79 | `pano.js` |
| 3,088,249 | 2.95 | `shijing.js` |
| 2,989,609 | 2.85 | `walk.js` |
| 2,942,671 | 2.81 | `viewer.js` |
| 2,166,315 | 2.07 | `assets/scenes/keyart-v3-a.png` |
| 2,155,462 | 2.06 | `assets/scenes/keyart-v3-b.png` |
| 2,120,519 | 2.02 | `assets/scenes/keyart-v3-c.png` |
| 1,750,867 | 1.67 | `secret-realm.js` |
| 1,579,694 | 1.51 | `petal3d.js` |

按扩展名：`.js` 20 文件 26.16 MiB；`.png` 15 文件 21.38 MiB；`.jpg` 15 文件 4.54 MiB；`.html` 14 文件 2.00 MiB；`.css` 2 文件 0.04 MiB。

**≤400MB 门禁结论**：当前可构出的残缺 dist 为 54.12 MiB，数值上远低于 400MB；但缺了绝大部分运行素材（§5），**不能据此判定完整包达标**，也不影响“不能发”的结论。

## 4. 页面探针（首屏 / console / 404）

结果文件：`artifacts/K-19R/page-probe-results.json`（pass-1）。Chrome 157 headless，1440×900，无 GPU。
说明：`FCP` 取 `performance.getEntriesByType('paint')` 的 `first-contentful-paint`（ms）；`load` 取 navigation timing 的 `loadEventEnd`（ms）；WebGL 页（shijing/yujian/abyss/secret-realm/panorama）在软件渲染下偏慢，**不代表真机性能**。console 列 = console.error / uncaught exception 计数。

| 页面 | HTTP | FCP(ms) | DCL(ms) | load(ms) | console/uncaught | 4xx 数 | 破图 |
|---|---:|---:|---:|---:|---:|---:|---:|
| `index.html` | 200 | 180 | 59 | 63 | 0/0 | 4 | 2 |
| `灵墟.html` | 200 | 152 | 28 | 57 | 0/0 | 4 | 2 |
| `scenes.html` | 200 | 80 | 155 | 175 | 0/0 | 19 | 1 |
| `shijing.html` | 200 | 108 | 4958 | 4958 | 0/0 | 1 | 0 |
| `yujian.html` | 200 | 56 | 10336 | 10336 | 0/0 | 1 | 1 |
| `dungeon.html` | 200 | — | 115 | 115 | **1**/0 | 2 | 0 |
| `panorama.html` | 200 | 1324 | 1066 | 1320 | 0/0 | 3 | 0 |
| `petal2d.html` | 200 | 196 | 77 | 177 | 0/0 | 1 | 0 |
| `abyss.html` | 200 | 3848 | 257 | 3767 | 0/0 | 11 | 0 |
| `backhill.html` | 200 | 68 | 99 | 135 | 0/0 | 11 | 0 |
| `secret-realm.html` | 200 | 9940 | 6506 | 9894 | 0/0 | 30 | 0 |
| `viewer.html` | 200 | 76 | 3478 | 3478 | **1**/0 | 1 | 0 |
| `walk.html` | 200 | 72 | 163 | 163 | **1**/0 | 1 | 0 |
| `model.html` | 200 | 28 | 64 | 64 | 0/0 | 2 | 0 |
| `jindeng.html` | **404** | 40 | 13 | 14 | 0/0 | 1 | 0 |
| `petal3d.html` | **404** | 20 | 8 | 8 | 0/0 | 1 | 0 |

逐页要点与 404 证据：

- **`index.html` / `灵墟.html`**：无 JS console error，标题页菜单可渲染；但 4 个 404：`/assets/scenes/gate-v2.jpg`、`/assets/scenes/gate-lite.webp`、`/assets/video/intro-a-poster.jpg`、`/assets/fonts/NotoSerifSC-subset.woff2`（两张标题背景图均破图）。`index.html` 中 video 源 `assets/video/intro-a.mp4` / `intro-b.mp4` 同样不存在。
- **`scenes.html`**：无 console error；**19 个 404**：`/assets/scenes/gate.jpg?v=14`、`/assets/hero/hero_face.png`、`/assets/npc/{a_01,b_01,c_01,e_01,zongzhu,sword_keeper,elder_danfeng,...}.png`（人物立绘与场景图全缺）。
- **`shijing.html`**：唯一 404 为字体；页面有完整标题/UI，load ≈ 5.0s（软件 WebGL 环境）。
- **`yujian.html`**：唯一 404 为 `/assets/pano/realm.jpg`（落地 CG 缺图，有水墨占位退路）；load ≈ 10.3s（软件 WebGL；页面 `__yujian.state.loadMs=1893`，见 J-00E 报告）。
- **`dungeon.html`**：**console error 1 条且首屏空白**：`Error: 无法加载剑狱素材清单 at loadXianxia (dungeon.html:211)`；404：`/assets/dungeon/xianxia/manifest.json` 与 `/public/assets/dungeon/xianxia/manifest.json`。
- **`panorama.html`**：3 个 404：`/assets/pano/gate-sphere.jpg?v=13`、`/assets/pano/gate.jpg?v=13`、`/assets/video/intro-a-poster.jpg`；其余 UI 可渲染。
- **`petal2d.html`**：唯一 404 字体；无 console error。
- **`abyss.html`**：11 个 404：`/assets/hero.glb` 与 `/assets/abyss/{shade,sword,spider,boss,banner,pillar-a,gate,stele,lantern}.glb` + 字体；UI 可渲染，3D 素材缺失。
- **`backhill.html`**：11 个 404：`/assets/mega/manifest.json`、`/assets/models/heromask-lite.glb`、`/assets/tower.glb`、`/assets/{abyss/shade,abyss/boss,abyss/spider,beast-bone,hero-v1,hero.prev,hero-char1}.glb` + 字体。
- **`secret-realm.html`**：**30 个 404**：`char1-model.glb`、`tower-low.glb`、`gate-ruin/stele/pillar-*/wall/banner/statue-hand.glb`、`mega/*` 的 `scene.gltf` 与贴图 `Textures/*.png` 等；load ≈ 9.9s。
- **`viewer.html`**：console error `Error: Stream ended unexpectedly`（`splat-worker.js`），404 `/assets/world/3FO4K4RLFN2C/3FO4K4RLFN2C.ply`，页面显示「失败：Stream ended unexpectedly」。
- **`walk.html`**：console error `TypeError: The compressed data was not valid: incorrect header check.`，404 `/assets/world/3FO4K4RLFN2C/3FO4K4RLFN2C.spz`，页面显示加载失败。
- **`model.html`**：404 `/assets/tower.glb` + `/favicon.ico`，正文「加载失败：tower.glb」。
- **`jindeng.html` / `petal3d.html`**：dist 中不存在，直接 404。

## 5. PWA / 离线（`sw.js`）

结果：`artifacts/K-19R/sw-offline-results.json`（真断网：在线访问后杀掉静态服务进程，再 reload/navigate）。

- 注册成功：`serviceWorker` supported=true，scope `http://127.0.0.1:5299/`，`active: "activated"`，`ready: "activated"`，controller=true。缓存名 `lingxu-shell-v1`。
- **首次访问后缓存清单（5 项）**：`/`、`/index.html`、`/scenes.html`、`/scenes.js`、`/scenes-mobile-fix.css`。
  - SW `CORE_ASSETS` 里的 `./app-version.json` **没被缓存**——`dist/` 里没有 `app-version.json`（该文件只在仓库根），安装期 fetch 404。
- **在线再刷新一次后（受控）缓存清单（7 项）**：上述 5 项 + `/assets/index-CePyBFxO.js` + `/assets/index-DcE9WfCo.css`（运行时缓存补齐 hashed JS/CSS）。
- **断网重载 `index.html`**：
  - 冷启动（只访问过一次在线就断网）：HTML 由 SW 返回，但 `/assets/index-CePyBFxO.js`、`/assets/index-DcE9WfCo.css` 未缓存 → `net::ERR_FAILED`，**主游戏 JS/CSS 跑不起来**。
  - 暖缓存（在线刷新过一次再断网）：index HTML + JS + CSS 均可离线加载；仍有 4 个资源 `net::ERR_FAILED`：`intro-a-poster.jpg`、`gate-v2.jpg`、`gate-lite.webp`、`NotoSerifSC-subset.woff2`（在线时就 404，非 SW 问题）。
- **断网打开 `scenes.html`**：可离线打开（已预缓存），但 23 个资源 `net::ERR_FAILED`（`hero_face.png`、19 张 npc/scene 图、以及 `/shijing.html`、`/abyss.html`、`/dungeon.html`、`/petal2d.html` 等预取/链接失败）。
- **断网打开 `shijing.html` / `yujian.html`**：未预缓存，`navigationFallback` 兜底返回缓存的 `index.html`（标题变成「灵墟 · 仙途」）——**离线进不了后山/云游**。
- 结论：SW 基本壳可用，但**离线只覆盖标题页 + scenes 壳，且首访后立刻断网缺主 JS/CSS**；未覆盖 shijing/yujian/dungeon 等；字体/图片本来就缺。

## 6. 结论：能发 / 不能发 + 缺什么

**结论：不能发（当前基线无法构建出可发布的包）。** 逐条：

| # | 缺什么 / 问题 | 级别 | 证据 |
|---|---|---|---|
| 1 | **缺素材（主体）**：仓库无根 `assets/`（`manifest.js`、`gate-v2.jpg`、`gate-lite.webp`、`video/intro-a.mp4`、`video/intro-b.mp4`、`intro-a-poster.jpg`、`hero.glb` 等）；`public/assets/` 只有 `scenes/` 30 张 H-03 v3 图，缺 `npc/ hero/ pano/ video/ fonts/ beasts/ cg/ voice/ music/ dungeon/ mega/ abyss/ world/ anim/ models/` | P0 | §4 各页 404 共 4~30 个/页；静态扫描 dist 引用 47 个 `assets/*`，仅 2 个（index hash js/css）存在；`build-standalone` ENOENT `assets/manifest.js`；`build-secret-realm` 18 文件缺失警告 |
| 2 | **缺构建源文件/依赖**：`jindeng.html`（烬灯 62MB 归档）、`petal3d.html`、`vendor/pixelfx/src`、根 `assets/manifest.js`；`package-lock.json` 缺 `electron`/`electron-builder` 等 416 项 | P0 | §2.1 / §2.3 退出码与报错原文 |
| 3 | **缺 dist 子页**：`vite build` 只出 `index.html`；最大可构 dist 仍无 `jindeng.html`、`petal3d.html`；`dist/灵墟.html` 由失败的 `build-standalone` 半途写出（随后因缺 `assets/manifest.js` exit 1，未做资源清单校验） | P0 | §2.2 / §2.3 / §4 表末尾两行 404 |
| 4 | **构建脚本/配置报错**：`npm ci` 12.1s 失败；`npm install` 2m29s 因 Electron 下载超时失败（`ELECTRON_SKIP_BINARY_DOWNLOAD=1` 才 13s 成功）；`npm run build` / `build:all` exit 1；`build:all` 漏 `build:shijing`/`build:petal2d`/`build:yujian`；`publish.sh` 无条件 `cp public/assets/scenes/gate-lite.webp`（不存在，`set -e` 会中止）且假定 `dist-share/` 已存在 | P0 | `logs/npm-ci.log`、`logs/npm-install-electron-fail.log`、`logs/npm-build.log`、`scripts/publish.sh:94` |
| 5 | **资源路径/接线问题**：`index.html` 引用非 hash 的 `assets/scenes/gate-v2.jpg`、`assets/scenes/gate-lite.webp`、`./assets/video/intro-a-poster.jpg`，而 `release-check` 期望 `assets/gate-lite-<hash>.webp`；H-03 的 30 张 `*-v3` 图（25.92 MiB）在 dist 代码中 **0 引用**（未接线却整包进 dist）；`dungeon.html` 同时试 `/assets/dungeon/xianxia/manifest.json` 与 `/public/assets/...` 均缺 | P0/P1 | §4；`release-check.log`；静态扫描 |
| 6 | **字体缺**：`assets/fonts/NotoSerifSC-subset.woff2` 缺失（仓库/ dist 无任何 `.woff2`） | P1 | index/scenes/shijing/petal2d/abyss/backhill/secret-realm 均 404；`build-shijing` 提示 |
| 7 | **发布门禁 `release-check` 3 项 FAIL**：`dist 首页引用轻量动态背景 · 未找到`；`发布目录 gate-lite 与 public 同步 · 0 / 0`；`构建含 丹成字卡 · FAIL`（`playPillReveal` 在 `src/scenes.js:10232` 有定义但无调用，构建后 `dist/scenes.js` 出现次数 0） | P0 | `artifacts/K-19R/release-check.log`（exit 1，3 项失败） |
| 8 | **剑狱功能阻断**：`dungeon.html` 首屏 console error 并空白；`vendor/pixelfx` 缺失 → `pfx-lite.js` 是最小空回退（`fx:{}`，特效 no-op） | P0 | §4 dungeon；`logs/build-pixelfx.log` |
| 9 | **其他页功能阻断**：`viewer.html`/`walk.html` 缺 `assets/world/*.ply|spz` 抛错；`model.html` 缺 `tower.glb`；`secret-realm/abyss/backhill` 缺 GLB/GLTF 贴图 | P1 | §4 |
| 10 | **离线不完整**：首访即断网缺主 JS/CSS；shijing/yujian 离线回退 index；`app-version.json` 未进 dist 故未缓存 | P1 | §5 |

## 7. 修了什么 / 没修什么

- **未修改任何构建脚本、依赖清单、锁文件或源码**（`git diff 46e25cf` 只有本报告/J-00E 报告与 `docs/handoff/artifacts/K-19R/**`）。
- 未做“脚本级修复”的原因：本轮阻断点属于**源素材/源文件缺失**（根 `assets/`、`jindeng.html`、`petal3d.html`、`vendor/pixelfx`）和**锁文件失配**，不是能在不删功能前提下由构建脚本补出的；`build-backhill` 若跳过 `buildJindeng` 会让烬灯缺页，`build-standalone` 若跳过 `assets/manifest.js` 会失去资源校验，均属“删功能/掩盖问题”，不做。
- 供 lead 拍板的最小修复清单（**待 lead 定**）：
  1. 在完整工作区恢复根 `assets/`、`public/assets/*`（npc/hero/pano/video/fonts/dungeon/mega/abyss/world/voice/music/models）、`jindeng.html`、`petal3d.html`、`vendor/pixelfx/`；
  2. `npm install --package-lock-only` 同步 lock（或删除并重生成），确认 `npm ci` 通过；CI/发布机设置 `ELECTRON_SKIP_BINARY_DOWNLOAD=1` 或配 Electron 镜像；
  3. 把 H-03 `*-v3` 图接入页面引用（或从 dist 移除，减少 25.9 MiB 死重）；
  4. 修正 `build:all` 漏掉的 `build:shijing` / `build:petal2d` / `build:yujian`；`publish.sh` 对缺失 `gate-lite.webp` 与 `dist-share/` 做兜底/前置创建；
  5. 决定 `playPillReveal` 是补调用还是从 `release-check` 检查项移除；
  6. SW 预缓存补 hashed JS/CSS（或首次安装后自动预热）并把 shijing/yujian 纳入缓存策略。

## 8. Pass-2（干净 clone 复跑）

- 复跑源：同一 LX-INT2 bundle 克隆到 `/tmp/k19r/pass2/xiuxian-assist`（HEAD `46e25cf`），无残留；同样 `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm install` **16.664s** → `npx vite build` **1.038s** → 7 个成功脚本 + 3 个失败脚本。
- 结果与 pass-1 一致：**66 文件 / 55M**，文件列表与 pass-1 逐行相同（`FILE_LIST_IDENTICAL`）；3 个脚本同样 exit 1（jindeng/petal3d/manifest.js）。
- 用该新 dist 复跑首屏 + 3 个关键页面（`page-probe-pass2.json`）：

| 页面 | HTTP | FCP(ms) | DCL(ms) | load(ms) | console/uncaught | 4xx 数 | 破图 |
|---|---:|---:|---:|---:|---:|---:|---:|
| `index.html` | 200 | 168 | 59 | 68 | 0/0 | 4 | 2 |
| `scenes.html` | 200 | 100 | 176 | 196 | 0/0 | 19 | 1 |
| `shijing.html` | 200 | 92 | 5138 | 5138 | 0/0 | 1 | 0 |
| `yujian.html` | 200 | — | 13595 | 13595 | 0/0 | 1 | 1 |

- 与 pass-1 同页对比差异在正常波动/软件渲染抖动内（index 180→168ms、scenes 80→100ms、shijing 108/4958→92/5138ms、yujian 56/10336→—/13595ms），404 与 console 结果逐项一致，确认不是沙箱残留。

## 9. 产物清单

- 本报告：`docs/handoff/REPORT_K-19R.md`
- J-00E 复验：`docs/handoff/REPORT_J-00E.md`（见同分支）
- 证据目录：`docs/handoff/artifacts/K-19R/`
  - `dist-sizes.md` / `dist-sizes.json` / `dist-file-list.txt` / `dist-sha256.txt`（66 文件体积+sha256，**不含 dist 二进制**）
  - `page-probe-results.json`（16 页）、`page-probe-pass2.json`（4 页）
  - `sw-offline-results.json`
  - `j00e-yujian-probe.json`、`j00e-yujian.png`
  - `release-check.log`
  - `logs/*.log`（npm ci / npm install / vite build / build-* / build:all 原始日志）
  - `tools/*`（静态服务、CDP 页面探针、SW 离线探针、yujian 验收探针）
- 交付目录：`/trae/shared/agv2_667baf32a7fa01710c4b0d46f505e2dca1b587be/K-19R/`（bundle + 报告 + 体积清单 + 探针结果 + SHA256SUMS；**未上传 dist 全量**）。

## 10. 推送状态与未做 / 限制

- **推送状态**：`git push HEAD:refs/heads/deliver/K-19R` → **403**（`remote: Permission to Hangee-AI/xiuxian-assist.git denied to Hangee-AI`，exit 128）；按任务约定**立即停手、未重试**。交付走 `/trae/shared/agv2_667baf32a7fa01710c4b0d46f505e2dca1b587be/K-19R/`（`K-19R.bundle` + 报告 + 清单 + 探针 + SHA256SUMS）。
- 未跑 `scripts/publish.sh`、未部署、未推 `main`/`assist`、未提交 `node_modules/` 与 `dist/`。
- Electron 真打包未做（依赖装不上，`ELECTRON_SKIP_BINARY_DOWNLOAD=1` 下无二进制）。
- 真机 GPU 性能/首屏未测：无 GPU 沙箱只能给软件渲染数据（WebGL 页 load 4–14s，不代表中端机）。
- 未在 Windows/macOS 上复测（路径差异、`publish.sh` 为 Git Bash 环境）。
