# REPORT_K-14 / K-16 · 首屏性能与包体收口

- 日期：2026-12-18（Asia/Shanghai）
- 分支：`deliver/K-14`（**一分支同时交 K-14 与 K-16**，本报告覆盖两卡）
- 基线：`lingxu/integration` @ `8f0f71f`（本地克隆后同树）
- 交付代码/证据提交：`bb866390319cecd35b9005dfa83e7cb77e4eafff`（报告提交在其上）
- 证据目录：`deliver/K-14/`（`perf-*.json`、`offline-*.json`、`dist-inventory-*.json`、`logs/`）

---

## 0. 结论：PASS

1. **首屏（/scenes 冷启可交互）**：中位 **235 ms → 144 ms（-38.7%）**；首屏传输 **6.37 MiB → 2.70 MiB（-57.6%）**。
2. **包体**：`dist` **166 文件 / 66,705,488 B（63.62 MiB）→ 151 文件 / 34,277,567 B（32.69 MiB）**，**-15 文件 / -32,427,921 B（-48.6%）**。
3. **真实优化落地 4 项**：生产 bundle 压缩（utf8 + keepNames）、运行时未引用源图 PNG 剪枝、页面存在性探测流式化+延后、去掉启动后 1.2 s 的 30 张非首屏立绘预取；每项均有量化收益（§4）。
4. **门禁全保持**：四步构建 exit 0；`release-check` **33/33 PASS**；`validate-content` **ERROR 0 / WARN 2**；`test-save` **15 PASS / 0 FAIL**；`test-first-hour` **88 PASS / 0 FAIL / WARN 1**（既有 Ⅲ-7）；断网三入口（标题 / 后山 / 云游）**不退化**（逐项与基线一致，scenes 额外 20→3 失败）。
5. **未改玩法逻辑与内容数据**：`src/data_*.js`、`src/life.js`、`src/duel.js`、存档/经济等均未动；`src/scenes.js` 只改「页面存在性探测」与「立绘预取」两处加载行为。

---

## 1. 改了什么（文件与行数）

| 文件 | 改动 | 行数/说明 |
|---|---|---:|
| `scripts/build-viewer-test.mjs` | dist 的 viewer/walk/scenes/pano/model bundle 开启 `minify`，统一 `charset:'utf8'` / `keepNames:true`；构建末尾调用 `pruneDist()` | 12 行 |
| `scripts/build-shijing.mjs` | esbuild `charset:'utf8'`（`dist/shijing.js` 走已有 minify） | 1 行 |
| `scripts/build-yujian.mjs` | esbuild `charset:'utf8'`（`dist/yujian.js` 走已有 minify） | 1 行 |
| `scripts/build-petal2d.mjs` | esbuild `charset:'utf8'` | 1 行 |
| `scripts/build-abyss.mjs` | `minify:true` + `charset:'utf8'` | 3 行 |
| `scripts/build-backhill.mjs` | `backhill.js` 改为 minify + `charset:'utf8'` | 3 行 |
| `scripts/build-secret-realm.mjs` | 根目录保留未压缩版、`dist/secret-realm.js` 单独 minify；`charset:'utf8'` | 11 行 |
| `scripts/publish.sh` | `dist-share` 同步时跳过 `assets/scenes/*.png`（源绘稿），并清掉旧残留 | 4 行 |
| `scripts/prune-dist.mjs`（新增） | 扫描 dist 前端文本引用，删除 `dist/assets/scenes` 下无引用的源绘稿 PNG；源文件仍保留在 `public/assets/scenes` | 66 行 |
| `scripts/perf-k14.mjs`（新增） | 本地静态服务 + 无头 Chrome + Cache disabled + 全新 profile 的冷启可交互计时/复跑脚本 | 298 行 |
| `scripts/offline-check-k14.mjs`（新增） | 真断网（socket destroy）验证 SW `lingxu-shell-v3` 与标题/后山/云游/scenes 入口 | 245 行 |
| `src/scenes.js` | ① 页面存在性探测改为读首块流后 `cancel()`，并延后到 `load` 后 `requestIdleCallback`；② 删掉启动后 1.2 s 的 `preloadEventArt()`（30 张非首屏立绘预取），事件卡打开时才由既有 `preloadArt(card.art)` 拉当前立绘 | 77 行（+52/-25 附近） |
| `package.json` | `build` 末尾增加 `node scripts/prune-dist.mjs` | 1 行 |
| `deliver/K-14/`（新增） | 基线/改后性能 JSON、断网 JSON、dist 清单 JSON、构建/门禁日志 | 证据 |

> 未改：`src/data_*.js`、`src/life.js`、`src/duel.js`、存档/经济/玩法逻辑；`vite.config.js`、`sw.js` 未需要改动（保持原 `lingxu-shell-v3` 口径）。

---

## 2. 首屏冷启到可交互实测（K-14）

### 2.1 方法与环境

- 静态服务：脚本内本地 HTTP 服务（`http://127.0.0.1:<随机端口>`，`cache-control: no-store`）。
- 浏览器：`/opt/google/chrome/chrome` **Google Chrome 157.0.8103.38**，无头 `--headless=new`，1440×900，`--enable-unsafe-swiftshader`（3D 页软件光栅，耗时为保守下限；标题/2D 页主要受脚本解析与网络影响）。
- 冷启控制：**每次测量启动全新浏览器进程 + 全新 `--user-data-dir`**，`Network.setCacheDisabled({cacheDisabled:true})` + `Network.clearBrowserCache`。
- 计时口径：通过 `Page.addScriptToEvaluateOnNewDocument` 在页面内用 `performance.now()` 从导航开始轮询就绪条件，取首次满足时刻；每目标 **7 次取中位**，附 min–max。
- 就绪条件（入口真正可交互/初始化完成）：
  - `/` 标题：`#menu-new` 存在且 `#menu-continue.disabled === true`（`src/main.js` `boot()` 绑定完事件、设置完按钮状态后的标志）。
  - `/scenes.html`：`window.__scene` 就绪。
  - `/yujian.html`：`window.__yujian` 就绪。
  - `/shijing.html`：`window.__shijing` 就绪。
- 网络：本机回环、**未做额外限速/CPU 降速**；对比双方同机、同脚本、同环境。
- 基线 dist：用 `8f0f71f` 的临时 worktree 构建后，通过 `--dist /tmp/lx-baseline/dist` 测同一份脚本（避免拿改后脚本测旧产物产生口径差）。
- 环境：Linux，Node v22.23.4；基线 `dist` 166 文件 / 66,705,488 B（同基线首跑 66,703,969 B，构建产物有 1.5 KB 级工具链差异，不影响对比）。

### 2.2 改前 / 改后对照（7 次中位）

| 入口 | 改前可交互 | 改后可交互 | 变化 | 改前 DCL | 改后 DCL | 首屏传输（改前→改后） | 请求数 |
|---|---:|---:|---:|---:|---:|---:|---:|
| `/` 标题 | 88 ms（40–99） | 72 ms（37–92） | 持平/噪声（标题页代码未改） | 86 ms | 61 ms | 1.77 → 1.73 MiB | 7 → 7 |
| `/scenes.html` | **235 ms**（229–299） | **144 ms**（139–178） | **-38.7%** | 213 ms | 128 ms | **6.37 → 2.70 MiB（-57.6%）** | 8 → 8 |
| `/yujian.html` | 1576 ms（1532–1676） | 1540 ms（1509–1887） | 基本持平（WebGL 初始化主导） | 12519 ms | 12537 ms | 0.69 → 0.69 MiB | 3 → 3 |
| `/shijing.html` | 1414 ms（1387–1455） | 1400 ms（1384–1424） | 基本持平（WebGL 初始化主导） | 5812 ms | 5804 ms | **4.76 → 3.70 MiB（-22.3%）** | 4 → 4 |

说明：
- 标题页 `/` 本次**未改任何标题页资源/脚本**，两次中位差属无头 Chrome 调度抖动（单次 37–99 ms，DCL 均 <100 ms）；把标题页列为「不改动、无退化」对照。
- 3D 入口 `yujian` / `shijing` 的交互就绪时间由 WebGL 软光栅初始化主导，bundle 体积收益体现在传输量（shijing 4.76→3.70 MiB）；真机 GPU 下趋势相同但绝对值更低，本次按环境如实标注为无头软件渲染口径。
- 原始 7 次样本、每目标资源清单与错误记录见 `deliver/K-14/perf-baseline.json` / `deliver/K-14/perf-after.json`。

### 2.3 复跑命令

```bash
# 改后（当前分支 dist）
node scripts/perf-k14.mjs --runs 7 --json

# 基线（在 8f0f71f 的 worktree 构建后）
git worktree add --detach /tmp/lx-baseline 8f0f71f
ln -s "$PWD/node_modules" /tmp/lx-baseline/node_modules
ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm --prefix /tmp/lx-baseline run build:all
node scripts/perf-k14.mjs --runs 7 --dist /tmp/lx-baseline/dist --json
```

---

## 3. 包体分析（K-16）

### 3.1 基线（8f0f71f）：按目录与按类型

**按目录（基线 166 文件 / 66,705,488 B = 63.62 MiB）**

| 目录 | 文件数 | 大小 |
|---|---:|---:|
| `assets/scenes` | 91 | 29.59 MiB |
| `(根目录：*.js / *.html / *.css)` | 33 | 28.78 MiB |
| `assets/endings` | 8 | 2.43 MiB |
| `assets/fonts` | 2 | 1.43 MiB |
| `assets/npc` | 24 | 0.72 MiB |
| `assets/textures` | 4 | 0.36 MiB |
| `assets/`（根级 3 文件） | 3 | 0.28 MiB |
| `assets/voice` | 1 | 0.03 MiB |

**按类型（基线）**

| 类型 | 文件数 | 大小 |
|---|---:|---:|
| `.js` | 20 | 28.23 MB（26.92 MiB） |
| `.png` | 24 | 22.65 MB（21.60 MiB） |
| `.jpg` | 96 | 11.73 MB（11.19 MiB） |
| `.html` | 13 | 2.02 MB（1.93 MiB） |
| `.woff2` | 1 | 1.50 MB（1.43 MiB） |
| `.webp` | 8 | 0.49 MB（0.46 MiB） |
| `.css` | 2 | 48,982 B |
| `.mp3` | 1 | 31,077 B |
| `.txt` | 1 | 4,350 B |

**基线 Top10 大文件**

| # | 文件 | 大小 |
|---:|---|---:|
| 1 | `scenes.js` | 4,840,989 B（4.62 MiB） |
| 2 | `pano.js` | 4,321,251 B（4.12 MiB） |
| 3 | `shijing.js` | 3,397,069 B（3.24 MiB） |
| 4 | `walk.js` | 2,989,640 B（2.85 MiB） |
| 5 | `viewer.js` | 2,942,702 B（2.81 MiB） |
| 6 | `assets/scenes/keyart-v3-a.png` | 2,166,315 B（2.07 MiB） |
| 7 | `assets/scenes/keyart-v3-b.png` | 2,155,462 B（2.06 MiB） |
| 8 | `assets/scenes/keyart-v3-c.png` | 2,120,519 B（2.02 MiB） |
| 9 | `secret-realm.js` | 1,751,957 B（1.67 MiB） |
| 10 | `assets/scenes/zhen-v3.png` | 1,570,020 B（1.50 MiB） |

> 基线 `.png` 的 24 个文件中，15 张 `assets/scenes/*.png`（含 keyart-a/b/c、各场景 v3）是源绘稿，**运行时代码/页面只引用同名 `.jpg` 与 `resp/*.jpg|webp`**；在 `dist` 前端文本中全文检索无任何引用（已核验 `src/*.html`/`src/*.js`/`public` 也无引用，只有 docs 与 H-03 产物清单提及）。

### 3.2 改后：按目录与按类型

**按目录（改后 151 文件 / 34,277,567 B = 32.69 MiB）**

| 目录 | 文件数 | 大小 |
|---|---:|---:|
| `(根目录：*.js / *.html / *.css)` | 33 | 19.23 MiB |
| `assets/scenes` | 76 | 8.21 MiB |
| `assets/endings` | 8 | 2.43 MiB |
| `assets/fonts` | 2 | 1.43 MiB |
| `assets/npc` | 24 | 0.72 MiB |
| `assets/textures` | 4 | 0.36 MiB |
| `assets/`（根级 3 文件） | 3 | 0.28 MiB |
| `assets/voice` | 1 | 0.03 MiB |

**按类型（改后）**

| 类型 | 文件数 | 大小 |
|---|---:|---:|
| `.js` | 20 | 18.22 MB（17.37 MiB） |
| `.jpg` | 96 | 11.73 MB（11.19 MiB） |
| `.html` | 13 | 2.02 MB（1.93 MiB） |
| `.woff2` | 1 | 1.50 MB（1.43 MiB） |
| `.webp` | 8 | 0.49 MB（0.46 MiB） |
| `.png` | 9 | 238,819 B（0.23 MiB，剩余为 h04r 图标） |
| `.css` | 2 | 48,982 B |
| `.mp3` | 1 | 31,077 B |
| `.txt` | 1 | 4,350 B |

**改后 Top10 大文件**

| # | 文件 | 大小 |
|---:|---|---:|
| 1 | `scenes.js` | 2,588,413 B（2.47 MiB） |
| 2 | `shijing.js` | 2,280,593 B（2.17 MiB） |
| 3 | `pano.js` | 2,275,868 B（2.17 MiB） |
| 4 | `walk.js` | 1,957,894 B（1.87 MiB） |
| 5 | `viewer.js` | 1,933,470 B（1.84 MiB） |
| 6 | `assets/fonts/NotoSerifSC-subset.woff2` | 1,497,964 B（1.43 MiB） |
| 7 | `transcoder-worker.js` | 1,497,001 B（1.43 MiB） |
| 8 | `dungeon.html` | 1,472,953 B（1.40 MiB） |
| 9 | `pfx-lite.js` | 1,143,335 B（1.09 MiB） |
| 10 | `secret-realm.js` | 972,817 B（0.93 MiB） |

完整清单/每文件字节见 `deliver/K-14/dist-inventory-baseline.json` 与 `deliver/K-14/dist-inventory-after.json`。

### 3.3 可行的分包/压缩方案（按当前剩余大件，不依赖 CDN）

1. **把 3DGS 体验页从默认可玩包拆出（最大余量，约 -5.97 MB）**：`walk.js` 1.96 MB + `viewer.js` 1.93 MB + `transcoder-worker.js` 1.50 MB + `model.js` 0.58 MB 只服务 `viewer.html` / `walk.html` / `model.html` 三个 3DGS 调试/体验页，不属于标题、2D 主体、后山、云游、剑狱的必需入口，发布脚本也未同步到 `dist-share`。可改为 `build:viewer` 按需产出、不进默认可玩包；默认 `dist` 可降到约 **28.3 MB（-17.4%）**。
2. **场景数据按年龄/幕次拆 chunk（首屏 bundle 余量）**：当前 `scenes.js` 2.59 MB 中同步打进 `src/data_events_ext*.js`（14 文件 600,618 B）+ `data_ledger_ext*.js`（25 文件 323,578 B）+ `data_mind_ext*.js`（9 文件 162,130 B），合计 **1,086,326 B 源码**的后期内容。把后期 ext 数据按 `act/age` 动态 `import()` 拆 2–3 个 chunk，首屏只保留 base+早期数据，预计首屏 `scenes.js` 可再降约 0.7–1.0 MB（需改 `life.js` 读取方式，单开卡）。
3. **3D 页共享 three 分块**：`shijing.js`（2.28 MB）与 `yujian.js`（641 KB）各自打包了一份 three.js 子集；可将两入口用 esbuild 多入口 `splitting:true` 输出共享 `three-*.js` chunk，并把页面入口改为 module，避免同一用户从后山进云游时重复下载/解析 three（预计省 300–500 KB，需以实测为准）。
4. **静态文本压缩**：`dungeon.html` 1.47 MB、`scenes.js` 2.59 MB、`shijing.js` 2.28 MB 在文本层可直接 gzip/brotli（实测 gzip-6：`dungeon.html` 40.3% → 593,811 B；`scenes.js` 35.4% → 917,589 B；`shijing.js` 33.2% → 756,935 B；`pfx-lite.js` 40.5% → 463,388 B）。在静态服务器/Cloudflare Pages 默认压缩之外，可把 `dist` 内文本预压缩为 `.gz/.br`（零 CDN 依赖）；字体 woff2 已压缩（gzip 100%），不要再压。
5. **标题页字体再拆子集**：`NotoSerifSC-subset.woff2` 1.50 MB 同时阻塞标题页与后山首屏；可为标题/弹窗固定文案生成 50–150 KB 小号子集先加载，正文/大面板再异步切全量子集（或按页生成两个子集），可把标题页首屏传输从 1.73 MiB 再降约 1.3 MB；需确认字形覆盖后改 `fonts.js`，本轮未动。
6. **剩余图片优化**：`.jpg` 11.19 MB（96 文件）里 `assets/endings/*` 8 图 2.43 MB、1920 场景 jpg 约 3–4 MB；原图可批量转 WebP/AVIF（质量 80–82）+ 保留 JPG fallback，运行时图片体积预计 -50~60%；每场景已按 640/960/1280/1440 `srcset` 选档，无首屏整包拉图。

---

## 4. 已落地的 4 项真实优化与量化收益

### 优化 1：dist 生产 bundle 压缩（utf8 + keepNames）
- 改文件：`scripts/build-viewer-test.mjs`、`build-shijing.mjs`、`build-yujian.mjs`、`build-petal2d.mjs`、`build-abyss.mjs`、`build-backhill.mjs`、`build-secret-realm.mjs`。
- 收益（逐文件）：
  - `scenes.js` 4,840,989 → **2,588,413 B（-46.5%）**
  - `pano.js` 4,321,251 → **2,275,868 B（-47.3%）**
  - `shijing.js` 3,397,069 → **2,280,593 B（-32.9%）**
  - `walk.js` 2,989,640 → **1,957,894 B（-34.5%）**
  - `viewer.js` 2,942,702 → **1,933,470 B（-34.3%）**
  - `model.js` 1,006,327 → **578,855 B（-42.5%）**
  - `abyss.js` 1,536,638 → **866,292 B（-43.6%）**
  - `backhill.js` 1,538,284 → **860,348 B（-44.1%）**
  - `secret-realm.js` 1,751,957 → **972,817 B（-44.5%）**
  - **JS 总量 28,229,823 → 18,215,522 B（-10,014,301 B / -35.5%）**
- 关键点：使用 `charset:'utf8'` 避免中文被转成 `\uXXXX` 反而膨胀；`keepNames:true` 保留 `playSwordReveal` / `memoryDebtHtml` / `ledgerMood` 等标识符，保证 `release-check` 的 12 项「构建含 xxx」检查继续通过。

### 优化 2：剪掉 dist 内 15 张未引用源绘稿 PNG
- 改文件：`scripts/prune-dist.mjs`（新增）、`scripts/build-viewer-test.mjs`、`package.json`、`scripts/publish.sh`。
- 规则：遍历 dist 内 `.html/.js/.css/.json`，只有文件名完全无引用才删除；源文件保留 `public/assets/scenes/`，不改素材授权/源稿。
- 收益：**删除 15 个文件 / 22,413,620 B（21.38 MiB）**；PNG 总量 22,652,439 → 238,819 B（-98.9%）；`assets/scenes` 29.59 → 8.21 MiB；`dist` 总体积 **-32.43 MB（与 JS 压缩合计，-48.6%）**。

### 优化 3：页面存在性探测流式化 + 延后（首屏减负）
- 改文件：`src/scenes.js`（§8178–8224 区域）。
- 问题：`/scenes.html` 启动时对 `shijing.html` / `abyss.html` / `dungeon.html` / `petal2d.html` 全量 `fetch().text()` 认标题，其中 `dungeon.html` 1,472,953 B，合计首屏多拉约 **1.59 MB**。
- 改法：`probeHtmlHead()` 读到响应首个 chunk 后立即 `reader.cancel()`，只对前块解文本匹配标题（标题都在 `<head>` 首 KB 内）；用 `afterFirstPaint()` 把 4 个探测放到 `load` 后的 `requestIdleCallback`（兜底 `setTimeout 600ms`）。
- 收益：`/scenes` 首屏传输 **6.37 MiB → 2.70 MiB（-57.6%）**，其中探测从约 1.59 MB 降为可忽略（响应流读取后即取消）；`/scenes` 可交互 **235 → 144 ms（-38.7%）**，DCL 213 → 128 ms。
- 离线安全：探测仍带 `.catch(() => false)`，且 `cache` 可命中 SW 缓存；断网实测 `scenes` 首屏仍 `window.__scene` 就绪、0 uncaught。

### 优化 4：按需加载立绘（去掉启动后 1.2 s 预取 30 张非首屏图）
- 改文件：`src/scenes.js`（删除 `preloadEventArt()` 及 `setTimeout(...,1200)`；保留事件卡打开时的 `preloadArt(card.art)`）。
- 问题：每次进入 `/scenes` 后 1.2 s 无条件预取最多 30 张事件/主线立绘，抢带宽且离线必 404；与「已知断网还有 20 张非首屏图取不到」直接对应。
- 收益：断网 `/scenes` 失败图片请求 **20 → 3（-17 张 / -85%）**；在线启动 1.2 s 后不再产生这批非首屏图片请求（事件卡出现时才加载当前立绘，缺图仍走既有占位）。断网三入口（标题/后山/云游）逐项不变。

---

## 5. 验收与证据

### 5.1 三项对照表（首屏 / 包体 / 文件数）

| 指标 | 改前（8f0f71f） | 改后（deliver/K-14） | 变化 |
|---|---:|---:|---:|
| `/scenes` 冷启可交互（7 次中位） | 235 ms | **144 ms** | **-38.7%** |
| `/scenes` 首屏传输 | 6.37 MiB | **2.70 MiB** | **-57.6%** |
| `/shijing` 首屏传输 | 4.76 MiB | **3.70 MiB** | **-22.3%** |
| `dist` 总大小 | 66,705,488 B（63.62 MiB） | **34,277,567 B（32.69 MiB）** | **-32,427,921 B（-48.6%）** |
| `dist` 文件数 | 166 | **151** | **-15** |
| `dist` JS 文件体积 | 28,229,823 B | **18,215,522 B** | **-10,014,301 B（-35.5%）** |
| `dist` PNG 文件体积 | 22,652,439 B | **238,819 B** | **-22,413,620 B（-98.9%）** |

### 5.2 门禁（全保持）

| 检查 | 结果 | 证据 |
|---|---|---|
| `npx vite build` | exit 0；14 modules | `deliver/K-14/logs/build-and-release.log` |
| `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all` | exit 0（各子构建全产出；`prune-dist` 清理 15 个 PNG） | 同上 |
| `npm run release:check` | **33 PASS / 0 FAIL**，exit 0 | 同上（`PASS` 计数 33、`全部通过`） |
| `node scripts/validate-content.mjs` | **ERROR 0 / WARN 2**，exit 0 | `deliver/K-14/logs/gates.log` |
| `node scripts/test-save.mjs` | **15 PASS / 0 FAIL** | 同上 |
| `node scripts/test-first-hour.mjs` | **PASS 88 · FAIL 0 · WARN 1**（既有 Ⅲ-7 陈执事记忆点） | 同上 |
| 断网三入口（标题/后山/云游） | 基线/改后均：标题 2 已知失败（`intro-a-poster.jpg` 与 hashed `gate-lite`）、后山 0/0、云游 0/0，0 uncaught，标题/就绪/canvas 正常 | `deliver/K-14/offline-baseline.json` / `offline-after.json` |
| 断网 `scenes`（附带观察） | 失败请求 **20 → 3** | 同上 |
| 语法 | `node --check src/scenes.js` 等通过 | 执行记录 |

断网复跑命令：`node scripts/offline-check-k14.mjs --json`（基线加 `--dist /tmp/lx-baseline/dist`）。

### 5.3 玩家可见（对应 DISPATCH §2）

K-14/K-16 是性能与包体收口卡，不新增玩法内容；对应的玩家可见面是 V1 首屏/场景切换更轻、V2 后山/云游离线入口与标题页保持可用，以及事件卡立绘仍在卡面出现（只是不再后台预取 30 张非首屏图）。无破图、无新 console error、无入口退化。

---

## 6. 未做 / 限制

- 测量为本机本地静态服务 + 无头 Chrome（SwiftShader 软渲染）口径，未做真实公网 RTT/带宽限速与真机 GPU 帧率测量；3D 入口耗时绝对值偏保守，但改前/改后同环境可比。
- 克隆缺字体/BGM/视频/点云/部分立绘属任务已知预期；本报告只对实际存在的 dist 文件做预算与优化，未把缺失素材计入。
- 源绘稿 PNG 保留在 `public/assets/scenes/`（供 lead 完整工作区与后续再导出），只是不再进 `dist`；`publish.sh` 已同步跳过并在旧 `dist-share` 中清理。
- 根目录 `abyss.js` / `shijing.js` / `yujian.js` / `walk.js` / `petal2d.js` / `secret-realm.bundle.js` 是构建脚本生成的本地调试产物，未纳入提交（与基线一致；`release-check` 的 `yujian.js 存在` 在构建后成立）。
- 未来拆分方案（§3.3）中「3DGS 体验页出包、scene 数据按年龄拆 chunk、three 共享 chunk、字体子集」需要改玩法/构建结构，按要求未在本卡内实施，留作后续卡片。
- 未跑 `publish.sh`、未部署；403 未发生。

---

## 7. `ls-remote` 证据

本地提交：`bb866390319cecd35b9005dfa83e7cb77e4eafff`
推送结果：`[new branch] HEAD -> deliver/K-14`（成功，无 403）

```
$ git ls-remote origin refs/heads/deliver/K-14
bb866390319cecd35b9005dfa83e7cb77e4eafff	refs/heads/deliver/K-14
```

（本报告作为后续 docs 提交位于该代码提交之上。）
