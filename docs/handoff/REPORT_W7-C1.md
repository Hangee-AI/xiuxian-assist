# REPORT_W7-C1 · 主题曲《入墟》

> 日期：2026-12-18 · 卡：W7-C1（P0）· 基线：`lingxu/integration @ 2d1fa4f` · 交付分支：`deliver/W7-C1`
> 边界：只做 C1；未动 C2（4 首场景 BGM）/ C3（音效）；未 push `integration` / `main`；未 force；未改路由与存档 key；未跑 build-* / vite / release-check / publish.sh。

## 1. 做了什么

- 原创并合成 72.000 s 可无缝循环的主题曲 **《入墟》**（D 宫五声 / 60 BPM / 18 小节；2 小节引子 → A 主题 → A′ 变奏 → B 展开 → A″ 回落，符合「主题动机 + 回落」）。
- 全程序化合成，无任何外部采样/录音/曲库/AI 音乐素材；固定随机种子 `20261218`，环形写入 + 72 s 环形混响，整文件循环无接缝。
- 交付 Ogg Vorbis q5（`public/assets/voice/bgm/theme-title-01.ogg`，1,010,858 B ≤ 1.2 MB）。
- 标题页接入：`src/title-theme.js` 用 WebAudio `decodeAudioData` + `AudioBufferSourceNode.loop=true` 播放，跟随 `lingxu.settings.v1` / `lingxu.audio.v1` 的音乐音量、BGM 开关、静音；首次手势解锁、切后台挂起/回前台续播；`src/main.js` 启动、设置说明与制作名单同步。
- 授权登记：`L-02-rights-ledger.json` 新增 `CLEAR` 条目与 `w7_c1` 摘要；`L-02-rights-ledger.md` 更新计数并新增 §16（工具与条款、实测、复跑命令）；`scripts/verify-rights-ledger.mjs` 把「包内 BGM=0」硬编码改为「包内每首 BGM 必须台账 CLEAR」（未登记/未清权仍 FAIL）。
- 证据落 `docs/review/w7/C1/`：音频副本、频谱/波形/接缝图、ffprobe/ebur128/measure JSON、浏览器播放验证、许可说明、台账校验输出。

## 2. 改哪些文件 + 行号

| 文件 | 变更 | 位置 |
|---|---|---|
| `public/assets/voice/bgm/theme-title-01.ogg` | 新增主题曲（1,010,858 B；sha256 `43a31d4fd5869bd9e6c0c774b8645dac989cc20d760c6e9b5d7d8d7e8b46dc9a`） | — |
| `src/title-theme.js` | 新增标题页主题曲播放器（解码/无缝循环/音量静音跟随/手势解锁/可见性暂停/诊断钩子） | 全文件 261 行；`startTitleTheme` L213；`titleThemeState` L221；诊断钩子 L256 |
| `src/main.js` | 引入并在标题页启动主题曲；设置文案与制作名单同步 | import L25；设置文案 L387；制作名单 L699；`startTitleTheme()` L954–955 |
| `scripts/make-theme-w7c1.py` | 新增主题曲生成器（numpy 合成 + ffmpeg/libvorbis 编码；`-fflags +bitexact` 保证可复现） | 全文件 407 行 |
| `scripts/measure-theme-w7c1.py` | 新增实测脚本（时长/大小/峰值/响度/频谱/循环接缝/证据拷贝） | 全文件 226 行 |
| `scripts/verify-rights-ledger.mjs` | BGM 校验从「必须 0 首」改为「包内 BGM 必须全部台账 CLEAR」（仍保留禁用音频/record_only 检查） | L147–152、L166–167、L436 |
| `docs/packaging/L-02-rights-ledger.json` | 新增素材条目 + `w7_c1` 摘要；`scope_note` 更新为 131 文件 | 条目 L2355–2372；`w7_c1` L3215–3230 附近 |
| `docs/packaging/L-02-rights-ledger.md` | 更新 131 文件/总字节；新增 W7-C1 说明与 §16 | 头部 L5；§0 L14–16；§0.1 L31/L37；§16 L396 起 |
| `docs/review/w7/C1/**` | 证据包（见 §4） | — |

## 3. 实测参数

### 3.1 音频本体（`docs/review/w7/C1/measure.json`、`ffprobe.json`、`ebur128.txt`）

| 项 | 实测 |
|---|---|
| 时长 | 72.000 s（解码 3,175,200 samples；ffprobe 72.000000 s） |
| 大小 / 格式 | 1,010,858 B（987.17 KB）；Ogg Vorbis q5 / 44.1 kHz / 立体声；实际码率 112,317 bps（标称流 160 kbps） |
| 响度 / 真峰 | −17.9 LUFS（生成目标 −18.0）/ −7.4 dBFS；峰值采样 0.4266；削波样本 0 |
| 循环接缝 | 末→首步差 0.005002（全曲中位 0.005330、p99 0.024718、第 46.7 百分位）；接缝二阶差 0.005352 ≤ 全曲 p99.9 0.005614（0.95×）；接缝 5 ms >6 kHz 能量相对全曲 +0.78 dB；首尾 100 ms RMS 差 −1.46 dB |
| 频谱 | 能量 83.2% 在 250–2000 Hz、16.6% 在 60–250 Hz、0.26% 在 2–8 kHz；主峰 586.8 / 441.4 / 328.4 / 296.1 / 220.7 Hz（D5/A4/E4/D4/A3，D 宫五声）；频谱质心 431.8 Hz |
| 编码选型 | 同母带对比 MP3 96 kbps：接缝二阶差 5.35× p99.9、高频 +17.95 dB（帧边界伪影）；故采用 Ogg Vorbis（对比数据 `encoding-compare.json`） |

### 3.2 标题页播放（`docs/review/w7/C1/title-theme-browser.json`）

- Chromium 无头（Playwright）实测 **pass=true**，11/11 默认检查通过：
  - 音频文件 HTTP 200 `audio/ogg`；Buffer `duration=72`；`loop=true`；
  - 播放中 `rms≈0.037`、`currentTime` 持续推进；
  - 关闭 BGM → 增益/输出归零；重新打开 → 恢复出声；
  - 静音 → 归零；取消静音 → 恢复；
  - 0 console error / pageerror；
  - `--autoplay-policy=no-user-gesture-required` 下无需点击即自动起播，淡入后 `rms≈0.0437`、0 error。
- 说明：无头 Chromium 对 AudioContext 自动放行，`blocked-before-gesture` 分支未能在该环境观测；代码已在 `pointerdown/mousedown/touchstart/keydown/click` 绑定首次手势解锁（`src/title-theme.js` `onGesture`/`bindEvents`）。

### 3.3 授权台账

- `node scripts/verify-rights-ledger.mjs`：**exit 0**，`pass:true`，`matched 131/131`，一致率 **100.00%**，缺失/多余/哈希/字节/重复/字段缺失全 0；`record_only.bgm_audio_files_in_package=1` 且 `bgm_files_all_ledger_cleared=true`，4 首 Purple Planet 仍缺席（`all_absent=true`），禁用音频 0 命中。
- 授权：项目原创程序化合成；无第三方采样/曲库/AI 音乐；构建期仅用 Python 3（PSF-2.0）、NumPy（BSD-3-Clause）、FFmpeg（LGPL-2.1+）、libvorbis（BSD-3-Clause），均不随运行时分发；条款链接见 `docs/review/w7/C1/LICENSE.md`。

## 4. 证据路径（`docs/review/w7/C1/`）

- `theme-title-01.ogg`：音频副本（与包内逐字节一致，sha256 `43a31d4f…6dc9a`）
- `measure.json`、`ffprobe.json`、`ebur128.txt`、`encoding-compare.json`
- `spectrum.png`（全曲频谱）、`waveform.png`（全曲波形）、`loop-seam.png`（末 0.4 s + 首 0.4 s 接缝波形）
- `title-theme-browser.json`：浏览器播放/循环/音量/静音实测
- `verify-rights-ledger.json`：台账校验输出
- `LICENSE.md`：来源、原创边界、权利归属、构建期工具条款
- `README.md`：证据清单、实测摘要、编码选型、复跑命令
- `tools/title-theme-harness.html`、`tools/test-title-theme.py`：浏览器验证页与 Playwright 脚本

## 5. 怎么验（复跑命令 + 本次结果）

```bash
# 1) 语法
node --check src/title-theme.js && node --check src/main.js && node --check scripts/verify-rights-ledger.mjs
# 本次：exit 0（无输出）

# 2) 生成（固定种子；确定性输出；覆盖 public/assets/voice/bgm/theme-title-01.ogg）
python3 scripts/make-theme-w7c1.py
# 本次：duration=72.000s samples=3175200 bytes=1010858 (987.2 KB) dur_ok=True size_ok=True peak_ok=True
# 连续两次生成 sha256 均为 43a31d4fd5869bd9e6c0c774b8645dac989cc20d760c6e9b5d7d8d7e8b46dc9a

# 3) 实测并刷新证据（本目录 measure/ffprobe/ebur128/频谱/波形/接缝图/音频副本）
python3 scripts/measure-theme-w7c1.py
# 本次：checks 8 项全 true；duration=72.0 lufs=-17.9 true_peak=-7.4 boundary_step=0.005002 p99_step=0.024718

# 4) 浏览器播放验证（自动起本地静态服务；Chromium 无头）
LX_CHROMIUM=/opt/google/chrome/chrome python3 docs/review/w7/C1/tools/test-title-theme.py
# 本次：pass=true；default_checks 11/11 true；autoplay_started=true，rms=0.0437，errors=[]

# 5) 授权台账校验
node scripts/verify-rights-ledger.mjs
# 本次：exit 0；pass=true；matched 131/131；consistency_percent=100.00%；
#       record_only.bgm_files_all_ledger_cleared=true；files_not_in_ledger=[]
```

## 6. 已知限制

1. **无头 Chromium 自动放行 AudioContext**：`blocked-before-gesture` 未能实测；真实桌面 Chrome 首次加载若被自动播放策略拦截，会在首次点击/按键时解锁（`onGesture`），代码路径已具备但需真实浏览器点按验证（W7-G4/C4 可补）。
2. **旧版 Safari 对 Ogg Vorbis 的解码支持不确定**：若 `decodeAudioData` 失败，`title-theme.js` 会记录 `error` 并静默跳过，不报错、不挡页面；是否补 MP3/AAC 副本或交叉淡化待 lead 定。
3. 主题曲为纯程序化合成、听感偏古琴/箫/远钟氛围（无鼓）；若 lead/用户认为不够抓耳，可在此生成器上继续调参，不影响台账/接线。
4. `src/bgm.js` 的场景曲库（C2）与音效（C3）未在本卡范围；`P-28` 的 10 段 BGM 表仍为规划态，未在本卡改动（避免与 C2/C5 文档冲突）。

## 7. 是否影响既有门禁

- `verify-rights-ledger`：`pass:true`、131/131、100%；校验逻辑由「BGM 必须 0 首」改为「包内 BGM 必须全部台账 CLEAR」，未放宽未授权音频/禁用音频检查（11 个禁用路径与 4 首 Purple Planet `record_only` 仍拦截/缺席）。
- `node --check`：改动的 3 个 JS 文件全部通过。
- 未跑 `build-*` / `vite` / `release-check` / `publish.sh`；未改路由、存档 key、`src/bgm.js`、`src/audio.js`、`sw.js`。
- 新增运行时资产使包体 130→131 文件、36,239,399→37,250,257 B（+987 KB），仍在 1.2 MB/文件约束内。

## 8. 残留待拍板

1. **Safari 兼容**：是否接受 Ogg-only（当前 987 KB，循环最干净），还是再补一份 MP3/AAC 副本并把体积上限放宽到两文件？（当前卡面 ≤1.2 MB 单文件已满足）
2. **授权/发行口径**：制作名单已写「《入墟》· 项目程序化合成（W7-C1）」；对外商店页/预告片复用是否沿用「原创主题曲《入墟》（程序化合成）」表述，待 lead 在 W7-F1/F2 统一。
3. **P-28 / P-06 文档同步**：`P-28-audio-plan.md` 仍写「标题页静默/合成古琴、无文件 BGM」；本卡未改 P-28（避免与 C2/C5 冲突），建议 lead 或 C2 合入时同步。
4. **真实浏览器手势解锁**：受无头环境限制未实测拦截分支，建议 W7-G4 在真实 Chrome/Edge/Safari 冒烟时补一次「首载无手势静音 → 点击后起播」记录。
