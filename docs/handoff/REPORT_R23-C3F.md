# REPORT_R23-C3F · 灵墟 R-23 C3 交互缺陷修复

> 日期：2026-12-21 · 卡：R23-C3F（修 C3/C4 审计抓出的交互缺陷）
> 基线：`origin/deliver/W8-INT2 @ fb2852fbedc8c7a0f6f6525c2be71b679984fa83`（即 `deliver/W8-INT2 @ fb2852f`）
> 交付分支：`deliver/R23-C3F`
> 审计原文：`deliver/R23-C3 @ e49a61b0` 的 `docs/handoff/REPORT_R23-C3.md` / `REPORT_R23-C4.md`
> 约束：未 force、未推 main / integration、未改路由跳转、未改存档 key、未删旧文件、未改版本号。
> 未动：结算页 390 高度、八入口收敛（等 lead 定）；首卡 chip / 首项金框不在本轮清单，未动。

## 0. 热文件逐段说明（先看这里）

### 0.1 `scenes.html`

| 段 | 现行位置 | 改前 | 改后 |
|---|---|---|---|
| P0 破境按钮样式兜底 | `:1497` | 无 `[hidden]` 规则，`.dock-act{display:flex}` 盖掉 UA 的 `hidden` | 新增 `#dock-break[hidden]{display:none}` |
| P0 破境按钮初始态 | `:4803` | `<button class="dock-act ready" id="dock-break" hidden ...>`，开局即金色 `.ready` | `<button class="dock-act" id="dock-break" ...>`，去 `hidden`、去初始 `.ready`，由 JS 按是否真能破境点亮 |
| P1 390 舆图热点安全区 | `:4326` | 13 个热点 46px 高、6 行落在 31.5%–69%，被两条浮层盖住 6 个 | 热点压到 40px 高（保留 40px 可点区），6 行重排到 31.2%–56.2%，全部落在 243–494px 安全区 |
| P1 390 浮层紧凑 | `:4709` | `#life-goal` 103px 高、`#hour-guide` 65px 高；`pointer-events:none` 可穿透 | `#life-goal` 隐藏 `.lg-meta/.lg-bar`、收紧 padding（44px）；`#hour-guide` 收紧 padding、`.hg-text` 单行省略、非 next 模式隐藏 `.hg-acts`（55–57px）；仍保留关闭 × / next 的「带我去」 |
| P1 身份层文案 | `:4872 / :4880 / :4881 / :4883 / :4894` | `测灵根，择一条路。` / `启航·落第一笔` / 无 disabled 说明 / `细看` / `你从哪儿来，已经写进命簿了。` | `先定下你是谁，再入山门。` / `定下身份 · 入山门` / `先选性别，才能入山门`（选完性别后隐藏） / `看这一步会做什么` / `第一笔已写下。` |

### 0.2 `src/scenes.js`

| 段 | 现行位置 | 改前 | 改后 |
|---|---|---|---|
| P0 破境按钮接线 | `:1964-1974` | `brk.hidden = !ready; brk.onclick = ready ? ... : null;`，0 道行时可见却点了无反应 | 始终显示；`ready = life.breakGate(state).ok` 决定 `.ready`；`title` 写清不能破境原因；`onclick` 始终 `openPanel('breakthrough')`，由面板给出明确红字原因 |
| P1 引导条定位 | `:1129-1150`、`:1722/:1733/:1914`、`:3451`、`:3550` | `#hour-guide` 按目标条实时 rect 贴边；首帧布局未定时会与目标条叠 7–15px | 按「底栏顶边 − 8px − 目标条高度」同公式取目标条顶边；补 `ResizeObserver` / rAF / 目标条更新后重排 |
| P1 首卡尾注 | `:8974` | `沙漏在底栏一格一年：读卡时它停着，选完才走。` | `每过一年，寿元减 1；读这张卡时不扣时间，选完才走。` |
| P1 命名统一 | `:243`、`:6321-6322` | `后山 · 三界门径` / `入后山秘境 · 寻物试炼` / `御剑云游 · 三区见闻（带回奖励）` | `后山秘境 · 三界门径` / `后山秘境 · 寻物试炼` / `御剑云游 · 三区见闻` |
| P1 身份层 hint 显隐 | `:10024-10032` | 无 disabled 说明 | 打开身份层显示 `先选性别，才能入山门`，选中性别后隐藏 |

### 0.3 其他文件

- `index.html`：`menu-yujian` 文案 `云游` → `御剑云游`；`#title-yujian-hint` 改为不可点小字 `御剑云游已接入主游戏`（`span.th-text`，保留关闭 ×）；挑帧指示 `贰 · 云游 / 叁 · 后山` → `贰 · 御剑云游 / 叁 · 后山秘境`；高对比度选择器补 `.th-text`。
- `src/main.js`：首次提示不再绑定点击跳转；说明/制作名单里的旧称 `云游 · 御剑` 统一为 `御剑云游`；**未改任何 `transitionTo` 路由**（仍 `yujian.html` / `shijing.html`）。
- `shijing.html` / `shijing.js` / `data.js` / `explore_data.js`：`入山寻物` → `开始寻物`（按钮/标题/toast/继续提示）；`后山 · 山坳` → `后山秘境 · 山坳`；副标改 `三界门径，都在后山秘境这一道山坳里。`
- `yujian.html`：title/品牌/横屏提示/加载题字 `云游` → `御剑云游`；meta 同步；另将同页可见的 `云游见闻册` / `云游横屏提示` / `云游机位` / `正在进入云游` / noscript `云游需要…` 一并对齐为 `御剑云游…`。
- `src/entry-guides.js`：云游提示标题 `云游` → `御剑云游`。
- `src/yujian/main.js`：加载任务名与斗法提示里的 `云游` → `御剑云游`。
- `src/w7b5.js`：到站过场 kicker `云游 · 御剑` → `御剑云游`。
- `scripts/test-title-page.mjs`：副菜单期望 `云游` → `御剑云游`（仅改预期文案，不放宽断言）。

## 1. 结论

| 项目 | 状态 | 结果 |
|---|---|---|
| P0 零道行破境死按钮 | 已修 | 0 道行时不再金色 `.ready`；按钮可点，点击打开破境面板并显示「根基未足：筑基这一境要道行 80，你现在 0…」；80 道行时 `.ready` 恢复且进入正常破境流程 |
| P1 390 舆图遮挡 | 已修 | 390×844 下 `#life-goal` 44px、`#hour-guide` 55–57px；13/13 热点与浮层矩形交集为 0；13 个热点逐个真实点击 13/13 命中自身并进入各自去向 |
| P1 身份层/首卡文案 | 已修 | 身份层主副文案、主按钮、disabled 说明、折叠标题、结果页、首卡尾注均按报告替换句落地 |
| P1 后山/云游命名统一 | 已修 | 标题页、舆图、秘境面板、更多、后山页、云游页入口/页面标题统一为「后山秘境」「御剑云游」；未动路由 |

## 2. P0 破境死按钮（前后对照）

### 2.1 改前（基线 `fb2852f`，1920×1080，舆图，0 道行 / 0/80）

```text
#dock-break: hiddenAttr=true, display="flex", vis=true, class="dock-act ready",
             x=1203 y=1021 w=72 h=44, onclick=null, title="破境 · 三选一冲关"
点击后: panelOpen=false, panelTitle="", panelText="", toast 无变化
```

见 `docs/review/r23/C3F/screens/04-p0-1920-before.jpg`（金色高亮）与 `05-p0-1920-before-after-click.jpg`（点下去无变化）。

### 2.2 改后（`deliver/R23-C3F`）

0 道行 / 0/80：

```text
#dock-break: hiddenAttr=false, display="flex", vis=true, class="dock-act"（无 ready 高亮）,
             onclick=function, title="破境 · 根基还差得远。道行不到 80，筑基这一关闭不开。"
点击后: panelOpen=true, panelTitle="破境 · 练气 → 筑基",
        panel 内有明确红字："根基未足：筑基这一境要道行 80，你现在 0。悟性 ×4、丹/符/玉/剑/信物都能折算进去。"
        optionCount=0（未到门槛不给破境三选一）
```

见 `06-p0-1920-after-0dao.jpg`（按钮不再金色）、`07-p0-1920-after-0dao-click.jpg`（点击后明确原因面板）、`08-p0-390-after-0dao-click.png`（390 同样可点并给原因）。

80 道行时：

```text
#dock-break: class="dock-act ready", title="破境 · 三选一冲关"
点击后: 进入「心魔三问 · 破境前」→ 正常破境流程（未破坏 ready 态）
```

实测 JSON：`docs/review/r23/C3F/evidence.json` → `p0_verify`。

## 3. P1 390×844 舆图遮挡（前后对照）

### 3.1 改前（390×844，目标条 + 引导条同时显示）

```text
overlays:
  life-goal  x=12 y=502 w=366 h=103  (pointer-events:none)
  hour-guide x=10 y=444 w=370 h=65   (pointer-events:none)
covered 6/13:
  渡劫台 / 外围迷雾森林         -> hour-guide
  洞府 · 你的地方 / 宗门百宝阁   -> life-goal + hour-guide
  符山 · 朱砂崖 / 阵眼 · 旧阵窟 -> life-goal
```

见 `01-map-390-before.png`。

### 3.2 改后（390×844）

```text
next 模式：
  life-goal  y=561..605 h=44
  hour-guide y=498..553 h=55
  spots      y=243..494（6 行 × 40px；13 号「御剑云游」居中第 3 行）
  covered = []，guideGoalOverlap = false
intro 模式：
  life-goal  y=561..605 h=44
  hour-guide y=496..553 h=57
  covered = []，guideGoalOverlap = false
```

见 `02-map-390-after-next.png`、`03-map-390-after-intro.png`；连续 3 次重跑模式探针结果一致（无首帧抖动重叠）。

### 3.3 390×844 十三个热点逐个真实点击

每个热点开新页，`mouse.click` 点中心，先取 `document.elementFromPoint(中心)`，再等待 1.7s 看去向：

| # | 热点 | 命中自身 | 点击后去向 / 结果 |
|---:|---|---|---|
| 1 | 山门 · 出宗门（你在这里） | 是 | `/panorama.html?pano=gate&nointro=1` |
| 2 | 宗门广场 · 测灵根 | 是 | `/panorama.html?pano=plaza` |
| 3 | 藏经阁 | 是 | `/panorama.html?pano=library` |
| 4 | 炼丹房 | 是 | `/panorama.html?pano=alchemy` |
| 5 | 剑冢 | 是 | `/panorama.html?pano=sword` |
| 6 | 后山秘境 | 是 | `/panorama.html?pano=realm` |
| 7 | 渡劫台 | 是 | `/panorama.html?pano=tribulation` |
| 8 | 外围迷雾森林 | 是 | `/panorama.html?pano=forest` |
| 9 | 洞府 · 你的地方 | 是 | `/panorama.html?pano=cave` |
| 10 | 宗门百宝阁 | 是 | `/panorama.html?pano=shop` |
| 11 | 符山 · 朱砂崖 | 是 | `/panorama.html?pano=fu` |
| 12 | 阵眼 · 旧阵窟 | 是 | `/panorama.html?pano=zhen` |
| 13 | 御剑云游 | 是 | `/yujian.html?from=scenes` |

原始记录：`docs/review/r23/C3F/evidence.json` → `map390_verify.clicks`（13/13 `hitSelf=true`，`errors=[]`）。

## 4. P1 文案（前后对照）

### 4.1 身份层（390）

| 位置 | 改前 | 改后 |
|---|---|---|
| 副标题 | `测灵根，择一条路。` | `先定下你是谁，再入山门。` |
| 主按钮 | `启航·落第一笔` | `定下身份 · 入山门` |
| disabled 说明 | 无 | `先选性别，才能入山门`（选完性别隐藏） |
| 折叠标题 | `细看` | `看这一步会做什么` |
| 结果页 | `你从哪儿来，已经写进命簿了。` | `第一笔已写下。` |

见 `09-copy-identity-390-before.png` / `10-copy-identity-390-after.png`。
实测身份层可见文本 52 字（`test-first-card` 口径 ≤80 字，10/0 PASS）。

### 4.2 首卡尾注（390）

- 改前：`沙漏在底栏一格一年：读卡时它停着，选完才走。`
- 改后：`每过一年，寿元减 1；读这张卡时不扣时间，选完才走。`

见 `11-copy-firstcard-390-before.png` / `12-copy-firstcard-390-after.png`。

## 5. P1 后山 / 云游命名统一

按 `REPORT_R23-C3.md` §6.2 逐行替换，主名只留 `后山秘境` / `御剑云游`：

| 位置 | 改前 | 改后 |
|---|---|---|
| `index.html:567` | `云游` | `御剑云游` |
| `index.html:578` | `云游 · 御剑已接入主游戏 · 点此御剑入山`（可点） | 不可点小字 `御剑云游已接入主游戏` |
| `src/scenes.js:243` | `后山 · 三界门径` | `后山秘境 · 三界门径` |
| `src/scenes.js:6321` | `入后山秘境 · 寻物试炼` | `后山秘境 · 寻物试炼` |
| `src/scenes.js:6322` | `御剑云游 · 三区见闻（带回奖励）` | `御剑云游 · 三区见闻` |
| `shijing.html:764/820` | `入山寻物` | `开始寻物` |
| `shijing.html:786` | `后山 · 山坳` | `后山秘境 · 山坳` |
| `shijing.html:787` | `三界门径，都在后山这一道山坳里。` | `三界门径，都在后山秘境这一道山坳里。` |
| `yujian.html:9` | `灵墟 · 云游` | `灵墟 · 御剑云游` |
| `yujian.html:631` | `云游` | `御剑云游` |
| `yujian.html:752` | `请横屏游玩 · 云游` | `请横屏游玩 · 御剑云游` |
| `yujian.html:783` | `云游 · 御剑` | `御剑云游` |

同时同步了运行时覆盖静态 HTML 的同一套文案：`src/shijing.js`（`开始寻物` 标题/toast/按钮）、`src/shijing/data.js`、`src/shijing/explore_data.js`、`src/w7b5.js`（过场 kicker）、`src/main.js`（说明/制作名单）、`src/entry-guides.js`（提示标题）、`src/yujian/main.js`（加载阶段名/斗法提示）。

**路由未动**：`menu-yujian` / 标题提示仍走既有 `yujian.html` 入口逻辑，`menu-shijing` / 后山入口仍走既有 `shijing.html` 逻辑；留给 B6 的 `backhill.html` / `yunjian.html` 切换独立合入，不在此卡改跳转。

见 `13-naming-title-1440-before.jpg` / `14-naming-title-1440-after.jpg` / `15-naming-title-390-after.png`、`16/17-naming-shijing-1920-*.jpg`、`18/19-naming-yujian-1920-*.jpg`。

## 6. 门禁与测试

```text
node --check src/*.js                -> 157 个文件，0 fail
node scripts/validate-content.mjs    -> ERROR 0 · WARN 2（均为既有内容 WARN）
node scripts/release-check.mjs       -> 全部通过（0 FAIL）
  （本地为局部构建，dist/assets/endings 用 Pillow 由 jpg 源图补转 8 张 webp 后跑 release:check；未改仓库源资产）
```

测试（均 exit 0 / FAIL 0）：

- 节点测试：test-first-hour（有既定 WARN 项，不算 FAIL）、test-goals 41/0、test-shijing 125/0、test-yujian 39/0、test-yujian-duel 63/0、test-entry-guides 30/0、test-w7-j00 64/0、test-annual-cards 43/0、test-breaking 108/0、test-breaking-cine 136/0、test-fates 87/0、test-risk 97/0、test-save 29/0、test-probe-html 6/0、test-alchemy 125/0、test-alchemy-feel 14/0、test-actions 75/0、test-codex 80/0、test-economy 10/0、test-duel 199/0、test-endings 107/0、test-heartdemon 75/0、test-ledger 222/0、test-way-fallback 21/0、test-a22f 3/0。
- 浏览器测试：test-first-card 10/0（1440/390 身份层 52 字、首卡 ≤30s）、test-title-page 31/0、test-fate-flip 31/0（单跑；并行跑时曾因机器繁忙 11.1s > 10s 超时，单跑通过）、test-w7-b5 25/0、test-sw-nav 10/0。

## 7. 证据文件

- 截图：`docs/review/r23/C3F/screens/`（01–19）
- 实测 JSON：`docs/review/r23/C3F/evidence.json`
  - `baseline_probe` / `after_probe`：P0、390 舆图、身份层/首卡、标题/后山/云游文案前后实测
  - `map390_verify`：390 热点矩形/浮层交集（next + intro 两模式）与 13 个热点逐个点击结果
  - `p0_verify`：0 道行 1920/390 与 80 道行 ready 态实测
