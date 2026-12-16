# REPORT_G-12 · 师承 / 符山入口收束（G-12）

> **碰热文件：`src/life.js`、`src/scenes.js`、`scenes.html`**（本卡唯一持有这三张热文件；未改 `src/data_ledger*.js`、`src/codex.js`、`src/achievements.js`、`src/alchemy.js`、`src/craft.js`、`src/duel_cards.js`、`index.html`、`src/main.js`、`src/pano.js`、`README.md`）
>
> **基线 / 父提交**：以 G-05 交付 bundle 的 `g05/deliver/G-05` = **`9d54820`** 为父切 `deliver/G-12`（单提交）。
> **合入顺序**：**G-01 `92916fb` → G-02 `e419577` → G-03 `5a0cb78` → G-04 `851e339` → G-10 `d4deecf` → G-05 `9d54820` → G-12（本分支 `deliver/G-12`）**
> 交付：`deliver/G-12`；未推 main、未 push -f、未新增依赖、未跑 `vite` / `build-*` / `release-check` / `publish`。

## 0. 与派单面的差异 / 口径（先说清）

| 项 | 卡面（`docs/handoff/DISPATCH_W4_ROUND4_80.md` G-12） | 本条任务 / 实际做法 | 为什么 |
|---|---|---|---|
| 卡面范围 | 全量「减法：入口收束与坏味道清理」：主入口/更多只留核心、风回原/剑狱降级、删死链/重复旧页、E-09 合并（含「丹房起火」重名）、清旧产物/无用脚本、README/说明/制作名单 | 本条点名 **G-12 师承/符山入口收束**，且明确本卡唯一持有 `src/life.js` / `src/scenes.js` / `scenes.html`；本轮只完成 **新旧丹道/制符/符山/师承入口收束 + 相关文案 + 旧面板坏味道**。卡面其余项（`index.html` 主菜单/更多、风回原/剑狱降级、E-09 内容合并、旧产物/脚本清理、`README`）未在本分支动，列 §5 残留 | 卡面清单涉及 `index.html` / `src/main.js` / `src/pano.js` / `README.md` 与内容池 `data_*`，与本条「只持有三张热文件」「只做师承/符山入口收束」冲突；未越权动别人文件，差异列此请 lead 拍板 |
| 新旧系统关系 | 「旧师承/符山入口是否收束交 G-12/lead」（G-03 报告 §5） | **新法正门**：丹道/制符统一在 **炼丹房**（G-03 两页签：丹道·炼丹 / 制符·画符）；**符山石案 → 新制符台**；**旧师承/旧符山不删，明确标「旧法 · 保留」并给迁移按钮**；有旧进度才露出旧法区，新玩家不看见两套入口 | 30 元长期作品不能让玩家困惑，也不能直接删玩家已开方/已解锁项 |
| 数字口径 | 旧册 244/190、新玩法单列 317/263 不动 | **未动任何 data_* / codex / achievements**，口径原样；`test-codex` 80/0、`test-fates` 87/0 守住 | 本卡只碰入口与文案 |

## 1. 改了什么

### 1.1 入口清单（改后）

| 入口 | 落到哪 | 对玩家的说明 |
|---|---|---|
| 舆图 → 符山 · 朱砂崖 → 石案 · 铺纸画符 | **符山 · 制符台**（G-03 新制符页签） | 顶部一句「符山石案已并入炼丹房 · 制符台」；旧档下方出现「旧法 · 保留入口」 |
| 舆图 → 炼丹房 → 炉前 · 落药 | **炼丹房 · 丹道 / 制符**（G-03 两页签） | 丹道/制符都从这里进；旧档在对应页签底部见到「旧法 · 师承丹方 / 符方」 |
| 人物 / 储物袋 → 本事 | 每门标 `新法` / `师承` 标签 | 丹道/制符主按钮「去炼丹房 / 去制符台」；有旧师承再给「旧法开炉」；底部「旧法 · 保留入口」汇总已经开过的旧炉 |
| 本事 → 「旧法开炉」 / 制符台「开旧炉」 | **旧法 · 师承炉（保留）**（旧 `craft` 面板） | 顶部显眼条「旧法 · 师承炉（保留）」+ 说明「新法在炼丹房，师承仍 +4%」+ 金色「去炼丹房 / 去制符台」回新法 |
| 符山制符台 → 「旧法画符」 | **旧法 · 符山石案（扫针）** | 标题写明「旧法」；顶部条给「去新制符台」；`state.done.fu` 保留，通关过显示「这一处你已经走通过一回」，不重发功德 |
| 符山制符台 / 储物袋 | 旧「土法制符（兽血×1 + 兽皮×1 → 符×1）」收进旧法区，不再占新法 16 炉 | 只对旧档露出；新玩家看不见 |
| 藏经阁 | 旧按钮改名 **「旧法 · 看符谱（符箓阁传的）」** | 仍进旧符方面板，看得到已开旧方、能用旧料开炉 |
| 舆图 → 阵眼 / 秘境「看阵图」/ 本事 → 阵法 | 保持原阵法师承（新法暂未覆盖） | 本事标「师承」，旧法面板写明「阵法 · 师承旧法」；不误标成新法，也不假装已迁移 |
| 入门（更多 → 入门）/ 底栏下一步 | 「学一门手艺」统一指向 **炼丹房**（新法不需师承） | 入门说明写清「新法 / 旧法 / 阵法仍走师承」；旧师承机缘卡出现时卡片下方加一句「旧法师承：学会后新法成算仍 +4%，旧方保留可开，新法入口在炼丹房」 |

### 1.2 按文件

| 文件 | 改动 |
|---|---|
| `src/scenes.js` | ① 新增旧法只读判定 `legacyCraftInfo()` / `alchLegacyHtml()`（有旧师承/旧方/旧符山进度才露出旧法区）；② `panelFu` 改为 **符山 · 制符台**（渲染 G-03 制符页签 + 迁移说明），原扫针改名 `panelFuOld`（id `fu-old`，`doneKey:'fu'`、`gatherPlace:'fu'` 保持旧账/旧取材）；③ `panelAlchemy(arg)` 支持 `'fu'/'dan'` 参数，`openPanel` 进入 `fu` 重置到制符首屏；④ 丹道/制符页签底部加「旧法 · 师承丹方/符方、符山石案（扫针）、土法制符」保留入口；⑤ 本事页重建：新法/旧法标签 + 主按钮直达炼丹房/制符台 + 旧法开炉 + 旧法保留汇总；⑥ 旧师承面板顶部加「旧法 · 师承炉（保留）」迁移条与一键去新法；阵法标「师承旧法」；⑦ 储物袋「制符」→「去制符台」；⑧ 藏经阁旧符谱按钮明确标「旧法」；⑨ 旧师承机缘卡加新旧关系提示；⑩ 入门/底栏学手艺文案统一到炼丹房，删掉旧 `studyHint*`/`guideNextStep` 绕路；⑪ **修 bug：`craft.canCraft(state, r)` 传了配方对象（API 要 id）导致旧师承面板所有旧方都显示「没有这个配方」并禁用，改为 `r.id`** |
| `src/life.js` | `nextStep()` 学手艺指引：不再要求先有旧师承路径 / 不把新玩家支去藏经阁；新档无旧路径且没开过炉 → `去炼丹房学一门手艺`（`panel:'alchemy'`）。未改任何存档字段/数值/公式，旧档 `life.craft`、`life.fateBank/fateUnlocked` 原样保留 |
| `scenes.html` | G-12 样式：`.alch-migrate` 迁移说明条、`.g12-legacy-banner`（新/旧法迁移条）、`.g12-old-box`（旧法保留区）、`.g12-old-row`、`.g12-skill-btns`、`.g12-tag`（新法/师承标签）、`.ev-legacy-note`；≤560 宽按钮整行 40px、旧法行纵向排，390 无横向溢出 |
| `docs/review/G-12/*.png` | 10 张实机截图：1440（符山制符台 / 炼丹房丹道 / 旧法扫针 / 本事 / 旧法炉 / 新档符山台）+ 390（制符台首屏 / 制符台旧法区 / 本事 / 本事旧法区） |
| 仓库外走查（不入库） | Node 老档状态测试 7/0 + Playwright 老档全流程 21/0（脚本在 `/tmp`） |

### 1.3 不丢项（已实测）

- 旧师承：`life.craft.paths`（丹/符）、`known` 旧方、`mats` 旧料、`made/failed/tries`、`adv` 残页、`gift/giftMastery`、`state.done.fu` 全部原样；
- 新法衔接：旧 `dan`/`fu` 师承仍在 `alchemy.successParts` 里给 **+4%** 成算；
- G-05：`life.fateBank`、`fateSpent`、`fateBaseBank`、`fateUnlocked`、`fateSeen`、`fateCard/fateOffers` 原样；
- 物品：`bag.charm` 旧符、`items` 有名丹/符（`p_huiqi`/`t_zhenhun`/`p_liaoshang`）、`itemQ` 成色原样；
- 老档无 `life.alchemy`（G-03 之前）载入时由 `life.ensure` 补白纸，不重算旧师承、不丢字段；
- 旧符山取材 `craft.gather(state,'fu')` 仍可用（Panel id 变更不影响采料地点）。

## 2. 改前 → 改后指标

| 检查 | 改前（`9d54820` G-05 基线） | 改后（`deliver/G-12`） |
|---|---|---|
| 符山石案入口 | 直接进旧「扫针」小游戏（药材×2·两年） | **进「符山 · 制符台」**（G-03 新制符：选符方/四火候/成符）；旧档下方保旧法 |
| 本事 → 丹/符「开炉」 | 直接进旧师承面板，与炼丹房两套并存 | 主按钮「去炼丹房 / 去制符台」；旧师承标「旧法」，有旧进度才给「旧法开炉」 |
| 新玩家看到的系统 | 炼丹房新法 + 符山旧扫针 + 本事先学旧师承 三套混着 | 新玩家只看见新法（符山→制符台、本事→去炼丹房/制符台），旧法区不出现 |
| 旧档看到的旧法 | 旧扫针/旧师承无标记；旧方全显示「没有这个配方」并禁用（bug） | 明确标「旧法 · 保留入口」；旧方可正常显示成算/材料并开炉（`canCraft(state, r.id)` 修复） |
| 旧档进度 | — | 师承/已开方/残页/旧材料/旧符/旧 done/传承点/已解锁命格 **100% 保留**；旧师承新法成算仍 +4% |
| 底栏下一步（新档） | 「去藏经阁学一门手艺」 | 「去炼丹房学一门手艺 · 丹道/制符 · 新法不需师承」 |
| 数字口径 | 旧册 244 / 去重 190；新玩法 73 / 317 / 263；命格单列 331/277 | **完全未动**（未改任何数据/图鉴/成就文件） |
| 依赖/文件范围 | — | 仅改三张热文件 + 报告/截图；未新增依赖、未改 `data_*` |

## 3. 复跑命令 + 真实输出

```bash
cd <repo>
node --check src/life.js && node --check src/scenes.js
node scripts/validate-content.mjs
node scripts/test-fates.mjs
node scripts/test-codex.mjs
node scripts/test-shijing.mjs
node scripts/test-alchemy.mjs
node scripts/test-duel.mjs
node scripts/test-actions.mjs
node scripts/test-first-hour.mjs
node scripts/test-ledger.mjs
node scripts/test-endings.mjs
node scripts/test-save.mjs
node scripts/check-chain.mjs
```

关键真实输出（2026-12-16 本轮实跑）：

```text
$ node --check src/life.js && node --check src/scenes.js
（exit 0）

$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/test-fates.mjs      → 87 PASS / 0 FAIL
$ node scripts/test-codex.mjs      → 80 PASS / 0 FAIL
$ node scripts/test-shijing.mjs    → 125 PASS / 0 FAIL
$ node scripts/test-alchemy.mjs    → 125 PASS / 0 FAIL
$ node scripts/test-duel.mjs       → 115 PASS / 0 FAIL
$ node scripts/test-actions.mjs    → 75 PASS / 0 FAIL
$ node scripts/test-first-hour.mjs → PASS 88 · FAIL 0 · WARN 1（同改前 Ⅲ-7）
$ node scripts/test-ledger.mjs     → 222 PASS / 0 FAIL
$ node scripts/test-endings.mjs    → 41 PASS / 0 FAIL
$ node scripts/test-save.mjs       → 15 PASS / 0 FAIL
$ node scripts/check-chain.mjs     → exit 0（剑狱账只多一行、runs 只 +1）
```

### 3.1 仓库外 Node 老档状态测试（脚本 `/tmp/g12-legacy-test.mjs`，不入库）

老档 fixture：无 `life.alchemy`，带旧 `craft.paths{dan,fu}` / 旧方 5 张 / 旧料 / 残页 / 师承礼 / `done.fu` / `bag.charm=3` / 有名丹符 / `fateBank=2` / `fateSpent=1` / `fateUnlocked.canjuan` / `fateCard=fuyuan`。

```text
PASS Ⅰ 老档加载：旧师承/已开方/已解锁命格/传承点/物品全保留
PASS Ⅱ 旧师承进新法：制符成算仍 +4%（与无师承对照 +4 个点）
PASS Ⅲ 旧法开炉仍可用：旧方/旧材料/产出「符」/熟练度/旧 done 不丢
PASS Ⅳ 旧符山取材仍走 fu 地点（非新面板 id）
PASS Ⅴ 老档直接开新法制符：新产物入 items，旧符/旧账/传承点不动
PASS Ⅵ 下一步指引：新档指向炼丹房新法；老档不再被旧师承/藏经阁拦住
PASS Ⅶ 旧字段坏值不崩：旧路径/坏 known 仍可加载与取材
===== 7 PASS / 0 FAIL =====
```

### 3.2 浏览器 pass-2（Playwright，仓库外 `/tmp/g12_pass2.py`，用同一份老档 / 390 + 1440）

```text
PASS A1 老档载入不坏：年份/师承/已开方/传承点/符都在 {"year":42,"fateBank":2,"fateUnlocked":{"canjuan":true},"paths":["dan","fu"],"known":[...5 张...],"charm":3,"items":{"p_huiqi":2,"t_zhenhun":1,"p_liaoshang":1},"doneFu":true,"alchemy":{...0...}}
PASS A2 老档无 alchemy 时补白纸
PASS B1 舆图找得到「符山」入口 · count=1
PASS B2 进入符山场景 · 石案 · 铺纸画符
PASS B3 符山石案打开新「符山 · 制符台」（不再直接旧扫针）
PASS B4 制符台讲清新旧关系并保留旧法入口
PASS C1 炼丹房丹道页也有旧法保留入口
PASS D1 旧档在制符台看得到「旧法画符」按钮
PASS D2 旧法符山扫针仍可进、旧进度/功德不重发（「这一处你已经走通过一回」）
PASS E1 本事页标出新法/旧法且有去制符台/旧法开炉
PASS E2 本事 → 去制符台 直达新制符台
PASS E3 旧师承面板明确标「旧法 · 师承炉（保留）」并给新入口
PASS E4 旧师承面板 → 去制符台 一键回新法
PASS E5 本事 → 旧法开炉 仍能进旧面板
PASS E6 藏经阁旧符谱明确标「旧法」
PASS E7 藏经阁旧符谱仍进旧面板（已开方可查、可炼，无「没有这个配方」）
PASS F1 走完入口后旧档字段全保留（未清档/未重发功德/传承点未动）
PASS G1 390 制符台无横向溢出 {"sw":390,"iw":390,"psw":372,"pcw":372}
PASS G2 390 本事页无横向溢出、按钮可点高度≥34（按钮 40px）
PASS H1 新档制符台只看见新法，不出现旧法两套入口
PASS Z 全流程 pageerror 0
===== 21 PASS / 0 FAIL =====
```

截图（`docs/review/G-12/`）：

- `01-fushan-fu-1440.png` 符山 → 制符台（迁移说明 + 旧法保留）
- `02-alchemy-dan-1440.png` 炼丹房 · 丹道（新法页签）
- `03-fu-old-1440.png` 旧法 · 符山石案（扫针保留）
- `04-skill-1440.png` 本事（新法/旧法标签 + 旧法保留区）
- `05-legacy-craft-1440.png` 旧法 · 师承炉（保留，带一键回新法）
- `06-fushan-fu-390.png` 390 制符台首屏
- `07-fushan-oldbox-390.png` 390 旧法保留区
- `08-skill-390.png` 390 本事页
- `09-skill-oldbox-390.png` 390 本事旧法区
- `10-fresh-fu-1440.png` 新档符山制符台（无旧法两套入口）

## 4. pass-2 改了什么 / 还差什么

### pass-2 改了什么

1. **修了一个真会让老玩家「已开方变不能用」的 bug**：旧师承面板调 `craft.canCraft(state, r)` 传了配方对象，而 `craft.js` 的 `canCraft(state, rid)` 要字符串 id，于是所有旧方都返回「没有这个配方」并显示禁用。pass-2 走藏经阁旧符谱时发现，改成 `craft.canCraft(state, r.id)` 后旧方正常显示成算/材料并出现「炼」。
2. **修了旧符山改 panel id 会丢取材地点的问题**：旧符山保留页从 `fu` 改到 `fu-old` 后，`bindTiming` 里 `craft.gather(state, cfg.panelId)` 会拿 `fu-old` 去查采料表而空手；加 `gatherPlace:'fu'`，Node Ⅳ 与浏览器旧符山都验证仍能取符料，同时 `doneKey:'fu'` 保住旧进度与功德不重发。
3. **390 复验**：制符台/本事页内容宽 372、页面 scrollWidth=390、面板 `scrollWidth-clientWidth=0`；旧法区按钮整行 40px。首轮 CSS 已按 390 单列设计，pass-2 未再发现溢出，只清掉提示条遮挡重截了干净截图。
4. **文案再统一**：舆图「炼丹房」场景副标题改为「炼丹 · 制符」、符山石案点位改为「石案 · 铺纸画符」，新玩家不再看到「收笔」/「炼一炉丹」与两页签不一致的旧词。

### 还差什么

1. **卡面其余全量 G-12 项未做**（见 §0 / §5）：主入口与「更多」收束（`index.html` / `scenes.html` HUD）、风回原/剑狱降级到附录、死链清单、E-09 重复/低质卡合并、旧产物/无用脚本清理、README/说明/制作名单；这些跨 `index.html`/`src/main.js`/`src/pano.js`/`README.md`/`data_*`，本轮按本条范围没动，需 lead 重新派持有文件或确认下一轮补。
2. **3D 全景 `panorama.html` 的符山石案**没在 clone 里实测（无 `assets/pano/*`，`probeImage` 走 2D 兜底）；pano 热点仍是 `act:'panel', to:'fu'` → `scenes.html?panel=fu&embed=1`，代码路径进同一张新制符台，需有素材环境/线上复跑确认。
3. **旧师承机缘卡仍在 20 岁后照旧弹**（卡面加「旧法」提示，+4% 与旧方保留）。若 lead 希望新玩家完全不遇旧师承叙事，要另定「旧师承卡是否只对老档/多周目开」，会动 `data_paths` / 抽卡逻辑，本轮未擅动。
4. **旧师承熟练度未折算进新法手熟**：旧 `craft.made/tries` 只保留在旧法面板，新法只吃 `paths` 的 +4%，不把旧「熟手」折成新 `alchemy.made`（避免老档凭空跳品质、也避免影响 `test-alchemy` 口径）；若产品上想「旧熟练也带进新法」，需定折算公式与上限。
5. **旧方与新方的同名不同料**（如旧「回气丹」要云雾草、新「回气丹」要药×2）目前以「旧法 / 新法」明确分区 + 旧法保留，不做数据合并；若未来彻底只留一套，需要内容侧迁移清单与旧档换算表。
6. **`craft` 面板仍保留全部旧方（含未学）**给老档查/开；新玩家没有入口进旧法区（除非以后学旧师承卡）。若 lead 要「旧法区连接口都不给新玩家看」，现状已满足（仅旧进度可见）；若要连旧师承卡都不再给新档，见第 3 条。

## 5. 残留待拍板

1. 是否另派/补做卡面其余 G-12 全量项（主入口/更多、风回原/剑狱降级、E-09 合并、清旧产物、README），以及由谁持有 `index.html` / `src/main.js` / `src/pano.js` / `README.md`。
2. 新档是否彻底关闭旧师承机缘卡（当前保留 + 标「旧法」+ 给新法入口）。
3. 是否把旧师承 `made/tries` 折算代入新法手熟（当前只保留 +4% 师承）。
4. 线上/有素材环境的 `panorama.html` 符山石案 embed 路径需 A-27 或 lead 复验一次。
5. 新玩法数据口径（G-03/G-02 的玩法数据单列）与 G-05/G-10 图鉴篇数仍按前卡口径，本轮未改；由 lead 统一对外数字。

## 6. 改动文件清单

- 改：`src/life.js`、`src/scenes.js`、`scenes.html`
- 新增：`docs/handoff/REPORT_G-12.md`、`docs/review/G-12/*.png`（10 张）
- 未改：`src/data_ledger*.js`、`src/data_*`、`src/alchemy.js`、`src/craft.js`、`src/codex.js`、`src/achievements.js`、`index.html`、`src/main.js`、`src/pano.js`、`README.md`
