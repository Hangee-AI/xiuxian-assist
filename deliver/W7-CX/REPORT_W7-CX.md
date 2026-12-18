# REPORT W7-CX · 图鉴数字口径统一

> 日期：2026-12-19（Asia/Shanghai）· 卡：W7-CX · 基线：`lingxu/integration @ 1933538` · 交付分支：`deliver/W7-CX`
> **碰热文件**：`src/scenes.js`（热文件；只改两行图鉴分组标题文案）、`scripts/metrics-content.mjs`（`scripts/**`；只改图鉴补充披露口径与字段）、`src/codex.js`（图鉴核心，非 data_* 内容池）、`src/achievements.js`（facts 字段注释/取值）、`scripts/test-codex.mjs`（断言随口径更新，仍 80 条）。
> 边界：未 push `integration` / `main`；未 force；未改路由、未改存档 key（`lingxu.codex.v1` 等原样）、未改条目内容、未改解锁条件、未改 `src/data_*.js`、未改 `src/life.js`；未部署、未跑 `publish.sh`。
> 结论：图鉴页只保留两套可解释口径——**旧册 10 类 / 明细 244 / 去重 190**（R-18-06）与**新玩法 6 类 / 73 项**（独立计数）；**移除**旧册+新玩法混算的 `317/263` 与命格混算的 `331/277`；改后 1440 / 390 逐项断言 **74 PASS / 0 FAIL**，`test-codex` **80 PASS / 0 FAIL**。`release:check` 唯一 FAIL 为基线既有问题（G2 历史 evidence 11/12，与 INT25 §153 完全一致，非本卡引入）。

## 0. 数字口径提议（交 lead 确认）

| 口径 | 提议 | 理由 / 依据 |
|---|---|---|
| 旧册（对外唯一口径，R-18-06） | 10 类 / **明细 244 项** / **去重 190 项** | 与 R-18-06、`metrics-content` 硬门槛、`gateReady` 门后判定、前世余泽保持一致；不增不减。 |
| 旧册去重规则 | 只把 **众生 / 知己 / 生死之交** 共用同一份 27 人名单折叠计一次；`244 − 27×2 = 190`。其余分类按各自条目计，**不跨分类按 id 去重** | 旧册按全局 id 去重实际是 **189** 而非 190：`people` 的 `fu`（卖符的人）与 `paths` 的 `fu`（制符）同 id 不同条目（`src/codex.js:91`、`src/codex.js:102`）。去重必须只折叠人名册，否则会误合并两个不同条目。 |
| 新玩法（G-02/03/04） | 6 类 / **73 项独立计数**（斗法 16 / 丹符方 16 / 丹符产物 16 / 后山观景 20 / 信物 4 / 宝匣 1），单列展示，不并入旧册、不计前世余泽、不计门后判定 | 沿用 G-10 既有边界；与 `test-codex`、`achievements`（`codexBaseGot` / `codexPlayGot` 分开）一致。 |
| 旧册 + 新玩法合计 | **不再给出/展示合计 317 或 263**；如需披露只分开写 244/190 与 73 | `317` 只是 244+73 的算术相加；`263` 只是 190+73，**没有处理跨册同 id**：旧册 36 方术与新玩法 16 丹符方有 6 个同 id（`r_huiqi / r_quhan / r_xisui / r_pozhang / r_ranxue / r_xuming`，其中 `r_quhan` 旧名「祛寒丹」、新名「驱寒符」）。按全局 id 去重应为 `189 + 73 − 6 = 256`，所以 263 不能叫「去重后」。 |
| 退役 / 未知条目 | 只计现行 `CATS` / `GAMEPLAY_CATS` 定义内的条目；存档里残留的未知/退役 id 与未知分类一律不计入在用计数 | 审计当前定义表：16 类 317 条全部有现行数据源，**当前 0 条标记退役**；`totals()` / `baseUnique()` / `secHtml()` 本来就只遍历定义表，本次用断言固化（存档塞入 `ghost_person / beast_99 / retired_foe / retired_cat` 均不计入）。 |
| 不新增分类 | 不新增「退役」「合计」「新册」等分类；G-07 结局 12 项确认就是旧册「结局」同一组 12 项（只做详表），G-05 命格 14 项单列且不计入旧册 | 遵守「不要自行发明新分类」；结局/命格只改展示文案消除混算。 |
| 旧册 93 心事 / 17 人物未入册 | 维持现状（R-18-06 固定 244/190）：`CATS.minds` 只取 `data_mind.js` 93 条（`life.MINDS` 实际 265，含 9 个 ext 共 172 条扩展）、`CAST` 只取 `PEOPLE_ORDER` 27 人（`PEOPLE` 44，余 17 为 NPC 池人物，非退役） | 不改条目池；是否扩充属于「改条目内容/改旧册总数」，留 lead 定。 |

## 1. 改前图鉴页所有出现的数字清单（全量，不只 S12 那一处）

固定存档实测（`docs/review/w7/CX/before/display.json`）：旧册已收明细 13 / 去重 12，新玩法已收 8，结局已见 1，命格已见 0。

| # | 位置（页签/标题） | 改前显示 | 算的是什么 | 口径判定 / 改后处理 |
|---|---|---|---|---|
| 1 | 面板标题「百册 · 跨世图鉴」副标题 | `第 2 世` | 跨世寿命数（`lives()`，按 `seeds` 计；含当前世） | 非条目计数，保留 |
| 2 | 同上副标题 | `旧册 10 类 244 项（去重 190）` | 旧册明细 244 / 只折叠 27 人后 190（不含新玩法） | 保留（R-18-06） |
| 3 | 同上副标题 | `新玩法 6 类 73 项单列` | 新玩法 6 类 73（不含旧册） | 保留，明确「单列」 |
| 4 | 面板正文首句 | `第 2 世` | 同 #1 | 非条目计数，保留 |
| 5 | 进度条「旧册」 | `13 / 244 · 去重 12 / 190` | 旧册明细已收/明细总数；人名册折叠后已收/去重总数 | 保留；口径说明行补写规则 |
| 6 | 进度条「新玩法」 | `8 / 73` | 新玩法独立已收/总数 | 改后 `8 / 73 · 独立计数` |
| 7 | 进度条下方合计行 | `全册合计 21 / 317 · 去重后 20 / 263（旧册 244 + 新玩法 73）` | 旧册+新玩法**算术合计**；263 = 190+73（未处理跨册 6 个同 id，不是真去重） | **移除**；改为口径说明：旧册明细 244 / 去重 190（27 人只计一次），新玩法 73 项单列不并入旧册、不计余泽与门后 |
| 8 | 余泽按钮 / 提示行 | `领前世余泽 · 悟 +1`；或 `旧册还差 X 条…这一世已领 N / 3`（`WU_STEP=12`、`WU_CAP=3`） | 只按旧册明细 `baseGot` 每 12 条换 1 点悟，每世最多 3 点；新玩法不计 | 保留（旧册口径不变） |
| 9 | 分组标题「旧册 · 十类」 | `244 项 · 去重 190` | 同 #2 | 保留 |
| 10 | 旧册分类摘要 / 进度条 aria（10 类） | `众生 3/27`、`知己 1/27`、`生死之交 0/27`、`百妖 2/10`、`方术 2/36`、`残页 0/5`、`道途 2/4`、`坐骑 0/3`、`结局 1/12`、`心事 2/93` | 各分类已收 / 该分类定义条目数；合计 `27+27+27+10+36+5+4+3+12+93=244`（明细）；三类人共用 27 人，明细里重算 2 次 | 保留；摘要分母确实等于实际条目数（逐项断言见 §4） |
| 11 | 旧册分类说明文案里的数字 | `据说有十二种`（结局）等 | 描述性数字：结局 12 与实际一致 | 保留（断言核对） |
| 12 | 分组标题「新玩法 · 六类」 | `73 项 · G-02 斗法 / G-03 丹符 / G-04 后山` | 新玩法总数 73 | 保留 |
| 13 | 新玩法分类摘要 / 进度条 aria（6 类） | `斗法对手 2/16`、`丹符方 2/16`、`丹符产物 1/16`、`后山观景 1/20`、`后山信物 1/4`、`后山宝匣 1/1` | 各分类已收 / 定义条目数；合计 `16+16+16+20+4+1=73` | 保留；逐项断言见 §4 |
| 14 | 新玩法分类说明文案里的数字 | `16 张方子（丹道 9 · 制符 7）`、`16 种（9 丹 · 7 符）`、`20 处观景点`、`四路信物`、`三信物换宝` | 描述性数字：实测 `DAN 9 / FU 7`、产物 `9 / 7`、观景 20（5 场景×4）、信物 4、宝匣 1 | 保留（断言核对） |
| 15 | 条目详情栏（点条目后） | `已录 · 见过 N 次` | 该条目跨世被记录次数（`cats[cat][id]`） | 保留（不是收集进度） |
| 16 | 分组标题「结局 · 十二类」（G-07，scenes.js 追加） | `G-07 · 已见 1 / 12` | 旧册 `endings` 同一组 12 项中已见数（不是额外第 13 类） | 文案改为 `与旧册「结局」同一组 12 项 · 已见 1 / 12`，明确不另算 |
| 17 | 分组标题「命格 · 十四项单列」（G-05，scenes.js 追加） | `G-05 · 已见 0 / 14 · 与 G-10 合计 331 / 277` | 命格 14 项已见/总数；`331/277 = 317/263 + 14`，把旧册+新玩法+命格混算 | **移除 331 / 277**；改为 `不计入旧册 244 / 去重 190` |
| 18 | 命格分类摘要 | `命格 0 / 14` | 命格独立已见/14 | 保留 |
| 19 | 命格详情栏（点条目后） | `已见 · N 次` / `传承点 N 解锁` | 状态次数 / 解锁成本 | 保留（非收集进度） |
| 20 | 邻接页（大限/离山「这一世新收录」块，scenes.js:9362） | `百册：旧册 13/244（去重 12/190）· 新玩法 8/73` | 已分开计数，无 317/263 | 保留（同源 `totals()`，改后仍成立） |
| 21 | 成就页（`achievements.js`） | 不显示图鉴合计；条件分开用 `codexBaseGot` / `codexPlayGot` | 旧册 30 / 新玩法 30 分别解锁 | 未改展示；facts 的 `codexCombinedGot` 仅保留「已收条数」，不设分母 |

> 审计补充：`archive.js` 在当前基线**不存在**（`find` 全仓仅 `src/codex.js`；`archive` 是面板 pid / 命簿存档文案，非独立计数模块），本卡未新建该文件。其余 `combined` 混算只出现在 `scripts/metrics-content.mjs` 的补充披露行，已同步改为分开披露。

## 2. 改了哪些文件 + 行号

| 文件 | 变更 | 位置 |
|---|---|---|
| `src/codex.js` | 顶部口径注释改为 W7-CX 定义（含去重规则 / 退役不计 / 不再给合计）；`baseUnique` 注释写明只折叠 27 人；`totals()` 删除 `combinedGot/combinedAll/dedupGot/dedupAll` 混算字段；进度条新玩法加「独立计数」；合计行替换为口径说明 | L13–20、L463–465、L483–512、L641–642 |
| `src/scenes.js`（热文件） | 命格分组标题移除 `与 G-10 合计 331 / 277`，改为 `不计入旧册 244 / 去重 190`；结局分组标题标明与旧册「结局」同一组 12 项 | L11230、L11259 |
| `src/achievements.js` | `codexCombinedGot` 改为 `baseGot + playGot` 的已收条数（不设合计分母）并注释 | L379–380 |
| `scripts/metrics-content.mjs` | 去掉 `codex_combined_*` 字段与「全册/去重」混算披露，改披露旧册 244/190 + 新玩法 6 类 73 项单列 | L212–213、L772 |
| `scripts/test-codex.mjs` | 断言改为：无合计/去重混算字段；退役/未知 id 与未知分类不计入；面板不含 317/263 且有去重口径；坏档按 base/play 分开断言（仍 80 条） | L5–9、L117、L130、L156、L337 |
| `docs/review/w7/CX/**` | 改前/改后 1440 与 390 截图、`display.json`、采集脚本、逐项断言脚本、门禁日志 | 见 §6 |
| `docs/handoff/REPORT_W7-CX.md` | 本报告 | — |

未改：`src/life.js`、`src/data_*.js`、`src/save-keys.js`、`src/pano.js`、路由与入口 HTML、`scripts/release-check.mjs`、`scripts/publish.sh`、任何存档 key。

## 3. 改后图鉴数字展示口径（实际渲染）

固定存档、两视口（1440×900 / 390×844）实测 `docs/review/w7/CX/after/display.json`：

- 标题：`第 2 世 · 旧册 10 类 244 项（去重 190）· 新玩法 6 类 73 项单列`
- 旧册进度：`13 / 244 · 去重 12 / 190`
- 新玩法进度：`8 / 73 · 独立计数`
- 口径行：`口径：旧册明细 244 项；去重 190 项（众生 / 知己 / 生死之交共用 27 人，只计一次；其余分类按条目计）。新玩法 73 项单列，不并入旧册、不计前世余泽与门后。`
- 分组：`旧册 · 十类 244 项 · 去重 190` / `新玩法 · 六类 73 项 · …` / `结局 · 十二类 G-07 · 与旧册「结局」同一组 12 项 · 已见 1 / 12` / `命格 · 十四项单列 G-05 · 已见 0 / 14 · 不计入旧册 244 / 去重 190`
- 改后页面 **不再出现** `317` / `263` / `331` / `277`（两视口逐项断言）。

## 4. 显示数字 == 实际统计（逐项断言）

证据：`docs/review/w7/CX/logs/assert-numbers.log`（**74 PASS / 0 FAIL**）、`docs/review/w7/CX/tools/assert_numbers.mjs`。Node 侧实际值由 `codex.totals()` 与定义表逐条过滤同一份固定存档算出；页面显示值由真实 Chromium 打开 `dist/scenes.html` → `panelCodex` 后抽取 DOM 文本；两边逐项字符串比对。

### 4.1 顶部口径（两视口均 PASS）

| 项 | 页面显示（改后） | 实际统计值 | 相等 |
|---|---|---|---|
| 旧册明细 | `13 / 244` | `baseGot=13, baseAll=244` | ✅ |
| 旧册去重 | `12 / 190` | `baseDedupGot=12, baseDedupAll=190`（差值 54 = 27×2） | ✅ |
| 新玩法 | `8 / 73 · 独立计数` | `playGot=8, playAll=73` | ✅ |
| 旧册分组 | `10 类 / 244 项 / 去重 190` | `Object.keys(CATS).length=10`；明细 244；去重 190 | ✅ |
| 新玩法分组 | `6 类 / 73 项` | `Object.keys(GAMEPLAY_CATS).length=6`；73 | ✅ |
| 结局（G-07） | `已见 1 / 12` | `ENDING_ORDER=12`、已解锁 `stele`=1；与 `CATS.endings` 12 相同 | ✅ |
| 命格（G-05） | `已见 0 / 14`、不计入旧册 | `FATE_ORDER=14`、已见 0 | ✅ |

### 4.2 16 个分类页签 + 命格（两视口逐项 PASS）

| 分类（页签） | 页面显示 | 实际统计值（已收/定义） | 相等 |
|---|---|---|---|
| 众生 | `3 / 27` | 3 / 27 | ✅ |
| 知己 | `1 / 27` | 1 / 27 | ✅ |
| 生死之交 | `0 / 27` | 0 / 27 | ✅ |
| 百妖 | `2 / 10` | 2 / 10 | ✅ |
| 方术 | `2 / 36` | 2 / 36 | ✅ |
| 残页 | `0 / 5` | 0 / 5 | ✅ |
| 道途 | `2 / 4` | 2 / 4 | ✅ |
| 坐骑 | `0 / 3` | 0 / 3 | ✅ |
| 结局 | `1 / 12` | 1 / 12 | ✅ |
| 心事 | `2 / 93` | 2 / 93（`data_mind.js` 旧册口径 93；非 `life.MINDS` 265） | ✅ |
| 斗法对手 | `2 / 16` | 2 / 16 | ✅ |
| 丹符方 | `2 / 16` | 2 / 16 | ✅ |
| 丹符产物 | `1 / 16` | 1 / 16 | ✅ |
| 后山观景 | `1 / 20` | 1 / 20 | ✅ |
| 后山信物 | `1 / 4` | 1 / 4 | ✅ |
| 后山宝匣 | `1 / 1` | 1 / 1 | ✅ |
| 命格 | `0 / 14` | 0 / 14 | ✅ |

### 4.3 计数逻辑与退役条目断言

| 断言 | 结果 |
|---|---|
| `totals()` 不再返回 `combinedAll` / `dedupAll`（无合计/去重混算） | PASS |
| 存档塞入 `ghost_person / beast_99 / retired_foe` + 未知分类 `retired_cat`，不计入在用计数 | PASS（`3 / 244 · 去重 2 / 190 · 新玩法 1 / 73`） |
| 旧册按全局 id 去重 = 189（`people:fu` 与 `paths:fu` 同 id 不同条），口径只折叠 27 人 = 190 | PASS |
| 旧册 36 方术与新玩法 16 丹符方有 6 个同 id（**263 不是真去重**） | PASS（`r_huiqi,r_quhan,r_xisui,r_pozhang,r_ranxue,r_xuming`） |
| 改前页面确实同屏出现 317 与 263、331 与 277 | PASS（基线对照） |
| 改后 1440 / 390 页面均无 317 / 263 / 331 / 277、无横向溢出、无 page/console error | PASS |

## 5. 门禁原始输出（日志在 `docs/review/w7/CX/logs/`）

| 门禁 | 结果 | 原始输出 / 证据 |
|---|---|---|
| `node --check`（5 个改动 JS/MJS） | exit 0 | `node-check.log`：`node-check OK` |
| `node scripts/test-codex.mjs` | **80 PASS / 0 FAIL** | `test-codex.log`：`===== 80 PASS / 0 FAIL =====` |
| `node scripts/test-first-hour.mjs` | **88 PASS / 0 FAIL / 1 WARN** | `test-first-hour.log`：`PASS 88 · FAIL 0 · WARN 1`（既有 Ⅲ-7 陈执事记忆点 WARN） |
| `node scripts/validate-content.mjs` | **ERROR 0 · WARN 2** | `validate-content.log`：`汇总：ERROR 0 · WARN 2` |
| `node scripts/check-chain.mjs` | exit 0 | `check-chain.log`：全部 `OK`，无失败项 |
| `npm run build:all` | exit 0 | `build-all.log`：vite + 各套构建全部完成（`dist/yujian.js`、`dist/viewer.html` 等） |
| `node scripts/release-check.mjs` | **51 PASS / 1 FAIL** | `release-check.log`：唯一 FAIL = `12 结局（test-endings + 280 世 7 seed 12/12）· 280 世 11/12 · 缺 out（W7-E2）`。**基线既有**：与 `REPORT_INT25.md:153` 记录的 51 PASS / 1 FAIL 完全一致（release-check 读 G2 历史 evidence `docs/review/w7/G2/evidence/metrics-gate.json`，E2 已合入但未刷新该历史 JSON）；本卡未改结局/模拟器，未顺手改无关 evidence，留 lead 决定是否刷新（INT25 §240 同项待拍板） |
| `node docs/review/w7/CX/tools/assert_numbers.mjs` | **74 PASS / 0 FAIL** | `assert-numbers.log` |

## 6. 证据清单（`docs/review/w7/CX/`）

| 路径 | 内容 |
|---|---|
| `before/codex-1440-{top,groups,section,bottom}.png`、`before/codex-390-{top,groups,section,bottom}.png` | 改前 1440 / 390 图鉴截图（可见 `全册合计 21 / 317 · 去重后 20 / 263`、`与 G-10 合计 331 / 277`） |
| `before/display.json` | 改前两视口 DOM 显示数字 / 分组 / 各分类摘要 / 错误与溢出采集 |
| `after/codex-1440-{top,groups,section,bottom}.png`、`after/codex-390-{top,groups,section,bottom}.png` | 改后 1440 / 390 图鉴截图（口径行 + 分开计数 + 无 317/263/331/277） |
| `after/display.json` | 改后两视口 DOM 显示数字（逐项断言输入） |
| `tools/capture_codex.py` | 可复跑采集脚本（真实 Chromium `/opt/google/chrome/chrome`；固定存档；1440×900 / 390×844） |
| `tools/assert_numbers.mjs` | 显示值 == 实际统计值逐项断言脚本（74 条） |
| `logs/node-check.log` | 语法检查 |
| `logs/test-codex.log` | test-codex 80/0 |
| `logs/test-first-hour.log` | test-first-hour 88/0/1 |
| `logs/validate-content.log` | validate-content ERROR 0 WARN 2 |
| `logs/check-chain.log` | check-chain 原始输出 |
| `logs/build-all.log` | build:all 原始输出 |
| `logs/release-check.log` | release-check 51 PASS / 1 FAIL（基线既有） |
| `logs/assert-numbers.log` | 74 PASS / 0 FAIL 原始输出 |

复跑：

```bash
npm ci --ignore-scripts --no-audit --no-fund
npm run build:all
python3 docs/review/w7/CX/tools/capture_codex.py after
node docs/review/w7/CX/tools/assert_numbers.mjs
node scripts/test-codex.mjs
node scripts/test-first-hour.mjs
node scripts/validate-content.mjs
node scripts/check-chain.mjs
node scripts/release-check.mjs
```

## 7. 待 lead 定

1. **口径确认**：旧册固定 244/190（只折叠 27 人、不按全局 id 去重）+ 新玩法 73 独立计数、**不展示旧册+新玩法合计/去重**——是否作为最终口径。
2. **跨册重复 6 张方子**：旧册「方术」与新玩法「丹符方」存在 6 个同 id（5 个同名 + `r_quhan` 旧祛寒丹 / 新驱寒符）。目前按两套系统各自计数、不合并；若要合并或改名需改条目数据（本卡边界外）。
3. **地点/数量是否外显**：`metrics-content` 补充披露已改分开写；`docs/review/w7/G2/evidence/metrics-gate.json` 仍是 11/12 历史值，是否另开卡刷新（本卡未动）。
4. **旧册 93 心事 / 27 人物是否扩到 265 / 44**：维持 R-18-06 不变；扩充属于改条目内容/改旧册总数，需 lead 拍板。
5. **G-07 结局详表与旧册「结局」分类重复展示**：本次只把标题标明「同一组 12 项」，未删任何一段；是否合并为一段属 UI 结构调整，待 lead 定。
