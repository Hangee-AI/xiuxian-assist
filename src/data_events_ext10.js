/* 灵墟 · 事件卡扩展包 10（协作者内容区：E-12 暮年/渡劫/后山补密 +20 · 60–80 岁 · map/realm/tribulation/forest）
 * 第一版：先交样板 10 张，标「第一版待反馈」，等 lead 回执后放量到 20 张；lead 只做接线，勿动 data_act2.js / data_early.js / data_mid.js 等已有文件。
 *
 * 写法照搬 src/data_events_ext6.js / src/data_events_ext9.js：在数组里写卡，字段只用既有字段：
 *   { id: 'e12_<slug>', once: true, scenes: ['map'|'realm'|'tribulation'|'forest'], ageMin, ageMax, kicker: '第五幕 · 小标题', title, body, opts: [{ t, res, fx }] }
 * id 前缀按 DISPATCH_W4_ROUND3 §4：普通池用 e12_（仅中段 26–55 岁口才用 a2e 并注明；<20 岁按 a2* 早段写）。
 * 题材：旧账上门 / 交代后事 / 最后一件小事；不复用 E-08（a2e6_*）与 E-11（a2e9_*）已占的桥段。
 * 硬性：每张卡必须有代价/取舍；数值克制（功德 <=8、悟 <=2、业力 ±1、灵石 ±2~4、寿元 −1 极少）；log kind 只用 deed/omen/bond/evil；不新增 NPC/物品/系统字段；who/好感只用 PEOPLE 现有 id。
 * 已由 src/life.js 并入 EVENTS 池，写入即生效。规范见 docs/handoff/TASKS_WAVE4.md §3.2 与 DISPATCH_W4_ROUND3.md §4。
 * 自检：node --check src/data_events_ext10.js；node scripts/validate-content.mjs；node scripts/sim-events.mjs 40。
 */
import { ensure, spend, spendLingshi, gainMerit, addFavor } from './life.js';

const log = (s, kind, text) => {
  const e = ensure(s);
  e.chronicle.push({ year: e.year, kind, text });
};
const mark = (s, k) => {
  ensure(s).story.flags[k] = ensure(s).year;
};

export const EVENTS_EXT10 = [
  {
    id: 'e12_map_medicine_roller',
    once: true,
    scenes: ['map'],
    kicker: '第五幕 · 镇口',
    ageMin: 62,
    ageMax: 80,
    title: '铜药碾',
    body: '镇口有个妇人抱着布包等你，说是问一句话。包打开是一副铜药碾，碾槽缺了一角，槽底积着黑药末。她说公公上月没了，临走提过，三十年前有一副碾子押在你这里，抵三副药钱。她不是来讨的，只问还在不在。',
    opts: [
      {
        t: '回家取碾子还她（−1 年）',
        res: '碾子压在药柜底下，你拿布擦了两遍，槽里的药末擦不掉。她接过去抱在怀里，说公公要是早两年想起来就好了。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'e12_medicine_roller_back');
          log(s, 'deed', '镇口妇人带来公公的遗言，你把压在药柜底下的铜药碾还了。');
        },
      },
      {
        t: '折成灵石给她（灵石 −3）',
        cond: (s) => ensure(s).lingshi >= 3,
        res: '你数了三块灵石放在她手里。她把布包收回去，说碾子是公公的东西，卖不上这个价。走前问了你姓什么。',
        fx: (s) => {
          spendLingshi(s, 3);
          gainMerit(s, 2);
          log(s, 'deed', '有人来问三十年前押着的铜药碾，你折了三块灵石给她。');
        },
      },
      {
        t: '说碾子早丢了',
        res: '她点点头，把布包重新系好，说那就当没寄过。她走得很慢，包里的碾子碰着，响了一声。',
        fx: (s) => {
          ensure(s).karma += 1;
          log(s, 'evil', '有人来问三十年前押在你这里的铜药碾，你说早丢了。');
        },
      },
    ],
  },
  {
    id: 'e12_map_last_horse',
    once: true,
    scenes: ['map'],
    kicker: '第五幕 · 驿站',
    ageMin: 60,
    ageMax: 76,
    title: '最后一班马',
    body: '驿站裁马，只剩一匹老青马要跑完这趟。马夫蹲在槽边，手里捏着四枚掌钉，钉帽都磨圆了。他右手抖，钉子对不准蹄上的孔，抬头问你有没有空。槽里的草料剩一半，马没吃。',
    opts: [
      {
        t: '蹲下替他扶住马蹄（−1 年）',
        res: '你抱住马腿，他一枚一枚往里敲。敲到第三枚，马尥了一下，蹄子擦过你手背。掌钉完，他往马脖子上拍了两下。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          log(s, 'deed', '驿站裁马，你替手抖的马夫扶住马蹄，钉完最后一副掌。');
        },
      },
      {
        t: '去铁匠铺买一副新掌（灵石 −3）',
        cond: (s) => ensure(s).lingshi >= 3,
        res: '新掌是现成的，尺寸差半分，套上去要锉。铁匠收了钱，多给六枚钉。马夫把旧的四枚收进兜里，没扔。',
        fx: (s) => {
          spendLingshi(s, 3);
          gainMerit(s, 2);
          log(s, 'deed', '你给驿站的老青马买了一副新掌，旧的掌钉马夫收了起来。');
        },
      },
      {
        t: '说你钉不动了，让他找别人',
        res: '他没再问，自己接着敲。第一枚就砸偏，钉子弯在石板上。你把弯钉捡起来放在槽沿，走了。',
        fx: (s) => {
          ensure(s).karma += 1;
          log(s, 'omen', '驿站马夫请你帮忙钉掌，你说自己钉不动。');
        },
      },
    ],
  },
  {
    id: 'e12_map_sealed_jar',
    once: true,
    scenes: ['map'],
    kicker: '第五幕 · 酒铺',
    ageMin: 62,
    ageMax: 80,
    title: '地窖里那坛',
    body: '镇上酒铺要盘出去，掌柜的儿子清地窖，最里头有一坛酒，坛口封着红纸，纸上写着你的名字和一个年份。他说这坛不卖，是他爹留的话，等人回来再开。他爹去年冬天没了。',
    opts: [
      {
        t: '把坛子抱回去（−1 年）',
        res: '坛子比看着重。你抱回家放在桌下，没开。过了几个月，封口的红纸自己裂了一道，酒气渗出来，满屋都是。',
        fx: (s) => {
          spend(s, 1);
          mark(s, 'e12_sealed_jar_home');
          log(s, 'omen', '酒铺盘出去，你把地窖里写着自己名字的那坛酒抱回了家，没开。');
        },
      },
      {
        t: '让他打开，分两碗（灵石 −2）',
        cond: (s) => ensure(s).lingshi >= 2,
        res: '他从柜上拿了两只粗碗，泥封一敲就碎。酒有点酸，底下沉着一层絮。他喝一口，说跟他爹讲的不一样。你把剩下的半碗喝完。',
        fx: (s) => {
          spendLingshi(s, 2);
          gainMerit(s, 2);
          log(s, 'bond', '酒铺清窖，你和掌柜的儿子把写着你名字的那坛酒开了，分了两碗。');
        },
      },
      {
        t: '留下灵石，让他转给新东家（灵石 −4）',
        cond: (s) => ensure(s).lingshi >= 4,
        res: '你留了四块灵石和一张字条，让他把坛子搬到客栈。第二年你再路过，客栈换了三任伙计，坛子不知被谁开了封。',
        fx: (s) => {
          spendLingshi(s, 4);
          log(s, 'omen', '你留了四块灵石，托人把地窖里那坛酒搬到客栈，第二年坛子已被开了封。');
        },
      },
    ],
  },
  {
    id: 'e12_map_twelfth_key',
    once: true,
    scenes: ['map'],
    kicker: '第五幕 · 义庄',
    ageMin: 64,
    ageMax: 80,
    title: '答不上来的那把',
    body: '你替镇上义庄管了三十年钥匙。新来的后生接手，十七把钥匙摊在桌上，红绳断过两回。他一把一把问开哪扇门，问到第十二把，你答不上来。那把比别的短，铜面发黑。',
    opts: [
      {
        t: '带他一把一把去开（−1 年）',
        res: '第十二把开的是后院一间小屋，里头堆着没写名字的牌位，落了厚灰。你站在门口没进去。后生把门重新锁上，钥匙串上多系了一道红绳。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'e12_twelfth_key_opened');
          log(s, 'deed', '义庄交钥匙，你带后生开了后院那间堆着无名牌位的小屋。');
        },
      },
      {
        t: '把那把没用的熔了（灵石 −2）',
        cond: (s) => ensure(s).lingshi >= 2,
        res: '铜匠收了钥匙，熔成一枚小铜钱。你把它穿回原来的红绳，还给后生。他问这算什么，你说算个记号。',
        fx: (s) => {
          spendLingshi(s, 2);
          log(s, 'omen', '义庄那串钥匙里有一把没人认得的，你拿去找铜匠熔成了一枚铜钱。');
        },
      },
      {
        t: '什么都不说，把钥匙串交出去',
        res: '后生自己拿钥匙去试，试到第十二把，门开了。他回头看你，你已经走到巷口。第二天有人来问那间屋是谁的，你说不知道。',
        fx: (s) => {
          ensure(s).karma += 1;
          log(s, 'omen', '义庄交钥匙，你没说第十二把开哪扇门，后来有人问起，你说不知道。');
        },
      },
    ],
  },
  {
    id: 'e12_realm_bell_return',
    once: true,
    scenes: ['realm'],
    kicker: '第五幕 · 秘境石室',
    ageMin: 62,
    ageMax: 80,
    title: '铃舌锈住了',
    body: '你年轻时从秘境一间石室里拿走一只铜铃，说下回还。铃在箱底压了三十多年，铃舌锈住，摇不响。这回你把它带来，石室门口多了一只香炉，里头供着块没写字的木牌，不是原来的样子了。',
    opts: [
      {
        t: '把铃放回石台上（−1 年）',
        res: '石台还在，蒙了一层灰。你把铃放上去，位置偏了半寸，又挪正。香炉里的灰是新的，没人来问你是谁。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          mark(s, 'e12_bell_back');
          log(s, 'deed', '你把年轻时从秘境石室拿走的铜铃送了回去，放回原来的石台上。');
        },
      },
      {
        t: '交给守石室的人（灵石 −2）',
        cond: (s) => ensure(s).lingshi >= 2,
        res: '守石室的是个哑巴，接了铃摇两下，不响。他找一片铜垫在铃舌底下，再摇，响了一声。你把两块灵石压在香炉底下。',
        fx: (s) => {
          spendLingshi(s, 2);
          gainMerit(s, 2);
          log(s, 'bond', '你把带走的铜铃交给守石室的人，他垫了片铜，铃响了一声。');
        },
      },
      {
        t: '又带回去',
        res: '你把铃重新包进布，塞回箱子。铃舌还是锈着，后来你再没打开过那个箱子。',
        fx: (s) => {
          ensure(s).karma += 1;
          log(s, 'evil', '你年轻时从秘境石室拿走的铜铃，带去了又带回来。');
        },
      },
    ],
  },
  {
    id: 'e12_realm_sapling',
    once: true,
    scenes: ['realm'],
    kicker: '第五幕 · 秘境石阶',
    ageMin: 60,
    ageMax: 78,
    title: '石缝里的那棵',
    body: '秘境石阶拐角，石缝里长着一棵矮松，不到膝盖高，针叶发黄。你三十年前把喝完的药渣倒在那里，它就长起来了。这回进来，姜蘅蹲在旁边看，说这地方晒不着太阳，活不过明年。',
    opts: [
      {
        t: '让她挖回去栽（灵石 −2）',
        cond: (s) => ensure(s).lingshi >= 2,
        res: '她连石缝边的一捧土一起起了，用油纸包住根。说灵植圃里有个背阴的角落，能活。你替她付了车钱，两块灵石。',
        fx: (s) => {
          spendLingshi(s, 2);
          addFavor(s, 'herb_keeper', 8);
          log(s, 'bond', '秘境石缝里的矮松活不过明年，你出两块灵石让姜蘅挖回去栽。');
        },
      },
      {
        t: '求管事准你挪一块条石（−1 年）',
        res: '你说了半天，才准动一块。石头撬起来，底下的根已经扎进土里两尺。松留下了，石阶缺一角，进出的人要跨一步。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'herb_keeper', 4);
          gainMerit(s, 2);
          log(s, 'deed', '你求管事挪开秘境石阶的一块条石，让石缝里的矮松见了光。');
        },
      },
      {
        t: '让它自己长',
        res: '姜蘅没再劝，把带来的小铲收回包里。第二年你再进来，石缝里只剩几根枯针，风一吹就散了。',
        fx: (s) => {
          addFavor(s, 'herb_keeper', -5);
          log(s, 'omen', '姜蘅说石缝里的矮松活不过明年，你没管，第二年只剩枯针。');
        },
      },
    ],
  },
  {
    id: 'e12_trib_tile_debt',
    once: true,
    scenes: ['tribulation'],
    kicker: '第五幕 · 台下',
    ageMin: 60,
    ageMax: 80,
    title: '三片瓦',
    body: '渡劫台东边的坡下有户人家，老妇人坐在门口，脚边摆着三片碎瓦，青灰色，断口还新。她说上回台上落雷，把她家屋顶砸了个洞，雨下了三天，灶台泡塌半边。她不认得你，只认得你袖口那道雷纹。',
    opts: [
      {
        t: '赔钱，再上房补瓦（灵石 −4，−1 年）',
        cond: (s) => ensure(s).lingshi >= 4,
        res: '你数了四块灵石，又借梯子上房。瓦是旧瓦，配不上色，补上去像一块补丁。她在底下扶着梯子，说够了够了。',
        fx: (s) => {
          spendLingshi(s, 4);
          spend(s, 1);
          gainMerit(s, 6);
          mark(s, 'e12_tile_patched');
          log(s, 'deed', '渡劫台的雷砸坏了坡下人家的屋顶，你赔了灵石，又上房补瓦。');
        },
      },
      {
        t: '只赔钱（灵石 −3）',
        cond: (s) => ensure(s).lingshi >= 3,
        res: '她把三块灵石收进围裙口袋，说够了。你走时她还在门口坐着，碎瓦没扫，那片补丁一样的屋顶在坡下看得见。',
        fx: (s) => {
          spendLingshi(s, 3);
          gainMerit(s, 2);
          log(s, 'deed', '渡劫台的雷砸坏了坡下人家的屋顶，你赔了三块灵石。');
        },
      },
      {
        t: '说雷不是你能管的',
        res: '她把碎瓦一片一片捡起来，摞在门槛边。你没再说话。第二年那户人家搬走了，屋顶的洞拿草席盖着。',
        fx: (s) => {
          ensure(s).karma += 1;
          log(s, 'evil', '渡劫台的雷砸坏了坡下人家的屋顶，你说雷不是你能管的。');
        },
      },
    ],
  },
  {
    id: 'e12_trib_boots',
    once: true,
    scenes: ['tribulation'],
    kicker: '第五幕 · 台后',
    ageMin: 62,
    ageMax: 80,
    title: '台上那双靴',
    body: '台后杂物间的门开了，接班的年轻人翻出一双旧靴，靴底补过三回，鞋帮裂了一道口，里头塞着干草。他说上一任守台的临走交代过，这双靴留给一个还会上台的人，没说是谁。这个月的排期上有你的名字。',
    opts: [
      {
        t: '穿上它上台（−1 年）',
        res: '靴子大了一指，你把干草掏出一半，重新塞紧。上台那天台阶上有霜，靴底旧，踩上去没滑。下来后你把靴子脱了，放回杂物间。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          log(s, 'deed', '台后杂物间里有一双前任守台人留下的旧靴，你穿着它上了渡劫台。');
        },
      },
      {
        t: '把靴子带回去（灵石 −2）',
        cond: (s) => ensure(s).lingshi >= 2,
        res: '年轻人说得问管事的。你塞了两块灵石，把靴子包进包袱。走到山门才想起，自己并没有下一位要留的人了。',
        fx: (s) => {
          spendLingshi(s, 2);
          log(s, 'omen', '你把台后那双旧靴买下来带走，走到山门才想起没有可留的人。');
        },
      },
      {
        t: '让他烧给前任（灵石 −2）',
        cond: (s) => ensure(s).lingshi >= 2,
        res: '年轻人抱走靴子，说纸钱不够，你又添了两块灵石的。火在孤峰下烧起来，靴底那股胶味很冲，烧了很久才散。',
        fx: (s) => {
          spendLingshi(s, 2);
          gainMerit(s, 3);
          log(s, 'omen', '你把台后那双旧靴交给年轻人，添了纸钱，在孤峰下烧给了前任守台人。');
        },
      },
    ],
  },
  {
    id: 'e12_forest_saw_in_tree',
    once: true,
    scenes: ['forest'],
    kicker: '第五幕 · 林道',
    ageMin: 60,
    ageMax: 80,
    title: '长进树里的锯',
    body: '林道边那棵老槐树上嵌着一把锯，锯柄缠的布条烂成了絮。锯是你三十多年前借给伐木人的，人后来死在山外，锯没人来取。树一年年长，锯条吃进树身，只剩半截露在外面。',
    opts: [
      {
        t: '把露在外面的锯条锉断（−1 年）',
        res: '你借了把锉刀，蹲在树下磨了半天。锯条断下来时，树身淌出一线汁水。你把断锯带走，剩下的留在树里。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 2);
          log(s, 'deed', '林道老槐树里嵌着三十年前借出的锯，你把露在外面的半截锉断了。');
        },
      },
      {
        t: '雇守林人砍树取锯（灵石 −2）',
        cond: (s) => ensure(s).lingshi >= 2,
        res: '两个人斧锯并用，树倒了，锯取出来，锯齿全崩了。守林人把树截成柴，说树心已经空了一半。',
        fx: (s) => {
          spendLingshi(s, 2);
          ensure(s).karma += 1;
          log(s, 'omen', '为了取出长进树里的旧锯，你雇人砍了林道边那棵老槐。');
        },
      },
      {
        t: '不取，让锯留在里头',
        res: '你摸了摸锯柄上的布条，收回手。第二年那截锯条又短了一指，布条没了。',
        fx: (s) => {
          log(s, 'omen', '林道老槐树里嵌着三十年前借出的锯，你摸了摸布条，没取。');
        },
      },
    ],
  },
  {
    id: 'e12_forest_spring_promise',
    once: true,
    scenes: ['forest'],
    kicker: '第五幕 · 林口',
    ageMin: 60,
    ageMax: 78,
    title: '答应过的泉水',
    body: '盲厨子托人带话，请你到林口去一趟。他坐在石头上，膝上放着一只空陶壶，说他六十岁那年听你说过，林子深处有眼泉，冬天冒热气。他那时说想去听一回，你答应了，后来一直没去。他现在走不动了。',
    opts: [
      {
        t: '背他进去（−1 年）',
        res: '他比看着轻。走了半个时辰到泉边，他让你把壶灌满，自己蹲下去用手摸水面。摸到热气，他笑了一声，说跟灶上的蒸笼一个味。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'w_09', 12);
          gainMerit(s, 3);
          mark(s, 'e12_spring_taken');
          log(s, 'bond', '你背盲厨子进林，让他摸到了那眼冬天冒热气的泉。');
        },
      },
      {
        t: '灌一壶让驴车捎回去（灵石 −2）',
        cond: (s) => ensure(s).lingshi >= 2,
        res: '你灌了壶，托驿站的驴车捎回去。他后来捎话，说水凉了，味还在。壶他没还。',
        fx: (s) => {
          spendLingshi(s, 2);
          addFavor(s, 'w_09', 6);
          log(s, 'bond', '你灌了一壶林中的泉水，托驴车捎给走不动的盲厨子。');
        },
      },
      {
        t: '说路塌了，进不去',
        res: '他哦了一声，把壶盖按紧。你送他回去，路上他没再说话。那只陶壶后来摆在他灶台上，一直是空的。',
        fx: (s) => {
          addFavor(s, 'w_09', -8);
          ensure(s).karma += 1;
          log(s, 'evil', '盲厨子想听林中的泉水，你说路塌了，没带他去。');
        },
      },
    ],
  },
];
