# REPORT_E-09 · 事件池去重 / 合并 / 质量 v2（只报不改）

> 范围：**522 张** = `origin/main` 474 + E-07 24（`deliver/E-07`）+ E-08 24（`deliver/E-08`），临时读两个 ext 文件合并，**未建合并分支、未改 `src/`**
> 方法：`out/E-09/` 七个只读脚本 + 原始输出（`audit-events.mjs` / `similar.mjs` / `themes.mjs` / `issues.mjs` / `numeric.mjs` / `matrix.mjs` / `gen-plan.mjs`）
> 数值口径：对标 E-05（功德 ≤8、悟 ≤2、业力 ±1、灵石 ±4、寿元上限 ≤+1、渡劫加成 ≤0.2）

## 给用户的三行话

- 交了：522 张全量审计 + **13 组撞车**（2 组建议真合并、11 组降权）+ **805 条问题**（440 张卡，P0 25 / P1 101）+ **102 条数值越界**（全部在 main，E-07/E-08 为 0）+ **121 条可执行处理**（2 合并 / 17 降权 / 102 改数值）。
- 自检：522 全覆盖、每条问题带 id（no-id 0）、合并不产生重复 id（errors 0）；脚本与原始输出已随分支入库，可复跑。
- 一句话：**池子早就不缺卡，缺的是「同一种事只说一次」**——真正该动的是 2 组真撞车、17 张高重复卡和 102 条旧数值，E-07/E-08 的 48 张新卡只需 3 处小改。

## 1. 口径与方法

- **522 张**：`life.EVENTS`（474）+ `EVENTS_EXT5`（E-07，24）+ `EVENTS_EXT6`（E-08，24）；id 唯一 522。
- 两文件来自 `git show deliver/E-07:src/data_events_ext5.js` / `deliver/E-08:src/data_events_ext6.js`，落 `out/E-09/_data/` 供脚本 import；**没有把 48 张并进 main，也没有 push 合并分支**。
- 三条自检口径：
  1. 522 条全覆盖（`cards.tsv` 522 行）；
  2. 每条问题都带 id（`ISSUES.tsv` no-id = 0）；
  3. 合并表不产生重复 id（`merge-plan.json` errors = 0，from 去重 0 冲突）。
- 已知限制：数值为 `fx` **字面量扫描**（`gainMerit(s, 20)`、`.span += 6` 都能取到），动态表达式（`gainMerit(s, x)`）取不到，可能少量漏报；E-05 用 `previewOption` 实跑得 139 条（当时 402 张），本报告与其口径一致但方法更轻。

## 2. 池子现状（数字）

```
事件总数 522
来源：main 474 | E-07 24 | E-08 24
场景覆盖：gate 175  map 215  plaza 165  forest 132  realm 122  library 118  alchemy 116  sword 115  tribulation 114  any 44  library-in 4
正文：最短 14 / p25 35 / 中位 43 / p75 57 / 最长 101 字；<60 字 388 张（74%）
选项：2 项 167 / 3 项 349 / 4 项 6
结构：once 448 / 非 once 74；平均每卡挂 2.53 个场景；只挂 1 个场景 303 张
完全干净（有代价 + ≥60 字 + 无数值越界 + 无套话）：104 张（main 57 / E-07 23 / E-08 24）
```

**第一条结论**：522 张对 64 抽/世，单世只看到约 12%；问题不是「不够」，是**辨识度**。E-07/E-08 的 48 张是全池最干净的一批（48 张里 47 张全绿，唯一例外 `a2e5_lib_scribe_name` 无代价）。

## 3. 撞车聚类表（13 组）

> 字面相似度基本失效：标题+正文二字组 Jaccard ≥0.18 全池只有 **1 组**（`a2e_gate_register` / `a2e3_register_keeper`，0.29，且是有意跨幕呼应）。真正的重复在**「物 + 动作 + 选项结构」**，所以本表按桥段人工聚类，相似度只作参考。

| # | 类型 | 涉及 id | 相似点 | 建议保留 | 其余怎么处理 |
|---|---|---|---|---|---|
| G1 | 同名同题 | `e_fire`（全期） / `m_gold_fire`（50+） | 标题都叫「丹房起火」；e_fire 仅 17 字、2 选项 | `m_gold_fire` | `e_fire` 开场并入 m_gold_fire；m_gold_fire 改题「丹房塌了一角」 |
| G2 | 桥段同构（扫台） | `a2e2_sweep_stage`（26–58） / `a2e5_trib_sweep_ash`（24–34） | 都是「扫渡劫台 → 灰/断物 → **半枚铜钱** → 台角坑」 | `a2e2_sweep_stage` | a2e5「埋在坑边」并进 a2e2；a2e5 退出抽卡池（源码保留） |
| G3 | 意象+动作（剑穗） | `a2e2_tassel`（sword 26–58） / `a2e6_trib_debt_claim`（trib 52–80） | 都是「来讨剑穗 → 断穗 → 替死去的人问一句」 | `a2e6_trib_debt_claim` | a2e2 权重 0.4 + cond：未见过 a2e6（剑冢仍需早期剑穗来源） |
| G4 | 桥段同构（旧账） | `a2e2_old_note`（plaza 26–55） / `a2e6_map_debt_paper`（map 52–80） | 选项一一对应：替还 / 不认 / 问那个人去哪；只换了「欠条↔借据」 | `a2e6_map_debt_paper` | a2e2 权重 0.4 + cond：未见过 a2e6 |
| G5 | 同一物+托付（木牌） | `a2e2_last_words`（30–64） / `a2e6_trib_words_plaque`（52–80） | 都是上台前把话写在木牌上托人 | `a2e6_trib_words_plaque` | a2e2 权重 0.5（一个带下山、一个交代后事，可共存） |
| G6 | 排期/换先后 | `a2e2_wait_list`（30–62） / `a2e3_name_on_wall`（50–80） / `a2e5_trib_who_first`（26–36） | 都在「木牌名次」上做文章（挪牌 / 看牌 / 让先） | `a2e2_wait_list` + `a2e3_name_on_wall` | a2e5 权重 0.5（「让先」与「挪牌」最近） |
| G7 | 同一意象（镜中更老的你） | `e_mirror`（14 字/2 选项/无代价） / `a2e3_mirror_old` | 秘境镜 vs 洞府铜镜，同一个「镜里的人比你老」 | `a2e3_mirror_old` | e_mirror 权重 0.3；K 轨清短卡时可直接不派 |
| G8 | 同一动作（最后一次添油） | `a2e_night_lamps` / `lg_liudeng_open` / `lg_taikeep_open` / `a2e6_map_lamp_final` / `a2e6_forest_lamp_out` | 灯是高频意象：添油、交勺、灯要收 | `lg_*`（链开头）+ `a2e6_map_lamp_final` | a2e6_forest_lamp_out 权重 0.4 + 改题「林口不再点灯」；a2e_night_lamps 保留 |
| G9 | 同一物（末页/页边字迹） | `a2e_book_return`（16–25） / `a2e5_lib_scribe_name`（24–32） / `a2e5_lib_margin_note`（25–35） | 三张都是「书的空白处多了字」 | `a2e5_lib_scribe_name` + `a2e_book_return` | margin_note 权重 0.5 |
| G10 | 母题（把名字刻在物上） | `dc_mark_2` / `a2e3_old_tree` / `a2e3_grave_same_year` / `a2e6_realm_scratch_name` | 拓碑 / 看旧刻 / 看碑名 / 描或磨自己的名；场景与动作都不同 | `a2e3_old_tree` | scratch_name 权重 0.7（低风险，仅防同世撞两次） |
| G11 | 同 NPC 同场景 | `a2e5_alc_scale` / `a2e5_alc_borrow_fire` / `a2e5_alc_failed_batch` | E-07 六张 alchemy 里三张都是「丹房婆婆在门口看着你」 | `a2e5_alc_scale` | 另两张权重 0.6，称谓改「看火的」「管炉的」 |
| G12 | 同 NPC 同场景 | 守台/守台老人相关 18 张（严格含「守台老人」13 张）：`e_oldman` `a2_trib_prep` `a2e_carry_stones` `a2e_count_steps` `a2e2_watch_trib` `a2e3_old_rope` `a2e5_trib_first_watch` `a2e6_trib_flat_stone` 等 | 结构多为「问一句 → 得半句 → 付一年」 | `a2e5_trib_first_watch` + `e_oldman`/`a2_trib_prep`/`a2e2_watch_trib`/`a2e3_old_rope` | `a2e_count_steps` 权重 0.5 称谓改「石匠」；`a2e_carry_stones` 权重 0.6 改「管事」 |
| G13 | 同一拍（同辈没下来） | `a2e3_peer_ash` / `a2e6_trib_last_opponent`（第三选项） | a2e6 选项「他先上…台上没动静了」与 a2e3 整卡同拍 | `a2e3_peer_ash` | a2e6 第三选项改「台下等」，权重 0.7 |

**低风险母题簇（不处理，只备案）**：马 8 张成链（`d_mount_*` / `c_mount_*`）、猫 4 张成链、门房 5 张（不同事）、执事 17–18 张（NPC 泛用，建议 K 轨按场景换称谓）。

## 4. 低质卡清单（805 条 / 440 张卡）

```
空选项            0
无代价（选项组）    137（E-07 1：a2e5_lib_scribe_name；E-08 0）
正文 <60 字       388（<20：17 / 20–39：183 / 40–59：188）
纯说明（无对白无动作） 51
全篇无「你」        139
AI 味套话           1（e_betray「眼神」）
优先级：P0 25 / P1 101 / P2 679
```

- **全量逐条见 `out/E-09/ISSUES.tsv`**（列：priority / category / id / scene / age / detail / fix），每行都有 id 与一句改法。
- 短卡是 main 的既有文风（E-05 已记录 <40 字 121 张），不是 E-07/E-08 引入的；E-07/E-08 最短 65 字。

**正文 <20 字的 17 张（逐条改法）**

| id | 场景 | 字数 | 标题 | 一句改法 |
|---|---|---|---|---|
| `e_cliff` | forest/any | 14 | 崖边的药 | 补「谁在崖边采、采给谁」到 60 字 |
| `e_wine` | plaza/gate | 14 | 一碗酒 | 补酒是谁递的、喝完去了哪 |
| `e_mirror` | realm | 14 | 镜 | 与 a2e3_mirror_old 合并（G7），不单独补 |
| `e_tax` | plaza/gate | 14 | 门规 | 补具体数额与交不出的后果 |
| `e_crane` | any | 15 | 白鹤 | 补鹤落在哪、你做了什么 |
| `e_rain` | any | 15 | 山雨 | 与 y_rain 合题，改题「雨停之后」（E-05 已提） |
| `tt_wind` | 全场景 | 15 | 听风 | 天赋卡，保留短句；补一句触发条件 |
| `e_betray` | any | 16 | 同门来借 | 删「眼神」，补借的是什么东西 |
| `e_half_pill` | alchemy | 17 | 半颗丹 | 补丹是谁的、少半颗会怎样 |
| `e_garden` | forest/alchemy | 17 | 雨后 | 并入 sp_wood_1，或补一句谁管圃 |
| `e_fire` | alchemy | 17 | 丹房起火 | 与 m_gold_fire 合并（G1） |
| `e_luck` | realm/forest/map | 18 | 无主的袋子 | 补袋子里是什么 |
| `e_rob` | any | 18 | 劫道 | 补劫道的人长什么样、要什么 |
| `e_poison` | forest | 18 | 认错的草 | 补认错成什么草、后果 |
| `e_borrow` | any | 19 | 借年 | 补借出十年后发生了什么 |
| `e_accuse` | alchemy/library | 19 | 丢了丹 | 补丢的是哪一颗、谁来查 |
| `e_sword_stone` | sword | 19 | 石中剑动了一下 | 补剑动之后你的反应 |

**无代价的 137 张（按场景取前 10，其余见 TSV）**：`e_letter` `e_charm` `e_half_pill` `e_nvzi` `e_oldman` `e_mirror` `e_offer` `m_stone` `m_root3` `m_gold_double`。改法统一：至少一项加 `spend(s,1)` 或 灵石 −2~4 / 业力 +1；纯氛围卡改 `once:false` 并降权。

**E-07 唯一例外**：`a2e5_lib_scribe_name` 三选项都是「得」（落名 / 领 2 灵石 / 写年份），无一失；建议给「落名」加 `spend(s,1)`，或给「不落名」加业力 +1。

## 5. 数值超标（102 条，全在 main）

```
越界 102 条：功德 44 / 灵石 39 / 寿元 16 / 悟 3 / 业力 0 / 渡劫 0
来源：main 102 | E-07 0 | E-08 0
```

| id#选项 | 类型 | 现值 | 口径 | 说明 |
|---|---|---|---|---|
| `m_mount_hurt#1` | 灵石 | +60 | ≤4 | 卖坐骑，单笔 60 |
| `m_seal_duty#0` | 灵石 | 40 | ≤4 | 替职补贴 |
| `m_creditor#0` | 灵石 | −30 | ≤4 | 一次还清旧账 |
| `m_guest_back#0` | 灵石 | +25 | ≤4 | 故人回礼 |
| `w_sig_body#0` | 寿元 | +6 | ≤1 | 拆骨重接 |
| `e_dao2#0` | 寿元 | +6 | ≤1 | 问道借年 |
| `m_guest#0` | 灵石 | 20 | ≤4 | 借出二十枚 |
| `m_sect_credit#1` | 灵石 | 20 | ≤4 | 抢功 |
| `m_sect_absent#0` | 灵石 | 20 | ≤4 | 替人圆谎 |
| `m_mount_claim#0` | 灵石 | 20 | ≤4 | 还坐骑 |
| `g_gu_3#0` | 功德 | 20 | ≤8 | 山门前站一夜 |
| `w_dan_3#1` | 功德 | 20 | ≤8 | 分材料 |
| `w_sig_sword#0` | 功德 | 20 | ≤8 | 拔剑 |

- **全量 102 条**见 `out/E-09/NUMERIC.txt`（id#选项 / 类型 / 现值 / 上限 / 场景），合并表里已逐条生成「改数值」。
- 改法：功德 20→8、灵石 60→4（大额收支拆到多步或改叙事）、寿元 +6→+1（超出的用「延寿丹/境界」系统承载，不进事件卡）。

## 6. 年龄 / 场景失衡

**场景覆盖 vs 均摊目标（132 = 522 × 2.53 场景 ÷ 10 池）**

| 场景 | 覆盖 | 差值 |
|---|---|---|
| map | 215 | **+83** |
| gate | 175 | +43 |
| plaza | 165 | +33 |
| forest | 132 | 0 |
| realm | 122 | −10 |
| library | 118 | −14 |
| alchemy | 116 | −16 |
| sword | 115 | −17 |
| tribulation | 114 | −18 |
| any | 44 | −88 |

**年龄带可用卡数**

| 场景 | 16–25 | 26–35 | 36–45 | 46–55 | 56–65 | 66–80 | 81+ |
|---|---|---|---|---|---|---|---|
| gate | 140 | 142 | 147 | 140 | 123 | 109 | 100 |
| plaza | 135 | 134 | 134 | 131 | 112 | 100 | 94 |
| map | 162 | 168 | 174 | 178 | 156 | 132 | 112 |
| library | 104 | 100 | 90 | 87 | 73 | 71 | 68 |
| alchemy | 95 | 104 | 98 | 94 | 76 | 70 | 69 |
| sword | 94 | 104 | 98 | 95 | 82 | 72 | 69 |
| realm | 89 | 96 | 95 | 104 | 98 | 87 | 74 |
| forest | 106 | 106 | 108 | 112 | 96 | 87 | 76 |
| tribulation | 83 | 91 | 88 | 96 | 90 | 79 | 64 |

- **结论**：map / gate / plaza 三景过量 33–83 张，library / alchemy / sword / tribulation 各缺 14–18 张；`any` 44 张是全场景卡，进一步抹平场景差异。
- 暮年（66+）最薄的是 `tribulation`（79→64）与 `library`（71→68）；E-08 的 24 张已把 map/realm/tribulation/forest 的 50+ 各补 6 张，但 library/alchemy/sword 的暮年仍靠 main 的旧卡。
- **建议**：下一波只补 library / alchemy / sword / tribulation 的 50+ 各 4–6 张；map 暂停加卡，先降权 10 张低质 map 短卡。

## 7. 可执行合并表（121 条，不删源码）

- 完整机器可读：`out/E-09/merge-plan.json`（供 K 轨直接改权重/数值）。
- 动作语义：**合并到** = 保留目标、来源退出池（源码保留）；**改数值** = 只改 fx 数字；**降权** = 保留但权重 0.3–0.7（可加 cond）；**不派** = 权重 0、不再进池（本轮 0 条独立使用，2 条「合并到」的来源等同不派）。
- 分布：`合并到 2 / 降权 17 / 改数值 102`；errors 0，from 重复 0。

| # | 动作 | id | 目标 / 字段 | 具体 |
|---|---|---|---|---|
| 1 | 合并到 | `e_fire` | → `m_gold_fire` | 开场并入；m_gold_fire 改题「丹房塌了一角」 |
| 2 | 合并到 | `a2e5_trib_sweep_ash` | → `a2e2_sweep_stage` | 「埋在坑边」并进 a2e2；a2e5 退出池 |
| 3 | 降权 | `a2e2_tassel` | 权重 0.4 | + cond 未见 `a2e6_trib_debt_claim` |
| 4 | 降权 | `a2e2_old_note` | 权重 0.4 | + cond 未见 `a2e6_map_debt_paper` |
| 5 | 降权 | `a2e2_last_words` | 权重 0.5 | 与 `a2e6_trib_words_plaque` 分幕共存 |
| 6 | 降权 | `a2e5_trib_who_first` | 权重 0.5 | 与 `a2e2_wait_list` 同题 |
| 7 | 降权 | `e_mirror` | 权重 0.3 | 短卡 + 与 `a2e3_mirror_old` 同意象 |
| 8 | 降权 | `a2e6_forest_lamp_out` | 权重 0.4 | 改题「林口不再点灯」 |
| 9 | 降权 | `a2e5_lib_margin_note` | 权重 0.5 | 与 `a2e5_lib_scribe_name` 同「书页字迹」 |
| 10 | 降权 | `a2e6_realm_scratch_name` | 权重 0.7 | 刻名母题第 4 张 |
| 11 | 降权 | `a2e5_alc_borrow_fire` | 权重 0.6 | 称谓改「看火的」 |
| 12 | 降权 | `a2e5_alc_failed_batch` | 权重 0.6 | 称谓改「管炉的」 |
| 13 | 降权 | `a2e_count_steps` | 权重 0.5 | 称谓改「石匠」 |
| 14 | 降权 | `a2e_carry_stones` | 权重 0.6 | 称谓改「管事」 |
| 15 | 降权 | `a2e6_trib_last_opponent` | 权重 0.7 | 第三选项改「台下等」 |
| 16 | 降权 | 4 张 <20 字且无代价卡 | 权重 0.3 | `e_half_pill` `e_garden` `e_accuse` `e_sword_stone` |
| 17 | 改数值 | 102 条 | 见 `NUMERIC.txt` | 功德→8、灵石→4、寿元→1、悟→2 |

## 8. 自检原始输出

### 8.1 全量审计（`node out/E-09/audit-events.mjs`）

```text
=== 总量 ===
cards 522 unique ids 522 sources {"main":474,"E-07":24,"E-08":24}
=== 场景（多场景卡按 scenes 各计一次） ===
{"gate":175,"map":215,"forest":132,"any":44,"plaza":165,"alchemy":116,"sword":115,"tribulation":114,"realm":122,"library":118,"library-in":4}
=== 年龄带（ageMin..ageMax 覆盖即计） ===
{"0-19":244,"20-29":397,"30-39":389,"40-49":381,"50-59":374,"60-69":290,"70-80":262,"81+":199}
=== 正文长度 ===
min 14 p25 35 median 43 p75 57 max 101 <60 388
=== 选项数 === {"2":167,"3":349,"4":6}
=== 问题计数 ===
emptyOpt 0
noCost 137
shortBody 388
cliche 1
narration 51
noSecond 139
merit 34
wu 3
karma 0
lingshi 37
span 15
trib 0
```

### 8.2 低质清单（`node out/E-09/issues.mjs`）

```text
cards 522 issues 805 distinct ids 440
by category {"NUM_LINGSHI":37,"NUM_SPAN":15,"NO_COST":137,"NUM_MERIT":34,"NUM_WU":3,"SHORT_BODY":388,"CLICHE":1,"NARRATION":51,"NO_YOU":139}
by priority {"P0":25,"P1":101,"P2":679}
no-id rows 0
```

### 8.3 数值越界（`node out/E-09/numeric.mjs`）

```text
cards 522 | 越界条数 102 | 按类 {"lingshi":39,"span":16,"merit":44,"wu":3}
按来源：
{"main":102}
```

### 8.4 撞车聚类（`node out/E-09/similar.mjs`）

```text
cards 522 | 高相似对(>=0.18, 同场景) 1 | 聚类 1 组
=== 完全同名 ===
丹房起火 | m_gold_fire(50-,main) | e_fire(-,main)
=== 聚类（组内 id / 场景 / 年龄） ===
[G1] n=2
   a2e_gate_register | gate | 18-28 | main | 不肯报名的人
   a2e3_register_keeper | gate | 45-72 | main | 这回换你登记
=== 同场景 × 同人物（≥3 张） ===
tribulation::守台老人 | 13 | lg_taikeep_open a2_ext_zhen_eye a2e_carry_stones a2e_count_steps a2e2_watch_trib a2e3_name_on_wall a2e3_strike_name a2e3_old_rope a2e3_peer_ash a2e5_trib_first_watch a2e6_trib_words_plaque a2e6_trib_flat_stone a2e6_trib_last_water
alchemy::丹房婆婆 | 3 | a2e5_alc_scale a2e5_alc_borrow_fire a2e5_alc_failed_batch
```

（字面聚类只能抓 1 组；§3 的 13 组是按「物 + 动作 + 选项结构」人工补的。）

### 8.5 场景矩阵（`node out/E-09/matrix.mjs`，节选）

```text
场景	覆盖	目标	差值
gate	175	132	+43
plaza	165	132	+33
map	215	132	+83
library	118	132	-14
alchemy	116	132	-16
sword	115	132	-17
realm	122	132	-10
forest	132	132	+0
tribulation	114	132	-18
any	44	132	-88
平均每卡挂场景 2.53 个；只挂 1 个场景的卡 303 张
```

### 8.6 合并表自检（`node out/E-09/gen-plan.mjs`）

```text
cards 522 unique ids 522
plan entries 121 by action {"合并到":2,"降权":17,"改数值":102}
collision groups 15 collision entries 15
errors 0
重复 from: 0 | 被合并目标数: 2
cards.tsv 覆盖 522 / 522 | 缺口 0
```

（`collision groups 15` 是处理条目数；逻辑组为 13，G11/G12 各拆成 2 条。）

## 9. 交付

- 分支：`deliver/E-09`（从 `origin/main` 的 `acc01e5` 切出），仅推该分支，不 force，token 未落盘。
- 只改/新增：`docs/handoff/REPORT_E-09.md` + `out/E-09/`（7 个脚本：audit-events / similar / themes / issues / numeric / matrix / gen-plan；4 份原始输出：NUMERIC / MATRIX / SIMILAR / THEMES；3 份表：cards.tsv / ISSUES.tsv / merge-plan.json；`_data/` 两份临时拷贝）；**`src/` 零改动**。
- `out/` 在 `.gitignore` 里，本轮用 `git add -f` 显式入库，便于 lead 复跑；不想留可整目录删除，不影响 `src/`。
- commit：`ba8b0a1`（7 个脚本 + 7 份数据 + 本报告；本报告回填提交紧随其后）
