# W7-J00 · 灵墟补卡：云游 J-00 三机位（山门 / 剑冢 / 后山）

> **热点文件标注（顶部）**
> - `src/yujian/main.js`：顶部已加 `W7-J00` 触碰标注；仅新增 `shotMode` 分支、输入接管、机位导演接线与 debug 口；未改移动/技能/落点/回山主流程，未改路由与存档 key。
> - `yujian.html`：顶部已加 `W7-J00` 触碰标注；新增顶栏「机位 P」按钮、机位条 `#shot-ui`、色调叠加层 `#shot-grade` 与对应 CSS；未改原有 DOM id / 路由 / 存档 key。
> - 新增文件：`src/yujian/shots.js`（三机位参数与光照/雾/粒子/色调导演）、`scripts/test-w7-j00.mjs`（64 项验收）。
> - 未触碰：`src/yujian/world.js`、`src/scenes.js`、`src/yujian-bridge.js`（路由/存档 key 均未改）。

- 基线：`lingxu/integration @ b00c2f2`
- 原文核对：`docs/handoff/DISPATCH_W7_BRILLIANT.md @ main b348172` 的 B5 卡 ——「云游 J-00：截图级三机位 + 加载页 …… 山门 / 剑冢 / 后山：初始机位构图、光照、雾、粒子、色调，各至少 1 个『可直接当主视觉』的机位；首帧 ≤2.5 秒；加载进度 / 提示；1440 本地 FPS ≥45。交付：截图 6 张 1920 + 录屏 20s + 性能数字。」
- 上一轮范围：`deliver/W7-B5 @ 66baf56` 只做了加载页与场景过场；本轮只补 J-00 三机位，**不重复实现加载页/过场**（本轮未新增 `w7b5.js` 逻辑，未改加载页）。

---

## 1. 交付内容

| 项 | 位置 |
|---|---|
| 交付目录 | `deliver/W7-J00/`（`REPORT_W7-J00.md`、`HANDOFF.txt`、`result.json`、`capture_w7_j00.py`、`test-w7-j00.mjs`、`SHA256SUMS.txt`） |
| 报告 | `docs/handoff/REPORT_W7-J00.md` |
| 证据目录 | `docs/review/w7/J00/`（1440 / 390 / 1920 截图、2 段录屏、`capture.json`、`logs/`） |

### 1.1 三机位交互入口（与既有操控共存）

- 顶栏新增 **「机位 P」**（`#btn-shot`）：进入当前区域机位（山门/剑冢/后山）；再按 `P` 或 `Esc` 退出。
- 机位条 `#shot-ui`：山门 / 剑冢 / 后山 / 退出机位；桌面右底、390 竖屏底部居中，按钮 ≥44px，无横向溢出。
- 键盘：`P` 进出；机位中 `←/→` 或 `1/2/3` 切换三机位；`H` 隐藏/显示机位字幕与机位条；`Esc` 退出。
- URL：`?shot=gate|sword|backhill` 直接进机位；`?ui=0`（或 `?clean=1`）隐藏机位 UI 出纯主视觉；`?nointro=1` 关闭初始 2.3s 山门开场机位（默认开场机位任意按键/点击立即交还操控）。
- **冲突保护**：机位中按任意移动/技能键（W/A/S/D/Space/C/Shift/技能等）或点画布，先立即退出机位并原样继续原按键逻辑；`beginLandingCG`、`resetAll`、`debug.teleport/cast/look/sim/landNow/journal/firstPerson` 均先 `exitShot({instant:true})` 再走原流程；退出时逐项还原相机 fov/环境/曝光/雾/天空/粒子组与 HUD。
- **不改**：存档只写云游 key `lingxu.yujian.v1`；路由保持 `scenes.html?scene=map` / `index.html` / `shijing.html?from=yujian`。

---

## 2. 逐机位参数表

> 相机/目标为世界坐标（场景米），fov 为垂直视场角（度）。完整逐项值（含天空 14 项 uniform、粒子/雾配置）见 `src/yujian/shots.js` 与 `deliver/W7-J00/result.json`。

### 2.1 山门 · 云阶（`gate`）

| 项 | 桌面（1440×900 / 16:9） | 竖屏（390×844） |
|---|---|---|
| 相机位 | `[1.0, 4.6, 57.5]` | `[1.6, 5.0, 68.0]` |
| 注视点 | `[-0.4, 7.5, 41.6]` | `[-0.3, 7.7, 41.6]` |
| fov | 48° | 60° |
| 构图 | 低机位正面偏右 3/4，牌坊全高+石阶+前景人影，双幡左右框景 | 竖裁居中，牌坊全高+天空余量，人影居中石阶 |
| 光照 | 暖金侧顺光：sun `#ffd2a0` × 2.75，offset `[52,40,36]`；hemi `#d6e6e8/#4a4334` × 1.02；exposure 1.16 | 同左 |
| 雾 | `#c7d4cc`，密度 0.0044（三机位最薄） | 同左 |
| 粒子 | 金尘 84 粒（牌坊前 26×15×20 区域）+ 低雾 8 片（石阶 16–30m） | 同左 |
| 色调 | 右上暖金 radial 20% + 左下青墨 28% + 上下暗角渐变 | 同左 |
| 阴影焦点 | `[0, 7.0, 41.5]` | 同左 |

### 2.2 剑冢 · 万剑（`sword`）

| 项 | 桌面 | 竖屏 |
|---|---|---|
| 相机位 | `[6.5, 8.5, 30.0]` | `[8.0, 10.5, 33.0]` |
| 注视点 | `[14, 23, -14]` | `[14, 24, -14]` |
| fov | 55° | 60° |
| 构图 | 巨剑中轴全高（剑尖收进上缘），锁链双弧拉向两侧，左下剑冢幡/远山门塔，前景剑林与岩山框景 | 竖裁巨剑全高+锁链+远塔，剑林贴底 |
| 光照 | 冷月背侧光：sun `#d6e8ef` × 2.0，offset `[40,44,-30]`；hemi `#c2dce6/#2c3a40` × 1.05；exposure 1.06 | 同左 |
| 雾 | `#9db7bd`，密度 0.0062 | 同左 |
| 粒子 | 冷晶屑 90 粒（巨剑上下 36×32×30）+ 暖烬 34 粒（剑台周围）+ 低雾 10 片 | 同左 |
| 色调 | 左上冷青 20% + 右下暖橙 14% + 暗角 | 同左 |
| 阴影焦点 | `[14, 10, -14]` | 同左 |

### 2.3 后山 · 三界门（`backhill`）

| 项 | 桌面 | 竖屏 |
|---|---|---|
| 相机位 | `[2.5, 8.0, -20.5]` | `[2.2, 8.6, -15.5]` |
| 注视点 | `[-0.3, 5.8, -45.0]` | `[-0.2, 6.6, -45.0]` |
| fov | 52° | 77° |
| 构图 | 偏右高位俯看落台，三座门并列+中门后镇岳楼+右侧瀑布，地面八卦落台入前景，避开 `(-1,-22)` 插剑与 `(±6.6,-24.5)` 石柱 | 竖裁三界门+镇岳楼+瀑布，落台压底 |
| 光照 | 青蓝夜/暮色：sun `#bcd6e0` × 1.8，offset `[-34,34,18]`；hemi `#8fc0cc/#24343a` × 1.12；exposure 1.08 | 同左 |
| 雾 | `#8ea9ac`，密度 0.0072（三机位最厚） | 同左 |
| 粒子 | 青萤 52 粒（门前）+ 暖灯烬 42 粒（镇岳楼）+ 水雾 10 片 + 落台雾 6 片 | 同左 |
| 色调 | 左上青碧 24% + 中下灯橙 17% + 暗角 | 同左 |
| 阴影焦点 | `[0, 6, -42]` | 同左 |

### 2.4 退出还原基准（实测）

退出机位后：`shot=''`、`bodyClass=''`、fog `#aebfbb / 0.0055`、exposure `1.133`、camera fov `60`（1440 与 390 一致，见 `capture.json` 的 `restore`）。

---

## 3. 证据清单

### 3.1 截图

| 目录 | 文件 | 说明 |
|---|---|---|
| `docs/review/w7/J00/1440/` | `1440-01-gate.png` / `1440-02-sword.png` / `1440-03-backhill.png` | 1440×900 三机位纯主视觉（隐藏 HUD/机位 UI） |
| | `1440-00-normal-hud.png` | 正常云游 HUD（含顶栏「机位 P」） |
| | `1440-04-shot-ui.png` | 机位 UI 态（字幕 + 机位条高亮） |
| `docs/review/w7/J00/390/` | `390-01-gate.png` / `390-02-sword.png` / `390-03-backhill.png` | 390×844 三机位竖屏主视觉 |
| | `390-00-normal-hud.png` / `390-04-shot-ui.png` | 390 正常 HUD 与机位 UI（机位条不溢出） |
| `docs/review/w7/J00/1920/` | `1920-01..03-*.png` + `1920-00/04` | 1920×1080 主视觉 3 张 + HUD/机位 UI 各 1 张（与 B5 已交付 6 张 1920 合计 ≥6） |

### 3.2 录屏

| 文件 | 规格 | 内容 |
|---|---|---|
| `docs/review/w7/J00/videos/1440-j00.mp4` | 1440×900 · 25.76s | 真实交互录屏：正常 HUD → 顶栏「机位 P」→ 山门 → 剑冢 → 后山（三机位 UI 与画面切换） |
| `docs/review/w7/J00/videos/390-j00.mp4` | 390×844 · 23.16s | 真实交互录屏：正常 HUD → 机位三切 → 退出回正常 HUD/操控 → `P` 再进 → `→` 切机位 → `Esc` 退出 |

> 录屏在无 GPU 沙箱下由真实 Chromium 页面采集；因 1440 软渲染 rAF 约 0.2 fps，采集脚本在点击后立即落位同一机位并强制渲染一帧（正常运行时仍是 720ms 平滑过渡），未用静图拼接。

### 3.3 数据/日志

- `docs/review/w7/J00/capture.json`：逐视口三机位实际相机/环境/渲染统计、退出还原、软件 FPS/加载耗时、错误列表、录屏步骤状态。
- `docs/review/w7/J00/logs/`：`test-yujian.log`、`test-w7-j00.log`、`validate-content.log`、`test-first-hour.log`、`check-chain.log`、`build-all.log`、`release-check.log`、`node-check.log`。
- `deliver/W7-J00/result.json`：结构化结果与门禁汇总。

---

## 4. 门禁结果

| 门禁 | 结果 | 备注 |
|---|---|---|
| `test-yujian` | **PASS 39 · FAIL 0** | `docs/review/w7/J00/logs/test-yujian.log` |
| `test-w7-j00`（本卡新增） | **PASS 64 · FAIL 0** | 三机位参数/光照雾粒子色调/入口/不冲突/边界/热点标注 |
| `validate-content` | **ERROR 0 · WARN 2** | 既有 2 条 WARN（标题重复「丹房起火」、第一幕第二笔挂靠） |
| `test-first-hour` | **PASS 88 · FAIL 0 · WARN 1** | 既有 Ⅲ-7 记忆点 WARN |
| `check-chain` | **OK** | 剑狱账只多一行、runs 只 +1 |
| `build:all` | **exit 0** | 日志 `logs/build-all.log` |
| `release:check` | **exit 0，全部通过** | 日志 `logs/release-check.log` |
| `test-yujian-duel` | **N/A（基线不存在）** | 基线 `lingxu/integration@b00c2f2` 无 `scripts/test-yujian-duel.mjs`（该脚本属已交付但未合并的 `deliver/W7-D2 @ 02fe400`）；本卡未合并 D2，未伪造 63 项结果 |
| 语法检查 | `node --check src/yujian/main.js src/yujian/shots.js` PASS | 另 `node --check` 新增脚本 |

浏览器功能实测（390/1440，`capture_w7_j00.py` 同环境脚本）：
- 顶栏按钮进/出、三机位 UI 切换、`P`/`←→`/`1-3`/`Esc`/`W` 交还操控、`?shot=`/`?ui=0`/`?nointro=1` 均通过；无 pageerror / console error。
- 退出机位环境精确还原（见 §2.4）；`390` 归一化后 `scrollWidth == innerWidth`，机位条不溢出。
- 落点/回山回归：机位中调用 `teleport('backhill') + landNow()` 能先退出机位并进入原落地 CG，`cg-return` / `cg-shijing` 节点与 `lingxu.yujian.v1` 存档结构未变。

---

## 5. 性能数字（诚实口径：真机 FPS 标 BLOCKED）

本沙箱无 GPU，WebGL 实际运行在 **`ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)`** 软件光栅上：

- **真机 / 有 GPU 环境 1440 本地 FPS ≥45：`BLOCKED`（本沙箱无法测真机帧率，不编数字）。**
- **首帧 ≤2.5 秒：`BLOCKED`（软件光栅下桌面 loadMs≈16.0s / 390≈12.0s / 1920≈21.8s，与基线/J-00 既往报告同因）。**
- 软件渲染实测（仅作环境记录，不代表真机）：rAF fps 1440≈1.4、390≈1.2、1920≈0.7（录屏采样时 1440 rAF≈0.2）；`buildMs` 1440≈1.64s、390≈1.56s、1920≈2.96s。

**可测量的替代指标（已入 `capture.json`）：**

| 指标 | 1440×900 | 390×844 | 说明 |
|---|---|---|---|
| JS 逻辑步进（`sim` 30 步均摊） | **0.347 ms/帧** | **0.257 ms/帧** | 不含 GPU 光栅；45fps=22.2ms/帧，逻辑预算余量约 64× |
| draw calls（山门/剑冢/后山） | 428 / 340 / 220 | 374 / 239 / 195 | 与基线同量级，三机位无额外 drawcall 爆炸 |
| triangles（山门/剑冢/后山） | 184,682 / 166,718 / 117,214 | 181,776 / 159,304 / 117,026 | 三机位粒子仅 3 组 Points + 雾 sprite，切机仅切 `visible` |
| points（山门/剑冢/后山） | 184 / 224 / 194 | 92 / 112 / 97 | 三机位专属粒子（含既有云海/流萤） |
| geometries / textures | 314–318 / 46 | 270–288 / 37–38 | 与基线同量级 |
| 机位切换开销 | apply 仅改 uniform/材质常量 + 切 3 组 visible | 同左 | 不重编译着色器、不新建几何体（粒子组启动时预建） |

> 结论：可验证部分（绘制预算、CPU 步进、无泄漏/无报错、三机位环境还原）均通过；**真机 FPS 与首帧时长需在有 GPU 的机器上用同一 capture 脚本补测确认**。

---

## 6. 已知边界 / 合并提示

1. **B5 与 D2 未合并进本卡基线**：本分支基于 `lingxu/integration@b00c2f2`，不含 `src/w7b5.js` 与 D2 的 `duel.js`。J-00 三机位为独立模块 `src/yujian/shots.js`，与本轮加载页改动无重复；合并 B5/D2 时 `src/yujian/main.js` 的 `onKeyDown`/`pointerDown`/`boot` 与 `yujian.html` 顶部/顶栏为热点位，需按顶部 `W7-J00` 标注对齐。
2. **390 后山竖屏**：为保证三座门/镇岳楼/瀑布同框使用 77° fov，左右门柱外侧略有裁切（见 `390-03-backhill.png`），属竖裁取舍。
3. **自动开场机位**：普通进入默认 2.3s 山门机位（任意输入立即交还操控）；自动化脚本可加 `?nointro=1`，或调用 `debug` 时自动退出机位（已对所有既有 debug 口加保护）。
4. 未 push `integration`/`main`、未 force。

---

## 7. 复现

```bash
cd /workspace/repo
node scripts/build-yujian.mjs
node scripts/test-yujian.mjs            # PASS 39
node scripts/test-w7-j00.mjs            # PASS 64
node scripts/validate-content.mjs       # ERROR 0 · WARN 2
node scripts/test-first-hour.mjs        # PASS 88 · FAIL 0 · WARN 1
node scripts/check-chain.mjs            # OK
npm run build:all && npm run release:check
python3 deliver/W7-J00/capture_w7_j00.py --out docs/review/w7/J00
```
