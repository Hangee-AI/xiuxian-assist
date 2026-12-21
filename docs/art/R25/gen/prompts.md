# R25 样张生成记录 / AI 披露

- 日期：2026-12-21
- 生成方式：Trae `GenerateImage`（文生图，非人工绘制、非拼贴既有素材）
- 方向：夜墨青绿 · 暖灯旧纸 · 一点朱砂
- 共享风格约束：中国水墨设色 / 旧宣纸肌理 / 可见干笔与矿物水洗 / 低饱和 / 青墨暗部 `#0b1b1f` / 雾青 `#9fb0a8` / 旧纸 `#d9cba8` / 暖灯 `#e0b36a` / 朱砂小面积 `#b23b32` / 无文字、无印章、无水印、无 UI、无边框。

## 最终采用

| 用途 | 最终文件 | 原始候选 | 尺寸 |
|---|---|---|---|
| 标题 key art | `public/assets/r25/keyart/r25-title-keyart-16x9.webp` / `.jpg` | `docs/art/R25/gen/raw/title-keyart-r25-b.jpg` | 2560×1440 |
| 人物立绘（白棠） | `public/assets/r25/portraits/r25-portrait-baitang-3x4.webp` / `.jpg` | `docs/art/R25/gen/raw/portrait-baitang-r25-b.jpg` | 1680×2240 |
| 事件插画（丹房药账） | `public/assets/r25/events/r25-event-alchemy-16x9.webp` / `.jpg` | `docs/art/R25/gen/raw/event-alchemy-r25.jpg` | 2560×1440 |

## 原始提示词

### 标题 key art（最终版 b）

```text
Title key art for a Chinese xianxia narrative game, dark night ink-wash painting on aged xuan paper, shuimo shese, visible dry-brush strokes and mineral pigment wash, fine paper grain, low saturation, low-key high contrast. Composition 16:9: the entire left 40% is deep dark ink negative space (almost solid teal-black ink wash with faint distant mountain silhouettes and drifting fog) reserved for a gold calligraphy title and menu; the right 60% shows a stone mountain gate (paifang) with three tiers of upturned eaves on a cliff above a sea of clouds, a long bluestone stairway winding up from lower center-right, wind-bent pines, one warm amber lantern glowing under the gate, and a small lone cloaked figure seen from behind climbing the stairs with a thin cinnabar red ribbon trailing in the wind. Deep teal-black night #0b1b1f and #05070c dominant, pale celadon mist #9fb0a8, warm amber #e0b36a as the only warm light, one small cinnabar red accent #b23b32, aged paper cream only as thin moonlit highlights. Layered ink mountains, drifting mist, sparse ash particles. Painterly ink-wash illustration, not photorealistic, not 3D render. No text, no calligraphy, no seal, no watermark, no logo, no UI, no border.
```

### 人物立绘（白棠，最终版 b）

```text
Character portrait for a Chinese xianxia narrative game: three-quarter body portrait, 3:4 vertical. Bai Tang, a young Chinese sword cultivator woman around twenty, sharp clear eyes, calm determined expression, black hair in a high ponytail tied with a dark teal ribbon, wearing a weathered off-white cross-collar robe with ink-grey trim and a dark teal sash, a sword with a worn scabbard wrapped in copper wire resting across her shoulder, a faded cinnabar red tassel hanging from the hilt. She stands against a deep dark teal-black ink-wash night background with faint misty mountain silhouettes and aged paper grain, low-key cinematic lighting, one small warm amber rim light on her hair and shoulder, pale celadon mist behind her. Chinese ink line work with mineral watercolor wash, visible brush strokes and fine paper grain, low saturation, deep teal-black shadows #0b1b1f, cream paper highlights #d9cba8, pale celadon mist #9fb0a8, warm amber rim light #e0b36a, cinnabar red only on the tassel #b23b32. Painterly ink-wash illustration, not photorealistic, not 3D render, not anime cel shading. No text, no calligraphy, no seal, no watermark, no logo, no UI, no border.
```

### 事件插画（丹房 · 陈执事的药账）

```text
Event illustration for a Chinese xianxia narrative game, 16:9 landscape, narrative scene. Inside a dim timber alchemy pavilion at night: an old alchemist in a dark ink-blue robe with a burn scar on his left hand holds out a bowl of dark medicine to a young disciple in plain grey robes seated across a worn wooden table; an open ledger book with blank pages and a red thread tied around one page lies on the table; a three-legged bronze furnace glows with embers and a thin thread of white smoke; shelves of plain ceramic jars, drying herbs, a single warm amber oil lamp, mist and cold teal night mountains visible through the open pavilion. Chinese ink-wash illustration with visible dry-brush strokes, mineral pigment wash, aged paper texture, fine paper grain, low saturation. Palette: deep teal-black shadows #0b1b1f, pale celadon mist #9fb0a8, aged paper cream #d9cba8, warm amber lantern glow #e0b36a as the only warm light, one small cinnabar red accent on the thread #b23b32. Painterly ink-wash illustration, not photorealistic, not 3D render. No readable text, no calligraphy, no seal, no watermark, no logo, no UI, no border.
```

## 未采用候选（保留在 gen/raw/，不删）

- `title-keyart-r25.jpg`：第一版，整体偏亮、左侧留白为浅旧纸，金色标题对比不足；保留作备选。
- `portrait-baitang-r25.jpg`：第一版，浅旧纸底，与夜景样张并置时偏亮；保留作「纸本立绘」备选。
- 最终采用 b 版：标题与立绘都收进深青墨夜景，与事件插画、旧场景、3D 后山同一色温。

## 披露口径（与 P-01/P-02 对齐）

- 以上 3 张为 **AI 生成** 的风格样张，用于 R25 方向确认与后续资产生产基准，不是人工手绘，也不冒充真人画师作品。
- 生成过程中未使用第三方艺术家姓名、未引用受版权保护的具体作品/角色；仅使用通用中国水墨、宣纸、青绿设色、低模等风格词与自有项目色板。
- 后续若进入商店页/宣传物料，须按 P-02/P-04 的 AI 披露口径标注「AI 辅助生成」；本卡不发布、不对外宣称手绘。
- 原始候选与最终稿均在仓库内，可追溯。
