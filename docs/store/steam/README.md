# 《灵墟》Steam 素材包（R23-A4 · rc.3 新画面）

> 基线：`deliver/W8-INT2@fb2852fbedc8c7a0f6f6525c2be71b679984fa83`（rc.3 候选树）
> 分支：`deliver/R23-A3` · 日期：2026-12-20
> 口径：`docs/handoff/RULINGS_2026-12-19.md` R-19-01；AI 披露与 `src/legal-config.js` 逐行一致。
> 价格、发售日、运营 / 发行主体一律 **待用户定**；不写具体数字或日期。

## 1. 素材清单（`manifest.json` / `dimensions.tsv` 为机器可读清单）

| 类别 | 文件 | 尺寸 | 规格 | 说明 |
|---|---|---|---|---|
| 头图 | `capsules/header_920x430.png` | 920×430 | PNG RGB | Header Capsule；自动派生 460×215 |
| 小头图 | `capsules/small_462x174.png` | 462×174 | PNG RGB | Small Capsule；字标占宽约 72%，无副标 |
| 主视觉 | `capsules/main_1232x706.png` | 1232×706 | PNG RGB | Main Capsule；商品卡约 616×353 |
| 竖版主胶囊（附赠） | `capsules/vertical_748x896.png` | 748×896 | PNG RGB | Vertical Capsule（Steam 最新规格） |
| 库胶囊 | `capsules/library_capsule_600x900.png` | 600×900 | PNG RGB | Library Capsule；自动 300×450 |
| 库主页 | `capsules/library_hero_3840x1240.png` | 3840×1240 | PNG RGB | Library Hero；**无任何文字** |
| 活动图（封面） | `capsules/event_cover_800x450.png` | 800×450 | PNG RGB | Steamworks 活动图像资产·封面图片（必需） |
| 活动形象图（附赠） | `capsules/event_hero_1920x622.png` | 1920×622 | PNG RGB | Steamworks 活动形象图（建议） |
| Logo | `logo/library_logo_1280x720.png` | 1280×720 | PNG RGBA 透明 | 仅字标「灵墟」+ 朱砂「墟」印 |
| 商店截图 ×8 | `screenshots/01-title-…` … `08-ending-…` | 1920×1080 | PNG RGB | 全部 rc.3 实机全帧截图 |

## 2. 画面来源（逐项文件 + 时间码见 `manifest.json` 与 `dimensions.tsv`）

- 胶囊 / 活动图 / Logo 底图：`public/assets/art/w7/keyart-title-16x9.jpg`（16:9）与 `keyart-title-9x16.jpg`（竖版）——即 rc.3 标题页 H2 定稿 A 使用的同一主视觉背景；字标用同款 MaShanZheng（SIL OFL 1.1）+ 朱砂「墟」印；除字标与印外不烧任何文字、副标、日期、价格、平台标识。
- 截图：`docs/review/rc3-accept/h2/H2-default-A-1920x1080.png`（标题方案 A）、`docs/review/rc3-accept/h3/shots/1920x1080-05-pano.png`（恢复的进场 CG 山门全景）、`1920x1080-07-first-card.png`（首卡）、`docs/review/rc3-accept/h1/current/01-map.png`（回旧舆图）、以及 `docs/review/r23/A3/sources/1920x1080-{08-duel,09-tribulation-q1,07-backhill,10-settlement}.jpg`（取自 `deliver/R23-ACCEPT` rc.3 走查，基线同为 `fb2852f`）。
- 未使用：`w7f2-*` 旧图、`*-v3` 作为场景背景、P20 米白纸卡 UI、云游（J3/J4）画面、W7 `.ogg` 音频（本包无音频）。

## 3. 合规检查（详见 `docs/review/r23/A4/validation.json`）

- 尺寸 / 格式：全部与 Steamworks / P-20 §4 规格逐项一致；PNG；Logo 透明底。
- 无文字压边：所有带字资产（胶囊 / 活动图 / Logo）字标包围盒四边留白 ≥ 5%（实际见 manifest `text_margin`），无裁切；Library Hero 无文字；8 张截图为 1920×1080 全帧，无黑边 / 无 letterbox。
- 无未授权素材：只使用仓库既有 rc.3 实机截图、既有 `keyart-title` 主视觉背景、OFL 字体与项目原创字标组合；未新增外部素材。`keyart-title` 与 W7 新增 AI 美术仍在 `L-02` 标 `BLOCKED`（待用户提交 Steamworks AI 披露回执与平台条款确认），本包不宣称已清权。
- AI 披露：`AI-DISCLOSURE.md` 7 行与 `src/legal-config.js` 的 `thirdParty.aiDisclosure` 逐行完全一致（程序比对）。
- 占位：`copy/store-page-zh.md` 中价格、发售日、运营主体、发行商、联系方式、商店链接、预告片链接均为「待用户定」，无编造数字 / 日期 / 主体。

## 4. 文件结构

```
docs/store/steam/
├── capsules/          # 8 张胶囊 / 库图 / 活动图
├── logo/              # Library Logo 透明 PNG
├── screenshots/       # 8 张 1920×1080 rc.3 实机截图
├── copy/store-page-zh.md
├── AI-DISCLOSURE.md
├── README.md
├── manifest.json
└── dimensions.tsv
```

## 5. 复跑

```bash
python3 deliver/R23-A3/build_steam_assets.py
python3 deliver/R23-A3/validate_r23_a3_a4.py
```
（需要 Pillow、fontTools、Noto Serif CJK；输出到 `docs/store/steam/` 与 `docs/review/r23/A4/`。）
