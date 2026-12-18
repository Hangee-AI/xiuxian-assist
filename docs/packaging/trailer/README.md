# 预告片交付文档（W7-F1 · 60 秒）

> 实物在 `deliver/W7-F1/`；复核证据在 `docs/review/w7/F1/`；报告在 `docs/handoff/REPORT_W7-F1.md`。
> 本目录保留逐镜时间码表副本，便于发行/商店同学直接查阅。

## 交付清单

| 项目 | 位置 |
|---|---|
| 横版 60s 成片（1920×1080，30fps，≤40MB） | `deliver/W7-F1/lingxu-trailer-60s-1920x1080.mp4`（27,368,473 B） |
| 竖版 60s 成片（1080×1920，30fps，≤40MB） | `deliver/W7-F1/lingxu-trailer-60s-1080x1920.mp4`（24,119,890 B） |
| 中/英文字幕（外置 SRT，同时内嵌双软字幕轨） | `deliver/W7-F1/lingxu-trailer-60s.zh.srt` / `.en.srt` |
| 封面（横/竖） | `deliver/W7-F1/cover-1920x1080.jpg` / `cover-1080x1920.jpg` |
| 逐镜时间码表（横） | `shotlist-1920x1080.md` / `.csv`（本目录及 `deliver/W7-F1/`） |
| 逐镜时间码表（竖） | `shotlist-1080x1920.md` / `.csv`（本目录及 `deliver/W7-F1/`） |
| 成片 sha256 | `deliver/W7-F1/sha256sums.txt` |
| 证据与复跑脚本 | `docs/review/w7/F1/` |
| 可选 15s 竖版 | 未剪（卡面标可选；待 lead 定） |

## 版本与来源口径

- 实机画面：线上 `https://xiuxian1-a10.pages.dev/`，2026-12-19 核验页面横幅 `v0.4.0`、bundle `assets/index-zR0I_6LY.js`；片内每段实机均标「实机 v0.4.0」。
- 美术：B1 `keyart-title-*`、B2 `w7-e18/e22/e21/e19/e20/e12/e30/e27`、B3 `aheng-xiao/shen/jiangyi`（分支提交与逐文件 sha256 见 `docs/review/w7/F1/source_manifest.csv`）。
- 音频：C1 `theme-title-01.ogg`、C2 `bgm-main-01.ogg`、`bgm-tribulation-01.ogg` + C3 SFX；无占位音。
- 口径基准：`docs/packaging/P-01-product-truth.md`、`P-02-steam-page.md` 与 `RULINGS_2026-12-18`（含 R-18-08）；不写未定档发售日期，不虚构发行商/开放世界/联机/多语言。

## 字幕与版本切换

- MP4 内嵌 `mov_text` 两条字幕轨：`zho`（default）/ `eng`；可用 VLC/mpv/ffmpeg/支持多字幕轨的播放器切换。
- 外置 `lingxu-trailer-60s.zh.srt`、`lingxu-trailer-60s.en.srt` 与内嵌轨逐行一致（见 `docs/review/w7/F1/subtitle_check.txt`）。
- 开场钩子与结尾标语是双语烧录版式；对白/旁白 12 条为软字幕。若平台需要全片硬字幕，可由现有帧序列 + SRT 另出中/英各一硬字幕版（待 lead 定）。

## 诚实披露（详见逐镜表）

- 所有实机镜头为存档模板注入 + `window.__scene` 脚本布景/自动点击；片内标「存档布景」，表中逐镜列出具体调用。
- 上采样：横版 3D 960×540→1920×1080；竖版实机 630×1120→1080×1920；横版 B2 插画 1280×720→1920×1080；竖版 B2 虚化铺底 1280×720→1080×1920 放大裁切。均已在片内角标与表中注明。
- 只展示一个结局页（大限·雷），不列 12 结局。

## 待 lead 定

1. 片尾 CTA 现为「网页试玩现已开放 · v0.4.0」；若 1.0-rc/正式发售页上线，需替换版本号/CTA 并补拍 1.0 画面。
2. 可选 15s 竖版是否需要另剪（当前未做）。
3. 是否需要全片硬字幕版（zh / en 各一）或更高画质母版（当前 ≤40MB 规格）。
