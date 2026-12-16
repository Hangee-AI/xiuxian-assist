# 《灵墟》主线 2.0 扩写文本 · 第二批（S-07）

> 2026-12-15 · S 轨 · 分支 `deliver/S-07` · 基线 `acc01e5`
> 范围：S-02 的 53 个节点位里，S-05 已写 15 张；本批把**剩余 20 个节点位**写成完整卡，编号按总序号顺延为 `q2_54`–`q2_73`。
> 只写本文档 + `docs/handoff/REPORT_S-07.md`；`src/` 一个字节没动。
> 接入：K-08。本文只给文本、旗标、账与接线建议，不写 `life.js`。

---

## 0. 编号与叠加关系

### 0.1 为什么从 `q2_54` 起

S-02 的 53 个节点位，编号是 S-02 表里的 #1–#53；S-05 已写其中 15 张新的 `q2_*`。本批把剩余 20 个节点位全部写成卡，按**总序号**顺延为 `q2_54`–`q2_73`。S-02 原来的 `q2_03` / `q2_05` 等是**设计位号**，保留在下面的映射表里，不再作为新卡 id；这样新卡 id 不与 S-05 已交付的 `q2_01`–`q2_28` 撞车，也不会出现两个 `q2_03`。

### 0.2 叠加关系

| 层 | 数量 | 说明 |
|---|---|---|
| S-02 设计节点位 | 53 | 18 个旧 `s*` + 35 个新 `q2_*` |
| S-05 已写 | 15 | `q2_01`–`q2_28` 中的 15 张 |
| 本批 S-07 | 20 | 剩余 20 个设计位，编号 `q2_54`–`q2_73` |
| 覆盖 | 53/53 | 18 旧 + 15 S-05 + 20 本批 = 53 个设计位全部有卡文本 |

- 按"新卡张数"计：本批 **+20 张**；按"S-02 设计位 + 本批新卡"的加法口径，卡文本总数为 **73**（53 + 20）。两种口径都写在报告里，避免与 lead 的计数方式打架。
- S-02 底稿在 `main` 与 `deliver/w2-S0205` 内容一致（`git diff` 为空），本批**不覆盖** `docs/lore/main-quest-2.md`，只按卡指定的路径新建本文件。合并顺序：S-02 底稿 → S-05 第一批 → 本批 S-07。

### 0.3 20 张的映射

| 新 id | S-02 # | 旧设计 id | 章 | 年龄 | 地点 |
|---|---|---|---|---|---|
| `q2_54_water` | 6 | `q2_03_water` | 山门 | 21 | gate |
| `q2_55_dog` | 9 | `q2_05_dog` | 山门 | 24 | gate |
| `q2_56_wound` | 11 | `q2_07_wound` | 山门 | 27 | sword |
| `q2_57_bigmeet2` | 13 | `q2_09_bigmeet2` | 山门 | 30 | plaza |
| `q2_58_roster` | 16 | `q2_11_roster` | 内门 | 32 | library |
| `q2_59_duel` | 20 | `q2_13_duel` | 内门 | 34 | plaza |
| `q2_60_pill` | 21 | `q2_14_pill` | 内门 | 35 | alchemy |
| `q2_61_tax` | 24 | `q2_16_tax` | 内门 | 37 | plaza |
| `q2_62_fire` | 26 | `q2_18_fire` | 内门 | 39 | alchemy |
| `q2_63_shift` | 32 | `q2_21_shift` | 山底 | 47 | tribulation |
| `q2_64_oldcase` | 36 | `q2_24_oldcase` | 山底 | 50 | plaza |
| `q2_65_mirror` | 37 | `q2_25_mirror` | 山底 | 51 | realm |
| `q2_66_name` | 40 | `q2_27_name` | 山底 | 54 | library |
| `q2_67_tribprep` | 43 | `q2_29_tribprep` | 井口 | 56 | tribulation |
| `q2_68_shoes` | 44 | `q2_30_shoes` | 井口 | 57 | tribulation |
| `q2_69_firstday` | 46 | `q2_31_firstday` | 井口 | 59 | gate |
| `q2_70_written` | 48 | `q2_32_written` | 井口 | 65 | plaza |
| `q2_71_lastwatch` | 50 | `q2_33_lastwatch` | 井口 | 71 | tribulation |
| `q2_72_heir` | 51 | `q2_34_heir` | 井口 | 73 | gate |
| `q2_73_lastlight` | 52 | `q2_35_lastlight` | 井口 | 74 | gate |

> 本批章数：山门 4 / 内门 5 / 山底 4 / 井口 7。加 S-05 的 5/5/5/0 与 18 个旧节点，四章回到 S-02 的 13/15/13/12。

---

## 1. 通用口径

- 卡片与 `STORY` 同构：`id / at / when / scene / title / body / opts[{t,res,fx}]`；`when` 只读境界、旗标、地点、`seen`，不新增顶层 state 字段。
- 每张卡三个选项；每个选项至少一个真实代价；拒绝/绕开也有代价。
- 数值克制：功德 ≤8、悟 ≤2、业力 ±1、灵石 ±2~5、寿元 1~2 年；`addSpanYears` 只在明确"补回/折寿"处用。
- `log` 只用 `deed / omen / bond / grudge`；有 `who` 时第三参传 id。
- 人物只用现有 id：`zhao / shen / chen / xiao / nvzi / laozu / baitang / jiangyi / peiqi / elder_03 / zhouyan`。
- 物品只用现有袋内键：`pill` / `herb` / `jade` / `charm` / `tally`；本批不发新物品，也不新建物品 id。
- 年份一律 `y(s)+n`，不写死。

---

## 2. 山门（4 张）

### q2_54_water · 挑水

| 项 | 值 |
|---|---|
| 触发 | 21 岁，冬；`scene: 'gate'`；`when: !flagOf(s,'q2_water_paid') && !flagOf(s,'q2_water_carried') && !flagOf(s,'q2_water_left')` |
| 地点 | `gate` |
| 冲突 | 内门弟子滑倒，水洒了，让你赔 |
| 代价 | 灵石 / 一年 / 被记名 |
| 分支 | 赔→好感；挑→功德；走→被记名 |
| 旗标 | `q2_water_paid` / `q2_water_carried` / `q2_water_left` |
| 账 | 无；`q2_61_tax` 的执法堂线可读到"被记名" |
| 回响 | `q2_61_tax`（年例被扣时多一句"你名下还有一笔水"） |
| 接线 | `code: 需接线`（新增 `STORY` 节点） |

**正文**

> 冬天石阶结冰，你挑水上山。一个内门弟子从上面下来，脚下一滑，两桶水全泼了。他坐在地上，先看自己的袍子，再看你。执事房的人从廊下探出头，又缩回去。

**选项**

| # | 选项 | 结果 | 效果建议 |
|---|---|---|---|
| A | 赔两块灵石（−2 灵石） | 他接过灵石，掂了掂，没说谢。执事房在册子上记了一笔：外门赔水。 | `spendLingshi(s,2)`；`setFlag(s,'q2_water_paid')`；`log(s,'deed','你赔了内门弟子两桶水的钱。')` |
| B | 替他挑一个月（−1 年） | 你挑了三十天。最后一趟，他站在阶上，往旁边让了半步。 | `spend(s,1)`；`gainMerit(s,4)`；`setFlag(s,'q2_water_carried')`；`log(s,'deed','你替内门弟子挑了一个月的水。')` |
| C | 说不是我的错，走开 | 第二天，你名字后面多了一个小字。墨很淡，不仔细看看不出来。 | `ensure(s).karma += 1`；`setFlag(s,'q2_water_left')`；`log(s,'omen','水洒了，你说不是你的错，走开了。')` |

---

### q2_55_dog · 山门的狗

| 项 | 值 |
|---|---|
| 触发 | 24 岁；`scene: 'gate'`；`when: !flagOf(s,'q2_dog_buried') && !flagOf(s,'q2_dog_dropped') && !flagOf(s,'q2_dog_sent')` |
| 地点 | `gate` |
| 冲突 | 老狗快死了，执事让杂役处理 |
| 代价 | 一年 / 业力 / 欠守台老人一次 |
| 分支 | 埋→功德；扔→业 +1；送→守台老人好感 |
| 旗标 | `q2_dog_buried` / `q2_dog_dropped` / `q2_dog_sent` |
| 账 | 无 |
| 回响 | `q2_67_tribprep`（守台老人留下的纸里，多一句"那条狗"） |
| 接线 | `code: 需接线` |

**正文**

> 山门那条老狗趴在灶房后头，眼睛半睁。执事说，处理了，别让它死在门口。狗脖子上有一截旧绳，磨得发亮。你蹲下去，它没动，只把尾巴抬了一下。

**选项**

| # | 选项 | 结果 | 效果建议 |
|---|---|---|---|
| A | 埋到后山（−1 年） | 你挖了半日，土冻得硬。埋完，你把那截旧绳解下来，放在坟头。 | `spend(s,1)`；`gainMerit(s,6)`；`setFlag(s,'q2_dog_buried')`；`log(s,'deed','你把山门那条老狗埋到了后山。')` |
| B | 扔到山下 | 你把它装进麻袋，背到山道拐弯处。回来时麻袋空了，手上还有一股味。 | `ensure(s).karma += 1`；`setFlag(s,'q2_dog_dropped')`；`log(s,'omen','你把那条老狗扔到了山下。')` |
| C | 送到渡劫台 | 守台老人看了一眼，说放这儿吧。他把它抱到孤峰下，和那堆纸放在一起。 | `bond(s,'laozu',4)`；`setFlag(s,'q2_dog_sent')`；`log(s,'deed','你把老狗送到了渡劫台。','laozu')` |

---

### q2_56_wound · 旧伤

| 项 | 值 |
|---|---|
| 触发 | 27 岁；到过剑冢；`scene: 'sword'`；`when: !flagOf(s,'q2_hand_cured') && !flagOf(s,'q2_hand_wound') && !flagOf(s,'q2_hand_kept')` |
| 地点 | `sword` |
| 冲突 | 练剑伤了手，药钱 5 灵石 |
| 代价 | 5 灵石 / 留伤 / 一年 |
| 分支 | 买药→愈；硬撑→伤留到台上；求守剑人→好感 |
| 旗标 | `q2_hand_cured` / `q2_hand_wound` / `q2_hand_kept` |
| 账 | 无 |
| 回响 | `q2_67_tribprep`（答"你怕死吗"时，手伤多一句） |
| 接线 | `code: 需接线` |

**正文**

> 剑柄滑了一下，虎口裂开。血滴在石头上，很快渗进去。丹房的药价写在木牌上：金疮药，五块。守剑人站在剑冢门口，看见了，没过来。风从剑冢里出来，带着铁锈味。

**选项**

| # | 选项 | 结果 | 效果建议 |
|---|---|---|---|
| A | 买药（−5 灵石） | 药粉撒上去，疼得你手抖。第二天握剑，虎口结了一层薄痂。 | `spendLingshi(s,5)`；`setFlag(s,'q2_hand_cured')`；`log(s,'deed','你花五块灵石买了金疮药。')` |
| B | 硬撑 | 你用布条缠了两圈，继续练。阴天的时候，那道口子会发痒。 | `ensure(s).wu += 1`；`setFlag(s,'q2_hand_wound')`；`log(s,'omen','虎口裂了，你用布条缠上，继续练。')` |
| C | 求守剑人（−1 年） | 她看了一眼，说这点伤也来。她给了你一小瓶药，瓶底有灰。你在剑冢坐了一年。 | `spend(s,1)`；`bond(s,'nvzi',6)`；`setFlag(s,'q2_hand_kept')`；`log(s,'bond','你向守剑人讨了一瓶药，在剑冢坐了一年。','nvzi')` |

---

### q2_57_bigmeet2 · 第二次大比

| 项 | 值 |
|---|---|
| 触发 | 30 岁；`scene: 'plaza'`；`when: !flagOf(s,'q2_zhou_hit') && !flagOf(s,'q2_zhou_yield') && !flagOf(s,'q2_zhou_give')` |
| 地点 | `plaza` |
| 冲突 | 台上对手是周砚 |
| 代价 | 一年 / 受伤 / 被看轻 |
| 分支 | 真打→伤；让→他记着；认输→被记 |
| 旗标 | `q2_zhou_hit` / `q2_zhou_yield` / `q2_zhou_give` |
| 账 | 无 |
| 回响 | `rv_meet_2`（周砚下一幕多一句"那年台上"） |
| 接线 | `code: 需接线` |

**正文**

> 签筒转了一圈，你抽出周砚的名字。他站在台上，剑还没出鞘，先看了你一眼。台下有人喊他的名字，也有人喊你的。风把台边的旗吹得贴在杆上。

**选项**

| # | 选项 | 结果 | 效果建议 |
|---|---|---|---|
| A | 真打（−1 年） | 你们拆了四十招。最后一下他收了半寸，你没收。他的肩胛青了一块，你的手也麻了。 | `spend(s,1)`；`addFavor(s,'zhouyan',6)`；`ensure(s).wu += 1`；`setFlag(s,'q2_zhou_hit')`；`log(s,'deed','大比台上，你和周砚真打了一场。','zhouyan')` |
| B | 让三招 | 你退了三次。台下有人看出来，嘘了一声。周砚赢了，下台时没笑。 | `addFavor(s,'zhouyan',8)`；`setFlag(s,'q2_zhou_yield')`；`log(s,'omen','大比台上，你让了周砚三招。','zhouyan')` |
| C | 认输 | 你把剑插回鞘里，说打不过。裁判看了你一眼，记下了。 | `gainMerit(s,4)`；`setFlag(s,'q2_zhou_give')`；`log(s,'deed','大比台上，你向周砚认了输。','zhouyan')` |

---

## 3. 内门（5 张）

### q2_58_roster · 第七行

| 项 | 值 |
|---|---|
| 触发 | 32 岁；进过藏经阁；`scene: 'library'`；`when: !flagOf(s,'q2_roster_copied') && !flagOf(s,'q2_roster_asked') && !flagOf(s,'q2_roster_burned')` |
| 地点 | `library` |
| 冲突 | 旧名册前六个名字都被同一种笔法划掉 |
| 代价 | 一年 / 得罪掌门 / 业 +1 |
| 分支 | 抄→悟；问→被压下；烧→业 +1 |
| 旗标 | `q2_roster_copied` / `q2_roster_asked` / `q2_roster_burned` |
| 账 | 无 |
| 回响 | `s09_seventh` / `s10_paper`（各多一句"那六个名字"） |
| 接线 | `code: 需接线` |

**正文**

> 旧名册摊在桌上，前六行都被划掉，最后一笔拖得很长。第七行空着，纸面有一道压痕。窗外有人在扫地，扫帚一下一下，扫到墙根就停了。

**选项**

| # | 选项 | 结果 | 效果建议 |
|---|---|---|---|
| A | 抄下来（−1 年） | 你抄到天黑。六个名字里，有两个和剑碑上磨掉的笔画对得上。 | `spend(s,1)`；`ensure(s).wu += 1`；`setFlag(s,'q2_roster_copied')`；`log(s,'deed','你抄下了旧名册上被划掉的六个名字。')` |
| B | 去问掌门 | 掌门看了一眼，说旧账。他把册子合上，压在手底下，没再抬头。 | `gainMerit(s,4)`；`setFlag(s,'q2_roster_asked')`；`log(s,'omen','你拿旧名册去问掌门。他说：旧账。')` |
| C | 烧掉 | 你把它塞进炉膛。纸卷起来，火苗从第七行开始烧。 | `ensure(s).karma += 1`；`setFlag(s,'q2_roster_burned')`；`log(s,'omen','你把那本旧名册烧了。')` |

---

### q2_59_duel · 月试

| 项 | 值 |
|---|---|
| 触发 | 34 岁；`scene: 'plaza'`；`when: !flagOf(s,'q2_bt_hit') && !flagOf(s,'q2_bt_yield') && !flagOf(s,'q2_bt_give')` |
| 地点 | `plaza` |
| 冲突 | 对手是白棠，点到为止 |
| 代价 | 一年 / 被她记住 / 被看轻 |
| 分支 | 真打→她记住；让→好感；认输→无功 |
| 旗标 | `q2_bt_hit` / `q2_bt_yield` / `q2_bt_give` |
| 账 | 无 |
| 回响 | `baitang_sword`（白棠心事多一句"月试那场"） |
| 接线 | `code: 需接线` |

**正文**

> 月试排在午后。白棠站在对面，剑尖朝下，手腕上缠着一块旧布。裁判说点到为止。她抬眼看你，等你先动。台边的石缝里长着一丛草。

**选项**

| # | 选项 | 结果 | 效果建议 |
|---|---|---|---|
| A | 真打（−1 年） | 你逼到她腕边，收住了。她手背红了一道，没吭声。下台时她回头看了你一眼。 | `spend(s,1)`；`bond(s,'baitang',6)`；`ensure(s).wu += 1`；`setFlag(s,'q2_bt_hit')`；`log(s,'deed','月试台上，你把白棠逼到腕边，收住了。','baitang')` |
| B | 让三招 | 你退了三步。她看出来，第四招停了，说：不用让。她还是赢了。 | `bond(s,'baitang',10)`；`gainMerit(s,4)`；`setFlag(s,'q2_bt_yield')`；`log(s,'bond','月试台上，你让了白棠三招。','baitang')` |
| C | 认输 | 你把剑收了，说打不过。她站了一会儿，也把剑收了。 | `gainMerit(s,2)`；`setFlag(s,'q2_bt_give')`；`log(s,'deed','月试台上，你向白棠认了输。','baitang')` |

---

### q2_60_pill · 守一夜炉

| 项 | 值 |
|---|---|
| 触发 | 35 岁；进过丹房；`scene: 'alchemy'`；`when: !flagOf(s,'q2_fire_kept') && !flagOf(s,'q2_fire_slept') && !flagOf(s,'q2_fire_xiao')` |
| 地点 | `alchemy` |
| 冲突 | 陈执事让你守炉，火一夜不能断 |
| 代价 | 一年 / 炉废 / 小满受伤 |
| 分支 | 守→好感；睡→炉废；叫小满→小满受伤 |
| 旗标 | `q2_fire_kept` / `q2_fire_slept` / `q2_fire_xiao` |
| 账 | 无 |
| 回响 | `s08_chen` / `q2_62_fire`（各多一句"那一炉"） |
| 接线 | `code: 需接线` |

**正文**

> 陈执事把炉门关上，只留一道缝。他说这炉丹要熬到天亮，火不能断。炉边的蒲团是旧的，中间凹下去一块。他走的时候，把钥匙放在你手边。

**选项**

| # | 选项 | 结果 | 效果建议 |
|---|---|---|---|
| A | 守一夜（−1 年） | 你添了七次柴。天亮时炉盖上的灰是白的，火还稳着。陈执事来开门，看了一眼，说：还行。 | `spend(s,1)`；`bond(s,'chen',8)`；`gainMerit(s,4)`；`setFlag(s,'q2_fire_kept')`；`log(s,'deed','你替陈执事守了一夜炉。','chen')` |
| B | 睡着 | 你醒的时候，火只剩一点红。炉里的丹裂了，陈执事没骂，只把炉门重新关上。 | `ensure(s).karma += 1`；`setFlag(s,'q2_fire_slept')`；`log(s,'omen','守炉时你睡着了，炉里的丹裂了。','chen')` |
| C | 叫小满来替 | 小满守到后半夜。他添柴时手伸得太里，袖口烧了一块。你天亮回来，他坐在门槛上，没说话。 | `bond(s,'xiao',4)`；`setFlag(s,'q2_fire_xiao')`；`log(s,'omen','你叫小满替你守炉，他烧了袖口。','xiao')` |

---

### q2_61_tax · 年例

| 项 | 值 |
|---|---|
| 触发 | 37 岁；`scene: 'plaza'`；`when: !flagOf(s,'q2_tax_paid') && !flagOf(s,'q2_tax_checked') && !flagOf(s,'q2_tax_reported')` |
| 地点 | `plaza` |
| 冲突 | 年例被扣，管事的说账上记着你欠 |
| 代价 | 4 灵石 / 一年 / 记过 |
| 分支 | 认→补钱；查→得罪人；闹→分期还 |
| 旗标 | `q2_tax_paid` / `q2_tax_checked` / `q2_tax_reported` |
| 账 | C 落 `lg_tax_owed`（pact，执事房，`y(s)+6`） |
| 回响 | `q2_64_oldcase`（旧案里多一句"年例那本账"） |
| 接线 | `code: 需接线` |

**正文**

> 年例发下来，你的那一份少了一半。管事翻着账本，说你去年领过两回。你记得只领过一回。账本上的字很小，墨是新的，纸角还卷着。管事的手指在算盘上停了一下。

**选项**

| # | 选项 | 结果 | 效果建议 |
|---|---|---|---|
| A | 认下，补四块（−4 灵石） | 你把灵石补上。管事把账本合上，说：明年记着。他收钱的手很快。 | `spendLingshi(s,4)`；`setFlag(s,'q2_tax_paid')`；`log(s,'deed','年例少了一半，你补了四块灵石。')` |
| B | 查账（−1 年） | 你查了半年。那两回的笔迹不一样，第二回的“你”字少了最后一钩。管事不再让你进账房。 | `spend(s,1)`；`ensure(s).wu += 1`；`setFlag(s,'q2_tax_checked')`；`log(s,'omen','你查年例的账，查出两回笔迹不一样。')` |
| C | 闹到执法堂 | 执法长老来了，问了半个时辰。管事把多的那份吐出来，记了你一笔。长老让你分六年补上。 | `gainMerit(s,6)`；`bond(s,'elder_03',4)`；`setFlag(s,'q2_tax_reported')`；`ledgerAdd(s,{id:'lg_tax_owed',kind:'pact',who:null,name:'执事房',amount:1,due:y(s)+6,scene:'plaza',note:'执法堂让你分六年补上年例'})`；`log(s,'deed','你把年例的事闹到了执法堂。','elder_03')` |

---

### q2_62_fire · 丹房走火

| 项 | 值 |
|---|---|
| 触发 | 39 岁；进过丹房；`scene: 'alchemy'`；`when: !flagOf(s,'q2_fire_saved') && !flagOf(s,'q2_fire_person') && !flagOf(s,'q2_fire_called')` |
| 地点 | `alchemy` |
| 冲突 | 火从炉后起来，先救炉还是先救人 |
| 代价 | 一年 / 炉废 / 小满受伤 |
| 分支 | 救炉→丹保住，人伤；救人→炉废；叫人→火上梁 |
| 旗标 | `q2_fire_saved` / `q2_fire_person` / `q2_fire_called` |
| 账 | 无 |
| 回响 | `s08_chen` / `q2_60_pill`（各多一句"走火那晚"） |
| 接线 | `code: 需接线` |

**正文**

> 火从炉后头起来，先烧着了一堆旧蒲团。炉里还有一炉丹，炉边躺着看火的小满，他被烟呛得直咳。门在另一头，火还没封住。烟从梁上往下压。

**选项**

| # | 选项 | 结果 | 效果建议 |
|---|---|---|---|
| A | 先救炉 | 你把炉门关上，拖到墙角。丹保住了。小满自己爬出来，手背上烫了一片。 | `spend(s,1)`；`bond(s,'chen',8)`；`ensure(s).karma += 1`；`setFlag(s,'q2_fire_saved')`；`log(s,'omen','丹房走火，你先救了炉。','chen')` |
| B | 先救人 | 你把他拖出门。回头看，炉里的丹裂了，火从炉盖缝里往外舔。 | `bond(s,'xiao',10)`；`gainMerit(s,8)`；`setFlag(s,'q2_fire_person')`；`log(s,'deed','丹房走火，你先把小满拖了出去。','xiao')` |
| C | 去叫陈执事 | 你跑到丹房外喊人。陈执事来的时候，火已经上了梁。他没说话，先去看小满。 | `spend(s,1)`；`bond(s,'chen',4)`；`setFlag(s,'q2_fire_called')`；`log(s,'deed','丹房走火，你去叫了陈执事。','chen')` |

---

## 4. 山底（4 张）

### q2_63_shift · 守井一夜

| 项 | 值 |
|---|---|
| 触发 | 47 岁；`scene: 'tribulation'`；`when: !flagOf(s,'q2_well_answered') && !flagOf(s,'q2_well_silent') && !flagOf(s,'q2_well_plugged')` |
| 地点 | `tribulation` |
| 冲突 | 井里有人叫你的名字，一声比一声近 |
| 代价 | 一年 / 业 +1 / 什么都不做 |
| 分支 | 应→折寿；不应→悟；堵→业 +1 |
| 旗标 | `q2_well_answered` / `q2_well_silent` / `q2_well_plugged` |
| 账 | 无 |
| 回响 | `q2_67_tribprep`（三问多一句"井里那声答应"） |
| 接线 | `code: 需接线` |

**正文**

> 井口的风往上冒，带着一点暖。你坐在石台上，听见下面有人叫你的名字。第一声很远，第二声近了一点，第三声像在井沿底下。石台上有一层薄水。

**选项**

| # | 选项 | 结果 | 效果建议 |
|---|---|---|---|
| A | 应一声 | 你应了一声。风停了一下，井里传来一声很轻的答应，像你自己的。 | `spend(s,1)`；`setFlag(s,'q2_well_answered')`；`log(s,'omen','井里有人叫你，你应了一声。')` |
| B | 不应 | 你坐着没动。那声音叫到第七遍，停了。天亮时井沿上有一层白霜。 | `ensure(s).wu += 1`；`setFlag(s,'q2_well_silent')`；`log(s,'omen','井里有人叫你，你坐着没应。')` |
| C | 用布堵耳朵 | 你把袖口撕下来，塞住耳朵。声音还在，只是远了。第二天你掏耳朵，布上有一层黑。 | `ensure(s).karma += 1`；`setFlag(s,'q2_well_plugged')`；`log(s,'omen','井里有人叫你，你用布堵住了耳朵。')` |

---

### q2_64_oldcase · 旧案

| 项 | 值 |
|---|---|
| 触发 | 50 岁；`scene: 'plaza'`；`when: !flagOf(s,'q2_case_testify') && !flagOf(s,'q2_case_silent') && !flagOf(s,'q2_case_deal')` |
| 地点 | `plaza` |
| 冲突 | 一桩旧案翻出来，牵涉执法长老 |
| 代价 | 得罪执法长老 / 业 +1 / 欠一个人情 |
| 分支 | 作证→业 −1；沉默→业 +1；换条件→人情 |
| 旗标 | `q2_case_testify` / `q2_case_silent` / `q2_case_deal` |
| 账 | 无 |
| 回响 | `s09_seventh` / `q2_61_tax`（执法堂旧事多一句） |
| 接线 | `code: 需接线` |

**正文**

> 执法堂把一桩旧案翻出来，案卷里有你的名字，也有执法长老的。他们问你那天看见什么。廊下站着几个人，谁也没看你。案卷的边角卷着，绳子松了。

**选项**

| # | 选项 | 结果 | 效果建议 |
|---|---|---|---|
| A | 作证 | 你把那天的事说了。执法长老没看你，手指在案卷边上敲了两下。散堂后，没人跟你走同一条路。 | `gainMerit(s,8)`；`ensure(s).karma = Math.max(0, ensure(s).karma - 1)`；`bond(s,'elder_03',-6)`；`setFlag(s,'q2_case_testify')`；`log(s,'deed','旧案重审，你作了证。','elder_03')` |
| B | 沉默 | 你说记不清了。他们让你按了手印。回去的路上，执法长老从后面赶上来，和你并排走了一段，什么也没说。 | `ensure(s).karma += 1`；`setFlag(s,'q2_case_silent')`；`log(s,'omen','旧案重审，你说记不清了。','elder_03')` |
| C | 换一个条件 | 你说可以作证，但要换一个人情。执法长老看了你一会儿，说：你说。你没当场说。 | `gainMerit(s,4)`；`bond(s,'elder_03',4)`；`setFlag(s,'q2_case_deal')`；`log(s,'omen','旧案重审，你答应作证，但换一个人情。','elder_03')` |

---

### q2_65_mirror · 镜中人

| 项 | 值 |
|---|---|
| 触发 | 51 岁；进过后山；`scene: 'realm'`；`when: !flagOf(s,'q2_mirror_asked') && !flagOf(s,'q2_mirror_left') && !flagOf(s,'q2_mirror_broke')` |
| 地点 | `realm` |
| 冲突 | 秘境深处照见自己老年的样子 |
| 代价 | 悟 / 业 +1 / 什么都不做 |
| 分支 | 问→悟 +2；走→悟 +1；砸→业 +1 |
| 旗标 | `q2_mirror_asked` / `q2_mirror_left` / `q2_mirror_broke` |
| 账 | 无 |
| 回响 | `s12_cave` / `q2_67_tribprep`（各多一句"镜子里那个你"） |
| 接线 | `code: 需接线` |

**正文**

> 秘境深处有一面石镜，镜面很暗。你走近，镜子里的人比你老，头发白了一半，正低头看自己的手。他抬起头，像在等你先开口。洞里没有风，火把也不晃。

**选项**

| # | 选项 | 结果 | 效果建议 |
|---|---|---|---|
| A | 问他一句话 | 你问他后来怎么样。他张嘴，没有声音。镜面上起了一层雾，你只看见自己的嘴形。 | `ensure(s).wu += 2`；`setFlag(s,'q2_mirror_asked')`；`log(s,'omen','你问镜子里那个老年的自己，他没有出声。')` |
| B | 走开 | 你退了两步，转身。身后没有脚步声，只有水滴在石头上的声音。 | `ensure(s).wu += 1`；`setFlag(s,'q2_mirror_left')`；`log(s,'deed','你从石镜前走开了。')` |
| C | 砸了镜子 | 你捡起石头砸过去。镜面裂了，碎片里每一块都有一个你，都在低头看手。 | `ensure(s).karma += 1`；`setFlag(s,'q2_mirror_broke')`；`log(s,'evil','你把秘境里的石镜砸了。')` |

---

### q2_66_name · 旧册上的名字

| 项 | 值 |
|---|---|
| 触发 | 54 岁；看过旧册；`scene: 'library'`；`when: !flagOf(s,'q2_oldname_checked') && !flagOf(s,'q2_oldname_burned') && !flagOf(s,'q2_oldname_copied')` |
| 地点 | `library` |
| 冲突 | 旧册上有你的名字，落款六十年前 |
| 代价 | 一年 / 业 +1 / 抄一份 |
| 分支 | 查→悟；烧→业 +1；抄→悟 + 把柄 |
| 旗标 | `q2_oldname_checked` / `q2_oldname_burned` / `q2_oldname_copied` |
| 账 | 无 |
| 回响 | `s11_book` / `s12_cave`（各多一句"六十年前那个名字"） |
| 接线 | `code: 需接线` |

**正文**

> 旧册的最后一页有你的名字，落款是六十年前。纸比你见过的任何一张都黄。名字下面还有一行小字，被水洇过，只剩几个笔画。册子压在别的书下面，抽出来时带起一层灰。

**选项**

| # | 选项 | 结果 | 效果建议 |
|---|---|---|---|
| A | 查下去（−1 年） | 你查了一年。六十年前那个人的籍贯、师承、死因，都写着“不详”。只有名字和你一模一样。 | `spend(s,1)`；`ensure(s).wu += 1`；`setFlag(s,'q2_oldname_checked')`；`log(s,'omen','你查旧册上那个和自己同名的名字，什么都没查到。')` |
| B | 烧掉 | 你把那页撕下来，凑到灯上。火从名字的最后一笔开始烧，烧得很慢。 | `ensure(s).karma += 1`；`setFlag(s,'q2_oldname_burned')`；`log(s,'omen','你烧了旧册上那一页。')` |
| C | 抄一份（−1 年） | 你抄了一份，夹在自己的册子里。抄到落款时，手停了一下，墨滴在纸上。 | `spend(s,1)`；`ensure(s).wu += 1`；`setFlag(s,'q2_oldname_copied')`；`log(s,'deed','你把旧册上那一页抄了一份。')` |

---

## 5. 井口（7 张）

### q2_67_tribprep · 先答一遍

| 项 | 值 |
|---|---|
| 触发 | 56 岁；`scene: 'tribulation'`；`when: !flagOf(s,'q2_prep_true') && !flagOf(s,'q2_prep_pretty') && !flagOf(s,'q2_prep_silent')` |
| 地点 | `tribulation` |
| 冲突 | 台上那个人留下三张纸，让你在雷来之前先答一遍 |
| 代价 | 折好感 / 无 / 问心 |
| 分支 | 真话→`tribBoost` +1；漂亮话→无功；不答→`tribBoost` −1 |
| 旗标 | `q2_prep_true` / `q2_prep_pretty` / `q2_prep_silent` |
| 账 | 无 |
| 回响 | 三问；`tribBoost`；`s14_night` |
| 接线 | `code: 需接线`；`goneOk: true`（守台老人 49 岁已死，卡面写"他留下的纸"） |

**正文**

> 台上那个人留下三张纸，压在石头下，让你在雷来之前先答一遍。纸上是三个问题，字很小。纸角有一圈旧茶渍。没人催你，风从台阶下面往上走。

**选项**

| # | 选项 | 结果 | 效果建议 |
|---|---|---|---|
| A | 答真话 | 你答得很慢。纸上的字被你用手指按出印子。答完，你把纸翻过去，压在石头下。 | `gainMerit(s,6)`；`addTribBoost(s,1)`；`setFlag(s,'q2_prep_true')`；`log(s,'deed','雷来之前，你把三问答了真话。')` |
| B | 答漂亮话 | 你答得很快，句子也整。石头下的纸被风掀起一角，又落回去。 | `gainMerit(s,4)`；`setFlag(s,'q2_prep_pretty')`；`log(s,'omen','雷来之前，你把三问答得很漂亮。')` |
| C | 不答 | 你说等雷来了再答。你把三张纸留在石头下，转身走了。 | `addTribBoost(s,-1)`；`setFlag(s,'q2_prep_silent')`；`log(s,'omen','雷来之前，你没有答那三问。')` |

---

### q2_68_shoes · 台下的鞋

| 项 | 值 |
|---|---|
| 触发 | 57 岁；`scene: 'tribulation'`；`when: !flagOf(s,'q2_shoes_took') && !flagOf(s,'q2_shoes_left') && !flagOf(s,'q2_shoes_kept')` |
| 地点 | `tribulation` |
| 冲突 | 上台的人脱鞋，台边排了一排 |
| 代价 | 业 +1 / 功德 / 悟 |
| 分支 | 挑→业 +1；留→功德；不脱→悟 |
| 旗标 | `q2_shoes_took` / `q2_shoes_left` / `q2_shoes_kept` |
| 账 | 无 |
| 回响 | `s18_last`（最后一夜的鞋，多一句） |
| 接线 | `code: 需接线` |

**正文**

> 渡劫台边排着一排鞋，大的小的，新的旧的。上台的人都要脱鞋。你看了一圈，有一双正好合你的脚，鞋底还新。台边的石缝里塞着几根断香。

**选项**

| # | 选项 | 结果 | 效果建议 |
|---|---|---|---|
| A | 挑一双穿 | 你穿着那双鞋上了三级台阶，又停下来。鞋底比你的脚软。你没回头。 | `ensure(s).karma += 1`；`setFlag(s,'q2_shoes_took')`；`log(s,'evil','上台前，你穿了台边别人的鞋。')` |
| B | 留下自己的 | 你把鞋脱在台阶边，摆正。石面很凉，脚底很快没了知觉。 | `gainMerit(s,6)`；`setFlag(s,'q2_shoes_left')`；`log(s,'deed','上台前，你把自己的鞋留在台阶边。')` |
| C | 不脱 | 你穿着鞋往上走。守台的人在下面看了一眼，没拦。 | `ensure(s).wu += 1`；`setFlag(s,'q2_shoes_kept')`；`log(s,'omen','上台前，你没有脱鞋。')` |

---

### q2_69_firstday · 雷散后第一天

| 项 | 值 |
|---|---|
| 触发 | 59 岁；渡过雷；`scene: 'gate'`；`when: !flagOf(s,'q2_thanks') && !flagOf(s,'q2_nothanks') && !flagOf(s,'q2_doorclosed')` |
| 地点 | `gate` |
| 冲突 | 谁来看你，谁没来 |
| 代价 | 一年 / 业 +1 / 关门 |
| 分支 | 谢→好感 + 一笔约；不谢→业 +1；关门→悟 |
| 旗标 | `q2_thanks` / `q2_nothanks` / `q2_doorclosed` |
| 账 | A 落 `lg_after_thanks`（pact，命里人，`y(s)+5`） |
| 回响 | 命里人收束；`q2_72_heir` |
| 接线 | `code: 需接线`；A 需 `l.fate` 存在 |

**正文**

> 雷散后第一天，山门照常开门。有人在门外站了一会儿，又走了。桌上放着两样东西：一包药，一双旧鞋。你不知道是谁送的。山门外的石阶还是湿的。

**选项**

| # | 选项 | 结果 | 效果建议 |
|---|---|---|---|
| A | 去谢命里人（−1 年） | 你顺着山路走下去。那个人在门口坐着，看见你，先把身边的凳子挪了挪。 | `spend(s,1)`；`const f=ensure(s).fate; if(f&&f.id){bond(s,f.id,8); ledgerAdd(s,{id:'lg_after_thanks',kind:'pact',who:f.id,name:f.name||'命里人',amount:1,due:y(s)+5,scene:'gate',note:'你答应再来看他'})}`；`setFlag(s,'q2_thanks')`；`log(s,'bond','雷散后，你下山去谢了那个人。')` |
| B | 谁也不谢 | 你把东西收进柜子。第二天出门，山道上没人等你。 | `ensure(s).karma += 1`；`setFlag(s,'q2_nothanks')`；`log(s,'omen','雷散后，你谁也没去谢。')` |
| C | 关门 | 你把门关上，坐到天黑。门外有脚步声，走到门口停了停，又走了。 | `ensure(s).wu += 1`；`setFlag(s,'q2_doorclosed')`；`log(s,'omen','雷散后第一天，你把门关上了。')` |

---

### q2_70_written · 被写下的人来找你

| 项 | 值 |
|---|---|
| 触发 | 65 岁；`next_pick`；`scene: 'plaza'`；`when: flagOf(s,'next_pick') && !flagOf(s,'q2_written_true') && !flagOf(s,'q2_written_lie') && !flagOf(s,'q2_written_change')` |
| 地点 | `plaza` |
| 冲突 | 那个年轻弟子问你：为什么写我 |
| 代价 | 业 +1 / 骗人 / 改名单失败 |
| 分支 | 真话→业 +1；骗→无功；改→功德 |
| 旗标 | `q2_written_true` / `q2_written_lie` / `q2_written_change` |
| 账 | 无 |
| 回响 | `s16_names`；`q2_71_lastwatch` |
| 接线 | `code: 需接线` |

**正文**

> 名册上你写下的那个名字，今天来找你了。他站在广场边上，比你当年还瘦。他问：为什么写我。风把他袖子吹得贴在胳膊上，他没动。广场上有人在扫昨晚的落叶。

**选项**

| # | 选项 | 结果 | 效果建议 |
|---|---|---|---|
| A | 说实话 | 你说总得有人上去。他听完，点了点头，像早就知道。走的时候，他把你当年站过的那块石阶让开了。 | `ensure(s).karma += 1`；`setFlag(s,'q2_written_true')`；`log(s,'omen','被写下的人来问你为什么写他。你说了实话。')` |
| B | 骗他 | 你说他合适。他笑了一下，说：那我信。后来他在剑冢练到很晚，没人叫他。 | `gainMerit(s,4)`；`setFlag(s,'q2_written_lie')`；`log(s,'omen','被写下的人来问你为什么写他。你骗了他。')` |
| C | 去改名单 | 你去找执事房，说写错了。他们翻出名册，那一行已经干了，改不了。你在旁边按了一个手印。 | `gainMerit(s,8)`；`setFlag(s,'q2_written_change')`；`log(s,'deed','你去执事房想把名册上的名字改掉，没改成。')` |

---

### q2_71_lastwatch · 井口无人

| 项 | 值 |
|---|---|
| 触发 | 71 岁；`s17_well` 已过，且没在 `s17` 封井；`scene: 'tribulation'`；`when: ensure(s).story.seen.s17_well && !flagOf(s,'well_seal') && !flagOf(s,'q2_wellguard') && !flagOf(s,'q2_wellseal') && !flagOf(s,'q2_wellleave')` |
| 地点 | `tribulation` |
| 冲突 | 掌门死了，井口没人守，风一直往上冒 |
| 代价 | 两年 / 业 +1 / 守下去 |
| 分支 | 守→`well_guard`；封→`well_seal`；走→业 +1 |
| 旗标 | `q2_wellguard` / `q2_wellseal` / `q2_wellleave` |
| 账 | A 落 `lg_well_watch`（pact，山门，`y(s)+8`） |
| 回响 | 结局「井」；S-06 `well` 条件 |
| 接线 | `code: 需接线` |

**正文**

> 掌门死了。井口的灯还亮着，没人添油。风从井里往上冒，吹得灯焰一直歪。石台上放着一本名册，翻开的那页是空的。灯芯结了一次花，没人剪。

**选项**

| # | 选项 | 结果 | 效果建议 |
|---|---|---|---|
| A | 守下去 | 你把灯往井口挪了挪，坐下来。风小了一点。名册压在你膝盖上，一页也没翻。 | `setFlag(s,'well_guard')`；`setFlag(s,'q2_wellguard')`；`ledgerAdd(s,{id:'lg_well_watch',kind:'pact',who:null,name:'山门',amount:1,due:y(s)+8,scene:'tribulation',note:'你答应守井'})`；`gainMerit(s,10)`；`log(s,'bond','掌门死后，你留在井口守夜。')` |
| B | 封井（−2 年） | 你按旧图纸上的纹路，一块一块把井口砌上。砌到最后一块，风停了。 | `spend(s,2)`；`gainMerit(s,20)`；`setFlag(s,'well_seal')`；`setFlag(s,'q2_wellseal')`；`log(s,'deed','你把井口封了。')` |
| C | 走 | 你顺着山路往下走。风从背后追上来，掀了一下衣角，没再跟。 | `ensure(s).karma += 1`；`setFlag(s,'q2_wellleave')`；`log(s,'omen','井口没人守，你走了。')` |

---

### q2_72_heir · 来问你怎么活的人

| 项 | 值 |
|---|---|
| 触发 | 73 岁；`scene: 'gate'`；`when: !flagOf(s,'q2_heir_told') && !flagOf(s,'q2_heir_written') && !flagOf(s,'q2_heir_silent')` |
| 地点 | `gate` |
| 冲突 | 下一辈的孩子来问你：这一世怎么活的 |
| 代价 | 一年 / 写下来 / 不说 |
| 分支 | 说→悟；写→`heir`；不说→无 |
| 旗标 | `q2_heir_told` / `q2_heir_written` / `q2_heir_silent` |
| 账 | 无 |
| 回响 | 结局「传」；S-06 `heir`；`q2_73_lastlight` |
| 接线 | `code: 需接线` |

**正文**

> 一个十几岁的孩子站在山门口，手里提着一双旧鞋。他说他也要进山，问你这一世是怎么活的。你看着他，想起自己进门那天。他脚上的鞋比你当年那双还旧。

**选项**

| # | 选项 | 结果 | 效果建议 |
|---|---|---|---|
| A | 说给他听（−1 年） | 你讲了半天。他听得很认真，问到一半，天就黑了。他走的时候，把那双旧鞋留在了门口。 | `spend(s,1)`；`ensure(s).wu += 1`；`setFlag(s,'q2_heir_told')`；`log(s,'deed','山门口的孩子问你这一世怎么活的，你讲给他听。')` |
| B | 写下来（−1 年） | 你写了几天，写满一本。最后一页你写：别学我。他接过去，翻到最后一页，看了很久。 | `spend(s,1)`；`ensure(s).wu += 1`；`setFlag(s,'heir')`；`setFlag(s,'q2_heir_written')`；`log(s,'deed','你把这一世怎么活的，写成了一本。')` |
| C | 不说 | 你说没什么好说的。他站了一会儿，提着鞋走了。山门口的叶子落在他肩上，他没拍。 | `setFlag(s,'q2_heir_silent')`；`log(s,'omen','孩子问你这一世怎么活的，你没说。')` |

---

### q2_73_lastlight · 最后一盏灯

| 项 | 值 |
|---|---|
| 触发 | 74 岁；`scene: 'gate'`；`when: !flagOf(s,'q2_lamp_self') && !flagOf(s,'q2_lamp_laozu') && !flagOf(s,'q2_lamp_sect')` |
| 地点 | `gate` |
| 冲突 | 灯油只够一夜，给谁留 |
| 代价 | 一年 / 功德 / 什么都不留 |
| 分支 | 自己→无；送孤峰→`lamp_keeper`；给山门→功德 |
| 旗标 | `q2_lamp_self` / `q2_lamp_laozu` / `q2_lamp_sect` |
| 账 | 无 |
| 回响 | 结局「灯」；S-06 `lamp`；`s18_last` |
| 接线 | `code: 需接线` |

**正文**

> 灯油只够一夜。灯放在山门的值房里，火很小。台上那盏灯早灭了。你看着这盏灯，想起很多人。值房的窗纸破了一个洞，风从那里进来。

**选项**

| # | 选项 | 结果 | 效果建议 |
|---|---|---|---|
| A | 留给自己 | 你把灯提到自己屋里，坐到天亮。灯灭的时候，窗外正好有鸟叫。 | `setFlag(s,'q2_lamp_self')`；`log(s,'omen','最后一盏灯，你留给了自己。')` |
| B | 送到孤峰下（−1 年） | 你把灯提到孤峰下，放在那堆纸旁边。风很大，灯没灭。你守到天亮。 | `spend(s,1)`；`setFlag(s,'lamp_keeper')`；`setFlag(s,'q2_lamp_laozu')`；`gainMerit(s,8)`；`log(s,'bond','最后一盏灯，你送到了孤峰下。')` |
| C | 给山门 | 你把灯放回值房，添了最后一勺油。第二天有人来换灯，说这盏怎么还亮着。 | `gainMerit(s,12)`；`setFlag(s,'q2_lamp_sect')`；`log(s,'deed','最后一盏灯，你留给了山门。')` |

---

## 6. 旗标 / 账 / 旧内容总表

| 卡 | 旗标 | 账 | 链接的旧内容 |
|---|---|---|---|
| `q2_54_water` | `q2_water_paid` / `q2_water_carried` / `q2_water_left` | 无 | 执法堂；`q2_61_tax` |
| `q2_55_dog` | `q2_dog_buried` / `q2_dog_dropped` / `q2_dog_sent` | 无 | `laozu`；`q2_67_tribprep` |
| `q2_56_wound` | `q2_hand_cured` / `q2_hand_wound` / `q2_hand_kept` | 无 | 三问；`q2_67_tribprep` |
| `q2_57_bigmeet2` | `q2_zhou_hit` / `q2_zhou_yield` / `q2_zhou_give` | 无 | `rv_meet_2`；周砚 |
| `q2_58_roster` | `q2_roster_copied` / `q2_roster_asked` / `q2_roster_burned` | 无 | `s09_seventh` / `s10_paper` |
| `q2_59_duel` | `q2_bt_hit` / `q2_bt_yield` / `q2_bt_give` | 无 | `baitang_sword` |
| `q2_60_pill` | `q2_fire_kept` / `q2_fire_slept` / `q2_fire_xiao` | 无 | `s08_chen` / `q2_62_fire` |
| `q2_61_tax` | `q2_tax_paid` / `q2_tax_checked` / `q2_tax_reported` | `lg_tax_owed`（pact） | 执法堂；`q2_64_oldcase` |
| `q2_62_fire` | `q2_fire_saved` / `q2_fire_person` / `q2_fire_called` | 无 | `s08_chen` / `q2_60_pill` |
| `q2_63_shift` | `q2_well_answered` / `q2_well_silent` / `q2_well_plugged` | 无 | 三问；`q2_67_tribprep` |
| `q2_64_oldcase` | `q2_case_testify` / `q2_case_silent` / `q2_case_deal` | 无 | `s09_seventh`；执法堂 |
| `q2_65_mirror` | `q2_mirror_asked` / `q2_mirror_left` / `q2_mirror_broke` | 无 | `s12_cave`；`q2_67_tribprep` |
| `q2_66_name` | `q2_oldname_checked` / `q2_oldname_burned` / `q2_oldname_copied` | 无 | `s11_book` / `s12_cave` |
| `q2_67_tribprep` | `q2_prep_true` / `q2_prep_pretty` / `q2_prep_silent` | 无 | 三问；`tribBoost`；`s14_night` |
| `q2_68_shoes` | `q2_shoes_took` / `q2_shoes_left` / `q2_shoes_kept` | 无 | `s18_last` |
| `q2_69_firstday` | `q2_thanks` / `q2_nothanks` / `q2_doorclosed` | `lg_after_thanks`（pact） | 命里人；`q2_72_heir` |
| `q2_70_written` | `q2_written_true` / `q2_written_lie` / `q2_written_change` | 无 | `s16_names`；`q2_71_lastwatch` |
| `q2_71_lastwatch` | `q2_wellguard` / `q2_wellseal` / `q2_wellleave` | `lg_well_watch`（pact） | 结局「井」；`well_guard` / `well_seal` |
| `q2_72_heir` | `q2_heir_told` / `q2_heir_written` / `q2_heir_silent` | 无 | 结局「传」；`heir` |
| `q2_73_lastlight` | `q2_lamp_self` / `q2_lamp_laozu` / `q2_lamp_sect` | 无 | 结局「灯」；`lamp_keeper` |

---

## 7. 接线注意（给 K-08）

- 接线涉及 `src/life.js`（`STORY` / `ledgerAdd` / `flagOf`）、`src/data_chapters.js`（`CHAPTER_CARDS`）、`src/scenes.js`（卡片执行层）。三个文件都在仓库里，本卡不改。

1. **编号**：本批 `q2_54`–`q2_73` 是**总序号**，不是 S-02 的设计位号；S-02 的旧 `q2_03` 等只保留在 §0.3 映射表。接线时不要把旧 id 和新 id 同时挂进 `STORY`。
2. **顺序**：按 §0.3 的章与年龄接；同一章内按年龄升序。`q2_61_tax` 在 `q2_60_pill` 之后、`q2_62_fire` 之前；`q2_67`–`q2_73` 按 56/57/59/65/71/73/74 排。
3. **账**：`lg_tax_owed` / `lg_after_thanks` / `lg_well_watch` 是本批新增 id；`chain` 全部省略，`ledgerAdd` 会用 id 兜底，不新增链名。回响可写进 `LEDGER_RETURNS_EXT` 或直接复用现有文案骨架（S-02 §5.4 允许）。
4. **`l.fate`**：`q2_69_firstday` 的 A 选项要求 `l.fate` 存在；K-08 在 `cond` 里判 `!!(ensure(s).fate && ensure(s).fate.id)`，没有命里人的世只显示 B/C。
5. **`goneOk`**：`q2_67_tribprep` 的守台老人 49 岁已死，卡面写"他留下的纸"，并给 `goneOk: true`，避免 `namesGone` 把卡滤掉。`q2_73` 不点名守台老人，只写"台上那盏灯"。
6. **旧档**：旧档若已经走过 `s*` 节点，本批只补未 `seen` 的 `q2_*`；`story.flags` 缺 `q2_*` 时按 `undefined`，不迁移。`q2_70_written` 依赖 `next_pick`，旧档没有这个旗标就不出。
7. **`storyDone`**：本批 20 张是条件节点，不计入必到 24；S-02 的必到数不变。若 lead 要把它们算进 `storyDone`，需单独改口径。
8. **不要抢副线**：`q2_59` 只打一场月试，不写白棠账本链；`q2_60` / `q2_62` 只写丹房一夜，不写陈执事 `med` / `fuxu` 的账；`q2_57` 只写大比，不写周砚四张 `rv_*` 的台词。

---

## 8. 待 lead 定

1. **编号口径**：本批用 `q2_54`–`q2_73` 接在 53 个设计位之后；若 lead 要沿用 S-02 的 `q2_03` 等旧设计 id，需在 K-08 前统一改回，并处理与 S-05 的 id 冲突。
2. **计数口径**：报告同时给"20 张新卡"和"53+20=73 张卡文本"两个数；验收按哪个口径，请 lead 定。
3. **三个账 id**：`lg_tax_owed` / `lg_after_thanks` / `lg_well_watch` 是否允许省略 `chain`（本稿按 S-02 §5.4 的"独立 id"写）；若账本面板需要链名，再补。
4. **`q2_67` 的 `goneOk`**：守台老人 49 岁死，56 岁的"先答一遍"只能读他留下的纸；若 lead 认为这一拍该删，K-08 跳过即可。
5. **`q2_69` 的命里人**：A 选项依赖 `l.fate`；没有命里人的世只显示 B/C，是否要补一个"谢同门"的替代选项，请 lead 定。
6. **`q2_71` 的 `well_guard` / `well_seal`**：这两个旗标同时被 S-06 的「井」结局读取；本批只落旗标，不改 `endingOf`。
7. **旧档补看**：旧档已经过了对应年龄的，本批不补；若要补，K-08 需给一次性 `seen` 迁移。

---

## 9. 自检

结构脚本 `node /tmp/s07-main-check.mjs` 读本文件，核对：

- 20 张卡，id 数字 54–73 连续、唯一；
- 章分布 4 / 5 / 4 / 7；S-02 覆盖 53/53；
- 每张卡有触发/地点/冲突/代价/分支/回响/接线；
- 每张卡 3 个选项，选项文字 ≤12 字；
- 60 个旗标不重名；
- 禁用词 0；
- 引用的 `src/`、`docs/` 文件全部存在。

原始输出见 `docs/handoff/REPORT_S-07.md` §6。
