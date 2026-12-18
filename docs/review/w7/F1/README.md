# W7-F1 复核证据索引

> 2026-12-19 · 交付分支 `deliver/W7-F1` · 基线 `lingxu/integration@2d1fa4f`
> 成片在 `deliver/W7-F1/`；逐镜表在本目录及 `deliver/W7-F1/` / `docs/packaging/trailer/`。

## 验证结论

- 成片时长 60.000s / 30fps / 1800 帧（横竖两版）；规格 1920×1080 与 1080×1920。
- 体积：横版 27,368,473 B、竖版 24,119,890 B，均 ≤ 40MB。
- 音轨：C1/C2/C3 真素材混合，60.000s，48kHz 立体声，-15.6 LUFS / TP -1.5 dBTP。
- 字幕：MP4 内嵌 `mov_text` 两条（`zho` default / `eng`），抽取结果与外置 SRT 完全一致（各 12 条）。
- 实机来源：线上 `https://xiuxian1-a10.pages.dev/`，当日页面 `v0.4.0`（见 `live_version_check.txt` + `live_title_check.png`），16 段录制 0 控制台报错（见 `recording_log.json`）。
- 结构自检：0–3.2s 山门主视觉+钩子；3.2s 斗法（<8s）；8–30s 玩法/场面；30–50s 角色/高光；50–54.4s 结局页；54.4–60s 标语+标题；无开场 logo；仅展示 1 个结局。

## 文件说明

| 文件 | 内容 |
|---|---|
| `sha256sums.txt` | 成片/SRT/封面 sha256 |
| `ffprobe_horizontal.txt` / `ffprobe_vertical.txt` | 完整 ffprobe 输出（流、时长、标签、字幕轨语言/default） |
| `ffprobe_*_compact.txt` | 精简规格摘要 |
| `subtitle_check.txt` | 双字幕轨抽取与 SRT 比对（H/V × zh/en） |
| `audio_check.txt` | 60s 混音响度/TP/LRA 与 BGM/SFX 编排 |
| `live_version_check.txt` | 线上版本核验（title/版本横幅/bundle/html sha256） |
| `live_title_check.png` | 线上标题页截图（v0.4.0） |
| `source_manifest.csv` | B1/B2/B3/C1/C2/C3 所用素材：分支、提交、路径、sha256、字节 |
| `raw_clips_manifest.csv` | 16 段原始录屏：viewport、URL、脚本动作、sha256、字节 |
| `recording_log.json` | Playwright 录制日志（时长、报错数=0） |
| `shotlist-1920x1080.md/.csv` | 横版逐镜时间码表 |
| `shotlist-1080x1920.md/.csv` | 竖版逐镜时间码表 |
| `contact_sheet_horizontal.jpg` / `contact_sheet_vertical.jpg` | 成片每镜中点拼图（带镜头号与时间码） |
| `subtitle_preview_{zh,en}_{horizontal,vertical}.jpg` | 软字幕效果预览（用 SRT 烧到成片帧上供目检，非成片本身） |
| `verification_notes.txt` | 验收项清单文本 |
| `tools/` | 复跑脚本：录制、裁切、帧渲染、混音、字幕生成 |
| `tools/make_evidence.py` | 本目录与 deliver 的打包脚本 |

## 诚实披露

- 实机镜头全部使用 localStorage 存档模板注入与 `window.__scene` 脚本布景（斗法/事件/命簿/破境/渡劫/结局）；逐镜表逐条列明调用与自动点击，成片左上角标「实机 v0.4.0 · 存档布景」。
- 低分辨率上采样：
  - 横版 3D 云游/后山 960×540→1920×1080（2.0× Lanczos，无 GPU）。
  - 竖版实机移动版式 630×1120→1080×1920（1.714× Lanczos）。
  - 横版 B2 插画 1280×720→1920×1080（1.5×）。
  - 竖版 B2 虚化铺底 1280×720→1080×1920（放大裁切），16:9 画框与立绘为缩小。
- B2/B3 为后期合成（非实机）；B1/B2/B3 素材来源分支提交见 `source_manifest.csv`。
- 只展示结局页「大限·雷」，未列其余 11 结局。
