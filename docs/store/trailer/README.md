# 《灵墟》1.0 主预告片 + 竖屏短版（R23-A3 · rc.3 重剪）

> 2026-12-20 · 分支 `deliver/R23-A3` · 基线 `deliver/W8-INT2@fb2852f`（含 H1–H4 终版：12 场景回旧图、标题方案 A、进场 CG 恢复、BGM 回旧 8 首）
> 口径：`docs/handoff/RULINGS_2026-12-19.md` R-19-01（755 事件 / 约 38.6 万字 / 12 类结局 / 单世 129 卡 / 280 世 12/12 / 合并最高 11.43% / 单 seed 最坏 22.5%）。
> 画面：**全部取自 rc.3 实机素材**——标题方案 A（`docs/review/rc3-accept/h2/H2-default-A-1920x1080.png`）、恢复的进场 CG（`docs/review/rc3-accept/h3/shots/1920x1080-0{3,4,5,7}-*.png`）、回旧 12 场景（`docs/review/rc3-accept/h1/current/01-map.png … 12-shop.png`）、斗法/渡劫/大限/图鉴（`docs/review/r23/A3/sources/1920x1080-*.jpg`，取自 `deliver/R23-ACCEPT` rc.3 走查，基线同为 `fb2852f`）。不使用 `*-v3` 场景背景、`w7f2-*`、P20 纸卡 UI、云游画面。
> 音轨：H4 回旧 8 首 BGM **全部入混**（`bgm-1` / `bgm-2` / `bgm-3` / `bgm-4` / `bgm-5` / `bgm-6` / `battle` / `ending`）+ `intro-amb.mp3` + 项目原创程序化音效（`docs/review/audio-audition/audio/*.mp3`，metadata 标项目原创）；**未使用** ASSET-VETO 禁用的 W7 `.ogg`。旧 BGM 商用授权仍待用户确认，不宣称清权。

## 1. 成品

| 文件 | 规格 | 时长 | 大小 | SHA-256 |
|---|---|---:|---:|---|
| `lingxu-1.0-trailer-16x9-1080p.mp4` | 1920×1080 / 30fps / H.264 High yuv420p + AAC 192k 48k stereo | 60.0s | 17,751,263 B | `9ba3838c8afb2b95bb83ad909fa94df49b27a55241914f6f33b00f206465cec3` |
| `lingxu-1.0-trailer-9x16-30s.mp4` | 1080×1920 / 30fps / H.264 High yuv420p + AAC 192k 48k stereo | 30.0s | 5,716,872 B | `d2e32f34614d6ec535350dbd3d567d22e62789961f6b8ea024ad20b057bfb764` |
| `cover-16x9.jpg` | 1920×1080（片头 1.2s 帧） | — | 393,212 B | `639a28887a118ac198dc9745b3bd97722fc7a58b4659afd2d8cb8d734377b360` |
| `cover-9x16.jpg` | 1080×1920（片头 1.0s 帧） | — | 211,475 B | `64d22ac7f135c2cb53b247951d21010e3927bc702e3b4cfa99b22db8af9cb472` |
| `SHOTLIST-16x9.md` / `.csv` | 14 镜 / 12 场景快切（25 行，含源文件 + 源时间码） | — | — | 见 `sha256sums.txt` |
| `SHOTLIST-9x16.md` / `.csv` | 10 镜 / 12 场景快切（21 行） | — | — | 见 `sha256sums.txt` |

- 节拍（60s）：**0–1.8s 标题方案 A → 1.8–4.2s 山门全景（前 3 秒必出「标题 + 山门」）** → 4.2–14.8s 进场 CG / 首卡 → 14.8–25.8s 回旧 12 场景 + 舆图 → **25.8–41.4s 斗法 + 渡劫台三问** → 41.4–49.2s 大限 / 图鉴 → 49.2–60.0s 片尾落版（R-19-01 数字 + 发售信息占位 + AI 披露）。
- 竖版 30s：标题 + 山门 → 进场 CG / 首卡 → 12 场景 → 斗法 → 渡劫 → 大限 → 图鉴 → 片尾落版；独立竖屏画框构图，非横版裁切。
- 字幕全部烧录（中文）；无旁白（字幕即文案）。
- 片尾数字只用 R-19-01；发售日期 / 价格 / 平台 / 运营发行主体全部标「待用户定」，不编造。
- 片尾 AI 披露句逐字取自 `src/legal-config.js`：「本作在开发中使用了生成式 AI 工具，全部内容在发售前生成完毕，游戏运行时不调用任何 AI 模型。」

## 2. 检测结果（证据见 `docs/review/r23/A3/`）

| 项 | 16:9 60s | 9:16 30s |
|---|---|---|
| 解码 | `DECODE_OK` | `DECODE_OK` |
| `blackdetect`（d=0.1 / pix_th=0.10） | `NO_BLACK` | `NO_BLACK` |
| `ebur128` Integrated | -15.8 LUFS | -15.5 LUFS |
| `ebur128` LRA | 3.4 LU | 3.0 LU |
| `ebur128` True Peak | -1.6 dBFS | -1.5 dBFS |
| 镜头表来源 + 时间码 | 25/25 行齐备 | 21/21 行齐备 |
| 禁用素材命中 | 0 | 0 |

日志：`docs/review/r23/A3/{blackdetect,ebur128,decode}-{16x9,9x16}.log`、`validation.json`、`frames/`（成片抽帧 QA）。
镜头表：`SHOTLIST-16x9.md/.csv`、`SHOTLIST-9x16.md/.csv`（每行含 `source_file` + `source_timecode`）。

## 3. 素材来源

| 类别 | 来源 |
|---|---|
| 标题页 | `docs/review/rc3-accept/h2/H2-default-A-1920x1080.png`（H2 定稿 A） |
| 进场 CG / 全景 | `docs/review/rc3-accept/h3/shots/1920x1080-03-intro-a.png`、`04-intro-b.png`、`05-pano.png` |
| 首卡 | `docs/review/rc3-accept/h3/shots/1920x1080-07-first-card.png` |
| 回旧 12 场景 | `docs/review/rc3-accept/h1/current/01-map.png … 12-shop.png` |
| 斗法 / 渡劫 / 大限 / 图鉴 | `docs/review/r23/A3/sources/1920x1080-08-duel.jpg`、`09-tribulation-q1.jpg`、`09-tribulation-stage.jpg`、`10-settlement.jpg`、`11-codex.jpg`（取自 `deliver/R23-ACCEPT` rc.3 走查） |
| BGM / 环境音 | `public/assets/voice/bgm/{bgm-1..6,battle,ending}.mp3`、`public/assets/voice/intro-amb.mp3` |
| 原创音效 | `docs/review/audio-audition/audio/{01-click-confirm,02-upgrade,03-evolve,04-hit,05-death,06-pickup,07-cannon,08-impact,09-boss-phase,11-page-turn}-{A,B,C}.mp3`（实际选用见脚本与镜头表） |
| 字体 | Noto Serif CJK SC（SIL OFL 1.1） |

## 4. 文件清单

```
docs/store/trailer/
├── lingxu-1.0-trailer-16x9-1080p.mp4
├── lingxu-1.0-trailer-9x16-30s.mp4
├── cover-16x9.jpg
├── cover-9x16.jpg
├── SHOTLIST-16x9.md / .csv
├── SHOTLIST-9x16.md / .csv
├── README.md
└── sha256sums.txt
deliver/R23-A3/
└── build_trailer.py
```

## 5. 复跑

```bash
python3 deliver/R23-A3/build_trailer.py            # 两条都重渲
python3 deliver/R23-A3/build_trailer.py 9x16       # 仅重渲竖版
python3 deliver/R23-A3/validate_r23_a3_a4.py
```
（需要 ffmpeg、Pillow、numpy、系统 Noto Serif CJK；输出到 `docs/store/trailer/`。）

## 6. 待用户定 / 待确认

- 预告片公开播放链接：**待用户定**（B 站 / YouTube / Steam）。
- 旧 8 首 BGM 商用授权：**待用户确认**（不宣称已清权）。
- 正式版号 / 发售日 / 价格 / 运营主体 / 发行商：**待用户定**（版本号未改，仍 `1.0.0`）。
- `keyart-title` / W7 新增 AI 美术：沿用 `L-02` `BLOCKED`，待用户提交 Steamworks AI 披露回执与平台条款确认。
