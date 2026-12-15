# REPORT_A-05 · 因果链 / 账本 2.0 专项审计

> 2026-12-15 · 质量审计（A 轨）· 只报不改· 快照 commit `2c02245` · 分支 `work/20261215`
> 方法：`import` 真实 `src/life.js`，跑 300 世随机抽卡 + 真实结算（`applyOption`/`ledgerTick`/`worldTick`），另做定向探针复现断链。
> 原始输出：`out/A-05/audit.out.txt`、`out/A-05/SELFTEST.txt`；脚本：`out/A-05/audit.mjs`、`med-probe.mjs`、`med-probe2.mjs`。

---

## 给 lead 的三行话

- 交了：链清单（12 条）+ 账本 2.0 机制覆盖表 + 300 世触达表 + **med（陈执事）链 100% 断链的复现步骤**。
- 自检：`node out/A-05/audit.mjs` 全跑通；300 世里 med 链开头**开过 195 世、到第一幕 0 世、了结 0 笔**；一世结束时账上**平均只挂 0.2 条**，散账 447 笔。
- 想请 lead 定：① 账本 2.0 承诺的「转 / 替还」两条机制要不要补（代码里只有 了结/以物抵/缓/推掉 四条）；② `jiangdan` 链的 `addSpanYears(s,4)` 与 `-3` 是否收到 ±1；③ 开头卡被主线挤到 60 岁后，是把 `0.668` 提前还是给开头卡独立保底。

---

## 1. 链清单（运行时合并后，实测）

`out/A-05/audit.out.txt` §1/§2 原文：

| chain | 人物 | 开头卡 | 场景 | 年龄窗 | 记账选项/总 | 幕数 | 分支 | 开头字 | 回响字 |
|---|---|---|---|---|---|---|---|---|---|
| lend | 沈三 shen | lg_lend_open | gate/plaza/map/library | 20–55 | 2/3 | 2 | — | 139 | 190 |
| med | 陈执事 chen | lg_med_open | alchemy/map/gate | 18–60 | 1/3 | 2 | — | 188 | 208 |
| night | 裴七 peiqi | lg_night_open | forest/map/gate | 20–60 | 1/3 | 2 | — | 187 | 179 |
| save | 小满 xiao | lg_save_open | forest/map | 22–60 | 1/3 | 2 | — | 152 | 199 |
| grudge | 裴七 peiqi | lg_grudge_open | sword/plaza/map | 24–65 | 2/3 | 2 | — | 140 | 190 |
| swordlend | 白棠 baitang | lg_swordlend_open | sword/plaza/map/gate | 21–60 | 3/3 | 5 | lend/forge/deal | 136 | 348 |
| herbhelp | 青梧 qingwu | lg_herbhelp_open | map/forest/gate/alchemy | 20–55 | 3/3 | 5 | pill/herb/promise | 133 | 382 |
| jiangdan | 绛衣 jiangyi | lg_jiangdan_open | realm/map/forest/tribulation | 24–65 | 3/3 | 5 | eat/refuse/keep | 137 | 359 |
| coal | （章末） | **无开头卡** | — | — | — | 1 | — | — | — |
| rub | （章末） | **无开头卡** | — | — | — | 1 | — | — | — |
| boy | （章末） | **无开头卡** | — | — | — | 1 | — | — | — |
| tea | （章末） | **无开头卡** | — | — | — | 1 | — | — | — |

- 12 条链共 `LEDGER_OPENERS` **8 张** + `LEDGER_RETURNS` **29 张（12 键）**，合计 4,003 字（含开头 1,212 字）。
- 8 条 ext 文件（`data_ledger_ext.js`~`ext9.js`）在本快照里**全是空表**：`export const LEDGER_RETURNS_EXT9 = {};`（C-01~C-09 尚未交付，故本报告只审 `data_ledger.js` 的 12 条）。
- 链名/开头卡结构符合 BACKLOG §1 规范；`swordlend/herbhelp/jiangdan` 用 `branch` 做了三支五幕，是本快照里完成度最高的一组。

---

## 2. 账本 2.0 六机制覆盖（BACKLOG 口径 vs 代码）

BACKLOG §1 与 deep-dive `:228` 给的清单是「还 / 抵 / 赖 / 转 / 替还 / 以物抵」（**六机制**），deep-dive 同句另提「以命抵」（第七项，BACKLOG 未列入）。代码 `life.js:4286-4312`（`ledgerOffers`）实际只返回四条：

| 机制 | 代码位置 | 状态 |
|---|---|---|
| 还（了结，按类给价/收获） | `life.js:4322-4356` `act==='settle'`；四种 kind 各一套 | ✅ 已实现 |
| 以物抵（药/符 −1） | `life.js:4357-4367` `act==='barter'` | ✅ 已实现 |
| 赖（推掉：业 +1、亲疏 −3、问心 −2%） | `life.js:4378-4383` `act==='refuse'` | ✅ 已实现 |
| 缓（延期 4 年，最多两回） | `life.js:4368-4377` `act==='roll'` | ✅（规范外的第 5 条） |
| **转**（转给别人） | — | ❌ 无 |
| **替还**（别人替你 / 你替别人还） | — | ❌ 无 |
| **以命抵**（拿寿元顶账） | — | ❌ 无 |

UI 侧口径一致：`scenes.js:8086` 面板文案写的是「了结（按类给价/收获）· 以物抵 · 缓几年 · 推掉」，没有转/替还。
「三问读真账」也只到一半：`life.js:989-1077` `questions()` 只读 `l.chronicle` 的 `bond/evil/omen/deed`，**不读 `l.ledger` 的到期/已了结状态**；账本只通过 `ledgerMood().delta`（`life.js:1184`，上限 ±5%/−6%）进渡劫率。
→ 结论：**BACKLOG 六机制当前 4/6（缺 转、替还）；按 deep-dive 七项算是 4/7（另缺以命抵）**。"三问读真账"是间接（走 chronicle + 一个 ±5% 修正）。

---

## 3. P0：med（陈执事）链 100% 断链，已复现

### 3.1 300 世实测（`out/A-05/audit.out.txt` §4）

```
chain	开过的世	第一幕的世	第二幕的世	开过/世
med	195	0	0	65%
night	193	68	68	64%
lend	201	83	83	67%
save	193	64	64	64%
grudge	192	119	119	64%
swordlend	192	192	70	64%
herbhelp	191	191	44	64%
jiangdan	191	191	59	64%
```
`med` 是唯一「开了 195 世、第一幕 0 世」的链；了结笔数也是 0（§5）。

### 3.2 断链原因（两条叠加，均有 file:line）

1. **开头卡被主线/章节/山门年景挤到 60 岁以后**：`ledgerOpenerFor` 的调用点在 `life.js:4901`（0.668 段），前面依次是切片内容（0.005）、过期账（0.01）、出身/立愿/命里人/早年（0.0x）、主线（`nextBeat`，0.0）、换章（0.05）、山门年景（0.06）……主线 16–56 岁几乎年年有话，开头卡只能等这些口子全空。
2. **陈执事 41 岁离场，未到期的账被"搁下"**：`life.js:498-505` `NPC_GONE = { chen: 'chen_new' }`，`WORLD_BEATS` 第 41 年 `chen_new`；`life.js:4498-4503` 一旦 `isGone` 就把账移进 `ledgerLost`（`why:'shelved'`）。

### 3.3 定向复现（`node out/A-05/med-probe.mjs`，原文）

```
开账年 22 → due 30：第一幕 30《陈执事把账本翻到那一页》
开账年 30 → due 38：第一幕 38《陈执事把账本翻到那一页》
开账年 33 → due 41：第 41 年 shelved（人走了）
开账年 36 → due 44：第 41 年 shelved（人走了）
开账年 40 → due 48：第 41 年 shelved（人走了）
开账年 45 → due 53：第 46 年 shelved（人走了）

--- 真实 opener 路径 ---
opener@22：账 due 30；第一幕 陈执事把账本翻到那一页@30
opener@28：账 due 36；第一幕 陈执事把账本翻到那一页@36
opener@34：账 due 42；未到第一幕 shelved@41
opener@40：账 due 48；未到第一幕 shelved@41
```

300 世里真正落下 `lg_med_chen` 的世共 **71** 世，落账年份（升序）：

```
65,66,67,68,68,68,69,69,70,71,73,74,74,74,75,75,76,77,77,78,79,79,80,80,81,81,82,82,82,83,83,83,83,83,83,83,83,85,86,86,86,87,87,88,89,89,89,89,89,90,91,91,91,91,91,92,92,92,93,94,94,94,96,97,98,98,99,99,99,99,99
落账年 ≤32（能赶上第一幕）：0 世；>32（必被 41 岁 chen_new 搁下）：71 世
结局分布: {"fired":0,"shelved":71,"lapsed":0,"pending":0}
```

→ **71/71 全部 shelved**：med 的开头卡最早也要到 65 岁才摆出来，而陈执事 41 岁就走了。这不是概率问题，是**结构问题**：`lg_med_open` 的 `who:'chen'` 与 41 岁离场互斥。

### 3.4 影响面

- 玩家在丹房遇到"炉边那碗药"（`data_ledger.js:92-131`），选了"喝了（欠一碗药钱）"（唯一记账选项，1/3 概率），账挂上 → **永远不会回响**，只会在 41 岁那年收到一句"陈执事走了，那条账也就没人来收了"（`life.js:4501`）。
- 这是全游戏**唯一一条完整写了三幕、却把玩家必踩到的账变成"死账"**的链。

### 3.5 修复方向（给 lead，不改代码）

| 方案 | 改哪里 | 代价 |
|---|---|---|
| A. med 的 due 从 `y+8` 收到 `y+3`（`data_ledger.js:106`） | 数据 | 与「说好炼一炉丹再还」的节奏略赶 |
| B. `chen_new` 从 41 岁推到 55 岁（`life.js:487`） | 代码 | 影响所有点名陈执事的卡/心事 |
| C. 开头卡在 22/27/32 岁给独立保底（`ledgerOpenerFor` 提前到主线之前） | 代码 | 影响全局抽卡权重，需实测 |
| D. 离场人物已有账不 shelve，改由"家人/徒弟"代还 | 代码 + 内容 | 最大，但最像"账本"主题 |

我的判断：**A 先救这条链，C 是根因**。

---

## 4. 结构性问题（比单链更值得 lead 看）

### 4.1 一世结束时账本几乎是空的

300 世：`每世结束时账上平均还挂 0.2 条`；散账 **447 笔**；`ledgerDone` 里 med 0 笔、coal/rub/boy/tea 各 113–142 笔、swordlend 262 笔。
→ 账本作为"命簿"的主视觉，实际是"偶尔一条、很快散掉"。deep-dive `:230` 要求"每年都要选失去什么"，现在是"一世欠不下几笔"。

### 4.2 四条章末链（coal/rub/boy/tea）只有 1 幕、没有开头卡

`CHAPTER_CARDS` 4 张（`life.js:1725` `chapterCardFor`）直接 `ledgerAdd`，`LEDGER_RETURNS[chain]` 各 1 张。玩家无法主动开启，也没有第二幕收束——**"三幕账"在这 4 条上是 1 幕**（BACKLOG 要求每条 3 幕）。
实测：第一幕触达 194–210/300 世（够得着），但了结后没有"还回来的感觉"（只有一张回响卡）。

### 4.3 数值超出 COLLAB_BRIEF 的克制线

`out/A-05/audit.out.txt` §3（扫 fx 源码字面量）：

| chain | addFavor | gainMerit | addLingshi | addSpanYears |
|---|---|---|---|---|
| lend | −6..18 | 8..15 | −6..−6 | — |
| med | −12..16 | 6..12 | — | — |
| night | −6..16 | 8..12 | 2..2 | **1..1** |
| save | −8..12 | 6..12 | — | — |
| grudge | −12..15 | 6..15 | −10..−10 | — |
| swordlend | −2..14 | 4..10 | — | — |
| herbhelp | −10..12 | 3..12 | — | — |
| jiangdan | −6..10 | 4..8 | **−20..30** | **−3..4** |

规范（`COLLAB_BRIEF_FOR_ASSISTANT.md:113`）：好感 +8~+18 / −5~−6；功德 +6~+12；灵石 ±2~4；**寿元上限 +1（极少数）**。超标项：
- `data_ledger.js:380` `addSpanYears(s, 4)`（jiangdan 开头 +4 寿元上限）、`:505` `+1`、`:1290` `−3`、`:1392/:1409` `+2` → **寿元上限被当成常规收益**；
- `jiangdan` 的 `addLingshi` 到 `+30 / −20`（`:380` 附近与回响段），是规范 ±2~4 的 5–7 倍；
- `med`/`grudge` 的 `addFavor −12`，超出 −6 一倍。

### 4.4 撞车

- **同一人物两条链**：`peiqi → night, grudge`（一恩一仇，可接受，但玩家视角"裴七一边还你一夜、一边记你仇"，需要 lead 确认叙事是否讲得通）。
- **重复账名**：`save` 链两处 `note:'小满记着雾林里那条命'`（35 条账名中 2 条重复），同一世若都触发，命簿会出现两行同文。

---

## 5. 300 世触达汇总（可作验收基线）

| 指标 | 数值 |
|---|---|
| 世数 | 300（每年两次抽卡，随机选项） |
| 每世结束账上平均挂账 | 0.2 条 |
| 散账（shelved/lapsed/refused） | 447 笔 |
| 8 条开头链开过 | 191–201 世（64–67%） |
| 第二幕转化（night/lend/save/grudge） | 68/193、83/201、64/193、119/192 |
| 第二幕转化（swordlend/herbhelp/jiangdan 三分支） | 70/192、44/191、59/191 |
| med 第一幕 | **0/195** |
| `coal/rub/boy/tea` 第一幕 | 210/198/195/194 世（无 opener，被动触发） |

---

## 6. 自检原始输出

`node out/A-05/audit.mjs`（完整原文见 `out/A-05/audit.out.txt`，此处贴首尾与关键段）：

```
## 1. 链清单（运行时合并后）

chain	人物	开头卡	场景	年龄	opts(记账)	幕数	分支	开头字	回响字
lend	shen	lg_lend_open	gate/plaza/map/library	20-55	2/3	2	-	139	190
med	chen	lg_med_open	alchemy/map/gate	18-60	1/3	2	-	188	208
night	peiqi	lg_night_open	forest/map/gate	20-60	1/3	2	-	187	179
save	xiao	lg_save_open	forest/map	22-60	1/3	2	-	152	199
grudge	peiqi	lg_grudge_open	sword/plaza/map	24-65	2/3	2	-	140	190
swordlend	baitang	lg_swordlend_open	sword/plaza/map/gate	21-60	3/3	5	lend,forge,deal	136	348
herbhelp	qingwu	lg_herbhelp_open	map/forest/gate/alchemy	20-55	3/3	5	pill,herb,promise	133	382
jiangdan	jiangyi	lg_jiangdan_open	realm/map/forest/tribulation	24-65	3/3	5	eat,refuse,keep	137	359
```

```
## 6. 撞车检查

同一人物多链：peiqi → night, grudge
重复 note：小满记着雾林里那条命（save / save）
重复 note：小满记着雾林里那条命（save / save）
账名共 35 条，去重后 33 条
```

`node out/A-05/med-probe2.mjs`：

```
300 世里真正落下 lg_med_chen 的世：71
落账年（升序）: 65,66,67,...（见 §3.3）
落账年 ≤32（能赶上第一幕）：0 世；>32（必被 41 岁 chen_new 搁下）：71 世
结局分布: {"fired":0,"shelved":71,"lapsed":0,"pending":0}
```

`node scripts/sim-events.mjs 40`：

```
一生 80 年平均 0.80 次/年，共 64.0 次
事件种类 61，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```

---

## 7. 改动文件清单

**源码 0 改动。** 新增：

| 文件 | 用途 |
|---|---|
| `out/A-05/audit.mjs` | 链清单/机制扫描/300 世触达 |
| `out/A-05/med-probe.mjs` | med 断链定向复现（按开账年） |
| `out/A-05/med-probe2.mjs` | 300 世 med 落账年份分布 |
| `out/A-05/audit.out.txt` | 原始输出 |
| `out/A-05/SELFTEST.txt` | 命令与输出汇总 |
| `out/A-05/REPORT_A-05.md` | 本报告 |

---

## 8. 待 lead 定 / 风险

1. **med 修法**：A/B/C/D 四选一（§3.5）。我建议 A 立即止血 + C 治根，但 C 影响全局抽卡，需 lead 实机前面板核对。
2. **「转 / 替还 / 以命抵」是否补**：属代码线（K-01 账本 2.0 收尾），我无权改。若 1.0 不补，建议把 UI 与文档口径改成"四条"，别再写六机制。
3. **`jiangdan` 的 `+4 / −3 寿元上限`**：与"寿元上限 +1 极少"直接冲突，是数值异常还是设计（换取渡劫加成），需 lead 定。
4. **peqi 双链**的叙事先后：night（恩）与 grudge（仇）谁先谁后，现无互斥；同一世两条都开，玩家会读到"他既欠我一夜又记我仇"。
5. **未验证**：ext1~ext9 空表意味着 C-01~C-09 交付后本报告的数字会变；届时需重跑 `out/A-05/audit.mjs`（脚本已设计为可复跑）。

## 9. 下一轮建议

- 先把「开头卡被主线挤到 60 岁后」当成 P0：它同时压着 8 条链的开头、也解释了 A-04 里"账本几乎为空"的观感。
- 章末 4 条单幕链：要么补第二幕（各 +1 张回响），要么在命簿里明确标"这一笔不用还"。
