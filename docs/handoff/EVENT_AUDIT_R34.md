# EVENT_AUDIT_R34 · 删卡审计（R-34 X-03）

生成日期：2026-12-26 · 口径：`life.EVENTS` 实际导出事件（不含 `site_news`/人物志/心事/修行路线卡/结局）

## 1. 结论（旧 → 新）

- 事件总数：**829 → 740**（A 删 **89** 张；目标区间 680–740，落在上限 740）
- 全量字数：**124,886 → 107,364**（−17,522）
- 选择点：**2338 → 2071**（−267）
- 实现方式：A 类 89 张已从对应 `src/data_events_ext*.js` 源文件数组移除（不是运行时隐藏过滤），`life.EVENTS` 导出即 740；`validate-content` ERROR 0。
- 删单批次：`a2e3` 29 张、`a2e9` 18 张、`a2e6` 24 张、`a2e2` 18 张（取最短的 18 张） = 89。
- 保护红线：**R-18-01 稀有层 E-14/E-15/E-16（即 `a2e12/a2e13/a2e14`，50 张）全部保留**；链卡（seq）、骨架卡（主线/章节/目标/结局/出身/命格/修行路线）、H-01/H-02/H-03/H-04 钩子、四场所 6 卡、带 flag/condition 的卡 **一张未删**。
- 分类口径：**A 删（已执行 89）** / **B 合并（本轮不执行，仅列候选 24）** / **C 留（740）**

## 2. 分段统计表（旧 → 新）

> 说明：事件年龄门槛只有部分卡显式声明（`ageMin`）；未声明的是全龄/无年龄门槛卡。下表按 `ageMin` 实际值分段。

| 年龄段（按 ageMin） | 卡数 | 字数 | 选择点 | >160字卡 |
|---|---:|---:|---:|---:|
| 16-29 | 423 → 405 | 72,862 → 65,987 | — | 87 → 87 |
| 30-59 | 177 → 106 | 26,698 → 16,051 | — | 34 → 16 |
| 60+ | 37 → 37 | 6,232 → 6,232 | — | 12 → 12 |
| 全龄/无年龄门槛 | 192 → 192 | 19,094 → 19,094 | — | 9 → 9 |
| 合计 | 829 → 740 | 124,886 → 107,364 | 2338 → 2071 | 142 → 124 |

- 中段体感：删掉 71 张中/早段短填充后，30–59 段 177→106 张、>160 字卡 34→16；同时 H-02 19 张长卡的隐藏折页 `bio-fold` 文案从原约 350–420 字压到 ≤220 字（主文与选项一字未动），实读 40 世含决策 98 分钟 → 85 分钟，回到 R-19-01 门槛 [70,105]。旧→新：data 中文字符 413,994 → 380,378。

## 3. A 删清单（89 张，已从 EVENTS 移除）

| # | id | 标题 | 年龄门槛（原解析） | 原文字数 | 场景 |
|---:|---|---|---|---:|---|
| 1 | `a2e2_bad_pill` | 门口躺着的人 | 24-52 | 50 | alchemy |
| 2 | `a2e2_borrow_furnace` | 炉子排到明年 | 24-55 | 50 | alchemy |
| 3 | `a2e2_brew_for_other` | 代炼一炉 | 24-55 | 52 | alchemy |
| 4 | `a2e2_cart_wait` | 车要两块灵石 | 20-38 | 50 | gate |
| 5 | `a2e2_copy_for_money` | 千字两块 | 20-45 | 48 | library |
| 6 | `a2e2_escort` | 镖队缺人 | 24-52 | 53 | map |
| 7 | `a2e2_farewell` | 他下山了 | 22-45 | 51 | gate |
| 8 | `a2e2_old_map` | 改过的地名 | 22-50 | 54 | library |
| 9 | `a2e2_page_torn` | 少了一页 | 20-46 | 52 | library |
| 10 | `a2e2_repair_chip` | 磨掉一指 | 22-52 | 53 | sword |
| 11 | `a2e2_sell_sword` | 祖传的剑 | 24-55 | 48 | sword |
| 12 | `a2e2_street_show` | 耍刀的人 | 22-46 | 48 | plaza |
| 13 | `a2e2_tassel` | 来讨剑穗 | 26-58 | 48 | sword |
| 14 | `a2e2_test_pill` | 谁来试 | 24-52 | 50 | alchemy |
| 15 | `a2e2_two_swords` | 一模一样的剑 | 26-56 | 48 | sword |
| 16 | `a2e2_wall_formula` | 墙上写的 | 20-44 | 46 | library |
| 17 | `a2e2_water_ask` | 一碗水 | 20-42 | 54 | gate |
| 18 | `a2e2_wounded_back` | 邻门的伤者 | 22-45 | 47 | gate |
| 19 | `a2e3_borrow_young` | 后生来借书 | 50-78 | 115 | library |
| 20 | `a2e3_burn_notes` | 一箱手记 | 48-78 | 115 | realm |
| 21 | `a2e3_cave_handover` | 把洞府交出去 | 46-76 | 61 | realm |
| 22 | `a2e3_child_watch` | 来看雷的孩子 | 48-72 | 56 | tribulation |
| 23 | `a2e3_count_years` | 还剩几年 | 52-80 | 56 | realm |
| 24 | `a2e3_drawer_letter` | 没寄出去的信 | 48-76 | 354 | map |
| 25 | `a2e3_empty_stall` | 马棚空了 | 44-70 | 356 | map |
| 26 | `a2e3_give_sword` | 送给谁 | 48-76 | 51 | sword |
| 27 | `a2e3_grave_same_year` | 碑上七个名字 | 46-76 | 345 | map |
| 28 | `a2e3_last_furnace` | 手不稳了 | 48-72 | 53 | alchemy |
| 29 | `a2e3_last_herb` | 崖边那株 | 44-70 | 47 | forest |
| 30 | `a2e3_last_walk` | 走一遍旧路 | 46-74 | 365 | map |
| 31 | `a2e3_market_changed` | 摊子换了人 | 44-72 | 118 | plaza |
| 32 | `a2e3_mirror_old` | 镜里的人 | 50-80 | 116 | realm |
| 33 | `a2e3_name_on_wall` | 你的名字在第三块 | 50-80 | 53 | tribulation |
| 34 | `a2e3_old_bones` | 骨头里的天气 | 45-75 | 107 | realm |
| 35 | `a2e3_old_debtor` | 来还东西的人 | 48-74 | 354 | map |
| 36 | `a2e3_old_rope` | 他手里的绳 | 52-80 | 54 | tribulation |
| 37 | `a2e3_old_tree` | 刻的字高了 | 44-72 | 53 | forest |
| 38 | `a2e3_own_page` | 自己写的那页 | 50-78 | 115 | library |
| 39 | `a2e3_peer_ash` | 同辈没下来 | 48-76 | 54 | tribulation |
| 40 | `a2e3_register_keeper` | 这回换你登记 | 45-72 | 52 | gate |
| 41 | `a2e3_return_thing` | 还回去 | 46-74 | 53 | gate |
| 42 | `a2e3_road_boy` | 山道上的少年 | 46-72 | 275 | map |
| 43 | `a2e3_sell_tools` | 铁匠收旧铁 | 48-76 | 281 | plaza |
| 44 | `a2e3_strike_name` | 簿上划掉 | 52-80 | 51 | tribulation |
| 45 | `a2e3_sword_on_wall` | 剑挂上去了 | 46-75 | 47 | sword |
| 46 | `a2e3_teach_young` | 他学得快 | 45-74 | 263 | plaza |
| 47 | `a2e3_wait_gate` | 在门口等 | 50-78 | 50 | gate |
| 48 | `a2e6_forest_buried_thing` | 树下挖出来的 | 50-80 | 91 | forest |
| 49 | `a2e6_forest_cut_tree` | 那棵被砍的树 | 50-80 | 95 | forest |
| 50 | `a2e6_forest_lamp_out` | 林口那盏灯 | 50-78 | 95 | forest |
| 51 | `a2e6_forest_last_knot` | 最后那个结 | 52-80 | 84 | forest |
| 52 | `a2e6_forest_sick_hunter` | 棚里的老猎户 | 52-80 | 78 | forest |
| 53 | `a2e6_forest_teach_marks` | 记号交给谁 | 50-78 | 74 | forest |
| 54 | `a2e6_map_debt_paper` | 那张借据 | 52-80 | 332 | map |
| 55 | `a2e6_map_lamp_final` | 最后一勺油 | 50-78 | 302 | map |
| 56 | `a2e6_map_last_call` | 图上那个村 | 50-78 | 306 | map |
| 57 | `a2e6_map_old_guide` | 拿路条的人 | 50-80 | 427 | map |
| 58 | `a2e6_map_teach_way` | 画给后人 | 50-76 | 303 | map |
| 59 | `a2e6_map_unfinished_line` | 没画完的那条 | 52-80 | 310 | map |
| 60 | `a2e6_realm_cached_thing` | 寄在石缝里的 | 52-80 | 143 | realm |
| 61 | `a2e6_realm_loose_brick` | 松了的那块砖 | 50-80 | 135 | realm |
| 62 | `a2e6_realm_new_keeper` | 换了人守门 | 52-80 | 145 | realm |
| 63 | `a2e6_realm_old_companion` | 石室里的人 | 54-80 | 146 | realm |
| 64 | `a2e6_realm_scratch_name` | 刻在墙上的名 | 50-78 | 147 | realm |
| 65 | `a2e6_realm_spring_tell` | 那眼泉 | 50-78 | 145 | realm |
| 66 | `a2e6_trib_debt_claim` | 台下讨东西的人 | 52-80 | 95 | tribulation |
| 67 | `a2e6_trib_flat_stone` | 台角那块石头 | 50-78 | 79 | tribulation |
| 68 | `a2e6_trib_heir_ask` | 他儿子来问一句 | 52-80 | 86 | tribulation |
| 69 | `a2e6_trib_last_opponent` | 最后一次同台 | 54-80 | 89 | tribulation |
| 70 | `a2e6_trib_last_water` | 台上最后一壶水 | 50-80 | 86 | tribulation |
| 71 | `a2e6_trib_words_plaque` | 托人带的木牌 | 52-80 | 86 | tribulation |
| 72 | `a2e9_bad_pill` | 那炉丹 | 30-52 | 54 | alchemy |
| 73 | `a2e9_bronze_tag` | 铜牌上的号 | 30-52 | 70 | gate |
| 74 | `a2e9_catalog` | 存目上写谁 | 34-55 | 64 | library |
| 75 | `a2e9_cinnabar_board` | 粉牌上的赊账 | 30-52 | 64 | alchemy |
| 76 | `a2e9_consign_cut` | 三成抽头 | 32-55 | 126 | plaza |
| 77 | `a2e9_copy_rate` | 一页两文 | 30-52 | 59 | library |
| 78 | `a2e9_half_name` | 只剩一个字的木托 | 30-52 | 68 | sword |
| 79 | `a2e9_lineage` | 师承那一栏 | 32-55 | 142 | plaza |
| 80 | `a2e9_needle_eye` | 穿不过针眼 | 30-50 | 122 | plaza |
| 81 | `a2e9_page_37` | 第三十七页 | 30-52 | 427 | library |
| 82 | `a2e9_repair_quote` | 换个剑格 | 30-50 | 56 | sword |
| 83 | `a2e9_road_grave` | 路边的土包 | 32-55 | 282 | map |
| 84 | `a2e9_road_post` | 卡子上的旧账 | 30-52 | 414 | map |
| 85 | `a2e9_stump` | 树墩上的字 | 32-55 | 143 | forest |
| 86 | `a2e9_three_furnaces` | 最后三炉 | 30-52 | 71 | alchemy |
| 87 | `a2e9_trap` | 锈住的铁夹 | 32-55 | 116 | forest |
| 88 | `a2e9_two_bowls` | 两碗，一碟盐豆 | 32-55 | 302 | map |
| 89 | `a2e9_white_fee` | 白事份子 | 30-52 | 118 | plaza |

## 4. B 合并候选（本轮未执行，留批 2）

- 候选 24 张：`a2e4_*`（20 张早段短卡，avg 90 字）与 `a2e5_*` 中 4 张同题卡；若下轮继续减量，优先合并/改写进首 30 分钟主线，不直接删早段内容。
- 本轮不执行 B 的原因：X-02 首 30 分钟仍需要这些早段卡维持 16–24 岁选择密度；等首 30 分钟重写定稿后再决定并入/替换。

## 5. C 留（740 张）

- 全部非 A 类卡：`EVENTS` 740 张；包含 50 张稀有层（E-14/15/16）、83 张 `sig` 卡、4 张 seq 卡、全部 H-01/H-02/H-03/H-04、四场所各 6 卡、所有结局/大限/渡劫/破境/传承/人物线/修行路线卡。
- 留卡建议：中段长卡保留原文 + VN 分页，H-02 折页文案已压缩；下一轮只做正文压缩，不再扩大删除面，避免动到结局与 H 轨可达性。

## 6. 复核命令

```
node -e "import('./src/life.js').then(m=>console.log(m.EVENTS.length))"  # 期望 740
node scripts/validate-content.mjs  # ERROR 0
node scripts/metrics-content.mjs --gate  # 硬门槛全过
```
