# 云存档一页说明（W8-B6）

> 结论先行：**现在没有云存档**（没有账号/后端/Steamworks，存档只在本机）；**1.0.0 上线前不做自建云**；**Steam Cloud 是「候选 / 待用户定」**，若决定做，只建议做「Steam Auto-Cloud 同步单个导出包文件」的最小方案，不做自建账号与服务器。

## 1. 现在怎样（事实依据）

| 项 | 现状 | 依据 |
|---|---|---|
| 网页版存储 | localStorage；主档 `lingxu.save.v1`，另有 `lingxu.settings.v1`、`lingxu.slots.v1`、`lingxu.save.backup.v1`、`lingxu.save.corrupt.v1`、`lingxu.codex.v1`、`lingxu.ach.v1` 等 | `src/save-keys.js` |
| 桌面版（Electron，开发中） | 把 Chromium `localStorage / IndexedDB` 固定在 `userData`：Windows `%APPDATA%\LingXu`；退出前 `flushStorageData()`；**与网页版互不迁移**；未接 Steamworks / 自动更新 | `desktop/main.cjs`、`docs/DESKTOP.md` §7/§12 |
| 手动导出 / 导入 | 游戏内「命簿 → 存档 / 带走命簿」：下载 `.json` 或复制 JSON；封套 `lingxu.save.bundle`（`exportVersion: 2`）含当前这一世 `save` + 4 条侧键（`lingxu.codex.v1`、`lingxu.ach.v1`、`lingxu.relic.v1`、`lingxu.trial.marks.v1`）；导入时侧键按并集/较大值合并，不覆盖本机已有解锁；设置、3 个槽位、自动备份留在本机，不入导出封套 | `src/save-keys.js` 的 `exportSaveText` / `parseSaveJSON` / `mergeSidecars` / `SIDECAR_KEYS`；`src/scenes.js` 存档面板 |
| 云同步 | **无**。无账号、无登录、无服务器、无遥测；不主动上传进度 | `src/legal-config.js` privacy；仓库无后端/云同步依赖 |
| Steam 成就 / Cloud | **未接入**（K-30 未实施）；无 Steam SDK 依赖、无 App ID；成就仅本地 `lingxu.ach.v1` | `src/achievements.js` 的 `setUnlockSink` 当前无外部 sink |

**现状可诚实对外写**：单机、离线、存档只在本机；支持手动导出/导入 JSON 备份；当前没有云存档。不能写「支持 Steam 云存档 / 自动同步」。

## 2. 上线前要不要做

| 方案 | 结论 | 理由 |
|---|---|---|
| 自建云存档（账号 + 服务器） | **不做** | 与「单机、离线、无账号」定位冲突；需要后端、账号/隐私合规、运维与客服，成本远高于收益；1.0.0 不新增系统 |
| Steam Cloud（Auto-Cloud / Remote Storage） | **候选 / 待用户定** | 不是 Steam 上架的硬性要求；可以做但必须诚实标注。若用户希望带云存档上架，建议在正式上架前做最小方案；若不勾选，商店页/FAQ 如实写「暂无云存档，支持手动导出/导入」即可，不阻塞 1.0.0 |
| 仅手动导出 / 导入（现状） | **1.0.0 采用** | 已有 bundle v2 + 侧键合并 + 坏档保护；零新增基础设施，不承诺做不到的自动同步 |

**建议**：1.0.0 以「无云存档 + 手动导出/导入」发售；Steam Cloud 作为 1.0.0 后的候选（或上架前由用户拍板的最小增量），不写进 1.0.0 承诺。

## 3. 如果做 Steam Cloud，怎么做与代价

### 3.1 推荐最小方案：Steam Auto-Cloud 同步单个导出包文件

1. **落盘**：桌面壳在存档变化/退出时，把 `lingxu.save.bundle`（当前世 + 4 条侧键，含成就）原子写入一个确定路径，例如 `%APPDATA%\LingXu\cloud-save.json`（先写临时文件再 rename），不要直接同步 Chromium 的 `Local Storage\leveldb` 目录。
2. **启动读入**：桌面版启动时若云端文件比本机新且结构合法，先自动备份本机档，再经既有 `parseSaveJSON` / `mergeSidecars` 导入；坏档/缺字段不覆盖本机。
3. **冲突处理**：比较存档内时间戳/版本；提供「用云端 / 用本机 / 先导出再决定」；同一账号两台机器冲突不得静默覆盖。
4. **Steamworks 配置**：在 Steamworks 后台开启 Auto-Cloud，配置路径为上述文件名（仅 Windows 桌面版）；不需要自建服务器；App ID 走构建期注入，不进仓库。
5. **成就联动**：本地 `lingxu.ach.v1` 随 bundle 同步；Steam 侧成就仍由 K-30 的 `setUnlockSink` 逐项 `activate` + `storeStats`，以本地 `unlocked` 为真值补报，不反向覆盖主档。

### 3.2 代价（工程范围与风险，不含报价）

| 项 | 代价 |
|---|---|
| 改动面 | `desktop/main.cjs`（写盘/读盘/原子写/路径）、`desktop/preload.cjs`（暴露 IPC）、渲染层存档 IO 入口（保存后触发同步/启动导入）、存档 bundle 加时间戳；不新增后端、不改网页版路由/存档 key |
| 新依赖 | 至少要选型并接入一个 Steamworks Electron 封装（如 steamworks.js / greenworks），并处理无 Steam 环境回退纯本地 |
| 冲突与丢档 | 双机/离线/重装/坏档/版本升级都要测；需自动备份 + 冲突 UI + 不回写本机已有成就；失败必须降级本地不报错 |
| 验收 | 两台 Windows 机器同账号同步、断网写入后恢复、旧档迁移、损坏云文件不覆盖、`unlink` 退出、成就补报、干净机器安装 |
| 合规 / 文案 | 隐私政策补「Steam 平台云存档由平台按其政策处理」（现已有概括句）；商店页/FAQ 不得在未实装前写「支持云存档」 |
| 风险 | 若误同步 LevelDB 运行中目录，可能损坏或冲突；必须走导出包文件；若只做 Auto-Cloud 不测冲突，丢档差评比没有云存档更严重 |

### 3.3 不做什么

- 不做自建账号 / 服务器 / 跨平台自动云（Web ↔ 桌面自动同步）；跨端仍靠手动导出/导入 JSON。
- 不做「实时云同步 / 多端同时在线」；无联机定位。
- 不在 1.0.0 承诺「Steam 云存档已支持」；未实装前只在文档中写候选。

## 4. 自检（本页事实核对）

```bash
# 无后端/云同步依赖（预期仅注释/文案命中，无网络 SDK）
grep -rnE "fetch\(|XMLHttpRequest|WebSocket|supabase|firebase" src/save-keys.js src/achievements.js desktop/main.cjs || echo "no network layer in save/achievements/desktop"

# 导出封套与侧键
grep -n "SIDECAR_KEYS\|exportSaveText\|EXPORT_FORMAT\|EXPORT_VERSION" src/save-keys.js

# 桌面存档目录与 Steam 状态
grep -n "USER_DATA_DIR\|flushStorageData\|steam" desktop/main.cjs docs/DESKTOP.md | head -20
```

核对结果：`src/save-keys.js` 的 `SIDECAR_KEYS = [CODEX_KEY, ACH_KEY, RELIC_KEY, TRAIL_MARKS_KEY]`；`EXPORT_FORMAT='lingxu.save.bundle'`、`EXPORT_VERSION=2`；`desktop/main.cjs` 固定 `USER_DATA_DIR = %APPDATA%\\LingXu`，无 Steam 代码；`docs/DESKTOP.md` 明确「未接自动更新、未接 Steamworks；云存档与本地 `%APPDATA%\LingXu` 的优先级待定」。
