# DISPATCH_R36 · 发售级收口（R-35 收尾 + 下一轮）· 2026-12-28 19:35

> 来源：用户 2026-12-28 19:31「下一轮更新优化」。
> 收件：接手 AI（云端 VM `lead`，仓库 `/home/user/lingxu`，交付分支 `relay/r36-a` / 增量 `relay/rc17-delta`）。
> 说明：本轮不再开新系统、不再重构界面；先把 R-35 已做的成果推上线，再把 R-35 派单里没做完的 P0 收口（音效 / 立绘 / 前 30 分钟 / 整局 QA），最后做内容二轮、平衡与发布物料。

## 0. 现状（2026-12-28 19:30 核对）

- 线上：`1.0.0-rc.15`（`index-DXZgnvwX.js`）；发布库 main `7f0d627`；镜像 main `ab29404`。
- `relay/r35-a` = `0b95da3a`，已含 R-35 批 1（`9280e05`）+ 同日 7 轮反馈：
  1. 「命里人 · 立命」只列真正见过/有往来/有亲疏的活人，无熟人不弹卡；
  2. 舆图 19 岁后每 2 年来访卡（登门请教/有人同行/顺路来坐），带真实代价；
  3. 全屏斗法（`#card-duel` 100vw×100dvh、按地点选景、全宽渐隐结算）、15 秒出招倒计时、斗法期间隐藏底层卡片/HUD；
  4. 斗法敌方改用真实妖兽/人物立绘（`src/duel_stage.js` + `duelFoeArt()`，与后山遇兽同套特效、冲步残影、飘字暴击、受击后仰、蓄力反击、倒地）；
  5. 百宝阁全景重绘（`pano/shop.jpg` 2688×1344）、全屏 RPG 商店（`panelShop()` 货架三页签 / 六折收货 / 390 竖屏）、柜台重做（20 件器物牌在木台面、拿在手里、左下对话+拿货区）；
  6. 全景奇遇 VN 化（`openWander()` → 左立绘 + 左下对白 + 右下签条，`body.in-wander`）；
  7. `qa-walk` 双视口 198 PASS/0 FAIL、`test-duel` 199/0、`test-actions` 75/0、`test-alchemy` 125/0；证据 `docs/review/r35-*`、`docs/review/r36-*`、`REPORT_R35_BATCH1.md`、`QA_R35_RELEASE_GRADE.md`。
- **rc.16 未上线**：`app-version.json` rc.16 已写，但缺可叠加的 `relay/rc16-delta`（或发布树 commit）；VM 对发布库 HTTPS 403、SSH 不通。**本轮第一件事是把 rc.16 推上线。**

## 1. 前置：rc.16 上线（P0，先做，不完成不动后面的新功能）

- 产出 `relay/rc16-delta`：基于线上发布树 `7f0d627` 的变更叠加，只含发布相关文件（`index.html`/`scenes.html`/`panorama.html`/`scenes.js`/`pano.js`/`sw.js`/`assets/*`/`app-version.json`/`THIRD_PARTY_LICENSES.txt`/`src/ui-r25.js` 等），≈18 个文件；附 `REPORT_RC16_DELTA.md`（文件清单 + 本地 sha1 + 本地 release:check / qa-walk 结果）。
- 上线后：`node scripts/verify-live.mjs --wait 240` 6/6；线上 1440/390 实拍（首页、舆图、斗法、百宝阁、全景奇遇）；更新 `site_news` 的 rc.16 文案；LEAD_NOTES 写「rc.16 已上线回执」；发 1 条 5 分钟可读简报。
- 若 VM 仍无法产出 delta：把 `/home/user/.publish-tree` 的 commit 推到 `relay/rc16-publish` 分支（含完整发布树），由 HANG/lead 直接推 main。

## 2. R-36 任务（P0 先做，P1 后做）

### R-36-A 音效正式落地（P0）
- 依据 `docs/review/audio-audition/choices.md`：24 类 × 3 候选。**默认先按「推荐」列定版**（★8 条：14-card-flip / 15-brush-write / 16-seal-stamp / 17-ledger-settle / 18-thunder / 19-sword-ring / 03-evolve / 20-break-fail / 21-skill）。用户可随时按编号换（映射表集中管理、一行改，不用重编）。
- 接入 24 类事件：卡翻面、落笔、盖章、落账、雷劫、剑鸣、破境成/败、试炼命中/暴击、心魔、渡劫、年度行动、结果页、成就、叫住、回响、大限、轮回、开卷……；**保留旧合成音**为「经典合成」可切换（设置页）；新增音量滑杆 + 静音，`localStorage` 持久化；试听页标注「已接入 / 候选」；无音频文件时零报错回退。
- 验收：24 类触发实测表（截图/录屏）；切「经典合成」恢复旧音；刷新后音量/静音保持；与旧 8 首 BGM 不叠播；`test-first-card`/`test-duel` 不回归；未选中候选不进包。映射表 `docs/handoff/R36_AUDIO_MAP.md`。

### R-36-B 立绘补齐（P0）
- 8 位新人物（苏持 / 姜蘅 / 阿拾 / 石大壮 / 洛清 / 宋绫 / 顾青 / 阿九）目前是换色图：**每人一张独立立绘**。优先顺序：① 用户供图（放 `docs/handoff/r36-portraits/<id>.png`，1024 高、透明底、半身）→ ② 若可生图，按 `R36_PORTRAIT_PROMPTS.md` 生成（风格=旧库水墨写意/写实半身，无文字无水印）→ ③ 从 `public/assets/npc/w7/`（16 张）与旧库 85 张中按气质/年龄/性别分配独立图，确保 8 人互不撞图且不撞已用人物。
- 全量盘点：`docs/handoff/R36_PORTRAIT_GAP.md`——54 位人物「独立新图 / 复用旧图 / 占位」三态；人物志、对话卡、事件卡、账本、图鉴逐一检查 `naturalWidth>0`、0 破图、390 可读；不删旧素材。
- 验收：8 人独立 + 对比图（1440/390）；人物志滚动截图；0 破图。

### R-36-C 前 30 分钟 / 前 2 小时重排与验收（P0）
- 目标：任何 5 分钟内都有「值得点一下」的东西；每年 HUD 有「下一步」指引；系统首现用一句非说教提示（不弹窗教学）。
- 按 B-01 与 `R34_FIRST30_TIMELINE.md` 核 0–5 分钟 / 5–15 / 15–30；新增的来访卡（19 岁后每 2 年）补中段活人感，但 16–24 岁、30–60 岁仍要逐段核空窗；60–80 岁前至少 2–3 次命运节点/回响/大限。
- 交付：`docs/handoff/R36_TIMELINE.md`（分钟轴×事件/目标/截图）+ 每段 1440 截图；0 空窗、0 死路。qa-walk 固定 seed 跑一局 0→80 岁，清点 events/yearChoices/duels/visit 卡数量。

### R-36-D 整局 QA（发售级，P0）
- `qa-walk` 双视口（1440×900 / 390×844）**跑穿全生命周期**：新开一世 → 身份/命格/出身 → 首卡 → 80 岁大限 → 重入轮回 → 第二世（继承/新选择）→ 存读档/导入导出；至少 3 世连续；不用旧脚本停在 68 岁。
- 390 触屏（点击/滚动/字号/横屏提示）；性能（FCP≤1.5s、切页≤300ms、首包不增）；SW 更新与离线；错误边界（缺图/存档损坏/音频失败）；无障碍（字号/高对比/减动效/键位）；旧脚本同步（`r32-shots` 斗法段、`qa-walk` 斗法/百宝阁/奇遇覆盖）。
- 交付：`QA_R36_RELEASE_GRADE.md` + `docs/review/r36-qa/`（含 `qa-walk-result.json`、失败项修复记录、0 pageerror 证据）。

### R-36-E 内容二轮（P1）
- R-34 遗留：B 类 24 张合并收尾；回响链体感抽查 10 条（前置、提示、收货反馈）；结局/成就可达性重跑（280 世 12/12 不降）；长卡抽查（>160 字分页/折页）；去 AI 味审校 20 张并记录；撞车/重复扫描。**不新增事件总量**（维持 740 上下，动作=改不是加）。

### R-36-F 系统深度与平衡（P1）
- 200 世统计（结局分布、平均寿元、破境成功率、负债率、斗法/斗法败率）；8 旬内至少有 2 条可行 build（剑修/丹修/符修/人情/背业…）；资源（灵石/药/符/道行/寿元）产出-消耗闭环；失败可挽回；斗法 15s 倒计时手感复核（不逼死慢思考：可调 20s？先测）；**R-19 常量不动**（280 世合并最高 ≤13.2%）。交付 `R36_BALANCE.md`。

### R-36-G 发布物料 + 真人试玩包（P1）
- 商店：5–8 张 1920×1080 截图（标题/首卡/舆图/对话/年度行动/破境/斗法/大限/图鉴）；20–30s 预告片脚本（画面顺序+字幕）；一句话/一段简介/特色 5 条/标签；图标 512；封面。交付 `R36_STORE_KIT.md` + `docs/review/store/`。
- 真人试玩包：30 分钟试玩脚本、观察记录表、5–8 个问题、招募话术 → `R36_PLAYTEST_KIT.md`。Steam 字段（名称/简介/标签/价格/语言/日期/配置）留空待用户，不代填。

## 3. 批次与时间

- 批 1（P0）：前置上线 → R-36-A（音效）→ R-36-B（立绘）→ R-36-C（前 30 分钟）→ R-36-D（整局 QA）。24h 内先交「上线 + A/B」一版；48h 内交齐批 1。
- 批 2（P1）：R-36-E、R-36-F、R-36-G，72h 内。每批单独回执 + 可上线增量（`relay/rc17-delta`）。
- 每批必须：`build:all` + `release:check` 全通过；`validate-content` 0 ERROR；`metrics:gate` 24/24；`qa-walk` 双视口 0 FAIL；before/after 1440/390 截图；0 pageerror；报告 `REPORT_R36_BATCH1.md`；回执写进 LEAD_NOTES 顶部。

## 4. 红线（照旧）

- 不删旧素材/旧图/旧 8 首 BGM；不改 R-19 常量；不重开 R22/R22v2/3D；不接 R25 样张进主流程；不 `git add -A`；token 不打印；不靠改断言抹 FAIL；新图标/新音效必须可回退；所有用户可见改动必须 before/after 截图 + 报告；数据改动必须改旧→新逐条记；不做的写「如实说」。
- 旧 8 首 BGM 授权未确认（剪映素材库）→ 继续现状；音效候选未拍板 → 本轮按推荐定版，随时可换。

## 5. 验收锚点（不迷路）

- 发布：`scripts/release-check.mjs`、`scripts/verify-live.mjs`、`scripts/build-viewer-test.mjs`、`scripts/slim-dist.mjs`；发布库 `Hangee-AI/xiuxian-little-game-`。
- 音频：`docs/review/audio-audition/choices.md`、`docs/handoff/E-02_AUDIO_INTEGRATION_PLAN.md`、`src/sfx`（现合成音实现）。
- 立绘：`src/scenes.js` `H04R_PORTRAITS` / `W7B3_PORTRAITS` / `portraitUrl()`；`src/data_people*.js`；`public/assets/npc/{,w7/,h04r/}`。
- 人物逻辑：`src/data_fate.js` `candidates()`；`src/life.js` `socialVisitFor()`。
- 斗法：`src/duel_stage.js`、`src/arena.js`、`src/scenes.js` `renderCardDuel()/duelFoeArt()`、`scenes.html` `#r36-duel-stage`。
- 商店：`src/scenes.js` `panelShop()`、`scenes.html` `#r36-shop-ui`、`public/assets/pano/shop.jpg`。
- 回归：`scripts/{qa-walk,test-first-card,test-fate-flip,test-actions,test-duel,test-alchemy,test-endings,test-first-hour,test-breaking,test-heartdemon,test-save}.mjs`。

## 6. 待用户（不阻塞本轮）

- 音效：默认按推荐（★8）已定；要换给编号（如「3B 5C 6C 其余按推荐」）。
- 8 位新人物：有图就放 `docs/handoff/r36-portraits/`；没有就按上面对策。
- 剪映旧 8 首 BGM 商用授权；R25 方向；真人试玩（≥5 人）；Steam 主体/定价/语言/日期。
- 新事件/新玩法/新世界：等本轮收口后再单独立项。

## 7. 可转发话术（贴给接手 AI）

> R-36「发售级收口」派单已写进镜像 `Hangee-AI/xiuxian-assist`：`docs/handoff/DISPATCH_R36_RELEASE_CLOSE.md`（main 最新 commit / `dispatch/R-36` 分支，同一提交）。请先 `git fetch` 并读它 + `docs/handoff/LEAD_NOTES.md` 顶部。要点：① 先把 relay/r35-a（rc.16，7 轮反馈）产出 `relay/rc16-delta` 推上线并 verify-live 6/6、实拍 1440/390、site_news/回执；② R-36 批 1（P0）：A 音效正式落地（按 audio-audition/choices.md 推荐定 24 类、保留经典合成可切、音量持久化）、B 8 位新人物独立立绘 + 54 人立绘盘点、C 前 30 分钟/前 2 小时逐分钟重排与实拍、D qa-walk 双视口跑穿「新开一世→80 岁大限→重入轮回→第二世→存读档/导入导出」+ 3 世 + 390 + 性能 + 无障碍 + 错误边界；③ 批 2（P1）：E 内容二轮（B 类 24 合并、回响链抽查、结局可达、去 AI 味、不增总量）、F 200 世平衡与 build、G 商店物料 + 真人试玩包；④ 验收/红线/锚点见派单；每批交 REPORT_R36_BATCHx + 增量 relay/rc17-delta + LEAD_NOTES 回执；rc.16 上线前别开 R-36 新功能。
