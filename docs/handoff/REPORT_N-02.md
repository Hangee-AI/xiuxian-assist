# REPORT_N-02 · 人物文本（陈执事 / 沈三 / 卖符的人 / 绛衣）

> 轨道 N · 第 2 卡 · 只改 `src/data_people.js` 这 4 个词条（串行：先 `chen` 样本，后 3 人）
> 状态：**样本第一版待反馈**（`chen` 已标；其余 3 人按同一手感做完了，lead 若改方向，我按反馈回炉这 4 人）

## 给用户的三行话（请用户转给 lead）
- 交了：`src/data_people.js` 的 `chen`、`shen`、`fu`、`jiangyi` 四个词条，主线是「账」——陈执事的账本、沈三的借还、卖符的「送出去就不算账」、绛衣的「你欠我一条命」。
- 自检：`node --check src/data_people.js` 通过；`node out/N-02/check-people.mjs chen shen fu jiangyi` 全绿；`node scripts/sim-events.mjs 40` 正常（64 次/世、63 种）。
- 想请 lead 定：`fu.meet` 里有一个「仿佛」（红线词），但 `meet` 不在可改范围，我没动；要不要我下一轮连 `meet` 一起洗（见 §5）。

## 1. 人物清单
| id | 人物 | 场景 | 状态 | 改动字段 |
|---|---|---|---|---|
| chen | 陈执事 | alchemy | 样本，第一版 | intro / bio×5 / lines×5 / gift / invite / join / combat(atk,cover) |
| shen | 沈三 | plaza | 第二版 | 同上 |
| fu | 卖符的人 | library | 第二版 | 同上 |
| jiangyi | 绛衣 | realm | 第二版 | 同上 |

未动：`name / title / role / scene / art / like / hate / meet / dsl / invite.need / combat.role / combat.power`（脚本逐项与 `git HEAD` 比对）。

## 2. 逐人说明

**chen 陈执事**
他的「账」不是钱，是记性。炉台下那本账本，头一页记的是四十年前的事；最后一页，是调去后山时留空的——没要人还，也没销账，只是不写了。小传五段按「火 → 炸炉 → 小满夜里咳 → 账我记着 → 后山留空页」排，避开心事 `chen_herb/brew/pill/last/after` 的原句，只接尾巴。台词四档都往账上靠：1 档他连筐里少两株都数得出来；3 档那句「账上有一笔记一笔，别学我」，是他唯一一次说自己这四十年过得不对；4 档不讲话，把写你名字那页翻出来又收回去——收回去才是他。删掉了旧 bio「他说自己没有徒弟」：`lg_med` 回响里他已经用账本认了这一炉，再自称无徒会打架。

**shen 沈三**
「借」和「还」是他的骨头。剑不出鞘，是因为还没到要还的时候；他连收个礼都要说一句「这个我记下了」。旧 3 档是「我搬内门了」（心事 `shen_farewell` 已经说满），我换成「人情最难还，我记性又不好，只好都记着」——这是他在 `lend` 里借六块灵石那件事的底色。`gift.hate` 改成「我欠你的，我自己还」：他不肯用一样东西抵人情，这跟 `swordlend` 里白棠那种「不肯欠」是两种人，不撞。`combat.atk` 点明「剑还没出鞘」，跟他那柄剑对上。

**fu 卖符的人**
他是四个人里唯一把账当场销掉的人：送出去就不算账。小传按「画歪也算 → 血调的朱砂 → 气是通的 → 送出去 → 摊子没了」走，80 岁那段保留原句（那半截炭笔是全篇最好的东西，不动）。台词只做细：1 档补一句他递笔是笔头朝你的，4 档把「先推笔」这个动作留给他——话多的人，最要紧的一句反而用动作说。跟 `pair_charm`（卖符的 × 裴七）不抢：那边争的是「借不借」，这边只谈「送」。

**jiangyi 绛衣**
她的话永远只说一半，写多了就假。这一版只加了三处动作：收东西不道谢、把玉收进袖子说「不找了」、85 档「一冷一温，握久了分不出来」。`combat.cover` 改成「把你往门后一推，自己没躲」——她那种护，是不解释的。`join` 加一句「走错了我不管」，把门边那点散漫留住。

## 3. 自检原始输出

```
$ node --check src/data_people.js
（无输出，退出码 0）

$ node out/N-02/check-people.mjs chen shen fu jiangyi
== PEOPLE 键集合/顺序 ==
  人数 28（基线 28）
  OK 键集合与顺序未变
  OK PEOPLE_ORDER 未变
== chen ==
  字数（去标点/字段名，近似）529
  bio@0 他添柴不用眼睛看，听火声就知道该添几根。账本压在炉台下，头一页是四十年前的。
== shen ==
  字数（去标点/字段名，近似）464
  bio@0 广场石栏他坐惯了，位置总留半边给人。剑横在膝上，从来不出鞘。
== fu ==
  字数（去标点/字段名，近似）424
  bio@0 「画歪了也算。」这是他开口的第一句。他递笔是笔头朝你的。
== jiangyi ==
  字数（去标点/字段名，近似）409
  bio@0 她要一件秘境里带出来的旧东西，没说做什么。给了她就收着，连谢也没有。

结果：全部通过

$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 ...（40 个 64）
事件种类 63，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```

## 4. 与既有内容的对照（读过的文件/冲突检查）
- 读了 `data_mind.js`：`chen_herb/brew/pill/last/after`、`shen_plaza/break/farewell/letter/down`、`fu_charm/blood/last/half`、`jiangyi_tally/jade/last/seal`、`pair_stove`、`pair_charm`。
- 读了 `data_ledger.js`：`lg_med_open` + `med`、`lg_lend_open` + `lend`、`lg_swordlend_open`、`lg_herbhelp_open`、`lg_jiangdan_open` + `jiangdan`。
- 读 `data_people.js` 的 `PAIR_BONDS`：`chen|jiangyi`（不问来处）、`chen|xiao`（旧炉边）、`fu|peiqi`（一张符的账），新写的话没有跟这几条的 `note/lines` 撞。
- 刻意避开：不再让陈执事说「我没有徒弟」；不再让沈三在闲聊里报「我搬内门了」（交给心事）；卖符的不再重复「这一摊从不收钱」两次以上（只在 60 档和小传各一次）。

## 5. 待 lead 定 / 风险
1. **`fu.meet` 有「仿佛」**（原文：「仿佛你早欠他一张」）。这是红线词，但 `meet` 在「不许动」清单里，我没碰。若要洗，建议改成「像你早欠他一张」，一字之差。
2. `chen.gift.hate` 写成「账本没动」（他不记你这一笔），偏含蓄；嫌隐晦可换成明说一句。
3. `shen.lines[3]` 我替掉了原来那句「我搬内门了」——心事里已经有了。若 lead 认为闲聊也该保留进度感，我换回来。
4. 四人合起来改了约 1,800 字（脚本逐人近似字数 529/464/424/409），在「每人 300–600 字」区间内偏中。

## 6. 下一轮建议（可选）
- N-03 沿用这套：小满落「我不识几个字，可你哪回病了我记得」，裴七落「欠谁的倒记得」，白棠落「不肯欠」（跟沈三的「记着还」做一个对照），青梧落「够了就好」。

## 7. 交付分支说明（本卡已改为 push 分支交付）

- 分支：`deliver/w2-N0205`（基于 `origin/main` = 0c74825），本卡改动只落在 `src/data_people.js` 以下词条：chen, shen, fu, jiangyi。
- 本卡改的 id 共 4 个；N-01 的 6 人（`nvzi / laozu / zhao / lv_02 / w_08 / w_03`）保持 `origin/main` 原样，一字未动（已用脚本逐词条 JSON 比对确认）。
- 与 `deliver/w1-NS01`（N-01 那 6 人 + S-01 的 `data_fate.js`/`data_chapters.js`）**同改 `src/data_people.js`**。合并顺序建议：先合 `deliver/w1-NS01`，再合 `deliver/w2-N0205`——两边的词条 id 集合不重叠（一边 6 人、一边 22 人），后合的一方若冲突，按词条整块取「改过的那版」即可，不会互相覆盖。**待 lead 定**：若 lead 先合本分支，N-01 那 6 人应仍取 `deliver/w1-NS01` 的版本，不要用本分支的（本分支里他们是 main 原样）。
- 交付文件：`src/data_people.js`（完整文件）+ 本报告 `docs/handoff/REPORT_N-02.md`；zip 不再作为交付通道。
