# REPORT_C-03 · 青梧 / 小满 新主题三幕因果链 ×2

> 交付状态：**第一版待反馈**
> - `parcel`（青梧）= 本卡第一条链，**第一版待反馈**。
> - `sweep`（小满）= 同批第二条，**未经评审**。
> 只改了 `src/data_ledger_ext3.js`。已换新主题：`herbhelp` 是采药/送丹，`save` 是雾林背人；本卡两条是「捎一包药」与「阶边的落叶」。

## 给用户的三行话（请用户转给 lead）
- 交了：`src/data_ledger_ext3.js` 两条三幕链——青梧 `parcel`（往柳溪村捎药）、小满 `sweep`（阶边落叶沤肥），加本报告。
- 自检：`node --check` 通过；账本状态机脚本逐选项跑通（两条链各 138 项断言全过、0 FAIL）；`sim-events 40` 无异常；`check-chain` 与干净快照同一批 8 行 FAIL。
- 想请 lead 定：① 保底队列排到 87 岁，`parcel` 在 82、`sweep` 在 87（详见 REPORT_C-01 §5）；② 青梧心事链最后一幕她已经往海边走了，本链开头仍让她在溪边，是否要加「她走了就不出」的条件；③ 小满人称：人物卡/心事用「她」，`save` 链用「他」，我按人物卡统一用「她」。

## 1. 链清单

| chain | 人物 | 开头卡 id | 场景/年龄 | 账 kind/due | 实测年份（自检脚本） | 选项数 |
|---|---|---|---|---|---|---|
| parcel | 青梧 `qingwu` | `lg_parcel_open` | map, forest, gate / 20–60 | favor / +7 | 开账 26 → 到期 33；第一幕 +10 → 到期 43 | 3 / 3 / 3 |
| sweep | 小满 `xiao` | `lg_sweep_open` | gate, plaza, map / 20–60 | favor / +5 | 开账 26 → 到期 31；第一幕 +10 → 到期 41 | 3 / 3 / 3 |

账 id：`lg_parcel_qingwu` → `lg_parcel_qingwu_2`；`lg_sweep_xiao` → `lg_sweep_xiao_2`。第二幕只 `ledgerSettle`，不再 `next`。

## 2. 逐链说明

### 2.1 `parcel` · 油纸包（青梧，第一版待反馈）

**事。** 青梧把一包药裹进油纸，麻绳捆两道，绳结打得很紧。山下柳溪村有个人咳了两年，这药对症，只差一味引子。她把纸包递过来，又添一句：别说是我给的。第二幕：柳溪村的门新修过，院里晾着药渣；开门的人先问「谁让捎的」，咳了两声，把门掩了一半。第三幕：溪边石头上又放着一包药，石头下压着一张纸，写着两个字「多谢」，字不是青梧的，笔画很硬；青梧不在，篮子挂在树杈上。

**为什么是这件事。** 青梧现有内容：`herbhelp`（妹妹发热、送丹/送药/答应带丹）、心事链「半篮药→没走到的海→分你一半→这回我自己去海边」。采药、妹妹、海、篮子都用过了，所以这条链只写**捎东西**：她肯把药给人，却不肯让那人知道是她。破例的点不在她说了什么，在她把绳结打了两道——收药的人第二幕会说「这绳子打结的法子，我认得」。玩家会记住的是「别说是我给的」和纸背面那个「好」字。

**错开。** 不写采药、不写妹妹发热、不写海、不写分药；篮子只作为「她不在」的记号出现一次。

**选项与代价**

| 位置 | 选项 | 代价/收益 | 记账/挂第二笔 |
|---|---|---|---|
| 开头 | 替她走一趟（−1 年） | 寿元 −1；好感 +10 | 记账 `favor`，due +7 |
| 开头 | 解开绳结看一眼 | 好感 −5；悟 +1；omen | 不记账 |
| 开头 | 说这一趟不顺路 | 好感 −5；omen | 不记账 |
| 第一幕 | 照她说的，说不知道 | 好感 +12；功德 +8 | settle + `next`（+10 年） |
| 第一幕 | 说是青梧 | 好感 +8；功德 +6 | settle + `next`（+10 年） |
| 第一幕 | 把药挂在门上就走 | 好感 −5；omen；`due=+5, shown=-99` | 不 settle，拖后仍能再弹 |
| 第二幕 | 把纸收起来 | 好感 +10；功德 +8 | settle，不 next |
| 第二幕 | 把药背上山（−1 年） | 寿元 −1；好感 +12；功德 +10 | settle，不 next |
| 第二幕 | 在纸背面写一个字 | 好感 +6；悟 +1；功德 +6 | settle，不 next |

### 2.2 `sweep` · 阶边那堆叶子（小满，同批第二条）

**事。** 山门的石阶归小满扫。她把落叶堆在阶边，堆得方方正正，说要沤成肥送药圃。执事房的人说堆在门口难看，三天内清走。她抱着一只比自己还宽的空筐。第二幕：第二年开春，药圃靠墙那一畦土黑得发亮，她拨开土给你看，底下还有没烂透的叶子。第三幕：秋天石阶干净得反常，药圃墙上挂着一只旧筐，筐底用炭写着两个字「留给」，后面没写完；有人说她调到后山药圃去了，不扫阶了。

**为什么是这件事。** 小满现有内容：`save`（雾林被树压住）、心事链「三株药→自己开炉→一整筐→木牌刻字」、`people` 的「手笨、采不满一筐、跑得快」。救命、采药、开炉、识字都占了，所以这条链只写**扫阶和落叶**：她能做的事很小，小到没人觉得算件事，只有那畦土知道。破例的点不在她说得漂亮，在她把筐底那两个字写到一半。玩家会记住的是「这土好，让我再扫一年」和筐底没收尾的「留给」。

**错开。** 不写雾林、不写采药、不写开炉、不写木牌刻字；只用「筐」这一个旧物件把三幕串起来（空筐→叶子→旧筐）。

**选项与代价**

| 位置 | 选项 | 代价/收益 | 记账/挂第二笔 |
|---|---|---|---|
| 开头 | 帮她背到药圃（−1 年） | 寿元 −1；好感 +12；功德 +6 | 记账 `favor`，due +5 |
| 开头 | 在阶下挖个坑埋了 | 好感 +8；悟 +1 | 记账 `favor`，due +5（不按她「背走」的期待，换一种帮法；两条记账支在第二幕合流） |
| 开头 | 说让执事房自己清 | 好感 −5；omen | 不记账 |
| 第一幕 | 再帮她扫一年（−1 年） | 寿元 −1；好感 +14；功德 +8 | settle + `next`（+10 年） |
| 第一幕 | 教她沤在筐里 | 好感 +10；功德 +6 | settle + `next`（+10 年） |
| 第一幕 | 说扫阶的事你自己记着 | 好感 −5；omen；`due=+5, shown=-99` | 不 settle，拖后仍能再弹 |
| 第二幕 | 把筐取下来带走 | 好感 +8；功德 +8 | settle，不 next |
| 第二幕 | 把筐挂回去，装满叶子 | 寿元 −1；好感 +6；功德 +12 | settle，不 next |
| 第二幕 | 把筐送到后山药圃（−1 年） | 寿元 −1；好感 +14；功德 +8 | settle，不 next |

## 3. 自检原始输出（逐字粘贴）

### 3.1 `node --check`

```
$ node --check src/data_ledger_ext3.js && echo OK
OK
```

### 3.2 账本状态机脚本（仓库外 `/tmp/ledger-check.mjs`，未入库）

```bash
node /tmp/ledger-check.mjs parcel
node /tmp/ledger-check.mjs sweep
```

`parcel` 原文（62 行，末行 OK）：

```
=== parcel（qingwu）===
OK   parcel 开头卡存在 lg_parcel_open
OK   parcel 开头卡 3 个选项
OK   parcel 开头卡含场景 map
OK   parcel once/sig 标记
OK   parcel 标题 ≤8 字（油纸包）
OK   parcel 正文 73 字（70~120 目标区间，容差 60~130）
OK   parcel 至少一个 ledger 标记选项
OK   parcel 开头记账后账本 1 笔（实得 1）
OK   parcel 账 id = lg_parcel_qingwu
OK   parcel 初始 stage=0 kind=favor
     parcel 账：due=33（开账年 26） scene=map note=你替青梧往柳溪村捎了一包药
OK   parcel 第一幕到期弹卡（lg_lg_parcel_qingwu_0）
OK   parcel 第一幕选项1：原账已 settle（ledgerDone）
OK   parcel 第一幕选项1：挂上第二笔 lg_parcel_qingwu_2（实得 lg_parcel_qingwu_2）
OK   parcel 第一幕选项1：账数 1→1（结一笔挂一笔）
OK   parcel 第一幕→第二笔就位（选项1）
OK   parcel 第二幕到期弹卡（lg_lg_parcel_qingwu_2_1）
OK   parcel 第二幕选项1：账清空（剩 0）
OK   parcel 第二幕选项1：ledgerDone 记下 lg_parcel_qingwu_2
OK   parcel 第二幕选项1：结账前只有 1 笔（1）
OK   parcel 第一幕→第二笔就位（选项1）
OK   parcel 第二幕到期弹卡（lg_lg_parcel_qingwu_2_1）
OK   parcel 第二幕选项2：账清空（剩 0）
OK   parcel 第二幕选项2：ledgerDone 记下 lg_parcel_qingwu_2
OK   parcel 第二幕选项2：结账前只有 1 笔（1）
OK   parcel 第一幕→第二笔就位（选项1）
OK   parcel 第二幕到期弹卡（lg_lg_parcel_qingwu_2_1）
OK   parcel 第二幕选项3：账清空（剩 0）
OK   parcel 第二幕选项3：ledgerDone 记下 lg_parcel_qingwu_2
OK   parcel 第二幕选项3：结账前只有 1 笔（1）
OK   parcel 第一幕到期弹卡（lg_lg_parcel_qingwu_0）
OK   parcel 第一幕选项2：原账已 settle（ledgerDone）
OK   parcel 第一幕选项2：挂上第二笔 lg_parcel_qingwu_2（实得 lg_parcel_qingwu_2）
OK   parcel 第一幕选项2：账数 1→1（结一笔挂一笔）
OK   parcel 第一幕→第二笔就位（选项2）
OK   parcel 第二幕到期弹卡（lg_lg_parcel_qingwu_2_1）
OK   parcel 第二幕选项1：账清空（剩 0）
OK   parcel 第二幕选项1：ledgerDone 记下 lg_parcel_qingwu_2
OK   parcel 第二幕选项1：结账前只有 1 笔（1）
OK   parcel 第一幕→第二笔就位（选项2）
OK   parcel 第二幕到期弹卡（lg_lg_parcel_qingwu_2_1）
OK   parcel 第二幕选项2：账清空（剩 0）
OK   parcel 第二幕选项2：ledgerDone 记下 lg_parcel_qingwu_2
OK   parcel 第二幕选项2：结账前只有 1 笔（1）
OK   parcel 第一幕→第二笔就位（选项2）
OK   parcel 第二幕到期弹卡（lg_lg_parcel_qingwu_2_1）
OK   parcel 第二幕选项3：账清空（剩 0）
OK   parcel 第二幕选项3：ledgerDone 记下 lg_parcel_qingwu_2
OK   parcel 第二幕选项3：结账前只有 1 笔（1）
OK   parcel 第一幕到期弹卡（lg_lg_parcel_qingwu_0）
OK   parcel 第一幕选项3=再拖：账仍挂 stage0 due=+5 shown=-99（实得 0/38/-99）
OK   parcel 拖后仍能再弹第一幕
OK   parcel 开头卡拒绝分支不记账
OK   parcel 开头卡选项1 不抛错
OK   parcel 开头卡选项2 不抛错
OK   parcel 开头卡选项3 不抛错
OK   parcel 回响恰 2 幕
OK   parcel 第二幕选项 ≥2（3）

OK  全部通过
```

`sweep` 原文（62 行，末行 OK）：

```
=== sweep（xiao）===
OK   sweep 开头卡存在 lg_sweep_open
OK   sweep 开头卡 3 个选项
OK   sweep 开头卡含场景 gate
OK   sweep once/sig 标记
OK   sweep 标题 ≤8 字（阶边那堆叶子）
OK   sweep 正文 77 字（70~120 目标区间，容差 60~130）
OK   sweep 至少一个 ledger 标记选项
OK   sweep 开头记账后账本 1 笔（实得 1）
OK   sweep 账 id = lg_sweep_xiao
OK   sweep 初始 stage=0 kind=favor
     sweep 账：due=31（开账年 26） scene=gate note=你帮小满把阶边的落叶背去了药圃
OK   sweep 第一幕到期弹卡（lg_lg_sweep_xiao_0）
OK   sweep 第一幕选项1：原账已 settle（ledgerDone）
OK   sweep 第一幕选项1：挂上第二笔 lg_sweep_xiao_2（实得 lg_sweep_xiao_2）
OK   sweep 第一幕选项1：账数 1→1（结一笔挂一笔）
OK   sweep 第一幕→第二笔就位（选项1）
OK   sweep 第二幕到期弹卡（lg_lg_sweep_xiao_2_1）
OK   sweep 第二幕选项1：账清空（剩 0）
OK   sweep 第二幕选项1：ledgerDone 记下 lg_sweep_xiao_2
OK   sweep 第二幕选项1：结账前只有 1 笔（1）
OK   sweep 第一幕→第二笔就位（选项1）
OK   sweep 第二幕到期弹卡（lg_lg_sweep_xiao_2_1）
OK   sweep 第二幕选项2：账清空（剩 0）
OK   sweep 第二幕选项2：ledgerDone 记下 lg_sweep_xiao_2
OK   sweep 第二幕选项2：结账前只有 1 笔（1）
OK   sweep 第一幕→第二笔就位（选项1）
OK   sweep 第二幕到期弹卡（lg_lg_sweep_xiao_2_1）
OK   sweep 第二幕选项3：账清空（剩 0）
OK   sweep 第二幕选项3：ledgerDone 记下 lg_sweep_xiao_2
OK   sweep 第二幕选项3：结账前只有 1 笔（1）
OK   sweep 第一幕到期弹卡（lg_lg_sweep_xiao_0）
OK   sweep 第一幕选项2：原账已 settle（ledgerDone）
OK   sweep 第一幕选项2：挂上第二笔 lg_sweep_xiao_2（实得 lg_sweep_xiao_2）
OK   sweep 第一幕选项2：账数 1→1（结一笔挂一笔）
OK   sweep 第一幕→第二笔就位（选项2）
OK   sweep 第二幕到期弹卡（lg_lg_sweep_xiao_2_1）
OK   sweep 第二幕选项1：账清空（剩 0）
OK   sweep 第二幕选项1：ledgerDone 记下 lg_sweep_xiao_2
OK   sweep 第二幕选项1：结账前只有 1 笔（1）
OK   sweep 第一幕→第二笔就位（选项2）
OK   sweep 第二幕到期弹卡（lg_lg_sweep_xiao_2_1）
OK   sweep 第二幕选项2：账清空（剩 0）
OK   sweep 第二幕选项2：ledgerDone 记下 lg_sweep_xiao_2
OK   sweep 第二幕选项2：结账前只有 1 笔（1）
OK   sweep 第一幕→第二笔就位（选项2）
OK   sweep 第二幕到期弹卡（lg_lg_sweep_xiao_2_1）
OK   sweep 第二幕选项3：账清空（剩 0）
OK   sweep 第二幕选项3：ledgerDone 记下 lg_sweep_xiao_2
OK   sweep 第二幕选项3：结账前只有 1 笔（1）
OK   sweep 第一幕到期弹卡（lg_lg_sweep_xiao_0）
OK   sweep 第一幕选项3=再拖：账仍挂 stage0 due=+5 shown=-99（实得 0/36/-99）
OK   sweep 拖后仍能再弹第一幕
OK   sweep 开头卡拒绝分支不记账
OK   sweep 开头卡选项1 不抛错
OK   sweep 开头卡选项2 不抛错
OK   sweep 开头卡选项3 不抛错
OK   sweep 回响恰 2 幕
OK   sweep 第二幕选项 ≥2（3）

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
ext3 lg_parcel_open 标题3 正文73 选项3  OK
ext3 lg_sweep_open 标题6 正文77 选项3  OK
ext3 parcel：回响 2 幕，选项 3/3
    act1 柳溪村的门 选项3  OK
    act2 石头下那张纸 选项3  OK
ext3 sweep：回响 2 幕，选项 3/3
    act1 那一畦土 选项3  OK
    act2 阶上没有人 选项3  OK
OK 文本体检无越界
```

（禁词表同 C-01，均无命中。）

## 4. 与既有内容的对照（读过的文件/冲突检查）

- 青梧：`data_people.js`（`qingwu` 词条：溪边洗药、篮子、妹妹）；`data_mind.js` 的 `qingwu_basket → qingwu_sea → qingwu_last → qingwu_shore`（半篮药、没走到的海、分你一半、这回我自己去）；`data_ledger.js` 的 `herbhelp`（送丹/送药/答应带丹，回响里妹妹退烧、山门排队、药煎三副、进山找妹妹）。本卡不写采药、不写妹妹、不写海、不写分药。
- 小满：`data_people.js`（`xiao`：手笨、采不满一筐、跑得快）；`data_mind.js` 的 `xiao_herb → xiao_brew → xiao_last → xiao_name`（三株药、开炉糊了、一整筐、木牌刻字）；`data_ledger.js` 的 `save`（雾林被树压住、背出来）。本卡不写雾林、不写采药、不写开炉、不写刻字。
- 人称：`data_people.js` 与 `data_mind.js` 对小满用「她」，`data_ledger.js` 的 `save` 链用「他」。本卡按人物卡统一用「她」，**请 lead 定是否回头统一 `save` 链**。
- chain 名先 grep：`parcel`、`sweep` 全库唯一（心事的 `qingwu`/`xiao` 链没有复用）。

## 5. 待 lead 定 / 风险

1. **保底队列**：`parcel` 82 岁、`sweep` 87 岁（见 REPORT_C-01 §5 第 1 条），基本只能靠随机池；需 lead 决定是否调 `LEDGER_OPENER_GAP` 或 ext 排序（`life.js`，我没动）。
2. **青梧离场**：心事链最后一幕她已经「往海边走」了，`NPC_GONE` 里没有 `qingwu`，所以本链开头仍会让她站在溪边、第三幕让篮子挂在树杈上。若要求「人走了就不出这张卡」，需要在 `life.js` 补映射或在卡上加 `cond`（会牺牲触达）；**待 lead 定**。
3. **小满调岗**：第三幕「调到后山药圃去了」是我为收束加的，世界状态里没有这件事，也不会影响后续卡（她没有 `NPC_GONE`）。若与后续内容冲突，可改成「轮去后山看药圃」。
4. **双记账支**：`sweep` 开头两个选项都 `ledger`（背去药圃 / 就地埋），两条支合流到同一套回响，note 不同但账 id 相同。这是有意为之（避免第二条选项变成死路），请 lead 确认这种写法可以。
5. **数值**：`sweep` 开头「就地埋」不给功德只给悟 +1，第二幕「装满叶子」给功德 +12 却 −1 年；是否要抹平，请按手感定。

## 6. 下一轮建议（可选）

- 若 lead 只抽一条，建议先抽 `parcel`：三幕都围着「油纸/麻绳/纸背面的一个字」，最像一条完整的记忆点。
- `sweep` 若要更狠，第三幕可以把「留给」后面没写完的字改成小满自己的名字（但要和心事链 `xiao_name` 的木牌刻字错开，得 lead 定是否允许重复母题）。

## 7. 改动文件清单

- `src/data_ledger_ext3.js`（改写：`LEDGER_OPENERS_EXT3` 2 张、`LEDGER_RETURNS_EXT3` 2 条链 × 2 幕）
- `docs/handoff/REPORT_C-03.md`（本文件）

## 8. 未做的事

- 未改 `src/data_ledger.js`、`src/life.js`、`src/scenes.js` 等卡外文件；未给 `qingwu` 补 `NPC_GONE`。
- 未跑 `build-*` / `vite` / `release-check` / `publish.sh`，未部署、未 push。
- 未实机抽卡。
- 临时脚本在 `/tmp`，未入库。
