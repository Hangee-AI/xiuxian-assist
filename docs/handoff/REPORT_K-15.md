# REPORT_K-15 · 错误捕获 / 诊断面板 / 本地日志导出

> 分支 `deliver/K-15`（基于 `deliver/K-09` @ `f73581e`）。文件：新 `src/diag.js` + `src/main.js` + `src/scenes.js` + `scenes.html`。不 force，只推本分支。

## 给 lead 的短版

- **卡面只做可观测性**（`unhandledrejection`/`error` 收集、设置里导出、不写数据语义），接不住 `q2_26`（学邪门方子）和 `q2_23`（收徒三选一）——那两件是玩法/执行层改动，本次**没有越界**，仍列在报告 §6。
- **新 `src/diag.js`**：内存环形缓冲 80 条，四类 `error / rejection / console / resource`；`installDiag()` 在 `main.js`（标题页）和 `scenes.js`（主体）各装一次，幂等；只挂监听，不 `preventDefault`、不改 `console.error` 的输出。
- **设置里可导出**：命簿 → 设置 → 「诊断与日志」有计数 + 打开诊断 / 导出日志 / 清空；诊断面板列最近 24 条、计数、导出与清空。导出是纯文本（时间/页面/UA/计数/最近 80 条），**不带存档内容，不自动上传**。
- **不写数据语义**：`diag.js` 没有 `localStorage` 调用（唯一出现是注释），不新增存档键，清空只清内存。
- **关键数字**：正常三档流程错误计数全 0；注入 1 个脚本错误 + 1 个 Promise 拒绝后 `error 1 / rejection 1`；连续 90 个错误后缓冲 `80 / 80`（错误累计 91，只留最近 80）；单条错误时导出的 txt = 353 字符，含报错原文；压满后导出 8943 字节；点设置里的「导出日志」真的落了一个 `lingxu-diag-2026-12-15T11-13-37-798Z.txt`（1 个文件）。
- **验收**：12 类 300 世全 >0；`node --check` / `test-ledger 169` / `test-save 15` / `validate-content ERROR 0` / `sim-events 40 = 64.0` 全过；三档截图；正常流程 console/pageerror/HTTP≥400 = 0。

## 1. 改动表

| 文件 | 位置 | 改动 |
|---|---|---|
| `src/diag.js`（新） | 全文 | 80 条环形缓冲；`diagRecord / installDiag / diagEntries / diagSummary / diagClear / diagText / diagExport`；资源加载失败单独记 `resource`；`console.error` 包装带 `__lxDiag` 防重入 |
| `src/main.js` | L4–L5 | `installDiag()`，标题页也收错误 |
| `src/scenes.js` | L20–L21 | import + `installDiag()`，主体页收错误 |
| `src/scenes.js` | L7582–L7588 | 设置页「诊断与日志」：计数 + 打开/导出/清空 |
| `src/scenes.js` | L7611–L7638 | `panelDiag()`：计数、最近 24 条、导出/清空；`bindDiag()` |
| `src/scenes.js` | L2123 / L2141 / L2350 / L7755 | 注册 `diag` 面板、宽面板、绑定、设置入口 |
| `scenes.html` | L2619–L2635 | `.diag-*` 样式：等宽、可折行；560px 以下单列，无横向滚动 |

## 2. 捕获口径

| 来源 | 记什么 | 不记什么 |
|---|---|---|
| `window 'error'`（捕获阶段） | `message / filename:line / stack` | 没有 message 且 target 是窗口的事件 |
| 资源加载失败（img/script） | `resource` + `currentSrc/src/href` | 不计成脚本错误，避免把缺图混进「代码坏了」 |
| `unhandledrejection` | `reason.message` / `stack` | 不 `preventDefault`，原行为不变 |
| `console.error` | 参数拍平成一行（Error 取 message，对象 JSON） | 不拦 `console.warn/log`；包装后仍调用原函数 |

缓冲满 80 条后丢最旧；`seq` 连续编号，面板里能看出「总共有 91 次，只剩最近 80 条」。

## 3. 实测

**正常流程（三档，未注入错误）**

| 视口 | 设置页「诊断与日志」文案 | pageerror | console.error | HTTP≥400 |
|---|---|---|---|---|
| 1024×536 | 错误 0 · Promise 0 · console 0 · 资源 0 | 0 | 0 | 0 |
| 390×844 | 同上 | 0 | 0 | 0 |
| 1280×800 | 同上 | 0 | 0 | 0 |

**注入错误（1024×536）**

```
before  {"error":0,"rejection":0,"console":0,"resource":0}
after   {"error":1,"rejection":1,"console":0,"resource":0}
capped  {"total":80,"max":80,"error":91}
导出    {"bytes":8943,"chars":7944}（压满后）
单条导出 chars 353，包含 "K-15 导出测试"
UI 下载 /tmp/k15/dl/lingxu-diag-2026-12-15T11-13-37-798Z.txt（1 个文件）
```

截图 `docs/handoff/artifacts/K-15/`：`settings-diag-{1024x536,390x844,1280x800}.png`、`diag-panel-1024x536.png`。

## 4. 12 类不回退

（seed 20261215，与 K-09 同口径；本卡未改 `life.js`）

| 碑 | 还 | 推 | 回 | 无名 | 雷 | 出 | 账 | 井 | 灯 | 魔 | 传 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3 | 3 | 3 | 1 | 10 | 92 | 14 | 25 | 12 | 11 | 7 | 8 |

`0 次：无`；`q2 新触发：井 2 世 · 灯 15 世`。

## 5. 门禁原始输出

```
$ for f in src/*.js; do node --check "$f"; done
（无输出）

$ node scripts/test-ledger.mjs | tail -1
===== 169 PASS / 0 FAIL =====

$ node scripts/test-save.mjs | tail -1
===== 15 PASS / 0 FAIL =====

$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
```

## 6. 缺口（K-15 接不住，留给下一张）

1. **`q2_26` 学邪门方子**：仍是只落 `q2_dark_learn`。要真给方子，需要在卡执行层调 `craft.applyEff`（或给 `life.js` 声明式 `eff` 入口），是玩法改动；本卡是错误捕获，未做。
2. **`q2_23` 收徒三选一**：仍是 `DISCIPLES[0]/[4]`。要补 UI，需把三名候选传进卡面按钮并由 `setDisciple` 接收，是收徒系统改动；未做。
3. **诊断面板没有「一键复制」**：只做下载 txt（卡面写「本地日志导出」），复制到剪贴板在无 HTTPS/无权限时会失败，没加。

## 7. 回滚

- 单笔 revert 本次 commit：删 `src/diag.js`、摘掉两处 `installDiag()`、删设置区与面板、删 CSS；不影响存档与结局。
- 已下载的日志 txt 在用户本机，不回滚。
