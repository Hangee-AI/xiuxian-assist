# REPORT_S-05 · 主线 2.0 扩写文本第一批（15 张卡）

## 给用户的三行话（请转给 lead）
- 交了：`docs/lore/main-quest-2-cards.md` —— 山门 5 / 内门 5 / 山底 5，共 15 张完整卡（id/触发/地点/正文/3 选项/结果/效果建议/旗标/账/回响）。
- 自检：`node --check` + `out/S-02/check-lore.mjs` 全绿；15 张卡 id 全部在 S-02 节点表内、45 个选项全部 ≤12 字、正文 70–120 字、结果 30–60 字、禁用词 0。
- 想请 lead 定：① 5 个新账链名是否允许；② `q2_10` 作保按 `pact`（你欠对方）写，是否符合账本语义；③ `q2_23` 收徒是否强制弹。

## 1. 交付清单

| # | id | 标题 | 章 | 触发 | 地点 | 旗标 | 账 |
|---|---|---|---|---|---|---|---|
| 01 | `q2_01_rice` | 米缸见底 | 山门 | 17 | gate | `q2_rice_night` | — |
| 02 | `q2_02_wall` | 石壁上的名字 | 山门 | 19 | plaza | `q2_wall_carved` / `q2_wall_skip` | — |
| 03 | `q2_04_letter` | 家书 | 山门 | 22 | gate | `q2_home_return` / `q2_home_money` / `q2_home_ignore` | — |
| 04 | `q2_06_ledger` | 抄册 | 山门 | 26 | library | `q2_copy_roster` / `q2_asked_roster` | — |
| 05 | `q2_08_well` | 井台 | 山门 | 29 | gate | `q2_heard_well` | — |
| 06 | `q2_10_innerdoor` | 作保 | 内门 | 31 | plaza | `q2_guarantor` | `lg_inner_guarantor`（pact） |
| 07 | `q2_12_errand` | 倒炉灰 | 内门 | 33 | alchemy | `q2_ash_dumped` / `q2_ash_buried` | — |
| 08 | `q2_15_grave` | 后山的坟 | 内门 | 36 | realm | `q2_grave_named` | — |
| 09 | `q2_17_visitor` | 山下来人 | 内门 | 38 | gate | `q2_mother_helped` / `q2_mother_ignored` | — |
| 10 | `q2_19_stolen` | 剑冢失剑 | 内门 | 40 | sword | `q2_sword_told` / `q2_sword_hid` / `q2_sword_cover` | `lg_sword_hidden`（pact） |
| 11 | `q2_20_descent` | 第一次下井 | 山底 | 46 | realm | `q2_well_first` / `q2_well_peek` | — |
| 12 | `q2_22_trade` | 井口的买卖 | 山底 | 48 | tribulation | `q2_well_trade` | `lg_well_buyer`（pact） |
| 13 | `q2_23_disciple` | 收徒 | 山底 | 49 | plaza | `q2_took_disciple` | `lg_disciple`（pact） |
| 14 | `q2_26_offer` | 山门外的捷径 | 山底 | 53 | map | `q2_dark_offer` / `q2_dark_report` | `lg_dark_teacher`（grudge） |
| 15 | `q2_28_wellseal` | 封井的图纸 | 山底 | 55 | library | `q2_seal_plan` / `q2_seal_given` | — |

- 文件：`docs/lore/main-quest-2-cards.md`（新建，513 行）
- 镜像：`out/S-05/docs/lore/main-quest-2-cards.md`
- 选项：45 个（15 张 × 3），全部 ≤12 字（去掉括号里的代价提示后计）
- 正文：70–120 字；结果：30–60 字（脚本按去空白字符计，全绿）

## 2. 写卡口径

1. **每张卡都能直接转 `STORY`**：`id / at / scene / title / body / opts[{t,res,fx}]`；`ch` 只给 UI 分章。
2. **代价真实**：15 张里 9 张有寿元支出（1–2 年），5 张有灵石支出（3–10），3 张有业力 +1；拒绝/绕开也有代价。
3. **不新增 NPC**：只用现有 `zhao / shen / chen / nvzi / zhouyan / elder_03 / xie` 与 `DISCIPLES`；`q2_23` 的三个孩子是行为标签，不是三个固定人物。
4. **不抢副线**：`q2_15` 不写 `ch2_rub` 的断碑；`q2_19` 只借周砚，不写 `rv_meet_3` 的台词；`q2_22` 只借 `s08` 的"三百炉"，不写陈执事醉话原文。
5. **账的方向**：本批"你答应别人"一律 `pact`（`q2_10` / `q2_19` / `q2_22` / `q2_23`），"他记着你"用 `grudge`（`q2_26`）；不用 `favor` 表示"你欠别人"。
6. **不写死名字**：`q2_23` 用 `candA/candB` 由 UI 传入；`q2_26` 的 `xie` 在 `NPCS` 里没有，报告里建议 `who:null`。

## 3. 自检原始输出（逐字粘贴）

```
$ node --check out/S-02/check-lore.mjs
（无输出，退出码 0）

$ node out/S-02/check-lore.mjs
S-02 节点总数: 53
S-02 每章节点数: 13 / 15 / 13 / 12
S-02 新增 q2_* 节点: 35
S-05 卡数: 15
S-05 选项数: 45；超 12 字: 无
S-05 正文/结果长度越界: 无
S-04 结局数: 12；keys: stele return push back nameless thunder out bound well lamp demon heir
S-03 编号事实行: 75
引用的仓库文件: 19；不存在: 无

=== 结果 ===
全部通过（结构/编号/数量/跨文件旗标/禁用词/引用文件）
```

```
$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 65，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```

## 4. 与 S-02 的对应

- 15 张卡全部取自 S-02 §3.1–§3.3 的 `q2_*`，`id / at / scene / 旗标` 与 S-02 表格一致。
- `q2_19` 在 S-02 里写"落 `lg_sword_hidden`"；本稿把它拆成"仅 B/C 落账，A 不落"——因为 A 是"说了"，没有答应什么。S-02 只定 id/kind/due，选项级差异以本稿为准。
- `q2_10` 在 S-02 里写 `favor`，本稿改成 `pact`；S-02 的 5.4 表已同步改成 `pact`，并在表下补了"账的方向"说明。
- `q2_15` 在 S-03 禁忌 #11 里对应"替死人刻名"；本稿 A 选项的后果是"被执事房记一笔"，S-03 已同步去掉"业 +1"。

## 5. 待 lead 定 / 风险

1. **5 个新链名**：`inner` / `welltrade` / `disciple` / `dark` 是新的（`swordkeep` 已有）。不允许就省 `chain`，只留 id；`ledgerAdd` 默认按 id 归链。
2. **`q2_10` 作保的账**：本稿按 `pact`（你答应还一次），符合 `life.js` L4190–4199。若 lead 认为"作保"是纯人情、不落账，删 `ledgerAdd` 即可。
3. **`q2_19` 的账**：A 不落，B/C 落。若 lead 要"说了也落一笔（守剑人欠你）"，改成 `favor`，但那是另一个语义。
4. **`q2_23` 收徒是否强制弹**：会打断节奏；建议"金丹后第一次进广场"弹一次，不强制。
5. **`q2_26` 的 `xie`**：`NPCS` 无此 id，`ledgerAdd` 的 `who` 可能取不到立绘；建议 `who:null, name:'被逐出山门的人'`。
6. **`q2_28` 与 `s17`**：本稿建议在 `s17` 的 `well_seal` 条件里加 `|| flagOf(s,'q2_seal_plan')`；K-08 若不加，抄图两年就白费。
7. **`q2_20` 的偷丹**：已改成 `addItem(s,'p_huiqi',1)`（`data_items.js` L23，回气丹，tier 1），K-08 可直接用；不要再写 `'pill'`。
8. **本批只用了 1 个道具 id**：`p_huiqi`。原稿 `herb` / `jade` 在 `ITEMS` 里不存在，已删掉道具、只留文本；K-08 若要加"旧玉"，需先让 K/E 轨在 `data_items.js` 建条目，不要临时造 id。

## 6. 下一轮建议

- 先接 5 张"无账、无系统依赖"的（`q2_01` / `q2_02` / `q2_04` / `q2_08` / `q2_15`），跑一遍 `STORY` 流程，再接有账的 5 张。
- `q2_23` / `q2_26` 依赖 `data_sect` / `craft`，放最后；不要在 `life.js` 里 import `craft.js`。
- 第二批（井口 12 张 + `q2_33`/`q2_34`/`q2_35`）建议等 K-08 接完第一批再写，否则 id 一改两批返工。
