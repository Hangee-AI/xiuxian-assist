# W8-A5 · 1.0 QA 回归矩阵

> 日期：2026-12-19 · 版本 1.0.0 · 基线：W8-A3 之后（含 W8-B7 / B5 / A2 / A1 / A3）
> 证据目录：`docs/review/w8/qa/`（`logs/` 原始输出、`qa-probe.json`、`qa-probe.mjs`）
> 视口：1920×1080 / 1440×900 / 390×844（390 开启触屏模拟 `Emulation.setTouchEmulationEnabled`）

## 0. 结论

- **浏览器 QA 探针：97 PASS / 0 FAIL（三视口）**——每视口 404=0、JS pageError=0、横向溢出=0。
- **首卡耗时（test-first-card）：10 PASS / 0 FAIL**，1440×900 = **19.5s**、390×844 = **19.5s**（≤30s）。
- **过场（test-w7-b5）：25 PASS / 0 FAIL**（1440）；QA 探针三视口场景过场均 **760ms**（≤1.2s）。
- **过渡/加载页、标题页、Node 回归全绿**；见下表。
- 阻断 / 高优缺陷：**0**。备注 1 条环境冷启抖动见 §4。

## 1. W7 新功能回归矩阵

| 回归项 | 1920×1080 | 1440×900 | 390×844 | 证据 | 结果 |
|---|---|---|---|---|---|
| 标题页加载 / 页脚 v1.0.0 / 1.0 公告条 | PASS | PASS | PASS | `qa-probe.json` → `viewports.*.pages.title`；页脚 `v1.0.0 · 存档只留本机` | PASS |
| 首卡 ≤30s（两视口口径） | —（同流程） | **19.5s** | **19.5s** | `logs/test-first-card.log`、`logs/test-first-card.json`（PASS 10 / FAIL 0） | PASS |
| 404 = 0（标题 / 主游戏 / 后山 / 云游 / 风回原 / 剑狱） | 0 | 0 | 0 | `qa-probe.json` 每页 `httpErrors=[]`；`logs/test-title-page.log` | PASS |
| JS pageError = 0 | 0 | 0 | 0 | `qa-probe.json`；`logs/test-first-card.log` / `test-title-page.log` | PASS |
| 横向溢出 = 0 | 0 | 0 | 0 | `qa-probe.json` 每页 `scrollW<=innerW` | PASS |
| 过场（场景墨迹到站，≤1.2s，可跳过） | 760ms | 760ms | 760ms | `qa-probe.json` → `trState/trMs`；`logs/test-w7-b5.log`（25/0，含 Esc 跳过 / 轻量 / 减少动效） | PASS |
| 加载页真实进度（主游戏/云游/后山） | PASS | PASS | PASS | `logs/test-w7-b5.log`（真实进度 100%、单调不倒退、反例 0%） | PASS |
| 音乐 / 音效（主题曲《入墟》+ BGM + 程序化音效） | PASS | PASS | PASS | `qa-probe.json`：`__lxAudioDebug.sfx('click')` 可调，`__lingxuTitleTheme.state()`=`loaded:true / started:true / duration:72 / contextState:running`；素材文件存在（6 项） | PASS |
| 高光 CG（结局 CG / 图鉴 CG 资源） | PASS | PASS | PASS | `assets/endings/ending-ascend-v1.webp`、`ending-fall-v1.webp` 存在且非空；`test-codex` 80 PASS（含新玩法/图鉴） | PASS |
| 图鉴（百册） | PASS | PASS | PASS | `qa-probe.json`：主游戏三视口打开面板标题「百册 · 跨世图鉴第 1 世 · 旧册 10 类 244 项」；`test-codex` 80/0 | PASS |
| 成就 | PASS | PASS | PASS | `qa-probe.json`：三视口打开面板「成就已达成 0 / 60 · 本机记录 · 换世不丢」；`test-codex` 覆盖成就映射 | PASS |
| 后山秘境五景 | PASS | PASS | PASS | `qa-probe.json`：`shijing.html` 可开、`__shijing.scene()=back`、canvas 就绪、404=0；`test-shijing` 125/0（五景/20 点/寻物） | PASS |
| 云游 · 御剑 | PASS | PASS | PASS | `qa-probe.json`：`yujian.html?lite=1` 可开、`__yujian` 就绪、404=0；`test-yujian` 39/0 | PASS |
| 风回原 2D | PASS | PASS | PASS | `qa-probe.json`：`petal2d.html` 可开、canvas 就绪、404=0 | PASS |
| 剑狱残卷（附录） | PASS | PASS | PASS | `qa-probe.json`：`dungeon.html?test=1` 可开、canvas + `__lxTest` 就绪、404=0 | PASS |
| 触屏（390 模拟 touch） | — | — | PASS | `qa-probe.json`：CDP `dispatchTouchEvent` 点开「制作名单」面板（命中目标高 44px）；`test-first-card` 390 视口 PASS | PASS |
| 结局回归 | PASS | PASS | PASS | `logs/test-endings.log`：107 PASS / 0 FAIL | PASS |
| 首小时 | PASS | PASS | PASS | `logs/test-first-hour.log`：88 PASS / 0 FAIL / 1 WARN（既有 Ⅲ-7 陈执事记忆点，已接受） | PASS |
| 命簿 / 命格 / 存档 | PASS | PASS | PASS | `logs/test-ledger.log` 222/0；`logs/test-fates.log` 87/0；`logs/test-save.log` 29/0 | PASS |

## 2. Node 回归汇总

| 测试 | 结果 | 日志 |
|---|---|---|
| `node scripts/test-codex.mjs` | 80 PASS / 0 FAIL | `logs/test-codex.log` |
| `node scripts/test-shijing.mjs` | 125 PASS / 0 FAIL | `logs/test-shijing.log` |
| `node scripts/test-yujian.mjs` | 39 PASS / 0 FAIL | `logs/test-yujian.log` |
| `node scripts/test-endings.mjs` | 107 PASS / 0 FAIL | `logs/test-endings.log` |
| `node scripts/test-first-hour.mjs` | 88 PASS / 0 FAIL / 1 WARN | `logs/test-first-hour.log` |
| `node scripts/test-fates.mjs` | 87 PASS / 0 FAIL | `logs/test-fates.log` |
| `node scripts/test-ledger.mjs` | 222 PASS / 0 FAIL | `logs/test-ledger.log` |
| `node scripts/test-save.mjs` | 29 PASS / 0 FAIL | `logs/test-save.log` |

## 3. 浏览器测试汇总

| 测试 | 结果 | 日志 |
|---|---|---|
| `node scripts/test-first-card.mjs` | 10 PASS / 0 FAIL（1440/390 均 19.5s） | `logs/test-first-card.log` / `.json` |
| `node scripts/test-title-page.mjs` | 31 PASS / 0 FAIL | `logs/test-title-page.log` / `.json` |
| `node scripts/test-w7-b5.mjs` | 25 PASS / 0 FAIL（1440） | `logs/test-w7-b5.log` / `.json` |
| `node docs/review/w8/qa/qa-probe.mjs` | **97 PASS / 0 FAIL**（三视口） | `logs/qa-probe.log` / `qa-probe.json` |

## 4. 缺陷 / 备注

- 阻断：**0**；高优：**0**；中/低：**0**（未发现功能缺陷）。
- 备注（环境）：`test-w7-b5` 首次冷启在本机 **631 MB** `dist`（仓库 `public/` 含 3D 大素材，未被本轮瘦身；lead 工作区为 27.8 MB slim dist）上出现过 1 次场景过场计时超时（real 6182/6717ms，状态 `duration=760/done=true`，表现为无头 Chrome 冷启主线程冻结）；复跑 25/0 PASS，独立 QA 探针三视口过场均 760ms。判定为测试环境冷启抖动，非功能缺陷；不记阻断。
- 既有 WARN 保留：`test-first-hour` Ⅲ-7 陈执事记忆点在自然排期里不可靠（R-19-07 既有 WARN，不算 FAIL）。

## 5. 复现命令

```bash
# 需先有当前 1.0.0 的 dist（npm run build:all）
for t in test-codex test-shijing test-yujian test-endings test-first-hour test-fates test-ledger test-save; do node scripts/$t.mjs; done
node scripts/test-first-card.mjs --json docs/review/w8/qa/logs/test-first-card.json
node scripts/test-title-page.mjs --json docs/review/w8/qa/logs/test-title-page.json
node scripts/test-w7-b5.mjs --json docs/review/w8/qa/logs/test-w7-b5.json
node docs/review/w8/qa/qa-probe.mjs --out docs/review/w8/qa
```
