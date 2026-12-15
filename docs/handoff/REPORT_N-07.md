# REPORT_N-07 · 新人物 4 人（守剑婢 / 抄书人 / 符摊小妹 / 内门掌事·红姑）

> 文件：`src/data_people_ext2.js`（只改这一个源码文件）、`docs/handoff/REPORT_N-07.md`
> 日期：2026-12-15 · 基线：`acc01e5`（`git fetch && git reset --hard origin/main` 后的实际 HEAD）
> 卡：`TASKS_WAVE3.md` §3.5 N-07「`PEOPLE_EXT2` + `PEOPLE_ORDER_EXT2` 各 4 键；每人 600–900 汉字、bio 5 段、lines 5 档、gift/invite 各 3 句、combat 与现有同档；不写新系统字段」

## 给用户的三句话（可转 lead）

- 交了：`PEOPLE_EXT2` 4 人——`swordmaid` 守剑婢、`lib_scribe` 抄书人、`fu_shopgirl` 符摊小妹、`steward` 内门掌事·红姑；`PEOPLE_ORDER_EXT2` 同 4 键；`data_people.js` 一个字没动。
- 自检：`node --check` 通过；`PEOPLE` 32 / `PEOPLE_ORDER` 15（N-06 的 `data_people_ext.js` 在 main 上还是空 stub，所以是 28+4；N-06 合入后为 36 / 15）；`validate-content` → **ERROR 0 · WARN 2**（旧账）；`sim-events 40` 不崩。
- 请 lead 定：① `lib_scribe` 卡面写「抄书少年」，但 `lib_young_scholar.png` 在 `docs/21-npc-library.md` 里是十八岁女性，词条名我改成了「抄书人」、代词用「她」，id/art 不动——若坚持「少年」，我改代词与名；② `PAIR_BONDS` 留给 N-08，本包一条没加。

## 1. 文件清单

| 文件 | 动作 | 内容 |
|---|---|---|
| `src/data_people_ext2.js` | 改写（原为 17 行空 stub） | `PEOPLE_EXT2`（4 键）+ `PEOPLE_ORDER_EXT2`（4 键） |
| `docs/handoff/REPORT_N-07.md` | 新建 | 本报告 |

未碰：`src/data_people.js`（接线已在 `data_people.js` 末尾，写入即生效）、`life.js`、`scenes.js`、`data_people_ext.js`（N-06 的槽位）、`PAIR_BONDS`（N-08）。

## 2. 四人一览

| id | 名字 / 头衔 | role | scene | art | 汉字数（不含字段名） |
|---|---|---|---|---|---|
| `swordmaid` | 守剑婢 / 守冢 | 剑冢守婢 | `sword` | `sword_girl.png` | 728 |
| `lib_scribe` | 抄书人 / 藏经阁 | 抄书弟子 | `library` | `lib_young_scholar.png` | 631 |
| `fu_shopgirl` | 符摊小妹 / 符纸摊 | 卖符纸的 | `plaza` | `b_02.png` | 609 |
| `steward` | 红姑 / 内门掌事 | 掌事 | `plaza` | `a_05.png` | 603 |

- 统计口径：`intro + meet + traits + bio×5 + lines×5 + gift×3 + invite.accept/refuse + join + combat.atk/win/cover` 的字符数（含标点）。
- `bio.at` 均为 0 / 15 / 35 / 60 / 85；`lines` 0–4 五档齐；`gift` like/ok/hate 各一句；`invite` need 35 / 30 / 30 / 45。
- `combat` 与现有同档：守剑婢 power 10（白棠 11、绛衣 9）、红姑 7（裴七 6、赵阈 8）、抄书人 5、符摊小妹 4；role 分别为 攻 / 护 / 援 / 援。
- `dsl` 按现有格式补齐（守剑婢、抄书人、红姑有修为；符摊小妹是凡人）。`pill: ''` 的三位与现有条目一致（白棠也是空）。

## 3. 每人一句 + 与旧人物的关系（不抢戏）

- **`swordmaid` 守剑婢**：守的不是整座剑冢，是风口那三排剑；哪柄哪年插的、插剑的人往哪边走，她心里有账。六十岁后认不清人，只认剑。
  - 关系：与白棠、哑剑客同用剑冢场景，但她只管插回去的剑，不问剑法、不问比试；和白棠「师姐埋在剑冢」不重叠。
- **`lib_scribe` 抄书人**：按页算钱，抄坏的页裁成纸条订成本子；阁里失火她先抱没抄完的册子。
  - 关系：藏经阁的抄书位（现有 28 人里没有藏经阁常驻），与赵阈「旧册子里夹页」不碰同一本；不写她替谁查过什么。
- **`fu_shopgirl` 符摊小妹**：只卖空符纸与朱砂，不卖画好的符；她爹留下的摊子。
  - 关系：卖符的人偶尔来买纸（一句带过），两人做的是两门生意；不改变 `fu` 的任何设定。
- **`steward` 红姑**：内门月俸、住处、门禁都过她一只手；账记在脑子里，年底补齐、不多给一个铜板。
  - 关系：与陈执事（丹房）、执法长老（`elder_03`）、沈三（外门）分工不同，她只管内门杂务；不碰离山节拍、不碰名册主线。

## 4. 自检原始输出

```
$ node --check src/data_people_ext2.js
（无输出，退出码 0）

$ node --input-type=module -e "import * as life from './src/life.js'; console.log(Object.keys(life.PEOPLE).length, life.PEOPLE_ORDER.length)"
32 15

$ node scripts/validate-content.mjs
事件 474 · 心事 135 · 账本开头 26 · 回响链 30 · 人物 32
-- 3. 人物 PEOPLE --
   [PASS] 32 项 · PEOPLE_ORDER 15 人 / NPCS 11 人 · 错误 0 · 提示 0
================================================================
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
================================================================

$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 ... 64
事件种类 63，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```

- `scripts/check-people-format.mjs` 在本仓库不存在（`scripts/` 下只有 `check-chain` / `check-early` / `check-secret-realm` / `release-check`），按卡里给不出的备选，用上面的 `import` 总数 + `validate-content` 的「人物 PEOPLE」段代替。
- 总数 32 而非 36：`src/data_people_ext.js`（N-06 槽位）在 `origin/main` 上仍是空 `export const PEOPLE_EXT = {}`；N-06 合入后即为 36 / 15。

## 5. 依赖与待 lead 定

- 依赖：无（可与 N-06 并行）。N-08 要在这 4 人身上补 `lines` 钩子与 `invite`/`join` 深化、并补 `PAIR_BONDS`——本包刻意没写 pair，也不改 key/art。
- 待定 1：`lib_scribe` 的性别/名字（§0 已述）。
- 待定 2：art 是否仍按总表四张（`sword_girl.png` / `lib_young_scholar.png` / `b_02.png` / `a_05.png`）。我已 grep `art:`，现有 28 人无人占用这四张；它们只在 `npc_pool.js` 里当过路人立绘。
- 待定 3：四人 `like`/`hate` 用的是现有物品键（`bone/jade/charm/tally/blood/hide`），未新增物品；若要挂新信物，需另开卡。
