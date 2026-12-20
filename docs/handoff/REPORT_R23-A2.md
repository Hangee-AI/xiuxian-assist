结论：**PASS（A2 实测与证据完成）**——开场 30 秒完整节拍表已按实测落表；首卡中位秒数、旁白/amb 音频层、跳过干净度、二周目是否自动缩短均给出数据与证据。**实测发现：完整链路首卡中位 31.69 s（1920×1080）/ 28.57 s（390×844，均从点「新开一世」起算），超出 §1/§2-A2 的 ≤20 s 预算；二周目不会自动缩短。**按任务要求「不私自删段」，本轮**未改** `src/pano.js` / `src/main.js` / 视频与旁白，优化方案与代价见 §5，**待 lead 定**；跳过链路干净（点「跳过 ›」后 2.47 / 2.56 s 到首卡，音频全停、BGM 正常接上）。

> 日期：2026-12-20 · 卡：R-23 A2 开场 30 秒
> 基线：`deliver/W8-INT2 @ fb2852fbedc8c7a0f6f6525c2be71b679984fa83`（含 H1–H4 终版）
> 工作分支：`deliver/R23-A1`（同分支交付 A1/A2 两份报告；A2 只加证据/工具，未改流程代码）
> 口径：`docs/handoff/DISPATCH_R23_LAUNCH_GRADE.md` §1 / §2-A2 / §5

## 1. 实测结论速览

| 指标 | 1920×1080（3 次中位） | 390×844（3 次中位） | 预算/判定 |
|---|---:|---:|---|
| 首卡：点「新开一世」→ 首卡可见 | **31.69 s**（31.46 / 31.69 / 32.90） | **28.57 s**（28.40 / 28.57 / 28.62） | 预算 ≤20 s（目标 ≤15 s）→ **超预算** |
| 首卡：点「点击·入墟」起播 → 首卡 | 28.62 s | 26.32 s | — |
| 首卡：打开标题页 → 首卡 | 32.88 s | 29.51 s | — |
| 入场链（起播→`#intro` 隐藏，含 1.3 s 淡出） | 25.71 s | 24.34 s | 源视频名义 22.38 s + 淡出 1.3 s ≈ 23.68 s；无头 Chrome 播放开销 +0.7–2.0 s |
| 旁白与 amb 是否叠音 | 是**设计叠层**：amb 循环 + 单路旁白；增益和 0.126+0.294=**0.42**，无第二路旁白、无 BGM 抢播；A→B 时 A 旁白已暂停 8.57 s；结束 `hush()` 全停后才起 BGM | 同左（390 实测一致） | **通过**（无削波：源峰值 -5.2 ~ -6.4 dB；录屏音轨峰值 -15.4 / -15.8 dB） |
| 跳过是否干净（点击门槛「跳过 ›」） | 点新开→首卡 **8.79 s**；点跳过→首卡 2.47 s；amb/旁白 `paused=true`（currentTime 0），BGM 起；错误 0 | 点新开→首卡 **5.28 s**；点跳过→首卡 2.56 s；同上 | **通过**（无残留旁白/amb） |
| 跳过（进场中 `#intro-skip`） | 点新开→首卡 9.98 s；点跳过→首卡 2.53 s；amb/旁白 `paused=true`（停在 2.33 s），BGM 起；错误 0 | 点新开→首卡 7.34 s；点跳过→首卡 2.67 s；同上（停在 2.12 s） | **通过** |
| 二周目是否自动缩短 | **否**：第二遍首卡 30.68 s（首遍 31.24 s），仍出现 `#intro-tap-skip` 并完整播 intro-a/b | **否**：第二遍首卡 28.17 s（首遍 28.51 s），仍同链路 | **未实现**（无 `?nointro` 外自动跳过；`skipIntro` 设置默认 false） |

> 数据源：`docs/review/r23/A2/opening-metrics.json`（无视频编码开销的 Playwright 实测）；录屏审计：`docs/review/r23/A2/record-audit.json`。所有 run `pageErrors=[]`；`requestFailed` 仅 390 第 3 次完整跑出现 2 条 `bgm-6.mp3` 的无头媒体 Range 重试中止（文件存在、同 run BGM 正常播放、页面错误 0），见 §7 残留说明。

## 2. 开场 30 秒完整节拍表

> 时间列 = 相对**点击「新开一世」**的实测中位（`opening-metrics.json` 3 次中位）；分段时长为实测差；`名义` 为源文件/代码常量。用户停留时间（标题页、点击门槛）可变，表中按测试脚本「立即点击」计。

| # | 段 | 实测（1920 / 390） | 名义/来源 | 画面事件 | 声音事件 | 可跳过点 |
|---|---|---|---|---|---|---|
| 0 | **标题页** | 点击前可变；标题可见约 0.5–0.8 s（页面加载后） | `index.html` 方案 A 定稿 | `keyart-title-16x9.webp`（竖屏 `9x16`）+ 马善政「灵墟」/ `LINGXU · 仙途` / 2 主菜单 + 8 副菜单 / 命簿条 / 页脚 | 标题曲库 `src/bgm.js`（H4 回旧 `bgm-1..6`，随机；浏览器手势后出声） | 点「新开一世」/「继续命途」；无倒计时；`?nointro=1` 可透传跳过入场 |
| 1 | **标题 → 山门点击门槛** | **3.83 s / 2.07 s** | W7-B5 过场 + `panorama.html` 加载 + 场景/热点初始化 | 标题 `gate-open` 过场（≤1.2 s）→ 山门全景；中央「灵墟 / 点 击 · 入 墟」点击层；右下「跳过 ›」 | 入场视频尚未播；amb/旁白等首次手势解锁 | 右下 `#intro-tap-skip`「跳过 ›」；或点屏幕起播；`?nointro=1` 直接跳过整段 |
| 2 | **点击门槛 → 起播** | **0.04 s / 0.17 s**（测试立即点） | 用户点击手势 | 点击层淡出；开始 `intro-a` | 手势解锁：`intro-amb.mp3` 循环起播（vol 0.126）+ `intro-a-full.mp3`（vol 0.294） | 门槛上「跳过 ›」仍可点（先起播 80 ms 再 `endIntro`） |
| 3 | **intro-a 山门远景** | **11.63 s / 10.64 s**（含播放器开销） | `intro-a.mp4` 10.04 s ÷ playbackRate 0.97 ≈ **10.35 s**；`intro-a-full.mp3` 8.62 s；`intro-amb.mp3` 64 s 循环 | 远景山门/石阶/云雾；1.2 s 标题层「灵墟 / 入此墟者…」淡入；字幕：0.15 s「三年了。」→2.62 s「翻过九十九座山，」→5.62 s「终于站在这条石阶底下。」，8.22 s 淡出 | amb loop 0.126 + intro-a 旁白 0.294；**无 BGM**；无第二条旁白 | `#intro-skip`「跳过 ›」/ Esc / Space / Enter（点击/键盘立即 `endIntro`）；门槛「跳过 ›」 |
| 4 | **intro-b 石阶·宗门** | **14.12 s / 13.70 s**（含 `#intro` 1.3 s 淡出） | `intro-b.mp4` 10.04 s ÷ 0.835 ≈ **12.03 s**；`intro-b-full.mp3` 11.98 s；+1.3 s 淡出 ≈ 13.33 s | 石阶/山门近景；`playB()` 移除标题层；字幕：0.20 s「他们都说是假的。」→3.95 s「可山风里，确实有松香与钟声。」→7.85 s「原来世上，真有修仙宗门。」；B 结束 `endIntro()`→`#intro.gone` 淡出 1.3 s | intro-a 旁白已暂停（8.57 s，`paused=true`）；intro-b 旁白 0.294 + amb 0.126 继续；**无 BGM**；`endIntro()` 先 `hush()` 停旁白+amb，再 `kickBgm()` 起山门 BGM | 同 #3；跳过会立即 `hush()`，无残留声音 |
| 5 | **入场结束 → 山门全景·叩门** | **1.05 s / 0.55 s**（测试立即点热点） | 用户点热点 | 山门全景可交互；热点「山门 · 叩门入宗」（`FIRST` 不在此问身份）；随机奇遇 `scheduleMeet` 2.6–6.8 s 后约 50% 概率弹，可能遮挡热点（测试未等它） | 山门场景 BGM 持续（实测 `bgm-2/3/5/6` 随机）；旁白/amb 全停 | 无「跳过」；需点「山门 · 叩门入宗」；可停留但拉长首卡 |
| 6 | **叩门 → 首局身份** | **1.26 s / 1.11 s** | `scenes.html?first=1` 页面加载 | 首局「第一世 · 启航 / 你是谁」面板（性别 + 姓名）；`#first-run.on` | 场景 BGM 持续；无旁白/amb | 无，必须选性别+姓名 |
| 7 | **身份 → 首卡** | **0.26 s / 0.23 s** | 点性别 +「就此入墟」 | 首卡「出身 · 进门 / 十六岁 / 你从哪儿来」四选项弹出（`#panel-root.open .lx-card`） | BGM 持续 | 无（此后进入正常读卡；可跳过演出但首卡必须读） |
| — | **合计：点新开一世 → 首卡** | **31.69 s / 28.57 s** | 预算 ≤20 s / 目标 ≤15 s | 首卡可见 | 全程 0 页面错误 | — |

> 预算拆解（中位，从点「新开一世」起算）：
> - 1920：前置 3.87 s（到起播）+ 入场 25.71 s + 收尾 2.11 s（入藏→热点→scenes→身份→首卡）= 31.69 s。
> - 390：前置 2.24 s + 入场 24.34 s + 收尾 1.89 s = 28.47 s（四舍五入 28.57 为分项中位之和差异）。
> - 入场 CG 链本身名义 22.38 s + 淡出 1.3 s = 23.68 s，**单此一项已超过 20 s 预算**；这与是否用 GPU/真机无关，属结构性超时。

## 3. 按表实测细节

### 3.1 首卡中位秒数（3 次/视口，完整不跳过）

| 视口 | 各次（点新开→首卡） | 中位 | 起播→首卡中位 | 打开标题页→首卡中位 |
|---|---|---:|---:|---:|
| 1920×1080 | 31.46 / 31.69 / 32.90 s | **31.69 s** | 28.62 s | 32.88 s |
| 390×844 | 28.40 / 28.57 / 28.62 s | **28.57 s** | 26.32 s | 29.51 s |

- 每次均到达同一首卡：`出身 · 进门 / 十六岁 / 你从哪儿来`（`#panel-root.open .lx-card`，`o_pick`）。
- 入藏后点热点立即生效；测试在 `#intro` 隐藏后立刻点「山门 · 叩门入宗」，未等随机奇遇面板。
- 录屏复跑因 Playwright 视频编码开销略慢：完整录屏内首卡时间 1920 = 39.50 s（点新开 37.22 s）、390 = 32.97 s（点新开 31.91 s）；**以无编码开销的 `opening-metrics.json` 为准**，录屏审计见 `record-audit.json`。

### 3.2 旁白与 amb 是否叠音（音频层实测）

| 采样点 | 1920×1080（任一次代表） | 390×844 | 判定 |
|---|---|---|---|
| intro-a 中段（~2.7 s） | `intro-amb` playing vol **0.126** loop；`intro-a-full` playing vol **0.294**；无 BGM（`AudioBufferSource.start` 0） | 同左（2.55 s 时两路均 playing） | 设计叠层，增益和 **0.42** |
| intro-b 中段（~2 s） | `intro-amb` 0.126 继续；`intro-a-full` **paused=true**（8.57 s）；`intro-b-full` 0.294 playing | 同左（a 已暂停 8.57 s，b playing） | **无两段旁白互相叠压** |
| 入场结束（`endIntro` 后） | `intro-amb` / `intro-a-full` / `intro-b-full` 全部 **paused=true**；`bgm-5.mp3`（或 bgm-3）playing；`AudioContext` 数 2 | 全部 paused；`bgm-5/6` playing | **先 `hush()` 后 `kickBgm()`，无旁白/BGM 叠音** |
| 源文件响度 | intro-a-full peak **-5.7 dB**（mean -27.2）、intro-b-full **-5.2 dB**（mean -26.1）、intro-amb **-6.4 dB**（mean -21.4） | 同源 | 无削波；`docs/review/r23/A2/audio-levels.txt` |
| 录屏音轨响度 | 30s 1920：mean **-36.4 dB** / max **-15.4 dB**；30s 390：mean **-36.6 dB** / max **-15.8 dB** | — | 无爆音（录屏音轨为页面内旁白+amb 的真实混音捕获） |

- 结论：**旁白与 amb 是「有意共存」的叠层（山风底噪 + 单路旁白），不是误叠**：`INTRO_VOICE_GAIN=0.70`、`INTRO_AMB_GAIN=0.30`，默认实际 0.70×0.42=0.294 与 0.30×0.42=0.126，上限和 = 总 sfx 0.42；同一时刻最多 1 条旁白在播；入场结束全部 pause 后才起 BGM。
- 说明：`opening-full-* / opening-30s-*` 的 AAC 音轨只覆盖入场段旁白+amb（`__cap.stop()` 在入场结束调用）；入场后的场景 BGM 未并入录屏音轨（同 H3 口径），但 DOM 审计已记录 `bgm-*` playing 与三段入场音频 paused。

### 3.3 跳过是否干净

| 路径 | 视口 | 点新开→首卡 | 点跳过→首卡 | 跳过后音频 DOM | 错误 |
|---|---|---:|---:|---|---|
| 点击门槛 `#intro-tap-skip`「跳过 ›」 | 1920×1080 | **8.79 s** | 2.47 s | `intro-amb` paused=true（0 s）、`intro-a-full` paused=true（0 s）；`bgm-2` playing（0.51 s） | 0 |
| 同上 | 390×844 | **5.28 s** | 2.56 s | 同上 paused=true；`bgm-5` playing（0.32 s） | 0 |
| 进场中 `#intro-skip` / Esc | 1920×1080 | 9.98 s | 2.53 s | ambient/a 均 paused=true（停在 2.33 s）；`bgm-2` playing（0.62 s） | 0 |
| 同上 | 390×844 | 7.34 s | 2.67 s | 均 paused=true（停在 2.11/2.12 s）；`bgm-3` playing（0.43 s） | 0 |

- 「点跳过→首卡」= 2.2–2.7 s（含山门热点点击 + scenes 加载 + 身份选择），无卡顿、无残留旁白继续念；`#intro` 进入 `gone`/隐藏，BGM 正常接上；`pageErrors=[]`、`requestFailed=[]`。
- 入口「跳过 ›」在点击门槛上即可用（44 px+），无需先起播再跳；`?nointro=1` 从标题页透传（H3 既有；本轮未改）。

### 3.4 二周目是否自动缩短

| 视口 | 首遍首卡（点新开） | 回标题页再新开（确认覆盖旧档） | 二周目是否出现点击门槛 | 二周目首卡 | 是否自动缩短 |
|---|---:|---:|---|---:|---|
| 1920×1080 | 31.24 s | `#title-confirm` → `#confirm-new` | **是**（`#intro-tap-skip` 存在，完整播 a/b） | 30.68 s | **否** |
| 390×844 | 28.51 s | 同上 | **是** | 28.17 s | **否** |

- 二周目走的是同一套 `panorama.html?first=1` 全链路；`localStorage` 前后键一致（9 个键：`lingxu.ach.v1 / codex.v1 / guide.v2 / hint.yujian.v1 / legal.health.v1 / opened / save.v1 / session.v1 / trial.marks.v1`），**没有**「已看过入场」标记或自动缩短逻辑；仅设置里手动 `skipIntro` 或 URL `?nointro=1` 可跳。
- 结论：**当前二周目不自动缩短**；完整 2 段 CG 每次新开都会重播。此点连同首卡超预算进 §5 优化方案。

## 4. 30 秒录屏与证据

| 证据 | 路径 | 规格/说明 |
|---|---|---|
| **30 秒录屏 · 1920×1080** | `docs/review/r23/A2/videos/opening-30s-1920x1080.mp4` | **30.00 s**（30.0015 s）· H.264 1920×1080 + AAC 48 kHz 立体声 · 从标题页开场起；第 30 s 仍在 intro-b（尚未到首卡，超预算的直接证据） |
| **30 秒录屏 · 390×844** | `docs/review/r23/A2/videos/opening-30s-390x844.mp4` | **30.00 s** · H.264 390×844 + AAC；第 30 s 在山门/scenes 交界（首卡略晚于 30 s） |
| 完整链路录屏（含首卡）· 1920×1080 | `docs/review/r23/A2/videos/opening-full-1920x1080.mp4` | **40.96 s** · 1920×1080 + AAC；末段到达首卡（录屏内 39.50 s） |
| 完整链路录屏（含首卡）· 390×844 | `docs/review/r23/A2/videos/opening-full-390x844.mp4` | **34.00 s** · 390×844 + AAC；末段到达首卡（录屏内 32.97 s） |
| 入场音频捕获原文件 | `docs/review/r23/A2/videos/opening-1920x1080-intro-audio.webm`、`opening-390x844-intro-audio.webm` | 页面 `MediaRecorder` 采集 `intro-a/b-full + intro-amb` 真实混音；按点击时刻对齐混入 mp4 |
| 分镜截图（每视口 7 张） | `docs/review/r23/A2/shots/{1920x1080,390x844}-01-title … 07-first-card.png` | 标题 / 点击门槛 / intro-a / intro-b / 山门全景 / 身份 / 首卡 |
| 流程与音频审计 | `docs/review/r23/A2/record-audit.json` | 时间点、audio DOM 状态、视频流/时长/首卡标题；`pageErrors=[]`、`requestFailed=[]` |
| 首卡/跳过/二周目实测 | `docs/review/r23/A2/opening-metrics.json` | 3 次/视口完整跑 + skip 两路径 + 二周目；含原始事件时间点与每次音频态 |
| 源音频响度 | `docs/review/r23/A2/audio-levels.txt` | 三段 mp3 `volumedetect` |
| 录屏/实测脚本（可复跑） | `docs/review/r23/A2/tools/record-opening.py`、`measure-opening.py`、`serve_dist.py` | Playwright + 系统 Chrome（`/opt/google/chrome/chrome`）+ 本地 Range 静态服务读 `dist/` |

- 30 秒录屏音量：1920 mean -36.4 dB / max -15.4 dB；390 mean -36.6 dB / max -15.8 dB；无削波。
- 录屏音频只含入场旁白+amb（见 §3.2 说明）；画面全程无黑屏/裸文本「正在打开…」。

## 5. 超预算与二周目优化方案（未实施，待 lead 定）

> 约束：**不私自删段**；`intro-a` / `intro-b` / 两段旁白 / `intro-amb` 全部保留，方案只改「默认播多长 / 何时自动跳过 / 如何预加载」，原片与 `?intro=1` 回看保留。以下估算基于 §3 实测中位。

### 5.1 预算缺口（点「新开一世」起算）

| 视口 | 当前首卡 | 预算缺口（≤20 s） | 目标缺口（≤15 s） | 前置（到起播） | 入场链（含淡出） | 收尾（入藏→首卡） |
|---|---:|---:|---:|---:|---:|---:|
| 1920×1080 | 31.69 s | **+11.69 s** | +16.69 s | 3.87 s | 25.71 s | 2.11 s |
| 390×844 | 28.57 s | **+8.57 s** | +13.57 s | 2.24 s | 24.34 s | 1.89 s |

- 要在 1920 达 ≤20 s，入场链需 ≤ **14.0 s**（或同时压前置/收尾）；达 ≤15 s 需入场链 ≤ **9.0 s**。
- 要在 390 达 ≤20 s，入场链需 ≤ **15.9 s**；达 ≤15 s 需 ≤ **10.9 s**。
- 入场链源名义值 22.38 s + 淡出 1.3 s = 23.68 s，**纯剪/换段/提速是必需项**。

### 5.2 方案与代价

| 方案 | 做法 | 估算首卡（1920 / 390） | 能否达 ≤20 / ≤15 | 代价 / 风险 |
|---|---|---|---|---|
| **O1 二周目自动缩短（必做，低风险）** | 首次完整看完（或跳过）后写独立小键 `lingxu.intro.seen.v1`（不碰 `lingxu.save.v1`）；后续「新开一世」自动跳过点击门槛+视频（或只播 2–3 s 题字），直达山门热点；`?intro=1` 与设置「重看入场」仍走完整两段 | 二周目约 **5–7 s**（参考 skip 链路 8.79/5.28 s 去掉门槛等待） | 二周目远低于 20/15 | 新增 1 个 localStorage 键 + `pano.js`/`main.js` 分支；需回归首周目/继续命途/`?intro=1`/`?nointro=1`/设置 skipIntro；不删任何段。**当前实测二周目不缩短（§3.4），此方案直接补齐。** |
| **O2a 首周目只播 intro-b（保留完整回看）** | 首周目默认跳过 intro-a（或把 a 挪到「重看」），只播 intro-b（12.03 s + 淡出），保留「原来世上真有修仙宗门」钩子；intro-a 仍在 `?intro=1` 完整链 | 1920 ≈ **20.1 s**（3.87+14.12+2.11）；390 ≈ **17.8 s**（2.24+13.70+1.89） | 390 ≤20；1920 擦线（略超/受机器影响） | 需 `pano.js` 配置默认只播 B；损失 intro-a 的「三年跋涉」铺垫；文案/字幕从 B 起仍自洽（B 以「他们都说是假的」起）；不删文件。 |
| **O2b 首周目只播 intro-a（保留完整回看）** | 默认只播 intro-a（10.35 s + 淡出），intro-b 挪到完整回看 | 1920 ≈ **17.6 s**（3.87+11.63+2.11）；390 ≈ **14.8 s**（2.24+10.64+1.89） | 1920 ≤20（未达 ≤15）；390 ≤20 且接近 ≤15 | 少了 intro-b 的「原来世上真有修仙宗门」钩子，首卡前情绪落点变弱；需改默认播放列表；不删文件。 |
| **O2c 双段各剪短到 5–6 s + 重配旁白（推荐冲 ≤15 s）** | 重新剪 `intro-a.mp4` / `intro-b.mp4` 各 5–6 s（保留山门/石阶关键镜头与 1–2 句旁白），重录 `intro-a-full/intro-b-full` 并对齐字幕；原片保留给 `?intro=1` | 1920 ≈ **15–17 s**；390 ≈ **14–15 s** | **达 ≤20；接近/达到 ≤15** | 重剪 2 段视频、重录 2 条旁白、重做字幕时间轴；损失约 10 s 氛围与 3 句旁白；需 H4/音频/文案协同；成本最高但唯一能稳定达标 ≤15 的默认链路。 |
| **O3 预加载 + 去二次门槛 + 不等淡出（可与 O2 叠加）** | 标题页空闲预取 `panorama.html`/场景与主视觉（当前前置 3.83 s 可压到 ~1 s）；「新开一世」本身已是手势，尝试首次直接起播（被拦再显示点击层）；`endIntro` 后热点立刻可点，不等 1.3 s `display:none`（`#intro.gone` 已 `pointer-events:none`，实测可省 ~1 s）；`scenes.html` preconnect | 单用省 **2–4 s**（1920 前置 3.83→~1 s + 淡出等 ~1 s）；叠加 O2b 后 1920 ≈ **14–15 s**、390 ≈ **12–13 s** | 单用不达 ≤20；与 O2 叠加可稳达 ≤15 | 改 `main.js` 预取/`pano.js` 点击门槛与淡出时序，需回归自动播放策略（静音/误触）、跳过、`?nointro=1`；不改存档 key/路由。 |
| **不可取：直接删段** | 删除 intro-a 或 intro-b/旁白 | — | — | 违反任务「不要私自删段」；破坏 H3 回旧 CG 口径；**不采用**。 |

**建议排序（待 lead 定）**：① 先做 **O1**（低风险、直接解决二周目不缩短，二周目玩家体验立刻回到 5–7 s）；② 首周目按「≤20 s 硬线」选 **O2a + O3**（390 达标、1920 压到 ~17–19 s，改动集中在默认列表与预加载）；③ 若要同时满足「目标 ≤15 s」，排期 **O2c + O3**（需重剪/重配旁白，归 A2 返工 + H4 音频协同）。另建议把 `endIntro` 的 `scheduleMeet` 随机奇遇延后到首卡之后（当前 2.6–6.8 s 内约 50% 弹出，玩家稍慢点热点会被挡；本轮实测立即点击未触发）。

## 6. 改动文件、命令与门禁

### 6.1 改动文件

- **A2 未改任何运行时代码/资源**：`src/pano.js`、`src/main.js`、`src/prologue.js`、`panorama.html`、`public/assets/video/*`、`public/assets/voice/*` 均保持基线原样（不删段、不改时长、不改路由/存档 key）。
- 新增证据/工具：`docs/review/r23/A2/{opening-metrics.json,record-audit.json,audio-levels.txt}`、`docs/review/r23/A2/videos/*`（4 个 mp4 + 2 个音频 webm）、`docs/review/r23/A2/shots/*`（14 张）、`docs/review/r23/A2/tools/*.py`、本报告。
- 同分支 A1 的 `index.html` 排版定稿改动见 `REPORT_R23-A1.md`（与 A2 链路无关）。

### 6.2 命令与门禁

- 首卡/跳过/二周目实测：`python3 docs/review/r23/A2/tools/measure-opening.py --runs 3`（390 清理 requestFailed 快照后 `--only 390x844` 合并）→ `opening-metrics.json`，全部 run `pageErrors=[]`。
- 录屏/审计：`python3 docs/review/r23/A2/tools/record-opening.py` → 1920 完整 40.96 s / 30s 30.00 s；390 完整 34.00 s / 30s 30.00 s；`pageErrors=[]`、`requestFailed=[]`。
- 源音频响度：`ffmpeg -af volumedetect` → `audio-levels.txt`。
- 门禁（与 A1 同批，日志在 `docs/review/r23/gates/`）：
  - `node --check src/*.js` → **PASS 157 / FAIL 0**（`gates/node-check.log`）。
  - `node scripts/validate-content.mjs` → **ERROR 0 · WARN 2**，退出 0（`gates/validate-content.log`）。
  - `node scripts/release-check.mjs` → **66 PASS / 0 FAIL**，退出 0（`gates/release-check.log`）。
  - 全量 `test-*` 30 个逐个跑（180 s 超时/个）→ **30/30 `rc=0`**（`gates/tests-summary.txt`；各测试日志 `gates/tests/`），含 `test-first-card`、`test-title-page`、`test-w7-b5`。

> 本地为取证执行了 `npm install --ignore-scripts`、`npm run build:all`、一次增量 `npx vite build`（`dist/` 为 `.gitignore` 产物，不入库）；未跑 `publish.sh`、未部署、未 push main/integration。

## 7. 已知残留 / 待定

1. **首卡超预算（P0 缺口）**：完整链路首卡中位 31.69 s（1920）/ 28.57 s（390，点新开起算），未达 ≤20 s / ≤15 s；根因是两段 CG 链 22.38 s + 淡出 1.3 s 结构性超时。优化方案见 §5，**未私自删段，待 lead 定**。
2. **二周目不自动缩短**：实测第二遍仍 30.68 / 28.17 s、仍出现点击门槛并完整播 a/b；无「已看过」键。方案 O1 待 lead 定。
3. **随机奇遇遮挡风险**：`endIntro` 后 `scheduleMeet` 在 2.6–6.8 s 内约 50% 概率弹面板；玩家稍慢点「山门 · 叩门入宗」会被挡（H3 也遇到，代码里按 Esc 可关）。建议延后到首卡后，属 A2 小改，待 lead 定。
4. **录屏与实测口径差**：`opening-full-*` 因 Playwright 视频编码开销首卡为 39.50 / 32.97 s，大于无编码实测中位 31.69 / 28.57 s；两套数字均在证据里，预算判定以 `opening-metrics.json` 为准。
5. **录屏音轨范围**：mp4 AAC 音轨只含入场旁白+amb（`__cap.stop()` 在入场结束调用），入场后 BGM 未混入；音频 DOM 审计显示 BGM 正常 playing、旁白/amb paused。
6. **390 第 3 次完整跑 `requestFailed` 2 条**：均为 `bgm-6.mp3` 的无头 Chrome 媒体 Range 重试中止（文件存在、同 run `bgm-6` 实际播放、`pageErrors=[]`；非 404）。录屏与其余 run 均为 0；如 lead 需要零 requestFailed 报告，可把本地静态服务改为忽略 Range 后重跑 390（预计 3–4 分钟）。
7. **`?prologue=1` 12.5 s 文字序章**默认仍停用（H3 口径），本轮实测链路不经过；如后续恢复需重测首卡时长。
