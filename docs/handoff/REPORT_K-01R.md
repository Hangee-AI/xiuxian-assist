# REPORT_K-01R · 账本 2.0 收尾返工（Q6 推掉 −8 / Q7 链账保护 / 169 条 Node 用例）

> 交付方式：push 分支 `deliver/K-01R`（按 `START_HERE_CLONE.md` §8 / `RULINGS` §6 / `CLOUD_OPS` §11.1）。
> 基线：`origin/main` @ `acc01e5`（开工时实际 fetch 到的 main）。
> 允许改的 4 个文件里动了 3 个：`src/life.js`、`src/scenes.js`、`scripts/test-ledger.mjs`（新建）；`docs/handoff/REPORT_K-01R.md` 即本报告。
> 没碰 `src/data_ledger*.js` / 任何 `data_*.js` / `scenes.html` / `index.html` / `src/main.js` / `release-check.mjs` / `publish.sh`；没跑构建、发布、实机；没推 `main`，没 force。

## 给 lead 的短版

- **Q6 已改**：`refuse` 好感代价 −3 → **−8**，注释、`ledgerOffers` 的 note、`ledgerAct` 的 toast 文案同步成「亲疏 −8」；业 +1、问心 −2% 不变。
- **Q7 已改**：有回响卡的链账，在第一次回响露面之前、且未到期时，`ledgerOffers` 把「了结 / 以物抵」置灰并给原因，`ledgerAct` 同一道闸再拦一次；「缓几年 / 推掉」照旧可用。第一次回响弹出时写 `e.chainSeen`（年份），缓几年重置 `shown` 不会把锁重新打开；到期后按常规可结；非链账（`LEDGER_RETURNS` 里没有这个 chain）行为完全不变。
- **测试已入库**：`scripts/test-ledger.mjs`，**169 PASS / 0 FAIL**（K-01 的 149 条按 `REPORT_K-01.md` §2.2 重整 + K-01R 新增 20 条）。`validate-content` ERROR 0 / WARN 2；`sim-events 40` 正常。
- **想请 lead 实机确认**：因果面板里链账未露面时，两个灰按钮 + 行内黄字是否读得懂；以及「推掉」−8 的手感（这是 Q6 拍板值，代码无歧义）。

---

## 1. 改动文件清单

| 文件 | 位置 | 改了什么 |
|---|---|---|
| `src/life.js` | L4308–4315 注释 | 「推掉」代价说明 −3 → −8；补一段链账保护说明 |
| `src/life.js` | L4326–4350（新增 3 个内部 helper） | `ledgerChainReturns` / `ledgerChainSeen` / `ledgerChainLocked` |
| `src/life.js` | L4353 `ledgerOffers` | 计算 `chainLock`；锁住时 `settle.ok=false`、`barter.ok=false` 并改 note；返回值多一个 `chainLock` 给 UI |
| `src/life.js` | L4391 `ledgerAct` | `settle` / `barter` 进入前先过同一道链账闸，返回 `{ ok:false, msg }`，不删账、不动资源 |
| `src/life.js` | L4459–4463 `refuse` 支 | `addFavor(..., -3)` → `-8`；toast 改「推掉了。业 +1，亲疏 −8，问心损了一分。」 |
| `src/life.js` | L4489–4492 `ledgerEventFor` | 回响卡真正弹出时写 `e.shown = year` 与 `e.chainSeen = year` |
| `src/scenes.js` | L8046–8052 `ledgerRow` | 链账被锁时行内多一行黄字说明；按钮仍走 `off.ok` 的 disabled，tooltip 用新的 note |
| `src/scenes.js` | L8092 `panelLedger` | 底部操作说明补一句「链上的旧事要等它先找上门，那之前了结/以物抵是灰的」 |
| `scripts/test-ledger.mjs` | 全文件（新） | 169 条 Node 断言；只 import `../src/life.js`，不依赖 DOM |
| `docs/handoff/REPORT_K-01R.md` | 全文件（新） | 本报告 |

`git diff --stat`（相对 `origin/main`，新增文件在 commit 后计入）：

```
 src/life.js               | 56 ++++++++++++++++++++++++++++++++++++++++++++------
 src/scenes.js             |  7 +++++--
 scripts/test-ledger.mjs   | 408 ++++++++++++++++++++++++++++++++++++++++++++++++++++++
 docs/handoff/REPORT_K-01R.md | ...
```

---

## 2. Q6：「推掉」好感 −3 → −8

**改前**：`ledgerAct` 的 `refuse` 支 `addFavor(state, e.who, -3)`，`ledgerOffers` 的 note 写「亲疏 −3」。

**改后**：

- 数值：`addFavor(..., -8)`（`addFavor` 自带 0..100 钳制，低亲疏不会变成负数）。
- 文案：note 与 toast 都写「亲疏 −8」；注释同步。
- 不变：业 +1（仍由 `log(state, 'evil', ...)` 记）、问心 −2%（`ledgerMood` 读 `refused`，未改）、推掉仍写 `ledgerLost[id].why='refused'`。

**回滚**：把 `refuse` 支的 `-8` 改回 `-3`，L4385（note）与 L4463（toast）的「−8」改回「−3」即可，无数据迁移。

---

## 3. Q7：链账保护

### 3.1 判定口径（照 `RULINGS` §七 Q7）

一条账算「链账」当且仅当 `LEDGER_RETURNS[e.chain]` 是非空数组；普通欠/恩/仇/约的 `chain` 即使等于 id，也不在 `LEDGER_RETURNS` 里，按非链账处理。

链账算「已露面」满足任一：

1. `e.chainSeen` 是有限数且 ≥ 0（K-01R 新增，回响卡弹出时写入年份）；
2. `e.shown` 是有限数且 ≥ 0（K-01 老档已有的曝光标记）；
3. `e.stage >= 1`（已经挂到第二笔，说明第一幕回响已经发生过）。

**锁住条件**：`当前年 < e.due` 且「未露面」。也就是只锁「到期前的提前了结 / 以物抵」；到期后按常规可结。

### 3.2 行为变化

| 场景 | 改前 | 改后 |
|---|---|---|
| 链账未露面、未到期：点「了结」 | 可以，账当场消失 | 按钮 disabled；直接调 `ledgerAct` 也返回 `ok:false`，账与资源都不动 |
| 链账未露面、未到期：点「以物抵」 | 可以，扣药/符后消失 | 同上，disabled + 硬拦 |
| 链账未露面、未到期：缓几年 / 推掉 | 可用 | 仍可用（推掉付 Q6 的新代价） |
| 链账已弹过第一幕回响 | 可结 | 仍可结（`chainSeen` / `shown` 解锁） |
| 链账已到期 | 可结 | 仍可结（不再看是否露面） |
| 链账第二笔（stage≥1） | 可结 | 仍可结（保护只针对第一幕之前） |
| 非链账（无 `LEDGER_RETURNS`） | 可结 | 完全不变 |

### 3.3 为什么另记 `chainSeen`

`roll`（缓几年）会把 `e.shown` 重置成 `-99`。如果只用 `shown` 判断，玩家在第一幕回响后点一次「缓几年」，保护会重新锁上，体验上像 bug。因此 `ledgerEventFor` 弹出回响时另写 `e.chainSeen = l.year`，`roll` 不清它。

### 3.4 老档兼容

- 老档没有 `chainSeen`：`ledgerChainSeen` 退回看 `shown >= 0` / `stage >= 1`；两者都没有就按未露面保护。
- 老档缺 `shown` / `stage`：`ensure()` 已在 K-01 补成 `-99` / `0`，所以老档链账同样受保护。
- `ensure()` 没有新增任何字段（J16「合法账逐字段不变」仍 PASS），`chainSeen` 只在回响卡真正弹出时写入。

### 3.5 回滚

删掉 `ledgerChainReturns` / `ledgerChainSeen` / `ledgerChainLocked` 三个 helper，去掉 `ledgerOffers` 里的 `chainLock` 分支和 `ledgerAct` 的闸，删掉 `ledgerEventFor` 的 `e.chainSeen = l.year`，再撤掉 `scenes.js` 的两处提示即可；没有存档字段迁移（多出来的 `chainSeen` 即使留着也不会被别处读）。

---

## 4. 对 `src/scenes.js` 的影响面

只动 `panelLedger` / `ledgerRow` 的渲染，不动事件绑定：

1. `ledgerRow`（L8046–8052）：`off.chainLock` 为真时，在账目说明后面插一行黄字「链上的旧事还没找上门：等回响卡来过，或到期之后再了。」。按钮逻辑没变，仍是 `o.ok ? '' : ' disabled'`，所以 settle / barter 自动变灰；tooltip 用 `o.note`，与新 note 一致。
2. `panelLedger` 底部说明（L8092）：补一句链账规则，避免玩家把灰按钮当成坏档。
3. 没有新增 DOM 结构、class 或样式依赖；没有改 `data-lg-act` / `data-lg-id`，`bindLedger` 原样。
4. 未实机（沙箱无 Chrome / 构建），只做静态审查 + `node --check`。**建议 lead 实机看一处**：抽到 `lg_night_open` / `lg_med_open` 后进「因果」，确认两个灰按钮 + 黄字的位置不挤压行高。

---

## 5. 测试用例数

- `scripts/test-ledger.mjs` 共 **169 条**：
  - A–J 组 = K-01 的 **149 条**（A12 / B15 / C37 / D17 / E9 / F5 / G12 / H13 / I8 / J21），按 `REPORT_K-01.md` §2.2 的用例名与断言逐条重整。原脚本在 `/tmp/k01/`，从未入仓库，本次是**按报告输出重建**，覆盖范围与 149 条一致。
  - K 组 = K-01R 新增 **20 条**：Q6 三条（数值 / note / toast）、Q7 十七条（锁 settle、锁 barter、缓推仍可用、绕过按钮硬拦 ×2、到期解锁、shown 解锁、chainSeen 解锁、缓后不重锁、非链账不受影响、老档保护 + 老档到期仍能弹 + 露面解锁、stage1 不锁）。
  - 另外 D 组覆盖到期/宽限/散账边界，J 组覆盖老档字段修复，K14 专门覆盖「老档缺 shown/stage」。
- 退出码：0（`failN > 0` 时 `process.exit(1)`）。

---

## 6. 自检原始输出

### 6.1 语法

```
$ node --check src/life.js
$ node --check src/scenes.js
$ node --check scripts/test-ledger.mjs
ALL_SYNTAX_OK
```

（三条命令均无输出、退出 0；`ALL_SYNTAX_OK` 是串联命令的标记。）

### 6.2 `node scripts/test-ledger.mjs`（退出 0）

```
== A. ledgerAdd 边界 ==
PASS A1 amount<=0 → 1 · got=1 want=1
PASS A2 stage 缺省 → 0 · got=0 want=0
PASS A3 opened=year · got=20 want=20
PASS A4 同 id 不重复挂 · got=1 want=1
PASS A5 无 id → null · got=null want=null
PASS A6 due 在过去 → 钳到今年 · got=20 want=20
PASS A7 due 超过余寿视野 → 钳 horizon · got=56 want=56
PASS A7b due 不越过寿元 · got=true want=true
PASS A8 非法 kind → favor · got=favor want=favor
PASS A9 NaN amount → 1 · got=1 want=1
PASS A10 NaN due → year+8 · got=28 want=28
PASS A11 负 stage → 0 · got=0 want=0

== B. ledgerOffers ==
PASS B1 debt 未到期 催还 +2 · got=true want=true
PASS B2 debt 到期 本息 +3 · got=true want=true
PASS B3 debt 未到期可缓 · got=true want=true
PASS B4 favor 收下 灵石 +6 · got=true want=true
PASS B5 grudge 没钱→赔礼不可点 · got=false want=false
PASS B6 grudge 赔礼价 4 · got=true want=true
PASS B7 grudge 有钱→可赔礼 · got=true want=true
PASS B8 pact 践约价 2 · got=true want=true
PASS B9 pact 可践约 · got=true want=true
PASS B10 袋里无药符→以物抵不可点 · got=false want=false
PASS B11 有药→以物抵可点 · got=true want=true
PASS B12 缓几年两次上限 · got=false want=false
PASS B13 已到期不能缓 · got=false want=false
PASS B14 推掉永远可点 · got=true want=true
PASS B15 空账 → null · got=null want=null

== C. ledgerAct ==
PASS C1 debt 提前催 ok · got=收回了 2 块灵石。 want=收回了 2 块灵石。
PASS C2 debt 提前催 灵石 +2 · got=2 want=2
PASS C3 debt 提前催 好感 −1 · got=29 want=29
PASS C4 debt 了结后离账 · got=0 want=0
PASS C5 debt 了结写 ledgerDone · got=20 want=20
PASS C6 已了结的 id 不再挂 · got=null want=null
PASS C7 debt 到期本息 +3 · got=3 want=3
PASS C8 到期不扣好感 · got=30 want=30
PASS C9 favor 换灵石 +6 · got=6 want=6
PASS C10 favor 给功德 +2 · got=2 want=2
PASS C11 favor 好感 +1 · got=31 want=31
PASS C12 grudge 钱不够 → ok:false 且不删账 · got=赔礼要 4 块灵石，你袋里不够。 want=赔礼要 4 块灵石，你袋里不够。
PASS C13 钱不够不动灵石 · got=3 want=3
PASS C14 grudge 赔礼 ok · got=赔了 4 块灵石，仇揭过去了。 want=赔了 4 块灵石，仇揭过去了。
PASS C15 赔礼 −4 灵石 · got=6 want=6
PASS C16 赔礼 业 −1 · got=1 want=1
PASS C17 pact 践约 −2 灵石 · got=3 want=3
PASS C18 以物抵（药）ok · got=以物抵账，两清。 want=以物抵账，两清。
PASS C19 药 −1 · got=0 want=0
PASS C20 无药有符 → 用符 · got=0 want=0
PASS C21 药符都没有 → ok:false · got=袋里没有可抵账的东西（草药 / 符 各 1 件）。 want=袋里没有可抵账的东西（草药 / 符 各 1 件）。
PASS C22 抵不了账不消失 · got=1 want=1
PASS C23 缓几年 ok · got=往后推了四年（第 34 年到期）。 want=往后推了四年（第 34 年到期）。
PASS C24 due +4 · got=34 want=34
PASS C25 rolled=1 · got=1 want=1
PASS C26 shown 重置 · got=-99 want=-99
PASS C27 缓账好感 −1 · got=29 want=29
PASS C28 第三次不能缓 · got=这条账已经缓过两回了，再缓就成赖了。 want=这条账已经缓过两回了，再缓就成赖了。
PASS C29 到期后不能缓 · got=已经到期了，缓不了。 want=已经到期了，缓不了。
PASS C30 推掉 ok · got=推掉了。业 +1，亲疏 −8，问心损了一分。 want=推掉了。业 +1，亲疏 −8，问心损了一分。
PASS C31 推掉 业 +1 · got=1 want=1
PASS C32 推掉 好感 −8 且不为负 · got=0 want=0
PASS C33 推掉记 refused · got=refused want=refused
PASS C34 推掉后不再挂 · got=0 want=0
PASS C35 账不存在 → ok:false · got=这条账已经不在了。 want=这条账已经不在了。
PASS C36 未知动作 → ok:false · got=不认得这个动作。 want=不认得这个动作。
PASS C37 未知动作不删账 · got=1 want=1

== D. 到期与过期 ==
PASS D1 到期计数 0 · got=0 want=0
PASS D2 到期计数 1 · got=1 want=1
PASS D3 ledgerLeft 归零 · got=0 want=0
PASS D4 宽限最后一年不散 · got=1 want=1
PASS D5 三次抽卡后散账 · got=0 want=0
PASS D6 散账记 lapsed · got=lapsed want=lapsed
PASS D7 散账日志有字 · 那个人借的那笔灵石，到最后一回也没还上。
PASS D8 同一次抽卡里连走三次结算不算三次过期 · got=1 want=1
PASS D9 人走了 → shelved · got=shelved want=shelved
PASS D10 shelved 不算过期 · got=0 want=0
PASS D11 到期弹出第一幕 · got=lg_lg_night_peiqi_0 want=lg_lg_night_peiqi_0
PASS D12 第一幕收账 · 剩余 1 条
PASS D13 挂上第二笔 stage1 · got={"id":"lg_night_peiqi_2","stage":1,"due":31} want={"id":"lg_night_peiqi_2","stage":1,"due":31}
PASS D14 第二笔 due 十年后 · got=31 want=31
PASS D15 第二幕能弹 · got=lg_lg_night_peiqi_2_1 want=lg_lg_night_peiqi_2_1
PASS D16 第二幕收束不再挂账 · got=0 want=0
PASS D17 第二幕记 ledgerDone · got=31 want=31

== E. ledgerMood ==
PASS E1 空账 0 · got=0 want=0
PASS E2 清 3 笔 +3% · got=0.03 want=0.03
PASS E3 清账加成封顶 +5% · got=0.05 want=0.05
PASS E4 推 2 笔 −4% · got=0.04 want=0.04
PASS E5 推+过期封底 −6% · got=0.06 want=0.06
PASS E6 总 delta = up − down · got=-0.06 want=-0.06
PASS E7 老档数值型 lost 记在过期 · got=1 want=1
PASS E8 清 2 推 1 = +2% −2% = 0 · got=0 want=0
PASS E9 shelved 不计问心 · got=0.01 want=0.01

== F. tribScore ==
PASS F1 业 5 → −0.2 · got=-0.2 want=-0.2
PASS F2 下限 0.05 不被击穿 · got=0.05 want=0.05
PASS F3 清账进了渡劫率 +5% · got=0.55 want=0.55
PASS F4 推掉进了渡劫率 −6% · got=0.44 want=0.44
PASS F5 上限 0.75 · got=0.75 want=0.75

== G. endingOf ==
PASS G1 渡劫失败 → 雷 · got=thunder want=thunder
PASS G2 门后走出 → 出 · got=out want=out
PASS G3 还剑 → 还 · got=return want=return
PASS G4 换命 → 推 · got=push want=push
PASS G5 回头 → 回 · got=back want=back
PASS G6 登台 → 碑 · got=stele want=stele
PASS G7 默认 → 无名 · got=nameless want=nameless
PASS G8 二次登台有专句 · 雷散了。山上的碑多了一块，最上面那一行刻得很深。后来有人来拓字，拓下来才发现：那一行底下，还压着六个名字。你是第七个。你没有白上来——碑比去年高了一寸。这道雷，你站了两次才站住。第二次，没有人替你数。他这辈子没做成什么大事，欠的几笔账倒是都还了。
PASS G9 到期账进判词 · 雷散了。山上的碑多了一块，最上面那一行刻得很深。后来有人来拓字，拓下来才发现：那一行底下，还压着六个名字。你是第七个。你没有白上来——碑比去年高了一寸。账上还有 1 笔账到了日子没清。你带着它们上的台。他这辈子没做成什么大事，欠的几笔账倒是都还了。
PASS G10 推掉账进判词 · 雷散了。山上的碑多了一块，最上面那一行刻得很深。后来有人来拓字，拓下来才发现：那一行底下，还压着六个名字。你是第七个。你没有白上来——碑比去年高了一寸。你亲手推掉过 1 笔账。山不催，雷记得。他这辈子没做成什么大事，欠的几笔账倒是都还了。
PASS G11 空 state 不抛错 · got=thunder want=thunder
PASS G12 判词都是非空数组 · got=0 want=0

== H. ledgerEventFor ==
PASS H1 未到 due+2 不跨场景 · got=null want=null
PASS H2 没弹过不写 shown · got=-99 want=-99
PASS H3 对的场景弹出 · got=lg_h_1_0 want=lg_h_1_0
PASS H4 弹过写 shown=今年 · got=23 want=23
PASS H5 同年不重复弹 · got=null want=null
PASS H6 迟到两年→哪儿都算数 · got=lg_h_1_0 want=lg_h_1_0
PASS H7 stage1 取第二条回响 · got=lg_h_2_1 want=lg_h_2_1
PASS H8 stage1 标题是第二条 · got=H·第二幕 want=H·第二幕
PASS H9 stage 越界钳到最后一幕 · got=H·第三幕 want=H·第三幕
PASS H10 没有回响的链 → null 不抛错 · got=null want=null
PASS H11 老档缺 amount/stage 仍能弹 · got=lg_h_5_0 want=lg_h_5_0
PASS H12 老档 stage 归一为 0 · got=0 want=0
PASS H13 分岔链取对应支 · got=剑还回来了 want=剑还回来了

== I. 汇总与多账 ==
PASS I1 总数 3 · got=3 want=3
PASS I2 到期 1 · got=1 want=1
PASS I3 三年内 1 · got=1 want=1
PASS I4 下一条取最早到期 · got=i_1 want=i_1
PASS I5 排序按 due · got=["i_1","i_3","i_2"] want=["i_1","i_3","i_2"]
PASS I6 多账时只弹最早一笔 · got=lg_i_1_0 want=lg_i_1_0
PASS I7 弹出卡带账本样式字段 · got=恩 want=恩
PASS I8 卡上选项数与数据一致 · got=3 want=3

== J. 老档迁移 ==
PASS J1 坏行被丢掉 · got=1 want=1
PASS J2 stage 补 0 · got=0 want=0
PASS J3 amount 补 1 · got=1 want=1
PASS J4 opened 不晚于 due · got=28 want=28
PASS J5 字符串 due 收回数字 · got=40 want=40
PASS J6 字符串 amount 收回数字 · got=2 want=2
PASS J7 未知 kind 收回 favor · got=favor want=favor
PASS J8 chain 缺省用 id · got=j8 want=j8
PASS J9 scene 缺省 any · got=any want=any
PASS J10 due 为空回落今年 · got=30 want=30
PASS J11 opened 坏值回落 · got=30 want=30
PASS J12 shown 补 -99 · got=-99 want=-99
PASS J13 老档那笔到期能弹 · got=lg_j_old1_0 want=lg_j_old1_0
PASS J14 老档账能出按钮组 · got=true want=true
PASS J15 老档账能了结不抛错 · got=人情换成了 4 块灵石。 want=人情换成了 4 块灵石。
PASS J16 合法账逐字段不变 · got={"id":"j_keep","chain":"med","kind":"pact","who":"chen","name":"陈执事","amount":3,"opened":18,"due":28,"scene":"alchemy","note":"n","stage":1,"branch":"b","shown":19} want={"id":"j_keep","chain":"med","kind":"pact","who":"chen","name":"陈执事","amount":3,"opened":18,"due":28,"scene":"alchemy","note":"n","stage":1,"branch":"b","shown":19}
PASS J17 悟为坏值时 tribScore 不出 NaN · got=0.05 want=0.05
PASS J18 信物为坏值时 tribScore 不出 NaN · got=0.05 want=0.05
PASS J19 出结局仍是 出 · got=out want=out
PASS J20 出结局不写上台/雷记得 · 门里没有路，也没有光。你回头看了一眼：井、碑、墙角的扫帚。 / 都在。都没动。 / 你走出去的时候，山门外的雾往两边让了让。 / 碑上没有你的名字——走出去的人，不算死在这座山上。 / 他这辈子没做成什么大事，欠的几笔账倒是都还了。
PASS J21 渡劫结局仍写上台 · 雷散了。山上的碑多了一块，最上面那一行刻得很深。后来有人来拓字，拓下来才发现：那一行底下，还压着六个名字。你是第七个。你没有白上来——碑比去年高了一寸。账上还有 1 笔账到了日子没清。你带着它们上的台。他这辈子没做成什么大事，欠的几笔账倒是都还了。

== K. K-01R：Q6 推掉 −8 / Q7 链账保护 ==
PASS K1 Q6 推掉 好感 50 → 42 · got=42 want=42
PASS K2 Q6 推掉 note 写亲疏 −8 · 赖账：业 +1、亲疏 −8、问心 −2%
PASS K3 Q6 推掉 toast 写亲疏 −8 · 推掉了。业 +1，亲疏 −8，问心损了一分。
PASS K4 Q7 链账未露面 了结置灰 · got=false want=false
PASS K5 Q7 链账未露面 以物抵置灰 · got=false want=false
PASS K6 Q7 缓/推仍可用 · got=true/true want=true/true
PASS K7 Q7 绕过按钮了结被拦 · got=false want=false
PASS K7b Q7 拦下后账还在 · got=1 want=1
PASS K7c Q7 拦下后好感不动 · got=50 want=50
PASS K8 Q7 绕过按钮以物抵被拦 · got=false want=false
PASS K8b Q7 拦下后药还在 · got=1 want=1
PASS K9 Q7 到期后按常规可结 · got=true want=true
PASS K10 Q7 回响露过面可结 · got=true want=true
PASS K11 Q7 chainSeen 标记可结 · got=true want=true
PASS K12 Q7 缓过之后不再锁回去 · got=true/-99 want=true/-99
PASS K13 Q7 非链账不受影响 · got=true want=true
PASS K14 Q7 老档缺 shown/stage 仍受保护 · got=false want=false
PASS K14b Q7 老档到期仍能弹回响 · got=lg_lg_night_peiqi_0 want=lg_lg_night_peiqi_0
PASS K14c Q7 露面后老档解锁 · got=true want=true
PASS K15 Q7 第二笔链账不再锁 · got=true want=true

===== 169 PASS / 0 FAIL =====
```

### 6.3 `node scripts/validate-content.mjs`（退出 0）

```
================================================================
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
================================================================
```

### 6.4 `node scripts/sim-events.mjs 40`（退出 0）

```
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 64，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```

---

## 7. 待定 / 风险

1. **Q6 的 −8 是拍板值，但没做数值校准**：0..100 尺度下，内容里的拒绝多在 −5~−6，散账是 −10/−5/−4，−8 落在「明显疼但不至于清零」的位置；如果 lead 实机觉得过重，只需改 L4460 一个数。
2. **Q7 只挡住了「提前」**：到期当天起就允许了结，这是 `RULINGS` Q7 的原话（「到 due 后按常规可结」）。如果目标是「第二幕回响到达率 ≥60%」，还需要 A-11 300 世复跑确认；单靠这一道闸不一定够——到期后玩家仍可能顺手点掉。是否把闸延到「到期 + 回响见过」属于更硬的玩法决定，**本卡没做，等 lead 定**。
3. **`chainSeen` 是新存档字段（每行一个数字）**：不进 `ensure` 的必填迁移，老档不补；只在新回响弹出时写。旧客户端读到会忽略，不影响读档。若 lead 不希望账本行出现新键，可以改成只依赖 `shown`/`stage`，但会牺牲「缓过之后不重锁」。
4. **UI 未实机**：灰按钮 + 行内黄字只做了静态审查；`title` 在 disabled 按钮上部分浏览器不弹，所以另给了行内文字。建议实机看 1440 / 390 两档的行高与换行。
5. **未跑 300 世 / 60 世 soak**：本卡自检按任务单只跑 `test-ledger` / `validate-content` / `sim-events`；链账到达率的前后对比归 A-11。若 lead 要，我可以补 `out/K-01R/soak.mjs` 再交一版数据。
6. **没有改 `release-check.mjs`**：它现有三项账本检查读的是 dist 文案，与本卡改动无冲突；构建/实机由 lead 做。

---

## 8. 未做的事（红线复核）

- 未改 `src/data_ledger*.js`、任何 `data_*.js`、`scenes.html`、`index.html`、`src/main.js`、`package.json`、`scripts/release-check.mjs`、`scripts/publish.sh`。
- 未跑 `vite` / `build-*` / `release-check`（仓库内）/ `publish.sh`；未部署；未实机。
- 未碰剑狱线、`dist/`、`assets/`、`public/`。
- 只推 `deliver/K-01R`；不推 `main`；不 force；token 只在 push 命令里用一次，没有写进 `.git/config` / 任何文件。

---

## 9. 交付 commit

- 分支：`deliver/K-01R`（基于 `origin/main` @ `acc01e5`）
- 代码 + 首版报告 commit：`60bb69c`（`fix(ledger): K-01R ...`）
- 随后一次 docs 提交只修正本报告里的两处行号与这一行 commit 记录；分支头以 `git log -1 deliver/K-01R` 为准。
- push 命令：

```bash
git push https://x-access-token:<token>@github.com/Hangee-AI/xiuxian-assist.git HEAD:deliver/K-01R
```
