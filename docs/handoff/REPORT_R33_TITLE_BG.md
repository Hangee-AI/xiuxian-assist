# REPORT_R33_TITLE_BG · 官网首页新视角主视觉 + 2.5D 动效（1.0.0-rc.14）

生成：2026-12-26（R-34 收口时补齐入库；rc.14 已由发布链上线，发布库 main `0c912ba`）

## 1. 玩家看到什么
- 1440 首页：`assets/scenes/title-r33-landscape.webp`（2560×1440，新视角「洞天回望」：右侧云海楼阁 + 左侧 1/3 暗部留给「灵墟 / 马善政题」+ 菜单）。不再用 `gate-v2` / `keyart-v3-a` / `gate-lite` / `art/w7/keyart-*`。
- 390 首页：`assets/scenes/title-r33-portrait.webp` 竖版安全构图，标题/主按钮/更多/命簿/更新笺/健康忠告均可读、不重叠、不横向溢出。
- 2.5D 动效：镜头缓推 15s（scale 1.03→1.08 往复）+ 3 层雾带横向漂移（48s / 35s / 26s）+ 暖灯呼吸；首帧为静图 + LQIP 不白屏；`prefers-reduced-motion` 下全部停动、两帧字节一致。

## 2. 验收证据（`docs/review/r33-title/`）
- before/after：`before-1440-home.png` / `before-390-home.png`、`after-1440-home.png` / `after-390-home.png`；对照 `compare-1440-home.png` / `compare-390-home.png`。
- 动效两帧差：`motion-report.json`（after-1440 帧差均值 5.849、p95 22、pct_gt6 24.87%；before-1440 均值 1.409；after-390 均值 3.556；reduced 四组 max=0 / identical=true）。
- 旧图请求 0：`old-refs-audit.txt`（index/scenes/panorama/r25-play/sw 的 dist 版 grep 全 0；Network 实拍见 `r33-shots-after.log`：首页旧图请求 0）。
- 旧素材未删：同审计列出 `gate-v2.jpg`、`keyart-v3-a.jpg`、`gate-lite.webp`、`art/w7/keyart-title-*` 仍在源树（只停引用）。
- 性能：`test-title-page.json` 390 FCP 252ms（≤1.5s）；`qa-walk` 双视口全绿；`release-check` 67/0；线上 `verify-live` 6/6（rc.14 发布回执见 LEAD_NOTES）。
- 证据日志：`logs/build-all.log`、`logs/release-check.log`、`logs/test-title-page.json`、`logs/test-first-card.json`、`logs/test-fate-flip.json`、`logs/qa-walk-result.json`、`logs/r33-shots-after.log`、`logs/boot-network.log`。

## 3. 实现要点（源码）
- `index.html` `#title-bg` 改为 `title-r33` 图 + `.r33-mist` 三层（横/竖版替换）+ `r33Push`/`r33Drift`/`r33Glow` 动画；`@media (prefers-reduced-motion: reduce)` 全停。
- `scenes.html` `#lx-boot` 换为新图（旧 W7 keyart 引用清 0）。
- `sw.js` 缓存版本随 rc.14 升级；`src/site_news.js` 增加 rc.14 条目。
- 旧图/旧立绘/旧 8 首 BGM 未删；无 3D、无新玩法、无 R25 样张接入。

## 4. 没做 / 留待
- rc.14 回执当时未写（本轮补在 LEAD_NOTES 顶部）。
- R-34 另做 390 首页安全区复核（见 REPORT_R34_BATCH1 §X-07）。
