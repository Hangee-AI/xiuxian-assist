# 灵墟 · R-23 D1 音效试听清单（Before / After 对照）

- 生成：`docs/review/audio-audition/tools/make_candidates.py`（2026-12-20）
- 规模：**24 类 / 72 条** = H4 `12` 类 / `36` 条（原样保留） + R-23 D1 新增 `12` 类 / `36` 条
- 格式：MP3 128 kbps / 44.1 kHz / mono；总字节 **720306 B**（703.4 KB）
- 时长口径：ffprobe 容器时长（含 MP3 编码尾部填充约 0.03–0.05 s）；H4 报告里的 0.42–0.60 s 为合成信号时长，H4 36 条文件本身未改动（sha256 一致）
- 响度：目标 **-18.0 LUFS**；实测 **-18.1 ~ -17.9 LUFS**；峰值 **-8.9 ~ -1.0 dBFS**（全部 ≤ −1.0 dBFS）
- 授权：项目原创程序化合成（numpy），无外部采样 / 录音 / 曲库；状态：候选、未上线，**未选中不得上线**
- 复现：`python3 docs/review/audio-audition/tools/make_candidates.py`

## 1. Before → After 对照（H4 12 类 → R-23 D1 24 类）

| # | 音效ID | 名称 | 来源 | 候选数 | 推荐 | 相对 H4 |
|---:|---|---|---|---:|---|---|
| 1 | `01-click-confirm` | 点击 / 确认 | H4 | 3 | A | 保留（H4 原文件） |
| 2 | `02-upgrade` | 升级 | H4 | 3 | A | 保留（H4 原文件） |
| 3 | `03-evolve` ★ | 进化 / 破境成功 | H4 | 3 | B | 保留（H4 原文件） |
| 4 | `04-hit` | 受击 | H4 | 3 | A | 保留（H4 原文件） |
| 5 | `05-death` | 死亡 | H4 | 3 | C | 保留（H4 原文件） |
| 6 | `06-pickup` | 拾取 | H4 | 3 | C | 保留（H4 原文件） |
| 7 | `07-cannon` | 炮击 | H4 | 3 | A | 保留（H4 原文件） |
| 8 | `08-impact` | 撞击 / 破坏 | H4 | 3 | A | 保留（H4 原文件） |
| 9 | `09-boss-phase` | Boss 转阶段 / 遇敌 | H4 | 3 | A | 保留（H4 原文件） |
| 10 | `10-wave-combo` | 潮涌 / 连杀 | H4 | 3 | A | 保留（H4 原文件） |
| 11 | `11-page-turn` | 翻页 | H4 | 3 | A | 保留（H4 原文件） |
| 12 | `12-error` | 错误 | H4 | 3 | A | 保留（H4 原文件） |
| 13 | `13-title-enter` | 标题进入 | R23-D1 | 3 | A | 新增 |
| 14 | `14-card-flip` ★ | 翻牌 | R23-D1 | 3 | A | 新增 |
| 15 | `15-brush-write` ★ | 落笔 | R23-D1 | 3 | A | 新增 |
| 16 | `16-seal-stamp` ★ | 盖印 / 回执 | R23-D1 | 3 | A | 新增 |
| 17 | `17-ledger-settle` ★ | 收账 / 账本结算 | R23-D1 | 3 | A | 新增 |
| 18 | `18-thunder` ★ | 雷劫落雷 | R23-D1 | 3 | A | 新增 |
| 19 | `19-sword-ring` ★ | 剑鸣 / 出剑 | R23-D1 | 3 | A | 新增 |
| 20 | `20-break-fail` ★ | 破境失败 | R23-D1 | 3 | A | 新增 |
| 21 | `21-skill` ★ | 云游技能 | R23-D1 | 3 | A | 新增 |
| 22 | `22-echo` | 回响 / 残页浮现 | R23-D1 | 3 | A | 新增 |
| 23 | `23-annual-action` | 年度行动反馈 | R23-D1 | 3 | A | 新增 |
| 24 | `24-lamp` | 后山观景 / 点灯 | R23-D1 | 3 | A | 新增 |

### H4 12 类保留清单（before）

| # | 音效ID | 名称 | 候选 A | 候选 B | 候选 C |
|---:|---|---|---|---|---|
| 1 | `01-click-confirm` | 点击 / 确认 | `01-click-confirm-A.mp3` 木鱼轻点 | `01-click-confirm-B.mp3` 竹片 + 纸 | `01-click-confirm-C.mp3` 小铜磬 |
| 2 | `02-upgrade` | 升级 | `02-upgrade-A.mp3` 木琴上行 | `02-upgrade-B.mp3` 铜磬上行 | `02-upgrade-C.mp3` 石磬 + 竹 |
| 3 | `03-evolve` | 进化 / 破境成功 | `03-evolve-A.mp3` 竹木三连 | `03-evolve-B.mp3` 铜磬三连 + 风 | `03-evolve-C.mp3` 石磬三连 |
| 4 | `04-hit` | 受击 | `04-hit-A.mp3` 木头闷响 | `04-hit-B.mp3` 石头闷撞 | `04-hit-C.mp3` 木 + 铜混合 |
| 5 | `05-death` | 死亡 | `05-death-A.mp3` 低沉石音 | `05-death-B.mp3` 木音下行 | `05-death-C.mp3` 低铜钟收束 |
| 6 | `06-pickup` | 拾取 | `06-pickup-A.mp3` 木片轻挑 | `06-pickup-B.mp3` 竹筒两响 | `06-pickup-C.mp3` 铜钱入袋 |
| 7 | `07-cannon` | 炮击 | `07-cannon-A.mp3` 石炮闷响 | `07-cannon-B.mp3` 木纸炮 | `07-cannon-C.mp3` 铜炮膛音 |
| 8 | `08-impact` | 撞击 / 破坏 | `08-impact-A.mp3` 木头撞击 | `08-impact-B.mp3` 石块撞击 | `08-impact-C.mp3` 纸木闷撞 |
| 9 | `09-boss-phase` | Boss 转阶段 / 遇敌 | `09-boss-phase-A.mp3` 石鼓 + 低鸣 | `09-boss-phase-B.mp3` 铜钟转阶段 | `09-boss-phase-C.mp3` 木风低鸣 |
| 10 | `10-wave-combo` | 潮涌 / 连杀 | `10-wave-combo-A.mp3` 木片四连 | `10-wave-combo-B.mp3` 竹筒四连 | `10-wave-combo-C.mp3` 铜铃四连 + 风 |
| 11 | `11-page-turn` | 翻页 | `11-page-turn-A.mp3` 单页纸 | `11-page-turn-B.mp3` 双页翻动 | `11-page-turn-C.mp3` 厚纸 + 木案 |
| 12 | `12-error` | 错误 | `12-error-A.mp3` 木鱼两下 | `12-error-B.mp3` 石木两下 | `12-error-C.mp3` 纸木两下 |

### 新增 12 类（after 补齐）

| # | 音效ID | 名称 | 触发 | 候选 A | 候选 B | 候选 C | 推荐 |
|---:|---|---|---|---|---|---|---|---|
| 13 | `13-title-enter` | 标题进入 | 标题进入、开场入世、首次进入灵墟 | `13-title-enter-A.mp3` 晨钟木磬 | `13-title-enter-B.mp3` 竹木小调 | `13-title-enter-C.mp3` 石门卷页 | A |
| 14 | `14-card-flip` ★ | 翻牌 | 事件卡/年度行动卡翻入、翻牌 | `14-card-flip-A.mp3` 纸牌翻面 | `14-card-flip-B.mp3` 竹片弹卡 | `14-card-flip-C.mp3` 厚纸落案 | A |
| 15 | `15-brush-write` ★ | 落笔 | 落笔抄录、把这一世抄下来、结局落笔 | `15-brush-write-A.mp3` 软毫落纸 | `15-brush-write-B.mp3` 枯笔轻扫 | `15-brush-write-C.mp3` 笔搁木案 | A |
| 16 | `16-seal-stamp` ★ | 盖印 / 回执 | 盖印、换章、回执、必见卡落章 | `16-seal-stamp-A.mp3` 石印落纸 | `16-seal-stamp-B.mp3` 木印落案 | `16-seal-stamp-C.mp3` 铜印落定 | A |
| 17 | `17-ledger-settle` ★ | 收账 / 账本结算 | 收账、账本结算、因果账动作成功 | `17-ledger-settle-A.mp3` 木牌合账 | `17-ledger-settle-B.mp3` 铜钱入匣 | `17-ledger-settle-C.mp3` 算盘木珠 | A |
| 18 | `18-thunder` ★ | 雷劫落雷 | 雷劫落雷、渡劫天雷、天象 | `18-thunder-A.mp3` 闷雷滚过 | `18-thunder-B.mp3` 裂木惊雷 | `18-thunder-C.mp3` 铜钟应雷 | A |
| 19 | `19-sword-ring` ★ | 剑鸣 / 出剑 | 剑鸣、出剑、剑冢拔剑 | `19-sword-ring-A.mp3` 铜剑轻鸣 | `19-sword-ring-B.mp3` 剑出鞘 | `19-sword-ring-C.mp3` 石上磨剑 | A |
| 20 | `20-break-fail` ★ | 破境失败 | 破境失败、冲关失手 | `20-break-fail-A.mp3` 闷石下沉 | `20-break-fail-B.mp3` 木琴断音 | `20-break-fail-C.mp3` 低铜哑钟 | A |
| 21 | `21-skill` ★ | 云游技能 | 云游五技（九剑/斩空诀/七十二剑/翻天印/万剑归一） | `21-skill-A.mp3` 九剑连鸣 | `21-skill-B.mp3` 斩空长锋 | `21-skill-C.mp3` 万剑齐落 | A |
| 22 | `22-echo` | 回响 / 残页浮现 | 回响、旧事回响、残页浮现 | `22-echo-A.mp3` 远钟双叠 | `22-echo-B.mp3` 残页轻浮 | `22-echo-C.mp3` 空谷木磬 | A |
| 23 | `23-annual-action` | 年度行动反馈 | 年度行动（静修/游历/访友/营生/探秘境/休养/破境） | `23-annual-action-A.mp3` 木鱼轻应 | `23-annual-action-B.mp3` 竹片扫过 | `23-annual-action-C.mp3` 石磬一记 | A |
| 24 | `24-lamp` | 后山观景 / 点灯 | 后山观景、点灯、灯火初亮 | `24-lamp-A.mp3` 灯火初亮 | `24-lamp-B.mp3` 纸灯笼 | `24-lamp-C.mp3` 石灯点亮 | A |

## 2. 完整清单（72 条：文件名 / 时长 / LUFS / 峰值 / 字节）

| # | 音效ID | 候选 | 风格 | 文件名 | 时长(s) | LUFS | 峰值(dBFS) | 字节 | 来源 | 推荐 |
|---:|---|---|---|---|---:|---:|---:|---:|---|---|
| 1 | `01-click-confirm` | A | 木鱼轻点 | `01-click-confirm-A.mp3` | 0.47 | -18.0 | -1.4 | 7984 | H4 | ✔ |
| 2 | `01-click-confirm` | B | 竹片 + 纸 | `01-click-confirm-B.mp3` | 0.47 | -18.0 | -1.2 | 7984 | H4 |  |
| 3 | `01-click-confirm` | C | 小铜磬 | `01-click-confirm-C.mp3` | 0.47 | -18.0 | -3.0 | 7984 | H4 |  |
| 4 | `02-upgrade` | A | 木琴上行 | `02-upgrade-A.mp3` | 0.57 | -18.0 | -6.8 | 9656 | H4 | ✔ |
| 5 | `02-upgrade` | B | 铜磬上行 | `02-upgrade-B.mp3` | 0.57 | -18.0 | -7.2 | 9656 | H4 |  |
| 6 | `02-upgrade` | C | 石磬 + 竹 | `02-upgrade-C.mp3` | 0.57 | -18.0 | -8.0 | 9656 | H4 |  |
| 7 | `03-evolve` | A | 竹木三连 | `03-evolve-A.mp3` | 0.63 | -18.0 | -7.7 | 10492 | H4 |  |
| 8 | `03-evolve` | B | 铜磬三连 + 风 | `03-evolve-B.mp3` | 0.63 | -18.0 | -8.3 | 10492 | H4 | ✔ |
| 9 | `03-evolve` | C | 石磬三连 | `03-evolve-C.mp3` | 0.63 | -18.0 | -7.4 | 10492 | H4 |  |
| 10 | `04-hit` | A | 木头闷响 | `04-hit-A.mp3` | 0.47 | -18.0 | -3.1 | 7984 | H4 | ✔ |
| 11 | `04-hit` | B | 石头闷撞 | `04-hit-B.mp3` | 0.47 | -18.0 | -4.8 | 7984 | H4 |  |
| 12 | `04-hit` | C | 木 + 铜混合 | `04-hit-C.mp3` | 0.47 | -18.0 | -3.9 | 7984 | H4 |  |
| 13 | `05-death` | A | 低沉石音 | `05-death-A.mp3` | 0.63 | -18.0 | -4.2 | 10492 | H4 |  |
| 14 | `05-death` | B | 木音下行 | `05-death-B.mp3` | 0.63 | -18.0 | -4.8 | 10492 | H4 |  |
| 15 | `05-death` | C | 低铜钟收束 | `05-death-C.mp3` | 0.63 | -18.0 | -7.1 | 10492 | H4 | ✔ |
| 16 | `06-pickup` | A | 木片轻挑 | `06-pickup-A.mp3` | 0.44 | -18.0 | -6.3 | 7566 | H4 |  |
| 17 | `06-pickup` | B | 竹筒两响 | `06-pickup-B.mp3` | 0.44 | -18.0 | -6.0 | 7566 | H4 |  |
| 18 | `06-pickup` | C | 铜钱入袋 | `06-pickup-C.mp3` | 0.44 | -18.0 | -6.6 | 7566 | H4 | ✔ |
| 19 | `07-cannon` | A | 石炮闷响 | `07-cannon-A.mp3` | 0.55 | -18.0 | -3.6 | 9238 | H4 | ✔ |
| 20 | `07-cannon` | B | 木纸炮 | `07-cannon-B.mp3` | 0.55 | -18.0 | -2.6 | 9238 | H4 |  |
| 21 | `07-cannon` | C | 铜炮膛音 | `07-cannon-C.mp3` | 0.55 | -18.0 | -3.6 | 9238 | H4 |  |
| 22 | `08-impact` | A | 木头撞击 | `08-impact-A.mp3` | 0.44 | -18.0 | -3.2 | 7566 | H4 | ✔ |
| 23 | `08-impact` | B | 石块撞击 | `08-impact-B.mp3` | 0.44 | -18.0 | -4.3 | 7566 | H4 |  |
| 24 | `08-impact` | C | 纸木闷撞 | `08-impact-C.mp3` | 0.44 | -18.0 | -2.7 | 7566 | H4 |  |
| 25 | `09-boss-phase` | A | 石鼓 + 低鸣 | `09-boss-phase-A.mp3` | 0.63 | -18.0 | -6.8 | 10492 | H4 | ✔ |
| 26 | `09-boss-phase` | B | 铜钟转阶段 | `09-boss-phase-B.mp3` | 0.63 | -18.0 | -6.7 | 10492 | H4 |  |
| 27 | `09-boss-phase` | C | 木风低鸣 | `09-boss-phase-C.mp3` | 0.63 | -18.0 | -6.3 | 10492 | H4 |  |
| 28 | `10-wave-combo` | A | 木片四连 | `10-wave-combo-A.mp3` | 0.57 | -18.0 | -7.5 | 9656 | H4 | ✔ |
| 29 | `10-wave-combo` | B | 竹筒四连 | `10-wave-combo-B.mp3` | 0.57 | -18.0 | -5.7 | 9656 | H4 |  |
| 30 | `10-wave-combo` | C | 铜铃四连 + 风 | `10-wave-combo-C.mp3` | 0.57 | -18.0 | -7.5 | 9656 | H4 |  |
| 31 | `11-page-turn` | A | 单页纸 | `11-page-turn-A.mp3` | 0.52 | -17.9 | -5.2 | 8820 | H4 | ✔ |
| 32 | `11-page-turn` | B | 双页翻动 | `11-page-turn-B.mp3` | 0.52 | -18.0 | -7.0 | 8820 | H4 |  |
| 33 | `11-page-turn` | C | 厚纸 + 木案 | `11-page-turn-C.mp3` | 0.52 | -18.0 | -2.7 | 8820 | H4 |  |
| 34 | `12-error` | A | 木鱼两下 | `12-error-A.mp3` | 0.47 | -18.0 | -7.2 | 7984 | H4 | ✔ |
| 35 | `12-error` | B | 石木两下 | `12-error-B.mp3` | 0.47 | -18.0 | -7.6 | 7984 | H4 |  |
| 36 | `12-error` | C | 纸木两下 | `12-error-C.mp3` | 0.47 | -18.0 | -5.8 | 7984 | H4 |  |
| 37 | `13-title-enter` | A | 晨钟木磬 | `13-title-enter-A.mp3` | 0.63 | -18.0 | -7.3 | 10492 | R23-D1 | ✔ |
| 38 | `13-title-enter` | B | 竹木小调 | `13-title-enter-B.mp3` | 0.63 | -18.0 | -8.5 | 10492 | R23-D1 |  |
| 39 | `13-title-enter` | C | 石门卷页 | `13-title-enter-C.mp3` | 0.63 | -18.0 | -6.3 | 10492 | R23-D1 |  |
| 40 | `14-card-flip` | A | 纸牌翻面 | `14-card-flip-A.mp3` | 0.50 | -18.0 | -4.8 | 8402 | R23-D1 | ✔ |
| 41 | `14-card-flip` | B | 竹片弹卡 | `14-card-flip-B.mp3` | 0.50 | -18.0 | -1.9 | 8402 | R23-D1 |  |
| 42 | `14-card-flip` | C | 厚纸落案 | `14-card-flip-C.mp3` | 0.50 | -18.0 | -3.6 | 8402 | R23-D1 |  |
| 43 | `15-brush-write` | A | 软毫落纸 | `15-brush-write-A.mp3` | 0.60 | -18.0 | -3.1 | 10074 | R23-D1 | ✔ |
| 44 | `15-brush-write` | B | 枯笔轻扫 | `15-brush-write-B.mp3` | 0.60 | -18.0 | -2.4 | 10074 | R23-D1 |  |
| 45 | `15-brush-write` | C | 笔搁木案 | `15-brush-write-C.mp3` | 0.60 | -18.0 | -4.4 | 10074 | R23-D1 |  |
| 46 | `16-seal-stamp` | A | 石印落纸 | `16-seal-stamp-A.mp3` | 0.50 | -18.0 | -4.8 | 8402 | R23-D1 | ✔ |
| 47 | `16-seal-stamp` | B | 木印落案 | `16-seal-stamp-B.mp3` | 0.50 | -18.0 | -2.7 | 8402 | R23-D1 |  |
| 48 | `16-seal-stamp` | C | 铜印落定 | `16-seal-stamp-C.mp3` | 0.50 | -18.0 | -6.2 | 8402 | R23-D1 |  |
| 49 | `17-ledger-settle` | A | 木牌合账 | `17-ledger-settle-A.mp3` | 0.63 | -18.0 | -5.9 | 10492 | R23-D1 | ✔ |
| 50 | `17-ledger-settle` | B | 铜钱入匣 | `17-ledger-settle-B.mp3` | 0.63 | -18.0 | -7.7 | 10492 | R23-D1 |  |
| 51 | `17-ledger-settle` | C | 算盘木珠 | `17-ledger-settle-C.mp3` | 0.63 | -18.0 | -6.6 | 10492 | R23-D1 |  |
| 52 | `18-thunder` | A | 闷雷滚过 | `18-thunder-A.mp3` | 1.23 | -18.0 | -1.9 | 20105 | R23-D1 | ✔ |
| 53 | `18-thunder` | B | 裂木惊雷 | `18-thunder-B.mp3` | 1.23 | -18.0 | -4.8 | 20105 | R23-D1 |  |
| 54 | `18-thunder` | C | 铜钟应雷 | `18-thunder-C.mp3` | 1.23 | -18.0 | -3.8 | 20105 | R23-D1 |  |
| 55 | `19-sword-ring` | A | 铜剑轻鸣 | `19-sword-ring-A.mp3` | 0.60 | -18.0 | -6.8 | 10074 | R23-D1 | ✔ |
| 56 | `19-sword-ring` | B | 剑出鞘 | `19-sword-ring-B.mp3` | 0.60 | -18.0 | -7.1 | 10074 | R23-D1 |  |
| 57 | `19-sword-ring` | C | 石上磨剑 | `19-sword-ring-C.mp3` | 0.60 | -18.0 | -8.2 | 10074 | R23-D1 |  |
| 58 | `20-break-fail` | A | 闷石下沉 | `20-break-fail-A.mp3` | 0.81 | -18.0 | -5.1 | 13417 | R23-D1 | ✔ |
| 59 | `20-break-fail` | B | 木琴断音 | `20-break-fail-B.mp3` | 0.81 | -18.0 | -6.6 | 13417 | R23-D1 |  |
| 60 | `20-break-fail` | C | 低铜哑钟 | `20-break-fail-C.mp3` | 0.81 | -18.0 | -5.1 | 13417 | R23-D1 |  |
| 61 | `21-skill` | A | 九剑连鸣 | `21-skill-A.mp3` | 0.63 | -18.0 | -6.9 | 10492 | R23-D1 | ✔ |
| 62 | `21-skill` | B | 斩空长锋 | `21-skill-B.mp3` | 0.63 | -18.0 | -3.2 | 10492 | R23-D1 |  |
| 63 | `21-skill` | C | 万剑齐落 | `21-skill-C.mp3` | 0.63 | -18.0 | -6.4 | 10492 | R23-D1 |  |
| 64 | `22-echo` | A | 远钟双叠 | `22-echo-A.mp3` | 0.63 | -18.0 | -8.9 | 10492 | R23-D1 | ✔ |
| 65 | `22-echo` | B | 残页轻浮 | `22-echo-B.mp3` | 0.63 | -18.0 | -6.6 | 10492 | R23-D1 |  |
| 66 | `22-echo` | C | 空谷木磬 | `22-echo-C.mp3` | 0.63 | -18.0 | -5.0 | 10492 | R23-D1 |  |
| 67 | `23-annual-action` | A | 木鱼轻应 | `23-annual-action-A.mp3` | 0.55 | -18.0 | -5.6 | 9238 | R23-D1 | ✔ |
| 68 | `23-annual-action` | B | 竹片扫过 | `23-annual-action-B.mp3` | 0.55 | -18.1 | -1.0 | 9238 | R23-D1 |  |
| 69 | `23-annual-action` | C | 石磬一记 | `23-annual-action-C.mp3` | 0.55 | -18.0 | -3.9 | 9238 | R23-D1 |  |
| 70 | `24-lamp` | A | 灯火初亮 | `24-lamp-A.mp3` | 0.63 | -18.0 | -5.1 | 10492 | R23-D1 | ✔ |
| 71 | `24-lamp` | B | 纸灯笼 | `24-lamp-B.mp3` | 0.63 | -18.0 | -7.6 | 10492 | R23-D1 |  |
| 72 | `24-lamp` | C | 石灯点亮 | `24-lamp-C.mp3` | 0.63 | -18.0 | -7.6 | 10492 | R23-D1 |  |

## 3. 自动化实测

- 播放验证（浏览器真实 `audio.play()` 逐条 72/72）：`docs/review/r23/D1/audition-browser.json`
- H4 36 条原样保留（sha256 前后一致）：`docs/review/r23/D1/h4-sha256-before.txt` / `h4-sha256-after.txt`
- 离线检查（页面无外链 / 无 CDN）：`docs/review/r23/D1/offline-check.txt`
