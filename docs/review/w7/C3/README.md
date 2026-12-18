# W7-C3 证据包 · 关键音效 24 条

> 基线 `lingxu/integration @ 2d1fa4f` · 交付分支 `deliver/W7-C3` · 卡面 `docs/handoff/DISPATCH_W7_BRILLIANT.md` W7-C3
> 资产：`public/assets/voice/sfx/sfx-*.ogg`（24 条；与既有 CC0 `chest_open.mp3` 并存）
> 生成：`scripts/make-sfx-w7c3.py` · 实测：`scripts/measure-sfx-w7c3.py` · 浏览器实测：`docs/review/w7/C3/tools/test-live.py`

## 文件清单

| 路径 | 内容 |
|---|---|
| `measure.json` | 24 条逐条实测：时长、采样峰值、真峰、LUFS、RMS、削波样本、大小、sha256、checks |
| `ebur128.txt` | 24 条 ffmpeg `ebur128=peak=true` 原始输出 |
| `audio/` | 24 条 Ogg 逐字节副本（与 `public/assets/voice/sfx/` 一致） |
| `waveforms/` | 24 张 480×96 波形图 |
| `generation.json` | 生成器输出（key/文件/字节/响度/真峰） |
| `verify-rights-ledger.json` | `node scripts/verify-rights-ledger.mjs` 输出（154/154，一致率 100%） |
| `live-report.json` | 浏览器实测：13 个主游戏触发点 + 7 个云游触发点 + 降级回退；0 console error |
| `live/*.png` | 实测截图（1440×900；01–13 主游戏、19–20 云游、21 降级） |
| `tools/test-live.py` | Playwright 实测脚本（自动起本地静态服务） |
| `LICENSE.md` | 来源、原创边界、权利归属、构建期工具条款 |

## 逐条实测（完整字段见 `measure.json`）

| # | key | 文件 | 用途 | 时长 | 响度 | 真峰 | 采样峰值 | 削波 | 字节 |
|---:|---|---|---|---:|---:|---:|---:|---:|---:|
| 1 | `btn` | `sfx-btn-click.ogg` | 按钮轻点 | 0.50 s | −16.0 LUFS | −2.1 dBTP | 0.783 | 0 | 6,645 |
| 2 | `card_flip` | `sfx-card-flip.ogg` | 翻牌/事件卡落入 | 0.58 s | −16.0 LUFS | −3.1 dBTP | 0.698 | 0 | 7,229 |
| 3 | `paper_page` | `sfx-paper-page.ogg` | 纸页/命簿翻动 | 0.62 s | −16.0 LUFS | −1.5 dBTP | 0.842 | 0 | 8,564 |
| 4 | `brush_write` | `sfx-brush-write.ogg` | 落笔/抄录命世 | 0.70 s | −16.1 LUFS | −2.8 dBTP | 0.727 | 0 | 8,436 |
| 5 | `seal_stamp` | `sfx-seal-stamp.ogg` | 盖印/换章/必见卡 | 0.72 s | −16.0 LUFS | −1.9 dBTP | 0.804 | 0 | 6,113 |
| 6 | `ledger_settle` | `sfx-ledger-settle.ogg` | 账本结算 | 1.02 s | −16.0 LUFS | −2.7 dBTP | 0.733 | 0 | 9,023 |
| 7 | `echo` | `sfx-echo.ogg` | 回响/旧事回响卡 | 1.65 s | −15.9 LUFS | −5.6 dBTP | 0.523 | 0 | 11,678 |
| 8 | `break_ok` | `sfx-break-ok.ogg` | 破境成 | 1.42 s | −16.0 LUFS | −3.8 dBTP | 0.643 | 0 | 14,395 |
| 9 | `break_fail` | `sfx-break-fail.ogg` | 破境败 | 1.25 s | −16.0 LUFS | −2.5 dBTP | 0.752 | 0 | 8,383 |
| 10 | `trib_thunder` | `sfx-thunder.ogg` | 雷劫/渡劫落雷 | 1.85 s | −16.1 LUFS | −2.2 dBTP | 0.780 | 0 | 11,998 |
| 11 | `sword_ring` | `sfx-sword-ring.ogg` | 剑鸣/剑冢拔剑 | 1.25 s | −16.1 LUFS | −4.2 dBTP | 0.614 | 0 | 13,136 |
| 12 | `yj_nine` | `sfx-yj-nine.ogg` | 云游技能 1 九剑 | 0.74 s | −16.1 LUFS | −2.2 dBTP | 0.777 | 0 | 7,856 |
| 13 | `yj_slash` | `sfx-yj-slash.ogg` | 云游技能 2 斩空诀 | 0.84 s | −16.0 LUFS | −1.3 dBTP | 0.862 | 0 | 9,031 |
| 14 | `yj_rain` | `sfx-yj-rain.ogg` | 云游技能 3 七十二剑 | 1.45 s | −16.1 LUFS | −4.1 dBTP | 0.620 | 0 | 16,304 |
| 15 | `yj_seal` | `sfx-yj-seal.ogg` | 云游技能 4 翻天印 | 1.52 s | −16.0 LUFS | −3.5 dBTP | 0.670 | 0 | 12,221 |
| 16 | `yj_allsword` | `sfx-yj-allsword.ogg` | 云游技能 5 万剑归一 | 2.05 s | −16.0 LUFS | −3.2 dBTP | 0.688 | 0 | 16,536 |
| 17 | `yj_break` | `sfx-yj-break.ogg` | 破坏/可破坏物与巨构 | 0.92 s | −16.1 LUFS | −1.7 dBTP | 0.819 | 0 | 9,066 |
| 18 | `yj_pickup` | `sfx-yj-pickup.ogg` | 拾取/收集见闻光点 | 0.82 s | −16.0 LUFS | −4.7 dBTP | 0.583 | 0 | 8,701 |
| 19 | `yj_insight` | `sfx-yj-insight.ogg` | 见闻录展开 | 1.12 s | −16.0 LUFS | −5.2 dBTP | 0.551 | 0 | 11,190 |
| 20 | `ending_bell` | `sfx-ending-bell.ogg` | 结局钟/大限与离山 | 2.45 s | −16.1 LUFS | −3.9 dBTP | 0.637 | 0 | 12,299 |
| 21 | `talk_tick` | `sfx-talk-tick.ogg` | 人物说话「嗒」/闲聊 | 0.50 s | −16.1 LUFS | −1.7 dBTP | 0.826 | 0 | 5,669 |
| 22 | `alchemy_done` | `sfx-alchemy-done.ogg` | 成丹/制符成功 | 1.15 s | −15.9 LUFS | −5.2 dBTP | 0.551 | 0 | 11,785 |
| 23 | `fail` | `sfx-fail.ogg` | 失败/通用负向结算 | 0.95 s | −16.1 LUFS | −2.6 dBTP | 0.739 | 0 | 7,282 |
| 24 | `codex_open` | `sfx-codex-open.ogg` | 图鉴/百册开启 | 1.02 s | −16.0 LUFS | −4.8 dBTP | 0.572 | 0 | 10,811 |

- 合计 **244,351 B**（最小 5,669 B，最大 16,536 B，均 ≤ 60 KB/条）；全部 Ogg Vorbis q4 / 44.1 kHz / 单声道。
- 24/24 checks 全 `true`（size / LUFS / true_peak / sample_peak / clipping / duration / mono_44k）。

## 触发点 → 音效文件映射表

| 触发点 | 代码入口 | key → 文件 | 合成回退 |
|---|---|---|---|
| 按钮/菜单轻点 | `src/scenes.js` 全局按钮 click / 指引关闭；`src/main.js` | `click` → `sfx-btn-click.ogg` | `SOUND.click` |
| 翻牌/事件卡落入 | `showEventCard`、年度行动卡、行动卡 | `card_in` → `sfx-card-flip.ogg` | `SOUND.card_in` |
| 纸页/命簿翻动 | `openPanel('archive')`、命簿翻页、结局页按钮 | `archive`/`page` → `sfx-paper-page.ogg` | `SOUND.archive`/`SOUND.page` |
| 落笔/抄录命世 | 大限/离山「把这一世抄下来」 | `brush_write` → `sfx-brush-write.ogg` | `SOUND.brush_write` |
| 盖印/换章/必见卡 | `showEventCard` 的 `sig`/`chapterIntro`、精通/剑狱回山 | `seal` → `sfx-seal-stamp.ogg` | `SOUND.seal` |
| 账本结算 | 因果账「了结/以物抵/缓/推」成功 | `ledger_settle` → `sfx-ledger-settle.ogg` | `SOUND.ledger_settle` |
| 回响 | `showEventCard` 且 `card.echoYear` | `echo` → `sfx-echo.ogg` | `SOUND.echo` |
| 破境成 | `playBreak({ok:true})` | `break_ok` → `sfx-break-ok.ogg` | `SOUND.break_ok` |
| 破境败 | `playBreak({ok:false})` | `break_fail` → `sfx-break-fail.ogg` | `SOUND.break_fail` |
| 雷劫 | `playTrib` | `trib_thunder` → `sfx-thunder.ogg` | `SOUND.trib_thunder` |
| 剑鸣 | `playSwordReveal` | `sword_ring` → `sfx-sword-ring.ogg` | `SOUND.sword_ring` |
| 云游五技能 | `cast(id)` → `Sound.skill(id)` | `yj_nine/slash/rain/seal/allsword` → `sfx-yj-*.ogg` | `Sound.slash/rain/seal/thunder` |
| 破坏 | `applyEvents` break/crack → `Sound.breakObj` | `yj_break` → `sfx-yj-break.ogg` | `Sound.boom` |
| 拾取 | `collectPoint` → `Sound.pickup` | `yj_pickup` → `sfx-yj-pickup.ogg` | `Sound.collect` |
| 见闻 | `toggleJournal(true)` → `Sound.insight` | `yj_insight` → `sfx-yj-insight.ogg` | `Sound.chime` |
| 结局钟 | `showDeath` / `showDeparture` | `ending_bell` → `sfx-ending-bell.ogg` | `SOUND.ending_pass` |
| 人物说话「嗒」 | 人物面板「说说话」成功 | `talk_tick` → `sfx-talk-tick.ogg` | `SOUND.talk_tick` |
| 成丹/成符 | 炼丹/制符成功 | `alchemy_done` → `sfx-alchemy-done.ogg` | `SOUND.alchemy_done` |
| 失败 | 负向结算 / 检定失败 / 心魔答错 | `bad` → `sfx-fail.ogg` | `SOUND.bad` |
| 图鉴开启 | `openPanel('codex')` | `codex_open` → `sfx-codex-open.ogg` | `SOUND.codex_open` |

**同一事件只响一条**（本次整理）：
- 事件卡出现按类型四选一（回响 / 账本 / 盖印 / 翻牌），不叠加；
- 事件选项点击不再先播 `card_pick` 再播结果音，只播结果音（`bad`/`good`/`coin`/…）；
- 破境只播 `break_ok` / `break_fail`（去掉叠 `ascend` 与第二响）；渡劫只播一次 `trib_thunder`；拔剑只播一次 `sword_ring`；落印只播一次 `seal`；
- 面板内重绘不重播 `open`（`openPanel` 同 pid 重开静音）；
- 成丹去掉开炉起手音，只播 `alchemy_done`（失败只播 `alchemy_boom`）；
- 抄录命世按钮 `stopPropagation`，不再叠全局 `click`；
- 云游技能 5 各一条，施法内不再叠 `whoosh` / `impact`；破坏/拾取/见闻各一条。

## 逐条试听清单（人工耳听核对）

1. `btn`：短、轻、木质的「嗒」，不拖尾；连续点不刺耳。
2. `card_flip`：纸面翻起 + 木片轻落，比按钮长但仍是 UI 分量。
3. `paper_page`：干纸擦过的沙声，无金属味；与翻牌可区分。
4. `brush_write`：软笔锋擦纸，低而柔；不是点击。
5. `seal_stamp`：石/木重落的一下闷响，有「盖章」重量。
6. `ledger_settle`：木牌一合 + 铜钱一响 + 低铜钟，像账目两清。
7. `echo`：两声远钟叠影、长尾，旧事回望的空感。
8. `break_ok`：D–F#–A–D 上行五声拨弦 + 铜泛音，向上打开。
9. `break_fail`：闷石 + 下行长音，收住不爆。
10. `trib_thunder`：滚雷 + 裂响，低频厚、高频不刺。
11. `sword_ring`：高频铜泛音长颤 + 短刃风，清亮。
12. `yj_nine`：短促剑鸣 + 轻风，九剑快出。
13. `yj_slash`：宽频斩风 + 金属尾，比九剑更宽。
14. `yj_rain`：六连铜剑雨点，密而不糊。
15. `yj_seal`：深铜钟 + 石落，翻天印最沉之一。
16. `yj_allsword`：雷云 + 巨钟/石落 + 剑鸣，五技中最长最重。
17. `yj_break`：裂石 + 碎屑 + 短铜响，破坏物不是雷。
18. `yj_pickup`：D–A–D 上行铜铃 + 木点，拾取清亮。
19. `yj_insight`：卷页 + 铜磬 + 暖垫，见闻录展开。
20. `ending_bell`：D3/A3 深铜钟长尾，收束一世。
21. `talk_tick`：极短木齿「嗒」，轻到不抢台词。
22. `alchemy_done`：暖五声 + 气泡/蒸汽，成丹圆满。
23. `fail`：闷石 + 下行，失败但不刺耳；与破境败区分。
24. `codex_open`：卷页 + 铜磬 + 暖垫，图鉴开启比见闻更「馆藏」。

## 浏览器实测（`live-report.json`）

- 主游戏 `scenes.html`：**13/13** 触发点通过（按钮 click、图鉴 codex_open、翻牌 card_in、事件结果 bad、回响 echo、纸页 archive、说话 talk_tick、账本 ledger_settle、破境成 break_ok、破境败 break_fail、成丹 alchemy_done、结局钟 ending_bell、落笔 brush_write）。
- 云游 `yujian.html`：**7/7** 通过（九剑/斩空诀/七十二剑/翻天印/万剑归一、拾取 pickup、见闻 insight）。
- 降级：把 `sfx-*.ogg` 换成 200 非音频内容 → `files_failed` 17 个 key，`last` 仍正常回退到 `codex_open` 配方，0 console error。
- **console error = 0**；所有非降级 `sfx-*.ogg` 响应均为 `200 audio/ogg`；截图见 `live/`。
- 本地轻量 clone 缺 baseline 已登记素材（`hero_face.png`、`npc/b_01.png`、`voice/bgm/*.mp3`，见 `MISSING-ASSETS.md` / W6-08）；实测服务器仅对这些已知缺失路径返回占位，不改任何产品文件、不遮蔽 `sfx-*.ogg`。

## 复跑命令

```bash
# 1) 生成 24 条（固定种子；覆盖 public/assets/voice/sfx/sfx-*.ogg）
python3 scripts/make-sfx-w7c3.py
# 2) 实测并刷新证据
python3 scripts/measure-sfx-w7c3.py
# 3) 浏览器实测（自动起本地静态服务；约 4–5 分钟，含云游 WebGL 软渲染）
LX_CHROMIUM=/opt/google/chrome/chrome python3 docs/review/w7/C3/tools/test-live.py
# 4) 台账校验
node scripts/verify-rights-ledger.mjs > docs/review/w7/C3/verify-rights-ledger.json
# 5) 语法
node --check src/audio.js && node --check src/scenes.js \
  && node --check src/yujian/fx.js && node --check src/yujian/main.js
```
