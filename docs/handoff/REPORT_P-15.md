# REPORT_P-15 · 全站措辞/口径一致性（只报不改）

> 2026-12-15 · 发行包装助手 · 卡：P-15（W3）
> 分支：`deliver/P-15` · 交付提交：`d46f3e0`（最终 HEAD 见推送记录）
> 基线：`acc01e5`（公开镜像 `main`）
> 交付文件：`docs/packaging/P-15-consistency.md`（完整核对与替换表）、本报告。
> 未改：`src/`、`README.md`、`index.html`、`app-version.json`、`package.json`、发布脚本、`dist/assets/public`。

---

## 0. 三行话

- 交了：五组口径核对 + 按文件分组的替换表；另附“五组之外”的数字口径与后山命名问题。
- 自检：`node --check` 5 个被引用文件全 OK；`git grep`/Node import 的计数见 §3；未跑构建/发布/实机。
- 要 lead 定：`app-version.json` 整数版本怎么处理、README 入口表怎么删/标、命里人“幕”改 A/B/C 哪套、数字表是否本轮一起改。

---

## 1. 五组结论

| 组 | 结论 | 关键证据 | 级别 |
|---|---|---|---|
| G1 版本 | 标题页已是 `v0.1.0`；`src/main.js:431`、`src/scenes.js:6921` 仍写 `v1.0`；`app-version.json:2` 的 `10` 是 App 热更新整数版本，不能直接改 `0.1.0` | `index.html:104`、`package.json:4`、`scripts/publish-app-bundle.mjs:17-18/115-121` | P1 |
| G2 README 入口表 | README 列了未上线的 `backhill/secret-realm/abyss`，漏了线上有的 `/petal2d`；`publish.sh` 只发 6 个页面 | `README.md:91-98/127-148`；`scripts/publish.sh:145-154/168-169`；`RULINGS:121` | P0 |
| G3 账本六机制 | 代码只有 `settle/barter/roll/refuse` 四支；README/P-01/P-02 用口语“抵/赖/拖/延期”；deep-dive 仍写六机制/七项 | `src/life.js:4326/4362/4397/4408/4418`；`deep-dive:228` | P1 |
| G4 守门人 38 处 | 玩家可见 0 处；全仓实测 43 次 / 39 行 / 13 文件，全在文档、脚本注释、`src/jindeng/main.js` 构建产物 | `git grep -o` / `git grep -n`；`src/jindeng/main.js` 4 次 | P3 |
| G5 命里人「幕」 | 代码已是 `相识/共难/岔口/末了`，README/P-01/P-11/main-quest 仍写旧名“分岔/收束”；主线与命里人 UI 都叫“第N幕” | `src/data_fate.js:182/393/432/499/350`；`src/scenes.js:4473/4531/7542/7866` | P1 |

---

## 2. 替换表（可执行摘要；完整分组表见 `docs/packaging/P-15-consistency.md` §6）

### 2.1 README.md

| 行 | 现状 | 建议 |
|---|---|---|
| 8 | `当前状态：可完整玩通一世的试玩版本` | `当前版本：0.1.0（Demo/Playtest）；可完整玩通一世` |
| 21 | `还、可以抵、可以赖、可以拖` | `还（了结）、以物抵、缓几年、推掉` |
| 41 | `还、抵、赖、延期` | `还（了结）、以物抵、缓几年、推掉` |
| 53 | `命里人四幕（相识/共难/分岔/收束）` | `命里人一条线（相识/共难/岔口/末了）` |
| 91-98 | 入口表混列线上/未上线，漏 petal2d | 按“线上已部署 / 仓库保留未上线”两段重写（P-15 §2.3） |
| 130-139 | 目录树无状态 | 未上线页行尾加 `（仓库保留，未上线）`；petal2d 标 `（线上）` |
| 152 | `账本可操作（还/抵/赖/延期）` | `账本可操作（还/以物抵/缓几年/推掉）` |
| 64/65/67/72/157 | 282 / 57 / 8+12 / 9 万 | 474 / 135 / 26+30 / 约 15 万（见 §5） |

### 2.2 源码（P-15 不改，需 lead / K 轨）

| 文件:行 | 现状 | 建议 |
|---|---|---|
| `src/main.js:431` | `网页版 v1.0` | `网页版 v0.1.0` |
| `src/scenes.js:6921` | `网页版 v1.0` | `网页版 v0.1.0` |
| `src/scenes.js:4473/7542/7866` | 命里人 `第N幕` | 待 lead 定：改成只显示阶段名（方案 A）或“第N折”（方案 B） |
| `src/data_fate.js:5` | 注释“四幕——…分岔、收束” | `先择，再走三段——相识、共难、岔口；末了是收束。` |

### 2.3 app-version.json

| 行 | 现状 | 建议 |
|---|---|---|
| 2 | `"version": 10` | 不改整数；是否加 `"semver": "0.1.0"` 待 lead 定（`publish-app-bundle.mjs` 要求整数） |

### 2.4 包装/设定文档

| 文件:行 | 现状 | 建议 |
|---|---|---|
| `P-01:70` | `还 / 抵 / 赖 / 延期` | `还（了结）/ 以物抵 / 缓几年 / 推掉` |
| `P-01:78` | `FATE_ACTS = 相识/共难/分岔/收束` | `相识/共难/岔口/末了` |
| `P-02:53/65` | `可还、可抵、可赖、可拖` | `可还（了结）、以物抵、缓几年、推掉` |
| `P-02:164` | `版本：待 lead 定 EA 或 1.0 直发` | 前补“当前 Demo：0.1.0；” |
| `P-11:20` | `四幕 ｜ 山门之外…` | `主线四幕 ｜ …` |
| `P-11:25` | `四幕：相识、共难、分岔、收束` | `一条线：相识、共难、岔口、末了` |
| `P-13:67` | `走四幕` | `走一条线（相识/共难/岔口/末了）` |
| `P-13:219` | `转/替还未实现` | `转/替还/以命抵未实现（Phase 2）` |
| `P-13:154-158` | 只讲章 vs 幕 | 补“命里人不用‘幕’” |
| `deep-dive:228` | `可"还/抵/赖/转/替还/以物抵/以命抵"` | 四处置；转/替还/以命抵标 Phase 2 |
| `main-quest-2:41` | 旧幕名 | 新幕名 |
| `main-quest-2:259` | `4 幕 + 收束` | `3 段 + 末了` |
| `world-bible-2:288` | 六机制问题记录 | 补“截至 acc01e5 仍四动作” |
| `COLLAB_BRIEF:228` | `账本 2.0 六机制` | 注“当前四处置；六机制为 Phase 2 目标” |
| `BACKLOG:89/118` | 六机制 | 注“Phase 2 目标” |

### 2.5 清理项（P3）

| 文件:行 | 建议 |
|---|---|
| `scripts/audit-dungeon-value.mjs:1/102/170/178/185/212/217` | 注释“守门人三卡” → “守剑人三卡” |
| `docs/naming-consistency.md` | 加一行“2026-12-07 已执行；玩家可见 0” |
| `src/jindeng/main.js` | 不改（冻结线；Boss 绰号“无相尊 · 守门人”） |

---

## 3. 证据行号与命令

### 3.1 版本

```text
package.json:4                 "version": "0.1.0"
index.html:104                 v0.1.0 · 存档只留本机
src/main.js:431                网页版 v1.0
src/scenes.js:6921             网页版 v1.0
app-version.json:2             "version": 10
scripts/publish-app-bundle.mjs:17-18  VERSION = Number(...)，要求整数
scripts/publish-app-bundle.mjs:115-121 写回 app-version.json
```

### 3.2 入口表

```text
scripts/publish.sh:145-147   dist/index.html → index.html
scripts/publish.sh:148-150   scenes.html / panorama.html / scenes.js / pano.js / app-version.json
scripts/publish.sh:153-154   shijing.html / shijing.js / petal2d.html / petal2d.js
scripts/publish.sh:168-169   dungeon.html
README.md:91-98              入口表（含 backhill/secret-realm/abyss，无 petal2d）
src/scenes.js:3305           “旧的 backhill.html 已不在线上”
src/scenes.js:6444           fetch('./abyss.html') 探活
RULINGS_2026-12-15.md:121    只列 / /panorama /scenes /shijing /petal2d /dungeon
```

### 3.3 账本机制

```text
src/life.js:4326   ledgerOffers()
src/life.js:4336/4338/4341/4344  settle
src/life.js:4348   barter
src/life.js:4349   roll
src/life.js:4350   refuse
src/life.js:4362/4397/4408/4418  ledgerAct 四支
docs/release-grade-deep-dive.md:228  “还/抵/赖/转/替还/以物抵/以命抵”
RULINGS_2026-12-15.md:119-123        四种处置 + 转/替还/以命抵 Phase 2
```

### 3.4 守门人

```text
$ git grep -o "守门人" | wc -l         43
$ git grep -n "守门人" | wc -l         39
$ git grep -o "守门人" -- 'src/*' | wc -l   4（全在 src/jindeng/main.js）
```

玩家可见源码（`src/life.js`、`src/scenes.js`、`src/main.js`、`src/data_*.js`、根 HTML）：0 处。`src/data_expedition.js:167` 已改为“看门的人”。

### 3.5 命里人

```text
src/data_fate.js:182   ACT_NAMES = ['相识','共难','岔口','末了']
src/data_fate.js:393/432/499  第一/二/三幕 kicker
src/data_fate.js:350  末了 kicker
src/data_fate.js:5    注释仍是旧名“分岔/收束”
src/scenes.js:4473/7542/7866  命里人“第N幕”
src/scenes.js:4531/5386       主线“第N幕”
README.md:53 / P-01:78 / P-11:25 / main-quest-2:41  旧名
REPORT_S-01.md:36-40  改名记录：分岔/收束 → 岔口/末了
```

### 3.6 实际数据（Node import）

```text
EVENTS 474
MINDS 135
PEOPLE 28
LEDGER_OPENERS 26
LEDGER_RETURNS 30
STORY 18
CHAPTERS 4
GALLERY 66
FATE_ACTS 相识/共难/岔口/末了
data_*.js 中文字符 150,880（58 个文件）
```

---

## 4. 待 lead 定

1. `app-version.json`：保留整数 `10`，另加 `semver: "0.1.0"`，还是只在对外文案写 0.1.0？
2. README 入口表：按两段式重写，还是删掉未上线页？
3. 命里人“幕”：A 去掉“第N幕”只留阶段名（推荐）；B 改“第N折”；C 只改文档不动 UI。
4. `src/main.js:431`、`src/scenes.js:6921` 的 `v1.0`：lead 直接改，还是随 K 轨下一张卡？
5. 数字表（282/57/12/9 万 → 474/135/30/约 15 万）：是否本轮一起改？不改则 README “数字都是仓库数出来的”不成立。
6. `scripts/audit-dungeon-value.mjs` 注释是否允许改（非发布脚本）。

---

## 5. 五组之外的同源问题（只报）

- **数字表已过期**：README:64/65/67/72/157、P-01:32/34/37/45、P-02:73/186、P-11:22/26/147 仍是 282/57/12/9 万；当前实测 474/135/26+30/150,880。
- **后山命名**：`backhill.html`、`secret-realm.html`、`shijing.html` 三个 `<title>` 都叫“灵墟 · 后山秘境”；P-13 §4.3 已给边界建议，冻结页按红线不改。
- **README “开发入口”**：是开发者入口，不是线上导航；建议改标题为“线上入口（已部署）/ 本地开发入口”。

---

## 6. 自检原始输出

```text
$ git log -1 --oneline
acc01e5 docs(W3): 团队助理派活说明（拆卡/子助手话术/首轮自检/交付回传）

$ node --check src/life.js
OK
$ node --check src/scenes.js
OK
$ node --check src/main.js
OK
$ node --check src/data_fate.js
OK
$ bash -n scripts/publish.sh
OK

$ node --input-type=module -e "import * as life from './src/life.js'; console.log(life.EVENTS.length, life.MINDS.length, Object.keys(life.PEOPLE).length, life.LEDGER_OPENERS.length, Object.keys(life.LEDGER_RETURNS).length, life.STORY.length, life.FATE_ACTS.join('/'))"
474 135 28 26 30 18 相识/共难/岔口/末了

$ git grep -o "守门人" | wc -l
43
$ git grep -n "守门人" | wc -l
39
```

未跑：`build-*`、`vite`、`release-check`、`publish.sh`、实机。按卡要求只做静态核对。

---

## 7. 未做 / 红线

- 未改 `src/`、`README.md`、`index.html`、`app-version.json`、`package.json`。
- 未碰剑狱线、后山/风回原/心渊/烬灯页面与素材、`dist/`、`assets/`、`public/`、发布脚本。
- 未改历史报告原文；未把“待 lead 定”的项写成已定。
- 未虚构发行商、开放世界、联机、多语言、已发售等内容。
