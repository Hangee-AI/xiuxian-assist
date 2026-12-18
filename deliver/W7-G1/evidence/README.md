# W7-G1 证据索引（交付纪律审计）

- 审计日期：2026-12-19（Asia/Shanghai）
- 审计基线：`lingxu/integration` @ `b00c2f2ad20a457cfb8b04ab4b866f9c2c46b845`
- 派单原文：`main` @ `b348172` 的 `docs/handoff/DISPATCH_W7_BRILLIANT.md` §3 W7-G1 / §5；口径：`docs/handoff/RULINGS_2026-12-18.md`（含 R-18-08）
- 原则：**只核不改**；不 push `lingxu/integration` / `main`；不 force；token 只经临时 `GIT_ASKPASS`（Username→`x-access-token`，Password→token；先清 `credential.helper`），未落盘。

## 文件清单

| 文件 | 内容 |
|---|---|
| `card-matrix.tsv` | 46 张卡逐卡矩阵：分支、tip、基线、是否堆叠、是否已合 integration、报告/证据存在性、推送回执分类、热文件触达与报告标注、`node --check` 记录、问题列表 |
| `ls-remote-before-g1-push.txt` | G1 推送前 `git ls-remote --heads origin`（W7 deliver/assistant + integration + main）实测输出与 EXIT |
| `branch-base-audit.txt` | 38 个分支 first-parent 基线/堆叠审计（A4/C2/D7）与分支名偏差（assistant/W7-*） |
| `push-claims-audit.txt` | 报告内 hash 解析/祖先校验（49 个提交 hash，0 problem）、ls-remote 38/38 一致、回执缺口清单 |
| `main-integration-audit.txt` | main 污染检查、integration 直推检查（只保留 lead 提交）、分支祖先检查 |
| `token-scan.txt` | 变更文本/SVG blob（789）、报告（39）、commit message、文件名、remote URL 的 token/凭据扫描（0 命中） |
| `force-audit.txt` | force push 命令扫描（789 blob + 39 报告，0 命中）与分支线性历史说明 |
| `a5-incident-audit.txt` | A5 事故状态：远端无 `deliver/W7-A5`；`93eeb5a` 已由 `2729edd` 合入 integration；报告/证据/交付目录在 integration |
| `evidence-integrity.txt` | 交付物汇总统计（46 卡：38 分支 / 17 已合 / 22 待合 / 6 未交付） |
| `audit-tool-run.log` | 可复算脚本 `tools/audit_w7_g1.py` 输出与 EXIT=0 |
| `g1-selftest.txt` | 本卡自检：`node --check scripts/release-check.mjs scripts/validate-content.mjs` EXIT=0 |
| `tools/audit_w7_g1.py` | 只读复算脚本（本地 `origin/*` 引用；不联网、不写仓库） |

## 复算命令（只读）

```bash
# 1) 远端引用快照
git -c credential.helper= ls-remote --heads origin \
  'refs/heads/deliver/W7-*' 'refs/heads/assistant/W7-*' \
  'refs/heads/lingxu/integration' 'refs/heads/main'

# 2) 只拉取 W7 相关远端分支（blob:none，避免大文件）
git fetch --filter=blob:none --no-tags origin \
  '+refs/heads/main:refs/remotes/origin/main' \
  '+refs/heads/lingxu/integration:refs/remotes/origin/lingxu/integration' \
  '+refs/heads/deliver/W7-*:refs/remotes/origin/deliver/W7-*' \
  '+refs/heads/assistant/W7-*:refs/remotes/origin/assistant/W7-*'

# 3) 复算逐卡矩阵关键字段
python3 docs/review/w7/G1/tools/audit_w7_g1.py
```

> 说明：`push-claims-audit.txt` 中 `d3b60f43…`（另一仓库 scenes.js sha1）、`2a80d3d`（另一仓库 main）、`ba9a590`（F7 本地 bare 演练提交）为报告内已说明的外部/本地引用，不是 W7 分支提交。
