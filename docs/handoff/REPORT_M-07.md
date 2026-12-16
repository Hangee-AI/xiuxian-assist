# REPORT_M-07 · 重点旧人物二/三段 +18

- 卡：M-07 ｜ 轨：M（心事）｜ 分支：`deliver/M-07`
- 基线：`origin/main` `432bc8516c15dc54fb8c7bb6798e2a8db24fcfa0`（开工前重新 fetch 核对）
- 代码提交：`412d23a2b1fd2866bc2674ca9e1f663b8778d975`
- 交付文件：`src/data_mind_ext6.js`（369 行，`MINDS_EXT6` 18 条）＋本报告
- 状态：**第一版待反馈**。18 条一次交齐（9 人 × 2），不依赖 M-06，也不依赖任何未合入的分支。

## 1. 数量与覆盖

- `MINDS_EXT6.length = 18`，`mx6_` 唯一 id 18/18；9 位重点旧人各 2 条。
- 覆盖：`xiao` / `shen` / `qingwu` / `baitang` / `peiqi` / `jiangyi` / `zhao` / `chen` / `lv_02`。
- 每条都有 `title/say/call/need/pay/due/weight/scene/hint/chain/step/after`，均为新 chain、`step: 1`，接在该人物既有心事之后（跨链续写，符合校验器的 chain 规则）。
- 全表 `after` 只指向已合入 main 的旧心事，**不引用 `mx5_`（M-06）**；两卡可以任意顺序合入。
- 标题与既有 183 条（不含本包）无重名；`need.key` 全在 §3.3 白名单；pay 为 bond 1–2、merit 6–8，无 karma、无物品；due 7–10、weight 4–5。

## 2. 18 条清单

| # | id | npc / 人物 | 标题 | 前置 `after` | need | due / weight / scene |
|---:|---|---|---|---|---|---|
| 1 | `mx6_xiao_winter_mat` | `xiao` / 小满 | 过冬的草帘 | `xiao_name` | `visit_map×1 + visit_forest×1` | 9 / 5 / `forest` |
| 2 | `mx6_xiao_ginger` | `xiao` / 小满 | 一包姜片 | `mx_xiao_share` | `visit_plaza×1` | 7 / 4 / `forest` |
| 3 | `mx6_shen_wine` | `shen` / 沈三 | 墙根下的酒 | `mx3_shen_sheath` | `visit_plaza×1 + visit_map×1` | 9 / 5 / `plaza` |
| 4 | `mx6_shen_latebook` | `shen` / 沈三 | 逾期的那本书 | `mx_shen_roll` | `visit_library×1` | 8 / 4 / `library` |
| 5 | `mx6_qingwu_net` | `qingwu` / 青梧 | 补一张网 | `mx3_qingwu_half` | `visit_map×1 + visit_forest×1` | 8 / 4 / `map` |
| 6 | `mx6_qingwu_reed` | `qingwu` / 青梧 | 对岸的芦苇 | `qingwu_shore` | `visit_map×1` | 8 / 4 / `map` |
| 7 | `mx6_baitang_wrap` | `baitang` / 白棠 | 缠手的布 | `baitang_after` | `visit_forest×1 + visit_plaza×1` | 8 / 5 / `plaza` |
| 8 | `mx6_baitang_name` | `baitang` / 白棠 | 孩子的名字 | `mx_baitang_guest` | `copy×1` | 10 / 5 / `plaza` |
| 9 | `mx6_peiqi_lantern` | `peiqi` / 裴七 | 界石上的灯 | `mx_peiqi_flint` | `craft_fu×1 + visit_forest×1` | 9 / 4 / `forest` |
| 10 | `mx6_peiqi_water` | `peiqi` / 裴七 | 一罐凉水 | `peiqi_border` | `visit_map×1 + visit_forest×1` | 8 / 5 / `forest` |
| 11 | `mx6_jiangyi_seam` | `jiangyi` / 绛衣 | 石缝里的草 | `jiangyi_seal` | `visit_realm×1` | 8 / 4 / `realm` |
| 12 | `mx6_jiangyi_robe` | `jiangyi` / 绛衣 | 改过的旧袍 | `mx3_jiangyi_balance` | `visit_map×1` | 9 / 4 / `realm` |
| 13 | `mx6_zhao_book` | `zhao` / 赵阈 | 借来的书 | `zhao_copy` | `visit_library×1` | 7 / 5 / `library` |
| 14 | `mx6_zhao_blade` | `zhao` / 赵阈 | 没开刃的剑 | `zhao_last` | `visit_sword×1` | 8 / 5 / `sword` |
| 15 | `mx6_chen_drawer` | `chen` / 陈执事 | 抽屉上的字 | `chen_last` | `copy×1` | 9 / 4 / `alchemy` |
| 16 | `mx6_chen_spoon` | `chen` / 陈执事 | 一把铜药匙 | `chen_pill` | `visit_forest×1` | 8 / 4 / `alchemy` |
| 17 | `mx6_lv02_expired` | `lv_02` / 沈红绡 | 过期的票 | `mx3_lv02_interest` | `copy×1` | 10 / 4 / `plaza` |
| 18 | `mx6_lv02_owed` | `lv_02` / 沈红绡 | 她欠的那笔 | `mx3_lv02_interest` | `visit_map×1` | 10 / 5 / `plaza` |

## 3. 题材边界（与 M-06、旧卡不撞）

- **避开 M-06 的物件**：草鞋、磨刀石、碎瓦、药签、鞘上的旧绳、新蒸的饼、多出来的利钱、罐底的沙。本包一条未用。
- **避开既有桥段**：小满的「分根 / 赔垄 / 药圃账」之外，本包写入冬盖帘、送姜片；沈三不碰房钱、剑鞘、匾额，改埋了十年的酒与逾期借书；青梧不碰沙与罐，改写补网、割芦苇；白棠不碰木剑、酒、剑鞘，改写缠手布与孩子起名；裴七不碰火石、火镰，改写界石挂灯、路上添水；绛衣不碰玉与井，改写石缝拔草、改袍；赵阈只写离场前的还书与寄剑；陈执事不碰炉灰、炉盖，改写道具编号与药匙；沈红绡不碰墙上名字与月底利，改写核旧票、还自己欠的那笔。
- 数值克制：无灵石/物品发放，未新增 flag 或系统字段；`log` 只写既有的 `deed`。

## 4. 可达性：赵阈与陈执事有时间窗

- `NPC_GONE` 里 `zhao` 在 33 岁（`zhao_leave`）离场、`chen` 在 41 岁（`chen_new`）换人，`isGone` 会把挂着的这类心事搁下。
- 因此赵阈两条接 `zhao_copy` / `zhao_last`（早期链），`when` 只用 `!!l.met.zhao`，不设 40 岁门槛；陈执事两条接 `chen_last` / `chen_pill`，`when: 20–40`。两人四条都落在离场前。
- 其余七人无离场标记，门槛设在 30–55 岁之间，接的都是该人物 40 岁后的续篇。

## 5. 自检原始输出（本分支 = main + 本文件）

### 5.1 `node --check src/data_mind_ext6.js`

```text
（无输出，退出码 0）
```

### 5.2 `node scripts/validate-content.mjs`

```text
================================================================
灵墟 · 内容统一校验（K-03）
================================================================
事件 550 · 心事 201 · 账本开头 34 · 回响链 38 · 人物 40

-- 1. 事件卡 EVENTS --
   [PASS] 550 项 · id 唯一 550 / 标题重复 1 · 错误 0 · 提示 1
-- 2. 心事 MINDS --
   [PASS] 201 项 · id 唯一 201 · 错误 0 · 提示 0
-- 3. 人物 PEOPLE --
   [PASS] 40 项 · PEOPLE_ORDER 23 人 / NPCS 11 人 · 错误 0 · 提示 0
...
   [WARN] EVENTS — 标题重复 2 次：「丹房起火」
   [WARN] LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔（brief 建议 ≥2）
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
```

退出码 **0**；两条 WARN 均为基线旧账，本包未新增。

### 5.3 `node scripts/sim-events.mjs 40`

```text
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 79，最多：o_pick×480 goal_pick×480 mt_calamity×360 q2_57_bigmeet2×40 s07_stele×40 q2_59_duel×40
```

退出码 **0**。

### 5.4 18 条接取 / 计数 / 交差（临时脚本，未入库）

每条均验证：前置未完成不能接 → 写入 `mindDone[after]` 后可接 → `mindDo` 做满 need → `mindFinish` 成功。年份固定 50 以覆盖 `when`，不是完整一生的自然可达性统计。

```text
ALL_18_FLOWS_OK total=201
FLOW_EXIT=0 VALIDATE_EXIT=0 SIM_EXIT=0
```

## 6. 已知不足 / 待 lead 定

1. **`lv_02` 可能回显 id**：`lv_02` 在 `PEOPLE` 中但不在 11 个固定 `NPCS`；`life.mindWho()` 只查 `NPCS`，挂起/可交差等旧文案可能显示 `lv_02`。这是 M-03/M-04 已报的既有问题（RULINGS Q3），本卡按边界未改 `life.js`。
2. **两条共用前置**：`mx6_lv02_expired` 与 `mx6_lv02_owed` 都接 `mx3_lv02_interest`，`mx6_zhao_book` 与既有 `zhao_last` 线并行；若 lead 希望每条严格串成链，可把后者改成 `after` 前者并调整 chain/step，一行改动。
3. **未做 3000 世统计**：赵阈/陈执事的时间窗靠 `isGone` 兜底，未统计实际完成率；若 A-17/A-23 报稀疏，可把 `when` 下调或改接更早的前置。
4. **未跑浏览器实机**：按 §0 只做 Node 校验、事件模拟与流程测试，未构建/发布。

## 7. 边界 / 下一步

- 只改 `src/data_mind_ext6.js` 与本报告；未动 `life.js`、人物文件、校验器、其他 ext，未推 main。
- 推送仅 `HEAD:deliver/M-07`，不 force。
- 下一个任务等 lead 指派，不自行开其他卡。
