/* 灵墟 · 事件卡扩展包 8（协作者内容区：E-10 首小时/前三年（16–26 岁）补密 +20）；lead 只做接线，勿动 data_act2.js / data_early.js / data_mid.js 等已有文件）
 *
 * 写法照搬 src/data_events_ext3.js / src/data_events_ext7.js：在数组里写卡，字段只用既有字段：
 *   { id: 'a2e8_<slug>', once: true, scenes: ['gate'|'plaza'|'map'|'library'|'alchemy'|'sword'|'realm'|'forest'|'tribulation'], ageMin, ageMax, kicker: '第X幕 · 小标题', title, body, opts: [{ t, res, fx }] }
 * 硬性：每张卡必须有代价/取舍（spend(s,1) / 灵石 / 好感− / 业力+ / 失去机会）；数值克制（功德 <=8、悟 <=2、业力 ±1、灵石 ±2~4）；log kind 只用 deed/omen/bond/evil；不新增 NPC/物品/系统字段；id 前缀 a2e8_，全库唯一。
 * 已由 src/life.js 并入 EVENTS 池，写入即生效。规范见 docs/COLLAB_BRIEF_FOR_ASSISTANT.md §7 与 docs/handoff/TASKS_WAVE4.md。
 * 自检：node --check src/data_events_ext8.js；node scripts/validate-content.mjs；node scripts/sim-events.mjs 40。
 */
import { ensure, spend, spendLingshi, gainMerit, addLingshi, addFavor, addItem } from './life.js';

const log = (s, kind, text) => {
  const e = ensure(s);
  e.chronicle.push({ year: e.year, kind, text });
};
const mark = (s, k) => {
  ensure(s).story.flags[k] = ensure(s).year;
};

export const EVENTS_EXT8 = [
  {
    id: 'a2e8_recite_stuck',
    early: true,
    scenes: ['plaza', 'gate'],
    kicker: '第一幕 · 晨课',
    ageMin: 16,
    ageMax: 26,
    title: '第三句忘了',
    body: '晨课背《入门诀》，执事拿着竹片点名。前两句还顺，第三句忽然断了。后排有人小声提了两个字，声音刚落下，堂外的风正好把门吹开。',
    opts: [
      {
        t: '照着提示背完（−1 年）',
        res: '你背完了，提词的人也被叫起来。课后两人各抄十遍，砚里的墨用去半块。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          log(s, 'deed', '晨课上有人提词，你背完后与他一起留下来抄书。');
        },
      },
      {
        t: '直说忘了',
        res: '他让你到廊下站着听。散课时你记住了第三句，膝盖也僵得打不了弯。',
        fx: (s) => {
          ensure(s).wu += 1;
          log(s, 'deed', '晨课背不出第三句，你在廊下站着听完了整堂课。');
        },
      },
      {
        t: '摊开书照读（−1 年）',
        res: '堂里有人笑。执事没骂，只合上你的书，让你明日背熟了再来。',
        fx: (s) => {
          spend(s, 1);
          log(s, 'omen', '晨课背书，你摊开书照读，被执事罚去熟背。');
        },
      },
    ],
  },
  {
    id: 'a2e8_dummy_root',
    early: true,
    scenes: ['plaza'],
    kicker: '第一幕 · 演武场',
    ageMin: 16,
    ageMax: 26,
    title: '桩脚空了',
    body: '你一掌推在新立的木人桩上，桩子歪向一边，底下露出半截虫蛀的木头。管桩的师兄刚去搬石锁，场边还有几个新弟子等着练。',
    opts: [
      {
        t: '认赔修桩（灵石 −2）',
        cond: (s) => ensure(s).lingshi >= 2,
        res: '你请来木工，换了桩脚。新木头有松脂味，师兄在账上记了两笔，没把你的名字写在过失那一页。',
        fx: (s) => {
          spendLingshi(s, 2);
          gainMerit(s, 3);
          log(s, 'deed', '木人桩的桩脚被推出虫蛀的空处，你出钱换了新木头。');
        },
      },
      {
        t: '塞住碎石，接着练',
        res: '第二天，一个师弟一掌下去，木桩连石一起倒了。他捂着额角蹲在地上，血从指缝里流出来。',
        fx: (s) => {
          ensure(s).karma += 1;
          log(s, 'evil', '你用碎石塞住松动的木桩，没有声张。第二天木桩倒了，砸伤一个师弟。');
        },
      },
      {
        t: '叫管事的来看（−1 年）',
        res: '执事蹲下看了半天，把管桩的老木工叫来。你没赔钱，却被派去抬了一下午新木料。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 1);
          log(s, 'deed', '你叫人来看虫蛀的桩脚，随后帮着抬了新木料。');
        },
      },
    ],
  },
  {
    id: 'a2e8_pay_extra',
    early: true,
    scenes: ['gate', 'plaza'],
    kicker: '第一幕 · 月钱',
    ageMin: 17,
    ageMax: 26,
    title: '多出来的两块',
    body: '月底领月钱，账房把灵石数进你的钱袋。你走到山门口，倒出来重数，发现多了两块。册子上你的名字后头有两笔，一笔墨干了，一笔还湿着。',
    opts: [
      {
        t: '退回多的两块',
        res: '账房把灵石拨回另一格，没有谢你。你出门时，听见他跟人说，下回把册子看紧。',
        fx: (s) => {
          gainMerit(s, 3);
          log(s, 'deed', '月钱多发了两块灵石，你退回了账房。');
        },
      },
      {
        t: '收进袖里，快走',
        res: '你把钱袋系紧，去山下买了一刀纸。回来时账房已经关门，窗纸上还映着他拨算珠的影子。',
        fx: (s) => {
          addLingshi(s, 2);
          ensure(s).karma += 1;
          log(s, 'evil', '账房多发了两块灵石，你没有退还，转身去山下买了纸。');
        },
      },
      {
        t: '问是不是别人的',
        res: '他查了半晌，说有一笔是替西屋代领的。你把灵石送过去，那人正守着药罐，床边还放着没叠的被子。',
        fx: (s) => {
          gainMerit(s, 4);
          log(s, 'deed', '你问清多出来的月钱是替西屋代领的，把灵石送了过去。');
        },
      },
    ],
  },
  {
    id: 'a2e8_rain_books',
    early: true,
    scenes: ['plaza'],
    kicker: '第一幕 · 晒书',
    ageMin: 18,
    ageMax: 26,
    title: '先收哪一摞',
    body: '藏经阁把受潮的书搬到广场上晒，管阁的刚走，西北角就压过来一团黑云。雨点落下来时，竹席上还摊着几十册，最上头那摞是账册，底下压着经书。',
    opts: [
      {
        t: '先搬账册（−1 年）',
        res: '你把账册抱到檐下，又回头抢了两趟。管阁的回来时，只淋湿了最外头一摞，页角却全沾了泥。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          log(s, 'deed', '骤雨打来，你先把广场上晒的账册搬进檐下，又回去抢了两趟书。');
        },
      },
      {
        t: '先收自己的笔记',
        res: '你的笔记保住了。公有册子泡在水里，墨迹粘成一团。管阁的让你把湿页一张张揭开，揭到天黑。',
        fx: (s) => {
          spend(s, 1);
          log(s, 'omen', '下雨时你先收了自己的笔记，广场上的公有册子淋湿了，随后被罚揭湿页。');
        },
      },
    ],
  },
  {
    id: 'a2e8_herb_trust',
    once: true,
    early: true,
    scenes: ['plaza', 'gate'],
    kicker: '第一幕 · 托盆',
    ageMin: 19,
    ageMax: 24,
    title: '盆沿缺个口',
    body: '药圃的师兄要下山，把一盆叶子发白的灵草塞给你。他说只浇井水，别动根，又把一块写着“七”的木牌压在盆底。你问多久回来，他说两个月，随后便出了山门。',
    opts: [
      {
        t: '接下木牌，替他照看',
        res: '你把盆放在窗下，每七天浇一次井水。木牌上的七被手摸得发亮，盆底始终没有长出新根。',
        fx: (s) => {
          mark(s, 'a2e8_herb_keep');
          log(s, 'bond', '药圃师兄把一盆灵草和写着七的木牌托给你，你答应替他照看。');
        },
      },
      {
        t: '摇头，说顾不上',
        res: '他抱着盆站了一会儿，又去问别人。你走出几步，回头看见那片发白的叶子在他袖口边晃。',
        fx: (s) => {
          ensure(s).karma += 1;
          log(s, 'omen', '药圃师兄托你照看灵草，你摇头推了。他抱着盆又去问别人。');
        },
      },
    ],
  },
  {
    id: 'a2e8_channel_water',
    early: true,
    scenes: ['map', 'gate'],
    kicker: '第一幕 · 水渠',
    ageMin: 18,
    ageMax: 26,
    title: '上游扒开的口',
    body: '山下两村共一条水渠。上游扒开缺口灌田，下游的人扛着锄头来堵，两边在渠边僵持。你路过时，泥水已经漫到路上，谁也不肯先放下锄头。',
    opts: [
      {
        t: '帮下游堵住缺口（−1 年）',
        res: '你扛起石块下到水里，缺口暂时堵住。上游的人站在田埂上骂，下游的田当晚分到了水。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          log(s, 'deed', '两村争水，你帮下游堵住了上游扒开的缺口。');
        },
      },
      {
        t: '让两村按田亩轮灌（−1 年）',
        res: '你蹲在渠边算了半个时辰，写下轮灌的次序。有人不认，也有人把纸拿走了。第三天，缺口前总算多了一块木闸。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          log(s, 'deed', '你替争水的两村写下按田亩轮灌的次序。');
        },
      },
      {
        t: '绕开，回山',
        res: '你从田埂另一边绕过去。身后有人喊你站住，你没有停。当晚，渠边还是打了起来。',
        fx: (s) => {
          ensure(s).karma += 1;
          log(s, 'evil', '两村为争水在渠边僵持，你绕开回了山。当晚他们打了起来。');
        },
      },
    ],
  },
  {
    id: 'a2e8_goods_partner',
    early: true,
    scenes: ['map', 'plaza'],
    kicker: '第一幕 · 山货',
    ageMin: 19,
    ageMax: 26,
    title: '筐底发潮',
    body: '山脚货郎收了两筐笋干，邀你合伙。你出两块灵石作本钱，他出力，赚了平分。筐面的笋干干爽，翻到底下，却有一股潮气。',
    opts: [
      {
        t: '出两块灵石，赌这一趟',
        cond: (s) => ensure(s).lingshi >= 2,
        res: '两筐笋干在镇上卖空。他把四块灵石推到你面前，两块是本钱，两块是利。筐底那层潮的，他提前挑了出来。',
        fx: (s) => {
          spendLingshi(s, 2);
          addLingshi(s, 4);
          log(s, 'deed', '你出货郎两块灵石合伙卖笋干，连本带利收回四块。');
        },
      },
      {
        t: '不出钱，替他跑一趟（−1 年）',
        res: '你跟着他守了两天摊，回山时门已经落闩。他数给你两块灵石，说是工钱，又把卖剩的一把笋干塞给你。',
        fx: (s) => {
          spend(s, 1);
          addLingshi(s, 2);
          log(s, 'deed', '你替货郎跑了一趟镇上的山货摊，赚回两块灵石。');
        },
      },
      {
        t: '把湿底翻给他看',
        res: '他拆开半筐，底下果然霉了。这一趟没做成，他把霉笋干全倒在路边，没有混进好的里面卖给镇上人。',
        fx: (s) => {
          gainMerit(s, 2);
          log(s, 'deed', '你翻出笋干筐底发潮的一层，货郎把霉货倒掉，没有卖给镇上人。');
        },
      },
    ],
  },
  {
    id: 'a2e8_herb_return',
    once: true,
    early: true,
    chain: true,
    scenes: ['plaza', 'gate'],
    kicker: '第一幕 · 还盆',
    ageMin: 21,
    ageMax: 26,
    cond: (s) => {
      const f = ensure(s).story.flags;
      return !!f.a2e8_herb_keep && !f.a2e8_herb_done && ensure(s).year - f.a2e8_herb_keep >= 2;
    },
    title: '木牌上的七',
    body: '那个师兄终于回山。他在广场边叫住你，目光先落在你手里的盆上，又落到盆底的木牌。新叶已经抽了三轮，木牌上的七被雨水冲淡了。',
    opts: [
      {
        t: '盆和木牌一起还他',
        res: '他接过盆，翻来覆去看了两遍，从袋里摸出两块灵石给你。木牌仍压在盆底，他没有取走。',
        fx: (s) => {
          addLingshi(s, 2);
          gainMerit(s, 2);
          mark(s, 'a2e8_herb_done');
          log(s, 'bond', '你把照看两年的灵草和木牌还给药圃师兄，他给了两块灵石。');
        },
      },
      {
        t: '说盆早就丢了',
        res: '他看了一眼你袖口沾的泥，没有追问。你把空盆留在身后的墙根，回房后，却总觉得窗台上还放着那一点白叶。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e8_herb_done');
          log(s, 'evil', '药圃师兄回山取灵草，你说盆丢了，把灵草留了下来。');
        },
      },
      {
        t: '向他要照看的酬劳',
        res: '他数出三块灵石，把盆接过去。你接过钱，他才说，那块木牌上的七，是前六个没养活的人。',
        fx: (s) => {
          addLingshi(s, 3);
          mark(s, 'a2e8_herb_done');
          log(s, 'deed', '你向药圃师兄要了三块灵石的照看钱，把灵草还给他。');
        },
      },
    ],
  },
  {
    id: 'a2e8_sword_question',
    early: true,
    scenes: ['gate', 'plaza'],
    kicker: '第一幕 · 问招',
    ageMin: 19,
    ageMax: 26,
    title: '第三步怎么稳',
    body: '一个刚入门的师弟在山门口拦住你，问演武时那记转身剑的第三步怎么才能站稳。他手里的木剑缠着散绳，剑尖一直往下垂。',
    opts: [
      {
        t: '拆一遍给他看（−1 年）',
        res: '你把第三步拆成转身、沉肩、落步，演示到第七遍，他的剑尖终于不晃了。你自己再走时，却发现脚心也稳了些。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          addFavor(s, 'w_01', 8);
          log(s, 'bond', '你把转身剑的第三步拆给一个师弟看，陪他练到剑尖不再晃。', 'w_01');
        },
      },
      {
        t: '让他先练一百遍（−1 年）',
        res: '他从午后练到天黑，掌心磨出了水泡。第二天他没来找你，只把一柄缠好绳的木剑放在你门口。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 2);
          log(s, 'deed', '你让问招的师弟先把第三步练一百遍，他练到掌心起泡。');
        },
      },
      {
        t: '说自己也不会',
        res: '他愣了一下，把木剑收回去。后来你看见他在演武场问别人，问的还是第三步。',
        fx: (s) => {
          addFavor(s, 'w_01', -8);
          log(s, 'omen', '师弟问你第三步怎么稳，你说自己也不会。他后来去问了别人。', 'w_01');
        },
      },
    ],
  },
  {
    id: 'a2e8_locust_gate',
    early: true,
    scenes: ['gate', 'map'],
    kicker: '第一幕 · 蝗灾',
    ageMin: 20,
    ageMax: 26,
    title: '蝗到山门外',
    body: '山下的村里人跪在山门外，说稻田起了蝗，求宗门给几张驱虫符。符房一张卖三块灵石，管事的下山未归，守门的不敢赊，也不敢放他们进去。',
    opts: [
      {
        t: '买三张符给他们（灵石 −3）',
        cond: (s) => ensure(s).lingshi >= 3,
        res: '你买下三张符，交给领头的老汉。他把符纸贴身收好，带人一路跑下山，鞋掉了一只也没回头捡。',
        fx: (s) => {
          spendLingshi(s, 3);
          gainMerit(s, 6);
          log(s, 'deed', '山下稻田起蝗，你买了三张驱虫符送给求到山门外的村里人。');
        },
      },
      {
        t: '带他们去挖蝗卵（−1 年）',
        res: '你带他们在田埂边挖浅沟，把蝗蝻赶进去掩埋。忙到天黑，一半稻田保住了，你的鞋里全是泥。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 4);
          log(s, 'deed', '你带受灾的村里人挖沟掩埋蝗蝻，保住了一半稻田。');
        },
      },
      {
        t: '等管事回来再说',
        res: '山门关上，村里人仍坐在阶下。天黑时，领头的老汉站起来，带着人往另一个宗门的方向去了。',
        fx: (s) => {
          ensure(s).karma += 1;
          log(s, 'evil', '蝗灾里的村里人求到山门外，你没有作主，只让他们等管事回来。');
        },
      },
    ],
  },
];
