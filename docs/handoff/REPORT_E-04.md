# REPORT_E-04 · 第三幕事件卡 +30（渡劫前 / 暮年 / 回响型 · 40–80 岁）

> 交付：`out/E-04/src/data_events_ext3.js`（镜像仓库路径 `src/data_events_ext3.js`）
> 自检原始输出：`out/E-04/SELFTEST.txt`；校验脚本复用 `out/E-02/check-events.mjs`
> 状态：第一版 10 张已先交并自检（见 §2.1），其余 20 张同手感补齐

## 给用户的三行话

- 交了：`src/data_events_ext3.js` 30 张（`a2e3_`），44–80 岁，tribulation 6 / map 6 / realm 5 / gate 3 / plaza 3 / library 2 / forest 2 / sword 2 / alchemy 1。
- 自检：`node --check` 通过；校验脚本 30/30、选项 90 项实跑、id 全库无重、9/9 场景、0 错误（1 条「少赚」提醒）；`sim-events 40` 输出「一生 80 年平均 0.80 次/年，共 64.0 次」。
- 想请 lead 定：这批刻意与 E-02 做「同一母题的暮年回照」（守火→换你交班、山门登记→换你登记），若 lead 认为重复请指哪几对，我改掉一半。

## 1. 清单（30 张）

| id | 场景 | 年龄 | 标题 | 选项 | 代价/收益类型 |
|---|---|---|---|---|---|
| a2e3_name_on_wall | tribulation | 50–80 | 你的名字在第三块 | 3 | 寿元−1 功德 悟 业+ |
| a2e3_strike_name | tribulation | 52–80 | 簿上划掉 | 3 | 寿元−1 功德 悟 亲疏 业+ |
| a2e3_child_watch | tribulation | 48–72 | 来看雷的孩子 | 3 | 寿元−1 功德 悟 业+ |
| a2e3_old_rope | tribulation | 52–80 | 他手里的绳 | 3 | 寿元−1 功德 亲疏 悟 |
| a2e3_boots | tribulation | 50–80 | 鞋留在台下 | 3 | 寿元−1 功德 悟 |
| a2e3_peer_ash | tribulation | 48–76 | 同辈没下来 | 3 | 寿元−1 功德 悟 |
| a2e3_cave_handover | realm | 46–76 | 把洞府交出去 | 3 | 寿元−1 功德 亲疏 业+ 悟 |
| a2e3_old_bones | realm | 45–75 | 骨头里的天气 | 3 | 寿元−1 功德 悟 灵石− |
| a2e3_mirror_old | realm | 50–80 | 镜里的人 | 3 | 寿元−1 悟 功德 |
| a2e3_burn_notes | realm | 48–78 | 一箱手记 | 3 | 寿元−1 功德 悟 |
| a2e3_count_years | realm | 52–80 | 还剩几年 | 3 | 寿元−1 功德 悟 亲疏 |
| a2e3_last_walk | map | 46–74 | 走一遍旧路 | 3 | 寿元−1 功德 悟 |
| a2e3_grave_same_year | map | 46–76 | 碑上七个名字 | 3 | 寿元−1 功德 悟 |
| a2e3_drawer_letter | map | 48–76 | 没寄出去的信 | 3 | 寿元−1 悟 功德 |
| a2e3_empty_stall | map | 44–70 | 马棚空了 | 3 | 寿元−1 功德 悟 |
| a2e3_road_boy | map | 46–72 | 山道上的少年 | 3 | 寿元−1 功德 亲疏 悟 业+ |
| a2e3_old_debtor | map | 48–74 | 来还东西的人 | 3 | 寿元−1 功德 悟 |
| a2e3_register_keeper | gate | 45–72 | 这回换你登记 | 3 | 寿元−1 功德 业+ 悟 |
| a2e3_return_thing | gate | 46–74 | 还回去 | 3 | 寿元−1 功德 业+ |
| a2e3_wait_gate | gate | 50–78 | 在门口等 | 3 | 寿元−1 功德 悟 灵石− |
| a2e3_market_changed | plaza | 44–72 | 摊子换了人 | 3 | 寿元−1 功德 悟 灵石− |
| a2e3_teach_young | plaza | 45–74 | 他学得快 | 3 | 寿元−1 功德 悟 亲疏 |
| a2e3_sell_tools | plaza | 48–76 | 铁匠收旧铁 | 3 | 灵石+ 功德 悟 业+ |
| a2e3_own_page | library | 50–78 | 自己写的那页 | 3 | 寿元−1 功德 悟 |
| a2e3_borrow_young | library | 50–78 | 后生来借书 | 3 | 寿元−1 功德 亲疏 悟 |
| a2e3_old_tree | forest | 44–72 | 刻的字高了 | 3 | 寿元−1 功德 悟 |
| a2e3_last_herb | forest | 44–70 | 崖边那株 | 3 | 寿元−1 灵石+ 功德 悟 业+ |
| a2e3_sword_on_wall | sword | 46–75 | 剑挂上去了 | 3 | 寿元−1 功德 悟 亲疏 |
| a2e3_give_sword | sword | 48–76 | 送给谁 | 3 | 寿元−1 功德 亲疏 |
| a2e3_last_furnace | alchemy | 48–72 | 手不稳了 | 3 | 寿元−1 灵石+ 功德 悟 灵石− 亲疏 |

## 2. 说明

### 2.1 先交的 10 张（第一版待反馈）

`a2e3_name_on_wall / a2e3_strike_name / a2e3_child_watch / a2e3_old_rope / a2e3_boots / a2e3_peer_ash / a2e3_cave_handover / a2e3_old_bones / a2e3_mirror_old / a2e3_burn_notes`
（tribulation 6 + realm 4，先把「上台前后」这条主轴立住；后 20 张再补 map/gate/plaza 的旧账与回照。）

### 2.2 「回响型」怎么写的

本卡要求「回望类 / 交代后事 / 旧账上门」，所以有三条明线：

1. **上台前后的旧例**：名册上划自己的名字、鞋留在台下、守台老人手里那根绳、同辈的灰。这些不是设定解释，是**可操作的选择**（划/不划、收/不收、问/不问），每条都有代价。
2. **交接**：洞府交给谁、剑送给谁、一箱手记烧还是留、最后那炉丹叫不叫年轻人来投料。收益给功德与悟，不给寿元上限（只有 `addSpanYears` 才动寿元，本批一次没用）。
3. **旧物回照**（与 E-02 对照，但不共用 id、不共用文本）：
   - E-02 `a2e_fire_seed`（16 岁守火）→ 本批不重复火房，改 `a2e3_last_furnace`（手抖了，叫年轻人投料）；
   - E-02 `a2e_gate_register`（拦不肯报名的人）→ `a2e3_register_keeper`（这回换你登记，同一句「一人，未名」）；
   - E-02 `a2e_horse_straw`（草料）→ `a2e3_empty_stall`（马棚空了，只剩缰绳）；
   - E-02 `a2e_stall_half` / `a2e_market_price` → `a2e3_market_changed`（摊子换了人）。

   这四对是**故意**的跨幕呼应：同一件事在 16 岁与 60 岁各来一次，价不一样。若 lead 认为属于重复，我按 §5 处理。

### 2.3 数值与年龄

- 年龄全部 44 起步、上限 70–80，不与第二幕（26–52）抢区间；跨 `tribulation` 的 6 张集中在 48–80。
- 没有一张给寿元上限（`addSpanYears` 未导入、未使用），没有一张给渡劫加成；`灵石` 只有 ±3~4，`功德` 最高 6，「悟」最高 2。

## 3. 自检原始输出（逐字粘贴）

`out/E-04/SELFTEST.txt`（重命名标题「手抖了 → 崖边那株」后重跑，条数不变）：

```
$ node --check src/data_events_ext3.js
(无输出，退出码 0)

$ node out/E-02/check-events.mjs a2e3_ 30 src/data_events_ext3.js
== src/data_events_ext3.js 前缀 a2e3_ ==
条数 30 / 期望 30
选项实测 90 次
场景分布 gate:3 plaza:3 map:6 library:2 alchemy:1 sword:2 realm:5 forest:2 tribulation:6  覆盖 9/9
年龄起点分布 {"44":4,"45":3,"46":6,"48":8,"50":6,"52":3}
body 均长 53 字（最短 47 最长 61）
全库 id 重复 0
错误 0 条
提醒 1 条：
a2e3_sell_tools opt1: 看不出代价（无寿元/灵石/功德/业/亲疏−/物）

$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 65，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```

那条提醒：`a2e3_sell_tools` opt1「只卖炉，剑留着」是「少卖一块灵石」的取舍（+2 而非 +3），不是漏写代价；若要机械可测，我改成 +2 并附「业+0、悟+1」保持现状也可，请 lead 定口径。

## 4. 改动文件清单

- `src/data_events_ext3.js`（唯一改动；30 张写进 `EVENTS_EXT3`）。
- 导入行追加 `bond`（`life.js` 已有导出）。
- 未动任何其它文件。

## 5. 待 lead 定 / 风险

1. **E-02 的四对跨幕回照**（§2.2）算不算重复：我认为是「同一件事两个年纪」，不算；但抽卡时两世都可能撞到，观感上可能像重复。要删就删 `a2e3_register_keeper` 与 `a2e3_empty_stall` 这两张，其余两张母题差异够大。
2. **`a2e3_count_years` / `a2e3_mirror_old` / `a2e3_burn_notes` 三张都写「清点自己剩下的东西」**，题材相邻。若 lead 觉得扎堆，我把 `a2e3_burn_notes`（一箱手记）改成「把丹方抄给丹房」。
3. **本批没写「渡劫成功/失败」本身**：那是机制与主线（`data_fate.js` / K-07）的事，写进事件卡会与结局判定打架。若 lead 要「上台前最后一件事」的仪式卡，可另开 1–2 张，但需要先定「上台」这个动作在代码里挂在哪。
4. **`a2e3_peer_ash` 引用了「一起进山的人」**：`rv_meet` 系列（16/26/44/62 岁四张）已经写了同辈线。我没有引用 `rv_*` 的 flag（不新增字段，也不假设 `story.flags` 里的键），所以可能出现「rv 线说同辈还在、本卡说同辈没了」。要严格对齐，需 lead 告诉我 `rv_*` 用的 flag 名，我加 `cond` 收口。
5. 正文均长 53 字，与 E-02/E-03 同口径，待 lead 统一长度。

## 6. 下一轮建议（可选）

- 第三幕最大的空白不是卡数，是**「大限」那张牌**（`e_dao2`，50 岁起）与「渡劫」之间的顺序感。建议 lead 在 K-07 里把 `a2e3_name_on_wall` / `a2e3_boots` 这类「上台前」卡与上台动作绑一个顺序（先排期、再脱鞋、再上台），现在它们只是各自随机出。
- 暮年还缺「山下的人」视角：本批写的都是山上（洞府、剑冢、台），可再加 5 张「下山回一次家 / 镇上的人认不出你」。
