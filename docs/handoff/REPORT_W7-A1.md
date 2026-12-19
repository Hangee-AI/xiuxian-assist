# REPORT W7-A1 · 序章 30 秒「入墟」

> 2026-12-18 · W7-A1 · 交付分支 `assistant/W7-A1` · 基线 `lingxu/integration@2d1fa4f`
> **碰热文件**：`src/scenes.js`（仅 2 处：L10 新增 1 行 import；L8795–L8800 首局启动挂钩，替换原单行 `setTimeout`）。新增开页脚本 `src/prologue.js`（自成一体，样式运行时注入，不改 `scenes.html`）。
> **未越界**：未改 `index.html` / `src/main.js`（W7-A3 标题页）、未改 `_firstRunStart` / 首卡节奏（W7-A2）、未改 `src/life.js` 判定、未改路由与任何存档 key。

## 给用户的三行话

- 交了：点「启航 / 新开一世」进 `scenes.html?first=1` 后先播 12.5 秒序章——水墨卷轴展开 → 山门主视觉（`keyart-v3-a`，慢推 + 纸纹 + 薄雾）→ 六句旁白字幕（纯字幕 + `audio.js` 现有 WebAudio 合成音色，不依赖被禁音频）→ 尾句「命簿尚白，第一笔由你落。」→ 交回既有「你是谁」面板（第一个可点选择）。可点「跳过序章」或按 Esc/空格/回车跳过；尊重 `reduceMotion` / `skipIntro` / `?nointro=1`。
- 自检：`node --check` 通过；`validate-content` ERROR 0/WARN 2；`test-way-fallback` 21/0；`test-first-hour` 88/0/1（既有 WARN）；`check-chain` exit 0；真实 Chromium 两视口验收 **23 PASS / 0 FAIL**：1440 首个可点选择 **13.77s**、390 **13.62s**（门槛 ≤31s），`pageErrors=0`，无横向溢出，触控 44px，合成音实播；录屏 40.24s（≤60s）。
- 想请 lead 定：① 同一会话刷新首局时是否允许用 `sessionStorage` 记一次已看（目前不新增 key，刷新会重播）；② 离线 SW 是否把 `assets/textures/paper.jpg` 加进 `KEY_IMAGES`（未改 `sw.js`，离线缺纸纹时仍显示主视觉与暗底，不挡选择）；③ 序章 12.5s 已给 A2「首卡 ≤20s」留下余量（本次实测从点「启航」到第一张事件卡 17.8–18.1s，仅作交接参考，首卡节奏仍归 A2）。

## 1. 做了什么

新增 `src/prologue.js`，自包含一个序章图层（`#lx-prologue`，z-index 300），只在 `FIRST_RUN`（`scenes.html?first=1` 且新档/未落笔）时由 `src/scenes.js` 启动：

1. **水墨卷轴展开**：全屏 `clip-path` 从中间向两侧展开 1.5s，左右木轴从中心滑向两边并淡出；底层暖纸纹 `paper.jpg`，主视觉 0.35s 后淡入。
2. **山门主视觉 / CG**：复用现有 `assets/scenes/resp/keyart-v3-a-{960,1600}.{webp,jpg}`（按 `srcset` 取图，`keyart-v3-a.jpg` 兜底），慢推 `scale(1.075→1.015)` 15s，叠纸纹（soft-light）、薄雾漂移、暗角与底部渐暗；图加载失败加 `.lx-pg-fallback` 走暗青渐变，不留白。
3. **旁白字幕**（6 句，沿用既有开场文案）：`三年了。` / `翻过九十九座山，` / `终于站在这条石阶底下。` / `他们都说是假的。` / `可山风里，确实有松香与钟声。` / `原来世上，真有修仙宗门。`；尾句 `命簿尚白，第一笔由你落。`。`aria-live="polite"`，不依赖被禁 TTS/音频文件。
4. **合成音**：复用 `src/audio.js` 的 WebAudio 配方（`archive` 卷轴、`fog` 雾、`seal` 落印、`bell`/`omen` 逐句轻点、`close` 跳过），零新增音频文件；`initAudio()` 在启动时尝试解锁，首次 pointerdown/keydown 再解锁并补一拍。
5. **第一个可点选择**：12.5s 收尾淡出后调用既有 `_openFirstRun()`，露出「第一世 · 启航 / 你是谁」面板（少年·少女 / 名字 / 启航·落第一笔），后续「落第一笔 → 命格 → 出身卡 → 去广场测灵根」路径不变。
6. **可跳过 / 无障碍**：右上角「跳过序章 ›」（min 44px），Esc/空格/Enter 跳过，Tab 焦点锁在跳过按钮；`reduceMotion`（设置或系统）走 1.8s 静帧版；`skipIntro` 与 `?nointro=1` 直接交回首局；`?embed=1` 不播。
7. **边界**：只写 DOM/样式/合成音，不写存档、不改路由、不改 `scenes.html`、不碰 `life.js`/`_firstRunStart`。

## 2. 改动文件 + 行号

| 文件 | 类型 | 改动 |
|---|---|---|
| `src/prologue.js` | 新增（404 行） | 序章演出层：`runPrologue({ onDone })`；样式运行时注入（`STYLE_ID=lx-prologue-style`）；时间轴 `LINES`/`END_LINE_AT=10950`/`FINISH_AT=12500`（L15–L28）；跳过/无障碍（L317–L355）；诊断口 `window.__prologue`（L359–L364） |
| `src/scenes.js` | 热文件 | L10 新增 `import { runPrologue } from './prologue.js';`；L8795–L8800 原 `if (FIRST_RUN) setTimeout(() => _openFirstRun(), 60);` 改为先 `runPrologue({ onDone: enterFirstRun })`（`EMBED` 时直通） |
| `docs/review/w7/A1/tools/verify-a1.py` | 新增 | 真实浏览器验收脚本：两视口分镜、首个可点选项计时、跳过/Esc/reduceMotion/`nointro`、音频诊断、录屏并转 mp4 |
| `docs/review/w7/A1/*` | 新增证据 | `a1-result.json`、`a1-result-bundle.json`、`SELFTEST.txt`、`shots/`、`prologue-flow-1440.mp4` |
| `deliver/W7-A1/` | 新增交付 | 本报告副本 + `a1-result.json` + `manifest.txt` |

## 3. 改前 → 改后

| 项 | 改前（基线 `2d1fa4f`） | 改后（W7-A1） |
|---|---|---|
| 点「启航 / 新开一世」后的第一眼 | 直接闪进 `scenes.html?first=1` 的「第一世 · 启航」名字/性别面板，没有画面铺垫 | 12.5s 水墨卷轴展开 + 山门主视觉 + 6 句旁白字幕 + 合成音 → 交回「你是谁」面板 |
| 首个可点选项出现时间 | 约 0.6–1.0s（点击即面板，无「值钱的东西」） | 1440：**13.77s**；390：**13.62s**（含标题页跳转与加载；门槛 ≤31s） |
| 跳过 | 无（原本没有序章） | 「跳过序章 ›」2.24s 内到「你是谁」；Esc 2.03s；`reduceMotion` 2.57s；`?nointro=1` 直通 |
| 音 | 无专属序章声 | `audio.js` 合成音：`archive→fog→seal→bell/omen×6→seal`，实测 `AudioContext: running` |
| 390 移动端 | 直接弹名字面板 | 竖屏裁切主视觉，无横向溢出（0px），跳过按钮 44px，字幕 18–24px 随 `--fs-k` |
| 既有首局漏斗 | 面板 → 命格 → 出身卡 → 去广场测灵根 | 不变；序章结束只调用原 `_openFirstRun()`（交接实测第一张卡 17.8–18.1s，首卡节奏仍由 A2 负责） |

## 4. 自检 / 验收原始输出

### 4.1 Node 检查与既有回归（全文见 `docs/review/w7/A1/SELFTEST.txt`）

```text
$ node --check src/prologue.js && node --check src/scenes.js
NODE_CHECK_OK

$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/test-way-fallback.mjs
PASS 21 · FAIL 0
W6-06F 择路保底验收通过。

$ node scripts/test-first-hour.mjs
PASS 88 · FAIL 0 · WARN 1
WARN 项：Ⅲ-7 陈执事记忆点在自然排期里不可靠
首小时脚本化验收通过（WARN 项按报告口径交 lead 定，不算 FAIL）。

$ node scripts/check-chain.mjs
OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）
```

### 4.2 真实浏览器验收（Chromium，1440×900 / 390×844）

```text
$ python3 docs/review/w7/A1/tools/verify-a1.py --root /tmp/a1-serve --out docs/review/w7/A1
PASS first choice <=31s @1440x900 · 13765ms
PASS no JS pageerror @1440x900 · []
PASS prologue removed @1440x900 ·
PASS first-run on @1440x900 ·
PASS no horizontal overflow @1440x900 · 0px
PASS touch target >=44px @1440x900 · 44px
PASS audio cues played @1440x900 · archive,fog,seal,bell,omen,bell,omen,bell,omen,seal
PASS first card handoff @1440x900 · {'firstRunNext': False, 'panelOpen': True, 'card': True, 'cardTitle': '你从哪儿来'}
PASS no unexpected 4xx/5xx @1440x900 · []
PASS first choice <=31s @390x844 · 13616ms
PASS no JS pageerror @390x844 · []
PASS prologue removed @390x844 ·
PASS first-run on @390x844 ·
PASS no horizontal overflow @390x844 · 0px
PASS touch target >=44px @390x844 · 44px
PASS audio cues played @390x844 · archive,fog,seal,bell,omen,bell,omen,bell,omen,seal
PASS first card handoff @390x844 · {'firstRunNext': False, 'panelOpen': True, 'card': True, 'cardTitle': '你从哪儿来'}
PASS no unexpected 4xx/5xx @390x844 · []
PASS skip button works · {'firstChoiceMs': 2244, 'prologueGone': True, 'pageErrors': []}
PASS Esc skips · {'firstChoiceMs': 2032, 'prologueGone': True, 'pageErrors': []}
PASS reduceMotion short version · {'reduced': True, 'firstChoiceMs': 2566, 'prologueGone': True, 'pageErrors': []}
PASS ?nointro=1 bypasses prologue · {'prologueSeen': False, 'firstRun': True, 'pageErrors': []}
PASS recording exists <=60s · {'recording': 'docs/review/w7/A1/prologue-flow-1440.mp4', 'recordingBytes': 2103871, 'durationSec': 40.24, 'pageErrors': []}

23 PASS / 0 FAIL
```

另用 esbuild 把 `src/scenes.js` 打成 ESM bundle、`src/main.js` 打成 IIFE 复跑同一脚本（`a1-result-bundle.json`）：**22 PASS / 0 FAIL**（首选项 1440 **13.74s** / 390 **13.47s**，无 `pageerror`）。

> 资源 404 说明：运行期控制台仅见快照既有缺素材 `assets/hero/hero_face.png`、`assets/video/intro-a-poster.jpg`（与 INT22 已知口径一致）；无 JS `pageerror`，无本卡新增 404。`verify-a1.py` 将这两项列在 `known404`，其它 4xx/5xx 仍判 FAIL。

## 5. 证据路径

- 报告：`docs/handoff/REPORT_W7-A1.md`（交付副本 `deliver/W7-A1/REPORT_W7-A1.md`）
- 验收结果：`docs/review/w7/A1/a1-result.json`、`docs/review/w7/A1/a1-result-bundle.json`
- 录屏：`docs/review/w7/A1/prologue-flow-1440.mp4`（1440×900 · H.264 · **40.24s** · 2,103,871 B；标题 → 序章 → 你是谁 → 命格 → 第一张卡 → 测灵根入口）
- 截图：`docs/review/w7/A1/shots/`
  - `01-scroll-1440.png` / `01-scroll-390.png`（卷轴展开中）
  - `02-title-1440.png` / `02-title-390.png`（标题落定）
  - `03-narration-1440.png` / `03-narration-390.png`（旁白字幕）
  - `04-endline-1440.png` / `04-endline-390.png`（尾句）
  - `05-first-run-1440.png` / `05-first-run-390.png`（第一个可点选择「你是谁」）
  - `06-first-card-1440.png` / `06-first-card-390.png`（交回首局后第一张卡）
  - `07-recording-end-1440.png`（录屏收尾：测灵根面板）
- 自检日志：`docs/review/w7/A1/SELFTEST.txt`
- 验收脚本：`docs/review/w7/A1/tools/verify-a1.py`

## 6. 复跑命令

```bash
# 1) 语法与既有回归
node --check src/prologue.js && node --check src/scenes.js
node scripts/validate-content.mjs
node scripts/test-way-fallback.mjs
node scripts/test-first-hour.mjs
node scripts/check-chain.mjs

# 2) 浏览器验收（有 dist 的环境）
python3 docs/review/w7/A1/tools/verify-a1.py --root dist --out docs/review/w7/A1

# 本次快照无 node_modules/dist，用临时 esbuild 预览复跑（未改仓库构建脚本）：
#   cd /workspace/repo
#   mkdir -p /tmp/a1-serve
#   ln -s /workspace/repo/src /tmp/a1-serve/src
#   ln -s /workspace/repo/public/assets /tmp/a1-serve/assets
#   cp scenes.html sw.js shijing.html abyss.html dungeon.html petal2d.html package.json /tmp/a1-serve/
#   printf "import './src/scenes.js';\n" > /tmp/a1-serve/scenes.js
#   /tmp/a1-tools/node_modules/.bin/esbuild src/main.js --bundle --format=iife --target=es2020 \
#     --loader:.css=css --outdir=/tmp/a1-serve --entry-names=app
#   # 把 index.html 的 /src/main.js 换成 ./app.js 并补 <link rel="stylesheet" href="./app.css">
#   python3 docs/review/w7/A1/tools/verify-a1.py --root /tmp/a1-serve --out docs/review/w7/A1
```

## 7. 是否影响既有门禁

- 已跑：`node --check` 绿；`validate-content` ERROR 0/WARN 2；`test-way-fallback` 21/0；`test-first-hour` 88/0/1（既有 Ⅲ-7 WARN）；`check-chain` exit 0。
- 未跑：`release-check` / `build:all` / `vite` / `publish.sh`（按规则不跑；本次验证用临时 esbuild 预览，未写仓库 `dist`）、`test-sw-nav`（需要 `dist` 构建产物）。`test-sw-nav` 依赖的 `window.__scene`、`scenes.html?first=1` 直进、离线文档加载均未改动；序章不阻塞模块初始化，且主视觉 `keyart-v3-a-*` 已在 SW `KEY_IMAGES`，仅 `paper.jpg` 未预缓存（见待定）。
- 未改 `main` / `integration`，未 force；未改路由、存档 key、版本号。

## 8. 已知限制 / 残留待拍板

1. **刷新首局会重播**：目前只靠 `FIRST_RUN`（16 岁未落笔）判断，未新增 `localStorage`/`sessionStorage` 键（避免碰存档 key 口径）。若希望同一会话只看一次序章，需 lead 同意新增一个纯会话键（如 `lingxu.prologue.seen`）。
2. **声音解锁依赖浏览器手势**：启动时尝试 `initAudio()`，首次 pointerdown/keydown 再解锁并补音；工程验证中 `AudioContext: running`，但若某浏览器把跨页跳转的首次点击不算用户激活，序章前 1–2 秒可能先无声，用户一点即出声；字幕与选择不受影响。
3. **离线纸纹**：`assets/textures/paper.jpg` 未在 `sw.js` 的 `KEY_IMAGES` 里；离线首局主视觉正常（已预缓存），纸纹可能退回暗青底。是否把 `paper.jpg` 加入 SW 预缓存，待 lead 定。
4. **标题页文案**：当前基线按钮仍叫「启航」；按 A3 边界未改标题页。序章挂钩在 `?first=1` 上，A3 把按钮改成「新开一世」或调整标题页后仍生效。
5. **A2 衔接**：序章 12.5s 计入「新开一世 → 第一张卡」总时长；本次脚本自动交接时第一张卡在 17.8–18.1s（≤ A2 的 20s 目标），但首卡本身的速度/文字墙压缩仍归 A2，本卡未改 `_firstRunStart` 与事件卡节奏。

## 9. 交付与推送

- 分支：`assistant/W7-A1`（基线 `lingxu/integration@2d1fa4f`）
- 代码+证据提交：`a121429dcde7e4c4a113f616100aece66d5e8d74`（`a121429`）
- 推送：`git -c credential.helper= push origin HEAD:refs/heads/assistant/W7-A1` **成功**（未 force；临时 `GIT_ASKPASS` 已删除，token 未落盘）；`ls-remote` 实测 `a121429dcde7e4c4a113f616100aece66d5e8d74 refs/heads/assistant/W7-A1`；`lingxu/integration` 仍 `2d1fa4f`，`main` 仍 `b348172`。
- 本报告回填提交为紧随 `a121429` 的 docs 提交（见远端分支 tip）。
- 备用 bundle（共享盘）：`/trae/shared/agv2_e15135d0fa62c74c826e680ef039b5451927c42d/W7-A1/W7-A1.bundle`（基于 `2d1fa4f` 的增量，sha256 `947535bd89d4b6d3941bb42e6e407e9d9c656b357af28b4a62db1882b7f4654d`）。
