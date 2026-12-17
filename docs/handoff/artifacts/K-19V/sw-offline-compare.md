# 断网探针对比（K-19U → K-19V）

口径：在线首访 `index.html` 等 SW 安装并 reload 预热，然后 SIGKILL 静态服务（`serverDead: true`），再断网 reload index / 导航 `shijing.html` / `yujian.html`。

| 页面 | 指标 | K-19U | K-19V |
|---|---|---|---|
| 断网 reload `index.html` | 标题 / console error / exception | 灵墟 · 仙途 / 0 / 0 | 灵墟 · 仙途 / 0 / 0 |
| 断网 reload `index.html` | 失败请求 / 图片失败 | 1 / 1 | 1 / 1 |
| 断网 `shijing.html` | 标题 / console error / exception | 灵墟 · 后山秘境 / 0 / 0 | 灵墟 · 后山秘境 / 0 / 0 |
| 断网 `shijing.html` | 失败请求 / 图片失败 | 1 / 1 | 0 / 0 |
| 断网 `yujian.html` | 标题 / console error / exception | 灵墟 · 云游 / 0 / 0 | 灵墟 · 云游 / 0 / 0 |
| 断网 `yujian.html` | 失败请求 / 图片失败 | 1 / 1 | 0 / 0 |

## 首屏关键图实测（K-19V 断网状态）

- `index.html`：`#title-bg img` 已挂载且 `complete=true`、`naturalWidth=1440`、`ready` 类生效、`opacity=1`，实际取图 `assets/scenes/resp/keyart-v3-a-1600.webp`；唯一失败请求仍是缺素材 `assets/video/intro-a-poster.jpg`（与基线持平，非本次关键图）。
- `shijing.html`：开场 `#opening` 背景图为 `assets/scenes/resp/realm-v3-960.jpg`（实测 `bgHasRealm=true`），断网图片失败 1→0。
- `yujian.html`：入场 CG `#cg-img` 实测 `complete=true`、`naturalWidth=960`，取图 `assets/scenes/resp/realm-v3-960.jpg`，同时 three.js canvas 1440×900 正常创建；断网图片失败 1→0。
- SW 缓存：`lingxu-shell-v3` 共 36 条（新增 6 张关键图，合计 721,469 B ≈ 704.6 KiB，非全量图片）。
- `scenes.html` 断网仍 20 张非首屏图失败（与基线持平，非本次「首页/后山/云游」范围，未全量缓存）。
