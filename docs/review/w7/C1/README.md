# W7-C1 证据包 · 主题曲《入墟》

> 基线 `lingxu/integration @ 2d1fa4f` · 交付分支 `deliver/W7-C1` · 卡面 `docs/handoff/DISPATCH_W7_BRILLIANT.md` W7-C1
> 资产：`public/assets/voice/bgm/theme-title-01.ogg`（72.000 s / 1,010,858 B / Ogg Vorbis q5 / 44.1 kHz 立体声）

## 文件清单

| 文件 | 内容 |
|---|---|
| `theme-title-01.ogg` | 音频副本（与包内文件逐字节一致，sha256 `43a31d4f…6dc9a`） |
| `measure.json` | 实测总表：时长、大小、峰值、削波数、LUFS、真峰、循环接缝、频段能量、Top 峰值、验收 checks |
| `ffprobe.json` | `ffprobe` 原始输出（容器/编码/采样率/声道/码率） |
| `ebur128.txt` | `ffmpeg ebur128=peak=true` 原始响度/真峰输出 |
| `spectrum.png` | 全曲频谱图（ffmpeg `showspectrumpic`，0–72 s） |
| `waveform.png` | 全曲波形图（ffmpeg `showwavespic`） |
| `loop-seam.png` | 循环接缝波形：末 0.4 s + 首 0.4 s，红线为接缝 |
| `encoding-compare.json` | 相同母带下 Ogg q5 vs MP3 96k 的循环接缝对比实测 |
| `title-theme-browser.json` | Chromium 无头实测：Buffer 72 s、loop=true、出声 rms、音量/静音/恢复、0 console error |
| `verify-rights-ledger.json` | `node scripts/verify-rights-ledger.mjs` 输出（131/131，一致率 100%） |
| `LICENSE.md` | 来源、原创边界、权利归属、构建期工具条款（可点来源） |
| `tools/title-theme-harness.html` | 浏览器验证页（挂载 `src/title-theme.js` 与 `audio-bus.js`） |
| `tools/test-title-theme.py` | Playwright 验证脚本（自动起本地静态服务） |

## 关键实测（`measure.json`）

- 解码：72.000 s / 3,175,200 samples；文件 1,010,858 B（≤1.2 MB）。
- 响度：−17.9 LUFS（生成目标 −18.0）；真峰 −7.4 dBFS；峰值 0.4266；削波样本 0。
- 循环接缝：末→首步差 **0.00500**（全曲中位 0.00533、p99 0.02472、百分位 46.7）；二阶差 0.00535 ≤ 全曲 p99.9 0.00561；接缝 5 ms >6 kHz 能量相对全曲 **+0.78 dB**；首尾 100 ms RMS 差 −1.46 dB。
- 频谱：250–2000 Hz 83.2%、60–250 Hz 16.6%、2–8 kHz 0.26%；主峰 D5(586.8)/A4(441.4)/E4(328.4)/D4(296.1)/A3(220.7) Hz，D 宫五声。
- 结构：60 BPM × 18 小节（72 s）：2 小节引子 → A 主题 → A′ 变奏 → B 展开 → A″ 回落；环形写入 + 环形混响，整文件无缝循环。

## 编码选型实测（生成期对比，供复核）

相同母带（72 s / −18 LUFS 目标）分别编码，解码后量接缝：

| 编码 | 大小 | 接缝步差 | 接缝二阶差 / 全曲 p99.9 | 接缝 5 ms >6 kHz 相对全曲 |
|---|---:|---:|---:|---:|
| Ogg Vorbis q5（采用） | 1,010,858 B | 0.00500（第 46.7 百分位） | 0.95× | **+0.78 dB** |
| MP3 96 kbps（弃用） | 864,906 B | 0.00260（第 21.5 百分位） | 5.35× | **+17.95 dB**（帧边界高频伪影，循环有咔哒风险） |

结论：选用 Ogg Vorbis q5。旧 Safari 若不能解码 Ogg，会在 `decodeAudioData` 失败时静默跳过（不报错、不挡页面）；是否加 MP3/AAC 副本待 lead 定（见报告残留项）。

## 复跑命令

```bash
# 1) 重新生成主题曲（固定种子；写入 public/assets/voice/bgm/theme-title-01.ogg）
python3 scripts/make-theme-w7c1.py

# 2) 实测并刷新本目录证据（不含浏览器验证）
python3 scripts/measure-theme-w7c1.py

# 3) 浏览器播放验证（Chromium 无头，自动起本地服务）
LX_CHROMIUM=/opt/google/chrome/chrome python3 docs/review/w7/C1/tools/test-title-theme.py

# 4) 授权台账 + 语法
node --check src/title-theme.js && node --check src/main.js
node scripts/verify-rights-ledger.mjs > docs/review/w7/C1/verify-rights-ledger.json
```
