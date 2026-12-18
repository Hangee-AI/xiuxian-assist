# REPORT W7-G1 · 交付纪律审计（46 卡）

> 2026-12-19 · W7-G1（P0，G 工程/门禁/合规轨）· 基线 `lingxu/integration@b00c2f2ad20a457cfb8b04ab4b866f9c2c46b845`
> 派单原文：`main@b348172` 的 `docs/handoff/DISPATCH_W7_BRILLIANT.md` §3 W7-G1 / §5；口径：`docs/handoff/RULINGS_2026-12-18.md`（含 R-18-08）
> 交付分支：`deliver/W7-G1`；交付目录：`deliver/W7-G1/`；证据：`docs/review/w7/G1/`
> **碰热文件：无**。本卡只新增本报告与 `docs/review/w7/G1/**`（纯只读审计，不改源码/门禁/数据/路由/存档 key）。

## 0. 给用户的三行话 / 结论

- 核了：46 张卡逐卡核对**分支名、基线、报告位置、证据目录、是否误推 integration/main、是否 force、token 是否落盘、热文件是否标注、已推 hash 是否真实**；只读远端与本地 `git fetch --filter=blob:none` 引用，未 clone 大文件、未改任何卡内容。
- 结果：**38/46 有远端交付分支**（34 个 `deliver/W7-*` + 4 个 `assistant/W7-*`），38/38 均有 `docs/handoff/REPORT_W7-<id>.md` 与 `docs/review/w7/<id>/`（证据 8–116 个文件）；**17 张已合入 integration**（16 个分支合并 + A5 经 bundle 补合 `2729edd`），22 张待 lead 合并；**6 张未交付**：`W7-A7 / W7-E3 / W7-G5`（P0）+ `W7-F6 / W7-G3 / W7-G4`（P1，可按派单延 1.0.1）。
- 纪律面：**未发现误推 integration/main、未发现 force、未发现 token/凭据落盘、未发现「声称已推但远端不符」**；发现的问题集中在 P1（B5 夹带 B1 素材、B6/E2 分支名、D7 夹带 D2 合并、3 张 P0 未交付）与 P2（报告回执/热文件标注/node --check 记录/pycache 等，逐项指名归属卡，见 §4）。

## 1. 范围、基线与只读操作

- 基线：`origin/lingxu/integration` = `b00c2f2ad20a457cfb8b04ab4b866f9c2c46b845`（与任务一致）。
- 派单/口径：`main` 当前 `60b7e3a`；`b348172` 为 `origin/main` 祖先（已读 `DISPATCH_W7_BRILLIANT.md` 与 `RULINGS_2026-12-18.md`）。
- 引用抓取：`git fetch --filter=blob:none --no-tags origin` 仅抓 `main`、`lingxu/integration`、`deliver/W7-*`、`assistant/W7-*`；未拉全量大文件。
- 规则：**只核不改**；本卡不 push `integration`/`main`、不 force；token 仅经临时 `GIT_ASKPASS`（Username→`x-access-token`，Password→token；先清 `credential.helper`），未写入任何文件/报告/`.git/config`/日志，脚本用后删除。

## 2. 逐项命令、退出码与结论

| # | 审计项 | 命令（原始输出见 `docs/review/w7/G1/`） | 退出码 | 结论 |
|---:|---|---|---:|---|
| 1 | 远端 W7 分支快照 | `git -c credential.helper= ls-remote --heads origin 'refs/heads/deliver/W7-*' 'refs/heads/assistant/W7-*' 'refs/heads/lingxu/integration' 'refs/heads/main'` | 0 | `ls-remote-before-g1-push.txt`：`deliver/W7-*` 34 条 + `assistant/W7-*` 4 条；integration=`b00c2f2`；main=`60b7e3a`；`deliver/W7-A5` 无输出（远端无分支） |
| 2 | 逐卡矩阵/基线/报告/证据 | `python3 docs/review/w7/G1/tools/audit_w7_g1.py` | 0 | 38/38 分支均在 integration first-parent 基线上（`2d1fa4f`/`d769fbb`/`b00c2f2`）；38/38 分支有报告+证据；堆叠 3 张 `A4/C2/D7`（见 §3/§4） |
| 3 | 报告位置 | `git ls-tree -r --name-only origin/<branch> -- docs/handoff/REPORT_W7-<id>.md`（矩阵汇总） | 0 | 38/38 分支报告路径准确；已合入的 16 分支 + A5 报告均在 integration 同源存在；无错目录/大小写 |
| 4 | 证据齐全 | `git ls-tree -r --name-only origin/<branch> -- docs/review/w7/<id>` | 0 | 38/38 分支证据目录存在且非空（8–116 文件）；A5 在 integration 有 65 个证据文件 + 报告；引用路径抽查仅 `w7-e1..e30`/`<key>`/`<id>` 占位符未误报 |
| 5 | 误推 integration | `git log --first-parent --no-merges --format='%h %ad %an %s' --date=short 2d1fa4f..origin/lingxu/integration` | 0 | 仅 4 条 lead 提交（`9bf325b`/`fc6abfb`/`d769fbb`/`b00c2f2`）；feature 提交全部经 `--no-ff` 合并（17 个 merge，含 A5 `2729edd`），无卡直接提交 integration |
| 6 | 误推 main | `git log --format='%h %ad %an %s' --date=short b348172..origin/main`；`git ls-tree -r --name-only origin/main -- docs/handoff/REPORT_W7-* docs/review/w7` | 0 | main 仅 5 条 lead/codebuddy docs/release 提交；main 树无 W7 报告/证据；38/38 分支均非 main 祖先（`git merge-base --is-ancestor` 0 个 rc=0） |
| 7 | force 检查 | 扫描 38 分支变更 blob 789 个 + 39 报告中的 `git push ... (--force|force-with-lease|-f)`/强制推送；分支历史线性 | 0 | 0 命中；38/38 分支为 feat+可选 docs 回填线性提交；报告全部声明未 force（证据 `force-audit.txt`） |
| 8 | token/凭据落盘 | 扫描 707 文本 blob + 82 SVG + 39 报告 + 663 commit message + 38 分支文件名 + remote/config | 0 | 0 命中；remote URL 为无凭据 HTTPS；local config 无 credential.helper；`token-scan.txt` |
| 9 | 不实报（已推 hash） | 提取报告 7–40 位 hash，`git rev-parse --verify <h>^{commit}` + `git merge-base --is-ancestor <h> origin/<branch>`；ls-remote vs origin 引用对比 | 0 | 49 个本分支/local 提交 hash 全部解析且为 tip/祖先，**0 problem**；38/38 远端 tip 与 ls-remote 一致；未发现「已推但远端无分支/不符」；缺口仅回执未回填（§4 P2） |
| 10 | 热点文件标注 | 对比 38 分支 `diff base..tip` 与报告顶部/正文；见 `card-matrix.tsv` `hot_*` 列 | 0 | 触达热文件的分支中，报告顶部未标（或全文未提）：`B2/B4/C1/C2/C4/F4/E6`（P2，§4）；其余如 A1/A2/A3/A4/A6/D1–D7/E1/E2/E4/E5/E7 已标注或文件行号齐全 |
| 11 | A5 事故核对 | `git ls-remote ... refs/heads/deliver/W7-A5`；`git cat-file -t 93eeb5a`；`git merge-base --is-ancestor 93eeb5a origin/lingxu/integration`；`git show --no-patch 2729edd` | 0 | 远端无 `deliver/W7-A5`；bundle 提交 `93eeb5a` 已由 `2729edd`（父 `d769fbb`+`93eeb5a`）合入 integration；A5 报告/证据/交付目录均已入 integration；见 `a5-incident-audit.txt` |
| 12 | 本卡自检 | `node --check scripts/release-check.mjs scripts/validate-content.mjs` | 0 | 通过（本卡未改 JS；`g1-selftest.txt`）；`git diff b00c2f2 --name-only` 仅新增 docs 报告/证据（见 §8） |

## 3. 逐卡矩阵（46 卡）

完整字段（含 tip sha、报告/证据数量、推送回执分类、热文件触达）见 `docs/review/w7/G1/card-matrix.tsv`；下表为摘要（`报告/证据` 列：`Y`=分支内、`I`=integration 内、`N`=无）：

| 卡 | 优先级 | 分支 | 基线 | 状态 | 报告/证据 | 问题 |
|---|---|---|---|---|---|---|
| W7-A1 | P0 | `assistant/W7-A1` | 2d1fa4f | 已合 integration | Y/Y | — |
| W7-A2 | P0 | `deliver/W7-A2` | 2d1fa4f | 已合 integration | Y/Y | P2: 报告无 node --check 记录; P2: 报告称 push 成功但无 ls-remote hash/回执 |
| W7-A3 | P0 | `deliver/W7-A3` | 2d1fa4f | 已合 integration | Y/Y | — |
| W7-A4 | P1 | `deliver/W7-A4` | 2d1fa4f | 已合 integration | Y/Y | P2: 基分支为 deliver/W7-A2（夹带 A2 提交，报告已披露）; P2: 报告无 node --check 记录 |
| W7-A5 | P1 | `(bundle->2729edd)` | 2d1fa4f | 已合 (2729edd) | N/I:65 | P2(已闭环): 远端无 deliver/W7-A5 分支；经 bundle 取回 commit 93eeb5a 已由 2729edd 合入 integration |
| W7-A6 | P0 | `deliver/W7-A6` | d769fbb | 已交付待合 | Y/Y | — |
| W7-A7 | P0 | `—` | — | 未交付 | N/N | P0: 未交付（无分支/报告/证据，未合入） |
| W7-B1 | P0 | `deliver/W7-B1` | 2d1fa4f | 已合 integration | Y/Y | — |
| W7-B2 | P0 | `deliver/W7-B2` | 2d1fa4f | 已合 integration | Y/Y | P2: 报告无推送回执/ls-remote hash; P2: 热文件 src/scenes.js 仅正文备注、顶部未标注; P2: deliver/W7-B2/__pycache__ 2 个 .pyc 入库（已进 integration） |
| W7-B3 | P0 | `deliver/W7-B3` | 2d1fa4f | 已合 integration | Y/Y | P2: 报告无推送回执/ls-remote hash |
| W7-B4 | P1 | `deliver/W7-B4` | 2d1fa4f | 已合 integration | Y/Y | P2: 报告无推送回执/ls-remote hash; P2: 触及 scenes.html/src/scenes.js 但报告未标热文件 |
| W7-B5 | P0 | `deliver/W7-B5` | 2d1fa4f | 已交付待合 | Y/Y | P1: 分支新增 12 个与 deliver/W7-B1 同 blob 的 key art 文件，与报告「未改 B1 文件」不符; P2: 报告无推送回执/ls-remote hash |
| W7-B6 | P1 | `assistant/W7-B6` | 2d1fa4f | 已交付待合 | Y/Y | P1: 分支名 assistant/W7-B6 非 deliver/W7-B6（未合入）; P2: 报告无推送回执/ls-remote hash |
| W7-B7 | P1 | `deliver/W7-B7` | d769fbb | 已交付待合 | Y/Y | — |
| W7-B8 | P0 | `deliver/W7-B8` | d769fbb | 已交付待合 | Y/Y | — |
| W7-C1 | P0 | `deliver/W7-C1` | 2d1fa4f | 已合 integration | Y/Y | P2: 报告无推送回执/ls-remote hash; P2: 触及 src/main.js 未标热文件 |
| W7-C2 | P0 | `deliver/W7-C2` | 2d1fa4f | 已合 integration | Y/Y | P2: 基分支为 deliver/W7-C1（夹带 C1 提交，报告已披露）; P2: 报告无推送回执/ls-remote hash; P2: 触及 src/scenes.js/src/main.js 但报告未标热文件 |
| W7-C3 | P1 | `deliver/W7-C3` | 2d1fa4f | 已合 integration | Y/Y | P2: 仅有短 hash、无 ls-remote 原始回执 |
| W7-C4 | P1 | `deliver/W7-C4` | d769fbb | 已交付待合 | Y/Y | P2: 报告仅有短 hash、无 ls-remote 原始回执; P2: 触及 scenes.html/src/scenes.js 但报告未标热文件 |
| W7-C5 | P1 | `deliver/W7-C5` | d769fbb | 已交付待合 | Y/Y | P2: 报告仅有短 hash、无 ls-remote 原始回执 |
| W7-D1 | P0 | `deliver/W7-D1` | 2d1fa4f | 已合 integration | Y/Y | — |
| W7-D2 | P1 | `deliver/W7-D2` | d769fbb | 已交付待合 | Y/Y | — |
| W7-D3 | P1 | `deliver/W7-D3` | 2d1fa4f | 已合 integration | Y/Y | — |
| W7-D4 | P1 | `deliver/W7-D4` | d769fbb | 已交付待合 | Y/Y | — |
| W7-D5 | P0 | `deliver/W7-D5` | 2d1fa4f | 已合 integration | Y/Y | P2: 报告本身无推送回执，hash/ls-remote 记录在 deliver/W7-D5/HANDOFF.txt |
| W7-D6 | P1 | `deliver/W7-D6` | d769fbb | 已交付待合 | Y/Y | P2: 新增 docs/review/w7/D6/__pycache__/capture.cpython-313.pyc |
| W7-D7 | P0 | `deliver/W7-D7` | b00c2f2 | 已交付待合 | Y/Y | P1: 分支含前置合并 commit 46bbd61（deliver/W7-D2）及 D2 改动，非纯 integration 基线 |
| W7-E1 | P0 | `assistant/W7-E1` | 2d1fa4f | 已合 integration | Y/Y | P2: 分支名 assistant/W7-E1 非 deliver/W7-E1（已合） |
| W7-E2 | P0 | `assistant/W7-E2` | b00c2f2 | 已交付待合 | Y/Y | P1: 分支名 assistant/W7-E2 非 deliver/W7-E2（未合） |
| W7-E3 | P0 | `—` | — | 未交付 | N/N | P0: 未交付（无分支/报告/证据，未合入） |
| W7-E4 | P1 | `deliver/W7-E4` | 2d1fa4f | 已交付待合 | Y/Y | — |
| W7-E5 | P1 | `deliver/W7-E5` | d769fbb | 已交付待合 | Y/Y | — |
| W7-E6 | P1 | `deliver/W7-E6` | d769fbb | 已交付待合 | Y/Y | P2: 触及 src/life.js 但报告未标热文件 |
| W7-E7 | P1 | `deliver/W7-E7` | b00c2f2 | 已交付待合 | Y/Y | — |
| W7-F1 | P0 | `deliver/W7-F1` | 2d1fa4f | 已交付待合 | Y/Y | P2: 报告无推送回执/ls-remote hash; P2: 报告无 node --check 记录 |
| W7-F2 | P0 | `deliver/W7-F2` | 2d1fa4f | 已交付待合 | Y/Y | — |
| W7-F3 | P1 | `deliver/W7-F3` | d769fbb | 已交付待合 | Y/Y | P2: 报告无 node --check 记录 |
| W7-F4 | P0 | `deliver/W7-F4` | 2d1fa4f | 已合 integration | Y/Y | P2: 触及 index.html/src/main.js/src/scenes.js 但报告未标热文件 |
| W7-F5 | P0 | `deliver/W7-F5` | d769fbb | 已交付待合 | Y/Y | — |
| W7-F6 | P1 | `—` | — | 未交付 | N/N | P1: 未交付（无分支/报告/证据，未合入；P1 可延 1.0.1） |
| W7-F7 | P0 | `deliver/W7-F7` | d769fbb | 已交付待合 | Y/Y | P2: 报告无 node --check 记录 |
| W7-G1 | P0 | `—` | — | 未交付 | N/N | 本卡：审计交付 |
| W7-G2 | P0 | `deliver/W7-G2` | d769fbb | 已交付待合 | Y/Y | — |
| W7-G3 | P1 | `—` | — | 未交付 | N/N | P1: 未交付（无分支/报告/证据，未合入；P1 可延 1.0.1） |
| W7-G4 | P1 | `—` | — | 未交付 | N/N | P1: 未交付（无分支/报告/证据，未合入；P1 可延 1.0.1） |
| W7-G5 | P0 | `—` | — | 未交付 | N/N | P0: 未交付（无分支/报告/证据，未合入） |

- 状态统计：已合 integration **17**（含 A5）｜已交付待合 **22**｜未交付 **6**（不含本卡 G1）｜本卡 G1 本分支交付。
- 基线偏差：`A4`（基于 `deliver/W7-A2@ed3f7f1`，夹带 A2 提交 `f5fc923`/`ed3f7f1`，报告 L43 已披露）；`C2`（基于 `deliver/W7-C1@4170b23`，夹带 C1 提交 `4170b23`，报告 L3 已披露）；`D7`（基于 `b00c2f2` 并先合并 `deliver/W7-D2`：merge `46bbd61`，报告 L10 已披露）。
- 分支名偏差：`assistant/W7-A1`、`assistant/W7-B6`、`assistant/W7-E1`、`assistant/W7-E2`（其余 34 个均为 `deliver/W7-<id>`）。

## 4. 问题分级（P0 / P1 / P2，按归属卡）

### P0（阻断放行，需立即补齐）

| 归属卡 | 问题 | 证据/核对 |
|---|---|---|
| **W7-A7** [P0] | 未交付：无 `deliver/W7-A7`/`assistant/W7-A7` 分支、无 `docs/handoff/REPORT_W7-A7.md`、无 `docs/review/w7/A7/`、未合入 integration | `ls-remote` 无输出；矩阵 branch=— report=0 evidence=0；`audit-tool-run.log` |
| **W7-E3** [P0] | 同上（心事叫住率 ≥70% 卡未交付） | 同上 |
| **W7-G5** [P0] | 同上（合规收口卡未交付） | 同上 |

> 说明：本卡 W7-G1 自身由本分支交付，不计入未交付。

### P1（合流前/1.0 前需 lead 确认或处理；不含可延到 1.0.1 的项）

| 归属卡 | 问题 | 事实/证据 |
|---|---|---|
| **W7-B5** | 分支夹带 B1 素材：`deliver/W7-B5` 相对 `2d1fa4f` 新增 12 个 `public/assets/art/w7/keyart-*`，blob 与 `deliver/W7-B1` 逐字节相同（如 backhill/title/yujian 16x9+9x16 jpg/webp），但报告 L5/L147 写「未改 B1 文件/素材」 | `git diff --name-status 2d1fa4f origin/deliver/W7-B5 -- public/assets/art/w7`；逐文件 `git rev-parse` blob 对比；B1 已在 integration（`96be130`），B5 合流需避免重复计数/文件归属混乱 |
| **W7-B6** | 分支名为 `assistant/W7-B6`，非派单 `deliver/W7-B6`（未合入，lead 合并清单若只扫 `deliver/W7-*` 会漏） | `ls-remote`；`audit_w7_g1.py` `ASSISTANT_BRANCHES=A1,B6,E1,E2` |
| **W7-E2** | 分支名为 `assistant/W7-E2`，非 `deliver/W7-E2`（P0 卡，未合入） | 同上 |
| **W7-D7** | 分支不是纯 integration 基线：含前置合并 commit `46bbd61`（`Merge deliver/W7-D2`）及 D2 改动（`02fe400` 等），报告 L10 已披露 | `git log --format='%h %s' origin/deliver/W7-D7`；`branch-base-audit.txt`；合流需按 D2→D7 顺序/避免重复合入 |
| **W7-F6 / W7-G3 / W7-G4** [P1] | 未交付：无分支/报告/证据、未合入（按 DISPATCH §4 时间不够时 P1 可延到 1.0.1，需 lead 明确延后） | `ls-remote` 无输出；矩阵 branch=— |

### P2（不影响当前合流正确性，建议收口/回填）

| 归属卡 | 问题 | 证据/核对 |
|---|---|---|
| **W7-A1 / W7-E1** | 分支名 `assistant/W7-*` 非 `deliver/W7-*`（已由 lead 合入：A1 `a826d40`、E1 `b990353`，报告如实写明分支名，非隐瞒） | `ls-remote`；矩阵 |
| **W7-A4 / W7-C2** | 基于其它卡分支而非 integration（A4←A2、C2←C1，报告已披露）；lead 已按 A2→A4 / C1→C2 顺序合并，当前无冲突 | `branch-base-audit.txt`；INT23 报告 §1 注记 A4 |
| **W7-A5** | 远端无 `deliver/W7-A5` 分支（bundle-only 事故遗留）；但 `93eeb5a` 已由 `2729edd` 合入，报告/证据/交付目录齐全；已闭环 | `a5-incident-audit.txt`；INT24 报告 |
| **推送回执缺失**：**A2、B2、B3、B4、B5、B6、C1、C2、F1** | 报告未写 ls-remote hash / 推送回执；实际远端分支存在且 tip 与本地一致（38/38 一致），**不是不实报** | `push-claims-audit.txt`；各报告尾部无线推送段 |
| **回执不完整（仅短 hash，无 ls-remote 原始输出）**：**C3、C4、C5** | 报告写「已推送成功 + 远端 @ 短 hash」，但未附 `ls-remote` 原始输出 | `push-claims-audit.txt` |
| **D5** | 报告本身无推送回执，hash/ls-remote 记录在 `deliver/W7-D5/HANDOFF.txt`（`534e62d` 一致），可补一句指针 | `push-claims-audit.txt` |
| **热文件标注缺失**：**B2、B4、C1、C2、C4、F4、E6** | 触及热文件（`scenes.html`/`src/scenes.js`/`src/life.js`/`src/main.js`/`index.html`）但报告顶部未写「碰热文件」（B2 仅 §已知限制正文提及）；文件+行号大多仍在，属标注纪律缺漏 | `card-matrix.tsv` hot 列；各报告头部 |
| **`node --check` 记录缺失**：**A2、A4、B5、F1、F3、F7** | 报告未写 `node --check`（A2/A4/B5 有自跑 test/验收，但缺语法自检记录；F1/F3/F7 无 JS 改动） | 报告全文 grep `node --check` 0 命中；`card-matrix.tsv` nc 列 |
| **pycache 入库**：**B2、D6** | B2 提交含 `deliver/W7-B2/__pycache__/process_w7_b2.cpython-313.pyc`、`verify_w7_b2.cpython-313.pyc`（已随 B2 合入 integration）；D6 分支含 `docs/review/w7/D6/__pycache__/capture.cpython-313.pyc` | `git ls-tree -r` 文件名扫描；`git ls-tree origin/lingxu/integration \| grep __pycache__` |
| **W7-B2**（附） | 热文件 `src/scenes.js` 仅在报告 §已知限制 L219 提及为多卡共用热文件，未在顶部「碰热文件」标注（与上表合并计） | 报告 L219 |

> 未列为问题的项：所有 38 分支报告路径/证据目录齐全；分支基线均在 integration 链上；A6/D7/E2/E4–E7/F1–F7/G2 等已交分支的报告/证据均存在（其中未合入属 lead 待合并事项，不是交付纪律问题）。未发现任何卡修改 `main`/`integration` 或提交凭据。

## 5. 热点文件标注专项（按 W7 §4 两条单写 lane + 合流热文件）

- 触达热文件的分支共 24 个（`src/life.js` / `src/scenes.js` / `scenes.html` / `src/main.js` / `index.html`）。
- 报告顶部有「碰热文件/热文件」标注：A1、A2、A3、A4、A5、A6、B5、C5、D1、D2、D3、D4、D5、D6、D7、E1、E2、E4、E5、E7（及 B3/C3 正文说明顶部已加标注段）；**缺失**：B2、B4、C1、C2、C4、F4、E6（P2）。
- 定点声明：`src/life.js` 与 `src/scenes.js` 是派单单写 lane；本审计只核对「是否声明 + 是否列文件/行号」，未替 lead 重排合并顺序；A4/C2/D7 的堆叠基线已在 §4 标出。

## 6. 不实报与 A5 事故核对

- **hash 核对**：报告内 49 个本分支/local 提交 hash 全部可由 `git rev-parse --verify <h>^{commit}` 解析，且为对应分支 tip 或祖先（0 problem）；113 个其它分支/基线 tip 引用单列为交叉引用；外部记录 `d3b60f43…`（另一仓库 scenes.js sha1）、`2a80d3d`（另一仓库 main）、`ba9a590`（F7 本地 bare 演练提交）均按报告原文单列，不作为 W7 远端分支回执。
- **ls-remote 对照**：38/38 分支的远端 ref 与 `origin/*` 本地引用一致，0 mismatch；未发现报告引用了不存在的 W7 分支 commit。
- **A5 事故（真实参照）**：当前 `ls-remote refs/heads/deliver/W7-A5` 无输出；`git cat-file -t 93eeb5a` = commit；`git merge-base --is-ancestor 93eeb5a origin/lingxu/integration` exit 0；`2729edd` 父为 `d769fbb` + `93eeb5a`；integration 内 `REPORT_W7-A5.md` + `docs/review/w7/A5/` 65 文件 + `deliver/W7-A5/` 均存在。结论：**事故已由 INT24 补合闭环**；仅保留「远端无分支 ref」的 P2 可追溯性缺口，本次不重推、不 force、不重写历史。

## 7. 已知限制

- 本卡是**交付纪律审计**，不替代内容/性能/门禁验收：未在 38 个分支上逐卡重跑全部 test（只核对报告/证据记录与可解析 hash）；已合入 integration 的门禁以 lead `REPORT_INT23/INT24-A5` 与各卡报告为准。
- `force` 无法仅凭远端 reflog 证明历史从未发生；本次以「命令/证据扫描 + 分支线性提交 + 报告声明 + 远端 tip 一致」交叉判定未发现 force 证据。
- W7-A5 bundle 位于共享盘（`/trae/shared/.../W7-A5.bundle`），本审计按其已合入 integration 的 commit `93eeb5a` 与 `2729edd` 验证，未重新读取共享盘 bundle。
- 审计为 2026-12-19 时点快照；G1 自身推送后的最终 tip 见 §9，后续其他分支更新不改变本报告结论。

## 8. 是否影响既有门禁 / 自检

- **不影响**：本卡只新增 `docs/handoff/REPORT_W7-G1.md`、`docs/review/w7/G1/**`；不改 `src/**`、`scripts/**`、`package.json`、路由、存档 key、L-02 台账、发布树。
- 自检：`node --check scripts/release-check.mjs scripts/validate-content.mjs` → EXIT 0（`docs/review/w7/G1/g1-selftest.txt`）；`python3 docs/review/w7/G1/tools/audit_w7_g1.py` → EXIT 0（`audit-tool-run.log`）；无新增依赖、无素材、无凭据。
- 既有门禁预期不变：未触发 `build:all` / `release:check`；lead 合入本卡只需带文档/证据，不产生代码冲突。

## 9. 交付物与推送状态

- 分支：`deliver/W7-G1`（基于 `lingxu/integration@b00c2f2`），不 push `integration`/`main`，不 force。
- 交付：`deliver/W7-G1/`（本报告副本 + 证据索引/关键 TSV）、`docs/handoff/REPORT_W7-G1.md`、`docs/review/w7/G1/`（见 `README.md`）。
- 推送状态：本报告与证据提交后推送 `refs/heads/deliver/W7-G1`；最终 tip 与 ls-remote 回执见后续 docs 回填提交（不 force）。
