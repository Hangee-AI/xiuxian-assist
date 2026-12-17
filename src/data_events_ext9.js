/* 灵墟 · 事件卡扩展包 9（协作者内容区：E-11 中段（30–55 岁）补密 +18，已补齐；前 10 张为首版过稿、不改，后 8 张为 §5 收口补量；lead 只做接线，勿动 data_act2.js / data_early.js / data_mid.js 等已有文件）
 *
 * 写法照搬 src/data_events_ext3.js / src/data_events_ext7.js：在数组里写卡，字段只用既有字段：
 *   { id: 'a2e9_<slug>', once: true, scenes: ['gate'|'plaza'|'map'|'library'|'alchemy'|'sword'|'realm'|'forest'|'tribulation'], who: '<PEOPLE id>', ageMin, ageMax, kicker: '第X幕 · 小标题', title, body, opts: [{ t, res, fx }] }
 * 硬性：每张卡必须有代价/取舍（spend(s,1) / 灵石 / 好感− / 业力+ / 失去机会）；数值克制（功德 <=8、悟 <=2、业力 ±1、灵石 ±2~4）；log kind 只用 deed/omen/bond/evil；不新增 NPC/物品/系统字段；id 前缀 a2e9_，全库唯一。
 * 已由 src/life.js 并入 EVENTS 池，写入即生效。规范见 docs/COLLAB_BRIEF_FOR_ASSISTANT.md §7 与 docs/handoff/TASKS_WAVE4.md。
 * 自检：node --check src/data_events_ext9.js；node scripts/validate-content.mjs；node scripts/sim-events.mjs 40。
 */
import { ensure, spend, spendLingshi, gainMerit, addLingshi, addFavor, addItem } from './life.js';

const log = (s, kind, text) => {
  const e = ensure(s);
  e.chronicle.push({ year: e.year, kind, text });
};
const mark = (s, k) => {
  ensure(s).story.flags[k] = ensure(s).year;
};

export const EVENTS_EXT9 = [
  {
    id: 'a2e9_page_37',
    once: true,
    scenes: ['library'],
    kicker: '第三幕 · 借书册',
    ageMin: 30,
    ageMax: 52,
    title: '第三十七页',
    body: '藏经阁清旧账，管事把借书册摊在案上，翻到第三十七页。上头是你的名字，借的是一本《内景图注》，日子在二十年前。书没还，按日算的罚金写成一行小字，末尾还添了一笔。借书册的纸页被翻得发软，那行小字旁边还按着一个褪色的手印，印泥只剩半边。管事的手指顺着罚金往下滑，在末尾添的那一笔上敲了两下。',
    opts: [
      {
        t: '还书，赔罚金（灵石 −4）',
        cond: (s) => ensure(s).lingshi >= 4,
        res: '书在箱底压着，书脊上还贴着当年的借条。管事收下书和四块灵石，在你名字后头画了个圈。',
        fx: (s) => {
          spendLingshi(s, 4);
          gainMerit(s, 2);
          log(s, 'deed', '藏经阁清旧账，你翻出二十年前借的《内景图注》还了，罚金四块灵石。');
        },
      },
      {
        t: '抄一本抵罚金（−1 年）',
        res: '罚金算不清，管事说抄完就一笔勾。你抄到第四十七页，纸不够，把几封旧信的背面也用上了。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          log(s, 'deed', '你在藏经阁抄《内景图注》抵二十年前的借书罚金，抄到纸不够。');
        },
      },
      {
        t: '说这名字不是你的',
        res: '管事抬眼看你，把册子合上。第二天你在架上找那本书，借条已经换了别人的名字。',
        fx: (s) => {
          ensure(s).karma += 1;
          log(s, 'evil', '借书册第三十七页写着你的名字，你说不是你的。');
        },
      },
    ],
  },
  {
    id: 'a2e9_two_bowls',
    once: true,
    scenes: ['map'],
    kicker: '第三幕 · 茶棚',
    ageMin: 32,
    ageMax: 55,
    title: '两碗，一碟盐豆',
    body: '山道边的茶棚换了人守。新守摊的是个十六七岁的姑娘，翻出一块旧账牌问你，上头用炭写着你早年的名字，后面跟着「两碗、一碟盐豆」。她不认得这个名字，只照规矩问一句。账牌的木边被烟熏得发黑，炭字被手摸得发亮，棚柱上还挂着几串干了的辣椒。姑娘把围裙下摆压在膝上，手里的抹布拧得半干。',
    opts: [
      {
        t: '把账结了（灵石 −2）',
        cond: (s) => ensure(s).lingshi >= 2,
        res: '她把两块灵石收进木匣，拿湿布把那一行擦掉。擦到一半停手，问你那时候是不是常来。',
        fx: (s) => {
          spendLingshi(s, 2);
          gainMerit(s, 4);
          log(s, 'deed', '山道茶棚的旧账牌上有你早年的名字，你把两碗茶的账结了。');
        },
      },
      {
        t: '买下这块账牌（灵石 −3）',
        cond: (s) => ensure(s).lingshi >= 3,
        res: '她把账牌从钉子上取下来。背面还有几行别人的名字，有的划了，有的没有。你把它塞进包袱，比茶钱贵。',
        fx: (s) => {
          spendLingshi(s, 3);
          log(s, 'omen', '你花三块灵石买下茶棚那块写着旧名字的账牌，背面还有别人的名字。');
        },
      },
      {
        t: '帮她补棚顶（−1 年）',
        res: '她说娘去年下的山，爹在更早一年。你替她把漏雨的棚顶补了，走时她把你那行字抹了，说当没写过。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          log(s, 'bond', '你替茶棚的姑娘补了棚顶，她抹掉了账牌上你那行旧账。');
        },
      },
    ],
  },
  {
    id: 'a2e9_needle_eye',
    once: true,
    scenes: ['plaza'],
    kicker: '第三幕 · 修鞋摊',
    ageMin: 30,
    ageMax: 50,
    title: '穿不过针眼',
    body: '广场西头多了个修鞋摊。摊主抬头，先叫的是你进山那年的外号，声音不大，旁边两个新弟子还是听见了。他手里捏着针，线穿了三次，没穿进针眼。修鞋摊边摆着麻线团和一把小剪，摊主的指腹上全是扎过的白点。两个新弟子互相看了一眼，有一个把手里的鞋往身后藏了藏。',
    opts: [
      {
        t: '蹲下替他穿针（−1 年）',
        res: '你把线头捻细，一次穿过。他说手这几年不听使唤。你在他摊边坐到日头偏西，鞋没修，话说了不少。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          log(s, 'bond', '广场修鞋摊的人先叫了你的旧外号，你蹲下替他穿了针。');
        },
      },
      {
        t: '把鞋递过去给他修（灵石 −2）',
        cond: (s) => ensure(s).lingshi >= 2,
        res: '他接过鞋翻了翻，说这双不该拿来修。修完没收钱，你把两块灵石压在锥子旁边，走了。',
        fx: (s) => {
          spendLingshi(s, 2);
          gainMerit(s, 2);
          log(s, 'bond', '修鞋摊的旧人叫了你的外号，你把鞋递过去，留下两块灵石。');
        },
      },
      {
        t: '当没听见，走过去',
        res: '走出十几步，背后一声锥子敲鞋底。你回头，他已经低头了，线还捏在手里。',
        fx: (s) => {
          ensure(s).karma += 1;
          log(s, 'omen', '广场上有人叫你的旧外号，你没回头。');
        },
      },
    ],
  },
  {
    id: 'a2e9_bronze_tag',
    once: true,
    scenes: ['gate'],
    kicker: '第三幕 · 腰牌',
    ageMin: 30,
    ageMax: 52,
    cond: (s) => (ensure(s).realm || 0) >= 1,
    title: '铜牌上的号',
    body: '岁末换腰牌，木的换成铜的，按境界排号。发牌的人把你的牌子递过来，号比晚你三年入门的人还大。他说按境界算，不按年头。旁边几个人低头看自己的号。',
    opts: [
      {
        t: '挂上，回屋磨它（−1 年）',
        res: '你用细砂磨了一夜，把号磨得发亮。第二天执事看了一眼，说磨得再亮，号还是那个号。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          log(s, 'omen', '岁末换铜腰牌，你的号排在晚入门的人后头。你磨了一夜。');
        },
      },
      {
        t: '去问执事凭什么',
        res: '执事翻出册子，把你的道行和那人的念了一遍，念完合上，问你还有事没有。你出来时，铜牌还攥在手里。',
        fx: (s) => {
          addFavor(s, 'steward', -8);
          log(s, 'omen', '岁末换铜腰牌，你去问执事凭什么按境界排号。');
        },
      },
      {
        t: '挂到最末一排',
        res: '你把铜牌挂在最末一个钉子上。发牌的人看了你一眼，没说话。第二年那排牌子重排，你的号没动。',
        fx: (s) => {
          gainMerit(s, 3);
          log(s, 'deed', '你把新铜腰牌挂到了最末一排，第二年号也没往前提。');
        },
      },
    ],
  },
  {
    id: 'a2e9_three_furnaces',
    once: true,
    scenes: ['alchemy'],
    kicker: '第三幕 · 炉位',
    ageMin: 30,
    ageMax: 52,
    title: '最后三炉',
    body: '丹房这个月只开三炉。管炉的丹婆把钥匙挂在腰上，念到你的丹牌时，前头一个师兄说他那炉是替戒律堂炼的，让你往后挪一格。丹婆没说话，看着你。',
    opts: [
      {
        t: '挪到下一炉（−1 年）',
        res: '下一炉排在腊月。你守到第三夜，丹成了，成色一般。师兄那炉端走时从你炉边过，没停。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 2);
          addFavor(s, 'dan_granny', 8);
          log(s, 'bond', '丹房炉位不够，你把丹牌往后挪了一格，丹婆记着。');
        },
      },
      {
        t: '把丹牌按在案上',
        res: '丹婆把钥匙在手里转了一圈，说按牌来。师兄看了你很久，转身走了。你那一炉火候总差一点，最后只出了两颗。',
        fx: (s) => {
          addFavor(s, 'dan_granny', -8);
          addLingshi(s, 2);
          log(s, 'omen', '丹房炉位不够，你把丹牌按在案上，师兄让了炉。');
        },
      },
      {
        t: '分他一半药材（灵石 −2）',
        cond: (s) => ensure(s).lingshi >= 2,
        res: '你把药篓里的两份匀出一份。两个人各炼半炉，谁也没说话。丹婆收炉时，多看了你的药渣一眼。',
        fx: (s) => {
          spendLingshi(s, 2);
          gainMerit(s, 3);
          addFavor(s, 'dan_granny', 4);
          log(s, 'deed', '丹房只开三炉，你把药材分了一半给师兄，两人各炼半炉。');
        },
      },
    ],
  },
  {
    id: 'a2e9_half_name',
    once: true,
    scenes: ['sword'],
    kicker: '第三幕 · 剑架',
    ageMin: 30,
    ageMax: 52,
    cond: (s) => (ensure(s).realm || 0) >= 1,
    title: '只剩一个字的木托',
    body: '剑冢的剑架按境界分三层。你的剑原来在第二层，木托上用墨写着你的名字。今年去取剑，剑在最下层，木托上的墨被砂纸磨掉了半边，只剩最后一个字。',
    opts: [
      {
        t: '把剑取走，不挂了（−1 年）',
        res: '你用布把剑裹好，背下山。木托空着，没人来问。往后练剑，你得自己找地方，风口比剑冢硬。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).swordIntent = Math.min(30, (ensure(s).swordIntent || 0) + 1);
          log(s, 'omen', '剑冢的剑架按境界排，你把剑取走，不挂那儿了。');
        },
      },
      {
        t: '问剑婢按谁的境界',
        res: '她翻过木托给你看背面的日子，还有执事房的印。她说你要是不服，去执事房。你去了，门关着。',
        fx: (s) => {
          addFavor(s, 'swordmaid', -8);
          log(s, 'omen', '你去问剑婢剑架按谁的境界排，执事房的门关着。');
        },
      },
      {
        t: '把下层的剑都擦一遍（−1 年）',
        res: '你留到闭冢，把最下层十几柄剑一柄柄擦过。剑婢在旁边看着，等你走了，把你的剑往里推了推。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          addFavor(s, 'swordmaid', 4);
          log(s, 'deed', '你把剑冢最下层的剑一柄柄擦过，剑婢把你的剑往里推了推。');
        },
      },
    ],
  },
  {
    id: 'a2e9_stump',
    once: true,
    scenes: ['forest'],
    kicker: '第三幕 · 老松',
    ageMin: 32,
    ageMax: 55,
    title: '树墩上的字',
    body: '后山那棵老松被雷劈了，只剩半人高的树墩。你当年在树皮上刻过两个名字，一个是你，一个是带你认路的人。树皮烧没了，字挪到断面上，浅得几乎看不见。伐木的人问这块木头要不要。树墩上的年轮被雨泡得发黑，断面边缘翘起一层干裂的木皮，松脂味还没散。伐木人的斧子搁在树墩边，斧刃上粘着木屑，他等你回话。',
    opts: [
      {
        t: '拓下来（−1 年）',
        res: '你回屋取了纸和炭，拓了两张，一张清楚，一张糊了。伐木的人等你拓完才动锯。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          log(s, 'bond', '后山老松被雷劈了，你把树墩上两个浅字拓了下来。');
        },
      },
      {
        t: '把树墩买走（灵石 −3）',
        cond: (s) => ensure(s).lingshi >= 3,
        res: '你请人锯成两寸厚的一块，背回屋，靠在床脚。断面朝外，两个字还认得出来。',
        fx: (s) => {
          spendLingshi(s, 3);
          log(s, 'bond', '你花三块灵石买下后山那截带着两个名字的树墩。');
        },
      },
      {
        t: '让他们劈了',
        res: '你说这树反正死了，劈吧。他们劈得很齐，柴堆码在路边。你捡了一块带字的，塞进灶膛。',
        fx: (s) => {
          ensure(s).karma += 1;
          log(s, 'evil', '后山那棵刻着两个名字的老松，你让人劈了当柴。');
        },
      },
    ],
  },
  {
    id: 'a2e9_road_post',
    once: true,
    scenes: ['map'],
    kicker: '第三幕 · 卡子',
    ageMin: 30,
    ageMax: 52,
    title: '卡子上的旧账',
    body: '下山那条道新设了卡子，两个散修守着，过路要交两块灵石。守卡的人看你半天，说认得你，当年在山门口你欠他一顿酒，酒钱连本带利，也是两块。卡子旁搭着个草棚，棚下摆着一张矮桌，桌上的铜钱用绳子串着。守卡的人把脚边的木棍踢正，棍头上沾着一层干泥。',
    opts: [
      {
        t: '连酒账一起清（灵石 −2）',
        cond: (s) => ensure(s).lingshi >= 2,
        res: '他收了灵石，从怀里摸出个小本，撕下一页。放你过去时，他说那顿酒他其实没去。',
        fx: (s) => {
          spendLingshi(s, 2);
          gainMerit(s, 2);
          log(s, 'deed', '山道卡子上遇见旧人，你把当年那顿酒连本带利给了。');
        },
      },
      {
        t: '只交过路的两块（灵石 −2）',
        cond: (s) => ensure(s).lingshi >= 2,
        res: '他收了钱，没撕那一页。你说酒账另算。他笑了笑，说另算就另算，翻过年利钱要涨。',
        fx: (s) => {
          spendLingshi(s, 2);
          log(s, 'omen', '山道卡子上你只交了过路钱，酒账没认，利钱还要涨。');
        },
      },
      {
        t: '从河滩绕过去（−1 年）',
        res: '你多走了一天半，鞋底浸开。回程时卡子还在，守卡的人换了班，没人认得你。',
        fx: (s) => {
          spend(s, 1);
          log(s, 'omen', '你从河滩绕过山道的卡子，多走了一天半。');
        },
      },
    ],
  },
  {
    id: 'a2e9_catalog',
    once: true,
    scenes: ['library'],
    kicker: '第三幕 · 存目',
    ageMin: 34,
    ageMax: 55,
    title: '存目上写谁',
    body: '藏经阁要编一本存目，把你这些年抄的几册收进去。管事说署名前得有个内门的人作保，保人要在册上按手印。你认得的内门，还剩两个有来往。',
    opts: [
      {
        t: '找沈三作保（−1 年）',
        res: '他翻完存目，问你为什么抄这些。你说不上来。他还是按了手印，指头上的朱砂在你袖口蹭了一道。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'shen', 8);
          gainMerit(s, 2);
          log(s, 'bond', '藏经阁存目要人作保，沈三按了手印，朱砂蹭在你袖口。', 'shen');
        },
      },
      {
        t: '署个化名',
        res: '你在册上写了两个字，不是你的名字。管事看了一眼，说也行。往后有人翻到那几页，找不到抄书的人。',
        fx: (s) => {
          log(s, 'omen', '藏经阁存目收了你抄的册子，你署了个化名。');
        },
      },
      {
        t: '先打点管事（灵石 −2）',
        cond: (s) => ensure(s).lingshi >= 2,
        res: '管事把两块灵石推回一半，说先记着。册子收了，名字那栏空着，边上用铅笔画了个小圈。',
        fx: (s) => {
          spendLingshi(s, 2);
          log(s, 'omen', '你给了管事两块灵石，存目先收下，署名那栏空着。');
        },
      },
    ],
  },
  {
    id: 'a2e9_lineage',
    once: true,
    scenes: ['plaza'],
    kicker: '第三幕 · 报名册',
    ageMin: 32,
    ageMax: 55,
    cond: (s) => (ensure(s).realm || 0) >= 1,
    title: '师承那一栏',
    body: '宗门重排辈分，报名册上新添一栏「师承」。你是照着残卷自己练上来的，没拜过师。管事把笔停在那一栏上头，说空着也行，就是往后领丹药、分洞府，要排在有名分的后头。笔尖在砚边停着，墨已经聚成一滴，管事的手腕压着册子，袖口蹭了点墨。旁边几个新入门的弟子低着头，脚边放着自己的名帖，封皮还是新的。',
    opts: [
      {
        t: '填一个教过你的人',
        res: '你写下后山那个老道的名字。管事查了查，说这人早下山了。栏目还是填上了，后头添了个「外」字。',
        fx: (s) => {
          ensure(s).karma += 1;
          log(s, 'omen', '报名册添了师承一栏，你填了个只在后山教过你半个月的人。');
        },
      },
      {
        t: '空着',
        res: '你把笔搁回去。那栏空着，领丹药那日你等到日头落，只领到半份。回屋把剩下的半份分成七小包。',
        fx: (s) => {
          ensure(s).wu += 1;
          log(s, 'omen', '报名册的师承一栏你空着，领丹药排在最后，只领到半份。');
        },
      },
      {
        t: '在名字后写「自学」（−1 年）',
        res: '管事看了一眼，照写了。后头排队的人笑了一声。第二年册子重印，那两个字还在，夹在两个内门弟子中间。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          log(s, 'deed', '报名册的师承一栏，你在自己名字后写了「自学」。');
        },
      },
    ],
  },
  {
    id: 'a2e9_consign_cut',
    once: true,
    scenes: ['plaza'],
    who: 'steward',
    kicker: '第三幕 · 寄卖铺',
    ageMin: 32,
    ageMax: 55,
    title: '三成抽头',
    body: '广场西头的寄卖铺要腾柜子。掌柜翻出一本旧册，上头记着你早年寄卖的一只缺角铜铃。东西一直没卖出去，柜租和三成抽头挂在账上，算到今天正好两块灵石。旧册的封皮磨得发白，铜铃上结着一层绿锈，铃舌卡在里头，摇不响。掌柜用指甲把账页挑起一角，纸背透出几年前的墨迹。',
    opts: [
      {
        t: '结清，把铜铃拿回来（灵石 −2）',
        cond: (s) => ensure(s).lingshi >= 2,
        res: '掌柜从柜底摸出铜铃，缺口朝上。你摇了摇，里头的舌还在，声音发闷。',
        fx: (s) => {
          spendLingshi(s, 2);
          gainMerit(s, 2);
          log(s, 'deed', '广场寄卖铺清旧账，你结了柜租和三成抽头，把那只缺角铜铃拿回来。');
        },
      },
      {
        t: '不要了，抵柜租',
        res: '掌柜在册上把这一行划了，铜铃倒进一个装杂物的木箱。你出门时，箱子里响了一声。',
        fx: (s) => {
          log(s, 'omen', '寄卖铺腾柜子，你把那只寄卖的铜铃抵了柜租。');
        },
      },
      {
        t: '只给一块，剩下下回（灵石 −1）',
        cond: (s) => ensure(s).lingshi >= 1,
        res: '掌柜收了，把册子折了个角。铜铃还在柜底，他说下回抽头再加一分。',
        fx: (s) => {
          spendLingshi(s, 1);
          addFavor(s, 'steward', -4);
          log(s, 'omen', '寄卖铺的柜租你只结了一块，铜铃还押在柜底。');
        },
      },
    ],
  },
  {
    id: 'a2e9_white_fee',
    once: true,
    scenes: ['plaza'],
    who: 'elder_su',
    kicker: '第三幕 · 白事',
    ageMin: 30,
    ageMax: 52,
    title: '白事份子',
    body: '内门一位师叔没了，份子钱按辈分摊：外门一块，内门三块。苏持把册子推到你面前，你名字后头已经写了个「三」，墨还没干。册页上墨迹未干，苏持的袖口蹭了一点黑，案角摆着几沓还没有散开的纸钱。门外有人在折白纸，折好的放在竹筐里，筐沿压着一块石头。',
    opts: [
      {
        t: '照数交三块（灵石 −3）',
        cond: (s) => ensure(s).lingshi >= 3,
        res: '苏持在你名字后头点了个朱点，把册子合上。三块灵石压在白封底下，封上写着你的名字。',
        fx: (s) => {
          spendLingshi(s, 3);
          gainMerit(s, 3);
          addFavor(s, 'elder_su', 4);
          log(s, 'deed', '内门办白事，份子按辈分摊，你照内门的数交了三块。');
        },
      },
      {
        t: '只交一块（灵石 −1）',
        cond: (s) => ensure(s).lingshi >= 1,
        res: '苏持没抬头，笔尖在你名字旁顿了一下，还是写了「一」。后头排队的人看着。',
        fx: (s) => {
          spendLingshi(s, 1);
          addFavor(s, 'elder_su', -8);
          log(s, 'omen', '白事份子你只交了一块，名字后头写了个「一」。');
        },
      },
      {
        t: '说手头紧，明年补',
        res: '他把册子抽回去，说记着。第二年你再去，名字已经在「已补」那一栏，钱不是你交的。',
        fx: (s) => {
          ensure(s).karma += 1;
          log(s, 'omen', '白事份子你说手头紧，第二年那笔钱是别人替你垫的。');
        },
      },
    ],
  },
  {
    id: 'a2e9_cinnabar_board',
    once: true,
    scenes: ['alchemy'],
    who: 'chen',
    kicker: '第三幕 · 粉牌',
    ageMin: 30,
    ageMax: 52,
    title: '粉牌上的赊账',
    body: '丹房药柜上挂着一排粉牌，写着谁赊了什么。你那一块还在：半斤朱砂，日期是三年前。管药的陈执事拿鸡毛掸子一路扫过去，独独跳过了这块。',
    opts: [
      {
        t: '补钱（灵石 −2）',
        cond: (s) => ensure(s).lingshi >= 2,
        res: '陈执事把粉牌摘下来，用袖子擦净，翻过来给你看背面——还记着两笔更早的，都是别人的名字。',
        fx: (s) => {
          spendLingshi(s, 2);
          gainMerit(s, 2);
          log(s, 'deed', '丹房粉牌上赊的半斤朱砂，你补了两块灵石。');
        },
      },
      {
        t: '筛药末抵（−1 年）',
        res: '你替丹房筛了一个月的药末，指甲缝三天没洗净。粉牌摘了，朱砂钱从工钱里扣。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          log(s, 'deed', '你在丹房筛了一个月药末，抵了三年前赊的半斤朱砂。');
        },
      },
      {
        t: '装没看见',
        res: '陈执事把掸子挂回钉子上，粉牌还在。年底盘点，他把那块翻过去，字朝里。',
        fx: (s) => {
          ensure(s).karma += 1;
          log(s, 'omen', '丹房粉牌上你赊的朱砂一直没结，年底被翻过去字朝里。');
        },
      },
    ],
  },
  {
    id: 'a2e9_bad_pill',
    once: true,
    scenes: ['alchemy'],
    who: 'w_05',
    kicker: '第三幕 · 找上门',
    ageMin: 30,
    ageMax: 52,
    title: '那炉丹',
    body: '一个落魄散修在丹房门口堵住你，从怀里掏出半颗发黑的丹，说是十年前在你这买的。他不要赔命，只要当年那两块灵石。',
    opts: [
      {
        t: '退他两块（灵石 −2）',
        cond: (s) => ensure(s).lingshi >= 2,
        res: '他把半颗丹放在你手里，拿了两块灵石就走。丹在掌心碎了，一股焦味。',
        fx: (s) => {
          spendLingshi(s, 2);
          gainMerit(s, 3);
          log(s, 'deed', '十年前卖出去的半颗坏丹被找回来，你退了两块灵石。');
        },
      },
      {
        t: '说不是你的丹',
        res: '他把丹收回去，看了你半晌，说那就算了。往后在坊市碰见，他绕着走。',
        fx: (s) => {
          ensure(s).karma += 1;
          log(s, 'omen', '找上门的坏丹，你说不是你的。');
        },
      },
      {
        t: '带他去找陈执事验（−1 年）',
        res: '陈执事把丹掰开闻了闻，说火候差两分，吃不坏人。散修拿着验单走了，没再提钱。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 2);
          addFavor(s, 'chen', 4);
          log(s, 'deed', '你带散修去丹房验了那半颗坏丹，陈执事说火候差两分。');
        },
      },
    ],
  },
  {
    id: 'a2e9_copy_rate',
    once: true,
    scenes: ['library'],
    who: 'lib_clerk',
    kicker: '第三幕 · 抄本',
    ageMin: 30,
    ageMax: 52,
    title: '一页两文',
    body: '藏经阁收抄本，按页给钱。老执事翻完你交的二十页，把价从一页三文压到两文，说新来的抄书人字更齐。旁边那摞新抄本还没上架。',
    opts: [
      {
        t: '接了两文（灵石 +2）',
        res: '老执事数出四十文，用麻绳串好。你接过来，绳子勒手。',
        fx: (s) => {
          addLingshi(s, 2);
          log(s, 'omen', '你交的二十页抄本被压到一页两文，还是接了。');
        },
      },
      {
        t: '抱回去（悟 +1）',
        res: '你把二十页重新摞齐，抱回屋。老执事没拦，只说下个月还收。你在灯下把字又写了一遍。',
        fx: (s) => {
          ensure(s).wu += 1;
          log(s, 'omen', '抄本被压价，你抱回屋，没卖。');
        },
      },
      {
        t: '挑新抄本的错字（−1 年）',
        res: '你翻了一夜，挑出七个错字。老执事看完，把那摞抄本撤了，工钱还是没提。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'lib_clerk', -8);
          log(s, 'omen', '你花一夜挑出新抄本的七个错字，老执事撤了那摞，工钱没提。');
        },
      },
    ],
  },
  {
    id: 'a2e9_repair_quote',
    once: true,
    scenes: ['sword'],
    who: 'smith',
    kicker: '第三幕 · 铁匠铺',
    ageMin: 30,
    ageMax: 50,
    title: '换个剑格',
    body: '铁匠石大壮把你的剑翻来覆去看，说剑格裂了，换一个要三块灵石。旁边一个年轻弟子笑了一声，说这把剑连剑格都不值三块。',
    opts: [
      {
        t: '换（灵石 −3）',
        cond: (s) => ensure(s).lingshi >= 3,
        res: '石大壮把旧剑格敲下来，裂口里全是黑锈。新的是黄铜的，握着比原来沉。',
        fx: (s) => {
          spendLingshi(s, 3);
          ensure(s).swordIntent = Math.min(30, (ensure(s).swordIntent || 0) + 1);
          log(s, 'bond', '你花三块灵石换了个黄铜剑格，旧剑格里全是黑锈。');
        },
      },
      {
        t: '自己用麻绳缠（−1 年）',
        res: '你回去把剑格缠了十几圈，缠得比原来粗。练剑时绳子磨断过两回。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          log(s, 'omen', '剑格裂了，你用麻绳缠了十几圈。');
        },
      },
      {
        t: '只磨不换（灵石 −1）',
        cond: (s) => ensure(s).lingshi >= 1,
        res: '石大壮磨了半炷香，裂口还在。他说撑不了几年，把剑递还给你。',
        fx: (s) => {
          spendLingshi(s, 1);
          log(s, 'omen', '剑格裂了，你只让石大壮磨了磨，没换。');
        },
      },
    ],
  },
  {
    id: 'a2e9_trap',
    once: true,
    scenes: ['forest'],
    who: 'peiqi',
    kicker: '第三幕 · 药圃',
    ageMin: 32,
    ageMax: 55,
    title: '锈住的铁夹',
    body: '裴七蹲在药圃边，脚边放着一只锈住的铁夹，齿上还挂着布条。他说这是你早年下的，去年夹了他家的狗。布条是从他裤脚上撕的。铁夹的弹簧锈成一块，夹齿间卡着几根干了的黄毛，裴七的裤脚还缺着那一块。他蹲在那儿，手背上的药草汁还没洗，指缝里发绿。',
    opts: [
      {
        t: '赔药钱（灵石 −3）',
        cond: (s) => ensure(s).lingshi >= 3,
        res: '裴七收了灵石，把铁夹踢到一边，说狗没死，瘸了。你再去看，那只狗见了你夹着尾巴。',
        fx: (s) => {
          spendLingshi(s, 3);
          gainMerit(s, 3);
          log(s, 'deed', '早年下的铁夹夹伤了裴七家的狗，你赔了三块药钱。');
        },
      },
      {
        t: '把夹子拆了背下山（−1 年）',
        res: '你用石头把铁夹砸开，锈片崩进草里。裴七看着，没说要钱。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 2);
          addFavor(s, 'peiqi', 8);
          log(s, 'bond', '你把早年下的铁夹砸开背下山，裴七没再提狗的事。');
        },
      },
      {
        t: '认下，但不赔',
        res: '你说夹子是你的，狗的事改日再说。裴七等了一会儿，把夹子收进背篓。',
        fx: (s) => {
          ensure(s).karma += 1;
          log(s, 'omen', '你认了那只夹伤狗的旧铁夹，钱没赔。');
        },
      },
    ],
  },
  {
    id: 'a2e9_road_grave',
    once: true,
    scenes: ['map'],
    who: 'red_blade',
    kicker: '第三幕 · 路边',
    ageMin: 32,
    ageMax: 55,
    title: '路边的土包',
    body: '山道加宽，要平掉路边一个土包。走镖的宋绫蹲下看了看，说底下埋的是个外乡人，没碑，土里只插着半截木牌。她问你认不认得。土包上压着几块碎石，半截木牌被雨泡得发黑，牌上的字已经辨不出。宋绫用靴尖拨了拨土，露出底下一点布角，布已经烂成丝。',
    opts: [
      {
        t: '出钱迁到坡上（灵石 −3）',
        cond: (s) => ensure(s).lingshi >= 3,
        res: '你请人挖开，骨头收进一个陶罐，埋在坡上的松树下。宋绫在新土前插了块木牌，字是她写的。',
        fx: (s) => {
          spendLingshi(s, 3);
          gainMerit(s, 4);
          log(s, 'deed', '山道加宽要平掉路边土包，你出钱把外乡人的骨头迁到坡上。');
        },
      },
      {
        t: '让镖队绕过去（−1 年）',
        res: '你跟着镖队多绕了半里，路从土包外侧拐了个弯。宋绫说这样工钱得多算。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 2);
          log(s, 'bond', '山道加宽，你让镖队绕开路边那座土包。');
        },
      },
      {
        t: '说不认得，平了吧',
        res: '土包平了，木牌不知被谁捡走。新路压过去，下雨天那里比别处干得快。',
        fx: (s) => {
          ensure(s).karma += 1;
          log(s, 'evil', '路边那座外乡人的土包，你说不认得，让人平了。');
        },
      },
    ],
  },
];
