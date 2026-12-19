结论：部分 PASS（成片、技术、口径、镜头表与来源清单全部通过；W7 AI 辅助美术素材按 R-19-03 仍为 BLOCKED，待用户/lead 完成 Steamworks AI 披露回执与平台条款；本片未使用任何第三方音乐/视频/图片，未宣称素材已清权）

# REPORT W8-B1 · 主预告片 45–60s（16:9 1080p）+ 竖屏 30s

> 2026-12-19 · W8-B1（批 1，B 轨宣发）· 基线 `origin/main@5908541` · 交付分支 `deliver/W8-B1`
> 口径：`docs/handoff/RULINGS_2026-12-19.md` R-19-01（唯一口径：755 事件 / 约 38.6 万字 / 12 类结局）与 R-19-03（AI 辅助美术披露、不写全手绘/零 AI）。
> 依据：`docs/handoff/DISPATCH_W8_1_0_RELEASE.md` W8-B1 卡。
> 素材：W7 高光 CG / 1.0-rc.1 实机截图 / W7-B5 过场 / W7-C1-C3 音乐音效（均从 `origin/integration@e2de4f80` 只读取用；未 checkout 覆盖工作区、未改任何 W7 文件）。
> 未改热文件（`src/scenes.js`、`scenes.html`、`index.html`、`src/life.js`、`scripts/publish.sh`）；未跑 `build-*` / `vite` / `release-check` / `publish.sh`；未部署；未 force；未推 `main` / `lingxu/integration`。

## 0. 交付摘要

- 已剪 **16:9 主预告 56.0s（1920×1080 / 30fps / H.264 + AAC 立体声）** 与 **9:16 短版 30.0s（1080×1920 / 30fps）**，均 100% 可解码播放、无黑屏段、无削波。
- 附 **横/竖封面帧**、**横/竖镜头表（md + csv，含时间/画面/字幕/音乐）**、**源素材清单（37 条，含 sha256 与授权状态）**、**sha256sums.txt** 与可复跑脚本 `deliver/W8-B1/build_trailer.py`。
- 音轨 = W7-C1 主题曲《入墟》+ W7-C2 场景 BGM（main/tribulation）+ W7-C3 音效；全部项目原创程序化合成（L-02 `CLEAR`），无第三方曲目、无占位音、无 AI 视频。
- 字幕烧录为中文，数字只用 R-19-01：片尾 `755 张事件卡 · 约 38.6 万字 · 12 类结局`；旧数字（687 / 322,508 / 324,488 / 42 / 46 / 118 / 0.13%）在交付文本中 **0 命中**。
- 片尾含 R-19-03 披露短句：`AI 辅助美术（人工筛选/修整）· 程序化音效 · 原创文本`；不写「全手绘」「零 AI」，不写发售日/价格/发行商/平台关系。
- 交付提交：`c8a17820311b1e78b1ecc7ca52e700af21e1e221`（`feat(W8-B1): 1.0 主预告片 16:9 56s + 竖屏 30s、封面帧、镜头表与源清单`）。

## 1. 文件清单与哈希

目录 `docs/store/trailer/`（`sha256sums.txt` 同源）：

| 文件 | 规格 | 大小 | SHA-256 |
|---|---|---:|---|
| `lingxu-1.0-trailer-16x9-1080p.mp4` | 1920×1080 / 30fps / 56.0s / H.264 High yuv420p + AAC 192k 48k stereo | 30,665,833 B | `9f434015e98197f382a136c0c51f86dc0dc899eadcf5d8e6120dadd918dcf68b` |
| `lingxu-1.0-trailer-9x16-30s.mp4` | 1080×1920 / 30fps / 30.0s / H.264 High yuv420p + AAC 192k 48k stereo | 10,730,444 B | `5a4a4555f6d405367b32289d92968fc31c8c3fd0f9192967a2258a64471bc30e` |
| `cover-16x9.jpg` | 1920×1080（片头 1.6s 帧） | 825,318 B | `5453b94b67f95563a21981515a6a7c0ca89b868ec868982d1ddb6aa46057d487` |
| `cover-9x16.jpg` | 1080×1920（片头 1.4s 帧） | 724,931 B | `247ba2f7a87a7a572c86be1190615233c1fc51000660ce5cadfc647ead03b7b1` |
| `SHOTLIST-16x9.md` / `.csv` | 16 镜 / 4 组内快切（时间/画面/字幕/音乐） | 2,843 / 2,127 B | `9a91f907…` / `85f7b7b9…` |
| `SHOTLIST-9x16.md` / `.csv` | 9 镜（时间/画面/字幕/音乐） | 1,715 / 1,125 B | `18fdb1ee…` / `b63e010a…` |
| `README.md` | 规格/来源/授权/复跑说明 | 6,634 B | 见 `sha256sums.txt` |
| `sha256sums.txt` | 上述文件校验和 | — | — |

辅助交付 `deliver/W8-B1/`：

| 文件 | 说明 |
|---|---|
| `build_trailer.py` | 逐帧渲染 + 混音 + 镜头表生成（Pillow/numpy/ffmpeg，Noto Serif CJK SC） |
| `source-manifest.json` | 37 条源素材：分支/路径/字节/sha256/授权状态 + 说明 |
| `sources/p20-s18-endingchapter-v1.0.0-rc.1-1920x1080.png` | 从 `origin/integration:deliver/W7-SS/...` 只读取出（1,197,530 B） |
| `sources/transition-yujian-1440-1.4s.mp4` | 由 `origin/integration:docs/review/w7/B5/after/videos/1440-after.mp4` 8.35–9.75s 裁出并放大到 1920×1080（306,480 B） |
| `sources/_comp-e18-aheng.jpg` / `_comp-e22-shen.jpg` | 脚本派生的 B2 插画 + B3 立绘合成底（953,795 / 1,114,319 B） |

> 成片在仓库内（单文件 30.7MB / 10.7MB，<100MB 仓限），无需另放 `deliver/W8-B1/` 大文件。

## 2. 验收逐条对照

| 卡面要求 | 实测/实现 | 证据 | 结果 |
|---|---|---|---|
| 用 W7 高光 CG/截图/过场/音乐剪 1 条 16:9 预告 45–60s / 1080p | 56.0s / 1920×1080 / 30fps；含 W7-gallery 高光 CG（08/11/12/13）、1.0-rc.1 实机截图（事件卡/因果账/回响/斗法/丹道/三问/命格/图鉴/终章）、W7-B5 过场、W7-B2/B3 人物高光、W7-C1/C2/C3 音轨 | `ffprobe` 见 §4；`SHOTLIST-16x9.md` | ✅ |
| 1 条 9:16 短版（30s） | 30.0s / 1080×1920 / 30fps，独立竖屏画框构图（非横版裁切）；9 镜 | `ffprobe` 见 §4；`SHOTLIST-9x16.md` | ✅ |
| 封面帧 | `cover-16x9.jpg` 1920×1080、`cover-9x16.jpg` 1080×1920（取自片头，含标题+钩子） | 文件哈希见 §1 | ✅ |
| 剪辑脚本（镜头表：时间/画面/字幕/音乐） | `SHOTLIST-16x9.md/.csv`（16 镜）、`SHOTLIST-9x16.md/.csv`（9 镜）；含镜号/入出点/时长/画面来源/字幕/音乐音效 | 文件本身 + `deliver/W8-B1/build_trailer.py` | ✅ |
| 产物放 `docs/store/trailer/` | 成片、封面、镜头表、README、sha256sums 均在 `docs/store/trailer/` | `ls docs/store/trailer/` | ✅ |
| 成片可播放 | 两片 `ffmpeg -v error -i ... -f null -` 均 exit 0（H_OK / V_OK）；`ffprobe` 正常识别 H.264 + AAC | §4 命令输出 | ✅ |
| 无黑屏 | `ffmpeg -vf blackdetect=d=0.15:pix_th=0.10` 两片均 **无 black_start/black_end** | §4 | ✅ |
| 无爆音 | `ebur128` 横版 **−15.4 LUFS / peak −1.6 dBFS**；竖版 **−14.8 LUFS / peak −2.2 dBFS**；无削波 | §4 | ✅ |
| 字幕与 R-19-01 口径一致 | 片尾 `755 张事件卡 · 约 38.6 万字 · 12 类结局`；文本交付中旧数字 grep 0 命中；无未实现功能宣称 | §4 grep | ✅ |
| 无未授权素材 | 0 第三方音乐/视频/图片；BGM/SFX 为 W7-C1/C2/C3 原创程序化合成（L-02 `CLEAR`）；W7-B1/B2/B3/B8 AI 辅助美术仍为 `BLOCKED`（按 R-19-03 披露，不宣称已清权） | `source-manifest.json`；§5 | ⚠️ 已披露（BLOCKED 待用户/lead 闭环） |
| REPORT 附文件清单 + 每段素材来源 | 本报告 §1 / §3 + `source-manifest.json` + 逐镜表 | — | ✅ |
| 没素材的部分宁可短不硬凑 | 全片只使用现有 W7 图/截图/过场与现有音频；无补造画面；实机画面为 1.0-rc.1 截图，已注明 | `SHOTLIST-*` 来源列 | ✅ |

## 3. 逐镜素材来源

### 3.1 16:9（56.0s，每镜明细见 `docs/store/trailer/SHOTLIST-16x9.md`）

| 镜号 | 时间 | 画面来源 | 授权/状态 |
|---|---|---|---|
| H01 | 0.0–3.5 | W7-B1 `keyart-title-16x9` | AI 辅助美术；`BLOCKED` |
| H02 | 3.5–7.5 | W7-gallery `08-cg-e1-16x9`（W7-B2 e1 山门·叩山门） | AI 辅助美术；`BLOCKED` |
| H03 | 7.5–11.0 | 1.0-rc.1 实机 事件卡（W7-F2 `w7f2-s03`） | 实机截图（含 AI 美术披露） |
| H04 | 11.0–14.5 | 1.0-rc.1 实机 因果账（W7-F2 `w7f2-s04`） | 实机截图 |
| H05 | 14.5–18.0 | 1.0-rc.1 实机 到期回响（W7-F2 `w7f2-s05`） | 实机截图 |
| H06 | 18.0–21.5 | 实机 斗法 `w7f2-s07`（1.2s）→ 丹道 `w7f2-s08`（1.2s）→ W7-gallery `28-shijing-back`（1.1s） | 实机截图 + 纯代码 3D（`CLEAR`） |
| H07 | 21.5–24.5 | W7-gallery `11-cg-e19-16x9`（雷云聚顶） | AI 辅助美术；`BLOCKED` |
| H08 | 24.5–27.0 | 1.0-rc.1 实机 渡劫三问（W7-F2 `w7f2-s14`） | 实机截图 |
| H09 | 27.0–30.0 | W7-gallery `12-cg-e24-16x9`（剑开天门） | AI 辅助美术；`BLOCKED` |
| H10 | 30.0–33.0 | 1.0-rc.1 实机 结局终章页（W7-SS S18，`sources/p20-s18-...png`） | 实机截图 |
| H11 | 33.0–36.0 | W7-gallery `13-cg-e30-16x9`（传灯） | AI 辅助美术；`BLOCKED` |
| H12 | 36.0–39.5 | W7-B2 `w7-e18` 忘川放灯 + W7-B3 `aheng.png` 合成 | AI 辅助美术；`BLOCKED` |
| H13 | 39.5–43.0 | W7-B2 `w7-e22` 同门护法 + W7-B3 `shen.png` 合成 | AI 辅助美术；`BLOCKED` |
| H14 | 43.0–47.0 | W7-B5 过场（御剑穿云加载，1.4s）→ W7-gallery `25-yujian-gate`（1.3s）→ `28-shijing-back`（1.3s） | 项目代码 UI + 纯代码 3D（`CLEAR`） |
| H15 | 47.0–51.0 | 1.0-rc.1 实机 命格三选一（W7-F2 `w7f2-s06`）→ W7-gallery `21-ui-codex`（2.0s） | 实机截图 + UI 图（`BLOCKED`） |
| H16 | 51.0–56.0 | W7-B1 `keyart-title-16x9` 压暗片尾 + 文案/披露 | AI 辅助美术；`BLOCKED` |

### 3.2 9:16（30.0s，每镜明细见 `docs/store/trailer/SHOTLIST-9x16.md`）

| 镜号 | 时间 | 画面来源 | 授权/状态 |
|---|---|---|---|
| V01 | 0.0–3.0 | W7-B1 `keyart-title-9x16` | AI 辅助美术；`BLOCKED` |
| V02 | 3.0–6.5 | W7-gallery `08-cg-e1-16x9` | AI 辅助美术；`BLOCKED` |
| V03 | 6.5–10.0 | 1.0-rc.1 实机 事件卡（W7-F2 `w7f2-s03`） | 实机截图 |
| V04 | 10.0–13.5 | 1.0-rc.1 实机 因果账（W7-F2 `w7f2-s04`） | 实机截图 |
| V05 | 13.5–17.0 | 1.0-rc.1 实机 到期回响（W7-F2 `w7f2-s05`） | 实机截图 |
| V06 | 17.0–20.5 | 1.0-rc.1 实机 渡劫三问（W7-F2 `w7f2-s14`） | 实机截图 |
| V07 | 20.5–24.0 | W7-gallery `12-cg-e24-16x9` | AI 辅助美术；`BLOCKED` |
| V08 | 24.0–27.0 | 1.0-rc.1 实机 结局终章页（W7-SS S18） | 实机截图 |
| V09 | 27.0–30.0 | W7-B1 `keyart-title-9x16` 压暗片尾 + 文案/披露 | AI 辅助美术；`BLOCKED` |

### 3.3 音轨

- BGM：`theme-title-01.ogg`（W7-C1）、`bgm-main-01.ogg` / `bgm-tribulation-01.ogg`（W7-C2）；SFX：`paper-page` / `card-flip` / `seal-stamp` / `echo` / `sword-ring` / `alchemy-done` / `thunder` / `ending-bell` / `yj-slash` / `codex-open`（W7-C3）。
- 全部为项目原创程序化合成（无外部采样/曲库/AI 音乐），L-02 `CLEAR`；见 `deliver/W8-B1/source-manifest.json`。

## 4. 证据与复跑

```text
$ python3 deliver/W8-B1/build_trailer.py
mixing audio ... / rendering 16:9 ... / rendering 9:16 ...
done docs/store/trailer/lingxu-1.0-trailer-16x9-1080p.mp4 (56.00s, 30665833 B)
done docs/store/trailer/lingxu-1.0-trailer-9x16-30s.mp4 (30.00s, 10730444 B)
all done.

$ ffprobe -v error -show_entries format=duration,size,bit_rate:stream=codec_name,width,height,r_frame_rate,pix_fmt,sample_rate,channels -of default=nw=1 docs/store/trailer/lingxu-1.0-trailer-16x9-1080p.mp4
codec_name=h264 / width=1920 / height=1080 / pix_fmt=yuv420p / r_frame_rate=30/1
codec_name=aac / sample_rate=48000 / channels=2
duration=56.000000 / size=30665833 / bit_rate=4380833

$ ffprobe ... docs/store/trailer/lingxu-1.0-trailer-9x16-30s.mp4
codec_name=h264 / width=1080 / height=1920 / pix_fmt=yuv420p / r_frame_rate=30/1
codec_name=aac / sample_rate=48000 / channels=2
duration=30.000000 / size=10730444 / bit_rate=2861451

$ ffmpeg -i <mp4> -vf blackdetect=d=0.15:pix_th=0.10 -an -f null -
（两片均无 black_start / black_end 输出）

$ ffmpeg -i <mp4> -af ebur128=peak=true -f null -
16:9 → I: -15.4 LUFS / Peak: -1.6 dBFS（LRA 5.9 LU）
9:16 → I: -14.8 LUFS / Peak: -2.2 dBFS（LRA 5.4 LU）

$ ffmpeg -v error -i docs/store/trailer/lingxu-1.0-trailer-16x9-1080p.mp4 -f null - && echo H_OK
H_OK
$ ffmpeg -v error -i docs/store/trailer/lingxu-1.0-trailer-9x16-30s.mp4 -f null - && echo V_OK
V_OK

$ grep -RnE '687|322,508|324,488|42 张|46 条|118 卡|0\.13%' docs/store/trailer/*.md docs/store/trailer/*.csv deliver/W8-B1/*.py deliver/W8-B1/*.json
（无命中；旧数字 0）

$ sha256sum -c docs/store/trailer/sha256sums.txt
（全部 OK）
```

## 5. 授权/合规如实披露

1. **无第三方素材**：未使用任何第三方音乐、视频、图片或外部字体（字体为系统/仓库既有 Noto Serif CJK SC，OFL 1.1）。
2. **W7 AI 辅助美术仍为 BLOCKED**：本片按要求使用 W7 高光 CG（W7-B2/B8）、主视觉（W7-B1）、立绘（W7-B3）与 1.0-rc.1 实机截图；这些预生成 AI 辅助美术在 L-02 台账仍为 `BLOCKED`，按 R-19-03 由 W8-D1/D2 出材料、用户完成 Steamworks AI 披露回执与平台条款后闭环。本报告不宣称已获商用授权/已清权；片尾已写 `AI 辅助美术（人工筛选/修整）· 程序化音效 · 原创文本`，不写「全手绘」「零 AI」。
3. **音频 `CLEAR`**：C1/C2/C3 全部项目原创程序化合成，无第三方采样/曲库/AI 音乐（各 `LICENSE.md` 与 L-02 台账已登记）。
4. **无虚拟承诺**：未写发售日、价格、折扣、Steam/发行商关系、销量/愿望单承诺；未写开放世界/联机/多语言。

## 6. 遗留 / 待 lead 定

1. **版本字样**：片尾当前写「1.0 正式版」；若 W8-A1 最终版本号/措辞调整，改脚本片尾文案重跑即可（`build_trailer.py` 中 `endcard` / `v_end` / `title_hook`）。
2. **实机截图版本**：实机画面为 1.0-rc.1（W7-F2 / W7-SS）；若 1.0.0 正式版要求全部重拍为 1.0.0 截图，需等正式版构建/线上后补拍替换（当前无 1.0.0 实机图可用，不伪造）。
3. **W7 AI 美术 `BLOCKED`**：等用户/lead 按 R-19-03 闭环（Steamworks AI 披露回执 + 平台条款）。
4. **平台适配/上传**：未上传任何平台；B 站/Steam/竖屏投放的标题/简介可复用 W8-B4 文案；如需 15s 更短竖版或英文字幕版，待 lead 定。

## 7. 分支与推送

- 分支：`deliver/W8-B1`，从 `origin/main@5908541` 拉出；未改 `main` / `lingxu/integration`，未 force。
- 交付提交：`c8a17820311b1e78b1ecc7ca52e700af21e1e221`。
- 送达分支：`origin/deliver/W8-B1`（新建分支，fast-forward，无 force；未触发 403）。
- 推送回执（2026-12-19）：
  ```text
  $ git push -u origin deliver/W8-B1:deliver/W8-B1
  * [new branch]      deliver/W8-B1 -> deliver/W8-B1
  $ git ls-remote origin refs/heads/deliver/W8-B1
  c4a2acbf9a26fec16f59d066ee3e0eb37d4fae83	refs/heads/deliver/W8-B1
  ```
  说明：`c4a2acbf…` 为首次推送时 tip（含交付与报告）；回执回填提交在其后，最终 tip 以远端 `deliver/W8-B1` 为准。
