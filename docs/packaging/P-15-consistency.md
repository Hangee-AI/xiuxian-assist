# P-15 · 全站措辞/口径一致性表（只报不改）

> **【历史报告，已被取代】本表基线 `acc01e5`（W3，版本 0.1.0）。其中「账本四种处置 / 转·替还未实现」「数字 474/135/30/150,880」等结论已被 K-17 与 W4 二轮合入推翻。现行口径见 `P-01-product-truth.md` §1 与 `RULINGS_2026-12-19.md` R-19-01（2026-12-19 FINAL，`origin/main @ 5908541`：事件 755 / 心事 265 / 人物 44（栏 27 / NPCS 11）/ 开篇卡 68 / 回响链 72 / 主线 54 / 图鉴 244 去重 190 / 文本 385,679 / 结局 12 类 / 账本六类处置；旧 588、637、240,121 均作废）。本文件仅作 W3 决策留档，不再作为对外引用。**
>
> 2026-12-15 · 发行包装助手 · 卡：P-15（W3）
> 基线：`acc01e5`（`git fetch && git reset --hard origin/main` 后的公开镜像 `main`）
> 范围：`README.md`、`index.html`、`app-version.json`、`package.json`、`docs/packaging/P-01..P-13`、`docs/release-grade-deep-dive.md`、`docs/lore/main-quest-2.md`、`docs/lore/world-bible-2.md`、`src/life.js`、`src/scenes.js`、`src/main.js`、`src/data_fate.js`、`scripts/publish.sh`、`scripts/publish-app-bundle.mjs`
> 方法：逐条 `git grep -n` / `sed -n` 核到行；数字用 Node 直接 import 源码计数；不改任何源码、README、index、app-version。
> 口径依据：`docs/handoff/RULINGS_2026-12-15.md` §五 Q5（版本 0.1.0 / 入口表只列线上实有页面 / 六机制改四机制 + Phase 2）。

---

## 0. 结论摘要

| 组 | 主题 | 结论 | 级别 |
|---|---|---|---|
| G1 | v1.0 vs package 0.1.0 | 标题页已改 `v0.1.0`；`src/main.js:431`、`src/scenes.js:6921` 仍写 `网页版 v1.0`；`app-version.json` 的 `10` 是 App 热更新整数版本，不能直接改成 `0.1.0` | P1（源码 2 处） |
| G2 | README 入口表 | README §五/§八列了 `backhill`/`secret-realm`/`abyss`，但 `publish.sh` 只发 `/`、`/scenes`、`/panorama`、`/shijing`、`/petal2d`、`/dungeon`；且漏了 `/petal2d` | P0（门面 404） |
| G3 | 账本六机制 → 四机制 + Phase 2 | 代码只有 `settle/barter/roll/refuse` 四支（`life.js:4362/4397/4408/4418`）；README/P-01/P-02 用“抵/赖/拖/延期”口语，deep-dive 仍写“六机制/七项” | P1（对外口径） |
| G4 | 守门人 38 处 | 玩家可见 0 处；全仓实测 **43 次 / 39 行 / 13 个文件**，全部在文档、脚本注释、`src/jindeng/main.js` 构建产物；卡面“38 处”与实测差 1 行，按 39 行/43 次为准 | P3（无玩家可见） |
| G5 | 命里人「幕」 | 代码 `ACT_NAMES` 已是 `相识/共难/岔口/末了`（`data_fate.js:182`），但 README/P-01/P-11/main-quest 仍写旧名“分岔/收束”；且主线与命里人 UI 都叫“第N幕” | P1（术语回归 + 两套“幕”） |

**一句话**：G2 是门面 404，先改；G1/G3/G5 是口径回归，按第 6 节替换表改文档；G4 已无玩家可见问题，只剩历史文档噪音。

---

## 1. G1 · 版本号：v1.0 vs package 0.1.0

### 1.1 现状（file:line）

| 文件:行 | 现状 | 判断 |
|---|---|---|
| `package.json:4` | `"version": "0.1.0"` | 正确，唯一 semver 来源 |
| `index.html:104` | `v0.1.0 · 存档只留本机` | 已由 K-01 改成 0.1.0（`docs/handoff/receipts/R-K-01.md:20` 记录） |
| `src/main.js:431` | `网页版 v1.0` | **过期**，与 package 0.1.0 冲突 |
| `src/scenes.js:6921` | `网页版 v1.0。没有账号……` | **过期**，同上 |
| `app-version.json:2` | `"version": 10` | 不是 semver；是 App 内容包热更新序号 |
| `README.md` | 全文没有版本号 | 不冲突，但缺少当前版本口径 |

### 1.2 `app-version.json` 为什么不能直接改 0.1.0

- `scripts/publish-app-bundle.mjs:17-18`：`const VERSION = Number(process.argv[2] || 0)`，注释写明“版本号（整数，必须大于 App 里 www/version.txt）”。
- 同文件 `:115-121` 用这个整数写回 `app-version.json`。
- 因此把 `version` 改成字符串 `"0.1.0"` 会破坏热更新比较逻辑。**待 lead 定**：保留整数，另加 `"semver": "0.1.0"`（当前没有读取方），或只在文档/商店页写 0.1.0。

### 1.3 建议口径

- 对外统一：**当前版本 0.1.0（Demo / Playtest）**；“1.0”只用于目标措辞。
- 源码两处改为 `网页版 v0.1.0`（或 `网页版 v0.1.0 · Demo`），由 lead / K 轨执行，P-15 不改。
- P-02 的 EA/1.0 文案保留，但在 §2.6 标“1.0 = 目标正式版”，不要读成当前版本。
- README 可在“当前状态”一行补 `当前版本：0.1.0（Demo/Playtest）`。

**能否直接替换**：文档可直接；`src/main.js`、`src/scenes.js` 不能由 P-15 改，需 K 轨/lead；`app-version.json` 待 lead 定。

---

## 2. G2 · README 入口表：只列线上实有页面

### 2.1 线上实际发布哪些页（代码证据）

`scripts/publish.sh` 的发布清单：

- `:145-147`：`dist/index.html` → `index.html`
- `:148-150`：`scenes.html`、`panorama.html`、`scenes.js`、`pano.js`、`robots.txt`、`app-version.json`
- `:153-154`：`shijing.html`、`shijing.js`、`petal2d.html`、`petal2d.js`
- `:168-169`：`dungeon.html`

没有 `backhill.html`、`secret-realm.html`、`abyss.html`、`petal.html`、`walk.html`、`model.html`、`viewer.html` 的发布拷贝。另有旁证：

- `src/scenes.js:3305` 注释：`旧的 backhill.html 已不在线上。`
- `src/scenes.js:3485` 才会 `window.open('./abyss.html...')`，且 `:6444` 先 `fetch('./abyss.html')` 探活；线上没有该文件时不展示入口。
- `RULINGS_2026-12-15.md:121`：入口表只列 `/`、`/panorama`、`/scenes`、`/shijing`、`/petal2d`、`/dungeon`；其余标“仓库保留 / 未上线”或删除。

### 2.2 README 现状

| 文件:行 | 现状 | 问题 |
|---|---|---|
| `README.md:91-98` | “开发入口”列 `/index.html`、`/panorama.html`、`/scenes.html`、`/shijing.html`、`backhill.html → secret-realm.html`、`/abyss.html`、`/dungeon.html` | 把仓库页当线上入口；漏 `/petal2d.html`；没有“已上线/未上线”标记 |
| `README.md:127-148` | 目录树列 `backhill.html`、`secret-realm.html`、`abyss.html`、`petal.html/petal2d.html`、`walk/model/viewer` | 同样没有状态标记 |
| `README.md:7`、`:80` | 线上试玩只给根地址 | 正确，可保留 |

### 2.3 建议替换（README §五“开发入口”整段）

```text
线上已部署（Cloudflare Pages，见 `scripts/publish.sh` L145–169）：

- 标题页：`/`
- 山门全景：`/panorama.html`
- 主游戏（命簿/舆图/事件卡）：`/scenes.html`
- 后山秘境五景：`/shijing.html`
- 风回原（2D 实验页）：`/petal2d.html`
- 剑狱：`/dungeon.html`

仓库保留、未上线（本地 `npm run dev` 可开；线上不保证可访问）：

- 后山 hub（GLB 资产版）：`/backhill.html`
- 秘境四图：`/secret-realm.html?map=wuling|yaogu|jianzhong|leize`
- 心渊：`/abyss.html`
- 风回原旧页：`/petal.html`
- 3DGS / 模型检视：`/walk.html`、`/model.html`、`/viewer.html`
```

`/index.html` 可保留也可写成 `/`（同一页）；`jindeng.html` 根目录不存在，不要列。

**能否直接替换**：可以。README 由 lead 改；P-15 只给表。

---

## 3. G3 · 账本机制：四种处置（已实现）+ Phase 2（未实现）

### 3.1 代码事实

`src/life.js`：

- `:4326` `ledgerOffers(state, e)` 返回四个动作：`:4336/4338/4341/4344` 的 `settle`、`:4348` 的 `barter`、`:4349` 的 `roll`、`:4350` 的 `refuse`。
- `:4362` `if (act === 'settle')`、`:4397` `barter`、`:4408` `roll`、`:4418` `refuse`；没有 `transfer` / `substitute` / 以命抵分支。
- UI 口径同源：`src/scenes.js` 的账本面板直接用 `ledgerOffers`，不另造动作。

对应中文（P-13 §4.4 已定）：

| 代码 | 对外写法 |
|---|---|
| `settle` | 还（了结；催还/收下/赔礼/践约按账类） |
| `barter` | 以物抵 |
| `roll` | 缓几年 |
| `refuse` | 推掉（赖账） |

**未实现**：转、替还、以命抵（`RULINGS` Q5 与 K-17 都标 Phase 2）。当前 `acc01e5` 没有任何一支代码。

### 3.2 文档现状

| 文件:行 | 现状 | 判断 |
|---|---|---|
| `README.md:21` | `你可以还、可以抵、可以赖、可以拖` | 概念对，用词不是统一四处置 |
| `README.md:41` | `你可以还、抵、赖、延期` | 同上 |
| `README.md:152` | `账本可操作（还/抵/赖/延期）` | 同上 |
| `docs/packaging/P-01-product-truth.md:70` | `还 / 抵 / 赖 / 延期` | 同上 |
| `docs/packaging/P-02-steam-page.md:53` | `可以还、可以抵、可以赖、可以拖` | 同上 |
| `docs/packaging/P-02-steam-page.md:65` | `可还、可抵、可赖、可拖` | 同上 |
| `docs/packaging/P-11-store-copy.md:21` | `四种处置：还（催还·收下·赔礼·践约）/ 以物抵 / 缓几年 / 推掉` | **正确，可作模板** |
| `docs/packaging/P-11-store-copy.md:144` | `四种处置（还、以物抵、缓、推掉）` | 正确 |
| `docs/release-grade-deep-dive.md:228` | `可"还/抵/赖/转/替还/以物抵/以命抵"` | **产品宣称超前于实现，必须改** |
| `docs/handoff/BACKLOG.md:89` | `账本 2.0 六机制覆盖` | 任务池历史口径，可注“Phase 2 目标” |
| `docs/handoff/BACKLOG.md:118` | `六机制可用（还/抵/赖/转/替还/以物抵）` | 同上，与当前代码不符 |
| `docs/COLLAB_BRIEF_FOR_ASSISTANT.md:228` | `账本 2.0 六机制` | 参考文件描述，建议标注 |
| `docs/lore/world-bible-2.md:288` | 已指出“六机制 vs 四动作” | 可补“截至 acc01e5 仍四动作” |
| `docs/packaging/P-13-glossary.md:219` | 禁用词表：六机制 → 四处置 | 保留，补“转/替还/以命抵” |
| `docs/handoff/TASKS_WAVE3.md:23` | W3 目标表“六机制，差 2（K-17）” | **计划口径，不改** |

### 3.3 统一口径（两段式）

```text
已实现（0.1.0）：四种处置——还（了结）/ 以物抵 / 缓几年 / 推掉。
Phase 2（未实现）：转 / 替还 / 以命抵；上线前不写进商店页、不写“六机制”。
```

`RULINGS_2026-12-15.md:119-123` 是最终依据；“以命抵”在 deep-dive 里是第七项、K-17 才做。

**能否直接替换**：文档可以；源码不用改（现状就是四支）。deep-dive 的“六机制”必须改，否则是虚假宣称。

---

## 4. G4 · 「守门人」38 处核对

### 4.1 统计口径（可复跑）

```bash
git grep -o "守门人" | wc -l          # 43 次
git grep -n "守门人" | wc -l          # 39 行
git grep -o "守门人" -- 'src/*' | wc -l   # 4（全在 src/jindeng/main.js）
```

卡面写“38 处”；当前快照实测 **39 行 / 43 次**。按“行”口径只差 1，按“出现次数”差 5；下面按 39 行/43 次列全，避免数字对不上。

### 4.2 分文件（出现次数）

| 文件 | 次数 | 性质 | 处置 |
|---|---:|---|---|
| `docs/naming-consistency.md` | 9 | N-01 历史审计原文（讨论“守剑人 vs 守门人”） | 保留；加一行“2026-12-07 已执行，玩家可见 0” |
| `scripts/audit-dungeon-value.mjs` | 7 | 审计脚本注释写“守门人三卡”，实际是 `dg_*` 守剑人三卡 | 建议改注释为“守剑人三卡”（P3） |
| `src/jindeng/main.js` | 4 | 烬灯构建产物；Boss 名“无相尊 · 守门人” | **不碰**（冻结线；且是 Boss 绰号，不是守剑人） |
| `docs/handoff/REPORT_P-14.md` | 4 | 历史报告引用 | 保留 |
| `docs/handoff/REPORT_N-01.md` | 4 | 历史报告自检 | 保留 |
| `docs/lore/world-bible-2.md` | 3 | 称谓规范：“守剑人不是守门人” | 保留（规则本身） |
| `docs/handoff/REPORT_S-03.md` | 3 | 历史报告 | 保留 |
| `docs/packaging/P-13-glossary.md` | 2 | 禁用词表“守门人 → 守剑人” | 保留（规则本身） |
| `docs/handoff/REPORT_P-13.md` | 2 | 历史报告 | 保留 |
| `docs/content-audit-v2.md` | 2 | 已完成记录（life.js 已改） | 保留 |
| `docs/handoff/TASKS_MULTI_AGENT.md` | 1 | 写手规范“不要写守门人” | 保留 |
| `docs/handoff/REPORT_E-01.md` | 1 | 自检“没有写守门人” | 保留 |
| `docs/COLLAB_BRIEF_FOR_ASSISTANT.md` | 1 | 写手规范 | 保留 |

### 4.3 关键结论

- **玩家可见 0 处**：`src/life.js`、`src/scenes.js`、`src/main.js`、`src/data_*.js`、根 HTML 全部搜不到“守门人”；`src/data_expedition.js:167` 已改成“看门的人”。
- 剩余 43 次没有一处是玩家会看到的正文；`P-13-glossary.md:216`、`world-bible-2.md:167/281/297` 是**故意保留的禁用词规则**，不要当错误清掉。
- `src/jindeng/main.js` 的 4 次是“无相尊 · 守门人”，指的是烬灯 Boss，不是剑冢守剑人；按红线不碰。

**能否直接替换**：玩家文案无需改；`scripts/audit-dungeon-value.mjs` 的 7 处注释可直接改（非发布脚本，P3）；`src/jindeng/main.js` 不改。

---

## 5. G5 · 命里人「幕」：旧幕名回归 + 两套“幕”

### 5.1 代码事实

`src/data_fate.js`：

- `:182` `const ACT_NAMES = ['相识', '共难', '岔口', '末了'];`（**现行真值**）
- `:393` `kicker: '命里人 · 第一幕'`
- `:432` `kicker: '命里人 · 第二幕'`
- `:499` `kicker: '命里人 · 第三幕'`
- `:350` 收束卡 `kicker: \`命里人 · ${dead ? '死别' : '末了'}\``
- `:5` 文件头注释仍写 `先择，再走四幕——相识、共难、分岔、收束。`（**注释过期**）
- `:561` 注释 `三幕走完，等收束。`（说明实际是 3 张幕卡 + 末了）

`REPORT_S-01.md:36-40` 记录了改名：`['相识','共难','分岔','收束'] → ['相识','共难','岔口','末了']`，收束卡 kicker 同步。代码已执行，文档没跟上。

### 5.2 文档现状（旧名）

| 文件:行 | 现状 | 应改 |
|---|---|---|
| `README.md:53` | `命里人四幕（相识/共难/分岔/收束）` | 旧名；且“四幕”与主线撞词 |
| `docs/packaging/P-01-product-truth.md:78` | `FATE_ACTS = 相识/共难/分岔/收束` | 旧名 |
| `docs/packaging/P-11-store-copy.md:25` | `四幕：相识、共难、分岔、收束` | 旧名 |
| `docs/lore/main-quest-2.md:41` | `四幕：相识/共难/分岔/收束` | 旧名 |
| `docs/lore/main-quest-2.md:259` | `4 幕 + 收束` | 实际 3 张幕卡 + 末了，重复计数 |
| `docs/packaging/P-13-glossary.md:67` | `走四幕` | 未列名，可保留但建议改“一条线” |
| `src/data_fate.js:5` | `四幕——相识、共难、分岔、收束` | 源码注释旧名（需 K 轨/lead） |

### 5.3 两套“幕”冲突（玩家可见）

| 系统 | 文件:行 | 文案 |
|---|---|---|
| 主线 | `src/scenes.js:4531` | `第${'一二三四'[actNow.n - 1]}幕 · ${actNow.name}` |
| 主线事件卡 | `src/scenes.js:5386` | `第${'一二三四'[card.act - 1]}幕 · ${act.name}` |
| 命里人（大限页） | `src/scenes.js:4473` | `第${fateNow.act + 1}幕 · ${fateNow.actName} · 还有 N 年` |
| 命里人（近事栏） | `src/scenes.js:7542` | `第${fi.act + 1}幕 · 还有 N 年` |
| 命里人（人物页） | `src/scenes.js:7866` | `第${fi.act + 1}幕 · ${fi.actName} · 还有 N 年` |

主线四幕定义在 `src/life.js:6165-6170`（山门之外/乙字第七/山底下有东西/台上）。玩家在同一局会看到两个“第二幕”，指的不是同一件事。`REPORT_P-14.md:62` 已报过，`P-13-glossary.md:154-158` 只解决了“章 vs 幕”，没覆盖“命里人 vs 主线”。

### 5.4 建议

**文档层（可立即做）**：

- 统一写 `命里人一条线：相识 / 共难 / 岔口 / 末了`（不写“四幕”），或写 `三段 + 末了（收束）`。
- 若必须保留“四幕”，写 `命里人四段（相识/共难/岔口/末了）`，并在 P-13 §4.5 补一句“命里人不用‘幕’，避免与主线四幕混”。

**源码层（待 lead 定，P-15 不改）**：

- 方案 A（推荐，改动小）：`scenes.js:4473/7542/7866` 去掉“第N幕”，只显示 `${actName} · 还有 N 年`；主线保留“第N幕”。
- 方案 B：命里人改“第N折”；需要同步所有 UI 与文档，改动面大。
- `data_fate.js:5` 注释改为新名；`main-quest-2.md:259` 改“3 段 + 末了”。

**能否直接替换**：文档可以；源码 UI 不能由 P-15 改，需 lead 拍板方案 A/B。

---

## 6. 替换表（按文件分组，可直接照做）

> 说明：P-15 只给表，不落盘。`级别` 按发布风险：P0 门面错误，P1 对外口径，P2 内部一致性，P3 清理。

### 6.1 `README.md`

| 行 | 现状（节选） | 建议替换 | 级别 |
|---|---|---|---|
| `8` | `当前状态：可完整玩通一世的试玩版本；Steam 版在做` | `当前版本：0.1.0（Demo/Playtest）；可完整玩通一世；Steam 版在做` | P1 |
| `21` | `你可以还、可以抵、可以赖、可以拖；每一样都有代价。` | `你可以还（了结）、以物抵、缓几年、推掉；每一样都有代价。` | P1 |
| `41` | `你可以还、抵、赖、延期` | `你可以还（了结）、以物抵、缓几年、推掉` | P1 |
| `53` | `命里人四幕（相识/共难/分岔/收束）` | `命里人一条线（相识/共难/岔口/末了）` | P1 |
| `91-98` | 入口表列 backhill/secret-realm/abyss，漏 petal2d | 用 §2.3 的“线上已部署 / 仓库保留未上线”两段替换 | P0 |
| `130-139` | 目录树无状态 | 在 `abyss.html`、`backhill.html`、`secret-realm.html`、`petal.html`、`walk/model/viewer` 行尾加 `（仓库保留，未上线）`；`petal2d.html` 行标 `（线上）` | P2 |
| `152` | `账本可操作（还/抵/赖/延期）` | `账本可操作（还/以物抵/缓几年/推掉）` | P1 |
| `157` | `现在分别是约 9 万字、282 张、12 条回响链` | 见 §8 数字表；建议 `约 15 万字、474 张、26 张开篇卡/30 条回响链` | P1 |

### 6.2 `src/main.js`

| 行 | 现状 | 建议替换 | 级别 |
|---|---|---|---|
| `431` | `网页版 v1.0` | `网页版 v0.1.0` | P1 |

### 6.3 `src/scenes.js`

| 行 | 现状 | 建议替换 | 级别 |
|---|---|---|---|
| `6921` | `网页版 v1.0。没有账号……` | `网页版 v0.1.0。没有账号……` | P1 |
| `4473` | `第${fateNow.act + 1}幕 · ${fateNow.actName} · 还有 N 年` | 待 lead 定：`${fateNow.actName} · 还有 N 年`（方案 A） | P1（待定） |
| `7542` | `第${fi.act + 1}幕 · 还有 N 年` | 待 lead 定：`${fi.actName} · 还有 N 年`（方案 A） | P1（待定） |
| `7866` | `第${fi.act + 1}幕 · ${fi.actName} · 还有 N 年` | 待 lead 定：`${fi.actName} · 还有 N 年`（方案 A） | P1（待定） |

### 6.4 `src/data_fate.js`（仅注释）

| 行 | 现状 | 建议替换 | 级别 |
|---|---|---|---|
| `5` | `先择，再走四幕——相识、共难、分岔、收束。` | `先择，再走三段——相识、共难、岔口；末了是收束。` | P2 |

### 6.5 `app-version.json`

| 行 | 现状 | 建议 | 级别 |
|---|---|---|---|
| `2` | `"version": 10` | **不改**（热更新整数）；是否加 `"semver": "0.1.0"` 由 lead 定 | 待 lead 定 |

### 6.6 `docs/packaging/P-01-product-truth.md`

| 行 | 现状 | 建议替换 | 级别 |
|---|---|---|---|
| `70` | `账本可操作：还 / 抵 / 赖 / 延期` | `账本可操作：还（了结）/ 以物抵 / 缓几年 / 推掉` | P1 |
| `78` | `FATE_ACTS = 相识/共难/分岔/收束` | `FATE_ACTS = 相识/共难/岔口/末了` | P1 |
| `32/34/37/45` | 282 / 57 / 12 / 90,540 | 见 §8；建议 474 / 135 / 30 / 150,880 | P1 |

### 6.7 `docs/packaging/P-02-steam-page.md`

| 行 | 现状 | 建议替换 | 级别 |
|---|---|---|---|
| `53` | `你可以还、可以抵、可以赖、可以拖` | `你可以还（了结）、以物抵、缓几年、推掉` | P1 |
| `65` | `可还、可抵、可赖、可拖` | `可还（了结）、以物抵、缓几年、推掉` | P1 |
| `73` | `282 张事件卡、57 条心事……8 张开篇因果卡与 12 条回响链` | 见 §8；建议 474 / 135 / 26 / 30 | P1 |
| `164` | `版本：待 lead 定 EA 或 1.0 直发` | `当前 Demo：0.1.0；商店版本：待 lead 定 EA 或 1.0 直发` | P1 |

### 6.8 `docs/packaging/P-11-store-copy.md`

| 行 | 现状 | 建议替换 | 级别 |
|---|---|---|---|
| `20` | `四幕 ｜ 山门之外 / 乙字第七 / 山底下有东西 / 台上` | `主线四幕 ｜ …`（加“主线”二字，避免与命里人混） | P2 |
| `25` | `四幕：相识、共难、分岔、收束` | `一条线：相识、共难、岔口、末了` | P1 |
| `22` | `账本链 12 条（…）` | 见 §8；当前 26 张开篇卡 / 30 条回响链 | P1 |
| `26` | `人物 28 位、心事 57 条、事件 282 张` | 见 §8；建议 28 / 135 / 474 | P1 |
| `147` | `12 条账本链，57 条心事` | `26 张开篇卡 / 30 条回响链，135 条心事` | P1 |

### 6.9 `docs/packaging/P-13-glossary.md`

| 行 | 现状 | 建议替换 | 级别 |
|---|---|---|---|
| `67` | `一世只认一个人，走四幕` | `一世只认一个人，走一条线（相识/共难/岔口/末了）` | P2 |
| `216` | `守门人 ｜ 与「守剑人」撞名（N-01） ｜ 守剑人` | 保留（禁用词规则） | — |
| `219` | `六机制……转/替还未实现` | `六机制……转/替还/以命抵未实现（Phase 2）` | P2 |
| `154-158` | 章 vs 幕，未提命里人 | 补一句“命里人不用‘幕’，用阶段名/‘折’” | P2 |

### 6.10 `docs/release-grade-deep-dive.md`

| 行 | 现状 | 建议替换 | 级别 |
|---|---|---|---|
| `228` | `可"还/抵/赖/转/替还/以物抵/以命抵"` | `可"还（了结）/以物抵/缓几年/推掉"；转/替还/以命抵为 Phase 2 规划，未实现` | P1 |

### 6.11 `docs/lore/main-quest-2.md`

| 行 | 现状 | 建议替换 | 级别 |
|---|---|---|---|
| `41` | `四幕：相识/共难/分岔/收束` | `一条线：相识/共难/岔口/末了` | P1 |
| `259` | `4 幕 + 收束` | `3 段 + 末了` | P2 |

### 6.12 `docs/lore/world-bible-2.md`

| 行 | 现状 | 建议替换 | 级别 |
|---|---|---|---|
| `288` | `账本"六机制" vs 代码"四动作"` | 保留问题记录，补“截至 acc01e5 仍为四动作；转/替还/以命抵未实现” | P2 |

### 6.13 `docs/handoff/COLLAB_BRIEF_FOR_ASSISTANT.md` / `BACKLOG.md`

| 文件:行 | 现状 | 建议替换 | 级别 |
|---|---|---|---|
| `docs/COLLAB_BRIEF_FOR_ASSISTANT.md:228` | `账本 2.0 六机制` | `账本 2.0（当前四种处置；六机制为 Phase 2 目标）` | P2 |
| `docs/handoff/BACKLOG.md:89` | `账本 2.0 六机制覆盖` | 加注“（Phase 2 目标；当前四动作）” | P3 |
| `docs/handoff/BACKLOG.md:118` | `六机制可用（还/抵/赖/转/替还/以物抵）` | 改为“当前四动作可用；六机制为 K-17 Phase 2” | P3 |

### 6.14 `scripts/audit-dungeon-value.mjs`（仅注释）

| 行 | 现状 | 建议替换 | 级别 |
|---|---|---|---|
| `1/102/170/178/185/212/217` | `守门人三卡` | `守剑人三卡` | P3 |

### 6.15 不改清单

- `src/jindeng/main.js`：冻结线构建产物；“无相尊 · 守门人”是 Boss 绰号，不是守剑人。
- `backhill.html`、`secret-realm.html`、`abyss.html`、`petal.html` 等冻结页：按红线不碰；只在 README 标“仓库保留/未上线”。
- `docs/handoff/TASKS_WAVE3.md:23/81/185`：W3 计划口径（K-17 后到六机制），不是产品宣称，保留。
- `docs/handoff/` 历史报告：保留原文，不回改历史。

---

## 7. 待 lead 定

1. **版本号单一来源**：`app-version.json` 的整数 `10` 不能直接改 `0.1.0`；是否加 `"semver": "0.1.0"`，还是只在 README/商店页写 0.1.0？
2. **README 入口表**：按 §2.3 两段式重写，还是直接删掉未上线页？
3. **命里人“幕”方案**：A 去掉“第N幕”只留阶段名；B 改“第N折”；C 只改文档不动 UI。建议 A。
4. **`src/main.js:431`、`src/scenes.js:6921` 的 `v1.0`**：随 K 轨下一张卡改，还是 lead 直接改？
5. **数字表**：README/P-01/P-02/P-11 的 282/57/12/9 万是否本轮一起更新到 474/135/30/15 万？（见 §8）
6. **`scripts/audit-dungeon-value.mjs` 注释**：是否允许改（非发布脚本）？

---

## 8. 附：五组之外的同源问题（只报，建议同批改）

### 8.1 数字口径已过期（W1/W2 合并后）

实测命令与结果（Node 22.23.4，`acc01e5`）：

```text
EVENTS                                  474
MINDS（life 聚合，含 ext/ext2）          135
PEOPLE                                  28
LEDGER_OPENERS                          26
LEDGER_RETURNS（键）                     30
STORY                                   18
CHAPTERS                                4
GALLERY                                 66
data_*.js 中文字符                       150,880（58 个文件）
```

| 文件:行 | 现状 | 建议 |
|---|---|---|
| `README.md:64` | 事件卡 282 张 | 474 张 |
| `README.md:65` | 心事 57 条 | 135 条 |
| `README.md:67` | 8 张开篇卡 + 12 条回响链 | 26 张开篇卡 + 30 条回响链 |
| `README.md:72` | 约 9 万字（90,540） | 约 15 万字（150,880，`data_*.js` 口径） |
| `README.md:157` | 约 9 万字、282 张、12 条回响链 | 约 15 万字、474 张、30 条回响链 |
| `P-01:32/34/37/45` | 282 / 57 / 12 / 90,540 | 474 / 135 / 30 / 150,880 |
| `P-02:73/186` | 282 / 57 / 12 | 474 / 135 / 30 |
| `P-11:22/26/147` | 12 条链 / 57 心事 / 282 事件 | 30 条回响链（26 张开篇卡）/ 135 / 474 |

> 这些不在五组内，但同属“数字能在仓库找到依据”。若本轮不改，README 的“以下数字都是仓库代码里数出来的”这句话不成立。建议 lead 一并处理；`P-01` 的基准表也要重跑。

### 8.2 后山/秘境命名

- `backhill.html:7`、`secret-realm.html:8`、`shijing.html` 的 `<title>` 都叫“灵墟 · 后山秘境”，三个页面同名。
- `README.md:55-56` 定义“后山秘境五景”＝后山山坳/心渊守塔/雾林听雾/烬灯长明/后山深处石阵；`src/main.js:435` 用简称“山坳·心渊·雾林·烬灯·深处石阵”，两者一致。
- `P-13-glossary.md:142-145` 已建议：后山秘境 = `shijing.html` 五景；四图秘境/剑狱/心渊/烬灯是独立支线。
- 冻结页按红线不改；若 lead 要改标题，需后山线 owner 同意。

### 8.3 README 里“线上试玩”与“入口表”的关系

`README.md:7/80` 只给根地址是对的；§五的“开发入口”是开发者入口，不应被读成线上导航。建议把标题从“开发入口”改成“线上入口（已部署）/ 本地开发入口（需素材）”，替换文本见 §2.3。

---

## 9. 自检命令与关键输出

本卡只写文档，不改源码；下列命令用于核对“报告基于的快照是可运行、可计数的当前 main”：

```bash
$ git log -1 --oneline
acc01e5 docs(W3): 团队助理派活说明（拆卡/子助手话术/首轮自检/交付回传）

$ node --version
v22.23.4

$ node --input-type=module -e "import * as life from './src/life.js'; console.log('EVENTS', life.EVENTS.length, 'MINDS', life.MINDS.length, 'PEOPLE', Object.keys(life.PEOPLE).length, 'OPENERS', life.LEDGER_OPENERS.length, 'RETURNS', Object.keys(life.LEDGER_RETURNS).length, 'STORY', life.STORY.length, 'FATE_ACTS', life.FATE_ACTS.join('/'))"
EVENTS 474 MINDS 135 PEOPLE 28 OPENERS 26 RETURNS 30 STORY 18 FATE_ACTS 相识/共难/岔口/末了

$ git grep -o "守门人" | wc -l
43
$ git grep -n "守门人" | wc -l
39
$ git grep -o "守门人" -- 'src/*' | wc -l
4

$ grep -n '"version"' package.json app-version.json
package.json:4:  "version": "0.1.0",
app-version.json:2:  "version": 10,

$ grep -n "v0.1.0\|v1.0" index.html src/main.js src/scenes.js
index.html:104: <span>v0.1.0 · 存档只留本机</span>
src/main.js:431: ...<span class="sr-note">网页版 v1.0</span>...
src/scenes.js:6921: ...网页版 v1.0。没有账号...
```

关键行核对（节选）：

```text
src/life.js:4326  export function ledgerOffers(state, e)
src/life.js:4362  if (act === 'settle')
src/life.js:4397  if (act === 'barter')
src/life.js:4408  if (act === 'roll')
src/life.js:4418  if (act === 'refuse')
src/data_fate.js:182  const ACT_NAMES = ['相识', '共难', '岔口', '末了'];
src/scenes.js:4473  第${fateNow.act + 1}幕 · ...
src/scenes.js:4531  第${'一二三四'[actNow.n - 1]}幕 · ...
scripts/publish.sh:145-154  只拷贝 index/scenes/panorama/shijing/petal2d
scripts/publish.sh:168-169  只补 dungeon.html
```

未跑：`build-*`、`vite`、`release-check`、`publish.sh`、实机。按卡要求只做静态核对。
