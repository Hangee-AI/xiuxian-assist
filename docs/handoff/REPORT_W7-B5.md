# REPORT W7-B5 · 加载页与场景过场

> 2026-12-19 · W7-B5（P0）· 基线 `lingxu/integration@2d1fa4f` · 交付分支 `deliver/W7-B5`
> 依据：`origin/main@b348172`（`docs/handoff/DISPATCH_W7_BRILLIANT.md` B5 卡面）、`RULINGS_2026-12-18.md`（含 R-18-08）、本次派单「加载页与场景过场」
> 范围：加载页真实进度 + 场景/离页过场 + 弱网/低画质轻量版；未改路由、未改存档 key、未改 `main`/`lingxu/integration`、未 force、未改 B1 文件。

---

## 0. 结论（三行话）

- **交了**：共享过场/进度层 `src/w7b5.js`；标题页 → 山门/云游/后山/全景的「到站过场」（目的地 B1 主视觉 + 墨迹展开 + 地名题字）；云游、后山、主游戏首屏三处加载页接入 **只由真实完成事件推进** 的进度条（无假读条）；主游戏场景切换由旧白雾/黑幕淡出改为目的地场景图墨迹换景；弱网/低画质/减少动效均有轻量版。
- **自检**：`node scripts/test-w7-b5.mjs` 在 **1440×900 / 390×844 各 25 PASS / 0 FAIL**；过场 0.76s（轻量 0.32s、减少动效 0ms、点击/Esc 跳过 18–21ms），全部 ≤1.2s 卡面上限；加载页任务全部真实完成后才 100%；页面 JS 异常 0。
- **想请 lead 定**：仓库 `main@b348172` 的 B5 原卡面标题是「云游 J-00 三机位 + 加载页」；本次派单明确为「加载页与场景过场」，因此 **J-00 三机位构图/光照/FPS≥45 未在本卡改动**（云游世界/相机原样保留），仅按卡面交付了 6 张 1920 截图 + 20s+ 录屏 + 性能数字（加载/过场口径）。若需补三机位镜头，请另开卡或确认并入本卡。

---

## 1. 碰热文件（顶部已标注）

以下热文件均在文件顶部加了 `W7-B5 触碰标注`（HTML 注释 / JS 头注释）：

| 文件 | 顶部标注 | 改动摘要 |
|---|---|---|
| `index.html` | 第 2 行 | 只加标注；未改标题页结构/路由 |
| `src/main.js` | 第 1–2 行 | 引入 `transitionTo/prewarmDestination`；离页入口接过场；悬停预取主视觉 |
| `scenes.html` | 第 2 行 | 新增 `#lx-boot` 加载页（B1 山门主视觉 + 真实进度）；移除进场整屏黑幕 `stageIn` |
| `src/scenes.js` | 第 3–4 行 | 首屏加载页真实进度账本；`fogTo` 改墨迹换景；离页入口接过场；`renderScene` 不再先压暗 260ms |
| `yujian.html` | 第 2 行 | `#loading` 升级为 B1 云游主视觉 + 真实进度条/阶段/提示 + 轻量版 |
| `src/yujian/main.js` | 第 1–2 行 | 初始化改异步分段；加载页任务只由真实资源/构建阶段/首帧完成推进 |
| `src/yujian/world.js` | 第 1 行 | `buildWorld` 异步分段 + `onStage` 上报真实阶段完成（未改场景内容） |
| `backhill.html` | 第 2 行 | `#veil` 升级为 B1 后山主视觉 + 真实进度/阶段/提示 + 轻量版；传送门 `p-veil` 改墨迹底 |
| `src/backhill/main.js` | 第 1–2 行 | 加载页接入 `createLoader`：manifest / 每个 GLB / 7 个角色旧影 / 构建阶段 / 首帧全部真实记账（修掉旧 `done/total` 漏计角色） |

新增文件：`src/w7b5.js`、`scripts/test-w7-b5.mjs`、`deliver/W7-B5/*`、`docs/review/w7/B5/*`、`docs/handoff/REPORT_W7-B5.md`。
B1 素材：从 `origin/deliver/W7-B1` 原样取 `public/assets/art/w7/keyart-*.{jpg,webp}` 共 12 个文件（**未修改 B1 任何字节**）。

---

## 2. 范围、落位、时长、降级、验收（按卡面口径）

| 项 | 本次落法 | 实测/证据 |
|---|---|---|
| **落位（离页过场）** | 标题页 → 新开一世/启航（`scenes.html`）、继续命途（`panorama.html`）、云游（`yujian.html`）、后山（`shijing.html`）；主游戏 → 云游/后山/秘境入口 | `src/main.js:824–950`、`src/scenes.js:1251,5097,5113,5393` |
| **落位（场景内过场）** | 主游戏 `fogTo` 所有换景（山门/宗门/藏经阁/迷雾森林等）；后山传送门 `#portal .p-veil` | `src/scenes.js:3178–3200`、`backhill.html:317–331` |
| **落位（加载页）** | 主游戏首屏 `#lx-boot`、云游 `#loading`、后山 `#veil` | `scenes.html:3899–4036`、`yujian.html:294–356,526–570`、`backhill.html:235–330,1133–1176` |
| **张数** | 1440/390 各一组 before/after 截图；另交 **6 张 1920×1080** after 截图；录屏 1440/390 before/after 共 4 段（after 41.3s / 27.2s，before 9.7s） | `docs/review/w7/B5/` |
| **时长** | 正常过场 **0.76s**（600–1100ms 内）；轻量 **0.32s**；减少动效 **0ms**；任意点击/按键立即跳过（实测 18–21ms）；全部 ≤1.2s 卡面上限 | `src/w7b5.js:203–286,378–465`；`test-w7-b5-*.json` |
| **降级（弱网/低画质）** | `quality=low` / `reduceMotion` / `?lite=1` / `?lowq=1` / `?q=low` / Save-Data / `effectiveType=2g·3g·slow-2g` → 轻量版：不下载加载页主视觉（`picture` 在第一帧前移除）、不跑模糊/大幅动画、短墨迹过场 | `src/w7b5.js:59–83`、`scenes.html:4012`、`yujian.html:549–570`、`backhill.html:1149–1170` |
| **真实进度（不假读条）** | `createLoader` 只有 `complete(id)` 才推进 `doneWeight/totalWeight`；`start(id)` 只改阶段文字；无 `setInterval` 假跑。云游 12 项（module/keyart/renderer/8 个 world 阶段/first-frame）；后山 16+ 项（manifest/keyart/每个 pkg/hero/heroGear/tower/7 个 actor/build×3/first-frame）；主游戏 5 项（module/keyart/font/scene-art/ui） | `src/w7b5.js:288–360`；反例测试：未 complete 时 480ms 保持 50%，complete 后 100% |
| **验收** | 两视口 25/25；进度单调不倒退；所有任务 done 才 100%；无 JS 异常；跳过生效；减少动效无 overlay | `docs/review/w7/B5/test-w7-b5-{1440,390}.{json,log}` |
| **卡面 6 张 1920** | 6 张 1920×1080：标题到站过场 / 云游加载 / 后山加载 / 主游戏首屏加载 / 场景墨迹换景 / 轻量加载 | `docs/review/w7/B5/after-1920/1920-0{1..6}-*.png` |
| **性能数字** | 主游戏首屏加载页 405ms（loader 211ms）；云游首帧/加载 `loadMs=16100ms`、FPS≈1.6（**headless + ANGLE SwiftShader 无 GPU，仅记录，不代表真机**；J-00 报告同口径 BLOCKED） | `docs/review/w7/B5/perf.json` |

> 与 R-18-08 一致：未改任何对外数字口径；未改内容/数据文件；未新增依赖。

---

## 3. 改前 → 改后

| 触点 | 改前（`lingxu/integration@2d1fa4f`） | 改后（`deliver/W7-B5`） |
|---|---|---|
| 标题 → 云游/后山/启航/继续 | `gate-open` 缩放 200–240ms 后整页跳转；到页后先盖整屏黑（`stageIn 380ms`）或静态文字加载页 | 目的地 B1 主视觉从点击点墨迹圆形展开 + 地名题字（0.76s），可点击/按键立即跳过；落位后加载页延续同一主视觉 |
| 云游加载页 | 纯渐变底 + 「灵墟 · 云游 / 御剑入山 / 回舆图/回标题」，无进度 | B1 云游主视觉（横/竖自适应）+ 真实进度条/百分比/阶段/提示；12 个真实任务完成才 100%；轻量版不拉主视觉 |
| 后山加载页 | 暗底菱形「秘」+ 标题 + 1px 假比例（旧 `done/total` 漏计角色） | B1 后山主视觉（横/竖）+ 真实进度（manifest/每个 GLB/7 角色/构建阶段/首帧全部计入）；轻量版；`#veil` 提到 z-index 90 不再被移动端触控条压住 |
| 主游戏首屏 | 整屏黑幕 `stageIn 380ms` 淡出，无加载页 | `#lx-boot` 山门主视觉 + 真实进度（模块/主视觉/字体/首张场景图/首帧）；不再先盖黑 |
| 主游戏换景 | 白色 `#fog` 盖屏 900ms + 420ms 淡出（总 1.32s），像盖一层雾 | 目的地场景图墨迹圆形展开 + 地名题字，0.76s；点击/Esc 立即跳过；不再先压暗 `#bg` 260ms |
| 后山传送门 | 纯黑圆形 clip-path + 题字 | 墨色径向渐变 + 金/青墨晕 + 题字（保留原 0.72s 节奏） |
| 弱网/低画质 | 无降级，仍拉主视觉/跑完整动画 | 轻量版：不下载主视觉、短墨迹 0.32s、减少动效 0ms；`?lite=1` 可强制验收 |

---

## 4. 改动文件清单与关键行号

| 文件 | 关键位置 | 改了什么 |
|---|---|---|
| `src/w7b5.js`（新增） | 1–83 头注/目的地/轻量判定；85–200 过场样式；203–286 `transitionTo`；288–360 `createLoader`；362–372 `previewTransition/cancelTransition`；374–465 `playSceneTransition`；467–485 诊断口 | 共享到站过场、真实进度账本、场景墨迹换景、轻量/减少动效判定；`window.__lxTransition/__lxSceneTransition/__lxLoading/__lxW7B5` 只读诊断口 |
| `index.html` | 2 | 顶部 W7-B5 标注（未改页面结构） |
| `src/main.js` | 1–2、28、824–847、933–936、949–958 | 离页入口接 `transitionTo`；悬停/聚焦预取目的地主视觉；路由字符串未变 |
| `scenes.html` | 2、29–30、3899–3956、3978–4036 | 移除 `stageIn` 黑幕；新增 `#lx-boot` 加载页 CSS/HTML/内联轻量判定/初始 `__lxLoading` |
| `src/scenes.js` | 3–11、1187–1240、1251、2708–2712、2805–2848、3178–3200、5097、5113、5393、8801 | 首屏加载页真实任务；`renderScene` 立即落 DOM；`fogTo` 改 `playSceneTransition`；离页接 `transitionTo`；首局面板等待由 1420ms 调到 900ms |
| `yujian.html` | 2、294–356、526–570 | `#loading` 新 CSS/HTML：B1 主视觉 `<picture>`、进度条、百分比、阶段、提示、轻量标记、内联轻量判定 |
| `src/yujian/main.js` | 1–2、7、62–150、1377–1380、1387 | `initYujian()` 异步分段；注册 12 个真实任务；`onStage` 记账；首帧渲染后 `first-frame` + `finish()` |
| `src/yujian/world.js` | 1、959–1011 | `buildWorld` 异步分段：terrain/env/gate/sword/backhill/grass/batch/points 逐段 `await waitPaint()` 并 `onStage` 上报 |
| `backhill.html` | 2、235–330、317–331、1133–1176 | `#veil` 新 CSS/HTML（B1 主视觉 + 进度/阶段/提示 + 轻量）；z-index 40→90；传送门 `p-veil` 墨迹底 |
| `src/backhill/main.js` | 1–2、17、64–82、2041–2070、2676–2910、3028–3070、5964–6000、12459–12550 | `bhLoader` 真实进度；`loadPkg/loadHero/loadHeroGear/loadTower/loadActorModel` 逐个 start/complete/fail；manifest/角色/构建阶段/首帧登记；`veil.classList.add('gone')` 前 `finish()` |
| `scripts/test-w7-b5.mjs`（新增） | 全文件 | 零第三方依赖 CDP 验收脚本：25 项断言 × 2 视口 |
| `deliver/W7-B5/capture_w7_b5.py`（新增） | 全文件 | Playwright 证据采集：1440/390/1920 before/after 截图 + 录屏（禁用 SW 保证真实请求） |
| `public/assets/art/w7/*`（12 个） | — | 原样来自 `origin/deliver/W7-B1`，未改字节 |
| `docs/review/w7/B5/*` | — | 证据：before/after 截图、4 段 mp4、6 张 1920、test JSON/log、perf.json、capture JSON |
| `docs/handoff/REPORT_W7-B5.md` | — | 本报告 |

未改：`src/life.js`、`src/settings.js`、`src/save-keys.js`、`src/data_*.js`、`src/yujian/hero.js`、`src/yujian/fx.js`、路由 URL、`lingxu.save.v1` / `lingxu.yujian.v1` 等存档 key、B1 素材、B2/B3/B4 文件。

---

## 5. 怎么验（复跑命令 + 实测结果）

```bash
# 1) 构建（index/scenes/yujian/backhill）
npm run build
node scripts/build-yujian.mjs
node scripts/build-backhill.mjs
node scripts/build-viewer-test.mjs

# 2) W7-B5 专项验收（1440 / 390 各 25 项）
node scripts/test-w7-b5.mjs --viewport 1440x900 --json docs/review/w7/B5/test-w7-b5-1440.json
node scripts/test-w7-b5.mjs --viewport 390x844  --json docs/review/w7/B5/test-w7-b5-390.json

# 3) 证据重采（before 用基线 worktree 构建的 dist）
python3 deliver/W7-B5/capture_w7_b5.py --dist /workspace/baseline/dist --mode before --out docs/review/w7/B5/before
python3 deliver/W7-B5/capture_w7_b5.py --dist dist --mode after --out docs/review/w7/B5/after
python3 deliver/W7-B5/capture_w7_b5.py --dist dist --mode after --out docs/review/w7/B5/after-1920 --viewports 1920x1080 --no-video
```

实测：

| 命令/项 | 结果 | 证据 |
|---|---|---|
| `test-w7-b5.mjs` 1440×900 | **25 PASS / 0 FAIL** | `docs/review/w7/B5/test-w7-b5-1440.{json,log}` |
| `test-w7-b5.mjs` 390×844 | **25 PASS / 0 FAIL** | `docs/review/w7/B5/test-w7-b5-390.{json,log}` |
| 到站过场时长 | 760ms（轻量 320ms / 减少动效 0ms） | 同上（`duration=760/320/0`） |
| 场景过场实际时长 | 760ms（≤1200ms） | 同上（`endedAt-startedAt=760ms`） |
| 场景过场跳过 | Esc 后 18–21ms 收束 | 同上 |
| 真实进度反例 | 未 complete：480ms 保持 50%；complete 后 100% | 同上 |
| 云游加载 | 12/12 任务真实完成；进度单调不倒退；`loadMs=16100ms`（软件渲染） | `perf.json`、`test-*.json` |
| 后山加载 | 16/16 任务完成（含 7 角色 + 3 构建阶段）；无 JS 异常 | `test-*.json` |
| 主游戏首屏 | 5/5 任务完成；加载页 405ms（loader 211ms） | `perf.json`、`test-*.json` |
| 页面异常 | before/after 全部 `pageErrors=[] consoleErrors=[]` | `before/capture-before.json`、`after/capture-after.json` |

> 性能口径说明：本机无 GPU，Chromium 走 ANGLE SwiftShader，云游首帧 16.1s、FPS≈1.6 与 J-00 报告同源（`REPORT_J-00` 已标 BLOCKED）；不能代表真机 1440 GPU 的 ≤2.5s / ≥45FPS，需 lead 在真机复测。

---

## 6. 证据清单（`docs/review/w7/B5/`）

- `before/`：`1440-00-title.png`、`1440-02-yujian-loading.png`、`1440-03-backhill-loading.png`、`1440-04-scenes-transition-fog.png`、`1440-05-yujian-lite.png`；`390-*` 同组；`before/videos/1440-before.mp4`、`390-before.mp4`；`capture-before.json`
- `after/`：`1440-01-title-transition-yujian.png`、`1440-02-yujian-loading.png`、`1440-03-backhill-loading.png`、`1440-04-scenes-boot-loading.png`、`1440-05-scenes-transition-ink.png`、`1440-06-yujian-lite.png`；`390-*` 同组；`after/videos/1440-after.mp4`（41.3s）、`390-after.mp4`（27.2s）；`capture-after.json`
- `after-1920/`：`1920-01-title-transition-yujian.png` … `1920-06-yujian-lite.png`（6 张 1920×1080）
- `test-w7-b5-1440.json/.log`、`test-w7-b5-390.json/.log`
- `perf.json`
- `deliver/W7-B5/`：`REPORT_W7-B5.md`、`capture_w7_b5.py`、`test-w7-b5.mjs`、`result.json`、`SHA256SUMS.txt`、`HANDOFF.txt`

---

## 7. 边界与未做

- 未 push `integration` / `main`，未 force，未改路由 URL 与任何存档 key；交付仅推 `deliver/W7-B5`（或按 lead 指示 bundle）。
- 未改 B1 素材；未做 B2/B3/B4；未新增依赖；未改 `src/life.js` 与内容数据。
- 未改云游 J-00 三机位构图/光照/雾/粒子/色调与 FPS 优化（见 §0 待 lead 确认）；未改 `shijing.html` 五景画质（B6）。
- `capture_w7_b5.py` 的 before 截图通过 `ABORT_RULES` 暂停入口脚本以稳定截取旧加载页（不改变应用行为；仅证据采集脚本内部使用）。
- 证据中 1920 截图与 after 录屏为真实 Chromium 截图/录屏；软件渲染下云游 WebGL 首帧慢，加载页中段截图用测试用 rAF 冻结定帧（不改业务代码）。
