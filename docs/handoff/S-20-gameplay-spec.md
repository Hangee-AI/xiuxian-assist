# S-20 · 新玩法数值与界面规格（行动 / 斗法 / 丹道 / 命格 / 寻物）

> 2026-12-16 · S 轨 · 设计稿，不写代码
> 基线：`origin/main` @ `e2a579f`
> 卡面：`DISPATCH_W4_ROUND4_80.md` §1 S-20 —— 行动 / 斗法 / 丹道 / 命格 / 寻物五系统的数值、状态机、API、存档字段、UI 线框、验收；G 卡照此对齐。
> 已读：S-11 `docs/lore/main-quest-2-cards-3.md`（15 节点 / 30 卡 / 75 选项）、S-15 `docs/lore/main-quest-3.md`（40 节点）、S-19 `docs/handoff/S-19-fun-design.md`（20 条，存放在共享盘 S-19 目录，main 尚未合入）、`src/life.js`、`src/scenes.js`、`src/duel.js`、`src/craft.js`、`src/data_dan.js`、`src/data_runes.js`、`src/data_items.js`、`src/data_fate.js`、`src/data_chapters.js`、`src/shijing.js`、`src/shijing/data.js`、`src/observe.js`、`src/vitals.js`、`src/codex.js`、`src/items.js`、`src/save-keys.js`。
> 范围：只写本文件。`src/`、`scripts/`、入口 HTML 均不改；不改 `s01..s19`、`q2_*`、`q3_*`、`mq3_*`、`ch1..ch4` 的正文与判定。所有函数签名、字段名是给 G 卡的落地口径；真正写代码时以 lead 放行的热文件窗口为准。

---

## 0. 共用口径

### 0.1 五系统一览

| 系统 | 归属卡 | 建议模块 | 数据文件 | 回归脚本 | 热文件接触 | S-19 落点 |
|---|---|---|---|---|---|---|
| 年度行动 | G-01 | `src/life.js`（必要时拆 `src/actions.js`） | 新 `src/data_actions.js` | 新 `scripts/test-actions.mjs` | `life.js` / `scenes.js` / `scenes.html` | S19-03、S19-18、S19-19 |
| 试炼·斗法 | G-02 | 新 `src/trial_duel.js`（见 §0.3 撞名） | 新 `src/data_duel.js` | 新 `scripts/test-duel.mjs` | `scenes.js` 接入（可后置） | S19-01、S19-02、S19-15 |
| 丹道·制符 | G-03 | 新 `src/alchemy.js` | 新 `src/data_recipes.js` | 新 `scripts/test-alchemy.mjs` | `scenes.js` / `scenes.html` 面板 | S19-05、S19-11 |
| 命格·道纹 | G-05→I-05 | 新 `src/fates.js`（见 §0.3 撞名） | 新 `src/data_fates.js` | 新 `scripts/test-fates.mjs` | `life.js` / `scenes.js` | S19-13 |
| 后山寻物 | G-04 | 新 `src/shijing/trial.js` | 新 `src/shijing/trial_data.js` | 新 `scripts/test-shijing.mjs` | `src/shijing.js` / `shijing.html`；主入口后置 | S19-17 |

### 0.2 五条硬规矩（五个系统都按这条验收）

1. **一屏、写清结果**：每个选项带一行可见结果，格式 `寿元 −1 年`、`灵石 −2`、`气血 −15`、`成丹 78%`、`成功 62%`。主选择最多 3 个；卡面明确要求 4 档/6 动作的（火候四档、斗法动作），按 §0.3 的折中执行。
2. **失败不清空**：斗法输了只记伤/扣账，境界、已有物品、已得信物、已抽命格不收回；炼丹炸炉只损本次材料；寻物伤重退出已入账信物保留；老档缺字段按默认跳过，不迁移、不补发。
3. **不加新顶层字段、不加新存档键**：全部挂在 `state.life.*`（`l.act`、`l.duel`、`l.alch`、`l.mingge`、`l.daowen`、`l.shijing`），在 `life.ensure()` 里给默认值。`lingxu.save.v1`、`lingxu.codex.v1`、`lingxu.ach.v1` 不改名。
4. **不加新场景 / 货币 / NPC / 物品 id / 结局 key**：场景只用 `gate / plaza / library / alchemy / sword / realm / forest / tribulation / map`；物品只用现有 `p_*`（`src/data_items.js`）、`t_*`、`a_*`、`bag` 的 `herb/charm/tally/jade/pill`；人物只用现有 id 与卡面通用称谓（劫修、仇家、剑冢剑灵、同门试剑、守塔人、心魔）。
5. **节点只读不重写**：S-11 的 15 节点（`q3_01_errand`..`q3_15_emptyplace`）、S-15 的 40 节点（`mq3_*`）一律不改正文、不加旗标写入；五个系统需要联动时只读 `l.story.flags` / `l.seen` / `l.ledger` / `l.people`。`ch1_coal` 固定在 19 岁，任何新系统都不得提前消耗 16–18 岁。

### 0.3 与 main 现状的撞名（先看这张，不然落地必炸）

| 卡面写法 | main 现状（只读核对） | S-20 决定 | 状态 |
|---|---|---|---|
| G-02 新 `src/duel.js` | `src/duel.js` 已有 878 行，导出 `duel({state,foe,mySub})`，被 `src/dsl.js:10`、`src/scenes.js:8` 引入（大比/演武场用） | **不覆盖**。G-02 新轻量卡牌斗法放 `src/trial_duel.js` + `src/data_duel.js`；旧 `duel.js` 保留给大比 | 待 lead 定（若必须叫 `duel.js`，只能扩展旧模块，不能新建同名文件） |
| G-03 新 `src/alchemy.js` + `src/data_recipes.js` | 已有 `src/craft.js` + `src/data_dan.js`（12 材、10 丹方、3 档火候）+ `src/data_runes.js`（10 符方） | 新文件做实，但**只读引用**现有配方与材料 id，不覆写 `data_dan.js`、不改 `craft.js` 的 `craft()`；输出走现有 `items.add` | 可执行；火候档名见下行 |
| G-03 火候 `文火/武火/猛火/三煨` | `data_dan.js` 的 `HEAT.zones` 是 `火小/正好/火大`；S-19 的 S19-05 写 `文火/正好/武火/猛火` | 四档定名 `wen 文火 / wu 武火 / meng 猛火 / sanwei 三煨`；旧三档映射 `small→wen`、`right→wu`、`big→meng`。S19-05 的“正好”读作武火、“武火”读作猛火 | 待 lead 定（若以 S-19 为准，改本表档名即可，数值不动） |
| I-05 新 `src/fate.js` + `src/data_fate.js` | `src/data_fate.js` 已存在（**命里人**，`life.js:113` 引入，状态字段是 `l.fate`） | **不能同名**。建议 I-05 用 `src/fates.js` + `src/data_fates.js`（G-05 原卡面名），状态用 `l.mingge` / `l.daowen`，**不碰 `l.fate`** | 待 lead 定 |
| G-01 底栏两键 | `scenes.html:2779/2782` 有 `#btn-year` 静修一年、`#walk-out` 出门走走；`life.js:9854` 已有 `YEAR_POOL` 12 张牌 + `yearChoices()` / `pickYear()` | 新 `data_actions.js` 定义 6 个年度行动；`life.actionList/doAction` 接管底栏；**保留 `YEAR_POOL/yearChoices/pickYear` 给旧档与现有测试**，不删 | 待 lead 定是否把 `YEAR_POOL` 迁进 `data_actions.js`（迁则热文件改动变大） |
| G-04 后山秘境 | `src/shijing.js` 已是 3D 五景 20 观景点，存档 `life.obs`，入口是独立 `shijing.html`；主游戏 `realm` 面板是另一套「寻信物」 | 五景寻物装在 `src/shijing/trial.js`，复用 `life.obs`，不动 `observe.see`；主游戏入口从 `realm` 面板/更多链到 `shijing.html`，不新增 HTML | 可执行；入口接线等 lane S |
| G-02 斗法不额外扣年 | 现有 `life.duelSettle()` 固定 `spend(state,1)` 且赢给灵石 +3 / 功德 +6 | 新斗法**不调用** `life.duelSettle()`，按触发源决定是否已扣年；胜场仍写 `l.battle.wins += 1`（`swordRankOf` 读它） | 可执行 |

### 0.4 只读可用的现有函数（G 卡直接调，别重写）

| 模块 | 函数 / 字段 | 用途 |
|---|---|---|
| `life.js` | `ensure`, `spend(s,n,raw)`, `yearsLeft`, `yearFlowOf`, `log`, `addItem`, `takeItem`, `hasItem`, `addLingshi`, `spendLingshi`, `gainMerit`, `woundPenalty`, `addWound`, `healWound`, `addFavor`, `personOf`, `ledgerAdd`, `isGone` | 状态、年份、物品、钱、伤、账本 |
| `life.js` | `l.wu`（悟）、`l.hp`（气血，由 `vitals` 读写）、`l.swordIntent`（剑意，上限 30）、`l.battle.{wins,losses}`、`l.people[id].favor`（0..100）、`l.items`（有名字的丹符）、`l.bag`、`l.craft.{paths,mats,known,tries,made,failed}`、`l.obs`、`l.span` | 数值落点 |
| 顶层 `state` | `state.merit`（道行）、`state.spirit`（灵根：`element`, `grade`）、`state.done`（四事）、`state.tribulation` | 读多写少 |
| `vitals.js` | `hpMax`, `hpOf`, `hurt`, `heal`, `tooWeak`, `hpRatio` | 气血增减；`life.js` 不 import 它，由外层模块调 |
| `craft.js` | `craft.failRate(state, r)`, `craft.pathTier(state,p)`, `craft.recipeKnown(state,r)`, `craft.matCount`, `craft.addMat`, `craft.takeMat`, `craft.ensureCraft` | 丹道唯一口径 |
| `items.js` | `items.add(state,id,n,quality)`, `items.take(state,id,n)`, `items.count`, `items.use`, `items.recipeItem`, `items.BY_ID` | 命名丹符 |
| `life.js` | `sellPills(state)`（价：下品 5 / 中品 8 / 上品 13 / 极品 22 灵石，22% 被压价到六成） | 卖丹换灵石 |
| `save-keys.js` | `SAVE_KEY = 'lingxu.save.v1'`, `CODEX_KEY`, `ACH_KEY` | 存档键 |

### 0.5 数值口径

- 灵石：普通支出 1–3；收入按各表单列（营生 1–2、斗法 1–3、卖丹按成色 5/8/13/22）；不出现 0 成本选项。
- 寿元：只有 `spend(s,1)` 与显式的 `l.span` 修正，不在结算卡里藏。高境 `yearFlowOf(state)` 为 2–5 时，`spend(s,1)` 实际走 `flow` 年，牌面写 `寿元 −flow 年`。
- 概率写成整数百分比；基础值来自公式，面板显示 `Math.round(p*100)%`。所有随机函数接受可注入 RNG（测试用种子，见 §0.7）。
- 单卡收益上限：悟 ≤2、功德 ≤8、业 ±1、好感 ±10、单次灵石收入 ≤3（卖丹除外）。不新增寿元正收益，除非是现有丹 `p_xuming`。

### 0.6 文风与选项文案

- 每条结果写物件、动作、价钱，例：「你交了两块灵石。执事把干炭码在墙边，数了一遍，让你签了个名。」不写「你感受到了成长」这类总结句。
- 选项文字 ≤12 字，代价写在选项标签或下方小字；余额不足直接不显示该选项（`cond`），不写“你付不起”占位（S19-16）。
- 不替玩家总结一生；不写「宏大」「宿命」「瞬间」这一类空词，统一按 `docs/handoff/S-19-fun-design.md` §0.2 的禁用词表扫。

### 0.7 测试与种子

- 新模块导出 `setRng(fn)` 或用参数传入 `rng`（默认 `Math.random`）；测试脚本用 LCG（`seed*1664525+1013904223`）写 `withSeed`，同一 seed 两次结果必须一致。
- 结构测试只 import `src/*.js` 纯逻辑，不碰 DOM / `localStorage`。

---

## 1. 年度行动（G-01）

> 目标：底栏从「静修一年 / 出门走走」升级为 6 个年度行动，每年有真选择、有回报、有风险、有一句结果。年度行动 = 1 年的主结算；旧的 `YEAR_POOL` 保留为兼容函数，不再进底栏。

### 1.1 六种行动数值表

| id | 名称 | 场地 | 耗时 | 牌面写什么 | 三种以上结果 |
|---|---|---|---|---|---|
| `rest` | 静修 | `map`（洞府/蒲团） | `spend(s,1)` | 悟 +1 · 10% 残章 | ①静坐 70%：悟 +1，气血 +25% 上限 ②残章 10%：`l.relicAtk += 0.12`、`l.relicHp += 6`、悟 +2（沿用现有 `rest` 残章阈值：`(l.relicAtk||0) < 0.30`） ③坐岔 20%：悟 +0，气血 −10% 上限（写「腿麻了半日」） |
| `travel` | 游历 | `map`（山道/山脚） | `spend(s,1)` | 见闻 · 灵石 ±1–3 | ①碰见换东西的货郎 45%：灵石 +1~3 或药 +1 ②听到一句闲话 35%：悟 +1，写一条 `omen` ③遇雨/遇兽 20%：气血 −15，10% 附旧伤「淋雨」2 年（pen 0.10） |
| `visit` | 访友 | 由对象定：`gate/plaza/library/alchemy/sword/forest/realm` | `spend(s,1)` | 亲疏 +2~6 | ①深谈 50%：好感 +4，念一句现有 `lines` ②照面 30%：好感 +2，同一句 ③吃闭门羹 20%：好感 +0，悟 +1（写「门闩着」）；优先选有心事的人（`mindTarget`），无人时选 `knownPerson` |
| `work` | 营生 / 接差 | `gate/plaza` | `spend(s,1)` | 三张纸条，选一张 | 见本节下方「`work` 三张纸条」（送信 / 丹房劈柴 / 抄经房补漏） |
| `explore` | 探秘境 | `forest/sword/realm` | `spend(s,1)` | 三处去一处 | ①迷雾森林 45%：药 +1~2；20% 遇袭气血 −15 ②剑冢 45%：剑意 +1；30% 引出试剑（接 §2 斗法，写 `l.duel.pendingTrigger='sword_trial'`） ③后山窗口 45%：接 §5 寻物入口（先扣 1 年，写 `l.shijing.paidYear = l.year`） |
| `heal` | 休养 | `map` | `spend(s,1,true)`（不乘 flow） | 气血回满 · 旧伤 −1 | ①有伤：气血回满 + `healWound(s)` 好最重一处 ②气血未满无伤：气血回满 ③血满且无伤：按钮自动改成 `静修（道行 +2）`，点下去 `state.merit += 2`、悟 +1（S19-19）；包里有 `p_huiqi` 时多一个复选框「服 1 粒」，勾了额外回气血上限 ×20%，扣 1 粒 |

补充规则：

- 首年（`l.year === 16` 且 `!state.spirit`）：行动面板固定三张牌，顺序与文案按 S19-18：① `去测灵根`（推荐，不耗年，开 `gate` 面板）② `帮灶房挑水`（`spend(s,1)`，灵石 +2，功德 +2）③ `在山门扫阶`（`spend(s,1)`，遇阿拾 `sweeper`，一句「第七级别踩」，纯文本写 `omen`）。其余四张行动牌置灰写「明年再说」，确保 19 岁仍稳定进 `ch1_coal`。
- 每年只能结算 1 个行动：`l.act.doneYear === l.year` 时 `doAction` 返回 `{ok:false, why:'这一年已经过去了'}`，UI 按钮禁用。
- `work` 三张纸条（S19-03，按 `l.year` 轮换三张全展示，一次只选一张）：
  - 送信到山脚茶棚：寿元 −1 年，灵石 +2，10% 旧伤「淋雨」2 年（pen 0.10，牌面写「伤 10%」）。
  - 丹房劈柴三日：寿元 −1 年，灵石 +1，陈执事好感 +2（`isGone(l,'chen')` 已离山时改记执事房功德 +2）。
  - 抄经房补漏：寿元 −1 年，悟 +1，袖口沾墨（无额外惩罚）。
- `visit` 需要 1 个目标：面板只展示最多 3 位候选（托了事的 > 顺位最熟的），用现有 `personDefOf` 与 `addFavor`。

### 1.2 `src/data_actions.js` 数据结构

```js
export const ACTIONS = [
  {
    id: 'rest', name: '静修', sub: '洞府蒲团', scene: 'map',
    cost: { years: 1 },
    hint: '悟 +1 起 · 10% 残章',
    outcomes: [
      { id: 'quiet', w: 70, chip: '悟 +1 · 气血 +25%', text: '蒲团坐出一个坑。你听见檐下滴水。', eff: { wu: 1, hpPct: 0.25 } },
      { id: 'page', w: 10, when: (s) => (s.life.relicAtk || 0) < 0.30, chip: '悟 +2 · 残章', text: '蒲团下压着半卷残章，只有三行字。', eff: { wu: 2, relicAtk: 0.12, relicHp: 6 } },
      { id: 'cramp', w: 20, chip: '悟 +0 · 气血 −10%', text: '起身时腿麻了，扶着门框站了半天。', eff: { hpPct: -0.10 } },
    ],
  },
  // travel / visit / work / explore / heal 同构；work/explore 多一个 sub: [{id, name, cost, risk, ...}]
];

export const FIRST_YEAR = ['gate_test', 'water', 'sweep']; // 首年三张牌 id
```

字段约定：

- `w` 权重；`when(s)` 可选；权重按 `when` 过滤后归一化。结果必有一条命中，不出现空年。
- `eff` 只允许白名单键：`wu`, `merit`, `lingshi`（可为负）, `hpPct`（±百分比，外层乘 `vitals.hpMax`）, `wound`（对象，走 `addWound`）, `favor`（`{id,n}`）, `item`（`{id,n}`）, `relicAtk`, `relicHp`, `swordIntent`, `paidShijing`（写 `l.shijing.paidYear`）。`eff` 由 `life.js` 里一个执行器结算，禁止 eval 字符串。
- 文案字段 `text` 用具体物件与动作，一句话 ≤60 字。

### 1.3 状态机

```text
[年首 idle]
  └─ 点底栏主按钮「今年做什么」→ [行动面板 actionSheet]
        ├─ 首年且未测灵根 → 固定三张牌（gate_test / water / sweep）
        ├─ 选 rest / travel / visit / heal → 直接结算（heal 血满无伤时改走 rest+道行2）
        ├─ 选 work → [三张纸条 workSlips] → 选 1 → 结算
        └─ 选 explore → [三处 exploreSpots] → 选 1 → 结算（剑冢可能置 pendingTrigger；后山置 paidYear）
              └─ doAction 写 l.act.doneYear = l.year → life.spend → apply eff → log → [年结 result]
                    └─ 年结 3.6s 自动收起 / 点击收起 → 若 isDead → 大限页；若卡待播 → 事件卡；否则回 idle
```

守卫：

- 行动面板打开时沙漏暂停（沿现有 `panelRoot.classList.contains('open')`）。
- `doAction` 第一行检查 `l.act.doneYear === l.year`，重复点击返回 false，不重复扣年。
- `l.act.doneYear` 在 `life.spend` 跨年之后仍保存旧值，次年 `l.year` 变化后自动可行动；不依赖定时器。
- 任何行动不越过寿元上限：`life.isDead(state)` 先于结算结果展示。

### 1.4 API

`src/life.js` 新增导出（不改现有 `yearChoices/pickYear` 签名）：

```js
export function actionList(state)
// → [{ id, name, sub, scene, costText, hint, disabled, why }]，固定 6 条；首年再返回 firstYear 标记

export function actionDetail(state, id)
// → { id, name, options: [{ id, name, costText, chip, risk, disabled, why }] }
//   work/explore 返回 3 个，其余返回该行动 3 个结果预览（不暴露随机结果，只给数值区间）

export function doAction(state, id, optId = null)
// → { ok, actionId, optionId, title, lines: [], chips: [{ k:'lingshi', text:'灵石 +2' }],
//     hpPct, heal, wound, merit, triggered, doneYear }
//   triggered 可为 { type:'duel', foeId:'foe_sword_spirit' } / { type:'shijing' } / { type:'event' } / null
```

`scenes.js` 接线：`#btn-year` 与 `#walk-out` 合并为 `#btn-action`「今年做什么」；`N` 键仍直达静修（调 `doAction(state,'rest')`）。年结复用现有 `showYearResult(year, title, lines)`。

### 1.5 存档字段

```js
// state.life，由 ensure() 补默认，旧档缺省即新档
l.act = {
  doneYear: -1,     // 最近一次结算的年份
  last: '',         // 最近行动 id
  counts: {},       // { rest: n, travel: n, ... } 每世计数
  workN: 0,         // 接差次数
  exploreN: 0,      // 探秘境次数
  healPill: 0,      // 休养服丹次数
};
```

不新增存档键；`l.hp`、`l.wounds`、`l.bag`、`l.items`、`l.people` 全用现有字段。旧档读入时 `ensure()` 补齐 `l.act`，不补发已过去年份的行动。

### 1.6 UI 线框

桌面（≥901px，底栏居中）：

```text
┌─ 第 23 年 · 寿元余 57 年 · 练气 ─────────────────┐
│  [今年做什么 ▾]     下一步：去丹房炼一炉 [去]    │
└──────────────────────────────────────────────────┘
点开 → 底部抽屉（一屏，6 行，每行 44px 高）
┌─ 第 23 年 · 选一件事 ────────────────────────────┐
│ 静修  寿元 −1 年 · 悟 +1 · 10% 残章              │
│ 游历  寿元 −1 年 · 见闻 · 灵石 ±1–3              │
│ 访友  寿元 −1 年 · 亲疏 +2~6                     │
│ 营生  寿元 −1 年 · 三张纸条                      │
│ 探秘境 寿元 −1 年 · 采药 / 试剑 / 后山           │
│ 休养  寿元 −1 年 · 气血回满 · 旧伤 −1            │
│                                      [收起 Esc] │
└──────────────────────────────────────────────────┘
```

- 选中 `营生` 后再出一屏三张纸条；选中 `探秘境` 后再出一屏三处地点，每处写 `得什么 / 风险`。不出现第二层以上。
- 年结卡走现有 `#year-result`：标题 `第 23 年 · 游历`，正文 1–2 行，加一行 chips `灵石 +2`。
- 390×844：抽屉全宽、底部贴 safe-area，6 行可纵向滚，按钮最小 44px；不横向滚动。
- 休养在血满无伤时，行内名称直接换成 `静修（道行 +2）`。

### 1.7 验收

| 项 | 验收线 |
|---|---|
| 结构 | `scripts/test-actions.mjs`：6 个行动；每个 ≥3 结果且权重和为 100；`eff` 键全在白名单；首年三张牌顺序固定；`doAction` 同年第二次返回 false |
| 复现 | 同一 seed 跑 200 次，各行动结果分布与权重误差 ≤5%；`rest` 残章率 ≤10%（`relicAtk` 满 0.30 后不再出） |
| 首小时 | `node scripts/test-first-hour.mjs` 0 FAIL 0 WARN；`ch1_coal` 仍 19 岁；前三记忆点不漏 |
| 内容 | `node scripts/validate-content.mjs` ERROR 0；不新增场景/物品/NPC |
| 首世 | 模拟 300 世：每年都有行动可选；`work` 首世 ≥2 次（S19-03）；`heal` 每世收益 ≥1 次；无空年 |
| 实机 | 1440×900 与 390×844 各 2 张：行动抽屉、年结卡；无重叠、无横向滚动 |

---

## 2. 试炼·斗法（G-02）

> 目标：3–5 回合轻量卡牌斗法；数字看得见（双方气血/势/胜率）；胜有回报，败有伤/账；首世自然遇到 ≥2 次。旧 `src/duel.js` 保留给大比，本卡做的是事件/试炼用的短局。

### 2.1 文件与边界

- 新 `src/trial_duel.js`（纯状态机 + 结算）、新 `src/data_duel.js`（12 对手）、新 `scripts/test-duel.mjs`。
- `scenes.js` 只负责开浮层与把选择交给 `trial_duel.act()`；不碰 `src/duel.js` 与 `src/dsl.js`。
- 不调用 `life.duelSettle()`（它会另外扣 1 年）；胜负结算直接调 `life`/`vitals`/`items` 的现有函数。

### 2.2 十二个对手（`src/data_duel.js`）

| id | 名称 | 身份 / 场景 | 气血 | 攻击 | 护体 | 出手表（循环） | 触发 | 胜：奖励 | 负：代价 |
|---|---|---|---:|---:|---:|---|---|---|---|
| `foe_sword_spirit` | 剑冢剑灵 | 剑冢石缝的旧剑意 / `sword` | 8 | 2 | 0 | 攻·攻·重 | 探秘境·剑冢 30%，或 `s04_bigmeet` 后首次进剑冢 | 灵石 +1、剑意 +1、`l.battle.wins+1` | 伤「剑痕」2 年（pen 0.12）、气血 −12 |
| `foe_outer` | 同门试剑 | 外门弟子，不具名 / `plaza` | 7 | 2 | 0 | 攻·守·攻 | 游历/广场事件，或 S19-04 传言后续 | 灵石 +1、剑意 +1、功德 +4 | 气血 −15、伤「手背青紫」2 年（pen 0.10） |
| `foe_zhouyan` | 周砚 | 同期·剑冢（`RIVAL_ID`）/ `sword` | 12 | 3 | 1 | 守·攻·攻·重 | 排除 `q3_02_aftermeet` 同年；`rv_meet` 已见 | 剑意 +1、周砚好感 +4、灵石 +2 | 气血 −18、周砚好感 −2 |
| `foe_zhao` | 赵阈 | 内门弟子 / `plaza` | 10 | 3 | 1 | 攻·守·攻 | `lg_inner_guarantor` 到期（`due` 年，who=zhao） | 赵阈好感 +4、灵石 +2、保押纸清账 | 气血 −16、伤 2 年、`due += 3` |
| `foe_shen` | 沈三 | 同期外门 / `plaza` | 9 | 2 | 0 | 攻·攻·守 | `lg_inner_guarantor` 到期（who=shen） | 沈三好感 +4、灵石 +2、清账 | 气血 −14、伤 2 年、`due += 3` |
| `foe_baitang` | 白棠 | 剑修 / `sword` | 10 | 3 | 1 | 攻·守·重 | `q3_04_medicine` 之后；或剑冢高光事件 | 剑意 +1、白棠好感 +4 | 气血 −15、伤 2 年 |
| `foe_rogue` | 劫修 | 山道截路的散修 / `map` | 10 | 3 | 0 | 攻·攻·攻 | 游历遇袭结果 20% 中的 1/3 | 灵石 +2（从他袋里摸出）、剑意 +1 | 灵石 −2（被摸走）、气血 −18、旧伤 2 年 |
| `foe_grudge` | 仇家 | 账本 `kind:'grudge'` 到期的人 / `plaza` | 9 | 3 | 0 | 攻·守·重 | 现有仇账到期 | 账清、功德 +4、灵石 +1 | 气血 −18、伤「旧怨」3 年（pen 0.16） |
| `foe_shadow` | 后山影 | 雾林/深处的影子 / `realm` | 8 | 2 | 0 | 守·攻·攻 | 后山寻物（G-04）里选「追影子」 | 剑意 +1、信物 +1 | 气血 −14、伤 2 年、信物扣 1 |
| `foe_gatekeeper` | 守塔人 | 心渊塔下（不叫守剑人，不写姓名）/ `realm` | 11 | 2 | 2 | 守·守·攻·重 | 后山寻物·心渊心魔节点后 | 功德 +6、悟 +1 | 气血 −20、伤 3 年（pen 0.18） |
| `foe_demon` | 心魔 | 渡劫前/心渊镜中（照玩家上回合动作）/ `tribulation` | 12 | 3 | 0 | 镜像玩家上一动作 | 现有 `tribulation` 临界（道行 ≥150）且未交手 | 渡劫成功率 +3%（写现有 `l.tribBoost`）、悟 +1 | `l.wu −1`、气血 −20 |
| `foe_trib` | 劫云试炼 | 渡劫台雷云（试手，不落真雷）/ `tribulation` | 10 | 4 | 1 | 重·攻·攻·守 | 第一次上渡劫台前；一世 1 次 | 渡劫成功率 +3%（`l.tribBoost`）、灵石 +1 | `l.wu −1`、气血 −18 |

- 不新增 NPC 姓名：`foe_outer`、`foe_rogue`、`foe_grudge`、`foe_shadow`、`foe_gatekeeper`、`foe_demon`、`foe_trib` 都是通用称谓或区域里的东西；`foe_zhouyan/zhao/shen/baitang` 用现有 id 与现有称呼。
- 与 `q3_02_aftermeet` 的同年轻重：`foe_zhouyan` 在 `q3_02_done` 那年不触发，顺延一年（S19-07 同理）。

### 2.3 回合与数值公式

- 开局：我方 `hpMax = 8 + realmIndex(state)×2`（练气 8 → 化神 16），`hp = hpMax`；`atk = 3 + floor(swordIntent/2)`，封顶 7；`guard = 0`；`势 = 0`。对手用表里的 `hp/atk/guard`，`势 = 0`。
- 回合上限 5；每回合玩家先动、敌人后动（敌人按 `出手表[round-1]` 循环）：
  - `攻`：伤害 = `max(1, atk + d + 势 − 敌方护体)`，`d ∈ {0,1}` 等概率；命中后 `势 = max(0, 势−1)`，玩家 `势` 起始 0、每回合 +1（最多 3）。
  - `守`：本回合 `guard += 2`（上限 4）；`势 += 1`。
  - 敌方 `攻`：伤害 = `max(0, foeAtk + d − guard)`，`guard` 结算后清零；`重`：`foeAtk + 2 + d`，但本回合敌方不吃护体减伤（只在重击）；
  - 敌方 `守`：`foeGuard += 1`（本回合，1 回合后消）。
- 结束：任一方 `hp ≤ 0` 立即结束；5 回合走完双方未倒，比剩余气血比例，高者胜；比例相同且 `势` 相同算平局（按退处理，无奖励无伤）。
- 胜率显示：`duelOdds(snapshot)` 用固定局部种子跑 400 局取胜率，四舍五入成整数 %；相机显示 `胜算 62%`。同快照同种子结果一致。
- 原因：气血单独记在斗法快照里，不收场不写 `l.hp`；收场时按结果一次写 `vitals.hurt` / `addWound`。

### 2.4 动作细则（含 S19-01 / 02 / 15）

| 动作 | 出现条件 | 效果 | 代价 / 备注 |
|---|---|---|---|
| 攻（剑意） | 每回合 | 见 §2.3 伤害公式 | 无额外代价 |
| 守（护体） | 每回合 | `guard += 2`，`势 += 1` | 本回合输出为 0 |
| 借势 | 每场 1 次，第 1 回合起 | 按灵根：金/火 → 本场 `atk +2`；水/木 → 每回合回 1 气血，最多 2 次；土/未测 → 本场 `guard +2`（开场） | 用掉标记 `lent = true`，不可再用 |
| 用符 | 身上有 `l.items` 中的 `t_*` | 赤焰符 `t_chiyan`：本回合伤害 +3；平安符 `t_pingan`：`guard +2`；替身符 `t_tishen`：抵消本回合全部伤害；无名符 `bag.charm`：伤害 +1 | 每回合最多用 1 件；`items.take` 扣 1；用完再点显示剩余数 |
| 服丹 | 身上有 `p_huiqi` / `p_ranxue` | 回气丹 `p_huiqi`：自身气血 +3；燃血丹 `p_ranxue`：本场 `atk +2`（持续 2 回合） | 每回合最多 1 粒；`items.take` 扣 1；其他丹不出现 |
| 收剑退下 | 第 2 回合起（S19-02） | 立即结束，不加伤、不耗回合 | 代价优先级：① 身上有 `p_huiqi` → 交出 1 粒 ② 否则灵石 ≥2 → 扣 2 灵石 ③ 否则挂 2 灵石短账：`ledgerAdd(s,{id:'lg_duel_debt_'+l.year, chain:'duel', kind:'debt', who:foe.who||null, name:foe.name, amount:2, due:l.year+2, scene:'plaza', note:'斗法退下欠的两块灵石'})`；面板写清实际代价与剩余 |
| 报保人 | 第 1 回合（S19-15） | 读 `l.ledger` 里的 `lg_inner_guarantor`：保人是 `zhao`/`shen` 且 `l.people[who].favor ≥ 35` 且未离山（`!isGone`）→ 付 1 灵石茶水钱，对方收手，结束（`outcome:'settle'`，无伤、记 `bond`）。条件不足时按钮写 `硬报（赵阈好感 28/35）`；点了付 1 灵石，对方笑一声，本场敌方攻击 +1，斗法继续 | 茶水钱固定 1 灵石；好感差值必须显示；测试覆盖成功与硬报失败两分支 |

### 2.5 触发与接线

| 触发源 | 条件 | 对手 | 备注 |
|---|---|---|---|
| 探秘境·剑冢 | 行动 `explore` 选剑冢，30% 出结果 `triggered:{type:'duel',foeId:'foe_sword_spirit'}` | `foe_sword_spirit` | 首世保底之一；行动已扣 1 年，斗法不再扣 |
| 到期上门（S19-01） | `l.ledger` 有 `lg_inner_guarantor` 且 `due <= l.year` | `foe_zhao` / `foe_shen` | 开年在 `plaza` 出卡，三个选项：接下这一场 / 先还 3 灵石（账清、好感 −2）/ 求再宽两年（好感 −6，`due += 2`）；不改账名与 chain |
| 仇账到期 | `ledger` 中 `kind:'grudge'` 到期 | `foe_grudge` | 沿用现有到期演出，只多一个「拔剑」选项 |
| 后山寻物 | 寻物节点选「追影子」 | `foe_shadow` | 由 `shijing/trial.js` 回调 `trial_duel.start()`；输了信物 −1 |
| 渡劫试炼 | 第一次 `tribulation` 前，道行 ≥150 且未打 | `foe_trib` / `foe_demon` | 胜写 `l.tribBoost += 0.03`（现有字段，`tribChance` 会读）；不新增判定 |
| 高光事件 | 事件卡 `duel` 字段（如 S19-04 后续） | 卡面指定 | 只走现有事件卡 `fx` 之后的回调 |

首世自然遇到 ≥2 次：① 25–35 岁在 `sword` 探秘境/广场事件撞上 `foe_sword_spirit` 或 `foe_outer`；② `lg_inner_guarantor` 到期（选过保人的人）或 `foe_shadow`（进过后山）。`ch1_coal`（19 岁）之前不触发任何斗法。

### 2.6 状态机与 API

```text
[trigger] → createDuel(state, foeId, {source}) → duelState (JSON)
   → [intro 一屏：对手名/气血/我气血/胜算/开始·退]
   → round n (1..5)
        → 玩家选 攻/守/借势/用符/服丹（或 退/报保人）
        → resolvePlayer → if foe hp<=0 → 结算
        → resolveFoe → if my hp<=0 or n===5 → 结算
        → n+1
   → settle → duelSettle(state, duelState) → 写 l.duel / l.battle / 物品 / 账
   → [result 一屏：胜/负/退/收手 + 变动 chips + 收下]
```

API（`src/trial_duel.js`，全部不碰 DOM）：

```js
export function duelOdds(snap)              // → 整数 0..100（400 次内部模拟，使用 snap.seed）
export function createDuel(state, foeId, opts = {})
// → { foeId, source, round: 1, my: { hp, hpMax, atk, guard, momentum, lent },
//     foe: { hp, hpMax, atk, guard, momentum, pattern, step }, items: {...}, log: [], seed, ended: false, outcome: null }
export function duelAct(state, snap, action, arg)
// action: 'attack' | 'guard' | 'lend' | 'charm' | 'pill' | 'retreat' | 'vouch'
// → { snap, lines: [], ended, outcome: 'win'|'lose'|'flee'|'settle'|'draw' }
export function duelSettle(state, snap)
// → { outcome, lines: [], chips: [{k,text}], reward: {...}, loss: {...} }
export function duelAuto(state, foeId, policy = 'attack') // 测试/模拟用，返回同 duelSettle 结果
```

- `duelSettle` 写账：
  - 胜：`l.battle.wins += 1`；`l.swordIntent = min(30, +1)`；`addLingshi(reward.lingshi)`；`gainMerit(reward.merit||0)`（若 `reward.merit` 有值）；按表加好感；`log('deed', ...)`。
  - 负：`l.battle.losses += 1`；`vitals.hurt(state, loss.hpLoss, foe.name)`；`addWound(state, {name, years, pen, note})`；按表好感 −；`log('omen', ...)`。
  - 退：不写伤；按 §2.4 扣丹/灵石/挂账；`log('omen', ...)`。
  - 收手：不写伤；扣 1 灵石；`log('bond', '你报了赵阈的名字。对方收了手。')`。
  - 平局：不奖不罚，写 `omen`。
- 每次 `duelAct` 后把 `snap` 存入 `l.duel.active`；结算后清空。页面重载时若 `l.duel.active` 存在，浮层显示「上一场没打完 · 接着打 / 收剑（算退）」。

### 2.7 存档字段

```js
l.duel = {
  wins: 0, losses: 0, flees: 0, settles: 0,
  fought: {},          // { foeId: 次数 }
  lastAt: 0,           // 最近一场年份
  active: null,        // 进行中的 duelState 快照（见 §2.6），结算后置 null
};
```

旧档缺省为以上默认；`l.battle.wins/losses` 与 `l.swordIntent` 用现有字段，不另存一份剑阶。

### 2.8 UI 线框（1440 桌面 / 390 移动）

```text
┌──────────────── 试炼 · 斗法 ────────────────┐
│ 剑冢剑灵             你 · 练气              │
│ 气血 ████████░░ 6/8   气血 ██████░░░░ 6/8   │
│ 护体 0 · 势 1         护体 0 · 势 0         │
│ 胜算 62%                                    │
│ ─────────────────────────────────────────── │
│ 剑灵从石缝里立起。剑身上有一道新缺口。      │
│ 第 2 回合 · 你递出一剑，划在它肩头。        │
│ ─────────────────────────────────────────── │
│ [ 攻 · 剑意 ] [ 守 · 护体 ] [ 借势 · 1 次 ] │
│ 用符（符 1）  服丹（丹 2）  收剑退下（灵石−2）│
│ 报保人：赵阈好感 28/35                      │
└──────────────────────────────────────────────┘
```

- 主选择固定 3 个（攻 / 守 / 借势），辅助键 3 个放在下一行小字（用符 / 服丹 / 退·报保人），不新开屏（I 轨折中，见 §9）。
- 按钮上都写结果：`攻（伤害 3–4）` 可简写 `攻`，悬停/长按显示；退的代价直接写在按钮上。
- 结果一屏：大标题 `胜 / 负 / 退 / 收手`，下面 2–4 行，变动 chips 用颜色区分（灵石金、气血红、剑意青、好感墨，S19-20 口径）；只留一个「收下」按钮（Esc 同效）。
- 390×844：气血两条纵排；主按钮一行 3 个各 ≥44px；辅助键折成两行；不横向滚动。

### 2.9 验收

`scripts/test-duel.mjs` 至少 22 个用例（PASS 才算）：

1. 12 个对手 id 唯一、字段齐全、气血/攻击/护体在范围内；
2. 每个对手的 `出手表` 循环合法（`攻/守/重`）；
3. 胜率函数同 snap + seed 两次结果一致，范围 0–100；
4. 攻/守/借势/用符/服丹/退 六类动作各有 1 条用例，状态变化正确；
5. 退的三条代价路径（丹 → 灵石 → 挂账）各 1 条，0 灵石 0 丹也能退且有 `lg_duel_debt_*`；
6. 报保人：好感 ≥35 成功收手（扣 1 灵石、无伤）；好感 <35 硬报（敌方 atk +1、斗法继续）；
7. 5 回合打满按气血比例判胜；同气血同势判平；
8. 输：`l.battle.losses+1`、`vitals.hurt` 生效、`addWound` 生效、不扣境界/物品；
9. 胜：`l.battle.wins+1`、剑意 ≤30、灵石按表；
10. `l.duel.active` 每回合写入、结算后清空；重载后 resume 算退不崩；
11. 与 `life.duelSettle` 无交叉调用（不额外扣年）；`l.act.doneYear` 不变；
12. 400 局随机模拟无死循环、无 `hp < 0`、无异常抛出。

另需：首世自然命中 ≥2 次（模拟脚本统计）；`test-first-hour` 不回归（`ch1_coal` 19 岁）；`validate-content` ERROR 0；截图 3 张（1440 对局、结果、390 对局）。

---

## 3. 丹道（G-03）

> 目标：炼丹从「一键」变选方 + 选料 + 选火候；火候四档有明账；失败有代价；产出接回现有物品与用途。不覆写 `data_dan.js`、不改 `craft.js`。

### 3.1 文件与边界

- 新 `src/data_recipes.js`：导出 `ALCH_RECIPES`（12 条，`rid` 指向现有 `DAN_RECIPES` / `RUNE_RECIPES` 的 id，不复制配方正文）、`ALCH_HEAT`（四档）、`LEGACY_HEAT`（旧三档映射）。
- 新 `src/alchemy.js`：只做选方/火候/概率/成败/库存结算，内部调 `craft.failRate`、`items.add/take/recipeItem`、`life` 现有函数；不碰 DOM。
- 面板接入等 lead 开 lane S：替换 `scenes.js` 的 `alchemyIntro()` 中「开炉」入口为「选方开炉」或并联按钮（旧火候小游戏保留给老档/无方子玩家）。

### 3.2 火候四档（`ALCH_HEAT`）

| 档 | id | 旧档别名 | 成丹率修正 | 成色修正 | 耗时 | 失败后果 |
|---|---|---|---:|---:|---|---|
| 文火 | `wen` | `small`（火小） | +10% | −1 档 | 方子 `years` | 返还一半材料（每种 `floor(n/2)`，0 不返）；写 `omen`，不添伤 |
| 武火 | `wu` | `right`（正好） | 0 | 0 | 方子 `years` | 材料全损；写 `omen`，不添伤 |
| 猛火 | `meng` | `big`（火大） | −25% | +1 档 | 方子 `years` | 材料全损；气血 −20（`vitals.hurt`）；旧伤「炸炉烫伤」2 年（pen 0.12，`addWound`）；悟 +1；若 `craft.matCount(state,'m_chenhui') > 0`，炉底刮出 `p_huiqi ×1`（`items.add(state,'p_huiqi',1,'下品')`）；写 `omen` |
| 三煨 | `sanwei` | 无 | +12% | 0 | 方子 `years + 1` | 材料全损；写 `omen`，不添伤 |

- 猛火失败与 S19-05 逐项对齐：成丹率 −25%、成色 +1、伤 +1、材料照扣、悟 +1、有陈炉灰给 `p_huiqi ×1`。
- 三煨是「三次文火慢煨」，只多花 1 年换稳，不是新系统。

### 3.3 成丹率与成色公式

```js
const baseFail = craft.failRate(state, recipe);          // 现有：0.03..0.60
const success = clamp01(1 - baseFail + heat.dRate + fateMod('alchSuccess') + extraMod(state), 0.05, 0.98);
const roll = rng() < success;
const ladder = ['下品', '中品', '上品', '极品'];          // 与 PILL_LADDER 一致
const qIndex = clamp(ladder.indexOf(recipe.out.quality || '中品') + heat.dQuality + fateMod('alchQuality'), 0, 3);
const quality = ladder[qIndex];
const years = (recipe.years || 1) + (heat.id === 'sanwei' ? 1 : 0);
```

- 面板显示 `成丹 NN%`（`Math.round(success*100)`）、`成色 中品`、`耗时 N 年`、`材料 云雾草 2/2 · 朱砂 1/1`。
- `extraMod(state)` 读外部（如 S19-11 的旧炉：炼丹面板多一行「旧炉：炸炉率 −10%，持续 5 年」，由 E-16 写现有 `l.flags` 或 `l.items` 标记，本文件只留钩子 `alchemy.extraMod` 读取；E-16 落地时对接即可）。

### 3.4 十二种可炼产出（全用现有 id）

| # | 配方 id | 名 | 产出物品 id | 现有材料 | 基准成色 | 年 | 基准失败 | 用途 / 卖价（灵石） |
|---:|---|---|---|---|---|---:|---:|---|
| 1 | `r_huiqi` | 回气丹 | `p_huiqi` | 云雾草 ×2 | 下品 | 1 | 12% | 平时/斗法回气血；卖 5 |
| 2 | `r_ninglu` | 凝露丹 | `p_ninglu` | 玉露 ×1、阶前灰叶 ×1 | 下品 | 1 | 15% | 闭关减走火；卖 5 |
| 3 | `r_quhan` | 祛寒丹 | `p_quhan` | 朱砂 ×1、老炉铜油 ×1 | 下品 | 2 | 18% | 续寿元 2 年；卖 5 |
| 4 | `r_xisui` | 洗髓丹 | `p_xisui` | 血参 ×2、寒髓 ×1 | 中品 | 3 | 26% | 悟 +1；卖 8 |
| 5 | `r_pozhang` | 破障丹 | `p_pozhang` | 剑苔 ×1、冥砂 ×1 | 中品 | 3 | 30% | 渡劫 +5%；卖 8 |
| 6 | `r_guyuan` | 固元丹 | `p_guyuan` | 云雾草 ×2、陈炉灰 ×2、朱砂 ×1 | 中品 | 2 | 24% | 闭关护体；卖 8 |
| 7 | `r_ranxue` | 燃血丹 | `p_ranxue` | 山涧虎骨 ×1、血参 ×1、朱砂 ×1 | 中品 | 2 | 22% | 斗法/渡劫攻 +2，寿元 −3；卖 8 |
| 8 | `r_xuming` | 续命丹 | `p_xuming` | 寒髓 ×2、血参 ×2、玉露 ×1、雷击木 ×1 | 上品 | 5 | 40% | 续寿元 8 年；卖 13 |
| 9 | `r_pojing` | 破境丹 | `p_pojing` | 冥砂 ×2、剑苔 ×1、雷击木 ×1 | 上品 | 4 | 45% | 渡劫 +10%；卖 13 |
| 10 | `r_yinlei` | 引雷丹 | `p_yinlei` | 雷击木 ×2、老炉铜油 ×1、朱砂 ×1 | 上品 | 4 | 34% | 渡劫 +12%，寿元 −5；卖 13 |
| 11 | `r_fu_pingan` | 平安符（护身） | `t_pingan` | 黄纸 ×1、银朱 ×1 | 下品 | 1 | 10% | 斗法护体 +2 / 挡一次；卖 5 |
| 12 | `r_fu_chiyan` | 赤焰符（剑意符） | `t_chiyan` | 银朱 ×2、狼毫 ×1 | 中品 | 2 | 26% | 斗法伤害 +3；卖 8 |

- 卡面举例的「疗伤丹 / 聚灵丹 / 渡劫丹 / 护身符 / 剑意符 / 换灵石」按现有命名映射：回气丹＝疗伤、固元丹/凝露丹＝聚灵、破障/破境/引雷＝渡劫、平安符＝护身、赤焰符＝剑意；「换灵石」不是物品，走现有 `life.sellPills(state)`（价按 §0.4，22% 被压价）。
- 符方 `path` 是 `fu`，走同面板需要 `l.craft.paths.fu` 或对应方子已知；不新增材料 id。

### 3.5 次数限制与积分

```js
// l.alch，ensure 补默认
l.alch = {
  year: -1,            // 最近开炉年份：同年第二次开炉返回「今年已经开过一炉」
  counts: {},          // { rid: 次数 }，单方每世最多 5 次
  heatCount: { meng: 0, sanwei: 0 }, // 猛火/三煨每世各最多 3 次
  total: 0,            // 一世开炉总次数
  last: null,          // { rid, heat, success, year }
};
```

- 每年最多 1 炉；每世猛火 ≤3、三煨 ≤3、同方 ≤5。
- 已有 `l.craft.tries/made/failed` 照常更新（成功 `c.made[p] += 1`、`c.tries[p] += 1`；失败 `c.failed[p] += 1`、`c.tries[p] += 1`），这样 `craft.pathTier` 与旧面板读到的熟练度不断层。
- 成功写 `codex.record(state,'recipes', rid)`（现有图鉴）；物品走 `items.add(state, items.recipeItem(recipe) || recipe.out.id, recipe.out.n || 1, quality)`；`p_*` 同步 `life.notePill(state, quality)`。

### 3.6 状态机与 API

```text
[丹房面板 alchemy]
  → 选丹方（3 张可见，换一张轮换；只列已知方，未入门不给开炉）
  → 面板自动列材料与缺口（缺料写「还差 云雾草 ×1（forest）」）
  → 选火候四档（2×2，每档写 成丹 NN% / 成色 / 耗时）
  → 点「开炉（寿元 −N 年）」
       → 校验：同年已开 / 次数上限 / 材料够不够
       → 扣材料、spend(years)、写 tries、掷成败
       → 成功：items.add + notePill + codex + log('deed') + 结果卡
       → 失败：按 §3.2 惩罚 + 材料返还/全损 + log('omen') + 结果卡
  → [结果卡 一屏] → 返回丹房面板（或关闭）
```

API（`src/alchemy.js`）：

```js
export function listRecipes(state, opts = {})     // [{ rid, name, out, known, matsOk, heat: [{id,name,success,quality,years,disabled,why}] }]
export function preview(state, rid, heatId)       // { ok, success, quality, years, mats: [{id,name,need,have,ok}], heat, disabled, why }
export function brew(state, rid, heatId)          // { ok, success, quality, item, n, years, wound, lines, chips, failWhy }
export function extraMod(state)                   // 外部修正钩子（旧炉等），默认 0
export function heatOfLegacy(legacyId)            // small→wen / right→wu / big→meng
```

`scenes.js` 接入（等 lane S）：`panelAlchemy()` 首屏加「选方开炉」；旧的 `#brew-open` 火候小游戏保留（无方子、无 material 的老档仍可玩）；`bindAlchemy` 调 `alchemy.brew` 后 `save(); syncHud(); openPanel('alchemy')`。

### 3.7 存档字段

只加 `l.alch`（见 §3.5），其余用 `l.craft`、`l.items`、`l.bag`、`l.pillGrade`、`l.hp`、`l.wounds` 现有字段。不改 `l.craft.known` 的键名；不新增材料/物品 id。

### 3.8 UI 线框

```text
┌─ 炼丹房 · 第 23 年 ─────────────────────────────┐
│ 丹方（1/4）   [‹ 换一张 ›]                       │
│ ┌────────────────────────────────────────────┐  │
│ │ 回气丹 · 一阶 · 已知                        │  │
│ │ 云雾草 2/2                                  │  │
│ │ 产出：回气丹 ×1                             │  │
│ └────────────────────────────────────────────┘  │
│ 火候（四选一，2×2）                             │
│ [ 文火 成丹 90% 下品 1年 ] [ 武火 成丹 80% 下品 ]│
│ [ 猛火 成丹 55% 中品 1年 ] [ 三煨 成丹 92% 下品 2年]│
│ 旧炉：炸炉率 −10%（剩 3 年）                     │
│         [ 开炉 · 寿元 −1 年 ]  [收起 Esc]       │
└──────────────────────────────────────────────────┘
```

- 缺料时开炉按钮置灰，写 `还差 云雾草 ×1`，并给来源 `去迷雾森林`（沿用现有 `openPanel` 跳转）。
- 结果卡：成功 `丹成 · 回气丹（中品）` + `图鉴 +1`；失败 `炉盖崩到墙上`（猛火）/`黑渣粘在炉底`（武火）+ chips `伤 +1` `悟 +1` `回气丹 +1` 等，逐条写实际变动。
- 390×844：火候 2×2 保持两列，按钮 ≥44px；丹方卡与材料一行一列；无横向滚动。

### 3.9 验收

`scripts/test-alchemy.mjs` 至少 20 个用例：

1. 四档火候 id、修正值、耗时、失败后果与 §3.2 一致；旧三档 `heatOfLegacy` 映射正确；
2. 12 张方子全指向现有 recipe id 与现有物品 id（`items.BY_ID` 能查到 `p_*`/`t_*`）；
3. 概率公式与 `craft.failRate` 联动，边界钳在 5%–98%；固定 seed 20 次结果可复现；
4. 成色阶梯：文火 −1、猛火 +1、三煨 0；不越界；
5. 失败分支：文火返一半、武火全损无伤、三煨全损无伤、猛火伤 +1 + 悟 +1 + 材料全损；
6. 猛火失败且 `m_chenhui > 0` 时掉 `p_huiqi ×1`；无 `m_chenhui` 不掉；
7. 同年第二次开炉被拒；猛火/三煨第 4 次被拒；同方第 6 次被拒；
8. 缺料/未知方/未入门三条拒绝路径不扣年不扣料；
9. 旧档无 `l.alch` 时默认对象补齐；旧 `l.craft` 字段不丢；
10. 成功后 `l.craft.tries/made` 与 `codex` 记录、`notePill` 生效；
11. 卖丹走现有 `sellPills`，价与 `PILL_PRICE` 一致。

另需：首世可炼 ≥2 次（模拟）；`test-first-hour` 不回归；`validate-content` ERROR 0；截图 3 张（面板、成功、猛火失败）。

---

## 4. 命格与道纹（G-05 并入 I-05）

> 目标：开局抽命格 3 选 1（1 优 1 缺，可跳过）；每 5 年悟道 3 选 1 得道纹；命格与道纹在命簿可见，图鉴可收。**不碰现有 `l.fate`（命里人）与 `src/data_fate.js`。**

### 4.1 命名与字段

- 文件：`src/fates.js` + `src/data_fates.js`（如 lead 坚持 `fate.js`/`data_fate.js`，必须先给现有命里人文件换名并改 `life.js:113` 的 import，风险大，不建议）。
- 状态字段：`l.mingge = null | { id, at }`；`l.daowen = { ids: [], lastAt: 0, offers: [] }`。`l.fate` 保持命里人不动。
- 钩子统一走 `fates.mod(state, key, base)`：命格/道纹按 `MODS` 表对 `base` 做加法或乘法；模块缺失或 `l.mingge === null` 时原样返回 `base`。

### 4.2 十二命格（`FATES`，每张 1 优 1 缺，开局三选一）

| id | 名 | 利（数值） | 弊（数值） | 挂钩 |
|---|---|---|---|---|
| `jian_gu` | 剑骨 | 剑冢行动/斗法胜场剑意收益 ×1.2（整数收益累计：`l.mingge.carry` 0..4，满 5 额外 +1 剑意；即每 5 次多 1 点） | 选定时 `l.span −= 2`（寿元 −2 年） | `swordGain`, `spanMax` |
| `yao_ren` | 药人之体 | 炼丹成功率的 `baseFail` −10%（成丹率 +10%） | 猛火失败旧伤多 1 年（2→3 年） | `alchSuccess`, `alchBurn` |
| `shou_cai` | 守财奴 | 每次灵石入账 +1（单笔 ≥1 时；含卖丹、斗法、营生） | 好感增长 ×0.9（向下取整，最低 0；`addFavor` 正向时） | `lingshiGain`, `favorGain` |
| `tian_sha` | 天煞孤星 | 斗法 `atk +1`，斗法胜场剑意额外 +1 | 每次 `addFavor` 正向入账额外 −2（不低于 0；不溯及选命格前的好感） | `duelAtk`, `favorGain` |
| `fu_yuan` | 福缘深厚 | 游历/寻物正面结果权重 +15%（结果权重表 `good` 类 ×1.15） | 大凶/遇袭权重 +5%（同一张权重表 `bad` 类 ×1.05） | `eventLuck`, `eventRisk` |
| `can_juan` | 残卷命格 | 藏经阁/悟道/残章：得悟时 15% 额外 +1（每世最多 3 次） | 道行收益 −5%（`state.merit` 正向入账时） | `wuGain`, `meritGain` |
| `zao_hui` | 早慧 | 16–35 岁：斗法胜率 +5%、游历/寻物正面权重 +5%、炼丹成丹率 +5%；起手 `l.wu +1` | 寿元 −3 年（`l.span −= 3`） | `earlyBonus`, `spanMax` |
| `wan_cheng` | 晚成 | 40 岁后：斗法/渡劫 `+5%`，炼丹成丹率 `+5%` | 40 岁前：炼丹成丹率 −5%，游历正面权重 −10% | `lateBonus` |
| `gu_zhu` | 孤注一掷 | 斗法 `攻` 伤害 +2 | 斗法退下时赔双份（灵石 4 或账 4） | `duelAtk`, `retreatCost` |
| `ren_yuan` | 人缘 | 好感增长 +20% | 单人事件（无同行者）斗法 `atk −1` | `favorGain`, `duelAtk` |
| `gua_yan` | 寡言 | 悟收益 +10%（每次得悟 +1 时 10% 概率再 +1） | 好感增长 −20% | `wuGain`, `favorGain` |
| `qi_xue` | 气血旺 | `vitals.hpMax` +15 | 寿元 −2 年（`l.span −= 2`） | `hpMax`, `spanMax` |

- 12 张全为「一优一缺」；开局从 12 张中随机抽 3 张（同 seed 可复现），三选一，附 `跳过，按凡人开局`（不强制）。
- 命格选定写 `l.mingge = { id, at: l.year }`，一次性生效（`span`/`hpMax` 修正只在选定时结算一次；其余走 `fates.mod` 读取，不做重复扣）。
- 平衡线：单张命格不得同时让同一系统净收益 >20% 且无代价；`l.span` 最低 20（不把人直接扣死）。

### 4.3 十二道纹（`DAO_MARKS`，每 5 年 3 选 1，每世最多 6 次）

| id | 名 | 效果（永久，小加成） | 实现字段 |
|---|---|---|---|
| `dw_daoxin` | 道心纹 | 渡劫成功率 +2% | `fates.mod('trib', base)`，`tribChance` 读一次 |
| `dw_lingshi` | 聚纹 | 选定时灵石 +2 | `addLingshi` |
| `dw_wu` | 悟纹 | 每次悟 +1 的场合，10% 再 +1（每世最多 3 次） | `wuGain` |
| `dw_sword` | 剑纹 | 剑意 +1（选定时；封顶 30） | `l.swordIntent` |
| `dw_hp` | 血纹 | 气血上限 +8 | `fates.mod('hpMax')` |
| `dw_dan` | 丹纹 | 炼丹成丹率 +2% | `fates.mod('alchSuccess')` |
| `dw_fu` | 符纹 | 斗法用符效果 +1（赤焰符 +3→+4 等） | `fates.mod('charmPower')` |
| `dw_guard` | 护纹 | 斗法开场护体 +1 | `fates.mod('duelGuard')` |
| `dw_favor` | 缘纹 | 每次 `addFavor` 正向额外 +1 | `fates.mod('favorFlat')` |
| `dw_luck` | 运纹 | 游历/寻物正面结果权重 +5% | `fates.mod('eventLuck')` |
| `dw_span` | 寿纹 | 选定时寿元 +1 | `l.span` |
| `dw_karma` | 净纹 | 业力首次 +1 时改记 0（每世 1 次） | `fates.mod('karmaShield')` |

- 同一个道纹可重复抽到吗：不重复。`l.daowen.ids` 记录已得；抽签从剩余池里抽 3，池不足 3 时全给。12 个全收进图鉴（G-10 加分类 `daowen`，本稿只列口径，落地等 G-10）。
- 每次只能 3 选 1；`跳过` 视为放弃本次（`lastAt = l.year`，不补发）。

### 4.4 状态机与触发

```text
[新一世开始，测灵根后 / 首次进入舆图且 l.mingge === null]
   → [开局三签弹层 #fate-pick] 3 张，每张 名 + 利 + 弊 + `选它`
        ├─ 选 → l.mingge = {id, at}；一次性修正（span/hpMax）；toast 一行；写 log('omen')
        └─ 跳过 → l.mingge = {id:'none', at}；不报错，后续不再弹
[此后每 5 年（l.year - l.daowen.lastAt >= 5 且 l.daowen.ids.length < 6 且已测灵根）]
   → [悟道弹层 #mark-pick] 3 道纹，每个一行效果
        ├─ 选 → 加进 l.daowen.ids；一次性效果（灵石/剑意/寿元）；lastAt = l.year
        └─ 跳过 → lastAt = l.year
[命簿面板「命格」栏]：显示命格名、利/弊各一行、道纹 N/12（已得列点，未得 `?`）
```

- 与主线卡同年时顺延：`l.story` 正在播主卡（`scenes.js` 的 `panelRoot` 有事件卡）时不开弹层，次年再判。
- 首世只弹 1 次命格、4–6 次悟道（每 5 年 1 次，封顶 6 次）。

### 4.5 API

```js
// src/fates.js
export const FATES = [...];        // 12
export const DAO_MARKS = [...];    // 12
export function drawFates(state, n = 3, rng = Math.random)   // → [id, id, id]
export function pickFate(state, id)                          // → { ok, fate, mods, line }
export function skipFate(state)                              // → { ok }
export function dueMark(state)                               // → true/false
export function drawMarks(state, n = 3, rng = Math.random)   // → [id, id, id]（排除已有）
export function pickMark(state, id)                          // → { ok, mark, line }
export function skipMark(state)                              // → { ok }
export function mod(state, key, base)                        // 唯一数值入口；无命格/无道纹返回 base
export function fateSummary(state)                           // 命簿/图鉴用
```

- 其他系统调用约定：丹道 `mod(state,'alchSuccess',1 - baseFail)`；斗法 `mod(state,'duelAtk',atk)` 等；`life.addFavor` 里按 `mod` 调整增量；`vitals.hpMax` 末尾加 `mod(state,'hpMax',0)`（在 I-05 接入补丁里由 lead 合，不在本卡改）。
- 不在 `life.js` 顶部循环 import：`fates.js` 可以 import `life.js`，`life.js` 的钩子由 lead 接入时用惰性引用或把纯函数 `modRs` 放 `data_fates.js` 避免环。

### 4.6 存档字段

```js
l.mingge = null; // { id, at, carry }；跳过记 { id:'none', at }；carry 为剑骨累计（0..4）
l.daowen = { ids: [], lastAt: 0, offers: [] };
```

旧档缺省为 `null` / 空：不补抽、不扣寿元、不报错；新一世才触发。不新增存档键。图鉴由 G-10 加 `fates`/`daowen` 两分类（`codex.record(state,'fates',id)`），未合入前只写 `l.mingge`/`l.daowen`。

### 4.7 UI 线框

```text
┌──────────── 开局 · 三张签 ────────────┐
│ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐
│ │   剑 骨     │ │  守 财 奴   │ │  福缘深厚   │
│ │ 利：剑冢收益│ │ 利：灵石 +1 │ │ 利：好事 +15%│
│ │     +20%    │ │             │ │             │
│ │ 弊：寿元 −2 │ │ 弊：好感 −10%│ │ 弊：遇险 +5% │
│ │   [ 选它 ]  │ │   [ 选它 ]  │ │   [ 选它 ]  │
│ └─────────────┘ └─────────────┘ └─────────────┘
│           跳过，按凡人开局             │
└──────────────────────────────────────────┘
```

- 悟道弹层同结构，每张只 1 行效果，底栏 `跳过`。
- 命簿「命格」一栏：`剑骨 · 35 岁抽的｜道纹 3/12：道心纹、聚纹、剑纹`。
- 不新增底栏/HUD 常驻按钮；入口只在命簿里的「命格」一栏与「更多」菜单（若 I-01 允许第二层）。
- 390×844：三张签纵向堆叠（一屏三卡，可滑），按钮 ≥44px。

### 4.8 验收

`scripts/test-fates.mjs` 至少 16 个用例：

1. FATES 12 条、DAO_MARKS 12 条，id 唯一，每条恰好 1 利 1 缺；
2. 开局抽 3 张不重复；跳过写 `{id:'none'}` 不报错；
3. 12 张命格各自的利/弊数值与 §4.2 表一致（逐条断言 `mod()` 返回）；
4. `l.span` 扣减后 ≥20；`hpMax` 修正生效；
5. 悟道每 5 年触发 1 次，每世 ≤6 次；已得道纹不重复抽；
6. 旧档无 `l.mingge`/`l.daowen` 时 `ensure()` 后不崩；
7. 与 `l.fate`（命里人）互不覆盖（测试读写 `l.fate` 后 `l.mingge` 仍独立）；
8. 3000 世模拟：每世命格 1 次、悟道 4–6 次（含跳过）；无报错。

另需：`test-first-hour` 不回归（命格弹层不抢 `ch1_coal`）；`validate-content` ERROR 0；截图 3 档（开局三签、悟道、命簿命格栏）。

---

## 5. 后山寻物（G-04）

> 目标：五景 20 观景点保留，加一层 3–5 分钟可玩探索：进山 → 选路/线索 → 拿 3 件信物 → 心魔试炼 / 剑冢拾剑 / 烬灯点灯 → 出山结算 → 回主账本换宝。**不改 `observe.see`，不动 `life.obs` 的 20 个观景记录，不新增物品 id。**

### 5.1 边界与入口

- 新 `src/shijing/trial.js`（纯规则）、`src/shijing/trial_data.js`（五景节点表）、`scripts/test-shijing.mjs`。
- 修改：`src/shijing.js` 加探索浮层与入口按钮（「入山寻物」）；`shijing.html` 加对应容器与样式（`shijing.css` 若已并入 HTML 则改内联样式）。
- 主游戏入口（可后置，等 lane S）：`src/scenes.js` 的 `realm` 面板或「更多」加一行「后山实景 · 寻物（3–5 分钟）」链到 `./shijing.html`；同时保留现有「后山秘境·寻信物」（`realmMap`）不动。不新增独立 HTML。
- 存档：读/写同一个 `lingxu.save.v1`（`SAVE_KEY`），写入字段只加 `l.shijing`；未开命簿（`saveState === null`）时按钮置灰，写「未开卷，开后山不计入账本」。

### 5.2 一趟的数值

| 项 | 值 | 落点 |
|---|---|---|
| 耗时 | 1 年 | 出山时 `life.spend(state, 1)`；若进入前由行动「探秘境·后山」付过（`l.shijing.paidYear === l.year`），出山不再扣 |
| 气力 | 6 格（`run.qi`，起始 6） | 每次选择 −1；归 0 强制出山（不算失败，保留已得信物） |
| 气血门槛 | 入山前需 `!vitals.tooWeak(state)`（现有 <35% 提示先养气） | 沿用 `vitals.tooWeak` |
| 伤 | `run.damage` 0..3 | 节点失败 +1；≥2 出山扣 1 件信物（S19-17）；=3 强制「伤重退出」，出山 `addWound` 1 处（3 年，pen 0.16）+ `vitals.hurt(30)` |
| 气血 | 出山结算：`vitals.hurt(state, run.damage * 12, '后山寻物')` | `vitals.hurt`；不直接改 `l.hp` |
| 信物 | 每趟最多 3 件；三种：断剑穗 `tassel`、空药囊 `pouch`、灯芯 `wick` | 计数进 `l.shijing.tokens`，**不进 `l.bag`，不新增物品 id** |
| 观景 | 20 个观景点照旧可点，走 `observe.see` 写 `l.obs` | 不改 `observe.js` |
| 时长 | 一景 4–6 步，每步 2 个选项，一屏读完；熟练 3 分钟、新手 5 分钟 | 实测验收 |

路线结构（五景各一套）：

| 景 id | 名 | 步数 | 必含节点 | 可拿信物 |
|---|---|---:|---|---|
| `back` | 后山·山坳 | 5 | 古松下翻包袱（选路起点） | 断剑穗 |
| `abyss` | 心渊·守塔人 | 5 | 心魔试炼（选「照水」触发 `foe_shadow` 或 `foe_gatekeeper` 斗法） | 空药囊 |
| `grove` | 雾林·听雾 | 5 | 听雾辨向（2 选 1 线索） | 空药囊、灯芯 |
| `burn` | 烬灯·长明 | 5 | 点灯（选「点一盏」耗气力 1，得灯芯；选「不点」留线索） | 灯芯 |
| `deep` | 后山深处·石阵 | 6 | 剑冢拾剑（选「拔/不拔」；拔得剑意 +1 或触发 `foe_sword_spirit`） | 断剑穗 |

样例（`back` 5 步完整文案示例，写进 `trial_data.js`；其余四景同构）：

| 节点 | 文案（≤70 字，具体物） | 选项 A | 选项 B |
|---|---|---|---|
| `bk_1` | 山坳里三道石门并立。左边门缝有水声，右边门缝有焦味，中间那道落着灰。 | `走左边（气力 −1）` → 去 `bk_2`，线索「水边有药囊」 | `走右边（气力 −1）` → 去 `bk_3`，线索「灯台缺芯」 |
| `bk_2` | 石阶缝里卡着半只空药囊，带子断了，囊底还有一味晒干的草。 | `捡起药囊（信物+1）` → `pouch`，气力 −1 | `不碰，看石缝（悟 +1）` → 得悟，气力 −1 |
| `bk_3` | 烬灯台的铁架上落着冷灰。你拨开灰，底下压着一截没烧完的灯芯。 | `把灯芯收进袖口（信物+1）` → `wick`，气力 −1 | `点着它照路（气力 −1）` → 亮一格，下一步不扣气力 |
| `bk_4` | 古松下有一截断剑穗，穗子上的红褪成粉。树根下压着旧包袱角。 | `翻包袱（信物+1）` → `tassel`，气力 −1 | `不动它（气力 −1）` → 空手离开 |
| `bk_5` | 出山的路只有一条，从断阶往下。风从背后推了一把。 | `顺路出山（结算）` → `exit` | `再绕一圈（气力 −1，随机 1 信物）` → 最多 3 件封顶 |

### 5.3 信物与换宝（对齐 S19-17）

- 出山后在主游戏「后山窗口」（不新增 scene：挂在 `realm` 面板或 `gate` 舆图热点的执事房窗口，由 G-04 主入口接线时二选一，默认 `realm`）出现换宝入口 `后山窗口` 3 选 1：
  - A `回气丹 ×1`：`items.add(state,'p_huiqi',1,'下品')`。
  - B `剑意符 ×1`：现有 `t_chiyan`（赤焰符，面板名写「剑意符（赤焰符）」），`items.add(state,'t_chiyan',1,'中品')`。
  - C `灵石 +3`：`life.addLingshi(state, 3)`。
- 消耗：3 件信物换 1 件（信物总数 `sum(tokens)` ≥3，从三种里按 old→new 顺序扣 3 件）；不足 3 件（1–2 件）也能换半份：A 仍给 1 粒 `p_huiqi`，B 仍给 1 张 `t_chiyan`，C 只给灵石 +1；消耗 `min(3, 总数)` 件。半份沿用 S19-17 原文，名字叫半份，回气丹/赤焰符数量不变，只有灵石从 3 降到 1。
- 伤重扣件：若出山时 `run.damage >= 2`，窗口先扣 1 件信物作药钱，并在面板写一行 `伤重，扣一件`（扣完不足 3 件按半份算）；`run.damage >= 3` 强制退出时不进入换宝，但之前已入账的 `l.shijing.tokens` 不丢（S19：伤重退出后再次进山不丢档）。
- 信物不换完可留着，跨趟累计；每趟最多新得 3 件。

### 5.4 状态机与 API

```text
[shijing 3D 场景] 点「入山寻物」（需 saveState 且 !tooWeak）
  → trial.start(state, sceneId) → 写 l.shijing.run（含 seed、scene、step、qi、damage、tokens、log）
  → [探索浮层：一屏一节点，2 选项]
        → trial.act(state, optIndex)
              ├─ 扣气力 1、结算选项（信物/伤/悟/触发斗法）
              ├─ qi===0 或 damage>=3 或 step 走完 → trial.exit(state, reason)
              └─ 否则写回 l.shijing.run，继续下一节点
  → trial.exit(state, reason)
        ├─ life.spend(1)（除非 paidYear 已付）
        ├─ vitals.hurt(damage*12)；damage>=3 → addWound
        ├─ 扣伤重信物（damage>=2 且换宝时）
        ├─ 入账 l.shijing.tokens += run.tokens；清 l.shijing.run = null
        └─ [出山结算浮层：信物 x/y/z、伤 N、寿元 −1 年、换宝入口]
  → trial.exchange(state, 'pill'|'charm'|'stones')
```

API（`src/shijing/trial.js`）：

```js
export function start(state, sceneId, opts = {})   // → run snapshot（写 l.shijing.run）
export function resume(state)                      // → 读回 l.shijing.run（null 则没有未完成行程）
export function act(state, optIndex)               // → { run, lines, chips, ended, outcome }
export function exit(state, reason = 'done')       // → { tokens, damage, lines, chips, yearCharged }
export function exchange(state, offerId)           // → { ok, got, lines, spent }
export function tokenCount(state)                  // → { tassel, pouch, wick, total }
export function abandon(state)                     // 放弃未完成行程：视同伤重退出（伤 +1，保留已得信物）
```

- 所有随机（节点选项的额外信物）用 `run.seed` 的 LCG，同一 seed 重放结果一致；`test-shijing.mjs` 注入。
- 进山/每步写 `localStorage.setItem(SAVE_KEY, JSON.stringify(saveState))`；读档失败按 `syncSave()` 现有逻辑回退为 null。

### 5.5 存档字段

```js
l.shijing = {
  run: null,                       // 进行中：{ scene, step, qi, damage, tokens:{tassel,pouch,wick}, seed, log: [] }
  tokens: { tassel: 0, pouch: 0, wick: 0 }, // 已出山、未换的累计信物
  exchanged: {},                   // { pill: n, charm: n, stones: n }
  runs: 0, total: 0, lastAt: 0,
  paidYear: -1,                    // 行动「探秘境·后山」已扣年的年份，出山不重复扣
};
```

- 旧档缺省：`ensure()` 补默认；`run: null` 时没有「继续」按钮。
- `l.obs` 仍由 `observe.see` 写；本规格不写 `l.obs` 的任何键。

### 5.6 UI 线框

```text
┌─ 后山秘境 · 寻物 ─────────── 气血 72% · 气力 ●●●○○○ · 信物 1/3 ─┐
│ 第 2 步 / 5 · 后山 · 山坳                                     │
│ 石阶缝里卡着半只空药囊，带子断了，囊底还有一味晒干的草。      │
│                                                               │
│ [ 捡起药囊（信物 +1 · 气力 −1） ]  [ 不碰，看石缝（悟 +1） ]   │
│                                              [ 收手出山（结算）]│
└───────────────────────────────────────────────────────────────┘
```

- 浮层右上角写 `收手出山`，走 `exit('quit')`：已得信物入账、扣 1 年、按 damage 结算；Esc 同效。页面关闭或重载后 `l.shijing.run` 仍在，重进场景时提示「继续 / 收手出山」；不设无代价放弃，真要中途丢弃走 `abandon(state)`（伤 +1，保留已得信物）。
- 出山结算一屏：`带回：断剑穗 1 · 空药囊 1 · 伤 1`，`寿元 −1 年`，按钮 `去后山窗口` / `收下`。
- 后山窗口一屏：现有信物数、伤重扣件提示、三选一（不足 3 件写 `半份`）。
- 390×844：节点文字 2–3 行，两个主按钮纵排各 ≥44px；顶部状态一行不换行（气力用圆点、信物用数字）。

### 5.7 验收

`scripts/test-shijing.mjs` 至少 18 个用例：

1. 五景 id 为 `back/abyss/grove/burn/deep`，每景步数 4–6，每个节点 2 个选项；
2. 每景必含对应特殊节点（心魔/点灯/拾剑）；
3. 入山校验：`tooWeak` 拒绝、无 `saveState` 拒绝；
4. 气力从 6 起，每步 −1，归 0 强制出山；`damage` 达 3 强制伤重退出并 `addWound`；
5. 每趟信物 ≤3；信物只进 `l.shijing.tokens`，`l.bag` 长度不变；
6. 出山 `life.spend(1)`；`paidYear === year` 时不重复扣；
7. 换宝 3 件→三选一（`p_huiqi` / `t_chiyan` / 灵石 +3）；1–2 件→半份（回气丹 1 / 赤焰符 1 / 灵石 +1）；
8. `damage >= 2` 时窗口扣 1 件并写「伤重，扣一件」；不足 3 件按半份；
9. 中途 `run` 写入 `l.shijing.run`，resume 从原步数继续；清档后无 run 不崩；
10. 观景 `l.obs` 不被写入/清空（前后对比）；`observe.see` 仍能写入；
11. 同一 `seed` 同选项序列结果一致。

另需：人工从主游戏入口进后山，完整走一趟 3–5 分钟；截图 4 张（入山、节点选择、出山结算、换宝）；`validate-content` ERROR 0；不新增物品/场景 id。

---

## 6. S-19 二十条落点对照表

> 说明：S-19 文件在共享盘 `S-19/S-19-fun-design.md`（main 未合入）；以下按它的编号核对，不重写其内容。

| S-19 条 | 名称 | 与本卡关系 | 落到哪一节 / 怎么落 |
|---|---|---|---|
| S19-01 | 到期上门 | 主：斗法 | §2.5 触发表（`lg_inner_guarantor` 到期 → `foe_zhao/foe_shen`）；§2.4 三个选项（接下 / 还 3 灵石 / 宽 2 年） |
| S19-02 | 退一步也要掏东西 | 主：斗法 | §2.4 收剑退下：丹 → 灵石 2 → 挂 2 灵石短账；§2.2 表里写明退下不加伤 |
| S19-03 | 接差就是三张纸条 | 主：行动 | §1.1 `work` 三张纸条（送信 2 灵石 / 劈柴 1 灵石+好感 2 / 抄经悟 +1），数值逐条照抄 |
| S19-04 | 外门传言 | 辅：斗法 | §2.2 `foe_outer` 作为后续对手；不重写其卡文（E-15 主） |
| S19-05 | 猛火炸炉 | 主：丹道 | §3.2 猛火一行 + §3.3 公式：−25% 成丹率、+1 成色、伤 +1、材料照扣、悟 +1、有 `m_chenhui` 掉 `p_huiqi` |
| S19-06 | 检定失败图鉴 | 不属五系统 | 归 G-08/G-10；本稿只在 §0.5/§0.7 给成功率显示与种子口径 |
| S19-07 | 大比后的回声 | 辅：斗法 | §2.2 `foe_zhouyan` 与 `q3_02_done` 同年避让；主归 E-16 |
| S19-08 | 前世账抄件 | 不属五系统 | 归 E-14；不动 `relicMemo`/`lineage` |
| S19-09 | 旧物刻痕 | 不属五系统 | 归 E-14；不碰 `keepsakes` |
| S19-10 | 下一步纸条 | 辅：行动 UI | §1.6 沿用 `life.nextStep` 的纸条位，点「去」直达；主归 G-11 |
| S19-11 | 三灵石破丹炉 | 辅：丹道 | §3.3 `extraMod` 钩子读旧炉（炸炉率 −10%，5 年），不改 `data_dan.js`；主归 E-16 |
| S19-12 | 铜钱赌酒 | 不属五系统 | 归 E-15 |
| S19-13 | 开局命格 | 主：命格 | §4.2 十二命格（剑骨 / 药人 / 守财奴等数值照对齐）、§4.4 三签 + 跳过 |
| S19-14 | 结局只还三件旧物 | 不属五系统 | 归 G-07；五系统不写结局判词、不加结局 key |
| S19-15 | 报保人的名字 | 主：斗法 | §2.4 报保人：好感阈值 35、茶水钱 1 灵石、不足写差值、硬报敌方 atk +1 |
| S19-16 | 选项把代价写全 | 全系统口径 | §0.2 第 1 条 + §0.6：选项 ≤12 字、写代价/成功率、余额不足隐藏 |
| S19-17 | 后山三信物换真东西 | 主：寻物 | §5.3 三信物 3 选 1、不足半份、伤 ≥2 扣 1 件、`p_huiqi`/`t_chiyan`/灵石 +3 |
| S19-18 | 首年三件小事 | 主：行动 | §1.1 首年固定三张牌（测灵根推荐 / 挑水 / 扫阶），不挤掉 19 岁 `ch1_coal` |
| S19-19 | 休养一年旧伤好一格 | 主：行动 | §1.1 `heal`：气血回满、`healWound`、血满无伤自动改「静修（道行 +2）」、可选服 1 粒 `p_huiqi` |
| S19-20 | 雷落前静半息 | 辅：斗法/渡劫演出 | §2.8 结果卡 chips 颜色分四类；演出归 G-09，本稿只给数据钩子 |

---

## 7. 与既有节点 / 人物编号交叉核对表

### 7.1 既有主线节点（只读，不重写）

| 来源 | 总数 | 本稿引用的 id | 本稿怎么碰 |
|---|---:|---|---|
| `src/life.js` `STORY` | 54（`q2_*` 35 + 19 个 `s*`） | `s01_gate`（首年测灵根后入山）、`s04_bigmeet`（剑冢对手资格）、`s08_chen`（陈执事离山相关）、`s13_truth` / `s15_after` / `s16_names` / `s17_well` / `s18_last` / `s19_heir` | 只读 `l.story.seen/flags` 或作避让；不改正文、不改 `nextBeat`、不写新旗标 |
| S-11 `main-quest-2-cards-3.md` | 15 节点 / 30 卡 / 75 选项 | `q3_02_aftermeet`、`q3_04_medicine`、`q3_05_chenkeys`、`q3_07_ashgrass`、`q3_14_debtpages`、`q3_15_emptyplace` | 仅作避让与只读条件（如 `q3_02_done` 同年避让周砚斗法）；不重写任何 `q3_*` 文案 |
| S-15 `main-quest-3.md` | 40 节点（节令 4 + 传承 4 + 八人 32） | 四节令 `mq3_fes_01_dongzhi`、`mq3_fes_02_qingming`、`mq3_fes_03_zhongyuan`、`mq3_fes_04_chuxi`；`mq3_cycle_03_page`、`mq3_cycle_04_lastthing`；人物链里 `mq3_herb_02_ash`、`mq3_herb_03_rescue`、`mq3_sweep_04_broom`、`mq3_gu_01_liveface`、`mq3_noble_02_calendar` | 只避让；不抢节令、不写八人台词、不写 `mq3_*` 旗标 |
| 章节卡 | 4 | `ch1_coal`（19 岁）、`ch2_rub`、`ch3_boy`、`ch4_tea` | 不动年龄与判定；新系统不与同名卡同年抢先 |
| 因果账 | 128+ | `lg_med_open`、`lg_night_open`、`lg_coal_sun_give`、`lg_inner_guarantor` | 只读 `l.ledger`；S19-01 到期斗法读取 `lg_inner_guarantor` 的 `due/who`，不改账名/chain |

> 注：本稿的 `S-20` 是任务编号，与代码节点 `s19_heir`（73 岁传承）无关；引用一律写全名。

### 7.2 人物称谓（只读）

| 显示名 | id | 本稿用法 | 不可以写成 |
|---|---|---|---|
| 苏持 | `elder_su` | 不直接出现 | 戒律堂首座 / 执法长老混写 |
| 执法长老 | `elder_03` | 不直接出现 | 与苏持换位 |
| 姜蘅 | `herb_keeper` | 不直接出现 | 丹房执事 |
| 阿拾 | `sweeper` | 首年「扫阶」文本出现一次，按现有年龄称谓 | 永远的小童 |
| 石大壮 | `smith` | 不直接出现 | 外门弟子 |
| 洛清 | `noble_lady` | 不直接出现 | 山门长老 |
| 宋绫 | `red_blade` | 不直接出现 | 山门弟子 |
| 顾青 | `painter` | 不直接出现 | 另造第二个画师 |
| 阿九 | `night_walker` | 不直接出现 | 刺客 |
| 陈执事 | `chen` | `work` 劈柴好感 +2（离山后改记功德） | 写成仍在山上 |
| 沈三 | `shen` | 斗法对手 `foe_shen` | 内门弟子 |
| 赵阈 | `zhao` | 斗法对手 `foe_zhao` + 报保人 | 新角色 |
| 白棠 | `baitang` | 斗法对手 `foe_baitang` | 新角色 |
| 周砚 | `zhouyan` | 斗法对手 `foe_zhouyan` | 放进 `PEOPLE` / 新 NPC |
| 小满 | `xiao` | 不直接出现 | 新增对白 |
| 守塔人 | `laozu`（守台老人）/ 后山守塔人（`shijing` 文本） | 斗法 `foe_gatekeeper` 写「守塔人」 | 写成守剑人 / 具名 |
| 守剑人 | `nvzi` | 不直接出现 | 写成守塔人 |
| 小弟子 | `w_01` | 不直接出现 | 写死师兄/师弟 |
| 山脚阿婆 | `w_03` | 不直接出现 | 新姓名 |

### 7.3 不撞车清单

| 既有内容 | 原桥段 | 本稿避让 |
|---|---|---|
| `ch1_coal` | 19 岁炭房；测试硬卡 | 首年行动三张牌不跨过 19 岁；新弹层（命格/斗法）在 `ch1_coal` 年前不顺延抢播 |
| `q3_05_chenkeys` / `q3_07_ashgrass` | 陈执事留信、废丹灰高草 | 丹道只写炉、火候、材料；不碰陈执事离山信与高草 |
| `q3_14_debtpages` / `q3_15_emptyplace` | 灯下核账、碑前末夜 | 斗法退账用新 `lg_duel_debt_<year>` 短账，不重写核账夜；不写刻名与末夜 |
| `q3_02_aftermeet` | 大比散场、周砚剑痕 | 周砚斗法不在 `q3_02_done` 同年触发；不重写剑痕 |
| `mq3_fes_01..04` | 冬至炭、清明草、中元纸名、除夕守岁 | 行动/斗法/寻物不写四个节令场面 |
| `mq3_herb_02_ash` / `mq3_herb_03_rescue` | 姜蘅先看见的根、火里背谁 | 丹道不写药圃火灾，不碰姜蘅 |
| `mq3_sweep_04_broom` | 竹帚递给谁 | 寻物不写扫帚归属；阿拾只在首年扫阶一句露面 |
| `mq3_gu_01_liveface` | 顾青与 `d_gu` | 本稿不新增顾青镜头 |
| `mq3_noble_02_calendar` | 洛清卖甲子潮汐消息 8 灵石 | 本稿不写消息买卖；五系统支出均为 1–3 灵石（卖丹/收入除外） |
| 现有 `src/duel.js` / `src/dsl.js` | 演武场/大比动作斗法 | 新 `trial_duel.js` 不覆盖、不替代，大比退回旧实现 |
| 现有 `src/data_fate.js` / `l.fate` | 命里人 | 命格走 `data_fates.js` / `l.mingge` / `l.daowen`，互不写 |
| 现有 `life.obs` / `observe.see` | 后山 20 观景点 | 寻物只读/保留 `l.obs`；新状态放 `l.shijing` |

### 7.4 计数核对

| 项 | 数量 |
|---|---:|
| 新增系统 | 5（行动 / 斗法 / 丹道 / 命格 / 寻物） |
| 年度行动 | 6（`rest/travel/visit/work/explore/heal`） |
| 斗法对手 | 12 |
| 可炼丹方 | 12（10 丹 + 2 符，全指向现有 recipe id） |
| 火候档 | 4（含旧三档映射 3） |
| 命格 / 道纹 | 12 / 12 |
| 后山景 / 步数 | 5 / 每景 4–6 步 |
| 新存档字段 | 6 组（`l.act`, `l.duel`, `l.alch`, `l.mingge`, `l.daowen`, `l.shijing`） |
| 新增可玩主线节点 | 0（不改 S-11/S-15/STORY） |
| 新增物品 / NPC / 场景 / 结局 key / 存档键 | 0 / 0 / 0 / 0 / 0 |

---

## 8. 给 G 卡的对齐清单

| 卡 | 读本稿 | 必须对齐 | 不能碰 | 接线 |
|---|---|---|---|---|
| G-01 | §1 全节；§0.3 行动撞名 | 六行动 id/数值、首年三张牌、`l.act`、`actionList/actionDetail/doAction` | 不改 `YEAR_POOL` 既有函数签名；不改 `ch1_coal` 年龄 | `scenes.html` 底栏合并；`life.js` 动作执行 |
| G-02 | §2 全节；§6 S19-01/02/15 | 12 对手数值、5 回合公式、六动作、`l.duel`、`trial_duel.js`（不是 `duel.js`） | 不覆盖 `src/duel.js`、不改 `dsl.js`、不调 `life.duelSettle` | `scenes.js` 浮层；事件/到期回调 |
| G-03 | §3 全节；§6 S19-05/11 | 四档火候、12 方、公式、次数限制、`l.alch` | 不改 `data_dan.js`/`craft.js` 的既有字段；不新增物品 id | `scenes.js` 丹房面板 |
| G-05/I-05 | §4 全节；§6 S19-13 | 12 命格 + 12 道纹、3 选 1、`fates.mod`、`l.mingge/l.daowen` | 不碰 `data_fate.js`/`l.fate`；不改 `life.js` 判定 | `life.js`/`scenes.js` 钩子由 lead 合 |
| G-04 | §5 全节；§6 S19-17 | 五景节点、气力/伤/信物、换宝、`l.shijing`、`shijing/trial.js` | 不改 `observe.js`/`l.obs`；不新增物品/场景/HTML | `shijing.js` 浮层；主入口后置 |
| G-06/G-11/G-12 | §0.2、§1.3、§1.6 | 行动结果进入年结与排期，HUD 下一步不改；入口不增加常驻按钮 | 不把五个系统各加一个 HUD 入口 | 由 lead 在排队线接 |

---

## 9. 待 lead 定

1. **G-02 文件撞名**：main 已有 `src/duel.js`（被 `dsl.js`/`scenes.js` 用）。本稿定新模块 `src/trial_duel.js`；若必须按卡面叫 `duel.js`，请 lead 决定是否改旧模块导出。
2. **I-05 命格文件/字段撞名**：main 已有 `src/data_fate.js`（命里人）与 `l.fate`。本稿定 `src/fates.js` + `src/data_fates.js` + `l.mingge`/`l.daowen`；若 lead 坚持卡面名，必须先改 `life.js:113` 与 `data_fate.js` 的命名，风险大。
3. **G-03 火候档名**：四档定 `文火/武火/猛火/三煨`，旧三档映射 `small→wen`、`right→wu`、`big→meng`（见 §3.2）；S19-05 写了「正好」，请确认以本稿四档为准，还是统一成 `文火/正好/武火/猛火`。
4. **斗法按钮数与 I 轨「最多 3 选项」**：本稿是主选 3（攻/守/借势）+ 辅助 3（用符/服丹/退·报保人）；若 I 轨严格只许 3 键，需要把用符/服丹合入借势二级、退移到右上角。
5. **G-01 与 `YEAR_POOL` 的长期关系**：本稿保留 `yearChoices/pickYear` 兼容旧测试；是否把 12 张 `YEAR_POOL` 迁入 `data_actions.js`（热文件改动大），请定。
6. **命格/道纹/寻物进图鉴**：本稿只写 `codex.record` 口径；`CATS` 加 `fates`/`daowen` 两类归 G-10，需 G-10 对齐。
7. **寻物主入口位置**：`realm` 面板内加一行链到 `shijing.html`，还是收进「更多」；本稿默认 `realm` 面板底部，等 lane S 定。
8. **G-03 每年 1 炉 + 猛火/三煨各 3 次 + 同方 5 次的限制**是否过紧，需 F-06/F-12 模拟后调；本稿数值先按此落地。

---

## 10. 自检口径（脚本在仓库外）

- `node --check` 只用于本文（无 JS 改动）；另对只读引用的源码跑 `node --check src/life.js src/scenes.js src/craft.js src/duel.js src/shijing.js src/observe.js src/vitals.js src/items.js src/codex.js`，确认基线语法无误。
- 自检脚本读本稿与 `src/`、S-11、S-15、S-19：
  - 五系统章节、每节六项（数值 / 状态机 / API / 存档字段 / UI 线框 / 验收）齐全；
  - 计数：6 行动、12 对手、12 方、4 火候、12 命格、12 道纹、5 景；
  - 引用 id：`s*` / `ch*` / `lg_*` 在源码存在；`q3_*` 在 S-11 存在；`mq3_*` 在 S-15 存在；人物 id 在 `data_people*.js` 或 `life.js` 存在；
  - 禁用词 0；选项代价格式命中；
  - S-19 20 条全部出现在 §6 表里；
  - `node scripts/validate-content.mjs` → ERROR 0。
