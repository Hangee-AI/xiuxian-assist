# P-06 · 视听清单：BGM / 音效 / 旁白 / 字幕（一致性与授权）

> 卡号 P-06 · 2026-12-15 · 依据只读快照（克隆 `main`）· 执行者：包装助手
> 范围：音频与字幕「现在有什么、缺什么、谁能用、下一步谁做什么」。
> 素材实体（`public/assets/voice`、`assets/music`、视频）不在快照内：文件是否存在、时长、真实响度以完整工作区或线上为准；本文只按代码里的引用写事实，涉及实体文件处标「待核」。
> 剑狱（`dungeon.html`）与烬灯（`jindeng.html`）是打包产物、且在冻结线上，本文不审其音频，只在入口矩阵里标「未审」。
> 本文不改代码、不碰素材、不碰 token/keystore。
>
> **W8-D5 复核同步（2026-12-19，优先于 W7-C5 与下文）**：基线 `origin/main @ 5908541` 实测仓库包内**仍残留 11 个禁音频**：8 首剪映遗留 BGM（`public/assets/voice/bgm/bgm-1..6.mp3`、`battle.mp3`、`ending.mp3`）+ `public/assets/music/tiyuan-01.mp3` + 2 段 TTS 整段旁白（`intro-a-full.mp3` / `intro-b-full.mp3`）；W7-C5 旧行「已不在仓库包」「intro-amb 缺席」与基线不符，以本行为准。本卡已从仓库 `public/assets/**` 删除上述 11 个文件（`git rm`），不随包分发。删除后包内音频 **31 文件 / 8,845,570 B**：`voice/bgm/` 5 首 Ogg（`theme-title-01.ogg` + `bgm-{gate,main,backhill,tribulation}-01.ogg`，项目原创程序化合成，CLEAR）+ `voice/sfx/` 24 条 `sfx-*.ogg`（项目原创程序化合成，CLEAR）+ `chest_open.mp3`（CC0 1.0，CLEAR）+ `voice/intro-amb.mp3`（`scripts/make-ambient.py` 项目合成，CLEAR）。**音频 31/31 CLEAR、禁音频 0**；`verify-rights-ledger` 音频相关项 `record_only.all_absent=true` / `bgm_files_all_ledger_cleared=true` / `forbidden_publish_audio.found=[]`（全局 `pass=false` 仅因非音频 992 条台账缺口与 THIRD_PARTY sha，由 W8-D3 补齐，见 `docs/handoff/REPORT_W8-D3.md`）。证据：`docs/review/w8/D5/`、`docs/handoff/REPORT_W8-D5.md`。
>
> **W7-C5 现状同步（2026-12-19，优先于下文旧行）**：仓库包内音频已落地：`public/assets/voice/bgm/` **5 首 Ogg**（`theme-title-01.ogg` 72.0 s 主题曲 + `bgm-{gate,main,backhill,tribulation}-01.ogg` 96/104/100/112 s 循环，项目原创程序化合成、L-02 `CLEAR`）；`public/assets/voice/sfx/` **24 条 `sfx-*.ogg`**（W7-C3，−16 LUFS）+ `chest_open.mp3`（CC0）。合计 **30 文件 / 7,948,796 B**；`node scripts/verify-rights-ledger.mjs` = **651/651 · 100.00%**。接线：标题页《入墟》由 `src/title-theme.js` 播（**标题页已有文件 BGM**）；主游戏/山门/后山/渡劫·结局由 `src/bgm.js` 的 `TRACKS` 按场景切；首次手势解锁、循环 `loopStart/loopEnd`、音量/静音走 `audio-bus.js`（music ×0.85），文件缺失回退合成古琴/合成音效。**旧 8 首剪映遗留 BGM（bgm-1..6 + battle + ending）已不在仓库包**，仅在旧发布树/线上待 lead 清理（§7/§8 历史行保留作凭证追踪）。旁白 `intro-a-full/b-full` 仍为 BLOCKED/不在当前仓库包；`intro-amb.mp3` 在旧发布树/历史台账但当前仓库包缺席。云游无文件 BGM（C5 `G-01`）；心渊仍程序化。**下文 §0/§1.2/§1.3/§2/§3.1/§6/§7/§8/§9.1/§11 已按现状改写；其余旧段仅作历史。** 走查证据见 `docs/review/w7/C5/`、`docs/handoff/REPORT_W7-C5.md`。

> **W6-15 复核更新（2026-12-18，历史快照；W7-C5 现状见顶部同步）**：当时仓库 `public/assets/voice/bgm/` 为 0，但**发布树 `efbdd46` / 线上实际有 8 首遗留 BGM（bgm-1..6 + battle + ending，11,663,817 B = 11.12 MiB）+ `assets/music/tiyuan-01.mp3` + `intro-a-full/b-full`**，全部 HTTP 200；来源为旧版剪映导出件/未知（不是 L-02 的 4 首 Purple Planet 46s 片段），无商用凭证 → **P0**；`tiyuan-01` 与 `bgm-6` 同音频内容（相关 0.987）。`intro-amb.mp3` 确认为 `scripts/make-ambient.py` 项目内合成。发行前必须由 lead 从发布树删除 8 首 BGM + `tiyuan-01` 并重建发布（或用户补授权）；旁白补 TTS 条款或替换/移除。详见 `L-02-rights-ledger.md §12`、`docs/handoff/REPORT_W6-15.md`。
> **W6-07 复核（2026-12-18，0.4.0 历史快照；W7-C5 现状见顶部同步）**：音频现状以 `docs/packaging/L-03-sfx-list.md`（55 主合成 + 9 斗法 + 页面私有 + 12 环境层）与 `docs/handoff/REPORT_W6-07.md` 为准；与 W6-15 一致，发布树/线上仍有 8 首遗留 BGM（11.12 MiB）+ `tiyuan-01` + `intro-a/b-full` 待 lead 处置；`battle.mp3` 的 `setMode` 仍 0 调用点；旁白移除后当前只回退字幕（fallback 文本为空）。

---

## 0. 摘要（W7-C5 现状，先看这五条）

1. **音频架构清楚且已落地**：一条设置总线（`src/audio-bus.js`）+ 合成音效器（`src/audio.js`，55 条 `SOUND` + 9 条 `combatSfx` + 18 键 `FILE_SFX` 映射 24 条 Ogg）+ 文件 BGM（`src/bgm.js` 4 首场景曲 + `src/title-theme.js` 1 首主题曲），另有页面自建程序化层（后山五景/心渊/秘境/云游/风回原）。音量三档 + 静音记忆统一。
2. **标题页有文件 BGM**：《入墟》`theme-title-01.ogg` 72 s 无缝循环；主游戏/山门/后山/渡劫·结局分别用 `bgm-{main,gate,backhill,tribulation}-01.ogg`；首次真实手势解锁；无 BGM 文件时回退合成古琴。斗法 `setMode('battle')` 仍无调用点（见 §7）。
3. **旁白仍缺文件**：代码找 `assets/voice/intro-a-full.mp3` / `intro-b-full.mp3`，当前仓库包无这些文件（L-02 为 BLOCKED/旧台账），实际回退字幕/系统语音；标题页 `opening-video` 仍 `muted` 且包内无 intro-a/b.mp4（仅 `?intro=1` 路径）。
4. **授权已收口**：包内 5 首 BGM（项目原创程序化合成）+ 24 条 `sfx-*.ogg` + `chest_open.mp3`（CC0 1.0）全部 `CLEAR`/CC0，`verify-rights-ledger` 651/651 100%。旧发布树/线上 8 首剪映遗留 BGM 不在仓库包，处置归 lead（§7/§8）。
5. **字幕仍只有入场 6 句**，两处实现（`src/main.js` 与 `src/pano.js`）各存一份文案与时间码；字幕本身是叙事组成，不含全语音配音。

---

## 1. 音频架构（代码事实）

### 1.1 设置与总线

| 项 | 实现 | 默认值 | 备注 |
|---|---|---|---|
| 设置键 | `lingxu.settings.v1`（`src/save-keys.js`） | — | 旧档只有 `volume/sound/bgm` 也能读 |
| 总音量 | `volume`（0–100）× `sound` | 70 | 关 `sound` 即 master=0 |
| 音乐音量 | `musicVolume`（0–100）× `bgm` | 100 | 再乘 `0.85` 标准留白（`bgm.js:19`） |
| 音效音量 | `sfxVolume`（0–100） | 100 | 旁白音量也挂在这一档 |
| 总线 | `createAudioBus(ctx)`：master → music / sfx | — | 设置变更即 `setTargetAtTime` 平滑 |
| 同页广播 | `lingxu:audio-settings` 事件 + `storage` 事件 | — | 多标签页同步 |

### 1.2 三套发声方式（W7-C5 现状）

| 方式 | 文件 | 说明 |
|---|---|---|
| 文件 BGM（场景） | `src/bgm.js` | Ogg Vorbis（`theme-title-01.ogg` 由 `title-theme.js` 播；4 首场景曲由 `bgm.js` 播）；WebAudio `decodeAudioData` + `AudioBufferSourceNode.loop=true` + `loopStart/loopEnd` 精确循环；场景切 0.7–1.0 s 交叉淡入淡出；文件缺失/解码失败回退 `startSynth()` 古琴 |
| 文件/合成音效 | `src/audio.js` | 55 条 WebAudio 合成 `SOUND` + 9 条 `combatSfx`；W7-C3 起 `FILE_SFX` 18 个键映射 `public/assets/voice/sfx/sfx-*.ogg`（24 条，−16 LUFS）与 `chest_open.mp3`，文件优先、缺失/未加载完回退合成 |
| 页面自建层 | `src/shijing/audio.js`、`src/abyss/audio.js`、`src/petal3d/audio.js`、`src/backhill/main.js`、`src/yujian/fx.js` | 后山环境声复用 `audio.js` 的 `ambience*`；秘境/心渊/云游/风回原各有程序化层；云游另有 8 个文件音（W7-C3） |

### 1.3 曲库播放规则（`src/bgm.js`，W7-C5 现状）

- `TRACKS`：`title`（C1 主题曲，独立 `src/title-theme.js`）、`gate`（山门，96 s 循环）、`main`（案上灯，104 s）、`backhill`（后山灯火，100 s）、`tribulation`（渡劫/结局，112 s）。
- 场景映射：`scenes.js` 主游戏默认 `main`；`pano.js` 山门/广场/藏经阁→`gate`，后山/雾林→`backhill`，渡劫台→`tribulation`；`backhill/main.js` 与 `shijing.js` →`backhill`；进入渡劫面板 `bgm.setScene('tribulation')`；大限/离山 `bgm.playEnding()` 强制切 `tribulation` 收束循环。
- 循环：整周期 `loopStart/loopEnd`（C1 72 s 整文件；C2 编码 guard 2 s + 内部循环点，见 `docs/review/w7/C2/loop-points.json`），不靠 `ended` 硬重播。
- 首次手势解锁（pointerdown/mousedown/touchstart/keydown/click）；切后台挂起、回前台续播；音量/静音跟随 `lingxu.settings.v1` + `lingxu.audio.v1`（music ×0.85）。
- 失败兜底：文件缺失/解码失败 → `startSynth()` 合成古琴，不静音、不报错；`setMode('battle')` 仍保留 API 但 0 调用点。

---

## 2. 曲库盘点（当前仓库包，2026-12-19）

目录：`public/assets/voice/bgm/`（5 首）与 `public/assets/voice/sfx/`（25 个）；`public/assets/voice/intro-*.mp3` 当前仓库包不存在（旧台账/旧发布树有记录）。

| 文件 | 用途 | 播放方式 | 实测可达 | 备注 |
|---|---|---|---|---|
| `bgm/theme-title-01.ogg` | 标题页主题曲《入墟》 | `title-theme.js`，72 s 循环 | 是（`voice_http` 200） | W7-C1，1,010,858 B，−17.9 LUFS，CLEAR |
| `bgm/bgm-gate-01.ogg` | 山门/广场/藏经阁 | `bgm.js`，96 s 循环（100 s 文件） | 是 | W7-C2，1,588,408 B，CLEAR |
| `bgm/bgm-main-01.ogg` | 主游戏（案上灯） | `bgm.js`，104 s 循环（108 s 文件） | 是 | W7-C2，1,718,545 B，CLEAR |
| `bgm/bgm-backhill-01.ogg` | 后山 hub/秘境/雾林 | `bgm.js`，100 s 循环（104 s 文件） | 是 | W7-C2，1,509,024 B，CLEAR |
| `bgm/bgm-tribulation-01.ogg` | 渡劫台/大限/结局 | `bgm.js`，112 s 循环（116 s 文件） | 是 | W7-C2，1,846,533 B，CLEAR |
| `sfx/sfx-*.ogg`（24 条） | 翻牌/纸页/落笔/盖印/账本/回响/破境/雷劫/剑鸣/云游五技/破坏/拾取/见闻/结局钟/说话嗒/成丹/失败/图鉴/按钮 | `audio.js` `FILE_SFX` 与 `yujian/fx.js` `SFX_FILES` | 是 | W7-C3，5,669–16,536 B，−16.1~−15.9 LUFS |
| `sfx/chest_open.mp3` | 后山宝匣 | `audio.js` `FILE_SFX.chest` | 是 | CC0 1.0（31,077 B） |
| `assets/music/tiyuan-01.mp3` / `voice/bgm/bg m-1..6`、`battle`、`ending` / `intro-a/b-full` | 旧发布树/线上遗留（无凭证/缺席） | 旧逻辑 | 仓库包 0 命中 | 见 §7/§8；不得当作当前包内可用曲 |

**旧规格说明（仅历史）**：W5 的 `make-bgm-library.py`（MP3 112 kbps / −20 LUFS / 尾淡出 2.5 s）已被 W7-C1/C2 的 Ogg 程序化合成方案取代；当前以 `docs/review/w7/C1/C2/` 与 L-02 §16/§17 为准。

---

## 3. 音效盘点（`src/audio.js`）

### 3.1 主合成器 55 条 + 24 条文件音效（W7-C5 现状）

- `src/audio.js` 现有 **55 条** `SOUND` 合成配方 + **9 条** `combatSfx`；W7-C3 新增 `FILE_SFX` 映射 18 个键到 `sfx-*.ogg`/`chest_open.mp3`（共 24+1 文件），文件优先、缺失/解码失败回退同名合成配方；并新增 `brush_write / ledger_settle / echo / sword_ring / ending_bell / talk_tick / codex_open` 合成回退。
- 触发节流 110 ms，可强制（`force`）；支持左右声像（`pan`）；click/flip/settle 三组各限 3 条并发，带 `__lxAudioDebug()` 诊断口。
- 主游戏触发点（W7-C3/C5 实测）：`card_in`/`seal`/`echo`/`thread` 事件卡四选一；`ledger_settle` 账本了结；`break_ok`/`break_fail` 破境；`trib_thunder` 渡劫；`sword_ring` 拔剑；`ending_bell` 结局；`brush_write` 抄录；`talk_tick` 人物说话；`alchemy_done` 成丹/成符（C5 修复制符统一）；`archive`/`codex_open` 命簿/图鉴；`victory/defeat/flee` 斗法收场（C5 修复 force 防节流）。
- 详细清单/逐条试听见 `docs/packaging/L-03-sfx-list.md §0.2` 与 `docs/review/w7/C3/`。

### 3.2 环境底噪（后山）

- 风（带通白噪 + 两条慢 LFO）、雨（高通白噪）、檐口滴水（随机间隔）、脚步（石板/草地/雨天叠层）。
- 天气切换用 `setTargetAtTime` 慢推，不做硬切；底噪音量乘 0.55，随音效档走。
- 只在 `src/backhill/main.js` 调用（`ambienceInit/Set/Step`），其它页面没有环境层。

### 3.3 合成音色约定（已写在文件头，值得保留）

正弦/三角为骨架、不用方波锯齿、每声带 ±4% 随机音高、金属与钟走同一条轻混响。这条约定让 8 个入口听起来像同一个游戏，是现有资产，不要在后续改动中破坏。

---

## 4. 旁白与配音

### 4.1 文案（6 句，两处各存一份）

| 段 | 时间码 | 字幕 |
|---|---|---|
| A-1 | 150 ms | 三年了。 |
| A-2 | 2620 ms | 翻过九十九座山， |
| A-3 | 5620 ms | 终于站在这条石阶底下。 |
| B-1 | 200 ms | 他们都说是假的。 |
| B-2 | 3950 ms | 可山风里，确实有松香与钟声。 |
| B-3 | 7850 ms | 原来世上，真有修仙宗门。 |

- 标题页：`src/main.js:474` 起（`stages`），视频 `playbackRate` 0.97 / 0.835，**只出字幕，不放配音**（`index.html:44` 的 `<video muted>`）。
- 全景页：`src/pano.js:1675` 起（`LINES_A/LINES_B`），同样 0.97 / 0.835，先找文件配音，失败回退系统语音。
- 两处文案一致，时间码一致；但**各存一份**，改一句要改两处。

### 4.2 配音链路

1. 优先播 `assets/voice/intro-a-full.mp3` / `intro-b-full.mp3`（`pano.js:1879`、`1891`）。
2. 文件缺失或播放失败 → 浏览器 `speechSynthesis`：`lang=zh-CN`、`rate 0.82`、`pitch 0.55`，优先挑云希/云扬/云健一类低音色。
3. 自动播放被拦 → 记下待播，首次点击/按键补播，并提示「点一下，声音才会出来」。
4. 用户在设置里关「旁白配音」→ 只留字幕；字幕本身没有隐藏开关（`settings.noNarration=false` 被写死）。

**生成脚本**：`scripts/make-narration.py` 用 edge-tts `zh-CN-YunjianNeural`（`rate -18%`、`pitch -22Hz`），再 `asetrate 0.92 → atempo 1.06 → aecho 山谷混响 → loudnorm I=-21:TP=-3`，输出 `intro-a-1..3.mp3` / `intro-b-1..3.mp3`，每句一条。

**对不上的地方**：脚本按「一句一条」命名，代码按「整段一条」找。两种都合理，但现在两套并存，等于线上大概率走系统语音——音色随操作系统/浏览器变，与「AI 低沉男声」的预期不一致，也无法在商店页说「有配音」。

### 4.3 其它「人声」

- 事件卡、人物台词、渡劫三问、结局：**全部没有配音**，也没有字幕（文本本身就是内容）。这不是缺陷，不要承诺「全语音」。
- 深挖文档 §7.3 建议「关键节点用高质量真人或授权 TTS，3–5 个主要人物 2–3 句」属于后续增量，不在本轮。

---

## 5. 字幕规范与实现现状

| 项 | 现状 | 判断 |
|---|---|---|
| 覆盖 | 仅入场 6 句 | 够用（其它页面是文本游戏） |
| 常显 | 强制显示，无隐藏开关 | 可接受，但设置里应说明「字幕不随配音关闭」 |
| 样式 | `#opening-narration` 与 `#narration` 两套：`clamp(17px,2.1vw,26px)`、字距 0.3em、色 `#f2e6c9`、重阴影 | 字距 0.3em 对长句偏散，建议 ≤0.2em（待美术定） |
| 无障碍 | 标题页有 `aria-live="polite"`；全景页 `#narration` 没有 | 补一处即可 |
| 时间码 | 硬编码毫秒，视频 0.97/0.835 变速 | 字幕与语音共用一个时间表才稳；现在没有统一表 |
| 断行 | 每句都是完整短句，无换行截断 | 合格（最长 13 字含标点） |
| 标点 | 全角，句末有句号/逗号 | 合格 |
| 译文 | 无 | 不做多语言，不在本轮 |

**建议的统一数据形状**（给 K-12 用，本文不写代码）：

```json
{ "id": "intro-a-1", "at": 150, "dur": 2400, "text": "三年了。", "voice": "intro-a-full" }
```

字幕、语音、跳过按钮共用这一份；视频 `rate` 变化时按 `at / rate` 折算，而不是改文案。

---

## 6. 入口 × 音频矩阵（W7-C5 现状）

| 入口 | 文件 | BGM | 音效 | 环境声 | 旁白 | 备注 |
|---|---|---|---|---|---|---|
| 标题页 | `index.html` / `src/main.js` | `theme-title-01.ogg`（C1） | `click`/hover `open`（文件音） | 无 | 开场 CG 仍静音/无配音（`?intro=1` 且包无视频） | 首次手势解锁 |
| 山门全景 | `panorama.html` / `src/pano.js` | `bgm-gate-01.ogg`（+ 渡劫台 tribulation / 后山 backhill） | 斗法 9 条 | intro-amb 文件不在仓库包（旧台账 CLEAR） | 文件缺→系统语音/字幕 | 入场 `?nointro=1` 直接 BGM |
| 命簿主游戏 | `scenes.html` / `src/scenes.js` | `bgm-main-01.ogg`；渡劫面板/结局→`bgm-tribulation-01.ogg` | 55 合成 + 24 文件（`FILE_SFX`） | 无 | 无 | 斗法 BGM 仍不切曲 |
| 后山 hub | `backhill.html` / `src/backhill/main.js` | `bgm-backhill-01.ogg` | 复用 `audio.js` 55 合成 | 风/雨/滴水/脚步（程序化） | 无 | 首次手势起 BGM + ambience |
| 后山秘境 | `shijing.html` / `src/shijing.js` | `bgm-backhill-01.ogg` | 页面程序化 chime/breath | 风声（`shijing/audio.js`，默认关，点「音」开） | 无 | 与 hub 共用命簿 |
| 云游 | `yujian.html` / `src/yujian/main.js` | **无文件 BGM**（C5 G-01） | 8 文件音（5 技能/破坏/拾取/见闻）+ 合成回退 | 程序化风声/环境 | 无 | 页面内音效开关 |
| 心渊 | `abyss.html` | 页面程序化层（旧 `tiyuan`/`battle` 不在仓库包） | 27 方法 | 分层 | 无 | 不进本轮 |
| 风回原 3D/2D | `petal3d.html` / `petal2d.html` | 页面内合成 | 有 | 风/细嘶 | 无 | 低画质默认静音可开 |
| 剑狱 / 烬灯 | `dungeon.html` / `jindeng.html` | 未审 | 未审 | 未审 | 未审 | 冻结线/不进本轮 |

---

## 7. 缺口清单（W7-C5 现状）

> 历史 P0-1（旧剪映 8 首无凭证）已按 W6-15/W6-18 处置：仓库包内 0 首；旧发布树/线上仍待 lead 清理。历史 P0-2（`battle.mp3`/setMode）仍待定；P0-3（旁白 -full 命名/缺席）仍待补；P0-4（标题页开场静音）已由 C1 主题曲改善主界面，opening CG 仍静音。

| # | 问题 | 证据 | 影响/建议 |
|---|---|---|---|
| P0-A | 旧发布树/线上仍可能带 8 首遗留 BGM + `tiyuan-01` + intro 旁白（无凭证/缺记录） | L-02 `record_only`/W6-15；当前仓库包 0 命中 | lead 重建发布树时清理并重生成 L-02 发布树台账；对外物料不得出现 |
| P0-B | 旁白 `intro-a-full`/`intro-b-full` 不在仓库包（BLOCKED）、命名与脚本不齐；标题页 opening CG 静音 | `public/assets/voice` 无 intro-*；`pano.js` 找 `-full`；`opening-video muted` | 补 TTS 商用条款/统一命名并补齐，或明确「仅字幕/系统语音」；不得对外称全语音 |
| P1-A | 斗法 `setMode('battle')` 仍 0 调用点；设置/文案「斗法换战斗曲」与实现不符 | `src/bgm.js`、`src/scenes.js` | 接上 `setMode('battle')`（渡劫曲）或改文案 |
| P1-B | 云游无文件 BGM/连续环境底声 | `src/yujian/main.js` 无 `bgm.js`；C5 G-01 | 若需铺底可复用/新做 1 首，或明确云游为纯音效 |
| P1-C | 序章（A1）只有合成点音，无 BGM/环境底声；破境演出多拍音（fog→ascend→break_ok→ascend→seal）与 C3 单事件单音口径不同 | `src/prologue.js`、`src/break-cine.js`；C5 T02/T06 | 由 lead 拍板是否加底声/保留演出多拍 |
| P1-D | `archive`/`thread` 旧审计已过时：W7-C3 已接 `archive`/`codex_open`；`thread` 仍只在账本卡 | `src/scenes.js`；L-03 §0.2 | 保持现状或后续给 `thread` 更多触发 |
| P2 | 字幕双份维护、时间码硬编码；旁白与音效共档；心渊/云游目录分裂 | `src/main.js`、`src/pano.js`、`src/audio-bus.js` | 按需合并到后续卡；本卡只记录 |

---

## 8. 授权台账（音频与字幕专用；W7-C5 现状）

> 与 P-04/L-02 总台账同口径；**没有凭证的一律不写「已授权」**。

| 资产 | 数量/路径 | 来源 | 生成/处理工具 | 许可状态 | 商用 | 署名 | 风险 | 必须做的动作 |
|---|---|---|---|---|---|---|---|---|
| 主题曲《入墟》 | 1（`public/assets/voice/bgm/theme-title-01.ogg`） | 项目原创程序化合成（d 宫五声 72 s） | `scripts/make-theme-w7c1.py` + `lingxu_synth.py` | **CLEAR**（L-02） | 是 | 否 | 无 | 保留生成脚本与证据（`docs/review/w7/C1/`） |
| 场景 BGM 4 首 | 4（`bgm-{gate,main,backhill,tribulation}-01.ogg`） | 项目原创程序化合成 | `scripts/make-bgm-w7c2.py` | **CLEAR**（L-02 §17） | 是 | 否 | 无 | 保留生成脚本与证据（`docs/review/w7/C2/`） |
| 关键 SFX 24 条 | 24（`public/assets/voice/sfx/sfx-*.ogg`） | 项目原创程序化合成（−16 LUFS） | `scripts/make-sfx-w7c3.py` | **CLEAR**（L-02 §16） | 是 | 否 | 无 | 保留生成脚本与证据（`docs/review/w7/C3/`） |
| `chest_open.mp3` | 1 | Oiboo / OpenGameArt | 原 CC0 文件 | **CC0 1.0** | 是 | 否 | 无 | 保留 L-02 条目 |
| 合成音效/环境 | 55 `SOUND` + 9 `combatSfx` + 页面私有 | 项目代码 | `src/audio.js` 等 | 自有 | 是 | 否 | 无 | 无需动作 |
| 入场环境 `intro-amb` | 0（当前仓库包；旧发布树有） | 项目内合成（历史） | `scripts/make-ambient.py` | 历史台账 CLEAR | 待核对 | 否 | 中（发布树一致性） | lead 重建发布树时核对并重登 L-02 |
| 入场旁白 | 0（当前仓库包；代码期望 2 段） | edge-tts `zh-CN-YunjianNeural`（历史） | `scripts/make-narration.py` | **BLOCKED / 缺席** | 待确认 | 待确认 | 中高 | 补 TTS 条款/重生成并统一 `-full` 命名，或移除并只用字幕/系统语音 |
| 旧剪映 8 首 BGM + `tiyuan-01` | 仓库包 0（旧发布树/线上遗留） | 剪映导出件/未知 | `make-bgm-library.py`（历史） | **BLOCKED**（L-02 §12） | 否 | 否 | 高（仅旧发布树） | lead 从发布树清理，不得回流；仓库包已无 |
| 字体（字幕） | `NotoSerifSC-subset.woff2` | Google Noto | 子集化 | OFL 1.1 | 是 | 按 OFL | 低 | 保留 OFL 文本 |
| 系统语音回退 | 运行时 | 玩家操作系统 | `speechSynthesis` | 不随包分发 | 不适用 | 否 | 低 | 商店页不得据此宣称「有配音」 |

**结论**：当前仓库包内音频资产 **30 文件全部 CLEAR/CC0（L-02 651/651 100%）**；仍待处理的是旧发布树清理、旁白文件/条款与标题开场 CG 声音（见 §7）。

---

## 9. 可执行规范（下一批音频/字幕照这个做）

### 9.1 入库检查（每条音频；W7-C5 现状口径）

- [ ] 来源可追：文件、原始出处、获取日期、许可类型、凭证存放位置（写入 L-02/P-04 台账）。
- [ ] 代码生成素材保留生成脚本 + 固定随机种子 + 实测证据；写入 L-02 时附 sha256/字节。
- [ ] BGM 响度参考 −17.9 LUFS、真峰 ≤ −5 dBFS；SFX 统一约 −16 LUFS、真峰 ≤ −1.5 dBTP、削波 0（以 W7-C1/C2/C3 实测为准）。
- [ ] 命名：BGM `theme-title-01.ogg` / `bgm-<场景>-01.ogg`；SFX `sfx-<动作>.ogg`（不用中文名）。
- [ ] 循环 BGM 用 `loopStart/loopEnd` + 环形 guard；接缝实测通过；单文件 ≤ 3 MB（BGM）/ ≤ 60 KB（SFX）。
- [ ] 入 `src/bgm.js` `TRACKS` / `audio.js` `FILE_SFX` / `yujian/fx.js` `SFX_FILES` 前，先在设置面板能选到、能关掉；缺失/解码失败有回退。

### 9.2 字幕规范

- 每行 ≤ 16 字（含标点）；一句一行，不跨行截断。
- 全角标点；不用省略号堆叠；句末保留句号或逗号，不加感叹号。
- 字幕与配音同源：一条数据同时供字形与音频，禁止两边各改一份。
- 字幕常显（叙事组成），关闭配音不影响字幕；设置里写清这一点。
- 对比度：文字对暗底 ≥ 4.5:1；字距 ≤ 0.2em；字号不小于 17 px（1080p）。
- `aria-live="polite"`，且不要整段重播（逐句更新）。

### 9.3 旁白规范

- 只用于入场与关键节点；不铺满全程。
- 默认开、可关；关掉后不提示、不报错。
- 语速偏慢（0.8–0.85×），音高偏低但不做失真处理；同一角色/同一叙述者只用一种音色。
- 文案与字幕逐字一致；不允许「配音多说一句、字幕少一句」。

---

## 10. 验收清单（lead 实机用，10 分钟；W7-C5 更新）

| # | 操作 | 期望 |
|---|---|---|
| 1 | 清缓存，进标题页，点一下 | 主题曲《入墟》起播（72 s 循环）；菜单点击有文件音 |
| 2 | 新开一世 → 序章 | 卷轴/雾/落印/逐句点音（合成）；可跳过；无 BGM 底声（C5 G-03） |
| 3 | 首卡 / 事件卡 | card_in/seal/echo/thread 四选一；主游戏曲《案上灯》起播 |
| 4 | 山门全景 / 后山 / 秘境 | 分别起 gate / backhill / backhill 曲；后山环境声/磬音可用 |
| 5 | 斗法 / 破境 / 渡劫 / 结局 | slash→duel_hit→victory/defeat（C5 修复 force）；break_ok/break_fail；trib_thunder；ending_bell + 渡劫曲收束 + brush_write |
| 6 | 云游 | 五技能/拾取/见闻文件音；无 BGM（已记缺口） |
| 7 | 设置里音乐/音效拉 0 再拉回 | 即时生效，静音记忆；首次手势解锁 |
| 8 | 切后台 30 秒再回 | BGM 同一条续播，不叠音轨 |
| 9 | 390×844 / 离线 / 旧浏览器 | 文件缺失回退合成，不报错；详见 C5/W7-G4 |
| 10 | 授权台账 | `node scripts/verify-rights-ledger.mjs` 100%、禁用音频 0 命中 |

---

## 11. 待 lead 定（W7-C5 更新）

1. 旧发布树/线上 8 首遗留 BGM + `tiyuan-01` 清理与发布树台账重建（仓库包已无）。
2. 旁白 `-full` 文件/条款补齐或明确只保留字幕/系统语音；标题页 opening CG 是否接声。
3. 斗法是否接 `setMode('battle')`（渡劫曲）或改文案。
4. 云游是否另配 BGM/底声；序章是否加底声；破境演出多拍音是否保留。
5. 旁白独立音量档 / 字幕双份维护（P1-P2，可后置）。
6. 心渊旧 `assets/music` 是否并入主曲库（冻结线，非本轮）。

---

## 12. 证据索引（file:line，W7-C5 更新）

- 总线：`src/audio-bus.js`（`audioLevels` / `createAudioBus`）
- 标题主题曲：`src/title-theme.js`（`TITLE_THEME_URL` / `startTitleTheme` / `titleThemeState`）
- 场景 BGM：`src/bgm.js`（`TRACKS` / `start` / `setScene` / `playEnding` / `startSynth`）
- 音效：`src/audio.js`（`SOUND` / `combatSfx` / `FILE_SFX` / `audioDebug`）；`src/yujian/fx.js`（`SFX_FILES` / `Sound`）
- 主游戏接线：`src/scenes.js`（W7-C3/C5 标注段、`showEventCard`、`bindLedger`、`playBreak`/`break-cine`、`playTrib`、`playSwordReveal`、`showDeath`/`showDeparture`、`alchCommit`）
- 旁白/字幕：`src/pano.js`（`LINES_A/B`、`playVoice`、`ambientStart`）；`src/main.js`（`playOpening`）
- 授权/证据：`docs/packaging/L-02-rights-ledger.json` / `.md`、`L-03-sfx-list.md`、`docs/review/w7/C1/`、`C2/`、`C3/`、`C5/`；`scripts/verify-rights-ledger.mjs`
- 旧规划/历史：`scripts/make-bgm-library.py`、`scripts/make-ambient.py`、`scripts/make-narration.py`、`GAME_RELEASE_OPTIMIZATION.md §3.9`
