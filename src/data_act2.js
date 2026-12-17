/* 灵墟 · 第二幕中段事件（data_act2）
 * 只补 26–52 岁这一段：内门、筑基、金丹前后，主线之间的空处。
 * 全部 once；只动既有字段（年数 / 功德 / 悟 / 灵石 / 业），不新增修为来源。
 * 写法约定：一件小事，只写看见的；不写总结句，不写"像是"。
 */
import { ensure, spend, spendLingshi, gainMerit, addLingshi, addFavor } from './life.js';

const log = (s, kind, text) => {
  const l = ensure(s);
  l.chronicle.push({ year: l.year, kind, text });
};
const mark = (s, k) => {
  ensure(s).story.flags[k] = ensure(s).year;
};

export const ACT2 = [
  {
    id: 'a2_night_watch',
    once: true,
    scenes: ['map'],
    kicker: '第二幕 · 夜巡',
    ageMin: 26,
    ageMax: 43,
    title: '柴房后头',
    body: '夜巡轮到后山。你走到柴房后头，看见一个外门弟子蹲在墙根，怀里抱着两截湿柴。他看见你，没跑。柴房檐下滴着水，他怀里那两截柴还在往下淌，脚边压着一把没扎完的草绳。他咽了口唾沫，把柴往怀里又抱紧了些。他脚边的草绳只搓了半截，另一头散着。夜风从后山灌过来，他缩了缩脖子，柴上的水顺着袖口滴进鞋面。墙根堆着几根断柴，断口是新的，木茬还白。',
    opts: [
      {
        t: '让他把柴放下，走（−1 年）',
        res: '他把柴码回墙边，走的时候回头看了你两次。第二天早上，那两截湿柴被人挪到了灶房檐下。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          mark(s, 'a2_night_watch');
          log(s, 'deed', '夜巡撞见偷柴的外门弟子，你放他走了。');
        },
      },
      {
        t: '记下名字，交给执事',
        res: '执事看了一眼名字，说这人他记下了。他把名字写在册子背面，墨点晕开了一小片。',
        fx: (s) => {
          ensure(s).karma += 1;
          gainMerit(s, 8);
          mark(s, 'a2_night_watchb');
          log(s, 'omen', '你把偷柴的外门弟子记了名字，交给执事。');
        },
      },
      {
        t: '替他把柴扛到灶房（−1 年）',
        res: '柴湿，点了三次才着。你们蹲在灶口烤火，谁也没说话。火舌舔到他的鞋边，他把脚往后挪了挪。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          addLingshi(s, 4);
          mark(s, 'a2_night_watchc');
          log(s, 'deed', '你替偷柴的外门弟子把湿柴扛到灶房，一起烤了火。');
        },
      },
    ],
  },
  {
    id: 'a2_medicine_debt',
    once: true,
    scenes: ['alchemy'],
    kicker: '第二幕 · 丹峰',
    ageMin: 30,
    ageMax: 46,
    title: '账上多了一笔',
    body: '丹峰的账上多了一笔药钱，签字的人已经下山了。管事把账本推到你面前，问这笔字你认不认得。',
    opts: [
      {
        t: '替他把账垫上（灵石 −6）',
        res: '管事收了灵石，把那一页折起来，没再问。',
        fx: (s) => {
          spendLingshi(s, 6);
          gainMerit(s, 6);
          mark(s, 'a2_medicine_debt');
          log(s, 'deed', '你替一个已经下山的人垫了丹峰的账。');
        },
      },
      {
        t: '说这字不像山上的写法',
        res: '管事把账本收回去，说那就先挂着。',
        fx: (s) => {
          gainMerit(s, 4);
          mark(s, 'a2_medicine_debtb');
          log(s, 'omen', '丹峰账上那笔字，你说不像山上的人写的。');
        },
      },
      {
        t: '去旧档里翻这个人的名字（−1 年）',
        res: '你翻到一半，发现这个人下山那年，正好是你进山那年。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 4);
          mark(s, 'a2_medicine_debtc');
          log(s, 'deed', '你翻旧档查丹峰账上那个名字，查到了自己进山那年。');
        },
      },
    ],
  },
  {
    id: 'a2_old_letter',
    once: true,
    scenes: ['library'],
    kicker: '第二幕 · 旧档',
    ageMin: 28,
    ageMax: 45,
    title: '册子缝里的信',
    body: '整理旧档时，一封信从册子缝里掉出来。封口没拆，收信人写的是你的名字，墨已经干了。',
    opts: [
      {
        t: '拆开看（−1 年）',
        res: '信里只有一行：今年冬天别往后山去。落款没有名字。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 4);
          mark(s, 'a2_old_letter');
          log(s, 'omen', '你拆了一封写给自己、却没有落款的旧信。');
        },
      },
      {
        t: '原样放回去',
        res: '你把信夹回原处。下次再翻到，未必还记得。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2_old_letterb');
          log(s, 'omen', '你把那封写给自己的旧信原样放了回去。');
        },
      },
      {
        t: '交给管档的老人（−1 年）',
        res: '老人看了封口，说这信压了有些年头了。他收下了，给你倒了碗水。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 6);
          addLingshi(s, 3);
          mark(s, 'a2_old_letterc');
          log(s, 'deed', '你把那封写给自己的旧信交给了管档的老人。');
        },
      },
    ],
  },
  {
    id: 'a2_whetstone',
    once: true,
    scenes: ['sword'],
    kicker: '第二幕 · 剑冢',
    ageMin: 29,
    ageMax: 48,
    title: '缺了一角的磨石',
    body: '剑冢门口的磨石缺了一角。守剑人蹲在旁边往石上浇水，让你把剑递过去。',
    opts: [
      {
        t: '递过去（−1 年）',
        res: '他磨得很慢，只磨刃口，不碰剑脊。还你时说：行了。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 4);
          mark(s, 'a2_whetstone');
          log(s, 'deed', '守剑人在缺角的磨石上替你磨了一回剑。');
        },
      },
      {
        t: '自己磨（−1 年）',
        res: '你磨到半夜，刃亮了一线，手上多了道口子。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          mark(s, 'a2_whetstoneb');
          log(s, 'deed', '你在剑冢门口自己磨了半夜的剑。');
        },
      },
      {
        t: '说这剑不用磨',
        res: '守剑人把水浇完，站起来，没接你的剑。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2_whetstonec');
          log(s, 'omen', '守剑人要替你磨剑，你说不用。');
        },
      },
    ],
  },
  {
    id: 'a2_market_price',
    once: true,
    scenes: ['plaza'],
    kicker: '第二幕 · 剑市',
    ageMin: 31,
    ageMax: 47,
    title: '今天的价',
    body: '剑市的灵石涨了。柜台上的牌子换了新的，昨天的价今天不算。掌柜说山上要开炉，火石先紧着山上。',
    opts: [
      {
        t: '把手里的灵石换成火石（灵石 −6）',
        res: '掌柜多塞给你一小块碎的，说下次涨价别怪他。',
        fx: (s) => {
          spendLingshi(s, 6);
          gainMerit(s, 4);
          mark(s, 'a2_market_price');
          log(s, 'deed', '剑市涨价那天，你把灵石换成了火石。');
        },
      },
      {
        t: '空手看看就走',
        res: '你在柜台前站了一会儿。掌柜没赶你，也没招呼你。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2_market_priceb');
          log(s, 'omen', '剑市涨价，你看了看，空手走了。');
        },
      },
      {
        t: '问他什么时候落价（−1 年）',
        res: '他说等山上的炉子熄了。你问炉子什么时候熄，他笑了笑。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          addLingshi(s, 3);
          mark(s, 'a2_market_pricec');
          log(s, 'deed', '你在剑市问了一年的价，最后买了三块灵石的东西。');
        },
      },
    ],
  },
  {
    id: 'a2_kid_test',
    once: true,
    scenes: ['gate'],
    kicker: '第二幕 · 山门',
    ageMin: 32,
    ageMax: 50,
    title: '背着木剑的孩子',
    body: '山门下来了个孩子，背着一柄比胳膊长的木剑，说要测灵根。测灵石在他手里亮了一下，又灭了。',
    opts: [
      {
        t: '替他求一个外门名额（−1 年）',
        res: '执事翻了翻名册，说先记在杂役那边。孩子给你磕了个头。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 8);
          mark(s, 'a2_kid_test');
          log(s, 'deed', '你替一个测不出灵根的孩子求了个外门名额。');
        },
      },
      {
        t: '给他盘缠，让他下山（灵石 −4）',
        res: '他把灵石攥在手里，没走。你在山门口又碰见他两次。',
        fx: (s) => {
          spendLingshi(s, 4);
          gainMerit(s, 4);
          mark(s, 'a2_kid_testb');
          log(s, 'omen', '你给了那个孩子盘缠，他没走。');
        },
      },
      {
        t: '让他明年再来',
        res: '他点头，把木剑换了个肩，走了。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2_kid_testc');
          log(s, 'omen', '你让那个背着木剑的孩子明年再来。');
        },
      },
    ],
  },
  {
    id: 'a2_grave_grass',
    once: true,
    scenes: ['forest'],
    kicker: '第二幕 · 碑前',
    ageMin: 30,
    ageMax: 45,
    title: '草长到膝盖',
    body: '碑前的草长到膝盖。你蹲下去拔，拔到一半，看见碑脚刻着三个字，认不全。草根底下压着一块碎瓦，碑侧的青苔滑手，你拽断几根老茎，断口冒出白汁。风从坡上下来，把草叶上的露水抖了你一手。碑座后头还有一丛矮草，被人齐根割过，断口发黄。坡下的土路上印着一行浅浅的车辙。',
    opts: [
      {
        t: '拔干净（−1 年）',
        res: '草根带出湿土，碑脚那三个字露了出来，还是认不全。你把手上的泥在裤腿上蹭掉，又蹲下看了一眼。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 6);
          mark(s, 'a2_grave_grass');
          log(s, 'deed', '你把碑前的草拔干净了，碑脚三个字还是认不全。');
        },
      },
      {
        t: '留着，只把路清出来',
        res: '你清出一条能走人的窄道。草还长着，风一过就伏下去。窄道尽头，正好通到碑前那块平石。',
        fx: (s) => {
          gainMerit(s, 4);
          mark(s, 'a2_grave_grassb');
          log(s, 'deed', '你只清出碑前的一条窄道，草留着。');
        },
      },
      {
        t: '在旁边种一株小的',
        res: '你从坡下挖了一株，种在碑侧。浇了水，才想起来问这是什么草。水顺着碑脚流进土里，草叶抖了抖。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2_grave_grassc');
          log(s, 'deed', '你在碑旁种了一株从坡下挖来的草。');
        },
      },
    ],
  },
  {
    id: 'a2_trib_prep',
    once: true,
    scenes: ['tribulation'],
    kicker: '第二幕 · 台下',
    ageMin: 36,
    ageMax: 52,
    title: '站着还是跪着',
    body: '渡劫台下的老人问你，雷来的时候，打算站着还是跪着。他说这不是玩笑，先想好，到时候来不及。老人手里的扫帚只剩半截，抬手时袖口滑下去，露出小臂上一道旧疤，疤上有雷纹。台顶的风把香灰吹散，他又用鞋底把灰抹平。台阶旁放着一只旧水桶，桶沿结了一圈白碱。老人的草鞋底磨穿了，露出里面的麦草。',
    opts: [
      {
        t: '说站着',
        res: '老人点点头，说记住这句话。他把香灰扫到台阶边，没再抬头。',
        fx: (s) => {
          gainMerit(s, 6);
          mark(s, 'a2_trib_prep');
          log(s, 'deed', '渡劫台下的老人问你怕不怕，你说站着。');
        },
      },
      {
        t: '说还没想好（−1 年）',
        res: '老人说没想好也算一种想好。他让你在台下坐了一年。台下风大，你夜里裹着一件旧袄。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2_trib_prepb');
          log(s, 'deed', '你在渡劫台下坐了一年，还是没想好站着还是跪着。');
        },
      },
      {
        t: '问他当年是怎么站的（−1 年）',
        res: '老人把裤腿卷起来，膝盖上有一块旧疤。他说：跪了一半，又站起来了。说完他把裤腿放下，手心在膝上按了按。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 4);
          mark(s, 'a2_trib_prepc');
          log(s, 'deed', '你问了渡劫台下的老人，他膝盖上有一块旧疤。');
        },
      },
    ],
  },
  {
    id: 'a2_old_rival',
    once: true,
    scenes: ['realm'],
    kicker: '第二幕 · 旧人',
    ageMin: 32,
    ageMax: 49,
    title: '先筑基的人',
    body: '当年一起进山的人回来了，筑基比你先成，袖口洗得发白。他站在阶下，喊了你的名字。他腰间挂着一只旧剑鞘，鞘口磨得发白，手里拎着半包油纸裹的点心，油纸边上渗出油。他笑的时候眼角多了道细纹，比当年黑了一圈。他把那半包点心往你手里递，油纸底下还压着一小张写着字的纸。阶下的石缝里长着几株野草，被他靴底踩倒了两株。',
    opts: [
      {
        t: '跟他喝一杯（−1 年）',
        res: '酒是山下带上来的，寡淡。你们喝到灯灭，谁也没提修为。桌上的点心只动了两块，剩下的他让你带走。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 4);
          mark(s, 'a2_old_rival');
          log(s, 'deed', '当年一起进山的人先筑基回来，你陪他喝到灯灭。');
        },
      },
      {
        t: '跟他比一场（−1 年）',
        res: '你们在院里过了三十招。他收剑比你快，你站得比他稳。收剑时他喘了口气，把剑鞘往地上一顿。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          ensure(s).karma += 1;
          gainMerit(s, 2);
          mark(s, 'a2_old_rivalb');
          log(s, 'deed', '你和先筑基的同门在院里比了三十招。');
        },
      },
      {
        t: '点个头，各走各的',
        res: '他让开路。你走过去，听见他在身后叹了口气。那半包点心的油纸响了一声，他没再递过来。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2_old_rivalc');
          log(s, 'omen', '先筑基的同门回来，你只点了个头。');
        },
      },
    ],
  },
  {
    id: 'a2_winter_coal',
    once: true,
    scenes: ['map'],
    kicker: '第二幕 · 分炭',
    ageMin: 26,
    ageMax: 40,
    title: '半筐碎炭',
    body: '入冬前分炭，轮到你的时候只剩半筐碎的。管事的说，明年补你。筐底漏着几粒没簸净的煤渣，碎炭一碰就掉粉，管事的袖口沾着黑灰。隔壁老杂役的屋门半掩着，门缝里透出一点冷气。筐沿裂了一道口，碎炭从缝里漏出来，在地上积了一小堆。那管事把账本夹在腋下，转身走得很快。',
    opts: [
      {
        t: '收下（灵石 +3）',
        res: '你提着半筐碎炭回去。烧起来烟大，屋里倒是暖的。筐底剩下的一层碎末，你留着垫炉子。',
        fx: (s) => {
          addLingshi(s, 3);
          gainMerit(s, 1);
          mark(s, 'a2_winter_coal');
          log(s, 'deed', '分炭只分到半筐碎的，你收下了。');
        },
      },
      {
        t: '让给隔壁的老杂役（−1 年）',
        res: '老人没道谢，第二天在你门口放了一小捆干柴。柴捆上夹着一片枯叶，还没抖掉。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 8);
          mark(s, 'a2_winter_coalb');
          log(s, 'deed', '你把半筐碎炭让给了隔壁的老杂役。');
        },
      },
      {
        t: '自己上山捡（−1 年）',
        res: '你在后山捡到两捆枯枝，回来时天黑了。管事的装作没看见。枯枝上沾着露水，背回来浸湿了肩头。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 4);
          mark(s, 'a2_winter_coalc');
          log(s, 'deed', '分炭不够，你自己上后山捡了两捆枯枝。');
        },
      },
    ],
  },

  /* ===== 山门日常（10）===== */
  {
    id: 'a2_ext_snow_steps',
    once: true,
    scenes: ['gate'],
    kicker: '第二幕 · 扫雪',
    ageMin: 26,
    ageMax: 48,
    title: '值日牌',
    body: '一夜大雪。天亮时值日牌上写着你的名字，扫帚靠在门房墙边，柄上结了一层冰。石阶上有一串脚印，从里往外走，比你的鞋大。管事的说，扫完这一段就成。',
    opts: [
      {
        t: '从最下一级扫起（−1 年）',
        res: '你扫到日头偏西。那串脚印被雪盖住又被扫开，最后还是留在石上。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 6);
          mark(s, 'a2_ext_snow_steps');
          log(s, 'deed', '大雪天你扫完了山门前的整段石阶。');
        },
      },
      {
        t: '先顺着脚印上去（−1 年）',
        res: '脚印出后山，到溪边就断了。你回来时扫帚还靠在墙边，没人动。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2_ext_snow_stepsb');
          log(s, 'omen', '你顺着雪里的脚印上了后山，走到溪边。');
        },
      },
      {
        t: '只清出一条道',
        res: '中间留出一尺宽，够一个人过。下午有个提水的在那儿滑了一跤。',
        fx: (s) => {
          ensure(s).karma += 1;
          gainMerit(s, 1);
          mark(s, 'a2_ext_snow_stepsc');
          log(s, 'omen', '扫雪你只清出一条窄道，有人在那儿滑倒了。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_thin_porridge',
    once: true,
    scenes: ['gate'],
    kicker: '第二幕 · 施粥',
    ageMin: 28,
    ageMax: 50,
    title: '越熬越稀',
    body: '施粥的棚子支在山门外，这一年粥越熬越稀。掌勺的往锅里兑水，一瓢接一瓢，见你站在边上也没停手。排队的人还是那么多。有人喝完，把碗底舔了一遍。',
    opts: [
      {
        t: '往锅里添两升米（灵石 −3）',
        res: '掌勺的看了你一眼，把米倒进去。后面的人多喝了半碗，没人问米是哪来的。',
        fx: (s) => {
          spendLingshi(s, 3);
          gainMerit(s, 6);
          mark(s, 'a2_ext_thin_porridge');
          log(s, 'deed', '施粥的锅里太稀，你自己添了两升米。');
        },
      },
      {
        t: '问他米去哪儿了（−1 年）',
        res: '他指了指山上的仓，说仓门锁了三个月。你去看，锁是新换的，铜还亮。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2_ext_thin_porridgeb');
          log(s, 'omen', '你追了施粥的米，追到山上一把新锁跟前。');
        },
      },
      {
        t: '排到队尾，喝完就走',
        res: '粥是温的，喝下去没什么味道。你把碗放回木盆，没说话。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2_ext_thin_porridgec');
          log(s, 'omen', '山门外施的粥越来越稀，你喝了一碗就走。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_one_shoe',
    once: true,
    scenes: ['gate'],
    kicker: '第二幕 · 门房',
    ageMin: 26,
    ageMax: 44,
    title: '一只鞋',
    body: '山门石阶上丢着一只小孩的鞋，鞋底磨穿了，鞋帮上绣了半个虎头。放了三天没人来寻。第四天下雨，鞋里积了水。你把它挪到门房檐下，第五天鞋还在，水干了。',
    opts: [
      {
        t: '在门房外贴张条子（−1 年）',
        res: '条子上写了三个字：来取鞋。挂了半个月，字被雨冲淡，鞋没少。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2_ext_one_shoe');
          log(s, 'deed', '你在门房外贴了张条子，等人来取那只小鞋。');
        },
      },
      {
        t: '送到山下的村子（−1 年）',
        res: '你走了半天山路，问过三户人家。有个妇人说见过这绣工，不是她家的。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 5);
          mark(s, 'a2_ext_one_shoeb');
          log(s, 'deed', '你把那只小鞋送到山下，问了三户人家。');
        },
      },
      {
        t: '挂到门外的槐树上',
        res: '风一吹，鞋在枝上晃。来往的人抬头看一眼，又低下头走路。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2_ext_one_shoec');
          log(s, 'omen', '你把那只没人来取的小鞋挂在了山门外的树上。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_third_watch',
    once: true,
    scenes: ['plaza'],
    kicker: '第二幕 · 更鼓',
    ageMin: 30,
    ageMax: 52,
    title: '三更那一响',
    body: '敲更的人咳了半个月，执事把槌子交给你，说三更一响、五更一响，敲错了没人罚你，只是山下的人听不着。槌子是枣木的，握出了个凹。第一夜你数错了更次。',
    opts: [
      {
        t: '替他一直敲下去（−1 年）',
        res: '你敲了一整年。山下有几户人家，后来把灯留到五更才灭。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 6);
          mark(s, 'a2_ext_third_watch');
          log(s, 'deed', '你替敲更的人守了一年，三更五更各一响。');
        },
      },
      {
        t: '替他抓药（灵石 −3）',
        res: '药是陈执事写的方子。他喝到第三副，能坐起来骂人了。',
        fx: (s) => {
          spendLingshi(s, 3);
          gainMerit(s, 5);
          addFavor(s, 'chen', 3);
          mark(s, 'a2_ext_third_watchb');
          log(s, 'deed', '你替敲更的人敲更，还替他抓了三副药。');
        },
      },
      {
        t: '把槌子退回去',
        res: '执事接了槌子，没说什么。那年冬天山下的更次乱了一小半。',
        fx: (s) => {
          ensure(s).karma += 1;
          gainMerit(s, 1);
          mark(s, 'a2_ext_third_watchc');
          log(s, 'omen', '敲更的槌子你退了回去。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_dried_fish',
    once: true,
    scenes: ['plaza'],
    kicker: '第二幕 · 晒场',
    ageMin: 27,
    ageMax: 46,
    title: '晒场上的鸟',
    body: '晒场上摊着一排鱼干，盐粒还没化。看守的老头睡着了，乌鸦落下来，一条一条地叼。太阳正好，鱼身两面都晒得发白。老头翻了个身，含含糊糊说了句什么。',
    opts: [
      {
        t: '把鸟赶开（−1 年）',
        res: '你站了一下午。老头醒来先数鱼，说少两条，不碍事，又睡了。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          mark(s, 'a2_ext_dried_fish');
          log(s, 'deed', '你替晒场上的老头看了一下午鱼干。');
        },
      },
      {
        t: '把他叫醒',
        res: '他坐起来，先看天，再看鱼，最后看你。他说这几条本来就该给鸟。',
        fx: (s) => {
          gainMerit(s, 3);
          mark(s, 'a2_ext_dried_fishb');
          log(s, 'deed', '晒场的老头睡着了，你把他叫醒。');
        },
      },
      {
        t: '抓两条回去（灵石 +3）',
        res: '鱼干硬，你泡了半夜才咬得动。老头没发现，少的那两条也没数。',
        fx: (s) => {
          addLingshi(s, 3);
          ensure(s).karma += 1;
          mark(s, 'a2_ext_dried_fishc');
          log(s, 'omen', '晒场上少了两条鱼干，你带走了。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_well_rope',
    once: true,
    scenes: ['map'],
    kicker: '第二幕 · 打水',
    ageMin: 26,
    ageMax: 45,
    title: '井绳',
    body: '井绳断了，半只桶沉在井底，水面上浮着一层薄冰。打水的人从井台排到坡下，都等着。有人说这根绳去年就该换。绳头断在一处旧结上，结是别人替你打的。井台边的青石磨得发亮，断绳的茬口散着一圈毛，桶沿还有一条没刮净的绿苔。排在前头的人把扁担换了次肩，没人往前挤。',
    opts: [
      {
        t: '下山买一根新的（灵石 −3）',
        res: '新绳粗，浸了水更沉。换上去那晚，排队的人一个接一个打满了桶。',
        fx: (s) => {
          spendLingshi(s, 3);
          gainMerit(s, 6);
          mark(s, 'a2_ext_well_rope');
          log(s, 'deed', '井绳断了，你下山买了一根新的换上。');
        },
      },
      {
        t: '把那只桶捞上来（−1 年）',
        res: '你借了长竿，探了半天才勾住桶梁。桶底还剩半桶水，冻成了冰。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 4);
          mark(s, 'a2_ext_well_ropeb');
          log(s, 'deed', '你在断绳的井里捞了半年的桶。');
        },
      },
      {
        t: '绕到后山那口井去',
        res: '后山的井水浑，打上来要澄半天。来回多走两里路，鞋底全是泥。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2_ext_well_ropec');
          log(s, 'omen', '井绳断了没人换，你绕到后山去打水。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_roof_leak',
    once: true,
    scenes: ['map'],
    kicker: '第二幕 · 漏雨',
    ageMin: 26,
    ageMax: 52,
    title: '接水的盆',
    body: '屋角漏雨，盆早满了，水滴在地板上，一声一声。你把盆挪开，水漫出去，把床脚泡得发黑。屋外一夜没停。隔壁也漏，没人上来说。天快亮时，水声慢了下来。房梁上有一道水渍，从屋角一直爬到床上方，墙皮泡得鼓起来，一按就掉渣。你踩在凳子上往上摸，瓦底全是松的，手指一碰就移位。',
    opts: [
      {
        t: '上房补瓦（−1 年）',
        res: '你在雨里踩了一夜湿瓦。天亮时漏点小了一半，盆还接得住。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2_ext_roof_leak');
          log(s, 'deed', '漏雨的夜里你自己上房补了一回瓦。');
        },
      },
      {
        t: '去隔壁帮着淘水（−1 年）',
        res: '老杂役把床搬到桌上睡。你们淘到天亮，水从门槛漫出去。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 6);
          mark(s, 'a2_ext_roof_leakb');
          log(s, 'deed', '雨夜你帮隔壁的老杂役把屋里的水淘出去。');
        },
      },
      {
        t: '把盆挪到床里侧，睡',
        res: '你睡了半湿的一觉。第二天起来，鞋在盆边上飘着。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2_ext_roof_leakc');
          log(s, 'omen', '屋里漏雨，你把盆挪了挪就睡了。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_lion_mouth',
    once: true,
    scenes: ['gate'],
    kicker: '第二幕 · 许愿',
    ageMin: 30,
    ageMax: 50,
    title: '狮口里的纸',
    body: '山门口那对石狮子，左边那只嘴里塞着一团红纸，被雨泡烂了半截。扫地的人不敢动，说塞纸的人许过愿，取下来要还。纸上还有字，看不清是求什么。',
    opts: [
      {
        t: '取下来替他烧了（−1 年）',
        res: '纸一烧就散，灰落进石阶缝。你不知道要还给谁，就对着山门拜了一拜。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          mark(s, 'a2_ext_lion_mouth');
          log(s, 'deed', '你把石狮子嘴里那团烂红纸取下来烧了。');
        },
      },
      {
        t: '由它塞着',
        res: '红纸在狮口里又挂了两年，褪成灰白，字迹彻底没了。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2_ext_lion_mouthb');
          log(s, 'omen', '石狮子嘴里的红纸，你没动。');
        },
      },
      {
        t: '换一张新的（灵石 −2）',
        res: '你写了四个字：平安下山。塞进去之后，扫地的人看了你一眼。',
        fx: (s) => {
          spendLingshi(s, 2);
          gainMerit(s, 4);
          mark(s, 'a2_ext_lion_mouthc');
          log(s, 'deed', '你换了一张新纸，塞进石狮子嘴里。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_clothesline',
    once: true,
    scenes: ['map'],
    kicker: '第二幕 · 晾衣',
    ageMin: 28,
    ageMax: 48,
    title: '竹竿上剩一个夹子',
    body: '道袍晾在院里的竹竿上。风大，一件刮进了泥里，一件被收走了。收走的那件，袖口是你自己补的，针脚歪。你在院里站了一会儿，竹竿上只剩一个空夹子。竹竿被风推得吱呀响，泥袍下摆往地上滴水，洇出一小片深色。那只空夹子还夹着一截断线，风一过就晃。',
    opts: [
      {
        t: '去各院问一圈（−1 年）',
        res: '问到第三个院子，有人把袍子还了，说看错了颜色。针脚还在。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          mark(s, 'a2_ext_clothesline');
          log(s, 'deed', '晾着的道袍被收错，你挨院问了一圈要回来。');
        },
      },
      {
        t: '把泥袍搓干净（−1 年）',
        res: '你搓到水黑，泥印还是留了一块，正好在背后。穿出去没人提。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 2);
          ensure(s).wu += 1;
          mark(s, 'a2_ext_clotheslineb');
          log(s, 'deed', '掉进泥里的道袍，你搓了半夜。');
        },
      },
      {
        t: '去库房换一件旧的',
        res: '旧袍子肩上有别人的补丁。穿上身，走路能听见布响。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2_ext_clotheslinec');
          log(s, 'omen', '丢了两件道袍，你从库房换了一件带补丁的。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_broken_step',
    once: true,
    scenes: ['gate'],
    kicker: '第二幕 · 石阶',
    ageMin: 32,
    ageMax: 52,
    title: '第七级',
    body: '山门第七级石阶断了一角，来往的人到那儿都要顿一下。石匠来看过，说这块石头要整块换，山上的账里没这一笔。断口是新的，白茬还没变灰。夜里有人在那儿垫了块砖。',
    opts: [
      {
        t: '掏灵石让石匠换（灵石 −4）',
        res: '石头从山下抬上来，四个人抬了一天。第七级换好，颜色比旁边新。',
        fx: (s) => {
          spendLingshi(s, 4);
          gainMerit(s, 6);
          mark(s, 'a2_ext_broken_step');
          log(s, 'deed', '你自己出灵石换了山门第七级断角的石阶。');
        },
      },
      {
        t: '自己把断角磨圆（−1 年）',
        res: '你蹲了三夜，把棱角磨钝。往来的人不再绊，那一级矮了半分。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          ensure(s).wu += 1;
          mark(s, 'a2_ext_broken_stepb');
          log(s, 'deed', '你把山门第七级石阶的断角磨圆了。');
        },
      },
      {
        t: '把砖垫好就走',
        res: '砖是半块，踩上去有点晃。第二天砖没了，断角还在。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2_ext_broken_stepc');
          log(s, 'omen', '断角的石阶你垫了半块砖，第二天就没了。');
        },
      },
    ],
  },

  /* ===== 游历见闻（12）===== */
  {
    id: 'a2_ext_ferry_wait',
    once: true,
    scenes: ['map'],
    kicker: '第二幕 · 渡口',
    ageMin: 27,
    ageMax: 50,
    title: '等潮',
    body: '渡口的船要等潮。你在岸上坐了半日，同船的人换过三拨，船还没来。岸上有块被人坐得发亮的石头，石缝里塞着几根断掉的草绳。摆渡的在船头打盹，说有潮就有船。摆渡的脚边搁着一只竹筒，筒口塞着布，布上渗出茶色，他隔一会儿就摇一下。石头底下压着半截船钉，锈得发红。',
    opts: [
      {
        t: '坐到潮来（−1 年）',
        res: '潮是后半夜来的。摆渡的解绳时看了你一眼，说你倒是坐得住。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2_ext_ferry_wait');
          log(s, 'omen', '你在渡口等了半年的潮，最后一天才上船。');
        },
      },
      {
        t: '帮他抬货上船（−1 年）',
        res: '货是盐包，一包五十斤。抬完你的肩膀磨红了一片，摆渡的没要船钱。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 6);
          mark(s, 'a2_ext_ferry_waitb');
          log(s, 'deed', '你在渡口替摆渡的抬了半船盐包。');
        },
      },
      {
        t: '掏灵石搭快船（灵石 −3）',
        res: '快船只载你一个，撑船的收钱时数了两遍。水面上的雾还没散。',
        fx: (s) => {
          spendLingshi(s, 3);
          gainMerit(s, 1);
          mark(s, 'a2_ext_ferry_waitc');
          log(s, 'deed', '渡口等不来船，你掏灵石搭了快船。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_overturned_cart',
    once: true,
    scenes: ['map'],
    kicker: '第二幕 · 山道',
    ageMin: 26,
    ageMax: 48,
    title: '翻了的板车',
    body: '山道上一辆板车翻了，谷子撒进沟里。赶车的人蹲在路边捡，一粒一粒地捡。坡太陡，他一个人把车扶不起来。天要黑了，沟底还剩一半谷子，草叶上落了一层糠。车辕上缠的麻绳松了一股，沟边斜插着一只翻倒的笸箩，糠皮沾在草叶背面。他膝盖上全是泥，手里攥着的那把谷子里混着沙。',
    opts: [
      {
        t: '帮他把车扶起来（−1 年）',
        res: '车轴断了一道口子。你们用麻绳缠了三圈，推到坡上的时候天全黑了。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 6);
          mark(s, 'a2_ext_overturned_cart');
          log(s, 'deed', '山道上翻了的板车，你帮着扶起来推上坡。');
        },
      },
      {
        t: '下沟帮他捡谷子（−1 年）',
        res: '两个人捡到看不清手。他抓了一把谷子塞给你，你没要，他硬塞。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          addLingshi(s, 2);
          mark(s, 'a2_ext_overturned_cartb');
          log(s, 'deed', '你下沟帮赶车的人捡了半宿谷子。');
        },
      },
      {
        t: '搭把手就赶路',
        res: '你帮他把车头抬正，就上路了。走出半里，还听见他在沟里翻谷子。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2_ext_overturned_cartc');
          log(s, 'omen', '翻了的板车你只搭了一把手。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_roadside_grave',
    once: true,
    scenes: ['map'],
    kicker: '第二幕 · 官道',
    ageMin: 28,
    ageMax: 50,
    title: '路边的凉饭',
    body: '官道边起了一座新坟，土还松着，坟前供着一碗凉饭，筷子摆得正。看样子供了几天，饭上落了一层灰，碗沿有一圈干掉的指印。坟头没有碑，只插着一根木牌。木牌上的字被雨水冲淡了半边，坟边长着几丛新草，土缝里插着半截没烧完的香。你把筷子扶正，碗底压着一张被雨打湿的草纸。',
    opts: [
      {
        t: '把饭埋进土里（−1 年）',
        res: '你挖了个浅坑，把饭倒进去，碗留在原处。木牌上的字被雨泡开了。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          mark(s, 'a2_ext_roadside_grave');
          log(s, 'deed', '路边新坟前那碗凉饭，你埋进了土里。');
        },
      },
      {
        t: '给坟添两把土',
        res: '土是从路那边捧来的，湿。添完你拍了拍手，木牌扶正了一点。',
        fx: (s) => {
          gainMerit(s, 4);
          mark(s, 'a2_ext_roadside_graveb');
          log(s, 'deed', '你给官道边那座没碑的新坟添了两把土。');
        },
      },
      {
        t: '去村里问是谁家的（−1 年）',
        res: '问了三家，都说不知道。第四家的老太太说，那碗饭是她放的。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2_ext_roadside_gravec');
          log(s, 'deed', '你追到村里问清了路边新坟那碗饭是谁放的。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_river_fog',
    once: true,
    scenes: ['map'],
    kicker: '第二幕 · 江雾',
    ageMin: 30,
    ageMax: 52,
    title: '雾里的缆绳',
    body: '江上起雾，船不敢开。摆渡的把缆绳又绕了一圈，说这种雾里翻过船，人捞上来的时候手里还攥着船帮。岸上等着过江的有十几个人，谁也没催。雾里能听见水响，看不见水。缆绳在木桩上磨出一圈白痕，摆渡人用牙咬断线头，把绳头又往桩后掖了掖。雾里传来一声闷响，岸上有人把扁担放下了。',
    opts: [
      {
        t: '在岸边敲锣（−1 年）',
        res: '锣声传得不远，闷在雾里。后来下游真有一条船循着声靠了岸。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 6);
          mark(s, 'a2_ext_river_fog');
          log(s, 'deed', '江上大雾，你在岸边敲了一夜的锣。');
        },
      },
      {
        t: '跟着等（−1 年）',
        res: '雾散在第三天早上。摆渡的解绳时说，等得起的人不多。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2_ext_river_fogb');
          log(s, 'omen', '江雾封了三天渡，你在岸上等了三天。');
        },
      },
      {
        t: '上船试试',
        res: '你踏上去，船晃了一下。摆渡的把你拽回岸上，骂了一句，缆绳攥得更紧。',
        fx: (s) => {
          ensure(s).karma += 1;
          gainMerit(s, 1);
          mark(s, 'a2_ext_river_fogc');
          log(s, 'omen', '雾里你要上船，被摆渡的拽了回来。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_hunter_snare',
    once: true,
    scenes: ['forest'],
    kicker: '第二幕 · 林子里',
    ageMin: 26,
    ageMax: 46,
    title: '铁套子',
    body: '林子里有个铁套子，套住了一只黄鼠狼，后腿磨破了皮。套子上的标记你不认得，绳是新换的，旁边还有几个旧脚印，一直在原地绕圈。它看见你，没挣扎，只是看着你。套子的铁齿磨得发亮，绳结上缠着几根兽毛，风一过，旁边枯叶沙沙响。你蹲下时，那东西的鼻子抽了两下，眼睛一直没离开你的手。',
    opts: [
      {
        t: '把套子解开（−1 年）',
        res: '铁齿松了，它没有马上跑，拖着后腿挪了两步，钻进草里。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2_ext_hunter_snare');
          log(s, 'deed', '林子里一只被套住的黄鼠狼，你放走了。');
        },
      },
      {
        t: '找到套子的主人（−1 年）',
        res: '是山下猎户的，他说套子丢了半个月。你说了地方，他没去取。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          ensure(s).wu += 1;
          mark(s, 'a2_ext_hunter_snareb');
          log(s, 'deed', '你把林子里铁套子的位置告诉了山下的猎户。');
        },
      },
      {
        t: '不管，绕过去',
        res: '你走出十几步，听见后头有铁链拖地的声音，断断续续。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2_ext_hunter_snarec');
          log(s, 'omen', '看见套住的黄鼠狼，你绕了过去。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_temple_night',
    once: true,
    scenes: ['forest'],
    kicker: '第二幕 · 破庙',
    ageMin: 27,
    ageMax: 48,
    title: '半张脸的像',
    body: '天黑前找到一间破庙，梁上落灰，神像少了半张脸。墙角有别人烧过的火堆，灰还是温的。供桌上放着半块干饼，掰口很齐，只咬了一口。破窗漏下一寸月光，落在桌角。神像的泥胎裂到肩膀，断口里露出几根草筋，供桌腿用瓦片垫着，一碰就晃。你把手指伸到火堆边，灰底下还有一点暗红。',
    opts: [
      {
        t: '把火重新点起来（−1 年）',
        res: '柴是潮的，烟大。你烤到半夜，饼没动，第二天走时它还在原处。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          mark(s, 'a2_ext_temple_night');
          log(s, 'deed', '破庙里你把别人剩下的火堆重新点着了。');
        },
      },
      {
        t: '看看神像后头（−1 年）',
        res: '神像背后刻着一行小字，是名字，一共七个，最后一个被划掉了。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2_ext_temple_nightb');
          log(s, 'omen', '破庙神像背后刻着七个名字，最后一个被划了。');
        },
      },
      {
        t: '在门口睡一夜',
        res: '半边身子让风吹着。天亮时火堆的灰被风扫平了，饼不见了。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2_ext_temple_nightc');
          log(s, 'omen', '破庙里你睡在门口，没进那半间屋。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_wrong_person',
    once: true,
    scenes: ['plaza'],
    kicker: '第二幕 · 认错',
    ageMin: 28,
    ageMax: 50,
    title: '他喊了个名字',
    body: '集市上有人拍你肩膀，喊了一个名字。你回头，他看清了，说认错了。走了两步他又回来，问你认不认得那个人。他说那人欠他一柄剑，欠了九年。',
    opts: [
      {
        t: '陪他找一圈（−1 年）',
        res: '你们在集市上走到收摊。他最后蹲在墙角说，其实那人早死了。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2_ext_wrong_person');
          log(s, 'deed', '集市上有人认错你，你陪他找了一天的剑。');
        },
      },
      {
        t: '问他那人是谁',
        res: '他说了名字，你没听过。他又说了一遍，每个字都咬得清楚。',
        fx: (s) => {
          gainMerit(s, 2);
          ensure(s).wu += 1;
          mark(s, 'a2_ext_wrong_personb');
          log(s, 'omen', '有人认错你，你问清了他要找的人的名字。');
        },
      },
      {
        t: '说不认得，走开',
        res: '他站在原地，手还搭在半空。你回头看了一次，他已经在问下一个人。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2_ext_wrong_personc');
          log(s, 'omen', '集市上有人认错你，你说不认得，走了。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_stone_marker',
    once: true,
    scenes: ['map'],
    kicker: '第二幕 · 界碑',
    ageMin: 30,
    ageMax: 52,
    title: '挪了半尺',
    body: '官道边的界碑挪了半尺，底下的土是新翻的。碑上刻着两个村子的名字，一边的字被人磨平了，磨痕上还沾着碎石粉。往北看，多出来一小片刚犁过的地。碑根下的新土里混着碎草根，磨字的地方留下几道斜纹，边上沾着湿泥。你把手掌贴上去，石头被日头晒得还温，北边的地却已经翻了垄。',
    opts: [
      {
        t: '把碑搬回去（−1 年）',
        res: '碑很沉，你挖开湿土才挪动。搬完那两个村的人来了，谁也没说话。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          mark(s, 'a2_ext_stone_marker');
          log(s, 'deed', '你把挪了半尺的界碑搬回了原处。');
        },
      },
      {
        t: '报给山上的执事（−1 年）',
        res: '陈执事记了一笔，说这种事年年有，山上管不过来。他还是记了。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          addFavor(s, 'chen', 2);
          mark(s, 'a2_ext_stone_markerb');
          log(s, 'deed', '界碑被人挪了，你回山上报给了陈执事。');
        },
      },
      {
        t: '不管，这是村里的事',
        res: '你走的时候，那片新犁的地里已经种上了东西，垄沟很直。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2_ext_stone_markerc');
          log(s, 'omen', '界碑挪了半尺，你没管。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_street_ring',
    once: true,
    scenes: ['plaza'],
    kicker: '第二幕 · 擂台',
    ageMin: 26,
    ageMax: 45,
    title: '彩头是一袋米',
    body: '镇上摆了个擂台，彩头是一袋米。上台的多是些练过两手的后生，站到第三个就没人上了。台边的木牌上写着规矩：不伤性命，落地为止。台板是新搭的，踩上去还响。',
    opts: [
      {
        t: '上台（−1 年）',
        res: '你站到最后，那袋米扛回山上，分给了柴房。没人问你打赢了几个。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          addLingshi(s, 3);
          gainMerit(s, 2);
          mark(s, 'a2_ext_street_ring');
          log(s, 'deed', '镇上的擂台你上去了，把那袋米分给了柴房。');
        },
      },
      {
        t: '替那个后生说两句（−1 年）',
        res: '他落地时胳膊压在身下，肿了。你说他输了，是脚下滑。台上认了。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2_ext_street_ringb');
          log(s, 'deed', '擂台上那个后生摔了，你替他分说了两句。');
        },
      },
      {
        t: '在台下看',
        res: '看到日头偏西，米还是那袋米。散了场，台板被人一块块拆走。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2_ext_street_ringc');
          log(s, 'omen', '镇上的擂台，你在台下看了一天。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_buried_wine',
    once: true,
    scenes: ['forest'],
    kicker: '第二幕 · 槐树下',
    ageMin: 30,
    ageMax: 52,
    title: '两坛酒',
    body: '一棵老槐树下埋着两坛酒，坛口封着泥，泥上压了块石头。埋的人留了个记号，指的方向是一片荒草。草长得比人高，记号是三道刻痕，最上面那道是新的。你蹲下去拨开草根，指尖沾了一层湿泥，凑近能闻见坛口渗出的甜酒气。石缝里还卡着半截封坛麻绳，一扯就断。',
    opts: [
      {
        t: '把土培回去（−1 年）',
        res: '你添了新土，把石头摆正。走的时候想起自己也有东西埋在别处。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2_ext_buried_wine');
          log(s, 'deed', '槐树下的两坛酒，你把土培了回去。');
        },
      },
      {
        t: '在树下等埋酒的人（−1 年）',
        res: '等了三天，来人是个瘸腿的老头。他看了看土，说不是他埋的。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2_ext_buried_wineb');
          log(s, 'omen', '你在槐树下等埋酒的人，等来一个说不是他的老头。');
        },
      },
      {
        t: '挖出来喝（灵石 +3）',
        res: '酒埋得太久，开了有点酸。你喝了一半，把坛子卖了，换了三块灵石。',
        fx: (s) => {
          addLingshi(s, 3);
          ensure(s).karma += 1;
          mark(s, 'a2_ext_buried_winec');
          log(s, 'omen', '槐树下别人埋的两坛酒，你挖出来喝了。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_thirsty_child',
    once: true,
    scenes: ['map'],
    kicker: '第二幕 · 官道',
    ageMin: 26,
    ageMax: 44,
    title: '讨水的小孩',
    body: '官道上一个小孩拦住你，问有没有水。他嘴唇干裂，脚上没穿鞋，身后的路上留着两行小脚印。这一段路两边没有人家，最近的井还在十里外。风从东边来，带着灰。他鞋底磨得只剩半层，脚趾缝里夹着干泥，说话时嗓子哑得厉害。他身后那道小脚印，走两步就歪一下，是踩在碎石上留下的。',
    opts: [
      {
        t: '把水给他（−1 年）',
        res: '他喝得很急，喝完了把水囊还你，说他要往东走。东边是山。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          mark(s, 'a2_ext_thirsty_child');
          log(s, 'deed', '官道上讨水的小孩，你把水给了他。');
        },
      },
      {
        t: '带他去十里外的井（−1 年）',
        res: '他走不快，你背了一段。到了井边，他趴在桶沿上喝，喝完就跑了。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 6);
          mark(s, 'a2_ext_thirsty_childb');
          log(s, 'deed', '你把讨水的小孩背到十里外的井边。');
        },
      },
      {
        t: '指给他井的方向',
        res: '他点头，往西走了。你走出半里回头，他还在原地站着。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2_ext_thirsty_childc');
          log(s, 'omen', '讨水的小孩，你只指了个方向。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_mule_bridge',
    once: true,
    scenes: ['map'],
    kicker: '第二幕 · 窄桥',
    ageMin: 30,
    ageMax: 52,
    title: '头骡不肯走',
    body: '窄桥上过一支骡队，头骡走到桥中间停住，怎么打也不走。桥下的水急，赶骡的人嗓子已经喊哑了，后头的骡子挤成一串，桥板被踩得往下陷。桥只有一步半宽。桥板缝里卡着几根折断的草绳，头骡的鼻息喷在木板上，耳朵一前一后地转。赶骡人手里那根竹鞭已经裂了，他攥着鞭柄，指节发白。',
    opts: [
      {
        t: '上前牵骡子（−1 年）',
        res: '你蒙住它的眼，一步一步退着走。过了桥才发现手心全是汗。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 4);
          mark(s, 'a2_ext_mule_bridge');
          log(s, 'deed', '窄桥上不肯走的头骡，你蒙着眼牵了过去。');
        },
      },
      {
        t: '帮他把货卸一半（−1 年）',
        res: '卸下的货堆在桥头，来回三趟才搬完。他数货时多看了你两眼。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 6);
          mark(s, 'a2_ext_mule_bridgeb');
          log(s, 'deed', '骡队过不了窄桥，你帮着卸了一半货。');
        },
      },
      {
        t: '等他自己弄',
        res: '你绕过桥走下游的浅滩。回头时骡队还在桥上，赶骡的在哭。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2_ext_mule_bridgec');
          log(s, 'omen', '窄桥上的骡队，你没伸手。');
        },
      },
    ],
  },

  /* ===== 宗门琐事（10）===== */
  {
    id: 'a2_ext_library_dust',
    once: true,
    scenes: ['library'],
    kicker: '第二幕 · 藏经阁',
    ageMin: 28,
    ageMax: 50,
    title: '擦过的书脊',
    body: '藏经阁头一层的书脊上落着灰，一册一册抹过去，抹到第三排，有一册的灰被人擦过，书却还在架上。插回去的位置比旁边高出半分。管阁的老人不在，案上的茶还冒着气。碗沿有个缺口，热气在碗口打转，地板上留着半串湿鞋印，一直通到楼梯口。那册书的书页切口比旁边的白，页角翻得发软。',
    opts: [
      {
        t: '抽出来看（−1 年）',
        res: '书里夹着一张借条，名字涂了，日子是二十年前。你把书插回去，位置低了些。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2_ext_library_dust');
          log(s, 'omen', '藏经阁第三排那册擦过灰的书，你抽出来看了。');
        },
      },
      {
        t: '照原样理齐',
        res: '你把那一排推平，灰留在指上。回头看，第三排又比别的高出半点。',
        fx: (s) => {
          gainMerit(s, 3);
          mark(s, 'a2_ext_library_dustb');
          log(s, 'deed', '你把藏经阁的书理齐，没动那册被擦过的。');
        },
      },
      {
        t: '跟管阁的说一声（−1 年）',
        res: '老人来看了一眼，说这册三十年没人借。他把茶喝干，没再动那排书。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2_ext_library_dustc');
          log(s, 'deed', '你把擦过灰的那册书指给管阁的老人看。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_library_lamp',
    once: true,
    scenes: ['library'],
    kicker: '第二幕 · 守灯',
    ageMin: 30,
    ageMax: 52,
    title: '门口一盏灯',
    body: '藏经阁夜里不许点灯，只有门口一盏。灯芯烧短了，光只剩豆子大。管阁的老人说火不能断，断了这一层的东西就算不全。他说完就咳，咳完又去看灯。灯座里积着一圈黑油，灯芯剪下来的半截搁在窗台上，老人手背上全是烫疤。他咳完，把灯往门缝那边挪了挪，挡点风。',
    opts: [
      {
        t: '替他把灯芯剪了（−1 年）',
        res: '灯芯剪短一寸，光反倒亮了。老人抬头看你一眼，把凳子往灯边挪了挪。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2_ext_library_lamp');
          log(s, 'deed', '藏经阁的灯芯，你替管阁的老人剪了。');
        },
      },
      {
        t: '去库房领油（−1 年）',
        res: '油在最里头，你搬了一小坛。回来时老人已经睡了，灯还亮着。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          mark(s, 'a2_ext_library_lampb');
          log(s, 'deed', '你从库房搬了一小坛灯油到藏经阁。');
        },
      },
      {
        t: '把门带上，回去',
        res: '第二天早上灯灭了。老人拿烛头接了一夜，指头上烫了一个泡。',
        fx: (s) => {
          ensure(s).karma += 1;
          gainMerit(s, 1);
          mark(s, 'a2_ext_library_lampc');
          log(s, 'omen', '藏经阁门口那盏灯，你没管。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_alchemy_queue',
    once: true,
    scenes: ['alchemy'],
    kicker: '第二幕 · 领药',
    ageMin: 26,
    ageMax: 48,
    title: '折成方块的方子',
    body: '丹房门口领药排到廊下。前头一个外门弟子攥着方子，轮到他时药没了，管事的说下月再来。他没走，站在廊柱边，把方子折了又折，折成一个小方块。',
    opts: [
      {
        t: '把自己的让给他（−1 年）',
        res: '他接药时手抖，说了三个谢字。你这一炉的份，要等下月再领。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 6);
          mark(s, 'a2_ext_alchemy_queue');
          log(s, 'deed', '丹房门口你把自己那份药让给了外门弟子。');
        },
      },
      {
        t: '替他跟管事说一句（−1 年）',
        res: '管事翻册子，说库里还有半份陈的，先给他。陈的那份，苦得多。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          addFavor(s, 'chen', 3);
          mark(s, 'a2_ext_alchemy_queueb');
          log(s, 'deed', '你替领不到药的外门弟子跟管事说了话。');
        },
      },
      {
        t: '领了自己的走',
        res: '你出门时他还在廊下站着。第二个月你去问，他的药还是没到。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2_ext_alchemy_queuec');
          log(s, 'omen', '有人在丹房门口领不到药，你没管。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_alchemy_ash',
    once: true,
    scenes: ['alchemy'],
    kicker: '第二幕 · 清炉',
    ageMin: 30,
    ageMax: 52,
    title: '灰里滚出的丹',
    body: '清炉灰的时候，灰里滚出一枚丹，没化开，表皮坑坑洼洼。看火的说这种丹不能吃，要扔；又说上个月也有人捡着一枚，吃了，躺三天，后来能下地。',
    opts: [
      {
        t: '交回给看火的（−1 年）',
        res: '他捏着丹看了一会儿，扔进废料缸。缸里还有十几枚，形状都一样。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2_ext_alchemy_ash');
          log(s, 'deed', '炉灰里滚出一枚丹，你交回给看火的。');
        },
      },
      {
        t: '碾开看里头（−1 年）',
        res: '丹心是黑的，一碾就散，散出一股焦味。你把灰扫干净，手上留了药味。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2_ext_alchemy_ashb');
          log(s, 'deed', '你把炉灰里那枚没化开的丹碾开了。');
        },
      },
      {
        t: '自己收着',
        res: '你把丹揣进袖子。回屋拿出来看，它软了一层，沾了一层布毛。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2_ext_alchemy_ashc');
          log(s, 'omen', '炉灰里那枚不能吃的丹，你收进了袖子。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_sword_rack',
    once: true,
    scenes: ['sword'],
    kicker: '第二幕 · 剑架',
    ageMin: 28,
    ageMax: 50,
    title: '空出来的木托',
    body: '剑架第二层空了一个位置，木托上还有剑鞘压出的印。管剑的说昨天还在。他翻册子，册子上那柄剑的名字被人用墨涂了，涂了三道，纸背都透黑。',
    opts: [
      {
        t: '帮他一起找（−1 年）',
        res: '找到夜里，在柴房后墙根找着了。剑插在土里，鞘不见了，剑柄上缠着草。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2_ext_sword_rack');
          log(s, 'deed', '剑架上少了一柄剑，你陪管剑的找到后墙根。');
        },
      },
      {
        t: '问是谁涂的名（−1 年）',
        res: '他把册子合上，说涂名的人早下山了。那天他把整个剑架擦了一遍。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2_ext_sword_rackb');
          log(s, 'omen', '你问了剑册上被涂掉的那个名字。');
        },
      },
      {
        t: '当没看见',
        res: '第二天那个位置补了一柄新剑，木托上的印对不上，短了一指。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2_ext_sword_rackc');
          log(s, 'omen', '剑架上少一柄剑，你没提。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_sword_cloth',
    once: true,
    scenes: ['sword'],
    kicker: '第二幕 · 剑冢',
    ageMin: 30,
    ageMax: 52,
    title: '鞘里一条布',
    body: '剑冢深处一柄旧剑的鞘里塞着一条布，布上写着字，是一个人的名字和一句「别拔」。字是新的，墨还没干透，布角被剑鞘磨出了毛边。剑架上落了薄薄一层灰。',
    opts: [
      {
        t: '把布塞回去（−1 年）',
        res: '你把布卷紧塞到最里头。那柄剑在架上轻响了一声，之后就没声了。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2_ext_sword_cloth');
          log(s, 'deed', '剑鞘里那条写着「别拔」的布，你塞了回去。');
        },
      },
      {
        t: '把剑抽出来看（−1 年）',
        res: '剑身有三道旧痕，刃口卷了。你插回去时布掉在地上，沾了灰。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          ensure(s).karma += 1;
          gainMerit(s, 1);
          mark(s, 'a2_ext_sword_clothb');
          log(s, 'omen', '写着「别拔」的那柄剑，你抽出来看了。');
        },
      },
      {
        t: '交给守剑人（−1 年）',
        res: '她看了布上的字，把布叠好收进袖里，说这柄不要再碰。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          addFavor(s, 'nvzi', 4);
          mark(s, 'a2_ext_sword_clothc');
          log(s, 'deed', '剑鞘里那条布，你交给了守剑人。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_realm_roll',
    once: true,
    scenes: ['realm'],
    kicker: '第二幕 · 点名',
    ageMin: 28,
    ageMax: 46,
    title: '第四十个',
    body: '内门点名，念到第四十个的时候没人应。名册上那个名字旁边画着圈，是上一回点名画下的。执事停了一下，把名字又念一遍，还是没人应，就念了下一个。名册的纸页被翻得发软，那个圈是用炭画的，圈边上还留着一小截没擦净的指印。殿里有人低头抠着鞋底，谁也没接话。',
    opts: [
      {
        t: '会后问一句（−1 年）',
        res: '执事说那人告了半年的假，一直没销。他说完在名字旁又画了一个圈。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2_ext_realm_roll');
          log(s, 'deed', '内门点名少一个人，你问了执事一句。');
        },
      },
      {
        t: '去他住处看看（−1 年）',
        res: '门没锁，屋里干净，桌上摆着一只空碗，碗底有药渣。人不在。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2_ext_realm_rollb');
          log(s, 'deed', '点名没应的人，你去他住处看过。');
        },
      },
      {
        t: '不问',
        res: '下一次点名，那个名字前头加了两个字：除名。念得很快。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2_ext_realm_rollc');
          log(s, 'omen', '内门点名少一个，你没问。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_realm_transfer',
    once: true,
    scenes: ['realm'],
    kicker: '第二幕 · 调令',
    ageMin: 32,
    ageMax: 52,
    title: '守偏殿',
    body: '调令下来，要你去守一处偏殿，一年只开两次门。执事说这差事清静，也能修行，就是没人说话。同批的人里只有一个没推，其余的都递了话。偏殿的门轴上缠着旧绳。',
    opts: [
      {
        t: '去（−1 年）',
        res: '偏殿里有六盏灯，你一年添两次油。第二年起，你说话开始变慢。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2_ext_realm_transfer');
          log(s, 'deed', '你接了守偏殿的调令，一年开两次门。');
        },
      },
      {
        t: '推掉（−1 年）',
        res: '执事把你的名字划了，换上一个刚进门的。那人第二个月就不见了。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).karma += 1;
          gainMerit(s, 1);
          mark(s, 'a2_ext_realm_transferb');
          log(s, 'omen', '守偏殿的调令你推了，换了个刚进门的去。');
        },
      },
      {
        t: '问问能不能换人（−1 年）',
        res: '他说换人得有人肯去。你问了一圈，没人肯。最后你还是去了半年。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 2);
          mark(s, 'a2_ext_realm_transferc');
          log(s, 'deed', '守偏殿的人你问了一圈，最后还是自己去了半年。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_plaza_notice',
    once: true,
    scenes: ['plaza'],
    kicker: '第二幕 · 告示榜',
    ageMin: 26,
    ageMax: 50,
    title: '撕掉的一角',
    body: '告示榜上贴了新榜，第二天一早，第一行被人撕掉一角，剩半个字。管榜的重新贴一张，第三天又被撕在同一个地方。撕口整齐，是用指甲一点一点掐的。榜纸浆还没干透，撕口边缘翘起一丝白茬，风一吹就贴回去又弹开。管榜的人指甲缝里留着一点浆糊，他贴完，退后两步看了看。',
    opts: [
      {
        t: '守着看是谁（−1 年）',
        res: '第三夜来的是个瘦小子，撕完就跑。你追上他，他说那行写的是他娘的名字。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          ensure(s).wu += 1;
          mark(s, 'a2_ext_plaza_notice');
          log(s, 'deed', '你在告示榜下守了三夜，等到了撕榜的人。');
        },
      },
      {
        t: '把撕掉的补上（−1 年）',
        res: '你照旧榜描了一遍，字比原榜大。第四天又被撕了，撕的正是你添的。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2_ext_plaza_noticeb');
          log(s, 'deed', '告示榜被撕的那一角，你照着旧榜补上了。');
        },
      },
      {
        t: '不管',
        res: '榜换了三回，最后那一行干脆空着。来往的人站着看，没人念出声。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2_ext_plaza_noticec');
          log(s, 'omen', '告示榜被撕，你没管。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_gate_key',
    once: true,
    scenes: ['gate'],
    kicker: '第二幕 · 侧门',
    ageMin: 30,
    ageMax: 52,
    title: '钥匙不见了',
    body: '山门侧门的钥匙不见了。管事翻遍门房，最后说先挂着锁，夜里要人守。守夜分两班，轮到你的时候是后半夜。风从门缝里过，吹得灯苗一直歪，墙上的人影跟着晃。',
    opts: [
      {
        t: '守到天亮（−1 年）',
        res: '天快亮时有人在门外站了一会儿，没敲门，走了。你没开门。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          mark(s, 'a2_ext_gate_key');
          log(s, 'deed', '侧门没锁，你在门后守了一夜。');
        },
      },
      {
        t: '沿路找钥匙（−1 年）',
        res: '你在石阶缝里摸到一把，不是侧门的。管事说这把是三年前丢的。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2_ext_gate_keyb');
          log(s, 'deed', '侧门钥匙丢了，你沿石阶找了一夜。');
        },
      },
      {
        t: '砸锁换新的（灵石 −2）',
        res: '新锁是铁的，钥匙只有一把。管事把它挂在门房钉子上，谁都能拿。',
        fx: (s) => {
          spendLingshi(s, 2);
          gainMerit(s, 2);
          mark(s, 'a2_ext_gate_keyc');
          log(s, 'deed', '侧门钥匙丢了，你换了把新锁。');
        },
      },
    ],
  },

  /* ===== 人情往来（8）===== */
  {
    id: 'a2_ext_fav_chen',
    once: true,
    scenes: ['alchemy'],
    kicker: '第二幕 · 丹房',
    ageMin: 30,
    ageMax: 52,
    title: '裂了的泥封',
    body: '丹房的炉子封了三座，只剩一座还在烧。陈执事蹲在炉边补一只裂了的泥封，手背上有一道新烫伤。他说这炉再裂，今年的丹就出不来。炉门上的铜环被手摸得发亮。',
    opts: [
      {
        t: '替他补泥封（−1 年）',
        res: '泥是陈的，抹上去不粘。你们掺了草木灰，补到天亮才封住。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          addFavor(s, 'chen', 6);
          mark(s, 'a2_ext_fav_chen');
          log(s, 'deed', '丹房的泥封裂了，你陪陈执事补到天亮。');
        },
      },
      {
        t: '去库房找旧炉（−1 年）',
        res: '旧炉在墙角，炉膛里刻着上一任的字。他看了很久，说这只不能用。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          addFavor(s, 'chen', 3);
          mark(s, 'a2_ext_fav_chenb');
          log(s, 'deed', '你去库房替陈执事翻过一只旧炉。');
        },
      },
      {
        t: '说封就封，先吃饭',
        res: '他没抬头。你把饭放在他手边，回来时饭凉了，泥封已经补好。',
        fx: (s) => {
          gainMerit(s, 1);
          addFavor(s, 'chen', -2);
          mark(s, 'a2_ext_fav_chenc');
          log(s, 'omen', '陈执事蹲在炉边补泥封，你叫他先去吃饭。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_fav_shen',
    once: true,
    scenes: ['map'],
    kicker: '第二幕 · 门槛',
    ageMin: 26,
    ageMax: 44,
    title: '磨穿的鞋底',
    body: '沈三把鞋脱在门槛外，鞋底磨穿一个洞，露出脚后跟。他说这双穿了五年，山下的鞋匠不在了。他坐在门槛上，用手把鞋底按平，按一下，翘一下。他鞋帮上裂开一道口，露出里头塞着的干草，脚后跟结了一层硬茧。门槛边摆着一只缺口的陶碗，碗底剩半口水，他也不喝。',
    opts: [
      {
        t: '把自己的旧鞋给他（−1 年）',
        res: '他试了试，大的那只能塞进两根手指。他还是穿了。你换草鞋，硌脚。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          addFavor(s, 'shen', 6);
          mark(s, 'a2_ext_fav_shen');
          log(s, 'deed', '沈三的鞋底磨穿了，你把自己的旧鞋给了他。');
        },
      },
      {
        t: '帮他把鞋底纳一层（−1 年）',
        res: '你纳了半夜，针脚歪。他第二天穿出去，回来时鞋底沾泥，说挺好。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          addFavor(s, 'shen', 5);
          mark(s, 'a2_ext_fav_shenb');
          log(s, 'deed', '你替沈三纳了半夜的鞋底。');
        },
      },
      {
        t: '说你也没鞋换',
        res: '他笑了一声，把鞋收进怀里。之后半个月，他走路都光着脚。',
        fx: (s) => {
          gainMerit(s, 1);
          addFavor(s, 'shen', -3);
          mark(s, 'a2_ext_fav_shenc');
          log(s, 'omen', '沈三的鞋磨穿了，你说你也没鞋换。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_fav_xiao',
    once: true,
    scenes: ['alchemy'],
    kicker: '第二幕 · 药筐',
    ageMin: 26,
    ageMax: 45,
    title: '撒了半筐',
    body: '小满抱着一筐刚晒好的药往丹房走，在阶下绊了一跤，药撒了半筐。她蹲下去捡，捡一味，抖一味，抖完再捡。石缝里的碎叶子她也要，指甲缝里全是泥。',
    opts: [
      {
        t: '蹲下帮她捡（−1 年）',
        res: '你们捡到日头偏西。她把碎的另装一袋，说这些还能煎，只是不好看。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          addFavor(s, 'xiao', 6);
          mark(s, 'a2_ext_fav_xiao');
          log(s, 'deed', '小满的药筐撒了，你陪她蹲在阶下捡完。');
        },
      },
      {
        t: '去药圃再摘一份（−1 年）',
        res: '那一片刚摘过，你找半天才凑齐。回来时她已经把阶下扫干净。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          addFavor(s, 'xiao', 5);
          mark(s, 'a2_ext_fav_xiaob');
          log(s, 'deed', '你替小满去药圃补了一份药。');
        },
      },
      {
        t: '让她自己收拾',
        res: '她应了一声。你走远了，还听见她在阶下一味一味地数。',
        fx: (s) => {
          gainMerit(s, 1);
          addFavor(s, 'xiao', -2);
          mark(s, 'a2_ext_fav_xiaoc');
          log(s, 'omen', '小满撒了药，你没蹲下去。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_fav_fu',
    once: true,
    scenes: ['plaza'],
    kicker: '第二幕 · 符摊',
    ageMin: 28,
    ageMax: 48,
    title: '一张没卖出去',
    body: '卖符的人在集上坐了一天，一张没卖出去。他把摊上的黄纸一张张收起来，收得很慢。有人过来问价，他说三块灵石，那人笑着走了。他把这句话又说了一遍给自己听。摊角的石头压着一张旧符样，边上有几道划掉的重写痕，黄纸被手指捻得起了毛。他把麻绳一圈圈缠在手腕上，缠到第三圈才停。',
    opts: [
      {
        t: '买一张（灵石 −2）',
        res: '他挑了一张边角最齐的给你，说这张画了七遍，前六遍都撕了。',
        fx: (s) => {
          spendLingshi(s, 2);
          gainMerit(s, 2);
          addFavor(s, 'fu', 6);
          mark(s, 'a2_ext_fav_fu');
          log(s, 'deed', '卖符的人一天没开张，你买了一张。');
        },
      },
      {
        t: '帮他把摊挪到路口（−1 年）',
        res: '路口人多，风也大。他拿石头压住符角，那天卖出去四张。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          addFavor(s, 'fu', 5);
          mark(s, 'a2_ext_fav_fub');
          log(s, 'deed', '你帮卖符的人把摊子挪到了路口。');
        },
      },
      {
        t: '说他画的符不灵',
        res: '他把符收进袖子，没还嘴。第二天换了位置，离你的门远了些。',
        fx: (s) => {
          gainMerit(s, 1);
          addFavor(s, 'fu', -5);
          mark(s, 'a2_ext_fav_fuc');
          log(s, 'omen', '你当着人说卖符的人画的符不灵。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_fav_baitang',
    once: true,
    scenes: ['sword'],
    kicker: '第二幕 · 剑穗',
    ageMin: 28,
    ageMax: 48,
    title: '断了的那截',
    body: '白棠的剑穗断了，半截挂在剑柄上，半截落在石缝里。她练完一遍剑，弯腰去捡，捡起来看一眼，扔了。走两步又回来找。石缝里还有半截线头，她捏起来看了看，也扔了。',
    opts: [
      {
        t: '把断的那截递给她（−1 年）',
        res: '她接过去，跟剑柄那截比了比，说接不上。她还是收进了袖子。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 2);
          addFavor(s, 'baitang', 5);
          mark(s, 'a2_ext_fav_baitang');
          log(s, 'deed', '白棠断了的那截剑穗，你替她捡了回来。');
        },
      },
      {
        t: '替她编一根新的（−1 年）',
        res: '你编得粗糙，用的是旧线。她系上之后练了一天剑，没换下来。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          addFavor(s, 'baitang', 6);
          mark(s, 'a2_ext_fav_baitangb');
          log(s, 'deed', '你替白棠编了一根新剑穗。');
        },
      },
      {
        t: '装作没看见',
        res: '她在石缝里摸了很久。第二天剑柄上什么都没挂。',
        fx: (s) => {
          gainMerit(s, 1);
          addFavor(s, 'baitang', -2);
          mark(s, 'a2_ext_fav_baitangc');
          log(s, 'omen', '白棠在石缝里找剑穗，你走过去了。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_fav_zhao',
    once: true,
    scenes: ['realm'],
    kicker: '第二幕 · 廊下',
    ageMin: 30,
    ageMax: 52,
    title: '站两个时辰',
    body: '赵阈在廊下站着，一站两个时辰，手按在剑柄上，一动不动。他从内门出来之后话就少了。你从旁边过，他的眼睛没跟着动。廊柱上有一道他手按出来的浅印。',
    opts: [
      {
        t: '站到他旁边（−1 年）',
        res: '你们并排站到日落。他先开口，说站桩站的是腿，不是心。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          addFavor(s, 'zhao', 6);
          mark(s, 'a2_ext_fav_zhao');
          log(s, 'deed', '你在廊下陪赵阈站到日落。');
        },
      },
      {
        t: '递给他一碗水',
        res: '他接了，喝完把碗还你，说了声谢。碗沿上留着他手上的灰。',
        fx: (s) => {
          gainMerit(s, 2);
          addFavor(s, 'zhao', 3);
          mark(s, 'a2_ext_fav_zhaob');
          log(s, 'deed', '赵阈在廊下站着，你递了他一碗水。');
        },
      },
      {
        t: '叫他名字，问他怎么了',
        res: '他回头看你一会儿，说没事。之后他再没在廊下站过。',
        fx: (s) => {
          gainMerit(s, 1);
          addFavor(s, 'zhao', -2);
          mark(s, 'a2_ext_fav_zhaoc');
          log(s, 'omen', '你叫了赵阈的名字，问他怎么了。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_fav_qingwu',
    once: true,
    scenes: ['forest'],
    kicker: '第二幕 · 溪边',
    ageMin: 26,
    ageMax: 46,
    title: '泡过的书',
    body: '青梧在溪边摊开一本书，书被水泡过，纸粘在一起。她一页一页地揭，揭破了两张。溪水流过去，把撕下的碎纸带走了。她把破的那两张摊在石头上，看了很久。她手指泡得发白，指甲缝里塞着纸浆，揭到粘得最紧那页时，她换了个坐姿。溪边石头上晾着两片刚揭下来的湿纸，压着小石子。',
    opts: [
      {
        t: '帮她把书页压开（−1 年）',
        res: '你们用石头压住书角，晒到天黑。干了的纸一碰就碎，字还在。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          addFavor(s, 'qingwu', 6);
          mark(s, 'a2_ext_fav_qingwu');
          log(s, 'deed', '青梧那本泡了水的书，你陪她晒到天黑。');
        },
      },
      {
        t: '回去拿一刀新纸（灵石 −2）',
        res: '她把新纸收下，说她抄一遍就好。抄了三个月，抄本比原本厚。',
        fx: (s) => {
          spendLingshi(s, 2);
          gainMerit(s, 2);
          addFavor(s, 'qingwu', 4);
          mark(s, 'a2_ext_fav_qingwub');
          log(s, 'deed', '青梧的书泡坏了，你给她拿了一刀新纸。');
        },
      },
      {
        t: '说这书救不回来',
        res: '她把书合上抱在怀里。溪水还在响，她坐到天黑。',
        fx: (s) => {
          gainMerit(s, 1);
          addFavor(s, 'qingwu', -3);
          mark(s, 'a2_ext_fav_qingwuc');
          log(s, 'omen', '青梧那本泡水的书，你说救不回来。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_fav_apo',
    once: true,
    scenes: ['gate'],
    kicker: '第二幕 · 茶摊',
    ageMin: 30,
    ageMax: 52,
    title: '少一条腿',
    body: '山脚阿婆的茶摊少了一条凳子的腿。她把石头垫在下面，来喝茶的人一坐就歪。她说木匠上个月下了山，还没回来。壶里的水一直是滚的，盖子被顶得直响。',
    opts: [
      {
        t: '找根木头给她换上（−1 年）',
        res: '木头是从后山砍的，削得不齐，垫上正好。她给你倒茶，不收钱。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          addFavor(s, 'w_03', 6);
          mark(s, 'a2_ext_fav_apo');
          log(s, 'deed', '山脚茶摊少了凳子腿，你砍了根木头换上。');
        },
      },
      {
        t: '帮她把摊子挪平',
        res: '石头不用垫了。她把壶挪正，说这一片地她看了三十年。',
        fx: (s) => {
          gainMerit(s, 3);
          addFavor(s, 'w_03', 4);
          mark(s, 'a2_ext_fav_apob');
          log(s, 'deed', '你帮山脚阿婆把茶摊挪到了平地上。');
        },
      },
      {
        t: '喝完茶就走',
        res: '你放下两块灵石。她把灵石收进围裙，没抬头。',
        fx: (s) => {
          spendLingshi(s, 2);
          gainMerit(s, 1);
          addFavor(s, 'w_03', -2);
          mark(s, 'a2_ext_fav_apoc');
          log(s, 'omen', '山脚茶摊的凳子歪着，你喝完茶就走了。');
        },
      },
    ],
  },

  /* ===== 魔道（6）===== */
  {
    id: 'a2_ext_dark_borrow_life',
    once: true,
    scenes: ['gate'],
    kicker: '第二幕 · 借寿',
    ageMin: 28,
    ageMax: 50,
    title: '贴在门上的符',
    body: '山门外多了个摆摊的，卖一种符，说贴在门上能借三年寿。摊前排出人，一个老妇人把灵石摆在布上，手抖得数不清。符是黄纸，边角剪得齐。摆摊的收钱不收碎灵石。',
    opts: [
      {
        t: '买一张烧了（灵石 −3）',
        res: '你把符烧在灶里。灰里有一小片没烧透，上面写着别人的生辰。',
        fx: (s) => {
          spendLingshi(s, 3);
          gainMerit(s, 3);
          mark(s, 'a2_ext_dark_borrow_life');
          log(s, 'deed', '山门外借寿的符，你买了一张，回去烧了。');
        },
      },
      {
        t: '跟老妇人说是假的（−1 年）',
        res: '她不信，把符揣进怀里走了。摆摊的收了布，眼神在你身上停了一下。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2_ext_dark_borrow_lifeb');
          log(s, 'deed', '你当着摊子告诉老妇人，借寿的符是假的。');
        },
      },
      {
        t: '问他的寿从哪儿借',
        res: '他笑，说从愿意借的人身上借。你回头看那队人，都是半老的。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 1);
          mark(s, 'a2_ext_dark_borrow_lifec');
          log(s, 'omen', '你问了摆摊的，借寿的寿是从哪儿来的。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_dark_paper_doll',
    once: true,
    scenes: ['forest'],
    kicker: '第二幕 · 纸人',
    ageMin: 30,
    ageMax: 52,
    title: '烧了七个',
    body: '后山坳里有人烧纸人，烧了七个，纸灰堆成一圈。烧的人戴斗笠，蹲着念名字，一个名字念三遍。风把一张没烧完的脸吹到你脚边。天没黑透，火光照得很远。纸灰里还夹着半截没烧完的竹篾，火星一明一暗，映出他斗笠下压低的眉眼。你脚下那张纸脸的嘴角还粘着一点浆糊。',
    opts: [
      {
        t: '把纸脸还回去（−1 年）',
        res: '他接过去扔进火里，说少一个不行。他念的名字里，有一个你认得。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2_ext_dark_paper_doll');
          log(s, 'deed', '后山坳里烧纸人，你把吹走的纸脸还了回去。');
        },
      },
      {
        t: '问他烧的是谁',
        res: '他说烧的是欠他东西的人。说完把斗笠压低，火光照不到他的脸。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 1);
          mark(s, 'a2_ext_dark_paper_dollb');
          log(s, 'omen', '你问了后山烧纸人的人，烧的是谁。');
        },
      },
      {
        t: '踩灭火堆',
        res: '纸人烧了一半，剩下七条腿。他站起来看你，没说话，转身走了。',
        fx: (s) => {
          ensure(s).karma = Math.max(0, ensure(s).karma - 1);
          gainMerit(s, 3);
          mark(s, 'a2_ext_dark_paper_dollc');
          log(s, 'deed', '后山坳里烧纸人的火堆，你踩灭了。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_dark_name_lend',
    once: true,
    scenes: ['plaza'],
    kicker: '第二幕 · 借名',
    ageMin: 30,
    ageMax: 52,
    title: '末尾空着一行',
    body: '有个散修拦住你，说他做了一件善事，想记在你名下，换你一块灵石。他说自己不图功德，只图有个修士替他担着。他手背上有一道旧疤，横贯过去。他把一张写好的纸摊开给你看。纸上墨迹还没干透，边角沾了他手心的汗，字写得极慢，最后一笔拖出个钩。他把纸往你面前又送了半寸，眼睛盯着你的袖口。',
    opts: [
      {
        t: '答应（灵石 +3）',
        res: '纸上是他做的事，末尾空着名字。你签了，他把纸折好收进袖子。',
        fx: (s) => {
          addLingshi(s, 3);
          ensure(s).karma += 1;
          mark(s, 'a2_ext_dark_name_lend');
          log(s, 'omen', '你收了三块灵石，把别人做的善事记在自己名下。');
        },
      },
      {
        t: '问他为什么',
        res: '他说他背的业太多，功德记上去也留不住，不如给个干净的人。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 1);
          mark(s, 'a2_ext_dark_name_lendb');
          log(s, 'omen', '你问了散修，为什么要把善事记在别人名下。');
        },
      },
      {
        t: '不答应，让他自己记',
        res: '他把纸折好收起来，说那就算了。走的时候肩膀塌下去一点。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2_ext_dark_name_lendc');
          log(s, 'deed', '散修要借你的名字记功德，你没答应。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_dark_rust',
    once: true,
    scenes: ['sword'],
    kicker: '第二幕 · 刮锈',
    ageMin: 30,
    ageMax: 52,
    title: '小布袋里的锈',
    body: '剑冢外有人蹲着刮剑架上的锈，刮下来的锈粉装进小布袋。他说这锈喂剑，比什么都要紧。你看见他袋子里还有几片断刃，都用布裹着。他刮得很轻，刮完用手把架子摸一遍。',
    opts: [
      {
        t: '制止他（−1 年）',
        res: '他把袋子收起来，说这些锈本来也是落在地上的。他还是走了。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2_ext_dark_rust');
          log(s, 'deed', '有人在剑冢外刮剑架的锈，你拦下了。');
        },
      },
      {
        t: '问他喂什么剑',
        res: '他把袋口捏紧，说一柄没有名字的剑。说完就下了山。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 1);
          mark(s, 'a2_ext_dark_rustb');
          log(s, 'omen', '你问了刮剑锈的人，锈是喂哪柄剑的。');
        },
      },
      {
        t: '由他刮，只当没看见',
        res: '第二天剑架上的锈少了一层，露出底下的铁色，很亮。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2_ext_dark_rustc');
          log(s, 'omen', '剑架上的锈被人刮走一层，你没管。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_dark_pill',
    once: true,
    scenes: ['alchemy'],
    kicker: '第二幕 · 无名丹',
    ageMin: 32,
    ageMax: 52,
    title: '瓶塞上的红线',
    body: '丹房后窗下放着一只小瓶，瓶塞上缠着红线。瓶里三颗丹，黑得发亮，闻着有股甜味。送瓶来的人留了话：吃了能快三年，代价自己担。窗台上还有别人踩过的脚印。',
    opts: [
      {
        t: '把瓶交给执事（−1 年）',
        res: '陈执事看了瓶塞，说红线是外头的东西。他把瓶封进柜子，记了日子。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          addFavor(s, 'chen', 3);
          mark(s, 'a2_ext_dark_pill');
          log(s, 'deed', '后窗下那瓶来路不明的丹，你交给了陈执事。');
        },
      },
      {
        t: '倒进炉里烧了',
        res: '丹一进炉就化，冒的是黄烟。看火的说这烟不能吸，把窗全打开了。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2_ext_dark_pillb');
          log(s, 'deed', '你把那瓶来路不明的丹倒进炉里烧了。');
        },
      },
      {
        t: '收下（灵石 +2）',
        res: '你把瓶塞进袖袋。之后每逢夜深，都能闻见一点甜味。',
        fx: (s) => {
          addLingshi(s, 2);
          ensure(s).karma += 1;
          mark(s, 'a2_ext_dark_pillc');
          log(s, 'omen', '后窗下那瓶丹，你收下了。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_dark_blood',
    once: true,
    scenes: ['map'],
    kicker: '第二幕 · 岔路',
    ageMin: 32,
    ageMax: 52,
    title: '一只倒字的碗',
    body: '一个穿灰衣的人在岔路口等你，说只要一碗血，能替你挡一次灾。他从袖里取出一只白碗，碗底刻着字，字是倒着的。他说不疼，一刀就够。风把他的袖子吹得鼓起来。白碗内侧有一道旧裂纹，他用拇指沿着裂纹抹了一圈，指腹上沾了点灰。岔路口的草叶上挂着露水，他的鞋尖一直没动。',
    opts: [
      {
        t: '给他一碗血（−1 年）',
        res: '刀口在腕内侧，血滴进碗里是热的。他把碗收好，说这一笔记住了。',
        fx: (s) => {
          spend(s, 1);
          addLingshi(s, 3);
          ensure(s).karma += 1;
          mark(s, 'a2_ext_dark_blood');
          log(s, 'omen', '岔路口那个灰衣人要一碗血，你给了。');
        },
      },
      {
        t: '问他要血做什么',
        res: '他说挡灾要有人替。替的人得有名字，有名字的血才管用。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 1);
          mark(s, 'a2_ext_dark_bloodb');
          log(s, 'omen', '你问了岔路口的灰衣人，要血做什么。');
        },
      },
      {
        t: '拒绝，走另一条路',
        res: '你在岔路口选了另一条。回头看，他还站在那里，碗端在手上。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2_ext_dark_bloodc');
          log(s, 'deed', '岔路口有人要一碗血，你走了另一条路。');
        },
      },
    ],
  },

  /* ===== 三途 · 丹 / 符 / 阵（8）===== */
  {
    id: 'a2_ext_dan_fire',
    once: true,
    scenes: ['alchemy'],
    kicker: '第二幕 · 丹火',
    ageMin: 28,
    ageMax: 50,
    title: '火差三分',
    body: '一炉丹的火差三分。看火的说再加一把柴就过了，少一把又不成。炉盖上凝着一层白霜。他把火钳交给你，说去解个手，转身就走。风从门缝里进来，火苗歪了一下。',
    opts: [
      {
        t: '守着，一分一分添（−1 年）',
        res: '你守到丹成。开炉三颗，两颗裂，一颗圆。看火的说这一颗算你的。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2_ext_dan_fire');
          log(s, 'deed', '看火的人走开，你守着一炉丹守到出锅。');
        },
      },
      {
        t: '按他说的加一把（−1 年）',
        res: '火苗窜起来，炉盖响了一声。丹成了，颜色比平常深一层。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2_ext_dan_fireb');
          log(s, 'deed', '一炉丹的火候，你按看火的说的一把加足。');
        },
      },
      {
        t: '把火压小',
        res: '火压下去，炉里没了声。开炉是空的一炉，炉底一层黑渣。',
        fx: (s) => {
          ensure(s).karma += 1;
          gainMerit(s, 1);
          mark(s, 'a2_ext_dan_firec');
          log(s, 'omen', '一炉丹的火，你压小了。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_dan_three',
    once: true,
    scenes: ['alchemy'],
    kicker: '第二幕 · 开炉',
    ageMin: 30,
    ageMax: 52,
    title: '一炉三颗',
    body: '一炉出了三颗丹。管事的说按例交两颗，剩一颗归炼丹的人。第三颗最小，表皮有一道细纹。你把三颗摆在掌心，重量不一样，掌心的汗把丹面润出一层光。',
    opts: [
      {
        t: '交两颗，留小的（−1 年）',
        res: '小丹放在舌下，化得慢。那一夜你没睡，一直在数自己的呼吸。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2_ext_dan_three');
          log(s, 'deed', '一炉三颗丹，你交了两颗，留下最小的那颗。');
        },
      },
      {
        t: '三颗都交（−1 年）',
        res: '管事数了三遍，抬头看你。他多记了一笔功，说下次还让你炼。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 6);
          mark(s, 'a2_ext_dan_threeb');
          log(s, 'deed', '一炉三颗丹，你一颗没留，全交了上去。');
        },
      },
      {
        t: '留两颗，交一颗',
        res: '管事没数，收了就走。你把第二颗藏在枕下，夜里摸了两回。',
        fx: (s) => {
          addLingshi(s, 2);
          ensure(s).karma += 1;
          mark(s, 'a2_ext_dan_threec');
          log(s, 'omen', '一炉三颗丹，你只交了一颗。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_dan_dregs',
    once: true,
    scenes: ['alchemy'],
    kicker: '第二幕 · 药渣',
    ageMin: 26,
    ageMax: 48,
    title: '坡上的药渣',
    body: '煎过的药渣倒在坡上，堆了一小片。山下的鸡来刨，刨出一味还能用的根。看火的说药渣里有东西，可也有人靠这个过冬。坡上的土是黑的，踩上去发滑。',
    opts: [
      {
        t: '把药渣埋了（−1 年）',
        res: '你挖了坑，埋到土层下。第二年那一片草长得比别处高。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2_ext_dan_dregs');
          log(s, 'deed', '坡上倒着的药渣，你挖坑埋了。');
        },
      },
      {
        t: '挑出能用的送回丹房',
        res: '挑出小半筐，管事看了一眼，说这些不值钱，让你自己收着。',
        fx: (s) => {
          gainMerit(s, 2);
          addLingshi(s, 2);
          mark(s, 'a2_ext_dan_dregsb');
          log(s, 'deed', '你从药渣里挑出还能用的，送回了丹房。');
        },
      },
      {
        t: '由鸡刨',
        res: '鸡把药渣刨散，坡上到处都是。有人踩着走，鞋底带了药味。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2_ext_dan_dregsc');
          log(s, 'omen', '坡上的药渣你没管，被鸡刨散了。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_fu_damp',
    once: true,
    scenes: ['library'],
    kicker: '第二幕 · 受潮',
    ageMin: 26,
    ageMax: 48,
    title: '一叠卷边的纸',
    body: '库房角落一叠符纸受了潮，边角卷起来，一碰就破。管库的说这些本来要烧掉，可朱砂是好的。他把纸推给你，说随你处置。纸堆上压着一块缺角的砚台。',
    opts: [
      {
        t: '一张张烘干（−1 年）',
        res: '你在灶边烘了一夜，纸还是卷。最后能用的只剩七张，都画得歪。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2_ext_fu_damp');
          log(s, 'deed', '受潮的一叠符纸，你在灶边烘了一夜。');
        },
      },
      {
        t: '烧纸，朱砂留下',
        res: '纸烧起来是绿的。朱砂刮下来小半碗，管库的没说什么。',
        fx: (s) => {
          gainMerit(s, 2);
          addLingshi(s, 2);
          mark(s, 'a2_ext_fu_dampb');
          log(s, 'deed', '受潮的符纸你烧了，把朱砂刮下来留着。');
        },
      },
      {
        t: '整叠扔了',
        res: '纸扔进灶膛，火光跳了一下。管库的把空出来的位置扫干净。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2_ext_fu_dampc');
          log(s, 'omen', '受潮的一叠符纸，你整叠扔了。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_fu_miss',
    once: true,
    scenes: ['plaza'],
    kicker: '第二幕 · 画符',
    ageMin: 28,
    ageMax: 50,
    title: '最后一笔抖了',
    body: '画符画到第七张，最后一笔抖了，符废了。卖符的人说这一笔要一气到底，断了就得重来。他把废符折起来，塞进自己的袖子。摊上的笔画了三十年，纸边磨圆了。桌角的笔洗里积着一层黑墨，水面浮着两片剪剩的符角，他指甲缝里都是黄。他把袖子里的废符按了按，怕风把纸角吹出来。',
    opts: [
      {
        t: '再来一张（−1 年）',
        res: '你画到第二十张才成。成的那张压在石下，风一吹，纸角自己抬。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2_ext_fu_miss');
          log(s, 'deed', '画废了六张符，第七张你才画成。');
        },
      },
      {
        t: '问他废符怎么处理',
        res: '他说烧了，不然会有人捡去贴。他当你的面把废符点着了。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2_ext_fu_missb');
          log(s, 'deed', '你问了卖符的人，废符怎么处理。');
        },
      },
      {
        t: '把废符要来自己烧（−1 年）',
        res: '火苗卷起来，纸上那一笔先黑。你盯着看，看到只剩灰。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          mark(s, 'a2_ext_fu_missc');
          log(s, 'deed', '你把画废的符要来，自己烧了。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_fu_lend',
    once: true,
    scenes: ['gate'],
    kicker: '第二幕 · 借符',
    ageMin: 30,
    ageMax: 52,
    title: '你只剩两张',
    body: '一个外门弟子来借符，说下山一趟，怕路上有事。他手上有一层新茧，是握锄头握出来的。你的符只剩两张，一张是护身的。他站在门口，没好意思进来。',
    opts: [
      {
        t: '把护身那张给他（−1 年）',
        res: '他揣进怀里，走的时候回头拱了拱手。半个月后回来，符没舍得用。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          mark(s, 'a2_ext_fu_lend');
          log(s, 'deed', '你把自己护身的那张符借给了外门弟子。');
        },
      },
      {
        t: '给他另一张（−1 年）',
        res: '那张是引火的。他拿在手里看了半天，说这个也能壮胆。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 2);
          mark(s, 'a2_ext_fu_lendb');
          log(s, 'deed', '外门弟子来借符，你给了他一张引火的。');
        },
      },
      {
        t: '说符不借',
        res: '他点头，说没事，他自己走一趟。他下山那天，你送到门口。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2_ext_fu_lendc');
          log(s, 'omen', '外门弟子来借符，你说不借。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_zhen_eye',
    once: true,
    scenes: ['tribulation'],
    kicker: '第二幕 · 台基',
    ageMin: 32,
    ageMax: 52,
    title: '雷打歪的铜钉',
    body: '渡劫台基座下埋着一圈镇雷阵，阵脚上的铜钉被雷打歪了两枚。守台老人说歪就歪了，反正上台的人不看脚下。台面上有一层擦不掉的黑，是历年留下的。铜钉帽上留着雷劈出的白斑，旁边的石缝里嵌着半片碎瓦，老人鞋尖踢了踢土。他弯腰看了看钉眼，又把烟杆在鞋底磕了两下。',
    opts: [
      {
        t: '把铜钉敲正（−1 年）',
        res: '钉子进石三分，敲一下响一下。老人蹲在旁边数，数到第九下停了。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 4);
          mark(s, 'a2_ext_zhen_eye');
          log(s, 'deed', '渡劫台基座下被雷打歪的铜钉，你敲正了。');
        },
      },
      {
        t: '问他这阵还管不管用',
        res: '他说管用。管用的东西不响，响的时候已经晚了。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 2);
          mark(s, 'a2_ext_zhen_eyeb');
          log(s, 'deed', '你问了守台老人，台基下的镇雷阵还管不管用。');
        },
      },
      {
        t: '不管，那是台上的事',
        res: '第二年台上多了一道新痕，从台心一直划到边缘。',
        fx: (s) => {
          ensure(s).karma += 1;
          gainMerit(s, 1);
          mark(s, 'a2_ext_zhen_eyec');
          log(s, 'omen', '台基下的铜钉歪着，你没管。');
        },
      },
    ],
  },
  {
    id: 'a2_ext_zhen_flag',
    once: true,
    scenes: ['sword'],
    kicker: '第二幕 · 阵旗',
    ageMin: 30,
    ageMax: 52,
    title: '少一面旗',
    body: '剑冢外的阵旗少了一面，剩下三面在风里翻。管阵的说四面就够，少一面阵还成，只是撑不过雨。旗子是粗布，边上缝着符。旗杆插在石缝里，底下垫着碎瓦。',
    opts: [
      {
        t: '照样子缝一面（−1 年）',
        res: '布是你旧袍子剪的，符是照着描的。缝上去之后阵没响，也没塌。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 4);
          mark(s, 'a2_ext_zhen_flag');
          log(s, 'deed', '少的那面阵旗，你照样子缝了一面补上。');
        },
      },
      {
        t: '去库房领一面（−1 年）',
        res: '库房翻了半天，找出三面旧的，没有一样的。你挑了一面颜色最近的。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          mark(s, 'a2_ext_zhen_flagb');
          log(s, 'deed', '阵旗少了一面，你去库房领了一面补上。');
        },
      },
      {
        t: '等下雨了再说',
        res: '那年秋天雨多。雨后三面旗都湿透，阵眼里的朱砂淡了一层。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2_ext_zhen_flagc');
          log(s, 'omen', '阵旗少一面，你说等雨过了再说。');
        },
      },
    ],
  },
];
