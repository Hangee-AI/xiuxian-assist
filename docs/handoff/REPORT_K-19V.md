# REPORT_K-19V · 校验口径适配 + 首屏关键图离线预缓存

> 2026-12-17 · 分支 `deliver/K-19V` · 基线 `deliver/K-19U` @ `41a1e7f`（K-19U 交付 commit，内容基线 `bc88e20` @ LX-INT4 `4be3f11`）
> 环境：Linux 沙箱，Node 22，`ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci`（423 packages / 6s）
> 口径：不删有意义检查；三项按当前 H-03W 页面重定口径并保留/加强护栏；每项都给「它在防什么事故」与会变红的反例。

## 0. 结论

- `release-check` **exit 0（28/28 PASS）**；`vite build` exit 0；`build:all` exit 0。
- 三项 FAIL 全部按「检查口径适配当前页面」解决，不是删检查：
  1. 首页主视觉由旧 `gate-lite` 改为当前 `keyart-v3-a` 引用校验 + **首页主视觉文件存在（防 404）** 守卫（缺文件/坏图必须 FAIL）。
  2. `gate-lite` 同步 0/0 改为 keyart 同步：`publish.sh` 显式覆盖 + `dist-share` 存在时逐字节比对；已造临时反例验证「源/public 与发布产物不一致 → FAIL」。
  3. 丹成字卡 `playPillReveal` 按 K-19T 结论删除死函数并同步移除过期检查（`src/scripts/dist` 0 命中）。
- 另外补的 SW 预缓存：`lingxu-shell-v3` 预缓存 6 张**首屏/标题关键图**（合计 721,469 B ≈ 704.6 KiB，不全量图片）；断网时首页主视觉、后山开场图、云游入场 CG 均实测正常（图片失败：后山 1→0、云游 1→0；首页仅剩基线已有的 `intro-a-poster.jpg` 缺素材失败）。
- 关键兜底修正：`yujian.html` 入场 CG 原指向仓库缺失的 `assets/pano/realm.jpg`（打开即 404/破图），改为已入库的 H-03W 派生图 `assets/scenes/resp/realm-v3-960.jpg`（与后山开场同图）；线上探针 `yujian.html` 4xx 1→0、破图 1→0（必要最小改动，已在 §5 说明）。
- 16 页探针 console error/exception 与 K-19U 逐页持平（无新增）；`dist` 体积 149 文件 / 61,060,541 B / 58.23 MiB（较 K-19U **+535 B**，无新增/删除文件）。

## 1. 三项口径适配与护栏

### 1.1 首页主视觉引用（原 FAIL：`dist 首页引用轻量动态背景 · 未找到`）

- **现状**：H-03W 已把首页主视觉从 `gate-lite.webp` 换成 `keyart-v3-a`（`index.html` 内联脚本按视口挂 `<picture>`：WebP 960/1600 + JPG 960/1600/2560 兜底）。
- **新口径**：
  - `dist 首页引用主视觉 keyart`：从 `dist/index.html` 提取全部 `keyart-v3-*` 图片引用，要求至少存在、且同时含 WebP 与 JPG 兜底（当前 5 项：WebP 2 / JPG 3）。
  - **守卫** `首页主视觉文件存在（防 404）`：每个被引用文件必须在 `dist/` 真实落盘、非空、且魔数正确（WebP = `RIFF....WEBP`，JPG = `FFD8`）。
- **防什么事故**：首页主视觉构建后未落盘/被改错路径/被发布成空文件或 HTML 回退页 → 首屏破图或 404；`publish.sh` 按 `dist/index.html` 引用同步资源，引用缺失会让发布同步漏文件。
- **反例（会变红）**：临时移走 `dist/assets/scenes/resp/keyart-v3-a-1600.webp` 后跑 `release-check` →
  `FAIL 首页主视觉文件存在（防 404） · 缺失/坏图：./assets/scenes/resp/keyart-v3-a-1600.webp`，exit 1；已将文件还原。原始输出见 `artifacts/K-19V/counterexample-guard.log`。

### 1.2 主视觉同步（原 FAIL：`发布目录 gate-lite 与 public 同步 · 0 / 0`）

- **现状**：仓库已无 `gate-lite.webp`（`public/`、`dist/` 均无），旧同步口径在干净 clone/构建后恒为 0/0；同时旧 `publish.sh` 还残留对已不存在的 `gate-lite.webp` 的 `cp -f`（`set -e` 下会直接中止发布）。
- **新口径**：
  - `public 主视觉源文件完整且为有效图片`：`public/assets/scenes/resp/keyart-v3-a-{960,1600}.{webp,jpg}` + `public/assets/scenes/keyart-v3-a.jpg` 共 5 项必须存在且为有效图片。
  - `publish.sh 显式覆盖同步 keyart`：静态断言 `publish.sh` 对这 5 个文件各有一条从 `public/` 到 `dist-share/` 的 `cp -f`（替换原 gate-lite 那行）。原因：前面「只补缺失」的同步循环不会覆盖旧同名文件。
  - `发布目录 keyart 与 public 同步`：若 `dist-share/` 已生成，5 个文件逐字节 `Buffer.equals` 比对；未生成时校验源文件有效并注明「发布阶段显式覆盖同步」。
- **防什么事故**：源图更新后旧同名文件留在 `dist-share` 无法覆盖，线上继续发旧主视觉；或发布脚本引用了不存在的文件导致发布在 `set -e` 下中止。
- **反例（会变红）**：临时建 `dist-share/` 并放入 5 张主视觉副本，再把 `dist-share/assets/scenes/resp/keyart-v3-a-1600.webp` 改成 9 字节旧内容（模拟「源/public 是新的 42,448 B，发布产物仍是旧的」）→
  `FAIL 发布目录 keyart 与 public 同步 · 不一致：assets/scenes/resp/keyart-v3-a-1600.webp（9 / 42448 B）`，exit 1；
  随后执行 `publish.sh` 中同款 5 条 `cp -f` → `PASS 发布目录 keyart 与 public 同步 · 5 项逐字节一致`，exit 0；已删除临时 `dist-share/`。输出见 `artifacts/K-19V/counterexample-sync.log` 与 `counterexample-sync-after.log`。

### 1.3 丹成字卡（原 FAIL：`构建含 丹成字卡 · playPillReveal`）

- K-19T 已确认 `playPillReveal` 是 G-03 改炼丹体系后遗留的孤立死函数，esbuild tree-shake 后 `dist/scenes.js` 命中 0 次。
- 按 K-19T 做法删除 `src/scenes.js` 中的孤立函数（含注释与函数体，共 44 行，无调用/数值/流程变化），并从 `scripts/release-check.mjs` 移除 `['丹成字卡', 'playPillReveal']` 过期检查。
- 核查：`grep -rn playPillReveal src scripts dist/scenes.js` → 0 命中；`node --check src/scenes.js` 通过；`build:all` 正常产出 `dist/scenes.js`。

## 2. `release-check` 实跑（exit 0，28/28）

命令：`ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all` → exit 0；`npm run release:check` → **exit 0，28 项全 PASS**。
原始输出：`docs/handoff/artifacts/K-19V/release-check.log`。

| # | 检查项 | 实际检查内容 | 防什么事故 |
|---:|---|---|---|
| 1 | yujian.html 存在 | 根 `yujian.html` 存在 | 云游入口 404 |
| 2 | yujian.js 存在 | 根 `yujian.js` 存在（1168 KB） | 页面在、脚本缺失白屏 |
| 3 | dist 首页使用 hash JS | `dist/index.html` 匹配 `assets/index-<hash>.js` | 线上缓存旧入口 |
| 4 | dist 首页使用 hash CSS | 匹配 `assets/index-<hash>.css` | 样式缓存错版 |
| 5 | hash JS 文件存在 | `dist/assets/<js>` 存在 | 引用与产物不一致 |
| 6 | hash CSS 文件存在 | `dist/assets/<css>` 存在 | 引用与产物不一致 |
| 7 | dist 首页引用主视觉 keyart | 首页提取到 keyart 引用且 WebP/JPG 均有 | 主视觉引用丢失/只剩单一格式无兜底 |
| 8 | 首页主视觉文件存在（防 404） | 5 个被引 keyart 均在 `dist` 落盘且魔数有效 | 首屏图 404/坏图/空文件 |
| 9 | public 主视觉源文件完整且为有效图片 | 5 个 `public` 源文件有效 | 发布源缺失/坏图 |
| 10 | dist 无历史 hash 产物 | 扫描未引用的旧 `index-*`/`gate-*` 产物 | 历史 hash 堆积/旧资源回退 |
| 11 | publish.sh 复制 dist 首页 | 断言 `cp -f dist/index.html → $PORT/index.html` | 线上入口不是当次 hash 首页 |
| 12 | publish.sh 不同步 dist-share 首页 | 断言不存在 dist-share 首页覆盖 | 旧全景入口打回旧版 |
| 13 | publish.sh 按 index 引用同步资源 | 断言含 `grep -oE` + `dist/index.html` | 按引用同步漏发 |
| 14 | publish.sh 不拷贝历史 hash 通配 | 断言不含 `index-*.js` 通配 | 历史哈希全量上线 |
| 15 | publish.sh 显式覆盖同步 keyart | 5 条 `cp -f public/... → dist-share/...` 都在 | 「只补缺失」不覆盖旧同名主视觉 |
| 16 | 发布目录 keyart 与 public 同步 | `dist-share` 存在则 5 文件逐字节一致；不存在则校验源有效 | 源改了发布产物没跟 |
| 17 | 构建含 命簿总览 | `dist/scenes.js`+`scenes.html` 含 `这一世的账` | 命簿总览回退 |
| 18 | 构建含 命簿记忆点 | 含 `memoryDebtHtml` | 记忆点逻辑缺失 |
| 19 | 构建含 命簿多账显示 | 含 `memory-debts` | 多账显示丢失 |
| 20 | 构建含 裴七欠一夜因果链 | 含 `lg_night_open` | 主线因果链未进包 |
| 21 | 构建含 灵根金光层 | 含 `goldCgOut` | 测灵根演出丢失 |
| 22 | 构建含 拔剑字卡 | 含 `playSwordReveal` | 拔剑字卡丢失 |
| 23 | 构建含 剑狱回山字卡 | 含 `playDungeonReturn` | 剑狱结算字卡丢失 |
| 24 | 构建含 精通礼字卡 | 含 `playCraftMasteryReveal` | 手艺精通礼丢失 |
| 25 | 构建含 系统卡四年保底 | 含 `systemAt` | 保底逻辑丢失 |
| 26 | 构建含 因果账可操作 | 含 `ledgerAct` | 因果账入口丢失 |
| 27 | 构建含 账本问心 | 含 `ledgerMood` | 问心模块丢失 |
| 28 | 构建含 因果操作按钮 | 含 `data-lg-act` | 因果按钮标记丢失 |

## 3. SW 首屏/标题关键图预缓存与断网实测

- `sw.js`：`CACHE_VERSION` `lingxu-shell-v2` → `lingxu-shell-v3`；新增 `KEY_IMAGES` 并在 install 阶段预缓存（逐项 `precacheUrl`，单个缺失不阻塞安装）；不缓存全量图片：
  - `assets/scenes/resp/keyart-v3-a-{960,1600}.webp`（22,266 / 42,448 B）
  - `assets/scenes/resp/keyart-v3-a-{960,1600}.jpg`（46,914 / 104,034 B）
  - `assets/scenes/keyart-v3-a.jpg`（461,926 B，最大档 JPG 兜底）
  - `assets/scenes/resp/realm-v3-960.jpg`（43,881 B，后山开场 + 云游入场 CG 共用）
  - 合计 **721,469 B ≈ 704.6 KiB**；缓存条目 30 → **36**（新增 6 条，页面/JS/CSS 数量不变）。
- 断网探针（`serverDead: true` 后 reload/navigate，1440×900）：
  - `index.html`：标题「灵墟 · 仙途」，0 console error/exception；主视觉 `#title-bg img` 已挂载、`complete=true`、`naturalWidth=1440×810`、`ready` 类生效、`opacity=1`、实际取图 `assets/scenes/resp/keyart-v3-a-1600.webp`；唯一失败请求仍为基线已有的缺素材 `assets/video/intro-a-poster.jpg`（1，持平）。
  - `shijing.html`：标题「灵墟 · 后山秘境」，0 console error/exception，图片失败 **1→0**；开场 `#opening` 背景实测含 `assets/scenes/resp/realm-v3-960.jpg`。
  - `yujian.html`：标题「灵墟 · 云游」，0 console error/exception，图片失败 **1→0**；入场 CG `#cg-img` `complete=true`、`naturalWidth=960×540`，取图 `assets/scenes/resp/realm-v3-960.jpg`；three.js canvas 1440×900 正常创建。
  - `scenes.html`：断网 20 张非首屏图仍失败（与 K-19U 持平，非本次「首页/后山/云游」范围，未全量预缓存）。
- 证据：`artifacts/K-19V/sw-offline-compare.md`、`sw-offline-k19v.json`、`sw-offline-visual-k19v.json`。

## 4. 16 页探针与 dist 体积

- 16 页探针：逐页 console error / exception 与 K-19U 持平（`viewer`/`walk` 各 1 条缺 3DGS，未增加）；`yujian.html` HTTP 4xx 1→0、破图 1→0；`index`/`scenes`/`shijing` 等其余页面无新增错误。详见 `artifacts/K-19V/page-probe-compare.md`。
- `dist` 体积（K-19U → K-19V；同一构建链、清理后重建）：
  - 文件数 149 → 149（+0）
  - 总大小 61,060,006 B / 58.23 MiB → **61,060,541 B / 58.23 MiB（+535 B，+0.00 MiB）**
  - gzip 合计 38,959,987 B / 37.16 MiB → **38,927,931 B / 37.12 MiB（-32,056 B）**
  - 图片 114 个 / 30.15 MiB → 114 个 / 30.15 MiB（不变）
  - 逐文件变化仅 `sw.js` +521 B、`dist/yujian.html` +14 B；`dist/scenes.js` 删除死函数后被 tree-shake，产物字节不变。SW 关键图仅进运行时缓存，不增加发行包体积。
  - 证据：`artifacts/K-19V/dist-sizes.md`、`dist-sizes.json`、`dist-file-list.txt`、`dist-compare-k19u-vs-k19v.json`。

## 5. 改了什么 / 没改什么

**修改（仅检查/发布脚本、SW、死代码与必要接线）**

- `scripts/release-check.mjs`：gate-lite 口径替换为 keyart 首页引用 + 落盘魔数守卫 + public 源有效 + publish.sh 显式覆盖 + dist-share 逐字节同步；移除过期 `丹成字卡` 检查。
- `src/scenes.js`：仅删除孤立死函数 `playPillReveal`（44 行），无玩法/数值/文案变更。
- `scripts/publish.sh`：移除对已不存在 `gate-lite.webp` 的 `cp -f`，改为 5 条 keyart-v3-a 显式覆盖同步（防旧同名文件残留、防 `set -e` 中止）。
- `sw.js`：`CACHE_VERSION` → `lingxu-shell-v3`；新增 `KEY_IMAGES` 预缓存（6 张首屏/标题关键图）。
- `yujian.html`：入场 CG `#cg-img` 的 `src` 从仓库缺失的 `./assets/pano/realm.jpg` 改为已入库的 `./assets/scenes/resp/realm-v3-960.jpg`（必要最小改动：原路径线上即 404/破图，且无法被预缓存；改后与后山开场同图，断网可显示）。
- 新增 `docs/handoff/REPORT_K-19V.md`、`docs/handoff/artifacts/K-19V/**`。

**未改**

- 未改 `index.html`、`scenes.html`、`vite.config.js`、`package.json`、锁文件；未改任何玩法逻辑/数值/文案；未伪造空素材。
- 未提交 `node_modules/`、`dist/`、`dist-share/`、`release/`、token、keystore；`build:all` 生成的根目录 bundle（`yujian.js` 等）未提交。

## 6. 待 lead 定 / 残留

1. `assets/pano/realm.jpg` 等 P0 素材仍缺（云游入场现复用 `realm-v3-960.jpg`，正式美术补齐 `pano/realm.jpg` 后可按需切回并加入 `KEY_IMAGES`）。
2. 首页 `assets/video/intro-a-poster.jpg`、`scenes.html` 非首屏 20 张图仍未离线预缓存（本次按要求只缓存首屏/标题关键图控制体积）。
3. 真 Electron 打包不在本卡范围，未联网下载 Electron 二进制。

## 7. 推送状态

- `git push https://github.com/Hangee-AI/xiuxian-assist.git HEAD:refs/heads/deliver/K-19V` → **403 Permission denied**（`remote: Permission to Hangee-AI/xiuxian-assist.git denied to Hangee-AI.`，exit 128）。
- 按约定**立即停手、未重试**；token 仅用于本次 push，未写入任何文件、报告、`.git/config` 或日志。
- 交付走共享盘 `/trae/shared/agv2_667baf32a7fa01710c4b0d46f505e2dca1b587be/K-19V/`（bundle + 报告 + release-check 输出 + 反例证明 + dist 对比 + sha256）。
