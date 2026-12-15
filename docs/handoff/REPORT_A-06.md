# REPORT_A-06 · 人物 / 心事 / 关系网一致性审计

> 2026-12-15 · 质量审计（A 轨）· 只报不改 · 快照 commit `2c02245` · 分支 `work/20261215`
> 原始输出：`out/A-06/audit.out.txt`；脚本：`out/A-06/audit.mjs`（只 import，不改源码）。

---

## 给 lead 的三行话

- 交了：人物表字段体检（28 人，0 项缺字段）+ 心事覆盖矩阵 + **`PEOPLE`(28) 与 `NPCS`(11) 两张人物表不一致**的证据 + 离场人物与链/心事的冲突表。
- 自检：`node out/A-06/audit.mjs`；57 条心事只覆盖 **11 名人物**（另 3 条 `npc:null` 系统心事），**17 人 0 条心事**、**14 人从未在任何卡/链被点名**、**17 人没有任何关系网（PAIR_BONDS）**。
- 想请 lead 定：① `NPCS` 是否补齐 28 人（影响好感站台/离场检测/三问/账本取名四件事）；② `w_01…w_15` 走"世人/folk"还是"固定人物"，决定要不要给他们写卡；③ 41/49 岁离场的人（陈执事/守台老人）后续心事是否要提前触发。

---

## 1. 人物表字段体检：28 人全绿

`out/A-06/audit.out.txt` §1 结论：**字段问题 0 项**。
每人 `bio` 5 段（`at` 0/15/35/60/85）、`lines` 0–4 五档、`gift.like/ok/hate` 齐、`invite.need` 有数、`combat` 有 role/win、`like/hate` 引用的物品 id 全部存在于 `life.js:98 ITEMS`、`scene` 全在合法场景表内。

| 指标 | 值 |
|---|---|
| 人数 | 28（`PEOPLE` 键） |
| 总字数 | 8,480（人均 303） |
| 最厚 | chen 349 / shen 339 / w_01 335 |
| 最薄 | qingwu 264 / w_08 272 / peiqi 272 |
| 重名 | 0 |
| 称谓式名字（易混） | 那个女子、守台老人、卖符的人、小弟子、哑剑客、盲厨子、小童（+ 小满） |

→ 字段层面**不需要动**；问题全在"接点"（下面几节）。

---

## 2. P0：两张人物表不一致（`PEOPLE` 28 vs `NPCS` 11）

- `src/life.js:113-125` `NPCS` 只有 **11 人**：shen / chen / nvzi / laozu / zhao / xiao / fu / baitang / jiangyi / peiqi / qingwu。
- `src/data_people.js` `PEOPLE` 有 **28 人**（多出 lv_02、elder_03、lv_04、w_01、w_03~w_15 共 17 人）。

**受影响的四条链路（均有 file:line）：**

| 链路 | 代码 | 后果 |
|---|---|---|
| 渡劫"台下有人等你" | `life.js:1196-1201 alliesOf`：只遍历 `Object.keys(NPCS)` | 玩家把 `w_*` 好感刷到 60，渡劫时**不算**台下的人，不加成（上限 +6%） |
| 离场检测 | `life.js:518-533 namesGone`：只扫 `NPCS` 里的名字 | 17 人的"已离场/不在了"状态**不被检测**，写他们的卡不会自动收口 |
| 三问引语 | `life.js:999-1004 questions`：`goneIds = Object.keys(NPCS)` | 17 人说过的话进不了任意一问的"某某说过" |
| 账本取名 | `life.js:4220` `name: e.name \|\| (NPCS[e.who] \|\| {}).name \|\| '那个人'` | 链里若 `who:'lv_02'` 且不显式传 `name`，命簿显示"那个人" |

**现状是否已经踩坑？** 本快照 8 条链的 `who` 全部是 11 人内的（shen/chen/peiqi/xiao/baitang/qingwu/jiangyi），所以还没爆；但 C-04（zhao/lv_02）、C-06（elder_03/lv_04）、C-07（w_08/w_03）、C-08（w_06/w_09）**一交付就会踩**：这 8 个 who 里只有 zhao 在 NPCS。→ 建议 lead 在放 C-04~C-09 之前先决定是补 `NPCS` 还是强制 ext 写显式 `name`。

---

## 3. 心事覆盖：57 条只覆盖 11 名人物

`out/A-06/audit.out.txt` §2：

| npc | 心事条数 |
|---|---|
| chen | 6 |
| laozu | 6 |
| xiao / baitang / peiqi / shen / nvzi / fu | 各 5 |
| jiangyi / zhao / qingwu | 各 4 |
| **null（系统心事）** | 3（`newbie_start`、`sect_copy`、`self_sea`） |

- **17 人 0 条心事**：lv_02、elder_03、lv_04、w_01、w_03、w_04、w_05、w_06、w_07、w_08、w_09、w_10、w_11、w_12、w_13、w_14、w_15（28 人 − 11 名有覆盖 = 17；`w_02` 不在 `PEOPLE` 里）。
- 3 条 `npc:null` 是系统心事（`data_mind.js:69 newbie_start`、`:84 sect_copy`、`:95 self_sea`），`MINDS` 里 `null` 被我的脚本计入"不在 PEOPLE"，**属正常设计**，不算缺陷。
- 5 条 `need: []`（`data_mind.js:113/159/361/515/638`）只有 `cost`，靠"付代价"推进；`life.js:8413 mindReady` 对空 need 返回 true → **是合法写法**，但玩家面板会显示"不需要做任何事"，需 lead 确认文案。

---

## 4. 关系网：7 对，17 人孤立

`out/A-06/audit.out.txt` §4：`PAIR_BONDS` **7 对全部有效**（key 两端都在 PEOPLE）；但**没有任何 pair 的人 17 个**（lv_02、elder_03、lv_04、w_01、w_03~w_15）。
→ 关系网只覆盖 11 个"有链的人"的内部组合。W2 的 N-04/N-05（14 人加深）如果不同时加 pair，玩家仍看不到"他们俩之间有旧账"。

---

## 5. 离场人物 vs 内容交付窗口（与 A-05 联动）

| 人物 | 离场年 | 依据 | 已有链 | 心事件数 | 风险 |
|---|---|---|---|---|---|
| 赵阈 zhao | **33** | `life.js:484` `zhao_leave` | **无**（C-04 待交） | 4 | 33 岁就走，C-04 若写"内门师承/名额"且 `ageMin ≥ 34`，玩家一辈子遇不到 |
| 陈执事 chen | **41** | `life.js:487` `chen_new` | med（**已断链**，见 A-05 §3） | 6 | 41 岁后任何写他的卡/心事都会被 `namesGone` 过滤或 shelve |
| 守台老人 laozu | **49** | `life.js:493` `laozu_dead` | **无**（C-01 taikeep 待交） | 6 | 49 岁死，链的开头必须在 49 岁前给到；`lg_*_open` 实际最早 57 岁才轮到（A-05 §3.2） |

**这一节是本次审计最需要 lead 看的一条**：三个"重点人物"里两个没有链，唯一有链的那个已断；而 C-01/C-04 正好要写这三个人的链。不是内容问题，是**排期/年龄窗与离场年冲突**。

---

## 6. 事件卡点名分布（写了词条但游戏里遇不到）

`out/A-06/audit.out.txt` §7：

- 被点名次数：裴七 11、陈执事 9、沈三 7、绛衣 6、赵阈 5、小满 4、白棠 4、青梧 4、卖符的人 3、守台老人 3、那个女子 1、小童 1、山脚阿婆 1、哑剑客 1。
- **14 人从未在任何事件卡 / 账本链 / 主线卡里被点名**：沈红绡、执法长老、师叔、小弟子、农妇、落魄散修、说书人、魔道女子、盲厨子、妖修少年、游方老道、商队女子、面具客、游方僧。

注意：`w_*` 是 `npc_pool.js` 的 wanderer 池，可能通过"世人/folk"系统在世界上出现（`life.js:7143 folkOf`、`data_people.js:1105 folkProfile`），**不等于完全不可见**；但他们的固定词条（`intro/bio/lines`）在随机 folk 生成里只用到 `lines/gift/invite/join/combat`，`intro/bio/traits` 走动态文本（`data_people.js:1004` 注释）。→ 这 14 人的 `bio`（5 段小传）**目前没有任何入口能读到**，除非他们作为固定人物被卡点名。

---

## 7. 自检原始输出

`node out/A-06/audit.mjs`（完整见 `out/A-06/audit.out.txt`）：

```
## 1. 人物表完整性

key	名	字	bio段	lines档	gift.like/ok/hate	invite.need	combat	like/hate 合法
chen	陈执事	349	5	01234	ok	35	ok	ok
shen	沈三	339	5	01234	ok	35	ok	ok
...
w_15	游方僧	306	5	01234	ok	35	ok	ok

字段问题 0 项：

## 2. 心事覆盖

心事 57 条，涉及人物 12 人
0 条心事的人物：lv_02, elder_03, lv_04, w_01, w_03, w_04, w_05, w_06, w_07, w_08, w_09, w_10, w_11, w_12, w_13, w_14, w_15
心事条数（降序）：chen:6 laozu:6 xiao:5 baitang:5 peiqi:5 shen:5 nvzi:5 fu:5 jiangyi:4 zhao:4 qingwu:4 null:3
心事字段问题 8 项；重复 id 0 个
  · newbie_start: npc null 不在 PEOPLE
  · sect_copy: npc null 不在 PEOPLE
  · self_sea: npc null 不在 PEOPLE
  · peiqi_charm: need 为空
  · chen_pill: need 为空
  · laozu_pill: need 为空
  · jiangyi_tally: need 为空
  · fu_blood: need 为空
心事 scene 分布：map:8 (空):3 forest:7 alchemy:6 plaza:11 sword:6 tribulation:6 realm:4 library:6
```

```
## 4. 关系网（PAIR_BONDS）

PAIR_BONDS 7 对，失效 0 对
孤立（没有任何 pair 的人）：lv_02, elder_03, lv_04, w_01, w_03, w_04, w_05, w_06, w_07, w_08, w_09, w_10, w_11, w_12, w_13, w_14, w_15

## 5. 离场人物 vs 引用

zhao（赵阈）第 33 年离场；链：无；心事 4 条
chen（陈执事）第 41 年离场；链：med；心事 6 条
laozu（守台老人）第 49 年离场；链：无；心事 6 条
```

```
## 7. 事件卡点名的人 vs 人物表

事件卡里被点名次数（降序）：裴七:11 陈执事:9 沈三:7 绛衣:6 赵阈:5 小满:4 白棠:4 青梧:4 卖符的人:3 守台老人:3 那个女子:1 小童:1 山脚阿婆:1 哑剑客:1
PEOPLE 里从未在任何卡/链被点名的人：沈红绡, 执法长老, 师叔, 小弟子, 农妇, 落魄散修, 说书人, 魔道女子, 盲厨子, 妖修少年, 游方老道, 商队女子, 面具客, 游方僧
```

`node scripts/sim-story.mjs` NPC 出场段（同一快照）：

```
NPC 出场次数：shen:16  nvzi:10  laozu:7  chen:4  zhao:2  fu:1
```

→ 300 世里能出场的只有 **6 个 NPC**，且陈执事只有 4 次、赵阈 2 次、卖符的人 1 次——与 §5 的离场窗口吻合。

---

## 8. 改动文件清单

**源码 0 改动。** 新增：`out/A-06/audit.mjs`、`out/A-06/audit.out.txt`、`out/A-06/SELFTEST.txt`、`out/A-06/REPORT_A-06.md`。

---

## 9. 待 lead 定 / 风险

1. **`NPCS` 补到 28 人**：补了会影响 `alliesOf`（渡劫加成基数从 11 人变 28 人，可能变相加成）、`namesGone`（更多卡会被过滤）、三问引语范围。属于平衡改动，需 lead 拍板。
2. **`w_*` 的定位**：走随机 folk（现状：`intro/bio` 读不到）还是当固定人物（需要卡点名）。这决定 N-04/N-05 的工作是否有意义。
3. **5 条 `need:[]` 心事的文案**：建议面板写"这件事不用你做什么，只要付得起"，而不是空白。
4. **赵阈 33 岁离场**与 C-04 的年龄窗：若 C-04 写"内门师承/名额"，建议 `ageMax ≤ 32`。
5. **守台老人 49 岁死**与 C-01 taikeep：链的开头必须在 49 岁前给到，但实测开头卡最早 57 岁才轮到（A-05 §3.2）——这条要么改内容，要么改抽卡顺序。

## 10. 下一轮建议

- 人物加深（N-02~N-05）开工前，先让 lead 定 §9 第 1、2 条；否则写完仍可能"游戏里遇不到"。
- 心事补量（M-02/M-03）优先给 16 个 0 条的人里"有链/有卡点名"的 4 个（zhao、lv_02、elder_03、lv_04），而不是全铺。
