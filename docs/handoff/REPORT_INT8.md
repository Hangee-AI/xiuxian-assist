# REPORT_INT8 · 灵墟集成分支 LX-INT8（A-22F 存档修复合入 + 完整复跑）

- 日期：2026-12-17
- 集成分支：`lingxu/integration`
- 起点（基线）：`71f7d3a`（LX-INT7 文档收尾提交）
- 输入：A-22F `a9d8161`（`deliver/A-22F`；代码修复 `a1f7585`，其父 `e46486f` = A-22 文档提交）；A-22F 基于 `8923f25`（K-19V），合流基点为 `8923f25`
- 合流提交：`e872218`（`Merge branch 'deliver/A-22F' into lingxu/integration`）
- 结论：A-22F 已合入；Git 文本冲突 **0**，热文件 `src/life.js`、`src/scenes.js` 自动合并后逐处语义复核通过（见 `CONFLICTS8.md`）；A-22 18 格矩阵 **18/18 PASS**、`test-a22f` **3/0 PASS**、12 项门禁 + `test-economy` 全 exit 0；四步构建全 exit 0，`release-check` **33/33 PASS**；40 世 economy 与 pace 与 LX-INT7 **逐字节一致**；16 页探针 console error/exception 逐页持平；断网 SW 探针与 LX-INT7 持平；干净 clone 复跑全部通过且 dist 逐字节一致。

---

## 1. 合流结果与冲突

| 输入 | 提交 | 合入方式 | 冲突 |
|---|---|---|---|
| A-22F | `a9d8161`（代码 `a1f7585`，父 `e46486f`） | `git merge --no-ff deliver/A-22F` → `e872218` | Git 文本冲突 0；热文件自动合并后逐处复核 7 处 |

冲突/热文件详情见交付目录 `CONFLICTS8.md`，摘要：
1. `src/life.js`（4 处 A-22F）：`runWorldStep` 不吞代码级错误；`worldTick` 子步骤统一走 `runWorldStep`；`initWorld` 空 `folk` 补齐；`folkTick` 潮汐取人守卫。集成线 A-21F 的 7 处改动（`caveKeep`、`spend` 逐年推进、洞府维护、`hasDanAccess`、月俸防重、卖丹 when、`ACTION_API`）上下文不重叠，合并后逐处仍在。
2. `src/scenes.js`（6 处 A-22F）：链接恢复/导入/槽位/备份均合并侧键并改存主档本体。集成线 A-21F 的 `panelCave`「维护洞府」行与 `bindCave` `#cave-keep` 绑定不重叠，合并后仍在。
3. `src/trial_marks.js`、`src/save-keys.js`、`src/saves.js`、`src/main.js`：集成线自 `8923f25` 起 0 改动，直接合入。
4. `scripts/test-a22f.mjs`、`deliver/A-22/**`、`deliver/A-22F/**`、`docs/handoff/REPORT_A-22F.md`：无冲突新增。
5. 合并后运行时差异（`git diff --stat 71f7d3a e872218 -- src scripts`）：**7 files changed, 490 insertions(+), 65 deletions(-)**，全树无冲突标记。

---

## 2. 存档兼容矩阵与回归用例复跑

### 2.1 A-22 18 格矩阵（`matrix-run.out` / `matrix-6x3.json` / `matrix-6x3.tsv`）

用合入后的 `deliver/A-22F/audit-save-matrix.mjs` 与 6 个夹具在合并树上复跑（脚本副本置于仓库外，`src` 指向合并树）：

```text
===== A-22 存档兼容矩阵 · 6 夹具 × 3 动作 =====
PASS 01-earliest [load] · checks=18/18 changed=0 lost=0 filled=241 errors=0
PASS 01-earliest [settle] · checks=12/12 death=none errors=0
PASS 01-earliest [reload] · checks=12/12 stateLost=0 stateChanged=0 errors=0
PASS 02-ledger-no-codex [load] · checks=15/15 changed=1 lost=0 filled=239 errors=0
PASS 02-ledger-no-codex [settle] · checks=8/8 death=none errors=0
PASS 02-ledger-no-codex [reload] · checks=8/8 stateLost=0 stateChanged=0 errors=0
PASS 03-old-craft-fate [load] · checks=27/27 changed=1 lost=0 filled=73 errors=0
PASS 03-old-craft-fate [settle] · checks=27/27 death=none errors=0
PASS 03-old-craft-fate [reload] · checks=27/27 stateLost=0 stateChanged=0 errors=0
PASS 04-old-fu-progress [load] · checks=16/16 changed=3 lost=0 filled=93 errors=0
PASS 04-old-fu-progress [settle] · checks=15/15 death=none errors=0
PASS 04-old-fu-progress [reload] · checks=15/15 stateLost=0 stateChanged=0 errors=0
PASS 05-pre-g01 [load] · checks=11/11 changed=3 lost=0 filled=91 errors=0
PASS 05-pre-g01 [settle] · checks=10/10 death=none errors=0
PASS 05-pre-g01 [reload] · checks=10/10 stateLost=0 stateChanged=0 errors=0
PASS 06-pre-g10 [load] · checks=25/25 changed=3 lost=0 filled=45 errors=0
PASS 06-pre-g10 [settle] · checks=24/24 death=bound errors=0
PASS 06-pre-g10 [reload] · checks=24/24 stateLost=0 stateChanged=0 errors=0

合计：18 PASS / 0 FAIL（18 格）
```

- `summary = {"fixtures":6,"actionsPerFixture":3,"cells":18,"pass":18,"fail":0}`。
- 与 A-22F 报告逐格比对：**checks / changed / lost / errors 全一致**；仅 `load` 格 `filledDefaults` 各 +1（如 240→241），多出的唯一字段是 A-21F 新增的 `life.caveKeep`（集成线既有字段，老档补 0），不是 A-22F 行为变化。
- 夹具 ⑤ 仍为 `changed=3`（仅 3 条 `life.folk[*].file` 立绘补全），`life.trial=6 / grants.sword=2 / grants.abyss=1` 原值保留，`sideLost=0`。

### 2.2 `test-a22f`（`gates/test-a22f.log`）

```text
PASS A 缺侧键：夹具 ⑤ 的 trial 6 / grants.sword 2 / grants.abyss 1 原值保留并补写侧键
PASS B 导出升版带四侧键；导入合并而非覆盖；旧导出仍可导入；槽位/备份带侧键
PASS C worldReady=1 且 folk=[] 不崩；TypeError 等关键错误不被 worldTick 吞成 warn

===== 3 PASS / 0 FAIL =====
```

---

## 3. 全门禁复跑（最终树 `e872218`）

环境：Node v22.23.4，仓库 `/workspace/repo`；原始日志：交付目录 `gates/*.log`。另跑 `node --check` 6 个修改源码文件 + `scripts/test-a22f.mjs` → 全过。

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
| `test-first-hour` | 0 | `PASS 88 · FAIL 0 · WARN 1`（既有 Ⅲ-7） |
| `test-endings` | 0 | `41 PASS / 0 FAIL` |
| `test-save` | 0 | `15 PASS / 0 FAIL` |
| `check-chain` | 0 | `OK 剑狱账只多一行、runs 只 +1` |
| `test-economy` | 0 | `10 PASS / 0 FAIL` |
| `test-a22f`（A-22F 新增） | 0 | `3 PASS / 0 FAIL` |

全部 12 项既有门禁口径与 LX-INT7 一致。

---

## 4. 完整构建链（四步全部 exit 0）

| 步骤 | 命令 | 退出码 | 结果摘要 | 日志 |
|---|---|---:|---|---|
| 1 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci` | **0** | `added 423 packages` | `build/01-npm-ci.log` |
| 2 | `npx vite build` | **0** | `✓ built in 369ms`；`index-BJoddCXy.js` 55.87 kB、`index-CPny9rXW.css` 46.61 kB、`gate-lite-CvrmtZB1.webp` 163.73 kB | `build/02-vite-build.log` |
| 3 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all` | **0** | shijing/petal/petal2d/yujian/viewer 等全产出 | `build/03-build-all.log` |
| 4 | `npm run release:check` | **0** | **33 PASS / 0 FAIL** / 全部通过 | `build/04-release-check.log` |

四步退出码汇总：`build/EXITS.txt`。未运行 `publish.sh`，未部署。

---

## 5. 40 世经济与 pace 对比（逐字节一致）

详见 `ECONOMY8.md` / `PACE8.md`；原始：`economy-40lives.out/.tsv/.json`、`economy-40lives.stdout`、`sim-pace.log`、`pace-40.json/.tsv`。

- 经济命令：`node deliver/A-21F/sim-economy.mjs --runs=40 --out=…`（seed base `20261216`）
  - `.out` md5 = `8ca5e89b5ce8c18fecc87f87586149cd`、`.tsv` md5 = `2fb8541af18eb70b931122cc895f3b57`，与 LX-INT7 参考文件**逐字节一致**。
  - 关键指标（与 LX-INT7 相同）：宗门月俸 15,964 枚；卖丹入口 356/356/到账 5,127 枚；配方正年化 12/16；200+ 净流入占全世净流 41.3%；死亡前灵石 p50 355（67/453）；猛火折寿 68 年 / 17 次；洞府维护 79 次 / 9,292 枚；对账差 0。
- 节奏命令：`node scripts/sim-pace.mjs --runs=40 --json=… --tsv=…`
  - `pace-40.tsv` md5 = `ee93b8e383ce54549e2aa3efb7aaedfe`、`pace-40.json` md5 = `4c334e3f3b40a8dd2cc54c3bbbe5404c`，与 LX-INT7 **逐字节一致**。
  - 四个中位：每世事件卡 **113** 张；字数 **21,876**；纯阅读 **49 分钟**（48.65）；含决策/转场 **64 分钟**（63.50）。
- 结论：A-22F 只触及存档/试炼侧键与 `worldTick` 错误处理，不改变 40 世随机消费与结算路径，economy 与 pace 均无漂移。

---

## 6. dist 清单与体积对比

完整清单：`dist-inventory.md` / `dist-inventory.json`；对比：`dist-compare-lxint7-vs-lxint8.json`。

| 指标 | LX-INT7 | LX-INT8 | 差异 |
|---|---:|---:|---:|
| 文件数 | 151 | **151** | 0 |
| 总大小 | 61,391,073 B / 58.55 MiB | **61,404,715 B / 58.56 MiB** | **+13,642 B** |
| gzip 全量 | 39,287,308 B | **39,291,673 B** | +4,365 B |
| 文本（35 文件）gzip | 7,440,003 B | **7,444,368 B** | +4,365 B |
| 图片 | 116 个 / 31,944,173 B | **116 个 / 31,944,173 B** | 0 |

变更文件（仅 5 个 + 1 个 hash 入口 JS 替换）：
- `scenes.js`：4,543,035 → 4,552,264（**+9,229 B**，含保存/导入/侧键 v2 与 `runWorldStep`）
- `pano.js`：4,045,754 → 4,045,901（+147 B，含 `save-keys` / `trial_marks` 共享模块）
- `abyss.js`：1,535,442 → 1,535,578（+136 B，含 `trial_marks` 共享模块）
- `backhill.js`：1,527,629 → 1,527,765（+136 B，含 `trial_marks` 共享模块）
- `shijing.js`：3,158,726 → 3,158,828（+102 B，含 `worldTick` 守卫）
- `assets/index-CgXnLTSG.js` → `assets/index-BJoddCXy.js`（vite 入口 chunk，因共享代码变更改 hash，大小 52.01→55.87 kB 为 Vite 报告口径）

---

## 7. 探针与断网

### 7.1 16 页探针（`page-probe.json` / `probe-summary.json` / `probe-compare.md` / `probe-compare-lxint7-vs-lxint8.json`）

专用 headless Chrome 157（`--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`），1440×900。16 页 console error / exception 与 LX-INT7 **逐页持平**：核心页均 0/0，仅 `viewer.html` / `walk.html` 各 1 条既有 3DGS 资源缺失 console error；无新增破图。
- `shijing.html` / `yujian.html`：0 console error / 0 4xx / 0 破图。
- `index.html`：1 个 4xx（既有缺 `assets/video/intro-a-poster.jpg`）；`scenes.html` 13 个既有缺图 404；`abyss/backhill` 各 10 个既有缺件 404；`secret-realm.html` 18 个（LX-INT7 为 22，均为既有缺件，加载路径略浅）；`dungeon.html` 6 个既有缺件 404。

### 7.2 断网 SW 探针（`sw-offline.json` / `sw-offline-visual.json` / `sw-offline-visual-extra.json` / `sw-summary.json` / `sw-offline-compare.md`）

- SW 缓存 `lingxu-shell-v3`：首访 36 条 → 在线 reload 预热 37 条（与 LX-INT7 一致）。
- `serverDead=true` 真断网：`index.html` reload 标题「灵墟 · 仙途」、console error/exception 0/0、失败请求 1（既有 `intro-a-poster.jpg`）；`shijing.html`、`yujian.html` 标题正常、0 console error、**0 失败请求**；`scenes.html` 20 个非首屏图失败（与 LX-INT7 持平）。
- 首屏关键图：`index.html` 底层 `gate-lite-CvrmtZB1.webp`（720×405）+ 上层 `keyart-v3-a-1600.webp`（1440×810）均 complete；`shijing.html` `#opening` 背景正常（`sawOpeningWithRealm=true`）；`yujian.html` `#cg-img` complete/naturalWidth=960，canvas 1440×900 正常。
- 注：`sw-offline-visual-extra` 首跑时上层 keyart `opacity` 瞬时采到 `0`，复跑为 `1`（图片 complete/尺寸正常），属入场过渡采样时序，不是回归。

---

## 8. 干净 clone 复跑

从 `e872218` 生成的临时 bundle（含 `lingxu/integration` 与 `deliver/A-22F` 引用）克隆到全新目录 `/workspace/clean-clone/repo`，未复用主工作区 `node_modules`/`dist`：

- 四步构建全部 exit 0：`clean-clone/build/EXITS.txt`，`release-check` 33/33 PASS。
- 12 项门禁 + `test-economy` + `test-a22f` 全部 exit 0：`clean-clone/gates/EXITS.txt`。
- A-22 18 格矩阵复跑 18/18 PASS：`clean-clone/matrix-run.out`。
- 40 世经济输出与主工作区、LX-INT7 逐字节一致（`economy-40lives.out` md5 `8ca5e89b5ce8c18fecc87f87586149cd`）。
- 40 世 pace `pace-40.tsv` md5 一致（`ee93b8e383ce54549e2aa3efb7aaedfe`）。
- 干净 clone 产出的 `dist` 树与主工作区逐文件 sha256 完全一致：清单整体 sha256 = `38a0d684b5b1a3336d8dac7295cffc2ab0e934ac7138737d28526af86a82fefb`；151 文件 / 61,404,715 B（`clean-clone/dist-compare.json`）。

---

## 9. 交付与 push 状态

交付目录：`/trae/shared/agv2_5dbbfa59293aa09707061bb1278d46233fc4af9b/LX-INT8/`

- `deliver-LX-INT8.bundle`（含 `refs/heads/lingxu/integration` 与 `refs/heads/deliver/A-22F` @ `a9d8161`）
- `REPORT_INT8.md`、`CONFLICTS8.md`、`ECONOMY8.md`、`PACE8.md`
- `matrix-run.out`、`matrix-6x3.json`、`matrix-6x3.tsv`、`test-a22f.out`
- `economy-40lives.out/.tsv/.json`、`economy-40lives.stdout`、`sim-pace.log`、`pace-40.json`、`pace-40.tsv`
- `build/` 四步构建日志 + `EXITS.txt`
- `gates/` 12 项门禁 + `test-economy` + `test-a22f` 日志 + `EXITS.txt`
- `clean-clone/` 干净 clone 构建/门禁/矩阵/经济/pace/dist 对比
- `dist-inventory.md/.json`、`dist-compare-lxint7-vs-lxint8.json`
- `page-probe.json` / `probe-summary.json` / `probe-compare.md` / `probe-compare-lxint7-vs-lxint8.json`
- `sw-offline.json` / `sw-offline-visual.json` / `sw-offline-visual-extra.json` / `sw-summary.json` / `sw-offline-compare.md` / `sw-offline-compare.json`
- `tools/` 探针与 dist 盘点脚本
- `SHA256SUMS.txt`


未上传 dist 全量；未提交 `node_modules/`、`dist/`、根目录构建 JS、token、keystore。

**push 状态**：已按约定尝试一次 `git push https://github.com/Hangee-AI/xiuxian-assist.git refs/heads/lingxu/integration:refs/heads/lingxu/integration`（token 仅作为进程环境变量传给临时 `GIT_ASKPASS` 脚本，脚本用后即删，未写入任何文件 / 报告 / `.git/config` / 日志），返回 403 后立即停手、未重试。
- 退出码：**128**
- 原始错误：`remote: Permission to Hangee-AI/xiuxian-assist.git denied to Hangee-AI.` + `The requested URL returned error: 403`
- 本地 `lingxu/integration` 已含全部提交（合流 `e872218` + 报告/冲突文档 `1b462e6` + push 状态回填提交），交付 bundle 已保留；待 lead 确认仓库写权限后执行 `git push origin lingxu/integration` 即可（日志：`push.log`）。
