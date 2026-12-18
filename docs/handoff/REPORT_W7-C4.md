# REPORT_W7-C4 · 音画与无障碍兜底

> 日期：2026-12-18 · 卡：W7-C4（P1）· 基线：`lingxu/integration @ d769fbb`（C1 主题曲 / C2 四首 BGM / C3 二十四音效已合入）· 交付分支：`deliver/W7-C4`
> 边界：未改 C1/C2/C3 音频文件与 L-02 台账（无新增音频）；未改路由与存档 key；未 push `integration` / `main`；未 force。
> 口径：RULINGS_2026-12-18（含 R-18-08）；本卡不涉及对外数字口径变动。

## 1. 做了什么

- **首次交互解锁 autoplay（实测）**：沿用 `src/audio.js` 的捕获手势 `arm` 与 `src/bgm.js` 的 `pointerdown/mousedown/touchstart/keydown/click` 解锁；补诊断口 `audioDebug().unlocked` / `bgm.debugState().unlocked`。桌面 1920×1080 与 390×844 触屏实测：手势前 AudioContext 未建/无输出，首次真实手势后 `audio.js` 与 `bgm.js` 均 `running`、BGM 循环出声、SFX 文件加载出声。
- **`reduceMotion` 时音效降低**：`src/audio.js` 新增 `MOTION_SFX_SCALE = 0.6`，对文件音效、合成配方、斗法、环境底噪与脚步统一乘缩放（同时识别 `html[data-motion="reduce"]` 与系统 `prefers-reduced-motion`）；设置面板文案同步写明「音效同时压低到 60%」。
- **`reduceMotion` 时无过场**：`src/scenes.js` 的 `renderScene()` 在减少动效下不挂 `.fading`、不等 260ms；`fogTo()` 的 `hold/fade` 900/420ms 降到 0；`showMoment()` 保持直接回调。`scenes.html` 复核并沿用既有 K-11 `html[data-motion="reduce"] / prefers-reduced-motion` 全局规则（动画/过渡 1ms、`#stage::after` 与 `#atmos` 隐藏），仅加顶部标注。
- **无音频文件全合成兜底**：`src/audio.js` 保留 24 条文件音效优先 + `SOUND` 合成回退，新增 `filePlays` / `fallbackPlays` 计数；`src/bgm.js` 对缺失/解码失败缓存 `failedBuffers`（会话内不反复重拉），`playing()` 计入 `synth`，并在切曲失败时先退掉旧轨再 `startSynth()` 古琴合成。实测「全部 404」与「200 非音频解码失败」两种故障下 SFX/BGM 均可闻、界面仍可操作、无 JS 异常。
- **音量 / 静音 / 记忆（实测）**：沿用 `lingxu.settings.v1` / `lingxu.audio.v1`（未改 key）。实测设置面板静音→`masterGain=0`、音效滑杆 35、音乐音量 50、减少动效开→刷新后全部保留并继续生效；取消静音后 BGM 恢复出声（`masterGain=0.425`）。`audio.js` 新增设置变更订阅同步环境底噪。
- **移动端安全音量**：`src/audio.js`（SFX）与 `src/bgm.js`（BGM）对粗指针/触屏设备统一上限 `MOBILE_SAFE_SCALE = 0.7`；设置面板总音量说明补「移动端最高限幅 70%（安全音量）」。实测同设置下移动端 BGM 电平为桌面 `0.700` 倍、同一 `echo` 文件 SFX 峰值为 `0.721` 倍。
- **验证与证据**：新增 `docs/review/w7/C4/tools/test-c4.py`（Playwright + Chromium 跑构建后的 `dist`），38 checks 全过；证据落 `docs/review/w7/C4/`。

## 2. 改哪些文件 + 行号

| 文件 | 变更 | 位置 |
|---|---|---|
| `src/audio.js` | 顶部 W7-C4 标注；`MOTION_SFX_SCALE=0.6` / `MOBILE_SAFE_SCALE=0.7` / `motionReducedNow` / `mobileAudioDevice` / `sfxOutputScale` / `audioAccessibility`；`ensure()` 订阅设置同步底噪；`audioDebug()` 增 `unlocked/motionReduced/mobile/motionScale/safeScale/outputScale/filePlays/fallbackPlays`；`playFileSfx` 增益、`sfx()` 配方/回退计数、`combatSfx`、`bedLevel`、`bedTick`、`ambienceStep` 乘缩放；诊断口挂 `sfx`/`unlock` | 标注 L1–3；常量与助手 L33–69；`ensure` 订阅 L113；`audioDebug` L268–283；`bedLevel` L678；`bedTick` L780；`ambienceStep` L799；计数 L839–840；`playFileSfx` L875；`sfx()` L921–925；`combatLevel` L945；诊断口 L1013–1015 |
| `src/bgm.js` | 顶部 W7-C4 标注；`MOBILE_SAFE_SCALE=0.7` 与 `mobileAudioDevice/mobileSafeScale`；`musicLevel()/musicTarget()` 乘移动端安全系数；`failedBuffers` 缓存缺失/解码失败（`loadBuffer` L234/L260、`switchTo` L314–329 去重、退旧轨、`startSynth`）；`applyLevel` 合成时不反复 `switchTo` L371–377；`playing()` 计入 `synth` L627；`debugState()` 增 `playing/unlocked/mobile/safeScale/failedTracks` L653–660；保留 `function startSynth(` 供授权校验 | 标注 L1–3；常量与助手 L28–41；`musicLevel/musicTarget` L102–108；`failedBuffers` L62；`loadBuffer` L234/L260；`switchTo` L314–329；`applyLevel` L371–377；`playing` L627；`debugState` L653–660 |
| `src/scenes.js` | 顶部 W7-C4 标注；`renderScene()` 在 `motionReduced()` 下不挂 `.fading`、不等 260ms（`swapScene` 直接执行）；`fogTo()` `hold/fade` 在减少动效下降为 0；设置面板总音量说明补移动端 70% 限幅、减少动效说明补音效压低 60% | 标注 L1–3；`renderScene` L2790–2796 / L2871–2873；`fogTo` L3261–3278；设置文案 L10226、L10260 |
| `scenes.html` | 顶部 W7-C4 标注（复核既有 K-11 减少动效 CSS，无布局/路由/存档 key 变更） | L2–3 |
| `docs/review/w7/C4/**` | 证据包：`c4-report.json`、`test-c4.log`、`live/*.png`（9 张）、`tools/test-c4.py`、`verify-rights-ledger.json`、`gates/*.log`、`README.md` | — |
| `docs/handoff/REPORT_W7-C4.md` | 本报告 | — |

未改：`src/title-theme.js`、`src/audio-bus.js`、`src/settings.js`、`src/yujian/fx.js`、`sw.js`、路由、`lingxu.*` 存档/设置键、C1/C2/C3 音频文件与 `docs/packaging/L-02-*`。

## 3. 实测结果（Playwright + Chromium，`dist` 构建产物）

完整 JSON：`docs/review/w7/C4/c4-report.json`（**38 PASS / 0 FAIL**），原始输出 `docs/review/w7/C4/test-c4.log`。

### 3.1 首次交互解锁（桌面 1920×1080）

| 项 | 实测 |
|---|---|
| 手势前 | `audio.js`: `ctx=none · unlocked=false`；`bgm.js`: `contextState=none · rms=0` |
| 首次点击后 | `audio.js`: `ctx=running · unlocked=true · files.loaded=18`；`bgm.js`: `playing=true · track=main · loop=true · rms=0.0861 · level=0.85`；`echo` 峰值 `0.674` |
| 常规过场对照 | `renderScene 286ms` · `fogTo 1333.6ms` · `showMoment 621ms` |
| 异常 | pageerror 0 · console error 0 |

### 3.2 移动端安全音量（390×844 触屏）

| 项 | 实测 |
|---|---|
| 手势前 | `unlocked=false`、`bgm contextState=none` |
| 首次触摸后 | audio/bgm 均 running 且出声（`track=main`） |
| 限幅识别 | `mobile=true · safeScale=0.7 · outputScale=0.7`（audio 与 bgm） |
| BGM 电平 | 桌面 `0.85` vs 移动端 `0.595` → **0.700×** |
| SFX 峰值（`echo`） | 桌面 `0.674` vs 移动端 `0.486` → **0.721×**（含限制器压缩） |
| 布局 | 设置面板 `scrollWidth=390=innerWidth`，无横向溢出；无 JS error |

### 3.3 reduceMotion（无过场 + 音效降低）

| 项 | 实测 |
|---|---|
| CSS | `html[data-motion=reduce]`；`#bg`/`#fog`/`.spot` 动画与过渡 `0.001s`；`#stage::after display:none` |
| `renderScene` | 同步 `sync=true`，`29.7ms`（常规 `286ms`） |
| `fogTo` | `12ms` 完成且 fog 收起（常规 `1333.6ms`） |
| `showMoment` | `0.1ms` 回调、无 `.moment` 元素（常规 `621ms / hasEl=true`） |
| 音效缩放 | `motionScale=0.6 · outputScale=0.6`；`echo` 峰值 `0.674 → 0.417`（**0.619×**） |
| 文案 | 设置面板写明「音效同时压低到 60%」；无 JS error |

### 3.4 音量 / 静音 / 记忆

- 静音：`lingxu.audio.v1.muted=true`，BGM `masterGain=0`。
- 保存：`lingxu.settings.v1` → `musicVolume=50 · reduceMotion=true`；`lingxu.audio.v1` → `volume=35 · muted=true`。
- 刷新后：设置/偏好仍在，`html[data-motion=reduce]` 仍生效；静音继续有效（`masterGain=0`）；取消静音后 BGM 恢复（`masterGain=0.425`）。
- 面板文案核对：`音乐音量 · 50%` / `音效音量 · 35%` / `减少动效 · 开` / `静音 · 开` 全对；无 JS error。

### 3.5 音频缺失（全部 `/assets/voice/**` 404）

- SFX：18 个 key 全 `failed`、`filePlays=0`、`fallbackPlays=1`、`echo` 合成回退峰值 `0.05`。
- BGM：`synthFallback=true · playing=true · rms=0.007 · failedTracks=['main']`（`startSynth` 古琴可闻）。
- 界面：图鉴面板正常打开（`open=true · textLen=1501 · hasTitle=true`）。
- 异常：pageerror 0；console error 19 条均为被测试路由模拟的音频 404 资源提示，意外错误 0。

### 3.6 解码失败（200 非音频）

- SFX：18 个 key 全 `failed`、`filePlays=0`、`fallbackPlays=1`、`echo` 回退峰值 `0.05`。
- BGM：`synthFallback=true · playing=true · rms=0.0033 · failedTracks=['main']`。
- 界面：图鉴面板正常打开；pageerror 0、console error 0。

### 3.7 授权台账

- `node scripts/verify-rights-ledger.mjs`：**exit 0 · pass=true · matched 651/651 · 一致率 100.00%**；`files_not_in_ledger=[]`、`missing_in_package=0`、`src_bgm_fallback_present=true`。
- 本卡未新增音频素材，未改 `docs/packaging/L-02-rights-ledger.json / .md` 与 C1/C2/C3 音频文件。

## 4. 证据路径

- `docs/review/w7/C4/c4-report.json`（完整状态、计时、错误过滤）
- `docs/review/w7/C4/test-c4.log`（38 PASS 原始输出）
- `docs/review/w7/C4/README.md`（文件清单 + 复跑命令）
- `docs/review/w7/C4/live/`：
  - `01a-desktop-before-gesture.png`（1920×1080 手势前）
  - `01-desktop-unlocked-audio.png`（1920×1080 解锁播放）
  - `02-desktop-settings.png`、`04-desktop-reduced-motion-settings.png`、`05-desktop-settings-muted.png`、`08-desktop-settings-persisted.png`
  - `03-mobile-390-settings.png`（390×844）
  - `06-missing-audio-fallback.png`、`07-decode-failure-fallback.png`
- `docs/review/w7/C4/gates/`：`node-check.log`、`validate-content.log`、`test-first-hour.log`、`check-chain.log`、`build-all.log`、`release-check.log`
- `docs/review/w7/C4/verify-rights-ledger.json`
- `docs/review/w7/C4/tools/test-c4.py`

## 5. 怎么验（复跑命令 + 本次结果）

```bash
node --check src/audio.js && node --check src/bgm.js && node --check src/scenes.js
# 本次：ALL_SYNTAX_OK（exit 0）

node scripts/validate-content.mjs
# 本次：ERROR 0 · WARN 2（全绿，exit 0）

node scripts/test-first-hour.mjs
# 本次：PASS 88 · FAIL 0 · WARN 1（WARN 项 Ⅲ-7 按 R-18-03 口径接受，exit 0）

node scripts/check-chain.mjs
# 本次：exit 0

npm run build:all
# 本次：exit 0

npm run release:check
# 本次：exit 0，全部通过

node scripts/verify-rights-ledger.mjs > docs/review/w7/C4/verify-rights-ledger.json
# 本次：exit 0；pass=true；651/651；一致率 100.00%

python3 docs/review/w7/C4/tools/test-c4.py
# 本次：SUMMARY {"pass": 38, "fail": 0, "total": 38, "ok": true}；PASS=True（exit 0）
```

## 6. 已知限制

1. **C1 标题页主题曲不在本卡可碰文件内**：`src/title-theme.js`（C1）在主题曲文件缺失/解码失败时仍按 C1 原逻辑静默跳过（不报错、不影响标题页功能），未加合成古琴兜底；本卡合成兜底覆盖主游戏 `src/audio.js`（SFX）与 `src/bgm.js`（BGM，含 `startSynth`）。若 1.0 要求标题页也「全合成」，建议 C1 后续补一段现场合成或复用 `bgm.js` 的 `startSynth`。
2. **移动端安全限幅 / reduceMotion 音效缩放覆盖范围**：主游戏 `audio.js`（含 pano 共用斗法音）与 `bgm.js` 已覆盖；`src/yujian/fx.js`、`src/shijing/audio.js`、`pano.js` 旁白/环境 `<audio>` 等独立音源不在本卡允许改动的 4 个文件内，仍按各自原音量/设置逻辑。建议 W7-G4 真机走查时确认是否需要统一接线。
3. **移动端实测为 Chromium 390×844 触屏模拟**（`has_touch/is_mobile`），非真机 iOS/Android；首次手势解锁路径已按 `touchstart/pointerdown/click` 实测，建议 W7-G4 真机再冒烟一次。
4. **阈值选择**：`MOTION_SFX_SCALE=0.6`、`MOBILE_SAFE_SCALE=0.7`（`audio.js` 与 `bgm.js` 各有一处常量）；若 lead 希望更保守/更响，只需改这一处常量并复跑 `test-c4.py`。
5. **缺失音频的 404 控制台资源提示**：浏览器对 404 资源会打一条 `Failed to load resource: 404`（非 JS 异常），`test-c4.py` 已将这类预期 404 与意外错误分开计数（意外 0）；解码失败（200 非音频）为 0 console error。`bgm.js` 已在会话内缓存失败结果，失败后不会因每次手势重复拉取。
6. **既有 `sfxVolume` 设置字段**：K-28/H-06 既有设计里音效实际走 `lingxu.audio.v1` 的 `volume`/`muted`（`audio-bus.js` 未改）；本卡保留原语义与键，只补设置面板总音量说明中的移动端限幅文案。
7. **`prefers-reduced-motion` 系统媒体查询**：`scenes.html` 既有全局规则与 `html[data-motion="reduce"]` 同一套效果；本卡实测聚焦设置开关 `reduceMotion`（写 `data-motion`）与 `audioAccessibility` 对系统媒体查询的读取。

## 7. 是否影响既有门禁

- 未改 `audio-bus.js` / `settings.js` / 存档 key / 路由；未新增音频、未改 L-02（651/651 · 100% 保持）。
- 既有门禁：`node --check`、`validate-content`（ERROR 0 / WARN 2）、`test-first-hour`（88/0/1）、`check-chain`、`build:all`、`release:check` 全过。
- 减少动效下只缩短/去掉过场与压低音效，不改判定/数值/奖励；`fogTo` 仍保留换图与事件卡流程。

## 8. 交付与推送状态

- 本地交付分支：`deliver/W7-C4`（基于 `lingxu/integration @ d769fbb`）；提交 `3c9c0c3`。
- 交付清单：`deliver/W7-C4/`（本报告副本、`manifest.txt`、`c4-report.json`、`test-c4.py`、`SHA256SUMS.txt`）。
- 推送状态：**已推送成功** `refs/heads/deliver/W7-C4` → `https://github.com/Hangee-AI/xiuxian-assist.git`（`* [new branch] HEAD -> deliver/W7-C4`，exit 0）；未 push `integration` / `main`；未 force；token 仅经临时 `GIT_ASKPASS`（Username→`x-access-token`），用后已删除脚本，未写入任何文件/报告/`.git/config`/日志。
- 远端交付分支：`origin/deliver/W7-C4` @ `3c9c0c3`（本报告回填提交后为新的 `deliver/W7-C4` HEAD；未 force）。
