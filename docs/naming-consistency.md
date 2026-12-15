# 灵墟 · 命名一致性报告

日期：2026-11-28
范围：`src/*.js`、`dungeon.html`、`docs/*.md` 中**玩家可见文案**、字段名、卡 id / 回声 id / 映射表。
方法：只读扫描，逐条对照“同一个东西在哪些地方叫什么”。
声明：**本报告只报告，不改任何代码与文案**；下面每条都给出位置与建议规范名，由产品决定后另行执行。

---

## 0. 结论摘要

| 编号 | 问题 | 级别 | 玩家可见 |
|---|---|---|---|
| N-01 | 同一个 NPC：卡里叫「守剑人」，命簿结算行叫「守门人」 | 高 | 是 |
| N-02 | 两套伤：`life.injury` 与 `life.wounds` 在同一面板都显示「旧伤」 | 高 | 是 |
| N-03 | 回声中文名只映射 3/18，其余英文 id 直接漏进命簿与面板 | 高 | 是 |
| N-04 | 「回声」与「回响」两套术语并存，且都出现在 UI | 中 | 是 |
| N-05 | 剑狱 / 剑冢 / 剑阁 / 剑渊 的层级关系没有文档定义 | 中 | 是 |
| N-06 | 同为“路线三张”，老卡 kicker 是「修行路线」，新卡是「剑狱因果」 | 中 | 是 |
| N-07 | 回声 id 后缀体系不统一（`_a/_b/_c` vs `_2a` vs 语义词） | 低–中 | 间接（经 N-03） |
| N-08 | 卡前缀 `dg_ / dc_ / wx_ / ts_` 语义未文档化 | 低 | 否 |
| N-09 | NPC 文档里「剑冢守剑人」「守剑人」并存 | 低 | 否 |

## 执行结果（2026-12-07）

| 编号 | 状态 | 落地 |
|---|---|---|
| N-01 | 已完成 | `life.js` 回山结算改为「守剑人」；`slice-contract`、`density-report` 文档统一 |
| N-02 | 已完成 | `life.injury` 玩家文案统一为「剑伤」，`life.wounds` 保留「旧伤」 |
| N-03 | 已完成 | 只保留 `life.DUNGEON_ECHO_NAMES`，18 条中文名补齐，兜底改为「剑狱里的一点东西」 |
| N-04 | 已完成 | 玩家可见文案统一为「回声」；「回响」只留在内部注释 |
| N-05 | 已完成 | `docs/slice-contract.md` 增加剑狱 / 天阙剑冢 / 天阙剑阁 / 剑渊层级表 |
| N-06 | 已完成 | 后 9 张路线卡 kicker 统一为「修行路线 · …」，子题保留 |
| N-07 | 保留 | 内部 echo id 不改，避免旧存档断链；玩家侧已不再漏英文 |
| N-08 | 已完成 | `docs/slice-contract.md` 补 `wx_ / dg_ / dc_ / ts_` 前缀表 |
| N-09 | 已完成 | `docs/20-npc-prompts.md` 统一为「守剑人」 |

---

## N-01 「守剑人」vs「守门人」（高）

同一个角色，玩家文案与系统结算用了两个名字。

**用「守剑人」的地方（绝大多数）**

- `src/data_trial.js` L477 / L530 / L585：`who: '守剑人'`；L483、L538、L593 及多条 `res`、`log` 全部用「守剑人」。
- `src/data_way.js` L974、L975、L980、L1050、L1055、L1067、L1078：`wx_*` 三张剑修卡全用「守剑人」。
- `src/npc_pool.js` L25：`name: '守剑人'`（`sword_keeper.png`）。
- `src/data_people.js` L93：`role: '守剑人'`。
- `src/data_sect.js` L34、L126：`守剑人把扫帚递过来` / `守剑人说，他最后那一式没使完`。

**用「守门人」的地方（少数，但玩家能看见）**

- `src/life.js` L1364：剑狱回山失败的命簿结算行——`守门人没拦你，也没送你。`（**玩家可见**）
- `src/data_expedition.js` L167：`守门人来问你是谁，你说：路过的。`（**玩家可见**，别人山门的守门人，但不是剑狱的那个；这里更像“泛指守门的人”）

**文档层**

- `docs/slice-contract.md` L15、L41、L42、L186、L206、L277：全部写「守门人」。
- `docs/density-report.md` L146、L152、L154、L163：写「守门人」。
- `docs/20-npc-prompts.md` L31：写「剑冢守剑人」。

**建议规范名：守剑人。**
玩家可见的 `life.js` L1364 应改词；`data_expedition.js` L167 若指的是“别人山门的普通守门人”，应改成「看门的」之类以避免和剑狱 NPC 撞名；文档统一改「守剑人」。

---

## N-02 两套「旧伤」共用一个 UI 词（高）

`life` 里有两套完全不同的伤情数据，但 UI 都叫「旧伤」，且出现在**同一个面板、同一屏**：

| 字段 | 定义 | 形态 | 位置 |
|---|---|---|---|
| `life.wounds` | 旧伤数组，闭关/渡劫前要问它 | `{ id, name, at, until, pen }`，可多处 | `src/life.js` L194 |
| `life.injury` | 剑狱带回来的伤，只作叙事门槛 | `{ hpPenalty, years, at }`，单槽 | `src/life.js` L199 |

**玩家可见的撞词**

- `src/scenes.js` L4393：`wounds` 列表每一行前缀是「旧伤」。
- `src/scenes.js` L4396：`life.injury` 同一面板也显示「旧伤 · 还要拖 N 年」。
- `src/scenes.js` L4404：按钮「静养一年，养好一处旧伤（−1 年）」只处理 `wounds`。
- `src/scenes.js` L491–494：年岁旁挂的是 `life.injuryOf`，文案也是「旧伤 · 还要拖 N 年」。
- `src/scenes.js` L6422：结算面板把 `ds.injury` 又写成「旧伤 · 还要拖 N 年」。

结果：同一屏可能出现两处「旧伤」、两种“还要拖几年”、两个恢复入口，玩家无法知道哪个是剑狱的、哪个是后山/论剑的。

**建议规范名**

- `life.wounds` → 保留「旧伤」（可多处、按处数计）。
- `life.injury` → 改叫「剑伤」或「寒气伤」（单处、按年数计）。
- 年岁旁与结算行同步改词；`healDungeonInjury` 相关按钮文案带「剑伤」。

---

## N-03 回声中文名缺失，英文 id 漏进玩家文案（高）

`life.js` 与 `scenes.js` 各有一份回声中文名表，都只覆盖 3 条：

- `src/life.js` L1312–1316：`DUNGEON_ECHO_NAMES`（复数）= `dungeon_1: '一层的回声'` / `dungeon_3: '三层的残式'` / `dungeon_4: '四层的信物'`。
- `src/scenes.js` L4146：本地 `DUNGEON_ECHO_NAME`（单数）同样 3 条，但名字少了「的」：`一层剑意` / `三层残式` / `四层信物`。

两处都用了 `|| id` 兜底：

- `src/life.js` L1360：`DUNGEON_ECHO_NAMES[id] || id` → 命簿里会直接出现英文 id。
- `src/scenes.js` L4400：`DUNGEON_ECHO_NAME[id] || id` → 「回响」一行会直接列出英文 id。

实际会被写入的 18 个 echo id 中，只有 3 个有中文名，**其余 15 个都会以英文 id 露给玩家**：

| 来源 | echo id |
|---|---|
| `syncDungeon` 层数回声 | `dungeon_1`、`dungeon_3`、`dungeon_4` |
| 剑狱回山守剑人 | `keeper_1`、`keeper_2`、`keeper_3` |
| 剑链 | `dc_sword_a`、`dc_sword_c`、`dc_sword_2a` |
| 伤链 | `dc_wound_c`、`dc_wound_2a` |
| 印记链 | `dc_mark_b`、`dc_mark_2a` |
| 路线因果 | `sword_old`、`sword_trail`、`sword_debt`、`dan_gate`、`fu_gate` |

**建议**

1. 只保留一张表（放 `life.js` 并 export，`scenes.js` 引用），删掉 scenes 里的本地副本。
2. 补齐 15 条中文名（按卡面用词，不复用“回声”二字做名字）。
3. 兜底从 `|| id` 改成固定占位（如「剑狱里的一点东西」），保证玩家永远看不到英文 id。

---

## N-04 「回声」vs「回响」（中）

两套词都出现在玩家可见 UI：

**回声（系统主用）**

- `src/data_echo.js` L172 等 kicker：`世界回声 · …`。
- `src/data_trial.js` L57：卡名「剑狱的回声」。
- `src/life.js` L201：`echoNext` 注释与命簿「次年回声」。
- `src/life.js` L200：`swordEcho` 注释「剑狱留下的回声」。

**回响（后山 / 心渊 / 面板）**

- `src/scenes.js` L2781：toast「后山回响 · …」。
- `src/scenes.js` L2801：命簿「你从后山秘境里带回一点回响」。
- `src/scenes.js` L4400：面板「回响 `…`」列剑狱回声。
- `src/abyss/ui.js` L114：「一点点回响会带回仙途」。
- `src/backhill/main.js` L10997、L11000：「回响已记下」。

**建议（二选一，需产品决定）**

- 方案 A：统一叫「回声」，把后山/心渊的「回响」全部改词，术语最少。
- 方案 B：保留两个词，但定义词义——「回响」= 小游戏带回的战绩/物品，「回声」= 命簿/世界叙事。若选 B，必须写进文档并检查所有 UI 是否符合定义；当前 `scenes.js` L4400 列的是剑狱 `echoes`，按 B 应叫「回声」，即现状是错的。

---

## N-05 剑狱 / 剑冢 / 剑阁 / 剑渊 的层级（中）

玩家会先后看到四个词，但文档没有定义它们是不是同一个地方：

| 词 | 出现位置 | 上下文 |
|---|---|---|
| 剑狱 | `dungeon.html` L7 `<title>秘境 · 剑狱</title>`；`src/data_trial.js` L55/L87/L123 kicker「后山 · 剑狱」；全量事件卡正文 | 秘境总名 |
| 剑冢 | `dungeon.html` L305、L545、L717、L847：`天阙剑冢` / `山顶 · 天阙剑冢`；`src/data_trial.js` L111、L116「刻在剑冢的石头上」；`src/data_way.js` L958「剑冢管事」 | 关卡内区域名 |
| 剑阁 | `dungeon.html` L1094 `天阙剑阁`；`src/data_trial.js` L57「剑阁的门在梦里还开着」 | 第三层建筑 |
| 剑渊 | `src/data_trial.js` L125「剑渊底下没有路」 | 渊底 |

`dungeon.html` 的标题叫「剑狱」，进去后每一屏都叫「天阙剑冢」——首屏与关卡名不一致，容易被读成两个地方。

**建议**：在 `docs/slice-contract.md` 或设定文档里加一行层级表——`剑狱（秘境总名）→ 天阙剑冢（第二层/山顶区域）→ 天阙剑阁（第三层建筑）→ 剑渊（渊底）`；`dungeon.html` 标题可改为「秘境 · 剑狱」+ 副标题「天阙剑冢」，或在进入后的首屏明确“剑狱第二层 · 天阙剑冢”。

---

## N-06 两组路线卡，两套 kicker（中）

同一个 `data_way.js` 里，两组“路线三张”用了不同分类词：

| 组 | 卡 id | kicker | 位置 |
|---|---|---|---|
| 早期择路三张 | `wx_sword_1/2/3`、`wx_dan_1/2/3`、`wx_fu_1/2/3` | `修行路线 · 剑修 / 丹修 / 符修` | L208、L251、L293、L343、L386、L430、L479、L522、L565 |
| 剑狱由头三张 | 同名 9 张（另一批） | `剑狱因果 · 剑修 / 丹修 / 符修 · 子题` | L954、L999、L1046、L1095、L1139、L1185、L1233、L1278、L1324（9/9） |

两组的共同点是“每路三张、按 way 与上一张记号推进”（L945–947 注释也写明是「剑狱因果 · 三条路径」）；
但玩家在卡面上会看到两组不同分类，且「剑狱因果 · 丹修」字面容易被读成“丹修卡属于剑狱”。

**建议**：二选一——
- 统一成 `修行路线 · 剑修 · 卷刃`（保留子题），分类词只有一个；
- 或保留 `剑狱因果`，但在设定文档里把它定义为“路线卡的第二组”，并让早期 9 张也改成同一分类。

---

## N-07 回声 id 后缀不统一（低–中）

同一个系统里的 echo id 有至少 5 种写法：

```
keeper_1 / keeper_2 / keeper_3                 // 连号
dungeon_1 / dungeon_3 / dungeon_4             // 层号跳号（无 2）
dc_sword_a / dc_sword_c / dc_sword_2a         // 同一链里 a / c / 2a
dc_wound_c / dc_wound_2a                       // 没有 a / b
dc_mark_b / dc_mark_2a                         // 链里只有 b
sword_old / sword_trail / sword_debt           // 语义词
dan_gate / fu_gate                             // 语义词
```

问题不在英文本身（内部 id 本就可以随意），而在于 N-03 没补名字时会原样漏给玩家；
另外 `dc_sword_c` 与 `dc_sword_2a` 看不出是同一张卡的哪个选项。

**建议规则**：`<链>_<卡序号><选项字母>`，例如 `dc_sword_1a`、`dc_sword_1c`、`dc_sword_2a`；
`keeper_1..3` 保持；`dungeon_N` 保持层号语义但补一句“2 层无回声”的注释，避免以后误以为是漏配。

---

## N-08 卡 id 前缀语义未文档化（低）

| 前缀 | 实际含义 | 数量 | 位置 |
|---|---|---|---|
| `wx_` | 路线因果卡（way x） | 18（老 9 + 新 9） | `src/data_way.js` |
| `dg_` | 剑狱回山 · 守剑人三阶段 | 3 | `src/data_trial.js` L472/L525/L580 |
| `dc_` | 剑狱后续三链（剑/伤/印记） | 6 | `src/data_trial.js` L638–L909 |
| `ts_` | 后山/剑狱试炼回声卡 | 3+ | `src/data_trial.js` L51 起 |

`docs/slice-contract.md` L197–L224 只列了 id 清单，没有解释 `dg_` 与 `dc_` 为什么分开（一个“回山”、一个“链条”）。
**建议**：在 slice-contract 的卡表标题下加一行前缀表即可，不影响代码。

---

## N-09 NPC 文档称呼不一致（低）

- `docs/20-npc-prompts.md` L31：`剑冢守剑人`
- `docs/21-npc-library.md` L27：`守剑人`
- 素材名：`public/assets/npc/sword_keeper.png`（`src/npc_pool.js` L25）

**建议**：文档统一「守剑人」，「剑冢」只作为地名出现；图片文件名不动。

---

## 附：建议的统一词表（供决策）

| 概念 | 建议规范名 | 需要改词的位置 |
|---|---|---|
| 剑狱 NPC | 守剑人 | `src/life.js` L1364；`src/data_expedition.js` L167（若是泛指，改「看门的」）；`docs/slice-contract.md`、`docs/density-report.md` |
| 多处可叠加的伤 | 旧伤 | 保持 `life.wounds`、`scenes.js` L4393 / L4404 |
| 剑狱单槽伤 | 剑伤（或寒气伤） | `src/life.js` L199 注释；`scenes.js` L491–494、L4396、L6422 |
| 命簿叙事回响 | 回声 | 方案 A 下改 `scenes.js` L2781 / L2801 / L4400、`abyss/ui.js` L114、`backhill/main.js` L10997 / L11000 |
| 秘境总名 | 剑狱 | 保持 |
| 关卡区域名 | 天阙剑冢 | 保持，但需文档定义层级（N-05） |
| 路线卡分类 | 修行路线 | 若采纳 N-06 方案一，改 `data_way.js` 新 9 张 kicker |
