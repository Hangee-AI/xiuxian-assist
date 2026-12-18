# REPORT_W5-VF3 · 修 A-18R P1（面板隐形去键 + 中屏符山木牌）+ 顶栏右溢与事件卡对比度

> **碰热文件：是**（`scenes.html`、`src/scenes.js`；未碰 `src/style.css`）
> 未改玩法逻辑与数据（未碰 `src/life.js`、`src/data_*.js`、`src/data_ledger*.js`），未重做 UI 布局。

- 日期：2026-12-18
- 基线：`lingxu/integration` @ `cea59fdb53f0b70180718a0b3bff15a9025bb309`
- 交付分支：`deliver/W5-VF3`
- 源码提交：`af74cfddcf8c81ee3d9659934b7b982dae33eb02`
- 复跑口径：A-18R @ `c4784c8` 的 `deliver/A-18R/scripts/`（`build_sites.mjs` / `audit_a18r.py` / `check_panel_overlay.py`）；before = `cea59fd`，after = `af74cfd`；headless Chrome 157，移动视口 390×844 / 七档宽度 375/390/414/768/820/1100/1440，DPR=1。
- 结论：**PASS**。A-18R 的 2 项 P1 已修；附带 `#hud-line` 右溢与事件卡 4 类对比度回退已收；验收命令全绿，计数与要求一致。

## 1. 改了什么

| 文件 | 位置 | 改动 |
|---|---|---|
| `scenes.html` | L1366-1369 | 面板打开时 `#map-dock` 整层让位规则补上 `body:has(#panel-root.open) #map-dock * { pointer-events: none; }`，禁用子按钮 `#dock-next-go` 显式的 `pointer-events:auto`（P1-①） |
| `src/scenes.js` | L2147-2160 | `clampSpotLabels()` 收集避让块（`#hud-btns` / `#vitalcard` / `#vc-res`）时去掉 `opening/first-run` 的 `quiet` 跳过；开场遮罩期间这些块仍占同位置，木牌直接让开，遮罩退场后不再压住（P1-②） |
| `scenes.html` | L3397-3398 | ≤640 舆图 12 个木牌槽位后补第 13 块「御剑云游」槽位（`--mx: 50%; --my: 46.5%`，第三排中间空位）；修当前基线 J-01 新增木牌落回默认 30% 压住人物卡/山门 |
| `scenes.html` | L3904 | ≤820 `#hud-line` 增加 `box-sizing: border-box`，`width: 100%` 不再把 padding/border 撑出右边界 10px |
| `scenes.html` | L3571、L3594、L3646 | 事件卡 `ev-age` / `ev-tail` / `ev-note` / `ev-keyhint` 字色由 `--lx-ink-faint`（0.46）调为 `rgba(242, 232, 213, 0.56)` |
| `scenes.html` | L3631-3634 | `.lx-opt .ev-num` 选项序号字色 `rgba(232, 201, 138, 0.72)`、`opacity: 1`（原 0.45 × 0.82） |

## 2. P1-① 面板打开时隐形「去」按钮抢命中

复跑 `check_panel_overlay.py`（390×844，18 个面板状态）：

| 指标 | 改前（`cea59fd`） | 改后（`af74cfd`） |
|---|---:|---:|
| 18 个面板 `goSteals` | **18 / 18 true** | **0 / 18（全部 false）** |
| `#dock-next-go` 计算 `pointer-events` | `auto` | `none` |
| `#dock-next-go` 中心 `elementFromPoint` | `#dock-next-go` | 面板内控件（`DIV.bs`、`DIV.panel-text`、`BUTTON.btn` 等，均在 `#panel-root` 内） |
| 与隐形按钮矩形几何相交的面板 | guide / alchemy / fu / library / shop（5 个） | 同 5 个（仅几何相交；中心命中已归还面板按钮） |
| 18 个面板中心命中自身（`check_panel_centers.py`） | — | **18 / 18 通过**（`panelCenterInsidePanel=true`） |
| 图鉴全展开 `cx-item` 命中 ≥44px | 320 / 326 可见（6 失败、5 被 `#dock-next-go` 遮挡） | **331 / 331 通过（0 失败、0 遮挡）** |

发光/遮挡明细：改前 `#dock-next-go` 44×44 @ `l=324.2,t=617.1` 在 18/18 面板中心被命中；改后 `pointer-events:none`，18/18 面板中心与按钮中心都落回面板自身或其内部控件，`panel-centers-after.json` 逐项记录。有效命中恢复同时反映在触控清点：`panel-alchemy` `<44px` 4→1、`panel-fu` 3→1、`panel-codex` 4→3、`panel-codex-all-open` 9→3（6 条 cx-item 失败清零）。

## 3. P1-② 768/820「符山 · 朱砂崖」被人物卡遮挡

`matrix` 舆图状态七档实测（人物卡 `#vitalcard` 在 768/820 为 `x18–260, y134–239`）：

| 宽度 | 改前符山 rect | 改前×人物卡 | 改前中心命中 | 改后符山 rect | 改后×人物卡 | 改后中心命中 |
|---|---|---|---|---|---|---|
| 375 | 42.9,559.4–144.6,605.4 | 0 | self | 同左 | 0 | self |
| 390 | 46.6,559.4–148.4,605.4 | 0 | self | 同左 | 0 | self |
| 414 | 52.6,559.4–154.4,605.4 | 0 | self | 同左 | 0 | self |
| **768** | 64.3,211–166.1,257 | **101.8×28（2850.4px²）** | **#vitalcard** | **64.3,245–166.1,291** | **0** | **self** |
| **820** | 72.1,211–173.9,257 | **101.8×28（2850.4px²）** | **#vitalcard** | **72.1,245–173.9,291** | **0** | **self** |
| 1100 | 100.3,211–229.7,257 | 0 | self | 同左 | 0 | self |
| 1440 | 151.3,211–280.7,257 | 0 | self | 同左 | 0 | self |

根因：`clampSpotLabels()` 在开场 `opening` / 首局 `first-run` 时跳过 blockers，且遮罩退场后没有二次重排；768/820 符山落在 `y=26%`（中心 234），与人物卡底 239 相交 28px。修后木牌下移到 `top 245`，与人物卡留 6px 间隙。

附带：当前基线含 J-01 新增第 13 块木牌「御剑云游」，≤640 落在默认 `--my:30%` 与山门/人物卡重叠；补第三排中间槽位后 375/390/414 木牌互撞与人物卡遮挡均归零（见 §7 重叠表）。

## 4. 附带 · `#hud-line` 右溢 10px

| 宽度 | 改前 `#hud-line` 右溢（裁切） | 改后右溢 | 文档横向溢出（改前/改后） |
|---|---:|---:|---:|
| 375 | 10px | **0** | 0 / 0 |
| 390 | 10px | **0** | 0 / 0 |
| 414 | 10px | **0** | 0 / 0 |
| 768 | 10px | **0** | 0 / 0 |
| 820 | 10px | **0** | 0 / 0 |
| 1100 | 0 | 0 | 0 / 0 |
| 1440 | 0 | 0 | 0 / 0 |

改后 390 胶囊边界 `l=12, r=378`（改前 `r=400`），容器裁切消除。

## 5. 对比度回退（事件卡 `lg_med_open`）

| 角色 | 改前（390 / 1440） | 改后（390 / 1440） |
|---|---|---|
| `ev-age` 十六岁 | 4.02 / 4.02 | **5.34 / 5.34** |
| `ev-tail` 尾注 | 4.04 / 4.04 | **5.50 / 5.50** |
| `ev-keyhint` 数字键提示 | 隐藏 / 4.02 | 隐藏 / **5.50** |
| 选项序号 `ev-num` | 2.60 & 2.54 / 2.60 & 2.54 | **6.33 & 6.70 / 6.33 & 6.68** |
| 卡内 `<4.5:1` 项数 | 4 / 5 | **0 / 0** |
| 正文 `ev-body` | 12.31 / 12.31 | 12.31 / 12.31（未动） |

字号与行高未动（正文 17px/1.9、18px/1.85）；卡内 `<13px` 项数仍为 4 / 6（本卡只收对比度回退，未改字号）。高对比度模式规则不变。

## 6. 44px 触控对照（A-18R 脚本）

| 口径 | 改前 | 改后 | 变化 |
|---|---:|---:|---:|
| 界面状态数 | 47 | 47 | — |
| 全部状态可见交互实例 | 785 | 791 | +6（被遮挡的 5 条图鉴 + 山门恢复可见） |
| 全部状态 `<44px` 实例 | 203 | **187** | **-16** |
| 46 初始状态（不含图鉴全展开）实例 | 439 | 440 | +1 |
| 46 初始状态 `<44px` | 194 | **184** | **-10** |

逐状态变化：

| 状态 | 改前可见 / `<44` | 改后可见 / `<44` | 说明 |
|---|---:|---:|---|
| `panel-codex-all-open` | 346 / 9 | 351 / 3 | 5 条曾被隐形「去」遮挡的图鉴恢复可见；cx-item 失败 6→0（331/331 通过） |
| `panel-codex` | 34 / 4 | 34 / 3 | `承业` 等 cx-item 可见 14 条全过 |
| `panel-alchemy` | 13 / 4 | 13 / 1 | 「缺料」等被隐形按钮压住的有效宽恢复 |
| `panel-fu` | 11 / 3 | 11 / 1 | 同上 |
| `map` | 28 / 2 | 29 / 1 | 御剑云游不再重叠，命中 ≥44；山门不再被遮 |
| `map-hud-more` | 33 / 12 | 34 / 11 | 同上 |
| `map-people-open` | 28 / 5 | 28 / 4 | 同上 |
| `panel-world` | 6 / 6 | 5 / 5 | 动态内容 ±1（A-18R 已注明同类波动） |
| 其余状态 | 不变 | 不变 | 存量 <44px 仍按原清单保留，不在本卡范围 |

## 7. 重叠数对照（舆图 `map`，内容重叠 = 木牌×木牌 + 木牌×块 + 块×块）

| 宽度 | 改前重叠数 | 改后重叠数 | 改后剩余 |
|---|---:|---:|---|
| 375 | 2 | **0** | — |
| 390 | 2 | **0** | — |
| 414 | 2 | **0** | — |
| 768 | 2 | **1** | 宗门广场 · 测灵根 × 宗门百宝阁 14.9×10（A-18R P2 存量） |
| 820 | 2 | **1** | 宗门广场 · 测灵根 × 宗门百宝阁 8.6×10（A-18R P2 存量） |
| 1100 | 1 | 1 | 宗门广场 · 测灵根 × 宗门百宝阁 2.4×10（A-18R P2 存量） |
| 1440 | 0 | **0** | —（仅 `#hud` 透明外框相交，不计内容重叠） |

- 768/820 改前 2 项 = `符山×vitalcard`（本卡 P1-②）+ `宗门广场×百宝阁`（A-18R P2 存量）；改后只剩后者。
- 375/390/414 改前 2 项 = J-01 新增第 13 块 `御剑云游×山门 75.8×33.3`、`御剑云游×vitalcard 75.8×8.8`；补槽位后归零。
- 木牌×HUD 内容块全档 0；`#hud` 透明外框相交与 A-18R 一致（1100/1440 渡劫台外框，不接收点击）。

## 8. 验收命令（最终 `af74cfd` 复跑，日志在 `deliver/W5-VF3/evidence/`）

```text
$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/test-first-hour.mjs
PASS 88 · FAIL 0 · WARN 1
WARN 项：Ⅲ-7 陈执事记忆点在自然排期里不可靠

$ node scripts/test-endings.mjs
===== 99 PASS / 0 FAIL =====

$ node scripts/test-save.mjs
===== 15 PASS / 0 FAIL =====

$ node scripts/test-goals.mjs
PASS 41 · FAIL 0
五幕目标验收通过。

$ node scripts/check-chain.mjs
OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）
（退出码 0；OK 项全部输出见 evidence/check-chain.log）
```

A-18R 复跑（端口只用 8815/8816，未用 4042/3003）：

```text
$ git archive c4784c8 deliver/A-18R/scripts | tar -x -C /tmp/a18r-scripts --strip-components=3
$ node /tmp/a18r-scripts/build_sites.mjs --repo /workspace/repo --before-ref cea59fd --after-ref af74cfd --out /tmp/a18-run2 --deps /tmp/a18r-deps/node_modules
$ python3 /tmp/a18r-scripts/audit_a18r.py --after http://127.0.0.1:8816 --before http://127.0.0.1:8815 --out /workspace/repo/deliver/W5-VF3
$ python3 /tmp/a18r-scripts/check_panel_overlay.py --after http://127.0.0.1:8816 --before http://127.0.0.1:8815 --out /workspace/repo/deliver/W5-VF3/results
$ python3 deliver/W5-VF3/scripts/check_panel_centers.py --base http://127.0.0.1:8816 --out deliver/W5-VF3/results/panel-centers-after.json
panel centers: 18/18 OK
```

## 9. 截图（`deliver/W5-VF3/shots/`，真实 Chrome 渲染，像素尺寸已校验）

| 画面 | 1440×900 | 390×844 | 768×900 / 820×900 |
|---|---|---|---|
| title | `after-title-1440x900.png` | `after-title-390x844.png` | — |
| map | `after-map-1440x900.png` | `after-map-390x844.png` | `after-map-768x900.png` / `after-map-820x900.png` |
| map-hud-more | `after-map-hud-more-1440x900.png` | `after-map-hud-more-390x844.png` | — |
| event-long | `after-event-long-1440x900.png` | `after-event-long-390x844.png` | — |
| event-result | `after-event-result-1440x900.png` | `after-event-result-390x844.png` | — |
| panel-bio | `after-panel-bio-1440x900.png` | `after-panel-bio-390x844.png` | — |
| panel-codex | `after-panel-codex-1440x900.png` | `after-panel-codex-390x844.png` | — |
| title-settings | `after-title-settings-1440x900.png` | `after-title-settings-390x844.png` | — |

另含 before 关键对比 6 张：`before-title-*`、`before-map-*`、`before-event-long-*`（390/1440）。

**关键截图**

![after-map-390](../../deliver/W5-VF3/shots/after-map-390x844.png)
![after-map-1440](../../deliver/W5-VF3/shots/after-map-1440x900.png)
![after-map-768](../../deliver/W5-VF3/shots/after-map-768x900.png)
![after-map-820](../../deliver/W5-VF3/shots/after-map-820x900.png)

## 10. 交付物与复跑

- 报告：`docs/handoff/REPORT_W5-VF3.md`、`deliver/W5-VF3/REPORT_W5-VF3.md`
- 证据：`deliver/W5-VF3/results/`（A-18R before/after 的 touch / matrix / hotspots / readability / panel-overlay + `panel-centers-after.json`）、`deliver/W5-VF3/evidence/`（6 个验收命令日志）、`deliver/W5-VF3/shots/`（24 张）
- 脚本：`deliver/W5-VF3/scripts/check_panel_centers.py`（18 面板中心命中证明）
- 改动范围：仅 `scenes.html`、`src/scenes.js`；未改玩法逻辑/数据，未重做布局。

## 11. 未做 / 限制 / 交付记录

- 未修 A-18R P2 存量（768/820/1100 宗门广场×百宝阁木牌互撞、按钮与图鉴 40–42px 存量、卡内 `<13px` 小字、petal2d 实验页），按卡只收 P1 与指定附带项。
- 未跑 `vite` / `build-*` / `release-check` / `publish.sh` / 部署；未 push 其他分支。
- 无真机 Android/iOS 与 Firefox/Edge 实测；测量环境与 A-18R 一致为 headless Chromium。
- Token 仅经临时 `GIT_ASKPASS` + 环境变量传入，未写入 remote URL / 报告 / JSON / 日志；remote URL 为 `https://github.com/Hangee-AI/xiuxian-assist.git`。
- 分支：`deliver/W5-VF3`，基线 `lingxu/integration` @ `cea59fdb53f0b70180718a0b3bff15a9025bb309`
- 源码提交：`af74cfddcf8c81ee3d9659934b7b982dae33eb02`
- 源码 + 报告 + 证据提交：`012e3721abe56514f072e574b2531292c8cff8e3`
- `git push origin HEAD:refs/heads/deliver/W5-VF3` 原始输出（exit 0）：

```text
To https://github.com/Hangee-AI/xiuxian-assist.git
 * [new branch]      HEAD -> deliver/W5-VF3
```

- `git ls-remote origin refs/heads/deliver/W5-VF3` 原始输出（push 后核对）：

```text
012e3721abe56514f072e574b2531292c8cff8e3	refs/heads/deliver/W5-VF3
```

- remote URL 已核对为 `https://github.com/Hangee-AI/xiuxian-assist.git`（无 token）；token 仅走临时 `GIT_ASKPASS` + 环境变量，未落盘、未进报告/日志。
- 说明：上表为「源码 + 报告 + 证据」提交 `012e372` 的推送核对；之后仅回填本节交付记录形成一次 docs 提交，源码与证据内容不变。
