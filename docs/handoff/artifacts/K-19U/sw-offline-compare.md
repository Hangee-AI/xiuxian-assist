# 断网探针对比（K-19S → K-19U）

口径：`sw-probe2.mjs`；在线首访 index.html 后 reload 预热，随后 SIGKILL 静态服务（`serverDead: true`），再 reload/navigate `scenes.html` / `shijing.html` / `yujian.html`。1440×900，Chrome 157 headless 软件渲染。

| 指标 | K-19S | K-19U |
|---|---|---|
| SW 缓存名 | `lingxu-shell-v2` | `lingxu-shell-v2` |
| 首访缓存条目 | 30 | 30 |
| 断网 reload `index.html` | 标题「灵墟 · 仙途」，0 console error，failed 3 | 标题「灵墟 · 仙途」，0 console error，failed 1（`intro-a-poster.jpg`） |
| 断网 `scenes.html` | 标题「灵墟 · 仙途」，0 console error，failed 19 | 标题「灵墟 · 仙途」，0 console error，failed 20 |
| 断网 `shijing.html` | 标题「灵墟 · 后山秘境」，0 console error，failed 0 | 标题「灵墟 · 后山秘境」，0 console error，failed 1（`assets/scenes/resp/realm-v3-960.jpg`） |
| 断网 `yujian.html` | 标题「灵墟 · 云游」，0 console error，failed 1（`assets/pano/realm.jpg`） | 标题「灵墟 · 云游」，0 console error，failed 1（`assets/pano/realm.jpg`） |

## 说明

- 三个入口 `scenes` / `shijing` / `yujian` 断网都能进入且标题正确、无 console error / exception；`shijing` 与 `yujian` 不再是回退标题页。
- `shijing` failed 0→1：新合入的 H-03W 响应式场景图 `assets/scenes/resp/realm-v3-960.jpg` 不在 SW 预缓存列表（SW 只预缓存页面与 JS/CSS），离线首次打开未在线缓存过该图时请求失败。
- `scenes` failed 19→20：新增 `assets/scenes/resp/gate-v3-1440.jpg`、`assets/npc/h04r/*-256.jpg` 等 7 项未预缓存；同时旧 6 项（`gate.jpg?v=14`、`c_03.png`、`b_06.png`、`c_01.png`、`elder_danfeng.png`、`zongzhu.png`）由 H-03W/H-04W 接入后不再请求。
- `index.html` failed 3→1：H-03W 标题页改用 `keyart-v3-a` 响应式图，`gate-v2.jpg` 与 `gate-lite.webp` 不再被请求；仅剩 `intro-a-poster.jpg` 缺图。
- 结论：入口可用性 PASS；页面内图片离线完整性仍受「缺素材 + 未预缓存」影响，不能把「入口能开」当作离线素材齐全。
