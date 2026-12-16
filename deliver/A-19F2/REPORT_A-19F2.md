# REPORT_A-19F2 · A-19F 续修（390 触控 44px 全量收口 + 命格浮层压屏）

> 2026-12-17 · A 轨修复
> 基线：`lingxu/integration` @ `9a1e4f3`（LX-INT3；A-19F 的三文件补丁此前未合入，本轮一并带入）
> 交付分支：`deliver/A-19F2`
> 环境：Node v22.23.4 · Chrome 157.0.8103.38（`/opt/google/chrome/chrome --headless=new`，CDP 390×844 `mobile=true` 触摸模拟）
> 性质：只改 4 个源码文件 + 新增本报告与证据；未改 `src/life.js`、数值、事件、`index.html`、`src/main.js`；未跑 `build-*`/`vite`/`release-check`/`publish.sh`，未部署。

## 0. 结论

1. **A-19F 三条源码修复已带到 LX-INT3 基线**（`scenes.html` / `src/scenes-mobile-fix.css` / `src/scenes.js` 打补丁 0 冲突）：390 底栏 6 键 44px、死选择器清理、旧档渡劫四事 4 口径。
2. **A-19F 遗留的 370 处 <44px 已全部收口**：A-19F 报告里逐项列出的 `codex 331 / alchemy 11 / fu 9 / realm 4 / seclude 1 / craft 1 / fu-old 1 / firstrun 1 / yujian 11`，本轮 390 复测 **全部 0 处**（19 个状态合计 0）。
3. **命格浮层 390 压屏已处理**：A-19F 记录的 `.fp-wrap` 内容高 958 / 视口 854（需内部滚 104px）→ 本轮实测 `clientH 846 / scrollH 847`（约 1px 余量），三枚主按钮均 **44px** 且可见可达（末枚 y=804 bottom=848）。
4. **12 项门禁全绿**；390 复测 19 个状态 `Runtime.exceptionThrown = 0`。

## 1. 改动清单（4 个源码文件）

### 1.1 带入 A-19F 补丁（`7000261..9fd68b6` 的 3 个源码文件，`git apply --3way` 0 冲突）

- `scenes.html`：`.dock-act` 44px、404 旧档渡劫四事同源口径、`.fp-actions/.fate-actions` 44px。
- `src/scenes-mobile-fix.css`：44px 触控列表 + 死选择器清理。
- `src/scenes.js`：`TRIB_PLACES/TRIB_NEED` 4 处同源口径（渡劫台/近事/缺失清单）。

### 1.2 A-19F2 新增收口

| 文件 | 位置 / 选择器 | 改动 |
|---|---|---|
| `scenes.html` | `.cx-item`（图鉴条目） | `min-width: 44px; min-height: 44px`；≤560px 媒体查询 `min-height:34px→44px`（解决 317–331 条 38×34） |
| `scenes.html` | `.alch-tab` | `40px→44px`；≤560px `42px→44px` |
| `scenes.html` | `.alch-rec-foot .btn`、`.alch-use`、`.alch-head-row .btn`、`.alch-gather`、`.alch-craft-btn`、`.alch-res-acts .btn` | `34/36/40px` → `44px`（含 ≤560px 的 32/36/40 覆盖） |
| `scenes.html` | `.realm-link`（后山面板 4 个入口） | 加 `min-height:44px; display:inline-flex; align-items:center; padding:0 2px`（原 20px 文本链接） |
| `scenes.html` | `.g12-legacy-banner .btn` / `.g12-old-row .btn` / `.g12-skill-btns .btn` | `36/34/40px→44px` |
| `scenes.html` | `K-10` 触控下限 `.btn` 等 / `#map-dock .dock-dots` / `#dock-next-go` / `.spot.plaque .lab` | `40px→44px`（源码自身即 44，不再依赖构建期注入） |
| `scenes.html` | `.fr-name input`（首局名字输入框） | `min-height:40px→44px` |
| `scenes.html` | `.fate-gitem .btn` / `.bp-fate-btn` | `28/24px→44px` |
| `scenes.html` | `.fp-wrap` + ≤420px 媒体查询 | `box-sizing:border-box`；≤420px 收紧头部/卡片/说明行距（`padding:10px 8px 8px`、`fp-title 21px`、`fate-card padding:9px 10px` 等），把浮层内容从 958 压到 846–847 |
| `src/scenes.js:5940` | `#sec-custom` 输入框（离线自定义年数） | inline style 加 `min-height:44px; box-sizing:border-box`（原 33px） |
| `yujian.html` | `.tbtn` / `.sk` / `#prompt` | 基础样式直接给 `min-height:44px`（`.tbtn` 另加 `min-width:44px; justify-content:center`），不再只在 ≤760px 媒体查询生效（原桌面 27px） |
| `src/scenes-mobile-fix.css` | 44px 列表 | 补 `.cx-item,.alch-tab,.alch-gather,.alch-craft-btn,.alch-use,.alch-rec-foot .btn,.alch-head-row .btn,.alch-res-acts .btn,.realm-link,.fate-gitem .btn,.bp-fate-btn,.fr-name input` |

## 2. 390×844 复测（`deliver/A-19F2/evidence/scan44-after.json`）

口径与 A-19F 一致：`button, a, [role=button], input, select, textarea`；可见（display≠none、visibility≠hidden、opacity≠0）且 rect > 0；宽<44 或 高<44 记 1 处。脚本：`deliver/A-19F2/evidence/scan44-cdp.mjs`（零依赖，Chrome CDP，双击/注入 `src/scenes-mobile-fix.css` 同 A-19F 构建口径）。

| 状态 | 可见交互数 | <44 处 | 错误 | 备注 |
|---|---:|---:|---:|---|
| `scenes-map` | 37 | **0** | 0 | — |
| `scenes-firstrun` | 30 | **0** | 0 | `#fr-name` 原 190×40 → 44（A-19F 遗留 1） |
| `scenes-fate-overlay` | 32 | **0** | 0 | 三主按钮均 44；`.fp-wrap` clientH 846 / scrollH 847（原 958） |
| `panel:gate` | 38 | **0** | 0 | — |
| `panel:alchemy` | 47 | **0** | 0 | 原 11 → 0 |
| `panel:realm` | 41 | **0** | 0 | 原 4（realm-link 20px）→ 0 |
| `panel:seclude` | 43 | **0** | 0 | 原 1（#sec-custom 33px）→ 0 |
| `panel:craft` | 36 | **0** | 0 | 原 1（.btn 40）→ 0 |
| `panel:codex` | 368 | **0** | 0 | 原 331（cx-item 38×34）→ 0 |
| `panel:fu` | 45 | **0** | 0 | 原 9 → 0 |
| `panel:fu-old` | 38 | **0** | 0 | 原 1（.btn 40）→ 0 |
| `panel:shop` | 57 | **0** | 0 | — |
| `panel:tribulation` | 36 | **0** | 0 | — |
| `panel:fate` | 41 | **0** | 0 | — |
| `panel:achievements` | 36 | **0** | 0 | — |
| `panel:mind` | 36 | **0** | 0 | — |
| `panel:ledger` | 35 | **0** | 0 | — |
| `yujian` | 5 | **0** | 0 | 原 11（tbtn 27 / sk 36 / prompt 40）→ 0；本机无 3D 资源，DOM 里只渲染了顶栏 4 键 + prompt，技能格未挂载（见 §4 限制） |
| `shijing` | 5 | **0** | 0 | 只渲染骨架；无溢出/无 44 以下 |
| **合计** | **1006** | **0** | **0** | 19 状态 |

命格浮层实测（`scenes-fate-overlay.extra`）：

```json
{"clientH":846,"scrollH":847,"top":8,"bottom":856,"vh":844,
 "btns":[{"t":"换三张（−1 传承点","y":668,"h":44},{"t":"先不选，按常人走","y":736,"h":44},{"t":"就定这个命格","y":804,"h":44}]}
```

对照 A-19F 报告 §3：390 下 `.fp-wrap` 内容高 958 / 可视 854（确认键 y=799.7）；本轮压到 846/847，三枚按钮 44px，末枚底 848（相对 vh 844 多 4px，面板自身可滚 1px 内到达；不再需要滚动 104px）。

## 3. 门禁复跑（全绿，日志 `deliver/A-19F2/evidence/gates/*.log`）

在 `deliver/A-19F2`（工作树只含上述 4 个源码文件改动）执行：

| 门禁 | 退出码 | 原始摘要 |
|---|---:|---|
| `node --check src/scenes.js` | 0 | OK |
| `validate-content` | 0 | `汇总：ERROR 0 · WARN 2` / `全绿：内容校验通过` |
| `test-ledger` | 0 | `===== 222 PASS / 0 FAIL =====` |
| `test-duel` | 0 | `===== 115 PASS / 0 FAIL =====` |
| `test-alchemy` | 0 | `===== 125 PASS / 0 FAIL =====` |
| `test-shijing` | 0 | `===== 125 PASS / 0 FAIL =====` |
| `test-fates` | 0 | `===== 87 PASS / 0 FAIL =====` / `命格验收通过。` |
| `test-codex` | 0 | `===== 80 PASS / 0 FAIL =====` |
| `test-actions` | 0 | `===== 75 PASS / 0 FAIL =====` / `年度行动验收通过。` |
| `test-first-hour` | 0 | `PASS 88 · FAIL 0 · WARN 1`（既有 Ⅲ-7 WARN） |
| `test-endings` | 0 | `===== 41 PASS / 0 FAIL =====` |
| `test-save` | 0 | `===== 15 PASS / 0 FAIL =====` |
| `check-chain` | 0 | `OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）` |

## 4. 限制 / 未做

- 本机 Chrome 以 `--headless=new` + CDP 复测，未做触摸真点（A-19F 已有 `touch-test-390.json`；本轮只改尺寸/间距，未改事件绑定）。`pageerror=0`。
- `yujian.html` 的本机 DOM 未挂载 3D 技能 `.sk`（缺 `yujian.js` 构建产物），所以本轮 yujian 扫描只覆盖顶栏 4 键 + `#prompt`；`.sk` 的基础/≤760px 两条样式也已改为 `min-height:44px`，但未在真实 3D 页实测——**待 lead 在完整构建上复测**。
- 未改 `src/life.js`、数值、事件、`index.html`、`src/main.js`；未跑 `build-*`/`vite`/`release-check`/`publish.sh`；未部署。
- 未对截图做视觉回归；命格浮层尺寸以 CDP 实测 rect 为准。

## 5. 交付物

- 分支 `deliver/A-19F2`：4 个源码文件改动 + `deliver/A-19F2/REPORT_A-19F2.md` + `deliver/A-19F2/evidence/{scan44-cdp.mjs,scan44-after.json,scan44-before-a19f.json,gates/*.log}`。
- 共享目录 `/trae/shared/agv2_f15dc815ec75bb45107e3bf6787ec4890bc54a10/A-19F2/`：`A-19F2.bundle`、`REPORT_A-19F2.md`、`SHA256SUMS.txt`、`evidence/`。
- push 状态：按约定未尝试远推（本地 bundle 远程无凭证；若 lead 侧执行遇到 403/404 即停手，不自动重试）。

**待 lead 定**：
1. `yujian` 完整构建（含 3D 技能格）复测 44px；
2. 命格浮层末枚按钮底 848 vs vh 844（4px）是否要求完全零滚动（可再压 4px 或接受内部 1px 滚动）。

---

*A-19F2 完 · 2026-12-17 · 只改 4 个源码文件，未动数值。*
