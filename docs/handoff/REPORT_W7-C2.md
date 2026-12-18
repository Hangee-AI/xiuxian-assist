# REPORT_W7-C2 · 场景 BGM 4 首（山门 / 案上灯 / 后山灯火 / 渡劫）

> 日期：2026-12-18 · 卡：W7-C2（P0）· 基线：`deliver/W7-C1 @ 4170b23` · 交付分支：`deliver/W7-C2`
> 边界：只做 C2；未动 C3（音效）/ C5（声音走查）；未 push `integration` / `main`；未 force；未改路由与存档 key；未跑 `build-*` / `vite` / `release-check` / `publish.sh`。
> 口径：R-18-08（1.0-rc 指标口径）；本卡不涉及对外数字口径变动。

## 1. 做了什么

- 按卡面写 4 首场景 BGM（全部 **D 宫五声 D E F# A B / 60 BPM / 4/4**，与 W7-C1 主题曲《入墟》同一调性/配器语汇：古琴式拨弦、箫、远钟、暖垫、山风/雷云低噪，无鼓）：
  - **山门** `bgm-gate-01.ogg`：古琴/笛，静远；`panorama.html` 山门全景（后山/雾林→后山曲、渡劫台→渡劫曲）。
  - **案上灯（主游戏）** `bgm-main-01.ogg`：砚心/案上灯，温暖；`scenes.html` 2D 主游戏默认曲。
  - **后山灯火** `bgm-backhill-01.ogg`：幽深 + 远处灯火双音主题；`backhill.html` / `shijing.html`（后山秘境）与 panorama 后山/雾林。
  - **渡劫** `bgm-tribulation-01.ogg`：紧张（低音脉冲/雷云涌动）→ 开阔（云开分解和弦）→ 收束（主题回归）；渡劫面板/渡劫台、大限/结局（`playEnding()`/`setMode('battle')`）。
- 与 C1 共用同一套生成/实测/台账流程：抽出 `scripts/lingxu_synth.py`（C1 与 C2 共用音色、环形写入、环形混响、响度校准、Ogg 编码；**C1 重新生成 sha256 仍为 `43a31d4f…6dc9a` 未变**）；`scripts/make-bgm-w7c2.py` 生成四首并自动选循环点；`scripts/measure-bgm-w7c2.py` 实测；`scripts/verify-rights-ledger.mjs` 未改逻辑，仍按「包内 BGM 必须全部台账 CLEAR」校验。
- 无缝循环：全部事件环形写入 + 环形混响；编码文件首尾各加 2 s 环形 guard，`loopStart`/`loopEnd` 取整周期（循环点在码流内部，避开 Ogg 编码器首尾块误差）；生成器在解码 Ogg 内搜索 ±0.5 s 最优循环起点并写 `docs/review/w7/C2/loop-points.json`，`src/bgm.js` 的 `TRACKS` 使用同一组数值。
- 重写 `src/bgm.js`：WebAudio `decodeAudioData` + `AudioBufferSourceNode.loop=true` + `loopStart/loopEnd` 精确循环；场景切换/结局 0.7–1.0 s 交叉淡入淡出；音量/静音跟随 `audio-bus.js` 的 music 通道（×0.85）；首次 `pointerdown/mousedown/touchstart/keydown/click` 手势解锁（移动端先加载后触摸即可播）；切后台挂起/回前台续播；保留 `startSynth()` 现场古琴回退；兼容旧 API（`start/stop/setScene/setMode/playEnding/setPick/trackCount/playing/setLevel/savePosition/debugState`）。
- 接线：`scenes.js`（主游戏、渡劫面板进出切曲、大限/结局 `playEnding`、设置文案与 4 首曲名）、`pano.js`（山门/后山/渡劫台场景映射）、`backhill/main.js` 与 `shijing.js`（后山曲，首次交互起播）。标题页继续由 C1 `src/title-theme.js` 播《入墟》，未改动。
- 授权：4 首入 `L-02-rights-ledger.json`（135/135、`clearance=CLEAR`、`pass:true`、一致率 100%），`L-02-rights-ledger.md` 更新计数与 §17；与 W6-15 禁音 11 路径零冲突。
- 证据落 `docs/review/w7/C2/`：每首 `measure.json`、`ffprobe.json`、`ebur128.txt`、`spectrum.png`、`waveform.png`、`loop-seam.png`、音频副本；加 `loop-points.json`、`measure-summary.json`、`bgm-browser.json`、`verify-rights-ledger.json`、`LICENSE.md`、`README.md`、`tools/`。

## 2. 改哪些文件 + 行号

| 文件 | 变更 | 位置 |
|---|---|---|
| `public/assets/voice/bgm/bgm-gate-01.ogg` | 新增山门曲（1,588,408 B；sha256 `cc86d357…3bae3`） | — |
| `public/assets/voice/bgm/bgm-main-01.ogg` | 新增主游戏曲（1,718,545 B；sha256 `c7681c41…8dbde`） | — |
| `public/assets/voice/bgm/bgm-backhill-01.ogg` | 新增后山曲（1,509,024 B；sha256 `2b701ee8…3f1a4`） | — |
| `public/assets/voice/bgm/bgm-tribulation-01.ogg` | 新增渡劫/结局曲（1,846,533 B；sha256 `f3992c18…e4faab`） | — |
| `scripts/lingxu_synth.py` | 新增 C1/C2 共用合成库（音色/环形混响/响度校准/编码；`encode_track` 支持 guard） | 全文件 277 行；`encode_track` L230 |
| `scripts/make-theme-w7c1.py` | 改为引用共用库；生成结果 sha256 未变 | 全文件 |
| `scripts/make-bgm-w7c2.py` | 新增四首生成器 + 循环点自动搜索 + `loop-points.json` | 全文件 635 行；`find_loop_offset` L522 |
| `scripts/measure-bgm-w7c2.py` | 新增四首实测脚本（按 loop 区测接缝/频谱/响度） | 全文件 283 行 |
| `src/bgm.js` | 重写为四首场景 BGM 引擎（场景切换/交叉淡入淡出/音量静音/手势解锁/后台暂停/古琴回退/诊断口） | 全文件 670 行；`TRACKS` L26；`start` L509；`setScene` L527；`playEnding` L553；`startSynth` L462 |
| `src/scenes.js` | 主游戏接 4 首场景曲；渡劫面板进/出切曲；曲名/设置文案；移动端 touch 起播 | L3198、L3267–3268、L8071、L8338、L9361、L11789–11799 |
| `src/pano.js` | 山门/后山/渡劫台场景映射；touch 起播；曲名/文案 | L2015–2029、L2291、L2425 |
| `src/backhill/main.js` | 引入 `bgm.js`；首次交互起后山曲 | L35、L10641–10649 |
| `src/shijing.js` | 引入 `bgm.js`；首次交互（含触摸）起后山曲 | L18、L171–180 |
| `docs/packaging/L-02-rights-ledger.json` | 新增 4 条 `group=bgm` CLEAR 条目 + `w7_c2` 摘要 + `scope_note` 135 | `assets` 末 4 条、`w7_c2`、`scope_note` |
| `docs/packaging/L-02-rights-ledger.md` | 头部 W7-C2 更新；§0/§0.1 更新 135/43,912,767 B；新增 §17 | L6–7、L15–17、L33、L39、§17 L465+ |
| `docs/review/w7/C2/**` | 证据包（见 §4） | — |
| `docs/handoff/REPORT_W7-C2.md` | 本报告 | — |

## 3. 实测参数

### 3.1 逐曲（完整见 `docs/review/w7/C2/<id>/measure.json`）

| 曲目 | 循环区（loopStart–loopEnd） | 文件时长 | 大小 | 响度 / 真峰 | 削波 | 接缝二阶差比 / >6 kHz | 首尾 100 ms RMS 差 |
|---|---|---:|---:|---:|---:|---:|---:|
| 山门 | 2.195057–98.195057 s（96.0 s） | 100.0 s | 1,588,408 B（1,551.2 KB） | −17.9 LUFS / −6.0 dBFS | 0 | 0.034× / −23.97 dB | +0.49 dB |
| 案上灯 | 2.211995–106.211995 s（104.0 s） | 108.0 s | 1,718,545 B（1,678.3 KB） | −17.8 LUFS / −5.7 dBFS | 0 | 0.090× / −22.06 dB | +2.19 dB |
| 后山灯火 | 2.332177–102.332177 s（100.0 s） | 104.0 s | 1,509,024 B（1,473.7 KB） | −17.9 LUFS / −7.0 dBFS | 0 | 0.100× / −11.81 dB | +0.01 dB |
| 渡劫 | 2.052041–114.052041 s（112.0 s） | 116.0 s | 1,846,533 B（1,803.3 KB） | −17.9 LUFS / −6.0 dBFS | 0 | 0.041× / −31.65 dB | −0.45 dB |

- 格式统一 Ogg Vorbis q6 / 44.1 kHz / 立体声（C1 主题曲为 q5；C2 四首同 q6 以降低码流内部循环点量化误差）。
- 响度校准目标 −17.9 LUFS（与 C1 实测 −17.9 同标准）；4 首实测 −17.9 / −17.8 LUFS（差 0.1 LU），真峰 ≤ −5.7 dBFS，无削波；谱能量集中在 60–2000 Hz（各曲 96%–99%），无 8 kHz 以上能量。
- 循环接缝：首尾步差 0.000012–0.000426（全曲 p99 0.0146–0.0241）；二阶差 ≤ 0.100× 全曲 p99.9；接缝 5 ms >6 kHz 能量相对全曲 −11.8 ~ −31.7 dB；首尾 100 ms RMS 差 <3 dB；每首 8 项 checks 全 `true`（`measure-summary.json`）。
- 循环实现：环形写入 + 环形混响；编码 guard 2.0 s（首尾接同一曲的对应片段）；`loopStart/loopEnd` 为码流内部时间；`src/bgm.js` 按同值设置 `AudioBufferSourceNode.loopStart/loopEnd`。

### 3.2 浏览器播放（`docs/review/w7/C2/bgm-browser.json`）

- Chromium 无头（Playwright）实测 **pass=true**：
  - 桌面：四首依次 `setScene`，Buffer 时长 100/108/104/116 s、`loop=true`、`loopStart/loopEnd` 与实测一致、均出声 `rms>0.002`、`currentTime` 推进、0 console/page error；
  - 切场景（渡劫→主游戏）与 `playEnding()`（切渡劫曲并保持 `ending=true`）通过，`voices ≤ 2`（无叠音轨）；
  - 关 BGM / 静音 → `masterGain≈0`、`rms≈0`；恢复后重新出声；
  - 移动端（390×844，`has_touch`）：先 `start('backhill')` 加载、首次触摸后 `contextState=running`、出声、loop=true、0 error；
  - 20 项桌面 checks + 5 项移动端 checks 全 true；音频请求全部 HTTP 200 `audio/*`。

### 3.3 授权台账

- `node scripts/verify-rights-ledger.mjs`：**exit 0**，`pass:true`，`matched 135/135`（131+4），一致率 100.00%；缺失/多余/哈希/字节/重复/字段缺失全 0；`record_only.bgm_audio_files_in_package=5` 且 `bgm_files_all_ledger_cleared=true`、`bgm_files_uncleared=[]`；4 首 Purple Planet `record_only` 仍全缺席（`all_absent=true`）；禁用音频 0 命中。
- 授权：项目原创程序化合成；无第三方采样/曲库/AI 音乐；构建期仅 Python 3（PSF-2.0）、NumPy（BSD-3-Clause）、FFmpeg（LGPL-2.1+）、libvorbis（BSD-3-Clause），均不随运行时分发；条款链接见 `docs/review/w7/C2/LICENSE.md`。
- 与 W6-15 禁音清单零冲突：`bgm-1..6.mp3`、`battle.mp3`、`ending.mp3`、`tiyuan-01.mp3`、`intro-a/b-full.mp3` 均未进包、未接线。

## 4. 证据路径（`docs/review/w7/C2/`）

- 每首（`gate/`、`main/`、`backhill/`、`tribulation/`）：
  - `measure.json`（时长/大小/峰值/响度/接缝/频谱/8 项 checks）
  - `ffprobe.json`、`ebur128.txt`
  - `spectrum.png`（全曲频谱）、`waveform.png`、`loop-seam.png`（循环区末 0.4 s + 首 0.4 s，中线为循环点）
  - 音频副本（与包内逐字节一致）
- `loop-points.json`：四首精确循环点（生成器输出，`src/bgm.js` 同值）
- `measure-summary.json`：四首实测汇总
- `bgm-browser.json`：桌面/移动端浏览器实测
- `verify-rights-ledger.json`：台账校验输出（135/135）
- `LICENSE.md`、`README.md`
- `tools/bgm-harness.html`、`tools/test-bgm.py`

## 5. 怎么验（复跑命令 + 本次结果）

```bash
# 1) 语法
node --check src/bgm.js && node --check src/scenes.js && node --check src/pano.js \
  && node --check src/backhill/main.js && node --check src/shijing.js \
  && node --check scripts/verify-rights-ledger.mjs
# 本次：exit 0

# 2) 生成（固定种子；四首 + 自动循环点；可复现：gate 重跑 sha256 不变）
python3 scripts/make-bgm-w7c2.py
# 本次：96/104/100/112 s，lufs=-17.9，loop=[…]，dur_ok=True
# 重复生成 gate：sha256 仍 cc86d357679989da57032e8bbc3d3534e7fe323c8cc6c9a749270ea6b123bae3
# C1 主题曲重新生成：sha256 仍 43a31d4fd5869bd9e6c0c774b8645dac989cc20d760c6e9b5d7d8d7e8b46dc9a

# 3) 实测并刷新证据
python3 scripts/measure-bgm-w7c2.py
# 本次：四首 all_ok=true；-17.9/-17.8 LUFS；接缝 d2 0.034–0.100×、HF -11.8 ~ -31.7 dB

# 4) 浏览器播放验证（Chromium 无头；桌面四首 + 静音/切场景/结局 + 移动端触摸）
LX_CHROMIUM=/opt/google/chrome/chrome python3 docs/review/w7/C2/tools/test-bgm.py
# 本次：pass=true；desktop 20/20、mobile 5/5

# 5) 授权台账
node scripts/verify-rights-ledger.mjs > docs/review/w7/C2/verify-rights-ledger.json
# 本次：exit 0；pass=true；matched 135/135；consistency_percent=100.00%；
#       record_only.bgm_files_all_ledger_cleared=true；files_not_in_ledger=[]
```

## 6. 已知限制

1. **未跑构建/发布**：按边界未跑 `build-*`/`vite`；`scenes.js`/`pano.js`/`backhill/main.js`/`shijing.js` 的改动已通过 `node --check` 与模块级浏览器实测，但**未在构建后的整页里走查**（`backhill.html`/`shijing.html` 的构建产物由 lead 重建后带入）；建议 W7-C5/G4 在真实构建页补一次触点走查。
2. **浏览器无头限制**：Chromium 无头对 AudioContext 自动播放策略较宽；移动端测试是 390×844 触屏模拟（Playwright `has_touch`），非真机 iOS/Android；真实设备首次手势解锁路径代码已具备（`pointerdown/mousedown/touchstart/keydown/click`），建议 W7-G4 真机冒烟补录。
3. **主游戏响度 −17.8 LUFS**：与 C1 −17.9 差 0.1 LU（同一目标 −17.9、编码后实测抖动）；如 lead 要求四首+主题曲严格同为 −17.9，可只重跑该曲或把校准容差收紧后微调目标，但会改变文件 sha256/台账/证据。
4. **循环点在 guard 内偏移**：为避开 Ogg 编码器首尾块误差，循环起点比 2.0 s 多偏移 0.05–0.33 s（`loop-points.json`）；Ogg 注释未写循环元数据，循环点由 `src/bgm.js` 常量与证据文件承载，若后续换 `audio` 元素播放需同步。
5. **`src/bgm.js` 保留 `startSynth()` 古琴回退**：仅在文件缺失/解码失败时触发，未在正常路径播放；C1 标题主题曲仍用独立 `src/title-theme.js`（未改）。
6. **发布树/线上旧 P0 仍是 lead 侧**：仓库包内 5 首 BGM 全 CLEAR，但旧发布树 `efbdd46` 仍有 8 首未授权遗留 BGM；需 lead 重建发布树并从 `dist-share` 清掉后再上线。

## 7. 是否影响既有门禁

- `verify-rights-ledger`：`pass:true`，135/135，一致率 100%；逻辑未放宽（BGM 仍逐首要求台账 CLEAR，禁用音频/`record_only`/发布树旧音频检查全保留）。
- `node --check`：改动的 JS 全部通过。
- 未改路由、存档 key、`src/audio.js`、`src/audio-bus.js`、`src/title-theme.js`、`sw.js`。
- 新增运行时资产 4 个 / 6,662,510 B，包内 135 文件 / 43,912,767 B；均在 Ogg q6、体积可控范围。

## 8. 残留待拍板（含 C1 的 Ogg-only 问题）

1. **C1 留下的 Ogg-only 问题（不自己拍，给成本判断）**：
   - 现状：四首 C2 与 C1 主题曲**统一 Ogg Vorbis**（C2 q6、C1 q5）；`bgm.js`/`title-theme.js` 解码失败时 C2 回退 `startSynth()` 古琴、C1 静默跳过，不报错不挡页面。
   - 方案 A（保持 Ogg-only）：0 新增文件/0 包体；Chromium/Edge/Firefox/现代 Safari 若支持 Ogg 则正常，旧 Safari 可能无 BGM（C2 听古琴合成回退）。成本：0。
   - 方案 B（补 AAC/M4A 或 MP3 兼容副本）：需为 4+1 首各增 1 份副本（MP3 128–160 kbps 约 +1.5–1.9 MB/首，AAC 约 +1.2–1.6 MB/首 → 包体约 +6–9 MB）；代码加「能力探测→优先 Ogg→失败取副本」分支；需重新生成/实测循环接缝（M4A/MP3 有编码器延迟/帧边界，需同 guard+offset 验证）并新增 5 条台账；工作量约半天内、无新增授权风险（同原创素材）。
   - 建议（待 lead 定）：若目标渠道/浏览器含旧 Safari 且要求完整 BGM，选 B 且优先 AAC/M4A（体积更小）；若只保现代浏览器/Steam 桌面 Chromium，选 A 并在商店/FAQ 注明音频格式支持。**本卡未自行补副本**。
2. **P-28 / P-06 文档同步**：`P-28-audio-plan.md` 仍是旧 10 段规划（含 `bgm-gate-01.mp3` 等旧名/旧时长），`P-06-audio-voice.md` 仍写 `src/bgm.js` 随机 `bgm-1..6`；本卡未改以免与 C5/包装文档冲突，建议 lead 或 C5 按已落地 4 首事实同步。
3. **P-28 / 旧发布树重建**：`L-02-publish-tree-ledger.json` 仍是 `efbdd46` 快照；需 lead 重建发布树时把 5 首新 BGM 及 `scenes.js/pano.js` 新代码带入并重算发布树台账。
4. **`pano.js` 多场景映射口径**：山门/广场/藏经阁用山门曲，后山/雾林用后山曲，渡劫台用渡劫曲；如 lead 认为「藏经阁/丹房等也应保持山门曲」或「渡劫台应等登台才切曲」，可在 `panoBgmScene()` L2016 一处调整。
5. **`src/bgm.js` 的 `setMode('battle')` 仍 0 调用点**：已将 battle 映射到第 4 首《渡劫》并保留 API；如后续斗法/破境接 `setMode('battle')`，无需再加文件，但需确认「斗法」是否共用渡劫曲。
