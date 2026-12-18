# LX-INT15 · 合流冲突与热文件复核（第三轮）

- 日期：2026-12-18
- 基线：`lingxu/integration` @ `cea59fd`（LX-INT14，最新）
- 合流方式：按任务给定顺序逐个 `git merge --no-ff`
- 合并终点：`1262327`（`Merge deliver/F-05 (99fad42) into lingxu/integration`）
- 结果：**2 次实际合入，1 个文件文本冲突（`scenes.html` 1 处，手工解并保留两侧），最终冲突标记 0**；`deliver/G-08` 本轮不合，标「待下一轮」。

## 1. 冲突统计

| 序 | 输入分支 | 分支头 | 本次合流提交 | Git 文本冲突 | 备注 |
|---:|---|---|---|---:|---|
| 1 | `deliver/W5-VF2` | `81e5300` | `03b7a48` | **0** | 账本链首年可见 + 390 命格/资源条：`src/life.js`、`scenes.html`、报告与 12 张截图 |
| 2 | `deliver/F-05` | `99fad42` | `1262327` | **1**（`scenes.html`） | 首小时引导：`src/scenes.js`、`scenes.html`、报告与 24 张截图 |
| — | `deliver/G-08` | — | 未合 | — | 仍在跑，**待下一轮** |

- 冲突标记扫描（`<<<<<<<` / `>>>>>>>` / 单独 `=======` 行）：全树 **0**。
- 最终相对基线 `git diff --stat cea59fd 1262327`：**41 files changed, 817 insertions(+), 36 deletions(-)**（含两张交付卡的报告与截图）。
- 全量 `node --check`：**checked=410 fail=0**。

## 2. 冲突与解法

### 2.1 `scenes.html`（F-05 ↔ 已合入的 G-07 结局样式）

- 冲突位置：`<style>` 尾部、`#act-card` 的 `@media (max-width: 820px)` 之后、`</style>` 之前（解前约 L4063–L4140）。
- 冲突形态：两侧都追加在 `<style>` 末尾同一锚点，Git 把最后一个 `}` 当成公共上下文：
  - HEAD 侧：`G-07 结局可读性` 整段（`.ev-ending-note` / `.end-outlook` / `.end-cx-*`），末尾停在 `@media (max-width: 640px) { ... }` 内部；
  - F-05 侧：`F-05 · 首小时引导` 整段（`#hour-guide` / `.hour-tip` / `.dock-act.recommend` / `@keyframes hourCtaPulse`），末尾停在 `@media (max-width: 820px) { ... }` 内部。
- 处置：**两侧整段全保留**——先保留 HEAD 的 G-07 全段并补一个 `}` 闭合它的 `@media (max-width: 640px)`，紧接 F-05 全段，由公共的 `}` 闭合 F-05 的 `@media (max-width: 820px)`。
- 解后验证（`logs/conflicts-check.log`）：
  - 冲突标记 0；`<style>` 去注释后 `{` / `}` = **2282 / 2282**（平衡）。
  - HTML 静态 `id`：**98 个，重复 0**。
  - `W5-VF2 P1-3`、`W5-VF2 P1-4`、`G-07 结局可读性`、`F-05 · 首小时引导`、`G-11 · 本世目标条`、`I-01` 六段标记均在。
  - 解冲突后 `validate-content` exit 0；`test-first-hour` **88/0/1**；`test-ledger` **222/0**；`test-endings` **99/0**。

### 2.2 `src/scenes.js`（F-05 ↔ 已合入的 G-07 / K-14 / J-01，自动合并 0 冲突）

- F-05 新增首小时引导状态机与触发逻辑（`HOUR_KEY` / `HOUR_TIPS` / `#hour-guide` / `.hour-tip` / `guideWayDue()` / `gateNextLine()` / `updateLifeGoalBar()` 面板让位 / `body.first-run` 暂停沙漏）。
- Git 自动合并；解后核对两侧符号均在：`guideWayDue`、`gateNextLine`、`updateLifeGoalBar`、`endingOutlook`、`probeHtmlHead`、`afterFirstPaint`、`__hourGuide`。
- 相关测试：`test-first-hour` **88 PASS / 0 FAIL / 1 WARN**；`test-endings` **99/0**；`test-goals` **41/0**；`test-yujian` **39/0**。

### 2.3 `src/life.js`（W5-VF2 ↔ 已合入的 G-07，自动合并 0 冲突）

- W5-VF2：`ledgerEventFor()` 将 `due` 从 `22 + seenN*3` 提前到 `18 + seenN*3`，并在 18 岁立愿前加第一笔账保底槽（仅对未见过任何 `LEDGER_OPENERS` 的世生效）；`seenN=0` 保留按场景取 fit。
- G-07：`ENDING_ORDER` / `ENDING_GUIDE` / `endingOutlook` 等结局判定仍在。
- 解后核对：`due = 18`、`LEDGER_OPENER_GAP`、`endingOutlook`、`ENDING_ORDER` 均在；`test-breaking` **108/0**、`test-endings` **99/0** 通过。

## 3. 热文件 / 重叠面复核

| 文件 | 涉及分支 | 合并后状态 |
|---|---|---|
| `scenes.html` | W5-VF2（390 命格一屏 / 首卡 HUD / 窄屏资源条）↔ F-05（引导浮层 / 面板提示 / 推荐行动脉冲）↔ 既有 G-07 / I-01 / G-11 | 仅 1 处尾部 CSS 冲突已手工两段全保留；W5-VF2 三段规则自动合并，390 命格与事件卡 HUD 规则均保留；样式括号平衡、无重复 id |
| `src/scenes.js` | F-05（引导状态机 / 面板提示 / `updateLifeGoalBar`）↔ 既有 G-07（结局预判/图鉴）↔ K-14（探测流式化/立绘按需）↔ J-01（云游入口） | 自动合并 0 冲突；各侧符号并存，`node --check` OK，首小时/结局/目标/云游测试全过 |
| `src/life.js` | W5-VF2（账本开头排期 `due=18` + 保底槽）↔ 既有 G-07（十二结局收口） | 自动合并 0 冲突；两套逻辑并存，破境/结局测试全过 |
| 文档与交付证据 | W5-VF2、F-05 各自报告与截图目录 | 无冲突 |

## 4. 结论

- 本轮实际合入 2 支（W5-VF2、F-05）；`G-08` 按要求不合，标「待下一轮」。
- `scenes.html` 唯一文本冲突已手工解决，保留 G-07 与 F-05 两段；W5-VF2 的 390 命格/资源条改动自动合并并逐项核对仍在。
- 所有热文件功能并存；17 项门禁、全量 `node --check`、四步构建与 `release:check` 全 exit 0。
