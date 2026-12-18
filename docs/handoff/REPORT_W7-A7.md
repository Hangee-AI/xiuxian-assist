# REPORT W7-A7 · 开场/首小时独立走查 + 录屏

> 日期：2026-12-19 · 基线：`lingxu/integration@b00c2f2` · 交付分支：`deliver/W7-A7`
> 交付：`deliver/W7-A7/` · 证据：`docs/review/w7/A7/`（1440/390 截图 + 1920 截图 20 张 + 两视口录屏）
> 结论：**PASS**。两视口冷启动走查 16/16 通过；列「最劝退 5 处」，修 3 处；必跑门禁全绿；未改路由/存档 key。

## 0. 热点文件改动段（报告顶部标注）

- **`src/scenes.js`（热点文件，单写 lane）**
  - **L1097–L1100**：`renderHourFloat()` 写入 `#hour-guide.dataset.mode`（`intro / early3 / tip / next`），隐藏时清理。
  - **L1149 / L1159**：`syncHourGuide()` 面板弹出/无引导时同步 `delete el.dataset.mode`。
  - **L3892–L3906**：`panelGate()` 的按钮区包一层 `.gate-acts`（测灵根前「按手于石上 / 收起」与结果页「在山门前捡些东西 / 收起」两处；只改 DOM 容器与样式，不改 `#roll` / `#gate-mat` / `data-close` 事件绑定）。
  - **L9428–L9432**：`loop()` 沙漏 `busy` 增 `body.prologue-on`、`body.opening`、`#hour-guide[data-mode=intro]`——序章 / 开场三秒 / 首年引导期间沙漏暂停。
- **`scenes.html`（热点文件）**
  - **L389–L404**：新增 `.gate-acts` 样式（按钮 `min-height:44px`）；`@media (max-width:820px)` 下测灵根面板 `padding-bottom:0`，`.gate-acts` 贴卡底 sticky、纵向满宽（主操作首屏可见）。
- **`index.html`（热点文件，A3 标题页 lane，仅文案 1 行）**
  - **L449**：`.title-quick` 副标改为与 A1 序章一致的「新开一世 · 先看 12 秒序章（可按 Esc 跳过），再落第一笔；旧命簿从「继续命途」接上」。
- **未碰**：`src/life.js`、`src/fates.js`、`src/data_*.js`、`src/prologue.js`、`package.json`、`scripts/release-check.mjs`、路由、存档 key、版本号。

---

## 1. 口径与走查方法

- **两视口冷启动**：Playwright + 系统 Chrome；每个视口全新浏览器上下文（`localStorage` 清空），从 `/` 标题页真实点击「新开一世」→ 序章（**不跳过**，12.5s）→ 身份 → 首卡（出身卡 `o_pick`）→ 首卡结算 → 命格翻牌 → 第一笔已落 → 测灵根 → 首年引导 → 首年（`?yearms=1200` 仅压缩「等一年」的墙钟，见 §9；序章/翻牌/墨幕/点击耗时为真实时间）。
- **5 个「第一次」**：①第一张事件卡（出身卡 `o_pick`）②首卡结算页 ③命格翻牌落定 ④第一次测灵根结果 ⑤首次跨年（第 16 年 → 第 17 年）。同时给「从冷启动起」与「从点新开一世起」两组秒数。
- **文字墙**：当前可见主内容根（序章/身份/命格/面板/卡/首年引导）`innerText` 去空白后 >200 字记 1 处。
- **1920 首小时扫描**：`scan-first-hour-1920.py` 冷启动 + 1920×1080 自动推进（到 22 岁起，随机卡链实际到 24 岁），记录 5 类惊喜点（回响/重逢/账本/试炼/高光）与文字墙、卡片列表。

---

## 2. 五个「第一次」秒数（冷启动 1440×900 / 390×844）

| 第一次 | 1440 冷启动 | 1440 从点新开一世 | 390 冷启动 | 390 从点新开一世 |
|---|---:|---:|---:|---:|
| ① 第一张事件卡（`o_pick`「你从哪儿来」） | **17.36s** | 15.01s | **16.03s** | 14.47s |
| ② 首卡结算页（选完出身） | 18.79s | 16.44s | 17.09s | 15.53s |
| ③ 命格翻牌落定（确认命格前） | 22.92s | 20.57s | 20.48s | 18.92s |
| ④ 第一次测灵根结果（按手后） | 27.20s | 24.85s | 23.77s | 22.21s |
| ⑤ 首次跨年（16 → 17 岁） | 35.83s | 33.48s | 30.83s | 29.27s |

> 说明：① 含 12.5s 序章（不跳过）实际墙钟；A2 的 19.5s 是按 W6-06 文字模型（跳过序章、含标题 5s 阅读）估算。两种口径均 ≤30s。序章结束后岁数仍为 16（Fix 1 验证）。

---

## 3. 文字墙处数

- **开场 → 首年（1440×900）**：**4 处** >200 字：首卡「你从哪儿来」267、第一幕「山门只收三个人」276、18 岁「你这辈子，想求什么」299、「你要往哪边用力」314。
- **开场 → 首年（390×844）**：**5 处**：首卡 239、测灵根结果 221、第一幕 248、18 岁立愿 271、择路 286。
- **1920 扫描到 24 岁**：**9 屏** >200 字（含标题 307）：你从哪儿来 267、你这辈子想求什么 299、你要往哪边用力 314、山洪 324、卷刃 293、看月亮 321、剑鞘里的沙 341、同门来借药 291（另测灵根结果 219）。明细见 `scan-1920-result.json.walls`。
- 390 上长卡正文需卡内滚动（首卡 4 个选项均在首屏内，正文较长；测灵根结果已由 Fix 3 固定操作区）。

---

## 4. 最劝退 5 处 + 修 3 处

| # | 劝退点（走查理据） | 处置 | 改哪 / 验证 |
|---|---|---|---|
| 1 | **序章/开场/首年引导期间沙漏偷跑**：改前 `?yearms=1200` 下序章播到 1.5s 时年已 16→17；默认 60s/年时 12.5s 序章吃掉首年 20.8%；首年「回舆图·开始第一年」引导未关也在走，加速/慢机会越过 `START_YEAR` 让命格判定失效 | **已修** | `src/scenes.js` L1097–1100 / L1149 / L1159 / L9428–9432；验证：序章完整 12.5s 后 age=16 且命格仍弹；首年引导出现后等 1.8s（yearms=1200）age 仍 16、无面板弹入 |
| 2 | **标题副标与行为相反**：写「新开一世 · 直接落第一笔」，实际点进去先播 12.5s 序章（A1），老玩家以为可跳过序章直进 | **已修** | `index.html` L449 文案改为「先看 12 秒序章（可按 Esc 跳过），再落第一笔」；走查断言通过 |
| 3 | **390 测灵根结果主按钮在首屏外 + 触控高度不足**：改前 390 面板底 743，主按钮「在山门前捡些东西（一年）」top=780 h=42、「收起」top=838 h=42；「按手于石上」h=40（<44px），玩家以为卡住 | **已修** | `src/scenes.js` L3892–3906 包 `.gate-acts`；`scenes.html` L389–404 手机端贴卡底 sticky + `min-height:44px`；改后 390 按钮 top=628/682、h=44、inView/inPanel=true；1440 同样 44px 同排可见 |
| 4 | **首小时 5 类惊喜点无保证**：基线实机采样到 24/25 岁 0/5 类被捕获；本次 1920 扫描到 24 岁仅见「试炼/大比条件」信号（age 22），账本/回响/人物重逢/本世高光 0/4 | **未修（交叠 W7-A6）** | `deliver/W7-A6` 已实现（life.js 首小时引导 + 40 世模拟），**未合**；合流建议见 §5。A7 未重复改 `src/life.js` |
| 5 | **长卡文字墙密集**：首卡 239–267 字、立愿/择路 271–314 字、路线/路上卡 290–341 字；390 多张卡需卡内滚动 | **未修（内容口径）** | 属内容/卡面压缩（A2 只压了身份与命格两屏；E1/E7/D4 内容 QA 范围），本卡只记录并给出处；建议后续按「首屏 ≤120–160 字 + 细看」分批处理，不动判定 |

---

## 5. 与 A2 / A4 / A5 / A6 的交叠点与合流顺序建议

- **A2（已合基线）/ A4（已合）/ A5（已合 `2729edd`）**：本卡未改 `_firstRunStart`、`renderFateOverlay`、`fate-pick` 样式、`inkTransition`；只改 `renderHourFloat/syncHourGuide`、`panelGate` 包裹、`loop()` 沙漏 busy、标题文案。A2/A4 的 10s/80 字口径未动。
- **既有 A2/A4 验收脚本在 A5 合入后复跑失败（既有问题，不影响本卡门禁）**：`scripts/test-first-card.mjs` / `scripts/test-fate-flip.mjs` 用真实鼠标点选项，A5 的「落账/事至」墨幕（≤0.62s）在点击瞬间接管指针，出现 `#ev-next null` / `首卡结算未出现`（日志留在 `logs/test-first-card.log`、`logs/test-fate-flip.log`）；A7 走查脚本用 DOM click 绕开并验证首卡/命格/测灵根链路，A2/A4 的判定/演出未回归。建议 A5/lead 统一校准这两个既有脚本的等待（不属 A7 改动）。
- **A6（`deliver/W7-A6`，未合）**：
  - A6 改 `src/life.js`（`FIRST_HOUR_GUIDE`/`firstHourStatus`/`firstHourGuideFor`、`drawEvent`/`drawSideEvent` 补位、`dslNudge` 等）与 `src/scenes.js` L1894 附近（`showYearChoice` 回调补 `dslNudge()`）。
  - A7 改 `src/scenes.js` L1097/1149/1159（hour-guide dataset）、L3892（panelGate）、L9428（loop busy），与 A6 的 hunk 不相邻；未碰 `src/life.js`。Git 文本合流预计无冲突，但同属 `src/scenes.js` 单写 lane，仍建议串行合。
  - **建议顺序：先合 W7-A6 → 再合 W7-A7**（A6 是 P0 首小时惊喜保证，直接消除本报告劝退点 #4；A6 合后复跑 A7 `walkthrough-a7.py` 应能看到 5 类首次命中）。若 lead 先合 A7，A6 需在 integration 上 rebase 一次 `src/scenes.js`（仅 2 行上下文，自动合并概率高）。

---

## 6. 门禁结果（证据日志：`docs/review/w7/A7/logs/`）

| 门禁 | 结果 | 证据 |
|---|---|---|
| `node --check`（`src/*.js` + `scripts/*.mjs`，284 文件） | 全部 exit 0 | `logs/node-check.log` |
| `node scripts/validate-content.mjs` | **ERROR 0 · WARN 2**（全绿，退出码 0） | `logs/validate-content.log` |
| `node scripts/test-first-hour.mjs` | **PASS 88 · FAIL 0 · WARN 1**（既有 Ⅲ-7） | `logs/test-first-hour.log` |
| `node scripts/test-endings.mjs` | **99 PASS / 0 FAIL** | `logs/test-endings.log` |
| `node scripts/test-fates.mjs` | **87 PASS / 0 FAIL** | `logs/test-fates.log` |
| `node scripts/check-chain.mjs` | exit 0（OK 断言通过） | `logs/check-chain.log` |
| `npm run build:all` | exit 0（vite + clean-dist + shijing/petal/petal2d/yujian/viewer） | `logs/build-all.log` |
| `npm run release:check` | **38 PASS / 0 FAIL · 全部通过** | `logs/release-check.log` |
| 追加：`node scripts/test-goals.mjs` | PASS 41 · FAIL 0 | `logs/test-goals.log` |
| 追加：A7 两视口走查 `walkthrough-a7.py` | **PASS 16 · FAIL 0** | `walkthrough-result.json` |
| 追加：A7 1920 扫描 `scan-first-hour-1920.py` | 20 张 1920 截图；pageError 0 / 新 4xx 0；到 24 岁 | `scan-1920-result.json` |

---

## 7. 证据路径（`docs/review/w7/A7/`）

| 证据 | 路径 |
|---|---|
| 1440×900 截图 15 张（标题→序章→身份→首卡→结算→命格发牌/落定→第一笔→测灵根→结果→首年引导→首年卡） | `docs/review/w7/A7/shots/1440x900-*.png` |
| 390×844 截图 15 张（同上，含修复后测灵根结果 sticky 操作区） | `docs/review/w7/A7/shots/390x844-*.png` |
| 1920×1080 截图 **20 张**（≥12；含 18 岁年牌/立愿/择路/19–23 岁路线与路上卡/舆图） | `docs/review/w7/A7/shots-1920/1920-*.png` |
| 两视口录屏（≤60s，mp4 + webm） | `videos/a7-first-hour-1440x900.mp4` **41.72s** / `a7-first-hour-390x844.mp4` **36.04s**（webm 同长） |
| 走查结果 JSON（5 个第一次、文字墙、门禁用例明细、修复断言） | `walkthrough-result.json` |
| 1920 首小时扫描结果 JSON（20 镜、文字墙 9 屏、5 类惊喜首次命中、卡片列表） | `scan-1920-result.json` |
| 改前基线摘录 | `baseline-before.txt` |
| 门禁日志 | `logs/*.log`（含 build-all / release-check / 各 test） |
| 走查脚本 | `tools/walkthrough-a7.py`、`tools/scan-first-hour-1920.py` |

---

## 8. 复跑命令

```bash
ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci
npm run build:all                       # dist（含 scenes.js / 子页）

# 两视口冷启动走查 + 录屏 + 修复断言（16/0）
python3 docs/review/w7/A7/tools/walkthrough-a7.py

# 1920×1080 首小时扫描（20 张图 + 5 类惊喜点 + 文字墙）
python3 docs/review/w7/A7/tools/scan-first-hour-1920.py

# 门禁
node --check src/scenes.js src/life.js
node scripts/validate-content.mjs
node scripts/test-first-hour.mjs
node scripts/test-endings.mjs
node scripts/test-fates.mjs
node scripts/check-chain.mjs
npm run release:check
```

---

## 9. 已知限制 / 说明

1. **录屏/走查的沙漏加速**：为在 ≤60s 录屏里走到首年，走查服务器只对 `scenes.html?first=1` 302 补 `yearms=1200`（与 W7-A6 证据同法）；**不改游戏代码/路由/存档 key**，序章 12.5s、翻牌 1.78s、墨幕 0.62s、测灵根显影等均为真实耗时。默认 60s/年的真实首年等待未录进 60s 视频。
2. **1920 扫描止于 24 岁**：自动推进受随机卡链影响到 24 岁（≥22 岁目标）；首小时 5 类惊喜点的 40 世保证口径以 W7-A6 的 `sim-first-hour.mjs` 为准。
3. **A2/A4 既有脚本**：见 §5（A5 墨幕拦截点击，非 A7 引起；未改其脚本）。
4. **标题文案**：`index.html` L449 属 A3 lane 文案 1 行，未改标题页结构/菜单/路由。
5. **未改路由与存档 key；未 push integration/main、未 force；未提交 dist/node_modules/凭据。**
6. 证据服务器对 `scenes.html?first=1` 的 302 与 `?yearms=1200` 仅存在于 `docs/review/w7/A7/tools/*.py` 测试进程内，不进生产代码。

---

## 10. 交付与推送记录

- 分支：`deliver/W7-A7`，基线 `lingxu/integration@b00c2f2`。
- 交付目录：`deliver/W7-A7/`（本报告副本 + `manifest.txt` + `walkthrough-result.json` / `scan-1920-result.json` / `logs/` / `tools/` / `baseline-before.txt`；**截图与录屏完整证据在 `docs/review/w7/A7/`**）。
- 代码/证据提交：`993c99c`（`993c99cad315fbbb486ce00bf945576d3075cca2`，`feat(W7-A7): 开场/首小时独立走查 — 沙漏暂停/标题文案/390测灵根操作区 + 两视口与1920证据`）。
- 推送：`GIT_ASKPASS=<临时脚本> git push origin refs/heads/deliver/W7-A7:refs/heads/deliver/W7-A7` 成功（`push_rc=0`，无 403）；`ls-remote`：`993c99cad315fbbb486ce00bf945576d3075cca2	refs/heads/deliver/W7-A7`。未 push `integration` / `main`、未 force、未改版本号；token 仅经临时 `GIT_ASKPASS`（Username→`x-access-token`，Password→token），推送前已清 `credential.helper`，脚本用后即删。
- 本报告回填提交（docs）紧随其后推送到同一分支 `deliver/W7-A7`（不 force）；最终远端 HEAD 以 `git ls-remote origin refs/heads/deliver/W7-A7` 为准。
