# P-28 · 音频方案（BGM 10 段规格 / 授权来源 / 接入映射 / 音量与循环规范 / 回退方案）

> 卡：W4 第四轮 **P-28**（包装 / 资产轨）｜2026-12-16｜基线 `origin/main` @ `e2a579f855abb25b8d25cf6ee419ed5e54525e8c`
> 上游口径（不重做）：[A-21-rights-ledger.md](./A-21-rights-ledger.md) v2（35 项未确认）、P-24 授权台账 `docs/packaging/P-24-rights-ledger.md`（本轮已交、待 lead 合入）、[P-06-audio-voice.md](./P-06-audio-voice.md)（音频架构与授权台账）、[P-02-steam-page.md](./P-02-steam-page.md) §4-Q7 / [P-04-assets-ai-legal.md](./P-04-assets-ai-legal.md) §2（AI 披露口径）。
> 事实源：仓库 `src/`、`scripts/`、根目录 HTML、`scripts/slim-manifest.json`。**仓库快照不含 `public/`、`assets/`、`dist/` 与任何音频实体**（[README.md](../../README.md#L84) 已说明）；文件是否存在、真实时长、响度、接缝听感只能按代码意图与 `slim-manifest` 字节旁证记录，均须在完整工作区复核。
> 性质：**只写文档**。不改 `src/`、`*.html`、`README.md`、任何旧文档或素材；不跑 `build-*` / `vite` / `release-check` / `publish.sh`；不部署、不 push。
> **授权红线**：本文不把任何未授权音频写成「可商用」。现有曲库 8 首 + 心渊 2 首全部「已入库 · 授权未确认」；计划新增的 10 段全部「新曲 · 来源待确认」，直到采购/生成凭证落盘并经 P-24 裁决 A/B/C。

---

## 0. 一页看懂

1. **交付 10 段 BGM 规格（8 段 P0 必做 + 2 段 P1 可选）**：覆盖标题、山门、内门、山底、井口、斗法、渡劫、后山秘境、心渊、大限/结局。每段含时长、BPM/调、情绪、配器、循环点、命名、检索词与可复制的生成提示词，可直接搜索/生成/采购。
2. **授权状态逐段标清**：
   - **新曲 10 段全部是「来源待确认」**（尚未采购/生成/落凭证），不得写成已授权、可商用；
   - 现有 8 首主曲库 + 2 首心渊曲全部是 **「已入库 · 授权未确认」**（A-01～A-10），只能当内部/试玩技术回退，不能进商店页/预告片并对外称可商用；
   - 可直接复用的只有项目自有资产：合成古琴（A-22）、合成音效 37 条（A-21）、`intro-amb.mp3`（A-11，自有脚本合成，记「部分确认」仅缺试听记录）。
3. **`bgm-6` 写明疑似重复**：A-21 v2 / P-24 已认定 `bgm-6` 无 `JOBS` 映射、与 `assets/music/tiyuan-01.mp3` 的 `slim-manifest` 输出同为 **2,620,021 字节**，疑为同一文件。本方案**不把 `bgm-6` 编入任何正式曲目槽位或首选回退**；须完整工作区给两文件 sha256 后再定去重。
4. **接入映射覆盖现有页面与章节**：`index.html` / `panorama.html` / `scenes.html`（4 章代码 + G-11 的「台上」目标）/ `shijing.html`（五景）/ `backhill.html` + `secret-realm.html` / `abyss.html`；同时标出「现存但未接线」的点：标题页当前无 BGM、`setMode('battle')` 在 `src/` 0 调用（`battle.mp3` 实际不播）、`shijing` 只有程序化环境声并不加载文件 BGM。
5. **回退分四层**：新清权曲 → 旧曲临时回退（仅内测，不发布）→ 自有合成古琴/环境音/音效（可发布）→ 静音/纯程序化环境声。发布前若新曲授权未落盘，按 L2/L3 出货，**不把旧曲当已清权音轨发**。

### 0.1 授权状态图例（全文统一）

| 标签 | 含义 | 能否对外称「可商用 / 已授权」 | 本文中的对象 |
|---|---|---|---|
| **自有 · 可直接复用** | 项目代码或项目脚本生成，来源在仓库可追 | 可以（按 P-24 §3.2 口径；`intro-amb` 仅缺试听记录） | 合成古琴 A-22、WebAudio 合成音效 A-21、`intro-amb.mp3` A-11 |
| **已入库 · 授权未确认** | 发行目录曾有文件记录，但来源/条款/凭证缺失 | **不能**；只能内部试玩回退 | `bgm-1..6`、`battle.mp3`、`ending.mp3`、`tiyuan-01.mp3`、`assets/music/battle.mp3`（A-01～A-10） |
| **新曲 · 来源待确认** | 本方案规划的新 BGM，尚未采购/生成/落凭证 | **不能**，凭证落盘 + P-24 裁决前一律 pending | 本文 10 段 `bgm-*-01` |
| **禁用** | 无凭证的剪映导出件、流媒体/视频抽轨、来源不明文件、付费平台未购授权 | 不能 | 不得进发行包；已入库未结清的按 C 档替换/删除 |

**一句话**：`新曲·来源待确认` 不等于「待确认后就一定可商用」；只有 P-24 §1.1 的 **A（已确认可商用）/ B（可商用但须署名或声明）** 且凭证落进 `asset-receipts/audio/` 才能进发行包。

---

## 1. BGM 10 段规格总表

> 统一规则：循环曲都以「整文件无缝循环」设计，循环点为 `00:00.000 ↔ 文件末尾`（首尾在母带里做交叉淡化，不在播放器里靠 `ended` 重头）；大限/结局曲是一次性播放，不循环。文件名统一 `bgm-<slug>-<nn>.mp3`，放在 `assets/voice/bgm/`（与现有曲库同目录，便于 `src/bgm.js` 复用同一总线）。

| # | 曲目 ID | 文件名 | 优先级 | 目标时长 | BPM / 调式 | 情绪 | 配器（建议） | 循环点 / 结构 | 授权状态 |
|---:|---|---|---|---|---|---|---|---|---|
| 1 | `bgm-title` | `bgm-title-01.mp3` | P1（可选） | 2:00（1:50–2:10） | 66 / D 宫五声 | 空灵、远、晨雾、克制 | 古琴泛音、箫、远钟、低频空气底噪；无鼓 | 整文件循环 `0:00↔2:00`；A-A'-B-A''，无强起拍 | **新曲 · 来源待确认** |
| 2 | `bgm-gate` | `bgm-gate-01.mp3` | P0 | 2:45（2:30–3:00） | 60–64 / D 宫五声 | 清苦微暖、初入山门的谨慎 | 古琴主奏、木鱼/远钟点缀、竹笛、极轻低弦 | 整文件循环 `0:00↔2:45`；A-A'-B-A'' | **新曲 · 来源待确认** |
| 3 | `bgm-inner` | `bgm-inner-01.mp3` | P0 | 2:45（2:30–3:00） | 72 / D 徵五声 | 书卷、稳、克制的进取 | 古筝/古琴、笛、轻木鱼、中低弦垫底 | 整文件循环 `0:00↔2:45`；A-B-A-C | **新曲 · 来源待确认** |
| 4 | `bgm-foot` | `bgm-foot-01.mp3` | P0 | 2:45（2:30–3:00） | 56–60 / D 羽五声 | 幽深、地下回声、压着 | 低音大鼓（极疏）、低弦、埙/箫、古琴泛音 | 整文件循环 `0:00↔2:45`；drone + 4 小节主题 | **新曲 · 来源待确认** |
| 5 | `bgm-well` | `bgm-well-01.mp3` | P0 | 2:45（2:30–3:00） | 58 / D 羽五声 | 旧事、余烬、暖中带不安 | 低音钟、古琴、箫、心跳式低鼓（极轻） | 整文件循环 `0:00↔2:45`；A-A'-B-A | **新曲 · 来源待确认** |
| 6 | `bgm-trial` | `bgm-trial-01.mp3` | P0 | 1:55（1:40–2:10） | 64 / D 羽五声 | 庄严、悬顶、雷云将至 | 大鼓、铜钟、低弦簇、无词人声垫（纯元音） | 整文件循环 `0:00↔1:55`；8 小节起势后进入循环主题 | **新曲 · 来源待确认** |
| 7 | `bgm-battle` | `bgm-battle-01.mp3` | P0 | 1:45（1:30–2:00） | 108–116 / D 羽五声 | 紧、利、干净，不吵不金属 | 战鼓、低弦固定音型、琵琶/古筝轮指、少量锣钹 | 整文件循环 `0:00↔1:45`；8 小节循环，每 4 轮加一次 2 小节过门 | **新曲 · 来源待确认** |
| 8 | `bgm-secret` | `bgm-secret-01.mp3` | P0 | 2:50（2:30–3:10） | 68 / D 宫—羽 | 雾、秘、幽，不恐怖 | 箫、古琴泛音、风铃、低频风噪（可叠程序化环境声） | 整文件循环 `0:00↔2:50`；A-B-A'-C，留白多 | **新曲 · 来源待确认** |
| 9 | `bgm-abyss` | `bgm-abyss-01.mp3` | P1（可选） | 3:00（2:40–3:20） | 54–58 / D 羽 | 深水、冷、守塔、静得发沉 | 低频 drone、水滴/远钟、古琴泛音、极疏低音鼓 | 整文件循环 `0:00↔3:00`；drone 铺底 + 疏主题 | **新曲 · 来源待确认** |
| 10 | `bgm-ending` | `bgm-ending-01.mp3` | P0 | 2:10（1:40–2:20） | 60 / D 宫五声 | 释然、怅然、收束，不做恐怖 | 古琴、箫、远钟、暖低弦 | **一次性，不循环** `0:00→2:10`；4 秒起音、4 秒收尾淡出 | **新曲 · 来源待确认** |

**预算与裁撤**：

- 10 段目标总时长 25 分 40 秒；按 112 kbps CBR 约 **21.6 MB**，单文件均 ≤ 3 MB，总曲库目标 ≤ 25 MB（沿用 [P-06 §9.1](./P-06-audio-voice.md#L227-L235) 的入库规格）。
- 若预算/工期只做 8 段：先做 P0 8 段（#2–8、#10），标题 #1 用 `intro-amb.mp3`（自有）或静默，心渊 #9 用合成古琴/`tiyuan-01` 临时回退（后者授权未确认，仅内测）。
- 新旧曲**不长期并存**：新曲验收后从发行包移除对应旧曲（见 §7 与 §8）；回退曲保留在分支或完整工作区，不进发行包，避免重复占包体。

### 1.1 命名与目录规范

- **曲目 ID**：`bgm-<slug>`（小写 ASCII，slug 见上表），用于代码映射、`ASSET_MANIFEST` 与本文；**文件名**：`bgm-<slug>-<nn>.mp3`（`nn` 为两位版本号，首版 `01`）。
- 目录：`public/assets/voice/bgm/`（代码侧 `./assets/voice/bgm/`，与 [src/bgm.js](../../src/bgm.js#L16-L19) 的 `DIR` 一致）。
- 不用中文文件名、不用空格、不用 `final/最终版` 之类词；改版递增 `-02`，旧版保留在回退目录，不覆盖。
- 不建议继续用 `bgm-1..6` 这种无语义编号扩编；旧名在迁移期可做别名（见 §6.3），新曲不再占用 `bgm-7..`。

---

## 2. 每段可直接搜索 / 生成 / 采购的 brief

### 2.1 采购检索词（曲库 / 自由职业 / 委托）

> 通用过滤：**纯音乐 / instrumental、无歌词 / no vocals、可无缝循环 / seamless loop、允许商业游戏发行**。以下关键词可直接粘到曲库搜索框；任何平台的整体许可都不等于单曲授权，选中后必须逐曲存档条款快照与订单（见 §3）。

| 曲目 ID | 中文检索词 | 英文检索词 | 采购备注（试听时重点听） |
|---|---|---|---|
| `bgm-title` | 古琴 箫 空灵 仙侠 纯音乐 晨雾 远钟 无缝循环 | guqin xiao ambient, xianxia title theme, temple bell, sparse, seamless loop | 开头 10 秒不能太满；不能有现代鼓点/电子 pad 抢戏 |
| `bgm-gate` | 古琴 山门 清苦 温暖 仙侠 日常 纯音乐 五声调式 | guqin chinese ambient, humble warm, mountain gate, woodblock, dizi | 旋律要能听出「清苦但有指望」，不要喜庆民乐 |
| `bgm-inner` | 古筝 古琴 书院 内门 修行 日常 纯音乐 克制 | guzheng guqin scholarly, chinese traditional ambient, restrained, 72 bpm | 不能太甜、太流行；保持书卷与秩序感 |
| `bgm-foot` | 洞窟 地下 低音 大鼓 埙 幽深 仙侠 氛围 纯音乐 | dark chinese ambient, subterranean drone, xun, sparse taiko, mysterious | 低频要有重量但不轰头；不要恐怖片尖啸 |
| `bgm-well` | 余烬 旧事 回忆 古琴 箫 低钟 哀而不伤 仙侠 | bittersweet chinese ambient, embers, distant bell, guqin xiao, elegiac | 要有「旧事将尽」的温度，避免过度悲情 |
| `bgm-trial` | 渡劫 雷劫 庄严 大鼓 铜钟 仪式 仙侠 纯音乐 | tribulation theme, solemn ritual drums, bronze bell, low strings, wordless choir | 起势明确但不盖过雷声/台词；人声只能无词 |
| `bgm-battle` | 武侠 斗法 战斗 战鼓 琵琶 轮指 紧张 纯音乐 无缝循环 | wuxia battle drums, pipa tremolo, low string ostinato, tense, cinematic | 节奏利落、层次清楚；拒绝金属吉他/电子舞曲 |
| `bgm-secret` | 后山 秘境 雾林 箫 风铃 古琴 泛音 神秘 纯音乐 | misty mountain secret realm, xiao, wind chimes, guqin harmonics, mysterious ambient | 神秘但不吓人；留白足够叠环境风声 |
| `bgm-abyss` | 心渊 深水 低频氛围 水滴 远钟 冷 纯音乐 | abyssal ambient, deep water drone, water drops, distant bell, cold, sparse | 长时间不疲劳；循环 3 分钟无明显旋律疲劳 |
| `bgm-ending` | 结局 大限 古琴 箫 远钟 释然 怅然 收束 纯音乐 | ending elegy, guqin xiao, distant bell, bittersweet closure, one-shot | 结尾要收得住；一次性曲，不做循环尾 |

### 2.2 可复制生成提示词（AI 音乐工具备选；不是首选）

> 用法：粘进支持「纯音乐 / instrumental / 时长 / BPM」的工具；生成前先确认该工具**当前账号档位允许商业游戏发行**并保存条款快照。若采用 AI 生成，P-02 §4-Q7 / P-04 §2 的「背景音乐为 AI/程序化生成或素材处理」保持成立，但仍须按 P-24 §6.2 增量登记并披露预生成 AI；**禁止在运行时调用任何 AI 模型**。

| 曲目 ID | 生成提示词（英文，可直接复制） |
|---|---|
| `bgm-title` | Chinese xianxia title theme, solo guqin harmonics, breathy xiao flute, distant temple bell, soft airy low drone, D pentatonic, 66 BPM, sparse and contemplative, no drums, no vocals, no lyrics, no sudden loudness, seamless 2 minute loop, clean tail-to-head crossfade |
| `bgm-gate` | Warm sparse guqin melody, gentle wooden fish and distant bell, bamboo dizi, subtle low strings pad, D gong pentatonic, 62 BPM, humble hopeful mountain dawn, restrained, no vocals, no modern drums, no sudden loudness, seamless 2 minute 45 second loop |
| `bgm-inner` | Refined guzheng and guqin, soft dizi, light low strings, steady scholarly pace, D zhi pentatonic, 72 BPM, disciplined quiet progress, no vocals, no drums kit, no sudden loudness, seamless 2 minute 45 second loop |
| `bgm-foot` | Deep subterranean Chinese ambient, sparse low taiko hits, low string drone, xun ocarina, guqin harmonics, D yu pentatonic, 58 BPM, mysterious weight and echo, no horror screams, no vocals, seamless 2 minute 45 second loop |
| `bgm-well` | Bittersweet Chinese ambient, low temple bell, guqin, xiao flute, soft heartbeat-like low drum, D yu pentatonic, 58 BPM, old memories and embers, elegiac but not despairing, no vocals, seamless 2 minute 45 second loop |
| `bgm-trial` | Solemn Chinese tribulation theme, large taiko, bronze bell, low string cluster, wordless choir pad without lyrics, D yu pentatonic, 64 BPM, storm gathering, ritual gravity, no lyrics, no sudden clipping, seamless 1 minute 55 second loop |
| `bgm-battle` | Cinematic wuxia duel music, war drums, low string ostinato, pipa tremolo, restrained cymbals, D yu pentatonic, 112 BPM, tense agile and clean, not metal not EDM, no vocals, no lyrics, seamless 1 minute 45 second loop |
| `bgm-secret` | Misty Chinese mountain secret realm, xiao flute, guqin harmonics, wind chimes, low wind drone, D gong-yu pentatonic, 68 BPM, mysterious and spacious, not horror, no vocals, seamless 2 minute 50 second loop |
| `bgm-abyss` | Cold abyssal Chinese ambient, deep sub drone, sparse water drops, distant bell, guqin harmonic, very sparse low drum, D yu pentatonic, 56 BPM, sunken stillness, no vocals, seamless 3 minute loop |
| `bgm-ending` | Chinese ending elegy, solo guqin, xiao flute, distant bell, warm low strings, D gong pentatonic, 60 BPM, release and bittersweet closure, no vocals, no lyrics, one-shot 2 minute 10 second cue with 4 second tail fade, not a loop |

**负向约束（所有工具通用）**：no vocals / no lyrics / no spoken word；no copyrighted melody / no recognizable existing theme；no modern pop drums / no EDM / no metal guitar（除 `bgm-battle` 允许战鼓与琵琶，也不要金属）；no horror screaming；no abrupt loudness jumps；避免在首尾硬切（循环曲由母带做交叉淡化）。

### 2.3 授权来源渠道（可点）

> 下列平台仅作**检索起点**；平台整体条款经常更新，且「能下载」不等于「可商用」。选中曲目后按 §3 逐曲落凭证，本文不对任何平台作整体商用背书。

| 渠道类型 | 可点入口 | 适用 | 使用前必须做 |
|---|---|---|---|
| CC0 / 公有领域曲库 | [Free Music Archive](https://freemusicarchive.org/) · [OpenGameArt](https://opengameart.org/) · [Musopen](https://musopen.org/) | 预算为零、可接受曲风匹配度一般 | 逐曲确认 CC0/PD 标记，保存页面快照与作者 |
| CC-BY 曲库 | [Incompetech（Kevin MacLeod）](https://incompetech.com/) · [Freesound](https://freesound.org/)（环境/素材） | 可接受署名；适合垫底/环境层 | 记录署名文本，写进制作名单与 `THIRD_PARTY_LICENSES.txt` |
| 免版税商用订阅 | [Pixabay Music](https://pixabay.com/music/) · [Epidemic Sound](https://www.epidemicsound.com/) · [Artlist](https://artlist.io/) · [AudioJungle](https://audiojungle.net/) | 需要稳定质量与商业游戏条款 | 确认「游戏内使用 / 发行 / 不要求额外署名或已含」条款；保存订单与导出日条款快照 |
| 独立素材市场 | [itch.io Game Assets](https://itch.io/game-assets/free/tag-music) | 独立作者买断/CC；可找到同风格成套 | 看清是否允许商业游戏、是否允许修改/循环剪辑 |
| 委托 / 买断原创 | 可委托作曲人/工作室（按曲目 brief 走合同） | 8–10 段统一听感、最干净的权利链 | 合同写明著作权/商用/改编/循环剪辑/署名；保留发票与交付源文件 |
| AI 音乐生成 | [Suno](https://suno.com/) · [Udio](https://www.udio.com/) | 快速出候选，**仅作备选** | 确认付费档商用条款、账号/日期/提示词/原始输出归档；按 P-02/P-04 披露为预生成 AI |
| **不要使用** | 剪映导出件、视频/直播抽轨、流媒体下载、来源不明网盘包 | — | P-24 判 C 档；不得进发行包，也不得对外称可商用 |

---

## 3. 授权来源与落盘流程

### 3.1 单曲授权验收（与 P-24 §6.1 对齐）

每段新曲进发行包前，必须在 `docs/packaging/asset-receipts/audio/` 落一份凭证，并在 `ASSET_MANIFEST` 建一行（`asset_id` 建议 `N-BGM-01`～`N-BGM-10`，对应 §1 的 10 段），至少回答四问：

| 四问 | 必填字段 / 凭证 |
|---|---|
| ① 哪来的 | 曲名、作者/平台、源 URL、采购/生成日期、账号与套餐档位（若 AI/订阅）、原始母版文件路径 |
| ② 能不能商用 | 许可类型（CC0 / CC-BY / 买断 / 订阅商用 / AI 付费档条款）、条款快照（URL + 抓取日期 + 全文/PDF）、`commercial: yes/no/pending` |
| ③ 要不要署名 | `attribution: yes/no` + 署名原文（CC-BY 必填；制作名单与 `THIRD_PARTY_LICENSES.txt` 同步） |
| ④ 有没有证据 | 订单/发票、生成记录、文件 `sha256`、时长、采样率/码率、`LUFS/TP` 测量、循环接缝试听记录、试听人/日期 |

**音频专项字段**（补在 P-24 的通用字段之外）：`duration_sec`、`sample_rate`、`bitrate_kbps`、`lufs_i`、`true_peak_dbtp`、`loop: yes/no`、`loop_seam_pass`、`ai_generated: yes/no`、`ai_tool`、`source_platform`。

### 3.2 三档裁决在本卡的用法

| P-24 裁决 | 本卡动作 |
|---|---|
| **A · 可商用（已确认）** | 可进发行包与商店素材；写入 `ASSET_MANIFEST`；保留订单/条款快照 |
| **B · 可商用但须署名/声明** | 可进发行包；署名文本写进制作名单 / `THIRD_PARTY_LICENSES.txt`；CC-BY 同时保留许可链接与作者 |
| **C · 不可商用 / 无凭证** | 替换为 L2 自有合成或 L3 静音；旧文件从发行包移除；不得留「临时先发」 |

### 3.3 与 AI 披露口径的关系

- 现状 [P-02 §4-Q7](./P-02-steam-page.md#L131-L134) / [P-04 §2](./P-04-assets-ai-legal.md#L72-L93) 写的是「背景音乐与部分环境音为 AI/程序化生成或素材处理」，并明确**游戏运行时不调用任何 AI 模型**、**旁白为 TTS、不含真人配音、不含对真人声音的克隆**。
- 本方案的新曲若走 **CC0/买断/委托原创（非 AI）**：P-02/P-04 的 BGM 那句需由 lead 同步改成准确表述（例如「部分背景音乐为授权曲库/委托原创，部分为程序化生成」），不能继续写成「全部 AI 生成」，也不能写成「全部已授权」。
- 若走 **AI 生成**：维持预生成 AI 披露，并补生成记录；若走 **委托真人演奏/录音** 而非 TTS：不动旁白口径（旁白仍以实际 TTS 情况为准），但制作名单应如实署名演奏者；**不得据此宣称「有真人配音」**（指旁白配音）。
- 无论走哪条路，**不得**在 `src/` 加运行期 AI 调用；P-24 §5 的同步要求不变。

### 3.4 每段来源状态表（当前基线）

| 曲目 ID | 当前来源状态 | 建议首选渠道 | 备用渠道 | 凭证落盘前可否进发行包 |
|---|---|---|---|---|
| `bgm-title` / `bgm-gate` / `bgm-inner` / `bgm-foot` / `bgm-well` / `bgm-trial` / `bgm-battle` / `bgm-secret` / `bgm-abyss` / `bgm-ending` | **新曲 · 来源待确认**（10/10 未采购、未生成、未落凭证） | 委托/买断原创（统一听感、权利链最干净） | CC0/CC-BY 曲库或付费商用订阅；AI 仅备选 | **否**（先落凭证 + P-24 A/B） |

---

## 4. 接入映射（场景 / 章节 / 页面）

### 4.1 章节与页面事实（HEAD 口径）

- **主线章节**：[src/data_chapters.js](../../src/data_chapters.js#L15-L56) 定义 **4 章**：`ch1 山门`（scene `gate`）、`ch2 内门`（scene `plaza`）、`ch3 山底`（scene `realm`）、`ch4 井口`（scene `tribulation`）。第四轮派单 G-11 / §0 所说的 **五幕「山门/内门/山底/井口/台上」**中，「台上」是渡劫/大限阶段的目标口径（尚未作为代码里的第 5 章落盘）；本方案把 `bgm-trial` / `bgm-ending` 映射到渡劫台与大限页。
- **主游戏场景**：[src/scenes.js](../../src/scenes.js#L55-L181) 的 `SCENES` 含 `gate`、`map`、`plaza`、`library`、`forest`、`alchemy`、`sword`、`realm`、`tribulation`、`fu`、`zhen`、`shop` 等。
- **后山秘境**：[src/shijing/data.js](../../src/shijing/data.js#L7-L152) 五景 `back`（后山）、`abyss`（心渊）、`grove`（雾林）、`burn`（烬灯）、`deep`（深处）；[src/shijing/audio.js](../../src/shijing/audio.js#L1-L2) 明确「全部 WebAudio 现场合成，不加载任何音频文件」。
- **后山 hub / 秘境四图**：`backhill.html`、`secret-realm.html?map=wuling|yaogu|jianzhong|leize`；[src/secret-realm/core.js](../../src/secret-realm/core.js#L2514-L2526) 的 `THEME_TRACKS` 复用 `bgm-1..4`（`THEME_GAIN=0.28`、`THEME_DUCK=0.06`）。
- **心渊**：[src/abyss/audio.js](../../src/abyss/audio.js#L95-L104) 双层曲 `assets/music/tiyuan-01.mp3` + `assets/music/battle.mp3`。README 标注 `abyss.html` / `secret-realm` 仓库保留、未上线（[README.md](../../README.md#L84-L96)）。
- **标题/全景**：[index.html](../../index.html#L165) 的 `opening-video` 为 `muted`；[src/main.js](../../src/main.js#L618) 无 `bgm` import；[src/pano.js](../../src/pano.js#L1842-L1875) 入场只播 `intro-amb.mp3` 环境声 + 字幕/系统语音，入场结束后 [src/pano.js](../../src/pano.js#L2019-L2026) 才 `bgm.start()`。

### 4.2 曲目 → 页面 / 章节映射总表

| 曲目 ID | 页面/入口 | 章节 / 场景 id | 触发点与代码钩子 | 现状（HEAD） | 期望行为（接入后） | 状态 |
|---|---|---|---|---|---|---|
| `bgm-title` | `index.html` 标题 / 菜单；`panorama.html` 入场结束后?（仅标题） | 无（标题） | 首次用户手势后起播；开场视频期间不播 | 标题页无 BGM；视频 `muted`（`index.html:165`）；`main.js` 未 import bgm | 标题菜单低音量循环；开场 CG 仍只留字幕 + `intro-amb`（若 lead 拍板要声音） | **待接（P1）**；需代码卡 |
| `bgm-gate` | `scenes.html`；`panorama.html` | `ch1 山门`；场景 `gate`、`map`、`plaza` | `scenes.js` 场景切换（`fogTo`）取 `life.chapterIndex(state)`；`pano.js` 按 `PANO=gate` | `scenes.js:9595` 随机 `bgm-1..6`；`pano.js:2021` 随机 | 第 1 章与山门/舆图/广场播 `bgm-gate-01` | **待接（P0）** |
| `bgm-inner` | `scenes.html` | `ch2 内门`；`library`、`forest`、`alchemy`、`sword`、`fu`、`zhen`、`shop`、`plaza` | 同上，按章节/场景映射 | 同上（随机日常曲） | 第 2 章与诸技艺场景播 `bgm-inner-01` | **待接（P0）** |
| `bgm-foot` | `scenes.html`；`backhill.html` / `secret-realm.html` | `ch3 山底`；`realm`；`backhill.html`；秘境四图若保留 | `scenes.js` 章节映射；`secret-realm/core.js:2514` 替换 `THEME_TRACKS` | `realm` 走随机日常曲；秘境四图用 `bgm-1..4`（授权未确认） | 第 3 章/秘境入口播 `bgm-foot-01`；秘境四图按地图映射（见 §4.3） | **待接（P0）** |
| `bgm-well` | `scenes.html`；`shijing.html`（`burn` 烬灯） | `ch4 井口`；`cave`/洞府等后期场景；`shijing` 的 `burn` | `scenes.js` 第 4 章日常；`shijing` 场景 `burn` | 第 4 章 `tribulation` 场景仍随机日常曲；`shijing` 无文件 BGM | 第 4 章未登台时播 `bgm-well-01`；烬灯并入此曲（或 `bgm-ending` 低配，待 lead 定） | **待接（P0）** |
| `bgm-trial` | `scenes.html`；`panorama.html` | `tribulation`（渡劫台）；三问 / 雷劫 | 进入渡劫台/登台面板触发；离开/大限切 ending | `tribulation` 走随机日常曲；大限直接 `playEnding()`（`scenes.js:6292` / `:6540`） | 登台/三问期间播 `bgm-trial-01`；大限时 0.9s 淡出交给 `bgm-ending-01` | **待接（P0）** |
| `bgm-battle` | 斗法/试炼入口（G-02 及其触发点）；`secret-realm` 战斗层；心渊战斗层 | 斗法 UI / 剑冢试剑 / 渡劫试炼 / 秘境战斗 | `src/bgm.js:544` 的 `setMode('battle')` 目前 **0 调用**；需在斗法开始/结束接线 | `battle.mp3` 存在（985,292 B）但**实际不播**（P-06 P0-2）；设置文案却写「斗法换战斗曲」（`scenes.js:7403`） | 斗法开始 `setMode('battle')` 交叉淡入 `bgm-battle-01`，结束 `setMode('peace')` 回场景曲 | **待接（P0，G-02/G-09）** |
| `bgm-secret` | `shijing.html` | 五景中的 `back`、`grove`、`deep` | `src/shijing.js` 场景切换钩子 + 现有「音」开关 | 仅 `src/shijing/audio.js` 程序化风声/磬；不加载文件 | 后山/雾林/深处探索播 `bgm-secret-01`，与程序化环境声叠加（环境声走 SFX 总线，BGM 走 music 总线） | **待接（P0）** |
| `bgm-abyss` | `shijing.html`（`abyss` 心渊）；`abyss.html` | 五景中的 `abyss`；心渊探索层 | `shijing.js` 场景切换；`src/abyss/audio.js` 替换 `tiyuan-01` | 心渊页用 `assets/music/tiyuan-01.mp3`（授权未确认，疑与 `bgm-6` 重复）；`shijing` 无文件 BGM | 探索层播 `bgm-abyss-01`，战斗层 `bgm-battle-01`（保留现有分层增益） | **待接（P1；abyss 未上线）** |
| `bgm-ending` | `scenes.html` 大限页；`panorama.html` 大限 | 结局 / 大限 | `bgm.playEnding()`（`scenes.js:6292`、`:6540`；`pano.js:2420`） | `ending.mp3`（435,788 B，授权未确认），一次性抢占 | 换成 `bgm-ending-01`，一次性播放；其余音乐 0.9s 淡出让位；播完保持静默 | **待接（P0）** |

### 4.3 补充映射（保留页 / 未上线页 / 未审页）

| 入口 | 现状 | 本方案映射 | 备注 |
|---|---|---|---|
| `secret-realm.html?map=wuling,yaogu,jianzhong,leize`（四个 map 参数） | 四图分别用 `bgm-1..4`，主题增益 0.28，Boss 压低到 0.06（`core.js:2514-2520`） | `wuling` / `yaogu` → `bgm-secret-01`；`jianzhong` → `bgm-foot-01`（或 `bgm-trial-01`）；`leize` → `bgm-trial-01`；战斗/Boss 仍走 `THEME_DUCK`，不叠 `bgm-battle` 以免双战斗曲 | README 标「仓库保留，未上线；`publish.sh` 不发布」→ P1，跟随 1.0 范围；若保留旧曲，须先结清 A-01～A-04 |
| `shijing.html` `abyss` 场景 | 程序化风声/磬，无文件 BGM | `bgm-abyss-01` | 与 `abyss.html` 共用曲目，避免两处听感割裂 |
| `shijing.html` `burn` 场景 | 程序化风声/磬，无文件 BGM | `bgm-well-01`（可降 3 dB） | 若 lead 认为烬灯需要独立曲目，从 10 段预算外新增，需重算包体 |
| `dungeon.html` 剑狱 | P-06 标「未审」，不进本轮音频范围 | 不接本方案曲目；维持现状 | 不对其音轨/授权作任何宣称；若进 Steam 包另审 |
| `petal2d.html` / `petal3d.html` 风回原 | 程序化音频；`?q=low` 默认静音；冻结保留 | 不接新 BGM | 与 G-12 范围收束一致 |
| `walk.html` | 无音频 | 不接 | 展示页保持静音 |
| 标题开场视频 `intro-a/b.mp4` | `muted`；音轨是否存在未确认（A-20） | 不叠 BGM；如需声音只用 A-11 `intro-amb` + 字幕/系统语音 | 未确认前不宣称「有配音」 |

### 4.4 接线说明（给后续代码卡的规格，本卡不改代码）

> P-28 只交文档；以下由 G-09（视听/反馈）或后续音频代码卡落地，不要求在卡内改 `src/`。

1. **`src/bgm.js`**：保留 `TRACKS` 随机池逻辑；新增 `SCENE_TRACKS`（`gate/inner/foot/well/trial/battle/secret/abyss/ending/title` → 文件名），新增 `setScene(id)`，循环曲 `el.loop = true`；`setMode('battle')` 改指向 `bgm-battle-01`；`playEnding()` 改指向 `bgm-ending-01`；文件缺失继续走现有合成古琴回退（[src/bgm.js](../../src/bgm.js#L498-L541)）。
2. **`src/scenes.js`**：场景切换时按章节/场景调用 `bgm.setScene`；章节来自 `life.chapterIndex(state)`（`data_chapters.js` 4 章）；进入渡劫台/三问时 `setScene('trial')`；大限两处 `bgm.playEnding()` 保留；`scenes.js:9595` 的随机 `start({pick})` 改为「按场景 + 设置覆盖」。
3. **`src/pano.js`**：按 `PANO` 参数映射 `gate`→`bgm-gate-01`、`tribulation`→`bgm-trial-01`，其余地点按章节或 `bgm-gate-01`；入场 `inIntro()` 期间继续只留 `intro-amb` 与旁白，不提前起 BGM（与现有 `kickBgm` 一致）。
4. **`src/shijing.js`**：在场景 `go(id)` 成功后调用 `bgm.setScene`（`back/grove/deep`→secret，`abyss`→abyss，`burn`→well）；保留 `src/shijing/audio.js` 的「音」开关与环境声；不要让 BGM 绕过设置里的音乐/音效开关。
5. **`src/secret-realm/core.js`**：只替换 `THEME_TRACKS` 的值，保留 `THEME_GAIN`/`THEME_DUCK` 与 `startTheme` 逻辑。
6. **`src/abyss/audio.js`**：替换 `_addTrack` 的两个源文件；保留探索/战斗/Boss 三阶段的增益计算。
7. **`src/scenes.js` 设置界面**：`PICK_NAMES` 当前写死 6 首（`scenes.js:7409`），与 10 段新曲不一致；代码卡需改成「按场景」/曲名列表或保留随机池仅指日常池，不能出现「能选到但文件不存在」；`scenes.js:7403` 的「斗法换战斗曲」在 `setMode` 接上前仍是文案与实现不符（P-06 P0-2），代码卡二选一（接线或改文案）。
8. **`scripts/make-bgm-library.py`**：现有脚本只映射 7 首且对全部文件做 0.6s 淡入/2.5s 淡出；**新循环曲不要套 2.5s 尾淡出**（会与播放器交叉淡化叠出空档，P-06 P2-1），新曲应走单独的母带步骤（见 §5.4）。旧曲处理历史保持不变。

---

## 5. 音量与循环规范

### 5.1 现有音量架构（代码事实）

| 项 | 实现 / 默认值 | 依据 |
|---|---|---|
| 设置键 | `lingxu.settings.v1`；`sound=true`、`bgm=true`、`volume=70`、`musicVolume=100`、`sfxVolume=100`；另 `bgmPick='random'`、`noNarration=false`、`voiceNarration=true` | [src/audio-bus.js](../../src/audio-bus.js#L10-L16)、[src/settings.js](../../src/settings.js#L16-L29) |
| 总线换算 | `master = sound ? volume/100 : 0`；`music = bgm ? master × musicVolume/100 : 0`；`sfx = master × sfxVolume/100 : 0` | [src/audio-bus.js](../../src/audio-bus.js#L41-L48) |
| 音乐通道 | `musicLevel() = audioLevels().music × 0.85`（默认 `0.70 × 1.0 × 0.85 = 0.595`） | [src/bgm.js](../../src/bgm.js#L22-L24) |
| 文件曲播放 | `<audio>` 接入 WebAudio 增益节点，element 满幅，淡入淡出走增益包络；无 AudioContext 时退回 `element.volume` | [src/bgm.js](../../src/bgm.js#L236-L327) |
| 淡入淡出 | 起播/换曲 0.9s 入、0.7s 出（交叉约 0.7–0.9s）；`stop()` 0.7s；`setLevel` 0.4s | [src/bgm.js](../../src/bgm.js#L299-L327)、[src/bgm.js](../../src/bgm.js#L498-L615) |
| 战斗曲 | `setMode('battle')`：日常 0.7s 淡出暂停，战斗 0.7s 淡入至 `min(1, level × 1.10)`；回 peace 0.7s | [src/bgm.js](../../src/bgm.js#L543-L570) |
| 结束语 | `playEnding()`：peace/battle 0.9s 淡出；ending 0.9s 淡入至 `min(1, level + 0.15)`；`ending=true` 阻止换曲；不循环 | [src/bgm.js](../../src/bgm.js#L572-L584) |
| 跨页续播 | 只记日常曲 `track/pos/pick` 到 `sessionStorage['lingxu.bgm.v1']`；每 2s 落一次，`pagehide` 落一次；回来同曲 `seekTo` 续播（距片尾 <1.5s 则从头） | [src/bgm.js](../../src/bgm.js#L52)、[src/bgm.js](../../src/bgm.js#L361-L409)、[src/bgm.js](../../src/bgm.js#L659-L663) |
| 切后台/看门狗 | 切后台暂停当前曲、回前台续播；4s 看门狗补播/换曲 | [src/bgm.js](../../src/bgm.js#L485-L496)、[src/bgm.js](../../src/bgm.js#L638-L657) |
| 秘境主题 | `THEME_GAIN=0.28`、`THEME_DUCK=0.06`，乘 `musicVolume`；Boss 压低主题 | [src/secret-realm/core.js](../../src/secret-realm/core.js#L2514-L2520)、`:2818-2826` |
| 入场环境音 | `intro-amb`：`volume = 0.55 × volMul()`，`loop=true`，仅入场期间 | [src/pano.js](../../src/pano.js#L1842-L1875) |
| 自动播放 | 所有入口都等首次 `pointerdown`/`keydown` 手势后才起 BGM；入场期间不起 BGM（`inIntro()` 检查） | [src/scenes.js](../../src/scenes.js#L9590-L9609)、[src/pano.js](../../src/pano.js#L2019-L2026) |
| 失败回退 | 文件缺失/被浏览器拦截 → 合成古琴（D 调、52 BPM、48 拍循环）；不报错不静音 | [src/bgm.js](../../src/bgm.js#L54-L232) |

### 5.2 新曲混音目标（相对 music 总线）

> 以下为**相对倍率**，最终都乘 `musicLevel()`（已含 0.85 标准留白）；除非改代码，否则不新增独立 BGM 音量档。

| 曲目/场景 | 相对增益 | 淡入/淡出 | 循环 | 备注 |
|---|---:|---|---|---|
| 探索/日常 BGM（gate/inner/foot/well/secret） | 1.00× `musicLevel()`（默认增益约 0.595） | 0.9s 入 / 0.7s 出 | `loop=true` 整文件无缝 | 秘境四图沿用现有 `0.28 × musicVolume` 主题增益与 0.06 duck |
| `bgm-title` | 0.70× `musicLevel()`（比日常低约 3 dB） | 0.9s 入 / 0.7s 出 | 整文件无缝 | 若标题加 BGM，须低于旁白/环境声，不盖字幕 |
| `bgm-battle` | `min(1, musicLevel × 1.10)`（沿用现有 `setMode`） | 0.7s 交叉 | 整文件无缝 | 斗法结束回 peace 用 0.7s 交叉；不叠环境 BGM |
| `bgm-trial` | 1.00× `musicLevel()` | 0.9s 入 / 0.7s 出 | 整文件无缝 | 三问/雷劫期间保持；大限时 0.9s 淡出给 ending |
| `bgm-ending` | `min(1, musicLevel + 0.15)`（沿用 `playEnding`） | 0.9s 入；0.9s 同时淡出其他曲 | **不循环**，播完静默 | 抢占一切；`ending=true` 期间禁止切歌；`stop()` 可中断 |
| 入场 `intro-amb` | `0.55 × volMul()`（沿用 `pano.js`） | 随入场起停 | `loop=true` 64s | 只在入场/标题默认环境层；不与日常 BGM 同时放 |
| 合成音效 | 走 `sfx` 总线（默认 `master × 1.0`，`master=0.8` trim + 限制器） | 110ms 节流、同类并发上限 3 | — | 不因 BGM 新增压缩/侧链；沿用现有总线 |

### 5.3 播放生命周期与一致性规则

1. **手势门禁**：标题、全景、主游戏、后山均不得在首次用户交互前自动播放 BGM；沿用现有 `pointerdown`/`keydown` 补播逻辑。
2. **设置即时生效**：`musicVolume` 拉 0 或关 `bgm`/`sound` 立即静音（400ms 内淡到 0），拉回立即恢复当前曲；`bgmPick` 改变只在 peace 模式生效；切后台只暂停当前曲，不新建第二条音轨。
3. **页面跳转**：日常 BGM 继续跨页续播（现走 `sessionStorage`）；**battle/ending/trial 不跨页续播**，回场景页按场景曲重起；`playEnding` 后不要因看门狗切回日常曲（现有 `ending` 标志）。
4. **单实例**：`debugState().playing` 始终 ≤1 条日常/战斗曲 + 1 条结束语（结束语会先暂停其他曲）；禁止 `new Audio` 另起一条绕过 `bgm.js` 总线的 BGM。
5. **缺失回退**：任一新曲文件缺失/解码失败/被拦 → 继续现有「回退合成古琴」逻辑，不静音、不报错、不禁用场景切换；若在 `ending` 阶段也可回退合成古琴或纯静默 + 音效。
6. **文案一致**：设置面板的「背景音乐 · 曲目名 / 随机」「斗法换战斗曲」「旁白配音（用系统语音）」等说明应与实现一致；`PICK_NAMES` 6 首写死在 `scenes.js:7409`，扩到 10 段时需同步改文案与可选项（否则出现选不到的曲目名）。

### 5.4 循环与母带规范

| 项 | 规范 |
|---|---|
| 循环方式 | 依赖**整文件无缝循环**（`el.loop=true`）：把母带尾部的 1.0–2.0s 与头部做等功率交叉淡化，成品首尾相接无明显能量/相位跳变；不在首尾再叠 0.6s 淡入 + 2.5s 淡出（避免 P-06 P2-1 的「空一下」）。 |
| 循环点 | 见 §1 表：全部循环曲 `0:00.000 ↔ 文件末尾`。**不设非零 loopStart/loopEnd**（现有 `<audio>` 架构不跨浏览器支持 `loopStart/loopEnd`）；若后续需要精确采样点循环，只通过代码卡改用 WebAudio `AudioBufferSourceNode`，本卡不动代码。 |
| 一次性曲 | `bgm-ending-01` 不循环；母带首 0.2s 轻淡入、尾 3.0–4.0s 自然淡出，避免与下一条音效硬切。 |
| 响度 / 峰值 | 统一 `I = -20 LUFS ±1`、真峰值 `TP ≤ -3 dBTP`、`LRA ≤ 8`（沿用 `make-bgm-library.py` 的 loudnorm 标准）；多曲同场景可听出响度差时，以「同场景差 ≤1 LU」验收。 |
| 格式 / 体积 | 44.1 kHz、立体声、MP3 112 kbps CBR；单曲 ≤3 MB，10 段总计 ≤23 MB（含结束后留 2 MB 余量，总曲库目标 ≤25 MB）。 |
| 编码接缝说明 | MP3 编码器可能引入 20–50 ms 延迟/填充，导致循环接缝有轻微顿点；验收必须**实机 `loop=true` 连听 3 圈**。若接缝可闻，优先换无损/OGG/Opus 或改 WebAudio 循环（需代码卡），不得把带 2.5s 尾淡出的旧母带当循环曲交付。 |
| 母带文件命名 | 交付源：`<slug>-master.wav`（48k/44.1k 24-bit 或 16-bit，放回退目录不入发行包）；发行：`bgm-<slug>-01.mp3`；凭证：`asset-receipts/audio/<slug>.md`。 |

### 5.5 验收清单（lead / QA 10 分钟）

| # | 操作 | 期望 |
|---|---|---|
| 1 | 清缓存进标题，点一下 | 标题曲（若启用）起播且低于旁白/环境声；不自动播放；开场 CG 期间符合 lead 定的静默/环境声口径 |
| 2 | 进全景/山门，切场景 | `bgm-gate-01` 正常淡入；不出现两条 BGM 叠放（看 `bgm.debugState().voices`） |
| 3 | 主线推进到第 2 / 3 / 4 章 | 分别切到 `bgm-inner-01` / `bgm-foot-01` / `bgm-well-01`；切歌无爆音、无长空档 |
| 4 | 触发斗法（G-02 或试炼） | `setMode('battle')` 进 `bgm-battle-01`；结束回场景曲；不再出现「设置写斗法换曲但没换」 |
| 5 | 走到渡劫台 / 大限 | 台前进 `bgm-trial-01`；大限 0.9s 淡出并独占 `bgm-ending-01`；结束曲不循环、不被看门狗接回日常曲 |
| 6 | 后山五景逐一切换 | `back/grove/deep`→`bgm-secret-01`；`abyss`→`bgm-abyss-01`；`burn`→`bgm-well-01`；程序化风声/磬仍可开关 |
| 7 | 设置里拖音乐音量到 0 再拉回 / 关 `bgm` | 400 ms 内即时静音/恢复；不需要重进页面 |
| 8 | 切到别的标签页 30 秒再回来 | 当前曲恢复，不重叠、不从头重放（日常曲） |
| 9 | 任一场景曲缺文件/改名 | 回退合成古琴，界面不报错、剧情继续 |
| 10 | 循环曲连听 3 圈 | 接缝无明显顿点/爆音；结束时无 2.5s 尾淡出造成的空白 |

---

## 6. 现有曲目复用表与回退方案

> 本节把 A-21 v2 的 19 个音频文件 + 4 项非独立发声逐项对到新曲槽位。**「可复用」分两种**：`已入库但授权未确认` 只能作技术回退（内测），`自有·可直接复用` 才是发布级安全回退。任何情况下都不把 `bgm-1..6` / `battle` / `ending` / `tiyuan-01` 写成「可商用」或「已授权」。

### 6.1 现有音频全量台账 → 复用定位

| A-21 ID | 文件 | 体积旁证（`slim-manifest`） | 来源 / 状态 | 能否直接对外称可商用 | 本方案中的复用定位 | 限制 / 动作 |
|---|---|---:|---|---|---|---|
| A-01 | `assets/voice/bgm/bgm-1.mp3` | 1,453,004 B | 本机 `Music/11月9日(1).mp3` → 剪映导出；**已入库·授权未确认** | 否 | 临时回退 `bgm-gate` / `bgm-secret`；秘境 `wuling` 现用 | 仅内测回退；上架前补凭证或替换；不得进商店素材 |
| A-02 | `bgm-2.mp3` | 2,212,172 B | `11月9日(2).mp3` → 剪映导出；**未确认** | 否 | 临时回退 `bgm-inner`；秘境 `yaogu` 现用 | 同上 |
| A-03 | `bgm-3.mp3` | 1,738,988 B | `11月9日(3).mp3` → 剪映导出；**未确认** | 否 | 临时回退 `bgm-foot`；秘境 `jianzhong` 现用 | 同上 |
| A-04 | `bgm-4.mp3` | 1,474,604 B | `11月9日(5).mp3` → 剪映导出；**未确认** | 否 | 临时回退 `bgm-well` / `bgm-trial`；秘境 `leize` 现用 | 同上 |
| A-05 | `bgm-5.mp3` | 743,948 B | `11月9日(6).mp3` → 剪映导出；**未确认** | 否 | 仅保留随机池旧曲；**不指定为任何新槽位首选回退** | 无场景绑定（P-06 P2-2）；结清后决定去留 |
| A-06 | `bgm-6.mp3` | **2,620,021 B**（与 `tiyuan-01` 同值） | `JOBS` 无第 6 首映射；来源完全未知；**未确认**；**疑与 A-09 同一文件** | 否 | **不编入任何新曲槽位/首选回退**；仅保留旧随机池待查 | 完整工作区比对 `bgm-6` 与 `tiyuan-01` 的 sha256/时长；若同一 → 去重（需代码卡从 `TRACKS` 移除） |
| A-07 | `assets/voice/bgm/battle.mp3` | 985,292 B | 本机 `战斗.mp3` → 剪映导出；**未确认**；`setMode` 0 调用、实际不播（P-06 P0-2） | 否 | 临时回退 `bgm-battle`（仅内测；当前实际上也不播） | 上架前补凭证或替换；接线由 G-02/G-09 做；不能把「有文件」当「已授权」 |
| A-08 | `ending.mp3` | 435,788 B | 本机 `结束语.mp3` → 剪映导出；**未确认**；大限必播 | 否 | 临时回退 `bgm-ending` | 风险直接（每世大限都会响）；结清前优先替换 |
| A-09 | `assets/music/tiyuan-01.mp3` | **2,620,021 B** | 仓库无生成脚本/来源文档；**未确认**；与 `bgm-6` 同字节疑同文件 | 否 | 临时回退 `bgm-abyss`（心渊页现用） | 补来源；补不到换 `bgm-abyss-01` 或自有合成；与 A-06 一并去重核对 |
| A-10 | `assets/music/battle.mp3` | `slim-manifest` 无条目（可能未随包） | 来源未注明；**未确认**；心渊战斗层 | 否 | 不纳入新方案；保留在未上线心渊页 | 确认是否随包；若随包按 A-09 同处理 |
| A-11 | `assets/voice/intro-amb.mp3` | 768,670 B | 项目内 numpy 合成（`scripts/make-ambient.py`，64s 循环）；**自有 · 可直接复用**（P-24 记部分确认，仅缺试听记录） | 是（自有；补试听记录） | **发布级安全回退/环境层**：标题/入场/山门环境，可作 `bgm-title` / `bgm-secret` 的安全替代 | 保留生成脚本与参数作凭证；入包后实际试听一次 |
| A-12 / A-13 | `intro-a-full.mp3` / `intro-b-full.mp3` | `slim-manifest` 无条目 | 代码期望（`pano.js:1879/1891`），仓库无生成脚本；**未确认** | 否 | **非 BGM / 不进曲库**；不作任何回退 | 结案前不得对外称「有配音」；见 P-24 A-12/A-13 |
| A-14～A-19 | `intro-a-1..3.mp3` / `intro-b-1..3.mp3` | `slim-manifest` 无条目；全仓库 0 代码引用 | edge-tts `zh-CN-YunjianNeural`（`make-narration.py`）；**未确认**；未随包 | 否 | **非 BGM / 不进曲库**；不作回退 | 仅作生成脚本遗留；不要把分句当已随包素材 |
| A-20 | `intro-a.mp4` / `intro-b.mp4` 内嵌音轨（若有） | 视频实体不在快照 | 豆包 AI 视频；`clean-video.py` 用 `-an`；实际是否有音轨未确认 | 否 | **非 BGM**；不叠曲 | 先 ffprobe 确认；若带音轨按 P-24 A-20 处理，不与旁白叠音 |
| A-21 | 合成音效 37 条（主 28 + 斗法 9） | 代码现场合成，无文件 | 项目代码 WebAudio 合成（`src/audio.js`）；**自有 · 可直接复用** | 是 | **发布级安全回退/SFX**：所有场景保留；可配合古琴做无 BGM 演出 | 无需授权动作；可对外说「音效为程序合成」 |
| A-22 | 合成古琴回退 | 代码现场合成 | 项目代码合成（`src/bgm.js`，D 调 BPM 52、48 拍循环）；**自有 · 可直接复用** | 是 | **通用发布级回退**：任意场景缺曲/版权未清时可回退 | 导出/调试时保留；`debugState` 可测 |
| A-23 | 浏览器 `speechSynthesis` | 运行时系统 | 玩家 OS，不随包；**不适用** | 不适用 | 非 BGM；仍只作旁白回退 | 不得据此宣称有配音 |

**结论**：现有曲目里真正「可直接复用（可商用）」的只有 **A-11 / A-21 / A-22** 三项自有合成资产；A-01～A-10 全部是「已入库但授权未确认」，其中 A-06 `bgm-6` 与 A-09 `tiyuan-01` 疑同一文件；A-12～A-20 是旁白/视频音轨，不属 BGM 复用范围。

### 6.2 新曲 → 现有曲目回退映射

| 新曲 ID | L1 临时回退（已入库、授权未确认；仅内测/试玩） | L2 发布级安全回退（自有资产，可商用） | L3 无曲兜底 |
|---|---|---|---|
| `bgm-title` | 无（标题当前无 BGM）；必要时用 `intro-amb` | `intro-amb.mp3`（A-11）+ 合成古琴（A-22，低音量） | 静默 + 开场视频字幕（现状） |
| `bgm-gate` | `bgm-1.mp3`（A-01，未确认） | 合成古琴（A-22）+ `intro-amb`（A-11，低音量环境层） | 合成古琴或纯环境声 |
| `bgm-inner` | `bgm-2.mp3`（A-02，未确认） | 合成古琴（A-22） | 合成古琴 / 静默 |
| `bgm-foot` | `bgm-3.mp3`（A-03，未确认） | 合成古琴（A-22） | 合成古琴 / 后山程序化风声（A-21 环境底噪） |
| `bgm-well` | `bgm-4.mp3`（A-04，未确认） | 合成古琴（A-22） | 合成古琴 + `bell` SFX |
| `bgm-trial` | `bgm-4.mp3`（A-04，未确认） | 合成古琴（A-22）+ `thunder`/`bell` SFX | 合成古琴 / 环境风声 |
| `bgm-battle` | `battle.mp3`（A-07，未确认；当前 `setMode` 未接，实际不播） | 合成古琴（A-22）+ 斗法 `combatSfx`（A-21） | 仅斗法合成音效，无 BGM |
| `bgm-secret` | `bgm-1.mp3`（A-01，未确认） | 合成古琴（A-22）+ `intro-amb`（A-11）+ 后山程序化风声 | 程序化风声/磬（`src/shijing/audio.js`） |
| `bgm-abyss` | `tiyuan-01.mp3`（A-09，未确认；疑与 `bgm-6` 重复） | 合成古琴（A-22，低音量）或仅程序化水滴/风声 | 静默 + 合成环境声 |
| `bgm-ending` | `ending.mp3`（A-08，未确认） | 合成古琴（A-22）+ `bell`/`down` SFX（A-21）；或静默 + 钟声 | 静默 + `bell` SFX |

### 6.3 回退层级与发布门禁

- **L0 新清权曲**：P-24 裁决 A/B + `asset-receipts/audio/` 凭证齐全 → 进发行包。
- **L1 旧曲临时回退**：仅限内部试玩/开发；**不得**同时出现在 Steam 商店素材、预告片、press kit 或对外宣称中；因 A-01～A-10 全部授权未确认，**不得作为发布兜底**。
- **L2 发布级安全回退**：A-11/A-21/A-22 自有资产；即使 10 段新曲全部没到位，也能按 L2 出一版无版权风险的发行包（听感单一但合规）。
- **L3 无曲兜底**：关闭 BGM，保留程序化环境声/合成音效；`src/bgm.js` 现有「文件缺失自动回退合成古琴」保证不报错。
- **发布前检查**：若 `bgm-1..6`、`battle`、`ending`、`tiyuan-01` 仍未获 P-24 A/B 裁决，**从发行包移除**，不保留「先发再说」；`bgm-6`/`tiyuan-01` 先做 sha256 去重；把最终选用路径记录进 `ASSET_MANIFEST` 与本表。

### 6.4 下架/替换操作顺序（给 lead 的落地顺序）

1. 完整工作区比对 `bgm-6.mp3` 与 `assets/music/tiyuan-01.mp3` 的 sha256/时长；若同一，先从 `TRACKS` 与心渊引用去重（代码卡）。
2. 按 P0 优先（gate → inner → foot → well → trial → battle → secret → ending）逐段采购/生成新曲并落凭证；P1（title、abyss）随后。
3. 每段新曲验收后，把对应旧曲从 `assets/voice/bgm/` 与发行清单移除；回退旧曲只留在完整工作区回退目录。
4. 若某段来不及清权：接 L2 合成古琴/环境音，不接 L1 旧曲进发行包。
5. 全部 BGM 定稿后，同步更新 [README.md](../../README.md#L160-L169) 的授权说明与 P-02/P-04 的 BGM 披露句。

---

## 7. 待 lead 定

1. **10 段还是 8 段**：标题曲（`bgm-title`）与心渊曲（`bgm-abyss`）是否本轮就做；若砍到 8 段，标题保持现状静默、心渊用 L2 合成回退，是否接受。
2. **采购方式**：委托/买断原创 vs 免版税订阅 vs AI 生成；预算与署名口径（影响 P-02 §4-Q7 / P-04 §2 的 BGM 披露句是否改写）。
3. **现有 8 首 + 心渊 2 首的处置**：补剪映/来源凭证还是直接全套替换；替换预算与排期；是否允许先发 L2 合成古琴版本。
4. **`bgm-6` 与 `tiyuan-01` 去重**：请完整工作区给两文件 sha256/时长；若同一，是从 `TRACKS` 移除 `bgm-6` 还是反向合并。
5. **标题页要不要 BGM/声音**：现状开场视频 `muted`、标题无 BGM；P-06 §11 也把「标题页是否需要声音」列为待定。若启用 `bgm-title`，是否同时给开场接 `intro-amb`。
6. **心渊/后山 hub/秘境四图是否进 1.0 包**：README 标「仓库保留，未上线」；若不进包，`bgm-abyss` 可只保留在仓库、不进发行曲库。
7. **「台上」第五幕口径**：G-11 的五幕与代码 4 章（山门/内门/山底/井口）的对应关系；`bgm-trial` 归属「第四幕末」还是「第五幕」需与 G-11 文案统一。
8. **斗法曲接线归属**：`setMode('battle')` 是随 G-02（斗法）还是 G-09（视听）接；若本轮不接，设置文案需先改掉「斗法换战斗曲」（P-06 P0-2）。
9. **CC-BY 署名位置**：制作名单 / 设置页「制作名单」/ `THIRD_PARTY_LICENSES.txt` 三处如何呈现；是否需要单独的 Credits 面板。
10. **结尾曲循环策略**：`bgm-ending` 指定一次性播完静默；若因大限页停留时间长希望循环，需拍板是否改成 8 秒后低音量循环（会改变现有 `playEnding` 语义）。
11. **旧曲文件从发行包移除的时点**：新曲全到齐即移除，还是逐段替换逐段移除；`slim-manifest` / 打包脚本由谁复跑。

---

## 8. 证据索引（仓库内可点）

### 8.1 音频架构与播放

- [src/bgm.js](../../src/bgm.js#L16-L19) — `DIR`、`TRACKS`（6 首）、`BATTLE`、`ENDING`；`:22-24` 的 `musicLevel()` 0.85 留白；`:52` `lingxu.bgm.v1`；`:54-232` 合成古琴回退；`:236-327` WebAudio 总线与淡入淡出；`:361-409` 跨页续播；`:485-496` 看门狗；`:498-541` `start`；`:543-570` `setMode`；`:572-584` `playEnding`；`:605-615` `setLevel`；`:638-657` 切后台。
- [src/audio-bus.js](../../src/audio-bus.js#L10-L16) — 音频默认值；`:41-48` master/music/sfx 换算；`:79-110` `createAudioBus`。
- [src/settings.js](../../src/settings.js#L16-L29) — `DEFAULT_SETTINGS`（`voiceNarration`、`bgmPick` 等）。
- [src/audio.js](../../src/audio.js#L1-L12) — 合成音色约定；`:224` `SOUND` 28 条；`:405` `ambienceInit`；`:531` `sfx`；`:568` `combatSfx` 9 条；`:619-633` 手势解锁。
- [src/scenes.js](../../src/scenes.js#L9590-L9609) — 主游戏首次手势 `kickBgm()` 与 `bgm.start`；`:7864-7884` 设置切换/音量/换曲；`:7395-7422` 设置面板文案（`PICK_NAMES` 6 首、斗法/旁白说明）；`:6292`、`:6540` 大限 `bgm.playEnding()`。
- [src/pano.js](../../src/pano.js#L1842-L1875) — `intro-amb` 环境声与入场仅环境音；`:2019-2026` 入场后 `bgm.start`；`:2420` `playEnding`；`:2636-2661` 设置同步/换曲。
- [src/secret-realm/core.js](../../src/secret-realm/core.js#L2514-L2526) — 四图 `THEME_TRACKS`、增益 0.28/压低 0.06；`:2818-2826` `startTheme`。
- [src/abyss/audio.js](../../src/abyss/audio.js#L95-L104) — 心渊双层曲源（`tiyuan-01`、`assets/music/battle`）；`:126-160` 分层增益。
- [src/shijing/audio.js](../../src/shijing/audio.js#L1-L2) — 后山程序化环境音，不加载音频文件；[src/shijing/data.js](../../src/shijing/data.js#L7-L152) — 五景 `back/abyss/grove/burn/deep`。
- [src/main.js](../../src/main.js#L618) — 开场 `playOpening`；[index.html](../../index.html#L165) — `opening-video muted`。

### 8.2 章节 / 场景

- [src/data_chapters.js](../../src/data_chapters.js#L15-L56) — 四章 `ch1 山门` / `ch2 内门` / `ch3 山底` / `ch4 井口`。
- [src/scenes.js](../../src/scenes.js#L55-L181) — 主游戏 `SCENES`（gate/map/plaza/library/forest/alchemy/sword/realm/tribulation/fu/zhen/shop）。
- [README.md](../../README.md#L84-L96) — 仓库不含素材；本地入口与保留页说明。

### 8.3 授权台账与旧文档

- [A-21-rights-ledger.md](./A-21-rights-ledger.md) — A-01～A-23 音频编号、19 项未确认、R1 风险、`bgm-6` / `tiyuan-01` 同字节旁证。
- P-24 授权台账 `docs/packaging/P-24-rights-ledger.md`（本轮已交、待 lead 合入）— §2.1 音频 19 项可裁决、§3.2 已确认/部分确认、§6 凭证与 `ASSET_MANIFEST`。
- [P-06-audio-voice.md](./P-06-audio-voice.md) — 音频架构盘点、授权台账、P0/P1/P2 缺口与入库规范。
- [P-02-steam-page.md](./P-02-steam-page.md#L131-L134) — Q7 AI 披露原文；[P-04-assets-ai-legal.md](./P-04-assets-ai-legal.md#L72-L93) — AI 披露建议口径。
- [scripts/make-bgm-library.py](../../scripts/make-bgm-library.py#L18-L26) — `JOBS` 7 项（无 `bgm-6`）；`:46-49` loudnorm / 淡入淡出 / 112k 转码。
- [scripts/make-ambient.py](../../scripts/make-ambient.py#L1-L11) — `intro-amb` numpy 合成（64s 循环）。
- [scripts/make-narration.py](../../scripts/make-narration.py#L11-L22) — edge-tts 旁白（非 BGM）。
- [scripts/slim-manifest.json](../../scripts/slim-manifest.json) — 音频字节旁证：`bgm-6` 与 `tiyuan-01` 同 2,620,021 B；旁白无条目；`assets/music/battle.mp3` 无条目。
- [scripts/clean-video.py](../../scripts/clean-video.py#L36) — `-an` 去音轨。

### 8.4 外部可点依据

- [Free Music Archive](https://freemusicarchive.org/) · [OpenGameArt](https://opengameart.org/) · [Freesound](https://freesound.org/) · [Musopen](https://musopen.org/) — CC0/CC-BY 检索起点（逐曲核许可，不作整体背书）。
- [Incompetech（Kevin MacLeod）](https://incompetech.com/) — CC-BY 4.0 检索起点（需署名）。
- [Pixabay Music](https://pixabay.com/music/) · [Epidemic Sound](https://www.epidemicsound.com/) · [Artlist](https://artlist.io/) · [AudioJungle](https://audiojungle.net/) — 商用订阅/单曲授权检索起点（以购买时条款为准）。
- [itch.io Game Assets](https://itch.io/game-assets/free/tag-music) — 独立作者素材市场。
- [Suno](https://suno.com/) · [Udio](https://www.udio.com/) — AI 音乐生成备选（需账号/付费档/条款快照，并按预生成 AI 披露）。
- [Steamworks 内容调查（简体中文）](https://partner.steamgames.com/gettingstarted/contentsurvey?l=schinese) — 预生成 AI 披露要求。

---

## 9. 自检与维护

- **曲目数**：§1 总表 10 行（P0 8 + P1 2），卡面要求 8–10 段，达标；每行均有文件名、时长、BPM/调、情绪、配器、循环点、授权状态。
- **授权状态**：10/10 标「新曲 · 来源待确认」；现有 10 首 BGM/心渊曲标「已入库 · 授权未确认」；仅 A-11/A-21/A-22 标「自有 · 可直接复用」；没有任何未确认项写成可商用。
- **`bgm-6` 风险**：§0、§6.1、§6.4、§7 四处写明疑与 `tiyuan-01` 同文件（2,620,021 B），未编入正式槽位/首选回退。
- **相对链接**：全文相对链接逐条检查存在（0 缺失）；复跑方法见 [REPORT_P-28.md](../handoff/REPORT_P-28.md)。
- **更新纪律**：任一新曲获得 P-24 A/B 裁决后，必须同步更新本表 §3.4 / §6.1、`ASSET_MANIFEST` 与 `asset-receipts/audio/`；若涉及 AI 披露变化，同步 P-02 / P-04；不得只改状态不落凭证。

---

*P-28 完 · 2026-12-16 · 基于 `origin/main` @ `e2a579f`；只写文档，未改源码/素材，未部署，未 push。*
