# REPORT_R23-A3 · 预告片 rc.3 重剪（60s 主片 + 30s 竖版）

- 任务：R-23 发售级冲刺 第 2 批 A 轨 · **A3**（只做 A3；A4 见 `REPORT_R23-A4.md`）
- 分支：`deliver/R23-A3`
- 基线：`deliver/W8-INT2 @ fb2852f`（含 H1–H4 终版：12 场景回旧图、标题方案 A、进场 CG 恢复、BGM 回旧 8 首）
- 日期：2026-12-20
- 结论：**PASS**（两条成片均通过解码 / `blackdetect` / `ebur128` / 镜头来源校验）

## 1. 交付物

| 文件 | 说明 |
|---|---|
| `docs/store/trailer/lingxu-1.0-trailer-16x9-1080p.mp4` | 60s 主片 16:9 |
| `docs/store/trailer/lingxu-1.0-trailer-9x16-30s.mp4` | 30s 竖版 9:16 |
| `docs/store/trailer/cover-16x9.jpg` / `cover-9x16.jpg` | 封面帧 |
| `docs/store/trailer/SHOTLIST-16x9.md` / `.csv` | 16:9 镜头表（25 行，含源文件 + 源时间码） |
| `docs/store/trailer/SHOTLIST-9x16.md` / `.csv` | 9:16 镜头表（21 行，含源文件 + 源时间码） |
| `docs/store/trailer/README.md` / `sha256sums.txt` | 说明与校验和 |
| `docs/review/r23/A3/` | `validation.json`、`source-manifest.json`、检测日志、成片抽帧 `frames/`、rc.3 走查源图 `sources/` |
| `deliver/R23-A3/build_trailer.py` / `validate_r23_a3_a4.py` | 可复跑构建与自检脚本 |

## 2. 成片参数（sha256 与体积）

| 成片 | 规格 | 时长 | 体积 | SHA-256 |
|---|---|---:|---:|---|
| `lingxu-1.0-trailer-16x9-1080p.mp4` | 1920×1080 / 30fps / H.264 High yuv420p / AAC 192k 48k stereo | 60.000s | 17,751,263 B | `9ba3838c8afb2b95bb83ad909fa94df49b27a55241914f6f33b00f206465cec3` |
| `lingxu-1.0-trailer-9x16-30s.mp4` | 1080×1920 / 30fps / H.264 High yuv420p / AAC 192k 48k stereo | 30.000s | 5,716,872 B | `d2e32f34614d6ec535350dbd3d567d22e62789961f6b8ea024ad20b057bfb764` |
| `cover-16x9.jpg` | 1920×1080 | — | 393,212 B | `639a28887a118ac198dc9745b3bd97722fc7a58b4659afd2d8cb8d734377b360` |
| `cover-9x16.jpg` | 1080×1920 | — | 211,475 B | `64d22ac7f135c2cb53b247951d21010e3927bc702e3b4cfa99b22db8af9cb472` |

> 原 `W8-B-MIX` 的 52s 16:9 / 30s 9:16 已在同路径重剪替换；旧版保留在 git 历史（旧 16:9 sha256 `95a4f276…`，旧 9:16 `31d90830…`）。未删除旧文件路径。

## 3. 60s 节拍（前 3 秒必出「标题 + 山门」）

| 段落 | 时间 | 内容 |
|---|---|---|
| 片头 | 0.00–1.80 | **标题页方案 A**（H2 定稿 A，MaShanZheng + 朱砂「墟」印） |
| 片头 | 1.80–4.20 | **山门全景**（H3 恢复进场 CG panorama）→ 3.0s 时标题与山门均已出现 |
| 开篇 | 4.20–14.80 | 进场 CG intro-a / intro-b → 首卡「你从哪儿来」 |
| 日常 | 14.80–25.80 | 回旧 12 场景快切（0.70s × 12）→ 舆图「一年，只够做一件事」 |
| 中段 | 25.80–41.40 | **斗法**（剑冢试剑 4.6s）→ 渡劫台场景 → **渡劫三问**（第一问 + 登台 8.2s） |
| 收束 | 41.40–49.20 | 大限 / 结算 → 百册跨世图鉴 |
| 落版 | 49.20–60.00 | R-19-01 数字 + **发售信息占位（发售日期 / 价格 / 平台 / 主体：待用户定）** + AI 披露 + 游戏内合规页指引 |

竖版 30s：0–1.8 标题 → 1.8–4.4 山门 → 4.4–9.4 进场 CG / 首卡 → 9.4–14.2 十二景 → 14.2–17.0 斗法 → 17.0–20.0 渡劫三问 → 20.0–22.8 大限 → 22.8–24.8 图鉴 → 24.8–30.0 落版。竖版为独立画框构图，非横版裁切。

## 4. 画面来源（全部 rc.3 实机；逐镜见镜头表）

| 类别 | 文件 | 源时间码 |
|---|---|---|
| 标题方案 A | `docs/review/rc3-accept/h2/H2-default-A-1920x1080.png` | walkthrough 01-title @ 1.36s |
| 进场 CG / 山门 | `docs/review/rc3-accept/h3/shots/1920x1080-03-intro-a.png`、`04-intro-b.png`、`05-pano.png` | H3 flow @ 13.64s / 22.80s；walkthrough 02-gate-panorama @ 5.89s |
| 首卡 | `docs/review/rc3-accept/h3/shots/1920x1080-07-first-card.png` | H3 flow @ 40.09s / walkthrough 首卡 @ 11.30s |
| 回旧 12 场景 | `docs/review/rc3-accept/h1/current/01-map.png … 12-shop.png` | walkthrough 12 场景段 @ 35.67s |
| 斗法 | `docs/review/r23/A3/sources/1920x1080-08-duel.jpg` | walkthrough 08-duel @ 113.16s |
| 渡劫 | `docs/review/r23/A3/sources/1920x1080-09-tribulation-q1.jpg`、`09-tribulation-stage.jpg`；`docs/review/rc3-accept/h1/current/09-tribulation.png` | walkthrough 09-tribulation-q1 / stage @ 114.80s |
| 大限 / 图鉴 | `docs/review/r23/A3/sources/1920x1080-10-settlement.jpg`、`1920x1080-11-codex.jpg` | walkthrough 10-settlement @ 117.87s / 11-codex @ 118.98s |

- 说明：基线 `W8-INT2` 已含 `docs/review/rc3-accept/`（标题 A / 进场 CG / 12 场景 / 首卡）；斗法、渡劫、大限、图鉴 4 类走查截图在 `deliver/R23-ACCEPT`（同一基线 `fb2852f` 的 rc.3 验收分支），本轮只把这 6 张 1920×1080 源图拷入 `docs/review/r23/A3/sources/` 作为可复现输入，未改其内容。
- 未使用：`w7f2-*`、`*-v3` 作为场景背景、P20 米白纸卡 UI、云游（J3/J4）画面。镜头表校验 `forbidden_hits = 0`。

## 5. 音频（回旧 8 首 BGM + 原创音效）与检测

- BGM：`public/assets/voice/bgm/` 回旧 8 首 **全部入混**：`bgm-1..6`（前半段日常/十二景）+ `battle`（斗法/渡劫）+ `ending`（大限/片尾）；另叠 `intro-amb.mp3`。未使用 W7 `.ogg`（ASSET-VETO）。
- 原创音效：`docs/review/audio-audition/audio/*.mp3`（项目原创程序化，metadata 已标注），按节拍选 17 个事件（点击、翻页、拾取、受击、撞击、炮击、Boss 转阶段、收束、升级等）。
- 响度：`loudnorm I=-16.0:TP=-1.5:LRA=11` 后实测：

| 检测项 | 16:9 60s | 9:16 30s | 结论 |
|---|---|---|---|
| 解码（`ffmpeg -v error -f null`） | `DECODE_OK` | `DECODE_OK` | PASS |
| `blackdetect`（d=0.1 / pix_th=0.10） | `NO_BLACK` | `NO_BLACK` | PASS |
| `ebur128` Integrated | **-15.8 LUFS** | **-15.5 LUFS** | PASS（≈ -16） |
| `ebur128` LRA | 3.4 LU | 3.0 LU | PASS |
| `ebur128` True Peak | **-1.6 dBFS** | **-1.5 dBFS** | PASS（≤ -1.5） |

- 日志：`docs/review/r23/A3/blackdetect-16x9.log`、`blackdetect-9x16.log`、`ebur128-16x9.log`、`ebur128-9x16.log`、`decode-16x9.log`、`decode-9x16.log`；汇总 `validation.json`。
- 片尾 AI 披露逐字采用 `src/legal-config.js` 第 1 行：「本作在开发中使用了生成式 AI 工具，全部内容在发售前生成完毕，游戏运行时不调用任何 AI 模型。」并注明「完整披露见游戏内『合规与授权』」。

## 6. 门禁与合规

- 未 `force`、未推 `main` / `integration`；只在 `deliver/R23-A3` 工作。
- 未动版本号（`package.json` 仍 `1.0.0`）；未改 `src/`、`index.html`、`scenes.html`、`vite.config.js`、`desktop/`。
- 未新增未授权素材：画面仅用 rc.3 实机截图与既有 `keyart-title` 标题背景；音频仅用回旧 8 首 BGM + `intro-amb` + 项目原创音效。
- **未运行 `release-check`**（本任务只产物料，不改源码；按要求若运行需贴结果，本次未跑）。
- Token 仅走进程环境变量 + 临时 `GIT_ASKPASS`，已 `unset credential.helper`，临时脚本已删除；未写入报告 / commit / remote。

## 7. 待用户定 / 待确认

- 预告片公开播放链接：**待用户定**（B 站 / YouTube / Steam）。
- 旧 8 首 BGM 商用授权：**待用户确认**（不宣称已清权）。
- 发售日期 / 价格 / 平台 / 运营与发行主体：**待用户定**（片尾已留占位，未编造）。
- `keyart-title` / W7 新增 AI 美术：沿用 `L-02` `BLOCKED`，待用户提交 Steamworks AI 披露回执与平台条款确认。
- 版本号：未改，仍 `1.0.0`；是否在发售前另立 rc.3 正式号由 lead 定。
