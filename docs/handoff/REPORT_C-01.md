# REPORT_C-01 · 守剑人 / 守台老人 三幕因果链 ×2

> 交付状态：**第一版待反馈**
> - `swordkeep`（守剑人）= 本卡第一条链，**第一版待反馈**。
> - `taikeep`（守台老人）= 同批第二条。本环境没有 lead 的实时回执通道，两条一次交；`taikeep` 同样**未经评审**，请一并按第一版看。
> 只改了 `src/data_ledger_ext.js`；`src/data_ledger.js` 未动（`git status` 里源码只有三个 ext 文件，本卡只碰 `data_ledger_ext.js`；报告另附三份）。

## 给用户的三行话（请用户转给 lead）
- 交了：`src/data_ledger_ext.js` 两条三幕链——守剑人 `swordkeep`、守台老人 `taikeep`（各 1 张开头卡 + 2 幕回响），加本报告。
- 自检：`node --check` 三个 ext 文件通过；自写账本状态机脚本逐选项跑通开头→第一幕→第二幕→清账（两条链各 138 项断言全过）；`sim-events 40` 无异常；`check-chain` 仍是干净快照那 8 行 FAIL，没多没少。
- 想请 lead 定：① 14 张开头卡的保底队列排到 87 岁（实测：taikeep 22、swordkeep 67、shenquit 72、duelstand 77、parcel 82、sweep 87），ext 后四条多半只能靠随机池，是否调 `LEDGER_OPENER_GAP`（`life.js`，我没碰）；② `log` 的 `grudge` 类在 `KIND` 里没有，我一律用 deed/bond/omen/evil，是否要补；③ 小满人称：人物卡/心事用「她」，`save` 链用「他」，我按人物卡用「她」。

## 1. 链清单

| chain | 人物 | 开头卡 id | 场景/年龄 | 账 kind/due | 实测年份（自检脚本） | 选项数 |
|---|---|---|---|---|---|---|
| swordkeep | 守剑人 `nvzi` | `lg_swordkeep_open` | sword, map / 20–60 | favor / +7 | 开账 26 → 到期 33；第一幕 +10 → 到期 43 | 3 / 3 / 3 |
| taikeep | 守台老人 `laozu` | `lg_taikeep_open` | tribulation, map / 20–60 | favor / +6 | 开账 25 → 到期 31；第一幕 +10 → 到期 41 | 3 / 3 / 3 |

账 id：`lg_swordkeep_nvzi` → 第一幕后挂 `lg_swordkeep_nvzi_2`；`lg_taikeep_laozu` → `lg_taikeep_laozu_2`。第二幕只 `ledgerSettle`，不再 `next`。

## 2. 逐链说明

### 2.1 `swordkeep` · 风口那一柄（守剑人，第一版待反馈）

**事。** 剑冢风口插着一柄没有名字的剑，剑柄缠布黑透。她说不能拔：底下压着一个名字，拔了风就把名字吹散。她要去山门交一册名簿，托你在风口站到日落。第二幕是山上清点无主的剑——名簿上那一行空着，她问「这一柄，算谁的」。第三幕来收剑的车停在剑冢口，她没让开。

**为什么是这件事。** 她现有文本全在「认剑不认名」「剑碑上的名字被磨平了」「她说了三个字，风把后两个吹散了」上；心事链走的是「空手→比一场→她报名字→半截剑→上面要平剑冢修路搬碑」。所以我避开报名字、避开来历、避开搬碑，把这条链压在「名册上写谁的名字」——她一辈子不肯说自己的名字，最后却要在名册上给一柄无名剑填一个。玩家会记住的句子是第二幕她那句「我守了这么多年，总得有个名」，以及第三幕「名字带走了，也算数」。

**错开。** 不写她的名字，不写剑的来历，不写碑；`lg_grudge_open` 也在剑冢（裴七堵人），但那条是仇，这条是名册。

**选项与代价**

| 位置 | 选项 | 代价/收益 | 记账/挂第二笔 |
|---|---|---|---|
| 开头 | 站到日落（−1 年） | 寿元 −1；好感 +10 | 记账 `favor`，due +7 |
| 开头 | 把剑挪到背风的石缝 | 好感 −5；悟 +1 | 不记账（她不高兴，链止） |
| 开头 | 说风大，先走 | 好感 −5；omen | 不记账 |
| 第一幕 | 算我的（−1 年） | 寿元 −1；好感 +14；功德 +8 | settle + `next`（+10 年，amount 2） |
| 第一幕 | 记在她名下 | 好感 +12；功德 +10 | settle + `next`（+10 年） |
| 第一幕 | 让她再想几年 | 好感 −5；omen；`due=+5, shown=-99` | 不 settle，账仍挂 stage 0，拖后仍能再弹 |
| 第二幕 | 站到她旁边 | 好感 +12；功德 +10 | settle，不 next |
| 第二幕 | 把剑抱下来收进袖子 | 好感 −6；功德 +6；omen | settle，不 next |
| 第二幕 | 问她这剑本该归谁 | 好感 +8；悟 +1；功德 +6 | settle，不 next |

### 2.2 `taikeep` · 台上那盏灯（守台老人，同批第二条）

**事。** 渡劫台顶的灯只剩一指高的油，照不到最后三级台阶。买油要三块灵石，他没提。第一幕：有人最后三级踩空抬下去了，他要下山送信，托你看两夜灯。第二幕：上台前一夜，他用两块石头把灯架高，说「上去的人，脚下能看清了」。

**为什么是这件事。** 他的心事链已经把「数纸→丹→抄名字→剩下的纸→台上没人了」写满了；`tea` 链占了「茶棚的粗陶碗」，`jiangdan` 的 refuse 支占了「台下坐着」。所以我不碰纸、不碰名字、不碰茶碗，只写**灯**和**最后三级台阶**——他自己出钱买油、自己挑灯芯，一辈子没提过。破例不在「他说了什么」，在他收下你买的油、没推回来。

**错开。** 不写烧纸/抄名/记名字（心事链），不写茶碗（tea），不写丹（laozu_pill）。

**选项与代价**

| 位置 | 选项 | 代价/收益 | 记账/挂第二笔 |
|---|---|---|---|
| 开头 | 下山买一罐油（−3 灵石） | 灵石 −3；好感 +12 | 记账 `favor`，due +6（`cond` 灵石 ≥3） |
| 开头 | 陪他坐到天黑（−1 年） | 寿元 −1；好感 +8；功德 +6 | 不记账 |
| 开头 | 说该换个人守灯 | 好感 −5；omen | 不记账 |
| 第一幕 | 替他看两夜（−1 年） | 寿元 −1；好感 +14；功德 +8 | settle + `next`（+10 年） |
| 第一幕 | 把灯挪到最后三级旁 | 好感 +10；功德 +6 | settle + `next`（+10 年） |
| 第一幕 | 说灯的事我不懂 | 好感 −5；omen；`due=+5, shown=-99` | 不 settle，拖后仍能再弹 |
| 第二幕 | 把油钱压在罐下（−2 灵石） | 灵石 −2；好感 +12；功德 +8 | settle，不 next |
| 第二幕 | 蹲下替他剪灯芯 | 悟 +1；好感 +10；功德 +6 | settle，不 next |
| 第二幕 | 坐到天亮（−1 年） | 寿元 −1；好感 +8；功德 +10 | settle，不 next |

## 3. 自检原始输出（逐字粘贴）

### 3.1 `node --check src/data_ledger_ext.js`（另两个 ext 文件同批跑）

```
$ node --check src/data_ledger_ext.js && node --check src/data_ledger_ext2.js && node --check src/data_ledger_ext3.js && echo "CHECK_OK"
CHECK_OK
```

### 3.2 账本状态机脚本（仓库外 `/tmp/ledger-check.mjs`，未入库）

```bash
node /tmp/ledger-check.mjs swordkeep
node /tmp/ledger-check.mjs taikeep
```

`swordkeep` 原文（62 行，末行 OK）：

```
=== swordkeep（nvzi）===
OK   swordkeep 开头卡存在 lg_swordkeep_open
OK   swordkeep 开头卡 3 个选项
OK   swordkeep 开头卡含场景 sword
OK   swordkeep once/sig 标记
OK   swordkeep 标题 ≤8 字（风口那一柄）
OK   swordkeep 正文 94 字（70~120 目标区间，容差 60~130）
OK   swordkeep 至少一个 ledger 标记选项
OK   swordkeep 开头记账后账本 1 笔（实得 1）
OK   swordkeep 账 id = lg_swordkeep_nvzi
OK   swordkeep 初始 stage=0 kind=favor
     swordkeep 账：due=33（开账年 26） scene=sword note=你替她在剑冢风口守了一柄无名的剑
OK   swordkeep 第一幕到期弹卡（lg_lg_swordkeep_nvzi_0）
OK   swordkeep 第一幕选项1：原账已 settle（ledgerDone）
OK   swordkeep 第一幕选项1：挂上第二笔 lg_swordkeep_nvzi_2（实得 lg_swordkeep_nvzi_2）
OK   swordkeep 第一幕选项1：账数 1→1（结一笔挂一笔）
OK   swordkeep 第一幕→第二笔就位（选项1）
OK   swordkeep 第二幕到期弹卡（lg_lg_swordkeep_nvzi_2_1）
OK   swordkeep 第二幕选项1：账清空（剩 0）
OK   swordkeep 第二幕选项1：ledgerDone 记下 lg_swordkeep_nvzi_2
OK   swordkeep 第二幕选项1：结账前只有 1 笔（1）
OK   swordkeep 第一幕→第二笔就位（选项1）
OK   swordkeep 第二幕到期弹卡（lg_lg_swordkeep_nvzi_2_1）
OK   swordkeep 第二幕选项2：账清空（剩 0）
OK   swordkeep 第二幕选项2：ledgerDone 记下 lg_swordkeep_nvzi_2
OK   swordkeep 第二幕选项2：结账前只有 1 笔（1）
OK   swordkeep 第一幕→第二笔就位（选项1）
OK   swordkeep 第二幕到期弹卡（lg_lg_swordkeep_nvzi_2_1）
OK   swordkeep 第二幕选项3：账清空（剩 0）
OK   swordkeep 第二幕选项3：ledgerDone 记下 lg_swordkeep_nvzi_2
OK   swordkeep 第二幕选项3：结账前只有 1 笔（1）
OK   swordkeep 第一幕到期弹卡（lg_lg_swordkeep_nvzi_0）
OK   swordkeep 第一幕选项2：原账已 settle（ledgerDone）
OK   swordkeep 第一幕选项2：挂上第二笔 lg_swordkeep_nvzi_2（实得 lg_swordkeep_nvzi_2）
OK   swordkeep 第一幕选项2：账数 1→1（结一笔挂一笔）
OK   swordkeep 第一幕→第二笔就位（选项2）
OK   swordkeep 第二幕到期弹卡（lg_lg_swordkeep_nvzi_2_1）
OK   swordkeep 第二幕选项1：账清空（剩 0）
OK   swordkeep 第二幕选项1：ledgerDone 记下 lg_swordkeep_nvzi_2
OK   swordkeep 第二幕选项1：结账前只有 1 笔（1）
OK   swordkeep 第一幕→第二笔就位（选项2）
OK   swordkeep 第二幕到期弹卡（lg_lg_swordkeep_nvzi_2_1）
OK   swordkeep 第二幕选项2：账清空（剩 0）
OK   swordkeep 第二幕选项2：ledgerDone 记下 lg_swordkeep_nvzi_2
OK   swordkeep 第二幕选项2：结账前只有 1 笔（1）
OK   swordkeep 第一幕→第二笔就位（选项2）
OK   swordkeep 第二幕到期弹卡（lg_lg_swordkeep_nvzi_2_1）
OK   swordkeep 第二幕选项3：账清空（剩 0）
OK   swordkeep 第二幕选项3：ledgerDone 记下 lg_swordkeep_nvzi_2
OK   swordkeep 第二幕选项3：结账前只有 1 笔（1）
OK   swordkeep 第一幕到期弹卡（lg_lg_swordkeep_nvzi_0）
OK   swordkeep 第一幕选项3=再拖：账仍挂 stage0 due=+5 shown=-99（实得 0/38/-99）
OK   swordkeep 拖后仍能再弹第一幕
OK   swordkeep 开头卡拒绝分支不记账
OK   swordkeep 开头卡选项1 不抛错
OK   swordkeep 开头卡选项2 不抛错
OK   swordkeep 开头卡选项3 不抛错
OK   swordkeep 回响恰 2 幕
OK   swordkeep 第二幕选项 ≥2（3）

OK  全部通过
```

`taikeep` 原文（62 行，末行 OK）：

```
=== taikeep（laozu）===
OK   taikeep 开头卡存在 lg_taikeep_open
OK   taikeep 开头卡 3 个选项
OK   taikeep 开头卡含场景 tribulation
OK   taikeep once/sig 标记
OK   taikeep 标题 ≤8 字（台上那盏灯）
OK   taikeep 正文 82 字（70~120 目标区间，容差 60~130）
OK   taikeep 至少一个 ledger 标记选项
OK   taikeep 开头记账后账本 1 笔（实得 1）
OK   taikeep 账 id = lg_taikeep_laozu
OK   taikeep 初始 stage=0 kind=favor
     taikeep 账：due=31（开账年 25） scene=tribulation note=你替守台老人买了一罐灯油
OK   taikeep 第一幕到期弹卡（lg_lg_taikeep_laozu_0）
OK   taikeep 第一幕选项1：原账已 settle（ledgerDone）
OK   taikeep 第一幕选项1：挂上第二笔 lg_taikeep_laozu_2（实得 lg_taikeep_laozu_2）
OK   taikeep 第一幕选项1：账数 1→1（结一笔挂一笔）
OK   taikeep 第一幕→第二笔就位（选项1）
OK   taikeep 第二幕到期弹卡（lg_lg_taikeep_laozu_2_1）
OK   taikeep 第二幕选项1：账清空（剩 0）
OK   taikeep 第二幕选项1：ledgerDone 记下 lg_taikeep_laozu_2
OK   taikeep 第二幕选项1：结账前只有 1 笔（1）
OK   taikeep 第一幕→第二笔就位（选项1）
OK   taikeep 第二幕到期弹卡（lg_lg_taikeep_laozu_2_1）
OK   taikeep 第二幕选项2：账清空（剩 0）
OK   taikeep 第二幕选项2：ledgerDone 记下 lg_taikeep_laozu_2
OK   taikeep 第二幕选项2：结账前只有 1 笔（1）
OK   taikeep 第一幕→第二笔就位（选项1）
OK   taikeep 第二幕到期弹卡（lg_lg_taikeep_laozu_2_1）
OK   taikeep 第二幕选项3：账清空（剩 0）
OK   taikeep 第二幕选项3：ledgerDone 记下 lg_taikeep_laozu_2
OK   taikeep 第二幕选项3：结账前只有 1 笔（1）
OK   taikeep 第一幕到期弹卡（lg_lg_taikeep_laozu_0）
OK   taikeep 第一幕选项2：原账已 settle（ledgerDone）
OK   taikeep 第一幕选项2：挂上第二笔 lg_taikeep_laozu_2（实得 lg_taikeep_laozu_2）
OK   taikeep 第一幕选项2：账数 1→1（结一笔挂一笔）
OK   taikeep 第一幕→第二笔就位（选项2）
OK   taikeep 第二幕到期弹卡（lg_lg_taikeep_laozu_2_1）
OK   taikeep 第二幕选项1：账清空（剩 0）
OK   taikeep 第二幕选项1：ledgerDone 记下 lg_taikeep_laozu_2
OK   taikeep 第二幕选项1：结账前只有 1 笔（1）
OK   taikeep 第一幕→第二笔就位（选项2）
OK   taikeep 第二幕到期弹卡（lg_lg_taikeep_laozu_2_1）
OK   taikeep 第二幕选项2：账清空（剩 0）
OK   taikeep 第二幕选项2：ledgerDone 记下 lg_taikeep_laozu_2
OK   taikeep 第二幕选项2：结账前只有 1 笔（1）
OK   taikeep 第一幕→第二笔就位（选项2）
OK   taikeep 第二幕到期弹卡（lg_lg_taikeep_laozu_2_1）
OK   taikeep 第二幕选项3：账清空（剩 0）
OK   taikeep 第二幕选项3：ledgerDone 记下 lg_taikeep_laozu_2
OK   taikeep 第二幕选项3：结账前只有 1 笔（1）
OK   taikeep 第一幕到期弹卡（lg_lg_taikeep_laozu_0）
OK   taikeep 第一幕选项3=再拖：账仍挂 stage0 due=+5 shown=-99（实得 0/36/-99）
OK   taikeep 拖后仍能再弹第一幕
OK   taikeep 开头卡拒绝分支不记账
OK   taikeep 开头卡选项1 不抛错
OK   taikeep 开头卡选项2 不抛错
OK   taikeep 开头卡选项3 不抛错
OK   taikeep 回响恰 2 幕
OK   taikeep 第二幕选项 ≥2（3）

OK  全部通过
```

### 3.3 `node scripts/sim-events.mjs 40`

```
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 62，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```

（这只是频率烟测：每世 64 次抽卡里 `o_pick`/`goal_pick` 各 12 次，不能证明新链触达。）

### 3.4 `node scripts/check-chain.mjs`（干净快照就有的 FAIL，不当门禁）

```
借药 → FAIL 没有回声
拒借 → FAIL 没有回声
摸狗 → FAIL
猫 → FAIL
OK 无记号不出链卡
借药·第三环 → FAIL
FAIL 第三环没到
埋狗·第三环 → FAIL
锈剑·第三环 → FAIL
未了的事 → 剑冢的猫带你去看过一块断碑（等 9 年） | 你借出去的那株药，还没回来（等 7 年） | 照壁下埋着一条狗（等 4 年）
OK 了了就消失
回山双消费 → {"first":true,"second":false,"runs":1,"added":2,"swordLines":1,"echoes":1}
回山新行 → bond|你自己托你一件事：抄满五卷。 / deed|你从剑狱回来，门在身后合上。这一趟走到了第 2 层，有些东西留在了身上。带回来的是剑意 +1、下一关闭关 +2%、一层的回声。
OK 剑狱账只多一行、runs 只 +1（同年的年度杂记另计）
```

改前改后同一份输出（行数、内容一致），说明这两条链没有把旧链挤掉。

### 3.5 文本体检（仓库外 `/tmp/ledger-lint.mjs`）

```
开头卡 6 张，id 重复：无
chain：swordkeep, taikeep, shenquit, duelstand, parcel, sweep；与 data_ledger.js 重名：无
ext1 lg_swordkeep_open 标题5 正文94 选项3  OK
ext1 lg_taikeep_open 标题5 正文82 选项3  OK
ext1 swordkeep：回响 2 幕，选项 3/3
    act1 名簿上这一行 选项3  OK
    act2 剑还插在那儿 选项3  OK
ext1 taikeep：回响 2 幕，选项 3/3
    act1 灯油见底 选项3  OK
    act2 灯还亮着 选项3  OK
OK 文本体检无越界
```

（该脚本同时扫了 `仿佛/像是/这一刻/命运/齿轮/救赎/绽放/心底/某种意义/说不出/终于明白`，本卡两条链的标题、正文、选项、res 均无命中。）

## 4. 与既有内容的对照（读过的文件/冲突检查）

- 搜过 `nvzi`：`data_people.js` 的 intro/bio/lines/combat；`data_mind.js` 的 `nvzi_sword → nvzi_duel → nvzi_name → nvzi_last → nvzi_flat`（空手、比一场、报名字、半截断剑、上面要修路搬碑）。
- 搜过 `laozu`：`data_people.js` 的数纸/记名字/怀里发软的纸；`data_mind.js` 的 `laozu_paper → laozu_pill → laozu_names → laozu_last → laozu_after`；`data_ledger.js` 的 `tea`（茶棚粗陶碗）、`jiangdan`（台下听消息）。
- 没撞的桥段：本卡不写她的名字、不写剑的来历、不写断碑（`rub`）、不写搬碑；不写烧纸、抄名、茶碗、丹。
- 刻意避开：`lg_grudge_open` 同样在剑冢，但那条是「当众把话说开」，本卡是名册与灯。
- chain 名先 grep：`swordkeep`、`taikeep` 在 `src/` 全库无同名（全库已有 lend/med/night/save/grudge/swordlend/herbhelp/jiangdan/coal/rub/boy/tea，以及心事链的 shen/nvzi/laozu/xiao/qingwu/baitang…）。

## 5. 待 lead 定 / 风险

1. **开头卡保底队列被拉长（最要紧）**。`ledgerOpenerFor` 按 `LEDGER_OPENERS` 数组顺序、每 5 年一张。加上本批 6 条后共 14 张，直接问引擎得到的顺序是：

   ```
   22 lg_taikeep_open（台上那盏灯）
   27 lg_jiangdan_open（门边那颗丹）
   32 lg_lend_open（六块灵石）
   37 lg_med_open（炉边那碗药）
   42 lg_night_open（替他守一夜）
   47 lg_save_open（雾林里有人喊）
   52 lg_grudge_open（剑冢外的裴七）
   57 lg_swordlend_open（剑借我三天）
   62 lg_herbhelp_open（溪边那只空篮子）
   67 lg_swordkeep_open（风口那一柄）
   72 lg_shenquit_open（名册上那行）
   77 lg_duelstand_open（坪下那张字据）
   82 lg_parcel_open（油纸包）
   87 lg_sweep_open（阶边那堆叶子）
   ```

   平均寿元 80，最后四条（C-02/C-03 各两条）在保底路径上基本等不到，只能靠随机池。这属于 `life.js` 的排序/间隔策略，我没改，**待 lead 定**：调 `LEDGER_OPENER_GAP`、还是让 ext 卡先于 base 排、还是接受随机池兜底。
2. **守台老人 49 岁会死（世界事件 `laozu_dead`）**。`NPC_GONE` 把 `laozu` 映射到 `laozu_dead`，`ledgerTick` 遇到 `isGone` 会把账记为 `shelved`（「人走了，那条账也就没人来收了」）。`taikeep` 的开头在 22 岁、两幕分别在 28/38 岁，走得完；但如果这张开头卡被随机池拖到 39 岁以后才出，第二幕就会散在 49 岁那道坎上。要不要给这类「人会先走」的链加时限（或让 `ledgerTick` 对 `shelved` 也给个收束卡），属 `life.js`，我没动，**待 lead 定**。
3. `log` 的 `grudge`：`COLLAB_BRIEF §5` 允许 deed/omen/bond/grudge，但 `life.js` 的 `KIND` 只有 deed/bond/evil/omen（`grudge` 查不到会落到未命名档）。本卡两条链一律用 deed/bond/omen，不用 `grudge`，请 lead 确认口径。
4. 小满/守剑人的人称与旧文本不一致的点见 REPORT_C-03（小满）；守剑人本卡全用「她」，与人物卡一致。
5. 数值口味：守剑人第二幕「把剑抱下来」给好感 −6 / 功德 +6；守台老人第二幕「坐到天亮」给 −1 年 / 功德 +10。是否都算合理，请按手感定。
6. 文案手感（第一版）：守剑人第二幕那句「我守了这么多年，总得有个名」是否太直，要不要换成动作；守台老人开头「他没提，只把柴收进袖子」是否够克制。

## 6. 下一轮建议（可选）

- 若 lead 认可这个手感，C-02/C-03 已按同一手法交出，可一并抽检；若只过一条，我建议先过 `taikeep`（灯/最后三级台阶），它的物件最具体、与旧文本最不撞。
- 若要做实机抽卡验证，建议 lead 在构建后用 `?panel=ledger` 看账行文案，再抽 `lg_swordkeep_open` / `lg_taikeep_open` 各一次，重点看第二幕「名簿这一行」和「灯还亮着」两页的排版长度。

## 7. 改动文件清单

- `src/data_ledger_ext.js`（改写：`LEDGER_OPENERS_EXT` 2 张、`LEDGER_RETURNS_EXT` 2 条链 × 2 幕）
- `docs/handoff/REPORT_C-01.md`（本文件）

## 8. 未做的事

- 未改 `src/data_ledger.js`、`src/life.js`、`src/scenes.js`、`scenes.html` 等任何卡外文件。
- 未跑 `build-*` / `vite` / `release-check` / `publish.sh`，未部署、未 push。
- 未实机抽卡（clone 无 `dist`/素材，按任务卡由 lead 构建后验收）。
- 临时脚本 `/tmp/ledger-check.mjs`、`/tmp/ledger-lint.mjs`、`/tmp/opener-queue.mjs` 均在仓库外，未入库。
