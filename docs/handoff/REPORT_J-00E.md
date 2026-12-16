# REPORT_J-00E · 云游 · 御剑入口接线（A-19R P1-2）

- 日期：2026-12-17
- 基线：`lingxu/integration` @ `46e25cf`（LX-INT2）
- 交付分支：`deliver/J-00E`
- 范围：标题页「说明 → 附录」入口、首次进入标题页的一次性提示、御剑页返回链接补齐与 390 触控尺寸
- 环境：Node v22.23.4 · 系统 Chrome 157.0.8103.38（headless，SwiftShader 软件 WebGL）· Linux 沙箱；测试用构建在 `/tmp/lxrun`（未写回仓库）

---

## 1. 改动文件

| 文件 | 改动 |
|---|---|
| `index.html` | 标题页新增 `title-yujian-hint` 首次提示条（默认 `hidden`，`role="status"`）；内联样式补提示条、附录按钮排（`.about-links`）与 390 触控尺寸；高对比度样式覆盖提示条 |
| `src/main.js` | 说明 → 附录新增「云游 · 御剑（附录）」链接 `./yujian.html`（与剑狱残卷并排）；`openAbout({ appendix })` 支持直接展开附录；首次提示逻辑（单独小键 `lingxu.hint.yujian.v1`）；入口说明与制作名单场景行同步补云游 |
| `yujian.html` | 回舆图 / 回标题链接补 `id`（`#btn-map` / `#btn-title`）与 `title`；移动端顶栏改为不重叠排版，`tbtn` / 技能键 / 交互提示 / 见闻册关闭键触控高度 ≥44px |
| `docs/handoff/REPORT_J-00E.md` | 本报告 |
| 交付目录 `patch.diff` / `SHA256SUMS.txt` / `shots/*` | 共享目录产物（不入库） |

未触碰：`src/scenes.js`、`scenes.html`、`src/shijing.js`（与 H-03W 无冲突、未改 `shijing.html` / `src/style.css`）。`yujian.html` 不在 H-03W 改动清单内。

---

## 2. 逐项验收

### 2.1 标题页「说明 → 附录」入口

- 「说明」面板的「附录 · 独立小游戏」折叠内新增按钮：`<a class="btn ghost" id="about-yujian" href="./yujian.html">云游 · 御剑（附录）</a>`，与「入剑狱残卷（附录）」并排（`.about-links`，沿用 `.btn.ghost` 风格，无新增突兀主按钮）。
- 附录摘要与说明文案补云游，风回原仍只保留 `./petal2d.html` 直达说明；「入口」行与制作名单「场景」行同步补「云游 · 御剑（附录）」。
- 1440/390 实测：展开附录后按钮在面板可视区内（1440：`y=716.2..766.1`，面板底 `801`；390：`y=747..796.9`，面板底 `844`），390 下按钮整行宽、`h=49.9px`。

### 2.2 首次进入标题页的一次性提示

- 新增 `#title-yujian-hint`：位于副菜单下方，一行淡金小字「云游 · 御剑已收入『说明 → 附录』· 点此查看」，右侧 `×` 可关闭；点提示文字直接打开「说明」并展开附录。
- 只出现一次：首次展示时写入 `localStorage['lingxu.hint.yujian.v1'] = '1'`（独立小键，不写 `lingxu.save.v1` / `lingxu.settings.v1`）。二次进入隐藏；`try/catch` 兜底隐私模式。
- 实测（1440/390，干净 `localStorage`）：首次 `hintShown=true`、`hintKey='1'`、`lingxu.save.v1` 哨兵逐字节不变；刷新后 `hintHidden=true`。
- 提示条与副菜单 / 存档条 / 页脚均无重叠（`overlaps` 全 false），390 下提示条 `h=44`，关闭键 `44×44`。

### 2.3 御剑页回标题 / 回舆图链接

- 基线 `yujian.html` 顶栏已有 `回舆图 → ./scenes.html?scene=map`、`回标题 → ./index.html`；本卡补齐 `id="btn-map"` / `id="btn-title"` 与 `title`，并修正 390 顶栏布局，避免小屏挤压重叠。
- 真实点击验证：`#btn-map` → `/scenes.html?scene=map`（`hasStage=true`）；`#btn-title` → `/index.html`（提示已被记为已看、不再弹出）。
- 落地链路：御剑落地 CG → `/shijing.html?from=yujian#back`；`shijing.html` 自带 `#btn-map → ./scenes.html?scene=map`、`#btn-title → ./index.html`，点击 `#btn-map` 进入舆图。

### 2.4 移动端 390（390×844）

- 标题页：提示条 338×44、关闭键 44×44、点按区 278×44，副菜单按钮均 `h=44`，`scrollWidth=390`，无重叠。
- 说明附录：`summary min-height:44px`，链接 `324×49.9`、整行可点，`scrollWidth=390`。
- 御剑页：顶栏 `tbtn` 全部 `h=44`、`min-width≥44`（宽 44.3–66.5），一行铺满 `x=12..313`、无两两重叠、`scrollWidth=390`；技能键 `h=44`；交互提示 `min-height:44`；见闻册关闭键 `44×44`。

---

## 3. 全门禁（最终树复跑，干净）

| 门禁 | 结果 |
|---|---|
| `node --check src/main.js` | PASS |
| `validate-content` | PASS（exit 0，ERROR 0 · WARN 2） |
| `test-ledger` | 222 PASS / 0 FAIL |
| `test-duel` | 115 PASS / 0 FAIL |
| `test-alchemy` | 125 PASS / 0 FAIL |
| `test-shijing` | 125 PASS / 0 FAIL |
| `test-fates` | 87 PASS / 0 FAIL + 命格验收通过 |
| `test-codex` | 80 PASS / 0 FAIL |
| `test-actions` | 75 PASS / 0 FAIL + 年度行动验收通过 |
| `test-first-hour` | PASS 88 · FAIL 0 · WARN 1（既有Ⅲ-7） |
| `test-endings` | 41 PASS / 0 FAIL |
| `test-save` | 15 PASS / 0 FAIL |
| `check-chain` | PASS（OK 剑狱账只多一行、runs 只 +1） |

数字与任务卡要求逐项一致。

---

## 4. Pass-2 全链路（1440×900 与 390×844 各一遍，真实点击）

1. 清空存储、预置 `lingxu.save.v1` 哨兵，进 `/index.html`：首次提示出现 → 记为已看 → 主存档字节不变；刷新提示不再出现。
2. 真实点击 `说明` → 展开 `附录 · 独立小游戏` → 点击 `云游 · 御剑（附录）` → `/yujian.html`。
3. 御剑页 `window.__yujian.ready=true`；仅写 `lingxu.yujian.v1`，`lingxu.save.v1` 哨兵不变；顶栏回舆图 / 回标题链接存在。
4. 玩一段：`__yujian.sim(1.0, { keys: ['KeyW','ShiftLeft'] })` 从山门飞到剑冢，真实点击技能「九剑」→ 地形坑 `destroyed=1`、破坏小件 `broken=3`、剑意回到 90 左右；截图 `04-yujian-play-*`。
5. 落地：`landNow()` → CG `phase='show'`、`cgShown=true` → 自动进入 `/shijing.html?from=yujian#back`；主存档哨兵仍不变；截图 `05-yujian-cg-*`、`06-shijing-from-yujian-*`。
6. 在 `shijing.html` 点击 `#btn-map` → `/scenes.html?scene=map`，页面 `#stage` 存在、`scrollWidth` 等于视口；截图 `07-map-after-yujian-*`。
7. 另开 `/yujian.html`，真实点击 `#btn-title` → `/index.html`，返回标题成功、提示不重复。
- 全流程两视口 `console.error` / 异常均为 0；原始步骤与尺寸数据见 `shots/flow-1440.json`、`shots/flow-390.json`（随交付提供）。

环境说明：测试快照缺 `public/assets` 旧图/全景图/视频（与 A-19R、J-00 记录一致），页面有占位/降级；headless SwiftShader 无 GPU，`loadMs≈12–20s` 不代表真机。未改动测试环境外的任何仓库文件。

---

## 5. 截图（1440 / 390 各一组）

存放在交付目录 `J-00E/shots/`：

| 文件 | 内容 |
|---|---|
| `01-title-hint-1440.png` / `-390.png` | 标题页首次提示条 |
| `02-about-appendix-1440.png` / `-390.png` | 说明 → 附录：云游 · 御剑 + 剑狱入口 |
| `03-yujian-1440.png` / `-390.png` | 御剑页（含顶栏回舆图 / 回标题） |
| `04-yujian-play-1440.png` / `-390.png` | 御剑玩一段（移动 + 九剑破坏） |
| `05-yujian-cg-1440.png` / `-390.png` | 落地 CG |
| `06-shijing-from-yujian-1440.png` / `-390.png` | 落地后 `shijing.html?from=yujian` |
| `07-map-after-yujian-1440.png` / `-390.png` | 从后山点「回舆图」到 `scenes.html?scene=map` |

---

## 6. push 状态

- 已按约定尝试一次 push（HTTPS，token 仅作为进程环境变量传给 `GIT_ASKPASS` 临时脚本，未写入任何文件 / 报告 / `.git/config` / 日志），失败并停手，未重试。
- 原始错误：`remote: Permission to Hangee-AI/xiuxian-assist.git denied to Hangee-AI.` + `The requested URL returned error: 403`（exit 128）。
- 本地 `deliver/J-00E` 已含最终提交，交付 bundle 含 `lingxu/integration`（@ `46e25cf`）与 `deliver/J-00E`；待 lead 确认仓库写入权限后，在仓库内执行 `git push origin deliver/J-00E` 即可。
