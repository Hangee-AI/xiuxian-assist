# REPORT W7-GATE · 1.0-rc 终审（只核不改源码，复跑为准）

- 日期：2026-12-19（Asia/Shanghai）
- 基线：`lingxu/integration @ 746dfc62f9389c81746b8a730dacdd4da16f9138`（LX-INT27，`package.json` = `1.0.0-rc.1`）
- 范围：只读复跑与重新打包；**未改任何 `src/**`、路由、存档 key、门禁脚本与阈值**；未 push `main`、未 force、未部署。
- 交付：`deliver/W7-GATE/`、`docs/handoff/REPORT_W7-GATE.md`、`docs/review/w7/GATE/`（日志 / 截图 / JSON / 工具）
- 说明：本报告所有数字均为本机在 `746dfc6` 重新构建后复跑所得，未引用他人历史数字；历史文档数字只在「待 lead 定」里作对照。

---

## 0. 结论摘要（只列事实）

1. **重新打包完成**：`npm ci`（首次因 electron 二进制下载超时失败，改用 `ELECTRON_SKIP_BINARY_DOWNLOAD=1` 成功）→ `npm run build:all` exit 0 → `release:check` **60 PASS / 0 FAIL**。`dist` = **224 文件 / 29,169,239 B**。`lingxu-1.0.0-rc2-playable.zip` = **230 文件 / 22,163,065 B**，sha256 `8675c73394f6fc82d707a8b16bece2459e4c9079594b393292eb38ebd1c265ea`，`unzip -t` 通过，解压后 `dist/` 与工作区 `dist/` **逐字节一致（diff 0 行）**。
2. **包内实机三件通过**：页脚 `v1.0.0-rc.1 · 存档只留本机`；首卡真实点击 **14.61s / 14.62s**（模型口径 19.5s）；图鉴 `旧册 10 类 244 项（去重 190）· 新玩法 6 类 73 项单列`，无 317 / 263 / 331 / 277。
3. **0.4 Gate 实测**：首世 40 世中位 **129 卡 / 纯读 77 分 / 含决策 95 分（实读 80 / 98）**、重复 **0.04%**、空档 0；`test-endings` **107/0**、280 世 **12/12**（合并最高 **11.43%**，**单 seed 最高 22.5%**）；`test-first-hour` **88/0/1 WARN**；390/1440 关键路径全走通且**无横向溢出、无 JS pageError**（有 404 资源告警，见 §2.7）；`metrics:gate` 硬门槛 **18/24 PASS / 6 FAIL**（如实复跑，未改阈值）。

---

## 1. 重新打包并验证

### 1.1 安装与构建

| 步骤 | 命令 | 结果 | 证据 |
|---|---|---|---|
| 依赖 | `npm ci` | 首次 exit 1：`node_modules/electron` 的 `install.js` 下载 `connect ETIMEDOUT 57.155.223.240:443` | 终端输出（已归档摘要） |
| 依赖（重试） | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci` | exit 0，`added 423 packages in 5s` | — |
| 构建 | `npm run build:all` | **exit 0**；slim-dist 合计 `-24.32 MiB`（34.07 → 9.75 MiB） | `docs/review/w7/GATE/logs/build-all.log`、`build-all.rc` |
| 发布检查 | `node scripts/release-check.mjs` | **exit 0；60 PASS / 0 FAIL** | `logs/release-check.log`、`release-check.rc` |

构建指纹（本次 `dist`）：

- `entry_js = assets/index-D2QucCYV.js`（sha1 `9bc29ad45de99064b45a8ec9408a47096f502e4a`）
- `entry_css = assets/index-B-9Cjs8w.css`
- `dist/scenes.js` sha1 `5a3f1a00bf2937f8e8185aff3bbd47f014b1bfe2`（730,393 B）
- `dist`：**224 文件 / 29,169,239 B**

### 1.2 可玩包

```text
$ python3 deliver/W7-GATE/make_playable.py --dist dist
OK /workspace/lingxu/deliver/W7-GATE/lingxu-1.0.0-rc2-playable.zip
bytes=22163065 files=230 sha256=8675c73394f6fc82d707a8b16bece2459e4c9079594b393292eb38ebd1c265ea
dist_files=224 dist_bytes=29169239 source_commit=746dfc62f938
```

| 项 | 实测值 |
|---|---|
| 包名 | `deliver/W7-GATE/lingxu-1.0.0-rc2-playable.zip` |
| 字节数 | **22,163,065 B**（≤60,000,000 B） |
| 文件数 | **230**（224 个 `dist/` 文件 + 6 个顶层文件；ZIP 条目 250 含目录） |
| 解压后字节 | 29,186,000 B（dist 29,169,239 B + 顶层脚本/文档 16,761 B） |
| sha256 | `8675c73394f6fc82d707a8b16bece2459e4c9079594b393292eb38ebd1c265ea` |
| 顶层结构 | `lingxu-1.0.0-rc2-playable/`：`START.md`、`OFFLINE.md`、`FEEDBACK.md`、`feedback-template.csv`、`start.py`、`start.bat`、`dist/` |
| 完整性 | `unzip -t` → `No errors detected`（exit 0） |
| 与 dist 一致 | `diff -rq dist <解压>/.../dist` → **0 差异**（exit 0） |
| 清单 | `deliver/W7-GATE/pack-meta.json`、`manifest.json`、`SHA256SUMS.txt` |

证据：`logs/pack.log`、`logs/zip-sha256.txt`、`logs/unzip-t.log`、`logs/diff-dist-pkg.log`、`logs/zip-listing.txt`。

### 1.3 包内实机验三件

命令：`python3 docs/review/w7/GATE/tools/gate_browser.py --pkg /tmp/gate-pkg/lingxu-1.0.0-rc2-playable --out docs/review/w7/GATE`（真实 Chromium `/opt/google/chrome/chrome`，经包内 `start.py` 启动；全程来自解压后的 zip）。

| 验证项 | 1440×900 | 390×844 | 证据 |
|---|---|---|---|
| 页脚版本 | **`v1.0.0-rc.1 · 存档只留本机`**（无 `0.4.0`） | 同左 | `shots/01-title-footer-{1440,390}.png` |
| 首卡时间（从点「启航」起真实计时） | **14,611 ms（14.61 s）**，首卡「你从哪儿来」 | **14,624 ms（14.62 s）**，同卡 | `shots/03-first-card-{1440,390}.png`；`json/browser-gate.json` |
| 首卡模型口径（另附 `test-first-card`） | **19.5 s**（10 PASS / 0 FAIL） | **19.5 s**（10 PASS / 0 FAIL） | `logs/test-first-card.log`、`json/first-card-result.json` |
| 图鉴数字 | 标题：`旧册 10 类 244 项（去重 190）· 新玩法 6 类 73 项单列`；进度：`旧册 13 / 244 · 去重 12 / 190`、`新玩法 8 / 73 · 独立计数`；无 317 / 263 / 331 / 277；无 console error、无横向溢出 | 同左 | `shots/10-codex-{1440,390}.png`、`10b-codex-groups-*.png`、`json/browser-gate.json` |

`test-codex` 独立复跑：**80 PASS / 0 FAIL**（`logs/test-codex.log`）。

---

## 2. 0.4 Gate 全量复跑（逐项实测值）

### 2.1 首世时长（`sim-pace --runs=40`）

命令：`node scripts/sim-pace.mjs --runs=40 --json=... --tsv=... --ids=...`（exit 0，seed base `20261216`）。

| 指标 | 实测（中位） | p10 / p90 | 门禁 |
|---|---:|---|---|
| 每世事件卡 | **129** | 121 / 131（min 117 / max 137 / mean 127.2；主拍 65 + 余拍 64） | ≥80 PASS |
| 纯读（raw，450 字/分） | **77.0 分** | 69.7 / 83.5 | 仅披露（60–90 内） |
| 含决策（raw，+8s/卡） | **95.0 分** | 86.7 / 100.7 | 70–95 PASS（边界） |
| 实读纯读 | **80.0 分** | — | 60–90 **PASS** |
| 实读含决策 | **98.0 分** | — | 70–95 **FAIL**（98 > 95） |
| 空档年（40 世合计） | **0** | — | =0 PASS |
| 决策点合计中位 | 192（可决策卡 128 / 多选 127 / 年度行动 64） | — | — |
| 字数（40 世） | density 中位 34,728 字（合计 1,385,242）；实读中位 36,139 字 | — | — |

证据：`logs/sim-pace-40.log`、`json/sim-pace-40.json`、`sim-pace-40.tsv`。

> 说明：`metrics:gate` 位 `pace.visible_incl_decision_minutes = 98`，超过卡面 70–95 上限，按当前门槛为硬 FAIL（不是"通过"）。

### 2.2 事件卡数量与重复率

- 事件池：`life.EVENTS` = **755 张**（`metrics:gate` 同源）。
- 40 世模拟（`sim-pace`）：共抽 **5,087 张**，重复 **2 张** → 重复率 **0.04%**（去重率 99.96%）；每世唯一中位 128；余拍重复 0；跨 40 世见过不同 card id **548 张**；空档年 0。
- 300 世可达性（`metrics:gate` 的 `reachability-report` life 口径）：事件覆盖 **243 / 755 = 32.2%**（缺 512 张；披露项，目标 100%，未达）。
- `sim-events.mjs 40` 原始输出：一生平均 64.0 次、0.80 次/年，但只抽到 **3 类**（`w_pick` / `o_pick` / `goal_pick`）。原因：该脚本 `newLife` 后未初始化 `origin/way`，不进入完整事件池；因此**事件卡与重复率以 `sim-pace` / `metrics:gate` 为准**，此项如实记录，未拿它凑数。证据：`logs/sim-events-40.log`。

### 2.3 新卡出现率（三种口径 + 口径差异）

工具：`docs/review/w7/GATE/tools/occurrence-gate.mjs`；口径与 `scripts/metrics-content.mjs` / `sim-pace.mjs` 的 `onePaceLife` 完全一致（300 世，seed base `20261216`，前 40 世即 40 世口径）。主口径（`costMin`：按耗年最少选项）：

| 批次 | 张数 | 口径 1 单卡出现率（40 世均值，区间；≥60% 张数） | 口径 2 批次覆盖率（40 世） | 口径 3 300 世覆盖率 | 300 世单卡均值 |
|---|---:|---|---|---|---|
| R-18-01 稀有层 E-14/15/16 | 50 | **42.0%**（15–60%）；**1/50（2%）** | 卡片 **50/50 = 100%**；有卡世 40/40 = 100% | 卡片 **50/50 = 100%**；有卡世 300/300 | **42.1%**（33.7–48.7%） |
| W7-E1 高光事件 | 30 | **16.4%**（2.5–40%）；**0/30** | 卡片 **30/30 = 100%**；有卡世 40/40 | 卡片 **30/30 = 100%**；有卡世 300/300 | **16.9%**（7–37%） |
| W7-E4 新回响链 | 44 | **17.1%**（10–22.5%）；**0/44** | 卡片 **29/44 = 65.9%**；有卡世 16/40 = 40% | 卡片 **29/44 = 65.9%**；有卡世 120/300 = 40% | **15.1%**（8–20.7%） |
| W7-E5 核心 12 人 | 48 | **63.5%**（20–100%）；**29/48（60.42%）** | 卡片 **48/48 = 100%**；有卡世 40/40 = 100% | 卡片 **48/48 = 100%**；有卡世 300/300 | **64.1%**（24.7–100%） |
| 全事件池 | 755 | — | 覆盖 320/755 = 42.4% | 覆盖 389/755 = 51.5% | — |

对照口径（`ledgerFirst`：选项优先带 `ledger` 标记，接近 E1/E4/E5 探针"省年/接账"写法）：

| 批次 | 40 世单卡均值（区间；≥60%） | 40 世批次覆盖 | 300 世覆盖 | 300 世均值 |
|---|---|---:|---:|---:|
| 稀有层 50 | 31.9%（17.5–50%；0/50） | 50/50 = 100% | 50/50 = 100% | 32.4% |
| W7-E1 30 | 13.3%（2.5–35%；0/30） | 30/30 = 100% | 30/30 = 100% | 11.9% |
| W7-E4 44 | 1.6%（0–10%；0/44） | 18/44 = 40.9% | 41/44 = 93.2% | 1.6% |
| W7-E5 48 | 49.7%（7.5–100%；20/48） | 48/48 = 100% | 48/48 = 100% | 48.9% |

**三种口径的差异（为什么会有争议）**：

1. **单卡出现率** = 某一张卡在 N 世里至少出现 1 次的世数占比（逐卡逐世概率）。它回答"这张卡一年/一局有多容易撞见"，对本批 30–50 张 once 卡天然偏低（40 世均值 16%–64%）；若把"≥60%"套到新批，E1 0/30、E4 0/44、E5 29/48。
2. **批次覆盖率** = 批次里有多少张卡在样本中至少出现过 1 次（以及多少世至少见到 1 张本批卡）。它回答"这批内容有没有被玩家看见"；同一批卡只要抽卡池够大，40 世即可 100% 覆盖（稀有层 100%、E1 100%、E5 100%），与单卡 ≥60% 并不等价。E4 的回响依赖开头选项接账，主口径下卡片覆盖 29/44 = 65.9%（未见的是未接账后的回响），接账优先口径下 40 世只有 18/44、300 世 41/44 = 93.2%。
3. **300 世覆盖率** = 把样本放大到 300 世，看批次内哪些卡"一辈子至少出现过一次"。它几乎只随样本数上升（E1/E5/稀有层 100%，E4 主口径仍 65.9%）；它**不能替代单卡出现率**，也会掩盖"某张卡 300 世均值只有 15%"的问题。
4. **选项策略会改变结果**：主口径（`metrics/sim-pace`）按"最省年"选项走，带 `ledger` 标记但耗年的开头选项不会被选；`ledgerFirst` 口径优先接账。E4 因此从 300 世覆盖 65.9% 变成 93.2%，E5 单卡均值从 63.5% 变成 49.7%。两口径差的不是统计误差，而是"模拟玩家怎么点"。
5. **官方 R-18-01 结论**：只对稀有层 50 张定了分层门槛——**40 世覆盖 100% + 300 世覆盖 100% + 300 世均值 ≥30%**；实测 **100% / 100% / 42.1% → PASS**。W7-E1/E4/E5 尚未被 R-18-01 列入分层门槛；若 lead 要求沿用稀有层门槛：E1/E4/E5 的"40/300 世卡片覆盖 100%"不达标（E4 主口径 65.9%、E1/E5 100%），且 E1 300 世均值 16.9%、E4 15.1% 均 <30%；若按"单卡 40 世 ≥60%"更不达标。**待 lead 定口径**。

证据：`logs/occurrence-gate.log`、`logs/occurrence-gate.stdout`、`json/occurrence-gate.json`（含逐卡 40/300 计数）。

### 2.4 12 结局可达性

- `node scripts/test-endings.mjs` → **107 PASS / 0 FAIL**（exit 0；`logs/test-endings.log`）。
- `sim-endings.mjs --runs=40` × 7 seeds（1,2,3,4,5,100,999）→ **280 世**：

| seed | 结局类数 | 最高单类 | none（无结局） |
|---:|---:|---|---:|
| 1 | 11（缺 demon） | 雷 9/40 = **22.5%** | 2 |
| 2 | 12 | 雷 6/40 = 15.0% | 1 |
| 3 | 12 | 回 4/40 = 10.0% | 1 |
| 4 | 12 | 碑 7/40 = 17.5% | 0 |
| 5 | 11（缺 out） | 碑 7/40 = 17.5% | 1 |
| 100 | 11（缺 demon） | 账 5/40 = 12.5% | 2 |
| 999 | 12 | 账 6/40 = 15.0% | 0 |
| **合并 280** | **12/12** | **雷 32 / 账 32 = 11.43%** | **7** |

280 世合并分布（计数 / 占比）：`stele 31 (11.07%) · thunder 32 (11.43%) · bound 32 (11.43%) · back 27 (9.64%) · return 26 (9.29%) · well 26 (9.29%) · lamp 25 (8.93%) · push 24 (8.57%) · heir 21 (7.50%) · nameless 13 (4.64%) · out 9 (3.21%) · demon 7 (2.50%) · none_none 7`。
- **最高占比**：合并最高 **11.43%**；**单 seed 最高 22.5%**（seed 1 雷 9/40），**超过 17.5% 上限**。这一项在本次 `metrics:gate` 也如实显示 `max_share_per_seed_pct = 22.5`。
- 默认 seed `20261216` 40 世：**10/12**（缺 `out`、`demon`），分布 `stele 8 / thunder 6 / return 4 / back 4 / lamp 4 / bound 3 / push 3 / well 3 / heir 3 / nameless 2`（R-18-02 披露项）。

证据：`logs/sim-endings-seed-*.log`、`json/endings/seed-*.json`、`json/endings-summary-280.json`。

### 2.5 首小时 0 FAIL（`test-first-hour`）

- 命令：`node scripts/test-first-hour.mjs` → exit 0。
- 汇总：**PASS 88 · FAIL 0 · WARN 1**。
- 唯一 WARN：`Ⅲ-7 陈执事记忆点在自然排期里不可靠`（既有 WARN，非本轮新增）。
- 证据：`logs/test-first-hour.log`、`test-first-hour.rc`。

### 2.6 构建与包体

- `dist`：**224 文件 / 29,169,239 B**（`find dist -type f` + 逐文件字节求和）。
- `release:check`：**60 PASS / 0 FAIL**，exit 0。
- zip：**230 文件 / 22,163,065 B**，sha256 `8675c73394f6fc82d707a8b16bece2459e4c9079594b393292eb38ebd1c265ea`；`unzip -t` 通过；解压 `dist/` 与工作区 `dist/` 逐字节一致。
- 其它独立脚本：`validate-content` ERROR 0 · WARN 2；`check-chain` exit 0；`test-codex` 80/0；`test-first-card` 10/0。

### 2.7 390 / 1440 关键路径实机走查

路径：标题页「启航」→ 序章 → 身份层 → 首卡「你从哪儿来」→ 结算 → 命格翻牌 → 测灵根 → 舆图（年度行动卡 + 确认页）→ 按 N 静修推进到第一张因果账「铜匠铺的焊炭」→ 因果账面板 → 结局终章页（碑）。全部在包内 `start.py` 的 dist 上跑，真实点击。

| 检查点 | 1440×900 | 390×844 | 横向溢出 |
|---|---|---|---|
| 标题页页脚 | `v1.0.0-rc.1 · 存档只留本机` | 同左 | 无（scrollW=1440/390） |
| 启航→首卡 | 14,611 ms，首卡「你从哪儿来」 | 14,624 ms，同卡 | 无 |
| 命格翻牌 | 3 张可见（福缘深厚/药人之体/丹心），可选定 | 3 张可见（福缘深厚/守财奴/情种） | 无 |
| 舆图 + 年度行动卡 | 打开「今年怎么过」3 张卡；确认页打开 | 同左（3 张卡 + 确认页） | 无 |
| 首笔账（因果账卡） | 「铜匠铺的焊炭」二十七岁，有 3 选项 + 人物立绘 | 「铜匠铺的焊炭」二十八岁 | 无 |
| 因果账面板 | 打开，显示「账上还挂着 2 条，其中 1 条已经到期」 | 同左 | 无 |
| 结局终章页 | `.end-chapter data-ending-chapter="stele"`，题字/判词/底图/这一世留下了什么/回响摘要/分享卡入口齐全 | 同左 | 无 |

Console error / 资源：

- **JS pageError：0 / 0**（1440 / 390）；**非资源类 console error：0 / 0**。
- 资源类 404 console error：1440 共 **11 条**，390 共 **15 条**（同一 URL 可能重复），全部是缺图 404，未造成脚本异常或版面破坏：
  - `assets/video/intro-a-poster.jpg`（标题页 `<video poster>`，clone 缺文件；与 W7-PK 已知项一致）
  - `assets/cg/s01_gate.webp`（主线 CG 缺文件，走墨迹兜底）
  - `assets/cg/w7-e5-*.webp`（W7-E5 名场面 cg 字段属"建议名"，按 E5 说明未创建文件，走兜底）
  - 随机事件立绘 `assets/npc/b_08.png` / `n61.webp` / `d_01.png` 等（clone 缺旧立绘文件，走"立绘暂缺"兜底）
- 外部请求：walk / breakthrough / codex 均为 0（无外联）。
- 证据：`logs/browser-gate.log`、`json/browser-gate.json`、`shots/01..10*`。

### 2.8 4 项 W7 新增内容可见性（截图）

| W7 内容 | 1440 截图 | 390 截图 | 实测状态 |
|---|---|---|---|
| 命格翻牌（W7-A4） | `docs/review/w7/GATE/shots/04-fate-flip-1440.png` | `.../04-fate-flip-390.png` | 3 张牌可见、可点选、`[data-fp-confirm]` 可落定 |
| 年度行动卡（W7-D4） | `.../05-annual-cards-1440.png`（+确认页 `05b-annual-confirm-1440.png`） | `.../05-annual-cards-390.png`（+ `05b-annual-confirm-390.png`） | 标题「今年怎么过」、3 张卡、确认页可打开 |
| 破境演出（W7-D5） | `.../09-breakthrough-cine-1440.png` | `.../09-breakthrough-cine-390.png` | `#break-cine.on`：`realm=zhuji, motif=dawn, mode=steady`，题字「筑基」、落款/印/跳过齐全，可正常关闭 |
| 结局终章页（W7-E2） | `.../08-ending-page-1440.png`、`08b-ending-chapter-1440.png` | `.../08-ending-page-390.png`、`08b-ending-chapter-390.png` | `data-ending-chapter=stele`；题字/判词/底图/留下什么/回响/分享卡入口齐全 |

### 2.9 `metrics:gate` 如实复跑

命令：`node scripts/metrics-content.mjs --gate --json=docs/review/w7/GATE/json/metrics-gate.json --md=docs/review/w7/GATE/json/metrics-gate.md` → **exit 1**；**硬门槛 18/24 PASS / 6 FAIL**（未改任何阈值）。

| FAIL 项 | 实测 | 目标 | 原因 / 性质 |
|---|---:|---|---|
| `content.events` | **755** | == 687 | R-18-06 常量未随 W7-E1/E4/E5 新内容更新（口径项；`metrics-content.mjs:618` 注释仍写 717） |
| `content.ledger_openers` | **68** | == 42 | W7-E4 +14、W7-E5 +12 新开头后常量仍 42（口径项） |
| `content.echo_chains` | **72** | == 46 | W7-E4/W7-E5 新回响链后常量仍 46（口径项） |
| `content.data_cjk_chars` | **385,679** | == 322,508 | R-18-08 目标为 W7-E1 前基线；E1/E4/E5 之后实测 385,679（97 个 data 文件；口径项） |
| `pace.visible_incl_decision_minutes` | **98** | range 70–95 | 实读含决策中位 98 分，超上限 3 分（内容变多/单世 129 卡；硬门槛数值未更新，**非纯口径项**，需 lead 决定压节奏或调阈值） |
| `reach.openers_coverage_pct` | **97.1%** | == 100 | 300 世覆盖 66/68 条开头，缺 2 条（W7 新开头进 300 世抽样未全出现；硬门槛） |

其余 18 项硬门槛 PASS（含 `r1801.rare.coverage_40_pct 100`、`r1801.rare.coverage_300_pct 100`、`r1801.rare.mean_300_pct 42.1`、`r1802.multi_seed_280.kinds 12`、`content.codex_total 244`、`content.codex_dedup 190` 等）。

披露 / 参照未达（不计入 `--gate` 退出码，但不隐去）：

- 披露未达：`r1806.median_cards 129`（参照 118）、`r1806.pure_minutes 77`（65）、`r1806.incl_decision_minutes 95`（81）、`r1806.visible_pure_minutes 80`（71）、`r1806.visible_incl_decision_minutes 98`（87）、`r1806.repeat_rate_pct 0.04`（0.13）、`reach.events_coverage_pct 32.2%`（243/755，目标 100）。
- 只披露：`reach.minds_coverage_pct 83.8%`（222/265，未叫住 43）；`r1801.regular.pass_rate_pct 4%`（28/704 张常规层 ≥60%）；`r1802.default_40.kinds 10/12`（缺 out、demon）。

证据：`logs/metrics-gate.log`、`logs/metrics-gate.rc`、`json/metrics-gate.json`、`json/metrics-gate.md`。

---

## 3. 仍然阻塞的事项

### 3.1 团队能关的（不依赖 lead/用户账号或真人）

| 事项 | 现状（实测/证据） | 关闭动作 |
|---|---|---|
| `metrics:gate` 6 项 FAIL 的代码/口径回填 | 18/24；`metrics-gate.json`；4 项内容量/字数常量 + 1 项实读时长 98 + 1 项开头覆盖 97.1% | lead 定口径后，团队可更新 `R1806`/`R1808` 常量、补 300 世开头覆盖或修排期、评估节奏上限；**未改阈值是本次红线** |
| 单 seed 22.5% vs 17.5% 的实现侧复现与修正 | seed 1 雷 9/40=22.5%（`json/endings/seed-1.json`）；合并 11.43% | lead 定"单 seed 上限"还是"280 合并上限"后，团队可重排 `sim-endings` 轮廓/验收口径并可复跑 |
| 走查中 404 缺图 | `intro-a-poster.jpg`、`s01_gate.webp`、`w7-e5-*.webp`、`b_08.png`/`n61.webp`/`d_01.png` 等（`browser-gate.json`）；均走兜底、无 JS 错误 | 团队可补齐/映射缺失素材，或在 clone 说明中标注；不阻塞玩法 |
| 旧数字残留清扫 | `README.md:79/170` 仍写 322,508 / 717 / 46；P-01/P-02/P-29/F2/F3/F5 各有旧值 | lead 选定字数/内容量口径后，团队统一回填（本轮只读未改） |
| 新卡出现率口径落地 | E1/E4/E5 未列入 R-18-01；主/接账两口径结果见 §2.3 | lead 定口径后，团队可把批次纳入 `metrics-content.mjs` 复算并出稳定证据 |
| 88 条 BLOCKED 的内部台账核对 | `docs/packaging/L-02-rights-ledger.json`：651 assets，`BLOCKED` 88（w7_b1 12 / w7_b2 60 / w7_b3 16）；prompts/sha256 已在档 | 团队可继续补全内部字段与核对；**解除 BLOCKED 仍需 3.2 的法务/账号签收** |

### 3.2 只能 lead 或用户关的

| 事项 | 现状 / 卡点 | 为什么只能 lead/用户 |
|---|---|---|
| **真人试玩 0/5** | `P-21` 物料与 `feedback-template.csv` 就绪；P01–P05 全 `BLOCKED`，无任何真人时长/卡点/原话（README:171、`P-21-playtest-kit.md:6/29/67`） | 必须由用户组织 5 位真人、主持人回收；AI 不代填、不造数据 |
| **W7 新增 88 条 BLOCKED 台账（B1 12 / B2 60 / B3 16）** | `L-02-rights-ledger.json` 实测：88 条 `clearance=BLOCKED`（w7_b1=12、w7_b2=60、w7_b3=16）；均为平台生图，模型/种子/平台商用条款未归档、raw 角标已裁；`P-27` / `P-21` 要求 Steam AI 回执与法务签收前保持 BLOCKED | 平台条款确认、法务签收（G-08）与对外授权口径需 lead/用户；不得对外称已清权 |
| **字数口径三选一（322,508 / 346,716 / 385,508）** | 本次 746dfc6 实测 **385,679 字**（97 个 `src/data_*.js`）；三个候选口径分别对应 W7-E1 前基线 / E1 后 / W7-CAL 合流树，**385,508 已比当前少 171 字**；`metrics:gate` 仍以 322,508 为硬目标并 FAIL | 对外统一口径（并决定是否含注释/选项/结算）只能 lead 发文；之后团队才能回填 README/P-01/P-02/P-29/F2/F3/F5 |
| **单 seed 最高 22.5% vs 17.5% 上限的口径** | 本次实测：280 合并 12/12、合并最高 11.43%；**seed 1 单类 22.5%（雷 9/40）> 17.5%**；`metrics:gate` 同时输出 `max_share_per_seed_pct=22.5` | 17.5% 上限是否逐 seed 生效、还是只看 280 合并（或调整模拟轮廓）需 lead 定；当前口径下不满足单 seed ≤17.5% |
| **线上仍为 0.4.0 未发布** | 最新发布快照 `docs/packaging/release-snapshots/2026-12-18-0.4.0-live.json`：`version=0.4.0`、线上 `https://xiuxian1-a10.pages.dev/`；无 1.0.0-rc.1 发布快照/发布记录；本次未部署、未 push `main` | 部署与发布账号归 lead/用户；试玩以本离线包为准 |
| **Steamworks AI 回执（G-04）** | `docs/packaging/asset-receipts/steam-ai-disclosure-status.md`：**BLOCKED（缺提交回执）**，仓库只有 `legal-config.js` / P-02 / P-04 口径文本，无回执号/日期/截图；`verify-rights-ledger --strict` 仍含 G-04/G-06/G-08 | 需用户/lead 用 Steamworks 合作方账号提交「预生成 AI」内容调查并回填 `steamworks-ai-receipt.*`；本环境无法登录 Steamworks |

---

## 4. 本轮新增发现 / 待 lead 定

1. **`pace.visible_incl_decision_minutes` 98 超 95**：此前 W7-CAL 报告只列 4 项硬 FAIL；本次在 `746dfc6` 实测实读含决策 98 分（raw 95 正好在上限），成为第 5 项硬 FAIL。是压内容/卡数、还是调整上限，待 lead 定。
2. **`reach.openers_coverage_pct` 97.1%（66/68）**：300 世里有 2 条账本开头未出现，成为硬 FAIL；需补排期或调整 300 世口径。
3. **字数当前值 385,679**：比 W7-CAL 记录的 385,508 多 171 字（97 文件）；若对外选 385,508 会与实际构建不一致。
4. **单 seed 22.5%**：与部分历史报告中的 15% / 17.5% 不同；本机按 7 seed × 40 原样复跑可复现 seed1=9/40，原始 JSON 已存 `json/endings/seed-1.json`。
5. **新卡出现率 E1/E4 偏低**：主口径下 E1 40 世均值 16.4%（0/30 ≥60%）、E4 卡片覆盖 29/44（65.9%）；接账口径 E4 40 世仅 18/44（40.9%）、300 世 41/44（93.2%）。是否接受/是否调排期或分层口径，待 lead 定。
6. **404 缺素材清单**：`intro-a-poster.jpg`、`s01_gate.webp`、`w7-e5-*.webp`、`b_08.png`、`n61.webp`、`d_01.png` 等；不产生 JS 错误、不破坏版式，但会进 console error，建议团队收口。
7. **`sim-events.mjs` 口径异常**：40 世只抽到 3 类 pick 卡（0.80 次/年）；未改脚本，只如实记录，主结论用 `sim-pace`/`metrics:gate`。
8. **npm ci 需跳过 Electron 二进制**：`ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci` 成功；构建不依赖 Electron 二进制。

---

## 5. 交付与证据索引

- 交付目录：`deliver/W7-GATE/`
  - `lingxu-1.0.0-rc2-playable.zip`（22,163,065 B；sha256 `8675c733...`）
  - `make_playable.py`、`start.py`、`start.bat`、`START.md`、`OFFLINE.md`、`FEEDBACK.md`、`feedback-template.csv`
  - `pack-meta.json`、`manifest.json`（230 文件逐项 bytes/sha256）、`SHA256SUMS.txt`
- 报告：`docs/handoff/REPORT_W7-GATE.md`（本文件）
- 证据：`docs/review/w7/GATE/`
  - `tools/`：`gate_browser.py`（包内实机走查）、`occurrence-gate.mjs`（三口径）、`SELFTEST` 无
  - `json/`：`browser-gate.json`、`first-card-result.json`、`sim-pace-40.json/.tsv`、`metrics-gate.json/.md`、`occurrence-gate.json`、`endings-summary-280.json`、`endings/seed-{1,2,3,4,5,100,999,20261216}.json`
  - `logs/`：`build-all.log`、`release-check.log`、`sim-pace-40.log`、`test-endings.log`、`test-first-hour.log`、`test-first-card.log`、`test-codex.log`、`validate-content.log`、`check-chain.log`、`metrics-gate.log`、`occurrence-gate.stdout`、`sim-endings-seed-*.log`、`pack.log`、`unzip-t.log`、`diff-dist-pkg.log`、`zip-sha256.txt`、`zip-listing.txt`、`browser-gate.log`
  - `shots/`：标题页、首卡（1440/390）、命格翻牌（1440/390）、年度行动卡+确认（1440/390）、首笔账（1440/390）、因果账面板（1440/390）、结局终章页（1440/390）、破境演出（1440/390）、图鉴（1440/390）
  - `SHA256SUMS.txt`
- 改动范围：仅新增 `deliver/W7-GATE/**`、`docs/review/w7/GATE/**`、`docs/handoff/REPORT_W7-GATE.md`；未改 `src/**`、`scripts/**`、存档 key、路由；`build:all` 在仓库根生成的未跟踪构建产物（`abyss.js` 等）未提交。

---

## 6. 推送记录

- 交付分支：`deliver/W7-GATE`（基于 `lingxu/integration@746dfc6`）；只 push 该分支，不 push `main`、不 force。
- 命令：`GIT_ASKPASS=<临时脚本> git -c credential.helper= push origin HEAD:refs/heads/deliver/W7-GATE`（token 仅经临时 askpass，未写入仓库/报告/日志；先清 `credential.helper`）。
- 推送结果：**成功（PUSH_EXIT=0，非 403）**，`* [new branch] HEAD -> deliver/W7-GATE`；提交 `a973e4b3dc38c78f213a39d49fe230139ada1907`。
- 推送后 `git ls-remote` 实测（`logs/ls-remote-after.txt`）：

```text
a973e4b3dc38c78f213a39d49fe230139ada1907	refs/heads/deliver/W7-GATE
746dfc62f9389c81746b8a730dacdd4da16f9138	refs/heads/lingxu/integration
60b7e3abd7e160971e56ede01dc412d49b8c5a16	refs/heads/main
```

- 未 push `main`、未改 `lingxu/integration`、未 force、未部署。推送回执后仅对报告与 push 证据做一次快进追加提交。
- 临时 askpass 脚本已删除；仓库与报告中无 token。
