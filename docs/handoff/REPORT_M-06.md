# REPORT_M-06 · 4 条样板（第一版待反馈）

- 卡：M-06 ｜ 轨：M（心事）｜ 基线：`origin/main` `fced33ad51b52daef9cdeab22e24d085e1adeb24`
- 代码提交：`ec0f7b430836c231036c8209f9d6bfc71dd308eb`
- 状态：**第一版待反馈**。本次按派单指令先交 **4 条**（2 位 W3 新人 + 2 位旧人），交完停下等 lead 的 `R-M-06`，不开始 M-07。
- 交付文件：
  - `src/data_mind_ext5.js`：92 行，`MINDS_EXT5` 现有 4 条；另把文件头旧人数量从过时的「4 条」改为卡面的「8 条」。
  - `docs/handoff/REPORT_M-06.md`：本报告。
- 未改 `life.js`、`data_people*.js`、validator、其他心事/事件/账本文件；未跑构建、发布或实机。

## 1. 完成内容（逐条对卡面）

| id | npc | 新/旧 | 标题 | 前置 `after` | need | pay | due / weight / scene / when |
|---|---|---|---|---|---|---|---|
| `mx5_zongzhu_name_page` | `zongzhu` | W3 新人 | 除名那一页 | `mx_shen_roll`（沈三） | `copy×2` | bond 2 / merit 8 | 10 / 7 / `plaza` / ≥45 |
| `mx5_dan_granny_dregs` | `dan_granny` | W3 新人 | 半罐废丹 | `chen_brew`（陈执事） | `brew×1` | bond 1 / merit 8 | 8 / 6 / `alchemy` / ≥40 |
| `mx5_fu_interest` | `fu` | 旧人 | 多出来的利钱 | `mx_fu_tally`（卖符的人） | `visit_map×1` | bond 2 / merit 8 | 9 / 5 / `library` / ≥40 |
| `mx5_w04_new_cake` | `w_04` | 旧人 | 新蒸的饼 | `mx2_w04_cake`（农妇） | `visit_plaza×1` | bond 1 / merit 6 | 8 / 4 / `map` / ≥40 |

- 4 个 id 均以 `mx5_` 开头且唯一；`title/say/call/need/pay/due/weight/scene` 齐全。
- `need.key` 全部在 §3.3 白名单；`npc` 均为 `PEOPLE` id：两位新人见 W3 N-06 分支，`fu/w_04` 在当前 `main` 的 `PEOPLE` 中。
- 数值：bond 1–2、merit 6–8、无 karma、无物品发放；due 8–10、weight 4–7。
- 每条都有独立新链 `chain`、`step: 1`，并用 `after` 接一件已完成的旧事。**没有引用尚未合入的 M-04/M-05 心事**。
- 前置选择注意了可达性：没有把丹婆接到陈执事 40 岁后的长链末端；掌门那条仍需先完成沈三后期心事，属于有意保留的长线门槛。
- 文风上均为具体物/动作：旧册与朱批、废丹罐与年份刻痕、铜钱与账本、蓝布篮与伙房；不新增人物、物品或系统字段。
- 已对照 `src/data_mind*.js` 与已 fetch 的 M-04/M-05 分支 grep 标题、链名，未发现同题/同链重复。

### 「二段线」口径请 lead 确认

本版把「二段线」理解为：**本条作为既有前置心事之后的第二段/后续，在 `mx5` 内只写一条**，以符合 M-06「总计 +16 条」的硬数量。若 lead 的意思是每位旧人/新人都要在 `mx5` 内写「起头 + 承接」两件，则 8 位新人 + 8 位旧人的总量会变成 24 或 32，与 +16 冲突；本版未自行放量，待 `R-M-06` 明确。

另：§3.3 写「M-06 先交 6 条样板」，本次直接派单要求「先交 4 条，至少 2 新 + 2 旧」，故按最新指令交 4 条。反馈后若仍按 16 条总量补齐，剩余 12 条为新人 6 条、旧人 6 条。

## 2. W3 人物依赖（重要，未隐藏）

当前远端 `origin/main` 仍是 `fced33a`，`src/data_people_ext.js` / `ext2.js` 是空桩，运行时只有 28 个 `PEOPLE`、11 个 `NPCS`，**没有** `zongzhu` / `dan_granny`。因此：

- 在本分支纯净 `main` 基线上跑 validator，会准确报 2 条 `npc 不存在`，不是 id 拼错。
- 已 fetch 并核对：`deliver/N-06`（`dfd8e72`）含 `zongzhu/lib_clerk/measure_elder/dan_granny`；`deliver/N-07`（`195262d`）含 `swordmaid/lib_scribe/fu_shopgirl/steward`。
- 为验证合入后的真实结果，在 `/tmp/m06-integrate` 的**临时副本**中仅叠加 N-06 + N-07 两版 `data_people_ext*.js` 与本卡 `data_mind_ext5.js`，未改本工作区、未把人物文件提交到 M-06。该环境为 36 人 / 139 条心事，validator `ERROR 0 · WARN 2`。N-08 的深化台词不是本卡必要依赖。
- lead 合入 N-06/N-07 后，本分支在最新 main 上应恢复 `ERROR 0 · WARN 2`；若 lead 希望 M-06 必须在未合 W3 的 main 上单独全绿，则需要先合人物包，或明确允许临时使用其他现有 npc（本版没有这样替换）。

## 3. 自检原始输出尾部

### 3.1 `node --check src/data_mind_ext5.js`

```text
（无输出，退出码 0）
```

### 3.2 本分支、纯净 `fced33a` 基线：`node scripts/validate-content.mjs`

```text
   [PASS] 474 项 · id 唯一 474 / 标题重复 1 · 错误 0 · 提示 1
-- 2. 心事 MINDS --
   [FAIL] 139 项 · id 唯一 139 · 错误 2 · 提示 0
   [PASS] 28 项 · PEOPLE_ORDER 11 人 / NPCS 11 人 · 错误 0 · 提示 0
   [ERROR] MINDS:mx5_zongzhu_name_page — npc 不存在：'zongzhu'
   [ERROR] MINDS:mx5_dan_granny_dregs — npc 不存在：'dan_granny'
================================================================
汇总：ERROR 2 · WARN 2
未通过：先修 ERROR（退出码 1）
================================================================
```

两个 WARN 均为基线旧账：

```text
[WARN] EVENTS — 标题重复 2 次：「丹房起火」
[WARN] LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔（brief 建议 ≥2）
```

### 3.3 临时叠加 N-06 + N-07 后：`node scripts/validate-content.mjs`

```text
事件 474 · 心事 139 · 账本开头 26 · 回响链 30 · 人物 36
-- 2. 心事 MINDS --
   [PASS] 139 项 · id 唯一 139 · 错误 0 · 提示 0
   [PASS] 36 项 · PEOPLE_ORDER 19 人 / NPCS 11 人 · 错误 0 · 提示 0
   [PASS] 36 项 · ext 开头 18 / ext 链 18 · 错误 0 · 提示 0
================================================================
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
================================================================
```

### 3.4 `node scripts/sim-events.mjs 40`

纯净基线与 N-06+N-07 集成环境均退出 0。集成环境原始输出：

```text
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 63，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```

### 3.5 4 条流程测试（临时脚本，未入库）

在 N-06+N-07 集成环境逐条验证：前置未完成不能接 → 前置完成后可接 → 条件未满不能交 → `mindDo` 做满后可交 → `mindFinish` 成功并写入 `mindDone`。

```text
PASS mx5_zongzhu_name_page | after=mx_shen_roll | copy×2 | merit=8 bond=2
PASS mx5_dan_granny_dregs | after=chen_brew | brew×1 | merit=8 bond=1
PASS mx5_fu_interest | after=mx_fu_tally | visit_map×1 | merit=8 bond=2
PASS mx5_w04_new_cake | after=mx2_w04_cake | visit_plaza×1 | merit=6 bond=1
MIND_FLOW_OK 4/4
```

## 4. 已知不足 / 待 lead 定

1. **W3 人物合入顺序**：见 §2；这是当前唯一 validator ERROR 来源。
2. **`w_04` 名字回显**：`w_04` 在 `PEOPLE` 中、满足卡面 npc 校验，但不在 `life.NPCS` 的 11 个固定旧 id 中；`mindWho/mindOffer/mindFinish` 的旧取名逻辑只查 `NPCS`，界面可能回显 id。此为 M-03/M-04 已报告的同一问题（RULINGS Q3），本卡按要求未改 `life.js`。若 lead 要求样板阶段避开，可把这一条换成 `nvzi` 或 `laozu`。
3. **掌门前置较深**：`mx_shen_roll` 是沈三 45 岁后的长线末条，可能使掌门心事偏晚。若希望新人更早出现，反馈后可把 `after` 改为 `mx_shen_thread` 或去掉，只保留 `when`。
4. **后续 12 条未写**：等 `R-M-06` 对文风、题材、前置深浅和「二段线」口径反馈后再放量；不会在本版自行补到 16 条。

## 5. 边界 / 下一步

- 只写了 M-06 指定文件和本报告；没有改其他卡的文件，没有把 W3 人物数据带入本分支。
- 未推 `main`、未 force；推送目标仅 `HEAD:deliver/M-06`。
- 下一步：**停下等 `R-M-06`**，不开始 M-07。
