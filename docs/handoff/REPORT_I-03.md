碰热文件：src/life.js、src/scenes.js、scenes.html

# REPORT_I-03 · 破境试炼（一屏 3 选 1）

结论：**PASS**（交付分支 `deliver/I-03`，基线 `lingxu/integration` @ `56e379d` / `main` @ `5e6c969`）

## 1. 改了什么

| 文件 | 行 | 改动 |
|---|---|---|
| `src/life.js` | 239、467-468 | 新增 `life.heartDemon`（心魔计数，旧档缺省按 0 读；坏值收回 0..9）。不新增货币。 |
| `src/life.js` | 2254-2257 | 心魔在闭关时自己找上来：`duelOfferForAction` 触发 `demon/inner_demon`。 |
| `src/life.js` | 8838-9080 | 破境试炼状态机：`BREAK_BASE_RATES = [0.80,0.60,0.45,0.30]`、`breakPillOffer`、`breakGate`、`breakSuccessRate`、`breakTrialOptions`、`breakTrialInfo`、`breakthrough(state, modeId)`；保留 `breakRisk` 旧导出口径。 |
| `src/scenes.js` | 1041-1042 | HUD 道行行追加 `心魔 N`（有才显示），让后果留在画面上。 |
| `src/scenes.js` | 1176-1184 | 道行顶到本境上限时，年度行动底栏多出「破境」入口（`#dock-break`）。 |
| `src/scenes.js` | 10477-10565 | 破境面板改为一屏 3 选 1：稳破 / 以药助 / 强行，牌面写清成功率、耗年、失败代价；失败后保留失败横幅并可原地重来。 |
| `src/scenes.js` | 10567-10620 | `playBreak` 支持成功/失败两套字卡：成功 `break_ok + ascend`，失败 `break_fail`；失败字卡写明寿元/心魔/丹的损失。 |
| `src/scenes.js` | 10813-10858 | `bindBreakthrough` 接三种破法，成功后刷新存档/HUD/面板，失败后回三选一可重来。 |
| `scenes.html` | 904-949、1287-1290、3467 | 破境字卡失败样式、3 选 1 卡片样式与 390 窄屏紧凑布局、底栏破境按钮。 |
| `scripts/test-breaking.mjs` | 新增 | 108 条断言：四境 × 三路径、失败不清空、前置条件、旧档兼容、40 世模拟。 |
| `docs/handoff/artifacts/I-03/*.png` | 新增 | 1440×900 与 390×844 各 5 张实机截图。 |

### 机制口径（与 I-03 卡一致）

- **稳破**：基础成功率 80 / 60 / 45 / 30%（练气→筑基 / 筑基→金丹 / 金丹→元婴 / 元婴→化神）；失败损 1–2 年寿元（前两关 1 年，后两关 2 年），**不降境界、不清空**。
- **以药助**：消耗身上最好的一颗丹（有名字丹优先，其次无名丹），成功率 +15–20%（下品 +15%、中品 +16%、上品 +18%、极品/破境丹 +20%）；失败丹已服下，另损 1 年寿元。
- **强行**：成功率 +10%；失败损 3 年寿元并 `心魔 +1`。
- **三种破法**都先花掉该关的闭关年数（`REALMS[next].cost`：15 / 30 / 50 / 80 年）；失败不返还，但不再像旧版那样按闭关年数的 75% 额外折寿。
- **心魔**：每点使后续破境成功率 −5%（封顶 −20%），并在闭关行动里按点数概率招来 `inner_demon` 斗法；HUD 与破境面板可见。
- **成功**：境界提升、`realmAt` 更新、入账/日志、面板与 HUD 刷新，并保留到境小劫（只影响寿元上限，不改变“成功”判定）。

## 2. 玩家可见：改前 → 改后

| 位置 | 改前 | 改后 |
|---|---|---|
| 破境面板 | 一个「闭关破境（N 年）」按钮，只看一个走火率 | 一屏三张牌：稳破 / 以药助 / 强行，各自写清成功率、耗年、失败代价 |
| 破境前决定 | 没有可选项 | 选丹（消耗资源）、选稳（低代价）、选强（高成功率 + 心魔）——会改后续资源与破境/闭关路线 |
| 失败反馈 | 面板里一行字，失败损失 75% 闭关年数 + 悟 −1 | 全屏「未成」字卡 + `break_fail` 音效 + 明确列出损寿元/心魔/丹；回到三选一并带失败横幅，可原地重来 |
| 成功反馈 | 全屏字卡 + 音效 + 面板更新 | 保留并追加破法/服丹/心魔信息；HUD 境界与寿元同步 |
| 入口 | HUD「破境」/ 洞府 / 渡劫台 / K 键 | 以上全部保留；道行圆满时年度行动底栏出现「破境」按钮，HUD 显示「可破境 · 心魔 N」 |
| 旧档 | 无 `heartDemon` 字段 | `ensure` 补 0；坏值/负值/超上限收回 0..9；旧档可直接进三选一 |

对应派单 §4 验收 Gate：「破境试炼 / 心魔三问 / 五幕目标 / 云游接入 4 个新玩法从主 UI 可达、有截图、有测试」中的破境试炼部分；主 UI 入口为 HUD「破境」与年度行动底栏「破境」。

## 3. 验收命令与原始输出摘要

```text
$ node --check src/life.js
$ node --check src/scenes.js
$ node --check scripts/test-breaking.mjs
（均无输出，退出码 0）

$ node scripts/test-breaking.mjs
...
PASS Ⅴ-1 40 世里至少 3 次成功破境 · 尝试 308 · 成功 150 · 失败 158 · 分布 0/1/2/3/34
PASS Ⅴ-2 模拟中三种破法都能走通 · {"steady":89,"pill":32,"force":29}
PASS Ⅴ-3 40 世均未产生 NaN / 负寿元 · 终年 197–886
  模拟摘要：40 世 · 尝试 308 · 成功 150 · 失败 158 · 终境分布 练气/筑基/金丹/元婴/化神 = 0/1/2/3/34

===== 108 PASS / 0 FAIL =====

$ node scripts/validate-content.mjs
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/test-first-hour.mjs
PASS 88 · FAIL 0 · WARN 1
WARN 项：Ⅲ-7 陈执事记忆点在自然排期里不可靠

$ node scripts/test-endings.mjs
===== 41 PASS / 0 FAIL =====

$ node scripts/test-ledger.mjs
===== 222 PASS / 0 FAIL =====

$ node scripts/check-chain.mjs
... OK 了了就消失 / OK 剑狱账只多一行、runs 只 +1（退出码 0）

$ node scripts/test-save.mjs
===== 15 PASS / 0 FAIL =====

其余 test-* 全量回归（test-a22f 3/0、test-actions 75/0、test-alchemy 125/0、test-codex 80/0、test-duel 115/0、test-economy 10/0、test-fates 87/0、test-shijing 125/0）均 0 FAIL。
```

## 4. 截图（真实点击，1440 与 390 各一组）

截图在 `docs/handoff/artifacts/I-03/`。脚本用 Chromium CDP `Input.dispatchMouseEvent` 真实点击：
`#btn-break` → 强行（失败）→ 点字卡回重试面板 → 稳破（成功）→ 点字卡到出关结果，HUD 境界变为「筑基」、心魔为 1。

| 视图 | 文件 |
|---|---|
| 1440×900 | `1440-01-choice.png`（三选一）、`1440-02-fail-card.png`（失败字卡）、`1440-03-fail-retry.png`（失败后重试）、`1440-04-success-card.png`（成功字卡）、`1440-05-success-done.png`（破境完成面板） |
| 390×844 | `390-01-choice.png`、`390-02-fail-card.png`、`390-03-fail-retry.png`、`390-04-success-card.png`、`390-05-success-done.png` |

实机跑完后的状态（两视口一致）：
`{"realm":1,"heartDemon":1,"year":66,"span":140,"rank":"筑基"}`。

## 5. 旧档兼容说明

- 旧档 `life` 没有 `heartDemon`：`ensure` 从 `newLife()` 补 0，无需迁移版本号。
- `heartDemon` 为字符串/NaN/负数/超上限：分别收回 0 / 0 / 0 / 9。
- 未新增货币、未改 `window.__life`（仓库中不存在该调试口，未触碰）、未改 `src/data_ledger*.js` 等他人文件。
- `breakthrough(state)` 不传第二参时默认 `steady`，旧脚本 `sim-*` / `reachability-report` 调用方式不变。

## 6. 残留 / 限制

- 心魔目前只有「增加」路径（强行失败）与「降低成功率 / 招来闭关心魔斗法」的代价，尚无专门的清除入口；后续若需要，可在渡劫台或静养里接，但本轮未扩系统。
- 以药助按「身上最好的一颗丹」消耗，未让玩家在破境前单独挑选丹的种类（牌面会写清将消耗的丹与成色）。
- 截图来自 headless Chromium 自动真实点击，不是真人试玩数据；未新增真人试玩口径。
- `validate-content` 的 WARN 2 与 `test-first-hour` 的 WARN 1 均为基线已有项，未新增。

## 7. 推送与远端证据

分支：`deliver/I-03`（从 `lingxu/integration` @ `56e379d` 切出；基线 `main` @ `5e6c969`）

```text
$ git rev-parse HEAD
73501b18f1d023a615f6a4740f00445ad662e662

$ git ls-remote origin refs/heads/deliver/I-03
73501b18f1d023a615f6a4740f00445ad662e662	refs/heads/deliver/I-03
```

推送结果：`* [new branch] deliver/I-03 -> deliver/I-03`（退出码 0）。以上为功能提交 `73501b1` 的 `ls-remote` 原始输出；本报告的回填提交（`docs(I-03): 回填推送 hash 与 ls-remote 证据`）追加在其后，最终远端 HEAD 以交付回执里的 `git ls-remote` 复核为准。
