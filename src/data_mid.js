/* ===== 中后期：六十岁以后的事 =====
 * ------------------------------------------------------------
 * 十八到二十四岁有"早年小事"，四十岁前后有主线与人物链，
 * 可从六十二岁往上——筑基的一百多年，金丹的三百年——几乎是空的：
 * 手写卡的年纪上限卡在六十四，剩下的只靠大比、历练、秘境轮转。
 * 这一层补的正是那段空白。
 *
 * 三个原则：
 *   一、这个年纪该撞上的事，是"位置"和"账"：位置变了、账变长了、
 *      同辈一个个不在了。修得再久，人还是人。
 *   二、代价写在脸上。每一张都要有一个真的付出或真的损失，
 *      不做"不做也没事"的空选项。
 *   三、不碰主线。主线十六岁到五十六岁已经走完；这里只写主线之后
 *      一个修士的日常与结算。
 */
import { ensure, bond, gainMerit, hasItem, takeItem, addItem, addLingshi, spend, yearsLeft } from './life.js';

const log = (s, kind, text) => {
  const l = ensure(s);
  l.chronicle.push({ year: l.year, kind, text });
};
const addWu = (s, n, why) => {
  ensure(s).wu += n;
  if (why) log(s, 'deed', why);
};
const karma = (s, n) => {
  const l = ensure(s);
  l.karma = Math.max(0, (l.karma || 0) + n);
};
const mark = (s, k) => {
  const l = ensure(s);
  l.story.flags[k] = l.year;
};
const seen = (s, k) => !!ensure(s).story.flags[k];

/* 一张卡的条件里常要问的：这个年纪该到了吗 */
const at = (s, lo, hi) => {
  const y = ensure(s).year;
  return y >= lo && (!hi || y <= hi);
};

export const MID = [
  /* ================= 筑基：六十二岁到两百岁 ================= */
  {
    id: 'mid_count',
    scenes: ['gate', 'plaza', 'library'],
    ageMin: 60,
    title: '栏里添了一行',
    body:
      '丹房的账本上，你名字后面多了一栏：寿。\n' +
      '栏里写着六十。前面还有很多空栏，是留给以后填的——\n' +
      '你数了数，剩下的空栏还有一百四十个。',
    opts: [
      {
        t: '闭一年关（折寿 1 年）',
        cond: (s) => yearsLeft(s) > 4,
        res: '你在洞里坐了一年。出来的时候，栏里那行字没变短。',
        fx: (s) => {
          addWu(s, 1, '你闭了一年关。什么也没多，什么也没少。');
          spend(s, 1, true);
        },
      },
      {
        t: '照旧过日子',
        res: '你照旧上值、采药、吃饭。日子比栏里那行字实在。',
        fx: (s) => {
          gainMerit(s, 4);
          log(s, 'deed', '六十岁这天，你照旧过日子。');
        },
      },
      {
        t: '去问守台老人',
        cond: (s) => at(s, 60, 120),
        res: '老人蹲在纸堆边，没有抬头。「你问晚了，」他说，「该问的人，二十年前就问了。」',
        fx: (s) => {
          addWu(s, 1, '你去问守台老人怎么活长些。他没有正面回答。');
          mark(s, 'mid_asked_oldman');
          bond(s, 'laozu', 1);
        },
      },
    ],
  },
  {
    id: 'mid_grave',
    scenes: ['gate', 'map', 'plaza'],
    ageMin: 64,
    title: '新坟',
    body:
      '碑立在山门外第三排，字是新的。\n' +
      '刻的是和你同年入门的那个人——他没筑基，去年冬天走的。\n' +
      '碑上还留着他二十岁时的身高，刻碑的人按旧册子量的。',
    opts: [
      {
        t: '去上炷香',
        res: '你蹲下来，把香插进土里。没有人跟你说话。',
        fx: (s) => {
          gainMerit(s, 3);
          bond(s, 'shen', 1);
          log(s, 'bond', '你去给同门上了香。碑上刻的身高是旧的。');
        },
      },
      {
        t: '转身回去',
        res: '你走的时候没有回头。走出很远，才发现自己一直捏着手。',
        fx: (s) => {
          karma(s, 1);
          log(s, 'evil', '同门的碑你看了一眼，没去上香。');
        },
      },
    ],
  },
  {
    id: 'mid_shishu',
    scenes: ['gate', 'plaza', 'alchemy'],
    ageMin: 62,
    title: '师叔',
    body:
      '一个小辈在丹房门口给你行礼，叫的是「师叔」。\n' +
      '他叫得出你的名字，也叫得出你师父的名字。\n' +
      '你师父是三十年前走的，他居然也知道。',
    opts: [
      {
        t: '应下这一声',
        res: '他很高兴，走的时候又行了礼。你在原地站了一会儿。',
        fx: (s) => {
          addWu(s, 1, '有个小辈叫你师叔。你应了。');
          bond(s, 'xiao', 1);
        },
      },
      {
        t: '不应',
        res: '「别叫师叔，」你说，「我入门晚。」他愣了一下，还是改了口。',
        fx: (s) => {
          gainMerit(s, 3);
          log(s, 'deed', '有个小辈叫你师叔，你没应。');
        },
      },
    ],
  },
  {
    id: 'mid_new_head',
    scenes: ['gate', 'plaza', 'sword'],
    ageMin: 70,
    ageMax: 200,
    title: '新掌门',
    body:
      '掌门换了。旧的那个坐化在冬天，新的是你看着长大的那一辈。\n' +
      '第一天议事，他叫的是「各位师兄」。\n' +
      '旧规里有一条"结丹者不再听差"，新掌门没提。',
    opts: [
      {
        t: '提一句旧规',
        res: '议事散了，没人接话。第二天，差事还是派到了你头上。',
        fx: (s) => {
          karma(s, 1);
          gainMerit(s, 3);
          log(s, 'evil', '新掌门没提旧规。你提了，没人接话。');
        },
      },
      {
        t: '接下差事',
        res: '差事是替新掌门跑一趟山外。你走了一趟，回来了。',
        fx: (s) => {
          gainMerit(s, 5);
          addLingshi(s, 8);
          log(s, 'deed', '新掌门的第一件差事派给了你。你去了。');
        },
      },
    ],
  },
  {
    id: 'mid_dongfu',
    scenes: ['map', 'realm', 'forest'],
    ageMin: 66,
    ageMax: 200,
    title: '一块地',
    body:
      '后山有一块无主的山坳，掌事的说可以划给你：筑基修士可自开一处洞府。\n' +
      '他递来一支笔，笔尖蘸的是朱砂。\n' +
      '你在那支笔上停了一会儿——划下去，就是十年。',
    opts: [
      {
        t: '把笔放回去',
        res: '「留着吧，」掌事的说，「以后想划还能划。」他把笔收了回去。',
        fx: (s) => {
          addWu(s, 1, '你没有划下那块地。');
          log(s, 'deed', '有人要划一处洞府给你。你没接那支笔。');
        },
      },
      {
        t: '划（折寿 10 年）',
        cond: (s) => yearsLeft(s) > 32,
        res: '朱砂落在纸上，很红。往后十年，那块地算你的了。',
        fx: (s) => {
          spend(s, 10, true);
          addWu(s, 2, '你划下自己的山坳，十年归自己。');
          addLingshi(s, 40); // 划地那十年，宗门补了一笔安置的灵石
          mark(s, 'mid_dongfu');
          log(s, 'deed', '你在后山划了一处洞府。十年。');
        },
      },
    ],
  },
  {
    id: 'mid_ask_me',
    scenes: ['gate', 'plaza', 'map'],
    ageMin: 68,
    title: '来求你的人',
    body:
      '山门口来了个年轻人，说是你师父那一脉的。\n' +
      '他捧着一只木匣，说你师父当年欠过一样东西，师父临走前说过：\n' +
      '"若有人来讨，就说是他孙儿。"\n' +
      '匣子里是一枚玉。玉不值钱，是信物。',
    opts: [
      {
        t: '把玉给他',
        res: '他接过去，看了很久，然后给你磕了一个头。',
        fx: (s) => {
          takeItem(s, 'jade', 1);
          karma(s, -1);
          gainMerit(s, 3);
          log(s, 'bond', '你替师父把一枚玉还给了他的孙儿。');
        },
      },
      {
        t: '不认这门亲',
        res: '他把匣子合上，说打扰了。走出去很远，没有回头。',
        fx: (s) => {
          karma(s, 1);
          log(s, 'evil', '有人来讨师父欠下的东西。你不认这门亲。');
        },
      },
    ],
  },
  {
    id: 'mid_herb_sign',
    scenes: ['alchemy', 'forest', 'map'],
    ageMin: 66,
    ageMax: 200,
    title: '药圃的牌子',
    body:
      '药圃的规矩改了：外门弟子凭牌子采药，内门凭牌子，筑基凭牌子。\n' +
      '你手里没有牌子。管事的说，筑基修士可以自己种，种子另算。',
    opts: [
      {
        t: '自己去后山采（折寿 2 年）',
        cond: (s) => yearsLeft(s) > 8,
        res: '后山的雾比从前厚。你采到了一株，也被石头绊了一跤。',
        fx: (s) => {
          addItem(s, 'herb', 1);
          spend(s, 2, true);
          log(s, 'omen', '你去后山自己采药，摔了一跤。');
        },
      },
      {
        t: '领一袋种子（折寿 3 年）',
        cond: (s) => hasItem(s, 'herb', 2),
        res: '种子是两粒。你种下去，要三年才能收。',
        fx: (s) => {
          takeItem(s, 'herb', 2);
          spend(s, 3, true);
          mark(s, 'mid_seed');
          log(s, 'deed', '你领了两粒药种，种在自己那块地里。');
        },
      },
      {
        // 没药、也快没年数的人，前两个选项都会被滤掉。总得有一句话能接。
        t: '问问种子怎么算',
        res: '管事的说了半天，你听明白一件事：种子比药贵。',
        fx: (s) => {
          log(s, 'omen', '你去问过药圃的种子，最后没领。');
        },
      },
    ],
  },
  {
    id: 'mid_own_furnace',
    scenes: ['alchemy', 'library'],
    ageMin: 64,
    ageMax: 200,
    title: '你自己的炉子',
    body:
      '丹房后院有一口废炉，炉壁裂了，没人修。\n' +
      '老丹头说过：筑基了就能自己开炉，炸了也是自己的事。\n' +
      '这句话你记了二十年。',
    opts: [
      {
        t: '开一次炉',
        cond: (s) => hasItem(s, 'herb', 2),
        res: '炉子炸了半边。丹药成了，样子不好看。',
        fx: (s) => {
          takeItem(s, 'herb', 2);
          addItem(s, 'pill', 1);
          addWu(s, 1, '你用自己的炉子炼出了一炉丹。');
          log(s, 'deed', '你在后院那口废炉上炼出了第一炉自己的丹。');
        },
      },
      {
        t: '把炉子封上',
        res: '你用黄泥把裂口抹平，又搬了块石头压住。',
        fx: (s) => {
          gainMerit(s, 4);
          log(s, 'deed', '你把后院那口废炉封上了。');
        },
      },
    ],
  },
  {
    id: 'mid_young_ask',
    scenes: ['gate', 'plaza', 'library'],
    ageMin: 62,
    ageMax: 200,
    title: '小辈问你',
    body:
      '一个刚入门的小辈在石阶上拦住你，问：\n' +
      '"师叔，您当年是怎么熬过来的？"\n' +
      '你发现自己想不起来。不是忘了，是当年没有"熬"这个说法。',
    opts: [
      {
        t: '说几句',
        res: '你说了几句，说得都不太像自己的意思。他记下了。',
        fx: (s) => {
          addWu(s, 1, '你跟一个刚入门的小辈说了几句话。');
          bond(s, 'xiao', 1);
          log(s, 'bond', '有个小辈问你当年是怎么熬过来的。你说了几句。');
        },
      },
      {
        t: '说：熬不出来',
        res: '他愣了一下，点头走了。你看着他的背影，觉得自己说错了。',
        fx: (s) => {
          gainMerit(s, 4);
          log(s, 'deed', '有个小辈问你当年怎么熬过来的。你说熬不出来。');
        },
      },
    ],
  },
  {
    id: 'mid_last_friend',
    scenes: ['map', 'forest', 'gate'],
    ageMin: 90,
    ageMax: 200,
    title: '还剩一个',
    body:
      '旧人里只剩一个了。\n' +
      '你们是在山门口认识的，那年你十六，他十七。\n' +
      '今天他来找你，说他要走远路，走之前想跟你换一样东西。',
    opts: [
      {
        t: '换',
        res: '你们换了。换了以后谁也没提那东西是什么。',
        fx: (s) => {
          addItem(s, 'jade', 1);
          bond(s, 'qingwu', 2);
          mark(s, 'mid_swapped');
          log(s, 'bond', '你和最后一个旧人换了一样东西。谁也没说是什么。');
        },
      },
      {
        t: '不换',
        res: '他笑了一下，说好。走的时候他回头看了看你，像在记你的样子。',
        fx: (s) => {
          addWu(s, 1, '你没有和最后一个旧人换那样东西。');
          log(s, 'omen', '最后一个旧人要跟你换东西，你没换。');
        },
      },
    ],
  },
  {
    id: 'mid_own_grave',
    scenes: ['tribulation', 'gate'],
    ageMin: 100,
    ageMax: 200,
    title: '空着的那块',
    body:
      '山门外的坟地分了三排。前两排是立过碑的，第三排是空的——\n' +
      '那是给还没死、但知道自己快死的人留的。\n' +
      '你路过的时候，看见自己那块已经用石灰圈出了边。',
    opts: [
      {
        t: '看一眼就走',
        cond: (s) => yearsLeft(s) > 12,
        res: '你走开了。走出几百步，又回头看了一眼那块地。',
        fx: (s) => {
          gainMerit(s, 5);
          log(s, 'deed', '你看见了自己那块空着的坟地。你走开了。');
        },
      },
      {
        t: '在碑上刻个名（折寿 3 年）',
        cond: (s) => yearsLeft(s) > 10,
        res: '刻到一半石头崩了个角。你把名字刻在旁边，小一点。',
        fx: (s) => {
          spend(s, 3, true);
          karma(s, -1);
          addWu(s, 1, '你提前给自己留了块地，刻了名。');
          mark(s, 'mid_own_grave');
          log(s, 'omen', '你在自己那块坟地前刻了名字。');
        },
      },
      {
        // 只剩不到十年的人，前两个选项都会被条件滤掉。这张卡不能把他锁在原地：
        // 总得有一件不要年数、也不要命的事可做。
        t: '站着看一会儿',
        res: '你站了很久。风把石灰的边吹糊了一点。',
        fx: (s) => {
          gainMerit(s, 2);
          log(s, 'omen', '你站在自己那块空坟前看了一会儿。');
        },
      },
    ],
  },

  /* ================= 金丹：两百岁到五百岁 ================= */
  {
    id: 'mid_own_name',
    scenes: ['gate', 'plaza', 'map'],
    ageMin: 200,
    ageMax: 520,
    cond: (s) => ensure(s).realm >= 2,
    title: '立自己的名号',
    body:
      '你结丹了，金丹修士可以自立名号、收徒、开一处香火。\n' +
      '谱牒师送来一张纸，请你填一个号。\n' +
      '纸上只有一个空格子。',
    opts: [
      {
        t: '填上',
        res: '墨干得很快。谱牒师收走纸，说三日后会刻上碑。',
        fx: (s) => {
          gainMerit(s, 7);
          karma(s, 1);
          mark(s, 'mid_named');
          log(s, 'omen', '你在谱牒上填了自己的名号。');
        },
      },
      {
        t: '空着',
        res: '你把纸退了回去。谱牒师说，那就还按山门的名录记着。',
        fx: (s) => {
          addWu(s, 2, '你没有自立名号。');
          log(s, 'deed', '谱牒师要你填一个号，你把纸退了回去。');
        },
      },
    ],
  },
  {
    id: 'mid_ancestor',
    scenes: ['gate', 'plaza', 'sword'],
    ageMin: 240,
    ageMax: 520,
    cond: (s) => ensure(s).realm >= 2,
    title: '老祖',
    body:
      '山门外来了三十个弟子，行的是三跪九叩的大礼。\n' +
      '为首的说：请老祖受一拜。\n' +
      '他们的年纪加起来，可能比你还小。',
    opts: [
      {
        t: '不受',
        res: '你侧身避开了。为首的愣了愣，改口叫「前辈」。',
        fx: (s) => {
          karma(s, -1);
          addWu(s, 1, '你没有受那一拜。');
          log(s, 'deed', '后辈要拜你为老祖，你避开了。');
        },
      },
      {
        t: '受这一拜（折寿 5 年）',
        cond: (s) => yearsLeft(s) > 16,
        res: '你受了。三十个人起身的时候，动作很齐。',
        fx: (s) => {
          gainMerit(s, 6);
          spend(s, 5, true);
          bond(s, 'zhao', 1);
          log(s, 'omen', '三十个后辈拜你为老祖。你受了。');
        },
      },
    ],
  },
  {
    id: 'mid_disciple_other',
    scenes: ['sword', 'map', 'gate'],
    ageMin: 210,
    ageMax: 520,
    cond: (s) => ensure(s).realm >= 2,
    title: '他成了别人的师父',
    body:
      '你当年那个徒弟，去了别的山门，如今也收徒弟了。\n' +
      '他托人捎来一句话：那家的丹方比咱们的好。\n' +
      '捎话的人问你：回不回去看看？',
    opts: [
      {
        t: '去看他',
        res: '他出来迎你，行的是半礼——他是师父，你是旧师。',
        fx: (s) => {
          bond(s, 'peiqi', 2);
          addWu(s, 1, '你去看了一个已经成了别人师父的徒弟。');
          log(s, 'bond', '你去看了一个自己教出来的徒弟。他已经收徒了。');
        },
      },
      {
        t: '让他好好待着',
        res: '你让人回话说：不回，各自修行。',
        fx: (s) => {
          gainMerit(s, 6);
          log(s, 'deed', '你那个成了别人师父的徒弟捎话来。你没去看。');
        },
      },
    ],
  },
  {
    id: 'mid_leyard',
    scenes: ['map', 'realm', 'tribulation'],
    ageMin: 220,
    ageMax: 520,
    cond: (s) => ensure(s).realm >= 2,
    title: '哪一条灵脉',
    body:
      '宗门的灵脉要重分。三条：北坡水寒，南岭火旺，西谷平。\n' +
      '北坡出丹，南岭出器，西谷出什么都不出，但住着人。\n' +
      '掌事把图摊在桌上，等你说话——你是金丹，你说话算数。',
    opts: [
      {
        t: '选北坡',
        res: '你要了北坡。分完以后，别的峰上有人在背后说话。',
        fx: (s) => {
          gainMerit(s, 7);
          karma(s, 1);
          mark(s, 'mid_leyard_north');
          log(s, 'evil', '灵脉重分，你要了北坡。别的峰上有人不高兴。');
        },
      },
      {
        t: '选西谷',
        res: '西谷什么都不出。但住在那儿的人，还在。',
        fx: (s) => {
          karma(s, -2);
          gainMerit(s, 4);
          addLingshi(s, 30);
          mark(s, 'mid_leyard_west');
          log(s, 'bond', '灵脉重分，你要了什么都出不了的西谷。住在那儿的人还在。');
        },
      },
    ],
  },
  {
    id: 'mid_preach',
    scenes: ['plaza', 'gate', 'library'],
    ageMin: 230,
    ageMax: 520,
    cond: (s) => ensure(s).realm >= 2,
    title: '讲一次道',
    body:
      '山门外聚了三十几个散修，宗门让你去讲一次。\n' +
      '他们要听的不是道理，是能用的东西：怎么在灵气薄的地方待住，\n' +
      '怎么在寿元将尽的时候少受一点罪。',
    opts: [
      {
        t: '讲能用的',
        res: '你讲了半个时辰。散修们记了很多笔记。',
        fx: (s) => {
          addWu(s, 2, '你在山门外给三十几个散修讲了一次道。');
          bond(s, 'qingwu', 1);
          log(s, 'bond', '你在山门外讲了一次道。讲的都是能用上的。');
        },
      },
      {
        t: '讲自己的',
        res: '你讲了这一百年。讲到一半，台下有人哭了。',
        fx: (s) => {
          gainMerit(s, 7);
          log(s, 'omen', '你在山门外讲了自己这一百年。');
        },
      },
    ],
  },
  {
    id: 'mid_last_line',
    scenes: ['tribulation', 'library', 'gate'],
    ageMin: 260,
    ageMax: 520,
    cond: (s) => ensure(s).realm >= 2,
    title: '这一脉只剩你',
    body:
      '你这一脉的前辈全走完了。藏经阁里那一排牌子，最后一块也黑了。\n' +
      '管阁的说，你要不要把自己的也放上去——\n' +
      '"放上去，后人就知道这一脉还有一个人。"',
    opts: [
      {
        t: '放上去',
        res: '你把牌位放上去，它挨着最后那块黑的。',
        fx: (s) => {
          karma(s, -1);
          addWu(s, 1, '你在藏经阁放了自己的牌位。');
          mark(s, 'mid_tablet');
          log(s, 'bond', '你把自己的牌位放进了藏经阁。');
        },
      },
      {
        t: '不放',
        res: '「这一脉到我就断了，」你说，「断了干净。」',
        fx: (s) => {
          gainMerit(s, 6);
          log(s, 'deed', '管阁的问你放不放牌位。你说这一脉到你就断了。');
        },
      },
    ],
  },

  /* ================= 元婴：五百岁以后 ================= */
  {
    id: 'mid_shadow',
    scenes: ['realm', 'tribulation', 'forest'],
    ageMin: 500,
    title: '影子',
    body:
      '你在后山碰见了另一个自己。\n' +
      '他比你老一点，衣袍的样式是几十年前的。\n' +
      '他说：你走得太慢了，我替你走了一段。',
    opts: [
      {
        t: '留着',
        res: '你们轮流用这具身体。他去过的地方比你多。',
        fx: (s) => {
          addWu(s, 2, '你把另一个自己留了下来。');
          karma(s, 1);
          mark(s, 'mid_shadow');
          log(s, 'omen', '你把另一个自己留在了后山。');
        },
      },
      {
        t: '斩了（折寿 20 年）',
        cond: (s) => yearsLeft(s) > 60,
        res: '用了二十年。斩完以后，洞府里安静得让人心里发慌。',
        fx: (s) => {
          spend(s, 20, true);
          // 斩掉的是"另一个"，得的不是道行，是干净：一笔业洗掉，一块信物留下
          karma(s, -2);
          addWu(s, 1, '你斩了另一个自己。');
          addItem(s, 'jade', 1);
          mark(s, 'mid_shadow');
          log(s, 'evil', '你斩了另一个自己。用掉二十年。');
        },
      },
    ],
  },
  {
    id: 'mid_sit_cross',
    scenes: ['library', 'realm', 'tribulation'],
    ageMin: 520,
    title: '坐忘',
    body:
      '藏经阁最高一层有一卷《坐忘经》。\n' +
      '前人只坐了三十年，出来时头发全白，说不出话。\n' +
      '经卷上有人用朱笔写：莫坐超过三十年。',
    opts: [
      {
        t: '不坐',
        res: '你把经卷放回去，牌子上的灰又落回原样。',
        fx: (s) => {
          gainMerit(s, 8);
          log(s, 'deed', '《坐忘经》摊在桌上，你没有坐。');
        },
      },
      {
        t: '坐三十年（折寿 30 年，四成可能白坐）',
        cond: (s) => yearsLeft(s) > 90,
        res: '你坐满了三十年。出来那天，阁里的灯还亮着。',
        fx: (s) => {
          spend(s, 30, true);
          // 坐忘是一次赌：多数时候坐通了，偶尔坐成三十年白坐
          if (Math.random() < 0.6) {
            addWu(s, 5, '你坐了三十年忘。');
            log(s, 'omen', '你坐了三十年忘。出来时说不出话，但知道的东西不一样了。');
          } else {
            log(s, 'evil', '你坐了三十年忘。三十年，什么也没坐进去。');
          }
          mark(s, 'mid_sit_cross');
        },
      },
    ],
  },

  /* ================= 元婴：山门换到第三册 ================= */
  {
    id: 'mid_yuan_third',
    scenes: ['gate', 'plaza', 'library'],
    ageMin: 520,
    ageMax: 830,
    cond: (s) => ensure(s).realm >= 3,
    once: true,
    title: '第三册名册',
    body:
      '管册的人捧来一册新的名录，封皮上写着「三」。\n' +
      '前两册已经收进后山石室，认得那两册的人也没了。\n' +
      '他翻到最后一页，问你的名字该写在哪一栏。',
    opts: [
      {
        t: '写进「祖师」那一栏',
        res: '他写得很慢，写完把册子合上，朝你行了个礼。你受得起，也说不出什么。',
        fx: (s) => {
          gainMerit(s, 8);
          karma(s, 1);
          mark(s, 'mid_yuan_in');
          log(s, 'omen', '宗门第三册名册上，你的名字写进了祖师栏。');
        },
      },
      {
        t: '写回「弟子」那一栏',
        res: '他愣了愣，还是照写了。第二天，新掌门亲自来问，你是不是对山门有意见。',
        fx: (s) => {
          gainMerit(s, 5);
          mark(s, 'mid_yuan_out');
          log(s, 'deed', '第三册名册上，你仍写回弟子栏。');
        },
      },
    ],
  },
  {
    id: 'mid_yuan_dry',
    scenes: ['map', 'realm', 'tribulation'],
    ageMin: 620,
    ageMax: 880,
    cond: (s) => ensure(s).realm >= 3 && (seen(s, 'mid_yuan_in') || seen(s, 'mid_yuan_out')),
    once: true,
    title: '灵脉见底',
    body:
      '宗门的灵脉见底了。泉眼还在，水只剩一指深。\n' +
      '新掌门带人跪在洞府外，求你下去坐三十年，把地脉重新接上。\n' +
      '他没说三十年之后你还剩多少。',
    opts: [
      {
        t: '下去坐三十年',
        cond: (s) => yearsLeft(s) > 40,
        res: '你坐了三十年。出来时，泉眼重新满了，跪在外面的那批人已经换了一代。',
        fx: (s) => {
          spend(s, 30, true);
          gainMerit(s, 10);
          mark(s, 'mid_yuan_saved');
          log(s, 'deed', '你在地脉里坐了三十年。灵脉重新出水。');
        },
      },
      {
        t: '让他们迁山',
        res: '你说这里的脉已经死了，别守着。他们没听，第二年还是迁了。',
        fx: (s) => {
          karma(s, 1);
          mark(s, 'mid_yuan_let');
          log(s, 'evil', '灵脉见底，你让宗门迁山。他们第二年才走。');
        },
      },
    ],
  },
  {
    id: 'mid_yuan_next',
    scenes: ['gate', 'plaza', 'library'],
    ageMin: 740,
    ageMax: 899,
    cond: (s) => ensure(s).realm >= 3 && (seen(s, 'mid_yuan_saved') || seen(s, 'mid_yuan_let')),
    once: true,
    title: '下一个百年',
    body:
      '新掌门也老了。他坐在你当年坐过的位置，手指在桌上敲。\n' +
      '「你还能看几个百年？」他问。\n' +
      '殿外站着下一批孩子，最小的那个还没你入门时大。',
    opts: [
      {
        t: '替他看一个百年',
        cond: (s) => yearsLeft(s) > 30,
        res: '你答应了。他松了一口气，像个终于能放下事的晚辈。',
        fx: (s) => {
          spend(s, 20, true);
          gainMerit(s, 9);
          log(s, 'omen', '你答应替这一任掌门再看一个百年。');
        },
      },
      {
        t: '说看不到了',
        res: '他点点头，没有再问。你们坐了一会儿，谁也没提下一句。',
        fx: (s) => {
          gainMerit(s, 5);
          karma(s, -1);
          log(s, 'bond', '掌门问你还能看几个百年。你说看不到了。');
        },
      },
    ],
  },
  {
    id: 'mid_yuan_village',
    scenes: ['map', 'plaza'],
    ageMin: 560,
    ageMax: 899,
    cond: (s) => ensure(s).realm >= 3,
    once: true,
    title: '祠堂里的牌位',
    body:
      '你下山走了一趟。当年那个村子已经成了镇。\n' +
      '镇口有座祠堂，里面供着一块牌位，写的是你早年的名字。\n' +
      '你走进去，正在扫地的老人抬头问：香客？',
    opts: [
      {
        t: '上三炷香',
        res: '你把香插进炉里。老人说，这牌位灵，前年镇上发大水，就这块地没淹。',
        fx: (s) => {
          gainMerit(s, 6);
          log(s, 'omen', '你回了一趟山下，给自己的牌位上了香。');
        },
      },
      {
        t: '把牌位取下来',
        res: '老人拦了一下，没拦住。你抱着牌位走到镇外，找了个没人的坡埋了。',
        fx: (s) => {
          karma(s, -2);
          log(s, 'deed', '你把山下祠堂里自己的牌位取走埋了。');
        },
      },
    ],
  },

  /* ================= 化神：后山那道门 ================= */
  {
    id: 'mid_hua_door',
    scenes: ['realm', 'tribulation', 'forest'],
    ageMin: 920,
    ageMax: 1250,
    cond: (s) => ensure(s).realm >= 4,
    once: true,
    title: '后山的门',
    body:
      '后山多了一道门。没有门框，也没有墙，只是一道窄缝。\n' +
      '你走近时，里面有人叫你的名字——用的是你刚入门那年的叫法。\n' +
      '那声音你认得。人已经死了四百年。',
    opts: [
      {
        t: '应一声',
        res: '里面安静下来。过了很久，那声音说：你终于听见了。',
        fx: (s) => {
          karma(s, -1);
          mark(s, 'mid_hua_answered');
          log(s, 'omen', '后山的门里有人叫你早年的名字。你应了。');
        },
      },
      {
        t: '退开',
        res: '你退出十步。门还在原处，声音还在叫。你转身回了洞府。',
        fx: (s) => {
          gainMerit(s, 6);
          mark(s, 'mid_hua_turned');
          log(s, 'deed', '后山的门里有故人叫你。你退开了。');
        },
      },
    ],
  },
  {
    id: 'mid_hua_inside',
    scenes: ['realm', 'library'],
    ageMin: 1040,
    ageMax: 1400,
    cond: (s) => ensure(s).realm >= 4 && (seen(s, 'mid_hua_answered') || seen(s, 'mid_hua_turned')),
    once: true,
    title: '门里',
    body:
      '门开了。里面是四百年前的山门，檐下的灯还亮着。\n' +
      '你认识的人都在——师父在扫院子，同门在井边打水，没人抬头。\n' +
      '他们看不见你，你也走不进去。门里门外，隔着一层很薄的东西。',
    opts: [
      {
        t: '把旧剑留在门口',
        res: '你把剑放在门槛上。再抬头时，师父正弯腰把它捡起来。',
        fx: (s) => {
          gainMerit(s, 8);
          mark(s, 'mid_hua_left');
          log(s, 'omen', '你把旧剑留在了门里。师父弯腰捡了起来。');
        },
      },
      {
        t: '抓一把门里的土',
        res: '土是热的。你把手收回来，掌心多了一道很浅的印子，像剑柄压出来的。',
        fx: (s) => {
          karma(s, -1);
          mark(s, 'mid_hua_soil');
          log(s, 'omen', '你从门里抓了一把土。土是热的。');
        },
      },
      {
        t: '把门合上',
        res: '门合上时没有声音。里面的灯一盏一盏灭了。',
        fx: (s) => {
          gainMerit(s, 10);
          mark(s, 'mid_hua_shut');
          log(s, 'deed', '你把那道门合上了。里面的灯一盏一盏灭了。');
        },
      },
    ],
  },
  {
    id: 'mid_hua_end',
    scenes: ['realm', 'tribulation'],
    ageMin: 1180,
    ageMax: 1500,
    cond: (s) => ensure(s).realm >= 4 && (seen(s, 'mid_hua_left') || seen(s, 'mid_hua_soil') || seen(s, 'mid_hua_shut')),
    once: true,
    title: '门在塌',
    body:
      '那道门开始塌了。门里的山门也塌，檐角一块一块往下掉。\n' +
      '没有人往外跑。他们站在那里，看着你。\n' +
      '那道门还立着。里面的人站在原处，没有动。',
    opts: [
      {
        t: '进去撑住（折寿 50 年）',
        cond: (s) => yearsLeft(s) > 80,
        res: '你走进去。门不塌了。山门里的灯又亮了一盏，师父抬起头，好像看见了你。',
        fx: (s) => {
          spend(s, 50, true);
          gainMerit(s, 12);
          log(s, 'omen', '你走进那道门，撑住了里面塌下来的山门。');
        },
      },
      {
        t: '站在外面看它塌完',
        res: '门塌成一道浅沟。沟里什么也没有，连灰都没有。',
        fx: (s) => {
          karma(s, -2);
          log(s, 'evil', '你站在门外，看那道门塌成一道沟。');
        },
      },
      {
        t: '把门封上',
        cond: (s) => yearsLeft(s) > 30,
        res: '你用剩下的修为把门封死。从那天起，后山再没有那道缝。',
        fx: (s) => {
          spend(s, 20, true);
          gainMerit(s, 8);
          log(s, 'deed', '你把后山那道门封死了。');
        },
      },
    ],
  },
  {
    id: 'mid_hua_name',
    scenes: ['map', 'plaza', 'gate'],
    ageMin: 960,
    ageMax: 1500,
    cond: (s) => ensure(s).realm >= 4,
    once: true,
    title: '最后一个记得你的人',
    body:
      '山下最后一个记得你名字的人死了。是个凡人，活了九十七岁。\n' +
      '出殡那天，你站在人群外，听他们念悼词。\n' +
      '悼词里有一句：他小时候见过一位仙人，仙人摸过他的头。',
    opts: [
      {
        t: '跟到坟地',
        res: '你跟着走到坟地。下葬时，有个小孩回头看了你一眼，又转回去。',
        fx: (s) => {
          gainMerit(s, 6);
          log(s, 'bond', '山下最后一个记得你名字的人死了。你送他到坟地。');
        },
      },
      {
        t: '把名字告诉他孙子',
        res: '小孩念了两遍，说记住了。你知道他记不住，还是点了点头。',
        fx: (s) => {
          gainMerit(s, 4);
          karma(s, -1);
          log(s, 'omen', '你把早年的名字告诉了那人的孙子。');
        },
      },
    ],
  },
];
