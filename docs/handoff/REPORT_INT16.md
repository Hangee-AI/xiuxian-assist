# REPORT_INT16 · 灵墟集成分支 LX-INT16（第四轮合流 G-08 + 可玩包重打）

- 日期：2026-12-18
- 集成分支：`lingxu/integration`
- 起点（基线）：`a5db027`（LX-INT15，已在远端）
- 输入：`deliver/G-08 @ a528b82`（代码 `9c1c8d8` + 报告回填 `a528b82`；切出点 `567f690`）
- 合流提交：`8df1f17`（`Merge deliver/G-08 (a528b82) into lingxu/integration`）
- 未合入（**待下一轮**）：`deliver/W5-VF3`（面板遮挡修复）、`deliver/I-07`（减法走查）仍在跑，本轮不合
- 结论摘要：**1 次合入，1 处文本冲突（`scenes.html` 尾部样式，手工解并保留 G-07/F-05/G-08 三侧），最终冲突标记 0**；全量 `node --check`（**719 文件**）与 **18 项门禁全 exit 0**（含 `test-risk` **97 PASS / 0 FAIL**）；四步构建全 exit 0、`release:check` **33/33 PASS**；dist **151 文件 / 34,438,536 B（32.84 MiB）**；40 世检定成/败与失败代价确认风险系统在真实世里被触发（40 世模拟 1,800 次检定，自然 40 世 **24/40 世触发、33 次检定**）；`perf-k14 --runs 7` 首屏 `/scenes` 可交互中位 **161 ms**；40 世 `sim-pace` 实读中位 **31,978 字 / 纯读 71 分钟 / 含决策 87 分钟**；已重打 `/workspace/lingxu-playable.zip`（**20,667,736 B / 19.71 MiB**，sha256 `7428f0896cc7080cf1fa76a59a1eb08a591f4e6f843cdf9dcb001c96d079cebf`）。

---

## 1. 合流结果

详细冲突与热文件复核见 `CONFLICTS16.md`。

| 输入 | 提交 | 合入方式 | 合流提交 | Git 冲突 | 主要内容 |
|---|---|---|---|---|---|
| `deliver/G-08` | `a528b82`（代码 `9c1c8d8`） | `git merge --no-ff` | `8df1f17` | **1**（`scenes.html` 尾部 CSS） | 检定与风险：四类检定引擎、15 张事件卡风险选项、5 个高风险行动可见检定、秘境探路/押人情/账本抵偿、成/败字卡、`scripts/test-risk.mjs` 97 条断言 |
| — | — | 未合 | — | — | `deliver/W5-VF3`、`deliver/I-07`：**待下一轮** |

- 最终相对基线 `git diff --stat a5db027 8df1f17`：**43 files changed, 2496 insertions(+), 33 deletions(-)**（含 G-08 报告、26 张截图与 `deliver/G-08/` 验收证据）。
- 全树冲突标记扫描 0；`node --check` 全量：**checked=719 fail=0**；热文件 `src/life.js` / `src/scenes.js` / `src/data_actions.js` / `scripts/test-risk.mjs` 单文件 `node --check` 全 OK。

## 2. 热文件与冲突处置

详见 `CONFLICTS16.md`。

- `scenes.html`：唯一文本冲突。HEAD 侧为已合入的 `G-07 结局可读性` 全段 + `F-05 · 首小时引导` 全段（末尾停在 `@media (max-width: 820px)` 内部）；G-08 侧为 `G-08 检定与风险` 全段（末尾停在 `@media (max-width: 640px)` 内部）。处置：**两侧整段全保留**——补齐 F-05 的 `@media (max-width: 820px)` 闭合 `}`，紧接 G-08 全段，由原公共 `}` 闭合 G-08 的 640 媒体查询。解后 `<style>` 括号 **2301 / 2301** 平衡、静态 `id` **98 个重复 0**；七段样式标记（W5-VF2 P1-3/P1-4、G-07、F-05、G-08、G-11、I-01）均在。
- `src/life.js`：G-08 的检定引擎/15 张事件卡风险选项/`ledgerOffers` 抵偿分支/`ACTION_API` 与既有 G-07 十二结局（`ENDING_ORDER` / `endingOutlook` / `endingOptionPreview`）、W5-VF2 账本开头排期（`due = 18 + seenN * LEDGER_OPENER_GAP`）自动合并 0 冲突。核对两侧符号均在：`riskRealmProbe`、`riskFavorGamble`、`riskLedgerOffset`、`riskRateParts`、`riskCheck`、`g08RiskEvents`、`endingOutlook`、`ENDING_ORDER`、`ledgerEventFor`、`LEDGER_OPENER_GAP`。
- `src/scenes.js`：G-08 的 `checkCardHtml` / 风险 chip / 秘境/账本/人物面板入口与既有 F-05 首小时引导（`guideWayDue` / `gateNextLine` / `updateLifeGoalBar` / `__hourGuide`）、G-07 结局预判（`endingOutlook`）、K-14 探测流式化（`probeHtmlHead` / `afterFirstPaint`）、J-01 云游入口自动合并 0 冲突，符号全在。
- `src/data_actions.js`：集成线自 `567f690` 未改，G-08 的 5 个高风险行动检定干净合入；`test-actions` **75/0**、`test-risk` **97/0**。
- 说明：15 张事件卡的风险选项由 `src/life.js` 的 `g08RiskEvents()` 在模块加载时向既有卡 `opts` 追加（原 2 选保留、变 3 选），未改 `src/data_events*.js` 原文，因此无事件数据文件冲突；`validate-content` 仍 `ERROR 0 · WARN 2`。

## 3. 全量门禁（合并树 `8df1f17`，原始日志 `LX-INT16/gates/*.log`）

| 门禁 | 退出码 | 结果摘要 |
|---|---:|---|
| `node --check` 全量 | 0 | `checked=719 fail=0` |
| `validate-content` | 0 | `ERROR 0 · WARN 2` / 全绿（内容校验通过） |
| `test-ledger` | 0 | `222 PASS / 0 FAIL` |
| `test-duel` | 0 | `115 PASS / 0 FAIL` |
| `test-alchemy` | 0 | `125 PASS / 0 FAIL` |
| `test-shijing` | 0 | `125 PASS / 0 FAIL` |
| `test-fates` | 0 | `87 PASS / 0 FAIL` + 命格验收通过 |
| `test-codex` | 0 | `80 PASS / 0 FAIL` |
| `test-actions` | 0 | `75 PASS / 0 FAIL` + 年度行动验收通过 |
| `test-first-hour` | 0 | `PASS 88 · FAIL 0 · WARN 1`（既有 Ⅲ-7） |
| `test-endings` | 0 | `99 PASS / 0 FAIL` |
| `test-save` | 0 | `15 PASS / 0 FAIL` |
| `test-breaking` | 0 | `108 PASS / 0 FAIL`（40 世：231 次尝试、128 成功 / 103 失败；终境分布 0/1/6/17/16；终年 197–441） |
| `test-economy` | 0 | `10 PASS / 0 FAIL` |
| `test-goals` | 0 | `41 PASS / 0 FAIL`（五幕目标验收通过） |
| `test-yujian` | 0 | `39 PASS / 0 FAIL`（J-01 云游接入） |
| `test-heartdemon` | 0 | `75 PASS / 0 FAIL`（40 世：破境前/大限前/离山前各 40/40，作答 79 / 跳过 41） |
| `test-risk` | 0 | `97 PASS / 0 FAIL`（40 世模拟摘要见 §8） |
| `check-chain` | 0 | `OK 剑狱账只多一行、runs 只 +1` |

`gates/EXITS.txt` 记录 19 项退出码全 0。原始摘要摘录：

```text
node-check-all  checked=719 fail=0
validate-content  汇总：ERROR 0 · WARN 2 / 全绿：内容校验通过（退出码 0）
test-ledger  ===== 222 PASS / 0 FAIL =====
test-duel    ===== 115 PASS / 0 FAIL =====
test-alchemy  ===== 125 PASS / 0 FAIL =====
test-shijing  ===== 125 PASS / 0 FAIL =====
test-fates    ===== 87 PASS / 0 FAIL ===== / 命格验收通过。
test-codex    ===== 80 PASS / 0 FAIL =====
test-actions  ===== 75 PASS / 0 FAIL ===== / 年度行动验收通过。
test-first-hour  PASS 88 · FAIL 0 · WARN 1
test-endings  ===== 99 PASS / 0 FAIL =====
test-save    ===== 15 PASS / 0 FAIL =====
test-breaking  ===== 108 PASS / 0 FAIL =====
test-economy  ===== 10 PASS / 0 FAIL =====
test-goals   ================= 汇总 ================ / PASS 41 · FAIL 0 / 五幕目标验收通过。
test-yujian  J-01 云游接入：PASS 39 · FAIL 0
test-heartdemon  ===== 75 PASS / 0 FAIL =====
test-risk  ===== 97 PASS / 0 FAIL =====
check-chain  OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）
```

## 4. 四步构建 + release:check（全 exit 0）

环境：Node v22.23.4 / npm 10.9.9；仓库 `/workspace`；日志 `LX-INT16/build/*.log`。

| 步骤 | 命令 | 退出码 | 结果摘要 |
|---|---|---:|---|
| 1 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci` | 0 | `added 423 packages in 6s` |
| 2 | `npx vite build` | 0 | `✓ built in 409ms`；15 modules transformed；`assets/index-BcM8fIPQ.js`（72.62 kB / gzip 28.22 kB）、`assets/index-CDp8ZexU.css`（55.62 kB）、`assets/gate-lite-CvrmtZB1.webp`（163.73 kB） |
| 3 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all` | 0 | 子页全部产出；`prune-dist` 清理未引用场景 PNG 15 个 / 21.38 MB |
| 4 | `npm run release:check` | 0 | **33 PASS / 0 FAIL**（`全部通过`） |

`build/EXITS.txt` 记录四步退出码全 0。

## 5. dist 体积与对比（vs LX-INT15）

| 指标 | LX-INT15 | LX-INT16 | 差异 |
|---|---:|---:|---:|
| 文件数 | 151 | **151** | 0 |
| 总大小 | 34,393,809 B / 32.80 MiB | **34,438,536 B / 32.84 MiB** | **+44,727 B** |

- 来源：G-08 只改 `src/life.js`、`src/scenes.js`、`src/data_actions.js`、`scenes.html` 与新增 `scripts/test-risk.mjs`，无新增素材；文件数不变，代码/HTML 增量 +44,727 B（含入口 JS/CSS hash 更新与 `scenes.html` 样式）。

## 6. `node scripts/perf-k14.mjs --runs 7`（无头 Chrome · 1440×900 · Cache disabled · 每次全新 profile）

原始日志：`LX-INT16/perf/perf-k14.log`。

| 目标 | 可交互中位(ms) | FCP(ms) | DCL(ms) | Load(ms) | 请求数 | 传输量(KB) | 失败 |
|---|---:|---:|---:|---:|---:|---:|---:|
| title | 51 | 0 | 44 | 117 | 6 | 1780.6 | 7 |
| scenes | **161** | 132 | 141 | 160 | 8 | 2881.7 | 7 |
| yujian | 1509 | 80 | 12210 | 12211 | 3 | 715.6 | 0 |
| shijing | 1389 | 116 | 5766 | 5767 | 4 | 3797.6 | 0 |

- `/scenes` 首屏可交互中位 **161 ms**（LX-INT15 为 145 ms，量级持平；首屏传输 2.81 MiB）。
- title / scenes 的「失败」列为累计 7，即每轮 1 个存量缺失资源 404（title `assets/video/intro-a-poster.jpg`、scenes `assets/hero/hero_face.png`），非本次合流引入。

## 7. 40 世 pace（`node scripts/sim-pace.mjs --runs=40`）

原始日志：`LX-INT16/pace/sim-pace.log`。

| 指标（40 世，seed base 20261216） | 结果 |
|---|---:|
| 每世事件卡中位 | **118**（p10 109 / p90 125 / min 107 / max 131 / mean 117.3） |
| 主拍 / 余拍中位 | 60 / 59 |
| 40 世共抽卡 / 重复卡 | 4,693 / **6**（去重率 **99.87%**，余拍重复 0） |
| 跨 40 世不同卡 id | 377 |
| 空档年 | **0** |
| 决策：可决策卡 / 多选卡 / 年度行动 / 决策点中位 | 117 / 114 / 59 / 176 |
| 字数（density 口径）中位 | 29,417 字 |
| 纯阅读中位（density 口径） | 65 分钟（p10 57.1 / p90 72.5） |
| 含决策转场中位（density 口径） | 81 分钟（p10 72.2 / p90 88.6） |
| 字数（实读口径）中位 | **31,978 字** |
| **纯阅读中位（实读口径）** | **71 分钟** |
| **含决策转场中位（实读口径）** | **87 分钟** |

- 对比 LX-INT15：实读字数 30,828 → 31,978（+1,150），纯读 69 → 71 分钟，含决策 85 → 87 分钟（G-08 追加的 15 条风险选项文本与结果行是主要增量）；事件卡中位与空档年不变。

## 8. 40 世「检定成/败与失败代价」汇总（确认风险系统在真实世里被触发）

### 8.1 `node scripts/test-risk.mjs --json`（G-08 附带 40 世模拟；原始 `LX-INT16/risk/risk-40lives.json`）

```text
lives=40 · checks=1800 · deadLocks=0 · badStates=0
realm   尝试 552 · 成 290 / 败 262（成率 53%）· 失败有代价 262/262 · 败果 extraYears 286 / heartDemon 212 / wounds 21
action  尝试 552 · 成 408 / 败 144（成率 74%）· 失败有代价 144/144 · 败果 extraYears 338 / lingshi 78 / heartDemon 15 / wounds 47
favor   尝试 552 · 成 263 / 败 289（成率 48%）· 失败有代价 289/289 · 败果 lingshi 987 / favor 2610 / ledger 64
ledger  尝试 144 · 成  72 / 败  72（成率 50%）· 失败有代价 72/72 · 败果 extraYears 150 / lingshi 188 / heartDemon 23 / karma 47
```

### 8.2 另跑：自然推进 40 世（逐年 `drawEvent` 9 场景轮转，遇到带风险选项的卡就选；`LX-INT16/risk/sim-real-40lives.mjs` / `real-40lives.log`）

```text
真实 40 世自然推进（seed base 9001 + i*137，9 场景轮转，有风险选项即选）
触发检定的世数 24/40 · 检定总次数 33 · 命中的风险事件卡 6 张
风险事件卡 id: e_betray, e_borrow, e_cliff, e_daoke, e_flood, e_sword_stone
终年区间 80–80 · 非法状态 0
realm  尝试    2 · 成    1 / 败    1（成率 50%）· 失败有代价 1/1 · 败果 {"extraYears":1,"heartDemon":1}
action 尝试   15 · 成   10 / 败    5（成率 67%）· 失败有代价 5/5 · 败果 {"extraYears":10,"lingshi":6,"wounds":2}
favor  尝试    7 · 成    1 / 败    6（成率 14%）· 失败有代价 6/6 · 败果 {"lingshi":8,"favor":48,"ledger":6}
ledger 尝试    9 · 成    5 / 败    4（成率 56%）· 失败有代价 4/4 · 败果 {"extraYears":24,"heartDemon":4}
```

- 结论：**风险系统在真实自然推进的世里被触发**——40 世中 24 世实际抽到并执行了带风险选项的事件卡（共 33 次检定，命中 6 张不同的风险事件卡），四类检定均有成有败，且每一次失败都产生了可读代价（折年 / 灵石 / 亲疏 / 心魔 / 结仇账 / 旧伤），无死锁、无非法状态。

## 9. 重打 `/workspace/lingxu-playable.zip`

- 路径：`/workspace/lingxu-playable.zip`（同份留档 `LX-INT16/lingxu-playable.zip`）
- 体积：**20,667,736 B / 19.71 MiB**（LX-INT15 为 20,841,099 B；本轮用 `zip -r -9` 重打，dist 实际 +44,727 B）
- `SHA256(lingxu-playable.zip)` = `7428f0896cc7080cf1fa76a59a1eb08a591f4e6f843cdf9dcb001c96d079cebf`
- 包内：**152 个文件**（151 个 dist 运行文件 + `START.md`；zip 条目 166 含目录）；`unzip -t` 无错误；解压后 **34,439,737 B**；解压后 `dist/` 与主工作区 `dist/` 逐字节一致（`diff -rq` 0 差异）。
- 包内结构：顶层 `lingxu-playable/`，含 `START.md` + `dist/`；不含源码、`.git`、`node_modules`、source map、锁文件、token/keystore。
- `START.md` 按 LX-INT16 / `v0.3.0` 口径更新（静态服务器启动说明 + G-08 检定与风险本版合入清单）。

### 相对上一版（LX-INT15）差异三行

1. 合入 **G-08 检定与风险**：四类检定（秘境/险行/人情/抵偿）、15 张事件卡风险选项、5 个高风险行动可见检定、成/败字卡与失败真实代价；`scenes.html` 一处样式冲突手工保留 G-07/F-05/G-08 三侧。
2. dist 仍为 **151 文件**，总大小 **34,438,536 B**（较 LX-INT15 +44,727 B）；`test-risk` **97/0**，全量 18 项门禁 exit 0，`release:check` **33/33 PASS**。
3. 可玩包 **20,667,736 B**，SHA256 `7428f0896cc7080cf1fa76a59a1eb08a591f4e6f843cdf9dcb001c96d079cebf`；`START.md` 更新 G-08 说明。

## 10. 交付物

交付目录：`/workspace/LX-INT16/`（仓库根 `/workspace` 内未跟踪）

- `REPORT_INT16.md`、`CONFLICTS16.md`（同步于 `docs/handoff/REPORT_INT16.md`、`docs/handoff/CONFLICTS16.md`）
- `lingxu-playable.zip`、`lingxu-playable.sha256`、`START.md`
- `build/` 四步构建日志 + `EXITS.txt`
- `gates/` 全量 `node --check`、18 项门禁日志 + `EXITS.txt`
- `perf/perf-k14.log`
- `pace/sim-pace.log`
- `risk/risk-40lives.json`、`risk/sim-real-40lives.mjs`、`risk/real-40lives.log`
- `logs/conflicts-check.log`、`logs/zip-stat.log`
- `dist-stat.log`、`zip-test.log`、`zip-content-check.log`
- 推送证据：`push.log`、`ls-remote-after.txt`（见 §11）

## 11. 推送状态

**push 成功**。按约定执行 `git push origin refs/heads/lingxu/integration:refs/heads/lingxu/integration`（非 force、不碰 `main`/`assist`；token 仅通过临时 askpass 进程环境提供，未落盘、未进日志、未写进 remote URL），退出码 0：`a5db027..9f7add2  lingxu/integration -> lingxu/integration`（合并提交 `8df1f17` + 报告提交 `9f7add2`）。随后 `git ls-remote` 核实远端 `refs/heads/lingxu/integration` = `9f7add28d31bf024272f205542ea8665f32b03be`（与本地一致；日志见 `/workspace/LX-INT16/push.log`、`ls-remote-after.txt`）。本段为推送后的报告状态回填提交，随分支再次推送（非 force）；最终远端 tip 以 `ls-remote-after.txt` 为准。
