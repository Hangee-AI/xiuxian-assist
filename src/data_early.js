/* ===== 早年小事 =====
 * 十八到二十四岁，人还在山脚。这一年能撞上的，不该是"拜师"或"传承"，
 * 该是：路过、看见、帮了一把、被骂了一句。
 * 这些卡只在前几年出，效果都小（一枝药、一句悟、一条人情），
 * 它们不改变人生，只让"这一年"有东西可记。
 * 用 early 标记，drawEvent 在 year <= 24 时优先从这批里抽。
 */
import { ensure, bond, gainMerit } from './life.js';

const log = (s, kind, text) => {
  const l = ensure(s);
  l.chronicle.push({ year: l.year, kind, text });
};
const addItem = (s, k, n = 1) => {
  const l = ensure(s);
  l.bag[k] = (l.bag[k] || 0) + n;
};
/* 记号：这一笔做过的事，隔几年要能找上门来。
 * 存的是年份（不是 true），后面的卡用 year - flags[k] 判断隔了多久。 */
const mark = (s, k) => {
  const l = ensure(s);
  l.story.flags[k] = l.year;
};
const since = (s, k) => {
  const l = ensure(s);
  const at = l.story.flags[k];
  return at ? l.year - at : -1;
};
export { since };

const gainWu = (s, n, why) => {
  ensure(s).wu += n;
  if (why) log(s, 'deed', why);
};

const EVERY = ['gate', 'plaza', 'map', 'library', 'alchemy', 'sword', 'realm', 'forest', 'tribulation'];

export const EARLY = [
  {
    id: 'y_rain', early: true, once: true, ageMax: 24, scenes: ['gate', 'plaza', 'map', 'library'],
    title: '檐下躲雨',
    body: '雨来得急，你在山门的檐下站了半个时辰。有个挑担的老妇人也躲进来，担子上的松针一路滴着水。',
    opts: [
      {
        t: '帮她把担子挪进来',
        res: '她谢了你一句，从担子里抽了两枝黄芪塞给你：「小道士，收着。」',
        fx: (s) => {
          addItem(s, 'herb', 2);
          log(s, 'deed', '你在山门檐下替一个挑担的老妇人挪了担子。她给了你两枝黄芪。');
        },
      },
      {
        t: '站着看雨',
        res: '雨停时，她已经走了。檐上还在滴水。',
        fx: (s) => {
          gainWu(s, 1, '你在檐下看了一场雨，什么也没做。');
        },
      },
    ],
  },
  {
    id: 'y_porridge', early: true, once: true, ageMax: 23, scenes: ['plaza', 'map'],
    title: '伙房的粥',
    body: '伙房的粥稀得能照见人。掌勺的师兄把勺子在锅沿上敲了两下：「今天最后一遍，盛完了就没了。」',
    opts: [
      {
        t: '把最后半勺让给旁边的小孩',
        res: '小孩捧着碗跑了。掌勺的没说话，又给你添了半勺。',
        fx: (s) => {
          addItem(s, 'herb', 1);
          log(s, 'deed', '你把半勺粥让给了个小孩。掌勺的又给你添回来。');
        },
      },
      {
        t: '自己盛了',
        res: '粥是热的。喝完你想了想，明年还能再喝到。',
        fx: (s) => {
          log(s, 'deed', '你盛了最后半勺粥。');
        },
      },
    ],
  },
  {
    id: 'y_sweep', early: true, once: true, ageMax: 24, scenes: ['plaza', 'map', 'library'],
    title: '扫到一块碑',
    body: '你奉命扫广场。扫到西角，扫帚碰着个硬东西——半块碑，埋了半截，上面的字被磨得只剩横竖。',
    opts: [
      {
        t: '蹲下把土拨开',
        res: '碑上剩三个半字，认得出「…不在…」。你记住了这三个字，不知道为什么。',
        fx: (s) => {
          gainWu(s, 1, '你在广场西角扫出半块残缺的石碑。上面只剩三个半字。');
        },
      },
      {
        t: '继续扫',
        res: '你把土扫回原处，走过去两步，又回头看了一眼。',
        fx: (s) => {
          log(s, 'omen', '你扫过广场西角，看见了半块碑，没有停。');
        },
      },
    ],
  },
  {
    id: 'y_chicken', early: true, once: true, ageMax: 23, scenes: ['forest', 'map', 'gate', 'plaza'],
    title: '一只走地鸡',
    body: '山脚的鸡跑到林子边上，正低着头啄食。山下农户的声音从雾里传过来，一阵一阵的。',
    opts: [
      {
        t: '把它赶回去',
        res: '农户追上来，看清了你这身道袍，硬塞给你一个蛋。',
        fx: (s) => {
          addItem(s, 'herb', 1);
          log(s, 'deed', '你把一只走地鸡赶回了山脚农户家。');
        },
      },
      {
        t: '抓了',
        res: '你把鸡塞进袋子。回房的时候，袋子里已经不动了。',
        fx: (s) => {
          addItem(s, 'herb', 2);
          log(s, 'evil', '你抓了一只农户的鸡，没给钱。');
        },
      },
    ],
  },
  {
    id: 'y_frost', early: true, once: true, ageMax: 24, scenes: ['forest', 'realm'],
    title: '霜降那夜',
    body: '霜降。你在山道上走，听见石头缝里有什么在响——一只冻硬的雀，翅膀还半张着。',
    opts: [
      {
        t: '揣进怀里暖着',
        res: '天快亮时它动了，扑棱两下飞走了。你手心里留下一小片绒毛。',
        fx: (s) => {
          gainWu(s, 1, '霜降那夜，你揣暖了一只冻雀。');
        },
      },
      {
        t: '把它埋了',
        res: '你用石头堆了个小堆。风一过，堆就散了。',
        fx: (s) => {
          log(s, 'omen', '你埋了一只冻死在石缝里的雀。');
        },
      },
    ],
  },
  {
    id: 'y_wine', early: true, once: true, ageMax: 24, scenes: ['map', 'plaza'],
    title: '酒后的话',
    body: '值夜的同门喝了酒，靠在墙上跟你说：山上的事，别看那么认真，看多了人会没的。',
    opts: [
      {
        t: '问「谁没了」',
        res: '他摆摆手，只说了一句「你不知道更好」，转身走了。',
        fx: (s) => {
          gainWu(s, 1, '酒后，值夜的同门对你说：山上的事别看太认真。');
        },
      },
      {
        t: '陪他坐一会儿',
        res: '他睡着了。天快亮时，你替他拉了拉衣领。',
        fx: (s) => {
          log(s, 'bond', '值夜的同门喝醉了。你陪他坐到天亮。');
        },
      },
    ],
  },
  {
    id: 'y_seed', early: true, once: true, ageMax: 22, scenes: ['alchemy', 'forest'],
    title: '药圃里的野草',
    body: '丹房后山的药圃边，一株野草长得比药还旺。管圃的师兄说：「拔了。它不是药。」',
    opts: [
      {
        t: '偷偷留一株',
        res: '你把它移到了自己屋后。夜里你去看，它好像长高了一点。',
        fx: (s) => {
          addItem(s, 'herb', 1);
          log(s, 'omen', '你从药圃边偷偷移走了一株不是药的野草。');
        },
      },
      {
        t: '拔干净',
        res: '拔到根时才发现，它的根比上面那截长三倍。',
        fx: (s) => {
          gainWu(s, 1, '你拔了一下午的野草，根比枝长。');
        },
      },
    ],
  },
  {
    id: 'y_letter_home', early: true, once: true, ageMax: 23, scenes: ['gate', 'map', 'plaza', 'library'],
    title: '家里的信',
    body: '山门外捎上来一封信，说你家里一切都好，不必挂念，问你是否还吃得饱。',
    opts: [
      {
        t: '回一封',
        res: '你写了两页，最后只寄出去半页——剩下半页写了又划，划了又写。',
        fx: (s) => {
          gainWu(s, 1, '你给家里回了一封信，写了半页。');
        },
      },
      {
        t: '不回',
        res: '你把信压在枕头下。过了很久，纸边都磨毛了。',
        fx: (s) => {
          log(s, 'omen', '家里来信问你好不好。你没有回。');
        },
      },
    ],
  },
  {
    id: 'y_shoe', early: true, once: true, ageMax: 24, scenes: EVERY,
    title: '换一双鞋',
    body: '你的鞋底磨穿了。管杂役的人翻出半双旧的给你，说：「凑合。山上没人看你的脚。」',
    opts: [
      {
        t: '凑合穿',
        res: '第二天你走山路，脚趾头从破口里露出来，冷得很实在。你记住了这种冷。',
        fx: (s) => {
          gainWu(s, 1, '你换了一双别人穿旧的鞋，走了一天山路，脚趾头一直是凉的。');
        },
      },
      {
        t: '自己缝',
        res: '缝到半夜，针脚歪得很。但走起来不磨了。',
        fx: (s) => {
          addItem(s, 'herb', 1);
          log(s, 'deed', '你自己把鞋底缝上了。');
        },
      },
    ],
  },
  {
    id: 'y_stone', early: true, once: true, ageMax: 22, scenes: ['forest', 'gate', 'map', 'plaza'],
    title: '山道上的石头',
    body: '山道中间横着一块石头，不大，但正好绊人。前两天有人在这儿崴过脚。',
    opts: [
      {
        t: '搬开',
        res: '石头底下压着一枚旧铜钱，边缘磨圆了，看不出来是哪一年的。',
        fx: (s) => {
          addItem(s, 'herb', 1);
          log(s, 'deed', '你把山道中间那块绊人的石头搬开了。石头底下压着一枚旧铜钱。');
        },
      },
      {
        t: '绕过去',
        res: '你绕着走了。第二天再路过，石头还在。',
        fx: (s) => {
          log(s, 'omen', '山道中间有块绊人的石头。你绕过去了。');
        },
      },
    ],
  },
  {
    id: 'y_water', early: true, once: true, ageMax: 23, scenes: ['plaza', 'map'],
    title: '挑满这一缸',
    body: '杂役的活是挑水。一口缸，二十担。你挑到第十五担，肩膀已经木了。',
    opts: [
      {
        t: '挑满它',
        res: '最后一担倒进去，缸沿上淌下一道水痕。你坐在门槛上，手抖得端不住碗。',
        fx: (s) => {
          gainWu(s, 1, '你挑了二十担水，把伙房那口缸挑满了。');
        },
      },
      {
        t: '剩下五担留给别人',
        res: '第二天早上，缸是满的。谁挑的，没人说。',
        fx: (s) => {
          log(s, 'omen', '你挑到第十五担就放下了。第二天缸是满的。');
        },
      },
    ],
  },
  {
    id: 'y_whittle', early: true, once: true, ageMax: 22, scenes: EVERY,
    title: '削一把木剑',
    body: '你捡了块柴，拿柴刀削。削着削着就削成了一把剑的形状，很小，握在手里刚好。',
    opts: [
      {
        t: '刻完剑脊',
        res: '刻到天黑。指头磨破一处，木屑嵌进伤口里，洗不干净。',
        fx: (s) => {
          gainWu(s, 1, '你用一块柴削了一把木剑，刻到天黑。');
        },
      },
      {
        t: '扔进灶膛',
        res: '它烧起来比柴快，火苗是红的。',
        fx: (s) => {
          log(s, 'deed', '你削了一把木剑，又把它扔进灶膛。');
        },
      },
    ],
  },
  {
    id: 'y_incense', early: true, once: true, ageMax: 24, scenes: ['gate', 'plaza'],
    title: '上一炷香',
    body: '山门的香案前没人。你抽了三支香，火折子划了三次才着。',
    opts: [
      {
        t: '插进香炉',
        res: '香烧到一半，中间那支自己断了。断口很齐。你把断的那半截也收进香炉里。',
        fx: (s) => {
          gainMerit(s, 1);
          log(s, 'omen', '你在山门上了三炷香，中间那支烧到一半自己断了。');
        },
      },
      {
        t: '拿在手里等它烧完',
        res: '烫到手背，你才松手。烫痕像个小圆点，过了很久才淡。',
        fx: (s) => {
          gainWu(s, 1, '你在山门把三炷香捏在手里等它烧完，手背烫了一个点。');
        },
      },
    ],
  },
  {
    id: 'y_dog', early: true, once: true, ageMax: 24, scenes: ['gate', 'map', 'plaza'],
    title: '山门的狗',
    body: '一条黄狗卧在山门石阶上，见你来了也不让，只抬了下眼皮。',
    opts: [
      {
        t: '蹲下来摸摸它',
        res: '它把下巴搁在你鞋上，睡着了。你腿麻了也没动。',
        fx: (s) => {
          mark(s, 'dog_friend');
          gainWu(s, 1, '你蹲在山门石阶上，让一条黄狗把下巴搁在你鞋上睡着了。');
        },
      },
      {
        t: '绕过去',
        res: '它一直卧到天黑。第二天不在了，石阶上留了个坑。',
        fx: (s) => {
          log(s, 'omen', '山门石阶上卧着一条黄狗。你从它旁边绕过去了。');
        },
      },
    ],
  },
  {
    id: 'y_ledger', early: true, once: true, ageMax: 23, scenes: ['library'],
    title: '抄错一个名字',
    body: '长老让你抄名册。一百二十七个名字，抄到第九十个，你发现前面错了一个字。',
    opts: [
      {
        t: '整卷重抄',
        res: '重抄到后半夜。长老第二天看了一眼，什么也没说，收走了。',
        fx: (s) => {
          gainWu(s, 1, '你在藏经阁抄名册，抄错一个字，整卷重抄到后半夜。');
        },
      },
      {
        t: '划掉改过来',
        res: '那一页有个很明显的墨疙瘩。没人查，但你自己记得。',
        fx: (s) => {
          log(s, 'deed', '你抄名册抄错一个字，划掉改了，没有重抄。');
        },
      },
    ],
  },
  {
    id: 'y_wash', early: true, once: true, ageMax: 23, scenes: ['library'],
    title: '洗砚',
    body: '砚台里的墨积了半个月，硬得像块石头。你端到溪边去洗。',
    opts: [
      {
        t: '洗到见石色',
        res: '水黑了三丈远，下游的鱼翻着肚皮浮上来。你把它们捞起来埋了。',
        fx: (s) => {
          gainWu(s, 1, '你在溪边洗砚，水黑了三丈，鱼翻了肚皮。');
        },
      },
      {
        t: '连水一起倒了',
        res: '墨倒进溪里，一下就散了。砚台里还剩一层薄黑。',
        fx: (s) => {
          log(s, 'deed', '你把洗砚的墨连水一起倒进了溪里。');
        },
      },
    ],
  },
  {
    id: 'y_fire', early: true, once: true, ageMax: 24, scenes: ['gate', 'map', 'library'],
    title: '冬夜的火盆',
    body: '屋里那盆炭只够烧到子时。同屋的人还没回来，被窝是冷的。',
    opts: [
      {
        t: '省一半炭给他',
        res: '他半夜回来，看见炭还红着，愣了一会儿，把自己的饼分了一半给你。',
        fx: (s) => {
          addItem(s, 'herb', 1);
          log(s, 'deed', '冬夜你把一半炭省给了同屋的人。他分了你半张饼。');
        },
      },
      {
        t: '全烧了，早点睡',
        res: '你睡得很沉。他回来时炭已经灭了，摸黑钻进的被子。',
        fx: (s) => {
          log(s, 'deed', '冬夜你把一盆炭全烧了，同屋的人回来时炭已灭。');
        },
      },
    ],
  },
  {
    id: 'y_moon', early: true, once: true, ageMax: 22, scenes: EVERY,
    title: '看月亮',
    body: '月亮很圆，挂在楼阁的飞檐上。你本来只是路过，站住了。',
    opts: [
      {
        t: '站到月落',
        res: '天快亮时它落下去了。你身上全是露水，腿僵得站不起来。',
        fx: (s) => {
          gainWu(s, 2, '你在檐下看月亮，站到月落。');
        },
      },
      {
        t: '看一会儿就回房',
        res: '回房时你回头又看了一眼。它在原来的地方。',
        fx: (s) => {
          log(s, 'deed', '你在檐下看了一会儿月亮。');
        },
      },
    ],
  },
  {
    id: 'y_river', early: true, once: true, ageMax: 23, scenes: ['forest', 'realm'],
    title: '河里捞东西',
    body: '溪水退了，河床的石头上挂着些杂物。你看见一处反光。',
    opts: [
      {
        t: '下水去捞',
        res: '是一枚旧铜铃，铃舌锈住了。摇不响，但份量不轻。',
        fx: (s) => {
          addItem(s, 'herb', 1);
          log(s, 'omen', '你在退水的河床里捞到一枚锈住的旧铜铃。');
        },
      },
      {
        t: '在岸上看',
        res: '水又涨上来，那点反光没了。',
        fx: (s) => {
          log(s, 'deed', '你在河边看见水里有点反光，没有下去。');
        },
      },
    ],
  },
  {
    id: 'y_noodle', early: true, once: true, ageMax: 22, scenes: ['map'],
    title: '山下的一碗面',
    body: '下山办事，路过面摊。一碗面三文钱，你口袋里刚好三文。',
    opts: [
      {
        t: '吃完多留一文',
        res: '摊主追出来还你，你说不用。他转身又给你舀了半勺汤。',
        fx: (s) => {
          mark(s, 'noodle_kind');
          gainMerit(s, 3);
          log(s, 'deed', '你在山下吃了碗面，多留了一文钱。');
        },
      },
      {
        t: '一文不剩地吃完',
        res: '汤也喝干净了。回山的路走得很快。',
        fx: (s) => {
          log(s, 'deed', '你在山下吃了碗面，一个钱也没剩。');
        },
      },
    ],
  },
  {
    id: 'y_cat', early: true, once: true, ageMax: 24, scenes: ['sword', 'realm'],
    title: '剑冢里的猫',
    body: '剑冢的石缝里蹲着一只黑猫，眼睛在暗处发绿。它不跑，就那么看着你。',
    opts: [
      {
        t: '跟它走一段',
        res: '它把你带到一处断碑前，跳上去蹲着。碑上刻的名字被磨平了。',
        fx: (s) => {
          mark(s, 'cat_led');
          gainWu(s, 1, '剑冢的黑猫把你带到一块断碑前。碑上的名字磨平了。');
        },
      },
      {
        t: '捡石头赶走',
        res: '它从石头上一跃而下，没入雾里。你再没在剑冢看见过它。',
        fx: (s) => {
          log(s, 'omen', '你用石头赶走了剑冢里那只黑猫。');
        },
      },
    ],
  },
  {
    id: 'y_thunder', early: true, once: true, ageMin: 18, ageMax: 26, scenes: ['tribulation', 'realm', 'plaza'],
    title: '台上看雷',
    body: '还没到时候，渡劫台上没有人。云里滚着闷雷，一道一道的，落在别的山头上。',
    opts: [
      {
        t: '站在雨里等雷停',
        res: '雨落下来，你从头到脚湿透。雷停的时候，天也亮了。',
        fx: (s) => {
          gainWu(s, 2, '你在渡劫台下看了一夜雷，雨把全身浇透。');
        },
      },
      {
        t: '看一眼就回去',
        res: '你转身往回走。走出很远再回头，雷已经把台子罩住了。',
        fx: (s) => {
          log(s, 'omen', '你在渡劫台下看了一眼雷，就回去了。');
        },
      },
    ],
  },
  {
    id: 'y_borrow', early: true, once: true, ageMax: 24, scenes: ['map', 'plaza'],
    title: '同门来借药',
    body: '同门敲你的门，说家里有人病着，问能不能借一株药，明年还。',
    opts: [
      {
        t: '给他',
        cond: (s) => ensure(s).bag.herb >= 1,
        res: '他捧着药走得很快，说开春就还。你没放在心上。',
        fx: (s) => {
          ensure(s).bag.herb = Math.max(0, ensure(s).bag.herb - 1);
          mark(s, 'lend_herb');
          bond(s, 'shen', 1);
          gainMerit(s, 3);
          log(s, 'bond', '同门来借药，你给了他。开春他会把药还回来。', 'shen');
        },
      },
      {
        t: '说自己也用得紧',
        res: '他说了声好，走了。后来在伙房碰见，他点了点头，没说话。',
        fx: (s) => {
          mark(s, 'refuse_herb');
          log(s, 'deed', '同门来借药，你说自己也用得紧。');
        },
      },
    ],
  },
  {
    id: 'y_oldman', early: true, once: true, ageMax: 24, scenes: ['gate', 'map', 'forest'],
    title: '问路的老人',
    body: '一个背柴的老人站在岔路口，问你哪条路能上宗主殿。你其实也才来没几年。',
    opts: [
      {
        t: '带他走一段',
        res: '他走得慢。到了地方，他回头看你的脸，说：你这样的人，山上不多了。',
        fx: (s) => {
          mark(s, 'oldman_led');
          gainWu(s, 1, '你给一个背柴的老人带路，他一直看你。');
        },
      },
      {
        t: '指了个大概的方向',
        res: '他道了谢，往东走了。你不知道对不对。',
        fx: (s) => {
          log(s, 'deed', '一个背柴的老人问路，你指了个大概的方向。');
        },
      },
    ],
  },
  {
    id: 'y_snow', early: true, once: true, ageMin: 19, ageMax: 24, scenes: EVERY,
    title: '初雪',
    body: '今年第一场雪，落得很慢。屋檐上积了薄薄一层，能看见瓦的纹路。',
    opts: [
      {
        t: '伸手接',
        res: '雪落在掌心化了。你一直站到袖口湿透。',
        fx: (s) => {
          gainWu(s, 1, '初雪那天，你在檐下伸手接雪，站到袖口湿透。');
        },
      },
      {
        t: '关窗',
        res: '窗关上，屋里暗下来。外面还在落，落了一整天。',
        fx: (s) => {
          log(s, 'deed', '初雪那天，你关上了窗。');
        },
      },
    ],
  },

];
