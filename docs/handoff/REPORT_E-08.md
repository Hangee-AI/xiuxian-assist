# REPORT_E-08 · 暮年/收束/回响（50–80 岁）· 第一版待反馈

- 任务：W3 串内 E-08（最新口径：**24 张「暮年/收束/回响」**，50–80 岁，`map` / `realm` / `tribulation` / `forest`，题材为旧账上门、旧人最后一面、交代后事、最后一件小事；id 前缀 `a2e6_`）
- 基线：`acc01e5`（origin/main）
- 分支：`deliver/E-08`
- 本版：**24 / 24 张**，四景各 6，**无 gate**；仍标第一版待反馈
- commit：见 §7（本文件回填提交紧随内容提交之后）

## 0. 与上一版的差别（按卡重做）

上一版按“5 图入口/出口 + 日常”写了 12 张（`gate` 3 张），与卡面不符。本版按 `docs/handoff/TASKS_WAVE3.md` E-08 卡整包重写：

- 删除全部 12 张旧卡（含 3 张 `gate`、2 张日常卡），不留 id 复用。
- 按四景各 6 张重写：`map` / `realm` / `tribulation` / `forest`，**无 `gate`**。
- 每景覆盖四类题材，四类在本景至少各 1 张：`map` 2/1/1/2、`realm` 1/2/1/2、`tribulation` 2/1/1/2、`forest` 2/1/1/2（旧账/旧人/交代/小事）。
- 年龄全部 50–80；内容避开 `a2e3_` 的 30 张暮年回望卡（清单见 §5）。

## 1. 文件清单

| 文件 | 动作 | 说明 |
|---|---|---|
| `src/data_events_ext6.js` | 修改 | 重写为 24 张 `EVENTS_EXT6`；文件头注释改为本卡口径，import 增 `spendLingshi`；未改接线 |
| `docs/handoff/REPORT_E-08.md` | 修改 | 本报告 |

未改其他文件；未碰 `src/life.js` / `src/scenes.js` / 剑狱线 / `dist` / `assets` / `public`。

## 2. 条数与场景分布

- 24 张：`map` 6、`realm` 6、`tribulation` 6、`forest` 6。
- 年龄窗口：50–76 / 50–78 / 50–80 / 52–80 / 54–80，全部落在 50–80。
- 每卡 3 个选项；每卡至少 1 个真实代价（1 年 / 3–4 灵石 / 业力 +1 / 失去交代的机会）。
- 题材分布：旧账上门 7、旧人最后一面 5、交代后事 4、最后一件小事 8。

| # | id | 场景 | 年龄 | 题材 | 取舍 |
|---|---|---|---|---|---|
| 1 | `a2e6_map_debt_paper` | map | 52–80 | 旧账上门（三十年前的借粮纸） | 还一袋另加（灵石 −4）/ 说记不清（业 +1）/ 去坟前烧纸（1 年） |
| 2 | `a2e6_map_last_call` | map | 50–78 | 旧人最后一面（旧村出殡） | 守夜抬棺（1 年）/ 上香就走 / 村口坐坐 |
| 3 | `a2e6_map_teach_way` | map | 50–76 | 交代后事（给药山画路） | 重画标塌路（1 年）/ 照记忆画 / 劝他别去 |
| 4 | `a2e6_map_unfinished_line` | map | 52–80 | 最后一件小事（没画完的支路） | 补完（1 年）/ 原样交回 / 揣走不交（业 +1） |
| 5 | `a2e6_map_lamp_final` | map | 50–78 | 最后一件小事（驿站灯交勺） | 滴完交勺 / 交勺再来（1 年）/ 不交再添一年 |
| 6 | `a2e6_map_old_guide` | map | 50–80 | 旧账上门（旧路条的后人） | 带他走一段（1 年）/ 只画图 / 说路没了 |
| 7 | `a2e6_realm_old_companion` | realm | 54–80 | 旧人最后一面（石室里的同入者） | 背出去（1 年）/ 陪几天（1 年）/ 留干粮就走 |
| 8 | `a2e6_realm_cached_thing` | realm | 52–80 | 旧账上门（石缝里的布包） | 带出去（1 年）/ 照原样塞回 / 烧字条（业 +1） |
| 9 | `a2e6_realm_spring_tell` | realm | 50–78 | 交代后事（那眼温泉） | 带他去并交位置（1 年）/ 只说别去 / 让他自选 |
| 10 | `a2e6_realm_loose_brick` | realm | 50–80 | 最后一件小事（松了的那块砖） | 垫平（1 年）/ 报守门人 / 站起来走 |
| 11 | `a2e6_realm_new_keeper` | realm | 52–80 | 旧人最后一面（守门人换了徒弟） | 去坡上看看（1 年）/ 留一壶酒（灵石 −3）/ 不问进秘境 |
| 12 | `a2e6_realm_scratch_name` | realm | 50–78 | 最后一件小事（壁上自己的名） | 描深（1 年）/ 磨平（1 年）/ 摸一摸就走 |
| 13 | `a2e6_trib_debt_claim` | tribulation | 52–80 | 旧账上门（断剑穗） | 说清当年（1 年）/ 说记不得（业 +1）/ 接过来挂回台边（1 年） |
| 14 | `a2e6_trib_last_opponent` | tribulation | 54–80 | 旧人最后一面（最后一次同台） | 扶他一把 / 换他到前面（1 年）/ 各上各的 |
| 15 | `a2e6_trib_words_plaque` | tribulation | 52–80 | 交代后事（木牌背面） | 托守台老人（1 年）/ 烧了 / 自己带上台 |
| 16 | `a2e6_trib_flat_stone` | tribulation | 50–78 | 最后一件小事（台角那块石头） | 山下搬一块（1 年）/ 填缝 / 不换 |
| 17 | `a2e6_trib_heir_ask` | tribulation | 52–80 | 旧账上门（旧同门之子问一句） | 照实说（1 年）/ 说他走得稳 / 说记不清（业 +1） |
| 18 | `a2e6_trib_last_water` | tribulation | 50–80 | 最后一件小事（守台老人那壶水） | 看他喝完（1 年）/ 留壶自己上 / 提上台 |
| 19 | `a2e6_forest_cut_tree` | forest | 50–80 | 旧账上门（三十年前砍的树） | 认下赔 3 灵石 / 说树自己倒的（业 +1）/ 去看树桩（1 年） |
| 20 | `a2e6_forest_sick_hunter` | forest | 52–80 | 旧人最后一面（棚里的老猎户） | 生火守雨（1 年）/ 下山叫人（1 年）/ 留干粮就走 |
| 21 | `a2e6_forest_teach_marks` | forest | 50–78 | 交代后事（十七处记号绳） | 带他走一遍（1 年）/ 只说双结 / 让他自己摸 |
| 22 | `a2e6_forest_last_knot` | forest | 52–80 | 最后一件小事（二十岁打的结） | 解开收绳（1 年）/ 重新系紧（1 年）/ 摸一摸 |
| 23 | `a2e6_forest_buried_thing` | forest | 50–80 | 旧账上门（树下挖出的旧罗盘） | 送还本人（1 年）/ 埋回原处 / 留下不声张（业 +1） |
| 24 | `a2e6_forest_lamp_out` | forest | 50–78 | 最后一件小事（林口那盏灯） | 添最后油点一夜（1 年）/ 带回家 / 倒油交灯 |

## 3. id 唯一与字段

- 24 个 id 全部 `a2e6_` 前缀，互不重复；并入运行时 `EVENTS` 后全局 498 张，id 唯一 498（脚本核对，见 §4）。
- 字段只用既有：`id / once / scenes / kicker / ageMin / ageMax / title / body / opts[{t,res,fx}]`；`fx` 只用 `spend / spendLingshi / gainMerit / ensure().wu / ensure().karma / mark / log`。
- `log` 类型：`deed` 50 次、`omen` 15 次、`evil` 7 次（24×3 = 72 条）。**未用 `grudge`**：`life.KIND` 只有 `deed/bond/evil/omen`；业力 +1 统一记 `evil`。
- 数值上限：功德最高 6、悟只 +1、业力只 +1、灵石支出 3–4；时间代价最多 1 年。
- 汉字数（body + 3 个选项 t/res，按 CJK 计）：180–233，全部落在 180–280。

## 4. 自检原始输出

### `node --check src/data_events_ext6.js`

```text
（无输出，退出码 0）
```

### 条数 / 长度 / id 唯一（自写临时脚本，未入库）

```text
a2e6_map_debt_paper | map | 52-80 | 汉字 233 | opts 3
a2e6_map_last_call | map | 50-78 | 汉字 207 | opts 3
a2e6_map_teach_way | map | 50-76 | 汉字 209 | opts 3
a2e6_map_unfinished_line | map | 52-80 | 汉字 194 | opts 3
a2e6_map_lamp_final | map | 50-78 | 汉字 209 | opts 3
a2e6_map_old_guide | map | 50-80 | 汉字 230 | opts 3
a2e6_realm_old_companion | realm | 54-80 | 汉字 212 | opts 3
a2e6_realm_cached_thing | realm | 52-80 | 汉字 205 | opts 3
a2e6_realm_spring_tell | realm | 50-78 | 汉字 210 | opts 3
a2e6_realm_loose_brick | realm | 50-80 | 汉字 198 | opts 3
a2e6_realm_new_keeper | realm | 52-80 | 汉字 223 | opts 3
a2e6_realm_scratch_name | realm | 50-78 | 汉字 210 | opts 3
a2e6_trib_debt_claim | tribulation | 52-80 | 汉字 217 | opts 3
a2e6_trib_last_opponent | tribulation | 54-80 | 汉字 217 | opts 3
a2e6_trib_words_plaque | tribulation | 52-80 | 汉字 187 | opts 3
a2e6_trib_flat_stone | tribulation | 50-78 | 汉字 180 | opts 3
a2e6_trib_heir_ask | tribulation | 52-80 | 汉字 203 | opts 3
a2e6_trib_last_water | tribulation | 50-80 | 汉字 195 | opts 3
a2e6_forest_cut_tree | forest | 50-80 | 汉字 207 | opts 3
a2e6_forest_sick_hunter | forest | 52-80 | 汉字 189 | opts 3
a2e6_forest_teach_marks | forest | 50-78 | 汉字 190 | opts 3
a2e6_forest_last_knot | forest | 52-80 | 汉字 196 | opts 3
a2e6_forest_buried_thing | forest | 50-80 | 汉字 206 | opts 3
a2e6_forest_lamp_out | forest | 50-78 | 汉字 192 | opts 3
cards 24 bad 0
scenes {"map":6,"realm":6,"tribulation":6,"forest":6}
```

### `node scripts/validate-content.mjs`

```text
================================================================
灵墟 · 内容统一校验（K-03）
================================================================
事件 498 · 心事 135 · 账本开头 26 · 回响链 30 · 人物 28

-- 1. 事件卡 EVENTS --
   [PASS] 498 项 · id 唯一 498 / 标题重复 1 · 错误 0 · 提示 1
-- 2. 心事 MINDS --
   [PASS] 135 项 · id 唯一 135 · 错误 0 · 提示 0
-- 3. 人物 PEOPLE --
   [PASS] 28 项 · PEOPLE_ORDER 11 人 / NPCS 11 人 · 错误 0 · 提示 0
-- 4. 因果链 · 结构 --
   [PASS] 30 项 · 开头 26 张 / 回响 30 链 · three-act 23 · legacy-single 4 · branched 3 · 错误 0 · 提示 1
-- 5. 因果链 · 运行时闭合 --
   [PASS] 26 项 · 模拟 26 条 / 44 个开头选项 · 错误 0 · 提示 0
-- 6. 扩展包接线 / id 前缀 --
   [PASS] 36 项 · ext 开头 18 / ext 链 18 · 错误 0 · 提示 0
-- 7. 数值阈值 / log 类型 --
   [PASS] 1531 项 · 扫描 1531 个 fx · 硬上限 {"favor":20,"merit":30,"lingshi":100,"spendLingshi":100,"span":5,"trib":0.1,"intent":10,"wu":5} · 错误 0 · 提示 0

-- 问题明细 --
   [WARN] EVENTS — 标题重复 2 次：「丹房起火」
   [WARN] LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔（brief 建议 ≥2）

================================================================
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
================================================================
```

（WARN 2 为基线旧账，未修，符合交付口径。）

### `node scripts/sim-events.mjs 40`

```text
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 63，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```

退出码 0，不崩、不报错。

## 5. 撞车检查（先 grep）

- 全库标题比对：24 个标题均无重复；`EVENTS` 498 张里标题重复仅基线旧账「丹房起火」。
- **避开 `a2e3_` 的 30 张暮年回望卡**：你的名字在第三块、簿上划掉、来看雷的孩子、他手里的绳、鞋留在台下、同辈没下来、把洞府交出去、骨头里的天气、镜里的人、一箱手记、还剩几年、走一遍旧路、碑上七个名字、没寄出去的信、马棚空了、山道上的少年、来还东西的人、这回换你登记、还回去、在门口等、摊子换了人、他学得快、铁匠收旧铁、自己写的那页、后生来借书、刻的字高了、崖边那株、剑挂上去了、送给谁、手不稳了。
  - 近题分辨：`a2e3_old_debtor`（别人来还你的旧账，map）与本批 `a2e6_map_debt_paper`（别人拿借据来找你讨，map）方向相反；`a2e3_old_debtor` 也已避开“借粮纸”物证。
  - `a2e6_realm_scratch_name`（秘境壁上自己的名字描深/磨平）与 `a2e3` 的「刻的字高了」「碑上七个名字」不同物、不同动作。
- 场景/题材与 E-07（`deliver/E-07`，24 张 `a2e5_`，24–36 岁，library/alchemy/sword/tribulation）无场景年龄重叠；仅 tribulation 同景，题材与物（断剑穗、同台、木牌、台角石、旧同门之子、那壶水）与 E-07 的守台/排期/寄放/谁先/扫台/没成无同题。

## 6. 待定 / 风险（请 lead 定）

1. **可达性（待抽卡池修复后复跑）**：`src/life.js:4979` 的 26–52 岁中段优先池只收 `e.id.startsWith('a2_')`，`a2e6_` 等 ext 事件不进这个池；50 岁以后抽卡槽又被主线末段、章节、账本开头/回响占满。临时脚本跑 300 世（四场景轮转、随机应答）本批 24 张出现 **0/24**。按 lead 指示不改代码，标注“待抽卡池修复后复跑”。
2. **四景配比**：卡面要求四景，本版每景 6 张均分；若 lead 希望 tribulation 更多（暮年渡劫集中），可在不加文件的前提下互换 1–2 张 map/forest。
3. **题材配比**：旧账 7 / 旧人 5 / 交代 4 / 小事 8；若希望“交代后事”更重，可把 2 张“最后一件小事”改成交代后事，不动数值。
4. 余额不足时 `spendLingshi` 返回 false，但选项仍会扣叙事与功德；这是既有写法（E-06/E-07 同款），本批沿用。

## 7. 交付

- 分支：`deliver/E-08`（从 `origin/main` 的 `acc01e5` 切出，本轮在既有 tip 上补 commit）
- 仅推 `deliver/E-08`，不推 `main`，不 force；token 未落盘。
- 内容 commit：见 `git log -1 --format=%h`（本报告回填提交紧随其后）
