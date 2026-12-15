# REPORT_P-04 · 资产台账 / AI 披露 / 授权 / 隐私 EULA

> 状态：**第一版待反馈** · 分支 `deliver/w1-P0105`（P-01~P-05 同批）· 依据 `origin/main` @ `0c74825`

## 给用户的三行话（请用户转给 lead）

- 交了：`docs/packaging/P-04-assets-ai-legal.md`（资产来源台账 + Steam AI 披露口径中英双版 + 第三方许可清单 + 隐私/EULA 要点 + 8 条风险 + 上线前 5 件事）。
- 自检：逐项对照仓库里可查的证据（`package.json`、`scripts/gen-*.mjs`、`make-bgm-library.py`、`clean-video.py`、`fonts.js`、`bgm.js`、`docs/12-intro-video.md`、`docs/24-report.md`）；原始输出见 §3。
- 想请 lead 定：剪映 BGM 有没有购买凭证（没就换）；豆包/即梦去水印的合规判断；`walk/viewer/model` 是否进发行包；客服邮箱与生效日期。

## 1. 交付结构（对应任务卡 ①–⑤）

| 卡内要求 | 文件里的位置 | 完成度 |
|---|---|---|
| ① 资产来源台账（美术/3D/字体/BGM/音效/旁白/代码） | §1.1–§1.6 | 完整，逐项标"来源/许可状态/风险/需补动作" |
| ② Steam AI 生成内容披露口径 | §2（中英双版，可直接填表单） | 完整 |
| ③ 第三方依赖与许可清单 | §3（按 `package.json` 实际列） | 完整；`@manycore/*` 标"未确认" |
| ④ 隐私/数据说明 → EULA/隐私要点 | §4（现状 + 隐私政策 5 条 + EULA 4 条） | 完整，邮箱留待定 |
| ⑤ 风险清单 + 上线前 5 件事 | §5、§6 | 完整 |

## 2. 关键结论（不粉饰）

1. **AI 参与是主体，且必须披露**：文本、全景/舆图/CG/立绘、部分 3D、TTS 旁白、开场视频、BGM。
2. **没有运行时 AI**：`src/` 里没有任何模型调用；`docs` 记录的 3D 生成 API 只是开发脚本，且是本地 mock。这句对我们有利，已写进披露口径。
3. **没有真人配音、没有声音克隆**：`scripts/gen-voice.mjs` 只走 TTS（硅基流动 CosyVoice2 / 火山 / Azure 三选一）。
4. **最高风险是 BGM**：`scripts/make-bgm-library.py` 文件头写明"把剪映导出的音乐处理成线上曲库"——剪映曲库的商用范围与游戏内使用授权需要单独确认，不能默认可用。
5. **第二个风险是去水印**：`docs/12-intro-video.md` 写了裁切去「豆包 AI 生成」水印，`docs/24-report.md` 写了 OpenCV inpaint 去全景水印，`scripts/clean-video.py` 是可以复跑的脚本。这件事必须由 lead/法务判断是否违反平台条款，本文件只列风险不做法律结论。
6. **字体已清**：Noto Serif SC 子集 OFL 1.1（`src/fonts.js` 注释 + `assets/fonts/LICENSE-NotoSerifSC.txt`），但**打包时必须把 OFL 文本随包**。
7. **SDK 许可不明**：`@manycore/aholo-*` 四项在 `package.json` 里没有可见许可；`walk.html`/`viewer.html` 运行期会加载 viewer，建议不进发行包。

## 3. 自检原始输出（逐字粘贴）

### 3.1 依赖清单（事实源）

```text
$ cat package.json
  "scripts": { "build:all": ..., "release:check": "node scripts/release-check.mjs", ... }
  "dependencies": {
    "@manycore/aholo-sdk-asset": "^1.3.0",
    "@manycore/aholo-sdk-lux3d": "^1.9.0",
    "@manycore/aholo-sdk-world": "^1.4.0",
    "@manycore/aholo-viewer": "^1.12.0",
    "three": "^0.170.0"
  },
  "devDependencies": { "esbuild": "^0.28.2", "vite": "^5.4.11" }
```

### 3.2 素材来源证据（逐条 grep）

```text
$ head -18 scripts/make-bgm-library.py
# -*- coding: utf-8 -*-
"""曲库工具：把剪映导出的音乐处理成线上曲库 public/assets/voice/bgm/。
 - 响度统一（loudnorm I=-20），循环无缝（首 0.6s 淡入、尾 2.5s 淡出）
 - 压到 112kbps
用法：改好 JOBS 映射后 python scripts/make-bgm-library.py
"""

$ head -20 scripts/gen-voice.mjs
 * 生成开场旁白六句（替换 public/assets/voice/intro-a-1..3 / intro-b-1..3.mp3）
 *   硅基流动（推荐，国内注册，免费额度，CosyVoice2）
 *   火山引擎（音色最自然，需要 appid + token）
 *   Azure / 微软神经语音（云野 YunyeNeural 最沉）

$ head -20 scripts/gen-image.mjs
// 用 Lux3D 的 multimodal-to-image（纯 prompt 文生图）生成仙侠场景图
import { Lux3dClient } from '@manycore/aholo-sdk-lux3d';

$ head -6 scripts/clean-video.py
"""灵墟 · 视频去水印 + 转 H.264
- 从源视频逐帧读，对水印区域做 inpaint，再通过管道送给 ffmpeg 编码成浏览器能播的 H.264 mp4

$ grep -n "水印" docs/12-intro-video.md
13:## 水印是怎么去掉的
15:原始视频里「豆包 AI 生成」这个水印**会换位置**...
20:于是做法是**裁掉上下各 85 / 75 像素**...

$ grep -n "去水印" docs/24-report.md
84:3. **去水印**：不裁边，用 OpenCV inpaint 擦掉「豆包AI生成」，保留 2:1 构图（`tools/`）。
```

### 3.3 字体与音频落地方式

```text
$ head -12 src/fonts.js
/* 灵墟 · 统一衬线字体
 * 只打包一份 Noto Serif SC 子集（OFL 1.1，见 assets/fonts/LICENSE-NotoSerifSC.txt），

$ head -14 src/bgm.js
 *  - 曲库：assets/voice/bgm/bgm-1..6.mp3（日常/舆图）、battle.mp3（斗法）、ending.mp3（大限）

$ head -8 src/audio.js
/* 灵墟 · 音效（WebAudio 合成，不依赖素材文件）
 * 全项目唯一的 WebAudio 音效合成器：主界面、斗法、后山、山门全景页都走这里。
```

### 3.4 代码引用的素材目录（说明台账覆盖范围）

```text
$ grep -rho "\./assets/[a-zA-Z0-9_/-]*" src/*.js src/*/*.js | sed 's#\(\./assets/[a-zA-Z0-9_-]*\)/.*#\1/#' | sort | uniq -c | sort -rn
     21 ./assets/pano/
     11 ./assets/hero/
     10 ./assets/npc/
      7 ./assets/beasts/
      5 ./assets/scenes/
      4 ./assets/video/
      3 ./assets/voice/
      3 ./assets/cg/
      2 ./assets/hero
      1 ./assets/world/
      1 ./assets/fonts/
      1 ./assets/anim/
      1 ./assets/abyss/
```

**这些目录本身不在快照里**（快照只有 `src/`、`scripts/`、`docs/` 与入口 HTML）。所以本文件"文件"一列写的是**代码引用路径**，实际字节数与文件数需 lead 在完整工作区核对，已在文中逐处标"待核"。

### 3.5 未做的检查

- 未打开任何 `assets/` 下的实际图片/音频（快照无素材），因此**没有**对单张图做"是否含第三方 IP/真人肖像"的逐张审阅——这件工作需要在完整工作区做，已列进 §6 必做项。
- 未查询豆包/即梦/剪映/各 TTS 服务的**具体条款文本**（需登录或地区限制），因此所有相关项一律标"未确认"，不写"已获授权"。

## 4. 与其它交付的一致性

- P-02 §4-Q7 的 AI 披露段落**逐字引用**本文件 §2 的口径；跑脚本核对 `P-04 has runtime-AI clause: true | P-02 has it: true`（详见 `REPORT_P-02.md` §3）。
- P-01 README 的"授权与致谢"只写了已确认的三项（Noto Serif SC OFL、three.js/Vite/esbuild MIT），其余写"尚在整理"，与本文件的"未确认"口径一致。
- P-03 的"缺素材清单"第 6 条（无版权风险的临时音乐轨）就是本文件风险 R1 的下游动作。

## 5. 待 lead 定 / 风险

1. **剪映 BGM 购买凭证**：有没有？没有的话建议直接换曲（这件事会连带影响 P-03 预告片音轨）。
2. **去水印的合规判断**：本文件只列风险。若 lead 判断可接受，请在台账里写明依据（谁、什么时候、什么条款）。
3. **`walk.html` / `viewer.html` / `model.html` 是否进发行包**：建议不进（SDK 许可不明 + 技术演示）。
4. **AI 披露措辞的尺度**："AI 辅助生成" vs "部分内容由 AI 生成"——两句都在事实范围内，但审核尺度不同。
5. **客服邮箱 / 生效日期 / EULA 主体**（个人还是工作室）：需要 lead 给，不能编。
6. **版号**：若只上 Steam 国际版通常不需要；若考虑国内移动渠道则必须（本文件按"先 Steam"假设写）。

## 6. 改动文件清单

- `docs/packaging/P-04-assets-ai-legal.md`（新建）
- `docs/handoff/REPORT_P-04.md`（本文件）
