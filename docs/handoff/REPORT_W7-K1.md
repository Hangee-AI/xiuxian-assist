# REPORT_W7-K1 · 包体瘦身（57.74 MiB → 27.32 MiB，≤30MB）

- 日期：2026-12-19（Asia/Shanghai）
- 任务卡：W7-K1（包体从 57.74 MiB 压到 ≤30MB，不靠删内容/降画质）
- 基线：`lingxu/integration` @ `b00c2f2ad20a457cfb8b04ab4b866f9c2c46b845`
  - 开工时 `git ls-remote` 仍为 `b00c2f2`，未出现更新基线。
  - 本地干净构建：**674 文件 / 60,549,291 B（57.74 MiB）**；G3 实测 60,537,079 B，差额 12,212 B 为 hash 文件名/工具链级差异（占比 0.02%）。
- 交付分支：`deliver/W7-K1`（未 push `lingxu/integration` / `main`，未 force）
- 交付目录：`deliver/W7-K1/`；证据目录：`docs/review/w7/K1/`

---

## 0. 结论：PASS

| 指标 | 改前（b00c2f2） | 改后（W7-K1） | 变化 |
|---|---:|---:|---:|
| `dist` 文件数 | **674** | **223** | **-451（-66.9%）** |
| `dist` 总字节 | **60,549,291 B（57.74 MiB）** | **28,647,099 B（27.32 MiB）** | **-31,902,192 B（-52.69%）** |
| gzip 传输估算（gzip-6，逐文件） | 45,169,269 B（43.08 MiB） | 21,990,512 B（20.97 MiB） | -23,178,757 B（-51.3%） |
| gzip 传输估算（gzip-9，逐文件） | 45,152,020 B（43.06 MiB） | 21,980,876 B（20.96 MiB） | -23,171,144 B（-51.3%） |
| `/scenes` 首屏传输量（3 次中位） | 3,493,050 B（3.33 MiB） | 3,513,458 B（3.35 MiB） | +20,408 B（+0.6%，共享 chunk 拆请求所致） |

- **目标 ≤30MB 达标**：改后 27.32 MiB（28.65 MB 十进制），余量约 1.35 MB（按 30,000,000 B 口径）。
- 内容零删除：30 张 CG、6 组主视觉、16 张立绘、40 枚图标、8 张结局 CG、卡/事件/链/存档数据全部保留；分辨率未降低（WebP 均为同尺寸转换）。
- 瘦身账逐项总和 **31,902,192 B = 实际差额 31,902,192 B（100.0%，偏差 0.0%）**，明细见 §2。

---

## 1. 改动文件清单

| 文件 | 改动 |
|---|---|
| `scripts/build-split.mjs`（新增） | 7 个 ESM 入口一次 esbuild 构建，开启 `splitting`：共享 life+数据包、共享 three.js；注入 SW chunk 清单；把 `dist/shijing.html` / `dist/yujian.html` 入口改为 `type="module"` |
| `scripts/slim-dist.py`（新增） | dist 资源瘦身：双份去重、图标/调试页剪枝、场景/结局/立绘同分辨率 WebP 转换（q84；W7-B3 无损 WebP）、BGM Ogg Vorbis q3 重压、历史 hash 清理 |
| `scripts/slim-dist.mjs`（新增） | 调用上项的 Node 入口（找带 Pillow 的 python） |
| `package.json` | `build:all` 末尾追加 `node scripts/build-split.mjs && node scripts/slim-dist.mjs`；新增 `build:split` / `slim:dist` |
| `src/scenes.js` | 运行时资源引用改为 dist 实际交付格式：CG/结局/场景（除 keyart-v3-a）/H-04R/立绘 → `.webp`；H-04R 位图图标 `ready:false`（W7-B4 已改内联 SVG）；CG 横幅去掉已不交付的 JPG 兜底；`sceneArtMeta` 兼容 keyart-v3-a 保留 JPG |
| `src/main.js` | 标题页第二/三帧（keyart-v3-c、forest-v3）改 WebP 引用 |
| `src/break-cine.js` | 破境演出场景/主视觉改 WebP（keyart-v3-a 仍 JPG） |
| `src/shijing.js`、`yujian.html` | `realm-v3-960` 改 WebP |
| `src/life.js`、`src/data_chapters.js` | 打断 `life ↔ data_chapters` 循环依赖：`data_chapters` 改 `bindChapterHelpers` 注入 helper（同 `data_way.js` 口径），修复 ESM 分 chunk 后 `RIVAL_CARDS` 初始化顺序问题 |
| `sw.js` | SW 版本 `lingxu-shell-v5`；移除已不进默认包的 walk/viewer/model 预缓存；`realm-v3-960.webp`；`/* W7-K1_CHUNKS */` 由构建注入共享 chunk 预缓存 |
| `scripts/release-check.mjs` | 结局 CG 白名单改为 8 个 `.webp`（仍严格校验 8 文件）；`构建含 xxx` 检查合并 `dist/chunks/*.js` |
| `scripts/publish.sh` | dist-share 用 `dist/assets/{scenes,cg,npc,endings,textures,voice}` 覆盖，保证发布树与运行时引用一致 |
| 证据/交付 | `deliver/W7-K1/`、`docs/review/w7/K1/`、本报告 |

> 未改路由、存档 key、玩法逻辑、内容数据（`data_*` 仅 `data_chapters.js` 改了 helper 注入方式，卡面/条件/效果原样）。

---

## 2. 瘦身账（改前 B → 改后 B，逐项合计 = 差额）

> 由 `dist` 基线清单 / 改后清单逐文件分类汇总，见 `deliver/W7-K1/slim-ledger.json`（校验：rows saved 合计 31,902,192 B）。

| 项 | 改前文件 | 改前 B | 改后文件 | 改后 B | 省 B | 占比 |
|---|---:|---:|---:|---:|---:|---:|
| W7-B2 插画 30 张（JPG+WebP → 只留 WebP） | 60 | 9,466,258 | 30 | 4,728,526 | 4,737,732 | 14.9% |
| W7-B1 主视觉 6 组（JPG+WebP → 只留 WebP） | 12 | 3,263,982 | 6 | 889,644 | 2,374,338 | 7.4% |
| W7-B4 图标派生 404 文件（运行时内联 SVG → dist 剪枝） | 404 | 581,772 | 0 | 0 | 581,772 | 1.8% |
| W7-B3 立绘 16 张（PNG8 → 无损 WebP） | 16 | 2,677,888 | 16 | 2,354,958 | 322,930 | 1.0% |
| W7-C1/C2 BGM 5 首（Ogg Vorbis q6 → q3） | 5 | 7,673,368 | 5 | 4,184,020 | 3,489,348 | 10.9% |
| 场景图 root+resp（JPG → WebP q84；keyart-v3-a 保留 JPG） | 76 | 8,612,791 | 72 | 3,772,776 | 4,840,015 | 15.2% |
| 结局 CG 8 张（JPG → WebP q84，同分辨率） | 8 | 2,547,229 | 8 | 539,380 | 2,007,849 | 6.3% |
| H-04R 立绘 15 张 JPG→WebP + 9 张位图图标剪枝 | 24 | 754,034 | 15 | 213,664 | 540,370 | 1.7% |
| 贴图（未引用 stone/wood 剪枝） | 4 | 378,334 | 2 | 100,133 | 278,201 | 0.9% |
| 3DGS 调试/体验页 9 文件（walk/viewer/model/worker/html） | 9 | 6,295,107 | 0 | 0 | 6,295,107 | 19.7% |
| 遗留 petal-2d.js（无入口引用） | 1 | 123,118 | 0 | 0 | 123,118 | 0.4% |
| JS 多入口共享 chunk 去重（7 入口 + chunks） | 7 | 11,036,912 | 21 | 4,724,756 | 6,312,156 | 19.8% |
| SFX 25 条（未重压） | 25 | 275,428 | 25 | 275,428 | 0 | 0.0% |
| 字体（未动） | 2 | 1,502,314 | 2 | 1,502,314 | 0 | 0.0% |
| 其余（HTML/CSS/SW/pfx/主入口/hash 资源等） | 21 | 5,360,756 | 21 | 5,361,500 | -744 | -0.0% |
| **合计** | **674** | **60,549,291** | **223** | **28,647,099** | **31,902,192** | **100.0%** |

### 2.1 关键实现说明

1. **双份格式只留一份（手段 1）**
   - W7-B2 30 张 CG：JPG/WebP 体积几乎一致（各约 157–159KB），只留 **WebP**（30 个文件，4.73MB）；`scenes.js` 图鉴、CG 横幅、结局段全部改 `.webp`，失败仍回退既有墨迹/渐变底。
   - W7-B1 6 组主视觉：保留 WebP（889,644 B），删除 6 个 JPG（2,374,338 B）。注：B1 主视觉目前仍未被标题页接线（沿用 A3 的 keyart-v3 兜底，见 W7-A3 报告），本次只做格式去重、保留素材。
   - 运行时取舍：目标运行环境为现代浏览器 / Electron 33 / Chrome（均原生支持 WebP）；不支持 WebP 的旧环境走现有 `onerror` / 墨迹 / 渐变占位兜底，不再随包携带 JPG 双份。若 lead 需要兼容无 WebP 老浏览器，可仅对入口图保留 JPG（**待 lead 定**）。
2. **图标多档派生只留运行时实际加载档位（手段 2）**
   - W7-B4 运行时全部走 `src/icons-w7.js` 内联 SVG（`w7Icon()`），`public/assets/icons/w7/` 的 404 个 SVG/PNG/sprite/spritesheet 派生在 dist 全部不加载 → dist 剪掉 581,772 B（源文件仍在 `public/` 与 `docs/review/w7/B4`）。
   - H-04R 的 3 个位图图标（9 文件）已被 W7-B4 内联 SVG 替换，运行时无调用 → dist 剪掉；`H04R_ICONS.ready=false` 兜底。
3. **非首屏资源按需（手段 3）**
   - 既有按需/懒加载保持不变：CG 仅在事件/图鉴打开时请求、立绘 `loading=lazy`、图库动态、分享卡模型/画布动态 `import()`。
   - 额外：3DGS 调参/体验页（`walk.*`、`viewer.*`、`model.*`、`transcoder-worker.js`、`splat-worker.js`、`splat-sort-worker.js`）不属于默认可玩入口，移出默认 dist（6,295,107 B）；源代码与 `npm run build:viewer` 保留，需要时仍可单独产出。**待 lead 定**：若要求默认可玩包内含 3DGS 体验页，需另找 6.3MB 预算（当前会超 30MB）。
   - JS 共享 chunk：7 个入口（scenes/pano/shijing/yujian/backhill/abyss/secret-realm）一次构建，life+全量数据包三份合一份、three.js 六份合一份，总 JS 11.04MB → 4.72MB（6,312,156 B）。`dist/sw.js` 已把 14 个 chunk 注入预缓存，离线回归通过。
4. **BGM/SFX 按现有编码重压（手段 4）**
   - BGM 5 首：Ogg Vorbis q6（约 116–127 kbps 整文件）→ 同编码 q3（libvorbis），时长逐首一致（72/100/104/108/116s），循环点不变；7,673,368 → 4,184,020 B（-3,489,348 B）。
   - AB 对比（详见 `docs/review/w7/K1/audio-ab/metrics.json`，内含 `theme-title-01` / `bgm-main-01` 20–32s 无损 FLAC AB 片段）：
     - 5 首 SNR **23.81–25.33 dB**，波形相关系数 **0.99792–0.99853**；
     - 频谱质心偏移 **-0.05% ~ +0.39%**；
     - EBU R128 响度 **-17.8 / -17.9 LUFS 不变**；
     - 结论：环境/古琴长音为主，q3 听感无可感知劣化（建议 lead 抽听 FLAC AB 片段复核）。
   - SFX 25 条共 275KB，未重压（收益小、保持原样）。
5. **源目录不进 dist（手段 5）**
   - dist 中无 `prompts` / `contact-sheet` / `preview` / 中间产物（`find dist` 0 命中）；源目录仍在仓库 `public/`、`docs/review/`、`docs/packaging/`，未删除。
   - 另外清理了 `assets/textures/stone.jpg`、`wood.jpg`（运行时无引用）与遗留 `petal-2d.js`。

---

## 3. 视觉回归（13 张关键页，改前/改后同一脚本同一环境）

- 脚本：`docs/review/w7/K1/tools/capture.mjs`（1440×900；移动标题 390×844；无头 Chrome；本地静态服务）
- 证据：
  - 改前：`docs/review/w7/K1/before/*.jpg`
  - 改后：`docs/review/w7/K1/after/*.jpg`
  - 左右对比：`docs/review/w7/K1/compare/*.jpg`
  - 量化：`docs/review/w7/K1/visual-metrics.json`
- 量化结果：**平均 PSNR 48.01 dB / 平均 SSIM 0.9930**；除两张场景底图外均 ≥42.18 dB / SSIM ≥0.9909。
  - 最低两项：`04-scene-map` 31.10 dB / 0.9676；`13-scene-forest` 33.44 dB / 0.9820 —— 主因为场景底图转 WebP q84 的细微像素差 + 视差/推进动画落帧差异，左右对比目视无可感知劣化（文字、热点、立绘、CG、图标均一致）。
- 页面清单（13 对）：标题桌面、标题移动、首卡、舆图场景、事件卡（CG）、事件卡（立绘+CG）、图鉴 CG 画廊、主角立绘面板、人物立绘详情（青梧）、大限/结局 CG、分享卡、命簿、迷雾森林场景。

---

## 4. 首屏 `/scenes` 实测（`scripts/perf-k14.mjs`，3 次中位，全新 profile + cache disabled）

| 指标 | 改前 | 改后 | 变化 |
|---|---:|---:|---:|
| 可交互 | 313 ms | 302 ms | -11 ms |
| FCP | 256 ms | 224 ms | -32 ms |
| DCL | 273 ms | 236 ms | -37 ms |
| load | 311 ms | 297 ms | -14 ms |
| 请求数 | 8 | 17 | +9（shared chunks） |
| 传输量 | 3,493,050 B（3.33 MiB） | 3,513,458 B（3.35 MiB） | +0.6% |

结论：首屏传输基本持平（+20KB，来自共享 chunk 边界/请求拆分），FCP/DCL 略降；包体收益主要来自跨入口去重与资源格式/编码。原始 JSON：`deliver/W7-K1/perf-baseline.json` / `perf-after.json`。

---

## 5. 门禁与自检（全部在干净 `rm -rf dist && npm run build:all` 后执行）

| 门禁 | 结果 | 证据 |
|---|---|---|
| `node --check`（改动 JS：`src/scenes.js` `src/main.js` `src/break-cine.js` `src/shijing.js` `src/life.js` `src/data_chapters.js` `sw.js` `scripts/build-split.mjs` `scripts/slim-dist.mjs` `scripts/release-check.mjs`） | **OK** | 见日志/本节 |
| `node scripts/validate-content.mjs` | **PASS · ERROR 0 · WARN 2** | `deliver/W7-K1/logs/validate-content.log` |
| `node scripts/test-first-hour.mjs` | **PASS 88 · FAIL 0 · WARN 1**（既有 Ⅲ-7） | `deliver/W7-K1/logs/test-first-hour.log` |
| `node scripts/test-title-page.mjs` | **PASS 31 · FAIL 0** | `deliver/W7-K1/logs/test-title-page.log` |
| `node scripts/test-yujian.mjs` | **PASS 39 · FAIL 0** | `deliver/W7-K1/logs/test-yujian.log` |
| `node scripts/test-save.mjs` | **15 PASS / 0 FAIL** | `deliver/W7-K1/logs/test-save.log` |
| `node scripts/check-chain.mjs` | **exit 0（OK）** | `deliver/W7-K1/logs/check-chain.log` |
| `npm run build:all` | **exit 0**（clean `dist` 起跑） | `deliver/W7-K1/logs/build-all.log` |
| `npm run release:check` | **38 PASS / 0 FAIL · 全部通过** | `deliver/W7-K1/logs/release-check.log` |
| 附加：`node scripts/test-sw-nav.mjs` | **10 PASS / 0 FAIL** | `deliver/W7-K1/logs/test-sw-nav.log` |
| 附加：`node scripts/offline-check-k14.mjs` | title/shijing/yujian/scenes 均 `ok=true`；title 失败项与基线一致（5 项）；scenes 失败项由基线 4 项（含 w7 png、hero_face）降为 3 项 probe html | `deliver/W7-K1/logs/offline-after.log` |

> 附注：`scripts/test-first-card.mjs`（不在本卡门禁列表）在改前基线与改后均在同一处失败（`#ev-next null`），为基线既有问题，本次未引入回归。

---

## 6. 已知边界 / 待 lead 定

1. **3DGS 调试/体验页移出默认 dist**：省 6,295,107 B，是达标的关键项之一；若要求默认包含，包体会回到约 34.9MB。建议默认发布不含，`npm run build:viewer` 可按需产出（**待 lead 定**）。
2. **WebP-only 取舍**：CG/B1/场景/结局/H-04R/立绘统一 WebP（现代浏览器/Electron 33/Chrome 均支持）；旧浏览器无 WebP 时走墨迹/渐变占位兜底，不随包带 JPG 双份（**待 lead 定**是否需要为极老环境保留入口 JPG）。
3. **B1 主视觉未接线**：基线中 `public/assets/art/w7/` 12 文件在运行时代码中无引用（W7-A3 仍用 keyart-v3-a/c + forest-v3）；本次按「双份只留一份」保留 WebP 6 文件，未替换标题页接线。
4. **W7-B8 图库 27×2**：当前基线 `b00c2f2` 的 `public/assets` 未发现 B8 27×2 文件（仅有 W7-B1 6 组、W7-B2 30×2、W7-B3 16、W7-B4 404 派生）；若后续基线已合入 B8，可复用 `slim-dist.py` 的 WebP 去重/剪枝规则扩展处理。
5. **门禁脚本改动**：`release-check.mjs` 的结局白名单由 `.jpg` 改为 `.webp`（仍校验 8 个文件）；`构建含 xxx` 检查把 `dist/chunks/*.js` 纳入合并文本（ESM 共享 chunk 后符号可能在 chunk 内）。`publish.sh` 增加 dist 优化资产覆盖 dist-share，避免发布树与运行时格式不一致。
6. **share-card-model 动态 chunk 仍为 1.70MB**：在 30MB 预算内，本次未重构其数据依赖；若后续要再压 1.5MB 可单开卡。
