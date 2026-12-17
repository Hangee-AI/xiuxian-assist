# REPORT_INT9 · 灵墟集成分支 LX-INT9（H-05B 后山 3D 画质 + H-04Y 结局图接入 + 可玩包重打）

- 日期：2026-12-17
- 集成分支：`lingxu/integration`
- 起点（基线）：`7a34b2b`（LX-INT8）
- 输入：
  - H-05B `b1cbd51`（`deliver/H-05B`；`7a34b2b..b1cbd51`，改 `src/shijing.js` / `src/shijing/fx.js` / `src/shijing/backmount.js`）
  - H-04Y `5a9e059`（`deliver/H-04Y`；含 H-04X `7864fd3`，改 `src/scenes.js` / `scenes.html`，新增 `public/assets/endings/` 8 图）
- 合流提交：`ad41935`（H-05B）→ `3a9bea6`（H-04Y）
- 结论：两次合流 Git 文本冲突 **0**，热文件逐处复核通过（`CONFLICTS9.md`）；12 项门禁 + `test-economy` 全 exit 0；四步构建全 exit 0、`release-check` **33/33 PASS**；40 世 economy 与 pace 与 LX-INT8 **逐字节一致**；16 页探针 console error/exception 逐页持平；断网 SW 三入口与 LX-INT8 持平；干净 clone 复跑全部通过且 dist 逐文件 sha256 一致；已重打 `lingxu-playable.zip`（159 运行文件 + `START.md`）。

---

## 1. 合流结果与冲突

| 输入 | 提交 | 合入方式 | 冲突 |
|---|---|---|---|
| H-05B | `b1cbd51`（`002cb59`→`b1cbd51`） | `git merge --no-ff` → `ad41935` | Git 文本冲突 0 |
| H-04Y | `5a9e059`（`7864fd3`→`65ffb3b`→`5a9e059`） | `git merge --no-ff` → `3a9bea6` | Git 文本冲突 0；热文件 `src/scenes.js` 自动合并后逐处复核 |

冲突/热文件详情见交付目录 `CONFLICTS9.md`，摘要：
1. `src/scenes.js`（H-04Y +116 / −5）：新增 `ENDING_CGS`/`ENDING_FAMILY`/`endingBanner`/`markEndingCg`、`openCodex` 结局四族图鉴、`panelTribulation` 雷落定局/成功预告、`showDeparture`/`showDeath` 接入、`bindCodex` 入口；与集成线 A-21F（`panelCave`/`bindCave`、`#cave-keep`）、A-22F（`restoreFromLink`/`importSaveText`/`panelArchive`/`bindArchive`/`panelSaves` + `mergeSidecars`）位置不重叠，合并后逐处均在。
2. `scenes.html`（+45）：仅 H-04Y 结局 CG 样式；集成线自 `7ea5af1` 起 0 改动。
3. `src/shijing.js` / `src/shijing/fx.js` / `src/shijing/backmount.js`（H-05B）：集成线 0 改动，直接合入；`fx.js` 同时被 `src/yujian/world.js` 复用，`dist/yujian.js` 联动 +1,011 B。
4. `public/assets/endings/*` 8 张图、`docs/handoff/REPORT_H-05.md`、`REPORT_H-04X.md`、`REPORT_H-04Y.md`、`docs/art/gen/h04x/**`、`scripts/art/build-h04x.py`、`verify-h04x.mjs`：无冲突新增。
5. 合计运行时差异：`git diff --stat 7a34b2b 3a9bea6 -- src scenes.html` = **5 files changed, 243 insertions(+), 32 deletions(-)**；全树无冲突标记。

---

## 2. 全门禁复跑（合流树 `3a9bea6`）

环境：Node v22.23.4，仓库 `/workspace/repo`；原始日志：交付目录 `gates/*.log`。`node --check` 4 个修改源码文件全过。

| 门禁 | 退出码 | 结果摘要 |
|---|---:|---|
| `validate-content` | 0 | `ERROR 0 · WARN 2` / 全绿 |
| `test-ledger` | 0 | `222 PASS / 0 FAIL` |
| `test-duel` | 0 | `115 PASS / 0 FAIL` |
| `test-alchemy` | 0 | `125 PASS / 0 FAIL` |
| `test-shijing` | 0 | `125 PASS / 0 FAIL`（含 H-05B 画质改动） |
| `test-fates` | 0 | `87 PASS / 0 FAIL` + 命格验收通过 |
| `test-codex` | 0 | `80 PASS / 0 FAIL` |
| `test-actions` | 0 | `75 PASS / 0 FAIL` + 年度行动验收通过 |
| `test-first-hour` | 0 | `PASS 88 · FAIL 0 · WARN 1`（既有 Ⅲ-7） |
| `test-endings` | 0 | `41 PASS / 0 FAIL` |
| `test-save` | 0 | `15 PASS / 0 FAIL` |
| `check-chain` | 0 | `OK 剑狱账只多一行、runs 只 +1` |
| `test-economy`（附加） | 0 | `10 PASS / 0 FAIL` |

12 项既有门禁口径与 LX-INT8 一致。

---

## 3. 完整构建链（四步全部 exit 0）

| 步骤 | 命令 | 退出码 | 结果摘要 | 日志 |
|---|---|---:|---|---|
| 1 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci` | **0** | `added 423 packages in 6s` | `build/01-npm-ci.log` |
| 2 | `npx vite build` | **0** | `✓ built in 325ms`；`index-BJoddCXy.js` 55.87 kB、`index-CPny9rXW.css` 46.61 kB、`gate-lite-CvrmtZB1.webp` 163.73 kB | `build/02-vite-build.log` |
| 3 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all` | **0** | pixelfx/abyss/backhill/secret-realm/shijing/petal/petal2d/yujian/viewer 全产出 | `build/03-build-all.log` |
| 4 | `npm run release:check` | **0** | **33 PASS / 0 FAIL** / 全部通过 | `build/04-release-check.log` |

四步退出码汇总：`build/EXITS.txt`。未运行 `publish.sh`，未部署。

---

## 4. 40 世经济与 pace 对比（逐字节一致）

详见 `ECONOMY9.md` / `PACE9.md`；原始：`economy-40lives.out/.tsv/.json/.stdout`、`sim-pace.log`、`pace-40.json/.tsv`。

- 经济：`node deliver/A-21F/sim-economy.mjs --runs=40 --out=…`（seed base `20261216`）
  - `.out` md5 = `8ca5e89b5ce8c18fecc87f87586149cd`、`.tsv` md5 = `2fb8541af18eb70b931122cc895f3b57`，与 LX-INT8 **逐字节一致**。
  - 关键指标不变：宗门月俸 15,964 枚；卖丹入口 356/356/到账 5,127 枚；配方正年化 12/16；200+ 净流入占全世净流 41.3%；死亡前灵石 p50 355（67/453）；猛火折寿 68 年 / 17 次；洞府维护 79 次 / 9,292 枚；对账差 0。
- 节奏：`node scripts/sim-pace.mjs --runs=40 --json=… --tsv=…`
  - `pace-40.tsv` md5 = `ee93b8e383ce54549e2aa3efb7aaedfe`、`pace-40.json` md5 = `4c334e3f3b40a8dd2cc54c3bbbe5404c`，与 LX-INT8 **逐字节一致**。
  - 中位：每世事件卡 **113** 张；字数 **21,876**；纯阅读 **49 分钟**（48.65）；含决策/转场 **64 分钟**（63.50）。
- 结论：两输入均未触及 `src/life.js` / 随机消费与结算路径，economy 与 pace 均无漂移。

---

## 5. dist 清单与体积对比

完整清单：`dist-inventory.md` / `dist-inventory.json`；对比：`dist-compare-lxint8-vs-lxint9.json`。

| 指标 | LX-INT8 | LX-INT9 | 差异 |
|---|---:|---:|---:|
| 文件数 | 151 | **159** | **+8** |
| 总大小 | 61,404,715 B / 58.56 MiB | **63,963,965 B / 61.00 MiB** | **+2,559,250 B** |
| gzip 全量 | 39,291,673 B | **41,808,989 B** | +2,517,316 B |
| 图片 | 116 个 / 31,944,173 B | **124 个 / 34,491,402 B** | +8 个 / +2,547,229 B |
| 文本（35 文件）gzip | 7,444,368 B | 7,448,396 B | +4,028 B |

变更文件（+8 新增 + 4 变化，无删除）：
- 新增 `assets/endings/ending-{ascend,passing,fall,retire}-v1{,-portrait}.jpg`：8 个 / **2,547,229 B**（H-04Y / H-04X）
- `scenes.js`：4,552,264 → 4,557,692（**+5,428 B**）
- `scenes.html`：233,681 → 236,976（**+3,295 B**）
- `shijing.js`：3,158,828 → 3,161,115（**+2,287 B**）
- `yujian.js`：657,015 → 658,026（**+1,011 B**，复用 `shijing/fx.js` 导致）
- 合计增量 2,547,229 + 5,428 + 3,295 + 2,287 + 1,011 = **2,559,250 B**，与总差值吻合。

---

## 6. 探针与断网

### 6.1 16 页探针（`page-probe.json` / `probe-summary.json` / `probe-compare.md` / `probe-compare-lxint8-vs-lxint9.json`）

headless Chrome 157（`--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`），1440×900。16 页 console error / exception / 破图与 LX-INT8 **逐页持平**：总 console error 2（仅 `viewer.html` / `walk.html` 各 1 条既有 3DGS 资源缺失）、exception 0、破图 0。
- `shijing.html` / `yujian.html`：0 console error / 0 exception / 0 4xx / 0 破图。
- `index.html` 1 个既有 4xx（`assets/video/intro-a-poster.jpg`）；`scenes.html` 13 个既有缺图 404；`abyss/backhill` 各 10；`dungeon` 6；`panorama` 3；`model`/`viewer`/`walk` 各 1；`灵墟/jindeng/petal3d` 为 404 页（既有不含）。
- `secret-realm.html` 4xx 18→1（仅剩既有缺件 `assets/models/heromask-lite.glb`，其余既有缺件本次未再触发；无 console error/exception/破图，非新增回归）。

### 6.2 断网 SW 探针（`sw-offline.json` / `sw-offline-visual.json` / `sw-offline-visual-extra2.json` / `sw-summary.json` / `sw-offline-compare.md` / `sw-offline-compare.json`）

- SW 缓存 `lingxu-shell-v3`：首访 **36** 条 → 在线 reload 预热 **37** 条（与 LX-INT8 一致）。
- `serverDead=true` 真断网，三入口：
  - `index.html` reload 标题「灵墟 · 仙途」、console error/exception 0/0、失败请求 1（既有 `intro-a-poster.jpg`）；
  - `shijing.html` 标题「灵墟 · 后山秘境」、0 console error、**0 失败请求**；
  - `yujian.html` 标题「灵墟 · 云游」、0 console error、**0 失败请求**；
  - `scenes.html` 20 个非首屏图失败（与 LX-INT8 持平）。
- 首屏关键图：`index.html` 底层 `gate-lite-CvrmtZB1.webp`（720×405）+ 上层 `keyart-v3-a-1600.webp`（1440×810）均 complete/opacity=1；`shijing.html` `#opening` 背景正常（`sawOpeningWithRealm=true`）；`yujian.html` `#cg-img` complete/naturalWidth=960，canvas 1440×900 正常。
- 注：`sw-visual-extra` 首跑上层 keyart `opacity` 瞬时采到 `0`，复跑为 `1`（图片 complete/尺寸正常），属入场过渡采样时序，不是回归（与 LX-INT8 同现象）。

---

## 7. 干净 clone 复跑

从合流树 `3a9bea6` 生成临时 bundle（含 `lingxu/integration` 与 `h05b` / `h04y` 引用），克隆到全新目录 `/workspace/work/lxint9/clean-clone/repo`，未复用主工作区 `node_modules` / `dist`：

- 四步构建全部 exit 0：`clean-clone/build/EXITS.txt`，`release-check` **33/33 PASS**。
- 12 项门禁 + `test-economy` 全部 exit 0：`clean-clone/gates/EXITS.txt`。
- 40 世 economy 与 pace 与主工作区、LX-INT8 逐字节一致（md5 同上）。
- 干净 clone 产出的 `dist` 与主工作区逐文件 sha256 完全一致（0 差异）：159 文件 / 63,963,965 B，清单整体 sha256 = `9ae94a08db45c224bb72fc7292a421f1ed83d05a14ea4a8bff9bf83363934633`（`clean-clone/dist-compare.json`）。

---

## 8. 重打 `lingxu-playable.zip`

- 路径：`/workspace/lingxu-playable.zip`（覆盖旧包；同时留档于交付目录）
- 体积：**41,872,421 B / 39.93 MiB**（上一版 K-19W 为 39,291,161 B / 37.47 MiB，+2,581,260 B）
- `SHA256(lingxu-playable.zip)` = `14edef0436460a422aac21321fc662b560c19498d85ae28750dd60f50e79e7a5`
- 解压后：**63,968,833 B / 61.01 MiB**，**160 个文件**（159 个 dist 运行文件 + 更新后的 `START.md`）
- 包内结构：顶层 `lingxu-playable/`，含 `START.md` + 完整 `dist/`（含新增 `assets/endings/` 8 张结局 CG）；不含源码、`.git`、`node_modules`、source map、锁文件、文档脚本、token/keystore。
- 校验：`unzip -t` 无错误；解压后 159 个运行文件与主工作区 `dist/` 逐字节一致（0 差异）。
- `START.md` 已更新：文件数 159、构建口径 LX-INT9、后山 `?q=high|mid|low` 画质档、结局/大限/图鉴 CG 说明。

---

## 9. 交付与 push 状态

交付目录：`/trae/shared/agv2_667baf32a7fa01710c4b0d46f505e2dca1b587be/LX-INT9/`

- `deliver-LX-INT9.bundle`（含 `refs/heads/lingxu/integration` 与 `refs/heads/deliver/H-05B` @ `b1cbd51`、`refs/heads/deliver/H-04Y` @ `5a9e059`）
- `REPORT_INT9.md`、`CONFLICTS9.md`、`ECONOMY9.md`、`PACE9.md`
- `lingxu-playable.zip`、`START.md`
- `economy-40lives.out/.tsv/.json/.stdout`、`sim-pace.log`、`pace-40.json`、`pace-40.tsv`
- `build/` 四步构建日志 + `EXITS.txt`
- `gates/` 12 项门禁 + `test-economy` 日志 + `EXITS.txt`
- `clean-clone/` 干净 clone 构建/门禁/经济/pace/dist 对比
- `dist-inventory.md` / `dist-inventory.json`、`dist-compare-lxint8-vs-lxint9.json`
- `probe/`（`page-probe.json` / `probe-summary.json` / `probe-compare.md` / `probe-compare-lxint8-vs-lxint9.json` / `probe-run.log`）
- `sw/`（`sw-offline.json` / `sw-offline-visual.json` / `sw-offline-visual-extra2.json` / `sw-summary.json` / `sw-offline-compare.md` / `sw-offline-compare.json` + 运行日志）
- `tools/` 探针与 dist 盘点脚本
- `SHA256SUMS.txt`

未上传 dist 全量；未提交 `node_modules/`、`dist/`、根目录构建 JS、token、keystore。

**push 状态**：已按约定尝试一次 `git push origin refs/heads/lingxu/integration:refs/heads/lingxu/integration`（token 仅作为进程环境变量传给临时 `GIT_ASKPASS` 脚本，脚本用后即删，未写入任何文件 / 报告 / `.git/config` / 日志），返回 403 后立即停手、未重试。
- 退出码：**128**
- 原始错误：`remote: Permission to Hangee-AI/xiuxian-assist.git denied to Hangee-AI.` + `The requested URL returned error: 403`
- 本地 `lingxu/integration` 已含全部提交（合流 `ad41935` / `3a9bea6` + 报告/冲突文档 `e3cec34` + push 状态回填提交），交付 bundle 已保留；待 lead 确认仓库写权限后执行 `git push origin lingxu/integration` 即可（日志：`push.log`）。
