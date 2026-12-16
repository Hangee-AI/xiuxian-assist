# REPORT_K-11 · 无障碍 / 设置 / 键位

> 分支：`deliver/K-11`（基于 `deliver/K-10` @ `372dc8a`）。
> 只动卡内文件：`scenes.html`、`src/scenes.js`、`src/main.js`、`index.html`；另加本报告与 `docs/handoff/artifacts/K-11/` 15 张 png。
> 未碰 `src/life.js`、`src/data_*`、构建/发布脚本；未跑 vite/build/release；只推本分支，未 force。

## 给 lead 的短版

- **字号三档，默认真的 ≥16px**：正文 `.panel-text` 小/常/大 = **16.32 / 17 / 19.55px**，事件正文 `.ev-body` = 17.28 / 18 / 20.7px，选项按钮 = 15.36 / 16 / 18.4px。以前 `.panel-text` 会被 `.bf-body div` 这类容器规则压回 **11–12px**（实测人物卡里就是 12px），字号档看着存了却没变；现在按「正文级元素」用更高优先级统一缩放，三档在 390 宽都不出横向滚动。
- **减少动效是真停**：开档后页面里「动画时长 > 10ms 的元素」从 **16 → 0**，`document.getAnimations()` 正在跑的数量 **1 → 0**；舆图热点仍可见（`opacity: 1`），只在雾里闪一下的过场从 900+420ms 压到 40+20ms，「用掉的那一刻」停顿直接跳过。
- **六个主要操作可重绑**：确认 / 取消 / 舆图 / 人物 / 背包 / 破境，存进 `lingxu.settings.v1.keymap`，标题页与「命簿 → 设置」两处都能改。冲突会明确提示：把「人物」也设成 M 时，提示 **「M」已经给了「舆图」，换一个。**，原键不变；数字选卡 / N / 方向键 / Tab / 空格保留给系统，Esc 永远能收面板（兜底）。
- **键盘能从标题走到结算再回标题**：标题 Tab→「启航」→ 定性别/名字 → 开篇卡（数字键 1 + Enter）→ 去广场 → 测灵根（Tab 到「按手于石上」+ Enter）→ 按 N 翻年 → **一世终** → Tab 到「重入轮回」+ Enter → 回到 `index.html`。全程只用键盘，脚本逐步打印，0 异常。
- **读屏语义补齐**：面板统一 `role="dialog" aria-modal="true"` + 用标题当 `aria-label`；开面板把焦点送进第一枚可操作控件，关面板焦点还给原按钮；Tab 在面板内循环；首局两张卡也各自锁焦点；`#toast` / `#prompt` / `#year-result` / 开场引子改为 `role="status" aria-live="polite"`；装饰层 `#bg` / `#atmos` / `#grade` / `#you-layer` / `#fog` 标了 `aria-hidden`。
- **没有回退 K-10 / K-13**：三档 × 四状态（舆图 / 人物卡 / 设置 / 入门）共 12 组，**可点短边最小 40、`<40` 数量 0、横向越界 0、`scrollWidth == innerWidth`、HUD∩人物卡 = false**；引导七步与 20 岁择路兜底未改。
- **自检**：`node --check` 两份 JS 通过；`test-ledger` **169 PASS / 0 FAIL**；`test-save` **15 PASS / 0 FAIL**；`validate-content` **ERROR 0 / WARN 2**；`sim-events 40` **64.0 次/年、62 种事件**。浏览器三档 **pageerror 0 / console.error 0 / HTTP≥400 = 0**。
- **想请 lead 定 / 已知取舍**：见 §7（小档选项 15.36px 是否再抬、Esc 兜底不可重绑、减少动效会连雾层一起收掉）。

---

## 1. 字号档实测

量测方式：headless Chrome 157 + CDP，`getComputedStyle().fontSize`，同一份存档、同一页面（舆图 → 命簿 → 设置 / 事件卡）。

| 档位 | `--fs-k` | `.panel-text` | `.ev-body` | 选项按钮 | 390 宽 scrollWidth / innerWidth |
|---|---|---|---|---|---|
| 小 | 0.96 | **16.32px** | 17.28px | 15.36px | 390 / 390 |
| 常（默认） | 1 | **17px** | **18px** | **16px** | 390 / 390 |
| 大 | 1.15 | **19.55px** | 20.7px | 18.4px | 390 / 390 |

- 修前：`.panel-text` 在人物卡里是 **12px**（被 `.bf-body div` 之类的高特异性容器规则压回去），字号档只在少数元素上生效。
- 修后：`.panel-text` / `.ev-body` / 选项按钮三档都按 `--fs-k` 缩放；次级说明（`.craft-row span/em`、`.bio-sec`）也跟档位走。
- 390 宽 + 大档单独复测：人物卡 `panel 372/372`、设置 `372/372`、事件卡 `365/365`，**无横向溢出**。
- 标题页：`#panel-root .panel-body` 由 14px 抬到 **16px 起**（`index.html` 内联规则 + `--panel-fs` 0.96/1/1.15）。

## 2. 减少动效实测

| 状态 | 动画时长 > 10ms 的元素 | `getAnimations()` running | 舆图热点 `opacity` | 过场 |
|---|---|---|---|---|
| 默认 | **16** | **1** | 1 | 900 + 420ms |
| 减少动效 | **0** | **0** | 1 | 40 + 20ms |

- 机制：`html[data-motion="reduce"]` 把全部 `animation/transition` 压到 1ms、延迟 0、只跑一次（保留 `forwards` 终态，不会停在 `opacity:0`），呼吸光 / 涟漪 / 灵纹这类无限循环动画等于立即定住；`#stage::after` 黑幕与 `#atmos` 雾层直接 `display:none`。
- 同一套规则复制到 `@media (prefers-reduced-motion: reduce)`，系统偏好也生效；标题页的落叶与 `title-bg-motion` 同样隐藏。
- JS 侧不只存值：`fogTo()` 的换图等待按 `motionReduced()` 缩短，`showMoment()` 直接走回调不留停顿。

## 3. 键位重绑

默认（存 `lingxu.settings.v1.keymap`，缺省即默认）：

| 操作 | 默认键 | 说明 |
|---|---|---|
| 确认 / 继续 | Enter | 事件卡选项、落章后的「继续」 |
| 取消 / 返回 | Esc | 收面板、回舆图；**Esc 永远保留为兜底** |
| 舆图 | M | 任意场景回舆图 |
| 人物 | C | 打开人物/属性 |
| 背包 | B | 打开储物袋 |
| 破境 | K | 打开破境 |

实测（改后重载仍生效）：

```
标题页改「舆图」→ P：          "「舆图」改成 P。"
把「人物」也按 M：              "「M」已经给了「舆图」，换一个。"  → 人物仍是 C
改「人物」→ O：                "「人物」改成 O。"  存档 keymap={"bio":"KeyO"}
主体内改「确认 / 继续」→ F：    "「确认 / 继续」改成 F。"  存档 keymap={"bio":"KeyO","confirm":"KeyF"}
刷新后：                       fs=large / motion=reduce / keymap 保留
旧键 M（已改给 P）：            不再打开舆图
Q（取消改成 Q）：               正常收面板，焦点回到 btn-bio
```

- 数字键 1–9、N 静修、方向键、Tab、空格不可重绑（点了会提示「留给系统」）。
- 重绑「确认」后，Enter 不再是全局确认键；焦点落在选项按钮上时仍能靠浏览器原生激活。

## 4. 键盘全流程（只用键盘，脚本原始输出）

```
标题 Tab 次数到启航 = 1
进入页面 = /scenes.html?first=1
首局焦点 = fr-name
Shift+Tab 到性别 = BUTTON         （选中「少女」）
焦点到出发 = first-run-go
开篇卡 0 = 你从哪儿来             （数字键 1 + Enter）
焦点到去广场 = first-run-next-go
现在场景 = 测灵石 · 按手其上
焦点到按手 = roll                 （Enter 测灵根）
测出灵根 = 水灵根
结算面板 = {"open":true,"title":"一世终"}   （N 翻年触发，游戏逻辑进入结算）
焦点到重入轮回 = reborn
回到标题 = {"path":"/index.html","menu":true}
ERRORS []
HTTP>=400 []
```

> 说明：为在一次跑批里走到结算，测试里把寿元压到当年、并写 `story.flags.departed` 走「出门」结局；翻年、开卡、选卡、结算、回标题全部是按键触发的真实路径。

## 5. 读屏语义 / 焦点

| 项 | 修前 | 修后 |
|---|---|---|
| 面板 | 无 `role`、无 `aria-modal`、无名字 | `role="dialog" aria-modal="true" aria-label="<标题>"` |
| 开面板焦点 | 留在原按钮或 `body` | 送进第一枚可操作控件（实测人物卡落在 `.tab on`） |
| Tab | 可跑出面板到背景 | 面板内循环，`Shift+Tab` 反向也闭住 |
| 关面板 | 焦点丢在 `body` | 回到开面板的那枚按钮（实测 `menu-settings` / `btn-bio`） |
| 首局两张卡 | 可 Tab 到被盖住的舆图 | 各自锁焦点；「去广场」出现后自动聚焦 |
| 提示语 | `#toast` 无 live | `#toast` / `#prompt` / `#year-result` / `#opening` = `role="status" aria-live="polite"` |
| 装饰层 | 读屏会把雾、黑幕、字号装饰读进去 | `aria-hidden="true"` |

「命簿 → 设置」重绘后焦点也留在原控件：切标签留在「设置」，改字号留在「大」，改动效留在开关，改键留在对应键按钮。

## 6. 三档 × 四状态回归（K-10 / K-13 未回退）

| 视口 | 状态 | 可达可点 | 最小短边 | <40px | 横向越界 | scrollWidth / innerWidth | HUD∩人物卡 |
|---|---|---|---|---|---|---|---|
| 390×844 | 舆图 | 24 | **40** | **0** | 0 | 390 / 390 | 否 |
| 390×844 | 人物卡 | 5 | **40** | **0** | 0 | 390 / 390 | 否 |
| 390×844 | 设置 | 19 | **40** | **0** | 0 | 390 / 390 | 否 |
| 390×844 | 入门 | 6 | **40** | **0** | 0 | 390 / 390 | 否 |
| 768×1024 | 舆图 | 24 | **40** | **0** | 0 | 768 / 768 | 否 |
| 768×1024 | 人物卡 | 5 | **40** | **0** | 0 | 768 / 768 | 否 |
| 768×1024 | 设置 | 19 | **40** | **0** | 0 | 768 / 768 | 否 |
| 768×1024 | 入门 | 6 | **40** | **0** | 0 | 768 / 768 | 否 |
| 1024×768 | 舆图 | 23 | **40** | **0** | 0 | 1024 / 1024 | 否 |
| 1024×768 | 人物卡 | 5 | **40** | **0** | 0 | 1024 / 1024 | 否 |
| 1024×768 | 设置 | 12 | **40** | **0** | 0 | 1024 / 1024 | 否 |
| 1024×768 | 入门 | 6 | **40** | **0** | 0 | 1024 / 1024 | 否 |

设置页按钮数比 K-10 多（新增字号三档、减少动效、六个改键、恢复默认），全部 ≥40。

## 7. 需要 lead 定 / 已知取舍

1. **小档选项 15.36px**：默认档选项 16px 达标，小档会低于 16。要不要把选项基准抬到 17px（小档 16.32），代价是 390 宽选项更容易折行。
2. **Esc 不能重绑**：取消键改成别的以后，Esc 仍是兜底关闭，避免玩家把自己关在面板里。若要求「取消键完全可换」，需要再确认。
3. **数字键 / N / 方向键 / Tab / 空格不开放**：这些是选卡与系统的命脉，开放会互相打架。
4. **减少动效会连雾层与开场黑幕一起收掉**：视觉上更「干」，但符合「减少非必要动画」；如果希望保留静态雾，把 `#atmos` 从 `display:none` 改为 `opacity:0` 即可。
5. **设置入口没加在 HUD**：仍是标题页「设置」与「更多 → 命簿 → 设置」两处，避免再多一层入口；需要一键可达的话再加。
6. **测试环境无素材**：仓库不含 `assets/`，测试站用 1×1 png 兜底缺图、用 ffmpeg 生成 0.5s 静音 mp3 兜底 BGM，所以能跑到 HTTP 全绿；真实素材路径未改。

## 8. 改动清单

| 文件 | 位置 | 改动 |
|---|---|---|
| `scenes.html` | L10–16 | 三档 `--fs-k`：0.96 / 1 / 1.15，补 `data-fs=normal` |
| | L2570–2614 | K-11 正文缩放（`.panel-text` / `.ev-body` / 选项 / 次级说明）、减少动效全局规则、系统 `prefers-reduced-motion`、`#atmos`/`#stage::after` 收起 |
| | L2632–2634、2690–2726、2734 | 装饰层 `aria-hidden`；`#opening` live；首局面板 `role=dialog`；`#panel-root` 对话框；`#toast`/`#year-result`/`#mind-call` live；`#prompt` live；人物栏 `aria-label` |
| `src/scenes.js` | L189–265 | 设置默认值补 `textScale` / `reduceMotion` / `keymap`；键位表、保留键、`readKeymap` / `keyActionOf`；`applyReduceMotion` |
| | L576–637 | 面板 MutationObserver：`role` / `aria-modal` / `aria-label`、焦点进入与归还、Tab 循环 |
| | L671–702 | 主要操作快捷键（M/C/B/K，可重绑） |
| | L1157–1161、1880、2059 | `showMoment` 跳过、取消键回舆图、`onEsc` 走键位表 |
| | L1967–1980 | 过场时长按减少动效缩短 |
| | L5985–6019 | 事件卡：确认 / 取消走键位表 |
| | L6807–6817、6856–6874 | 「去广场」自动聚焦；首局两张卡 Tab 锁焦点 |
| | L7395–7442、7520 | 设置页新增字号三档 / 减少动效 / 键位六项 + 恢复默认 |
| | L7844–7896 | 上述设置与改键的事件绑定、冲突提示、重绘后回焦 |
| `src/main.js` | L16–43 | 与主体同一份键位表 / 保留键 |
| | L49–160 | `showPanel` 对话框语义、焦点进入/归还、Tab 循环、确认框回焦 |
| | L125–150、173 | 字号三档、`applyReduceMotion` |
| | L420–560 | 设置面板新增「减少动效」「键位」；字号文案与三档 |
| | L679 | 启动时应用减少动效 |
| `index.html` | L41–73 | 标题页正文 16px 起、键位两列样式、减少动效规则（含落叶/背景层） |
| | L149 | 另起一世确认框 `role=dialog aria-modal` |

## 9. 自检原始输出

```
$ node --check src/scenes.js && node --check src/main.js
CHECK OK

$ node scripts/test-ledger.mjs
===== 169 PASS / 0 FAIL =====

$ node scripts/test-save.mjs
===== 15 PASS / 0 FAIL =====

$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
事件种类 62
```

浏览器（三档 × 舆图/人物卡/设置/入门 + 键盘全流程）：

```
pageerror: 0
console.error: 0
HTTP>=400: 0
```

## 10. 回滚

- 整卡回滚：`git revert <K-11 commit>`，或从 `372dc8a` 重切分支。
- 只回滚某一项：
  - 字号：删 `html[data-fs]` 的 CSS 与 `applyTextScale` 调用即回到原档位；
  - 减少动效：设置里关掉，或删 `html[data-motion]` 规则；
  - 键位：设置里「恢复默认键位」，或删掉 `lingxu.settings.v1.keymap`；
  - 读屏：`panel-root` 的 `role` 由 JS 统一设置，去掉 observer 即回原状。
- 旧存档无需迁移：新增字段缺省即默认值，`save-keys` 与 `lingxu.save.v1` 未改。

## 11. 需实机确认

- 真实鼠标/触屏上，改键后关闭面板焦点是否稳定回到原按钮（headless 已验证，实机可再看一眼）。
- 真实 BGM 素材下，减少动效开关不应影响音频（本卡只停视觉动画，未动音频总线）。
- 大档 + 390 宽 + 系统字体放大（如安卓 130%）三叠加时的观感。
