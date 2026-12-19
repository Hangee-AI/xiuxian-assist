结论：PASS（团队侧 W8-D1 验收全过；88 条保持 BLOCKED，待用户提交 Steamworks AI 披露回执与平台条款确认后闭环）

# REPORT W8-D1 · AI 美术台账 v3 + 88 条 BLOCKED 处置

- 日期：2026-12-19（Asia/Shanghai）
- 卡：W8-D1（批 1，D 轨合规）；依据 `docs/handoff/DISPATCH_W8_1_0_RELEASE.md`、`docs/handoff/RULINGS_2026-12-19.md` R-19-03
- 基线：`origin/main @ 5908541`（`59085412ee594f1f2d7f6980fa23aa772ee6d027`）
- 分支：`deliver/W8-D1`
- 交付 commit SHA：`3c1a774e1d664dc860bf69e886b1e63881c84fd9`（`3c1a774`，deliverables：v3 + A-21 同步 + 复核脚本）
- 改动文件：
  - `docs/packaging/AI-ART-LEDGER-v3.md`（新增，299 行：88 条逐条处置 + 附录字节/sha256 + 复核命令）
  - `docs/packaging/A-21-rights-ledger.md`（修改：文首 W8-D1 同步注、§3.4 分组同步、§7.1 红线、§11 索引）
  - `scripts/verify-ai-art-ledger.mjs`（新增，机器复核脚本）
  - `docs/handoff/REPORT_W8-D1.md`（本报告）
- 未触碰热文件：`src/scenes.js`、`scenes.html`、`index.html`、`src/life.js`、`scripts/publish.sh` 均未改；未改源码、未新增素材、未改 L-02 台账 JSON/MD、未推 main/integration。

---

## 1. 交付摘要

- 范围：`docs/packaging/L-02-rights-ledger.json` 中 `clearance=BLOCKED` 的 **88 条**（W7-B1 主视觉 12 / W7-B2 高光事件插画 60 / W7-B3 立绘 16，合计 **15,408,128 B**）。
- 逐条字段：每条均写入 **资产路径 / 来源 / 当前状态 / 处置 / 依据 / 剩余风险**（另附 L-02 用途；附录 A 给出字节与完整 sha256）。
- 处置结论分布：

| 处置 | 条数 | 组成 | 说明 |
|---|---:|---|---|
| 可发布 | 0 | — | 88 条均缺平台模型/权重/商用条款与 Steamworks 回执，不能判 CLEAR |
| 需标注 | 76 | W7-B2 60 + W7-B3 16 | 保留在 1.0.0，强制 Steam 预生成 AI 披露 + 商店页 AI 声明 + 游戏内制作名单/说明如实标注；平台条款/回执未闭环前 L-02 仍 BLOCKED |
| 替换 | 0 | — | 当前无已证实必须替换项；若平台条款不允许商用/去标识，按 v3 §4 条件替换预案处理（不新增未授权素材） |
| 留待用户提交 | 12 | W7-B1 12 | 标题/商店主视觉候选；公开使用前留待用户提交 Steamworks 回执 + 确认平台条款；L-02 仍 BLOCKED |
| **合计** | **88** | — | **L-02 中 88 条全部保持 `clearance=BLOCKED`（0 条改为 CLEAR）** |

- **还剩多少条需用户提交：88 条**——全部 88 条共用同一份用户侧外部动作：
  1. Steamworks「预生成 AI 内容」披露表单提交 + 回执落盘 `docs/packaging/asset-receipts/steamworks-ai-receipt.*`（G-04）；
  2. 向平台确认 `GenerateImage` 输出可否商用、是否允许去除「AI生成」标识（G-08 法务/lead 签收）。
  其中 B1 12 条在 v3 处置列单列为「留待用户提交」；B2/B3 76 条为「需标注」但仍待同一回执/条款确认后才能在 L-02 转 CLEAR。
- 来源纪律：88 条统一记录为「平台 `GenerateImage` 文生图（2026-12-18/19）；模型/权重/版本/seed 未由工具返回；raw 带「AI生成」角标，后处理按卡面裁除；raw 不入库，raw sha256 见 `deliver/W7-Bx/prompts.json`」，未补写模型名、未伪造来源。
- 证据路径说明：`deliver/W7-B1/B2/B3/prompts.json`、`process_w7_bx.py`、`output-manifest.json` 与 `docs/review/w7/Bx/*` 在 `origin/deliver/W7-Bx` 及 `origin/lingxu/integration` 证据库；main 精简树仅带 `docs/packaging/W7-gallery/manifest.json` 等部分文件。

---

## 2. 验收逐条对照

| 验收项 | 结论 | 证据 |
|---|---|---|
| 逐条处置 88 条（B1 12 / B2 60 / B3 16） | **PASS** | v3 §3 表格 88 行；`verify-ai-art-ledger.mjs` 输出 `blocked_total=88`、`group_counts={w7_b1:12,w7_b2:60,w7_b3:16}`、`rows_in_v3=88` |
| 88 条全部有处置结论与依据（每条含资产路径/来源/当前状态/处置/依据/剩余风险） | **PASS** | v3 §3 每行 9 列（#/组/路径/来源/当前状态/用途/处置/依据/剩余风险）；脚本校验逐行字段非空、路径双向覆盖、处置只取四类 |
| 可发布 / 需标注 / 替换 / 留待用户提交四类处置 | **PASS** | 分布 `可发布 0 / 需标注 76 / 替换 0 / 留待用户提交 12`，合计 88；脚本校验逐组处置与计数 |
| 产出 `docs/packaging/AI-ART-LEDGER-v3.md` | **PASS** | 文件存在，299 行；含分组总表、88 行逐条处置、条件替换预案、证据索引、复核命令、附录 sha256 |
| `A-21-rights-ledger` 同步 | **PASS** | `docs/packaging/A-21-rights-ledger.md` 文首 W8-D1 注 + §3.4（I-15/I-16/I-17 分组同步）+ §7.1 红线 + §11 索引；脚本 `a21_synced=true` |
| 能被脚本复核的部分给复核命令 | **PASS** | v3 §6 给出 6 组命令；新增 `scripts/verify-ai-art-ledger.mjs` 可一键复核；本次实际运行 exit 0 |
| 不伪造来源、不把 BLOCKED 直接写成 CLEAR | **PASS** | 来源逐条写明「平台 GenerateImage，模型/seed 未返回」；L-02 未改，88 条仍 BLOCKED；脚本校验每行状态含 `BLOCKED` 且 L-02 BLOCKED=88 |
| 对外表述红线（「AI 辅助美术（人工筛选/修整）+ 程序化音效 + 原创文本」，不写「全手绘」「零 AI」） | **PASS** | v3 未使用「全手绘/零 AI」正面表述；A-21 §11 与 D2 披露表沿用红线原句；v3 明确不宣称「已清权」 |

---

## 3. 实际复核输出（证据先行）

### 3.1 `node scripts/verify-ai-art-ledger.mjs`（exit 0）

```json
{
  "task": "W8-D1 verify-ai-art-ledger",
  "generated_at": "2026-12-19T03:36:01.503Z",
  "ledger": "docs/packaging/L-02-rights-ledger.json",
  "document": "docs/packaging/AI-ART-LEDGER-v3.md",
  "blocked_total": 88,
  "group_counts": { "w7_b1": 12, "w7_b2": 60, "w7_b3": 16 },
  "blocked_bytes": 15408128,
  "rows_in_v3": 88,
  "appendix_rows": 88,
  "dispositions": { "可发布": 0, "需标注": 76, "替换": 0, "留待用户提交": 12 },
  "source_files_checked": 88,
  "source_file_mismatch": [],
  "a21_synced": true,
  "errors": [],
  "pass": true
}
```

### 3.2 88 条 BLOCKED 计数与字节（命令 #1，exit 0）

```text
{ count: 88, groups: { w7_b1: 12, w7_b2: 60, w7_b3: 16 }, bytes: 15408128 }
```

### 3.3 88 条源文件逐字节/sha256 核对（命令 #3，exit 0）

```text
{ checked: 88, bad: 0 }
```

### 3.4 证据分支 prompt 可读（命令 #5，exit 0）

```text
W7-B1 prompts OK
W7-B2 prompts OK
W7-B3 prompts OK
```

### 3.5 A-21 同步标记（命令 #6）

- `docs/packaging/A-21-rights-ledger.md` 已含 `W8-D1`、`AI-ART-LEDGER-v3.md`、`88 条`、`可发布 0`、`需标注 76`、`替换 0`、`留待用户提交 12`；`verify-ai-art-ledger.mjs` 的 `a21_synced=true`。

---

## 4. 关键事实与剩余风险

1. **平台条款缺口（高）**：88 条来源为平台 `GenerateImage` 文生图，工具未返回模型名/权重/版本/seed/商用条款；无法像 H-03/H-04R（DreamShaper-8 + LCM，OpenRAIL 归档）那样归档 license 全文。只能保持 `BLOCKED`，不宣称已清权。
2. **去「AI生成」角标（高）**：raw 右下角带平台标识，B1/B2/B3 后处理按卡面无水印要求裁除（B1/B2 裁底 9%；B3 裁底 200px / 分镜每格裁 190px）；是否允许去标识待用户/平台条款确认；raw 不随包，raw sha256 已记录。
3. **用户侧剩余**：88/88 条待同一份 Steamworks AI 披露回执（G-04）+ 平台条款确认/法务签收（G-08）。当前不阻塞 1.0-rc2 线上，但按 R-19-03 是 1.0.0 正式上架前必须闭环项。
4. **基线既有事项（非 D1 范围）**：main@5908541 的 `public/assets/**` 有 1654 文件，而 `L-02-rights-ledger.json` 针对 651 条（W7-G5 审计时 integration 精简树为 651）；在 main 直接跑 `node scripts/verify-rights-ledger.mjs` 会报 `files_not_in_ledger=1003`（基线既有，包含旧 `dungeon/`、`mega/`、旧 NPC/CG/pano 等）。D1 只对 88 条 BLOCKED 逐字节核对（88/88 匹配），未改 L-02、未越权把旧素材改成 CLEAR；全包/发布树 L-02 对账由 lead 在最终发布树重建时重生成（W7-G5 P0-5）。
5. **条件替换**：若平台条款不允许商用或不允许去标识，按 v3 §4 转替换；本卡不新增未授权素材、不预写替换素材。
6. **与 W8-D2 的边界**：D1 出逐条处置台账；D2（独立分支 `deliver/W8-D2`）出 Steamworks 问卷可粘贴披露稿，口径与本 v3 一致（88=12/60/16、15,408,128 B、预生成、运行时不调用 AI）。

---

## 5. 复跑方法

```bash
cd /workspace/xiuxian-assist   # 或任意 clone，checkout deliver/W8-D1
node scripts/verify-ai-art-ledger.mjs
# 或按 docs/packaging/AI-ART-LEDGER-v3.md §6 的 6 组命令逐条复跑
```

---

## 6. Git 与推送记录

- 分支：`deliver/W8-D1`（基于 `origin/main @ 5908541`）；未改 main/integration，未 force。
- 首次提交（交付物）：`3c1a774e1d664dc860bf69e886b1e63881c84fd9`（`3c1a774`）。
- 报告提交（`docs/handoff/REPORT_W8-D1.md`）：`1b135bd169099a45ec65cbac7ae1a8afbdf996e9`（`1b135bd`）。
- 推送命令：`git -c credential.helper= push origin refs/heads/deliver/W8-D1:refs/heads/deliver/W8-D1` → **exit 0**（非 403，未走 bundle/format-patch）。
- `git ls-remote` 实测：
  ```text
  1b135bd169099a45ec65cbac7ae1a8afbdf996e9	refs/heads/deliver/W8-D1
  ```
- 本报告 §6 回填后另有一次仅改报告的快进提交并再次推送（最终分支 tip 以交付答复中的 `git ls-remote` / 本次推送输出为准）；token 仅经临时 `GIT_ASKPASS`（Username→`x-access-token`，Password→env 变量）使用，未写入仓库/脚本/报告/git config/remote URL，用完已删临时脚本。
