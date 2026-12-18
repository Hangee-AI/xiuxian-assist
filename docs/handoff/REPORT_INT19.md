# REPORT_INT19 · 灵墟集成分支 LX-INT19（W6 16 条交付分支合流 + 1.0-rc 候选包）

> **碰热文件：是**（`src/scenes.js` / `scenes.html` 由 W6-02、W6-05、W6-06F、W6-08F 改过；`src/life.js` 由 W6-05、W6-06F 改过；`package.json` 由 W6-03、W6-15 改过；`scripts/publish.sh` 由 W6-15 改过）。全部合并后回归通过，未改版本号（仍为 `0.4.0`），未推 `main`，未 force。

- 日期：2026-12-18
- 集成分支：`lingxu/integration`
- 基线（起点）：`ef16b7be943267319f80176633a57c6b806a156a`（`ef16b7b`，LX-INT18 远端 tip）
- 合入输入：16 条 W6 分支（按任务顺序，全部 `--no-ff` 非 force）
- 结论摘要：**16 次合入完成，3 处文本冲突已手工解决并两侧保留，其余自动合并**；全量 `node --check` **750 文件 / 0 失败**；指定门禁除 `metrics:gate` 外全 exit 0（`validate-content` ERROR 0 / WARN 2、`test-first-hour` **88/0/1**、`test-endings` **99/0**、`test-way-fallback` **21/0**、`test-sw-nav` **10/0**、`test-probe-html` **6/0**、`test-save` **15/0**、`test-breaking` **108/0**、`test-goals` **41/0**、`test-yujian` **39/0**、`test-risk` **97/0**、`check-chain` OK）；**`metrics:gate` 实测 22/25 FAIL**（3 项硬门槛：`data_cjk_chars`、`pace.pure_minutes`、280 世结局类数；根因见 §2.2，未改阈值/内容凑数，待 lead 定）；四步构建全 exit 0、`release:check` **33/33 PASS**；dist **151 文件 / 34,403,748 B**；已重打 `/workspace/lingxu-playable.zip`（**20,688,530 B**，**152 个文件**，sha256 `61cfe5afa5298f2dc1accdd0f38d5a319db597db9be1b092e0674c4818e9ffa5`）。

---

## 1. 分支实际 tip 与合流提交

合并前用临时 `GIT_ASKPASS`（Username→`x-access-token`，Password→PAT，仅进程环境变量；已清 `.git/config` 的 `credential.helper`，未写入 remote URL / 日志 / 报告）执行 `git ls-remote` 核对，**16 条分支实际 tip 与任务记录逐一相符，无偏差**；基线 `lingxu/integration` 实际 tip 为 `ef16b7be943267319f80176633a57c6b806a156a`（`ef16b7b`）。

| 顺序 | 分支 | 记录 tip | `git ls-remote` 实际 tip | 相符 | 合流提交 | Git 文本冲突 |
|---:|---|---|---|---|---|---|
| 1 | `deliver/W6-01` | `7678004` | `76780049ced1c85fe49449c88f2ef9bd65e3bf34` | 是 | `07c9840` | 0 |
| 2 | `deliver/W6-01F` | `6e29b3e` | `6e29b3e9df6a864dc12c46f88241fc0724310820` | 是 | `18c82dd` | 0 |
| 3 | `deliver/W6-02` | `7cdbebc` | `7cdbebc982d1730331feadd8de19d3b536cbaab5` | 是 | `efcfb97` | 0 |
| 4 | `deliver/W6-03` | `6083e93` | `6083e93ca9b1096b3f9c7266db46f39c4b20f0a1` | 是 | `d42a2bd` | 1（`package.json`） |
| 5 | `deliver/W6-04` | `5181d22` | `5181d22dff89d44939990d547920efe2932571f9` | 是 | `eedcd8d` | 0 |
| 6 | `deliver/W6-05` | `1771c29` | `1771c29652019990ee8f1496e7d9da05f0ee539b` | 是 | `319ad2b` | 0 |
| 7 | `deliver/W6-06F` | `1daf049` | `1daf04974b250a3fa2f76a881dbd3eed7ef83549` | 是 | `5e39309` | 0 |
| 8 | `deliver/W6-08` | `4b306e5` | `4b306e5868fce2ce0843bae16cc1eee26132fa4c` | 是 | `b2bc719` | 0 |
| 9 | `deliver/W6-08F` | `2821b1c` | `2821b1ca737ed97be0b9103bade84b48486fef4b` | 是 | `324badb` | 0 |
| 10 | `deliver/W6-09` | `39e6a4a` | `39e6a4a4649a5faaaae8e5f10da0478dc6cc2aac` | 是 | `e41fb00` | 0 |
| 11 | `deliver/W6-10` | `0fe172c` | `0fe172cb43044269a7dda1cce005f2bfb6a33b40` | 是 | `bb70582` | 0 |
| 12 | `deliver/W6-11` | `47f82d5` | `47f82d503e43b73324568cb413472b0606529768` | 是 | `061cd11` | 0 |
| 13 | `deliver/W6-12` | `cb4a1bc` | `cb4a1bcec37bdf66823047a937df286747598c96` | 是 | `9a85465` | 1（`P-27`） |
| 14 | `deliver/W6-14` | `1322514` | `13225149a66a811feaffc0ea8d3df95fad10bf53` | 是 | `4bd5276` | 3（`P-02` / `P-18` / `P-27`） |
| 15 | `deliver/W6-15` | `d8caf7b` | `d8caf7b4a7c0388fbc2a02f4a92e3e4c040c9c50` | 是 | `2596147` | 0（自动合并，已核关键改动） |
| 16 | `deliver/W6-16` | `7ddf64b` | `7ddf64b058261ecc48fe7133ae98e51faf5f3fd0` | 是 | `4b2578e` | 0 |

### 1.1 冲突与口径处理

- **W6-03 · `package.json`**：冲突区为 W6-01F 的 `test:sw-nav` 与 W6-03 的 `metrics:content` / `metrics:gate`。手工保留两侧：
  - `test:sw-nav`、`metrics:content`、`metrics:gate` 三个脚本均在；
  - `release` 链保留 W6-03 的 `build:all && metrics:gate && regress`；
  - `node -e JSON.parse` 校验通过。
- **W6-12 · `docs/packaging/P-27-store-page-design.md`**：HEAD（W6-02 更新版）仍写「待 W6-12 按 0.4.0 重拍」，W6-12 是 0.4.0 线上实拍对齐版（含 28 张截图清单、S11 注记、R-18-06 口径），按最新文本取 **W6-12 版本**。
- **W6-14 · `docs/packaging/P-02-steam-page.md` / `P-18-demo-and-changelog.md` / `P-27-store-page-design.md`**：
  - `P-02`、`P-18` 取 **W6-14 最新文本**（与 W6-02/W6-04 重叠，按任务要求最新为准）；
  - `P-27` 取 **HEAD（W6-12）**：W6-14 该文件基于旧 W5 P-27（仍写 v0.3.0 待重拍），比 W6-12 的 v0.4.0 重拍版旧，故保留 W6-12。
- **W6-15 · `package.json` / `scripts/publish.sh`**：自动合并无冲突；合并后核对：
  - `package.json` 同时保留 `metrics:content` / `metrics:gate` / `test:sw-nav` 与 `release` 链；
  - `scripts/publish.sh` 白名单已补 `endings`（`for d in beasts npc pano scenes cg video voice hero endings`），并随发布树拷贝 `THIRD_PARTY_LICENSES.txt`。
- **`src/scenes.js` / `scenes.html`**（W6-02 / W6-05 / W6-06F / W6-08F）：Git 自动合并成功，0 文本冲突；合并后逐段核对四侧改动均在（W6-02 中屏木牌媒体查询、W6-05 判词/尾景/后日谈与图鉴 CSS、W6-06F `settleWayDue`/`WAY_DUE_YEAR` 接线、W6-08F `#hud-more` 打开时引导层让位），并由 `test-first-hour` / `test-endings` / `test-way-fallback` 回归验证。
- **冲突标记扫描**：合并树对 `<<<<<<< / ======= / >>>>>>>` 扫描（排除 `docs/review` 与 `deliver` 历史证据）命中 **0**。
- 其余分支（W6-01/01F/02/04/05/06F/08/08F/09/10/11/16）均自动合并，无文本冲突。

---

## 2. 门禁结果（合并树，原始日志 `/tmp/LX-INT19/gates/`）

| # | 门禁 | 退出码 | 结果摘要 |
|---:|---|---:|---|
| 1 | `node --check` 全量（`git ls-files '*.js' '*.mjs' '*.cjs'`） | 0 | `checked=750 ok=750 fail=0` |
| 2 | `validate-content` | 0 | `ERROR 0 · WARN 2`（既有 WARN：EVENTS 标题重复「丹房起火」；`LEDGER_RETURNS.med` 第一幕仅 1 个第二笔选项） |
| 3 | `test-first-hour` | 0 | `PASS 88 · FAIL 0 · WARN 1`（既有 WARN Ⅲ-7） |
| 4 | `test-endings` | 0 | `99 PASS / 0 FAIL` |
| 5 | `test-way-fallback` | 0 | `PASS 21 · FAIL 0` |
| 6 | `test-sw-nav` | 0 | `10 PASS / 0 FAIL`（**需先构建 dist**；首次构建前运行提示缺 dist，构建后复跑通过） |
| 7 | `test-probe-html` | 0 | `6 PASS / 0 FAIL` |
| 8 | `test-save` | 0 | `15 PASS / 0 FAIL` |
| 9 | `test-breaking` | 0 | `108 PASS / 0 FAIL`（40 世：尝试 231 / 成功 128 / 失败 103；终年 197–441） |
| 10 | `test-goals` | 0 | `PASS 41 · FAIL 0` |
| 11 | `test-yujian` | 0 | `PASS 39 · FAIL 0` |
| 12 | `test-risk` | 0 | `97 PASS / 0 FAIL`（40 世无死锁 / 无非法状态，终年 95–138） |
| 13 | `check-chain` | 0 | `OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）` |
| 14 | `npm run metrics:gate` | **1** | **FAIL（22/25）**：见 §2.2 |

关键输出摘录：

```text
node-check       checked=750 ok=750 fail=0
validate-content 汇总：ERROR 0 · WARN 2 / 全绿：内容校验通过（退出码 0）
test-first-hour  PASS 88 · FAIL 0 · WARN 1
test-endings     ===== 99 PASS / 0 FAIL =====
test-way-fallback PASS 21 · FAIL 0 / W6-06F 择路保底验收通过。
test-sw-nav      SW 导航回归：10 PASS / 0 FAIL（308 重定向 23 次 · 视口 1440x900）
test-probe-html  6 PASS / 0 FAIL
test-save        ===== 15 PASS / 0 FAIL =====
test-breaking    ===== 108 PASS / 0 FAIL =====
test-goals       PASS 41 · FAIL 0 / 五幕目标验收通过。
test-yujian      J-01 云游接入：PASS 39 · FAIL 0
test-risk        ===== 97 PASS / 0 FAIL =====
check-chain      OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）
```

### 2.2 `metrics:gate` 实测 22/25（FAIL，待 lead 定）

原始摘要：

```text
[metrics-content] 跑结局模拟（默认 40 世 + 7 seed × 40 世 = 280 世）...
== 灵墟 1.0 内容指标门禁（W6-03）==
基线：lingxu/integration @ 4b2578e81e63da5cd3c01d7f7313afe7adb6b974 · package 0.4.0
内容量：事件 687 · 心事 265 · 人物 44（栏 27/NPCS 11）· 开篇 42 · 回响链 46 · 主线 4 章 54 节点 · 图鉴 10 类 244/去重 190 · data 中文 322508
节奏 40 世：中位 117 卡 · 纯读 59 分 · 含决策 74 分（实读 64/79）· 重复 0.26% · 空档年 0
可达性 300 世：事件 147/687（21.4%，目标 100% 未达/披露）· 开篇 42/42（100%）· 心事叫住 109/265（未叫住 156，披露）
出现率 R-18-01：常规层 30/636（4.7%，披露）· 稀有层 40 世覆盖 100% / 300 世覆盖 100% / 300 世均值 34.7%
结局 R-18-02：默认 40 世 11/12（披露）· 280 世 11/12（单 seed 最高单类 30%）
硬门槛：FAIL（22/25）
  FAIL content.data_cjk_chars：322508（目标 ==324488）
  FAIL pace.pure_minutes：59（目标 range60–90）
  FAIL r1802.multi_seed_280.kinds：11（目标 ==12）
```

根因（均为分支内容本身变化，不是本次冲突解错）：

1. **`content.data_cjk_chars` 322,508（目标 324,488，-1,980）**：W6-04 文本终审删重复句/重复动作/冗余补写（51 文件 / 118 行），`src/data_*.js` 中文字符自然减少 1,980；W6-03 的 R-18-06 目标值是 W6-04 合入前口径。
2. **`pace.pure_minutes` 59（目标 60–90）**：同一批文本删减使 40 世中位纯读从 65 分降到 59 分（`sim-pace --runs=40` 独立复跑同样为 59 分；中位卡 117、含决策 74、实读 64/79、重复 0.26%、空档年 0）。
3. **`r1802.multi_seed_280.kinds` 11/12（缺 `out` 出）**：W6-04 文本/选项标签变化 + W6-05/06F 的 `life.js` 排期与结局演出改动共同改变了 `sim-endings` 固定种子路线；`out` 路线在 280 世中 0 次达成（默认 40 世 11/12）。在临时 worktree 单独复跑 `origin/deliver/W6-04` 的 `sim-endings`，第 35/36 世 `out` 路线同样落为 `bound`/`stele`，证明该变化来自 W6-04 内容改动，非集成分支冲突解错。

处置：**未修改 `scripts/metrics-content.mjs` 的阈值，也未回改内容凑数**（按「不悄悄放宽阈值」口径）。待 lead 定：① 是否把 R-18-06 对外口径更新为 W6-04 后的实际数字（322,508；节奏 117/59/74，实读 64/79；重复 0.26%）；或 ② 保留 324,488 / 118/65/81 目标，另开内容补写/排期卡把字数、纯读与 `out` 结局可达性补回；③ 或调整 `metrics:gate` 中这三项口径后再进 1.0-rc。

---

## 3. 四步构建 + `release:check`（全 exit 0，日志 `/tmp/LX-INT19/build/`）

环境：Node v22.23.4 / npm 10.9.9。

| 步骤 | 命令 | 退出码 | 结果摘要 |
|---:|---|---:|---|
| 1 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci` | 0 | `added 423 packages in 7s` |
| 2 | `npx vite build` | 0 | `✓ built in 397ms`；15 modules transformed；`assets/index-zR0I_6LY.js` 72.63 kB、`assets/index-C8bpnKBU.css` 52.79 kB、`assets/gate-lite-CvrmtZB1.webp` 163.73 kB |
| 3 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all` | 0 | pixelfx / abyss / backhill / secret-realm / shijing / petal / petal2d / yujian / viewer 全部产出；`清理未引用场景 PNG 15 个 · 21.38 MB` |
| 4 | `npm run release:check` | 0 | **33 PASS / 0 FAIL**（`全部通过`） |

- dist 统计：**151 个文件 / 34,403,748 B**（32.81 MiB）。
- 构建生成的根目录副产物（`abyss.js` 等）未提交，已清理；`dist/` 保持 gitignore 未提交。

## 4. 性能与节奏实测

### 4.1 `node scripts/perf-k14.mjs --runs 7`（exit 0，日志 `/tmp/LX-INT19/build/perf-k14.log`）

无头 Chrome · 1440×900 · Cache disabled · 每次全新 profile：

| 目标 | 中位可交互(ms) | FCP(ms) | DCL(ms) | Load(ms) | 请求数 | 传输量(KB) | 失败 |
|---|---:|---:|---:|---:|---:|---:|---:|
| title | 52 | 0 | 45 | 126 | 6 | 1,777.9 | 7 |
| scenes | 159 | 132 | 136 | 157 | 8 | 2,974.0 | 7 |
| yujian | 1,542 | 88 | 12,587 | 12,587 | 3 | 715.6 | 0 |
| shijing | 1,438 | 120 | 5,915 | 5,915 | 4 | 3,791.8 | 0 |

- title / scenes 的「失败 7」为 7 轮各 1 次轻量镜像缺素材 404：title 缺 `/assets/video/intro-a-poster.jpg`，scenes 缺 `/assets/hero/hero_face.png`（与既有 GATE-040/INT18 轻量快照缺素材一致，不阻断交互）。

### 4.2 `node scripts/sim-pace.mjs --runs=40`（exit 0，日志 `/tmp/LX-INT19/build/sim-pace.log`）

```text
每世事件卡：中位 117 · p10 110 · p90 121 · min 103 · max 126 · mean 117
  其中主拍中位 59 · 余拍中位 58
去重：40 世共抽 4681 张，重复 12 张（重复卡占比 0.26% / 去重率 99.74%）· 余拍重复 0 张
空档年合计：0（40 世）
时长（450 字/分）：纯阅读中位 59 分钟（p10 53 / p90 68.4）· 含决策转场(+8s/卡)中位 74 分钟（p10 67.6 / p90 84.3）
字数（实读口径）：中位 28611 字 → 纯阅读 64 分钟 · 含决策 79 分钟
```

与 `metrics:gate` 内的 40 世节奏口径一致；较 R-18-06（118 / 65 / 81 / 实读 71/87 / 0.13%）的变化来自 W6-04 文本删减与 W6-06F 排期改动，已在 §2.2 记入待 lead 定。

## 5. 可玩包 `lingxu-playable.zip`

- 路径：`/workspace/lingxu-playable.zip`
- 字节数：**20,688,530 B**（19.73 MiB）
- 文件数：**152 个文件**（151 个 `dist/` 运行文件 + `START.md`；`unzip -Z1` 含目录条目 166）
- SHA256：`61cfe5afa5298f2dc1accdd0f38d5a319db597db9be1b092e0674c4818e9ffa5`
- 结构：顶层 `lingxu-playable/`，含 `START.md` + `dist/`；不含源码、`.git`、`node_modules`、source map、锁文件、token/keystore。
- 校验：`unzip -tq` → `No errors detected`；解压后 `dist/` 与工作区 `dist/` `diff -rq` 0 差异。
- `START.md` 已按 LX-INT19 / `0.4.0`（1.0-rc 候选）口径写启动、存档、本版 W6 合入清单与已知 `metrics:gate` 22/25 待定说明。

## 6. `git ls-remote` 证明（合并前）

使用临时 `GIT_ASKPASS`（PAT 未写入 remote URL、报告或日志）：

```text
76780049ced1c85fe49449c88f2ef9bd65e3bf34	refs/heads/deliver/W6-01
6e29b3e9df6a864dc12c46f88241fc0724310820	refs/heads/deliver/W6-01F
7cdbebc982d1730331feadd8de19d3b536cbaab5	refs/heads/deliver/W6-02
6083e93ca9b1096b3f9c7266db46f39c4b20f0a1	refs/heads/deliver/W6-03
5181d22dff89d44939990d547920efe2932571f9	refs/heads/deliver/W6-04
1771c29652019990ee8f1496e7d9da05f0ee539b	refs/heads/deliver/W6-05
1daf04974b250a3fa2f76a881dbd3eed7ef83549	refs/heads/deliver/W6-06F
4b306e5868fce2ce0843bae16cc1eee26132fa4c	refs/heads/deliver/W6-08
2821b1ca737ed97be0b9103bade84b48486fef4b	refs/heads/deliver/W6-08F
39e6a4a4649a5faaaae8e5f10da0478dc6cc2aac	refs/heads/deliver/W6-09
0fe172cb43044269a7dda1cce005f2bfb6a33b40	refs/heads/deliver/W6-10
47f82d503e43b73324568cb413472b0606529768	refs/heads/deliver/W6-11
cb4a1bcec37bdf66823047a937df286747598c96	refs/heads/deliver/W6-12
13225149a66a811feaffc0ea8d3df95fad10bf53	refs/heads/deliver/W6-14
d8caf7b4a7c0388fbc2a02f4a92e3e4c040c9c50	refs/heads/deliver/W6-15
7ddf64b058261ecc48fe7133ae98e51faf5f3fd0	refs/heads/deliver/W6-16
ef16b7be943267319f80176633a57c6b806a156a	refs/heads/lingxu/integration
df151f0733ffdf13dd9b0cf81448916da5b4fdef	refs/heads/main
```

## 7. 推送状态

**push 成功**（非 force、未推 `main`、未改版本号；token 仅通过临时 `GIT_ASKPASS` 进程环境提供，未落盘、未写入 remote URL / commit message / 报告 / 日志）。执行：

```text
git push origin refs/heads/lingxu/integration:refs/heads/lingxu/integration
To https://github.com/Hangee-AI/xiuxian-assist.git
   ef16b7b..a2594aa  lingxu/integration -> lingxu/integration
```

推送后 `git ls-remote` 证明：

```text
a2594aaec4d15c7cd8df76a797a3d30db8099424	refs/heads/lingxu/integration
df151f0733ffdf13dd9b0cf81448916da5b4fdef	refs/heads/main
```

> 说明：上表为报告提交 `a2594aa` 推送后的实测输出；本节回填更新会形成紧随其后的提交并推送到同一分支，最终 HEAD 以再次执行 `git ls-remote` 为准。未遇 403，未生成 bundle。

## 8. 待 lead 定 / 未做

1. **`metrics:gate` 22/25 FAIL（§2.2）**：W6-04 文本终审后实际 `data_*.js` 中文 322,508、40 世纯读 59 分、280 世结局 11/12（缺 `out`）；与 W6-03 写死的 R-18-06 目标 324,488 / 60–90 / 12/12 不一致。未改阈值或内容凑数；请 lead 定口径更新 / 补写 / 门禁调整。
2. **W6-17 独立终审**不在本次合入清单内，未执行。
3. 轻量克隆缺素材导致的已知 404（`intro-a-poster.jpg`、`hero_face.png`）未处理，属既有快照限制。
