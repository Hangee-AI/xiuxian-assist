# REPORT_INT20 · 灵墟集成分支 LX-INT20（W6 尾批合流 + 1.0-rc 候选包）

> **碰热文件：是**（`src/scenes.js` / `scenes.html` 由 W6-09F 改过；`src/bgm.js` / `src/pano.js` / `src/shijing/audio.js` / `src/yujian/fx.js` 由 W6-07 改过；`docs/packaging/P-06-audio-voice.md` / `P-28-audio-plan.md` 手工解冲突）。合并后回归通过，未改版本号（仍为 `0.4.0`），未推 `main`，未 force。

- 日期：2026-12-18
- 集成分支：`lingxu/integration`
- 基线（起点）：`33ea0328708e85eac1ad6cd78986dcc4a26c79cb`（`33ea032`，LX-INT19 远端 tip）
- 合入输入：3 条 W6 尾批分支（按任务顺序，全部 `--no-ff` 非 force）
- 结论摘要：**3 次合入完成，2 处文档文本冲突手工解并两侧保留，其余自动合并**；`scenes.html` 的 W6-08F 6 行抽屉样式经核对仅保留 1 份；全量 `node --check` **751 文件 / 0 失败**；指定门禁除 `metrics:gate` 外全 exit 0（`validate-content` ERROR 0 / WARN 2、`test-first-hour` **88/0/1**、`test-endings` **99/0**、`test-way-fallback` **21/0**、`test-sw-nav` **10/0**、`test-probe-html` **6/0**、`test-save` **15/0**、`test-breaking` **108/0**、`test-goals` **41/0**、`test-yujian` **39/0**、`test-risk` **97/0**、`check-chain` OK）；**`metrics:gate` 实测 22/25 FAIL**（沿用 INT19 已知口径：322,508 字 / 纯读 59 分 / 280 世 11/12，未改阈值凑数，待 lead 定）；四步构建全 exit 0、`release:check` **33/33 PASS**；dist **151 文件 / 34,409,683 B**；已重打 `/workspace/lingxu-1.0.0-rc-playable.zip`（**20,664,945 B**，**152 个文件**，sha256 `10f4e675e616136dc1e6dab5229f40f92755e5018da884b24ff84c4af1959422`）。

---

## 1. 分支实际 tip 与合流提交

合并前用临时 `GIT_ASKPASS`（Username→`x-access-token`，Password→PAT，仅进程环境变量；已清本地 `credential.helper`，未写入 remote URL / 日志 / 报告）执行 `git ls-remote` 核对，**3 条分支实际 tip 与任务记录逐一相符，无偏差**；基线 `lingxu/integration` 实际 tip 为 `33ea0328708e85eac1ad6cd78986dcc4a26c79cb`（`33ea032`）。

| 顺序 | 分支 | 记录 tip | `git ls-remote` 实际 tip | 相符 | 合流提交 | Git 文本冲突 |
|---:|---|---|---|---|---|---|
| 1 | `deliver/W6-07` | `c47328d` | `c47328d7f146ee82b00ec28b722af688136cca16` | 是 | `60458a9` | 2（`P-06` / `P-28`） |
| 2 | `deliver/W6-09F` | `c7f04b1` | `c7f04b14efc661eb124c54fd9da12e54c67dfc14` | 是 | `752845e` | 0（自动合并） |
| 3 | `deliver/W6-13` | `3ffbb90` | `3ffbb90c4ad36cfc3b9bf7db77c92b5cb2e6f32b` | 是 | `8ebfbf4` | 0（自动合并） |

### 1.1 冲突与口径处理

- **W6-07 · `docs/packaging/P-06-audio-voice.md`**：冲突为 W6-15 与 W6-07 两条复核抬头。手工保留两侧：
  - 保留 W6-15 的合规复核（发布树 8 首遗留 BGM + `tiyuan-01` + `intro-a-full/b-full`、`intro-amb.mp3` 合成、P0 处置）；
  - 追加 W6-07 实测复核（`L-03-sfx-list.md` 清单、`setMode` 0 调用点、旁白只回退字幕），并写明与 W6-15 一致。
- **W6-07 · `docs/packaging/P-28-audio-plan.md`**：冲突仅版本行；手工改为 `v0.4.0` + 「W6-15 复核 + W6-07 实测更新（见下文与 §8）」；正文自动合并后同时保留：
  - W6-15 复核抬头与 §0 当前音频现状（仓库 0 / 发布树线上 8 首 P0）；
  - W6-07 新增 §8（8.1 事实核对、8.2 两套方案、8.3 混音口径、8.4 与 L-03 对齐）与 §9 残留/待 lead 定；
  - 已核对 W6-15 与 W6-07 数字一致（8 首 BGM 11,663,817 B = 11.12 MiB；发布树/线上 13 个 mp3 / 15,249,207 B），无「已授权」等冲突表述。
- **W6-09F · `scenes.html`**：分支内已含 W6-08F 的 6 行抽屉样式，与集成侧 INT19 已合内容重复；Git 自动合并后净增 20 行（W6-09F 新增 `body.q-low` 低画质规则等），复核：
  - `body:has(#hud-more:not([hidden])) #hour-guide {` 命中 **1 次**（仅一份）；
  - `body.q-low *,` 低画质块命中 **1 次**；
  - `src/scenes.js` 的 `danLevel` / `lieOdds`、推门先 `start` 后 `spend`、`forestStart` 先掷 `lie`、`railRight` 热点避让均在。
- **W6-13**：仅新增 `docs/packaging/w6-13/` 素材与 `docs/handoff/REPORT_W6-13.md`、`docs/review/w6/W6-13/`，自动合并 0 冲突，不改运行源码。
- **冲突标记扫描**：合并树对源码/文档/JSON/HTML 扫描 `<<<<<<< / ======= / >>>>>>>`，命中 **0**。

---

## 2. 门禁结果（合并树，原始日志 `/tmp/LX-INT20/gates/`）

| # | 门禁 | 退出码 | 结果摘要 |
|---:|---|---:|---|
| 1 | `node --check` 全量（`git ls-files '*.js' '*.mjs' '*.cjs'`） | 0 | `checked=751 ok=751 fail=0` |
| 2 | `validate-content` | 0 | `ERROR 0 · WARN 2`（既有 WARN：EVENTS 标题重复「丹房起火」；`LEDGER_RETURNS.med` 第一幕仅 1 个第二笔选项） |
| 3 | `test-first-hour` | 0 | `PASS 88 · FAIL 0 · WARN 1`（既有 WARN Ⅲ-7） |
| 4 | `test-endings` | 0 | `99 PASS / 0 FAIL` |
| 5 | `test-way-fallback` | 0 | `PASS 21 · FAIL 0` |
| 6 | `test-sw-nav` | 0 | `10 PASS / 0 FAIL`（构建 dist 后运行；308 重定向 23 次 · 视口 1440×900） |
| 7 | `test-probe-html` | 0 | `6 PASS / 0 FAIL` |
| 8 | `test-save` | 0 | `15 PASS / 0 FAIL` |
| 9 | `test-breaking` | 0 | `108 PASS / 0 FAIL`（40 世：尝试 231 / 成功 128 / 失败 103；终境 0/1/6/17/16；终年 197–441） |
| 10 | `test-goals` | 0 | `PASS 41 · FAIL 0`（五幕目标验收通过） |
| 11 | `test-yujian` | 0 | `J-01 云游接入：PASS 39 · FAIL 0` |
| 12 | `test-risk` | 0 | `97 PASS / 0 FAIL`（40 世无死锁 / 无非法状态，终年 95–138） |
| 13 | `check-chain` | 0 | `OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）` |
| 14 | `npm run metrics:gate` | **1** | **FAIL（22/25）**：见 §2.1 |

关键输出摘录：

```text
node-check       checked=751 ok=751 fail=0
validate-content 汇总：ERROR 0 · WARN 2 / 全绿：内容校验通过（退出码 0）
test-first-hour  PASS 88 · FAIL 0 · WARN 1
test-endings     ===== 99 PASS / 0 FAIL =====
test-way-fallback PASS 21 · FAIL 0
test-sw-nav      SW 导航回归：10 PASS / 0 FAIL（308 重定向 23 次 · 视口 1440x900）
test-probe-html  6 PASS / 0 FAIL
test-save        ===== 15 PASS / 0 FAIL =====
test-breaking    ===== 108 PASS / 0 FAIL =====
test-goals       PASS 41 · FAIL 0 / 五幕目标验收通过。
test-yujian      J-01 云游接入：PASS 39 · FAIL 0
test-risk        ===== 97 PASS / 0 FAIL =====
check-chain      OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）
```

### 2.1 `metrics:gate` 实测 22/25（FAIL，如实列，待 lead 定）

原始摘要：

```text
基线：lingxu/integration @ 8ebfbf438c480e9525d561fa27a074b18543ab39 · package 0.4.0
内容量：事件 687 · 心事 265 · 人物 44（栏 27/NPCS 11）· 开篇 42 · 回响链 46 · 主线 4 章 54 节点 · 图鉴 10 类 244/去重 190 · data 中文 322508
节奏 40 世：中位 117 卡 · 纯读 59 分 · 含决策 74 分（实读 64/79）· 重复 0.26% · 空档年 0
结局 R-18-02：默认 40 世 11/12（披露）· 280 世 11/12（单 seed 最高单类 30%）
硬门槛：FAIL（22/25）
  FAIL content.data_cjk_chars：322508（目标 ==324488）
  FAIL pace.pure_minutes：59（目标 range60–90）
  FAIL r1802.multi_seed_280.kinds：11（目标 ==12）
```

与 LX-INT19 完全一致：根因是 W6-04 文本终审删减后 `data_*.js` 中文 322,508（较 R-18-06 目标 324,488 少 1,980）、40 世纯读 59 分（目标 60–90）、280 世缺 `out` 结局（11/12）。**未修改 `scripts/metrics-content.mjs` 阈值，也未回改内容凑数**。运行 `metrics:gate` 时脚本会改写 `docs/handoff/metrics-0.4.0.{json,md}`，本次已还原这两份生成文件，未提交。待 lead 定口径更新 / 内容补写 / 门禁调整。

---

## 3. 四步构建 + `release:check`（全 exit 0，日志 `/tmp/LX-INT20/build/`）

环境：Node v22.23.4 / npm 10.9.9。

| 步骤 | 命令 | 退出码 | 结果摘要 |
|---:|---|---:|---|
| 1 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci` | 0 | `added 423 packages in 7s` |
| 2 | `npx vite build` | 0 | `✓ built in 463ms`；15 modules transformed；`assets/index-zR0I_6LY.js` 72.63 kB、`assets/index-C8bpnKBU.css` 52.79 kB、`assets/gate-lite-CvrmtZB1.webp` 163.73 kB |
| 3 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all` | 0 | 子页全部产出；`清理未引用场景 PNG 15 个 · 21.38 MB`；后山秘境、云游、petal2d、viewer 等完成 |
| 4 | `npm run release:check` | 0 | **33 PASS / 0 FAIL**（`全部通过`） |

- dist 统计：**151 个文件 / 34,409,683 B**（较 LX-INT19 34,403,748 B +5,935 B）。
- 构建生成的根目录副产物（`abyss.js` 等）未提交，已清理；`dist/` 保持 gitignore 未提交。

## 4. 性能与节奏实测

### 4.1 `node scripts/perf-k14.mjs --runs 7`（exit 0，日志 `/tmp/LX-INT20/build/perf-k14.log`）

无头 Chrome · 1440×900 · Cache disabled · 每次全新 profile：

| 目标 | 中位可交互(ms) | FCP(ms) | DCL(ms) | Load(ms) | 请求数 | 传输量(KB) | 失败 |
|---|---:|---:|---:|---:|---:|---:|---:|
| title | 37 | 0 | 32 | 110 | 6 | 1,777.9 | 7 |
| scenes | 163 | 136 | 140 | 161 | 8 | 2,975.8 | 7 |
| yujian | 1,590 | 92 | 12,781 | 12,781 | 3 | 717.0 | 0 |
| shijing | 1,509 | 124 | 6,081 | 6,082 | 4 | 3,793.4 | 0 |

- title / scenes 的「失败 7」为 7 轮各 1 次轻量镜像缺素材 404：title 缺 `/assets/video/intro-a-poster.jpg`，scenes 缺 `/assets/hero/hero_face.png`（与既有 GATE-040/INT18/INT19 轻量快照缺素材一致，不阻断交互）。

### 4.2 `node scripts/sim-pace.mjs --runs=40`（exit 0，日志 `/tmp/LX-INT20/build/sim-pace.log`）

```text
每世事件卡：中位 117 · p10 110 · p90 121 · min 103 · max 126 · mean 117
  其中主拍中位 59 · 余拍中位 58
去重：每世唯一中位 117 · 40 世共抽 4681 张，重复 12 张（重复卡占比 0.26% / 去重率 99.74%）· 余拍重复 0 张
空档年合计：0（40 世）
时长（450 字/分）：纯阅读中位 59 分钟（p10 53 / p90 68.4）· 含决策转场(+8s/卡)中位 74 分钟（p10 67.6 / p90 84.3）
字数（实读口径，函数正文代入）：中位 28611 字 → 纯阅读 64 分钟 · 含决策 79 分钟
```

与 `metrics:gate` 内的 40 世节奏口径一致，与 LX-INT19 持平。

## 5. 可玩包 `lingxu-1.0.0-rc-playable.zip`

- 路径：`/workspace/lingxu-1.0.0-rc-playable.zip`
- 字节数：**20,664,945 B**（19.71 MiB）
- 文件数：**152 个文件**（151 个 `dist/` 运行文件 + `START.md`；`unzip -Z1` 含目录条目 166）
- SHA256：`10f4e675e616136dc1e6dab5229f40f92755e5018da884b24ff84c4af1959422`
- 结构：顶层 `lingxu-1.0.0-rc-playable/`，含 `START.md` + `dist/`；不含源码、`.git`、`node_modules`、source map、锁文件、token/keystore。
- 校验：`unzip -tq` → `No errors detected`；解压后 `dist/` 与工作区 `dist/` `diff -rq` 0 差异。
- `START.md` 已按 LX-INT20 / `0.4.0`（1.0-rc 候选）口径写启动、存档、本版 W6 尾批合入清单与已知 `metrics:gate` 22/25 待定说明。

## 6. `git ls-remote` 证明（合并前）

使用临时 `GIT_ASKPASS`（PAT 未写入 remote URL、报告或日志）：

```text
c47328d7f146ee82b00ec28b722af688136cca16	refs/heads/deliver/W6-07
c7f04b14efc661eb124c54fd9da12e54c67dfc14	refs/heads/deliver/W6-09F
3ffbb90c4ad36cfc3b9bf7db77c92b5cb2e6f32b	refs/heads/deliver/W6-13
33ea0328708e85eac1ad6cd78986dcc4a26c79cb	refs/heads/lingxu/integration
df151f0733ffdf13dd9b0cf81448916da5b4fdef	refs/heads/main
```

## 7. 推送状态

**push 成功**（非 force、未推 `main`、未改版本号；token 仅通过临时 `GIT_ASKPASS` 进程环境提供，未落盘、未写入 remote URL / commit message / 报告 / 日志）。执行：

```text
git push origin refs/heads/lingxu/integration:refs/heads/lingxu/integration
To https://github.com/Hangee-AI/xiuxian-assist.git
   33ea032..c61d025  lingxu/integration -> lingxu/integration
```

推送后 `git ls-remote` 证明：

```text
c61d02575939fac16a10da95aca4724be279a4a0	refs/heads/lingxu/integration
df151f0733ffdf13dd9b0cf81448916da5b4fdef	refs/heads/main
```

> 说明：上表为报告提交 `c61d025` 推送后的实测输出；本节回填更新会形成紧随其后的提交并推送到同一分支，最终 HEAD 以再次执行 `git ls-remote` 为准。未遇 403，未生成 bundle。

## 8. 待 lead 定 / 未做

1. **`metrics:gate` 22/25 FAIL（§2.1）**：W6-04 文本终审后实际 `data_*.js` 中文 322,508、40 世纯读 59 分、280 世结局 11/12（缺 `out`）；与 W6-03 写死的 R-18-06 目标 324,488 / 60–90 / 12/12 不一致。未改阈值或内容凑数；请 lead 定口径更新 / 补写 / 门禁调整。
2. **发布树遗留音频**：W6-15 与 W6-07 均确认发布树/线上仍有 8 首遗留 BGM（11.12 MiB）+ `tiyuan-01` + `intro-a/b-full` 待 lead 按 `P-28 §8.2` 方案 A/B 处置；本集成包仓库侧仍 0 个 BGM 文件。
3. **W6-17 独立终审**不在本次合入清单内，未执行。
4. 轻量克隆缺素材导致的已知 404（`intro-a-poster.jpg`、`hero_face.png`）未处理，属既有快照限制。
