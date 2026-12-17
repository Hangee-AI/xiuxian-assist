# LX-INT16 · 合流冲突与热文件复核（G-08 检定与风险）

- 日期：2026-12-18
- 基线：`lingxu/integration` @ `a5db027`（LX-INT15，最新）
- 输入：`deliver/G-08` @ `a528b82`（代码提交 `9c1c8d8` + 报告回填 `a528b82`；切出点 `567f690`，即 LX-INT13）
- 合流方式：`git merge --no-ff deliver/G-08` → **`8df1f17`**
- 结果：**Git 文本冲突 1 个文件 / 1 处（`scenes.html` 尾部样式），手工解并保留两侧；最终冲突标记 0；其余热文件自动合并 0 冲突**。
- 未合入（**待下一轮**）：`deliver/W5-VF3`（面板遮挡修复）、`deliver/I-07`（减法走查）仍在跑，本轮不合。

## 1. 冲突统计

| 项 | 结果 |
|---|---|
| Git 文本冲突 | **1 个文件 / 1 处**：`scenes.html` |
| 自动合并热文件 | `src/life.js`、`src/scenes.js`、`src/data_actions.js` 均 0 冲突 |
| 新增文件 | `scripts/test-risk.mjs`、`docs/handoff/REPORT_G-08.md`、`deliver/G-08/**` |
| 冲突标记（`<<<<<<<` / `=======` / `>>>>>>>`） | 全树 **0** |
| 最终相对基线 `a5db027..8df1f17` | **43 files changed, 2496 insertions(+), 33 deletions(-)**（含 G-08 报告、26 张截图与验收证据） |

## 2. 冲突与解法：`scenes.html`

- 冲突位置：`<style>` 尾部、`#act-card` 的 `@media (max-width: 820px)` 之后、`</style>` 之前（解前约 L4063–L4164）。
- 冲突形态：两侧都追加在 `<style>` 末尾同一锚点：
  - HEAD 侧（已合入的 G-07 + F-05）：`G-07 结局可读性` 整段（`.ev-ending-note` / `.end-outlook` / `.end-cx-*`，含 640 媒体查询闭合），紧接 `F-05 · 首小时引导` 整段（`#hour-guide` / `.hour-tip` / `.dock-act.recommend`），末尾停在 `@media (max-width: 820px) { ... }` 内部；
  - G-08 侧：`G-08 检定与风险` 整段（`.check-card` / `.check-verdict` / `.check-reason` / `.check-factors` / `.check-badge` / `.risk-note` / `.risk-link` / `.risk-hint`），末尾停在 `@media (max-width: 640px) { ... }` 内部。
- 处置：**两侧整段全保留**——先保留 HEAD 的 G-07 全段与 F-05 全段，在 F-05 的 `@media (max-width: 820px)` 后补一个 `}` 闭合；紧接 G-08 全段，由原公共 `}` 闭合 G-08 的 `@media (max-width: 640px)`。
- 解后验证（`logs/conflicts-check.log`）：
  - 冲突标记 0；`<style>` 去注释后 `{` / `}` = **2301 / 2301**（LX-INT15 为 2282/2282，+19 对 = G-08 新增规则与 1 个媒体查询）。
  - HTML 静态 `id`：**98 个，重复 0**。
  - `W5-VF2 P1-3`、`W5-VF2 P1-4`、`G-07 结局可读性`、`F-05 · 首小时引导`、`G-08 检定与风险`、`G-11 · 本世目标条`、`I-01` 七段样式标记均在。

## 3. 热文件逐段核对（两边都留）

| 文件 | G-08 改动 | 集成线已有改动（自 `567f690`） | 结果 |
|---|---|---|---|
| `scenes.html` | +24 行 G-08 成/败字卡、风险提示与 390 窄屏样式 | +139 行 W5-VF2 390 命格一屏/首卡资源条、F-05 首小时引导、G-07 结局可读性 | **1 处尾部 CSS 冲突，手工两段全保留**；七段标记全在，括号平衡 |
| `src/life.js` | +595 / −3：`breakDemonPenalty` 导出、`RISK_KINDS` 四类检定引擎（`riskRateParts` / `riskCheck` / `riskChipText` / `checkLineText`）、`riskRealmProbe` / `riskFavorGamble` / `riskLedgerOffset`、`ledgerOffers`/`ledgerAct` 的 `risk` 分支、`previewOption` 跳过风险选项、`ACTION_API` 注入 `riskRate/riskCheck`、`resolveAction` 回传 `check`、15 张事件卡追加风险选项（`g08RiskEvents` 在模块加载时向现有卡 `opts` 追加，原选项不动） | +114 行 G-07 十二结局收口（`ENDING_ORDER` / `ENDING_GUIDE` / `endingOutlook` / `endingOptionPreview` / 结局旗标）与 W5-VF2 账本开头排期（`due = 18 + seenN * LEDGER_OPENER_GAP` + 18 岁保底槽） | **自动合并 0 冲突**；核对 `riskRealmProbe` / `riskFavorGamble` / `riskLedgerOffset` / `riskRateParts` / `riskCheck` / `g08RiskEvents` 与 `endingOutlook` / `ENDING_ORDER` / `endingOptionPreview` / `ledgerEventFor` / `LEDGER_OPENER_GAP` 均在 |
| `src/scenes.js` | +63 / −3：`checkCardHtml`、风险 chip、事件卡结果页成/败字卡、年度行动年结检定行、秘境探路按钮与字卡、账本抵偿按钮/风险说明、人物押人情按钮与结果、`bindLedger`/`bindPerson`/`bindRealm` 事件 | +610 / −81：F-05 首小时引导状态机（`guideWayDue` / `gateNextLine` / `updateLifeGoalBar` / `__hourGuide`）与 G-07 结局预判、K-14 探测流式化、J-01 云游入口 | **自动合并 0 冲突**；核对 `checkCardHtml` / `riskChipText` 与 `guideWayDue` / `gateNextLine` / `updateLifeGoalBar` / `__hourGuide` / `endingOutlook` / `probeHtmlHead` / `afterFirstPaint` 均在 |
| `src/data_actions.js` | +45 / −27：5 个破境外高风险行动（后山采药、替人守夜、坊市打杂、替人捎信、剑冢练剑）改为可见检定，牌面写清成算/败果，失败走原有替代分支并补足代价 | 集成线自 `567f690` 未改 | 干净合入，`test-actions` 75/0、`test-risk` 97/0 |
| `scripts/test-risk.mjs` | 新增 559 行，97 条断言 + 40 世模拟 | 无 | 新增文件 |

- 说明：派单说「G-08 给 15 张事件卡加风险选项」——这 15 条选项实际由 `src/life.js` 的 `g08RiskEvents()` 在模块加载时追加到既有卡片（`e_mirror`/`e_oldgate`/`e_hc3`/`e_sword_stone`/`e_cliff`/`e_flood`/`e_nameless`/`e_daoke`/`e_wager`/`e_loan`/`e_betray`/`e_beggar_2`/`m_creditor`/`m_stall`/`e_borrow`），未改 `src/data_events*.js` 原文，因此没有事件数据文件的合并冲突；`validate-content` 仍 `ERROR 0 · WARN 2`。

## 4. 合流后回归

- `node --check`：`src/life.js`、`src/scenes.js`、`src/data_actions.js`、`scripts/test-risk.mjs` 全 OK；全量 `checked=719 fail=0`。
- 关键门禁：`validate-content` 0/2；`test-ledger` 222/0；`test-actions` 75/0；`test-first-hour` 88/0/1；`test-endings` 99/0；`test-breaking` 108/0；`test-risk` 97/0；`check-chain` OK。全量见 `REPORT_INT16.md` §3。

## 5. 结论

- 本轮只合入 `deliver/G-08`；`scenes.html` 唯一文本冲突已手工解决，G-07、F-05、G-08 与 W5-VF2 四侧内容全保留。
- `src/life.js` / `src/scenes.js` / `src/data_actions.js` 自动合并 0 冲突，逐段核对两侧符号并存；15 张事件卡风险选项、四类检定与既有结局/首小时/账本逻辑均通过全量门禁。
- `deliver/W5-VF3`、`deliver/I-07` 本轮不合，标「待下一轮」。
