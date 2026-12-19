结论：PASS（本卡范围内：标题→山门全景 intro-a/b+旁白+amb→叩门→身份→首卡链路恢复，两视口 30–60s 录屏、跳过、prologue 开关、音频不叠不爆均已实测；发布包内旁白与标题字体同步归 H4 改 `publish.sh`，本卡未越界，已在 §6 列清需补文件）

# REPORT R-21 H3 · 进场 CG 回旧

> 日期：2026-12-19 · 卡：R-21-H3（1.0-rc.3 热修 · H3 进场 CG 回旧）
> 基线：`main @ d5fd84d`（`docs/handoff/OPTIMIZATION_PLAN_2026-12-19_R21.md` §1 P0-2 / §2.2 / §2.5-3）
> 分支：`deliver/R21-H3`（从 `deliver/R21-H2 @ a7e8404` 的 tip 叠出；H2 实现 `aa77e0d`） · H3 实现 commit：`9da0ad03b99ae515dff4c8a34aae3e12f5fae17c`
> 边界：只动 `index.html`、`src/main.js`、`panorama.html`、`src/pano.js`、`src/prologue.js` 与新增证据；**未改** `src/scenes.js`、`src/bgm.js`、`src/audio.js`、`scripts/publish.sh`、版本号。

## 1. 做了什么

| 项 | 实现 |
|---|---|
| 标题入口 | `src/main.js`：`startFirstRun()` 不再直跳 `scenes.html?first=1`，清旧档后进 `panorama.html?first=1`；`enter()`（继续命途）仍进 `panorama.html`，并把 `?nointro=1` / `?intro=1` 透传；`?prologue=1` 是显式回看序章开关（直进 `scenes.html?first=1&prologue=1`） |
| 山门全景 | 保留 `pano.js` 旧链路：`intro-a.mp4` → `intro-b.mp4`（原速率 0.97 / 0.835）+ `intro-a-full.mp3` / `intro-b-full.mp3` 旁白 + `intro-amb.mp3` 循环环境音；`panorama.html` 视频 poster 改回 `./assets/video/intro-a-poster.jpg` |
| 叩门 → 身份 → 首卡 | `pano.js` 识别 `?first=1`：全景页不再重复问身份（`needGender`/`gateAfterIntro` 跳过），「山门 · 叩门入宗」热点携 `first=1` 进 `scenes.html?first=1`，由既有首局漏斗出「第一世 · 启航 / 你是谁（身份）」→ 出身首卡；继续命途仍走原 `gender-gate` 确认 + `scenes.html?scene=map` |
| prologue 默认停用 | `src/prologue.js`：`runPrologue()` 仅 `?prologue=1` 才启动；默认直接 `onDone` 并写 `window.__prologue = {active:false, disabled:true}`；保留 `?prologue=1`、`?nointro=1`、`skipIntro`、Esc/跳过；`src/main.js` `playOpening()` 增加 `?prologue=1` 互斥 guard，opening-cg 与 prologue 不重复播 |
| 跳过 | `pano.js` 入口「点击·入墟」门槛上新增「跳过 ›」（`#intro-tap-skip`，44px+），入场中 `#intro-skip` 仍可用；`?nointro=1` 从标题页透传到全景页直接跳过视频；跳过路径首卡实测 ≤25s（见 §4） |
| 音频防叠/防爆 | `pano.js` 引入 `INTRO_VOICE_GAIN=0.70` / `INTRO_AMB_GAIN=0.30`：旁白与 amb 音量上限相加 ≤ 总 sfx（默认音量 70%×偏好 60% → 旁白 0.294、amb 0.126，和 0.42），设置变化同步跟随；`endIntro()` 里 `hush()` 先暂停旁白与 amb，再 `kickBgm()` 起场景 BGM；旁白 404 回退文本换成完整三句字幕（不再空串） |
| 文案 | `index.html` `.title-quick`、`src/main.js` 设置「入口」说明改为新链路（山门全景 → 叩门 → 身份/首卡；`?prologue=1` 回看） |

## 2. 改动文件

- `index.html`：`.title-quick` 1 行文案（L560）。
- `src/main.js`：顶部口径注释；`enter()` 透传参数；`startFirstRun()` 改走 `panorama.html?first=1`（+ `?nointro=1/?intro=1` 透传；`?prologue=1` 回看直进）；`playOpening()` 与 prologue 互斥 guard；设置「入口」文案；预取键 `menu-new` 改 `title`。
- `src/pano.js`：`FIRST` / `REPLAY_PROLOGUE` 常量；`onSpot('enter')` 按 `FIRST` 回 `scenes.html?first=1`（可带 `&prologue=1`）否则原 `?scene=map`；`needGender()` 排除 `FIRST`；`gateAfterIntro = !FIRST`；`introTapGate()` 增加「跳过 ›」；旁白/amb 音量 0.70/0.30 与回退字幕。
- `panorama.html`：`#intro-video` poster 回 `./assets/video/intro-a-poster.jpg`。
- `src/prologue.js`：`?prologue=1` 门控（默认停用）+ 注释更新。
- 新增证据：`docs/review/r21/H3/`（录屏/截图/审计/脚本）、`docs/review/r21/gates/`、本报告。

## 3. 证据路径（`docs/review/r21/H3/`）

| 证据 | 路径 | 说明 |
|---|---|---|
| 1920×1080 完整录屏 | `docs/review/r21/H3/videos/flow-1920x1080.mp4` | **41.88s**，H.264 1920×1080 + AAC 48k 立体声；标题→山门点击→intro-a→intro-b→全景→叩门→身份→首卡 |
| 390×844 完整录屏 | `docs/review/r21/H3/videos/flow-390x844.mp4` | **33.64s**，H.264 390×844 + AAC；同一路径 |
| 入场真实混音（旁白+amb） | `docs/review/r21/H3/videos/flow-1920x1080-intro-audio.webm`、`flow-390x844-intro-audio.webm` | 由页面 `MediaRecorder` 从 `<audio>`（intro-a/b-full + intro-amb）真实输出混音捕获，再对齐混入 mp4 入场段；后半段（BGM 段）未进入录屏音轨（见 §5 说明） |
| 录屏脚本（可复跑） | `docs/review/r21/H3/tools/record-flow.py` | Playwright + 系统 Chrome；`--base http://127.0.0.1:5199`（静态服务 `dist/`） |
| 分镜截图（两视口各 7 张） | `docs/review/r21/H3/shots/{1920x1080,390x844}-01-title … 07-first-card.png` | 标题 / 点击门槛 / intro-a 字幕 / intro-b 字幕 / 全景 / 身份 / 首卡 |
| 流程与音频状态审计 | `docs/review/r21/H3/flow-audit.json` | 时间点、各阶段 audio 元素 paused/currentTime/volume、AudioBufferSource start 计数、每视口时长/音视频流、pageErrors/requestFailed |
| prologue / nointro / 继续命途走查 | `docs/review/r21/H3/flow-audit-extra.json` | 默认 prologue 停用、`?prologue=1` 可看可跳、`?nointro=1` 4.65s 首卡、旧档继续命途→身份→`scenes.html?scene=map` |
| 界面「跳过」首卡时长 | `docs/review/r21/H3/flow-audit-skip.json` | 1440×900 = **7.98s**、390×844 = **6.18s**（从点「新开一世」起算，≤25s） |
| 音量/峰值实测 | `docs/review/r21/H3/audio-levels.txt` | 录屏音轨 mean −36.7/−36.5 dB、max −15.5/−15.4 dB；源旁白/amb max −5.2 ~ −6.4 dB，无削波 |

## 4. 实机验收（Playwright + Chrome 157，构建产物 `dist`）

### 4.1 完整链路（不跳过）

| 视口 | 时长 | 时间点（从打开标题页起） | 首卡 |
|---|---:|---|---|
| 1920×1080 | 41.88s | panorama 5.35s → 点击入墟 7.85s → intro-b 22.84s → 入场结束 33.66s → 叩门进 scenes 37.48s → 身份 38.10s → 首卡 40.43s | 「出身 · 进门 / 你从哪儿来」（`o_pick`） |
| 390×844 | 33.64s | panorama 3.81s → 点击入墟 4.21s → intro-b 17.44s → 入场结束 28.57s → 叩门进 scenes 30.44s → 身份 31.06s → 首卡 32.68s | 「出身 · 进门 / 你从哪儿来」（`o_pick`） |

- 页面错误 0、失败请求 0；两视口视频流/音频流经 ffprobe 核对通过，末帧均为首卡。

### 4.2 跳过 / prologue / 继续

| 项 | 结果 |
|---|---|
| 界面「跳过 ›」（点击门槛上） | 1440×900 首卡 **7.98s**、390×844 **6.18s**（≤25s）；跳过后直接进山门全景→叩门→身份→首卡 |
| `?nointro=1`（标题页透传到全景） | `panorama.html?first=1&nointro=1`，`#intro` display=none；首卡 **4.65s**（从点「新开一世」） |
| `scenes.html?first=1` 默认 | `#lx-prologue` 不存在，`window.__prologue={active:false,disabled:true}`；直接出身份层 `#first-run.on` |
| `?prologue=1` 回看 | `scenes.html?first=1&prologue=1` 出现 `#lx-prologue`（12.5s 文字序章），「跳过序章 ›」可关并回到身份层；`index.html?prologue=1` → 新开一世 → 同上，`opening-cg` 不显示 |
| 继续命途（预置旧档） | 标题「继续命途」可点 → `panorama.html` → 跳过入场 → 身份确认 `#gender-gate.on` → 就此入墟 → 叩门 → `scenes.html?scene=map`，无报错 |
| opening-cg / prologue 互斥 | `playOpening()` 在 `?prologue=1` 直接 return；默认 `opening-cg` 保持 hidden 且链路不经它；二者不会同播 |

### 4.3 音频验证（旁白与 amb 能听到、不爆音、不与 BGM 叠音）

- 入场 A 段 DOM 审计：`intro-amb.mp3` `paused=false` loop=true vol=0.126，`intro-a-full.mp3` `paused=false` vol=0.294，`readyState=4`；`currentTime` 随播放前进。
- 入场 B 段：`intro-a-full` 已 pause（停在 8.57s 末尾），`intro-b-full` 播放中 vol=0.294，amb 继续 loop（12.35s）。
- 防叠音：两段入场期间 `AudioBufferSourceNode.start` 计数 **0**；入场结束 `endIntro()` 先 `hush()` 暂停 amb/旁白（审计中三者均 `paused=true`），随后 BGM 才起（计数 1、`AudioContext` 创建数 2）。
- 防爆音：旁白/amb 增益上限 0.70 + 0.30，默认实际 0.294 + 0.126（和 0.42）；源文件峰值 −5.2 / −5.7 / −6.4 dB；捕获入场音轨峰值 −15.5 dB / −15.4 dB，无削波。
- 说明：录屏 mp4 的 AAC 音轨是页面内对旁白+amb 的真实混音捕获（入场段）；入场后 BGM 由 WebAudio 播放，未并入录屏音轨（因此后半段录屏静音），但上述计数与 paused 状态证明入场与 BGM 没有叠音。

## 5. 门禁结果（最终叠合 tip `deliver/R21-H3`，日志 `docs/review/r21/gates/`）

```text
$ node --check src/*.js
PASS 157 FAIL 0

$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/release-check.mjs
60 PASS / 0 FAIL · 全部通过
```
（`release-check` 版本项按现状 `1.0.0-rc.2`，未改版本号；本地 `dist/` 由 `npm run build:all` + 增量 vite/split 构建，未提交。）

## 6. 已知残留 / 需要 H4 补（上线前阻断项，本卡按边界未改 `publish.sh`）

1. **两条旁白仍在发布禁音清单**：`scripts/publish.sh` L17 `FORBIDDEN_AUDIO` 含 `assets/voice/intro-a-full.mp3`、`assets/voice/intro-b-full.mp3`；L99 dist-share 复制 case 也跳过这两个；`scripts/pack.mjs` L38–39 同样在禁音列表。**需要 H4**：
   - 从 `publish.sh` 与 `pack.mjs` 的禁音列表/跳过 case 中移除 `intro-a-full.mp3`、`intro-b-full.mp3`（保留 `intro-amb.mp3`）；
   - 同步修改 `scripts/release-check.mjs` 中 `publishForbidden.length === 11 && packForbidden.length === 11` 的断言（移除 2 条后应为 9，两表仍一致）；
   - 上线后确认 `assets/voice/intro-a-full.mp3`、`intro-b-full.mp3` 在发布树且 HTTP 200；缺任一条时 `pano.js` 会回退系统语音+字幕（不会卡死，但“旧版旁白”听不到）。
2. **3 套标题字体不在 publish.sh 字体同步段**：`publish.sh` L76–82 只复制 `NotoSerifSC-subset.woff2` 与 `LICENSE-NotoSerifSC.txt` 到 `dist-share/assets/fonts/`；**需要 H4** 把 `public/assets/fonts/` 下 `MaShanZheng-subset.woff2`、`ZCOOLXiaoWei-subset.woff2`、`LXGWWenKai-subset.woff2` 及 3 个 `LICENSE-*.txt` 一并同步进 `dist-share/assets/fonts/` 与发布树；否则线上标题字体 404 回落系统宋体。
3. **许可/台账**：`THIRD_PARTY_LICENSES.txt` 与 L-02 授权台账未改（不在本卡边界）；三套 OFL 原文已随 `public/assets/fonts/` 落库，需 lead/H4 汇总登记。
4. **BGM 回旧（H4）**：本卡只保证入场期间不起 BGM、入场结束先停 amb/旁白再调既有 `kickBgm()`；`src/bgm.js` 旧 8 首替换仍由 H4 负责，替换后本链路无需再改。
5. **opening-cg 遗留**：`index.html` 保留 `#opening-cg` 节点（默认 hidden、`playOpening()` 未被调用且已加 prologue 互斥 guard）；未删节点以免动到无关样式，后续可清理。
6. **完整不跳过首卡时长**：20s 旧版进场视频 + 叩门 + 身份 → 首卡约 33–40s（符合旧版流程）；`?nointro=1` 4.65s、界面跳过 6.18–7.98s 均 ≤25s，首卡漏斗/内容未改。
