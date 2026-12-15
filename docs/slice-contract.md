# 剑狱回山 · 数据契约（垂直切片 · 角色 C）

> 适用版本：2026-11 · 垂直切片
> 本文只定义数据怎么流、谁写谁读、什么时候清零。改代码前 A/B/C 先按这份对表。
> 一句话：**剑狱只留两份既有记录；回山由 `life.js` 折成三条因果账；事件卡只读，不进战力。**

### 0.1 地名层级

| 名称 | 层级 | 说明 |
|---|---|---|
| 剑狱 | 秘境总名 | 玩家入口与文档总称；对应 `dungeon.html` |
| 天阙剑冢 | 关卡内区域 | 第二层 / 山顶区域；标题与场景内的区域名 |
| 天阙剑阁 | 建筑 | 第三层建筑，剑阁的门与残卷 |
| 剑渊 | 渊底 | 剑渊底下没有路；最深处的叙事地名 |

---

## 0. 角色与文件边界

| 角色 | 负责 | 本契约里的位置 |
|---|---|---|
| A（剑狱侧） | `dungeon.html` | 只在既有的 `lingxu.dungeon.last.v1` / `lingxu.trial.marks.v1` 上留记录，**不直接写 `life.dungeon`** |
| B（灵墟主体侧） | `src/scenes.js`、存档读写 | 回山时调一次 `life.syncDungeon(state)`，然后把 `state` 存盘 |
| C（内容侧，本文件作者） | `src/life.js`、`src/data_*.js`、`src/npc_pool.js` | 定义字段、接收记录、写事件卡与守剑人长线 |

**唯一事实来源**：
1. `localStorage['lingxu.dungeon.last.v1']` —— 剑狱每趟结束写一次（胜利或倒下），字段含 `at / victory / stage / kills / relics / zone ...`。这是本切片唯一需要 A 保证的记录。
2. `localStorage['lingxu.trial.marks.v1']` —— 剑狱通关时写 `sword` 印记，`trial_marks.js` 已负责，本文不动。
3. `localStorage['lingxu.save.v1'].dungeon` —— 剑狱写的进度快照（战力、兵刃、最好层数），**只作展示，不进本契约**。

---

## 1. 新增字段（全部挂在 `save.life` 下）

### 1.1 `life.dungeon`

```js
life.dungeon = {
  runs: 0,        // 这一世回山次数（每读到一条新的 last.v1 记录 +1）
  deepest: 0,     // 这一世到过的最深一层：0..4（0 = 没进过）
  cleared: false, // 这一世是否至少通关一次
  lastAt: 0,      // 已接收记录的 at（epoch ms），用于去重
  echoes: [],     // 因果残响：字符串数组，最多 8 条，见 1.4
}
```

| 字段 | 类型/范围 | 谁写 | 谁读 | 何时清零 |
|---|---|---|---|---|
| `runs` | int ≥ 0 | `life.syncDungeon` | 事件卡、命簿/面板（B 可选） | 转世（`newLife`） |
| `deepest` | int 0..4 | `life.syncDungeon` | 守剑人三阶段卡、事件卡 | 转世 |
| `cleared` | bool | `life.syncDungeon` | 守剑人第三阶段卡、事件卡 | 转世 |
| `lastAt` | epoch ms / 0 | `life.syncDungeon` | `syncDungeon` 去重 | 转世 |
| `echoes` | string[] ≤ 8 | `syncDungeon` + 卡的 `dungeonEcho()` | 事件卡 | 转世；超过 8 条丢最旧 |

`deepest` 的取值直接来自记录里的 `stage`（剑狱内部是 `stageNow + 1`，即 1..4），**不做别的映射**。

### 1.2 `life.injury`

```js
life.injury = null
// 或
life.injury = {
  hpPenalty: 0.08, // 0.08..0.25：叙事上的伤势，不进 vitals / power
  years: 2,        // 从 at 那年起，还要拖几年
  at: 0,           // 落账时的 life.year
}
```

| 字段 | 谁写 | 谁读 | 何时清零 |
|---|---|---|---|
| 整条 | `syncDungeon`（剑狱失败回山时写）；事件卡可改/可清 | 事件卡、命簿文案 | `life.year > at + years` 自动过期；`healDungeonInjury()` 主动清；下一次通关回山时 `syncDungeon` 清 |
| `hpPenalty` | 同上 | 事件卡（只作文案/门槛） | 同上 |
| `years` | 同上 | `injuryOf()` 判断过期 | 同上 |
| `at` | 同上 | `injuryOf()` | 同上 |

**硬约束**：`hpPenalty` 只是叙事账。`vitals.js`、`power.js`、`tribScore` 都不得读它；本切片不因剑狱新增任何战斗/气血惩罚。真正的旧伤仍走既有的 `life.wounds`（由 `scenes.js` 的 `battleEcho` 结算），两者不合并。

### 1.3 `life.swordEcho`

```js
life.swordEcho = 0 // 0..6
```

- 谁写：`syncDungeon`（每跨过一层里程碑 +1）、卡的 `dungeonEcho(state, id)`（每个叙事残响 +1）。
- 谁读：事件卡条件与文案；B 可在命簿/面板上显示一句。
- 上限 6，只增不减；**不进 `powerOf` / `tribScore` / `vitals`**。
- 与既有 `life.swordIntent` 的区别：`swordIntent` 是战力/渡劫资源，`swordEcho` 只是「剑狱在你身上留下的回声」，纯叙事。
- 转世清零。

### 1.4 `life.dungeon.echoes` 的固定取值

里程碑（`syncDungeon` 自动写）：

| id | 触发 |
|---|---|
| `dungeon_1` | `deepest >= 1` |
| `dungeon_3` | `deepest >= 3` |
| `dungeon_4` | `deepest >= 4` |

叙事残响（卡写，示例）：`keeper_1`、`keeper_2`、`keeper_3`、`sword_debt`、`dan_gate`、`fu_gate`、`keeper_away`。
卡只应通过 `dungeonEcho()` 写，保证去重与封顶；不要直接 push。

### 1.5 `life.echoNext`（内容侧内部字段，A/B 不用管）

```js
life.echoNext = [{ at: 25, text: '次年账本上的一句话' }] // 最多 12 条
```

- 谁写：内容卡的 `echoNext(state, text)`。
- 谁读：`drawEvent` 到年份时写进账本，只加一句叙事，不加任何数值。
- 清零：转世；老存档没有这一栏时 `ensure()` 补 `[]`。
- 这栏不参与任何战斗、境界、命簿结算，只是让「次年回声」真的在次年出现。

---

## 2. 写入时机与去重

```
剑狱一局结束
  └─ A 写 lingxu.dungeon.last.v1 { at, victory, stage, ... }
        │
        ▼
回山后的下一次 life.drawEvent(state)
  └─ life.syncDungeon(state)   ← C 实现，B 也可在回山按钮里主动调
        ├─ 只认 at >= life.bornAt 的记录（前世不算）
        ├─ 只认 at > life.dungeon.lastAt 的记录（同一趟不重复结算）
        ├─ runs +1；deepest = max(deepest, stage)；cleared ||= victory
        ├─ 跨里程碑 → echoes + swordEcho
        ├─ victory → injury = null
        └─ 失败且 stage >= 1 → injury = { hpPenalty, years, at: life.year }
```

- `syncDungeon` 是幂等的：同一 `at` 调多少次都只结算一次。
- `syncDungeon` 不写 `lingxu.save.v1`。落盘由 B 的 `save()` 负责。
- 若 A/B 以后想在剑狱里直接写 `life.dungeon`，必须同时把 `lastAt` 写成该趟的 `at`，`syncDungeon` 会因 `at <= lastAt` 自动跳过，不会双算。**默认不要这么做，保持单一写入者。**

### 2.1 B 的接线点（scenes.js）

现成的回山路径有两条，任选一条加一行，**不要两条都加**（`syncDungeon` 幂等，但两条都加只是多调一次）：

1. `closeDungeonFrame()`（约 L3239）：`claimAbyssReward()` 之后、`syncHud()` 之前。
2. `claimBattleEcho()`（约 L2799）：`claim(readLocalJson('lingxu.dungeon.last.v1'), 'dungeon')` 之后（L2823 附近）。

```js
life.syncDungeon(state); // 回山落账：life.dungeon / injury / swordEcho
save();
```

- 只补这一行；`claimBattleEcho` 已有的剑意/旧伤结算（`life.battleEcho`）照旧，两本账不合并、不互删。
- `syncDungeon` 不删 `lingxu.dungeon.last.v1`，也不写 localStorage；落盘仍由 B 的 `save()` 负责。
- 调完以后命簿要重取一次数据，才会当场出现新伤/新回声（见 6.4）。


---

## 3. 对外接口（`src/life.js`）

```js
syncDungeon(state)        // 接收 last.v1；返回本次摘要或 null
injuryOf(state)           // 读伤；顺手处理过期；返回 injury | null
healDungeonInjury(state)  // 主动清伤；返回是否真的清掉
dungeonEcho(state, id)    // 记一条叙事残响；返回 swordEcho 实际涨了多少（0/1）
```

事件卡只通过这些接口或 `ensure(state).dungeon` 读取，不自己解析 `localStorage`。

---

## 4. 转世与老存档

### 4.1 转世（按 `bornAt`）

- `newLife()` 里 `dungeon / injury / swordEcho` 一律回到初始值。
- `bornAt` 换了以后，剑狱旧记录 `at < bornAt`，`syncDungeon` 直接丢弃。
- 既有 `trial_marks.js` 的剑狱印记同样按 `bornAt` 归零，两边口径一致。
- 命簿可以读这一世的 `dungeon` 写总结；下一世从白纸开始。

### 4.2 老存档

| 情况 | 处理 |
|---|---|
| `life` 里没有 `dungeon` / `injury` / `swordEcho` | `ensure()` 补默认值：`{runs:0,deepest:0,cleared:false,lastAt:0,echoes:[]}`、`null`、`0` |
| 字段类型坏了（字符串、NaN、超范围） | `ensure()` 收回合法值：整数取整并 clamp；`echoes` 只留字符串并截到 8 条；`injury` 缺 `at/years` 视为过期 |
| 老存档没有 `bornAt` | `ensure()` 补 `Date.now()`；此前的旧剑狱记录不追溯，避免一读档就白送一次「回山」 |
| 老存档已经打过剑狱、但没有新记录 | 不补账。等下一次真正从剑狱回来再开始记 |
| 存档里另有顶层 `save.dungeon`（剑狱进度快照） | 不读、不合并，避免和 `life.dungeon` 双账 |

---

## 5. 不变量（A/B/C 都必须守）

1. `life.dungeon / injury / swordEcho` 不参与 `powerOf`、`tribScore`、`vitals`、`realmIndex` 任何公式。
2. 剑狱回山不直接加功德/悟/修为；内容奖励全部走「一世一次」的事件卡。
3. 不新增永久修为、不新增全局成长字段；`swordEcho` 封顶 6。
4. 不新增图片：守剑人长线只用 `NPC_POOL` 里已有的 `sword_01`（`public/assets/npc/sword_keeper.png`）。
5. `dungeon.html`、`scenes.js`、`style.css`、`trial_marks.js` 的现有读写路径不改；B 只在回山处多调一次 `syncDungeon`。

---

## 6. 本切片内容清单（C 已实现）

### 6.0 卡 id 前缀

| 前缀 | 含义 | 范围 |
|---|---|---|
| `wx_` | 修行路线卡（way x） | 早期 9 张 + 剑狱由头 9 张 |
| `dg_` | 剑狱回山 · 守剑人三阶段 | 3 张 |
| `dc_` | 剑狱后续三链（剑 / 伤 / 印记） | 6 张 |
| `ts_` | 后山 / 剑狱试炼回声卡 | 3 张起 |

### 6.1 三条路径 × 3 张（`src/data_way.js`，`way` 字段走既有路线池）

| 路径 | 卡 1 | 卡 2（需卡 1） | 卡 3（需卡 2） |
|---|---|---|---|
| 剑修 `sword` | `wx_sword_1` | `wx_sword_2` | `wx_sword_3` |
| 丹修 `dan` | `wx_dan_1` | `wx_dan_2` | `wx_dan_3` |
| 符修 `fu` | `wx_fu_1` | `wx_fu_2` | `wx_fu_3` |

- 卡 1 条件：`life.way === 对应路径`。
- 卡 2/3 条件：上一张的 `story.flags` 已写（`since(...) > 0`）。
- 每条选择至少动两样：年数 / 功德 / 悟 / 灵石 / 丹药 / 符 / 伤势 / 印记 / 下一张卡的 flag。
- 体修 `body` 不在 20–30 分钟切片内，本批不出卡。

### 6.2 三张「从剑狱回来」= 守剑人三阶段（`src/data_trial.js`）

| 阶段 | id | 条件 | 立绘 |
|---|---|---|---|
| 一 | `dg_keeper_1` | `life.dungeon.deepest >= 1` | `sword_keeper.png`（`sword_01`） |
| 二 | `dg_keeper_2` | `deepest >= 3` 且第一阶段任选过 | 同上 |
| 三 | `dg_keeper_3` | `dungeon.cleared` 且第二阶段任选过 | 同上 |

- 三张都是 `once: true`，一世一次。
- 正文里的层数直接读 `life.dungeon.deepest` / `cleared`，不另存一份。
- 第一/二阶段每个选项都写 `dg_keeper_1*` / `dg_keeper_2*` 记号，第三阶段读它们；第三阶段不再写新记号，避免「埋了不收」。

### 6.3 第二批：三条因果链（`src/data_trial.js`）

| 链 | 前一张 | 后一张（次年回声） | 前置条件（至少两条） |
|---|---|---|---|
| 剑 | `dc_sword_1` 剑上的新口 | `dc_sword_2` 夜里响的剑 | 有佩剑 / `realm>=2` / `deepest>=3` / 前卡记号 |
| 伤 | `dc_wound_1` 阴天的旧伤 | `dc_wound_2` 伤处浮出的剑形 | `injury` 非空 / 灵根下品或中品 / `realm>=1` / 前卡记号 |
| 印记 | `dc_mark_1` 印记发烫 | `dc_mark_2` 旧碑上的名字 | `grants.sword>=3` / `realm>=1` / `swordEcho>=2` / `dungeon.cleared` |

- 每条链的第二张只在前一张任一选项选过之后出现。
- 每个选项都写「当年后果 + 次年回声」；次年回声走 `echoNext`，只进账本一句。
- 本批不新增修为/战力字段，全部落在既有功德、悟、灵石、丹药、符、旧伤、回声与记号上。

### 6.4 命簿呈现：内容字段 → A 的 UI kit（`docs/ledger-kit.html`）

事件卡与账页都只读下面这几个字段，不改卡数据：

| kit 组件 | 取数 | 说明 |
|---|---|---|
| 事件卡 `lx-kicker / lx-card-title / lx-card-body` | 卡的 `kicker / title / body` | `body` 可能是函数，按 `body(state)` 取 |
| 事件卡 `lx-opt` 与 `data-res` | `opts[].t / opts[].res` | `res` 也可能是函数；`cond` 不通过的选项不渲染 |
| 账页 `lx-entry`（回山这一条） | `life.chronicle` 里 `syncDungeon` 新写的 `{year, kind, text}` | `kind='deed'` 为通关、`'omen'` 为退回来；建议 tag 用「剑狱」（朱砂） |
| 账页「新伤」 | `life.injury` | 一行：`剑伤 · 还要拖 {years} 年`；`injuryOf()` 返回 null 时不显示 |
| 账页「新回声」 | `life.dungeon.echoes` 本次新增项 | 一行一条；`swordEcho` 只作数字签，不另起一段 |
| 次年回声 `lx-entry` | `life.echoNext` 到期后由 `drawEvent` 写进 `life.chronicle` | kit 的「次年 · 回声」就是账页里同一年的一条，不另起卡 |

- 回山那一刻要看到新伤/新回声：B 调完 `syncDungeon` 后重取一次 `life` 再渲染，不要复用回山前的快照。
- `life.injury.hpPenalty` 不显示、不进任何数值条；命簿只显示 `years` 与文案。
- 大限页可以读 `life.dungeon.runs / deepest / cleared / swordEcho` 写一世总结；只读，不倒扣。


---

## 7. 验收命令

```powershell
$node = 'C:\Users\18007\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe'
& $node scripts\audit-story.mjs          # 硬问题必须 0
& $node scripts\sim-story.mjs --runs=300 # 确认没有卡死 / fx 抛错
```

补充（C 自测）：用临时脚本伪造 `lingxu.dungeon.last.v1`，调 `syncDungeon` 后逐张检查 12 张卡的 `cond` 与全部选项 `fx`，不写入项目。

---

## 8. A/B 照做清单

**A（剑狱）**
- [ ] 每趟结束保留 `at`（epoch ms）、`victory`（bool）、`stage`（1..4）。
- [ ] 不直接改 `save.life.dungeon`。
- [ ] 通关仍走既有 `hubRecordTrialMark('sword', bestStage+1)`。

**B（主体）**
- [ ] 回山路径二选一：`closeDungeonFrame()` 里 `claimAbyssReward()` 之后，或 `claimBattleEcho()` 里读 `lingxu.dungeon.last.v1` 之后，调一次 `life.syncDungeon(state)`，再 `save()`（见 2.1）。
- [ ] 调完重取 `life` 再渲染命簿，按 6.4 取新伤 / 新回声 / 回山条目。
- [ ] 命簿/秘境面板可读 `life.dungeon.deepest / cleared / swordEcho`，但不要写。
- [ ] 不把 `life.injury.hpPenalty` 接进 vitals/power。

**C（内容）**
- [x] `life.js` 字段、`ensure` 兼容、`syncDungeon` / `injuryOf` / `healDungeonInjury` / `dungeonEcho`。
- [x] 9 张路径卡 + 3 张回山卡（含守剑人三阶段）。
- [x] 审计与模拟通过。
