/* ===== 灵根的私事 =====
 * ------------------------------------------------------------
 * 灵根不该只在炼丹和渡劫的公式里出现一次，然后被忘掉。
 * 金木水火土是五种活法：金的人走到哪儿都听见铁响，木的人睡过的地方
 * 会发芽，水的人看见的倒影总慢半拍，火的人压不住炉子，土的人脚下
 * 有鼓声。
 *
 * 这一批卡只在你测出的那一行灵根上开。同一件事，换一行灵根就看不见。
 * 不额外加属性表，只用已有的账：剑意、悟、寿元、闭关、渡劫、伤。
 * 天赋（丹心/剑骨/神识/体魄/灵犀）在这里第一次直接改选项——
 * 不是为了加数值，是为了让测灵根那一刻，往后几十年还记得。
 */
import {
  ensure,
  addIntent,
  addSecBonus,
  addTribBoost,
  addSpanYears,
  addItem,
  addLingshi,
  gainMerit,
  spend,
  addWound,
  healWound,
} from './life.js';

const log = (s, kind, text) => {
  const l = ensure(s);
  l.chronicle.push({ year: l.year, kind, text });
};
const karma = (s, n) => {
  const l = ensure(s);
  l.karma = Math.max(0, Math.min(9, (l.karma || 0) + n));
};
const trait = (s, id) =>
  !!((s && s.spirit && (s.spirit.traits || []).some((t) => t.id === id)) || false);

export const SPIRIT_CARDS = [
  /* ================= 金 ================= */
  {
    id: 'sp_metal_1',
    spirit: 'metal',
    once: true,
    ageMin: 18,
    ageMax: 56,
    scenes: ['sword', 'map', 'plaza'],
    title: '铁匠铺的废铁',
    body:
      '山下的铁匠铺门口堆着一堆废铁。你走过去的时候，其中一块自己响了一声——很轻，像剑在鞘里翻了个身。\n' +
      '铁匠头也没抬：「那堆没人要。你要，给个料钱。」废铁上沾着泥锈，那块会响的铁片边沿卷了一道，铁匠的风箱在屋里慢慢拉起。你弯腰把它捡起来，铁片凉得透手，背面还粘着半片干草。',
    opts: [
      {
        t: '买下那块废铁（灵石 −6）',
        cond: (s) => (ensure(s).lingshi || 0) >= 6,
        res: '你把废铁带回去，磨了三个晚上。磨出来的东西没有锋，握在手里却正好。',
        fx: (s) => {
          addLingshi(s, -6);
          addIntent(s, 2);
          log(s, 'deed', '你在铁匠铺门口买下一块会响的废铁。');
        },
      },
      {
        t: '替他拉一天风箱',
        res: '你拉了一天风箱，火苗跟着你的手走。铁匠看完，扔给你一块边角料：「你手稳。」',
        fx: (s) => {
          addItem(s, 'bone', 1);
          addIntent(s, 1);
          gainMerit(s, 2);
          log(s, 'deed', '你替铁匠拉了一天风箱，换回一块边角料。');
        },
      },
      {
        t: '走开',
        res: '你走出很远，那声轻响还在耳朵里。它没有跟上来，也没有消失。',
        fx: (s) => {
          ensure(s).wu += 1;
          log(s, 'deed', '铁匠铺门口有块废铁会响，你没有停。');
        },
      },
    ],
  },
  {
    id: 'sp_metal_2',
    spirit: 'metal',
    once: true,
    ageMin: 42,
    ageMax: 78,
    scenes: ['sword', 'tribulation', 'realm'],
    title: '金气入骨',
    body:
      '每到秋分，你的骨节里就像有细针在走。今年比去年早了三日。\n' +
      '山上的人说，这是金灵根在长——长得越好，人越像一把器。骨节里那股细痛一阵一阵，抬手时腕上能听见轻响，指尖发凉。你把袖口撸上去，手腕青筋浮着，皮肉下透出一点冷光。',
    opts: [
      {
        t: '顺着它练（寿元 −2）',
        res: '你把疼当成火候。三年后，剑意真的长了一截，只是每到阴天，骨头先知道。',
        fx: (s) => {
          addIntent(s, 4);
          addSpanYears(s, -2);
          log(s, 'deed', '你把金气入骨的疼当成火候，顺着它练了下去。');
        },
      },
      {
        t: '用药压住（灵石 −10）',
        cond: (s) => (ensure(s).lingshi || 0) >= 10,
        res: '药很苦，疼轻了。你多活了两年，剑意却停在原处。',
        fx: (s) => {
          addLingshi(s, -10);
          addSpanYears(s, 2);
          log(s, 'deed', '你用十年的药钱压住了骨节里的金气。');
        },
      },
      {
        t: '不管它',
        res: '疼着疼着也就惯了。你该练剑练剑，该吃饭吃饭。',
        fx: (s) => {
          addIntent(s, 1);
          ensure(s).wu += 1;
          log(s, 'deed', '秋分骨节里的疼，你没管它。');
        },
      },
      {
        t: '以骨养剑（寿元 −3）',
        cond: (s) => trait(s, 'jiangu'),
        res: '你天生剑骨。别人拿剑，你把自己的骨头磨进剑里。那一夜之后，你握什么都是剑。',
        fx: (s) => {
          addIntent(s, 7);
          addSpanYears(s, -3);
          log(s, 'deed', '你以剑骨养剑，把骨节里的金气都灌进了剑意。');
        },
      },
    ],
  },

  /* ================= 木 ================= */
  {
    id: 'sp_wood_1',
    spirit: 'wood',
    once: true,
    ageMin: 18,
    ageMax: 56,
    scenes: ['alchemy', 'forest', 'map'],
    title: '药圃自己长',
    body:
      '你在药圃边上睡了一夜。第二天醒来，你躺过的地方长出一圈细芽——\n' +
      '药圃里没有这种草。管药圃的老头蹲下来看了半天，说：「你身上有东西。」细芽的叶子卷着，根须扎在你的衣角下面，老头的手指在芽边拨了拨。你坐起来，草叶上还留着人的形状，风一吹，细芽晃了晃。',
    opts: [
      {
        t: '把它们移进药圃',
        res: '细芽移过去就活了。老头说，这种草外面卖得贵，问你要不要分他一半。',
        fx: (s) => {
          addItem(s, 'herb', 3);
          gainMerit(s, 2);
          log(s, 'deed', '你睡过的地方长出一圈细芽，你把它们移进了药圃。');
        },
      },
      {
        t: '让它长着',
        res: '你没有移。第二年，那一圈草长成了一小块，把药圃的边围住了。',
        fx: (s) => {
          ensure(s).wu += 2;
          log(s, 'deed', '你躺过的地方长出一圈草，你没移，让它长着。');
        },
      },
      {
        t: '拔掉',
        res: '你拔得很干净。老头在旁边看着，没说话。',
        fx: (s) => {
          karma(s, 1);
          addIntent(s, 1);
          log(s, 'evil', '你睡过的地方长出一圈草，你把它们拔了。');
        },
      },
    ],
  },
  {
    id: 'sp_wood_2',
    spirit: 'wood',
    once: true,
    ageMin: 44,
    ageMax: 80,
    scenes: ['forest', 'gate', 'map'],
    title: '老树记得你',
    body:
      '山门口那棵老槐树，树皮上有个疤，像一只闭着的眼。\n' +
      '你每次经过，都觉得它在看你。今年它掉了很多叶子，只留了朝你那边的几枝。树皮裂口里嵌着干泥，叶子落了一地，只剩朝你这边的枝条还挂着青。你抬头看，枝桠的影子斜落在石阶上，风过时轻轻摇。',
    opts: [
      {
        t: '每年浇一次（花一年）',
        res: '你提了一年水。第二年春天，老树发的新芽比往年都密。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          addSpanYears(s, 2);
          log(s, 'bond', '你花了一年给山门口的老槐树浇水。');
        },
      },
      {
        t: '在树下坐一夜',
        cond: (s) => (ensure(s).wounds || []).some((w) => (w.until || 0) >= ensure(s).year),
        res: '你在树根边坐了一夜。天亮的时候，身上那处旧伤不疼了——不是好了，是不再提醒你。',
        fx: (s) => {
          ensure(s).wu += 2;
          healWound(s);
          log(s, 'deed', '你在老槐树下坐了一夜，一处旧伤不疼了。');
        },
      },
      {
        t: '砍一枝做剑柄',
        res: '枝子很轻，握在手里像握着一截夏天。老树没有再掉叶子。',
        fx: (s) => {
          addIntent(s, 3);
          karma(s, 1);
          log(s, 'evil', '你从山门口的老槐树上砍了一枝做剑柄。');
        },
      },
      {
        t: '听它说话',
        cond: (s) => trait(s, 'lingxi'),
        res: '你听见的不是话，是很多年在土里翻身的声音。你听懂了其中一句：水在下面。',
        fx: (s) => {
          ensure(s).wu += 2;
          gainMerit(s, 4);
          addSecBonus(s, 0.3);
          log(s, 'deed', '灵犀让你听见了老槐树的话：水在下面。');
        },
      },
    ],
  },

  /* ================= 水 ================= */
  {
    id: 'sp_water_1',
    spirit: 'water',
    once: true,
    ageMin: 18,
    ageMax: 58,
    scenes: ['forest', 'realm', 'map'],
    title: '溪里的倒影',
    body:
      '溪里的倒影比你慢半拍。你抬手，它过一会儿才抬；你停下，它还在动。\n' +
      '你换了三个地方看，它都是这样。溪水很清，石头上的苔滑腻，倒影里的衣袖比你先动了一下。你蹲在岸边，手指碰水，水面荡开，倒影却还定在原处。',
    opts: [
      {
        t: '盯着它看',
        res: '你看了很久。倒影终于跟你对齐的时候，你忽然知道自己下一步该往哪儿走——虽然说不清。',
        fx: (s) => {
          ensure(s).wu += 2;
          addTribBoost(s, 0.02);
          log(s, 'deed', '你在溪边盯着自己的倒影看了很久。');
        },
      },
      {
        t: '伸手搅碎',
        res: '水花散了，倒影也散了。再静下来，它和你一样快了。',
        fx: (s) => {
          addIntent(s, 2);
          karma(s, 1);
          log(s, 'evil', '溪里的倒影慢半拍，你伸手把它搅碎了。');
        },
      },
      {
        t: '转身走',
        res: '你走的时候，听见背后有水声。你没有回头。',
        fx: (s) => {
          ensure(s).wu += 1;
          log(s, 'deed', '溪里的倒影慢半拍，你转身走了。');
        },
      },
    ],
  },
  {
    id: 'sp_water_2',
    spirit: 'water',
    once: true,
    ageMin: 44,
    ageMax: 80,
    scenes: ['map', 'forest', 'tribulation'],
    title: '雾里的渡口',
    body:
      '雾里有个渡口。船很小，船夫不抬头，只问：「你上哪儿去？」\n' +
      '你看了看，岸上没有来路，水上也没有去路。雾贴着水面，船舷上挂着一层水珠，船夫的手一直搭在篙上。你往前一步，脚下没有石板，水面轻轻晃了一下，船却没动。',
    opts: [
      {
        t: '上船（花两年）',
        res: '船走了两年，你什么也没看见。下船的时候，船夫说：「你比上来的时候轻。」',
        fx: (s) => {
          spend(s, 2);
          ensure(s).wu += 3;
          addTribBoost(s, 0.03);
          log(s, 'deed', '你上了雾里那条船，走了两年。');
        },
      },
      {
        t: '问它回来的人在哪',
        res: '船夫往水里指了一下。你看下去，水里有很多张脸，都闭着眼。',
        fx: (s) => {
          ensure(s).wu += 1;
          addSpanYears(s, 2);
          log(s, 'deed', '你问雾里的船夫，回来的人在哪儿。');
        },
      },
      {
        t: '不上船',
        res: '你退了一步。雾很快把船吞了，像从来没有过。',
        fx: (s) => {
          addIntent(s, 1);
          ensure(s).wu += 1;
          log(s, 'deed', '雾里的渡口，你没有上船。');
        },
      },
      {
        t: '看清船夫的脸',
        cond: (s) => trait(s, 'shenshi'),
        res: '神识扫过去，你看见了那张脸——是你自己，老了很多。他没有说话，只是把船撑开了。',
        fx: (s) => {
          ensure(s).wu += 2;
          addTribBoost(s, 0.02);
          log(s, 'deed', '神识让你看清了雾里船夫的脸。');
        },
      },
    ],
  },

  /* ================= 火 ================= */
  {
    id: 'sp_fire_1',
    spirit: 'fire',
    once: true,
    ageMin: 18,
    ageMax: 56,
    scenes: ['alchemy', 'realm'],
    title: '炉边的火自己旺',
    body:
      '你没有点火，炉子自己热了。炉膛里的火很小，颜色比寻常的火浅。\n' +
      '你把手放近，它往你这边偏了偏。炉口的铁皮发红，火舌贴着炉壁往上爬，周围的空气微微发烫。你把手掌摊开，火苗往你这边偏，指缝里映得发红。',
    opts: [
      {
        t: '借这火炼一炉',
        res: '一炉成了。丹上没有火痕，倒像是天生就该长成那样。',
        fx: (s) => {
          addItem(s, 'pill', 1);
          addSecBonus(s, 0.5);
          log(s, 'deed', '炉子自己生火，你借这火炼了一炉丹。');
        },
      },
      {
        t: '压住火',
        res: '你把炉门关上。火在里头闷了很久，最后灭了。你的手一直没抖。',
        fx: (s) => {
          addSpanYears(s, 2);
          ensure(s).wu += 1;
          log(s, 'deed', '炉子自己生火，你把炉门关上了。');
        },
      },
      {
        t: '让它烧',
        res: '火窜出来，燎了你的手背。你没躲。那一炉丹成色极好，手背上的疤也留了下来。',
        fx: (s) => {
          addSecBonus(s, 0.8);
          addWound(s, { name: '火伤', years: 2, pen: 0.12, note: '炉火燎的' });
          log(s, 'deed', '你让炉火自己烧，炼出一炉好丹，手背添了火伤。');
        },
      },
      {
        t: '以火养丹',
        cond: (s) => trait(s, 'danxin'),
        res: '丹心让你知道火什么时候该退。你没有退，让它在最旺的时候收住。丹成了两颗。',
        fx: (s) => {
          addItem(s, 'pill', 2);
          addSecBonus(s, 0.5);
          log(s, 'deed', '丹心让你在火最旺的时候收住，一炉出了两颗丹。');
        },
      },
    ],
  },
  {
    id: 'sp_fire_2',
    spirit: 'fire',
    once: true,
    ageMin: 46,
    ageMax: 80,
    scenes: ['forest', 'map', 'tribulation'],
    title: '山火',
    body:
      '后山起了火。火线从北坡往下走，走得不快，像在挑路。\n' +
      '风往宗门这边吹。后山的烟柱直直升起，草叶被烤得卷曲，灰烬落在坡下的石头上。你站在院里，热风扑在脸上，远处的火线停了一下，又往前挪。',
    opts: [
      {
        t: '去救',
        res: '你砍出一条火道，眉毛燎了半边。火到跟前停住了。',
        fx: (s) => {
          gainMerit(s, 10);
          addWound(s, { name: '烧伤', years: 3, pen: 0.18, note: '后山火场' });
          log(s, 'deed', '后山起火，你砍出一条火道，眉毛燎了半边。');
        },
      },
      {
        t: '看着',
        res: '你站在山门上看了一夜。火烧到溪边，自己灭了。',
        fx: (s) => {
          karma(s, 1);
          ensure(s).wu += 1;
          log(s, 'evil', '后山起火，你站在山门上看了一夜。');
        },
      },
      {
        t: '借火势炼一炉',
        res: '你就着山火开炉。火太烈，丹成了，也带走了一点别的东西。',
        fx: (s) => {
          addSecBonus(s, 1);
          karma(s, 1);
          log(s, 'evil', '后山起火，你借火势炼了一炉丹。');
        },
      },
      {
        t: '冲进火里救人',
        cond: (s) => trait(s, 'tipo'),
        res: '体魄撑着你走了三个来回。你背出来两个人，自己站到天亮才倒下。',
        fx: (s) => {
          gainMerit(s, 14);
          addSpanYears(s, 2);
          log(s, 'deed', '体魄撑着你冲进山火，背出来两个人。');
        },
      },
    ],
  },

  /* ================= 土 ================= */
  {
    id: 'sp_earth_1',
    spirit: 'earth',
    once: true,
    ageMin: 18,
    ageMax: 56,
    scenes: ['gate', 'plaza', 'map'],
    title: '脚下的石阶',
    body:
      '你每走一步，石阶都响一下，像有人在下面敲鼓。\n' +
      '别人走上去没有声音。你在石阶上站了一会儿，脚下的鼓声也停了。你蹲下去摸了摸阶面，石缝里的土还松着，指尖沾了一层灰。风从廊下吹过来，石板底下很静。',
    opts: [
      {
        t: '站三年桩（花两年）',
        res: '你在石阶上站了两年。第三年开春，你抬脚的时候，石阶没有再响。',
        fx: (s) => {
          spend(s, 2);
          addSpanYears(s, 3);
          gainMerit(s, 2);
          log(s, 'deed', '你在会响的石阶上站了两年桩。');
        },
      },
      {
        t: '照常走',
        res: '你照常上上下下。鼓声跟着你走了很多年，后来你听不见了。',
        fx: (s) => {
          ensure(s).wu += 1;
          log(s, 'deed', '脚下的石阶会响，你照常走。');
        },
      },
      {
        t: '在石阶上刻名字',
        res: '你刻得很深。刻完站起来，鼓声停了，石阶上多了一个名字。',
        fx: (s) => {
          addIntent(s, 1);
          karma(s, 1);
          log(s, 'evil', '你在会响的石阶上刻了自己的名字。');
        },
      },
    ],
  },
  {
    id: 'sp_earth_2',
    spirit: 'earth',
    once: true,
    ageMin: 46,
    ageMax: 80,
    scenes: ['realm', 'map', 'gate'],
    title: '地脉',
    body:
      '你打坐的时候，感觉地底下有一条很慢的河。\n' +
      '它从西边来，绕过宗门，往东边去。你把手按在地上，它停了一下。地砖凉得透手，指缝里沾了潮土，窗外田里的水纹一动不动。你闭上眼，掌心贴着地面，那股缓慢的震动从手腕一直传到手肘。',
    opts: [
      {
        t: '告诉执事',
        res: '执事带人去看了。第二年，宗门在西边打了一口井，水是甜的。',
        fx: (s) => {
          gainMerit(s, 8);
          addLingshi(s, 10);
          log(s, 'deed', '你把地脉的事告诉了执事，宗门在西边打了一口井。');
        },
      },
      {
        t: '自己占住',
        res: '你在脉眼上搭了个棚子，谁也不让靠近。后来有人来问，你说那是你的。',
        fx: (s) => {
          addLingshi(s, 20);
          karma(s, 1);
          log(s, 'evil', '你占住了宗门外的一处地脉，不让别人靠近。');
        },
      },
      {
        t: '谁也不说',
        res: '你每年去坐一次。地脉不给你什么，只是让你知道，脚底下有东西在走。',
        fx: (s) => {
          ensure(s).wu += 2;
          addSecBonus(s, 0.4);
          log(s, 'deed', '你发现了地脉，谁也没告诉，只每年去坐一次。');
        },
      },
      {
        t: '顺着地脉练',
        cond: (s) => trait(s, 'tipo'),
        res: '体魄让你在地上一坐就是三个月。起来的时候，脚下那条河好像换了个方向。',
        fx: (s) => {
          addSpanYears(s, 3);
          addSecBonus(s, 0.5);
          log(s, 'deed', '体魄让你顺着地脉练了三个月。');
        },
      },
    ],
  },
];