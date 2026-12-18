# REPORT_W6-01 · 线上 0.4.0 实机复验（只核不改）

- 日期：2026-12-18
- 基线：`origin/main` = `df151f0733ffdf13dd9b0cf81448916da5b4fdef`（源码提交 `d73fd8c`；`df151f0` 仅追加 W6 派单/拍板/回执 4 份 docs）
- 交付分支：`deliver/W6-01`
- 线上：`https://xiuxian1-a10.pages.dev`（标题 v0.4.0）
- 性质：**只核不改**。未改任何 `src/`、`scenes.html`、`index.html`、`package.json`、构建/发布脚本；仅新增本报告、`docs/review/w6/W6-01/` 截图与证据、可复跑脚本。
- 环境：Linux / Node v22.23.4 / headless Google Chrome 157.0.8103.38（Puppeteer-core 23，`/opt/google/chrome/chrome`）/ 视口 1440×900 与 390×844（390 开启 `isMobile+hasTouch`，DSF=1）。

---

## 0. 结论（先看）

**首屏、版本、首 5 分钟主线、首笔因果账 18 岁、云游/后山/剑狱入口、图鉴、结局、双视口、本地 `d73fd8c` 构建核心产物均通过；但线上存在 1 个 P0 阻断（Service Worker 接管后页面导航全部 `ERR_FAILED`），不能记“全量走查 0 阻断”。**

| 项 | 结论 | 关键证据 |
|---|---|---|
| 首屏与版本号 | **PASS** | 两视口标题 `v0.4.0 · 存档只留本机`；`01-title-1440/390.png` |
| 启航→定身份→命格→首卡 | **PASS** | 身份层→命格三选一→`你从哪儿来` 5 选项；`06`–`10` 截图 |
| 首笔因果账 18 岁 | **PASS** | 两视口均在 **18 岁**看到 `炉边那碗药`，选第 1 项后 `lg_med_chen` 写入 `opened:18, due:26`；`15`–`17` 截图 |
| 云游 / 后山 / 剑狱入口 | **PASS**（SW 绕过条件下；见 P0） | 标题按钮 + 舆图「更多」均可进云游；标题可进后山；说明→附录可进剑狱；`03/04/05/18` 截图 |
| 结局 | **PASS（状态注入路径，已披露）** | `大限 · 碑`（印 `碑`），先出心魔三问可跳过；`20/21` 截图 |
| 图鉴 | **PASS** | `百册 · 跨世图鉴`，界面显示旧册 10 类 244 项（去重 190）· 新玩法 6 类 73 项单列；`19-codex-*.png` |
| 390 / 1440 两视口 | **PASS** | 所有采集步骤 `scrollWidth == innerWidth`；命格确认钮 1440 bottom 659 / 390 bottom 730（均首屏可见） |
| 控制台错误 / 资源 404 | **PASS（功能走查）** | 两视口 `console error=0 · pageerror=0 · HTTP>=400=0 · requestfailed=0` |
| SW / PWA 缓存 | **FAIL（P0）** | SW 接管后点标题入口全部 `net::ERR_FAILED`；离线标题可开，但离线核心页 `/scenes.html?first=1` 失败 |
| 线上产物 vs 本地 `d73fd8c` 构建 | **核心产物一致；1 处 poster 引用差异** | 102/151 字节一致（含全部核心 JS/CSS/HTML）；18 张为发布瘦身重编码；31 个未发布走 SPA 回退；`index.html` 仅 poster 一行不同（P2） |

**P0 一句话**：标题页 `index.html:405` 在 load 后注册 `sw.js`，其 `activate` 里 `clients.claim()` 会让**当次首访页面**几秒内就被 SW 接管；Cloudflare 对 `*.html` 返回 **308** 到无后缀路径，而 `sw.js:166-183` 的 `navigationFallback()` 直接 `respondWith(fetch(req))`，把重定向后的导航响应交给浏览器 → `ERR_FAILED`。实测首访等待 SW ready 后点「启航」即崩（见 §3 P0）。因为该 P0 会干扰后续走查，**功能走查用 CDP `Network.setBypassServiceWorker` 绕过 SW 单独验证界面与主流程；SW 行为在独立上下文不加绕过单独验证并在本报告单列**，未掩盖问题。

---

## 1. 线上逐项验收证据

### 1.1 首屏与版本号（两视口 PASS）

| 断言 | 1440×900 实测 | 390×844 实测 |
|---|---|---|
| `document.title` | `灵墟 · 仙途` | 同 |
| `#title-version` | `v0.4.0 · 存档只留本机` | 同 |
| 主菜单 | `继续命途`（新档禁用）、`启航` | 同 |
| 次级入口 | 云游 · 御剑 / 后山秘境 / 命簿 / 存档 / 设置 / 说明 / 制作名单 | 同 |
| 合规入口 | 适龄提示 12+ / 健康游戏忠告 / 用户协议 / 隐私政策 / 第三方授权；左下适龄徽标 `12+ 适龄提示` | 同 |
| 云游首访提示 | `#title-yujian-hint` 可见，`×` 可关（关闭后 hidden=true） | 同 |
| 横向溢出 | 1440 / 1440 | 390 / 390 |

- 截图：`docs/review/w6/W6-01/01-title-1440.png`、`01-title-390.png`
- 原始数据：`evidence-live.json` → `steps.title`；`evidence-settings-legal.json` → `hintBefore/hintAfter`

### 1.2 设置面板与合规面板

- 设置面板标题 `设置`，可见控件：音效开/关、背景音乐开/关、总音量 70%、音乐音量 100%、音效音量 60%（独立 `lingxu.audio.v1`）、静音、字号三档（标准/大/特大）、高对比度、减少动效、画质四档、键位（7 个主要操作 + 9 个数字键 + 恢复默认）、全屏。
- 实测切换：`特大` → `html[data-fs="xlarge"]`、`--panel-fs=1.32`、`localStorage lingxu.settings.v1.textScale=xlarge`；`高对比度` → `html[data-contrast="high"]`；`减少动效` → `html[data-motion="reduce"]`（两视口一致）。
- 截图：`02-settings-1440.png`、`02-settings-390.png`、`02b-legal-1440.png`、`02b-legal-390.png`
- 证据：`evidence-settings-legal.json` → `settings/afterFs/afterContrast/afterMotion`

### 1.3 启航 → 定身份 → 命格 → 首卡（两视口 PASS）

| 步骤 | 1440 实测 | 390 实测 | 证据 |
|---|---|---|---|
| 点 `#menu-new` | 进入 `/scenes?first=1`，`#first-run` 可见 | 同 | `06-identity-*.png` |
| 身份层 | 标题「第 一 世 · 启 航」；少年/少女；名字输入；`启航·落第一笔` 初始 disabled=true；提示“沙漏停着，不折寿元 · 存档只留本机” | 同 | `evidence-live.json` `steps.identity` |
| 选「少年」+名「验收」→启航 | 弹命格三选一 | 同 | `07-fate-*.png` |
| 命格三选一 | 3 张命格卡；`就定这个命格` 可见（top 615 / bottom 659 ≤ 900）；`.fp-wrap` 450/450 无需滚动 | 3 张命格卡；确认钮可见（top 690 / bottom 730 ≤ 844）；`.fp-wrap` 633/633 无滚动 | `steps.fate` |
| 首卡（出身） | kicker `出身 · 进门`，标题 `你从哪儿来`，5 个选项，年 16 | 同 | `08-first-card-*.png` |
| 选项落定 | 选第 1 项→`已录`→继续→`第一笔 · 已落` 单按钮「去广场 · 测灵根」 | 同 | `09`、`10` 截图 |
| 测灵根 | 宗门广场面板→按手于石上→灵根卡（本机 1440 出上品木灵根）；年仍 16 | 390 出上品金灵根；年仍 16 | `11`、`12` 截图 |
| 首小时引导 | 出现“第一世 · 第一年 / 这是一世的账本……”，含 `回舆图 · 开始第一年`、`知道了`、`×` | 同 | `13-hour-guide-*.png` |
| 舆图 | 首幕目标 `本世目标 · 第一幕 · 山门 19/80 踏入筑基` 可见；六行动 静修/游历/访友/营生/探秘境/休养；“你在这里”可见；第二层引导“第一段 · 前三年”出现 | 同，`scrollW==innerW` | `14-map-*.png`、`14b-map-guide-closed-*.png` |

### 1.4 首笔因果账是否 18 岁（两视口 PASS）

- 走法：奥图点 `游历` → 第 1 项 `四处走走` → 处理路上卡 → 下一个 18 岁主拍；两视口均抽到 **`炉边那碗药`**（`lg_med_open`），选第 1 项「端起来喝了（欠一碗药钱）」。
- 实测状态：
  - 1440：卡面年份 **18**；`ledger = [{id:'lg_med_chen', name:'陈执事', kind:'pact', opened:18, due:26}]`；`seen` 含 `lg_med_open`。
  - 390：卡面年份 **18**；`ledger = [{id:'lg_med_chen', ... opened:18, due:26}]`；`seen` 含 `lg_med_open`。
- 因果账面板：标题 `因果欠、恩、仇、约——到了日子，人和事自己会来`；含「新手指引 · 因果账」；`账上还挂着 1 条`，条目显示「约 陈执事 约 还剩 8 年（1440）/7 年（390）」。
- 截图：`15-first-ledger-1440/390.png`、`16-first-ledger-result-1440/390.png`、`17-ledger-panel-1440/390.png`
- 证据：`evidence-live.json` → `steps.advance`、`steps.ledgerPanel`
- 代码依据：`src/life.js:5528`（`due = 18 + seenN * LEDGER_OPENER_GAP`）、`src/life.js:5742-5745`（18 岁保底槽）、`src/data_ledger.js:92-109`（`lg_med_open` / `lg_med_chen`）。

### 1.5 云游 / 后山 / 剑狱入口可达（两视口 PASS，SW 绕过条件下）

| 入口 | 操作 | 实测 | 截图 |
|---|---|---|---|
| 云游（标题页） | 点 `#menu-yujian` | `/yujian?from=index`，title `灵墟 · 云游`；页面含 `壹 · 山门 · 云阶`、见闻 `0/6`、5 技能（九剑/斩空诀/七十二剑/翻天印/万剑归一）；无横向溢出 | `03-yujian-1440/390.png` |
| 云游（舆图） | 舆图「更多」→ `#btn-yujian` | `/yujian?from=more`，title `灵墟 · 云游`，见闻 `0/6`，5 技能可见 | `18-yujian-from-map-1440/390.png` |
| 后山秘境（标题页） | 点 `#menu-shijing` | `/shijing?from=index#back`，title `灵墟 · 后山秘境`；页面含五景标签（后山/心渊/雾林/烬灯/深处）、观景录 `0/20`；无横向溢出 | `04-shijing-1440/390.png` |
| 剑狱（附录） | 标题「说明」→ 展开「独立小游戏与直达」→ 点 `入剑狱残卷（附录）`（`./dungeon.html?from=index`） | `/dungeon?from=index`，title `秘境 · 剑狱`（390 显示“横过来 · 剑才好使”提示，符合竖屏设计）；无横向溢出 | `05-dungeon-1440/390.png` |

### 1.6 图鉴（两视口 PASS）

- 舆图「更多」→ `#btn-codex` 打开 `百册 · 跨世图鉴`。
- 实测标题/正文：`第 1 世 · 旧册 10 类 244 项（去重 190）· 新玩法 6 类 73 项单列`；进度 `旧册 1 / 244 · 去重 1 / 190 · 新玩法 0 / 73 · 全册合计 1 / 317 · 去重后 1 / 263`；十类分类列表可见。
- 截图：`19-codex-1440.png`、`19-codex-390.png`；证据：`evidence-live.json` → `steps.codex`
- 代码依据：`src/codex.js:629-639`。

### 1.7 结局（两视口 PASS，状态注入已披露）

- 路径：在已走完首笔账的同一世，注入 `life.year = life.span(84)`、`state.tribulation={ok:true}`、`story.flags.resolve='up'`、清空账本后调用 `window.__scene.death()`（**状态注入，非完整手打一世**；完整 0→结局与 12 结局实卡归 W6-09）。
- 实测：先弹 `心魔三问 · 大限前`（可 `先不理它（跳过）`）；跳过后出 `大限 · 碑`，印 `碑`，正文含“雷散了……山上的碑多了一块”。面板 `clientHeight/scrollHeight`：1440 = 790/2086，390 = 774/2393（长文正常滚动），横向无溢出。
- 截图：`20-heart-question-1440/390.png`、`21-ending-1440/390.png`；证据：`steps.ending`（`hasHeart=true`）。

### 1.8 控制台 / 404 / 横向溢出（功能走查）

- 1440、390 两轮各覆盖：标题、设置、合规、云游、后山、剑狱、首局漏斗、首卡、测灵根、引导、舆图、首笔账、因果账、云游（舆图入口）、图鉴、结局。
- 汇总：`consoleErrors=[]`、`pageErrors=[]`、`httpErrors=[]`、`failedRequests=[]`（两视口均为 0）；所有采集步骤 `scrollWidth==innerWidth`（脚本断言 0 处不匹配）。
- 证据：`evidence-live.json` 顶层 `consoleErrors/pageErrors/httpErrors/failedRequests` 与各步骤 `dims`。

---

## 2. 问题清单（P0 / P1 / P2）

### P0-1 · Service Worker 接管后，所有 `.html` 页面导航 `net::ERR_FAILED`（阻断）

- **严重度**：P0（阻断）。标题页主入口全部受影响；且不是“旧缓存用户”专属，**首访几秒后 SW 完成安装并 claim 当前页**即触发。
- **复现步骤（两视口均可，1440/390 各验）**：
  1. 无痕/全新浏览器上下文打开 `https://xiuxian1-a10.pages.dev/?nointro=1`；
  2. 等待 `navigator.serviceWorker.ready` 后再等约 3 秒（实测 `navigator.serviceWorker.controller === true`）；
  3. 点 `启航`（或 `后山秘境` / `云游 · 御剑` / 说明→剑狱附录）。
- **期望值**：进入 `scenes` / `shijing` / `yujian` / `dungeon` 页面。
- **实测值**：浏览器错误页 `chrome-error://chromewebdata/`，提示“无法访问此网站……ERR_FAILED”；`requestfailed` 记录 `https://xiuxian1-a10.pages.dev/scenes.html?first=1 net::ERR_FAILED`、`.../shijing.html?from=index net::ERR_FAILED`、`.../yujian.html?from=index net::ERR_FAILED`。
- **截图**：`docs/review/w6/W6-01/23-sw-nav-fail-1440.png`、`23-sw-nav-fail-390.png`；`22-offline-title-1440/390.png`（离线标题可开对照）。
- **原始证据**：`evidence-live.json` → `steps.sw`（`ctrlAfterReload:true`、`navFailWhileControlled.url="chrome-error://chromewebdata/"`、`offlineScenes.error="net::ERR_FAILED at .../scenes.html?first=1"`）。
- **根因（只读定位，未改）**：
  - `index.html:405` 在 `load` 后 `navigator.serviceWorker.register('./sw.js')`；`sw.js:123` `self.skipWaiting()`、`sw.js:131` `clients.claim()` 会接管当前页。
  - 线上 `*.html` 均 308 到无后缀路径（curl 实测：`/shijing.html?from=index` 308 → `/shijing?from=index`；`/yujian.html`、`/scenes.html`、`/dungeon.html` 同）。
  - `sw.js:166-183` `navigationFallback()` 中 `const res = await fetch(req); if (res && res.ok) return res;` 把**跟随 308 后的 redirected response**直接 `respondWith`；浏览器的 navigation 请求不接受 redirected response，于是 `ERR_FAILED`。离线时 `sw.js:67-75` 预缓存的也是重定向后的响应，`cache.match` 后直接返回同样触发 `ERR_FAILED`。
  - 入口引用见 `src/main.js:837`（`scenes.html?first=1`）、`src/main.js:849`（`yujian.html?from=index`）、`src/main.js:938`（`shijing.html?from=index`）、`src/main.js:675`（`dungeon.html?from=index`）。
- **附带影响**：SW/PWA“断网可读已缓存核心页”不成立——离线标题页可开（`/` 无重定向），但离线 `/scenes.html?first=1` 同样 `ERR_FAILED`；缓存里确有 37 个请求（含 14 个核心页与 index/scenes/shijing/yujian 等 JS/CSS）。
- **待 lead 定**：是否开 hotfix，在 `sw.js` 对重定向响应做 `new Response(res.body, {status, headers})` 清洗 / 或在 `navigationFallback` 对 `res.redirected` 重新克隆，并给 `*.html` 入口换无后缀路径；修后需重测首访 3 秒后点击与断网直进。**本卡按“只核不改”未改源码。**

### P1-1 · 合规与授权面板显示 5 处 `TODO(用户填写)`（明显，待用户）

- **严重度**：P1（玩家可见的合规展示；非代码回归，来源为 `src/legal-config.js` 用户待填项）。
- **复现**：标题页点左下 `12+ 适龄提示`（或页脚 `适龄提示 12+`）。
- **期望值**：显示真实运营主体、联系邮箱、生效日期、备案号、版号/出版审批。
- **实测值**：`合规与授权` 面板可见 `运营主体：TODO(用户填写)`、`联系邮箱：TODO(用户填写)`、`生效日期：TODO(用户填写)`、`备案号：TODO(用户填写)`、`版号 / 出版审批：TODO(用户填写)`（共 5 处，两视口一致）。
- **截图**：`docs/review/w6/W6-01/02b-legal-1440.png`、`02b-legal-390.png`
- **证据**：`evidence-settings-legal.json` → `legal.todos=5`、`legal.snippet`
- **归属**：用户侧待填（W6-14 / `USER-TODO-1.0` 口径）；不是 lead 代码缺陷，但线上当前确实可见。

### P2-1 · 线上 `index.html` 与本地 `d73fd8c` 构建差异：poster 指向不存在的 hashed 资源

- **严重度**：P2（当前无玩家可见影响：`#opening-cg` 默认 `hidden`，且 `src/main.js:713` `playOpening()` 当前未被调用；但属于线上产物不一致/死链）。
- **期望值**：`index.html` 中 `<video id="opening-video" ... poster="./assets/video/intro-a-poster.jpg">`（本地 d73fd8c 构建结果；且该无后缀路径在线上实测 `200 image/jpeg 79,342 B`）。
- **实测值**：线上 `index.html` 为 `poster="./assets/intro-a-poster-WOjvnT3s.jpg"`；该 URL 实测 `200 text/html 23,726 B`（Cloudflare SPA 回退，不是图片）。除 poster 一行与 CRLF（231 行）外，线上 `index.html` 与本地构建文本一致。
- **截图/证据**：`docs/review/w6/W6-01/evidence-online-compare.json`（`index.html` 记录）；`build-d73.log`
- **根因线索**：本地 clone 无 `public/assets/video/`，构建保留原相对路径；在 lead 完整工作区存在根 `assets/video/` 时 Vite 会把相对路径打包为 hashed 资源（本机复现：把 `intro-a-poster.jpg` 放到根 `assets/video/` 后 Vite 生成 `./assets/intro-a-poster-<hash>.jpg`）；而 `scripts/publish.sh:197` 只复制 `(src|href)="./assets/..."`，不匹配 `poster="..."`，导致 hashed 图未进发布树。
- **待 lead 定**：属 W6-02 清理或在 `publish.sh` 拷贝逻辑补 `poster` / 改回公开 `./assets/video/intro-a-poster.jpg`；当前不影响本卡通过项。

### P2-2 · 31 个本地 dist 文件线上返回 SPA 回退（未发布清单差异，待 lead 定是否预期）

- **严重度**：P2 / 口径说明（不在本卡要求的玩家入口内：云游/后山/剑狱/主游戏均正常）。
- **实测**：本地 `d73fd8c` 构建 151 个文件中 31 个线上请求返回 `200 text/html 23,726 B`（即 index.html SPA 回退），包括 `abyss.html/js`、`backhill.html/js`、`model.html/js`、`secret-realm.html/js`、`viewer.html/js`、`walk.html/js`、`petal-2d.js`、`sfx.js`、3 个 worker、`src/abyss/outerReward.js`、`assets/endings/*`(8)、`assets/textures/*`(4)。主因 `scripts/publish.sh` 只按白名单拷贝根文件与 index 引用的 `src|href` 资源；这些不在白名单/未被引用。
- **影响**：本卡所有玩家路径未请求这些文件，未造成 404/console error；若 lead 认定它们应上线，需补发布白名单。
- **证据**：`docs/review/w6/W6-01/evidence-online-compare.json`（`status=200, len=23726` 31 条）。

---

## 3. SW / PWA 缓存实测明细

- 注册：标题页 load 后注册 `./sw.js`；实测 `regActive=true`、`swUrl=https://xiuxian1-a10.pages.dev/sw.js`。
- 缓存：`caches.keys() = ["lingxu-shell-v3"]`；`cachedRequests = 37`；样本包含 `/`、`/index.html`、`/scenes.html`、`/panorama.html`、`/yujian.html`、`/shijing.html`、`/dungeon.html`、`/petal2d.html`、`/scenes.js`、`/pano.js`、`/yujian.js`、`/shijing.js`、`/pfx-lite.js`、`/assets/index-CKLlvKrh.js`、`/assets/index-C8bpnKBU.css` 等（详见 `evidence-live.json` → `steps.sw.sample`）。
- 离线标题页：断网后 reload `/` **可渲染**，标题 `灵墟 · 仙途`、版本 `v0.4.0 · 存档只留本机`、菜单存在、`#offline-tip` 可见（截图 `22-offline-title-1440/390.png`）。
- 离线核心页：断网 goto `/scenes.html?first=1` → `net::ERR_FAILED`（未进入首局）；与 P0-1 同根因（redirected response 被 SW 返回给导航）。
- 线上受控导航：SW 接管后点 `后山秘境` → `chrome-error://chromewebdata/`，`ERR_FAILED`（截图 `23-sw-nav-fail-1440/390.png`）。
- 首访时序复测（独立脚本）：全新上下文打开标题→等 `serviceWorker.ready`+3s，`controller=true`；此时点 `启航` 直接 `ERR_FAILED`（`scenes.html?first=1`），说明**不需要刷新/二次访问**也可能命中。

---

## 4. 线上产物 vs 本地 `d73fd8c` 构建

### 4.1 本地构建

```text
worktree: /workspace/build-d73 @ d73fd8c
ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci      # added 423 packages
ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all   # exit 0
dist: 151 files, 34,402,688 B (32.81 MiB)
index: ./assets/index-CKLlvKrh.js + ./assets/index-C8bpnKBU.css
```

- 日志：`docs/review/w6/W6-01/build-d73.log`
- 与 r-W5B2 口径一致：`index-CKLlvKrh.js`、`index-C8bpnKBU.css`；本地 `scenes.js` sha256 `13ffbdca…`、`scenes.html` sha256 `153f331e…`、`shijing.js` `aa9f7797…`、`yujian.js` `efda7a7e…`、`dungeon.html` `edcdde7c…`、`sw.js` `5c8a7bf4…`。
- 说明：clone 无完整媒体素材（缺 `public/assets/video` 等），本地构建仍 exit 0，生成 151 文件；不影响源码产物的字节比对。

### 4.2 逐文件比对（`evidence-online-compare.json`）

| 类别 | 数量 | 结果 |
|---|---:|---|
| 字节完全一致 | **102 / 151** | 包括 `assets/index-CKLlvKrh.js`（sha256 `f5cfbd82…`）、`assets/index-C8bpnKBU.css`、`scenes.html`、`scenes.js`、`shijing.html/js`、`yujian.html/js`、`dungeon.html`、`panorama.html`、`pano.js`、`petal2d.html/js`、`sw.js`、`pfx-lite.js`、`scenes-mobile-fix.css`、字体 woff2 等 |
| 线上为 slim-release 重编码 | **18** | 全部命中 `scripts/slim-manifest.json`（`dist-share/assets/npc/h04r/*` 6 张、`dist-share/assets/scenes/*-v3.jpg` 12 张）；线上体积显著小于源图（例：`alchemy-v3.jpg` 301,638→194,719；`gate-v3.jpg` 275,399→176,678），路径/画面不变，属发布瘦身预期 |
| 未发布，返回 SPA index 回退 | **31** | 见 P2-2；非本卡玩家路径 |
| 实质内容差异 | **1（index.html）** | 仅 `<video poster="...">` 一行 + 线上 CRLF；见 P2-1；其余文本一致 |

**结论**：`d73fd8c` 本地构建的核心运行产物（Vite index JS/CSS、scenes/scenes.html、shijing、yujian、dungeon、panorama/pano、petal2d、sw、pfx-lite、字体与绝大多数资源）与线上**逐字节一致**；唯一内容差异是 `index.html` 的 poster 引用（P2-1，当前未显示），18 张图片差异来自发布瘦身，31 个文件是发布白名单外。

---

## 5. 「玩家能看到的改变」：线上 0.4.0 相对 0.3.1 的 10 条

> 依据：本卡线上截图 + 仓库源码/回执。旧口径数字不引用；对外数字只采用 R-18-06。

| # | 玩家能看到什么 | 线上证据（截图） | 行号/文档证据 |
|---:|---|---|---|
| 1 | **新主视觉标题页**：山门云阶 keyart 主视觉 + `gate-lite` 动态占位，标题页更完整 | `01-title-1440/390.png` | `index.html:37-41,231-260` |
| 2 | **「启航」直达首局漏斗**：清旧档直接进定身份（少年/少女+名字）→ 命格三选一 → 出身卡 → 测灵根，不再绕序章/全景 | `06-identity-*`、`07-fate-*`、`08-first-card-*`、`10-first-run-next-*` | `src/main.js:830-839`、`src/scenes.js:8372-8397,8509-8546` |
| 3 | **命格三选一 + 命格抉择**：开局 3 张一长一短命格，事件里多出命格专属选项，可「先不选」 | `07-fate-1440/390.png`、首卡选项 5「顺福缘走」 | `src/scenes.js:8416-8476`、`src/data_fates.js` |
| 4 | **首小时引导**：「第一世·第一年 这是一世的账本…」浮层可关，回舆图后出「第一段·前三年」提示，首幕目标同屏可见 | `13-hour-guide-*`、`14-map-*` | `src/scenes.js:863-871,909-995` |
| 5 | **第一笔因果账提前到 18 岁**：18 岁必见「炉边那碗药」，落下 `陈执事` 一笔账（18 岁，26 岁到期），因果账带新手指引 | `15-first-ledger-*`、`16-first-ledger-result-*`、`17-ledger-panel-*` | `src/life.js:5528,5742-5745`、`src/data_ledger.js:92-109` |
| 6 | **六种年度行动底栏**：静修/游历/访友/营生/探秘境/休养，每项先看结果再选，首年推荐游历 | `14-map-*` | `scenes.html:3876-3883`、`src/life.js:12766-12821` |
| 7 | **十二结局 + 心魔三问**：成长结算有大限/结局页与印章；大限前先问心魔三问，可跳过不挡流程 | `20-heart-question-*`、`21-ending-*` | `src/scenes.js:8074-8090,11083-11201`、R-18-02 |
| 8 | **图鉴/成就 2.0（百册）**：旧册 10 类 244 项（去重 190）+ 新玩法 6 类 73 项单列，可跨世累计 | `19-codex-1440/390.png` | `src/codex.js:629-639`、`src/scenes.js:7834-7848` |
| 9 | **云游·御剑接入主游戏**：标题页与舆图「更多」均可进，三区见闻 0/6、5 技能（九剑/斩空诀/七十二剑/翻天印/万剑归一），落地可回山 | `03-yujian-*`、`18-yujian-from-map-*` | `index.html:292-305`、`src/scenes.js:136,690,4903-4915` |
| 10 | **后山秘境五景 + 观景录**：标题页可进，五景标签（后山/心渊/雾林/烬灯/深处）与观景录 0/20；另配程序化音景与设置面板（音量/静音/字号三档/高对比度/减少动效/键位） | `04-shijing-*`、`02-settings-*` | `index.html:294`、`src/scenes.js:4895-4898`、`src/main.js:361-448`、`src/audio.js:589-733,829` |

---

## 6. 对外数字（只用 R-18-06 口径）

- 事件 **687** · 心事 **265** · 人物 **44**（栏 27 / NPCS 11）· 开篇 **42** · 回响 **46** · 主线 **54** · 图鉴 **244 / 去重 190** · `data` 中文 **324,488** · 40 世中位 **118** 卡 / 纯读 **65** / 含决策 **81**（实读 **71 / 87**）· 重复 **0.13%**。
- 本卡未做全量内容统计重跑；线上图鉴 UI 实测显示旧册 244 / 去重 190，与 R-18-06 一致（新玩法 6 类 73 项为图鉴内单列新玩法，非旧册口径）。旧的两套数字不再使用。

---

## 7. 未做 / 局限 / 待 lead 定

- **只核不改**：未做任何源码修复（含 P0-1 的 `sw.js` fix）；按用户“只核不改”要求只交付证据与报告。
- 结局用状态注入（`year=span`、`tribulation.ok=true`、`resolve=up`、清账后 `__scene.death()`）；未完整手打 0→结局，也未逐一走 12 类结局（W6-09 负责）。
- 首 30 分钟中的「人情送礼 / 破境 / 丹道 / 云游各触发一次一次性提示」未逐项全量触发；本卡验了首小时引导浮层、首幕目标、六行动、因果账新手指引、云游/后山/剑狱入口与云游面板；完整首小时/首 30 分钟转 W6-06。
- 仅测 Linux headless Chrome 157；未测 Edge/Firefox/Safari 真机与真实移动设备（390 为模拟 `isMobile+hasTouch`）；768/820/1100 视口未在本卡逐屏走（W6-02/08 负责）。
- 功能走查为绕过 SW 后所得，原因与原始 SW 失败证据已在本报告 §3 / P0-1 单列；未以“绕过”掩盖线上 P0。
- 本地构建对照基于 clone 的 `d73fd8c`（无完整媒体素材）；线上与本地 index 的 poster 差异根因已给复现线索，但 lead 完整工作区文件未直接可见，**待 lead 确认是否 W6-02 一并处理**。
- “云游/后山/剑狱入口可达”在 P0 修复前需向用户如实说明：SW 接管后会直接 ERR_FAILED；本卡的 PASS 仅在首访快速点击或绕过 SW 条件下成立。

---

## 8. 复跑方式（本次实际执行的命令）

前置：`npm i puppeteer-core@23`（本机装在 `/tmp/tools`），Chrome 位于 `/opt/google/chrome/chrome`；线上走系统代理时 Node 22 需设 `NODE_USE_ENV_PROXY=1`。

```bash
# 1) 线上两视口实机走查 + SW/离线测试（会重写 docs/review/w6/W6-01/*.png 与 evidence-live.json）
node docs/review/w6/W6-01/scripts/w6_live.mjs

# 2) 设置开关 / 合规 TODO / 首访提示关闭
node docs/review/w6/W6-01/scripts/w6_extra.mjs

# 3) 本地 d73fd8c 构建（独立目录，不碰 deliver 工作区）
git worktree add /workspace/build-d73 d73fd8c
cd /workspace/build-d73
ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci
ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all

# 4) 线上 vs 本地 dist 逐文件 sha256
NODE_USE_ENV_PROXY=1 node docs/review/w6/W6-01/scripts/compare_online.mjs
```

> `.json` 原始证据：`evidence-live.json`、`evidence-settings-legal.json`、`evidence-online-compare.json`；构建日志：`build-d73.log`。

---

## 9. 交付记录

- 分支：`deliver/W6-01`（基于 `origin/main` `df151f0`，源码基线 `d73fd8c`）
- 未改源码：`git diff --stat origin/main -- src scenes.html index.html package.json scripts` 应为空。
- 新增文件：`docs/handoff/REPORT_W6-01.md`、`docs/review/w6/W6-01/*`（截图/证据/复跑脚本）。
- 交付 commit（源码 + 报告 + 截图/证据）：`b15da11e979f8215a894579ca11f88f70227fe67`
- 推送结果：**成功**（`deliver/W6-01 -> deliver/W6-01`，EXIT 0；未推 `main`/`assist`）。`git ls-remote origin refs/heads/deliver/W6-01` 原始输出：

```text
b15da11e979f8215a894579ca11f88f70227fe67	refs/heads/deliver/W6-01
```

- token 仅走临时 `GIT_ASKPASS`，未写入仓库、报告或日志，用后已删除；remote URL 保持无 token。
- 上表为「报告 + 截图/证据 + 脚本」提交 `b15da11` 的远端核对；之后仅回填本节交付记录（docs 提交），源码与证据内容不变。
