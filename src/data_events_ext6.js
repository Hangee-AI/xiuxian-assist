/* 灵墟 · 事件卡扩展包 6（协作者内容区：E-08 暮年/收束/回响 · 50–80 岁 · 24 张，map/realm/tribulation/forest；lead 只做接线，勿动 data_act2.js / data_early.js / data_mid.js 等已有文件）
 *
 * 写法完全照搬 src/data_events_ext3.js 与 src/data_act2.js：在数组里写卡，字段只用既有字段：
 *   { id: 'a2e6_<slug>', once: true, scenes: ['gate'|'plaza'|'map'|'library'|'alchemy'|'sword'|'realm'|'forest'|'tribulation'], ageMin, ageMax, kicker: '第X幕 · 小标题', title, body, opts: [{ t, res, fx }] }
 * 硬性：每张卡必须有代价/取舍（spend(s,1) / 灵石 / 好感− / 业力+ / 失去机会）；数值克制（功德 <=8、悟 <=2、业力 ±1、灵石 ±2~4）；
 *   log kind 只用 deed/bond/evil/omen（life.KIND 里没有 grudge）；不新增 NPC/物品/系统字段；id 前缀 a2e6_，全库唯一。
 * 题材：旧账上门 / 旧人最后一面 / 交代后事 / 最后一件小事；避开 a2e3_ 的暮年回望卡。
 * 已由 src/life.js 并入 EVENTS 池，写入即生效。规范见 docs/COLLAB_BRIEF_FOR_ASSISTANT.md §7 与 docs/handoff/TASKS_WAVE3.md。
 * 自检：node --check src/data_events_ext6.js；node scripts/validate-content.mjs；node scripts/sim-events.mjs 40。
 */
import { ensure, spend, spendLingshi, gainMerit } from './life.js';

const log = (s, kind, text) => {
  const e = ensure(s);
  e.chronicle.push({ year: e.year, kind, text });
};
const mark = (s, k) => {
  ensure(s).story.flags[k] = ensure(s).year;
};

export const EVENTS_EXT6 = [
  {
    id: 'a2e6_map_debt_paper',
    once: true,
    scenes: ['map'],
    kicker: '第五幕 · 驿路',
    ageMin: 52,
    ageMax: 80,
    title: '那张借据',
    body: '驿路上有人拦你，从怀里摸出一张纸。纸边磨软了，上头是你的名字，还有三十年前借的一袋干粮。他说这是他父亲留下的，父亲去年冬天没了，临走让他把这张纸还掉。他把纸递过来，手停在半空，没催，也没收回去。纸上那行字已经洇开，折痕里夹着一点干了的麦壳，他拇指按着纸角，指甲缝里有泥。驿路边的车辙积着水，他脚上的草鞋湿了一半。',
    opts: [
      {
        t: '按纸上写的还，多还一袋（灵石 −4）',
        res: '你去驿站买了一袋，连纸一起交给他。他没接纸，只把干粮抱在怀里，说父亲要是知道，会骂他多事。',
        fx: (s) => {
          spendLingshi(s, 4);
          gainMerit(s, 5);
          mark(s, 'a2e6_map_debt_paper');
          log(s, 'deed', '三十年前一张借粮的纸找上门，你按数还了，又多还一袋。');
        },
      },
      {
        t: '说记不清了（业力 +1）',
        res: '他把纸收回去，折好，说那就当他父亲记错了。走的时候他回头看了一眼，你站在原处，看他的草鞋踩过车辙水。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e6_map_debt_paperb');
          log(s, 'evil', '三十年前的借据找上门，你说记不清了。');
        },
      },
      {
        t: '收下纸，跟他去坟前（−1 年）',
        res: '坟在驿路北边的坡上，土还新。你把纸在坟前烧了，灰飘起来又落下。他在旁边站着，一句话也没说。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 6);
          ensure(s).wu += 1;
          mark(s, 'a2e6_map_debt_paperc');
          log(s, 'deed', '借据找上门，你收下纸，跟他去他父亲坟前烧了。');
        },
      },
    ],
  },
  {
    id: 'a2e6_map_last_call',
    once: true,
    scenes: ['map'],
    kicker: '第五幕 · 旧村',
    ageMin: 50,
    ageMax: 78,
    title: '图上那个村',
    body: '舆图上有个村子，你三十年前在那里住过一冬。你按图走过去，村口的槐树还在，树下搭了白布棚。有人在门口烧纸。你问了名字，烧纸的人说，前天走的，停三天，明天上山。他问你是什么人，你说，路过的。白布棚的绳子拴在槐树根上，风一过，布角翻起来，露出里头一口薄棺。烧纸的盆边搁着半碗冷饭，纸灰飘到碗沿上，没人去拂。',
    opts: [
      {
        t: '留下来守一夜（−1 年）',
        res: '夜里换了几回香。天亮时你帮着抬了棺，绳子勒进肩膀。上山的路，你比他家里人还熟。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 4);
          mark(s, 'a2e6_map_last_call');
          log(s, 'deed', '按图去旧村，赶上旧人出殡，你留下来守了一夜。');
        },
      },
      {
        t: '上完香就走',
        res: '香插进灰里，你退了三步。走到村口，白布棚在后头晃。你想起来，那年冬天他借过你一件棉袄。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e6_map_last_callb');
          log(s, 'deed', '按图去旧村，赶上旧人出殡，你上完香就走了。');
        },
      },
      {
        t: '不进去了，在村口坐坐',
        res: '你坐在槐树下，听见里头有人哭，哭了半炷香就停了。太阳偏西，你起身，鞋底沾了一层纸灰。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2e6_map_last_callc');
          log(s, 'omen', '按图去旧村，赶上旧人出殡，你没进去，在村口坐了半天。');
        },
      },
    ],
  },
  {
    id: 'a2e6_map_teach_way',
    once: true,
    scenes: ['map'],
    kicker: '第五幕 · 指路',
    ageMin: 50,
    ageMax: 76,
    title: '画给后人',
    body: '有人来求一张图，说要去北边的药山，问你路怎么走。你摊开纸，画了一半才想起，自己画的那些岔路，有两条二十年前就塌了。墨在纸上停着，他站在旁边等，手里攥着一双新草鞋，鞋底还没沾过泥。石桌上摊着一张旧纸，纸边用镇石压着，镇石底下还露出半截炭条，炭条断成了两截。他凑近半步，看见那两条塌路，手在草鞋上攥紧了。',
    opts: [
      {
        t: '重新画，把塌的标出来（−1 年）',
        res: '你画了三天，把两条塌路打了叉，又在旁边添了一条绕行的细线。他走的时候，草鞋已经磨了边。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 4);
          mark(s, 'a2e6_map_teach_way');
          log(s, 'deed', '后生求药山的路，你重画一张，把塌掉的两条岔路标了出来。');
        },
      },
      {
        t: '就照记忆画完',
        res: '他接过图，折成四折揣好。半个月后你听说，他在山里绕了两天，从南坡下来的。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e6_map_teach_wayb');
          log(s, 'deed', '后生求路，你照记忆画完，没标那两条塌掉的路。');
        },
      },
      {
        t: '说路没了，劝他别去',
        res: '他站着听完，把纸推回来，说那再想别的法子。走的时候草鞋在门槛上磕了一下，磕掉一块新泥。',
        fx: (s) => {
          gainMerit(s, 3);
          mark(s, 'a2e6_map_teach_wayc');
          log(s, 'deed', '后生求药山的路，你说路没了，劝他别去。');
        },
      },
    ],
  },
  {
    id: 'a2e6_map_unfinished_line',
    once: true,
    scenes: ['map'],
    kicker: '第五幕 · 旧图',
    ageMin: 52,
    ageMax: 80,
    title: '没画完的那条',
    body: '舆图房角落有一卷旧图，是你二十多岁画的，右下角那条支路只画到一半，笔锋断在一处山坳。这些年你路过几次，都没补。管图的说，旧图要清了，月底腾架子。你把图卷拿下来，纸脆得不敢用力。图卷用一根旧布带系着，布带打了死结，解的时候掉出几粒干了的米。你把它铺在案上，断笔处那点墨已经发灰，山坳的名字只剩半边。',
    opts: [
      {
        t: '补完那条路（−1 年）',
        res: '你去了那处山坳，站了半天才认出走势。回来后添了七笔，墨色比旧图新，一眼看得出。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 4);
          mark(s, 'a2e6_map_unfinished_line');
          log(s, 'deed', '你把自己二十岁时没画完的那条支路补完了。');
        },
      },
      {
        t: '照原样交回去',
        res: '你把图卷好，绳结系成当年的打法。月底架子腾空，那卷图不知去了哪里。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e6_map_unfinished_lineb');
          log(s, 'omen', '旧图清架，你没补那条没画完的路，照原样交了回去。');
        },
      },
      {
        t: '把图揣走，不交（业力 +1）',
        res: '你把图卷塞进袖子，管图的没查。回去的路上，纸角一直硌着肋骨。走到山门口，你把它往里又塞了塞。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e6_map_unfinished_linec');
          log(s, 'evil', '清架的旧图，你没交，揣进袖子里带走了。');
        },
      },
    ],
  },
  {
    id: 'a2e6_map_lamp_final',
    once: true,
    scenes: ['map'],
    kicker: '第五幕 · 交灯',
    ageMin: 50,
    ageMax: 78,
    title: '最后一勺油',
    body: '驿站门口那盏灯是你管的，添了二十六年油。接手的年轻人已经来了半个月，站在旁边看你添。灯芯烧短了，油也见了底。他说往后他来添。你手里那只油勺还举着，勺底最后一点油正在往灯里滴。油勺的柄被手磨得发亮，勺沿缺了一小口，灯盏下的桌板有一圈圈旧油印。年轻人手里攥着一块抹布，已经把那截灯台擦过一遍。',
    opts: [
      {
        t: '把最后一点滴完，交勺',
        res: '油滴下去，火苗窜了一下。你把勺递给他，他两手接的。走出十几步，回头看，灯还亮着。',
        fx: (s) => {
          gainMerit(s, 4);
          mark(s, 'a2e6_map_lamp_final');
          log(s, 'deed', '驿站那盏灯你添了二十六年，最后一点油滴完，把勺交了。');
        },
      },
      {
        t: '连勺一起给他，说再来看看（−1 年）',
        res: '你把勺和油壶一并交给他，说灯芯该换了。第二年秋天你回来一趟，灯罩换了新的，火比你那时亮。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          mark(s, 'a2e6_map_lamp_finalb');
          log(s, 'deed', '你把油勺和油壶交给了接手的年轻人。');
        },
      },
      {
        t: '不交，说再添一年',
        res: '你把勺收回怀里。他没争，站了一会儿就走了，走时把灯罩外的烟灰擦了一遍。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2e6_map_lamp_finalc');
          log(s, 'omen', '接手的年轻人要添灯，你没交勺，说再添一年。');
        },
      },
    ],
  },
  {
    id: 'a2e6_map_old_guide',
    once: true,
    scenes: ['map'],
    kicker: '第五幕 · 旧条',
    ageMin: 50,
    ageMax: 80,
    title: '拿路条的人',
    body: '一个年轻人拿着半张路条来找你。路条是你写的，三十年前给一个走不动路的货郎指的道，字迹发淡，边角用米糊粘过。他说那是他外公，外公上月没了，收拾东西时翻出来。他想照这条路走一遍，问你还能不能走。路条背面糊着半张旧米纸，边角硬得翘起来，他把它夹在一本薄册里，翻得很小心。他脚上的鞋还是新的，鞋底纹路深，走一步沾一层土。',
    opts: [
      {
        t: '带他走一段（−1 年）',
        res: '你陪他走到第一个岔口。路上他问外公当年挑的什么担子，你一一说了。分开时他把路条折好，放回怀里。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          ensure(s).wu += 1;
          mark(s, 'a2e6_map_old_guide');
          log(s, 'deed', '货郎的外孙拿着你写的旧路条找来，你带他走了一段。');
        },
      },
      {
        t: '只画个图给他',
        res: '你在他的本子上画了三个岔口，标了水井的位置。他道谢，说这就够了。图上的字，比你当年写得还工整。',
        fx: (s) => {
          gainMerit(s, 3);
          mark(s, 'a2e6_map_old_guideb');
          log(s, 'deed', '货郎的外孙拿着旧路条找来，你只给他画了一张图。');
        },
      },
      {
        t: '说路早没了，劝他回去',
        res: '他站在门口没动，过了一会儿说，那就当替他外公走个念想。他走后，你把那半张路条的样子记了很久。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e6_map_old_guidec');
          log(s, 'deed', '货郎的外孙拿着旧路条找来，你说路没了，劝他回去。');
        },
      },
    ],
  },
  {
    id: 'a2e6_realm_old_companion',
    once: true,
    scenes: ['realm'],
    kicker: '第五幕 · 石室',
    ageMin: 54,
    ageMax: 80,
    title: '石室里的人',
    body: '秘境深处有间石室，你年轻时在那里避过雨。这回进去，里头铺着干草，草上躺着个人，是当年一起进来的那个。他认出你，想坐起来，撑了两次没撑住。他说他在这儿待了十几年，出不去了，腿不行了。石室里有股潮霉味，干草边搁着一只缺口的陶碗，碗底积着黑水。他膝盖上裹着旧布条，布条解开一半，露出肿得发亮的脚踝。',
    opts: [
      {
        t: '背他出去（−1 年）',
        res: '他比看着轻。出秘境时潮水已经退了，石门只剩一道缝。守门的年轻人帮着把人接过去，什么也没问。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 6);
          ensure(s).wu += 1;
          mark(s, 'a2e6_realm_old_companion');
          log(s, 'deed', '秘境石室里遇见当年同入的人，你把他背了出来。');
        },
      },
      {
        t: '留下来陪他几天（−1 年）',
        res: '你们说了三天话，说的都是刚进山那几年。第四天你走时，他让你把干草铺厚些，说夜里凉。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          mark(s, 'a2e6_realm_old_companionb');
          log(s, 'deed', '秘境石室里遇见当年同入的人，你留下陪了他几天。');
        },
      },
      {
        t: '把干粮和水留下，自己走',
        res: '你把袋子放在他手边。他没说谢，只问你外头还有没有那种黄花。你说有，开得比这里晚。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e6_realm_old_companionc');
          log(s, 'omen', '秘境石室里的旧同伴出不去，你留下干粮和水，自己走了。');
        },
      },
    ],
  },
  {
    id: 'a2e6_realm_cached_thing',
    once: true,
    scenes: ['realm'],
    kicker: '第五幕 · 石缝',
    ageMin: 52,
    ageMax: 80,
    title: '寄在石缝里的',
    body: '你走进秘境，石阶第三级旁的缝里塞着一个布包。你当年放的，说回头来取，一放三十年。布已经烂了，里头是一枚铜扣和一张字条。字条上是你的字：等我回来。后头还有一行，不是你写的。布包里除了铜扣和字条，还裹着半截干枯的草茎，铜扣上的绿锈蹭在纸角。石缝里潮气重，指尖摸进去，壁上粘着一层滑腻的青苔。',
    opts: [
      {
        t: '把东西带出去（−1 年）',
        res: '你把铜扣和字条分开收好。出秘境后，你对着那行字看了很久，认出了一种很旧的写法。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2e6_realm_cached_thing');
          log(s, 'deed', '石缝里三十年前寄存的布包，你带了出去。');
        },
      },
      {
        t: '照原样塞回去',
        res: '你把布包重新塞进缝里，外头垫了一块石头。走的时候你想，下回再来，也许就找不着这级台阶了。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e6_realm_cached_thingb');
          log(s, 'omen', '石缝里的旧布包，你看过，又照原样塞了回去。');
        },
      },
      {
        t: '烧了字条，铜扣留在缝里（业力 +1）',
        res: '字条烧得很快，火苗在石缝里跳了一下。你把铜扣往里推了推，推得看不见为止。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e6_realm_cached_thingc');
          log(s, 'evil', '石缝里的旧字条，你烧了，铜扣留在原处。');
        },
      },
    ],
  },
  {
    id: 'a2e6_realm_spring_tell',
    once: true,
    scenes: ['realm'],
    kicker: '第五幕 · 那眼泉',
    ageMin: 50,
    ageMax: 78,
    title: '那眼泉',
    body: '秘境里有眼泉，水是温的，能洗伤口。这么多年你没跟人说过。这回带了个后辈进来，他跟在后面，鞋磨破了。走到岔口，他问往哪边走，一条是石阶，一条是水声。你在岔口站住，手在袖子里攥了一下。后辈的脚后跟已经磨破，走一步停一下，鞋里向外渗着血水。你把袖口往上卷了卷，手腕上的旧疤被风一吹，起了一层细栗。',
    opts: [
      {
        t: '带他去泉边，把位置交给他（−1 年）',
        res: '他在泉边洗了脚，问这水能不能喝。你说能。回去的路上，他把泉的位置在图上标了出来。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          ensure(s).wu += 1;
          mark(s, 'a2e6_realm_spring_tell');
          log(s, 'deed', '秘境里那眼温泉，你带后辈去了，把位置交给了他。');
        },
      },
      {
        t: '只说水声那边别去',
        res: '他哦了一声，跟着你走石阶。走到一半他回头看了一眼水声的方向，什么也没再问。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e6_realm_spring_tellb');
          log(s, 'omen', '后辈问岔口往哪走，你只说水声那边别去。');
        },
      },
      {
        t: '让他自己选，不说',
        res: '他站了一会儿，往水声那边去了。你没拦，也没跟。半个时辰后他回来，裤脚是湿的，说里头有眼泉。',
        fx: (s) => {
          gainMerit(s, 3);
          mark(s, 'a2e6_realm_spring_tellc');
          log(s, 'deed', '岔口上你让后辈自己选，没告诉他泉在哪。');
        },
      },
    ],
  },
  {
    id: 'a2e6_realm_loose_brick',
    once: true,
    scenes: ['realm'],
    kicker: '第五幕 · 一块砖',
    ageMin: 50,
    ageMax: 80,
    title: '松了的那块砖',
    body: '出秘境的石阶有一块砖松了，踩上去会晃。你第一次来时就松，如今松得更厉害，边角塌下去一指。后面的人一个个踩过去，没人停。你在砖边蹲下，手指抠进缝里，缝里全是湿土。砖下的湿土里混着细砂，你抠一下，指缝里嵌进一小块碎瓦碴。后面的人从你背上跨过去，鞋底带下一撮泥，正落在砖面上。',
    opts: [
      {
        t: '找块石头垫平（−1 年）',
        res: '你在坡下找了块薄石，敲了半天才塞进去。再踩上去，不晃了，只是垫的石比旁边的砖高一点。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2e6_realm_loose_brick');
          log(s, 'deed', '出秘境石阶上那块松砖，你找了石头垫平。');
        },
      },
      {
        t: '记下来，报给守门人',
        res: '守门的年轻人拿笔记在册子边上，说回头让人来修。你走出几步，听见他又念了一遍那条记，怕忘。',
        fx: (s) => {
          gainMerit(s, 3);
          mark(s, 'a2e6_realm_loose_brickb');
          log(s, 'deed', '石阶上那块松砖，你报给了守门人。');
        },
      },
      {
        t: '站起来走了',
        res: '你走出几步，听见身后有人踩上那块砖，砖响了一声。你没回头，潮水在门后头响。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2e6_realm_loose_brickc');
          log(s, 'omen', '石阶上那块松砖，你蹲下看了看，站起来走了。');
        },
      },
    ],
  },
  {
    id: 'a2e6_realm_new_keeper',
    once: true,
    scenes: ['realm'],
    kicker: '第五幕 · 换人',
    ageMin: 52,
    ageMax: 80,
    title: '换了人守门',
    body: '秘境门口换了守门人，是个二十来岁的年轻人。你问原来那个呢，他说是他师父，去年冬天没的，埋在门后那片坡上。他把门侧的规矩牌扶正，动作和他师父一模一样，扶完还退半步看一眼。年轻人腰间别着师父留下的旧钥匙，钥匙串上多了个新打的铜环，颜色还亮。规矩牌上的字被雨水冲淡，他用袖子擦过一遍，才把它扶正。',
    opts: [
      {
        t: '去坡上看看（−1 年）',
        res: '坟不大，前头压着一块石头，石头上没刻字。你把带来的干粮掰了一半放在石头上，站了一会儿。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          mark(s, 'a2e6_realm_new_keeper');
          log(s, 'deed', '旧守门人去了，你到门后坡上他的坟前站了一会儿。');
        },
      },
      {
        t: '把旧守门人爱喝的那口酒留给徒弟（灵石 −3）',
        res: '年轻人接过酒，愣了一下，说他师父不喝酒。说完又改口，说喝，就是不让别人看见。他把酒塞进柜子最里头。',
        fx: (s) => {
          spendLingshi(s, 3);
          gainMerit(s, 4);
          mark(s, 'a2e6_realm_new_keeperb');
          log(s, 'deed', '旧守门人去了，你买了一壶酒留给他徒弟。');
        },
      },
      {
        t: '什么也不说，进秘境',
        res: '年轻人替你开了门。走到石阶中段，你才想起，旧守门人每回都要叮嘱一句潮水。这回没人说。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e6_realm_new_keeperc');
          log(s, 'omen', '守门人换了徒弟，你没多问，进了秘境。');
        },
      },
    ],
  },
  {
    id: 'a2e6_realm_scratch_name',
    once: true,
    scenes: ['realm'],
    kicker: '第五幕 · 壁上名',
    ageMin: 50,
    ageMax: 78,
    title: '刻在墙上的名',
    body: '秘境壁上刻着许多名字，你的是最深的一个，当年刻了三遍。旁边新刻了几个，笔画很浅，有的只刻了一半。你摸着那三个字，石粉落在指尖。守门的年轻人在门口等，说潮水还有一刻钟就退完。壁上的名字有的被水汽泡得起皮，刻痕里积着细沙，最浅的那几个已经认不全。你从怀里摸出一块尖石，在掌心掂了掂，石尖还带着旧泥。',
    opts: [
      {
        t: '把自己的名字描深一遍（−1 年）',
        res: '你找了块尖石，一笔一笔描。描到最后一笔，潮水已经在退了。出门时你回头，那三个字在暗处也看得清。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          mark(s, 'a2e6_realm_scratch_name');
          log(s, 'deed', '秘境壁上自己的名字，你找石头描深了一遍。');
        },
      },
      {
        t: '把自己的名字磨平（−1 年）',
        res: '磨了很久，石面磨出一块浅坑。你把石粉吹掉，那面壁上就再没有你的名字了。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 4);
          mark(s, 'a2e6_realm_scratch_nameb');
          log(s, 'deed', '秘境壁上自己的名字，你磨平了。');
        },
      },
      {
        t: '什么也不做，摸一摸就走',
        res: '你摸了一下那三个字，指腹上沾了石粉。出门时潮水刚退，门缝里透出一线天光。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e6_realm_scratch_namec');
          log(s, 'omen', '秘境壁上自己的名字，你摸了一下，没有动。');
        },
      },
    ],
  },
  {
    id: 'a2e6_trib_debt_claim',
    once: true,
    scenes: ['tribulation'],
    kicker: '第五幕 · 台下的账',
    ageMin: 52,
    ageMax: 80,
    title: '台下讨东西的人',
    body: '台下站着个人，等你下来。他手里捏着一截断了的剑穗，说这穗子是你三十年前从他师父剑上扯下来的。他师父上月没的，临终提了一句。他把断穗递过来，说不要赔，只问一句为什么。台边风大，穗子在他手里抖。',
    opts: [
      {
        t: '把当年的事说清（−1 年）',
        res: '你说那年争一把剑，你输了，走的时候扯了穗子。他听完，把断穗收回怀里，说师父没提这一段。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          mark(s, 'a2e6_trib_debt_claim');
          log(s, 'deed', '旧人的徒弟拿着断剑穗来问，你把当年的事说清了。');
        },
      },
      {
        t: '说记不得了（业力 +1）',
        res: '他看了你一会儿，把断穗折了一折，塞进口袋。转身走的时候，他肩膀撞了你一下，很轻。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e6_trib_debt_claimb');
          log(s, 'evil', '旧人的徒弟拿着断剑穗来问，你说记不得了。');
        },
      },
      {
        t: '接过断穗，替他师父挂回台边（−1 年）',
        res: '台边有一排旧钉，你把穗子系在最靠里那颗上。系完退两步看，风吹起来，它就跟着动。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 6);
          ensure(s).wu += 1;
          mark(s, 'a2e6_trib_debt_claimc');
          log(s, 'deed', '断剑穗你接了过来，系在渡劫台边的旧钉上。');
        },
      },
    ],
  },
  {
    id: 'a2e6_trib_last_opponent',
    once: true,
    scenes: ['tribulation'],
    kicker: '第五幕 · 同台',
    ageMin: 54,
    ageMax: 80,
    title: '最后一次同台',
    body: '排期册上你和他排在同一日。你们年轻时比过七场，你输了四场。他比你大三岁，这回上台要人扶着走。他见了你，先笑，说这回总该分个输赢了。台下的人在看，风把台边的旗吹得直响，像当年一样。',
    opts: [
      {
        t: '上台前扶他一把（功德 +4）',
        res: '他手搭在你胳膊上，走完最后几级石阶。到了台上，他把手拿开，站得很直。你们谁也没提输赢。',
        fx: (s) => {
          gainMerit(s, 4);
          mark(s, 'a2e6_trib_last_opponent');
          log(s, 'deed', '最后一次同台，上台前你扶了他一把。');
        },
      },
      {
        t: '跟执事说，把他换到前面（−1 年）',
        res: '执事改了册子。他上台时回头找你，你在人群里点了一下头。他上去了，下来的时候脚步比上去稳。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          mark(s, 'a2e6_trib_last_opponentb');
          log(s, 'deed', '最后一次同台，你请执事把他的次序换到了前面。');
        },
      },
      {
        t: '什么也不做，各上各的',
        res: '他先上。雷落下来的时候你站在台下，像年轻时那样数着。数到第七道，台上没动静了。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2e6_trib_last_opponentc');
          log(s, 'omen', '最后一次同台，你什么也没做，各上各的。');
        },
      },
    ],
  },
  {
    id: 'a2e6_trib_words_plaque',
    once: true,
    scenes: ['tribulation'],
    kicker: '第五幕 · 木牌',
    ageMin: 52,
    ageMax: 80,
    title: '托人带的木牌',
    body: '上台前你要交代的事写在木牌背面，写完才发现，能托的人一个都不在山上。守台老人坐在石墩上，问你写完了没有。木牌正面是排期，背面是你那几行字，笔迹抖，最后一字的墨洇开了一小片。',
    opts: [
      {
        t: '托守台老人（−1 年）',
        res: '他接过去，没看背面，塞进怀里。你说上头写了什么，他说不用讲，等他找着人再讲。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2e6_trib_words_plaque');
          log(s, 'deed', '上台前写下的木牌，你托给了守台老人。');
        },
      },
      {
        t: '把木牌烧了',
        res: '木牌烧起来有股漆味。老人看着火，说烧了也好，省得有人照着做。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e6_trib_words_plaqueb');
          log(s, 'omen', '上台前写下的木牌，你烧了。');
        },
      },
      {
        t: '自己带着上台',
        res: '你把木牌塞进衣襟，上台时硌着胸口。雷落下来的时候，你摸了一下那块木头，还是温的。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 3);
          mark(s, 'a2e6_trib_words_plaquec');
          log(s, 'deed', '上台前写下的木牌，你自己带着上了台。');
        },
      },
    ],
  },
  {
    id: 'a2e6_trib_flat_stone',
    once: true,
    scenes: ['tribulation'],
    kicker: '第五幕 · 台角',
    ageMin: 50,
    ageMax: 78,
    title: '台角那块石头',
    body: '台角有块石头，谁歇脚都坐它。你坐了三十年，石面被磨得发亮。这回上台前你去看，石头裂了一道缝，坐上去晃。守台老人说，回头换一块，就是没空去搬，山下那块青石太重。',
    opts: [
      {
        t: '自己去山下搬一块（−1 年）',
        res: '石头搬上来花了半天，肩膀压出一道红。老人坐上去试了试，说这块稳，就是凉。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2e6_trib_flat_stone');
          log(s, 'deed', '台角裂了的那块石头，你从山下搬了一块换上。');
        },
      },
      {
        t: '把裂缝用土填上',
        res: '你捧了几捧湿土填进去，踩实。第二天土干了，裂口又露出来，只是浅了些。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e6_trib_flat_stoneb');
          log(s, 'deed', '台角裂了的那块石头，你用土把缝填上了。');
        },
      },
      {
        t: '不换了，还能坐',
        res: '你坐上去，石头晃了一下。老人看了一眼，没说话，把自己的蒲团挪到你旁边。',
        fx: (s) => {
          gainMerit(s, 1);
          mark(s, 'a2e6_trib_flat_stonec');
          log(s, 'omen', '台角那块石头裂了，你说还能坐，没有换。');
        },
      },
    ],
  },
  {
    id: 'a2e6_trib_heir_ask',
    once: true,
    scenes: ['tribulation'],
    kicker: '第五幕 · 一句话',
    ageMin: 52,
    ageMax: 80,
    title: '他儿子来问一句',
    body: '一个中年人拦在台下的路口，说他父亲当年和你一同进山，没下来。他问的只有一句：他最后说过什么。你记得那天的雷，记得台边的旗，记得他上去时没回头。话到嘴边，风把旗吹得响了一下。',
    opts: [
      {
        t: '照实说（−1 年）',
        res: '你说他上去前讲了一句，说家里那亩地别卖。中年人低下头，过了很久才说，地早卖了，卖在他小时候。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          mark(s, 'a2e6_trib_heir_ask');
          log(s, 'deed', '旧同门的儿子来问父亲最后说了什么，你照实说了。');
        },
      },
      {
        t: '说他走得很稳',
        res: '中年人道了谢，走的时候腰比来时直。你站在路口，想起那天他上去时腿其实是抖的。',
        fx: (s) => {
          gainMerit(s, 3);
          mark(s, 'a2e6_trib_heir_askb');
          log(s, 'deed', '旧同门的儿子来问父亲最后说了什么，你说他走得很稳。');
        },
      },
      {
        t: '说记不清了（业力 +1）',
        res: '他点点头，说也是，这么些年了。他走远后你才想起，那句话你其实一直记着，一个字都没忘。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e6_trib_heir_askc');
          log(s, 'evil', '旧同门的儿子来问，你说记不清了。');
        },
      },
    ],
  },
  {
    id: 'a2e6_trib_last_water',
    once: true,
    scenes: ['tribulation'],
    kicker: '第五幕 · 一壶水',
    ageMin: 50,
    ageMax: 80,
    title: '台上最后一壶水',
    body: '守台老人这半月咳得厉害，说话要停下来喘。你上台前烧了一壶水，灌进他那只旧陶壶，壶嘴上缺了一块。他接过去，先没喝，把壶放在石墩边，说放着，回头喝。台边的旗在响，轮到你上去了。',
    opts: [
      {
        t: '看着他喝完再上台（−1 年）',
        res: '他喝得很慢，喝了半壶就放下。你上台时迟了一刻，执事没说什么，只把香重新点了一根。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2e6_trib_last_water');
          log(s, 'deed', '上台前你烧了一壶水，看着守台老人喝完半壶才上台。');
        },
      },
      {
        t: '把壶留给他，自己上',
        res: '你转身就走。下来的时候壶还在石墩边，水凉了，壶嘴那块缺口朝着天。',
        fx: (s) => {
          gainMerit(s, 3);
          mark(s, 'a2e6_trib_last_waterb');
          log(s, 'deed', '上台前你把一壶水留给守台老人，自己上了台。');
        },
      },
      {
        t: '把壶带走，说回来再烧',
        res: '你提着壶上台，壶在手里晃。下来时老人还坐在原处，看见壶，说了一句：还热着吗。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e6_trib_last_waterc');
          log(s, 'omen', '那壶水你提上了台，说回来再烧。');
        },
      },
    ],
  },
  {
    id: 'a2e6_forest_cut_tree',
    once: true,
    scenes: ['forest'],
    kicker: '第五幕 · 树桩',
    ageMin: 50,
    ageMax: 80,
    title: '那棵被砍的树',
    body: '守林人在林口等你，手里捏着一块木片，说是从一棵倒了的树桩上劈下来的。那棵树是你三十年前砍的，为了给迷路的人腾路。他说树桩还在，年轮数到四十就断了。他把木片递过来，木纹很密，边缘还带着一点红。',
    opts: [
      {
        t: '认下来，赔三块灵石（灵石 −3）',
        res: '他接过灵石，数也没数。木片他没收，塞回你手里，说留着吧，木头是好木头。',
        fx: (s) => {
          spendLingshi(s, 3);
          gainMerit(s, 4);
          mark(s, 'a2e6_forest_cut_tree');
          log(s, 'deed', '三十年前砍的那棵树，守林人找上来，你认了，赔了三块灵石。');
        },
      },
      {
        t: '说树是自己倒的（业力 +1）',
        res: '他看了你一会儿，把木片收回怀里，说那就算了。走的时候他绕过那截树桩，没跨过去。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e6_forest_cut_treeb');
          log(s, 'evil', '三十年前砍的那棵树，守林人找上来，你说树是自己倒的。');
        },
      },
      {
        t: '跟他去看树桩（−1 年）',
        res: '树桩齐膝高，断面已经发黑，年轮一圈圈数得清。你数到四十，他说，差不多就这些年。',
        fx: (s) => {
          spend(s, 1);
          ensure(s).wu += 1;
          gainMerit(s, 5);
          mark(s, 'a2e6_forest_cut_treec');
          log(s, 'deed', '三十年前砍的那棵树，你跟守林人去看了树桩。');
        },
      },
    ],
  },
  {
    id: 'a2e6_forest_sick_hunter',
    once: true,
    scenes: ['forest'],
    kicker: '第五幕 · 猎棚',
    ageMin: 52,
    ageMax: 80,
    title: '棚里的老猎户',
    body: '林中那座猎棚还在，梁上挂着两张旧皮子。老猎户躺在草铺上，认得你，叫不出名字，只抬手指了指梁上。他喉咙里有声音，说不成句。火塘里的灰是冷的，棚外的雨下得很密。',
    opts: [
      {
        t: '生火，守到雨停（−1 年）',
        res: '火生起来，棚里暖了些。他睡了一会儿，醒来喝了半碗水。雨停时他说了一句，你听清了，是问你吃没吃。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          mark(s, 'a2e6_forest_sick_hunter');
          log(s, 'deed', '猎棚里的老猎户病着，你生火守到雨停。');
        },
      },
      {
        t: '下山叫人来（−1 年）',
        res: '你带了两个人上来，用门板抬他下山。走到半路他醒了，问这是去哪，没人答他。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          mark(s, 'a2e6_forest_sick_hunterb');
          log(s, 'deed', '猎棚里的老猎户病着，你下山叫人来抬他。');
        },
      },
      {
        t: '把干粮留下就走',
        res: '你把饼放在他手边，他抬手碰了一下，没抓住。下山时雨小了，林道上全是水。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e6_forest_sick_hunterc');
          log(s, 'omen', '猎棚里的老猎户病着，你留下干粮就走了。');
        },
      },
    ],
  },
  {
    id: 'a2e6_forest_teach_marks',
    once: true,
    scenes: ['forest'],
    kicker: '第五幕 · 记号绳',
    ageMin: 50,
    ageMax: 78,
    title: '记号交给谁',
    body: '林口的记号绳一共十七处，哪处该拐，哪处有陷坑，你都记着。接班的年轻人来了三天，绳结还认不全。他把绳子在手里绕来绕去，问你，最里头那处为什么打了双结。',
    opts: [
      {
        t: '带他走一遍，一处一处说（−1 年）',
        res: '十七处走到天黑才走完。回到林口，他把绳结重新打了一遍，双结打得比你紧。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 6);
          ensure(s).wu += 1;
          mark(s, 'a2e6_forest_teach_marks');
          log(s, 'deed', '你把林口十七处记号绳带着接班的年轻人走了一遍。');
        },
      },
      {
        t: '只把双结那处说清',
        res: '你说那里埋过人，绕开走。他点点头，把双结又摸了一遍，手指在那个结上停了很久。',
        fx: (s) => {
          gainMerit(s, 3);
          mark(s, 'a2e6_forest_teach_marksb');
          log(s, 'deed', '接班的年轻人问双结，你只把那一处说清了。');
        },
      },
      {
        t: '让他自己摸',
        res: '他一个人进林，半天后出来，鞋上全是泥，说走岔了一次，绕回来了。你说走岔一次也好，记得住。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e6_forest_teach_marksc');
          log(s, 'deed', '接班的年轻人认不全记号绳，你让他自己进林去摸。');
        },
      },
    ],
  },
  {
    id: 'a2e6_forest_last_knot',
    once: true,
    scenes: ['forest'],
    kicker: '第五幕 · 那个结',
    ageMin: 52,
    ageMax: 80,
    title: '最后那个结',
    body: '你走到林子最深处，那棵树上还系着你二十岁时打的结。绳子早就硬了，颜色褪成灰白，结还是那个打法。你伸手去解，指甲抠进绳缝，绳屑掉在鞋面上。树比你记得的粗，也比你记得的静。',
    opts: [
      {
        t: '解开，把绳收走（−1 年）',
        res: '结解到一半卡住了，你用小刀割断最后一缕。绳子握在手里，比看着短。回去的路上你没再回头。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 3);
          mark(s, 'a2e6_forest_last_knot');
          log(s, 'deed', '林中最深处那个二十岁时打的结，你解开了。');
        },
      },
      {
        t: '重新系紧（−1 年）',
        res: '你把松掉的那几圈一圈圈收回来，重新系紧。系完退两步看，绳结比原来小了一点。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          ensure(s).wu += 1;
          mark(s, 'a2e6_forest_last_knotb');
          log(s, 'deed', '林中那个旧绳结松了，你重新系紧了。');
        },
      },
      {
        t: '摸一摸，不解了',
        res: '你在树边站了一会儿，把手收回来。出林时天快黑了，那棵树在后头，一直没有响动。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e6_forest_last_knotc');
          log(s, 'omen', '林中那个旧绳结，你摸了摸，没有解。');
        },
      },
    ],
  },
  {
    id: 'a2e6_forest_buried_thing',
    once: true,
    scenes: ['forest'],
    kicker: '第五幕 · 油布包',
    ageMin: 50,
    ageMax: 80,
    title: '树下挖出来的',
    body: '有人在你常走的那条林道边挖出一样东西，用油布包着，托守林人转交给你。你打开，是一只旧罗盘，指针卡住了，壳上刻着别人的名字。你认得这个名字，也认得这只罗盘是谁埋的，埋的时候你就在旁边。',
    opts: [
      {
        t: '送去给名字上的人（−1 年）',
        res: '那人住在山下的镇上，见了罗盘，先没接，问是从哪里挖出来的。你说了地方，他才伸手。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 5);
          mark(s, 'a2e6_forest_buried_thing');
          log(s, 'deed', '林道边挖出的旧罗盘，你照名字送还给了人。');
        },
      },
      {
        t: '埋回原处',
        res: '你在原处挖了个坑，把油布包放进去，土踩实。走的时候你在树上做了个记号，做完又抹掉了。',
        fx: (s) => {
          gainMerit(s, 3);
          mark(s, 'a2e6_forest_buried_thingb');
          log(s, 'deed', '林道边挖出的旧罗盘，你埋回了原处。');
        },
      },
      {
        t: '留下罗盘，不声张（业力 +1）',
        res: '你把罗盘塞进箱子最底下。夜里开箱取东西，看见它躺在那里，指针还是卡着的。',
        fx: (s) => {
          ensure(s).karma += 1;
          mark(s, 'a2e6_forest_buried_thingc');
          log(s, 'evil', '林道边挖出的旧罗盘，你留下了，没声张。');
        },
      },
    ],
  },
  {
    id: 'a2e6_forest_lamp_out',
    once: true,
    scenes: ['forest'],
    kicker: '第五幕 · 林口灯',
    ageMin: 50,
    ageMax: 78,
    title: '林口那盏灯',
    body: '林口那盏灯挂了三十多年，灯罩被烟熏黑，只有下半圈还透光。守林的说，往后林子夜里不点灯了，怕引火。你把灯取下来，灯油还剩半壶。天黑得早，林道上一会儿就看不见了。灯绳在手里是软的，像还挂在原处。',
    opts: [
      {
        t: '添最后一次油，点亮一夜（−1 年）',
        res: '你在林口坐了一夜。灯亮着，来的只有几只飞虫。天亮时油尽了，灯自己灭了。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 4);
          ensure(s).wu += 1;
          mark(s, 'a2e6_forest_lamp_out');
          log(s, 'deed', '林口那盏灯要收了，你添最后一次油，点亮了一夜。');
        },
      },
      {
        t: '把灯带走，留着',
        res: '你把灯提回洞府，挂在门后。灯罩上的烟灰没擦，一碰就掉。',
        fx: (s) => {
          gainMerit(s, 2);
          mark(s, 'a2e6_forest_lamp_outb');
          log(s, 'deed', '林口那盏灯要收了，你把灯带回洞府留着。');
        },
      },
      {
        t: '把油倒掉，灯交给守林人',
        res: '油倒在树根下，渗进土里。守林人接过灯，说这灯罩还能用，回头换个架子。',
        fx: (s) => {
          gainMerit(s, 3);
          mark(s, 'a2e6_forest_lamp_outc');
          log(s, 'deed', '林口那盏灯要收了，你把油倒掉，灯交给了守林人。');
        },
      },
    ],
  },
];
