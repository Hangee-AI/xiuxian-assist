碰热文件：src/life.js、src/scenes.js、scenes.html

# REPORT_I-04 · 心魔三问（一屏 3 选 1 + 跳过）

结论：**PASS**（交付分支 `deliver/I-04`，从 `deliver/I-03` @ `e783f47` 之上切出，基线 `lingxu/integration` @ `56e379d`）

## 1. 改了什么

| 文件 | 行 | 改动 |
|---|---|---|
| `src/life.js` | 240-246、471-483 | 新增 `life.heartQ` / `heartQPending` / `heartQUsed`（老档缺省补空表，坏值收回）；沿用 I-03 的 `heartDemon` 0..9 与 −5%/点算法，不新增第二套心魔惩罚。 |
| `src/life.js` | 8117-8119 | `endingOf` 追加 `heartEchoLine(state)`，结局判词能回看这一世三问答了什么。 |
| `src/life.js` | 9101-9636 | 心魔三问状态机：`HEART_PLACEMENTS`（破境前 / 大限前 / 离山前）、10 组随机题 `HEART_QUESTION_GROUPS`、`heartQuestionDue`、`heartQuestionFor`、`heartEffectText`、`heartAnswer`、`heartSkip`、`heartEchoLine`。 |
| `src/scenes.js` | 2696-2702 | `openPanel('breakthrough')` 前先检查破境问心；`heart` 面板允许在死后打开。 |
| `src/scenes.js` | 7523-7533 | `showDeath` 顶部接入大限 / 离山问心，答完或跳过再走原结算。 |
| `src/scenes.js` | 10494-10577 | 新增 `panelHeart` / `bindHeartDemon`：题面（三选一 + 跳过）与结果页（答了 / 答错 / 未答 + 实际数值变化），支持 1440 与 390。 |
| `scenes.html` | 939-971 | 心魔三问卡片、结果页、390 单列布局样式。 |
| `scripts/test-heartdemon.mjs` | 新增 | 85 条断言：题组结构、三选一 + 跳过、答对/答错/折中、I-03 −5%/点、大限/离山不复活、旧档兼容、10 组咬住本世具体事、40 世模拟。 |
| `docs/handoff/artifacts/I-04/*.png` | 新增 | 1440×900 与 390×844 各 6 张实机截图。 |

### 机制口径

- **三处落点**：破境前（门开时问一次）、大限前（未离山、寿尽时问）、离山前（`departed` 旗标时问）。每处一问，答过或跳过就不再追问；Esc 收起视为未答，下次再来，不拦主流程。
- **三选一 + 跳过**：每题三张牌，牌面直接写结果；另给「先不问（跳过）」，跳过不扣心魔 / 业 / 寿元，只记一笔账。
- **答对**：心魔 −1（只减 1 点，5 点答对是 5→4，不是一键清 0）；同时付 1 年代价（活着时寿元 −1；已到大限/离山时落成业 +1）。
- **答错**：心魔 +1、业 +1；**折中/绕开**：心魔不动、业 +1。心魔封顶 9、最低 0，业力不为负。
- **心魔惩罚**：没有另写算法；只改 `l.heartDemon`，破境成算仍走 I-03 的 `breakDemonPenalty`（每点 −5%，上限 −20%）。测试断言心魔 2→1 时稳破成算正好 +5%。
- **问题咬住这一世**：10 组题分别从当前账本（欠谁、哪年、金额、备注）、已死/已离山的人（守台老人 / 赵阈 / 陈执事 / 周砚 / 徒弟等）、哪年没回家（家书旗标与年份）、旧恶事、久未说话的人、剑冢拔的剑、同年上山的周砚、旧事回响、出身里取事实；无对应事实时落到出身 / 袋子 / 当前年份，不编空泛道德题。
- **留痕与引用**：答案写入 `chronicle` 一行（`kind: 'omen'`，现有回响卡池可回望），写入 `choices`（命簿 / 大限选择轨可见），写入 `story.flags.heart_<placement>` 等旗标；破境前那问另排一条 `echoNext` 次年回响；`endingOf` 追加一句 `心魔三问：…`。未改 `src/codex.js` / `src/data_*.js`。
- **旧档**：没有 `heartDemon` 按 0 读，没有 `heartQ*` 补空表；坏值（字符串 / 数组 / 负数 / 超上限）收回 0 / 空表 / 9，不崩。

## 2. 玩家可见差异

| 位置 | 改前 | 改后 |
|---|---|---|
| 破境入口 | 道行到顶直接打开三选一破境面板 | 门开且这一世还没问过时，先弹一屏「心魔问 · 破境前」；答完或跳过立刻回到破境三选一 |
| 大限 | 寿尽直接进大限页 | 先问一屏「心魔问 · 大限前」，答完/跳过才进原大限结算；不影响结局判定 |
| 离山 | 门后选「走出去」直接进「出」结局 | 先问一屏「心魔问 · 离山前」，答完/跳过才进原「出」页 |
| 问心界面 | 无 | 一屏一题：年份/心魔/业 + 这一世具体出处 + 三张牌（牌面写清心魔/业/寿元变化）+「先不问（跳过）」 |
| 结果反馈 | 无 | 结果页写清「答了 / 答错 / 未答」、你选了哪句、发生了什么、数值前后变化（如 `心魔 3 → 2 · 寿元 90 → 89`） |
| 账本 / 命簿 | 无 | 每次答/跳过写入账本一行、选择轨一条；大限判词追加「心魔三问：…」；破境问心次年还有一条回响 |
| HUD | 心魔 N（I-03） | 不变；答对/答错后立即刷新心魔数，后续破境成算跟着变 |

对应派单 §4 验收 Gate：「破境试炼 / 心魔三问 / 五幕目标 / 云游接入 4 个新玩法从主 UI 可达、有截图、有测试」中的心魔三问部分。

## 3. 截图（真实点击，1440 与 390 各一组）

截图在 `docs/handoff/artifacts/I-04/`，由 Chromium CDP `Input.dispatchMouseEvent` 真实点击生成；状态通过 localStorage 注入（非真人试玩）。

| 场景 | 1440×900 | 390×844 |
|---|---|---|
| 破境前题面（三选一 + 跳过） | `1440-01-break-question.png` | `390-01-break-question.png` |
| 答对结果（心魔 3→2，寿元 90→89） | `1440-02-right-result.png` | `390-02-right-result.png` |
| 答错结果（心魔 3→4，业 1→2） | `1440-03-wrong-result.png` | `390-03-wrong-result.png` |
| 跳过结果（心魔未动） | `1440-04-skip-result.png` | `390-04-skip-result.png` |
| 大限前题面 | `1440-05-death-question.png` | `390-05-death-question.png` |
| 离山前题面 | `1440-06-leave-question.png` | `390-06-leave-question.png` |

实机跑完后的状态：答对页 `heartDemon: 2, span: 89`；答错页 `heartDemon: 4, karma: 2`；跳过页 `heartDemon` 不变。

## 4. 验收命令与原始输出摘要

```text
$ node --check src/life.js
$ node --check src/scenes.js
$ node --check scripts/test-heartdemon.mjs
（均无输出，退出码 0）

$ node scripts/test-heartdemon.mjs
...
PASS Ⅰ-1 题组在 8–12 组之间 · 共 10 组：debt / dead / home / evil / person / sword / rival / laozu / omen / origin
PASS Ⅱ-22 5 点心魔答对只减到 4，不是清 0 · → 4
PASS Ⅱ-23 心魔 2 → 1，稳破成算 +5% · 70% → 75%
PASS Ⅱ-24 心魔折扣仍封顶 −20% · 差 20%
PASS Ⅲ-2 问出欠谁、哪年、多少 · 第 20 年，沈三这笔债记上了账，到第 45 年还没清。今夜有人站在门外，问你还认不认。
PASS Ⅲ-4 问出谁死在哪年 · 第 33 年，守台老人死了。孤峰下那堆纸没人再烧。到第 45 年，你才听见有人叫你。
PASS Ⅲ-6 问出哪年没回家 · 第 42 年，家里来信说爹的腿熬不过那个冬天。你把信压在箱底。到第 45 年，你没回去过。
PASS Ⅴ-1 三问出现率 ≥60%/世 · 40/40 = 100%
PASS Ⅴ-2 三处落点都能走到 · {"break":40,"death":12,"leave":4}
PASS Ⅴ-3 答对/答错/折中/跳过都有发生 · {"right":25,"wrong":12,"mid":14,"skip":5}
PASS Ⅴ-4 模拟里抽到多组不同的题 · 7 组：sword/home/laozu/omen/dead/origin/person
  模拟摘要：40 世 · 问到 40 世 · 落点 {"break":40,"death":12,"leave":4} · 结果 {"right":25,"wrong":12,"mid":14,"skip":5} · 题组 7

===== 85 PASS / 0 FAIL =====

$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/test-first-hour.mjs
PASS 88 · FAIL 0 · WARN 1
WARN 项：Ⅲ-7 陈执事记忆点在自然排期里不可靠（基线已有）

$ node scripts/test-endings.mjs
===== 41 PASS / 0 FAIL =====

$ node scripts/test-ledger.mjs
===== 222 PASS / 0 FAIL =====

$ node scripts/test-save.mjs
===== 15 PASS / 0 FAIL =====

$ node scripts/check-chain.mjs
... OK 剑狱账只多一行、runs 只 +1（退出码 0）

$ node scripts/test-breaking.mjs
===== 108 PASS / 0 FAIL =====
```

其余 `test-*` 全量回归（`test-a22f` 3/0、`test-actions` 75/0、`test-alchemy` 125/0、`test-codex` 80/0、`test-duel` 115/0、`test-economy` 10/0、`test-fates` 87/0、`test-shijing` 125/0）均 0 FAIL。

## 5. 旧档兼容说明

- 旧档 `life` 没有 `heartDemon`：`ensure` 补 0；没有 `heartQ` / `heartQPending` / `heartQUsed` 补空表，无需迁移版本号。
- `heartDemon` 为字符串 / NaN / 负数 / 超上限：分别收回 0 / 0 / 0 / 9；`heartQ*` 坏值收回空表。
- 未新增货币、未改 `window.__life`（仓库中不存在该调试口）、未改 `src/data_*.js` 等他人文件。
- 旧档在大限 / 离山 / 破境入口仍会正常问心；跳过或答完都不影响原流程。

## 6. 残留 / 限制

- 破境前问心按「这一世首个可破境关口」问一次；破境失败重试不会重复问。若希望每个境界都问一次，需要改 `heartQ` 的 key，会改变「三问」总数，待 lead 定。
- 大限 / 离山时人已寿尽，牌面上的「折 1 年」会自动落成「业 +1」（`heartEffectText` 与 `heartAnswer` 同一口径），避免把死人折活。
- 未新增图鉴独立分类（`src/codex.js` 不在本卡热文件清单）；答案已通过账本 `omen` 行、选择轨、`story.flags.heart_*`、`echoNext`、结局判词可被现有图鉴 / 回响引用。若需要独立图鉴条目，后续卡接 `codex.js`。
- 截图来自 headless Chromium 自动真实点击，不是真人试玩数据；未新增真人试玩口径。
- `validate-content` 的 WARN 2 与 `test-first-hour` 的 WARN 1 均为基线已有项，未新增。
- 本机未跑 vite / build-* / release-check / publish.sh（按工程约定）；未部署、未推 main。

## 7. 推送与远端证据

分支：`deliver/I-04`（从 `deliver/I-03` @ `e783f47` 切出；基线 `lingxu/integration` @ `56e379d`）

```text
$ git rev-parse HEAD
c1b91e88e68d44e6828fa678777cd8de7b6ad490

$ git ls-remote origin refs/heads/deliver/I-04
c1b91e88e68d44e6828fa678777cd8de7b6ad490	refs/heads/deliver/I-04
```

推送结果：`* [new branch] deliver/I-04 -> deliver/I-04`（退出码 0）。以上为功能提交 `c1b91e8` 的 `ls-remote` 原始输出；本报告的回填提交追加在其后，最终远端 HEAD 以交付回执里的 `git ls-remote` 复核为准。
