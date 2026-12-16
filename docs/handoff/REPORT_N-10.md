# REPORT_N-10 · 旧人深化 3 人（卖符的人 / 赵阈 / 陈执事）

## 给用户的三行话（请用户转给 lead）
- 交了：`deliver/N-10`，`src/data_people_over2.js` 填 3 人（`fu` / `zhao` / `chen`），每人 `bioExtra` 2 段 + `lines` 2/3/4 + 1 处 `invite` 或 `combat` 深化；0/1 档未动。
- 自检：`node --check` 过；`validate-content` ERROR 0 / **WARN 8**（基线 2 + `bioExtra` 结构规则 6，见 §5.1）；`test-ledger` 222 PASS；`sim-events 40` 年均 0.80 / 64 次。
- 想请 lead 定：`bioExtra` 的 5 段硬规则是否放行（与 N-09 同一条）；另有四处小口径见 §5.2–5.5。

> 轨道 N · W4 N-10 · 分支 `deliver/N-10`（base `origin/main` = `432bc85`）
> 只改 `src/data_people_over2.js`；`data_people.js`、`life.js`、`scenes.js`、`data_people_over.js` 及其它 over/ext 文件、`dist/`、发布脚本均未碰。

## 0. 结论

`PEOPLE_OVER2` 从空对象填成 3 人：每人 `bioExtra` 2 段（at 45 / 70）、`lines` 只给 2/3/4 三档，再各加 1 处深化（卖符的人 `invite`，赵阈 `invite`，陈执事 `combat`）。`node --check` 过；`validate-content` 人物段 PASS、**ERROR 0**；`test-ledger` 222 PASS；`sim-events 40` 与基线同为年均 0.80 / 64 次。

**WARN 是 8 不是 2，和 N-09 同因。** 基线 2 条旧账未动（`丹房起火` 重名、`med` 第一幕挂账选项数），多出的 6 条全部来自 `validate-content.mjs:268/271` 的「`bio` 必须恰好 5 段、`at` 必须正好 0/15/35/60/85」。`bioExtra` 的定义就是追加，3 人 × 2 段 = 6 条 WARN。按「只写本卡文件」的边界，我没有改校验器，也没有为压 WARN 去删数据，等 lead 放行。

## 1. 交付面

| 文件 | 本卡改动 |
|---|---|
| `src/data_people_over2.js` | `PEOPLE_OVER2` 填 3 人（`fu` / `zhao` / `chen`），只有 `bioExtra` / `lines` / `invite` / `combat` 四类字段 |
| `docs/handoff/REPORT_N-10.md` | 本报告 |

- 不新增人物、不新增 id，`PEOPLE` 仍 40 人、`PEOPLE_ORDER` 仍 23 人。
- 未改 `name/title/role/scene/art/intro/meet/traits/like/hate/gift/join/dsl`。
- `lines` 只给 2/3/4 三档；合并后三人 `lines` 键仍为 `01234`，`lines[0]`、`lines[1]` 与原句逐字一致（见 §4）。
- `combat` 只重写陈执事的 `atk/win/cover`，`role`（护）与 `power`（6）沿用原值，不碰数值平衡。
- `invite.need` 未改：卖符的人 35、赵阈 60，只换 `accept/refuse` 文案。

## 2. 每人补了什么

### 2.1 卖符的人 `fu`

`bioExtra`（合并后 bio 顺序 0/15/35/**45**/60/**70**/85）：

- `45`：手抖那年他把笔杆缠粗了一圈，旧布条一圈压一圈。画到一半停下来，把纸翻个面推给你：「你来。我看着。」
- `70`：后来他不支摊了，坐在石阶最下一级，见人路过就递笔。画完的他压在脚边一块石头底下，起风也不去管。

`lines`：

- `2`：「钱我收了没处花。你真过意不去，下回带刀纸来。」
- `3`：「我这摊子不是卖符的。是找个由头，看人画一张。」
- `4`：他把手覆在你手背上，隔着你的手描了半笔，说：「这一笔，替我记着。」

`invite`（`need` 仍 35）：

- `accept`：「摊子收了。你走前头——符纸怕风，我压着。」
- `refuse`：「今儿约了人画一张。人没来，我再等等。」

避开的东西：不写赊账本、不重开「谁还欠着」（`mx_fu_tally` / `fuzhang`）；不写山道口的假符（`mx2_fu_fake`）；不把「不收钱」改成收费；不重复「夹进旧册」（原 bio 35）、「送出去就不算账」（原 bio 60）、「半截炭笔」（原 bio 85）。45 段接 `mx_fu_last` 的「手抖了」往下写，70 段写收摊前后的日常。

### 2.2 赵阈 `zhao`

`bioExtra`（0/15/35/**45**/60/**70**/85）：

- `45`：管事牌子挂在他门上，他出门总把牌子翻过去。有人来问事，他先听人把话说完，自己半天才应一句。
- `70`：有个新入门的后生学他压低声音说话。他没纠正，只让人把腰挺直：「话低，腰不能低。」

`lines`：

- `2`：「……听见没有。北边，有人在练剑。」
- `3`：「师父的骨殖，是我背下山的。路上没歇。」
- `4`：他把手里的东西换到另一只手，空出靠你这边：「走一段？」——没等你答，先迈了半步。

`invite`（`need` 仍 60，保持低需求口气）：

- `accept`：「……好。你别走太快。」
- `refuse`：「我一个人去惯了。……你先回。」

避开的东西：不写抄名、守碑、替喊名（`mx_zhao_night` / `mx_zhao_erase` / `mx2_zhao_call` / `zhaoste` 已占）；不重复「七个名字」（原 bio 35、`laozu|zhao` 的七名）；不重复「对折的纸」（原 bio 85、原 line 4）。45 段写他管事后的别扭，70 段写后进门的人；`lines[3]` 的师父骨殖接 `lg_shicheng_open`（让听讲位子、送骨殖下山），但只写「背下山、路上没歇」，不写师父姓名与死因。

### 2.3 陈执事 `chen`

`bioExtra`（0/15/35/**45**/60/**70**/85）：

- `45`：新来的药童他从不教口诀，只让人守在炉边听。火声不对，他抬手往炉门上一按，谁也不许添柴。
- `70`：调去后山以后，他隔些日子下山一趟，不进丹房，只在门口站一会儿，问一句炉子怎么样，就走。

`lines`：

- `2`：「手伸出来。」他把你手背翻过来看了看，「没起泡。还行。」
- `3`：「火大了能压，人急了压不住。你急什么，我看得出来。」
- `4`：他添完最后一根柴，把火钳递到你手里，自己退开半步：「这炉，你看。」

`combat`（role `护` / power `6` 未变）：

- `atk`：陈执事抓了把炉灰撒过去，趁对面闭眼，把你往门边推
- `win`：「灰迷眼，比刀管用。」他拍了拍手上的灰。
- `cover`：陈执事掀起炉盖挡在你前头，铁盖烫得他缩了下手

避开的东西：不写「一年三百炉」、不写留丹（`med` 已占）；不重写旧账与药债（`med` / `fuxu`）；不重复「炉边别站太近」（原 line 0）、「水自己倒，茶没有」（原 line 2）、「火先小后大，人也一样」（原 bio 85）。45 段写带新药童，70 段按 S-18 的方向写「调往后的新关系」，不把他写成井或旧炉的唯一知情者。

### 2.4 三人语气区分（自检口径）

- 卖符的人：话多、绕、拿摊子当由头；句子短但带小算盘，动作在笔和纸上，情绪落在「等人来画」。
- 赵阈：省字、低声、答半句；动作是让位置、换手、迈半步，情绪不外露。
- 陈执事：寡言、命令句、不解释；动作全在炉门、炉灰、火钳、炉盖上，关心也包在「没起泡。还行」里。

## 3. 引用与冲突核对

| 类型 | 引用 | 仓库落点 | 结果 |
|---|---|---|---|
| 心事 | `mx_fu_last`（手抖了、照笔意补符） | `src/data_mind_ext.js` 234 | 存在，45 段据此往下写 |
| 心事 | `mx_fu_tally`（赊账本） | `src/data_mind_ext.js` 219 | 存在，本卡刻意避开 |
| 心事 | `mx2_fu_fake`（别人的假符） | `src/data_mind_ext2.js` 16 | 存在，本卡未复述 |
| 账本 | `fuzhang`（一叠赊条） | `src/data_ledger_ext5.js` 101 | 存在，本卡未开新赊账 |
| 账本 | `shicheng`（让听讲位、送师父骨殖） | `src/data_ledger_ext4.js` 42 | 存在，`lines[3]` 据此 |
| 心事 | `mx_zhao_night` / `mx_zhao_erase`（守碑、抄名） | `src/data_mind_ext.js` 255 / 270 | 存在，本卡避开 |
| 心事 | `mx2_zhao_call`（替他喊名） | `src/data_mind_ext2.js` 31 | 存在，本卡避开 |
| 双人 | `laozu|zhao`（七个名字） | `data_people.js` `PAIR_BONDS` 926 | 未改动，本卡未抢七名场景 |
| 账本 | `fuxu`（每年下山送钱） | `src/data_ledger_ext9.js` 43 | 存在，本卡未复述吴家 |
| 心事 | `mx_chen_ash` / `mx_chen_lid`（后山炉灰、炉盖） | `src/data_mind_ext.js` 17 / 32 | 存在，70 段只写调往后山后的近况，不重复炉灰与炉盖交付 |
| 双人 | `chen|xiao`、`chen|jiangyi` | `data_people.js` `PAIR_BONDS` 916 / 979 | 未改动，台词未与小满抢丹房同一动作 |

- 跨人物查重：三人新增 `lines` 9 句 + `bioExtra` 6 段，与其余 37 人全部 `lines` / `bio` 逐字比对，**0 重复**（临时脚本 `/tmp/n10check.mjs`，未入库）。
- 与本人原文查重：三人新 `lines` 与原 2/3/4 档无整句重合；`bioExtra` 六段与本人原 5 段无整句重合。
- 合并后实测：`fu/zhao/chen` 均 `bio` 7 段（at 0/15/35/45/60/70/85）、`lines` 键 `01234`，`lines[0]`、`lines[1]` 仍是原句。

## 4. 自检原始输出

```
$ node --check src/data_people_over2.js
（无输出，退出码 0）

$ node scripts/validate-content.mjs
================================================================
灵墟 · 内容统一校验（K-03）
================================================================
事件 550 · 心事 183 · 账本开头 34 · 回响链 38 · 人物 40

-- 1. 事件卡 EVENTS --
   [PASS] 550 项 · id 唯一 550 / 标题重复 1 · 错误 0 · 提示 1
-- 2. 心事 MINDS --
   [PASS] 183 项 · id 唯一 183 · 错误 0 · 提示 0
-- 3. 人物 PEOPLE --
   [PASS] 40 项 · PEOPLE_ORDER 23 人 / NPCS 11 人 · 错误 0 · 提示 6
-- 4. 因果链 · 结构 --
   [PASS] 38 项 · 开头 34 张 / 回响 38 链 · three-act 29 · legacy-single 4 · branched 5 · 错误 0 · 提示 1
-- 5. 因果链 · 运行时闭合 --
   [PASS] 34 项 · 模拟 34 条 / 57 个开头选项 · 错误 0 · 提示 0
-- 6. 扩展包接线 / id 前缀 --
   [PASS] 52 项 · ext 开头 26 / ext 链 26 · 错误 0 · 提示 0
-- 7. 数值阈值 / log 类型 --
   [PASS] 1741 项 · 扫描 1741 个 fx · 硬上限 {"favor":20,"merit":30,"lingshi":100,"spendLingshi":100,"span":5,"trib":0.1,"intent":10,"wu":5} · 错误 0 · 提示 0

-- 问题明细 --
   [WARN] EVENTS — 标题重复 2 次：「丹房起火」
   [WARN] PEOPLE:chen — bio 应为 5 段（现 7 段）
   [WARN] PEOPLE:chen — bio.at 应为 0/15/35/60/85（现 0/15/35/45/60/70/85）
   [WARN] PEOPLE:fu — bio 应为 5 段（现 7 段）
   [WARN] PEOPLE:fu — bio.at 应为 0/15/35/60/85（现 0/15/35/45/60/70/85）
   [WARN] PEOPLE:zhao — bio 应为 5 段（现 7 段）
   [WARN] PEOPLE:zhao — bio.at 应为 0/15/35/60/85（现 0/15/35/45/60/70/85）
   [WARN] LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔（brief 建议 ≥2）
汇总：ERROR 0 · WARN 8
全绿：内容校验通过（退出码 0）

$ node scripts/test-ledger.mjs
PASS L15 情转手后 who=青梧 · got=qingwu want=qingwu
PASS L15b 转手不算清账 · got=0 want=0

===== 222 PASS / 0 FAIL =====

$ node scripts/sim-events.mjs 40
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 78，最多：o_pick×480 goal_pick×480 mt_calamity×360 q2_57_bigmeet2×40 s07_stele×40 q2_59_duel×40

$ node /tmp/n10check.mjs
fu | bio 7 | lines 01234 | invite 35 | combat 援/5
zhao | bio 7 | lines 01234 | invite 60 | combat 援/8
chen | bio 7 | lines 01234 | invite 35 | combat 护/6
跨人物重复 = 0
fu lines0= 「画一张看看？不收钱。」 | lines1= 「歪是歪，气是通的。」
zhao lines0= 「……碑还在么。」 | lines1= 「旧册子，你翻过没有。」
chen lines0= 「炉边别站太近。」 | lines1= 「筐里的药我数过。少两株
```

说明：
- `WARN` 前 2 条是 main 上的旧账，与本卡无关；后 6 条见 §5.1。
- `sim-events` 的「事件种类」在未改动基线上也会随采样在 77–80 间浮动（未播种），年均 0.80、每世 64 次稳定不变。本卡只改人物文本，不参与事件池。

## 5. 待 lead 定

1. **`bioExtra` 与人物校验规则冲突（主要一条，与 N-09 同因）**：`scripts/validate-content.mjs:268` 要求 `bio.length === 5`，`:271` 要求 `at` 严格为 `0/15/35/60/85`；`bioExtra` 的定义就是追加，本卡 3 人 × 2 段 = 6 条 WARN，合计 WARN 8。建议 lead 改一处：`p.bio.length < 5` 时才 WARN（5–7 段放行）；`at` 改为「必须包含 0/15/35/60/85 且严格递增」。改完本卡可直接到 WARN 2。若维持现状，本卡按 WARN 8 验收；我没有为压 WARN 改数据或校验器。
2. **`bioExtra` 的 `at` 口径**：本卡沿用 N-09，按亲疏阈值取 45 / 70，不按角色年龄理解；两段文本本身不依赖「岁数」。
3. **陈执事 70 段与 85 段的阅读顺序**：70 段写「调去后山以后」，85 段原文写「调去后山那天」。按 `bio.at` 升序解锁，玩家会先看到后山近况、再看到调走那天，属倒叙收束。若 lead 要求严格顺叙，可把 70 段改成调走前带徒的一件小事，我再改。
4. **卖符的人 70 段「不支摊了」与原 85 段「摊子后来没了」**：70 段写他不支摊、仍坐在石阶递笔；85 段写摊子没了、只剩半截炭笔。两句可并存（先不支摊、后摊子彻底没了），但若 lead 觉得 70 已收摊太早，可改成「收摊一年比一年早」，不动原 85。
5. **赵阈 70 段的「后生」**：只是无名后辈，不新增 id、不进 `PEOPLE`；如果 lead 不希望人物线里出现未登记的新关系，这一句可以删掉，换成他独自管事的一句。

## 6. 提交

- 分支：`deliver/N-10`（`git switch -C deliver/N-10 origin/main`，base `432bc85`）
- 改动：`src/data_people_over2.js`、`docs/handoff/REPORT_N-10.md`
- 只推 `deliver/N-10`，不推 `main`、不 force。
