# 16 页探针对比（K-19U → K-19V）

口径：`tools/probe.mjs`，1440×900 Chrome headless；每个页面导航后等待 2.5s，记录 console error / exception / HTTP 4xx / 破图。

| 页面 | console error/exception（前→后） | HTTP 4xx（前→后） | 破图（前→后） | 标题（后） |
|---|---:|---:|---:|---|
| `index.html` | 0/0 → 0/0 | 1 → 1 | 0 → 0 | 灵墟 · 仙途 |
| `灵墟.html` | 0/0 → 0/0 | 2 → 2 | 0 → 0 | — |
| `scenes.html` | 0/0 → 0/0 | 13 → 13 | 0 → 0 | 灵墟 · 仙途 |
| `shijing.html` | 0/0 → 0/0 | 0 → 0 | 0 → 0 | 灵墟 · 后山秘境 |
| `yujian.html` | 0/0 → 0/0 | 1 → 0 | 1 → 0 | 灵墟 · 云游 |
| `dungeon.html` | 0/0 → 0/0 | 2 → 2 | 0 → 0 | 秘境 · 剑狱 |
| `panorama.html` | 0/0 → 0/0 | 3 → 3 | 0 → 0 | 灵墟 · 山门 |
| `petal2d.html` | 0/0 → 0/0 | 0 → 0 | 0 → 0 | 灵墟 · 风回原 |
| `abyss.html` | 0/0 → 0/0 | 10 → 10 | 0 → 0 | 灵墟 · 心渊 |
| `backhill.html` | 0/0 → 0/0 | 10 → 10 | 0 → 0 | 灵墟 · 后山秘境 |
| `secret-realm.html` | 0/0 → 0/0 | 1 → 1 | 0 → 0 | 灵墟 · 后山秘境 |
| `viewer.html` | 1/0 → 1/0 | 1 → 1 | 0 → 0 | Aholo Viewer · 灵墟 3DGS 测试 |
| `walk.html` | 1/0 → 1/0 | 1 → 1 | 0 → 0 | 灵墟 · 行走（Aholo Viewer 3DGS） |
| `model.html` | 0/0 → 0/0 | 1 → 1 | 0 → 0 | 模型检视 |
| `jindeng.html` | 0/0 → 0/0 | 1 → 1 | 0 → 0 | — |
| `petal3d.html` | 0/0 → 0/0 | 1 → 1 | 0 → 0 | — |

结论：16 页 console error / exception 与基线逐页持平（viewer/walk 各 1 条，缺 3DGS）；`yujian.html` 因关键图改用已入库的 `assets/scenes/resp/realm-v3-960.jpg`，HTTP 4xx 1→0、破图 1→0；其余页面无新增错误。
