# REPORT LX-INT28 · 最后一次合流收口（W7-CLEAN → `lingxu/integration`）

- 日期：2026-12-19（Asia/Shanghai）
- 集成分支：`lingxu/integration`
- 基线：`lingxu/integration @ 746dfc62f9389c81746b8a730dacdd4da16f9138`
- 合入分支：`deliver/W7-CLEAN @ c21ede1a164fd65cfdb7b755bebfbd88c857c77c`
- 合流提交：`f9178c9`（`Merge deliver/W7-CLEAN: 404 缺图收口（97→0）+ 单 seed 归因 + 口径收口表`，`--no-ff`，文本冲突 0）
- 结论摘要：**`W7-CLEAN` 按核对到的 tip 合入成功；1440/390 关键路径动态 404 仍为 0/0（JS pageError 0、横向溢出 0）；280 世结局 12/12、合并最高 11.43%（≤17.5%）；稀有层 300 世覆盖 100% / 均值 42.1%（≥30）；`sim-pace` 中位 129 卡（≥118）、纯读 77 分（60–90）；指定单测全过；`build:all` exit 0；`release:check` 60 PASS / 0 FAIL；已重打 `lingxu-1.0.0-rc2-playable.zip` 并完成包内实机验收（页脚 `v1.0.0-rc.1`、首卡 ~15.5s、图鉴 244/190+73、404=0、与 dist 逐字节一致）。**

---

## 0. 给 lead 照抄发布单（最终数字）

```text
最终发布树：lingxu/integration @ 2d5c76b（远端实测 2d5c76bcdaa89ed0751fae258d0be52f5dca1f25）
  基线 746dfc6 → f9178c9（--no-ff 合入 deliver/W7-CLEAN @ c21ede1）→ 2d5c76b（本报告 + INT28 证据）
  其后仅有一笔回执回填 docs 提交，不改运行源码/构建/包/门禁；最终远端 tip 以 ls-remote-after.txt 为准
最终可玩包：/workspace/lingxu-1.0.0-rc2-playable.zip
  sha256 = 63542a30d21648b3221722f38d9b3dda96aeb52d85d98bdc4753733642da6496
  bytes  = 22,154,052
  files  = 225（224 个 dist 运行文件 + START.md；ZIP 条目 245 含目录）
  unzip -t = No errors detected；解压 dist 与仓库 dist 逐字节一致（diff 0）
最终门禁：404 动态 0 URL / 0 事件（1440/390）；test-first-hour 88 PASS / 0 FAIL / 1 WARN；
  test-endings 107 PASS / 0 FAIL；validate-content ERROR 0 · WARN 2；check-chain exit 0；
  sim-endings 280 世 12/12、合并最高 32/280 = 11.43%；稀有层 300 世覆盖 100%、均值 42.1%；
  sim-pace 中位 129 卡、纯读 77 分（实读 80）；build:all exit 0；release:check 60 PASS / 0 FAIL；
  metrics:gate 如实 18/24 PASS / 6 FAIL（未改阈值，口径待 lead 拍板）
版本：package 1.0.0-rc.1；标题页页脚「v1.0.0-rc.1 · 存档只留本机」
```

---

## 1. 合并前 tip 核对（`git ls-remote`）

remote：`https://github.com/Hangee-AI/xiuxian-assist.git`

```text
$ git -c credential.helper= ls-remote https://github.com/Hangee-AI/xiuxian-assist.git \
    refs/heads/lingxu/integration refs/heads/deliver/W7-CLEAN
c21ede1a164fd65cfdb7b755bebfbd88c857c77c	refs/heads/deliver/W7-CLEAN
746dfc62f9389c81746b8a730dacdd4da16f9138	refs/heads/lingxu/integration
```

- 两个 tip 与派单一致（基线 `746dfc6`、CLEAN `c21ede1`），继续合并。
- token 仅经临时 `GIT_ASKPASS`（Username=`x-access-token`，Password→token；先清 `credential.helper`），未写入 remote URL / 仓库 / 报告 / 日志。

## 2. 合流与改动核对

- `git merge --no-ff origin/deliver/W7-CLEAN` → 文本冲突 **0**，合并提交 `f9178c9`。
- `git diff --stat 746dfc6 f9178c9`：153 文件 +39,825 / -27；其中运行源码只有 3 个文件：
  - `src/scenes.js`（+56/-25）：`CG_SHIPPED` / 墨迹兜底、图鉴 CG 占位 `.cg-cell-pending`、实机掠影 `.gal-pending`、`portraitUrl()` 未命中返回空串、`portraitFbAttr()` 不再指向缺失旧图、同人物旧立绘对齐、事件卡/命簿/人物面板/同行/人物栏无图不输出 `<img>`；
  - `index.html`（1 行）：`poster` 对齐已落盘 `./assets/art/w7/keyart-title-16x9.webp`；
  - `panorama.html`（1 行）：同上。
- 其余 150 个文件均为 `deliver/W7-CLEAN/**`、`docs/review/w7/CLEAN/**`、`docs/handoff/REPORT_W7-CLEAN.md` 等交付与证据；**未改** `src/life.js`、卡池/排期权重、存档 key、路由；未删任何 CG 字段/图鉴条目。
- 合入后 `docs/review/w7/CLEAN/tools/` 的 404 探针可直接复用；本卡未改任何运行源码/阈值。

## 3. 404 复验（CLEAN 复跑脚本，1440/390 关键路径）

命令：`python3 docs/review/w7/CLEAN/tools/clean_404_probe.py --dist dist --out docs/review/w7/INT28 --tag after`
覆盖路径：标题页 → 首启身份 → 首卡 → 命格翻牌 → 测灵根 → 舆图/年度行动卡 → 首笔因果账/账本 → 结局终章页；图鉴：百册 → CG 与实机掠影（全 CG 置已见并滚到底）。

| 视口 | 404 URL | 404 事件 | JS pageError | 横向溢出 | 标题页页脚 | 首卡耗时 | 结局终章 |
|---|---:|---:|---:|---:|---|---:|---|
| 1440×900 | 0 | 0 | 0 | 0 | `v1.0.0-rc.1 · 存档只留本机` | 15,448 ms | `stele` 存在 |
| 390×844 | 0 | 0 | 0 | 0 | `v1.0.0-rc.1 · 存档只留本机` | 15,412 ms | `stele` 存在 |

- 汇总：`unique404 = 0`、`total404Events = 0`、`urls = []`（`docs/review/w7/INT28/json/probe-after.json`）。
- 两视口均走通：`fate_flip=true`、`map.reached=true`、`ledgerFound=true`、结局终章 `exists=true / key=stele`。
- 静态盘查（`clean_static_scan.mjs`，tag after）：卡面 art/cg、图鉴 CG、NPC 立绘、GALLERY 未落盘均为 0；`fallback_unique=236`；`fixed_refs_unique=21`（与 CLEAN 一致，均为 non-critical 兜底常量/未调用 mp4）。

## 4. 指标门禁（合流树 `f9178c9` 实测）

### 4.1 结局 280 世（7 seed × 40）

种子：1, 2, 3, 4, 5, 100, 999；命令 `node scripts/sim-endings.mjs --runs=40 --seed=<seed> --json=...`

```text
stele 31 · thunder 32 · bound 32 · return 26 · push 24 · back 27
well 26 · lamp 25 · heir 21 · nameless 13 · out 9 · demon 7 · none_none 7
结局类 12/12 · 合并最高 32/280 = 11.43%（≤17.5%）
```

- 单 seed 如实披露：seed1 `thunder 9/40 = 22.5%`；其余 seed ≤17.5%（seed2 15%、seed3 10%、seed4 17.5%、seed5 17.5%、seed100 12.5%、seed999 15%）。该现象与 W7-CLEAN 归因一致（未改卡池/排期权重，单 seed 口径待 lead 裁定）。
- 证据：`docs/review/w7/INT28/json/sim-endings-280-summary.json`、`sim-endings-seed-*.json`、`logs/sim-endings-seed-*.log`。

### 4.2 稀有层 300 世与节奏

- `metrics-content.mjs --gate` 实测：稀有层 40 世覆盖 **100%** / 300 世覆盖 **100%** / 300 世单卡均值 **42.1%**（≥30%）。
- `node scripts/sim-pace.mjs --runs=40`：每世事件卡中位 **129**（p10 121 / p90 131，≥118）、纯阅读中位 **77 分**（实读 80，60–90）、含决策 raw 95 / 实读 98、重复 2/5087 = **0.04%**（≤2%）、空档年 **0**。
- `metrics-content.mjs --gate`（未改阈值，如实）：**18/24 PASS / 6 FAIL**，6 项均为既有内容量/口径项（事件 755≠687、开篇 68≠42、回响链 72≠46、中文 385,679≠322,508、含决策实读 98 超 70–95、开篇覆盖 97.1≠100）；与 `REPORT_W7-CLEAN` / `REPORT_INT26` 同口径。输出见 `logs/metrics-gate.log`、`json/metrics-gate.json`。

## 5. 指定测试门禁（合流树 `f9178c9`）

| 门禁 | 退出码 | 结果 | 日志 |
|---|---:|---|---|
| `node scripts/test-first-hour.mjs` | 0 | **PASS 88 · FAIL 0 · WARN 1**（既有 Ⅲ-7 陈执事记忆点） | `logs/test-first-hour.log` |
| `node scripts/test-endings.mjs` | 0 | **107 PASS / 0 FAIL** | `logs/test-endings.log` |
| `node scripts/validate-content.mjs` | 0 | **ERROR 0 · WARN 2** | `logs/validate-content.log` |
| `node scripts/check-chain.mjs` | 0 | 全部 OK（剑狱账只多一行、runs 只 +1） | `logs/check-chain.log` |

## 6. 构建、发布门禁与可玩包

### 6.1 构建

- `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all` → **exit 0**；slim-dist 合计 **-24.32 MiB**（34.07→9.75 MiB）。
- `dist/`：**224 文件 / 29,170,390 B = 27.82 MiB**。
- 证据：`logs/build-all.log`。

### 6.2 `release:check`

- `node scripts/release-check.mjs` → **exit 0，60 PASS / 0 FAIL · 全部通过**（`logs/release-check.log`）。

### 6.3 可玩包 `lingxu-1.0.0-rc2-playable.zip`

- 路径：`/workspace/lingxu-1.0.0-rc2-playable.zip`
- 字节数：**22,154,052 B**
- 文件数：**225 个文件**（224 个 `dist/` 运行文件 + `START.md`；`unzip -Z1` 条目 **245** 含目录）
- SHA256：**`63542a30d21648b3221722f38d9b3dda96aeb52d85d98bdc4753733642da6496`**
- 结构：顶层 `lingxu-1.0.0-rc2-playable/`，含 `START.md` + `dist/`；不含源码、`.git`、`node_modules`。
- 校验：`unzip -t` → `No errors detected in compressed data`；解压后 `diff -rq dist <解压>/dist` → **0 差异**（逐字节一致）。
- 证据：`logs/pkg-verify.log`、`json/pkg-meta.json`。

### 6.4 包内实机验收（解压后 `dist/`，真实 Chromium 1440/390）

沿用 CLEAN 探针：`clean_404_probe.py --dist <解压>/dist --out docs/review/w7/INT28/pkg --tag pkg`；另跑 `tools/verify_pkg_codex.py` 验百册数字。

| 视口 | 页脚 | 首卡耗时 | 百册图鉴数字 | 旧合计数（317/263/331/277） | 404 URL / 事件 | JS/Console 错误 | 横向溢出 |
|---|---|---:|---|---|---:|---:|---:|
| 1440×900 | `v1.0.0-rc.1 · 存档只留本机` | 15,501 ms | 244 / 190 / 73 均在 | 无 | 0 / 0 | 0 | 0 |
| 390×844 | `v1.0.0-rc.1 · 存档只留本机` | 15,413 ms | 244 / 190 / 73 均在 | 无 | 0 / 0 | 0 | 0 |

- 图鉴标题实测：`百册 · 跨世图鉴 第 2 世 · 旧册 10 类 244 项（去重 190）· 新玩法 6 类 73 项单列`；`旧册 13 / 244 · 去重 12 / 190`、`新玩法 8 / 73 · 独立计数`。
- 包内两视口均走通：命格翻牌、舆图、首笔因果账、结局终章 `stele`；`verify_pkg_codex.py` 结果 **PASS**（8/8 checks）。
- 证据：`pkg/json/probe-pkg.json`、`json/pkg-probe-summary.json`、`json/pkg-codex.json`、`logs/pkg-probe.log`、`logs/pkg-codex.log`。

## 7. 交付与证据索引

- 报告：`docs/handoff/REPORT_INT28.md`（本文件）
- 可玩包：`/workspace/lingxu-1.0.0-rc2-playable.zip`
- 证据目录：`docs/review/w7/INT28/`
  - `json/`：`probe-after.json`、`static-after.json`、`sim-endings-280-summary.json`、`sim-endings-seed-*.json`、`metrics-gate.json`、`pkg-meta.json`、`pkg-probe-summary.json`、`pkg-codex.json`、`pkg/json/probe-pkg.json`
  - `logs/`：`test-first-hour.log`、`test-endings.log`、`validate-content.log`、`check-chain.log`、`sim-endings-seed-*.log`、`sim-pace-40.log`、`metrics-gate.log`、`build-all.log`、`release-check.log`、`probe-after.log`、`static-after.log`、`pkg-verify.log`、`pkg-probe.log`、`pkg-codex.log`
  - `tools/verify_pkg_codex.py`：解压包内百册数字/错误/溢出复验脚本
- 本卡未改运行源码/阈值/卡池/存档 key；未 push `main`、未 force、未改 tag。

## 8. 推送回执

- 交付分支：`lingxu/integration`（基线 `746dfc6`）。
- 提交链：`746dfc6 → f9178c9 (Merge W7-CLEAN) → 2d5c76b (报告 + INT28 证据)`。
- 推送命令：`GIT_ASKPASS=<临时脚本> git -c credential.helper= push origin HEAD:refs/heads/lingxu/integration`（非 force；token 未写入仓库/报告/日志）。
- 推送结果：**成功（PUSH_EXIT=0，非 403，未用 bundle）**
  - 回执（`docs/review/w7/INT28/logs/push.log`）：

```text
To https://github.com/Hangee-AI/xiuxian-assist.git
   746dfc6..2d5c76b  HEAD -> lingxu/integration
```

- 推送后 `git ls-remote` 实测（`docs/review/w7/INT28/logs/ls-remote-after.txt`）：

```text
c21ede1a164fd65cfdb7b755bebfbd88c857c77c	refs/heads/deliver/W7-CLEAN
2d5c76bcdaa89ed0751fae258d0be52f5dca1f25	refs/heads/lingxu/integration
60b7e3abd7e160971e56ede01dc412d49b8c5a16	refs/heads/main
```

- 仅 push `lingxu/integration`；未 push `main`（仍 `60b7e3a`）、未 force、未改 tag、未部署。
- 回执回填提交紧随 `2d5c76b` 快进推送且仅改 `docs/handoff/REPORT_INT28.md` 与 `docs/review/w7/INT28/logs/`；最终远端 tip 以 `git ls-remote` 为准。
