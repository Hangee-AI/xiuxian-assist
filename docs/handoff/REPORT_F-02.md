# REPORT_F-02 · 结局 P0 修复（D1 井/灯 T3 可达 · D2 井灯顺序 · D3「传」与重复图鉴）

- 卡：F-02 ｜ 轨：F（修复） ｜ 优先级：P0
- 分支：`deliver/F-02`（stacked on `deliver/F-01` = `48f80d3`；F-01 基线 `e9d7e94`）
- 交付包：`docs/handoff/F-02/F-02.bundle`（thin，`refs/heads/deliver/F-02`，prerequisite `48f80d3`）
  取用：`git fetch /path/to/F-02.bundle deliver/F-02:deliver/F-02`
- Rebase 预案：已用 `git cherry-pick` 把本卡提交落到 `e9d7e94`（F-01 之前的 main）验证，**无冲突，RC=0**；
  若 F-01 被改/被拒，本卡可直接 `git rebase --onto origin/main 48f80d3 deliver/F-02`。
- 交付文件：
  - `src/life.js`（D1/D2/D3 的状态与判定；约 55 增 / 20 删）
  - `src/scenes.js`（成功页改预告、死亡页 T3 结算、tribStarted、图鉴记录点；约 40 增 / 19 删）
  - `scripts/test-endings.mjs`（新增，D1/D2/D3 + 旧档兼容，41 条断言）
  - `docs/handoff/REPORT_F-02.md`（本报告）
  - `docs/handoff/F-02/raw/*`（复跑原始输出）
  - `docs/review/F-02/ending-1440x900.png`、`ending-390x844.png`（实机截图）
- 未改：`scenes.html` / `index.html` / `src/main.js` / 所有 `data_*.js` / 任何 `docs/lore/*`；未跑 build / vite / release-check / publish。

---

## 0. 一句话结论

**结局从「引雷成功那一瞬（T2）」搬到「生命结束（T3）」结算；井/灯旗标 69/74-75 岁写入后，正常流程在 80 岁大限页能看到并写入图鉴。**
`test-endings` **41 PASS / 0 FAIL**；`validate-content` ERROR 0 · WARN 2；`test-ledger` 222 PASS；`check-chain` 退出码 0、输出与改前一致；`test-first-hour` PASS 88 / FAIL 0 / WARN 1（与改前同）。

---

## 1. D1：井 / 灯在结局落定后才置 → 改到 T3 结算

### 1.1 问题回顾（A-19 D1）

旧代码唯一写图鉴的成功点是引雷成功瞬间：
`src/scenes.js:4225`（旧行号）`codex.record(state, 'endings', life.endingOf(state, true).key)`。
而井/灯旗标分别在 69/74-75 岁写入（`src/life.js` 旧 `6679/6707`、`7110/7133`），
`showDeath` 又不调 `endingOf`（旧 `scenes.js:6489-6499`）。
结果：52 岁成功 → 已记「碑」；69/75 岁守井/接灯 → 图鉴永远到不了井/灯。

### 1.2 改法

1. **新增 T3 结算**（`src/life.js:7379-7409`）：
   - `deathEnding(state)`：有 `state.tribulation` → `endingOf(state, ok)`；否则 `tribStarted` → `unfinished`；否则 `heirEnding`；再否则 `none`。
   - `recordEnding(state,key)`：同一世只写一次图鉴（`life.flags.endingRecorded`）。
   - `settleDeath(state)`：大限页与图鉴共用的一次结算。
2. **大限页真正调用它**（`src/scenes.js:6497-6528`）：
   - `showDeath` 现在 `life.settleDeath(state)`，并显示 `大限 · 井/灯/碑/…` 标题、印章与判词；
   - 落盘 `endingRecorded`，重开大限页不重复记图鉴。
3. **成功页改成预告，不再定局**（`src/scenes.js:4049-4059`）：
   - 标题从 `渡劫台 · 碑` 改为 `渡劫台 · 雷散`；
   - 正文明确「这一世还没走完。若此刻收场，会是『碑』；井口守夜、最后一盏灯、没还完的账，都会在你咽气那天改写它。」
4. **移除成功瞬间的图鉴写入**（`src/scenes.js` 原 4225/4236；现由 `recordEnding` 统一在死亡或「重入轮回」时记）：
   - 成功页「重入轮回」→ `life.recordEnding`（`src/scenes.js:4149`）。
5. **遗泽同源**（`src/life.js:6045-6054`）：`relicOf` 改用 `deathEnding`，不再单独走一套 `tribulation/heir` 分支。

### 1.3 可达性证据

`test-endings` D1 组：
```
PASS D1a 52 岁成功页预览（未死） · got=stele
PASS D1a 图鉴不在成功瞬间记账 · got=[]
PASS D1b s17「守下去」写入 well_guard · got=1
PASS D1b 80 岁大限落「井」 · got=well
PASS D1b 图鉴记到 well · got=["well"]
PASS D1c q2_73「送到孤峰下」写入 lamp_keeper · got=1
PASS D1c 80 岁大限落「灯」 · got=lamp
PASS D1c 图鉴记到 lamp · got=["lamp"]
PASS D1d s18_last「接灯」在 80 岁落「灯」 · got=lamp
```
另外用真实 `nextBeat()` 从 52 岁跑到 80 岁（临时脚本，未入库），确认骨架节点会实际出现：
```
52:s07_stele | … | 69:s16_names | 70:s14_night | 71:s17_well | 72:q2_71_lastwatch | 73:s19_heir | 74:q2_72_heir | 75:q2_73_lastlight | 76:s18_last
flags {"resolve":"up","lamp_keeper":1}
death {"kind":"ending","stepped":true,"key":"lamp","title":"灯",…}
```
> 说明：节点实际出现年份会因前面未看的节点顺延（例如 s17 落到 71 岁），但只要在寿元 80 岁前出现，T3 就能看到。

---

## 2. D2：井吃掉灯 → 两件都可达、顺序不互吃

### 2.1 问题回顾（A-19 D2）

旧 `endingOfBase` 先查 `well_guard`（旧 `life.js:7217`），后查 `lamp_keeper`（旧 `:7229`）；
69 岁守井后再接灯，结局仍是井；`s18_last` 仍把「接灯」当可选项发出去，但选了没用。

### 2.2 改法

1. **判定顺序：灯在井前**（`src/life.js:7240-7269`）。
   井/灯同时存在时（旧档/连续选择），以更晚的「接灯」为准。
2. **选择时清掉对面旗标，保证最后一次选择生效**：
   - s17「守下去」：`setFlag('well_guard')` + `clearFlag('lamp_keeper')`（`src/life.js:6703`）；
   - q2_71「守下去」：同上（`src/life.js:7134`）；
   - q2_73「送到孤峰下」：`setFlag('lamp_keeper')` + `clearFlag('well_guard')`（`src/life.js:7157`）；
   - s18_last「把最后一盏灯留给守台老人」：同上（`src/life.js:6730-6731`）。
3. **s18_last 不再给无效选项**：该选项加 `cond: (s) => !flagOf(s, 'lamp_keeper')`（`src/life.js:6730`）。
   已接灯时不再显示；只守井时仍显示，且选了会真正改判为灯。
4. 新增 `clearFlag`（`src/life.js:6420-6422`），只删故事旗标，不碰数值。

### 2.3 证据

```
PASS D2a 只守井 → 井 · got=well
PASS D2b 只接灯 → 灯 · got=lamp
PASS D2c 69 岁先守井 · got=1
PASS D2c 75 岁接灯后清掉井旗标 · got=undefined
PASS D2c 井后接灯 → 灯（不互吃） · got=lamp
PASS D2c 图鉴只记 lamp · got=["lamp"]
PASS D2d 只守井时 s18「接灯」可见 · got=true
PASS D2d 已接灯时 s18「接灯」不再给出 · got=false
PASS D2e 旧档双旗标 → 灯优先 · got=lamp
```

> 这是 S-06「well→lamp」顺序与内容入口冲突的落地选择：本卡按用户口径「两件都要可达、顺序不互吃」执行，**井后接灯 = 灯**。若 lead 更想要「井后不再给接灯」，只需删掉 s18 的 `cond` 并把灯分支放回井后；见 §7 待拍板。

---

## 3. D3：「传」误判 + 失败即记「雷」

### 3.1 问题回顾（A-19 D3/D8）

- 旧 `showDeath` 用 `!l.tribulation` 当「没上台」（旧 `scenes.js:6497`）；
  但三问第三问「修」折 1 年（`life.js:1129`），余寿 1 年的人答完即死 → `tribulation` 仍是 null → 误判「传」。
- 旧失败分支立刻 `codex.record(state,'endings','thunder')`（旧 `scenes.js:4248`）；
  重试成功再记最终结局 → 同一世两个结局。

### 3.2 改法

1. **显式「上过台」**：三问每次作答写 `l.flags.tribStarted = 1`（`src/scenes.js:4182`），随存档落盘。
2. **「传」只看没上过台**（`src/life.js:7379-7391`）：
   `deathEnding` 的 `stepped = !!(state.tribulation || l.flags.tribStarted)`；
   `stepped` 但没有 `tribulation` → `kind: 'unfinished'`，不返回 `heir`。
3. **大限页口径一致**（`src/scenes.js:6502-6528`）：
   - `unfinished` 正文改为「你上了渡劫台，三问答完，雷没有落」，不再说「没有渡劫」；
   - 不显示「传」、不写 `heir` 图鉴；故事幕旁白也在有结局时不再出现「台上，你终究没有上去」。
4. **图鉴只记一次**（`src/life.js:7395-7402`）：`recordEnding` 用 `endingRecorded` 防重；
   成功的同一年、失败瞬间都不再直接 `codex.record`（`src/scenes.js:4231/4241/4252` 旧调用已删）。
5. **「重入轮回」兜底**（`src/scenes.js:4146-4150`）：从渡劫页直接重入时，才把当前 `tribulation` 的结局记一次。
6. **遗泽同源**（`src/life.js:6045-6054`）：`relicOf` 走 `deathEnding`，答完三问未引雷不会在遗泽里补「传」。

### 3.3 证据

```
PASS D3a 三问仍是 3 条 · got=3
PASS D3a Q3「修」折 1 年 · got=1
PASS D3b 没上过台 + heir → 传 · got=heir
PASS D3b 图鉴记 heir · got=["heir"]
PASS D3c 答完三问未引雷 → 不算传 · got=unfinished
PASS D3c 不写 heir 图鉴 · got=[]
PASS D3d 同一世重复结算仍只记一条 · got=1
PASS D3d 图鉴只有一个结局 key · got=["stele"]
PASS D3e 失败瞬间不写「雷」 · got=[]
PASS D3e 重试成功只落最终结局 · got=stele
PASS D3e 图鉴没有 thunder · got=undefined
PASS D3e 图鉴只记 stele · got=["stele"]
PASS D3f 失败分支已移除 codex.record(thunder)
PASS D3f 成功分支已移除 codex.record(endingOf(...))
PASS D3f 大限页走 settleDeath
```

---

## 4. 前后指标

| 指标 | 改前（A-19 / 旧代码） | 改后（`deliver/F-02`） | 证据 |
|---|---|---|---|
| 井/灯正常流程可达 | 0/2（旗标晚于 T2） | **2/2** | `test-endings` D1b–D1d |
| 成功瞬间写图鉴 | 记「碑/…」 | **不记，死亡时记最终** | D1a、`scenes.js:4231/4241` |
| 井后接灯 | 井吃掉灯 | **灯（且清井旗标）** | D2c、D2e |
| s18「接灯」 | 永远给、选了无效 | **已接灯时隐藏；守井时选了有效** | D2d |
| 答完三问未引雷死亡 | 判「传」 | **`unfinished`，不写传** | D3c |
| 失败瞬间写「雷」 | 立即写 | **不写，等定局** | D3e、D3f |
| 重试成功同一世图鉴 | 雷 + 最终两条 | **只一条最终** | D3e、D3d |
| `test-endings` | 不存在 | **41 PASS / 0 FAIL** | `raw/test-endings.txt` |
| `validate-content` | ERROR 0 · WARN 2 | **ERROR 0 · WARN 2** | `raw/validate-content.txt` |
| `test-ledger` | 222 PASS | **222 PASS** | `raw/test-ledger.txt` |
| `check-chain` | 退出码 0 | **退出码 0，输出一致** | `raw/check-chain.txt` |
| `test-first-hour` | PASS 88 · FAIL 0 · WARN 1 | **PASS 88 · FAIL 0 · WARN 1** | `raw/test-first-hour.txt` |
| `sim-events 20` | — | **无崩溃**（105 种事件） | `raw/sim-events-20.txt` |
| `sim-story 30` | — | **无崩溃**（≥50% 仅 1 张） | `raw/sim-story-30.txt` |

---

## 5. 复跑命令与原始输出

```bash
node --check src/life.js
node --check src/scenes.js
node --check scripts/test-endings.mjs
node scripts/test-endings.mjs
node scripts/validate-content.mjs
node scripts/test-ledger.mjs
node scripts/check-chain.mjs
node scripts/test-first-hour.mjs
node scripts/sim-events.mjs 20
node scripts/sim-story.mjs --runs=30 --seed=20261216
```

尾部原始输出：

```text
$ node scripts/test-endings.mjs
===== 41 PASS / 0 FAIL =====

$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/test-ledger.mjs
===== 222 PASS / 0 FAIL =====

$ node scripts/check-chain.mjs
OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）
（退出码 0）

$ node scripts/test-first-hour.mjs
PASS 88 · FAIL 0 · WARN 1
WARN 项：Ⅲ-7 陈执事记忆点在自然排期里不可靠

$ node scripts/sim-events.mjs 20
一生 80 年平均 0.80 次/年，共 64.0 次
事件种类 105，最多：o_pick×240 goal_pick×240 ch1_coal×20 ch2_rub×20 ch3_boy×20 lg_lend_open×20
```

---

## 6. 旧档兼容

| 旧档形态 | 本分支行为 | 说明 |
|---|---|---|
| 没有 `tribStarted` / `endingRecorded`，寿终 + heir | 传（与旧版一致） | `deathEnding` 在无 `tribulation` 时仍走 `heirEnding` |
| 没有 `tribStarted`，但 `state.tribulation` 存在 | 按 `tribulation.ok` 走 `endingOf`（与旧版一致） | `stepped` 由 `tribulation` 反推 |
| 旧档双旗标 `well_guard + lamp_keeper` | **灯**（旧版是井） | D2 口径：更晚的接灯优先；见 §7 |
| 旧档在旧版本成功页已记过图鉴 | 死亡时可能再补一条最终结局 | 旧档没有 `endingRecorded`，图鉴只有计数、无法知道「这一世记过没有」；无法完全去重，见 §7 残留 |
| `l.deathNote` 已写（如 `data_road.js` 的 `dieBy`） | 保留原死因正文；有 `tribulation` 时仍追加结局判词 | 不覆盖剧情写好的死因 |
| 已死、`tribulation.ok` 真 | 大限页现在显示结局标题/判词（旧版只有大限页） | 这是 T3 修复的直接结果，也是旧档可见变化 |

> 兼容实现没有新增顶层 `state` 字段：`tribStarted` / `endingRecorded` 都放在既有 `life.flags` 里，
> `ensure()` 无需迁移；旧档缺这两个键时按 `undefined` 处理。

---

## 7. 残留 / 风险 / 待 lead 拍板

1. **D2 的最终口径**：本卡按「两件都要可达、顺序不互吃」实现为 **井后接灯 → 灯**，并在选择时清对面旗标。
   如果 lead 要 S-06 原文的 `well → lamp` 固定优先级（井永远压灯），需要把 `endingOfBase` 的灯/井顺序调回，
   并删掉 s18 的 `cond`；这会重新变成「s18 接灯无效」，与本次验收口径冲突。**待 lead 定。**
2. **旧档可能多一条结局**：旧版本在成功页已 `codex.record` 的存档没有 `endingRecorded`，
   到 T3 会再记一条最终结局。新档不会。若必须对旧档严格去重，需要给图鉴加 per-life/seed 记录（会动 K 轨格式）。**待 lead 定是否接受。**
3. **成功页从「结局页」改成「预告页」**：52 岁的成功页现在只显示「若此刻收场」的预告，不再给最终结局标题。
   这是 A-19 §2-D1 建议的方向，但属于可见 UX 变化，需实机验收。**待 lead 确认文案。**
4. **答完三问未引雷的世没有结局 key**：按 S-06「保留现有大限页、不硬造第 13 类」处理为 `unfinished`，
   不写图鉴、不显示「传」。如果 lead 希望给一个「未上台」的 key，需要另开卡。**待 lead 定。**
5. **截图环境**：clone 没有 `public/` / `assets/`，实机截图用临时根 `scenes.js` 入口 shim（未提交）在无素材背景上截取；
   面板、标题、印章、判词、1440×900 / 390×844 布局已核对，**背景图/字体素材未在完整工作区复核**。
6. **未修的 A-19 项**：D4（井吸收态/71 岁重复问）、D5（传的双写）、D6（苦修 70 岁 vs 灯 74/75）、D7（魔入口 53 岁）、
   D9（还清账）、D10（出 900 门槛）、D12（旧档账/魔重判）均不在 F-02 卡面；保持原状，留给后续卡。
7. **D3f 是源码回归断言**：`test-endings` 用 `fs` 读 `src/scenes.js` 断言旧的 `codex.record(thunder)` 不再出现；
   若后续 scenes 重构，需同步更新这条断言。

---

## 8. 交付清单

| 路径 | 说明 |
|---|---|
| `src/life.js` | T3 结算、井灯顺序、tribStarted 门、遗泽同源 |
| `src/scenes.js` | 成功页预告、showDeath 结算、图鉴记录点、tribStarted |
| `scripts/test-endings.mjs` | 41 条 D1/D2/D3 + 旧档兼容断言 |
| `docs/handoff/REPORT_F-02.md` | 本报告 |
| `docs/handoff/F-02/raw/test-endings.txt` | 41 PASS / 0 FAIL |
| `docs/handoff/F-02/raw/validate-content.txt` | ERROR 0 · WARN 2 |
| `docs/handoff/F-02/raw/test-ledger.txt` | 222 PASS |
| `docs/handoff/F-02/raw/check-chain.txt` | 退出码 0 |
| `docs/handoff/F-02/raw/test-first-hour.txt` | PASS 88 · FAIL 0 · WARN 1 |
| `docs/handoff/F-02/raw/sim-events-20.txt` | 20 世无崩溃 |
| `docs/handoff/F-02/raw/sim-story-30.txt` | 30 世无崩溃 |
| `docs/review/F-02/ending-1440x900.png` | 大限 · 灯，1440×900 |
| `docs/review/F-02/ending-390x844.png` | 大限 · 灯，390×844 |
| `docs/handoff/F-02/F-02.bundle` | thin bundle（prerequisite `48f80d3`） |
