# REPORT_N-06 · 新人物 4 人（掌门 / 藏经阁老执事 / 执尺长老 / 丹房婆婆）

> 轨道 N · W3 N-06 · 只改 `src/data_people_ext.js`（`PEOPLE_EXT` 4 键 + `PEOPLE_ORDER_EXT` 4 键）
> **状态：第一版待反馈**
> 不新增系统字段 / 人物 / 物品；`data_people.js`、`life.js`、`scenes.js` 一字未动（ext 已由 main 接线，写入即生效）。

## 1. 文件清单与条数

| 文件 | 动作 | 内容 |
|---|---|---|
| `src/data_people_ext.js` | 填充（原为空壳） | `PEOPLE_EXT` 4 键、`PEOPLE_ORDER_EXT` 4 键 |
| `docs/handoff/REPORT_N-06.md` | 重写 | 本报告 |

- 条数：**4 人**，`PEOPLE` 28 → **32**，`PEOPLE_ORDER` 11 → **15**（自检实测 `32 15`）。
- 每人汉字数（去标点/ASCII，含 intro/meet/bio/lines/gift/invite/join/combat/dsl）：掌门 **690**、老执事 **624**、执尺长老 **611**、丹房婆婆 **609**，均在卡要求 600–900 内。
- 未接线改动：无。ext 已在 `data_people.js` 末尾 `Object.assign(PEOPLE, PEOPLE_EXT, PEOPLE_EXT2)`，本包写完即生效。

## 2. 四人一览

| id | 名字 / title | role | scene | art | intro 字数 | invite.need | combat | 汉字 |
|---|---|---|---|---|---|---|---|---|
| `zongzhu` | 掌门 · 主殿 | 掌门 | plaza | `zongzhu.png` | 40 | 60 | 攻 · power 16 | 690 |
| `lib_clerk` | 老执事 · 藏经阁 | 藏经阁执事 | library | `lib_old_clerk.png` | 42 | 35 | 护 · power 2 | 624 |
| `measure_elder` | 执尺长老 · 测灵殿 | 测灵长老 | plaza | `elder_measure.png` | 43 | 60 | 护 · power 13 | 611 |
| `dan_granny` | 丹房婆婆 · 看火 | 丹房看火 | alchemy | `dan_old_woman.png` | 42 | 35 | 护 · power 2 | 609 |

`PEOPLE_ORDER_EXT = ['zongzhu', 'lib_clerk', 'measure_elder', 'dan_granny']`（主殿 → 藏经阁 → 测灵殿 → 丹房）。
4 张 art 与既有 28 人无重复（脚本比对）；art 名与 `npc_pool.js` / `docs/21-npc-library.md` 的既有序号一致，没有新造图。

### 每人一句抓手

- **掌门**：主殿那把椅子空着，他站着听事；名册亲手写，谁哪年被划掉、谁在场，都记得。85 档把名册推给你写一个名字。
- **老执事**：手指黑得洗不净；书背得到第几页断行；给了你半块「上一个抄经人」留下的墨。85 档把钥匙拍在你手上。
- **执尺长老**：乌木尺只看尺尾那一寸红；判错过一次，把上品判成下品，那人下了十年地，他去山下看过一次没敢过去。85 档把尺交给你：「别拿它指着人。」
- **丹房婆婆**：看火用耳朵；捡废丹装瓦罐；给陈执事打过下手。85 档把灶边那块旧布给你。

## 3. 与旧人物 / 既有内容的关系

| 新人 | 关系与边界 |
|---|---|
| 掌门 `zongzhu` | 与 `s09`「掌门亲手写名册」、`s13` 一致；与执法长老 `elder_03` 是上下级，不写执法堂的事；不碰主线章节卡 |
| 老执事 `lib_clerk` | 与卖符的人 `fu` 同在藏经阁（library），一个卖符一个管书，互不抢戏；不碰 C-13 说书人的「编书 / 改口」 |
| 执尺长老 `measure_elder` | 与「测灵石 / 灵根 / 名册」现有设定一致；不写具体灵根数值（那是 `life.js` 的事），只写判词与规矩 |
| 丹房婆婆 `dan_granny` | 与陈执事 `chen` 同处丹房：她拣药看火，他守炉；不碰 C-11 的「药钱 / 旧方 / 炉边第三人」；与 `npc_pool` 里的柳婆婆同名不同人（未使用该 id） |

- 桥段查重：`grep` 过 `宗主/藏经阁/丹房婆婆/测灵/执尺`，与既有事件、账本 26 链、心事 135 条均无同桥段。
- 数值：功德/好感/业力、账目、物品一律没写（人物词条本身不带数值发放），只给 `combat.power`（1–16，既有 1–12，掌门按身份给 16）。

## 4. 自检原始输出

```
$ node --check src/data_people_ext.js
(无输出，退出码 0)

$ node --input-type=module -e "import * as life from './src/life.js'; console.log(Object.keys(life.PEOPLE).length, life.PEOPLE_ORDER.length)"
32 15

$ node /tmp/n06/check2.mjs          # 等价格式校验（仓库无 check-people-format.mjs）
== 键与顺序 ==
  OK   PEOPLE_EXT 4 键
  OK   PEOPLE_ORDER_EXT 4 键：zongzhu, lib_clerk, measure_elder, dan_granny
== zongzhu ==
  OK   必需字段齐全 / 没有多余字段 / scene plaza / art zongzhu.png 未占用
  OK   bio 5 段 / bio.at 0/15/35/60/85 / lines 5 档 / invite.need 60
  汉字 690（卡要求 600–900）；intro 40 字（要求 40–70）；combat.power 16
== lib_clerk ==
  OK   必需字段齐全 / 没有多余字段 / scene library / art lib_old_clerk.png 未占用
  OK   bio 5 段 / bio.at 0/15/35/60/85 / lines 5 档 / invite.need 35
  汉字 624（卡要求 600–900）；intro 42 字（要求 40–70）；combat.power 2
== measure_elder ==
  OK   必需字段齐全 / 没有多余字段 / scene plaza / art elder_measure.png 未占用
  OK   bio 5 段 / bio.at 0/15/35/60/85 / lines 5 档 / invite.need 60
  汉字 611（卡要求 600–900）；intro 43 字（要求 40–70）；combat.power 13
== dan_granny ==
  OK   必需字段齐全 / 没有多余字段 / scene alchemy / art dan_old_woman.png 未占用
  OK   bio 5 段 / bio.at 0/15/35/60/85 / lines 5 档 / invite.need 35
  汉字 609（卡要求 600–900）；intro 42 字（要求 40–70）；combat.power 2

结果：全部通过

$ node scripts/validate-content.mjs
事件 474 · 心事 135 · 账本开头 26 · 回响链 30 · 人物 32
   [WARN] EVENTS — 标题重复 2 次：「丹房起火」
   [WARN] LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔（brief 建议 ≥2）
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 ...（40 个 64）
事件种类 66，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
（事件种类每次跑在 62–66 之间波动；抽卡总数与 main 基线一致，本包没动事件池）

$ node --input-type=module -e "…dsl.roster 冒烟…"
名册场次 2 老执事/凡人 | 掌门/元婴中期
```

说明：
- `WARN 2` 是 main 本来就有的旧账（`丹房起火` 重名、med 链第一幕选项数），与本包无关。
- 大比名册冒烟只证明 `dsl` 字段能被 `dsl.roster` 正常读取（既有 24/28 人也有 `dsl`，盲厨子同样是凡人上台）；若 lead 不希望掌门被抽上擂台，删掉他的 `dsl` 一行即可。

## 5. 与上一版提交（盲厨子链）的差异

- 上一版 `dd1ca7b` 里的 `src/data_people_ext11.js`（盲厨子 5 卡链 + 5 句方言台词）**已被本 commit 删除**，分支 tip 只剩 `src/data_people_ext.js` + 本报告；那段内容仍留在 `dd1ca7b` 里，随时可取。
- **额外产出，待 W4**：盲厨子那套东西（5 张 `n06_cook_bowl_*` 链卡 + 5 句川渝台词 + 4 个导出）不在任何 W3 卡里，也没接线，建议进 W4 人物/事件排期再议；要重提时从 `dd1ca7b` 取 `src/data_people_ext11.js` 即可。

## 6. 待定

1. **称谓**：卡上写「宗主」，但 `docs/lore/world-bible-2.md` §6.1 明令「掌门，禁用 宗主」（只有 `data_early.js` L545 一处旧稿）。本包 `name` 用**掌门**，id/art 仍按卡 `zongzhu` / `zongzhu.png`。若要改回「宗主」，改 `name` 一行。
2. **combat.power 16**：既有最高 12（守剑人 / 面具客），掌门按身份给 16。若担心同行战力失衡，可降到 14。
3. **掌门要不要上大比名册**：`dsl` 是可选字段，现在给了（与 24/28 旧人一致），代价是他可能被抽成擂台对手。要避免就删他的 `dsl`。
4. **执尺长老的场景**：`plaza`（测灵石在广场，`pano.js` 写明「无人看守」，所以 60 档写他后来交了尺）；也可改 `gate`（山门测灵根），一字之差，请 lead 定。
5. **PEOPLE_ORDER 数量**：N-06 后是 32 / 15；N-07 再 +4 人 +4 序 → 36 / **19**，卡里写的「36 / 15」应是笔误，请核对。
6. **N-08 钩子**：四人目前没有账本/心事/结局交叉引用，按卡留给 N-08。

## 7. 提交

- 分支：`deliver/N-06`（基于 `origin/main` = `acc01e5`，上一个 commit `dd1ca7b`）
- 本 commit：`docs(W3 N-06): 新人物四人（掌门/老执事/执尺长老/丹房婆婆），移除 ext11 盲厨子草稿`
- 只推 `deliver/N-06`，不 force、不推 `main`、token 不落盘。
