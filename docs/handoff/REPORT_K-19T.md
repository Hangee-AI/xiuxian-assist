# REPORT_K-19T · 发布校验收尾（release-check 3 项 FAIL → exit 0）

> 2026-12-17 · 分支 `deliver/K-19T` · 基线 `deliver/K-19S` @ `bc73919`
> 环境：Linux 沙箱，Node v22.23.4，npm 10.9.9；`ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci`（423 packages / 6s）
> 口径：只动构建/检查脚本与必要接线，不改玩法、不改数值；绿灯按「它能防什么事故」逐项交代，不伪造、不删有意义检查。

## 0. 结论（三行话）

- `release-check` 已 **exit 0（28 项全 PASS）**：`gate-lite` 两项通过真实 24 帧 WebP 占位 + 校验口径修正解决；`playPillReveal` 死代码连同过期检查一并移除。
- `gate-lite.webp`：用仓库已有 H-03 山门图生成 720×405 / 24 帧 / 163,728 B 的程序化动态占位（非空文件、真 WebP），Vite 产出 `gate-lite-CvrmtZB1.webp` 并被 `dist/index.html` 引用；标题页探针 4xx 3→2、破图 2→1。
- 其余「必须有」素材：多项已有代码兜底（字体/音频/场景水墨占位/剑狱占位/秘境与心渊程序化场景等），逐项标在 §4；`gate-v2.jpg`、主角头像/立绘等仍无兜底，仍是正式发布前必须补的素材。

---

## 1. `gate-lite` 两项 FAIL：先看检查在查什么，再决定补产物 / 改口径

### 1.1 检查原文（`scripts/release-check.mjs`）

| 旧检查 | 实际检查内容 | 防什么事故 |
|---|---|---|
| `dist 首页引用轻量动态背景` + `hash WebP 文件存在` | 在 `dist/index.html` 里匹配 `assets/gate-lite-<hash>.webp`，再确认 `dist/assets/gate-lite-<hash>.webp` 文件存在 | 标题页第二层轻量动态背景在构建后丢失/仍指向旧未哈希路径 → 线上 404、破图或缓存旧 388KB 版；`publish.sh` 按 `dist/index.html` 引用同步资源，引用缺失会让发布同步漏文件 |
| `发布目录 gate-lite 与 public 同步` | 读 `public/assets/scenes/gate-lite.webp` 与 `dist-share/assets/scenes/gate-lite.webp` 的字节数，要求 `pubSize > 0 && pubSize === shareSize` | 发布目录里残留旧的 388KB `gate-lite` 不被覆盖（`publish.sh` 前面「只补缺失」的同步循环不会覆盖同名旧文件，必须靠后面的 `cp -f` 显式覆盖） |

### 1.2 决策：一项「补产物」保持原检查；一项「改口径」但保留并加强检查

1. **`dist 首页引用轻量动态背景` / `hash WebP 文件存在`：补产物，检查原样保留。**
   - 新增 `scripts/gen-gate-lite.py`：从仓库已有 H-03 图 `public/assets/scenes/gate-v3.jpg` 程序化生成 24 帧循环 WebP（720×405、`quality=52`、每帧 60ms、首尾周期闭合的呼吸缩放 + 漂移 + 确定性低频雾气；163,728 B，落在 `MISSING-ASSETS.md` 期望的 80–200KB 内）。
   - 同时写入 `assets/scenes/gate-lite.webp`（参与 Vite 内容哈希）和 `public/assets/scenes/gate-lite.webp`（`publish.sh` / `release-check` 的发布源），两份 sha256 相同：`0be091375e4ad99a1937aeae17cb32de178b663be564cc8e4fc9ccf6d5ddf57c`。
   - 构建结果：`dist/index.html` 引用 `./assets/gate-lite-CvrmtZB1.webp`，`dist/assets/gate-lite-CvrmtZB1.webp` 存在（163,728 B）；`clean:dist` 无历史 hash 残留。
   - **说明**：这是**程序化占位**（源图 `gate-v3.jpg` 为 H-03 已入库的山门图），不是正式动态美术；正式版仍建议美术出一版同尺寸/同体积的 24 帧 WebP 直接替换同名文件即可，不改任何代码。已在 `MISSING-ASSETS.md` 标注「K-19T 已有程序化占位，正式美术待替换」。

2. **`发布目录 gate-lite 与 public 同步`：改口径（原因：旧口径在干净 clone / build:all 后没有意义），不是删检查。**
   - 旧口径为什么没意义：`dist-share/` 是 `publish.sh` 在发布阶段才用的暂存目录，`build:all` / 干净 clone 里本来就不存在（K-19S 工作区实测 0 / 0）。在构建验收阶段拿「不存在的发布目录」与 `public` 比字节，只能得到与发布安全无关的假 FAIL，无法说明任何构建或发布事故。
   - 新口径改为三层（仍保留同名检查 + 新增两条更直接的护栏）：
     - `public gate-lite 存在且为 WebP`：确认源文件非空且魔数为 `RIFF....WEBP`（防空文件/伪文件，也防 `publish.sh` 的 `cp` 在 `set -e` 下中止）；
     - `publish.sh 显式覆盖同步 gate-lite`：静态断言 `cp -f "$ROOT/public/assets/scenes/gate-lite.webp" "$ROOT/dist-share/assets/scenes/gate-lite.webp"` 仍在（这条才是真正防「旧 388KB 残留上线」的护栏）；
     - `发布目录 gate-lite 与 public 同步`：若 `dist-share` 已存在，逐字节比对（`Buffer.equals`，比只比 size 更严）；若尚未生成，则校验源文件有效并在结果里写明「dist-share 未生成（发布阶段显式覆盖同步）」。
   - 反向验证：临时造 `dist-share/assets/scenes/gate-lite.webp` 与 `public` 同字节 → 该组 PASS、`release-check` exit 0；写入 9 字节旧内容 → `FAIL 发布目录 gate-lite 与 public 同步 · 163728 / 9`、exit 1；验证后已删除 `dist-share/`，未提交。

### 1.3 标题页实测（CDP，1440×900，软件渲染）

- `GET /assets/gate-lite-CvrmtZB1.webp` → **200，163,728 B**。
- `index.html` 探针（`docs/handoff/artifacts/K-19T/index-probe.json`）：HTTP 200、console error 0、exception 0；**4xx 3→2**（只剩 `gate-v2.jpg`、`intro-a-poster.jpg`）；**brokenImgs 2→1**（只剩 `gate-v2.jpg`）。
- 未掩盖：`gate-v2.jpg` 仍缺，探针仍记 1 个 404 + 1 个破图；gate-lite 不透明覆盖只能先保住标题画面可见，正式仍须补 `gate-v2.jpg`。

---

## 2. `playPillReveal` 无调用：删掉死代码并同步移除过期检查

- **来源核查**：`git log -S playPillReveal` 显示：
  - 初版 `6297b20` 的炼丹是 **BREW 三次命中节奏小游戏**，三次全中（`gold >= 3`）时调用 `playPillReveal(n, () => openPanel('alchemy'))`；
  - `5a0cb78 feat(G-03): 丹道·制符可玩面板` 把炼丹改成「16 方 / 四火候 / 成算 + 品质」的概率体系，删除了该调用（原 `src/scenes.js:10231` 的 `function playPillReveal` 成为孤立死代码，esbuild 构建时被 tree-shake，`dist/scenes.js` 命中 0 次）。
- **决策**：按任务二选一，选**删除**（当前炼丹体系没有「三次全中」触发条件，硬接会篡改玩法/文案，超出「不改玩法」边界；该功能已随 G-03 退役，不是可接的入口）。
- **改动**：删除 `src/scenes.js` 中 `playPillReveal` 函数（仅删 45 行死代码，无任何调用/数值/流程变化）；从 `scripts/release-check.mjs` 的构建检查列表移除 `['丹成字卡', 'playPillReveal']`。
- **核查**：`grep -rn playPillReveal src scripts dist/scenes.js` → 0 命中；`node --check src/scenes.js` 通过；`build:all` 正常产出 `dist/scenes.js`。
- **检查口径说明**：原「构建含 丹成字卡」防的是「构建后玩法字卡缺失」；对应功能已不存在，检查同步移除。未新增替代检查（现有 27 项构建/发布检查 + 1 项新增 gate-lite 检查仍逐项生效）。

---

## 3. `release-check` 实跑（exit 0）与逐项检查内容

命令：`ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all` → exit 0；`npm run release:check` → **exit 0，28 项全 PASS**。
原始输出：`docs/handoff/artifacts/K-19T/release-check.log`；构建日志：`build-all.log`；语法检查：`node-check.log`（697 checked / 0 failed）。

```text
PASS yujian.html 存在
PASS yujian.js 存在 · 1168 KB
PASS dist 首页使用 hash JS · index-SKYkHkDu.js
PASS dist 首页使用 hash CSS · index-DcE9WfCo.css
PASS dist 首页引用轻量动态背景 · gate-lite-CvrmtZB1.webp
PASS hash JS 文件存在
PASS hash CSS 文件存在
PASS hash WebP 文件存在
PASS public gate-lite 存在且为 WebP · 163728 B
PASS publish.sh 显式覆盖同步 gate-lite
PASS 发布目录 gate-lite 与 public 同步 · dist-share 未生成（发布阶段显式覆盖同步）
PASS dist 无历史 hash 产物
PASS publish.sh 复制 dist 首页
PASS publish.sh 不同步 dist-share 首页
PASS publish.sh 按 index 引用同步资源
PASS publish.sh 不拷贝历史 hash 通配
PASS 构建含 命簿总览
PASS 构建含 命簿记忆点
PASS 构建含 命簿多账显示
PASS 构建含 裴七欠一夜因果链
PASS 构建含 灵根金光层
PASS 构建含 拔剑字卡
PASS 构建含 剑狱回山字卡
PASS 构建含 精通礼字卡
PASS 构建含 系统卡四年保底
PASS 构建含 因果账可操作
PASS 构建含 账本问心
PASS 构建含 因果操作按钮

全部通过
```

逐项「实际查什么 / 防什么事故」：

| # | 检查项 | 实际检查内容 | 防什么事故 |
|---:|---|---|---|
| 1 | yujian.html 存在 | 根 `yujian.html` 存在 | 云游页面缺失导致入口 404 |
| 2 | yujian.js 存在 | 根 `yujian.js` 存在并显示大小（1168 KB，`build:yujian` 生成） | 页面在、脚本缺失的白屏 |
| 3 | dist 首页使用 hash JS | `dist/index.html` 匹配 `assets/index-<hash>.js`（`index-SKYkHkDu.js`） | 线上缓存旧入口/未构建出带 hash 的入口 |
| 4 | dist 首页使用 hash CSS | 匹配 `assets/index-<hash>.css`（`index-DcE9WfCo.css`） | 同上，样式缓存错版 |
| 5 | dist 首页引用轻量动态背景 | 匹配 `assets/gate-lite-<hash>.webp`（`gate-lite-CvrmtZB1.webp`） | 标题第二层背景丢失/未哈希导致 404 或旧缓存 |
| 6 | hash JS 文件存在 | `dist/assets/<js>` 存在 | HTML 引用了不存在的 JS（发布同步漏文件） |
| 7 | hash CSS 文件存在 | `dist/assets/<css>` 存在 | HTML 引用了不存在的 CSS |
| 8 | hash WebP 文件存在 | `dist/assets/gate-lite-<hash>.webp` 存在 | 同上，轻量背景文件真实落盘 |
| 9 | public gate-lite 存在且为 WebP | 读 `public/assets/scenes/gate-lite.webp`，长度 >12 且魔数 `RIFF` + `WEBP`（163,728 B） | 空文件/伪文件；`publish.sh` `set -e` 下 `cp` 中止 |
| 10 | publish.sh 显式覆盖同步 gate-lite | 断言 `publish.sh` 含精确的 `cp -f public/.../gate-lite.webp dist-share/.../gate-lite.webp` | 「只补缺失」不覆盖旧 388KB 文件，旧背景被推上线 |
| 11 | 发布目录 gate-lite 与 public 同步 | `dist-share` 存在则逐字节相等；不存在则源文件有效并注明未生成 | 暂存目录残留旧版/新旧不一致（有暂存时真比对） |
| 12 | dist 无历史 hash 产物 | 扫 `dist/assets` 中 `index-*`/`gate-v2-*`/`gate-lite-*` 未在首页引用的文件，要求 0 个 | 历史 hash 堆积被发布脚本/整包带上，包体膨胀与旧资源回退 |
| 13 | publish.sh 复制 dist 首页 | 断言 `publish.sh` 含 `cp -f "$ROOT/dist/index.html" "$PORT/index.html"` | 线上入口不是当次 Vite hash 首页 |
| 14 | publish.sh 不同步 dist-share 首页 | 断言不存在把 `dist-share/index.html` 覆盖到 `$PORT/index.html` | 旧全景入口覆盖新首页，线上被打回旧版 |
| 15 | publish.sh 按 index 引用同步资源 | 断言含 `grep -oE` 与 `dist/index.html` | 不按首页引用同步 → 漏发 hash JS/CSS/WebP |
| 16 | publish.sh 不拷贝历史 hash 通配 | 断言不含 `cp -f "$ROOT/dist/assets/index-"*.js` | 通配把历史 hash 全量推上线 |
| 17 | 构建含 命簿总览 | `dist/scenes.js`+`scenes.html` 含 `这一世的账` | 构建漏/旧 `scenes.js`，命簿总览回退 |
| 18 | 构建含 命簿记忆点 | 含 `memoryDebtHtml` | 命簿记忆点逻辑缺失 |
| 19 | 构建含 命簿多账显示 | 含 `memory-debts` | 多账显示样式/结构丢失 |
| 20 | 构建含 裴七欠一夜因果链 | 含 `lg_night_open` | 因果链主线内容未进包 |
| 21 | 构建含 灵根金光层 | 含 `goldCgOut` | 灵根测灵根金光演出丢失 |
| 22 | 构建含 拔剑字卡 | 含 `playSwordReveal` | 剑冢拔剑字卡演出丢失 |
| 23 | 构建含 剑狱回山字卡 | 含 `playDungeonReturn` | 剑狱结算回山字卡丢失 |
| 24 | 构建含 精通礼字卡 | 含 `playCraftMasteryReveal` | 手艺精通礼演出丢失 |
| 25 | 构建含 系统卡四年保底 | 含 `systemAt` | 系统卡保底逻辑丢失 |
| 26 | 构建含 因果账可操作 | 含 `ledgerAct` | 因果账可操作入口丢失 |
| 27 | 构建含 账本问心 | 含 `ledgerMood` | 账本问心模块丢失 |
| 28 | 构建含 因果操作按钮 | 含 `data-lg-act` | 因果操作按钮标记丢失 |

> 说明：第 17–28 项是「构建产物里确实带上了这些玩法模块/文案」的回归烟测，防的是打包入口拿错/构建丢模块；本次未改这些检查，只有已退役的「丹成字卡 `playPillReveal`」移除。

---

## 4. `MISSING-ASSETS.md`「必须有」逐项兜底确认（标记「已有兜底」）

> 「已有兜底」= 当前代码在缺该资产时页面可开、不白屏/不崩/不卡死（不冒充正式美术；正式发售仍须补齐授权素材）。

| 资产（§1 必须有） | 现状 | 兜底结论 |
|---|---|---|
| `assets/scenes/gate-v2.jpg` | 仍缺（探针 index 唯一破图） | **无兜底**（`<img>` 无 onerror；本次 gate-lite 第二层可遮住视觉但 404/破图仍在） |
| `assets/scenes/gate-lite.webp` | K-19T 生成 24 帧 WebP 占位 | **已有兜底（本次补齐占位）**：`gen-gate-lite.py` 从 `gate-v3.jpg` 生成 163,728 B；正式动态美术待替换 |
| `assets/video/intro-a.mp4`、`intro-b.mp4` | 仍缺 | **已有兜底**：`src/main.js` `playStage().catch → finish()`，`src/pano.js` `video.error → endIntro()`；不黑屏不阻断（直接结束序章） |
| `assets/video/intro-a-poster.jpg` | 仍缺 | **无兜底**：`video poster` 404（仅未播前封面；播放失败已走 finish，不阻断） |
| `assets/fonts/NotoSerifSC-subset.woff2` | 仍缺 | **已有兜底**：K-19S 已移除 `@font-face`，全站走系统衬线栈（宋体/SimSun/serif） |
| `assets/scenes/{gate,plaza,sect-map-hi,tribulation}.jpg` | 仍缺 | **已有兜底**：`src/scenes.js` `renderScene` 的 `probe.onerror → showPlaceholder()`，水墨远山程序化占位 + 场景闲笔 + 重试缓存键，不黑屏 |
| `assets/pano/*.jpg`（含 `gate.jpg`、`gate-sphere.jpg` 等） | 仍缺 | **已有兜底（部分）**：`src/pano.js` `loadPanoFile` 失败先退主图，再显示「此处全景还没生成 + 回舆图」提示；`scenes.js` 里引用 pano 图时同样走 `showPlaceholder`；云游 `realm.jpg` 在 `src/yujian/main.js` `error` 时隐藏图片，有 `cg-art` 底层视觉 |
| `assets/hero/hero_face.png` | 仍缺（探针 scenes 破图 1） | **无兜底**：`scenes.js` 顶部头像/人物页头像、`realm_map.js` 小地图头像均无 onerror（会破图） |
| `assets/hero/hero_idle.png`、`hero_run.png`、`hero_idle_hd.png` | 仍缺 | **无兜底**：`realm_map.js` / `realm_battle.js` 直接 `<img src>`，无 onerror 占位 |
| `assets/npc/` 17 张立绘 | 仍缺 | **已有兜底**：`npcSlot` `onerror` 隐藏；事件卡「立绘暂缺」首字墨色占位（`scenes.js:6366`）；人物列表 `onerror` 退首字/移除；无破图 |
| `assets/cg/s01_gate.jpg` | 仍缺 | **已有兜底（主线卡面）**：`cgBanner` `onerror="this.remove()"` 自摘；图鉴缩略图 `.cg-cell img` 未挂 onerror（图鉴局部可能破图） |
| `assets/voice/bgm/bgm-1..6.mp3` | 仍缺 | **已有兜底**：`src/bgm.js` 文件播放失败自动回退 WebAudio 现场合成古琴 + 山风环境垫底，不报错 |
| `assets/voice/bgm/battle.mp3` | 仍缺 | **已有兜底（静音）**：`src/abyss/audio.js` `_addTrack` 创建/播放全 catch，缺文件不报错（仅少战斗层 BGM，程序化 SFX 仍在） |
| `assets/voice/bgm/ending.mp3` | 仍缺 | **已有兜底（静音）**：`src/bgm.js` `endingA` 播放 catch，不阻断大限结算文案 |
| `assets/voice/intro-amb.mp3`、`intro-*.mp3` | 仍缺 | **已有兜底**：环境音 `amb.play().catch` 静音；旁白 `playVoice` onerror/异常回退浏览器 `speechSynthesis` 朗读字幕（`src/pano.js`） |
| `assets/dungeon/xianxia/manifest.json` + 全量图集 | 仍缺 | **已有兜底**：K-19S 构造 fallback manifest + 逐键程序化像素占位图；实测 canvas 非空 9053 点、console error 0；仍 2 条 manifest 404，正式美术待补 |
| `assets/dungeon/cg/**` | 仍缺 | **已有兜底**：缺图时旁白自绘/文字过场，不阻断运行 |
| `assets/hero.glb`（abyss） | 仍缺 | **已有兜底**：`src/abyss/hero.js` `useFallback()` 程序化胶囊人形；`main.js` catch 后继续可玩 |
| `assets/abyss/*.glb`（心渊场景模型） | 仍缺 | **已有兜底**：`src/abyss/main.js` 模型加载失败保留 `world.js` 程序化场景；探针无 JS 报错（仍有 404） |
| 后山 GLB（`beast-bone/tower/hero-v1/hero-char1/hero.prev/sword-giant/hero-ink` 等） | 仍缺 | **部分已有兜底**：`src/backhill/main.js` manifest fetch `catch(()=>{})`、各 loader error `res(null)` 不崩，地面/石坪/远景等程序化场景仍渲染；主角/塔/道具缺模型时无正式模型（表现退化） |
| `assets/models/heromask-lite.glb` 等秘境 GLB 清单 | 仍缺 | **已有兜底**：`src/backhill/main.js` `loadHero` 失败 `res(null)` 不崩；`src/secret-realm/core.js` `loadGLTF` catch 后返回统一石桩占位 `placeholderAsset`（逐缺件 warn） |
| `assets/mega/manifest.json` + 15 个 mega 目录 | 仍缺 | **已有兜底（部分）**：后山 `MAN` fetch `catch(()=>{})` + 程序化植被/地表；秘境 `loadTex` 失败返回 `null`（地表材质有 null 处理）、glTF 失败走石桩占位 |
| `assets/anim/baked-char1/run.glb`、`ualanim.json` | 仍缺 | **已有兜底（部分）**：后山冲刺加载失败退回走路加速（源码注释与 catch 逻辑），待机/行走仍可由 hero.glb 片段承担；缺件时动画降级 |
| `assets/voice/bgm/bgm-1..4.mp3`（secret-realm 配乐） | 仍缺 | **已有兜底**：`src/secret-realm/core.js` 主题曲 play catch + 程序化环境音兜底 |
| `assets/world/*.ply/.spz`（viewer / walk） | 仍缺且被 `.gitignore` | **walk 已有兜底**（失败文案 + 「打开静态全景版」链接 `panorama.html`）；**viewer 无兜底**（仅显示失败文案 + console error）；按清单属「最好有/不进包，待 lead 定」 |

---

## 5. 改了什么 / 没改什么 / 包体

**修改/新增（仅构建·检查脚本、必要接线与占位产物）**

- 修改 `scripts/release-check.mjs`：gate-lite 同步检查改为「源文件真 WebP + publish.sh 显式覆盖 + 暂存存在时逐字节比对」；移除过期 `丹成字卡` 检查。
- 修改 `src/scenes.js`：仅删除孤立死函数 `playPillReveal`（45 行），无玩法/数值变更。
- 新增 `scripts/gen-gate-lite.py`：程序化生成 `gate-lite.webp`（可复跑）。
- 新增 `assets/scenes/gate-lite.webp`、`public/assets/scenes/gate-lite.webp`（同字节 163,728 B）。
- 更新 `MISSING-ASSETS.md`：标注 gate-lite 已有程序化占位与 K-19T 兜底确认索引。
- 新增 `docs/handoff/REPORT_K-19T.md`、`docs/handoff/artifacts/K-19T/{release-check.log,build-all.log,node-check.log,index-probe.json,dist-size.txt}`。

**未改**

- 未改 `index.html`、`scenes.html`、`vite.config.js`、`scripts/publish.sh`、`package.json`、锁文件；未改任何玩法逻辑/数值/文案；未伪造空素材文件。
- 未提交 `node_modules/`、`dist/`、`release/`、token、keystore；`build:all` 生成的根目录 bundle（`yujian.js` 等）为未跟踪构建产物，未提交。

**包体（p18 ≤400MB 门禁口径）**

- 本次 `dist/` 实测：**67 文件 / 56,667,192 B = 54.04 MiB**（`docs/handoff/artifacts/K-19T/dist-size.txt`），远低于 400MB 门禁。
- 本次新增 gate-lite 在 `dist` 中出现两份（Vite 哈希版 `assets/gate-lite-CvrmtZB1.webp` 163,728 B + public 透传 `assets/scenes/gate-lite.webp` 163,728 B），合计 +327,456 B（+0.31 MiB），对预算无实质影响；正式素材补齐后仍需按完整包复测 400MB 门禁（当前 54 MiB 是缺素材的残缺构建，不能当作完整发售包结论）。

## 6. 门禁汇总

| 门禁 | 结果 | 证据 |
|---|---|---|
| `node --check`（tracked JS/MJS/CJS） | **exit 0**：697 checked / 0 failed | `docs/handoff/artifacts/K-19T/node-check.log` |
| `npm run build:all` | **exit 0** | `docs/handoff/artifacts/K-19T/build-all.log` |
| `npm run release:check` | **exit 0**：28/28 PASS | `docs/handoff/artifacts/K-19T/release-check.log` |
| 标题页 CDP 探针 | HTTP 200；console error 0；4xx 3→2；破图 2→1；gate-lite 200/163,728 B | `docs/handoff/artifacts/K-19T/index-probe.json` |
| `playPillReveal` 悬空引用 | 0 命中（src/scripts/dist） | `grep` 实测 |
| dist 体积 | 54.04 MiB < 400MB | `docs/handoff/artifacts/K-19T/dist-size.txt` |

## 7. 待 lead 定 / 残留

1. `gate-v2.jpg`、`intro-a-poster.jpg`、主角头像/立绘等无兜底素材仍缺；正式发售前按 `MISSING-ASSETS.md` P0 顺序补齐（gate-lite 正式 24 帧美术可直接替换同名文件）。
2. `gate-lite.webp` 当前是程序化占位（源图 H-03 `gate-v3.jpg`），是否接受作为发售前临时视觉由 lead 定。
3. `viewer.html` 缺 3DGS 点云时无兜底（仅失败文案），是否从发布包/桌面白名单排除或补静态全景退路由 lead 定。
4. `publish.sh` 仍假设 `dist-share/` 已存在（K-19R 已记录，本卡未改 `publish.sh`）；发布机若在干净目录执行需先建目录或由 lead 决定是否补 `mkdir -p`。

## 8. 推送状态

- `git push HEAD:refs/heads/deliver/K-19T` → **403 Permission denied**（`remote: Permission to Hangee-AI/xiuxian-assist.git denied to Hangee-AI`，exit 128）。
- 按约定**立即停手、未重试**；token 未写入任何文件/报告/`.git/config`/日志。交付走共享盘 `/trae/shared/agv2_667baf32a7fa01710c4b0d46f505e2dca1b587be/K-19T/`（bundle + 报告 + release-check 输出 + sha256）。
