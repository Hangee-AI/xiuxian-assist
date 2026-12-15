# REPORT_E-08 · 五图入口/出口 + 日常（暮年 50–80）· 第一版待反馈

- 任务：W3 串内 E-08（latest 口径：5 图入口/出口 + 日常；文件 `src/data_events_ext6.js`，id 前缀 `a2e6_`）
- 基线：`acc01e5`（origin/main）
- 分支：`deliver/E-08`
- 本版：**首批 12 张（一半样板）**，标第一版待反馈
- commit：`bb4ec08`（12 张样板；报告回填提交紧随其后）

## 0. 卡面口径说明（重要）

仓库 `docs/handoff/TASKS_WAVE3.md` 的 E-08 卡写的是「24 张暮年/收束/回响：50–80 岁，`map`/`realm`/`tribulation`/`forest`，旧账/旧人/交代后事/最后一件小事」；本轮用户补充为「5 图入口/出口 + 日常」。本版按两者合并执行：

- **5 图** = `gate`（山门）、`map`（舆图）、`realm`（后山秘境）、`tribulation`（渡劫台）、`forest`（迷雾森林）。
- 每图 1 张入口 + 1 张出口 = 10 张，加 2 张日常 = **12 张（一半样板）**；全量按 24 张留口。
- 年龄全部 50–80；内容走旧名册、旧路引、旧绳、旧人、交圃、最后一件小事，避开 `a2e3_` 已写过的回望卡。
- 事件层没有 entry/exit 钩子，本版用 `scenes` + `kicker`（“入山门/出山门/上舆图/下舆图/入秘境/出秘境/登台/下台/进林/出林”）表达入口/出口，**不新增字段**。
- 仓库里没有 `worlddata.js` / `mapgen.js`；未改任何地图/世界生成代码，也未碰 `src/life.js` / `src/scenes.js`。

如 lead 手上的 5 图是另外五处、或条数不是 24，请回执点名，我按卡面改。

## 1. 文件清单

| 文件 | 动作 | 说明 |
|---|---|---|
| `src/data_events_ext6.js` | 修改 | 写入 12 张 `EVENTS_EXT6`；仅数组内容与文件头注释、import 清理，未改接线 |
| `docs/handoff/REPORT_E-08.md` | 新增 | 本报告 |

未改其他文件；未碰剑狱线、`dist`、`assets`、`public`。

## 2. 条数与场景分布

- 12 张：`gate` 3（入口/出口/日常）、`map` 2（入口/出口）、`realm` 2（入口/出口）、`tribulation` 2（入口/出口）、`forest` 3（入口/出口/日常）。
- 年龄：50–76、50–78、52–80、50–80，均在 50–80。
- 每卡 3 个选项；每卡至少有 1 个真实代价（1 年 / 业力 +1 / 留下旧物 / 放弃机会）。

| # | id | 场景 | 年龄 | 入口/出口/日常 | 取舍 |
|---|---|---|---|---|---|
| 1 | `a2e6_gate_last_enter` | gate | 50–78 | 入口 | 报旧名（1 年）/ 报洞府 / 不进去站到日落 |
| 2 | `a2e6_gate_exit_register` | gate | 52–80 | 出口 | 改去向 / 坚持旧地名（业 +1）/ 留空（1 年） |
| 3 | `a2e6_map_grey_spots` | map | 50–76 | 入口 | 绕远走灰点（1 年）/ 走新细路 / 收图不去 |
| 4 | `a2e6_map_return_token` | map | 50–78 | 出口 | 交回旧路引 / 说丢了留下（业 +1、1 年）/ 抄下地名 |
| 5 | `a2e6_realm_tide_door` | realm | 50–78 | 入口 | 进秘境走老路（1 年）/ 让人先进 / 不进只记裂缝 |
| 6 | `a2e6_realm_out_hand` | realm | 52–80 | 出口 | 草放回门里 / 交给守门人 / 带出去（业 +1、1 年） |
| 7 | `a2e6_trib_offering` | tribulation | 50–80 | 入口 | 放钥匙 / 放半块饼 / 什么都不放（业 +1、1 年） |
| 8 | `a2e6_trib_down_stairs` | tribulation | 52–80 | 出口 | 走侧门不见人 / 停下来认人 / 退回台上（1 年） |
| 9 | `a2e6_forest_old_rope` | forest | 50–78 | 入口 | 按旧结走（1 年）/ 按新结走 / 重系旧结 |
| 10 | `a2e6_forest_other_exit` | forest | 52–80 | 出口 | 进村问路（1 年）/ 原路返回 / 井边坐到天亮 |
| 11 | `a2e6_daily_old_quilt` | gate | 50–80 | 日常 | 自己搭 / 让年轻人帮 / 旧被收进柜底 |
| 12 | `a2e6_daily_seed` | forest | 50–80 | 日常 | 种子全给后生 / 留一半（1 年）/ 撒在圃里不给（业 +1） |

## 3. id 唯一与字段

- 12 个 id 全部 `a2e6_` 前缀，互不重复；并入运行时 `EVENTS` 后全局 486 张，无重 id（脚本核对，见 §4）。
- 字段只用既有：`id / once / scenes / kicker / ageMin / ageMax / title / body / opts[{t,res,fx}]`；`fx` 只用 `spend / gainMerit / ensure().wu / ensure().karma / mark / log`。本批没有灵石收支。
- `log` 类型：`deed` 25 次、`evil` 5 次、`omen` 6 次。**未用 `grudge`**：`life.KIND` 只有 `deed/bond/evil/omen`。
- 汉字数（body + 3 个选项 t/res，按 CJK 字符计）：201 / 188 / 206 / 182 / 190 / 182 / 185 / 186 / 194 / 187 / 185 / 183，均在 180–280。
- 数值上限：功德最高 4、悟最高 1、业力只 +1、时间代价最多 1 年；无灵石增减。

## 4. 自检原始输出

### `node --check src/data_events_ext6.js`

```text
（无输出，退出码 0）
```

### 条数 / 长度 / id 唯一（自写临时脚本，未入库）

```text
a2e6_gate_last_enter | gate | 50-78 | 汉字 201 | opts 3
a2e6_gate_exit_register | gate | 52-80 | 汉字 188 | opts 3
a2e6_map_grey_spots | map | 50-76 | 汉字 206 | opts 3
a2e6_map_return_token | map | 50-78 | 汉字 182 | opts 3
a2e6_realm_tide_door | realm | 50-78 | 汉字 190 | opts 3
a2e6_realm_out_hand | realm | 52-80 | 汉字 182 | opts 3
a2e6_trib_offering | tribulation | 50-80 | 汉字 185 | opts 3
a2e6_trib_down_stairs | tribulation | 52-80 | 汉字 186 | opts 3
a2e6_forest_old_rope | forest | 50-78 | 汉字 194 | opts 3
a2e6_forest_other_exit | forest | 52-80 | 汉字 187 | opts 3
a2e6_daily_old_quilt | gate | 50-80 | 汉字 185 | opts 3
a2e6_daily_seed | forest | 50-80 | 汉字 183 | opts 3
cards 12 bad 0 EVENTS 486
```

### `node scripts/validate-content.mjs`

```text
================================================================
灵墟 · 内容统一校验（K-03）
================================================================
事件 486 · 心事 135 · 账本开头 26 · 回响链 30 · 人物 28

-- 1. 事件卡 EVENTS --
   [PASS] 486 项 · id 唯一 486 / 标题重复 1 · 错误 0 · 提示 1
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
   [PASS] 1495 项 · 扫描 1495 个 fx · 硬上限 {"favor":20,"merit":30,"lingshi":100,"spendLingshi":100,"span":5,"trib":0.1,"intent":10,"wu":5} · 错误 0 · 提示 0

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

- E-07（`deliver/E-07`）15 张 `a2e5_` 全在 24–36 岁、`library/sword/alchemy/forest`；本批 50–80 岁、`gate/map/realm/tribulation/forest`，无场景/年龄/标题/桥段重合。
- 标题全库比对：12 个标题均无重复（`EVENTS` 486 张，标题重复仅基线旧账「丹房起火」）。
- 既有 `a2e3_` 暮年卡已避开：你的名字在第三块、簿上划掉、来看雷的孩子、他手里的绳、鞋留在台下、同辈没下来、把洞府交出去、骨头里的天气、镜里的人、一箱手记、还剩几年、走一遍旧路、碑上七个名字、没寄出去的信、马棚空了、山道上的少年、来还东西的人、这回换你登记、还回去、在门口等、自己写的那页、后生来借书、刻的字高了、崖边那株、剑挂上去了、送给谁、手不稳了。
- 本批取材为“旧名册认人、去向簿、灰掉的舆图点、交回路引、潮开的秘境门、出秘境手里的草、台前放什么、侧门下台、林口旧绳、走错的出口、晒旧被、交药圃种子”，与既有卡无同题。

## 6. 待定 / 风险（请 lead 定）

1. **可达性（待抽卡池修复后复跑）**：`src/life.js:4979` 的 26–52 岁中段优先池只收 `a2_`，ext 事件不进池；50 岁以后抽卡槽又被主线末段、章节、账本开头/回响占满。临时脚本跑 300 世（五场景轮转、随机应答）本批 12 张出现 **0/12**。按 lead 指示不改代码，标注“待抽卡池修复后复跑”。
2. **卡面口径**见 §0：如 5 图不是 `gate/map/realm/tribulation/forest`，或全量不是 24，请回执给准数，我按卡面重排。
3. **入口/出口不是独立钩子**：本批只在事件卡层面表达；若要做真正的“进出图触发”，需 `scenes.js`/`pano.js` 的转场钩子，属 K 轨，不在本卡范围。

## 7. 交付

- 分支：`deliver/E-08`（从 `origin/main` 的 `acc01e5` 切出）
- 仅推 `deliver/E-08`，不推 `main`，不 force；token 未落盘。
- commit：`bb4ec08`（12 张样板）；报告回填提交见 `git log -1 --format=%h`
