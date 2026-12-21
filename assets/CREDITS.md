# 《灵墟》素材署名 / Credits（H-07）

本文件收录本项目随包分发、需要署名的第三方素材。逐项来源、许可证原文链接、下载日期与 sha256 见 `docs/art/LICENSE_LEDGER_H07.md`。

> 注（LX-INT11）：H-07 原拟入库的 4 首 Purple Planet / Geoff Harvey 环境音乐因授权口径存疑（FMA 标 CC BY 4.0，但 Purple Planet 自站条款要求售卖的游戏中商用须购买 Standard 授权），已从包内移除、不随包分发；核验记录仅保留在 `docs/art/LICENSE_VERIFY.md` 与 `docs/art/LICENSE_LEDGER_H07.md`。

## 字体

**Noto Serif SC**（子集）— Copyright 2012 Google Inc. All Rights Reserved.
SIL Open Font License 1.1：<https://openfontlicense.org/>；许可全文随包于
`assets/fonts/LICENSE-NotoSerifSC.txt`（仓库源文件 `public/assets/fonts/LICENSE-NotoSerifSC.txt`）。

## 音频（W8-D5 复核，仓库包内 31 文件全部 CLEAR）

- **项目原创程序化合成（无第三方采样/曲库/AI 音乐，不要求第三方署名）**
  - 主题曲《入墟》`public/assets/voice/bgm/theme-title-01.ogg`（72.0 s；`scripts/make-theme-w7c1.py`，见 `docs/review/w7/C1/LICENSE.md`）
  - 场景 BGM 4 首 `public/assets/voice/bgm/bgm-{gate,main,backhill,tribulation}-01.ogg`（山门 / 案上灯 / 后山灯火 / 渡劫；`scripts/make-bgm-w7c2.py`，见 `docs/review/w7/C2/LICENSE.md`）
  - 关键音效 24 条 `public/assets/voice/sfx/sfx-*.ogg`（`scripts/make-sfx-w7c3.py`，见 `docs/review/w7/C3/LICENSE.md`）
  - 山门环境音 `public/assets/voice/intro-amb.mp3`（`scripts/make-ambient.py`）
- **第三方 CC0**：开箱音效 `public/assets/voice/sfx/chest_open.mp3`（Oiboo，OpenGameArt，CC0 1.0，见下）
- 禁音频 11 个（旧剪映遗留 BGM `bgm-1..6/battle/ending`、`music/tiyuan-01.mp3`、旧 TTS 整段旁白 `intro-a-full/b-full.mp3`）已于 W8-D5 从 `public/assets/**` 删除，不随包分发。
- 对外署名口径：**AI 辅助美术（人工筛选/修整）+ 程序化音效 + 原创文本**；不写「全手绘」「零 AI」。游戏内「制作名单」示例如下：主题曲《入墟》· 项目程序化合成（W7-C1）。

## CC0 素材（不强制署名，列出来源）

- 开箱音效：“open chest SFX” by **Oiboo** — OpenGameArt，CC0 1.0
  <https://opengameart.org/content/open-chest-sfx>
- 石纹：**Monastery Stone Floor** by Amal Kumar — Poly Haven，CC0 1.0
  <https://polyhaven.com/a/monastery_stone_floor>
- 木纹：**Dark Wood** by Dario Barresi / Dimitrios Savva / Rico Cilliers — Poly Haven，CC0 1.0
  <https://polyhaven.com/a/dark_wood>
- 纸纹：**Paper001** — ambientCG，CC0 1.0
  <https://ambientcg.com/view?id=Paper001>
- 云纹：**Kloofendal 48d Partly Cloudy (Pure Sky)** by Greg Zaal / Jarod Guest — Poly Haven，CC0 1.0
  <https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky>
