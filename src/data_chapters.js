/* ===== 中期章节 + 同龄对手 =====
 * 四十五年不是一条数字条。按境界切成四章，每章有一件「这一境才做得到的事」：
 *   做成了，往下走时带一点东西；没做成，也得走，只是账上记你一笔。
 * 周砚是跟你同年进山的那个人。他会老、会走在前面、也会死。
 * 他不在 PEOPLE 里——他是这一世才有的，所以单独一条线。
 */
/* W7-K1：不再直接 import life.js（会与 life.js 形成循环依赖，分 chunk 后触发
   RIVAL_CARDS 初始化顺序问题）；改由 life.js 注入 helper（同 data_way.js 的 bindWayHelpers 口径）。 */
let _LIFE = null;
export function bindChapterHelpers(h) { _LIFE = h; }
const ensure = (...a) => _LIFE.ensure(...a);
const addFavor = (...a) => _LIFE.addFavor(...a);
const log = (...a) => _LIFE.log(...a);
const spend = (...a) => _LIFE.spend(...a);
const gainMerit = (...a) => _LIFE.gainMerit(...a);
const addLingshi = (...a) => _LIFE.addLingshi(...a);
const ledgerAdd = (...a) => _LIFE.ledgerAdd(...a);

export const RIVAL_ID = 'zhouyan';

/* 四章：境界是门，目标是「离开这一境之前该做成的事」。
 * goal 只是文案；能不能算做成由 life.chapterGoalMet 按真实状态判。 */
export const CHAPTERS = [
  {
    id: 'ch1', name: '山门', scene: 'gate', span: '练气 → 筑基',
    goal: '上过一次大比，或让一门手艺入门',
    goalShort: '大比 / 手艺入门',
    reward: '道行 +12 · 悟 +1',
    cost: '灵石 −4',
    enter: '你还在山门里。扫过的路、站过的台，都还算数。',
    missed: '你下山时，山门里没人记得你上过哪座台。',
    done: '你在这道门里站住了脚。再往下走，脚下的石阶是实的。',
  },
  {
    id: 'ch2', name: '内门', scene: 'plaza', span: '筑基 → 金丹',
    goal: '大比上过两次，或一门手艺做到熟手，或进过后山',
    goalShort: '两届大比 / 熟手 / 后山',
    reward: '道行 +24 · 灵石 +8',
    cost: '道行 −10',
    enter: '你进了内门。这里的路比外面短，人比外面少。',
    missed: '这一境过去了，你连一次像样的比试都没留下。',
    done: '内门的门匾换过一回。换匾那天，有人念了你的名字。',
  },
  {
    id: 'ch3', name: '山底', scene: 'realm', span: '金丹 → 元婴',
    goal: '剑阶到「登堂」，或丹途做到精通，或了结两笔因果',
    goalShort: '剑阶登堂 / 丹途精通 / 两笔因果',
    reward: '剑意 +3 · 灵石 +16',
    cost: '灵石 −12',
    enter: '金丹之后，山底下那口井开始有回声。你听见的不是自己的。',
    missed: '你在山底走了很久，到头来什么也没带走。',
    done: '你在山底留下过东西。后来有人循着它找上来。',
  },
  {
    id: 'ch4', name: '井口', scene: 'tribulation', span: '元婴 → 化神',
    goal: '把身上挂着的账了干净，或道行到 560',
    goalShort: '账清 / 道行 560',
    reward: '道行 +40 · 悟 +2',
    cost: '道行 −20',
    enter: '井口的风是暖的。走得越近，越听得清下面在数名字。',
    missed: '你走到井口，账上还挂着没还完的东西。',
    done: '你把该还的都还了。井口的风从你身边过去，没有停。',
  },
];

/* 周砚：和玩家同年入山。不是反派，是那面镜子。 */
export const RIVAL_DEF = {
  name: '周砚',
  title: '同期 · 剑冢',
  role: '同年入山的那个',
  scene: 'sword', art: 'w7/zhouyan.webp',
  intro: '和你同一年进山门。话不多，剑总比人先到。你们谁也没先开口。',
  meet: '山门口数名字那天，他排在你前面。执事念到他，他应了一声，回头看了你一眼，像在数你还能站多久。',
  bio: [
    { at: 0, text: '他每天比别人早一个时辰到剑冢。没人要求，他自己去。' },
    { at: 15, text: '大比输过一场，他在剑冢坐到天黑，第二天照常来。' },
    { at: 35, text: '他偶尔会问你一句：「你今年还上不上台？」问完就走。' },
    { at: 60, text: '他说过一句话：山上的路就一条，谁走得快，谁先看见井。' },
    { at: 85, text: '他把自己那柄剑擦得很亮，放在石头上，人往山下走。' },
  ],
  traits: ['寡言', '好胜', '认剑不认人'],
  like: ['bone', 'jade'], hate: ['charm'],
  lines: {
    0: '他看了你一眼，没说话，接着擦剑。',
    1: '「你也在剑冢？」他问完，自己先走了。',
    2: '「今年大比，你别让我等太久。」',
    3: '他把剑递过来让你看：「这把，我磨了十年。」',
    4: '他什么也没说，把剑往旁边挪了挪，给你让出半块石头。',
  },
  gift: {
    like: '他翻来覆去看了两遍，收进袖子里。',
    ok: '「嗯。」他收下了，没抬头。',
    hate: '他把东西推回来：「这个我用不上。」',
  },
  invite: { need: 60, accept: '「走。别拖我后腿。」', refuse: '「各走各的。」' },
  join: '周砚提剑跟上你：「先说好，遇上事我来。」',
  combat: { role: '攻', power: 10, atk: '周砚从侧面递了一剑', win: '「这次算你的。」', cover: '周砚替你挡了一剑' },
  deadLine: '周砚没能走到最后。剑还插在剑冢，没人去拔。',
};

/* 四张卡，正好一章一张。每张只见一次；人若已经不在了，卡就不再来。
 * 选项不掷骰子，都是明账：给什么、拿什么，写清楚。
 *
 * scenes 一律用 'any'：这四张卡是"到期必来"的故人线，不是随机奇遇。
 * 让它们跟随机池抢场景名额，等于把半条人物线交给骰子——实测只有三成多的
 * 一世能碰上初见，其余人整条周砚线都是空的。到期就找上门，地点不再挑。 */
const ANY = 'any';

export const RIVAL_CARDS = [
  {
    id: 'rv_meet', once: true, sig: true, art: 'w7/zhouyan.webp', who: '周砚', scenes: [ANY], ageMin: 16, ageMax: 30,
    cond: (s) => { const r = ensure(s).rival; return !!r && !r.dead && !r.met; },
    title: '同一年进山的人',
    body: '山道边站着个和你差不多大的，手里一柄没出鞘的剑。他看见你，把脚边让开半尺，算是打过招呼。后来你知道他叫周砚，和你同一年进山。他剑鞘上缠着旧布，鞋边沾着新泥，脚边草叶还挂着露水。他把剑换到左手，右手在衣摆上擦了擦，眼睛一直看着山下。云从谷底慢慢压上来，他没再说话。',
    opts: [
      { t: '坐过去', res: '你们并排坐了一会儿。他没问你名字，你也没问他的。',
        fx: (s) => { addFavor(s, RIVAL_ID, 10); ensure(s).rival.met = 1; ensure(s).wu += 1; log(s, 'bond', '你在山道边认识了周砚。', RIVAL_ID); } },
      { t: '站着，看山下的云', res: '他也没再让。两个人隔着半尺站了一会儿。',
        fx: (s) => { addFavor(s, RIVAL_ID, 4); ensure(s).rival.met = 1; gainMerit(s, 4); log(s, 'omen', '你和周砚隔着半尺，在山道边站了一会儿。', RIVAL_ID); } },
    ],
  },
  {
    id: 'rv_meet_2', once: true, sig: true, art: 'w7/zhouyan.webp', who: '周砚', scenes: [ANY], ageMin: 26, ageMax: 44,
    cond: (s) => { const r = ensure(s).rival; return !!r && !r.dead && r.met; },
    title: '他先开了口',
    body: '周砚在半道上等你，剑横在膝上。「这些年，你走了条什么路？」他问得很轻，像怕被风听见。他膝上的剑横得很正，剑穗垂在石阶边，风把它拨了一下。他问完，手在剑鞘上按了按，抬眼看你，没有催。他把剑穗上的结解开又系上，指节很稳。半道的树叶落了一片。',
    opts: [
      { t: '跟他说实话', res: '他听完，点了点头：「我走的不是这条。」他把剑收回鞘里，没再问。',
        fx: (s) => { addFavor(s, RIVAL_ID, 14); gainMerit(s, 8); ensure(s).rival.stage = 1; log(s, 'bond', '周砚在剑冢外问你这几年走了什么路。你说了实话。', RIVAL_ID); } },
      { t: '说：你把剑练好就行', res: '他笑了一下，很短：「你倒是会说话。」',
        fx: (s) => { addFavor(s, RIVAL_ID, 6); ensure(s).swordIntent = Math.min(30, (ensure(s).swordIntent || 0) + 1); ensure(s).rival.stage = 1; log(s, 'omen', '周砚问你走了什么路。你说，他把剑练好就行。', RIVAL_ID); } },
      { t: '不答', res: '他看了你一会儿，站起来走了。剑留在石头上，过了一会儿才提走。',
        fx: (s) => { ensure(s).rival.stage = 1; log(s, 'omen', '周砚在剑冢外问你话，你没答。', RIVAL_ID); } },
    ],
  },
  {
    id: 'rv_meet_3', once: true, sig: true, art: 'w7/zhouyan.webp', who: '周砚', scenes: [ANY], ageMin: 44, ageMax: 64,
    cond: (s) => { const r = ensure(s).rival; return !!r && !r.dead && (r.stage || 0) >= 1; },
    title: '他伤了',
    body: '周砚靠在路边的山石上，袖子破了一道，血已经凝住。他看见你，先是想站起来，又坐回去了。「别声张。让执事房知道，我这届就上不了台。」山石上蹭着他的血，袖子裂口处已经发硬，他额角有一层细汗。他说话时喘了一下，手撑着石头，指节绷得发白。他从怀里摸出一小块干饼，掰了一半放在石头上。山道上没有人。',
    opts: [
      { t: '替他包扎（−1 年）', res: '你替他把袖子撕下来缠好。他一路没说话，到门口才说了句：欠你一次。',
        fx: (s) => { spend(s, 1); addFavor(s, RIVAL_ID, 20); gainMerit(s, 12); ensure(s).rival.stage = 2; log(s, 'bond', '周砚伤了，你替他包扎。他说欠你一次。', RIVAL_ID); } },
      { t: '去叫执事房', res: '他没拦你。人抬走的时候，他闭着眼，脸上没什么表情。',
        fx: (s) => { addFavor(s, RIVAL_ID, -6); ensure(s).rival.stage = 2; log(s, 'omen', '周砚伤了，你去叫了执事房。', RIVAL_ID); } },
      { t: '当没看见', res: '你走过去的时候，他抬了下眼皮，又垂下去。',
        fx: (s) => { addFavor(s, RIVAL_ID, -14); ensure(s).rival.stage = 2; log(s, 'omen', '你在山道上看见周砚受伤，当没看见。', RIVAL_ID); } },
    ],
  },
  {
    id: 'rv_meet_4', once: true, sig: true, art: 'w7/zhouyan.webp', who: '周砚', scenes: [ANY], ageMin: 62, ageMax: 999,
    cond: (s) => { const r = ensure(s).rival; return !!r && !r.dead; },
    title: '最后一回',
    body: '周砚老得比你快。他把剑放在石头上，自己坐在旁边，看着山下的雾。「这些年，我一直在追你。」他说，「追到后来，也不知道追的是你，还是自己。」他脚边搁着半只旧水囊，剑鞘上的布已经换过，颜色深了一块。雾从他身后漫过来，他咳了两声，把膝上的手收进袖里。他伸手把剑鞘上的布抚平，指尖停了很久。山雾顺着石阶漫上来。',
    opts: [
      { t: '坐下陪他看雾', res: '雾动了很久。他先开的口，又先不说的。',
        fx: (s) => { addFavor(s, RIVAL_ID, 16); gainMerit(s, 18); ensure(s).rival.stage = 3; log(s, 'bond', '你陪周砚在剑冢坐到雾散。', RIVAL_ID); } },
      { t: '告诉他：你走得不慢', res: '他笑了一下：「这话，你早十年说，我能多练十年。」',
        fx: (s) => { addFavor(s, RIVAL_ID, 10); ensure(s).rival.stage = 3; log(s, 'bond', '你告诉周砚，他走得不慢。', RIVAL_ID); } },
      { t: '拿起他的剑，放回剑冢', res: '剑插回土里。他坐着没动，肩膀慢慢松了下去。',
        fx: (s) => { addFavor(s, RIVAL_ID, 22); gainMerit(s, 10); ensure(s).rival.stage = 3; log(s, 'deed', '你把周砚的剑放回了剑冢。', RIVAL_ID); } },
    ],
  },
];

/* ===== 每章的签名场景 =====
 * 不是随机奇遇：到了这一岁，它就一定摆在面前。一世只来一次。
 * 四个选择都不是当场结算完就没了——你给出去的、欠下的、没伸手的，
 * 都会在几十年后有人拿着它找上门（回响在 data_ledger.js 的 coal/rub/boy/tea）。
 *
 * 只按岁数触发，不按境界：练气一世也有八十年，四幕该在他身上走完。
 * scene 只决定头图，不影响能不能碰上。 */
export const CHAPTER_CARDS = [
  {
    id: 'ch1_coal', once: true, sig: true, noVoice: true, minYear: 19, ledger: true,
    scene: 'gate', cg: 'ch1_coal', kicker: '山门 · 冬至前夜',
    title: '最后一块炭',
    body: '冬至前夜，炭房的炭只剩最后一块。老孙把炭夹到你炉边，自己屋里没生火。你说你那边还有，他说：「熬一夜就过去了。」他咳了两声，把门带上了。炭夹子上沾着黑灰，门缝里透出一点冷气，老孙的咳嗽在廊上散了一阵，屋里那盏灯没点。门板合上后，屋里那点炭火光从缝里透出来，又慢慢暗下去。',
    opts: [
      {
        t: '把炭留给他',
        res: '你把炭放回他门口，没敲门。第二天一早，他那屋的烟囱冒了烟。',
        fx: (s) => {
          gainMerit(s, 8);
          log(s, 'deed', '冬至那晚，你把炭房最后一块炭留给了老孙。');
          ledgerAdd(s, {
            id: 'lg_coal_sun_give', chain: 'coal', kind: 'favor', name: '炭房老孙',
            amount: 1, due: ensure(s).year + 12, scene: 'gate',
            note: '冬至那晚，你把炭留给了炭房的老孙',
          });
        },
      },
      {
        t: '抱走，说明年补他一炉',
        res: '你抱着炭回屋，走前说：明年我替你烧一炉。他在门里应了一声，听不出是不是在咳。',
        fx: (s) => {
          ledgerAdd(s, {
            id: 'lg_coal_sun_promise', chain: 'coal', kind: 'pact', name: '炭房老孙',
            amount: 1, due: ensure(s).year + 12, scene: 'gate',
            note: '你答应替炭房老孙补一炉炭',
          });
        },
      },
      {
        t: '抱走，什么也没说',
        res: '你抱着炭回了屋。那晚很暖。第二天路过炭房，门关着。',
        fx: (s) => {
          gainMerit(s, -6);
          ledgerAdd(s, {
            id: 'lg_coal_sun_take', chain: 'coal', kind: 'pact', name: '炭房老孙',
            amount: 2, due: ensure(s).year + 12, scene: 'gate',
            note: '你抱走了炭房最后一块炭，没留下一句话',
          });
        },
      },
    ],
  },
  {
    id: 'ch2_rub', once: true, sig: true, noVoice: true, minYear: 28, ledger: true,
    scene: 'sword', cg: 'ch2_rub', kicker: '剑冢 · 一截断碑',
    title: '断碑上的名字',
    body: '剑冢后头有一截断碑，半埋在土里。守冢的老人说，这碑上原本刻着上一辈的名字，如今被雨磨平了，认不出几个。他手里攥着半张旧拓纸，拓包却是干的。碑前的土里嵌着几片碎瓦，拓包上的布面磨得发亮，老人手指上沾着干墨。风从剑冢那头过来，把断口上的草吹得伏下去，他把拓纸压了压。老人把拓包收进袖子，指上的墨蹭在衣襟上，石阶边的风把断草吹得直响。',
    opts: [
      {
        t: '陪他拓一张（−1 年）',
        res: '你们拓了半日。纸揭起来时，几个名字慢慢显出来。老人把拓纸折好，塞进你怀里。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 12);
          ledgerAdd(s, {
            id: 'lg_rub_old_rub', chain: 'rub', kind: 'favor', name: '守冢老人',
            amount: 1, due: ensure(s).year + 15, scene: 'sword',
            note: '你陪守冢老人拓下了断碑上的名字',
          });
        },
      },
      {
        t: '把自己的名字刻上去',
        res: '你在断碑最下面刻了自己的名字。老人看着，没说好，也没说不好。',
        fx: (s) => {
          gainMerit(s, 2);
          ledgerAdd(s, {
            id: 'lg_rub_old_name', chain: 'rub', kind: 'pact', name: '守冢老人',
            amount: 1, due: ensure(s).year + 15, scene: 'sword',
            note: '你在剑冢断碑上刻下了自己的名字',
          });
        },
      },
      {
        t: '看一眼就走',
        res: '你站了一会儿。风把碑面的灰吹起来，又落回去。',
        fx: (s) => {
          ledgerAdd(s, {
            id: 'lg_rub_old_pass', chain: 'rub', kind: 'pact', name: '守冢老人',
            amount: 2, due: ensure(s).year + 15, scene: 'sword',
            note: '你在剑冢看过那截断碑，什么也没留下',
          });
        },
      },
    ],
  },
  {
    id: 'ch3_boy', once: true, sig: true, noVoice: true, minYear: 42, ledger: true,
    scene: 'map', cg: 'ch3_boy', kicker: '山下 · 石阶上',
    title: '石阶上的人',
    body: '下山采买回来，石阶上躺着个人，看年纪不过十四五，怀里抱着一只空药囊。他发着烧，嘴里反复念一个名字，听不清是地名还是人名。石阶上留着几片被压碎的干叶，他的手腕很细，喉结随着呼吸一上一下。你蹲下去，手背碰到他的额头，烫得缩了一下。他手里的药囊蹭在你脚边，里头有半块硬饼。',
    opts: [
      {
        t: '背他上山（−1 年）',
        res: '你把他背到丹房。半路他醒过一次，问你：我是不是要死了。你说：还早。',
        fx: (s) => {
          spend(s, 1);
          gainMerit(s, 12);
          ledgerAdd(s, {
            id: 'lg_boy_step_carry', chain: 'boy', kind: 'favor', name: '石阶上的少年',
            amount: 1, due: ensure(s).year + 10, scene: 'map',
            note: '你把石阶上发烧的少年背上了山',
          });
        },
      },
      {
        t: '给他留几块灵石（−3 灵石）',
        res: '你把灵石塞进他药囊，自己下了山。走了几步回头，他还躺在原地。',
        cond: (s) => (ensure(s).lingshi || 0) >= 3,
        fx: (s) => {
          addLingshi(s, -3);
          gainMerit(s, 4);
          ledgerAdd(s, {
            id: 'lg_boy_step_coin', chain: 'boy', kind: 'pact', name: '石阶上的少年',
            amount: 1, due: ensure(s).year + 10, scene: 'map',
            note: '你在石阶上给发烧的少年留了几块灵石',
          });
        },
      },
      {
        t: '绕过去',
        res: '你从他身边绕过去。石阶很长，走完的时候，天已经黑了。',
        fx: (s) => {
          gainMerit(s, -6);
          ledgerAdd(s, {
            id: 'lg_boy_step_pass', chain: 'boy', kind: 'pact', name: '石阶上的少年',
            amount: 2, due: ensure(s).year + 10, scene: 'map',
            note: '石阶上躺着个发烧的少年，你绕过去了',
          });
        },
      },
    ],
  },
  {
    id: 'ch4_tea', once: true, sig: true, noVoice: true, minYear: 54, ledger: true,
    scene: 'tribulation', cg: 'ch4_tea', kicker: '台前 · 一碗茶',
    title: '台边的一碗茶',
    body: '渡劫台底下搭着个茶棚，一个老婆婆守着。她给你倒了碗粗茶，说：上台的人，我都要敬一碗。你是今天第三个。茶很淡，碗沿缺了一块。茶棚的桌板被雨泡得发黑，老婆婆的手腕细得见骨，壶嘴缺了一小块。她把茶碗推到你面前，碗底在木板上磨出一声轻响，案角压着一把旧蒲扇。茶棚外有人喊号，她把壶盖按回去，抬头看了一眼台上。',
    opts: [
      {
        t: '喝完，道一声谢',
        res: '你把茶喝完，碗底朝上放回桌上。她点了点头，像认得你很久了。',
        fx: (s) => {
          gainMerit(s, 10);
          ledgerAdd(s, {
            id: 'lg_tea_granny_drink', chain: 'tea', kind: 'favor', name: '茶棚的老婆婆',
            amount: 1, due: ensure(s).year + 6, scene: 'tribulation',
            note: '渡劫台边，你喝了老婆婆一碗茶',
          });
        },
      },
      {
        t: '问她：前两个呢',
        res: '「没下来。」她说完，低头去添水。壶里的水也是温的。',
        fx: (s) => {
          ensure(s).wu += 1;
          gainMerit(s, 8);
          ledgerAdd(s, {
            id: 'lg_tea_granny_ask', chain: 'tea', kind: 'pact', name: '茶棚的老婆婆',
            amount: 1, due: ensure(s).year + 6, scene: 'tribulation',
            note: '渡劫台边，你问老婆婆前两个人去了哪儿',
          });
        },
      },
      {
        t: '不喝，直接上去',
        res: '你从茶棚边过去。她在身后说：碗给你留着。你没回头。',
        fx: (s) => {
          ledgerAdd(s, {
            id: 'lg_tea_granny_pass', chain: 'tea', kind: 'pact', name: '茶棚的老婆婆',
            amount: 2, due: ensure(s).year + 6, scene: 'tribulation',
            note: '渡劫台边的茶，你没喝',
          });
        },
      },
    ],
  },
];

/* 章与章之间的一句「这一章过去了」。放在这里，UI 和日志都能直接取。 */
export function chapterLine(n, ok) {
  const c = CHAPTERS[n];
  if (!c) return '';
  return ok ? c.done : c.missed;
}