# W7-C3 关键音效 · 来源与许可说明

- **资产**：`public/assets/voice/sfx/sfx-*.ogg` 共 24 条（W7-C3，2026-12-18）。
- **来源**：项目自研程序化合成（`scripts/make-sfx-w7c3.py`，Python 3 + numpy，固定随机种子）。
  全部由代码生成的正弦、三角、滤波噪声、短混响构成；**无任何外部采样、录音、曲库、TTS 或 AI 音乐素材**。
- **音色语汇**：与 W7-C1 主题曲《入墟》/ W7-C2 四首场景 BGM 一致——D 宫五声（D E F# A B）、
  木（wood block / 纸页 / 落笔）、石（stone thud / 碎裂）、铜（bronze bell / 剑鸣）质感；
  骨架只用正弦 / 三角，噪声一律先过滤波，不用方波 / 锯齿。
- **权利归属**：项目原创，著作权归项目方，随游戏发行；可商用；不要求第三方署名。
  `docs/packaging/L-02-rights-ledger.json` 中 24 条均登记为 `clearance: CLEAR`。
- **实测**：统一响度目标约 −16 LUFS（EBU R128 integrated）；实测 −16.1 ~ −15.9 LUFS；
  真峰 −5.6 ~ −1.3 dBTP；采样削波 0；单条 5,669–16,536 B（≤ 60 KB/条）。
- **构建期工具（均不随游戏运行时分发）**：
  - Python 3（PSF-2.0）— https://docs.python.org/3/license.html
  - NumPy（BSD-3-Clause）— https://numpy.org/doc/stable/license.html
  - FFmpeg（LGPL-2.1+）— https://ffmpeg.org/legal.html
  - libvorbis（BSD-3-Clause）— https://xiph.org/vorbis/
- **证据**：`docs/review/w7/C3/measure.json`、`ebur128.txt`、`audio/`、`waveforms/`、
  `generation.json`、`verify-rights-ledger.json`、`live-report.json`。
