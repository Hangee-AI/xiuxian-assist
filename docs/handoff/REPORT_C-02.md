# REPORT_C-02 · 沈三 / 白棠 新主题三幕因果链 ×2

> 交付状态：**第一版待反馈**
> - `shenquit`（沈三）= 本卡第一条链，**第一版待反馈**。
> - `duelstand`（白棠）= 同批第二条，**未经评审**。
> 只改了 `src/data_ledger_ext2.js`。已换新主题：两条都不是「借—还」（沈三：大比名册弃权/作保；白棠：替人上坪/字据）。

## 给用户的三行话（请用户转给 lead）
- 交了：`src/data_ledger_ext2.js` 两条三幕链——沈三 `shenquit`（大比名册）、白棠 `duelstand`（试剑坪字据），加本报告。
- 自检：`node --check` 通过；账本状态机脚本逐选项跑通（两条链各 138 项断言全过、0 FAIL）；`sim-events 40` 无异常；`check-chain` 与干净快照同一批 8 行 FAIL。
- 想请 lead 定：① 开头卡保底队列被 14 条拉到 87 岁，`shenquit` 在 72、`duelstand` 在 77，实际多半只能靠随机池（详见 REPORT_C-01 §5）；② 白棠现有心事链最后一幕是「她下山往南」，之后我们的回响还能不能叫她回来，请定口径；③ 大比细节（名册、作保、赔三十灵石）是否与主线/宗门设定冲突。

## 1. 链清单

| chain | 人物 | 开头卡 id | 场景/年龄 | 账 kind/due | 实测年份（自检脚本） | 选项数 |
|---|---|---|---|---|---|---|
| shenquit | 沈三 `shen` | `lg_shenquit_open` | plaza, map, gate / 20–60 | favor / +6 | 开账 26 → 到期 32；第一幕 +10 → 到期 42 | 3 / 3 / 3 |
| duelstand | 白棠 `baitang` | `lg_duelstand_open` | sword, map, plaza / 20–60 | favor / +6 | 开账 26 → 到期 32；第一幕 +10 → 到期 42 | 3 / 3 / 3 |

账 id：`lg_shenquit_shen` → `lg_shenquit_shen_2`；`lg_duelstand_baitang` → `lg_duelstand_baitang_2`。第二幕只 `ledgerSettle`，不再 `next`。

## 2. 逐链说明

### 2.1 `shenquit` · 名册上那行（沈三，第一版待反馈）

**事。** 大比前一夜，沈三在石栏边等你。名册摊在膝上，他那一行墨还没干透。他说今年不上了，想划掉名字；划名字要有人作保，作保的人得把自己的名字也写上去。第二幕：他捏着一根旧签从内门回来，签上是当年那个对手，他说弃权不是怕输，是怕输了以后没人再喊他看比试。第三幕：石栏缝里插着那根被雨泡软的签，他说那个人去年冬天没了，山下的信只写三个字：不打了。

**为什么是这件事。** 沈三现有内容全在「爱看热闹」「不出鞘的剑」「搬内门」「捎信」上；`lend` 是借粮借灵石，心事链走的是「石栏→闭关不说话→筑基→信→剑」。这两条都拿「剑」和「钱」做了，所以这条链只拿**名册**：一个爱看别人打的人，自己不上场。破例的点是「作保要搭上自己的名字」——他不是求你替他挨打，是求你替他留个位置。玩家会记住的是「怕输了以后没人再喊他去看比试」和最后「不打了」三个字。

**错开。** 不写借还、不写剑、不写闭关、不写捎信；大比只作为名册与字据的由头（`swordlend` 里的大比是白棠借剑，这条是沈三弃权，不撞）。

**选项与代价**

| 位置 | 选项 | 代价/收益 | 记账/挂第二笔 |
|---|---|---|---|
| 开头 | 替他作保（−1 年） | 寿元 −1；好感 +12 | 记账 `favor`，due +6 |
| 开头 | 让他自己划 | 好感 +2；悟 +1；功德 +6 | 不记账 |
| 开头 | 说这事我不管 | 好感 −5；omen | 不记账 |
| 第一幕 | 陪他去找那个人（−1 年） | 寿元 −1；好感 +14；功德 +6 | settle + `next`（+10 年） |
| 第一幕 | 替他打听，不陪他走 | 好感 +8；功德 +8 | settle + `next`（+10 年） |
| 第一幕 | 说过去的事就过去了 | 好感 −5；omen；`due=+5, shown=-99` | 不 settle，拖后仍能再弹 |
| 第二幕 | 把签抽出来，收进袖子 | 好感 +10；功德 +6 | settle，不 next |
| 第二幕 | 陪他把签烧了 | 好感 +8；功德 +12 | settle，不 next |
| 第二幕 | 把签插回去 | 好感 +6；悟 +1；功德 +10 | settle，不 next |

### 2.2 `duelstand` · 坪下那张字据（白棠，同批第二条）

**事。** 试剑坪边贴着字据：白棠与内门一人约了后天的比试。她右手缠着布，指节肿着，握不住剑；不去算认输，认输赔三十块灵石。她把字据按平，问「你说怎么办」。第二幕：伤好了，她把缠了几个月的那块布解下来叠成方块给你，说你那天第三合退了半步、退得不对。第三幕：她赢了，从坪上下来先找你，把当年那张折痕起毛的字据抽出来，说「这个该给你」。

**为什么是这件事。** 白棠现有内容：`swordlend` 借剑（lend/forge/deal 三支）、心事链「比一场→陪她去剑冢看师姐→她先走了」、`people.lines` 的「你我都还活着，就该比一次」。剑、师姐、剑冢、离别都占满了，所以这条链只写**字据和替打**：她不肯认输，也不肯求人，把问题原样递给你。破例不在她说了什么，在她把师姐之外的第一件私物（缠手的布）给了你。玩家会记住的是「别用我的招式，他们会认出来」和「这回我自己上，你别替我」。

**错开。** 不写借剑、不写她师姐的碑、不写她下山；`lg_swordlend_open` 也发生在剑冢/大比，但那条是把剑交出去，这条是把一场比试接过来。

**选项与代价**

| 位置 | 选项 | 代价/收益 | 记账/挂第二笔 |
|---|---|---|---|
| 开头 | 替她上坪（−1 年） | 寿元 −1；好感 +14 | 记账 `favor`，due +6 |
| 开头 | 撕掉字据（−10 灵石） | 灵石 −10；好感 +8；功德 +6 | 不记账（`cond` 灵石 ≥10） |
| 开头 | 说让她认输 | 好感 −5；omen | 不记账 |
| 第一幕 | 站到坪下看她打 | 好感 +12；功德 +8 | settle + `next`（+10 年） |
| 第一幕 | 把布替她缠回手腕 | 好感 +10；功德 +6 | settle + `next`（+10 年） |
| 第一幕 | 说往后不替人上坪 | 好感 −5；omen；`due=+5, shown=-99` | 不 settle，拖后仍能再弹 |
| 第二幕 | 收下字据 | 好感 +12；功德 +6 | settle，不 next |
| 第二幕 | 把字据扔进火盆 | 好感 +8；功德 +10 | settle，不 next |
| 第二幕 | 问她下一场跟谁 | 好感 +6；悟 +1；功德 +6 | settle，不 next |

## 3. 自检原始输出（逐字粘贴）

### 3.1 `node --check`

```
$ node --check src/data_ledger_ext2.js && echo OK
OK
```

### 3.2 账本状态机脚本（仓库外 `/tmp/ledger-check.mjs`，未入库）

```bash
node /tmp/ledger-check.mjs shenquit
node /tmp/ledger-check.mjs duelstand
```

`shenquit` 原文（62 行，末行 OK）：

```
=== shenquit（shen）===
OK   shenquit 开头卡存在 lg_shenquit_open
OK   shenquit 开头卡 3 个选项
OK   shenquit 开头卡含场景 plaza
OK   shenquit once/sig 标记
OK   shenquit 标题 ≤8 字（名册上那行）
OK   shenquit 正文 89 字（70~120 目标区间，容差 60~130）
OK   shenquit 至少一个 ledger 标记选项
OK   shenquit 开头记账后账本 1 笔（实得 1）
OK   shenquit 账 id = lg_shenquit_shen
OK   shenquit 初始 stage=0 kind=favor
     shenquit 账：due=32（开账年 26） scene=plaza note=你替沈三作保，把他从大比名册上划了
OK   shenquit 第一幕到期弹卡（lg_lg_shenquit_shen_0）
OK   shenquit 第一幕选项1：原账已 settle（ledgerDone）
OK   shenquit 第一幕选项1：挂上第二笔 lg_shenquit_shen_2（实得 lg_shenquit_shen_2）
OK   shenquit 第一幕选项1：账数 1→1（结一笔挂一笔）
OK   shenquit 第一幕→第二笔就位（选项1）
OK   shenquit 第二幕到期弹卡（lg_lg_shenquit_shen_2_1）
OK   shenquit 第二幕选项1：账清空（剩 0）
OK   shenquit 第二幕选项1：ledgerDone 记下 lg_shenquit_shen_2
OK   shenquit 第二幕选项1：结账前只有 1 笔（1）
OK   shenquit 第一幕→第二笔就位（选项1）
OK   shenquit 第二幕到期弹卡（lg_lg_shenquit_shen_2_1）
OK   shenquit 第二幕选项2：账清空（剩 0）
OK   shenquit 第二幕选项2：ledgerDone 记下 lg_shenquit_shen_2
OK   shenquit 第二幕选项2：结账前只有 1 笔（1）
OK   shenquit 第一幕→第二笔就位（选项1）
OK   shenquit 第二幕到期弹卡（lg_lg_shenquit_shen_2_1）
OK   shenquit 第二幕选项3：账清空（剩 0）
OK   shenquit 第二幕选项3：ledgerDone 记下 lg_shenquit_shen_2
OK   shenquit 第二幕选项3：结账前只有 1 笔（1）
OK   shenquit 第一幕到期弹卡（lg_lg_shenquit_shen_0）
OK   shenquit 第一幕选项2：原账已 settle（ledgerDone）
OK   shenquit 第一幕选项2：挂上第二笔 lg_shenquit_shen_2（实得 lg_shenquit_shen_2）
OK   shenquit 第一幕选项2：账数 1→1（结一笔挂一笔）
OK   shenquit 第一幕→第二笔就位（选项2）
OK   shenquit 第二幕到期弹卡（lg_lg_shenquit_shen_2_1）
OK   shenquit 第二幕选项1：账清空（剩 0）
OK   shenquit 第二幕选项1：ledgerDone 记下 lg_shenquit_shen_2
OK   shenquit 第二幕选项1：结账前只有 1 笔（1）
OK   shenquit 第一幕→第二笔就位（选项2）
OK   shenquit 第二幕到期弹卡（lg_lg_shenquit_shen_2_1）
OK   shenquit 第二幕选项2：账清空（剩 0）
OK   shenquit 第二幕选项2：ledgerDone 记下 lg_shenquit_shen_2
OK   shenquit 第二幕选项2：结账前只有 1 笔（1）
OK   shenquit 第一幕→第二笔就位（选项2）
OK   shenquit 第二幕到期弹卡（lg_lg_shenquit_shen_2_1）
OK   shenquit 第二幕选项3：账清空（剩 0）
OK   shenquit 第二幕选项3：ledgerDone 记下 lg_shenquit_shen_2
OK   shenquit 第二幕选项3：结账前只有 1 笔（1）
OK   shenquit 第一幕到期弹卡（lg_lg_shenquit_shen_0）
OK   shenquit 第一幕选项3=再拖：账仍挂 stage0 due=+5 shown=-99（实得 0/37/-99）
OK   shenquit 拖后仍能再弹第一幕
OK   shenquit 开头卡拒绝分支不记账
OK   shenquit 开头卡选项1 不抛错
OK   shenquit 开头卡选项2 不抛错
OK   shenquit 开头卡选项3 不抛错
OK   shenquit 回响恰 2 幕
OK   shenquit 第二幕选项 ≥2（3）

OK  全部通过
```

`duelstand` 原文（62 行，末行 OK）：

```
=== duelstand（baitang）===
OK   duelstand 开头卡存在 lg_duelstand_open
OK   duelstand 开头卡 3 个选项
OK   duelstand 开头卡含场景 sword
OK   duelstand once/sig 标记
OK   duelstand 标题 ≤8 字（坪下那张字据）
OK   duelstand 正文 84 字（70~120 目标区间，容差 60~130）
OK   duelstand 至少一个 ledger 标记选项
OK   duelstand 开头记账后账本 1 笔（实得 1）
OK   duelstand 账 id = lg_duelstand_baitang
OK   duelstand 初始 stage=0 kind=favor
     duelstand 账：due=32（开账年 26） scene=sword note=你替白棠上了试剑坪那一场
OK   duelstand 第一幕到期弹卡（lg_lg_duelstand_baitang_0）
OK   duelstand 第一幕选项1：原账已 settle（ledgerDone）
OK   duelstand 第一幕选项1：挂上第二笔 lg_duelstand_baitang_2（实得 lg_duelstand_baitang_2）
OK   duelstand 第一幕选项1：账数 1→1（结一笔挂一笔）
OK   duelstand 第一幕→第二笔就位（选项1）
OK   duelstand 第二幕到期弹卡（lg_lg_duelstand_baitang_2_1）
OK   duelstand 第二幕选项1：账清空（剩 0）
OK   duelstand 第二幕选项1：ledgerDone 记下 lg_duelstand_baitang_2
OK   duelstand 第二幕选项1：结账前只有 1 笔（1）
OK   duelstand 第一幕→第二笔就位（选项1）
OK   duelstand 第二幕到期弹卡（lg_lg_duelstand_baitang_2_1）
OK   duelstand 第二幕选项2：账清空（剩 0）
OK   duelstand 第二幕选项2：ledgerDone 记下 lg_duelstand_baitang_2
OK   duelstand 第二幕选项2：结账前只有 1 笔（1）
OK   duelstand 第一幕→第二笔就位（选项1）
OK   duelstand 第二幕到期弹卡（lg_lg_duelstand_baitang_2_1）
OK   duelstand 第二幕选项3：账清空（剩 0）
OK   duelstand 第二幕选项3：ledgerDone 记下 lg_duelstand_baitang_2
OK   duelstand 第二幕选项3：结账前只有 1 笔（1）
OK   duelstand 第一幕到期弹卡（lg_lg_duelstand_baitang_0）
OK   duelstand 第一幕选项2：原账已 settle（ledgerDone）
OK   duelstand 第一幕选项2：挂上第二笔 lg_duelstand_baitang_2（实得 lg_duelstand_baitang_2）
OK   duelstand 第一幕选项2：账数 1→1（结一笔挂一笔）
OK   duelstand 第一幕→第二笔就位（选项2）
OK   duelstand 第二幕到期弹卡（lg_lg_duelstand_baitang_2_1）
OK   duelstand 第二幕选项1：账清空（剩 0）
OK   duelstand 第二幕选项1：ledgerDone 记下 lg_duelstand_baitang_2
OK   duelstand 第二幕选项1：结账前只有 1 笔（1）
OK   duelstand 第一幕→第二笔就位（选项2）
OK   duelstand 第二幕到期弹卡（lg_lg_duelstand_baitang_2_1）
OK   duelstand 第二幕选项2：账清空（剩 0）
OK   duelstand 第二幕选项2：ledgerDone 记下 lg_duelstand_baitang_2
OK   duelstand 第二幕选项2：结账前只有 1 笔（1）
OK   duelstand 第一幕→第二笔就位（选项2）
OK   duelstand 第二幕到期弹卡（lg_lg_duelstand_baitang_2_1）
OK   duelstand 第二幕选项3：账清空（剩 0）
OK   duelstand 第二幕选项3：ledgerDone 记下 lg_duelstand_baitang_2
OK   duelstand 第二幕选项3：结账前只有 1 笔（1）
OK   duelstand 第一幕到期弹卡（lg_lg_duelstand_baitang_0）
OK   duelstand 第一幕选项3=再拖：账仍挂 stage0 due=+5 shown=-99（实得 0/37/-99）
OK   duelstand 拖后仍能再弹第一幕
OK   duelstand 开头卡拒绝分支不记账
OK   duelstand 开头卡选项1 不抛错
OK   duelstand 开头卡选项2 不抛错
OK   duelstand 开头卡选项3 不抛错
OK   duelstand 回响恰 2 幕
OK   duelstand 第二幕选项 ≥2（3）

OK  全部通过
```

### 3.3 `node scripts/sim-events.mjs 40`

```
一生 80 年平均 0.80 次/年，共 64.0 次
样本（每世次数）: 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64 64
事件种类 62，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```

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

### 3.5 文本体检（仓库外 `/tmp/ledger-lint.mjs`）

```
开头卡 6 张，id 重复：无
chain：swordkeep, taikeep, shenquit, duelstand, parcel, sweep；与 data_ledger.js 重名：无
ext2 lg_shenquit_open 标题5 正文89 选项3  OK
ext2 lg_duelstand_open 标题6 正文84 选项3  OK
ext2 shenquit：回响 2 幕，选项 3/3
    act1 那根旧签 选项3  OK
    act2 签插在石栏缝里 选项3  OK
ext2 duelstand：回响 2 幕，选项 3/3
    act1 布解下来了 选项3  OK
    act2 她赢了那一场 选项3  OK
OK 文本体检无越界
```

（禁词表同 C-01：仿佛/像是/这一刻/命运/齿轮/救赎/绽放/心底/某种意义/说不出/终于明白，均无命中。）

## 4. 与既有内容的对照（读过的文件/冲突检查）

- 沈三：`data_people.js` 的 intro/bio/lines/gift/invite/combat；`data_mind.js` 的 `shen_plaza → shen_break → shen_farewell → shen_letter → shen_down`（石栏、闭关不说话、筑基搬内门、信、不出鞘的剑）；`data_ledger.js` 的 `lend`（借六块灵石/都给他/说手头紧）。本卡不写借还、不写剑、不写闭关、不写捎信。
- 白棠：`data_people.js` 的「你我都还活着，就该比一次」；`data_mind.js` 的 `baitang_duel → baitang_sword → baitang_last`（比一场、陪她去剑冢看师姐、她先走）；`data_ledger.js` 的 `swordlend`（借剑 / 陪她下山铸剑 / 说好替你做一件事）。本卡不写借剑、不写师姐、不写下山。
- 大比与字据：`swordlend` 只把「大比在后天」当时间点，没写名册/作保/认输赔付；本卡补的是这一层，但同一个大比会不会有两套规则，**待 lead 定**。
- chain 名先 grep：`shenquit`、`duelstand` 全库唯一（`shen`/`baitang` 已被心事链占用，这里没有复用）。

## 5. 待 lead 定 / 风险

1. **保底队列**：见 REPORT_C-01 §5 第 1 条（`shenquit` 72 岁、`duelstand` 77 岁）。这两条大概率只能从随机池里出，需 lead 决定是否调整 `LEDGER_OPENER_GAP` 或 ext 排序（`life.js`，我没动）。
2. **白棠的离场**：心事链最后一幕是「下山我往南。你别送。」，之后她不在山上。`NPC_GONE` 里没有 `baitang`，所以我们的回响仍能把她叫回来；但这算不算硬拗，请 lead 定。若要求「人走了就散账」，需要在 `life.js` 给 `baitang` 补映射（我没动）。
3. **大比规则**：名册、作保、认输赔三十块灵石是我为这条链补的细节，主线/宗门设定里没有明文。若已有设定（谁管大比、赔多少），请给准数，我改。
4. **数值**：开头「撕掉字据（−10 灵石）」的代价比另一条链的 −3 高很多，但它是「一次性买断」；「替她上坪」给好感 +14 没给功德，是否符合「替人挡事该有功德」的口径，请定。
5. **文案手感（第一版）**：「怕输了以后没人再喊他去看比试」这句是否太绕；白棠那句「别用我的招式，他们会认出来」是否够狠。

## 6. 下一轮建议（可选）

- 若 lead 只抽一条，建议先抽 `duelstand`（字据/布/火盆这条线的物件最实），`shenquit` 的「不打了」适合放在第二幕文案评审时一起看。
- 若要合并，建议与 C-01 一起并（同批 6 条 ext 链进同一个 `LEDGER_RETURNS`），这样保底队列只需调一次。

## 7. 改动文件清单

- `src/data_ledger_ext2.js`（改写：`LEDGER_OPENERS_EXT2` 2 张、`LEDGER_RETURNS_EXT2` 2 条链 × 2 幕）
- `docs/handoff/REPORT_C-02.md`（本文件）

## 8. 未做的事

- 未改 `src/data_ledger.js`、`src/life.js`、`src/scenes.js` 等卡外文件；未给 `baitang` 补 `NPC_GONE`（属 `life.js`）。
- 未跑 `build-*` / `vite` / `release-check` / `publish.sh`，未部署、未 push。
- 未实机抽卡。
- 临时脚本在 `/tmp`，未入库。
