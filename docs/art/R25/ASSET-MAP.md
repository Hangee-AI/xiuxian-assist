# 灵墟 R25 · ASSET MAP（旧素材归属 / 场景背景 / v3 / 3D）

> 日期：2026-12-21 · 卡：R25-C-1 · 分支：`deliver/R25-C-1` · 基线：`main @ 46e34853`
> 配套：[STYLE-BIBLE.md](./STYLE-BIBLE.md) · [STYLE-BIBLE-1P.md](./STYLE-BIBLE-1P.md)
> 红线：**旧素材一张不删**；场景背景回旧水墨；`*-v3` 只做事件 CG/画廊/商店图，**禁止回到场景背景**；标题字方案 A 不换。

---

## 1. 结论速览

| 资产类 | 数量 | R25 判定 | 是否删除 | 备注 |
|---|---|---|---|---|
| 12 张旧水墨场景 | 12 | **8 保留 + 2 保留/轻调色 + 1 计划重制 + 1 让位给 R25 新水墨** | 否 | 场景背景唯一来源；逐张见 §2 |
| `*-v3` 场景图 | 12 组（jpg/png/webp + resp） | **只做事件 CG / 画廊 / 商店图** | 否 | 禁止回到场景背景；见 §3 |
| `keyart-v3-*` | 3+ | 事件 CG / 过场 / 画廊 | 否 | 不当场景背景 |
| W7 立绘 | 16 张透明 PNG | 保留；R25 立绘样张作后续重绘基准 | 否 | 不覆盖旧图 |
| 既有 CG / 结局图 / 图标 / 字体 | 全量 | 保留 | 否 | R25 只新增 `public/assets/r25/**` |
| 标题字方案 A | Ma Shan Zheng | **沿用，不替换** | 否 | 字体文件在 `deliver/R23-A1`，合并后生效 |
| 3D 后山 / 云游 | `src/shijing.js`、`src/yujian/*` | 保留低模；按 bible §5 桥接雾/光/饱和 | 否 | 本卡不改 3D 代码 |

**本卡实际改动**：只新增 `public/assets/r25/**`、`docs/art/R25/**`、`docs/handoff/REPORT_R25-C-1.md`；未删除、未覆盖任何既有资产；未改 `src/`、未改版本号。

---

## 2. 12 张旧水墨场景逐张判定

> 旧图来源：`docs/review/r23/accept/h1/old/01..12-*.jpg`（`deliver/R23-ACCEPT`）与仓库既有 `public/assets/scenes|pano/`。
> H1 归位口径：`deliver/R23-C3F` 的 `src/scenes.js`（12 处 `img` 已回旧图）。`main` 当前仍指向 `*-v3`，合并时需带上 H1；本卡不改 `src/scenes.js`。

| # | 场景 | 旧图文件（保留） | H1 归位后的线上路径 | R25 判定 | R25 动作 / 理由 |
|---|---|---|---|---|---|
| 01 | 宗门舆图 | `public/assets/scenes/sect-map.jpg` | `public/assets/scenes/sect-map-hi.jpg` | **保留** | 舆图是“旧纸地图”设定，本就该比夜景亮；保留；热点/边框用 `--r25-gold/--r25-line`，不强行压暗 |
| 02 | 山门 | `public/assets/scenes/gate-v2.jpg` | `public/assets/scenes/gate-v2.jpg` | **保留** | 青绿山门 + 石阶 + 山雾，与 R25 标题 key art 同构图母题；保留为场景背景基准 |
| 03 | 宗门广场 | `public/assets/scenes/plaza.jpg` | `public/assets/scenes/plaza.jpg` | **保留 + 轻调色** | 白昼偏亮；非破坏性压高光 5–8%、叠 `--r25-mist-400` 薄雾、加 `--r25-vignette`；不重绘原图 |
| 04 | 藏经阁 | `public/assets/pano/library.jpg` | `public/assets/pano/library.jpg` | **保留** | 暖夕照楼阁 + 单一暖源，符合“暖灯旧纸”；保留 |
| 05 | 迷雾森林 | `public/assets/pano/forest.jpg` | `public/assets/pano/forest.jpg` | **保留 + 轻调色** | 绿色略跳；非破坏性降饱和 10–15%、加青雾；不重绘原图 |
| 06 | 丹房 | `public/assets/pano/alchemy.jpg` | `public/assets/pano/alchemy.jpg` | **计划重制** | 紫烟/橙光偏离 R25 色板（多色光）；列入 R25 重制候选 #1：按 §2.4 重绘“炉火+单盏暖灯+青墨梁柱”，旧图保留归档；新图未就绪前仍用旧图 |
| 07 | 剑冢 | `public/assets/pano/sword.jpg` | `public/assets/pano/sword.jpg` | **保留** | 荒剑、冷雾、低饱和，人物/事件插画可复用其母题；保留 |
| 08 | 秘境 | `public/assets/pano/realm.jpg` | `public/assets/pano/realm.jpg` | **让位给新图** | 荧光青蓝洞窟与旧水墨/3D 色温冲突；列为让位候选：由 R25 新绘“青墨洞窟+一线暖灯/灵玉微光”替代（**不是 v3**）；旧图保留在归档/画廊；新图未就绪前仍用旧图，避免空图 |
| 09 | 渡劫台 | `public/assets/scenes/tribulation.jpg` | `public/assets/scenes/tribulation.jpg` | **保留** | 暗青雷云祭台，与标题 key art 夜空同色温；保留 |
| 10 | 符山 · 朱砂崖 | `public/assets/pano/fu.jpg` | `public/assets/pano/fu.jpg` | **保留** | 朱砂崖是全套旧图里最贴“朱砂点睛”的一张；保留 |
| 11 | 阵眼 · 旧阵窟 | `public/assets/pano/zhen.jpg` | `public/assets/pano/zhen.jpg` | **保留** | 冷青石窟，低饱和；保留 |
| 12 | 百宝阁 | `public/assets/pano/shop.jpg` | `public/assets/pano/shop.jpg` | **保留** | 暖木内景 + 暖灯，与丹房事件插画同色温；保留 |

**判定统计**：保留 8（01/02/04/07/09/10/11/12）· 保留+轻调色 2（03/05）· 计划重制 1（06）· 让位给新图 1（08）· **删除 0**。

> “让位给新图”指让位给 **R25 新绘水墨**，不是 `*-v3`；且旧图不删，转归档/画廊。所有重制/让位都在后续批次，本卡只定归属，不改线上引用。

---

## 3. `*-v3` 资产：只做事件 CG / 画廊 / 商店图，禁止回到场景背景

> 约束原文：“`*-v3` 那批只能当事件 CG/画廊/商店图，不许回到场景背景。”
> 现状：`main` 的 `src/scenes.js` 仍把 12 个场景指向 `*-v3.webp`；`deliver/R23-C3F` 的 H1 已做 12 处归位。**合并时必须保留 H1 归位，B 改 UI 时不得回退。**

| v3 资产（`public/assets/scenes/`） | 允许用途 | 禁止用途 | 备注 |
|---|---|---|---|
| `gate-v3.*` | 事件 CG / 画廊 / 商店图 | 场景背景 | 山门场景背景用旧 `gate-v2.jpg` |
| `sect-map-v3.*` | 商店图 / 画廊 / 过场 CG | 场景背景 / 舆图 | 舆图用旧 `sect-map-hi.jpg` |
| `plaza-v3.*` | 事件 CG / 画廊 | 场景背景 | 广场背景用旧 `plaza.jpg` |
| `library-v3.*` | 事件 CG / 画廊 | 场景背景 | 藏经阁背景用旧 `pano/library.jpg` |
| `forest-v3.*` | 事件 CG / 画廊 | 场景背景 | 森林背景用旧 `pano/forest.jpg` |
| `alchemy-v3.*` | 事件 CG / 商店图 | 场景背景 | 丹房背景用旧 `pano/alchemy.jpg` |
| `realm-v3.*` | 事件 CG / 过场 CG | 场景背景 | 秘境背景用旧 `pano/realm.jpg`（未来 R25 新水墨） |
| `tribulation-v3.*` | 事件 CG / 过场 CG | 场景背景 | `src/break-cine.js` 用作破境过场，属事件 CG，允许 |
| `fu-v3.*` | 事件 CG / 画廊 | 场景背景 | 符山背景用旧 `pano/fu.jpg` |
| `zhen-v3.*` | 事件 CG / 画廊 | 场景背景 | 阵眼背景用旧 `pano/zhen.jpg` |
| `shop-v3.*` | 商店图 / 画廊 | 场景背景 | 百宝阁背景用旧 `pano/shop.jpg` |
| `cave-v3.*` | 事件 CG / 过场 CG | 场景背景 | `src/break-cine.js` 用作过场，允许 |
| `keyart-v3-a/b/c.*` | 事件 CG / 过场 / 画廊 / 商店图 | 场景背景 / 标题主视觉 | `src/prologue.js` 的序章属事件过场，允许 |
| `public/assets/scenes/resp/*-v3-*` | 仅随对应事件 CG/过场使用 | 场景背景响应式 | 若 H1 合并后场景背景仍引用旧图，这些 v3 resp 不得被场景卡引用 |

**给 B / lead 的防回退检查**：合并后 `src/scenes.js` 中 `SCENES` 的 `img` 必须是旧图（`gate-v2.jpg`、`sect-map-hi.jpg`、`plaza.jpg`、`pano/library.jpg`、`pano/forest.jpg`、`pano/alchemy.jpg`、`pano/sword.jpg`、`pano/realm.jpg`、`scenes/tribulation.jpg`、`pano/fu.jpg`、`pano/zhen.jpg`、`pano/shop.jpg`）；`*-v3` 只允许出现在 `break-cine.js` / `prologue.js` / 事件 CG / 商店图 / 画廊。

---

## 4. 旧素材保留台账（零删除）

以下均为仓库既有资产，R25-C-1 **未删除、未覆盖**：

- **旧场景 12 + 备份**：`public/assets/scenes/` 的 `gate.jpg`、`gate-v2.jpg`、`gate-lite.webp`、`plaza.jpg`、`plaza-sky.jpg`、`sect-map.jpg`、`sect-map2.jpg`、`sect-map-hi.jpg`、`tribulation.jpg`；`public/assets/pano/` 的 `alchemy.jpg`、`backhill.jpg`、`cave.jpg`、`forest.jpg`、`forest2..7.jpg`、`fu.jpg`、`gate-sphere.jpg`、`library.jpg`、`library-in.jpg`、`plaza.jpg`、`realm.jpg`、`realm2.jpg`、`realm8.jpg`、`shop.jpg`、`sword.jpg`、`tribulation.jpg`、`zhen.jpg`。
- **W7 立绘 16 张**：`public/assets/npc/w7/` 全部保留（`aheng*`、`baitang`、`jiangyi`、`lib_clerk`、`peiqi`、`qingwu`、`shen`、`swordmaid`、`xiaoman`、`zhaoyu`、`zhouyan`、`zongzhu`）。
- **H04R 头像/图标**：`public/assets/npc/h04r/` 全部保留。
- **既有 CG**：`public/assets/cg/` 全部保留（含 `s01..s14`、`ch1..ch4`、`end_*`、`trib_*`、`w7-e10/e11` 等）。
- **结局图**：`public/assets/endings/` 8 张保留。
- **标题 W7 主视觉**：`public/assets/art/w7/keyart-title-16x9.*`、`keyart-title-9x16.webp`、`keyart-backhill-*`、`keyart-yujian-*` 全部保留；R25 新 key art 是候选，不覆盖。
- **字体**：`public/assets/fonts/NotoSerifSC-subset.woff2` 保留；方案 A `MaShanZheng-subset.woff2` 在 `deliver/R23-A1`，本卡不复制/不替换，合并后由标题页引用。

---

## 5. R25 新增资产（只新增，不改旧）

| 资产 | 路径 | 角色 | 状态 |
|---|---|---|---|
| 标题 key art 样张 | `public/assets/r25/keyart/r25-title-keyart-16x9.{webp,jpg}` | 标题主视觉候选 / 商店页母版 | 样张（AI，2026-12-21） |
| 人物立绘样张（白棠） | `public/assets/r25/portraits/r25-portrait-baitang-3x4.{webp,jpg}` | 立绘风格基准 | 样张（AI） |
| 事件插画样张（丹房药账） | `public/assets/r25/events/r25-event-alchemy-16x9.{webp,jpg}` | 事件 CG 风格基准 | 样张（AI） |
| Token CSS / JSON | `public/assets/r25/tokens.css`、`tokens.json`（镜像 `docs/art/R25/`） | B 可直接引用 | 可接入 |
| 资产清单 | `public/assets/r25/manifest.json` | 路径/尺寸/哈希/AI 披露 | 可查 |
| 生成记录 | `docs/art/R25/gen/prompts.md` + `gen/raw/*` | 提示词/候选/披露 | 可追溯 |

---

## 6. 字体与 3D 归属

- **标题字**：方案 A **Ma Shan Zheng**，用户已定，**不换字体、不改字标**；token `--r25-font-display`；字号沿用 H2 实测（112/98.35/58.5px）；优化建议只写在 bible §4.2（单行、软阴影、左侧深墨托底），不擅自替换。
- **正文/题记**：Noto Serif SC 主，LXGW WenKai 可选；不新增第四套中文字体。
- **3D 后山/云游**：不是 2D 的替代，而是同一世界的低模表达；保留 `flatShading` 切面，按 bible §5 的雾 `#9fb0a8/#aebfbb`、曝光 `1.0–1.1`、饱和 `0.85`、暖阳 `#ffd8a4`、冷半球 `#bfd8e2`、粗糙度 `0.86–0.96` 桥接；本卡不改 3D 代码，接线待后山/云游卡与 lead 定。
- **与 2D 场景的边界**：后山/云游 3D 是独立玩法空间；宗门 12 场景仍是 2D 旧水墨；两者切换时用同一套 UI token 与色温，不用 v3 当过渡背景。

---

## 7. 待 lead 定

1. `main` 合并时是否直接带入 `deliver/R23-C3F` 的 H1 12 处归位（本卡未改 `src/scenes.js`）。
2. 06 丹房重制、08 秘境让位给 R25 新水墨的排期；新图未就绪前保持旧图线上。
3. 03 广场 / 05 森林的轻调色是走 CSS/后期还是重导图。
4. 标题页是否换用 `r25-title-keyart-16x9`（当前仍用 W7 keyart）；换用时 9:16 竖版裁切需同步。
5. 3D 后山补雾与曝光统一由哪张卡落地。
