# REPORT_INT18 · 灵墟集成分支 LX-INT18（A-26F + GATE-040 + 八条商店物料合流）

> **碰热文件：是**（仅 `deliver/A-26F` 带来的 `src/scenes.js`、`sw.js`、`scripts/sim-endings.mjs`、新增 `scripts/test-probe-html.mjs`；物料分支的 `index.html` / `package.json` 改动与集成侧同为 0.3.0，未覆盖集成源码）
> 未改玩法逻辑与数据（`src/life.js`、`src/data_*.js`、`src/data_ledger*.js` 一行未动）。

- 日期：2026-12-18
- 集成分支：`lingxu/integration`
- 基线（起点）：`1b41295`（LX-INT17，远端 tip）
- 合入输入（按顺序）：
  1. `deliver/A-26F @ 080fc99`
  2. `deliver/GATE-040 @ f9acfe4`
  3. `deliver/P-20 @ 22258a6`
  4. `deliver/P-23 @ 2c05170`
  5. `deliver/P-24 @ 6f5dab1`
  6. `deliver/P-25 @ 5160033`
  7. `deliver/P-26 @ 7d648fd`
  8. `deliver/P-27 @ 402dd17`
  9. `deliver/P-28 @ b6f4458`
  10. `deliver/P-29 @ 504f901`
- 结论摘要：**10 次合入全部 `git merge --no-ff` 自动成功，Git 文本冲突 0**；全量 `node --check` **734 文件 / 0 失败**；指定门禁全 exit 0（`validate-content` **ERROR 0 / WARN 2**、`test-first-hour` **88/0/1**、`test-endings` **99/0**、`test-probe-html` **6/0**、`test-save` **15/0**、`test-breaking` **108/0**、`test-goals` **41/0**、`test-yujian` **39/0**、`test-risk` **97/0**、`check-chain` OK）；四步构建全 exit 0、`release:check` **33/33 PASS**；dist **151 文件 / 34,402,688 B**；已重打 `/workspace/lingxu-playable.zip`（**20,659,826 B**，**152 个文件**，sha256 `6748e687440c718d4c5deb37eca0824c5a099055bcd69d0097f992f1e8ff48b1`）。

---

## 1. 分支实际 tip 与合流提交

合并前用临时 `GIT_ASKPASS` 执行 `git ls-remote` 核对，**10 条分支实际 tip 与任务记录逐一相符，无偏差**；基线 `lingxu/integration` 实际 tip 为 `1b4129572ae74523905ade29e45b7f68189b0ee3`（`1b41295`）。

| 顺序 | 分支 | 记录 tip | `git ls-remote` 实际 tip | 相符 | 合流提交 | Git 文本冲突 |
|---:|---|---|---|---|---|---|
| 1 | `deliver/A-26F` | `080fc99` | `080fc9919d76fdcef44a4e191a74c22ebf3f8cf6` | 是 | `8e0567f` | 0 |
| 2 | `deliver/GATE-040` | `f9acfe4` | `f9acfe4bd64da32962956fc33ff8018c9350584f` | 是 | `c1c55ec` | 0 |
| 3 | `deliver/P-20` | `22258a6` | `22258a66e60451f2ca25f16c22ea95e16fffd734` | 是 | `c11a581` | 0 |
| 4 | `deliver/P-23` | `2c05170` | `2c051700df4fbd78b8549a3099963efcbeb98be2` | 是 | `b902e9b` | 0 |
| 5 | `deliver/P-24` | `6f5dab1` | `6f5dab135a761a0ff2357ee92c2ae3e4a31a4a82` | 是 | `06c439b` | 0 |
| 6 | `deliver/P-25` | `5160033` | `516003327cf91d1aaa8d676f1ea1182e39ced552` | 是 | `3c11dc0` | 0 |
| 7 | `deliver/P-26` | `7d648fd` | `7d648fdd27c05fd797eb5e00459582bce9ba785e` | 是 | `dc5aa2c` | 0 |
| 8 | `deliver/P-27` | `402dd17` | `402dd177a6ff3cedba8ad616e9b79c62e2e684d3` | 是 | `8fe537f` | 0 |
| 9 | `deliver/P-28` | `b6f4458` | `b6f4458a7f02cc73ee90a759a984a3e4bda94163` | 是 | `dea9e6a` | 0 |
| 10 | `deliver/P-29` | `504f901` | `504f90169f1d45ab67b6a7e29e81a9bcfb42b40c` | 是 | `5a42fd9` | 0 |

### 1.1 冲突与口径处理

- 10 次 `git merge --no-ff` 全部自动合并成功；合并后对源码、`docs/handoff/REPORT_*.md`、`docs/packaging/P-2*.md`、`docs/review/P-20` 严格检索 `<<<<<<< / ======= / >>>>>>>` 标记，命中 0。
- **源码以集成分支为准**：八条物料分支从 `56e379d` 重建时各自带有一处 `index.html` 与 `package.json` 版本号改动（`0.2.1 → 0.3.0`），与当前集成分支已有内容完全相同，合并结果无变化；合并树相对基线 `1b41295` 的非 docs/deliver 改动仅有 A-26F 的 4 个文件：`src/scenes.js`、`sw.js`、`scripts/sim-endings.mjs`、`scripts/test-probe-html.mjs`。`index.html`、`package.json`、`src/life.js`、`src/data_*.js`、`src/data_ledger*.js` 均未被物料分支覆盖，版本号保持 `0.3.0` 未改。
- **重复文件去重**：八条物料分支共享的 `docs/handoff/DISPATCH_W5_VISIBLE.md`、`docs/handoff/LEAD_NOTES.md` 与集成侧为同一 blob（内容一致，合并为 no-op）；共享的 28 张 `docs/review/P-20/*.png`、`screenshots.tsv` 与 3 个工具脚本在各分支中为同一 blob，合并树只保留一份。
- **权威口径统一**：物料文档（P-20/P-23/P-24/P-25/P-26/P-27/P-28/P-29 的 `REPORT_P-*.md` 与 `docs/packaging/P-*.md`）中对外内容数字均已采用当前集成权威口径：**事件 637 / 心事 265 / 人物 44 / 开篇 42 / 回响 46 / 图鉴 244（去重 190）/ `data_*.js` 中文字符 261,185**；未发现残留旧口径数字（P-22 中 `588/282` 等属既有历史对照说明，非本次八条物料新增文件）。运行 `python3 docs/review/P-20/tools/check-w5-packaging.py`：`P-20 shots: 28 valid / 28 found (expect 28)`、`files checked: 16 issues: 0`、exit 0。物料内容本身完整保留。

## 2. 门禁结果（合并树，原始日志 `/tmp/LX-INT18/gates/`）

| # | 门禁 | 退出码 | 结果摘要 |
|---:|---|---:|---|
| 1 | `node --check` 全量（`git ls-files '*.js' '*.mjs' '*.cjs'`） | 0 | `checked=734 ok=734 fail=0` |
| 2 | `validate-content` | 0 | `ERROR 0 · WARN 2`（既有 WARN：EVENTS 标题重复「丹房起火」；`LEDGER_RETURNS.med` 第一幕仅 1 个第二笔选项） |
| 3 | `test-first-hour` | 0 | `PASS 88 · FAIL 0 · WARN 1` |
| 4 | `test-endings` | 0 | `99 PASS / 0 FAIL` |
| 5 | `test-probe-html` | 0 | `6 PASS / 0 FAIL`（dungeon.html 60B 切块识别已发布、无目标标题、404、网络失败、超 64KB、超时兜底） |
| 6 | `test-save` | 0 | `15 PASS / 0 FAIL` |
| 7 | `test-breaking` | 0 | `108 PASS / 0 FAIL`（40 世：尝试 231 / 成功 128 / 失败 103；终境 0/1/6/17/16；终年 197–441） |
| 8 | `test-goals` | 0 | `PASS 41 · FAIL 0`（五幕目标验收通过） |
| 9 | `test-yujian` | 0 | `J-01 云游接入：PASS 39 · FAIL 0` |
| 10 | `test-risk` | 0 | `97 PASS / 0 FAIL`（40 世无死锁 / 无非法状态，终年 95–138） |
| 11 | `check-chain` | 0 | `OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）` |

关键输出摘录：

```text
node-check       checked=734 ok=734 fail=0
validate-content 汇总：ERROR 0 · WARN 2 / 全绿：内容校验通过（退出码 0）
test-first-hour  PASS 88 · FAIL 0 · WARN 1
test-endings     ===== 99 PASS / 0 FAIL =====
test-probe-html  6 PASS / 0 FAIL
test-save        ===== 15 PASS / 0 FAIL =====
test-breaking    ===== 108 PASS / 0 FAIL =====
test-goals       PASS 41 · FAIL 0 / 五幕目标验收通过。
test-yujian      J-01 云游接入：PASS 39 · FAIL 0
test-risk        ===== 97 PASS / 0 FAIL =====
check-chain      OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）
```

## 3. 四步构建 + `release:check`（全 exit 0，日志 `/tmp/LX-INT18/build/`）

环境：Node v22.23.4 / npm 10.9.9。

| 步骤 | 命令 | 退出码 | 结果摘要 |
|---:|---|---:|---|
| 1 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci` | 0 | `added 423 packages in 7s` |
| 2 | `npx vite build` | 0 | `✓ built in 383ms`；15 modules transformed；`assets/index-BDNFBykS.js` 72.62 kB、`assets/index-C8bpnKBU.css` 52.79 kB、`assets/gate-lite-CvrmtZB1.webp` 163.73 kB |
| 3 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all` | 0 | 子页全部产出；`清理未引用场景 PNG 15 个 · 21.38 MB` |
| 4 | `npm run release:check` | 0 | **33 PASS / 0 FAIL**（`全部通过`） |

- dist 统计：**151 个文件 / 34,402,688 B**（32.81 MiB）。

## 4. 可玩包 `lingxu-playable.zip`

- 路径：`/workspace/lingxu-playable.zip`
- 字节数：**20,659,826 B**（19.70 MiB）
- 文件数：**152 个文件**（151 个 `dist/` 运行文件 + `START.md`；`unzip -l` 条目 166 含目录）
- SHA256：`6748e687440c718d4c5deb37eca0824c5a099055bcd69d0097f992f1e8ff48b1`
- 结构：顶层 `lingxu-playable/`，含 `START.md` + `dist/`；不含源码、`.git`、`node_modules`、source map、锁文件、token/keystore。
- 校验：`unzip -t` → `No errors detected in compressed data`；解压后 `dist/` 与工作区 `dist/` 逐字节一致（`diff -rq` 0 差异）。
- `START.md` 已按 LX-INT18 / `v0.3.0` 口径更新（启动说明、存档说明、本版合入清单与权威口径数字）。

## 5. `git ls-remote` 证明（合并前）

使用临时 `GIT_ASKPASS`（PAT 未写入 remote URL、报告或日志）：

```text
080fc9919d76fdcef44a4e191a74c22ebf3f8cf6	refs/heads/deliver/A-26F
f9acfe4bd64da32962956fc33ff8018c9350584f	refs/heads/deliver/GATE-040
22258a66e60451f2ca25f16c22ea95e16fffd734	refs/heads/deliver/P-20
2c051700df4fbd78b8549a3099963efcbeb98be2	refs/heads/deliver/P-23
6f5dab135a761a0ff2357ee92c2ae3e4a31a4a82	refs/heads/deliver/P-24
516003327cf91d1aaa8d676f1ea1182e39ced552	refs/heads/deliver/P-25
7d648fdd27c05fd797eb5e00459582bce9ba785e	refs/heads/deliver/P-26
402dd177a6ff3cedba8ad616e9b79c62e2e684d3	refs/heads/deliver/P-27
b6f4458a7f02cc73ee90a759a984a3e4bda94163	refs/heads/deliver/P-28
504f90169f1d45ab67b6a7e29e81a9bcfb42b40c	refs/heads/deliver/P-29
1b4129572ae74523905ade29e45b7f68189b0ee3	refs/heads/lingxu/integration
```

## 6. 推送状态

**push 成功**（非 force、未推 `main`、未改版本号；token 仅通过临时 `GIT_ASKPASS` 进程环境提供，未落盘、未写入 remote URL / commit message / 报告 / 日志）。执行：

```text
git push origin refs/heads/lingxu/integration:refs/heads/lingxu/integration
To https://github.com/Hangee-AI/xiuxian-assist.git
   1b41295..83562d7  lingxu/integration -> lingxu/integration
```

推送后 `git ls-remote` 证明：

```text
83562d7812ca63486ef0bfdc4083d10b57913106	refs/heads/lingxu/integration
```

> 说明：上表为合流 + 报告提交 `83562d7` 推送后的实测输出；本报告 §6 的回填更新会形成紧随其后的提交并推送到同一分支，最终 HEAD 以再次执行 `git ls-remote` 为准。未遇 403，未生成 bundle。
