# REPORT_INT12 · 灵墟集成分支 LX-INT12（W5 第 1 批合流 + 破境试炼 + 可玩包重打）

- 日期：2026-12-17
- 集成分支：`lingxu/integration`
- 起点（基线）：`56e379d`（LX-INT11，已在远端）
- 合并终点（代码）：`23f7651`（`Merge deliver/I-03 (e783f47) into lingxu/integration`）
- 输入（按序）：`W5-C1a @ 541cea1` → `E-14 @ 791e6f1` → `E-15 @ 90c7d76` → `E-16 @ c130c6c` → `W5-C1b @ 0f97818` → `P-21 @ 364e431`；另合 `I-03 @ e783f47`
- 结论摘要：**7 个分支全部 0 冲突合入**；合并树实测 **EVENTS = 687（唯一 687 / 重复 0）**，与 637 + 50 吻合、无 id 撞车；12 项门禁 + `test-economy` + `test-breaking` **全 exit 0**；四步构建全 exit 0、`release-check` **33/33 PASS**；dist **166 文件 / 66,703,969 B**（较 LX-INT11 +768,401 B，无增删文件）；16 页探针与断网 SW 核心指标与 LX-INT11 一致；40 世 `sim-pace` 实读纯读中位 **66 分钟**（预期 66–67）；干净 clone 复跑全通过且 dist 逐文件 sha256 一致；已重打 `/workspace/lingxu-playable.zip`（**43,911,847 B**，sha256 `49e825dbd0d8ef2d1b619b642395e3f5c16893ff651a759c617afd9721b6a7d8`）。

---

## 1. 合流结果（按序，0 冲突）

详细热文件复核见 `CONFLICTS12.md`（同步于仓库 `docs/handoff/CONFLICTS12.md`）。

| 序 | 输入 | 提交 | 合入方式 / 合流提交 | 冲突 | 主要内容 |
|---:|---|---|---|---:|---|
| 1 | W5-C1a | `541cea1` | `--no-ff` → `799b23c` | **0** | 46 张事件卡补正文/回响（+15,147 字符） |
| 2 | E-14 | `791e6f1` | `--no-ff` → `8e277a7` | **0** | 16 张回响/前世账/传承事件（`a2e12_`） |
| 3 | E-15 | `90c7d76` | `--no-ff` → `6f448fc` | **0** | 18 张情义/人物关系事件（`a2e13_`） |
| 4 | E-16 | `c130c6c` | `--no-ff` → `5190755` | **0** | 16 张奇遇/彩蛋/收藏事件（`a2e14_`） |
| 5 | W5-C1b | `0f97818` | `--no-ff` → `3cd637f` | **0** | 账本/心事补字 4,080 中文（28 文件） |
| 6 | P-21 | `364e431` | `--no-ff` → `5fb16bf` | **0** | 纯文档：W5 真人试玩主持包 |
| 7 | I-03 | `e783f47` | `--no-ff` → `23f7651` | **0** | 破境试炼一屏三选一 + `scripts/test-breaking.mjs` |

- E-14/15/16 分支各自携带的 `06e0b4a`（`index.html` / `package.json` 版本 `0.2.1→0.3.0`）与 `5e6c969`（`DISPATCH_W5_VISIBLE.md` / `LEAD_NOTES.md`）在首次 E-14 合流时干净并入；后续分支同源提交不产生冲突。P-21 为纯文档，仅新增/更新 3 个文档文件。
- 最终相对基线 `git diff --stat 56e379d 23f7651`：**64 files changed, 5017 insertions(+), 533 deletions(-)**。
- 全树冲突标记扫描 0；`node --check` 改动源码（`src/life.js`、`src/scenes.js`、`src/data_events_ext*.js`、`src/data_ledger*.js`、`src/data_mind*.js`）全部 OK。

---

## 2. 必查：合并树 EVENTS 实测（637 + 50 = 687）

三张事件卡分支报告里的「637→653 / 655 / 653」是各分支单卡视角。最终合并树上用 `src/life.js` 真实导出实测：

| 指标 | 实测值 |
|---|---:|
| 基线 `56e379d` EVENTS 条数 / 唯一 id | **637 / 637** |
| 合并树 `23f7651` EVENTS 条数 | **687** |
| 合并树唯一 id 数 | **687** |
| 重复 id 数 | **0** |
| E-14 `data_events_ext12.js` | 16（`a2e12_` 16 张） |
| E-15 `data_events_ext13.js` | 18（`a2e13_` 18 张） |
| E-16 `data_events_ext14.js` | 16（`a2e14_` 16 张） |
| 新增合计 / 预期 | **50** / 637 + 50 = **687** |

**结论：真实 687 条、去重后 687 条，与 637 + 50 完全一致，无 id 撞车。** W5-C1a 只补旧卡正文（46 张，不增卡），W5-C1b 只改账本/心事文案，P-21 纯文档，均不改变事件池基数。原始输出见 `events-check.txt`。

---

## 3. 门禁（合并树 `23f7651`，原始日志 `gates/*.log`）

| 门禁 | 退出码 | 结果摘要 |
|---|---:|---|
| `validate-content` | 0 | `ERROR 0 · WARN 2` / 全绿（内容校验通过） |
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
| `test-breaking`（I-03 附加） | 0 | `108 PASS / 0 FAIL`（40 世：308 次尝试、150 成功 / 158 失败） |

`gates/EXITS.txt` 记录 14 项退出码全 0。

---

## 4. 四步构建（全 exit 0）

环境：Node v22.23.4；仓库 `/workspace/lxint12/repo`；日志 `build/*.log`。

| 步骤 | 命令 | 退出码 | 结果摘要 |
|---|---|---:|---|
| 1 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci` | 0 | 423 packages，成功 |
| 2 | `npx vite build` | 0 | `✓ built in 421ms`；14 modules transformed |
| 3 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all` | 0 | 全部子页产出成功 |
| 4 | `npm run release:check` | 0 | **33 PASS / 0 FAIL**（`全部通过`） |

说明：`build:all` 对仓库基线本来缺失的 3D 模型（`models/char1-model.glb`、`tower-low.glb`、`abyss/shade.glb` 等）仍打印 `missing asset:`，属既有缺口，不影响退出码与产物。

---

## 5. dist 体积与对比（vs LX-INT11）

清单：`dist/dist-inventory.md` / `dist/dist-inventory.json`；对比：`dist/dist-compare-lxint11-vs-lxint12.json`。

| 指标 | LX-INT11 | LX-INT12 | 差异 |
|---|---:|---:|---:|
| 文件数 | 166 | **166** | **0（无增删）** |
| 总大小 | 65,935,568 B / 62.88 MiB | **66,703,969 B / 63.61 MiB** | **+768,401 B** |
| gzip 全量 | 43,732,882 B | **43,906,724 B** | +173,842 B |
| 图片 | 128 个 / 34,869,736 B | **128 个 / 34,869,736 B** | 0 |
| 文本文件 | 36 个 / 7,467,997 B | **36 个 / 7,641,839 B** | +173,842 B（gzip） |

- 无新增/移除文件；仅 4 个文件字节变化：
  - `pano.js` 4,063,364 → 4,321,220 B（**+257,856**）
  - `scenes.html` 237,382 → 241,747 B（**+4,365**）
  - `scenes.js` 4,570,763 → 4,840,989 B（**+270,226**）
  - `shijing.js` 3,161,115 → 3,397,069 B（**+235,954**）
- 增量来源：W5 内容补字 + 50 张新事件卡 + I-03 破境试炼逻辑/界面（经构建合入各页 bundle）。

---

## 6. 40 世 pace（预期纯读 66–67 分）

原始产物：`pace/pace-40.json`、`pace/pace-40.tsv`、`pace/sim-pace.log`（`node scripts/sim-pace.mjs --runs=40 --seed=20261216`）。

| 指标（40 世，seed base 20261216） | 结果 |
|---|---:|
| 每世事件卡中位 | **113**（p10 102 / p90 121 / min 97 / max 125） |
| 主拍 / 余拍中位 | 57 / 56 |
| 40 世共抽卡 / 重复卡 | 4,535 / **8**（去重率 **99.82%**，余拍重复 0） |
| 每世唯一卡中位 / 跨世不同卡 id | 113 / 379 |
| 空档年 | **0** |
| 实读字数中位 | **29,823 字**（均值 30,603.3） |
| **纯阅读中位（实读口径）** | **66 分钟**（p10 52.2 / p90 70.7） |
| 含决策转场（+8s/卡）中位 | 82 分钟 |
| density 口径纯读中位 | 61 分钟（27,557 字） |

**结论：实读纯读中位 66 分钟，落在预期 66–67 分区间内**（W5-C1a 后基线 62 分、W5-C1b 预估 66.6 分，合并后实测 66 分）。

---

## 7. 40 世 economy（附加记录）

- 命令：`node deliver/A-21F/sim-economy.mjs --runs=40 --seed=20261216 --out=economy/economy-40lives`
- 产物：`economy/economy-40lives.{out,tsv,json}`、`sim-economy.stdout`（同 `.out`）。
- 结果：边界异常世数 **0/40**、运行错误世数 **0/40**；对账净流 15,398 = 死亡前余额合计 15,398（差 0）。
- 与干净 clone 复跑：`.out` / `.tsv` md5 逐字节一致（`23a5f9fc…` / `d6caa051…`）。
- 对比 LX-INT11：数值有变化（新增 50 张事件卡 + I-03 破境试炼影响尝试/成功次数与资源流），属本次内容/机制合入预期，非异常。

---

## 8. 16 页探针（`probe/`）

- headless Chrome 157（`/opt/google/chrome/chrome --headless=new --use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`），1440×900。
- 结果：`page-probe.json` / `probe-summary.json`；与 LX-INT11 逐页比较 **16/16 页 0 差异**（`probe-compare.md` / `probe-compare-lxint11-vs-lxint12.json`）。
- 总 console error **2**（仅 `viewer.html` / `walk.html` 各 1 条既有 3DGS 资源缺失）、exception **0**、破图 **0**；3 个既有 404 页（`灵墟.html` / `jindeng.html` / `petal3d.html`）状态码与 4xx 计数与 LX-INT11 一致。
- 备注：首次运行（`page-probe-run1.json`）中 `secret-realm.html` 额外抓到 9 条既有缺资源 404（mega/model gltf）；干净 profile 复跑（`page-probe.json`）恢复为 1 条、与 LX-INT11 完全一致，判为加载时序抖动。

---

## 9. 断网 SW 探针（`sw/`）

- 真断网 `serverDead=true`；SW 缓存 `lingxu-shell-v3`：首访 **37** 条、在线 reload **38** 条（与 LX-INT11 相同）。
- 断网 reload：`index.html` 标题「灵墟 · 仙途」、console error / exception **0/0**、失败请求 1（既有 `intro-a-poster.jpg`）；`shijing.html` 标题「灵墟 · 后山秘境」0 error 0 failed；`yujian.html` 标题「灵墟 · 云游」0 error 0 failed；`scenes.html` 20 个非首屏图失败（与 LX-INT11 一致）。
- 首屏视觉补充探针：`sw-offline-visual.json`、`sw-offline-visual-extra.json`、`title-check.json` 与 LX-INT11 逐项一致（`index.html` 底层 `gate-lite-CvrmtZB1.webp` 720×405 + 上层 `keyart-v3-a-1600.webp` 1440×810，`cls=ready`）。
- 汇总：`sw-summary.json`；对比：`sw-offline-compare.md` / `sw-offline-compare.json`（核心指标逐项一致）。

---

## 10. 干净 clone 复跑

- 从 `23f7651` 生成 bundle 并克隆到全新目录（不复用主工作区 `node_modules` / `dist`）。
- 四步构建全 exit 0（`clean-clone/build/EXITS.txt`），`release-check` **33/33 PASS**；14 项门禁全 exit 0（`clean-clone/gates/EXITS.txt`）。
- 40 世 economy `.out` / `.tsv` 与 pace `.json` / `.tsv` 与主工作区逐字节一致（md5 相同）。
- 干净 clone 产出 dist 与主工作区 dist **166 文件逐文件 sha256 完全一致（0 差异）**（`clean-clone/dist-compare.json`）。
- 干净 clone 的 pace 实读纯读中位同为 66 分钟。

---

## 11. 重打 `/workspace/lingxu-playable.zip`

- 路径：`/workspace/lingxu-playable.zip`（同份留档于交付目录）
- 体积：**43,911,847 B / 41.88 MiB**（LX-INT11 43,806,554 B，**+105,293 B**）
- `SHA256(lingxu-playable.zip)` = `49e825dbd0d8ef2d1b619b642395e3f5c16893ff651a759c617afd9721b6a7d8`
- 包内：**167 个文件**（166 个 dist 运行文件 + `START.md`）；`unzip -t` 无错误；解压后 66,710,355 B；166 个运行文件与主工作区 `dist/` 逐字节一致（0 差异）。
- 包内结构：顶层 `lingxu-playable/`；不含源码、`.git`、`node_modules`、token/keystore。
- `START.md` 已更新为 LX-INT12 / `v0.3.0` 口径。

### 相对上一版（LX-INT11）差异三行

1. 合入 W5 第 1 批（46 卡补字 + 50 张新事件卡 + 账本/心事 4,080 字 + P-21 文档）与 I-03 破境试炼，代码/内容共 64 文件变化（+5,017 / −533），EVENTS 637 → **687**（0 重复）。
2. dist 维持 **166 文件**、总大小 **66,703,969 B**（较 LX-INT11 **+768,401 B**，仅 `pano.js` / `scenes.html` / `scenes.js` / `shijing.js` 四个文件字节变化，无增删）。
3. 可玩包 **43,911,847 B**（较 LX-INT11 **+105,293 B**），SHA256 `49e825dbd0d8ef2d1b619b642395e3f5c16893ff651a759c617afd9721b6a7d8`，`START.md` 同步更新。

---

## 12. 交付与推送状态

交付目录：`/trae/shared/agv2_667baf32a7fa01710c4b0d46f505e2dca1b587be/LX-INT12/`

- `deliver-LX-INT12.bundle`
- `REPORT_INT12.md`、`CONFLICTS12.md`、`START.md`、`events-check.txt`
- `lingxu-playable.zip`
- `build/` 四步构建日志 + `EXITS.txt`
- `gates/` 12 项门禁 + `test-economy` + `test-breaking` 日志 + `EXITS.txt`
- `dist/` `dist-inventory.json` / `dist-inventory.md` / `dist-compare-lxint11-vs-lxint12.json`
- `economy/`、`pace/` 40 世产物
- `probe/` 16 页探针与对比
- `sw/` 断网 SW 与视觉探针
- `clean-clone/` 干净 clone 构建/门禁/经济/pace 日志与 `dist-compare.json`
- `tools/` 探针与 dist 盘点脚本
- `SHA256SUMS.txt`、`push.log`、`ls-remote-after.txt`

**push 状态：成功**。按约定执行 `git push https://github.com/Hangee-AI/xiuxian-assist.git refs/heads/lingxu/integration:refs/heads/lingxu/integration`（不 force、不碰 main；token 仅作为进程环境变量传给临时 askpass，脚本用后即删、未落盘、未进日志），退出码 0：`56e379d..ebc492e  lingxu/integration -> lingxu/integration`（合并终点 `23f7651` + 报告提交 `ebc492e`）。随后 `git ls-remote` 核实远端 `refs/heads/lingxu/integration` = `ebc492e188e5d2a42b6f1638753aefbf484fab15`（与本地一致；日志见交付目录 `push.log`、`ls-remote-after.txt`）。本段为推送后的报告状态回填提交，随分支再次推送；最终远端 tip 以 `ls-remote-after.txt` 为准。
