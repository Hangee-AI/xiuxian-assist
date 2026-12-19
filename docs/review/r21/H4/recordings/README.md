# R-21 H4 · 四段 BGM 录屏说明

- `01-title-16s.mp4`：主菜单 title（旧日常曲 bgm-1..6，本次落到 bgm-6.mp3）
- `02-main-16s.mp4`：场景 main（旧日常曲，本次落到 bgm-6.mp3）
- `03-battle-16s.mp4`：战斗/渡劫 tribulation（battle.mp3）
- `04-ending-16s.mp4`：结局 ending（ending.mp3）

**采集说明（不实报）**：本机为无头环境，没有声卡输出，Playwright 录屏本身不含音轨。
视频画面为 `bgm-test.html` 实时状态（track / rms / peak / voices）；
音轨是把该段页面实际播放的同一首旧 BGM mp3 用 ffmpeg mux 进 mp4（各 16s）。
`recordings.json` 记录每段实测 track / rms / peak / active_voices（均 ≤1，无叠音，peak < 1 无爆音）。
真实声卡试听建议 lead 在本地复验。
