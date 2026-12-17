# REPORT_A-19F2 · 全站触控收口（codex / alchemy / fu / yujian / realm）

> 2026-12-17 · A 轨修复
> 基线：`deliver/A-19F` @ `9fd68b6`
> 交付分支：`deliver/A-19F2`
> 环境：Node v22.23.4 · Chrome 157.0.8103.38（headless）· 390×844 `mobile=true, has_touch=true` 触摸模拟 · 1440×900
> 构建：在仓库外 `/tmp/lxbuild`（after）与 `/tmp/lxbase`（基线 9fd68b6 worktree）用 esbuild 打包 `src/scenes.js` / `src/yujian/main.js` / `src/main.js` 并注入 `src/scenes-mobile-fix.css`（与 `scripts/build-viewer-test.mjs` 口径一致）；未在仓库内跑 `vite` / `build-*` / `release-check` / `publish.sh`。

## 0. 结论

- 同口径复跑扫描：本环境基线 **371 处**（= A-19F 的 370 + 1 处 `realm-petal`；本环境 `petal2d.html` 可读，A-19F 那次只计到 4 条 realm-link）。逐类数量与 A-19F 一致。
- 只改 2 个源码文件（`scenes.html`、`yujian.html`），全部为触控尺寸/命中区样式；未碰 `src/life.js`、事件数据、G-06 排期。
- 修后 raw-rect 扫描 **333 处**：其中 **331 = codex 条目**（视觉高度保持 34px，透明 `::after` 命中区实测 **45×44**，不是没修）；另 2 处为输入框（不在本卡边界）。在本卡 5 类页面里，**真按钮 <44 已清零**：alchemy 11→0、fu 9→0、realm 5→0、yujian 11→0，顺带同系旧法按钮 craft 1→0、fu-old 1→0。
- 390 真触摸复验（非 `element.click()`，`Input.dispatchTouchEvent`）：5 类页面共 **26 次触摸**，中心 + 四边内缩点全部命中自身，操作结果均生效，`pageErrors=[]`。
- 12 项门禁全绿；`validate-content` ERROR 0 / WARN 2；ledger 222、duel 115、alchemy 125、shijing 125、fates 87、codex 80、actions 75、first-hour 88/0/1、endings 41、save 15、check-chain OK。

## 1. 基线复跑（确认 370 → 本环境 371）

口径：`button, a, [role=button], input, select, textarea`；`display!=none && visibility!=hidden && opacity!=0` 且 rect > 0；宽<44 或高<44 记 1 处。面板态扫 `#panel-root`，页面态扫全文档。原始 `evidence/scan44-before.json` / `scan44-compare.json`。

| 页面/状态 | 基线小目标数 | 元素分类（基线实测尺寸） | 性质判定 |
|---|---:|---|---|
| `panel:codex` | **331** | `.cx-item` 317×38×34、6×46×34、4×70×34、4×58×34 | **全是真按钮**（点击在详情栏回看/看解锁提示）。视觉是标签，但每颗都会被手指点 |
| `panel:alchemy` | **11** | 2×`.alch-tab` 154×42；2×`.btn gold`（选这方·看火候）126×34；7×`.btn ghost`（缺料/禁用）56×34 | 真按钮；其中 7 枚是当前缺料的禁用态，仍按可见控件统一 44 |
| `panel:fu` | **9** | 2×`.alch-tab` 154×42；7×`.btn ghost`（缺料/禁用）56×34 | 真按钮（7 枚禁用缺料） |
| `panel:realm` | **5**（A-19F 记 4） | `.realm-link` 高 20：shijing 130、duel 168、mat 117、dungeon 117、petal 126 | **全是真按钮**（秘境快捷入口/附录） |
| `panel:craft` | **1** | `.g12-legacy-banner .btn`（去炼丹房）288×40 | 真按钮（旧法·师承炉入口） |
| `panel:fu-old` | **1** | `.g12-legacy-banner .btn`（去新制符台）273×40 | 真按钮（旧法·符山入口） |
| `yujian` | **11** | 5×`.tbtn` 27 高（51/40/51/51/63）；`#prompt` 174×40；5×`.sk` 71×36 | 全是真按钮/链接（顶栏、交互提示、技能栏） |
| `scenes-firstrun` | **1** | `input#fr-name` 190×40 | 输入框，不是按钮；不在本卡五类页面边界 |
| `panel:seclude` | **1** | `input#sec-custom` 92×33 | 输入框，不是按钮；不在本卡边界 |
| 其余状态（含 title / scenes-map / 其余 28 面板 / shijing / panorama / dungeon） | **0** | — | — |
| **合计** | **371**（A-19F 370） | — | **370 项中无装饰性容器**：扫描选择器只收可交互标签；331 codex 是条目按钮，不是装饰块 |

> 说明：A-19F 的 `370` 差异只在 `realm-petal` 1 项（A-19F 未计，本环境 `petal2d.html` 存在且标题匹配，计 5 条 realm-link）。复跑时 alchemy/fu/realm/其他面板的 y 坐标、条数与 A-19F 的 `scan44-after.json` 逐项一致。

## 2. 改动清单（仅 2 个源码文件）

### 2.1 `scenes.html`

- **codex 条目（331）保持紧凑视觉 + 透明命中区**
  - `scenes.html:1187` `.cx-grid` 竖向 gap `6px → 10px`（只为让每颗 44px 命中带不互相重叠；视觉标签高度仍是 34px）。
  - `scenes.html:1185-1192` `.cx-item` 增加 `position: relative` 与 `.cx-item::after { inset: -6px -5px; }`：按钮视觉盒 38×34 不变，实际可命中盒约 **45–46×44**。
  - `scenes.html:1157-1158` `.cx-sec summary` 加 `box-sizing: border-box; min-height: 44px; align-items: center; padding: 8px 2px;`——分类展开/收起（「翻页/折叠」）整行至少 44 高（41 → 44）。
- **realm 快捷链接（5）**
  - `scenes.html:327-334` `.realm-link` 改 `inline-flex; align-items: center; min-height: 44px`；虚线由 `::after` 画在文字下 2px 处（不随盒子拉长而漂移），`.realm-links` `gap: 2px 16px; margin-top: 6px;`。
- **alchemy / fu 的页签与按钮**
  - `scenes.html:2929` `.alch-tab` 40 → 44；`3107` 手机档 42 → 44。
  - `scenes.html:2977` `.alch-rec-foot .btn` 34 → 44（「选这方 · 看火候」/「缺料」）。
  - `scenes.html:2951` `.alch-gather` 36 → 44；`2993` `.alch-use` 34 → 44；`2997` `.alch-head-row .btn` 34 → 44（`3092` 手机档 32 → 44）；`3033/3090/3106` `.alch-craft-btn` 36/40 → 44；`3071` `.alch-res-acts .btn` 40 → 44；`3100` 手机档 gather 40 → 44。
  - `scenes.html:3125/3138/3143` 及手机档 `3157/3159/3161` `.g12-legacy-banner .btn` / `.g12-old-row .btn` / `.g12-skill-btns .btn` 34/36/40 → 44（旧法 alchemy/fu 入口按钮，同时收掉 craft / fu-old 各 1 处）。

### 2.2 `yujian.html`

- `yujian.html:74-76` `.tbtn` 加 `min-height:44px; min-width:44px; justify-content:center`（顶栏 5 键 27 → 44）。
- `yujian.html:101-103` `#prompt` 40 → 44。
- `yujian.html:159-160` `.sk` 36 → 44（手机 5 列每格 71×44；桌面 1440 按原内容 49 高）。
- `yujian.html:216-218` `.j-close`（见闻册「合上 · J」）31 → 44，并居中。
- `yujian.html:321` 390 断点 `#card { top: 156px; }`：顶栏增高后，见闻卡片不再盖住顶栏按钮下缘（实测卡片 y=156，5 个 tbtn 底 150，无重叠，`hitTop` 全 true）。

未碰 `src/life.js` / `src/scenes.js` / 事件数据 / 数值 / `src/scenes-mobile-fix.css` / G-06 排期。

## 3. 布局保持证据（codex 重点）

`evidence/codex-hit-before.json` / `codex-hit-after.json`（390×844，全部 17 个分类展开）：

| 指标 | 基线 9fd68b6 | 修后 | 说明 |
|---|---:|---:|---|
| 单条视觉尺寸 | 38×34 | **38×34** | 视觉未撑大 |
| 行距 rowPitch | 40 | 44 | 为让相邻 44 命中带不重叠只加 4px |
| 屏内可见行 / 条目（列表滚动区 639px） | 12 行 / 77 条 | **11 行 / 74 条** | 不是「一屏只能看 3 条」；只少约 4% |
| 全展开面板 scrollH | 4329 | 4486 | +3.6% |
| 分类 summary 高 | 41 | 44 | +3px |
| 文档横向溢出 | 0 | 0 | 无横向滚动 |
| 条目实际命中盒（14 个跨分类采样，`elementFromPoint`） | 38×34 | **最小 45×44，<44 数 0** | 透明命中区生效 |
| 视觉下缘外 3px 触摸 | 命中 `cx-grid`（未命中条目） | **命中条自身 + 详情栏更新** | 真触摸验证 |

其余页面 390 / 1440 布局指标（`evidence/layout-before.json` / `layout-after.json`）：

- alchemy 390：按钮/页签全部 44，无横向溢出，面板 scrollH 2360 → 2452（+3.9%，9 枚配方按钮各 +10px）。
- fu 390：全部 44，scrollH 1996 → 2068（+3.6%）。
- realm 390：`.realm-link` 20 → 44，scrollH 922 → 947（+2.7%），无横向溢出。
- yujian 390：顶栏 132 → 150（tbtn 27→44），技能栏 59 → 67（sk 36→44）；提示条与技能栏、底栏 **无重叠**；提示条底 696 / 技能栏顶 765；无横向溢出、无纵向滚动（844）。
- 1440 各页面同样 0 横向溢出、0 <44。

## 4. 390 触摸复验（每类 5+ 关键按钮，真实触摸事件）

原始：`evidence/touch-test-390.json`。每个按钮先取中心与四边内缩 3px 做 `elementFromPoint`，确认命中自身/子节点，再发 `Input.dispatchTouchEvent(touchStart/touchEnd)`，检查结果；`errors=[]`。

| 类别 | 关键按钮（5+） | 命中自身 | 触摸后结果 |
|---|---|---:|---|
| codex | 分类 summary（众生）44、条目 1（38×34 视觉）、条目 2 视觉下缘外 3px 透明区、分类 summary（方术）44、关闭 145×44 | 5/5（中心+四边） | 展开 true；详情栏「众生 · 还没收录」；透明区也更新详情；方术展开 true；面板关闭 |
| alchemy | 制符页签、丹道页签、选这方·看火候、← 换一张方子、关闭 | 5/5 | 页签切换正确；进入火候视图 `.alch-heat-grid`；返回方子列表；面板关闭 |
| fu | 丹道页签、制符页签、符方「缺料」（禁用）、采药（一年）、关闭 | 5/5 | 切到 alchemy/丹道与回制符；禁用钮命中自身且不误触；采药到账并 16→17 年；关闭 |
| realm | 门边捡石头、退出、入后山秘境、斗法守灵、剑狱附录、风回原附录 | 6/6 | 捡到寒髓 17→18 年；关闭；跳 `shijing.html?from=realm`；斗法打开；两个 iframe 打开 |
| yujian | 见闻册、合上·J、音效开关、技能 1 九剑、交互提示（收集见闻） | 5/5 | 见闻册开/合；音效开关文字 开→关；技能触发无报错；提示收集见闻 `1/6` 且卡片出现 |

另：强制显示见闻卡片后复测顶栏 5 键：卡片 y=156..210，按钮 y=106..150，无重叠，中心命中自身（`evidence/yujian-card-390.json`）。

## 5. 修后扫描剩余（333）与原因

原始：`evidence/scan44-after.json` / `scan44-compare.json`。

| 状态 | 剩余 | 原因 / 为何不强行改 |
|---|---:|---|
| `panel:codex` | 331 | **故意保留视觉 34px**：`::after` 透明命中区已把实际可点范围做到 45×44，14 个跨分类采样 0 处 <44；视觉按需求不撑大（屏幕可见条目 77 → 74）。raw-rect 扫描按按钮盒子量仍报 34 高，不是没修 |
| `scenes-firstrun` | 1 | `input#fr-name` 是取名输入框，不是按钮；且首局页不在本卡五类边界 |
| `panel:seclude` | 1 | `input#sec-custom` 是自定义输入框，不是按钮；闭关面板不在本卡边界 |
| **合计** | **333** | 5 类目标页面里的真按钮 <44 已为 **0** |

对比：基线 371 → 修后 333（净 -38 个 raw-rect 命中；alchemy -11、fu -9、realm -5、craft -1、fu-old -1、yujian -11；codex 331 由 raw-rect 转为有效命中 45×44）。

## 6. 门禁复跑（`evidence/gates/*.log`）

| 门禁 | 退出码 | 摘要 | 结论 |
|---|---:|---|---|
| `validate-content` | 0 | `汇总：ERROR 0 · WARN 2` / `全绿：内容校验通过` | PASS |
| `test-ledger` | 0 | `222 PASS / 0 FAIL` | PASS |
| `test-duel` | 0 | `115 PASS / 0 FAIL` | PASS |
| `test-alchemy` | 0 | `125 PASS / 0 FAIL` | PASS |
| `test-shijing` | 0 | `125 PASS / 0 FAIL` | PASS |
| `test-fates` | 0 | `87 PASS / 0 FAIL` / `命格验收通过。` | PASS |
| `test-codex` | 0 | `80 PASS / 0 FAIL` | PASS |
| `test-actions` | 0 | `75 PASS / 0 FAIL` / `年度行动验收通过。` | PASS |
| `test-first-hour` | 0 | `PASS 88 · FAIL 0 · WARN 1` | PASS |
| `test-endings` | 0 | `41 PASS / 0 FAIL` | PASS |
| `test-save` | 0 | `15 PASS / 0 FAIL` | PASS |
| `check-chain` | 0 | `OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）` | PASS |

## 7. 截图（`evidence/shots/`，20 张）

- 390×844 与 1440×900 × codex / alchemy / fu / realm / yujian × before / after：
  - `codex-{390x844,1440x900}-{before,after}.jpg`
  - `alchemy-{390x844,1440x900}-{before,after}.jpg`
  - `fu-{390x844,1440x900}-{before,after}.jpg`
  - `realm-{390x844,1440x900}-{before,after}.jpg`
  - `yujian-{390x844,1440x900}-{before,after}.jpg`

## 8. 交付物与边界

- 分支 `deliver/A-19F2`：`scenes.html`、`yujian.html` + `docs/handoff/REPORT_A-19F2.md` + `deliver/A-19F2/evidence/{scan44-before/after/compare,layout-before/after,codex-hit-before/after,touch-test-390,yujian-card-390}.json`、`evidence/gates/*.log`、`evidence/shots/*.jpg`。
- 共享目录 `/trae/shared/agv2_5dbbfa59293aa09707061bb1278d46233fc4af9b/A-19F2/`：`A-19F2.bundle`、`A-19F2.patch`、`REPORT_A-19F2.md`、`SHA256SUMS.txt`、扫描对比/证据/截图副本。
- 未做：未改 `src/life.js` / 事件数据 / 数值 / `src/scenes.js` / `src/scenes-mobile-fix.css`；未动 G-06 排期；未部署；token 未写入任何文件/报告/`.git/config`/日志；未在仓库内跑 `vite`/`build-*`/`release-check`/`publish.sh`。

**push 状态**：按约定只尝试一次 `git push` 到 `deliver/A-19F2`，返回 **403**（`Permission to Hangee-AI/xiuxian-assist.git denied to Hangee-AI`）。已停手、未重试；交付以共享目录 bundle 为准，token 未写入任何文件/报告/`.git/config`/日志。
