# REPORT_N-06 · 盲厨子那一半（5 卡链 + 5 句方言台词）

> 轨道 N · W3 N-06 拆分后的「盲厨子」半边 · 只改 `src/data_people_ext11.js` + 本报告
> **状态：第一版待反馈**（五卡链已完整交出，按卡要求先交样板）
> 只做盲厨子一个人，不新增人物 / 物品 / 系统字段；链路旗标驱动，不入账。

## 给用户的三行话（请转给 lead）

- 交了：`src/data_people_ext11.js`——盲厨子（main 里是 `w_09`）5 张链卡 `n06_cook_bowl_1..5` + 5 句方言台词；`PEOPLE_EXT11` 只这一个词条，`PAIR_BONDS_ADD` 空着等 N-08。
- 自检：`node --check` 通过；自写等价校验全绿（含两条分支走完整条链）；`validate-content` ERROR 0 · WARN 2（都是旧账）；`sim-events 40` 与 main 基线一致（64.0 次/世、62 种）。
- 要 lead 定 3 件事：① id 用 `w_09` 还是坚持 `w_14`（`w_14` 在 main 是面具客）；② 方言要不要扩到 `meet`/`gift`/`invite`/`join`（现在只动 `lines` 五句）；③ 这两行接线要不要由我下次带上（本卡按红线没动 `data_people.js` / `life.js`）。

---

## 0. 先报口径对不上的四处（不藏）

| 卡里的口径 | 仓库实际（`origin/main` = acc01e5） | 我的处理 |
|---|---|---|
| 盲厨子 `w_14` | 盲厨子是 **`w_09`**；`w_14` 是**面具客**（`main` 与 `deliver/w2-N0205` 都是，已逐字段比对） | 用 `w_09`。若硬用 `w_14`，接线后 `Object.assign` 会把面具客整条覆盖掉 |
| `src/data_people_ext11.js`、`PEOPLE_EXT11`、`PAIR_BONDS_ADD` | 都不存在。people 扩展只有 `ext.js`（N-06 四新人）、`ext2.js`（N-07 四新人），`PAIR_BONDS` 是 `data_people.js` 里的对象 | 按你给的名字新建 ext11，三个导出照写，另加 `CHAIN_EXT11` 装 5 卡链（见 §1） |
| 旗标驱动 `cond` + `next` | 非账本链路里没有 `next` 字段：`next()` 是 `data_ledger*.js` 的账本 helper，用它就进账本，和「不走账本」冲突 | 用 `data_chain.js` 同款写法：上卡 `mark` 一个旗标、下卡 `cond` 读「隔了几年」，等价 next 但不落账 |
| `scripts/check-people-format.mjs` | 不存在（`scripts/` 下无 people 相关脚本） | 自写等价校验 `/tmp/n06/check.mjs`（不入库），输出见 §4 |

另外：按卡要求**没接线**。`data_people_ext11.js` 目前不被任何文件 import，所以本包**暂不生效**；接线两行写在文件头注释里：

```
data_people.js 末尾：import { PEOPLE_EXT11, PEOPLE_ORDER_EXT11 } from './data_people_ext11.js';
                      Object.assign(PEOPLE, PEOPLE_EXT11); PEOPLE_ORDER.push(...PEOPLE_ORDER_EXT11);
life.js 4583 行附近：import { CHAIN_EXT11 } from './data_people_ext11.js'; EVENTS.push(...CHAIN_EXT11);
```

## 1. 文件清单

| 文件 | 动作 | 内容 |
|---|---|---|
| `src/data_people_ext11.js` | 新增 | `PEOPLE_EXT11`（盲厨子 1 词条）、`PEOPLE_ORDER_EXT11`（空）、`PAIR_BONDS_ADD`（空）、`CHAIN_EXT11`（5 卡链） |
| `docs/handoff/REPORT_N-06.md` | 新增 | 本报告 |
| `src/data_people.js` | 未动 | 按卡要求 |
| `src/life.js` / `src/scenes.js` / 其它 | 未动 | 不碰 K-01 的四个文件、不碰剑狱线与 dist/assets/public |

人物词条是**整词条**（字段与 `data_people.js` 的 `w_09` 同构，可直接 `Object.assign`），但实际只改了 `lines` 五句；其余文字保持 main 现有版本，避免覆盖 N-05 已验收的盲厨子文本。若 lead 只想加台词，接线时只取 `lines` 覆盖即可。

## 2. 五卡结构

一件旧事：**斋堂长桌尽头那副朝墙的空碗筷**。不落账、不给物品、不加系统字段。

| # | id | 触发 | 场景 / 年龄 | 这一卡 | 选项与代价 | 留下的旗标 |
|---|---|---|---|---|---|---|
| 1 | `n06_cook_bowl_1` | 见过盲厨子（`met.w_09`）且 ≥18 岁 | plaza / 18–66 | 收摊后他摆了两副碗筷，一副朝墙；问是谁的，他不答 | ①蹲下把筷子摆正（−1 年，好感+2、功德+3）②问「还回来吗」（好感+1） | `n06_bowl_1` |
| 2 | `n06_cook_bowl_2` | `n06_bowl_1` 之后 ≥3 年 | plaza / 20–76 | 碗里添了半碗饭，筷子搁在**左边**，他摆三回滑三回 | ①替他搁稳（−1 年，好感+2、功德+4）②说「搁右边也一样」（好感−4、业+1） | `n06_bowl_2` |
| 3 | `n06_cook_bowl_3` | `n06_bowl_2` 之后 ≥4 年 | plaza / 22–80 | 他想给那人写个名字，姓忘了，只记得「左撇子，吃得快」 | ①写「无名」（功德+5、好感+2）②写「送粮的」（功德+7、好感+3）③「忘了就算了」（好感−5、业+1） | `n06_bowl_3` |
| 4 | `n06_cook_bowl_4` | `n06_bowl_3` 之后 ≥5 年 | plaza / 24–84 | 新火工把空碗收了，他没拦，只在桌面上摸那个空出来的圈 | ①追出去要回来（−1 年，功德+6、好感+3）②留在灶边陪他站着（好感+1、功德+2） | `n06_bowl_4` |
| 5 | `n06_cook_bowl_5` | `n06_bowl_4` 之后 ≥4 年 | plaza / 26–88 | 他手抖得端不住碗，托你摆两副，终于说出：山外送粮的，灶房塌那年把他拖出来，自己没出来 | ①两副都添满陪他吃完（功德+8、好感+3）②只摆一副（好感−5、业+1、功德+2） | `n06_bowl_5` |

- 两条分支都能走完整条链（§4 已验证）；每卡两/三个选项，最差分支也有代价（好感 / 业力 / 一年）。
- 数值上限：功德单卡 ≤8、业力 ±1、无灵石、无物品、无新状态字段。

## 3. 旗标清单

| 旗标 | 谁写 | 谁读 | 说明 |
|---|---|---|---|
| `n06_bowl_1` | 卡 1 两个选项都写 | 卡 2 的 `cond`（`since >= 3`） | 写在既有 `life.story.flags` 里，值是年份（与 `data_chain.js` 的 `mark` 同款） |
| `n06_bowl_2` | 卡 2 两个选项都写 | 卡 3 的 `cond`（`>= 4`） | 同上 |
| `n06_bowl_3` | 卡 3 三个选项都写 | 卡 4 的 `cond`（`>= 5`） | 同上 |
| `n06_bowl_4` | 卡 4 两个选项都写 | 卡 5 的 `cond`（`>= 4`） | 同上 |
| `n06_bowl_5` | 卡 5 两个选项都写 | 无（链到此收束） | 留给 N-08 做结局/心事钩子时读 |

- 不新造状态：只写 `story.flags`、`chronicle`（带 `npc: 'w_09'`）、好感、功德、业力。
- 不入账：文件里没有 `ledgerAdd` / `LEDGER_*` 任何引用。
- 链的入口是「见过盲厨子」，不靠随机数兜底；没见过的存档一卡都不开。

## 4. 自检原始输出

```
$ node --check src/data_people_ext11.js
(无输出，退出码 0)

$ node /tmp/n06/check.mjs
== 1. 人物词条格式 ==
  OK   PEOPLE_EXT11 只有盲厨子一个词条，key = w_09
  OK   PEOPLE_ORDER_EXT11 为空（不重复入列）
  OK   PAIR_BONDS_ADD 为空（配对留给 N-08）
  OK   字段集合与 data_people.js 的 w_09 完全一致
  OK   bio 5 段
  OK   bio at = 0/15/35/60/85
  OK   lines 五档 0..4
  OK   scene 'plaza' 合法
  OK   art 'w_blind_cook.png' 未与他人重复
  OK   combat.power = 1（main 同值 1）
  OK   与 main 的 w_09 逐字段比对：只有 lines 不同
  方言台词（5 句）：
    0: 「坐嘛。粥在左边，莫烫到。」
    1: 「今天想吃啥子？我猜你爱淡的。」
    2: 「陪我说哈儿话。锅我守到，糊不了。」
    3: 「你走路的声音我晓得。比旁人沉。」
    4: 他摸摸索索塞你一柄勺：「拿到起。饿不到。」

== 2. 五卡链结构 ==
  OK   5 张卡
  OK   id 唯一
  OK   id 未撞车：n06_cook_bowl_1
  OK   id 未撞车：n06_cook_bowl_2
  OK   id 未撞车：n06_cook_bowl_3
  OK   id 未撞车：n06_cook_bowl_4
  OK   id 未撞车：n06_cook_bowl_5
  OK   每张卡：chain/once/cond/scenes/ageMin<ageMax/≥2 选项(t,res,fx)
  旗标顺序：cond(空) → n06_bowl_1 → n06_bowl_2 → n06_bowl_3 → n06_bowl_4 → n06_bowl_5

== 3. 确定性走链 ==
  OK   选项#1 分支：五卡按序全部触发（终龄 101，好感 4，业 0）
  OK   选项#2 分支：五卡按序全部触发（终龄 101，好感 1，业 2）
  OK   未见过盲厨子以外的条件：第 1 年只开第 1 卡
  OK   没见过盲厨子：一卡都不开

== 4. 可达性（300 世 · 自动选第 1 选项） ==
  单世平均抽卡 61.0 张，终龄均值 80.0
  n06_cook_bowl_1: 300 世命中（100.0%）
  n06_cook_bowl_2: 300 世命中（100.0%）
  n06_cook_bowl_3: 300 世命中（100.0%）
  n06_cook_bowl_4: 300 世命中（100.0%）
  n06_cook_bowl_5: 300 世命中（100.0%）

结果：全部通过

$ node scripts/validate-content.mjs
   [WARN] EVENTS — 标题重复 2 次：「丹房起火」
   [WARN] LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔（brief 建议 ≥2）
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 ...（40 个 64）
事件种类 62，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40

$ node --input-type=module -e "import * as life from './src/life.js'; console.log(Object.keys(life.PEOPLE).length, life.PEOPLE_ORDER.length, life.EVENTS.length)"
28 11 474

$ node /tmp/n06/crowd.mjs        # 插链前/后，既有 c_* 链卡的出现次数
插链前：既有 c_* 链卡 0 次 / 抽卡 19200（0.00/世）
插链后：既有 c_* 链卡 0 次 / 抽卡 18300（0.00/世）；n06_* 1500 次（5.00/世）
既有链卡变化：0.0%
```

说明：
- `sim-events` 与 `validate-content` 跑的都是**未接线**的 main 基线，所以数字与 main 一致；62 种 vs N-04 报告的 63 种是随机波动（本文件没被 import，不可能影响池子）。
- 可达性与挤占是临时脚本把 `CHAIN_EXT11` 手动推进 `EVENTS` 池跑的（等价于接线后的行为），脚本在 `/tmp/n06/`，按红线不入库。
- 既有 `c_*` 链卡在朴素模拟里本来就是 0（它们的 `cond` 依赖玩家先做前置选择），所以「不挤占」这个结论只对朴素模拟成立，接进真实游玩后要看 A 轨 300 世复跑。

## 5. 与 N-04 / N-05 的差异

| 项 | 结论 |
|---|---|
| 底稿 | `origin/main` 与 `deliver/w2-N0205` 的 `w_09` **逐字段完全一致**（脚本比对为 true），所以本包以 main 现有 `w_09` 为底，不存在「两份底稿」问题 |
| 本包 vs 底稿 | 只有 `lines` 五句不同；`name/title/role/scene/art/intro/meet/bio/traits/like/hate/gift/invite/join/combat/dsl` 全部原样（脚本断言 `diff === ['lines']`） |
| 与 N-04 | N-04 改的是 `elder_03 / lv_04 / w_01 / w_04 / w_05 / w_06 / w_07` 七人，没碰 `w_09` → 词条零重叠，合并不冲突 |
| 与 N-05 | N-05 的 `w_09` 与 main 一致；本包不覆盖它的叙述，只换台词 |
| `w_14` 面具客 | 一个字没动（`main` 与 N-05 分支里 `w_14` 都是面具客） |
| 撞桥段检查 | `data_ledger_ext8.js` 的盲厨子链是「记你账上的一顿 / 灶上的火小了」；`data_mind_ext2.js` 是「汤淡了（差柴不差盐）」；`data_people.js` 的 bio 是「火候 / 记口味 / 夜半留粥 / 人祸弄瞎 / 传勺」。本链换到**空碗筷 / 左手筷 / 没回来的人 / 名字忘了**，不写欠饭、不写汤的咸淡、不写掌勺传承、不重复「听声辨位」 |

## 6. 待定

1. **id**：`w_09`（本包）还是 `w_14`？后者会覆盖面具客，建议维持 `w_09`。
2. **方言范围**：现在只改 `lines` 五句（川渝白话：啥子 / 莫 / 哈儿 / 晓得 / 拿到起）。`meet`、`gift`、`invite`、`join` 还是普通话，读起来会有口音跳变——要不要一起改？我按「只加 5 句」的红线没越界。
3. **接线**：`data_people.js` + `life.js` 两行要不要我下一版带上（本卡明确不动这两个文件）。
4. **链位占用**：链卡每 3 年 1 个位、每世最多 6 个；本链接进去后 300 世里 5 张 100% 出齐（5.0 张/世），会吃掉 18–34 岁的大部分链位。朴素模拟里既有 `c_*` 链本来就是 0，所以测不出挤占；要不要把第 2–5 卡的 `cond` 加个上限窗口（如 `since <= 8`）来让位，请 lead 定。
5. **口音接受度**：川渝味是我按「方言」选的，若想换成北方/关中口音，五句可直接替换。
6. **N-08 钩子**：`n06_bowl_5` 已留好，可接结局判词或一条心事；本卡按红线没加 keepsake、没进账本。

## 7. 提交

- 分支：`deliver/N-06`（基于 `origin/main` = `acc01e5`）
- commit：`docs(W3 N-06): 盲厨子五卡链 + 五句方言台词（ext11 · 第一版待反馈）`，2 files changed, 423 insertions(+)（hash 见分支 `deliver/N-06`）
- 只推 `deliver/N-06`，不推 `main`、不 force、token 不落盘。
