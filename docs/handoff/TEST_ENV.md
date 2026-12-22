# 测试环境说明（TEST_ENV）

> R-26 F-01 · 2026-12-22 · 适用仓库：`lingxu`（assist 分支）。本文件说明「跑测试需要什么环境、浏览器路径怎么找、哪些测试需要浏览器」。

## 1. 结论先行

- **纯 Node 测试（不需要浏览器）**：`scripts/test-*.mjs` 中不启浏览器的那些（如 `test-save`、`test-first-hour`、`test-ledger`…），直接 `node scripts/test-xxx.mjs`，在仓库根跑。
- **浏览器依赖测试（5 个）**：`test-first-card` / `test-title-page` / `test-fate-flip` / `test-sw-nav` / `test-w7-b5`。以前把 Chrome 路径写死成 `/opt/google/chrome/chrome`，没装的机器直接失败。
  - 现在统一走 `scripts/lib/browser-env.mjs` 的 `resolveBrowser()`：**`--browser <path>` → `LX_BROWSER` → `CHROME_BIN` → `CHROME_PATH` → 平台常见路径（Linux / macOS / Windows 的 Chrome 与 Edge 都会找；Windows 上会回退 `msedge.exe`）**。
- **一键跑**：
  - `npm run tests:browser` → 顺序跑 5 个浏览器测试，打印汇总，退出码 = 失败脚本数。
  - `npm run regress` → 五张基准图回归（标题页 / 入墟 / 命簿 / 事件卡 / 大限页），`docs/screens/YYYY-MM-DD/` 出图。
  - `npm run regress:all` → 先基准图，再 5 个浏览器测试（都通过才 0 退出）。
  - `npm run qa:state` → 带状态存档回归（`scripts/qa-state.mjs`，见 §4）。
  - `npm run qa:audit` → Esc 层级 / 390 竖屏 / 入口旧页审计（`scripts/qa-audit.mjs`）。
- **无浏览器时怎么办**：`scripts/lib/browser-env.mjs` 找不到任何浏览器时，会打印：`找不到 Chrome/Chromium/Edge。请设置环境变量 CHROME_BIN 或 CHROME_PATH…` 并以 1 退出（不是静默假绿）。

## 2. 指定浏览器的三种写法（等价）

```bash
# 1) 参数（单次）
node scripts/test-first-card.mjs --browser "/usr/local/bin/chromium"
node scripts/test-first-card.mjs --browser "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"

# 2) 环境变量（任选其一，都认）
CHROME_BIN=/usr/local/bin/chromium node scripts/test-first-card.mjs      # Linux / macOS
$env:CHROME_PATH="C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"; node scripts/test-first-card.mjs   # PowerShell
# 也可以 LX_BROWSER=...（本项目脚本约定）

# 3) 一键跑 5 个（--browser 会透传给每个脚本）
node scripts/regress-browser.mjs --browser "/usr/local/bin/chromium"
node scripts/regress-browser.mjs --only first-card,sw-nav
```

### 各平台常见路径（`browserCandidates()` 的顺序）

| 平台 | 候选 |
| --- | --- |
| Linux（本机 VM） | `/usr/local/bin/chromium` → `/usr/local/bin/chromium-browser` → `/usr/bin/chromium` → `/usr/bin/chromium-browser` → `/usr/bin/google-chrome` → `/usr/bin/google-chrome-stable` → `/opt/google/chrome/chrome` |
| Windows（本机 HANG） | `%PROGRAMFILES(X86)%\Microsoft\Edge\Application\msedge.exe` → `%PROGRAMFILES%\Microsoft\Edge\Application\msedge.exe` → `%LOCALAPPDATA%\Microsoft\Edge\Application\msedge.exe` → Chrome 三处（`Program Files` / `Program Files (x86)` / `LocalAppData`） |
| macOS | `/Applications/Google Chrome.app/...` → `/Applications/Microsoft Edge.app/...` → `/Applications/Chromium.app/...` |

> 环境变量给的是「命令名」（如 `google-chrome`、`msedge`，不含路径分隔符）时，按原名交给 PATH 解析。

## 3. 所有浏览器脚本的清单

| 脚本 | 用途 | 是否需要 `dist/` | 备注 |
| --- | --- | --- | --- |
| `scripts/qa-walk.mjs` | 整局玩家路径 + 全入口往返（1440×900 / 390×844 双视口） | 是（或 `--live <url>`） | `--vp 1440,390 --yearms 900 --maxiter 1200 --maxms 420000 --out <dir>`；结果 JSON 带 build hash/时间/视口；退出码 = 失败数 |
| `scripts/qa-state.mjs` | 带状态存档回归（A-05） | 是 | 见 §4 |
| `scripts/qa-audit.mjs` | A-04 Esc 层级 / A-03 390 竖屏 / A-07 旧页清单 | 是（`--only links` 不用浏览器） | `--live <url>` 追加线上核对 |
| `scripts/qa-yujian-perf.mjs` | 云游首帧耗时（SwiftShader 软件渲染对照） | 是 | 不是真机 GPU 数据，见 QA 报告 |
| `scripts/regress.mjs` | 五张基准图回归 | 是 | 默认存 `docs/screens/YYYY-MM-DD/`；`--base <url>` 可跑线上 |
| `scripts/regress-browser.mjs` | 一键跑 5 个浏览器测试 | 是 | 本文档 §1 |
| `scripts/test-first-card.mjs` | 首卡流程 | 是 | 浏览器依赖 ① |
| `scripts/test-title-page.mjs` | 标题页 | 是 | 浏览器依赖 ② |
| `scripts/test-fate-flip.mjs` | 命格翻牌 | 是 | 浏览器依赖 ③ |
| `scripts/test-sw-nav.mjs` | Service Worker 导航（`sw.js`） | 是 | 浏览器依赖 ④ |
| `scripts/test-w7-b5.mjs` | W7-B5 触碰标注/离页过场 | 是 | 浏览器依赖 ⑤ |

## 4. qa-state（带状态回归）速览

```bash
node scripts/qa-state.mjs --out docs/review/rc5-qa/state
```

- 用 `src/life.js` 的真实 API 在 Node 侧造富档（cast 4 岗、因果账 2 笔、心事 2 件、回响 echoNext、见闻 grants、年表/选择、年度进行中标记、后山计数），注入 `localStorage` 后在无头浏览器里真加载 `scenes.html?scene=map`。
- 覆盖：S1 富档首屏 → S2 五面板切页 + 全景往返 → S3 刷新零漂移 → S4 旧档 v1 迁移 → S5 坏档回退（有备份/无备份）→ S6 3 档 + 备份封顶 3 + 恢复备份 → S7 JSON 复制/导入（好/坏）→ S8 清档 → S9 大限（心魔三问）→ 轮回 → 刷新 → S10 连续 3 次加载零漂移。
- 退出码 = FAIL 数；JSON 在 `<out>/qa-state-result.json`。

## 5. 平台小抄

- **VM（Linux，云主机）**：`/usr/local/bin/chromium` 可用；`node scripts/xxx.mjs` 直接跑。`/tmp` 可能被清，长日志放 `/home/user/`。
- **HANG（Windows，本机）**：只有 Edge（`C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`），不用设环境变量也会自动找到；`node`/`npm` 在 sandbox_runtime 的 PATH 里。
- 两个环境都不需要联网跑本地测试；需要 `dist/` 的脚本先 `npm run build:all`（见 `docs/handoff/PUBLISH_RUNBOOK.md`）。