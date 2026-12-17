# REPORT_INT10 · 灵墟集成分支 LX-INT10（H-06 程序化音效 + 可玩包重打）

- 日期：2026-12-17
- 集成分支：`lingxu/integration`
- 起点（基线）：`3a9bea6`（LX-INT9 合流树；实际分支尖端 `0803351` 仅含 LX-INT9 报告 / 冲突文档两个提交，运行时代码与 `3a9bea6` 相同）
- 输入：H-06 `6cb19e1`（`deliver/H-06`；`7a34b2b..6cb19e1`，改 `src/audio.js` / `src/audio-bus.js` / `src/scenes.js` / `src/main.js` / `src/pano.js` / `scenes.html`）
- 合流提交：`309265c`（Merge deliver/H-06 into lingxu/integration）
- 结论：合流 Git 文本冲突 **0**、改动行段重叠 **0**（`CONFLICTS10.md`）；12 项门禁 + `test-economy` 全 exit 0；四步构建全 exit 0、`release-check` **33/33 PASS**；dist 159 文件不变，仅代码/HTML 变化 **+56,079 B**、**0 个音频文件**；40 世 economy 与 pace 与 LX-INT9 **逐字节一致**；16 页探针 16/16 页与 LX-INT9 逐项持平；断网 SW 核心指标与 LX-INT9 逐项一致；干净 clone 复跑全部通过且 dist 逐文件 sha256 一致；已重打 `/workspace/lingxu-playable.zip`（160 文件 = 159 运行文件 + `START.md`）。

---

## 1. 合流结果与冲突

| 输入 | 提交 | 合入方式 | 冲突 |
|---|---|---|---|
| H-06 | `6cb19e1`（切自 `7a34b2b` / LX-INT8） | `git merge --no-ff` → `309265c` | Git 文本冲突 0；热文件逐处复核 |

冲突 / 热文件详情见交付目录 `CONFLICTS10.md`，摘要：
1. 6 个文件均为 H-06 改动：`src/audio.js`（+194/−4）、`src/audio-bus.js`（+33/−6）、`src/main.js`（+38/−3）、`src/pano.js`（+4/−25）、`src/scenes.js`（+67/−14）、`scenes.html`（+5/−0）。
2. 集成线自 `7a34b2b` 起对 `src/audio.js` / `src/audio-bus.js` / `src/main.js` / `src/pano.js` 为 0 改动；`src/scenes.js` / `scenes.html` 含 H-04Y / A-21F / A-22F 改动，但与 H-06 改动行段**无交集**（`scenes.js` 25 段 vs 11 段、`scenes.html` 1 段 vs 1 段，交集 0）。
3. H-04Y 结局 CG / 图鉴 / 渡劫 / 大限接入与 A-21F 洞府、A-22F 存档侧键全部保留；H-06 在 `showDeparture` / `showDeath` 的结局音效与 H-04Y 结局头图共存。
4. `git diff --stat 0803351 309265c` = **6 files changed, 341 insertions(+), 52 deletions(-)**，与 H-06 自身改动一致；全树无冲突标记；`node --check` 5 个 JS 全过。
5. 未改 `src/life.js`、`src/save-keys.js`、`src/saves.js`、`index.html`、`package.json`、`package-lock.json`；0 音频文件、0 新依赖。

---

## 2. 全门禁复跑（合流树 `309265c`）

环境：Node v22.23.4，仓库 `/workspace/repo`；原始日志：交付目录 `gates/*.log`。

| 门禁 | 退出码 | 结果摘要 |
|---|---:|---|
| `validate-content` | 0 | `ERROR 0 · WARN 2` / 全绿 |
| `test-ledger` | 0 | `222 PASS / 0 FAIL` |
| `test-duel` | 0 | `115 PASS / 0 FAIL` |
| `test-alchemy` | 0 | `125 PASS / 0 FAIL` |
| `test-shijing` | 0 | `125 PASS / 0 FAIL` |
| `test-fates` | 0 | `87 PASS / 0 FAIL` + 命格验收通过 |
| `test-codex` | 0 | `80 PASS / 0 FAIL` |
| `test-actions` | 0 | `75 PASS / 0 FAIL` + 年度行动验收通过 |
| `test-first-hour` | 0 | `PASS 88 · FAIL 0 · WARN 1`（既有 Ⅲ-7） |
| `test-endings` | 0 | `41 PASS / 0 FAIL` |
| `test-save` | 0 | `15 PASS / 0 FAIL` |
| `check-chain` | 0 | `OK 剑狱账只多一行、runs 只 +1` |
| `test-economy`（附加） | 0 | `10 PASS / 0 FAIL` |

`gates/EXITS.txt` 记录 13 项退出码全 0。

---

## 3. 完整构建链（四步全部 exit 0）

| 步骤 | 命令 | 退出码 | 结果摘要 | 日志 |
|---|---|---:|---|---|
| 1 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci` | **0** | `added 423 packages in 7s` | `build/01-npm-ci.log` |
| 2 | `npx vite build` | **0** | `✓ built in 395ms`；14 modules；`assets/index-CzhXYK_N.js`（79,682 B）、`assets/index-CPny9rXW.css`（46.61 kB）、`gate-lite-CvrmtZB1.webp` | `build/02-vite-build.log` |
| 3 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all` | **0** | pixelfx / abyss / backhill / secret-realm / shijing / petal / petal2d / yujian / viewer 全产出 | `build/03-build-all.log` |
| 4 | `npm run release:check` | **0** | **33 PASS / 0 FAIL** / 全部通过 | `build/04-release-check.log` |

四步退出码汇总：`build/EXITS.txt`。未运行 `publish.sh`，未部署。

---

## 4. 40 世经济与 pace 对比（逐字节一致）

详见 `ECONOMY10.md` / `PACE10.md`；原始：`economy-40lives.out/.tsv/.json/.stdout`、`sim-pace.log`、`pace-40.json/.tsv`。

- 经济：`node deliver/A-21F/sim-economy.mjs --runs=40 --out=…`（seed base `20261216`）
  - `.out` md5 = `8ca5e89b5ce8c18fecc87f87586149cd`、`.tsv` md5 = `2fb8541af18eb70b931122cc895f3b57`，与 LX-INT9 **逐字节一致**（`cmp` exit 0）。
  - `.json` 仅 `generatedAt` 时间戳不同，其余数据一致。
  - 关键指标不变：宗门月俸 15,964 枚；卖丹入口 356/356/到账 5,127 枚；配方正年化 12/16；200+ 净流入占全世净流 41.3%；死亡前灵石 p50 355（67/453）；猛火折寿 68 年 / 17 次；洞府维护 79 次 / 9,292 枚；对账差 0。
- 节奏：`node scripts/sim-pace.mjs --runs=40 --json=… --tsv=…`
  - `pace-40.tsv` md5 = `ee93b8e383ce54549e2aa3efb7aaedfe`、`pace-40.json` md5 = `4c334e3f3b40a8dd2cc54c3bbbe5404c`，与 LX-INT9 **逐字节一致**（`cmp` exit 0）。
  - 中位：每世事件卡 **113** 张；字数 **21,876**；纯阅读 **49 分钟**（48.65）；含决策/转场 **64 分钟**（63.50）。
- 结论：H-06 仅改程序化音频合成与设置联动，未触及 `src/life.js` / 随机消费与结算路径，economy 与 pace 均无漂移。

---

## 5. dist 清单与体积对比

完整清单：`dist-inventory.md` / `dist-inventory.json`；对比：`dist-compare-lxint9-vs-lxint10.json`。

| 指标 | LX-INT9 | LX-INT10 | 差异 |
|---|---:|---:|---:|
| 文件数 | 159 | **159** | **0** |
| 总大小 | 63,963,965 B / 61.00 MiB | **64,020,044 B / 61.05 MiB** | **+56,079 B（+54.77 KiB）** |
| gzip 全量 | 41,808,989 B | **41,825,069 B** | +16,080 B |
| 图片 | 124 个 / 34,491,402 B | **124 个 / 34,491,402 B** | 0 / 0 |
| 音频文件（mp3/wav/ogg/webm/m4a/flac） | 0 | **0** | 0 |

变更明细（+1 新增 / −1 旧 hash 文件 / 8 变化，0 删除图片）：
- `assets/index-CzhXYK_N.js` 新增 79,682 B，`assets/index-BJoddCXy.js` 移除 64,376 B（vite 入口 hash 更新，净 +15,306 B）
- `pano.js`：4,045,901 → 4,062,595（**+16,694 B**）
- `scenes.js`：4,557,692 → 4,569,971（**+12,279 B**）
- `backhill.js`：1,527,765 → 1,537,085（**+9,320 B**，复用 `src/audio.js`）
- `abyss.js` / `petal-2d.js` / `secret-realm.js`：各 **+587 B**（复用 `src/audio-bus.js`）
- `scenes.html`：236,976 → 237,382（**+406 B**）
- `petal2d.js`：76,987 → 77,300（**+313 B**）
- 合计 +56,079 B 与总差值吻合；全部为 JS / HTML 代码增量，**未新增任何音频文件或图片素材**。
- 说明：H-06 自身 6 文件源码增量 341+/52−，经 vite / esbuild 打包并联动复用 `audio.js` / `audio-bus.js` 的 backhill / abyss / petal / secret-realm 产物后，dist 总增量为 56,079 B（约 55 KiB），符合「纯代码、无音频文件」预期。

---

## 6. 探针与断网

### 6.1 16 页探针（`probe/page-probe.json` / `probe-summary.json` / `probe-compare.md` / `probe-compare-lxint9-vs-lxint10.json`）

headless Chrome 157（`--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`），1440×900。16 页 console error / exception / 4xx / 破图 / 标题与 LX-INT9 **逐项一致（16/16 页 0 差异）**：总 console error 2（仅 `viewer.html` / `walk.html` 各 1 条既有 3DGS 资源缺失）、exception 0、破图 0。
- `shijing.html` / `yujian.html`：0 console error / 0 exception / 0 4xx / 0 破图。
- `index.html` 1 个既有 4xx（`assets/video/intro-a-poster.jpg`）；`scenes.html` 13 个既有缺图 404；`abyss/backhill` 各 10；`dungeon` 6；`panorama` 3；`model`/`viewer`/`walk` 各 1；`secret-realm.html` 1 个既有缺件；`灵墟/jindeng/petal3d` 为 404 页（既有不含）。

### 6.2 断网 SW 探针（`sw/sw-offline.json` / `sw-offline-visual.json` / `sw-offline-visual-extra*.json` / `sw-summary.json` / `sw-offline-compare.md` / `sw-offline-compare.json`）

- SW 缓存 `lingxu-shell-v3`：首访 **36** 条 → 在线 reload 预热 **37** 条（与 LX-INT9 一致）。
- `serverDead=true` 真断网，入口：
  - `index.html` reload 标题「灵墟 · 仙途」、console error/exception 0/0、失败请求 1（既有 `intro-a-poster.jpg`）；
  - `shijing.html` 标题「灵墟 · 后山秘境」、0 console error、**0 失败请求**；
  - `yujian.html` 标题「灵墟 · 云游」、0 console error、**0 失败请求**；
  - `scenes.html` 20 个非首屏图失败（与 LX-INT9 持平）。
- 首屏关键图：`index.html` 底层 `gate-lite-CvrmtZB1.webp`（720×405）+ 上层 `keyart-v3-a-1600.webp`（1440×810）完成加载；`shijing.html` `#opening` 背景正常（`sawOpeningWithRealm=true`）；`yujian.html` `#cg-img` complete/naturalWidth=960，canvas 1440×900 正常。
- 注：`sw-offline-visual-extra*.json` 2.5s 采样时 keyart `img.className=ready` 但 `opacity` 瞬态为 0（与 LX-INT9 首跑同现象）；6s 复测 `sw/title-check.json` 为 `ready` / `opacity=1`，属入场过渡采样时序，非回归。

---

## 7. 干净 clone 复跑

从合流树 `309265c` 生成临时 bundle（含 `lingxu/integration` 与 `deliver/H-06`），克隆到全新目录 `/workspace/work/lxint10/clean-clone/repo`，未复用主工作区 `node_modules` / `dist`：

- 四步构建全部 exit 0：`clean-clone/build/EXITS.txt`，`release-check` **33/33 PASS**。
- 12 项门禁 + `test-economy` 全部 exit 0：`clean-clone/gates/EXITS.txt`。
- 40 世 economy 与 pace 与主工作区、LX-INT9 逐字节一致（md5 同上）。
- 干净 clone 产出的 `dist` 与主工作区逐文件 sha256 完全一致（0 差异）：159 文件 / 64,020,044 B，清单整体 sha256 = `e0f375b51ec11c049667686f17f3851871e3827841abc04efb4d0235c1ec79bc`（`clean-clone/dist-compare.json`）。

---

## 8. 重打 `lingxu-playable.zip`

- 路径：`/workspace/lingxu-playable.zip`（覆盖旧包；同时留档于交付目录）
- 体积：**41,888,559 B / 39.95 MiB**（上一版 LX-INT9 为 41,872,421 B / 39.93 MiB，**+16,138 B**）
- `SHA256(lingxu-playable.zip)` = `bf69f0901ac691f0d8a2321917daeb07027b15488d2e3942c8d37d8a1db0899a`
- 解压后：**64,025,706 B / 61.06 MiB**，**160 个文件**（159 个 dist 运行文件 + 更新后的 `START.md`）
- 包内结构：顶层 `lingxu-playable/`，含 `START.md` + 完整 `dist/`；不含源码、`.git`、`node_modules`、source map、锁文件、文档脚本、token/keystore。
- 校验：`unzip -t` 无错误；解压后 159 个运行文件与主工作区 `dist/` 逐字节一致（0 差异）。
- `START.md` 已更新：构建口径 LX-INT10、159 文件 / 0 音频文件、H-06 程序化音景说明（首次手势启用、设置音效音量与静音、`lingxu.audio.v1`）。

### 相对上一版差异三行

1. 合并 H-06 程序化音景（6 文件，341+/52−；0 音频文件；新增独立音效音量 / 静音 `lingxu.audio.v1` 与设置面板联动）。
2. dist 仍 159 文件、图片 124 个不变，总大小 +56,079 B（+54.77 KiB），仅 JS / HTML 代码变化（index hash、scenes.js、pano.js、backhill.js 等联动）。
3. 可玩包 41,888,559 B（较 LX-INT9 +16,138 B），SHA256 `bf69f0901ac691f0d8a2321917daeb07027b15488d2e3942c8d37d8a1db0899a`，`START.md` 更新音效说明。

---

## 9. 交付与 push 状态

交付目录：`/trae/shared/agv2_667baf32a7fa01710c4b0d46f505e2dca1b587be/LX-INT10/`

- `deliver-LX-INT10.bundle`（含 `refs/heads/lingxu/integration` 与 `refs/heads/deliver/H-06` @ `6cb19e1`）
- `REPORT_INT10.md`、`CONFLICTS10.md`、`ECONOMY10.md`、`PACE10.md`
- `lingxu-playable.zip`、`START.md`
- `economy-40lives.out/.tsv/.json/.stdout`、`sim-pace.log`、`pace-40.json`、`pace-40.tsv`
- `build/` 四步构建日志 + `EXITS.txt`
- `gates/` 12 项门禁 + `test-economy` 日志 + `EXITS.txt`
- `clean-clone/` 干净 clone 构建 / 门禁 / 经济 / pace / dist 对比
- `dist-inventory.md` / `dist-inventory.json`、`dist-compare-lxint9-vs-lxint10.json`
- `probe/`（`page-probe.json` / `probe-summary.json` / `probe-compare.md` / `probe-compare-lxint9-vs-lxint10.json` / `probe-run.log`）
- `sw/`（`sw-offline.json` / `sw-offline-visual.json` / `sw-offline-visual-extra.json` / `sw-offline-visual-extra2.json` / `sw-offline-visual-extra3.json` / `title-check.json` / `sw-summary.json` / `sw-offline-compare.md` / `sw-offline-compare.json` + 运行日志）
- `tools/` 探针与 dist 盘点脚本
- `SHA256SUMS.txt`

未上传 dist 全量；未提交 `node_modules/`、`dist/`、token、keystore。

**push 状态**：已按约定尝试一次 `git push origin refs/heads/lingxu/integration:refs/heads/lingxu/integration`（token 仅作为进程环境变量传给临时 `GIT_ASKPASS` 脚本，用后即删，未写入任何文件 / 报告 / `.git/config` / 日志），返回 **403** 后立即停手、未重试。
- 退出码：**128**
- 原始错误：`remote: Permission to Hangee-AI/xiuxian-assist.git denied to Hangee-AI.` + `The requested URL returned error: 403`
- 本地 `lingxu/integration` 已含全部提交（合流 `309265c` + 报告/冲突文档 `6faa8b9` + push 状态回填提交），交付 bundle 已保留；待 lead 确认仓库写权限后执行 `git push origin lingxu/integration` 即可（日志：`push.log`）。
