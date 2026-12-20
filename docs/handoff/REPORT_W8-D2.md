结论：PASS（团队侧 W8-D2 交付验收全过；draft 可直接粘贴，未提交；G-04 仍待用户提交 Steamworks 回执后闭环）

# REPORT W8-D2 · Steamworks AI 披露表（draft）

- 日期：2026-12-19（Asia/Shanghai）
- 卡：W8-D2（批 1，D 轨合规）；依据 `docs/handoff/DISPATCH_W8_1_0_RELEASE.md`、`docs/handoff/RULINGS_2026-12-19.md` R-19-03
- 基线：`origin/main @ 5908541`（`59085412ee594f1f2d7f6980fa23aa772ee6d027`）
- 分支：`deliver/W8-D2`
- 交付 commit SHA：`598726097980883a74e96daa88c5c2c0456e953f`（`5987260`，`docs/packaging/STEAM-AI-DISCLOSURE.md`）
- 改动文件：
  - `docs/packaging/STEAM-AI-DISCLOSURE.md`（新增，125 行：逐字段可粘贴稿 + 商店页中英稿 + 一致性核对 + 待确认清单 + 用户 checklist）
  - `docs/handoff/REPORT_W8-D2.md`（本报告）
- 未触碰热文件：`src/scenes.js`、`scenes.html`、`index.html`、`src/life.js`、`scripts/publish.sh` 均未改；未改源码/素材/L-02；未推 main/integration。
- 配套台账：`docs/packaging/AI-ART-LEDGER-v3.md`（W8-D1 分支 `deliver/W8-D1`，交付 commit `3c1a774e1d664dc860bf69e886b1e63881c84fd9`）。

---

## 1. 交付摘要

`docs/packaging/STEAM-AI-DISCLOSURE.md` 按 Steamworks 问卷字段写成了可直接粘贴稿，包含：

1. **是否含 AI 内容**：是（Yes）；开发期使用生成式 AI，运行时不调用任何 AI 模型。
2. **类型（预生成 / 实时生成）**：仅预生成（Pre-generated = 是；Live-generated = 否）。
3. **内容类别与用途**：图像（含 W7 88 文件 = B1 12 / B2 60 / B3 16，15,408,128 B；平台 GenerateImage；既有 H-03/H-04C/H-04X OpenRAIL 本地扩散）、文本（原创文本，AI 辅助起草 + 人工逐条改写审校）、音频（程序化音效；TTS 无真人配音/无声音克隆）、视频（AI 生成开场视频）、3D（后山五景程序化；部分 hub/秘境 AI 3D）。
4. **披露方式**：Steamworks 内容调查（预生成）+ 商店页 AI 披露区块（§2 中英可粘贴）+ 游戏内制作名单/说明/README（红线摘要 **AI 辅助美术（人工筛选/修整）+ 程序化音效 + 原创文本**）+ 宣传素材同口径；不勾选实时生成。
5. **人工审核**：无运行时生成故无实时审核；全部预生成内容人工筛选/修整/审校，列出 B1/B2/B3 具体人工检视结果（30/30 PASS、3 张重生、4 张弃稿、B1 逐张复核无水印/无文字等）。
6. **来源与权利**：H-03/H-04C/H-04X OpenRAIL 归档；W7 88 文件平台 GenerateImage（模型/权重/版本/seed 未返回，**平台商用条款与去「AI生成」标识：待用户/平台确认**，raw 带角标已裁、raw 不随包）；TTS 条款待确认；其他旧 AI 素材见 A-21；未确认项不宣称已清权；不宣称全部素材已获商用授权。
7. **日期**：准备日期 2026-12-19；提交日期/回执号**待用户填写**。
8. 另含：**§0 用户只需 3 件事**、**§3 与台账 v3 一致性核对表**、**§4 待用户/平台/法务确认 8 项**（拿不准全部写「待用户/平台确认」，不做法律判断）、**§5 提交前 checklist**、**§6 证据索引**。

---

## 2. 验收逐条对照

| 验收项 | 结论 | 证据 |
|---|---|---|
| 交付 `docs/packaging/STEAM-AI-DISCLOSURE.md` | **PASS** | 文件存在（125 行）；含 draft 状态、G-04 未提交声明 |
| 按 Steamworks 问卷逐字段填好（是否含 AI 内容 / 类型 / 披露方式 / 人工审核 / 来源与权利 / 日期） | **PASS** | §1 表格 7 行字段逐项：是否含 AI 内容、类型（预生成/实时）、内容类别与用途、披露方式、人工审核、来源与权利、日期；每行含建议选择 + 中文可粘贴 + English paste-ready + 依据 |
| 可直接粘贴 | **PASS** | §1 每个字段给出独立中/英可粘贴文本；§2 给出商店页 AI 披露区块中/英完整稿；§2.3 给出制作名单/README 红线摘要；无需再改写 |
| 与台账 v3 一致 | **PASS** | §3 一致性表：88 = B1 12 + B2 60 + B3 16；15,408,128 B；来源 GenerateImage（模型/权重/seed 未返回）；L-02 全 BLOCKED/0 CLEAR；处置 可发布 0 / 需标注 76 / 替换 0 / 留待用户提交 12；人工审核/运行期无 AI/对外表述逐项一致 |
| 用户只需确认提交 | **PASS** | §0 三步（确认口径 → Steamworks 提交 → 回填回执）；§5 6 项 checklist；未要求用户再写文案或查台账 |
| 条款拿不准写「待用户/平台确认」，不替用户做法律判断 | **PASS** | §4 共 8 项待确认（GenerateImage 商用条款、去「AI生成」角标、G-08 签收、大陆 AIGC 标识、TTS 条款、旧 AI 素材、后台字段名、提交日期回执号）；§1 字段 6 明写「待用户/平台确认」；全文不做法律结论、不称已清权 |
| 与 D1 配套、不伪造来源/不把 BLOCKED 写 CLEAR | **PASS** | 来源统一为平台 GenerateImage（模型/权重/种子未返回）；状态仍 BLOCKED；未编造回执号/日期；未写「已通过 Steam AI 审核」 |

---

## 3. 与台账 v3 的一致性证据

| 项 | D2 披露表 | D1 台账 v3 / L-02 | 一致 |
|---|---|---|---|
| 88 条分组 | B1 12 / B2 60 / B3 16 | L-02 BLOCKED：w7_b1 12 / w7_b2 60 / w7_b3 16 | 是 |
| 字节合计 | 15,408,128 B | `verify-ai-art-ledger.mjs`：`blocked_bytes: 15408128` | 是 |
| 处置分布 | 需标注 76 + 留待用户提交 12；可发布 0、替换 0 | `dispositions: {可发布:0,需标注:76,替换:0,留待用户提交:12}` | 是 |
| 状态 | 全 BLOCKED / 0 CLEAR，待用户回执/平台确认 | L-02 未改，88 条保持 BLOCKED | 是 |
| 来源 | 平台 GenerateImage（2026-12-18/19），模型/权重/seed 未返回，raw 角标裁除 | 同（v3 88 行逐条） | 是 |
| 人工审核 | B2 30/30 PASS、3 重生、B3 4 弃稿、B1 无水印复核 | W7-B1/B2/B3 报告 + G5 §3.2 | 是 |
| 对外摘要 | AI 辅助美术（人工筛选/修整）+ 程序化音效 + 原创文本 | A-21 §11 / R-19-03 | 是 |

复核命令（D1 分支）：

```bash
# deliver/W8-D1 分支
node scripts/verify-ai-art-ledger.mjs
# → pass=true; blocked_total=88; group_counts={w7_b1:12,w7_b2:60,w7_b3:16}; blocked_bytes=15408128;
#   dispositions={可发布:0,需标注:76,替换:0,留待用户提交:12}; a21_synced=true

# deliver/W8-D2 分支（本分支）核字段与数字
grep -n "是否含 AI 内容\|类型（预生成\|披露方式\|人工审核\|来源与权利\|日期" docs/packaging/STEAM-AI-DISCLOSURE.md
grep -n "88\|15,408,128\|GenerateImage\|预生成\|待用户/平台确认" docs/packaging/STEAM-AI-DISCLOSURE.md
```

---

## 4. 还剩多少条需用户提交

- **88 条（全部）**：88 条共用同一份用户侧动作——Steamworks「预生成 AI 内容」披露提交 + 回执落盘（G-04），以及平台 GenerateImage 商用/去标识条款确认（G-08 法务/lead 签收）。
- 细分：B1 12 条在台账 v3 处置列为「留待用户提交」（标题/商店主视觉候选）；B2 60 + B3 16 列为「需标注」（已接线游戏内美术，保留并按 AI 披露标注），但同样需上述回执/条款确认后才可在 L-02 转 CLEAR。
- 团队侧不再需要写文案；用户提交后回执路径：`docs/packaging/asset-receipts/steamworks-ai-receipt.*`，并把 `docs/packaging/asset-receipts/steam-ai-disclosure-status.md` 改 PASS。

---

## 5. 已知限制 / 待用户事项

1. Steamworks 后台问卷实际字段名称可能随版本调整；本表按「是否含 AI / 类型 / 披露方式 / 人工审核 / 来源与权利 / 日期」给出，用户按后台字段含义对应粘贴即可（§4 #7）。
2. 本文件是 **draft**，不是提交回执；G-04 在仓库内仍为 BLOCKED（`docs/packaging/asset-receipts/steam-ai-disclosure-status.md` 未改）；未提交前不得对外称「已通过 Steam AI 审核 / 已完成披露」。
3. 平台 GenerateImage 条款/去「AI生成」标识的合规性、TTS 条款、大陆 AIGC 标识适用等均写「待用户/平台确认」，不在本表下法律结论；若答复不允许，按 D1 台账 v3 §4 条件替换预案执行。
4. 游戏内制作名单/README 的最终落地属其他卡（W8-A2 碰 `index.html` 等热文件）；本卡只给出对应可粘贴口径，未改热文件。

---

## 6. Git 与推送记录

- 分支：`deliver/W8-D2`（基于 `origin/main @ 5908541`）；未改 main/integration，未 force。
- 首次提交（交付物）：`598726097980883a74e96daa88c5c2c0456e953f`（`5987260`，`docs/packaging/STEAM-AI-DISCLOSURE.md`）。
- 报告提交（`docs/handoff/REPORT_W8-D2.md`）：`e55cf9eed56c4ef4ca3685b45cad61cb74f2631e`（`e55cf9e`）。
- 推送命令：`git -c credential.helper= push origin refs/heads/deliver/W8-D2:refs/heads/deliver/W8-D2` → **exit 0**（非 403，未走 bundle/format-patch）。
- `git ls-remote` 实测：
  ```text
  e55cf9eed56c4ef4ca3685b45cad61cb74f2631e	refs/heads/deliver/W8-D2
  ```
- 本报告 §6 回填后另有一次仅改报告的快进提交并再次推送（最终分支 tip 以交付答复中的 `git ls-remote` / 本次推送输出为准）；token 仅经临时 `GIT_ASKPASS`（Username→`x-access-token`，Password→env 变量）使用，未写入仓库/脚本/报告/git config/remote URL，用完已删临时脚本。
