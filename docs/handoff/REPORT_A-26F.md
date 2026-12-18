# REPORT_A-26F · 修 A-26 三个 P2（只修这三处）

> **碰热文件**：`src/scenes.js`（热文件）只改两段——
> 1. `syncRealmAppendix()`（L4678–L4685）：隐藏条件从 `dungeonReady !== true` / `petalReady !== true` 改为 `=== false`，探测未完成或失败时不再藏入口。
> 2. `probeHtmlHead()`（L8736–L8782）：首块单读改为累积读取（找到 `</head>` / 64KB 上限 / 1.5s 超时），失败按「已发布」兜底；收尾用 `releaseLock()` 替代 `reader.cancel()`。
>
> 未动玩法、数值、卡牌、账本、结局判定；`src/data_ledger*.js` 未碰。

- 日期：2026-12-18（Asia/Shanghai）
- 仓库：`https://github.com/Hangee-AI/xiuxian-assist.git`
- 基线：`lingxu/integration` @ `1b4129572ae74523905ade29e45b7f68189b0ee3`（LX-INT17）
- 交付分支：`deliver/A-26F`
- 证据来源：`deliver/A-26` @ `1ba9ac2` 的 `docs/handoff/REPORT_A-26.md` §5（P2-1/P2-2/P2-3）
- 范围：只修 P2-1、P2-2、P2-3；额外新增 P2-1 回归脚本 `scripts/test-probe-html.mjs`

---

## 1. 改动总览（改前 → 改后）

| 项 | 文件 / 段 | 改前 | 改后 |
|---|---|---|---|
| P2-1 | `src/scenes.js` L8736–L8782 `probeHtmlHead` | `reader.read()` 只读首块即判正则，随后 `reader.cancel()`；首块被切成 60B 时不含 `<title>` → 误判 `false` | 累积读取直到匹配标题或读到 `</head>`；上限 64KB；1.5s `AbortController` 超时；`fetch`/读流异常/超时/超限无 `</head>` 一律按已发布 `true`；明确 404 仍 `false` |
| P2-1 | `src/scenes.js` L4678–L4685 `syncRealmAppendix` | `dg.hidden = dungeonReady !== true`（`null`/失败也会隐藏） | `dg.hidden = dungeonReady === false`（仅明确未发布才隐藏；`pt` 同理） |
| P2-2 | `sw.js` L143–L160 `cacheFirst` | `await cache.put(req, res.clone())`，被取消流在 Firefox 下抛 `NS_BASE_STREAM_CLOSED` | 克隆/写入放进 `try`，`cache.put(...).catch(() => {})` 不阻塞、不影响返回给页面的响应 |
| P2-2 | `sw.js` L195–L201 `fetch` 监听 | 所有同源 GET 都 `event.respondWith(cacheFirst(req))` | `req.cache === 'no-store'`（`probeHtmlHead` 探测）直接放行网络，不经过 SW 拦截 |
| P2-2 | `src/scenes.js` L8773–L8778 收尾 | `reader.cancel()` 触发 Firefox `requestfailed NS_BASE_STREAM_CLOSED` | `reader.releaseLock()`，不主动取消流；探测结果不受影响 |
| P2-3 | `scripts/sim-endings.mjs` L15–L23 | 硬编码 `/workspace/repo/src/*.js` 绝对导入 | 用 `import.meta.url` 解析仓库根 `ROOT`，动态 `import(pathToFileURL(...))` 加载 `src/*.js` |
| P2-1 测试 | `scripts/test-probe-html.mjs`（新增） | 无 | 抽取 `src/scenes.js` 真实 `probeHtmlHead`，用真实 `dungeon.html` 按 60B 切块并覆盖 404 / 网络失败 / 超 64KB / 超时 |

---

## 2. P2-1 复现与修复验证

- 夹具：真实 `dungeon.html`，`bytes=1472953`，`<title>` 位于偏移 `202`，首 60 字节不含 `<title>`（`firstChunkHasTitle=false`）。
- 复跑命令：`node scripts/test-probe-html.mjs`
- 输出：

```text
PASS  dungeon.html 60B 切块 → 识别已发布  got=true want=true
      fixture: bytes=1472953 titleAt=202 firstChunkHasTitle=false
PASS  无目标标题（60B 切块）→ 判未发布  got=false want=false
PASS  404 → 判未发布  got=false want=false
PASS  网络失败 → 按已发布  got=true want=true
PASS  超过 64KB 无 </head> → 按已发布  got=true want=true
PASS  流卡住超时 → 按已发布  got=true want=true

6 PASS / 0 FAIL
```

说明：修复前同样 60B 切分首块不含标题，`probeHtmlHead` 返回 `false`，`syncRealmAppendix()` 会把 `#realm-dungeon` 设为 `hidden`（A-26 §5/§6 复现）；修复后返回 `true`，且探测失败时也不会隐藏入口。

---

## 3. P2-2 Firefox + SW 验证（改前 → 改后）

用 Playwright Firefox（`firefox-1532`）真实注册仓库 `sw.js`，页面内注入对应版本的 `probeHtmlHead` 源码，对 `./dungeon.html` 做 `cache: 'no-store'` 探测并统计 `console` / `requestfailed` / `pageerror`：

```text
before（旧 probe + 旧 sw）:
  console:        error: [JavaScript Error: "Failed to load '…/dungeon.html'. A ServiceWorker intercepted the request and encountered an unexpected error." {file: "…/sw.js" line: 195}]
  requestfailed:  dungeon.html NS_BASE_STREAM_CLOSED
  pageerror:      []
  probe:          true

after（新 probe + 新 sw）:
  console:        []
  requestfailed: []
  pageerror:      []
  probe:          true
```

结论：Firefox 下 SW 拦截控制台错误与 `NS_BASE_STREAM_CLOSED` 均消失，探测结果仍为 `true`（与 Chromium 一致）。

---

## 4. P2-3 任意路径复跑

- 改动：`scripts/sim-endings.mjs` 不再出现 `/workspace/repo`，全部路径由 `import.meta.url` 推导仓库根。
- 验证：把 `src/` 与 `scripts/` 复制到非 `/workspace/repo` 的路径 `/tmp/lx-alt` 后执行：

```bash
cd /tmp && node /tmp/lx-alt/scripts/sim-endings.mjs --runs=2
```

退出码 0，正常输出统计结果（`baseDedupAll: 190` 等）；原硬编码路径在同样路径下会 `ERR_MODULE_NOT_FOUND`。

---

## 5. 回归门禁（全部在最终改动后复跑）

| 命令 | 结果 |
|---|---|
| `node --check src/scenes.js` / `sw.js` / `scripts/sim-endings.mjs` / `scripts/test-probe-html.mjs` | 全部通过 |
| `node scripts/test-probe-html.mjs` | 6 PASS / 0 FAIL |
| `node scripts/validate-content.mjs` | ERROR 0 · WARN 2（退出码 0） |
| `node scripts/test-first-hour.mjs` | PASS 88 · FAIL 0 · WARN 1（退出码 0） |
| `node scripts/test-endings.mjs` | 99 PASS / 0 FAIL |
| `node scripts/check-chain.mjs` | 退出码 0，全部链输出正常 |

---

## 6. 复跑命令

```bash
node --check src/scenes.js
node --check sw.js
node --check scripts/sim-endings.mjs
node --check scripts/test-probe-html.mjs
node scripts/test-probe-html.mjs
node scripts/validate-content.mjs
node scripts/test-first-hour.mjs
node scripts/test-endings.mjs
node scripts/check-chain.mjs
# P2-3 任意路径（把仓库 clone 到任意目录后）：
node scripts/sim-endings.mjs --runs=40 --seed=20261216
```

---

## 7. 交付与远端证据

- 分支：`deliver/A-26F`（基于 `1b4129572ae74523905ade29e45b7f68189b0ee3`）
- 修改文件：`src/scenes.js`、`sw.js`、`scripts/sim-endings.mjs`；新增 `scripts/test-probe-html.mjs`、`docs/handoff/REPORT_A-26F.md`
- 未推 `main`，未推 `lingxu/integration`；token 仅经临时 `GIT_ASKPASS` + 环境变量传入，未写入 remote URL / 日志 / 报告 / 仓库文件。

### 7.1 远端证据（提交后回填）

- 代码提交：`a7530cbc3a5e8300e79cd191e50c0d0ed1ed36c5`
- `git push origin HEAD:refs/heads/deliver/A-26F`（exit 0）：

```text
To https://github.com/Hangee-AI/xiuxian-assist.git
 * [new branch]      HEAD -> deliver/A-26F
```

- `git ls-remote origin refs/heads/deliver/A-26F refs/heads/main refs/heads/lingxu/integration`：

```text
a7530cbc3a5e8300e79cd191e50c0d0ed1ed36c5	refs/heads/deliver/A-26F
1b4129572ae74523905ade29e45b7f68189b0ee3	refs/heads/lingxu/integration
61f6ba98b37d4fbd47fbb7e33eb491914ab684ad	refs/heads/main
```

- 说明：只推 `deliver/A-26F`，`main` / `lingxu/integration` 未动；随后仅回填本节形成 docs-only 提交并推送，最终远端 HEAD 以 `git ls-remote` 复核为准。
