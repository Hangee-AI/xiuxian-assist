# REPORT_INT15 · 灵墟集成分支 LX-INT15（第三轮合流 + 可玩包重打）

- 日期：2026-12-18
- 集成分支：`lingxu/integration`
- 起点（基线）：`cea59fd`（LX-INT14，已在远端）
- 合并终点（代码）：`1262327`（`Merge deliver/F-05 (99fad42) into lingxu/integration`）
- 输入（按序）：`deliver/W5-VF2 @ 81e5300` → `deliver/F-05 @ 99fad42`
- 未合入（**待下一轮**）：`deliver/G-08`（仍在跑，本轮不合）
- 结论摘要：**2 次实际合入，1 处文本冲突（`scenes.html` 尾部样式，手工解并保留两侧），最终冲突标记 0**；17 项门禁 + 全量 `node --check`（410 文件）**全 exit 0**；四步构建全 exit 0、`release:check` **33/33 PASS**；dist **151 文件 / 34,393,809 B（32.80 MiB）**；**P0 验收：40 世首笔因果账年龄 `firstOpen` 与 `firstLedger` 均 18 岁 40/40（≤18 岁 40/40）**；`perf-k14 --runs 7` 首屏 `/scenes` 可交互中位 **145 ms**；40 世 `sim-pace` 实读中位 **30,828 字 / 纯读 69 分钟 / 含决策 85 分钟**；已重打 `/workspace/lingxu-playable.zip`（**20,841,099 B**，sha256 `28942e55c3acfad4c34203cffc46bbe981964425e57b5b0c73c95b350c4241b8`）。

---

## 1. 合流结果（按序）

详细冲突与热文件复核见 `CONFLICTS15.md`。

| 序 | 输入 | 提交 | 合流提交 | 冲突 | 主要内容 |
|---:|---|---|---|---:|---|
| 1 | `deliver/W5-VF2` | `81e5300` | `03b7a48` | **0** | 账本链首年可见（`due=18` + 首笔保底槽）；390×844 命格三选一一屏；首卡/窄屏恢复寿元与资源条（`src/life.js` / `scenes.html`） |
| 2 | `deliver/F-05` | `99fad42` | `1262327` | **1**（`scenes.html`） | 首小时引导层与文案、六件事一次性提示、A-16 五项遗留收口（`src/scenes.js` / `scenes.html`） |
| — | `deliver/G-08` | — | 未合 | — | 仍在跑，**待下一轮** |

- 逐条合入后均跑 `node scripts/validate-content.mjs` + `node scripts/test-first-hour.mjs` + `node scripts/test-ledger.mjs`，全部通过，日志见 `logs/after-W5-VF2-*.log`、`logs/after-F-05-*.log`。
- 最终相对基线 `git diff --stat cea59fd 1262327`：**41 files changed, 817 insertions(+), 36 deletions(-)**（含两张卡报告与 36 张截图）。
- 全树冲突标记扫描 0；`node --check` 全量：**checked=410 fail=0**。

## 2. 热文件与冲突处置

- `scenes.html`：W5-VF2 的 390 命格一屏（`W5-VF2 P1-3`）、首卡/窄屏资源条（`W5-VF2 P1-4`）落在样式前中段，自动合并；F-05 引导层样式与既有 G-07 结局样式都在 `<style>` 尾部同一锚点追加，产生唯一一次冲突。已手工保留两侧整段：HEAD（G-07）全段 + 补齐其 `@media (max-width: 640px)` 闭合，紧接 F-05 全段，由原公共 `}` 闭合 F-05 的 `@media (max-width: 820px)`。解后 `<style>` 括号 **2282 / 2282**、静态 id **98 个重复 0**，六段样式标记（W5-VF2 P1-3/P1-4、G-07、F-05、G-11、I-01）均在。
- `src/scenes.js`：F-05 引导状态机 / 面板提示 / `updateLifeGoalBar` 面板让位与既有 G-07 结局预判、K-14 探测流式化、J-01 云游入口自动合并 0 冲突；`guideWayDue`、`gateNextLine`、`endingOutlook`、`probeHtmlHead`、`afterFirstPaint`、`__hourGuide` 均在。
- `src/life.js`：W5-VF2 `ledgerEventFor` 的 `due = 18 + seenN * LEDGER_OPENER_GAP` 与 18 岁保底槽，与 G-07 `ENDING_ORDER` / `endingOutlook` 自动合并 0 冲突；`test-breaking` 108、`test-endings` 99 全过。
- 详情与证据见 `CONFLICTS15.md`、`logs/conflicts-check.log`。

## 3. P0 验收：40 世「首笔因果账年龄」

- 口径沿用 `REPORT_W5-VF2.md` §2：40 世（seed = `9001 + i*137`，i=0..39），每世新建档、每年 `spend(1)` 后 `drawEvent`（9 场景轮转），每个事件选第 1 个可用选项；分别统计**第一张 `LEDGER_OPENERS` 开头卡出现年份**（`firstOpen`）与**第一笔真正写入 `l.ledger` 的年份**（`firstLedger`）。
- 脚本：`/workspace/LX-INT15/verify-ledger-age.mjs`；原始输出：`/workspace/LX-INT15/verify-ledger-age.log`（退出码 0）。

```text
seed base = 9001 + i*137, i=0..39
firstOpen 年龄序列: 18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18
firstLedger 年龄序列: 18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18,18
firstOpen: min=18 median=18 p90=18 max=18 ≤18=40/40 range=18–18
firstLedger: min=18 median=18 max=18 ≤18=40/40 range=18–18
firstOpen id 分布: {"lg_med_open":40}
firstOpen ≤18 40/40: PASS
```

**结论：≤18 岁 40/40，PASS。**

## 4. 门禁（合并树 `1262327`，原始日志 `gates/*.log`）

| 门禁 | 退出码 | 结果摘要 |
|---|---:|---|
| `node --check` 全量 | 0 | `checked=410 fail=0` |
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
| `test-breaking` | 0 | `108 PASS / 0 FAIL`（40 世：231 次尝试、128 成功 / 103 失败；终境分布 0/1/6/17/16） |
| `test-economy` | 0 | `10 PASS / 0 FAIL` |
| `test-goals` | 0 | `41 PASS / 0 FAIL`（五幕目标验收通过） |
| `test-yujian` | 0 | `39 PASS / 0 FAIL`（J-01 云游接入） |
| `test-heartdemon` | 0 | `75 PASS / 0 FAIL`（40 世：三问各 40/40，作答 79 / 跳过 41） |
| `check-chain` | 0 | `OK 剑狱账只多一行、runs 只 +1` |

`gates/EXITS.txt` 记录 17 项脚本门禁退出码全 0。

## 5. 四步构建 + release:check（全 exit 0）

环境：Node v22.23.4；仓库 `/workspace/repo`；日志 `build/*.log`。

| 步骤 | 命令 | 退出码 | 结果摘要 |
|---|---|---:|---|
| 1 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci` | 0 | `added 423 packages in 6s` |
| 2 | `npx vite build` | 0 | `✓ built in 425ms`；15 modules transformed |
| 3 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all` | 0 | 子页全部产出成功；`prune-dist` 清理未引用场景 PNG 15 个 / 21.38 MB |
| 4 | `npm run release:check` | 0 | **33 PASS / 0 FAIL**（`全部通过`） |

## 6. dist 体积

| 指标 | LX-INT14 | LX-INT15 | 差异 |
|---|---:|---:|---:|
| 文件数 | 151 | **151** | 0 |
| 总大小 | 34,376,233 B / 32.78 MiB | **34,393,809 B / 32.80 MiB** | **+17,576 B** |

- 来源：本轮合入 W5-VF2（`src/life.js` 排期与 `scenes.html` 390/HUD 样式）+ F-05（`src/scenes.js` 引导状态机约 +430 行、`scenes.html` 引导样式），文件数不变。

## 7. `node scripts/perf-k14.mjs --runs 7`（无头 Chrome · 1440×900 · Cache disabled · 每次全新 profile）

原始日志：`perf/perf-k14.log`。

| 目标 | 可交互中位(ms) | FCP(ms) | DCL(ms) | Load(ms) | 请求数 | 传输量(KB) | 失败 |
|---|---:|---:|---:|---:|---:|---:|---:|
| title | 79 | 196 | 78 | 151 | 6 | 1780.6 | 7 |
| scenes | **145** | 116 | 123 | 141 | 8 | 2860.8 | 7 |
| yujian | 1508 | 76 | 12178 | 12178 | 3 | 715.6 | 0 |
| shijing | 1384 | 120 | 5705 | 5706 | 4 | 3786.4 | 0 |

- `/scenes` 首屏可交互中位 **145 ms**（LX-INT14 为 131 ms，量级持平；首屏传输 2.79 MiB）。
- title / scenes 的「失败」列为累计 7，即每轮 1 个存量缺失资源 404（title `assets/video/intro-a-poster.jpg`、scenes `assets/hero/hero_face.png`），非本次合流引入。

## 8. 40 世 pace（`node scripts/sim-pace.mjs --runs=40 --seed=20261216`）

原始日志：`pace/sim-pace.log`。

| 指标（40 世，seed base 20261216） | 结果 |
|---|---:|
| 每世事件卡中位 | **118**（p10 109 / p90 125 / min 107 / max 131 / mean 117） |
| 主拍 / 余拍中位 | 60 / 59 |
| 每世唯一卡中位 / 跨世不同卡 id | 118 / 378 |
| 40 世共抽卡 / 重复卡 | 4,681 / **7**（去重率 **99.85%**，余拍重复 0） |
| 空档年 | **0** |
| 决策：可决策卡 / 多选卡 / 年度行动 / 决策点中位 | 117 / 113 / 59 / 176 |
| 字数（density 口径）中位 | 28,572 字（均值 28,750.2，合计 1,150,008） |
| 纯阅读中位（density 口径） | 63 分钟（p10 57 / p90 72.4） |
| 含决策转场中位（density 口径） | 79 分钟（p10 71.9 / p90 88.5） |
| 字数（实读口径）中位 | **30,828 字** |
| **纯阅读中位（实读口径）** | **69 分钟** |
| **含决策转场中位（实读口径）** | **85 分钟** |

## 9. 重打 `/workspace/lingxu-playable.zip`

- 路径：`/workspace/lingxu-playable.zip`（同份留档 `/workspace/LX-INT15/lingxu-playable.zip`）
- 体积：**20,841,099 B / 19.88 MiB**
- `SHA256(lingxu-playable.zip)` = `28942e55c3acfad4c34203cffc46bbe981964425e57b5b0c73c95b350c4241b8`
- 包内：**152 个文件**（151 个 dist 运行文件 + `START.md`）；`unzip -t` 无错误；解压后 **34,395,389 B**；解压后 `dist/` 与主工作区 `dist/` 逐字节一致（0 差异）。
- 包内结构：顶层 `lingxu-playable/`，含 `START.md` + `dist/`；不含源码、`.git`、`node_modules`、token/keystore。
- `START.md` 按 LX-INT15 / `v0.3.0` 口径更新（静态服务器启动说明 + W5-VF2/F-05 本版合入清单）。

## 10. 交付物

交付目录：`/workspace/LX-INT15/`

- `REPORT_INT15.md`、`CONFLICTS15.md`、`lingxu-playable.sha256`
- `lingxu-playable.zip`
- `verify-ledger-age.mjs`、`verify-ledger-age.log`（P0 验收脚本与原始输出）
- `build/` 四步构建日志、`dist-stat.log`、`EXITS.txt`
- `gates/` 全量 `node --check`、17 项门禁日志 + `EXITS.txt`
- `perf/perf-k14.log`
- `pace/sim-pace.log`
- `logs/` 逐条合入后的 `merge` / 合并提交 / `validate-content` / `test-first-hour` / `test-ledger` 日志与 `conflicts-check.log`
- `zip-stat.log`、`zip-test.log`、`zip-content-check.log`
- 推送证据（见 §11）

## 11. 推送状态

**push 成功**。按约定执行 `git push origin refs/heads/lingxu/integration:refs/heads/lingxu/integration`（不 force、不碰 `main`/`assist`；token 仅作为进程环境变量传给临时 askpass，未落盘、未进日志、未写进 remote URL），退出码 0：`cea59fd..d2ada20  lingxu/integration -> lingxu/integration`（合并终点 `1262327` + 报告提交 `d2ada20`）。随后 `git ls-remote` 核实远端 `refs/heads/lingxu/integration` = `d2ada202c5057d0d2f3f3f4e8972669e4bd60e94`（与本地一致；日志见 `/workspace/LX-INT15/push.log`、`ls-remote-after.txt`）。本段为推送后的报告状态回填提交，随分支再次推送（非 force）；最终远端 tip 以 `ls-remote-after.txt` 为准。
