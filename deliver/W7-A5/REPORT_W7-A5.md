# REPORT W7-A5 · 转场/过场（水墨过场）

> 日期：2026-12-19 · 基线：`lingxu/integration@2d1fa4f` · 工作分支：`deliver/W7-A5`
> 交付：`deliver/W7-A5/` · 证据：`docs/review/w7/A5/`
> 纪律：未 push integration/main、未 force、未改路由与存档 key、未新增依赖/素材。

## 0. 口径与边界（按 DISPATCH 原文，先看）

`docs/handoff/DISPATCH_W7_BRILLIANT.md`（main@`b348172`）§3 A 轨原文：

- **W7-A5 转场/过场 [P1]** — 水墨过场：进/出后山、云游、事件卡出现/收合、破境、渡劫、大限；0.6–1.2 秒墨迹+题字+音效；≤8 处、可快速跳过、不挡键盘。交付：CSS/Canvas 过场 + 序列截图。
- **W7-A6 第一小时「惊喜点」保证 [P0]** — 40 世模拟保证 16–22 岁 6 年内 ≥90% 世遇到 ①回响/旧事 ②人物重逢 ③账本选择 ④试炼/破境 ⑤本世高光卡；缺则加自然引导。交付：`scripts/sim-first-hour.mjs` 报告 + `docs/handoff/W7/A6.md`。

**边界结论**：本卡按 DISPATCH 原文只做 **A5 水墨过场**；**A6（首小时惊喜点 40 世模拟/自然引导）不属于本卡，未实现、未改 `scripts/sim-first-hour.mjs`、未产出 `docs/handoff/W7/A6.md`**。用户要求里的「10 分钟里至少 2 个想截图的时刻」在本卡落为：7 处过场各有**可截图的峰值画面**（全屏墨幕 + 圆相 + 题字 + 印章）与**一句会被复述的题句**，不是 toast/提示条（见 §2 表与 §3）。

已落地且未重复实现：A1 序章、A2 首卡、A3 标题页 2.0、A4 命格翻牌、F05 首小时引导、G-11 五幕目标。

## 1. 热点文件改动段（报告顶部标注）

- **`scenes.html`**
  - **L280–L335**：`#ink-wash` 水墨过场样式（Canvas 墨幕、CSS 兜底 `.css-only`、题字/题句/红印、390 适配、`prefers-reduced-motion` 与 `html[data-motion="reduce"]` 隐藏）。
  - **L4106–L4117**：`#ink-wash` DOM 容器（`canvas.ink-canvas` + `.ink-veil` + `.ink-copy`）。
- **`src/scenes.js`**
  - **L2262–L2538**：W7-A5 核心（`INK_SCENES` / `INK_DEATH_LINE` 配置，`inkElOf` / `inkBlobs` / `inkPaint` / `inkTransition` / `inkNavigate` / `readInkReturn`）。
  - **L1191、L5300、L5316、L5596**：进后山 / 进云游离场接线（`inkNavigate`，跳转前演墨幕）。
  - **L3451–L3453、L3476**：事件卡 Esc / 点外面收合时补「落账」墨幕。
  - **L7816–L7828、L7928**：事件卡出现（换章 / 债至 / 命数 / 事至）与收合墨幕。
  - **L8366、L8634–L8638**：大限 / 离山墨幕（`showDeath` / `showDeparture`）。
  - **L8776–L8780**：从后山 / 云游回到主游戏时补入画墨幕（读 `lingxu.ink.ret` session 标记）。
  - **L11747–L11751、L11945–L11946**：破境 / 渡劫墨幕（盖在既有字卡上，不新增等待、不延长流程）。
  - **L9255**：`window.__scene` 增加 `ink / inkOff / breakCine / tribCine` 取证入口（不参与玩法判定）。
- **`src/life.js`**：**无改动**（本卡纯表现层，不动判定/数值/存档结构）。
- 其余仅新增：`docs/handoff/REPORT_W7-A5.md`、`docs/review/w7/A5/`、`deliver/W7-A5/`。

## 2. 七处过场规格（≤8 处；触发条件 / 时长 / 遮挡上限 / 降级路径）

通用约束：全屏墨幕 `z-index:100`，峰值不透明度约 0.95；**不抢焦点、不 `preventDefault`、不拦键盘**；任意键 / 点击立即跳过；`motionReduced()`（系统或设置「减少动效」）直接不演、导航立即跳；`EMBED=1`（全景 iframe）不演；`document.hidden` 立即完成；无 Canvas（`getContext` 失败）走 `.css-only` 纯 CSS 墨幕（题字/题句/印章仍在）；重复触发先收上一场再开新场。

| # | 点位 | 触发条件 | 题字 / 题句（会被复述的一句） | 时长 | 遮挡上限 | 降级路径 |
|---|------|----------|-------------------------------|------|----------|----------|
| 1 | 后山进出 | 进：点「后山·三界门径」/ 更多「后山秘境·寻物」/ 秘境面板「入后山秘境」→ `openBackhill`、`#btn-shijing`、`#realm-shijing`；出：从 `shijing.html` 回 `scenes.html?scene=map`，boot 读 `lingxu.ink.ret=backhill` | 进「入山」：雾从石缝里漫出来，山路在脚下换了颜色。／出「出山」：山还在身后，灯在舆图上亮着。 | 900ms | 全屏 ≤0.9s；激活时接管鼠标点击用于跳过（不误触底下按钮）；键盘不拦截 | 减少动效/EMBED → 直接跳/不演；无 Canvas → CSS 墨幕；标记仅在 `newlife/intro/first` 时清除不演 |
| 2 | 云游进出 | 进：舆图「御剑云游」/ 更多「御剑云游」/ 秘境面板「御剑云游」→ `openYujian`；出：从 `yujian.html` 回 `scenes.html?...&yujian=return`，boot 读 `lingxu.ink.ret=yujian` | 进「御剑」：云在脚下，路在风里。／出「落地」：剑收了，云还在袖子里。 | 900ms | 同 #1 | 同 #1 |
| 3 | 事件卡出现 | `showEventCard`（`card.debug` 调试卡除外）；换章卡「换章」、账本卡「债至」、sig 卡「命数」、其余「事至」 | 「事至」：纸上落下一笔，命就拐了个弯。／「换章」：翻过这一页，山门又老了一年。／「债至」：躲得过今年，躲不过它的日子。／「命数」：有些事不是巧合。 | 620ms | 全屏 ≤0.62s；键盘直通（实测墨幕中按 2 直接选中第二项） | 减少动效/EMBED → 不演；无 Canvas → CSS 墨幕 |
| 4 | 事件卡收合 | 选完点「继续」/回车/空格（`go()` 与 `lx-card-out` 同帧）或 Esc 收掉事件卡 | 「落账」：这一页翻过去，账还在。 | 620ms | 全屏 ≤0.62s；同 #3 | 同 #3；`go()` 已触发时 `closePanel` 不重复触发 |
| 5 | 破境 | 破境三选一结算后 `playBreak`（成 / 败） | 「破境」成：骨节里响了一声，像冰河开了一道缝。／败：门没开。你把这一关记在了身上。 | 900ms | 盖在既有 `#break-cine` 上 ≤0.9s；不新增等待；点击/按键可跳过 | 同 #3；既有字卡照常可跳 |
| 6 | 渡劫 | 渡劫台「引雷」结算后 `playTrib`（pass / saved / guarded / fail） | 「渡劫」：云压下来，台上只剩你和天。 | 900ms | 盖在既有 `#trib-cine` 上 ≤0.9s；不新增等待；点击/按键可跳过 | 同 #5 |
| 7 | 大限 | `showDeath`（寿终/身死/渡劫定局/未竟）与 `showDeparture`（离山「出」） | 题字用落款（终/传/灯/井/碑/出…）；题句取四族句：雷散了。你站在台上，没有倒。／灯还亮着，油只剩一夜。／剑断在石阶上，风从断口吹过去。／山脚下有一扇窗，黄昏时亮着。；「传」：有人接着活。；「出」：门关上了。山还在那里，你不在了。 | 1000ms | 全屏 ≤1.0s；同 #3 | 同 #3 |

> 合计 **7 处**（后山进出与云游进出各算 1 处，含进出两向），满足卡面「≤8 处」；每处 0.62–1.0s，满足 0.6–1.2s。

## 3. 可截图画面与题句（对应「10 分钟 ≥2 个想截图时刻」）

- 画面语言：全屏墨幕（Canvas 墨团 + 飞白横扫 + 淡墨圆相 + 纸色晕边）+ 大号宋体题字 + 细金分隔线 + 一句题句 + 右下朱印「墟」；同一处点位种子固定，墨形可复现。
- 序列截图（1440×900 与 390×844 各一套，共 18 张）：
  - `ink-backhillOut`（入山）、`ink-backhillIn`（出山）
  - `ink-yujianOut`（御剑）、`ink-yujianIn`（落地）
  - `ink-cardIn`（事至）、`ink-cardOut`（落账）
  - `ink-break`（破境）、`ink-trib`（渡劫）、`ink-death`（大限）
- 实机流程截图（1440）：`flow-card-in` / `flow-card-out` / `flow-backhill-out` / `flow-backhill-in` / `flow-yujian-out` / `flow-yujian-in` / `flow-break` / `flow-trib` / `flow-death`；降级：`fallback-css-only-1440`。
- 录屏：`A5-1440x900.mp4`（35.08s）、`A5-390x844.mp4`（13.76s），均 ≤60s。

## 4. 验证（命令 + 结果）

| 门禁 | 结果 | 证据 |
|------|------|------|
| `node --check src/scenes.js src/life.js scripts/release-check.mjs scripts/validate-content.mjs` | OK（全部 exit 0） | `docs/review/w7/A5/gates/node-check.log` |
| `node scripts/validate-content.mjs` | **ERROR 0 · WARN 2**（全绿） | `docs/review/w7/A5/gates/validate-content.log` |
| `node scripts/test-first-hour.mjs` | **PASS 88 · FAIL 0 · WARN 1**（Ⅲ-7 accepted WARN） | `docs/review/w7/A5/gates/test-first-hour.log` |
| `node scripts/test-endings.mjs` | **99 PASS / 0 FAIL** | `docs/review/w7/A5/gates/test-endings.log` |
| `node scripts/test-goals.mjs` | **PASS 41 · FAIL 0** | `docs/review/w7/A5/gates/test-goals.log` |
| `node scripts/check-chain.mjs` | OK（回山双消费 / 回山新行断言通过） | `docs/review/w7/A5/gates/check-chain.log` |
| `npm run build:all` | exit 0（vite + clean-dist + shijing/petal/petal2d/yujian/viewer） | `docs/review/w7/A5/gates/build-all.log` |
| `npm run release:check` | **38 PASS / 0 FAIL · 全部通过** | `docs/review/w7/A5/gates/release-check.log` |
| 实机浏览器回归 `tools/test-a5.py` | **60 / 60 PASS**，无 JS 运行时错误 | `docs/review/w7/A5/test.log`、`results.json` |

浏览器回归关键项（Playwright + 系统 Chrome，`127.0.0.1:8765/dist`）：

- 事件卡出现：墨幕+「事至」出现，0.62s 自动收，卡正常打开；**墨幕期间按数字键 2 直接选中第二项**（不挡键盘）；「继续」收合出现「落账」，0.62s 后卡收起。
- 跳过：墨幕中按任意键立即收，事件卡仍在。
- 后山：点入口出现「入山」→ 跳 `shijing.html`；回 `scenes.html?scene=map` 出现「出山」，1s 后自动收。
- 云游：点入口出现「御剑」→ 跳 `yujian.html`；回 `scenes.html?scene=map&yujian=return` 出现「落地」。
- 破境 / 渡劫：墨幕「破境」/「渡劫」出现，0.9s 后露出既有 `#break-cine` / `#trib-cine` 字卡。
- 大限：`showDeath`（心魔三问跳过后）出现大限墨幕，1s 后露出大限页。
- 降级：`reduceMotion=true` 时墨幕不演；`getContext` 返回 null 时走 `.css-only` 仍显示题字/题句。
- 1440×900 与 390×844 各 9 个点位 hold 峰值截图均正确显示题字/题句/印章，`inkOff` 后立即收。

## 5. 证据路径

- 截图：`docs/review/w7/A5/shots/`（28 张：1440×900 19 张含 9 张流程 + 1 张 CSS 降级 + 9 张点位；390×844 9 张）
- 录屏：`docs/review/w7/A5/rec/A5-1440x900.mp4`、`A5-390x844.mp4`
- 门禁日志：`docs/review/w7/A5/gates/*.log`
- 回归脚本与输出：`docs/review/w7/A5/tools/test-a5.py`、`record-a5.py`、`test.log`、`results.json`、`record.log`
- 交付镜像：`deliver/W7-A5/`（本报告 + evidence 全量镜像）

## 6. 已知限制与说明

- **A6 未做**：首小时惊喜点 40 世模拟/自然引导属 W7-A6，见 DISPATCH §3；本卡未触碰。
- **鼠标点击行为**：墨幕激活时接管鼠标点击用于「跳过」（避免 0.62s 内误点事件卡选项）；键盘完全直通、不 `preventDefault`（实测数字键直接选卡）。若 lead 希望鼠标也穿透，可把 `.ink-wash.on` 的 `pointer-events` 改回 `none`（一行 CSS），但会有误触选项风险。
- **进出子页**：未改 `shijing.html` / `yujian.html`；离场墨幕在主游戏侧播完再跳，回主游戏侧凭 `sessionStorage` 标记补入画墨幕。若玩家经「云游→后山→主游戏」多跳，回到主游戏显示的是「落地」而非「出山」（同属回山入画，影响极小）。
- **大限题字**：实际流程用落款 `seal`（终/传/结局名），`ink-death-*` hold 截图用默认题字「大限」；两种口径都已在测试覆盖。
- **无 Canvas 降级**：`.css-only` 为纯 CSS 墨幕（无墨团/飞白），题字、题句、印章保留；实测通过。
- 不改路由/存档 key；未 push integration/main、未 force；无新增依赖、无新增素材文件。

## 7. 交付物

- `deliver/W7-A5/REPORT_W7-A5.md`（本报告）
- `deliver/W7-A5/evidence/`（`shots/`、`rec/`、`gates/`、`test.log`、`results.json`、`tools/`）
- `docs/handoff/REPORT_W7-A5.md`
- `docs/review/w7/A5/`
- 分支 `deliver/W7-A5` 提交 + 共享目录 bundle：`/trae/shared/agv2_5dbbfa59293aa09707061bb1278d46233fc4af9b/W7-A5/W7-A5.bundle`
