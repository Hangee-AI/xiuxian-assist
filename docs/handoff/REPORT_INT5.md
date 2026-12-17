# REPORT_INT5 · 灵墟集成分支 LX-INT5（A-19F2 + K-19S + K-19T 合流 + 完整构建）

- 日期：2026-12-17
- 集成分支：`lingxu/integration`
- 起点（基线）：`4be3f11`（LX-INT4）
- 输入：
  1. A-19F2 `ef3db84`
  2. K-19S `bc73919`
  3. K-19T `df9420e`（增量，依赖 K-19S）
- 合流后提交：`ff21e17`（A-19F2）→ `7b57998`（K-19S）→ `10bbe42`（K-19T）→ `8e0831b`（K-19T/H-03W 语义冲突修复）→ 后续文档提交（本报告与 push 状态回填，运行时代码树不变）
- 结论：三条分支按序全部合入；12 项门禁全部通过；完整构建链四步全部 exit 0，`release-check` 28/28 PASS；dist 151 文件 / 58.54 MiB（对比 K-19T 67 文件 / 54.04 MiB，增量来自 LX-INT4 已合入的 H-03W/H-04W 素材）；16 页探针无新增 console error，断网 `shijing`/`yujian`/`scenes` 均能打开且 0 console error；40 世节奏中位保持 113 卡 / 22,389 字 / 49.8 分钟 / 64.5 分钟。

---

## 1. 合流结果与冲突

| 输入 | 提交 | 合入方式 | 冲突 |
|---|---|---|---|
| A-19F2 | `ef3db84` | `git merge --no-edit deliver/A-19F2`（`ff21e17`） | 0（`scenes.html` / `yujian.html` 自动合并，A-19F2 44px 触控改动均在） |
| K-19S | `bc73919` | `git merge --no-edit deliver/K-19S`（`7b57998`） | 1 文件 / 1 处：`docs/handoff/REPORT_J-00E.md`（add/add），已保留两份全文并集 |
| K-19T | `df9420e` | `git merge --no-edit deliver/K-19T`（`10bbe42`） | 自动合并 0 标记；存在 1 处语义冲突（见下） |
| 语义修复 | — | `8e0831b` | `index.html`：K-19T `gate-lite` 与 H-03W 标题主视觉并存 |

**语义冲突（已修复）**：K-19T 基于 `46e25cf`，其 `release-check` 要求 `dist/index.html` 引用 `assets/gate-lite-<hash>.webp`；而 LX-INT4 已合入的 H-03W 把标题背景改成了运行时挂载的 `keyart-v3-a`，删除了 `gate-lite` 的静态引用。机械合并后首次 `release-check` 为 27/28（`FAIL dist 首页引用轻量动态背景 · 未找到`）。修复方案：在 `#title-bg` 内恢复 `gate-lite.webp` 作为底层动态占位，`mountTitleArt()` 判重条件由 `img` 改为 `picture`，保留 keyart 加载后覆盖其上；重建后 `gate-lite-CvrmtZB1.webp` 正常产出并被 `dist/index.html` 引用，`release-check` 28/28 PASS。

完整冲突与验证细节见交付目录 `CONFLICTS5.md`。

合流后规模：`4be3f11..8e0831b` 共 **406 files changed, 92,933 insertions(+), 351 deletions(-)**（K-19S 带入 `vendor/pixelfx` 及证据文件）。未提交 `node_modules/`、`dist/`、`release/`、token、keystore。

---

## 2. 全门禁复跑（最终树 `8e0831b`）

环境：Node v22.23.4，仓库 `/workspace/repo` @ `lingxu/integration`。原始日志见交付目录 `gates/*.log`。

| 门禁 | 退出码 | 结果摘要 |
|---|---:|---|
| `validate-content` | 0 | `汇总：ERROR 0 · WARN 2` / 全绿 |
| `test-ledger` | 0 | `222 PASS / 0 FAIL` |
| `test-duel` | 0 | `115 PASS / 0 FAIL` |
| `test-alchemy` | 0 | `125 PASS / 0 FAIL` |
| `test-shijing` | 0 | `125 PASS / 0 FAIL` |
| `test-fates` | 0 | `87 PASS / 0 FAIL` + 命格验收通过 |
| `test-codex` | 0 | `80 PASS / 0 FAIL` |
| `test-actions` | 0 | `75 PASS / 0 FAIL` + 年度行动验收通过 |
| `test-first-hour` | 0 | `PASS 88 · FAIL 0 · WARN 1` |
| `test-endings` | 0 | `41 PASS / 0 FAIL` |
| `test-save` | 0 | `15 PASS / 0 FAIL` |
| `check-chain` | 0 | `OK 剑狱账只多一行、runs 只 +1` |

全部与任务卡要求一致：`ERROR 0/WARN 2`、222、115、125、125、87、80、75、88/0/1、41、15、check-chain OK。

---

## 3. 完整构建链（最终树，四步全部 exit 0）

| 步骤 | 命令 | 退出码 | 结果摘要 | 日志 |
|---|---|---:|---|---|
| 1 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci` | **0** | `added 423 packages in 6s` | `build/01-npm-ci.log` |
| 2 | `npx vite build` | **0** | 322ms；`index-CgXnLTSG.js` 52.01 kB、`index-CPny9rXW.css` 46.61 kB | `build/02-vite-build.log` |
| 3 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all` | **0** | pixelfx/abyss/backhill/secret-realm/shijing/petal/petal2d/yujian/viewer 全产出 | `build/03-build-all.log` |
| 4 | `npm run release:check` | **0** | `28 PASS / 0 FAIL` / `全部通过` | `build/04-release-check.log` |

- `dist/index.html` 引用：`assets/index-CgXnLTSG.js`、`assets/index-CPny9rXW.css`、`assets/gate-lite-CvrmtZB1.webp`（163,728 B）。
- 四步退出码汇总：`build/EXITS.txt`（`01_NPM_CI_EXIT=0`、`02_VITE_BUILD_EXIT=0`、`03_BUILD_ALL_EXIT=0`、`04_RELEASE_CHECK_EXIT=0`）。
- 未运行 `publish.sh`，未部署。

---

## 4. dist 体积清单（对比 K-19T 54.04 MiB / 67 文件）

完整清单见交付目录 `dist-inventory.md` / `dist-inventory.json`。

| 指标 | LX-INT5（本次） | K-19T | 差异 |
|---|---:|---:|---:|
| 文件数 | **151** | 67 | +84 |
| 总大小 | **61,388,277 B / 58.54 MiB** | 56,667,192 B / 54.04 MiB | +4,721,085 B / +4.50 MiB |
| gzip 全量 | **39,286,440 B / 37.47 MiB** | — | — |
| 文本 gzip（35 文件） | 7,439,135 B / 7.09 MiB | — | — |
| 图片总量 | **116 个 / 31,944,173 B / 30.46 MiB** | — | — |

图片构成：`.jpg` 84 个 / 8,805,804 B、`.png` 24 个 / 22,652,439 B、`.webp` 8 个 / 485,930 B。增量来自集成基线中 H-03W 的响应式场景图（`assets/scenes/resp/*`、`keyart-v3-*`）与 H-04W 的立绘/图标（`assets/npc/h04r/*` 等），非本次合并代码引入的膨胀。

### 最大单文件 Top 10

| 字节 | MiB | gzip 字节 | 路径 |
|---:|---:|---:|---|
| 4,541,001 | 4.33 | 1,025,437 | `scenes.js` |
| 4,045,615 | 3.86 | 843,601 | `pano.js` |
| 3,158,638 | 3.01 | 757,163 | `shijing.js` |
| 2,989,609 | 2.85 | 745,470 | `walk.js` |
| 2,942,671 | 2.81 | 733,107 | `viewer.js` |
| 2,166,315 | 2.07 | 2,166,833 | `assets/scenes/keyart-v3-a.png` |
| 2,155,462 | 2.06 | 2,156,020 | `assets/scenes/keyart-v3-b.png` |
| 2,120,519 | 2.02 | 2,120,950 | `assets/scenes/keyart-v3-c.png` |
| 1,750,866 | 1.67 | 341,517 | `secret-realm.js` |
| 1,570,020 | 1.50 | 1,570,423 | `assets/scenes/zhen-v3.png` |

---

## 5. 探针结果

### 5.1 16 页探针（`dist`，1440×900，headless Chrome 157）

原始结果：交付目录 `page-probe.json`；摘要：`probe-summary.json`。

| 页面 | HTTP | consoleError | exception | 4xx 数 | 备注（404 / 破图） |
|---|---:|---:|---:|---:|---|
| index.html | 200 | 0 | 0 | 1 | `/assets/video/intro-a-poster.jpg` |
| 灵墟.html | 404 | 0 | 0 | 2 | 已知不含单文件版 + favicon |
| scenes.html | 200 | 0 | 0 | 13 | `hero_face.png` + 12 张 NPC 缺图 |
| shijing.html | 200 | 0 | 0 | 0 | 0 404 |
| yujian.html | 200 | 0 | 0 | 1 | `/assets/pano/realm.jpg`（破图 1） |
| dungeon.html | 200 | 0 | 0 | 2 | `assets/dungeon/xianxia/manifest.json` ×2 路径 |
| panorama.html | 200 | 0 | 0 | 3 | intro-a-poster + `pano/gate-sphere.jpg` + `pano/gate.jpg` |
| petal2d.html | 200 | 0 | 0 | 0 | 0 404 |
| abyss.html | 200 | 0 | 0 | 10 | 缺 GLB（hero/abyss 场景） |
| backhill.html | 200 | 0 | 0 | 10 | 缺 mega manifest / GLB |
| secret-realm.html | 200 | 0 | 0 | 1 | `assets/models/heromask-lite.glb` |
| viewer.html | 200 | 1 | 0 | 1 | console `Error: Stream ended unexpectedly` + 缺 `.ply` |
| walk.html | 200 | 1 | 0 | 1 | console `TypeError: compressed data...` + 缺 `.spz` |
| model.html | 200 | 0 | 0 | 1 | `assets/tower.glb` |
| jindeng.html | 404 | 0 | 0 | 1 | 已知不含（缺根 jindeng.html） |
| petal3d.html | 404 | 0 | 0 | 1 | 已知不含（缺根 petal3d.html） |

- 标题页 `gate-lite` 已无 404（仅剩已知 `intro-a-poster.jpg`）；`shijing.html`、`petal2d.html` 0 404、0 console error。
- 与 K-19S 基线相比无新增 console error；`viewer`/`walk` 的 1 条 console error 为既有的缺 `.ply`/`.spz` 资源问题（已列 MISSING-ASSETS）。

### 5.2 断网 SW 探针（真断网：杀静态服务后导航/刷新）

原始结果：`sw-offline.json`；摘要：`sw-summary.json`。

- 缓存：`lingxu-shell-v2` 首访 30 项，在线刷新预热后 32 项（新增 `index.html`、`gate-lite-CvrmtZB1.webp`、`keyart-v3-a-1600.webp` 等）。
- `serverDead=true`（服务进程已杀），断网测试期间 HTTP 4xx 均为 0（请求失败表现为 `net::ERR_FAILED`）。

| 断网页 | 标题 | consoleError | exception | HTTP 4xx | 失败请求（ERR_FAILED） |
|---|---|---|---:|---:|---:|---|
| index reload | 灵墟 · 仙途 | 0 | 0 | 0 | 1：`/assets/video/intro-a-poster.jpg` |
| scenes.html | 灵墟 · 仙途 | 0 | 0 | 0 | 20：未预缓存的场景/NPC/H04R 图片（`hero_face.png`、`gate-v3-1440.jpg`、`gate.jpg`、NPC 等） |
| shijing.html | **灵墟 · 后山秘境** | 0 | 0 | 0 | 1：`/assets/scenes/resp/realm-v3-960.jpg` |
| yujian.html | **灵墟 · 云游** | 0 | 0 | 0 | 1：`/assets/pano/realm.jpg`（已知缺图） |

- 断网 `shijing` / `yujian` / `scenes` 均可打开、0 console error、0 exception；缺失资源均为已知/未预缓存图片，未导致白屏或脚本错误。

---

## 6. 40 世节奏（`node scripts/sim-pace.mjs --runs=40`）

原始输出：`sim-pace.log`；逐世数据：`pace-40.tsv`（md5 `0d0f7f399d5cc061d2a75c52c4dad9b7`，与 LX-INT4 `pace-40.tsv` 逐字节一致）。

| 指标 | 本次 LX-INT5 | 期望 |
|---|---:|---:|
| 每世事件卡（中位） | **113 张** | 113 |
| 每世字数（density 口径，中位） | **22,389 字** | 22,389 |
| 纯阅读中位（450 字/分） | **49.8 分钟**（逐世中位 49.75；p10 42.5 / p90 61.7） | 49.8 |
| 含决策/转场中位 | **64.5 分钟**（逐世中位 64.45；p10 56.2 / p90 78.2） | 64.5 |

补充：去重率 99.84%（40 世共抽 4,510 张，重复 7 张）；主拍中位 57 / 余拍中位 56；决策点合计中位 168；空档年 0。与 LX-INT4 完全一致，A-19F2/K-19S/K-19T 未改 `src/life.js` 与事件数据。

---

## 7. 改动边界复核

- A-19F2：`scenes.html`、`yujian.html`（触控 44px；codex 透明命中区）保留；未改 `src/life.js`、事件数据。
- K-19S：`package.json` / `package-lock.json`、`scripts/build-*.mjs`、`vendor/pixelfx/**`、`pfx-lite.js`、`dungeon.html`、`sw.js`、`src/fonts.js`、`shijing.html`、`MISSING-ASSETS.md` 及文档/证据合入；`npm ci` 与 `build:all` 均 exit 0。
- K-19T：`scripts/release-check.mjs`、`scripts/gen-gate-lite.py`、`assets/scenes/gate-lite.webp`、`public/assets/scenes/gate-lite.webp`、`src/scenes.js`（仅删除孤立死函数 `playPillReveal`）合入；`playPillReveal` 全树 0 命中，`TRIB_PLACES` / `legalSettingsHtml` / `H04R_PORTRAITS` 等集成功能均保留。
- LX-INT5 额外 1 处修复提交 `8e0831b`：仅 `index.html` 6 行（恢复 gate-lite 底层占位 + 判重改 `picture`），用于解决上文语义冲突。

---

## 8. 交付与 push 状态

交付目录：`/trae/shared/agv2_5dbbfa59293aa09707061bb1278d46233fc4af9b/LX-INT5/`

- `deliver-LX-INT5.bundle`（含 `lingxu/integration`（HEAD 在 `8e0831b` 之上仅含文档回填提交，运行时代码树与 `8e0831b` 相同）与 `deliver/A-19F2` @ `ef3db84`、`deliver/K-19S` @ `bc73919`、`deliver/K-19T` @ `df9420e`）
- `REPORT_INT5.md`（本文件）、`CONFLICTS5.md`
- `build/` 四步构建日志与 `EXITS.txt`
- `gates/` 12 项门禁原始日志
- `dist-inventory.md` / `dist-inventory.json`
- `page-probe.json` / `probe-summary.json`、`sw-offline.json` / `sw-summary.json`
- `sim-pace.log` / `pace-40.tsv`
- `SHA256SUMS.txt`

未上传 dist 全量；未提交 `node_modules/`、`dist/`、`release/`、token、keystore。

**push 状态**：已按约定尝试一次 `git push https://github.com/Hangee-AI/xiuxian-assist.git lingxu/integration:refs/heads/lingxu/integration`（token 仅作为进程环境变量传给临时 `GIT_ASKPASS` 脚本，脚本用后即删，未写入任何文件 / 报告 / `.git/config` / 日志），失败并立即停手、未重试。
- 退出码：**128**
- 原始错误：`remote: Permission to Hangee-AI/xiuxian-assist.git denied to Hangee-AI.` + `The requested URL returned error: 403`
- 本地 `lingxu/integration` 已含全部提交（含本报告与回填提交），交付 bundle 已保留；待 lead 确认仓库写权限后执行 `git push origin lingxu/integration` 即可。
