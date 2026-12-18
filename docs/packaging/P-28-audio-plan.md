# P-28 · 音频方案（BGM 10 段规格 / 授权来源 / 接入映射 / 音量与循环 / 回退）

> W5 重对齐版 · 2026-12-17 · 卡 P-28（`docs/handoff/TASKS_WAVE4.md`）
> 基线：`main = 5e6c969`；交付分支 `deliver/P-28`，包含 `origin/lingxu/integration`（`56e379d`）。
> 版本：**v0.4.0**；**W6-15 复核 + W6-07 实测更新：2026-12-18（见下文与 §8）**。
> 上游事实：`docs/art/LICENSE_LEDGER_H07.md`、`docs/art/LICENSE_VERIFY.md`、`assets/CREDITS.md`、`src/bgm.js`、`src/audio.js`、P-24 授权台账。
> 性质：只写文档；不执行构建/发布。

> **W6-15 复核更新（2026-12-18）**：仓库 `public/assets/voice/bgm/` 仍为 0；但发布树 `efbdd46` / 线上 `https://xiuxian1-a10.pages.dev` **实际有 8 首遗留 BGM（bgm-1..6 + battle + ending，11,663,817 B = 11.12 MiB）+ `assets/music/tiyuan-01.mp3` + `intro-a-full/b-full`**，全部 HTTP 200。来源为旧版剪映导出件/未知（不是 L-02 的 4 首 Purple Planet 46s 片段），无商用凭证 → **P0**。发行前必须由 lead 从发布树删除并重建发布，或由用户补授权；不得把现有遗留曲写成可用 BGM。详见 `L-02-rights-ledger.md §12`、`docs/handoff/REPORT_W6-15.md`。

---

## 0. 当前音频现状（先看事实）

| 项 | 当前集成包 v0.4.0 事实 | 依据 |
|---|---|---|
| BGM 文件数 | **仓库 0；发布树/线上 8（P0 遗留）** | 仓库 `public/assets/voice/bgm/` 无文件；发布树 `efbdd46` 有 8 首遗留（11.12 MiB，全部 200），见 L-02 §12 |
| 已移除的 4 首 BGM | `bgm-1..4`（Purple Planet / Geoff Harvey，Eastern Horizons 专辑）**已从包内移除**，仅留台账记录 | `docs/art/LICENSE_VERIFY.md` §1；`LICENSE_LEDGER_H07.md` §2 |
| 移除原因 | FMA 曲目页标 CC BY 4.0，但权利人自站 `/licences` 要求售卖游戏购买 Standard 授权（`/using-our-music` 免费范围限 ≤5,000 份数字分发），授权口径冲突 | 同上 |
| 回退行为 | `src/bgm.js` 在 `bgm-1..6` 缺失时回退到 WebAudio 现场合成古琴；功能可用 | `src/bgm.js` |
| 已入库音效 | `public/assets/voice/sfx/chest_open.mp3`（CC0 1.0，Oiboo，OpenGameArt） | P-24 §1 |
| 程序化音效 | `src/audio.js`（界面/行动/剑击/落药/渡劫雷声/翻页等，WebAudio 合成）；后山/秘境/云游另有现场合成环境声 | `src/audio.js`、`src/shijing/audio.js`、`src/yujian/fx.js` |
| 旧版剪映导出 BGM | **仓库包内 0；发布树/线上仍有 8 首（P0）**；历史来源凭证缺失，必须下线/补授权，不得对外称可商用 | P-24 §2；L-02 §12 |
| 运行时 AI | 无；游戏内不调用任何模型 | P-02 §4-Q7 / P-04 §2 |

**红线**：本文规划的 10 段新曲全部为「新曲 · 来源待确认」，未采购/生成/落凭证前不得写成已授权、可商用；不把已移除的 4 首 BGM 列入在包素材或回退表。

---

## 1. BGM 10 段规格总表（8 段 P0 + 2 段 P1）

> 循环曲按「整文件无缝循环」制作（首尾交叉淡化）；大限/结局曲一次性播放不循环。文件名 `bgm-<slug>-<nn>.mp3`，目录 `public/assets/voice/bgm/`（与 `src/bgm.js` 的 `DIR` 一致）；改版递增 `-02`。

| # | 曲目 ID | 文件名 | 优先级 | 目标时长 | BPM / 调式 | 情绪 | 配器（建议） | 循环点 / 结构 | 授权状态 |
|---:|---|---|---|---|---|---|---|---|---|
| 1 | `bgm-title` | `bgm-title-01.mp3` | P1 | 2:00（1:50–2:10） | 66 / D 宫五声 | 空灵、晨雾、克制 | 古琴泛音、箫、远钟、低频空气底噪；无鼓 | 整文件 `0:00↔2:00`；A-A'-B-A'' | 新曲 · 来源待确认 |
| 2 | `bgm-gate` | `bgm-gate-01.mp3` | P0 | 2:45（2:30–3:00） | 60–64 / D 宫五声 | 清苦微暖、初入山门 | 古琴主奏、木鱼/远钟、竹笛、轻低弦 | `0:00↔2:45`；A-A'-B-A'' | 新曲 · 来源待确认 |
| 3 | `bgm-inner` | `bgm-inner-01.mp3` | P0 | 2:45（2:30–3:00） | 72 / D 徵五声 | 书卷、稳、克制进取 | 古筝/古琴、笛、轻木鱼、中低弦 | `0:00↔2:45`；A-B-A-C | 新曲 · 来源待确认 |
| 4 | `bgm-foot` | `bgm-foot-01.mp3` | P0 | 2:45（2:30–3:00） | 56–60 / D 羽五声 | 幽深、地下回声 | 稀疏低音大鼓、低弦、埙/箫、古琴泛音 | `0:00↔2:45`；drone + 4 小节主题 | 新曲 · 来源待确认 |
| 5 | `bgm-well` | `bgm-well-01.mp3` | P0 | 2:45（2:30–3:00） | 58 / D 羽五声 | 旧事、余烬、暖中不安 | 低音钟、古琴、箫、极轻低鼓 | `0:00↔2:45`；A-A'-B-A | 新曲 · 来源待确认 |
| 6 | `bgm-trial` | `bgm-trial-01.mp3` | P0 | 1:55（1:40–2:10） | 64 / D 羽五声 | 庄严、雷云将至 | 大鼓、铜钟、低弦簇、无词人声垫 | `0:00↔1:55`；8 小节起势后循环 | 新曲 · 来源待确认 |
| 7 | `bgm-battle` | `bgm-battle-01.mp3` | P0 | 1:45（1:30–2:00） | 108–116 / D 羽五声 | 紧、利、干净 | 战鼓、低弦固定音型、琵琶/古筝轮指、少量锣钹 | `0:00↔1:45`；8 小节循环 + 4 轮过门 | 新曲 · 来源待确认 |
| 8 | `bgm-secret` | `bgm-secret-01.mp3` | P0 | 2:50（2:30–3:10） | 68 / D 宫—羽 | 雾、秘、幽而不怖 | 箫、古琴泛音、风铃、低频风噪 | `0:00↔2:50`；A-B-A'-C，留白多 | 新曲 · 来源待确认 |
| 9 | `bgm-abyss` | `bgm-abyss-01.mp3` | P1 | 3:00（2:40–3:20） | 54–58 / D 羽 | 深水、冷、守塔 | 低频 drone、水滴/远钟、古琴泛音、极疏低鼓 | `0:00↔3:00`；drone + 疏主题 | 新曲 · 来源待确认 |
| 10 | `bgm-ending` | `bgm-ending-01.mp3` | P0 | 2:10（1:40–2:20） | 60 / D 宫五声 | 释然、怅然、收束 | 古琴、箫、远钟、暖低弦 | 一次性 `0:00→2:10`；4 秒起音/4 秒收尾 | 新曲 · 来源待确认 |

**预算**：10 段总时长约 25 分 40 秒；112 kbps 约 21.6 MB，目标 ≤25 MB。若只做 8 段，先做 P0（#2–8、#10），标题暂用静默或合成古琴，心渊暂用合成古琴/程序化环境声。

---

## 2. 每段可直接搜索 / 生成 / 采购的 brief

### 2.1 检索词（曲库 / 自由职业 / 委托）

通用过滤：纯音乐 / instrumental、无歌词 / no vocals、可无缝循环 / seamless loop、允许商业游戏发行。平台整体许可不等于单曲授权；选中后逐曲存档条款快照与订单。

| 曲目 ID | 中文检索词 | 英文检索词 | 试听重点 |
|---|---|---|---|
| `bgm-title` | 古琴 箫 空灵 仙侠 纯音乐 晨雾 远钟 无缝循环 | guqin xiao ambient, xianxia title theme, temple bell, sparse, seamless loop | 开头 10 秒不抢戏；无现代鼓点/电子 pad |
| `bgm-gate` | 古琴 山门 清苦 温暖 仙侠 日常 五声调式 | guqin chinese ambient, warm mountain gate, woodblock, dizi | 清苦但有指望，不喜庆 |
| `bgm-inner` | 古筝 古琴 书院 内门 修行 纯音乐 克制 | guzheng guqin scholarly, chinese traditional ambient, restrained, 72 bpm | 书卷与秩序感，不甜不流行 |
| `bgm-foot` | 洞窟 地下 低音 大鼓 埙 幽深 氛围 | dark chinese ambient, subterranean drone, xun, sparse taiko | 低频有重量不轰头；不恐怖尖啸 |
| `bgm-well` | 余烬 旧事 回忆 古琴 箫 低钟 哀而不伤 | bittersweet chinese ambient, embers, distant bell, guqin xiao | 旧事将尽的温度，不过度悲情 |
| `bgm-trial` | 渡劫 雷劫 庄严 大鼓 铜钟 仪式 纯音乐 | tribulation theme, solemn ritual drums, bronze bell, low strings, wordless choir | 起势明确不盖雷声；人声无词 |
| `bgm-battle` | 斗法 战斗 战鼓 琵琶 轮指 紧张 纯音乐 | wuxia duel drums, pipa tremolo, low string ostinato, tense | 节奏利落；不用金属吉他/电子舞曲 |
| `bgm-secret` | 后山 秘境 雾林 箫 风铃 古琴泛音 神秘 | misty mountain secret realm, xiao, wind chimes, guqin harmonics | 神秘不吓人，留白可叠环境声 |
| `bgm-abyss` | 心渊 深水 低频氛围 水滴 远钟 冷 | abyssal ambient, deep water drone, water drops, distant bell | 3 分钟不疲劳 |
| `bgm-ending` | 结局 大限 古琴 箫 远钟 释然 怅然 | ending elegy, guqin xiao, distant bell, bittersweet closure | 收得住；一次性不循环 |

### 2.2 生成提示词（AI 音乐工具备选，非首选）

> 采用前确认账号付费档允许商业游戏发行并保存条款快照；若采用 AI 生成，P-02 §4-Q7 / P-04 §2 的「背景音乐与部分环境音为 AI/程序化生成或素材处理」继续成立，且须按 P-24 增量登记；运行时仍不得调用模型。

| 曲目 ID | Prompt（可直接复制） |
|---|---|
| `bgm-title` | Chinese xianxia title theme, solo guqin harmonics, breathy xiao flute, distant temple bell, soft airy low drone, D pentatonic, 66 BPM, sparse contemplative, no drums, no vocals, no lyrics, no sudden loudness, seamless 2 minute loop, clean tail-to-head crossfade |
| `bgm-gate` | Warm sparse guqin melody, gentle wooden fish and distant bell, bamboo dizi, subtle low strings pad, D gong pentatonic, 62 BPM, humble hopeful mountain dawn, restrained, no vocals, no modern drums, seamless 2 minute 45 second loop |
| `bgm-inner` | Refined guzheng and guqin, soft dizi, light low strings, steady scholarly pace, D zhi pentatonic, 72 BPM, disciplined quiet progress, no vocals, no drum kit, seamless 2 minute 45 second loop |
| `bgm-foot` | Deep subterranean Chinese ambient, sparse low taiko hits, low string drone, xun ocarina, guqin harmonics, D yu pentatonic, 58 BPM, mysterious weight and echo, no horror screams, no vocals, seamless 2 minute 45 second loop |
| `bgm-well` | Bittersweet Chinese ambient, low temple bell, guqin, xiao flute, soft heartbeat-like low drum, D yu pentatonic, 58 BPM, old memories and embers, elegiac not despairing, no vocals, seamless 2 minute 45 second loop |
| `bgm-trial` | Solemn Chinese tribulation theme, large taiko, bronze bell, low string cluster, wordless choir pad without lyrics, D yu pentatonic, 64 BPM, storm gathering, ritual gravity, no lyrics, seamless 1 minute 55 second loop |
| `bgm-battle` | Cinematic wuxia duel music, war drums, low string ostinato, pipa tremolo, restrained cymbals, D yu pentatonic, 112 BPM, tense agile clean, not metal not EDM, no vocals, seamless 1 minute 45 second loop |
| `bgm-secret` | Misty Chinese mountain secret realm, xiao flute, guqin harmonics, wind chimes, low wind drone, D gong-yu pentatonic, 68 BPM, mysterious spacious not horror, no vocals, seamless 2 minute 50 second loop |
| `bgm-abyss` | Cold abyssal Chinese ambient, deep sub drone, sparse water drops, distant bell, guqin harmonic, very sparse low drum, D yu pentatonic, 56 BPM, sunken stillness, no vocals, seamless 3 minute loop |
| `bgm-ending` | Chinese ending elegy, solo guqin, xiao flute, distant bell, warm low strings, D gong pentatonic, 60 BPM, release and bittersweet closure, no vocals, no lyrics, one-shot 2 minute 10 second cue with 4 second tail fade |

负向约束：no vocals / no lyrics / no spoken word；no copyrighted melody / no recognizable existing theme；no modern pop drums / no EDM / no metal guitar；no horror screaming；no abrupt loudness jumps。

### 2.3 授权来源渠道（可点）

| 渠道 | 入口 | 适用 | 使用前必须做 |
|---|---|---|---|
| CC0 / 公有领域 | [Free Music Archive](https://freemusicarchive.org/) · [OpenGameArt](https://opengameart.org/) · [Musopen](https://musopen.org/) | 预算为零、可接受曲风匹配度 | 逐曲确认 CC0/PD 标记、留存页面快照与作者 |
| CC-BY | [Incompetech](https://incompetech.com/) · [Freesound](https://freesound.org/)（环境/素材） | 可接受署名 | 记录署名文本并写入制作名单/第三方声明 |
| 免版税商用订阅 | [Pixabay Music](https://pixabay.com/music/) · [Epidemic Sound](https://www.epidemicsound.com/) · [Artlist](https://artlist.io/) · [AudioJungle](https://audiojungle.net/) | 需要稳定质量与商业游戏条款 | 确认游戏内使用/发行范围；保存订单与导出日条款快照 |
| 独立素材市场 | [itch.io Game Assets](https://itch.io/game-assets/free/tag-music) | 独立作者买断/CC | 看清是否允许商业游戏、修改/循环剪辑 |
| 委托 / 买断原创 | 委托作曲人/工作室按 §1 brief 签合同 | 统一听感、权利链清晰 | 合同写明著作权/商用/改编/循环/署名；保留发票与源文件 |
| AI 生成 | [Suno](https://suno.com/) · [Udio](https://www.udio.com/) | 快速候选，仅作备选 | 确认付费档商用条款；归档账号/日期/提示词/输出；按 P-02/P-04 披露 |
| **不要使用** | 剪映导出件、视频/直播抽轨、流媒体下载、来源不明包 | — | 判 C 档；不得进发行包 |
| Purple Planet 特别注意 | [Purple Planet Licences](https://www.purple-planet.com/licences) · [Using Our Music](https://www.purple-planet.com/using-our-music) | 自站要求售卖游戏购买 Standard 授权 | 不依赖 FMA 的 CC BY 标注；未购买授权前不得入库（本次 4 首已移除） |

---

## 3. 接入映射（代码与页面）

| 目标场景 | 当前代码 / 现状（v0.4.0） | 规划曲目 | 接线方式 | 状态 |
|---|---|---|---|---|
| 标题页 | `index.html` 当前无文件 BGM；首次手势前不播 | `bgm-title`（P1）或静默 | 后续代码卡接入；视频 `muted` | 待接（P1） |
| 山门 / 第 1 章 | `src/bgm.js` 随机曲库（`bgm-1..6` 文件缺失 → 古琴回退） | `bgm-gate` | `src/bgm.js` `TRACKS` / 章节映射 | 待接（P0） |
| 内门 / 第二章 | 同上 | `bgm-inner` | 章节映射 | 待接（P0） |
| 山底 / 第三章 | 同上；后山/秘境可复用 | `bgm-foot` | 章节映射 | 待接（P0） |
| 井口 / 第四章 | 同上 | `bgm-well` | 章节映射 | 待接（P0） |
| 斗法 / 试炼 | 当前 `battle.mp3` 缺失；`setMode` 可切模式 | `bgm-battle` | `src/bgm.js` `setMode('battle')` | 待接（P0） |
| 渡劫台 | 当前随机/静默 + 程序雷声 | `bgm-trial` | 渡劫面板进入触达 | 待接（P0） |
| 后山 / 秘境 | `src/shijing/audio.js` 程序化风声/磬；无文件 BGM | `bgm-secret` | 场景切换钩子叠加 | 待接（P0） |
| 心渊 | 程序化环境声；无文件 BGM | `bgm-abyss`（P1） | 场景钩子 | 待接（P1） |
| 大限 / 结局 | `bgm.playEnding()`；`ending.mp3` 缺失 | `bgm-ending` | 一次性播放；其余淡出让位 | 待接（P0） |
| 云游 | `src/yujian/fx.js` 程序化音效/风声 | 不另配（环境声足够）或 `bgm-secret` 低音量 | 不抢主游戏口径 | 维持/待定 |
| 剑狱附录 | 程序化音效；非本轮范围 | 不接 | 维持现状 | 不适用 |

**现状核对**：`src/bgm.js` 的 `TRACKS = bgm-1..6`、`BATTLE='battle'`、`ENDING='ending'` 文件均缺失，实际走合成古琴回退；`public/assets/voice/sfx/chest_open.mp3` 在后山宝匣 `sfx('chest', true)` 播放（缺文件回退 `SOUND.chest`）。

---

## 4. 音量 / 循环 / 文件规范

- **总线**：`src/audio-bus.js` 统一 `audioLevels()`（music/sfx/ambience 等）；`src/bgm.js` 用 `musicLevel() = music * 0.85`；新曲必须走同一 WebAudio 总线与增益淡入淡出，不直接操作 `element.volume` 规避静音/切换。
- **格式**：MP3 112 kbps CBR（或同等级），44.1 kHz，立体声；单文件 ≤3 MB，曲库 ≤25 MB；统一响度约 −18 LUFS（待母带复核）。
- **循环**：循环曲首尾在母带做 4 秒等功率交叉淡化，播放器按整文件循环（不靠 `ended` 硬重播）；循环点 `00:00.000 ↔ 文件末尾`；一次性曲（`bgm-ending`）4 秒起音、4 秒淡出。
- **切换**：场景/章节切换 0.9 秒交叉淡出；大限时 `bgm-ending` 一次性抢占，其余 0.9 秒淡出让位，播完保持静默；同一年内不重复重播同一曲。
- **设置**：音量档与静音跟随 `lingxu.settings.v1`；首次真实手势后起播（自动播放策略）；切后台暂停同一条音轨，回前台续播；无音频文件时不得报错。
- **文件校验**：`node --check src/bgm.js`、`node --check src/audio.js`；`ffmpeg -v error -i <file> -f null -` 解码 0 错误；`sha256sum` 记入台账。

---

## 5. 回退方案（现有可用音源复用表）

> 当前包内**没有** BGM 文件；回退表只列当前实际可用/程序化的音源，不列已移除的 4 首 BGM，不列历史剪映曲。

| 层级 | 方案 | 具体音源 | 授权状态 | 何时用 |
|---|---|---|---|---|
| L1 | 新清权曲 | §1 的 10 段（采购/委托/合规 AI，凭证落盘 + P-24 A/B 裁决） | 待确认 | 发布正式版目标 |
| L2 | 旧曲临时回退 | **无可用旧曲**（4 首已移除；旧剪映曲不在包内；均不得发布） | 不可用 | 不适用于公开发行 |
| L3 | 程序化 / 自有回退 | ① `src/bgm.js` WebAudio 合成古琴（现网行为）；② `src/audio.js` 程序合成音效；③ `src/shijing/audio.js`、`src/yujian/fx.js` 程序化环境声；④ `public/assets/voice/sfx/chest_open.mp3`（CC0） | 自有代码 + CC0 | **当前版本默认回退** |
| L4 | 静音 / 纯环境 | 关闭 BGM，只留程序化环境声与必要 SFX | 安全 | 出问题或用户关闭音乐时 |

**现有可用音源复用表（按场景）**

| 场景 | 当前可用 | 说明 |
|---|---|---|
| 标题页 | 静默（或用户手势后的合成古琴） | 无文件 BGM；标题页不自动播放 |
| 主游戏（舆图/事件/章节） | 合成古琴回退（`src/bgm.js`） | 文件缺失自动触发 |
| 斗法 / 丹道 / 渡劫 | 程序化 SFX（`src/audio.js`） | 雷声、剑击、落药、翻页等 |
| 后山秘境 | `src/shijing/audio.js` 程序化风/磬 + `chest_open.mp3`（CC0） | 宝匣开箱；缺文件回退合成 |
| 云游 | `src/yujian/fx.js` 程序化音效/风声 | 页面内「音效」开关 |
| 大限 / 结局 | 程序化雷声/钟声 + 合成古琴 | 无 `ending.mp3` 不报错 |

---

## 6. 授权验收流程（与 P-24 对齐）

每段新曲进发行包前，在台账记录：① 来源（曲名/作者/平台/账号）；② 商用许可类型与条款快照（URL + 抓取日期）；③ 署名要求；④ 文件 sha256/时长/码率；⑤ P-24 裁决（A/B/C）。未落凭证一律标「新曲 · 来源待确认」，不得进商店页/预告片/可玩包，也不得对外称可商用。若采用 AI 生成，按 P-02 §4-Q7 / P-04 §2 披露为预生成 AI，并保持「运行时无模型调用」。

---

## 7. 自检 / 核对

```bash
# 当前包内音频清单（预期：只有 1 个 sfx；BGM 0）
find public/assets/voice -type f | sort
# 代码语法
node --check src/bgm.js && node --check src/audio.js
# 确认已移除 4 首不在包内
test ! -e public/assets/voice/bgm/bgm-1.mp3 && test ! -e public/assets/voice/bgm/bgm-2.mp3 \
  && test ! -e public/assets/voice/bgm/bgm-3.mp3 && test ! -e public/assets/voice/bgm/bgm-4.mp3 && echo "BGM removed OK"
```

- 禁用词自检：`python3 docs/review/P-20/tools/check-w5-packaging.py`（无夸大或极限类用语、无未实现功能宣称、无回报或销量承诺、无旧口径数字）。

---

## 8. W6-07 复核（2026-12-18，0.4.0 实况）

> 依据：`REPORT_W6-07.md`、`L-03-sfx-list.md`、W6-15 的 `asset-receipts/audio/publish-tree-audio.json` 与线上逐文件探测。
> 结论：**对外口径仍是「BGM 0 文件（仓库包）+ 程序化音景 + 合成古琴回退」；但发布树/线上存在遗留未授权音频，处置归 lead（见 REPORT_W6-07 两套方案），不能写成已授权。**

### 8.1 事实核对（与 W6-15 一致）

| 项 | 事实 | 依据 |
|---|---|---|
| 仓库基线 `public/assets/voice/bgm/` | **0 个音频文件** | `find public/assets/voice` |
| 发布树 `efbdd46` / 线上音频 | **13 个 mp3 / 15,249,207 B = 14.54 MiB**：8 首遗留 BGM（`bgm-1..6` + `battle` + `ending`，11,663,817 B = 11.12 MiB）+ `tiyuan-01` + `intro-a/b-full` + `intro-amb` + `chest_open` | W6-15 `publish-tree-audio.json`；W6-07 线上探测 |
| P0 无授权音频 | 8 首 BGM（剪映导出遗留，无凭证）+ `tiyuan-01`（来源未知，与 `bgm-6` 同内容）+ `intro-a/b-full`（TTS 条款/生成记录缺失） | W6-15 §1；`REPORT_W6-07.md` §1 |
| CLEAR 音频 | `intro-amb.mp3`（项目 `scripts/make-ambient.py` 合成）、`chest_open.mp3`（CC0 1.0 Oiboo） | W6-15；`L-03-sfx-list.md` §4 |
| `assets/music/battle.mp3` | 代码引用（`src/abyss/audio.js:104`），**发布树缺失**；线上返回 `200 text/html`（SPA 回退，非音频） | W6-07 线上探测 |
| `battle.mp3` 接线 | `src/bgm.js:setMode('battle')` 存在但 **0 调用点**；设置文案「斗法换战斗曲」与实现不符 | `grep setMode src`；P-06 P0-2 仍未闭环 |
| 移除后回退 | 日常/战斗/结束语走 `src/bgm.js` 文件失败 → `startSynth()` 合成古琴；`playEnding()` 无合成回退 → 淡出后留白 + 结局 SFX 动机；心渊/秘境主题曲移除后仅环境层（留白） | 代码 + W6-07 实测 |
| 旁白移除后回退 | `src/pano.js:playVoice(file, '')` 回退文本为空串 → **只保留字幕，系统语音不念内容**（不是「字幕+系统语音」） | `src/pano.js:1801-1822/1937/1949`；W6-07 实测 |
| 标题开场 | `index.html:219` `<video muted>`，`src/main.js:713` 仅字幕，无配音/环境声 | P-06 P0-4 仍未闭环 |
| 设置实测 | 标题/主体/全景/后山/心渊/秘境/云游/后山五景统一读 `lingxu.settings.v1` + `lingxu.audio.v1`；默认总音量 70 / 音乐 100 / 音效 60；静音=master 0；刷新/新标签/坏档/无痕默认不炸 | `REPORT_W6-07.md` §3；W6-07 探针 `docs/handoff/artifacts/W6-07/data/` |
| 减少动效 | 只停 CSS 动效，不改变音频（BGM/SFX 继续按音量设置）；实测无报错 | W6-07 探针 title/scenes |
| 切后台 | 主游戏/全景文件 BGM 暂停同一条音轨并回前台续播（`bgm.js`）；合成古琴回退本次补了挂起/续排；心渊/秘境/后山/云游/后山五景无 visibility 音频暂停（P2 留项） | W6-07 探针 online/local；代码审计 |

### 8.2 两套可执行方案（lead 拍板，详见 REPORT_W6-07 §2）

- **方案 A · 移除（推荐，合规优先）**：发布树 `git rm` 8 首 BGM + `tiyuan-01`（`intro-a/b-full` 按同批决定），同步完整工作区 `public/assets/voice/bgm/` 避免 `publish.sh` 再带入；重建发布并线上复验。回退：`bgm.js` 合成古琴；`ending` → 结局 SFX + 留白；心渊/秘境 → 环境层留白；`intro-a/b-full` → 字幕（若要系统语音需改 `pano.js` 传文本）。保留 `intro-amb.mp3`、`chest_open.mp3`。
- **方案 B · 保留（仅在有凭证时）**：用户逐首提供剪映会员/单曲订单/商用条款快照/导出日期/曲名，或权利人授权书；`tiyuan-01` 补来源与授权；`intro-a/b-full` 补 TTS 商用条款与生成记录；回填 L-02 台账后才可保留；同时需补 `bgm.setMode('battle')` 接线与 `assets/music/battle.mp3`（或删心渊战斗层引用）。

### 8.3 混音口径（与 REPORT_W6-07 §2 一致）

- 三条总线不变：`master → music / sfx`（`src/audio-bus.js`）；文件 BGM 走 `music * 0.85`（`bgm.js:musicLevel`）；合成音效走 `sfx`。
- 目标分轨（线性，相对总线，落地前需按 `REPORT_W6-07` §2 核对现状差距）：
  - UI 音效（click/open/close/page/card_in/card_pick/archive）：≤ 0.02–0.04，且不得与关键战斗 SFX 同组并发上限（当前 `audio.js` 已按 click/flip/settle 三组限 3 条；峰值需再压）。
  - 战斗 SFX（slash/hit/block/perfect/break/hurt/down/duel_hit）：0.05–0.08；Boss 预警 `warn`/`enemyWarn` 0.05–0.06，优先于 UI。
  - 进化/破境/渡劫（ascend/break_ok/break_fail/trib_thunder/ending_*）：0.05–0.12，结局动机 3–6 s 独占。
  - BGM：文件曲约 −20 LUFS、总线 ×0.85；**Boss 预警期间 BGM 压低 ≥ 9 dB（建议 −9～−13 dB）**；`secret-realm` 已有 `THEME_GAIN .28 → THEME_DUCK .06`（−13.4 dB）可作基准；`abyss`/`backhill` 需补 ducking（见 REPORT §2 差距表）。
- 原则：UI 不盖关键 SFX；BGM 不盖 Boss 预警；旁白/环境不盖关键 SFX；任何一路静音/音量变化即时生效（本次已修 pano/云游/后山五景与全局设置不一致）。

### 8.4 与 L-03 对齐

- 音效/环境音清单以 `docs/packaging/L-03-sfx-list.md` 为准：主合成 55 + 斗法 9 + 页面私有 + 12 项环境层；`chest_open.mp3` 为唯一文件型 SFX（CC0）；`intro-amb.mp3` 为唯一 CLEAR 文件型环境音。
- 商店/媒体文案口径：**不得写「原创配乐 / 主题曲 / 全语音配音」**；可写「程序化音景与合成音效；曲库缺失时自动合成古琴；入场环境声为项目合成」；遗留 8 首 BGM 在处置前不得出现在任何对外物料。

---

## 9. 残留 / 待 lead 定

1. 10 段新曲全部未采购/生成/落凭证，当前保持 0 文件 BGM + 合成古琴回退。
2. 标题页是否加 BGM、心渊是否独立曲目待 lead 定。
3. Purple Planet 4 首保持移除事实；如 lead 后续购买 Standard 授权，需补凭证与授权范围后再评估重新入库。
4. 旧剪映曲/其他历史音频凭证仍缺；未结清前不得回流发行包。
