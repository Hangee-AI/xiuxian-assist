# REPORT_H-04X — 结局 / 大限 CG：4 个结局族（1920×1080 + 1080×1920 + 2×2 拼图）

> 任务：玩家活了一世，最后看到的图不能是空的。沿用 H-04C「DreamShaper-8 + LCM 底图 + 矢量补关键元素」路线，先做最常到的 4 个结局族：飞升/破境成功、寿尽坐化、陨落/身死道消、归隐/寻常一世。
> 分支：`deliver/H-04X`（基线 `deliver/H-04W` @ `7ea5af1`，来自共享盘 `H-04W/H-04W.bundle`）。只产出图与脚本，**未碰 `src/`**；未跑 `build-*` / `vite` / `release-check` / `publish.sh`；未部署、未 push main。
> 日期：2026-12-17。

## 0. 结论摘要（先说实话）

1. **4 个结局族、8 张成图已交齐**：4 张 1920×1080（`ending-<key>-v1.jpg`）+ 4 张 1080×1920 竖屏（`ending-<key>-v1-portrait.jpg`），另出 1 张 2×2 拼图（1984×1212）。全部 JPEG RGB / 魔数 `FFD8FF`，尺寸与 sha256 均有自检（`pass=110 fail=0`）。
2. **沿用 H-04C 做法，本轮真跑了本地扩散**：本地 DreamShaper-8（`creativeml-openrail-m`，可商用）+ LCM LoRA（MIT），6 步、CFG 1.5，出 768×432 底图（竖屏用 432×768 同像素预算原生竖构图），再用**手写 SVG 矢量层**补人物剪影 / 灯 / 剑 / 经卷 / 山门 / 炊烟，统一到 design-tokens-v2 色板（青墨 + 青玉 + 暗金 + 灯火）。每张 seed / 提示词 / 负词 / 后处理参数都进了 `manifest.json` 和本报告 §4。
3. **全程本地，不接外部生成服务**；没有用任何不可商用权重（SDXL-turbo / 在线生图均未使用）。模型权重只用于本地推理，未进仓库（重跑需 `/tmp/models` 有对应权重）。
4. **pass-2 四张并排看**：答「是，这是一部作品的四个结局」——同一色板/暗角纸纹、同一剪影矢量语言、同一克制留白构图；四张只在时间与主光上分开（破晓淡金 / 深夜一灯 / 冷雾天光 / 蓝调窗灯）。详见 §5。
5. **色板来源仍待 lead 定**：仓库与共享盘都没找到 `design-tokens-v2.json`，本轮沿用 H-03/H-04C 已引用的 H-01 tokens 色值（见 §2.3），未新造 tokens 文件。
6. **接入留给后续卡**：命名约定已定为 `public/assets/endings/ending-<key>-v1.jpg`（横屏）与 `ending-<key>-v1-portrait.jpg`（竖屏），`key` = `ascend / passing / fall / retire`；本卡不改 `src/`。
7. **交付可复跑**：`scripts/art/build-h04x.py`（底图 / 合成 / 拼图 / manifest）+ `scripts/art/verify-h04x.mjs`（零依赖自检）。

## 1. 基线与运行环境

| 项 | 值 |
|---|---|
| 仓库 | `https://github.com/Hangee-AI/xiuxian-assist.git` |
| 基线 | `deliver/H-04W` @ `7ea5af1`（共享盘 `H-04W/H-04W.bundle`） |
| 交付分支 | `deliver/H-04X` |
| 机器 | Linux，CPU-only（4 核 / 9.8G），无 GPU、无外部生图服务调用 |
| 本地模型 | `/tmp/models/dreamshaper-8`（fp16 权重，CPU 以 fp32 载入）+ `/tmp/models/lcm-lora-sdv1-5`（来自 `hf-mirror.com`，推理时 `local_files_only`） |
| 生成脚本 | `scripts/art/build-h04x.py`（Python 3 + PyTorch/diffusers + Pillow + numpy + 本机 Chrome headless 光栅化 SVG） |
| 自检脚本 | `scripts/art/verify-h04x.mjs`（Node，零依赖） |
| 输出目录 | `public/assets/endings/`（成图）、`docs/art/gen/h04x/`（raw / vector layers / manifest / contact sheet / candidates） |

复跑命令：

```bash
# 1) 底图（需本地权重；本机权重来自 hf-mirror，未提交仓库）
python3 scripts/art/build-h04x.py raw           # 8 张 768x432 / 432x768，6 步 LCM
# 2) 后处理 + 矢量层合成 + manifest
python3 scripts/art/build-h04x.py compose --force
# 3) 2×2 拼图
python3 scripts/art/build-h04x.py sheet
# 4) 尺寸 / 魔数 / sha256 自检
node --check scripts/art/verify-h04x.mjs
node scripts/art/verify-h04x.mjs
```

> 说明：`retire` 族首版底图过于宏大（高台楼阁，像宣传图），重写提示词与负词后又生成了候选批（`docs/art/gen/h04x/candidates/`），最终选 `landscape seed 4455` / `portrait seed 4463`，同参数文件已落盘到 `raw/`，sha256 与候选文件一致。脚本 `raw` 的 prompt / seed / negative 与候选批完全一致，直接复跑应得到同一组底图。

## 2. 做法、图层与许可

### 2.1 管线（全部本地）

1. **底图**：DreamShaper-8 + LCM LoRA（融合）→ `LCMScheduler` → 6 步、guidance 1.5 → 横屏 `768×432` / 竖屏 `432×768`。竖屏没有从 16:9 硬裁，而是同像素预算原生竖构图，避免丢失构图。
2. **后处理**（`grade_base`）：裁掉底图四周 6% 纸边 → LANCZOS 放大到 `1920×1080` / `1080×1920` → 亮度 p2/p98 归一 → 色板 LUT 混入 0.24 → 暗角 0.26 → 边缘淡出 0.055 → 纸纹颗粒 σ=0.006 → 锐化 1.10。
3. **矢量层**（`build_vector_body`，手写 SVG）：矢量层按目标尺寸直接画出并落盘 `layers/svg/*.svg`，由本机 Chrome headless 以透明底光栅化为 `layers/png/*.png`，叠前做 0.35px 柔化后 alpha over，最后再罩一层极轻颗粒（σ=0.004）统一底图与矢量层的颗粒感。
4. **输出**：JPEG quality 92 / optimize / progressive / subsampling 1。

### 2.2 矢量补了什么（关键元素）

- **飞升/破境**：背对镜头的**人物剪影**（长袍、发带、佩剑）、立足石、远山脊上的**山门**（三间石牌坊：厚屋顶 / 空匾 / 台阶）、低雾带。
- **寿尽坐化**：窗前端坐的**人物剪影**（头颈肩 / 盘腿 / 手 / 左冷右暖双轮廓光）、蒲团影、矮木案、**油灯**、**旧经卷**（无字：竖格 + 淡墨痕 + 木轴金帽）、茶盏、靠墙**长剑**（青玉格 / 金饰 / 褪色穗）、地面暖光。
- **陨落/身死道消**：半截**断剑**（锯齿断口 / 残布条 / 碎刃）、青金微尘；**无血、无尸体、无打斗**。
- **归隐/寻常一世**：暖窗光晕（只加强底图窗灯）、烟囱 + **炊烟**、远雾山脊上的**山门**、扛锄走回村路的**归人**。

### 2.3 色板（design-tokens-v2.json 缺失，取现有规范）

仓库/共享盘未找到独立 `design-tokens-v2.json`；本轮取 H-03 文档与 H-04C 已引用的 H-01 tokens 色值：

`bg.void #05070c` / `bg.ink #080c12` / `accent.qing-deep #1e3a38` / `accent.qing #4f7f78` / `accent.qing-hi #7fb3a8` / `accent.gold-deep #c9a86a` / `accent.gold #e8c98a` / `accent.lamp #e0b36a` / `accent.cinnabar #b23b32`（本组 CG 基本不露朱砂，仅剑穗/卷绳压到很暗）。

### 2.4 许可与来源

| 来源 | 许可 / 处理 | 本轮用途 |
|---|---|---|
| DreamShaper-8（`Lykon/dreamshaper-8`） | `creativeml-openrail-m`（可商用，遵守 OpenRAIL 使用限制；Steam AI 披露口径待 lead/法务确认） | 本地出 8 张底图 |
| LCM LoRA（`latent-consistency/lcm-lora-sdv1-5`） | MIT | 本地 6 步加速 |
| SVG 矢量层 | 本任务手写代码生成，无第三方素材 | 道具 / 人物剪影 / 山门 / 炊烟 |
| 拼图标签字体 | 系统 `Noto Sans CJK`（SIL OFL），仅光栅化字形进拼图 | 2×2 拼图标签（成图内无任何文字） |
| 外部生图服务 / 不可商用权重 | **未使用** | — |

## 3. 交付清单

### 3.1 成图（8 张）

| 结局族 | 方向 | 文件 | 尺寸 | seed | 字节 | sha256 |
|---|---|---|---|---|---|---|
| `ascend` 飞升 / 破境成功 | 横屏 | `public/assets/endings/ending-ascend-v1.jpg` | 1920×1080 | 4421 | 303742 | `6b3f9192102b3758…` |
| `ascend` 飞升 / 破境成功 | 竖屏 | `public/assets/endings/ending-ascend-v1-portrait.jpg` | 1080×1920 | 4423 | 309950 | `5e3fcd9202ac921a…` |
| `passing` 寿尽坐化 | 横屏 | `public/assets/endings/ending-passing-v1.jpg` | 1920×1080 | 4431 | 311826 | `3ae0c78b0cb2c47a…` |
| `passing` 寿尽坐化 | 竖屏 | `public/assets/endings/ending-passing-v1-portrait.jpg` | 1080×1920 | 4433 | 305985 | `d6ffcfa1ef5c5e7e…` |
| `fall` 陨落 / 身死道消 | 横屏 | `public/assets/endings/ending-fall-v1.jpg` | 1920×1080 | 4441 | 328422 | `5e6db18748fab299…` |
| `fall` 陨落 / 身死道消 | 竖屏 | `public/assets/endings/ending-fall-v1-portrait.jpg` | 1080×1920 | 4443 | 328195 | `9349fd0d60f6b800…` |
| `retire` 归隐 / 寻常一世 | 横屏 | `public/assets/endings/ending-retire-v1.jpg` | 1920×1080 | 4455 | 328076 | `2ceca1fffe7bf12b…` |
| `retire` 归隐 / 寻常一世 | 竖屏 | `public/assets/endings/ending-retire-v1-portrait.jpg` | 1080×1920 | 4463 | 331033 | `9b8108aaa03d9e37…` |

### 3.2 拼图 / 分层 / 记录

- `docs/art/gen/h04x/contact-sheet-2x2.jpg`（1984×1212，2×2 横屏成图 + 小字标签，pass-2 用）；sha256 `bf5af0760fe9722fec837f02e91a9258b33fa24ca66e4fa0058249183563dc1a`。
- `docs/art/gen/h04x/raw/*.png`：8 张底层（768×432 / 432×768），逐张记录 sha256、seed、prompt。
- `docs/art/gen/h04x/layers/svg/*.svg` + `layers/png/*.png`：8 组矢量层源与透明光栅层。
- `docs/art/gen/h04x/manifest.json`：全部资产路径、尺寸、sha256、seed/prompt/负词、后处理参数、色板、pass-2 记录与待定项。
- `docs/art/gen/h04x/candidates/`：归隐族重抽候选（landscape `4457`、portrait `4459/4461/4465`，以及最终选中的 clean-negative 版 `4455/4463` 原档），保留过程，不进成图。

### 3.3 命名约定（给后续接入卡）

- 横屏：`public/assets/endings/ending-<key>-v1.jpg`（1920×1080）
- 竖屏：`public/assets/endings/ending-<key>-v1-portrait.jpg`（1080×1920）
- `key` 与结局族：`ascend` = 飞升 / 破境成功；`passing` = 寿尽坐化；`fall` = 陨落 / 身死道消；`retire` = 归隐 / 寻常一世。
- 本卡只落图与脚本，**没有改 `src/`**；`ending-<key>` 到游戏内 12 个结局 key 的映射留给接入卡（待 lead 定）。

## 4. 逐张记录（seed / 提示词 / 矢量 / 后处理）

统一参数：`STEPS=6`、`GUIDANCE=1.5`、`LCMScheduler`、DreamShaper-8 + LCM LoRA、CPU fp32；后处理参数见 §2.1（逐资产也写在 `manifest.json` 的 `grade` 字段）。

### ascend · 飞升 / 破境成功

- 底图尺寸：横屏 `768×432`，竖屏 `432×768`（同像素预算原生竖构图，避免 16:9 裁切丢构图）
- seed：横屏 `4421` / 竖屏 `4423`
- 提示词（横屏，63 tok）：`Dark-tide storybook ink-wash, Chinese xianxia: lone mountain peak above vast sea of clouds at pale dawn, layered misty ridges fading to empty teal sky, faint warm gold glow on horizon, stone cliff ledge lower left, quiet, minimal, negative space, no text, no people`
- 提示词（竖屏，60 tok）：`Dark-tide storybook ink-wash, Chinese xianxia: tall pale dawn sky above vast sea of clouds, lone stone peak in lower third, layered misty ridges fading into haze, faint warm gold glow on horizon, quiet, minimal, negative space, no text, no people`
- 负向提示词：`text, letters, words, chinese characters, calligraphy, fake glyphs, plaque writing, book text, seal, stamp, watermark, logo, signature, UI, border, frame, people, person, human figure, face, crowd, modern buildings, neon purple, oversaturated gold, HDR, blurry, low resolution`
- 矢量补件：人物剪影、立足石、远山门（牌坊）、低雾带；统一色板 + 纸纹颗粒。

### passing · 寿尽坐化

- 底图尺寸：横屏 `768×432`，竖屏 `432×768`（同像素预算原生竖构图，避免 16:9 裁切丢构图）
- seed：横屏 `4431` / 竖屏 `4433`
- 提示词（横屏，61 tok）：`Dark-tide storybook ink-wash, Chinese xianxia: quiet dim room at night, low wooden table, open old scroll, small clay teapot, paper lattice window, cold moonlit mist outside, deep teal shadows, stillness, painterly, no text, no people`
- 提示词（竖屏，60 tok）：`Dark-tide storybook ink-wash, Chinese xianxia: tall quiet dim room at night, paper lattice window above, low wooden table below, open old scroll, clay teapot, cold moonlight, deep teal shadows, stillness, painterly, no text, no people`
- 负向提示词：`text, letters, words, chinese characters, calligraphy, fake glyphs, plaque writing, book text, seal, stamp, watermark, logo, signature, UI, border, frame, people, person, human figure, face, crowd, modern buildings, neon purple, oversaturated gold, HDR, blurry, low resolution`
- 矢量补件：暗处静坐剪影、矮案、油灯、旧经卷（无字）、茶盏、靠墙长剑、地面蒲团影；暖灯作为唯一光源。

### fall · 陨落 / 身死道消

- 底图尺寸：横屏 `768×432`，竖屏 `432×768`（同像素预算原生竖构图，避免 16:9 裁切丢构图）
- seed：横屏 `4441` / 竖屏 `4443`
- 提示词（横屏，61 tok）：`Dark-tide storybook ink-wash, Chinese xianxia: cold misty mountain stone steps at dusk, wind-swept dark pines, heavy overcast clouds, faint pale cold light on horizon, wet stone, desolate stillness, restrained, painterly, no text, no people`
- 提示词（竖屏，60 tok）：`Dark-tide storybook ink-wash, Chinese xianxia: tall heavy overcast sky above misty mountain stone steps, wind-swept dark pines, faint pale cold light breaking through clouds, wet stone, desolate stillness, restrained, painterly, no text, no people`
- 负向提示词：`text, letters, words, chinese characters, calligraphy, fake glyphs, plaque writing, book text, seal, stamp, watermark, logo, signature, UI, border, frame, people, person, human figure, face, crowd, modern buildings, neon purple, oversaturated gold, HDR, blurry, low resolution`
- 矢量补件：断剑（半截钢刃/铁格/残布条）+ 散落碎刃 + 极少量青金微尘；无血、无尸体。

### retire · 归隐 / 寻常一世

- 底图尺寸：横屏 `768×432`，竖屏 `432×768`（同像素预算原生竖构图，避免 16:9 裁切丢构图）
- seed：横屏 `4455` / 竖屏 `4463`
- 提示词（横屏，67 tok）：`Dark-tide storybook ink-wash, Chinese xianxia: tiny humble thatched farmhouse in quiet village at mountain foot, dusk, one warm lit window, thin cooking smoke, vegetable garden, low fence, dirt path, distant blue hills, plain, quiet, ordinary, painterly, no text, no people`
- 提示词（竖屏，65 tok）：`Dark-tide storybook ink-wash, Chinese xianxia: mountain-foot village at dusk, small thatched houses, warm lit windows, thin cooking smoke, winding path, small fields, low fence, tall dark misty mountains, quiet ordinary life, humble, painterly, no text, no people`
- 负向提示词：`text, letters, words, chinese characters, calligraphy, fake glyphs, seal, stamp, watermark, logo, signature, UI, border, frame, people, person, face, crowd, temple, palace, pagoda, mansion, tower, castle, cliff, dramatic sunset, orange sky, neon purple, oversaturated gold, HDR, blurry, low resolution`
- 矢量补件：炊烟两缕、屋顶烟囱、远山脊小山门、沿村路走回的归人（扛锄）；暖窗沿用底图。


## 5. pass-2 并排审视

**问：四张并排看，这是一部作品的四个结局吗？**
**答：是。** 支撑点：

1. **同一视觉底座**：四张都套同一色板映射（青墨 / 青玉 / 暗金 / 灯火）+ 同一暗角、边缘淡出与纸纹颗粒；暗部都压在 `#05070c`–`#1e3a38` 一带。
2. **同一矢量剪切语言**：人物都是无描边深墨剪影 + 单侧冷/暖轮廓光；关键道具（灯 / 剑 / 经卷 / 山门 / 炊烟）用同一套手绘 SVG 造型和低饱和配色，不抢底图。
3. **同一叙事尺度**：主体都小、都偏左或偏中，留大块空（天 / 窗 / 雾 / 山）；没有宣传图式的大特写、爆炸光效、标题字、伪字或印章。四张各自只留一个主光锚：飞升=破晓淡金；坐化=一盏暖灯；陨落=冷雾天光；归隐=窗灯与炊烟。
4. **四个结局的情绪差**：飞升=向上、空、离尘；坐化=静、旧物、灯将尽未尽的暖；陨落=冷、断、收住（无血）；归隐=世俗暖、烟、人回家。并排看是同一部作品的四种落点，而不是四张互不相干的插画。

**pass-1 发现并改掉的问题**：

- 归隐首版底图是云海高台楼阁/宗门感，太像宣传图；重写提示词强调 *humble thatched village*，并加负词 `temple/palace/pagoda/mansion/cliff/dramatic sunset`；landscape 选 4455、portrait 选 4463。第一版 4455 底图右下角带印章，裁边 6% 后已完全切掉（graded 检查无残角）。
- 山门小牌坊初版在 80px 下像「悬浮小桌」；重画成带厚屋顶 / 翘檐 / 空匾 / 柱础 / 台阶的剪影，并下沉到山脊线；归隐版另加小石脊托底。
- 坐化剪影初版像披风团；重画头 / 颈 / 肩 / 盘腿 / 手，补左侧窗冷轮廓光 + 右侧灯暖轮廓光。
- 炊烟初版像白色光柱（模糊柱体）；改成径向柔团 + 极淡细线卷须。
- 道具过亮过硬（纸卷、钢刃、金饰）→ 压暗纸卷与钢刃、褪色金饰、剑穗调暗，矢量层 0.35px 柔化并统一罩颗粒。
- 剑在坐化/归隐竖屏里过大抢戏 → 缩小并降到 0.82–0.84 不透明度。

**仍留给 lead 看的两点**：

- 坐化剪影仍偏写意（大色块 + 轮廓光，不画五官）；在成图尺寸下能读作窗前盘坐的人，若要求更写实可后续加衣褶细节。
- 远景山门在 1920 宽下约 74–94px 宽，远雾里辨识度是「小牌坊」而非「大建筑」——这是为了克制，不抢人物；若接入后觉得不够明显可单独放大。

## 6. 自检真实输出（逐字粘贴）

### 6.1 语法与脚本检查

```
$ python3 -m py_compile scripts/art/build-h04x.py && echo "py_compile build-h04x.py OK"
py_compile build-h04x.py OK
$ node --check scripts/art/verify-h04x.mjs && echo "node --check verify-h04x.mjs OK"
node --check verify-h04x.mjs OK
```

### 6.2 尺寸 / 魔数 / sha256 自检（verify-h04x.mjs，110 项全过）

```
=== verify-h04x ===
PASS  manifest palette_tokens (design-tokens-v2)
PASS  manifest assets count 8 (got 8)
PASS  ascend-landscape manifest entry
PASS  ascend-landscape naming convention public/assets/endings/ending-ascend-v1.jpg
PASS  ascend-landscape JPEG magic FFD8FF
PASS  ascend-landscape size 1920x1080 (got 1920x1080)
PASS  ascend-landscape sha256 matches manifest (6b3f9192102b…)
PASS  ascend-landscape bytes matches manifest (303742)
PASS  ascend-landscape seed/prompt/tokens recorded (seed 4421)
PASS  ascend-landscape raw PNG magic+size 768x432
PASS  ascend-landscape raw sha256 matches manifest
PASS  ascend-landscape vector SVG exists
PASS  ascend-landscape vector SVG sha256 matches manifest
PASS  ascend-landscape vector layer PNG magic+size
PASS  ascend-landscape vector layer sha256 matches manifest
PASS  ascend-portrait manifest entry
PASS  ascend-portrait naming convention public/assets/endings/ending-ascend-v1-portrait.jpg
PASS  ascend-portrait JPEG magic FFD8FF
PASS  ascend-portrait size 1080x1920 (got 1080x1920)
PASS  ascend-portrait sha256 matches manifest (5e3fcd9202ac…)
PASS  ascend-portrait bytes matches manifest (309950)
PASS  ascend-portrait seed/prompt/tokens recorded (seed 4423)
PASS  ascend-portrait raw PNG magic+size 432x768
PASS  ascend-portrait raw sha256 matches manifest
PASS  ascend-portrait vector SVG exists
PASS  ascend-portrait vector SVG sha256 matches manifest
PASS  ascend-portrait vector layer PNG magic+size
PASS  ascend-portrait vector layer sha256 matches manifest
PASS  passing-landscape manifest entry
PASS  passing-landscape naming convention public/assets/endings/ending-passing-v1.jpg
PASS  passing-landscape JPEG magic FFD8FF
PASS  passing-landscape size 1920x1080 (got 1920x1080)
PASS  passing-landscape sha256 matches manifest (3ae0c78b0cb2…)
PASS  passing-landscape bytes matches manifest (311826)
PASS  passing-landscape seed/prompt/tokens recorded (seed 4431)
PASS  passing-landscape raw PNG magic+size 768x432
PASS  passing-landscape raw sha256 matches manifest
PASS  passing-landscape vector SVG exists
PASS  passing-landscape vector SVG sha256 matches manifest
PASS  passing-landscape vector layer PNG magic+size
PASS  passing-landscape vector layer sha256 matches manifest
PASS  passing-portrait manifest entry
PASS  passing-portrait naming convention public/assets/endings/ending-passing-v1-portrait.jpg
PASS  passing-portrait JPEG magic FFD8FF
PASS  passing-portrait size 1080x1920 (got 1080x1920)
PASS  passing-portrait sha256 matches manifest (d6ffcfa1ef5c…)
PASS  passing-portrait bytes matches manifest (305985)
PASS  passing-portrait seed/prompt/tokens recorded (seed 4433)
PASS  passing-portrait raw PNG magic+size 432x768
PASS  passing-portrait raw sha256 matches manifest
PASS  passing-portrait vector SVG exists
PASS  passing-portrait vector SVG sha256 matches manifest
PASS  passing-portrait vector layer PNG magic+size
PASS  passing-portrait vector layer sha256 matches manifest
PASS  fall-landscape manifest entry
PASS  fall-landscape naming convention public/assets/endings/ending-fall-v1.jpg
PASS  fall-landscape JPEG magic FFD8FF
PASS  fall-landscape size 1920x1080 (got 1920x1080)
PASS  fall-landscape sha256 matches manifest (5e6db18748fa…)
PASS  fall-landscape bytes matches manifest (328422)
PASS  fall-landscape seed/prompt/tokens recorded (seed 4441)
PASS  fall-landscape raw PNG magic+size 768x432
PASS  fall-landscape raw sha256 matches manifest
PASS  fall-landscape vector SVG exists
PASS  fall-landscape vector SVG sha256 matches manifest
PASS  fall-landscape vector layer PNG magic+size
PASS  fall-landscape vector layer sha256 matches manifest
PASS  fall-portrait manifest entry
PASS  fall-portrait naming convention public/assets/endings/ending-fall-v1-portrait.jpg
PASS  fall-portrait JPEG magic FFD8FF
PASS  fall-portrait size 1080x1920 (got 1080x1920)
PASS  fall-portrait sha256 matches manifest (9349fd0d60f6…)
PASS  fall-portrait bytes matches manifest (328195)
PASS  fall-portrait seed/prompt/tokens recorded (seed 4443)
PASS  fall-portrait raw PNG magic+size 432x768
PASS  fall-portrait raw sha256 matches manifest
PASS  fall-portrait vector SVG exists
PASS  fall-portrait vector SVG sha256 matches manifest
PASS  fall-portrait vector layer PNG magic+size
PASS  fall-portrait vector layer sha256 matches manifest
PASS  retire-landscape manifest entry
PASS  retire-landscape naming convention public/assets/endings/ending-retire-v1.jpg
PASS  retire-landscape JPEG magic FFD8FF
PASS  retire-landscape size 1920x1080 (got 1920x1080)
PASS  retire-landscape sha256 matches manifest (2ceca1fffe7b…)
PASS  retire-landscape bytes matches manifest (328076)
PASS  retire-landscape seed/prompt/tokens recorded (seed 4455)
PASS  retire-landscape raw PNG magic+size 768x432
PASS  retire-landscape raw sha256 matches manifest
PASS  retire-landscape vector SVG exists
PASS  retire-landscape vector SVG sha256 matches manifest
PASS  retire-landscape vector layer PNG magic+size
PASS  retire-landscape vector layer sha256 matches manifest
PASS  retire-portrait manifest entry
PASS  retire-portrait naming convention public/assets/endings/ending-retire-v1-portrait.jpg
PASS  retire-portrait JPEG magic FFD8FF
PASS  retire-portrait size 1080x1920 (got 1080x1920)
PASS  retire-portrait sha256 matches manifest (9b8108aaa03d…)
PASS  retire-portrait bytes matches manifest (331033)
PASS  retire-portrait seed/prompt/tokens recorded (seed 4463)
PASS  retire-portrait raw PNG magic+size 432x768
PASS  retire-portrait raw sha256 matches manifest
PASS  retire-portrait vector SVG exists
PASS  retire-portrait vector SVG sha256 matches manifest
PASS  retire-portrait vector layer PNG magic+size
PASS  retire-portrait vector layer sha256 matches manifest
PASS  contact sheet exists docs/art/gen/h04x/contact-sheet-2x2.jpg
PASS  contact sheet JPEG magic FFD8FF
PASS  contact sheet 2x2 size 1984x1212 (got 1984x1212)
PASS  contact sheet sha256 matches manifest
summary: pass=110 fail=0
```

### 6.3 魔数 / 尺寸（Pillow 复核）

```
public/assets/endings/ending-ascend-v1-portrait.jpg  magic=FFD8FF  fmt=JPEG  mode=RGB  size=1080x1920  bytes=309950
public/assets/endings/ending-ascend-v1.jpg  magic=FFD8FF  fmt=JPEG  mode=RGB  size=1920x1080  bytes=303742
public/assets/endings/ending-fall-v1-portrait.jpg  magic=FFD8FF  fmt=JPEG  mode=RGB  size=1080x1920  bytes=328195
public/assets/endings/ending-fall-v1.jpg  magic=FFD8FF  fmt=JPEG  mode=RGB  size=1920x1080  bytes=328422
public/assets/endings/ending-passing-v1-portrait.jpg  magic=FFD8FF  fmt=JPEG  mode=RGB  size=1080x1920  bytes=305985
public/assets/endings/ending-passing-v1.jpg  magic=FFD8FF  fmt=JPEG  mode=RGB  size=1920x1080  bytes=311826
public/assets/endings/ending-retire-v1-portrait.jpg  magic=FFD8FF  fmt=JPEG  mode=RGB  size=1080x1920  bytes=331033
public/assets/endings/ending-retire-v1.jpg  magic=FFD8FF  fmt=JPEG  mode=RGB  size=1920x1080  bytes=328076
docs/art/gen/h04x/contact-sheet-2x2.jpg  magic=FFD8FF  fmt=JPEG  mode=RGB  size=1984x1212  bytes=356563
```

### 6.4 sha256sum

```
6b3f9192102b3758a673c5f4ef46005451ac4e6e867f3e67ae2f98c567163adf  public/assets/endings/ending-ascend-v1.jpg
5e3fcd9202ac921a65c6d3589b67e9856f4d2fab700d53f0f8583ab14a94e2e6  public/assets/endings/ending-ascend-v1-portrait.jpg
5e6db18748fab2995ad6267f92d79841722fd7177c33cb52b82126ec11273cbf  public/assets/endings/ending-fall-v1.jpg
9349fd0d60f6b8004cffa8a617bf67c39c6a4cbf6f4c800bff1e9b8f83c96bf2  public/assets/endings/ending-fall-v1-portrait.jpg
3ae0c78b0cb2c47a520980827a67e433ac1a5930c7f8abadd661ffeaad7b3d8a  public/assets/endings/ending-passing-v1.jpg
d6ffcfa1ef5c5e7e6b2d16654647c6e3971af757715c9572d7944b7dc8714d57  public/assets/endings/ending-passing-v1-portrait.jpg
2ceca1fffe7bf12b47fcf6239d5ab15361e6617404f94e2d3ab2e5c664a770b0  public/assets/endings/ending-retire-v1.jpg
9b8108aaa03d9e3711aaa4e603f61c09f58169638fd79bbb4f0f7bd1f89cd735  public/assets/endings/ending-retire-v1-portrait.jpg
bf5af0760fe9722fec837f02e91a9258b33fa24ca66e4fa0058249183563dc1a  docs/art/gen/h04x/contact-sheet-2x2.jpg
```

### 6.5 边界检查

```
$ git diff --name-only 7ea5af1 -- src/
（空：未改 src/）
```

## 7. 待 lead 定 / 风险

1. **`design-tokens-v2.json` 仍缺失**：本轮色板沿用 H-03/H-04C 引用的 H-01 tokens（见 §2.3）；是否补独立 tokens 文件、以及 `#05070c/#080c12/#1e3a38/...` 的最终值由 lead 定。
2. **命名与映射**：`ending-<key>-v1.jpg` + `ending-<key>-v1-portrait.jpg` 的 key（`ascend/passing/fall/retire`）与游戏内 12 结局 key 的对应关系需接入卡确认；若竖屏想换后缀（如 `-1080x1920`），改名即可，manifest 与 verify 同步改约 2 行。
3. **模型许可 / 披露**：DreamShaper-8 为 OpenRAIL-M，商用需遵守使用限制；Steam AI 披露口径按 H-04R/H-04C 由 lead/法务确认。模型权重未进仓库，复跑底图需在 `/tmp/models` 准备权重（或从 hf-mirror 下载）。
4. **本地复跑小坑**：最后一次 `raw --only retire --force` 时本机 `/home/trae` 挂载读 `mpmath` 目录卡住（进程停在 `request_wait_answer`），已停掉并用同 prompt/seed/negative 的候选文件落盘到 `raw/`（sha 与候选完全一致）；不影响 `compose`/`sheet`/`verify`，脚本参数与候选批一致。
5. **push**：按约定尝试一次，token 仅经进程环境变量传给临时 `GIT_ASKPASS` 脚本，未写入任何文件/报告/`.git/config`/日志，用后即删；403 即停不重试。结果见共享盘 `PUSH_RESULT.txt`。
6. **`src/` 接入**：未做；4 个结局族与 12 个结局的对应、横竖屏切换/裁切策略、是否压暗或加渐隐蒙版留给接入卡。

## 8. 下一轮建议（可选）

- 接入卡先按结局族映射把 `ending-<key>-v1.jpg` 接进大限/终局页，用 `ending-<key>-v1-portrait.jpg` 作移动端竖屏；保留 `object-position` 不裁脸/不裁灯。
- 若后续要补第 5–8 个结局族，可沿用 `build-h04x.py` 的 `ITEMS` 配置 + `build_vector_body` 布局函数，单独加 key 即可，不改本次既有图。
