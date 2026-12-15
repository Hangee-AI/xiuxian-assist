# REPORT_M-06 · 4 条样板（第一版待反馈 · R1 占位修正）

- 卡：M-06 ｜ 轨：M（心事）｜ 基线：`origin/main` `fced33ad51b52daef9cdeab22e24d085e1adeb24`
- 初版代码提交：`ec0f7b430836c231036c8209f9d6bfc71dd308eb`
- 本轮修正提交：`0fa53403771625e2ccab23678de5d320a6a2ea1e`
- 状态：**第一版待反馈**。本次按 lead 的 `R-M-06` 修正：不叠加 N-06/N-07，本分支单独在裸 `fced33a` 上达到 **ERROR 0 · WARN 2**。仍只交 4 条，停下等下一轮反馈，不开始 M-07。
- 交付文件：
  - `src/data_mind_ext5.js`：100 行，`MINDS_EXT5` 现有 4 条；文件头旧人数量已按卡面改为 8 条。
  - `docs/handoff/REPORT_M-06.md`：本报告。
- 未改 `life.js`、`data_people*.js`、validator、其他心事/事件/账本文件；未把 W3 人物文件带入本分支，未跑构建、发布或实机。

## 1. 目标人物 → 当前占位 → W3 合入后替换对照

| 心事 id | 原目标人物 | 当前运行时 `npc`（合法占位） | N-06/N-07 合入后的替换 |
|---|---|---|---|
| `mx5_zongzhu_name_page` | `zongzhu`（掌门，N-06，未合 main） | **`shen`（沈三）** | `npc: 'shen'` → **`npc: 'zongzhu'`**；同时把沈三口吻的 `say/call/log/hint` 换回掌门/主殿版本，可从 `ec0f7b4` 同 id 条目取原文。`after: mx_shen_roll`、`copy×2`、pay/due/weight 可保留。 |
| `mx5_dan_granny_dregs` | `dan_granny`（丹房婆婆，N-06，未合 main） | **`xiao`（小满）** | `npc: 'xiao'` → **`npc: 'dan_granny'`**；同时把小满转述婆婆的 `say/call/log/hint` 换回婆婆本人的版本，可从 `ec0f7b4` 同 id 条目取原文。`after: chen_brew`、`brew×1`、pay/due/weight 可保留。 |
| `mx5_fu_interest` | `fu`（卖符的人，main 已有） | `fu`，**无需占位** | 不替换。 |
| `mx5_w04_new_cake` | `w_04`（农妇，main 已有） | `w_04`，**无需占位** | 不替换。 |

- 两个目标 id 只保留在源码注释和本表中，**不再作为运行时 `npc`**；因此裸 main 不会报人物不存在。
- 本轮不是只替换 `npc`：两条占位的 `say/call/log/hint` 已同步改成沈三/小满的在场行为，避免出现「`npc=shen`，说话人却是掌门」的混合状态。
- 合入替换时只改上述两条，**不要整文件回滚**，以免丢掉本轮其他修正。

## 2. 完成内容（逐条对卡面）

| id | 当前 npc / 人物 | 标题 | 前置 `after` | need | pay | due / weight / scene / when |
|---|---|---|---|---|---|---|
| `mx5_zongzhu_name_page` | `shen` / 沈三（掌门目标占位） | 除名那一页 | `mx_shen_roll`（沈三） | `copy×2` | bond 2 / merit 8 | 10 / 7 / `plaza` / ≥45 |
| `mx5_dan_granny_dregs` | `xiao` / 小满（丹婆目标占位） | 半罐废丹 | `chen_brew`（陈执事） | `brew×1` | bond 1 / merit 8 | 8 / 6 / `alchemy` / ≥40 |
| `mx5_fu_interest` | `fu` / 卖符的人 | 多出来的利钱 | `mx_fu_tally`（卖符的人） | `visit_map×1` | bond 2 / merit 8 | 9 / 5 / `library` / ≥40 |
| `mx5_w04_new_cake` | `w_04` / 农妇 | 新蒸的饼 | `mx2_w04_cake`（农妇） | `visit_plaza×1` | bond 1 / merit 6 | 8 / 4 / `map` / ≥40 |

- 4 个 id 均以 `mx5_` 开头且唯一；`title/say/call/need/pay/due/weight/scene` 齐全。
- `need.key` 全部在 §3.3 白名单；4 个当前 `npc` 均为裸 `fced33a` 的 `PEOPLE` id，其中 `shen/xiao/fu` 也在 `NPCS` 中。
- 数值：bond 1–2、merit 6–8、无 karma、无物品发放；due 8–10、weight 4–7。
- 每条都有独立新链 `chain`、`step: 1`，并用 `after` 接一件已完成的旧事；没有引用尚未合入的 M-04/M-05 心事。
- 丹婆目标条没有接陈执事 40 岁后的长链末端，而是接早期 `chen_brew`；掌门目标条仍接沈三后期 `mx_shen_roll`，是有意保留的长线门槛。
- 已对照 `src/data_mind*.js` 与已 fetch 的 M-04/M-05 分支 grep 标题、链名，未发现同题/同链重复。

### 「二段线」口径请 lead 确认

本版把「二段线」理解为：**本条作为既有前置心事之后的第二段/后续，在 `mx5` 内只写一条**，以符合 M-06「总计 +16 条」的硬数量。若 lead 的意思是每位旧人/新人都要在 `mx5` 内写「起头 + 承接」两件，则总量会与 +16 冲突；本版未自行放量，待 `R-M-06` 明确。

另：§3.3 写「M-06 先交 6 条样板」，最初派单要求「先交 4 条，至少 2 新 + 2 旧」，故按 4 条执行。反馈后若仍按 16 条总量补齐，剩余 12 条为其余 6 位新人目标与 6 条旧人段。

## 3. 本轮裸基线自检原始输出（无 N-06/N-07 叠加）

执行目录就是本分支工作区；`origin/main` 为 `fced33a`，`data_people_ext.js` / `ext2.js` 仍为空桩，运行时为 **28 人 / 11 NPCS / 139 心事**。

### 3.1 `node --check src/data_mind_ext5.js`

```text
（无输出，退出码 0）
```

### 3.2 `node scripts/validate-content.mjs`

```text
事件 474 · 心事 139 · 账本开头 26 · 回响链 30 · 人物 28

-- 1. 事件卡 EVENTS --
   [PASS] 474 项 · id 唯一 474 / 标题重复 1 · 错误 0 · 提示 1
-- 2. 心事 MINDS --
   [PASS] 139 项 · id 唯一 139 · 错误 0 · 提示 0
-- 3. 人物 PEOPLE --
   [PASS] 28 项 · PEOPLE_ORDER 11 人 / NPCS 11 人 · 错误 0 · 提示 0
...
-- 问题明细 --
   [WARN] EVENTS — 标题重复 2 次：「丹房起火」
   [WARN] LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔（brief 建议 ≥2）
...
================================================================
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
================================================================
```

退出码 **0**。两个 WARN 均为基线旧账，本卡没有新增 WARN。

### 3.3 `node scripts/sim-events.mjs 40`

```text
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 64，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```

退出码 **0**。

### 3.4 4 条流程测试（临时脚本，未入库）

在裸 main 逐条验证：前置未完成不能接 → 前置完成后可接 → 条件未满不能交 → `mindDo` 做满后可交 → `mindFinish` 成功并写入 `mindDone`。

```text
PASS mx5_zongzhu_name_page | npc=shen | after=mx_shen_roll | copy×2 | merit=8 bond=2
PASS mx5_dan_granny_dregs | npc=xiao | after=chen_brew | brew×1 | merit=8 bond=1
PASS mx5_fu_interest | npc=fu | after=mx_fu_tally | visit_map×1 | merit=8 bond=2
PASS mx5_w04_new_cake | npc=w_04 | after=mx2_w04_cake | visit_plaza×1 | merit=6 bond=1
BARE_MAIN_MIND_FLOW_OK 4/4
```

## 4. 首轮 ERROR 2 记录与修正

初版 `ec0f7b4` 直接把两个未合入的目标 id 写进运行时 `npc`，在裸 `fced33a` 上得到：

```text
[ERROR] MINDS:mx5_zongzhu_name_page — npc 不存在：'zongzhu'
[ERROR] MINDS:mx5_dan_granny_dregs — npc 不存在：'dan_granny'
汇总：ERROR 2 · WARN 2
未通过：先修 ERROR（退出码 1）
```

首轮报告中的「临时叠加 N-06 + N-07 后 ERROR 0」只用于确认人物词条本身，**不作为本卡验收依据**，本轮已删除该集成测试的验收口径。当前修正版使用 §1 的现有占位，裸 main 已全绿。

## 5. 已知不足 / 待 lead 定

1. **占位不是目标人物**：`shen/xiao` 只保证 W3 未合时可独立交付与试玩；N-06 合入后应按 §1 换回 `zongzhu/dan_granny`，并恢复对应口吻。
2. **`w_04` 名字回显**：`w_04` 在 `PEOPLE` 中、满足卡面 npc 校验，但不在 `life.NPCS` 的 11 个固定旧 id 中；旧取名逻辑可能在界面回显 id。这是 M-03/M-04 已报告的同一问题（RULINGS Q3），本卡未改 `life.js`。若 lead 要求样板阶段避开，可把这一条换成 `nvzi` 或 `laozu`。
3. **掌门前置较深**：`mx_shen_roll` 是沈三 45 岁后的长线末条；若希望目标掌门更早出现，可在换回时把 `after` 改为较早的前置。
4. **后续 12 条未写**：等下一轮反馈再放量；不会自行补到 16 条。

## 6. 边界 / 下一步

- 本轮只修改 `src/data_mind_ext5.js` 与本报告；没有改人物文件、校验器或 main。
- 推送仅 `HEAD:deliver/M-06`，不推 main、不 force。
- 下一步：**停下等 `R-M-06`**，不开始 M-07。
