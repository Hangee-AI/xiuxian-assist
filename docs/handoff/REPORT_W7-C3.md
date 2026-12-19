# REPORT_W7-C3 · 关键音效 24 条（翻牌 / 账本 / 回响 / 破境 / 云游 / 结局…）

> 日期：2026-12-18 · 卡：W7-C3（P1）· 基线：`lingxu/integration @ 2d1fa4f` · 交付分支：`deliver/W7-C3`
> 边界：只做 C3；未改 W7-C1 / W7-C2 的文件（`src/title-theme.js`、`src/bgm.js`、`scripts/lingxu_synth.py` 等均未动）；未 push `integration` / `main`；未 force；未改路由与存档 key；未跑 `build-*` / `release-check` / `publish.sh`。
> 口径：R-18-08（本卡不涉及对外数字口径变动）。

## 1. 做了什么

- 按卡面做 **24 条关键音效**（18–24 条范围内），全部 **项目原创程序化合成**（`scripts/make-sfx-w7c3.py`，Python 3 + numpy，固定随机种子；无外部采样/录音/曲库/AI 音乐素材）：
  - 翻牌 `card_flip`、纸页 `paper_page`、落笔 `brush_write`、盖印 `seal_stamp`、账本结算 `ledger_settle`、回响 `echo`、破境成 `break_ok` / 破境败 `break_fail`、雷劫 `trib_thunder`、剑鸣 `sword_ring`；
  - 云游技能 5（`yj_nine` / `yj_slash` / `yj_rain` / `yj_seal` / `yj_allsword`）、破坏 `yj_break`、拾取 `yj_pickup`、见闻 `yj_insight`；
  - 结局钟 `ending_bell`、人物说话「嗒」`talk_tick`；
  - 补齐用户点名的区分项：按钮 `btn`、成丹 `alchemy_done`、失败 `fail`、图鉴开启 `codex_open`。
- 音色语汇复用 W7-C1《入墟》/ W7-C2 四首 BGM：**D 宫五声（D E F# A B）+ 木 / 石 / 铜质感**；骨架只用正弦/三角，噪声先过滤波，不用方波/锯齿；每条统一响度 **约 −16 LUFS**（实测 −16.1 ~ −15.9 LUFS），真峰 ≤ −1.3 dBTP，削波 0，单条 5.7–16.5 KB（≤60 KB/条）。
- 格式：Ogg Vorbis q4 / 44.1 kHz / 单声道，落 `public/assets/voice/sfx/sfx-*.ogg`（24 个新文件，合计 244,351 B；既有 CC0 `chest_open.mp3` 未动）。
- 优雅降级：`src/audio.js` 新增 `FILE_SFX` 文件映射 + 解锁后预载 + `decodeAudioData`；文件缺失 / 解码失败 / 尚未加载完时自动回退既有 `SOUND` 合成配方（新增 `brush_write`/`ledger_settle`/`echo`/`sword_ring`/`ending_bell`/`talk_tick`/`codex_open` 回退配方）；云游 `src/yujian/fx.js` 的 `Sound` 同样文件优先、合成回退。
- 接线与「同一事件不抢戏」：
  - 事件卡出现按类型四选一：回响 `echo` / 账本 `thread` / 盖印 `seal` / 翻牌 `card_in`；事件选项不再先播 `card_pick` 再播结果音，只播结果音；
  - 破境只播 `break_ok` / `break_fail`（去掉叠 `ascend` 与第二响）；渡劫只播一次 `trib_thunder`；拔剑只播一次 `sword_ring`；落印只播一次 `seal`；
  - 面板内重绘（同 pid）不再重播 `open`；成丹去掉开炉起手音，只播 `alchemy_done`（失败只播 `alchemy_boom`）；抄录命世 `stopPropagation` 不叠全局 `click`；
  - 云游五技能各一条 `sound.skill(id)`，去掉施法内叠的 `whoosh` / 落点 `clink` / 巨构 `thunder+boom`；破坏/拾取/见闻各一条。
- 授权：24 条全部入 `docs/packaging/L-02-rights-ledger.json`（`group=sfx`、`status=in_package`、`clearance=CLEAR`、含 `w7_c3` 摘要）；`L-02-rights-ledger.md` 更新计数并新增 §16；`L-03-sfx-list.md` 新增 §0.2 映射表/试听清单。
- 证据落 `docs/review/w7/C3/`：逐条实测 `measure.json`、`ebur128.txt`、音频副本 `audio/`、波形 `waveforms/`、`generation.json`、`verify-rights-ledger.json`、`live-report.json` + 16 张实测截图 `live/`、`tools/test-live.py`、`LICENSE.md`、`README.md`。
- 热文件顶部已加 W7-C3 标注段：`src/audio.js`、`src/scenes.js`、`src/yujian/fx.js`、`src/yujian/main.js`；`L-02-rights-ledger.md` / `L-03-sfx-list.md` 头部已加 W7-C3 更新行。

## 2. 改哪些文件 + 行号

| 文件 | 变更 | 位置 |
|---|---|---|
| `public/assets/voice/sfx/sfx-*.ogg`（24 个） | 新增 24 条关键音效（5,669–16,536 B；sha256/时长/响度见 `measure.json`） | — |
| `scripts/make-sfx-w7c3.py` | 新增 24 条合成配方 + 软限幅响度校准（目标 −16 LUFS，真峰 ≤ −1.5 dBTP）+ Ogg 编码 | 全文件；`master_and_encode` L517 |
| `scripts/measure-sfx-w7c3.py` | 新增实测脚本（时长/采样峰值/真峰/LUFS/削波/大小/sha256/checks + 音频副本/波形/ebur128） | 全文件 |
| `src/audio.js` | 顶部标注 L1–3；`GROUP_OF` 增补新 key L177–183；新增 7 条回退配方 L566–602；`FILE_SFX` 映射 L763–780；预载/解码 `loadFileSfx` L787、`playFileSfx` L812；`sfx()` 文件优先/失败回退 L853–880；`__lxAudioDebug` 诊断口 L956 | 见左 |
| `src/scenes.js` | 顶部标注 L1–3；`openPanel` 同 pid 重绘不重播 open + `codex_open` L3230–3242；`gain(..., quiet)` L3330；成丹只播 `alchemy_done`/`alchemy_boom` L4495–4502；事件卡回响/盖印/翻牌四选一 L7538；结局钟 + 落笔 `stopPropagation` L8073–8078、L8341–8346；说话「嗒」L11012；账本结算 L11158；破境单音 L11445–11475；剑鸣 L11611；渡劫单音 L11663 | 见左 |
| `src/yujian/fx.js` | 顶部标注 L1–2；`SFX_FILES` 云游 8 文件 L503–512；`_loadFile`/`_playFile`/`debugState` L554–593；`skill(id)` / `breakObj` / `pickup` / `insight` L635–658 | 见左 |
| `src/yujian/main.js` | 顶部标注 L1–2；`toggleJournal` 展开见闻音 L224–231；`collectPoint` 拾取 L316；`applyEvents` 破坏 L474/L487；五技能 `sound.skill` L644/681/689/719/740；`debug.audio()` L1164 | 见左 |
| `docs/packaging/L-02-rights-ledger.json` | 新增 24 条 `group=sfx` CLEAR 条目 + `w7_c3` 摘要 + `scope_note` 154 | 末尾 24 条 + `w7_c3` |
| `docs/packaging/L-02-rights-ledger.md` | 头部 W7-C3 更新；§0/§0.1 更新 154 文件 / 36,483,750 B；新增 §16（24 条清单/授权/复跑） | L5、L14–15、L30–37、§16 |
| `docs/packaging/L-03-sfx-list.md` | 头部 W7-C3 更新；摘要「文件型 SFX 25 个」；新增 §0.2 触发点→音效文件映射表 + 逐条试听清单 | L1–7、L18、L28+ |
| `docs/review/w7/C3/**` | 证据包（measure/ebur128/audio/waveforms/live/live-report/tools/LICENSE/README/verify） | — |
| `docs/handoff/REPORT_W7-C3.md` | 本报告 | — |

## 3. 实测参数

### 3.1 逐条（完整见 `docs/review/w7/C3/measure.json`；24/24 `ok=true`）

| 项 | 实测 |
|---|---|
| 条数 / 格式 | 24 条；Ogg Vorbis q4 / 44.1 kHz / 单声道 |
| 时长 | 0.50–2.45 s（按钮/说话 0.50 s；结局钟 2.45 s） |
| 大小 | 5,669–16,536 B（最小 `talk_tick`，最大 `yj_allsword`）；合计 **244,351 B**；全部 ≤ 60 KB/条 |
| 响度（EBU R128 integrated） | **−16.1 ~ −15.9 LUFS**（目标 −16.0） |
| 真峰（dBTP） | **−5.6 ~ −1.3 dBTP**（全部 ≤ −1.3） |
| 采样峰值（线性） | 0.523–0.862（全部 < 0.999） |
| 削波样本 | **0**（24 条合计 0） |
| 音色/调性 | D 宫五声（D E F# A B）；木/石/铜质感；无方波/锯齿 |

> 短瞬态（按钮/翻牌/说话嗒）若只靠线性增益会先撞真峰上限而到不了 −16 LUFS；生成器用 ceiling≈−1.8 dBFS 的 tanh 软限幅后按编码后实测 LUFS 迭代校准，因此 24 条统一在 −16±0.1 LU，同时真峰留有余量、无削波。

### 3.2 浏览器实测（`docs/review/w7/C3/live-report.json`，Playwright + Chromium）

- 主游戏 `scenes.html`：**13/13** 通过 —— 按钮 `click`、图鉴 `codex_open`、翻牌 `card_in`、事件结果失败 `bad`、回响 `echo`、纸页/命簿 `archive`、人物说话 `talk_tick`、账本结算 `ledger_settle`、破境成 `break_ok`、破境败 `break_fail`、成丹 `alchemy_done`、结局钟 `ending_bell`、落笔 `brush_write`；截图 `live/01..13-*.png`。
- 云游 `yujian.html`：**7/7** 通过 —— 五技能 `yj_nine` / `yj_slash` / `yj_rain` / `yj_seal` / `yj_allsword`、拾取 `yj_pickup`、见闻 `yj_insight`；截图 `live/19-yj-pickup.png`、`20-yj-insight.png`。
- 降级：把 `sfx-*.ogg` 换成 200 非音频内容 → `files_failed` 17 个 key，`last` 仍回退到合成配方并正常播 `codex_open`；截图 `live/21-fallback-codex.png`。
- **console error = 0**；非降级 `sfx-*.ogg` 请求全部 `200 audio/ogg`。
- 说明：本地轻量 clone 缺 baseline 已登记素材 `public/assets/hero/hero_face.png`、`public/assets/npc/b_01.png`、`public/assets/voice/bgm/*.mp3`（W6-08 / `MISSING-ASSETS.md`）；实测脚本服务器只对这些已知缺失路径返回占位（1×1 PNG / 既有 `chest_open.mp3`），不触碰任何 `sfx-*.ogg`，也不改产品文件。

### 3.3 授权台账

- `node scripts/verify-rights-ledger.mjs`：**exit 0**，`pass:true`，`matched 154/154`，一致率 **100.00%**；缺失/多余/哈希/字节/重复/字段缺失全 0；24 条新 SFX 全 `clearance=CLEAR`；包内 154 文件 / 36,483,750 B。
- 授权：项目原创程序化合成；无第三方采样/曲库/AI 音乐；构建期 Python 3（PSF-2.0）、numpy（BSD-3-Clause）、ffmpeg（LGPL-2.1+）、libvorbis（BSD-3-Clause）均不随运行时分发；条款见 `docs/review/w7/C3/LICENSE.md`。

## 4. 证据路径（`docs/review/w7/C3/`）

- `measure.json`：24 条逐条时长/采样峰值/真峰/LUFS/RMS/削波/大小/sha256/checks
- `ebur128.txt`、`generation.json`、`verify-rights-ledger.json`
- `audio/`（24 条逐字节副本）、`waveforms/`（24 张波形图）
- `live-report.json`、`live/`（16 张实测截图：01–13 主游戏、19–20 云游、21 降级）
- `tools/test-live.py`（可复跑；自动起本地静态服务 + Playwright）
- `LICENSE.md`、`README.md`（逐条试听清单 + 触发点→音效文件映射表 + 复跑命令）

## 5. 怎么验（复跑命令 + 本次结果）

```bash
# 1) 语法
node --check src/audio.js && node --check src/scenes.js \
  && node --check src/yujian/fx.js && node --check src/yujian/main.js \
  && node --check scripts/verify-rights-ledger.mjs
# 本次：exit 0（ALL_SYNTAX_OK）

# 2) 生成（固定种子；覆盖 public/assets/voice/sfx/sfx-*.ogg）
python3 scripts/make-sfx-w7c3.py
# 本次：24 条；-16.1 ~ -15.9 LUFS；真峰 -5.6 ~ -1.3 dBTP；5,669–16,536 B；size_ok 全 True

# 3) 实测并刷新证据（measure.json / ebur128.txt / audio/ / waveforms/）
python3 scripts/measure-sfx-w7c3.py
# 本次：ALL_OK=True；total_bytes=244351；lufs=-16.1..-15.9；max_tp=-1.3；clipping_total=0

# 4) 浏览器实测（自动起本地静态服务；含云游 WebGL 软渲染）
LX_CHROMIUM=/opt/google/chrome/chrome python3 docs/review/w7/C3/tools/test-live.py
# 本次：PASS=True；scenes 13/13、yujian 7/7、fallback ok；console_errors=0；sfx_audio_responses_ok=true

# 5) 授权台账
node scripts/verify-rights-ledger.mjs > docs/review/w7/C3/verify-rights-ledger.json
# 本次：exit 0；pass=true；matched 154/154；consistency_percent=100.00%
```

## 6. 已知限制

1. **云游 `yj_break` 未纳入 live 触发点**：`yj_break` 文件本体已实测（0.92 s / −16.1 LUFS / −1.7 dBTP / 0 削波），代码路径 `applyEvents` break/crack → `sound.breakObj` 已接并走合成回退；但无头下瞄准可破坏物触发真实破坏不稳定，live 覆盖 13 主游戏 + 7 云游（共 20 个真实触发点，超过 ≥8 要求）。建议 W7-C5 走查时补一次真实破坏。
2. **本地轻量 clone 基线素材缺口**：`hero_face.png`、`npc/b_01.png`、`voice/bgm/*.mp3` 缺失（W6-08 已登记）；live 脚本只对这些已知缺失路径返回占位以得到 0 console error，产品代码未改、未遮蔽任何 `sfx-*.ogg`。
3. **Ogg-only**：与 C1/C2 一致采用 Ogg Vorbis；旧 Safari 若不支持解码，`audio.js`/`yujian/fx.js` 自动回退合成配方，不报错不哑场；是否补 MP3/AAC 副本待 lead 与 C1/C2 一起定。
4. **云游实测环境**：`yujian.html` 用 Chromium 软渲染（`--use-angle=swiftshader`）跑通；真机 GPU/移动端未在本卡复测（W7-G4 可补）。
5. **短音效响度口径**：EBU R128 integrated 对 <0.5 s 瞬态按实际块计；24 条时长均 ≥0.50 s，实测口径一致；如需改为短时/LUFS-M 口径请 lead 统一。
6. **既有合成音未全删**：`SOUND` 原 55 条配方保留作回退；`src/yujian/fx.js` 原 12 个合成方法保留作回退；文件型音效优先。

## 7. 是否影响既有门禁

- `verify-rights-ledger`：**pass:true**，154/154，一致率 100%；未改校验逻辑，禁用音频/`record_only`/发布树旧音频检查全保留；新增 24 条均 `CLEAR`。
- `node --check`：改动的 4 个 JS + 校验脚本全部通过。
- 未改路由、存档 key、`src/bgm.js`、`src/title-theme.js`、`scripts/lingxu_synth.py` 等 C1/C2 文件；未跑 `build-*` / `release-check` / `publish.sh`。
- 新增运行时资产 24 个 / 244,351 B；包内 130→154 文件、36,239,399→36,483,750 B（均 ≤60 KB/条）。
- 热文件顶部已标注 W7-C3 段，便于 lead 合入时识别。

## 8. 交付与推送状态

- 本地交付分支：`deliver/W7-C3`（基于 `lingxu/integration @ 2d1fa4f`）；提交 `c715401`。
- push 状态：**已推送成功** `refs/heads/deliver/W7-C3` → `https://github.com/Hangee-AI/xiuxian-assist.git`（`* [new branch] deliver/W7-C3 -> deliver/W7-C3`，exit 0）；未 push `integration` / `main`；未 force；token 仅经临时 `GIT_ASKPASS`（Username→`x-access-token`），用后已删除脚本，未写入任何文件/报告/`.git/config`/日志。
- 远端交付分支：`origin/deliver/W7-C3` @ `c715401`（本回填提交后为新的 `deliver/W7-C3` HEAD；未 force）。
