# REPORT_W6-01F · 修 W6-01 P0-1：Service Worker 接管后 `.html` 入口导航 `net::ERR_FAILED`

- 日期：2026-12-18
- 基线：`origin/main` = `df151f0`（代码同 `d73fd8c`，0.4.0 线上源码基线）
- 交付分支：`deliver/W6-01F`
- 依据：`docs/handoff/REPORT_W6-01.md` §2 P0-1 与截图 `23-sw-nav-fail-1440/390.png`
- 环境：Linux / Node v22.23.4 / npm 10.9.9 / headless Google Chrome 157（`/opt/google/chrome/chrome`）

---

## 0. 结论（先看）

**已修，P0-1 关闭。** 根因是 `sw.js` 把 Cloudflare 308 后的 `redirected=true` 响应直接返回给 `navigation` 请求（并写进了缓存），浏览器强制判定 `net::ERR_FAILED`。修复在 `sw.js` 内清洗重定向响应（网络与缓存两条路径都清洗），并把缓存版本升到 `lingxu-shell-v4` 清掉旧的重定向缓存；**离线能力没有关闭**，核心页/资源/关键图照常预缓存，断网直进标题页与核心页均通过。

- 自动化用例：新增 `scripts/test-sw-nav.mjs`（本地 308 静态服务 + 真实无头 Chrome + CDP），并加 `npm run test:sw-nav`；脚本按 `test-*.mjs` 约定进入全量门禁清单。
- 修前 vs 修后（同一用例）：

| 场景 | 修前（v3） | 修后（v4） |
|---|---|---|
| 首访等 SW ready + controller，3 秒后点「启航」 | **FAIL** → `chrome-error://chromewebdata/`，`/scenes.html?first=1 net::ERR_FAILED` | **PASS** → `/scenes.html?first=1`，`window.__scene=true`、`#first-run.on=true` |
| 刷新标题页后再点「启航」 | **FAIL** → `chrome-error://chromewebdata/`，`net::ERR_FAILED` | **PASS** → 场景页正常 |
| 离线直进标题页 `/` | PASS（`/` 无重定向） | **PASS** |
| 离线直进核心页 `/scenes.html?first=1` / `/scenes?first=1` | **FAIL** → `net::ERR_FAILED` | **PASS**（`window.__scene=true`） |
| 离线直进后山 / 云游 / 剑狱 `.html` | **FAIL** → `net::ERR_FAILED` | **PASS**（三页标题/入口正常） |
| 自动化用例合计（1440×900） | **2 PASS / 8 FAIL** | **10 PASS / 0 FAIL**（390×844 同 10/0） |

- 回归：`node --check` 741 文件 / 0 失败；`validate-content` ERROR 0 / WARN 2；`test-first-hour` **88 PASS / 0 FAIL / 1 WARN**；四步构建（`npm ci` → `vite build` → `build:all` → `release:check`）全 exit 0，`release:check` **33 PASS / 0 FAIL**。

---

## 1. 根因

1. 标题页 `index.html:405` 在 `load` 后注册 `./sw.js`；`sw.js` 安装 `skipWaiting()`、激活 `clients.claim()`，首访几秒内当前页即被接管（`navigator.serviceWorker.controller === true`）。
2. Cloudflare Pages 对 `*.html` 返回 **308** 到无后缀路径（`/scenes.html?first=1` → `/scenes?first=1`，`/shijing.html`、`/yujian.html`、`/dungeon.html` 同理）。
3. `sw.js:166-183`（旧行号）`navigationFallback()` 中：
   - `const res = await fetch(req); if (res && res.ok) return res;` —— `fetch` 默认跟随 308，拿到的最终响应 `redirected === true`，直接 `respondWith` 给导航请求；
   - 浏览器规范禁止用 redirected 响应响应 navigation 请求，直接判定网络失败 → `chrome-error://chromewebdata/`、`net::ERR_FAILED`。
4. 同一根因还在离线路径：`precacheUrl()`（旧 `sw.js:67-75`）也把 308 后的 redirected 响应写进缓存；`cache.match` 取出后再返回给导航，同样 `ERR_FAILED`。所以离线直进 `/scenes.html?first=1` 也失败。

---

## 2. 修法

### 2.1 `sw.js`（不在热文件清单；仅改此运行时文件）

| 改动段（修后行号） | 改动 |
|---|---|
| `sw.js:8` | `CACHE_VERSION`：`lingxu-shell-v3` → **`lingxu-shell-v4`**。激活阶段自动删除旧 v3 缓存（含旧的 redirected 响应），新装时重新预缓存干净的 v4。 |
| `sw.js:67-81`（新增） | `cleanResponse(res)`：若 `res.redirected`，用 `new Response(res.body, { status, statusText, headers })` 重新包一层普通响应，去掉 `redirected` 标记；同时删掉 `content-encoding` / `content-length`，避免与新 body 长度不一致。非重定向响应原样返回。 |
| `sw.js:83-91` | `precacheUrl()`：`fetch(url, { cache: 'reload' })` 后先 `cleanResponse()` 再写入缓存/返回，保证预缓存里没有 redirected 响应。 |
| `sw.js:178-181` | `cachedPage()`：`cache.match` 命中后过 `cleanResponse()`，兜底旧缓存/异常缓存里的重定向响应。 |
| `sw.js:183-209` | `navigationFallback()`：在线 `fetch(req)`、离线直接 `cache.match(req, { ignoreSearch: true })`、最终 `index.html` / `./` 兜底全部过 `cleanResponse()`；在线成功响应清洗后再 `cache.put`。 |
| 未改段 | `install` 预缓存清单（`CORE_PAGES` / `CORE_ASSETS` / `KEY_IMAGES` / `FONT_ASSETS`）、`activate` 清理旧缓存、`cacheFirst` 运行时缓存策略、`fetch` 监听（含 `no-store` 放行）均未改；**没有关掉离线能力**。 |

**影响面**：SW scope `/` 内所有 `mode === 'navigate'` 的请求（标题、场景页、后山、云游、剑狱、后山/全景/风回原/秘境等核心页，以及 `.html` 与无后缀两种地址）都受益；已打开的旧客户端在下次加载时升级到 v4 并清掉 v3 旧缓存。未改 `src/`、`index.html`、`scenes.html`、`vite.config.js`、`scripts/publish.sh`、`scripts/release-check.mjs`；入口链接仍保持 `.html`（SW 兼容 `.html` 与无后缀两种；后续是否把 `src/main.js` 入口改成无后缀，**待 lead 定**，本卡按最小改动未动热文件）。

### 2.2 自动化用例与门禁接入

- 新增 `scripts/test-sw-nav.mjs`：
  - 本地 `http` 静态服务：对任意 `*.html` 返回 **308 → 无后缀**（`/index.html` → `/`，保留 query），无后缀映射回对应 `.html`，模拟 Cloudflare Pages；
  - 无头 Chrome + CDP（临时 profile），首访 `/?nointro=1`，等 `navigator.serviceWorker.ready` 且 `controller` 就绪，再等 **3 秒**点 `#menu-new`（「启航」），断言进入场景页（`window.__scene`、`#first-run`、无 `ERR_FAILED` 文档导航失败）；
  - 刷新标题页后再点「启航」同样断言；
  - 检查缓存 `lingxu-shell-v4` 中 `./scenes.html`、`./index.html` 为 `status=200, redirected=false`；
  - 服务端真断网（socket destroy）后，直进 `/`、`/scenes.html?first=1`、`/scenes?first=1`、`/shijing.html?from=index`、`/yujian.html?from=index`、`/dungeon.html?from=index`，断言页面正常进入且无 `ERR_FAILED`。
- `package.json` 增加 `"test:sw-nav": "node scripts/test-sw-nav.mjs"`；文件按 `scripts/test-*.mjs` 命名，纳入「全部 `test-*.mjs`」门禁清单。
- 复跑命令：

```bash
# 门禁用例（无头 Chrome；默认 dist / 1440x900）
npm run test:sw-nav
# 或直接 node scripts/test-sw-nav.mjs

# 留证（截图 + JSON）
node scripts/test-sw-nav.mjs --shots docs/review/w6/W6-01F --viewport 1440x900 --json docs/review/w6/W6-01F/sw-nav-1440.json
node scripts/test-sw-nav.mjs --shots docs/review/w6/W6-01F --viewport 390x844  --json docs/review/w6/W6-01F/sw-nav-390.json
```

---

## 3. 复现前后对比（证据）

### 3.1 修前（基线 `sw.js` v3，原样复现 P0-1）

原始输出摘要（`docs/review/w6/W6-01F/sw-nav-before.json`）：

```text
PASS 首访标题页加载 + SW ready + controller
FAIL 首访等 SW ready 3 秒后点「启航」进入场景页 · click=clicked href=chrome-error://chromewebdata/ sceneReady=false failedDocs=http://127.0.0.1:XXXXX/scenes.html?first=1 net::ERR_FAILED
FAIL 刷新标题页后点「启航」进入场景页 · href=chrome-error://chromewebdata/ ... net::ERR_FAILED
FAIL 核心页缓存存在且非 redirected 响应 · cache= entries=0 ...
PASS 离线直进标题页 · href=.../ title=灵墟 · 仙途
FAIL 离线直进核心页 /scenes.html?first=1 · href=chrome-error://chromewebdata/ ... net::ERR_FAILED
FAIL 离线直进核心页无后缀 /scenes?first=1 · ... net::ERR_FAILED
FAIL 离线直进后山秘境 /shijing.html?from=index · ... net::ERR_FAILED
FAIL 离线直进云游御剑 /yujian.html?from=index · ... net::ERR_FAILED
FAIL 离线直进剑狱 /dungeon.html?from=index · ... net::ERR_FAILED

SW 导航回归：2 PASS / 8 FAIL（308 重定向 19 次 · 视口 1440x900）
```

线上同款错误页截图（W6-01 原件，已复制到本卡证据目录）：
`docs/review/w6/W6-01F/before-23-sw-nav-fail-1440.png`、`before-23-sw-nav-fail-390.png`。

### 3.2 修后（`sw.js` v4，真实 Chrome 1440 与 390 复跑）

- 1440×900：**10 PASS / 0 FAIL**（308 重定向 23 次），JSON：`docs/review/w6/W6-01F/sw-nav-1440.json`
- 390×844：**10 PASS / 0 FAIL**（308 重定向 23 次），JSON：`docs/review/w6/W6-01F/sw-nav-390.json`

关键断言（两视口一致）：

```text
PASS 首访标题页加载 + SW ready + controller · title=true ready=true controller=true
PASS 首访等 SW ready 3 秒后点「启航」进入场景页 · click=clicked href=http://127.0.0.1:XXXXX/scenes.html?first=1 sceneReady=true firstRunOn=true failedDocs=0
PASS 刷新标题页后点「启航」进入场景页 · title=true controller=true click=clicked+confirm href=.../scenes.html?first=1 sceneReady=true failedDocs=0
PASS 核心页缓存存在且非 redirected 响应 · cache=lingxu-shell-v4 entries=41 scenes={"status":200,"redirected":false} index={"status":200,"redirected":false}
PASS 离线直进标题页 · href=.../ title=灵墟 · 仙途 failedDocs=0
PASS 离线直进核心页 /scenes.html?first=1 · sceneReady=true failedDocs=0
PASS 离线直进核心页无后缀 /scenes?first=1 · sceneReady=true failedDocs=0
PASS 离线直进后山秘境 /shijing.html?from=index · title=灵墟 · 后山秘境 failedDocs=0
PASS 离线直进云游御剑 /yujian.html?from=index · title=灵墟 · 云游 failedDocs=0
PASS 离线直进剑狱 /dungeon.html?from=index · title=秘境 · 剑狱 failedDocs=0
```

修后截图（1440×900 / 390×844 各 4 张）：

| 场景 | 1440×900 | 390×844 |
|---|---|---|
| 首访等 SW ready 3 秒后点「启航」 | `docs/review/w6/W6-01F/01-first-visit-3s-click-1440x900.png` | `01-first-visit-3s-click-390x844.png` |
| 刷新标题页后点「启航」 | `docs/review/w6/W6-01F/02-refresh-click-1440x900.png` | `02-refresh-click-390x844.png` |
| 离线直进标题页 | `docs/review/w6/W6-01F/03-offline-title-1440x900.png` | `03-offline-title-390x844.png` |
| 离线直进核心页 | `docs/review/w6/W6-01F/04-offline-scenes-1440x900.png` | `04-offline-scenes-390x844.png` |

截图内容：首访/刷新进入的是 `第一世 · 启航` 身份页（场景页 `#first-run`）；离线标题页渲染完整（`v0.4.0 · 存档只留本机`、菜单可用）；离线核心页进入同一首局身份页。

---

## 4. 回归门禁（最终代码，全部实跑）

| 项 | 命令 | 结果 |
|---|---|---|
| 语法检查 | 全仓 tracked + 新增 `.js/.mjs/.cjs` 逐个 `node --check` | **741 文件 / 0 失败**（含 `sw.js`、`scripts/test-sw-nav.mjs`） |
| 内容校验 | `node scripts/validate-content.mjs` | exit 0 · **ERROR 0 / WARN 2** |
| 首小时 | `node scripts/test-first-hour.mjs` | exit 0 · **PASS 88 / FAIL 0 / WARN 1**（既有 Ⅲ-7） |
| 构建步骤 1 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci --no-audit --no-fund` | exit 0 · `added 423 packages in 6s`（注：首次在沙箱遇到一次 `EAGAIN rmdir node_modules/yauzl` 瞬时失败，清 `node_modules` 后重跑成功） |
| 构建步骤 2 | `npx vite build` | exit 0 · `✓ built in 433ms`；`index-CKLlvKrh.js` 72.62 kB / `index-C8bpnKBU.css` 52.79 kB |
| 构建步骤 3 | `ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all` | exit 0 · 子页全部产出；`清理未引用场景 PNG 15 个 · 21.38 MB` |
| 构建步骤 4 | `npm run release:check` | exit 0 · **33 PASS / 0 FAIL**（`全部通过`） |
| SW 导航门禁 | `node scripts/test-sw-nav.mjs`（1440 / 390 各跑；`dist/sw.js` 与根 `sw.js` 逐字节一致，`CACHE_VERSION=lingxu-shell-v4`） | **10 PASS / 0 FAIL** × 2 视口 |

- 未跑 `scripts/publish.sh`、未改 main / 线上；`dist/`、`node_modules/` 与根目录构建产物（`abyss.js`、`shijing.js`、`yujian.js` 等）未提交。

---

## 5. 玩家可见变化

- SW 接管后（首访几秒 / 刷新后 / 再次访问），点「启航」、后山秘境、云游·御剑、剑狱附录都不再进入 `ERR_FAILED` 错误页，正常进入对应页面。
- 断网时不仅能打开标题页，也能直进 `scenes` 核心页及其他已缓存核心页（后山 / 云游 / 剑狱）。
- 离线能力保留：核心页、JS/CSS、标题关键图仍按原清单预缓存，运行时同源 GET 仍补缓存。

---

## 6. 局限 / 未做 / 待 lead 定

- 本卡只在本地 308 静态服务 + headless Chrome 157 复验（未动线上，无法在合并前改 `xiuxian1-a10.pages.dev`）；合入发布后建议在线上重跑一次首访 3 秒点击与断网直进确认。
- 未改 `src/main.js` 的 `.html` 入口链接；SW 已同时兼容 `.html` 与无后缀。是否后续统一改无后缀路由（并且不依赖 SW）**待 lead 定**。
- 自动化用例需要本机有 Chrome/Chromium（默认 `/opt/google/chrome/chrome`，可用 `--browser` 或 `LX_BROWSER` / `CHROME_PATH` 指定）。
- 旧版本 v3 SW 已接管且当前打开中的标签页，需下一次加载/刷新后切到 v4 并清旧缓存；这是 Service Worker 更新机制的正常行为。

---

## 7. 交付记录

- 分支：`deliver/W6-01F`（基于 `origin/main` `df151f0`）
- 修改文件：`sw.js`、`package.json`（新增 `test:sw-nav`）；新增 `scripts/test-sw-nav.mjs`、`docs/handoff/REPORT_W6-01F.md`、`docs/review/w6/W6-01F/*`（截图 / JSON 证据）。未改 `src/`、`index.html`、`scenes.html`、`vite.config.js`、`scripts/publish.sh`、`scripts/release-check.mjs`。
- 交付 commit（修复 + 用例 + 报告 + 截图/证据）：`449dc1def77d321c8424712c1b56c7d657944133`
- 推送结果：**成功**（`deliver/W6-01F -> deliver/W6-01F`，exit 0；未推 `main` / 线上）。`git ls-remote origin refs/heads/deliver/W6-01F` 原始输出：

```text
449dc1def77d321c8424712c1b56c7d657944133	refs/heads/deliver/W6-01F
```

- token 仅通过临时 `GIT_ASKPASS`（按 Username / Password 分别返回，token 只放在进程环境变量里）使用，未写入仓库、报告、`.git/config` 或日志，用后已删除；remote URL 保持无 token。
- 上表为「修复 + 用例 + 报告 + 截图/证据」提交 `449dc1d` 的远端核对；之后仅回填本节交付记录（docs 提交），源码、用例与证据内容不变。
