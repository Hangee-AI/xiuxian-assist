# REPORT_K-02 · Electron 桌面壳 + 离线打包（第一版待反馈）

> 2026-12-15 · 助手：桌面打包 · 交付分支 `deliver/K-02`（基于 `origin/main` `0c74825`；开发时基线 `c27b90c`）

## 给用户的三行话（请转 lead）

- 交了：`desktop/main.cjs`（自定义 `app://` 协议 + 安全基线 + 单实例/菜单/存档目录）、`desktop/preload.cjs`（只暴露版本与存档目录）、`scripts/build-desktop.mjs`（NSIS / portable / `--dir`，含 dist 前置检查与白名单打包）、`package.json`（`main` + 3 个 `desktop:*` 脚本 + 锁定 electron/electron-builder）、`docs/DESKTOP.md`。
- 自检：`node --check` 三个文件全过；`node scripts/build-desktop.mjs` 按预期在「`dist/index.html` 不存在」处退出 1（快照无 `dist/`，不是脚本 bug）；npm registry 可达（`npm view electron@33.0.0` → `33.0.0`），但没有 `dist/`，真打包无法进行，未下载 Electron 运行时。
- 请 lead 定：产品名 / exe 名（现 `LingXu`，快捷方式「灵墟」）、图标 `desktop/build/icon.ico`、代码签名、安装形态（NSIS + portable 是否够）、存档跨端导出、更新机制、Steam 接入、版本号口径（详见 §4）。

## 1. 已交内容

### 1.1 文件与职责

| 文件 | 状态 | 行数 | 内容 |
|---|---|---|---|
| `desktop/main.cjs` | 新增 | 369 | 主进程：`app://` 协议、窗口、单实例、菜单、外链、权限、退出刷盘 |
| `desktop/preload.cjs` | 新增 | 18 | `contextBridge` 只暴露 `window.lingxuDesktop`（info/savePath/openSaveFolder） |
| `scripts/build-desktop.mjs` | 新增 | 194 | dist 前置检查 → electron-builder → `release/`；支持 `--portable`、`--dir` |
| `docs/DESKTOP.md` | 新增 | 158 | 构建、协议选择、安全基线、存档、体积、差异、验收清单、待定项 |
| `package.json` | 修改 | +9/−1 | `main`、`description`、`author`、3 个脚本、2 个锁定 devDependencies |

### 1.2 关键设计

- **用 `app://` 而不是 `file://`**：真 `file://` 下 ES module、`fetch` 相对路径、Worker、视频 Range 都会出问题。注册 `standard+secure+supportFetchAPI+corsEnabled+stream` 的私有协议，`protocol.handle` 把 `app://lingxu/<path>` 映射到 `app.getAppPath()/dist/<path>`；同时对路径做 `decodeURIComponent` + `path.resolve` + 前缀校验，越界 403；支持 Range 206；手写 MIME 表（`.js` = `text/javascript`）。
- **安全基线**：`contextIsolation:true`、`nodeIntegration:false`、`sandbox:true`、`webviewTag:false`；`webSecurity` 未设为 false（保持默认 `true`）；新窗口一律 deny；站外导航拦截并交系统浏览器（仅 http/https/mailto）；权限请求默认拒绝，只放行 `clipboard-sanitized-write`。
- **存档**：`app.setPath('userData', %APPDATA%/LingXu)`；`before-quit` 调 `session.defaultSession.flushStorageData()`；菜单可打开/复制存档目录；与网页版 localStorage 不互通（已在文档与待定项写明）。
- **单实例**：拿不到锁直接退出；第二实例唤醒并聚焦已有窗口。
- **打包白名单**：`dist/**`、`desktop/**`、`package.json`，显式排除 `node_modules/**`、`*.map`、`.publish-token`、`*.jks`、`*.keystore`。渲染层已 bundle，主进程只用 Electron 内置模块，依赖不进包。
- **两种安装形态**：默认 NSIS（可选安装目录、桌面/开始菜单快捷方式、非 oneClick），`--portable` 出免安装 exe；`--dir` 只出 `release/win-unpacked` 供冒烟。
- **未接任何联网更新检查**；后续若加，按卡要求默认关（已写进文档待定项）。

## 2. 自检原始输出（逐字粘贴）

### 2.1 语法检查

命令：`node --check desktop/main.cjs && node --check desktop/preload.cjs && node --check scripts/build-desktop.mjs && node -e "JSON.parse(...package.json...)"`

```text
OK main.cjs
OK preload.cjs
OK build-desktop.mjs
OK package.json
```

第二次（改动后复跑）：

```text
ALL SYNTAX OK
```

### 2.2 打包脚本（预期失败：快照没有 dist）

命令：`node scripts/build-desktop.mjs`

```text
[1/3] 检查构建前置
  ✗ dist/index.html 不存在，桌面壳没有页面可加载。

  桌面版用的是网页构建产物，先在完整工作区（有素材/依赖）里跑：
    npm run build        # vite 出 dist/index.html + 首页资源
    npm run build:viewer # 出 dist/scenes.html、panorama.html 等子页
  或者一次跑全量：npm run build:all

  clone 快照里没有 dist/，这一步在快照里必然失败（不是脚本 bug）。
[exit=1]
```

### 2.3 `--help`

命令：`node scripts/build-desktop.mjs --help`

```text
用法：node scripts/build-desktop.mjs [--portable] [--dir]
  --portable  打免安装 exe（默认打 NSIS 安装包）
  --dir       只出 release/win-unpacked 解包目录，不生成安装器
```

### 2.4 网络探测（决定要不要真下载 Electron）

命令：`npm view electron@33.0.0 version`

```text
33.0.0
[exit=0]
```

结论：npm registry 可达，但**本环境没有 `dist/`**，装了 Electron 也无法完成一次有意义的打包；`electron-builder` 若在没有 `dist` 的情况下强行打包只会得到空壳。因此按任务卡「失败就把错误写进报告」处理：真打包留待完整工作区（有 `dist/` 与素材）执行，命令与预期见 `docs/DESKTOP.md` §4/§8。

### 2.5 未运行的命令（按卡禁止/环境不具备）

- 未跑 `vite`、`build-*`、`release-check`、`publish.sh`。
- 未跑 `npm i`（会下载 Electron 运行时/NSIS，且无 `dist` 无收益）；未跑 `electron .`（无 Electron、无显示环境）。
- `git status --short` 实际输出：

```text
 M package.json
?? desktop/
?? docs/DESKTOP.md
?? scripts/build-desktop.mjs
```

## 3. 与既有内容的对照

- 只新增 `desktop/`、`scripts/build-desktop.mjs`、`docs/DESKTOP.md`；`package.json` 只做加法，原有脚本逐条保留（`dev/build/build:*/release/regress/pack` …）。
- 未改 `src/`、`index.html`、`scenes.html`、`vite.config.js`，`base: './'` 正好适配 `app://` 相对资源，无需改配置。
- 未碰 `scripts/publish.sh`、`scripts/release-check.mjs`、`.publish-token`、任何 `*.jks`/keystore、`android-app/`、`dist*/`、`public/`、`docs/review/`。
- `main` 字段指向 `.cjs`，与 `"type":"module"` 不冲突；不影响 Vite 与现有构建脚本。
- 打包白名单会排除 `src/` 与素材源目录，`app.asar` 内只有 `dist` + 壳。

## 4. 待 lead 定 / 风险

1. **产品名 / exe 名**：现 `productName: LingXu`、`executableName: LingXu`（ASCII 避免中文路径问题），安装器显示名与快捷方式为「灵墟」。是否改成中文产品名？中文 exe 名在部分启动器/Steam 配置里容易出编码问题，建议保持 ASCII。
2. **图标**：`desktop/build/icon.ico` 未提供，当前用 Electron 默认图标；需要美术出 256×256 多尺寸 ico。
3. **代码签名**：未做签名，SmartScreen 会提示未知发布者；发售前是否购买证书。
4. **安装形态**：NSIS + portable 是否够？是否还要绿色 zip（第三方渠道/网吧场景）。
5. **存档跨端**：桌面版与网页版 localStorage 不互通；是否接游戏内「导出/导入命簿」（会动 `src/`，本卡未做）。
6. **更新机制**：是否接 electron-updater / 自有检查；若接，默认关、手动查。
7. **Steam 接入**：Steamworks 启动、成就、云存档与本地 `%APPDATA%\LingXu` 的优先级。
8. **版本号口径**：沿用 `package.json` 的 `0.1.0`，还是跟 `app-version.json`（当前 `version: 10`）/商店版本另立一套。
9. **风险**：Windows 包建议在 Win10/11 上打；Linux/macOS 交叉需要 wine，NSIS 环节易失败。WebGL（后山秘境/剑狱）、序章视频、输入法、高 DPI 都需 lead 在真机上按 `docs/DESKTOP.md` §10 验收。

## 5. 改动文件清单

```text
新增  desktop/main.cjs              369 行
新增  desktop/preload.cjs            18 行
新增  scripts/build-desktop.mjs     194 行
新增  docs/DESKTOP.md               158 行
修改  package.json                  +9 / −1
新增  docs/handoff/REPORT_K-02.md   本文件
```

## 6. 未做的事

- 未做真打包：快照无 `dist/`、无 `node_modules`，且未下载 Electron 运行时；`release/` 未生成。
- 未实机启动/截图：环境无 Electron、无桌面显示。
- 未提供图标、未签名、未接自动更新、未接 Steamworks。
- 未提交 `node_modules/`、`release/`；未推 `main`/`assist`，未部署（本卡只推 `deliver/K-02`）。
- 未跑 `vite` / `build-*` / `release-check` / `publish.sh`。
- 未改 `src/` 与任何页面文件（卡外文件零改动）。

## 7. 下一轮建议

- lead 在 Windows 完整工作区跑：`npm i` → `npm run build` → `npm run build:viewer` → `npm run desktop:dev` 冒烟 → `npm run desktop:build`。
- 首次真打包后把 `release/` 产物大小、启动截图、验收清单结果回填本报告/`LEAD_NOTES.md`；若有报错，贴原始输出，我按反馈改。
- 图标与签名就位后，再决定是否加 `desktop/build/icon.ico` 与 `win.signingHashAlgorithms`/证书配置。
