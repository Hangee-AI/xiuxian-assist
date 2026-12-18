# W7-CLEAN · 404 清单前后对比（baseline 746dfc6 → W7-CLEAN）
> 采集工具：`docs/review/w7/CLEAN/tools/clean_404_probe.py`（真实 Chromium，1440×900 / 390×844：标题页 → 首启/身份 → 首卡 → 命格翻牌 → 测灵根 → 舆图/年度行动卡 → 推进到首笔因果账/账本 → 结局终章页；图鉴：百册 → CG 与实机掠影，全部剧情 CG/结局四族置已见后滚到底）。
> 静态盘查：`docs/review/w7/CLEAN/tools/clean_static_scan.mjs`（`life.EVENTS`/全部导出数组/`PEOPLE`/`NPC_POOL`/`GALLERY`/固定字面量 vs `dist` 实际文件）。
## 1. 动态实测（关键路径）
| 指标 | before | after |
|---|---:|---:|
| 唯一 404 URL | **97** | **0** |
| 404 响应事件（去重前） | **209** | **0** |
| CG 缺图 | 28 | 0 |
| 实机掠影 pano | 66 | 0 |
| 旧 NPC 立绘 | 2 | 0 |
| 标题页 poster | 1 | 0 |
| 其它 | 0 | 0 |
| JS pageError（walk+codex，两视口） | 0 | 0 |

## 2. before 完整 404 URL 清单（动态实测，按类别）
### CG 缺图（28）

- `assets/cg/ch1_coal.webp`
- `assets/cg/ch2_rub.webp`
- `assets/cg/ch3_boy.webp`
- `assets/cg/ch4_tea.webp`
- `assets/cg/death.webp`
- `assets/cg/end_back.webp`
- `assets/cg/end_nameless.webp`
- `assets/cg/end_out.webp`
- `assets/cg/end_push.webp`
- `assets/cg/end_return.webp`
- `assets/cg/end_stele.webp`
- `assets/cg/end_thunder.webp`
- `assets/cg/s01_gate.webp`
- `assets/cg/s02_broom.webp`
- `assets/cg/s03_refuse.webp`
- `assets/cg/s04_bigmeet.webp`
- `assets/cg/s05_oldman.webp`
- `assets/cg/s06_zhao.webp`
- `assets/cg/s07_stele.webp`
- `assets/cg/s08_chen.webp`
- `assets/cg/s09_seventh.webp`
- `assets/cg/s10_paper.webp`
- `assets/cg/s11_book.webp`
- `assets/cg/s12_cave.webp`
- `assets/cg/s13_truth.webp`
- `assets/cg/s14_night.webp`
- `assets/cg/trib_q.webp`
- `assets/cg/trib_stage.webp`

### 实机掠影 pano（66）

共 66 项，均为 `assets/pano/<GALLERY 名>`（示例：`assets/pano/abyss-bloom`、`assets/pano/abyss-boss-diag` … `assets/pano/realm8`）。全量见 `json/probe-baseline.json`。

### 旧 NPC 立绘（2）

- `assets/npc/d_01.png`
- `assets/npc/n72.webp`

### 标题页 poster（1）

- `assets/video/intro-a-poster.jpg`

> 说明：动态首小时是随机事件流，单次运行只会撞到随机人物立绘的子集（本次 `d_01.png`/`n72.webp`）；静态盘查列出全部同源引用（见 §3）。W7-E5 的 `w7-e5-*` 12 个建议名也在静态盘查中列全。

## 3. 静态引用盘查（全部卡面/人物/NPC/图鉴/固定引用）
| 分类 | before 未落盘引用（唯一） | after 未落盘引用（唯一） | after 走兜底（不再发请求） |
|---|---:|---:|---:|
| card_art | 36 | 0 | 35 |
| card_cg | 35 | 0 | 35 |
| codex_cg | 28 | 0 | 28 |
| npc_pool_art | 73 | 0 | 72 |
| gallery_pano | 66 | 0 | 66 |
| fixed_refs（字面量，含非关键路径/兜底常量） | 22 | 21 | — |
| **合计** | **260** | **21** | **236** |

- before 未落盘明细（全量）见 `json/static-baseline.json`；after 见 `json/static-after.json`。
- `fixed_refs` 21 项为：`assets/hero/hero_face.png` 等英雄兜底常量、`assets/pano/*.jpg`/`assets/scenes/*.jpg` oldImg 兜底、`assets/video/intro-a.mp4`/`intro-b.mp4`（`playOpening()` 当前未在关键路径调用）；关键路径实测请求数 0。

## 4. 修法（不删 CG、不动卡池/排期）
1. **CG 缺图判定**：`src/scenes.js` 新增 `CG_SHIPPED`（实际落盘的 W7-B2 `w7-e1..w7-e30`）；`cgBanner()` 对未落盘 `s01_*`/`ch*`/`w7-e5-*` 等直接渲染墨迹纹样兜底、不再发 `<img>` 请求；`CG_LIST` 与 `cgSeen` 条目全部保留，图鉴里未落盘的已见 CG 显示「墨迹未成」占位（`.cg-cell-pending`），可点击的 `.cg-cell` 仅绑定已落盘文件。
2. **实机掠影**：`openCodex` 的 `GALLERY` 66 张当前无 `assets/pano/*` 落盘，改为墨迹占位格（`.gal-pending`），不发 66 个 404 请求；保留标题/数量与 `GALLERY_SHIPPED` 登记位。
3. **旧 NPC 立绘**：`portraitUrl()` 只返回已落盘的 `w7/` 与 `h04r/` 映射，未命中返回空串；各调用点（事件卡、NPC 槽、人物栏、人物面板、命簿、同行列表）无图时不输出 `<img src>`，走既有首字/「立绘暂缺」占位；`preloadArt()` 跳过空 URL；`portraitFbAttr()` 不再指向缺失的 `assets/npc/<art>`。同时把同人物旧引用对齐到实际文件：`sword_keeper.png→h04r-nvzi.webp`、`dao_lv_wenrou.png→qingwu.webp`、`dao_lv_swordgirl.png→baitang.webp`、`b_08.png`+小满/`b_09.png`+赵阈按 hint 命中 `xiaoman`/`zhaoyu`。
4. **标题页 poster**：`index.html` / `panorama.html` 的 `poster="./assets/video/intro-a-poster.jpg"` 对齐到已落盘的 `./assets/art/w7/keyart-title-16x9.webp`。

## 5. 未修复/说明
- `src/scenes.js` 为热文件（已加 W7-CLEAN 顶部标注段）；未改 `scenes.html`。
- 未删除任何 CG 卡面/图鉴条目/字段；仅对不存在的文件改走兜底。
- 非关键路径旧字面量（realm_map/pano.js 的 hero/pano 旧路径、`playOpening` 的 mp4）未在本票关键路径触发，保留原样并在上表 `fixed_refs` 中披露。
