# W7-C4 证据包 · 音画与无障碍兜底

> 基线 `lingxu/integration @ d769fbb`（C1/C2/C3 已合入）· 交付分支 `deliver/W7-C4`
> 卡面：`docs/handoff/DISPATCH_W7_BRILLIANT.md` W7-C4 · 口径：`RULINGS_2026-12-18.md`（含 R-18-08）
> 无新增音频素材，未改 C1/C2/C3 音频文件与 L-02 台账（651/651 · 100% 不变）。

## 文件清单

| 路径 | 内容 |
|---|---|
| `c4-report.json` | 浏览器实测完整结果（38 checks：解锁 / 移动端 / reduceMotion / 音量静音记忆 / 缺文件 / 解码失败） |
| `test-c4.log` | `test-c4.py` 原始输出 |
| `live/*.png` | 9 张实测截图：1920×1080 桌面 8 张 + 390×844 移动端 1 张 |
| `tools/test-c4.py` | Playwright + Chromium 实测脚本（跑 `dist`；缺失/解码失败用路由模拟） |
| `verify-rights-ledger.json` | `node scripts/verify-rights-ledger.mjs` 输出（pass=true · 651/651 · 100%） |
| `gates/node-check.log` | `node --check src/audio.js src/bgm.js src/scenes.js`（ALL_SYNTAX_OK） |
| `gates/validate-content.log` | `node scripts/validate-content.mjs`（ERROR 0 · WARN 2，exit 0） |
| `gates/test-first-hour.log` | `node scripts/test-first-hour.mjs`（PASS 88 · FAIL 0 · WARN 1，exit 0） |
| `gates/check-chain.log` | `node scripts/check-chain.mjs`（exit 0） |
| `gates/build-all.log` | `npm run build:all`（exit 0） |
| `gates/release-check.log` | `npm run release:check`（exit 0，全部通过） |

## 关键实测（完整值见 `c4-report.json`）

### 1) 首次交互解锁 autoplay（1920×1080）

- 手势前：`audio.js` `ctx=none / unlocked=false`；`bgm.js` `contextState=none / rms=0`。
- 首次真实点击后：`audio.js` `ctx=running / unlocked=true`，18 个 SFX 文件加载完成；
  `bgm.js` `playing=true / track=main / loop=true / rms=0.0861 / level=0.85`；
  实测 `echo` 峰值 `0.674`。
- 常规（非 reduceMotion）过场对照：`renderScene 286ms` / `fogTo 1333.6ms` / `showMoment 621ms`。
- pageerror 0、console error 0。

### 2) 移动端安全音量（390×844 触屏）

- 手势前 `unlocked=false`；首次触摸后 `audio.js` 与 `bgm.js` 均 running 且出声。
- `mobile=true`、`safeScale=0.7`、`outputScale=0.7`。
- 同设置（总音量 100 / 音乐 100）：桌面 BGM `level=0.85`、移动端 `0.595`（比值 **0.700**）；
  同一 `echo` 文件峰值桌面 `0.674` / 移动端 `0.486`（比值 **0.721**，含限制器压缩）。
- 设置面板 `scrollWidth=390=innerWidth`，无横向溢出；无 JS error。

### 3) reduceMotion（无过场 + 音效降低）

- `html[data-motion=reduce]` 生效；`#bg` / `#fog` / `.spot` 动画与过渡均为 `0.001s`；
  `#stage::after` 隐藏（`display:none`）。
- `renderScene` 同步换画面：`sync=true`、`29.7ms`（常规 `286ms`）；
  `fogTo` 无过场：`12ms`（常规 `1333.6ms`）；`showMoment` 直接回调、不建演出层：
  `0.1ms / hasEl=false`（常规 `621ms / hasEl=true`）。
- 音效缩放 `motionScale=0.6`、`outputScale=0.6`；同一 `echo` 文件峰值 `0.674 → 0.417`
  （比值 **0.619**）；设置面板文案写明「音效同时压低到 60%」。
- 无 JS error。

### 4) 音量 / 静音 / 记忆

- 设置面板点静音：`lingxu.audio.v1.muted=true`，BGM `masterGain=0`。
- 音效滑杆 35、音乐音量循环到 50、减少动效开：原键 `lingxu.settings.v1` / `lingxu.audio.v1`
  分别写入 `musicVolume=50`、`volume=35`、`muted=true`、`reduceMotion=true`；
  `html[data-motion=reduce]`、`motionScale=0.6` 即时生效。
- 刷新后设置与偏好仍在，`motion=reduce` 仍生效；静音继续有效（`masterGain=0`）；
  点取消静音后 BGM 重新起播（`masterGain=0.425`）。
- 刷新后面板文案核对：`音乐音量 · 50%` / `音效音量 · 35%` / `减少动效 · 开` / `静音 · 开` 全对。
- 无 JS error。

### 5) 音频缺失（全部 `/assets/voice/**` 404）

- 18 个 SFX 文件全部 `failed`，`filePlays=0`、`fallbackPlays=1`，`echo` 合成回退实测峰值 `0.05`（可闻）；
  BGM `synthFallback=true / playing=true / rms=0.007 / failedTracks=['main']`（`startSynth` 古琴）。
- 图鉴面板正常打开（`open=true / textLen=1501 / hasTitle=true`），界面不坏。
- pageerror 0；console error 19 条均为被路由模拟的音频 404 资源提示，意外错误 0。

### 6) 解码失败（200 非音频）

- 18 个 SFX 文件全部 `failed`，`filePlays=0`、`fallbackPlays=1`，`echo` 回退峰值 `0.05`；
  BGM `synthFallback=true / playing=true / rms=0.0033 / failedTracks=['main']`。
- 图鉴面板正常打开；pageerror 0、console error 0（无意外错误）。

## 复跑命令

```bash
# 1) 语法
node --check src/audio.js && node --check src/bgm.js && node --check src/scenes.js

# 2) 构建（测试跑 dist，先 build）
npm run build:all

# 3) 浏览器实测（38 checks）
python3 docs/review/w7/C4/tools/test-c4.py

# 4) 其余门禁
node scripts/validate-content.mjs
node scripts/test-first-hour.mjs
node scripts/check-chain.mjs
node scripts/verify-rights-ledger.mjs
npm run release:check
```
