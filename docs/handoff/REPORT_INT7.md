# REPORT_INT7 · 灵墟集成分支 LX-INT7（A-21F 经济修复合入 + 完整复跑）

- 日期：2026-12-17
- 集成分支：`lingxu/integration`
- 起点（基线）：`8ae73d5`（LX-INT6 文档收尾提交）
- 输入：A-21F `f026703`（`deliver/A-21F`；前置 `d3918fd` = A-21R）；A-21F 基于 `9a1e4f3`，合流基点为 `9a1e4f3`
- 合流提交：`da9ee76`（`Merge branch 'deliver/A-21F' into lingxu/integration`），后续仅文档回填提交（运行时代码树不变）
- 结论：A-21F 已合入；Git 文本冲突 **0**，热文件 `src/life.js`（7 处）与 `src/scenes.js`（2 处）逐处语义复核通过（见 `CONFLICTS7.md`）；12 项门禁 + `test-economy` 全 exit 0；四步构建全 exit 0，`release-check` **33/33 PASS**；40 世经济复算与 A-21F 报告**逐项一致且输出逐字节一致**；40 世 pace 四中位 113 / 21,876 / 49（48.65） / 64（63.50）；16 页探针 console error/exception 逐页持平；断网 SW 探针与 LX-INT6 持平（shijing/yujian 失败 0）；干净 clone 复跑全部通过且 dist 逐字节一致。

---

## 1. 合流结果与冲突

| 输入 | 提交 | 合入方式 | 冲突 |
|---|---|---|---|
| A-21F | `f026703`（前置 `d3918fd`） | `git merge --no-ff deliver/A-21F` → `da9ee76` | Git 文本冲突 0；热文件自动合并后逐处复核 9 处 |

冲突/热文件详情见交付目录 `CONFLICTS7.md`，摘要：
1. `src/life.js`（7 处）：`ensure()` 补 `caveKeep`；`spend()` 逐年推进 `annualTick()`；新增 `caveKeepCost()`/`maintainCave()`；新增 `hasDanAccess()` 并改 `sellPillCount()` 双轨；`annualTick()` 月俸 `lastSalaryYear` 防重；`YEAR_POOL` 卖丹 `when`；`ACTION_API` 导出 `hasDanAccess`。集成线（`9a1e4f3..8ae73d5`）虽对该文件有 466 行文案等改动，但不落在上述上下文，自动合并后逐处核对均保留。
2. `src/scenes.js`（2 处）：`panelCave()` 新增「维护洞府」行、`bindCave()` 绑定 `#cave-keep`。集成线 254 行既有改动（W4-TXT2/A-19F2/H-04W/K-19V）不重叠，合并后 UI 行与点击处理均在。
3. `src/data_actions.js`（1 处）、`src/data_recipes.js`（7 处）、`scripts/test-alchemy.mjs`（2 处）：集成线自 `9a1e4f3` 起 0 改动，直接合入。
4. `scripts/test-economy.mjs`（新增 10 用例）、`deliver/A-21F/**`、`deliver/A-21R/**`：无冲突新增。
5. 合并后运行时差异（`git diff --stat 8ae73d5 da9ee76 -- src scripts`）：**6 files changed, 169 insertions(+), 29 deletions(-)**，全树无冲突标记。

---

## 2. 全门禁复跑（最终树 `da9ee76`）

环境：Node v22.23.4，仓库 `/workspace/repo`；原始日志：交付目录 `gates/*.log`。另跑 `node --check src/life.js src/data_actions.js src/data_recipes.js src/scenes.js scripts/test-economy.mjs` → OK。

| 门禁 | 退出码 | 结果摘要 |
|---|---:|---|
| `validate-content` | 0 | `汇总：ERROR 0 · WARN 2` / 全绿 |
| `test-ledger` | 0 | `222 PASS / 0 FAIL` |
| `test-duel` | 0 | `115 PASS / 0 FAIL` |
| `test-alchemy` | 0 | `125 PASS / 0 FAIL`（含猛火折寿 4 年断言） |
| `test-shijing` | 0 | `125 PASS / 0 FAIL` |
| `test-fates` | 0 | `87 PASS / 0 FAIL` + 命格验收通过 |
| `test-codex` | 0 | `80 PASS / 0 FAIL` |
| `test-actions` | 0 | `75 PASS / 0 FAIL` + 年度行动验收通过 |
| `test-first-hour` | 0 | `PASS 88 · FAIL 0 · WARN 1`（既有 Ⅲ-7） |
| `test-endings` | 0 | `41 PASS / 0 FAIL` |
| `test-save` | 0 | `15 PASS / 0 FAIL` |
| `check-chain` | 0 | `OK 剑狱账只多一行、runs 只 +1` |
| `test-economy`（A-21F 新增回归） | 0 | `10 PASS / 0 FAIL`（月俸/卖丹/洞府维护） |

全部 12 项既有门禁口径与 LX-INT6 一致，新增 `test-economy` 全过。

---

## 3. 完整构建链（四步全部 exit 0）

| 步骤 | 命令 | 退出码 | 结果摘要 | 日志 |
|---|---|---:|---|---|
| 1 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci` | **0** | `added 423 packages in 6s` | `build/01-npm-ci.log` |
| 2 | `npx vite build` | **0** | `✓ built in 309ms`；`index-CgXnLTSG.js` 52.01 kB、`index-CPny9rXW.css` 46.61 kB、`gate-lite-CvrmtZB1.webp` 163.73 kB | `build/02-vite-build.log` |
| 3 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all` | **0** | pixelfx/abyss/backhill/secret-realm/shijing/petal/petal2d/yujian/viewer 全产出 | `build/03-build-all.log` |
| 4 | `npm run release:check` | **0** | **33 PASS / 0 FAIL** / 全部通过 | `build/04-release-check.log` |

四步退出码汇总：`build/EXITS.txt`。未运行 `publish.sh`，未部署。

---

## 4. 40 世经济复算（与 A-21F 对齐）

详见 `ECONOMY7.md`；原始：`economy-40lives.out/.tsv/.json`、`evidence-craft-economics.txt`。

- 命令：`node deliver/A-21F/sim-economy.mjs --runs=40`（seed base `20261216`）
- 复算 `economy-40lives.out` md5 = `8ca5e89b5ce8c18fecc87f87586149cd`、`.tsv` md5 = `2fb8541af18eb70b931122cc895f3b57`，与 A-21F 参考文件**逐字节一致**。

| 指标 | A-21F | LX-INT7 复算 |
|---|---:|---:|
| 宗门月俸（40 世合计） | 15,964 | **15,964** |
| 卖丹入口可用 / 实际卖出 / 到账 | 356 / 356 / 5,127 枚 | **356 / 356 / 5,127 枚** |
| 配方正年化 | 12/16 正（最佳 5.58） | **12/16 正（最佳 5.58 ≤ 13.728）** |
| 200+ 净流入 / 全世现金净流（占比） | 4,928 / 11,938（41.3%） | **4,928 / 11,938（41.3%）** |
| 死亡前灵石 p50（p10/p90） | 355（67/453） | **355（67/453）** |
| 猛火失败折寿 | 68 年 / 17 次（1.70 年/世） | **68 年 / 17 次（1.70 年/世）** |
| 洞府维护 | 79 次 / 9,292 枚 | **79 次 / 9,292 枚** |
| 对账（现金净流 vs 死前余额合计） | 11,938 vs 11,938（差 0） | **差 0** |

---

## 5. 40 世 pace（四个中位）

见 `PACE7.md`；原始 `sim-pace.log` / `pace-40.json` / `pace-40.tsv`。

| 指标（逐世中位） | LX-INT6 基线 | LX-INT7 |
|---|---:|---:|
| 每世事件卡 | **113 张** | **113 张** |
| 每世字数（density 口径） | 22,389 字 | **21,876 字** |
| 纯阅读（450 字/分） | 49.8 分钟 | **49 分钟**（精确 48.65） |
| 含决策/转场 | 64.5 分钟 | **64 分钟**（精确 63.50） |

差异来自 P0-1 `spend()` 逐年推进 `annualTick()` 后跨多年选项的中间年份随机消费顺序变化，事件抽卡路径轻微偏移；A-21F 未改事件内容与排期，事件卡中位仍 113 张。干净 clone 复跑 `pace-40.tsv` md5 一致（`ee93b8e383ce54549e2aa3efb7aaedfe`）。

---

## 6. dist 清单与体积对比

完整清单：`dist-inventory.md` / `dist-inventory.json`；对比：`dist-compare-lxint6-vs-lxint7.json`。

| 指标 | LX-INT6 | LX-INT7 | 差异 |
|---|---:|---:|---:|
| 文件数 | 151 | **151** | 0 |
| 总大小 | 61,388,812 B / 58.54 MiB | **61,391,073 B / 58.55 MiB** | **+2,261 B** |
| gzip 全量 | 39,286,636 B | **39,287,308 B** | +672 B |
| 文本（35 文件）gzip | 7,439,331 B | **7,440,003 B** | +672 B |
| 图片 | 116 个 / 31,944,173 B | **116 个 / 31,944,173 B** | 0 |

字节变化文件（仅 3 个，均为 A-21F 代码进入对应 bundle）：
- `scenes.js`：4,541,001 → 4,543,035（**+2,034 B**，含 `spend`/月俸/卖丹/洞府维护）
- `pano.js`：4,045,615 → 4,045,754（+139 B）
- `shijing.js`：3,158,638 → 3,158,726（+88 B）

---

## 7. 探针与断网

### 7.1 16 页探针（`page-probe.json` / `probe-summary.json` / `probe-compare.md`）

专用 headless Chrome 157（`--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`），1440×900。16 页 console error / exception 与 LX-INT6 逐页持平：核心页均 0/0，仅 `viewer.html` / `walk.html` 各 1 条既有 3DGS 资源缺失 console error；无新增破图。
- `shijing.html` / `yujian.html`：0 console error / 0 4xx / 0 破图（与 LX-INT6 一致）。
- `index.html`：1 个 4xx（既有缺 `assets/video/intro-a-poster.jpg`）；`scenes.html` 13 个既有缺图 404；`abyss/backhill` 各 10 个既有缺件 404。
- `dungeon.html` 2→6、`secret-realm.html` 1→22：多记录的 404 均为 `MISSING-ASSETS.md` 已登记的既有缺件（`cg_prologue.*`、场景 GLB / `assets/mega/**`），dist 文件集未新增/删除资产，差异来自本次探针 WebGL 可用、页面加载更快，在 2.5s 观察窗内走到了更深的模型加载路径；无新增 console error/exception/破图。

### 7.2 断网 SW 探针（`sw-offline.json` / `sw-offline-visual.json` / `sw-offline-visual-extra.json` / `sw-summary.json` / `sw-offline-compare.md`）

- SW 缓存 `lingxu-shell-v3`：首访 36 条 → 在线 reload 预热 37 条（与 LX-INT6 一致，关键图 6 张均在，非全量图片）。
- `serverDead=true` 真断网：`index.html` reload 标题「灵墟 · 仙途」、console error/exception 0/0、失败请求 1（既有 `intro-a-poster.jpg`）；`shijing.html`、`yujian.html` 标题正常、0 console error、**0 失败请求**；`scenes.html` 20 个非首屏图失败（与 LX-INT6 持平）。
- 首屏关键图：`index.html` 底层 `gate-lite-CvrmtZB1.webp`（720×405）+ 上层 `keyart-v3-a-1600.webp`（1440×810）均 complete；`shijing.html` `#opening` 背景 `realm-v3-960.jpg`（`sawOpeningWithRealm=true`）；`yujian.html` `#cg-img` complete/naturalWidth=960，canvas 1440×900 正常。

---

## 8. 干净 clone 复跑

从 `da9ee76` 生成的临时 bundle（含 `lingxu/integration` 与 `deliver/A-21F` 引用）克隆到全新目录 `/workspace/clean-clone`，未复用主工作区 `node_modules`/`dist`：

- 四步构建全部 exit 0：`clean-clone/build/EXITS.txt`（npm ci / vite build / build:all / release-check），`release-check` 33/33 PASS。
- 12 项门禁 + `test-economy` 全部 exit 0：`clean-clone/gates/EXITS.txt`。
- 40 世经济复算输出与主工作区、A-21F 逐字节一致（`economy-40lives.out` md5 `8ca5e89b5ce8c18fecc87f87586149cd`）。
- 40 世 pace `pace-40.tsv` md5 一致（`ee93b8e383ce54549e2aa3efb7aaedfe`）。
- 干净 clone 产出的 `dist` 树与主工作区逐文件 sha256 完全一致：清单整体 sha256 = `a660adcd72ec0520d6cccd3a9934fed01ef3d67f72b5b0a4a3c276cb5730f7be`；151 文件 / 61,391,073 B（`clean-clone/dist-compare.json`）。

---

## 9. 交付与 push 状态

交付目录：`/trae/shared/agv2_5dbbfa59293aa09707061bb1278d46233fc4af9b/LX-INT7/`

- `deliver-LX-INT7.bundle`（含 `refs/heads/lingxu/integration` 与 `refs/heads/deliver/A-21F` @ `f026703`）
- `REPORT_INT7.md`、`CONFLICTS7.md`、`ECONOMY7.md`、`PACE7.md`
- `economy-40lives.out/.tsv/.json`、`evidence-craft-economics.txt`
- `build/` 四步构建日志 + `EXITS.txt`
- `gates/` 12 项门禁 + `test-economy` 日志 + `EXITS.txt`
- `clean-clone/` 干净 clone 构建/门禁/经济/pace/dist 对比
- `dist-inventory.md/.json`、`dist-compare-lxint6-vs-lxint7.json`
- `page-probe.json` / `probe-summary.json` / `probe-compare.md` / `probe-compare-lxint6-vs-lxint7.json`
- `sw-offline.json` / `sw-offline-visual.json` / `sw-offline-visual-extra.json` / `sw-summary.json` / `sw-offline-compare.md`
- `sim-pace.log` / `pace-40.json` / `pace-40.tsv` / `sim-pace-baseline.log` / `pace-40-baseline.*`
- `tools/` 探针与 dist 盘点脚本
- `SHA256SUMS.txt`

未上传 dist 全量；未提交 `node_modules/`、`dist/`、根目录构建 JS、token、keystore。

**push 状态**：已按约定尝试一次 `git push https://github.com/Hangee-AI/xiuxian-assist.git refs/heads/lingxu/integration:refs/heads/lingxu/integration`（token 仅作为进程环境变量传给临时 `GIT_ASKPASS` 脚本，脚本用后即删，未写入任何文件 / 报告 / `.git/config` / 日志），返回 403 后立即停手、未重试。
- 退出码：**128**
- 原始错误：`remote: Permission to Hangee-AI/xiuxian-assist.git denied to Hangee-AI.` + `The requested URL returned error: 403`
- 本地 `lingxu/integration` 已含全部提交（合流 `da9ee76` + 报告/冲突文档 `8090c8c` + 本 push 状态回填提交），交付 bundle 已保留；待 lead 确认仓库写权限后执行 `git push origin lingxu/integration` 即可（日志：`push.log`）。
