# REPORT W7-A4 · 开局命格翻牌

> **碰热文件：是**
> - **`src/scenes.js`**（热文件）：L8530–8585 新增翻牌时序常量 `FATE_FLIP` / 输入锁 `fateSetLocked()` / 清理 `clearFateAnim()` / 白话解释 `fateExplainOf()`；L8587–8718 重写 `renderFateOverlay()` 的演出层（发牌背面命/运/劫 → 3D 翻面 → 墨迹铺底 + 朱砂「定」落印、解释随选牌切换、10s 卡面限值内的输入锁）；L8731–8748 `closeFateOverlay()` 补定时器/数据集清理。
> - **`scenes.html`**（热文件）：L3160–3288 新增 `.fp-flip` / `.fp-board` / `.fp-deck` / `.fp-inkwash` / `.fp-inkline` / `.fc-inner` / `.fc-back` / `.fc-front` / `.fc-seal` / `.fp-explain` 样式与 `fpDeal`/`fpDeck`/`fpFlip`/`fpInk`/`fpWash`/`fpInkline`/`fpStamp` 关键帧；含 ≤420 窄屏收缩、`html[data-motion="reduce"]` 与 `prefers-reduced-motion: reduce` 两套降级。
> - **未碰**：`src/life.js`、`src/fates.js`、`src/data_fates.js`、`scripts/test-first-card.mjs` 等既有脚本、`package.json`、路由与存档 key；未改命格判定/数值/刷新/跳过/解锁逻辑。

- 日期：2026-12-18
- 基线：`deliver/W7-A2` @ `ed3f7f1`（A2 已把命格后置到首卡结算之后、正文压到 63 字；未用 `integration@2d1fa4f`）
- 交付分支：`deliver/W7-A4`
- 结论：**PASS**。`test-fate-flip` 31 PASS / 0 FAIL；`test-first-card`（A2）保持 10 PASS / 0 FAIL；`test-fates` 87/0；`test-first-hour` 88/0/1（既有 WARN Ⅲ-7）；`validate-content` ERROR 0 / WARN 2。

---

## 1. 与 W7-A2 的时序边界（沿用，不改）

A2 的 `_firstRunStart()`（`src/scenes.js` L8650 起）把命格三选一后置到首卡（出身卡 `o_pick`）结算之后；A4 只替换 `#fate-pick` 这一层的演出与交互锁，不碰 `_firstRunStart()` 的调用时机与回调：

`身份 → 首卡 o_pick 结算 → 命格翻牌（选/跳过）→ 第一笔已落 → 去广场测灵根`

- 首卡仍是 `o_pick`，命格翻牌仍在首卡之后弹出（`test-fate-flip` 两视口断言 `card=o_pick fateBeforeCard=false`；`test-first-card` 保持 PASS）。
- 命格判定仍在 `src/fates.js`：`offers / chooseFate / rollFates / skipFate` 原样调用；A4 新增的只是 `FATE_ROLES = ['命','运','劫']` 的顺位视觉映射与 CSS 动画。
- 跳过文案改为「跳过」+ 提示「跳过也能回看」（按钮 `title` 说明可去命簿再看再定）；跳过后仍写 `fateCardSkipped`，人物面板「去定命格」→ 命格页仍可回看三张并定下（脚本已验证）。

---

## 2. 改了什么

| 文件 | 位置 | 改动 |
|---|---|---|
| `src/scenes.js` | L8530–8585 | 新增 `FATE_ROLES`（命/运/劫）、`FATE_FLIP` 时序（发牌 380ms、翻面 640ms×3、落印、输入锁 1780ms、卡面限值 `limitMs: 10000`）；`clearFateAnim()` / `fateSetLocked()`（`inert` + `aria-busy`）/ `fateExplainOf()` |
| `src/scenes.js` | L8587–8718 | `renderFateOverlay()` 改为翻牌演出：三张背面（命/运/劫）→ 3D 翻面露出命格名 → 墨迹底/金线/朱砂「定」印落定；题眼改为「这一世，你打算怎么活」；选中牌下方显示 `line` 一句白话解释，点选另一张即切换；`fp-playing → fp-settled` 状态与 `dataset.flip/flipLockMs` 供实测；非减少动效时锁输入 1780ms（≤10s），减少动效时 `dataset.flip='reduced'`、`lockMs=0`、直接落定 |
| `src/scenes.js` | L8731–8748 | `closeFateOverlay()` 先清演出定时器/锁，再清 `dataset.flip*`，避免重开/换三张时旧定时器串台 |
| `scenes.html` | L3160–3288 | 翻牌演出 CSS：牌堆/墨晕/金线/背面/正面/朱砂印/解释条，`fpDeal`（发牌落桌回弹）、`fpFlip`（rotateY 3D 翻面）、`fpInk`/`fpWash`/`fpInkline`（墨迹）、`fpStamp`（朱砂印 1.65→0.93→1.04→1 落定）；≤820/≤420 收缩；`data-motion="reduce"` + `prefers-reduced-motion` 强制无动画 |
| `scripts/test-fate-flip.mjs` | 新增 | 真实无头 Chrome（CDP）两视口验收：首卡/时序、命/运/劫、3D 终态、输入锁拍住误点、朱砂印可见、解释随选牌切换、≤10s 输入锁与完成时长、减少动效、跳过回看、无 pageError；`--shots` / `--json` |
| `docs/review/w7/A4/` | 新增 | 截图 7 张（两视口 deal/flip/settled + reduced）、两视口录屏 2 段、`timing.json`、测试/回归日志、录屏脚本 |

---

## 3. 改前 → 改后

| 维度 | 改前（A2 @ `ed3f7f1`） | 改后（W7-A4） |
|---|---|---|
| **牌面 / 翻面** | 三张命格卡静态排在 `.fp-grid`，浮层整体 opacity 淡入，无牌背、无翻面 | 先落牌堆→三张背面（命/运/劫）逐张落桌回弹（380ms，错峰 110ms）→ 3D `rotateY(180deg)` 逐张翻面（640ms，错峰 130ms）→ 正面露出命格名/徽标 |
| **墨迹 / 朱砂** | 无 | 翻面时牌前墨晕扩散、牌下墨洗铺底、朱砂金线扫过；选中牌落朱砂「定」印（缩放回弹 + 轻微旋转），点选另一张时印随之易主并重落 |
| **一句白话解释** | 命格 `line` 只在「细看三张」里，首屏不可见 | 题眼「这一世，你打算怎么活」下方常驻一条 `line`（默认推荐「你从小运气不坏。山里人也这么说。」），点哪张换哪句 |
| **题眼 / 跳过** | 副标「选一张，或先不选。」；按钮「先不选，按常人走」 | 副标「这一世，你打算怎么活」；按钮「跳过」+ 可见提示「跳过也能回看」；跳过后人物→「去定命格」仍可回看三张并定下 |
| **输入锁** | 无输入锁 | 翻牌期间 `.fp-grid` / `.fp-actions` 置 `inert`、`wrap[aria-busy=true]`、点击守卫（程序 `.click()` 也拦住）；实测锁 **1781ms**（两视口），卡面限值 **10000ms** 内；落定后立即解锁 |
| **减少动效** | 仅有 `#fate-pick`/`.fate-card` transition none | `motionReduced()` 直接跳过发牌/翻面/落印与输入锁（`flip='reduced'`、`lockMs=0`），首帧即落定、解释即显、立即可点；CSS 侧另有两套 `animation: none !important` 兜底；实测运行中 >10ms 动画 0、翻牌子元素 `animation-name: none` |
| **字数 / 首卡** | 命格首屏 67–68 字；首卡 19.5s（1440/390） | 翻牌起手可见 **63 字**（牌背）；落定后默认 **78–79 字**（≤80）；A2 首卡仍 **19.5s**（`test-first-card` 10/0，fate=63 字） |
| **10 秒内完成** | — | 动画+落定 1.78s；含截图/校验/改选再确认的实测总耗时 1440=**4.91s**、390=**3.94s**（均 ≤10s） |
| **判定 / 存档** | 原样 | 原样：`chooseFate` / `rollFates` / `skipFate` 未改，存档 key 未改，路由未改 |

### 3.1 时长实测（`docs/review/w7/A4/timing.json`）

| 视口 | 输入锁 `lockMs` | 落定外部计时 `settleWallMs` | 命格出现→定下落定 `totalToChooseMs`* | 落定可见字数 |
|---|---:|---:|---:|---:|
| 1440×900 | 1781ms | 1940ms | 4906ms | 78 字 |
| 390×844 | 1781ms | 1932ms | 3942ms | 78 字 |
| 1440×900 · 减少动效 | 0ms | 0ms（首帧落定） | 立即 | — |

\* 含截图/断言等待；上限按卡面限值 10,000ms 断言。两视口录屏 ffprobe 时长：`fate-flip-1440x900.webm` **13.20s**、`fate-flip-390x844.webm` **11.68s**（均 ≤60s）。

---

## 4. 怎么验（复跑命令 + 结果）

```bash
# 0) 依赖与构建（本地 dist；不跑 release-check / publish）
ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci
ELECTRON_SKIP_BINARY_DOWNLOAD=1 npx vite build
node scripts/_scenes-only.mjs

# 1) A4 验收（两视口 + 减少动效 + 跳过回看；>10s / 无锁 / 漏降级均 FAIL）
node scripts/test-fate-flip.mjs --shots docs/review/w7/A4/shots --json docs/review/w7/A4/timing.json

# 2) 两视口录屏
python3 docs/review/w7/A4/tools/record-fate-flip.py

# 3) 回归
node scripts/test-first-card.mjs
node scripts/test-fates.mjs
node scripts/test-first-hour.mjs
node scripts/validate-content.mjs
```

实测输出摘要：

```text
$ node scripts/test-fate-flip.mjs --shots ... --json ...
PASS 1440x900 输入锁按卡面限值（≤10s）且实测有重量 · lockMs=1781（上限 10000ms）
PASS 1440x900 10 秒内完成一次选择并落定 · chooseMs=4906ms（含截图/校验；上限 10000ms）fateCard=shoucai
PASS 1440x900 reduced 减少动效：跳过翻牌动画且不锁输入 · motion=reduce flip=reduced lockMs=0 busy=false inert=false/false
PASS 1440x900 reduced 立即落定：解释到手、无运行中动画、立即可点确认 · running>10ms=0 animNames=none
PASS 1440x900 跳过可回看：跳过不锁命，人物→去定命格仍可回看三张并定下 · gate=true skip=true reviewCards=3 picked=fuyuan
================ 汇总 ================
PASS 31 · FAIL 0

$ node scripts/test-first-card.mjs
PASS 1440x900 首卡 ≤30s · 19.5s（o_pick · 你从哪儿来）· 目标 ≤20s
PASS 1440x900 开局每屏 ≤80 字 · identity=32字 · fate=63字(首卡后)
PASS 1440x900 命格浮层在首卡之后且「细看」可展开 · fateAfterCard=true fate=63字 展开后+357字
PASS 10 · FAIL 0（390x844 同）

$ node scripts/test-fates.mjs
===== 87 PASS / 0 FAIL =====

$ node scripts/test-first-hour.mjs
PASS 88 · FAIL 0 · WARN 1（既有 WARN Ⅲ-7 陈执事记忆点）

$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2
```

---

## 5. 证据（`docs/review/w7/A4/`）

| 证据 | 路径 |
|---|---|
| 两视口录屏（13.20s / 11.68s） | `docs/review/w7/A4/videos/fate-flip-1440x900.webm`、`fate-flip-390x844.webm` |
| 时长实测 + 断言明细 | `docs/review/w7/A4/timing.json` |
| 1440 截图（发牌 / 翻面 / 落定 / 减少动效） | `docs/review/w7/A4/shots/1440x900-01-deal.png`、`02-flip.png`、`03-settled.png`、`04-reduced.png` |
| 390 截图（发牌 / 翻面 / 落定） | `docs/review/w7/A4/shots/390x844-01-deal.png`、`02-flip.png`、`03-settled.png` |
| A4 验收日志 | `docs/review/w7/A4/test-fate-flip.log` |
| 回归日志 | `docs/review/w7/A4/logs/test-first-card.log`、`test-fates.log`、`test-first-hour.log`、`validate-content.log` |
| 录屏脚本 | `docs/review/w7/A4/tools/record-fate-flip.py` |
| 验收脚本 | `scripts/test-fate-flip.mjs` |

---

## 6. 残留待拍板 / 已知限制

1. **合入顺序**：A4 基于 `deliver/W7-A2 @ ed3f7f1`（分支已含 A2 的命格后置与压缩），不是 `integration@2d1fa4f`。lead 合入时需按 A2 → A4 顺序，或把 A4 的两处 diff 叠在 A2 之后；`scenes.js` 的 `renderFateOverlay()` 区域与 A2 同段。
2. **输入锁时长**：当前固定 `FATE_FLIP.lockMs = 1780ms`（在卡面 10s 限值内）。若 lead 觉得首开节奏偏慢，可同步调小 `FATE_FLIP.lockMs` 与 `scenes.html` 里的 `fpDeal/fpFlip/fpStamp` 延时；减少动效路径不受影响。
3. **命/运/劫 映射**：三张牌按顺位贴「命/运/劫」背标（第 1/2/3 张），不参与任何判定；若希望按命格类别固定归属，需要另给口径。
4. **减少动效验证范围**：已实测 1440 视口（设置 `reduceMotion:true` + `data-motion=reduce`），390 走同一 `renderFateOverlay()` 分支与同一套 CSS 降级；未单独录 390 减少动效。
5. **未跑**：`release:check` / `publish.sh` / 未部署；按约定不 push `integration` / `main`，不改路由与存档 key。

---

## 7. 交付与推送记录

- 分支：`deliver/W7-A4`（基线 `deliver/W7-A2` @ `ed3f7f1`）
- 代码/证据提交：`53987c7`（`feat(W7-A4): 命格翻牌 — 发牌/翻面/墨迹朱砂落定 + 输入锁与减少动效降级`）
- 交付目录：`deliver/W7-A4/`（报告副本 + `scripts/test-fate-flip.mjs` + `evidence/` 证据副本）；证据源目录：`docs/review/w7/A4/`
- 推送：`git push https://github.com/Hangee-AI/xiuxian-assist.git refs/heads/deliver/W7-A4:refs/heads/deliver/W7-A4` 成功（无 403，无需走 bundle；未 push `integration` / `main`；未 force；token 仅经临时 `GIT_ASKPASS`（Username→`x-access-token`、Password→token，先清 `credential.helper`）传入，用后脚本即删，未写入仓库/报告）。
- 远端核对：`git ls-remote https://github.com/Hangee-AI/xiuxian-assist.git refs/heads/deliver/W7-A4` → `4fa6cb5d1c1e5bdaf0570fe663a7eb7024b6c553 refs/heads/deliver/W7-A4`（本报告回填后 tip 为后续 docs 提交）。
