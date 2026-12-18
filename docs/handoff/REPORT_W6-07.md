# REPORT_W6-07 · 音频 / 视听收口（0.4.0）

- 日期：2026-12-18（Asia/Shanghai）
- 卡面：`docs/handoff/DISPATCH_W6_1_0RC.md` §4.2 W6-07
- 分支：`deliver/W6-07`
- 基线：`origin/main @ df151f0`（代码 `d73fd8c`；文档 `df151f0`）
- 发布树：`Hangee-AI/xiuxian-little-game- @ efbdd46`（线上 `https://xiuxian1-a10.pages.dev`）
- 口径：只写能核对的事实；不删发布树音频（处置归 lead）；不改 `main`；热文件 `src/life.js` / `src/scenes.js` 只读未改；token 只走临时 `GIT_ASKPASS`，未落盘/未进报告。

---

## 0. 结论摘要

| 项 | 结果 | 证据 |
|---|---|---|
| 音频总表 | 13 个发布树/线上音频逐文件核对（8 BGM + `tiyuan-01` + `intro-a/b-full` + `intro-amb` + `chest_open`）；仓库包内仅 `chest_open.mp3` | §1；`artifacts/W6-07/data/online-audio-probe.txt` |
| 两套方案 | **A 移除（推荐）** / **B 保留（须逐首凭证）**，含命令、回退矩阵、复验步骤 | §2 |
| 混音口径 | 总/音乐/音效三总线 + UI/战斗/进化/Boss/BGM 分轨目标 + Boss 预警压低规则；列出 3 处现状差距 | §3 |
| 设置实测 | 标题/主体/全景/后山/心渊/秘境/云游/后山五景；音量、静音、减少动效、刷新/新标签/坏档、切后台、4 视口 + 移动端 | §4；`artifacts/W6-07/data/*.json`、`shots/*.png` |
| P1 修复 | 全景页音效音量写错键、云游与后山五景无视全局音量/静音、合成古琴切后台不暂停 → 已修并复测 | §4、§7 |
| 缺失清单 | 12 项缺口（已备/缺什么/优先级/谁来做/能否合成器补） | §5；`docs/packaging/L-03-sfx-list.md` |
| 全流程静音断点 | 标题/序章/事件卡/斗法/破境/渡劫/后山/云游/心渊/秘境/结局/UI 面板逐项检查 | §6 |
| 发布/门禁 | `npm run build:all` exit 0；`release-check` **33 PASS / 0 FAIL「全部通过」** | `artifacts/W6-07/data/release-check.log` |
| 未闭环 | 发布树遗留音频处置（lead）、旁白移除后回退口径、斗法战斗曲接线、混音差距落地、真机触屏听感复验 | §9 |

**玩家可见变化**：
1. 全景页、云游、后山五景的「音效音量/静音/总音量」现在与标题/主体共用一套设置并即时生效（之前全景页音效音量写错键、云游/后山五景完全不跟全局静音）。
2. 切后台再回来：主游戏 BGM（文件曲与合成古琴回退）都会暂停并在回前台续播，不再后台继续排音。
3. 静音/音量/坏档回退在标题与主体实测生效；刷新、新标签页保持设置；无痕/新 profile 默认 70/100/60 正常起声。

---

## 1. 音频总表（每个音频文件）

> 说明：`仓库包内` 指 `main` 基线 `public/assets/**`；`发布树/线上` 指 `efbdd46` / `https://xiuxian1-a10.pages.dev`。
> 8 首 BGM 合计 **11,663,817 B = 11.12 MiB**；发布树 13 个 mp3 合计 **15,249,207 B = 14.54 MiB**。

| 文件 | 体积 (B) / 时长 | 用途 / 触发点 | 来源 | 授权状态 | 仓库包内 | 发布树/线上 | 移除后替代 |
|---|---:|---|---|---|---|---|---|
| `assets/voice/bgm/bgm-1.mp3` | 1,453,004 / 121.056 s | 主游戏日常/舆图随机曲库（`src/bgm.js` `TRACKS`，首手势 `bgm.start`；`scenes.js:11651`、`pano.js:2012`）；四图秘境 `wuling` 主题（`secret-realm/core.js:2512` `THEME_TRACKS`） | `scripts/make-bgm-library.py` JOBS → 本机剪映导出 `11月9日(1).mp3` | **BLOCKED（P0）** 无剪映会员/单曲商用凭证 | 否 | 是（200 audio/mpeg） | 主游戏：`src/bgm.js:startSynth()` 合成古琴（D 调五声 52 BPM，文件失败自动回退）；四图秘境：无文件回退 → **留白**（环境层保留） |
| `assets/voice/bgm/bgm-2.mp3` | 2,212,172 / 184.320 s | 同上；秘境 `yaogu` 主题 | 同上 `11月9日(2).mp3` | **BLOCKED（P0）** | 否 | 是 | 同上 |
| `assets/voice/bgm/bgm-3.mp3` | 1,738,988 / 144.888 s | 同上；秘境 `jianzhong` 主题 | 同上 `11月9日(3).mp3` | **BLOCKED（P0）** | 否 | 是 | 同上 |
| `assets/voice/bgm/bgm-4.mp3` | 1,474,604 / 122.856 s | 同上；秘境 `leize` 主题 | 同上 `11月9日(5).mp3` | **BLOCKED（P0）** | 否 | 是 | 同上 |
| `assets/voice/bgm/bgm-5.mp3` | 743,948 / 61.968 s | 同上（未绑定具体场景，仅随机池） | 同上 `11月9日(6).mp3` | **BLOCKED（P0）** | 否 | 是 | 同上 |
| `assets/voice/bgm/bgm-6.mp3` | 2,620,021 / 218.305 s | 同上（未绑定具体场景，仅随机池） | **来源未知**；`make-bgm-library.py` 无映射；与 `tiyuan-01.mp3` 同字节数、同音频内容（相关 0.9873，sha256 不同） | **BLOCKED（P0）** | 否 | 是 | 同上 |
| `assets/voice/bgm/battle.mp3` | 985,292 / 82.080 s | 设计为斗法战斗曲（`src/bgm.js:544 setMode('battle')`），但 **`setMode` 0 调用点** → 实际永不播放（死文件） | 同上 `战斗.mp3` | **BLOCKED（P0）** | 否 | 是 | 移除后无行为变化（本来不播）；**不建议在替换曲到位前接 `setMode`**（缺文件时会把日常曲淡出后静音） |
| `assets/voice/bgm/ending.mp3` | 435,788 / 36.288 s | 大限/结局：`src/bgm.js:573 playEnding()`；`scenes.js:7934/8200`、`pano.js:2411` | 同上 `结束语.mp3` | **BLOCKED（P0）** | 否 | 是 | `playEnding()` 淡出日常/战斗曲后无合成回退 → **留白**；结局页仍有 `ending_ascend/pass/fall` 合成动机（3–6 s，`scenes.js:7935/8201`） |
| `assets/music/tiyuan-01.mp3` | 2,620,021 / 218.305 s | 心渊探索层：`src/abyss/audio.js:103 _addTrack('music', ...)`（`startRun` → `audio.init`） | 来源未注明；与 `bgm-6` 同内容 | **BLOCKED（P0）** | 否 | 是（200 audio/mpeg） | 心渊无文件回退 → **留白**（程序化 drone/风声 `_ambient` 保留）；同页 `assets/music/battle.mp3` 也缺失 |
| `assets/music/battle.mp3` | —（线上 23,726 B text/html） | 心渊战斗层：`src/abyss/audio.js:104 _addTrack('music2', ...)` | 发布树**缺失**；线上 200 但返回 SPA HTML（非音频） | 不适用（无文件） | 否 | 否（伪 200） | 心渊战斗层静默（本来就放不出）；建议随 `tiyuan-01` 一并清理引用或补可商用曲 |
| `assets/voice/intro-a-full.mp3` | 69,371 / 8.616 s | 全景页序章 A 旁白：`src/pano.js:1937 playVoice('intro-a-full', '')` | 代码期望整段旁白；`scripts/make-narration.py` 只产出分句 `intro-a-1..3`（edge-tts `zh-CN-YunjianNeural`），无整段脚本记录 | **BLOCKED（P0/P1）** TTS 商用条款/账号/生成记录缺失 | 否 | 是（200 audio/mpeg） | 移除后 `playVoice(..., '')` 回退文本为空 → **只保留字幕**（`speechSynthesis` 收到空串，不会念出内容）；`intro-amb` 若保留仍有环境声 |
| `assets/voice/intro-b-full.mp3` | 96,251 / 11.976 s | 全景页序章 B 旁白：`src/pano.js:1949 playVoice('intro-b-full', '')` | 同上 | **BLOCKED（P0/P1）** | 否 | 是 | 同上 |
| `assets/voice/intro-amb.mp3` | 768,670 / 64.026 s | 全景页入场环境音（山风+远钟，循环）：`src/pano.js:1857 ambientStart()`（首手势后） | 项目脚本 `scripts/make-ambient.py`（numpy 合成，seed 11，64 s 循环） | **CLEAR**（项目自有代码生成，可商用无需署名） | 否（仓库基线无） | 是（200 audio/mpeg） | 建议**保留**；若移除 → 入场仅字幕/旁白（静音开场） |
| `assets/voice/sfx/chest_open.mp3` | 31,077 / 2.560 s | 宝匣开启：`src/audio.js:711 FILE_SFX.chest` ← `src/scenes.js:5212 sfx('chest', true)` | OpenGameArt open-chest-sfx（作者 Oiboo）；原 WAV sha256 `8dd9b56a…` | **CLEAR · CC0 1.0** | **是**（唯一仓库音频） | 是（200 audio/mpeg，逐字节一致） | 若移除 → `SOUND.chest` 合成木盖声自动回退（`src/audio.js:259-262`） |

**补充事实**：
- 仓库基线 `public/assets/voice/bgm/` **0 文件**；`src/bgm.js` 在 `bgm-1..6`/`battle`/`ending` 缺失时：日常曲 `start()` 失败 → `startSynth()` 合成古琴；`setMode('battle')` 无回退；`playEnding()` 无回退。
- 8 首 BGM 的发布树提交历史：2026-11-28 `a1028f8c4d` 即存在；`scripts/publish.sh` 对 `dist-share` 只补缺失、不删旧文件，所以仓库删了但发布树一直保留（W6-15 §1）。
- 8 首线上 BGM 与 L-02 记录的 4 首 Purple Planet 46 s 片段不是同一录音（最大相关 0.06）；但同样无授权凭证（W6-15）。

---

## 2. 两套可执行方案（处置决定归 lead；本卡未删发布树、未部署）

> 目标：不管 lead 选「移除」还是「保留」，都能按步骤执行并复验；**方案 A 是合规优先的推荐路径**。
> 注意：`publish.sh` 只补缺失不删旧文件，所以移除必须**同时**处理 `.publish-tree`（发布树仓库）与完整工作区的 `public/assets/voice/bgm/`，否则下次发布又会被带回。

### 2.1 方案 A · 移除（推荐）

**A1. 发布树删除（lead 在 `.publish-tree` 执行）**

```bash
cd <publish-tree>            # Hangee-AI/xiuxian-little-game- @ efbdd46
git rm --cached \
  assets/voice/bgm/bgm-1.mp3 assets/voice/bgm/bgm-2.mp3 assets/voice/bgm/bgm-3.mp3 \
  assets/voice/bgm/bgm-4.mp3 assets/voice/bgm/bgm-5.mp3 assets/voice/bgm/bgm-6.mp3 \
  assets/voice/bgm/battle.mp3 assets/voice/bgm/ending.mp3 \
  assets/music/tiyuan-01.mp3
# 如同时决定移除无条款 TTS 旁白：
# git rm --cached assets/voice/intro-a-full.mp3 assets/voice/intro-b-full.mp3
# 保留：assets/voice/intro-amb.mp3、assets/voice/sfx/chest_open.mp3
git commit -m "release: 移除无授权遗留 BGM/tiyuan-01（W6-15 P0）"
git push origin HEAD:main      # 按现有发布流程（lead 执行）
```

**A2. 完整工作区同步（避免 publish 再带入）**

```bash
cd <完整工作区>
rm -f public/assets/voice/bgm/bgm-1.mp3 public/assets/voice/bgm/bgm-2.mp3 \
      public/assets/voice/bgm/bgm-3.mp3 public/assets/voice/bgm/bgm-4.mp3 \
      public/assets/voice/bgm/bgm-5.mp3 public/assets/voice/bgm/bgm-6.mp3 \
      public/assets/voice/bgm/battle.mp3 public/assets/voice/bgm/ending.mp3
# 心渊：确认完整工作区 public/assets/music/ 下 tiyuan-01.mp3 是否还存在；有则一并移除/归档到非发布目录
# 旁白（若同批移除）：rm -f public/assets/voice/intro-a-full.mp3 public/assets/voice/intro-b-full.mp3
```

**A3. 代码回退矩阵（移除后无需改代码，除旁白/结局可选增强）**

| 场景 | 移除后的实际行为 | 是否需要改代码 |
|---|---|---|
| 主游戏/全景日常曲 | `bgm.start()` 文件 404 → `play NotSupportedError` → `startSynth()` 合成古琴；已实测（本地 dist 无 BGM） | 否（已有） |
| 斗法战斗曲 | 本来 `setMode` 0 调用 → 仍不播；斗法只有 SFX | 否（若要接战斗曲需等替换曲） |
| 大限/结局 | `playEnding()` 淡出后无文件 → 留白；`ending_*` 合成动机照常 | 否；可选：给 `playEnding()` 加合成回退（需 lead 拍板） |
| 心渊 | `tiyuan-01` 404 → 探索层留白；`_ambient` 环境层照常 | 否；可选：补合成战斗/探索层 |
| 四图秘境 | `startTheme` 文件 404 → 主题曲留白；环境层照常 | 否 |
| 全景序章旁白 | `intro-a/b-full` 404 → `speak('')` → **只有字幕**；`intro-amb` 仍在 | 否；若要系统语音，改 `pano.js:1937/1949` 传 `LINES_A/B` 文本（见 §9 待拍板） |
| 宝匣 | `chest_open.mp3` 保留（CC0） | 否 |
| 后山/云游/风回原/后山五景 | 纯程序化，不受影响 | 否 |

**A4. 重建与线上复验**

```bash
# 构建/门禁
ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci
npm run build:all && node scripts/release-check.mjs
# 发布后逐文件探测：8 BGM + tiyuan-01 不应再返回 audio/mpeg
for f in assets/voice/bgm/bgm-1.mp3 assets/voice/bgm/bgm-2.mp3 assets/voice/bgm/bgm-3.mp3 \
  assets/voice/bgm/bgm-4.mp3 assets/voice/bgm/bgm-5.mp3 assets/voice/bgm/bgm-6.mp3 \
  assets/voice/bgm/battle.mp3 assets/voice/bgm/ending.mp3 assets/music/tiyuan-01.mp3; do
  curl -sS -o /dev/null -w "$f %{http_code} %{content_type} %{size_download}\n" \
    "https://xiuxian1-a10.pages.dev/$f"
done
# 预期：不再有 200 audio/mpeg 且大小等于原文件；若 CF Pages SPA 回退返回 200 text/html 也视为已移除（不是音频）
# 保留项仍为 200 audio/mpeg：intro-amb.mp3、chest_open.mp3（以及若未移除的 intro-a/b-full）
```

**A5. 台账/文案同步**：更新 `L-02-rights-ledger.json`（8 BGM + `tiyuan-01` + 视决定 `intro-a/b-full` → `REMOVED`）、`docs/packaging/asset-receipts/audio/publish-tree-audio.json` 处置状态、`P-28`/`L-03` 保留回退口径；对外文案不得再写「已授权 BGM」。

**A6. 风险/回滚**：移除只影响音乐，不破页（已用本地 0 BGM dist 实测回退合成古琴）；若需回滚，恢复上述文件与台账即可，但**无授权文件不得随发行包回滚**。

### 2.2 方案 B · 保留（仅在有逐首凭证时）

**B1. 保留前必须补齐的凭证（缺一不可）**

| 文件 | 必须提供的凭证 |
|---|---|
| `bgm-1..5`、`battle`、`ending` | 每首：曲名/作者/平台/账号、导出日期、剪映会员或单曲订单截图/发票、商用条款快照（允许商业游戏发行/修改/循环）、权利人授权书（如平台不覆盖） |
| `bgm-6` | 与 `tiyuan-01` 同内容，必须补原始曲名/作者/来源链接与商用授权（不能只补一个） |
| `tiyuan-01` | 来源、作者、授权书/平台条款、与 `bgm-6` 的关系说明 |
| `intro-a-full` / `intro-b-full` | TTS 服务商/音色（`zh-CN-YunjianNeural` 或实际）、账号/付费档、商用条款快照、生成日期、整段生成脚本/参数 |
| `intro-amb` / `chest_open` | 已 CLEAR：保留现有生成脚本/CC0 记录即可 |

**B2. 保留时需要补的工程项**

1. **斗法战斗曲接线**：在斗法开始/结束调用 `bgm.setMode('battle')/setMode('peace')`（`src/scenes.js` 是热文件，需 lead 排期；或由 `duel.js` 统一调用）。若不接，`battle.mp3` 仍是死文件，设置文案「斗法换战斗曲」不实。
2. **心渊战斗层**：`assets/music/battle.mp3` 发布树缺失（线上是 SPA HTML）；要么补可商用文件，要么删 `src/abyss/audio.js:104` 引用/留白。
3. **旁白整段文件**：`intro-a/b-full` 与 `scripts/make-narration.py` 分句产物不一致；保留需补整段生成记录，或改代码按分句播放。
4. **台账**：逐条回填 L-02（来源/许可/署名/文件 sha256/时长/裁决），`verify-rights-ledger --strict` 不再把音频列为 P0。

**B3. 保留后的复验（与方案 A 同一套探针）**

```bash
# 线上文件均 200 audio/mpeg
curl -sS -o /dev/null -w "%{http_code} %{content_type} %{size_download}\n" \
  https://xiuxian1-a10.pages.dev/assets/voice/bgm/bgm-1.mp3
# 实测（本卡已对线上 0.4.0 跑过）：
#  - bgm-1 文件可播；默认增益 0.595（music 0.7×0.85）
#  - 设 volume=50/musicVolume=30 → 文件增益 0.1275；静音 → 0；取消静音 → 0.1275
#  - 切后台：<audio> paused=true，回前台 paused=false 且 currentTime 续播（4.3→5.8）
node docs/handoff/artifacts/W6-07/tools/audio-probe.mjs \
  --base https://xiuxian1-a10.pages.dev --only online,pano --out /tmp/w607-online.json
```

**B4. 保留方案的风险**：8 首 BGM 被 W6-15 判 P0（无凭证）；若任一文件无法提供商用授权，仍不能发行；`battle`/`ending` 即使保留也需 B2 接线/回退；发布树仍缺 `assets/music/battle.mp3`。**只有用户逐首补证后才建议走 B；否则走 A。**

---

## 3. 混音与音量口径

### 3.1 总线与默认档（现状代码）

| 层级 | 公式/默认 | 默认线性 | 说明 |
|---|---|---:|---|
| `lingxu.settings.v1` | `volume` 70 / `musicVolume` 100 / `sfxVolume` 100（历史字段）/ `sound` true / `bgm` true | — | `src/audio-bus.js` |
| `lingxu.audio.v1` | `volume` 60 / `muted` false | — | 音效独立偏好；`sfx` 实际用这个 |
| `master` | `sound ? volume/100 : 0`；`muted` → 0 | 0.70（−3.1 dB） | `audioLevels().master` |
| `music` | `master × musicVolume/100 × 0.85` | 0.595（−4.5 dB） | `bgm.js:musicLevel` |
| `sfx` | `master × audio.v1.volume/100` | 0.42（−7.5 dB） | `audioLevels().sfx` |
| 音效 trim | `audio.js` master = 0.8；`combatSfx` COMBAT_GAIN = 0.4；`petal3d`/`yujian` trim 0.5；`shijing` trim 0.8；`abyss` bus 直连 | — | 各页自有 trim |
| 静音 | `muted=true` → master/music/sfx 全 0 | 0 | 已实测 |
| 设置广播 | `lingxu:audio-settings` + `storage` | — | 同页/跨标签同步 |

### 3.2 分轨目标（线性，相对各页总线；本次作为口径写入，落地差距见 §3.4）

| 分轨 | 目标峰值/增益 | 说明 |
|---|---|---|
| UI 音效（click/open/close/page/card_in/card_pick/archive） | **≤ 0.02–0.04**，且 ≤ 关键战斗 SFX 的 **0.5×** | UI 不得盖关键 SFX；同组并发上限沿用 `audio.js` click/flip/settle 各 3 条 |
| 战斗 SFX（slash/hit/duel_hit/block/perfect/break/hurt/down/swing/charge） | **0.05–0.08** | 基准 0 dB；连续触发限 3 条（已有） |
| Boss 预警（`warn` / `enemyWarn` / `bossCast` / `bossRoar` / `bossSlam`） | **0.05–0.08**（不低于 UI 峰值；优先于 UI） | 预警必须能穿透 BGM/环境；Boss 起手前 1.2 s 内 BGM 压低 |
| 进化/破境/渡劫（ascend/break_ok/break_fail/trib_thunder） | **0.06–0.12** | 关键节点，允许高于普通战斗 |
| 结局动机（ending_ascend/pass/fall） | **0.04–0.08**，3–6 s | 大限/结局时 BGM 淡出，动机独占 |
| BGM（文件曲） | 约 **−20 LUFS**，总线 ×0.85；单曲 ≤3 MB、总曲库 ≤25 MB | P-28 §4；文件缺失回退合成古琴 |
| BGM（合成古琴） | `0.55 × max(0.4, level/0.42)`（`bgm.js:synthGain`） | 默认 `level=0.357` → 0.55×0.85≈0.47 上限；实际 pluck 0.15–0.2 |
| 环境层 | 后山 bed 0.55×风 0.05；心渊 ambient 0.055；秘境 profile master 0.55；风回原 0.5×0.85 | 不抢 SFX |
| 旁白 | 当前挂 `sfx` 档（`pano.js:volMul`），文件/环境同档 | 建议独立人声档（P-06 P1-4，待工程） |

### 3.3 压低（ducking）规则

1. **Boss 预警优先**：Boss 起手预警（`warn`/`enemyWarn`/`bossCast`/`bossRoar`/`bossSlam`）触发时，BGM 在 120 ms 内压到 **≤ 0.35×（−9.1 dB）**，持续到预警后 1.2 s 再 400 ms 恢复；已有 `secret-realm` 基准 `THEME_GAIN 0.28 → THEME_DUCK 0.06`（−13.4 dB，`src/secret-realm/core.js:2517-2518/2845`）。
2. **UI 让位关键 SFX**：Boss 预警/渡劫雷/破境结算的 300 ms 窗口内，UI 音效增益 ×0.5；或直接靠分轨上限保证 UI ≤ 0.5× 关键 SFX。
3. **结局/大限**：`playEnding()` 淡出日常/战斗曲 900 ms；结局动机独占；无 `ending.mp3` 时留白不报错。
4. **旁白/环境**：入场旁白与 `intro-amb` 同属环境叙事，不盖事件卡/战斗 SFX（不同页面，天然隔离）；全景页战斗时 `pano.js` 用 `sfx.js` 斗法音，无 BGM 叠压。
5. **并发/限幅**：`audio.js` 已做 click/flip/settle 各 3 条 + `DynamicsCompressor`（−8 dB, 12:1, 3 ms/180 ms）防削顶；新分轨沿用，不得绕开总线直接 `element.volume`（除页面既有元素曲）。

### 3.4 现状差距（口径 vs 代码，待 lead 拍板是否 1.0-rc 前调）

| # | 位置 | 现状（代码可核对） | 与口径差距 | 建议 |
|---:|---|---|---|---|
| 1 | `src/audio.js` UI 配方 | `open` 峰值 0.10（`audio.js:234`）> `hit` 0.05 / `warn` 0.03；`click` 0.05 = `hit` 0.05（`:238` vs `:330`） | UI 峰值 ≥ 关键 SFX，**不满足「UI 不盖关键 SFX」** | 将 UI 配方压到 0.02–0.04（open≤0.04、click≤0.025、page/card_in/card_pick≤0.03）；或在 `sfx()` 对 UI 键乘 0.5 |
| 2 | `src/backhill/main.js` + `audio.js:warn` | `warn` 峰值 0.03（`:320-321`）≈ 环境风 0.009–0.027，低于 UI click 0.05 | Boss/敌人预警不突出 | `warn` 提到 0.05–0.06（噪声+音调同乘 1.7）；或对 UI/环境在预警窗口压低 |
| 3 | `src/abyss/audio.js` | 音乐元素音量 explore 0.045–0.057 / combat 0.05–0.09 / boss 0.07–0.12；`enemyWarn` 0.024/0.03（`:400-403`） | 无 ducking，战斗/Boss 层可盖预警 | 增加 `duck(0.35, 1200ms)`（参考 `secret-realm:setThemeDuck`），预警/咆哮/砸地触发 |
| 4 | `src/secret-realm/core.js` | 主题曲 0.28 → Boss 0.06（−13.4 dB） | **已符合** BGM 让位 Boss 基准 | 保持；可作为其他页实现模板 |
| 5 | 主游戏 2D 斗法 | 无 Boss 预警（只有普通 duel SFX）；BGM 走合成古琴（无 `setMode`） | 无 BGM 盖预警问题；但斗法无战斗曲 | 待替换战斗曲到位后再接 `setMode`，同时加 duck |
| 6 | 主游戏 BGM 合成回退 | 默认 master 0.62（合成）≈ 文件 0.595；pluck 0.15–0.2 | 与文件曲响度接近；无 Boss 预警场景 | 若未来主游戏加 Boss，沿用 `duck` 规则 |

> 说明：§3.4 的 1–3 是**调音改动**（会改听感），本卡未擅自改；只给出可核对数值与最小改法。音频设置/回退相关的 P1 已修（见 §4、§7）。

---

## 4. 音频设置实测

> 工具：`docs/handoff/artifacts/W6-07/tools/audio-probe.mjs`（CDP，注入 `window.__audioProbe` 记录 AudioContext/gain 节点、`new Audio`、`play()` 结果、振荡器启动次数、`speechSynthesis.speak`；不修改游戏代码）。浏览器：`/opt/google/chrome/chrome` headless（`--autoplay-policy=document-user-activation-required`，除特别注明）。
> 原始 JSON：`docs/handoff/artifacts/W6-07/data/`；截图：`docs/handoff/artifacts/W6-07/shots/`。

### 4.1 实测结果总表

| 项 | 环境/视口 | 结果 | 证据 |
|---|---|---|---|
| 首互动前不强行响 | 标题 1440×900 | 手势前 `contexts=[]`、`audios=[]`；点设置后才建 AudioContext | `data/title.json` `beforeGesture` |
| 音量/静音持久化 | 标题 1440×900 | 总 35 / 音乐 40 / 音效 25 → 写 `lingxu.settings.v1` + `lingxu.audio.v1`；总线增益 `[0.35, 0.4, 0.25, 0.8]`；刷新/新标签保持 | `data/title.json` `afterRanges/afterGesture/newTab` |
| 静音 | 标题 1440×900 | 静音后总线 `[0, 0, 0, 0.8]`；静音期间点击 `oscStarts` 增量 **0**；取消静音恢复 `[0.35, 0.4, 0.25, 0.8]` | `data/title.json` `afterMute/mutedClickDelta/afterUnmute` |
| 坏档/无痕默认 | 标题 | 坏 JSON → 默认 70/100/60，总线 `[0.7, 1, 0.6, 0.8]`；每次探针新 profile（无痕等价）均默认正常 | `data/title.json` `corruptStorage`；各探针新 profile |
| 减少动效 | 标题 + 主体 | 开关 `html[data-motion=reduce]` 后音频总线不变、点击仍有声（`oscStarts` +1）；系统 `prefers-reduced-motion: reduce` 重载后无报错、音频照常 | `data/title.json` `reduceMotion/systemReduceMotion`；`data/scenes-after-fix.json` `reduceMotion` |
| 主体 BGM 回退 | 本地 dist（0 BGM） | `new Audio(bgm-4.mp3)` 404 → `play NotSupportedError` → `startSynth()` 第 3 个 AudioContext 运行，`bufferStarts` 6→7；无 uncaught | `data/scenes-after-fix.json` `afterGesture/afterExactLevels` |
| 主体音量/静音 | 本地 1440×900 | 精确 50/30/40 → 总线 `[0.5, 0.3, 0.4, 0.8]`，合成 master ≈ 0.226（公式 0.22）；静音总线 `[0,0,0]`、合成 ≈0.006→0；静音点击增量 0；取消恢复 | `data/scenes-after-fix.json` `afterExactLevels/afterMute/afterUnmute` |
| 主体切后台（合成回退） | 本地 1440×900 | 修复前隐藏 1.8 s `bufferDelta=1`（仍在排音）；修复后 `bufferDelta=0`，回前台 `bufferStarts` 继续增长（18） | `data/scenes-before-fix.json` vs `scenes-after-fix.json` `background/foreground` |
| 线上文件 BGM | 线上 1440×900 | `bgm-1.mp3` 200 可播；默认增益 0.595；50/30 → 0.1275；静音 → 0；取消 → 0.1275；隐藏 `paused=true`（currentTime 4.3 冻结），回前台 `paused=false` 5.8 | `data/online-scenes.json` |
| 全景页（保留态） | 线上 | `intro-amb` + `intro-a-full` 均 200 播放（音量 0.231 / 0.42）；`bgm-1` 回退/文件可播 | `data/pano-online.json` |
| 全景页（移除态） | 本地 dist（无音频文件） | `intro-amb`/`intro-a-full`/`bgm` 404；`intro-a-full` 回退 `speechSynthesis.speak` 收到空串（仅字幕）；BGM 回退合成古琴；无 uncaught | `data/pano-local-before-fix.json` / `after-fix` |
| 全景页音量/静音 | 本地 + 线上 | **修复前**：点音效音量“小”写 `settings.sfxVolume=75`，`lingxu.audio.v1={}`，总线 sfx 仍 0.6（无效）；**修复后**：默认显示 60%，写 `lingxu.audio.v1.volume=35`，总线 sfx 0.35；新增静音按钮 → 总线 `[0,0,0]` | `data/pano-local-before-fix.json` vs `pano-local-after-fix.json` |
| 云游全局设置 | 本地 1440×900 | **修复前**：全局 `muted=true/volume=0/sound=false` 仍建 master 0.5、本地显示「开」；**修复后**：静音 → master 0；默认 → 0.21（0.5×0.7×0.6） | `data/yujian.json` |
| 后山五景全局设置 | 本地 1440×900 | **修复前**：全局静音仍建 master 0.8 运行；**修复后**：静音 → 总线 `[0,0,0]`（master 0.8 但无输出）；默认 → `[0.7,1,0.6,0.8]` | `data/shijing.json` |
| 后山 hub 环境声 | 本地 1440×900 | 点「声·开」→ 关：总线 `[0,0,0]`、`settings.sound=false`；再开：恢复 `[0.7,1,0.6]` 且 bed 节点创建（0.55/0.05/…） | `data/backhill.json` |
| 心渊（移除态） | 本地 1440×900 | 点「入渊」→ `audio.init` 建总线 `[0.7,1,0.6]` + ambient 0.055；`tiyuan-01`/`assets/music/battle` 均 404（`play` 未 resolve），无回退；无 uncaught | `data/abyss.json` |
| 四图秘境（移除态） | 本地 1440×900 | 点击开始 → 总线 `[0.7,1,0.6]` + 环境层；`bgm-1` 404（theme 元素 volume 0.196 = 0.28×0.7），无回退；无 uncaught | `data/secret-realm.json` |
| 视口 1440×900 / 1024×768 / 768×1024 | 本地 | 标题/主体设置面板 `scrollWidth-innerWidth=0`、`panelOverflow=0`；控件齐全（标题 3 range；主体 1 range + 按钮）；上下文运行、BGM 回退正常 | `data/viewports.json`；`shots/*.png` |
| 移动端 390×844（触屏） | 本地 | 布局 `overflow=0`；触屏 tap 可开设置/主体设置，`navigator.userActivation` active=true；**headless Chrome 对 CDP 合成触摸不授予媒体播放权限**（context suspended / `play NotAllowedError`，即使加鼠标也如此）；`--autoplay-policy=no-user-gesture-required` 复跑：context running、BGM 回退 `bufferStarts=5`、无异常 | `data/mobile-default-policy.json`、`data/mobile-autoplay.json`、`data/touch.json`；`shots/*-390x844-mobile.png` |
| 构建/门禁 | 本地 | `npm run build:all` exit 0；`release-check` 33 PASS / 0 FAIL「全部通过」 | `data/release-check.log` |

### 4.2 视口/移动端截图

- 标题设置：`shots/title-settings-1440x900.png`、`title-settings-1024x768.png`、`title-settings-768x1024.png`、`title-settings-390x844-mobile.png`
- 主体设置：`shots/scenes-settings-1440x900.png`、`scenes-settings-1024x768.png`、`scenes-settings-768x1024.png`、`scenes-settings-390x844-mobile.png`

### 4.3 实测结论与局限

- **通过**：标题/主体/全景/云游/后山五景/后山 hub 的音量、静音、持久化、坏档回退、减少动效无副作用；主游戏文件 BGM 与合成古琴回退的切后台暂停/恢复；三桌面视口无横向溢出；移动端布局与触控事件可用。
- **修复**：见 §7（全景页音效音量键、云游/后山五景全局设置、合成古琴后台暂停）。
- **局限（不编）**：无头 Chrome 在移动端仿真/合成触摸下不把触摸事件视为媒体播放激活（`userActivation` 已 active 仍 `NotAllowedError`）；已用 `--autoplay-policy=no-user-gesture-required` 验证移动端音频图与回退正常，但**真机触屏听感仍需用户/lead 在真机复验**（§9）。
- **未覆盖**：Firefox/Edge 未测（本环境只有 Chrome）；`jindeng.html`/`dungeon.html` 未审（冻结线/附录，P-06 同口径）；`petal3d.html` 仅代码审计未跑全流程 3D；`backhill` 3D 在 headless 未等完加载（用合成 pointer 事件验证音频图与开关）。

---

## 5. 缺失补齐清单（已备什么 / 缺什么）

> 完整版见 `docs/packaging/L-03-sfx-list.md` §5；此处为执行摘要。

| # | 缺口 | 已备什么 | 缺什么 | 优先级 | 可由谁补 |
|---:|---|---|---|---|---|
| 1 | BGM 曲库（P-28 10 段） | 10 段规格/检索词/提示词/授权渠道；合成古琴回退 | 10 段可商用曲目 + 逐曲凭证（8 P0 + 2 P1） | **P0** | 用户侧采购/委托/合规 AI；合成器仅临时回退 |
| 2 | 8 首遗留 BGM + `tiyuan-01` | 来源指向剪映导出；无凭证；`bgm.js` 可回退合成古琴 | 逐首商用授权或 lead 删除 | **P0** | 用户提供授权 / lead 删除发布树 |
| 3 | `intro-a-full` / `intro-b-full` | 6 句字幕与时间码；分句 TTS 脚本 | 整段 TTS 商用条款/账号/生成记录；或移除 | **P0/P1** | 用户补证或 lead 移除；移除后当前只回退字幕 |
| 4 | 心渊 `assets/music/battle.mp3` | 代码引用；`tiyuan-01` 探索层（BLOCKED） | 文件（发布树缺失/线上 SPA HTML）+ 授权 | **P1** | 合成器或随 `tiyuan-01` 移除留白 |
| 5 | 斗法战斗曲接线 | `bgm.setMode('battle')` + `battle.mp3`（无授权） | `setMode` 调用点 + 可商用替换曲 | **P1** | 工程（需等替换曲） |
| 6 | 结局曲 `ending.mp3` | 3 个结局合成动机；`playEnding` 淡出 | 可商用结局曲或合成回退 | **P1** | 采购/用户侧或合成器 |
| 7 | 标题开场 CG 配音/环境声 | 两段视频 + 6 句字幕（`muted`） | 旁白/环境声（或明确静默口径） | **P1/P2** | 合成器/用户侧 |
| 8 | 云游持续风声底噪 | 12 个事件音；无持续环境层 | 持续风/高空风声（P-28 §3 与代码不完全一致） | **P2** | 合成器（可复用 petal3d 做法） |
| 9 | 全景页通用 UI 点击音 | 光点动作 `panoSfx` click/fog；`audio.js click` 已有 | 菜单/设置等通用点击音 | **P2** | 工程（`pano.js` 绑 `sharedSfx('click')`） |
| 10 | 录制文件级 SFX | 64 条主合成 + 页面私有 + `chest_open.mp3`（CC0） | 独立录制剑击/命中/脚步等（可选） | **P3（可选）** | 用户侧或合成器已够用 |
| 11 | 旁白独立音量档 | 旁白挂 `sfx` 档 | 独立人声档（P-06 P1-4） | **P2** | 工程 |
| 12 | 页面文件级环境音 | 各页程序化环境层可用（12 项） | 独立录制环境音文件（可选） | **P3（可选）** | 合成器/用户侧 |

**已备无需补**：`chest_open.mp3`（CC0 1.0）、`intro-amb.mp3`（项目脚本合成，CLEAR）、全部程序化音效/环境声（项目自有代码）。

---

## 6. 全流程静音断点检查表

| 环节 | 触发/路径 | 音频现状 | 断点/结论 |
|---|---|---|---|
| 标题页 | `index.html` / `src/main.js` | 无 BGM；首手势后按钮 `click` 音效 | 有反馈音；**无标题 BGM（设计现状）** |
| 标题开场 CG | `src/main.js:713` | `<video muted>` + 6 句字幕；无旁白/环境声 | **静音开场**（P-06 P0-4 未闭环） |
| 序章/全景页 | `panorama.html` / `src/pano.js` | 保留态：`intro-amb` + `intro-a/b-full` 播；移除态：`intro-amb` 保留、旁白只字幕；CG 结束后 BGM（文件或合成古琴） | 有断点但可解释：移除 TTS 后仅字幕；无 `intro-amb` 时静音 |
| 事件卡 | `scenes.js:7403` 等 | `card_in` / `thread` / `seal` / `card_pick` / 结算 `good/bad/coin/wound/ascend/omen` | 覆盖完整 |
| 斗法 | `duel.js`、`scenes.js:2030-2036` | `slash/duel_hit/charge/charm/heal/flee/victory/defeat/thunder/fog` | 有 SFX；**无战斗曲**（`setMode` 0 调用） |
| 破境 | `scenes.js:11325-11330` | `break_ok/break_fail/ascend/seal` | 覆盖完整 |
| 渡劫 | `scenes.js:11516` | `trib_thunder/seal` + 渡劫面板 | 覆盖完整 |
| 后山五景 | `shijing.html` / `src/shijing/audio.js` | 默认关；点「音息」开山风+磬/气息；已接全局音量/静音 | 覆盖完整（默认静音是设计） |
| 后山 hub | `backhill.html` / `src/audio.js` | 首手势后风/雨/滴水/脚步；声钮开关 | 覆盖完整 |
| 云游 | `yujian.html` / `src/yujian/fx.js` | 12 个事件音；已接全局音量/静音；**无持续风声** | 操作音覆盖；氛围层缺（P2） |
| 心渊 | `abyss.html` / `src/abyss/audio.js` | 环境 drone/风 + 27 SFX；`tiyuan-01`（BLOCKED）与 `battle`（缺文件） | 移除后：环境+SFX 完整，音乐留白 |
| 四图秘境 | `secret-realm.html` / `src/secret-realm/core.js` | 环境分层 + 13 SFX + 主题曲（BLOCKED）+ Boss 音乐/duck | 移除后：环境+SFX+Boss 音乐完整，主题曲留白 |
| 结局/大限 | `scenes.js:7934/8200`、`pano.js:2411` | `playEnding`（ending.mp3 BLOCKED）+ `ending_*` 合成动机 | 移除后：动机 + 留白（无文件回退） |
| UI 面板 | `scenes.js:3082/3115`、`main.js:950` | `open/close/click/archive/thread/seal` | 覆盖完整 |
| 风回原 3D | `petal3d.html` | 程序化风/垫音/按钮/镜头/拾取；`?q=low` 默认静音 | 代码审计通过；未跑全流程 |
| 剑狱/烬灯 | `dungeon.html` / `jindeng.html` | 未审（冻结线/附录） | 不在本轮范围 |

---

## 7. 改动文件与 P1 修复

| 文件 | 改动 | 说明 |
|---|---|---|
| `src/pano.js` | **P1 修复** | 全景页「音效音量」改用 `lingxu.audio.v1`（`readAudioPrefs/saveAudioPrefs`），默认显示 60% 而非 100%；新增「静音」行；`subscribeAudioSettings` 让正在播的 `intro-amb`/旁白音量实时跟随；`ambientStart` 尊重静音 |
| `src/yujian/fx.js` | **P1 修复** | 云游 `Sound` 接入 `audioLevels()`/`subscribeAudioSettings`：master = `on ? 0.5×audioLevels().sfx : 0`；全局静音/音量/音效开关即时生效（默认 0.21，静音 0） |
| `src/shijing/audio.js` | **P1 修复** | 后山五景 `createAudio()` 接入 `createAudioBus`，`master` 接 `bus.sfx`；全局音量/静音生效（静音时总线 0），本地「音息」开关保留 |
| `src/bgm.js` | **P1 修复** | 合成古琴回退增加 `synthParked`：切后台停调度 + `ac.suspend()`，回前台 `resume()` 并从当前时间续排；文件 BGM 的暂停/续播保持原逻辑 |
| `docs/packaging/L-03-sfx-list.md` | 新增 | 现状 55 主合成 + 9 斗法 + 页面私有 + 12 环境层 + 缺失清单 + 复核命令 |
| `docs/packaging/P-28-audio-plan.md` | 更新 | 新增 §8 W6-07 复核（事实核对/两套方案/混音口径/L-03 对齐）；旧 §8 顺延 §9 |
| `docs/handoff/REPORT_W6-07.md` | 新增 | 本报告 |
| `docs/handoff/artifacts/W6-07/**` | 新增 | 探针脚本、原始 JSON、线上探测、release-check 日志、8 张视口截图 |

**未改**：`src/life.js`、`src/scenes.js`（热文件只读）；未改 `main`；未删发布树音频；未部署；未把 token 写入任何文件/日志/remote URL。

**构建/门禁**：`node --check` 通过（`src/pano.js`、`src/yujian/fx.js`、`src/shijing/audio.js`、`src/bgm.js`、`src/audio.js`、`src/audio-bus.js`）；`npm run build:all` exit 0；`node scripts/release-check.mjs` 33 PASS / 0 FAIL「全部通过」。

---

## 8. 复跑命令

```bash
# 0) 依赖（跳过 Electron 二进制下载）
cd /workspace/repo
ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci

# 1) 构建 + 门禁
npm run build:all
node scripts/release-check.mjs

# 2) 本地静态服务（dist）
python3 -m http.server 5391 --bind 127.0.0.1 --directory dist
# 另开终端跑探针：
node docs/handoff/artifacts/W6-07/tools/audio-probe.mjs \
  --base http://127.0.0.1:5391 --out /tmp/w607-all.json \
  --only title,scenes,pano,mobile,viewports,yujian,shijing,backhill,abyss,secret,touch
# 可选：移动端允许自动播放复跑（验证音频图/回退）
node docs/handoff/artifacts/W6-07/tools/audio-probe.mjs \
  --base http://127.0.0.1:5391 --out /tmp/w607-mobile-autoplay.json --only mobile --autoplay
# 可选：三视口截图
node docs/handoff/artifacts/W6-07/tools/audio-probe.mjs \
  --base http://127.0.0.1:5391 --out /tmp/w607-vp.json --only viewports --save-shots

# 3) 线上探测（保留方案文件 / 移除后复验）
node docs/handoff/artifacts/W6-07/tools/audio-probe.mjs \
  --base https://xiuxian1-a10.pages.dev --out /tmp/w607-online.json --only online,pano
for f in assets/voice/bgm/bgm-1.mp3 assets/voice/bgm/bgm-2.mp3 assets/voice/bgm/bgm-3.mp3 \
  assets/voice/bgm/bgm-4.mp3 assets/voice/bgm/bgm-5.mp3 assets/voice/bgm/bgm-6.mp3 \
  assets/voice/bgm/battle.mp3 assets/voice/bgm/ending.mp3 assets/music/tiyuan-01.mp3 \
  assets/music/battle.mp3 assets/voice/intro-a-full.mp3 assets/voice/intro-b-full.mp3 \
  assets/voice/intro-amb.mp3 assets/voice/sfx/chest_open.mp3; do
  curl -sS -o /dev/null -w "$f %{http_code} %{content_type} %{size_download}\n" \
    "https://xiuxian1-a10.pages.dev/$f"
done

# 4) 音频相关语法检查
node --check src/audio.js && node --check src/audio-bus.js && node --check src/bgm.js \
  && node --check src/pano.js && node --check src/yujian/fx.js && node --check src/shijing/audio.js

# 5) L-03 配方数/文件清单核对
find public/assets/voice -type f | sort
node -e "const s=require('fs').readFileSync('src/audio.js','utf8');const m=s.match(/const SOUND = \{([\s\S]*?)\n\};/);console.log('SOUND', [...m[1].matchAll(/^  ([a-zA-Z0-9_]+)\(v\)/gm)].length)"
```

**本次实测关键输出（摘要）**

```text
title:  beforeGesture contexts=0 audios=0
        volume35/music40/sfx25 -> gains [0.35,0.4,0.25,0.8]; mute -> [0,0,0,0.8]; mutedClickDelta=0
        corruptStorage -> 70/100/60, gains [0.7,1,0.6,0.8]; newTab 保持 35/40/25
scenes: 本地 0 BGM -> play NotSupportedError -> synth ctx running, bufStarts=6
        50/30/40 -> gains [0.5,0.3,0.4,0.8], synth master 0.2262
        mute -> [0,0,0], synth ~0.006, mutedClickDelta=0; background bufferDelta=0 (修复前=1)
online: bgm-1 200; gain 0.595 -> 50/30: 0.1275 -> mute 0 -> unmute 0.1275
        hidden paused=true currentTime=4.3; foreground paused=false 5.8
pano:   线上 intro-amb/intro-a-full 播放；本地移除态 speech 空串（仅字幕）
        修复前 sfxVolume 写 settings.sfxVolume=75（bus 0.6 不变）；修复后写 audio.v1.volume=35（bus 0.35）
yujian: 修复前 muted -> master 0.5；修复后 muted -> 0；默认 -> 0.21
shijing: 修复前 muted -> master 0.8 运行；修复后 muted -> bus [0,0,0]；默认 -> [0.7,1,0.6]
release-check: 33 PASS / 0 FAIL「全部通过」
```

---

## 9. 残留 / 待拍板

1. **P0 · 发布树遗留音频处置（lead）**：8 首 BGM（11.12 MiB）+ `tiyuan-01` + `intro-a/b-full` 走方案 A（移除）还是 B（保留+逐首凭证）；决定后按 §2 执行并更新 L-02/线上复验。
2. **P0/P1 · 旁白移除后的回退口径**：当前 `pano.js` 传空串 → 移除 TTS 后只有字幕；若要「字幕+系统语音」，需改 `pano.js:1937/1949` 传 `LINES_A/B` 文本（或按分句播放）。请 lead 拍板。
3. **P1 · 斗法战斗曲**：是否在替换曲到位后接 `bgm.setMode('battle')`（`scenes.js` 热文件需排期）并补 `assets/music/battle.mp3`；否则保留现状「斗法无战斗曲」并改设置文案。
4. **P1/P2 · 混音差距落地**：§3.4 的 UI `open/click` 峰值过高、`backhill` `warn` 偏低、`abyss` 缺 Boss 预警 ducking 是否在 1.0-rc 前调（涉及听感，本卡未擅改）。
5. **P1/P2 · 标题开场 CG 静音**：是否补旁白/环境声，或明确「静默开场」口径（P-06 P0-4）。
6. **P2 · 子页切后台音频**：全景/心渊/秘境/后山/云游/后山五景无 `visibilitychange` 音频暂停（主游戏已做）；是否统一补暂停/恢复。
7. **P2 · 旁白独立人声档**（P-06 P1-4）；**云游持续风声**（P-28 §3 与代码不一致）。
8. **实测局限**：移动端真机触屏听感需人工复验（无头 Chrome 合成触摸不授予媒体播放权限）；Firefox/Edge 未测；`jindeng`/`dungeon` 未审。
9. **L-02 台账**：方案 A 后把 8 BGM/`tiyuan-01`/（视决定）`intro-a/b-full` 标 `REMOVED`；方案 B 则逐首补证后重跑 `verify-rights-ledger --strict`。
10. **P-28 10 段新曲**：仍未采购/生成/落凭证；当前保持 0 文件 BGM + 合成古琴回退。

---

## 10. 提交与 push 证据

- 本地分支：`deliver/W6-07`（基线 `df151f0`）
- 交付提交：`f29acc718de8bf91f77a48d86fd244a5acdaf29c`（`fix(W6-07): 音频收口——音频总表/两套方案/混音口径/设置实测与 P1 修复`）
- push 结果：**成功**（首次尝试即成功，未遇 403；未推 `main`、未 force、未改 remote URL；token 仅临时 `GIT_ASKPASS`，未写入任何文件/日志/报告）
  ```text
  To https://github.com/Hangee-AI/xiuxian-assist.git
   * [new branch]      deliver/W6-07 -> deliver/W6-07
  分支 'deliver/W6-07' 设置为跟踪 'origin/deliver/W6-07'。
  ```
- `git ls-remote origin deliver/W6-07` 实测输出：
  ```text
  f29acc718de8bf91f77a48d86fd244a5acdaf29c	refs/heads/deliver/W6-07
  ```
- 后续仅回填本报告 push 证据的 docs-only 提交会再次非 force 推送；最终远端头以 `git ls-remote` 为准（见下条回填）。
