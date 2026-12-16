/* 灵墟 · 事件卡扩展包 4（协作者内容区：E-06 首小时 / 前三岁 · +20 张，16–24 岁；lead 只做接线，勿动 data_act2.js / data_early.js / data_mid.js 等已有文件）
 *
 * 写法完全照搬 src/data_events_ext3.js 与 src/data_act2.js：在数组里写卡，字段只用既有字段：
 *   { id: 'a2e4_<slug>', once: true, early: true, scenes: ['gate'|'plaza'|'map'|'library'|'alchemy'|'sword'|'realm'|'forest'|'tribulation'], ageMin, ageMax, kicker: '第X幕 · 小标题', title, body, opts: [{ t, res, fx }] }
 * 硬性：每张卡必须有代价/取舍（spend(s,1) / 灵石 / 好感− / 业力+ / 失去机会）；数值克制（功德 <=8、悟 <=2、业力 ±1、灵石 ±2~4）；
 *   log kind 只用 deed/bond/evil/omen（life.KIND 里没有 grudge）；不新增 NPC/物品/系统字段；id 前缀 a2e4_，全库唯一。
 * 已由 src/life.js 并入 EVENTS 池，写入即生效。规范见 docs/COLLAB_BRIEF_FOR_ASSISTANT.md §7 与 docs/handoff/TASKS_WAVE3.md。
 * 自检：node --check src/data_events_ext4.js；node scripts/validate-content.mjs；node scripts/sim-events.mjs 40。
 */
import { ensure, spend, spendLingshi, gainMerit, addLingshi, bond } from './life.js';

const log = (s, kind, text) => {
  const e = ensure(s);
  e.chronicle.push({ year: e.year, kind, text });
};
const mark = (s, k) => {
  ensure(s).story.flags[k] = ensure(s).year;
};

export const EVENTS_EXT4 = [
  {
    id: 'a2e4_root_trace',
    once: true,
    early: true,
    scenes: ['gate'],
    kicker: '第一幕 · 石台',
    ageMin: 16,
    ageMax: 24,
    title: '石台上那块浅的',
    body: '测灵根的石台摆在门房边上，石面上有许多浅坑，是手按出来的。管事的说，坑深的根骨厚，坑浅的一按就平。你找到自己按过的那块，比旁边的浅，边上还添了一道新裂纹。石头不说话，台角的黄纸被风吹得翻卷。',
    opts: [
      {
        t: '再按一次（−1 年）',
        res: '按到日头偏西，掌心发麻。管事的来收摊，看了一眼说：石头不改口。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e4_root_trace');
          log(s, 'deed', '你在测灵石上又按了一回，坑还是那么浅。');
        },
      },
      {
        t: '拿指甲抠那道裂纹',
        res: '裂纹里嵌着石粉，抠出来是白的。第二年开春，那道裂纹长了一寸。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e4_root_traceb');
          log(s, 'omen', '你抠了测灵石上的裂纹，抠出一点白粉。');
        },
      },
      {
        t: '把手在衣襟上擦净',
        res: '你擦了三下，衣襟上留一道白印。挑水的时辰到了，你挑了两趟，没再去看。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2e4_root_tracec');
          log(s, 'deed', '测灵石上按出的浅坑，你没再看第二眼。');
        },
      },
    ],
  },
  {
    id: 'a2e4_gate_roster',
    once: true,
    early: true,
    scenes: ['gate'],
    kicker: '第一幕 · 值牌',
    ageMin: 16,
    ageMax: 24,
    title: '牌背面的替字',
    body: '门房墙上挂一排木牌，写着值夜的人名。收牌的人把你的牌翻过来，背面多刻了一个“替”字。有人替你值过一夜，牌上没留名。管事的说，替的人要自己留名，没留就当没这回事；你若认下，月底的工钱照给。',
    opts: [
      {
        t: '认下，补值一夜（−1 年）',
        res: '那夜没风。你坐在门房里，把更漏听完了三遍。天快亮时，有个人从墙外走过，没进门。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2e4_gate_roster');
          log(s, 'deed', '值夜的牌背面多了个替字，你认下，补值了一夜。');
        },
      },
      {
        t: '把牌翻回去，当没看见',
        res: '牌挂回原处，替字朝里。月底工钱多了半吊，你没问是谁的。',
        fx: (s) => {
          ensure(s).karma += 1;
          addLingshi(s, 2);
          mark(s, 'a2e4_gate_rosterb');
          log(s, 'omen', '值夜牌上的替字你翻了过去，月底多拿了半吊钱。');
        },
      },
      {
        t: '问门房是谁替的（−1 年）',
        res: '老头想了半天，说西屋有个咳嗽的，前几天下山了。你去西屋看，床板空着，草席卷在墙角。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e4_gate_rosterc');
          log(s, 'deed', '你问门房是谁替你值了夜，问到一个已经下山的人。');
        },
      },
    ],
  },
  {
    id: 'a2e4_plaza_rice_bucket',
    once: true,
    early: true,
    scenes: ['plaza'],
    kicker: '第一幕 · 饭桶',
    ageMin: 16,
    ageMax: 24,
    title: '桶底半勺',
    body: '饭桶抬到广场，一人一勺。轮到你时，桶底只剩半勺，后头还排着六个人。伙房的说今天就这些，多添要扣下月的米。勺子在桶沿上磕了两下，声音很空。风把桶边的米糠吹起来，落在石板上。',
    opts: [
      {
        t: '把半勺添给后头的人（−1 年）',
        res: '那天夜里你喝了三碗水。第二天伙房的给你留了一块锅巴，压在灶台边上，还是温的。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          mark(s, 'a2e4_plaza_rice_bucket');
          log(s, 'deed', '桶底只剩半勺饭，你添给了后头的人。');
        },
      },
      {
        t: '照常盛进自己碗里',
        res: '你吃得很慢。后面的人散了，没人说话。桶底那层米汤，你也没刮。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e4_plaza_rice_bucketb');
          log(s, 'omen', '桶底只剩半勺饭，你照常盛进了自己碗里。');
        },
      },
      {
        t: '跟伙房的争一句',
        res: '他把勺子往桶里一扔，说你来分。你分了七碗，自己那碗最稀。',
        fx: (s) => {
          gainMerit(s, 3);
          bond(s, 'w_01', 1);
          mark(s, 'a2e4_plaza_rice_bucketc');
          log(s, 'bond', '饭不够分，你接过勺子分了七碗，自己那碗最稀。');
        },
      },
    ],
  },
  {
    id: 'a2e4_map_first_debt',
    once: true,
    early: true,
    scenes: ['map'],
    kicker: '第一幕 · 册费',
    ageMin: 16,
    ageMax: 24,
    title: '差一块灵石',
    body: '山下的小铺子代收入门册费，一人一块灵石。排在你前面的孩子把口袋翻了两遍，还差一块。掌柜把册子往回抽，说下月再来。后面的人开始跺脚，屋外的骡子叫了一声。门槛边落着一枚磨旧的铜钱，孩子的手腕细得能看见骨头，口袋底翻出一小撮线头。掌柜的毛笔在砚边停了停，屋里有人往门外吐了口痰。',
    opts: [
      {
        t: '替他垫一块（灵石 −2）',
        res: '他说明月就还。到了明月他没来，再一个月也没有。册子上他的名字还在，墨迹被手摸得发亮。',
        fx: (s) => {
          spendLingshi(s, 2);
          gainMerit(s, 4);
          mark(s, 'a2e4_map_first_debt');
          log(s, 'bond', '你替前头一个孩子垫了一块灵石的册费，他说下月还。');
        },
      },
      {
        t: '不垫，往前一步',
        res: '你交完钱出门，他还站在柜台边。掌柜说，回去凑凑，凑不齐就把名字划了。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e4_map_first_debtb');
          log(s, 'omen', '册费差一块的孩子站在柜台边，你越过他，先交了。');
        },
      },
      {
        t: '跟掌柜说先记着（−1 年）',
        res: '掌柜在账页边上画了个圈，说月底清。月底他没来，你在铺子里搬了三天货，把那一块抵了。他后来提着一小袋栗子来，你分给了同屋。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          mark(s, 'a2e4_map_first_debtc');
          log(s, 'bond', '你替欠册费的孩子说情，月底搬了三天货把那一块抵了。');
        },
      },
    ],
  },
  {
    id: 'a2e4_gate_beggar',
    once: true,
    early: true,
    scenes: ['gate'],
    kicker: '第一幕 · 门槛',
    ageMin: 16,
    ageMax: 24,
    title: '隔一道门槛',
    body: '山门外的石阶上坐着个孩子，脚边一只缺口的碗。他不要饭，只要一口水，说喝完就走。守门的规矩写得很清楚：外人不得入内。水缸在门里，离门槛三步。日头正毒，他的嘴唇起了皮。',
    opts: [
      {
        t: '舀一碗，隔门槛递出去（−1 年）',
        res: '管事的看见，罚你扫三天石阶。孩子把水喝了，碗扣在阶上，走的时候没回头。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2e4_gate_beggar');
          log(s, 'deed', '山门外的孩子讨水，你隔门槛递了一碗，被罚扫石阶。');
        },
      },
      {
        t: '让他自己去山下溪边',
        res: '他应了一声，端碗往坡下走。碗底还剩一点雨水，晃出来打湿了鞋。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e4_gate_beggarb');
          log(s, 'omen', '山门外的孩子讨水，你让他自己去溪边。');
        },
      },
      {
        t: '把缸边的水瓢给他',
        res: '瓢是门房的公物，第二天对不上数，账记在你头上。你赔了两块灵石。',
        fx: (s) => {
          spendLingshi(s, 2);
          gainMerit(s, 2);
          mark(s, 'a2e4_gate_beggarc');
          log(s, 'deed', '你把门房的水瓢给了讨水的孩子，赔了两块灵石。');
        },
      },
    ],
  },
  {
    id: 'a2e4_map_first_secret',
    once: true,
    early: true,
    scenes: ['map'],
    kicker: '第一幕 · 袖里',
    ageMin: 17,
    ageMax: 24,
    title: '没粘口的信',
    body: '你在路边的草丛里捡到一封信，封口没粘，里头是一张画了押的契。契上写了一个人名，是山上的人。你把信塞进袖子，袖口那道线硌着手腕。回山的路上，你走了两遍同一个岔口。',
    opts: [
      {
        t: '送去门房（−1 年）',
        res: '门房看完，把信压在砚台下，说这事你别提。你后来再没见过那张契，也没再见过那个人。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          mark(s, 'a2e4_map_first_secret');
          log(s, 'deed', '你捡到一封没粘口的信，送到了门房。');
        },
      },
      {
        t: '自己收着',
        res: '你把信藏在铺盖底下。此后每回晒被子，都要先摸一摸那个角。夜里翻身，总觉得袖子还在。',
        fx: (s) => {
          ensure(s).wu += 1;
          mark(s, 'a2e4_map_first_secretb');
          log(s, 'omen', '一封没粘口的信，你藏在铺盖底下，没给任何人看。');
        },
      },
      {
        t: '照着人名去问（−1 年）',
        res: '你问到第三个人就不问了。有人劝你，信上的事知道一半最难过；说这话的人，手一直在抖。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 1);
          mark(s, 'a2e4_map_first_secretc');
          log(s, 'omen', '你照着信上的名字问了两个人，问到第三个就停了。');
        },
      },
    ],
  },
  {
    id: 'a2e4_map_mule_load',
    once: true,
    early: true,
    scenes: ['map'],
    kicker: '第一幕 · 驮队',
    ageMin: 17,
    ageMax: 24,
    title: '绕半天路',
    body: '山道上有支驮队，两匹骡子驮着盐包。领队的说前头塌了半面坡，绕路要多走半天，问你顺不顺路搭把手。绕的那条要过一片坟地，天黑前到不了驿站。骡子的鼻息喷出白气。',
    opts: [
      {
        t: '搭手，绕路（−1 年）',
        res: '过坟地时没人说话。到了驿站，领队的数出两块灵石塞给你，说盐包没湿，值这个。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          addLingshi(s, 2);
          mark(s, 'a2e4_map_mule_load');
          log(s, 'deed', '你替驮队搭手绕了半天路，过了一片坟地。');
        },
      },
      {
        t: '走原路，自己快些',
        res: '你翻过塌坡，鞋底沾了一层黄泥。到驿站时天还没黑，驮队在后头，铃声响了很久。',
        fx: (s) => {
          ensure(s).wu += 1;
          mark(s, 'a2e4_map_mule_loadb');
          log(s, 'deed', '驮队要绕路，你走原路先到了驿站。');
        },
      },
      {
        t: '只帮把盐包卸下来（−1 年）',
        res: '卸到第三包，腰闪了一下，疼了半个月。领队的给你留了半包粗盐。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 2);
          mark(s, 'a2e4_map_mule_loadc');
          log(s, 'deed', '你只帮驮队卸了盐包，腰疼了半个月。');
        },
      },
    ],
  },
  {
    id: 'a2e4_plaza_root_read',
    once: true,
    early: true,
    scenes: ['plaza'],
    kicker: '第一幕 · 名册',
    ageMin: 17,
    ageMax: 24,
    title: '念到你的那一栏',
    body: '广场的石桌上摊着入门名册，执事一栏一栏念：姓名、年岁、灵根。念到你，他停了一下，把那一栏的墨吹干，才念出口。队伍里有人回头看你，看了一眼，又转回去。名册的纸边被风掀起，按住又翘起来。',
    opts: [
      {
        t: '上前看清自己那一行（−1 年）',
        res: '字是别人代写的，笔画很粗。你看了很久，只记住自己名字后头那个小注，墨色比别处深。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 1);
          mark(s, 'a2e4_plaza_root_read');
          log(s, 'deed', '名册念到你的灵根，你上前把自己那一行看了很久。');
        },
      },
      {
        t: '退到队伍后头',
        res: '你退了两步，后面的人补上来。念到下一个名字时，声音已经换了人。',
        fx: (s) => {
          mark(s, 'a2e4_plaza_root_readb');
          log(s, 'omen', '名册念到你的灵根，你退到了队伍后头。');
        },
      },
      {
        t: '问执事那一栏怎么念',
        res: '他抬眼看你，说念法不重要，往后看你怎么用。队伍里笑了两声，他没笑。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 2);
          ensure(s).wu += 1;
          mark(s, 'a2e4_plaza_root_readc');
          log(s, 'deed', '你问执事灵根那一栏怎么念，他说往后看你怎么用。');
        },
      },
    ],
  },
  {
    id: 'a2e4_plaza_first_grudge',
    once: true,
    early: true,
    scenes: ['plaza'],
    kicker: '第一幕 · 差事',
    ageMin: 18,
    ageMax: 24,
    title: '他等了两年',
    body: '广场分派差事，扫塔和看药圃各有三个名额。你报了扫塔，管事把你的名字写在前面。旁边一个比你高半头的人把笔按在纸上，墨洇开一块。他说他等了两年，今年再轮不上，家里就要他下山。',
    opts: [
      {
        t: '把名额让给他（−1 年）',
        res: '你去看药圃，日头晒了一整天。他扫塔回来，从你身边过，没说话，脚步比平常快。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2e4_plaza_first_grudge');
          log(s, 'deed', '分差事时你把扫塔的名额让给了等两年的人，自己去看药圃。');
        },
      },
      {
        t: '不让，名字照写',
        res: '他把你名字后头添了一笔，不知道添的什么。此后每回在广场碰见，他都先让开路。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e4_plaza_first_grudgeb');
          log(s, 'omen', '差事名额你没让，他在你名字后头添了一笔。');
        },
      },
      {
        t: '跟管事说，加一个名额',
        res: '管事说名额是死的，人不是。最后两个人都去，工钱减半。他先走了，走时踢了一脚石阶。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 2);
          mark(s, 'a2e4_plaza_first_grudgec');
          log(s, 'deed', '你替争名额的人说了话，两个人一起去扫塔，工钱减半。');
        },
      },
    ],
  },
  {
    id: 'a2e4_gate_night_tracks',
    once: true,
    early: true,
    scenes: ['gate'],
    kicker: '第一幕 · 脚印',
    ageMin: 18,
    ageMax: 24,
    title: '一行泥脚印',
    body: '清早开门，门内的青砖上有一行泥脚印，从山门通到柴房，又折回来。守门的问你昨夜听见没有。柴房的门虚掩着，门闩挂在一边，里面少了一捆干柴。砖缝里的泥还是湿的。',
    opts: [
      {
        t: '说没听见',
        res: '他把脚印扫了，扫帚在砖上刮出轻声。那捆柴再没人提，柴房的门也修好了。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e4_gate_night_tracksb');
          log(s, 'omen', '山门里有一行泥脚印，守门的问你，你说没听见。');
        },
      },
      {
        t: '跟他一起去看柴房（−1 年）',
        res: '柴堆塌了半边，地上有个踩扁的草窝。他蹲下看了很久，说算了，天冷。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          ensure(s).wu += 1;
          mark(s, 'a2e4_gate_night_tracks');
          log(s, 'deed', '你跟着守门的去看柴房，看见一个踩扁的草窝。');
        },
      },
      {
        t: '先去看看柴房里的人',
        res: '柴堆后头蹲着个烧火的小子，裤脚全是泥。你让他从后墙走，回来认了那捆柴，赔三块灵石。',
        fx: (s) => {
          spendLingshi(s, 3);
          gainMerit(s, 5);
          mark(s, 'a2e4_gate_night_tracksc');
          log(s, 'deed', '你放走了柴房里烧火的小子，自己认下那捆柴。');
        },
      },
    ],
  },
  {
    id: 'a2e4_gate_lost_tag',
    once: true,
    early: true,
    scenes: ['gate'],
    kicker: '第一幕 · 腰牌',
    ageMin: 18,
    ageMax: 24,
    title: '石缝里的腰牌',
    body: '山门口的石缝里卡着一块腰牌，漆掉了大半，只认得出一个“周”字。门房贴了告示：拾到交回，赏两块灵石；丢牌的人，罚一个月工钱。告示的角被风掀起，浆糊还没干透，按下去又翘起来。',
    opts: [
      {
        t: '交回去（灵石 +2）',
        res: '门房在册子上勾了一笔，数出两块灵石。丢牌的人站在旁边，看见牌子，没道谢，把手缩进袖子里。',
        fx: (s) => {
          addLingshi(s, 2);
          gainMerit(s, 3);
          mark(s, 'a2e4_gate_lost_tag');
          log(s, 'deed', '你把石缝里的腰牌交回了门房，领了两块灵石。');
        },
      },
      {
        t: '收着，等失主来找',
        res: '第三天有人来问，你说没见过。他走后，你把牌子压在枕下。此后一年，翻身时总听见它响。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e4_gate_lost_tagb');
          log(s, 'omen', '捡到的腰牌你收在枕下，有人来问，你说没见过。');
        },
      },
      {
        t: '照着牌上的名字去找人（−1 年）',
        res: '你在西厢找到他，他正卷铺盖。他说牌丢了就不打算留了。你把牌放在他床上，先走了，门没带上。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 2);
          bond(s, 'w_01', 1);
          mark(s, 'a2e4_gate_lost_tagc');
          log(s, 'bond', '你把捡到的腰牌送到西厢，人已经准备下山了。');
        },
      },
    ],
  },
  {
    id: 'a2e4_gate_late_knock',
    once: true,
    early: true,
    scenes: ['gate'],
    kicker: '第一幕 · 门闩',
    ageMin: 18,
    ageMax: 24,
    title: '落了闩',
    body: '你回山时，山门已经落了闩。门房里亮着灯，守门的老头在打盹。墙不高，翻过去没人看见；叫门要记一笔，月底扣工钱。风从领口灌进来，山道上还有半里地的霜，脚下的石子一踩一响。',
    opts: [
      {
        t: '叫门（−1 年）',
        res: '老头骂了两句，还是起来开了。册子上写了你的名字，字很小，压在最后一行，前面的名字都划了勾。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          mark(s, 'a2e4_gate_late_knock');
          log(s, 'deed', '你回山晚了，老老实实叫门，名字被记在册子最后一行。');
        },
      },
      {
        t: '翻墙进去',
        res: '落地时踩翻一只尿桶，声音在夜里传得很远。第二天全山门都知道你翻墙，管事的没罚，只让你把桶刷了。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e4_gate_late_knockb');
          log(s, 'omen', '山门落了闩，你翻墙进去，踩翻了一只尿桶。');
        },
      },
      {
        t: '在门洞里坐到天亮（−1 年）',
        res: '天快亮时腿麻得站不起来。老头开门看见你，什么也没问，把剩下的半块饼递过来，饼还是热的。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e4_gate_late_knockc');
          log(s, 'deed', '山门落了闩，你在门洞里坐到天亮。');
        },
      },
    ],
  },
  {
    id: 'a2e4_gate_new_disciple',
    once: true,
    early: true,
    scenes: ['gate'],
    kicker: '第一幕 · 保状',
    ageMin: 18,
    ageMax: 24,
    title: '他喊你前辈',
    body: '山门口来了个新入门的，十四五岁，抱着一卷铺盖。他见了你就喊前辈，把一张保状递过来，说签了才能留下。保状上写着，若他中途下山，保人赔三个月的月钱。他手上有冻疮，纸角被攥得发软。',
    opts: [
      {
        t: '签了（−1 年）',
        res: '他磕了个头，抱着铺盖跑进去。半年后他还在，只是每次见你都绕开走，大概是怕你提那三个月的月钱。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2e4_gate_new_disciple');
          log(s, 'deed', '你给新入门的孩子在保状上签了名。');
        },
      },
      {
        t: '不签，让他去找别人',
        res: '他站在门口，把保状折好，塞回怀里。后来听说他去了伙房，没拜成师，冬天还穿着那双破鞋。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e4_gate_new_discipleb');
          log(s, 'omen', '新入门的孩子求你作保，你没签。');
        },
      },
      {
        t: '先问清他为什么来（−1 年）',
        res: '他说家里只剩一个祖母，山下没田了。你签了，没提月钱的事。他后来每月给你送一次柴，堆在门口，不敲门。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          bond(s, 'w_01', 1);
          mark(s, 'a2e4_gate_new_disciplec');
          log(s, 'bond', '你问清新入门孩子的来处，给他作了保。');
        },
      },
    ],
  },
  {
    id: 'a2e4_map_milestone',
    once: true,
    early: true,
    scenes: ['map'],
    kicker: '第一幕 · 界石',
    ageMin: 18,
    ageMax: 24,
    title: '倒了的界石',
    body: '山道边的界石倒了，字朝下，一半埋在土里。石头不高，一个人抱不动。路过的挑夫说，别扶，界石一挪，两村的地就说不清是谁的。你蹲下摸了摸石面上的刻痕，凿口还很新，边上有青苔被蹭掉的一块。',
    opts: [
      {
        t: '找人一起扶正（−1 年）',
        res: '你们三个人把石头抬起来，垫了两块碎石。字重新朝上，是“南至溪口”。挑夫拍了拍手上的土，先走了。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2e4_map_milestone');
          log(s, 'deed', '你和路人把倒了的界石扶正，垫了两块碎石。');
        },
      },
      {
        t: '报给山下村里',
        res: '村长来看了一眼，说这石头去年也倒过一回。他数出两个铜板给你，你没要，他就收回去掖进腰带。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e4_map_milestoneb');
          log(s, 'deed', '界石倒了，你下山报给了村里。');
        },
      },
      {
        t: '把字拓下来（−1 年）',
        res: '你回山取了纸墨，拓完天已经黑了。纸上“南至溪口”四个字，最后一笔断了，像被石头自己咬掉。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 1);
          mark(s, 'a2e4_map_milestonec');
          log(s, 'deed', '界石倒了，你把石头上的字拓了下来。');
        },
      },
    ],
  },
  {
    id: 'a2e4_map_broken_cart',
    once: true,
    early: true,
    scenes: ['map'],
    kicker: '第一幕 · 独轮车',
    ageMin: 17,
    ageMax: 24,
    title: '替他看一会儿',
    body: '山道上一辆独轮车歪在坡边，车轴上缠着麻绳，绳断了。车上是一筐炭，用草席盖着。车主说去前头借根绳，让你替他看一会儿。日头已经偏西，山门关之前你得赶回去。车把上挂着一只水囊，晃一下，是空的。',
    opts: [
      {
        t: '守着，等到他回来（−1 年）',
        res: '他借回一根旧绳，两人把车推上坡。你回山时门已落闩，在门洞里坐到天亮。第二天他挑了两个炭块来，放在你门口。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2e4_map_broken_cart');
          log(s, 'deed', '你替断轴的车主守着一筐炭，等到他借绳回来。');
        },
      },
      {
        t: '不等了，先回山',
        res: '你走出半里地，回头看见有人蹲在车边翻草席。你没回去，脚步快了些，草席被掀起一角。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e4_map_broken_cartb');
          log(s, 'omen', '车主去借绳，你等不及，先回了山。');
        },
      },
      {
        t: '帮他修车（−1 年）',
        res: '你把麻绳拆开重编，接了三处。他掰了半块干饼给你，饼里有沙，你嚼得很慢，把水囊递还给他。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          ensure(s).wu += 1;
          mark(s, 'a2e4_map_broken_cartc');
          log(s, 'deed', '你替山道上的独轮车重编了麻绳。');
        },
      },
    ],
  },
  {
    id: 'a2e4_map_shortcut',
    once: true,
    early: true,
    scenes: ['map'],
    kicker: '第一幕 · 近道',
    ageMin: 18,
    ageMax: 24,
    title: '三根断香',
    body: '山道有条近道，从两棵歪松之间下去，能省半天。路口插着三根断香，香脚是新的。老樵夫说这条路去年丢过一个人，找了七天，只找回一只鞋。你怀里有一封信，今天必须送到山下。断香的灰被雨打湿，粘在石缝里，两棵歪松的枝桠上挂着几缕旧布条。老樵夫把背篓放下来，从里头摸出一块干饼，掰了一半给你。',
    opts: [
      {
        t: '走近道（−1 年）',
        res: '下去才知道坡是活的，脚一踩就滑。你拽着树根挪了半个时辰，信还在怀里，鞋底磨穿一只。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e4_map_shortcut');
          log(s, 'deed', '你走了那条插着断香的近道，鞋底磨穿一只。');
        },
      },
      {
        t: '绕大路，信晚一天（−1 年）',
        res: '你绕到天黑，在驿站歇了一夜。收信的人没说什么，把信放在烛边，没拆，先给你倒了碗热水。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 2);
          mark(s, 'a2e4_map_shortcutb');
          log(s, 'deed', '近道危险，你绕大路走，信晚到了一天。');
        },
      },
      {
        t: '在路口添一根香（−1 年）',
        res: '你把香插进土里，点了三次才着。走大路时，身后的烟一直没散，风也吹不直。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          mark(s, 'a2e4_map_shortcutc');
          log(s, 'omen', '你在近道路口替走失的人添了一根香。');
        },
      },
    ],
  },
  {
    id: 'a2e4_map_road_guide',
    once: true,
    early: true,
    scenes: ['map'],
    kicker: '第一幕 · 路引',
    ageMin: 18,
    ageMax: 24,
    title: '洇开的关防印',
    body: '有人托你把一封路引送到山下的驿站，说凭这个才能过关卡。路引封在油纸里，外头缠了三道线。走到半路下起雨，油纸破了个角，里头的字洇开一块，正好压在关防印上。驿站还在五里外。',
    opts: [
      {
        t: '照实送到（−1 年）',
        res: '驿丞对着印看了半天，说补一道手批也行，让你等了两个时辰。托你的人后来被罚了半月工钱。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          mark(s, 'a2e4_map_road_guide');
          log(s, 'deed', '路引被雨洇了印，你照实送到驿站，等了两个时辰。');
        },
      },
      {
        t: '找地方描一下（−1 年）',
        res: '你在驿站借了笔，把洇开的笔画补上。印看着还是歪，驿丞收了。你出门时手心全是汗。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).karma += 1;
          addLingshi(s, 2);
          mark(s, 'a2e4_map_road_guideb');
          log(s, 'omen', '路引的印洇了，你借笔描了一遍，驿丞收下了。');
        },
      },
      {
        t: '回去换一封',
        res: '你走回山上，托你的人已经下山了。路引在你怀里放了一夜，第二天油纸全软了，字也淡了。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 1);
          mark(s, 'a2e4_map_road_guidec');
          log(s, 'omen', '路引洇了印，你回山想换一封，人已经走了。');
        },
      },
    ],
  },
  {
    id: 'a2e4_plaza_errand_board',
    once: true,
    early: true,
    scenes: ['plaza'],
    kicker: '第一幕 · 差事榜',
    ageMin: 17,
    ageMax: 24,
    title: '两行字糊了',
    body: '广场的差事榜被雨打湿，两行字糊在一起。你看不清自己报的是扫塔还是掏沟。管事把笔递过来，说你自己认一个，认完就照这个算。榜下站着几个人，都在等你先开口。',
    opts: [
      {
        t: '认扫塔（−1 年）',
        res: '扫塔要爬九层，扫到第五层时腿开始抖。管事在榜上添了你的名字，墨是新的，压住了糊掉的那一行。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2e4_plaza_errand_board');
          log(s, 'deed', '差事榜糊了，你自己认下扫塔。');
        },
      },
      {
        t: '认掏沟（−1 年）',
        res: '沟里的水是黑的，掏到一半又下雨。第二天有人在你门口放了一双旧草鞋，鞋底纳得很密。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2e4_plaza_errand_boardb');
          log(s, 'deed', '差事榜糊了，你自己认下掏沟。');
        },
      },
      {
        t: '问是谁把榜淋湿的',
        res: '没人应。管事把榜揭下来，说重写一张，你今天不用去了。你在广场站到天黑，看别人一个个领了差事走。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2e4_plaza_errand_boardc');
          log(s, 'omen', '差事榜糊了，你问是谁淋湿的，没人应。');
        },
      },
    ],
  },
  {
    id: 'a2e4_plaza_talisman',
    once: true,
    early: true,
    scenes: ['plaza'],
    kicker: '第一幕 · 半张符',
    ageMin: 18,
    ageMax: 24,
    title: '石板缝里的符',
    body: '广场的石板缝里卡着半张符，符脚画到一半，朱砂还是鲜的。旁边就是卖符的摊子，摊主正低头理纸。符纸的断口很齐，不是扯的，是撕的。风一吹，半张符的一角翻起来，又落下。',
    opts: [
      {
        t: '捡起来交给摊主（灵石 +2）',
        res: '摊主看了一眼，说是废的，还是数了两块灵石给你。他把那半张符压在一摞纸底下，压得很靠里。',
        fx: (s) => {
          addLingshi(s, 2);
          gainMerit(s, 3);
          mark(s, 'a2e4_plaza_talisman');
          log(s, 'deed', '你把石板缝里的半张符交给摊主，收了两块灵石。');
        },
      },
      {
        t: '自己收着',
        res: '你把符夹进书里。夜里翻书，朱砂蹭在指头上，洗了两遍才掉。第二天书页上留了一个红印。',
        fx: (s) => {
          ensure(s).wu += 1;
          mark(s, 'a2e4_plaza_talismanb');
          log(s, 'omen', '半张画到一半的符，你夹进了书里。');
        },
      },
      {
        t: '问是谁撕的（−1 年）',
        res: '摊主说，画坏了的符都撕。他顿了顿，又说，这一张不是他撕的。你没再问，他也没再说。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 1);
          mark(s, 'a2e4_plaza_talismanc');
          log(s, 'deed', '你问摊主那半张符是谁撕的，他没答上来。');
        },
      },
    ],
  },
  {
    id: 'a2e4_plaza_seat',
    once: true,
    early: true,
    scenes: ['plaza'],
    kicker: '第一幕 · 青石',
    ageMin: 17,
    ageMax: 24,
    title: '石上那件外袍',
    body: '演武场东边有一块青石，坐上去能看清教习的每一式。你连坐了七天。第八天去时，石上放了别人的一件外袍。那人比你早到，正对着场子压腿，看见你，也没把袍子拿开。',
    opts: [
      {
        t: '更早去（−1 年）',
        res: '你天没亮就坐到石上，露水把裤子浸透。他来了，看了一眼，去西边站着，再没往这边看。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2e4_plaza_seat');
          log(s, 'deed', '为了看教练武，你天没亮就去了演武场。');
        },
      },
      {
        t: '换到西边去',
        res: '西边看得见招式，看不清脚下。你跟着练了一个月，脚踝肿了一回，走路一瘸一拐。',
        fx: (s) => {
          ensure(s).wu += 1;
          mark(s, 'a2e4_plaza_seatb');
          log(s, 'omen', '青石被人占了，你换到演武场西边去练。');
        },
      },
      {
        t: '跟他一起看',
        res: '你站在石边，他往里挪了半个身位。后来你们各看各的，散场时谁也没先走，石上的袍子被晾到了一边。',
        fx: (s) => {
          gainMerit(s, 1);
          bond(s, 'w_01', 1);
          mark(s, 'a2e4_plaza_seatc');
          log(s, 'bond', '你和占了青石的人一起看了一下午的演武。');
        },
      },
    ],
  },
];
