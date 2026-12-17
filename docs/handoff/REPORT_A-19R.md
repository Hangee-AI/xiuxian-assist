# REPORT_A-19R · 集成分支 `lingxu/integration` 首次全量真点复审

> 2026-12-17 · A 轨审计（只报不改）
> 基线：`/trae/shared/agv2_5dbbfa59293aa09707061bb1278d46233fc4af9b/LX-INT/LX-INT.bundle`（sha256 `2eed9840eab1f4fcb30e08ea476eee95657e4f451e998a4a2d75317fcb0982a6`）→ `lingxu/integration` @ `b2b94d17c5723c016c7d164fce8be87b2985080a`
> 交付分支：`deliver/A-19R`（只加报告与证据，未改源码；未 push）
> 环境：Node v22.23.4 · 系统 Chrome 157.0.8103.38（headless，SwiftShader 软件 WebGL）· Linux 沙箱

## 0. 结论（先看这里）

**核心 2D 主链路可以交：11 项 Node 门禁全绿，真实点击 1440/390 走完 G-01 → G-02 → G-03 → G-04 → G-10 → G-12 → G-12B → J-00，无 P0（无卡死、无丢档、无白屏、无 `undefined`/`NaN`、无明显错字），旧档迁移与首小时 3 种子全部通过。**

**但「所有合流分支都算交付」还不能直接交，卡在 2 个 P1 合流收口项：**

1. **H-03 的 15 张新场景/主视觉图 0 引用**：30 个 `public/assets/scenes/*-v3.*` 文件已随分支合入，但前端仍指向旧路径（`index.html:179`、`src/scenes.js:60-170`），合并后玩家看不到任何一张 H-03 新图；`REPORT_H-03.md:113` 自己也写了「前端接入未做」，`REPORT_INT.md` 没有安排接入卡。
2. **J-00 御剑页没有任何 UI 入口**：`/yujian.html` 独立页本身可用（1440/390 加载成功、落地 CG → `shijing.html?from=yujian`、主存档 `lingxu.save.v1` 哨兵字节不变），但标题页/更多/舆图/附录折叠全无「云游·御剑」入口，只能手输 URL；`REPORT_J-00.md:147` 将该入口列为待拍板，合流报告未记后续。

> 口径说明：按任务卡「P0/P1 = 会让玩家卡死、丢档、白屏、明显错字」的字面定义，上述 2 项都不是崩溃级，但按「合流验收」口径属于**功能不可见/未收口**，不能宣称 H-03 与 J-00 已交付。是否带这两项出货、还是先补接线，**待 lead 定**。

## 1. 门禁复跑（干净 clone，非沙箱残留）

### 1.1 干净性

```text
$ git clone -b lingxu/integration <LX-INT.bundle> /workspace/lxaudit/repo
$ git checkout -b deliver/A-19R
$ git rev-parse HEAD
b2b94d17c5723c016c7d164fce8be87b2985080a
$ git status --short        # 跑门禁前为空
（空）
```

- clone 来自 bundle 的全新目录，未安装 `node_modules`、未留 `dist/`、无任何未跟踪文件。
- 11 个门禁全部在干净 clone 内执行，原始日志见 `deliver/A-19R/evidence/gates/*.log`。

### 1.2 逐项原始输出

| 门禁 | 退出码 | 原始末行摘要 | 结论 |
|---|---:|---|---|
| `validate-content` | 0 | `汇总：ERROR 0 · WARN 2` / `全绿：内容校验通过` | PASS |
| `test-ledger` | 0 | `===== 222 PASS / 0 FAIL =====` | PASS |
| `test-duel` | 0 | `===== 115 PASS / 0 FAIL =====` | PASS |
| `test-alchemy` | 0 | `===== 125 PASS / 0 FAIL =====` | PASS |
| `test-codex` | 0 | `===== 80 PASS / 0 FAIL =====` | PASS |
| `test-shijing` | 0 | `===== 125 PASS / 0 FAIL =====` | PASS |
| `test-actions` | 0 | `===== 75 PASS / 0 FAIL =====` / `年度行动验收通过。` | PASS |
| `test-first-hour` | 0 | `PASS 88 · FAIL 0 · WARN 1`；`WARN 项：Ⅲ-7 陈执事记忆点在自然排期里不可靠` | PASS（已知 WARN） |
| `test-endings` | 0 | `===== 41 PASS / 0 FAIL =====` | PASS |
| `test-save` | 0 | `===== 15 PASS / 0 FAIL =====` | PASS |
| `check-chain` | 0 | `OK 剑狱账只多一行、runs 只 +1` | PASS |

`test-first-hour` 的 Ⅲ-7 WARN 与 `REPORT_INT.md:49`、`REPORT_G-01.md` 记录一致，非合流引入。

### 1.3 浏览器环境口径

- 只在仓库外临时目录 `/tmp/lxrun` 复制该提交构建（未写回仓库）：`build-dev.mjs`、`build-viewer-test.mjs`、`build-shijing.mjs`、`build-yujian.mjs`、`build-petal2d.mjs`、`build-pixelfx.mjs`，产物由本机静态服务 `127.0.0.1:5399` 提供。
- 该 bundle 快照的 `public/assets/` 仅有 30 个 `scenes/*-v3.{png,jpg}`；旧路径图（`assets/scenes/gate.jpg` 等）、`assets/pano/*`、`assets/npc/*`、`assets/cg/*`、`assets/video/*`、字体在快照中缺失，因此浏览器网络面板有大量 404，场景以 `.placeholder` 兜底显示；全流程 `pageerror = 0`。这是镜像缺素材的已知环境基线（与 `REPORT_J-00.md:151`、`REPORT_G-12B.md` 一致），**未计入问题**。
- 因快照缺 `assets/pano/*`，`panorama.html` 3D 全景只验证了加载与「回舆图」（`panorama.html` 退回 placeholder）；`pano.js` 的符山/丹房热点为静态核对（`src/pano.js:369,385,399,698-704`），未做有素材环境实点。

## 2. P0 / P1 问题

### P0：无

在 1440×900 与 390×844 下逐项点击下述全链路，未出现卡死、选项全灰、白屏、丢档、页面未捕获异常或 `undefined`/`NaN` 渲染。

### P1-1（合流收口阻塞）：H-03 15 张新图已入库但 0 引用，玩家看不到新主视觉

**复现步骤**

1. `cd <repo> && grep -rn -- "-v3" src index.html scenes.html panorama.html shijing.html yujian.html` → **0 命中**（仅 `src/pano.js:1639`、`src/secret-realm/core.js:982` 两个无关的 `v3` 变量）。
2. `find public/assets/scenes -name '*-v3*' | wc -l` → **30**（12 场景 + 3 keyart 各 PNG/JPG）。
3. `sed -n '170,181p' index.html` → 标题背景仍是 `assets/scenes/gate-v2.jpg` / `gate-lite.webp`。
4. `sed -n '60,170p' src/scenes.js` → 12 个 `SCENES` 的 `img` 仍是旧文件名（`gate.jpg` / `sect-map-hi.jpg` / `plaza.jpg` / `library.jpg` / `forest.jpg` / `alchemy.jpg` / `sword.jpg` / `realm.jpg` / `tribulation.jpg` / `fu.jpg` / `zhen.jpg` / `shop.jpg`）。
5. 打开 `/scenes.html?scene=map` 或 `/`，看到的只能是旧图或（本快照缺旧图时的）placeholder，没有任何一张 `*-v3` 图出现在 DOM/网络请求里。

**涉及文件与行号**

- `public/assets/scenes/*-v3.{png,jpg}`（30 文件；`git ls-tree 5480878 public/assets/scenes/` 与集成一致）
- `index.html:179-180`（标题背景仍引用 `gate-v2.jpg` / `gate-lite.webp`）
- `src/scenes.js:60,73,93,101,109,117,124,132,143,152,161,170`（12 个场景 `img` 均为旧路径）
- `docs/handoff/REPORT_H-03.md:113`：「**前端接入未做**……接入建议把 12 个 `SCENES` 的 `img` 换到 `./assets/scenes/*-v3.jpg`……cave/keyart 由 lane S 在面板/标题层接入……（属 H-02/H-07/lane S 范围）」
- `docs/handoff/REPORT_INT.md:9,18,29-30`：只记 H-03 已合入、无冲突，未记录接线未做

**证据截图**

- `deliver/A-19R/evidence/shots/10-map-1440.jpg`（本快照无旧图时直接落 placeholder；有旧素材的工作区则会显示旧图，仍看不到 v3）
- `deliver/A-19R/evidence/shots/30-title-1440.jpg`（标题仍是旧 keyart 路径）

**影响**：H-03 合入在玩家侧等于 0 可见收益；主视觉/场景统一口径无法验收。**要交 H-03，必须补接入卡（H-02/H-07/lane S 或新卡）并重截 1440/390。**

---

### P1-2（待 lead 拍板）：J-00 御剑页合流后无任何 UI 入口，只能手输 URL

**复现步骤**

1. 打开 `/`，标题页副菜单只有：`后山秘境 / 命簿 / 存档 / 设置 / 说明 / 制作名单`（`index.html:206-212`），无「云游 / 御剑」。
2. 打开「说明」→ 附录折叠，里面只有剑狱残卷入口（`./dungeon.html?from=index`），无云游（`src/main.js:596-597`）。
3. `grep -rn "yujian" index.html src/main.js src/scenes.js src/pano.js scenes.html shijing.html panorama.html` → **0 命中**。
4. 直接打开 `/yujian.html`：1440/390 均加载成功（`window.__yujian.ready=true`，无 pageerror），但玩家无法从主线进入。

**已验证页面本身正常**

- `/yujian.html` 1440×900：`ready=true`，`loadMs≈2268ms`，`buildMs≈1272ms`，canvas 1440×900，键位/5 技能/见闻 HUD 正常，`pageerror=0`（`33-yujian-1440.jpg`）。
- `/yujian.html` 390×844：`ready=true`，`scrollWidth=390`，移动端隐藏部分按钮、`shadow=false`，`pageerror=0`（`33-yujian-390.jpg`）。
- 落地：`pause(true) → landNow() → sim(1.4)` 后 `cgPhase='show'`（`81-yujian-cg-show-1440.jpg`）；`sim(3.2)` 自动跳转 `/shijing.html?from=yujian#back`；预置 `lingxu.save.v1={"sentinel":"keep"}` 前后逐字节相同。
- 仅 404 `assets/pano/realm.jpg`（CG 图，快照缺素材，页面有水墨占位退路）。

**涉及文件与行号**

- `docs/handoff/REPORT_J-00.md:147`：「入口：验收后把『云游 · 御剑』放到标题页/更多菜单……还是只保留独立 URL？」（§11 待拍板）
- `docs/handoff/PLAN_YUJIAN_FOR_ASSISTANTS.md:16`：「入口暂不进标题页/更多菜单，验收后才加」
- `docs/handoff/REPORT_INT.md:18,30`：J-00 合并记录，无入口接线
- `index.html:206-212`、`src/main.js:815`（只绑后山秘境）

**证据截图**：`30-title-1440.jpg`（菜单无入口）vs `33-yujian-1440.jpg` / `33-yujian-390.jpg`（直达可用）。

**待 lead 定**：若 J-00 算本轮交付，需定入口位置（标题副菜单 / 「说明·附录」 / 更多菜单）并改 `index.html`/`src/main.js`；若仍按「独立 URL 保留」，请在验收单里明确不计入可发现功能。

## 3. 真实点击走查（1440×900 + 390×844）

| 项 | 1440 实点结果 | 390 实点结果 | 证据 |
|---|---|---|---|
| G-01 六行动 | 底栏 6 按钮全部可见；静修/游历/访友/营生/探秘境/休养逐一点开 → 面板标题正确、各 3 个可选卡全可点、Esc 可收；实际点「静修→闭关打坐」年 42→43，无异常 | 6 键全可见可点；面板无横向溢出（`scrollWidth=390`）；三选项全可点 | `11-g01-seclude-1440.jpg`、`11-g01-seclude-390.jpg` |
| G-02 斗法 | 剑冢面板 `#sword-duel` → `#card-duel.on` 打开；第 1/5 回合 6 招式可用；点攻 → 第 2/5 回合，日志/气血/势更新 | 390 同样打开并出招；无横向溢出 | `18-duel-start-1440.jpg`、`19-duel-round-390.jpg` |
| G-03 炼丹/制符 | 炼丹房「丹道·炼丹」选疗伤丹 → 四档火候 → 文火成丹（疗伤丹下品×1，开炉 1/16）；切「制符·画符」选护身符 → 文火成符（下品×1，2/16）；`?panel=fu` 标题「符山·制符台」+ 旧法区（老档） | 两页签切换正常，选方/火候/结果页均无横向溢出 | `40-alchemy-heat-1440.jpg`、`41-alchemy-result-1440.jpg`、`43-fu-result-1440.jpg` |
| G-04 后山 | 秘境面板附录展开后 `#realm-shijing` → `/shijing.html?from=realm#back`；页面加载后点顶栏 `#btn-explore` 打开「后山秘境·寻物试炼」面板；`?scene=realm` 点「后山 · 三界门径」→ `/shijing.html?from=scenes#back` | 390 正常打开探索面板，无横向溢出；底栏切景/顶栏按钮可点（鼠标点击验证） | `14-realm-appendix-1440.jpg`、`15-shijing-1440.jpg`、`17-shijing-explore-click-1440.jpg`、`15-shijing-390.jpg` |
| G-10 百册/成就 | 百册 331 条单列可展开，点条目填充 `#cx-detail`（未解锁显示「??? / 未解锁 / 怎么遇到 / 来源」）；成就页显示 9/60 等，点「翻百册·看收集进度」切到 codex | 390 无横向溢出 | `dl-codex-1440.jpg`、`dl-achievements-1440.jpg` |
| G-12 旧师承 | 老档：`?panel=library` 有「旧法·看符谱」；`?panel=craft` 显示「旧法·师承炉（保留）」、旧方「炼」可点（无「没有这个配方」）；`?panel=fu` 有「旧法画符」→ `fu-old`；点「铺纸·开画」年 42→44；「开旧炉」→ 旧法炉，「去制符台」→ 新制符台；本事页旧档有旧法盒、新档无 | 390 本事/制符台无横向溢出 | `90-bio-skill-old-1440.jpg`、`91-bio-skill-fresh-1440.jpg`、`22-old-fuold-1440.jpg` |
| G-12B 主入口/附录 | 标题页无 `#menu-dungeon`；「说明」附录折叠展开可见「入剑狱残卷（附录）」→ `./dungeon.html?from=index`；秘境面板附录 `realm-dungeon` / `realm-petal` 分别打开 `dungeon.html?from=lingxu2d&embed=1`、`petal2d.html?from=lingxu2d&embed=1` 且非空；`#btn-more → #btn-shijing` 直达 `shijing.html?from=scenes` | 390 标题/附录/秘境面板无横向溢出 | `30-title-1440.jpg`、`32-about-appendix-1440.jpg`、`45-dungeon-iframe-1440.jpg` |
| J-00 御剑 | 直达 `/yujian.html` 正常（见 P1-2）；落地 CG → `shijing.html`；主存档哨兵不变 | 390 正常、无横向溢出 | `33-yujian-1440.jpg`、`33-yujian-390.jpg`、`81-yujian-cg-show-1440.jpg` |

补充：`scenes.html?panel=craft/fu/alchemy/library/realm/codex/achievements/bio/ledger/saves/guide/dsl/tribulation/breakthrough/fate/world/folk/sect/cave/mount/jiazi/zhen/diag` 共 28 个面板，对老档与首世新档逐一加载，未出现 `undefined` / `NaN` / `[object Object]`，`pageerror=0`（`deliver/A-19R/evidence/measurements.json`）。

## 4. 老档迁移（合并前旧档）

**夹具**

- `deliver/A-19R/evidence/save-old-121f633.json`：取自 `121f633`（G-01 之前 main），`saveVersion=1`，含旧 `life.craft.paths{dan,fu}`、7 个 `craft.known`、`mats/made/tries/failed`、旧符山 `done.fu`、旧账本 3 条 + `ledgerDone/ledgerLost`、旧 `items`/`bag.charm`、`fateCard/fateBank`、旧格式 `lingxu.codex.v1`（v1）；不含 `life.alchemy` / `life.shijing`。
- `deliver/A-19R/evidence/save-preint-6b39f85.json`：取自合并前 `6b39f85`（G-12B），用于常规走查。

**结果**

| 检查 | 结果 |
|---|---|
| 标题页读档 | `第 42 年 · 女 · 灵根 水灵根 · 寿元 80 · 账上 7 行`；点「继续命途」→ `panorama.html`（无 pageerror）→「回舆图」→ `scenes.html?scene=map` 年 42 保留 |
| 旧师承/旧方 | `craft.paths` dan/fu、`known` 7 项、`made {dan:3,fu:2}`、`tries {dan:6,fu:4}`、师承礼「一笔成符」全保留；旧方面板 `炼` 可点（0 个被误禁） |
| 旧符山 | `done.fu` 保留；`panel=fu` 出现旧法盒「旧法画符/开旧炉/土法制符」；进 `fu-old` 显示「这一处你已经走通过一回」；`fu-open` 年 42→44；材料/旧符不动 |
| 旧账本 | `ledger` 3 条（含到期王二债）、`ledgerDone` 1 条、`ledgerLost` 1 条全保留；因果面板显示 3 条挂账/1 条到期/1 条了结，无 undefined |
| 旧图鉴 v1 | 读入后显示 `旧册 5/244 · 去重 5/190`、`全册 7/317`；paths 2、recipes 2、people 1 保留，未重置 |
| 行为后落盘 | 做一年「静修」后 `saveVersion=2`；年 43；craft/known/items/charm/fate/alchemy 均在；刷新后年 43、旧字段仍全 |
| 异常 | 全流程 `pageerror=0`；28 面板文本扫描 `undefined/NaN` 0 命中 |

**证据截图**：`21-old-map-1440.jpg`、`22-old-fuold-1440.jpg`、`23-old-ledger-1440.jpg`、`90-bio-skill-old-1440.jpg`。

## 5. 首小时 3 个种子（浏览器真实点击驱动）

方法：从 16 岁干净存档起（各 seed 固定 `Math.random` 序列），年度行动循环 游历/静修/营生/访友/休养/探秘境，自动点事件卡/结果/十年回望/大比「不去」，推进到 76 岁（首小时 60 年）；记录卡标题去重、全灰选项、卡死、结算条位置、页面异常。

| 种子 | 视口 | 步数 | 止年 | 事件卡 | 唯一标题 | 重复卡 | 全灰选项 | 卡死 | 结算越界 | pageerror |
|---|---|---:|---:|---:|---:|---|---|---|---:|---:|
| 101 | 1440×900 | 288 | 76 | 26 | 26 | 0 | 0 | 无 | 0 | 0 |
| 202 | 1440×900 | 227 | 76 | 21 | 21 | 0 | 0 | 无 | 0 | 0 |
| 303 | 390×844 | 228 | 76 | 21 | 21 | 0 | 0 | 无 | 0 | 0 |

- 三局均无「选项全灰」、无重复卡标题、无卡在面板、无 `#year-result` 越出视口（1440/390 的 x/right/bottom 均在视口内）、无页面异常。
- 原始 JSON：`deliver/A-19R/evidence/firsthour-seed101-1440.json`、`firsthour-seed202-1440.json`、`firsthour-seed303-390.json`。
- 截图：`firsthour-101-1440-card.jpg`、`firsthour-101-1440-end.jpg`、`firsthour-303-390-card.jpg`、`firsthour-303-390-end.jpg`。
- 附：390 首局漏斗（`启航→少年→命格→出身→去广场→测灵根`）无横向溢出、无 pageerror（`95-firstrun-origin-390.jpg`、`97-firstrun-gate-390.jpg`）。

## 6. P2 归堆（不展开）

1. 390 底栏 G-01 六行动按钮实测高 **40px**（`scenes.html:1264` 写 42px，被后文 `scenes.html:2608-2612` 的 `min-height:40px` 覆盖；A-18F `src/scenes-mobile-fix.css:14-33` 选择器未含 `.dock-act`）；同档 `#vitalcard`/`#hud` 重叠已为 0、`scenes-mobile-fix.css` 已注入。
2. `src/scenes-mobile-fix.css:20-23` 仍列 G-12B 已删元素 `#btn-year` / `#dock-dungeon` / `#map-dock #walk-out`（死选择器，无报错）。
3. 老档 `近事 → 渡劫台` 出现 **「走完 5/4 处」**：`src/scenes.js:4394` `PLACES` 有 6 键，`src/scenes.js:9396` 分母写死 4；本次旧档 done 命中 5 个键即暴露。
4. 390 首局命格卡按钮/少年少女按钮高 **39–40px**（`scenes.html` 首局/命格样式未纳入 A-18F 44px 列表）。
5. 快照缺 `assets/pano` / `assets/npc` / `assets/cg` / `assets/video` / 字体与旧场景图 → 浏览器有 404 / 场景 placeholder；属素材镜像基线，非代码缺陷。
6. 首局自动弹出的「入门」面板（K-13）会拦截底栏首击；正常可 Esc 收起，属既有设计。

## 7. 产物与交付

**仓库分支 `deliver/A-19R`（相对 `b2b94d1` 只多报告与证据，`git diff --stat` 不含任何 `src/`、`scripts/`、`*.html`、`*.css`、`*.js` 源码改动）**

- `docs/handoff/REPORT_A-19R.md`（本文）
- `deliver/A-19R/evidence/gates/*.log`（11 份原始门禁日志）
- `deliver/A-19R/evidence/firsthour-seed*.json`（3 份首小时原始结果）
- `deliver/A-19R/evidence/save-old-121f633.json`、`save-preint-6b39f85.json`（旧档夹具）
- `deliver/A-19R/evidence/measurements.json`（汇总数字与证据索引）
- `deliver/A-19R/evidence/shots/*.jpg`（34 张实机截图压缩版）

**共享交付目录** `/trae/shared/agv2_f15dc815ec75bb45107e3bf6787ec4890bc54a10/A-19R/`

- `A-19R.bundle`（`deliver/A-19R`，含 prerequisite `b2b94d1`；应用 `LX-INT.bundle` 后 `git fetch` 即可）
- `REPORT_A-19R.md`
- `shots/*.jpg`
- `SHA256SUMS.txt`

**未做**：未改任何源码；未 `push`；未跑 `build-*`/`vite`/`release-check`/`publish.sh` 于仓库内（仅仓库外 `/tmp/lxrun` 做浏览器取证）；未部署；未跑 `audit-story.mjs`（缺 `public/assets/npc`，按约定跳过）；token 未写入任何文件。

## 8. 待 lead 定

1. **H-03 接入**：是否补一张接入卡把 12 个 `SCENES.img`、标题 keyart 切到 `*-v3.jpg`（并留旧路径回退、cave/keyart 面板接入），还是接受「H-03 仅素材入库、本轮不可见」。
2. **J-00 入口**：按 `REPORT_J-00.md:147` 拍板放标题副菜单 / 说明附录 / 更多，或明确独立 URL 不计入本轮可发现功能。
3. **是否带这两项功能不可见出货**：只交 2D 主游戏 + A-18F 时，本次未发现 P0/P1 代码缺陷，可以交；若要对外宣称「含 H-03 新主视觉 + J-00 云游」，当前版本不能直接交。
4. 有素材环境复验 `pano.js` 符山/丹房/藏经阁内殿热点与 `REPORT_J-00.md` 的真 GPU 性能项。
