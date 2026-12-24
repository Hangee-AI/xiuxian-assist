# R-32 P0 · 1.0.0-rc.12 回执（2026-12-24）

> 范围：R-32 P0 三件事（修行路线卡 VN + 右下签条；首页回 gate-v2；舆图热点/入口/立绘）+ 首局全流程走查。
> 源码分支：`relay/r32-a`（`4e20dd5`，基于 `ea0ea4e` rc.11）。红线：不加新内容、不动数值口径、不删旧图/旧立绘/旧音频、W7B3/H04R 保持关闭、280 世 12/12 未改。

## 改了什么

### 1. 修行路线卡 VN 化 + 右下选项签条（「门在雾里」）
- `src/data_way.js`：`wx_sword_3` 增加 `scene:'sword'`，落入剑冢场景底。
- `src/scenes.js`：`showEventCard` 用 `card.way || card.wayPick || /修行路线/.test(kicker)` 判 `way-vn`；`vnBackdrop` 对无 `scene` 的路线卡按路线兜底（剑修→sword、丹修→alchemy、符修→fu、体修→plaza）；全屏场景底 + 左立绘 + 底部逐句「下一句」+ 右下签条。
- `scenes.html`：`.ev-vn-opts .lx-opt` 改为右下逐条小签条（左金线、2px 圆角、文字 + 一行代价/收益 chip）；桌面宽 `min(380px,35%)` 靠右；390 为整行签条并压缩立绘/间距——「门在雾里」三签全部在 390×844 首屏内（实测三签 y=605..669 / 673..745 / 749..813，容器 bottom 824）。
- 同一套 VN 外壳覆盖普通事件卡、账本卡；用户截图中的旧方框列表在路线卡上已消失。

### 2. 首页背景回旧版 gate-v2
- `index.html`：`#title-bg` 改 `./assets/scenes/gate-v2.jpg`（`class="title-v2-art" data-art="gate-v2"`）+ 原 `gate-lite.webp` 动态层；`#opening-video` poster 同步 gate-v2；`intro-title` 加 `data-wordmark="MaShanZheng"` 与「马善政 题」；不再引用 `keyart-v3-a` / `art/w7/keyart-title-*`（`#lx-boot` 加载页仍留旧引用，首页不引用）。
- `src/main.js`：`setupTitleBackdrop` 兼容 `.title-v2-art, .title-v3-art`；诊断 `window.__titleA3 = {version:'0.x-gate-v2',bgId:'gate-v2',frames:['gate-v2'],active:'gate-v2',cyclable:false}`；更新笺 fallback rc.12。
- `scripts/release-check.mjs`：旧检查硬要求首页引用 `keyart-*`，改为校验 `./assets/scenes/gate-v2.(webp|jpg)` 存在，不放宽防 404。

### 3. 舆图铺回热点 / 入口 / 立绘
- `src/scenes.js`：新增 `MAP_INFO`（13 个 `act`：backgate/plaza/library/alchemy/sword/realm/tribulation/forest/cave/shop/fu/zhen/yujian，含区域名/可做之事/谁在）与 `mapTodos`、`mapSpotFacts`、`openMapSpotCard`、`closeMapSpotCard`；13 个热点全部带 `data-act`、`data-region`、`aria-label`、`.spot-badge` 待办数、hover `.spot-tip` 四行提示；点热点先出 `#map-spot-card` 纸页（当前位置 / 可做之事 / 谁在 / 待办计数 N 件 +「进入 · xxx」），再进对应场景/事件/观景。
- 底部 dock 增加 `#dock-tools` 七项可见文字：人物 / 心事 / 因果 / 袋子 / 命簿 / 大限 / 更多；大限改只读纸页 `panelDeathInfo`；保留原底栏动作与所有旧入口。去掉「舆图 · 黑山天梯」旧文案（图鉴改名「宗门舆图 · 旧画稿」）。
- 390 舆图隐藏重复的目标条/气血卡/人物轨/引导条，13 个热点标签与底部 7 项工具全部可见（实测 spots=13 / withAct=13 / tools=7）。
- 全景「更多」`panorama.html` + `src/pano.js`：新增八项可见文字入口（云游·御剑、后山秘境、命簿、存档、设置、说明、制作名单、分享卡）与纸页弹层；首页二级菜单 8 项沿用 `#menu-more`。
- 首局落点改 `fogTo('map','宗门 · 舆图',true)`；提示「想去哪儿，点图上牌子」；`#first-run-next` 文案「上舆图 · 认宗门」。

### 4. 立绘接回（W7/H04R 保持关闭）
- `src/scenes.js`：import `PEOPLE`，删除旧 `VN_WHO_ART` 10 条硬映射，改 `LEGACY_WHO_ART`/`LEGACY_NPC_FILES`/`legacyPortraitFor` 动态表：`art` 优先（仅认旧 `assets/npc` 文件），`pid`/`who` 精确及拆分兜底，`who==='me'` 用 `./assets/hero/hero_face.png`；显式映射守剑人→`sword_keeper.png`、宗主/掌门→`zongzhu.png`、陈执事→`elder_danfeng.png` 等；`wx_sword_3` 旧资料无 `who`，以 id 兜底守剑人旧立绘（不在 `data_way.js` 加中文，内容字数门禁保持 413,994）。
- W7B3/H04R 默认仍关闭；`assets/npc/` 85 张旧图一张未删。

### 5. 开场遮罩与首局走查
- `src/pano.js`：`introTapGate` 整屏 pointerdown+click+Enter/Space 可点，跳过按钮双接，`dismissTap` 防重入；`stallGuard` 视频 readyState<3 约 10s 自动 `endIntro()`。
- 首局：首页新开→全景（开场遮罩/跳过可点）→「你是谁」身份卡→启航→第一笔出身摇签→命格单签→「上舆图」→宗门舆图（13 热点 + dock）→广场测灵根→事件/试炼/账本/大限/结局全部双视口实拍，0 pageerror。

### 6. 390 手机版 VN 构图修复（对应用户「你这个是什么鬼 手机版吗」反馈）
- 根因：旧 390 `@media` 把 VN 改成 flex 竖排（立绘大居中、对话与选项全宽纵排），看起来像手机表单而非视觉小说；另有 `.panel.lx-card .ev-body` / `.ev-panel .lx-opt` 的 `!important` 覆盖移动字号。
- 现在 390 与桌面同构图：`.ev-panel.ev-vn` 全屏 `display:block`；对应所在地场景全屏打底（剑冢 `object-position:44% 58%`，巨剑在立绘右侧可见，不再被压黑）；守剑人旧立绘绝对定位在左侧（宽 66%、bottom 92px，头部/上半身露在对话上方）；对话条绝对定位在底部（左右 2.5%、bottom 2.5%、最大高 44%、正文 13px）；选项统一为右下 36% 宽的逐条小签条（11px、左金线、文字+代价/收益 chip，不再大框纵排）。三签 bottom=823 全入 390×844 首屏；4 个选项时选项盒 `max-height:47%`，四条完整入屏（446–824），不溢出。
- 390 出身六槽 2 列（每格约 181px）保留；`before` 舆图旧引导浮层遮挡按序关掉 intro/early3 两层引导后再拍。新实拍：`docs/review/r32-a/after/after-390-05-door-fog.png`、`after-390-06-event.png` 与线上复核 `after-390-05-door-fog-live.png`（补丁后实测 opts font=11px / body=13px / boxBottom=823）。

### 7. 版本 / 更新笺 / 测试适配
- 版本 5 处 rc.11→rc.12：`package.json`、`app-version.json`、`THIRD_PARTY_LICENSES.txt`、`scripts/release-check.mjs`、`src/site_news.js`（+ 首页静态 `#menu-news`、`main.js` fallback）。
- `src/site_news.js`：rc.12 三条（路线卡 VN/签条、首页 gate-v2、舆图七大区+dock）。
- 测试适配：`scripts/test-title-page.mjs`（gate-v2 单帧/字标/更多/390/reduced-motion）、`scripts/test-first-card.mjs`（全景身份/VN 摇签/单签/舆图落点）、`scripts/test-fate-flip.mjs`（重写为单支签命格流）、`scripts/qa-walk.mjs`（新首局、map-spot-card、spirit-cine 跳过、opening 用 `body.opening`、标题「更多」、全景广场热点）；新增 `scripts/r32-shots.mjs` 正式双视口 before/after 截图脚本。

## 证据与验收

- 对照截图包：`docs/review/r32-a/R32-A-before-after-screenshots.zip`（44 文件：before 20 + after 20 = 10 主题 × 1440/390 + 两份元数据日志）。
- 单张路径：`docs/review/r32-a/after/after-{1440,390}-{01-home,02-panorama,03-first-card,04-map,05-door-fog,06-event,07-ledger,08-trial,09-death,10-ending}.png`；before 同结构在 `docs/review/r32-a/before/`（before 为本地 rc.11 `ea0ea4e` worktree 构建，用户反馈版，非线上截图）。
- 关键实拍元数据（after 1440/390）：`HOME` bg=`./assets/scenes/gate-v2.jpg` / titleA3=`0.x-gate-v2` / news=`1.0.0-rc.12`；`MAP` spots=13 / withAct=13 / tools=7；`DOOR` vn=true / wayVn=true / portrait=`./assets/npc/sword_keeper.png` / opts=3；`EVENT` portrait=`./assets/npc/zongzhu.png`；`LEDGER` vn=true / ledgerMark=true；`TRIAL` duel=true；`DEATH` reborn=true；`ENDING` 标题「一世终」/ seal「出」；两端 `errs=0`。

| 项 | 结果 | 日志 |
|---|---|---|
| `npm run build:all` | exit 0（`assets/index-DojgHIni.js` / `index-ZGnJuis7.css`；`dist/scenes.js` 749,737B sha1 `d2139bdd3a3d7f3878cc7cb82b5326c67732cf03`） | `/tmp/rc12-build.log` |
| `npm run release:check` | 全部通过（exit 0） | `docs/review/r32-a/logs/r32-release-check.log` |
| `validate-content.mjs` | ERROR 0 · WARN 2（既有基线） | `docs/review/r32-a/logs/r32-validate-content.log` |
| `metrics:gate` | 硬门槛 PASS 24/24；内容量 829 事件 / 413,994 中文字 / 72 开篇 / 76 回响链；280 世 12/12；披露未达项为既有口径未改 | `docs/review/r32-a/logs/r32-metrics-gate.log` |
| `test-fates.mjs` | 87 PASS / 0 FAIL | `docs/review/r32-a/logs/r32-test-fates.log` |
| `test-endings.mjs` | 107 PASS / 0 FAIL | `docs/review/r32-a/logs/r32-test-endings.log` |
| `test-first-hour.mjs` | 88 PASS / 0 FAIL · WARN 1（陈执事记忆点已知） | `docs/review/r32-a/logs/r32-test-first-hour.log` |
| `test-title-page.mjs` | 30 PASS / 0 FAIL | `docs/review/r32-a/logs/r32-test-title-page.log` |
| `test-first-card.mjs` | 10 PASS / 0 FAIL（1440/390） | `docs/review/r32-a/logs/r32-test-first-card.log` |
| `test-fate-flip.mjs` | 21 PASS / 0 FAIL（1440/390） | `docs/review/r32-a/logs/r32-test-fate-flip.log` |
| `qa-walk.mjs`（1440+390，终版 dist） | **196 PASS / 0 FAIL**；结果 JSON `docs/review/r32-a/logs/r32-qa-walk-result.json` | `docs/review/r32-a/logs/r32-qa-walk.log` |
| `scripts/r32-shots.mjs` | before 20 + after 20 全部生成，0 pageerror | `logs/r32-before-shots.log` / `logs/r32-after-shots.log` |
| `verify-live.mjs --live` | **6 PASS / 0 FAIL**（rc.12 已上线） | `logs/r32-verify-live.json` / `logs/r32-verify-live.log` |

## 发布状态（已上线）

- 源码已推送 `Hangee-AI/xiuxian-assist` 分支 `relay/r32-a`（`4e20dd5`，含手机 390 VN 构图修复与重拍证据）；差分分支 `relay/rc12-delta` 已更新为 `db1ec6e`（9 个发布文件 root commit，未动任何 `assets` 图片/音频）。
- 发布库 `Hangee-AI/xiuxian-little-game-` `main` 已由 HANG SSH 推上：`610a8d7`（基于 rc.11 `8f57498`，9 文件差分；VM `.publish-tree` 同步提交 `5759c04`）。
- 线上已生效：`webVersion=1.0.0-rc.12`，`assets/index-DojgHIni.js` / `assets/index-ZGnJuis7.css`，`/scenes.js` 3,248,889B sha1 `ab40e2aef08573065db3f039900f3cca807a7e0f`，`/sw.js` 8234B `lingxu-shell-v6`。`verify-live --wait 240` **6 PASS / 0 FAIL**（`docs/review/r32-a/logs/r32-verify-live.json`）。
- 线上 390 复核：`scenes.html` 实机 390×844 打开「门在雾里」得 font=11px / padding 5px 7px / body=13px / opts box bottom=823，三签全入屏；截图 `docs/review/r32-a/after/after-390-05-door-fog-live.png`。
- 如实记录：首轮 `verify-live` 因本地 `dist` 是 `build:split` 拆包版（749KB）与发布树非拆包版（3,248,889B）不一致报 2 FAIL；用 `build-viewer-test.mjs` 重建标准发布产物后字节/sha1 对齐，6/0 通过。未改测试断言。

## 没做（按 R-32 范围留 P1）

1. P1 未做：心事/试炼/破境/大限/结果/年度行动统一 VN；工具类（命簿/人物/因果/图鉴/成就/设置/存档/分享/说明）纸页抽屉化；`EVENT_AUDIT_R31.md` 删卡清单；首 30 分钟 10–12 张重写；出场节流。
2. 年度行动确认面板 `.yc-card` 仍在（确认对话框，用户要求旧方框列表「确认对话框除外」）；其余旧 `.ev-panel` 列表已按 VN 外壳接管。
3. `#lx-boot` 加载页仍引用 `assets/art/w7/keyart-title-*`（首页已不引用，是否清理待定）。
4. 未删旧素材、未开 W7B3/H04R、未做 3D 宗门、未改 280 世 12/12 与 22.5% 披露口径。