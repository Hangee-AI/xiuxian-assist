# REPORT_A-19F · A-19R 四条 P2 触达修复（390/1440 实机复验）

> 2026-12-17 · A 轨修复
> 基线：`deliver/H-03W` @ `700026132dd225f48bc71f323227697f730d7cfe`（含 `lingxu/integration`）
> 交付分支：`deliver/A-19F`
> 环境：Node v22.23.4 · Chrome 157.0.8103.38（headless）· 390×844 `is_mobile=true, has_touch=true` 触摸模拟 · 1440×900
> 构建：在仓库外 `/tmp/lxbuild` / `/tmp/lxbase` 用 esbuild 打包 `src/scenes.js` 并注入 `src/scenes-mobile-fix.css`（与 `scripts/build-viewer-test.mjs` 注入口径一致），未在仓库内跑 `build-*`/`vite`/`release-check`/`publish.sh`。

## 0. 结论

四条全部修复并实机复核，只改 3 个源码文件：

| # | 问题 | 结果 |
|---|---|---|
| 1 | 390 底栏 6 个 `.dock-act` 仅 40px | 6 键 1440/390 均 **44px**；390 底栏顶 671，HUD 底 124、人物卡底 231，**重叠 0** |
| 2 | `scenes-mobile-fix.css:20-23` 死选择器 | `#btn-year` / `#dock-dungeon` / `#map-dock #walk-out` 已删；保留真实存在的 `#dock-guide`，并补 `.dock-act` |
| 3 | 旧档「走完 5/4 处」自相矛盾 | 渡劫门槛统一为 `DOCK_ITEMS` 同源 4 键；旧档夹具显示 **走完 3/4 处**，面板「至少要走完 4 处，你还差 1 处」+ 只列后山秘境 |
| 4 | 首局命格按钮 39–41px | 命格浮层/命格面板的 3 枚主按钮 **44px**（基线 1440 41 / 390 41·41·39）；`少年/少女` 基线实测已 44，保持 44 |

12 项门禁全绿；390 触摸模拟逐键点中；扩展 `<44px` 扫描见 §4（主页面 0，面板内仍有 370 处，待 lead 定是否另开卡）。

## 1. 改动清单（仅 3 个源码文件）

### 1.1 `scenes.html`

- `scenes.html:1218-1219`：基础 `.dock-act` 增加 `min-height: 44px`（含 `min-width: 52px` 未动）。
- `scenes.html:1271`：`@media (max-width:820px) .dock-act` 由 `min-height: 42px` 改 `44px`。
- `scenes.html:2616-2620`：K-10 的 40px 触控组里移除 `.dock-act`，其后单独 `.dock-act { min-height: 44px; }`——解决后文规则把前面 42px 覆盖成 40px。
- `scenes.html:3205`：`.fp-actions .btn, .fate-actions .btn` 由 `min-height: 40px` 改 `44px`。
- `scenes.html:3240`：`@media (max-width:420px)` 同组由 `min-height: 38px` 改 `44px`，保留 `flex-basis: 100%` 排版不变。

### 1.2 `src/scenes-mobile-fix.css`

- `src/scenes-mobile-fix.css:14-33`：44px 触控列表补入 `.dock-act`；删除不存在的 `#btn-year`、`#dock-dungeon`、`#map-dock #walk-out`；保留 `#dock-guide`（`scenes.html:3317`、`src/scenes.js:507,7966` 真实使用）。
- `grep -rn "btn-year\|dock-dungeon\|walk-out" src/scenes.js scenes.html src/scenes-mobile-fix.css` → 0 命中（`docs/` 与旧 `deliver/A-18F` 证据不计）。

### 1.3 `src/scenes.js`

- `src/scenes.js:1001-1003`：新增渡劫四事唯一口径：
  ```js
  const TRIB_PLACES = DOCK_ITEMS.map((it) => it.key);
  const TRIB_NEED = TRIB_PLACES.length;
  ```
  与底栏 4 颗进度点同源（`gate/alchemy/sword/realm`）；删除原 6 键 `PLACES`。
- `src/scenes.js:4612-4613` `panelTribulation`：`doneCount` / `need` 改用 `TRIB_PLACES` / `TRIB_NEED`。
- `src/scenes.js:4659`：缺失清单只列 `TRIB_PLACES`（不再把藏经阁/迷雾森林算进渡劫门槛）。
- `src/scenes.js:4665`：`四处都走完了` 改为 `${need} 处都走完了`。
- `src/scenes.js:9591-9597` `renderUpcoming`：`doneN >= TRIB_NEED`、`走完 ${doneN}/${TRIB_NEED} 处`。

未碰 `src/life.js`、`src/walk.js`、事件/数值、E3/G-06 布局意图。

## 2. 逐条证据（原始测量）

### 2.1 底栏 6 个行动按钮（390 / 1440）

原始日期：`deliver/A-19F/evidence/measurements-before.json` / `measurements-after.json`

| 视口 | 指标 | 基线 7000261 | deliver/A-19F |
|---|---|---:|---:|
| 390×844 | 6 键高（seclude/travel/visit/work/explore/rest） | 全部 40px（computed min-height 40px） | **全部 44px**（min-height 44px） |
| 390×844 | 底栏 `#map-dock` | top 679 · h 155 | top 671 · h 163（增高 8px，仍贴底） |
| 390×844 | HUD / 人物卡 | HUD 0–124 · 人物卡 126–231 | 同左；与底栏 **无重叠**（`dockHudOverlap=null`, `dockVitalOverlap=null`） |
| 1440×900 | 6 键高 | 全部 40px | **全部 44px** |
| 1440×900 | 底栏 `#map-dock` | top 774 · h 116 | top 770 · h 120；与 HUD（底 140.5）/人物卡（62–183）**无重叠** |

截图：`01-dock-390-before/after.jpg`、`01-dock-1440-before/after.jpg`、`cmp-dock-390.jpg`、`cmp-dock-1440.jpg`。

### 2.2 死选择器

- 改后 `src/scenes-mobile-fix.css:14-33` 列表：`#hud-btns button, #hud-more button, .btn, .tab, .bh-bag, .ar-test, .dock-act, #dock-guide, #back-map, #gal-btn, .pp-gift, .pr-item, .bio-fold > summary, .fr-go, .dir, .scroll, #opening-steps button { min-height: 44px; }`。
- 全仓源码检查 `#btn-year` / `#dock-dungeon` / `#walk-out` 0 命中；无新增报错。

### 2.3 旧档「走完 5/4 处」

夹具：A-19R 的 `deliver/A-19R/evidence/save-old-121f633.json`（`done` 含 `gate/forest/library/alchemy/sword`，缺 `realm`，共 5 个 PLACES 键）。

| 位置 | 基线 7000261 | deliver/A-19F |
|---|---|---|
| 近事 · 渡劫台 | `走完 5/4 处 · 道行 80` | **`走完 3/4 处 · 道行 80`** |
| 渡劫台面板（还差一点） | `四处都走完了。可你还没站到破镜跟前……`（实际缺后山秘境） | **`台上不问你做了多少，只问你走完没有。至少要走完 4 处，你还差 1 处。`** + 待办只列 `后山秘境 · 寻信物` |

1440 与 390 结果一致。截图：`05-oldsave-near-1440-before/after.jpg`、`06-oldsave-trib-1440-before/after.jpg`、`06-oldsave-trib-390-before/after.jpg`、`cmp-oldsave-*.jpg`。

### 2.4 首局命格按钮

| 元素 | 视口 | 基线高度 | 改后高度 |
|---|---|---:|---:|
| `.fp-actions .btn`（换三张 / 先不选 / 就定这个命格） | 390×844 | 41 / 41 / 39 | **44 / 44 / 44** |
| 同上 | 1440×900 | 41 / 41 / 41 | **44 / 44 / 44** |
| `.fr-who button`（少年 / 少女） | 390×844 | 44 / 44 | 44 / 44（无需改） |
| `.fate-actions .btn`（命格面板三按钮） | 390×844 | 40（扫描命中 3） | **44（0 命中）** |

截图：`02-firstrun-390/1440-before/after.jpg`、`03-fate-390/1440-before/after.jpg`、`04-fate-actions-390-before/after.jpg`、`cmp-fate-actions-390.jpg`、`cmp-fate-1440.jpg`。

## 3. 390 触摸模拟（真点，不是 `element.click()`）

脚本结果：`deliver/A-19F/evidence/touch-test-390.json`（`is_mobile=true, has_touch=true`，`page.touchscreen.tap`）

- 底栏 6 键：每键先 `document.elementFromPoint(中心)` → 命中自身，再 `touchscreen.tap(中心)` → `#panel-root.open=true`，面板文本分别为：
  - 静修 `第 16 年 · 年度行动 · 道行 · 闭关`；游历 `…事件 · 机缘 · 见闻`；访友 `…人物 · 心事 · 好感`；营生 `…灵石 · 材料 · 丹符`；探秘境 `…后山 · 剑冢 · 后山秘境`；休养 `…气血 · 旧伤 · 寿元`。
  - 6/6 点中、6/6 打开、6/6 可关，`pageErrors=[]`。
- 首局：`少年` 44 触摸点选 → `启航` 进入命格浮层；3 枚按钮 44；触摸选 `fuyuan` → 滚到确认键（y=799.7, 352×44）触摸点中 → 浮层隐藏、`life.fateCard='fuyuan'`、出身卡打开。
  - 注：390 下 `.fp-wrap` 内容高 958 / 可视 854（基线 928 / 854），确认/跳过按钮在浮层内滚动可达；本次按「不改变排版」只抬高度，未改 `box-sizing`/滚动结构。
- 旧档：近事 `走完 3/4 处 · 道行 80`；面板 `至少要走完 4 处，你还差 1 处` + `后山秘境 · 寻信物`。

## 4. 全站 `<44px` 扫描（390×844，可见交互元素）

口径与 `deliver/A-18F/audit-a18.mjs` 一致：`button, a, [role=button], input, select, textarea`；`display!=none && visibility!=hidden && opacity!=0` 且 rect > 0；宽 <44 或高 <44 记 1 处。原始：`evidence/scan44-before.json` / `scan44-after.json`。

### 4.1 主页面 / 首局浮层（改后）

| 状态 | 可见交互数 | <44 处 | 说明 |
|---|---:|---:|---|
| 标题页 `/index.html` | 8 | **0** | — |
| 主游戏舆图 `scenes.html?scene=map` | 29 | **0** | 基线 6（6 个 40px `.dock-act`）→ 0 |
| 首局启航 `?first=1` | 14 | 1 | 仅 `#fr-name` 输入框 190×40（非本次按钮范围） |
| 命格浮层 `#fate-pick` | 6 | **0** | 基线 3（41/41/39）→ 0 |
| 后山秘境 `shijing.html` | 10 | **0** | — |
| 云游 `yujian.html` | 11 | 11 | `.tbtn` 27px、技能 `.sk` 36px、`prompt` 40px（独立页，不在本次范围） |
| 全景 `panorama.html` | 4 | **0** | — |
| 剑狱 `dungeon.html` | 0（canvas） | **0** | — |

### 4.2 主游戏 33 个面板（改后，共 370 处，均不在本次四条范围）

| 状态 | 可见交互数 | <44 处 | 主要元素 |
|---|---:|---:|---|
| `codex` | 334 | 331 | `.cx-item` 38×34（331 条图鉴条目） |
| `alchemy` | 13 | 11 | `.alch-tab` 42、`选这方`/`缺料` 34 |
| `fu` | 11 | 9 | `.alch-tab` 42、`缺料` 34 |
| `realm` | 6 | 4 | `.realm-link` 高 20 |
| `seclude` | 9 | 1 | `#sec-custom` 输入框高 33 |
| `craft` | 2 | 1 | `.btn` 高 40 |
| `fu-old` | 4 | 1 | `.btn` 高 40 |
| 其余 26 个面板 | — | **0** | 含 `fate`（基线 3 → 0）、`guide`、`saves`、`shop` 等 |

**合计：扩展 41 状态扫描剩 370 处**（其中 `codex` 331 占 89.5%；主页面 + 首局 + 命格浮层为 1 处输入框，按钮 0）。这 370 处是否继续收口（尤其 `codex` 条目与炼丹/制符按钮）**待 lead 定**。

## 5. 门禁复跑（全部通过，原始日志 `deliver/A-19F/evidence/gates/*.log`）

在 `/workspace/repo`（`deliver/A-19F`，工作树仅 3 个源码文件改动）执行：

| 门禁 | 退出码 | 原始摘要 | 结论 |
|---|---:|---|---|
| `validate-content` | 0 | `汇总：ERROR 0 · WARN 2` / `全绿：内容校验通过` | PASS |
| `test-ledger` | 0 | `===== 222 PASS / 0 FAIL =====` | PASS |
| `test-duel` | 0 | `===== 115 PASS / 0 FAIL =====` | PASS |
| `test-alchemy` | 0 | `===== 125 PASS / 0 FAIL =====` | PASS |
| `test-shijing` | 0 | `===== 125 PASS / 0 FAIL =====` | PASS |
| `test-fates` | 0 | `===== 87 PASS / 0 FAIL =====` / `命格验收通过。` | PASS |
| `test-codex` | 0 | `===== 80 PASS / 0 FAIL =====` | PASS |
| `test-actions` | 0 | `===== 75 PASS / 0 FAIL =====` / `年度行动验收通过。` | PASS |
| `test-first-hour` | 0 | `PASS 88 · FAIL 0 · WARN 1`（Ⅲ-7 既有 WARN） | PASS |
| `test-endings` | 0 | `===== 41 PASS / 0 FAIL =====` | PASS |
| `test-save` | 0 | `===== 15 PASS / 0 FAIL =====` | PASS |
| `check-chain` | 0 | `OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）` | PASS |

## 6. 截图与 A-19R 对照

- 本次 before/after 全套（各 1440×900 / 390×844）：`deliver/A-19F/evidence/shots/01…06-*-before/after.jpg`（22 张）。
- 并排对照：`deliver/A-19F/evidence/shots/cmp/cmp-*.jpg`（7 张：dock 390/1440、fate 390/1440、oldsave near 1440、oldsave trib 390/1440）。
- A-19R 原截图参照（复制到 `deliver/A-19F/evidence/shots/a19r-ref/`）：
  - A-19R `11-g01-seclude-390.jpg`（旧 390 G-01 面板，底栏被遮/不可测） vs 本次 `01-dock-390-after.jpg`（底栏 6 键 44px 可见可点）；
  - A-19R `10-map-1440.jpg` / `21-old-map-1440.jpg` vs 本次 `01-dock-1440-after.jpg` / `05-oldsave-near-1440-after.jpg`、`06-oldsave-trib-1440-after.jpg`；
  - A-19R `95-firstrun-origin-390.jpg` / `97-firstrun-gate-390.jpg`（首局出身/测灵根） vs 本次 `02-firstrun-390-after.jpg` / `03-fate-390-after.jpg` / `04-fate-actions-390-after.jpg`。
- 对照要点：A-19R 截图拍摄于集成基线，旧档近事/渡劫台同夹具为 5/4 与「四处都走完了」；本次 `cmp-oldsave-trib-*.jpg` 显示改为 3/4 与「还差 1 处」。

## 7. 交付物

- 分支 `deliver/A-19F`：3 个源码改动 + 本报告 + `deliver/A-19F/evidence/{gates,shots,measurements-*.json,scan44-*.json,touch-test-390.json}`。
- 共享目录 `/trae/shared/agv2_f15dc815ec75bb45107e3bf6787ec4890bc54a10/A-19F/`：`A-19F.bundle`（含 `lingxu/integration`、`deliver/H-03W`、`deliver/A-19F`）、`A-19F.patch`、`SHA256SUMS.txt`、`REPORT_A-19F.md`、`shots/`、`evidence/`。

**未做**：未改 `src/life.js`/数值/事件/`src/walk.js`；未动 E3/G-06 布局意图；未部署；未改 `.git/config` 或写入 token；`audit-story.mjs` 未跑（已知缺 `public/assets/npc`）；未跑 `release-check`/`publish.sh`。

**push 状态**：按约定只尝试一次 `git push` 到 `deliver/A-19F`，返回 `403`（`Permission to Hangee-AI/xiuxian-assist.git denied to Hangee-AI`）。已停手、未重试；交付以共享目录 bundle 为准，token 未写入任何文件/报告/`.git/config`/日志。

**待 lead 定**：
1. 扩展扫描剩余 370 处是否另开 44px 收口卡（`codex` 331、`alchemy` 11、`fu` 9、`yujian` 11 等）。
2. 390 命格浮层 `.fp-wrap` 内容高 958 > 视口 844，按钮需内部滚动可达（本次按「不改变排版」未改 `box-sizing`）；是否需要单独调浮层高度。
