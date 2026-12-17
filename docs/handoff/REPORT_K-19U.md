# REPORT_K-19U · 集成分支最终构建复验（LX-INT4 `4be3f11` + K-19S 修复）

> 2026-12-17 · 分支 `deliver/K-19U` · 基线 `lingxu/integration` @ `4be3f11`（LX-INT4：W4-TXT2 + A-19F + K-20R + H-04W）
> 合入：`bc73919`（K-19S 修复）cherry-pick → `bc88e20`，**0 冲突**
> 环境：Linux 沙箱，Node v22.23.4，npm 10.9.9（registry `https://registry.npmmirror.com`），Chrome 157 headless（SwiftShader/llvmpipe 软件渲染）

## 0. 结论

**现在不能发**：构建四步里前三步 exit 0，但 `release-check` 仍 exit 1（3 项 FAIL），且 P0 素材缺口、页面 404/console error、离线图片未预缓存都还在；**还差哪几项、谁能补**见 §7。

## 1. 合入结果（K-19S 修复没有因合流白做）

- 从 `4be3f11` 切 `deliver/K-19U`，`git cherry-pick bc73919` 一次通过（0 冲突，无手工解冲突）。
- 五项修复在集成分支上复核：
  - **lockfile**：`ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci` exit 0，added 423 packages in 7s；锁文件含 `electron@33.0.0`、`electron-builder@25.1.8`。
  - **build:all**：exit 0；`vite build` 327ms；`pfx-lite.js` 244 特效 / 21 分类；`jindeng.html` 缺失时显式跳过并标注已知不含；`build:shijing` / `build:petal2d` / `build:yujian` 均产出。
  - **dungeon pfx + 占位兜底**：`dungeon-check.json`：canvas 1280×686 非空白采样 **9053** 点、`__lxArtFallback=true`、console error 0、exception 0；仅仍请求 2 条缺失 manifest（404）。
  - **SW 缓存**：`lingxu-shell-v2`，首访缓存 30 项（14 页 + 主 JS/CSS + hashed index JS/CSS + pfx-lite 等），真断网 `shijing` / `yujian` / `scenes` 三个入口标题正确。
  - **字体兜底**：`src/fonts.js` `FONT_URL` 置空、`shijing.html` 移除 `@font-face`；探针中 `woff` 请求 0 次，`shijing` / `petal2d` 4xx 均为 0。
- 合入能力未丢：`dist/scenes.js` 含 `H04R_PORTRAITS` / `H04R_ICONS` / `TRIB_PLACES` / `TRIB_NEED` / `legalSettingsHtml`；`dist/index.html` + `dist/assets/index-*.js` 含 `legal-age-badge` / `title-yujian-hint`；`dist/assets/npc/h04r` 24 张、`dist/assets/scenes/resp` 60 张均落盘。

## 2. 四步构建退出码

| # | 命令 | 退出码 | 原始输出摘要 | 日志 |
|---:|---|---:|---|---|
| 1 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci --no-audit --no-fund` | **0** | `added 423 packages in 7s` | `docs/handoff/artifacts/K-19U/npm-ci.log` |
| 2 | `npx vite build` | **0** | `built in 315ms`；`dist/index.html 21.80 kB`、`assets/index-CPny9rXW.css 46.61 kB`、`assets/index-CgXnLTSG.js 52.01 kB` | `docs/handoff/artifacts/K-19U/vite-build.log` |
| 3 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all` | **0** | `✓ pfx-lite.js 打包完成：244 个特效 / 21 个分类`；`! 跳过烬灯（jindeng.html）…`；shijing/petal2d/yujian/viewer 全部产出 | `docs/handoff/artifacts/K-19U/build-all.log` |
| 4 | `npm run release:check` | **1** | `3 项失败`：`FAIL dist 首页引用轻量动态背景 · 未找到`、`FAIL 发布目录 gate-lite 与 public 同步 · 0 / 0`、`FAIL 构建含 丹成字卡` | `docs/handoff/artifacts/K-19U/release-check.log` |

其余 24 项检查 PASS（yujian、hash JS/CSS、dist 无历史 hash、发布脚本约束、命簿/字卡/因果链等）。

## 3. dist 体积与 K-19S 对比

口径：`find dist -type f` 递归；gzip 为逐文件 `zlib.gzipSync(buf,{level:9})` 之和；K-19S 对照按 `bc73919` 在同环境重建（与 K-19T 报告 67 文件 / 54.04 MiB 差 2 个 gate-lite 文件与 0.31 MiB 吻合）。完整清单见 `docs/handoff/artifacts/K-19U/dist-sizes.md`、`dist-file-list.txt`。

| 指标 | K-19S (`bc73919`) | K-19U | 差值 |
|---|---:|---:|---:|
| 文件数 | 65 | **149** | +84 |
| 总大小 | 56,340,320 B (53.73 MiB) | **61,060,006 B (58.23 MiB)** | +4,719,686 B (+4.50 MiB) |
| gzip 合计 | 34,510,201 B (32.91 MiB) | **38,959,987 B (37.16 MiB)** | +4,449,786 B (+4.24 MiB) |
| 图片总量 | 30 个 / 27,174,551 B (25.92 MiB) | **114 个 / 31,616,717 B (30.15 MiB)** | +84 个 / +4,442,166 B (+4.24 MiB) |

最大单文件 Top10（K-19U）：

| # | 文件 | 大小 (B) | gzip (B) |
|---:|---|---:|---:|
| 1 | `scenes.js` | 4,541,001 | 1,025,437 |
| 2 | `pano.js` | 4,045,615 | 843,601 |
| 3 | `shijing.js` | 3,158,638 | 757,163 |
| 4 | `walk.js` | 2,989,609 | 745,470 |
| 5 | `viewer.js` | 2,942,671 | 733,107 |
| 6 | `assets/scenes/keyart-v3-a.png` | 2,166,315 | 2,166,833 |
| 7 | `assets/scenes/keyart-v3-b.png` | 2,155,462 | 2,156,020 |
| 8 | `assets/scenes/keyart-v3-c.png` | 2,120,519 | 2,120,950 |
| 9 | `secret-realm.js` | 1,750,866 | 341,517 |
| 10 | `assets/scenes/zhen-v3.png` | 1,570,020 | 1,570,423 |

增量归因（K-19S → K-19U）：

- **新增图片 84 张 / 4.24 MiB**：`assets/npc/h04r` 24 张（H-04W 立绘/图标，754,034 B）；`assets/scenes/resp` 60 张（H-03W 响应式场景派生图，3,688,132 B）。H-03W 在 K-19S 基线 `2ee0c4a` 之后、LX-INT4 之前合入，所以 60 张也应计入本次差值，不能全归因于 LX-INT4；LX-INT4 新增图片为 H-04W 的 24 张。
- **新增 JS/CSS**：vite 新 hash `index-CgXnLTSG.js` + `index-CPny9rXW.css` 合计 107,092 B，替换旧 hash `index-SKYkHkDu.js` + `index-DcE9WfCo.css`（84,706 B）。
- **既有文件增长**：`scenes.js +101,270 B`（W4-TXT2 文本 + A-19F + K-20R/H-04W 接线）、`pano.js +71,950 B`、`shijing.js +70,389 B`、`index.html +6,312 B`（H-03W 标题图 + J-00E 御剑提示 + K-20R 合规）、`scenes.html +5,496 B`（A-19F）、`yujian.html +329 B`。
- 包体 58.23 MiB，仍低于 400MB 门禁；但这是缺素材的残缺包，不能当完整发售包结论。

## 4. 16 页探针（K-19S → K-19U）

原始：`docs/handoff/artifacts/K-19U/page-probe-k19u.json`；对比：`page-probe-compare.{md,json}`。Chrome 无 GPU 软件渲染，FCP/load 仅作参考，不作性能结论。

| 页面 | 状态 K19S→K19U | console error | 4xx | 首屏 FCP(ms) | load(ms) | 破图 | 备注 |
|---|---|---|---|---|---|---|---|
| index.html | 200→200 | 0→0 | 3→1 | 200→200 | 63→79 | 2→0 | H-03W 换 keyart，gate-v2/gate-lite 不再请求；剩 `intro-a-poster.jpg` |
| 灵墟.html | 404→404 | 0→0 | 2→2 | 40→44 | 17→22 | 0→0 | 已知不含 |
| scenes.html | 200→200 | 0→0 | 19→13 | 88→84 | 218→172 | 1→0 | 旧 6 项不再请求；剩 `hero_face.png` + 12 张 npc png |
| shijing.html | 200→200 | 0→0 | 0→0 | 72→88 | 6206→5081 | 0→0 | 字体 0 404 |
| yujian.html | 200→200 | 0→0 | 1→1 | null→null | 16918→13676 | 1→1 | `realm.jpg` 缺 |
| dungeon.html | 200→200 | 0→0 | 2→2 | null→null | 212→185 | 0→0 | 2 条 dungeon manifest 404，占位画面正常 |
| panorama.html | 200→200 | 0→0 | 3→3 | 2064→1244 | 2058→1238 | 0→0 | 软件渲染波动 |
| petal2d.html | 200→200 | 0→0 | 0→0 | 68→196 | 77→66 | 0→0 | 字体 0 404 |
| abyss.html | 200→200 | 0→0 | 10→10 | null→null | 312→264 | 0→0 | 10 个 GLB 缺 |
| backhill.html | 200→200 | 0→0 | 10→10 | null→null | 130→104 | 0→0 | 10 个 GLB 缺 |
| secret-realm.html | 200→200 | 0→0 | 1→1 | null→null | 8701→7136 | 0→0 | `heromask-lite.glb` 缺 |
| viewer.html | 200→200 | 1→1 | 1→1 | 40→36 | 169→161 | 0→0 | 缺 `world/*.ply`，Stream ended |
| walk.html | 200→200 | 1→1 | 1→1 | 72→76 | 168→163 | 0→0 | 缺 `world/*.spz`，TypeError |
| model.html | 200→200 | 0→0 | 1→1 | 32→32 | 81→62 | 0→0 | `tower.glb` 缺 |
| jindeng.html | 404→404 | 0→0 | 1→1 | 36→28 | 12→13 | 0→0 | 已知不含 |
| petal3d.html | 404→404 | 0→0 | 1→1 | 20→24 | 8→10 | 0→0 | 已知不含 |

要点：**没有新增 console error**；`viewer.html` / `walk.html` 仍各 1 条（缺 3DGS 世界文件）；`index` / `scenes` 4xx 因 H-03W/H-04W 接入反而减少；`dungeon.html` 维持 0 console error。

## 5. 断网探针（shijing / yujian / scenes）

原始：`docs/handoff/artifacts/K-19U/sw-offline-k19u.json`；对比：`sw-offline-compare.md`。

| 入口 | 断网标题 | console error / exception | failed 请求 | 对比 K-19S |
|---|---|---:|---|---|
| `scenes.html` | 灵墟 · 仙途 | 0 / 0 | 20 | failed 19→20（新增 resp/h04r 图未预缓存） |
| `shijing.html` | 灵墟 · 后山秘境 | 0 / 0 | 1（`assets/scenes/resp/realm-v3-960.jpg`） | failed 0→1（新 H-03W 响应式图未预缓存） |
| `yujian.html` | 灵墟 · 云游 | 0 / 0 | 1（`assets/pano/realm.jpg`，缺素材） | 持平 |

`serverDead: true` 确认服务已杀；三个入口均能进入、标题正确、无 JS 报错。图片类失败来自「缺素材 + SW 只预缓存页面/JS/CSS，运行期图片要在线访问过一次才进缓存」，**入口离线可用 ≠ 离线素材齐全**。

## 6. release-check 3 项 FAIL（与 K-19S 同因，且需适配 H-03W）

1. **`FAIL dist 首页引用轻量动态背景 · 未找到`**：集成分支 H-03W 已把标题背景改为 `keyart-v3-a` 响应式图（`index.html` 不再引用 `gate-lite.webp` / `gate-v2.jpg`），而 `scripts/release-check.mjs:27` 仍硬查 `assets/gate-lite-<hash>.webp`。**不是构建失败，是检查口径与 H-03W 标题页脱节**。
2. **`FAIL 发布目录 gate-lite 与 public 同步 · 0 / 0`**：`public/assets/scenes/gate-lite.webp` 与 `dist-share/...` 均不存在；H-03W 后首页不再需要它。注意：**K-19T 的补 `gate-lite` 方案也不能直接原样合入**——K-19T 的 `release-check.mjs` 补丁仍要求 `dist/index.html` 命中 `gate-lite-<hash>.webp`，而集成首页已无该引用，需按 H-03W 首页改检查/补图（待 lead 定）。
3. **`FAIL 构建含 丹成字卡`**：`src/scenes.js` 仍有 `playPillReveal` 死代码、无调用，esbuild 构建 `dist/scenes.js` 时被 tree-shake（src 1 次 / dist 0 次）。K-19T（`deliver/K-19T` @ `df9420e`，已交付共享盘）已按「删除死代码 + 移除过期检查」处理，但该分支基于旧 K-19S 线，需 rebase 适配集成分支。

## 7. 现在差什么、谁能补

| # | 还差 | 现状/证据 | 谁能补 |
|---:|---|---|---|
| 1 | `release-check` 3 项 FAIL 清零 | `release-check.log`：gate-lite ×2（H-03W 已换标题图，检查口径过期）+ 丹成字卡（死代码） | release-check 维护者 + LX-INT 集成负责人；K-19T 修复需 rebase 到 `4be3f11` 并按 H-03W 首页调整；口径变更**待 lead 定** |
| 2 | P0 素材补齐（含首页 `intro-a-poster.jpg`、`hero_face.png`、12 张 NPC 立绘、`realm.jpg`、`realm-v3-960.jpg`、dungeon manifest、abyss/backhill GLB、secret-realm GLB、3DGS world `.ply/.spz`、BGM/配音、字体子集等） | 16 页探针仍 404/破图；`MISSING-ASSETS.md` 全量清单；`viewer`/`walk` 仍各 1 console error | 美术/音频/素材负责人供给；前端负责人接回；launch lead 验收 |
| 3 | 三个已知不含页面/源档 | `dist/灵墟.html`、`dist/jindeng.html`、`dist/petal3d.html` 404：缺根 `assets/manifest.js` + 根 `assets/`、根 62MB `jindeng.html` 归档、根 `petal3d.html` 入口 | 素材/归档持有人 + lead 决定是否丢弃或补齐 |
| 4 | 断网图片完整性 | 断网 `scenes` failed 20、`shijing` failed 1、`yujian` failed 1（SW 只预缓存页面与 JS/CSS；新 resp/h04r 图未预缓存，且部分素材本身缺失） | 前端/SW 负责人（补预缓存策略或随桌面壳本地打包素材）；素材负责人补缺图 |
| 5 | K-19T 交付合流 | `deliver/K-19T` @ `df9420e` 已交共享盘（gate-lite 占位 + 检查口径调整 + 删 `playPillReveal`），尚未进 `integrate`；且其 gate-lite 口径与 H-03W 首页冲突需重做适配 | lead 决策 + K-19T 负责人/release-check 维护者 |
| 6 | Electron 真打包未验证 | 本卡范围是构建复验；沙箱未装 Electron 二进制（`ELECTRON_SKIP_BINARY_DOWNLOAD=1`），未跑 `desktop:build` | 桌面打包负责人（网络/依赖允许时补真打包与安装包冒烟） |

## 8. 改动边界

- 仅 cherry-pick `bc73919`（K-19S 修复）+ 新增 `docs/handoff/REPORT_K-19U.md` 与 `docs/handoff/artifacts/K-19U/**`。
- 未改 `src/` 玩法逻辑（K-19S 带入的 `src/fonts.js` 字体兜底除外），未改 `scenes.html` / `vite.config.js`；未改 `scripts/release-check.mjs`、`scripts/publish.sh`；未伪造空素材；未合并 K-19T。
- 未提交 `node_modules/`、`dist/`、`release/`、生成到根目录的 `abyss.js` / `petal2d.js` / `secret-realm.bundle.js` / `shijing.js` / `walk.js` / `yujian.js`；未写 token / keystore。
- 未跑 `publish.sh`、未部署。

## 9. 交付与推送

- 共享盘交付目录：`/trae/shared/agv2_667baf32a7fa01710c4b0d46f505e2dca1b587be/K-19U/`
  - `K-19U.bundle`（前置 `4be3f11`，含 `deliver/K-19U`）
  - `REPORT_K-19U.md`、`HANDOFF.txt`
  - `dist-file-list.txt`、`dist-sizes.md`、`dist-sizes.json`、`dist-compare-k19s-vs-k19u.json`
  - `page-probe-k19u.json`、`page-probe-compare.md/.json`
  - `sw-offline-k19u.json`、`sw-offline-compare.md`
  - `npm-ci.log`、`vite-build.log`、`build-all.log`、`release-check.log`、`dungeon-check.json`、`tools/`
  - `SHA256SUMS.txt`（不含 dist 全量二进制）
- 推送状态：`git push https://github.com/Hangee-AI/xiuxian-assist.git deliver/K-19U:refs/heads/deliver/K-19U` → **403 Permission denied**（`remote: Permission to Hangee-AI/xiuxian-assist.git denied to Hangee-AI`，exit 128）；按约定**立即停手、未重试**。token 未写入任何文件/报告/`.git/config`/日志。
