# REPORT_R23-FIX-BGM · 主菜单/场景双 BGM 叠播修复

> **碰热文件：是**。只改了 `src/bgm.js`（热文件，`src/scenes.js` / `scenes.html` / `src/main.js` / `src/title-theme.js` / `src/pano.js` 均未改）；新增本报告、审计脚本与证据目录 `docs/review/r23/`。

## 0. 结论

- **已复现、已定位、已修复**：根因不是事件监听重复绑定，而是**同一次用户手势连续触发了多次 `startDaily`**（`pointerdown` / `mousedown` / `click` 各自触发 `bgm.js` 的 `onGesture`，且场景页 `kickBgm` 也接在同一手势上），叠加 `startDaily` 没有单飞防护、旧播放回调不校验当前音轨、成功回调里 `if (peaceA !== a) return` 让旧音轨失去 `retire` 机会，导致两条日常曲长期同时 playing；另外原有切曲是交叉淡入淡出，存在旧曲未停就起新曲的重叠窗口。
- 修复后：**同一时刻只允许一条 BGM 在播**；切曲改为**先淡出并停旧，再起新**；重复调用幂等；未改音量平衡（`musicLevel()` 仍是 `audioLevels().music * 0.85`、默认 `0.42`，各场景目标增益公式未动），未改曲目映射（仍 `bgm-1..6` / `battle` / `ending`）。
- 分支：`deliver/R23-FIX-BGM`；基线：`origin/deliver/W8-INT2` @ `fb2852f`（未 force、未推 `main` / `lingxu/integration`、未改版本号、未删旧文件）。

## 1. 碰热文件与改动段落（`src/bgm.js`）

| 段落 | 当前行号 | 改了什么 |
|---|---|---|
| 状态变量 | L49–60 | 删除单一 `switching` 布尔；新增全局操作代号 `opSeq`、在途日常/斗法/结束语 job（`dailyJob` / `battleJob` / `endingJob`）、日常曲名 `peaceTrack`、后台推迟启动 `hiddenTask` |
| 播放辅助 | L365–389 | 新增 `isHidden()`、`bumpOp()`、`clearDailyJob()`、`pauseOthers()`（起新曲前除目标外所有还在响的音轨强制暂停，作为并发兜底） |
| 进度落盘 | L429–442 | `saveSession()` 只在日常 peace 态落盘，并写 `peaceTrack`，避免斗法/结局曲名污染日常续播进度 |
| 日常曲主链路 | L527–731 | 新增 `launchDaily()`：先淡出→暂停旧曲→再建新曲→成功后 `retire(old)`、失败回退旧曲；`startDaily()` 增加单飞判断（同一目标重复调用直接返回）、同曲只续播不新建 Audio、记录 `dailyJob` token；`onPeaceEnded()` / 看门狗也先查在途与后台状态，不再并发起第二条 |
| 斗法/日常切换 | L732–837 | `switchToBattle()` / `switchToPeace()` 改为先 700ms 淡出并暂停旧曲，再起新曲/恢复日常曲；重复调用幂等；回日常时恢复 `peaceTrack`；后台期间推迟启动 |
| 手势解锁 / 续播 | L839–888 | `retryPending()` 先查 `dailyJob/battleJob/endingJob`，已有 `peaceA` 时只续播同一条，不再因 `!running` 落回 `startDaily` 新建；`onGesture()` 增加后台判断 |
| 起播入口 | L906–932 | `start()` 遇到从结局切回时重置 ending 在途状态；其余逻辑不变 |
| 结局 / 换曲 | L964–1055 | `playEnding()` / `setPick()` 改为先淡出停旧再起新，增加在途幂等守卫与后台推迟 |
| 停止 / 切后台 | L1070–1134 | `stop()` 递增操作代号、清空所有 job/暂存、对池内全部音轨淡出并 retire；`visibilitychange` 切后台暂停所有在播音轨，回前台只恢复当前 active 同一条（含结局曲），绝不新建 |

未动：`musicLevel()`、`TRACKS` / `BATTLE` / `ENDING` 映射、`fadeTo` 增益目标值（日常 `level`、斗法 `Math.min(1, level * 1.1)`、结局 `Math.min(1, level + 0.15)`）、淡入淡出时长（日常 700/900ms、斗法 700ms、结局 900ms），只把「交叉重叠」改为「先停旧再起新」。

## 2. 修前复现证据（干净基线 `fb2852f` 构建后实测）

审计方式：用 Playwright + Chrome（`/opt/google/chrome/chrome`）打开构建产物，页面注入脚本包装 `window.Audio`（`bgm.js` 的 `Audio` 不挂 DOM，`querySelectorAll('audio')` 找不到），列出所有 audio 的 `src / paused / ended / currentTime / volume`，使用**默认自动播放策略**（不加 `--autoplay-policy=no-user-gesture-required`），等 900ms 后点一次空白处触发首次手势。

### 2.1 主菜单 title（对应现象 `bgm-2` + `bgm-6`）

- 日志：`docs/review/r23/evidence/pre-title-20s.json`（21 个采样点，每秒一次）
- 摘要：`max_playing_count = 3`（手势后瞬间出现过 3 个 audio 元素）、**1s→20s 持续 2 条在播**、`final_playing_srcs = ["bgm-2.mp3", "bgm-6.mp3"]`
- 关键采样：

```text
 t= 1.02 count=2 srcs=['bgm-2.mp3', 'bgm-6.mp3'] voices_nonpaused=[('bgm-2', 0.595), ('bgm-6', 0.595)]
 t=20.01 count=2 srcs=['bgm-2.mp3', 'bgm-6.mp3'] voices_nonpaused=[('bgm-2', 0.595), ('bgm-6', 0.595)]
audio 元素（20s 时）：
  bgm-2.mp3 paused=false currentTime≈20.05 volume=1
  bgm-6.mp3 paused=false currentTime≈19.97 volume=1
```

- 调用追踪：`docs/review/r23/evidence/pre-title-trace.json`

```text
314ms  new Audio bgm-1.mp3；audio.play() 被自动播放策略拦截
1354ms 用户手势 pointerdown -> retryPending() 再次 play bgm-1.mp3
1384ms mousedown -> 新建 Audio bgm-3.mp3 并 play
1386ms click     -> 新建 Audio bgm-2.mp3 并 play
2s 后在播：bgm-2.mp3（0.595）与 bgm-6/或前一实例（0.595），bgm-3 被 retire
```

### 2.2 主游戏 main（`scenes.html`）

- 日志：`docs/review/r23/evidence/pre-scenes-20s.json`
- 摘要：`max_playing_count = 3`、**1s→20s 持续 2 个 audio 元素 `paused=false`**（`bgm-5` 增益 0、`bgm-1` 增益 0.595）。按任务口径「列出在播 audio 元素」，同样是 2 条在播（一个静音但未暂停），同样是同一次手势里 `startDaily` 被重复触发。

## 3. 调用链与根因

### 3.1 实际调用链

- 主菜单（`index.html`）：`src/main.js:1205` 初始化时调用一次 `startTitleTheme()` → `src/title-theme.js:14` `bgm.start({ scene: 'title', pick: 'random' })` → `src/bgm.js` `start()` → `startDaily()`。`main.js` 只调一次，**不是** `startTitleTheme` 重复绑定。
- 手势监听：`src/bgm.js:890–900` `bindEvents()` 在 `window` 上以 capture 绑了 `pointerdown / mousedown / touchstart / keydown / click` → `onGesture()` → `retryPending()` → `startDaily()`。**一次真实点击会依次触发 `pointerdown`、`mousedown`、`click` 三个事件，即三次 `onGesture`。**
- 主游戏（`scenes.html`）：`src/scenes.js:13425–13434` `kickBgm()` 绑了 `pointerdown / touchstart / keydown` → `bgm.start({ pick })` → `startDaily()`；与 `bgm.js` 自己的 `onGesture` 叠在同一次手势上。
- 全景（`panorama.html`）：`src/pano.js:2034–2041` 同样的 `kickBgm()` 绑定，同理会进入 `startDaily()`。

### 3.2 为什么变成长期双轨（不是短暂过渡）

1. 首屏 `startDaily()` 建了 `a1`（`track=bgm-1`），无手势时 `play()` 被拒 → `pendingKick=true`，`a1` 留在 `peaceA` 且 `paused=true`，`running` 仍为 `false`。
2. 第一次点击：
   - `pointerdown` 的 `onGesture` → `retryPending()` 看到 `peaceA.paused` → `a1.play()`（这是 `retryPending` 里独立的 `ok()`，**不校验 `peaceA` 是否还是自己**），play pending；
   - `mousedown` 的 `onGesture` → `pendingKick` 还没被清、`running` 仍为 `false` → `retryPending()` 不再进 `peaceA.paused` 分支（`play()` 已把 `paused` 置 false），落到末尾 `if (!running) startDaily()` → 新建 `a2`（bgm-3）；
   - `click` 的 `onGesture` → 同上，又 `startDaily()` 新建 `a3`（bgm-2）。
3. `a2` 的 `startDaily ok()` 因 `peaceA !== a2` 提前 `return`（此时 `peaceA` 已被 `a3` 抢占），**跳过了对更早 `old(a1)` 的淡出/retire**；之后只有当前 `peaceA` 的前任会被 retire，`a1` 成为孤儿音轨。
4. `a1` 的 `retryPending ok()` 把 `a1` 淡入到 `level=0.595`，`a3` 的 `startDaily ok()` 也淡入到 `0.595` → **两条都在播且都出声**，与实测 `bgm-2 + bgm-6` 完全一致。
5. 另外原实现 `onPeaceEnded` / `switchToBattle` / `playEnding` / `setPick` 都是「新曲先 play，旧曲再 700–900ms 淡出」的交叉重叠写法；`startDaily` 切曲也是新曲 `ok()` 后才 `fadeTo(old, 0, 700, retire)`，在过渡窗口内也会出现两条 audio 同时 `paused=false`。

结论：**同一次手势多事件触发 + `startDaily` 无单飞/在途保护 + 旧 `ok` 回调不校验归属 + 切曲未先停旧**，而不是 `bindEvents` 重复绑定。

## 4. 修后 20 秒 audio 状态日志

同一审计脚本、同一默认自动播放策略、同一操作：

| 场景 | 修前（20s） | 修后（20s） |
|---|---|---|
| 主菜单 title | `max_playing_count=3`；1–20s 持续 `['bgm-2.mp3','bgm-6.mp3']`（两条 gain 均 0.595） | `max_playing_count=1`；全程 `['bgm-3.mp3']`，gain 0.595 |
| 主游戏 main（`scenes.html`） | `max_playing_count=3`；1–20s 持续 `['bgm-5.mp3','bgm-1.mp3']` | `max_playing_count=1`；全程 `['bgm-1.mp3']`，gain 0.595 |

修后日志关键采样：

```text
post-title-20s  summary: samples=21 max_playing_count=1 sustained_over_1=false final=['bgm-3.mp3']
 t= 1.03 count=1 srcs=['bgm-3.mp3'] voices_nonpaused=[('bgm-3', 0.595)]
 t=20.00 count=1 srcs=['bgm-3.mp3'] voices_nonpaused=[('bgm-3', 0.595)]

post-scenes-20s summary: samples=21 max_playing_count=1 sustained_over_1=false final=['bgm-1.mp3']
 t= 1.01 count=1 srcs=['bgm-1.mp3'] voices_nonpaused=[('bgm-1', 0.595)]
 t=20.01 count=1 srcs=['bgm-1.mp3'] voices_nonpaused=[('bgm-1', 0.595)]
```

修后调用追踪（`docs/review/r23/evidence/post-title-trace.json`）：整个手势过程**只创建 1 个 `Audio`**（bgm-3），首次 play 被拦后首次手势只对同一条 `bgm-3.play()`，不再新建第二/第三条。

证据文件：

- `docs/review/r23/evidence/pre-title-20s.json` / `pre-scenes-20s.json`
- `docs/review/r23/evidence/pre-title-trace.json`
- `docs/review/r23/evidence/post-title-20s.json` / `post-scenes-20s.json`
- `docs/review/r23/evidence/post-title-trace.json`
- `docs/review/r23/evidence/post-regression.json`
- 审计脚本：`docs/review/r23/tools/bgm-audit.py`

## 5. 回归验证（修后）

`python3 docs/review/r23/tools/bgm-audit.py regression --port 8769 --out docs/review/r23/evidence/post-regression.json`，**全部 PASS**（退出码 0，`page_errors=[]`）：

| 项 | 结果 | 实测 |
|---|---|---|
| 主菜单 title 停留 10s | PASS | 在播 1 条（`bgm-3.mp3`），rms≈0.057 |
| 主菜单重复点击 5 次 | PASS | 仍 1 条（`bgm-3.mp3`） |
| 舆图 main 停留 10s | PASS | 在播 1 条（`bgm-3.mp3`），rms≈0.019 |
| 斗法 battle 停留 10s | PASS | 在播 1 条 `battle.mp3`，rms≈0.0498 |
| 渡劫 tribulation 停留 10s | PASS | 在播 1 条 `battle.mp3`，rms≈0.0755 |
| 结局 ending 停留 10s | PASS | 在播 1 条 `ending.mp3`，rms≈0.06 |
| 连续进出渡劫 5 次（每次 0.9s 进/0.9s 出） | PASS | 结束后 1 条在播、1 条活跃 voice；`voices=[bgm-3(paused=false,gain0.595), battle(paused=true,gain0)]` |
| 切后台再回来（2 轮，`visibilitychange`） | PASS | 后台 `playing_count=0`（暂停）；回前台 `playing_count=1`，仅恢复同一条 `bgm-3.mp3`；无新增 Audio、无叠加 |

## 6. 门禁与 `test-*` 输出

### 6.1 `node --check`

```text
$ node --check src/bgm.js
node --check src/bgm.js: OK (exit 0)
```

### 6.2 `validate-content`

```text
$ node scripts/validate-content.mjs
（exit 0）
================================================================
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
================================================================
```

### 6.3 `release-check`

```text
$ node scripts/release-check.mjs
（exit 0）66 PASS / 0 FAIL
...
PASS BGM 授权登记（主题曲 1 + 场景 BGM 4 全 CLEAR） · ledger=5 / CLEAR=5 · src/bgm.js=true
...
全部通过
```

完整日志：`docs/review/r23/evidence/gates/release-check.log`

### 6.4 相关 `test-*`

| 脚本 | 结果 |
|---|---|
| `node scripts/test-title-page.mjs` | rc=0 · **PASS 31 / FAIL 0**（标题页 2.0 全量） |
| `node scripts/test-save.mjs` | rc=0 · **29 PASS / 0 FAIL** |
| `node scripts/test-w7-b5.mjs` | rc=0 · **pass=25 fail=0**（加载页/场景过场，真实 Chrome） |
| `node scripts/test-entry-guides.mjs` | rc=0 · **PASS 30 / FAIL 0** |

日志：`docs/review/r23/evidence/gates/test-*.log`

构建：`npm run build:all` exit 0（产物仅用于验证，未入库；`dist/` 与根目录构建产物已清理/忽略）。

## 7. 边界与待定

- 未改音量平衡、未改曲目映射、未改版本号、未 force、未推 `main` / `lingxu/integration`；未删旧文件。
- `src/scenes.js` / `src/main.js` / `src/pano.js` / `src/title-theme.js` 未改：修复集中在 `bgm.js`，所有入口重复调用由 `bgm.js` 的单飞与幂等兜住。
- 无待 lead 拍板项。

## 8. 提交与推送

- 分支：`deliver/R23-FIX-BGM`（基于 `origin/deliver/W8-INT2` @ `fb2852f`）
- 改动文件：`src/bgm.js`、`docs/handoff/REPORT_R23-FIX-BGM.md`、`docs/review/r23/tools/bgm-audit.py`、`docs/review/r23/evidence/**`
- 修复提交：`05a9af70cac36da5802ea87d00207a23aa065ce6`
- 推送：非 force 推 `origin deliver/R23-FIX-BGM` 成功（`* [new branch] deliver/R23-FIX-BGM -> deliver/R23-FIX-BGM`）；`git ls-remote --heads origin refs/heads/deliver/R23-FIX-BGM` 回执 = 上述 SHA。
- 回执证据：`docs/review/r23/evidence/push-receipt.txt`。
- token 仅在进程环境变量 + 临时 `GIT_ASKPASS`，用后删除脚本，未落盘、未进 remote URL / commit message / 报告 / 日志。
- 本段为推送后的报告回填提交（紧随修复提交，非 force）。
