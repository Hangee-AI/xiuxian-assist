# W7-C1 主题曲《入墟》· 许可与来源说明

- 资产：`public/assets/voice/bgm/theme-title-01.ogg`
- 证据副本：`docs/review/w7/C1/theme-title-01.ogg`
- 大小：1,010,858 B（987.2 KB）；解码时长：72.000 s；格式：Ogg Vorbis q5 / 44.1 kHz / 立体声
- sha256：`43a31d4fd5869bd9e6c0c774b8645dac989cc20d760c6e9b5d7d8d7e8b46dc9a`
- 生成日期：2026-12-18（W7-C1）

## 权利归属与许可

- **来源**：项目自研程序化合成，生成脚本 [`scripts/make-theme-w7c1.py`](../../../../scripts/make-theme-w7c1.py)（固定随机种子 `20261218`）。
- **原创边界**：合成器仅使用代码生成的振荡器/噪声/FFT 滤波/环形卷积，未读取任何外部音频文件、采样包、曲库、录音、TTS 或生成式音乐模型输出。
- **许可**：项目原创资产，著作权归项目方，随《灵墟》游戏发行，可商用；**不要求第三方署名**（标题页制作名单已列「主题曲《入墟》· 项目程序化合成（W7-C1）」）。
- **可对外口径**：原创主题曲《入墟》（程序化合成）；运行时不调用任何模型、不联网拉取音乐。
- **L-02 登记**：`docs/packaging/L-02-rights-ledger.json` 中 `public/assets/voice/bgm/theme-title-01.ogg`，`clearance=CLEAR`；`docs/packaging/L-02-rights-ledger.md §16`。

## 构建期工具与条款（均不随游戏运行时分发）

| 工具 | 用途 | 许可 | 来源链接 |
|---|---|---|---|
| Python 3（CPython） | 运行合成/实测脚本 | PSF License 2.0 | https://docs.python.org/3/license.html |
| NumPy | 波形合成、FFT、环形卷积、实测 | BSD-3-Clause | https://numpy.org/doc/stable/license.html |
| FFmpeg | 编码 Ogg Vorbis、ffprobe、ebur128 实测 | LGPL-2.1+（系统工具） | https://ffmpeg.org/legal.html |
| libvorbis | Vorbis 编码器（经 FFmpeg 调用） | BSD-3-Clause | https://www.xiph.org/licenses/bsd/license.html |

运行时（浏览器）只通过原生 WebAudio 播放 Ogg Vorbis 文件，不依赖上述工具、不新增 npm 依赖。

## 复核命令

```bash
sha256sum public/assets/voice/bgm/theme-title-01.ogg
python3 scripts/measure-theme-w7c1.py
node scripts/verify-rights-ledger.mjs
```
