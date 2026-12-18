# REPORT W7-G4F · G4 触控 <44px 清单归零

> 2026-12-19 · W7-G4F（G4 触控整改）· 交付分支 `deliver/W7-G4F`
> 基线：`lingxu/integration @ b00c2f2ad20a457cfb8b04ab4b866f9c2c46b845`（基于 `deliver/W7-G4 @ 41d9da4d224b55621dc6848208a95cbd69998164`）
> 范围：只改触控命中区，不改视觉尺寸、字号、路由与存档 key；未 push `integration` / `main`、未 force。
> 证据：`docs/review/w7/G4F/` · 交付：`deliver/W7-G4F/` · 复跑脚本：`deliver/W7-G4F/verify_g4f.py`

---

## 0. 三行结论

1. **G4 清单 25 处：23 处已修（主流程 23/23 归零），2 处 walk 开发页按设计不扩并给出理由**；`audit_g4.py` 改前 `small={'title':7,'scenes-initial':2,'petal2d':3,'walk':2,'scenes-identity':1} / panels={'title-settings':12,'title-ledger':7,'title-legal':12}`（去重 25 处），改后 `small={'walk':2} / panels={}`（主流程 `mainPagesWithSmallTargets={}`、`panelSmallTargets={}`）。
2. **23 处均经 `verify_g4f.py` 实测**：`getBoundingClientRect` 宽高均 ≥44×44；每处 9 点 `elementFromPoint`（中心 + 四边内缩 2px + 四角内缩）全部命中目标自身或其后代；同组相邻控件重叠 0 处。2 处 walk 残留的原矩形已有 6×13px 重叠且 `#slow a` 被 `#fallback` 覆盖（见 §6）。
3. **门禁全绿**：`node --check` 774/0；`validate-content` **ERROR 0 · WARN 2**；`test-title-page` **31/0**；`test-first-hour` **88/0/1**；`check-chain` OK；`build:all` exit 0；`release:check` 全部通过。1440/390 改前后截图 28 张在 `docs/review/w7/G4F/{before,after}/screenshots/`。

---

## 1. 碰热点文件顶部标注（改前已加）

| 文件（热点） | 顶部标注 | 改动位置 | 是否改视觉尺寸 | 是否改路由/存档 key |
|---|---|---|---|---|
| `src/style.css` | L1 `W7-G4F 标注段` | L2322–2422：文末追加 `@media (max-width:640px)` 触控外扩规则（标题合规 5 键 / 健康忠告 查看与 × / 设置面板 5 按钮 / 合规面板 5 tab） | 否（透明 padding + 负 margin；有描边按钮用 `::before` 保持原 40 高外观） | 否 |
| `scenes.html` | L3 `W7-G4F 标注段` | L245–254（`.fr-name-box` 包住输入框，输入框命中区 44 高、视觉 40 高）、L4350–4354（`#hg-x` 44×44 负 margin -8）、L4363–4372（`#hg-ok` 44 高 + `::before` 原 36 高描边）、L4577（`span.fr-name-box`） | 否 | 否 |
| `petal2d.html` | L2 `W7-G4F 标注段` | L200–245（`#hud.lx-compact-hit` 窄屏缩放命中区：两个按钮 `::before` 保持原 46 逻辑高，见闻录 `.q-vis` 视觉层；`.q-vis{display:contents}` 保证桌面不变）、L414（`.q-vis` 包裹） | 否（逻辑视觉层与桌面排版均保持原尺寸） | 否 |
| `src/petal/main.js` | L1 `W7-G4F 标注段` | L103–113（`applyCanvasSize` 计算 `--lx-hit-min = 44/scale + 0.5`、切换 `lx-compact-hit`、读取 `.q-vis` 原始宽高） | 否 | 否 |

> 未改文件：`src/scenes.js`、`src/main.js`、`src/legal.js`、`sw.js`、`package.json`、`src/save-keys.js`、`walk.html`（P2 保留未改）。未新增依赖/素材。

---

## 2. 逐项清单实测（改前 → 改后，390×844）

> 口径：`node` 无头 Chrome 157（`/opt/google/chrome/chrome`），`390×844`、`is_mobile+has_touch`。`rect` = `getBoundingClientRect` 的 `w×h`（CSS px）；`elementFromPoint` 每处 9 点：中心、四边内缩 2px、四角内缩 10px（圆角/大命中区用 10px 内缩避免圆角边界误判；坐标与完整返回见 `after/g4f-measure.json`）。`重叠` = 同组相邻交互元素矩形交叠宽×高（>0.5px 计数）。
> `scenes-initial` 截图/实测前隐藏了覆盖在引导浮层之上的 `#lx-prologue` 序章层，确保 `elementFromPoint` 测的是玩家真正可点的 `#hour-guide`（G4 审计在序章层未隐藏时只量 rect，同样记录为 2 处）。

| # | 状态 | 元素 | 选择器 | 改前 rect | 改后 rect | 结论 | elementFromPoint 实测（9 点命中） | 相邻重叠 |
|---:|---|---|---|---|---|---|---|---|
| 01 | title | 适龄提示 12+ | `.title-legal button` | 59×40 | **64×44** | ✅ 已扩 | 9/9 · center:BUTTON#title-legal-age / left:BUTTON#title-legal-age / right:BUTTON#title-legal-age / top:BUTTON#title-legal-age / bottom:BUTTON#title-legal-age | 0 |
| 02 | title | 健康游戏忠告 | `.title-legal button` | 59.3×40 | **64.3×44** | ✅ 已扩 | 9/9 · center:BUTTON / left:BUTTON / right:BUTTON / top:BUTTON / bottom:BUTTON | 0 |
| 03 | title | 用户协议 | `.title-legal button` | 39.5×40 | **44.5×44** | ✅ 已扩 | 9/9 · center:BUTTON / left:BUTTON / right:BUTTON / top:BUTTON / bottom:BUTTON | 0 |
| 04 | title | 隐私政策 | `.title-legal button` | 39.5×40 | **44.5×44** | ✅ 已扩 | 9/9 · center:BUTTON / left:BUTTON / right:BUTTON / top:BUTTON / bottom:BUTTON | 0 |
| 05 | title | 第三方授权 | `.title-legal button` | 49.4×40 | **54.4×44** | ✅ 已扩 | 9/9 · center:BUTTON / left:BUTTON / right:BUTTON / top:BUTTON / bottom:BUTTON | 0 |
| 06 | title | 查看 | `.hn-more` | 36.6×40 | **44×44** | ✅ 已扩 | 9/9 · center:BUTTON.hn-more / left:BUTTON.hn-more / right:BUTTON.hn-more / top:BUTTON.hn-more / bottom:BUTTON.hn-more | 0 |
| 07 | title | × | `.hn-close` | 36×36 | **44×44** | ✅ 已扩 | 9/9 · center:BUTTON.hn-close / left:BUTTON.hn-close / right:BUTTON.hn-close / top:BUTTON.hn-close / bottom:BUTTON.hn-close | 0 |
| 08 | title-settings | 适龄 12+ | `#panel-root .legal-btn-row .btn` | 70.3×40 | **70.3×44** | ✅ 已扩 | 9/9 · center:BUTTON.btn / left:BUTTON.btn / right:BUTTON.btn / top:BUTTON.btn / bottom:BUTTON.btn | 0 |
| 09 | title-settings | 健康忠告 | `#panel-root .legal-btn-row .btn` | 69.7×40 | **69.7×44** | ✅ 已扩 | 9/9 · center:BUTTON.btn / left:BUTTON.btn / right:BUTTON.btn / top:BUTTON.btn / bottom:BUTTON.btn | 0 |
| 10 | title-settings | 用户协议 | `#panel-root .legal-btn-row .btn` | 69.7×40 | **69.7×44** | ✅ 已扩 | 9/9 · center:BUTTON.btn / left:BUTTON.btn / right:BUTTON.btn / top:BUTTON.btn / bottom:BUTTON.btn | 0 |
| 11 | title-settings | 隐私政策 | `#panel-root .legal-btn-row .btn` | 69.7×40 | **69.7×44** | ✅ 已扩 | 9/9 · center:BUTTON.btn / left:BUTTON.btn / right:BUTTON.btn / top:BUTTON.btn / bottom:BUTTON.btn | 0 |
| 12 | title-settings | 第三方授权 | `#panel-root .legal-btn-row .btn` | 82.1×40 | **82.1×44** | ✅ 已扩 | 9/9 · center:BUTTON.btn / left:BUTTON.btn / right:BUTTON.btn / top:BUTTON.btn / bottom:BUTTON.btn | 0 |
| 13 | title-legal | 适龄提示 | `#panel-root .legal-tab` | 75.8×40 | **75.8×44** | ✅ 已扩 | 9/9 · center:BUTTON.legal-tab / left:BUTTON.legal-tab / right:BUTTON.legal-tab / top:BUTTON.legal-tab / bottom:BUTTON.legal-tab | 0 |
| 14 | title-legal | 健康忠告 | `#panel-root .legal-tab` | 75.8×40 | **75.8×44** | ✅ 已扩 | 9/9 · center:BUTTON.legal-tab / left:BUTTON.legal-tab / right:BUTTON.legal-tab / top:BUTTON.legal-tab / bottom:BUTTON.legal-tab | 0 |
| 15 | title-legal | 用户协议 | `#panel-root .legal-tab` | 75.8×40 | **75.8×44** | ✅ 已扩 | 9/9 · center:BUTTON.legal-tab / left:BUTTON.legal-tab / right:BUTTON.legal-tab / top:BUTTON.legal-tab / bottom:BUTTON.legal-tab | 0 |
| 16 | title-legal | 隐私政策 | `#panel-root .legal-tab` | 75.8×40 | **75.8×44** | ✅ 已扩 | 9/9 · center:BUTTON.legal-tab / left:BUTTON.legal-tab / right:BUTTON.legal-tab / top:BUTTON.legal-tab / bottom:BUTTON.legal-tab | 0 |
| 17 | title-legal | 第三方授权 | `#panel-root .legal-tab` | 89.2×40 | **89.2×44** | ✅ 已扩 | 9/9 · center:BUTTON.legal-tab / left:BUTTON.legal-tab / right:BUTTON.legal-tab / top:BUTTON.legal-tab / bottom:BUTTON.legal-tab | 0 |
| 18 | scenes-initial | × | `#hg-x` | 28×28 | **44×44** | ✅ 已扩 | 9/9 · center:BUTTON#hg-x / left:BUTTON#hg-x / right:BUTTON#hg-x / top:BUTTON#hg-x / bottom:BUTTON#hg-x | 0 |
| 19 | scenes-initial | 知道了 | `#hg-ok` | 68×36 | **68×44** | ✅ 已扩 | 9/9 · center:BUTTON#hg-ok / left:BUTTON#hg-ok / right:BUTTON#hg-ok / top:BUTTON#hg-ok / bottom:BUTTON#hg-ok | 0 |
| 20 | scenes-identity | fr-name | `#fr-name` | 190×40 | **190×44** | ✅ 已扩 | 9/9 · center:INPUT#fr-name / left:INPUT#fr-name / right:INPUT#fr-name / top:INPUT#fr-name / bottom:INPUT#fr-name | 0 |
| 21 | petal2d | 御风一趟 九十息 | `#btn-start` | 49.8×14 | **49.8×44.2** | ✅ 已扩 | 9/9 · center:BUTTON#btn-start / left:BUTTON#btn-start / right:BUTTON#btn-start / top:BUTTON#btn-start / bottom:BUTTON#btn-start | 0 |
| 22 | petal2d | 闲飞 · 不记账 | `#btn-calm` | 47.7×14 | **47.7×44.2** | ✅ 已扩 | 9/9 · center:BUTTON#btn-calm / left:BUTTON#btn-calm / right:BUTTON#btn-calm / top:BUTTON#btn-calm / bottom:BUTTON#btn-calm | 0 |
| 23 | petal2d | 见闻录 0/6 | `#btn-journal-start` | 21.1×13.4 | **44.2×44.2** | ✅ 已扩 | 9/9 · center:BUTTON#btn-journal-start / left:BUTTON#btn-journal-start / right:BUTTON#btn-journal-start / top:SPAN.q-vis / bottom:BUTTON#btn-journal-start | 0 |
| 24 | walk | 高清版 | `#slow a` | 36.3×13 | **36.3×13** | ⛔ 保留（P2 开发页） | 0/9（被 `#fallback` 覆盖，原基线同） | ⚠ 6×13（既有） |
| 25 | walk | 打开静态全景版 | `#fallback a` | 84×17 | **84×17** | ⛔ 保留（P2 开发页） | 9/9（全命中自身；未改） | ⚠ 6×13（既有） |

---

## 3. 视觉尺寸不变的实现方式（不是放大字号/按钮）

- **纯文字入口**（`.title-legal button`、`.hn-more`、`.hg-x`）：透明 `min-width/min-height:44px` + 负 margin 抵消布局占位，字号/字色/文本位置不变；实测 390 截图 `title` / `title-legal` 像素差 0（阈值 >16）。
- **有描边/底色的按钮**（设置面板 5 键、合规面板 5 tab、`#hg-ok`、petal2d 两个按钮）：元素盒扩到 44，描边/渐变/阴影搬到 `::before`，`::before` 高度维持原视觉尺寸（40 / 40 / 36 / 46 逻辑 px），文本位置按原 padding/居中关系对齐。
- **输入框**（`#fr-name`）：新增 `.fr-name-box` 保留原 190×40 可见边框与底色，input 透明边框/底色、高度 44 溢出 2px；视觉仍 40 高。
- **petal2d**：仅在 `scale` 导致逻辑按钮高 <44 屏幕像素时启用 `lx-compact-hit`；`#btn-start/#btn-calm` 用 `::before` 重绘原 46 逻辑 px 高按钮，`#btn-journal-start` 用 `.q-vis` 承载原 44 逻辑 px 高的视觉层；桌面 1440（scale=1.125，未启用 compact）三按钮 rect 改前改后逐项一致（`183.7×51.8`、`176×51.8`、`77.8×49.5`）。
- **截图 diff 汇总**（>16 像素阈值；改前/改后 1440×900 与 390×844）：`title` 0/0、`title-legal` 0/0、`title-settings` 380px（0.115%，面板过渡帧）/>0、`scenes-initial` 3px、`scenes-identity` 0、`walk` 0（未改）；`petal2d` 差异集中在动态风场 canvas（390 0.416%、1440 1.453%），按钮裁切区域与 `.q-vis` 位置一致。

---

## 4. 复跑 G4 `audit_g4.py`：改前 25 → 改后 2（主流程 0）

命令（在 `deliver/W7-G4/` 原有脚本，不改脚本）：

```bash
python3 deliver/W7-G4/audit_g4.py --dist dist --out docs/review/w7/G4F/g4-audit-after
```

| 指标 | 改前（`docs/review/w7/G4/g4-audit.json`） | 改后（`gates/g4-audit-after.json`） |
|---|---|---|
| 页面小目标 `pagesWithSmallTargets` | `title:7, scenes-initial:2, petal2d:3, walk:2, scenes-identity:1` | **`walk:2`** |
| 主页面小目标 `mainPagesWithSmallTargets` | `title:7, scenes-initial:2, petal2d:3` | **`{}`（0）** |
| 面板小目标 `panelSmallTargets` | `title-settings:12, title-ledger:7, title-legal:12` | **`{}`（0）** |
| 去重清单 <44px 数量 | **25** | **2**（均为 walk 开发页，见 §6） |
| `touch-44` detail | `small={...} panels={...}` | `small={'walk': 2} panels={}` |
| 390 无横向滚动 | PASS（15 页 + 3 面板 0 溢出） | **PASS**（15 页 + 3 面板 0 溢出） |
| Chrome/Firefox 冒烟 | PASS/PASS | **PASS/PASS**（pageErrors=0） |
| 键盘全可达 | PASS | **PASS**（标题 19/19、身份 3/3、首卡 4/4） |

> `audit_g4.py` 在改后仍 exit 1，原因是既有 Edge/Safari 环境缺口（2 项）与 walk 开发页 2 处按设计保留（`touch-44` 仍把开发页计入）；**玩家主流程 23 处与 3 个面板共 17 处全部归零**。

---

## 5. 门禁（最终 dist 复跑）

| 门禁 | 结果 | 证据 |
|---|---|---|
| `npm run build:all` | exit 0 | `docs/review/w7/G4F/gates/build-all.log` |
| `node --check`（tracked `.js/.mjs/.cjs`） | `checked=774 fail=0` | `docs/review/w7/G4F/gates/node-check.log` |
| `node scripts/validate-content.mjs` | **ERROR 0 · WARN 2**（既有 WARN） | `docs/review/w7/G4F/gates/validate-content.log` |
| `node scripts/test-title-page.mjs` | **PASS 31 · FAIL 0** | `docs/review/w7/G4F/gates/test-title-page.log` |
| `node scripts/test-first-hour.mjs` | **PASS 88 · FAIL 0 · WARN 1**（既有 Ⅲ-7） | `docs/review/w7/G4F/gates/test-first-hour.log` |
| `node scripts/check-chain.mjs` | exit 0（断言全过） | `docs/review/w7/G4F/gates/check-chain.log` |
| `npm run release:check` | exit 0（全部通过） | `docs/review/w7/G4F/gates/release-check.log` |
| `python3 deliver/W7-G4F/verify_g4f.py --dist dist` | `targets=25 pass44=23 fail44=2 probeAllOk=24 probeFail=1 overlapPairs=2`（仅 walk 残留/既有重叠） | `docs/review/w7/G4F/after/g4f-measure.json` |

---

## 6. 按设计不扩的 2 处（walk 开发页，不硬凑 25/25）

| 元素 | 改前/改后 rect | elementFromPoint 实测 | 不扩理由 |
|---|---|---|---|
| `#slow a`（高清版） | 36.3×13（未改） | 中心/左右/上等 0/9 命中自身：返回 `DIV#fallback` 或 `A`（打开静态全景版） | `walk.html` 是 3DGS 调试点云/全景调试页（G4-P2-3，非玩家主流程）；本机 3DGS 资源加载失败时 `#fallback`（z-index:30）覆盖 `#slow`，基线（改前）该链接中心点已被 `#fallback` 挡住，无法用 `elementFromPoint` 证明命中区。 |
| `#fallback a`（打开静态全景版） | 84×17（未改） | 9/9 命中自身 | 与 `#slow a` 原矩形已有 6×13px 重叠；若扩到 44 高会与 `#slow a` 热区重叠更大，无法同时满足“≥44×44 且不与相邻控件重叠”。按 G4-P2-3 保留开发页定位，待 walk 维护决定是否重排失败提示层。 |

> 说明：`audit_g4.py` 的 `touch-44` 把 `walk` 计入全部页面，因此该单项仍显示 `small={'walk':2}`；其余 15 个状态的主流程页面与 3 个标题面板均为 0。

---

## 7. 证据与交付

- 交付：`deliver/W7-G4F/verify_g4f.py`、`results.json`、`manifest.json`、`README.txt`、`SHA256SUMS.txt`
- 报告：`docs/handoff/REPORT_W7-G4F.md`
- 证据：`docs/review/w7/G4F/`
  - `before/` 与 `after/`：`g4f-measure.json`（25 项 rect/elementFromPoint/重叠全量原始值）+ `screenshots/` 各 14 张（`390-*.png` / `1440-*.png`，7 个状态：title、title-settings、title-legal、scenes-initial、scenes-identity、petal2d、walk）
  - `gates/`：`build-all.log`、`node-check.log`、`validate-content.log`、`test-title-page.log`、`test-first-hour.log`、`check-chain.log`、`release-check.log`、`g4-audit-after.log`、`g4-audit-after.json`
- 复跑：
  ```bash
  npm run build:all
  python3 deliver/W7-G4F/verify_g4f.py --dist dist --out docs/review/w7/G4F/after --label after
  python3 deliver/W7-G4/audit_g4.py --dist dist --out docs/review/w7/G4F/g4-audit-after
  ```

---

## 8. 与 W7-B7 并行波次的说明

- 本卡基于 `lingxu/integration@b00c2f2`（含 A3 标题页 2.0 与既有 44px 主流程），未合入 `deliver/W7-B7` 的 `src/style.css` 末尾 / `src/scenes-mobile-fix.css` 补丁。
- 本卡所有视觉不变的外扩样式都加了 `W7-G4F` 注释段与高特异性选择器；若 lead 后续合入 B7（其 `style.css` 末尾把 `.title-legal button` / `.legal-tab` / `.legal-btn-row .btn` / `.hg-x` / `.hg-ok` / `.fr-name input` 直接设 `min-height:44px`），需按「保留 B7 字号与视觉 + 保留 G4F 透明命中区」二选一合并，避免 B7 的 `min-height:44px` 覆盖 G4F 的伪元素视觉层。`src/petal/main.js` 只加 `applyCanvasSize` 命中区变量，与 B7 无重叠。
- 未动路由（`/scenes.html?first=1`、`?from=`、`#auto` 等）与任何存档 key。

---

## 9. 推送状态

- 分支：`deliver/W7-G4F`（基于 `deliver/W7-G4 @ 41d9da4`）。
- 推送：`git push origin HEAD:refs/heads/deliver/W7-G4F` **exit 0**（首推提交 `643e9868793f6a2a26bcee4ea346be76b034a31c`）；无 403，未走 bundle。
- 推送方式：token 仅经临时 `GIT_ASKPASS`（Username→`x-access-token`，Password→token），先清 `credential.helper`；未写入任何文件/报告/日志。
- `git ls-remote` 实测（首推后）：`refs/heads/deliver/W7-G4F` = `643e9868793f6a2a26bcee4ea346be76b034a31c`；`refs/heads/main` = `60b7e3abd7e160971e56ede01dc412d49b8c5a16`（未动）；`refs/heads/lingxu/integration` = `19335383fdb61366472671c855639a2c9023ece4`（并行 INT25 合波推进，本卡未 push 该分支，基线仍为 `b00c2f2`）。
- 本报告/回执为追加提交；最终远端 hash 以 `git ls-remote` 为准。未 push `lingxu/integration` / `main`，未 force。
