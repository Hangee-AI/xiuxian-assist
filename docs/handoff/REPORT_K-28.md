# REPORT_K-28 · 无障碍 / 键位 / 字号（W4 K 轨最后一张）

- 卡：K-28 ｜ 轨：K ｜ 分支：`deliver/K-28` ｜ 代码提交：`fb699a7`（基线 `432bc85`，`origin/main`）
- 交付文件：`src/settings.js`（新增 268 行）、`src/scenes.js`、`src/main.js`、`src/pano.js`、`scenes.html`、`index.html`、`docs/ACCESSIBILITY.md`（新增）；本报告
- 未碰：`src/life.js`、`src/data_*`、`scripts/*`、`dist/`、`assets/`、`public/`、`.publish-token`、`keystore`；未跑 vite / build / release-check / publish

## 给 lead 的短版

- **字号三档改成卡面要求的「标准 / 大 / 特大」**：1 / 1.15 / 1.32，正文 17 / 19.55 / 22.44px；老档 `small`、`normal` 统一折算为 `standard`。390×844 特大档实测 `scrollWidth == innerWidth == 390`，面板 374，无横向滚动。
- **高对比度**：正文纯白 `#fff8e8`、面板纯黑、按钮亮金描边、焦点 2px 亮黄；只换颜色，不动布局。标题页 / 山门全景 / 2D 主体三处都吃同一开关。
- **减少动效**：沿用 K-11 的 `html[data-motion="reduce"]`，本卡补齐山门全景页与首屏即时应用；实测设置面板打开后 `document.getAnimations()` 运行中 **0** 条。
- **键位重绑**：主要操作 7 项（新增「交互 / 推进」，默认空格；确认 Enter、返回 Esc 保留）；**数字选卡 1–9 可逐颗重绑**，默认同时认主键盘与小键盘。冲突会明确提示且不覆盖；Esc 永远兜底。设置存 `lingxu.settings.v1`，标题页 / 全景页 / 主体共用。
- **自检**：`node --check` 4/4；`validate-content` **ERROR 0 · WARN 2**；`test-ledger` **222 PASS / 0 FAIL**；`sim-events 40` 正常；K-28 专项 **Node 18 PASS / 0 FAIL + 390×844 headless Chrome 22 PASS / 0 FAIL**。
- **想请 lead 定**：① `main.js` 不在卡面文件列，但依赖备注写了「与 K-27 同改 main.js」，本卡为标题页面板做了最小接入（见 §5）；② 老档 `small` 用户会变成 `standard`（字变大）；③ 数字键重绑目前只覆盖事件卡，斗法浮层 / 秘境的固定 1–4 未改（文件不在本卡范围）。详见 §6。

---

## 1. 改动文件清单

| 文件 | 改了什么 |
|---|---|
| `src/settings.js`（新增） | 统一设置模块：默认值、三档字号、7 个主要操作、9 颗数字键、冲突判断、`applyTextScale / applyContrast / applyReduceMotion / applyAccessibility`；老档归一化；坏设置兜底 |
| `src/scenes.js` | 删除本地重复的设置 / 键位 / 应用函数，改从 `settings.js` 引入；命簿→设置新增「高对比度」「数字选卡」；事件卡键盘入口支持 `interact` 与可重绑数字键 |
| `src/main.js` | 标题页设置面板接入共享模块；新增高对比度、三档字号、数字选卡；启动 `applyAccessibility()` |
| `src/pano.js` | 山门全景启动即应用字号 / 高对比 / 减动效；注入全景页专用 CSS；命簿·设置新增「显示与无障碍」三项 |
| `scenes.html` | `data-fs` 三档（含 xlarge）、高对比 CSS、`<head>` 首屏同步脚本 |
| `index.html` | 标题页三档 `--panel-fs`、高对比 CSS、`<head>` 首屏同步脚本 |
| `docs/ACCESSIBILITY.md`（新增） | 面向玩家 / 维护者的完整说明：入口、档位、键位表、设置结构、代码位置、自检、已知边界 |

`git diff --stat`（代码提交 `fb699a7`）：

```
 index.html |  58 +++++++++++++++-
 scenes.html |  73 ++++++++++++++++++++-
 src/main.js | 176 +++++++++++++++++++++--------------------------
 src/pano.js | 104 +++++++++++++++++++++++++++++++-
 src/scenes.js | 208 ++++++++++++++++++++++++++--------------------------------
 5 files changed, 406 insertions(+), 213 deletions(-)
```

新增文件：`src/settings.js` 268 行、`docs/ACCESSIBILITY.md` 约 130 行。

## 2. 逐条对卡面

### 2.1 字号三档（标准 / 大 / 特大）

| 档位 | `textScale` | 系数 | 正文（17px 基准） | 选项（16px 基准） |
|---|---|---|---|---|
| 标准 | `standard` | 1 | 17px | 16px |
| 大 | `large` | 1.15 | 19.55px | 18.4px |
| 特大 | `xlarge` | 1.32 | 22.44px | 21.12px |

- 实现：`TEXT_SCALES` + `applyTextScale()` 同时写 `<html data-fs>` 与 `--fs-k` / `--panel-fs`；`scenes.html` / `index.html` 在 `<head>` 里先同步应用一次，避免首帧闪默认档。
- 老档：`small` / `normal` → `standard`，`large` 保留，未知值回 `standard`。
- 实测：390×844 特大档 `sw=390`、`iw=390`、面板宽 374；正文计算值 `22.44px`；切回标准档 `17px`。

### 2.2 高对比度

- `highContrast: true` → `<html data-contrast="high">`。
- 主体：正文 / 标题 / 说明纯白；面板、事件卡、底栏卡片纯黑底 + `#ffe7a6` 描边；ghost 按钮黑底白字亮边，gold 按钮亮金底黑字；焦点 2px `#fff200`。
- 标题页：标题、菜单、命簿条、面板文字 / 按钮同样覆盖；背景遮罩加深。
- 全景页：注入 `#k28-a11y-style`，覆盖命簿 / 设置面板与 HUD 文本。
- 实测：设置面板 `background-color = rgb(0, 0, 0)`；ghost 按钮文字 `rgb(255, 248, 232)`；标题页可开关。

### 2.3 减少动效

- `reduceMotion: true` → `<html data-motion="reduce">`；CSS 把全部 `animation` / `transition` 压到 1ms、延迟 0、只跑一次，保留 `forwards` 终态。
- 主体保留 K-11 的 `#atmos` / `#stage::after` 隐藏与热点 `opacity:1` 兜底；全景页补齐 `lifefx` 与通用过渡；系统 `prefers-reduced-motion` 同一套效果。
- JS 侧 `motionReduced()` 继续缩短换图与年牌停顿。
- 实测：设置面板打开后 `document.getAnimations().filter(playState==='running').length = 0`。

### 2.4 键位重绑（交互 / 返回 / 确认 / 数字键）

| 操作 | 默认键 | 可重绑 |
|---|---|---|
| 确认 / 继续 | Enter | 是 |
| 返回 / 取消 | Esc | 是（Esc 始终保留兜底） |
| 交互 / 推进 | 空格 | 是（新增） |
| 舆图 / 人物 / 背包 / 破境 | M / C / B / K | 是 |
| 数字选卡 1–9 | 主键盘 1–9 + 小键盘 1–9 | 是（9 颗逐颗） |

- 冲突判断 `findKeyConflict()` 同时检查：主要操作、数字选卡、系统保留（Esc / N / 方向键 / Tab / 空格）。冲突提示示例：「「M」已经给了「舆图」，换一个。」「「C」已经给了「人物」，换一个。」
- 数字键：默认不写 `digits`，靠 `e.key` 同时认主键盘与小键盘；改任意一颗后整组转自定义（9 个 `KeyboardEvent.code`），只认自定义组；「恢复 1–9」置回 `null`。
- 事件卡：`keyActionOf()` 新增 `interact`；`digitIndexOf()` 替换原 `Number(e.key)`，支持自定义数字键。
- 实测：交互键 Space→J、数字键 1→Q 均即时写进 `lingxu.settings.v1`；把确认改成 M、把数字 2 改成 C 都被拒绝且原值不变。

### 2.5 设置持久化

- 只写 `lingxu.settings.v1`，沿用 `audio-bus.saveAudioSettings()` 的合并写：未知字段与音量字段不会被吃掉。
- 读写归一化：坏 JSON / 非对象按默认；`keymap` 非对象当空；`digits` 非数组当 `null`；字号旧值折算。
- 三处入口共用：标题页「设置」、山门「命簿 · 设置」、主体「命簿 → 设置」。
- 实测：主体设 `xlarge + highContrast + reduceMotion`，导航到标题页后仍为 `fs=xlarge`、`--panel-fs=1.32`、`contrast=high`、`motion=reduce`。

### 2.6 文件范围

只改卡面列出的 `src/settings.js`（新增）、`src/scenes.js`、`src/pano.js`、`scenes.html`、`index.html`、`docs/ACCESSIBILITY.md`，另按卡面依赖备注对 `src/main.js` 做了最小接入（见 §5）。

## 3. 四件套自检（原始输出尾部）

```
== node --check ==
PASS 4/4          # src/settings.js / src/scenes.js / src/main.js / src/pano.js

== validate-content ==
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

== test-ledger ==
===== 222 PASS / 0 FAIL =====

== sim-events 40 ==
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 ...（40 个 64）
事件种类 78，最多：o_pick×480 goal_pick×480 mt_calamity×360 ...
```

> 说明：`sim-events` 的「事件种类」随随机抽样在 78–82 间浮动；本卡未改任何 `data_*` / `life.js`，基线同命令为 80。

## 4. K-28 专项自检（原始输出）

### 4.1 Node：`/workspace/k28-settings-test.mjs`（仓库外）

```
PASS S01 默认字号为 standard
PASS S02 默认高对比度关闭
PASS S03 老档 small/normal 折算 standard
PASS S04 字号档位与系数
PASS S05 写设置持久化且保留未知字段
PASS S06 applyTextScale 写 data-fs 与 --fs-k
PASS S07 applyContrast 开关 data-contrast
PASS S08 applyReduceMotion 开关 data-motion
PASS S09 默认键位含交互 / 返回 / 确认
PASS S10 改键生效，非法键退回默认
PASS S11 Esc 始终是取消兜底
PASS S12 交互键映射
PASS S13 数字选卡默认认主键盘与小键盘
PASS S14 数字选卡可重绑为自定义键
PASS S15 冲突判断：操作 / 数字 / 系统键
PASS S16 自定义数字键与操作键冲突时回落默认
PASS S17 applyAccessibility 一次落四档
PASS S18 坏设置不抛异常

===== 18 PASS / 0 FAIL =====
```

### 4.2 浏览器：`/workspace/k28-browser-test.mjs`（390×844，headless Chrome + CDP）

```
PASS B01 首屏应用特大字号 · {"fs":"xlarge","k":"1.32","contrast":"high","motion":"reduce"}
PASS B02 首屏应用高对比度
PASS B03 首屏应用减少动效
PASS B04 命簿面板可打开
PASS B05 特大档正文约 22.4px · 22.44px
PASS B06 高对比面板背景纯黑 · rgb(0, 0, 0)
PASS B07 高对比按钮文字接近纯白 · rgb(255, 248, 232)
PASS B08 减少动效时无持续动画 · running=0
PASS B08b 390 宽特大档无横向溢出 · {"sw":390,"iw":390,"pw":374}
PASS B09 交互键重绑为 J 并落盘 · {"interact":"KeyJ"}
PASS B10 数字键 1 重绑为 Q 并落盘 · ["KeyQ","Digit2",...]
PASS B11 冲突键不覆盖，提示已给舆图 · confirm=null，面板提示「「M」已经给了「舆图」，换一个。」
PASS B12 数字键不抢操作键，提示冲突 · 数字 2 仍为 Digit2，提示「「C」已经给了「人物」，换一个。」
PASS B13 标准档正文回到 17px · {"fs":"standard","text":"17px"}
PASS B14 高对比度可关闭 · null
PASS B15 标题页继承特大字号 / 高对比 / 减动效 · {"fs":"xlarge","k":"1.32","contrast":"high","motion":"reduce"}
PASS B15b 标题页设置面板含新档位与数字键
PASS B15c 标题页切标准档即时生效
PASS B15d 标题页可关高对比度
PASS B15e 标题页可重绑交互键 · KeyL
PASS B16 主体无未捕获异常 · []
PASS B17 主体无额外 console.error · []

===== 22 PASS / 0 FAIL =====
```

测试副本说明（与 K-13/K-11 同口径）：仓库里没有 `dist/` / `assets/`，浏览器用临时目录把 `scenes.html` 的脚本指向 `./src/scenes.js`；标题页测试副本只去掉 `main.js` 第一行 `import './style.css'`（裸 CSS import 需要 vite）。仓库源文件不含这些 shim，提交内容不受影响。山门全景页因 clone 缺 `three` 依赖与 dist，本卡未做浏览器跑批，只做 `node --check` + 代码走查。

## 5. 依赖状态与合入顺序

- 基线：`origin/main` `432bc85`；K-21 / K-26 / K-27 均已交付但**未合入**（本卡不拿它们的分支当基线）。
- **功能依赖：无**。K-28 只用现有 `save-keys.js` / `audio-bus.js`，不需要 K-21 / K-26 / K-27 的代码。
- **文件重叠**：
  - K-26 改 `src/scenes.js`、`scenes.html`；
  - K-27 改 `src/main.js`、`src/scenes.js`、`index.html`、`scenes.html`；
  - K-28 同改这些文件，冲突点集中在：`scenes.js` 的 `bindArchive()` / 设置面板、`scenes.html` 的 CSS 尾段、`main.js` 的 `openSettings()` / 启动、`index.html` 的 `<head>`。
- **建议合入顺序**：`K-21 → K-26 → K-27 → K-28`（与 `TASKS_WAVE4.md` §2.6 / `DISPATCH_W4_ROUND2.md` 批 6 一致）。K-28 最后合，冲突由 lead 以「保留 K-26/K-27 功能 + 保留本卡设置/无障碍接入」为原则处理。
- 卡面备注「与 K-27 同改 `main.js` 时以先合入者为准」已按此理解执行：本卡对 `main.js` 的改动是最小接入，不碰 K-27 的存档面板逻辑。

### 关于 `main.js` 的范围说明（待 lead 定）

卡面「写哪里」列没有 `main.js`，但依赖备注明确写了「与 K-27 同改 main.js」。标题页的设置面板实际在 `main.js` 里；不接它，标题页只能靠 `index.html` 的首屏脚本被动应用设置，无法切换新档位 / 高对比度。本卡因此对 `main.js` 做了**最小接入**：删除重复的设置/键位函数，改为从 `settings.js` 引入，并在 `openSettings()` 增加三项 UI。若 lead 认定超出卡面范围，可单独回退 `src/main.js`；回退后主体 / 全景仍然完整，标题页只会少「高对比度 / 特大 / 数字键」三块 UI（已存设置仍会生效）。

## 6. 待 lead 定 / 已知边界

1. **老档 `small` 用户字会变大**：卡面要求「标准 / 大 / 特大」，`small` / `normal` 统一折算 `standard`（17px）。如果希望保留「更小」档，需要扩成四档或另开卡。
2. **数字键重绑的生效范围**：目前覆盖 `src/scenes.js` 的事件卡 / 选项直选；斗法浮层 `realm_battle.js`（1/2/3/4）与后山秘境 `realm_map.js`（1/2）仍用固定键，这两个文件不在 K-28 卡面范围。若要求全站生效，建议另开一张卡，或在后续 K-29 移动端收口时一并处理。
3. **高对比度覆盖范围**：标题页、山门全景、2D 主体（面板 / 事件卡 / HUD / 底栏）。后山秘境、剑狱等独立页按各自样式走，未在本卡文件范围。
4. **全景页未跑浏览器**：clone 无 `three` 依赖 / dist，`pano.js` 只做了 `node --check` 与代码走查；lead 合入后建议在实机构建里点一次「命簿 · 设置 → 显示与无障碍」。
5. **`main.js` 范围**：见 §5，需 lead 确认是否接受最小接入。

## 7. 回滚方式

- 整卡：`git revert fb699a7`（或不合入 `deliver/K-28`）。
- 只回退标题页接入：还原 `src/main.js` 到 `432bc85`；`src/settings.js`、`scenes.js`、`pano.js`、两份 HTML 不受影响。
- 只回退高对比度：移除两份 HTML 的 `html[data-contrast="high"]` 规则与 `applyContrast` 调用即可，不影响其他设置。
- 设置数据兼容：回滚后 `lingxu.settings.v1` 里的 `highContrast` / `digits` 会被旧代码忽略，不会坏档；`textScale` 若为 `xlarge`，旧代码会按默认档显示。

## 8. BLOCKED

无。未遇到 3003 / 4042 / 4051；未跑构建 / 发布 / 实机安装；推送状态见最终回复（若远端拒绝，已按约定出 bundle 到共享目录）。
