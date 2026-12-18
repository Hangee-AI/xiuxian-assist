# W7-B8F · B8 一致性审计 P0 逐条核实（9 条）

- 基线：`lingxu/integration @ b00c2f2`
- 审计来源：`origin/deliver/W7-B8:docs/review/w7/B8/consistency-audit.md` / `.json`（P0 共 9 条，均属「标题页还旧素材」，owner `W7-A3 / lead`）
- 核实结果：9/9 文件在基线仍存在；基线标题页直接引用其中 8 个（`index.html` 4 / `src/main.js` 4）；修复后标题页引用 **0** 个。
- 归属检查：B8 审计 9 条 P0 的 owner 均为 `W7-A3 / lead`，**无 A4/B5/B7 卡面的 P0**；并行分支 `origin/deliver/W7-A4` / `W7-B5` / `W7-B7` 均未接 B1 主视觉（仍为旧 keyart），本卡未改其卡面。

| # | P0 路径 | 基线标题页引用 | 修复后标题页引用 | 其他现存引用（非标题页，file:line） | 处置 / 归属 |
|---:|---|---|---|---|---|
| 1 | `public/assets/scenes/resp/keyart-v3-a-960.webp` | index.html:411 | — | `src/prologue.js:271`; `sw.js:48` | 标题页引用已替换为 B1 keyart（旧文件保留不删）；W7-A3 / lead（本卡 W7-B8F 换引用） |
| 2 | `public/assets/scenes/resp/keyart-v3-a-1600.webp` | index.html:411 | — | `src/prologue.js:271`; `sw.js:49` | 标题页引用已替换为 B1 keyart（旧文件保留不删）；W7-A3 / lead（本卡 W7-B8F 换引用） |
| 3 | `public/assets/scenes/resp/keyart-v3-a-1600.jpg` | index.html:419,420 | — | `src/prologue.js:272`; `sw.js:51` | 标题页引用已替换为 B1 keyart（旧文件保留不删）；W7-A3 / lead（本卡 W7-B8F 换引用） |
| 4 | `public/assets/scenes/keyart-v3-a.jpg` | index.html:419 | — | `src/break-cine.js:53`; `src/break-cine.js:109`; `src/scenes.js:536`; `sw.js:52` | 标题页引用已替换为 B1 keyart（旧文件保留不删）；W7-A3 / lead（本卡 W7-B8F 换引用） |
| 5 | `public/assets/scenes/resp/keyart-v3-c-960.webp` | src/main.js:922 | — | — | 标题页引用已替换为 B1 keyart（旧文件保留不删）；W7-A3 / lead（本卡 W7-B8F 换引用） |
| 6 | `public/assets/scenes/resp/keyart-v3-c-960.jpg` | src/main.js:923 | — | — | 标题页引用已替换为 B1 keyart（旧文件保留不删）；W7-A3 / lead（本卡 W7-B8F 换引用） |
| 7 | `public/assets/scenes/keyart-v3-c.jpg` | src/main.js:923 | — | `src/break-cine.js:72`; `src/break-cine.js:91`; `src/break-cine.js:110`; `src/scenes.js:535`; `src/scenes.js:3208` | 标题页引用已替换为 B1 keyart（旧文件保留不删）；W7-A3 / lead（本卡 W7-B8F 换引用） |
| 8 | `public/assets/scenes/resp/forest-v3-1440.jpg` | src/main.js:928,929 | — | — | 标题页引用已替换为 B1 keyart（旧文件保留不删）；W7-A3 / lead（本卡 W7-B8F 换引用） |
| 9 | `public/assets/scenes/forest-v3.jpg` | — | — | `src/scenes.js:191`; `src/scenes.js:534` | 标题页未直接引用该文件；保留原文件，旧场景引用属 P1（B5/B6）；W7-B5/B6（旧场景 P1）；文件保留 |

## 说明

- 8 个标题页直接引用（山门 `keyart-v3-a-*`、云游 `keyart-v3-c-*`、后山 `forest-v3-1440.jpg`）已全部换为 B1 `public/assets/art/w7/keyart-{title,yujian,backhill}-{16x9,9x16}.{webp,jpg}`；旧文件保留不删。
- 第 9 条 `forest-v3.jpg` 在基线标题页未直接引用（标题页后山帧用 `resp/forest-v3-1440.jpg`）；它仍被 `src/scenes.js` 旧场景引用（B8 审计 P1「旧场景 v3」，归 B5/B6），按「不改/不删」保留，本卡不重复修。
- `keyart-v3-a-*` 仍被 `src/prologue.js`（W7-A1 序章）、`src/break-cine.js`（W7-D5）、`sw.js` 预缓存等引用；`keyart-v3-c.jpg` 仍被 `src/break-cine.js` / `src/scenes.js` 引用；均非标题页，保留不动。
- 未发现「归属他卡、未重复修」的 P0 标题页条目；B5/B7 并行卡面不在 B8 P0 清单内。
