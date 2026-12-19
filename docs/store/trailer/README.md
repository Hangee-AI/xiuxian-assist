# 《灵墟》1.0 主预告片 + 竖屏短版（W8-B-MIX · 新旧混排重剪）

> 2026-12-20 · W8-B-MIX · 基线 `origin/deliver/R21-H5@1868dd9fd592f0426326bf8a684eb56c15bf924e`（1.0-rc.3 候选树）
> 口径：`docs/handoff/RULINGS_2026-12-19.md` R-19-01（755 事件 / 约 38.6 万字 / 12 类结局 / 单世 129 卡 / 280 世 12/12 / 合并最高 11.43% / 单 seed 最坏 22.5%）。
> 画面：**全部取自 H5 真实构建**（`docs/review/r21/H5/shots/**`，走查证据提交 `00ead95`）：标题页（H2 定稿 A）、进场 CG 山门全景、12 场景回旧图、首卡、渡劫、结局。
> 音轨：H4 回旧的 8 首 BGM（本片用 `bgm-1` / `bgm-2` / `battle` / `ending`）+ `intro-amb.mp3`；**未使用** ASSET-VETO 禁用的 W7 `.ogg` 音频。旧 BGM 授权待用户确认，不宣称清权。

## 1. 成品

| 文件 | 规格 | 时长 | 大小 | SHA-256 |
|---|---|---:|---:|---|
| `lingxu-1.0-trailer-16x9-1080p.mp4` | 1920×1080 / 30fps / H.264 High yuv420p + AAC 192k 48k stereo | 52.0s | 13,835,466 B | `95a4f276cba4679f95bf8daec1137bff62ada962adcb0bd6dd17861cb3411405` |
| `lingxu-1.0-trailer-9x16-30s.mp4` | 1080×1920 / 30fps / H.264 High yuv420p + AAC 192k 48k stereo | 30.0s | 4,805,424 B | `31d908308cb60350989d270e68ad3d5e2e6f09fa21a1fd8909e4a2a3e562525f` |
| `cover-16x9.jpg` | 1920×1080（片头 1.6s 帧） | — | 384,539 B | `a9b2fdf989d72aee33c25063cf9f373190e8fc06889fc72586d9ddf96e94aab4` |
| `cover-9x16.jpg` | 1080×1920（片头 1.4s 帧） | — | 209,070 B | `a0e5a27e43dabd28c71745cae0e4910bc40b3b9392d50df43cdf0f90357c7a65` |
| `SHOTLIST-16x9.md` / `.csv` | 13 镜 / 12 场景快切（时间/画面/字幕/音乐） | — | — | 见 `sha256sums.txt` |
| `SHOTLIST-9x16.md` / `.csv` | 10 镜 / 12 场景快切 | — | — | 见 `sha256sums.txt` |

- 字幕全部烧录（中文）；无旁白（字幕即文案）；横 / 竖为独立构图（竖版 16:9 画框版式，非横版裁切）。
- 片尾数字只用 R-19-01；AI 披露短句：`AI 辅助美术（人工筛选/修整）· 程序化音效 · 原创文本`。
- 不写发售日、价格、平台 / 发行商关系；不使用 `*-v3` 作场景背景、不使用 `w7f2-*`、不使用 P20 纸卡 UI、不含云游画面。

## 2. 镜头表

- 16:9（52.0s）：`SHOTLIST-16x9.md` / `.csv`
- 9:16（30.0s）：`SHOTLIST-9x16.md` / `.csv`

## 3. 素材来源（逐项 SHA-256 见 `deliver/W8-B-MIX/source-manifest.json`）

| 类别 | 来源 |
|---|---|
| 标题页 | `docs/review/r21/H5/shots/1920x1080/01-title.png`（H2 定稿 A） |
| 进场 CG / 全景 | `03-intro-a.png`、`04-intro-b.png`、`05-pano.png` |
| 首卡 | `07-first-card.png` |
| 12 场景（回旧图） | `14-map` / `15-gate` / `16-plaza` / `17-library` / `18-forest` / `19-alchemy` / `20-sword` / `21-realm` / `22-tribulation` / `23-fu` / `24-zhen` / `25-shop` |
| 图鉴 | `28-codex.png`、`35-codex-from-ending.png` |
| 渡劫 | `30-trib-question.png`、`31-trib-panel.png`、`33-trib-after.png` |
| 结局 | `34-ending.png` |
| BGM / 环境音 | `public/assets/voice/bgm/{bgm-1,bgm-2,battle,ending}.mp3`、`public/assets/voice/intro-amb.mp3` |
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
deliver/W8-B-MIX/
├── build_trailer.py
└── source-manifest.json
```

## 5. 复跑

```bash
python3 deliver/W8-B-MIX/build_trailer.py
```
（需要系统 Noto Serif CJK、ffmpeg、Pillow、numpy；输出到 `docs/store/trailer/`。）

## 6. 待用户定

- 预告片公开播放链接：**待用户定**（B 站 / YouTube / Steam）。
- 旧 8 首 BGM 授权：**待用户确认**（不宣称已清权）。
- 正式版号 / 发售日 / 价格 / 运营主体 / 发行商：**待用户定**（版本号未改，仍 1.0.0-rc.2）。
