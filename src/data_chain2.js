/* ===== 因果链 · 第三环 =====
 * 第二环的"结果"再往前走一步：他会死、狗会留下草、碑背面有字。
 * 这一环开始有"后果"——不是数值奖励，是命簿上多出来的东西。
 */
import { ensure, bond, gainMerit, bondOf } from './life.js';
import { mark, gainIntent } from './data_chain.js';

const log = (s, kind, text) => {
  const l = ensure(s);
  l.chronicle.push({ year: l.year, kind, text });
};
const addItem = (s, k, n = 1) => {
  const l = ensure(s);
  l.bag[k] = (l.bag[k] || 0) + n;
};
const gainWu = (s, n, why) => {
  ensure(s).wu += n;
  if (why) log(s, 'deed', why);
};
const since = (s, k) => {
  const l = ensure(s);
  const at = l.story.flags[k];
  return at ? l.year - at : -1;
};
const karma = (s, n) => {
  const l = ensure(s);
  l.karma = Math.max(0, Math.min(9, (l.karma || 0) + n));
};
const keep = (s, key, name, desc) => {
  const l = ensure(s);
  if (!l.keepsakes[key]) l.keepsakes[key] = { name, desc, year: l.year };
};

const EVERY = ['gate', 'plaza', 'map', 'library', 'alchemy', 'sword', 'realm', 'forest', 'tribulation'];

export const CHAIN2 = [
  /* ---------- 借药 · 第三环：他把剑留给你 ---------- */
  {
    id: 'c_herb_leave', chain: true, once: true, scenes: EVERY,
    cond: (s) => since(s, 'herb_friend') >= 4,
    title: '他要去山外',
    body: '那个还过你药的同门在收拾东西。他说山外有条线断了，宗门要派人去看一眼。「我的剑用不上了。」他把剑放在你面前，「你替我拿着。我回来再取。」',
    opts: [
      {
        t: '接下那把剑',
        res: '剑比看上去沉。他笑了一下，走了。',
        fx: (s) => {
          mark(s, 'herb_sword');
          gainIntent(s, 3);
          bond(s, 'shen', 2);
          log(s, 'bond', '他把剑交给你，说回来再取。');
        },
      },
      {
        t: '陪他走一段',
        res: '你送到山门。他说：「剑你先拿回去。」你抱着它站了很久。',
        fx: (s) => {
          mark(s, 'herb_sword');
          gainIntent(s, 1);
          bond(s, 'shen', 3);
          gainWu(s, 1, '你送一个同门下山，一直送到山门。');
        },
      },
    ],
  },
  {
    id: 'c_herb_orphan', chain: true, once: true, scenes: EVERY,
    cond: (s) => since(s, 'herb_sword') >= 6,
    title: '他没有回来',
    body: '那把剑被人送回来了，剑鞘上有一道没补的裂。送剑的人还带来一个孩子，七八岁，站在丹房门口不说话。「他说，剑给你，人也给你。」',
    opts: [
      {
        t: '把孩子留下',
        res: '你带他去吃了碗面。他把面里的蛋推到一边，说留给爹。你说：你爹不回来了。',
        fx: (s) => {
          bond(s, 'shen', 2);
          gainMerit(s, 10);
          gainWu(s, 2, '你收下了一个死在山外的同门的孩子。');
          karma(s, -1);
          log(s, 'bond', '同门死在山外，你收养了他的孩子。');
        },
      },
      {
        t: '交给执事房',
        res: '执事记了名字，说按例送去外门。孩子跟着走了，没回头。',
        fx: (s) => {
          gainMerit(s, 3);
          gainWu(s, 1, '你把同门的孩子交给了执事房。');
          log(s, 'bond', '同门的孩子被送去外门，你没拦。');
        },
      },
    ],
  },

  /* ---------- 山门的狗 · 第三环：照壁下的草 ---------- */
  {
    id: 'c_dog_grass', chain: true, once: true, scenes: ['gate', 'plaza', 'map'],
    cond: (s) => since(s, 'dog_buried') >= 2,
    title: '照壁下长出一丛草',
    body: '埋它的地方长出一丛草，长得比别处整齐。有人说是狗尾巴草，有人说是山门口的风把草籽送过来的。草叶齐得有些过了头，根部的土被踩得很实，旁边留着几粒干了的粪渣。你蹲下去拨了拨草尖，露水落在手背上，凉了一下。草叶间夹着几根狗毛，颜色发黄，根部还留着半截旧绳头。照壁的砖缝里渗着水，沿着墙根淌到草下。',
    opts: [
      {
        t: '每天路过踩平它',
        res: '你踩了三年。第四年，它还是长回来了。这回长得比先前更密，脚下都踩不出印子。',
        fx: (s) => {
          gainWu(s, 2, '照壁下那丛草，你踩了三年，它还是长回来了。');
          gainMerit(s, 3);
        },
      },
      {
        t: '任它长',
        res: '草长到半人高。有人在那儿拴过一次驴，后来又不敢拴了。驴走时啃了一口草，叶子底下露出那截旧绳头。',
        fx: (s) => {
          gainWu(s, 1, '照壁下的草长到半人高，你没去动它。');
        },
      },
    ],
  },

  /* ---------- 黑猫 · 第三环：碑背面的字 ---------- */
  {
    id: 'c_cat_back', chain: true, once: true, scenes: ['sword', 'realm', 'map'],
    cond: (s) => since(s, 'sword_dug') >= 2,
    title: '碑背面还有字',
    body: '你把断碑翻过来看。背面刻着一行很小的字，被青苔吃掉了一半：「留剑者，未归。剑在此处，人不必等。」',
    opts: [
      {
        t: '把青苔刮干净',
        res: '下面还有半个名字，姓能认出来，名只剩一横。',
        fx: (s) => {
          gainWu(s, 3, '你把断碑背面的青苔刮干净，认出了半个名字。');
          log(s, 'deed', '断碑背面刻着：留剑者，未归。');
        },
      },
      {
        t: '把青苔抹回去',
        res: '你用手把青苔按回字上，按了两遍，把那一行盖严。',
        fx: (s) => {
          gainMerit(s, 6);
          gainWu(s, 1, '你把断碑背面的字重新盖回了青苔下面。');
        },
      },
    ],
  },

  /* ---------- 同门 · 第三环：他替你挡了一次 ---------- */
  {
    id: 'c_boy_stand', chain: true, once: true, scenes: EVERY,
    cond: (s) => since(s, 'boy_in') >= 5,
    title: '他站在你前面',
    body: '山门口来了一队人，说是查内门的私账。执事房里没人敢应。你正要往前走，那个背柴出身的年轻人先一步站到了前面：「问他做什么，问我就行。」院门外的人把佩刀往身后挪了挪，为首那个袖口绣着内门的云纹，脚上的靴子沾着泥。背柴的年轻人肩上的绳子勒进衣服，他把背挺直了些。',
    opts: [
      {
        t: '把他拉开，自己站上去',
        res: '他愣在那儿。你替他说完了整件事。',
        fx: (s) => {
          bond(s, 'shen', 2);
          gainMerit(s, 5);
          gainWu(s, 2, '查私账那回，你把替你出头的年轻人拉到了身后。');
          karma(s, 1);
        },
      },
      {
        t: '让他说',
        res: '他说得很好。你才发现他已经不是当年那个背柴的了。',
        fx: (s) => {
          bond(s, 'shen', 3);
          gainWu(s, 1, '查私账那回，你让那个年轻人在前头说完了话。');
        },
      },
    ],
  },

  /* ---------- 山下那个孩子 · 提着一篮鸡蛋 ---------- */
  {
    id: 'c_village_thanks', chain: true, once: true, scenes: ['gate', 'map'],
    cond: (s) => since(s, 'd_village') >= 6,
    title: '一篮鸡蛋',
    body: '山门外来了三个人，领头的是个半大小子，手里提着一篮鸡蛋，说他是当年发烧那个。「我娘说，这条命要认人。」他不会磕头了，站得笔直。',
    opts: [
      {
        t: '收下鸡蛋',
        res: '蛋上还沾着草屑。你问他念书没有，他说念了，认得三百个字。',
        fx: (s) => {
          gainMerit(s, 6);
          gainWu(s, 1, '当年那个发烧的孩子上山来，提了一篮鸡蛋。');
        },
      },
      {
        t: '带他去看一眼丹房',
        res: '他趴在门缝上看了很久，说将来想学这个。你说，先认字。',
        fx: (s) => {
          gainMerit(s, 4);
          karma(s, -1);
          gainWu(s, 2, '你带山下来的孩子看了丹房的门缝，让他先认字。');
        },
      },
    ],
  },

  /* ---------- 那壶没开的酒 ---------- */
  {
    id: 'c_wine_open', chain: true, once: true, scenes: ['plaza', 'library', 'alchemy'],
    cond: (s) => since(s, 'd_wine') >= 8,
    title: '封口的泥裂了',
    body: '捎酒的那个同门调去外门了，走前没打招呼。架子上那壶酒还在，封口的泥干得裂了缝。壶身落了一层薄灰，壶嘴下的木板上有一圈干了的酒渍，颜色发暗。你晃了晃壶，里头有半壶响动，泥缝里渗出一点酸味。壶底垫着一块旧布，布角绣了个歪扭的字。你把它从架子上端下来，灰在木板上留了一个圆印。',
    opts: [
      {
        t: '开了，自己喝',
        res: '酒很浑，一股山下酒坊的糙味。你喝了半壶，剩下半壶倒在他常坐的那级台阶上。酒渗进石缝，酸味散了一整夜。',
        fx: (s) => {
          gainWu(s, 2, '同门调走那年，你开了他捎来的酒，把半壶倒在他常坐的台阶上。');
          karma(s, -1);
        },
      },
      {
        t: '还是不开',
        res: '你把它挪到更里的一格，壶底磕在架板上，响了一声。那一格原本空着，积了薄薄一层灰。',
        fx: (s) => {
          gainWu(s, 1);
          gainMerit(s, 2);
          keep(s, 'c_wine_still', '一直没开的酒', '同门捎来的那壶。人调走了，酒还在架上。');
        },
      },
    ],
  },

  /* ---------- 马棚拆了 · 檐下那块干地方 ---------- */
  {
    id: 'c_mount_after', chain: true, once: true, scenes: ['map', 'gate'],
    cond: (s) => since(s, 'mount_rain') >= 6 && !ensure(s).mount,
    title: '马棚拆了',
    body: '马棚拆了，木料堆在墙角。檐下那块干地方还在，没人踩。你站上去，头顶没有棚顶，雨早停了。',
    opts: [
      {
        t: '在那儿站一会儿',
        res: '你站到天黑。风从原来棚子的方向吹过来。',
        fx: (s) => {
          gainWu(s, 2, '马棚拆了，你在原来檐下那块干地方站到天黑。');
          karma(s, -1);
        },
      },
      {
        t: '把木料搬去柴房',
        res: '搬了半天。最后一根木头上有一道磨出来的槽，是缰绳勒的。',
        fx: (s) => {
          gainMerit(s, 4);
          gainWu(s, 1, '马棚拆下的木料你搬去了柴房，最后一根上有缰绳磨的槽。');
        },
      },
    ],
  },

  /* ---------- 宗门大比 · 台上台下 ---------- */
  {
    id: 'c_dsl_after', chain: true, once: true, scenes: ['plaza', 'gate'],
    cond: (s) => {
      const l = ensure(s);
      return (l.dsl.done || 0) >= 1 && (l.dsl.best || 0) >= 2 && l.year - (l.dsl.last || 0) <= 4;
    },
    title: '赢过之后',
    body: '大比散了几日，广场上还有人提你那几场。有个同门在石栏边等你，脚边放着两碗酒：「不算名次。私下再来一场，行不行。」',
    opts: [
      {
        t: '陪他打一场',
        res: '没人在看。你们打到日头偏西，谁也没赢。他说：「我服的是你那几下不花哨。」',
        fx: (s) => {
          bond(s, 'shen', 2);
          gainIntent(s, 1);
          gainWu(s, 2, '大比之后，一个同门在广场上私下找你打了一场，没人看。');
          log(s, 'bond', '大比之后，有人约你在广场上私下再打一场。');
        },
      },
      {
        t: '说今天手软',
        res: '他笑了笑，把两碗都喝了，说那下回。',
        fx: (s) => {
          gainMerit(s, 4);
          log(s, 'deed', '大比之后有人约你私下再打一场，你说手软，没打。');
        },
      },
    ],
  },
  {
    id: 'c_dsl_plain', chain: true, once: true, scenes: ['plaza'],
    cond: (s) => {
      const l = ensure(s);
      return (l.dsl.done || 0) >= 1 && (l.dsl.best || 0) === 0 && l.year - (l.dsl.last || 0) <= 3;
    },
    title: '一场没赢',
    body: '名册还贴在论道台上，你的名字在最底下，墨被雨泡开了一角。执事房的人从你旁边走过去，没停。',
    opts: [
      {
        t: '回台上空打一遍',
        res: '台上没人。你把那几下落手的次序重走了三遍，走完天已经黑了。',
        fx: (s) => {
          gainIntent(s, 1);
          gainWu(s, 2, '一届大比一场没赢，你回台上把那几个动作空走了三遍。');
          gainMerit(s, 2);
        },
      },
      {
        t: '把那页名字揭下来',
        res: '纸是湿的，一揭就破。你把破了的那半张折起来收进袖里。',
        fx: (s) => {
          karma(s, 1);
          gainWu(s, 1, '一届大比一场没赢，你把那张泡了雨的名册揭下来带走了。');
          keep(s, 'c_dsl_roster', '泡了雨的名册', '你那半张名字。墨被雨泡开，还是认得出。');
        },
      },
    ],
  },

  /* ---------- 中段那些记号的后手 ---------- */
  {
    id: 'c_mount_old_after', chain: true, once: true, scenes: ['map', 'gate'],
    cond: (s) => since(s, 'mount_old') >= 5 && !ensure(s).mount,
    title: '缰绳还挂在墙上',
    body: '马棚的墙上挂着一副缰绳，扣子解开着，垂在那儿。槽里还剩半把干草，早就不脆了，一碰就碎。',
    opts: [
      {
        t: '解下来收好',
        res: '绳上有几处被手磨亮的地方。你卷起来，塞进箱子最底下。',
        fx: (s) => {
          keep(s, 'c_rein', '一副旧缰绳', '扣子解开着。磨亮的那几处，是手的位置。');
          gainWu(s, 1, '你把马棚墙上那副缰绳解下来收好了。');
        },
      },
      {
        t: '挂回原处，留给下一个人',
        res: '你把扣子重新扣好，绳头理顺。谁用得上，谁就取。',
        fx: (s) => {
          gainMerit(s, 5);
          karma(s, -1);
          log(s, 'deed', '你把缰绳挂回马棚墙上，扣子扣好，留给别人。');
        },
      },
    ],
  },
  {
    id: 'c_chen_furnace', chain: true, once: true, scenes: ['alchemy', 'map'],
    cond: (s) => since(s, 'd_chen_letter') >= 4,
    title: '后山那炉封了',
    body: '新管事说后山那炉前年就封了。柴还码在墙角，一捆一捆，捆得比丹房的整齐。你上去一趟，炉是凉的，炉门上落了一层灰。炉门口那层灰里落着几粒老鼠屎，柴捆上的麻绳一扯就断，绳头还带着旧泥。你把掌心贴在炉壁上，凉得透手，收回来时沾了一层黑灰。',
    opts: [
      {
        t: '劈一捆柴，把炉烧热一次',
        res: '火起来的时候，炉壁上的旧痕一道一道显出来，最下面那几道很深。你烤到手心发烫才把火压下去。',
        fx: (s) => {
          gainWu(s, 2, '后山那炉封了几年，你上去劈了一捆柴，把它烧热了一次。');
          gainMerit(s, 3);
          log(s, 'omen', '你给后山那口封了的炉子烧了最后一次火。');
        },
      },
      {
        t: '把炉门上的灰擦了就走',
        res: '灰擦掉，露出底下那块被手摸得发亮的铁。你把抹布叠好放在炉台上。',
        fx: (s) => {
          gainMerit(s, 5);
          log(s, 'deed', '你擦掉了后山那口炉子的灰。炉门上的铁被摸得很亮。');
        },
      },
    ],
  },
  {
    id: 'c_zhao_bar', chain: true, once: true, scenes: ['plaza', 'gate'],
    cond: (s) => since(s, 'd_zhao_sash') >= 6,
    title: '石栏边又坐满了人',
    body: '今年入门的又坐满了石栏。有个半大小子学着当年赵阈的样子，把剑穗甩来甩去，甩掉两回，捡起来接着甩。',
    opts: [
      {
        t: '教他打个死结',
        res: '他学了两遍才会。打好以后举起来给你看，说这样就不会掉了。',
        fx: (s) => {
          gainWu(s, 1, '石栏边有个小子学赵阈甩剑穗，你教他打了个死结。');
          gainMerit(s, 4);
        },
      },
      {
        t: '站着看一会儿，走',
        res: '他甩到天黑，终于有一回没掉。你没有过去。',
        fx: (s) => {
          gainWu(s, 2, '你在石栏边看着一个小子甩剑穗，看到天黑。');
          gainMerit(s, 2);
        },
      },
    ],
  },
  {
    id: 'c_laozu_ash', chain: true, once: true, scenes: ['tribulation', 'map'],
    cond: (s) => since(s, 'd_laozu_paper') >= 5,
    title: '石头边那圈黑印',
    body: '纸灰被雨冲薄了，石头边上只剩一圈黑印。今年没人上来烧纸，草从印子里长出来，长得比别处齐。黑印边缘的灰被风吹散，露出底下发白的石头，草根从灰里拱出来，带着焦味。你伸手摸了摸那圈黑印，指头上沾了一层细细的灰。',
    opts: [
      {
        t: '再买两刀纸烧一次',
        res: '火起来的时候起了风，灰往山下走。你蹲着看完，膝盖麻了才站起来。',
        fx: (s) => {
          gainMerit(s, 8);
          karma(s, -1);
          log(s, 'deed', '孤峰下那圈黑印快没了，你又上去烧了两刀纸。');
        },
      },
      {
        t: '把那圈黑印描深一点',
        res: '你用炭把印子描了一遍。描完看，像谁在那儿坐过、起身留下的。',
        fx: (s) => {
          gainWu(s, 2, '你把孤峰下那圈纸灰印用炭描深了。');
        },
      },
    ],
  },
  {
    id: 'c_oldman_answer', chain: true, once: true, scenes: EVERY,
    cond: (s) => since(s, 'mid_asked_oldman') >= 6,
    title: '你问晚了',
    body: '那句「你问晚了」你记了很多年。后来你把自己的寿数一年一年数过，数到多出来的那几年，停了手。',
    opts: [
      {
        t: '把这句话记进册子',
        res: '你写在最后一页，写完发现前面已经有一句差不多的话，字迹比现在新。',
        fx: (s) => {
          gainWu(s, 3, '你把守台老人那句「你问晚了」记在了册子上。');
        },
      },
      {
        t: '想通了就去干活',
        res: '你合上册子，去丹房看火。火正合适，不用添。',
        fx: (s) => {
          gainMerit(s, 4);
          log(s, 'deed', '你想通了守台老人那句「你问晚了」，没再问第二个人。');
        },
      },
    ],
  },
  {
    id: 'c_dongfu_bound', chain: true, once: true, scenes: ['map', 'realm'],
    cond: (s) => since(s, 'mid_dongfu') >= 10,
    title: '界石该换了',
    body: '十年期满，那块山坳算真的归你。老界石上的字被雨打得看不清，掌事的说该换一块，换界石要自己搬。',
    opts: [
      {
        t: '自己去后山搬一块',
        res: '石头比看上去沉，你搬了半天，中途歇了三回。立好以后，字是新的，边是尖的。',
        fx: (s) => {
          gainWu(s, 2, '洞府的地满了十年，你自己去后山搬了一块新界石。');
          gainMerit(s, 4);
        },
      },
      {
        t: '让杂役去搬，地还给宗门一片',
        res: '你把山坳东边那半片划了出去，说给新来的筑基弟子。掌事的记了一笔，没多问。',
        fx: (s) => {
          gainMerit(s, 8);
          karma(s, -1);
          log(s, 'deed', '你把洞府东边半片山坳划给了新来的筑基弟子。');
        },
      },
    ],
  },
  {
    id: 'c_seed_harvest', chain: true, once: true, scenes: ['alchemy', 'forest', 'map'],
    cond: (s) => since(s, 'mid_seed') >= 3,
    title: '两粒种子',
    body: '种下去的两粒种子出了七株，其中一株是白的，叶背有细毛，摸上去涩手。药圃的土被雨泡松了，七株苗挤在一处，那株白的比别的矮，叶背的细毛在风里发亮。你伸手碰了碰，指腹一阵发涩。',
    opts: [
      {
        t: '全采了',
        res: '七株捆成一把，白的那株夹在中间。你掂了掂，比药圃里领的实在。',
        fx: (s) => {
          addItem(s, 'herb', 3);
          gainMerit(s, 2);
          log(s, 'deed', '你自己种的两粒种子出了七株，你全采了。');
        },
      },
      {
        t: '留下那株白的结籽',
        res: '你把白的留着，其余的采了。第二年，白的旁边又出了一株白的。',
        fx: (s) => {
          addItem(s, 'herb', 1);
          gainWu(s, 2, '你自己种的药里有一株白的，你留着让它结籽。');
          keep(s, 'c_white_herb', '一株白药', '自己种出来的，叶背有细毛。留下的那株，第二年旁边又长出一株。');
        },
      },
    ],
  },
  {
    id: 'c_swapped_thing', chain: true, once: true, scenes: ['map', 'forest', 'gate'],
    cond: (s) => since(s, 'mid_swapped') >= 4,
    title: '箱底那样东西',
    body: '换来的那样东西一直搁在箱底。今天翻出来，你才想起他当时没讲这是谁的，你也没问。',
    opts: [
      {
        t: '用上',
        res: '用起来很顺手，像本来就是你自己的。你用了许多年，没再想过它是谁的。',
        fx: (s) => {
          gainIntent(s, 1);
          gainWu(s, 1, '你把最后一个旧人换给你的那样东西用上了。');
        },
      },
      {
        t: '埋在他走的那条路边',
        res: '你挖了个浅坑，埋好，上面压了三块石头。走的时候没回头。',
        fx: (s) => {
          gainMerit(s, 4);
          karma(s, -1);
          log(s, 'deed', '你把最后一个旧人换给你的那样东西，埋在他走的那条路边。');
        },
      },
    ],
  },
  {
    id: 'c_grave_line', chain: true, once: true, scenes: ['gate', 'tribulation'],
    cond: (s) => since(s, 'mid_own_grave') >= 6,
    title: '石灰线淡了',
    body: '你圈出来那块地的石灰被雨冲淡了，草从边上长过来。第三排现在不只你一个圈，靠墙又添了两个。石灰线被雨冲出一道缺口，草叶从缺口里探头，靠墙那两处圈边压着新石头。你沿着旧线走了一圈，鞋底沾了一层白灰。',
    opts: [
      {
        t: '再圈一遍',
        res: '你筛了细石灰，慢慢撒，撒得比上回直。撒完站在圈外面看了一会儿。',
        fx: (s) => {
          gainMerit(s, 3);
          gainWu(s, 1, '你圈给自己的那块地石灰淡了，你又筛了一遍撒上。');
        },
      },
      {
        t: '让它长回去',
        res: '你没管。第二年草把边盖住了，圈和圈分不出来。',
        fx: (s) => {
          gainWu(s, 2, '你圈给自己的那块地，草长回来把石灰线盖住了，你没管。');
          karma(s, -1);
        },
      },
    ],
  },
  {
    id: 'c_named_slip', chain: true, once: true, scenes: ['gate', 'plaza', 'library'],
    cond: (s) => since(s, 'mid_named') >= 8,
    title: '有人念错你的号',
    body: '碑上那个号刻得很深。几个后辈来认，念错了中间一个字，旁边的人也没纠正，跟着念错了。碑前的石台上积着细灰，后辈的手指在刻痕上摸过，指甲缝里黑了。他们念完，互相看了一眼，又低头去看别处的号。',
    opts: [
      {
        t: '纠正他',
        res: '他愣了愣，重念了一遍，念对了。第二年他又来，站在碑前念得很响。',
        fx: (s) => {
          gainMerit(s, 4);
          gainWu(s, 1, '后辈把你的名号念错了一个字，你纠正了他。');
        },
      },
      {
        t: '装作没听见',
        res: '错的那个念法顺口，念的人也高兴。你把话咽回去，低头去看自己鞋尖。',
        fx: (s) => {
          gainWu(s, 2, '后辈把你的名号念错了，你听见了，没纠正。');
          karma(s, 1);
        },
      },
    ],
  },
  {
    id: 'c_leyard_after', chain: true, once: true, scenes: ['map', 'plaza', 'tribulation'],
    cond: (s) => since(s, 'mid_leyard_north') >= 6 || since(s, 'mid_leyard_west') >= 6,
    title: '灵脉上的人',
    body: (s) => (since(s, 'mid_leyard_north') >= 0
      ? '北坡这两年出息了，丹房添了两座，水寒得能淬剑。只是坡下那几个村子搬走了，说是水不能饮。'
      : '西谷什么也没出，路倒是被人踩宽了。住在那儿的人还在，逢年过节往山上送一担菜，摆在阶上就走。'),
    opts: [
      {
        t: '下去走一趟',
        res: '你在灵脉根上走了一圈。石头是干的，缝里有新踩的脚印，不大。',
        fx: (s) => {
          gainWu(s, 2, '你下去看过自己选的灵脉。石头缝里有孩子的脚印。');
          gainMerit(s, 3);
        },
      },
      {
        t: '不问',
        res: '图还摊在桌上，你没再去动它。分下去的东西，就不该再回头看。',
        fx: (s) => {
          gainMerit(s, 2);
          log(s, 'deed', '灵脉分下去以后，你没再去看过。');
        },
      },
    ],
  },
  {
    id: 'c_tablet_incense', chain: true, once: true, scenes: ['library'],
    cond: (s) => since(s, 'mid_tablet') >= 6,
    title: '牌位前有香灰',
    body: '你放上去的那块牌位前面有香灰，细细一层，不像一个人烧的。牌位朝下那一面被人擦过，擦得很干净。香炉里的灰被风吹散了一角，牌位的木边磨得圆滑，底下的木托沾着蜡油。你伸手把牌位扶正，指尖沾了一点香灰。',
    opts: [
      {
        t: '问管阁的是谁',
        res: '管阁的翻了翻册子，说没有名字，来的人不留名，只问一句「这一脉还有人在吗」。',
        fx: (s) => {
          gainWu(s, 2, '有人在你的牌位前上过香，留了一句「这一脉还有人在吗」。');
          gainMerit(s, 3);
        },
      },
      {
        t: '自己添一炷',
        res: '你点了香，插在正中间。香灰落下去的时候，你听见楼下有人在翻书。',
        fx: (s) => {
          gainMerit(s, 5);
          log(s, 'bond', '你给自己的牌位添了一炷香。');
        },
      },
    ],
  },
  {
    id: 'c_shadow_half', chain: true, once: true, scenes: ['map', 'realm', 'tribulation'],
    cond: (s) => since(s, 'mid_shadow') >= 4,
    title: '影子还差半步',
    body: '正午你站在石阶上，影子比脚短一截。你往左挪，它也往左，永远差半步。',
    opts: [
      {
        t: '站着等它跟上来',
        res: '你站到日头偏西，影子拉长了，慢慢盖过你的脚。你没动。',
        fx: (s) => {
          gainWu(s, 2, '斩了另一个自己以后，你在石阶上等自己的影子跟上来。');
          gainMerit(s, 2);
        },
      },
      {
        t: '从此不在正午出门',
        res: '你把要办的事都挪到早晚。日子照过，只是再没在日头最高的时候站到外面去。',
        fx: (s) => {
          karma(s, 1);
          gainWu(s, 1, '斩了另一个自己以后，你不在正午出门了。');
        },
      },
    ],
  },
  {
    id: 'c_sit_cross_back', chain: true, once: true, scenes: ['library', 'realm', 'gate'],
    cond: (s) => since(s, 'mid_sit_cross') >= 5,
    title: '出关以后',
    body: '有人问你坐了三十年看见什么。你想了很久，记得最清的是一盏灯，和一个背对着你站着的人。',
    opts: [
      {
        t: '说：没有',
        res: '他点点头，收起纸笔。你补了一句：「灯是亮的。」他抬头看你，你已经转身走了。',
        fx: (s) => {
          gainMerit(s, 4);
          log(s, 'omen', '有人问你坐忘三十年看见什么，你说没有，又说灯是亮的。');
        },
      },
      {
        t: '说：看见一个背影',
        res: '他把这句话记下来，问你那人穿什么。你说记不清，只记得衣袍的样式很旧。',
        fx: (s) => {
          gainWu(s, 2, '坐忘三十年，你看见一个背对着你站着的人。');
        },
      },
    ],
  },
];
