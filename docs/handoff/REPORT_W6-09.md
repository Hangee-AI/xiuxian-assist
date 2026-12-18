# REPORT_W6-09 · QA 矩阵 B（全流程 / 12 结局 / 云游 / 后山 / 剑狱 / 图鉴 / 成就 / 存档台）

- 卡：`W6-09` ｜ 分支：`deliver/W6-09` ｜ 日期：2026-12-18
- 基线：`origin/main`（派单基线 `d73fd8c`；本分支由 `origin/main` `df151f0` 切出，含 W6 派单/拍板文档，内容与 `d73fd8c` 同）
- 只核不改：未改 `src/`、`index.html`、`scenes.html`、`scripts/`、`package.json`；热文件 `src/life.js` / `src/scenes.js` 只读。
- 交付：本报告 + 截图 `docs/review/w6/W6-09/`（80 张，含 12 结局实卡、三视口、色弱、低画质/减少动效、P0/P1 现场）。

## 0. 口径（只用 R-18-06）

事件 **687** · 心事 **265** · 人物 **44**（栏 27 / NPCS 11）· 开篇 **42** · 回响 **46** · 主线 **54** · 图鉴 **244 / 去重 190** · `src/data_*.js` 中文 **324,488** · 40 世中位 **118 卡 / 纯读 65 分 / 含决策 81 分（实读 71/87）** · 重复 **0.13%**；**588 / 637 作废，本报告不使用**。

## 1. 测试目标与环境（重要限制）

- 本地仓库：`npm ci --ignore-scripts` + `npm run build:all` 退出 0（dist 34MB）；静态/单测全部在本仓库基线跑。
- 浏览器实测目标：**线上 0.4.0** `https://xiuxian1-a10.pages.dev`。原因：本地镜像按 `LEAD_NOTES` 约定不带大件素材（视频/头像/全景/dungeon 资源，本地 `dist` 缺 `assets/video/intro-a-poster.jpg`、`assets/hero/hero_face.jpg`、`assets/pano/*.jpg`、`assets/dungeon/*` 等会 404），线上与本地构建同 hash：`scenes.js` `2a5b840b2e…`、`yujian.js` `ac55852aa9…`、`shijing.js` `712fa55886…`、`index-CKLlvKrh.js`。
- 线上所有页面实测：**pageerror 0 / console error 0 / network ≥400 = 0**（关闭 SW 做确定性测试；无头 Chrome 软渲染的 WebGL FPS 不具代表性，见 §4）。
- 浏览器：Playwright + Chrome `/opt/google/chrome/chrome`；视口 `1440×900`、`768×1024`、`390×844`；色弱用 CDP `Emulation.setEmulatedVisionDeficiency=deuteranopia`；减少动效同时用 `prefers-reduced-motion: reduce` + 应用设置。

## 2. 矩阵结果表

| # | 条目 | 环境 / 视口 | 结果 | 证据（截图在 `docs/review/w6/W6-09/`） |
|---|---|---|---|---|
| 1 | 干净档 0 → 大限/结局全程 | 1440×900 | **FAIL（P0 阻断）** | 见 P0-01/P0-02、`flow-01…flow-10`、`bug-forest-click-1440.jpg`、`bug-realm-go-1440.jpg`；从「启航」→命格→出身卡→测灵根→舆图→剑冢→丹房→年度行动均可走，但**后山秘境推门崩溃**，四处门槛凑不齐，无法从干净档正常走到渡劫台；此项按 FAIL 记 |
| 2 | 四章主线 / 渡劫三问 / 大限页 / 再开一世 / 命簿因果结算 | 1440×900 | **部分 PASS（全程链路受 P0 限制）** | 主线 54 节点齐全（`stories 54/54`）；干净流程里触发章节卡「山门只收三个人」；用真实可玩存档状态打开渡劫台：三问逐问实点（`flow-trib-q1..q3.jpg`）→ 引雷成功页（`flow-trib-ready.jpg` / `flow-trib-result.jpg`）；大限页/12 结局实卡见 #3；`reborn` 实点后新一世 `year=16`、遗泽写入（`ending-reborn-newlife.jpg`）；命簿/因果账结算区块存在且无异常 |
| 3 | 12 结局实卡 | 1440×900 | **PASS 12/12** | `ending-01-stele` 碑、`02-return` 还、`03-push` 推、`04-back` 回、`05-nameless` 无名、`06-thunder` 雷、`07-out` 出（`一世终`/印「出」）、`08-bound` 账、`09-well` 井、`10-lamp` 灯、`11-demon` 魔、`12-heir` 传；标题/印/判词逐条非空，0 error/0 404；与 `life.ENDING_GUIDE` 12 类一致（W6-05 尚未交付，按现行 `ENDING_GUIDE` + 页面文本对照） |
| 4 | `/yujian` 三区/五技能/破坏/见闻 6/落地 CG→后山/回山/存档写入/帧率 | 1280×720（另 1440） | **功能 PASS；帧率未覆盖** | `yujian-01-gate.jpg`、`yujian-zone-sword.jpg`、`yujian-zone-backhill.jpg`、`yujian-02-journal.jpg`、`yujian-03-landing-cg.jpg`、`yujian-04-return-main.jpg`。三区 pill 实切：`壹·山门·云阶→贰·剑冢·万剑→叁·后山·三界门`；5 技能逐个点击，冷却 `nine 0 / slash 1.45 / rain 5.95 / seal 6.95 / allsword 9.95`，破坏计数 HUD 破 5（探针另次破 6 / 总 48）；见闻 6/6（`j-prog 已得 6 / 6`，6 条含「见」）；落点写入 `lingxu.yujian.v1`（`cgShown:true`、`landing`、`routes/seen`、`trips:1`），点「入后山秘境」→ `shijing?from=yujian#back`（title 灵墟·后山秘境）；点「带见闻回宗门」→ `scenes?scene=map&yujian=return`，主档 chronicle 新增「御剑云游归来…6/6，灵石+12、道行+6、悟+1」，`pending` 清零；0 error/0 404。**帧率**：无头 Chrome 软渲染 0.3fps（rAF 极慢），无可比基线，破坏后帧率「不跳崖」**未覆盖**，转 W6-10/真机复核；落点 CG 也因 0.3fps 在 `dive` 相未等到 `show` 相截图（状态与后续跳转已验证），见 §5 待拍板 |
| 5 | `/shijing` 五景 + 20 观景点 + 观景录 + 入账 | 1024×640 `?q=low` | **PASS** | `shijing-journal-20.jpg`、`shijing-explore.jpg`、`shijing-scene-current.jpg`；五景名称逐景切换：`后山·山坳 / 心渊·守塔人 / 雾林·听雾 / 烬灯·长明 / 后山深处·石阵`；20 个 `sj_*` 观景点逐个 `interact` 全部 ok，进度 `20/20`；主存档 `life.obs` 写入 20 个 `sj_*`（obsTotal 20，sj 20），同时写 chronicle；观景录显示 5 景各 `4/4`、已观 20/20；「入山寻物」overlay 可开、`explore.start` 返回合法 run（scene back，10 体力，choices 可用），`data-close` 可关；0 error/0 404 |
| 6 | `/dungeon` | 1280×720 | **PASS（烟测）** | `dungeon-01.jpg`、`dungeon-02-input.jpg`；title `秘境 · 剑狱`、`canvas#c` 存在；按 `Space/J/D/F` 无异常、0 error/0 404（未做整局通关，非本卡范围） |
| 7 | `/panorama` 光点入点 + embed 面板关闭 | 1280×720 | **PASS** | `panorama-gate.jpg`（山门 9 光点，`山门·叩门入宗` near）、`panorama-embed-open.jpg`、`panorama-embed-closed.jpg`；点山门近光点实际进入 scenes 舆图（DOM `body.on-map` / `#map-dock` 可见、title 灵墟·仙途）；`?pano=sword` 点「拔剑·石中剑」→ `#embed-panel` iframe `./scenes.html?panel=sword&embed=1`，面板标题「剑冢 · 断水」；点 iframe 内「收起（Esc）」→ 父页覆盖层移除、仍留在全景且 `spots:true`；0 error/0 404 |
| 8 | 图鉴 244 / 去重 190 | 1440×900 | **PASS** | `sub-codex.jpg`；面板标题「百册 · 跨世图鉴 / 第 1 世 · 旧册 10 类 244 项（去重 190）…」；点条目打开 `#cx-detail.on`（未解锁显示「未解锁 · 众生 · 还没收录」与来源提示），非空界面；注：面板另单列「新玩法 6 类 73 项」，对外只按 R-18-06 的 244/去重 190 口径，见 §5 |
| 9 | 成就 | 1440×900 | **PASS（口径差异 P2）** | `sub-achievements.jpg`；7 组全渲染、已达成计数正常；实际总数 **60**（卡面写 43），见 P2-01 |
| 10 | 五幕目标 | 1440×900 | **PASS** | `window.__scene.goals()` 返回 5 项（山门/内门/山底/井口/台上），含进度、奖励、remaining 说明、doneCount 2；无空界面/死路 |
| 11 | 命格 | 1440×900 + 干净档 | **PASS** | 干净档首世弹「命格·三选一」（`flow-02-fate-1440.jpg`），「就定这个命格」生效；富档打开命格面板显示已定命格与传承点不足禁用态（无死路） |
| 12 | 心魔三问 | 1440×900 | **PASS** | `sub-heartq.jpg`；`heartDemon=2` + 破境前触发「心魔三问·破境前」，4 按钮（三答 + 跳过）可选，跳过/回答均进入下一步；破境处与结局处均能触发；无死路 |
| 13 | 破境 | 1440×900 | **PASS** | `sub-break-options.jpg`、`sub-breakthrough.jpg`；练气→筑基实点「稳破」→ 出关页「出关 · 第 55 年 / 破入筑基」`realm:1`，0 error；三张牌（稳破/以药助/强行）均可见 |
| 14 | 年度行动 | 1440×900 | **PASS** | 舆图底栏 6 行动按钮；点「访友」开三选项面板，数字键 `1` 选择成功，年份 +1；Esc 可关面板（`action_esc_closes:true`） |
| 15 | 试炼斗法 | 1440×900 | **PASS** | `sub-duel.jpg`；秘境面板「守灵试炼（斗法）」开 `cd-panel`（标题「后山寻物 · 守灵试炼 · 第 1 / 5 回合」，6 动作 `attack/guard/borrow/charm/pill/retreat`），点 attack 后到第 2 回合，无异常 |
| 16 | 丹道制符 | 1440×900 | **PASS** | `flow-09-alchemy-result-1440.jpg`、`sub-fu.jpg`；炼丹房：选方→文火开炉→成丹结果页（富档复测 `crafts:1, done.alchemy:true, 道行+22`；干净档同一炉为随机未成，无异常）；制符页签正常渲染 7 张符方（药/黄纸料检、缺料提示与「符山取材」入口），旧法入口可见，非空界面 |
| 17 | 后山寻物 | 1024×640 | **PASS** | 见 #5 `shijing-explore.jpg` / `explore_state`（`active:true, scene:back, stamina:10, choices:[observe, enter:grove,…]`） |
| 18 | 三视口 | 1440×900 / 768×1024 / 390×844 | **PASS** | `view-{1440,768,390}-title.jpg`、`view-{1440,390}-{settings,saves}.jpg`、`view-{390,768}-{card,bio}.jpg`；三视口 `scrollWidth==innerWidth` 全部无横向溢出；事件卡 4 选项在 390/768 均可见可点；390 特大字号（`--panel-fs 1.32`）面板 `scrollWidth 372 == clientWidth 372` 不溢出（`view-390-xlarge-title.jpg` / `view-390-xlarge-bio.jpg`）；全页面 0 error/0 404 |
| 19 | 色弱（deuteranopia） | 1440×900（CDP 模拟） | **PASS** | `a11y-deuteranopia-title-1440.jpg`、`a11y-deuteranopia-card-1440.jpg`；标题/设置/事件卡文字与数字仍可读，选项仍可点，无仅靠红绿区分的唯一信息；0 error/0 404 |
| 20 | 低画质 / 减少动效档 | 1440×900 | **低画质 FAIL（P1-01）；减少动效 PASS** | `a11y-settings-highcontrast-xlarge-low-1440.jpg`、`a11y-lowq-reduced-title-1440.jpg`、`a11y-lowq-reduced-panel-1440.jpg`；标题页切低画质：`html[data-quality=low]`、`body.q-low`、`title-bg-motion` 动画实测 `0.00001s`，设置持久化重载后保持；减少动效写入 `html[data-motion=reduce]` 并生效（标题 0.00001s），`scenes.html` 内联 `html[data-motion=reduce]` 规则存在；**但主体 scenes 页低画质无效果**，见 P1-01 |
| 21 | 面板互跳 / 返回路径 | 1440×900 | **PASS** | 标题：设置/存档/命簿/说明/制作名单/合规与授权全部可开；Esc 关闭且焦点回原按钮（`focusAfterEsc=menu-*`）；面板内 Tab 25 次不逃逸；说明→合规互跳可用。游戏内：guide→archive（pid archive）、成就→图鉴（pid codex）、人物→命格（fresh 状态点击「翻命格」→ pid fate）；存档台 命簿↔设置 切换正常；`back-map` 从广场回舆图成功（途中会按设计插入奇遇卡，Esc 取消后继续到 map；`backmap-plaza-1440.jpg`）；键盘 `M` 同样可回舆图。注：指南「去翻命簿」实际落点是人物/命簿 `bio`，见 P2-02 |
| 22 | 键盘操作 | 1440×900 | **PASS** | 事件卡：数字键 `1` 选择→已录→Enter 继续；`ArrowDown` 移动焦点；Esc 取消/返回（`keyboard.bio_tab_trap:true`、`action_esc_closes:true`）；行动面板数字键+Esc；游戏快捷键：`C`→人物、`B`→储物袋、`K`→破境、`M`→回舆图均实测打开/返回；标题 Esc 焦点回原位 |
| 23 | 旧档迁移 | 1440×900 | **PASS** | 见 §3 旧档明细：0.2.0 旧 3D 档（仅 `spirit`）标题「继续命途」可用并读进 scenes（`migrate-old3d-title.jpg`）；0.3.0/0.3.1 `saveVersion:1` 最小 old-life 档补到 v2，`customOld`/`extraTop` 未知字段保留，人物/账本/心事/命簿/图鉴面板全可开、0 error；旧设置 `textScale:'small'` 归一为 `standard`；0.4.0 当前档正常。注：0.3.1 档寿元 90→93（进入场景时自动补发已达成幕目标寿元 +3），非崩溃 |
| 24 | 异常输入与边界 | 1440×900 / 390×844 | **PASS（边界）** | 名字留空→「无名」；特殊字符 `<img src=x onerror=…>` 被 6 字上限截为 `<img s`，`window.__xss` 未触发、无注入 img/script（`boundary-special-name.jpg`）；有旧档点「启航」弹确认框，取消保留旧档，确认后清旧档进首世；导入 `[]` / `{"foo":1}` / `{"life":[]}` 均提示「这不像灵墟的存档…」且不写主档；最小合法 `{"life":{"year":42,"span":80}}` 可导入并补 `saveVersion:2`；截断 JSON / 非对象 / `{"life":[]}` 开场提示「命簿损坏，原文已留底…」、删主档、进 scenes 新一世 16 岁，`lingxu.save.corrupt.v1` 留底；有效自动备份可恢复并保留未知字段（toast「已从自动备份恢复」）；闭关自定义年数 `0/-5/空/abc` 点击不折年、不收面板、无异常 |

## 3. 旧档迁移明细（实测）

| 夹具 | 标题页 | scenes 载入 | 迁移结果 |
|---|---|---|---|
| 0.2.0 旧 3D 档（仅 `spirit`，无 `life`） | 继续可用，摘要「灵根 火灵根」 | year 16 / span 80 / `saveVersion:2` / `spirit:true`，5 面板可开 | 不炸；旧 3D 档走灵根入口 |
| 0.3.0 旧档（`saveVersion:1` + 最小 `life` + 顶层 `extraTop` + `life.customOld`） | 继续可用「第 25 年 · 男 · 灵根 火灵根 · 寿元 80」 | year 25 / span 80 / `customOld:"keep"` / `extraTop:{keep:1}` 保留 | 补到 v2；字段不丢；5 面板可开；0 error |
| 0.3.1 旧档（v1 + `ledger` 缺字段 + `mind` + `craft.paths` + `origin`） | 继续可用「第 40 年 · 女 · … · 寿元 90」 | year 40 / span 93（自动补发幕目标寿元 +3）/ 5 面板可开 | ledger/mind/craft 缺字段被 `ensure` 补齐；0 error |
| 0.4.0 当前档 | 摘要含「第 60 年 · 男 · 灵根 火木双灵根 · 寿元 300 · 账上 2 行」 | 全量字段正常 | 无迁移异常 |
| 设置老值 `textScale:'small'` | `html[data-fs=standard]` | 正常 | 按 K-28 归一 |

## 4. 自动门禁 / 单测（本地基线，全绿）

```text
npm ci --ignore-scripts                  exit 0
npm run build:all                        exit 0（dist 34MB）
node scripts/validate-content.mjs        ERROR 0 · WARN 2 · exit 0
node scripts/test-endings.mjs            99 PASS / 0 FAIL
node scripts/test-save.mjs               15 PASS / 0 FAIL
node scripts/test-codex.mjs              80 PASS / 0 FAIL
node scripts/test-yujian.mjs             39 PASS / 0 FAIL
node scripts/test-shijing.mjs            125 PASS / 0 FAIL
node scripts/test-ledger.mjs             222 PASS / 0 FAIL
node scripts/test-breaking.mjs           108 PASS / 0 FAIL
node scripts/test-heartdemon.mjs         75 PASS / 0 FAIL
node scripts/test-goals.mjs              41 PASS / 0 FAIL
node scripts/test-actions.mjs            75 PASS / 0 FAIL
node scripts/test-alchemy.mjs            125 PASS / 0 FAIL
node scripts/test-duel.mjs               115 PASS / 0 FAIL
node scripts/test-risk.mjs               97 PASS / 0 FAIL
node scripts/test-economy.mjs            10 PASS / 0 FAIL
node scripts/test-fates.mjs              87 PASS / 0 FAIL
node scripts/test-first-hour.mjs         PASS（WARN Ⅲ-7 1 条，accepted）
node scripts/test-a22f.mjs               3 PASS / 0 FAIL
node scripts/check-chain.mjs             exit 0
node scripts/release-check.mjs           exit 0（全部通过）
node scripts/sim-endings.mjs --runs=40   exit 0（12 类结局均有产出；40 世统计见脚本输出）
```

## 5. FAIL 清单（按 P0 / P1 / P2）

### P0-01 · 后山秘境「入秘境 · 推门」点击即抛 `ReferenceError: danLevel is not defined`，且先扣 5 年寿元
- 位置：`src/scenes.js:5268`（`bindRealm` 的 `#realm-go` 点击处理里 `scent: !!danLevel()`）；全库无 `danLevel` 定义（`grep -rn "danLevel" src` 仅 2 处调用，另一处在 `src/scenes.js:5718`）。
- 复现（线上 0.4.0 / 本地 dist 同代码）：
  1. 打开 `https://xiuxian1-a10.pages.dev/scenes.html?scene=map`（任意存档），开「后山秘境」面板（或从全景页水心法阵进入 embed 面板）。
  2. 点「入秘境 · 推门（五年）」。
  3. 实际：pageerror `danLevel is not defined`；面板停在 `秘境`；画面不进入门后地图；**年份已经 −5**（实测 `realm_go_year_loss:5`）。
- 影响：`state.done.realm` 无法通过正常 UI 取得（`finishRealmRun` 是唯一设置处；`walk.js` 不在主入口）→ 渡劫台「走完 4 处」永远差 1 → **干净档无法进入渡劫/结局主链路**。属于阻断级 P0。
- 证据：`bug-realm-go-1440.jpg`；`qa_flow_ui.json`（`realm_go_errors:["danLevel is not defined"]`、`realm_go_year_loss:5`）。
- 修复建议（只核不改，交 lead/owner）：确认 `danLevel()` 原意（疑似 `craft.hasPath(state,'dan')` 或 `life` 内丹道进度判断）并补定义，或删去两处仅作提示文案的调用；同时把 `life.spend(state,5)` 移到 `realmMap.start` 成功之后，避免异常时白扣寿元。

### P0-02 · 迷雾森林「循声深入」打开面板即抛同一 `danLevel is not defined`
- 位置：`src/scenes.js:5718`（`panelForest` 返回模板内 `danLevel() ? … : …`）。
- 复现：`https://xiuxian1-a10.pages.dev/scenes.html?scene=forest` → 点热点「循声深入」。
- 实际：pageerror `danLevel is not defined`；`#panel-root` 不打开（`forest_panel_open:false`），迷雾森林入口/采药链整段不可用。
- 说明：线上舆图「外围迷雾森林」当前会先跳 `panorama.html?pano=forest`（在线全景存在），但平面场景深链 `?scene=forest`、离线/无全景兜底、以及全景点返回后的平面路径仍会触发；与 P0-01 同根因，会一并修复。
- 证据：`bug-forest-click-1440.jpg`；探针日志（`panelForest` 抛 `ReferenceError: danLevel is not defined`）。

### P1-01 · 低画质档在主体 `scenes.html` 不生效（设置只改了 body class，样式规则未加载）
- 位置：`src/style.css:1669-1677` 的 `body.q-low .backdrop / body.q-low * / body.q-low .panel` 规则只在标题页 CSS bundle 中；`scenes.html:3865` 只链入 `scenes-mobile-fix.css`，主体内联 `<style>` 有 `data-motion` / `data-contrast` 规则，**没有 `body.q-low` 规则**。
- 复现：设置把画质调「低」（`lingxu.settings.v1.quality='low'`）→ 进入 `scenes.html?scene=map` → 开人物面板；实测 `html[data-quality=low]`、`body.q-low` 均存在，但 `.panel` `animation-duration` 仍 `0.22s`、`box-shadow` 仍 `rgba(0,0,0,0.6) 0 30px 80px 0`、`.spot` 动画仍 `0.52s`，与 `auto` 完全相同（`probe_lowq_game` 对比）。标题页低画质有效；主体低画质为无操作。
- 影响：W6-09 明确要求「低画质档」实测；玩家在主体选了低画质无体感变化，与设置说明「低档关掉大部分界面动效」不符。非阻断，P1。
- 证据：`a11y-lowq-reduced-title-1440.jpg`、`a11y-lowq-reduced-panel-1440.jpg`（标题设置与面板）；对比数据见本节。
- 修复建议：把 `body.q-low` 规则并入 `scenes.html` 内联样式或统一加载 `style.css`，并复测 `.panel` 无阴影/无动画、`.spot` 无动画。

### P1-02 · 1440×900 人物栏默认展开时遮住舆图热点「外围迷雾森林」，导致无法点击
- 位置：`src/scenes.js:133`（map spot `外围迷雾森林` x=9%, y=84%）；人物栏自动展开 `src/scenes.js:10592`（`railPref===null && people.length` 时 `setRailClosed(false,true)`）。
- 复现：存档里出现任意人物（干净流程 1 年后自动出现「那个女子」等，或富档）→ 进入舆图 → 人物栏左展。实测 rail `x:0..199, y:170..816`，spot `x:65.7..193.5, y:707..754`，重叠 `true`；Playwright 真实点击被 `#people-rail` 拦截（`subtree intercepts pointer events`）；点左侧「人物 ›」收起后可点。
- 影响：桌面常用视口下入口被挡住，需要玩家先发现收起按钮；非数据损坏但明显遮挡，P1。证据：`bug-rail-covers-forest-1440.jpg`、`map-after-rail-collapse-1440.jpg`（收起后正常可见）。
- 建议：默认收起（或首次出现人物不自动展栏）/ 调整 spot 位置或 rail 层级/pointer-events，并在 1440/768 复测；与 W6-02 木牌重叠一并收口。

### P2-01 · 成就总数卡面写 43，实际页面为 60（43 原 K-26 + 17 项 G-02/03/04 新玩法）
- 位置：`src/achievements.js`（`ACHIEVEMENTS` 43 + `EXTRA_ACHIEVEMENTS` 17 = `ALL_ACHIEVEMENTS` 60；`scripts/test-codex.mjs:351` 断言 `total > 43`）。
- 实测：`sub-achievements.jpg` 标题「已达成 10 / 60」；7 组含「历练 0/17」。
- 影响：仅文档/卡面口径不一致，不是死路；请 W6-02/W6-14 统一文档与对外口径（R-18-06 未列成就数，不擅自当对外数字）。
- 证据：`sub-achievements.jpg`、`qa_subsystems.json`。

### P2-02 · 入门指南按钮文案「去翻命簿」实际打开人物页 `bio`，不是存取档的 `archive`
- 位置：`src/scenes.js:9692`：`<button ... data-guide-panel="bio">去翻命簿</button>`；实测点击后 `#panel-root[data-pid="bio"]`（标题「人物」），而游戏内真正「命簿」是 `archive`（面板标题「命簿」）。
- 影响：玩家预期与落点不一致，可能找不到存档/导出；非阻断，P2。建议改文案为「去看人物」或改落点为 `archive`。

### P2-03 · 百册面板把「新玩法」条目与旧册并列展示，对外口径需防混用
- 实测 `sub-codex.jpg` 标题含「旧册 10 类 244 项（去重 190）· 新玩法 6 类 73 项单列」，合计行显示两套数。对外必须只按 R-18-06 写「图鉴 244 / 去重 190」；建议 W6-02/W6-14 在文案/UI 上明确「新玩法单列，不计入 R-18-06 图鉴口径」，避免复制合计数字当对外口径。

## 6. 未覆盖 / 环境限制（诚实清单）

1. **/yujian 帧率与落点 CG 的 `show` 相位截图**：无头 Chrome 无 GPU（SwiftShader）下 `fps` 采样 0.3，`landNow()` 的 `cg.phase` 仍停在 `dive`（动画按真实帧推进），未拿到 `cg.show` 完整展示帧；但落点状态/存档写入/`cg-shijing`/`cg-return` 导航与奖励入账均已实测通过。需 W6-10 真机/正常 GPU 复核帧率与 CG 图。
2. **W6-05 对照**：本次运行时 `docs/handoff/REPORT_W6-05.md` 尚未交付；12 结局对照的是 `src/life.js` `ENDING_GUIDE`、`endingOf`/`heirEnding` 文本与现行页面实际渲染；待 W6-05 合入后复核判词/尾声/CG 对齐。
3. **本地镜像 404**：本地 clone 按 `LEAD_NOTES` 不带视频/头像/全景/dungeon 大件素材，本地直开会出现这些静态 404；已改用线上 0.4.0（与本地同 hash）做浏览器矩阵，线上 0 error/0 404；本地仅跑构建与 Node 门禁。
4. **/dungeon 全流程通关**：只做加载与按键烟测，未做整局通关/结局；该页不在本卡逐项清单要求内。
5. **色弱**：用 CDP `deuteranopia` 模拟，覆盖标题/设置/事件卡；未逐一覆盖 12 结局与所有 3D 画面（如后续需要可加做 protanopia/tritanopia 全页面筛色）。

## 7. 复跑命令（证据可重复）

```bash
# 1) 本地静态门禁（基线 deliver/W6-09）
git switch deliver/W6-09
npm ci --ignore-scripts
npm run build:all
node scripts/validate-content.mjs
node scripts/test-endings.mjs && node scripts/test-save.mjs && node scripts/test-codex.mjs \
  && node scripts/test-yujian.mjs && node scripts/test-shijing.mjs && node scripts/test-ledger.mjs \
  && node scripts/test-breaking.mjs && node scripts/test-heartdemon.mjs && node scripts/test-goals.mjs \
  && node scripts/test-actions.mjs && node scripts/test-alchemy.mjs && node scripts/test-duel.mjs \
  && node scripts/test-risk.mjs && node scripts/test-economy.mjs && node scripts/test-fates.mjs \
  && node scripts/test-first-hour.mjs && node scripts/test-a22f.mjs \
  && node scripts/check-chain.mjs && node scripts/release-check.mjs
node scripts/sim-endings.mjs --runs=40 --verbose

# 2) P0-01 线上复现（浏览器控制台）
#   打开 https://xiuxian1-a10.pages.dev/scenes.html?scene=map
#   console: window.__scene.open('realm'); document.getElementById('realm-go').click()
#   预期：pageerror ReferenceError: danLevel is not defined；life.year 先 -5；未进入门后地图
#   P0-02: 打开 https://xiuxian1-a10.pages.dev/scenes.html?scene=forest → 点「循声深入」
#   预期：同一 ReferenceError；#panel-root 不打开

# 3) P1-01 低画质无效（浏览器控制台）
localStorage.setItem('lingxu.settings.v1', JSON.stringify({quality:'low'}));
# 进 scenes.html?scene=map → window.__scene.open('bio')
# getComputedStyle(document.querySelector('#panel-root .panel')).animationDuration  // 仍 0.22s
# getComputedStyle(document.querySelector('#panel-root .panel')).boxShadow          // 仍有阴影

# 4) P1-02 人物栏遮挡（1440×900，富档/有人物）
# 进 scenes.html?scene=map，人物栏默认展开；外围迷雾森林 spot 与 #people-rail 矩形相交；
# 点「人物」收起后，地图热点可正常点击

# 5) 12 结局实卡 / 子页面
#   线上 https://xiuxian1-a10.pages.dev/ending 走校验：12 张截图见 docs/review/w6/W6-09/ending-01..12-*.jpg
#   /yujian?from=title  （?noshadow=1 可减负）
#   /shijing?from=title&q=low
#   /panorama?pano=gate&nointro=1 → 点 near 光点；/panorama?pano=sword&nointro=1 → 拔剑光点 → embed 关闭
#   /dungeon?from=lingxu2d

# 6) 回归旧档/异常
#   在标题页控制台注入 fixtures（见 §3）后 reload；或在存档/命簿面板导入坏 JSON 复跑校验
```

### 截图索引（`docs/review/w6/W6-09/`）
- 三视口/无障碍：`view-{1440,768,390}-title.jpg`、`view-{1440,390}-{settings,saves}.jpg`、`view-{390,768}-{card,bio}.jpg`、`view-390-xlarge-{title,bio}.jpg`、`a11y-deuteranopia-{title,card}-1440.jpg`、`a11y-lowq-reduced-{title,panel}-1440.jpg`、`a11y-settings-highcontrast-xlarge-low-1440.jpg`
- 干净档/主流程：`flow-01…flow-10*.jpg`、`flow-trib-q1..q3.jpg`、`flow-trib-ready/result/cine.jpg`、`bug-forest-click-1440.jpg`、`bug-realm-go-1440.jpg`、`bug-rail-covers-forest-1440.jpg`、`map-after-rail-collapse-1440.jpg`
- 12 结局：`ending-01-stele.jpg` … `ending-12-heir.jpg`、`ending-reborn-newlife.jpg`
- 子系统：`yujian-{01-gate,zone-sword,zone-backhill,02-journal,03-landing-cg,04-return-main}.jpg`、`shijing-{journal-20,explore,scene-current}.jpg`、`panorama-{gate,embed-open,embed-closed}.jpg`、`dungeon-{01,02-input}.jpg`、`sub-{codex,achievements,heartq,break-options,breakthrough,duel,fu}.jpg`
- 迁移/边界：`migrate-old3d-title.jpg`、`boundary-special-name.jpg`、`backmap-plaza-1440.jpg`、`title-legal-1440.jpg`

## 8. 残留待拍板

1. **P0 `danLevel` 修法**：确认原意（丹道进度判断）后补定义或删两处提示调用；并把 `realm-go` 的 5 年扣除移到 `realmMap.start` 成功之后。修复后必须重跑「干净档 0→4 处→渡劫三问→大限/结局」和 12 结局。
2. **P1 低画质口径**：主体是否承诺低画质关闭界面动效/阴影？若承诺，将 `body.q-low` CSS 补进 `scenes.html` 并复测；若低画质只针对标题/3D，请在设置文案写清。
3. **P1 人物栏遮挡**：默认收起 or 首次有人物时自动展开但让出地图边缘热点；与 W6-02 木牌重叠一并处理，需在 1440/768/820/1100 回归。
4. **成就数口径**：卡面 43 vs 实际 60（含新玩法 17）；R-18-06 未列成就数，请 lead/W6-02/W6-14 定对外写法。
5. **图鉴新玩法单列**：保持「旧册 244/去重 190」为对外唯一口径，还是同步把新玩法纳入下一版口径？本报告对外只使用 R-18-06 的 244/190。
6. **W6-05 合入后**：按新结局判词/尾声/CG 重新对齐 12 结局实卡（本次仅按现行 `ENDING_GUIDE`/页面文本核对）。
7. **/yujian 帧率与落点 CG**：本轮因无 GPU 软渲染未能给帧率结论；请 W6-10 真机/正常 GPU 补测「破坏后帧率不跳崖」与 `cg.show` 完整帧。

---

> 结论：**矩阵 B 功能面 12/12 结局、图鉴、成就、五幕、命格/心魔/破境/年度行动/斗法/丹道制符/后山寻物、云游/后山/剑狱/全景、三视口/色弱/减少动效、面板/键盘/旧档/异常边界均实测通过；但干净档全流程被 `danLevel` 未定义导致的 2 个 P0 阻断（后山秘境推门、迷雾森林），另发现 2 个 P1（主体低画质无效、人物栏遮挡舆图热点）与 3 个 P2。建议 P0 修复后回归，再进 1.0-rc。**
