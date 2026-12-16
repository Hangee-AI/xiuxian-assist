# 灵墟 · 桌面版（Electron）构建与验收

> 维护：K-02（桌面打包）· 2026-12-15 · 第一版待 lead 反馈
> 目标：Windows 10/11 x64，离线可玩，存档只留本机；不改动 `src/`、`index.html`、`scenes.html`、`vite.config.js`。

## 1. 它是什么

网页版是静态站点（`vite build` + `scripts/build-*.mjs` 产出 `dist/`，Cloudflare Pages 托管）。桌面版用一个很薄的 Electron 壳把 **同一份 `dist/`** 装进本地应用：

- 不重写任何游戏逻辑，网页版怎么跑，桌面版就怎么跑；
- 断网可玩（所有资源在包内，无 CDN、无远程请求）；
- 存档落在本机 `userData`，不走浏览器域名存储。

## 2. 目录与职责

| 路径 | 作用 |
|---|---|
| `desktop/main.cjs` | 主进程：建窗、`app://` 协议、单实例、菜单、外链、权限、退出刷盘 |
| `desktop/preload.cjs` | 预加载：只暴露 `window.lingxuDesktop`（版本信息 / 存档目录 / 打开存档文件夹） |
| `scripts/build-desktop.mjs` | 打包脚本：检查 `dist/` → 调 electron-builder → 产物到 `release/` |
| `package.json` | 新增 `main`、`desktop:dev`、`desktop:build`、`desktop:build:portable`、`electron`/`electron-builder` 锁定版本 |

## 3. 前置：先有 dist

桌面版**不负责构建游戏**。`dist/` 必须在完整工作区（有素材、有 `node_modules`）里构建：

```bash
# 装依赖（CI/Web 构建机不需要 Electron 运行时二进制，必须带跳过开关，否则会下载超时）
ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci

npm run build          # vite：dist/index.html + 首页资源
npm run build:viewer   # esbuild：dist/scenes.html、panorama.html、pano.js、scenes.js 等
# 需要后山/剑狱等子页时按发布流程继续 build:shijing / build:petal2d / build-yujian 等
# 或直接 npm run build:all（含 vite/pixelfx/abyss/backhill/secret-realm/shijing/petal/petal2d/yujian/viewer）
```

> **lockfile 与 Electron 二进制**：`package-lock.json` 以 `package.json` 为准同步（含 `electron@33.0.0`、`electron-builder@25.1.8`），`npm ci` 可复现。CI 或只构建网页/桌面前置 `dist/` 的环境设置 `ELECTRON_SKIP_BINARY_DOWNLOAD=1`；真正 `desktop:build` / `desktop:dev` 前需在能联网的机器上执行不带该开关的 `npm install` 取得 Electron 运行时，或配置镜像。
>
> **已知不含（当前仓库缺源文件，不进 `build:all` 发布包）**：
> - `dist/灵墟.html` 单文件版（`build-standalone` 需要根 `assets/manifest.js` 与根 `assets/` 全部素材，缺失时资源校验无法通过）；
> - `dist/jindeng.html` 烬灯（需要根 62MB `jindeng.html` 归档；`build:backhill` 会检测并明确跳过，不阻塞后山/剑狱）；
> - `dist/petal3d.html` 旧 3D 风回原（根入口 `petal3d.html` 缺失；正式 2D 入口为 `petal2d.html`）。
> 缺失素材与补齐方式见仓库根 `MISSING-ASSETS.md`。

`clone` 快照里没有 `dist/`、没有素材、没有 `node_modules`，所以**在快照里跑 `desktop:build` 会在第一步前置检查处报错退出**——这是设计行为，不是脚本坏。

## 4. 开发运行与打包

```bash
# 一次性：装依赖（首次会下载 Electron 运行时，需联网）
# 仅做 Web/CI 构建、不需要桌面运行时：ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci
npm i

# 开发运行（前提：dist/ 已构建）
npm run desktop:dev            # 等价于 electron .

# 打包
npm run desktop:build            # NSIS 安装包 → release/LingXu-Setup-<version>.exe
npm run desktop:build:portable   # 免安装单文件 → release/LingXu-Portable-<version>.exe
node scripts/build-desktop.mjs --dir   # 只出 release/win-unpacked，供冒烟测试
```

- 产物目录 `release/`、依赖目录 `node_modules/` 已在 `.gitignore` 里，不提交。
- **打 Windows 包建议在 Windows 10/11 上执行**；Linux/macOS 交叉打 Windows 包需要 wine，且 NSIS 环节容易失败。
- 进包内容白名单：`dist/**`、`desktop/**`、`package.json`。源码 `src/`、`docs/`、`public/`、`assets/` 源素材、`android-app/`、`.publish-token`、任何 `*.jks`/`*.keystore` 都不进包（脚本里也有显式排除）。
- 依赖不打进包：渲染层已是 bundle，主进程只用 Electron 内置模块，`node_modules` 整体排除。

## 5. 为什么用 `app://` 而不是 `file://`

`file://` 下浏览器会按不透明源处理：ES module、`fetch()` 相对路径、Worker、视频 Range 请求都可能被拦或行为不一致。桌面壳因此注册一个标准安全协议：

- `protocol.registerSchemesAsPrivileged`：`standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true`；
- `protocol.handle('app', ...)`：把 `app://lingxu/<路径>` 映射到 `dist/<路径>`；
- 路径先 `decodeURIComponent` 再 `path.resolve`，并校验结果必须落在 `dist/` 内（挡 `../` 穿越与绝对路径注入）；越界返回 403；
- 支持 `Range`（206 + `Content-Range`），序章视频可拖动进度；
- 常见类型手写 MIME 表（html/js/css/json/图片/字体/视频/音频/glb/ply/wasm 等），`.js` 用 `text/javascript` 保证 module 正常；
- 统一 `Cache-Control: no-cache`，整包升级后不会读到旧页。

`loadURL('app://lingxu/index.html')`，`vite.config.js` 的 `base: './'` 让相对资源天然适配。

## 6. 安全基线

| 项 | 取值 | 说明 |
|---|---|---|
| `contextIsolation` | `true` | 预加载与页面上下文隔离 |
| `nodeIntegration` | `false` | 页面拿不到 `require`/`process` |
| `sandbox` | `true` | 渲染进程沙箱开启 |
| `webSecurity` | 默认 `true` | **未出现 `webSecurity:false`**，不做跨域绕过 |
| `webviewTag` | `false` | 禁用 `<webview>` |
| 新窗口 | 一律 deny | `setWindowOpenHandler` 返回 `deny` |
| 外链 | 系统浏览器 | 仅 `http/https/mailto` 交给 `shell.openExternal`；站内 `app://` 不拦 |
| 导航 | 站外拦截 | `will-navigate` 阻止离开 `app://` |
| 权限 | 默认拒绝 | 仅放行 `clipboard-sanitized-write`（导出存档文本用）；摄像头/麦克风/定位等全部拒绝 |
| 更新检查 | 无 | 未接入任何联网更新；后续若加，开关默认关 |

## 7. 存档位置

- 主进程显式设置 `app.setPath('userData', path.join(app.getPath('appData'), 'LingXu'))`。
- Windows 实际路径：`%APPDATA%\LingXu`（即 `C:\Users\<用户>\AppData\Roaming\LingXu`）。
- localStorage / IndexedDB 落在 `%APPDATA%\LingXu\Local Storage\leveldb` 等子目录；Chromium 自己的缓存也在 `userData` 下。
- 退出前调用 `session.defaultSession.flushStorageData()`，刚存档就关窗不容易丢。
- 卸载**不删**该目录；重装同名产品可续上命簿。需要彻底重来就手动删这个文件夹。
- 菜单「存档 → 打开存档文件夹 / 复制存档路径」可直接到达。
- 桌面版存档与网页版（浏览器域下 localStorage）**互不迁移**；需要跨端搬运时，由 lead 决定是否接游戏内导出/导入（待定，见 §12）。

## 8. 体积预期

| 产物 | 预估 |
|---|---|
| `release/win-unpacked/` | 约 180–230 MB（Electron 运行时为主） |
| NSIS 安装包 | 约 85–110 MB（`compression: normal`，可换 `maximum` 再小一些但更慢） |
| portable exe | 约 90–115 MB |
| 游戏内容本身 | `dist/` 原样，不含素材源与视频工程文件 |

实际数字以首次真打包输出为准；本卡在克隆快照里没有 `dist`，无法给出实测值。

## 9. 与网页版的差异

- 无地址栏、无浏览器标签；`F11` 全屏，`F11`/菜单可退出全屏。
- 外链（制作名单里的链接等）交给系统默认浏览器，不在游戏窗口里开。
- 无 Service Worker / PWA 缓存；资源直接读包内 `app://`。
- 存档位置不同（见 §7），网页版的「继续命途」不会自动出现在桌面版。
- 网页版的分享/4399 等渠道入口在桌面版里属于外链，行为按 §6 处理。
- 未接自动更新、未接 Steamworks；发布渠道接入由 lead 决定。

## 10. 验收清单（lead 实机用）

前置：完整工作区、`npm i` 成功、`dist/` 已构建。

- [ ] `node --check desktop/main.cjs desktop/preload.cjs scripts/build-desktop.mjs` 全过
- [ ] `npm run desktop:dev` 能起窗，标题页正常显示（背景图、落叶、菜单）
- [ ] 断网启动不报错；控制台无 404（缺 `dist/scenes.html` 会有，先补构建）
- [ ] 序章视频能播、能拖进度条（验证 Range）
- [ ] 「新开一世」→ 进入 `scenes.html`，能正常玩一轮、能存档
- [ ] 关窗重开 → 「继续命途」能读到上一局（验证 userData + flush）
- [ ] 菜单「存档 → 打开存档文件夹」能打开 `%APPDATA%\LingXu`
- [ ] `F11` 全屏/退出全屏正常；窗口最小尺寸 960×600 不破版
- [ ] 点站外链接 → 系统浏览器打开，游戏窗口不跳转、不弹新窗口
- [ ] DevTools 控制台：`window.require` 为 `undefined`、`process` 为 `undefined`、`window.lingxuDesktop` 存在且 `isDesktop === true`
- [ ] 双开 exe → 只保留一个窗口（单实例锁）
- [ ] 后山秘境/剑狱等 WebGL 页面能进（显卡驱动差异需实测，见 §11）
- [ ] `npm run desktop:build` 产物在 `release/`；安装/卸载正常，卸载后 `%APPDATA%\LingXu` 仍在
- [ ] 包内抽查：无 `.publish-token`、无 `*.jks`/`*.keystore`、无 `src/`、无 `docs/`

## 11. 已知限制 / 未实测

- **真打包未在本环境验证**：克隆快照无 `dist/`、无 `node_modules`，且 Electron 运行时需联网下载；`scripts/build-desktop.mjs` 只做了静态检查（`node --check`）与前置逻辑走查。首次真打包请以 Windows 机器输出为准。
- **WebGL / 3D 场景**：后山秘境、剑狱依赖显卡与驱动，Electron 与浏览器的差异需实机确认；若个别机器黑屏，优先查硬件加速开关（当前未强制关闭）。
- **音频 / 视频**：序章视频（H.264/MP4）依赖 Electron 内置解码，Win10/11 正常；Linux 构建可能缺专有解码器（本卡只发 Windows）。
- **输入法**：中文输入在 Electron 窗口内一般正常，但需在 Win10/11 实机点一遍存档命名等输入框。
- **窗口状态记忆**：当前不记忆窗口位置/大小，每次 1280×800 居中打开；需要的话后续加。
- **多显示器 / 高 DPI**：Electron 默认跟随系统缩放，未做额外适配。
- **图标与签名**：`desktop/build/icon.ico` 未提供，先用 Electron 默认图标；未做代码签名（SmartScreen 会提示未知发布者）。

## 12. 待 lead 定

1. **产品名 / exe 名**：现用 `productName: LingXu`、`executableName: LingXu`（ASCII，避免中文路径问题），安装器显示名与快捷方式为「灵墟」。是否改成中文产品名？
2. **图标**：`desktop/build/icon.ico`（建议 256×256 多尺寸）由谁出、何时给。
3. **代码签名**：发售前是否购买 Windows 代码签名证书；不签则 SmartScreen 警告需在商店页说明。
4. **安装形态**：默认 NSIS + 可选 portable 是否够；是否需要绿色版（解压即玩）作为第三方渠道包。
5. **存档跨端**：是否需要游戏内「导出/导入命簿」，让网页版与桌面版互通（涉及 `src/`，本卡未动）。
6. **更新机制**：是否接 electron-updater / 自有更新检查；若接，默认关闭、手动检查。
7. **Steam 接入**：是否用 Steamworks 覆盖启动、成就、云存档；云存档与本地 `%APPDATA%\LingXu` 的优先级。
8. **版本号口径**：桌面版沿用 `package.json` 的 `0.1.0`，还是跟 `app-version.json` / 商店版本另立一套。

## 13. 本卡改动边界

- 新增：`desktop/main.cjs`、`desktop/preload.cjs`、`scripts/build-desktop.mjs`、`docs/DESKTOP.md`。
- 修改：`package.json`（新增 `main`、`description`、`author`、3 个 `desktop:*` 脚本、2 个锁定版本 devDependencies；原有脚本一个未动）。
- 未改：`src/`、`index.html`、`scenes.html`、`vite.config.js`、`scripts/publish.sh`、`scripts/release-check.mjs`、任何 token/keystore。
