# 《灵墟》Press Kit / 媒体包 · W8-B3

> 2026-12-19 · 任务卡 W8-B3（批 1 · B 轨宣发物料）· 基线 `origin/main@5908541` · 交付分支 `deliver/W8-B3`
> 口径：`docs/handoff/RULINGS_2026-12-19.md` R-19-01（唯一对外口径）；AI 表述按 R-19-03；价格 / 发售日 / 运营主体 / 联系方式 / 预告片公开链接为「待用户定」。
> 原则：证据先行；不新增未授权素材；不动热文件；不 force、不推 main / integration。

---

## 1. 交付物

| 交付 | 路径 | 说明 |
|---|---|---|
| 媒体包目录 | `press-kit/` | logo、keyart 16:9 / 1:1、8 张实机截图、事实表、预告片链接、AI 声明、授权说明、文件清单 |
| 打包文件 | `press-kit/lingxu-press-kit-1.0.0.zip` | 12,328,675 B；23 个文件；sha256 `e682628fdd82adb4c65966f5272796d6ff6a0859ecb49706fcd8b8223519f2d7` |
| 使用说明 | `press-kit/README.md` | 文件清单、规格、使用规则、来源 |
| 本文件 | `docs/handoff/PressKit.md` | 事实表、卖点、预告片、AI 声明、自检与待定项 |
| 报告 | `docs/handoff/REPORT_W8-B3.md` | 结论、改动文件、验收对照、自检原始输出 |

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
  screenshots/lingxu-screenshot-02-map-1920x1080.png
  screenshots/lingxu-screenshot-03-event-card-1920x1080.png
  screenshots/lingxu-screenshot-04-ledger-1920x1080.png
  screenshots/lingxu-screenshot-05-echo-1920x1080.png
  screenshots/lingxu-screenshot-06-fate-1920x1080.png
  screenshots/lingxu-screenshot-07-duel-1920x1080.png
  screenshots/lingxu-screenshot-08-tribulation-1920x1080.png
  trailer/README.md
  trailer/lingxu-trailer-cover-1920x1080.jpg
  legal/ai-disclosure-zh.txt
  legal/ai-disclosure-en.txt
  legal/rights-notes.md
  lingxu-press-kit-1.0.0.zip
```

（`lingxu-press-kit-1.0.0.zip` 不含自身；包内为其余 23 个文件。）

---

## 2. 事实表（Fact sheet 摘要）

完整版见 `press-kit/factsheet/factsheet-zh.md`。

### 2.1 一句话

> 《灵墟》是一款单机、离线、简体中文修仙叙事游戏：十六岁上山，一年只做一件事，每个选择写进命簿；欠下的、答应的、辜负的会到期回响，最后在渡劫台被自己的账问三句话。

### 2.2 基本信息

| 项 | 内容 |
|---|---|
| 名称 | **《灵墟》**（标题页「灵墟 · 仙途」；英文参考名 *Lingxu*，无英文版） |
| 类型 | 修仙人生模拟 / 叙事选择 / 因果账本 / 多周目 |
| 平台 | 浏览器（桌面/移动）；Windows 桌面版与 Steam 版在准备中，未上架 |
| 语言 | 简体中文（唯一语言） |
| 版本 | 1.0.0 正式版（媒体包冻结稿；仓库基线 `main@5908541` 的 `package.json` 为 `1.0.0-rc.2`，正式版号由 W8-A1 / lead 发布回执回填） |
| 发售日 | **待用户定**（未公布；不要写具体日期、季度或年份） |
| 价格 | **待用户定**（计划买断制；无内购、无广告、无抽卡） |
| 运营 / 发行主体 | **待用户定**（无发行商、无投资方、无奖项记录） |
| 联系方式 | **待用户定**（媒体联络人、邮箱、时区未定前不对外发布） |
| 适龄提示 | 12+（含打斗、生死、旧伤等虚构情节） |
| 制作署名 | 灵墟项目组（个人独立项目，作者 Hangee-AI） |
| 试玩入口 | <https://xiuxian1-a10.pages.dev/>（以官方线上状态为准） |
| 存档 / 隐私 | 存档只在本机浏览器 `localStorage`；无账号、无联机、无内购、无广告、无遥测 |

### 2.3 内容量（只用 R-19-01）

| 项 | 数值 | 备注 |
|---|---:|---|
| 事件卡 | **755** | 含 W7 新增事件 |
| 心事 | **265** | — |
| 人物 | **44** | 人物栏 27 / NPCS 11 |
| 开篇因果卡 | **68** | 40 / 300 世覆盖 66/68 = 97.1%；余 2 条为特殊条件卡 |
| 回响链 | **72** | — |
| 主线 | **54** 节点 | 4 章 |
| 命格 | **14** 种 | 开局三选一 |
| 图鉴 | **244** 项（去重 **190**）；新玩法 6 类 73 项单列 | 两套分开统计 |
| 中文文本 | **385,679** 字（约 38.6 万字） | `src/data_*.js` 全文中文 |
| 单世节奏 | **129** 卡；纯读 77（实读 80）分钟；含决策 raw 95、实读 98 分钟 | 对外写「单世约 1.5–1.7 小时（含决策实读约 98 分钟），纯读约 75–80 分钟」 |
| 重复率 | **0.04%** | 40 世模拟 |
| 结局覆盖 | **280 世 12/12**；合并最高 **11.43%** | 单 seed 最坏 22.5%（seed1），随机方差；不承诺每个 seed ≤17.5% |
| 稀有层 | 300 世覆盖 **100%**；单卡均值 42.1%（40 世）/ 40.7%（300 世） | — |
| 新卡出现率 | E5 单卡 84.3%、批次 100%；E1/E4 分层披露 | — |

### 2.4 卖点（5 条）

1. **会到期的因果账本**：欠 / 恩 / 仇 / 约逐笔记对象、数额与到期年；到期变回响卡，六类处置（了结、以物抵、缓几年、推掉、转、抵偿）都有代价。
2. **一年一格，寿元是成本**：六种年度行动共用同一份寿元；选项写明代价，没有「全都要」。
3. **人物记得你**：44 位人物各有亲疏、心事与因果账。
4. **渡劫三问与大限**：问题从你的账本与旧话里长出来；12 类终局，下一世带着图鉴、残念与旧物重来。
5. **打开就玩、单机离线**：纯前端网页版，无账号、无联机、无内购、无广告、无遥测；后山秘境五景由 three.js 代码现场生成，不加载外部模型。

### 2.5 可引用短句（署名：灵墟项目组）

1. 「这游戏没有善恶值，只有一本会到期的账。」
2. 「你只有一世。八十年上下，走一个宗门，做几次选择。」
3. 「一世结束，账不清。下一世，人不一样了。」

---

## 3. 预告片链接

| 项 | 链接 / 路径 | 规格 / 哈希 |
|---|---|---|
| 公开播放链接 | **待用户定**（上传 B 站 / YouTube / Steam 后回填；未上传前不放虚构链接） | — |
| 横版母版 | `deliver/W7-F1/lingxu-trailer-60s-1920x1080.mp4` | 60.000s / 30fps / 1920×1080；27,368,473 B；sha256 `22422efd171e28e1e4417265942c17e0270f5e87c2de10b95861522f162871b0` |
| 竖版母版 | `deliver/W7-F1/lingxu-trailer-60s-1080x1920.mp4` | 1080×1920；24,119,890 B；sha256 `2138f1edfe7d05aa3d9356db5fbb7a79738c7ba2bd642308ad7ee55b6db7401a` |
| 封面帧 | `press-kit/trailer/lingxu-trailer-cover-1920x1080.jpg`（源：`deliver/W7-F1/cover-1920x1080.jpg`） | 1920×1080；sha256 `432d021bed934e58ad60fc48ef2225d698fc554d532606b9969559824e39dbf4` |
| 字幕 / 逐镜表 | `deliver/W7-F1/lingxu-trailer-60s.zh.srt` / `.en.srt`；`shotlist-*.csv` | 60 秒，横 / 竖各 12 条字幕 |

> 预告片逐镜表已标明「实机 v0.4.0 · 存档布景」与低分辨率上采样镜头；媒体引用以逐镜表为准。

---

## 4. AI 生成内容披露

与游戏内 `src/legal-config.js` 的 `aiDisclosure` 逐句一致，另存 `press-kit/legal/ai-disclosure-zh.txt`；英文版见 `press-kit/legal/ai-disclosure-en.txt`（与 P-04 §2 一致）：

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

- 已确认：字体 Noto Serif SC（SIL OFL 1.1）、4 张 CC0 贴图、开箱音效 CC0、three.js / Vite / esbuild / pixelfx（MIT）。
- 待闭环：W7 新增 88 条素材（主视觉 12 + 插画 60 + 立绘/表情 16）平台条款与生成记录仍在归档，L-02 标 `BLOCKED`；Steamworks AI 披露回执由用户提交（R-19-03；W8-D1 / D2 跟进）。
- 本包不宣称全部素材已获商用授权，也不宣称 BGM 已清权；AI 内容如实披露，不夸大成纯人工创作。

---

## 5. 素材来源与使用规则

| 素材 | 来源（仓库路径 / 分支） | 说明 |
|---|---|---|
| 8 张截图 | `origin/lingxu/integration:docs/review/w7/SS/screenshots/p20-s0*/p20-s14-*-v1.0.0-rc.1-1920x1080.png` | v1.0.0-rc.1 同构建线实机画面；W7-SS 采集；无调试层、无合成界面 |
| Key art 16:9 | `docs/packaging/W7-gallery/keyart-title-16x9.jpg` / `.webp`（源 `public/assets/art/w7/`） | W7-B1 预生成 AI 图像 + 人工挑选/后期；无文字、无水印 |
| Key art 1:1 | 由上述 16:9 原图裁切（`x=500..1580`，1080×1080） | 同源裁切，保留剑修、石阶与山门 |
| Logo / 图标 | `origin/lingxu/integration:docs/review/w7/F2/capsule/logo_library_1280x720.png`、`icon_community_184x184.png` | 透明底字标 + 朱砂「墟」印；图标为深墨底 |
| 预告片 | `deliver/W7-F1/` | 60 秒横 / 竖版；公开链接待用户定 |
| AI 声明 | `src/legal-config.js` `thirdParty.aiDisclosure`；`docs/packaging/P-04-assets-ai-legal.md` §2 | 逐句一致 |

使用规则：截图标注「实机画面」；不改写短句；不写未定发售日/价格/销量/发行商/奖项；数字只用 R-19-01；不叠加营销字样、不裁掉关键 UI。

---

## 6. 验证与自检

> 以下为真实命令输出（在 `deliver/W8-B3` 工作区执行；完整原始输出同步在 `REPORT_W8-B3.md`）。

```text
$ python3 /tmp/w8b3_check.py
files in press-kit (excl zip): 23
required files present: 23 / 23
image dimensions checked: 16
naming regex checked: all files lowercase ascii/no spaces
zip files: 23 zip bytes: 12328675 zip sha256: e682628fdd82adb4c65966f5272796d6ff6a0859ecb49706fcd8b8223519f2d7
manifest files: 22 matches zip: True
old numbers hits: 0 banned wording hits: 0
AI disclosure lines matched legal-config: 7 lines, equal: True
unzip -t: No errors detected in compressed data of press-kit/lingxu-press-kit-1.0.0.zip.
RESULT: PASS
```

---

## 7. 待用户定 / 待 lead 定

**待用户定（未定前不对外发布或填值）**

1. 发售日（不写日期 / 季度 / 年份）
2. 价格与折扣（买断制；不写具体金额）
3. 运营 / 发行主体、版权行、联系邮箱 / 联系人 / 时区
4. 预告片公开播放链接（B 站 / YouTube / Steam 等）
5. Steam 商店页链接（未上线前不喊愿望单）
6. 官方社媒账号清单（B 站 / 微博 / 小红书 / 小黑盒）

**待 lead 定 / 跟进**

1. 1.0.0 正式版号与最终发布回执回填（本包按 1.0.0 冻结稿写，基线 `main@5908541` 仍为 `1.0.0-rc.2`）
2. W7 新增 88 条素材授权闭环（R-19-03：W8-D1 / D2 台账与 Steamworks 披露表；本包不宣称已清）
3. 截图是否在 1.0.0 正式版出包后重拍替换（当前为 v1.0.0-rc.1 同构建线实拍）
