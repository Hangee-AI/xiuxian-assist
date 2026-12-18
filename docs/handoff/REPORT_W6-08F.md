# REPORT_W6-08F · 修 W6-08 矩阵 A P1（390 更多抽屉被首小时引导拦截）

> **碰热文件**：只改 `scenes.html` 一段样式（`L582-L587`，原 `#hud-btns button.more[aria-expanded="true"]` 与 `#hud-more` 之间），`src/scenes.js` / `src/life.js` 未动；本轮热文件 lane 仅本卡。

- 卡：W6-08F（修 W6-08 唯一 P1）
- 基线：`origin/main` = `df151f0`（代码基线 `d73fd8c`，其上仅 W6 派单/回执文档）；未改 main
- 分支：`deliver/W6-08F`
- 复现依据：W6-08 分支 `deliver/W6-08`（`4b306e5`）的 `docs/handoff/REPORT_W6-08.md` §4 P1 与 `docs/review/w6/W6-08/shots/390_15-more-overlap.jpg`（原图已拷入本分支 `docs/review/w6/W6-08F/shots/before_390_15-more-overlap.jpg`）
- 测试对象：`npm run build:all` 本地 `dist`（标题 `v0.4.0`，`index-CKLlvKrh.js` / `index-C8bpnKBU.css`）

## 1. 根因与修法

- **根因**：`#hud` 是 `position: fixed; z-index: 6` 的叠层；「更多」抽屉 `#hud-more` 虽是 `z-index: 20`，但被父级 `#hud` 的叠层困住，实际整体低于 `z-index: 14` 的 `#hour-guide`。390×844 首小时引导的「下一步」形态（`#hg-cta` 看入门 / 带我去）压在抽屉的图鉴/成就/命簿行上，真实点击被引导按钮拦截。
- **修法（仅改 `scenes.html` L582-L587）**：
  ```css
  body:has(#hud-more:not([hidden])) #hour-guide { z-index: 5; }
  body:has(#hud-more:not([hidden])) #hour-guide button { pointer-events: none; }
  ```
  - 只在「更多」抽屉打开时，把引导层临时降到 `z-index: 5`（低于 `#hud` 的 z6 与抽屉），并关掉其按钮的指针命中；满足「打开的面板 > 引导提示」。
  - **没有**用 `display: none` 切掉引导，也没有改 `src/scenes.js` 的引导状态、`localStorage`、计时或出现条件；关闭抽屉后 `:has()` 不再命中，层级（z14）与按钮 `pointer-events: auto` 原样恢复，引导仍按原节奏出现且只出现一次。
  - 未改玩法机制、数值、文案、数据结构或其他文件。

## 2. 验收 1：QA 矩阵 A 145/145 + 390 三条点击路径

- 复跑脚本：`docs/review/w6/W6-08F/qa_matrix_a.py`（复制自 W6-08 `4b306e5` 的 `docs/review/w6/W6-08/qa_matrix_a.py`；唯一改动：原脚本只在 390 实际遮挡时追加 `mobile_more_overlap` 失败项，修好后会少 1 条，本副本在 390 固定记录该断言以保持 145 条基线口径）。
- 复跑结果（`docs/review/w6/W6-08F/results.json`，耗时 539.0s）：
  ```text
  ===== 145 PASS / 0 FAIL (539.0s) -> docs/review/w6/W6-08F/results.json
  ```
  - 145 条全 PASS；`js_console_errors + pageerrors = 0`；横向溢出 0。
  - 390 断言 `mobile_more_overlap` **PASS**：
    `打开「更多」后，图鉴按钮中心命中 btn-codex（cta='看入门'）；引导节点存在=True，不拦截抽屉点击=True`
  - 视口覆盖与 W6-08 相同：1440（68）/ 768（28）/ 390（29）/ 1920、2560、1366、820、1100 各 4；含存档台/旧档/坏档/离线/弱网/缩放/无障碍/键盘/Firefox。已知镜像缺素材 404 与 W6-08 §2 一致（非 JS 错误）。
- 390 三条真实点击路径 + 引导节奏：`docs/review/w6/W6-08F/more_drawer_check.py`（结果 `more_drawer_results.json`）：
  ```text
  [PASS] 390 更多→图鉴 opened=True after={'visible': True, ... 'count': 1}
  [PASS] 390 更多→成就 opened=True after={'visible': True, ... 'count': 1}
  [PASS] 390 更多→命簿 opened=True after={'visible': True, ... 'count': 1}
  [PASS] 抽屉关闭后引导保持原节奏/可点/仅一个: {'hudZ': '6', 'ctaPointer': 'auto', 'visible': True, 'step': '入门 2/7 · 下一步', 'text': '... 看入门', 'count': 1} local_unchanged=True
  ===== PASS (26.6s) -> docs/review/w6/W6-08F/more_drawer_results.json
  ```
  - 三条路径都是真实指针点击（Playwright `page.click('#btn-codex'/'#btn-achievements'/'#btn-archive')`），未用 JS 绕过。
  - 逐图证据（`docs/review/w6/W6-08F/shots/`）：
    - `before_390_15-more-overlap.jpg`（W6-08 修复前：引导盖住抽屉）
    - `390_15-more-overlap.jpg`（修复后：抽屉在引导之上，图鉴按钮中心命中 `btn-codex`）
    - `390_more_00-guide-before.jpg`、`390_more_01-codex.jpg`、`390_more_02-achievements.jpg`、`390_more_03-archive.jpg`、`390_more_04-guide-after-close.jpg`
  - 引导节奏：抽屉打开时 `#hour-guide` 仍在（未 `display:none`），按钮 `pointer-events:none`；关闭抽屉后恢复 `ctaPointer=auto`、节点数=1、步骤/文案与关闭前一致、`localStorage['lingxu.guide.v2']` 未变。三条面板路径关闭面板后引导按原节奏继续出现（自然推进到下一条提示），每次仅 1 个节点。

## 3. 验收 2：回归门禁（均在最终代码/构建上复跑）

| 项 | 命令 | 结果 |
|---|---|---|
| 语法 | `node --check src/scenes.js`（`src/life.js` 同） | exit 0 |
| 内容校验 | `node scripts/validate-content.mjs` | **ERROR 0 · WARN 2**，退出码 0 |
| 首小时 | `node scripts/test-first-hour.mjs` | **PASS 88 · FAIL 0 · WARN 1**（Ⅲ-7 accepted） |
| 结局 | `node scripts/test-endings.mjs` | **99 PASS / 0 FAIL** |
| 回响链 | `node scripts/check-chain.mjs` | exit 0（含 `OK 剑狱账只多一行、runs 只 +1`） |
| 四步构建 1 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci --ignore-scripts --no-audit --no-fund` | exit 0（added 423 packages） |
| 四步构建 2 | `npx vite build` | exit 0（✓ built in 423ms） |
| 四步构建 3 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all` | exit 0（子页与 viewer 全部产出） |
| 四步构建 4 | `npm run release:check` | **exit 0，33 PASS / 0 FAIL（全部通过）** |

- 说明：`build:all` 生成的根目录 bundle（`abyss.js`/`petal2d.js`/`secret-realm.bundle.js`/`shijing.js`/`walk.js`/`yujian.js`）为未跟踪构建产物，未提交；`node_modules/`、`dist/` 亦未提交。

## 4. 改动文件清单

- `scenes.html`（**热文件**）：L582-L587 新增 `body:has(#hud-more:not([hidden])) #hour-guide` 层级/指针两行规则与注释；其余未动。
- `docs/handoff/REPORT_W6-08F.md`（本报告）
- `docs/review/w6/W6-08F/qa_matrix_a.py`（W6-08 脚本副本 + 390 固定断言 1 处）
- `docs/review/w6/W6-08F/results.json`（145 条结果）
- `docs/review/w6/W6-08F/more_drawer_check.py`、`more_drawer_results.json`（390 三路径 + 引导节奏）
- `docs/review/w6/W6-08F/shots/`（本次完整矩阵 150 张 + 本卡专项 6 张）

## 5. 玩家可见变化 / 局限

- **玩家可见变化**：390×844 舆图在首小时引导显示时，点「更多 → 图鉴 / 成就 / 命簿」直接打开对应面板，不再被引导按钮抢先打开「入门」；收起抽屉后入门/提示仍在原位、可点，并按原节奏只出现一次。
- **局限**：镜像缺素材造成的资源 404 仍与 W6-08 报告一致（应用 JS 错误 0）；Edge 仍为本环境无二进制未测（沿用 W6-08）；未改任何玩法/数值/数据。
- **未做**：不推 `main`、不部署、不改 `src/data_ledger*.js`、不动 W6-08 分支持有文件。

## 6. 提交与推送记录

- 修复提交：`88f0d2a`（`fix(W6-08F): 更多抽屉打开时引导层让位（390 图鉴/成就/命簿可点）`）
- 推送：`deliver/W6-08F` → `origin/deliver/W6-08F` 成功（exit 0；`* [new branch] deliver/W6-08F -> deliver/W6-08F`），未推 `main`、未 force push；token 仅通过临时 `GIT_ASKPASS` + 进程环境变量使用，未写入仓库/报告/remote URL。
- 本报告回填提交：见 `git log deliver/W6-08F -1`。
