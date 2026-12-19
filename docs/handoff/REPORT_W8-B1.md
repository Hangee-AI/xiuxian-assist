# REPORT_W8-B1 · 预告片重剪（新旧混排口径）

> 结论：**PASS**（16:9 1080p 52.0s / 9:16 30.0s 均已重剪并自检通过；画面全部取自 H5 真实构建；无黑屏段；响度与上一版同量级；字幕只用 R-19-01；未出现旧数字 / 禁用素材 / 云游内容）
> 分支：`deliver/W8-B-MIX`（从 `origin/deliver/R21-H5@1868dd9fd592f0426326bf8a684eb56c15bf924e` 切出）· 2026-12-20
> 构建来源 commit：`1868dd9fd592f0426326bf8a684eb56c15bf924e`（1.0-rc.3 候选树；版本号未改，仍 `1.0.0-rc.2`）
> 画面证据 commit：`00ead95e31b1b14849807432785a6a7fa1b86c37`（H5 真实构建走查截图）· 未改 `src/**`

## 1. 口径核对

| 要求 | 执行结果 |
|---|---|
| 主视觉用新标题 H2 定稿 A（马善政毛笔楷书）+ `keyart-title-16x9`，不自己重排 | H01 / H13 / V01 / V10 直接使用 H5 标题页实机截图 `01-title.png`（H2 定稿 A 已渲染）；片尾仅压暗 / 虚化，不重画标题 |
| 场景用 H1 回旧 12 张 | H06 / V05 依次使用 `14-map` / `15-gate` / `16-plaza` / `17-library` / `18-forest` / `19-alchemy` / `20-sword` / `21-realm` / `22-tribulation` / `23-fu` / `24-zhen` / `25-shop`（H5 实机截图，场景旧图） |
| 镜头含标题页、进场 CG 山门全景、12 场景、首卡、渡劫、结局 | H01 标题页；H02–H04 进场 CG / 山门全景；H06 12 场景；H05 首卡；H08–H10 渡劫；H11–H12 结局/图鉴 |
| `*-v3` 只作事件 CG / 画廊 / 商店图候选，不得当场景背景 | 本片 0 处使用 `*-v3`；场景背景全部为回旧图 |
| 禁止 P20 米白纸卡 UI、`w7f2-*` 旧图；界面截图须 H5 真实构建 | 已扫描 0 命中；所有界面帧来自 `docs/review/r21/H5/shots/**` |
| 云游内容暂不进物料 | 未使用 `27-yujian` / 云游巨构 / 破坏 / 五技能相关镜头；未等 J3/J4 |
| 数字只用 R-19-01 | 片尾只用：755 事件 / 约 38.6 万字 / 12 类结局 / 单世 129 卡 / 纯读 77–80 分 / 含决策 95–98 分 / 280 世 12/12 / 合并最高 11.43% / 单 seed 最坏 22.5% |
| 技术口径沿用上一版 | 无黑屏段；响度同量级；字幕烧录；横竖独立构图；无旁白（字幕即文案） |

## 2. 成品与哈希

| 文件 | 规格 | 时长 | 大小 | SHA-256 |
|---|---|---:|---:|---|
| `docs/store/trailer/lingxu-1.0-trailer-16x9-1080p.mp4` | 1920×1080 / 30fps / H.264 High yuv420p / AAC 192k 48k stereo | 52.0s | 13,835,466 B | `95a4f276cba4679f95bf8daec1137bff62ada962adcb0bd6dd17861cb3411405` |
| `docs/store/trailer/lingxu-1.0-trailer-9x16-30s.mp4` | 1080×1920 / 30fps / H.264 High yuv420p / AAC 192k 48k stereo | 30.0s | 4,805,424 B | `31d908308cb60350989d270e68ad3d5e2e6f09fa21a1fd8909e4a2a3e562525f` |
| `docs/store/trailer/cover-16x9.jpg` | 1920×1080（1.6s 片头帧） | — | 384,539 B | `a9b2fdf989d72aee33c25063cf9f373190e8fc06889fc72586d9ddf96e94aab4` |
| `docs/store/trailer/cover-9x16.jpg` | 1080×1920（1.4s 片头帧） | — | 209,070 B | `a0e5a27e43dabd28c71745cae0e4910bc40b3b9392d50df43cdf0f90357c7a65` |

镜头表：`docs/store/trailer/SHOTLIST-16x9.md/.csv`（13 镜，52.0s）、`SHOTLIST-9x16.md/.csv`（10 镜，30.0s）；说明 `docs/store/trailer/README.md`；哈希 `docs/store/trailer/sha256sums.txt`。

## 3. 与上一版（W8-B1）的差异清单

上一版使用 W7 视觉与 W7 CLEAR 音轨；本版因视觉回退 + 改版，按 H5 构建全部重采画面，并按 H4 回旧音轨：

| 位置 | 上一版（W8-B1） | 本版（W8-B-MIX） | 换图原因 |
|---|---|---|---|
| 片头 / 片尾主视觉 | `public/assets/art/w7/keyart-title-16x9.jpg` + 重排文字（Noto Serif） | H5 实机 `01-title.png`（H2 定稿 A，马善政毛笔楷书 + keyart 背景），不重排 | 视觉回退：旧 W7 主视觉不作数；标题与背景搭配以 H2 定稿为准 |
| 开场 CG | W7 事件 CG / `w7-e18/e22` 等 | H5 实机 `03-intro-a.png` / `04-intro-b.png` / `05-pano.png`（H3 进场 CG + 山门全景） | H3 进场 CG 回旧；禁用 W7 视觉 |
| 首卡 / 账本 / 回响 / 命格 / 斗法 / 丹道 | `docs/store/img/w7f2-s0*.png` / `w7f2-s14-*.png` | H5 实机 `07-first-card.png`、`28-codex.png`、`35-codex-from-ending.png`、`30/31/33-trib-*.png`、`34-ending.png` | 上一版图片作数无效；W7-F2 图来自改版前视觉 |
| 场景蒙太奇 | 无 12 场景快切（使用 W7 功能图） | 12 张 H5 实机回旧场景快切（`14-map`…`25-shop`） | 对齐 H1 回旧 12 图口径 |
| 渡劫 / 结局 | `w7f2-s14-trib-1920x1080.png` 等 | H5 实机 `30-trib-question.png` / `31-trib-panel.png` / `33-trib-after.png` / `34-ending.png` | 上一版图作数无效；使用 H5 真实构建 |
| 竖屏主视觉 | `keyart-title-9x16.jpg` 全幅 | 由 H5 16:9 标题页实机构图竖屏画框（模糊压暗底，不裁掉标题） | 仓库无新竖屏标题截图；保持 H2 定稿不重排 |
| 音轨 | W7 C1/C2/C3 `.ogg` + W7 sfx（当时 CLEAR） | H4 回旧 `bgm-1.mp3` / `bgm-2.mp3` / `battle.mp3` / `ending.mp3` + `intro-amb.mp3` | H4 音频回旧；W7 `.ogg` 已列 ASSET-VETO 禁用 |
| 字幕数字 | 旧片尾口径（含已废弃版本字样） | R-19-01 唯一口径；去掉「正式版」字样，版本号未改 | 统一口径，避免旧数字 / 未发布宣称 |

## 4. 门禁结果（本轮自检，原文见证据）

- **AV 检查**（`docs/review/w8/B-MIX/trailer-av-check.txt`）：
  - 16:9：`duration=52.000000`、`1920×1080`、`30/1`、`yuv420p`、`aac 48000 stereo`；`blackdetect` → **NO_BLACK**；`ebur128` → **I = -16.1 LUFS**，LRA 2.5 LU，**Peak = -4.6 dBFS**；`ffmpeg -f null` → **DECODE_OK**。
  - 9:16：`duration=30.000000`、`1080×1920`、`30/1`、`yuv420p`、`aac 48000 stereo`；`blackdetect` → **NO_BLACK**；`ebur128` → **I = -15.8 LUFS**，LRA 2.4 LU，**Peak = -2.7 dBFS**；`ffmpeg -f null` → **DECODE_OK**。
  - 与上一版同量级：上一版为 -15.4 / -14.8 LUFS、峰值 -1.6 / -2.2 dBFS；本版略留峰值余量，同一响度区间。
- **字幕 / 文本扫描**（`validation.json` · `text_hits`）：旧数字 / 禁用词 0 命中；片尾 R-19-01 数字与 AI 披露短句经抽帧人工核对（`docs/review/w8/B-MIX/frames/`）。
- **素材扫描**：0 处 `w7f2-*`、0 处 `w7ss-*`、0 处 `*-v3` 作场景背景、0 处 P20、0 处云游镜头。
- **仓库基线门禁**（不重跑 build/vite/release-check/publish，按纪律引用 `docs/handoff/REPORT_R21-H5.md`）：`release:check` 71 PASS / 0 FAIL；`build:all` exit 0；`validate-content` ERROR 0 / WARN 2；`node --check src/*.js` exit 0；`test-*` 29 绿 / 1 红（`test-w7-j00` 基线注释顺序，`test-proving` 不存在）。本轮未改 `src/**`、未改版本号。

## 5. 证据路径

- 视频与说明：`docs/store/trailer/`（含 `README.md`、`SHOTLIST-*`、`sha256sums.txt`、两份 mp4、两张 cover）
- 生成脚本：`deliver/W8-B-MIX/build_trailer.py`（可复跑）；`deliver/W8-B-MIX/source-manifest.json`（逐源头文件哈希）
- 自检输出：`docs/review/w8/B-MIX/trailer-av-check.txt`、`build-trailer.log`、`frames/*.jpg`
- 素材来源：`docs/review/r21/H5/shots/1920x1080/**`（走查证据提交 `00ead95`）

## 6. 待用户定 / 待 lead 定

- 预告片公开播放链接：**待用户定**（未上传前不写虚构地址；`docs/store/landing.html#trailer` 与 `press-kit/trailer/README.md` 均为占位）。
- 旧 8 首 BGM 授权：**待用户确认**（本片使用其中 4 首 + `intro-amb.mp3`；报告与 README 均不宣称已清权）。
- 正式版号 / 发售日 / 价格 / 运营主体 / 发行商：**待用户定** / **待 lead 定**（版本号未改，仍 `1.0.0-rc.2`）。
