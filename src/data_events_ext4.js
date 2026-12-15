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
    body: '山下的小铺子代收入门册费，一人一块灵石。排在你前面的孩子把口袋翻了两遍，还差一块。掌柜把册子往回抽，说下月再来。后面的人开始跺脚，屋外的骡子叫了一声。',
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
];
