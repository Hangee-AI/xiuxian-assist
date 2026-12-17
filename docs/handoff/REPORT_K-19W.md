# REPORT_K-19W · 《灵墟》可玩包（lingxu-playable.zip）

- 日期：2026-12-17
- 基线：`lingxu/integration` @ `42d5872`（LX-INT5 交付 bundle）
- 分支：`deliver/K-19W`
- 结论：按 LX-INT5 四步构建出干净 `dist/`（151 文件 / 61,388,277 B），四步全部 exit 0、`release-check` 28/28 PASS；打出了 `lingxu-playable.zip`（仅 dist 运行文件 + `START.md`），在干净目录解压后起 `python3 -m http.server`，从 `index.html` 点击走通「新档 → 舆图 → 后山 → 御剑」，全程 0 console error / 0 exception，所有页面首屏与关键帧无白屏、无破图；仅剩已知素材缺失的 404。

---

## 1. 构建（口径与 LX-INT5 一致，未改源码/依赖）

干净 clone LX-INT5 bundle → 切 `deliver/K-19W` → 依次执行（日志见交付目录 `build/`）：

| 步骤 | 命令 | 退出码 | 结果摘要 |
|---|---|---:|---|
| 1 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci` | 0 | `added 423 packages in 7s` |
| 2 | `npx vite build` | 0 | 313ms；`index-CgXnLTSG.js` 52.01 kB、`index-CPny9rXW.css` 46.61 kB、`gate-lite-CvrmtZB1.webp` 163.73 kB |
| 3 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all` | 0 | pixelfx / abyss / backhill / secret-realm / shijing / petal / petal2d / yujian / viewer 全部产出 |
| 4 | `npm run release:check` | 0 | `28 PASS / 0 FAIL` / `全部通过` |

- `dist/`：**151 文件 / 61,388,277 B / 58.54 MiB**（与 LX-INT5 报告一致）。
- 未改 `src/`、`*.html`、`vite.config.js`、`package.json`、`package-lock.json`；未额外安装依赖；未运行 vite dev / publish.sh；未提交 `node_modules/`、`dist/`、`release/`。

## 2. 可玩包 `lingxu-playable.zip`

包内结构（解压得到一个 `lingxu-playable/` 目录）：

```
lingxu-playable/
  START.md              # 启动说明（解压 / 起本地静态服务 / 为什么不能用 file://）
  index.html            # 入口
  scenes.html, shijing.html, yujian.html, ...（完整 dist 运行文件）
  assets/...
```

- **zip 大小**：**39,291,161 B / 37.47 MiB**
- **解压后大小**：**61,392,868 B / 58.55 MiB**
- **文件数**：**152**（`dist/` 151 个运行文件 + `START.md`；zip 内 152 个文件条目、无目录冗余统计）
- 仅含 dist 运行所需：**不含**源码、`.git`、`node_modules`、source map、锁文件、文档、脚本、token/keystore；没有额外依赖。
- `SHA256(lingxu-playable.zip)` = `584011a20f718e0371905099d1d9dd61f4d2f42e9aaabe69c122e84e6fde80be`
- `SHA256(START.md)` = `af6bd9fa4d450e414b33789747d803a4f8e663bb646d4c5625ab7e8b9b823c64`

### START.md 覆盖内容

1. 解压方式（Windows / macOS / Linux，解到无中文空格短路径）。
2. 起本地静态服务两种方式（在 `index.html` 同级目录执行）：
   - `python3 -m http.server 8080` → `http://127.0.0.1:8080/index.html`
   - `npx serve -l 8080 .` → `http://localhost:8080/index.html`
3. 为什么必须 http、不能双击 `file://`：ES Module / 同源 CORS / `fetch` / `localStorage` / Service Worker 在 `file://` 下会被拦截或隔离，表现就是白屏、黑屏或裂图。
4. 第一屏到主线的最短走法、存档说明、已知缺失素材清单、常见问题。

## 3. 干净目录冒烟（真实解压 + 本地 http）

- 环境：`/workspace/work/clean/` 全新解压 `lingxu-playable.zip`；`python3 -m http.server 8123 --bind 127.0.0.1`；Chrome 157 headless（1440×900，SwiftShader WebGL2）。
- 全程走 UI 点击（无直链跳转），实际路径：
  1. `index.html` 标题页（首屏 keyart / gate-lite 加载，非白屏、无破图，截图 `01-title.png`）
  2. 点「启航」→ `scenes.html?first=1` 首局新档卡「第一世 · 启航」（`02-new-save.png`）
  3. 选身份/名字 → 命格三选一 → 出身选择 → 去广场 → 宗门广场·测灵根（`03-first-run-next.png`、`04-plaza.png`）
  4. 关闭面板 → 回舆图（途中走通一张事件卡）（`05-map.png`；舆图背景与 12 个木牌热点正常）
  5. 点舆图「后山秘境」→ 秘境面板（`06-realm-panel.png`）→ 点「入后山秘境 · 寻物试炼」
  6. 进入后山秘境 `shijing.html`（`07-shijing.png`；3D 五景首帧正常渲染）
  7. 后山「归 标题」→ 标题「说明」→「附录 · 独立小游戏」→「云游 · 御剑（附录）」→ `yujian.html`（`08-yujian.png`）

### 冒烟结果

| 指标 | 结果 |
|---|---|
| 主页面 HTTP | index / scenes / shijing / yujian 均 200，无页面级 404/403/500 |
| 阻断性 404 | **0**（所有资源 404 均不阻断页面渲染与点击） |
| console error（`console.error`） | **0** |
| 未捕获异常（`exceptionThrown`） | **0** |
| 每步可见破图（`brokenImgs`） | **0**（8 个快照节点全部为 0） |
| 首屏（`index.html`） | 标题页主视觉 + `gate-lite.webp` 均加载，非白屏、无裂图；适龄/健康忠告/主菜单正常 |
| 交互路径 | 新档 → 舆图 → 后山 → 御剑 全链路点击可达（`smoke-results.json` 中 `onShijing=true`、`yujianHref=.../yujian.html`） |

### 已知素材 404（均为仓库基线缺失，非阻断）

冒烟全程浏览器网络层 404 汇总（去重去 query）：

- `/assets/video/intro-a-poster.jpg`（序章视频封面）
- `/assets/hero/hero_face.png`（主角旧头像，已有 H-04W 兜底/占位）
- `/assets/npc/{a_01,a_09,b_01,b_09,b_10,c_04,c_07,c_08,d_01,e_01,sword_keeper,w_herb_girl}.png`（旧 NPC 立绘，走 H-04W 或占位；`MISSING-ASSETS.md` 共登记 17 张旧立绘，本次路径触发 12 张）
- `/assets/cg/s01_gate.jpg`（第一章 CG）
- `/assets/pano/realm.jpg`（云游落地/秘境全景，已有水墨占位退路）
- 冒烟期间还触发过 `assets/voice/bgm/bgm-2.mp3`（BGM 缺失，静音兜底，不报 console error）

> 以上均为 `MISSING-ASSETS.md` 已登记缺项，本次未补素材；无新增 404 类型、无 JS 报错。

## 4. 缺素材 → 页面不完整一句话清单

- 序章视频与封面（`intro-a.mp4` / `intro-b.mp4` / `intro-a-poster.jpg` 缺失）→ 序章开场视频只余静态底与占位，不影响标题页首屏。
- 主角旧头像 / 旧 NPC 立绘（`hero_face.png`、12+ 张 `assets/npc/*.png`）→ 事件卡与人物栏部分头像回落 H-04W 或姓名首字占位，不裂图。
- 第一章 CG 与部分剧情 CG（`assets/cg/s01_gate.jpg` 等）→ 对应过场无 CG 图，仅文字/底色。
- 全景图（`assets/pano/realm.jpg` 等）→ 云游落地、秘境/全景切换处使用水墨/渐变占位。
- 剑狱素材索引与图集（`assets/dungeon/xianxia/manifest.json` 等）→ `dungeon.html` 只有程序化占位画面，非正式美术。
- 3D 模型 / Megascans（`assets/hero.glb`、`beast-bone.glb`、`tower.glb`、`heromask-lite.glb`、`assets/abyss/*.glb`、`assets/secret-realm` GLB、`assets/mega/manifest.json` 等）→ `backhill.html` / `abyss.html` / `secret-realm.html` / `model.html` 缺模型或只有占位（本包主线不走这些附录页）。
- 3DGS 点云（`assets/world/3FO4K4RLFN2C/*.ply` / `*.spz` 缺失）→ `viewer.html` / `walk.html` 提示加载失败（页面可开但无点云）。
- 字体子集（`assets/fonts/NotoSerifSC-subset.woff2` 缺失）→ 全部页面走系统衬线回退，观感略有差异。
- BGM/环境音/配音（`assets/voice/**` 缺失）→ 全流程无声，不阻断操作。
- 三个已知不含页面（`灵墟.html`、`jindeng.html`、`petal3d.html`）→ 本包不提供，访问为 404。

## 5. 交付与推送

交付目录：`/trae/shared/agv2_667baf32a7fa01710c4b0d46f505e2dca1b587be/K-19W/`

- `K-19W.bundle`（增量，需先有 LX-INT5 基线 `42d5872`；含 `deliver/K-19W`）
- `REPORT_K-19W.md`（本文件）
- `lingxu-playable.zip`（可玩包）
- `START.md`（包内同一份，单独留档）
- `smoke-shots/`（8 张冒烟截图：`01-title` … `08-yujian`）
- `smoke-results.json`（逐步状态/404/console 汇总）
- `build/`（四步构建原始日志）
- `SHA256SUMS.txt`

**push 状态**：已按约定用临时 `GIT_ASKPASS`（token 只走进程环境变量，用后即删，不写入文件/报告/`.git/config`/日志）尝试一次
`git push https://github.com/Hangee-AI/xiuxian-assist.git deliver/K-19W:refs/heads/deliver/K-19W`，**403 已停手、未重试**。
- 退出码：**128**
- 原始错误：`remote: Permission to Hangee-AI/xiuxian-assist.git denied to Hangee-AI.` + `The requested URL returned error: 403`
- 本地 `deliver/K-19W` 已含报告与全部提交；交付 bundle 已保留，待 lead 确认仓库写权限后执行 `git push origin deliver/K-19W` 即可。
- 分支提交：`03c65bf`（报告初版）+ 本回填 docs 提交（仅文档变化，运行时代码与本包产物不变）。
