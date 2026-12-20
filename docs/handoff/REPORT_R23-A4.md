# REPORT_R23-A4 · Steam 素材包（rc.3 新画面）

- 任务：R-23 发售级冲刺 第 2 批 A 轨 · **A4**（只做 A4；A3 见 `REPORT_R23-A3.md`）
- 分支：`deliver/R23-A3`
- 基线：`deliver/W8-INT2 @ fb2852f`（rc.3 候选树）
- 日期：2026-12-20
- 结论：**PASS**（17 项素材尺寸 / 格式 / 哈希 / 文字留白 / AI 披露 / 占位全部通过自检）

## 1. 交付物

| 路径 | 说明 |
|---|---|
| `docs/store/steam/capsules/` | 头图、小头图、主视觉、竖版主胶囊、库胶囊、库主页、活动封面、活动形象图 |
| `docs/store/steam/logo/library_logo_1280x720.png` | Library Logo 透明 PNG（仅字标 + 朱砂「墟」印） |
| `docs/store/steam/screenshots/` | 8 张 1920×1080 rc.3 实机截图 |
| `docs/store/steam/copy/store-page-zh.md` | 短描述（≤300 字）、长描述、系统需求（暂定）、标签、语言表、AI 披露、占位字段 |
| `docs/store/steam/AI-DISCLOSURE.md` | 7 行 AI 披露，与 `src/legal-config.js` 逐行一致 |
| `docs/store/steam/README.md` | 素材包说明与合规摘要 |
| `docs/store/steam/manifest.json` / `dimensions.tsv` | 机器可读清单（尺寸、字节、sha256、来源、留白） |
| `docs/review/r23/A4/validation.json` | 自检结果（PASS） |
| `deliver/R23-A3/build_steam_assets.py` / `validate_r23_a3_a4.py` | 可复跑构建与自检脚本 |

## 2. 素材尺寸表（逐项准确尺寸）

| 类别 | 文件 | 尺寸 | 格式 | 体积 | SHA-256 |
|---|---|---|---|---:|---|
| 头图 | `capsules/header_920x430.png` | **920×430** | PNG RGB | 806,522 B | `34d989dd61b0c2dba78f1c74abd01e30575600d661fe9f31cf89c73e8d0b1b0a` |
| 小头图 | `capsules/small_462x174.png` | **462×174** | PNG RGB | 157,865 B | `a3c95e84a109881399caaf731edde19f02c2cda3e9c41eb8a19cc25742573568` |
| 主视觉 | `capsules/main_1232x706.png` | **1232×706** | PNG RGB | 1,705,450 B | `5fbf0cc632476e0e88067c7c622f2bd156409c5b1e26fa7a72d76b24e956187a` |
| 竖版主胶囊（附赠） | `capsules/vertical_748x896.png` | **748×896** | PNG RGB | 1,283,587 B | `243e35f74f846a29055b6817d3625c74a12edcfb7ba545fc0b4491c8db57ee12` |
| 库胶囊 | `capsules/library_capsule_600x900.png` | **600×900** | PNG RGB | 1,000,746 B | `f3a3dc2b46767a5d51602fa85869aef4b29cf3a08cd910fb5c7cfa68f9d1c88a` |
| 库主页 | `capsules/library_hero_3840x1240.png` | **3840×1240** | PNG RGB | 7,245,780 B | `ed32969b4a4f30c1abafa508ed75ff57486d97334836b037dd32956e630a6c08` |
| 活动图（封面，必需） | `capsules/event_cover_800x450.png` | **800×450** | PNG RGB | 714,487 B | `cdd699601111dc675548f14f445499d8551a29803b8d56f48eff9adaf5202e13` |
| 活动形象图（建议，附赠） | `capsules/event_hero_1920x622.png` | **1920×622** | PNG RGB | 2,316,038 B | `556bed0d28d09c5088efa3049a13dbc5970c7a5db19196a1c23e184c604b5fb7` |
| Logo | `logo/library_logo_1280x720.png` | **1280×720** | PNG RGBA 透明 | 67,412 B | `6b2617a5f6bf99fc0269c318ad294f906f0895626a5ee4edfbb7997a71a7f93a` |

规格口径：Steamworks 图形资产 / 活动图像资产（活动封面必需 800×450、活动形象图建议 1920×622）+ `docs/packaging/P-20-store-assets-v1.md` §4。主视觉按 Main Capsule 1232×706；库主页按 Library Hero 3840×1240；竖版主胶囊 748×896 为 Steam 最新规格附赠。

### 商店截图（8 张，均为 1920×1080 PNG，rc.3 实机全帧）

| 文件 | 画面 | 源文件 | 源时间码 |
|---|---|---|---|
| `screenshots/01-title-1920x1080.png` | 标题页（H2 定稿 A） | `docs/review/rc3-accept/h2/H2-default-A-1920x1080.png` | walkthrough 01-title @ 1.36s |
| `screenshots/02-intro-pano-1920x1080.png` | 进场 CG 山门全景 | `docs/review/rc3-accept/h3/shots/1920x1080-05-pano.png` | walkthrough 02-gate-panorama @ 5.89s |
| `screenshots/03-first-card-1920x1080.png` | 首卡「你从哪儿来」 | `docs/review/rc3-accept/h3/shots/1920x1080-07-first-card.png` | H3 flow @ 40.09s / walkthrough 首卡 @ 11.30s |
| `screenshots/04-map-1920x1080.png` | 舆图（回旧 sect-map-hi） | `docs/review/rc3-accept/h1/current/01-map.png` | walkthrough 05-map @ 16.19s |
| `screenshots/05-duel-1920x1080.png` | 斗法（剑冢试剑） | `docs/review/r23/A3/sources/1920x1080-08-duel.jpg` | walkthrough 08-duel @ 113.16s |
| `screenshots/06-tribulation-1920x1080.png` | 渡劫台·第一问 | `docs/review/r23/A3/sources/1920x1080-09-tribulation-q1.jpg` | walkthrough 09-tribulation-q1 @ 114.80s |
| `screenshots/07-backhill-1920x1080.png` | 后山秘境（rc.3 当前主入口 shijing） | `docs/review/r23/A3/sources/1920x1080-07-backhill.jpg` | walkthrough 07-backhill @ 89.63s |
| `screenshots/08-ending-1920x1080.png` | 大限 / 结算页 | `docs/review/r23/A3/sources/1920x1080-10-settlement.jpg` | walkthrough 10-settlement @ 117.87s |

> 未选「云游」截图：J3/J4 未合入基线 `W8-INT2`，按「不新增未授权/未合入内容」只出 rc.3 现有画面；如 lead 要求补云游，待 J3/J4 合入后再出。

## 3. 合规检查（详见 `docs/review/r23/A4/validation.json`）

| 检查项 | 结果 | 证据 |
|---|---|---|
| 尺寸 / 格式准确 | **PASS**：9 项胶囊/Logo + 8 张截图全部精确匹配；Logo 为 RGBA 透明底 | `validation.json`、`manifest.json`、`dimensions.tsv` |
| 无文字压边 | **PASS**：带字资产字标包围盒四边留白均 ≥ 5%（实际：小头图最小 14.07%；库胶囊 12.0%；其余 16%–38%）；Library Hero **无任何文字**；截图 1920×1080 全帧、无黑边 / letterbox | `manifest.json` → `text_margin`、`edge_black_ratio` |
| 无未授权素材 | **PASS**：只用仓库既有 rc.3 实机截图、既有 `keyart-title-16x9/9x16` 主视觉背景、OFL 字体（MaShanZheng / Noto Serif CJK）与项目原创字标组合；未引入外部素材、未用 `w7f2-*` / `*-v3` 场景背景 / P20 纸卡 UI / 云游画面 | `manifest.json`、`README.md` |
| AI 披露一致 | **PASS**：`AI-DISCLOSURE.md` 7 行与 `src/legal-config.js` → `LEGAL_CONFIG.thirdParty.aiDisclosure` **7/7 逐行完全一致**；`copy/store-page-zh.md` 第 7 节包含全部 7 行 | `validation.json` → `ai_disclosure.exact_match = true` |
| 价格 / 发售日 / 主体占位 | **PASS**：价格、发售日期、运营主体、发行/出版主体、联系方式、商店链接、预告片链接均为 **「待用户定」**；文案无具体价格、无具体发售日、无编造主体 | `copy/store-page-zh.md` §8、`manifest.json` → `placeholders` |
| 口径数字 | **PASS**：只用 R-19-01（755 事件 / 约 38.6 万字 / 12 类结局 / 单世 129 卡 / 纯读 77–80 分 / 含决策 95–98 分 / 280 世 12/12 / 合并最高 11.43% / 单 seed 最坏 22.5%）；无旧数字（687 / 322,508 / 0.4.0） | `copy/store-page-zh.md`、`validation.json` |
| 截图 8 张 | **PASS**：1920×1080 PNG，标题 / 开场 / 首卡 / 舆图 / 斗法 / 渡劫 / 后山 / 结局 | `screenshots/`、`validation.json` |

## 4. 文案与披露文件

- 短描述（约 104 字符，≤300）：见 `copy/store-page-zh.md` §2。
- 长描述：含 5 条「你能做什么」、R-19-01 体量、单机离线无内购、系统需求（暂定，待 K-02 实测回填）、标签、语言表。
- 语言表：首发仅简体中文；旁白为中文 TTS（无真人配音）。
- AI 披露：`AI-DISCLOSURE.md` 逐行对齐 `src/legal-config.js`；另注明「披露 ≠ 授权已清」，旧 8 首 BGM 授权待用户确认，`keyart-title` / W7 AI 美术沿用 `L-02` `BLOCKED`。
- 合规提示：Steamworks 后台「预生成 AI」表单回执（G-04 / R-19-03）仍需用户提交；本包只保证商店页文案口径一致，不代替后台申报。

## 5. 门禁与合规

- 未 `force`、未推 `main` / `integration`；只在 `deliver/R23-A3` 工作。
- 未动版本号（`package.json` 仍 `1.0.0`）；未改 `src/`、`index.html`、`scenes.html`、`vite.config.js`、`desktop/`。
- 未新增未授权素材；未删除既有 `docs/store/img` / `docs/store/capsule` 文件。
- **未运行 `release-check`**（本任务只产物料，不改源码；按要求若运行需贴结果，本次未跑）。
- Token 仅走进程环境变量 + 临时 `GIT_ASKPASS`，已 `unset credential.helper`，临时脚本已删除；未写入报告 / commit / remote。

## 6. 待用户定 / 待确认

- 价格：**待用户定**；发售日期：**待用户定**；运营主体 / 发行主体 / 联系方式：**待用户定**；Steam 商店页链接：**待用户定**。
- 旧 8 首 BGM 商用授权：**待用户确认**（文案未宣称已清权）。
- `keyart-title` / W7 新增 AI 美术：沿用 `L-02` `BLOCKED`，待用户提交 Steamworks AI 披露回执与平台条款确认。
- 系统需求：暂定值，待 K-02 桌面版实测回填。
- 是否补云游（J3/J4）截图：**待 lead 定**（当前基线未合入，未出）。
- 版本号：未改，仍 `1.0.0`。
