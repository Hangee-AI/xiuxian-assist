# REPORT_K-01 · 账本 2.0 收尾（审查 + 修 bug + Node 状态机测试）

> 交付方式：**push 分支**（按 START_HERE_CLONE §8 / RULINGS §6 / CLOUD_OPS §11.1），不再交 zip。
> 分支 `deliver/K-01`，基线 `origin/main` @ `0c74825`（原开发分支 `assistant/K-01` 基于 `c27b90c`）。push 后补的 commit hash 见 §4。
> 允许改的 4 个文件里动了 3 个：`src/life.js`、`src/scenes.js`、`scripts/release-check.mjs`；`scenes.html` 未改（`.lg-*` 样式已齐，见 §2.6），故不提交。
> 未跑 `vite` / `build-*` / `release-check`（仓库内）/ `publish.sh`，未部署、未动 `main`/`assist`。**本版是「第一版待反馈」**：逻辑与 Node 测试通过，UI 未实机点过。

## 给用户的三行话（请转给 lead）

- 交了：账本 2.0 全量审查 + 6 处真 bug 修复（老档账弹不出、到期越过寿元、tribScore 会变 NaN、「出」结局写「上台」、账本顶上的路标不消、release-check 无 dist 崩栈）+ 149 条 Node 状态机用例（含老档迁移），全套 0 FAIL、0 异常。
- 自检：`node --check` 3 个文件 OK；状态机 149 PASS / 0 FAIL；60 世长跑 0 异常；`node scripts/sim-events.mjs 40` 正常；合入 `0c74825` 后复跑 32 条回归全过；`release-check` 只在 /tmp 的副本 + 假 dist 上验过控制流（仓库内未跑）。
- 想请 lead 定：①「推掉」的好感代价是 0..100 尺度上的 −3，比内容里的 ±5~18 轻太多，是否放大；②账本 2.0 的「提前了结」能在回响卡露面之前把链账吃掉（模拟里 81% 的新账没露面就被处理），链故事到不了第二幕，要不要给链账加保护。


---

## 1. 已交内容

### 1.1 审查范围（WIP 全量 review，clone 无 diff 可比）

| 区块 | 读了什么 | 结论 |
|---|---|---|
| `ledgerAdd` / `ledgerSettled` / `ledgerActive` / `ledgerLeft` / `ledgerIsDue` / `ledgerSummary` | life.js L4184–4248 | 钳制逻辑正确（amount/stage/due 下界、horizon、`ledgerDone`/`ledgerLost` 防重挂）；发现 1 处到期日仍可越过寿元（见 §1.2-2） |
| `ledgerMood` 与上限 | L4256–4265 | `up` 封顶 +5%、`down` 封底 −6%、`shelved` 不计过失均正确；老档数值型 `ledgerLost` 已兼容 |
| `ledgerOffers` 四种 kind | L4268–4294 | 与 `ledgerAct` 的价目/开关逐条对齐（debt +amount(+1)、favor +2+2×amount、grudge 2+amount、pact 1+amount，药/符各 1，缓两年，推掉恒可点） |
| `ledgerAct` 四个 action | L4297–4367 | 失败路径不删账、不动资源；`refuse` 的业力靠 `log('evil')` +1，与文案一致；未知 action 返回 `ok:false` 且不删账 |
| `ledgerEventFor` | L4371–4430 | 优先级、`scene===ANY`、`due+2` 跨场景、`shown` 同年防重、branch 分岔、`resolving` try/finally 都成立；发现 2 处（见 §1.2-1、§1.2-5） |
| `ledgerTick` | L4471–4517 | 宽限 12 年、`drawN` 计次（同动作多次结算只算一次）、`shelved`/`lapsed` 分支与好感/业力都正确 |
| `tribScore` 业力项 + 问心项 | L1144–1174 | 业力 −0.04/点、问心 delta、上下钳 0.05/0.75 正确；发现 NaN 可穿出（§1.2-3） |
| `endingOf` | L6446–6481 | 七种 key 分支、`retried` 专句、到期/推掉两行都能出；发现「出」结局串词问题（§1.2-4） |
| `scenes.js`：`ledgerRow` / `panelLedger` / `bindLedger` / `panelBio` 问心 / 渡劫面板问心 / `data-ledger-jump` | scenes.js L3667、L6776–6790、L7014、L8039–8107 | 按钮 `data-lg-act` 与 `ledgerAct` 参数一致；失败只 toast 不重画是合理的；发现 2 处 UI 问题（§1.2-4、§1.2-5） |
| `scenes.html` `.lg-*` | L962–974、L2419–2424 | `.ledger-row`、`.lg-main/.lg-side/.lg-acts`、`btn[disabled]`、`.ledger-empty` 都在，本轮不需要改 |
| `release-check.mjs` 三项新检查 | L58–60 | 「因果账可操作 / 账本问心 / 因果操作按钮」三项已在，无需补；但脚本在无 dist 时直接抛 ENOENT（§1.2-6） |

### 1.2 修掉的 bug（都是行为级，不是格式）

1. **老档 / 手改档的账永远弹不出来**（`src/life.js` L383–404、L4415）
   `ledgerEventFor` 用 `e.stage` 直接下标：老档或导进来的档缺 `stage`（或写成字符串）时 `Math.min(undefined, n)` 变 NaN，`list[NaN]` 取不到卡就 `return null`。结果这一笔账到期不弹、也不报错，只能等宽限散账。
   修法：`ensure()` 里给 `l.ledger` 每行补齐 `chain/kind/amount/due/opened/stage/shown/scene`（只补坏掉的字段，合法账逐字段不动；`null`/`''` 不当 0 读，免得 due 收成 0 被当成过期）；`ledgerEventFor` 的 stage 再兜一层 `Math.max(0, …)|0` 并钳到末幕。非对象 / 没 id 的坏行顺手剔掉（否则 `ledgerActive` 排序会碰到 null）。

2. **到期日仍可能排到寿元之后**（`src/life.js` L4216–4223）
   注释写的是「别把到期日排到寿元后面去」，但 `horizon = year + Math.max(2, left*0.6)`：余寿只剩 1~2 年时，`max(2, …)` 会越过 `span`。70 岁后开头的链，第二幕 due 落在死后的年份，永远等不到。
   修法：`horizon = Math.min(span, year + Math.max(2, floor(left*0.6)))`，最晚在死的那一年到期。常规余寿（>3 年）行为完全不变。

3. **`tribScore` 可能返回 NaN，渡劫面板会显示「NaN%」**（`src/life.js` L1190）
   `wu`/`karma`/`bag.tally` 任一项在坏档里是字符串，整串加成变 NaN，最后的 `Math.max(0.05, Math.min(0.75, NaN))` 仍是 NaN，会一路写进 UI。
   修法：钳完再判 `Number.isFinite`，算不出来就按最保守的 0.05。

4. **「出」结局被写了「上台 / 雷记得」**（`src/life.js` L6482–6489）
   `endingOf` 的加句在 `endingOfBase` 之后无条件执行，而「出」是走出山门、不渡劫、没有雷。台词与结局 key 自相矛盾。
   修法：这两句只在 `r.key !== 'out'` 时拼。其余六种结局行为不变。

5. **账本顶上的「从命簿总览展开」永远不消**（`src/scenes.js` L8058–8061）
   `LEDGER_VIEW` 只在 `btn-ledger` 里清；从命簿「展开因果」进来之后，点任何「了结 / 缓几年」重画一次，那行路标就一直挂在账本顶上（`PERSON_VIEW`/`MIND_VIEW` 都有各自的重置路径，只有这里漏了）。
   修法：`panelLedger` 渲染时消费一次就清空。

6. **`release-check.mjs` 在无 dist 时崩栈**（L14–19、L40、L52）
   顶层 `read('dist/index.html')` 直接 ENOENT。clone、CI 未构建、`dist` 被清掉时都只能看到一坨栈，看不出「缺构建产物」。
   修法：缺 `dist/index.html` 时打一行 `FAIL dist 首页缺失 · 先跑构建（vite build）` + `1 项失败`、`exit 1`（退出码语义不变，仍是不通过）；`dist/assets`、`dist/scenes.js/html` 缺失也降级为空串/空数组，不再抛。三项账本检查原样保留。

### 1.3 顺带补的一处（WIP 写了变量没用上）

`panelBio` 里 `ledgerMoodPct` 算出来从来没进模板（死变量），命簿上看不到问心。按卡面「panelBio 问心」的本意，把 `问心 +N%（计入渡劫）` 写进「因果账」那一行（`src/scenes.js` L6786）。

### 1.4 测试资产（不进仓库）

- `/tmp/k01/state.test.mjs`：149 条状态机用例（A 边界 / B offers / C act / D 到期过期再欠 / E mood 上限 / F tribScore / G endingOf / H eventFor / I 多账 / J 老档迁移），`node` 直接 `import('./src/life.js')`，不依赖 DOM。
- `/tmp/k01/soak.mjs`：60 世长跑，每年真抽卡 + `applyOption` 选随机项 + 随机处置账本，查异常 / 问心越界 / tribScore 非数。
- `/tmp/k01/chain-reach.mjs`、`/tmp/k01/stage2-trace.mjs`：三幕链到达率与单世追踪（用于 §3 的待定项数据）。

---

## 2. 自检原始输出（逐字粘贴）

### 2.1 静态检查

```
$ node --check src/life.js → OK
$ node --check src/scenes.js → OK
$ node --check scripts/release-check.mjs →（下一条命令内）
```

（`node --check` 三个文件均无输出、退出 0；下面是合并跑的那次原文）

```
node --check src/life.js → OK
node --check src/scenes.js → OK
```

### 2.2 状态机测试（`node /tmp/k01/state.test.mjs /workspace/lingxu`，退出 0）

```
== A. ledgerAdd 边界 ==
PASS A1 amount<=0 → 1 · got=1 want=1
PASS A2 stage 缺省 → 0 · got=0 want=0
PASS A3 opened=year · got=20 want=20
PASS A4 同 id 不重复挂
PASS A5 无 id → null
PASS A6 due 在过去 → 钳到今年 · got=20 want=20
PASS A7 due 超过余寿视野 → 钳 horizon · got=76 want=76
PASS A7b due 不越过寿元 · due=80 span=80
PASS A8 非法 kind → favor · got="favor" want="favor"
PASS A9 NaN amount → 1 · got=1 want=1
PASS A10 NaN due → year+8 · got=28 want=28
PASS A11 负 stage → 0 · got=0 want=0

== B. ledgerOffers ==
PASS B1 debt 未到期 催还 +2 · got=true want=true
PASS B2 debt 到期 本息 +3
PASS B3 debt 未到期可缓
PASS B4 favor 收下 灵石 +6
PASS B5 grudge 没钱→赔礼不可点 · got=false want=false
PASS B6 grudge 赔礼价 4
PASS B7 grudge 有钱→可赔礼 · got=true want=true
PASS B8 pact 践约价 2
PASS B9 pact 可践约 · got=true want=true
PASS B10 袋里无药符→以物抵不可点 · got=false want=false
PASS B11 有药→以物抵可点 · got=true want=true
PASS B12 缓几年两次上限 · got=false want=false
PASS B13 已到期不能缓 · got=false want=false
PASS B14 推掉永远可点 · got=true want=true
PASS B15 空账 → null · got=null want=null

== C. ledgerAct ==
PASS C1 debt 提前催 ok · 收回了 2 块灵石。
PASS C2 debt 提前催 灵石 +2 · got=2 want=2
PASS C3 debt 提前催 好感 −1 · got=-1 want=-1
PASS C4 debt 了结后离账
PASS C5 debt 了结写 ledgerDone · got=20 want=20
PASS C6 已了结的 id 不再挂
PASS C7 debt 到期本息 +3 · got=3 want=3
PASS C8 到期不扣好感 · got=0 want=0
PASS C9 favor 换灵石 +6 · got=6 want=6
PASS C10 favor 给功德 +2 · merit 0→2
PASS C11 favor 好感 +1
PASS C12 grudge 钱不够 → ok:false 且不删账 · 赔礼要 4 块灵石，你袋里不够。
PASS C13 钱不够不动灵石 · got=3 want=3
PASS C14 grudge 赔礼 ok · 赔了 4 块灵石，仇揭过去了。
PASS C15 赔礼 −4 灵石 · got=6 want=6
PASS C16 赔礼 业 −1 · got=1 want=1
PASS C17 pact 践约 −2 灵石 · got=3 want=3
PASS C18 以物抵（药）ok · 以物抵账，两清。
PASS C19 药 −1 · got=0 want=0
PASS C20 无药有符 → 用符
PASS C21 药符都没有 → ok:false · 袋里没有可抵账的东西（草药 / 符 各 1 件）。
PASS C22 抵不了账不消失
PASS C23 缓几年 ok · 往后推了四年（第 34 年到期）。
PASS C24 due +4 · got=34 want=34
PASS C25 rolled=1 · got=1 want=1
PASS C26 shown 重置 · got=-99 want=-99
PASS C27 缓账好感 −1 · got=-1 want=-1
PASS C28 第三次不能缓 · 这条账已经缓过两回了，再缓就成赖了。
PASS C29 到期后不能缓 · 已经到期了，缓不了。
PASS C30 推掉 ok · 推掉了。业 +1，问心损了一分。
PASS C31 推掉 业 +1 · got=1 want=1
PASS C32 推掉 好感 −3 且不为负 · got=0 want=0
PASS C33 推掉记 refused · got="refused" want="refused"
PASS C34 推掉后不再挂
PASS C35 账不存在 → ok:false · 这条账已经不在了。
PASS C36 未知动作 → ok:false · 不认得这个动作。
PASS C37 未知动作不删账

== D. 到期与过期 ==
PASS D1 到期计数 0 · got=0 want=0
PASS D2 到期计数 1 · got=1 want=1
PASS D3 ledgerLeft 归零 · got=0 want=0
PASS D4 宽限最后一年不散
PASS D5 三次抽卡后散账
PASS D6 散账记 lapsed · got="lapsed" want="lapsed"
PASS D7 散账日志有字
PASS D8 同一次抽卡里连走三次结算不算三次过期
PASS D9 人走了 → shelved · got="shelved" want="shelved"
PASS D10 shelved 不算过期 · got=0 want=0
PASS D11 到期弹出第一幕 · lg_lg_night_peiqi_0
PASS D12 第一幕收账
PASS D13 挂上第二笔 stage1 · {"id":"lg_night_peiqi_2","stage":1,"due":31}
PASS D14 第二笔 due 十年后 · got=31 want=31
PASS D15 第二幕能弹 · lg_lg_night_peiqi_2_1
PASS D16 第二幕收束不再挂账
PASS D17 第二幕记 ledgerDone

== E. ledgerMood ==
PASS E1 空账 0 · got=0 want=0
PASS E2 清 3 笔 +3% · got=0.03 want=0.03
PASS E3 清账加成封顶 +5% · got=0.05 want=0.05
PASS E4 推 2 笔 −4% · got=0.04 want=0.04
PASS E5 推+过期封底 −6% · got=0.06 want=0.06
PASS E6 总 delta = up − down · got=-0.06 want=-0.06
PASS E7 老档数值型 lost 记在过期 · got=2 want=2
PASS E8 清 2 推 1 = +2% −2% = 0 · got=0 want=0
PASS E9 shelved 不计问心 · got=0.01 want=0.01

== F. tribScore ==
PASS F1 业 5 → −0.2 · got=0.2 want=0.2
PASS F2 下限 0.05 不被击穿 · got=0.05
PASS F3 清账进了渡劫率 +5% · got=0.050000000000000044 want=0.05
PASS F4 推掉进了渡劫率 −6% · got=-0.06 want=-0.06
PASS F5 上限 0.75 · got=0.75

== G. endingOf ==
PASS G1 渡劫失败 → 雷 · got="thunder" want="thunder"
PASS G2 门后走出 → 出 · got="out" want="out"
PASS G3 还剑 → 还 · got="return" want="return"
PASS G4 换命 → 推 · got="push" want="push"
PASS G5 回头 → 回 · got="back" want="back"
PASS G6 登台 → 碑 · got="stele" want="stele"
PASS G7 默认 → 无名 · got="nameless" want="nameless"
PASS G8 二次登台有专句
PASS G9 到期账进判词
PASS G10 推掉账进判词
PASS G11 空 state 不抛错 · thunder
PASS G12 判词都是非空数组

== H. ledgerEventFor ==
PASS H1 未到 due+2 不跨场景
PASS H2 没弹过不写 shown
PASS H3 对的场景弹出 · lg_h_1_0
PASS H4 弹过写 shown=今年 · got=21 want=21
PASS H5 同年不重复弹
PASS H6 迟到两年→哪儿都算数 · lg_h_1_0
PASS H7 stage1 取第二条回响 · lg_h_2_1
PASS H8 stage1 标题是第二条
PASS H9 stage 越界钳到最后一幕 · 陈执事留下一只旧药盒
PASS H10 没有回响的链 → null 不抛错
PASS H11 老档缺 amount/stage 仍能弹 · lg_h_5_0
PASS H12 老档 stage 归一为 0 · lg_h_5_0
PASS H13 分岔链取对应支 · 剑还回来了

== I. 汇总与多账 ==
PASS I1 总数 3 · got=3 want=3
PASS I2 到期 1 · got=1 want=1
PASS I3 三年内 1 · got=1 want=1
PASS I4 下一条取最早到期 · got="i_1" want="i_1"
PASS I5 排序按 due · got=["i_1","i_3","i_2"] want=["i_1","i_3","i_2"]
PASS I6 多账时只弹最早一笔 · lg_i_1_0
PASS I7 弹出卡带账本样式字段
PASS I8 卡上选项数与数据一致 · 3

== J. 老档迁移 ==
PASS J1 坏行被丢掉 · got=3 want=3
PASS J2 stage 补 0 · got=0 want=0
PASS J3 amount 补 1 · got=1 want=1
PASS J4 opened 不晚于 due · got=24 want=24
PASS J5 字符串 due 收回数字 · got=40 want=40
PASS J6 字符串 amount 收回数字 · got=2 want=2
PASS J7 未知 kind 收回 favor · got="favor" want="favor"
PASS J8 chain 缺省用 id · got="j_old3" want="j_old3"
PASS J9 scene 缺省 any · got="any" want="any"
PASS J10 due 为空回落今年 · got=30 want=30
PASS J11 opened 坏值回落 · got=30 want=30
PASS J12 shown 补 -99
PASS J13 老档那笔到期能弹 · lg_j_old1_0
PASS J14 老档账能出按钮组
PASS J15 老档账能了结不抛错 · 人情换成了 4 块灵石。
PASS J16 合法账逐字段不变 · got={"id":"j_keep","chain":"med","kind":"pact","who":"chen","name":"陈执事","amount":3,"opened":18,"due":28,"scene":"alchemy","note":"n","stage":1,"branch":"b","shown":19} want={"id":"j_keep","chain":"med","kind":"pact","who":"chen","name":"陈执事","amount":3,"opened":18,"due":28,"scene":"alchemy","note":"n","stage":1,"branch":"b","shown":19}
PASS J17 悟为坏值时 tribScore 不出 NaN · got=0.05
PASS J18 信物为坏值时 tribScore 不出 NaN · got=0.05
PASS J19 出结局仍是 出 · got="out" want="out"
PASS J20 出结局不写上台 · 门里没有路，也没有光。你回头看了一眼：井、碑、墙角的扫帚。 / 都在。都没动。 / 你走出去的时候，山门外的雾往两边让了让。 / 碑上没有你的名字——走出去的人，不算死在这座山上。 / 他这辈子没做成什么大事，欠的几笔账倒是都还了。
PASS J21 渡劫结局仍写上台

===== 149 PASS / 0 FAIL =====
```

### 2.3 60 世长跑（`node /tmp/k01/soak.mjs`，随机选卡 + `applyOption` + 随机处置账本，退出 0）

```
60 世：弹回响 2869 次；手动处置 509 次（{"settle":118,"barter":125,"roll":128,"refuse":138}）
了结 231 笔，散账 165 笔，其中走完第二幕 5 笔
结局分布：{"thunder":30,"nameless":30}
异常 0 条
```

### 2.4 事件频率（`node scripts/sim-events.mjs 40`）

```
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 ... 64
事件种类 61，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```

### 2.5 `release-check` 控制流（**未在仓库里跑**；把脚本复制到 /tmp 配假 dist 验证，避开 §0 禁令）

两条路径都验过：假 dist 全齐时 25 项全 PASS、末行「全部通过」、退出 0；把 dist 挪走时

```
FAIL dist 首页缺失 · 先跑构建（vite build），本检查只读 dist

1 项失败
exit=1
```

25 项里含原有三项账本检查：

```
PASS 构建含 因果账可操作
PASS 构建含 账本问心
PASS 构建含 因果操作按钮
```

### 2.6 内容基线核对（以代码为准，与你给的数字一致）

```
MINDS 57
ACT2 10
PEOPLE 28
EVENTS 282 OPENERS 8 RETURNS chains 12 LEDGER_GRACE 12
```

### 2.7 合入 `origin/main` @ `0c74825` 后复跑（`node /tmp/k01/merge-check.mjs`，退出 0）

上游只改了 `src/life.js` 头部（`MINDS_EXT/EXT2`、`EVENTS_EXT..3`、`LEDGER_*_EXT4..9` 接线）与文档，与 K-01 改动的 5 个区域不重叠，`git apply --3way` 三方合入无冲突；`src/scenes.js`、`scenes.html`、`scripts/release-check.mjs` 上游未动。合入后复跑（前 32 条）：

```
PASS openers 唯一 id · got=8 want=8
PASS openers 每条有 opts>=2 · openers=8
PASS 每个链都有非空回响 · chains=12
PASS 回响卡字段齐全 · 12 链全过
PASS 老档坏行剔除 · got=1 want=1
PASS stage 补 0 · got=0 want=0
PASS amount 补 1 · got=1 want=1
PASS 老档账能弹回响 · lg_j1_0
PASS due ≤ span · due=80
PASS 坏悟不出 NaN · got=0.05
PASS 出 → out · got="out" want="out"
PASS 出结局无上台/雷
PASS stage 越界钳末幕 · 陈执事留下一只旧药盒
PASS stage 坏值不抛错
PASS body 是函数 · function
PASS body 调得动
PASS debt 到期 本息 +3
PASS 无药符 抵账置灰 · got=false want=false
PASS 推掉可点
PASS 到期催账 ok · 收回了 3 块灵石。
PASS 钱不够不删账 · 赔礼要 4 块灵石，你袋里不够。
PASS 钱不够不动灵石
PASS 推掉 业 +1 · got=1 want=1
PASS 推掉记账 refused
PASS 缓账 due+4 · got=34 want=34
PASS 到期不能缓
PASS 清账封顶 +5%
PASS 推账封底 −6%
PASS mood 进渡劫率
PASS 第一幕弹出
PASS 挂上第二笔 · lg_night_peiqi_2
PASS 第二幕弹出 · lg_lg_night_peiqi_2_1

===== 32 PASS / 0 FAIL =====
```

合入后 `node scripts/sim-events.mjs 40` 仍正常（事件种类 62），`EVENTS 282 / MINDS 57 / OPENERS 8 / chains 12`（ext 池目前仍是空壳，C-04..09 尚未落内容）。

---

## 3. 待 lead 定 / 风险

1. **「推掉」的好感代价量纲不一致（建议改，但我没动）**
   `ledgerAct` 的 `refuse` 写 `addFavor(-3)`，`roll` 写 `-1`。全项目好感是 0..100（`bond` 一档 8 分、内容里拒绝是 −5~−6），−3 约等于没有代价，而散账（过期）反而扣 −10/−5/−4。lead 若同意，我建议 refuse 改成 −12、roll 改成 −3，并同步 `ledgerOffers` 的 `note`（现在写的是「亲疏 −3」）。**这是玩法手感，等 lead 定。**
2. **账本 2.0 的「提前了结」会吃掉链故事（数据在下面，需要产品决定）**
   40 世 × 2 组模拟：账面新账约 7 笔/世，其中 **81%** 在回响卡露面之前就被「了结 / 以物抵 / 推掉」处理掉；两幕链走到第二幕 ≈ **0.07~0.12 笔/世**。C-01/02/03 写的是三幕链，玩家如果爱点「了结」，第二幕永远看不到。
   可选方案：① 链账（有 `LEDGER_RETURNS` 的）在「露过一次面」之前不给「了结/以物抵」按钮；② 只给 `panelLedger` 加一句提示；③ 不改，靠数值引导。**我按 ③ 保留现状，等 lead 定。**
3. **链账开得太晚，第二幕常被寿元截断**
   实测开头卡多在 46–60 岁才抽到，`next(years:10)` 之后第二幕落在 70+；`ledgerAdd` 的 horizon 会把它拉回寿元内（§1.2-2 修好以后最晚死在当年），但「还剩 1 年才到期」读起来仓促。要不要把 `next` 的 10 年收到 6–8 年，属内容/数值决定，**等 lead 定**（`data_ledger*.js` 不在我的可改范围）。
4. **`ledgerOffers` 的 `settle` 文案「落一点人情」实际只有 −1**（0..100 尺度），同 §3.1，一起定。
5. **风险：`ensure()` 现在每次调用都会走一遍账本行修复**（12 行上限，实测 200k 次 `ensure` = 593ms，单次约 3µs；一次玩家操作通常几十到几百次 `ensure`，可忽略）。若 lead 在意热路径，可以把它挪到 `loadSave` 一次性迁移里——但那要改 `src/main.js`/存档层，**卡外文件，未动**。
6. **未实机**：没有 Chrome/CDP、没构建，所有 scenes.js 改动只做了静态审查 + `node --check`。实机验收清单见 §5。

---

## 4. 改动文件清单

交付分支：`deliver/K-01`（基于 `origin/main` @ `0c74825`）· 交付 commit：`6fd9622`（分支头；其后的 docs 提交只补这行交付信息）
`git diff --stat origin/main`：

```
 docs/handoff/REPORT_K-01.md | 404 ++++++++++++++++++++++++++++++++++++++++++++
 scripts/release-check.mjs   |  10 +-
 src/life.js                 |  47 +++++-
 src/scenes.js               |   5 +-
 4 files changed, 456 insertions(+), 10 deletions(-)
```

> 相对 `origin/main` 这一版只含 K-01 自己的改动（+40/−7）；上游 `0c74825` 对 `src/life.js` 头部的 ext 接线已由三方合入原样保留，未回退。


| 文件 | 改了什么 |
|---|---|
| `src/life.js` | ① `ensure()` 补账本行字段（老档兼容）；② `ledgerAdd` 的 horizon 再受 `span` 钳制；③ `ledgerEventFor` 的 stage 防 NaN + 钳末幕；④ `ledgerEventFor` 的 `body` 兼容字符串；⑤ `tribScore` 末尾 `Number.isFinite` 兜底；⑥ `endingOf` 的账本加句只在非「出」结局拼 |
| `src/scenes.js` | ① `panelLedger` 消费并清空 `LEDGER_VIEW`；② `panelArchive` 把已经算好却没用的 `ledgerMoodPct` 写进「因果账」行 |
| `scripts/release-check.mjs` | 缺 dist / dist-assets / dist-scenes 时给可读 FAIL（退出码仍为 1），三项账本检查不动 |
| `scenes.html` | **未改**：`.lg-main/.lg-side/.lg-acts/.ledger-row/.ledger-empty` 与 `btn[disabled]` 都已存在且与 `ledgerRow` 的 DOM 对得上 |

未新增测试文件到仓库（脚本都在 `/tmp/k01/`，不提交）；`docs/handoff/REPORT_K-01.md` 即本报告。

---

## 5. 未做的事 / 实机验收清单（交给 lead）

- 未跑 `vite build` / `build-*` / `build-viewer-test` / 仓库内 `release-check` / `publish.sh`；未部署；只 push 了 `deliver/K-01`，未推 `main`/`assist`、未 force；未改 `src/data_ledger*.js`、`data_*.js`、`index.html`、`src/main.js`、`package.json`。
- 未实机点过 UI。**建议 lead 构建后按这张单子点一遍**：
  1. `scenes.html?panel=ledger`：空账时只出一句「账上还是空的」，不出现四栏空标题。
  2. 抽到任意 `lg_*_open` 开头卡并选记账项 → 因果按钮角标 +1，进「因果」能看到该条，到期日在寿元内。
  3. 账本里点「缓几年」→ 到期年后移 4 年、行内出现「已缓 1 回」，第三次按钮置灰。
  4. 袋里没药没符时「以物抵」置灰；有药时点下去后药 −1、该条消失、toast 报「以物抵账，两清」。
  5. 灵石不够点「赔礼」→ 只 toast「赔礼要 N 块灵石，你袋里不够」，账不消失、灵石不变。
  6. 点「推掉」→ 该条进「没结的账」列表并显示「你推掉了」，账本问心变负，渡劫面板的「账本问心」同步变负。
  7. 从命簿「展开因果」进来：顶上那行「从命簿总览展开」只出现一次，点任意操作重画后不再出现。
  8. 命簿首页「因果账」那行能看到 `问心 +N%（计入渡劫）`。
  9. 到期那一年在对应场景（或到期两年后任意场景）能弹出回响卡，选项点完账消失；第一幕选「再欠着」后过几年还能再弹。
  10. 旧档（WIP 之前存的）进游戏：不报错、旧账能弹回响（这是 §1.2-1 修的那条）。
  11. 「出」结局（`story.flags.departed`）不再出现「你带着它们上的台 / 雷记得」。
