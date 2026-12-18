# W7-SS 逐张判定表（26 张 W6-12 v0.4.0 旧图）

> 2026-12-19 · 基线 `lingxu/integration @ 1933538` · 本地构建 `1.0.0-rc.1`
> 依据：`src/scenes.js`（W7-B3 立绘层 / W7-B4 图标 / W7-A4 翻牌 / W7-D4 年度行动卡 / W7-D5 破境演出 / W7-E2 终章页）、`src/shijing/*`（W7-B6 后山五景）、`src/break-cine.js`、`src/annual-cards.js`、`src/main.js`（标题页三帧）、`index.html`、`public/assets/art/w7/`、`public/assets/npc/w7/`。
> 口径：画面里出现旧 HUD 头像 / 旧立绘 / 旧图标 / 旧版式 / 旧后山光照 / 旧大限页 → 必须重拍；画面不涉及 W7 改动 → 保留。

## 判定汇总

- **必须重拍：24 张**（S02–S08 / S10–S14，12 个画面 × 1920×1080 / 390×844）
- **可以保留：2 张**（S09 云游 · 御剑，v0.4.0 1440×900 / 390×844）
- **S01 标题页**：已由 W7-V1 重拍为 `v1.0.0-rc.1` 1920×1080 / 390×844；但 baseline 未合 `deliver/W7-B8F`，标题页仍引用旧 `keyart-v3-a/c/forest-v3`（旧主视觉），本卡按“不改 src/”未合 B8F，保留 V1 两张并标待办。
- **W7 新增补拍：8 张**（S15–S18，4 个画面 × 1920×1080 / 390×844）。

## 逐张表

| 编号 | 画面 | 判定 | 旧图里过时的具体内容 | 仓库依据 | 处理 |
|---|---|---|---|---|---|
| S01 | 标题页 | 保留 V1（附注） | 旧主视觉（V1 图仍为 `keyart-v3-a` 山景） | `index.html:394-421`、`src/main.js:917-923` 仍引 `keyart-v3-a/c`、`forest-v3`；`deliver/W7-B8F` 未合入 baseline；B1 资产 `public/assets/art/w7/keyart-*` 已存在但标题页未接 | 保留 `p20-s01-title-v1.0.0-rc.1-{1920x1080,390x844}.png`；报告标“待合 B8F 后重拍” |
| S02 | 舆图六行动 | **必须重拍** | 旧 HUD 主角头像（旧 `hero_face` / 旧 H04R）、旧顶栏/底栏图标、底栏无 D4「行动卡·三张」 | `src/scenes.js:278-394` B3 立绘优先；`:117-125` `hydrateW7Icons`；`:3374-3380` + `scenes.html:4519` D4 入口；`:1390` 资源图标 | 重拍 1920×1080 / 390×844（`mid`） |
| S03 | 事件卡 | **必须重拍** | 旧 HUD 主角头像 + 旧顶栏/底栏图标 | 同上 B3/B4 落位；事件卡 `lg_med_open` 本身未改，但 HUD 可见旧头像/旧图标 | 重拍（`mid`，`lg_med_open`） |
| S04 | 因果账 | **必须重拍** | 旧 HUD 主角头像 + 旧图标；因果账分栏/账行无 B4 `w7-ledger-*` 图标 | `src/scenes.js:11097/11129` B4 账本图标落位；`src/scenes.js:1390` HUD 图标 | 重拍（`mid`） |
| S05 | 到期回响 | **必须重拍** | 裴七旧立绘（写实老照片风）；旧 HUD 主角头像 + 旧图标 | `src/scenes.js:348-394` B3 `peiqi.png` 优先；`W7B3_PORTRAITS.artMap['b_05.png']='peiqi'`；`:1390` HUD | 重拍（`echo`，`lg_night_due_1`） |
| S06 | 命格三选一 | **必须重拍** | 旧命格卡字形/旧 HUD 头像/旧图标 | `src/scenes.js:11104/11121` `w7FateIcon`；`:1390` HUD；A4 翻牌另补 S15 | 重拍（`fatefresh`，`?panel=fate`） |
| S07 | 试炼斗法 | **必须重拍** | 旧 HUD 主角头像 + 旧顶栏/底栏图标 | 斗法面板未改；`src/scenes.js:1390` / `scenes.html` 顶栏图标 B4 替换 | 重拍（`mid`，`cardDuel`） |
| S08 | 丹道制符 | **必须重拍** | 旧 HUD 主角头像 + 旧图标；丹房旧 H04R 位图图标 | `src/icons-w7.js` / `src/scenes.js:102` `w7SkillIcon`；B4 替换表 §5 `h04r-icon-pill/talisman` → `w7-skill-dan/fu` | 重拍（`mid`，`?panel=alchemy`） |
| S09 | 云游 · 御剑 | **可以保留** | 无 W7 改动入镜 | `yujian.html` 独立 3D 页无 scenes HUD / B3 立绘 / B4 图标；B4 替换表 §11 明确 3D 页未动；B6 只改后山；B1 主视觉仅用于加载页（截图已过加载）；A4/D4/D5/E2 均在主游戏 | 保留 `p20-s09-yujian-v0.4.0-{1440x900,390x844}.png` |
| S10 | 后山秘境 | **必须重拍** | 旧 0.4.0 后山光照/机位/雾/水面/光柱 | `src/shijing.js:59-65` LIGHTS；`src/shijing/backmount.js` 五景机位/灯火/雾/水面；`src/shijing/fx.js` 光柱/水面 shader（W7-B6） | 重拍（`mid`，`shijing.html`） |
| S11 | 结局 / 大限 | **必须重拍** | 旧大限页无 E2 终章页；旧 HUD 头像 + 旧图标 | `src/life.js:8299+` `ENDING_CHAPTERS/endingChapter`；`src/scenes.js:555-598/9303` 终章页接入；`scenes.html:4452+` `.end-chapter`；HUD B3/B4 | 重拍（`ending`，`window.__scene.death()`） |
| S12 | 跨世图鉴 | **必须重拍** | 旧 HUD 头像 + 旧图标；图鉴分类无 B4 `w7-codex-*` 图标 | `src/codex.js:596/611/619` `cxIcon` / B4 图鉴 10 类 + 新玩法 6 类；HUD B3/B4 | 重拍（`mid`，`?panel=codex`，滚到旧册段） |
| S13 | 人物命簿 | **必须重拍** | 青梧/陈执事/白棠/主角旧立绘；旧图标 | `src/scenes.js:348-394` B3 立绘层；`:6460/6577/10916` 人物面板/身边人/HUD 接线；B4 图标 | 重拍（`mid`，`?panel=bio`） |
| S14 | 渡劫三问 | **必须重拍** | 旧 HUD 主角头像 + 旧顶栏/底栏图标 | 渡劫台面板背景沿用旧图未改；HUD `src/scenes.js:1390` + `scenes.html` B4 图标 | 重拍（`trib`，`?panel=tribulation`） |
| S15 | 命格翻牌（A4） | W7 新增 | — | `src/scenes.js:8530-8718` FATE_FLIP / `renderFateOverlay`；`scenes.html:3160-3288` `.fp-*` / `.fc-*`；`index.html` 新开一世 → 首卡 → 翻牌 | 新增 1920×1080 / 390×844 |
| S16 | 年度行动卡（D4） | W7 新增 | — | `src/annual-cards.js`；`src/scenes.js:1913-2190` `openAnnualCards`；`scenes.html:1753-1841` `.d4-*` | 新增 1920×1080 / 390×844 |
| S17 | 破境演出（D5） | W7 新增 | — | `src/break-cine.js` 四境编排；`src/scenes.js:11455-11459` `playBreak` 委托；`scenes.html:800-976` `.bc-*` | 新增 1920×1080 / 390×844 |
| S18 | 结局终章页（E2） | W7 新增 | — | `src/life.js` `endingChapter()`；`src/scenes.js:571/9303` `endingChapterHtml`；`scenes.html:4452-4496` `.end-chapter` | 新增 1920×1080 / 390×844 |

## 为什么不一律重拍

- S09 的 `yujian.html` 是独立 3D 页：不加载 `scenes.html` 的 HUD / B3 立绘 / B4 图标，B4 替换表明确“3D 页未动”，B6 只改后山，B1 只用于加载页；旧图仍是当前真实画面，保留可省 2 张工时。
- 其余 24 张（S02–S08 / S10–S14）都在画面里露出至少一项 W7 已替换的可见元素：旧 HUD 主角头像（B3）或旧图标（B4）几乎覆盖全部主游戏页；S05/S13 额外露出旧 NPC 立绘；S10 是 B6 后山光照；S11 缺 E2 终章页。
- S01 已由 W7-V1 重拍，本卡不重复拍；但因 B8F 未合入 baseline，画面仍为旧标题主视觉，已在报告标为待 lead 合 B8F 后重拍。

## 证据

- 新图与逐张校验：`docs/packaging/store-assets/SCREENSHOTS.md`、`docs/packaging/store-assets/capture-manifest.json`
- 抓拍结果：`docs/review/w7/SS/capture-result.json`（每张 console errors / overflow_x / scroll_width / inner_width / SHA-256）
- 抓拍脚本：`docs/review/w7/SS/tools/capture_w7ss.py`
