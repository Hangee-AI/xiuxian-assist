# 《灵墟》主线 2.0 · 四条旧链补因果（S-07）

> 2026-12-15 · S 轨 · 分支 `deliver/S-07` · 基线 `acc01e5`
> 只写本文档 + `docs/handoff/REPORT_S-07.md`；`src/` 一个字节没动。
> 状态：**第一版待反馈**。样板链 = 守剑人；其余三条同批起稿，等样板口径过了再统一润色。

---

## 0. 一页纸

这四条旧链，原来都走账本：

| 人 | 旧链名 | 旧开头 | 两次旧回响 | 旧机制 |
|---|---|---|---|---|
| 守剑人 `nvzi` | `swordkeep` | `lg_swordkeep_open` | 名簿上这一行 / 剑还插在那儿 | `ledgerAdd` + `ledgerSettle` |
| 陈执事 `chen` | `med` | `lg_med_open` | 账本翻到那一页 / 旧药盒 | 同上 |
| 裴七 `peiqi` | `night` | `lg_night_open` | 来还那一夜 / 一枚旧铜钱 | 同上 |
| 说书人 `w_06` | `huaben` | `lg_huaben_open` | 书里的那个人 / 撕下来的那页 | 同上 |

这次不改账本，改因果：每条链拆成 **开头 / 回响 / 收束** 三卡，前一张只留一个旗标和一个 `next`，后一张读前一张的旗标。玩家不选"记账/清账"，只选"当时怎么做"；做完之后，下一张自己找上门。

四条链的旧卡一张不删。新卡一张对一张改写，替换表见 §6。旧卡里的账、物品、keepsake 都不在新链里重发；新链只写 `story.flags`，不新增 NPC、物品、系统字段。

---

## 1. 通用口径

### 1.1 卡片形状

```js
{
  id: 'mq_nvzi_1',
  at: 22,                 // 岁数窗口起点；K-08 可后移，不早于 at
  act: 1,
  sig: true,
  scene: 'sword',
  who: 'nvzi',
  when: (s) => !flagOf(s, 'mq_nvzi_watch') && !flagOf(s, 'mq_nvzi_moved') && !flagOf(s, 'mq_nvzi_left'),
  title: '风口那一柄',
  body: '...',
  next: 'mq_nvzi_2',      // 卡片字段，不是 state 字段
  opts: [
    { t: '站到日落（−1 年）', res: '...', fx: (s) => {
      spend(s, 1);
      bond(s, 'nvzi', 10);
      setFlag(s, 'mq_nvzi_watch');
      log(s, 'deed', '...', 'nvzi');
    } },
  ],
}
```

- `id` 一律 `mq_` 前缀；`mq_nvzi_*` / `mq_chen_*` / `mq_pq_*` / `mq_w06_*`。
- `next` 只写下一张卡的 id；第三张写"无"。它只负责排队，不参与数值。
- `when` 只读 `story.flags`；不新增顶层 state 字段。
- `who` 只用现有四人：`nvzi` / `chen` / `peiqi` / `w_06`。
- 不调用 `ledgerAdd` / `ledgerSettle`，不写 `chain`，不发 `addItem`。
- 每张卡三个选项，每个选项都落一个旗标；拒绝也有旗标，也有下一张。

### 1.2 旗标命名

`mq_<人>_<这一拍做了什么>`。同一张卡的三四个旗标互斥，链与链之间不重名。全部落在 `l.story.flags`，旧档缺这些旗标时按 `undefined` 处理，不迁移。

### 1.3 数值

- 寿元：一卡最多 −1 年；收束卡不再扣寿元。
- 好感：+4 ~ +16；拒绝 −4 ~ −12。
- 功德：+2 ~ +12；业力：只在"把名字带走/装作不记得/不许提我"这类动作上 +1。
- 不发放灵石、丹药、keepsake；旧卡里这些实物留在旧链，不进新链。
- `log` 只用 `deed / omen / bond / grudge`；有 `who` 时第三参传 id。

### 1.4 与旧链的差别

旧账本链的"回响"靠 `due` 到期；新链靠 `next` 排下一张。旧链里拒绝常常直接断线；新链里拒绝也进下一张，因为"没做"本身要有下文。旧链里的"再欠几年"会把 `due` 往后推；新链里只落 `mq_*_owed`，下一张照样来，但正文换成欠着的那一版。

---

## 2. 样板链 · 守剑人（3 卡）

> 这一条是样板。先看它的人称、句长、选项力度；另外三条按同一口径写。

### mq_nvzi_1 · 风口那一柄

- 旧卡：`lg_swordkeep_open`（`src/data_ledger_ext.js:37`）
- 人物：`nvzi`
- 触发：22 岁后，到过剑冢；`when: !flagOf(s,'mq_nvzi_watch') && !flagOf(s,'mq_nvzi_moved') && !flagOf(s,'mq_nvzi_left')`
- 地点：`sword`
- next：`mq_nvzi_2`
- 旗标：`mq_nvzi_watch` / `mq_nvzi_moved` / `mq_nvzi_left`
- 接线：`code: 需接线`（K-08 新增 `STORY` 条件节点；建议 `at: 22`，最迟 30）

**正文**

> 剑冢风口插着一柄没有名字的剑，剑柄上缠的布黑透了。那个女子用手挡着风，说这柄不能拔：底下压着一个名字，拔了风就把名字吹散。她要去山门交一册名簿，日头落山前回不来，问你肯不肯在风口站到日落。

**选项**

| # | 选项 | 结果 | 效果建议 |
|---|---|---|---|
| A | 站到日落（−1 年） | 你站到日头落尽。她回来时先看见你，才看见那柄剑。她把名簿换到另一只手，说：下回不用站这么久。 | `spend(s,1)`；`bond(s,'nvzi',10)`；`setFlag(s,'mq_nvzi_watch')`；`log(s,'deed','你在剑冢风口站到日落。','nvzi')` |
| B | 把剑挪到背风的石缝 | 你拔了剑，插进背风的石缝，土拍实。她回来在风口站了很久，把剑拔出来，又插回原处。她说：下回别拔。 | `ensure(s).wu += 1`；`bond(s,'nvzi',-5)`；`setFlag(s,'mq_nvzi_moved')`；`log(s,'omen','剑冢风口那柄剑，你拔了又插回去。','nvzi')` |
| C | 说风大，先走 | 你把袖口收紧，说改日。她点点头，眼睛没离开那柄剑。你走出剑冢回头，她还站在风口，一只手挡着风。 | `bond(s,'nvzi',-5)`；`setFlag(s,'mq_nvzi_left')`；`log(s,'omen','剑冢风口那柄剑，你没替她守。','nvzi')` |

### mq_nvzi_2 · 名簿上这一行

- 旧卡：`LEDGER_RETURNS.swordkeep[0]`（`src/data_ledger_ext.js:124`）
- 人物：`nvzi`
- 触发：首卡后 3–7 年；`when: flagOf(s,'mq_nvzi_watch') || flagOf(s,'mq_nvzi_moved') || flagOf(s,'mq_nvzi_left')`；建议 `at: 27`
- 地点：`sword`
- next：`mq_nvzi_3`
- 旗标：`mq_nvzi_own` / `mq_nvzi_hers` / `mq_nvzi_wait`
- 接线：`code: 需接线`

**正文**（按首卡旗标取一版）

> `mq_nvzi_watch`：几年过去，剑冢口的车换了新的，来清点无主的剑。她把你叫到风口，脚边一排剑，剑柄朝上。名簿摊在石头上，那一柄的名字一栏空着。她问：这一柄，算谁的。你站过的那块地，土比别处实。
>
> `mq_nvzi_moved`：几年过去，剑冢口的车换了新的，来清点无主的剑。你挪过的那柄剑还在背风的石缝里，布上的土被雨冲掉了。她把你叫到风口，名簿摊在石头上，那一栏空着。她问：这一柄，算谁的。
>
> `mq_nvzi_left`：几年过去，剑冢口的车换了新的，来清点无主的剑。那柄剑还在风口，布被风吹开一角，露出底下的土。她把你叫到风口，名簿摊在石头上，那一栏空着。她问：这一柄，算谁的。你想起那天你说改日。

**选项**

| # | 选项 | 结果 | 效果建议 |
|---|---|---|---|
| A | 算我的（−1 年） | 你报了名。她在那一栏写下你的姓，笔尖顿了一下，把墨吹干。往后的剑冢多了件差事：每年入秋，来把这柄剑擦一遍。 | `spend(s,1)`；`bond(s,'nvzi',14)`；`gainMerit(s,8)`；`setFlag(s,'mq_nvzi_own')`；`log(s,'bond','剑冢风口那柄无名的剑，名册上写的是你。','nvzi')` |
| B | 记在她名下 | 你把名簿推回去。她看了你一会儿，提笔写了自己的名字，写得比别处慢。写完把笔搁下，说：我守了这么多年，总得有个名。 | `bond(s,'nvzi',12)`；`gainMerit(s,10)`；`setFlag(s,'mq_nvzi_hers')`；`log(s,'bond','剑冢名册上，那一柄写了她的名字。','nvzi')` |
| C | 让她再想几年 | 她说也好。名簿被风掀起一角，她伸手压住，压了很久，指节上有一道旧伤。 | `bond(s,'nvzi',-5)`；`ensure(s).wu += 1`；`setFlag(s,'mq_nvzi_wait')`；`log(s,'omen','剑冢名册上那一行，还空着。','nvzi')` |

### mq_nvzi_3 · 剑还插在那儿

- 旧卡：`LEDGER_RETURNS.swordkeep[1]`（`src/data_ledger_ext.js:164`）
- 人物：`nvzi`
- 触发：回响卡后 2–5 年；`when: flagOf(s,'mq_nvzi_own') || flagOf(s,'mq_nvzi_hers') || flagOf(s,'mq_nvzi_wait')`；建议 `at: 33`
- 地点：`sword`
- next：无
- 旗标：`mq_nvzi_stand` / `mq_nvzi_take` / `mq_nvzi_ask`
- 接线：`code: 需接线`

**正文**（按回响卡旗标取一版）

> `mq_nvzi_own`：剑冢口停着一辆空车，来收无主的剑。名册翻到那一行，上面写着你的姓，墨迹被风吹得发白。她站在风口，没让开。收剑的人抬头看了你一眼。
>
> `mq_nvzi_hers`：剑冢口停着一辆空车，来收无主的剑。名册翻到那一行，上面写着她的名字，笔画比别处慢。她站在风口，没让开。收剑的人抬头看了你一眼。
>
> `mq_nvzi_wait`：剑冢口停着一辆空车，来收无主的剑。名册翻到那一行，还是空的，纸角压出一道折痕。她站在风口，没让开。收剑的人抬头看了你一眼。

**选项**

| # | 选项 | 结果 | 效果建议 |
|---|---|---|---|
| A | 站到她旁边 | 你走过去，和她一起挡着风。收剑的人合上名册，说这柄有主，不收了。车走了。她把手从风里收回来，指节是白的。 | `bond(s,'nvzi',12)`；`gainMerit(s,10)`；`setFlag(s,'mq_nvzi_stand')`；`log(s,'bond','剑冢那一柄剑，留在了风口。','nvzi')` |
| B | 把剑抱下来收进袖子 | 你把剑从土里拔出来。她看着你，没拦。剑很轻，鞘口磨得发白。她说：名字带走了，也算数。 | `bond(s,'nvzi',-6)`；`gainMerit(s,6)`；`setFlag(s,'mq_nvzi_take')`；`log(s,'omen','剑冢那一柄剑，你抱走了。','nvzi')` |
| C | 问她这剑本该归谁 | 她说了一个名字，很短的三个字，说完又改口：算了。她把名册上那一页折进袖子，没给你看。 | `bond(s,'nvzi',8)`；`ensure(s).wu += 1`；`gainMerit(s,6)`；`setFlag(s,'mq_nvzi_ask')`；`log(s,'bond','你问过剑冢那一柄剑归谁，她没说全。','nvzi')` |

### 2.4 这条链的因果

| 卡 | 读 | 写 | next |
|---|---|---|---|
| `mq_nvzi_1` | 无 | `mq_nvzi_watch` / `mq_nvzi_moved` / `mq_nvzi_left` | `mq_nvzi_2` |
| `mq_nvzi_2` | 首卡三旗标之一 | `mq_nvzi_own` / `mq_nvzi_hers` / `mq_nvzi_wait` | `mq_nvzi_3` |
| `mq_nvzi_3` | 回响卡三旗标之一 | `mq_nvzi_stand` / `mq_nvzi_take` / `mq_nvzi_ask` | 无 |

第三张正文里"名册上写的是谁"直接读第二张的旗标；第二张正文里"风口那块地/石缝/布"直接读第一张的旗标。旧链是三次独立的账本结算，新链是同一柄剑的三次露面。

---

## 3. 陈执事（3 卡）

### mq_chen_1 · 炉边那碗药

- 旧卡：`lg_med_open`（`src/data_ledger.js:92`）
- 人物：`chen`
- 触发：20–31 岁，丹房；`when: !flagOf(s,'mq_chen_drank') && !flagOf(s,'mq_chen_paid') && !flagOf(s,'mq_chen_refused')`；建议 `at: 21`
- 地点：`alchemy`
- next：`mq_chen_2`
- 旗标：`mq_chen_drank` / `mq_chen_paid` / `mq_chen_refused`
- 接线：`code: 需接线`

**正文**

> 你被药气呛得咳了一声。陈执事没抬头，从炉边端过一碗黑药，说：喝了。你问多少钱，他把账本翻到空白一页，笔尖停着：先记着，等你炼出一炉像样的丹再还。碗沿烫手，药苦得你皱眉。

**选项**

| # | 选项 | 结果 | 效果建议 |
|---|---|---|---|
| A | 端起来喝了 | 你一口气喝完。陈执事把那页写上几个字，推到一边，像什么也没发生。 | `bond(s,'chen',4)`；`setFlag(s,'mq_chen_drank')`；`log(s,'bond','陈执事端来的药，你喝了。','chen')` |
| B | 摸出三块灵石（−3 灵石） | 陈执事看了你一眼，把灵石收进抽屉。他说：记性好，是修仙的毛病。 | `spendLingshi(s,3)`；`bond(s,'chen',8)`；`gainMerit(s,6)`；`setFlag(s,'mq_chen_paid')`；`log(s,'deed','你在丹房付了那碗药钱。','chen')` |
| C | 说不必，我自己熬 | 你把碗推回去。陈执事哦了一声，低头去看炉火。那页账没写，火却噼啪响了一下。 | `bond(s,'chen',-5)`；`setFlag(s,'mq_chen_refused')`；`log(s,'omen','陈执事端来的药，你没喝。','chen')` |

### mq_chen_2 · 账本翻到那一页

- 旧卡：`LEDGER_RETURNS.med[0]`（`src/data_ledger.js:429`）
- 人物：`chen`
- 触发：首卡后 4–7 年，且 `l.year <= 40`；`when: flagOf(s,'mq_chen_drank') || flagOf(s,'mq_chen_paid') || flagOf(s,'mq_chen_refused')`；建议 `at: 27`
- 地点：`alchemy`
- next：`mq_chen_3`
- 旗标：`mq_chen_repaid` / `mq_chen_owed` / `mq_chen_denied`
- 接线：`code: 需接线`

**正文**（按首卡旗标取一版）

> `mq_chen_drank`：几年前那碗药的账，还在。陈执事把账本推到你面前，指了指那一行：「说好炼出一炉丹再还。」他自己没催，炉火替他催了。
>
> `mq_chen_paid`：那页药账早该空了。陈执事又把它翻出来，指尖在空白处敲了两下：「账空了，人情没空。」他把笔搁在账本边上，等你说话。
>
> `mq_chen_refused`：那页纸始终空着。陈执事把账本合上，又打开，说：你不喝，我也不勉强。可丹房的炉子，总得有人看。

**选项**

| # | 选项 | 结果 | 效果建议 |
|---|---|---|---|
| A | 采一株药还他（−1 年） | 你按他说的，去后山阴坡找那味药。根很浅，挖了半日。回来时他看了一眼，说：够了。 | `spend(s,1)`；`bond(s,'chen',16)`；`gainMerit(s,10)`；`setFlag(s,'mq_chen_repaid')`；`log(s,'deed','你去后山采了一株药，把陈执事的药钱还了。','chen')` |
| B | 再欠几年（−1 年） | 你低头看那行字，说再宽限几年。陈执事把笔搁下：「随你。炉火不等人，账本也不等。」 | `spend(s,1)`；`bond(s,'chen',-4)`；`setFlag(s,'mq_chen_owed')`；`log(s,'omen','陈执事的药钱，你又欠了几年。','chen')` |
| C | 装作不记得 | 你说不记得有这回事。陈执事看了你很久，把账本合上。后来炉火很旺，他没再抬头。 | `bond(s,'chen',-12)`；`setFlag(s,'mq_chen_denied')`；`log(s,'evil','陈执事拿着旧账找来，你说不记得。','chen')` |

### mq_chen_3 · 旧药盒

- 旧卡：`LEDGER_RETURNS.med[1]`（`src/data_ledger.js:470`）
- 人物：`chen`
- 触发：回响卡后 2–4 年，最迟 40 岁；`when: flagOf(s,'mq_chen_repaid') || flagOf(s,'mq_chen_owed') || flagOf(s,'mq_chen_denied')`；建议 `at: 32`
- 地点：`alchemy`
- next：无
- 旗标：`mq_chen_box` / `mq_chen_closed` / `mq_chen_asked`
- 接线：`code: 需接线`；**若排到 41 岁后，本卡加 `goneOk: true`**，正文用"他调去后山前留下的药盒"那一版，避免 `namesGone` 把卡滤掉。

**正文**（按回响卡旗标取一版）

> `mq_chen_repaid`：陈执事没再提账。他从炉边摸出一只旧药盒，推到你面前：「上回那炉丹，火候太急。这个给你。」盒盖上有一道旧烫疤，和他手上的那几道一样。
>
> `mq_chen_owed`：账本还在炉边，他没翻。他把一只旧药盒推过来：「你先拿着。等哪天你不欠了，再还我。」
>
> `mq_chen_denied`：他没再提那页账。药盒放在炉边，盒盖上有一道旧烫疤。他说：丹房要换人了，这个带不走。

**选项**

| # | 选项 | 结果 | 效果建议 |
|---|---|---|---|
| A | 收下药盒 | 你收下药盒。打开时里面是空的，底上有一道烫痕。 | `bond(s,'chen',10)`；`gainMerit(s,4)`；`setFlag(s,'mq_chen_box')`；`log(s,'bond','陈执事留下一只旧药盒。','chen')` |
| B | 把药盒放回炉边 | 你把药盒放回原处。陈执事没说话，只是添了一根柴。炉里亮了一下。 | `bond(s,'chen',4)`；`gainMerit(s,12)`；`setFlag(s,'mq_chen_closed')`；`log(s,'deed','陈执事留下的药盒，你放回炉边。','chen')` |
| C | 问他调去哪里 | 他说后山，看药圃。腿不行了，炉边蹲不住。他把炉门的铜环擦了擦，没再说话。 | `bond(s,'chen',2)`；`ensure(s).wu += 1`；`gainMerit(s,2)`；`setFlag(s,'mq_chen_asked')`；`log(s,'omen','你问陈执事调去哪里。他说后山，看药圃。','chen')` |

> 41 岁那一拍是 `WORLD_BEATS` 的 `chen_new`，不改。新链只是把"药账"在 40 岁前收掉；收不掉的那一世，用 `goneOk` 的留盒版收。

---

## 4. 裴七（3 卡）

### mq_pq_1 · 替他守一夜

- 旧卡：`lg_night_open`（`src/data_ledger.js:133`）
- 人物：`peiqi`
- 触发：20–28 岁；`when: !flagOf(s,'mq_pq_night') && !flagOf(s,'mq_pq_walk') && !flagOf(s,'mq_pq_refused')`；建议 `at: 21`
- 地点：`forest`
- next：`mq_pq_2`
- 旗标：`mq_pq_night` / `mq_pq_walk` / `mq_pq_refused`
- 接线：`code: 需接线`

**正文**

> 裴七从山下回来，鞋底磨穿了。他说要去后坡取一样东西，天亮前准回，又怕林子里有人看见他空着的火堆。他没把话说完，只把那半块冷馒头塞给你。

**选项**

| # | 选项 | 结果 | 效果建议 |
|---|---|---|---|
| A | 替他守到天亮（−1 年） | 你坐到火堆旁。林子里有风，有兽，有一整夜没说完的话。天亮时裴七回来，看见你没走，愣了一下。 | `spend(s,1)`；`bond(s,'peiqi',10)`；`setFlag(s,'mq_pq_night')`；`log(s,'deed','你替裴七守了一夜火堆。','peiqi')` |
| B | 陪他一起去 | 你跟着他上了后坡。东西取到了，两个人一路没说话。回来时火堆早灭了，裴七说：算你陪我走了一趟。 | `bond(s,'peiqi',8)`；`gainMerit(s,8)`；`setFlag(s,'mq_pq_walk')`；`log(s,'deed','你陪裴七上后坡取东西。','peiqi')` |
| C | 说我也有事 | 裴七点头，把火堆拨小了些。你走出去很远，回头还看得见那一点光。 | `bond(s,'peiqi',-6)`；`setFlag(s,'mq_pq_refused')`；`log(s,'omen','裴七请你守一夜，你说自己有事。','peiqi')` |

### mq_pq_2 · 换我守

- 旧卡：`LEDGER_RETURNS.night[0]`（`src/data_ledger.js:496`）
- 人物：`peiqi`
- 触发：首卡后 4–7 年；`when: flagOf(s,'mq_pq_night') || flagOf(s,'mq_pq_walk') || flagOf(s,'mq_pq_refused')`；建议 `at: 27`
- 地点：`forest`
- next：`mq_pq_3`
- 旗标：`mq_pq_repaid` / `mq_pq_norepay` / `mq_pq_owed`
- 接线：`code: 需接线`

**正文**（按首卡旗标取一版）

> `mq_pq_night`：裴七真的来了。他站在林子口，手里拎着一盏快灭的灯：「上回你替我守了一夜。今晚换我。」他笑得很不自在，像是怕你不收。
>
> `mq_pq_walk`：裴七在林子口等你，手里拎着一盏灯：「上回你陪我走了一趟。今晚换我守。」他把灯放在石头上，火苗歪了一下。
>
> `mq_pq_refused`：裴七还是来了。他把灯放在脚边，没点：「上回你说有事。这回我不问你有没有事。」

**选项**

| # | 选项 | 结果 | 效果建议 |
|---|---|---|---|
| A | 让他守（寿元 +1） | 你靠在树下睡了一觉。醒来时天刚亮，裴七坐在旁边，灯已经熄了。那一夜像是被补回来了。 | `addSpanYears(s,1)`；`bond(s,'peiqi',16)`；`gainMerit(s,8)`；`setFlag(s,'mq_pq_repaid')`；`log(s,'bond','裴七守了你一夜，把你替他守的还了回来。','peiqi')` |
| B | 说不必了 | 你说那早忘了。裴七把灯放下，想了想，还是吹灭了。他说：那我记着。 | `bond(s,'peiqi',12)`；`gainMerit(s,10)`；`setFlag(s,'mq_pq_norepay')`；`log(s,'deed','裴七来还一夜，你说不必。','peiqi')` |
| C | 让他再欠着 | 你半开玩笑说，再欠几年。裴七认真起来，把灯往你手里一塞：「那这个先押这儿。」 | `bond(s,'peiqi',-5)`；`setFlag(s,'mq_pq_owed')`；`log(s,'omen','裴七来还一夜，你让他先欠着。','peiqi')` |

### mq_pq_3 · 一枚旧铜钱

- 旧卡：`LEDGER_RETURNS.night[1]`（`src/data_ledger.js:536`）
- 人物：`peiqi`
- 触发：回响卡后 2–5 年；`when: flagOf(s,'mq_pq_repaid') || flagOf(s,'mq_pq_norepay') || flagOf(s,'mq_pq_owed')`；建议 `at: 32`
- 地点：`forest` 或 `map`
- next：无
- 旗标：`mq_pq_coin` / `mq_pq_nocoin` / `mq_pq_asked`
- 接线：`code: 需接线`

**正文**（按回响卡旗标取一版）

> `mq_pq_repaid`：裴七从怀里摸出一枚磨平的铜钱，说这是他下山那年带的，一直没花。他把它按在你手心里：「这回真还了。你不收，我就还欠着。」
>
> `mq_pq_norepay`：铜钱还是那枚。裴七把它放在石头上，说：你不收，我就一直揣着。反正也不沉。
>
> `mq_pq_owed`：裴七把铜钱放在石头上，没按进你手里：「你先替我收着。等我哪天下山不回来了，再算。」

**选项**

| # | 选项 | 结果 | 效果建议 |
|---|---|---|---|
| A | 收下 | 铜钱底下没有别的东西。裴七说：就这一枚，磨得最平。 | `bond(s,'peiqi',10)`；`gainMerit(s,2)`；`setFlag(s,'mq_pq_coin')`；`log(s,'bond','裴七留下一枚旧铜钱。','peiqi')` |
| B | 把铜钱推回去 | 你把铜钱推回去。裴七没再坚持，只说：那你记着我就行。 | `bond(s,'peiqi',8)`；`gainMerit(s,12)`；`setFlag(s,'mq_pq_nocoin')`；`log(s,'deed','裴七的旧铜钱，你没收。','peiqi')` |
| C | 问他下山的路 | 他说路还行，就是鞋费。说完把鞋尖往石头后面缩了缩。 | `bond(s,'peiqi',4)`；`ensure(s).wu += 1`；`setFlag(s,'mq_pq_asked')`；`log(s,'omen','你问裴七下山的路。他说路还行，就是鞋费。','peiqi')` |

> 这条链不碰 `e_pq1` / `e_pq2` / `e_pq3` 和 `pq_*` 旗标。`e_pq` 是"名额/道比"那条线，新链是"火堆/铜钱"这条线，两条可以并存。

---

## 5. 说书人（3 卡）

### mq_w06_1 · 照你的样子讲

- 旧卡：`lg_huaben_open`（`src/data_ledger_ext8.js:42`）
- 人物：`w_06`
- 触发：22–32 岁；`when: !flagOf(s,'mq_w06_yes') && !flagOf(s,'mq_w06_changed') && !flagOf(s,'mq_w06_no')`；建议 `at: 23`
- 地点：`plaza`
- next：`mq_w06_2`
- 旗标：`mq_w06_yes` / `mq_w06_changed` / `mq_w06_no`
- 接线：`code: 需接线`

**正文**

> 说书人在广场上摆了场子，讲一段新书：一个外门弟子，替人守了十年墓。散场后他找到你：「书里的人，我想照着你的样子讲。名字改一个字。」他捏着笔等你答。

**选项**

| # | 选项 | 结果 | 效果建议 |
|---|---|---|---|
| A | 让他照着讲 | 他问一句写一句：哪年入门，使什么兵器，怕不怕黑。写完把纸吹干，折进袖子。 | `bond(s,'w_06',6)`；`setFlag(s,'mq_w06_yes')`；`log(s,'bond','说书人照着你的样子编了一段书。','w_06')` |
| B | 把守墓改成守门 | 他说行。改完念了一遍，说：守门的人多，听着也像你。 | `ensure(s).wu += 1`；`bond(s,'w_06',2)`；`setFlag(s,'mq_w06_changed')`；`log(s,'deed','你让说书人把守墓改成了守门。','w_06')` |
| C | 不许提我 | 他把笔帽扣上，笑了一下：「那我自己编。」 | `bond(s,'w_06',-6)`；`setFlag(s,'mq_w06_no')`；`log(s,'omen','说书人要照你的样子编书，你不许。','w_06')` |

### mq_w06_2 · 书里的那个人

- 旧卡：`LEDGER_RETURNS.huaben[0]`（`src/data_ledger_ext8.js:134`）
- 人物：`w_06`
- 触发：首卡后 5–9 年；`when: flagOf(s,'mq_w06_yes') || flagOf(s,'mq_w06_changed') || flagOf(s,'mq_w06_no')`；建议 `at: 31`
- 地点：`plaza` 或 `gate`
- next：`mq_w06_3`
- 旗标：`mq_w06_let` / `mq_w06_self` / `mq_w06_fix`
- 接线：`code: 需接线`

**正文**（按首卡旗标取一版）

> `mq_w06_yes`：书传开了。有人在茶楼拍桌子说你守的是自家祖坟，有人说是替仇人守的。说书人坐在角落里听，没辩。他见你来了，把茶推过来：「你听，他们比我编得好。」
>
> `mq_w06_changed`：书传开了。守门的事被讲成守墓，守墓又被讲成守井。说书人说：「我只改了一个字，他们改了十个。」
>
> `mq_w06_no`：书还是传开了，只是书里的人不叫你的名字。说书人见你来了，把醒木压住：「不写你，他们反倒信了。」

**选项**

| # | 选项 | 结果 | 效果建议 |
|---|---|---|---|
| A | 由他们讲 | 你坐下把那碗茶喝了。散场时有人来问是不是你，你说不是。 | `bond(s,'w_06',12)`；`gainMerit(s,6)`；`setFlag(s,'mq_w06_let')`；`log(s,'deed','书里的那个人传歪了，你由他们讲。','w_06')` |
| B | 上台自己讲一遍（−1 年） | 你讲了半个时辰，讲得干巴巴。台下没人走。说书人在旁边一直没笑。 | `spend(s,1)`；`ensure(s).wu += 1`；`bond(s,'w_06',8)`；`gainMerit(s,10)`；`setFlag(s,'mq_w06_self')`；`log(s,'deed','你上台把书里的那个人自己讲了一遍。','w_06')` |
| C | 让他改回来 | 他说改不了了，书已经传出去。他答应下一段替你圆一句。 | `bond(s,'w_06',4)`；`setFlag(s,'mq_w06_fix')`；`log(s,'omen','书里的那个「你」传歪了，你让说书人改回来。','w_06')` |

### mq_w06_3 · 撕下来的那页

- 旧卡：`LEDGER_RETURNS.huaben[1]`（`src/data_ledger_ext8.js:173`）
- 人物：`w_06`
- 触发：回响卡后 3–7 年；`when: flagOf(s,'mq_w06_let') || flagOf(s,'mq_w06_self') || flagOf(s,'mq_w06_fix')`；建议 `at: 38`
- 地点：`map` 或 `gate`
- next：无
- 旗标：`mq_w06_page` / `mq_w06_keep` / `mq_w06_truth`
- 接线：`code: 需接线`

**正文**（按回响卡旗标取一版）

> `mq_w06_let`：说书人要北上了。他从箱底翻出一沓纸，是那段书的手稿。「这一页我撕了。」他把纸推过来，「讲的人太多，真的那版没人信了。」纸上是你当年答的那三个细节。
>
> `mq_w06_self`：说书人要北上了。手稿上有一页是你自己讲的，字迹和他的不一样。他把那页揭下来：「这页你带走。剩下的我拿去北方讲。」
>
> `mq_w06_fix`：说书人要北上了。手稿改过几回，页边都是涂痕。他说：「改回来了，可没人信。」他把改过的那页推给你。

**选项**

| # | 选项 | 结果 | 效果建议 |
|---|---|---|---|
| A | 收下那页 | 纸上有他的字，也有你的话，中间隔了很多年。你折起来收进怀里。 | `bond(s,'w_06',10)`；`gainMerit(s,2)`；`setFlag(s,'mq_w06_page')`；`log(s,'bond','说书人把那页手稿留给了你。','w_06')` |
| B | 让他带走，接着讲 | 他把那页塞回箱底，说：那我就不撕了。 | `bond(s,'w_06',12)`；`gainMerit(s,8)`；`setFlag(s,'mq_w06_keep')`；`log(s,'deed','那页手稿，你让说书人带走接着讲。','w_06')` |
| C | 问他哪一版是真的 | 他说：你记得的那版。说完把箱子扣上，扣了两下才扣严。 | `ensure(s).wu += 2`；`bond(s,'w_06',4)`；`setFlag(s,'mq_w06_truth')`；`log(s,'omen','你问说书人哪一版是真的。他说：你记得的那版。','w_06')` |

> 旧链第二张回响会给一个 keepsake「说书人的手稿一页」。新链不写 `keepsakes`，也不发物品；那页纸只在正文里，玩家记得就记得。

---

## 6. 按卡替换表

> 原则：旧卡全部保留在源文件里，不删；K-08 只在接线层用新卡替换旧卡的触发/结算。旧档里已经看过的旧卡，不补看新卡；新档从新链走。两边都保留的那一段，由 lead 决定是停用旧链还是降权。
> 旧回响卡在代码里没有 id，表里用 `LEDGER_RETURNS.<chain>[n]` 定位；旧开头卡有 id。

### 6.1 守剑人

| 旧卡 | 位置 | 旧卡 / 旧 id | 新 id | 动作 |
|---|---|---|---|---|
| 风口那一柄 | `src/data_ledger_ext.js:37` | `lg_swordkeep_open` | `mq_nvzi_1` | 改写标题/正文/选项；去掉 `ledgerAdd`，改落 `mq_nvzi_*` |
| 名簿上这一行 | `src/data_ledger_ext.js:124` | `LEDGER_RETURNS.swordkeep[0]` | `mq_nvzi_2` | 改写；去掉 `ledgerSettle` / `next(...)`，改落旗标 |
| 剑还插在那儿 | `src/data_ledger_ext.js:164` | `LEDGER_RETURNS.swordkeep[1]` | `mq_nvzi_3` | 改写；去掉 `ledgerSettle`；正文读 `mq_nvzi_own/hers/wait` |

### 6.2 陈执事

| 旧卡 | 位置 | 旧卡 / 旧 id | 新 id | 动作 |
|---|---|---|---|---|
| 炉边那碗药 | `src/data_ledger.js:92` | `lg_med_open` | `mq_chen_1` | 改写；去掉 `ledgerAdd`；保留"先记着"的口吻 |
| 账本翻到那一页 | `src/data_ledger.js:429` | `LEDGER_RETURNS.med[0]` | `mq_chen_2` | 改写；去掉 `ledgerSettle` / `next(...)`；"递丹"改成"采一株药"，不依赖背包 |
| 旧药盒 | `src/data_ledger.js:470` | `LEDGER_RETURNS.med[1]` | `mq_chen_3` | 改写；不加丹、不发物品；41 岁后用 `goneOk` 留盒版 |

### 6.3 裴七

| 旧卡 | 位置 | 旧卡 / 旧 id | 新 id | 动作 |
|---|---|---|---|---|
| 替他守一夜 | `src/data_ledger.js:133` | `lg_night_open` | `mq_pq_1` | 改写；去掉 `ledgerAdd` |
| 裴七来还那一夜 | `src/data_ledger.js:496` | `LEDGER_RETURNS.night[0]` | `mq_pq_2` | 改写；去掉 `ledgerSettle` / `next(...)`；寿元 +1 保留 |
| 一枚旧铜钱 | `src/data_ledger.js:536` | `LEDGER_RETURNS.night[1]` | `mq_pq_3` | 改写；旧卡的"灵石 +2"删掉，只留铜钱的话 |

### 6.4 说书人

| 旧卡 | 位置 | 旧卡 / 旧 id | 新 id | 动作 |
|---|---|---|---|---|
| 照你的样子讲 | `src/data_ledger_ext8.js:42` | `lg_huaben_open` | `mq_w06_1` | 改写；去掉 `ledgerAdd` |
| 书里的那个人 | `src/data_ledger_ext8.js:134` | `LEDGER_RETURNS.huaben[0]` | `mq_w06_2` | 改写；去掉 `ledgerSettle` / `next(...)` |
| 撕下来的那页 | `src/data_ledger_ext8.js:173` | `LEDGER_RETURNS.huaben[1]` | `mq_w06_3` | 改写；去掉 keepsake 与 `ledgerSettle` |

### 6.5 不动的旧卡

| 内容 | 位置 | 原因 |
|---|---|---|
| `dg_keeper_1/2/3` 剑狱三阶段 | `src/data_trial.js:368` | 另一条守剑人线，走剑狱深度，不抢 |
| `nvzi` 四步心事 | `src/data_mind.js:267` | 人物心事，不并入主线 |
| `e_pq1/2/3` 名额/道比 | `src/life.js:8019` | 裴七另一条线，`pq_*` 旗标不动 |
| `e_chen` / `n_chen` / `n_chen2` | `src/life.js:2076` / `:3661` / `:3749` | 丹房日常卡，不并入药账 |
| `fuxu` 陈执事第二链 | `src/data_ledger_ext9.js:41` | 另一条账本链，不碰 |
| `mx2_w06_book` 说书人心事 | `src/data_mind_ext2.js:141` | 人物心事，不并入 |

---

## 7. 旗标总表

> 36 个，全部只写 `l.story.flags`。同一张卡内互斥；跨链不重名。

| 链 | 卡 | 旗标 | 含义 | 谁读 |
|---|---|---|---|---|
| 守剑人 | `mq_nvzi_1` | `mq_nvzi_watch` | 在风口站到日落 | `mq_nvzi_2` 正文 |
| 守剑人 | `mq_nvzi_1` | `mq_nvzi_moved` | 把剑挪到背风石缝 | `mq_nvzi_2` 正文 |
| 守剑人 | `mq_nvzi_1` | `mq_nvzi_left` | 说风大，先走 | `mq_nvzi_2` 正文 |
| 守剑人 | `mq_nvzi_2` | `mq_nvzi_own` | 名簿上写了你的姓 | `mq_nvzi_3` 正文 |
| 守剑人 | `mq_nvzi_2` | `mq_nvzi_hers` | 名簿上写了她的名字 | `mq_nvzi_3` 正文 |
| 守剑人 | `mq_nvzi_2` | `mq_nvzi_wait` | 名簿那一行还空着 | `mq_nvzi_3` 正文 |
| 守剑人 | `mq_nvzi_3` | `mq_nvzi_stand` | 和她一起挡住收剑的车 | 结局判词可选 |
| 守剑人 | `mq_nvzi_3` | `mq_nvzi_take` | 把剑抱走 | 结局判词可选 |
| 守剑人 | `mq_nvzi_3` | `mq_nvzi_ask` | 问过剑归谁 | 结局判词可选 |
| 陈执事 | `mq_chen_1` | `mq_chen_drank` | 喝了那碗药 | `mq_chen_2` 正文 |
| 陈执事 | `mq_chen_1` | `mq_chen_paid` | 当场付了三块灵石 | `mq_chen_2` 正文 |
| 陈执事 | `mq_chen_1` | `mq_chen_refused` | 没喝，自己熬 | `mq_chen_2` 正文 |
| 陈执事 | `mq_chen_2` | `mq_chen_repaid` | 守一夜炉，算清 | `mq_chen_3` 正文 |
| 陈执事 | `mq_chen_2` | `mq_chen_owed` | 再欠几年 | `mq_chen_3` 正文 |
| 陈执事 | `mq_chen_2` | `mq_chen_denied` | 装作不记得 | `mq_chen_3` 正文 |
| 陈执事 | `mq_chen_3` | `mq_chen_box` | 收下旧药盒 | 结局判词可选 |
| 陈执事 | `mq_chen_3` | `mq_chen_closed` | 把药盒放回炉边 | 结局判词可选 |
| 陈执事 | `mq_chen_3` | `mq_chen_asked` | 问过他调去哪里 | 结局判词可选 |
| 裴七 | `mq_pq_1` | `mq_pq_night` | 替他守到天亮 | `mq_pq_2` 正文 |
| 裴七 | `mq_pq_1` | `mq_pq_walk` | 陪他上后坡 | `mq_pq_2` 正文 |
| 裴七 | `mq_pq_1` | `mq_pq_refused` | 说有事，没守 | `mq_pq_2` 正文 |
| 裴七 | `mq_pq_2` | `mq_pq_repaid` | 让他守回来 | `mq_pq_3` 正文 |
| 裴七 | `mq_pq_2` | `mq_pq_norepay` | 说不用还 | `mq_pq_3` 正文 |
| 裴七 | `mq_pq_2` | `mq_pq_owed` | 让他再欠着 | `mq_pq_3` 正文 |
| 裴七 | `mq_pq_3` | `mq_pq_coin` | 收下铜钱 | 结局判词可选 |
| 裴七 | `mq_pq_3` | `mq_pq_nocoin` | 把铜钱推回去 | 结局判词可选 |
| 裴七 | `mq_pq_3` | `mq_pq_asked` | 问过他下山的路 | 结局判词可选 |
| 说书人 | `mq_w06_1` | `mq_w06_yes` | 让他照着讲 | `mq_w06_2` 正文 |
| 说书人 | `mq_w06_1` | `mq_w06_changed` | 把守墓改成守门 | `mq_w06_2` 正文 |
| 说书人 | `mq_w06_1` | `mq_w06_no` | 不许提我 | `mq_w06_2` 正文 |
| 说书人 | `mq_w06_2` | `mq_w06_let` | 由他们讲 | `mq_w06_3` 正文 |
| 说书人 | `mq_w06_2` | `mq_w06_self` | 自己上台讲一遍 | `mq_w06_3` 正文 |
| 说书人 | `mq_w06_2` | `mq_w06_fix` | 让他改回来 | `mq_w06_3` 正文 |
| 说书人 | `mq_w06_3` | `mq_w06_page` | 收下那页手稿 | 结局判词可选 |
| 说书人 | `mq_w06_3` | `mq_w06_keep` | 让他带走接着讲 | 结局判词可选 |
| 说书人 | `mq_w06_3` | `mq_w06_truth` | 问过哪一版是真的 | 结局判词可选 |

---

## 8. 给 K-08 的接线

1. **接入点**：四条链的首卡进 `STORY`（或 `CHAPTER_CARDS` 的章末位），后两张只由 `next` 排队；不要同时塞进随机池，否则 `next` 没到就先被抽出来。
2. **`next` 的落法**：现有 `STORY` 没有 `next` 字段。K-08 二选一：
   - 在 `nextBeat` 里加一个 `waiting` 表：首卡选完把 `{id: 'mq_nvzi_2', at: y(s)+5}` 放进 `story.flags` 之外的内存队列（不改存档字段）；
   - 或把三张卡都写进 `STORY`，用 `at` + `when` 旗标控制先后，`next` 只作文档索引。
   两种都不新增 state 字段；推荐第二种，旧档最稳。
3. **陈执事上限**：`mq_chen_3` 最迟 40 岁；41 岁后加 `goneOk: true`，正文用留盒版。`namesGone` 会拦"陈执事"三个字，`goneOk` 是现有字段，不新增。
4. **旧链处理**：按 §6 替换；旧 `LEDGER_OPENERS` / `LEDGER_RETURNS` 不删。若 K-08 先接新链、旧链还活着，同一世可能两次"风口/药账"；建议在替换完成前，给旧四链加 `sig: false` 或降权（由 lead 定，不在本卡改源码）。
5. **`storyDone`**：四条链是条件节点，不计入必到 24；若 K-08 把它们算进 `storyDone`，主线完成口径会从 18 变 30，需 lead 确认。
6. **旧档**：旧档若已 `seen` 旧 id，新 id 不补看；新档从 `mq_*` 走。`story.flags` 缺 `mq_*` 时按 `undefined`，不迁移。
7. **地点**：守剑人 `sword`；陈执事 `alchemy`；裴七 `forest`（收束可 `map`）；说书人 `plaza`（收束可 `map`/`gate`）。四人都不新增场景。

---

## 9. 与 S-06 / K-07 的接口

- **不改 12 类结局**：S-06 的 `stele / return / push / back / nameless / thunder / out / bound / well / lamp / demon / heir` 一个不增、一个不减。
- **不新增 `endingOf` 变量**：`endingOf(state, ok, moment)` 的签名和条件表不动。四条链不写 `resolve`、不写 `well_guard` / `lamp_keeper` / `heir`，也不碰 `karma >= 6` 的魔线门槛。
- **不制造"账"**：新链不调用 `ledgerAdd`，所以不影响 `ledgerMood()` 的 `dirty` / `refused` / `lapsed` / `due`。这是有意的：这四条是"人情因果"，不是"账本因果"。若 lead 想让它们进「账」结局，那是另一张卡（要给 S-06 加条件），本稿不做。
- **K-07 可选读取**：`mq_nvzi_*` / `mq_chen_*` / `mq_pq_*` / `mq_w06_*` 只作判词追加行的素材。K-07 读不到这些旗标时，判词照旧；读到了，最多多一句，不改变 key。建议 K-07 先不读，等 K-08 接完再决定。
- **K-08 与 K-07 的顺序**：K-07 先落 12 类；K-08 再接这四条链。四条链不阻塞 K-07。

---

## 10. 待 lead 定

1. **任务卡口径**：`TASKS_WAVE3.md` 的 S-07 原卡写的是「主线第二批 +20–25 节点，写 `main-quest-2-cards-2.md`」；本次按用户口径改成「四条旧链补因果，写 `main-quest-2-new-chains.md`」。两份口径哪份为准，请 lead 在 `LEAD_NOTES` 里确认。
2. **旧四链的存废**：新链接线后，旧 `swordkeep` / `med` / `night` / `huaben` 是停用、降权，还是留给旧档？本稿只做替换表，不改源码。
3. **`next` 字段**：现有 `STORY` 没有 `next`。K-08 是加 `next`，还是用 `at` + `when` 模拟？本稿两种都能落地，推荐后者。
4. **陈执事 41 岁**：`mq_chen_3` 用 `goneOk` 留盒版，还是把整条链压到 40 岁前必到？后者会和 `q2_14`（守炉）抢年份。
5. **说书人手稿**：旧链给 keepsake，新链不给。若 lead 要保留这件旧物，需要 K-08 单独写 `keepsakes`，但那就不是"不新增物品"了。
6. **`storyDone` 口径**：四条链算不算主线进度？算，则 `storyDone` 从 18 变 30；不算，则只作条件节点。
7. **编号前缀**：`mq_` 是否与后续主线第三批的命名冲突？若 K-08 要统一成 `q2_*`，替换表里的新 id 要整体改一遍。

---

## 11. 自检

结构脚本 `node /tmp/s07-check.mjs` 读本文件的卡片块，核对：

- 4 人 × 3 卡 = 12 张；
- id 唯一，前缀只出现 `mq_nvzi` / `mq_chen` / `mq_pq` / `mq_w06`；
- 每条链 `mq_x_1 → mq_x_2 → mq_x_3 → 无`，`next` 闭合；
- 36 个旗标不重名，且每张卡至少 3 个；
- 卡片块内不出现 `ledgerAdd` / `ledgerSettle` / `addItem` / `chain:`；
- `who` 只在 `nvzi` / `chen` / `peiqi` / `w_06` 四个里。

原始输出见 `docs/handoff/REPORT_S-07.md` §5。
