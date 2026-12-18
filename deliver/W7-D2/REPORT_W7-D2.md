# REPORT_W7-D2 · 云游斗法点（三区各 1 个）

- 日期：2026-12-19（Asia/Shanghai）
- 交付分支：`deliver/W7-D2`（基线 `lingxu/integration@d769fbb`；派单 `main@b348172`；未推 `integration`/`main`，未 force）
- 依据：`docs/handoff/DISPATCH_W7_BRILLIANT.md` **D2 卡面**、`docs/handoff/RULINGS_2026-12-18.md`（含 R-18-08）
- 范围：只做 **D2 云游斗法点**；未回退/重写 D1 斗法 2.0、D3 丹符手感、D5 破境演出；未改路由、存档 key、版本号；未新增图片/音频文件

> **碰热文件顶部标注段**
> - 碰热文件：**`src/scenes.js`**（另有 `yujian.html` / `src/yujian/*` / `src/yujian-bridge.js` 非四热文件）。
> - `src/scenes.js`：`L1-7` 加 `W7-D2 标注段`；`L5729-5755`（`tryClaimYujianReturn`）把斗法见闻 `claim.duelFresh` 与首次灵石 `claim.duelLingshi` 合并进既有云游归来结算与编年史；`L5758-5787`（`showYujianReturn`）沿用 `info.labels`，斗法见闻标签随 `YUJIAN_LABELS` 自动显示。
> - **未动**：`src/life.js`、`scenes.html`、`src/main.js`（D1/D3/D5 所在与四热文件）；D1/D3/D5 相关测试全部保持 0 FAIL。
> - **未改**：路由、存档 key（仍只写 `lingxu.yujian.v1`；新增字段 `duelSeen` 在该键内部，不新增 localStorage key）、版本号、内容口径。

---

## 1. 结论摘要

| 项 | 结果 |
|---|---|
| 三区斗法点 | 山门`gate_duel`（山门试剑 / 守山石傀）、剑冢`sword_duel`（剑冢引剑 / 残阵剑影）、后山`backhill_duel`（三界问剑 / 心渊剑影）；每区 1 个 |
| 玩法 | 靠近点出现提示（空格 / E / 点提示开战）→ 三拍「凝势 2000ms → 破绽 1200ms」→ 在破绽窗口按 **空格 / 左键** 命中；**命中 3 次**为胜 |
| 时长 | 固定 3×(2000+1200)=**9600ms（9.6s）**，落在 8–12 秒；浏览器实测 `elapsedMs=9600`（胜/败一致；命中时刻 2183 / 5383 / 8583ms 等） |
| 成功奖励 | 首次胜：**+1 条斗法见闻 + 灵石**（8 / 10 / 12）；写入 `lingxu.yujian.v1.duelSeen`；重战不再重复计赏 |
| 失败 / 重试 | 三拍走完未满 3 剑判未中；**不扣见闻/灵石**，可点「再战一场」、按空格或左键原地重试（`attempts+1`） |
| 主循环 | **未改** `updateMovement` 与 `cast` 函数体；只在输入层接管 `space/左键`、在 `frame` 增一行 `if (duel.active) updateDuel(dt)` |
| 遮挡上限 | 面板面积 / 视口 **≤30%**（`DUEL_OCCLUSION_CAP=0.30`，CSS `max-height` + `max-width` 兜底）；实测 1440 最大 **10.76%**，390 最大 **26.35%**；`#duel` 透明层 `pointer-events:none`，只有按钮可点 |
| 降级路径 | `reduceMotion`（含系统 `prefers-reduced-motion`）与 **低画质** 都走 `#duel.reduced`：静态圆环/无动画/无 3D 命中特效与震屏；低画质另在首帧降 `pixelRatio=0.7`、关阴影/抗锯齿；逻辑与 9600ms 不变 |
| 门禁 | `node --check` 491/491（变更文件全过）；`validate-content` ERROR 0 · WARN 2；`test-first-hour` 88/0/1；`test-endings` 99/0；`check-chain` OK；`build:all` exit 0；`release:check` 全部通过；`test-yujian` **39/0**；`test-yujian-duel` **63/0** |
| 证据 | `docs/review/w7/D2/`：1440×900 / 390×844 截图 20 张、两视口录屏（59.48s / 27.84s）、`browser-evidence.json`、可复跑 `capture.py`、`logs/` |

---

## 2. 改动文件与行号（基线 d769fbb 后）

| 文件 | 行号 | 改动 |
|---|---|---|
| `src/yujian/duel.js`（新增，201 行） | L11-31 | 常量：`DUEL_ROUNDS=3`、`DUEL_PREP_MS=2000`、`DUEL_WINDOW_MS=1200`、`DUEL_TOTAL_MS=9600`、`DUEL_OCCLUSION_CAP=0.30`、三区 `YUJIAN_DUELS`（坐标/话术/见闻/灵石 8/10/12） |
| | L33-58 | `createDuelState` / `yujianDuelDef` |
| | L60-103 | `duelTap`（只有破绽窗口且本拍未命中才算一剑；空招不扣、重复按不叠加）/ `duelStep`（固定时长推进、逐拍结算） |
| | L105-201 | `duelRetry` / `duelRoundInfo`（尝试数+1、保留降级位、UI 摘要） |
| `src/yujian/world.js` | L10 | 引入 `YUJIAN_DUELS` |
| | L1001-1018 | 在既有 6 个见闻光点之后生成 3 个斗法点标记（`FX.addLightPoint` 后 `ctx.points.pop()`，不并入 6 条探索见闻） |
| | L1129 | 返回对象新增 `duels` |
| `src/yujian/main.js` | L1-18 | 文件头标注 + 引入 `src/yujian/duel.js` |
| | L66 | `INIT_PREFS = duelPrefs()`：低画质在首帧即降 `antialias`/阴影/`pixelRatio(0.7)` |
| | L126-136 | 斗法状态 `duel` / `nearDuel`（独立于移动与技能） |
| | L180-199 | 斗法 DOM 引用 |
| | L249-267 | 见闻册新增「斗法见闻 · 三区各一」3 条（主进度仍 6 条探索见闻） |
| | L299-307 | `setPrompt` 支持自定义按键文案（斗法提示显示「空格」） |
| | L312-559 | 斗法演出层：`duelPrefs`（读 `lingxu.settings.v1` / 系统 reduce / `?reduce=1` / `?low=1`）、`applyDuelView`（圆环进度、pips、结果面板、`reduced` 降级类）、`startDuel` / `retryDuel` / `closeDuel` / `onDuelFinished`（落盘 `duelSeen`、+见闻/灵石、音效与 3D 命中特效）、`updateDuel`、`duelPress` |
| | L1101-1109 | `interact`：靠近斗法点时开始斗法 |
| | L1120-1202 | 输入层：斗法中左键/空格出剑、Esc 收势、阻止拖拽/技能；站在提示前空格开战（优先于升降）；未改 `updateMovement` / `cast` |
| | L1287-1315 | `updateInteraction`：新增斗法点探测（半径 7.2m）与提示；斗法中清提示 |
| | L1419 | `frame` 内新增 `if (duel.active) updateDuel(dt)`（不改移动/技能主循环体） |
| | L1515-1562 | `window.__yujian` 调试口：`duelInfo/duelPoints/duelWins/startDuel/duelHit/duelRetry/closeDuel/gotoDuel` |
| | L1598 | `sim()` 同步推进斗法（无头证据/测试用） |
| | L1610-1622 | 绑定「再战一场 / 收势」按钮；斗法中禁用见闻册/技能条点击 |
| `yujian.html` | L372-468 | W7-D2 样式：底部斗法面板（不挡世界、按钮 ≥44px）、圆环/破绽/三拍 pips、结果/重试、`#duel.reduced` 静态降级、`prefers-reduced-motion`、390 适配与 `max-height` 遮挡兜底 |
| | L511-534 | 斗法 DOM：`#duel` / 面板 / 圆环 / 提示「空格 左键 命中 3 次 · 8–12 秒」/ 结果 / 重试/收势按钮 |
| `src/yujian-bridge.js` | L8-27 | 引入 `YUJIAN_DUELS`，导出 `YUJIAN_DUEL_INSIGHTS`（3 条）并并入 `YUJIAN_LABELS`；`YUJIAN_INSIGHTS` 仍为 6 条 |
| | L42-66, L78 | `normalizeYujianSave` 归一 `duelSeen`（过滤原型键）与 `landing.duel`；旧档默认空 |
| | L115-120 | `yujianDuelSeenList` |
| | L146 | `markYujianLanding` 快照 `duel` 已胜列表 |
| | L155-180 | `computeYujianClaim` 返回 `duelFresh / duelLingshi`；原 `fresh/lingshi/merit/wu` 公式不变 |
| | L183-189 | `commitYujianClaim` 同时标记 `claimedSeen[duelFresh]`，保证只领一次 |
| `src/scenes.js`（热文件） | L1-7, L5729-5755 | 顶部标注 + `tryClaimYujianReturn` 合并 `duelFresh/duelLingshi`（灵石入账、编年史记事）；`showYujianReturn`（L5758-5787）自动显示斗法见闻标签 |
| `scripts/test-yujian-duel.mjs`（新增，214 行） | 全文 | 63 条验收：三区定义、状态机与 9600ms、失败/重试、reduceMotion/低画质、桥结算只领一次、静态接线、`updateMovement`/`cast` 未含斗法改动 |
| `docs/review/w7/D2/capture.py`（新增，415 行） | 全文 | 真实 Chromium 截图/录屏/实测 JSON（真实键盘与鼠标事件；无头慢帧用 `__yujian.sim` 推进时间轴） |

未改：`src/life.js`、`scenes.html`、`src/main.js`、`src/duel_v2.js`、`src/alchemy.js`、`src/break-cine.js`、`src/data_*.js`、`src/save-keys.js`、`package.json`、`scripts/test-yujian.mjs`。

---

## 3. 规则与手感

### 3.1 三拍时间轴（每场 9.6 秒）

| 拍 | 阶段 | 时长 | 界面提示 | 输入 |
|---|---|---:|---|---|
| 第 1 剑 | 凝势（环收拢） | 2000ms | 「凝势 · 看准破绽」+ 点目文案 | 此时按 空格/左键 = 空招（不扣，提示一句） |
| 第 1 剑 | **破绽** | 1200ms | 「破绽 · 出剑！」+ 「按 空格 / 左键 · 命中这一剑」 | 命中 1 剑；同拍重复按不叠加 |
| 第 2 剑 | 同上 | 2000+1200ms | 同上 | 命中第 2 剑 |
| 第 3 剑 | 同上 | 2000+1200ms | 同上 | 命中第 3 剑 |
| 结算 | 结果 | — | 胜：见闻 + 灵石；未中：可再战 | 点击/空格/左键重试或收势 |

- 结算在 **9600ms** 触发；胜利需 3/3，少于 3 剑判未中；无论胜败都走满三拍，保证 8–12 秒节奏一致。
- 三区各自一套对白与见闻，坐标互相错开且不压 6 个探索见闻点/落地圈：
  - `gate_duel`：山门 `(8.4, 47.5)`，+灵石 8
  - `sword_duel`：剑冢 `(21.5, -11.5)`，+灵石 10
  - `backhill_duel`：后山 `(10.4, -33.2)`，+灵石 12

### 3.2 奖励与存档隔离

- 云游页只写 `lingxu.yujian.v1`；胜场记录在 `duelSeen`（`duel_gate/duel_sword/duel_backhill`）。浏览器实测 `Object.keys(localStorage) = ['lingxu.yujian.v1']`，主档 `lingxu.save.v1` 未被创建/改动。
- 落地回主游戏时 `computeYujianClaim` 额外返回 `duelFresh` 与 `duelLingshi`；`scenes.js` 走既有 `life.addLingshi` 与 `life.log` 正常入口入账；同一条斗法见闻只发一次（`claimedSeen` 记录）。
- 探索见闻仍为 6 条、折算公式 `n*2 灵石 / +n 道行 / ≥3 悟+1` 未改；斗法见闻在见闻册单独一节，不改变 `J-01` 的 6/6 口径。

---

## 4. 遮挡上限与降级路径（实测）

### 4.1 遮挡上限

| 视口 | 阶段 | 面板矩形 | 面积占比 | 是否横向溢出 |
|---|---|---|---:|---|
| 1440×900 | 破绽窗口 | `620×209` | **10.00%** | 否（scrollW=1440） |
| 1440×900 | 未中结果 | `620×225` | **10.76%** | 否 |
| 1440×900 | 胜利结果 | `620×225` | **10.76%** | 否 |
| 390×844 | 破绽窗口 | `374×177` | **20.11%** | 否（scrollW=390） |
| 390×844 | 未中结果 | `374×213` | **24.20%** | 否 |
| 390×844 | 胜利结果 | `374×232` | **26.35%** | 否 |

- 口径：`DUEL_OCCLUSION_CAP = 0.30`；CSS 兜底桌面 `max-height: min(42vh,324px)`、390 `max-height: min(28vh,260px)` + 面板 `width: min(620px,100%)`；实测最大值 **26.35% < 30%**。
- 结果态隐藏舞台圆环（`#duel.result .duel-stage { display:none }`），避免重复文案与遮挡膨胀。
- `#duel` 外层透明 `pointer-events:none`，只有「再战/收势」按钮可点；世界画面与顶部品牌保留可见。斗法期间隐藏底部技能条/触控盘/操作提示（`body.duel-on`），不新增全屏遮罩。

### 4.2 降级路径（`reduceMotion` / 低画质）

| 模式 | 触发 | 行为 | 实测（`browser-evidence.json`） |
|---|---|---|---|
| 正常 | 默认 | 圆环收拢 + 破绽脉冲 + 3D 命中环/闪/碎光 + 轻震屏 + 音效 | 1440/390 均 3 剑胜，`elapsedMs=9600` |
| `reduceMotion` | 设置 `lingxu.settings.v1.reduceMotion=true` / 系统 `prefers-reduced-motion` / `?reduce=1` | `#duel.reduced`：圆环与中心静态、无 CSS 动画/过渡、跳过 3D 命中特效与震屏、音效用更轻的 `clink`；三拍时长与判定不变 | 1440 / 390 均 3 剑胜 `9600ms`；`aim.transition=0s`、`aim.transform=none`、`aim.animation=none`、`core.animation=none`；无 pageerror/404 |
| 低画质 | 设置 `quality='low'` / `?low=1` | 与 `reduceMotion` 同一 `#duel.reduced` 静态演出；另在首帧 `pixelRatio=0.7`、关阴影、关抗锯齿、跳过 3D 命中特效 | 1440/390 均 3 剑胜 `9600ms`；`renderer.pixelRatio=0.7`、`shadow=false`；无 pageerror/404 |

---

## 5. 验证命令与真实输出

```bash
cd /workspace
node --check src/yujian/duel.js src/yujian/world.js src/yujian/main.js src/yujian-bridge.js src/scenes.js scripts/test-yujian-duel.mjs
node scripts/test-yujian.mjs
node scripts/test-yujian-duel.mjs
node scripts/validate-content.mjs
node scripts/test-first-hour.mjs
node scripts/test-endings.mjs
node scripts/check-chain.mjs
node scripts/release-check.mjs
npm run build:all
```

真实结果（日志见 `docs/review/w7/D2/logs/`）：

```text
node --check：变更文件 rc=0；全仓 tracked JS/MJS 491/491 通过（0 FAIL）
validate-content：ERROR 0 · WARN 2 · 退出码 0
test-first-hour：PASS 88 · FAIL 0 · WARN 1（既有 Ⅲ-7）
test-endings：99 PASS / 0 FAIL
check-chain：OK 剑狱账只多一行、runs 只 +1
build:all：exit 0（云游 yujian.js 1.17 MB / dist/yujian.js 662 KB）
release:check：全部通过（exit 0）
test-yujian：J-01 云游接入 PASS 39 · FAIL 0（未降）
test-yujian-duel：W7-D2 云游斗法 PASS 63 · FAIL 0
回归：test-duel 199/0；test-alchemy 125/0；test-alchemy-feel 14/0；
      test-breaking 108/0；test-breaking-cine 135/0；
      test-actions 75/0；test-fates 87/0；test-save 15/0
```

---

## 6. 浏览器实测与证据（`docs/review/w7/D2/`）

- 采集脚本：`docs/review/w7/D2/capture.py`（真实 Chromium 1440×900 / 390×844；真实键盘 `Space`、鼠标左键 `page.mouse.click`、真实点击「再战一场」）。
- 说明：无头 SwiftShader 下 3D 场景帧率仅约 0.3–1.6 fps，**时间轴用页面内置调试口 `__yujian.sim(1/30 步长)` 推进**，输入仍走真实浏览器事件；游戏时钟实测 `9600ms`，纯状态机 63 条断言同样验证 9600ms（真实 60fps 下墙钟=游戏时钟）。两视口全流程无 pageerror、无 404、无 console error、无横向溢出。

### 6.1 两视口流程实测

| 视口 | 区域 | 命中输入 | 命中时刻（游戏时钟 ms） | 结果 | 结算 |
|---|---|---|---|---|---:|
| 1440×900 | 山门（先未中→重试→胜） | 空格 ×3 | 2183 / 5383 / 8583 | 未中（0 剑）→ 重试（attempts=2）→ 胜 | 9600ms |
| 1440×900 | 剑冢 | **左键 ×3** | 2483 / 5367 / 8517 | 胜 | 9600ms |
| 1440×900 | 后山 | 左键 / 空格 / 左键 | 2483 / 5417 / 8567 | 胜 | 9600ms |
| 390×844 | 山门（先未中→重试→胜） | 空格 ×3 | 2183 / 5383 / 8583 | 未中 → 重试 → 胜 | 9600ms |
| 390×844 | 剑冢 | **左键 ×3** | 2483 / 5367 / 8517 | 胜 | 9600ms |
| 390×844 | 后山 | 左键 / 空格 / 左键 | 2483 / 5417 / 8567 | 胜 | 9600ms |

- 首次胜利：`duelWins = {duel_gate:true, duel_sword:true, duel_backhill:true}`；未中结果 `hits=0, misses=3, elapsedMs=9600`，不扣资源；重试按钮点击后 `phase=prep, attempts=2`。
- 降级：`1440-reduced` / `1440-low` / `390-reduced` / `390-low` 均 3 剑胜、`elapsedMs=9600`、`reduced=true`；`1440-low`/`390-low` 的 `renderer.pixelRatio=0.7`、`shadow=false`；`1440-reduced` 仅关动效保留原画质（`pixelRatio=1, shadow=true`）。

### 6.2 证据文件

- 截图 1440：`1440-01-gate-approach.png`、`1440-02-gate-window.png`、`1440-03-gate-fail.png`、`1440-04-gate-win.png`、`1440-05-sword-window.png`、`1440-06-sword-win.png`、`1440-07-backhill-window.png`、`1440-08-backhill-win.png`、`1440-reduced-window.png`、`1440-low-window.png`
- 截图 390：`390-01..08` 同结构 + `390-reduced-window.png`、`390-low-window.png`
- 录屏：
  - `videos/duel-d2-1440.mp4`：**59.48s**（5,119,149 B，1440×900 H.264；原始无头录制 98.88s，按 ≤60s 口径截取尾部 59.5s，含起势→三键命中→胜利结果）
  - `videos/duel-d2-390.mp4`：**27.84s**（1,106,059 B，390×844）
- 数据：`browser-evidence.json`（场景、命中时刻、遮挡占比、降级、录屏探针）
- 日志：`logs/node-check.log`、`logs/node-check-all.log`、`logs/validate-content.log`、`logs/test-first-hour.log`、`logs/test-endings.log`、`logs/check-chain.log`、`logs/build-all.log`、`logs/release-check.log`、`logs/test-yujian*.log`、`logs/test-*.log`

---

## 7. 已知限制

1. **无头 SwiftShader 时间轴**：本机无头浏览器 3D 帧率极低，浏览器证据用内置 `sim` 以 1/30 步长推进时间轴；真实 60fps 设备按帧 `dt` 走同一状态机（上限 `dt=0.05`），总时长 9600ms。录屏 1440 原始 98.88s，已按 ≤60s 截取尾部斗法段 59.48s。
2. **斗法中移动/技能暂停**：不改 `updateMovement`/`cast` 函数体；斗法开始时清空输入并在输入层拦截空格/左键/数字键/拖拽，Esc 可收势；收势或结束即恢复原操作。
3. **已胜可再战**：三区斗法点胜后仍可再战，但首次之后不再重复发见闻/灵石（结果页明示「本次不计新赏」）。
4. **斗法见闻不进 6 条主册**：为保持 J-01「6 条探索见闻」与 `test-yujian` 39/0 不降，斗法见闻在见闻册单独一节（3 条），主进度仍 `x/6`；主游戏归来结算已合并入编年史。
5. **音效复用**：未新增音频文件/台账条目；复用云游既有 `sound.slash/clink/pickup/chime/boom/seal`，降级减少音效层数。
6. **D2 范围外**：未实现 D4/D6/D7，未改任何内容数字口径（R-18-08），未改版本号/路由/存档 key；未推 `integration`/`main`、未 force。

---

## 8. 交付与推送状态

- 代码/报告/证据提交：`02fe400fb458479268eac00da3f43e7ee0614557`（`feat(W7-D2)`）
- 交付目录提交：`6aeea0d34eae95d8ac67dda72bb410818ea65079`（`docs(W7-D2)`，含报告副本/截图/录屏/校验和/HANDOFF）
- 推送命令：`GH_TEMP_TOKEN=<token> GIT_ASKPASS=<临时脚本> git -c credential.helper= push origin refs/heads/deliver/W7-D2:refs/heads/deliver/W7-D2` → `push_rc=0`（`* [new branch] deliver/W7-D2 -> deliver/W7-D2`）
- `ls-remote` 实测（推送后）：
  - `deliver/W7-D2` = `6aeea0d34eae95d8ac67dda72bb410818ea65079`（本回填提交随后快进，最终 tip 以 `ls-remote` 为准）
  - `lingxu/integration` = `d769fbb3aaf542aa1b3ac48c3cc04084aa4cb382`（未动）
  - `main` = `60b7e3abd7e160971e56ede01dc412d49b8c5a16`（未动；D2 派单文读自 `main@b348172`）
- 未触发 403；token 仅经临时 `GIT_ASKPASS`（Username→`x-access-token`，Password→token）使用，已清 `credential.helper`，脚本已清理，未写入报告/日志/remote。
- 交付目录：`deliver/W7-D2/`（报告副本、`browser-evidence.json`、`capture.py`、`shots/`、`videos/`、`logs/`、`scripts/`、`diffstat.txt`、`git-log.txt`、`SHA256SUMS.txt`、`HANDOFF.txt`）。
