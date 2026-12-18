# 生图侧 Brief · Steam Capsule 无字底图与文字层（W6-12）

> 2026-12-18 · 配套规格：`CAPSULE-ASSETS-SPEC.md`、`P-27-store-page-design.md` §4。
> 给生图/设计侧：**只生成无字底图或按构图出图；字标「灵墟」与朱砂「墟」印必须用 PSD/SVG 独立层叠加，不烘焙进底图**。
> W6-12 不代出图；成品由用户侧交付到 `docs/packaging/store-assets/capsule/` 后按规格验收。

---

## 0. 一句话方向

**“夜山雾里的山门，一盏灯，一本账。”** 克制的水墨/暗调仙侠，青绿夜山为底、暗金细光、朱砂一点印；画面留白给「灵墟」字标。不要网游式炫技光效、不要满屏法阵、不要人物大头拼贴。

### 通用硬约束
- 不出现可读文字、伪汉字、乱码、签名、水印、Logo、UI 框、按钮、价格、日期、平台标识。
- 不模仿在世艺术家具体作品；不使用第三方 IP 角色、真实人物肖像、品牌建筑。
- 暖灯只做一点点（面积 ≤2%）；黑位不要死黑，暗部保留青绿雾气层次。
- 色板只用：深墨 `#05070c/#080c12`、青绿 `#4f7f78/#7fb3a8/#1e3a38`、暗金 `#e8c98a/#f7e3b6`、朱砂 `#b23b32`、暖灯 `#e0b36a`、主字 `#f2e6c9`；单图强调色 ≤3 族。
- 交付 RGB 8-bit sRGB；按 `CAPSULE-ASSETS-SPEC.md` §0 尺寸交付；保留分层 PSD 与字标/印 SVG。
- 若使用生成式 AI：记录工具、账号/批次、日期、提示词/seed、原图与授权条款；按 P-02 §4-Q7 / P-04 §2 口径披露，不得把生成图称为实机截图。

### 通用负面提示（Negative）
```text
text, letters, chinese characters, calligraphy, fake glyphs, logo, watermark, signature,
UI, button, HUD, frame, border, price tag, date, platform icon, rating badge,
neon purple, oversaturated gold, lens flare, heavy bloom, particle soup, magic circle overload,
anime face closeup, photorealistic celebrity, real person portrait, third-party IP, brand building,
pure black background, pure white background, low contrast, muddy dark, artifacts, distorted architecture
```

---

## 1. C-01 Main Capsule · 1232×706（无字底图）

**构图（出图时就把左侧留空）**
- 16:9 横幅；右侧 55–60% 放山门牌坊与石阶，形成由右下向左上延伸的导入线；左侧 35–40% 留较干净的青绿夜雾/山影，供字标叠放（实际字标由设计层加）。
- 远山/云海铺底，中景牌坊剪影，前景石阶带薄雾；一盏暖灯点在山门深处或檐角。
- 四边 ≥64 px 安全边；中心 860×380 区域不要放高对比碎细节（会被裁切/被字标压）。

**建议提示词（英文，供生图侧改写）**
```text
cinematic 16:9 key art for a quiet Chinese xianxia narrative game, night mountain gate and long stone stairs seen from below, layered teal-green mist, ink-wash and painterly brush texture, deep ink-black shadows with subtle teal atmosphere, one tiny warm lantern deep inside the gate, restrained dark-gold rim light, vast negative space on the left third for a title logo, no people, no text, no UI, no symbols, moody, elegant, muted palette, high readability for a game capsule, 1232x706 composition
```

**后期/叠加**
- 用 PSD 分层：`BG_Mountain/Fog`、`ART_Gate/Stairs`、`FX_WarmLantern`、`TXT_Wordmark_灵墟`（独立）、`ART_Seal_墟`（独立）、隐藏 `GUIDE_SafeArea`。
- 字标组宽 360–460 px，左距 96–140 px，垂直居中略偏上；印 76×76。

---

## 2. C-02 Small Capsule · 462×174（无字底图）

**构图**
- 2.66:1 超扁横幅；极简，只留「山脊 + 牌坊檐角 + 一盏灯」识别形；左侧留大片干净暗青底给字标。
- 细节越少越好；缩小到 120×45 仍能看出山门与灯，而不是一团噪点。
- 安全边 ≥24 px；不要把主体贴在右边缘。

**建议提示词**
```text
minimalist ultra-wide horizontal banner, 462x174 composition, dark teal night mountain ridge and the silhouette of a Chinese gate eave on the right, a single tiny warm lantern, ink wash texture, generous clean dark teal negative space on the left two-thirds for a wordmark, no text, no people, no icons, no UI, high contrast silhouette, minimal detail, readable at tiny thumbnail size
```

**后期/叠加**
- 字标组占宽 70–78%，印 38×38；必须做 120×45 缩略自检。

---

## 3. C-03 Header Capsule · 920×430（无字底图）

**构图**
- 920×430（约 2.14:1）；左 45% 留干净暗青/雾山给字标（280–360 px 宽 + 54×54 印），右侧放牌坊/石阶/夜雾；四边 ≥44 px。
- 不要把牌坊高光压在左侧字标区；暖灯可在中右檐角。

**建议提示词**
```text
2.14:1 horizontal game header illustration, night mountain gate and stone steps on the right side, layered ink-wash mist and distant peaks, deep teal-green palette, one small warm lantern, dark-gold subtle rim light, clean uncluttered dark negative space on the left for a logo, no text, no people, no UI, restrained cinematic xianxia mood, 920x430 composition
```

---

## 4. C-04 Library Capsule · 600×900（无字底图）

**构图**
- 2:3 竖幅；上部 1/3 留干净夜空/雾给字标（距顶/左右 ≥48 px），中下部纵向山门、石阶与云海；暖灯点在中段。
- 底部不放重要元素（库页可能裁切）；不要做成人物海报。

**建议提示词**
```text
vertical 2:3 game capsule, 600x900 composition, tall Chinese mountain gate and winding stone stairs rising through teal night mist, layered ink-wash peaks, quiet negative sky area at the top third for a logo, a single warm lantern mid-frame, deep ink shadows, muted teal and dark gold, no text, no people, no UI, atmospheric restrained xianxia
```

---

## 5. C-05 Library Hero · 3840×1240（纯底图，零文字）

**构图**
- 宽幅 3.1:1 全景；**中心 860×380 安全区**放山门/石阶/暖灯主体（商店会在中间叠标题文案）；左右两侧用云海、远山、夜雾向边缘延展，可留出大块空灵雾面。
- 任何位置都**不得出现文字、印章、Logo、UI**。主体不要贴边，左右 1/4 不要有强对比物吸走注意力。

**建议提示词**
```text
ultra-wide panoramic 3840x1240 background art, vast teal night mountains and sea of clouds, a distant Chinese mountain gate with stone steps and one tiny warm lantern centered inside the middle safe area, soft ink-wash mist extending to both edges, calm negative space, no text, no logo, no seal, no people, no UI, no border, deep ink and muted teal palette with sparse dark-gold highlights, cinematic and low-clutter
```

**后期**
- 检查 1920×620 裁切后中心牌坊/石阶/灯仍完整；PSD 至少 4 层（远山、云海、中景山门/石阶、暖灯/雾），不含文字层。

---

## 6. C-06 Library Logo · 1280×720（矢量优先，非生图）

**规格**
- 透明底；横向字标「灵墟」（字标宽约 300 px，宋体 400，字距 0.16em）+ 朱砂「墟」印约 148×148；四周透明边距 ≥96 px。
- 不做背景块、不做宣传句/英文副标；深色与浅色底都要能读（必要时加极轻暗金细描边或内阴影，但保持透明外缘）。
- 交付：`logo_library_1280x720.svg`（矢量转曲 + 可编辑文字版本）、同尺寸透明 PNG、分层 PSD、MANIFEST（字体与许可）。

**设计 brief**
- 字标气质：清瘦、克制、宋体骨架；「灵」略收、「墟」略放，整体横排一行为主；印「墟」用朱砂方印/圆角方印，位置在字标右侧，大小约字高 0.9–1.0 倍。
- 禁止：书法狂草难辨、金属 3D 字、发光描边、复杂纹样、英文大标题、副标「修仙人生 roguelike」。

---

## 7. C-07 Community Icon · 184×184（矢量优先，非生图）

**规格**
- 1:1，深墨底（可带极轻青绿纸纹）+ 居中朱砂/暗金「墟」字印约 112×112；四边安全边 ≥12 px；32×32 下仍可辨。
- 不要放两行字、人物脸、场景、复杂外框。
- 交付：SVG 母版 + 184×184 PNG + 分层 PSD（BG / Seal / Texture 可拆）。

**设计 brief**
- 单字「墟」用宋体或印章体，结构清晰、笔画不糊；印边可做轻微缺损但不要碎成点；朱砂 `#b23b32` 为主，暗金 `#e8c98a` 可做细边或字内微光，深墨底 `#05070c`。

---

## 8. 文字层 / 分层交接清单（设计侧）

1. 生图侧交**无字底图**（PNG 原尺寸 + 可选无字 PSD）；不要交带假字的图。
2. 设计侧按 `CAPSULE-ASSETS-SPEC.md` §5 建立 PSD：
   - `BG_*` / `ART_*` / `FX_*` / `TXT_Wordmark_灵墟` / `ART_Seal_墟` / `GUIDE_SafeArea`（隐藏）。
   - 文字不转曲前保留可编辑文本层，另在 MANIFEST 记录字体与商用许可；SVG 转曲版单独交。
3. 导出：
   - 上传 PNG 严格按 §0 命名与尺寸；
   - 缩略自检图 231×87 / 184×69 / 120×45（小图）、460×215（头图）、616×353（主图）、300×450（库胶囊）、1920×620（Hero）、32×32（图标）放 `qa/`；
   - 每文件写 SHA-256 到 `MANIFEST.md`。
4. 若使用 AI 生成底图：
   - MANIFEST 记：工具、账号/批次、日期、prompt、seed/参考图、是否后处理、授权条款；
   - 按平台规则保留/处理生成标识，不冒充实机截图；
   - 对外披露沿用 P-02 §4-Q7 / P-04 §2 原句，不改口径。

### 交付前快速自检
- [ ] 120×45 能读出「灵墟」；32×32 能读出「墟」。
- [ ] 画面无乱码字、无伪汉字、无水印、无 UI/平台标识。
- [ ] 字标/印可独立开关；PSD 分层完整、SVG 可缩放。
- [ ] 色板在 token 内；Hero 零文字；暖灯不抢戏。
- [ ] AI 使用已登记、披露口径与 P-02/P-04 一致。
