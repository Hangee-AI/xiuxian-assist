# REPORT_G-10 · 图鉴 / 成就 / 收集长线 2.0

> **碰热文件：`src/scenes.js`、`scenes.html`**（本卡在热文件串行 lane 中持有 `src/life.js` / `src/scenes.js` / `scenes.html`；实际未改 `src/life.js`：G-10 卡面文件清单为 `src/codex.js`、`src/achievements.js`、`src/scenes.js`、`scenes.html`，按「卡面与本条冲突以卡面为准」执行，全部新玩法解锁由 `codex.observe(state)` 只读既有账本反推，不需改主档/内容池）
>
> **基线**：`g04/deliver/G-04` = **`851e339`**（含 G-01 `92916fb` → G-02 `e419577` → G-03 `5a0cb78` → G-04 `851e339`）；`origin/main` = `4f134a1`（未合 G 轨，仅从 `origin/main` 读派单）
> **合入顺序**：G-01 `92916fb` → G-02 `e419577` → G-03 `5a0cb78` → G-04 `851e339` → **G-10**（本分支 `deliver/G-10`）
> **范围**：只改卡面 4 个文件 + 新增 `scripts/test-codex.mjs`、本报告、截图 `docs/review/G-10/*.png`；未碰 `src/data_ledger*.js`、内容池、`src/life.js`、`shijing/*`、`data_achievements.js`、`src/data_*.js`；未跑 vite/build-*/release-check/publish，未 push main。

## 0. 与派单条目的差异 / 数字口径（先说清）

| 项 | 卡面 / 派单原文 | 实际基线 + 本卡做法 | 为什么 |
|---|---|---|---|
| 图鉴总数 | 卡面写「10 类 / 188 条」 | 基线实测为 **10 类 / 244 项 / 去重后 190 项**（`people/close/sworn` 是同一批 27 人三档展示，27×2=54 为展示重复）；本卡**原样保留 244/190 不动**，新增玩法**单列 6 类 73 项**；全册 317 项、去重 263 项 | 守住派单本条「图鉴 244 去重 190、新增玩法单列、不许悄悄改总数」；卡面 188 与基线不符，不拿它去回改既有名录 |
| 新玩法口径 | G-02 16 对手 / G-03 16 方 + 16 产物 / G-04 观景·信物·宝匣要进图鉴/成就 | 单列 6 类 73 项：`duel` 16、`g3_recipe` 16、`g3_product` 16、`scenery` 20、`relics` 4、`treasure` 1 | 逐项与 data_duel / data_recipes / shijing 数据 id 对齐；不混进旧册 244，不改变「前世余泽」按旧册算的规则 |
| 命格口径 | 卡面「与结局/命格/观景/斗法/丹方统一口径」 | 基线 `851e339` **没有 G-05/I-05 命格数据**（无 `data_fates.js` / 命格模块）；本卡未编造命格分类，留好 `GAMEPLAY_CATS` 扩展位 | 等 G-05/I-05 合入后按同一机制追加即可；列入「残留待拍板」 |
| 成就定义文件 | 卡面文件清单不含 `src/data_achievements.js` | 新成就分组/17 条定义写在 `src/achievements.js`（`ALL_ACHIEVEMENTS = 原 K-26 + 新历练组`），原 K-26 43 条未动 | 严格按卡面文件清单；`docs/packaging/K-26-achievements.md` 也未在范围，需 lead 合入时同步总表 / Steam API 名 |
| `life.js` 持有 | 派单条目说本卡持有 `src/life.js`/`scenes.js`/`scenes.html`；卡面清单无 `life.js` | 按卡面优先：未改 `src/life.js`；只改 `codex.js`/`achievements.js`/`scenes.js`/`scenes.html` | 避免多动热文件；解锁全部从 `state.life` 既有字段只读反推（`duel.seen`/`alchemy.made`/`obs`/`shijing`/`chronicle`） |

## 1. 改了什么

| 文件 | 改动 |
|---|---|
| `src/codex.js` | 旧册 `CATS` 10 类 244 项原样保留，新增 `GAMEPLAY_CATS` 6 类 73 项单列（斗法对手 16 / 丹符方 16 / 丹符产物 16 / 后山观景 20 / 后山信物 4 / 后山宝匣 1），id 与 G-02/03/04 数据逐项一致。新增 `observe(state)` 从既有账本反推解锁（幂等、只写百册不改主档），`newThisLife(state)` 按 seed 记本世新收录，`detailHtml(state,cat,id)` 已解锁回看描述/出处/次数、未解锁给来源提示；`totals()` 保留 `got/all = 旧册 244` 口径，另给 `baseDedup(190)` / `play(73)` / `combined(317)` / `dedup(263)` 明细；`panelHtml` 改为旧册/新玩法双分组 + 双进度条 + 本世详情栏 + 可点击条目（分类默认折叠 `<details>`，点开看名录）。前世余泽仍只按旧册算。 |
| `src/achievements.js` | 原 K-26 成就与分组原样保留；新增「历练」分组 17 条：斗法（初试斗法 / 剑下站住 / 六种对手 / 十六对手）、丹符（新方一炉 / 落笔成符 / 八方在手 / 十六方全）、后山（入后山 / 三信物齐 / 一景看全 / 二十观景 / 四路信物 / 心魔破 / 后山宝匣）、百册（百册三十 / 新册三十）。`buildFacts` 补 G-02/03/04 与百册事实；`observe` 先 `codex.observe` 再判成就；面板末尾加「翻百册」入口，分组计数与进度条沿用 K-26。 |
| `src/scenes.js` | `syncHud()` 每次先 `codex.observe(state)` 再判成就，新收录/新成就合并 toast（停留 2.6s，不再只 1.8s）；`panelCodex` 打开前观察；`bindCodex` 绑定条目点击 -> `#cx-detail` 回看/提示，并互链 CG 图鉴；`bindAchievements` 绑「翻百册」；CG 图鉴页加「翻百册 · 跨世图鉴」直达按钮；`showDeath` / `showDeparture` 加 `codexLifeBlock()`：显示「这一世新收录 N 项」+ 去重名单 + 旧册/新玩法进度 + 翻百册按钮（按 seed 隔离）。 |
| `scenes.html` | 补百册 2.0 样式：双进度条 `.cx-prog/.cx-pbar`、分组标题 `.cx-group-title`、本世详情栏 `.cx-detail/.cx-d-*`、可点击条目按钮（`cursor:pointer`、hover/focus 可见、未解锁虚线框、已解锁实线+暗金）；390 宽媒体查询：进度条副文本换行、条目 `min-height:34px`、详情栏 `min-height:64px`、分组标题竖排，防横向溢出。 |
| 新 `scripts/test-codex.mjs` | 图鉴/成就专项 Node 验收：**80 PASS / 0 FAIL**。覆盖条目数与去重、分类、与 G-02/03/04 id 对齐、解锁条件与幂等、回看/提示、余泽只按旧册、老档/坏档迁移、本世新收集按 seed 隔离、新成就解锁/面板/K-26 不回归。 |
| 新 `docs/review/G-10/*.png` | 6 张实机截图：`01-codex-unlocked-detail-1440.png`、`02-codex-locked-hint-1440.png`、`03-codex-overview-1440.png`、`04-codex-390.png`、`05-codex-390-detail.png`、`06-death-new-collection-1440.png`。 |

## 2. 改前 → 改后指标

| 检查 | 改前（`851e339`） | 改后（`deliver/G-10`） |
|---|---|---|
| 图鉴旧册 | 10 类 / 244 项 / 去重 190 | **10 类 / 244 项 / 去重 190（未动）**；`totals().got/all` 仍是旧册口径 |
| 图鉴新玩法 | 0（G-02/03/04 数据未进图鉴） | **单列 6 类 73 项**：duel 16 / g3_recipe 16 / g3_product 16 / scenery 20 / relics 4 / treasure 1 |
| 全册合计 | — | **16 类 / 317 项 / 去重 263**（旧册 244+190 与新玩法 73 分栏展示） |
| 未解锁/已解锁提示 | 未解锁只有 `title="还没遇到过"`（移动端看不到），不可点 | 条目为按钮，点击详情栏：未解锁写「??? / 未解锁 / 怎么遇到 / 来源」；已解锁回看名字、次数、描述、出处、亲疏 |
| 入口可达 | 百册只在「更多→图鉴」；CG 图鉴在人物页；成就页无回链 | HUD 更多→图鉴/成就；CG 图鉴↔百册互链；成就页→翻百册；大限/离山页→翻百册 |
| 本世结算 | 不显示本次新收集 | 大限页 / 「出」页显示「这一世新收录 N 项」+ 去重名单 + 百册进度 |
| 成就 | K-26 43 条（6 组） | **60 条（7 组）**：原 K-26 不动 + 新「历练」17 条；解锁 toast 合并百册新录提示 |
| `test-codex`（新） | — | **80 PASS / 0 FAIL** |
| `validate-content` | ERROR 0 · WARN 2 | **ERROR 0 · WARN 2（无新增 WARN）** |
| `node --check`（life/scenes/codex/achievements/data_achievements/test-codex） | 通过 | **全部通过** |
| `test-shijing` / `test-alchemy` / `test-duel` | 125 / 125 / 115 PASS | **125 / 125 / 115 PASS / 0 FAIL** |
| `test-actions` / `test-first-hour` / `test-endings` / `test-save` | 75 / 88/0/1 / 41 / 15 | **75 / 88 PASS·0 FAIL·1 WARN(Ⅲ-7) / 41 / 15**（全同改前） |
| `test-ledger` / `check-chain` | 222 PASS / 0 FAIL | **222 PASS / 0 FAIL / exit 0** |
| `sim-events 40` | 不崩 · 0.80 次/年 · 64.0 次/世 | **不崩 · 0.80 次/年 · 64.0 次/世** |
| pass-2 实机（空档新开一世，正常玩法） | — | **点亮 34 项**（旧册 8 含 people 6 / paths 1 / adv 1；新玩法 26 含 g3_recipe 12 / g3_product 12 / duel 2）；成就 15/60；`pageerror 0` |
| 390 宽 | — | `sw=390=iw`、`panelW=374`、`panelScrollW=372=clientW=372`、进度条宽 316、条目高 34，无横向溢出、首屏可读 |

## 3. 复跑命令 + 真实输出

```bash
cd <repo>
node --check src/life.js && node --check src/scenes.js && node --check src/codex.js && node --check src/achievements.js && node --check src/data_achievements.js && node --check scripts/test-codex.mjs
node scripts/validate-content.mjs
node scripts/test-codex.mjs
node scripts/test-ledger.mjs
node scripts/check-chain.mjs
node scripts/sim-events.mjs 40
node scripts/test-actions.mjs
node scripts/test-first-hour.mjs
node scripts/test-alchemy.mjs
node scripts/test-duel.mjs
node scripts/test-shijing.mjs
node scripts/test-endings.mjs
node scripts/test-save.mjs
```

关键真实输出：

```text
$ node --check ...（6 个文件）
NODE_CHECK_OK

$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/test-codex.mjs
PASS Ⅱ-5 面板显示旧册 10 类口径
PASS Ⅱ-6 面板显示新玩法 6 类 73 项单列
PASS Ⅲ-1 斗法对手 id 与 data_duel 一致 · got=["sect_mate","sword_spirit",...,"bone_puppet"]
PASS Ⅲ-2 丹符方 id 与 data_recipes 一致 · got=["r_liaoshang",...,"r_tishen"]
PASS Ⅲ-3 丹符产物 id 与 data_recipes 输出一致 · got=["p_liaoshang",...,"t_tishen"]
PASS Ⅲ-5 后山观景 id 与 shijing/data ALL_POINTS 一致 · got=[20 ids]
PASS Ⅲ-6 后山信物 id 与 explore_data 四信物一致 · got=["t_grove","t_abyss","t_burn","t_deep"]
PASS Ⅳ-9 observe 幂等：第二次返回 0 · got=0
PASS Ⅳ-12 observe 不修改这一世主档
PASS Ⅴ-4 已解锁详情回看名字/次数/描述/出处
PASS Ⅵ-2 前世余泽只按旧册算：新玩法 12 项不可领 · got=0
PASS Ⅵ-10 新开一世新收集从 0 起 · got=0
PASS Ⅶ-4 解锁入后山 / 三信物齐 / 一景看全 / 心魔破 / 后山宝匣
PASS Ⅶ-10 K-26 既有成就未回归（root / first_year / age20）
===== 80 PASS / 0 FAIL =====

$ node scripts/test-ledger.mjs
===== 222 PASS / 0 FAIL =====

$ node scripts/check-chain.mjs
OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）   [exit 0]

$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
事件种类 108，最多：o_pick×480 goal_pick×480 ch1_coal×40 ch2_rub×40 ch3_boy×40 lg_lend_open×40

$ node scripts/test-actions.mjs
===== 75 PASS / 0 FAIL =====
年度行动验收通过。

$ node scripts/test-first-hour.mjs
PASS 88 · FAIL 0 · WARN 1
WARN 项：Ⅲ-7 陈执事记忆点在自然排期里不可靠

$ node scripts/test-alchemy.mjs
===== 125 PASS / 0 FAIL =====

$ node scripts/test-duel.mjs
===== 115 PASS / 0 FAIL =====

$ node scripts/test-shijing.mjs
===== 125 PASS / 0 FAIL =====

$ node scripts/test-endings.mjs
===== 41 PASS / 0 FAIL =====

$ node scripts/test-save.mjs
===== 15 PASS / 0 FAIL =====
```

### pass-2 浏览器实机（一次性 Python Playwright + 内存静态服务映射 root/src，未入库；clone 缺 assets 仅有 404，`pageerror 0`）

空档新开一世（`scenes.html?scene=gate&newlife=1&first=1`）：首局启航 → 测灵根 → 迷雾森林/炼丹房取材/藏经阁抄经 → 16 年游历/营生/访友/探秘境（正常点底栏行动与事件卡/斗法/年结） → 百宝阁买料 → 炼丹房 15 次开炉（文火） → 大限结算。

```text
after_start  {"year":17,"spirit":true,"codex":0,"errs":[]}
after_travel {"trades":16,"year":41,"lingshi":175,"codex":6,"people":4,
              "duel":{"runs":2,"wins":2,"seen":{"robber":1,"sect_mate":1}}}
after_shop   {"bought":{"herb":22,"blood":7,"hide":9,"bone":10,"pill":1,
              "m_yuncao":1,"m_zhusha":2,"m_tongyou":1,"m_fu_huangzhi":1,"m_fu_yinzhu":2},"year":42}
after_craft  {"ok":12,"year":69,"codex":34,
              "crafts":[["r_liaoshang","ok"],["r_huiqi","ok"],["r_juling","fail"],["r_xisui","skip"],
              ["r_ranxue","ok"],["r_jianyi_dan","fail"],["r_pozhang","ok"],["r_dujie","ok"],
              ["r_hushen","ok"],["r_quhan","ok"],["r_jianyi_fu","ok"],["r_huanshi","ok"],
              ["r_zhenhun","ok"],["r_yindun","ok"],["r_tishen","ok"]]}
codex_title  "百册 · 跨世图鉴 / 第 1 世 · 旧册 10 类 244 项（去重 190）· 新玩法 6 类 73 项单列"
codex_total  "全册合计 34 / 317 · 去重后 34 / 263（旧册 244 + 新玩法 73）"
detail_unlocked "疗伤丹 / 已录 · 见过 1 次 / 丹道 · 一阶 / 最省料的一炉… / 来源：G-03 炼丹房 · 丹道"
detail_locked   "??? / 未解锁 / 斗法对手 · 还没收录 / 在「旧阵窟 · 白骨拼的守物」遇到它并交手… / 来源：G-02 斗法 · …"
mobile_390   {"sw":390,"iw":390,"panelW":374,"panelH":641,"panelScrollW":372,"panelClientW":372,
              "detailVisible":true,"pbarW":316,"items":[{"w":58,"h":34},{"w":46,"h":34},{"w":38,"h":34},{"w":70,"h":34}]}
ach_panel    {"title":"成就 已达成 15 / 60 · 本机记录 · 换世不丢","has_play_group":true,"has_link_codex":true}
ach_to_codex True；cg_link {"cg_title_ok":true,"back_to_codex":true}
death_has_new {"has_这一世新收录":true,"has_百册":true,
              "excerpt":"这一世新收录 · 34 项\n沈三、劫修、同门试剑、陈执事、裴七、抄书人、守台老人、制符 等 34 项\n百册：旧册 8 / 244（去重 8 / 190）· 新玩法 26 / 73"}
pageerrors   []
final_unlocked_total 34 （people 6 / duel 2 / paths 1 / adv 1 / g3_recipe 12 / g3_product 12）
```

## 4. pass-2 改了什么 / 还差什么

### pass-2 改了什么

1. **未解锁不再「点了没反应」**：原百册未解锁只是 `???` + `title`（触屏看不到）；现在每个条目是可点按钮，点开顶部 `#cx-detail` 就是「未解锁 / 怎么遇到 / 来源」，移动端也能看；同一处点已解锁条目可回看描述、次数、出处与亲疏。
2. **分类看得懂、进度说清**：旧册 10 类与新玩法 6 类分两组，各自带来源说明与条目计数/进度条；顶部同时显示旧册 244/去重 190、新玩法 73、全册 317/去重 263，不让人误以为悄悄涨了总数。
3. **找不到的问题**：CG 图鉴页加「翻百册 · 跨世图鉴」直达；百册加「CG 与实机掠影」；成就页加「翻百册 · 看收集进度」，三个收集面互相可达；HUD 更多保留图鉴/成就入口。
4. **结算不再晒重复名**：大限/离山页「这一世新收录」按名字去重（方子与产物同名只显示一次）并把「等 N 项」按实际条数算；长名单最多 8 个点名，其余给总数。
5. **390 宽一屏可读**：进度条副文本自动换行，条目点击区 ≥34px，详情栏固定最小高度不跳；实测 `scrollWidth=390=innerWidth`、面板内无横向溢出、进度/详情/首个分组在首屏可见。
6. **新玩法数据真正进图鉴**：正常玩法一局点亮 34 项（旧册 8 + 新玩法 26），并触发 15 条成就（含历练组）；`observe` 幂等，不会刷次数、不改主档、不破坏前世余泽旧口径。
7. **旧档兼容**：v1 百册 / 缺字段 / 坏 JSON 均回落到空册或只补字段，不崩；本世新收集按 seed 隔离，新开一世从 0 起。

### 还差什么 / 待拍板

1. **命格未合入**：基线没有 G-05/I-05 命格数据，卡面提到的「命格统一口径」本卡无法落地；等命格模块合入后按 `GAMEPLAY_CATS` 同机制补一类即可。
2. **后山页内即时入册**：G-10 卡面不含 `shijing.js`/`shijing.html`/`life.js`，所以后山观景/信物/宝匣的百册入账发生在回到主游戏 `syncHud` / 打开百册 / 成就观察时（从 `life.obs`、`life.shijing`、日志反推）。若要求在后山页内立刻弹百册/成就 toast，需要在 `shijing.js` 或 `life.explore.settle` 加 `codex.observe` 钩子（请 lead 决定是否放行该文件）。
3. **信物身份字段**：`life.shijing` 现状只存信物总数与历史计数，不存「哪四件」；本卡从 `life.chronicle` 的结算文案反推四件信物，老档/裁掉日志时可能少记某一类。建议后续在 G-04 侧补 `shijing.seenTokens` 一类只读集合（非本卡文件）。
4. **成就总表 / Steam 映射**：新 17 条成就定义在 `achievements.js`（因卡面不含 `data_achievements.js`），`docs/packaging/K-26-achievements.md` 未同步；请 lead 合入时补总表与 Steamworks API 名（已用 `LINGXU_DUEL_FIRST`… 等唯一名）。
5. **口径拍板**：卡面「10 类/188 条」与基线 244/190 不一致；本卡保留 244/190 + 新玩法单列 73（全册 317/263）。如 lead 要改成 188/190 的另一种算法，需另行开卡统一元统计/文档。
6. **前世余泽是否纳入新玩法**：当前余泽仍只按旧册 190 计（守住旧经济）；如希望新玩法收集也换悟，需要调整 `WU_STEP`/`totals()` 口径并复核 3000 世。
7. **命名/入口收束**：主游戏「图鉴」=百册、「人物→图鉴」=CG 与实机掠影，本卡已互链但仍是两个页面；G-12/I-07 若要合并成一个图鉴页，可后续收束。
8. **后山实机截图**：clone 缺 `shijing.js` 构建产物与 assets，pass-2 浏览器只实跑了主游戏侧（G-03/斗法/旧册）；后山 20 观景 + 4 信物 + 宝匣的百册解锁由 `test-codex` Node 用例覆盖，未在 3D 后山页内实机走查。

## 5. 改动文件清单

- 改：`src/codex.js`、`src/achievements.js`、`src/scenes.js`、`scenes.html`
- 新：`scripts/test-codex.mjs`
- 报告/截图：`docs/handoff/REPORT_G-10.md`、`docs/review/G-10/`（6 张 PNG）

交付提交：`deliver/G-10`（父 `851e339`；祖先含 G-01 `92916fb`、G-02 `e419577`、G-03 `5a0cb78`、G-04 `851e339`）；bundle 引用含 `deliver/G-01`..`deliver/G-04` + `deliver/G-10`。

**交付状态**：本地 `deliver/G-10` 已提交；`git push origin deliver/G-10` 返回 **403 Permission denied to Hangee-AI**，按要求停手、未自动重试、未改 remote、未推 main、未 push -f；token 未写入仓库/报告/.git/config/日志。产物以本地分支 + 共享盘 `G-10.bundle` / `G-10.patch` / `SHA256SUMS.txt` 交付，请 lead 用有权限通道合入。
