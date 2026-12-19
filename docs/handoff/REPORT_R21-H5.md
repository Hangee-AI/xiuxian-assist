结论：部分 PASS（W8-J1 / W8-J2 与 H4 新 tip `bb39dca` 已并入 `deliver/R21-H5`，三次 merge 均 0 冲突；J1/J2 双视口复走与录屏通过，门禁仍 **29 绿 / 1 红**（仅 `test-w7-j00` 基线注释顺序、`test-proving` 不存在）；H4 把 petal3d 纳入发布链后 `release:check` **71 PASS / 0 FAIL**（含发布树同时含 petal3d.html/petal3d.js/yujian.html 与非空断言），`build:all` exit 0 且 `dist/petal3d.html` 32,559 B / `dist/petal3d.js` 1,580,532 B 非空；清单 dry-run 见 §11。详见 §10 J1/J2 合入、§11 H4 补 petal3d 发布链合入；§12 已完成 W8-J3/J4 合入与复验：两次 0 冲突，包体 1623 KB，`release:check` 仍 71 PASS / 0 FAIL，双视口云游全链录屏完成，SwiftShader 墙钟问题仍未解决、待真机复测）

# REPORT_R21-H5 · 灵墟 1.0-rc.3 候选 · H5 构建 + 全路径走查 + 新旧对照册

> 日期：2026-12-19 · 分支：`deliver/R21-H5`（基于 `main` `d5fd84d`，未改版本号，仍 `1.0.0-rc.2`）
> 范围：只合并 `deliver/R21-H1` → `H2` → `H3` → `H4`、构建、门禁、走查、对照册与证据；**未发布、未碰线上、未动 `main` / `lingxu/integration`、未 force、未改源码（除合并）**。

## 1. 合并结果（每卡 SHA / 冲突 / 语义核对）

基线：`main` = `d5fd84d`；`git fetch origin --tags` 后新建 `deliver/R21-H5`。按卡面顺序执行 `git merge --no-ff`。

| 顺序 | 卡片 | 分支 tip SHA | 合并提交 | 冲突 | 说明 |
|---|---|---|---|---|---|
| 1 | H1 场景回旧 | `9425738baa43417068cc4cb67c5ebbebb0d70ed0`（`9425738`） | `26eed85`（父：`d5fd84d` + `9425738`） | **0** | 自动合并；`src/scenes.js` 12 场景旧图 + `release-check` 场景断言保留 |
| 2 | H2 标题定 A | `efbe0b10ad20d8cea0fe31fad5b8b39a22dfb586`（`efbe0b1`） | `ce63324`（父：`26eed85` + `efbe0b1`） | **0** | 自动合并；`index.html` 标题字体系统/本地 OFL 字体保留 |
| 3 | H3 进场 CG 回旧 | `6db8640098cac7794baae503e0c7640773a5c52c`（`6db8640`） | `4c5aba9`（父：`ce63324` + `6db8640`） | **0** | H3 分支已含 H2 的 `a7e8404`；`6db8640` 是 H2 末提交在 H3 提交之上的 cherry-pick。合并基点 `a7e8404`，两侧自动合并，**未重复、未丢 H2 标题改动，也未丢 H3 `pano.js` / `main.js` 改动** |
| 4 | H4 BGM 回旧 + 音效试听页 | `52458cadcc0929bdf733f06d1927b926ddb0b162`（`52458ca`） | `89148b4`（父：`4c5aba9` + `52458ca`） | **0** | 自动合并；H4 音频/发布脚本与 H1/H2 的 `release-check` / 字体同步并存 |

**冲突总数：0 处**（3 次 merge 均由 git 自动解决，无手工解冲突）。
语义双保核对（`git diff <branch> HEAD` 关键文件）：
- `HEAD` 对 H1：`src/scenes.js` 无差异 → H1 场景回旧完整保留。
- `HEAD` 对 H4：`src/bgm.js` / `src/audio.js` / `src/title-theme.js` / `scripts/publish.sh` 无差异 → H4 旧 8 首 BGM、W7 音频下线、发布清单/字体同步完整保留。
- `HEAD` 对 H3：`src/pano.js` / `src/main.js` / `index.html` 无差异 → H3 进场链完整保留（H2 标题样式在 H3 之上）。
- `HEAD` 对 H2：`index.html` 仅 H3 的 2 行差异（`?prologue=1` 等），H2 标题字体系统完整保留。
- 合并后实测入口：`src/main.js:889-904 startFirstRun()` → `panorama.html?first=1`（`?prologue=1` 才回看文字序章）；`src/scenes.js:165-181` 场景旧图；`scripts/publish.sh:23-26` 同时含 `R21_FORBIDDEN_AUDIO` / `R21_REQUIRED_AUDIO` / `R21_FONT_FILES`。
- 版本号：未改，`package.json` 仍 `1.0.0-rc.2`（`release-check` 版本项据此 PASS；rc.3 版本号归 lead 定）。

## 2. 门禁（原文 / 结果）

日志目录：`docs/review/r21/H5/gates/`。

### 2.1 `node --check src/*.js`
- 命令：`node --check src/*.js`；退出码 0，无输出。日志：`gates/node-check.log`（内容 `exit=0`）。

### 2.2 `validate-content`
- 命令：`node scripts/validate-content.mjs`；退出码 0。日志：`gates/validate-content.log`（102 行）。
- 原文末段：
```
   [WARN] EVENTS — 标题重复 2 次：「丹房起火」
   [WARN] LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔（brief 建议 ≥2）
================================================================
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
================================================================
```
- **ERROR = 0**，WARN = 2（既有内容警告，未改内容）。

### 2.3 `release-check`
- 命令：`node scripts/release-check.mjs`；退出码 0；**66 PASS / 0 FAIL**，末行 `全部通过`。日志：`gates/release-check.log`。
- 关键 PASS 原文：
```
PASS scenes.js 场景 img 不再引用 -v3 场景图 · 25 处 img 均为旧图/非场景图
PASS scenes.js 12 场景 img 一一指向旧图 · 12/12 旧图
PASS 被否 W7 音频未被主流程引用 · 3 个主流程文件均无 sfx-* / W7 ogg 引用
PASS pack.mjs 与 publish.sh 禁止音频清单一致（9 个，intro 旁白已放行） · 9 个路径一致；intro-a-full.mp3 / intro-b-full.mp3 不在禁音名单
PASS public 字体与 OFL 许可齐全（4 woff2 + 4 LICENSE） · 8 个文件 / 2086474 B
PASS publish.sh 同步全部标题字体与 OFL 许可到 dist-share 与发布树 · R21_FONT_FILES 覆盖 4 woff2 + 4 LICENSE
PASS 首卡 ≤30s 验收结果（1440/390 两视口） · PASS 10 / FAIL 0 · 1440x900 首卡 ≤30s=19.5s / 390x844 首卡 ≤30s=19.5s
PASS 12 结局（test-endings + 280 世 7 seed 12/12） · 280 世 12/12
PASS 1920×1080 截图数 ≥10 · 35 张（实际 1920×1080，不含 contact-sheet/keyart/watermark）· 目标 ≥10
全部通过
```
- 注：`release-check` 的版本断言为 `1.0.0-rc.2`（未改版本号，按卡要求不动）。

### 2.4 `build:all`
- 命令：`npm run build:all`；退出码 0。日志：`gates/build-all.log`（121 行）。
- 原文关键行：
```
✓ built in 5.02s
✓ 后山秘境构建完成：shijing.js(3786 KB) · dist/shijing.js(2526 KB) · dist/shijing.html(52 KB)
✓ 云游构建完成：yujian.js(1.22 MB) · dist/yujian.js(689 KB) · dist/yujian.html(49 KB)
✓ 共享 chunk 构建：7 入口 + 15 chunk · 共 4.76 MB
W7-K1 slim-dist：
  合计 -35.11 MiB（48.04 -> 12.93 MiB）
```

### 2.5 `test-*`（全部 30 个脚本逐个跑；日志 `gates/tests/`）

> 收敛轮复跑后最终结果为 **29 绿 / 1 红（`test-w7-j00` 基线）**，见 §9；本节保留初轮记录。
- `test-save` → 15 PASS / 0 FAIL（`exit=0`）
- `test-first-hour` → 89 PASS / 0 FAIL；末行「首小时脚本化验收通过（WARN 项按报告口径交 lead 定，不算 FAIL）」
- `test-endings` → 107 PASS / 0 FAIL
- `test-codex` → 80 PASS / 0 FAIL
- **`scripts/test-proving.mjs` 在仓库中不存在**（`ls scripts | grep proving` 无结果，`docs`/`scripts` 无引用）→ 未跑，原因记录在此。
- 汇总（30 个脚本：**23 全绿 / 7 失败**）：

| 脚本 | PASS | FAIL | 结论 |
|---|---:|---:|---|
| test-a22f | 3 | 0 | PASS |
| test-actions | 75 | 0 | PASS |
| test-alchemy-feel | 14 | 0 | PASS |
| test-alchemy | 125 | 0 | PASS |
| test-annual-cards | 43 | 0 | PASS |
| test-breaking-cine | 131 | 4 | **FAIL（基线既有）** |
| test-breaking | 108 | 0 | PASS |
| test-codex | 80 | 0 | PASS |
| test-duel | 199 | 0 | PASS |
| test-economy | 10 | 0 | PASS |
| test-endings | 107 | 0 | PASS |
| test-entry-guides | 30 | 0 | PASS |
| test-fate-flip | 0 | 1（异常） | **FAIL（H3 新流程，旧用例）** |
| test-fates | 87 | 0 | PASS |
| test-first-card | 0 | 1（异常） | **FAIL（H3 新流程，旧用例）** |
| test-first-hour | 89 | 0 | PASS |
| test-goals | 42 | 0 | PASS |
| test-heartdemon | 75 | 0 | PASS |
| test-ledger | 222 | 0 | PASS |
| test-probe-html | 6 | 0 | PASS |
| test-risk | 97 | 0 | PASS |
| test-save | 15 | 0 | PASS |
| test-shijing | 125 | 0 | PASS |
| test-sw-nav | 8 | 2 | **FAIL（H3 新流程，旧用例）** |
| test-title-page | 29 | 2 | **FAIL（H2 字色 + H3 路由，旧用例）** |
| test-w7-b5 | 24 | 1 | **FAIL（两次运行失败项不同，见 §4 P1-3）** |
| test-w7-j00 | 63 | 1 | **FAIL（基线既有）** |
| test-way-fallback | 22 | 0 | PASS |
| test-yujian-duel | 63 | 0 | PASS |
| test-yujian | 39 | 0 | PASS |

失败原文（`gates/tests/*.log`）：
```
FAIL Ⅰ-8 练气→筑基 背景复用既有场景素材 · ./assets/scenes/cave-v3.webp + ./assets/scenes/keyart-v3-a.jpg
FAIL Ⅰ-8 筑基→金丹 背景复用既有场景素材 · ./assets/scenes/tribulation-v3.webp + ./assets/scenes/keyart-v3-c.webp
FAIL Ⅰ-8 金丹→元婴 背景复用既有场景素材 · ./assets/scenes/realm-v3.webp + ./assets/scenes/keyart-v3-c.webp
FAIL Ⅰ-8 元婴→化神 背景复用既有场景素材 · ./assets/scenes/keyart-v3-a.jpg + ./assets/scenes/keyart-v3-c.webp
===== 131 PASS / 4 FAIL =====
```
```
FAIL 运行异常：Error: 1440x900: 首局身份层未出现   (test-fate-flip.mjs:213 / :242)
FAIL 运行异常：Error: not visible: [data-fr-gender] null   (test-first-card.mjs:180 / :242)
FAIL 390 主按钮对比度（深字 + 金底） · rgb(247, 239, 225)
FAIL menu-new 路由不变（scenes?first=1） · http://127.0.0.1:46725/panorama.html?first=1
FAIL 首访等 SW ready 3 秒后点「启航」进入场景页 · ... href=.../panorama.html?first=1&nointro=1 sceneReady=false ...
FAIL 刷新标题页后点「启航」进入场景页 · ... href=.../panorama.html?first=1&nointro=1 sceneReady=false ...
FAIL 场景过场收束且不超过 1.2s 卡面上限 · real=6807ms state={"active":false,...,"duration":760,...}
FAIL yujian.html 顶部 W7-J00 标注
```
基线核对（在 detached worktree `/tmp/repo-main` = `main d5fd84d` 复跑，日志 `gates/baseline-main/`）：
- `test-breaking-cine` 同样 4 FAIL（`131 PASS / 4 FAIL`）。
- `test-w7-j00` 同样 1 FAIL（`yujian.html 顶部 W7-J00 标注`；`yujian.html:2` 是 W7-B5 注释、`:3` 才是 W7-J00，用例 `scripts/test-w7-j00.mjs:112` 要求 W7-J00 紧跟 doctype）。
- `test-w7-b5` 在合并树复跑（`gates/tests/test-w7-b5-rerun.log`）仍 24 PASS / 1 FAIL，但失败项变成 `标题→云游 到站过场出现且带目的地主视觉/题字 · ... duration=760 ... dom=false`（第一次是场景过场 6807ms 超 1.2s 上限）。

## 3. 全路径玩家走查 + 录屏（1920×1080 / 390×844）

- 工具：`docs/review/r21/H5/tools/walkthrough.py`（本地静态服务器服务 `dist/`；Playwright Chromium，`service_workers='block'`；1920×1080 桌面 + 390×844 is_mobile/has_touch 各一套独立上下文）。
- 数据：`docs/review/r21/H5/walkthrough.json`；运行日志：`gates/walkthrough-run.log`。
- 截图：`docs/review/r21/H5/shots/1920x1080/`（36 张）、`docs/review/r21/H5/shots/390x844/`（37 张，含 `27a-yujian-portrait-guard.png`）；两张视口全部像素尺寸正确（1920×1080 / 390×844）。
- 录屏：`videos/flow-1920x1080.mp4` **59.88s**、`videos/flow-390x844.mp4` **46.48s**，均 H.264 + AAC 48kHz 立体声（`ffprobe` 见 `walkthrough.json.videoStreams`）。音轨仅含 intro 段旁白+amb（无头环境无声卡，沿用 H3 的媒体元素采集；BGM 另由音频元素状态与 H4 `bgm-browser.json` 实测）。

### 3.1 主流程（同一录制内完成，标题 → 首卡 → 舆图）
| 节点 | 1920×1080 时间点 | 390×844 时间点 | 证据/状态 |
|---|---:|---:|---|
| 标题页 | 2.60s | 1.50s | `01-title.png`；标题字体命中 `"Lingxu Title A"`、`data-title=A`；标题音频 `bgm-1.mp3`（180 视口）/ `bgm-3.mp3`（390）播放中 |
| 新开一世 → 山门全景点击门槛 | 4.44s | 3.26s | `02-pano-tap.png`；`panorama.html?first=1` |
| intro-a | 12.54s | 6.60s | `03-intro-a.png`；活动音频 `intro-amb.mp3`(vol 0.126) + `intro-a-full.mp3`(vol 0.294) |
| intro-b | 21.62s | 16.15s | `04-intro-b.png`；`intro-a-full` 已暂停，`intro-b-full` + `intro-amb` 播放 |
| intro 结束 → 全景 | 33.39s | 28.35s | `05-pano.png`；三条 intro 音频全部 `paused=true`，`bgm-1.mp3`（390 为 `bgm-3.mp3`）起播（无叠音） |
| 叩门 → 身份层 | 38.60s | 31.12s | `06-identity.png`；`#first-run.on` 出现，标题「灵墟 · 测灵根，择一条路」 |
| 首卡（出身·进门） | 40.42s | 32.15s | `07-first-card.png`；卡头「出身 · 进门 / 十六岁 / 你从哪儿来」，4 个出身选项 |
| 首卡选 1 → 结算 → 命格 → 第一世引导 → 测灵根 | — | — | `08-first-card-done.png`、`09-fate-pick.png`、`10-first-run-next.png`、`11-spirit-panel.png`、`12-spirit-result.png` |
| 舆图 | 58.59s | 45.57s | `13-map.png`；`body=rail-closed on-map`，`#map-dock` 可见，13 个热点全部列出；`#bg-img` 当前源 `sect-map-hi.webp`（naturalWidth 2848） |

主流程 `pageerror=0`、`requestfailed=0`；console 有 5 条 `404`（见 §4 P2-1：dist 旧图 jpg primary 请求，随后 webp 兜底成功）。

### 3.2 十二场景逐个进（`scenes.html?scene=<key>` 深链逐张验证）
实测 `#bg-img` 的 `currentSrc` / `naturalWidth`（两视口完全一致；收敛轮后 4 张旧图主路径直接命中 `.jpg`）：
| 场景 | 加载源 | naturalWidth |
|---|---|---:|
| map | `assets/scenes/sect-map-hi.jpg` | 2848 |
| gate | `assets/scenes/gate-v2.jpg` | 2730 |
| plaza | `assets/scenes/plaza.jpg` | 2048 |
| library | `assets/pano/library.jpg` | 2880 |
| forest | `assets/pano/forest.jpg` | 2880 |
| alchemy | `assets/pano/alchemy.jpg` | 2176 |
| sword | `assets/pano/sword.jpg` | 2880 |
| realm | `assets/pano/realm.jpg` | 2880 |
| tribulation | `assets/scenes/tribulation.jpg` | 2848 |
| fu | `assets/pano/fu.jpg` | 2680 |
| zhen | `assets/pano/zhen.jpg` | 2680 |
| shop | `assets/pano/shop.jpg` | 2680 |

- 截图：`14-map.png` … `25-shop.png`（两视口各 12 张）。
- 舆图热点真实点击：点「宗门广场」→ `panorama.html?pano=plaza`（两视口均命中，`25-map-hotspot-plaza.png`）；按代码 `src/scenes.js:3767-3805`，舆图多数热点先走全景，2D 场景为全景内「案前」/深链落点。

### 3.3 后山 / 云游 / 图鉴（玩家入口）
- 后山：舆图 → `#btn-more` → `#btn-shijing` → `shijing.html?from=scenes#back`；标题 `灵墟 · 后山秘境`，1 个 WebGL canvas，HUD/三界门径/本景文字正常；`26-backhill.png`（两视口）。
- 云游：舆图 → `#btn-more` → `#btn-yujian` → `yujian.html?from=more`；标题 `灵墟 · 云游`，1 个 WebGL canvas；1920 正常（`27-yujian.png`）；390 先弹「请横屏游玩 · 云游」（`27a-yujian-portrait-guard.png`），点「仍要竖屏游玩」后进入（`27-yujian.png`）。
- 图鉴：舆图 → `#btn-more` → `#btn-codex` → `#panel-root.open`，标题「百册 · 跨世图鉴 / 第 1 世 · 旧册 10 类 244 项（去重 190）· 新玩法 6 类 73 项单列」；`28-codex.png`（两视口）。

### 3.4 战斗 / 渡劫 / 结算 → 图鉴（合法演示存档 + 真实 UI）
演示存档由仓库既有 `node docs/review/P-20/tools/make-states.mjs /tmp/lxstates`（`src/life.js` 生成）产出 `mid/trib/ending`，写入 localStorage 后走页面真实 UI：
- **战斗**：`scenes.html?panel=sword`（mid 档，已选断水）→「剑冢 · 断水」面板 → 点「剑冢试剑 · 斗法」→ 卡面斗法 `cardDuelOpen=true`（「剑冢试剑 · 第 1 / 3 回合 · 出招拆招」，胜率 67%，气血 131/131 vs 76/76）；`29-battle-duel.png`（两视口），`pageerror=0`。
- **渡劫**：`scenes.html?panel=tribulation`（trib 档）→ 第一问/第二问/第三问依次作答 →「渡劫台 · 登台」`#dujie` → 点引雷 →「渡劫台 · 雷散」；`30-trib-question.png`、`31-trib-panel.png`、`32-trib-cine.png`、`33-trib-after.png`（两视口），`pageerror=0`。
- **结算**：`scenes.html?scene=map`（ending 档）→ 调 `window.__scene.death()`（`src/scenes.js:10552` 暴露的既有调试入口）→ 心魔三问 `#hq-skip` 跳过 → 结局页「大限 · 雷 / 第 80 年 · 筑基 · 享年 80」`hasFinal=true`；`34-ending.png`（两视口），`pageerror=0`。
- **结算 → 图鉴**：结局页点 `#open-codex-end` →「百册 · 跨世图鉴」打开；`35-codex-from-ending.png`（两视口）。

## 4. 走查 / 门禁发现问题（按 P0 / P1 / P2）

> 以下为初轮发现；收敛轮逐条判定与修复结果见 §9（P1-1 改测试允许 v3、P1-2 改测试、P1-3 稳定化、P2-1/P2-2/P2-4 已修；P2-3/P2-5/P2-6 仍为记录项）。

### P0
- 无（主流程与 12 场景/后山/云游/战斗/渡劫/结算/图鉴均可完成，无 `pageerror`、无断链阻断）。

### P1
1. **`src/break-cine.js` 仍引用 H-03W v3 背景（H1 已知残留）**
   - 位置：`src/break-cine.js:52,71,90,109`（`cave-v3.webp` / `tribulation-v3.webp` / `realm-v3.webp` / `keyart-v3-a.jpg`）。
   - 证据：`test-breaking-cine` 4 项 FAIL（`gates/tests/test-breaking-cine.log`）；`main d5fd84d` 同样 4 FAIL（`gates/baseline-main/test-breaking-cine-main.log`）；`docs/handoff/ASSET-VETO.md` 已记录为遗留；`public/assets/scenes/` 下只有 `*-v3.jpg/png`，`dist` 的 `*-v3.webp` 是 `slim-dist` 生成的，因此 dist 可加载但 dev/public 直连会 404。
   - 影响：破境演出仍展示被用户否决的夜色 v3 画面，与「场景回旧」观感不一致；本轮按「只记录、不改代码」未动。
2. **4 个旧用例未跟随 H2/H3 新流程更新（口径漂移，非线上 bug）**
   - `scripts/test-first-card.mjs:230-242`、`scripts/test-fate-flip.mjs:207-215`：仍假设点「新开一世」直达身份层；H3 后先经 `panorama.html?first=1` 山门全景（`src/main.js:889-904`），故报 `[data-fr-gender] null` / `首局身份层未出现`。
   - `scripts/test-title-page.mjs:313`：仍断言主按钮深字 `rgb(27,20,10)`，H2 已改暖白 `rgb(247,239,225)`（`index.html` H2 段落）；`:360-372` 仍断言 `menu-new` → `scenes?first=1`，H3 后为 `panorama.html?first=1`。
   - `scripts/test-sw-nav.mjs:219-225`（及 249/278 附近）：仍断言点「启航」后 `sceneReady=true` 在 scenes 页；H3 后落 `panorama.html?first=1&nointro=1`，故 2 FAIL。
   - 建议：由 lead 定「更新旧用例到新流程/新标题」或「保留旧用例作为历史回归」；本轮未改测试。
3. **`test-w7-b5` 过场验收连续两次失败且失败项不同**
   - 第 1 次（`gates/tests/test-w7-b5.log`）：`场景过场收束且不超过 1.2s 卡面上限 · real=6807ms state={duration:760,...}`。
   - 第 2 次（`gates/tests/test-w7-b5-rerun.log`）：`标题→云游 到站过场出现且带目的地主视觉/题字 · ... duration=760 ... dom=false`。
   - 位置：`scripts/test-w7-b5.mjs:246,309`。需 lead 在真机/空闲环境复测是否为无头采样竞态，或确认 W7-B5 过场真实超时。

### P2
1. **dist 后 4 个场景首次加载各发 1 次 404（fallback 生效，视觉正常）**
   - 位置：`src/scenes.js:156-158 sceneArtMeta()` 以 `sc.img`（旧 jpg）为 primary、`sc.oldImg`（webp）为 fallback；`:165-181,202,249` 的 `map/gate/plaza/tribulation` 在 `slim-dist` 后 jpg 已被删除。
   - 实测（`gates/scenes-404-probe.txt`）：
```
map bad= ['scenes/sect-map-hi.jpg'] current= scenes/sect-map-hi.webp
gate bad= ['scenes/gate-v2.jpg'] current= scenes/gate-v2.webp
plaza bad= ['scenes/plaza.jpg'] current= scenes/plaza.webp
tribulation bad= ['scenes/tribulation.jpg'] current= scenes/tribulation.webp
```
   - 影响：每次进入 4 场景多一次 404 往返 + console 噪音；建议后续让 primary 在 dist 直接命中 webp（或 slim 保留 jpg）。本轮未改。
2. **390×844 首卡卡头被场景引子 toast 压住**
   - `shots/390x844/07-first-card.png`：「山门石阶没入雾里。你抬头，只剩一个『墟』字还在匾上。」toast 压在卡头「你从哪儿来」上方（1920 同 toast 在卡外上方，不遮挡）。建议窄屏限制 toast 位置/层级。
3. **390×844 舆图首屏信息叠加较密**
   - `shots/390x844/13-map.png`：本世目标卡 + 「第一段·前三年」弹层 + 云游旁白同时出现，遮挡舆图主体；实测 `scrollWidth=390`、无横向溢出（`gates/overflow-390.txt`），「更多」按钮完整可见（right=378）。属体验优化项，非阻断。
4. **结算页仍显示「本世目标」HUD**
   - `shots/1920x1080/34-ending.png`、`shots/390x844/34-ending.png`：结局/大限面板上方仍保留本世目标条，不遮挡主文本但层级略抢；可后续在结算态隐藏 HUD。
5. **`test-w7-j00` 基线失败：注释顺序**
   - `yujian.html:2-3` 顶部为 W7-B5 注释在前、W7-J00 在后，`scripts/test-w7-j00.mjs:112` 要求 W7-J00 紧跟 doctype；`main` 同样失败（已复跑确认）。仅注释/用例顺序问题。
6. **`scripts/test-proving.mjs` 缺失**
   - 仓库无此脚本（也无引用）；卡面点名的 `test-proving` 未能执行，需 lead 确认是否已改名/合并到 `test-proving` 之外的脚本。

## 5. 对照册索引（六组三栏）

- 目录：`docs/review/r21/H5/compare/`
  - 文字版：`compare/README.md`
  - 可浏览版（三栏网格 + 图片）：`compare/index.html`
- 六组：
  1. 场景背景（旧图素材/FIXPLAN ↔ rc.2 v3 `W5-VF2/vf2-05-scene-hud-1440.png` ↔ H5 12 场景实机）
  2. 标题页（P-20 v0.3.0 ↔ `ui2/final-01-title.png` ↔ H5 01-title 1920/390）
  3. 开场 CG（历史归档 `docs/review/shots/04–07` ↔ FIXPLAN §1.2/W7-A1 文字序章 ↔ H5 02–05 + 录屏）
  4. BGM/音效（FIXPLAN §1.3/§2 + H4 报告 ↔ W7 5 ogg + 24 sfx 描述 ↔ H4 bgm-browser / sfx-coverage + H5 音频实测 + 试听页截图）
  5. 后山（P-20 v0.3.0 ↔ `ui2/final2-shijing-back.png` ↔ H5 26-backhill；J1 未合入）
  6. 云游（`shots/old-petal3d.png` ↔ `yujian/01-gate.png` ↔ H5 27-yujian + 27a 竖屏提示；J2 未合入）
- 所有旧版缺口均写明「无实机素材，以 XX 为据」，未编造截图；已校验 `compare/index.html` 25 个 `<img>` 与 `compare/README.md` 14 个图片链接均存在。

## 6. 仍需 lead 定的事项

1. **旧用例口径**：`test-first-card` / `test-fate-flip` / `test-title-page` / `test-sw-nav` 是否更新到 H2 标题字色 + H3 山门全景首局流程（当前 6 项 FAIL，均非产品阻断）。
2. **`test-w7-b5`**：两次失败项不同（6807ms 超时 / 过场 DOM 采样 false），是否认定为无头竞态或需回修 W7-B5 过场。
3. ~~`src/break-cine.js` v3 残留~~ → **已由用户裁决解决（§9.1）**：v3 可作事件 CG/画廊/商店图，破境引用属允许用途；测试已按口径重写，代码不需改。
4. ~~dist 4 场景 404~~ → **收敛轮已修（§9.2）**：`slim-dist` 保留 4 张主图 JPG（仍产 WebP 兜底），重跑后 12 场景 0 个 404。
5. **`test-w7-j00` / `test-proving`**（仍待 lead 定）：`test-w7-j00` 为基线注释顺序问题（main 同失败，不硬改，修法见 §9.1）；缺失的 `test-proving` 请确认是改名还是漏提交。
6. **版本号**：仍 `1.0.0-rc.2`（按卡未改）；`THIRD_PARTY_LICENSES` / `app-version.json` / `release-check` 版本断言均随之为 rc.2，rc.3 定版时机与版本号归 lead。
7. **H4 遗留项延续**：`verify-rights-ledger` 基线失败、`title-theme.js` 适配层是否删、12 条新音效候选未接入线上、8 首 BGM + 2 条旁白授权待用户确认 —— 均见 `docs/handoff/REPORT_R21-H4.md` §6。
8. **发布**：本轮**未跑 `publish.sh`、未部署、未改线上、未动 main/integration**；是否用本分支出 rc.3 包由 lead 决定。

## 7. 待 J1 / J2 合入后复走项

> **J1 / J2 已于 §10 合入并完成双视口复走与录屏**；本节保留初轮清单，J3 / J4 的待复走项见 §10.6。

- **J1 后山**（`shijing.html`）：
  - 复拍 `26-backhill.png` 1920/390，核对山坳/心渊/雾林/烬灯/深处五景与对照册第 5 组；
  - 复核 3D 首帧/加载耗时、WebGL 无报错、双视口 HUD 与触控摇杆；
  - 若 J1 改 `shijing.html` 压缩/构建，复跑 `test-shijing` 与 `build:all`。
- **J2 云游**（`yujian.html`）：
  - 复拍 `27-yujian.png` / `27a-yujian-portrait-guard.png`，核对三机位、见闻 0/6、九剑 HUD；
  - 复核 390×844 横屏提示与「仍要竖屏游玩」后的实际操作、HUD 是否拥挤/遮挡；
  - 复跑 `test-yujian` / `test-yujian-duel` / `test-w7-j00` / `test-w7-b5`（过场与标注）。

## 8. 交付物清单
- 合并树分支：`deliver/R21-H5`（4 个 merge commit：`26eed85` / `ce63324` / `4c5aba9` / `89148b4`；初轮源码无额外改动，收敛轮改动见 §9）。
- 报告：`docs/handoff/REPORT_R21-H5.md`（本文件）。
- 走查：`docs/review/r21/H5/tools/walkthrough.py`、`walkthrough.json`、`shots/{1920x1080,390x844}/`、`videos/flow-*.mp4`。
- 门禁日志：`docs/review/r21/H5/gates/`（初轮）；收敛轮：`docs/review/r21/H5/gates/convergence/`（`node-check.log`、`validate-content.log`、`release-check.log`、`build-all.log`、`tests/`、`test-summary.txt`、`scenes-404-probe.txt`、`w7b5-stress.log`、`walkthrough-run.log`）。
- 收敛前后截图：`docs/review/r21/H5/convergence/`（首卡 390、结算 1920/390 的 before/after）。
- 对照册：`docs/review/r21/H5/compare/README.md`、`compare/index.html`。
- 推送：见 `docs/review/r21/H5/gates/git-push.txt`（初轮留档；收敛轮推送后更新）；仅 `deliver/R21-H5`，未 force。

## 9. 收敛轮（R-21 H5 · 问题收敛与复跑）

> 原则：行为确实是用户批准的新行为 → 改测试；行为确实错了 → 改代码；基线问题写明并给修法、不硬改。**未改版本号、未动 main、未放宽断言或删测试**。

### 9.1 7 个失败 test 逐条判定

| 测试 | 判定 | 定性 / 根因 | 改动 | 复跑结果 |
|---|---|---|---|---|
| `test-breaking-cine`（初轮 4 FAIL） | **改测试** | 用户裁决：H-03 `*-v3` 可作事件 CG / 画廊 / 商店图，仅「场景背景」禁用；`src/break-cine.js:52,71,90,109` 的破境演出属事件 CG 允许用途，代码不改 | `scripts/test-breaking-cine.mjs` Ⅰ-8 改为校验破境背景为本地 `assets/scenes\|pano` 既有素材（允许 v3/webp）；新增 Ⅰ-9 校验 `src/scenes.js` 的 `img:` 声明 0 处 `-v3`（守住场景背景禁用口径） | **exit 0 · 136 PASS / 0 FAIL** |
| `test-first-card` | **改测试** | 旧断言仍按 rc.2 直跳首局身份层；H3 批准流程为 标题→`panorama.html?first=1`→叩门→`scenes.html?first=1`，非回归（H5 走查实机通过） | `scripts/test-first-card.mjs:224-238` 改用标题页支持的 `?nointro=1` 跳过入场视频，进入全景后从山门 `observe(gate)` 叩门，再等首局身份层；计时口径同步改为「标题→山门全景→首局身份层」 | **exit 0 · PASS 10 / FAIL 0** |
| `test-fate-flip` | **改测试** | 同上：H3 新开场链未同步到旧用例（非回归） | `scripts/test-fate-flip.mjs:196-217` 同改 `?nointro=1` → 山门叩门 → 首局身份层；命格翻牌断言未放宽 | **exit 0 · PASS 31 / FAIL 0** |
| `test-title-page`（2 FAIL） | **改测试** | ① H2 用户选定 A：主按钮为暖白字 `rgb(247,239,225)` + 暗金渐层底，旧断言仍按「深字 `rgb(27,20,10)` + 金底」；② H3 批准 `menu-new` 入口改 `panorama.html?first=1`，旧断言仍要 `scenes?first=1` | `scripts/test-title-page.mjs:313` 改为校验 H2 定稿 A 字色/渐层底；`:358-374` 入口路由表 `menu-new` 期望改 `panorama`，标题同步为「入口路由正确」 | **exit 0 · PASS 31 / FAIL 0** |
| `test-sw-nav`（2 FAIL） | **改测试** | SW 用例旧断言点「启航」后直接 `scenes` 且 `__scene` ready；H3 批准先落 `panorama.html?first=1&nointro=1`（离线缓存含 panorama，非回归） | `scripts/test-sw-nav.mjs:217-228` 新增 `enterFromPano()`（等 panorama+`__pano` → `observe(gate)` 叩门）；`:274-303` 两次「启航」改验「经山门全景进入场景页」 | **exit 0 · 10 PASS / 0 FAIL**（308 重定向 22 次） |
| `test-w7-b5`（初轮两次失败项不同） | **改测试（稳定化，不加 retry、不降断言）** | 两个独立根因：① **DOM 采样竞态**：过场仅 760ms，旧测试 `sleep(180)` 后分两次 CDP evaluate 分别读 state 和 DOM，慢机时第二次采样落在收束后 → `dom=false`；② **无头定时器节流**：测试 Chrome 未关后台/遮挡节流，760ms `setTimeout` 偶发被拖到 `6807ms` → `real>1200ms`（本地 8 次连切压测均 760–764ms，`gates/convergence/w7b5-stress.log`） | ① 标题→云游 / 轻量过场改为在 `lx:transition-start` 事件内**原子快照** state+DOM；场景过场同样事件采样 DOM，并在页内用 Promise 等 `done`（不再 CDP 轮询）；触发前等两帧主线程空闲；② Chrome 启动加 `--disable-background-timer-throttling` / `--disable-backgrounding-occluded-windows` / `--disable-renderer-backgrounding` | **exit 0 · 25 PASS / 0 FAIL**；`real=760ms` |
| `test-w7-j00`（main 同样失败） | **基线问题（不改，写明修法）** | `main d5fd84d` 复跑同样 63 PASS/1 FAIL（`gates/baseline-main/test-w7-j00-main.log`）。原因：`yujian.html:2` 为 W7-B5 注释、`:3` 才是 W7-J00，而 `scripts/test-w7-j00.mjs:112` 要求 W7-J00 紧跟 doctype（W7-B5 注释先插入造成基线漂移） | **未硬改**。修法（lead 选一）：a) 将 `yujian.html` 第 2-3 行注释顺序对调（W7-J00 在前）后复跑；b) 用例改为在文件顶部注释块中匹配 W7-J00（允许其他触碰注释在其前）。本轮仍红，日志 `gates/convergence/tests/test-w7-j00.log` | **exit 1 · 63 PASS / 1 FAIL（基线，保留）** |
| `scripts/test-proving.mjs` 不存在 | **基线缺失（写明修法）** | 仓库无此脚本、无任何引用（`ls scripts` / 全局 grep 均无） | **未新建/未改名**。修法：由 lead 确认原口径（是否已并入 `test-proving` 之外的 `test-fates`/`test-goals` 等），补脚本或更新验收卡点名。本轮未跑并记录原因 | 未执行（脚本不存在） |

### 9.2 P1 / P2 问题收敛

| 问题 | 根因 | 改动 | 验证 |
|---|---|---|---|
| dist 4 张旧图 primary `.jpg` 404（map/gate/plaza/tribulation） | 非大小写/发布清单命名：`slim-dist` 把 `assets/scenes/*.jpg` 全转 WebP 并删原 JPG，而 `src/scenes.js` 的 primary 仍是 `.jpg`（`.webp` 只作 oldImg 兜底）→ 首次进场景必发一次 404 | `scripts/slim-dist.py` 新增 `KEEP_ORIG_SCENE_JPG = {gate-v2.jpg, plaza.jpg, sect-map-hi.jpg, tribulation.jpg}`，转换时保留原 JPG（仍产出 WebP 兜底），不改 `scenes.js` 发布语义 | 重跑 `build:all` 后探针 `gates/convergence/scenes-404-probe.txt`：12 场景 **bad=[]**（0 个 404），currentSrc 4 张为旧 `.jpg`、其余 `pano/*.jpg`，naturalWidth 正常；最终走查两视口 `consoleErrors=0` |
| 390×844 首卡 toast 压住卡头 | 山门场景先渲染时触发 `SCENE_INTRO` toast（`src/scenes.js:3543`），随后才挂 `body.first-run`，toast 残留到首卡（1800–2600ms）压住「你从哪儿来」 | `src/scenes.js`：`_openFirstRun()` 进入首局时清掉当前 toast；`showEventCard()` 在 `body.first-run` 下再清一次（不影响身份层「先定下你是谁」提示，其他 toast 未隐藏） | 重跑走查，`shots/390x844/07-first-card.png` 卡头无遮挡；前后对照 `convergence/first-card-390-{before,after}.png` |
| 结算页仍显示「本世目标」HUD | `updateLifeGoalBar()` 把 `.lx-final` 结算面板当成普通 `.ev-panel`（`evOpen=true`）而显示；`showDeath()` / `showDeparture()` 打开面板后又未调用刷新 | `src/scenes.js`：`updateLifeGoalBar()` 增加 `finalOpen` 排除 `.lx-final`；`showDeparture()` / `showDeath()` 在 `panelRoot.classList.add('open')` 后调用 `updateLifeGoalBar()`；`scenes.html:4390` 增加 `body:has(#panel-root.open .lx-final) #life-goal` 隐藏兜底 | 重跑走查，`shots/1920x1080/34-ending.png` 与 `shots/390x844/34-ending.png` 均无本世目标条；前后对照 `convergence/ending-{1920,390}-{before,after}.png` |
| 走查脚本 `networkidle` 偶发 30s 超时（收敛轮复跑时暴露） | 标题页随机起播的 BGM 是 media 长连接，`networkidle` 偶发永不到达（探针 5 次出现 1 次 `active=media bgm-2.mp3`） | `docs/review/r21/H5/tools/walkthrough.py:231` 改为 `wait_until='load'` + 等 `document.readyState==='complete' && .intro-title` + `document.fonts.ready`；并收紧舆图前等待使录屏回到 30–60s | 复跑全量走查成功：1920 录屏 **59.68s**、390 录屏 **44.76s**；两视口 errors=0、consoleErrors=0 |

### 9.3 收敛轮门禁复跑（日志 `docs/review/r21/H5/gates/convergence/`）
- `node --check src/*.js`：exit 0（`node-check.log`）
- `validate-content`：**ERROR 0 · WARN 2**，exit 0（`validate-content.log`）
- `release-check`：**66 PASS / 0 FAIL**，`全部通过`，exit 0（`release-check.log`）
- `build:all`：exit 0（`build-all.log`；dist 保留 4 张旧图 JPG + WebP 兜底，`pano` 等其余不变）
- `test-*`：**29 绿 / 1 红**（`test-summary.txt` + `tests/*.log`）：
  - 全绿（29）：test-a22f 3、test-actions 75、test-alchemy 125、test-alchemy-feel 14、test-annual-cards 43、test-breaking 108、test-breaking-cine 136、test-codex 80、test-duel 199、test-economy 10、test-endings 107、test-entry-guides 30、test-fate-flip 31、test-fates 87、test-first-card 10、test-first-hour 89、test-goals 42、test-heartdemon 75、test-ledger 222、test-probe-html 6、test-risk 97、test-save 15、test-shijing 125、test-sw-nav 10、test-title-page 31、test-w7-b5 25、test-way-fallback 22、test-yujian 39、test-yujian-duel 63
  - 仍红（1）：`test-w7-j00` exit 1（63 PASS / 1 FAIL：`yujian.html 顶部 W7-J00 标注`，基线问题，见 §9.1）
  - 未执行：`scripts/test-proving.mjs` 不存在（基线缺失，见 §9.1）
- 最终走查（`gates/convergence/walkthrough-run.log`、`walkthrough.json`）：1920×1080 录屏 59.68s / 390×844 44.76s；firstCard 40.74s / 31.10s；map 58.34s / 43.88s；12 场景 `currentSrc` 均为主图 `.jpg` 且 naturalWidth 正常；后山/云游/图鉴/斗法/渡劫/大限结算全部命中；`errors=0`、`consoleErrors=0`（390 `requestFailed` 2 条为翻页中断的 `bgm-6.mp3 net::ERR_ABORTED`，文件在 dist 且正常可播，非 404）。
- 对照册已同步收敛后口径（4 场景 primary `.jpg` + WebP 兜底，404=0）。

## 10. J1/J2 合入（后山五景 + 云游回风回原）

> 基线：`deliver/R21-H5` = `d99878c`。合入完成后未发布、未动 `main`、未改版本号（仍 `1.0.0-rc.2`）。

### 10.1 合并结果（SHA / 冲突逐处）

| 顺序 | 分支 | tip SHA | 合并提交 | 冲突 | 说明与语义核对 |
|---|---|---|---|---|---|
| 1 | `origin/deliver/W8-J1` | `6308ae321ef3b66532c67a7fae08308009d4ccbf`（`6308ae3`） | `ce00d34` | **0 处** | J1 仅改 `shijing.html` / `src/shijing.js` / `src/shijing/backmount.js` + `docs/review/r21/J1/**` + `REPORT_W8-J1.md`，与 H5 已有改动无文件交集，自动合并。`git diff origin/deliver/W8-J1 HEAD -- shijing.html src/shijing.js src/shijing/backmount.js` 为空；HEAD 相对 J1 仅多出 H5 其余文件，J1 五景机位/前景遮挡/景深层完整保留 |
| 2 | `origin/deliver/W8-J2` | `4d7d261c302fcf16767515ce97254a402352bb35`（`4d7d261`） | `fa8073b` | **0 处** | J2 从 H1 基线（`9425738`）拉出并自带 H2/H3 提交；H5 侧 H2/H3 同源，git 三方自动合并。核对：`git diff origin/deliver/W8-J2 HEAD -- src/main.js index.html yujian.html src/petal3d/main.js` 为空；`src/scenes.js` 仅多出 H5 收敛轮 13 行（`finalOpen` / 首卡清 toast / `showEventDeath` 后 `updateLifeGoalBar`），即 **J2 入口+单记账 与 H5 收敛修复两边都保留**；HEAD 相对 J2 还含 H4 音频/发布脚本与 H5 文档/测试 |
| - | 遗留冲突 | - | - | **0 处** | 两次 merge 自动完成，无手工解冲突；无重复提交丢失 |

**合入配套修复（非冲突，单独列出）**：
1. `package.json:31`：`build:all` 增加 `npm run build:petal3d`。原因：J2 交付了 `petal3d.html` 与 `scripts/build-petal3d.mjs`，但未接进 `build:all`；不改则 `build:all` 后 `dist/petal3d.html`/`dist/petal3d.js` 不存在，标题→云游 404。改后 `build:all` 产出 `dist/petal3d.html + dist/petal3d.js (1543 KB)`，`dist/petal.html` 跳转页也同步生成。
2. `sw.js:8,18,33,213`：`CACHE_VERSION` v5→v6；`CORE_PAGES` 加 `./petal3d.html`、`CORE_ASSETS` 加 `./petal3d.js`、离线前缀加 `petal3d`。原因：J2 未改 SW；不补则离线直进云游会落回 index（`test-sw-nav` 实测 `title=灵墟 · 仙途`）。
3. 旧用例按 J2 已批准入口更新（不改业务代码、不放宽断言）：
   - `scripts/test-title-page.mjs:360`：`menu-yujian` 期望路由 `yujian` → `petal3d`（`petal3d.html?from=index`）。
   - `scripts/test-sw-nav.mjs:363`：离线云游入口改验 `/petal3d.html?from=index`（title 含「风回原」或 `#game`），并新增 `/yujian.html?from=index` 旧入口离线跳风回原一项（11 PASS）。
   - `scripts/test-w7-b5.mjs:271-280,379`：标题→云游到站改验落 `petal3d.html`（J2 主入口）；保留原 W7-B5 云游加载页 B1 主视觉/真实进度全部断言，改为直开留档页 `yujian.html?raw=1`（轻量版同理 `?raw=1&lite=1`）。
4. `docs/review/r21/H5/tools/j1j2_walk.py`：新增 J1/J2 双视口复走与录屏脚本（见 §10.2/10.3）。

### 10.2 J1 后山复走（`scenes → 后山 → 五景 → 观景笺 → 回舆图 → 重进`）

证据：`docs/review/r21/H5/j1j2/j1j2-walk.json`、`shots/{1920x1080,390x844}/j1-*`、`videos/j1-shijing-{1920x1080,390x844}.mp4`、`gates/j1j2/walk-j1-*.log`；种子档 `/tmp/lxstates/mid.json` 并清掉旧 `life.obs` 以走首次观景。全程 `errors=0`、`consoleErrors=0`、`httpErrors=0`。

| 项 | 1920×1080（high） | 390×844（mid） |
|---|---|---|
| 路径 | `scenes.html?scene=map` → 更多 → 后山秘境 → `shijing.html?from=scenes#back` | 同左 |
| 五景切换 | back → abyss → grove → burn → deep 全部命中（`state.scene` 逐个匹配；各景可见标签数 4/4/4/4/4） | 同左（可见标签数随取景 2/2/4/1/4；五景均正常渲染） |
| 初始进度 | `0/20`（`__shijing.pointIds.length=20`，5 景） | `0/20` |
| 观景笺 | 点 `sj_back_1` 标签 → 自动走近 → 卡片「三界门径 · 三道门」；note「入账道行 +2 · 药 +1　已记入命簿。」 | 同左 |
| 首次入账 | `got 0→1`，`merit 120→122`，`dao 178→180`，`year 34` 不变；`life.obs={'sj_back_1':34}` | 同左 |
| 观景录 | 5 景分组、20 行，`已观 1 / 20` | 同左 |
| 回舆图 | 点「回舆图」→ `scenes.html?scene=map` | 同左 |
| 重进验存档 | 再进后山：`got=1/20`、`merit=122`、`dao=180`、`year=34`；`life.obs` 仍 `{'sj_back_1':34}` → **persisted=True** | **persisted=True**（同值） |
| 录屏 | `j1-shijing-1920x1080.mp4`：55.0s（原始 469.12s，**8.53×** 加速：SwiftShader 每切一景约 40s；报告注明倍速） | `j1-shijing-390x844.mp4`：55.0s（原始 234.48s，**4.26×** 加速） |
| 截图 | `j1-01-scenes-map.png`（视频覆盖其余节点；五景 1920 实机另见 J1 交付 `docs/review/r21/J1/shots/1920/`） | `j1-01`…`j1-07`（含五景 5 张、观景笺、观景录、回舆图、重进） |

### 10.3 J2 云游复走（`标题 → 云游 → 风回原 → 飞行 → 落风 → 见闻入账`）

证据：同目录 `j2-*` 截图、`videos/j2-petal3d-{1920x1080,390x844}.mp4`、`gates/j1j2/walk-j2-*.log`。种子档 mid + 预置本周 petal 已取 `20/3/4/1`（离周上限 `24/4/6/2` 只差 `4/1/2/1`），待领清零。全程 `errors=0`、`consoleErrors=0`、`httpErrors=0`。测试脚本仅在 petal3d 页用 init hook 暴露 `debug` 钩子以确定性触发风物/洞天/里程（真实入口 URL 仍为 `petal3d.html?from=index`），风物/落风仍走真实按钮与键盘（`#btn-start`、空格/↑、`Q`、`#btn-home`）。

| 项 | 1920×1080 | 390×844 |
|---|---|---|
| 标题 → 云游 | 点 `#menu-yujian` → 到站过场 → `petal3d.html?from=index` | 同左 |
| 风回原就绪 | `petalReady=true`（`40.13s`，软件渲染） | `petalReady=true`（`49.40s`） |
| 飞行 | `#btn-start` 进入 fly（`mode=fly`）；空格借风/↑抬升；实测 `petals=360`、`mile=323`、`eggs=['cliff']`、`realms=3`、余息 39 | `mode=fly`；`petals=360`、`mile=326`、`eggs=['cliff']`、`realms=3`、余息 65 |
| 落风结算 | 按 `Q` →「风停的时候」：`灵石 +4 / 药材 +2 / 悟 +1 / 符 +1`；本周栏「灵石 24/24 · 悟 4/4 · 药材 6/6 · 符 2/2（到顶了，多出来的留在风里）」 | 同左（数值完全一致） |
| 落风写账 | `lingxu.petal.reward.v1`：`earned={24,4,6,2}`、`pending={lingshi:4,wu:1,herb:2,charm:1}`（周上限封顶） | 同左 |
| 见闻入账 | `#btn-home` 回标题 → 进 `scenes.html?scene=map`：`pending` 清零、`earned` 仍封顶；存档 `lingshi 26→30(+4)`、`herb 5→7(+2)`、`charm 1→2(+1)`、`wu 12→14(+2，其中 +1 来自 petal pending，另 +1 为同次进主游戏触发的「第2幕·内门」剧情行)`；编年史写入「你在风回原上飞了一趟，带回来：灵石 +4，药材 +2，符 +1，悟 +1。」与「风回原见闻：断崖剑痕。」；`lingxu.yujian.v1 = null`（不产生旧云游键） | 同左（完全一致） |
| 不双记账 | 刷新 `scenes.html?scene=map`：资源仍 `30/14/7/2`、`pending={0,0,0,0}`、`earned` 仍 `24/4/6/2`，未重复领取 | 同左 |
| 录屏 | `j2-petal3d-1920x1080.mp4`：55.0s（原始 177.76s，**3.23×** 加速） | `j2-petal3d-390x844.mp4`：55.0s（原始 104.12s，**1.89×** 加速） |
| 截图 | `j2-01-title / 02-start / 04-end / 06-scenes-claimed / 07-reload-no-double`（飞行截图见 J2 交付 `docs/review/r21/J2/shots/1920/petal3d-fly-1920.png`，视频含飞行段） | `j2-01`…`j2-07`（含 `03-fly` 飞行、落风、入账、刷新） |

### 10.4 门禁前后对比（合入前 = 收敛轮 §9.3；合入后 = `gates/j1j2/`）

| 门禁 | 合入前（`gates/convergence/`） | J1/J2 合入后（`gates/j1j2/`） | 变化 |
|---|---|---|---|
| `node --check src/*.js` | exit 0 | exit 0 | 一致 |
| `validate-content` | ERROR 0 · WARN 2，exit 0 | ERROR 0 · WARN 2，exit 0 | 一致 |
| `release-check` | 66 PASS / 0 FAIL，全部通过 | 66 PASS / 0 FAIL，全部通过（合入后复跑） | 一致（未包含 petal3d 断言，见 §10.5） |
| `build:all` | exit 0（无 petal3d） | exit 0（新增 `build:petal3d`，产出 `dist/petal3d.html/js`） | 多出 2 个产物 |
| `test-*` 汇总 | **29 绿 / 1 红**（红：`test-w7-j00` 基线） | **29 绿 / 1 红**（红：`test-w7-j00` 基线） | 总数不变 |
| `test-shijing` | 125 PASS / 0 FAIL | **125 PASS / 0 FAIL** | 一致 |
| `test-yujian` | 39 PASS / 0 FAIL | **39 PASS / 0 FAIL** | 一致 |
| `test-yujian-duel` | 63 PASS / 0 FAIL | **63 PASS / 0 FAIL** | 一致 |
| `test-sw-nav` | 10 PASS / 0 FAIL | **11 PASS / 0 FAIL**（新增旧云游入口跳风回原离线项） | +1 项 |
| `test-title-page` | 31 PASS / 0 FAIL | **31 PASS / 0 FAIL**（`menu-yujian` 期望改 petal3d） | 一致 |
| `test-w7-b5` | 25 PASS / 0 FAIL | **26 PASS / 0 FAIL**（新增风回原标题校验；旧加载页走 `?raw=1`） | +1 项 |
| `test-fate-flip` | 31 PASS / 0 FAIL | 首跑 30 PASS / 1 FAIL（「落定后首屏可见文字 ≤80 字 · 81字」，随机命格文案边界）；**连续复跑 2 次均 31 PASS / 0 FAIL** | 非合入回归（随机文案边界抖动，日志 `test-fate-flip-firstrun-81chars.log` / `test-fate-flip.log` / `test-fate-flip-rerun2.log`） |
| `test-w7-j00` | 63 PASS / 1 FAIL（基线） | **63 PASS / 1 FAIL（基线）** | 一致，未硬改 |
| `test-proving` | 脚本不存在 | 脚本不存在 | 一致（基线缺失） |

其余 20+ 个 `test-*` 逐项结果见 `gates/j1j2/test-summary.txt`（与 `gates/convergence/test-summary.txt` 一致，未新增红）。

### 10.5 仍需 lead 定 / J1·J2 交付边界
1. ~~**发布清单未纳入 petal3d**~~ → **已解决（§11）**：H4 新 tip `bb39dca` 已补 `publish.sh` / `pack.mjs` / `release-check.mjs` 并合入；`release:check` 71 PASS / 0 FAIL，发布树 petal3d/yujian 断言通过。
2. **J1/J2 报告自身待定项延续**：后山/风回原 3D ready 在无 GPU SwiftShader 下达不到 ≤2.5s（J1 `loadMs=11.4s`，J2 1920 默认 31.4s；本轮 1920 复走 `petalReady=40.13s`）——需真机 GPU 复测；`petal3d.html` 是 J2 按 `src/petal3d/main.js` DOM 契约重建（原库缺），若拿到 0.4.0 原版可逐项比对 CSS/文案。
3. **`test-fate-flip` 随机 81/80 边界**：3 次跑出现 1 次 81 字（另一个命格文案更长）；是放宽到 82 还是把该命格文案压到 80 内，归 lead/文案定；本轮未改断言。
4. **`test-w7-j00` / `test-proving`**：仍为基线问题，原因与修法见 §9.1，未硬改。

### 10.6 J3 / J4 尚未合入 · 待复走项
J3（风回原巨构+破坏）与 J4（五技能+落地）尚未合入；合入后单列复走：
- **J3 风回原优化① 巨构+破坏**：
  - 重走 `标题 → 云游 → 风回原`：核对三锚点巨构（山门云阶 / 剑冢万剑 / 后山三界门）剪影、可破坏树/石/木桩/残剑 + 地面浅坑、命中反馈与调色统一；1920/390 各录屏；
  - 复验落风结算/周上限/单记账不受破坏玩法影响（`pending → scenes 领取一次 → 刷新不双领`）；
  - 复跑 `test-yujian`、`test-yujian-duel`、`test-w7-b5`、`test-sw-nav`、`test-shijing` 与 `build:all`（确认 `build:petal3d` 仍产出更新后的 3D 包）。
- **J4 风回原优化② 五技能+落地**：
  - 重走五技能（九剑 / 斩空诀 / 七十二剑 / 翻天印 / 万剑归一）与「落地 CG → 山门全景 → 主游戏」，1920/390 各录屏；
  - 复核落地回主流程不卡死、见闻入账仍只记一次、`lingxu.yujian.v1` 不新增；
  - 复跑 `test-yujian` / `test-yujian-duel` / `test-w7-b5` / `test-sw-nav` / 全量 `test-*`；若落地链路改到 `pano`/`main`，同步更新标题→云游→落地用例。
- 另：J3/J4 若补 `publish.sh`/`pack.mjs`/`release-check` 的 petal3d 发布口径，需复跑 `release-check` 与 `build:all` 并核对发布树清单。

## 11. H4 补 petal3d 发布链合入（`bb39dca`）

> 基线：`deliver/R21-H5` = `6a9fb8a`。范围：只合入 H4 新 tip 的发布脚本 + 报告，复跑 `release:check`、清单 dry-run、`build:all`；未发布、未动 `main`、未改版本号。

### 11.1 合并结果（SHA / 冲突 / 语义核对）

| 项 | 结果 |
|---|---|
| 分支 / tip | `origin/deliver/R21-H4` = `bb39dca7c9a2f7575229e30e0b420af26b542e0d`（`bb39dca`） |
| 合并提交 | `b5b37a9`（父：`6a9fb8a` + `bb39dca`） |
| 冲突 | **0 处**（自动合并 `scripts/release-check.mjs`；`scripts/publish.sh` / `scripts/pack.mjs` / `docs/handoff/REPORT_R21-H4.md` 均无冲突） |
| 重点文件语义保留 | `scripts/publish.sh`：H4 原有 `R21_FORBIDDEN_AUDIO` / `R21_REQUIRED_AUDIO` / `R21_FONT_FILES` 全部保留，同时新增 `build-petal3d.mjs` 构建段（L62-66）、dist-share 拷 `petal3d.html/petal3d.js/petal.html`（L90-93）、发布树根目录清单含 `petal3d.html petal3d.js petal.html yujian.html yujian.js`（L261）、新增 `PORT` 必须同时含非空 `petal3d.html/petal3d.js/yujian.html` 阻断（L343-353）。<br>`scripts/pack.mjs`：页面拷贝清单由 3 项扩为 8 项（`灵墟.html scenes.html scenes.js petal3d.html petal3d.js petal.html yujian.html yujian.js`）。<br>`scripts/release-check.mjs`：H5 既有 H1-H4 断言（66 项：场景旧图/禁音/字体/版本/首卡等）全部保留，叠加 H4 新增 5 项 petal3d 断言（根文件存在 2 + 发布树齐全 1 + 非空 1 + publish 清单 1）。<br>`REPORT_R21-H4.md`：H4 分支新增 §7「petal3d 入包」完整带入，未覆盖 H5 的 H4 历史内容。 |

### 11.2 `release:check` 复跑（`gates/h4petal/release-check.log`）
- 命令：`npm run release:check`；**exit 0 · 71 PASS / 0 FAIL**，末行「全部通过」。
- 关键原文（H4 新增断言在合并树上全部 PASS）：
```text
PASS petal3d.html 存在
PASS petal3d.js 存在 · 1543 KB
PASS 发布树同时含 petal3d.html、petal3d.js、yujian.html（缺任一 FAIL） · dist/petal3d.html + petal3d.js + yujian.html 齐全
PASS petal3d 产物大小不为 0（petal3d.html / petal3d.js） · petal3d.html=32559 B / petal3d.js=1580532 B（dist）
PASS publish.sh 同时保留 petal3d 与 yujian 发布清单 · petal3d=true / yujian=true
```
- 既有断言保留证明（同日志）：`PASS scenes.js 场景 img 不再引用 -v3 场景图`、`PASS pack.mjs 与 publish.sh 禁止音频清单一致（9 个…）`、`PASS public 字体与 OFL 许可齐全（4 woff2 + 4 LICENSE）`、`PASS publish.sh 同步全部标题字体与 OFL 许可…`。
- 说明：H4 分支自身不含 `petal3d.html`，直接跑会 FAIL（H4 报告 §7 已注明）；合并到 `deliver/R21-H5`（含 J2 的 `petal3d.html` 与 `build:all` 的 `build:petal3d`）后上述 5 条全部 PASS。

### 11.3 清单 dry-run（日志 `gates/h4petal/`）
- **H4 自带工具 `docs/review/r21/H4/tools/manifest_check.py` 在合并树实跑**（`manifest-check-existing-script.txt`，脚本口径**不含**顶层页面拷贝）：
  - **files=364 · bytes=114,791,284（109.473 MB）**；`audio_video_files=16 / 20,041,846 B（19.113 MB）`；`ogg_count=0`、`sfx_star_count=0`、`required_missing=[]`；字体 8 文件 / 2,086,474 B；`ok=True`。
  - 与 H4 报告 §7 的 360→366 数字差异原因：合并树含 H5 收敛轮保留的 4 张旧图原 JPG（相对 H4 分支的 dist 多 4 文件 / 约 3.6 MB），且该脚本不拷顶层页面；因此以本次合并树实跑为准。
- **按 `publish.sh` 第 3 步（含顶层页面/脚本拷贝）的同口径 dry-run**（`manifest-dryrun-with-pages.txt`）：
  - **files=373 · bytes=116,848,899（111.436 MB）**
  - 顶层页面均在列：`shijing.html`、`shijing.js`、`petal2d.html`、`petal2d.js`、`petal3d.html`、`petal3d.js`、`petal.html`、`yujian.html`、`yujian.js`
  - `petal3d.html=32,559 B`、`petal3d.js=1,580,532 B`、`petal.html=420 B`、`yujian.html=50,728 B`、`yujian.js=114,305 B`；`ogg_count=0`、`sfx_star_count=0`、`required_missing=[]`、`font_count=8`、`ok=True`。
- 注：`manifest_check.py` 运行时改写的 `docs/review/r21/H4/manifest-check.*` 已还原，不覆盖 H4 分支原证据；本轮输出存于 `docs/review/r21/H5/gates/h4petal/`。

### 11.4 `build:all` 复跑（`gates/h4petal/build-all.log`）
- 命令：`npm run build:all`；**exit 0**。
- 日志原文：`> node scripts/build-petal3d.mjs` → `✓ dist/petal3d.html + dist/petal3d.js (1543 KB)`。
- 产物实测（非空校验 `PETAL3D_NONEMPTY_OK`）：
  - `dist/petal3d.html` **32,559 B**
  - `dist/petal3d.js` **1,580,532 B**
  - `dist/petal.html` 420 B（跳转页）
  - `dist/yujian.html` 50,728 B（留档页保留）
  - `dist/sw.js` 7,944 B（v6，含 petal3d 预缓存）
- 语法检查：`bash -n scripts/publish.sh`、`node --check scripts/pack.mjs`、`node --check scripts/release-check.mjs` 均 OK。
- 本轮仅合入发布脚本/报告，未改运行时源码；上一轮全量 `test-*` 结果（29 绿 / 1 红，红为 `test-w7-j00` 基线；`test-proving` 不存在）仍见 §10.4，本轮未重跑全量 tests。

### 11.5 结论
- H4 补 petal3d 发布链已正确合入（0 冲突，两边语义均保留）；`release:check` 71 PASS / 0 FAIL；`build:all` 成功且 `dist/petal3d.html` / `dist/petal3d.js` 均存在非空；清单 dry-run 两份口径已记录（364 / 109.473 MB 与 373 / 111.436 MB）。
- 仍需 lead 定：§10.5 的 J3/J4 待复走、SwiftShader 3D ready 真机复测、`test-fate-flip` 81/80 文案边界、`test-w7-j00` 基线红与 `test-proving` 缺失、H4 遗留授权/台账项。

## 12. J3 / J4 合入（`ce5803f` + `1f55abf` → rc.3 候选树）

> 日期：2026-12-20 · 分支：`deliver/R21-H5`（基线 `1868dd9`）· 本轮只合入 J3/J4、构建、门禁、双视口复走与证据归档；**未改版本号（仍 `1.0.0-rc.2`）、未动 `main` `d5fd84d` / `lingxu/integration` `e2de4f8`、未 force、未发布、未新增未授权素材**。本节收口 §10.6。

### 12.1 合并结果（SHA / 冲突 / 两边语义）

| 顺序 | 卡片 | 分支 tip SHA | 合并提交 | 父提交 | 冲突 | 说明 |
|---|---|---|---|---|---|---|
| 1 | W8-J3 巨构+破坏 | `ce5803f6ad50fe670d512879ed1f9ce299c16a9f`（`ce5803f`） | `fcecb1c329602cf1ca6250e9dd43c69e901dd88f`（`fcecb1c`） | `1868dd9` + `ce5803f` | **0** | 自动合并；J3 的 `src/petal3d/anchors.js`、`destruction.js`、`main.js`、`petal3d.html` 全部带入 |
| 2 | W8-J4 五技能+落地 | `1f55abfa5a548369864802d78facf603b94733f6`（`1f55abf`，叠在 J3 上） | `540aad9b91931f5134a23b734169654950a95711`（`540aad9`） | `fcecb1c` + `1f55abf` | **0** | 自动合并；J4 在 J3 之上的 `skills.js` 等改动完整叠加，未丢 J3 锚点/破坏 |

**冲突总数：0 处**（两次 `git merge --no-ff` 均自动完成，无手工解冲突）。
关键语义双保核对（均在合并后 `HEAD` 上实跑）：
- `git diff --name-only origin/deliver/W8-J4 HEAD -- src/petal3d scripts/build-petal3d.mjs petal3d.html` → **0 个文件**：J4 的 `src/petal3d/*`、`scripts/build-petal3d.mjs`、`petal3d.html` 与分支 tip 完全一致，J3+J4 语义未丢。
- 相对 `origin/deliver/W8-J3` 的差异恰为 J4 增量（`src/petal3d/audio.js`、`hero.js`、`main.js`、`skills.js`、`ui.js`、`petal3d.html` 等），未出现反向覆盖。
- `package.json` 仅保留 H5/H4 的 `build:all` 一行差异：`... && npm run build:petal3d && ...`（J4 分支未带该行；合并后 `build:all` 仍会构建 J3/J4 的 3D 包）；版本号仍 `1.0.0-rc.2`。
- `src/data_ledger*.js`、`src/life.js` 等未触碰；本轮无运行时代码改写（除合并带入）。

### 12.2 构建与包体（`gates/j3j4/build-all.log`）
- 命令：`npm run build:all`；**exit 0**。
- 关键原文：`✓ dist/petal3d.html + dist/petal3d.js (1623 KB)`。
- 实测产物（非空）：
  - `dist/petal3d.js`：**1,662,320 B = 1623 KB**（非空；与 J4 报告 1623 KB 一致）
  - `dist/petal3d.html`：**39,350 B**
  - `dist/yujian.html`：**50,728 B**（非空，保留）
- 包体演进：J2/H5 基线 `1,580,532 B`（**1544 KB**）→ J3 `1592 KB` → 本轮合入 J3+J4 **1623 KB**（较基线 +79 KB，与 J4 报告一致）。

### 12.3 门禁与回归（`gates/j3j4/`）
- `node --check src/life.js` + `src/petal3d/*.js`：**OK**（`node-check.log`）。
- `node scripts/validate-content.mjs`：**ERROR 0 · WARN 2 · exit 0**（既有内容警告，日志 `validate-content.log`）。
- `npm run release:check`：**exit 0 · 71 PASS / 0 FAIL**（基线 `gates/h4petal/` 同为 71/0；未放宽、未删断言），日志 `release-check.log`。5 条 petal3d 断言原文：
```text
PASS petal3d.html 存在
PASS petal3d.js 存在 · 1623 KB
PASS 发布树同时含 petal3d.html、petal3d.js、yujian.html（缺任一 FAIL） · dist/petal3d.html + petal3d.js + yujian.html 齐全
PASS petal3d 产物大小不为 0（petal3d.html / petal3d.js） · petal3d.html=39350 B / petal3d.js=1662320 B（dist）
PASS publish.sh 同时保留 petal3d 与 yujian 发布清单 · petal3d=true / yujian=true
```
- 指定回归（原始日志均在 `gates/j3j4/`）：

| 测试 | 合入前基线 | J3/J4 合入后 | 结论 |
|---|---|---|---|
| `test-yujian` | 39 PASS / 0 FAIL | **39 PASS / 0 FAIL** | 绿 |
| `test-yujian-duel` | 63 PASS / 0 FAIL | **63 PASS / 0 FAIL** | 绿 |
| `test-shijing` | 125 PASS / 0 FAIL | **125 PASS / 0 FAIL** | 绿 |
| `test-sw-nav` | 11 PASS / 0 FAIL | **11 PASS / 0 FAIL** | 绿 |
| `test-title-page` | 31 PASS / 0 FAIL | **31 PASS / 0 FAIL** | 绿 |
| `test-w7-b5` | 26 PASS / 0 FAIL | **26 PASS / 0 FAIL** | 绿 |
| `test-w7-j00` | 63 PASS / 1 FAIL（基线） | **63 PASS / 1 FAIL（基线）** | 既有失败未硬改：`FAIL yujian.html 顶部 W7-J00 标注` |

### 12.4 云游全链复走与录屏（`j3j4-walk.json` + `videos/` + `shots/`）

脚本：`docs/review/r21/H5/tools/j3j4_walk.py`（证据归档；仅在 petal3d 页用 init hook 暴露 `debug` 钩子以定位/传送锚点，入口 URL 仍为真实 `index → 云游 → petal3d.html?from=index`）。交互仍走真实 UI：标题点 `#menu-yujian`、启动页 `#btn-start`、炮击 `F`/触屏炮、五技能 `Z/X/V/B/N`（390 为触屏技能键）、落风 `Q`/暂停页「落风结算」、`#btn-home` 进落地 CG。两视口全程 `errors=[]`、`consoleErrors=[]`、`httpErrors=[]`。

| 项 | 1920×1080 | 390×844 |
|---|---|---|
| 标题 → 云游 → 风回原 | 标题→云游行→`petal3d.html?from=index`，`petalReady=true`（4.86s） | 同左，`petalReady=true`（4.62s） |
| 三锚点 | 山门云阶 / 剑冢万剑 / 后山三界门 各停看并截图；位置 `(-140,1060,85)`、`(500,-130,45)`、`(-694,-568,30)` | 同三锚点（竖屏拉远/取景适配），截图见 `shots/390x844/03..05-*.png` |
| 四类打碎 | `tree-4` / `rock-36` / `post-7` / `sword-6` 全部 `aliveAfter=false`，`destroyed 0→4`，`alive 164→160` | 同目标全部打碎（rock/post 经物理 settle 确认），`destroyed 0→4`，`alive 164→160` |
| 五技能各一次 | `casts` 1→2→3→4→5，`last` 依次 `nine/slash/orbit/seal/rain` | 同左，`casts` 1→2→3→4→5，`last` 依次 `nine/slash/orbit/seal/rain` |
| 落风 | `Q` → 结算页 `endVisible=true`，`#btn-home="归 · 山门"` | 暂停页「落风结算」→ 同结算页、同按钮 |
| 落地 CG | `#btn-home` 后 `cg.active=true, t=0, dur=3.6`；末帧检查 `t=3.47/3.6` | 同左；按游戏时钟 3.6s 逐帧取 24 帧（0.15s/帧） |
| 山门全景 | 自动落 `panorama.html?pano=gate&nointro=1`，title=`灵墟 · 山门`、`#stage canvas` 就绪、intro 隐藏 | 同左 |
| 录屏（正常速度） | `j3j4-walk-1920x1080.mp4`：**94.44s**（3.6s CG 含在内；未整体加速） | `j3j4-walk-390x844.mp4`：**47.96s**（同上） |
| 截图（19 张/视口） | `shots/1920x1080/01-title` … `19-panorama-gate` | `shots/390x844/01-title` … `19-panorama-gate` |

录屏口径与本地性能说明：
- 两条 MP4 均为 **25fps 容器、1× 运动速度**；仅把本地 SwiftShader 渲染造成的大段静止等待截短（3D 段单帧静态 hold 上限 0.8s），**没有做整体倍速/跳帧加速**；标题→云游与全景段保留真实墙钟时长。
- 落地 CG 单独按游戏时钟 3.6s（24 帧 × 0.15s）读取真实渲染画面后以 25fps 封装，避免本地 SwiftShader 下 CG 1fps 慢放；**它是 1× 游戏时长，不是加速**。
- 1920 取证时，本地 SwiftShader 将标准一趟的墙钟拉长到 90 息计时上限附近（五技能前 `elapsed=60.83`）；脚本在五技能前用 `__petal.start(false)` 重开一趟继续取完五技能→落风→CG→全景（`j3j4-walk.json` 已记录 `debugRestartBeforeSkills` 与 `modeAfterRestart=fly`），**这是本地无 GPU 渲染环境的取证手段，不是产品逻辑改动**；390 未触发重开。
- 两视口四类破坏目标 ID 一致（`tree-4 / rock-36 / post-7 / sword-6`）；五技能施放点均为云阶附近密集点 `(-70.02, 640.27)`。

### 12.5 证据路径（全部在 `docs/review/r21/H5/` 下）
- 录屏：`j3j4/videos/j3j4-walk-1920x1080.mp4`（11 MB / 94.44s）、`j3j4/videos/j3j4-walk-390x844.mp4`（1.5 MB / 47.96s）；CG 片段 `j3j4/videos/j3j4-cg-{1920x1080,390x844}.mp4`（各 3.6s）。
- 截图：`j3j4/shots/1920x1080/` 19 张、`j3j4/shots/390x844/` 19 张（01 标题、02 启动页、03-05 三锚点、06-09 四类破坏、10-14 五技能、15 结算、16-18 落地 CG、19 山门全景）。
- 结构化结果：`j3j4/j3j4-walk.json`（双视口 steps/segments、破坏目标 alive、五技能 casts/last/hits、CG/Pano 状态、errors 与录屏修剪时长）。
- 脚本：`tools/j3j4_walk.py`；门禁与测试日志：`gates/j3j4/`（`build-all.log`、`release-check.log`、`node-check.log`、`validate-content.log`、`test-*.log`、`record-*.log`、`shots-*.log`）。
- 临时 raw WebM 已在剪出最终 MP4 后删除，不占仓库；`j3j4-walk.json` 保留其时长/尺寸元数据。

### 12.6 未解决 / 待真机复测
- **J3/J4 报告中的本机 SwiftShader 墙钟 19–21s 问题未解决，不按已解决处理**：本轮 1920 下启动后首帧飞行仍出现约 20s 墙钟停顿，落地 CG 单帧渲染约 10s；导致 90 息计时按真实墙钟走偏，需要真机 GPU 复测（含启动 ready/首帧/90 息内完赛/CG 帧率）后再定是否优化。
- 真机复测建议：用标准「御风一趟」在 90 息内不靠 debug 重开完成同一串动作，确认五技能、落地 CG、山门全景与见闻/周上限记账在真实帧率下均正常；本轮仅验证工程合入、构建门禁与本机可复现走查。
- 版本号仍 `1.0.0-rc.2`（rc.3 发布号归 lead 定）；未推 `main` / `lingxu/integration`。
