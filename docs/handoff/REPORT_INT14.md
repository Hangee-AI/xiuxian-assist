# REPORT_INT14 · 灵墟集成分支 LX-INT14（第二轮合流 + 可玩包重打）

- 日期：2026-12-18
- 集成分支：`lingxu/integration`
- 起点（基线）：`567f690`（LX-INT13，已在远端）
- 合并终点（代码）：`35be843`（`Merge deliver/K-14 (6ec864c) into lingxu/integration`）
- 输入（按序）：`deliver/G-07 @ e502573` → `deliver/W5-VF1 @ 0287ebf` → `deliver/K-14 @ 6ec864c`
- 未合入（**待下一轮**）：`deliver/W5-VF2`、`deliver/F-05`、`deliver/G-08`（仍在跑，本轮不合）
- 结论摘要：**3 次实际合入，2 处文本冲突（`scenes.html`、`src/main.js`，均手工解并保留两侧内容），最终冲突标记 0**；18 项门禁与全量 `node --check`（415 文件）**全 exit 0**；四步构建全 exit 0、`release:check` **33/33 PASS**；dist **151 文件 / 34,376,233 B（32.78 MiB）**（较 LX-INT13 减 15 文件 / −48.55%）；`perf-k14 --runs 7` 首屏 `/scenes` 可交互中位 **131 ms**；40 世 `sim-pace` 实读中位 **30,184 字 / 纯读 67 分钟 / 含决策 83 分钟**；已重打 `/workspace/lingxu-playable.zip`（**20,674,675 B**，sha256 `4ef580d92faaf3412bfcded1da6b5a70decc761bf0c561f3d0f086621595cb96`）。

---

## 1. 合流结果（按序）

详细冲突与热文件复核见 `CONFLICTS14.md`。

| 序 | 输入 | 提交 | 合流提交 | 冲突 | 主要内容 |
|---:|---|---|---|---:|---|
| 1 | `deliver/G-07` | `e502573` | `b88b0d2` | **1**（`scenes.html`） | 十二结局收口：魔/推/井/出可达修复、结局预判与图鉴已见未见、40 世模拟（`life.js` / `scenes.js` / `scenes.html` / `craft.js` / `test-endings` / `sim-endings`） |
| 2 | `deliver/W5-VF1` | `0287ebf` | `0e40bb0` | **1**（`src/main.js`） | 序章口径与版本统一：版本号读 `package.json`、说明入口文案重写（`index.html` / `src/main.js` / `src/legal-config.js`） |
| 3 | `deliver/K-14` | `6ec864c` | `35be843` | **0** | 首屏性能与包体收口：构建压缩、未引用源图剪枝、页面探测流式化、立绘按需（`scripts/*` / `package.json` / `src/scenes.js`） |
| — | `deliver/W5-VF2` | — | 未合 | — | 仍在跑，**待下一轮** |
| — | `deliver/F-05` | — | 未合 | — | 仍在跑，**待下一轮** |
| — | `deliver/G-08` | — | 未合 | — | 仍在跑，**待下一轮** |

- 逐条合入后均跑 `node scripts/validate-content.mjs` + 相关测试，全部通过，日志见 `logs/step*.log`。
- 最终相对基线 `git diff --stat 567f690 35be843`：**77 files changed, 5131 insertions(+), 62 deletions(-)**（含分支交付报告、截图与交付证据）。
- 全树冲突标记扫描 0；`node --check` 全量：**checked=415 fail=0**。

## 2. 热文件与冲突处置

- `scenes.html`：G-07 与既有 I-01 / G-11 都在 `<style>` 尾部追加 CSS，产生唯一一次冲突；已手工保留两侧整段（先 HEAD 的 I-01 + G-11，补齐其 `@media` 闭合 `}`，紧接 G-07 结局样式与媒体查询）。解后 CSS 括号 **2227 / 2227** 平衡、静态 id 重复 **0**；I-01 / G-11 / G-07 三段样式标记均在。
- `src/main.js`：W5-VF1 重写「说明」入口段（启航直接落第一笔、序章走继续命途）与基线 J-01「云游 · 御剑已接入主游戏」表述冲突；已合并为「W5-VF1 的新序章口径 + J-01 的云游接入现状」，不丢任一侧信息。`index.html` 自动合并，`menu-yujian` 与 `#title-version` 并存；`src/legal-config.js` 统一从 `package.json` 取 `v0.3.0`。
- `src/scenes.js`：G-07 结局预判/图鉴与 K-14 的 `probeHtmlHead` / `afterFirstPaint` / 立绘按需自动合并 0 冲突；两者函数符号均在。
- `src/life.js`：G-07 `ENDING_ORDER` / `ENDING_GUIDE` / `endingOutlook` 与既有 `REALMS`（F-06 320/440/560）并存；`test-breaking` 108、`test-endings` 99 全过。
- `src/craft.js`：G-07 邪门拜师 `teacher` 修正（`eff.track === 'dark' ? 'xie' : p`），无冲突。
- 详情与证据见 `CONFLICTS14.md`、`logs/conflicts-check.log`。

## 3. 门禁（合并树 `35be843`，原始日志 `gates/*.log`）

| 门禁 | 退出码 | 结果摘要 |
|---|---:|---|
| `node --check` 全量 | 0 | `checked=415 fail=0` |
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

`gates/EXITS.txt` 记录 18 项退出码全 0。

## 4. 四步构建（全 exit 0）

环境：Node v22.23.4；仓库 `/workspace/xiuxian-assist`；日志 `build/*.log`。

| 步骤 | 命令 | 退出码 | 结果摘要 |
|---|---|---:|---|
| 1 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci` | 0 | `added 423 packages in 6s` |
| 2 | `npx vite build` | 0 | `✓ built in 405ms`；15 modules transformed |
| 3 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all` | 0 | 子页全部产出成功；`prune-dist` 清理未引用场景 PNG 15 个 / 21.38 MB |
| 4 | `npm run release:check` | 0 | **33 PASS / 0 FAIL**（`全部通过`） |

## 5. dist 体积

| 指标 | LX-INT13 | LX-INT14 | 差异 |
|---|---:|---:|---:|
| 文件数 | 166 | **151** | **−15** |
| 总大小 | 66,817,123 B / 63.72 MiB | **34,376,233 B / 32.78 MiB** | **−32,440,890 B（−48.55%）** |

- 降幅来自 K-14/K-16：构建压缩 + 15 张未被运行时引用的源绘稿 PNG 剪枝（21.38 MB）+ bundle 压缩；文件清单见 `build/dist-stat.log`。
- 相对 K-14 交付记录（151 文件 / 34,277,567 B）多出约 98.7 KB，来自本轮同时合入的 G-07 结局界面/文案与 W5-VF1 入口文案，文件数一致。

## 6. `node scripts/perf-k14.mjs --runs 7`（无头 Chrome · 1440×900 · Cache disabled · 每次全新 profile）

原始日志：`perf/perf-k14.log`。

| 目标 | 可交互中位(ms) | FCP(ms) | DCL(ms) | Load(ms) | 请求数 | 传输量(KB) | 失败 |
|---|---:|---:|---:|---:|---:|---:|---:|
| title | 35 | 0 | 31 | 88 | 7 | 1822.2 | 7 |
| scenes | **131** | 96 | 111 | 130 | 8 | 2843.7 | 7 |
| yujian | 1344 | 84 | 9955 | 9955 | 3 | 715.6 | 0 |
| shijing | 1229 | 112 | 4692 | 4693 | 4 | 3786.4 | 0 |

- `/scenes` 首屏可交互中位 **131 ms**（K-14 交付实测 144 ms，量级持平；首屏传输 2.78 MiB）。
- title / scenes 的「失败」列为累计 7，即每轮 1 个存量缺失资源 404（与 K-14 交付证据一致：title `assets/video/intro-a-poster.jpg`、scenes `assets/hero/hero_face.png`），非本次合流引入。

## 7. 40 世 pace（`node scripts/sim-pace.mjs --runs=40 --seed=20261216`）

原始日志：`pace/sim-pace.log`。

| 指标（40 世，seed base 20261216） | 结果 |
|---|---:|
| 每世事件卡中位 | **113**（p10 104 / p90 121 / min 99 / max 125 / mean 113.8） |
| 主拍 / 余拍中位 | 57 / 56 |
| 每世唯一卡中位 / 跨世不同卡 id | 113 / 377 |
| 40 世共抽卡 / 重复卡 | 4,553 / **7**（去重率 **99.85%**，余拍重复 0） |
| 空档年 | **0** |
| 决策：可决策卡 / 多选卡 / 年度行动 / 决策点中位 | 112 / 110 / 56 / 168 |
| 字数（density 口径）中位 | 27,651 字（均值 27,849.3，合计 1,113,973） |
| 纯阅读中位（density 口径） | 61 分钟（p10 53.1 / p90 68.9） |
| 含决策转场中位（density 口径） | 77 分钟（p10 66.8 / p90 84） |
| 字数（实读口径）中位 | **30,184 字** |
| **纯阅读中位（实读口径）** | **67 分钟** |
| **含决策转场中位（实读口径）** | **83 分钟** |

## 8. 重打 `/workspace/lingxu-playable.zip`

- 路径：`/workspace/lingxu-playable.zip`（同份留档 `/workspace/LX-INT14/lingxu-playable.zip`）
- 体积：**20,674,675 B / 19.72 MiB**（LX-INT13 43,936,462 B，**−23,261,787 B / −52.94%**）
- `SHA256(lingxu-playable.zip)` = `4ef580d92faaf3412bfcded1da6b5a70decc761bf0c561f3d0f086621595cb96`
- 包内：**152 个文件**（151 个 dist 运行文件 + `START.md`；zip 条目 166 含目录）；`unzip -t` 无错误；解压后 **34,377,267 B**。
- 包内结构：顶层 `lingxu-playable/`，含 `START.md` + `dist/`；不含源码、`.git`、`node_modules`、token/keystore。
- `START.md` 按 LX-INT14 / `v0.3.0` 口径更新（本地静态服务器启动说明 + 本版合入清单）。

## 9. 交付物

交付目录：`/workspace/LX-INT14/`

- `REPORT_INT14.md`、`CONFLICTS14.md`、`lingxu-playable.sha256`
- `lingxu-playable.zip`
- `build/` 四步构建日志、`dist-stat.log`、`EXITS.txt`
- `gates/` 全量 `node --check`、18 项门禁日志 + `EXITS.txt`
- `perf/perf-k14.log`
- `pace/sim-pace.log`
- `logs/` 逐条合入后的 `merge` / `validate-content` / 相关测试日志与 `conflicts-check.log`
- `zip-stat.log`、`zip-test.log`
- 推送证据（见 §10）

## 10. 推送状态

**push 成功**。按约定执行 `git push origin refs/heads/lingxu/integration:refs/heads/lingxu/integration`（不 force、不碰 `main`/`assist`；token 仅作为进程环境变量传给临时 askpass，脚本用后即删、未落盘、未进日志），退出码 0：`567f690..bbd857f  lingxu/integration -> lingxu/integration`（合并终点 `35be843` + 报告提交 `bbd857f`）。随后 `git ls-remote` 核实远端 `refs/heads/lingxu/integration` = `bbd857f2b6710643b32ed6abdcb680dfada63f24`（与本地一致；日志见 `/workspace/LX-INT14/push.log`、`ls-remote-after.txt`）。本段为推送后的报告状态回填提交，随分支再次推送（非 force）；最终远端 tip 以 `ls-remote-after.txt` 为准。
