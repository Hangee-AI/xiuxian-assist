# REPORT W7-G1 · 交付纪律审计（46 卡）

> 2026-12-19 · W7-G1（P0，G 工程/门禁/合规轨）· 审计基线：`lingxu/integration@b00c2f2ad20a457cfb8b04ab4b866f9c2c46b845`（任务指定）；最终刷新时远端 integration 已经 lead LX-INT25 前进到 `1933538`
> 派单原文：`main@b348172` 的 `docs/handoff/DISPATCH_W7_BRILLIANT.md` §3 W7-G1 / §5；口径：`docs/handoff/RULINGS_2026-12-18.md`（含 R-18-08）
> 交付分支：`deliver/W7-G1`；交付目录：`deliver/W7-G1/`；证据：`docs/review/w7/G1/`
> **碰热文件：无**。本卡只新增本报告与 `docs/review/w7/G1/**`（纯只读审计，不改源码/门禁/数据/路由/存档 key）。

## 0. 给用户的三行话 / 结论

- 核了：46 张卡逐卡核对**分支名、基线、报告位置、证据目录、是否误推 integration/main、是否 force、token 是否落盘、热文件是否标注、已推 hash 是否真实**；全程只读远端与本地 `git fetch --filter=blob:none` 引用，未 clone 大文件、未改任何卡内容。
- 最终结果（含审计期间并发合入/新推分支的刷新快照）：**44 张卡有远端分支 + W7-A5 以 bundle 补合**；44/44 分支均有 `docs/handoff/REPORT_W7-<id>.md` 与 `docs/review/w7/<id>/`（证据 8–116 文件）；**39 张已合入 integration**（16 支 + A5 `2729edd` + LX-INT25 合入 22 支）；**6 张已交待 lead 合并**：`A6/A7/E3`（P0）+ `G1`（本卡）+ `G3/G4`（P1）；**未交付 1 张：`W7-F6`（P1，按派单可延 1.0.1）**。
- 纪律面：**未发现误推 integration/main、未发现 W7 卡 force、未发现 token/凭据落盘、未发现「声称已推但远端不符」**；P0 无缺交付；P1 仅 `F6` 未交付；其余为 P2（热文件标注/推送回执/node --check 记录/pycache/分支名与堆叠基线等，逐项指名归属卡，见 §4）。

## 1. 范围、基线与并发快照说明

- 基线：任务指定 `origin/lingxu/integration` = `b00c2f2ad20a457cfb8b04ab4b866f9c2c46b845`。审计开始时远端确为该 hash；审计期间 lead 推送 **LX-INT25**（合入波 2 多个分支）到 `19335383fdb61366472671c855639a2c9023ece4`，同时新推 `A7/E3/G3/G4/G5`、`B8F/V1`、`G1` 等分支。本报告以**最终刷新快照**为准，保留初次快照（`ls-remote-before-g1-push.txt`）与最终快照（`ls-remote-final.txt`）。
- 派单/口径：`main` 当前 `60b7e3a`；`b348172` 为 `origin/main` 祖先（已读 `DISPATCH_W7_BRILLIANT.md` 与 `RULINGS_2026-12-18.md`）。
- 引用抓取：`git fetch --filter=blob:none --no-tags origin` 仅抓 `main`、`lingxu/integration`、`deliver/W7-*`、`assistant/W7-*`；未拉全量大文件。
- 规则：**只核不改**；本卡不 push `integration`/`main`、不 force；token 仅经临时 `GIT_ASKPASS`（Username→`x-access-token`，Password→token；先清 `credential.helper`），未写入任何文件/报告/`.git/config`/日志，脚本用后删除。

## 2. 逐项命令、退出码与结论

| # | 审计项 | 命令（原始输出见 `docs/review/w7/G1/`） | 退出码 | 结论 |
|---:|---|---|---:|---|
| 1 | 远端 W7 分支快照 | `git -c credential.helper= ls-remote --heads origin 'refs/heads/deliver/W7-*' 'refs/heads/assistant/W7-*' 'refs/heads/lingxu/integration' 'refs/heads/main'` | 0 | `ls-remote-final.txt`：W7 共 46 个远端分支（42 个 `deliver/W7-*` 含 2 个非卡表分支 B8F/V1 + 4 个 `assistant/W7-*`）；integration=`1933538`；main=`60b7e3a`；`deliver/W7-A5` 无输出 |
| 2 | 逐卡矩阵/基线/报告/证据 | `python3 docs/review/w7/G1/tools/audit_w7_g1.py` | 0 | `audit-tool-run.log`：`existing_branches=44`；`report_or_evidence_missing=[]`；44/44 基线在 integration first-parent 链上（2d1fa4f/d769fbb/b00c2f2）；`MISSING_CARDS=F6`；堆叠 `A4/C2/D7`；`ASSISTANT_BRANCHES=A1,B6,E1,E2` |
| 3 | 报告位置 | `git ls-tree -r --name-only origin/<branch> -- docs/handoff/REPORT_W7-<id>.md`（矩阵汇总） | 0 | 44/44 分支报告路径准确；39 张已合卡（含 A5）报告均在 integration 同源存在；无错目录/大小写 |
| 4 | 证据齐全 | `git ls-tree -r --name-only origin/<branch> -- docs/review/w7/<id>` | 0 | 44/44 分支证据目录存在且非空（8–116 文件）；A5 在 integration 有 65 证据文件 + 报告；引用路径抽查仅占位符/通配符写法，无缺失 |
| 5 | 误推 integration | `git log --first-parent --no-merges --format='%h %ad %an %s' --date=short 2d1fa4f..origin/lingxu/integration`；`git log --first-parent --merges ...` | 0 | 非 merge 均为 lead 提交（INT23/24/25 的 fix/test/docs，无卡 feature 直推）；39 个 lead merge 包含全部合入卡（含 A5 `2729edd`） |
| 6 | 误推 main | `git log --format='%h %ad %an %s' --date=short b348172..origin/main`；`git ls-tree -r --name-only origin/main -- docs/handoff/REPORT_W7-* docs/review/w7` | 0 | main 仍 `60b7e3a`，仅 5 条 lead/codebuddy docs/release 提交；main 树无 W7 报告/证据；46/46 W7 分支均非 main 祖先（`ancestors_of_main=0`） |
| 7 | force 检查 | 扫描 46 分支变更 blob 934 个 + 47 报告中的 `git push ... (--force|force-with-lease|-f)`/强制推送；分支历史线性 | 0 | 无 W7 卡 force 推送证据；命中 3 处均已定性：B8F 的 `scripts/publish.sh` 为基线既有发布脚本 `git push -f ... HEAD:main`（B8F 未改 push 段）；另 2 处为 G1 审计报告/证据自述；`force-audit.txt` |
| 8 | token/凭据落盘 | 扫描 934 个变更文本/SVG blob + 47 份报告 + 663 commit message + 46 分支文件名 + remote/config | 0 | 全部 0 命中；remote URL 为无凭据 HTTPS；local config 无 credential.helper；`token-scan.txt` |
| 9 | 不实报（已推 hash） | 提取 47 份报告 7–40 位 hash，`git rev-parse --verify <h>^{commit}` + `git merge-base --is-ancestor <h> origin/<branch>`；ls-remote vs origin 引用对比 | 0 | 73 个本分支/local 提交 hash 全部解析且为 tip/祖先，**0 problem**；150 个其它分支/基线/合入/外部交叉引用单列；46/46 分支远端 tip 与 ls-remote 一致；未发现「已推但远端无分支/不符」；缺口仅回执未回填（§4 P2） |
| 10 | 热点文件标注 | 对比 44 分支 `diff base..tip` 与报告顶部/正文；见 `card-matrix.tsv` `hot_*` 列 | 0 | 触达热文件的分支中，报告顶部未标（或全文未提）：`B2/B4/C1/C2/C4/E6/F4`（P2，§4）；`E3` 报告头已写「顶部标注段/W7-E3 标注」；A7、A1/A2/A3/A4/A5/A6/D1–D7/E1/E2/E7/B5/C5 等已标注 |
| 11 | A5 事故核对 | `git ls-remote ... refs/heads/deliver/W7-A5`；`git cat-file -t 93eeb5a`；`git merge-base --is-ancestor 93eeb5a origin/lingxu/integration`；`git show --no-patch 2729edd` | 0 | 远端无 `deliver/W7-A5`；bundle 提交 `93eeb5a` 已由 `2729edd`（父 `d769fbb`+`93eeb5a`）合入 integration；A5 报告/证据/交付目录均已入 integration；见 `a5-incident-audit.txt` |
| 12 | 本卡自检 | `node --check scripts/release-check.mjs scripts/validate-content.mjs`；`python3 docs/review/w7/G1/tools/audit_w7_g1.py` | 0 | 均通过（`g1-selftest.txt` / `audit-tool-run.log`）；本卡未改 JS；仅新增 docs/交付镜像（见 §8） |

## 3. 逐卡矩阵（46 卡，最终刷新）

完整字段（tip sha、基线、堆叠、状态、报告/证据数量、回执分类、热文件触达）见 `docs/review/w7/G1/card-matrix.tsv`；下表为摘要（`报告/证据`：`Y`=分支内、`I`=integration 内、`N`=无）：

| 卡 | 优先级 | 分支 | 基线 | 状态 | 报告/证据 | 问题 |
|---|---|---|---|---|---|---|
| W7-A1 | P0 | `assistant/W7-A1` | 2d1fa4f | 已合 integration | Y/Y | — |
| W7-A2 | P0 | `deliver/W7-A2` | 2d1fa4f | 已合 integration | Y/Y | P2: 报告无 node --check 记录; P2: 报告称 push 成功但无 ls-remote hash/回执 |
| W7-A3 | P0 | `deliver/W7-A3` | 2d1fa4f | 已合 integration | Y/Y | — |
| W7-A4 | P1 | `deliver/W7-A4` | 2d1fa4f | 已合 integration | Y/Y | P2: 基分支为 deliver/W7-A2（夹带 A2 提交，报告已披露；已按序合入）; P2: 报告无 node --check 记录 |
| W7-A5 | P1 | `(bundle->2729edd)` | 2d1fa4f | 已合 integration (2729edd) | I/I:65 | P2(已闭环): 远端无 deliver/W7-A5；bundle 提交 93eeb5a 已由 2729edd 合入 integration |
| W7-A6 | P0 | `deliver/W7-A6` | d769fbb | 已交付待合 | Y/Y | — |
| W7-A7 | P0 | `deliver/W7-A7` | b00c2f2 | 已交付待合 | Y/Y | — |
| W7-B1 | P0 | `deliver/W7-B1` | 2d1fa4f | 已合 integration | Y/Y | — |
| W7-B2 | P0 | `deliver/W7-B2` | 2d1fa4f | 已合 integration | Y/Y | P2: 报告无推送回执/ls-remote hash; P2: 热文件 src/scenes.js 仅正文备注、顶部未标注; P2: deliver/W7-B2/__pycache__ 2 个 .pyc 入库（已进 integration） |
| W7-B3 | P0 | `deliver/W7-B3` | 2d1fa4f | 已合 integration | Y/Y | P2: 报告无推送回执/ls-remote hash |
| W7-B4 | P1 | `deliver/W7-B4` | 2d1fa4f | 已合 integration | Y/Y | P2: 报告无推送回执/ls-remote hash; P2: 触及 scenes.html/src/scenes.js 但报告未标热文件 |
| W7-B5 | P0 | `deliver/W7-B5` | 2d1fa4f | 已合 integration | Y/Y | P2(已合 6255f04): 分支新增 12 个与 deliver/W7-B1 同 blob 的 key art 文件，与报告「未改 B1 文件/素材」不符；内容一致无冲突; P2: 报告无推送回执/ls-remote hash |
| W7-B6 | P1 | `assistant/W7-B6` | 2d1fa4f | 已合 integration | Y/Y | P2: 分支名 assistant/W7-B6 非 deliver/W7-B6（已由 lead 于 9e7f56a 合入，报告如实写明）; P2: 报告无推送回执/ls-remote hash |
| W7-B7 | P1 | `deliver/W7-B7` | d769fbb | 已合 integration | Y/Y | — |
| W7-B8 | P0 | `deliver/W7-B8` | d769fbb | 已合 integration | Y/Y | — |
| W7-C1 | P0 | `deliver/W7-C1` | 2d1fa4f | 已合 integration | Y/Y | P2: 报告无推送回执/ls-remote hash; P2: 触及 src/main.js 未标热文件 |
| W7-C2 | P0 | `deliver/W7-C2` | 2d1fa4f | 已合 integration | Y/Y | P2: 基分支为 deliver/W7-C1（夹带 C1 提交，报告已披露；已按序合入）; P2: 报告无推送回执/ls-remote hash; P2: 触及 src/scenes.js/src/main.js 但报告未标热文件 |
| W7-C3 | P1 | `deliver/W7-C3` | 2d1fa4f | 已合 integration | Y/Y | P2: 仅有短 hash、无 ls-remote 原始回执 |
| W7-C4 | P1 | `deliver/W7-C4` | d769fbb | 已合 integration | Y/Y | P2: 报告仅有短 hash、无 ls-remote 原始回执; P2: 触及 scenes.html/src/scenes.js 但报告未标热文件 |
| W7-C5 | P1 | `deliver/W7-C5` | d769fbb | 已合 integration | Y/Y | P2: 报告仅有短 hash、无 ls-remote 原始回执 |
| W7-D1 | P0 | `deliver/W7-D1` | 2d1fa4f | 已合 integration | Y/Y | — |
| W7-D2 | P1 | `deliver/W7-D2` | d769fbb | 已合 integration | Y/Y | — |
| W7-D3 | P1 | `deliver/W7-D3` | 2d1fa4f | 已合 integration | Y/Y | — |
| W7-D4 | P1 | `deliver/W7-D4` | d769fbb | 已合 integration | Y/Y | — |
| W7-D5 | P0 | `deliver/W7-D5` | 2d1fa4f | 已合 integration | Y/Y | P2: 报告本身无推送回执，hash/ls-remote 记录在 deliver/W7-D5/HANDOFF.txt |
| W7-D6 | P1 | `deliver/W7-D6` | d769fbb | 已合 integration | Y/Y | P2: 新增 docs/review/w7/D6/__pycache__/capture.cpython-313.pyc（已进 integration） |
| W7-D7 | P0 | `deliver/W7-D7` | b00c2f2 | 已合 integration | Y/Y | P2(已合 53116f6): 分支含前置合并 commit 46bbd61（deliver/W7-D2）及 D2 改动，非纯 integration 基线；lead 按 D2→D7 顺序合入 |
| W7-E1 | P0 | `assistant/W7-E1` | 2d1fa4f | 已合 integration | Y/Y | P2: 分支名 assistant/W7-E1 非 deliver/W7-E1（已合 b990353，报告如实写明） |
| W7-E2 | P0 | `assistant/W7-E2` | b00c2f2 | 已合 integration | Y/Y | P2: 分支名 assistant/W7-E2 非 deliver/W7-E2（已合 f4992f8，报告如实写明） |
| W7-E3 | P0 | `deliver/W7-E3` | b00c2f2 | 已交付待合 | Y/Y | — |
| W7-E4 | P1 | `deliver/W7-E4` | 2d1fa4f | 已合 integration | Y/Y | — |
| W7-E5 | P1 | `deliver/W7-E5` | d769fbb | 已合 integration | Y/Y | — |
| W7-E6 | P1 | `deliver/W7-E6` | d769fbb | 已合 integration | Y/Y | P2: 触及 src/life.js 但报告未标热文件 |
| W7-E7 | P1 | `deliver/W7-E7` | b00c2f2 | 已合 integration | Y/Y | — |
| W7-F1 | P0 | `deliver/W7-F1` | 2d1fa4f | 已合 integration | Y/Y | P2: 报告无推送回执/ls-remote hash; P2: 报告无 node --check 记录（无源码改动） |
| W7-F2 | P0 | `deliver/W7-F2` | 2d1fa4f | 已合 integration | Y/Y | — |
| W7-F3 | P1 | `deliver/W7-F3` | d769fbb | 已合 integration | Y/Y | P2: 报告无 node --check 记录（无源码改动） |
| W7-F4 | P0 | `deliver/W7-F4` | 2d1fa4f | 已合 integration | Y/Y | P2: 触及 index.html/src/main.js/src/scenes.js 但报告未标热文件 |
| W7-F5 | P0 | `deliver/W7-F5` | d769fbb | 已合 integration | Y/Y | — |
| W7-F6 | P1 | `—` | — | 未交付 | N/N | P1: 未交付（无分支/报告/证据，未合入；按派单 P1 可延 1.0.1，需 lead 确认） |
| W7-F7 | P0 | `deliver/W7-F7` | d769fbb | 已合 integration | Y/Y | P2: 报告无 node --check 记录（无源码改动） |
| W7-G1 | P0 | `deliver/W7-G1` | b00c2f2 | 已交付待合 | Y/Y | 本卡：交付纪律审计（本分支交付） |
| W7-G2 | P0 | `deliver/W7-G2` | d769fbb | 已合 integration | Y/Y | — |
| W7-G3 | P1 | `deliver/W7-G3` | b00c2f2 | 已交付待合 | Y/Y | P2: 报告无 node --check 记录（只读性能审计，未改源码） |
| W7-G4 | P1 | `deliver/W7-G4` | b00c2f2 | 已交付待合 | Y/Y | — |
| W7-G5 | P0 | `deliver/W7-G5` | b00c2f2 | 已合 integration | Y/Y | — |

- 状态统计：已合 integration **39**（16 支 + A5 `2729edd` + LX-INT25 22 支）｜已交待合 **6**（`A6/A7/E3` P0、`G1` 本卡、`G3/G4` P1）｜未交付 **1**（`F6` P1）。
- 额外非卡表分支（不计入 46 卡）：`deliver/W7-B8F`（标题页三帧接 B1 + B8 收口，含 `REPORT_W7-B8F.md`、证据 17、交付 7）与 `deliver/W7-V1`（版本统一 1.0.0-rc.1 + S01 重拍，含 `REPORT_W7-V1.md`、证据 20、交付 22）；均 `deliver/W7-*` 命名、基于 b00c2f2、无凭据/force 证据。
- 并发说明：初次快照（`ls-remote-before-g1-push.txt`）38 个分支、17 张已合；`A7/E3/G5` 等随后由团队推送，LX-INT25 完成波 2 合并；最终快照已全部纳入本表。
- 基线偏差（均已披露、且已被 lead 合入）：`A4`←`deliver/W7-A2`（含 A2 提交，报告 L43）；`C2`←`deliver/W7-C1`（含 C1 提交，报告 L3）；`D7` 含合并 `deliver/W7-D2` 的 `46bbd61`（报告 L10；lead 按 D2→D7 顺序合入）。
- 分支名偏差（均已披露、且已合入）：`assistant/W7-A1`、`assistant/W7-B6`、`assistant/W7-E1`、`assistant/W7-E2`（其余 40 个卡分支为 `deliver/W7-<id>`）。

## 4. 问题分级（P0 / P1 / P2，按归属卡）

### P0

- **无未交付/失联的 P0 卡**。`A7`、`E3`、`G5` 已在并发快照中补齐；`G5` 已合 `fdcf568`；`A6`/`A7`/`E3` 已交分支、报告、证据，正待 lead 合入（`A6`/`A7`/`E3` 为 P0 待合状态，不是交付纪律缺陷）；`G1` 由本分支交付。
- 未发现 P0 级不实报、越权推送、凭据落盘或 force。

### P1

| 归属卡 | 问题 | 事实/证据 |
|---|---|---|
| **W7-F6** [P1] | 未交付：无 `deliver/W7-F6`/`assistant/W7-F6` 分支、无 `REPORT_W7-F6.md`、无 `docs/review/w7/F6/`、未合入 | `ls-remote-final.txt` 无 F6；`audit-tool-run.log` `MISSING_CARDS=F6`；按 DISPATCH §4，P1 可延到 1.0.1，需 lead 确认 |

### P2（不阻塞当前合流，建议收口/回填；均已指名归属卡）

| 归属卡 | 问题 | 事实/证据 |
|---|---|---|
| **B5** | 分支相对 `2d1fa4f` 新增 12 个 `public/assets/art/w7/keyart-*`，blob 与 `deliver/W7-B1` 逐字节相同；报告 L5/L147 称「未改 B1 文件/素材」；已由 lead 于 `6255f04` 合入，内容一致无冲突 | `git diff --name-status 2d1fa4f origin/deliver/W7-B5 -- public/assets/art/w7`；blob 对比一致；仅归属/L-02 口径需注意 |
| **A4 / C2 / D7** | 基于其它卡分支而非纯 integration（A4←A2、C2←C1、D7←D2 merge）；报告均披露；lead 已按 A2→A4、C1→C2、D2→D7 顺序合入，无冲突 | `branch-base-audit.txt`；`card-matrix.tsv` `stacked_base=Y` |
| **A1 / B6 / E1 / E2** | 分支名 `assistant/W7-*` 非派单 `deliver/W7-*`；报告如实写明；均已由 lead 按原分支名合入（`a826d40`/`9e7f56a`/`b990353`/`f4992f8`） | `ls-remote-final.txt`；矩阵 |
| **A5** | 远端无 `deliver/W7-A5`（bundle-only 事故遗留）；`93eeb5a` 已由 `2729edd` 合入；报告/证据/交付目录在 integration；已闭环 | `a5-incident-audit.txt`；INT24 报告 |
| **推送回执缺失**：**A2、B2、B3、B4、B5、B6、C1、C2、F1** | 报告无 ls-remote hash / 推送回执；远端分支均存在且 tip 与本地一致（46/46），**不是不实报** | `push-claims-audit.txt`；各报告尾部 |
| **回执不完整（仅短 hash，无 ls-remote 原始输出）**：**C3、C4、C5** | 报告写「已推送成功 + 远端 @ 短 hash」，但无 `ls-remote` 原始输出 | `push-claims-audit.txt` |
| **D5** | 报告本身无推送回执，hash/ls-remote 记录在 `deliver/W7-D5/HANDOFF.txt`（`534e62d` 一致） | `push-claims-audit.txt` |
| **热文件标注缺失**：**B2、B4、C1、C2、C4、E6、F4** | 触及热文件（`scenes.html`/`src/scenes.js`/`src/life.js`/`src/main.js`/`index.html`）但报告顶部未写「碰热文件」（B2 仅 §已知限制 L219 正文提及）；文件+行号大多仍在 | `card-matrix.tsv` `hot_*` 列 |
| **`node --check` 记录缺失**：**A2、A4、B5**（有源码改动）及 **F1、F3、F7、G3**（无源码改动） | 报告未写 `node --check`；前 3 张有自跑 test/验收但缺语法自检记录，后 4 张无 JS 改动 | 报告全文 grep 0 命中；矩阵 `node_check_in_report` |
| **pycache 入库**：**B2、D6** | B2 含 `deliver/W7-B2/__pycache__/process_w7_b2.cpython-313.pyc`、`verify_w7_b2.cpython-313.pyc`；D6 含 `docs/review/w7/D6/__pycache__/capture.cpython-313.pyc`；二者均已随合流进入 integration | `git ls-tree -r --name-only origin/lingxu/integration \| grep __pycache__`；矩阵 |

> 未列为问题的项：44/44 分支报告/证据齐全；44/44 分支基线均在 integration first-parent 链上；所有已交待合状态（A6/A7/E3/G3/G4）属 lead 合并队列，不是卡纪律问题；A7/E3/G3/G4/G5 的推送回执、热文件/行号记录均齐（E3 报告头写明热文件顶部标注段）；G5 报告如实写 `strict exit 1 / compliance_pass=false`（业务合规未收口，属 G5 结论，不属交付纪律）。

## 5. 热点文件标注专项

- 44 个分支中触达热文件（`src/life.js` / `src/scenes.js` / `scenes.html` / `src/main.js` / `index.html`）的卡共 29 张；另 A5（bundle 补合）同样触达 `scenes.html`/`src/scenes.js` 并在报告顶部标注。
- 报告顶部/正文清楚标注并给出文件+行号：A1、A2、A3、A4、A6、A7、B3、B5、C3、C5、D1、D2、D3、D4、D5、D6、D7、E1、E2、E3、E4、E5、E7（及 A5）；**顶部标注缺失**：B2、B4、C1、C2、C4、E6、F4（P2；B3/C3 为正文+源码顶部标注，计通过）。
- 两条单写 lane：`src/life.js`（A6/D1/E1/E2/E3/E4/E5/E6 等）与 `src/scenes.js`（A1/A2/A4/A6/A7/B2/B3/B4/B5/C2/C3/C4/C5/D1–D7/E2/E3/E7/F4 等）；本审计只核对标注与基线，未替 lead 重排单写队列。合流后 integration 已显示各卡改动共存（lead LX-INT25 报告记录）。

## 6. 不实报与 A5 事故核对

- **hash 核对**：47 份报告中 73 个本分支/local 提交 hash 均可解析且为对应分支 tip/祖先（**0 problem**）；150 个其它分支/基线/合入/外部引用单列；`d3b60f43…`（另一仓库 scenes.js sha1）、`2a80d3d`（另一仓库 main）、`ba9a590`（F7 本地 bare 演练提交）、V1 引用 main 提交 `7d3f583/84c2915` 均按原文单列。
- **ls-remote 对照**：46/46 W7 分支远端 ref 与 `origin/*` 本地引用一致，0 mismatch；未发现报告引用不存在的 W7 分支 commit。
- **A5 事故（真实参照）**：最终 `ls-remote refs/heads/deliver/W7-A5` 无输出；`git cat-file -t 93eeb5a` = commit；`git merge-base --is-ancestor 93eeb5a origin/lingxu/integration` exit 0；`2729edd` 父为 `d769fbb` + `93eeb5a`；integration 内 `REPORT_W7-A5.md` + `docs/review/w7/A5/` 65 文件 + `deliver/W7-A5/` 均存在。结论：事故已由 INT24 补合闭环；仅保留远端分支 ref 缺失的 P2 可追溯性记录，本次不重推、不 force、不重写历史。

## 7. 已知限制

- 本卡是**交付纪律审计**，不替代内容/性能/门禁验收：未在 44 个分支逐卡重跑全部 test；只核对报告/证据记录、可解析 hash、结构与命令/退出码。G5 报 `compliance_pass=false` 属业务收口事项，需 lead/G5 处理。
- 审计期间远端发生并发变化（LX-INT25 合入 + 新分支推送）；本报告以最终刷新快照为准，并保留初次快照文件；integration 后续再推进不改变本报告对交付纪律的结论。
- `force` 无法仅凭远端 reflog 证明历史从未发生；本次以「变更 blob/报告扫描 + 分支线性提交 + 报告声明 + 远端 tip 一致」交叉判定未发现 W7 卡 force。
- W7-A5 bundle 位于共享盘，本审计按已合入 integration 的 `93eeb5a`/`2729edd` 验证，未重新读取共享盘 bundle。

## 8. 是否影响既有门禁 / 自检

- **不影响**：本卡只新增 `docs/handoff/REPORT_W7-G1.md`、`docs/review/w7/G1/**`、`deliver/W7-G1/**`；不改 `src/**`、`scripts/**`、`package.json`、路由、存档 key、L-02 台账、发布树。
- 自检：`node --check scripts/release-check.mjs scripts/validate-content.mjs` → EXIT 0（`g1-selftest.txt`）；`python3 docs/review/w7/G1/tools/audit_w7_g1.py` → EXIT 0（`audit-tool-run.log`）；无新增依赖、无素材、无凭据。
- 既有门禁预期不变：未触发 `build:all` / `release:check`；lead 合入本卡只需带文档/证据，不产生代码冲突。

## 9. 交付物与推送状态

- 分支：`deliver/W7-G1`（基于 `b00c2f2`），不 push `integration`/`main`，不 force。
- 交付：`deliver/W7-G1/`（本报告副本 + 证据镜像）、`docs/handoff/REPORT_W7-G1.md`、`docs/review/w7/G1/`（见 `README.md`）。
- 推送回执（首次交付提交）：
  - 本地/远端首推提交：`561346c401929f0f6379fa125dae6b23ae094999`（`docs(W7-G1): 交付纪律审计（46 卡矩阵/命令退出码/分级问题/证据）`）
  - `git -c credential.helper= push origin HEAD:refs/heads/deliver/W7-G1` → `PUSH_EXIT=0`（`* [new branch] HEAD -> deliver/W7-G1`）
  - `git -c credential.helper= ls-remote --heads origin refs/heads/deliver/W7-G1` → `561346c401929f0f6379fa125dae6b23ae094999  refs/heads/deliver/W7-G1`（EXIT=0，见 `ls-remote-final.txt`）
  - 本报告与证据的最终刷新作为紧随其后的 docs 回填快进提交推送（不 force）；最终 tip 以 `ls-remote` 复核为准。
