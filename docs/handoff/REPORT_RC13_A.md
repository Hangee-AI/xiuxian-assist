# 1.0.0-rc.13 · 全界面整页化（回应「所有的界面都是一个新界面那种 不要弹窗选择」）

日期：2026-12-24 · 分支：relay/r32-a · 基线：a2b7744（rc.12）

## 实际改了什么

1. **所有工具/次级界面整页化，不再居中弹窗**
   - `#panel-root > .panel:not(.ev-vn)` 强制铺满 `100vw × 100dvh`：人物、心事、因果、袋子、命簿、大限、更多、图鉴、成就、宗门、坐骑、天时、世人、破境、存档、设置、说明等全部是一页新页面。
   - 新增统一的左上角「‹ 返回」胶囊按钮（`src/scenes.js` 注入 + 事件委托），非 VN 面板自动出现，点击回到上一层；大限/结局等终局页保持自身流程不加返回。
   - 整页打开时隐藏底下的 HUD、左上人物卡、底部 `#map-dock` 和 toast，页面内不会再叠旧界面元素。
2. **事件卡 / 修行路线卡整屏铺满**
   - `#panel-root > .ev-panel.ev-vn` 从桌面居中 1120px 卡改为全屏 `100vw × 100dvh` 无边框页面；390 继续沿用场景全屏 + 左立绘 + 底部逐句 + 右下签条。
   - 首局 HUD 的 `z-index:10` 不再盖到卡面（面板打开时收起 HUD）。
3. **「你从哪儿来」出身卡改成整屏舞台**
   - 390：去掉居中大框与六格卡片阵；改为石阶山门全屏场景 + 顶部引子/「下一句」 + 左下签筒与摇签 + 右下六条竖排签条（写清解锁条件）。
   - 摇出签后的确认层为整页遮罩居中签纸（不再嵌在小抽屉里）。
4. **舆图热点详情 / 更多 / 命格 / 启航 / 达成字卡全部整页**
   - `#map-spot-card` 右下悬浮小卡 → 整页热点详情，关闭按钮改为「‹ 返回舆图」。
   - 舆图底栏「更多」下拉菜单 `#hud-more` → 整页「更多 · 随身入口」（10 个文字入口，左上返回）。
   - `#fate-pick` 命格抽签、`#first-run` / `#first-run-next` 问名启航、`#act-card` 达成字卡全部 `100vw × 100dvh` 铺满。
5. **标题页与全景页同步整页化**
   - 标题页 `#panel-root .panel`（存档/设置/说明/制作名单/分享卡/命簿等）整页铺满，右上关闭改为左上「‹ 返回」胶囊。
   - `panorama.html` 的 `#panel-root .panel`、`#pano-sheet .ps-card` 整页；`#gender-gate .gg-inner` 去掉居中边框盒，直接铺在全景上。
6. **版本与更新笺**：`1.0.0-rc.13`，`src/site_news.js` 顶部新增 rc.13 四条；`sw.js` 缓存版本 `lingxu-shell-v6 → v7`。

## 没做什么

- 不动数值、卡池、事件内容；不动 280 世 12/12 与 22.5% 披露口径（metrics 复核仍为 280 世 12/12，硬门槛 24/24）。
- 不删任何旧图、旧立绘、旧音频；W7B3/H04R 保持关闭；不碰 3D 宗门。
- 未改首页 gate-v2 / 舆图 13 热点 / dock 7 项。

## 回归结果

- `npm run build:all` + `node scripts/build-viewer-test.mjs`（生产未拆包 scenes.js）+ `cp sw.js dist/sw.js`：通过
- `npm run release:check`：全部通过
- `validate-content.mjs`：ERROR 0 · WARN 2（存量）
- `metrics-content.mjs --gate`：硬门槛 PASS 24/24；829 事件 / 413,994 中文字 / 72 开篇 / 76 回响链；280 世 12/12
- `test-title-page.mjs` 30 PASS / 0 FAIL
- `test-first-card.mjs` 10 PASS / 0 FAIL
- `test-fate-flip.mjs` 21 PASS / 0 FAIL
- `qa-walk.mjs --vp 1440,390`：194 PASS / 0 FAIL（双视口连续游玩，0 未知面板）
- `scripts/r32-shots.mjs` 双视口 20 张：0 pageerror

## 证据路径

- 对照图：`docs/review/rc13-a/rc13-before-after-390.png`（人物弹窗→整页 / 出身卡框选→整页舞台）、`docs/review/rc13-a/rc13-new-pages-390.png`（热点/更多/命格/设置整页）
- 1440/390 全套：`docs/review/rc13-a/before/`（rc.12 基线 20 张 + 旧工具弹窗拼图）、`docs/review/rc13-a/after/`（rc.13 20 主题 + 工具页/热点/更多/命格/标题设置实拍）
- 日志：`docs/review/rc13-a/logs/`（release-check、validate-content、metrics-gate、test-*、qa-walk、r32-shots、probe-*）

## 发布与线上复验

- 源码提交：`c0f2192`（relay/r32-a）；发布库 `xiuxian-little-game-` main `a33ade7`；线上 `https://xiuxian1-a10.pages.dev`
- `verify-live.mjs`：**6 PASS / 0 FAIL**（/ 引用新 `assets/index-DXBPQjbr.js`、`app-version.json=1.0.0-rc.13`、`scenes.js` 3,249,529B sha1 `683484927836550ec7342e4ffcd102e36b59456f`、`sw.js` `lingxu-shell-v7`、11 个关键页 200）
- 线上实拍（1440/390，0 pageerror）：`docs/review/rc13-a/after-live/`（live-390-first-card、live-390-door-fog、live-1440-first-card、live-1440-door-fog），日志 `docs/review/rc13-a/logs/verify-live.log`、`r32-shots-live.log`
