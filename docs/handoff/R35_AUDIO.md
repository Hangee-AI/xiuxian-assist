# R-35 T1 · 24 类音效落地（R35_AUDIO）

- 版本：1.0.0-rc.16 · 日期：2026-12-28
- 口径：按 `docs/review/audio-audition/choices.md` 推荐默认接入 **24 类**（★ 9 条全部推荐项）：21 类 A + `03-evolve` B + `05-death` C + `06-pickup` C。
- 映射配置：`src/audio_map.js`（`AUDIO_CLASSES` 每项 `choice` 可改 A/B/C；`keys` 为该类覆盖的 SOUND 键；改编号只改这一处并把对应文件替换为 `public/assets/voice/sfx/r35/<id>.mp3`）。
- 文件：24 条选中 mp3 从 `docs/review/audio-audition/audio/` 复制到 `public/assets/voice/sfx/r35/`，共 240,102 字节（约 0.23MB）；未选 48 条不进包、不请求。
- 播放：`src/audio.js` 的 `sfx(kind)` 默认走真音效文件（`class:<id>` 预载/解码）；文件缺失、未解码或解码失败自动回退旧 WebAudio 合成并计 `fallbackPlays`；设置「音效版本」可切「经典合成」走旧合成（存 `lingxu.audio.v1` 的 `mode` 字段，默认 `real`）。
- 持久化：音量 `volume`（0–100，默认 60）、静音 `muted`、模式 `mode` 均存 `lingxu.audio.v1`；刷新后保持。
- 设置页：标题页设置新增「音效版本」开关 + 24 类试听按钮（已接入，按类名/推荐编号）；主游戏设置页同样有音效版本切换与试听。旧 8 首 BGM 未动、未接 R21_FORBIDDEN_AUDIO。
- 24 类映射：01 点击/确认（click/close/talk_tick）、02 升级/成事（good/ascend/victory/alchemy_done）、03 破境成功（break_ok/break）、04 受击（hit/hurt/wound）、05 身死/败落（down/defeat/ending_fall）、06 拾取（coin/chest）、07 炮击/爆发（alchemy_boom/charge）、08 撞击/斩击（swing/slash/duel_hit/block）、09 遇敌/转阶段（warn/omen/fog）、10 连击/符成（fu_done/fu_start）、11 翻页/开卷（page/codex_open/archive）、12 错误/失手（bad/flee）、13 山门进入/开卷（open）、14 翻牌/落卡（card_in）、15 落笔（brush_write）、16 盖印/回执（seal/ending_bell）、17 收账/结算（ledger_settle/thread）、18 雷劫（thunder/trib_thunder）、19 剑鸣（sword_ring）、20 破境失败（break_fail）、21 技能（charm/talisman/heal）、22 回响（echo）、23 年度行动（act_seclude/act_travel/act_visit/act_work/act_explore/act_rest）、24 观景/点灯（lamp）。
- 验收实机（`scripts/r35-audio-check.mjs`，证据 `docs/review/r35-audio/`）：1440/390 设置页实拍；24 类按钮 24/24 解码成功；24 次试听 `filePlays` +24；切经典合成后普通点击不播文件；切回真音效恢复；音量 37 + 静音 + 模式写入并刷新保持；0 pageerror。结果：**12 PASS / 0 FAIL**（`r35-audio-check.json`）。
- 如实：未选 48 条未进包；`modes` 只控制普通 SOUND 键，24 类试听按钮始终播真音效便于核对；旧合成配方原样保留。
