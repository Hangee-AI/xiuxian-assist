# 结论：部分 PASS（20 条中 17 条干净合入；D6 / B2 / C1 因语义口径冲突中止合并，原文保留待 lead 裁决；合并树 metrics gate 24/24 PASS）

## 0. 演练范围与基线

- 仓库：https://github.com/Hangee-AI/xiuxian-assist.git
- 基线：`origin/main` = `59085412ee594f1f2d7f6980fa23aa772ee6d027`（`5908541`）
- 集成分支：`deliver/W8-INT`（从 `origin/main` 拉出；未推 `main`、未推 `lingxu/integration`、未 force push）
- 方法：按指定顺序逐条 `git merge --no-ff --no-commit origin/deliver/W8-<ID>`；干净则提交；冲突则记录冲突文件与冲突段后 `git merge --abort`，不修改任何卡的业务内容，不改版本号，不触碰批 2 分支。
- 小冲突处理：本次 3 条冲突全部为语义冲突（口径/版本号/文档结构），未做任何手工改写；B2 的 `hero-meta` 单条 `<li>` 虽是相邻插入，但同文件另有语义冲突，整条分支一并保留原文交 lead。

## 1. 合并顺序表（按演练顺序）

| # | 分支 | 分支 tip SHA | 结果 | 合并 commit / 说明 |
|---:|---|---|---|---|
| 1 | `deliver/W8-A4` | `ed30eee6e06fda072e7915e86e2c9768f65f6eb9` | 干净合入 | `5e5b9be3d746a9125a1624bad08cd65b335de862` |
| 2 | `deliver/W8-D6` | `2b67c94f4e424391e53e250e66424c1be58185a5` | 冲突，已 abort | 未合入；`docs/store/landing.html`（4 处） |
| 3 | `deliver/W8-B2` | `d8c568967d5a6d78787ea309fc198596f89eb532` | 冲突，已 abort | 未合入；`docs/store/landing.html`（4 个 hunk / 5 个冲突块） |
| 4 | `deliver/W8-B1` | `7c4ab8c5d88ff2440dc5b62bcc022b7d18b22aef` | 干净合入 | `b62e05233fdeb1b22e313ed1989ef77c5f74a118` |
| 5 | `deliver/W8-B3` | `8cea615caea9ea754af3887e0b60b66220abde93` | 干净合入 | `023931ba7c94f8e6858b37c856982ff7d4a9d1e8` |
| 6 | `deliver/W8-B4` | `72a118b210833b98797712a651a7a76b78b49c28` | 干净合入 | `27fd3591c008d574a87b99aabbcbaedb0fc9926d` |
| 7 | `deliver/W8-B6` | `bc619e11a242565741d24807a901851c0845e900` | 干净合入 | `f70a57c23f8faa6c62b1ce7a00e3caf00cad5c4c` |
| 8 | `deliver/W8-C1` | `1d2555722e631931632c06d270a82210d3c6ed9d` | 冲突，已 abort | 未合入；`docs/packaging/P-21-playtest-kit.md`（2 处） |
| 9 | `deliver/W8-C2` | `12eaef25b32dc6667a4f5acad8ad3f4d795cd48e` | 干净合入 | `0ade992cc6fa404f7d7721da84aa87cbd41c5658` |
| 10 | `deliver/W8-C3` | `211e2abe6af6fc910c1ed43c7d8cc5c1d684d0bc` | 干净合入 | `acdbaa9f4ed8705cfdb14313e1b455cf336ffcb0` |
| 11 | `deliver/W8-C4` | `c53d5101003a2bbe348c122cafee5876aac7cd32` | 干净合入 | `d51b44877367298f23da2c7f13101f4947ea00a5` |
| 12 | `deliver/W8-D1` | `79da5152d73fd8a8cbe16df100d02b1fdd9b759e` | 干净合入 | `3f4cc5852aabc700408974f3c4862342f8e42c68` |
| 13 | `deliver/W8-D2` | `79b7e83e8ed2e8c549009bae2e03e0d1eff81d82` | 干净合入 | `9eed0853a4ade6af0a24f9c1cc441db081bf7f7b` |
| 14 | `deliver/W8-D3` | `ced42af7b2d72cc96e0f2869004ef38503427e6b` | 干净合入 | `5f59057f0bbec51b299921d404d0607a6b3cdddf` |
| 15 | `deliver/W8-D4` | `eadee0f432c9ddb075386a3689d5091ac15cfd46` | 干净合入 | `b1319e82f27b47144326d8f033d7d1b36e19a410` |
| 16 | `deliver/W8-D5` | `8d57b2867a4a7effb93e90d1b0eb7739633d5c56` | 干净合入 | `b4886313f12b340f246d58db6c651dda7463fa54` |
| 17 | `deliver/W8-A7` | `0c77a1a8ca603229cea30583135a4ca7309f0838` | 干净合入 | `321279ae7f3cf028a4db733c4af10458a9b51fa9` |
| 18 | `deliver/W8-E1` | `c48a49eb7dd4fe1bc385559640526dc1c126c868` | 干净合入 | `ae5def8cecec9e68c5b055c1dee9ee5237c290b8` |
| 19 | `deliver/W8-E2` | `612c9dae1608d549fa9dfc5a91af04dbebf58db4` | 干净合入 | `d1a5d004f1bcc90c32b47a8539b4bf894777ba55` |
| 20 | `deliver/W8-E4` | `d506000ded44a5279518f71a35677454b7f1743b` | 干净合入 | `4bb6f25c8aa49a0cc382b02ab40b2057674b664d` |

合计：干净合入 **17** 条；冲突中止 **3** 条（`D6`、`B2`、`C1`）。3 条冲突均不是纯格式/相邻插入型，未做任何手工解决。

## 2. 冲突清单

### 2.1 `deliver/W8-D6` ↔ 当前合流树（与 `W8-A4` 冲突）

冲突文件：`docs/store/landing.html`

| 冲突块 | 行段（HEAD 侧） | 双方内容要点 |
|---|---|---|
| 1 | L7（meta description） | HEAD(A4)：`可在线试玩 1.0-rc` + `385,679 中文字（约 38.6 万）`；D6：`可在线试玩 1.0.0-rc.2` 且无“约 38.6 万”括注 |
| 2 | L499–L514（内容体量区块） | HEAD：`内容体量（R-19-01 FINAL 口径）`、来源基线 `lingxu/integration@d769fbb`、截图 `W7-F2 线上实拍`、`事件卡`、`账本开头 68 张 + 回响链 72 条`；D6：`R-19-01 口径`、基线 `e2de4f80`、`事件卡（含 W7 新增事件）`、`开篇 68 张（覆盖 97.1%）+ 回响链 72 条`，缩进为 10 空格 |
| 3 | L679–L682（FAQ 单世时长） | HEAD：`单世约 1.5–1.7 小时…（40 世中位：纯读 77 分 / 实读 80 分，含决策 95 分 / 实读 98 分）`；D6：先列 `纯读 77 分钟（实读 80 分钟）…对外写「…」` |
| 4 | L686–L690（FAQ 结局覆盖） | HEAD：`覆盖事实（R-19-01 FINAL）：280 世…；默认 seed 40 世为 10/12（不保底）…`；D6：`当前覆盖事实（R-19-01）：280 世 12/12；…`（省略默认 seed 10/12 说明） |

未合入的连带文件：`docs/packaging/FAQ.md`、`docs/handoff/REPORT_W8-D6.md`。

### 2.2 `deliver/W8-B2` ↔ 当前合流树（与 `W8-A4` 冲突；其基线为 D6，merge-base = `2b67c94`）

冲突文件：`docs/store/landing.html`

| 冲突块 | 行段（HEAD 侧） | 双方内容要点 |
|---|---|---|
| 1 | L7（meta description） | HEAD：`1.0-rc`；B2：`1.0.0-rc.2` |
| 2 | L443–L449（hero-meta） | HEAD 无该行；B2 新增相邻行 `<li>单世 129 卡 · 纯读 75–80 分 · 含决策 95–98 分</li>`（纯相邻插入，但同文件被语义冲突阻断） |
| 3 | L499–L535（内容体量区块 + 预告片位） | HEAD：`R-19-01 FINAL` 口径与 8 张统计卡；B2：旧 `R-19-01 口径`、截图来源 `W7-SS 实机重拍（1.0.0-rc.1）`，统计卡扩充到 12 张（新增 `129`、`0.04%`、`22.5%`、`100%`），并新增整段「预告片位 · 主预告片待回填」区块 |
| 4 | L679–L691（FAQ 单世时长 + 结局覆盖） | HEAD：FINAL 口径与默认 seed 10/12 明细；B2：增补 `重复率 0.04%、空档年 0`，结局段改为精简版 `280 世 12/12` |

未合入的连带文件：`docs/store/capsule/*`、`docs/store/img/w7ss-*`（含删除 `w7f2-*`）、`docs/store/media/landing-loop-1080p.mp4`、`docs/store/privacy.html`、`docs/store/terms.html`、`docs/store/evidence/landing-1440.png`、`landing-390.png`、`validation.json`、`docs/handoff/REPORT_W8-B2.md`、`docs/handoff/REPORT_W8-D6.md`、`docs/packaging/FAQ.md`。

### 2.3 `deliver/W8-C1` ↔ 当前合流树（与 `W8-A4` 冲突）

冲突文件：`docs/packaging/P-21-playtest-kit.md`

| 冲突块 | 行段（HEAD 侧） | 双方内容要点 |
|---|---|---|
| 1 | L39–L48（§1 口径与合规） | HEAD(A4)：保留旧版 §1 结构，仅把 §1.1 数字口径改为 `R-19-01 FINAL`（755 / 385,679 / 68 / 72 / 129 卡 / 280 世 12/12），其后仍有 §1.2 AI 披露、§1.3 授权状态（88 条 BLOCKED）、§1.4 真人试玩 0/5；C1：整篇重写为 `1.0.0 五人试玩执行包`，§1 变为「试玩版本：1.0.0 试玩包 / 链接两方案」+ §1.1 两方案对照（1.0.0 包/链接一律写「待 lead 出 1.0.0 包后替换」）+ §1.2 测前核对 + §1.3 离线包启动 |
| 2 | L140–L153（§6 可执行发布步骤） | HEAD(A4)：`lingxu-1.0-rc-playable.zip`、`15 分钟场`、入口 `assets/index-zR0I_6LY.js`、W7-F5 manifest 等旧执行步骤；C1：新 §8「可执行步骤」按 1.0.0 链接/包、开场 5′/静默 30–40′/后访 10′、`P01–P05` 归档、W8-C4 预案分诊 |

注：`P-21-playtest-kit.md` 在 C1 中是整篇重写，git 自动合并区还吞掉了 HEAD 侧部分 §1.2–§1.4 段落；若 lead 决定采用 C1 版本，需人工确认 AI 披露/授权/0/5 红线在新文中是否仍有保留。

未合入的连带文件：`docs/packaging/playtest-kit-1.0/` 全部 7 个文件（含 `summary-template.csv`）与 `docs/handoff/REPORT_W8-C1.md`。

## 3. 合并树验证

基准确认：合并树 HEAD 为 `4bb6f25c8aa49a0cc382b02ab40b2057674b664d`（17 条 merge 后；随后仅追加 gate 产物与报告 commit）。

### 3.1 `node scripts/metrics-content.mjs --gate`

- 退出码：`0`
- 结果：**硬门槛 PASS（24/24）**
- 关键输出：
  - 基线：`deliver/W8-INT @ 4bb6f25c8aa49a0cc382b02ab40b2057674b664d · package 1.0.0-rc.2`
  - 内容量：事件 755 · 心事 265 · 人物 44（栏 27/NPCS 11）· 开篇 68 · 回响链 72 · 主线 4 章 54 节点 · 图鉴 10 类 244/去重 190 · data 中文 385679
  - 节奏 40 世：中位 129 卡 · 纯读 77 分 · 含决策 95 分（实读 80/98）· 重复 0.04% · 空档年 0
  - 可达性 300 世：事件 243/755（32.2%，目标 100% 未达/披露）· 开篇 66/68（97.1%）· 心事叫住 222/265（未叫住 43，披露）
  - 出现率 R-18-01：常规层 28/704（4%，披露）· 稀有层 40 世覆盖 100% / 300 世覆盖 100% / 300 世均值 42.1%
  - 结局 R-18-02：默认 40 世 10/12（披露）· 280 世 12/12（单 seed 最高单类 22.5%）
  - 硬门槛：PASS（24/24）；仅 1 项披露未达 `reach.events_coverage_pct=32.2`（目标 ==100，不计退出码）
- 产物：`docs/handoff/metrics-1.0.0-rc.2.json`、`docs/handoff/metrics-1.0.0-rc.2.md`（已随本分支提交，commit `0ee9c6b`）

### 3.2 `node --check` 关键入口与变更脚本

全部通过（`OK`）：

- 关键入口：`src/main.js`、`desktop/main.cjs`、`vite.config.js`、`scripts/metrics-content.mjs`、`scripts/release-check.mjs`、`scripts/regress.mjs`、`scripts/serve.mjs`、`scripts/build-yujian.mjs`、`scripts/build-split.mjs`、`scripts/slim-dist.mjs`
- 本次合流改动的 JS：`docs/packaging/store-assets/tools/check-store-assets.mjs`、`scripts/audit-localize.mjs`、`scripts/metrics-content.mjs`、`scripts/summarize-playtest.mjs`、`scripts/verify-ai-art-ledger.mjs`

### 3.3 `release:check` / `build:all`

- `node scripts/release-check.mjs`：**FAIL / BLOCKED**（退出码 1）
  - `PASS yujian.html 存在`
  - `FAIL yujian.js 存在 · 先跑 node scripts/build-yujian.mjs`
  - `FAIL dist 首页缺失 · 先跑构建（vite build），本检查只读 dist`
- `npm run build:all`：**BLOCKED**（退出码 127）
  - 卡在 `vite build`：`sh: 1: vite: not found`
  - 原因：本沙箱克隆后未安装依赖（`node_modules absent`），且仓库不含 `dist/` 构建产物；未伪造任何构建或检查结果。
- 结论：gate 与语法检查均通过；发布构建类检查需在安装依赖并完成构建的环境执行（本分支未改动构建配置/版本号）。

## 4. 给 lead 的建议合并顺序与需人工裁决点

### 4.1 建议合并顺序

1. **已安全合入的 16 条（除 A4 外）**可保持本演练顺序直接进入 integration：`A4 → B1 → B3 → B4 → B6 → C2 → C3 → C4 → D1 → D2 → D3 → D4 → D5 → A7 → E1 → E2 → E4`（A4 已含 FINAL 口径门禁与对外数字同步，建议始终排在最前作为口径基准）。
2. **`deliver/W8-D6`**：以 `W8-A4` 的 `R-19-01 FINAL` 为基准，人工裁决下述 4 处措辞后重放；其 `docs/packaging/FAQ.md` 可随之落地。
3. **`deliver/W8-B2`**：必须在 D6 之后（其基线即 D6），在 D6 的 `landing.html` 之上并入 B2 的商店页 1.0 资产与结构（W7-SS 图、Steam 胶囊、预告片位、privacy/terms），避免重复冲突。
4. **`deliver/W8-C1`**：单独重放；以 C1 的 1.0.0 试玩包结构为骨架，同时确保 A4 的 R-19-01 FINAL 口径与 AI 披露/授权/0/5 红线不丢失；`playtest-kit-1.0/` 目录需完整落地。

### 4.2 需 lead 人工裁决的点

1. **版本号对外写法**：`landing.html` meta / 页面文案用 `1.0-rc`（A4 现状）还是 `1.0.0-rc.2`（D6/B2）；注意本分支未改 `package.json` 版本号（仍 `1.0.0-rc.2`）。
2. **口径标签与数字来源**：是否保留 `R-19-01 FINAL` 字样；来源基线写 `lingxu/integration@d769fbb`（A4）还是 `e2de4f80`（D6）；截图来源写 `W7-F2 线上实拍`（A4）还是 `W7-SS 实机重拍 1.0.0-rc.1`（B2）。
3. **内容体量区块统计卡**：`事件卡` vs `事件卡（含 W7 新增事件）`；`账本开头 68 张 + 回响链 72 条` vs `开篇 68 张（覆盖 97.1%）+ 回响链 72 条`；是否采纳 B2 新增的 `129 / 0.04% / 22.5% / 100%` 四张统计卡。
4. **预告片位区块**：是否并入 B2 新增的「主预告片 · 待回填」占位区块及其 `W8-B1` 说明。
5. **FAQ 单世时长/结局措辞**：D6/B2 的详细句 vs A4 的 FINAL 句；是否保留「默认 seed 40 世为 10/12（不保底）」这一披露。
6. **P-21 试玩包版本**：保留 A4 对旧 `P-21-playtest-kit.md` 的 FINAL 口径同步，还是整体切换为 C1 的 `1.0.0 试玩包/链接两方案` 新文档；切换时需确认 AI 披露、授权状态（88 条 BLOCKED）、真人试玩 0/5 红线在新结构中有等价保留。
7. **未合入分支的连带交付**：在 D6/B2/C1 裁决重放前，`FAQ.md`、商店页 1.0 资产（capsule/W7-SS/视频/privacy/terms/validation）与 `playtest-kit-1.0/` 均不在当前合流树中，请勿误认为已交付。

## 5. 推送回执

- 推送目标：`origin deliver/W8-INT`（新分支，非 force push）
- 已推送报告提交：`600e96848a13483da6bd07c52e5f145094e83e14`；`git ls-remote origin refs/heads/deliver/W8-INT` 返回同一 SHA（回执回填后的跟进提交将在此基础上 fast-forward）
- 未推送 `main`、未推送 `lingxu/integration`、未 force push。
- 推送前已 `git config --unset-all credential.helper`；使用临时 `GIT_ASKPASS`（Username=`x-access-token`，Password=一次性 PAT）并已删除脚本。
- token 未写入 remote URL / commit message / 报告 / 日志。
