# REPORT_A-26 · 发布回归矩阵（只报不改）

- 日期：2026-12-18（Asia/Shanghai）
- 仓库：`https://github.com/Hangee-AI/xiuxian-assist.git`
- 基线：`lingxu/integration` @ `cea59fd`（`git rev-parse HEAD` = `cea59fdb53f0b70180718a0b3bff15a9025bb309`）
- 交付分支：`deliver/A-26`（A-26 / A-27 / A-28 同一分支，报告分文件）
- 范围：桌面 1440 / 窄屏 390 / 768；Chromium 157 + Firefox 151；断网 SW；0.2.1 → 0.3.0 旧档迁移；云游 / 后山 / 剑狱 / 主游戏四入口互跳
- 纪律：**`src/` 一行未改**；只新增审计脚本、夹具、原始输出、截图与报告
- 环境：Linux 容器 + Node v22.23.4；`dist/` 由本机 `npm run build:all` 生成（151 文件 / 34,376,233 B = 32.78 MiB）；本地静态服务 `cache-control: no-store`；Chromium 用系统 `/opt/google/chrome/chrome` 157.0.8103.38（headless，`--use-gl=swiftshader`），Firefox 用 Playwright 1.61 自带 Firefox 151.0

---

## 0. 结论：PASS（0 P0 / 0 P1；3 条 P2 + 1 条行为观察）

1. **视口 × 浏览器矩阵**：28 条记录全部 `ready=true`、`pageerror=0`、`scrollWidth-innerWidth=0`；除 Firefox 下一条与 SW 探针相关的 `NS_BASE_STREAM_CLOSED`（P2-2）外，无未预期请求失败；缺件 404 全部属于 clone 预期缺素材（DISPATCH §1.2）。
2. **断网 SW**：Chromium / Firefox 均安装 `lingxu-shell-v3`（缓存 38 条，含标题/主游戏/云游/后山/剑狱/全景页），Playwright 断网后五入口全部可进；`pageerror=0`。
3. **旧档迁移（0.2.1 → 0.3.0）**：用 0.2.1 真实代码（`8f74ccc`）生成的存档夹具（24 岁、女、水灵根、14 处旧字段 + 未知字段 `legacyMarker`）在 Chromium / Firefox 均正常读入：年份/姓名/性别/出身/灵石/道行/灵根/账本/编年史/未知字段全部保留，新字段（`heartDemonQ` / `alchemy` / `shijing` / 命格 / 斗法）由 `ensure` 补齐；旧 `lingxu.codex.v1` 打开百册后升到 v2；旧 `lingxu.yujian.v1` 保留；刷新后稳定。
4. **四入口互跳**：标题 ↔ 云游 / 标题 ↔ 后山 / 舆图热点 ↔ 云游 / 更多抽屉 ↔ 后山 / 更多抽屉 ↔ 云游 / `?panel=realm` ↔ 云游（回原面板）/ 舆图 → 秘境面板 → 云游 → 回舆图 / 标题 → 说明 → 剑狱 → 回标题 / 云游落地 CG → 后山 / 云游落地 CG → 回主游戏奖励浮层 / 标题启航 → 首局身份层 全部实测通过；剑狱 iframe 入口因 P2-1 探针偶发误判，在 §3.5 单列复验通过。
5. **基线既有修复核对**：`test-endings` 99 PASS / 0 FAIL（12 结局实卡可达）；40 世模拟 12 类中 11 类出现、单一最高 20%（bound 8/40，仍 ≤60%；「出」0/40，见 §6 说明）；`test-save` 15 PASS、`test-yujian` 39 PASS、`validate-content` ERROR 0 / WARN 2、`test-economy` 10 PASS、L-02 授权台账校验通过、dist 32.78 MiB；均未把已合入项误报为问题。

---

## 1. 浏览器 × 视口矩阵

复跑脚本：`docs/handoff/A-26/audit-a26.py --section matrix`；原始数据：`docs/handoff/A-26/raw/matrix.json`；截图：`docs/review/A-26/matrix-*.png`（23 张）。

覆盖说明：
- Chromium：3 视口（1440×900 / 390×844(mobile+touch) / 768×1024）× 6 页（标题 / 舆图 / 云游 / 后山 / 剑狱 / 山门全景）。
- Firefox：3 视口 × 标题 / 舆图；1440×900 另覆盖云游 / 后山 / 剑狱 / 山门全景（即两浏览器各覆盖 ≥1 次全部页面，且 3 视口均有记录）。

| 引擎 | 视口 | 页面 | ready | 耗时(ms) | 横向溢出 | pageerror | console 404（预期缺件） | 未预期失败 |
|---|---|---|---:|---:|---:|---:|---:|---:|
| Chromium | 1440×900 | title | true | 199 | 0 | 0 | 1 | 0 |
| Chromium | 1440×900 | scenes | true | 432 | 0 | 0 | 1 | 0 |
| Chromium | 1440×900 | yujian | true | 25331 | 0 | 0 | 0 | 0 |
| Chromium | 1440×900 | shijing | true | 18831 | 0 | 0 | 0 | 0 |
| Chromium | 1440×900 | dungeon | true | 218 | 0 | 0 | 6 | 0 |
| Chromium | 1440×900 | panorama | true | 489 | 0 | 0 | 3 | 0 |
| Chromium | 390×844 | title | true | 107 | 0 | 0 | 1 | 0 |
| Chromium | 390×844 | scenes | true | 411 | 0 | 0 | 1 | 0 |
| Chromium | 390×844 | yujian | true | 7033 | 0 | 0 | 0 | 0 |
| Chromium | 390×844 | shijing | true | 4437 | 0 | 0 | 0 | 0 |
| Chromium | 390×844 | dungeon | true | 268 | 0 | 0 | 6 | 0 |
| Chromium | 390×844 | panorama | true | 302 | 0 | 0 | 3 | 0 |
| Chromium | 768×1024 | title | true | 129 | 0 | 0 | 1 | 0 |
| Chromium | 768×1024 | scenes | true | 434 | 0 | 0 | 1 | 0 |
| Chromium | 768×1024 | yujian | true | 16947 | 0 | 0 | 0 | 0 |
| Chromium | 768×1024 | shijing | true | 13890 | 0 | 0 | 0 | 0 |
| Chromium | 768×1024 | dungeon | true | 221 | 0 | 0 | 2 | 0 |
| Chromium | 768×1024 | panorama | true | 362 | 0 | 0 | 3 | 0 |
| Firefox | 1440×900 | title | true | 224 | 0 | 0 | 0 | 0 |
| Firefox | 1440×900 | scenes | true | 538 | 0 | 0 | 1 | **1**（`/dungeon.html NS_BASE_STREAM_CLOSED`，P2-2） |
| Firefox | 1440×900 | yujian | true | 4095 | 0 | 0 | 0 | 0 |
| Firefox | 1440×900 | shijing | true | 2351 | 0 | 0 | 0 | 0 |
| Firefox | 1440×900 | dungeon | true | 459 | 0 | 0 | 0 | 0 |
| Firefox | 1440×900 | panorama | true | 1051 | 0 | 0 | 0 | 0 |
| Firefox | 390×844 | title | true | 107 | 0 | 0 | 0 | 0 |
| Firefox | 390×844 | scenes | true | 535 | 0 | 0 | 1 | **1**（同上，P2-2） |
| Firefox | 768×1024 | title | true | 89 | 0 | 0 | 0 | 0 |
| Firefox | 768×1024 | scenes | true | 511 | 0 | 0 | 1 | **1**（同上，P2-2） |

关键落位抽查（来自 `matrix.json` 的 `detail`）：
- 标题 390：`title-version = v0.3.0 · 存档只留本机`；`启航` 334×54；`云游 · 御剑` 107×44；`后山秘境` 107×44。
- 舆图 390：`scene=map`、HUD 可见、底栏可见、13 个热点、`body.on-map`、无横向溢出。
- 云游 390：`ready=true`、`touchPad=flex`、`loadMs=1781`、`btn-map` 回址 `./scenes.html?scene=map`。
- 后山 390：`ready=true`、`scene=back`、`quality=mid`、5 个场景切换按钮、canvas 存在。
- 剑狱 1440/390/768：标题 `秘境 · 剑狱`、canvas 存在、`leaveDungeon()` 可用。
- 山门全景 1440/390/768：标题 `灵墟 · 山门`、canvas 存在。
- 预期缺件 404（不报 P0，DISPATCH §1.2）：`assets/video/intro-a-poster.jpg`、`assets/hero/hero_face.png`、`assets/pano/gate*.jpg`、`assets/dungeon/xianxia/manifest.json`（含 `/public` 双路径）、`assets/dungeon/cg/cg_prologue.*`、`assets/voice/bgm/*.mp3`。

> 耗时列包含 Playwright 软渲染下的页面操作/截图等待（云游/后山 3D 在软件 WebGL 下明显偏慢），**不作为性能指标**；性能数字见 `REPORT_A-28.md`。

---

## 2. 断网 SW

### 2.1 浏览器层断网（Playwright `context.set_offline(true)`，Chromium + Firefox）

原始数据：`docs/handoff/A-26/raw/offline-browser.json`；脚本：`docs/handoff/A-26/audit-a26.py --section offline`。

| 引擎 | SW ready | controller | 缓存键 / 条数 | 缓存含页面 | 断网 title | scenes | yujian | shijing | dungeon |
|---|---|---|---|---|---|---:|---:|---:|---:|---:|
| Chromium 157 | true | true | `lingxu-shell-v3` / 38 | index/scenes/shijing/yujian/dungeon/panorama 全 true | ok (1124ms) | ok (1408ms) | ok (25877ms) | ok (23369ms) | ok (1186ms) |
| Firefox 151 | true | true | `lingxu-shell-v3` / 38 | 同上全 true | ok (1124ms) | ok (1701ms) | ok (5477ms) | ok (4007ms) | ok (1399ms) |

- 两引擎断网五页均 `ready=true`、`pageerror=0`、`overflow=0`、标题/场景结构正常；console 仅 clone 缺件 404（Chromium 断网下 title/scenes/dungeon 各 1–3 条；Firefox console 0，但资源表仍有对应缺件 404）。
- Firefox 断网 dungeon 的 `httpFails` 为 6 条缺件（`dungeon/xianxia/manifest.json`、`cg_prologue.*` 及 `/public` 双路径）；属预期缺件，不影响页面可用。

### 2.2 现有 K-14 真断网脚本（socket destroy）复跑

命令：`node scripts/offline-check-k14.mjs --dist dist --browser /opt/google/chrome/chrome --json > docs/handoff/A-26/raw/offline-k14.json`（退出码 0）。
结果：SW `lingxu-shell-v3` ready，缓存 37 条，`/index.html /scenes.html /shijing.html /yujian.html /dungeon.html /backhill.html` 均在缓存；断网后 `title / shijing / yujian / scenes` 全部 `ok=true`、`uncaught=0`。
既有已知项（与 K-14 `offline-after.json` 完全一致，非本轮回归）：`title` 2 条失败（`/assets/video/intro-a-poster.jpg` 缺件 + `/assets/gate-lite-CvrmtZB1.webp` 未被 SW 预缓存，keyart 已缓存，标题仍可用）；`scenes` 3 条失败（`/assets/hero/hero_face.png` 缺件 + `/assets/scenes/resp/gate-v3-1440.jpg` + `/assets/scenes/gate.jpg` 未被预缓存）。本卡另跑的浏览器层断网（§2.1）已额外覆盖 `dungeon`，五入口全 ok。

---

## 3. 旧档迁移（0.2.1 → 0.3.0）

- 夹具：`docs/handoff/A-26/fixtures-save-021.json`，由基线 `8f74ccc`（0.2.1 发布提交）的 `src/life.js` 真实 `newLife/ensure` 生成，包含：24 岁、姓名「旧档甲」、女、市井出身、水灵根、灵石 17、悟 2、业 1、道行 42、3 行编年史、1 条未了账、2 张已见卡、1 位已见人物、修行路线 `sword`、未知顶层字段 `legacyMarker`；侧键附旧 `lingxu.settings.v1`（`textScale:"small"`、`highContrast:true`）、旧 `lingxu.codex.v1`（`v:1`）、旧 `lingxu.yujian.v1`（`v:1`，含 `gate_arch` 见闻）。
- 脚本/原始数据：`docs/handoff/A-26/audit-a26.py --section migration` → `docs/handoff/A-26/raw/migration.json`；截图 `docs/review/A-26/migration-021-title-1440.png`、`migration-021-scenes-map-1440.png`。

| 检查 | Chromium | Firefox |
|---|---|---|
| 标题页继续按钮可用 | `continueDisabled=false` | 同左 |
| 标题摘要 | `第 24 年 · 女 · 灵根 水灵根 · 寿元 80 · 账上 3 行` | 同左 |
| 版本 / 老设置折算 | `v0.3.0 · 存档只留本机`；`data-fs=standard`（由 `small` 折算）、`data-contrast=high` | 同左 |
| 主游戏读入：年份/姓名/性别/出身 | 24 / 旧档甲 / 女 / `market` | 同左 |
| 数值与账本保留 | 灵石 17、悟 2、业 1、道行 42、编年史 3 行、账本 1 条、已见 2、人物 1 | 同左 |
| 未知字段保留 | `legacyMarker="keep-me-0.2.1"` | 同左 |
| 0.3.0 新字段补齐 | `heartDemonQ` / `alchemy` / `shijing` / `fateCard` / `duel` 均为 true（`lifeKeys=120`） | 同左 |
| 旧百册面板 | `open=true`、文本长度 3057、含「百册/图鉴/结局」 | 同左 |
| 写回后持久化 | `saveVersion=2`、`codex.v=2`、`codex.cats` 为对象、`yujian.v=1` 且 `gate_arch=true` 保留、未知字段保留 | 同左 |
| 刷新再读 | 年份 24 / 旧档甲 / `legacyMarker` / 编年史 3 / `saveVersion=2` / `scene=map` 全部稳定 | 同左 |
| `pageerror` | 0 | 0 |
| 预期缺件 404 | 4 条（intro poster / hero_face / bgm-2） | 4 条 + 2 条 `probeHtmlHead` SW 请求失败（P2-2） |

> 说明：`codex.v` 从 1 升 2 发生在打开百册面板时（`migrateCodex`），`yujian.v` 旧值保留不冲突；`lingxu.settings.v1` 的旧 `textScale:"small"` 原值保留但按 `standard` 生效（与 K-28 兼容口径一致）。

---

## 4. 四入口互跳（云游 / 后山 / 剑狱 / 主游戏）

脚本：`docs/handoff/A-26/audit-a26.py --section nav`；原始：`docs/handoff/A-26/raw/nav.json`。

| # | 流程 | 结果 | 关键证据 |
|---:|---|---|---|
| 1 | 标题「云游 · 御剑」→ 云游 → 顶栏「回标题」 | PASS | `yujian.html?from=index`；`session.from=index`；回到 `index.html` |
| 2 | 标题「后山秘境」→ 后山 → 顶栏「回舆图」 | PASS | `shijing.html?from=index(#back)`；回 `scenes.html?scene=map` |
| 3 | 舆图热点「御剑云游」→ 云游 → 回舆图 | PASS | `from=scenes`；`session.return=/scenes.html?scene=map`；`btn-map` href 同址；回舆图 `scene=map` |
| 4 | 舆图「更多 → 后山秘境」→ 后山 → 回舆图 | PASS | `shijing.html?from=scenes` → `scenes.html?scene=map` |
| 5 | 舆图「更多 → 御剑云游」→ 云游 → 回舆图 | PASS | `yujian.html?from=more` → `scenes.html?scene=map` |
| 6 | `?panel=realm` 秘境面板 → 御剑云游 → 回原处 | PASS | `session.return=/scenes.html?panel=realm`；回 `scenes.html?panel=realm`，面板重开、内容为秘境 |
| 7 | 舆图 → 打开秘境面板 → 御剑云游 → 回舆图（正常玩家路径） | PASS（行为见 §5 观察） | 进前 URL 为 `/scenes.html?scene=map`，回 `scenes.html?scene=map`（舆图，面板不自动重开）；`panel_open=false` |
| 8 | 舆图 → 秘境面板 → 剑狱残卷（iframe）→「归秘境」 | 首跑 FAIL（P2-1 探针误判）；单独复验 PASS（§6） | 首跑 `#realm-dungeon` hidden；复验见 `raw/dungeon-embed.json` |
| 9 | 标题「说明」→ 附录「入剑狱残卷」→ `leaveDungeon()` 回标题 | PASS | `dungeon.html?from=index` → `index.html` |
| 10 | 云游落地 CG →「入后山秘境」→ 后山 → 回舆图 | PASS | `cgPhase=show`；按钮高 44；`shijing.html?from=yujian` → `scenes.html?scene=map` |
| 11 | 云游落地 CG →「带见闻回宗门」→ 主游戏领奖 | PASS | 回 `scenes.html?scene=map&yujian=return`；归来浮层文案：新录见闻 3 条（山门牌坊/剑冢巨剑/三界门）、见闻册 3/6、已入游历账 灵石+6/道行+3/悟+1；`lingxu.yujian.v1` `claimed=true`、`seen=3`；主存档已更新 |
| 12 | 标题「启航」→ 首局身份层 | PASS | `scenes.html?first=1`；`#first-run` 可见，文案含「先定下你是谁，再落第一笔」 |
| 13 | 入口链接清点 | 记录 | 后山页仅 `回舆图 / 回标题`（无直达云游/剑狱）；云游页有 `回舆图 / 回标题`；剑狱为标题说明附录 + 主游戏同页 iframe |

> `nav.json` 中流程 11 的 `panel_open=false` 是因为归来奖励使用独立浮层 `#yujian-return`（`scenes.html:4205`、`src/scenes.js:4726`）而非 `#panel-root`；`yujian_return_panel` 文案与 `lingxu.yujian.v1` 已确认奖励结算成功。

---

## 5. 发现（只记录，不改）

**P0 / P1：无。**

### P2-1 · `probeHtmlHead` 只看首个流块，随机误判导致剑狱附录入口被隐藏

- 位置：`src/scenes.js:8496-8506`（`probeHtmlHead` 只 `reader.read()` 一次后 `cancel()` 判 `/秘境 · 剑狱/`），结果写入 `dungeonReady`；`src/scenes.js:4375-4382` `syncRealmAppendix()` 在 `dungeonReady !== true` 时把 `#realm-dungeon` 设为 `hidden`。
- 实测：`audit-a26.py --section nav` 首跑流程 8 出现 1 次 `#realm-dungeon` 被隐藏（`34 × locator resolved to hidden`），同次 `pageerror=0`、无失败请求；随后单跑正常（`raw/dungeon-embed.json`）。用 60 字节首块切分可稳定复现（`docs/handoff/A-26/repro-probe-chunk.py` → `raw/probe-chunk-repro.json`，截图 `docs/review/A-26/probe-chunk-realm-hidden-1440.png`）：首块不含 `<title>` → 正则判 false → 入口隐藏。
- 影响：剑狱为附录入口，隐藏后玩家从主游戏秘境面板看不到入口（标题说明页仍可从 `dungeon.html?from=index` 直达）；同一探针也用于 `shijing.html / abyss.html / petal2d.html` 的存在性判断，慢网/分块/压缩流下同类误判可能把后山/心渊/风回原入口当成未发布。
- 复现步骤：`python3 docs/handoff/A-26/repro-probe-chunk.py`（或弱网/代理下首块被切碎时打开 `/scenes.html?panel=realm` 看 `#realm-dungeon.hidden`）。
- 建议（另开卡修）：累计读到 `</title>` 或读取完整 HTML 再判；或探针失败时只降级为「点了再试」而不是直接隐藏入口。

### P2-2 · Firefox + Service Worker 控制下，`probeHtmlHead` 的 no-store 流式探测报 `NS_BASE_STREAM_CLOSED` / SW 拦截错误

- 现象：Firefox 151 在标题页安装 SW 并接管后，进入主游戏 `scenes.html` 时控制台出现 1 条 `Failed to load '…/dungeon.html'. A ServiceWorker intercepted the request and encountered an unexpected error. {file: sw.js line 195}`，并在 `requestfailed` 记为 `/dungeon.html NS_BASE_STREAM_CLOSED`；Chromium 157 同路径无此报错。
- 位置：`src/scenes.js:8496-8506` 的 `fetch(url, { cache: 'no-store' })` + `reader.cancel()`；`sw.js:143-153` `cacheFirst()` 对被取消的响应流 `res.clone()` / `cache.put()` 的处理在 Firefox 下触发异常（`sw.js:195` `event.respondWith(cacheFirst(req))`）。
- 影响：本次观测中 `#realm-dungeon` 仍可见/可用（Firefox 断网矩阵 dungeon 也 ok），未见玩家可见功能回归；属跨浏览器控制台错误 + 请求失败记录，若后续浏览器对 SW 失败更严格，可能退化为 P2-1 的入口隐藏。
- 证据：`matrix.json` Firefox 1440/390/768 `scenes` 各 1 条 `unexpected_fails`（`NS_BASE_STREAM_CLOSED`）；`migration.json` Firefox 2 条；`offline-browser.json` 无 pageerror。

### P2-3 · `scripts/sim-endings.mjs` 写死 `/workspace/repo` 绝对导入路径

- 位置：`scripts/sim-endings.mjs:15-18` 硬编码 `import ... from '/workspace/repo/src/...'`；在非 `/workspace/repo` 的 clone（本环境 `/workspace/xiuxian-assist`）直接跑会 `ERR_MODULE_NOT_FOUND`。
- 影响：只影响复跑脚本，不影响玩家/构建；本轮把脚本临时 `sed` 成当前仓库路径后运行，得到 G-07 的 40 世结果（见 §6基线核对）。

### 观察（非缺陷）· 秘境面板经舆图打开后进云游，回程落舆图不重开面板；`?panel=realm` 深链则回原面板

- 流程 6（`/scenes.html?panel=realm`）回 `scenes.html?panel=realm` 且面板重开；流程 7（从 `?scene=map` 打开秘境面板）`openYujian('realm')` 记下的原址是 `/scenes.html?scene=map`，回程到 `scenes.html?scene=map`（面板关闭、落在舆图）。与 J-01 报告里「从秘境面板进，回 `?panel=realm`」仅在深链入口成立；若要求所有入口都回原面板，需另开卡把当前面板写进 URL/session 后再恢复。

### 观察 · 后山 / 剑狱页没有直达对方的按钮

- 链接清点：后山页只有「回舆图 / 回标题」；剑狱为标题说明附录或主游戏同页 iframe，退出回 `?scene=realm` / 标题；四入口互通均需经主游戏舆图/标题/云游落地 CG 中转（流程 1–12 均可达）。不是断链，记录现状。

---

## 6. 剑狱 iframe 入口单独复验（绕过 P2-1 探针偶发）

原始：`docs/handoff/A-26/raw/dungeon-embed.json`、`docs/handoff/A-26/raw/probe-chunk-repro.json`；脚本：`docs/handoff/A-26/verify-dungeon-embed.py`、`repro-probe-chunk.py`。

- **正常路径复验**（`verify-dungeon-embed.py`）：第 1 次尝试 `#realm-dungeon` 可见（`hidden=false, display=flex`）；点击（`open_method=dom-click`，因 Playwright actionability 等待超时改用元素 `.click()` 触发同一 listener）→ `#dungeon-embed iframe` 出现，`iframe_src=./dungeon.html?from=lingxu2d&embed=1&power=28`、`iframe_title=秘境 · 剑狱`、canvas 加载；点 `#dungeon-embed-close`（`close_method=playwright-click`）→ iframe 移除、`panel_open_after_close=true`、面板文案回到秘境（`秘境 · 雾井之空殿 …`）。
- **根因复现**（`repro-probe-chunk.py`）：把 `/dungeon.html` 首块切成 60 字节（`first_chunk_has_title=false`）→ 打开 `?panel=realm` 后 `#realm-dungeon` 稳定为 `hidden=true, display=none, w=0, h=0`；截图 `docs/review/A-26/probe-chunk-realm-hidden-1440.png`。证实 P2-1 的误判链路。

---

## 7. 基线核对（只确认，不扩大范围）

| 项 | 复核结果 | 证据 |
|---|---|---|
| G-07 十二结局断言 | `node scripts/test-endings.mjs` → **99 PASS / 0 FAIL** | `raw/baseline-test-endings.txt` |
| G-07 40 世模拟 | 12 类中 11 类出现；`bound 8 (20.0%)`、`stele 7 (17.5%)`、`thunder 5`、`return/push/well/heir 3`、`back/lamp/demon/nameless 2`；`out 0`；单一最高 20%（仍 ≤60%）。注：基线已合入 F-06 寿元调整后轨迹相对 G-07 报告（7/7/…/out 1，最高 17.5%）相差 1 世；`test-endings` 12/12 实卡可达仍全过；脚本路径问题见 P2-3。 | `raw/baseline-sim-endings-40.txt` |
| F-06 | 基线已含（`docs/handoff/REPORT_F-06.md`；`test-economy` 10 PASS / 0 FAIL） | `raw/baseline-test-economy.txt` |
| K-14 | `dist` 151 文件 / 34,376,233 B = **32.78 MiB**（与任务书口径一致）；首屏可交互实测见 A-28 | `docs/handoff/A-28/raw/` |
| L-02 台账 | `node scripts/verify-rights-ledger.mjs` 通过（退出码 0） | `raw/baseline-verify-rights-ledger.txt` |
| 其它门禁 | `test-save` 15 PASS、`test-yujian` 39 PASS、`validate-content` ERROR 0 / WARN 2、`test-ledger` 222 PASS、`test-first-hour` 88 PASS / 0 FAIL / WARN 1、`test-goals` 41 PASS | `raw/baseline-*.txt` |
| W5-VF2 / F-05 | 远端存在 `deliver/W5-VF2`、`deliver/F-05`，但 `cea59fd` 集成未包含（`docs/handoff/CONFLICTS14.md` / `REPORT_INT14.md` 标「待下一轮」）；本轮未将其未合入项误报为回归 | — |

---

## 8. 复跑命令

```bash
# 前置（本机；dist 在 .gitignore）
ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci --no-audit --no-fund
npm run build:all

# A-26 主体（矩阵约 5–6 分钟：3D 为 SwiftShader 软渲染）
python3 docs/handoff/A-26/audit-a26.py --section migration,offline --out docs/handoff/A-26/raw
python3 docs/handoff/A-26/audit-a26.py --section matrix --out docs/handoff/A-26/raw
python3 docs/handoff/A-26/audit-a26.py --section nav --out docs/handoff/A-26/raw
python3 docs/handoff/A-26/verify-dungeon-embed.py
python3 docs/handoff/A-26/repro-probe-chunk.py

# 现有 K-14 真断网脚本
node scripts/offline-check-k14.mjs --dist dist --browser /opt/google/chrome/chrome --json > docs/handoff/A-26/raw/offline-k14.json

# 基线门禁复跑
node scripts/test-endings.mjs
node scripts/test-save.mjs
node scripts/test-yujian.mjs
node scripts/validate-content.mjs
node scripts/test-economy.mjs
node scripts/verify-rights-ledger.mjs
sed 's#/workspace/repo#/workspace/xiuxian-assist#g' scripts/sim-endings.mjs > /tmp/sim-endings-fixed.mjs && node /tmp/sim-endings-fixed.mjs --runs=40 --seed=20261216
```

---

## 9. 证据清单

- 报告：`docs/handoff/REPORT_A-26.md`
- 脚本：`docs/handoff/A-26/audit-a26.py`、`verify-dungeon-embed.py`、`repro-probe-chunk.py`
- 夹具：`docs/handoff/A-26/fixtures-save-021.json`
- 原始输出：`docs/handoff/A-26/raw/`（`matrix.json`、`migration.json`、`nav.json`、`offline-browser.json`、`offline-k14.json`、`dungeon-embed.json`、`probe-chunk-repro.json`、`baseline-*.txt`、`audit-a26-matrix.log`、`audit-a26-nav.log`、`audit-a26-migration-offline.log`）
- 截图：`docs/review/A-26/`（23 张矩阵截图 + 2 张迁移截图 + 1 张探针复现截图，共 26 张）
- 说明：clone 缺素材（字体/视频/BGM/图集/点云/部分立绘）的 404 为预期，不报 P0（DISPATCH §1.2）。

---

## 10. 交付与远端证据

- 分支：`deliver/A-26`（基线 `cea59fd`）
- 未改任何 `src/`、`scenes.html`、`index.html`、`package.json` 等源码/配置；只新增本卡文档、脚本、夹具、原始输出与截图。
- 远端证据（提交后回填）：见 §10.1。

### 10.1 远端证据（提交后回填）

- 本地提交：`d69956b342e0e2491c4974cbc41c74af54454110`
- `git push origin HEAD:refs/heads/deliver/A-26`（exit 0）：

```text
To https://github.com/Hangee-AI/xiuxian-assist.git
 * [new branch]      HEAD -> deliver/A-26
```

- `git ls-remote origin refs/heads/deliver/A-26`：

```text
d69956b342e0e2491c4974cbc41c74af54454110	refs/heads/deliver/A-26
```

- 说明：token 仅经临时 `GIT_ASKPASS` + 环境变量传入，未写入 remote URL / 日志 / 报告 / 仓库文件；远端只推 `deliver/A-26`，未推 `main` / `lingxu/integration`。随后仅回填本节与 A-27/A-28 证据形成 docs-only 提交并推送，最终远端 HEAD 以 `git ls-remote` 复核为准。
