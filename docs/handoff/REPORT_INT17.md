# REPORT_INT17 · 灵墟集成分支 LX-INT17（W5-VF3 + I-07 合流 + 可玩包重打）

> **碰热文件：是**（`scenes.html`、`src/scenes.js`、`src/style.css`、`src/scenes-mobile-fix.css`）
> 未改玩法逻辑与数据（`src/life.js`、`src/data_*.js`、`src/data_ledger*.js` 一行未动）。

- 日期：2026-12-18
- 集成分支：`lingxu/integration`
- 起点（基线）：`d213ef0`（LX-INT16，已在远端）
- 输入（按顺序）：
  1. `deliver/W5-VF3 @ e175c8d`（源码提交 `af74cfd`；文档/证据 `012e372`、`e175c8d`）
  2. `deliver/I-07 @ c055007`（源码提交 `2dca6ed`；文档/证据 `c055007`）
- 合流提交：
  - `f8d40a0`（`Merge deliver/W5-VF3 (e175c8d) into lingxu/integration`）
  - `eb38999`（`Merge deliver/I-07 (c055007) into lingxu/integration`）
- 结论摘要：**2 次合入，Git 文本冲突 0（自动合并成功；已人工复核两侧整段保留、CSS 括号配平、静态 id 无重复）**；全量 `node --check`（**731 文件 / 0 失败**）与 **21 项门禁全 exit 0**（含 `test-codex` **80/0**、`audit-gated` **16/16**、`test-risk` **97/0**）；四步构建全 exit 0、`release:check` **33/33 PASS**；dist **151 文件 / 34,401,703 B（32.81 MiB，较 LX-INT16 −36,833 B）**；`perf-k14 --runs 7` 首屏 `/scenes` 可交互中位 **146 ms**；40 世 `sim-pace` 实读中位 **31,978 字 / 纯读 71 分钟 / 含决策 87 分钟**（与 LX-INT16 完全一致，删减未破坏阅读量）；**首笔因果账 40/40 在 18 岁**（`firstOpen` 与 `firstLedger` 均 18 岁 40/40）；已重打 `/workspace/lingxu-playable.zip`（**20,659,529 B / 19.70 MiB**，**152 个文件**，sha256 `6f61953e162356be7e64eb8be18361a7922441ffd443b66626ae244cebb44fcf`）。

---

## 1. 合流结果与冲突处置

| 顺序 | 输入 | 提交 | 合入方式 | 合流提交 | Git 文本冲突 | 主要内容 |
|---|---|---|---|---|---|---|
| 1 | `deliver/W5-VF3` | `e175c8d`（源码 `af74cfd`） | `git merge --no-ff` | `f8d40a0` | **0** | 面板隐形「去」按钮拦截点击、768/820 木牌遮挡、≤640 第 13 块木牌槽位、`#hud-line` 右溢、事件卡 4 类对比度 |
| 2 | `deliver/I-07` | `c055007`（源码 `2dca6ed`） | `git merge --no-ff` | `eb38999` | **0** | 十组减法走查：死入口/死代码/重复面板与旧版残留样式；未删任何玩法系统 |

### 1.1 冲突处理说明

两次 `git merge --no-ff` 均**自动合并成功，未产生冲突标记**（`grep '^<<<<<<<|^=======$\|^>>>>>>>'` 对 4 个热文件命中 0）。仍按「两侧整段都留、括号配平要核」逐项人工复核：

- **`scenes.html`**：`W5-VF3` 的 5 处修复全部在位：
  - 面板打开时底栏整层让位：`body:has(#panel-root.open) #map-dock * { pointer-events: none; }`（L1271）
  - ≤640 舆图第 13 块木牌槽位：`#spots[data-scene="map"] .spot.plaque:nth-child(13) { --mx: 50%; --my: 46.5%; }`（L3103）
  - ≤820 `#hud-line` 增加 `box-sizing: border-box`（L3609）
  - 事件卡 `ev-age` / `ev-tail` / `ev-note` / `ev-keyhint` 字色 `rgba(242, 232, 213, 0.56)`（L3276/L3299/L3351）
  - `.lx-opt .ev-num` 序号对比度规则保留（L3321/L3336）
  - `I-07` 删除的旧 `#nav` / `#intro` / `#btn-travel` / `codex-tab` / `data-open-saves` / 旧 `.dl-*` 等均在合并树中归 0；`I-07` 对 `scenes.html` 净删 331 行、`W5-VF3` 增改 18 行的合并结果与两侧意图一致（合并树相对基线 `d213ef0`：`scenes.html` 349 行变更，净 −321 行）。
- **`src/scenes.js`**：`W5-VF3` 的 `clampSpotLabels()` 已去掉 `opening/first-run` 的 `quiet` 跳过（L2448–2460，blockers 始终收集 `hud-btns` / `vitalcard` / `vc-res`）；`I-07` 删除的 `NAV` / `navEl` / `btn-seclude` / `btn-travel` / `openGallery` / `injectGalleryBtn` / `panelCast` / `panelSaves` / `resolveRealmDemon` / `DEMONS` / `CAST_TAG_LINE` / `intro` 块均已归 0，文件 `node --check` 通过（相对基线 323 行变更，净 −307 行）。
- **`src/style.css`**：`I-07` 删除的旧版 `#gal-btn` / `.lx-vertical` / `.lx-cost` / `.lx-card-enter` / `.lx-final-*` / `.lx-chronicle*` 等 130 行已落；`grep 'gal-btn'` 仅剩 `.legal-btn-row` 的无关子串（非 `#gal-btn`）。
- **`src/scenes-mobile-fix.css`**：`I-07` 清理的 `#gal-btn`、`.panel-close` 8 行已落。
- **括号配平**：`scenes.html` 的 `<style>` 块在剥离注释/字符串后 **`{` 2159 / `}` 2159 完全配平**（原始朴素计数因 L3213 注释中的 `}` 差 1，与基线一致，非本次引入）；静态 `id` 96 个、重复 0。
- 结论：两侧整段均保留，无丢段、无半截规则、无冲突标记。

## 2. 全量门禁（合并树 `eb38999`，原始日志 `/workspace/LX-INT17/gates/*.log`）

| # | 门禁 | 退出码 | 结果摘要 |
|---:|---|---:|---|
| 1 | `node --check` 全量 | 0 | `checked=731 fail=0`（`git ls-files '*.js' '*.mjs' '*.cjs'`） |
| 2 | `validate-content` | 0 | `ERROR 0 · WARN 2` / 全绿：内容校验通过（WARN 为既有 EVENTS 标题重复「丹房起火」与 `LEDGER_RETURNS.med` 第一幕仅 1 个第二笔选项） |
| 3 | `test-ledger` | 0 | `222 PASS / 0 FAIL` |
| 4 | `test-first-hour` | 0 | `PASS 88 · FAIL 0 · WARN 1`（既有 Ⅲ-7 陈执事记忆点自然排期 WARN） |
| 5 | `test-endings` | 0 | `99 PASS / 0 FAIL` |
| 6 | `test-save` | 0 | `15 PASS / 0 FAIL` |
| 7 | `test-breaking` | 0 | `108 PASS / 0 FAIL`（40 世：231 次尝试、128 成功 / 103 失败；终境 0/1/6/17/16；终年 197–441） |
| 8 | `test-economy` | 0 | `10 PASS / 0 FAIL` |
| 9 | `test-goals` | 0 | `PASS 41 · FAIL 0`（五幕目标验收通过） |
| 10 | `test-yujian` | 0 | `PASS 39 · FAIL 0`（J-01 云游接入） |
| 11 | `test-heartdemon` | 0 | `75 PASS / 0 FAIL`（40 世：破境前/大限前/离山前各 40/40，作答 79 / 跳过 41） |
| 12 | `test-risk` | 0 | `97 PASS / 0 FAIL`（40 世无死锁/无非法状态，终年 95–138） |
| 13 | `check-chain` | 0 | `OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）` |
| 14 | `sim-pace --runs=40` | 0 | 见 §4，实读中位 31,978 字 / 纯读 71 分钟 / 含决策 87 分钟 |
| 15 | `test-codex`（codex 相关） | 0 | `80 PASS / 0 FAIL` |
| 16 | `audit-gated`（codex 门控卡） | 0 | `16/16 PASS` |
| 17 | `verify-rights-ledger`（codex/权利账） | 0 | exit 0，`gate_lite_mirror_sha_matches_public=true`、`credits_md_exists=true` |
| 18 | `test-actions`（加跑回归） | 0 | `75 PASS / 0 FAIL` |
| 19 | `test-fates`（加跑回归） | 0 | `87 PASS / 0 FAIL` |
| 20 | `test-duel`（加跑回归） | 0 | `115 PASS / 0 FAIL` |
| 21 | `test-alchemy` / `test-shijing`（加跑回归） | 0 | `125 PASS / 0 FAIL` / `125 PASS / 0 FAIL` |

`gates/EXITS.txt` 记录全部退出码 0。关键输出摘录：

```text
node-check-all   checked=731 fail=0
validate-content ERROR 0 · WARN 2 / 全绿：内容校验通过（退出码 0）
test-ledger      ===== 222 PASS / 0 FAIL =====
test-first-hour  PASS 88 · FAIL 0 · WARN 1
test-endings     ===== 99 PASS / 0 FAIL =====
test-save        ===== 15 PASS / 0 FAIL =====
test-breaking    ===== 108 PASS / 0 FAIL =====
test-economy     ===== 10 PASS / 0 FAIL =====
test-goals       PASS 41 · FAIL 0 / 五幕目标验收通过。
test-yujian      J-01 云游接入：PASS 39 · FAIL 0
test-heartdemon  ===== 75 PASS / 0 FAIL =====
test-risk        ===== 97 PASS / 0 FAIL =====
check-chain      OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）
test-codex       ===== 80 PASS / 0 FAIL =====
audit-gated      16/16 PASS
```

## 3. 四步构建 + release:check（全 exit 0）

环境：Node v22.23.4 / npm 10.9.9；仓库 `/workspace/xiuxian-assist`；日志 `/workspace/LX-INT17/build/*.log`。

| 步骤 | 命令 | 退出码 | 结果摘要 |
|---:|---|---:|---|
| 1 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci` | 0 | `added 423 packages in 6s` |
| 2 | `npx vite build` | 0 | `✓ built in 380ms`；15 modules transformed；`assets/index-BDNFBykS.js`（72.62 kB / gzip 28.22 kB）、`assets/index-C8bpnKBU.css`（52.79 kB / gzip 11.30 kB）、`assets/gate-lite-CvrmtZB1.webp`（163.73 kB） |
| 3 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all` | 0 | 子页全部产出；`prune-dist` 清理未引用场景 PNG 15 个 / 21.38 MB |
| 4 | `npm run release:check` | 0 | **33 PASS / 0 FAIL**（`全部通过`） |

`build/EXITS.txt` 记录四步退出码全 0。

## 4. 构建前后指标

### 4.1 dist 体积与文件数（vs LX-INT16）

| 指标 | LX-INT16（基线） | LX-INT17 | 差异 |
|---|---:|---:|---:|
| 文件数 | 151 | **151** | 0 |
| 总大小 | 34,438,536 B / 32.84 MiB | **34,401,703 B / 32.81 MiB** | **−36,833 B（−0.11%）** |

- 体积下降来自 I-07 删除的旧版 CSS/JS 与 `W5-VF3` 的少量 CSS 修正；`index-*.js` 仍 72.62 kB，`index-*.css` 由 55.62 kB 降至 52.79 kB。

### 4.2 `node scripts/perf-k14.mjs --runs 7`（无头 Chrome · 1440×900 · Cache disabled · 每次全新 profile）

原始日志：`/workspace/LX-INT17/perf/perf-k14.log`。

| 目标 | 可交互中位(ms) | FCP(ms) | DCL(ms) | Load(ms) | 请求数 | 传输量(KB) | 失败 |
|---|---:|---:|---:|---:|---:|---:|---:|
| title | 51 | 172 | 48 | 125 | 7 | 1819.5 | 7 |
| scenes | **146** | 116 | 126 | 144 | 8 | 2848.5 | 7 |
| yujian | 1489 | 80 | 12115 | 12115 | 3 | 715.6 | 0 |
| shijing | 1370 | 108 | 5761 | 5761 | 4 | 3797.6 | 0 |

- `/scenes` 首屏可交互中位 **146 ms**（LX-INT16 为 161 ms，量级持平略降；首屏传输 2.78 MiB）。
- title / scenes 的「失败」列为累计 7，即每轮 1 个存量缺失资源 404（与 LX-INT16 相同），非本次合流引入。

### 4.3 40 世 pace（`node scripts/sim-pace.mjs --runs=40`）

原始日志：`/workspace/LX-INT17/gates/sim-pace.log`。

| 指标（40 世，seed base 20261216） | LX-INT16 | LX-INT17 |
|---|---:|---:|
| 每世事件卡中位 | 118 | **118**（p10 109 / p90 125 / min 107 / max 131） |
| 主拍 / 余拍中位 | 60 / 59 | **60 / 59** |
| 40 世共抽卡 / 重复卡 | 4,693 / 6（去重率 99.87%） | **4,693 / 6（99.87%，余拍重复 0）** |
| 跨 40 世不同卡 id | 377 | **377** |
| 空档年 | 0 | **0** |
| 决策：可决策卡 / 多选卡 / 年度行动 / 决策点中位 | 117 / 114 / 59 / 176 | **117 / 114 / 59 / 176** |
| 字数（density 口径）中位 | 29,417 字 | **29,417 字** |
| 纯阅读中位（density 口径） | 65 分钟 | **65 分钟**（p10 57.1 / p90 72.5） |
| 含决策转场中位（density 口径） | 81 分钟 | **81 分钟**（p10 72.2 / p90 88.6） |
| 字数（实读口径）中位 | 31,978 字 | **31,978 字** |
| **纯阅读中位（实读口径）** | **71 分钟** | **71 分钟** |
| **含决策转场中位（实读口径）** | **87 分钟** | **87 分钟** |

- 结论：I-07 减法走查删除的均为 0 引用死入口/死代码/旧样式，**纯阅读分钟数与字数口径完全未被破坏**（与 LX-INT16 逐项一致）。

## 5. 首笔因果账 40/40 在 18 岁（复跑确认）

- 口径沿用 `REPORT_W5-VF2.md` §2 / `REPORT_INT15.md` §3：40 世（seed = `9001 + i*137`，i=0..39），每世新建档、每年 `spend(1)` 后 `drawEvent`（9 场景轮转），每个事件选第 1 个可用选项；分别统计第一张 `LEDGER_OPENERS` 开头卡出现年份（`firstOpen`）与第一笔真正写入 `l.ledger` 的年份（`firstLedger`）。
- 脚本：`/workspace/LX-INT17/verify-ledger-age.mjs`；原始输出：`/workspace/LX-INT17/verify-ledger-age.log`（退出码 0）。

```text
seed base = 9001 + i*137, i=0..39
firstOpen 年龄序列: 18,18,...,18（40 个 18）
firstLedger 年龄序列: 18,18,...,18（40 个 18）
firstOpen: min=18 median=18 p90=18 max=18 ≤18=40/40 range=18–18
firstLedger: min=18 median=18 p90=18 max=18 ≤18=40/40 range=18–18
firstOpen id 分布: {"lg_med_open":40}
firstOpen ≤18 40/40: PASS
firstLedger ≤18 40/40: PASS
```

**结论：首笔因果账 40/40 在 18 岁，PASS；I-07 删减未影响账本开链排期。**

## 6. 重打 `/workspace/lingxu-playable.zip`

- 路径：`/workspace/lingxu-playable.zip`（同份留档 `/workspace/LX-INT17/lingxu-playable.zip`）
- 体积：**20,659,529 B / 19.70 MiB**（LX-INT16 为 20,667,736 B；本轮用 `zip -r -9` 重打）
- **文件数：152 个文件**（151 个 dist 运行文件 + `START.md`；zip 条目 166 含目录）
- **SHA256** = `6f61953e162356be7e64eb8be18361a7922441ffd443b66626ae244cebb44fcf`
- `unzip -t`：`No errors detected in compressed data`；解压后 34,403,818 B；解压后 `dist/` 与主工作区 `dist/` 逐字节一致（`diff -rq` 0 差异）。
- 包内结构：顶层 `lingxu-playable/`，含 `START.md` + `dist/`；不含源码、`.git`、`node_modules`、source map、锁文件、token/keystore。
- `START.md` 按 LX-INT17 / `v0.3.0` 口径更新（静态服务器启动说明 + W5-VF3 / I-07 本版合入清单 + 保留内容说明）。

### 相对上一版（LX-INT16）差异三行

1. 合入 **W5-VF3**（面板隐形「去」键抢命中、768/820 木牌遮挡、第 13 块木牌槽位、`#hud-line` 右溢、事件卡对比度）与 **I-07**（十组减法走查，清理死入口/死代码/重复面板与旧版样式，保留全部玩法系统）。
2. dist 仍为 **151 文件**，总大小 **34,401,703 B**（较 LX-INT16 −36,833 B）；全量门禁 21 项 exit 0，`release:check` **33/33 PASS**；首笔因果账仍 18 岁 40/40，纯阅读 71 分钟不变。
3. 可玩包 **20,659,529 B / 152 文件**，SHA256 `6f61953e162356be7e64eb8be18361a7922441ffd443b66626ae244cebb44fcf`；`START.md` 更新本版合入说明。

## 7. 交付物

交付目录：`/workspace/LX-INT17/`（仓库外）

- `REPORT_INT17.md`（同步于 `docs/handoff/REPORT_INT17.md`）
- `lingxu-playable.zip`、`lingxu-playable.sha256`、`lingxu-playable/START.md`
- `gates/` 全量 `node --check`、21 项门禁日志 + `EXITS.txt`
- `build/` 四步构建日志 + `EXITS.txt`
- `perf/perf-k14.log`
- `verify-ledger-age.mjs`、`verify-ledger-age.log`
- 推送证据：`push.log`、`ls-remote-after.txt`（见 §8）

## 8. 推送状态

**push 成功**。按约定执行 `git push origin refs/heads/lingxu/integration:refs/heads/lingxu/integration`（非 force、不碰 `main`/`assist`；token 仅通过临时 `GIT_ASKPASS` 进程环境提供，未落盘、未进 remote URL / commit message / 报告 / 日志），退出码 0：

```text
To https://github.com/Hangee-AI/xiuxian-assist.git
   d213ef0..41cb00a  lingxu/integration -> lingxu/integration
```

- 推送前远端 tip：`d213ef063e28c068b44acbdf7ef698f918ab21d6`（LX-16）
- 本次推送包含：合流提交 `f8d40a0`（W5-VF3）、`eb38999`（I-07）、报告提交 `41cb00a`
- `git ls-remote origin refs/heads/lingxu/integration` 核对：`41cb00abb11df5a9acd0a1ad78ce8ac0a605751f`（与本地 HEAD 一致）
- 日志：`/workspace/LX-INT17/push.log`、`/workspace/LX-INT17/ls-remote-after.txt`
- 本段为推送后的报告状态回填提交，随分支再次推送（非 force）；最终远端 tip 以 `ls-remote-after.txt` 与本次 `git ls-remote` 输出为准（= 本地 HEAD）。
