# W7-C2 场景 BGM 四首 · 许可与来源说明

- 资产：`public/assets/voice/bgm/bgm-{gate,main,backhill,tribulation}-01.ogg`
- 证据副本：`docs/review/w7/C2/{gate,main,backhill,tribulation}/`
- 生成日期：2026-12-18（W7-C2）
- 格式：Ogg Vorbis q6 / 44.1 kHz / 立体声；文件首尾各 2 s 环形 guard，运行时按 `loopStart`/`loopEnd` 取整周期循环

## 权利归属与许可

- **来源**：项目自研程序化合成，生成脚本 [`scripts/make-bgm-w7c2.py`](../../../../scripts/make-bgm-w7c2.py)，与 W7-C1 主题曲共用 [`scripts/lingxu_synth.py`](../../../../scripts/lingxu_synth.py) 的音色、环形写入、环形混响、−18 LUFS 校准与 Ogg 编码流程；固定随机种子 `20261221`–`20261224`。
- **原创边界**：合成器仅使用代码生成的振荡器/噪声/FFT 滤波/环形卷积，未读取任何外部音频文件、采样包、曲库、录音、TTS 或生成式音乐模型输出。
- **许可**：项目原创资产，著作权归项目方，随《灵墟》游戏发行，可商用；**不要求第三方署名**。
- **可对外口径**：原创场景配乐四首（山门 / 案上灯 / 后山灯火 / 渡劫，程序化合成）；运行时不调用任何模型、不联网拉取音乐。
- **L-02 登记**：`docs/packaging/L-02-rights-ledger.json` 四条 `group=bgm` 条目，`clearance=CLEAR`；`docs/packaging/L-02-rights-ledger.md §17`。

## 逐曲事实

| 曲目 | 文件 | 循环区 | 文件时长 | 大小 | sha256 |
|---|---|---|---:|---:|---|
| 山门 | `bgm-gate-01.ogg` | 2.195057–98.195057 s（96 s） | 100.0 s | 1,588,408 B | `cc86d357…3bae3` |
| 案上灯（主游戏） | `bgm-main-01.ogg` | 2.211995–106.211995 s（104 s） | 108.0 s | 1,718,545 B | `c7681c41…8dbde` |
| 后山灯火 | `bgm-backhill-01.ogg` | 2.332177–102.332177 s（100 s） | 104.0 s | 1,509,024 B | `2b701ee8…3f1a4` |
| 渡劫 | `bgm-tribulation-01.ogg` | 2.052041–114.052041 s（112 s） | 116.0 s | 1,846,533 B | `f3992c18…e4faab` |

完整 sha256 见 `docs/review/w7/C2/{id}/measure.json` 与 `docs/packaging/L-02-rights-ledger.json`。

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
sha256sum public/assets/voice/bgm/bgm-*-01.ogg
python3 scripts/measure-bgm-w7c2.py
node scripts/verify-rights-ledger.mjs
```
