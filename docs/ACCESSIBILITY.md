# 灵墟 · 无障碍与键位（K-28）

> 适用版本：0.2.0 之后（W4 K 轨）。本卡只动 `src/settings.js`（新增）、`src/scenes.js`、`src/main.js`、`src/pano.js`、`scenes.html`、`index.html`；不改存档主档格式。
> 设置仍只写本机一份：`lingxu.settings.v1`。没有账号、不联网、不上传。

## 1. 一句话

标题页、山门全景页、2D 主体共用同一套设置：**字号三档（标准 / 大 / 特大）、高对比度、减少动效、主要操作与数字选卡键可重绑**。改完即时生效，刷新 / 切页仍保留。

## 2. 入口

| 页面 | 入口 |
|---|---|
| 标题页 `index.html` | 「设置」 |
| 山门全景 `panorama.html` | 右上「命簿 · 设置」→「显示与无障碍」 |
| 2D 主体 `scenes.html` | 底栏「命簿」→「设置」 |

三处读写同一份 `lingxu.settings.v1`；任一处改完，另外两页刷新后都按新值渲染。

## 3. 字号三档

| 档位 | `textScale` | 系数 | 正文（17px 基准） | 选项（16px 基准） |
|---|---|---|---|---|
| 标准 | `standard` | 1 | 17px | 16px |
| 大 | `large` | 1.15 | 19.55px | 18.4px |
| 特大 | `xlarge` | 1.32 | 22.44px | 21.12px |

- 只缩放正文、选项与次级说明，不改窗口宽度、不改面板宽度、不动 40px 触控高度。
- 390×844 实测：特大档 `scrollWidth == innerWidth == 390`，面板宽 374，无横向滚动。
- 老档兼容：K-11 存的 `small` / `normal` 一律折算成 `standard`；未知值也回落到 `standard`。
- 落地方式：`<html data-fs="…">` + `--fs-k`（主体）/ `--panel-fs`（标题页）。`scenes.html` 与 `index.html` 在 `<head>` 里有一小段同步脚本，第一帧之前先把档位写上，避免先闪一下默认字号。

## 4. 高对比度

开关：`highContrast: true` → `<html data-contrast="high">`。

只换颜色与描边，不动布局：

- 正文 / 标题 / 说明文字：纯白 `#fff8e8`；
- 面板、事件卡、底栏卡片：纯黑底 + 亮金描边 `#ffe7a6`；
- 次要按钮：黑底白字亮边；主按钮：亮金底黑字；
- 焦点框：2px 亮黄 `#fff200`，偏移 2px，键盘 Tab 更容易看见；
- 标题页的背景遮罩加深，保证白字可读。

## 5. 减少动效

开关：`reduceMotion: true` → `<html data-motion="reduce">`。

- 全部 `animation` / `transition` 压到 1ms、延迟 0、只跑一次，保留 `forwards` 终态；
- 呼吸光、涟漪、抖动、过场淡入、雾层、黑幕直接停 / 隐藏；
- 舆图热点仍可见（只停浮现动画，不把 `opacity` 留在 0）；
- 系统 `prefers-reduced-motion: reduce` 触发同一套效果，不依赖本开关；
- JS 侧同步缩短换图等待与「年牌」停顿，不只是存一个值。

## 6. 键位重绑

### 6.1 主要操作

| 操作 | 默认键 | 说明 |
|---|---|---|
| 确认 / 继续 | Enter | 事件卡确认、落章后继续 |
| 返回 / 取消 | Esc | 收面板、回舆图；**Esc 永远保留为兜底**，改键也不会把自己关在面板里 |
| 交互 / 推进 | 空格 | 事件卡「继续」、落章翻页 |
| 舆图 | M | 任意场景回舆图 |
| 人物 | C | 打开人物 / 属性 |
| 背包 | B | 打开储物袋 |
| 破境 | K | 打开破境 |

- 存 `lingxu.settings.v1.keymap`，缺省即默认；「恢复默认键位」清空 `keymap`。
- 冲突直接提示且不覆盖：用 `findKeyConflict()` 同时检查「主要操作」「数字选卡」「系统保留键」。
- 系统保留：`Esc`（永远兜底）、`N`（静修一年）、方向键、`Tab`、空格（交互默认键）。数字键已从保留列表移出，单独成组重绑。
- 可有效避开输入框：焦点在 `input` / `textarea` / `select` 时不抢键。

### 6.2 数字选卡

- 默认：主键盘 `1–9` 与小键盘 `1–9` 都能选卡（靠 `e.key` 判定，保持旧习惯）。
- 重绑：设置里 9 颗小按钮，点一颗再按新键；改一颗后整组转为自定义，只认你改的这一组。
- 存 `lingxu.settings.v1.digits`（9 个 `KeyboardEvent.code`）；「数字键恢复 1–9」置回 `null`（默认双组输入）。
- 冲突：不能抢主要操作的键、不能与另一颗数字键重复、不能用系统保留键。
- 生效范围：事件卡 / 选项直选（`src/scenes.js` 的 `digitIndexOf()`）。斗法浮层与后山秘境的固定 `1/2/3/4` 仍走各自模块（`realm_battle.js` / `realm_map.js`），不在本卡文件范围；如需全站生效，另开卡改那两个文件。

## 7. 设置结构

```json
{
  "textScale": "standard | large | xlarge",
  "highContrast": false,
  "reduceMotion": false,
  "keymap": { "interact": "KeyJ" },
  "digits": ["KeyQ", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6", "Digit7", "Digit8", "Digit9"],
  "quality": "auto",
  "sound": true,
  "bgm": true,
  "volume": 70,
  "musicVolume": 100,
  "sfxVolume": 100
}
```

- `writeSettings()` 走 `audio-bus.saveAudioSettings()`，**合并写**：未知字段、音量字段不会被吃掉。
- 坏 JSON / 非对象按默认处理；`textScale` 归一化；`keymap` 非对象当空；`digits` 非数组当 `null`。
- 不碰 `lingxu.save.v1`，不清存档、不改存档版本。

## 8. 代码位置

| 文件 | 职责 |
|---|---|
| `src/settings.js` | 新增。默认值、字号档位、键位表、数字键、冲突判断、`applyTextScale / applyContrast / applyReduceMotion / applyAccessibility` |
| `src/scenes.js` | 命簿 → 设置面板；事件卡键盘入口（确认 / 交互 / 取消 / 数字选卡） |
| `src/main.js` | 标题页设置面板；启动时应用设置 |
| `src/pano.js` | 山门全景启动时应用设置；命簿 · 设置里新增「显示与无障碍」 |
| `scenes.html` | `data-fs` 三档、高对比 CSS、减少动效 CSS、首屏同步脚本 |
| `index.html` | 标题页高对比 CSS、三档 `--panel-fs`、首屏同步脚本 |

## 9. 自检

```bash
node --check src/settings.js
node --check src/scenes.js
node --check src/main.js
node --check src/pano.js
node /workspace/k28-settings-test.mjs        # 18 PASS / 0 FAIL（设置模块纯 Node）
node /workspace/k28-browser-test.mjs         # 18 PASS / 0 FAIL（390×844，headless Chrome）
```

浏览器用例覆盖：390 宽特大档无横向溢出、高对比面板纯黑 / 文字纯白、减少动效无持续动画、交互键与数字键重绑落盘、冲突不覆盖、跨页（scenes → index）继承设置、无未捕获异常。

## 10. 已知边界

- 高对比度目前覆盖标题页、山门全景、2D 主体（面板 / 事件卡 / HUD / 底栏）；后山秘境、剑狱等独立页不在本卡文件范围，按各自样式走。
- 数字选卡重绑只对 `scenes.js` 的事件卡生效；斗法浮层与秘境的固定数字键未改，见 §6.2。
- 「特大」档在极窄屏（<360px）会更多换行，但不出横向滚动；若后续要再大到 1.5 倍，需另做窄屏排版卡。
