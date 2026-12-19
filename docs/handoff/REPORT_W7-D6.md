# REPORT_W7-D6 · 后山/云游入口前置

- **碰热文件：是**（`src/scenes.js`、`scenes.html`；两文件顶部均已加 `W7-D6 标注段`）
  - `src/scenes.js`：L20–27 标注/引入；L881–888 HOUR_TIPS 云游文案与后山条目；L930–972 `hourTipHtml` 支持可选行动按钮 + `syncPanelHourTips` 绑定「去后山」；L1010 云游提示改 18 岁判定；L3631 宗门广场面板挂后山引导（排在灵根卡前，390 首屏可见）；L9850–9862 只读验收 API `__entryGuides`。
  - `scenes.html`：L3 标注；L4318–4324 新增 `.hour-tip-acts` / `.hour-tip-go` 按钮样式（390 触控 44px）。
  - 未改路由、未改/未新增存档 key（复用 `lingxu.hour.v1` 的 `done` 表）；未改 `src/life.js`、`src/data_*.js`、`src/main.js`、`index.html`。
- 日期：2026-12-19（Asia/Shanghai）
- 分支：`deliver/W7-D6`
- 基线：`lingxu/integration` @ `d769fbb`
- 依据：`main @ b348172` 的 `docs/handoff/DISPATCH_W7_BRILLIANT.md` **W7-D6 卡面** + `RULINGS_2026-12-18.md`（含 R-18-08）
- 边界：只做 D6；不重复/不回退已上线的 D1、D2（`deliver/W7-D2`）、D3、D4（`deliver/W7-D4`）、D5；未推 `main`/`integration`、未 force；未提交 `node_modules/`、`dist/`、构建产物或凭据。

---

## 1. 结论摘要

| 卡面要求 | 实现 | 验收结果 |
|---|---|---|
| 16 岁起「宗门广场」1 次后山引导（可关） | 在宗门广场面板（测灵根后）挂现有 `.hour-tip` 样式引导；标题「新手指引 · 后山」，正文指向舆图北边「后山秘境」与右上「更多 → 后山秘境 · 寻物」；带 `×` 与「去后山」按钮 | 1440/390 均显示；测灵根后可出现；`×` 关闭 0.5–0.9ms，写 `done.backhill=1`，重开面板不再出现；「去后山」直达 `shijing.html?from=scenes` 并同时记已读 |
| 18 岁 1 次云游提示 | 沿用 `HOUR_TIPS.yujian` 浮层（`#hour-guide`），触发年龄从 17 岁改为 18 岁（`yujianHintDue`）；正文补上「更多 → 御剑云游」入口 | 18 岁舆图出现；`知道了`/`×` 关闭 20.7–22.3ms，写 `done.yujian=1`，刷新不重播；不点则 14 秒自收（实测 14023.7ms） |
| 「更多」常驻入口 | 保留基线既有 `#btn-shijing`（后山秘境 · 寻物）与 `#btn-yujian`（御剑云游）在 `#hud-more` 中常驻，不加年龄门槛、不做隐藏 | 1440/390 展开「更多」均可见（141×44 / 触控 ≥44px）；点击分别直达 `shijing.html?from=scenes`、`yujian.html?from=more` |
| 不新增独立入口页 | 复用既有 `openBackhill(true)` / `openYujian('guide'|'more')`；新增文件仅为纯规则模块 `src/entry-guides.js` 与专项测试 | 无新 HTML 页；所有入口走既有路由 |
| 首小时走查无回归 | 引导沿用现有首小时层（同一时间只 1 层、面板内提示、面板/浮层互斥）；已读写同一 `lingxu.hour.v1` | `test-first-hour` 88 PASS / 0 FAIL / 1 WARN；`test-yujian` 39 PASS / 0 FAIL；其余门禁全过 |
| reduceMotion / 低画质降级 | 引导本身零动画，沿用全局 `html[data-motion="reduce"]` 与 `body.q-low` 规则；两档下内容完整可见、可点 | 实测 `animationName=none`、`transitionDuration=0.001s`（reduce）/`0.00001s`（low）；截图 8 张 |
| 实测耗时 / 遮挡上限 | 见 §3 | 见 §3（列表/截图/JSON 全量） |

---

## 2. 改动文件与行号

| 文件 | 行号（基线后） | 改动 |
|---|---|---|
| `src/entry-guides.js`（新增，39 行） | 1–39 | 纯规则与文案：`BACKHILL_GUIDE`（key=`backhill`、minYear=16、cta=`去后山`）、`YUJIAN_HINT`（key=`yujian`、year=18）、`backhillGuideDue`、`yujianHintDue`、`entryGuideFlags`；不读/写 DOM 与存储 |
| `src/scenes.js`（**热文件**，顶部标注段 L20–25） | L27 | 引入 `entry-guides.js` 规则与文案 |
| | L881–888 | `HOUR_TIPS.yujian` 文案改为 `YUJIAN_HINT.text`（补「更多 → 御剑云游」）；新增 `HOUR_TIPS.backhill`（仅面板内 `hourTipHtml` 使用，不入舆情浮层队列） |
| | L930–947 | `hourTipHtml`：支持 `tip.cta`，渲染 `.hour-tip-acts > .hour-tip-go[data-hour-tip-go]` |
| | L949–972 | `syncPanelHourTips`：保留 `×` 关闭（记已读并移除）；新增「去后山」点击：记 `done.backhill` → `closePanel()` → `openBackhill(true)`（回退路径保留） |
| | L1010 | `hourDueFloatTip`：云游提示改为 `yujianHintDue({ year, done })`（18 岁起，旧档已读不重播） |
| | L3631 | `panelGate`：16 岁 + 已测灵根 + 未读时在灵根卡之前挂后山引导（保证 390 首屏可见） |
| | L9850–9862 | `window.__entryGuides`：只读验收接口（`flags()` / `due()`），供实机证据与回归读取 |
| `scenes.html`（**热文件**，顶部标注段 L3） | L3 | 加 W7-D6 标注段 |
| | L4318–4324 | 新增 `.hour-tip-acts` / `.hour-tip-go` 样式（桌面 min-height 36px，≤820px 44px）；无动画/过渡 |
| `scripts/test-entry-guides.mjs`（新增，102 行） | 1–102 | 30 条 Node 专项断言：年龄门槛、一次性、可关、CTA、更多常驻、无新入口页、无新存档 key、降级路径 |
| `docs/handoff/REPORT_W7-D6.md`（新增） | 全文 | 本报告 |
| `docs/review/w7/D6/`（新增） | — | `capture.py`、`browser-evidence.json`、`shots/`（16 张）、`videos/`（2 段 mp4）、`logs/`（门禁原始输出） |

未改：`src/life.js`、`src/data_*.js`、`src/main.js`、`index.html`、`src/settings.js`、`src/save-keys.js`、`package.json`、`scripts/release-check.mjs`。

---

## 3. 实测耗时、遮挡上限、reduceMotion 与低画质降级

> 数据来源：`docs/review/w7/D6/browser-evidence.json`（真实 Chromium `/opt/google/chrome/chrome`，Playwright 驱动，两视口 1440×900 / 390×844；复跑：`python3 docs/review/w7/D6/capture.py`，需先 `build:all`）。

### 3.1 实测耗时

| 场景 | 1440×900 | 390×844 | 说明 |
|---|---:|---:|---|
| 宗门广场：点「按手于石上」→ 后山引导出现（含测灵根重绘） | 206.7ms（另次 36.8ms） | 45.0ms（另次 32.5ms） | `page.evaluate` 内 `performance.now()` 包围点击；同一帧内插入 `.hour-tip`，无额外定时器 |
| 后山引导点 `×` 关闭 | 1.0ms | 0.6ms | 关闭后 `.hour-tip` 立即移除、写 `done.backhill=1` |
| 后山引导点「去后山」→ 导航提交 | 3.7ms | 4.2ms | 点击同步写 `done.backhill=1` 并走 `openBackhill(true)`；实测落到 `shijing.html?from=scenes` |
| 18 岁 `render('map')` → 云游提示出现 | 274.9ms | 281.2ms | 走既有 `renderScene` 260ms 换图定时器 + `syncHud → syncHourGuide`；提示本身渲染零延迟 |
| 云游提示点「知道了」关闭 | 23.6ms | 21.2ms | 同步隐藏 `#hour-guide` + 写 `done.yujian=1` |
| 云游提示不点、自动收起 | 14024.2ms | 同逻辑（未重复等 14s） | 既有 14000ms 定时器实测值（允许 ±1s 定时抖动） |

### 3.2 遮挡上限

| 形态 | 1440×900 | 390×844 | 结论 |
|---|---|---|---|
| 后山引导（面板内流式 `.hour-tip`） | 542×139，位置 left 449 / top 178，完全在视口内 | 301×190，left 45 / top 207，完全在视口内 | 不浮层、不遮按钮；在灵根卡之前，手机首屏可见（截图 `*-plaza-backhill-guide.png`） |
| 云游提示（`#hour-guide` 浮层） | 560×138，left 440 / top 613，占视口 **5.96%**，与 `#map-dock` 重叠面积 **0px** | 370×155，left 10 / top 396，占视口 **17.42%**，与 `#map-dock` 重叠面积 **0px** | 位于底部行动栏上方，留 8px 间隙；卡片 `pointer-events:none`、仅按钮可点；卡片中心 `elementFromPoint` 命中舆图热点（可点穿） |
| 面板/抽屉 | 「更多」抽屉 157×428，`scrollH == clientH`（无需滚动） | 同尺寸，后山/云游两行均在视口内（y=374 / 420） | 两视口 `scrollWidth == innerWidth`（无横向滚动） |

### 3.3 `reduceMotion` 与低画质降级路径

| 模式 | 触发 | 行为 | 实测（1440 / 390） | 证据 |
|---|---|---|---|---|
| 正常 | 默认 | 面板引导静态；云游浮层静态、14 秒自收 | 引导 `animationName=none`、`transitionDuration=0s` | `1440/390-plaza-backhill-guide.png`、`1440/390-cloud-hint-18.png`、`1440/390-more-entries.png` |
| `reduceMotion` | 设置「减少动效」开（或系统 prefers-reduced-motion） | 走全局 `html[data-motion="reduce"]`：`animation-duration:1ms`、`transition-duration:1ms`；引导本身无动画，信息一次给全，可正常关闭/前往 | `htmlMotion=reduce`；引导 `animationName=none`、`transitionDuration=0.001s`；内容/按钮完整 | `1440/390-plaza-guide-reduced.png`、`1440/390-cloud-hint-reduced.png` |
| 低画质 | 设置「画质 · 低」 | 走全局 `body.q-low`：动效/过渡降到 0.01ms，面板/浮层阴影关闭；引导内容与入口不变 | `bodyCls` 含 `q-low`；引导 `animationName=none`、`transitionDuration=0.00001s` | `1440/390-plaza-guide-low.png`、`1440/390-cloud-hint-low.png` |

> 两档下降后仍可完成全部操作：`×` 关闭、`去后山` 导航、`知道了` 关闭在 reduced/low 截图中均可见（本卡引导为零新增动画元素，因此没有额外的降级分支需要隐藏）。

---

## 4. 验收命令与原始结果

环境：Linux / Node v22.23.4 / npm 10.9.9；真实 Chromium `/opt/google/chrome/chrome`；`npm ci --ignore-scripts`（仅构建用，不提交 `node_modules/`）。

```text
$ node --check src/scenes.js && node --check src/entry-guides.js && node --check scripts/test-entry-guides.mjs
ALL_CHECK_OK（退出码 0）

$ node scripts/test-entry-guides.mjs
W7-D6 入口引导：PASS 30 · FAIL 0

$ node scripts/test-first-hour.mjs
PASS 88 · FAIL 0 · WARN 1
WARN 项：Ⅲ-7 陈执事记忆点在自然排期里不可靠（既有 WARN，未改）

$ node scripts/test-endings.mjs
===== 99 PASS / 0 FAIL =====

$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2

$ node scripts/check-chain.mjs
（退出码 0；链与回山账检查 OK）

$ node scripts/test-yujian.mjs
J-01 云游接入：PASS 39 · FAIL 0

$ npm run build:all
（退出码 0；dist/scenes.js、dist/scenes.html、dist/shijing.html、dist/yujian.html 等重建完成）

$ npm run release:check
38 PASS / 0 FAIL（全部通过，退出码 0）

$ python3 docs/review/w7/D6/capture.py
assertions 13/13 = true（两视口引导出现/可关/CTA/云游 18 岁/自收/更多常驻/导航/无遮挡/无横向溢出/无 pageerror/reduced/low）
```

逐项原始输出保存在 `docs/review/w7/D6/logs/`：`node-check.log`、`test-entry-guides.log`、`test-first-hour.log`、`test-endings.log`、`validate-content.log`、`check-chain.log`、`test-yujian.log`、`build-all.log`、`release-check.log`。

---

## 5. 证据清单

`docs/review/w7/D6/`：

- `shots/1440-plaza-backhill-guide.png` / `390-plaza-backhill-guide.png`：测灵根后宗门广场后山引导（正常）
- `shots/1440-plaza-guide-cta.png` / `390-plaza-guide-cta.png`：后山引导「去后山」按钮
- `shots/1440-cloud-hint-18.png` / `390-cloud-hint-18.png`：18 岁舆图云游提示
- `shots/1440-more-entries.png` / `390-more-entries.png`：「更多」抽屉常驻后山/云游入口
- `shots/1440-plaza-guide-reduced.png` / `390-plaza-guide-reduced.png`、`shots/1440-cloud-hint-reduced.png` / `390-cloud-hint-reduced.png`：reduceMotion
- `shots/1440-plaza-guide-low.png` / `390-plaza-guide-low.png`、`shots/1440-cloud-hint-low.png` / `390-cloud-hint-low.png`：低画质
- `videos/1440-d6-flow.mp4`（11.5s）、`videos/390-d6-flow.mp4`（10.3s）：更多抽屉 → 18 岁云游提示 → 宗门广场测灵根 → 后山引导 → 去后山（≤60s）
- `browser-evidence.json`：实测耗时/矩形/遮挡/降级/导航/0 pageerror 全量数据
- `capture.py`：可复跑采集脚本（只读 `dist/`，不写源码）
- `logs/`：门禁原始输出

---

## 6. 已知限制与给 lead 的说明

1. **后山引导在「测过灵根后」出现**：宗门广场首访就是首局测灵根漏斗，为避免首屏同时塞两件事，引导排在按手之后（即灵根卡上方、同一面板重绘）；16 岁起只要测过灵根、未看过就出现一次。若 lead 希望未测灵根也先显示，可把 `backhillGuideDue` 的 `hasSpirit` 条件去掉（本卡按「首小时走查无回归」优先保留现顺序）。
2. **18 岁云游提示在舆图浮层出现**：与既有首小时提示同一套互斥规则；若 18 岁当拍同时开着择路兜底卡/面板，提示会在关闭卡片后的下一拍出现（`hourModalOpen` 既有行为，不是 D6 新增）。
3. **「更多」常驻入口基线已存在**：`#btn-shijing`、`#btn-yujian` 在基线 `d769fbb` 的 `#hud-more` 中已常驻且无年龄门槛；本卡不改其路由与文案，只把它纳入专项测试锁定并与两条引导文案对齐。
4. **存档 key**：复用 `lingxu.hour.v1` 的 `done.backhill` / `done.yujian`（后者为既有键，老档已读不会重播）；未新增 key、未改 `lingxu.save.v1` / `lingxu.yujian.v1`。
5. **不改路由**：无新入口页；后山走既有 `shijing.html?from=scenes`，云游走既有 `yujian.html?from=more`（「更多」）/`from=guide`（引导按钮分支，当前 UI 仅后山有 CTA）。

---

## 7. 推送回执

- 分支：`deliver/W7-D6`（只 push 本分支；未 push `main` / `integration`；未 force）
- 代码/报告/证据提交：`6dcd8721bb01b71eed982f5ab20295087f8f4651`（`6dcd872 feat(W7-D6): 后山/云游入口前置（16岁宗门广场后山引导/18岁云游提示/更多常驻入口）`）
- 交付收尾提交：本回填 docs 提交（随后快进，最终 tip 以 `ls-remote` 为准）
- 推送命令：`GIT_TERMINAL_PROMPT=0 GIT_ASKPASS=<临时脚本> LINGXU_TOKEN=<token> git -c credential.helper= push -u origin deliver/W7-D6` → exit 0（`* [new branch] deliver/W7-D6 -> deliver/W7-D6`）
- `ls-remote` 实测（推送后）：
  - `refs/heads/deliver/W7-D6` = `6dcd8721bb01b71eed982f5ab20295087f8f4651`（随后由本回填 docs 提交快进）
  - `refs/heads/lingxu/integration` = `b00c2f2ad20a457cfb8b04ab4b866f9c2c46b845`（基线用 `d769fbb`；未由本卡改动）
  - `refs/heads/main` = `60b7e3abd7e160971e56ede01dc412d49b8c5a16`（D6 派单文读自 `main@b348172`；未由本卡改动）
- 未触发 403；token 仅经临时 `GIT_ASKPASS`（Username→`x-access-token`，Password→token）使用，已清 `credential.helper`，未写入报告/日志/remote。
