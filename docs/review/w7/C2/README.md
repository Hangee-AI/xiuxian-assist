# W7-C2 证据包 · 四首场景 BGM

> 基线 `deliver/W7-C1 @ 4170b23` · 交付分支 `deliver/W7-C2` · 卡面 `docs/handoff/DISPATCH_W7_BRILLIANT.md` W7-C2
> 资产：`public/assets/voice/bgm/bgm-{gate,main,backhill,tribulation}-01.ogg`
> 与 C1 同一套合成/响度/编码/台账流程（`scripts/lingxu_synth.py` + `scripts/verify-rights-ledger.mjs`）

## 文件清单

| 路径 | 内容 |
|---|---|
| `gate/` `main/` `backhill/` `tribulation/` | 每首：`measure.json`、`ffprobe.json`、`ebur128.txt`、`spectrum.png`、`waveform.png`、`loop-seam.png`、音频副本 |
| `measure-summary.json` | 四首实测汇总 + 每项 checks |
| `loop-points.json` | 编码后自动选定的精确循环点（与 `src/bgm.js` 的 `TRACKS` 一致） |
| `bgm-browser.json` | Chromium 无头实测：四首加载/循环/出声、切场景交叉淡入淡出、结局、静音、移动端首次触摸解锁 |
| `verify-rights-ledger.json` | `node scripts/verify-rights-ledger.mjs` 输出（135/135，一致率 100%，5 首 BGM 全 CLEAR） |
| `LICENSE.md` | 来源、原创边界、权利归属、构建期工具条款（可点来源） |
| `tools/bgm-harness.html` | 浏览器验证页（挂载 `src/bgm.js` 与 `audio-bus.js`） |
| `tools/test-bgm.py` | Playwright 验证脚本（自动起本地静态服务，含 390×844 触屏移动端） |

## 关键实测

| 曲目 | 用途 | 循环区 / 文件时长 | 大小 | 响度 / 真峰 | 接缝二阶差比 / 高频 |
|---|---|---:|---:|---:|---:|
| 山门 | 山门全景（pano.js） | 96.0 s / 100.0 s | 1,588,408 B | −17.9 LUFS / −6.0 dBFS | 0.034× / −23.97 dB |
| 案上灯 | 主游戏（scenes.js） | 104.0 s / 108.0 s | 1,718,545 B | −17.8 LUFS / −5.7 dBFS | 0.090× / −22.06 dB |
| 后山灯火 | 后山（backhill / shijing） | 100.0 s / 104.0 s | 1,509,024 B | −17.9 LUFS / −7.0 dBFS | 0.100× / −11.81 dB |
| 渡劫 | 渡劫台 / 结局（playEnding） | 112.0 s / 116.0 s | 1,846,533 B | −17.9 LUFS / −6.0 dBFS | 0.041× / −31.65 dB |

- 全部 D 宫五声（D E F# A B）/ 60 BPM / 4/4，音色语汇与 C1《入墟》一致：古琴式拨弦、箫、远钟、暖垫、山风/雷云低噪，无鼓。
- 响度校准目标 −17.9 LUFS（与 C1 实测 −17.9 同标准）；4 首实测 −17.9 / −17.8 LUFS，真峰 ≤ −5.7 dBFS，削波 0。
- 循环：每首编码文件首尾各 2 s 环形 guard，`loopStart`/`loopEnd` 取整周期，接缝位于码流内部；生成器会在解码后的 Ogg 里搜索 ±0.5 s 的循环起点使接缝最平滑，结果写 `loop-points.json` 并同步到 `src/bgm.js`。
- 接缝实测（`measure.json`）：二阶差 ≤ 0.95× 全曲 p99.9、接缝 5 ms >6 kHz 能量相对全曲 −11.8 ~ −31.7 dB（无高频咔哒）、首尾 100 ms RMS 差 <3 dB、削波样本 0。

## 复跑命令

```bash
# 1) 重新生成四首 + 自动选循环点（写入 docs/review/w7/C2/loop-points.json）
python3 scripts/make-bgm-w7c2.py

# 2) 实测并刷新每首证据（measure/ffprobe/ebur128/频谱/波形/loop-seam/音频副本）
python3 scripts/measure-bgm-w7c2.py

# 3) 浏览器播放验证（桌面四首 + 静音/切场景/结局；移动端 390×844 首次触摸）
LX_CHROMIUM=/opt/google/chrome/chrome python3 docs/review/w7/C2/tools/test-bgm.py

# 4) 授权台账与语法
node --check src/bgm.js && node --check src/scenes.js && node --check src/pano.js \
  && node --check src/backhill/main.js && node --check src/shijing.js
node scripts/verify-rights-ledger.mjs > docs/review/w7/C2/verify-rights-ledger.json
```
