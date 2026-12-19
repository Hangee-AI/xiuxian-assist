# 音频目录说明（R-21 H4 音效试听候选）

- 目录：`docs/review/audio-audition/audio/`
- 文件：12 条关键音效 × 3 个候选 = 36 个 MP3；命名 `<序号>-<类别>-<A|B|C>.mp3`
- 格式：MP3 128 kbps / 44.1 kHz / 单声道（`ffmpeg libmp3lame` 编码）
- 时长：全部 ≤ 0.60 s（短、暖、无长尾）；响度目标约 −18 LUFS，峰值 ≤ −1 dBFS
- 音色：木质 / 纸 / 铜 / 石 / 风；无电子蜂鸣、无刺耳高频（统一低通 + 轻饱和 + 极短尾音）
- 授权：全部为项目原创程序化合成（`tools/make_candidates.py`，numpy），无外部采样 / 录音 / 曲库 / AI 音乐
- 状态：**候选，未上线**；用户逐条选定前不得接入 `src/audio.js`；当前线上使用旧 WebAudio 合成兜底
- 复跑：`python3 docs/review/audio-audition/tools/make_candidates.py`（固定随机种子 20261219）
- 元数据：`metadata.json`（每条时长 / LUFS / RMS / 峰值 / 字节数）

## 逐条清单

| 音效 | A | B | C |
|---|---|---|---|
| 点击 / 确认 | `01-click-confirm-A.mp3` 木鱼轻点（0.42s / -18.0 LUFS） | `01-click-confirm-B.mp3` 竹片 + 纸（0.42s / -18.0 LUFS） | `01-click-confirm-C.mp3` 小铜磬（0.42s / -18.0 LUFS） |
| 升级 | `02-upgrade-A.mp3` 木琴上行（0.54s / -18.0 LUFS） | `02-upgrade-B.mp3` 铜磬上行（0.54s / -18.0 LUFS） | `02-upgrade-C.mp3` 石磬 + 竹（0.54s / -18.0 LUFS） |
| 进化 | `03-evolve-A.mp3` 竹木三连（0.6s / -18.0 LUFS） | `03-evolve-B.mp3` 铜磬三连 + 风（0.6s / -18.0 LUFS） | `03-evolve-C.mp3` 石磬三连（0.6s / -18.0 LUFS） |
| 受击 | `04-hit-A.mp3` 木头闷响（0.42s / -18.0 LUFS） | `04-hit-B.mp3` 石头闷撞（0.42s / -18.0 LUFS） | `04-hit-C.mp3` 木 + 铜混合（0.42s / -18.0 LUFS） |
| 死亡 | `05-death-A.mp3` 低沉石音（0.6s / -18.0 LUFS） | `05-death-B.mp3` 木音下行（0.6s / -18.0 LUFS） | `05-death-C.mp3` 低铜钟收束（0.6s / -18.0 LUFS） |
| 拾取 | `06-pickup-A.mp3` 木片轻挑（0.4s / -18.0 LUFS） | `06-pickup-B.mp3` 竹筒两响（0.4s / -18.0 LUFS） | `06-pickup-C.mp3` 铜钱入袋（0.4s / -18.0 LUFS） |
| 炮击 | `07-cannon-A.mp3` 石炮闷响（0.52s / -18.0 LUFS） | `07-cannon-B.mp3` 木纸炮（0.52s / -18.0 LUFS） | `07-cannon-C.mp3` 铜炮膛音（0.52s / -18.0 LUFS） |
| 撞击 | `08-impact-A.mp3` 木头撞击（0.4s / -18.0 LUFS） | `08-impact-B.mp3` 石块撞击（0.4s / -18.0 LUFS） | `08-impact-C.mp3` 纸木闷撞（0.4s / -18.0 LUFS） |
| Boss 转阶段 | `09-boss-phase-A.mp3` 石鼓 + 低鸣（0.6s / -18.0 LUFS） | `09-boss-phase-B.mp3` 铜钟转阶段（0.6s / -18.0 LUFS） | `09-boss-phase-C.mp3` 木风低鸣（0.6s / -18.0 LUFS） |
| 潮涌 / 连杀 | `10-wave-combo-A.mp3` 木片四连（0.54s / -18.0 LUFS） | `10-wave-combo-B.mp3` 竹筒四连（0.54s / -18.0 LUFS） | `10-wave-combo-C.mp3` 铜铃四连 + 风（0.54s / -18.0 LUFS） |
| 翻页 | `11-page-turn-A.mp3` 单页纸（0.48s / -17.9 LUFS） | `11-page-turn-B.mp3` 双页翻动（0.48s / -18.0 LUFS） | `11-page-turn-C.mp3` 厚纸 + 木案（0.48s / -18.0 LUFS） |
| 错误 | `12-error-A.mp3` 木鱼两下（0.44s / -18.0 LUFS） | `12-error-B.mp3` 石木两下（0.44s / -18.0 LUFS） | `12-error-C.mp3` 纸木两下（0.44s / -18.0 LUFS） |
