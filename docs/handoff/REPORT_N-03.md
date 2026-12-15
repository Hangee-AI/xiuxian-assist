# REPORT_N-03 · 人物文本（小满 / 裴七 / 白棠 / 青梧）

> 轨道 N · 第 3 卡 · 只改 `src/data_people.js` 这 4 个词条（串行：先 `xiao` 样本，后 3 人）
> 状态：**样本第一版待反馈**（`xiao` 已标；其余 3 人同一手感做完了）

## 给用户的三行话（请用户转给 lead）
- 交了：`src/data_people.js` 的 `xiao`、`peiqi`、`baitang`、`qingwu`；主线是「记得」——小满记你哪回病了，裴七记欠谁的，白棠不肯欠，青梧「够了就好」。
- 自检：`node --check src/data_people.js` 通过；`node out/N-03/check-people.mjs xiao peiqi baitang qingwu` 全绿；`node scripts/sim-events.mjs 40` 正常（64 次/世、65 种）。
- 想请 lead 定：`baitang.lines[4]` 我给了她一句关于「鞘上那道裂」的旧事，等于在闲聊里加了一条小设定；若嫌越界，可退回纯动作（见 §5）。

## 1. 人物清单
| id | 人物 | 场景 | 状态 | 改动字段 |
|---|---|---|---|---|
| xiao | 小满 | forest | 样本，第一版 | intro / bio×5 / lines×5 / gift / invite / join / combat(atk,cover) |
| peiqi | 裴七 | forest | 第二版 | 同上 |
| baitang | 白棠 | plaza | 第二版 | 同上 |
| qingwu | 青梧 | map | 第二版 | 同上 |

未动：`name / title / role / scene / art / like / hate / meet / dsl / invite.need / combat.role / combat.power`（脚本逐项与 `git HEAD` 比对）。

## 2. 逐人说明

**xiao 小满**
她的「账」跟别人反过来：不是她欠谁，是她记着谁。所以 3 档写「我不识几个字。可你哪回病了，我记得」——她连药名都记不全，记人却记得住。小传五段全用她自己的东西：新换的筐绳打了个死结（手笨但有主意）、每株药的位置是摔出来的、糊了炉笑完蹲下去刮锅底、采满一筐回来走得比去时慢（背着沉，舍不得放下）。`lg_save` 里她讲「别告诉执事」，这一版不去重复，只在 85 档留那株最矮的草。

**peiqi 裴七**
他的「账」是硬账：借一张还两张，多的一张是利钱。3 档把原来那句「上回那一夜，我没忘」换成「我这人记性差。欠谁的，倒记得」——同一件事，但落在他这个人身上，也更像他会说的话。4 档补一个动作：馒头掰一半给你，另一半又掰小了点（他自己那块更小）。`join/combat` 都不动他的扁担，那是他跟了八年的东西（`dsl` 里写着）。

**baitang 白棠**
她跟沈三是两面镜子：沈三「记着还」，她「不肯欠」。小传补两处实物——收剑慢半拍、鞘上旧裂用铜丝缠了；去剑冢绕两趟才找着，跟她「不肯问人」对上。4 档让她说那句「鞘上那道裂，是替我师姐挡的」：她话少，能说出口的只有剑上的事。这句跟 `baitang_sword`（陪她去剑冢）不撞，心事里她只烧符、不说话。

**qingwu 青梧**
全篇只守一个词：够。小传把「够了就好」落到具体的东西上——半篮、湿手洗不掉的药味、走了三天回来鞋是干的（她根本没走到海边，也没打算走到）。3 档留了半句白：「……你要赶路就算了。」她总是先替别人留退路。`combat` 补「撒了自己一手」「篮子扣在地上」：她打架是会添乱的，这才像她。

## 3. 自检原始输出

```
$ node --check src/data_people.js
（无输出，退出码 0）

$ node out/N-03/check-people.mjs xiao peiqi baitang qingwu
== PEOPLE 键集合/顺序 ==
  人数 28（基线 28）
  OK 键集合与顺序未变
  OK PEOPLE_ORDER 未变
== xiao ==
  字数（去标点/字段名，近似）416
  bio@0 她把空筐藏在身后，说今天雾太大。筐绳是新换的，打了个死结。
== peiqi ==
  字数（去标点/字段名，近似）401
  bio@0 他要下山，托你替他守一夜林子，天亮就回来。火堆他先拨小了，说省柴。
== baitang ==
  字数（去标点/字段名，近似）375
  bio@0 她收剑总比对手慢半拍，像在等什么。剑鞘上有一道旧裂，用铜丝缠了。
== qingwu ==
  字数（去标点/字段名，近似）420
  bio@0 篮子里永远是半满，说「够了就好」。多了她拿不动，也不肯让人帮。

结果：全部通过
```

## 4. 与既有内容的对照（读过的文件/冲突检查）
- 心事：`xiao_herb/brew/last/name`、`peiqi_night/charm/last/border`、`baitang_duel/sword/last/after`、`qingwu_basket/sea/last/shore`、`pair_stove`、`pair_charm`、`pair_names`。
- 账本：`lg_save_open`（雾林背她出来）、`lg_night_open`（守一夜）、`lg_grudge_open`（剑冢外堵人）、`lg_swordlend_open`（借剑三天）、`lg_herbhelp_open`（空篮子/妹妹发热）。
- `PAIR_BONDS`：`baitang|shen`（看比剑的）、`baitang|nvzi`（剑冢那块碑）、`qingwu|xiao`（半篮药）、`fu|peiqi`（一张符的账）——新写的没有跟这几条撞。
- 刻意避开：小满不再讲「别告诉执事」；裴七不再在闲聊里复述守夜；白棠的剑冢心事只留「不肯问路」，不重复烧符那一幕；青梧不提「海」的具体经过（留给心事 `qingwu_sea`）。

## 5. 待 lead 定 / 风险
1. `baitang.lines[4]` 加了「鞘上那道裂是替我师姐挡的」——等于给剑鞘补一条小设定。若 lead 想把这类设定只留在心事/账本里，我改回纯动作。
2. `xiao.lines[3]` 用了「我不识几个字」，跟 `xiao_name`（药圃木牌不会写）一致；若后续有她识字的桥段，这句要改。
3. 四人改动约 1,600 字（416/401/375/420），都落在 300–600 区间内偏中下。

## 6. 下一轮建议（可选）
- N-04 是 7 个配角（执法长老、师叔、小弟子、农妇、落魄散修、说书人、魔道女子）。配角的门槛是「能记住」而不是「写满」，我打算每人只抓一件具体的事（戒尺搁在哪、扫帚、糖纸、半块饼、残册缺三页、醒木、铃铛），台词不超过四句重写。

## 7. 交付分支说明（本卡已改为 push 分支交付）

- 分支：`deliver/w2-N0205`（基于 `origin/main` = 0c74825），本卡改动只落在 `src/data_people.js` 以下词条：xiao, peiqi, baitang, qingwu。
- 本卡改的 id 共 4 个；N-01 的 6 人（`nvzi / laozu / zhao / lv_02 / w_08 / w_03`）保持 `origin/main` 原样，一字未动（已用脚本逐词条 JSON 比对确认）。
- 与 `deliver/w1-NS01`（N-01 那 6 人 + S-01 的 `data_fate.js`/`data_chapters.js`）**同改 `src/data_people.js`**。合并顺序建议：先合 `deliver/w1-NS01`，再合 `deliver/w2-N0205`——两边的词条 id 集合不重叠（一边 6 人、一边 22 人），后合的一方若冲突，按词条整块取「改过的那版」即可，不会互相覆盖。**待 lead 定**：若 lead 先合本分支，N-01 那 6 人应仍取 `deliver/w1-NS01` 的版本，不要用本分支的（本分支里他们是 main 原样）。
- 交付文件：`src/data_people.js`（完整文件）+ 本报告 `docs/handoff/REPORT_N-03.md`；zip 不再作为交付通道。
