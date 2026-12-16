# REPORT_A-22 · 存档兼容矩阵（6 个年代老档 × 3 动作）

> 基线：`deliver/K-19V` @ `8923f25`（由 `K-19V.bundle` 取得）
> 分支：`deliver/A-22`（父提交 `8923f25`）
> 原则：**只报不改**；本卡未修改任何 `src/` / `scripts/` / 内容数据。无 P0 白屏，未顺手改代码。
> 日期：2026-12-17

## 0. 结论

**18 / 18 格 PASS**（6 个年代夹具 × 加载 / 走一世到结算 / 再加载），**0 异常、0 console.error、0 console.warn**；6 份老档在加载后原字段**丢失 0 条**（`lost=0`），结算并再次加载后状态/侧键 diff **0 丢失、0 改写**。

重点字段全部实测保留：

- 旧师承/命格传承：`life.fateBank`、`fateBaseBank`、`fateSpent`、`fateUnlocked`、`fateCard/fateSeen` 在夹具 ③⑥ 的加载、结算、再加载均原值保留；`life.craft.paths{ dan,fu } / known / mats / made / failed / tries / adv / gift` 在夹具 ③④⑥ 原值保留。
- 旧符山进度：`state.done.fu=true` 在夹具 ④ 全阶段保持；`bag.charm=3`、`items{p_huiqi,t_zhenhun,p_liaoshang}`、`itemQ` 加载后原值在；熟练度在结算中被正常消耗的不算丢失（见 §4）。
- 账本债：夹具 ② 的两笔旧账（缺 `chain/stage/shown`）加载后仍在 `life.ledger`，`chain=id、stage=0、shown=-99` 被补齐，`due/amount` 原值不动；结算与再加载后旧 id 仍在；旧数值型 `ledgerLost` 也保留。
- 百册/图鉴：夹具 ⑥ 旧册 10 类 `got 14/244 / 去重 13/190` 加载前后不变；G-10 新玩法 6 类只**新增** 13 项（`playGot 13/73`），未改旧册；结算只因真实结局 `bound` 让旧册 `endings` +1，再加载与结算页完全一致。
- 成就：夹具 ②-⑥ 旧 `lingxu.ach.v1` 的 `unlocked` 逐项保留；夹具 ⑥ 旧档加载后按既有账本新解锁 17 条（含 `duel_* / alch_* / sj_*` 历练条目），再加载不回退。
- CG 图鉴：夹具 ④`{"death":1,"gate":1,"sword":1}`、⑤`{"death":1,"ch1":1}`、⑥`{"death":1,"ch1":1,"ch2":1}` 全阶段保持。
- 熟练度/契约：夹具 ④ 旧 `craft.made.fu=3` 无 `tries`，加载后由 `craft.ensureCraft` 派生出 `tries.fu=3`（`src/craft.js:60-62`）；夹具 ⑥ `alchemy.made.r_liaoshang=2` 加载后算出熟手加成 `0.04`（`src/alchemy.js:125`）；夹具 ③ 道侣契约 `daoLv=f0` 与 `keepsakes.dao_rope` 全阶段保留。

发现并记录 **1 条行为级兼容问题 + 1 条既有导出设计风险 + 3 条待确认/维护项**（均非白屏，只报不改，见 §5）。

## 1. 基线、脚本与复跑

- 仓库：`https://github.com/Hangee-AI/xiuxian-assist.git`；基线提交 `8923f25`（`deliver/K-19V`）。
- 脚本：`deliver/A-22/audit-save-matrix.mjs`（本目录，直接 `import` 真实 `src` 模块，不在仓库外放脚本）。
- 夹具：`deliver/A-22/fixture-01-earliest.json` … `fixture-06-pre-g10.json`（同目录）。
- 结果：`deliver/A-22/matrix-6x3.json`（逐格明细）、`deliver/A-22/matrix-6x3.tsv`（18 行长表）、`deliver/A-22/audit-run.out`（stdout）。
- 复跑：

```bash
cd <repo>
node deliver/A-22/audit-save-matrix.mjs
# 退出码 0；末尾输出：合计：18 PASS / 0 FAIL（18 格）
```

口径（与 `src/scenes.js` 实际启动路径对齐，不碰 DOM）：

1. **加载**：`recoverSaveIfNeeded()` → `migrateSave(JSON.parse(lingxu.save.v1))` → `Object.assign({ merit, done, spirit, sword, tribulation, life:newLife() }, raw)` → `life.ensure(state)` → `life.fates.sync(state)` → `syncLifeTrial(state)`（`src/scenes.js:619`）并写盘 → `life.initWorld(state)`（HUD 人物栏）→ `codex.observe(state)` + `achievements.observe(state)`（`src/scenes.js:1049-1050`）→ `craft.ensureCraft / alchemy.ensureAlchemy / items.ensureItems / arts.ensureArts`。
2. **走一世到结算**：用真实 `life.actionList / actionOptions / resolveAction` 六种年度行动循环推进到寿尽（含 `life.drawEvent/applyOption`）；结算按 `showDeath` 顺序：`codex.finishLife` → `life.settleDeath`（或 departed 时 `recordEnding('out')`）→ `codex.observe` → `achievements.observe` → `life.relicOf` → `tryWriteSave`。
3. **再加载**：从同一份内存 `localStorage` 重新走第 1 步完整加载，比较结算后快照与再加载快照。
4. 随机数用 LCG 按夹具/阶段固定种子；`Date.now` 固定为 `1790000000000`，复跑字节级一致（已连续跑两次 diff 为空）。
5. 字段命名口径：任务书写「无 `save.version`」；当前源码实际字段是 **`saveVersion`**（`src/save-keys.js:63-65`，无 `save.version` 字段）。夹具 ① 按真实历史口径省略 `saveVersion`，其余夹具为 `saveVersion:1` 或 `2`。

## 2. 六个年代夹具

| 夹具 | 年代 | 主档特征 | 侧键 | 保护点（脚本 checks） |
|---|---|---|---|---|
| `01-earliest` | ① 最早期，无 `saveVersion` | 无 `saveVersion`；无 `duel/alchemy/shijing/fate*/side*`；无 `people/ledger`；旧 `npc{shen,chen,nvzi}`、旧 `dsl`、旧 `spirit`；含顶层与 `life` 未知字段探针 | 无 | 35 项旧值与未知字段；`npc→people` 映射；默认补齐 |
| `02-ledger-no-codex` | ② 有账本无图鉴 | `saveVersion:1`；`ledger` 2 笔缺 `chain/stage/shown`；`ledgerDone` 1 笔；`ledgerLost` 旧数值型 `{lg_old_lost:1}`；无 `codex/ach` 键；无 `worldReady/folk` | 无 | 旧账 `due/amount`、补齐字段、`ledgerLost/Done`、版本 1→2 |
| `03-old-craft-fate` | ③ 有旧师承（含命格传承/契约） | 旧 `craft.paths{dan,fu}`、`known`5 张、`mats`、`made/failed/tries`、`adv`、`gift`；`fateBank=2,fateBaseBank=3,fateSpent=1,fateUnlocked.canjuan=1,fateCard=fuyuan`；`daoLv=f0`；`itemQ`；`bag.charm=3` | `codex`(旧 10 类 v2)、`ach`(旧 v1)、匹配 `bornAt` 的 `trial.marks` | 旧师承/已开旧方/传承点/解锁命格/道侣契约/物品成色/编辑册计数 |
| `04-old-fu-progress` | ④ 有旧符山进度 | `state.done.fu=true`；旧 `craft` 制符进度（`made.fu=3`，**无 `tries`**）；`bag.charm=3`；`items`有名丹符 + `itemQ`；`cgSeen{death,gate,sword}`；无 G-02..G-05 字段 | `codex`(旧 **v1**)、`ach`(旧 v1) | `done.fu`、旧符/旧方/熟练度派生、`cgSeen`、codex v1→2 |
| `05-pre-g01` | ⑤ G-01 之前 | 无 `duel/alchemy/shijing/fate*/side*`；旧 `trial=6, grants{sword:2,abyss:1}`；**无 `trial.marks` 键**；旧 `obs` 3 点、`cgSeen{death,ch1}`；旧 `craft.paths.dan`；旧 `ledger` 1 笔 pact | `codex`(旧 10 类)、`ach`(旧 v1) | 旧 obs/cgSeen/账本/codex/成就；观察 `syncLifeTrial` 行为 |
| `06-pre-g10` | ⑥ G-10 之前 | 已有 `duel/alchemy/shijing/fate*/side*`；`done.fu`、旧 `craft`、`obs` 4 点、`cgSeen{death,ch1,ch2}`、`itemQ`、`codexWu=1`、旧 `ledger` + 旧数值型 `ledgerLost`；已过劫 `tribulation.ok=true` | `codex`(G-10 前旧 10 类 v2，无 GAMEPLAY_CATS)、`ach`(G-10 前旧档)、匹配 `trial.marks` | G-02/03/04/05/06 字段原值、旧册计数、旧成就、旧结局结算 |

## 3. 6×3 矩阵结果

| 夹具 | ① 加载（checks / 原字段丢失 / 异常） | ② 走一世到结算（checks / 结局 / 异常） | ③ 再加载（checks / state 丢失·改写 / 异常） |
|---|---|---|---|
| `01-earliest` | **PASS** 18/18 · lost 0 · err 0 | **PASS** 12/12 · death `none`（未登台大限）· err 0 | **PASS** 12/12 · lost 0/改写 0 · err 0 |
| `02-ledger-no-codex` | **PASS** 15/15 · lost 0 · err 0 | **PASS** 8/8 · death `none` · err 0 | **PASS** 8/8 · lost 0/改写 0 · err 0 |
| `03-old-craft-fate` | **PASS** 27/27 · lost 0 · err 0 | **PASS** 27/27 · death `none` · err 0 | **PASS** 27/27 · lost 0/改写 0 · err 0 |
| `04-old-fu-progress` | **PASS** 16/16 · lost 0 · err 0 | **PASS** 15/15 · death `none` · err 0 | **PASS** 15/15 · lost 0/改写 0 · err 0 |
| `05-pre-g01` | **PASS** 11/11 · lost 0 · err 0 | **PASS** 10/10 · death `none` · err 0 | **PASS** 10/10 · lost 0/改写 0 · err 0 |
| `06-pre-g10` | **PASS** 25/25 · lost 0 · err 0 | **PASS** 24/24 · death `bound`（账）· err 0 | **PASS** 24/24 · lost 0/改写 0 · err 0 |

真实 stdout（`deliver/A-22/audit-run.out`）：

```text
===== A-22 存档兼容矩阵 · 6 夹具 × 3 动作 =====
PASS 01-earliest [load] · checks=18/18 changed=0 lost=0 filled=240 errors=0
PASS 01-earliest [settle] · checks=12/12 death=none errors=0
PASS 01-earliest [reload] · checks=12/12 stateLost=0 stateChanged=0 errors=0
PASS 02-ledger-no-codex [load] · checks=15/15 changed=1 lost=0 filled=238 errors=0
PASS 02-ledger-no-codex [settle] · checks=8/8 death=none errors=0
PASS 02-ledger-no-codex [reload] · checks=8/8 stateLost=0 stateChanged=0 errors=0
PASS 03-old-craft-fate [load] · checks=27/27 changed=1 lost=0 filled=72 errors=0
PASS 03-old-craft-fate [settle] · checks=27/27 death=none errors=0
PASS 03-old-craft-fate [reload] · checks=27/27 stateLost=0 stateChanged=0 errors=0
PASS 04-old-fu-progress [load] · checks=16/16 changed=3 lost=0 filled=92 errors=0
PASS 04-old-fu-progress [settle] · checks=15/15 death=none errors=0
PASS 04-old-fu-progress [reload] · checks=15/15 stateLost=0 stateChanged=0 errors=0
PASS 05-pre-g01 [load] · checks=11/11 changed=6 lost=0 filled=90 errors=0
PASS 05-pre-g01 [settle] · checks=10/10 death=none errors=0
PASS 05-pre-g01 [reload] · checks=10/10 stateLost=0 stateChanged=0 errors=0
PASS 06-pre-g10 [load] · checks=25/25 changed=3 lost=0 filled=44 errors=0
PASS 06-pre-g10 [settle] · checks=24/24 death=bound errors=0
PASS 06-pre-g10 [reload] · checks=24/24 stateLost=0 stateChanged=0 errors=0

合计：18 PASS / 0 FAIL（18 格）
```

## 4. 字段级证据

### 4.1 加载期：保留 / 改写 / 补默认 / 报错

| 夹具 | 原始叶子字段 | 保留 | 改写（均已在夹具 `allowedLoadChanges` 说明） | 丢失 | 展开（null/`{}`→对象） | 新补默认叶子 | 侧键改写 | 报错/警告 |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| `01-earliest` | 154 | 153 | 0 | **0** | 1（`life.rival:null→{…}`） | 240 | 0 | 0/0 |
| `02-ledger-no-codex` | 178 | 175 | 1（`saveVersion 1→2`） | **0** | 2（`rival`、`people {}`） | 238 | 0 | 0/0 |
| `03-old-craft-fate` | 246 | 244 | 1（`folk[0].file ''→n53.webp`） | **0** | 1（`rival`） | 72 | 1（`ach.stats.lives 1→2`，补当前 seed） | 0/0 |
| `04-old-fu-progress` | 250 | 245 | 3（folk `file` 补立绘） | **0** | 2（`rival`、`people {}`） | 92 | 2（`codex.v 1→2`、`ach.stats.lives 1→2`） | 0/0 |
| `05-pre-g01` | 249 | 241 | 6（`trial 6→0`、`grants.sword 2→0`、`grants.abyss 1→0`、3 个 folk `file`） | **0** | 2（`rival`、`people {}`） | 90 | 1（`ach.stats.lives 1→2`，补当前 seed） | 0/0 |
| `06-pre-g10` | 338 | 334 | 3（folk `file` 补立绘） | **0** | 1（`rival`） | 44 | 4（`ach.stats` 首次观察：lives 1→2、finished 1→2、totalYears 44→102、bestYear 44→58） | 0/0 |

说明：

- 夹具 ① 补默认 240 个叶子，主要是 `life.duel`(7)、`life.alchemy`(6)、`life.shijing`(12)、`life.fate*`(11)、`life.side*`(3)、`life.folk`/`debts`/`rumors`/`people`/`ledger` 与 `life.craft`(8)、`life.arts` 等；均由 `src/life.js:329-625` 的 `ensure` 与模块 `ensure*` 补齐，没有异常。
- 夹具 ⑤ 的 `trial/grants` 清零是实测行为问题，单列 §5-1。
- 夹具 ③④⑤ 的 `ach.stats.lives 1→2`、⑥ 的 `ach.stats.*` 增加：旧 ach 档案里没有当前这一世 `life.seed`，`achievements.observe` 首次观察时把当前 seed 计入 `seeds/ended` 并累计跨世统计；旧 `unlocked` 全部保留，不是旧数据丢失（`src/achievements.js:407-433`）。
- 所有夹具 side 键（`lingxu.codex.v1` / `lingxu.ach.v1` / `lingxu.trial.marks.v1`）加载后 `lost=0`；旧 codex `cats` 各计数、旧 ach `unlocked` 逐项一致。

### 4.2 旧师承 / 命格传承 / 契约（夹具 ③⑥）

| 字段 | 夹具 ③ 加载→结算→再加载 | 夹具 ⑥ 加载→结算→再加载 |
|---|---|---|
| `life.fateCard` | `fuyuan` → `fuyuan` → `fuyuan` | `fuyuan` → `fuyuan` → `fuyuan` |
| `life.fateBank` | `2` → `2` → `2` | `3` → `3` → `3` |
| `life.fateBaseBank` | `3` → `3` → `3` | `4` → `4` → `4` |
| `life.fateSpent` | `1` → `1` → `1` | `1` → `1` → `1` |
| `life.fateUnlocked` | `['canjuan']` 全阶段 | `['canjuan','wuzi']` 全阶段 |
| `life.fateSeen` | `fuyuan=2, canjuan=1, jiangu=1` 全阶段 | `fuyuan=2, canjuan=1, jiangu=1` 全阶段 |
| `life.craft.paths` | `['dan','fu']` 全阶段 | `['dan','fu','zhen']` 全阶段 |
| `life.craft.known / made / failed / tries` | `known` 5 张、`made{dan:3,fu:2}`、`failed{dan:1,fu:1}`、`tries{dan:4,fu:3}` 全阶段 | `known` 3 张、`made{dan:3,fu:2,zhen:1}`、`failed{dan:1}`、`tries{dan:4,fu:2,zhen:1}` 全阶段 |
| `life.daoLv` + `keepsakes.dao_rope` | `f0` + `year:58` 全阶段 | 夹具无契约（未改） |
| `relicOf(state).fates` | `{key:'fuyuan', unlocked:{canjuan:1}, bank:3, earned:1}` | `{key:'fuyuan', unlocked:{canjuan:1,wuzi:1}, bank:5, earned:2}` |

- 依据：`newLife/ensure` 在 `src/life.js:249-261,421-441`；`craft.ensureCraft` 在 `src/craft.js:47-64`；遗泽 `lineageRecord` 在 `src/fates.js:239-253`、`src/life.js:6869-6905`。
- 旧 `life.craft` 属性不是 `newLife` 字段，`ensure` 不删未知字段；`ensureCraft` 只在缺失时补子表（`src/craft.js:47-64`）。

### 4.3 旧符山进度 / 熟练度（夹具 ④⑥）

- 夹具 ④：`state.done.fu=true` 加载、结算、再加载均为 `true`；`life.craft.made.fu=3` 且夹具故意不含 `tries`，加载后 `life.craft.tries.fu=3`（`src/craft.js:60-62` 的 `made→tries` 旧档迁移命中）；`bag.charm=3`、`items{p_huiqi:2,t_zhenhun:1,p_liaoshang:1}`、`itemQ{p_huiqi:'上品',t_zhenhun:'中品',p_liaoshang:'下品'}` 加载后原值在；`cgSeen{death,gate,sword}` 全阶段保留。
- 夹具 ⑥：`life.alchemy.made.r_liaoshang=2` 加载后 `alchemy.successParts(state, r_liaoshang).mastery = 0.04`（`min(0.08, 2×0.02)`，`src/alchemy.js:125`）；`life.alchemy` 的 `crafts=4`、`made/failed/tries`、`byLine{dan:3,fu:1}` 全阶段保留；`bag.charm=2`、`itemQ` 与 3 件有名丹符全阶段保留。
- 说明：夹具 ④ 走一世过程中 `p_huiqi`、`p_liaoshang` 被真实事件/行动消耗（结算后仅剩 `t_zhenhun`），属于玩法消耗，不是兼容丢失；因此 `items.p_huiqi` 的严格断言只在「加载」阶段，结算/再加载改由 `bag.charm`、`items.t_zhenhun`、`itemQ` 保护。
- `done.fu` 写入/保留口径见 `src/scenes.js:3181-3203`（旧法保留 `doneKey:'fu'`）与 `src/scenes.js:3530`（`legacyCraftInfo` 只读判定）。

### 4.4 账本债（夹具 ②）

- 加载前：`ledger` 2 笔旧行（`lg_old_chen`、`lg_old_call`），缺 `chain/stage/shown`；`ledgerDone={lg_old_done:30}`；`ledgerLost={lg_old_lost:1}`（旧数值型）。
- 加载后：2 笔仍在 `life.ledger`；`lg_old_chen.chain='lg_old_chen'`、`stage=0`、`due=95`、`amount=1`；`lg_old_call.due=96`、`amount=2`；`ledgerDone`/`ledgerLost` 键仍在（`src/life.js:498-519` 的账本行字段补齐 + `ledgerMood` 数值兼容 `src/life.js:5018`）。
- 结算后与再加载：`lg_old_chen`、`lg_old_call` 仍在 `life.ledger`（另外事件/行动新开的 `lg_rub_old_rub`、`lg_boy_step_carry` 也随玩法正常落账），旧 id 未丢；`lg_old_lost` 仍在 `life.ledgerLost`。
- 相关代码：`src/life.js:498-519`（旧账行补齐）、`src/life.js:5496-5542`（ledgerTick 到期/散账）、`src/life.js:6930-6960`（relicOf 账本摘要）。

### 4.5 百册 / 图鉴计数（夹具 ⑥，G-10 前 → 当前）

- 加载前旧 `lingxu.codex.v1`：`v:2`，仅旧册 10 类；`people.shen=2`、`recipes.r_huiqi=2`、`endings={stele,back}`、`seeds` 2 个、`finished` 1 个、`totalYears=120`；`codex.totals()` → `got 14 / all 244`、`baseDedup 13 / 190`、`playGot 0 / 73`。
- 加载后：`v=2`；旧册 `got 14/244`、去重 `13/190` **不变**；旧 `cats` 计数、`seeds/finished/totalYears` 旧键保留；G-10 从既有账本反推新增 **13 项**：`duel:sect_mate/sword_spirit/robber` 3、`g3_recipe:r_liaoshang/r_huiqi` 2、`g3_product:p_liaoshang/p_huiqi/t_zhenhun` 3、`scenery:sj_back_1/sj_abyss_1/sj_grove_1/sj_burn_1` 4、`treasure:shijing_box` 1（`playGot 13/73`；`src/codex.js:362-434`）。
- 结算后：因真实结局 `bound`，旧册 `endings` 记一笔，`got 15/244`、去重 `14/190`；`playGot 13/73` 不变；`finished` +1（`codex.finishLife`，`src/codex.js:284-293`）；再加载与结算页完全一致。
- 夹具 ③④⑤ 旧册旧计数同样 `lost=0`；夹具 ④ 旧 `codex.v=1` 加载后升为 `v=2`（`src/save-keys.js:70-76`），旧 cats 原样；夹具 ①/② 原无图鉴，加载后新建空册并只从既有物品补 `g3_product:p_huiqi` 1 项（`codex.observe` 幂等）。

### 4.6 成就 / CG 图鉴 / 观景

- 成就（夹具 ②-⑥ 旧 `lingxu.ach.v1`）：旧 `unlocked` 键 `root / first_event / ledger / sword` 全部保留；夹具 ⑥ 加载后按既有账本新增 17 条：`first_year,pill,way,zhuji,age20..age50,end_stele,end_bound,duel_first,duel_win,alch_first,sj_enter,sj_clear,sj_demon,sj_box`；结算/再加载不回退。旧档缺 ach 键（夹具 ①）时正常建新档（8 条）。依据：`src/achievements.js:24-25,212-238,395-458`。
- CG 图鉴：`life.cgSeen` 不是 `newLife` 字段，但 `ensure` 不删未知键；夹具 ④⑤⑥ 的 `cgSeen` 全阶段原值保留；读写入口 `src/scenes.js:1818`、`src/scenes.js:6621`。
- 观景点 `life.obs`：夹具 ⑤ 3 点、夹具 ⑥ 4 点全阶段保留；夹具 ⑥ 的 4 个旧点被 G-10 反推为 `scenery` 新玩法 4 条（`src/codex.js:395-397`）。

## 5. 兼容问题与待定项（只报不改）

| 级别 | 问题 | 实测证据 | 代码位置 | 处理建议 / 状态 |
|---|---|---|---|---|
| **P1（行为）** | 老档缺 `lingxu.trial.marks.v1` 时，`syncLifeTrial` 会把主档里的旧 `life.trial` / `life.grants` 清零并写回 | 夹具 ⑤：`life.trial 6→0`、`grants.sword 2→0`、`grants.abyss 1→0`（load 格 `changed=6` 中前 3 条；随后写盘，结算/再加载保持 0）；同时新建 `trial.marks.at=bornAt` 的零印记 | `src/scenes.js:619-620`（boot 先 `syncLifeTrial` 再 `save()`）；`src/trial_marks.js:140-167`（`store.at===0` 时 `marks=store.marks` 全 0，写 `l.grants={0,0,0}`、`l.trial=0`） | 非白屏，只报不改。旧档导出/导入、清侧键、或只有主档时必现；会丢旧试炼战力折算与见闻开门。是否在无 marks 键时保留旧 `life.trial/grants` 或从旧档反推，**待 lead 定** |
| **P2（既有设计风险）** | 导出/导入、槽位、自动备份只带 `lingxu.save.v1` 主档，不带 `lingxu.codex.v1` / `lingxu.ach.v1` / `lingxu.relic.v1` / `lingxu.trial.marks.v1` | 夹具 ⑤ 的主档只有旧 `trial/grants`、无 marks 键，加载即命中上表；同理旧玩家换设备只导入主档会丢百册/成就/遗泽/印记（本卡未改 ver 导出逻辑） | `src/scenes.js:8207`（`saveText()` 只导出 `state`）、`src/scenes.js:9295-9299`（`getData`）；`src/main.js:343-347`；`src/saves.js:98-111,131-142,144-155` | 既有设计，非本卡回归；抽卡/收集是长线留存，建议 lead 评估是否在导出 JSON 增加 sidecar 或在界面提示「百册/成就/印记不在命簿 JSON 内」。**待 lead 定** |
| **P2（健壮性走读，未纳入 6×3）** | 旧/坏档若 `life.worldReady=1` 但 `life.folk=[]`，`initWorld` 不补 folk，`folkTick` 在甲子结算读 `thief.name` 抛 `TypeError`（被 `worldTick` 的 try/catch 吞成 `console.warn`，只停掉当年 folkTick，不白屏） | 夹具草稿阶段命中过：`folkTick failed TypeError: Cannot read properties of undefined (reading 'name') at folkTick (src/life.js:9131:41)`；正常老档 `worldReady=1` 时 folk 非空，未计入最终 6×3 | `src/life.js:8611-8618`（`if (l.worldReady)` 只判断 `!Array.isArray(l.folk)`，空数组不重建）；`src/life.js:9130-9131`（`l.folk[idx].name`）；`src/life.js:750-754`（吞异常） | 建议顺手把 `!l.folk.length` 也纳入补全条件；**未改代码，待 lead 定** |
| P3（口径） | 任务书写「无 `save.version`」，代码实际字段是 `saveVersion`（camelCase） | `src/save-keys.js:63-65` 读 `raw.saveVersion`；全库无 `save.version` 字段；夹具 ① 省略 `saveVersion` 复现最早期 | `src/save-keys.js:39,61-67` | 若 lead 指的是另一个历史字段 `save.version`，需另给样本；当前按真实 `saveVersion` 口径验证 |
| P3（维护风险） | `life.cgSeen` / `life.obs` / `life.itemQ` / `life.codexWu` 不在 `newLife()` 与 `ensure` 的表里，靠 `ensure` 不删未知键才保留 | 夹具 ④⑤⑥ 实测 `cgSeen/obs/itemQ/codexWu` 加载/结算/再加载均保留；若以后 `ensure` 改成白名单清理，会静默丢这些老字段 | `src/life.js:189-327`（newLife 字段表无这四项）、`src/life.js:329-625`（ensure 只补不删）；使用处 `src/scenes.js:1818,6621`、`src/observe.js:20-60`、`src/items.js:72-76`、`src/codex.js:517-530` | 当前无问题；建议后续若收紧 ensure 时把它们加入字段表或显式保留。**待 lead 定** |

注入/非目标：本卡未改 `src/` 任何文件、未改夹具外的测试数据、未跑 `vite/build-* / release-check / publish.sh`、未部署。

## 6. 交付文件（本目录）

- `audit-save-matrix.mjs`：可复跑脚本（Node 22；直接 import `src` 模块，固定随机/时钟）
- `fixture-01-earliest.json` … `fixture-06-pre-g10.json`：6 个年代夹具（含 `checks` / `allowedLoadChanges`）
- `matrix-6x3.json`：18 格完整结果（逐格 checks、changed/lost/filled、errors、legacy 观测、relic 摘要）
- `matrix-6x3.tsv`：18 行长表
- `audit-run.out`：脚本 stdout（`18 PASS / 0 FAIL`，exit 0）
- `REPORT_A-22.md`：本报告
- `SHA256SUMS.txt`：本包文件 sha256（不含自身）
