# 音效试听页清单与本地打开方式（docs/review/audio-audition/）

## 打开方式

- 直接打开（无需服务器）：用浏览器打开 `docs/review/audio-audition/index.html`（例如 `xdg-open docs/review/audio-audition/index.html`，地址为 `file:///…/xiuxian-assist/docs/review/audio-audition/index.html`）。页面实测 36/36 音频可加载、可播放（见 `audition-browser.json`）。
- 或本地静态服务：在仓库根执行 `python3 -m http.server 8080`，浏览 `http://127.0.0.1:8080/docs/review/audio-audition/index.html`。
- 试听后勾选每条的 A/B/C；可导出 CSV / Markdown / JSON；选择保存在浏览器 `localStorage`（键 `lingxu.audio-audition.choices.v1`）。**未选中的候选不得上线**，当前线上仍为旧 WebAudio 合成兜底。

- 说明与空表：`docs/review/audio-audition/choices.md`、`docs/review/audio-audition/audio/README.md`；元数据：`docs/review/audio-audition/audio/metadata.json`。

## 清单（12 类 / 36 个候选）

| # | 音效ID | 名称 | 触发 | 候选 A | 候选 B | 候选 C |
|---:|---|---|---|---|---|---|
| 1 | `01-click-confirm` | 点击 / 确认 | 菜单点击、选项确认、按钮反馈 | A `audio/01-click-confirm-A.mp3` · 木鱼轻点 · 0.42s / -18.0 LUFS / peak -1.4 dBFS | B `audio/01-click-confirm-B.mp3` · 竹片 + 纸 · 0.42s / -18.0 LUFS / peak -1.2 dBFS | C `audio/01-click-confirm-C.mp3` · 小铜磬 · 0.42s / -18.0 LUFS / peak -3.0 dBFS |
| 2 | `02-upgrade` | 升级 | 属性提升、技能升级、年度成长结算 | A `audio/02-upgrade-A.mp3` · 木琴上行 · 0.54s / -18.0 LUFS / peak -6.8 dBFS | B `audio/02-upgrade-B.mp3` · 铜磬上行 · 0.54s / -18.0 LUFS / peak -7.2 dBFS | C `audio/02-upgrade-C.mp3` · 石磬 + 竹 · 0.54s / -18.0 LUFS / peak -8.0 dBFS |
| 3 | `03-evolve` | 进化 | 突破形态、进阶、重大蜕变 | A `audio/03-evolve-A.mp3` · 竹木三连 · 0.6s / -18.0 LUFS / peak -7.7 dBFS | B `audio/03-evolve-B.mp3` · 铜磬三连 + 风 · 0.6s / -18.0 LUFS / peak -8.3 dBFS | C `audio/03-evolve-C.mp3` · 石磬三连 · 0.6s / -18.0 LUFS / peak -7.4 dBFS |
| 4 | `04-hit` | 受击 | 角色受伤、被命中、斗法吃招 | A `audio/04-hit-A.mp3` · 木头闷响 · 0.42s / -18.0 LUFS / peak -3.1 dBFS | B `audio/04-hit-B.mp3` · 石头闷撞 · 0.42s / -18.0 LUFS / peak -4.8 dBFS | C `audio/04-hit-C.mp3` · 木 + 铜混合 · 0.42s / -18.0 LUFS / peak -3.9 dBFS |
| 5 | `05-death` | 死亡 | 大限、身死、斗法败北 | A `audio/05-death-A.mp3` · 低沉石音 · 0.6s / -18.0 LUFS / peak -4.2 dBFS | B `audio/05-death-B.mp3` · 木音下行 · 0.6s / -18.0 LUFS / peak -4.8 dBFS | C `audio/05-death-C.mp3` · 低铜钟收束 · 0.6s / -18.0 LUFS / peak -7.1 dBFS |
| 6 | `06-pickup` | 拾取 | 拾取道具、灵石、残页、战利品 | A `audio/06-pickup-A.mp3` · 木片轻挑 · 0.4s / -18.0 LUFS / peak -6.3 dBFS | B `audio/06-pickup-B.mp3` · 竹筒两响 · 0.4s / -18.0 LUFS / peak -6.0 dBFS | C `audio/06-pickup-C.mp3` · 铜钱入袋 · 0.4s / -18.0 LUFS / peak -6.6 dBFS |
| 7 | `07-cannon` | 炮击 | 炮击、重法术、远程爆发 | A `audio/07-cannon-A.mp3` · 石炮闷响 · 0.52s / -18.0 LUFS / peak -3.6 dBFS | B `audio/07-cannon-B.mp3` · 木纸炮 · 0.52s / -18.0 LUFS / peak -2.6 dBFS | C `audio/07-cannon-C.mp3` · 铜炮膛音 · 0.52s / -18.0 LUFS / peak -3.6 dBFS |
| 8 | `08-impact` | 撞击 | 物体碰撞、落地、命中障碍 | A `audio/08-impact-A.mp3` · 木头撞击 · 0.4s / -18.0 LUFS / peak -3.2 dBFS | B `audio/08-impact-B.mp3` · 石块撞击 · 0.4s / -18.0 LUFS / peak -4.3 dBFS | C `audio/08-impact-C.mp3` · 纸木闷撞 · 0.4s / -18.0 LUFS / peak -2.7 dBFS |
| 9 | `09-boss-phase` | Boss 转阶段 | Boss 阶段切换、强敌登场 | A `audio/09-boss-phase-A.mp3` · 石鼓 + 低鸣 · 0.6s / -18.0 LUFS / peak -6.8 dBFS | B `audio/09-boss-phase-B.mp3` · 铜钟转阶段 · 0.6s / -18.0 LUFS / peak -6.7 dBFS | C `audio/09-boss-phase-C.mp3` · 木风低鸣 · 0.6s / -18.0 LUFS / peak -6.3 dBFS |
| 10 | `10-wave-combo` | 潮涌 / 连杀 | 连续击杀、潮涌波次、连击累积 | A `audio/10-wave-combo-A.mp3` · 木片四连 · 0.54s / -18.0 LUFS / peak -7.5 dBFS | B `audio/10-wave-combo-B.mp3` · 竹筒四连 · 0.54s / -18.0 LUFS / peak -5.7 dBFS | C `audio/10-wave-combo-C.mp3` · 铜铃四连 + 风 · 0.54s / -18.0 LUFS / peak -7.5 dBFS |
| 11 | `11-page-turn` | 翻页 | 命簿翻页、事件卡翻面、卷页展开 | A `audio/11-page-turn-A.mp3` · 单页纸 · 0.48s / -17.9 LUFS / peak -5.2 dBFS | B `audio/11-page-turn-B.mp3` · 双页翻动 · 0.48s / -18.0 LUFS / peak -7.0 dBFS | C `audio/11-page-turn-C.mp3` · 厚纸 + 木案 · 0.48s / -18.0 LUFS / peak -2.7 dBFS |
| 12 | `12-error` | 错误 | 操作失败、不可用、校验不通过 | A `audio/12-error-A.mp3` · 木鱼两下 · 0.44s / -18.0 LUFS / peak -7.2 dBFS | B `audio/12-error-B.mp3` · 石木两下 · 0.44s / -18.0 LUFS / peak -7.6 dBFS | C `audio/12-error-C.mp3` · 纸木两下 · 0.44s / -18.0 LUFS / peak -5.8 dBFS |

- 全部 36 个 MP3 位于 `docs/review/audio-audition/audio/`；生成器 `docs/review/audio-audition/tools/make_candidates.py`。
