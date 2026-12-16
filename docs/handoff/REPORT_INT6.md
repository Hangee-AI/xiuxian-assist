# REPORT_INT6 · 灵墟集成分支 LX-INT6（K-19V 合入 lingxu/integration + 完整复跑）

- 日期：2026-12-17
- 集成分支：`lingxu/integration`
- 起点（基线）：`42d5872`（LX-INT5 文档收尾提交；运行时代码树与 LX-INT5 `8e0831b` 相同）
- 输入：K-19V `8923f25`（`deliver/K-19V`，增量 bundle 前置 `41a1e7f` = K-19U）
- 合流提交：`f2fa558`（merge `deliver/K-19V`），后续仅文档回填提交（运行时代码树不变）
- 结论：K-19V 已合入；Git 文本冲突 3 文件（`MISSING-ASSETS.md`、`sw.js`、`scripts/release-check.mjs`）+ 自动合并语义回退 1 处（`scripts/publish.sh`）已处理；12 项门禁 + 四步构建全部 exit 0，`release-check` **33/33 PASS**；dist 151 文件 / 58.54 MiB，仅 `sw.js` +521 B、`yujian.html` +14 B（合计 +535 B）；16 页探针无新增 console error（`yujian` 4xx/破图 1→0）；断网首页/后山/云游关键图正常（后山/云游失败 1→0）；40 世节奏四个中位保持 113 / 22,389 / 49.8 / 64.5；干净 clone 复跑全部通过。

---

## 1. 合流结果与冲突

| 输入 | 提交 | 合入方式 | 冲突 |
|---|---|---|---|
| K-19V | `8923f25`（前置 `41a1e7f`） | `git merge --no-edit bundle/deliver/K-19V` → `f2fa558` | Git 文本冲突 3 文件 / 4 处；语义回退 1 文件 / 1 处（已修复） |

冲突摘要（详见交付目录 `CONFLICTS6.md`）：

1. `MISSING-ASSETS.md`（add/add 2 处）：保留集成侧全文（含 K-19T `gate-lite.webp` 程序化占位说明）；K-19V 侧未改此文件。
2. `sw.js`（3 处）：采用 K-19V 侧 `lingxu-shell-v3` + `KEY_IMAGES` 6 张首屏/标题关键图（集成侧无额外改动）。
3. `scripts/release-check.mjs`（1 大段）：合并保留 K-19T 的 gate-lite 5 项校验（引用/落盘/源文件 WebP/publish 显式同步/dist-share 同步）+ K-19V 的 keyart 5 项校验；关键字清单移除已删除的 `丹成字卡`（`playPillReveal`），其余 12 项保留。
4. `scripts/publish.sh`（自动合并后语义回退）：K-19V 的 keyart 5 行覆盖丢失了 K-19T 的 gate-lite 显式 `cp -f` 行，已恢复，两类主视觉均显式覆盖同步。

其他复核：
- `src/scenes.js`：K-19V 删除死函数 `playPillReveal`（45 行）已合入，全树 0 命中；`TRIB_PLACES` / `legalSettingsHtml` / `H04R_PORTRAITS` 保留。
- `yujian.html`：入场 CG 改为 `assets/scenes/resp/realm-v3-960.jpg` 已合入。
- K-19V 带入 `docs/handoff/REPORT_K-19U.md`、`REPORT_K-19V.md` 及 `docs/handoff/artifacts/K-19U|K-19V/**`。
- 全树无冲突标记残留。合流规模 `42d5872..f2fa558`：50 files changed, 9,826 insertions(+), 4 deletions(-)（含文档/证据；运行时代码仅 `scripts/publish.sh`、`scripts/release-check.mjs`、`src/scenes.js`、`sw.js`、`yujian.html`）。

---

## 2. 全门禁复跑（最终树 `f2fa558`）

环境：Node v22.23.4，仓库 `/workspace/repo` @ `lingxu/integration`。原始日志：交付目录 `gates/*.log`。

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

全部与 LX-INT5 基线口径一致。

---

## 3. 完整构建链（四步全部 exit 0）

| 步骤 | 命令 | 退出码 | 结果摘要 | 日志 |
|---|---|---:|---|---|
| 1 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci` | **0** | `added 423 packages in 6s` | `build/01-npm-ci.log` |
| 2 | `npx vite build` | **0** | 443ms；`index-CgXnLTSG.js` 52.01 kB、`index-CPny9rXW.css` 46.61 kB、`gate-lite-CvrmtZB1.webp` 163.73 kB | `build/02-vite-build.log` |
| 3 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all` | **0** | pixelfx/abyss/backhill/secret-realm/shijing/petal/petal2d/yujian/viewer 全产出 | `build/03-build-all.log` |
| 4 | `npm run release:check` | **0** | **33 PASS / 0 FAIL** / 全部通过 | `build/04-release-check.log` |

- 四步退出码汇总：`build/EXITS.txt`（`01_NPM_CI_EXIT=0`、`02_VITE_BUILD_EXIT=0`、`03_BUILD_ALL_EXIT=0`、`04_RELEASE_CHECK_EXIT=0`）。
- `dist/index.html` 引用 `assets/index-CgXnLTSG.js`、`assets/index-CPny9rXW.css`、`assets/gate-lite-CvrmtZB1.webp`，并含 keyart-v3-a 5 项响应式引用。
- `release-check` 33 项 = LX-INT5 28 项 + K-19V 新增 keyart 5 项；gate-lite 与 keyart 同步守卫同时保留。
- 未运行 `publish.sh`，未部署。

---

## 4. dist 体积对比（LX-INT5 → LX-INT6）

完整清单：`dist-inventory.md` / `dist-inventory.json`；对比：`dist-compare-lxint5-vs-lxint6.json`。gzip 口径与基线一致（Node zlib level 9）。

| 指标 | LX-INT5 | LX-INT6 | 差异 |
|---|---:|---:|---:|
| 文件数 | 151 | **151** | 0（无新增/删除） |
| 总大小 | 61,388,277 B / 58.54 MiB | **61,388,812 B / 58.54 MiB** | **+535 B** |
| gzip 全量 | 39,286,440 B / 37.47 MiB | **39,286,636 B / 37.47 MiB** | +196 B |
| 文本（35 文件）gzip | 7,439,135 B | **7,439,331 B** | +196 B |
| 图片 | 116 个 / 31,944,173 B / 30.46 MiB | **116 个 / 31,944,173 B / 30.46 MiB** | 0 |

字节变化文件（仅 2 个）：

| 文件 | LX-INT5 | LX-INT6 | 差异 |
|---|---:|---:|---:|
| `sw.js` | 5,650 B | 6,171 B | +521 B（`v3` + 6 张 `KEY_IMAGES`） |
| `yujian.html` | 23,794 B | 23,808 B | +14 B（入场 CG 改 `resp/realm-v3-960.jpg`） |

`dist/scenes.js` 字节不变（`playPillReveal` 为死代码，原已被 tree-shake，删除后 dist 输出不变）。图片资产无变化。与 K-19V 独立报告（+535 B）一致。

---

## 5. 探针结果

### 5.1 16 页探针（`dist`，1440×900，headless Chrome 157）

原始结果：`page-probe.json`；摘要：`probe-summary.json`；对比：`probe-compare.md` / `probe-compare-lxint5-vs-lxint6.json`。

| 页面 | HTTP | consoleError / exception | 4xx | 破图 | 备注 |
|---|---:|---:|---:|---:|---|
| index.html | 200 | 0/0 | 1 | 0 | `/assets/video/intro-a-poster.jpg`（既有缺素材） |
| 灵墟.html | 404 | 0/0 | 2 | 0 | 已知不含单文件版 + favicon |
| scenes.html | 200 | 0/0 | 13 | 0 | `hero_face.png` + 12 张 NPC 缺图（持平） |
| shijing.html | 200 | 0/0 | 0 | 0 | 0 404 |
| yujian.html | 200 | 0/0 | **0** | **0** | 4xx 1→0、破图 1→0（关键图改用已入库 `realm-v3-960.jpg`） |
| dungeon.html | 200 | 0/0 | 2 | 0 | 缺 dungeon manifest（既有） |
| panorama.html | 200 | 0/0 | 3 | 0 | intro-a-poster + pano 缺图 |
| petal2d.html | 200 | 0/0 | 0 | 0 | 0 404 |
| abyss.html | 200 | 0/0 | 10 | 0 | 缺 GLB（既有） |
| backhill.html | 200 | 0/0 | 10 | 0 | 缺 mega/GLB（既有） |
| secret-realm.html | 200 | 0/0 | 1 | 0 | `heromask-lite.glb`（既有） |
| viewer.html | 200 | 1/0 | 1 | 0 | 既有缺 `.ply` |
| walk.html | 200 | 1/0 | 1 | 0 | 既有缺 `.spz` |
| model.html | 200 | 0/0 | 1 | 0 | `assets/tower.glb`（既有） |
| jindeng.html | 404 | 0/0 | 1 | 0 | 已知不含 |
| petal3d.html | 404 | 0/0 | 1 | 0 | 已知不含 |

16 页 console error / exception 与 LX-INT5 逐页持平，无新增错误。

### 5.2 断网 SW 探针（真断网：杀静态服务后导航/刷新）

原始：`sw-offline.json`、`sw-offline-visual.json`、`sw-offline-visual-extra.json`；摘要：`sw-summary.json`；对比：`sw-offline-compare.md`。

- SW 缓存 `lingxu-shell-v3`：首访 36 条，在线 reload 预热后 **37 条**（比 K-19V 独立分支多 1 条 `assets/gate-lite-CvrmtZB1.webp`，来自集成侧保留的 gate-lite 底层占位；6 张首屏关键图均在，非全量图片）。
- `serverDead=true` 期间 HTTP 4xx 均为 0，失败请求均为 `net::ERR_FAILED`。

| 断网页 | 标题 | consoleError / exception | 失败请求数 | 说明 |
|---|---|---|---:|---|
| index reload | 灵墟 · 仙途 | 0/0 | 1 | 唯一失败 `assets/video/intro-a-poster.jpg`（既有缺素材） |
| scenes.html | 灵墟 · 仙途 | 0/0 | 20 | 非首屏未预缓存图片（与 LX-INT5 持平） |
| shijing.html | 灵墟 · 后山秘境 | 0/0 | **0** | LX-INT5 为 1（`realm-v3-960.jpg`）→ 0 |
| yujian.html | 灵墟 · 云游 | 0/0 | **0** | LX-INT5 为 1（`pano/realm.jpg`）→ 0 |

首屏关键图实测（断网）：
- `index.html`：`#title-bg` 底层 `<img class="title-bg-motion ready">` 取 `assets/gate-lite-CvrmtZB1.webp`（720×405，complete=true，opacity=1）；上层 `<picture>` 内 `<img>` 取 `assets/scenes/resp/keyart-v3-a-1600.webp`（1440×810，complete=true，opacity=1）；两层均正常，无控制台错误。
- `shijing.html`：开场背景含 `assets/scenes/resp/realm-v3-960.jpg`（`sawOpeningWithRealm=true`）。
- `yujian.html`：`#cg-img` complete=true、naturalWidth=960，取 `assets/scenes/resp/realm-v3-960.jpg`；canvas 1440×900 正常。

---

## 6. 40 世节奏（`node scripts/sim-pace.mjs --runs=40`）

原始输出：`sim-pace.log`；逐世数据：`pace-40.tsv`（md5 `0d0f7f399d5cc061d2a75c52c4dad9b7`，与 LX-INT5 `pace-40.tsv` 逐字节一致）。

| 指标 | LX-INT6 | 期望（LX-INT5 口径） |
|---|---:|---:|
| 每世事件卡（中位） | **113 张** | 113 |
| 每世字数（density 口径，中位） | **22,389 字** | 22,389 |
| 纯阅读中位（450 字/分） | **49.8 分钟**（逐世中位 49.75；p10 42.5 / p90 61.7） | 49.8 |
| 含决策/转场中位 | **64.5 分钟**（逐世中位 64.45；p10 56.2 / p90 78.2） | 64.5 |

补充：去重率 99.84%（40 世共抽 4,510 张，重复 7 张）；主拍中位 57 / 余拍中位 56；决策点合计中位 168；空档年 0。K-19V 未触及事件/状态机数据，与 LX-INT5 完全一致。

---

## 7. 干净 clone 复跑

从合并提交 `f2fa558` 生成的临时 bundle（含 `lingxu/integration` 与 `deliver/K-19V` 引用）克隆到全新目录 `/workspace/clean-clone`，未复用主工作区 `node_modules`/`dist`：

- 四步构建全部 exit 0：`clean-clone/build/EXITS.txt`（npm ci / vite build / build:all / release-check）。
- `release-check` 33/33 PASS。
- 12 项门禁全部 exit 0：`clean-clone/gates/*.log` / `EXITS.txt`（汇总与 §2 一致）。
- 干净 clone 产出的 `dist` 树与主工作区逐文件 sha256 完全一致：清单整体 sha256 = `73312fa58e0bc855aa9c998f46d69155d1a7feb659307643c5d8ea5c6a7613a5`；151 文件 / 61,388,812 B。
- 说明：最终交付 bundle 在运行时树 `f2fa558` 之上仅追加本报告/push 回填的文档提交，运行时代码树未变。

---

## 8. 交付与 push 状态

交付目录：`/trae/shared/agv2_5dbbfa59293aa09707061bb1278d46233fc4af9b/LX-INT6/`

- `deliver-LX-INT6.bundle`（含 `refs/heads/lingxu/integration` 与 `refs/heads/deliver/K-19V` @ `8923f25`）
- `REPORT_INT6.md`（本文件）、`CONFLICTS6.md`
- `build/` 四步构建日志 + `EXITS.txt`
- `gates/` 12 项门禁日志 + `EXITS.txt`
- `clean-clone/` 干净 clone 四步构建 + 12 项门禁日志
- `dist-inventory.md` / `dist-inventory.json`、`dist-compare-lxint5-vs-lxint6.json`
- `page-probe.json` / `probe-summary.json` / `probe-compare.md` / `probe-compare-lxint5-vs-lxint6.json`
- `sw-offline.json` / `sw-offline-visual.json` / `sw-offline-visual-extra.json` / `sw-summary.json` / `sw-offline-compare.md`
- `sim-pace.log` / `pace-40.tsv`
- `tools/` 探针与 dist 盘点脚本
- `SHA256SUMS.txt`

未上传 dist 全量；未提交 `node_modules/`、`dist/`、根目录构建 JS（`abyss.js`/`petal2d.js`/`secret-realm.bundle.js`/`shijing.js`/`walk.js`/`yujian.js`）、token、keystore。

**push 状态**：已按约定尝试一次 `git push https://github.com/Hangee-AI/xiuxian-assist.git refs/heads/lingxu/integration:refs/heads/lingxu/integration`（token 仅作为进程环境变量传给临时 `GIT_ASKPASS` 脚本，脚本用后即删，未写入任何文件 / 报告 / `.git/config` / 日志），返回 403 后立即停手、未重试。
- 退出码：**128**
- 原始错误：`remote: Permission to Hangee-AI/xiuxian-assist.git denied to Hangee-AI.` + `The requested URL returned error: 403`
- 本地 `lingxu/integration` 已含全部提交（合流 `f2fa558` + 本报告与 push 状态回填提交），交付 bundle 已保留；待 lead 确认仓库写权限后执行 `git push origin lingxu/integration` 即可（日志：`push.log`）。
