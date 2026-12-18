# REPORT W7-G2 · 门禁升级（release-check 增断言 / metrics:gate 按 R-18-08）

> 2026-12-19 · W7-G2（P0，G 工程轨）· 交付分支 `deliver/W7-G2` · 基线 `lingxu/integration@d769fbb`
> 卡面来源：`origin/main` 的 `docs/handoff/DISPATCH_W7_BRILLIANT.md` G2（任务写 `main@b348172`；实测远端 `main` 已前进到 `60b7e3a`，见 §1）
> 口径来源：`RULINGS_2026-12-18.md` R-18-06 / R-18-08（R-18-08 在 `main@b348172` 已签字；集成基线 `d769fbb` 的 RULINGS 尚未带入 R-18-08，本卡按 main 签字口径核对）
> 边界：未改 `src/**`、路由、存档 key、`index.html`、`scenes.html`、素材；只改门禁脚本 `scripts/release-check.mjs` 与 `scripts/metrics-content.mjs`，新增报告与证据；未改阈值凑数、未删断言；未 push `main`/`integration`，未 force；未部署。

---

## 0. 结论（先看这 6 行）

1. **门禁升级已落地**：`scripts/release-check.mjs` 新增 **14 项** W7-G2 断言（原 38 项 → 52 项）；`scripts/metrics-content.mjs` 按 **R-18-08** 更新字数目标（322,508）与纯读口径（raw 只披露、实读门槛保留），**未为迎合数字改阈值**。
2. **升级后 `release:check` 实测 47 PASS / 5 FAIL（exit 1）**：失败项全部指名归属卡——`W7-F1`（预告片/封面，分支在未合入）、`W7-B8`（图库 30 张，分支缺失，当前 6/30）、`W7-E2`（280 世 11/12，缺 `out`，分支缺失）、`W7-F2`/`A7`/`B5`/`B6`/`B8`（1920×1080 截图仅 8 张 <10，F2 分支有 10 张未合入）。**目标「45+ 项全绿」未达成：PASS 数 47 ≥45，但 5 项 FAIL 未清零。**
3. **`metrics:gate` 按 R-18-08 重算：硬门槛 20/24 FAIL（exit 1）**：4 个硬失败仍为 `content.events 717≠687`、`content.data_cjk_chars 346,716≠322,508`、`r1801.rare.mean_300_pct 24.6<30`、`r1802.multi_seed_280.kinds 11≠12`；口径与 W7 新增 30 高光/字数的冲突**待 lead 再发口径**（见 §6）。
4. **基线回归全绿**：`node --check` 774 文件 0 错；`build:all` exit 0（674 文件 / 60,537,079 B）；全部可跑 Node 测试与 4 个浏览器测试 exit 0（含首卡 19.5s、分享卡 27 PNG、test-duel 199、test-alchemy-feel 14、test-breaking-cine 135）。
5. **合规严格门禁未过**：`verify-rights-ledger --strict` exit 1，`pass=true`（651/651 100%）但 `compliance_pass=false`——G-04（Steam AI 披露）、G-06（BGM 授权/替换，台账 `w6_15` 仍列为 BLOCKED 且仍列 11 条旧禁用音频）、G-08（OpenRAIL/AI 口径签收）BLOCKED；另有 **88 条 BLOCKED**（B1 12 / B2 60 / B3 16）。
6. **波 2 交付缺口**：远端仅 **7 条**波 2 代码/物料分支（A6/E4/E5/F1/F2/F3/F5）+ 本卡；**B5/B6/B7/B8/C4/C5/D2 等缺失**，另 **A5 在基线与远端均不存在**（与「波 1 已合入 A5」的记录不符），A6 分支存在（`d277558`）但未合入；E2/E3 无分支，`out` 结局仍 0 次（详见 §5）。

---

## 1. 基线、分支状态与偏差

| 项 | 任务/文档记录 | 本次实测 | 说明 |
|---|---|---|---|
| 集成基线 `lingxu/integration` | `d769fbb` | `d769fbb3aaf542aa1b3ac48c3cc04084aa4cb382` | 一致 |
| `main` | `b348172` | `origin/main@60b7e3a`（`b348172` 为祖先，落后 5 个文档/发布提交） | `DISPATCH_W7_BRILLIANT.md` 无改动；`RULINGS_2026-12-18.md` 在 `60b7e3a` 有 R-18-08 文字收敛（无政策变更）；已用 `b348172` 原文核对 |
| `W7-A5` | 用户消息列为「波 1 已合入」 | 基线无 A5 报告/证据；`origin` 无 `deliver/W7-A5` / `assistant/W7-A5`；`git log --all --grep=W7-A5` 为空 | **口径偏差**：A5 实际未交付/未合入（DISPATCH 中 A5 属波 2 P1） |
| `W7-A6` | 波 2 分支 `d277558` | 存在，base=`d769fbb`，`merge-tree` rc 0，未合入 | 其 `sim-first-hour` 40 世 5 项 40/40（见 §4） |
| 波 2 其余 | F1/F2/F3/F5/E4/E5 | 均存在；F1/F2/E4 base=`2d1fa4f`（落后基线 1 个集成轮次），F3/F5/E5 base=`d769fbb`；`merge-tree` 对 `d769fbb` 全部 rc 0（无文本冲突） | 仅文本合并无冲突；合并后需重跑门禁 |
| 波 2 缺失 | B5~B8、C4、C5、D2 | 远端 `deliver/*`/`assistant/*` 均为空；无报告/证据 | 见 §5 P0/P1 |
| 其他波 2/并行 | A5、A7、D4、D6、D7、E2、E3、E6、F7、G3 | 全部无远端分支/报告/证据（`origin` 实测） | E2/E3 P0 缺失直接影响 12 结局/心事叫住 |

完整分支矩阵：`docs/review/w7/G2/evidence/w7-branch-matrix.tsv`；远端 refs 原始输出：`docs/review/w7/G2/evidence/ls-remote-w7.txt`；`merge-tree`/base 记录：`docs/review/w7/G2/evidence/branch-state.tsv`。

---

## 2. 改了什么（文件 + 行号）

| 文件 | 行号 | 改动 |
|---|---|---|
| `scripts/release-check.mjs` | `206–348` | 新增 W7-G2 门禁区：14 项断言（首卡脚本+结果 2、分享卡 1、预告片 1、封面 1、图库 30 张 1、BGM 授权登记 1、40/300 世节奏证据 1、12 结局 1、D1/D3/D5 测试 3、1920×1080 截图 ≥10 1、metrics:gate 按 R-18-08 1）；含 PNG/JPG 真实像素解析与目录统计 |
| `scripts/metrics-content.mjs` | `6–10`、`59–67`、`80`、`618`、`630`、`634`、`636–637`、`672`、`688`、`736`、`766`、`846` | 新增 `R1808`（wordCount 322508 / 实读门槛 / 1.0 正式版 12/12 说明）；`content.data_cjk_chars` 目标改为 322,508（R-18-08）；`pace.pure_minutes`（raw）由硬门槛改为只披露（R-18-08「不再以 raw 59 判 FAIL」）；`pace.visible_pure_minutes` / `visible_incl_decision_minutes` 标注 R-18-08；`content.events` 与 `r1802` 加 R-18-08 说明；报告 schema `targets.source` 改 R-18-08 |
| `docs/handoff/REPORT_W7-G2.md` | 本文件 | 报告 |
| `docs/review/w7/G2/**` | — | 证据：`evidence/`（metrics JSON/MD、sim-pace 40/300 JSON、gate-summary.tsv、branch-state.tsv、w7-branch-matrix.tsv、ls-remote-w7.txt、logs/）、`evidence/logs/` 全部命令原始输出 |

> 未改：`src/**`、`index.html`、`scenes.html`、`public/**`、`docs/packaging/**`、`docs/handoff` 既有文档、`L-02` 台账、波 2 其他分支文件、`main`/`integration`。

---

## 3. 门禁与回归逐项结果（命令 / 退出码 / 关键数字）

> 原始日志全部在 `docs/review/w7/G2/evidence/logs/`；汇总表 `docs/review/w7/G2/evidence/gate-summary.tsv`。以下均为基线 `d769fbb` + 本卡改动后工作区实测（构建产物 `dist/` 未入库）。

### 3.1 构建 / 语法 / 内容校验

| 命令 | 退出码 | 关键数字 |
|---|---:|---|
| `node --check` × 774（`git ls-files '*.js' '*.mjs' '*.cjs'`） | 0 | checked=774 fail=0 |
| `npm run build:all` | 0 | `dist/` 674 文件 / 60,537,079 B（vite + shijing/yujian/petal2d/viewer） |
| `node scripts/validate-content.mjs` | 0 | ERROR 0 / WARN 2（既有「丹房起火」重名、`LEDGER_RETURNS.med`）；事件 717 / 心事 265 / 开篇 42 / 回响链 46 / 人物 44 |
| `node scripts/release-check.mjs`（改动前基线） | 0 | **38 PASS / 0 FAIL** |
| `node scripts/release-check.mjs`（改动后） | **1** | **47 PASS / 5 FAIL（52 项）**；失败 5 项见 §4 |

### 3.2 Node 单元/回归测试（全部 exit 0）

| 命令 | 退出码 | 关键数字 |
|---|---:|---|
| `node scripts/test-ledger.mjs` | 0 | 222 PASS / 0 FAIL |
| `node scripts/test-first-hour.mjs` | 0 | 88 PASS / 0 FAIL / 1 WARN（Ⅲ-7 accepted WARN） |
| `node scripts/test-endings.mjs` | 0 | 99 PASS / 0 FAIL（含 E12 出定向测试） |
| `node scripts/test-fates.mjs` | 0 | 87 PASS / 0 FAIL |
| `node scripts/test-breaking.mjs` | 0 | 108 PASS / 0 FAIL |
| `node scripts/test-breaking-cine.mjs` | 0 | 135 PASS / 0 FAIL |
| `node scripts/test-duel.mjs` | 0 | 199 PASS / 0 FAIL |
| `node scripts/test-alchemy.mjs` | 0 | 125 PASS / 0 FAIL |
| `node scripts/test-alchemy-feel.mjs` | 0 | 14 PASS / 0 FAIL |
| `node scripts/test-save.mjs` | 0 | 15 PASS / 0 FAIL |
| `node scripts/test-goals.mjs` | 0 | 41 PASS / 0 FAIL |
| `node scripts/test-yujian.mjs` | 0 | 39 PASS / 0 FAIL |
| `node scripts/test-risk.mjs` | 0 | 97 PASS / 0 FAIL |
| `node scripts/test-actions.mjs` | 0 | 75 PASS / 0 FAIL |
| `node scripts/test-codex.mjs` | 0 | 80 PASS / 0 FAIL |
| `node scripts/test-economy.mjs` | 0 | 10 PASS / 0 FAIL |
| `node scripts/test-heartdemon.mjs` | 0 | 75 PASS / 0 FAIL |
| `node scripts/test-shijing.mjs` | 0 | 125 PASS / 0 FAIL |
| `node scripts/test-way-fallback.mjs` | 0 | 21 PASS / 0 FAIL |
| `node scripts/test-probe-html.mjs` | 0 | 6 PASS / 0 FAIL |
| `node scripts/test-a22f.mjs` | 0 | 3 PASS / 0 FAIL |
| `node scripts/check-chain.mjs` | 0 | OK（剑狱账只多一行、runs 只 +1） |

### 3.3 浏览器 / 实机测试（全部 exit 0，需先 `build:all`）

| 命令 | 退出码 | 关键数字 |
|---|---:|---|
| `node scripts/test-first-card.mjs --json docs/review/w7/G2/evidence/test-first-card-baseline.json` | 0 | 10 PASS / 0 FAIL；1440×900=19.5s、390×844=19.5s（目标 ≤30s） |
| `node scripts/test-fate-flip.mjs` | 0 | 31 PASS / 0 FAIL |
| `node scripts/test-title-page.mjs` | 0 | 31 PASS / 0 FAIL（八项副菜单 + 路由不变） |
| `node scripts/test-sw-nav.mjs` | 0 | 10 PASS / 0 FAIL（308 重定向 23 次、1440×900、离线直进 6 页） |

### 3.4 模拟 / 内容指标 / 审计

| 命令 | 退出码 | 关键数字 |
|---|---:|---|
| `node scripts/sim-pace.mjs --runs=40 --seed=20261216 --json=.../sim-pace-40.json` | 0 | 中位 **119 卡**（p10 108 / p90 124）；纯读 66 / 含决策 82 分；实读 72 / 88 分；重复 0.21%（10/4700）；空档年 0 |
| `node scripts/sim-pace.mjs --runs=300 --seed=20261216 --json=.../sim-pace-300.json` | 0 | 中位 **118 卡**；重复 0.29%（103/35184）；空档年 0；跨 300 世 463 个不同卡 id |
| `node scripts/density-report.mjs` | 0 | seed7 18–60 岁：36 卡 / 6951 字 / 中速 20.2 分 / 空档 0 |
| `node scripts/sim-life.mjs --runs=300` | 0 | 300 世/格；最优闭关 30 年 78.3%（120 岁） |
| `node scripts/sim-danger.mjs --runs=300` | 0 | 路事 13.1 次/世；折寿 12.8 年/世；死于路上 24.7% |
| `node scripts/sim-events.mjs 40` | 0 | 每世平均 64 张事件卡（3 类：w_pick/o_pick/goal_pick） |
| `node scripts/audit-act2.mjs` | **1** | FAIL：事件总池 717 张，不在 R-18-06 口径 687（旧阈值，未改；见 §5） |
| `node scripts/metrics-content.mjs --gate`（改动前基线） | **1** | 硬门槛 **21/25 FAIL**；同一 4 个硬失败（events 717≠687、chars 346,716≠324,488、rare.mean 24.6<30、endings 11/12） |
| `node scripts/metrics-content.mjs --gate --json=.../metrics-gate.json --md=.../metrics-gate.md`（R-18-08 版） | **1** | 硬门槛 **20/24 FAIL**（4 硬失败，硬门槛总数 25→24 因 raw pure 改为只披露）；披露未达 7 项；详见 §4/§6 |
| `node scripts/verify-rights-ledger.mjs` | 0 | `pass:true`，651/651 = **100.00%**（CLEAR 563 / BLOCKED 88）；5 首 BGM 全 CLEAR；11 条禁用音频 `files_found=[]`；record_only 4 条均 absent |
| `node scripts/verify-rights-ledger.mjs --strict` | **1** | `compliance_pass=false`：G-04 / G-06 / G-08 BLOCKED；`p0_audio_files_in_publish_tree` 仍列 11 条旧禁用音频（台账 `w6_15` 段未随 C1/C2 更新） |

> 未运行/不可运行：`scripts/audit-story.mjs`（已知缺 `public/assets/npc` 会崩，按协作约定不跑）；`scripts/regress.mjs`（硬编码 Windows Edge 路径 + 访问 `/灵墟.html`，当前 `dist` 为 `index.html/scenes.html`，脚本口径过期，未运行）；`publish.sh`/部署/`push integration|main` 未执行。

---

## 4. W7-G2 断言明细（release-check 新增 14 项）

| # | 断言 | 结果 | 实测数字 | 归属 |
|---:|---|---|---|---|
| 1 | 首卡 ≤30s 测试脚本存在 | PASS | `scripts/test-first-card.mjs` | W7-A2 |
| 2 | 首卡 ≤30s 验收结果（1440/390） | PASS | PASS 10 / FAIL 0；两视口均 19.5s | W7-A2 |
| 3 | 分享卡生成（模块 + 3 版式/3 样本/3 尺寸 PNG） | PASS | 27 张 PNG，含 1080×1350；`src/share-card*.js` | W7-F4 |
| 4 | 60s 预告片成片（横/竖，各 ≤40MB） | **FAIL** | 基线无文件；分支 `deliver/W7-F1@80fa0d3` 有 27,368,473 / 24,119,890 B，但未合入 | **W7-F1 / lead 合流** |
| 5 | 预告片封面（横/竖） | **FAIL** | 基线无文件；F1 分支 `cover-1920x1080.jpg` / `cover-1080x1920.jpg` | **W7-F1 / lead 合流** |
| 6 | 对外图库 ≥30 张（含 ≥3 竖图） | **FAIL** | `docs/packaging/W7-gallery` 仅 6 张 jpg/png（3 竖）+ 6 webp（B1 主视觉）；B8 30 张未交付 | **W7-B8（P0 缺失）** |
| 7 | BGM 授权登记（主题曲 1 + 场景 BGM 4 全 CLEAR） | PASS | L-02 5 条 `voice/bgm/*.ogg` 全 CLEAR；`src/bgm.js` 在 | W7-C1 / C2 |
| 8 | 40/300 世节奏证据（空档 0、重复 ≤2%） | PASS | 40 世中位 119 / 重复 0.21%；300 世中位 118 / 重复 0.29% | 证据：本卡 |
| 9 | 12 结局（test-endings + 280 世 7 seed 12/12） | **FAIL** | 280 世 **11/12**；缺 `out`（0 次）；默认 40 世 10/12（缺 out/demon） | **W7-E2（P0 缺失）** |
| 10 | D1 试炼斗法 2.0 测试 | PASS | `test-duel.mjs` 199 PASS；`src/duel_v2.js` | W7-D1 |
| 11 | D3 丹道/制符手感测试 | PASS | `test-alchemy-feel.mjs` 14 PASS + `test-alchemy.mjs` 125 PASS | W7-D3 |
| 12 | D5 破境试炼演出测试 | PASS | `test-breaking-cine.mjs` 135 PASS + `test-breaking.mjs` 108 PASS | W7-D5 |
| 13 | 1920×1080 截图数 ≥10（真实像素，排除 contact-sheet/keyart/watermark） | **FAIL** | 基线 **8 张**（A3 2 + D3 6）；F2 分支另有 10 张 1920×1080 未合入；A7/B5/B6/B7/B8 缺失 | **W7-F2 未合流 + A7/B5/B6/B7/B8 缺失** |
| 14 | metrics:gate 按 R-18-08（322,508 / 实读门槛 / 标注） | PASS | `scripts/metrics-content.mjs` 含 R-18-08 / 322508 / 实读门槛，且实跑已按新口径输出 | 本卡 |

> 合计：原 38 项 + 新 14 项 = **52 项**；**47 PASS / 5 FAIL**。目标「45+ 项全绿」：通过数已 ≥45，但 5 项 FAIL 未清零，不能报「全绿」。

`metrics:gate` 按 R-18-08 的实测（`docs/review/w7/G2/evidence/metrics-gate.json`）：

- 硬门槛 **20/24 FAIL**：`content.events 717（目标 687）`、`content.data_cjk_chars 346716（目标 322508）`、`r1801.rare.mean_300_pct 24.6（目标 ≥30）`、`r1802.multi_seed_280.kinds 11（目标 12）`。
- 披露未达 7 项：R-18-06 参照中位卡 119 vs 118、纯读 66 vs 65、含决策 82 vs 81、实读 72 vs 71、实读含决策 88 vs 87、重复 0.21% vs 0.13%、300 世事件覆盖 20.5% vs 100%。
- 内容量实测：事件 717 · 心事 265 · 人物 44（栏 27 / NPCS 11）· 开篇 42 · 回响链 46 · 主线 4 章 54 节点 · 图鉴 10 类 244/去重 190 · `data_*.js` 中文 **346,716**（94 文件）。
- 节奏：40 世中位 119 卡 / 纯读 66 / 含决策 82（实读 72/88）/ 重复 0.21% / 空档 0；300 世中位 118 / 重复 0.29% / 空档 0。
- 结局：默认 40 世 10/12（缺 out、demon）；280 世 11/12（缺 out；bound 22.1% 最高，单 seed 最高 27.5%）。

---

## 5. 问题清单（P0 / P1 / P2，指名归属卡）

### P0（阻断 1.0 门禁 / 发布）

1. **P0 · W7-E2 未交付：280 世 11/12，`out` 结局 0 次**
   - 证据：`metrics-gate.json` → `endings.r1802.multi_seed_280 {kinds:11, missing:["out"], counts.out:0}`；`release-check` 第 9 项 FAIL；`docs/review/w7/E2/` 不存在，远端无 `deliver/W7-E2`。
   - 影响：R-18-08 要求 1.0 正式版 12/12；当前连 1.0-rc 放行所需的「`out` 定向测试 PASS」虽由 `test-endings` 99 PASS 证明代码可达，但 280 世模拟仍 0 次。
   - 归属：**W7-E2**（+ lead 合流/口径）。

2. **P0 · W7-B8 未交付：对外图库 30 张缺失**
   - 证据：`docs/packaging/W7-gallery/` 仅 12 文件（6 jpg/png + 6 webp，B1 主视觉）；`release-check` 第 6 项 **6/30 FAIL**；远端无 `deliver/W7-B8`、无 `REPORT_W7-B8.md`、无 `docs/review/w7/B8/`。
   - 影响：F1/F2/F3 共用图库不足；`W7-B8` 为 P0。
   - 归属：**W7-B8**。

3. **P0 · W7-F1 / W7-F2 未合入基线：预告片/封面/10 张 1920 截图未进门禁**
   - 证据：F1 `deliver/W7-F1@80fa0d3` 有横/竖 mp4（27.37MB/24.12MB）、封面、逐镜表；F2 `deliver/W7-F2@b84b42a` 有 10×1920×1080 + 3×390×844 截图、胶囊 7 件、P-27 文档；两者 base 均为 `2d1fa4f`（未含 INT23）。基线 `release-check` 第 4/5/13 项 FAIL（预告片、封面、1920 截图 8<10）。
   - 归属：**W7-F1 / W7-F2**（分支已交，待 lead `merge-tree` rc0 合流后重跑；合入后 1920 截图 8+10=18 ≥10、预告片/封面转 PASS）。
   - 备注：F1 报告自述实机来源为线上 **v0.4.0**（非 1.0-rc），片尾 CTA 写 v0.4.0；合入前需 lead 决定是否重拍 1.0-rc 画面（见 P1-6）。

4. **P0 · metrics:gate 4 硬失败与口径待重发**
   - `content.events 717≠687`、`content.data_cjk_chars 346,716≠322,508`：W7-E1 新增 30 高光（ext15 24,208 汉字）造成；R-18-08 明确「W7 新增 30 高光 + 14 回响链后按实测由 lead 再发新口径」，目前新口径未发。
   - `r1801.rare.mean_300_pct 24.6<30`：E-14/15/16 稀有层 50 张在 300 世均值 24.6%（40 世 24.1%），仍低于 R-18-01 硬门槛。
   - `r1802.multi_seed_280.kinds 11≠12`：见 P0-1（W7-E2）。
   - 归属：**lead（口径复算）** + **W7-E1**（+30 事件/字数） + **W7-E2**（out） + **W7-E6**（抽卡平衡/覆盖，稀有层均值）；本卡未改阈值、未回改内容凑数。

5. **P0 · 合规严格门禁未过（G5 收口范围）**
   - 证据：`verify-rights-ledger --strict` exit 1，`compliance_pass=false`；`w6_15.open_blockers` = G-04（Steam AI 披露）、G-06（BGM 授权/替换）、G-08（OpenRAIL/AI 签收）；`p0_audio_files_in_publish_tree` 仍列 11 条旧禁用音频；台账 88 条 BLOCKED（B1 12 / B2 60 / B3 16）。
   - 说明：G2 要求的「BGM 授权登记」单点已 PASS（5 首 Ogg 全 CLEAR、`src/bgm.js` 回退在），但整包 compliance 未过，且 `w6_15` 段未随 C1/C2 更新（G-06 仍 BLOCKED）——属 **W7-G5 / W7-C1 / W7-C2 / W7-B1~B3 + lead** 收口事项。
   - 归属：**W7-G5**（合规收口）+ 上述素材卡/lead 签收。

6. **P0 · 并行/波 2 P0 卡缺失（内容/传播/体验）**
   - 远端与基线均无分支/报告/证据：**W7-E2**（P0）、**W7-E3**（P0，心事叫住率当前 300 世 109/265=41.1%，目标 ≥70%）、**W7-A7**（P0，开场走查+12 张 1920 截图）、**W7-B5**（P0，云游三机位/加载页/性能）、**W7-B8**（P0）、**W7-D7**（P0，玩法可达性 85%/80%）、**W7-F7**（P0，发布物料包+干净演练）。
   - 归属：各自卡片；**lead 需决定是否延到 1.0.1**（DISPATCH：时间不够 P1 可延，但上述为 P0）。

### P1（重要缺口 / 需处理但不直接阻断当前门禁执行）

1. **P1 · `W7-A5` 与「波 1 已合入」记录不符**：基线无 A5 报告/证据，远端无 `deliver/W7-A5` 或 `assistant/W7-A5`，`git log --all --grep=W7-A5` 无提交。A5 在 DISPATCH 属波 2 P1（水墨过场）。归属 **W7-A5 / lead 核对台账**。
2. **P1 · 波 2 P1 卡缺失**：**W7-B6**（后山五景）、**W7-B7**（移动端 390）、**W7-C4**（音画/无障兜底）、**W7-C5**（声音走查）、**W7-D2**（云游斗法点，`test-yujian` 仍 39 PASS 但无 D2 新增）、**W7-D4**（年度行动 2.0）、**W7-D6**（入口前置）、**W7-E6**（抽卡平衡/覆盖）、**W7-G3**（性能）。远端均无分支/报告/证据。归属各自卡片。
3. **P1 · W7-A6 分支未合入（P0 卡，`d277558`）**：`sim-first-hour --runs=40 --policy=light` 5 项 40/40=100%（PASS 6/0），`test-first-hour` 88/0/1、`test-endings` 99、`test-goals` 41 全过；但仅在分支，未进 `d769fbb`。归属 **lead/W7-A6**。
4. **P1 · W7-E4 自然排期早期可见度缺口**：分支报告如实披露新 14 链追加在 56 条开头队尾，自然排期 40/300 世批次覆盖 11/14 与 14/14、首世 3 年内 ≥2 条新链回响自然为 **0/40**（孤链口径 14/14）。若卡面「40 世 ≥80%」按自然排期硬判，则未达标，需 lead 定是否改排期（`src/life.js`）。归属 **W7-E4 / lead**。
5. **P1 · W7-E5 热文件排期与人数对位**：为达 40 世 ≥80%，E5 在 `src/life.js` 增专属排期（报告已列），合流需与 D 轨排期复核；第 12 人「阿蘅」用 `herb_keeper` 姜蘅承载（数据层无阿蘅 PEOPLE 条目），`a_10.png` 在瘦身仓缺失导致链卡立绘占位。归属 **W7-E5 / lead**。
6. **P1 · 数字口径在 F2/F3/F5 中混用**：F2 `P-27-store-page-2.0.md:23/79/85/129`、F3 `docs/store/landing.html:7/444-445/505-516` 同时写「事件 717（含 E1 新增 30）」与「中文 322,508 字」——717 是 E1 合流后事件数，而 322,508 是 E1 之前（R-18-08/W6-04）的字数，E1 后实测为 **346,716**（差 24,208 = `data_events_ext15.js` 汉字数）。F5 `REPORT_W7-F5.md:115` 也仍写 322,508。归属 **W7-F2 / F3 / F5 + lead 口径**（待 lead 发新口径后统一回填）。
7. **P1 · `verify-rights-ledger --strict` 的 `w6_15` 段过时**：G-06 仍 BLOCKED、仍列 11 条旧禁用音频，尽管 C1/C2 已让 5 首 BGM 全 CLEAR 入账；需 C1/C2 或 G5 更新台账 `w6_15`（不改判定逻辑）。归属 **W7-C1/C2 / W7-G5**。
8. **P1 · `audit-act2.mjs` 旧阈值 687**：基线 `node scripts/audit-act2.mjs` exit 1（`事件总池 717 张，不在 R-18-06 口径 687`）；R-18-08 仍沿用 687 但实际 717，需 lead 新口径或同步脚本。归属 **lead / W7-E7（内容 QA）/ W6-03 维护**。

### P2（清理/口径/维护）

1. **P2 · F1 可选 15s 竖版未剪**；全片硬字幕版未做（现为双软字幕轨 + 外置 SRT）；片尾 CTA 仍 v0.4.0，待 1.0-rc/正式页上线后补拍替换。归属 **W7-F1 / lead**。
2. **P2 · F2/F5 的旧档未同步**：F2 报告 §5.7 自述未改 P-01/P-02/P-04 旧口径文档；F5 的 1.0-rc 试玩包取自线上 1.0-rc（entry `index-zR0I_6LY.js`），待 W7 合流后重打。归属 **W7-F2 / F5 / lead**。
3. **P2 · 波 2 分支 base 落后**：E4/F1/F2 的 merge-base 为 `2d1fa4f`（比基线 `d769fbb` 少 INT23 的 W1 合流）；`merge-tree` 当前 rc 0，但合入后必须重跑全量门禁（尤其 `metrics:gate` 事件/字数/结局）。归属 **lead 合流**。
4. **P2 · release-check 中 40/300 节奏与 12 结局断言依赖 `docs/review/w7/G2/evidence/` 的 JSON**：若 lead 清理证据目录需同步改断言路径，或后续把 metrics 输出固定到 `docs/handoff/`。归属 **G2 后续维护 / lead**。
5. **P2 · 工作区构建产物**：`build:all` 生成根目录 `abyss.js/petal2d.js/secret-realm.bundle.js/shijing.js/walk.js/yujian.js`（未入库，已清理）；`node_modules/`/`dist/` 已在 `.gitignore`。

---

## 6. 口径不一致专节（R-18-06 vs R-18-08 / 687 vs 717 / 324,488 vs 322,508）

### 6.1 来源与数值对照

| 口径项 | R-18-06（`RULINGS_2026-12-18.md:36`） | R-18-08（`main@b348172` §9 / `RULINGS` 签字） | 基线 `d769fbb` 实测 | 差异来源 |
|---|---:|---:|---:|---|
| 事件卡 | **687** | 其余沿用 **687**（新增高光/回响后由 lead 再发新口径） | **717** | W7-E1 新增 `src/data_events_ext15.js` **+30** 张（687+30=717） |
| `data_*.js` 中文字符 | **324,488** | **322,508**（不再凑 324,488） | **346,716** | ① R-18-06→R-18-08：W6-04 去重/清理 **−1,980**（324,488→322,508）；② R-18-08→基线：E1 `ext15` **+24,208**（322,508+24,208=346,716，实测 ext15 汉字数正好 24,208） |
| 40 世中位卡 | 118 | 沿用 R-18-06 其余；W6-06F 实测 117 等以 W6 报告为准 | 119 | 模拟种子/版本实测差（+1） |
| 纯读时长 | 65 分（实读 71/87） | 对外实读约 64（raw 59 披露）；门槛改「实读 ≥60、含决策中位 ≥70」，不再以 raw 59 判 FAIL | raw 66 / 含决策 82；实读 72/88 | 口径门槛变化 + 内容变化 |
| 重复率 | 0.13% | 其余沿用 R-18-06 | 0.21% | E1/内容变化 |
| 结局 | 280 世 12/12（R-18-02） | 1.0-rc 接受 **280 世 11/12 + `out` 定向 PASS**；**1.0 正式版必须 12/12** | 默认 40 世 10/12；280 世 **11/12**（缺 out） | `out` 路线可达性未修（W7-E2） |
| 稀有层均值（R-18-01） | 300 世 ≥30% | 未改 | **24.6%** | E-14/15/16 50 张实际出现率偏低 |

### 6.2 本卡如何落地 `metrics:gate 按 R-18-08`（改什么 / 不做什么）

- **改**：字数硬目标 324,488 → **322,508**（`scripts/metrics-content.mjs:80,630`）；`pace.pure_minutes`（raw）由硬门槛改为只披露（`:634`），保留 `pace.visible_pure_minutes` / `visible_incl_decision_minutes` 实读门槛（`:636–637`）；`targets.source = R-18-08`（`:688`）；在 `content.events` 与 `r1802` 加注 R-18-08 原文（`:618,672`）。
- **不改**：事件 687、心事 265、人物 44、开篇 42、回响链 46、主线 54、图鉴去重 190 仍按 R-18-08「其余沿用」保持；稀有层 ≥30% 保持；280 世门禁按 **1.0 正式版 12/12** 保持（1.0-rc 的 11/12 例外写在 note，不作为默认放行）；300 世事件覆盖 100% 仍为披露不设硬门槛。
- **影响**：硬门槛数 25→24（raw 纯读移出硬项），通过数 21→20，硬失败仍 4 项；**没有把任何失败项改成通过**。`metrics:gate` 仍 exit 1。

### 6.3 影响与建议（待 lead 定）

1. **新口径必须由 lead 再发**：R-18-08 自己写明「W7 新增 30 高光 + 14 回响链后按实测由 lead 再发新口径」。在发布前需确定：事件是否改为 717（合入 E4/E5 后将进一步变为 701/741 等，见 §7 合流预期）、字数是否改为 346,716（或按最终合流树实测）、回响链 46→60、开篇 42→54/56。
2. **对外文案立即风险**：F2/F3 的 `717 + 322,508` 是**跨口径拼接**（事件取了 E1 后、字数取了 E1 前）；若按当前基线，正确配对要么 `717 + 346,716`，要么等新口径；F5 仍写 322,508。建议 lead 在发新口径前**不要合并对外物料页**，或先统一回填。
3. **不要用 322,508 掩盖 E1 增量**：`ext15` 24,208 汉字是 E1 实际新增正文；E1 报告称「合计 21,903 汉字」是纯正文口径，与 `data_*.js` 全字符口径（含选项/结算/字段）不同——两套口径需在 README 说明，避免再次对不上。
4. **`out` 结局**：R-18-08 的 1.0-rc 例外不等于 1.0 放行；W7-E2 未交付前，release-check 与 metrics:gate 都保持 FAIL 是正确门禁行为。
5. **`audit-act2`**：本卡不改其阈值（它仍是 687 旧口径）；待 lead 新口径后同步，或由 W7-E7 一并处理。

---

## 7. 波 2 分支实测与合流前检查

| 分支 | tip | base | merge-tree rc | 本卡实测（worktree） |
|---|---|---|---|---|
| `deliver/W7-A6` | `d277558` | `d769fbb` | 0 | validate 0（717/42/46）；`sim-first-hour --runs=40` PASS 6/0（5 项 40/40=100%）；test-first-hour 88/0/1；test-endings 99；test-goals 41 |
| `deliver/W7-E4` | `a4a7f3c` | `2d1fa4f` | 0 | validate 0（ERROR0/WARN2；事件 701 / 开篇 56 / 回响链 60）；test-first-hour 88/0/1；test-endings 99；test-ledger 222；check-chain 0 |
| `deliver/W7-E5` | `f1b1dbc` | `d769fbb` | 0 | validate 0（ERROR0/WARN2；事件 741 / 开篇 54 / 回响链 58）；test-first-hour 88/0/1；test-endings 99；test-ledger 222；check-chain 0 |
| `deliver/W7-F1` | `80fa0d3` | `2d1fa4f` | 0 | 分支内 `lingxu-trailer-60s-1920x1080.mp4` 27,368,473 B / `1080x1920` 24,119,890 B；封面 2 张；sha256sums 6 项（报告 §0） |
| `deliver/W7-F2` | `b84b42a` | `2d1fa4f` | 0 | `verify-report.json` 86/86 PASS；10 张 1920×1080 + 3 张 390×844；capsule 7 件；P-27 文档 |
| `deliver/W7-F3` | `8d83b4d` | `d769fbb` | 0 | `docs/store/landing.html`、loop mp4、gallery（仅 B1 12 文件）；未改 `/` 路由（报告） |
| `deliver/W7-F5` | `d6a8d7e` | `d769fbb` | 0 | `lingxu-1.0-rc-playable.zip` 57,156,216 B（sha256 `96afb3ea…`，报告）；`verify_f5.py` 156/156（报告） |
| **缺失** | — | — | — | `B5 B6 B7 B8 C4 C5 D2 A5 A7 D4 D6 D7 E2 E3 E6 F7 G3`（远端无分支） |

> 合流前复核：E4/E5 都会改 `src/life.js` + `validate-content.mjs`，且各自带来事件/开篇/回响链增量（E4 → 701/56/60；E5 → 741/54/58，均为单合并分支口径），final 合流后 `metrics:gate` 的 687/322,508/46 口径会进一步偏离；lead 合流时需按最终树重跑并一次定口径。E4 与 E5 的 `test-first-hour` 均 88/0/1、`test-endings` 99、`test-ledger` 222，未回归。

---

## 8. 待 lead 定

1. **新口径发布**：事件（687→717→合流后更多）、字数（322,508 vs 346,716）、回响链（46→60）、开篇（42→54/56）、结局（11/12 vs 12/12）；发布前 README/商店/落地页不得混用 717 + 322,508。
2. **合流顺序**：F1/F2/F3/F5、A6、E4/E5 是否本轮合入；合入后重跑 `release-check`（预计 1920 截图 8+10=18、预告片/封面转 PASS，仍缺 B8 30 张）与 `metrics:gate`。
3. **缺失 P0 卡**：E2/E3/A7/B5/B8/D7/F7 是否补交或书面延到 1.0.1（DISPATCH 只允许 P1 延后，P0 需明确裁决）。
4. **`out` 结局**：是否接受 1.0-rc 11/12 + `out` 定向 PASS 先行，同时把 release-check 的 12 结局硬断言保留到 W7-E2 修复。
5. **合规**：88 条 BLOCKED（B1/B2/B3）与 G-04/G-06/G-08 的解除责任人与时点；`w6_15` 段是否由 C1/C2 回填 BGM 状态。
6. **`audit-act2` / `audit-story` / `regress.mjs`**：前者阈值是否随新口径同步；后两者是否退役/更新（`regress.mjs` 仍访问不存在的 `/灵墟.html` 且硬编码 Windows Edge 路径）。

---

## 9. 证据清单（`docs/review/w7/G2/`）

- `evidence/gate-summary.tsv`：全部命令 / 退出码 / 关键数字汇总。
- `evidence/metrics-gate.json` / `.md`（R-18-08 最终）与 `evidence/metrics-gate-baseline.json` / `.md`（改动前基线对照）。
- `evidence/sim-pace-40.json` / `sim-pace-300.json`；`evidence/test-first-card-baseline.json`。
- `evidence/branch-state.tsv`、`evidence/w7-branch-matrix.tsv`、`evidence/ls-remote-w7.txt`。
- `evidence/logs/`：`node-check-all.log`、`build-all.log`、`npm-ci.log`、`release-check-baseline.log`、`release-check-g2.log`、`metrics-gate*.log`、全部 `test-*.log`、`validate-content.log`、`verify-rights-ledger*.log`、`sim-*.log`、`density-report.log`、`audit-act2.log`、`wave2-{A6,E4,E5}-*.log`。

---

## 10. 推送状态与交付

- 推送命令：临时 `GIT_ASKPASS`（Username→`x-access-token`，Password→token；仅进程环境变量，未写入文件/remote URL/`.git/config`；`credential.helper` 清空）执行 `git -c credential.helper= push origin HEAD:refs/heads/deliver/W7-G2` → **成功（rc=0，非 403，无需 bundle）**。
- 远端实测：`git ls-remote origin refs/heads/deliver/W7-G2` → `fbb3b08b55716a4f13c00972f8973150ab35fb1e`（与本地 HEAD 一致；回填本段后的文档提交为快进追加，最终 tip 以 `ls-remote` 为准）。
- 未 push `main` / `lingxu/integration`；未 force；未部署。
- 交付副本：`deliver/W7-G2/REPORT_W7-G2.md`（与本报告同文）、`deliver/W7-G2/manifest.txt`、`deliver/W7-G2/SHA256SUMS.txt`。
