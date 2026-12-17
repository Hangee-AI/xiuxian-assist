# REPORT_C-20 · 执尺长老 measure_elder 三幕链（测灵 / 复测 / 改命）

- 卡：C-20 ｜ 轨：C（账本链） ｜ 提交：`deliver/C-20`（分支，内容提交见文末）
- 交付文件：`src/data_ledger_ext20.js`（1 条链 = 开头 1 张 + 回响 2 张；开头 3 选项、回响各 3 选项；正文 1,512 汉字；`res` 42–52 字）
- 报告：`docs/handoff/REPORT_C-20.md`（本文件）

## 完成内容（逐条对卡面）

- 先确认人物：`measure_elder` 在 `PEOPLE` 里（`src/data_people_ext.js:85`，词条名「执尺长老」，`title: '测灵殿 · 执尺'`，`role: '测灵长老'`，`scene: 'plaza'`），且已由 `data_people.js` 末尾并入总表，validator 的 `人物 40` 一项通过。未新增人物、物品或系统字段。
- 写 `src/data_ledger_ext20.js`，链名 `lingce`，开头卡 `lg_lingce_open`；`who:'measure_elder'`、账面 `name:'执尺长老'`；`scenes:['plaza','gate']`，年龄窗口 22–45。
- 开头「测灵」：秋分测灵殿，长老眼睛不行了，把乌木尺递过来让你念。3 选项：
  - 「照实念：一寸（−1 年）」：**记账**（`kind:'pact'`、`due +8`），真实代价是留下替他抄完这一秋的册子并每年秋分对一遍名；亲疏 +12、功德 +6。
  - 「往里挪半分（−1 年）」：**不按他的期待来**，仍记账（`kind:'pact'`、`due +8`），把卡在一寸与一寸半之间的数念成中品；亲疏 +2、业力 +1。
  - 「把尺递回去」：拒绝，亲疏 −6、`log omen`，链不开。
- 第一幕「复测」：又一个秋天在册复测，当年那孩子自己按手，尺尾到一寸半停住，抬头问「上回是谁念的」。3 选项：
  - 「说是我念的」：`ledgerSettle` + `next(stage:1)`，亲疏 +14、功德 +8。
  - 「把册子推给他看」：`ledgerSettle` + `next(stage:1)`，悟 +1、亲疏 +8。
  - 「说等长老出来」：不 settle，只把 `due +5`、`shown:-99`，账继续挂着（亲疏 −4）。
- 第二幕「改命」：山下开油坊的拿四块灵石加一包红糖，要给儿子从一分挪到中品（才有月例、才说得上亲事），长老把尺推过来只说「你念」。3 选项全部 `ledgerSettle`、均不 `next`：
  - 「照尺念：一寸」：亲疏 +14、功德 +10。
  - 「收下灵石，念一寸半（+4 灵石）」：灵石 +4、业力 +1、亲疏 −8、`log evil`。
  - 「合上名册，说今天不判」：`ledgerSettle(..., 'refused')`，亲疏 +4、功德 +6。
- 数值均在卡面区间：好感 +2~14 / −8、功德 +6~10、业力 +1（两处）、灵石 +4、耗时 −1 年；`log` 只用 `deed / bond / omen / evil`；每条记账都带 `who`、`name`、`amount:1`、`note`。

### 链一览

| chain | 人物 | 开头卡 id | 场景/年龄 | 账 kind/due | 两幕回响 | 选项数 |
|---|---|---|---|---|---|---|
| lingce | 执尺长老 `measure_elder` | `lg_lingce_open` | `plaza,gate` / 22–45 | `pact` / +8（两笔开头同因不同判） | 复测 → 改命 | 3 / 3 / 3 |

### 与既有内容的错开（读过的文件 / grep）

- 读了 `src/data_people_ext.js` 的 `measure_elder` 词条：bio 里「判错过一回」「有人拿灵石求改判词被拒」「尺是量山门还能拿出多少东西」「85 岁把尺交给你」——本链把这四件当底子，但**不重演**：判词是主角念的，改也是主角改的，长老从头到尾没改过一次。
- 读了 `src/data_events_ext4.js` 的 `a2e4_root_trace`（石台上那块浅的）：那张卡写测灵石上的浅坑与裂纹。本链不碰石台坑，只碰尺尾的红、判词册、朱砂、檐下石槽、炭盆。
- 主角自己的灵根不改写：那一段在 `src/scenes.js` 广场面板（`十六岁，你在测灵石上按下手印`），本链写的是替长老念别人的尺。
- grep 过 `测灵` / `复测` / `改命` / `lingce`：无同名事件标题、无同名链、无同 id；「照实念」「往里挪」这类桥段在既有事件卡里没有重复。
- 全链未让长老离开测灵殿，未让他再判错、未让他收灵石，符合词条「量完就报名字，多余的话一句不说」。

## 条数统计 / 自检输出（贴原始输出尾部）

- `node --check src/data_ledger_ext20.js`：

```
CHECK_OK
```

- `node scripts/validate-content.mjs`：

```
事件 551 · 心事 183 · 账本开头 35 · 回响链 39 · 人物 40

-- 4. 因果链 · 结构 --
   [PASS] 39 项 · 开头 35 张 / 回响 39 链 · three-act 30 · legacy-single 4 · branched 5 · 错误 0 · 提示 1
-- 5. 因果链 · 运行时闭合 --
   [PASS] 35 项 · 模拟 35 条 / 59 个开头选项 · 错误 0 · 提示 0
-- 6. 扩展包接线 / id 前缀 --
   [PASS] 54 项 · ext 开头 27 / ext 链 27 · 错误 0 · 提示 0
-- 7. 数值阈值 / log 类型 --
   [PASS] 1750 项 · 扫描 1750 个 fx · 错误 0 · 提示 0

-- 问题明细 --
   [WARN] EVENTS — 标题重复 2 次：「丹房起火」
   [WARN] LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔（brief 建议 ≥2）

汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
```

两条 WARN 都是 baseline 既有（`丹房起火` 标题重复、`med` 第一幕只有 1 个 `next`），与本卡无关。`--verbose` 里本链的模拟路径：

```
lingce 开头选项 0：「复测」[advanced/advanced/deferred] → 「改命」[settled/settled/settled] → 收束
lingce 开头选项 1：「复测」[advanced/advanced/deferred] → 「改命」[settled/settled/settled] → 收束
```

- `node scripts/test-ledger.mjs`：

```
===== 222 PASS / 0 FAIL =====
```

- `node scripts/sim-events.mjs 40`：

```
一生 80 年平均 0.80 次/年，共 64.0 次
事件种类 78，最多：o_pick×480 goal_pick×480 mt_calamity×360 q2_57_bigmeet2×40 s07_stele×40 q2_59_duel×40
```

> `事件种类` 一项随 40 世抽样在 78/79 之间浮动（baseline 同样如此，连跑三次见过 79 79 78），与本次新增链无关；`0.80 次/年 / 64.0 次` 与 baseline 一致。

## 与谁有依赖 / 待 lead 定事项

- **称谓**：卡面写作「测灵执事」，`PEOPLE` 里的词条名是「执尺长老」（`title: 测灵殿 · 执尺`）。本链 `who` 用真 id `measure_elder`，账面显示与正文都按词条叫「执尺长老」。如果 lead 要统一改叫「测灵执事」，得同时改 `data_people_ext.js` 的 `name/title` 和本链的 `name` 与正文两处「执尺长老」。待 lead 定。
- **链名**：`scripts/validate-content.mjs:662` 的开头卡正则只允许 `lg_[a-z0-9]+_open`（chain 段不能带下划线），所以链名取 `lingce`，没有用 `measure_elder` 一类两段式。若 S-18 已建议别的键名，需要放宽 validator 或由 lead 统一改名。
- **「七年一复测」**：本链自设的山门规矩（每七年对一遍在册的名册、在册的都按一回手），只是正文说法，没有新增系统字段、也没有新增 flag。若与主线/章节已有设定冲突，可换成「清查名册」的笼统说法，待 lead 定。
- 第二幕 `next` 是 `years: 10`（到期在四十多岁到五十出头），第三幕因此落在长老还坐得住的年纪。若 lead 觉得链太长，可压到 6 年。
- 与主线没有接线：本链不读也不写任何主线 flag；「改命」那一幕与词条 bio 的「拿灵石求改判词」是同一类事、不是同一件，没有回收主线。

## 已知不足 / 下一步

- 回响两张卡没写 `scene`，沿用开头账写入的 `scene:'plaza'`，到期在广场弹出；若 lead 希望第一幕能在 `map` 触发，需要把 `ledgerAdd` 的 `scene` 改成 `any`。
- 孩子与开油坊的都是单次 NPC，正文只以「他」「山下开油坊的」称呼，没进 `PEOPLE`/`NPCS`，不需要新增人物；若之后要让他们再出场，需 lead 建 id。
- 本卡只改 `src/data_ledger_ext20.js` 与本报告；未跑 build-*/vite/release-check/publish，未推 `main`，未 force push。
