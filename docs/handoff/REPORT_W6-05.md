# REPORT_W6-05 · 结局演出与图鉴收口

> 2026-12-18 · W6-05 · 交付分支 `deliver/W6-05`
> 基线：`origin/main` = `df151f0`（0.4.0 发布提交 `d73fd8c` + W6 派单/拍板文档）；本分支基于 `origin/deliver/W6-02` = `7cdbebc`（保留 W6-02 两段 `scenes.js` 与 `scenes.html` 641–1180 媒体查询，不回退）
> 代码/截图提交：`fe2fc8d0a1869a16ae63a947fd295070d2b1cd36`
> 范围：12 结局的判词/尾声（后日谈）/尾景演出/图鉴条目/大限·离山页/渡劫预判核对/ENDING_ORDER 与图鉴排序核对/旧档自愈。**不加新系统、不改数值、不改结局判定条件与优先级。**

## 碰热文件

- **`src/life.js`**（热文件，本轮独占）改了 4 段：
  1. `endingOf()` 末尾接 `attachEndingTale(state, r)`：只把 `verdict / epilogue / scene / sceneName` 挂到返回对象，**没动 `endingOfBase` 任何 if/条件/顺序**。
  2. 新增 `ENDING_TALES`（12 类 × 3 条判词 + 后日谈 + 尾景 key）与 `attachEndingTale()`；判词按 `l.year % 3` 取一条，旧 4 行判词一字未改。
  3. `heirEnding()` 返回前接 `attachEndingTale`；`deathEnding()` 的 `departed / ending / heir` 三个返回对象透传 `verdict / epilogue / scene / sceneName`。
  4. `recordEnding()` 增加旧档自愈：若 `endingRecorded` 已置但 `codex.unlocked(state,'endings',key)` 查不到（换机只导回主档 / 清过图鉴 / 旧版本漏记），按同一条 key 补记一次；同一世重复调用仍不重复记。
- **`src/scenes.js`**（热文件，本轮独占）改了 5 段：
  1. 新增 `ENDING_SCENE_ART / endingSceneStrip / endingTaleHtml`（十二结局尾景映射 + 判词/后日谈渲染块），只用 `public/assets/scenes/` 已有图，缺图自摘。
  2. `showDeath()` 大限页在结局正文后接 `endingTaleHtml(heir || ending)`；`showDeparture()` 离山页接 `endingTaleHtml(e)`。
  3. `panelTribulation()` 雷落定局分支接 `endingTaleHtml(end, true)`（紧凑模式，不重复尾景图；横幅仍走四族 CG）。
  4. `openCodex()` CG 图鉴页在结局四族格下新增四族 ↔ 十二类对照 legend。
  5. `endingCodexSection()` 百册结局区改为展示「名称 + 描述 + 判词（已见）+ 玩家可读达成提示/线索」；保留 `endingCodexSection` 名称与已见/未见断言。
- **`src/codex.js`**：`ENDINGS` 12 条 `hint` 从氛围句改为可执行达成提示；修正「无名」`desc` 与判词打架（旧「连碑都懒得刻你」→「名字刻在碑边，小得没人念得出」）。12 类 id/名称/排序、旧册 244/去重 190 结构未动。
- **`scenes.html`**：只加 CSS（`.end-tale / .end-verdict / .end-scene / .end-after / .end-cx-verdict / .end-cx-path / .end-cg-legend` 与 640px 收高）；未动 W6-02 的 641–1180 媒体查询。
- **未碰**：`src/data_*.js`、事件/心事/人物/账本/章节文本、`life.js` 的结局判定条件与数值、事件排期、`src/craft.js`、`scripts/*`。构建副产物（根目录 `abyss.js/petal2d.js/...`）未提交。

## 给用户的三行话

- 交了：12 结局的大限页/离山页/雷落定局页新增「判词（3 选 1）+ 尾景（既有场景图）+ 后日谈」；百册结局区改为描述/判词/可执行达成提示；CG 图鉴页补四族↔十二类对照；旧档缺结局图鉴条目时结算自愈补记。
- 自检：`node --check` OK；`validate-content` ERROR 0 / WARN 2；`test-endings` 99 PASS / 0 FAIL；`test-first-hour` 88 PASS / 0 FAIL / 1 WARN；`check-chain` exit 0；四步构建全 exit 0；`release:check` 33 PASS / 0 FAIL；12/12 结局实卡截图与 before/after 截图在 `docs/review/w6/W6-05/`。
- 想请 lead 定：12 结局仍共用四族 8 张 CG（本轮用既有场景图补尾景，不新增素材）；判词按 `l.year % 3` 取（S-06 口径），若要按命格/分支取法再改。

---

## 1. 玩家能看到的改变

1. **每一次收场都有名字、有判词、有画面**：大限页/离山页/雷落定局页在旧 4 行正文后，依次出现金线「判词」条、对应结局的「尾景」横图、以及「后日谈」一段；12 类结局各不相同。
2. **判词会随年份换**：同一结局按 `l.year % 3` 取 S-06 定稿三条判词之一；多开几世同一种死法，读到的末句不同。
3. **图鉴不再只有干巴巴的路径**：百册「结局 · 十二类」已见卡片回看描述 + 判词 + 达成提示；未见卡片直接写「线索：…」玩家能照着做（如「69 岁『井口的风』或 71 岁『井口无人』选『守下去』」），不再出现 `s13_truth` / `resolve` 这类内部字段。
4. **CG 图鉴能看出四族覆盖哪十二类**：CG 页四族格下新增对照 legend（飞升↔碑/回/无名/出/账/魔、寿尽↔传/井/灯、陨落↔雷、归隐↔还/推）。
5. **图鉴条目提示可执行**：旧册结局 12 条的 `hint`（未解锁时显示）从「名字刻上山门的那一种」改为具体达成路径；「无名」描述与判词一致（碑边小字）。
6. **旧档不丢条目**：旧档 `endingRecorded` 已置但图鉴里查不到该结局（换设备只导主档或清过图鉴）时，再次结算/打开大限页会按同一条 key 补记，不再「打了但没条目」。

---

## 2. 12 类结局逐项对照表

> 判定条件/优先级一律未改（`出 → 雷 → 灯 → 井 → 魔 → 还 → 推 → 回 → 账 → 碑 → 无名`，`传` 走大限页）。
> 判词：旧 4 行正文保留；新增 `verdict` 3 条/类（S-06 §3 定稿）按 `year % 3` 取；后日谈：本轮新写 12 段。

| # | key / 名 | 判词 | 尾声/后日谈 | 图鉴（名称/描述/达成提示） | CG / 尾景 | 大限页 / 离山页 | 预判一致 | 与图鉴排序 |
|---:|---|---|---|---|---|---|---|---|
| 1 | `stele` 碑 | 旧 4 行 + 新 3 选 1 | 补 | 名称/描述有；提示改为「渡劫成功 + 我上去 + 账清」 | 四族 `ascend` + 尾景「渡劫台」 | 大限页显示（标题/判词/尾景/后日谈） | 渡劫台「若雷散/雷落」与实得一致 | 一致 |
| 2 | `return` 还 | 旧 4 行 + 新 3 选 1 | 补 | 名称/描述有；提示改为三线索 + 选「地脉能不能不填」 | `retire` + 尾景「后山井口」 | 大限页显示 | `s13` 选项提示「还」与实得一致 | 一致 |
| 3 | `push` 推 | 旧 4 行 + 新 3 选 1 | 补 | 名称/描述有；提示改为「见过赵阈 + 换一个人上去」 | `retire` + 尾景「宗门广场」 | 大限页显示 | `s13` 选项提示「推」与实得一致 | 一致 |
| 4 | `back` 回 | 旧 4 行 + 新 3 选 1 | 补 | 名称/描述有；提示改为「选『我不去』」 | `ascend` + 尾景「山门」 | 大限页显示 | `s13` 选项提示「回」与实得一致 | 一致 |
| 5 | `nameless` 无名 | 旧 4 行 + 新 3 选 1 | 补 | 描述修正为「碑边小字」；提示改为「未在『山底下有东西』定方向」 | `ascend` + 尾景「丹房」 | 大限页显示 | 未定方向时预判「无名」与实得一致 | 一致 |
| 6 | `thunder` 雷 | 旧 4 行 + 新 3 选 1 | 补 | 名称/描述有；提示改为「雷落且机会用完/余寿<20」 | `fall` + 尾景「孤峰雷云」 | 大限页 + 雷落定局页（判词/后日谈） | 雷落预判「雷」与实得一致 | 一致 |
| 7 | `out` 出 | 旧 4 行（离山页）+ 新 3 选 1 | 补 | 名称/描述有；提示改为「化神 + 道行 900 + 心事清空 + 图鉴门槛」 | `ascend` + 尾景「山外云海」 | 离山页「一世终」显示 | 门后「走出去」选项提示「出」与实得一致 | 一致 |
| 8 | `bound` 账 | 旧 4 行 + 新 3 选 1 | 补 | 名称/描述有；提示改为「选我上去但推/拖/到期未清」 | `ascend` + 尾景「藏经阁」 | 大限页显示 | 账不干净时预判「账」与实得一致 | 一致 |
| 9 | `well` 井 | 旧 4 行 + 新 3 选 1 | 补 | 名称/描述有；提示改为 69/71 岁选「守下去」 | `passing` + 尾景「后山」 | 大限页显示 | 守井预判「井」与实得一致 | 一致 |
| 10 | `lamp` 灯 | 旧 4 行 + 新 3 选 1 | 补 | 名称/描述有；提示改为 74/75 岁接灯 | `passing` + 尾景「灯下旧册」 | 大限页显示 | 接灯预判「灯」与实得一致 | 一致 |
| 11 | `demon` 魔 | 旧 4 行 + 新 3 选 1 | 补 | 名称/描述有；提示改为「邪门 + 业力 ≥6 + 我上去」 | `ascend` + 尾景「丹房」 | 大限页显示 | 入魔预判「魔」与实得一致 | 一致 |
| 12 | `heir` 传 | 旧 4 行 + 新 3 选 1 | 补 | 名称/描述有；提示改为「未登台 + 有人接着活」 | `passing` + 尾景「后山/半亩药地」 | 大限页「大限 · 传」显示 | 未登台且有人接手时预判「传」 | 一致 |

- **12/12 实卡验证**：`test-endings` E01–E12 逐条走真实 `craft.drawPathCard / applyOption / settleDeath` 可达，E13 断言图鉴十二项与判定集合一致；本轮临时 Node 断言另核 `ENDING_ORDER` 与 `codex.CATS.endings.items` **顺序逐项一致**，且 12 类返回对象均带 `verdict / epilogue / scene`、图鉴均已记入、判词按年份三选一轮换、旧档自愈与预判一致全部 PASS。
- **12/12 页面截图**：见 §4（`docs/review/w6/W6-05/after-<key>.png`）。

---

## 3. 改前 → 改后

| 位置 | 改前 | 改后 |
|---|---|---|
| 大限页（`showDeath`，11 类 + 传） | 四族 CG 横幅 + 4 行正文；到此结束，无尾景/判词条/后日谈 | 四族 CG 横幅 + 4 行正文 + **金线判词条（3 选 1）** + **尾景横图（既有场景图）** + **后日谈**；与 bio/岔口回放等既有块并存，不挡操作 |
| 离山页（`showDeparture`，出） | `ascend` 横幅 + 4 行正文 + 人物/命簿结算 | 正文后加同一套判词/尾景/后日谈；`一世终` 标题与结算块不变 |
| 渡劫雷落定局页（`panelTribulation`，雷） | `fall` 横幅 + 4 行正文 + 统计 | 正文后加紧凑判词 + 后日谈（不重复加尾景图，横幅已有） |
| 百册 · 结局十二类（`endingCodexSection`） | 已见显示内部字段路径（如 `s13_truth 选「我上去」+ 账本干净`），未见显示「线索：同一条内部路径」；**无描述/无判词** | 已见：描述 + `判词：…` + `达成：…`；未见：`线索：…` 玩家可读达成提示；12 类顺序按 `ENDING_ORDER` 与旧册一致 |
| 旧册结局条目（`src/codex.js`） | `hint` 是氛围句（「名字刻上山门的那一种」）；「无名」描述写「连碑都懒得刻你」与判词矛盾 | 12 条 `hint` 改为实际达成条件；「无名」`desc` 改为「名字刻在碑边，小得没人念得出」；id/名称/顺序/12 项总数不变 |
| CG 图鉴页（`openCodex`） | 四族 8 图格 + 已见/未见；没有说明四族对应哪十二类 | 四族格下新增 legend：`飞升→碑/回/无名/出/账/魔`、`寿尽→井/灯/传`、`陨落→雷`、`归隐→还/推` |
| 旧档/图鉴缺条（`recordEnding`） | `endingRecorded=1` 直接 return false；旧档换机只导主档或清过图鉴后，该世结局无法补进图鉴 | 旗标已置但 `codex.unlocked` 查不到该 key 时补记一次；同世重复结算仍只记一条（`test-endings` D3d 仍 PASS） |

---

## 4. 截图（before / after）

目录：`docs/review/w6/W6-05/`（1440×1400，Chromium headless，本地 `dist` 静态服务；console error / uncaught = 0）。

### 4.1 12/12 结局实卡（after）

| 结局 | after 截图 | 结局 | after 截图 |
|---|---|---|---|
| 碑 `stele` | [after-stele.png](../review/w6/W6-05/after-stele.png) | 账 `bound` | [after-bound.png](../review/w6/W6-05/after-bound.png) |
| 还 `return` | [after-return.png](../review/w6/W6-05/after-return.png) | 井 `well` | [after-well.png](../review/w6/W6-05/after-well.png) |
| 推 `push` | [after-push.png](../review/w6/W6-05/after-push.png) | 灯 `lamp` | [after-lamp.png](../review/w6/W6-05/after-lamp.png) |
| 回 `back` | [after-back.png](../review/w6/W6-05/after-back.png) | 魔 `demon` | [after-demon.png](../review/w6/W6-05/after-demon.png) |
| 无名 `nameless` | [after-nameless.png](../review/w6/W6-05/after-nameless.png) | 传 `heir` | [after-heir.png](../review/w6/W6-05/after-heir.png) |
| 雷 `thunder` | [after-thunder.png](../review/w6/W6-05/after-thunder.png) | 出 `out` | [after-out.png](../review/w6/W6-05/after-out.png) |

### 4.2 before / after 对照（代表页）

| 页面 | Before | After |
|---|---|---|
| 大限 · 碑（判词/尾景/后日谈） | [before-stele.png](../review/w6/W6-05/before-stele.png) | [after-stele.png](../review/w6/W6-05/after-stele.png) |
| 离山 · 出（一世终） | [before-out.png](../review/w6/W6-05/before-out.png) | [after-out.png](../review/w6/W6-05/after-out.png) |
| 大限 · 雷 | [before-thunder.png](../review/w6/W6-05/before-thunder.png) | [after-thunder.png](../review/w6/W6-05/after-thunder.png) |
| 百册 · 结局十二类（描述/判词/达成提示） | [before-codex.png](../review/w6/W6-05/before-codex.png) | [after-codex.png](../review/w6/W6-05/after-codex.png) |
| 图鉴 · CG 结局四族（四族↔十二类 legend） | [before-cg.png](../review/w6/W6-05/before-cg.png) | [after-cg.png](../review/w6/W6-05/after-cg.png) |

> 机器可读的页面断言：`after-dom-check.json` / `before-dom-check.json`（记录 12 类标题、判词、后日谈、尾景 caption、CG 与尾景 `currentSrc`、行数；after 12 类全部有值，before 全为 `""`）。

---

## 5. 复跑命令与原始输出

```text
$ node --check src/life.js && node --check src/scenes.js && node --check src/codex.js
NODE_CHECK_OK

$ node scripts/validate-content.mjs
================================================================
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
================================================================

$ node scripts/test-endings.mjs
PASS O4 遗泽不把「答完三问未引雷」写成传 · got=null want=null

===== 99 PASS / 0 FAIL =====

$ node scripts/test-first-hour.mjs
================ 汇总 ================
PASS 88 · FAIL 0 · WARN 1
WARN 项：Ⅲ-7 陈执事记忆点在自然排期里不可靠
首小时脚本化验收通过（WARN 项按报告口径交 lead 定，不算 FAIL）。

$ node scripts/check-chain.mjs
OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）
exit=0

$ node scripts/validate-content.mjs / test-codex / test-ledger / test-save / test-fates（附带回归）
validate ERROR 0 · WARN 2 · exit 0
test-codex   80 PASS / 0 FAIL
test-ledger 222 PASS / 0 FAIL
test-save    15 PASS / 0 FAIL
test-fates   87 PASS / 0 FAIL

$ node scripts/sim-endings.mjs --runs=40 --seed=20261216
exit=0（默认 seed 40 世 10/12，魔/出 0，符合 R-18-02；12/12 逐条可达由 test-endings 99 断言覆盖）

$ node /tmp/w6-05-selfcheck.mjs（临时断言，未入库）
判词/尾声/尾景 12 类齐 · ENDING_ORDER 与图鉴排序一致 · 12/12 可达且入册 · 判词按年份轮换 · 旧档自愈补录图鉴 · 预判一致
===== ALL PASS =====
```

### 四步构建（全部 exit 0）

```text
1) ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci
   added 423 packages in 6s
2) ELECTRON_SKIP_BINARY_DOWNLOAD=1 npx vite build
   dist/index.html 22.04 kB · index-C8bpnKBU.css 52.79 kB · index-zR0I_6LY.js 72.63 kB · ✓ built in 437ms
3) ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm run build:all
   ✓ 后山秘境构建完成 · ✓ dist/petal2d.html + petal2d.js · ✓ 云游构建完成 · ✓ dist/viewer.html + walk.html + model.js
   exit 0
4) npm run release:check
   PASS 33 项 / FAIL 0
   全部通过
```

> 注：`release:check` 为 0.4.0 口径的 33 项（与 W6-02 报告一致）。构建副产物（根目录 `abyss.js/petal2d.js/secret-realm.bundle.js/shijing.js/walk.js/yujian.js`）未提交。

---

## 6. 残留 / 待 lead 拍板

1. **12 结局仍共用四族 8 张 CG**：本轮按卡面「四族 8 图 + 其他可用 CG/背景」补了 12 张既有场景图作「尾景」，未新增/重画 CG；若 1.0 前要做 12 张独立结局 CG，需另开美术卡并在 `ENDING_CGS.families` / `ENDING_FAMILY` 增映射即可。
2. **判词取法**：按 S-06 §3「`l.year % 3`」取三条之一；若希望按命格/分支/前世取，待 lead 定。
3. **`ENDING_GUIDE.path` 内部字段文案**：仍保留在 `life.js` 供测试/选项提示用；玩家可见的百册已改用 `codex.CATS.endings.items[].hint`，内部路径不再露给玩家。是否把 `ENDING_GUIDE.path` 也改成自然语，待 lead 定（会动 `test-endings` F/E 断言口径）。
4. **旧档自愈触发时机**：只在 `recordEnding`（`settleDeath` / 重开大限页 / `again` 重入轮回）时补记；若老存档彻底不再打开该世大限页，不会主动扫盘补条目（避免改存档读写路径）。
5. **WARN Ⅲ-7**：与 W6-02 相同，仍为 accepted WARN（`test-first-hour` 88/0/1），本轮未碰排期/数值。
6. **未新增自动化断言到 `scripts/test-endings.mjs`**：为保持用户点名的 `test-endings 99` 计数不变，新增字段/旧档自愈由临时 Node 断言 + `after-dom-check.json` 证明；若 lead 希望把 W6-05 断言并入正式测试（预计 99 → 110+），可另开小卡或本轮后补。

---

## 7. 改动文件清单

| 文件 | 改动 |
|---|---|
| `src/life.js` | `ENDING_TALES`、`attachEndingTale`、`endingOf/heirEnding/deathEnding` 透传判词/尾声/尾景、`recordEnding` 旧档自愈（+145/−5 左右） |
| `src/scenes.js` | `ENDING_SCENE_ART/endingSceneStrip/endingTaleHtml`、`showDeath/showDeparture/panelTribulation` 接入、`openCodex` 四族 legend、`endingCodexSection` 描述/判词/达成提示（+60/−2） |
| `src/codex.js` | `ENDINGS` 12 条 `hint` 改为可执行提示；「无名」`desc` 修正（+12/−12） |
| `scenes.html` | 新增结局判词/尾景/后日谈、图鉴判词/达成提示、四族 legend 样式与 640px 收高（+24） |
| `docs/handoff/REPORT_W6-05.md` | 本报告 |
| `docs/review/w6/W6-05/`（30 个文件） | 12 类 after 截图、12 类 before 截图、before/after codex 与 CG 页截图、`after-dom-check.json`、`before-dom-check.json` |

**未碰**：`src/data_*.js`（事件 687 / 心事 265 / 人物 44 / 开头 42 / 回响 46 / 主线 54 / 图鉴 244·190 / data 中文 324,488 口径不变）；`life.js` 结局判定条件、数值、排期；`scripts/*`；`public/*`；`package.json`；未跑 `publish.sh`、未部署、未 push `main`。

---

## 8. 交付与推送记录

- 分支：`deliver/W6-05`
- 代码/截图提交：`fe2fc8d0a1869a16ae63a947fd295070d2b1cd36`
- 报告提交：`d2b6aecab046342249b312a838c767cabfe6a738`（docs-only）
- 推送：`git push origin deliver/W6-05:refs/heads/deliver/W6-05` 成功（无 403）；token 仅经临时 `GIT_ASKPASS` 进程环境变量传入，未写入任何文件/报告/`.git/config`。
- `git ls-remote` 原始输出（回填时远端 = 报告提交 `d2b6aec`）：

```text
d2b6aecab046342249b312a838c767cabfe6a738	refs/heads/deliver/W6-05
```

- 本地 `git rev-parse HEAD` 原始输出（回填时）：`d2b6aecab046342249b312a838c767cabfe6a738`
- 说明：上述为本次推送的提交；随后仅追加上面本节回填（docs-only）再推一次，代码/截图/测试未变。远端分支：`https://github.com/Hangee-AI/xiuxian-assist/tree/deliver/W6-05`。
