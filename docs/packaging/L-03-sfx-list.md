# L-03 · 音效 / 环境音清单（0.4.0 现状版 + W7-C3 更新）

> 卡号：W6-07（音频收口）· 更新：2026-12-18 · 基线：`main = df151f0`（代码 `d73fd8c`）· 分支：`deliver/W6-07`
> **W7-C3 更新（2026-12-18）**：新增 24 条项目原创文件型关键音效 `public/assets/voice/sfx/sfx-*.ogg`（5,669–16,536 B，0.50–2.45 s，Ogg Vorbis q4 / 44.1 kHz / 单声道；实测 −16.1 ~ −15.9 LUFS、真峰 ≤ −1.3 dBTP、削波 0）。`src/audio.js` 以 `FILE_SFX` 映射，文件缺失/解码失败/未加载完自动回退既有 `SOUND` 合成配方；云游 `src/yujian/fx.js` 的 `Sound` 同样文件优先、合成回退。逐条清单、触发点映射与试听清单见 §0.2 与 `docs/review/w7/C3/README.md`；授权登记见 `L-02-rights-ledger.md` §16。
> 原口径：40 条 SFX + 12 条环境音（`docs/handoff/DISPATCH_W4_ROUND4_80.md` L-03）。
> 本版按 **0.4.0 代码现状** 重盘：主合成器 **55 条**（`src/audio.js` `SOUND`）+ 斗法兼容层 **9 条**（`combatSfx`）+ 页面私有合成（后山五景 / 心渊 / 四图秘境 / 云游 / 风回原 / 后山 hub）+ **1 个 CC0 文件**（`chest_open.mp3`）+ **24 个 W7-C3 原创文件**（`sfx-*.ogg`）；环境层 12 项。
> 口径：**只写能核对的事实；没有的写「缺」，不编来源/授权。**

---

## 0. 摘要（先看）

| 项 | 0.4.0 现状 | 证据 |
|---|---|---|
| 主合成器 SFX | **55 条**（`SOUND`），全部 WebAudio 现场合成 | `src/audio.js:232-555` |
| 斗法兼容 SFX | **9 条**（`combatSfx`：thud/roar/slash/crit/heal/talisman/defeat/victory/flee） | `src/audio.js:771-820`、`src/sfx.js` |
| 页面私有合成 | 后山五景 3 类；心渊 27 个方法；四图秘境 13 个名字；云游 12 个方法；风回原 3D 5 个方法 | 各页 `audio.js` / `fx.js` |
| 文件型 SFX | **25 个**：`chest_open.mp3`（31,077 B / 2.56 s，CC0 1.0）+ W7-C3 `sfx-*.ogg` 24 个（5,669–16,536 B，合计 244,351 B，项目原创，CLEAR） | `src/audio.js` `FILE_SFX`；`docs/review/w7/C3/measure.json`；L-02 §16 |
| BGM 文件（仓库基线） | **0 个**（`public/assets/voice/bgm/` 无文件）；回退 `src/bgm.js` 合成古琴 | `find public/assets/voice` |
| BGM 文件（发布树/线上） | **8 首遗留 BGM（11.12 MiB）+ `tiyuan-01` + `intro-a/b-full`**：无授权凭证，P0，处置归 lead（见 `REPORT_W6-07.md`） | 发布树 `efbdd46`；W6-15 |
| 环境层 | **12 项**（7 项主合成/页面合成 + 5 项后山/心渊/秘境/风回原分层） | 见 §3 |
| 授权 | 所有合成音效/环境声 = **项目自有代码**（可商用，无需署名）；`chest_open.mp3` = **CC0 1.0**（Oiboo / OpenGameArt）；`intro-amb.mp3` = **项目脚本合成**（CLEAR）；其余遗留音频见 `REPORT_W6-07.md` §1 | 代码 + W6-15 回执 |

**命名约定（现状 + 后续）**

- 主合成器：`audio.js:SOUND.<key>`（`key` 见 §1 表）；斗法兼容：`audio.js:combatSfx.<kind>`。
- 页面私有：`src/<page>/audio.js#<method>` 或 `src/yujian/fx.js#Sound.<method>`。
- 文件型：现状 `public/assets/voice/sfx/chest_open.mp3` + W7-C3 `sfx-<动作>.ogg`（不用中文名，与 P-06 §9.1 一致）；`src/audio.js` `FILE_SFX` 映射，缺失/解码失败回退同名 `SOUND` 配方。
- 优先级：**P0** = 战斗/渡劫/结局/破境关键反馈（不得被 UI/BGM 盖）；**P1** = 结算/资源/重要状态；**P2** = UI/常规操作/氛围辅助。

### 0.2 W7-C3 关键音效 24 条（触发点 → 音效文件）

> 统一响度目标 −16 LUFS（实测 −16.1 ~ −15.9）；真峰 ≤ −1.3 dBTP；削波样本 0；每条 ≤ 60 KB（实测 5.7–16.5 KB）。
> 触发原则：**同一事件只响一条**——事件卡出现按类型四选一（回响/账本/盖印/翻牌）；事件选完只播结果音（不再叠 `card_pick`）；破境只响 `break_ok` / `break_fail`（不再叠 `ascend`）；渡劫/拔剑/落印只响一次；云游技能 5 个各一条，施法内不再叠 whoosh/impact。

| # | key | 文件（`public/assets/voice/sfx/`） | 触发点（真实调用） | 合成回退 |
|---:|---|---|---|---|
| 1 | `btn` | `sfx-btn-click.ogg` | 按钮/菜单/选项确认（`click`；`src/main.js`、`src/scenes.js`、`src/backhill/main.js`） | `SOUND.click` |
| 2 | `card_flip` | `sfx-card-flip.ogg` | 事件卡/年度行动卡/行动卡落入（`card_in`；`showEventCard`、`showYearCard`、`showActCard`） | `SOUND.card_in` |
| 3 | `paper_page` | `sfx-paper-page.ogg` | 纸页/命簿翻动（`page`、`archive`；命簿翻页按钮、结局页按钮、`openPanel('archive')`） | `SOUND.page` / `SOUND.archive` |
| 4 | `brush_write` | `sfx-brush-write.ogg` | 落笔/把这一世抄下来（`brush_write`；`showDeparture`/`showDeath` 的 `save-chronicle`） | `SOUND.brush_write` |
| 5 | `seal_stamp` | `sfx-seal-stamp.ogg` | 盖印/换章/必见卡/剑冢精通/剑狱回山（`seal`） | `SOUND.seal` |
| 6 | `ledger_settle` | `sfx-ledger-settle.ogg` | 账本结算/因果账动作成功（`ledger_settle`；`bindLedger` 了结/以物抵/缓/推） | `SOUND.ledger_settle` |
| 7 | `echo` | `sfx-echo.ogg` | 回响/旧事回响卡出现（`echo`；`showEventCard` 且 `card.echoYear`） | `SOUND.echo` |
| 8 | `break_ok` | `sfx-break-ok.ogg` | 破境试炼成功（`break_ok`；`playBreak({ok:true})`） | `SOUND.break_ok` |
| 9 | `break_fail` | `sfx-break-fail.ogg` | 破境试炼失败（`break_fail`；`playBreak({ok:false})`） | `SOUND.break_fail` |
| 10 | `trib_thunder` | `sfx-thunder.ogg` | 雷劫/渡劫落雷（`trib_thunder`；`playTrib` 第一闪） | `SOUND.trib_thunder` |
| 11 | `sword_ring` | `sfx-sword-ring.ogg` | 剑鸣/剑冢拔剑（`sword_ring`；`playSwordReveal`） | `SOUND.sword_ring` |
| 12 | `yj_nine` | `sfx-yj-nine.ogg` | 云游技能 1 九剑（`Sound.skill('nine')`） | `Sound.slash()` |
| 13 | `yj_slash` | `sfx-yj-slash.ogg` | 云游技能 2 斩空诀（`Sound.skill('slash')`） | `Sound.slash()` |
| 14 | `yj_rain` | `sfx-yj-rain.ogg` | 云游技能 3 七十二剑（`Sound.skill('rain')`） | `Sound.rain()` |
| 15 | `yj_seal` | `sfx-yj-seal.ogg` | 云游技能 4 翻天印（`Sound.skill('seal')`） | `Sound.seal()` |
| 16 | `yj_allsword` | `sfx-yj-allsword.ogg` | 云游技能 5 万剑归一（`Sound.skill('allsword')`） | `Sound.thunder()` |
| 17 | `yj_break` | `sfx-yj-break.ogg` | 破坏/可破坏物与巨构（`Sound.breakObj()`；`applyEvents` break/crack） | `Sound.boom()` |
| 18 | `yj_pickup` | `sfx-yj-pickup.ogg` | 拾取/收集见闻光点（`Sound.pickup()`；`collectPoint`） | `Sound.collect()` |
| 19 | `yj_insight` | `sfx-yj-insight.ogg` | 见闻录展开（`Sound.insight()`；`toggleJournal(true)`） | `Sound.chime()` |
| 20 | `ending_bell` | `sfx-ending-bell.ogg` | 结局钟/大限与离山（`ending_bell`；`showDeparture`/`showDeath`） | `SOUND.ending_pass` |
| 21 | `talk_tick` | `sfx-talk-tick.ogg` | 人物说话「嗒」/人物面板闲聊（`talk_tick`；`bindPerson` 的 talk） | `SOUND.talk_tick` |
| 22 | `alchemy_done` | `sfx-alchemy-done.ogg` | 成丹/制符成功（`alchemy_done`；`bindAlchemy` 成功） | `SOUND.alchemy_done` |
| 23 | `fail` | `sfx-fail.ogg` | 失败/通用负向结算（`bad`；事件/检定/心魔答错等） | `SOUND.bad` |
| 24 | `codex_open` | `sfx-codex-open.ogg` | 图鉴/百册开启（`codex_open`；`openPanel('codex')`） | `SOUND.codex_open` |

**逐条试听清单**（详见 `docs/review/w7/C3/README.md`）：①按钮轻点（木，短）；②翻牌（纸+木翻）；③纸页（干纸擦）；④落笔（软笔锋）；⑤盖印（石+木重落）；⑥账本结算（木牌+铜钱+低钟）；⑦回响（远钟双叠）；⑧破境成（上行五声拨弦）；⑨破境败（下沉+闷石）；⑩雷劫（滚雷+裂响）；⑪剑鸣（高频铜泛音）；⑫–⑯云游五技（九剑快/斩空诀宽/七十二剑密/翻天印沉/万剑归一最大）；⑰破坏（裂石+碎屑）；⑱拾取（上行铜铃）；⑲见闻（卷页+暖垫）；⑳结局钟（深铜长尾）；㉑说话嗒（极短木齿）；㉒成丹（暖五声+气泡）；㉓失败（闷石+下行）；㉔图鉴开启（卷页+铜磬+暖垫）。

---

## 1. 主合成器 55 条（`src/audio.js` `SOUND`）

> 全部 **程序化合成**（WebAudio，正弦/三角骨架，噪声先过滤波，不用方波/锯齿）；来源/授权 = 项目自有代码（可商用，无需署名）。时长按配方估算，含尾音约值。

| # | ID | 触发点（代表调用） | 时长≈ | 优先级 | 命名/状态 |
|---:|---|---|---:|---|---|
| 1 | `open` | 打开面板/后山 UI：`src/scenes.js:2095/8486/11192`、`src/duel.js:818`、`src/backhill/main.js:7701/11066` | 0.11 s | P2 | `audio.js:SOUND.open` · 程序化合成 |
| 2 | `click` | 按钮/菜单点击：`src/main.js:950`、`src/scenes.js:755/1108/1113/1136`、`src/backhill/main.js:997` 等 | 0.05 s | P2 | `audio.js:SOUND.click` · 程序化合成 |
| 3 | `good` | 正向结算/成功：`src/scenes.js:3209/3502/3514/3526/8972`、`src/realm_battle.js:850/908`、`src/backhill/main.js:7526` | 0.38 s | P1 | `audio.js:SOUND.good` · 程序化合成 |
| 4 | `bad` | 负向结算/业/失败：`src/scenes.js:8969`、`src/backhill/main.js:8223` | 0.28 s | P1 | `audio.js:SOUND.bad` · 程序化合成 |
| 5 | `fog` | 穿雾/场景过场：`src/scenes.js:2922`、`src/duel.js:447`、`src/realm_battle.js:865/910` | 0.50 s | P2 | `audio.js:SOUND.fog` · 程序化合成 |
| 6 | `thunder` | 雷/天象：`src/duel.js:441`、`src/realm_battle.js:862`、`src/backhill/main.js:1029` | 1.00 s | P0 | `audio.js:SOUND.thunder` · 程序化合成 |
| 7 | `chest` | 宝匣开启：`src/scenes.js:5212`；文件优先 `public/assets/voice/sfx/chest_open.mp3`，缺失回退合成 | 2.56 s（文件）/0.16 s（合成） | P1 | `audio.js:SOUND.chest` + 文件 · **已有文件（CC0）+ 合成回退** |
| 8 | `page` | 翻页/结局按钮：`src/scenes.js:7937/8203/11140`、`src/backhill/main.js:6418/6963/7186/7256` | 0.06 s | P2 | `audio.js:SOUND.page` · 程序化合成 |
| 9 | `archive` | 命簿面板：`src/scenes.js:3115`（`openPanel('archive')`） | 0.22 s | P2 | `audio.js:SOUND.archive` · 程序化合成 |
| 10 | `thread` | 因果账卡/红线：`src/scenes.js:7403`（`card.ledger`） | 0.42 s | P1 | `audio.js:SOUND.thread` · 程序化合成 |
| 11 | `seal` | 换章/必见卡/破境落章/渡劫：`src/scenes.js:7403/9489/11377/11421/11466` | 0.30 s | P0 | `audio.js:SOUND.seal` · 程序化合成 |
| 12 | `coin` | 灵石进项：`src/scenes.js:8970` | 0.15 s | P1 | `audio.js:SOUND.coin` · 程序化合成 |
| 13 | `wound` | 受伤/折寿：`src/scenes.js:8968` | 0.24 s | P1 | `audio.js:SOUND.wound` · 程序化合成 |
| 14 | `ascend` | 破境/境界提升：`src/scenes.js:8967/11330`、`src/backhill/main.js:6828/7808/8488` | 0.86 s | P0 | `audio.js:SOUND.ascend` · 程序化合成 |
| 15 | `omen` | 机缘/预兆：`src/scenes.js:8971`、`src/backhill/main.js:7512/7583/7969/9574/9890` | 0.36 s | P1 | `audio.js:SOUND.omen` · 程序化合成 |
| 16 | `bell` | 风铎/空间提示：`src/backhill/main.js:11442` | 0.90 s | P2 | `audio.js:SOUND.bell` · 程序化合成 |
| 17 | `warn` | 敌人/Boss 起手预警：`src/backhill/main.js:9544/9958/10220/10233/10310` | 0.26 s | **P0** | `audio.js:SOUND.warn` · 程序化合成 |
| 18 | `swing` | 挥击：`src/realm_battle.js:918`、`src/backhill/main.js:8360` | 0.12 s | P1 | `audio.js:SOUND.swing` · 程序化合成 |
| 19 | `hit` | 命中：`src/backhill/main.js:8701/10003`、`src/secret-realm/main.js:963/1266`（秘境自有同名） | 0.13 s | **P0** | `audio.js:SOUND.hit` · 程序化合成 |
| 20 | `slash` | 斩击：`src/scenes.js:2030`、`src/duel.js:758`、`src/backhill/main.js:8357/8401/9626/9969` 等 | 0.16 s | **P0** | `audio.js:SOUND.slash` · 程序化合成 |
| 21 | `charge` | 蓄力：`src/duel.js:463/725`、`src/realm_battle.js:933`、`src/backhill/main.js:8358` | 0.34 s | P1 | `audio.js:SOUND.charge` · 程序化合成 |
| 22 | `charm` | 符/术法：`src/realm_battle.js:858`、`src/backhill/main.js:8448/10206` | 0.22 s | P1 | `audio.js:SOUND.charm` · 程序化合成 |
| 23 | `down` | 倒下/失败：`src/realm_battle.js:909`、`src/duel.js:763`、`src/backhill/main.js:8746` | 0.55 s | P0 | `audio.js:SOUND.down` · 程序化合成 |
| 24 | `hurt` | 受伤：`src/realm_battle.js:845`、`src/backhill/main.js:8864` | 0.20 s | P0 | `audio.js:SOUND.hurt` · 程序化合成 |
| 25 | `heart` | 残血心跳：`src/backhill/main.js:8820` | 0.31 s | P1 | `audio.js:SOUND.heart` · 程序化合成 |
| 26 | `dodge` | 闪避：`src/backhill/main.js:8359/9778` | 0.22 s | P1 | `audio.js:SOUND.dodge` · 程序化合成 |
| 27 | `perfect` | 识破/完美：`src/backhill/main.js:6957/8315` | 0.48 s | P0 | `audio.js:SOUND.perfect` · 程序化合成 |
| 28 | `break` | 破势：`src/backhill/main.js:8628` | 0.34 s | P0 | `audio.js:SOUND.break` · 程序化合成 |
| 29 | `talisman` | 斗法符：`src/scenes.js:2030`；兼容层 `src/sfx.js:33` | 0.22 s | P1 | `audio.js:SOUND.talisman`（别名 `charm`）· 程序化合成 |
| 30 | `heal` | 斗法丹/疗：`src/scenes.js:2030`；兼容层 `src/sfx.js:29` | 0.50 s | P1 | `audio.js:SOUND.heal` · 程序化合成 |
| 31 | `flee` | 退走：`src/scenes.js:2030/2036`；兼容层 `src/sfx.js:45` | 0.22 s | P1 | `audio.js:SOUND.flee` · 程序化合成 |
| 32 | `block` | 格挡：`src/backhill/main.js:8700/9912` | 0.12 s | P0 | `audio.js:SOUND.block` · 程序化合成 |
| 33 | `close` | 关面板：`src/scenes.js:3082` | 0.11 s | P2 | `audio.js:SOUND.close` · 程序化合成 |
| 34 | `card_in` | 普通事件卡落入：`src/scenes.js:1433/1688/1748/7403` | 0.17 s | P2 | `audio.js:SOUND.card_in` · 程序化合成 |
| 35 | `card_pick` | 选卡/确认/试听：`src/scenes.js:1691/7406/9887/9895/9905`、`src/main.js:486/499` | 0.12 s | P1 | `audio.js:SOUND.card_pick` · 程序化合成 |
| 36 | `act_seclude` | 年度行动·静修：`src/scenes.js:1818`（`ACT_SFX`） | 1.60 s | P1 | `audio.js:SOUND.act_seclude` · 程序化合成 |
| 37 | `act_travel` | 年度行动·游历：`src/scenes.js:1818` | 0.49 s | P1 | `audio.js:SOUND.act_travel` · 程序化合成 |
| 38 | `act_visit` | 年度行动·访友：`src/scenes.js:1818` | 0.44 s | P1 | `audio.js:SOUND.act_visit` · 程序化合成 |
| 39 | `act_work` | 年度行动·营生：`src/scenes.js:1818` | 0.18 s | P1 | `audio.js:SOUND.act_work` · 程序化合成 |
| 40 | `act_explore` | 年度行动·探秘境：`src/scenes.js:1818` | 0.90 s | P1 | `audio.js:SOUND.act_explore` · 程序化合成 |
| 41 | `act_rest` | 年度行动·休养：`src/scenes.js:1818` | 1.42 s | P1 | `audio.js:SOUND.act_rest` · 程序化合成 |
| 42 | `duel_hit` | 2D 斗法命中：`src/scenes.js:2031` | 0.14 s | P0 | `audio.js:SOUND.duel_hit` · 程序化合成 |
| 43 | `victory` | 斗法胜利：`src/scenes.js:2036`；兼容层 `src/sfx.js:41` | 1.01 s | P0 | `audio.js:SOUND.victory` · 程序化合成 |
| 44 | `defeat` | 斗法失败：`src/scenes.js:2036`；兼容层 `src/sfx.js:37` | 0.72 s | P0 | `audio.js:SOUND.defeat` · 程序化合成 |
| 45 | `alchemy_start` | 炼丹开始：`src/scenes.js:4372` | 0.42 s | P1 | `audio.js:SOUND.alchemy_start` · 程序化合成 |
| 46 | `alchemy_done` | 炼丹完成：`src/scenes.js:4375` | 1.02 s | P1 | `audio.js:SOUND.alchemy_done` · 程序化合成 |
| 47 | `alchemy_boom` | 炸炉：`src/scenes.js:4377` | 0.46 s | P0 | `audio.js:SOUND.alchemy_boom` · 程序化合成 |
| 48 | `fu_start` | 画符开始：`src/scenes.js:3812/3974/4317/4372` | 0.28 s | P1 | `audio.js:SOUND.fu_start` · 程序化合成 |
| 49 | `fu_done` | 画符完成：`src/scenes.js:3913/4327/4375` | 0.36 s | P1 | `audio.js:SOUND.fu_done` · 程序化合成 |
| 50 | `break_ok` | 破境成功：`src/scenes.js:11325` | 0.42 s | P0 | `audio.js:SOUND.break_ok` · 程序化合成 |
| 51 | `break_fail` | 破境失败：`src/scenes.js:11325` | 0.54 s | P0 | `audio.js:SOUND.break_fail` · 程序化合成 |
| 52 | `trib_thunder` | 渡劫雷：`src/scenes.js:11516` | 0.64 s | P0 | `audio.js:SOUND.trib_thunder` · 程序化合成 |
| 53 | `ending_ascend` | 飞升/出结局动机：`src/scenes.js:7935/8201` | 4.5 s | P0 | `audio.js:SOUND.ending_ascend` · 程序化合成 |
| 54 | `ending_pass` | 安然结局动机：`src/scenes.js:8201` | 4.5 s | P0 | `audio.js:SOUND.ending_pass` · 程序化合成 |
| 55 | `ending_fall` | 雷劫/魔道结局动机：`src/scenes.js:8201` | 4.2 s | P0 | `audio.js:SOUND.ending_fall` · 程序化合成 |

---

## 2. 斗法兼容层 9 条（`src/audio.js` `combatSfx`，经 `src/sfx.js`）

> 触发点：全景页 `src/pano.js`（`sfx.flee/heal/slash/thud/talisman/victory/roar/defeat`）；主 2D 斗法走 `SOUND.slash/duel_hit/victory/defeat`。全部程序化合成，项目自有代码；命名 `audio.js:combatSfx.<kind>`。

| # | kind | 触发点（代表） | 时长≈ | 优先级 | 状态 |
|---:|---|---|---:|---|---|
| 56 | `thud` | 全景页重击/落刀：`src/pano.js:1509/1540` | 0.34 s | P0 | 程序化合成 |
| 57 | `roar` | 全景页妖兽咆哮：`src/pano.js:1533` | 0.62 s | P0 | 程序化合成 |
| 58 | `slash` | 全景页斩击：`src/pano.js:1508` | 0.25 s | P0 | 程序化合成 |
| 59 | `crit` | 兼容层导出（`src/sfx.js:24`），当前 0 调用点（预留/死配方） | 0.34 s | P0（预留） | 程序化合成 |
| 60 | `heal` | 全景页疗伤：`src/pano.js:1507` | 0.90 s | P1 | 程序化合成 |
| 61 | `talisman` | 全景页符术：`src/pano.js:1510` | 0.40 s | P1 | 程序化合成 |
| 62 | `defeat` | 全景页战败：`src/pano.js:1553` | 1.20 s | P0 | 程序化合成 |
| 63 | `victory` | 全景页战胜：`src/pano.js:1517` | 0.94 s | P0 | 程序化合成 |
| 64 | `flee` | 全景页退走：`src/pano.js:1506` | 0.34 s | P1 | 程序化合成 |

---

## 3. 页面私有合成（不进主 `SOUND`）

| 页面/文件 | 名称 | 触发点 | 时长≈ | 优先级 | 来源/授权 | 状态 |
|---|---|---|---:|---|---|---|
| 后山五景 `src/shijing/audio.js` | `chime` | 发现光点：`src/shijing.js:721` | 2.4 s | P2 | 项目代码 | 程序化合成 |
| 后山五景 `src/shijing/audio.js` | `breath` | 入景/切景：`src/shijing.js:1244` | 1.0 s | P2 | 项目代码 | 程序化合成 |
| 心渊 `src/abyss/audio.js` | `slash/heavy/hit/hitHeavy/dodge/guardStart/guardBlock/parry/guardBreak/step/cast/shard/hurt/heartbeat/death/kill/enemySlash/enemyWarn/spawn/bossRoar/bossCast/bossSlam/deny/ui/wave/victory/defeat`（27） | `src/abyss/main.js`（攻击/受击/施法/拾取/进出战/Boss/UI）与 `enemies.js/hero.js` | 0.05–2.0 s | 战斗 P0 / UI P2 | 项目代码 | 程序化合成 |
| 四图秘境 `src/secret-realm/core.js` | `slash/qi/hit/parry/dodge/charge/guardBreak/locked/hurt/pickup/shrine/boss/gate`（13） | `src/secret-realm/main.js:774-1843` 等 | 约 0.08–0.6 s | 战斗 P0 / 交互 P2 | 项目代码 | 程序化合成 |
| 云游 `src/yujian/fx.js` | `slash/whoosh/clink/boom/thunder/splash/dash/seal/chime/collect/rain/land`（12） | `src/yujian/main.js:310-782`（技能/破坏/拾取/落地） | 0.12–1.4 s | 战斗 P0 / 探索 P1 | 项目代码 | 程序化合成（无持续风声，见 §5） |
| 风回原 3D `src/petal3d/audio.js` | `playClick/playCam/playChime/playWhoosh/playBell`（5） | `src/petal3d/main.js`（按钮/镜头/拾取/借风/彩蛋） | 0.12–2.6 s | P2 | 项目代码 | 程序化合成 |
| 风回原 2D `src/petal/audio.js` | `playChime/playWhoosh/playBell`（3） | `src/petal/main.js`（拾取/借风/彩蛋） | 0.8–2.6 s | P2 | 项目代码 | 程序化合成 |
| 后山 hub `src/backhill/main.js` | 复用主 `audio.js` 全部配方（`sfx(...)`） | `src/backhill/main.js:997-11442` | 同 §1 | 同 §1 | 项目代码 | 程序化合成 |

---

## 4. 环境音 / 底噪 12 项

| # | 名称 | 触发点 | 时长/形态 | 优先级 | 来源/授权 | 命名/状态 |
|---:|---|---|---|---|---|---|
| 1 | 后山 hub · 山风 | `src/backhill/main.js` 首手势 `wakeAudio()` → `ambienceInit()` | 循环，2 条慢 LFO | P2 | 项目代码 | `audio.js:ambienceInit` · 程序化合成 |
| 2 | 后山 hub · 雨幕 | 天气 `rain`：`src/backhill/main.js:971` → `ambienceSet('rain')` | 循环 | P2 | 项目代码 | `audio.js:ambienceInit` rain · 程序化合成 |
| 3 | 后山 hub · 檐口滴水 | 雨天随机：`audio.js:bedTick` | 随机间隔 380 ms 检查 | P2 | 项目代码 | `audio.js:bedTick` · 程序化合成 |
| 4 | 后山 hub · 脚步（石板） | 移动：`src/backhill/main.js:12089` → `ambienceStep` | 0.045 s/步 | P2 | 项目代码 | `audio.js:ambienceStep` · 程序化合成 |
| 5 | 后山 hub · 脚步（草地） | 移动（草地）：`ambienceStep(..., 'grass')` | 0.06 s/步 | P2 | 项目代码 | `audio.js:ambienceStep` · 程序化合成 |
| 6 | 后山 hub · 雨地叠水 | 雨天移动：`ambienceStep` rain 层 | 0.035 s/步 | P2 | 项目代码 | `audio.js:ambienceStep` · 程序化合成 |
| 7 | 入场 · 山风+远钟 | 全景页入场：`src/pano.js:1857` `ambientStart()`（首次手势后） | 64.0 s 循环 | P2 | 项目脚本 `scripts/make-ambient.py`（numpy 合成，seed 11） | `public/assets/voice/intro-amb.mp3`（发布树/线上有；仓库基线无）· **已有文件 · CLEAR** |
| 8 | 后山五景 · 山风底噪 | `src/shijing.js` 点「音息」：`toggleAudio()` → `src/shijing/audio.js:build` | 循环，2 条慢 LFO | P2 | 项目代码 | `shijing/audio.js:wind` · 程序化合成（默认关） |
| 9 | 后山五景 · 光点磬/铃 + 入景气息 | `chime(p.id)` / `breath()` | 2.4 s / 1.0 s | P2 | 项目代码 | `shijing/audio.js:chime/breath` · 程序化合成（默认关） |
| 10 | 心渊 · 低频环境层 | `src/abyss/audio.js:_ambient()`（`audio.init()` 后） | 循环 drone+风声，4 s 淡入 | P2 | 项目代码 | `abyss/audio.js:_ambient` · 程序化合成 |
| 11 | 四图秘境 · 分层环境 | `src/secret-realm/core.js:startAmbience(profile)` | 循环 wind+drone+水/雨/剑鸣+随机鸟虫/金属/雷+远钟 | P2 | 项目代码 | `secret-realm/core.js:startAmbience` · 程序化合成 |
| 12 | 风回原 3D · 风/细嘶/首页垫音 | `src/petal3d/audio.js:initAudio/updateWind` | 循环 | P2 | 项目代码 | `petal3d/audio.js` · 程序化合成（`?q=low` 默认静音，`?audio=1` 可开） |

> 说明：风回原 2D `src/petal/audio.js` 也有一层风（`initAudio` → 棕噪低通 + LFO），属于旧入口；主入口已跳 3D，未单列为第 13 项。

---

## 5. 缺失补齐清单（已备什么 / 缺什么 / 谁来做）

> 原则：**能由合成器补的标「合成器」；必须外部授权/素材的标「用户侧/采购」；工程接线的标「工程」**。不把未取得/未确认的素材写成可用。

| # | 缺口 | 已备什么 | 缺什么 | 优先级 | 可由谁补 | 备注 |
|---:|---|---|---|---|---|---|
| 1 | BGM 曲库（P-28 10 段） | `docs/packaging/P-28-audio-plan.md` 10 段规格/检索词/生成提示词/授权渠道；`src/bgm.js` 合成古琴回退 | 10 段可商用曲目（8 段 P0 + 2 段 P1）与逐曲凭证 | **P0（发布合规）** | 用户侧采购/委托/合规 AI；合成器只能临时回退 | 8 首遗留 BGM 无授权，不得回流；见 `REPORT_W6-07.md` 两套方案 |
| 2 | 发布树 8 首遗留 BGM + `tiyuan-01` | 来源指向 `scripts/make-bgm-library.py`（剪映导出）；无授权凭证；`src/bgm.js` 可回退合成古琴 | 逐首剪映会员/单曲商用授权或权利人授权书；或 lead 决定删除 | **P0（合规）** | 用户提供授权 / lead 删除发布树 | 处置归 lead；移除后 `src/bgm.js` 自动合成古琴；心渊变留白（仅环境） |
| 3 | `intro-a-full.mp3` / `intro-b-full.mp3` 旁白 | 字幕 6 句与时间码；`scripts/make-narration.py`（edge-tts 分句，非整段）；`src/pano.js:playVoice` 文件优先 | TTS 服务/音色商用条款、账号/日期/生成记录；或替换/移除 | **P0/P1（合规）** | 用户补证或 lead 决定移除；替换可用户侧录制 | 代码现状：移除后 `playVoice(file, '')` 传空串 → **只回退字幕，系统语音不念内容**；若要系统语音需改 `pano.js` 传文本 |
| 4 | 心渊战斗层 `assets/music/battle.mp3` | 代码 `src/abyss/audio.js:104` 引用；`tiyuan-01` 探索层（同样 BLOCKED） | 文件本身（发布树缺失，线上返回 SPA HTML 200）与授权 | **P1** | 合成器补（WebAudio 战斗层）或随 `tiyuan-01` 一并移除留白 | 当前心渊只有程序化环境层 |
| 5 | 斗法战斗曲接线 | `src/bgm.js:544 setMode('battle')` 与 `battle.mp3`（无授权） | `setMode('battle')` 调用点；可商用战斗曲（替换 `battle.mp3`） | **P1** | 工程（需等替换曲） | 现状 `setMode` 0 调用点：设置文案写「斗法换战斗曲」但实际不放；移除 `battle.mp3` 后更不能直接接 |
| 6 | 结局曲 `ending.mp3` | 已有 `ending_ascend/pass/fall` 3 个合成动机（3–6 s）；`bgm.playEnding()` 会淡出日常/战斗曲 | 可商用结局曲（P-28 `bgm-ending`）或合成回退 | **P1** | 采购/用户侧或合成器 | 移除 `ending.mp3` 后 `playEnding()` 无文件回退 → 淡出后**留白**，仅剩结局 SFX 动机 |
| 7 | 标题开场 CG 配音/环境声 | 两段开场视频 + 6 句字幕（`src/main.js:713`）；视频 `muted` | 标题开场旁白/环境声（或明确「静默开场」口径） | **P1/P2** | 合成器/用户侧；与 P-06 P0-4 一致 | 当前首屏 8 秒仅字幕无声；全景页有 `intro-amb` + 旁白 |
| 8 | 云游持续风声/环境底噪 | 12 个事件音（slash/whoosh/boom/thunder/...）；无持续环境层 | 持续风/高空风声（P-28 §3 写「程序化音效/风声」与代码不完全一致） | **P2** | 合成器（棕噪低通 + 速度/高度调制，可复用 petal3d 做法） | 不影响操作反馈；属氛围补全 |
| 9 | 全景页通用 UI 点击音 | 光点动作已有 `panoSfx` click/fog（`src/pano.js:104/1659`）；`audio.js click` 已有 | 菜单/设置等按钮的统一点击音 | **P2** | 工程（`pano.js` 绑定 `sharedSfx('click')`） | 现状只有光点/进山动作有声 |
| 10 | 录制文件级 SFX | 64 条主合成 + 页面私有合成 + `chest_open.mp3`（CC0） | 独立录制的剑击/命中/脚步/UI 等（可选，不是阻断） | **P3（可选）** | 用户侧素材或合成器已够用 | 合成音色统一是现有资产，不建议为补文件破坏音色约定 |
| 11 | 旁白独立音量档 | 旁白当前挂 `sfx` 档（`src/pano.js:volMul`） | 独立「人声」档（P-06 P1-4） | **P2** | 工程 | 与 W6-07 混音口径「人声/旁白」分轨一致 |
| 12 | 心渊/秘境/后山/云游/风回原文件级环境音 | 各页程序化环境层已可用（§4） | 独立录制环境音文件（可选） | **P3（可选）** | 合成器/用户侧 | 程序化层授权干净，无替换压力 |

**已备且无需补**：`chest_open.mp3`（CC0 1.0，2.56 s，31,077 B，仓库与发布树逐字节一致）；`intro-amb.mp3`（项目脚本合成，64 s，768,670 B，CLEAR，发布树/线上有、仓库基线无）；所有程序化合成音效/环境声（项目代码）。

---

## 6. 复核命令

```bash
# 1) 仓库基线音频文件（预期只有 1 个 sfx）
find public/assets/voice -type f | sort

# 2) 主合成器配方数（预期 55）
node -e "const s=require('fs').readFileSync('src/audio.js','utf8');const m=s.match(/const SOUND = \{([\s\S]*?)\n\};/);console.log([...m[1].matchAll(/^  ([a-zA-Z0-9_]+)\(v\)/gm)].length)"

# 3) 发布树/线上音频逐文件探测（预期 13 个音频 + assets/music/battle.mp3 为 SPA HTML）
for f in assets/voice/bgm/bgm-1.mp3 assets/voice/bgm/bgm-2.mp3 assets/voice/bgm/bgm-3.mp3 \
  assets/voice/bgm/bgm-4.mp3 assets/voice/bgm/bgm-5.mp3 assets/voice/bgm/bgm-6.mp3 \
  assets/voice/bgm/battle.mp3 assets/voice/bgm/ending.mp3 assets/music/tiyuan-01.mp3 \
  assets/music/battle.mp3 assets/voice/intro-a-full.mp3 assets/voice/intro-b-full.mp3 \
  assets/voice/intro-amb.mp3 assets/voice/sfx/chest_open.mp3; do
  curl -sS -o /dev/null -w "$f %{http_code} %{content_type} %{size_download}\n" \
    "https://xiuxian1-a10.pages.dev/$f"
done

# 4) 语法检查（本次改动的音频相关文件）
node --check src/audio.js && node --check src/audio-bus.js && node --check src/bgm.js \
  && node --check src/pano.js && node --check src/yujian/fx.js && node --check src/shijing/audio.js

# 5) 音频实测探针（W6-07，见 REPORT_W6-07.md §4）
node docs/handoff/artifacts/W6-07/tools/audio-probe.mjs --base http://127.0.0.1:5391 --out /tmp/w607-all.json
```
