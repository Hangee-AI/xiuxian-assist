# REPORT_A-18R · 触控与视口复查（I-01 之后）

**范围**：只报不改；未修改任何源码。基线 `lingxu/integration` @ `8f0f71f`，叠加 `deliver/I-01` @ `ec46ae8`（本地 merge 后测量，不推源分支）。

- **结论**：**部分通过**。横向文档溢出 0、事件卡正文可读性达标、渡劫台与 HUD 内容碰撞 0；但存在 **2 项 P1**（面板打开时不可见「去」按钮夺走命中、768/820 符山木牌被人物卡遮挡且中心不可点）与若干 **P2**（`#hud-line` 右溢 10px 为 I-01 新增；事件卡元信息对比度回退；存量 <44px 触控清单；768/820/1100 木牌互撞）。无 P0。

**关键发现（只记录，不修）**

| 级别 | 发现 | 证据（after / before） |
|---|---|---|
| **P1** | 面板打开时不可见的底栏「去」按钮 `#dock-next-go` 仍在 `#map-dock`(z=10) 上接收 `pointer-events:auto`，高于 `#panel-root`(z=9)，在面板上挖出 44×44 的隐形抢点区 | 390：rect `324.2,617.1,44×44`；18 个面板状态 `goSteals=true`；相交面板控件 after 5 个面板 / before 4 个面板；codex 全展开 10/331 条受影响（5 条中心被夺、5 条有效高度 24.7–41.7） |
| **P1** | 768/820 舆图：木牌「符山·朱砂崖」被人物卡 `#vitalcard` 遮挡 28px，中心 `elementFromPoint` 命中 `#vitalcard` | 768：符山 rect `x64.3–166.1 y211–257` × vitalcard `x18–260 y134–239`，重叠 `101.8×28`（2850.4px²）；before 重叠 `145×12` 且 centerHit=self；after centerHit=`#vitalcard` |
| **P2** | `#hud-line` 在 375/390/414/768/820 五档右溢出 10px，胶囊右边框/背景被裁；文档本身无横向滚动 | after：`l=12 r=400(vw=390)` 等五档 `overflowRight=10`；before 五档均 0；文字子项右边界 303.4 未截断，属容器裁切 |
| **P2** | 事件卡元信息可读性回退：`ev-age` 对比度 4.93→4.02（跌破 4.5），`ev-keyhint` 4.47→4.02，`ev-tail` 4.22→4.04；选项序号 1.59→2.54 仍远低于 4.5；卡内仍有多处 <13px | 正文 `ev-body` 本身达标：390 17px/1.9 对比度 12.31；1440 18px/1.85 对比度 12.31（before 18px/1.7 9.46–9.52） |
| **P2** | 全站存量 <44px 触控：标题页页脚合规键 40、健康忠告 36–40；舆图「更多」抽屉 10 键 40；各面板 `.btn` 40/42、`去定命格` 26、`dock-dots` 40、人物栏事件行 21/35；`petal2d` 缩放后 13–15 | 47 状态逐项见 §2；46 个初始状态（不含图鉴全展开）after 430 个实例中 190 个 <44（before 424 / 216） |
| **P2** | 木牌互撞：768/820「宗门广场·测灵根」×「宗门百宝阁」重叠，1100 仍余 2.4×10 | 768 `14.9×10`、820 `8.6×10`、1100 `2.4×10`；before 分别 `57.5×10`、`51.2×10`、`17×10`（已改善但未归零） |

**I-01 的改善（实测 before → after）**

- 375/390/414：木牌×底栏 4 处重叠（符山/阵眼各 44px 高被盖，中心被 `.dock-act` 夺走）→ **0**；舆图中央 12 块木牌全部可点。
- 390 舆图自身 <44 触控：12 → 1（HUD 6 键 40→44、底栏「去」40→44、「入门」40→44、木牌有效高 30.5→45+）；仅新增 `dock-dots` 40px 交互区。
- 渡劫台 `y:13%→18%`：HUD 内容块碰撞 before/after 均 0；HUD 容器外框几何相交 1440 由 42.5px→10.3px（`#hud` `pointer-events:none`，内容底边 101，不挡点击）；768/820 由 26px→0；全档中心命中 self。
- 事件卡正文行高 1.7→1.85/1.9、对比度 9.46–9.52→12.31、选项最小高 47.2→50/52、卡宽 366.6→370、行宽封顶 36em。

---

## 1. 测量口径与复跑

- **构建**：仓库无 `node_modules`，用 esbuild 将 `src/main.js`（标题）、`src/scenes.js`（主游戏）及附属页打包为本地静态站点；before/after 来自同一 `git archive` 流程，未改仓库源码。
- **浏览器**：Chromium headless（`/opt/google/chrome/chrome`，Playwright Python 1.61.0），移动视口 `is_mobile/has_touch`、DPR=1。
- **44px 触控口径**：枚举每个界面状态下所有语义/ARIA/`tabindex`/`onclick` 及 `cursor:pointer` 的最外层可交互元素；对每个元素滚入可视区后，以 `document.elementFromPoint` 从中心向上下左右二分探测真实命中边界（含伪元素扩展、相邻遮挡、滚动容器裁剪），有效宽高 **均 ≥44px** 才通过；折叠 `<details>` 内条目单列，不混入“可见”。
- **视口矩阵**：宽度 `375/390/414/768/820/1100/1440`，高度 `w<750→844`、`w≥750→900`；每档量标题/舆图/事件卡。
- **可读性**：真实事件 `lg_med_open`；隐藏文字后截图采样元素区域背景像素中位数，按 WCAG sRGB 相对亮度计算合成前景/背景对比度（计入颜色 alpha 与 `opacity`）。
- **一键复跑**：`bash deliver/A-18R/scripts/run_all.sh /workspace/repo /tmp/a18r /tmp/a18r-deps/node_modules`（依赖 esbuild@0.28.2、three@0.170.0，装在临时目录）。

---

## 2. 44px 触控（390×844）

### 2.1 总览

| 口径 | after | before | 变化 |
|---|---|---|---|
| 界面状态数 | 47 | 47 | — |
| 全部状态可见交互元素实例（含图鉴全展开重复计） | 776 | 771 | +5 |
| 全部状态 <44px 实例 | 199 | 225 | -26 |
| **46 个初始状态（不含图鉴全展开）** | **430 实例 / 190 <44** | **424 实例 / 216 <44** | **+6 / -26** |

> 说明：46 个初始状态 = 标题 8（默认/各面板/合规/确认框）+ 主游戏 34（舆图/更多/人物栏/事件 3 种/28 个面板）+ 附属页 4（panorama / shijing / yujian / petal2d）。同一按钮在不同面板重复出现按状态计次；`panel-codex-all-open` 为 331 条图鉴条目专题，单列于 §2.3，不混入总览。

### 2.2 逐状态清点（after vs before）

| 状态 | 说明 | after 可见 | after <44 | before <44 | Δ<44 |
|---|---|---:|---:|---:|---:|
| `title` | 标题默认（含云游提示条与健康忠告横幅） | 18 | 7 | 7 | +0 |
| `title-panel-ledger` | 标题面板：menu-ledger | 2 | 0 | 0 | +0 |
| `title-panel-saves` | 标题面板：menu-saves | 9 | 0 | 0 | +0 |
| `title-panel-settings` | 标题面板：menu-settings | 40 | 5 | 5 | +0 |
| `title-panel-about` | 标题面板：menu-about | 7 | 5 | 5 | +0 |
| `title-panel-credits` | 标题面板：menu-credits | 4 | 3 | 3 | +0 |
| `title-legal-panel` | 合规与授权面板（用户协议） | 6 | 5 | 5 | +0 |
| `title-confirm` | 另起一世确认框（DOM 显示后量测） | 2 | 0 | 0 | +0 |
| `map` | 舆图默认（HUD/人物卡/木牌/底栏/人物把手） | 28 | 1 | 12 | -11 |
| `map-hud-more` | 舆图 · 更多抽屉展开 | 33 | 11 | 21 | -10 |
| `map-people-open` | 舆图 · 人物栏展开 | 28 | 4 | 14 | -10 |
| `event-long` | 事件卡 · lg_med_open（长正文+代价） | 2 | 0 | 0 | +0 |
| `event-standard` | 事件卡 · 默认三选一 | 3 | 0 | 0 | +0 |
| `event-result` | 事件卡 · 选后结果页 | 2 | 0 | 0 | +0 |
| `panel-bio-self` | 面板：人物（bio） | 13 | 6 | 6 | +0 |
| `panel-bio-bag` | 面板：储物袋（bio） | 7 | 7 | 7 | +0 |
| `panel-mind` | 面板：心事（mind） | 2 | 2 | 2 | +0 |
| `panel-ledger` | 面板：因果（ledger） | 1 | 1 | 1 | +0 |
| `panel-guide` | 面板：入门（guide） | 15 | 15 | 15 | +0 |
| `panel-codex` | 面板：图鉴（codex） | 34 | 4 | 4 | +0 |
| `panel-codex-all-open` | 图鉴：全部分类展开后（331 条 cx-item 全部可测） | 346 | 9 | 9 | +0 |
| `panel-achievements` | 面板：成就（achievements） | 2 | 2 | 2 | +0 |
| `panel-archive` | 面板：命簿（archive） | 15 | 13 | 13 | +0 |
| `panel-breakthrough` | 面板：破境（breakthrough） | 1 | 1 | 1 | +0 |
| `panel-world` | 面板：天时（world） | 5 | 5 | 5 | +0 |
| `panel-folk` | 面板：世人（folk） | 18 | 18 | 18 | +0 |
| `panel-sect` | 面板：宗门（sect） | 5 | 5 | 5 | +0 |
| `panel-mount` | 面板：坐骑（mount） | 4 | 4 | 4 | +0 |
| `panel-alchemy` | 面板：炼丹房（alchemy） | 13 | 4 | 1 | +3 |
| `panel-fu` | 面板：制符台（fu） | 11 | 3 | 1 | +2 |
| `panel-zhen` | 面板：阵眼（zhen） | 3 | 3 | 3 | +0 |
| `panel-dsl` | 面板：宗门大比（dsl） | 1 | 1 | 1 | +0 |
| `panel-library` | 面板：藏经阁（library） | 6 | 2 | 2 | +0 |
| `panel-gate` | 面板：测灵根（gate） | 2 | 2 | 2 | +0 |
| `panel-shop` | 面板：百宝阁（shop） | 23 | 23 | 23 | +0 |
| `panel-jiazi` | 面板：甲子潮汐（jiazi） | 2 | 2 | 2 | +0 |
| `panel-tribulation` | 面板：渡劫（tribulation） | 2 | 0 | 0 | +0 |
| `panel-realm` | 面板：秘境（realm） | 6 | 2 | 2 | +0 |
| `panel-seclude` | 面板：闭关（seclude） | 9 | 9 | 9 | +0 |
| `panel-craft` | 面板：制符/炼丹（craft） | 2 | 1 | 1 | +0 |
| `panel-fate` | 面板：命格（fate） | 7 | 1 | 1 | +0 |
| `panel-saves` | 面板：存档（saves） | 9 | 7 | 7 | +0 |
| `panel-diag` | 面板：诊断（diag） | 3 | 3 | 3 | +0 |
| `aux-panorama` | 附属页：/panorama.html | 1 | 0 | 0 | +0 |
| `aux-shijing` | 附属页：/shijing.html | 10 | 0 | 0 | +0 |
| `aux-yujian` | 附属页：/yujian.html | 11 | 0 | 0 | +0 |
| `aux-petal2d` | 附属页：/petal2d.html | 3 | 3 | 3 | +0 |

### 2.3 图鉴 331 条近似值 → `elementFromPoint` 实测

| 口径 | 元素数 | 有效命中 ≥44 | 有效命中 <44（含被遮挡） | 其中折叠未命中 | 说明 |
|---|---:|---:|---:|---:|---|
| 只看 rect（默认打开图鉴） | 331 | 0 | **331** | 0 | 全部 `.cx-item` 高 34px（锁定项 37.6×34；已解锁命格 46–70×34），近似口径会把 331 条全算失败 |
| `elementFromPoint` 默认打开（未展开分类） | 331 | 13 | 1 | 317 | 317 条在折叠 `<details>` 内不可命中（rect 非零但 center hit 非自身）；可见 14 条中 13 条靠 `.cx-item::after { inset:-6px -5px }` 热区扩到 54–79×44.3–45.3 通过；`承业` 宽 37.6 失败 |
| `elementFromPoint` 全部分类展开 | 331 | 320 | 11 | 0 | 320 条通过；1 条 `承业` 宽 37.6 失败；10 条右列（x=312.2）被不可见 `#dock-next-go`(324.2,617.1,44×44) 遮挡：5 条中心命中被夺、5 条有效高度 24.7–41.7 |

- **结论**：codex 331 条不是“331 个真实 <44 失败”；`::after` 外扩后大多数有效命中 ≥44。真实问题收敛为：① `承业` 被相邻条目伪元素挤占，有效宽 37.7；② 面板上隐形「去」按钮遮挡右列 10 条的命中区。

### 2.4 after <44px 清单（按状态/控件/尺寸归并；逐条见 JSON `smallAll`）

| 状态 | 控件 | 示例文本 | rect（宽×高） | elementFromPoint 有效（宽×高） | 数量 |
|---|---|---|---|---|---:|
| `title` | `button#title-legal-age` | 适龄提示 12+ | 59.0×40.0 | 60.3×41.3 | 1 |
| `title` | `button` | 健康游戏忠告 | 59.3×40.0 | 60.7×41.3 | 1 |
| `title` | `button` | 用户协议 | 39.5×40.0 | 41.0×41.3 | 1 |
| `title` | `button` | 隐私政策 | 39.5×40.0 | 40.8×41.3 | 1 |
| `title` | `button` | 第三方授权 | 49.4×40.0 | 51.0×41.3 | 1 |
| `title` | `button.hn-more` | 查看 | 36.6×40.0 | 38.1×41.3 | 1 |
| `title` | `button.hn-close` | × | 36.0×36.0 | 37.4×37.4 | 1 |
| `title-panel-settings` | `button.btn.ghost` | 适龄 12+ | 70.3×40.0 | 71.4×41.1 | 1 |
| `title-panel-settings` | `button.btn.ghost` | 健康忠告 / 用户协议 | 69.7×40.0 | 71.0×41.1 | 2 |
| `title-panel-settings` | `button.btn.ghost` | 隐私政策 | 69.7×40.0 | 70.5×41.1 | 1 |
| `title-panel-settings` | `button.btn.ghost` | 第三方授权 | 82.1×40.0 | 83.3×41.1 | 1 |
| `title-panel-about` | `button.btn.ghost` | 适龄 12+ | 70.3×40.0 | 71.4×41.1 | 1 |
| `title-panel-about` | `button.btn.ghost` | 健康忠告 / 用户协议 | 69.7×40.0 | 71.0×41.1 | 2 |
| `title-panel-about` | `button.btn.ghost` | 隐私政策 | 69.7×40.0 | 70.5×41.1 | 1 |
| `title-panel-about` | `button.btn.ghost` | 第三方授权 | 82.1×40.0 | 83.3×41.1 | 1 |
| `title-panel-credits` | `button.btn.ghost` | 第三方素材与字体授权 | 144.2×40.0 | 145.5×41.0 | 1 |
| `title-panel-credits` | `button.btn.ghost` | 用户协议 | 69.7×40.0 | 71.0×41.0 | 1 |
| `title-panel-credits` | `button.btn.ghost` | 隐私政策 | 69.7×40.0 | 70.9×41.0 | 1 |
| `title-legal-panel` | `button.legal-tab` | 适龄提示 | 75.8×40.0 | 77.1×41.3 | 1 |
| `title-legal-panel` | `button.legal-tab` | 健康忠告 | 75.8×40.0 | 76.9×41.3 | 1 |
| `title-legal-panel` | `button.legal-tab.on` | 用户协议 | 75.8×40.0 | 76.4×41.3 | 1 |
| `title-legal-panel` | `button.legal-tab` | 隐私政策 | 75.8×40.0 | 77.0×41.3 | 1 |
| `title-legal-panel` | `button.legal-tab` | 第三方授权 | 89.2×40.0 | 90.4×41.3 | 1 |
| `map` | `span#dock-dots.dock-dots` | 0/4 | 90.8×40.0 | 92.1×41.3 | 1 |
| `map-hud-more` | `button.spot.plaque` | 宗门百宝阁 | 89.0×46.0 | 90.4×27.5 | 1 |
| `map-hud-more` | `button#btn-guide` | 入门 | 123.4×40.0 | 110.4×41.3 | 1 |
| `map-hud-more` | `button#btn-travel` | 出门 | 123.4×40.0 | 110.4×41.3 | 1 |
| `map-hud-more` | `button#btn-world` | 天时 | 123.4×40.0 | 124.3×41.3 | 1 |
| `map-hud-more` | `button#btn-folk` | 世人 | 123.4×40.0 | 124.3×41.3 | 1 |
| `map-hud-more` | `button#btn-mount` | 坐骑 | 123.4×40.0 | 124.3×41.3 | 1 |
| `map-hud-more` | `button#btn-shijing` | 后山秘境 · 寻物 | 123.4×40.0 | 124.3×41.3 | 1 |
| `map-hud-more` | `button#btn-codex` | 图鉴 | 123.4×40.0 | 124.3×41.3 | 1 |
| `map-hud-more` | `button#btn-achievements` | 成就 | 123.4×40.0 | 124.3×41.3 | 1 |
| `map-hud-more` | `button#btn-archive` | 命簿 | 123.4×40.0 | 124.3×41.3 | 1 |
| `map-hud-more` | `span#dock-dots.dock-dots` | 0/4 | 90.8×40.0 | 92.1×41.3 | 1 |
| `map-people-open` | `span#dock-dots.dock-dots` | 0/4 | 90.8×40.0 | 92.1×41.3 | 1 |
| `map-people-open` | `div.pr-ev.soon` | 甲子潮汐 还有 5 年 | 144.0×21.0 | 145.4×21.4 | 1 |
| `map-people-open` | `div.pr-ev` | 第一章 · 山门 大比 / 手艺 | 144.0×35.0 | 145.4×35.4 | 1 |
| `map-people-open` | `div.pr-ev` | 破境 · 练气 道行 0/80 | 144.0×21.0 | 145.4×21.4 | 1 |
| `panel-bio-self` | `button.tab.on` | 人物 | 76.1×40.0 | 77.3×41.1 | 1 |
| `panel-bio-self` | `button.tab` | 储物袋 / 本事 | 76.1×40.0 | 77.4×41.1 | 2 |
| `panel-bio-self` | `button.btn.ghost.codex-tab` | 图鉴 | 76.1×40.0 | 77.3×41.1 | 1 |
| `panel-bio-self` | `button.btn.ghost.bp-fate-btn` | 去定命格 | 81.0×26.0 | 82.2×27.3 | 1 |
| `panel-bio-self` | `button.btn.ghost` | 收起（Esc） | 145.0×42.0 | 146.1×43.1 | 1 |
| `panel-bio-bag` | `button.tab` | 人物 | 76.1×40.0 | 77.3×41.1 | 1 |
| `panel-bio-bag` | `button.tab.on` | 储物袋 | 76.1×40.0 | 77.4×41.1 | 1 |
| `panel-bio-bag` | `button.tab` | 本事 | 76.1×40.0 | 77.4×41.1 | 1 |
| `panel-bio-bag` | `button.btn.ghost.codex-tab` | 图鉴 | 76.1×40.0 | 77.3×41.1 | 1 |
| `panel-bio-bag` | `button#craft-charm.btn.ghost` | 去制符台 | 99.0×40.0 | 100.2×41.3 | 1 |
| `panel-bio-bag` | `button#craft-formation.btn.ghost` | 布阵 | 66.5×40.0 | 37.5×41.1 | 1 |
| `panel-bio-bag` | `button.btn.ghost` | 收起（Esc） | 145.0×42.0 | 146.1×43.1 | 1 |
| `panel-mind` | `button.btn.ghost` | 放下 | 66.5×40.0 | 67.3×41.1 | 1 |
| `panel-mind` | `button#mind-close2.btn.ghost` | 收起（Esc） | 145.0×42.0 | 146.1×43.3 | 1 |
| `panel-ledger` | `button.btn.ghost` | 收起（Esc） | 145.0×42.0 | 146.1×43.0 | 1 |
| `panel-guide` | `button.btn.gold` | 带我去 / 带我去 / 带我去 | 80.7×40.0 | 81.9×41.3 | 3 |
| `panel-guide` | `button.btn.gold` | 带我去 / 带我去 / 带我去 | 80.7×40.0 | 81.9×40.9 | 4 |
| `panel-guide` | `button.btn.gold` | 带我去 | 80.7×40.0 | 52.0×41.3 | 1 |
| `panel-guide` | `button.btn.gold` | 现在就选 | 97.0×40.0 | 98.2×41.3 | 1 |
| `panel-guide` | `button.btn.ghost` | 跳过引导 | 115.0×42.0 | 116.2×43.3 | 1 |
| `panel-guide` | `button.btn.ghost` | 去看斗法 | 99.0×40.0 | 100.2×40.9 | 1 |
| `panel-guide` | `button.btn.ghost` | 去炼丹房 | 99.0×40.0 | 100.2×41.1 | 1 |
| `panel-guide` | `button.btn.ghost` | 去翻命簿 | 99.0×40.0 | 100.2×41.2 | 1 |
| `panel-guide` | `button.btn.ghost` | 去看存档 | 99.0×40.0 | 70.4×41.2 | 1 |
| `panel-guide` | `button.btn.ghost` | 收起来（Esc） | 161.3×42.0 | 162.3×43.0 | 1 |
| `panel-codex` | `button.btn.ghost` | CG 与实机掠影 | 162.8×42.0 | 163.9×43.2 | 1 |
| `panel-codex` | `button.btn.ghost` | 收起（Esc） | 145.0×42.0 | 146.1×43.2 | 1 |
| `panel-codex` | `button.cx-item` | 承业 | 46.0×34.0 | 37.7×45.4 | 1 |
| `panel-codex` | `button.btn.ghost` | 打开命格页 | 131.2×42.0 | 132.4×43.2 | 1 |
| `panel-codex-all-open` | `button.cx-item` | ??? | 37.6×34.0 | 46.9×24.7 | 1 |
| `panel-codex-all-open` | `button.cx-item` | ??? | 37.6×34.0 | 46.9×36.1 | 1 |
| `panel-codex-all-open` | `button.cx-item` | ??? | 37.6×34.0 | 46.9×32.7 | 1 |
| `panel-codex-all-open` | `button.cx-item` | ??? | 37.6×34.0 | 46.9×41.7 | 1 |
| `panel-codex-all-open` | `button.cx-item` | ??? | 37.6×34.0 | 46.9×37.1 | 1 |
| `panel-codex-all-open` | `button.btn.ghost` | CG 与实机掠影 | 162.8×42.0 | 163.9×43.2 | 1 |
| `panel-codex-all-open` | `button.btn.ghost` | 收起（Esc） | 145.0×42.0 | 146.1×43.2 | 1 |
| `panel-codex-all-open` | `button.cx-item` | 承业 | 46.0×34.0 | 37.7×45.4 | 1 |
| `panel-codex-all-open` | `button.btn.ghost` | 打开命格页 | 131.2×42.0 | 132.4×43.2 | 1 |
| `panel-achievements` | `button.btn.ghost` | 翻百册 · 看收集进度 | 199.1×42.0 | 200.2×42.9 | 1 |
| `panel-achievements` | `button.btn.ghost` | 收起（Esc） | 145.0×42.0 | 146.1×42.9 | 1 |
| `panel-archive` | `button.tab.on` | 命簿 | 156.2×40.0 | 157.3×41.1 | 1 |
| `panel-archive` | `button.tab` | 设置 | 156.2×40.0 | 157.4×41.1 | 1 |
| `panel-archive` | `button.btn.ghost` | 展开因果 | 99.0×40.0 | 100.3×41.0 | 1 |
| `panel-archive` | `button.btn.ghost` | 展开心事 | 99.0×40.0 | 100.3×41.2 | 1 |
| `panel-archive` | `button.btn.ghost` | 存入 / 存入 / 存入 | 66.5×40.0 | 67.3×41.2 | 3 |
| `panel-archive` | `button#ar-download.btn.ghost` | 下载 .json | 129.4×42.0 | 130.4×42.8 | 1 |
| `panel-archive` | `button#ar-copy.btn.ghost` | 复制到剪贴板 | 147.5×42.0 | 148.7×42.8 | 1 |
| `panel-archive` | `button#ar-import.btn.ghost` | 导入这段 JSON | 167.4×42.0 | 168.4×43.3 | 1 |
| `panel-archive` | `button#ar-link.btn.ghost` | 生成并复制存档链接 | 196.2×42.0 | 197.3×42.9 | 1 |
| `panel-archive` | `button#ar-wipe.btn.ghost` | 重入轮回（清空存档） | 212.4×42.0 | 213.4×42.4 | 1 |
| `panel-archive` | `button.btn.ghost` | 收起（Esc） | 145.0×42.0 | 146.1×43.0 | 1 |
| `panel-breakthrough` | `button.btn.ghost` | 收起（Esc） | 145.0×42.0 | 146.1×43.0 | 1 |
| `panel-world` | `button#w-know.btn.ghost` | 去藏经阁查确期（一年） | 228.6×42.0 | 229.3×43.1 | 1 |
| `panel-world` | `button#w-folk.btn.ghost` | 看这一世的人 | 147.5×42.0 | 148.3×43.1 | 1 |
| `panel-world` | `button.btn.ghost` | 花一年打听 | 115.2×40.0 | 116.3×41.3 | 1 |
| `panel-world` | `button.btn.ghost` | 花一年打听 | 115.2×40.0 | 86.5×41.1 | 1 |
| `panel-world` | `button.btn.ghost` | 收起（Esc） | 145.0×42.0 | 146.1×43.1 | 1 |
| `panel-folk` | `button.btn.ghost` | 男 / 女 | 66.3×42.0 | 67.3×43.0 | 2 |
| `panel-folk` | `button.btn.ghost` | 陪一年 / 陪一年 | 82.7×40.0 | 84.1×40.3 | 2 |
| `panel-folk` | `button.btn.ghost` | 提结契 | 82.7×40.0 | 84.1×41.2 | 1 |
| `panel-folk` | `button.btn.ghost` | 提结契 / 提结契 | 82.7×40.0 | 84.1×40.9 | 2 |
| `panel-folk` | `button.btn.ghost` | 陪一年 | 82.7×40.0 | 84.1×40.4 | 1 |
| `panel-folk` | `button.btn.ghost` | 陪一年 | 82.7×40.0 | 79.9×40.4 | 1 |
| `panel-folk` | `button.btn.ghost` | 提结契 | 82.7×40.0 | 84.0×41.0 | 1 |
| `panel-folk` | `button.btn.ghost` | 陪一年 / 陪一年 | 82.7×40.0 | 84.2×40.3 | 2 |
| `panel-folk` | `button.btn.ghost` | 提结契 | 82.7×40.0 | 84.2×40.9 | 1 |
| `panel-folk` | `button.btn.ghost` | 提结契 | 82.7×40.0 | 84.2×41.3 | 1 |
| `panel-folk` | `button.btn.ghost` | 陪一年 | 82.7×40.0 | 83.9×40.3 | 1 |
| `panel-folk` | `button.btn.ghost` | 提结契 | 82.7×40.0 | 78.1×41.1 | 1 |
| `panel-folk` | `button#f-mount.btn.ghost` | 看坐骑 | 98.7×42.0 | 99.4×43.1 | 1 |
| `panel-folk` | `button.btn.ghost` | 收起（Esc） | 145.0×42.0 | 146.0×43.1 | 1 |
| `panel-sect` | `button.btn` | 出门走一趟 | 129.2×40.0 | 130.4×41.0 | 1 |
| `panel-sect` | `button.btn.ghost` | 道行 80 | 92.7×40.0 | 93.4×41.1 | 1 |
| `panel-sect` | `button.btn` | 1 年 · 5 灵石 | 132.2×40.0 | 133.4×41.2 | 1 |
| `panel-sect` | `button.btn` | 2 年 · 10 灵石 | 142.2×40.0 | 121.1×41.2 | 1 |
| `panel-sect` | `button.btn.ghost` | 算了（Esc） | 145.0×42.0 | 146.1×43.3 | 1 |
| `panel-mount` | `button.btn.ghost` | 收服 / 收服 / 收服 | 66.5×40.0 | 67.3×40.9 | 3 |
| `panel-mount` | `button.btn.ghost` | 收起（Esc） | 145.0×42.0 | 146.1×43.0 | 1 |
| `panel-alchemy` | `button.btn.ghost` | 缺料 | 55.8×44.0 | 39.3×44.9 | 1 |
| `panel-alchemy` | `button.btn.ghost` | 缺料 | 55.8×44.0 | 39.3×45.3 | 1 |
| `panel-alchemy` | `button.btn.ghost` | 缺料 | 55.8×44.0 | 39.3×45.0 | 1 |
| `panel-alchemy` | `button.btn.ghost` | 收起（Esc） | 145.0×42.0 | 146.1×43.2 | 1 |
| `panel-fu` | `button.btn.ghost` | 缺料 | 55.8×44.0 | 39.3×45.1 | 1 |
| `panel-fu` | `button.btn.ghost` | 缺料 | 55.8×44.0 | 39.3×44.8 | 1 |
| `panel-fu` | `button.btn.ghost` | 收起（Esc） | 145.0×42.0 | 146.1×43.3 | 1 |
| `panel-zhen` | `button#zhen-gather.btn.ghost` | 出窟 · 寻骨去 | 150.4×42.0 | 151.4×42.3 | 1 |
| `panel-zhen` | `button#zhen-mat.btn` | 窟里 · 取阵料 | 148.4×40.0 | 149.3×40.3 | 1 |
| `panel-zhen` | `button.btn.ghost` | 收起（Esc） | 145.0×42.0 | 145.9×43.2 | 1 |
| `panel-dsl` | `button.btn.ghost` | 下台（Esc） | 145.0×42.0 | 146.1×43.2 | 1 |
| `panel-library` | `button#lib-mat.btn.ghost` | 在旧册堆里翻找（一年） | 228.6×42.0 | 229.4×42.4 | 1 |
| `panel-library` | `button.btn.ghost` | 收起（Esc） | 145.0×42.0 | 145.9×43.0 | 1 |
| `panel-gate` | `button#roll.btn.gold` | 按手于石上 | 129.2×40.0 | 129.3×41.3 | 1 |
| `panel-gate` | `button.btn.ghost` | 收起（Esc） | 145.0×42.0 | 146.2×43.3 | 1 |
| `panel-shop` | `button.btn.ghost` | 钱不够 / 钱不够 / 钱不够 | 82.7×40.0 | 83.9×40.9 | 12 |
| `panel-shop` | `button.btn.ghost` | 钱不够 / 钱不够 / 钱不够 | 82.7×40.0 | 83.9×41.3 | 7 |
| `panel-shop` | `button.btn.ghost` | 钱不够 / 钱不够 | 82.7×40.0 | 54.1×40.9 | 2 |
| `panel-shop` | `button.btn` | 卖一件 | 80.7×40.0 | 52.0×40.9 | 1 |
| `panel-shop` | `button.btn.ghost` | 收起（Esc） | 145.0×42.0 | 146.1×42.9 | 1 |
| `panel-jiazi` | `button#jz-normal.btn.ghost` | 改走宗门常设试炼 | 179.9×42.0 | 181.1×42.3 | 1 |
| `panel-jiazi` | `button.btn.ghost` | 收起（Esc） | 145.0×42.0 | 146.1×43.0 | 1 |
| `panel-realm` | `button#realm-go.btn.gold` | 入秘境 · 推门（五年） | 213.3×40.0 | 214.5×40.9 | 1 |
| `panel-realm` | `button.btn.ghost` | 退出 | 82.5×42.0 | 83.9×42.9 | 1 |
| `panel-seclude` | `button.btn.ghost` | 闭三年 / 闭十年 | 98.7×42.0 | 99.4×42.4 | 2 |
| `panel-seclude` | `button.btn.ghost` | 闭五年 | 98.7×42.0 | 99.3×42.4 | 1 |
| `panel-seclude` | `button.btn.ghost` | 闭十五年 | 115.0×42.0 | 116.0×43.2 | 1 |
| `panel-seclude` | `button.btn.ghost` | 闭二十年 | 115.0×42.0 | 116.2×42.4 | 1 |
| `panel-seclude` | `button.btn.ghost` | 闭到寿元尽 · 坐化 | 182.8×42.0 | 184.1×43.2 | 1 |
| `panel-seclude` | `input#sec-custom` |  | 92.0×33.0 | 93.1×34.1 | 1 |
| `panel-seclude` | `button#sec-go.btn.ghost` | 按这个年数闭 | 147.5×42.0 | 148.4×43.1 | 1 |
| `panel-seclude` | `button.btn.ghost` | 算了（Esc） | 145.0×42.0 | 146.1×43.1 | 1 |
| `panel-craft` | `button.btn.ghost` | 收起（Esc） | 145.0×42.0 | 146.1×42.9 | 1 |
| `panel-fate` | `button.btn.ghost` | 收起（Esc） | 145.0×42.0 | 146.1×42.8 | 1 |
| `panel-saves` | `button.btn.ghost` | 存入 / 存入 / 存入 | 58.5×40.0 | 59.4×41.1 | 3 |
| `panel-saves` | `button.btn.ghost` | 下载 .json | 105.4×40.0 | 106.4×41.1 | 1 |
| `panel-saves` | `button.btn.ghost` | 复制 JSON | 110.9×40.0 | 112.1×41.1 | 1 |
| `panel-saves` | `button.btn.gold` | 导入这段 JSON | 141.4×40.0 | 142.5×40.9 | 1 |
| `panel-saves` | `button.btn.ghost` | 收起（Esc） | 145.0×42.0 | 146.1×42.9 | 1 |
| `panel-diag` | `button.btn.gold` | 导出日志（.txt） | 173.1×42.0 | 174.3×43.2 | 1 |
| `panel-diag` | `button.btn.ghost` | 清空缓冲 | 115.0×42.0 | 116.2×43.2 | 1 |
| `panel-diag` | `button.btn.ghost` | 收起（Esc） | 145.0×42.0 | 146.1×43.0 | 1 |
| `aux-petal2d` | `button#btn-start.btn.solid` | 御风一趟 九十息 | 49.8×14.0 | 51.1×15.3 | 1 |
| `aux-petal2d` | `button#btn-calm.btn.ghost` | 闲飞 · 不记账 | 47.7×14.0 | 49.1×15.3 | 1 |
| `aux-petal2d` | `button#btn-journal-start.quiet` | 见闻录 0/6 | 21.1×13.4 | 22.5×14.8 | 1 |

> 上表为 after 全 47 状态（含图鉴全展开）共 199 条 <44 实例、归并 162 组；若只算 46 个初始状态为 190 条。标题 `title` 7、`map` 1、`map-hud-more` 11、`map-people-open` 4、事件卡 3 状态 0，其余为面板与附属页（详表见上）。

### 2.5 面板打开时不可见「去」按钮遮挡（P1）

| 面板 | after 中心命中 | after 相交控件 | before 中心命中 | before 相交控件 |
|---|---|---:|---|---:|---|
| `panel-bio-self` | `#dock-next-go` | 0 | `#dock-next-go` | 0 |
| `panel-bio-bag` | `#dock-next-go` | 0 | `#dock-next-go` | 0 |
| `panel-mind` | `#dock-next-go` | 0 | `#dock-next-go` | 0 |
| `panel-ledger` | `#dock-next-go` | 0 | `#dock-next-go` | 0 |
| `panel-guide` | `#dock-next-go` | 1 | `#dock-next-go` | 1 |
| `panel-codex` | `#dock-next-go` | 0 | `#dock-next-go` | 0 |
| `panel-achievements` | `#dock-next-go` | 0 | `#dock-next-go` | 0 |
| `panel-archive` | `#dock-next-go` | 0 | `#dock-next-go` | 0 |
| `panel-world` | `#dock-next-go` | 0 | `#dock-next-go` | 0 |
| `panel-folk` | `#dock-next-go` | 0 | `#dock-next-go` | 0 |
| `panel-sect` | `#dock-next-go` | 0 | `#dock-next-go` | 0 |
| `panel-mount` | `#dock-next-go` | 0 | `#dock-next-go` | 0 |
| `panel-alchemy` | `#dock-next-go` | 1 | `#dock-next-go` | 1 |
| `panel-fu` | `#dock-next-go` | 1 | `#dock-next-go` | 0 |
| `panel-zhen` | `#dock-next-go` | 0 | `#dock-next-go` | 0 |
| `panel-library` | `#dock-next-go` | 1 | `#dock-next-go` | 1 |
| `panel-shop` | `#dock-next-go` | 1 | `#dock-next-go` | 1 |
| `panel-saves` | `#dock-next-go` | 0 | `#dock-next-go` | 0 |

- after：`#map-dock` 计算样式 `opacity:0; pointer-events:none; z-index:10`，但子按钮 `#dock-next-go` 规则显式 `pointer-events:auto`（且 44×44 @ `l=324.2,t=617.1`），压过 `#panel-root`(z=9)，在 18/18 面板状态中心命中都是它。before 同源问题为 40×40 @ `l=328.2,t=589`，相交 4 个面板；after 因按钮 44×44 且底栏上移/加高，相交增至 5 个面板（guide / alchemy / fu / library / shop），并使 `缺料` 等按钮有效宽由 56.9 降至 39.3。

### 2.6 附属页（初始状态，390×844）

| 页面 | 可见交互 | <44 | 备注 |
|---|---:|---:|---|
| `aux-panorama` | 1 | 0 | 开场遮罩挡住其余 14 个可点元素，可见 1 键 44px |
| `aux-shijing` | 10 | 0 |  |
| `aux-yujian` | 11 | 0 |  |
| `aux-petal2d` | 3 | 3 | 1280×720 逻辑舞台缩放至 390，按钮 50×14 / 48×14 / 21×13（冻结实验页） |

---

## 3. 溢出与重叠（七档：375/390/414/768/820/1100/1440）

### 3.1 逐档总表（舆图默认状态；标题/事件卡同表备注）

| 宽度×高 | 文档横向溢出 (after/before) | 标题 | 舆图内容裁切 after | 木牌×木牌 | 木牌×块 | 块×块 | 木牌×HUD外框 | 内容重叠合计 after (before) |
|---|---|---|---:|---:|---:|---:|---:|---:|
| 375×844 | 0/0 | 溢出 0 | hud-line+10px | 0 | 0 | 0 | 0 | **0** (4) |
| 390×844 | 0/0 | 溢出 0 | hud-line+10px | 0 | 0 | 0 | 0 | **0** (4) |
| 414×844 | 0/0 | 溢出 0 | hud-line+10px | 0 | 0 | 0 | 0 | **0** (4) |
| 768×900 | 0/0 | 溢出 0 | hud-line+10px | 1 | 1 | 0 | 0 | **2** (4) |
| 820×900 | 0/0 | 溢出 0 | hud-line+10px | 1 | 1 | 0 | 0 | **2** (3) |
| 1100×900 | 0/0 | 溢出 0 | 0 | 1 | 0 | 0 | 1 | **1** (1) |
| 1440×900 | 0/0 | 溢出 0 | 0 | 0 | 0 | 0 | 1 | **0** (0) |

- **文档横向滚动**：7 档 × 标题/舆图/事件 × before/after = 42 次量测，`scrollWidth - innerWidth` 全部 **0**。
- **内容裁切（新增）**：after 在 375/390/414/768/820 的舆图（及事件卡底下同源地图）各 1 处 `#hud-line` 右溢 10px；标题与 1100/1440 为 0；before 全 0。事件卡状态因事件面板盖在舆图上，背景 `#hud-line` 读值相同（每档 1 处），不计入事件卡自身溢出。
- **块×块**：HUD 内容块（`#hud-line/#hud-btns/#hud-more`）× 人物卡 × 底栏 全档 0；HUD 内部子块互撞 0。
- 目标“重叠数 0”**未达成**：768/820 各 2 处（符山×人物卡、宗门广场×百宝阁），1100 1 处（宗门广场×百宝阁 2.4×10）；1440 内容重叠 0（仅 HUD 外框与渡劫台几何相交 10.3px，`#hud` pointer-events:none 且内容底边 101 < 渡劫台顶 139）。

### 3.2 重叠明细（before → after）

| 宽度 | before 重叠项 | after 重叠项 |
|---|---|---|
| 375 | 木牌×map-dock 洞府 · 你的地方 106.1×13.9 (center→self)；木牌×map-dock 宗门百宝阁 82.1×13.9 (center→self)；木牌×map-dock 符山 · 朱砂崖 93.9×44 (center→.dock-act)；木牌×map-dock 阵眼 · 旧阵窟 93.9×44 (center→.dock-act) | 无 |
| 390 | 木牌×map-dock 洞府 · 你的地方 106×13.9 (center→self)；木牌×map-dock 宗门百宝阁 82.2×13.9 (center→self)；木牌×map-dock 符山 · 朱砂崖 93.8×44 (center→.dock-act)；木牌×map-dock 阵眼 · 旧阵窟 93.8×44 (center→.dock-act) | 无 |
| 414 | 木牌×map-dock 洞府 · 你的地方 106×13.9 (center→self)；木牌×map-dock 宗门百宝阁 82.2×13.9 (center→self)；木牌×map-dock 符山 · 朱砂崖 93.8×44 (center→.dock-act)；木牌×map-dock 阵眼 · 旧阵窟 93.8×44 (center→.dock-act) | 无 |
| 768 | 木牌×木牌 山门 · 出宗门（你在这里）×宗门广场 · 测灵根 112.2×5.2；木牌×木牌 山门 · 出宗门（你在这里）×外围迷雾森林 13.4×4.2；木牌×木牌 宗门广场 · 测灵根×宗门百宝阁 57.5×10；木牌×vitalcard 符山 · 朱砂崖 145×12 (center→self)；外框 渡劫台×hud 85.7×26 (pe=none) | 木牌×木牌 宗门广场 · 测灵根×宗门百宝阁 14.9×10；木牌×vitalcard 符山 · 朱砂崖 101.8×28 (center→#vitalcard) |
| 820 | 木牌×木牌 山门 · 出宗门（你在这里）×宗门广场 · 测灵根 105.2×5.2；木牌×木牌 宗门广场 · 测灵根×宗门百宝阁 51.2×10；木牌×vitalcard 符山 · 朱砂崖 145×12 (center→self)；外框 渡劫台×hud 85.6×26 (pe=none) | 木牌×木牌 宗门广场 · 测灵根×宗门百宝阁 8.6×10；木牌×vitalcard 符山 · 朱砂崖 101.8×28 (center→#vitalcard) |
| 1100 | 木牌×木牌 宗门广场 · 测灵根×宗门百宝阁 17×10；外框 渡劫台×hud 85.6×42.5 (pe=none) | 木牌×木牌 宗门广场 · 测灵根×宗门百宝阁 2.4×10；外框 渡劫台×hud 79.8×10.3 (pe=none) |
| 1440 | 外框 渡劫台×hud 85.6×42.5 (pe=none) | 外框 渡劫台×hud 79.8×10.3 (pe=none) |

---

## 4. 事件卡可读性回退（`lg_med_open`，390×844 / 1440×900）

### 4.1 正文（`.ev-body` / `.lx-card-body`）与卡片几何

| 视口 | 版本 | 正文字号 | 行高 px / 倍率 | 正文色 | 实测对比度 | 卡宽 | 正文行宽 | 选项最小高 |
|---|---|---:|---|---|---:|---:|---:|---:|
| 390x844 | after | 17px | 32.3px / 1.9 | `rgba(242, 232, 213, 0.88)` | **12.31:1** | 370 | 334 | 52px |
| 390x844 | before | 18px | 30.6px / 1.7 | `rgba(233, 220, 194, 0.82)` | **9.46:1** | 366.6 | 320.6 | 47.2px |
| 1440x900 | after | 18px | 33.3px / 1.85 | `rgba(242, 232, 213, 0.88)` | **12.31:1** | 560 | 492 | 50px |
| 1440x900 | before | 18px | 30.6px / 1.7 | `rgba(233, 220, 194, 0.82)` | **9.52:1** | 560 | 494 | 49.2px |

- **结论（正文）**：正文最小字号 **17px**（390）/ **18px**（1440），均 ≥13px；行高 1.9 / 1.85（before 1.7）；对比度 **12.31:1**（before 9.46–9.52），≥4.5:1。**正文无回退，三项均达标。** 390 正文字号 18→17 是唯一缩小但仍在阈值上。

### 4.2 卡内全部文字（含元信息/选项/提示）

| 视口 | 版本 | 最小字号 | <13px 文字数 | <13 字号档 | 对比度 <4.5:1 项数 |
|---|---|---:|---:|---|---:|
| 390x844 | after | 10px | 4 | 10, 11px | 4 |
| 390x844 | before | 10px | 3 | 10, 10.5px | 1 |
| 1440x900 | after | 10px | 6 | 10, 11, 11.5, 12px | 5 |
| 1440x900 | before | 10px | 6 | 10, 10.5px | 4 |

**逐角色对比（after vs before）**

| 角色 | 示例 | 390 after 字号/对比 | 390 before | 1440 after 字号/对比 | 1440 before | 判定 |
|---|---|---|---|---|---|---|
| body | 你被药气呛得咳了一声。陈执事 | 17px / 12.31 | 18px / 9.46 | 18px / 12.31 | 18px / 9.52 | PASS |
| title | 炉边那碗药 | 23px / 15.50 | 23px / 14.37 | 28px / 15.40 | 28px / 14.37 | PASS |
| opt_text | 端起来喝了（欠一碗药钱） | 16px / 13.47 | 16px / 13.88 | 16px / 13.46 | 16px / 13.88 | PASS |
| tail | 你没跟任何人提起这件事。因为 | 13px / 4.04 | 14px / 4.22 | 13px / 4.04 | 14px / 4.22 | **<4.5** |
| chip | 记一笔账 · 陈执事 亲疏  | 13px / 4.66 | 10px / 5.89 | 11.5px / 4.66 | 10.5px / 5.89 | 对比 PASS / 字号 <13 |
| age | 十六岁 | 13px / 4.02 | 13px / 4.93 | 13px / 4.02 | 13px / 4.93 | **<4.5** |
| keyhint | 数字键 1–2 直接选 ·  | — | — | 12px / 4.02 | 10.5px / 4.47 | **<4.5** |
| opt_num | 2 | 11px / 2.54 | — | 11px / 2.54 | 10px / 1.59 | **<4.5** |
| other | 丹房 | 10px / 5.75 | 10px / 5.75 | 10px / 5.75 | 10px / 5.75 | 对比 PASS / 字号 <13 |

- **对照度回退项**：`age` 4.93→4.02（由合格跌到 <4.5）；`keyhint` 4.47→4.02；`tail` 4.22→4.04（两版均不合格）；`opt_num` 1.59→2.54（仍远低于 4.5，因 `color alpha 0.45 × opacity 0.82`）。`chip` 5.89→4.66（仍在 4.5 上），`body` 9.46→12.31（改善）。
- **字号 <13px**：卡内仍存在场景标签 10px、`lx-kicker` 11px、选项序号 11px、desktop `ev-chip` 11.5px、`ev-keyhint` 12px（390 下 keyhint 隐藏、chip 13px）。

---

## 5. 舆图热点专项（含被挪动的渡劫台）

### 5.1 渡劫台：`y:13% → 18%` 前后

| 宽度 | before rect(y) | before 中心命中 | before HUD 内容重叠 | before HUD 外框相交 | after rect(y) | after 中心命中 | after HUD 内容重叠 | after HUD 外框相交 |
|---|---|---|---:|---:|---|---|---:|---:|
| 375 | 64.9,471.7–122.6,515.7 (57.8×44) | self | 0 | 0 | 62.5,432.8–125,478.8 (62.5×46) | self | 0 | 0 |
| 390 | 68.6,471.7–126.4,515.7 (57.8×44) | self | 0 | 0 | 66.2,432.8–128.8,478.8 (62.5×46) | self | 0 | 0 |
| 414 | 74.6,471.7–132.4,515.7 (57.8×44) | self | 0 | 0 | 72.2,432.8–134.8,478.8 (62.5×46) | self | 0 | 0 |
| 768 | 556.2,94–641.9,140 (85.7×46) | self | 0 | 85.7×26 | 567.8,139–630.3,185 (62.5×46) | self | 0 | 0 |
| 820 | 596.8,94–682.4,140 (85.7×46) | self | 0 | 85.6×26 | 608.3,139–670.9,185 (62.5×46) | self | 0 | 0 |
| 1100 | 815.2,94–900.8,140 (85.7×46) | self | 0 | 85.6×42.5 | 818.1,139–897.9,185 (79.8×46) | self | 0 | 79.8×10.3 |
| 1440 | 1080.4,94–1166,140 (85.7×46) | self | 0 | 85.6×42.5 | 1083.3,139–1163.1,185 (79.8×46) | self | 0 | 79.8×10.3 |

- 结论：渡劫台移动后 **与 HUD 内容块（`#hud-line/#hud-btns/#hud-more`）碰撞全档 0**，点击中心全档命中自身；HUD 外框（`#hud`，pointer-events:none，仅透明容器）几何相交从 1440 的 42.5px 降到 10.3px，768/820 从 26px 降到 0。该 10.3px 不遮挡内容也不接收点击。

### 5.2 其他木牌碰撞（after / before）

| 宽度 | 符山×人物卡 after | 符山中心命中 after | 符山×人物卡 before | 符山中心命中 before | 其他木牌重叠 after |
|---|---|---|---|---|---|
| 375 | 0 | self | 0 | .dock-act | 0 |
| 390 | 0 | self | 0 | .dock-act | 0 |
| 414 | 0 | self | 0 | .dock-act | 0 |
| 768 | 101.8×28 (2850.4px²) | #vitalcard | 145×12 (1740px²) | self | 宗门广场 · 测灵根×宗门百宝阁 14.9×10 |
| 820 | 101.8×28 (2850.4px²) | #vitalcard | 145×12 (1740px²) | self | 宗门广场 · 测灵根×宗门百宝阁 8.6×10 |
| 1100 | 0 | self | 0 | self | 宗门广场 · 测灵根×宗门百宝阁 2.4×10 |
| 1440 | 0 | self | 0 | self | 0 |

- **主要未过项**：768/820 符山木牌与人物卡重叠 28px，中心被 `#vitalcard` 拦截；I-01 前虽已有 12px 重叠但中心仍可点，I-01 木牌统一 44px 高后加重为中心不可点（P1）。1100/1440 符山不再与人物卡相交。

---

## 6. 截图

全部截图来自本地构建站点 Chromium 实拍（未修图）。`shots/after-*` 为 390×844 与 1440×900 各 8 张，另含 768/820 舆图证据与 before 关键 3 组对比。

| 画面 | 390×844 | 1440×900 |
|---|---|---|
| title | `shots/after-title-390x844.png` | `shots/after-title-1440x900.png` |
| map | `shots/after-map-390x844.png` | `shots/after-map-1440x900.png` |
| map-hud-more | `shots/after-map-hud-more-390x844.png` | `shots/after-map-hud-more-1440x900.png` |
| event-long | `shots/after-event-long-390x844.png` | `shots/after-event-long-1440x900.png` |
| event-result | `shots/after-event-result-390x844.png` | `shots/after-event-result-1440x900.png` |
| panel-bio | `shots/after-panel-bio-390x844.png` | `shots/after-panel-bio-1440x900.png` |
| panel-codex | `shots/after-panel-codex-390x844.png` | `shots/after-panel-codex-1440x900.png` |
| title-settings | `shots/after-title-settings-390x844.png` | `shots/after-title-settings-1440x900.png` |

补充证据：`shots/after-map-768x900.png`、`shots/after-map-820x900.png`（符山遮挡）；before 对比：`shots/before-title-390x844.png` / `before-title-1440x900.png`、`before-map-*`、`before-event-long-*`。

**390×844 关键截图**

![after-title-390](shots/after-title-390x844.png)
![after-map-390](shots/after-map-390x844.png)
![after-map-hud-more-390](shots/after-map-hud-more-390x844.png)
![after-event-long-390](shots/after-event-long-390x844.png)
![after-event-result-390](shots/after-event-result-390x844.png)
![after-panel-bio-390](shots/after-panel-bio-390x844.png)
![after-panel-codex-390](shots/after-panel-codex-390x844.png)
![after-title-settings-390](shots/after-title-settings-390x844.png)

**1440×900 关键截图**

![after-title-1440](shots/after-title-1440x900.png)
![after-map-1440](shots/after-map-1440x900.png)
![after-map-hud-more-1440](shots/after-map-hud-more-1440x900.png)
![after-event-long-1440](shots/after-event-long-1440x900.png)
![after-event-result-1440](shots/after-event-result-1440x900.png)
![after-panel-bio-1440](shots/after-panel-bio-1440x900.png)
![after-panel-codex-1440](shots/after-panel-codex-1440x900.png)
![after-title-settings-1440](shots/after-title-settings-1440x900.png)

**重叠证据**

![after-map-768](shots/after-map-768x900.png)
![after-map-820](shots/after-map-820x900.png)

---

## 7. 交付物、复跑与证据

- 报告：`deliver/A-18R/REPORT_A-18R.md`
- 脚本：`scripts/build_sites.mjs`、`scripts/audit_a18r.py`、`scripts/check_panel_overlay.py`、`scripts/make_report.py`、`scripts/run_all.sh`
- JSON：`results/touch-390-after.json`、`touch-390-before.json`、`matrix-after.json`、`matrix-before.json`、`readability-after.json`、`readability-before.json`、`hotspots-after.json`、`hotspots-before.json`、`panel-overlay-after.json`、`panel-overlay-before.json`、`summary.json`
- 截图：`shots/` 共 24 张（after 18 张 = 390/1440 各 8 + 768/820 各 1；before 6 张 = 390/1440 各 3）
- 复跑：`bash deliver/A-18R/scripts/run_all.sh /workspace/repo /tmp/a18r /tmp/a18r-deps/node_modules`；端口仅用 `8812/8813`，拒绝 `4042/3003`。
- 测量分支：`measure/A-18R`（`origin/lingxu/integration` @ `8f0f71f` merge `origin/deliver/I-01` @ `ec46ae8`）；交付分支：`deliver/A-18R`；**未修改任何源码文件**，仅新增 `deliver/A-18R/` 交付物。
- Token 仅经临时 `GIT_ASKPASS` + 环境变量传入，未写入 remote URL / 报告 / JSON / 日志，脚本用后删除。

---

## 8. 未做 / 限制

- 无真机（Android/iOS）与 Win10/11 Firefox/Edge 实测；本轮为 headless Chromium 390×844 及七档宽度。
- 附属 3D 页（panorama / shijing / yujian / petal2d）只做初始可见态触控清点，未遍历其内部面板/画册/全部按钮；`petal2d` 为冻结实验页（缩放舞台），其 13–15px 按钮按实测记录但不作为主线阻塞项。
- 面板状态以首次打开为准（部分面板内容随随机命格/初始存档变化，个别按钮数量 before/after 可有 ±1 差异）；I-01 未改面板样式，面板类 <44 多为存量。
- 对比度按截图背景像素中位数 + WCAG 合成计算；半透明多层/文字抗锯齿未逐像素计，数值精确到 0.01。
- 发现的 P0/P1/P2 均只记录，未修改源码。
