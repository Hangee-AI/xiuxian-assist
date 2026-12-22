# R-29 · 看得见的改动（批 1 → rc.9）

> 执行：2026-12-22 · 云端 VM + HANG SSH 补推发布库 · 线上 https://xiuxian1-a10.pages.dev

## 批 1（1.0.0-rc.9）玩家打开会看到

1. **17–22 岁每年多一张「第一幕」钩子卡**：走完当年主卡后自动接一张 `r27_h01_*`（茶、旧书、剑穗、旧信等 21 张池），不抢主卡、不推迟出身/拜师/立愿/择路/首账/切片。120 世 life 口径：**16–22 岁至少 1 张 = 120/120（100%）**，**21/21 可达**，累计 **448 世次**；改前 rc.8 同口径 **0/120**、20/21。
2. **标题页新增「本版新事 · 1.0.0-rc.9 更新了什么」**：点开即看 rc.5–rc.9 已上线改动（每版 1–2 条，短句）；面板 Esc/关闭可关，不改存档与抽卡。
3. **首 30 分钟年份表落到可测产物**：`scripts/timeline-report.mjs` 输出 `docs/review/r29-timeline/timeline.md|json`；固定种子 16–24 岁无空白年，17–22 岁每年都见到 1 张 H-01（22 岁主卡即 H-01，其余为副卡），16 岁首卡后也有 1 张。

## 怎么验的

- 构建：`TEMP=$PWD/.tmpbuild TMP=$PWD/.tmpbuild npm run build:all` → 通过；`npm run release:check` → 全绿。
- 门禁：`node scripts/validate-content.mjs` → 0 ERROR 全绿；`npm run metrics:gate` → PASS（含 280 世 12/12、合并最高 ≤13.2%，内容字数/旧→新口径未变，未动 R-19 历史常量）。
- 浏览器：`test-first-card` PASS 10/0；`test-fate-flip` PASS 31/0；`test-title-page` PASS 31/0；`test-first-hour` PASS 88/0（WARN 1 为已知陈执事记忆点）；`test-save` PASS 29/0。
- 120 世 H-01：`node scripts/reachability-report.mjs --runs=120 --seed=20261216 --mode=life --breakLeft=20` → `PASS H-01 命中 ≥18/21 = 21`、`PASS H-01 每世 16–22 见到 = 100`；日志 `docs/review/r29-batch1/h01-reachability-120.log`。
- 线上复验：`verify-live.json` 6 PASS / 0 FAIL——`webVersion=1.0.0-rc.9`、`assets/index-dPdFpsp0.js`、`assets/index-DSYPYhXB.css`、`/scenes.js` 3,223,090B sha1 `f738241a8fab9bb4f6464e63ce59ee6af83fe20c`（与本地 dist、发布树一致）；关键页 11 个 200。
- 线上标题 + 更新笺双视口实拍：`docs/review/r29-batch1/live-1440-02-news.png`、`live-390-02-news.png`；同机位 before/after：`before-1440-01-title.png`（rc.8 线上）→ `after-1440-01-title.png` / `after-1440-02-news.png`（rc.9 本地 dist）。
- 发布：源码/证据 commit `e3ff032`（assist）；发布库 main `af5c035`（tree `7e958b74de4b1405e02e5f1e0fb269b83b27c4fe`，HANG SSH 推上）。

## 被卡住 / 没做的如实说

- 本批**只有 2 个玩家肉眼可见变化**（H-01 副卡 + 本版新事）；第 3 项「首 30 分钟时间线」是 QA 产物，不是新界面。
- H-01 副卡实际卡面截图未单独截到：标题页不挂载 `__scene`（场景模块要进游戏才加载），本轮用 120 世命中日志 + 时间线表证明；下批补进游戏后实拍。
- 线上 390 整局 `qa-walk` 本轮未重跑；上一轮 rc.8 线上复验卡在 `/panorama` 首帧慢（外网），已记在 rc8-qa。
- 若干旧内容 Gate 仍 FAIL（不可达事件 592、链开头 7、首见 max 206 等）是已知旧基线，非 H-01 门槛；`metrics:gate` 的披露未达项已按口径披露。
- 等用户拍板：R25-A 4 项、R25-B/C 方向、七载命簿接入、音效挑选、剪映 8 首 BGM 授权、真人试玩、Steam 信息；未拍板不改默认。
