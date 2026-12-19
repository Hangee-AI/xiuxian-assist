# 《灵墟》Press Kit / 媒体包（1.0.0）

> 2026-12-19 · 口径依据 `docs/handoff/RULINGS_2026-12-19.md` R-19-01（唯一对外口径）
> 价格、发售日、运营主体、联系方式、预告片公开链接均为「待用户定」；未确认前不得对外发布，也不要自行填写猜测值。

## 包内文件

| 路径 | 内容 | 规格 |
|---|---|---|
| `factsheet/factsheet-zh.md` | 事实表：一句话、基本信息、内容量、卖点、玩法、截图说明、AI 声明、授权说明、可引用短句 | Markdown |
| `logo/lingxu-logo-1280x720.png` | 字标「灵墟」+ 朱砂「墟」印，透明底 | 1280×720 PNG RGBA |
| `logo/lingxu-logo-1024x576.png` | 同上，缩小版 | 1024×576 PNG RGBA |
| `logo/lingxu-icon-184x184.png` | 深墨底 + 朱砂「墟」印社区图标 | 184×184 PNG |
| `keyart/lingxu-keyart-16x9-1920x1080.jpg` / `.webp` | 主视觉 16:9：山门云阶 + 剑修背影 + 云海（无文字、无水印） | 1920×1080 |
| `keyart/lingxu-keyart-1x1-1080x1080.jpg` / `.webp` | 主视觉 1:1（由 16:9 原图居中偏右裁切） | 1080×1080 |
| `screenshots/lingxu-screenshot-01-title-1920x1080.png` | 标题页 | 1920×1080 实机 |
| `screenshots/lingxu-screenshot-02-map-1920x1080.png` | 舆图与六种年度行动 | 1920×1080 实机 |
| `screenshots/lingxu-screenshot-03-event-card-1920x1080.png` | 事件卡「炉边那碗药」与选项代价 | 1920×1080 实机 |
| `screenshots/lingxu-screenshot-04-ledger-1920x1080.png` | 因果账与六类处置 | 1920×1080 实机 |
| `screenshots/lingxu-screenshot-05-echo-1920x1080.png` | 到期回响卡「裴七的一枚旧铜钱」 | 1920×1080 实机 |
| `screenshots/lingxu-screenshot-06-fate-1920x1080.png` | 开局命格三选一 | 1920×1080 实机 |
| `screenshots/lingxu-screenshot-07-duel-1920x1080.png` | 试炼斗法 | 1920×1080 实机 |
| `screenshots/lingxu-screenshot-08-tribulation-1920x1080.png` | 渡劫三问 | 1920×1080 实机 |
| `trailer/README.md` | 预告片母版链接、封面、字幕、sha256、公开链接占位 | Markdown |
| `trailer/lingxu-trailer-cover-1920x1080.jpg` | 预告片封面帧 | 1920×1080 JPG |
| `legal/ai-disclosure-zh.txt` | AI 生成内容披露（中文，与游戏内 `src/legal-config.js` 一致） | 纯文本 |
| `legal/ai-disclosure-en.txt` | AI disclosure（English，与 P-04 §2 一致） | 纯文本 |
| `legal/rights-notes.md` | 素材与授权口径 | Markdown |
| `manifest.json` | 包内文件清单、字节数与 sha256 | JSON |

压缩包：`press-kit/lingxu-press-kit-1.0.0.zip`（不含压缩包自身）。

## 使用规则

- 截图必须标注「实机画面」；不把主视觉或 AI 插画写成实机截图。
- 不改写可引用短句，不写发售日期、价格、销量、发行商、奖项或未实现功能。
- AI 表述只照 `legal/ai-disclosure-zh.txt` 的口径；不夸大成纯人工创作，不宣称全部素材已获商用授权，也不宣称 BGM 已清权。
- 数字只用本包事实表里的 R-19-01 口径，不再使用旧口径。
- 媒体询问联系渠道：**待用户定**（未定前请通过项目方现有公开渠道转达）。

## 来源与复现

- 截图：`origin/lingxu/integration` 的 `docs/review/w7/SS/screenshots/`（v1.0.0-rc.1，1920×1080，W7-SS 采集）。
- 主视觉：`docs/packaging/W7-gallery/keyart-title-16x9.jpg/.webp`（W7-B1）；1:1 由该 16:9 原图裁切生成。
- Logo / 图标：`origin/lingxu/integration` 的 `docs/review/w7/F2/capsule/logo_library_1280x720.png`、`icon_community_184x184.png`（W7-F2）。
- 预告片：`deliver/W7-F1/`（横版 / 竖版 / 字幕 / 封面 / 逐镜表）。
- 事实与口径：`docs/handoff/RULINGS_2026-12-19.md` 的 R-19-01；详细说明见仓库 `docs/handoff/PressKit.md`。
