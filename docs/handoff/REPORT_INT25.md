# REPORT_INT25 · 灵墟 W7 波次交付并入 `lingxu/integration`

- 日期：2026-12-19（Asia/Shanghai）
- 集成分支：`lingxu/integration`
- 基线：`b00c2f2ad20a457cfb8b04ab4b866f9c2c46b845`（`b00c2f2`，A5 补合后的远端 tip）
- 合入输入：27 条分支（25 条 `deliver/W7-*` + 用户确认替换的 2 条 `assistant/W7-*`）
- 结论摘要：**27 条交付全部按指定顺序合入（22 个实际合并提交 + 5 条已在基线历史中）；冲突逐段保留两侧意图；全量 `node --check` 803/0、指定单测全绿、`test-endings` 107/0；四步构建前 3 步 exit 0，`release:check` 51 PASS / 1 FAIL；`metrics:gate` 如实 17/24 FAIL（7 项 FAIL，未改阈值）；`sim-pace` 中位 103 卡、`sim-endings` 默认 40 世 11/12（缺 out）/ 280 世 10/12（缺 out、demon），E2 的 out 轮廓在 E4/E5/E6 合流后实际被抵消；已重打 `/workspace/lingxu-1.0.0-rc2-playable.zip` 并验证解压 `dist/` 与工作区 `dist/` 逐字节一致。**

---

## 1. 分支 tip 核对与合入

首次 `git ls-remote` 时发现 `deliver/W7-B6`、`deliver/W7-E2` 不存在（仅存在 `assistant/W7-B6`、`assistant/W7-E2`），按“对不上即停”停手报告；用户确认分支名笔误并指定替换后继续，第二次核对全部 tip：

| 分支 | 实测 tip | 合入方式 |
|---|---|---|
| `lingxu/integration`（基线） | `b00c2f2ad20a457cfb8b04ab4b866f9c2c46b845` | 基线 |
| `deliver/W7-D2` | `e4f9dd87e6b63bd435973911b614a834be866a1e` | `d5214f1` |
| `deliver/W7-D7` | `0ba47dc016f2fc5dd8dbec9fcdb93e9478f9e1b3` | `53116f6` |
| `deliver/W7-D1` | `195c7d0fef287dadfe97bc9e61f361d88325601a` | 已在基线历史（无新提交） |
| `deliver/W7-D3` | `b8b0c28d03f79a3f7eed62064caac5fe19471486` | 已在基线历史 |
| `deliver/W7-D4` | `1b39ddd8a85df2502dc792068995f9756e6888bb` | `72399b0`（解冲突） |
| `deliver/W7-D5` | `1f9a2b58b1046eb8a038cd7afef155630e67f4b0` | 已在基线历史 |
| `deliver/W7-D6` | `a208e5767c37732e1cf59c36d1ad7003cc4832cf` | `642e3e2` |
| `deliver/W7-B5` | `66baf56e68eb7f8743e200b5ca146791c9949ef2` | `6255f04`（解冲突） |
| `assistant/W7-B6` | `7fecced97ea38112ef0a3ab81742ea2ef68c8838` | `9e7f56a` |
| `deliver/W7-B7` | `b73dcb2cde40dffdc72dae695e6ab29212b094a8` | `f51ccff`（解冲突） |
| `deliver/W7-B8` | `763adcf0d43a258fcfda859d71fe68e96479372d` | `369dbfd` |
| `deliver/W7-C2` | `9f2538a3b40515b606eb5522137d10e5b3cdbe59` | 已在基线历史 |
| `deliver/W7-C4` | `588430c4d3f4bed29f3ddc10096d4a380ce4863d` | `9ad7477`（解冲突） |
| `deliver/W7-C5` | `b29d3b3face21a49051902b7170934907f2b1665` | `26c5f4a` |
| `assistant/W7-E2` | `047f4a35395c8ac6d4028cb0612b1a0d40fcdccc` | `f4992f8`（解冲突） |
| `deliver/W7-E4` | `a4a7f3c6367255aa78378e11d5f259913178144f` | `930299c` |
| `deliver/W7-E5` | `f1b1dbcbfc344cdbe6addfd330525c2d9a94bba7` | `f02272d`（解冲突） |
| `deliver/W7-E6` | `b0f51d6ccb3b782722031e30003c5fd1d66ca4b3` | `f08ec74` |
| `deliver/W7-E7` | `78d5f7a1a6eac9b045a83e649f5dcf6cf7f02cb3` | `2120967` |
| `deliver/W7-F1` | `80fa0d3f798b58bedd8751a465ae2ed7e1360e29` | `4038887` |
| `deliver/W7-F2` | `b84b42ab0def1058d99ee9a01cbfd0468240953a` | `3f28afb` |
| `deliver/W7-F3` | `8d83b4d5c4c9cadb5ff74b341dfeb1b22f4af3cb` | `fb95ea3` |
| `deliver/W7-F4` | `475f8a6795c95ea4f4e22e9365a37ee0afbdc02b` | 已在基线历史 |
| `deliver/W7-F5` | `d6a8d7ef292b97b7e676364c91840d20e4ec3e8a` | `c2b47b3` |
| `deliver/W7-F7` | `252bae526d4bc6bf4a049f4d7c36d3a27db3842e` | `128474b` |
| `deliver/W7-G2` | `9f526397083969759bb4a0d0b18a8fc06a6a67c4` | `86cf60f` |
| `deliver/W7-G5` | `818b4a30528a572734e9c29ec6fe30530f564725` | `fdcf568` |

合并方式均为 `git merge --no-ff <签署分支>`；5 条已由基线历史包含的分支保持原样（未重放、未 force）。

### 1.1 冲突清单与解法（两侧保留，未用 `-s ours/-s theirs`）

| 合并 | 冲突文件 | 处理 |
|---|---|---|
| W7-D4 | `src/scenes.js`（2 处） | 顶部 D2/D4 标注段都保留；`window.__scene` 合并 HEAD 的 ink/breakCine/tribCine 与 D4 的 annual* 暴露口 |
| W7-B5 | `scenes.html`、`src/main.js`、`src/scenes.js`、`src/yujian/main.js` | 标注段叠加；B4 图标 CSS 与 B5 `#lx-boot` 样式并存；D2/D4/D6/A5 的取证口与 B5 到站过场并存；`openBackhill/openYujian/realm-shijing` 走 B5 `transitionTo`（保留 A5 `inkNavigate` 定义供卡内墨幕与取证）；yujian 初始化保留 B5 异步分段加载页，同时把 D2 `INIT_PREFS.lowQ` 画质/像素比/阴影降级带入 `initYujian()` |
| W7-B7 | `yujian.html`（2 处） | D2 斗法 CSS 与 B7 横屏提示 CSS 并存；`#rotate-hint` 提示块 + B5 真实进度 `#loading` 结构同时保留；B7 竖屏提示脚本与 B5 加载脚本并存 |
| W7-C4 | `scenes.html`、`src/scenes.js` | 标注段叠加；C4 减少动效语义保留（B5 `playSceneTransition` 在 `mode.reduced` 下直接 `onSwap/onDone`；`renderScene` 不再压暗/等待 260ms，天然满足“减少动效不过场”） |
| W7-E2 | `scenes.html`（2 处） | E2 标注段与既有 D4/C4/D5/D6/B5 标注叠加；B5 `#lx-boot` 样式段后接 E2 `.end-chapter` 终章页样式段 |
| W7-E5 | `scripts/validate-content.mjs`（2 处）、`src/life.js`（2 处） | E4 的 `EXT26` 与 E5 的 `EXT27` 同时保留：import、`_LEDGER_EXT_OPENERS/_RETURNS`、`validate-content` 的 `LX26`/`LX27` 与 `ledgerFiles` 全部并集 |

`src/life.js` 逐段复核（E2/E5/E6 五处落点全部保留，无二选一）：

1. E2 顶部标注段 + `ENDING_CHAPTERS` / `endingChapter()`（只读终章页数据；`endingOfBase` / `deathEnding` / `settleDeath` 相对基线 0 改动）。
2. E5 `LEDGER_OPENERS_EXT27 / LEDGER_RETURNS_EXT27` 接线与 `EVENTS_EXT16` 导入/入池（同时保留 E4 `EXT26`）。
3. E5 `ledgerEventFor(state, sceneId, preferPrefix='')` 可选第三参（默认空保持原逻辑）与 `e5ArcCardFor()`。
4. E5 `drawEvent` 0.6 / 0.655 名场面与余拍排期、`drawSideEvent` 的 E5 到期回响/初遇/名场面排期（`sideTurn` 仍递增）。
5. E6 `drawEvent` 0.045 让拍槽从“只发日常”改为 `CATS=['mid','daily','mid','other','mid']` 新卡轮换（含 `SYS_RE`/`isBone`/`cat`），未改骨架优先级、未加存档字段。

---

## 2. 合并后专项复验（E2 / E5 / E6 在 `life.js` 的相互影响）

三项代码/数据均已在合并树中逐段保留（见 §1.1），但**合流后实测出现行为层面的相互抵消，不能报“没有互相抵消”**：

### 2.1 `node scripts/sim-pace.mjs --runs=40`（exit 0）

```text
每世事件卡：中位 103 · p10 99 · p90 109 · min 97 · max 109 · mean 103.3
  其中主拍中位 52 · 余拍中位 51
去重：每世唯一中位 103 · 40 世共抽 4130 张，重复 6 张（重复卡占比 0.15% / 去重率 99.85%）· 余拍重复 0 张
跨 40 世见过的不同卡 id：389 张
空档年合计：0（40 世）
决策：可决策卡中位 102 · 多选卡(≥2 项)中位 101 · 年度行动中位 51 · 决策点合计中位 153
字数（density 口径）：中位 28356
时长（450 字/分）：纯阅读中位 63 分钟（p10 60 / p90 66.1）· 含决策转场中位 77 分钟（p10 73.7 / p90 79.8）
字数（实读口径）：中位 29255 字 → 纯阅读 65 分钟 · 含决策 79 分钟
分类（40 世合计）：ledger=2059 other=714 story=373 way=310 daily=288 mid=248 pick=80 chain=58
```

- 相对基线 INT22 的 117 卡/纯读 59 分，或 E6 单支的 121 卡/纯读 70 分，合流后中位降到 **103 卡**；主要来自 E5 余拍排期（每世约 48 张 E5 弧线占满余拍槽）与 E5 名场面占主拍，叠加 E4/E5 账本链后单步耗年增加。
- E6 的 0.045 轮换仍生效（`mid`/`daily` 出现），但被 E5 余拍挤占，未达到 E6 单支的 121 卡与 E6 报告的覆盖分布。

### 2.2 `node scripts/sim-endings.mjs`（默认 40 世，exit 0）

```text
default 40 世：stele 6 · bound 3 · thunder 10 · return 4 · push 4 · back 2
               well 2 · lamp 2 · demon 1 · heir 3 · nameless 1 · none_none 2
               kinds 11/12（缺 out）
280 世（7 seed × 40）：stele 32 · return 24 · push 23 · back 27 · nameless 14
               thunder 45 · out 0 · bound 27 · well 22 · lamp 24 · demon 0 · heir 21
               kinds 10/12（缺 out、demon）；none_total 21；合并最高 16.1%，单 seed 最高 22.5%
```

- E2 单支的预期是默认 40 世 `out=3`（11/12 缺魔）、280 世 12/12（`out=10`）。
- 合流后 `out` 在 40 世与 280 世均为 **0**，`demon` 在 280 世也为 0；E2 对 `scripts/sim-endings.mjs` 的轮廓口径修改可确认完整存在（与 `assistant/W7-E2` 逐字节无差异），12 结局判定未改。
- 调试 out 轮廓（run 36）可见：E5/E4 的新事件与账本链改变抽卡/账本/旧事补完节奏，out 世在 59 岁时道行仅 128（未达 150 登台线），98 岁登台时 `rate=0.75` 失败且 `realm=0`，无法在寿元内走到化神+道行 900；属于 E2 轮廓口径与 E4/E5/E6 内容/排期在共享模拟里的真实相互抵消（非合并丢失代码）。

---

## 3. 全量门禁（合并树，日志 `/tmp/LX-INT25/gates/`）

| 门禁 | 退出码 | 结果摘要 |
|---|---:|---|
| `node --check`（全部 tracked `*.js/*.mjs/*.cjs`） | 0 | `checked=803 fail=0` |
| `validate-content` | 0 | **ERROR 0 · WARN 2** |
| `test-first-hour` | 0 | **88 PASS / 0 FAIL / 1 WARN**（既有 Ⅲ-7） |
| `test-endings` | 0 | **107 PASS / 0 FAIL**（E2 新增 G 组） |
| `test-fates` | 0 | **87 PASS / 0 FAIL** |
| `test-ledger` | 0 | **222 PASS / 0 FAIL** |
| `test-way-fallback` | 0 | **21 PASS / 0 FAIL** |
| `test-sw-nav` | 0 | **10 PASS / 0 FAIL** |
| `test-probe-html` | 0 | **6 PASS / 0 FAIL** |
| `test-save` | 0 | **15 PASS / 0 FAIL** |
| `test-breaking` | 0 | **108 PASS / 0 FAIL** |
| `test-goals` | 0 | **41 PASS / 0 FAIL** |
| `test-yujian` | 0 | **39 PASS / 0 FAIL** |
| `test-risk` | 0 | **97 PASS / 0 FAIL** |
| `test-duel` | 0 | **199 PASS / 0 FAIL** |
| `test-alchemy` | 0 | **125 PASS / 0 FAIL** |
| `test-actions` | 0 | **75 PASS / 0 FAIL** |
| `test-shijing` | 0 | **125 PASS / 0 FAIL** |
| `test-title-page` | 0 | **31 PASS / 0 FAIL** |
| `test-first-card` | 0 | **10 PASS / 0 FAIL** |
| `test-fate-flip` | 0 | **31 PASS / 0 FAIL** |
| `test-annual-cards` | 0 | **43 PASS / 0 FAIL** |
| `test-entry-guides` | 0 | **30 PASS / 0 FAIL** |
| `test-breaking-cine` | 0 | **135 PASS / 0 FAIL** |
| `test-alchemy-feel` | 0 | **14 PASS / 0 FAIL** |
| `check-chain` | 0 | **OK 剑狱账只多一行、runs 只 +1** |

### 3.1 合流后必要的测试断言适配（3 个测试脚本，不改产品行为/阈值）

- `scripts/test-entry-guides.mjs`：D6 断言原写死 `location.href = './shijing.html?from=scenes'`；B5 已统一改为 `transitionTo('./shijing.html?from=scenes', 'backhill')`。断言改为两种等价实现均接受，仍校验“不新增独立入口页、复用既有入口”。
- `scripts/test-first-card.mjs`、`scripts/test-fate-flip.mjs`：A5 事件卡出现墨幕 `#ink-wash.on` 有 620ms 且 `.on` 期间 `pointer-events:auto`，测试在卡面出现后立刻用鼠标点选项会被墨幕吃掉。增加等待 `#ink-wash` 退出 `.on` 后再点选项，消除竞态。

---

## 4. 四步构建 + `release:check`（日志 `/tmp/LX-INT25/build/`）

| 步骤 | 命令 | 退出码 | 结果 |
|---:|---|---:|---|
| 1 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci` | 0 | `added 423 packages` |
| 2 | `npx vite build` | 0 | `✓ built in 1.77s` |
| 3 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all` | 0 | shijing/petal/petal2d/yujian/viewer 全部产出；`dist` **674 文件 / 61,390,614 B** |
| 4 | `node scripts/release-check.mjs` | **1** | **51 PASS / 1 FAIL**；唯一 FAIL：`12 结局（test-endings + 280 世 7 seed 12/12）· 280 世 11/12 · 缺 out（W7-E2）` |

- `release:check` 第 9 项读取的是 G2 分支留下的 `docs/review/w7/G2/evidence/metrics-gate.json`（280 世 11/12）；按当前合流树重跑 `metrics:gate` 实际是 **10/12（缺 out、demon）**。两者都因 E2 被抵消而未通过；本卡未改断言/阈值、未伪造 evidence。
- 构建生成的根目录副产物（`abyss.js`、`petal2d.js`、`secret-realm.bundle.js`、`shijing.js`、`walk.js`、`yujian.js`）已清理；`dist/` 保留用于打包校验。

---

## 5. `metrics:gate` 如实结果（未改阈值/内容凑数）

`node scripts/metrics-content.mjs --gate`：**exit 1，硬门槛 FAIL 17/24，7 项 FAIL**（生成的 `docs/handoff/metrics-0.4.0.{json,md}` 已还原，未提交）：

```text
基线：lingxu/integration @ fdcf568 · package 0.4.0
内容量：事件 755 · 心事 265 · 人物 44（栏 27/NPCS 11）· 开篇 68 · 回响链 72 · 主线 4 章 54 节点
        图鉴 10 类 244/去重 190 · data 中文 385508（97 文件）
节奏 40 世：中位 103 卡 · 纯读 63 分 · 含决策 77 分（实读 65/79）· 重复 0.15% · 空档年 0
可达性 300 世：事件 285/755（37.7%）· 开篇 68/68（100%）· 心事叫住 115/265
出现率 R-18-01：常规层 39/704（5.5%）· 稀有层 40 世 92% / 300 世 100% / 300 世均值 5.9%
结局 R-18-02：默认 40 世 11/12（缺 out）· 280 世 10/12（缺 out、demon，单 seed 最高 22.5%）

FAIL（7）：
  1) content.events：755（目标 ==687）
  2) content.ledger_openers：68（目标 ==42）
  3) content.echo_chains：72（目标 ==46）
  4) content.data_cjk_chars：385508（目标 ==322508）
  5) r1801.rare.coverage_40_pct：92（目标 ==100）
  6) r1801.rare.mean_300_pct：5.9（目标 >=30）
  7) r1802.multi_seed_280.kinds：10（目标 ==12；缺 out、demon）
披露未达（7）：r1806 中位卡 103（目标 118）· 纯读 63（65）· 含决策 77（81）· 实读 65（71）· 实读含决策 79（87）· 重复 0.15%（0.13%）· 300 世事件覆盖 37.7%（100%）
```

口径归因（只报告，不改阈值）：

- **口径未统一（4 项内容量）**：`content.events 755`、`content.ledger_openers 68`、`content.echo_chains 72`、`content.data_cjk_chars 385508`。旧阈值仍按 R-18-06/R-18-08 的 687 / 42 / 46 / 322,508；W7-E1 后事件 717、字数 346,716；再合入 E4/E5/E7 等交付后本次实测 755 / 68 / 72 / 385,508，需要 lead 统一发新口径。
- **真实行为/覆盖未达（3 项）**：`r1801.rare.coverage_40_pct 92`、`r1801.rare.mean_300_pct 5.9`（E6 单支报告 30.8%，合流后因 E4/E5 扩池与余拍挤占下降）；`r1802.multi_seed_280.kinds 10`（E2 的 out 修复被 E4/E5/E6 抵消，另缺 demon）。
- 其余披露未达项（7 项）见上，均未改动 `scripts/metrics-content.mjs` 阈值。

---

## 6. W7-B8 已知未修 P0 清单（本卡按要求不顺手改）

`docs/review/w7/B8/consistency-audit.json` 共 58 条（P0 9 / P1 25 / P2 24）；**P0 9 条全部为标题页仍用旧 H-03 主视觉**（9 个响应式文件）：

1. `public/assets/scenes/resp/keyart-v3-a-960.webp`
2. `public/assets/scenes/resp/keyart-v3-a-1600.webp`
3. `public/assets/scenes/resp/keyart-v3-a-1600.jpg`
4. `public/assets/scenes/keyart-v3-a.jpg`
5. `public/assets/scenes/resp/keyart-v3-c-960.webp`
6. `public/assets/scenes/resp/keyart-v3-c-960.jpg`
7. `public/assets/scenes/keyart-v3-c.jpg`
8. `public/assets/scenes/resp/forest-v3-1440.jpg`
9. `public/assets/scenes/forest-v3.jpg`

- 处置口径：B8 不改 A3/index，登记待 lead/A3 接 B1 主视觉；本卡未改这 9 个文件。

---

## 7. 可玩包 `lingxu-1.0.0-rc2-playable.zip`

- 路径：`/workspace/lingxu-1.0.0-rc2-playable.zip`（旧包未在本工作区，未删除/未覆盖任何旧包）
- 字节数：**45,491,300 B**
- 文件数：**675 个文件**（674 个 `dist/` 运行文件 + `START.md`；`unzip -Z1` 条目 702 含目录）
- SHA256：`6f6050dbef0cf830693edd1c50bb85bf15a3af350f4b498bf83f2a8eb502126c`
- 结构：顶层 `lingxu-1.0.0-rc2-playable/`，含 `START.md` + `dist/`；不含源码、`.git`、`node_modules`。
- 校验：
  - `unzip -t` → `No errors detected in compressed data`
  - 解压后 `diff -rq /workspace/xiuxian-assist/dist <解压>/dist` → **0 差异**（逐字节一致）
  - `dist/assets/endings` 8 个；11 个禁止音频命中 0；`assets/voice/sfx/chest_open.mp3` 存在（`intro-amb.mp3` 当前 dist 未包含，非本卡变更）。

---

## 8. 推送与仓库状态

- 本地集成分支 `lingxu/integration`：基线 `b00c2f2`，合入 22 个 `--no-ff` 合并提交 + 3 个合流测试断言适配 + 本报告。
- 未 push `main`、未 force、未改版本号（`package.json` 仍 `0.4.0`）；token 只经临时 `GIT_ASKPASS`（Username→`x-access-token`，Password→token；先清 `credential.helper`），脚本已删除，未落盘/未写入 remote URL。
- 推送回执：
  - `git -c credential.helper= push origin refs/heads/lingxu/integration:refs/heads/lingxu/integration` → **`PUSH_RC=0`**，`b00c2f2..f62fcaf lingxu/integration -> lingxu/integration`（非 force）。
  - 推送后 `ls-remote` 实测：`lingxu/integration = f62fcafba6606db4e1d1b5df04150d030afb7f5c`；`main = 60b7e3abd7e160971e56ede01dc412d49b8c5a16`（未动）。
  - `.git/config` 无 `credential.helper` 残留；临时 askpass 已删除。
  - 本段回填的 docs 提交紧随 `f62fcaf` 快进推送，最终 tip 以远端 `ls-remote` 为准。

---

## 9. 待 lead 定

1. E2 out 轮廓在本合流树实测被 E4/E5/E6 抵消：默认 40 世 11/12、280 世 10/12（缺 out、demon）；需决定是否接受“合流前修补”还是回退/调整 E5 余拍排期或 E2 轮廓。
2. `metrics:gate` 口径：事件 687/717/741/755、字数 322,508/346,716/385,508、账本开头 42/68、回响链 46/72 等新口径待 lead 统一发布；未改阈值。
3. `release:check` 的 12 结局断言读取 G2 历史 evidence（11/12），与当前 metrics 实测（10/12）不一致；是否刷新 G2 evidence 或把断言改读当前 `docs/handoff/metrics-0.4.0.json` 待 lead 决定。
4. B8 P0 9 条标题页旧主视觉仍在，待 A3/lead 接 B1 主视觉后重拍。
