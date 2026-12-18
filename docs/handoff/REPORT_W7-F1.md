# REPORT W7-F1 · 60 秒预告片（横版 1920×1080 + 竖版 1080×1920）

> 2026-12-19 · W7-F1（P0，发行包装轨）· 基线 `lingxu/integration@2d1fa4f` · 交付分支 `deliver/W7-F1`
> 卡面来源：`main@b348172` 的 `docs/handoff/DISPATCH_W7_BRILLIANT.md` F1 卡 + `RULINGS_2026-12-18`（含 R-18-08）。
> 实机来源：线上 `https://xiuxian1-a10.pages.dev/`，2026-12-19 核验页面版本横幅 `v0.4.0`、bundle `assets/index-zR0I_6LY.js`。
> 素材：B1 `deliver/W7-B1`、B2 `deliver/W7-B2`、B3 `deliver/W7-B3`、C1 `deliver/W7-C1`、C2 `deliver/W7-C2`、C3 `deliver/W7-C3`（均只取用，未改原文件）。

---

## 0. 结论

- 已交付 **横版 1920×1080 + 竖版 1080×1920 各一条 60.000s / 30fps 成片**（1800 帧），体积 **27,368,473 B / 24,119,890 B**，均 ≤40MB。
- 音轨为 **C1/C2 真素材 + C3 音效**混合，无占位音；成片 **-15.6 LUFS / TP -1.5 dBTP / 60.000s**。
- 字幕 **中英可切**：MP4 内嵌 `mov_text` 双轨（`zho` default / `eng` 可选）+ 外置 `.zh.srt` / `.en.srt`（各 12 条对白/旁白）；开场钩子与结尾标语为双语烧录版式，片尾信息为中文烧录并含 LINGXU。
- 结构满足：**前 3 秒山门 + 钩子**；**3.2s（<8s）首次斗法**；8–30s 玩法/场面；30–50s 角色/情绪/高光；50–54.4s 结局页；54.4–60s 标语 + 标题；无开场 logo、无长段 UI 操作、仅展示 1 个结局页（不剧透 12 结局）。
- 逐镜表（横/竖各一，md + csv）含镜头、时间码、来源、时长、字幕、音频、**摆拍/状态注入/低分辨率上采样**逐镜声明。
- **未 push `main` / `lingxu/integration`，未 force，未跑 `build-*` / `vite` / `release-check` / `publish.sh`，未部署。**

成片 sha256：

| 文件 | sha256 |
|---|---|
| `deliver/W7-F1/lingxu-trailer-60s-1920x1080.mp4` | `22422efd171e28e1e4417265942c17e0270f5e87c2de10b95861522f162871b0` |
| `deliver/W7-F1/lingxu-trailer-60s-1080x1920.mp4` | `2138f1edfe7d05aa3d9356db5fbb7a79738c7ba2bd642308ad7ee55b6db7401a` |
| `deliver/W7-F1/lingxu-trailer-60s.zh.srt` | `99195d9ae092749790a941a4725ad63829437ae1e1e5ccfa97c454128782174e` |
| `deliver/W7-F1/lingxu-trailer-60s.en.srt` | `c3ecfe84a6cc736ca1e85897402dd88775abfa9d1350743bcfb6f9854ee93063` |
| `deliver/W7-F1/cover-1920x1080.jpg` | `432d021bed934e58ad60fc48ef2225d698fc554d532606b9969559824e39dbf4` |
| `deliver/W7-F1/cover-1080x1920.jpg` | `67a5882c1f5cd45fb4c888393c322ba184411e4b51b8fa5d64cc1e122bbe4385` |

---

## 1. 交付物

- `deliver/W7-F1/`
  - `lingxu-trailer-60s-1920x1080.mp4`（H.264 1080p/30fps + AAC 192k 48k stereo + mov_text zho/en）
  - `lingxu-trailer-60s-1080x1920.mp4`（H.264 竖版 1080×1920/30fps + AAC + mov_text zho/en）
  - `lingxu-trailer-60s.zh.srt` / `.en.srt`
  - `cover-1920x1080.jpg` / `cover-1080x1920.jpg`
  - `shotlist-1920x1080.md/.csv`、`shotlist-1080x1920.md/.csv`、`README.md`、`sha256sums.txt`
- `docs/review/w7/F1/`：ffprobe、字幕抽取校验、音频响度、线上版本核验、`source_manifest.csv`、`raw_clips_manifest.csv`、`recording_log.json`、contact sheet、字幕预览、边界/验收说明、`tools/` 复跑脚本。
- `docs/packaging/trailer/`：`README.md` + 逐镜表副本。
- `docs/handoff/REPORT_W7-F1.md`（本文件）。

---

## 2. 时间结构（横竖同时间轴，画面各自独立）

| 段落 | 时间 | 内容 | 来源 |
|---|---|---|---|
| 开场 | 0.0–3.2s | 山门云阶主视觉 + 标题「灵墟 LINGXU」+ 双语钩子「你只有一辈子。/ You only get one life.」 | B1 `keyart-title-16x9/9x16` |
| 首次斗法 | 3.2–7.8s | 实机 v0.4.0 斗法「渡劫试炼·劫云」（第 8 秒前出现） | live v0.4.0 |
| 玩法/场面 | 7.8–30.0s | 事件卡「炉边那碗药」→ 因果账（命簿）→ 破境练气→筑基 → 渡劫台三问 → 云游御剑 3D → 后山·山坳 3D | live v0.4.0 |
| 角色/情绪/高光 | 30.0–50.0s | w7-e18 忘川放灯 + 阿蘅；w7-e22 同门护法 + 沈三；w7-e21 心魔镜 + 绛衣；蒙太奇 e19/e20/e12/e30 | W7-B2 + W7-B3 |
| 结局 | 50.0–54.4s | 实机结局页「大限·雷」（仅 1 个结局页，不列其他结局） | live v0.4.0 |
| 标语 + 标题 | 54.4–60.0s | 双语标语「你只有一辈子。每一笔，都算数。」→ 片尾「灵墟 LINGXU」+ 版本/平台信息 + 素材来源行，淡出 | W7-B2 e27 + W7-B1 |

逐镜明细见 `deliver/W7-F1/shotlist-1920x1080.md` 与 `shotlist-1080x1920.md`（同时有 `.csv`）。

---

## 3. 验收对照

| 要求 | 实现 | 结果 |
|---|---|---|
| 60 秒预告片 / 1080p / 30fps | 60.000s / 1800 帧 / 30fps / 1920×1080 与 1080×1920 | ✅ |
| 0–8s 标题+主视觉+主题 | 0–3.2s B1 山门主视觉+标题+主题曲进入；3.2–7.8s 首次斗法 | ✅ |
| 8–30s 玩法/场面 | 5 段实机玩法/场面 + 2 段 3D 云游/后山，单镜 3.2–4.2s | ✅ |
| 30–50s 角色/情绪/高光 | 3 张 B2 插画 + 3 张 B3 立绘合成段 + 4 图高光蒙太奇 | ✅ |
| 50–60s 标语+发售（按口径） | 结局页 → 双语标语 → 标题片尾「网页试玩现已开放 · v0.4.0」（未虚构发售日期/Steam 上线/发行商） | ✅ |
| 前 3 秒「山门 + 一句钩子」 | S01 即 B1 山门云阶 + 双语钩子烧录；开场无 logo | ✅ |
| 第 8 秒前首次破境或斗法 | S02 于 00:03.20s 切入斗法 | ✅ |
| 末尾落在结局与标题 | 50.0–54.4s 结局页 → 54.4–57.6s 标语 → 57.6–60.0s 标题片尾 | ✅ |
| 不要开场 logo / 大段 UI 操作 / 剧透 12 结局 | 无 logo；UI 镜头 3.2–4.6s 快切；只展示「大限·雷」单结局页 | ✅ |
| 音轨 C1/C2 真素材，不随便垫音 | C1 `theme-title-01` + C2 `bgm-main-01` + C2 `bgm-tribulation-01` + C3 SFX；无占位音 | ✅ |
| 1080×1920 竖版 + 1920×1080 横版各一 | 两版独立录制/构图（竖版移动版式 + 竖版拼版，非横版裁切） | ✅ |
| 逐镜时间码表（镜头/来源/时长/字幕） | 横/竖各 `md` + `csv`，含音频与声明列 | ✅ |
| 成片 sha256 | 见 §0 与 `sha256sums.txt` | ✅ |
| 成片 ≤40MB（卡面） | 横 27.37MB（十进制）/ 26.10MiB；竖 24.12MB / 23.00MiB | ✅ |
| 字幕中英可切 | 内嵌 `mov_text` 双轨（zho default / eng）；外置 SRT 与内嵌逐行一致（各 12 条） | ✅ |
| 片中标明实机来源版本 | 所有实机镜左上角标「实机 v0.4.0 · 存档布景」或「实机 v0.4.0 · 3D …上采样」；片尾列素材轨 | ✅ |
| 脚本摆拍/状态注入注明 | 逐镜表 `staging_injection` 列写明 localStorage 模板 + `window.__scene` 调用 + 自动点击；片内标「存档布景」 | ✅ |
| 低分辨率上采样写明 | 横版 3D 960×540→1920×1080；竖版实机 630×1120→1080×1920；横版 B2 1280×720→1920×1080；竖版 B2 虚化底 1280×720→1080×1920；表中+片内角标均写明 | ✅ |

---

## 4. 字幕规范

- 对白/旁白 12 条（S02–S13）同时提供：MP4 内嵌 `mov_text` 两条（`zho` default、`eng` 可选）与外置 `lingxu-trailer-60s.zh.srt` / `.en.srt`；抽取比对一致（见 `docs/review/w7/F1/subtitle_check.txt`）。
- 开场钩子（S01）与结尾标语（S14）为**中英双语烧录版式**；片尾信息（S15）中文烧录并保留 LINGXU 标题。
- 文案依据 `P-01` / `P-02` 口径：不写发售日期、不写开放世界/联机/多语言/发行商关系；片尾只写「网页试玩现已开放 · v0.4.0」「简体中文 · 单人 · 离线 · 12+」「一世的账本 · 修仙人生叙事 RPG」。

---

## 5. 音轨与混音

- BGM 床：C1 `theme-title-01.ogg`（0–30.0s，原曲 0–30s；52.0–60.0s，原曲 64–72s 尾段）；C2 `bgm-main-01.ogg`（27.5–45.0s）；C2 `bgm-tribulation-01.ogg`（43.5–54.5s）。交叉淡入淡出 1.5–2.6s。
- C3 音效：`sfx-sword-ring`（3.20s/34.90s/43.85s）、`sfx-card-flip`（7.80s）、`sfx-paper-page`（12.02s）、`sfx-seal-stamp`（13.55s）、`sfx-yj-break`（17.22s/48.55s）、`sfx-thunder`（20.05s/21.75s/39.40s/45.15s/50.10s）、`sfx-yj-slash`（24.10s/46.85s）、`sfx-yj-pickup`（27.10s）、`sfx-echo`（30.15s）、`sfx-ending-bell`（54.35s/57.55s）。
- 母版：WAV 48kHz stereo 60.000s；`loudnorm I=-16 LRA=11 TP=-1.5` 后实测 **-15.6 LUFS / TP -1.50 dBTP / LRA 4.4 LU**（`docs/review/w7/F1/audio_check.txt`）。成片 AAC 192k。
- 未使用任何生成式占位音或外部音乐。C1/C2/C3 均为项目自研程序化合成（C1 `scripts/make-theme-w7c1.py`、C2 `scripts/make-bgm-w7c2.py`、C3 `scripts/make-sfx-w7c3.py`），著作权归项目方、可商用、不要求第三方署名；L-02 台账 `clearance=CLEAR`（见各分支 `LICENSE.md`）。

---

## 6. 诚实披露（不实报）

1. **实机镜头全部为存档注入 / 脚本布景**：`localStorage` 写入 `lingxu.save.v1` 模板（18 岁/剑修/跳过引导、ledger、tribulation、death、merit=100 等），并调用 `window.__scene.cardDuel / card / open / death`、自动点击选项/攻击/稳破；`Math.random=0` 固定破境成功。逐镜表 `摆拍/状态注入` 列写具体调用，片内统一标「实机 v0.4.0 · 存档布景」。原始录屏脚本 `tools/record_f1.py` 与 `recording_log.json`（16 段均 0 报错）随证据提交。
2. **无 GPU 低分辨率上采样**：
   - 横版 3D 云游/后山（S07/S08）源录制 960×540 → 1920×1080（Lanczos 2.0×）。
   - 竖版所有实机（S02–S08、S13）移动版式源 630×1120 → 1080×1920（Lanczos 1.714×）。
   - 横版 B2 插画（S09–S12/S14）1280×720 → 1920×1080（Lanczos 1.5×）。
   - 竖版 B2 虚化铺底 1280×720 放大裁切至 1080×1920；16:9 画框 1080×608 与立绘为缩小。
   - 片内左上角标与逐镜表均写明，未隐藏在暗处。
3. **实机版本**：线上实测为 `v0.4.0`（非 1.0-rc）；成片所有实机镜头与片尾按 `v0.4.0` 标注。`LEAD_NOTES` 提及 1.0-rc，但 2026-12-19 实际页面仍 v0.4.0（见 `live_version_check.txt`），如后续部署 1.0-rc 需补拍/改角标。
4. **非实机素材**：B1/B2/B3 为美术成品；B2/B3 段为后期合成（插画 + 立绘 + 渐变/虚化），不是游戏内实机画面；片内角标标 `W7-B2/W7-B3`。
5. **片尾 CTA**：写「网页试玩现已开放 · v0.4.0」而非「正式发售 / Steam 已上线」，因未定档、未核实 Steam 状态；无虚构日期/发行商。
6. **未做**：卡面标可选 15s 竖版未剪；全片纯硬字幕版未做（当前为双软字幕轨 + 外置 SRT）；未跑 `build-*`/`vite`/`release-check`/`publish.sh`，未改 `src/`、未部署。

---

## 7. 证据与复跑

- `docs/review/w7/F1/tools/`：
  - `record_f1.py`：Playwright + Chrome 录制线上 v0.4.0（横 1920×1080 / 3D 960×540；竖 630×1120）；模板见 `/workspace/template_save.json` 等（源自 W6-13 模板）。
  - `prep_clips.py`：按逐镜入出点裁切、30fps、Lanczos 缩放。
  - `render_trailer.py`：PIL 逐帧渲染（Ken Burns、合成、标题/角标烧录、闪白/压暗、1080p/竖版布局）。
  - `build_audio.py` / `make_subs.py` / `make_evidence.py`：混音、字幕、打包与校验。
- 关键校验：
  - `ffprobe_*_compact.txt`：时长/体积/流/字幕轨语言与 default。
  - `subtitle_check.txt`：H/V × zh/en 与 SRT 完全一致（12 cues each）。
  - `audio_check.txt` / `verification_notes.txt`。
  - `contact_sheet_horizontal.jpg` / `contact_sheet_vertical.jpg`；`subtitle_preview_*`（把软字幕烧到帧上供目检，不替代成片）。
- 未运行禁止命令；无 403（推送见 §9）。

---

## 8. 待 lead 定

1. 片尾 CTA 与版本号：是否待 1.0-rc/正式页上线后补拍 1.0 画面并替换「v0.4.0 / 网页试玩现已开放」。
2. 卡面可选 **15s 竖版**是否另剪（当前 60s 竖版可切片，但未交付 15s）。
3. 是否需要**全片硬字幕版**（zh / en 各一）或更高码率母版（当前按 ≤40MB 交付；横 26.1MiB、竖 23.0MiB）。
4. 开场钩子/结尾标语现为双语烧录版式（为保证前 3 秒无字幕轨也可见）；若要求全片严格中英可切、无烧录对白，需改版（待 lead 定）。

---

## 9. 分支与推送

- 分支：`deliver/W7-F1`，基于 `lingxu/integration@2d1fa4f`；未改 `main`/`lingxu/integration`，未 force。
- 提交：`a9783dd feat(W7-F1): 60s trailer (1920x1080 + 1080x1920), subtitles, shotlists, evidence`（基于 `2d1fa4f`）。
- 推送：`deliver/W7-F1 -> origin/deliver/W7-F1` 已成功（新建分支，fast-forward，无 force）；未 push `main` / `lingxu/integration`，未触发 403。
