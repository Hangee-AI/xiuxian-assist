# R-35 · 发售级冲刺（Release-Grade Pass）派单

> 2026-12-28 · lead 写给接手 AI（云端 VM lead）。用户原话：**「达不到发售级别 继续优化」**（12-28 10:34）。
> 当前线上 **1.0.0-rc.15**（发布库 main `7f0d627`；线上核对通过：`index-DXZgnvwX.js`、`scenes.js` 3,104,058B sha1 `ac08df7d…`、`sw.js` v9；回执已写进镜像 main `LEAD_NOTES` `c36cdf7`）。
> 本派单 = 把「能玩」推到「可发售」的下一轮；**不再新增系统、不再重构界面**，只做四件事：**声音落地、立绘补齐、前 30 分钟/整局体验、发售级 QA 与物料**。

## 0. 一句话目标

一个没听过《灵墟》的玩家：打开首页 → 3 分钟内看懂这是什么游戏 → 30 分钟内有一次「我想知道后面会怎样」的冲动 → 80 岁大限时想再开一世；全程**没有明显短板**（音效不是电子蜂鸣、人物不撞脸不破图、不卡不崩、手机能玩），拿出来能截图、能录 30 秒预告、能给别人试玩。

## 1. 基线（rc.15，别推翻）

- 内容：事件 **740** / 中文 **380,378** / 开篇 72 / 回响链 76 / 280 世 12/12（合并最高 ≤13.2%，R-19 常量不动）；人物 54；结局 107 套件。
- 交互：全部方框选项清零（年度行动/心魔三问/渡劫三问/破境全屏 VN + 右下签条；事件卡 VN；身份前置；命格签筒/出身六槽）；全界面整页化；首页新视角 + 2.5D 动效。
- 立绘：旧库 85 + W7 16 + H04R 24；`art` 优先 / `who` 兜底；W7B3/H04R 开关关；8 位新人物（苏持/姜蘅/阿拾/石大壮/洛清/宋绫/顾青/阿九）= 换色图。
- 声音：BGM = 旧 8 首（保留、授权待用户）；音效 = 当前合成音（24 类×3 候选在 `/audio-audition/` 与设置「音效试听」，**72 条一条没接**）。
- 证据/脚本：`docs/review/r34-batch1/`、`scripts/qa-walk.mjs`、`scripts/verify-live.mjs`、`scripts/release-check.mjs`、`docs/handoff/{REPORT_R34_BATCH1,EVENT_AUDIT_R34,R34_FIRST30_TIMELINE,R34_MIDGAME_STATS,R34_PORTRAIT_MAP,E-02_AUDIO_INTEGRATION_PLAN,QA_R27_B01_FIRST30MIN_2026-12-22}.md`、`docs/review/audio-audition/choices.md`。
- 红线（照旧）：不删旧素材、不动物旧 8 首 BGM、不改 R-19 常量、不重开 R22/R22v2/3D、不把 R25 样张接进主流程、不 git add -A、不打印/入库 token、不靠改断言抹 FAIL；改动必须有 1440/390 before/after 截图 + 0 pageerror；新数字写旧→新。

## 2. R-35 任务卡

### T1 音效落地（P0 · 最优先，用户点名过「音效一定要改」）
- 按 `docs/review/audio-audition/choices.md` 的推荐+★清单，在 24 类×3 候选中**定一版默认**（★：14-card-flip / 15-brush-write / 16-seal-stamp / 17-ledger-settle / 18-thunder / 19-sword-ring / 03-evolve / 20-break-fail / 21-skill 全用推荐项）。
- 按 `docs/handoff/E-02_AUDIO_INTEGRATION_PLAN.md` 接入 24 类事件（卡翻面/落笔/盖章/落账/雷劫/剑鸣/破境成/败/试炼命中/暴击/心魔/渡劫/年度行动/结果页/成就/叫住/回响/大限/轮回/开卷…）；默认 = 新真音效；旧合成保留为「经典合成」可切；音量滑杆/静音生效并持久化（`lingxu.audio.*`）。
- 设置页试听同步：已接入项标「已接入」，其余仍可试听但注明「候选（未接入）」；音频缺失/加载失败零报错回退旧合成；不破坏 BGM 双叠播修复；未选中的 48 条**不进包**或仅留试听页（不新增首包负担）。
- 验收：24 类触发实测（每个至少 1 张截图/录屏帧 + 控制台 0 错）、静音/音量持久化、390 可操作、`docs/review/r35-audio/`；报告 `R35_AUDIO.md`。
- 待用户可随时改编号（"14 用 B、3 用 C…"），所以映射表写成配置（`src/audio_map.js` 或等价）便于替换。

### T2 立绘补齐（P0）
- 8 位新人物独立立绘（苏持/姜蘅/阿拾/石大壮/洛清/宋绫/顾青/阿九）：
  1) 用户若供图优先用（命名 `docs/handoff/r35-portraits/<key>.png`，1024 竖图，融合进 `assets/npc/`）；
  2) 否则先从 W7 16 张 + 旧库 85 张里各挑一张气质/性别/年龄相符的**独立图**（互不撞图，覆盖 8 人）；lead 能生图则按旧库画风生成 8 张；
  3) 不许继续用「换色图」当最终态；不许同一张图给两个人。
- `docs/handoff/R35_PORTRAIT_GAP.md`：54 人物 × {独立图 / 复用图 / 占位} 三态清单 + 撞图检查 + 8 新人映射表；人物志/对话/事件卡/叫住卡落图一致；人物志 0 破图；390 可读。
- 验收：`naturalWidth>0` 全过、8 人互不相同、对比图 `docs/review/r35-art/`；提示词包（如生成）`R35_PORTRAIT_PROMPTS.md`。
- 顺手：场景/事件卡缺图统计（`who`/`art` 覆盖率、空图占位清单），能补的补，不能补的写明。

### T3 前 30 分钟 & 前 2 小时体验重排（P0）
- 按 `QA_R27_B01_FIRST30MIN_2026-12-22.md` + `R34_FIRST30_TIMELINE.md` + 当前 740 池重排：0–5 分钟（身份→命格→第一张卡→第一笔账→测灵根，每步有反馈、≤3 次无效点击）；5–15 分钟（第一次选择后果、第一次叫住、第一个小转折）；15–30 分钟（第一次破境/试炼/人情账 + 明确「今年想做什么」）；前 2 小时（60–80 岁前 2–3 次命运节点/回响/大限）。
- 首次出现系统时**一句**非说教提示（可关，不弹窗教学）；HUD 每年有「下一步去哪」指引（`待办` 徽标已有，补齐"去 xx"文案）。
- 验收：`docs/review/r35-first30/` 时间线（≥12 张实拍）+ 0 空窗/0 死路；报告中列出「哪些卡被前移/替换/删」旧→新；不靠加卡堆量（目标 740 上下）。

### T4 内容二轮（P1）
- R-34 遗留 B 类 24 张合并收尾；回响链体感抽查 10 条（触发前置/提示/收货反馈）；结局/成就可达性重跑（280 世 12/12 不降）；长卡（>160 字段落）分页可读性抽查；撞车/重复/去 AI 味全量扫描 + 抽 20 张「像人写」审校记录；**不新增总量**。
- 验收：`R35_CONTENT_AUDIT.md`；`metrics:gate` 24/24；`validate-content` 0 ERROR。

### T5 系统深度与平衡（P1）
- 斗法/丹道/破境/年度行动：一轮 80 岁内至少 2 条可行 build（剑修/丹修/符修/人情/背业…）；资源闭环；失败可挽回；200 世统计（结局分布/平均寿元/破境成功率/负债率/回响触发率）写 `R35_BALANCE.md`；改动前后对比 + 不改 280 世合并门槛。
- 不做新系统；只调数/排期/文案。

### T6 整局稳定 & 发售级 QA（P0 · 与 T1–T3 同批交付）
- `qa-walk` 双视口跑满：新开一世 → 身份/命格 → 首卡 → 测灵根 → 整世 → **80 岁大限 → 重入轮回 → 第二世（继承/新选择）** → 存档/读档/导入导出；之前多停在 68 岁/1200 步，这轮必须跑穿。
- 多世 3 世连续：继承/账本/资产/成就/图鉴累积正确；存档 3 档 + 3 备份 + JSON 导入导出实测；损坏存档/无网/离线回退。
- 390 触屏（点击/滚动/字号/横屏提示/首屏）；性能（FCP ≤1.5s、切页 ≤300ms、首包不增）；无障碍（字号/高对比/减动效/键位重绑）；错误边界（图片 404/JS 异常/音频失败不白屏）。
- 证据 `docs/review/r35-qa/` + `QA_R35_RELEASE_GRADE.md`（列出已知遗留，不藏）。

### T7 发布物料 & 真人试玩包（P1）
- 商店/宣发：5–8 张 1920×1080 截图（标题/首卡/舆图/对话/年度行动/破境/大限/图鉴）+ 20–30s 预告片脚本（画面顺序+字幕+节奏点）+ 商店文案（一句话/一段简介/特色 5 条/标签）+ 图标 512 + 封面；`docs/handoff/R35_STORE_KIT.md`；截图存 `docs/review/r35-store/`。
- 真人试玩包：30 分钟试玩脚本、观察记录表、5–8 个问题、招募话术；`docs/handoff/R35_PLAYTEST_KIT.md`；找 5 人试玩并回收（用户侧找人也行，lead 给包）。
- Steam 字段（名称/简介/标签/价格/语言/日期/配置）留空待用户，不代填。

## 3. 分批与交付

- **批 1（P0，先交，建议 ≤48h）**：T1 + T2 + T3 + T6 的全链路回归；先 T1/T2（截图+映射表），再 T3/T6。
- **批 2（P1）**：T4 + T5 + T7。
- 交付方式照旧：源码/文档推 `relay/r35-a`（基于 `relay/r34-a` cc92ad7f 或当前 main 树）；发布增量推 `relay/rc16-delta`（基于线上 rc.15 发布树 `7f0d627`，只放变更文件）；`REPORT_R35_BATCH1.md`、`LEAD_NOTES` 回执、`docs/review/r35-*`、`docs/handoff/R35_*.md` 全入 git；发布库 main 由 HANG/本机 lead 叠加 delta（VM 若仍 403/SSH 不通，回执里写清"待补推"）。
- 门禁：`build:all`、`release:check` 67/0+、`validate-content` 0 ERROR、`metrics:gate` 24/24、`qa-walk` 双视口（含整局）全 PASS/0 FAIL、`verify-live` 6/6（上线后）、before/after 1440/390、0 pageerror。
- 回执写清：旧→新数字（事件/字数/立绘覆盖率/音效 24 类）、没做到项、待用户项。

## 4. 待用户（不阻塞开工）

- 音效：R-35 按推荐先接一版，用户可随时按编号换（"3B 5C…"）；
- 8 位新人物：用户若供图 → 优先用；否则按 T2 方案 2/3；
- 旧 8 首 BGM 授权（剪映素材库）、R25 方向、真人试玩、Steam 信息：拍板前不接/不代填；
- 用户如再发新 bug/截图：当轮最高优先，压过本派单其他项。

## 5. 锚点（改前先看）

- 音频：`docs/review/audio-audition/choices.md`、`docs/review/audio-audition/MANIFEST.md`、`docs/handoff/E-02_AUDIO_INTEGRATION_PLAN.md`、`src/w7b5.js` / `scenes.html` 里音频相关、`docs/review/r34-batch1/`；设置「音效试听」在 scenes 设置页。
- 立绘：`src/scenes.js` 的 `H04R_PORTRAITS` / `W7B3_PORTRAITS` / `portraitUrl()`、`src/data_people*.js` 的 `art`、`public/assets/npc/`（85）、`public/assets/npc/w7/`（16）、`docs/handoff/R34_PORTRAIT_MAP.md`。
- 首 30 分钟：`src/life.js`（排期/开链/`drawEvent`）、`src/scenes.js`（`openAnnualAction`/VN/`_openFirstRun`）、`docs/handoff/QA_R27_B01_FIRST30MIN_2026-12-22.md`、`R34_FIRST30_TIMELINE.md`。
- 回归：`scripts/qa-walk.mjs`、`scripts/verify-live.mjs`、`scripts/release-check.mjs`、`docs/handoff/QA_R27_BATCH3_2026-12-22.md`、`docs/review/r34-batch1/`、`docs/handoff/PUBLISH_RUNBOOK.md`。
- 线上：https://xiuxian1-a10.pages.dev （rc.15）；发布树本机 `C:\Users\18007\Documents\deepseek-harness\default-workspace\.publish-tree`（HEAD 7f0d627）。

## 6. 可转发话术（发给接手 AI）

> 《灵墟》rc.15 已上线核对通过（发布库 7f0d627；回执已进镜像 main `LEAD_NOTES`）。用户 12-28 指示「达不到发售级别 继续优化」→ 按 R-35《发售级冲刺》开工，全文 `docs/handoff/DISPATCH_R35_RELEASE_GRADE.md`（镜像 `dispatch/R-35`）。
> 目标：不新增系统、不再重构界面，把「能玩」推到「可发售」。批 1（P0）四件：
> ① T1 音效落地：按 `audio-audition/choices.md` 推荐定 24 类默认（★清单优先），接真音效、旧合成留「经典合成」可切、音量/静音持久化；试听页标已接入；映射表可换编号。
> ② T2 立绘补齐：8 位新人物（苏持/姜蘅/阿拾/石大壮/洛清/宋绫/顾青/阿九）各一张独立立绘——用户供图优先；否则从 W7 16 + 旧库 85 里各挑气质相符独立图（不撞图），能生图则按旧库画风生成；`R35_PORTRAIT_GAP.md` 54 人三态清单 + 0 破图。
> ③ T3 前 30 分钟/前 2 小时重排（0–5/5–15/15–30/60–80 岁节点，一句提示不弹窗，HUD 下一步指引），出时间线实拍。
> ④ T6 发售级 QA：qa-walk 双视口跑穿「新开一世→80 岁大限→重入轮回→第二世→存档/读档/导入导出」+ 3 世连续 + 390 触屏 + 性能 + 无障碍 + 错误边界。
> 批 2（P1）：T4 内容二轮（含 R-34 遗留 B 类 24 张合并、回响链抽查、结局可达、去 AI 味审校，不增总量）；T5 系统深度/平衡（200 世统计、≥2 条 build，不增系统、R-19 常量不动）；T7 商店物料（8 张 1920 截图 + 20–30s 预告片脚本 + 文案/图标/封面）+ 真人试玩包（30 分钟脚本/记录表/问题/话术）。
> 交付：`relay/r35-a` + 增量 `relay/rc16-delta`（基于 7f0d627，只放变更文件）+ `REPORT_R35_BATCH1.md` + `docs/review/r35-*` + `R35_*.md`；门禁全绿；VM 推不上就写「待补推」，本机 lead 补推。
> 红线：不删旧素材、不动物旧 8 首 BGM、不改 R-19 常量、不重开 R22/R22v2/3D、不接 R25 样张、不 git add -A、不打印/入库 token、不改断言抹 FAIL；改动要有 1440/390 before/after 截图 + 0 pageerror；新数字写旧→新。
> 待用户（不阻塞）：音效可随时按编号换；8 人若用户供图优先；剪映 BGM 授权、R25 方向、真人试玩、Steam 信息拍板前不接/不代填；用户新 bug 最高优先。
> 现在线上 rc.15：https://xiuxian1-a10.pages.dev 。先回报你对批 1 的 24h/48h 拆解与第一张实拍，再动手。
