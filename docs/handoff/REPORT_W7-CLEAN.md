# REPORT W7-CLEAN · 终审三项技术缺口收尾

> **碰热文件**：本票改了 `src/scenes.js`（热文件，改动段见 §1.4；顶部已加 W7-CLEAN 标注段），另改 `index.html` / `panorama.html`（仅 poster 一处）；**未改** `scenes.html`、`src/life.js`、卡池/排期权重、路由、存档 key、数值判定。
> 基线：`lingxu/integration @ 746dfc62f9389c81746b8a730dacdd4da16f9138`（1.0-rc.1）。
> 日期：2026-12-19（Asia/Shanghai）。
> 交付：`deliver/W7-CLEAN/`、`docs/handoff/REPORT_W7-CLEAN.md`、证据 `docs/review/w7/CLEAN/`。
> 红线：未改卡池与排期权重（CAL 成果保持）；未删任何 CG（字段/图鉴条目/卡面全部保留）；未 push `lingxu/integration` / `main`、未 force。

---

## 0. 结论摘要

1. **P0 404 已清零（关键路径）**：真实 Chromium 1440/390 跑完「标题页 → 首启身份 → 首卡 → 命格翻牌 → 测灵根 → 舆图/年度行动 → 首笔因果账/账本 → 结局终章页」+「图鉴：百册 → CG 与实机掠影（全 CG 已见并滚到底）」，**唯一 404 URL 97 → 0，404 事件 209 → 0**；JS pageError 仍 0/0，横向溢出仍 0。静态盘查 260 项未落盘引用 → 关键路径可请求项 0（236 项改走墨迹/首字/「立绘暂缺」占位；剩余 21 项为 oldImg/hero 兜底常量与未调用的 `playOpening` mp4）。
2. **P1 单 seed 22.5% 已复现、归因并给结论**：标准 7 seed（1,2,3,4,5,100,999）中**仅 seed1 超限**：雷 **9/40 = 22.5%**；其余 ≤17.5%；280 世合并 **12/12**、最高 **11.43%**（雷/账 32/280）。扩展扫描 1..25 + 100/999/默认：超限 seed 为 **1(雷22.5%)、7(碑20%)、9(雷20%)、10(账22.5%)、20261216(碑20%)**。二分归因：**E6 的 0.045 主拍让拍槽改变 PRNG 流是最大放大器（关 E6：雷 9→3）**；回退 CAL 权重仍 8/40=20%；E2 改 normal 仍 8/40=20%；E2 退回旧轮廓仍 bound 8/40=20%；pre-E2 全旧脚本为 2/40=5% 但破坏 12/12 且非当前规则。**在不改卡池/排期权重的约束下，没有可复现的合法最小修法**（非雷轮廓渡劫成算已顶 0.75、仅允许一次重试，失败合法落雷；单 seed N=40 的二项波动与 17.5% 上限本身冲突）。**请 lead 裁定：17.5% 是逐 seed 生效，还是只看 280 合并。**
3. **P2 口径收口清单已出**：`docs/review/w7/CLEAN/SCOPE_TABLE.md`（并同步到 `deliver/W7-CLEAN/SCOPE_TABLE.md`），覆盖事件数 687/717/755、字数 322,508/346,716/385,508/385,679（含旧 324,488）、开篇 42/68（及覆盖率 100%/97.1%）、回响链 46/72、含决策时长 81/95/98、40 世节奏整组、单 seed 结局上限、E1/E4/E5 新卡出现率；每项给候选值/定义与来源/影响文档/定后要改文件/待 lead 一句话，**未替 lead 选**。
4. **门禁全过或如实报**：`test-first-hour` **88/0/1**、`test-endings` **107/0**、`test-codex` 80/0、`test-first-card` 10/0、`sim-endings` 280 世 **12/12**、稀有层 40/300 覆盖 100%/100% + 300 世均值 **42.1%**（≥30）、`sim-pace` 中位 **129 卡**（≥118）、`validate-content` **ERROR 0 · WARN 2**、`check-chain` exit 0、`build:all` exit 0、`release:check` **60 PASS / 0 FAIL**、`metrics:gate` **如实 18/24 PASS / 6 FAIL**（未改阈值）。

---

## 1. 一、404 缺图收口（P0）

### 1.1 完整 404 清单（修复前）

采集方式：`docs/review/w7/CLEAN/tools/clean_404_probe.py`（Chromium headless，1440×900 与 390×844 双视口，真实点击走关键路径；图鉴覆盖百册 + CG 与实机掠影且将全部剧情 CG/结局四族置已见）。完整前后对比与逐 URL 清单见 `docs/review/w7/CLEAN/404-BEFORE-AFTER.md`、`json/probe-baseline.json`。

| 类别 | 修复前（唯一 URL） | 典型 URL | 修复后 |
|---|---:|---|---:|
| CG 缺图（剧情 CG 图鉴 28 + 首小时派生/随机） | 28 | `assets/cg/s01_gate.webp`、`s02_broom..s14_night`、`ch1_coal..ch4_tea`、`trib_q`、`trib_stage`、`death`、`end_*`（7） | 0 |
| 实机掠影 `GALLERY` | 66 | `assets/pano/abyss-*` … `assets/pano/realm8`（全部无落盘） | 0 |
| 旧 NPC 立绘（动态撞到的子集） | 2 | `assets/npc/d_01.png`、`assets/npc/n72.webp`（首次基线还撞到 `w7-e5-qingwu` / `b_10` / `c_08` / `c_09` / `c_10` 等随机组合） | 0 |
| 标题页 `<video poster>` | 1 | `assets/video/intro-a-poster.jpg` | 0 |
| **动态实测合计** | **97 URL / 209 次** | — | **0 / 0** |

静态盘查（`tools/clean_static_scan.mjs`，全量卡面/人物/NPC/图鉴/固定字面量 vs dist；`json/static-baseline.json`）：

| 静态分类 | 修复前未落盘（唯一） | 修复后未落盘（关键路径可请求） | 修复后走兜底（不发请求） |
|---|---:|---:|---:|
| 卡面 `art`（含 people/事件卡/NPC 卡） | 36 | 0 | 36 |
| 卡面 `cg`（含派生 `s*`、`ch*`、`w7-e5-*`） | 35 | 0 | 35 |
| 图鉴 `CG_LIST` | 28 | 0 | 28 |
| `NPC_POOL` 立绘 | 73 | 0 | 73 |
| `GALLERY` 实机掠影 | 66 | 0 | 66 |
| 固定字面量（oldImg/hero/playOpening 兜底等） | 22 | 21（非关键路径/兜底常量，实测未触发请求） | — |
| **合计** | **260** | **21（均非关键路径）** | **236** |

根因与 W7-GATE 判断一致并扩大：实际落盘 CG 只有 W7-B2 的 `w7-e1..w7-e30`；主线十四幕按 id 自动派生 `s01_gate..s14_night`、章节 `ch1_coal..ch4_tea`、E5 建议键 `w7-e5-*` 都没有文件；旧 `assets/npc/<art>` 在本包只保留 `w7/` 与 `h04r/` 两套；图鉴 `GALLERY` 66 张实机掠影在 clone/dist 中无 `assets/pano/*`；标题 poster `intro-a-poster.jpg` 缺失。

### 1.2 修法（对齐实际文件 / 复用墨迹兜底；不删 CG）

- **CG**：新增 `CG_SHIPPED = w7-e1..w7-e30`。`cgBanner()` 对不在集合的 CG 直接渲染现有墨迹纹样（`.ev-cg-wrap.ev-cg-fallback`），不再输出注定 404 的 `<img>`；`CG_LIST`、`cgSeen`、E1/E5 的 `cg` 字段全部保留。图鉴中已见但未落盘的 CG 显示墨迹占位（`.cg-cell-pending`「墨迹未成」）；只有落盘 CG 才绑定 `.cg-cell` 与 lightbox。
- **实机掠影**：`GALLERY` 66 张当前无落盘文件，渲染墨迹占位格（`.gal-pending`）保留标题与数量，不再发 66 个 404；留 `GALLERY_SHIPPED` 登记位，后续放回 `public/assets/pano` 可恢复。
- **旧 NPC 立绘**：`portraitUrl()` 只返回已落盘的 `w7/` 与 `h04r/` 映射，未命中返回空串；`preloadArt()` 跳过空 URL；`portraitFbAttr()` 不再指向缺失旧图；事件卡 / NPC 槽 / 人物栏 / 人物面板 / 命簿 / 同行列表在无图时不输出 `<img src>`，保留既有首字与「立绘暂缺」占位。同人物旧引用对齐：`sword_keeper.png → h04r-nvzi.webp`、`dao_lv_wenrou.png → qingwu.webp`、`dao_lv_swordgirl.png → baitang.webp`、`b_08.png`+小满 / `b_09.png`+赵阈按 hint 命中 `xiaoman` / `zhaoyu`。
- **标题页 poster**：`index.html`、`panorama.html` 的 `poster` 对齐到已落盘 `./assets/art/w7/keyart-title-16x9.webp`。

### 1.3 证据

- 前后对比：`docs/review/w7/CLEAN/404-BEFORE-AFTER.md`
- 动态原始 JSON：`json/probe-baseline.json`、`json/probe-after.json`（含每视口 steps/errors；after `unique404=0, total404Events=0`，walk 两视口都到达 map/首账/结局终章页，codex 正常打开）
- 静态原始 JSON：`json/static-baseline.json`、`json/static-after.json`
- 日志：`logs/probe-baseline.log`、`logs/probe-after.log`、`logs/static-baseline.log`、`logs/static-after.log`
- 工具：`tools/clean_404_probe.py`、`tools/clean_static_scan.mjs`

### 1.4 碰热文件改动段（`src/scenes.js`）

| 行号（改后） | 改动 | 回滚方式 |
|---|---|---|
| L1–L9 | 顶部 W7-CLEAN 标注段（范围/回滚/未改卡池排期） | 删标注段 |
| L338、L389–L390、L397 | 同人物旧立绘对齐（守剑人→h04r-nvzi、dao_lv_wenrou→qingwu、dao_lv_swordgirl→baitang、hintMap 小满/赵阈） | 删对应映射项 |
| L433–L466 | `portraitUrl()` 未命中返回空串（不再兜 `./assets/npc/${art}`）；`portraitFbAttr()` 不再指向缺失旧图 | 恢复末尾旧路径与旧 fb |
| L3231–L3238、L3284–L3293 | 图鉴 CG 未落盘占位 `.cg-cell-pending`；实机掠影占位 `.gal-pending` + `GALLERY_SHIPPED` | 恢复直接 `<img>` |
| L7446–L7455 | `npcSlot` 无图不输出 `<img>` | 恢复无条件 `<img>` |
| L7778 | 命簿人物小卡无图走首字 | 恢复 |
| L8743–L8762 | `CG_SHIPPED` / `CG_INK_BG`；`cgBanner()` 未落盘走墨迹兜底 | 恢复直接 `<picture><img>` |
| L7778、8895、10623 等 | 事件卡/命簿/人物面板/同行/好友/人物栏无图不请求，`preloadArt` 跳过空 URL | 逐处恢复 |

非热文件：`index.html` L383、`panorama.html` L767（仅 poster 属性 1 行）。

---

## 2. 二、单 seed 结局占比 22.5%（P1）

### 2.1 复现（标准 7 seed × 40 = 280 世）

命令：`node scripts/sim-endings.mjs --runs=40 --seed=<seed> --json=...`（基线 746dfc6；本票未改 `src/life.js` / `scripts/sim-endings.mjs`）。完整数据：`json/endings-summary-baseline.json`、`json/endings-baseline/seed-*.json`、`logs/sim-endings-baseline-seed-*.log`。

| seed | 最高单类 | 次数/40 | 占比 | 结局类数 | none |
|---:|---|---:|---:|---:|---:|
| 1 | **雷 thunder** | **9** | **22.50% OVER** | 11 | 2 |
| 2 | 账 bound | 6 | 15.00% | 12 | 1 |
| 3 | 雷 thunder | 4 | 10.00% | 12 | 1 |
| 4 | 碑 stele | 7 | 17.50% | 12 | 0 |
| 5 | 碑 stele | 7 | 17.50% | 11 | 1 |
| 100 | 账 bound | 5 | 12.50% | 11 | 2 |
| 999 | 账 bound | 6 | 15.00% | 12 | 0 |
| 默认 20261216 | 碑 stele | 8 | 20.00% OVER | 10 | 0 |
| **合并 280（7 seed）** | **雷/账** | **32/32** | **11.43%** | **12/12** | 7 |

- 标准 7 seed 中**仅 seed1 超 17.5%**；与 W7-GATE 完全一致（9/40、雷 22.5%）。
- 扩展扫描 seeds 1..25 + 100/999 + 默认（`endings-summary-baseline.json` `scan_over_17_5`）：超限 **1（雷 22.5%）、7（碑 20%）、9（雷 20%）、10（账 22.5%）、20261216（碑 20%）**；其余 ≤17.5%，说明这不是某个 seed 的 bug，而是单 seed N=40 的统计抖动。

### 2.2 二分归因（seed1，当前 life + sim；均未改仓库）

| 变体（临时副本） | 改动 | seed1 最高单类 | 雷 | 结论 |
|---|---|---:|---:|---|
| current | 无 | 雷 9/40=22.5% | 9 | 复现 |
| **E6 让拍槽关闭** | 回退 `W7-E6` `drawEvent` 0.045 让拍槽（恢复仅 `e_/m_/d_` 日常） | bound 6/40=15.0% | **3** | **最大放大器（9→3），但属于排期/卡池改动，本票禁止** |
| **CAL 权重回退** | 回退 `W7-CAL` 三处排期权重（E5 让拍 1/4、名场面共享、稀有层加权） | 雷 8/40=20.0% | 8 | 仍超限，单独回退不够 |
| **E2 难度口径** | `sim-endings` easy → normal | 雷 8/40=20.0% | 8 | 仍超限 |
| **E2 轮廓退回** | `ROUTES` 退回 pre-E2（碑8/雷3/casual3） | bound 8/40=20.0% | 7 | 仍超限（换成 bound） |
| pre-E2 全旧脚本 | `scripts/sim-endings.mjs` 退回 `c2f1692^` | 雷 2/40=5.0% | 2 | 仅归因对照；会破坏 12/12（out/demon）且不代表当前规则 |

机制：非雷轮廓渡劫成算被 `tribChance` 上限钳在 **0.75**（日志实测 rate=0.750），失败后游戏规则只允许一次「再登台」（余寿 ≥20 才可），再失败即合法落「雷」。seed1 的 7 个非雷轮廓撞上 0.75×失败（含二次失败），叠 2 个雷轮廓 = 9/40；E6 的 0.045 让拍槽改变了事件抽卡/随机流，使 seed1 抽到不利序列。证据：`json/endings-ablation.json`、`json/endings-ablation-*-seed1.json`、`logs/endings/*.log`。

### 2.3 是否可最小改动压到 ≤17.5%

- **未改**（本票要求不动卡池与排期权重）：唯一能压到 seed1 ≤17.5% 的是关掉 E6 让拍槽（雷 3/40），但它直接改排期权重/卡池；CAL 回退、E2 难度或旧轮廓都仍 >17.5%。合法 sim-endings 侧没有可复现的最小修法。
- **需要 lead 裁定口径**：17.5% 是**逐 seed 生效**，还是只看 **280 世合并**（当前 12/12、合并最高 11.43%）。若坚持逐 seed ≤17.5%，需要单独开票调整模拟轮廓/门槛（且不能动 CAL 卡池与权重的约束需放宽或另立规则）。

---

## 3. 三、口径收口清单（P2）

完整表：`docs/review/w7/CLEAN/SCOPE_TABLE.md`（9 行：5 项必需 + 4 项关联），摘要：

| 项 | 候选值 | 当前实测 | lead 待拍板 |
|---|---|---|---|
| 事件数 | 687（R-18-06）/ 717（E1 后）/ 755（当前） | **755** | 三选一（755 需发新 R-18 口径） |
| 字数（`data_*.js` 中文） | 322,508（R-18-08）/ 346,716（E1 后）/ 385,508（INT25/CAL）/ 385,679（当前，97 文件；旧 324,488 仍在多份文案） | **385,679** | 四选一并定是否含注释/选项/结算 |
| 开篇 | 42（R-18-06）/ 68（当前） | **68**；覆盖率 66/68=**97.1%** | 42/68 二选一；覆盖率门槛 100% 还是接受 97.1% |
| 回响链 | 46（R-18-06）/ 72（当前） | **72** | 46/72 二选一 |
| 含决策时长 | 81（R-18-06）/ 95（当前 raw，在上限）/ 98（当前实读） | raw 95 PASS 边界；实读 **98 FAIL（>95）** | 对外/门槛按 81/95/98 哪套；上限 95 是否调整 |
| 关联：40 世节奏 | 118/65/81/0.13%（R-18-06）→ 当前 129/77/95/80/98/0.04% | 见 `sim-pace-40.json` | 是否整组重发 |
| 关联：单 seed 结局 | 17.5% 逐 seed vs 280 合并 11.43% / 12/12 vs 22.5% seed1 | 见 §2 | 见 §2.3 |
| 关联：E1/E4/E5 新卡出现率 | 单卡 60% / 批次覆盖 100% / 分层（覆盖+均值） | 见 `occurrence-gate.json` | 按哪套验收 |

每项的定义/来源/影响文档/选定后需改文件（含 `scripts/metrics-content.mjs`、`RULINGS_2026-12-18.md`、README、P-01/P-02/P-08/P-16/P-20/P-25/P-27/P-29/P-30*/P-31、`docs/store/landing.html` 等）见 `SCOPE_TABLE.md`。**本票未改任何阈值与对外数字。**

---

## 4. 门禁（本机基线 746dfc6 + W7-CLEAN 复跑，如实）

| 门禁 | 实测 | 结论 |
|---|---|---|
| `node scripts/test-first-hour.mjs` | **PASS 88 · FAIL 0 · WARN 1**（Ⅲ-7 陈执事记忆点既有 WARN） | 达标 |
| `node scripts/test-endings.mjs` | **107 PASS / 0 FAIL** | 达标 |
| `node scripts/test-codex.mjs`（附加） | 80 PASS / 0 FAIL | 达标 |
| `node scripts/test-first-card.mjs`（附加） | 10 PASS / 0 FAIL，19.5s | 达标 |
| `sim-endings` 7 seed × 40 | 280 世 **12/12**；合并最高 11.43%；单 seed 最高 **22.5%（seed1 雷 9/40）** | 280 达标；单 seed 已如实披露，待 lead 口径 |
| 稀有层（R-18-01） | 40 世覆盖 **100%** / 300 世覆盖 **100%** / 300 世均值 **42.1%**（≥30） | 达标 |
| `node scripts/sim-pace.mjs --runs=40` | 中位 **129 卡**（≥118）；纯读 77/实读 80；含决策 95/实读 98；重复 0.04%；空档年 0 | 中位达标；含决策实读 98 如实报 |
| `node scripts/validate-content.mjs` | **ERROR 0 · WARN 2** | 达标 |
| `node scripts/check-chain.mjs` | exit 0（`OK 剑狱账只多一行、runs 只 +1` 等全段通过） | 达标 |
| `npm run build:all` | **exit 0**；slim-dist 合计 -24.32 MiB（34.07→9.75 MiB）；dist 224 文件 / 29,170,390 B | 达标 |
| `node scripts/release-check.mjs` | **60 PASS / 0 FAIL** | 达标 |
| `node scripts/metrics-content.mjs --gate` | **exit 1；硬门槛 18/24 PASS / 6 FAIL**（未改阈值）：`content.events 755≠687`、`content.ledger_openers 68≠42`、`content.echo_chains 72≠46`、`content.data_cjk_chars 385679≠322508`、`pace.visible_incl_decision_minutes 98 超 70–95`、`reach.openers_coverage_pct 97.1%≠100%`；其余 18 项 PASS（含稀有层 42.1%、280 世 12/12、图鉴 244/190） | 如实报 |

日志：`docs/review/w7/CLEAN/logs/gates/*.log` 与 `*.rc`；`metrics-gate.json/.md`、`sim-pace-40.json`。

---

## 5. 证据与交付索引

- 报告：`docs/handoff/REPORT_W7-CLEAN.md`（本文件）；`deliver/W7-CLEAN/REPORT_W7-CLEAN.md`（同步副本）
- 交付：`deliver/W7-CLEAN/`
  - `REPORT_W7-CLEAN.md`、`SCOPE_TABLE.md`、`HANDOFF.txt`、`SHA256SUMS.txt`、`diffstat.txt`、`w7-clean.patch`
  - `json/`：`probe-baseline.json`、`probe-after.json`、`static-baseline.json`、`static-after.json`、`endings-summary-baseline.json`、`endings-ablation.json`、`metrics-gate.json`、`metrics-gate.md`、`sim-pace-40.json`
- 证据：`docs/review/w7/CLEAN/`
  - `404-BEFORE-AFTER.md`、`SCOPE_TABLE.md`
  - `tools/clean_404_probe.py`、`tools/clean_static_scan.mjs`、`tools/gate_browser_ref.py`
  - `json/`（同上 + `endings-baseline/seed-*.json`、`endings-ablation-*-seed1.json`）
  - `logs/`（probe/static/endings/gates）
  - `shots/`（探针失败截图位，after 无失败）
- 改动源码（3 文件）：`src/scenes.js`（+56/-25）、`index.html`（1 行）、`panorama.html`（1 行）；**未碰** `src/life.js`、`scripts/sim-endings.mjs`、卡池/排期权重、`scenes.html`。

---

## 6. 推送与交付方式

- 交付分支：`deliver/W7-CLEAN`（基于 `lingxu/integration @ 746dfc6`）；只 push 该分支，不 push `lingxu/integration`/`main`、不 force。
- 命令：`GIT_ASKPASS=<临时脚本> git -c credential.helper= push origin HEAD:refs/heads/deliver/W7-CLEAN`（token 仅在临时 askpass 进程环境变量使用，脚本已删，未写入仓库/报告/日志）。
- 结果：**成功（PUSH_RC=0）**，`* [new branch] HEAD -> deliver/W7-CLEAN`；提交 `a6f1ec831b72e2246ac64419383b649093e0851d`。
- push 后 `git ls-remote` 实测（`docs/review/w7/CLEAN/logs/ls-remote-after.txt`）：

```text
a6f1ec831b72e2246ac64419383b649093e0851d	refs/heads/deliver/W7-CLEAN
746dfc62f9389c81746b8a730dacdd4da16f9138	refs/heads/lingxu/integration
60b7e3abd7e160971e56ede01dc412d49b8c5a16	refs/heads/main
```

- 未 push `lingxu/integration`/`main`、未 force、未部署；推送回执后仅对报告/HANDOFF/SHA256SUMS 做一次快进追加提交。
