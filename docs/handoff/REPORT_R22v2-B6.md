# REPORT R22v2-B6 · 灵墟 R-22 v2 入口切换与废弃清理

- 仓库：`https://github.com/Hangee-AI/xiuxian-assist.git`
- 基线：`main = d5fd84d`
- 分支：`deliver/R22v2-B6`
- 日期：2026-12-20
- 范围：只改入口、引用、离线缓存与发布/门禁链；不删任何仓库文件；未改 `backhill.html`、`src/backhill/main.js`；未创建/触碰 `yunjian.html`；未改版本号（仍 `1.0.0-rc.2`）；未 force、未推 `main` / `lingxu/integration`、未执行真实发布推送。

## 1. 结论

1. 标题页与舆图「后山秘境」→ `backhill.html`（2D 来源带 `?from=lingxu2d`，归灵墟回 2D 场景后可回舆图）。
2. `shijing.html` 五景不再作为后山入口；保留文件，图鉴面板提供 `shijing.html?raw=1` 归档直达。
3. 风回原全下线：`petal2d` / `petal3d` / `petal.html` 不入口、不引用、不构建进发布包；源文件与 `src/petal*` 保留。
4. `yujian.html` 去入口：入口 UI 保留占位（「云游 · 大世界整备中，暂未开放」），不指向旧 `yujian.html`，也不指向尚不存在的 `yunjian.html`；发布树清掉旧云游页。
5. `sw.js` 的 `CORE_PAGES` / `CORE_ASSETS` 清掉 `yujian` / `petal*`，保留随包页面（含 `backhill`、`shijing`）；离线未知旧页不再回退成标题页，返回离线提示。
6. 发布链反转：`publish.sh` / `pack.mjs` / `release-check.mjs` 加硬断言「发布包不得包含 `petal2d` / `petal3d` / `petal*`」，并强制 `backhill.html` + `backhill.js` 进包；未触碰 `deliver/R21-H5@4e76da1`。

## 2. 改动文件

| 文件 | 改动 |
|---|---|
| `index.html` | 云游提示文案改为整备中占位 |
| `src/main.js` | 标题「后山秘境」→ `./backhill.html?from=lingxu2d`；云游入口占位 toast；说明/制作名单去掉旧 `yujian.html`/`petal2d.html` 引用 |
| `scenes.html` | 移除风回原嵌入样式；「更多 → 后山秘境」文案改三界门 |
| `src/scenes.js` | 舆图「后山秘境」→ `act:'backhill'`；HUD/秘境面板入口统一走 `backhill.html?from=lingxu2d`；`openBackhill` 探测改 `backhill.html`；云游入口占位 toast；移除 petal 入口/引用/探测/消息；图鉴加 `shijing.html?raw=1` 归档直达 |
| `sw.js` | `CACHE_VERSION` → `lingxu-shell-v7`；核心页/资源/前缀清理 `yujian` / `petal2d`；未知离线路径不再冒充标题页 |
| `package.json` | `build:all` 去掉 `build:petal` / `build:petal2d`（版本号未改） |
| `scripts/publish.sh` | 停构建/拷贝 petal、yujian；构建并拷贝 `backhill.html/js`；清旧残留；硬断言禁 `petal*`、必含 backhill |
| `scripts/pack.mjs` | 打包必带 backhill；去掉 petal；后置硬断言禁 petal*、必含 backhill |
| `scripts/release-check.mjs` | 新增 R-22 v2 入口/缓存/发布链硬断言（含 dist 与 dist-share 禁 `petal*`） |
| `scripts/release-day-check.mjs` | 产物清单 `petal2d` → `backhill.html` / `backhill.js` |
| `scripts/offline-check-k14.mjs`、`scripts/test-sw-nav.mjs`、`scripts/test-title-page.mjs`、`scripts/test-entry-guides.mjs`、`scripts/test-yujian.mjs`、`scripts/test-w7-b5.mjs` | 预期同步到新入口（后山 → backhill，云游占位，不再指向旧 yujian/petal） |

## 3. 残留引用扫描（before = `d5fd84d`，after = 当前工作区）

脚本：`docs/review/r22v2/B6/tools/scan-refs.mjs`；原始表：`docs/review/r22v2/B6/residue-scan.tsv`。

| 位置 | `petal` before | `petal` after | `yujian.html` before | `yujian.html` after |
|---|---:|---:|---:|---:|
| `index.html` | 0 | 0 | 0 | 0 |
| `src/main.js`（标题页路由/文案） | 1 | 0 | 2 | 0 |
| `scenes.html`（舆图/主游戏 HTML） | 4 | 0 | 0 | 0 |
| `src/scenes.js`（舆图逻辑） | 48 | 0 | 1 | 0 |
| `sw.js` | 3 | 0 | 1 | 0 |
| `scripts/publish.sh` | 9 | 13 | 7 | 0 |
| `scripts/pack.mjs` | 2 | 11 | 0 | 0 |
| `scripts/release-check.mjs` | 0 | 41 | 2 | 4 |

说明：发布/门禁脚本 after 计数上升的部分**全部是新增的反向硬断言/错误提示字面量**（「不得包含 petal2d / petal3d / petal*」等），不含任何发布拷贝、入口或运行期引用；主流程页面/路由/舆图/SW 的 `petal` 与 `yujian.html` 均已归零。

构建产物运行期引用（`docs/review/r22v2/B6/residue-scan-dist.json`）：
- `dist/scenes.js`：`petal2d.html` 0、`yujian.html` 0、`backhill.html` 3、`shijing.html?raw=1` 1
- `dist/assets/index-*.js`：`petal2d.html` 0、`yujian.html` 0、`backhill.html` 1

## 4. 验证命令与结果

| 命令 | 结果 | 证据 |
|---|---|---|
| `npm run build:all` | exit 0 | `docs/review/r22v2/B6/logs/build-all.log` |
| `npm run release:check` | 全部通过（含新增硬断言） | `docs/review/r22v2/B6/logs/release-check.log` |
| `node docs/review/r22v2/B6/tools/walk-b6.mjs` | 11 PASS / 0 FAIL，录屏 71s | `walkthrough-result.json`、`recording/r22v2-b6-walkthrough.mp4`、`shots/` |
| `node docs/review/r22v2/B6/tools/offline-b6.mjs` | 5 PASS / 0 FAIL | `offline-result.json`、`logs/offline-b6.log` |
| `node scripts/test-sw-nav.mjs` | 10 PASS / 0 FAIL | `logs/test-sw-nav.log` |
| `node scripts/test-title-page.mjs` | 31 PASS / 0 FAIL | `logs/test-title-page.log` |
| `node scripts/test-entry-guides.mjs` | 30 PASS / 0 FAIL | `logs/test-entry-guides.log` |
| `node scripts/test-yujian.mjs` | 39 PASS / 0 FAIL | `logs/test-yujian.log` |
| `bash -n scripts/publish.sh` | 通过 | — |

### 4.1 玩家路径走查（录屏）

标题 → 点「后山秘境」→ `backhill.html?from=lingxu2d` → 三界门（默认实景 + 7 处 spot）→ 走到雾林石门按 E 推门 → `secret-realm.html?from=backhill&embed=1&map=wuling` 就绪 → 点「归 · 秘境」回 backhill → 「归 · 灵墟」→ `scenes.html?scene=realm` → 处理首次开局弹层（命格/首卡）→ 回舆图。
另验证：
- 标题「云游」、舆图「御剑云游」均只出占位 toast，不跳 `yujian.html`。
- 舆图「后山秘境」同样进入 `backhill.html`。
- 标题/舆图/说明面板均无 `petal` / `yujian.html` 链接。

### 4.2 离线包实测

1. 在线首访等待 SW（`lingxu-shell-v7`）预缓存核心页（含 `/backhill.html`、`/shijing.html`、`/scenes.html`、`/dungeon.html`）。
2. 服务端真断网后：
   - 标题页点「后山秘境」→ backhill `ready=true`、canvas 有画面（截图标准差 27.94，非空白）。
   - 直进 `shijing.html?raw=1` → `__shijing` 就绪、canvas 有画面（标准差 43.21）。
   - `scenes.html?scene=map` 舆图点「后山秘境」→ backhill 就绪。
   - 离线访问已下线 `/petal2d.html` → 返回 503「离线：该页面未随本版交付。」，不再回退成标题页。

## 5. 与 rc.3 (`deliver/R21-H5@4e76da1`) 的关系

- 未读取/修改/推送 `deliver/R21-H5` 分支树；本卡只在 `deliver/R22v2-B6`（基线 `d5fd84d`）上改动。
- 基线 `d5fd84d` 尚无 rc.3 H4 的 `petal3d` 断言；本卡按反向口径在 `release-check.mjs` / `publish.sh` / `pack.mjs` 落下「发布包不得包含 `petal2d` / `petal3d` / `petal*`」硬断言，并强制发布包含 `backhill.html` / `backhill.js`。后续合并 rc.3 时以其反向条目为准。

## 6. 红线与未执行项说明

- 未删除任何仓库文件；`backhill.html`、`src/backhill/main.js`、`yunjian.html`（不存在）均未触碰。
- 未执行真实 `publish.sh` 推送（不推 `main` / `lingxu/integration`；凭据未落盘、未进日志/报告/remote URL）。
- `pack.mjs` 依赖仓库已知缺失的 `assets/manifest.js`，本卡未跑完整 `npm run pack`；已通过 `node --check` 与 `release-check.mjs` 对组包源清单/硬断言做校验。

## 7. 证据索引

- 报告：`docs/handoff/REPORT_R22v2-B6.md`
- 证据根：`docs/review/r22v2/B6/`
  - `walkthrough-result.json`、`offline-result.json`
  - `residue-scan.tsv` / `.json`、`residue-scan-dist.json`
  - `recording/r22v2-b6-walkthrough.mp4`（71s，1280×720 H.264）
  - `shots/01..10-*.png/jpg`（标题、云游占位、backhill、推门秘境、归来、舆图、说明、离线 backhill/shijing）
  - `logs/`（build-all、release-check、test-*、walkthrough、offline）
  - `tools/`（walk-b6.mjs、offline-b6.mjs、scan-refs.mjs）
