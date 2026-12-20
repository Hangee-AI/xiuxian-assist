# 被否场景图 / W7 CG 去向清单（R-21 H1）

> 2026-12-19 · 基线 `main = d5fd84d` · 卡：R-21 H1（场景图回旧 + 被否资产黑名单）
> 口径源：`docs/handoff/OPTIMIZATION_PLAN_2026-12-19_R21.md` §2.3；黑名单见 `docs/handoff/ASSET-VETO.md`。
> **命名核对**：任务/方案里写的 24 张 `*-v3.webp`，在本基线仓库里实际落盘为 **12 张 `*-v3.jpg`（随包展示）+ 12 张 `*-v3.png`（源图母版）**，共 24 个文件；`public/assets/scenes/` 下不存在 `*-v3.webp`（`resp/` 下只有 `keyart-v3-*` 的 6 个 webp）。本清单按实际文件逐个登记，文件全部保留、未删。

## 1. 12 张 `*-v3.jpg`（H-03 新景图，随包，不进场景背景）

现状：`src/scenes.js` 的 12 个主场景 `img` 已全部切回旧图；这 12 张 jpg 只在「图鉴 · 新景画稿 · H-03 候选」区块出现（`V3_GALLERY`，点击进灯箱），作为事件 CG / 画廊 / 加载页 / 商店图候选，**用户过目确认前不得进主场景背景**。

| 文件（`public/assets/scenes/`） | 新用途 | 是否已被引用 |
|---|---|---|
| `gate-v3.jpg` | 山门新稿 · 画廊/事件 CG/加载页/商店图候选 | 是（`src/scenes.js` 图鉴候选区块） |
| `sect-map-v3.jpg` | 舆图新稿 · 同上候选 | 是（同上） |
| `plaza-v3.jpg` | 宗门广场新稿 · 同上候选 | 是（同上） |
| `library-v3.jpg` | 藏经阁新稿 · 同上候选 | 是（同上） |
| `forest-v3.jpg` | 迷雾森林新稿 · 同上候选 | 是（同上） |
| `alchemy-v3.jpg` | 丹房新稿 · 同上候选 | 是（同上） |
| `realm-v3.jpg` | 秘境新稿 · 同上候选 | 是（同上） |
| `tribulation-v3.jpg` | 渡劫台新稿 · 同上候选 | 是（同上） |
| `fu-v3.jpg` | 符山新稿 · 同上候选 | 是（同上） |
| `zhen-v3.jpg` | 阵眼新稿 · 同上候选 | 是（同上） |
| `shop-v3.jpg` | 百宝阁新稿 · 同上候选 | 是（同上） |
| `cave-v3.jpg` | 洞府新稿 · 同上候选（原 H-03 另有 cave 稿，非 12 主场景） | 是（同上） |

## 2. 12 张 `*-v3.png`（源图母版）

| 文件（`public/assets/scenes/`） | 新用途 | 是否已被引用 |
|---|---|---|
| `gate-v3.png` | 源图母版归档（`publish.sh` 明确排除 `*-v3.png`，不进发布包） | 否 |
| `sect-map-v3.png` | 同上 | 否 |
| `plaza-v3.png` | 同上 | 否 |
| `library-v3.png` | 同上 | 否 |
| `forest-v3.png` | 同上 | 否 |
| `alchemy-v3.png` | 同上 | 否 |
| `realm-v3.png` | 同上 | 否 |
| `tribulation-v3.png` | 同上 | 否 |
| `fu-v3.png` | 同上 | 否 |
| `zhen-v3.png` | 同上 | 否 |
| `shop-v3.png` | 同上 | 否 |
| `cave-v3.png` | 同上 | 否 |

> 派生图：`public/assets/scenes/resp/<12 个键>-v3-{640,960,1280,1440}.jpg` 共 48 个 v3 场景响应式派生，同样保留不删；场景回旧图后 `scenes.js` 不再请求这些派生，状态均为「否（未引用，候选/归档）」。`resp/keyart-v3-{a,b,c}-{960,1600}.{jpg,webp}` 属 keyart，不在此次场景图回退范围。

## 3. 30 张 `w7-e*` CG（W7-B2 高光事件插画）

现状：`public/assets/cg/w7-e1..w7-e30.webp` 仍是事件 CG（`src/scenes.js` 的 `CG_SHIPPED` 与 `cgBanner`、`src/data_events_ext15.js` 的 `cg: 'w7-eN'`），**不进 12 个场景背景**；同名 `.jpg` 为源图（发布瘦身只留 webp）。

| 文件（`public/assets/cg/`） | 新用途 | 是否已被引用 |
|---|---|---|
| `w7-e1.webp` … `w7-e30.webp`（30 张，逐张：e1/e2/e3/e4/e5/e6/e7/e8/e9/e10/e11/e12/e13/e14/e15/e16/e17/e18/e19/e20/e21/e22/e23/e24/e25/e26/e27/e28/e29/e30） | 高光事件卡 CG / 图鉴跨世回看候选（不进场景背景） | 是（30/30 均在 `data_events_ext15.js` 事件卡 `cg` 与 `CG_SHIPPED` 中引用） |
| `w7-e1.jpg` … `w7-e30.jpg`（30 张同名源图） | 源图归档（运行时走 webp） | 否（仅作源图保留） |

> 说明：30 张 `w7-e*` 为 W7-B2 事件插画，不是 H-03 场景图；按 R-21 口径继续只做事件 CG/画廊候选，不进入场景背景。

## 4. 核对方式

```bash
# 24 个 *-v3 场景文件仍在包内（12 jpg + 12 png）
ls public/assets/scenes/*-v3.{jpg,png} | wc -l   # 24
# scenes.js 无被否场景图作为 img（12 场景 + 结局尾景 + 面板头图均为旧图）
grep -n -- "-v3\." src/scenes.js                  # 0 命中
# 图鉴候选区块引用 12 张 v3 jpg（V3_SUFFIX 拼接，不写死 -v3. 字面量）
grep -n "V3_GALLERY\|V3_SUFFIX" src/scenes.js
```
