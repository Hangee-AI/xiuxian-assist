# 音频目录说明（R-23 D1 音效试听候选）

- 目录：`docs/review/audio-audition/audio/`
- 文件：**24 类 × 3 候选 = 72 个 MP3**；命名 `<序号>-<类别>-<A|B|C>.mp3`
- 来源：H4 的 12 类 / 36 个 MP3 **原样保留**（不覆盖、不删除）；R-23 D1 新增 12 类 / 36 个 MP3
- 格式：MP3 128 kbps / 44.1 kHz / 单声道（`ffmpeg libmp3lame` 编码）
- 时长：合成信号 ≤ 0.60 s（雷劫 `18-thunder` 1.20 s、破境失败 `20-break-fail` 0.78 s 为规则允许的例外）；清单/页面标注为 ffprobe 容器时长（含 MP3 尾部填充约 0.03–0.05 s）
- 响度：全部候选按 −18.0 LUFS 归一（实测见 `metadata.json` / `MANIFEST.md`），峰值 ≤ −1.0 dBFS
- 音色：木质 / 纸 / 铜 / 石 / 风；无电子蜂鸣、无刺耳高频（统一低通 + 轻饱和 + 极短尾音）
- 授权：全部为项目原创程序化合成（`tools/make_candidates.py`，numpy），无外部采样 / 录音 / 曲库 / AI 音乐
- 状态：**候选，未上线**；用户逐条选定前不得接入 `src/audio.js`；当前线上使用旧 WebAudio 合成兜底
- 复跑：`python3 docs/review/audio-audition/tools/make_candidates.py`（固定随机种子 20261219；只重生成 R23-D1 新增 12 类，H4 36 条只测量不重写）
- 元数据：`metadata.json`（每条时长 / LUFS / RMS / 峰值 / 字节数 / 推荐）；清单：`../MANIFEST.md`

## 逐条清单（24 类 / 72 条）

| # | 音效 | 来源 | A | B | C | 推荐 |
|---:|---|---|---|---|---|---|
| 1 | 点击 / 确认 | H4 | `01-click-confirm-A.mp3` 木鱼轻点（0.47s / -18.0 LUFS / 7984 B） | `01-click-confirm-B.mp3` 竹片 + 纸（0.47s / -18.0 LUFS / 7984 B） | `01-click-confirm-C.mp3` 小铜磬（0.47s / -18.0 LUFS / 7984 B） | A |
| 2 | 升级 | H4 | `02-upgrade-A.mp3` 木琴上行（0.575s / -18.0 LUFS / 9656 B） | `02-upgrade-B.mp3` 铜磬上行（0.575s / -18.0 LUFS / 9656 B） | `02-upgrade-C.mp3` 石磬 + 竹（0.575s / -18.0 LUFS / 9656 B） | A |
| 3 | 进化 / 破境成功 ★ | H4 | `03-evolve-A.mp3` 竹木三连（0.627s / -18.0 LUFS / 10492 B） | `03-evolve-B.mp3` 铜磬三连 + 风（0.627s / -18.0 LUFS / 10492 B） | `03-evolve-C.mp3` 石磬三连（0.627s / -18.0 LUFS / 10492 B） | B |
| 4 | 受击 | H4 | `04-hit-A.mp3` 木头闷响（0.47s / -18.0 LUFS / 7984 B） | `04-hit-B.mp3` 石头闷撞（0.47s / -18.0 LUFS / 7984 B） | `04-hit-C.mp3` 木 + 铜混合（0.47s / -18.0 LUFS / 7984 B） | A |
| 5 | 死亡 | H4 | `05-death-A.mp3` 低沉石音（0.627s / -18.0 LUFS / 10492 B） | `05-death-B.mp3` 木音下行（0.627s / -18.0 LUFS / 10492 B） | `05-death-C.mp3` 低铜钟收束（0.627s / -18.0 LUFS / 10492 B） | C |
| 6 | 拾取 | H4 | `06-pickup-A.mp3` 木片轻挑（0.444s / -18.0 LUFS / 7566 B） | `06-pickup-B.mp3` 竹筒两响（0.444s / -18.0 LUFS / 7566 B） | `06-pickup-C.mp3` 铜钱入袋（0.444s / -18.0 LUFS / 7566 B） | C |
| 7 | 炮击 | H4 | `07-cannon-A.mp3` 石炮闷响（0.549s / -18.0 LUFS / 9238 B） | `07-cannon-B.mp3` 木纸炮（0.549s / -18.0 LUFS / 9238 B） | `07-cannon-C.mp3` 铜炮膛音（0.549s / -18.0 LUFS / 9238 B） | A |
| 8 | 撞击 / 破坏 | H4 | `08-impact-A.mp3` 木头撞击（0.444s / -18.0 LUFS / 7566 B） | `08-impact-B.mp3` 石块撞击（0.444s / -18.0 LUFS / 7566 B） | `08-impact-C.mp3` 纸木闷撞（0.444s / -18.0 LUFS / 7566 B） | A |
| 9 | Boss 转阶段 / 遇敌 | H4 | `09-boss-phase-A.mp3` 石鼓 + 低鸣（0.627s / -18.0 LUFS / 10492 B） | `09-boss-phase-B.mp3` 铜钟转阶段（0.627s / -18.0 LUFS / 10492 B） | `09-boss-phase-C.mp3` 木风低鸣（0.627s / -18.0 LUFS / 10492 B） | A |
| 10 | 潮涌 / 连杀 | H4 | `10-wave-combo-A.mp3` 木片四连（0.575s / -18.0 LUFS / 9656 B） | `10-wave-combo-B.mp3` 竹筒四连（0.575s / -18.0 LUFS / 9656 B） | `10-wave-combo-C.mp3` 铜铃四连 + 风（0.575s / -18.0 LUFS / 9656 B） | A |
| 11 | 翻页 | H4 | `11-page-turn-A.mp3` 单页纸（0.522s / -17.9 LUFS / 8820 B） | `11-page-turn-B.mp3` 双页翻动（0.522s / -18.0 LUFS / 8820 B） | `11-page-turn-C.mp3` 厚纸 + 木案（0.522s / -18.0 LUFS / 8820 B） | A |
| 12 | 错误 | H4 | `12-error-A.mp3` 木鱼两下（0.47s / -18.0 LUFS / 7984 B） | `12-error-B.mp3` 石木两下（0.47s / -18.0 LUFS / 7984 B） | `12-error-C.mp3` 纸木两下（0.47s / -18.0 LUFS / 7984 B） | A |
| 13 | 标题进入 | R23-D1 | `13-title-enter-A.mp3` 晨钟木磬（0.627s / -18.0 LUFS / 10492 B） | `13-title-enter-B.mp3` 竹木小调（0.627s / -18.0 LUFS / 10492 B） | `13-title-enter-C.mp3` 石门卷页（0.627s / -18.0 LUFS / 10492 B） | A |
| 14 | 翻牌 ★ | R23-D1 | `14-card-flip-A.mp3` 纸牌翻面（0.496s / -18.0 LUFS / 8402 B） | `14-card-flip-B.mp3` 竹片弹卡（0.496s / -18.0 LUFS / 8402 B） | `14-card-flip-C.mp3` 厚纸落案（0.496s / -18.0 LUFS / 8402 B） | A |
| 15 | 落笔 ★ | R23-D1 | `15-brush-write-A.mp3` 软毫落纸（0.601s / -18.0 LUFS / 10074 B） | `15-brush-write-B.mp3` 枯笔轻扫（0.601s / -18.0 LUFS / 10074 B） | `15-brush-write-C.mp3` 笔搁木案（0.601s / -18.0 LUFS / 10074 B） | A |
| 16 | 盖印 / 回执 ★ | R23-D1 | `16-seal-stamp-A.mp3` 石印落纸（0.496s / -18.0 LUFS / 8402 B） | `16-seal-stamp-B.mp3` 木印落案（0.496s / -18.0 LUFS / 8402 B） | `16-seal-stamp-C.mp3` 铜印落定（0.496s / -18.0 LUFS / 8402 B） | A |
| 17 | 收账 / 账本结算 ★ | R23-D1 | `17-ledger-settle-A.mp3` 木牌合账（0.627s / -18.0 LUFS / 10492 B） | `17-ledger-settle-B.mp3` 铜钱入匣（0.627s / -18.0 LUFS / 10492 B） | `17-ledger-settle-C.mp3` 算盘木珠（0.627s / -18.0 LUFS / 10492 B） | A |
| 18 | 雷劫落雷 ★ | R23-D1 | `18-thunder-A.mp3` 闷雷滚过（1.228s / -18.0 LUFS / 20105 B） | `18-thunder-B.mp3` 裂木惊雷（1.228s / -18.0 LUFS / 20105 B） | `18-thunder-C.mp3` 铜钟应雷（1.228s / -18.0 LUFS / 20105 B） | A |
| 19 | 剑鸣 / 出剑 ★ | R23-D1 | `19-sword-ring-A.mp3` 铜剑轻鸣（0.601s / -18.0 LUFS / 10074 B） | `19-sword-ring-B.mp3` 剑出鞘（0.601s / -18.0 LUFS / 10074 B） | `19-sword-ring-C.mp3` 石上磨剑（0.601s / -18.0 LUFS / 10074 B） | A |
| 20 | 破境失败 ★ | R23-D1 | `20-break-fail-A.mp3` 闷石下沉（0.81s / -18.0 LUFS / 13417 B） | `20-break-fail-B.mp3` 木琴断音（0.81s / -18.0 LUFS / 13417 B） | `20-break-fail-C.mp3` 低铜哑钟（0.81s / -18.0 LUFS / 13417 B） | A |
| 21 | 云游技能 ★ | R23-D1 | `21-skill-A.mp3` 九剑连鸣（0.627s / -18.0 LUFS / 10492 B） | `21-skill-B.mp3` 斩空长锋（0.627s / -18.0 LUFS / 10492 B） | `21-skill-C.mp3` 万剑齐落（0.627s / -18.0 LUFS / 10492 B） | A |
| 22 | 回响 / 残页浮现 | R23-D1 | `22-echo-A.mp3` 远钟双叠（0.627s / -18.0 LUFS / 10492 B） | `22-echo-B.mp3` 残页轻浮（0.627s / -18.0 LUFS / 10492 B） | `22-echo-C.mp3` 空谷木磬（0.627s / -18.0 LUFS / 10492 B） | A |
| 23 | 年度行动反馈 | R23-D1 | `23-annual-action-A.mp3` 木鱼轻应（0.549s / -18.0 LUFS / 9238 B） | `23-annual-action-B.mp3` 竹片扫过（0.549s / -18.1 LUFS / 9238 B） | `23-annual-action-C.mp3` 石磬一记（0.549s / -18.0 LUFS / 9238 B） | A |
| 24 | 后山观景 / 点灯 | R23-D1 | `24-lamp-A.mp3` 灯火初亮（0.627s / -18.0 LUFS / 10492 B） | `24-lamp-B.mp3` 纸灯笼（0.627s / -18.0 LUFS / 10492 B） | `24-lamp-C.mp3` 石灯点亮（0.627s / -18.0 LUFS / 10492 B） | A |
