# REPORT_A-27 · 无障碍复查（只报不改）

- 日期：2026-12-18（Asia/Shanghai）
- 仓库：`https://github.com/Hangee-AI/xiuxian-assist.git`
- 基线：`lingxu/integration` @ `cea59fd`（`git rev-parse HEAD` = `cea59fdb53f0b70180718a0b3bff15a9025bb309`）
- 交付分支：`deliver/A-26`（A-26 / A-27 / A-28 三卡同一分支，报告分文件）
- 范围：字号三档 / 高对比度 / 减少动效 / 键位重绑（主操作 + 数字选卡）/ 键盘全流程 / `lingxu.settings.v1` 持久化与跨页共用
- 纪律：**`src/` 一行未改**；本卡只新增审计脚本、原始输出、截图与报告
- 环境：Linux 容器 + Node v22.23.4；`dist/` 由本机 `npm run build:all` 生成；Playwright 1.61 + 系统 Chrome 157.0.8103.38（headless，`--use-gl=swiftshader` 软件渲染），静态服务 `cache-control: no-store`

---

## 0. 结论：PASS

1. **字号三档**：`standard / large / xlarge` 三档在标题设置面板与事件卡上均生效，正文实测严格递增，1440 与 390 全部 **无横向溢出**（`scrollWidth - innerWidth = 0`）。
2. **高对比度**：`html[data-contrast="high"]` 生效；正文由低对比灰 `rgba(217,211,198,.42)` 变为 `rgb(255,248,232)`、面板底变 `rgb(0,0,0)`、描边变 `rgb(255,231,166)`，标题/事件卡同样落位。
3. **减少动效**：`html[data-motion="reduce"]` 生效；标题面板按钮过渡 `0.2s → 0.001s`，舆图 13 个热点 `animation-duration/transition-duration = 0.001s` 且 `opacity=1`（不会停在透明）。
4. **键位重绑**：主操作默认 `Enter / Esc / 空格 / M / C / B / K`；`map` 由 `M` 改为 `J` 落盘并实测生效；重复键与保留键（空格）被拒绝且有提示；数字选卡 `1` 改为 `Q` 落盘并在事件卡选中第 1 项；恢复默认正常。
5. **键盘全流程**：标题 Tab 顺序可达 `#menu-new`；设置面板可由键盘打开、Tab 焦点困在面板内、Esc 关闭并把焦点还给 `#menu-settings`；首局「启航 → 定身份（少女）→ 命格浮层 → 首卡『你从哪儿来』→ 数字键 1 选出身 → 回车继续 → 去广场测灵根」**全程零鼠标**，最后落在广场测灵根面板（焦点 `#roll`），`pageerror=0`。
6. **跨页共用与老档**：同一份 `lingxu.settings.v1` 在标题页与主游戏生效；老档 `textScale:'small'` 读为 `standard`，`highContrast` 保留生效。

**未发现 P0 / P1。** 有 2 条 P2 观察（不影响功能，见 §5）。

---

## 1. 验收项与实测数据

### 1.1 字号三档（`scripts` 断言 + 截图）

标题页设置面板（`.panel-body` 随 `--panel-fs` 缩放，1440/390 结果一致）：

| 档位 | `html[data-fs]` | `--fs-k` / `--panel-fs` | `.panel-body` 字号 | 横向溢出（1440 / 390） | `lingxu.settings.v1.textScale` |
|---|---|---:|---:|---:|---|
| standard | `standard` | 1 / 1 | 16 px | 0 / 0 | `standard` |
| large | `large` | 1.15 / 1.15 | 18.4 px | 0 / 0 | `large` |
| xlarge | `xlarge` | 1.32 / 1.32 | 21.12 px | 0 / 0 | `xlarge` |

主游戏事件卡（`.ev-body` / 选项；1440×900 与 390×844）：

| 档位 | 正文 1440 | 正文 390 | 选项字号 | 选项高 1440 / 390 | 横向溢出 1440 / 390 |
|---|---:|---:|---:|---:|---:|
| standard | 18 px | 17 px | 16 px | 50 / 52 px | 0 / 0 |
| large | 20.7 px | 19.55 px | 18.4 px | 53 / 53 px | 0 / 0 |
| xlarge | 23.76 px | 22.44 px | 21.12 px | 57 / 57 px | 0 / 0 |

- 事件卡在 xlarge 390 下 `.ev-body` 可滚动区 `clientH=256 / scrollH=256`（长正文未撑破卡宽，选项区未被挤出横向）。
- 高对比度叠加 xlarge：事件卡正文 `rgb(255,248,232)`、底 `rgb(0,0,0)`、描边 `rgb(255,231,166)`、溢出 0。

### 1.2 高对比度 / 减少动效

| 项 | 改前实测 | 改后实测 | 落盘 |
|---|---|---|---|
| 标题设置面板正文色 / 面板底 / 描边 | `rgba(217,211,198,.42)` / `rgba(0,0,0,0)` / `rgba(232,201,138,.18)` | `rgb(255,248,232)` / `rgb(0,0,0)` / `rgb(255,231,166)` | `highContrast:true`，重载后仍 `data-contrast="high"` |
| 标题面板按钮过渡（减少动效前→后） | `0.2s` | `0.001s` | `reduceMotion:true`，重载后仍 `data-motion="reduce"` |
| 舆图热点（减少动效，13 个） | — | `animation-duration:0.001s`、`transition-duration:0.001s`、`opacity:1` | 重载后仍 `data-motion="reduce"` |

### 1.3 键位重绑（`lingxu.settings.v1.keymap / digits`）

| 动作 | 操作 | 结果 | 提示/证据 |
|---|---|---|---|
| 改主操作 | 设置面板点 `[data-kbind="map"]` → 按 `J` | `keymap={"map":"KeyJ"}`，按钮文案 `J` | toast「舆图」改成 J。 |
| 重复键冲突 | 点 `[data-kbind="bag"]` → 按 `J` | 拒绝；`bag` 仍为 `B`，`keymap` 不变 | toast「J」已经给了「舆图」，换一个。 |
| 保留键冲突 | 点 `[data-kbind="bio"]` → 按 `空格` | 拒绝；`bio` 仍为 `C` | toast「空格」留给系统（Esc / N 静修 / 方向键 / Tab / 空格），换一个。 |
| 改数字选卡 | 点 `[data-dbind="0"]` → 按 `Q` | `digits=["KeyQ","Digit2",…]`，按钮 `Q` | toast 数字键 1 改成 Q。 |
| 数字键冲突 | 点 `[data-dbind="1"]` → 按 `Q` | 拒绝；第 2 颗仍 `2` | toast「Q」已经是数字选卡的第 1 颗，换一个。 |
| 游戏内生效 | 舆图广场按 `M`（旧键） | 仍在广场，未开面板；场景不变 | `old_m_still_plaza={scene:"plaza",panel:false}` |
| 游戏内生效 | 按 `J`（新键） | 触发舆图切换；途中被 10 年回望卡与路线卡拦下，回车/Esc 处理完后落到 `map` | `key_switch_steps` 记录 2 张拦截卡，`new_j_to_map="map"` |
| 默认键 | 按 `C` 开人物面板、Esc 关 | 面板开/关正常 | `bio_open.open=true`，`bio_closed=true` |
| 自定义数字键 | 调试事件卡按 `Q` | 选中第 1 项，`done=true`，结果条「你环顾四周，雾还没散。」 | `pick=0, result="已录 · 二十四岁　你环顾四周，雾还没散。"` |
| 恢复默认 | 点 `#set-kreset` + `#set-dreset` | `keymap={}`、`digits=null`，按钮回到 `M` / `1` | `after_reset` |

> 说明：按 `J` 切舆图时先触发既有「回头看」十年卡与一张路上卡（显 fixture 为 24 岁），用键盘回车/Esc 处理后才落舆图；这是游戏原有排期行为，不是改键失效。

### 1.4 键盘全流程（Chromium 1440，零鼠标）

1. 标题页 Tab 顺序：`menu-continue → menu-new → menu-yujian → menu-shijing → menu-ledger → menu-saves → menu-settings → menu-about → menu-credits → title-yujian-open → title-yujian-close → title-legal-age`。
2. 键盘打开设置：Tab 至 `menu-settings` → Enter 打开面板 → 焦点进入面板（`focus_inside_after_open=true`）；连按 18 次 Tab 焦点始终在面板内（`focus_trapped=true`）；Esc 关闭（`esc_closed=true`）且焦点回到 `menu-settings`。
3. 首局键盘流（无旧档新 context）：
   - Tab 1 次落在 `#menu-new` → Enter → `scenes.html?first=1`；
   - 自动聚焦 `#fr-name`；Shift+Tab 到「少女」→ Enter 选中（`goDisabled=false`）；
   - Tab → `#fr-name`，Tab → `#first-run-go` → Enter；
   - 命格浮层打开，Tab 4 次到「先不选，按常人走」→ Enter；
   - 第一张卡「你从哪儿来」出现（4 个出身选项）→ 数字键 `1` 选「山里人家」→ 进入结果页（`done=true`, `choices=1`）；
   - Enter「继续」→ `#first-run-next` 出现且焦点自动落在 `#first-run-next-go` → Enter → 广场 `测灵根` 面板打开（焦点 `#roll`，`panel_open=true`）。
   - 全程 `pageerror=0`；console 仅有 clone 缺素材的既有 404。

---

## 2. 验收命令与复跑

```bash
# 前置：在仓库根目录（dist 为本地构建产物，已在 .gitignore）
ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci --no-audit --no-fund
npm run build:all

# 全量 A-27 复跑（约 1 分钟；写 docs/handoff/A-27/raw/audit-a27.json）
python3 docs/handoff/A-27/audit-a27.py --out docs/handoff/A-27/raw

# 可分节复跑
python3 docs/handoff/A-27/audit-a27.py --section settings --out docs/handoff/A-27/raw
python3 docs/handoff/A-27/audit-a27.py --section fontscale --out docs/handoff/A-27/raw
python3 docs/handoff/A-27/audit-a27.py --section keys --out docs/handoff/A-27/raw
python3 docs/handoff/A-27/audit-a27.py --section keyboard --out docs/handoff/A-27/raw
```

原始输出：`docs/handoff/A-27/raw/audit-a27.json`（全量分节结果）、`docs/handoff/A-27/raw/audit-a27.log`。
脚本：`docs/handoff/A-27/audit-a27.py`（只读 DOM / localStorage 断言 + 截图，不改 `src/`）。

关键原始值（节选，来自 `audit-a27.json`）：

```text
settings_1440.levels: standard 16px / large 18.4px / xlarge 21.12px, overflow 0/0/0
settings_390.levels:  standard 16px / large 18.4px / xlarge 21.12px, overflow 0/0/0
contrast.after: color rgb(255, 248, 232); bg rgb(0, 0, 0); panelBorder rgb(255, 231, 166)
motion.after:   attr "reduce"; trans "0.001s"
fontscale:      event body 1440 = 18 / 20.7 / 23.76; 390 = 17 / 19.55 / 22.44
keys:           map -> KeyJ; conflict_dup toast "「J」已经给了「舆图」，换一个。";
                conflict_reserved toast "「空格」留给系统（…），换一个。";
                digit 1 -> KeyQ; reset -> keymap {}, digits null
keyboard:       settings_opened_by_keyboard=true, focus_trapped=true, esc_closed=true,
                focus_returned="menu-settings"; keyboard_flow_ok=true, steps=11
legacy_small:   fs="standard", contrast="high", saved={"textScale":"small","highContrast":true}
```

---

## 3. 截图证据（`docs/review/A-27/`，共 23 张）

| 类别 | 文件 |
|---|---|
| 标题设置面板（字号/高对比/减少动效） | `title-settings-standard-1440.png`、`title-settings-standard-390.png`、`title-settings-large-390.png`、`title-settings-xlarge-1440.png`、`title-settings-xlarge-390.png`、`title-settings-highcontrast-1440.png`、`title-settings-highcontrast-390.png`、`title-settings-reducemotion-1440.png`、`title-settings-reducemotion-390.png` |
| 事件卡字号三档 | `event-standard-1440.png`、`event-standard-390.png`、`event-large-1440.png`、`event-large-390.png`、`event-xlarge-1440.png`、`event-xlarge-390.png` |
| 事件卡高对比度 | `event-highcontrast-1440.png`、`event-highcontrast-390.png` |
| 舆图减少动效 / 设置落盘 | `map-reduced-motion-1440.png`、`scenes-map-accessibility-1440.png` |
| 键位重绑 | `keybind-settings-1440.png`、`key-rebind-picked-1440.png` |
| 键盘全流程 | `keyboard-first-card-1440.png`、`keyboard-card-picked-1440.png` |

---

## 4. 限制 / 未做

1. **浏览器范围**：A-27 实机断言在 Chromium 157（headless，SwiftShader）完成；Firefox 的页面加载/断网/旧档在 A-26 矩阵与迁移中覆盖，但未在 Firefox 重复做设置面板与键盘全流程。
2. **页面范围**：标题页 + 主游戏（舆图/事件卡/人物面板/设置面板）已实机覆盖；`panorama.html` 的设置面板未单独实机跑（代码与标题/主体共用 `src/settings.js`）；主游戏内「命簿 → 设置」页签的控件未逐项点击，键位/无障碍状态在实际游戏内通过 `readSettings`/属性生效已验证。
3. **截图部分为测试样本**：事件卡使用 `window.__scene.card({debug:true,…})` 打开固定样本，只为三档字号/对比度对照，不代表真实事件文案。
4. 未跑构建产物之外的线上复验（本卡只对基线 `cea59fd` 本地 `dist` 负责）。

---

## 5. 发现（只记录，不改）

**P0 / P1：无。**

**P2-1（字号覆盖范围）**：字号三档只缩放面板正文与事件卡正文/选项（`--panel-fs` / `--fs-k`），标题页主菜单（`.title-item .ti-cn` 17/19/20px 固定）、次级说明（`src/style.css:1269` `.sr-note` 固定 11px）不随档位变化。实测 `settings_1440.levels.*.rowNoteFont` 三档均为 `11px`，`panelBodyFont` 16→21.12。与大档「只换字不动布局」的既有口径一致，但若希望低视力玩家只看标题/说明也能放大，需另开卡给标题导航与 `.sr-note` 接 `--panel-fs`。

**P2-2（老档键值不重写）**：`lingxu.settings.v1` 里老值 `textScale:"small"` 读档时按 `standard` 生效（`data-fs="standard"`），但 localStorage 原值保留为 `"small"` 直到玩家下次改设置。行为正确（K-28 兼容口径），仅提示后续若做「设置导出/重置」需要知道原值可能仍是旧枚举。

**观察（非缺陷）**：`old_m_still_plaza` 测试里按 `M` 未触发舆图（已改到 J），但按 `J` 时先弹既有十年回望卡/路上卡，需先处理才落舆图；这符合 `fogTo()` 的既有排期设计。

---

## 6. 交付记录

- 分支：`deliver/A-26`（基线 `cea59fd`）
- 本卡新增：`docs/handoff/REPORT_A-27.md`、`docs/handoff/A-27/audit-a27.py`、`docs/handoff/A-27/raw/*`、`docs/review/A-27/*.png`
- 未改任何 `src/`、`scenes.html`、`index.html`、`package.json` 源码/配置；未改其余卡报告。
- 远端证据（提交后回填）：见本文件末尾 §6.1。

### 6.1 远端证据（提交后回填）

- 本地提交：`d69956b342e0e2491c4974cbc41c74af54454110`
- `git push origin HEAD:refs/heads/deliver/A-26`（exit 0）：`* [new branch] HEAD -> deliver/A-26`
- `git ls-remote origin refs/heads/deliver/A-26`：

```text
d69956b342e0e2491c4974cbc41c74af54454110	refs/heads/deliver/A-26
```

- 说明：token 仅经临时 `GIT_ASKPASS` + 环境变量传入，未落盘 / 未写入 remote URL / 报告 / 日志。随后仅回填本证据形成 docs-only 提交并推送。
