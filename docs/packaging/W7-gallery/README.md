# W7 对外图库 · B1 主视觉 Key Art 3 张

> 2026-12-18 · W7-B1 · 基线 `lingxu/integration@2d1fa4f` · 交付分支 `deliver/W7-B1`
> 方向：暗黑古风 / 墨色与朱砂 / 旧纸纤维 + 胶片颗粒 / 拒绝 AI 平滑渐变；无文字、无水印、无边框。
> 源文件（运行时素材）：`public/assets/art/w7/`；图库同文件副本：本目录；逐文件哈希与参数：`manifest.json`、`deliver/W7-B1/prompts.json`。

## 1. 交付清单（3 张 × 16:9 横 / 9:16 竖 × JPG/WebP）

| 主视觉 | 横版 16:9（1920×1080） | 竖版 9:16（1080×1920） | 横 JPG / WebP | 竖 JPG / WebP |
|---|---|---|---:|---:|
| 标题 · 山门云阶+剑修背影+云海 | `keyart-title-16x9.jpg` / `.webp` | `keyart-title-9x16.jpg` / `.webp` | 398,345 B / 148,592 B | 398,075 B / 149,960 B |
| 云游 · 御剑穿云+巨构 | `keyart-yujian-16x9.jpg` / `.webp` | `keyart-yujian-9x16.jpg` / `.webp` | 397,289 B / 147,982 B | 394,622 B / 147,204 B |
| 后山 · 三界门+心渊塔 | `keyart-backhill-16x9.jpg` / `.webp` | `keyart-backhill-9x16.jpg` / `.webp` | 398,633 B / 148,882 B | 387,374 B / 147,024 B |

- 规格：JPG ≤ 400,000 B、WebP ≤ 150,000 B；横版 1920×1080、竖版 1080×1920；竖版为独立重构图（非横版中心裁切）。
- 无文字 / 无水印：正式图本体无任何文字、印章、logo、边框；平台原始输出右下角自带「AI生成」标识，后处理已裁去底部 9%（原图不随包，详见报告「残留待拍板」）。
- 色值气质：墨黑 `#05070c/#080c12`、墨青绿 `#1e3a38/#4f7f78/#7fb3a8`、朱砂 `#b23b32`、暖灯 `#e0b36a`、旧纸/胶片颗粒。未使用高饱和霓虹。

## 2. 三张各有明确用途（放哪、多大、怎么用）

### ① 标题主视觉 `keyart-title-*` · 山门云阶 + 剑修背影 + 云海
- **放哪**：标题页 2.0（W7-A3）首屏三帧之一（山门主帧）；开场 30 秒（W7-A1）山门镜头底图；商店头图/社媒备选。
- **多大**：横屏 1920×1080，竖屏 1080×1920；JPG ≤400KB / WebP ≤150KB。
- **怎么用**：全屏背景 `cover`。横版左 0–46% 已压暗，叠「灵墟」标题/副标/主菜单；竖版顶部 0–26% 已压暗叠标题，底部 0–6% 压暗留给按钮。可由 A3 做三帧慢推/交叉淡入；不把文字烘焙进图。
- **构图**：剑修背影在云阶下段引导视线，山门/暖灯在中右，左侧为墨色远山与雾留白。

### ② 云游主视觉 `keyart-yujian-*` · 御剑穿云 + 巨构
- **放哪**：标题页三帧之一（云游）；云游（御剑）入口/加载页背景（W7-B5 加载页/机位参考）；商店图库/胶囊备选。
- **多大**：横屏 1920×1080，竖屏 1080×1920；JPG ≤400KB / WebP ≤150KB。
- **怎么用**：横版左侧 0–42% 已压暗，放「云游」入口文案/返回/说明；加载进度条可叠底部暗区。竖版顶部 0–16%、底部 0–12% 已压暗放标题与进度。WebP 优先、JPG 兜底。
- **构图**：御剑剑修在右中/下中，断环巨构、悬桥与云中塔群形成纵深，朱砂红绸作为唯一高饱和引导线。

### ③ 后山主视觉 `keyart-backhill-*` · 三界门 + 心渊塔
- **放哪**：标题页三帧之一（后山）；后山秘境入口/加载页/过场底图（W7-B6 参考）；商店图库/社媒备选。
- **多大**：横屏 1920×1080，竖屏 1080×1920；JPG ≤400KB / WebP ≤150KB。
- **怎么用**：横版左侧 0–42% 已压暗放「后山秘境」入口/返回/说明；竖版顶部 0–16%、底部 0–12% 压暗放标题/按钮。三界门与心渊塔的朱砂灯/符纸是识别点，勿再叠加高饱和霓虹。
- **构图**：三拱石坊 + 九层心渊塔；石阶小人与提灯做尺度参照。

## 3. 接入建议（素材已就绪，路由/存档不改）

```html
<picture>
  <source media="(max-width: 640px)" srcset="/assets/art/w7/keyart-title-9x16.webp" type="image/webp">
  <source srcset="/assets/art/w7/keyart-title-16x9.webp" type="image/webp">
  <img src="/assets/art/w7/keyart-title-16x9.jpg" alt="" decoding="async" fetchpriority="high">
</picture>
```

- 背景用法：`background-image: image-set(url("/assets/art/w7/keyart-title-16x9.webp") type("image/webp"), url("/assets/art/w7/keyart-title-16x9.jpg") type("image/jpeg")); background-size: cover; background-position: center;`
- 竖屏断点（≤640/390）切 `*-9x16`，避免横图 `cover` 裁掉主体。
- 标题页三帧依次 `title → yujian → backhill`，交叉淡入；左/顶安全区已预留，实机叠字对比由 W7-A3 验收。
- B1 只交素材，不接路由、不改 `src/`/`index.html`/存档 key；接入由 W7-A3/B5/B6/B8/F1/F2 负责。

## 4. 复跑与校验

```bash
# 后处理（需要平台原始 6 张图，含底部标识；原图不入库）
python3 deliver/W7-B1/process_w7_b1.py --src /tmp/w7b1/raw

# 规格/哈希/落位校验（无需原图）
python3 deliver/W7-B1/verify_w7_b1.py

# 授权台账一致性（新增 12 条已入 L-02 JSON，clearance=BLOCKED 待条款确认）
node scripts/verify-rights-ledger.mjs
```

## 5. 来源 / 授权状态

- 生成：平台 `GenerateImage` 文生图（2026-12-18，prompt 见 `deliver/W7-B1/prompts.json`）；本地后处理脚本为 `deliver/W7-B1/process_w7_b1.py`（固定噪声种子可复跑）。
- **待拍板**：平台生图模型/权重与商用条款未随工具返回；平台原始输出右下角带「AI生成」标识，按卡面「无水印」要求裁除。L-02 台账 12 条暂标 `BLOCKED`（未宣称已获商用授权），待 W7-G5/lead 补平台条款与 Steam 预生成 AI 披露回执；若平台条款要求保留标识，需 lead 决定替换或接受带标识原图。
