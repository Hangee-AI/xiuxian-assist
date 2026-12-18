# REPORT W6-19 · 修 `test-fates` Ⅻ-2 回归（W6-06F 择路保底后的整世模拟）

- 日期：2026-12-18（Asia/Shanghai）
- 基线：`lingxu/integration` @ `61a9c1f`
- 交付分支：`deliver/W6-19`
- 范围：只修 `scripts/test-fates.mjs` 的整世模拟（Ⅻ 节），新增本报告；未改产品运行时代码、未改 W6-06F 择路保底。

## 碰热文件

- **未碰任何热文件**：`src/life.js`、`src/scenes.js`、`scenes.html`、`scripts/release-check.mjs`、`src/data_*.js` 全部 0 改动；`WAY_DUE_YEAR = 18` 与 `drawEvent()` 的 `WAY_PICK` 优先槽保持原样（W6-06F 的 40/40 在 18 岁硬要求未回退）。
- 改了 `scripts/test-fates.mjs` 第 Ⅻ 节（测试脚本，非运行时热文件）两段：
  1. `lifeRun()` 抽卡后新增必答卡处理（L572–581）：遇到 `o_pick`（出身）/`goal_pick`（立愿）/`w_pick`（择路）/`fate_pick`（命里人）时按真实玩法选第一项后继续；两个命格用同一个选项，隔离出命格本身的差异。
  2. Ⅻ-2 的明细输出（L604–609）：保持原断言 `ids.join(',') !== ids.join(',')` 不变，只把明细从「前 6 张」补充为「首个差异位置 + 双方卡 id + 前 6 张」。

---

## 1. 复现与根因

```text
$ node --check scripts/test-fates.mjs && node --check src/life.js
（均 exit 0）

$ node scripts/test-fates.mjs
FAIL Ⅻ-2 同种子下不同命格撞见的事件序列不同 · 前 6 张：剑骨=o_pick>o_pick>o_pick>o_pick>o_pick>o_pick / 药人=o_pick>o_pick>o_pick>o_pick>o_pick>o_pick
===== 86 PASS / 1 FAIL =====
FAILED: Ⅻ-2 同种子下不同命格撞见的事件序列不同
```

**根因不是 W6-06F 的保底逻辑错，而是 `test-fates` 的 `lifeRun()` 从未回答必答卡：**

1. W6-06F 把 `WAY_PICK` 前移为 `drawEvent()` 的 0.01 必答槽（`src/life.js:5758`），`wayPickDue(state)` 在 `!l.way && l.year >= 18` 时无条件返回 `w_pick`。
2. 原 `lifeRun()` 只抽卡、只应用「命格选项」，对 `o_pick / goal_pick / w_pick / fate_pick` 一律不选：
   - 未选出身时 `o_pick` 年年返回（`!l.origin && year <= 28`）；
   - 未立愿时 `goal_pick` 年年返回（`!l.run && 18 <= year <= 40`）；
   - 未择路时 W6-06F 后 `w_pick` 无条件年年返回（18 岁起，直到 60 岁模拟结束）。
3. 于是同种子下两个命格的序列都被同一串未答必答卡占满，根本走不到 `fates.weightedPick()` 的命格权重事件池，Ⅻ-2 失败。改前（`319ad2b`，W6-06F 之前）之所以能过，是因为旧 `WAY_PICK` 在 0.25 概率槽，40 岁后立愿窗口结束后有 75% 概率落进普通池，命格差异才偶然露出来；W6-06F 把这条偶然路径按设计收口后，测试模拟的缺口就暴露了。

**对照实测（同种子 8801，当前基线 vs W6-06F 前）：**

```text
当前 61a9c1f（原 lifeRun，不答必答卡）：
  剑骨=o_pick…(11)>goal_pick… / 药人=o_pick…(11)>goal_pick…
  same=true，total 均为 41，origin=null way=null run=null

W6-06F 前 319ad2b（原 lifeRun）：
  剑骨 / 药人从第 18 张起不同（旧 0.25 随机槽漏出普通池），same=false
```

---

## 2. 修法：修整世模拟，不动断言、不回退保底

- **修的是 Ⅻ-2 的被测模拟逻辑**：`lifeRun()` 按真实玩法先把四张必答卡（出身/立愿/择路/命里人）用 `life.applyOption(st, c.opts[0], c)` 答掉，再继续后续抽卡。两命格使用相同选项，因此后续序列差异只可能来自命格权重 `fates.weightedPick()` 与命格机制，符合 Ⅻ-2「同种子下不同命格撞见的事件序列不同」的语义。
- **断言未改、未放宽**：仍是完整序列 `join(',') !== join(',')`；明细新增首个差异位置，避免只打印前 6 张（必答卡阶段两边必然相同）。
- **没有改产品逻辑**：`wayPickDue` / `WAY_PICK` 优先槽原样保留；`test-way-fallback` 21/0 复跑通过，18 岁择路保底不受影响。
- 修后实测（证明进入真实事件池且命格差异真实出现）：

```text
$ node scripts/test-fates.mjs
PASS Ⅻ-1 14 个命格各开一世（60 岁）均无异常、数值有限、有事件 · jiangu(39卡/61岁) yaoren(26卡/60岁) tiansha(39卡/60岁) fuyuan(25卡/60岁) shoucai(44卡/60岁) canjuan(37卡/60岁) zaohui(44卡/60岁) wancheng(42卡/60岁) qingzhong(41卡/60岁) danxin(27卡/60岁) jianghu(44卡/60岁) kuxiu(42卡/60岁) wuzi(44卡/60岁) chengye(44卡/60岁)
PASS Ⅻ-2 同种子下不同命格撞见的事件序列不同 · 首个差异 @7：剑骨=a2e8_tofu_rope / 药人=rv_meet · 前 6 张：剑骨=o_pick>goal_pick>w_pick>wx_sword_1>lg_lend_open>fate_pick / 药人=o_pick>goal_pick>w_pick>wx_sword_1>lg_lend_open>fate_pick

===== 87 PASS / 0 FAIL =====
命格验收通过。
```

---

## 3. 回归实测

| 门禁 | 命令 | 实测结果 |
|---|---|---|
| 语法 | `node --check scripts/test-fates.mjs && node --check src/life.js` | exit 0 |
| `test-fates` | `node scripts/test-fates.mjs` | **87 PASS / 0 FAIL**，exit 0 |
| `test-way-fallback` | `node scripts/test-way-fallback.mjs` | **21 PASS / 0 FAIL**，exit 0 |
| `test-first-hour` | `node scripts/test-first-hour.mjs` | **88 PASS / 0 FAIL / 1 WARN**（Ⅲ-7 陈执事记忆点，既有 accepted WARN），exit 0 |
| `test-endings` | `node scripts/test-endings.mjs` | **99 PASS / 0 FAIL**，exit 0 |
| `validate-content` | `node scripts/validate-content.mjs` | **ERROR 0 · WARN 2**，exit 0 |
| `check-chain` | `node scripts/check-chain.mjs` | exit 0；`OK 剑狱账只多一行、runs 只 +1` |
| `sim-pace --runs=40` | `node scripts/sim-pace.mjs --runs=40` | 每世中位 **117 卡**（p10 110 / p90 121）；**纯读中位 59 分钟**（p10 53 / p90 68.4）；含决策转场中位 **74 分钟**（p10 67.6 / p90 84.3）；实读口径中位 28611 字 → **纯读 64 / 含决策 79 分钟**；重复 0.26%；空档年 0。与 W6-17 基线记录（117 / 59 / 74，实读 64/79）一致，未受影响 |

### 3.1 `out`（出）结局 280 世归零的因果关系（不扩范围）

- 额外实跑 `sim-endings` 核对：
  - 默认 40 世（seed 20261216）：`out = 0`，11 类（另 `none_unfinished=1`）。
  - 原唯一命中 `out` 的 seed 4 × 40 世：`out = 0`（`stele 6 / bound 11 / thunder 3 / return 3 / push 3 / back 3 / well 3 / lamp 1 / demon 1 / heir 3 / nameless 2 / none_none 1`）。
  - 7 seed × 40 = **280 世**（seed 1,2,3,4,5,100,999）：**11/12 类，缺 `out`，`out = 0`**（`bound 66 / stele 42 / thunder 35 / heir 21 / back 20 / return 19 / push 19 / well 18 / lamp 12 / nameless 12 / demon 6 / none 8+2`）。
- **因果**：W6-17 终审已二分定位，`out` 在 280 世本来只有 1/280（seed 4）；W6-06F 前移 `WAY_PICK` 改变抽卡/PRNG 流后该 1 例变 0（`319ad2b` seed 4 `out=1` → `5e39309` `out=0`）。**W6-19 只改 `scripts/test-fates.mjs` 测试模拟，对运行时 `drawEvent`/PRNG/结局判定零影响**，`sim-pace` 40 世与 W6-17 基线逐项一致，故 `out` 归零与 W6-19 无关，归 W6-06F/后续卡；本卡未扩范围处理。

---

## 4. 交付文件

- `scripts/test-fates.mjs`：仅 Ⅻ 节两段（`lifeRun()` 必答卡处理 + Ⅻ-2 明细）。
- `docs/handoff/REPORT_W6-19.md`：本报告。

## 5. 复跑命令

```bash
node --check scripts/test-fates.mjs
node scripts/test-fates.mjs
node scripts/test-way-fallback.mjs
node scripts/test-first-hour.mjs
node scripts/test-endings.mjs
node scripts/validate-content.mjs
node scripts/check-chain.mjs
node scripts/sim-pace.mjs --runs=40
```
