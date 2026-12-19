结论：部分 PASS（四卡合并零冲突、`node --check` / `validate-content` / `release-check` / `build:all` 通过，1920×1080 与 390×844 全路径走查与 59.88s / 46.48s 录屏完成；但 30 个 `test-*` 中 7 个失败：4 个为 H2/H3 新流程/新标题导致的旧用例口径漂移，3 个为基线既有或过场用例不稳定；另有 `src/break-cine.js` 残留 v3 背景、dist 场景旧图 primary 请求 404（fallback 生效）等问题，详见 §4/§6）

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
实测 `#bg-img` 的 `currentSrc` / `naturalWidth`（两视口完全一致）：
| 场景 | 加载源 | naturalWidth |
|---|---|---:|
| map | `assets/scenes/sect-map-hi.webp` | 2848 |
| gate | `assets/scenes/gate-v2.webp` | 2730 |
| plaza | `assets/scenes/plaza.webp` | 2048 |
| library | `assets/pano/library.jpg` | 2880 |
| forest | `assets/pano/forest.jpg` | 2880 |
| alchemy | `assets/pano/alchemy.jpg` | 2176 |
| sword | `assets/pano/sword.jpg` | 2880 |
| realm | `assets/pano/realm.jpg` | 2880 |
| tribulation | `assets/scenes/tribulation.webp` | 2848 |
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
3. **`src/break-cine.js` v3 残留**：是否开后续卡改为旧图（`pano/cave.jpg` / `pano/realm.jpg` / `scenes/tribulation.jpg`）并补 `release-check` 全源扫描。
4. **dist 4 场景 404**：是否把 `sceneArtMeta` primary 在构建后切 webp，或 `slim-dist` 保留旧 jpg。
5. **`test-w7-j00` / `test-proving`**：注释顺序用例是否修正；缺失的 `test-proving` 是否为改名或漏提交。
6. **版本号**：仍 `1.0.0-rc.2`（按卡未改）；`THIRD_PARTY_LICENSES` / `app-version.json` / `release-check` 版本断言均随之为 rc.2，rc.3 定版时机与版本号归 lead。
7. **H4 遗留项延续**：`verify-rights-ledger` 基线失败、`title-theme.js` 适配层是否删、12 条新音效候选未接入线上、8 首 BGM + 2 条旁白授权待用户确认 —— 均见 `docs/handoff/REPORT_R21-H4.md` §6。
8. **发布**：本轮**未跑 `publish.sh`、未部署、未改线上、未动 main/integration**；是否用本分支出 rc.3 包由 lead 决定。

## 7. 待 J1 / J2 合入后复走项

- **J1 后山**（`shijing.html`）：
  - 复拍 `26-backhill.png` 1920/390，核对山坳/心渊/雾林/烬灯/深处五景与对照册第 5 组；
  - 复核 3D 首帧/加载耗时、WebGL 无报错、双视口 HUD 与触控摇杆；
  - 若 J1 改 `shijing.html` 压缩/构建，复跑 `test-shijing` 与 `build:all`。
- **J2 云游**（`yujian.html`）：
  - 复拍 `27-yujian.png` / `27a-yujian-portrait-guard.png`，核对三机位、见闻 0/6、九剑 HUD；
  - 复核 390×844 横屏提示与「仍要竖屏游玩」后的实际操作、HUD 是否拥挤/遮挡；
  - 复跑 `test-yujian` / `test-yujian-duel` / `test-w7-j00` / `test-w7-b5`（过场与标注）。

## 8. 交付物清单
- 合并树分支：`deliver/R21-H5`（4 个 merge commit：`26eed85` / `ce63324` / `4c5aba9` / `89148b4`；源码无额外改动）。
- 报告：`docs/handoff/REPORT_R21-H5.md`（本文件）。
- 走查：`docs/review/r21/H5/tools/walkthrough.py`、`walkthrough.json`、`shots/{1920x1080,390x844}/`、`videos/flow-*.mp4`。
- 门禁日志：`docs/review/r21/H5/gates/`（`node-check.log`、`validate-content.log`、`build-all.log`、`release-check.log`、`tests/`、`baseline-main/`、`scenes-404-probe.txt`、`overflow-390.txt`、`walkthrough-run.log`）。
- 对照册：`docs/review/r21/H5/compare/README.md`、`compare/index.html`。
- 推送：见 `docs/review/r21/H5/gates/git-push.txt`（推送后留档；仅 `deliver/R21-H5`，未 force）。
