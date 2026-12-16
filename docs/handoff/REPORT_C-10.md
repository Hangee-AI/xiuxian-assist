# REPORT_C-10 · C-10 账本链（赵阈 zhao · 一条三幕链）

> **状态：第一版待反馈**（按 W3 要求先交样板：1 条完整三幕链；等 lead 反馈后再动 C-11）
> 文件：`src/data_ledger_ext10.js`（只改这一个）+ 本报告。`data_ledger.js`、`life.js`、`scenes.js` 均未动。
> 分支：`deliver/C-10`；commit：见文末 §7。

## 给用户的三行话（请转给 lead）
- 交了：赵阈 `zhao` 的一条三幕链 **dingming（补额签 → 名册上那一行 → 四块灵石）**，主题是「内门补额 / 替人顶过 / 师门旧账」，只写叙事，不新增系统字段、人物、物品。
- 自检：`node --check` 通过；`validate-content` **ERROR 0**（WARN 2 为既有 med/丹房卡，与本链无关）；`sim-events 40` 不崩；临时枚举脚本 10/10 通过。
- 请 lead 定：① 链名 `dingming`；② 「赵阈师父当年确实收了二十块灵石，作保只是说法」这条新增身世；③ 开头第 2 项（只交罚、不认请托）不记账、不开链，是否可接受。

## 1. 条数与链清单
| 项 | 值 |
|---|---|
| 新增链 | 1 条（3 卡：开头 + 两幕回响） |
| chain | `dingming` |
| 开头卡 id | `lg_dingming_open` |
| 账 id | `lg_dingming_zhao` → `lg_dingming_zhao_2` |
| 场景 / 年龄 | `plaza, library, gate` / 22–26 岁 |
| 账 kind / due | `favor` / 开链 +3 年；第二笔 +3 年 |
| 选项数 | 开头 3 / 第一幕 3 / 第二幕 3 |

## 2. 逐链说明

### dingming（赵阈）
现有赵阈内容里，`shicheng` 写「让出的听讲位子 + 竹牌 + 师父的孙子」，心事线写「碑、磨掉的名字、抄旧册」，`d_zhao_sash` 写剑穗，主线写册子。这条链全部绕开，只碰**执事房的名册与作保单**。

开头：执事房外贴一张补额签，今年内门补一人，条件是「名册干净，保人师门没有旧账」。赵阈为一个外门孩子开口：孩子前年替人应了一次岁考，名册上记了「冒名」，执事房要问出是谁让他去的——问出来就除名。赵阈不能自己去说，因为一开口，他师门那张旧作保单就会被翻出来。他要你认下「请托代考」，把孩子的名册腾干净。

第一幕：三年后复核旧册。孩子站在门边，先看赵阈一眼。你可以把话接过来再认一遍、让孩子自己说、或者说再等一年（延期）。第二幕：执事房清旧册，翻出赵阈师父当年的作保单——替人作保，人跑了，二十块灵石。赵阈说实话：作保是给外人看的说法，钱他师父收了；他每年还两块，背面画了八道，还剩四块。他给你两条路：把你的名字从具结上划掉、换上他自己的（他会因此丢掉内门的位置），或者由你把最后四块补上；也可以两张纸一起烧了，让名册上那一份继续挂着。

玩家会记住的一句：**「这样我师父那张纸，就只欠一笔了。」**

| 位置 | 选项 | 代价 / 收益 | 记账 / 挂第二笔 |
|---|---|---|---|
| 开头 1 | 认下，签具结（−4 灵石） | 灵石 −4，好感 +12，功德 +10 | 记 `lg_dingming_zhao`（favor，due +3） |
| 开头 2 | 不认，只把罚交足（−4 灵石） | 灵石 −4，好感 +8，功德 +6；孩子留小过 | 不记账、不开链（一次性结果） |
| 开头 3 | 把纸推回去 | 好感 −6 | 不记账；拒绝有代价 |
| 第一幕 1 | 把话接过来：是我让的 | 好感 +16，功德 +12 | 清账 + 挂 `_2`（favor，+3 年） |
| 第一幕 2 | 让孩子自己说 | 好感 −5，功德 +6 | 清账 + 挂 `_2`（`_2` 的 note 不同） |
| 第一幕 3 | 说再等一年 | 账延期 +3 年 | 不清账，账仍在 |
| 第二幕 1 | 让他把名字换上去 | 好感 +18，功德 +12 | 清账，不再 next |
| 第二幕 2 | 不换，把四块补上（−4 灵石） | 灵石 −4，好感 +14，功德 +10 | 清账，不再 next |
| 第二幕 3 | 两张纸一起烧了 | 好感 +8，功德 +6 | 清账，不再 next |

**时间控制**：赵阈在 33 岁 `zhao_leave` 下山，`ledgerTick` 会把 `who: 'zhao'` 的未了账搁下。本链把开头卡收在 22–26 岁、两笔各 +3 年，正常路径在 33 岁前收束；若 lead 后续按 D-1 给 `zhao` 加 goneOk 同款处理，可再放宽窗口。

## 3. 自检原始输出（逐字粘贴）

- `node --check src/data_ledger_ext10.js` →

```
（无输出，退出码 0）
```

- `node scripts/validate-content.mjs`（头 + 汇总；完整输出 59 行）→

```
================================================================
灵墟 · 内容统一校验（K-03）
================================================================
事件 475 · 心事 135 · 账本开头 27 · 回响链 31 · 人物 28

-- 1. 事件卡 EVENTS --
   [PASS] 475 项 · id 唯一 475 / 标题重复 1 · 错误 0 · 提示 1
-- 2. 心事 MINDS --
   [PASS] 135 项 · id 唯一 135 · 错误 0 · 提示 0
-- 3. 人物 PEOPLE --
   [PASS] 28 项 · PEOPLE_ORDER 11 人 / NPCS 11 人 · 错误 0 · 提示 0
-- 4. 因果链 · 结构 --
   [PASS] 31 项 · 开头 27 张 / 回响 31 链 · three-act 24 · legacy-single 4 · branched 3 · 错误 0 · 提示 1
-- 5. 因果链 · 运行时闭合 --
   [PASS] 27 项 · 模拟 27 条 / 45 个开头选项 · 错误 0 · 提示 0
-- 6. 扩展包接线 / id 前缀 --
   [PASS] 38 项 · ext 开头 19 / ext 链 19 · 错误 0 · 提示 0
-- 7. 数值阈值 / log 类型 --
   [PASS] 1468 项 · 扫描 1468 个 fx · 硬上限 {"favor":20,"merit":30,"lingshi":100,"spendLingshi":100,"span":5,"trib":0.1,"intent":10,"wu":5} · 错误 0 · 提示 0

================================================================
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）
================================================================
```

```
-- 问题明细 --
   [WARN] EVENTS — 标题重复 2 次：「丹房起火」
   [WARN] LEDGER_RETURNS.med — 第一幕只有 1 个选项挂第二笔（brief 建议 ≥2）
```

（两条 WARN 均为既有内容，不是 C-10 产生；`dingming` 在「因果链一览」中为「新格式 回响 2 张」。）

- `node scripts/sim-events.mjs 40` →

```
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 59，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```

- 临时枚举脚本（`/tmp/c10-check.mjs`，不进仓库；开链 → 第一幕 → 第二幕，逐分支核对 `ledgerDone` 与 `ledger` 移除）→

```
PASS 开头选项 0 → 账 lg_dingming_zhao kind=favor due=27 stage=0
PASS 开头0 第一幕选项0 → 清 lg_dingming_zhao，挂 lg_dingming_zhao_2 stage=1 due=30
PASS 开头0 第一幕选项0 第二幕选项0 → 清 lg_dingming_zhao_2，ledger 中已无 dingming
PASS 开头0 第一幕选项0 第二幕选项1 → 清 lg_dingming_zhao_2，ledger 中已无 dingming
PASS 开头0 第一幕选项0 第二幕选项2 → 清 lg_dingming_zhao_2，ledger 中已无 dingming
PASS 开头0 第一幕选项1 → 清 lg_dingming_zhao，挂 lg_dingming_zhao_2 stage=1 due=30
PASS 开头0 第一幕选项1 第二幕选项0 → 清 lg_dingming_zhao_2，ledger 中已无 dingming
PASS 开头0 第一幕选项1 第二幕选项1 → 清 lg_dingming_zhao_2，ledger 中已无 dingming
PASS 开头0 第一幕选项1 第二幕选项2 → 清 lg_dingming_zhao_2，ledger 中已无 dingming
PASS 开头0 第一幕选项2 → 延期 27 → 30，账仍在

结果：PASS 10 · FAIL 0
```

- 未跑：`build-*` / `vite` / `release-check` / `publish.sh`（CLOUD_OPS §3：克隆里无 dist、素材、node_modules）。

## 4. 与既有内容的对照（读过的文件 / 冲突检查）
- 读：`src/data_ledger.js`（LEDGER_OPENERS / LEDGER_RETURNS 结构、med / night）、`src/data_ledger_ext9.js`（最新范式）、`src/data_ledger_ext4.js`（赵阈旧链 shicheng）、`src/data_people.js` 赵阈词条、`src/data_mind.js` zhao 四幕、`src/data_mind_ext.js` zhaoste、`src/data_mind_ext2.js` lv_04「他替你顶过」、`src/data_dao.js` `d_zhao_sash`、`src/data_chain2.js` `c_zhao_bar`、`src/life.js` 的 `WORLD_BEATS.zhao_leave` / `NPC_GONE` / `ledgerTick` / `ledgerOpenerFor`。
- grep：`dingming` 全库仅命中本文件（另有 `timingIntro/timingPanel` 等无关函数名）；`lg_dingming_open` 无重复；`chain:` 现有名单无 `dingming`；标题「补额签 / 名册上那一行 / 四块灵石」无重复。
- 刻意避开：听讲竹牌与师父的孙子（shicheng）、碑与磨掉的名字（zhao 心事线）、剑穗（d_zhao_sash）、石阶让路（n_zhao）、主线册子（s06_zhao）、师叔「他替你顶过」的具体桥段（mx2_lv04_cover，只保留「顶过」母题，事件、人物、代价全不同）。
- 数值：好感 +8~18 / −5~−6，功德 +6~12，灵石 −4；无寿元、无悟、无业力、无新物品。

## 5. 待 lead 定 / 风险
1. 链名 `dingming`（顶名）是否合意；如需改名，我只动本文件。
2. 新增身世：「赵阈师父当年替人作保，人跑了，二十块灵石；作保是对外的说法，钱他收了」。仓库既有文本只写「师父上月没了 / 留下听讲稿」，没有这笔账。若 lead 不接受，可改成「师父替人垫了二十块，人没回来」，去掉「收了钱」。
3. 开头第 2 项（只交罚灵石、不认请托）不记账、不开链，只留一次性结果（孩子留小过、补额无望）。若希望它也进入三幕，需要加第二支回响，篇幅会翻倍。
4. `zhao` 在 33 岁下山：本链用 22–26 岁 + 两笔各 3 年规避搁账；但 `ledgerOpenerFor` 目前不按 `ageMax` 过滤，若排队到 33 岁后才摆出开头，`namesGone` 会拦掉开头卡（正文点名赵阈），账不会开。这与 D-1 的 med 问题同源，建议 K 轨按 D-1 统一处理，内容侧不自行改 `life.js`。
5. 第二幕选项 1 让赵阈把名字换到具结上，叙事上等于他放弃内门位置；这是纯文本后果，没有新增系统字段或状态。

## 6. 没做的事
- 没有改 `src/life.js` / `src/scenes.js` 接线（ext 已接线，写入即生效）。
- 没有新增人物 / 物品 / 系统字段；孩子、执事、跑掉的人都不具名。
- 没有碰剑狱线、`dist*`、`assets/`、`public/`、发布脚本；没有跑构建 / 发布 / 实机。
- 没有开始 C-11；等 lead 对这张样板的反馈。

## 7. 交付信息
- 分支：`deliver/C-10`
- 内容提交（`src/data_ledger_ext10.js` + 本报告初稿）：`f40c3db`
- 报告补记提交（仅补本节 hash，分支 HEAD）：`（本次提交，见 push 回传）`
- 只推 `deliver/C-10`，未推 `main`，未 force push，token 未写入任何文件/提交/报告/日志。
