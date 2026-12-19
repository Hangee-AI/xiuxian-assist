# 《灵墟》Press Kit / 媒体包 · W8-B-MIX（新旧混排重打包）

> 2026-12-20 · 任务卡 W8-B-MIX（B 轨 B1/B2/B3 重剪重出）· 基线 `origin/deliver/R21-H5@1868dd9fd592f0426326bf8a684eb56c15bf924e`（1.0-rc.3 候选树）
> 口径：`docs/handoff/RULINGS_2026-12-19.md` R-19-01（唯一对外口径）；AI 表述按 R-19-03 且与 P-02 / P-04 §2 / `src/legal-config.js` 同口径。
> 价格 / 发售日 / 运营主体 / 联系方式 / 预告片公开链接：**待用户定**。

## 1. 交付物

| 交付 | 路径 | 说明 |
|---|---|---|
| 媒体包目录 | `press-kit/` | logo、keyart 16:9 / 1:1、8 张 H5 实机截图、事实表、预告片链接、AI 声明、授权说明、文件清单 |
| 打包文件 | `press-kit/lingxu-press-kit-1.0.0.zip` | 23 个文件（不含 zip 自身）；字节与 sha256 见 `REPORT_W8-B3.md` |
| 使用说明 | `press-kit/README.md` | 文件清单、规格、使用规则、来源 |
| 本文件 | `docs/handoff/PressKit.md` | 事实表摘要、卖点、预告片、AI 声明、来源与验证 |
| 报告 | `docs/handoff/REPORT_W8-B3.md` | 结论、差异清单、验收对照、自检输出 |

### 1.1 包内文件树（23 个文件）

```text
press-kit/
  README.md
  manifest.json
  factsheet/factsheet-zh.md
  logo/lingxu-logo-1280x720.png
  logo/lingxu-logo-1024x576.png
  logo/lingxu-icon-184x184.png
  keyart/lingxu-keyart-16x9-1920x1080.jpg
  keyart/lingxu-keyart-16x9-1920x1080.webp
  keyart/lingxu-keyart-1x1-1080x1080.jpg
  keyart/lingxu-keyart-1x1-1080x1080.webp
  screenshots/lingxu-screenshot-01-title-1920x1080.png
  screenshots/lingxu-screenshot-02-intro-pano-1920x1080.png
  screenshots/lingxu-screenshot-03-first-card-1920x1080.png
  screenshots/lingxu-screenshot-04-map-1920x1080.png
  screenshots/lingxu-screenshot-05-gate-1920x1080.png
  screenshots/lingxu-screenshot-06-alchemy-1920x1080.png
  screenshots/lingxu-screenshot-07-tribulation-1920x1080.png
  screenshots/lingxu-screenshot-08-ending-1920x1080.png
  trailer/README.md
  trailer/lingxu-trailer-cover-1920x1080.jpg
  legal/ai-disclosure-zh.txt
  legal/ai-disclosure-en.txt
  legal/rights-notes.md
  lingxu-press-kit-1.0.0.zip
```

## 2. 事实表（摘要）

完整版见 `press-kit/factsheet/factsheet-zh.md`。

### 2.1 基本信息

| 项 | 内容 |
|---|---|
| 名称 | **《灵墟》**（标题页「灵墟 · 仙途」；英文参考名 *Lingxu*，无英文版） |
| 类型 | 修仙人生模拟 / 叙事选择 / 因果账本 / 多周目 |
| 平台 | 浏览器（桌面/移动）；Windows 桌面版与 Steam 版在准备中，未上架 |
| 语言 | 简体中文（唯一语言） |
| 版本 | 1.0 候选版（构建来源 `deliver/R21-H5@1868dd9`；`package.json` 仍 1.0.0-rc.2，版本号未改；正式版号待 lead 定） |
| 发售日 | **待用户定** |
| 价格 | **待用户定**（计划买断制；无内购、无广告、无抽卡） |
| 运营 / 发行主体 | **待用户定**（无发行商、无投资方、无奖项记录） |
| 联系方式 | **待用户定** |
| 适龄提示 | 12+ |
| 试玩入口 | <https://xiuxian1-a10.pages.dev/>（发布状态以官方线上为准） |

### 2.2 内容量（R-19-01）

事件 **755** / 心事 **265** / 人物 **44**（人物栏 27 + NPCS 11）/ 开篇 **68**（覆盖 66/68 = 97.1%）/ 回响链 **72** / 主线 4 章 **54** 节点 / 图鉴 **244** 项（去重 **190**）/ 中文 **385,679** 字（约 38.6 万字）/ 单世 **129** 卡（纯读 77–80 分、含决策 95–98 分）/ 重复率 **0.04%** / 结局 **280 世 12/12**、合并最高 **11.43%**（单 seed 最坏 **22.5%** 如实披露）/ 稀有层 300 世覆盖 **100%**。

### 2.3 截图说明

8 张截图均为 **H5 真实构建实机画面**（1920×1080，`docs/review/r21/H5/shots/1920x1080/`，走查证据提交 `00ead95`）：标题页（H2 定稿 A）→ 进场 CG 山门全景 → 首卡 → 舆图/山门/丹房（H1 回旧图）→ 渡劫三问 → 结局/大限页。
场景背景均为 H1 回旧 12 图；`*-v3` 仅作事件 CG / 画廊 / 商店图候选，**未作场景背景**出现在本包；未使用 `w7f2-*`、P20 米白纸卡 UI、云游画面。

## 3. 预告片链接

| 项 | 路径 / 状态 | 规格 / 哈希 |
|---|---|---|
| 公开播放链接 | **待用户定**（未上传前不放虚构链接） | — |
| 横版母版 | `docs/store/trailer/lingxu-1.0-trailer-16x9-1080p.mp4` | 1920×1080 / 30fps / 52.0s；哈希见 `REPORT_W8-B1.md` |
| 竖版母版 | `docs/store/trailer/lingxu-1.0-trailer-9x16-30s.mp4` | 1080×1920 / 30fps / 30.0s |
| 封面帧 | `press-kit/trailer/lingxu-trailer-cover-1920x1080.jpg` | 1920×1080；取自 W8-B-MIX 16:9 片头 |
| 逐镜表 | `docs/store/trailer/SHOTLIST-16x9.md/.csv`、`SHOTLIST-9x16.md/.csv` | 时间 / 画面 / 字幕 / 音乐 |

## 4. AI 生成内容披露

与游戏内 `src/legal-config.js` `aiDisclosure` 逐句一致，亦与 P-02 Q7 / P-04 §2 同口径；另存 `press-kit/legal/ai-disclosure-zh.txt`，英文版 `press-kit/legal/ai-disclosure-en.txt`。

```text
本作在开发中使用了生成式 AI 工具，全部内容在发售前生成完毕，游戏运行时不调用任何 AI 模型。
文本：事件卡、人物对话与叙述文本由生成式 AI 辅助起草，再由开发者逐条改写、审校。
图像：场景全景、舆图、事件 CG、人物立绘、部分道具贴图为 AI 生成图像，经人工挑选与后期处理。
音频：背景音乐与部分环境音为 AI / 程序化生成或素材处理；开场旁白为语音合成（TTS），不含真人配音，也不含对真人声音的克隆。
视频：开场动画为 AI 生成视频，经剪辑与画幅处理。
3D：后山秘境五景的场景、贴图与音效由代码程序化生成（非 AI 模型输出）；后山 hub 与秘境四图的部分 3D 资产由 AI 3D 生成工具产出。
以上内容不涉及对在世艺术家具体作品的模仿，也不含第三方 IP 角色。
```

素材与授权口径（详见 `press-kit/legal/rights-notes.md`）：

- 已确认：字体 Noto Serif SC / 马善政 / 站酷小薇 / 霞鹜文楷（SIL OFL 1.1）、4 张 CC0 贴图、开箱音效 CC0、three.js / Vite / esbuild / pixelfx（MIT）。
- 待闭环：W7 新增 88 条素材（主视觉 12 + 插画 60 + 立绘/表情 16）平台条款与生成记录归档中，L-02 标 `BLOCKED`；Steamworks AI 披露回执待用户提交（R-19-03）。
- 音频：H4 已把 BGM 回旧为 8 首 mp3，授权凭证待用户确认，不宣称 BGM 已清权；预告片音轨使用旧 BGM + `intro-amb.mp3`，未使用被 ASSET-VETO 禁用的 W7 `.ogg`。

## 5. 验证

完整自检输出见 `docs/handoff/REPORT_W8-B3.md` 与 `docs/review/w8/B-MIX/validation.json`：文件齐全 23/23、图片尺寸 100% 匹配、AI 声明 7 行与 `src/legal-config.js` 一致、旧数字/禁用词 0 命中、zip `unzip -t` 无错误并给出 sha256。

## 6. 待用户定 / 待 lead 定

**待用户定**：发售日、价格、运营 / 发行主体、联系方式、预告片公开链接、Steam 商店页链接、官方社媒账号。

**待 lead 定**：正式版号与发布回执；W7 88 条 BLOCKED 闭环；旧 8 首 BGM 授权确认；J3/J4 云游内容是否进入后续物料。
