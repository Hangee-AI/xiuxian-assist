# REPORT W6-13 · 预告片 / 短视频素材包

## 基线

- 分支：`deliver/W6-13`（从 `origin/main` 切出）
- `origin/main` 文档提交：`df151f0`（0.4.0 上线回执 + 拍板 R-18-01..07 + W6 派单）
- 代码基线：`d73fd8c`（`df151f0` 的父提交，0.4.0 合入）
- 线上实机：`https://xiuxian1-a10.pages.dev`，标题页 `v0.4.0`
- 只读约束：未改 `src/`、未跑 `build-*` / `vite` / `release-check` / `publish.sh`、未部署。

## 交付文件

- 素材包主文档：`docs/packaging/W6-13-trailer-kit.md`
- 分镜与投放文案：同上（30s 竖屏 8 镜 + 60s 横屏 11 镜，逐镜画面/时长/字幕/转场/音效点；标题/简介/标签/B 站·抖音·Steam 适配）
- 原始素材（无字幕 / 带 UI，全部来自线上 0.4.0）：
  - `docs/packaging/w6-13/clips/H60/H60-S01.mp4` … `H60-S11.mp4`（含 `H60-S08a/b/c`，共 13 条，1920×1080）
  - `docs/packaging/w6-13/clips/V30/V30-S01.mp4` … `V30-S08.mp4`（8 条，1080×1920）
  - 清单与时间码：`docs/packaging/w6-13/clips/manifest.csv`
- 成片：
  - `docs/packaging/w6-13/final/lingxu_30s_vertical_1080x1920.mp4`（30.00s，sha256 `1813096c31277d1579a8985caf4348a66306fc3a6fb5ca69986129cf228e183c`）
  - `docs/packaging/w6-13/final/lingxu_60s_horizontal_1920x1080.mp4`（60.00s，sha256 `adfc64e6dcb18ffad113418d029fa64a5fe603a1ef93d64931d00aa11f4cbb79`）
  - `docs/packaging/w6-13/final/SHA256SUMS.txt`
- 复跑脚本与模板：`docs/packaging/w6-13/scripts/record_clips.py`、`trim_raw.sh`、`build_final.py`、`templates/template_save.json`、`templates/template_ledger.json`
- 验证截图：`docs/review/w6/W6-13/00-live-title-v0.4.0.png`（线上 0.4.0 标题页，含 `v0.4.0`）

## 分镜摘要

- **30s 竖屏（1080×1920）**：0–3s 渡劫雷落判词卡（开场强画面，无 Logo 开场）→ 3–7s 大限·雷结局判词 → 7–11.5s 首笔因果账事件卡（炉边那碗药）→ 11.5–15.5s 因果账面板 → 15.5–19.5s 渡劫三问 → 19.5–23.5s 舆图/一年一格 → 23.5–27s 云游 3D → 27–30s 标题页 + v0.4.0 + R-18-06 数字。
- **60s 横屏（1920×1080）**：0–5.5s 首笔因果账事件卡 → 5.5–10.5s 因果账面板 → 10.5–15.5s 舆图/静修 → 15.5–21.5s 渡劫三问 → 21.5–27s 引雷/雷落 → 27–32.5s 大限·雷结局判词 → 32.5–38s 命格三选一 → 38–44.5s 斗法/丹道/后山三连 → 44.5–50s 云游 3D → 50–54.5s 图鉴 → 54.5–60s 标题页 + 数字。
- 完整逐镜表见 `docs/packaging/W6-13-trailer-kit.md`。

## 素材清单与采集口径

- 21 条原始片段全部为线上 0.4.0 实机录屏，**无字幕、带游戏 UI、无音轨**；未用 v0.3.0、美术验收页或 AI 视频。
- 逐条源录屏入/出点与时长见 `docs/packaging/w6-13/clips/manifest.csv`。
- 竖屏按 630×1120（站点移动布局断点 ≤640px）采集后上采样到 1080×1920；横屏 1920×1080 直采；3D 页面因无 GPU 环境以 960×540 / 630×1120 采集后上采样（已在文档标注）。
- 状态布景仅用线上 0.4.0 存档与正常入口（年份/账本/渡劫前置/`window.__scene.death()` 结算入口/`Math.random` 固定失败），不改 `src/`。
- 录屏全程 console error = 0、pageerror = 0（脚本逐条打印 `errs=0`）。

## 成片与复跑方式

- 成片规格：H.264 yuv420p + AAC 160k 立体声，25fps；竖屏 30.00s / 横屏 60.00s。
- 字幕已烧录（Noto Serif CJK SC）；音效为 ffmpeg 程序化合成（环境底噪、雷声、收尾钟声），无第三方曲目/未授权 BGM。
- 复跑：
  ```bash
  python3 docs/packaging/w6-13/scripts/record_clips.py all
  bash docs/packaging/w6-13/scripts/trim_raw.sh
  python3 docs/packaging/w6-13/scripts/build_final.py
  ```
- 依赖：Python Playwright、Chrome/Chromium、ffmpeg、`/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc`；脚本不含 token。

## 缺什么（已有 / 待补）

- **已有**：两套分镜、21 条实机素材 + 时间码清单、30s 竖屏成片 + sha256、60s 横屏成片 + sha256、投放文案、可复跑脚本、0.4.0 标题验证截图。
- **待补 / 待 lead 定**：
  1. 游戏原始音轨未录入（Playwright 视频无音轨）；成片音效为程序化合成。是否补录真实游戏内音效 → 待 lead 定。
  2. 3D 镜头（H60-S08c/S09、V30-S07）为低分辨率采集后上采样，非原生 1080p；是否在有 GPU 环境重录 → 待 lead 定。
  3. 卡面写 2 条 15–30s 竖屏，本次按用户口径交 1 条 30s 竖屏 + 1 条 60s 横屏；是否从 V30 素材补剪第二条 15s → 待 lead 定。
  4. 无真人配音/旁白、无封面图、无平台上传；无 BGM（游戏内 BGM 文件 0）。
  5. 卡面区间 60–90s，本包为 60s（下限）；是否补 90s 加长版 → 待 lead 定。

## 验收对照（W6-13 卡面）

- 分镜表 / 时间轴 / 字幕稿齐全：**已有**（`W6-13-trailer-kit.md`）。
- 素材或采集脚本可复跑：**已有**（`scripts/` + `clips/manifest.csv`）。
- 报告逐项标“已有/待补”：**已有**（本文件）。
- 不把 AI 视频当实机：**满足**（全部线上 0.4.0 实机录屏；无 AI 视频）。
- 玩家可见变化：外部观众 60 秒内可看懂“一世一格 + 因果账 + 渡劫三问 + 结局判词 + 云游/后山/斗法/丹道”的玩法与特别之处；30 秒竖屏前 3 秒即给雷落判词强画面。

## 证据路径

- `docs/packaging/W6-13-trailer-kit.md`
- `docs/packaging/w6-13/clips/manifest.csv`
- `docs/packaging/w6-13/clips/H60/`、`docs/packaging/w6-13/clips/V30/`
- `docs/packaging/w6-13/final/`（含 `SHA256SUMS.txt`）
- `docs/packaging/w6-13/scripts/`
- `docs/review/w6/W6-13/00-live-title-v0.4.0.png`

## 推送与 git ls-remote 证明

- 分支：`deliver/W6-13`，已推送成功（非 403；未改 `main`）。
- 首次推送（交付提交 `068c57680bf9dad63bde5000445020f7e33b8c61`）后 `git ls-remote` 实测输出：

```text
068c57680bf9dad63bde5000445020f7e33b8c61	refs/heads/deliver/W6-13
df151f0733ffdf13dd9b0cf81448916da5b4fdef	refs/heads/main
```

- 说明：本报告回填后会有一次仅改报告的追加提交，远端 `deliver/W6-13` 会指向该追加提交；`main` 保持 `df151f0` 不变。token 仅通过临时 `GIT_ASKPASS` 使用，未写入仓库/脚本。
