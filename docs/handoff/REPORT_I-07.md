# REPORT_I-07 · 减法走查（W5 第 2 批）

**碰热文件**：`src/scenes.js`、`scenes.html`、`src/style.css`（另清理 `src/scenes-mobile-fix.css` 的 2 个死选择器；未改 `src/life.js`、`src/data_*`、`src/main.js`、事件/账本/判定逻辑）

- 结论：**PASS**
- 基线：`lingxu/integration` @ `cea59fd`
- 交付分支：`deliver/I-07`
- 实现提交：`2dca6edc87d70e3d93202867bb79c6fd2c6f448d`
- 验收口径：用户指令 + `docs/handoff/DISPATCH_W5_VISIBLE.md` §0/§1/I-07 卡（按用户指令收束为：只删冗余入口、死物与旧版残留，不删任何玩法系统）

---

## 1. 结论与范围

做了 10 组减法，全部有删除前证据（引用数 0 / 点击路径不可达 / 被固定层覆盖 / 40 世模拟不经过）：

- 死代码/死按钮：`#nav` 旧底栏（`display:none !important`，仍建 12 个按钮）、`#intro` 旧入场层（DOM 已删、JS 初始化块重复两遍）、`#btn-seclude` 死监听、`#gal-btn` 被覆盖的浮动按钮、`resolveRealmDemon` 死函数。
- 无入口/重复面板：`panelCast`（`data-cast` 0 产出）、`panelSaves`（设置页「打开存档页」与命簿存档页重复）。
- 重复入口：HUD「更多 → 出门」vs 底栏六行动「游历」；人物面板「图鉴」标签 vs HUD「图鉴」百册；`#gal-btn` vs 图鉴内「CG 与实机掠影」。
- 旧版本遗留样式：旧 `#nav`/`#intro`、斗法 v1 `.dl-*`（现为 `.dc-*`）、旧 `.sc-*`、`.grid9/.tile*`、`.pending/.tb-*`、`.act-line`、`.mesh-dark`、`.with-npc/.npc-txt`、旧 `.lx-vertical/.lx-cost/.lx-card-enter/.lx-final-*/.lx-chronicle*`、`.codex-tab`、`style.css` 的 `#gal-btn`、`scenes-mobile-fix.css` 的 `.panel-close`。

未删玩法系统：六行动、因果账、破境、心魔、丹道、云游、后山、斗法、图鉴、五幕目标全部保留；`src/life.js` / `src/data_*` 一行未动。

---

## 2. 删除清单（删了什么 / 依据 / 玩家会少看到什么 / 替代路径）

### D1 · 旧底部导航 `#nav`（隐藏死 UI）

- **删了什么**：`scenes.html` 的 `<div id="nav"></div>` 与 `#nav` 全套 CSS（含 `display:none !important`、`@media`、`.embed`、`.first-run` 隐藏规则）；`src/scenes.js` 的 `NAV` 常量、`navEl`、12 按钮构建循环、`syncHud` 的 `.done` 循环、`renderScene` 的 `.on` 切换。
- **依据**：`#nav { display: none !important; }`（原 `scenes.html:1130`）是唯一显示规则，DOM 永远 `display:none`；但 JS 仍每世创建 12 个按钮并每场景刷新；无任何可点击路径；删除前后 1440/390 舆图截图一致（`map-*.png`）。
- **玩家会少看到什么**：无（本来就不可见）。
- **替代路径**：舆图 13 个热点 + 底栏六种年度行动。

### D2 · 旧入场视频层 `#intro`（DOM 已不存在，初始化块还重复两遍）

- **删了什么**：`scenes.html` 的 `#intro / .intro-shade / .intro-title / .it-* / #intro-skip` CSS 块；`src/scenes.js` 的 `introEl/introVideo/introSkip/INTRO_HERE/endIntro` 整段（原文件 11369–11449 同块重复两次）、3 处 `getElementById('intro')` 空守卫、`panelDeepLink` 里的 `'intro'` 参数；保留一条 `if (!FIRST_RUN) setTimeout(maybeOpenFatePrompt, 1200);`。
- **依据**：`scenes.html` 中 `id="intro"` 出现 0 次（只有 CSS）；`getElementById('intro')` 恒为 null；重复块会把 `maybeOpenFatePrompt` 排两次；序章视频 `intro-a/b` 实际在 `index.html` / `panorama.html`。
- **玩家会少看到什么**：无。
- **替代路径**：标题页「启航 / 继续命途」与山门全景的 `intro-a/b` 序章视频不变。

### D3 · 死监听 `#btn-seclude`

- **删了什么**：`src/scenes.js` 原 777 行 `document.getElementById('btn-seclude')?.addEventListener(...)`。
- **依据**：全仓 0 个 `id="btn-seclude"`；`?.` 让它永远静默 no-op；点击路径 0。
- **玩家会少看到什么**：无。
- **替代路径**：底栏「静修」、舆图「洞府」。

### D4 · 不可达面板 `panelCast` + `data-cast` 绑定 + `CAST_TAG_LINE`

- **删了什么**：`fns.cast` 注册、`renderPeopleRail` 里的 `[data-cast]` 绑定、`panelCast()` 整函数、只被它使用的 `CAST_TAG_LINE`。
- **依据**：全仓 `data-cast` 只出现在这段死绑定里，**0 个模板产出** `data-cast`；人物栏抽到的岗位角色渲染为 `data-person="${c.pid || c.id}"`，点击走 `panelPerson()`（`personDefOf` 兜底）。`openPanel('cast')` 除死绑定外无任何入口；`?panel=cast` 现在落到未注册页兜底。
- **玩家会少看到什么**：无（本来点不开）。
- **替代路径**：人物栏点任意人 → 人物面板（`panelPerson`）。

### D5 · 重复「出门」入口（HUD 更多抽屉）

- **删了什么**：`scenes.html` 的 `<button id="btn-travel">出门</button>` 与 `src/scenes.js` 的 `btn-travel` 监听。
- **依据**：该按钮调 `doTravel() → sect.drawExpedition()`（旧出门系统）；底栏六行动已有 `travel`「游历」（耗 1 年、路上事件/奖励/风险，`data_actions.js`），G-01 报告已移除旧「静修一年/出门走走」但此按钮残留；40 世模拟只走年度行动「游历」，不经过 `#btn-travel`。删除后 HUD 更多项 11 → 10。
- **玩家会少看到什么**：更多抽屉里少一个「出门」按钮。
- **替代路径**：底栏「游历」（六行动保留）；宗门面板（结丹后）内原有的「出门历练」上下文入口未动（见 §6 限制）。

### D6 · 被覆盖的浮动按钮 `#gal-btn`「实机掠影」+ `openGallery()`

- **删了什么**：`src/scenes.js` 的 `injectGalleryBtn` IIFE 与只被它调用的 `openGallery()`；`scenes.html` / `src/style.css` / `src/scenes-mobile-fix.css` 里的 `#gal-btn` 规则。
- **依据**：`scenes.html` 没有 `#gal-btn` 的基础样式（基础样式只在 `style.css`，而 `scenes.html` 不加载它），实测按钮为 `position: static` 落在 `(0,0) 69×44`，`elementFromPoint(34,22)` 命中 `#spots`（`covered: true`），点击路径不可达；即使打开，内容也只是 `GALLERY` 的 94 张图，与图鉴页「CG 与实机掠影」完全重复。
- **玩家会少看到什么**：无（本来就压在左上角图层下面，不可点）。
- **替代路径**：更多 → 图鉴（百册）→「CG 与实机掠影」按钮（`data-cx-cg`，实测 94 格正常，见 `after/gallery-*.png`）。

### D7 · 人物面板里重复的「图鉴」标签

- **删了什么**：`panelBio` tab 行里的 `<button class="btn ghost codex-tab" data-codex>图鉴</button>`、`bindBio` 的 `[data-codex]` 绑定、`scenes.html` 的 `.tabs .codex-tab` 样式。
- **依据**：两处同名「图鉴」指向不同页：HUD「图鉴」开百册（`panelCodex`），人物面板「图鉴」开 CG/掠影（`openCodex`）；`openCodex` 仍从百册页 `[data-cx-cg]` 可达，入口不丢；删后人物面板标签 4 → 3（人物 / 储物袋 / 本事）。
- **玩家会少看到什么**：人物面板右上少一枚重复的「图鉴」按钮。
- **替代路径**：更多 → 图鉴（百册）→「CG 与实机掠影」。

### D8 · 设置页重复「打开存档页」与 `panelSaves` 面板

- **删了什么**：`settingsBody` 的「存档 · 三档 / 自动备份 / 导出导入」整块 + `data-open-saves` 按钮、`bindArchive` 的 `[data-open-saves]` 绑定、`fns.saves` / `wide` 名单 / `bindPanel` 的 `saves` 分支、`panelSaves()` / `bindSaves()` / `SAVES_DESK`、`scenes.js` 对 `createSaveDesk` 的引用。
- **依据**：`data-open-saves` 只有这一处产出，也只由它打开 `panelSaves`；而同一 `panelArchive` 的「命簿」页已完整提供 3 档位、自动备份、导出/导入、清空（删除后实测 `slots=3`、`ar-download/ar-import/ar-copy/ar-wipe` 全部存在）；两套面板读写同一组存档键。
- **玩家会少看到什么**：设置页少一段重复的存档说明和「打开存档页」按钮。
- **替代路径**：更多 → 命簿（存档槽位 / 自动备份 / 导出导入 / 重入轮回）。

### D9 · 死函数 `resolveRealmDemon()` + `DEMONS`

- **删了什么**：`src/scenes.js` 的 `async function resolveRealmDemon(n)`（约 80 行）与只被它引用的 `DEMONS` 常量、未接入的旧心魔文案数组。
- **依据**：全仓检索仅剩定义本身（1 处），无调用、无导出、无字符串入口；当前心魔/后山战斗走 `openCardDuel` / `realm_battle` / `duel.js`。I-04 心魔三问（`test-heartdemon` 75）独立保留。
- **玩家会少看到什么**：无。
- **替代路径**：既有后山/斗法/破境心魔流程，未改。

### D10 · 旧版本遗留样式与文案清理（0 引用）

- **删了什么**：`scenes.html` 的旧斗法 v1 `.dl-*` 全套（现用 `.dc-*`）、旧 `#nav` / `#intro` 样式、`.sc-root/.sc-meta/.sc-verdict`、`.grid9/.tile*`、`.pending/.tb-rank/.tb-merit`、`.act-line`、`.mesh-dark`、`.panel.with-npc/.npc-txt`、旧 `.lx-vertical/.lx-cost/.lx-card-enter/@keyframes lxRise/.lx-final-quote/grid/row/chronicle/foot/seal/note`（含媒体查询引用）、`.tabs .codex-tab`；`src/style.css` 的 `#gal-btn`、`.lx-vertical`、`.lx-opt .lx-cost`、`.lx-card-enter/.lxRise`、`.lx-final-*`/`.lx-chronicle*`；`src/scenes-mobile-fix.css` 的 `.panel-close`（scenes 页无此元素，仅 main.js/walk.js 使用）。
- **依据**：对 `scenes.html`（去 `<style>` 后）+ `src/**/*.js` 全量检索，上述类/ID 引用数 0（动态前缀 `el-* / g-* / kind-* / m-* / h-*` 已保留）；旧 `.dl-*` 对应 DOM 已由 `duel.js` v2 的 `.dc-*` 取代；`.panel-close` 在 `scenes.html` / `scenes.js` 为 0 引用，`scenes-mobile-fix.css` 只注入 scenes 页；旧 `.lx-final-*`/`.lx-chronicle*` 已被 `lx-sheet` 结构取代。
- **玩家会少看到什么**：无（死样式 / 已不存在的旧节点）；旧按钮文案「出门」「实机掠影」「打开存档页」与重复「图鉴」随对应入口一并消失。
- **替代路径**：现行 v2 样式与页面入口不变。

---

## 3. 删除前后对照（入口数 / 文件数 / 体积）

### 3.1 入口数

| 计数项 | 删除前 | 删除后 | 说明 |
|---|---:|---:|---|
| `scenes.html` `<button` 静态出现数 | 34 | 33 | 去 `btn-travel` |
| `src/scenes.js` `<button` 模板出现数 | 306 | 299 | 去 `panelCast` / `panelSaves` / `openGallery` 等死模板 |
| 面板注册项（`fns`） | 33 | 31 | 去 `cast`、`saves` |
| HUD「更多」抽屉项 | 11 | 10 | 去「出门」；实测 id：入门/天时/世人/宗门/坐骑/后山秘境/御剑云游/图鉴/成就/命簿 |
| 人物面板标签 | 4 | 3 | 去重复「图鉴」 |
| 设置页存档入口 | 1 | 0 | 去「打开存档页」 |
| 运行时创建但不可见的 `#nav` 按钮 | 12 | 0 | `display:none !important` |
| 被覆盖的浮动 `#gal-btn` 按钮 | 1 | 0 | `elementFromPoint` 命中 `#spots` |
| 舆图热点 | 13 | 13 | 未误删 |
| 底栏年度行动 / 破境 | 6 + 1 | 6 + 1 | 未误删 |

### 3.2 文件数与体积（热文件 4 个，源码无增删文件；仓库 tracked 文件 2192 保持）

| 文件 | 删除前 bytes / lines | 删除后 bytes / lines | 变化 |
|---|---:|---:|---:|
| `scenes.html` | 273,458 / 4,242 | 255,576 / 3,913 | −17,882 B / −329 行 |
| `src/scenes.js` | 575,323 / 11,538 | 562,946 / 11,245 | −12,377 B / −293 行 |
| `src/style.css` | 72,620 / 2,451 | 68,974 / 2,321 | −3,646 B / −130 行 |
| `src/scenes-mobile-fix.css` | 2,374 / 99 | 2,289 / 91 | −85 B / −8 行 |
| **合计** | **923,775 / 18,330** | **889,785 / 17,570** | **−33,990 B（−3.68%）/ −760 行** |

（`git diff --stat`：4 files changed, 8 insertions(+), 768 deletions(-)）

---

## 4. 玩家可见（对应 §2 V1/V2）

- **主路径无断裂**：舆图 13 热点、HUD 常驻 5 键、底栏六行动「静修/游历/访友/营生/探秘境/休养」、破境按钮、人物/心事/因果/袋子、更多 10 项、人物面板 3 标签、命簿存档、百册图鉴、CG/掠影替代路径全部实测可开。
- **少掉的困惑点**：更多抽屉不再同时出现「出门」与「游历」；设置页不再重复一段存档入口；人物面板少一枚同名「图鉴」；左上角不再有被压住的「实机掠影」按钮。

---

## 5. 验收命令与原始输出摘要

均在本仓库基线上实跑（Node v22）：

```text
$ node --check src/scenes.js
（无输出，退出码 0）

$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/test-ledger.mjs
===== 222 PASS / 0 FAIL =====

$ node scripts/test-first-hour.mjs
PASS 88 · FAIL 0 · WARN 1
WARN 项：Ⅲ-7 陈执事记忆点在自然排期里不可靠
首小时脚本化验收通过（WARN 项按报告口径交 lead 定，不算 FAIL）。

$ node scripts/test-endings.mjs
===== 99 PASS / 0 FAIL =====

$ node scripts/test-save.mjs
===== 15 PASS / 0 FAIL =====

$ node scripts/test-goals.mjs
PASS 41 · FAIL 0
五幕目标验收通过。

$ node scripts/test-yujian.mjs
J-01 云游接入：PASS 39 · FAIL 0

$ node scripts/test-breaking.mjs
===== 108 PASS / 0 FAIL =====

$ node scripts/test-heartdemon.mjs
===== 75 PASS / 0 FAIL =====

$ node scripts/test-codex.mjs
===== 80 PASS / 0 FAIL =====

$ node scripts/check-chain.mjs
OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）
exit=0
```

完整原始日志：`deliver/I-07/logs/log_*.txt`。

### 浏览器实测（Playwright + `/opt/google/chrome/chrome`，本地静态服务 8765；避开 4042/3003）

删除后断言（`deliver/I-07/verify_i07_after.py` 原始输出摘要）：

```text
dead_nodes_absent: nav=true intro=true galBtn=true btnTravel=true btnSclude=true
hudMoreIds: btn-guide, btn-world, btn-folk, btn-sect, btn-mount, btn-shijing, btn-yujian, btn-codex, btn-achievements, btn-archive
hotspotCount: 13
dockActions: seclude, travel, visit, work, explore, rest ; dockBreak: true
bioTabs: ["人物","储物袋","本事"] ; bioHasCodexTab: false
archiveSaveUI: {slots:3, download:true, import:true, copy:true, wipe:true}
settingsSaveEntryGone: {btn:true, text:true, hasScale:true}
codexHasGalleryEntry: true
galleryViaCodex: {title:"图鉴 · CG 与实机掠影", cells:94}
pageerrors: []
```

390 横向溢出（`scrollWidth / innerWidth`）：`map/bio/codex/archive/alchemy/travel` 全部 `390/390`。

---

## 6. 截图（1440/390 主路径各 9 张，before/after 各 18 张）

位置：`docs/review/I-07/before/`、`docs/review/I-07/after/`（镜像到 `deliver/I-07/shots/before|after/`）。

| 画面状态 | 1440×900 | 390×844 | 证明 |
|---|---|---|---|
| 舆图主界面 `map` | `map-1440.png` | `map-390.png` | 热点/底栏/HUD 正常；无 `#gal-btn`、无 `#nav` |
| 更多抽屉 `more` | `more-1440.png` | `more-390.png` | 删除前后对照：少「出门」，其余 10 项在 |
| 年度行动·游历 `travel` | `travel-1440.png` | `travel-390.png` | 六行动/三选一完整未误删 |
| 事件卡 `event` | `event-1440.png` | `event-390.png` | 卡面/选项完整未误删 |
| 人物面板 `bio` | `bio-1440.png` | `bio-390.png` | 删除前后对照：标签 4→3，少重复「图鉴」 |
| 百册图鉴 `codex` | `codex-1440.png` | `codex-390.png` | 图鉴系统完整 |
| 命簿 `archive` | `archive-1440.png` | `archive-390.png` | 存档槽位/导出导入/清空完整 |
| 命簿·设置 `settings` | `settings-1440.png` | `settings-390.png` | 删除前后对照：少「存档·三档/打开存档页」 |
| 图鉴→掠影 `gallery` | `gallery-1440.png` | `gallery-390.png` | 替代路径可达（94 格） |

说明：clone 本地预览由 `deliver/I-07/preview_i07.py` 将 `scenes.html` 的 `./scenes.js` 指向 `/src/scenes.js` 并注入 `scenes-mobile-fix.css`（等同构建产物作法，未改仓库源文件）；空档进 `scenes.html?scene=map&nointro=1`，截图前隐藏开场遮罩/命格浮层，未修图。素材来自仓库已有 `public/assets`（35M）。

---

## 7. 未做 / 限制

- 未删任何玩法系统与数据；`src/life.js`、`src/data_*` 未改。
- 宗门面板（结丹后）内仍有旧「出门历练」区块（调 `sect.drawExpedition`），属该面板上下文入口，本轮只删全局重复入口「更多→出门」；如需彻底收敛旧出门系统，可另开卡处理 `sect.js` 旧线。
- 未跑 `vite` / `release-check`（无 `node_modules`）；按分工由 lead 完整工作区构建与线上复验。
- `?panel=saves` / `?panel=cast` 深链现在落入未注册页兜底「此处还在修」，无任何正常 UI 入口；未为它们保留兼容。

---

## 8. 远端证据

```text
$ git rev-parse HEAD
2dca6edc87d70e3d93202867bb79c6fd2c6f448d

$ git ls-remote origin refs/heads/deliver/I-07
2dca6edc87d70e3d93202867bb79c6fd2c6f448d	refs/heads/deliver/I-07
```

推送：`deliver/I-07` 新建并推送成功（未遇 403）。本报告与 `deliver/I-07/` 产物随分支后续提交推送；分支包含上述实现提交 `2dca6ed`。
