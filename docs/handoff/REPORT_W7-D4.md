# REPORT_W7-D4 · 年度行动 2.0（选择感）

> **碰热文件顶部标注段**
> - 碰热文件：`src/scenes.js`、`scenes.html`。
> - **`src/life.js`：未碰（0 行改动）**；`src/data_*.js`（含 `data_actions.js`）、`src/save-keys.js`、路由、版本号均未改。
> - `src/scenes.js`
>   - `L1–8`：W7-D4 标注段（回滚说明）。
>   - `L33–36`：引入 `src/annual-cards.js` 只读展示层。
>   - `L1913–2190`：新增 `annualCardEnv()`、`d4MiniRowsHtml()`、`d4CardHtml()`、`openAnnualCards()`、`openAnnualConfirmForAction()`；改写 `openAnnualAction()` 的选项卡为「收益 / 风险 / 耗时」并在点选后进入确认页（`resolveAnnualOption()` 及 `life.resolveAction(...,{mode:'v2'})` 原样保留）。
>   - `L3374–3380`：舆图底栏新增 `#dock-cards` 点击入口。
>   - `L10017`：`window.__scene` 只增 `annualCards / annualConfirm / annualEnv / openAnnualCards / openAnnualConfirm` 诊断口。
> - `scenes.html`
>   - `L2–3`：W7-D4 标注段。
>   - `L1410–1411`：`.dock-act.dock-cards` 入口样式。
>   - `L1753–1841`：只增 `.d4-*` 样式（三张行动卡、收益/风险/耗时标签、确认页、降级/390 适配、d4 面板打开时让出 `#life-goal`）。
>   - `L4519`：底栏新增「行动卡 · 三张」按钮（`#dock-cards`）。
> - 已上线 D1（斗法 2.0）/ D3（丹符手感）/ D5（破境演出）未重写、未回退；相关测试均保持 0 FAIL。

- 日期：2026-12-19（Asia/Shanghai）
- 基线：`lingxu/integration` @ `d769fbb`（含 D1 / D3 / D5）
- 依据：`main` @ `b348172` 的 `docs/handoff/DISPATCH_W7_BRILLIANT.md` **W7-D4 卡面** + `docs/handoff/RULINGS_2026-12-18.md`（含 R-18-08）
- 交付分支：`deliver/W7-D4`（未推 `integration` / `main`，未 force，未改路由与存档 key）
- 范围：只做 **D4 年度行动 2.0（选择感）**；不改数值公式（只调展示）

---

## 1. 结论摘要

| 项 | 结果 |
|---|---|
| 每年 3 张行动卡 | 新增 `src/annual-cards.js`：按境界 / 状态从六种行动（修炼 / 历练 / 访友 / 营生 / 探后山 / 休养）里选 3 张不重复的卡；每年换手 |
| 每张写「收益 + 风险 + 耗时」 | 三张卡与既有六种行动选项卡都逐行标注 `收益` / `风险` / `耗时`；耗时写清 `耗 N 年 · 寿元 -N 年`（高境按光阴倍率 1/2/3 年） |
| 点选后确认「这一年会失去什么」 | 新增确认页，标题固定「这一年会失去什么」：寿元 `-N 年` + 年岁/余寿变化 + 光阴机会成本 + 必付代价（灵石/丹）+ 风险判定 + 换来的 / 仍要担的；入口类写「不占本年」 |
| 不改数值公式（只调展示） | `src/annual-cards.js` 只读 `life.actionList / actionOptions / recommendedAction` 等；不写 state、不调 `resolveAction / spend / save`；实际结算仍走原有 `life.resolveAction(state, actionId, optionId, {mode:'v2'})` |
| 40 世指标不降 | `sim-pace --runs=40` 改前/改后前 12 行逐字节一致：中位 119 卡、重复 10 张（0.21%）、空档年 0、年度行动中位 59 |
| 耗时 / 遮挡 / 降级（实测） | 正常：三张卡入场声明 340ms（220ms + 2×60ms 错峰），点击→卡面完全可读实测 **407.6–473.9ms**；确认页切换实测 **300.9–324.0ms**（1440）/ **208.9ms**（390）；声明自动遮挡上限 **500ms**；`reduceMotion` / 低画质：CSS 动画 0 个，实测 **15.8–32.3ms**、卡面 reveal **≤0.9ms** |
| 1440/390 布局 | 两视口均 3 张卡、无横向溢出（`overflowX=false`）；面板占比 1440 为 32.9%（640×667）、390 为 71.4%（367×641） |
| 专项测试 | 新增 `scripts/test-annual-cards.mjs`：**43 PASS / 0 FAIL**；`test-actions` 75/0、`test-duel` 199/0、`test-alchemy` 125/0、`test-alchemy-feel` 14/0、`test-breaking` 108/0、`test-breaking-cine` 135/0 均保持 0 FAIL |
| 门禁 | `node --check` 435/435 BAD 0；`validate-content` ERROR 0 · WARN 2；`test-first-hour` 88/0/1；`test-endings` 99/0；`check-chain` OK；`build:all` exit 0；`release:check` 全部通过 |
| 证据 | `docs/review/w7/D4/`：1440/390 截图 22 张、两视口录屏 2 段（11.92s / 11.36s）、`browser-evidence.json`、可复跑 `capture.py`、全部日志 |

---

## 2. 改了什么

| 文件 | 改动 |
|---|---|
| `src/annual-cards.js`（新增，346 行） | 纯展示 / 选择层：`ANNUAL_CARD_TAGS`（六类标签：修炼/历练/访友/营生/探后山/休养）；`ANNUAL_CARD_TIMING`（正常 340ms 视觉 / 500ms 遮挡上限，降级 0ms）；`handFacts` 读境界/状态；`scoreCard` 按受伤/牵挂/缺灵石/道行顶边/无灵根/有剑/高境打分 + seed/year 确定性轮换；`describeAnnualOption` 把 preview 拆成收益/风险/耗时并补状态相关必付代价；`buildAnnualHand` 返回 3 张唯一卡；`buildAnnualConfirm` 生成「这一年会失去什么」确认模型。不写 state、不调 `resolveAction`。 |
| `src/scenes.js` | 新增 `#dock-cards` 入口与三张行动卡面板；新增确认页；既有六种行动选项卡改为同样带 `收益/风险/耗时` 行，点选后也进确认页；`resolveAnnualOption`、事件池、斗法触发、年结反馈、存档流程全部未改；确认后仍走 `life.resolveAction(...,{mode:'v2'})`（D1 触发保持）。 |
| `scenes.html` | 只增 `.d4-*` 样式与 `#dock-cards` 按钮：三张卡纵向布局、收益/风险/耗时 badges、确认页失去清单与双栏 trade、`d4-degraded` / `html[data-motion="reduce"]` / `body.q-low` 静态降级、≤680px 适配（按钮全宽、trade 单列）。 |
| `scripts/test-annual-cards.mjs`（新增） | 43 条纯 Node 断言：结构/选牌/确认页/耗时降级/只读不改档/40 世抽样。 |
| 证据 | `docs/review/w7/D4/`：`shots/` 1440 + 390 截图、`videos/` 两视口录屏、`browser-evidence.json`、`capture.py`、`logs/`。 |

未改：`src/life.js`、`src/data_actions.js`、`src/data_*.js`、`src/save-keys.js`、`src/duel_v2.js`、`src/alchemy.js`、`src/break-cine.js`、`src/settings.js`、`package.json`、路由、版本号。

### 2.1 三张行动卡怎么挑（按境界 / 状态）

| 信号 | 抬上来的行动卡 | 默认做法 | 证据 |
|---|---|---|---|
| 无灵根 / 首年 / 推荐为游历 | 历练（游历） | 四处走走 · 见闻 | `test-annual-cards` Ⅱ-1、`1440-02-hand-confirm-hand.png` |
| 有未愈旧伤 | 休养（休养） | 养伤调息（`rest:recover`） | Ⅱ-2 |
| 有未了心事 | 访友（访友） | 同某人了结心事（`visit:together`） | Ⅱ-3 |
| 灵石 < 12（低至 0） | 营生（营生） | 替宗门跑腿 | Ⅱ-4、`1440-01-dock-hand.png` |
| 道行顶到境界边 或 高境（元婴+） | 修炼（静修） | 闭关打坐 | Ⅱ-5、Ⅱ-7、`1440-03-high-realm-hand.png` |
| 有剑 + 中境 | 探后山（探秘境） | 后山采药 | Ⅱ-6 |
| 其余 | 按 `seed + year` 确定性错峰轮换（同年同牌、换年换手 10 年 ≥3 种） | 该行动当前第一个可选项 | Ⅰ-8、Ⅰ-9 |

- 仍保留底栏六种行动的直接入口（不删除任何既有路径）；每张卡的确认页有「换一种做法」可打开该行动完整的 1–3 个选项。
- 卡片 `收益 / 风险 / 耗时` 全部来自当前状态下的 `life.actionOptions` 预览与只读事实，不新增/修改任何数值公式；`test-annual-cards` Ⅴ-2 验证 5 组状态调用前后 `JSON.stringify(state)` 完全一致。

### 2.2 确认页「这一年会失去什么」

- 标题与 kicker：`这一年会失去什么` / `第 N 年 · 年度行动 2.0 · 确认`。
- 清单：
  - `寿元 -N 年（第 N 年 → 第 N+N 年；余寿 L → L-N）`；高境 flow=2/3 时按倍率算（实测元婴 `60→63，余寿 263→260`）。
  - `光阴：这一年只做这一件事，别的行动都要往后推`（机会成本）。
  - 必付代价按状态写实：修器 `灵石 -min(6×flow, 现有灵石)`（50 写 -6、2 写 -2，不虚报）；服丹 `丹 -1`；卖丹写 `卖掉 N 颗`。
  - 入口类（剑冢 / 后山秘境）：`本年：不占本年寿元；进入小玩法后按玩法规则结算`，年岁/余寿不变。
  - 右侧同时写清「换来的」与「仍要担的」，避免只知道失去什么。
- 执行结果：1440 / 390 实测确认后 `year 22 → 23`（delta 1），面板关闭，按原流程进入年结/事件卡（`browser-evidence.json` → `execute`）。

---

## 3. 耗时 / 遮挡上限 / 降级路径（真实 Chromium 实测）

测试脚本：`docs/review/w7/D4/capture.py`（Playwright + `/opt/google/chrome/chrome`，真实点击 DOM、读取 `getAnimations()` / `getComputedStyle` / `performance.now()`）；结果：`docs/review/w7/D4/browser-evidence.json`（9 场景 + 2 录屏，**pageErrors 0 / consoleErrors 0**）。

### 3.1 正常 vs 降级（1440×900 / 390×844）

| 场景 | 点击→卡面完全可读 | 面板出现→卡面完全可读 | 点卡→确认页完全可读 | 确认动画结束相对面板出现 | CSS 动画 | `data-d4-degrade` |
|---|---:|---:|---:|---:|---|---|
| 1440 正常（01-dock） | 407.6ms | 380.1ms | 324.0ms | 289.7ms | 3 × `d4CardIn`（220ms，错峰 0/60/120ms）+ 1 × `d4ConfirmIn` 180ms | `0` |
| 1440 正常（02-hand-confirm） | 448.0ms | 430.5ms | 306.5ms | 273.1ms | 同上 | `0` |
| 1440 正常（03-high-realm） | **473.9ms** | 451.4ms | 300.9ms | 260.7ms | 同上 | `0` |
| 390 正常（01-hand-confirm） | 396.7ms | 381.1ms | 208.9ms | 196.2ms | 同上 | `0` |
| 1440 `reduceMotion` | **19.1ms** | 0.7ms | **28.8ms** | 0.1ms | **0 个** | `1` |
| 1440 低画质（`quality=low`） | 22.0ms | 0.9ms | 32.3ms | 0.0ms | **0 个** | `1` |
| 390 `reduceMotion` | 15.9ms | 0.0ms | 10.9ms | 0.0ms | **0 个** | `1` |
| 390 低画质 | 15.8ms | 0.2ms | 12.3ms | 0.1ms | **0 个** | `1` |

- **声明预算**（`ANNUAL_CARD_TIMING`）：正常视觉 `revealMs=340`（220ms + 2×60ms）、`confirmMs=180`、自动遮挡/阻塞硬上限 `blockMs=500`；降级全部 `0ms`。
- **实测结论**：正常最慢 473.9ms（高境 1440），在 500ms 上限内；390 最慢 396.7ms；降级最慢 32.3ms 且动画数为 0。测试断言（`test-annual-cards` Ⅳ）同时锁住 500ms 上限。
- **遮挡范围**：面板不是全屏黑幕，只盖住居中区域——1440 为 `640×667`（**32.9%** 视口），390 为 `367×641`（**71.4%** 视口）；背景沿用既有 `rgba(3,5,9,.6)` 遮罩。两视口 `scrollWidth <= innerWidth`（无横向溢出）。面板打开时只临时隐藏顶部 `#life-goal`（避免压住标题），关面板即恢复；不遮挡/锁死键盘：数字键 1–3 选卡、↑↓ 移动、Enter 选/确认、Esc 返回或关闭。
- **降级路径**：
  - `reduceMotion`（设置开关或系统 `prefers-reduced-motion`）：`html[data-motion=reduce]` 全局 1ms 规则 + `.d4-degraded` 双重关闭动画/过渡，三张卡直接可见、信息一条不少（实测 `handRevealMs 0.0–0.7ms`，截图 `1440-05-reduced-hand.png` / `390-02-reduced-hand.png`）。
  - 低画质（`quality=low`，`body.q-low`）：同样 `.d4-degraded` 0 动画，实测 `handRevealMs 0.0–0.9ms`（`1440-06-low-quality-hand.png` / `390-03-low-quality-hand.png`）。
  - 高对比度 / 字号档位：沿用既有全局规则，`.d4-*` 使用变量与换行，不新增固定宽度。

### 3.2 录屏

| 视口 | 文件 | 时长 / 大小 | 内容 |
|---|---|---|---|
| 1440×900 | `docs/review/w7/D4/videos/1440-annual-cards-flow.mp4` | 11.92s / 892 KB | 舆图点「行动卡」→ 三张卡 → 选卡确认「这一年会失去什么」→ 返回 → 再选 → 确认执行（22→23） |
| 390×844 | `docs/review/w7/D4/videos/390-annual-cards-flow.mp4` | 11.36s / 492 KB | 同上，移动视口 |

---

## 4. 40 世指标不降（`scripts/sim-pace.mjs --runs=40`）

改前（基线 `d769fbb`）与改后各跑一次，前 12 行逐字节 `diff` 为空（完整日志：`docs/review/w7/D4/logs/sim-pace-40-before.log` / `sim-pace-40-after.log`）：

| 指标 | 改前 | 改后 | 差异 |
|---|---:|---:|---:|
| 每世事件卡中位 | 119 | 119 | 0 |
| 每世唯一卡中位 | 119 | 119 | 0 |
| 40 世重复卡 | 10 张（0.21%） | 10 张（0.21%） | 0 |
| 去重率 | 99.79% | 99.79% | 0 |
| 空档年合计 | 0 | 0 | 0 |
| 年度行动中位 | 59 | 59 | 0 |
| 决策点合计（卡+行动）中位 | 177 | 177 | 0 |

原因：D4 只加展示层（`src/annual-cards.js` + `scenes.js` UI 接线 + `scenes.html` 样式），未改 `life.js` / `data_actions.js` / 结算公式。

---

## 5. 验收命令与原始结果

环境：Linux / Node v22.23.4 / npm 10.9.9；真实 Chromium（`/opt/google/chrome/chrome`）经 Python Playwright 驱动。日志全部在 `docs/review/w7/D4/logs/`。

```text
$ node --check <src/**/*.js + scripts/**/*.mjs 共 435 个>
CHECKED=435 BAD=0

$ node scripts/test-annual-cards.mjs
===== 43 PASS / 0 FAIL =====
W7-D4 年度行动卡展示层验收通过。

$ node scripts/test-actions.mjs
===== 75 PASS / 0 FAIL =====
年度行动验收通过。

$ node scripts/test-first-hour.mjs
PASS 88 · FAIL 0 · WARN 1
WARN 项：Ⅲ-7 陈执事记忆点在自然排期里不可靠（既有 WARN，未改）

$ node scripts/test-endings.mjs
===== 99 PASS / 0 FAIL =====

$ node scripts/check-chain.mjs
OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）

$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/test-duel.mjs            # D1 回归
===== 199 PASS / 0 FAIL =====

$ node scripts/test-alchemy.mjs         # D3 回归
===== 125 PASS / 0 FAIL =====
$ node scripts/test-alchemy-feel.mjs
===== 14 PASS / 0 FAIL =====

$ node scripts/test-breaking.mjs        # D5 回归
===== 108 PASS / 0 FAIL =====
$ node scripts/test-breaking-cine.mjs
===== 135 PASS / 0 FAIL =====

$ node scripts/test-save.mjs
===== 15 PASS / 0 FAIL =====

$ npm run build:all
exit 0（dist 构建通过；构建生成的根目录临时产物已清理，未提交）

$ node scripts/release-check.mjs
全部通过

$ python3 docs/review/w7/D4/capture.py
{"scenarios": 9, "pageErrors": 0, "consoleErrors": 0, ...}
```

---

## 6. 证据路径（`docs/review/w7/D4/`）

| 证据 | 路径 |
|---|---|
| 1440 舆图底栏入口（行动卡 · 三张） | `shots/1440-01-dock.png` |
| 1440 三张行动卡（按状态：历练/休养/访友） | `shots/1440-02-hand-confirm-hand.png` |
| 1440 确认页「这一年会失去什么」 | `shots/1440-02-hand-confirm-confirm.png` |
| 1440 确认后执行（22→23） | `shots/1440-02-hand-confirm-executed.png` |
| 1440 高境（元婴：历练/修炼/探后山，耗时 3 年） | `shots/1440-03-high-realm-hand.png` / `…-confirm.png` |
| 1440 既有六种行动入口（选项卡也带收益/风险/耗时） | `shots/1440-04-action-confirm-options.png` / `…-confirm.png` |
| 1440 reduceMotion / 低画质 | `shots/1440-05-reduced-hand.png`、`shots/1440-05-reduced-confirm.png`、`shots/1440-06-low-quality-hand.png`、`shots/1440-06-low-quality-confirm.png` |
| 390 三张卡 / 确认页 / 执行 | `shots/390-01-hand-confirm-hand.png`、`…-confirm.png`、`…-executed.png` |
| 390 reduceMotion / 低画质 | `shots/390-02-reduced-hand.png`、`…-confirm.png`、`shots/390-03-low-quality-hand.png`、`…-confirm.png` |
| 两视口录屏 | `videos/1440-annual-cards-flow.mp4`、`videos/390-annual-cards-flow.mp4` |
| 实测 JSON（耗时/动画/遮挡/降级/执行） | `browser-evidence.json` |
| 可复跑采集脚本 | `capture.py` |
| 测试 / 构建 / 发布日志 | `logs/node-check.log`、`logs/test-annual-cards.log`、`logs/test-actions.log`、`logs/test-first-hour.log`、`logs/test-endings.log`、`logs/test-duel.log`、`logs/test-alchemy.log`、`logs/test-alchemy-feel.log`、`logs/test-breaking.log`、`logs/test-breaking-cine.log`、`logs/test-save.log`、`logs/validate-content.log`、`logs/check-chain.log`、`logs/build-all.log`、`logs/release-check.log`、`logs/capture.log`、`logs/sim-pace-40-before.log`、`logs/sim-pace-40-after.log` |

---

## 7. 复跑命令

```bash
# 1) 纯 Node（不依赖浏览器 / dist）
node --check src/annual-cards.js && node --check src/scenes.js
node scripts/test-annual-cards.mjs      # 期望 43 PASS / 0 FAIL
node scripts/test-actions.mjs           # 期望 75 PASS / 0 FAIL
node scripts/test-first-hour.mjs        # 期望 88 PASS / 0 FAIL · 1 既有 WARN
node scripts/test-endings.mjs           # 期望 99 PASS / 0 FAIL
node scripts/check-chain.mjs            # 期望 OK
node scripts/validate-content.mjs       # 期望 ERROR 0 · WARN 2
node scripts/test-duel.mjs              # 期望 199 PASS / 0 FAIL
node scripts/test-alchemy.mjs           # 期望 125 PASS / 0 FAIL
node scripts/test-alchemy-feel.mjs      # 期望 14 PASS / 0 FAIL
node scripts/test-breaking.mjs          # 期望 108 PASS / 0 FAIL
node scripts/test-breaking-cine.mjs     # 期望 135 PASS / 0 FAIL
node scripts/test-save.mjs              # 期望 15 PASS / 0 FAIL

# 2) 构建与发布门禁
ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci
npm run build:all
node scripts/release-check.mjs

# 3) 真实浏览器证据（需 dist）
python3 docs/review/w7/D4/capture.py
```

---

## 8. 残留待拍板 / 已知限制

1. **入口形态**：保留底栏六种行动直接入口，新增「行动卡 · 三张」入口作为年度行动 2.0 主推荐面。没有删除六种行动，以免回归既有操作习惯和 D1 的年度行动触发路径；若 lead 希望三张卡完全取代底栏六键或每年自动弹出，需另定（当前不自动打断玩家）。
2. **每张卡默认做法**：卡片默认带一个当前状态下最相关做法（有牵挂→同某人了结心事；有伤→养伤调息；其余取该行动第一个可选项），确认页「换一种做法」仍可打开原有 1–3 个选项；所有选项的数值公式原样保留。
3. **确认页必付代价是展示口径**：如修器 `灵石 -min(6×flow, 现有灵石)`、服丹 `丹 -1` 只用于确认页提示，真实扣减仍由 `data_actions.js` 的 `run` 执行；`test-annual-cards` 只断言展示与只读不改档，`test-actions` 断言数值原样通过。
4. **遮挡**：面板是用户主动打开的模态，确认/返回/执行均由玩家点击或按键；自动遮挡仅指入场动画（声明 ≤500ms、实测 ≤473.9ms；降级 ≤32.3ms），面板覆盖面积 32.9%（1440）/ 71.4%（390），无横向溢出。顶部 `#life-goal` 仅在 `.d4-panel` 打开期间隐藏，关闭即恢复。
5. **未运行 / 未改**：未改 `src/life.js`、`data_actions.js`、路由、存档 key、版本号；未改 `release-check`（新增脚本是否纳入 G2 由 G2 决定）；未推 `integration` / `main`、未 force。
6. **既有 WARN**：`test-first-hour` WARN Ⅲ-7 与 `validate-content` WARN 2 均为既有项，按 R-18-03 / 既有口径保留，与 D4 无关。

---

## 9. 交付与推送记录

- 分支：`deliver/W7-D4`（基线 `lingxu/integration` @ `d769fbb`）
- 交付目录：`deliver/W7-D4/`（本报告副本 + `scripts/test-annual-cards.mjs` + `evidence/` 证据副本）
- 代码/报告/证据提交：`ea120657cf2c173426e4437b9483065b0049d429`（`feat(W7-D4): 年度行动 2.0 — 每年三张行动卡/收益风险耗时/失去确认页`）
- 推送：`git -c credential.helper= push https://github.com/Hangee-AI/xiuxian-assist.git refs/heads/deliver/W7-D4:refs/heads/deliver/W7-D4`（临时 `GIT_ASKPASS`，Username→`x-access-token` / Password→token；先清 `credential.helper`；用后删除脚本并 unset 环境变量；token 未落盘/未写入报告/未改 `.git/config`）
- 推送结果：`push_rc=0` · `* [new branch] deliver/W7-D4 -> deliver/W7-D4`（无 403，未走 bundle；未 force；未推 `integration` / `main`）
- `ls-remote` 回读（2026-12-19，推送后）：
  - `ea120657cf2c173426e4437b9483065b0049d429  refs/heads/deliver/W7-D4`（本卡交付提交；其后仅回填本节文字，快进推送）
  - `b00c2f2ad20a457cfb8b04ab4b866f9c2c46b845  refs/heads/lingxu/integration`（本卡未触碰；任务指定基线为 `d769fbb`，远端并行推进）
  - `60b7e3abd7e160971e56ede01dc412d49b8c5a16  refs/heads/main`（本卡未触碰；派单文读自 `b348172`）
