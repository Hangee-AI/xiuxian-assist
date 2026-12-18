/* ===== 因果账 · 扩展包 26（W7-E4：回响链 46→60，新增 14 条；只写内容，不改判定）=====
 *
 * 写法照搬 src/data_ledger_ext25.js 与既有 ext：
 *   每条链 = 一张开头卡（LEDGER_OPENERS_EXT26）+ 两幕回响（LEDGER_RETURNS_EXT26[chain]）。
 *   其中 zhiye / shiqing 两条为三幕回响（四张卡共用 branch，validate-content 按分岔链认）。
 * 14 条链共 44 张卡（14 张开头 + 30 张回响：12 条两幕 + 2 条三幕）。
 * 覆盖人物：苏持 / 姜蘅 / 阿拾 / 石大壮 / 洛清 / 宋绫 / 顾青 / 阿九 / 符摊小妹 / 掌门 / 丹房婆婆 / 老执事 / 执尺长老 / 红姑。
 * 只用既有字段与既有账本 kind/who/name；不新增人物、物品、修为来源；不写 cg/artKey，不占 B2 的 w7-e1..e30。
 * 与 assistant/W7-E1 的 30 张高光卡桥段错开：不写名册墨迹/粥勺/钟绳/布鞋/铜钱/玉扣/剑脊字/拓纸/剑鞘信/指印/换剑/剑鸣/断口/井/崖药/灯笼/干粮/水影/笛/雷/香/石缝/水洼/竹帚/锈剑/纸/碗底钱/空白页。
 * 自检：node --check src/data_ledger_ext26.js；node scripts/validate-content.mjs；node scripts/check-chain.mjs。
 */
import {
  ensure, ledgerAdd, ledgerSettle, addLingshi, spendLingshi, addItem, gainMerit, log, addFavor, spend,
} from './life.js';

const y = (s) => ensure(s).year;
const next = (s, e, patch) => ledgerAdd(s, {
  id: `lg_${e.chain}_${e.who || 'x'}_${(patch.stage || 1) + 1}`,
  chain: e.chain,
  kind: patch.kind || 'favor',
  who: e.who,
  name: e.name,
  amount: patch.amount || 1,
  due: y(s) + (patch.years != null ? patch.years : 8),
  scene: e.scene || 'any',
  note: patch.note,
  stage: patch.stage || 1,
  branch: patch.branch !== undefined ? patch.branch : e.branch,
});

/* =============================== 开头 =============================== */

export const LEDGER_OPENERS_EXT26 = [
  /* ---------- 姜蘅：药圃里的嫁接口 ---------- */
  {
    id: 'lg_jiezhi_open', once: true, sig: true,
    scenes: ['alchemy', 'forest', 'map'],
    ageMin: 18, ageMax: 55,
    title: '嫁接口',
    body: '药圃西边第三畦，姜蘅蹲在一株老药前，剪子搁在畦沿，麻布条咬在嘴里。她要给这株老药接新枝，砧木削开一道口，新枝只有半寸粗。她一个人按不住，抬头看你：「手洗了没有？洗了来按着，别使劲。」畦边木牌上刻着三道浅痕，竹竿引水从根缝里渗出来。风一过，新枝上的切口干得快。她膝边搁着一只缺口瓦盆，盆底垫了半把湿土。接一株要蹲半晌，误了日头，切口就合不上。丹房的钟刚敲过一响。',
    opts: [
      {
        t: '蹲下按住砧木（−1 年）',
        ledger: 1,
        res: '你蹲下去，两手扶住砧木。她把新枝贴上去，麻布条缠了三道，打了个死结。日头偏西才起身，裤脚全是泥。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'herb_keeper', 10);
          gainMerit(s, 6);
          log(s, 'bond', '你在药圃替姜蘅按了半天嫁接口，麻布条缠了三道。', 'herb_keeper');
          ledgerAdd(s, {
            id: 'lg_jiezhi_herb_keeper', chain: 'jiezhi', kind: 'pact', who: 'herb_keeper', name: '姜蘅',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你替姜蘅按住药圃里的嫁接口，麻布条缠了三道',
          });
        },
      },
      {
        t: '去丹房借把快剪（灵石 −1）',
        ledger: 1,
        cond: (s) => (ensure(s).lingshi || 0) >= 1,
        res: '你押了一块灵石，从丹房借来快剪。她剪口削得齐，接穗贴上去，切口没再干。',
        fx: (s) => {
          spendLingshi(s, 1);
          addFavor(s, 'herb_keeper', 6);
          log(s, 'deed', '你去丹房押了一块灵石，借来快剪，替姜蘅修了接穗。', 'herb_keeper');
          ledgerAdd(s, {
            id: 'lg_jiezhi_herb_keeper', chain: 'jiezhi', kind: 'favor', who: 'herb_keeper', name: '姜蘅',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你押了一块灵石借来快剪，替姜蘅修好了手里的接穗',
          });
        },
      },
      {
        t: '说手笨，退到畦边',
        res: '你说手笨，退到畦边站着。她低头自己按住砧木，麻布条从嘴里取下来，先缠了一头，另一头只能拿膝盖压着。',
        fx: (s) => {
          addFavor(s, 'herb_keeper', -4);
          log(s, 'omen', '姜蘅让你按嫁接口，你说手笨，退到了畦边。', 'herb_keeper');
        },
      },
    ],
  },

  /* ---------- 石大壮：铁棚漏气的风箱 ---------- */
  {
    id: 'lg_tiepeng_open', once: true, sig: true,
    scenes: ['sword', 'map', 'gate'],
    ageMin: 20, ageMax: 60,
    title: '风箱漏气',
    body: '剑冢风口下的铁棚里，火色一直停在橘红上不去。石大壮把风箱拉得吱呀响，风箱侧板裂了一道指宽的缝，风从缝里漏出去，一半都吹在他自己脸上。他光着膀子，左手攥着风箱柄，右手在砧子边摸锤，抬头冲你喊：「站风口干什么？过来，拉那半边，把缝按住！」铁棚角落摆着淬火桶，桶里的水三天一换，今天已经是第三天。棚外风口插着几柄残剑，剑柄朝上。地上散着半簸箕铁屑，等人扫。',
    opts: [
      {
        t: '过去按住风箱裂口（−1 年）',
        ledger: 1,
        res: '你拿手按住裂缝，风从指缝里钻出来，吹得手背生疼。他拉了半天，火色终于发白，落锤的声音沉了下去。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'smith', 10);
          gainMerit(s, 6);
          log(s, 'bond', '你在铁棚替石大壮按住风箱裂口，火色才到发白。', 'smith');
          ledgerAdd(s, {
            id: 'lg_tiepeng_smith', chain: 'tiepeng', kind: 'pact', who: 'smith', name: '石大壮',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你在铁棚替石大壮按住风箱裂口，拉了半天火色才发白',
          });
        },
      },
      {
        t: '下山挑两桶新水（−1 年）',
        ledger: 1,
        res: '你挑回两桶井水，把淬火桶里的陈水倒进风口。水一浇进热桶，白汽扑上来，桶边的铁屑都湿了。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'smith', 8);
          gainMerit(s, 4);
          log(s, 'deed', '你替铁棚挑回两桶新水，淬火桶里的陈水倒在了风口。', 'smith');
          ledgerAdd(s, {
            id: 'lg_tiepeng_smith', chain: 'tiepeng', kind: 'favor', who: 'smith', name: '石大壮',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你替铁棚挑回两桶新水，石大壮把淬火桶里的陈水换了',
          });
        },
      },
      {
        t: '嫌火星大，退到棚外',
        res: '你退到棚外，火星子从棚口溅出来，落在脚边的石头上。他一个人拉着风箱，骂了一句，没再喊你。',
        fx: (s) => {
          addFavor(s, 'smith', -4);
          log(s, 'omen', '石大壮让你搭手拉风箱，你嫌火星大，退到了铁棚外。', 'smith');
        },
      },
    ],
  },

  /* ---------- 阿拾：山门檐下的旧伞 ---------- */
  {
    id: 'lg_yusan_open', once: true, sig: true,
    scenes: ['gate', 'plaza', 'map'],
    ageMin: 18, ageMax: 55,
    title: '檐下那把伞',
    body: '雨连着下了三天，山门石阶的缝里全是水。阿拾把竹帚靠在门房檐下，帚尖滴着水，脚边那把旧油纸伞是从阶缝里扫出来的。伞面黑一块黄一块，伞骨断了一根，伞柄上缠着褪色的蓝布条。她拿两片竹片比着断骨，抬头看你：「浆糊干了，油纸也只剩半张。山脚杂货铺的油纸三文一张，你下不下去？」门房檐下晾着一排草鞋，雨点打在檐瓦上。阿拾那罐攒着换新帚的零碎搁在门槛里，罐口压着半块瓦。',
    opts: [
      {
        t: '蹲下帮她撑伞骨，修到天黑（−1 年）',
        ledger: 1,
        res: '你撑着伞骨，她用竹片把断处夹住，麻线缠了三道。天黑时伞立在了门房后头，伞面上的水还没干。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'sweeper', 10);
          gainMerit(s, 6);
          log(s, 'bond', '你在山门檐下替阿拾撑了半天伞骨，麻线缠了三道。', 'sweeper');
          ledgerAdd(s, {
            id: 'lg_yusan_sweeper', chain: 'yusan', kind: 'pact', who: 'sweeper', name: '阿拾',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你在山门檐下替阿拾撑了半天伞骨，麻线缠了三道',
          });
        },
      },
      {
        t: '替她写一张招领条（−1 年）',
        ledger: 1,
        res: '你写了半张招领条，墨被雨气洇开。阿拾用两块小石头把它压在门房檐下的木板上，退后两步看了看。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'sweeper', 8);
          gainMerit(s, 4);
          log(s, 'deed', '你替阿拾写了招领条，压在门房檐下的石块底下。', 'sweeper');
          ledgerAdd(s, {
            id: 'lg_yusan_sweeper', chain: 'yusan', kind: 'favor', who: 'sweeper', name: '阿拾',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你替阿拾写了招领条，压在门房檐下的石块底下',
          });
        },
      },
      {
        t: '说一把破伞不值当，走开了',
        res: '你说一把破伞不值当。她没抬头，把竹片从断骨上取下来，搁回门槛边的罐口，继续扫阶上的水。',
        fx: (s) => {
          addFavor(s, 'sweeper', -4);
          log(s, 'omen', '阿拾让你帮着修檐下的旧伞，你说一把破伞不值当。', 'sweeper');
        },
      },
    ],
  },

  /* ---------- 苏持：戒律堂的值夜签 ---------- */
  {
    id: 'lg_zhiye_open', once: true, sig: true,
    scenes: ['plaza', 'gate', 'map'],
    ageMin: 20, ageMax: 55,
    title: '值夜签',
    body: '戒律堂的灯点到二更，案上摊着半尺厚的供词，苏持坐在案后，铜尺压着一张罚单。她推过来一枚木签，签头刻着「三更」，签尾熏得发黑。「今晚少一个值夜的。巡廊，听梆子，遇事记时辰、地点、在场的人。不用跪，也不用替谁圆。」堂外廊柱下挂着一盏风灯，灯油只剩半指深。墙角立着扫帚，砖缝里有陈年的墨迹。案边另有一枚空签，签上原本的名字被墨涂掉了。她把笔搁下，等你接签。',
    opts: [
      {
        t: '接签，巡到天亮（−1 年）',
        ledger: 1,
        res: '你接过木签，三更的梆子响时提灯出了廊。天亮交签，苏持看了看签尾，没问别的，只把风灯添了油。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'elder_su', 10);
          gainMerit(s, 8);
          log(s, 'bond', '你接了戒律堂的值夜签，三更巡廊到天亮。', 'elder_su');
          ledgerAdd(s, {
            id: 'lg_zhiye_elder_su', chain: 'zhiye', kind: 'pact', who: 'elder_su', name: '苏持',
            amount: 1, due: y(s) + 1, scene: 'any', branch: 'ye',
            note: '你接了戒律堂的值夜签，三更巡廊到天亮',
          });
        },
      },
      {
        t: '替师弟接这一夜（−1 年）',
        ledger: 1,
        res: '你说今晚没事，替师弟接了签。苏持把签推过来，在册角记了一笔，没问师弟的名字。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'elder_su', 6);
          gainMerit(s, 10);
          log(s, 'deed', '你替师弟接了戒律堂的值夜签，没让苏持问出他的名字。', 'elder_su');
          ledgerAdd(s, {
            id: 'lg_zhiye_elder_su', chain: 'zhiye', kind: 'favor', who: 'elder_su', name: '苏持',
            amount: 1, due: y(s) + 1, scene: 'any', branch: 'ye',
            note: '你替师弟接了戒律堂的值夜签，没让苏持问出他的名字',
          });
        },
      },
      {
        t: '说夜里有事，把签推回去',
        res: '你把签推回去，说夜里有事。苏持把铜尺挪开，抽回签，在案角磕了两下，墨灰落了一点。',
        fx: (s) => {
          addFavor(s, 'elder_su', -4);
          log(s, 'omen', '苏持把值夜签推到你面前，你说夜里有事，推了回去。', 'elder_su');
        },
      },
    ],
  },

  /* ---------- 洛清：空着的那一栏名帖 ---------- */
  {
    id: 'lg_mingtie_open', once: true, sig: true,
    scenes: ['gate', 'plaza', 'map'],
    ageMin: 20, ageMax: 55,
    title: '名帖上那一行',
    body: '山门外停着一辆青布车，洛清站在门房檐下，双手递来一张硬纸名帖。名帖四角包着锦，正面写着外宗的名号与她的名字，底下「来意」一栏空着。她没催，只把名帖又往前送了半寸：「叨扰。借问一句，贵宗执事房在哪儿？」她脚边放着一只上锁的旧木箱，箱角包铁皮，提手上缠着蓝布。门房桌上搁着半壶凉茶，茶碗扣着。洛清的目光越过你，落在山门里的石阶上，数着来往的人。',
    opts: [
      {
        t: '替她把名帖递到执事房（−1 年）',
        ledger: 1,
        res: '你把名帖递进执事房，里头的人翻了一页，说来意没填，先压着。洛清听完，把那张空着一栏的帖子收回去，道了声谢。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'noble_lady', 8);
          gainMerit(s, 6);
          log(s, 'deed', '你替洛清把名帖递到执事房，来意那一栏还空着。', 'noble_lady');
          ledgerAdd(s, {
            id: 'lg_mingtie_noble_lady', chain: 'mingtie', kind: 'favor', who: 'noble_lady', name: '洛清',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你替洛清把名帖递到执事房，来意那一栏还空着',
          });
        },
      },
      {
        t: '收下两块灵石，领她走一趟',
        ledger: 1,
        res: '她把两块灵石放在你手心，你领她进了山门，走了半里山路。她一路数着路边的石阶，没再问话。',
        fx: (s) => {
          addLingshi(s, 2);
          addFavor(s, 'noble_lady', 4);
          log(s, 'deed', '你收了洛清两块灵石，领她走过山门外的半里山路。', 'noble_lady');
          ledgerAdd(s, {
            id: 'lg_mingtie_noble_lady', chain: 'mingtie', kind: 'favor', who: 'noble_lady', name: '洛清',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你收了洛清两块灵石，领她走过山门外的半里山路',
          });
        },
      },
      {
        t: '说外宗来客的事不归自己管',
        res: '你说外宗来客的事不归自己管。她把名帖收回袖里，退回檐下，青布车的帘子落了一半。',
        fx: (s) => {
          addFavor(s, 'noble_lady', -4);
          log(s, 'omen', '洛清把名帖递到你面前，你说外宗来客的事不归自己管。', 'noble_lady');
        },
      },
    ],
  },

  /* ---------- 宋绫：山道上的红布镖旗 ---------- */
  {
    id: 'lg_biaogi_open', once: true, sig: true,
    scenes: ['map', 'gate', 'plaza'],
    ageMin: 22, ageMax: 60,
    title: '红布镖旗',
    body: '山道拐弯处停着一辆镖车，车辕上插着一面红布镖旗，旗角撕开一道口，风一吹就贴在车辕上。宋绫坐在货箱上啃饼，红刀横在膝头，刀鞘上磨穿了一个洞。她看见你，把半张饼往你这边一递：「前头车轴裂了，我得下山找铁匠。这一车货走不了，你替我守到天亮，还是帮我把车辕抬过那个坑？」货箱用麻绳捆了两道，箱角包着铁皮。路边草丛里有只空水囊，山道上落着几片被车轮压碎的叶子。',
    opts: [
      {
        t: '替她守一夜镖箱（−1 年）',
        ledger: 1,
        res: '你在车边坐到天亮，红布镖旗一直压在箱角。她回来时带着新铁轴，看见货箱没动，把一块热饼塞给你。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'red_blade', 10);
          gainMerit(s, 4);
          log(s, 'bond', '你替宋绫在山道看了一夜镖箱，红布镖旗压在箱角。', 'red_blade');
          ledgerAdd(s, {
            id: 'lg_biaogi_red_blade', chain: 'biaogi', kind: 'pact', who: 'red_blade', name: '宋绫',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你替宋绫在山道看了一夜镖箱，红布镖旗压在箱角',
          });
        },
      },
      {
        t: '帮她抬车辕过坑（−1 年）',
        ledger: 1,
        res: '你和她一人一边抬车辕，硬把镖车挪过了坑。车轴响了一声，没断。她拍了拍车辕上的红布，说这趟不算白走。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'red_blade', 8);
          gainMerit(s, 6);
          log(s, 'deed', '你帮宋绫把镖车抬过山道上的那道坑，车轴没有再响。', 'red_blade');
          ledgerAdd(s, {
            id: 'lg_biaogi_red_blade', chain: 'biaogi', kind: 'favor', who: 'red_blade', name: '宋绫',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你帮宋绫把镖车抬过山道上的那道坑，车轴没有再响',
          });
        },
      },
      {
        t: '说走镖的事不沾',
        res: '你说走镖的事不沾。她把半张饼收回去，咬了一口，红刀在膝头转了半圈，没再看你。',
        fx: (s) => {
          addFavor(s, 'red_blade', -4);
          log(s, 'omen', '宋绫请你帮手看镖车，你说走镖的事不沾。', 'red_blade');
        },
      },
    ],
  },

  /* ---------- 顾青：画案上缺的半碟石青 ---------- */
  {
    id: 'lg_shiqing_open', once: true, sig: true,
    scenes: ['gate', 'plaza', 'map'],
    ageMin: 20, ageMax: 55,
    title: '半碟石青',
    body: '山门外摆着一张旧画案，顾青坐在案后，青衫袖口一圈洗不掉的墨。他面前摊着一张绢，绢上的人像只画了半张脸，五官留着空。笔洗是只缺口碗，碗底沉着一点石青，他用笔尖刮了三回，刮出来的颜色只够描一只眼。旁边压着一块石头，石下是一叠裁好的纸。他抬头看见你：「镇上铺子有石青，两块灵石一碟。你要么替我跑一趟，要么坐下，让我把这张脸画完。」画案脚边搁着一双磨穿的草鞋，鞋底沾着山道的泥。',
    opts: [
      {
        t: '坐下替他当半个时辰的模子（−1 年）',
        ledger: 1,
        res: '你在画案前坐了半个时辰，没动。他落笔很慢，袖口的墨蹭到绢角，他拿指头抹掉，说这只眼有地方放了。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'painter', 10);
          gainMerit(s, 6);
          log(s, 'bond', '你替顾青坐了半个时辰，让他画像上那只眼有了落笔的地方。', 'painter');
          ledgerAdd(s, {
            id: 'lg_shiqing_painter', chain: 'shiqing', kind: 'favor', who: 'painter', name: '顾青',
            amount: 1, due: y(s) + 1, scene: 'any', branch: 'qing',
            note: '你替顾青坐了半个时辰，让他画像上那只眼有了落笔的地方',
          });
        },
      },
      {
        t: '去镇上买半碟石青（灵石 −2）',
        ledger: 1,
        cond: (s) => (ensure(s).lingshi || 0) >= 2,
        res: '你花两块灵石买回半碟石青。顾青把缺口碗添满，笔尖蘸了蘸，说这下颜色够了。',
        fx: (s) => {
          spendLingshi(s, 2);
          addFavor(s, 'painter', 8);
          gainMerit(s, 4);
          log(s, 'deed', '你去镇上花两块灵石买了一碟石青，顾青把缺口碗添满了。', 'painter');
          ledgerAdd(s, {
            id: 'lg_shiqing_painter', chain: 'shiqing', kind: 'favor', who: 'painter', name: '顾青',
            amount: 1, due: y(s) + 1, scene: 'any', branch: 'qing',
            note: '你去镇上花两块灵石买了一碟石青，顾青把缺口碗添满了',
          });
        },
      },
      {
        t: '说画像的差事不干',
        res: '你说画像的差事不干。他把绢角压回石头下，重新刮碗底那点石青，刮了两回，停住手。',
        fx: (s) => {
          addFavor(s, 'painter', -4);
          log(s, 'omen', '顾青请你坐着当半个时辰的模子，你说画像的差事不干。', 'painter');
        },
      },
    ],
  },

  /* ---------- 阿九：夜里的木匣 ---------- */
  {
    id: 'lg_muxia_open', once: true, sig: true,
    scenes: ['gate', 'map', 'forest'],
    ageMin: 20, ageMax: 55,
    title: '夜里的木匣',
    body: '山门落了锁，门房外只剩一盏灯。阿九从石阶下上来，黑纱蒙到鼻梁，肩上挎着一只木匣。木匣用麻绳捆了两道，四角钉着铁皮，压得她肩膀往下沉。她把匣子往你面前一放，声音很低：「送到山门外半里地，石碑旁有人接。只问送到哪儿，不问里头是什么。」她从袖里摸出两块灵石，搁在门槛上。夜风从门缝里钻进来，灯芯晃了一下。山道上没有脚步声，只有木匣底在青石上磕了一声。',
    opts: [
      {
        t: '提起木匣，送到石碑旁（−1 年）',
        ledger: 1,
        res: '你提着木匣走到山门外半里地，石碑旁站着个戴斗笠的人。他接过匣子，没问里头，只把两块灵石压在你手里。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'night_walker', 10);
          gainMerit(s, 4);
          log(s, 'deed', '你夜里替阿九把木匣送到山门外石碑旁，交给了戴斗笠的人。', 'night_walker');
          ledgerAdd(s, {
            id: 'lg_muxia_night_walker', chain: 'muxia', kind: 'pact', who: 'night_walker', name: '阿九',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你夜里替阿九把木匣送到山门外石碑旁，交给了戴斗笠的人',
          });
        },
      },
      {
        t: '留在门房替她看一夜（−1 年）',
        ledger: 1,
        res: '你把木匣立在门房桌下，看了一夜。天亮时阿九回来，先数了数麻绳，两道都在，才把匣子挎上肩。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'night_walker', 8);
          gainMerit(s, 6);
          log(s, 'bond', '你把阿九的木匣留在门房看了一夜，天亮时麻绳一道没松。', 'night_walker');
          ledgerAdd(s, {
            id: 'lg_muxia_night_walker', chain: 'muxia', kind: 'favor', who: 'night_walker', name: '阿九',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你把阿九的木匣留在门房看了一夜，天亮时麻绳一道没松',
          });
        },
      },
      {
        t: '问匣里是什么，没接',
        res: '你问匣里是什么。她看了你一会儿，把木匣往回收了收，麻绳在门槛上蹭了一声，转身下了石阶。',
        fx: (s) => {
          addFavor(s, 'night_walker', -4);
          log(s, 'omen', '阿九把木匣推到你面前，你问里头是什么，没接。', 'night_walker');
        },
      },
    ],
  },

  /* ---------- 符摊小妹：山道边的一碟朱砂 ---------- */
  {
    id: 'lg_zhusha_open', once: true, sig: true,
    scenes: ['gate', 'map', 'plaza'],
    ageMin: 18, ageMax: 55,
    title: '一碟朱砂',
    body: '山道边的符纸摊支在背风处，几张黄纸用竹夹压在木板上。符摊小妹蹲在摊后调朱砂，碟子里加了三回水，颜色还是发暗。风从山口过来，一张空纸被掀起半角，她伸手按住，袖口蹭了一抹红。「今天集上要符的人多。你帮我压着纸角，还是去山脚挑一担新水来？」摊边木牌上写着：空纸三文一叠，朱砂另算。竹夹上夹着一张画坏的符，墨迹浮在纸面上，一按就花。她脚边搁着一只装清水的竹筒。',
    opts: [
      {
        t: '帮她压住纸角，裁完一叠（−1 年）',
        ledger: 1,
        res: '你压着纸角，她用裁刀一划到底。一叠空纸裁得齐整，边上的毛都扫进竹筒里。她挑出一张，说这张留给你试笔。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'fu_shopgirl', 10);
          gainMerit(s, 4);
          log(s, 'bond', '你在符摊替小妹压住纸角，裁完一叠空符纸。', 'fu_shopgirl');
          ledgerAdd(s, {
            id: 'lg_zhusha_fu_shopgirl', chain: 'zhusha', kind: 'favor', who: 'fu_shopgirl', name: '符摊小妹',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你在符摊替小妹压住纸角，裁完一叠空符纸',
          });
        },
      },
      {
        t: '买一卷空纸（灵石 −1）',
        ledger: 1,
        cond: (s) => (ensure(s).lingshi || 0) >= 1,
        res: '你花一块灵石买了一卷空纸。她用细麻绳捆了两道，绳头打了个活结，说拆的时候别用牙咬。',
        fx: (s) => {
          spendLingshi(s, 1);
          addFavor(s, 'fu_shopgirl', 8);
          gainMerit(s, 4);
          log(s, 'deed', '你在符摊花一块灵石买了一卷空纸，小妹用细麻绳捆了两道。', 'fu_shopgirl');
          ledgerAdd(s, {
            id: 'lg_zhusha_fu_shopgirl', chain: 'zhusha', kind: 'favor', who: 'fu_shopgirl', name: '符摊小妹',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你在符摊花一块灵石买了一卷空纸，小妹用细麻绳捆了两道',
          });
        },
      },
      {
        t: '说纸被风吹了不关自己的事',
        res: '你说风大不关自己的事。被掀起的那张空纸翻过木板，落在你脚边，她弯腰去捡，没再开口。',
        fx: (s) => {
          addFavor(s, 'fu_shopgirl', -4);
          log(s, 'omen', '小妹请你帮着压纸角，你说风大不关自己的事。', 'fu_shopgirl');
        },
      },
    ],
  },

  /* ---------- 掌门：主殿梁上漏雨 ---------- */
  {
    id: 'lg_duanyu_open', once: true, sig: true,
    scenes: ['plaza', 'gate', 'map'],
    ageMin: 22, ageMax: 65,
    title: '殿角漏雨',
    body: '主殿梁上漏雨，雨线从瓦缝里落下来，在地上砸出一小片黑印。掌门站在阶下，袍角溅了泥点，手里捧着一只接雨的铜盆。盆里的水已经半满，他走一步，水晃一下。殿角的梯子靠墙放着，梯脚缠着旧布。「瓦片缺了一块。你上去补，还是把殿里的旧卷先挪到东厢？」供案上摊着几本受潮的册子，纸页边角卷起。殿外雨声很密，檐下挂着一排铜铃，没风，不响。',
    opts: [
      {
        t: '爬梯把缺瓦补上（−1 年）',
        ledger: 1,
        res: '你踩着梯子上去，把新瓦压进缺处，拿泥封了缝。下来时梯脚旧布滑了一下，掌门伸手扶住梯子，盆里的水没洒。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'zongzhu', 10);
          gainMerit(s, 8);
          log(s, 'deed', '你爬梯补了主殿漏雨的那片瓦，梯脚旧布没滑。', 'zongzhu');
          ledgerAdd(s, {
            id: 'lg_duanyu_zongzhu', chain: 'duanyu', kind: 'pact', who: 'zongzhu', name: '掌门',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你爬梯补了主殿漏雨的那片瓦，梯脚旧布没滑',
          });
        },
      },
      {
        t: '把接雨的铜盆挪到漏处（−1 年）',
        ledger: 1,
        res: '你把铜盆挪到雨线下，水声从闷响变成一串脆响。舀了半下午水，殿角的黑印没再扩大。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'zongzhu', 8);
          gainMerit(s, 6);
          log(s, 'bond', '你替掌门把主殿接雨的铜盆挪到漏处，舀了半下午水。', 'zongzhu');
          ledgerAdd(s, {
            id: 'lg_duanyu_zongzhu', chain: 'duanyu', kind: 'favor', who: 'zongzhu', name: '掌门',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你替掌门把主殿接雨的铜盆挪到漏处，舀了半下午水',
          });
        },
      },
      {
        t: '说殿上的事轮不到外门',
        res: '你说殿上的事轮不到外门。掌门没接话，自己把铜盆挪了半步，水晃出来，打湿了袍角。',
        fx: (s) => {
          addFavor(s, 'zongzhu', -4);
          log(s, 'omen', '主殿漏雨，掌门让你搭手，你说轮不到外门。', 'zongzhu');
        },
      },
    ],
  },

  /* ---------- 丹房婆婆：灶边的一筐炉灰 ---------- */
  {
    id: 'lg_luhui_open', once: true, sig: true,
    scenes: ['alchemy', 'forest', 'map'],
    ageMin: 20, ageMax: 60,
    title: '一筐炉灰',
    body: '丹房灶边的炉灰积了一筐，灰里混着碎炭和几颗裂了壳的废丹。丹房婆婆背对着门坐在矮凳上，手里一把旧蒲扇扇得慢，炉膛里的火贴着炉壁。她往灰筐指了指：「筛一遍。碎炭拣出来还能烧，废丹挑出来放瓦罐。别嫌灰大，灰里有东西。」灶边立着一只旧瓦罐，罐口压着半块碎砖，砖面上落着薄灰。筐底垫着一块焦布，布角烧穿了两个洞。旁边搁着一只装清水的缺口碗，碗里的水是浑的。',
    opts: [
      {
        t: '蹲下替她筛一下午炉灰（−1 年）',
        ledger: 1,
        res: '你筛了一下午，筛出半筐碎炭和三颗裂丹。灰落在袖口和鞋面上，拿手一拍，扬起一层白。婆婆把碎炭添回炉膛。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'dan_granny', 10);
          gainMerit(s, 6);
          log(s, 'bond', '你替丹房婆婆筛了一下午炉灰，拣出三颗裂丹和半筐碎炭。', 'dan_granny');
          ledgerAdd(s, {
            id: 'lg_luhui_dan_granny', chain: 'luhui', kind: 'favor', who: 'dan_granny', name: '丹房婆婆',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你替丹房婆婆筛了一下午炉灰，拣出三颗裂丹和半筐碎炭',
          });
        },
      },
      {
        t: '搬一筐新炭到灶边（灵石 −1）',
        ledger: 1,
        cond: (s) => (ensure(s).lingshi || 0) >= 1,
        res: '你花一块灵石搬来一筐新炭，炭块大小齐整。婆婆伸手在筐里摸了一把，说这炭耐烧。炉膛里的火往上窜了一截。',
        fx: (s) => {
          spendLingshi(s, 1);
          addFavor(s, 'dan_granny', 8);
          gainMerit(s, 4);
          log(s, 'deed', '你花一块灵石搬来一筐新炭，丹房婆婆把炉膛添满了。', 'dan_granny');
          ledgerAdd(s, {
            id: 'lg_luhui_dan_granny', chain: 'luhui', kind: 'favor', who: 'dan_granny', name: '丹房婆婆',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你花一块灵石搬来一筐新炭，丹房婆婆把炉膛添满了',
          });
        },
      },
      {
        t: '嫌灰大，站到门外',
        res: '你嫌灰大，站到门外。婆婆自己把灰筐拖到膝边，扇子搁在凳上，拿手一下一下往外拣。',
        fx: (s) => {
          addFavor(s, 'dan_granny', -4);
          log(s, 'omen', '丹房婆婆让你筛炉灰，你嫌灰大，站到了门外。', 'dan_granny');
        },
      },
    ],
  },

  /* ---------- 老执事：藏经阁前的竹席 ---------- */
  {
    id: 'lg_shaishu_open', once: true, sig: true,
    scenes: ['library', 'map', 'plaza'],
    ageMin: 20, ageMax: 60,
    title: '阁前的竹席',
    body: '藏经阁回潮，老执事把两架书搬到阁前空地上晒。竹席铺了三张，书页一摞一摞摊开，每摞压着一片竹片。他手指是黑的，搬书时手背发抖，搬完一架要站着歇一会儿。风从山门那边过来，最边上一张书页掀了起来。他抬头看你：「帮忙压席子，还是去库房再搬两张竹席？」阁前石阶上摆着一壶凉茶，壶嘴缺了一角。一只木匣搁在脚边，匣里是裁好的补纸和半碗浆糊。檐下燕子窝里探出两个小脑袋。',
    opts: [
      {
        t: '帮他压住竹席，晒完两架（−1 年）',
        ledger: 1,
        res: '你按着席角，把被风掀起的书页一片片压回竹片下。晒到日头偏西，两架书都翻过一遍，书页干爽了。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'lib_clerk', 10);
          gainMerit(s, 6);
          log(s, 'bond', '你帮老执事在藏经阁前晒了两架书，竹片压了一整天。', 'lib_clerk');
          ledgerAdd(s, {
            id: 'lg_shaishu_lib_clerk', chain: 'shaishu', kind: 'pact', who: 'lib_clerk', name: '老执事',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你帮老执事在藏经阁前晒了两架书，竹片压了一整天',
          });
        },
      },
      {
        t: '去库房搬两张竹席（−1 年）',
        ledger: 1,
        res: '你去库房翻出两张旧竹席，席边磨毛了，铺开还能用。书页重新排了一遍，最后一摞压上了新竹片。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'lib_clerk', 8);
          gainMerit(s, 4);
          log(s, 'deed', '你去库房搬来两张竹席，老执事把摊开的书页重新排了一遍。', 'lib_clerk');
          ledgerAdd(s, {
            id: 'lg_shaishu_lib_clerk', chain: 'shaishu', kind: 'favor', who: 'lib_clerk', name: '老执事',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你去库房搬来两张竹席，老执事把摊开的书页重新排了一遍',
          });
        },
      },
      {
        t: '说晒书会脆，转身走了',
        res: '你说书晒多了会脆，转身走了。老执事没拦，自己拿竹片压住席角，手指黑得发亮。',
        fx: (s) => {
          addFavor(s, 'lib_clerk', -4);
          log(s, 'omen', '老执事让你帮着晒书，你说书晒多了会脆，转身走了。', 'lib_clerk');
        },
      },
    ],
  },

  /* ---------- 执尺长老：测灵殿的乌木尺 ---------- */
  {
    id: 'lg_muchi_open', once: true, sig: true,
    scenes: ['plaza', 'gate', 'map'],
    ageMin: 20, ageMax: 55,
    title: '乌木尺',
    body: '测灵殿里，执尺长老把乌木尺搁在案上。尺身裂了一道细缝，尺尾那一寸红磨掉了大半，只剩一点暗色。他拿一块旧布擦尺，擦到裂缝处停了一下：「量人量了三十年，裂缝不碍事，尺尾的红不能淡。山下有朱砂，两块灵石一撮。你替我跑一趟，还是把尺磨一遍？」案边站着三个等测灵根的少年，手都攥着衣角。殿外石阶上落着几片干叶，风从门缝进来，把案上的名签吹翻了一角。尺旁搁着一只小瓷碟，碟底沉着一点去年的朱砂。',
    opts: [
      {
        t: '替他把乌木尺磨一遍（−1 年）',
        ledger: 1,
        res: '你拿细石把尺身裂缝两边磨平，又拿干布擦净。尺尾那点红露出来，虽然淡，还能认。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'measure_elder', 10);
          gainMerit(s, 6);
          log(s, 'bond', '你替执尺长老磨了一遍乌木尺，裂缝两边磨得一样平。', 'measure_elder');
          ledgerAdd(s, {
            id: 'lg_muchi_measure_elder', chain: 'muchi', kind: 'pact', who: 'measure_elder', name: '执尺长老',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你替执尺长老磨了一遍乌木尺，裂缝两边磨得一样平',
          });
        },
      },
      {
        t: '去山下买一撮朱砂（灵石 −2）',
        ledger: 1,
        cond: (s) => (ensure(s).lingshi || 0) >= 2,
        res: '你花两块灵石下山买回一撮朱砂。长老拿指尖蘸了一点，把尺尾的红重新描过，颜色比从前亮。',
        fx: (s) => {
          spendLingshi(s, 2);
          addFavor(s, 'measure_elder', 8);
          gainMerit(s, 4);
          log(s, 'deed', '你花两块灵石下山买了一撮朱砂，执尺长老把尺尾的红重新描过。', 'measure_elder');
          ledgerAdd(s, {
            id: 'lg_muchi_measure_elder', chain: 'muchi', kind: 'favor', who: 'measure_elder', name: '执尺长老',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你花两块灵石下山买了一撮朱砂，执尺长老把尺尾的红重新描过',
          });
        },
      },
      {
        t: '说尺旧了，该换一把',
        res: '你说尺旧了该换一把。他把布叠好，压在尺下，没应声，转身去叫下一个少年的名字。',
        fx: (s) => {
          addFavor(s, 'measure_elder', -4);
          log(s, 'omen', '执尺长老让你磨尺，你说尺旧了该换一把。', 'measure_elder');
        },
      },
    ],
  },

  /* ---------- 红姑：内门月例少了一份 ---------- */
  {
    id: 'lg_fenli_open', once: true, sig: true,
    scenes: ['plaza', 'gate', 'map'],
    ageMin: 20, ageMax: 55,
    title: '少的一份',
    body: '内门月例发到一半，红姑把名册往桌上一合。册上四十七个名字，桌上只摆了四十六份灵石，每份用红纸包着，缺的一份连红纸都没留下。她腕上的木珠碰在桌沿上，响了一声。她把名册推到你面前：「点名，发例，一下午。少的那份，是先记在册上，还是先垫上？」廊下排着领月例的人，脚边有人放着一只空布袋。桌上搁着算盘和半块印泥，印泥盒盖裂了一道缝。窗外风大，挂在檐下的木牌晃个不停。',
    opts: [
      {
        t: '帮她把四十六份发完，缺的记在册上（−1 年）',
        ledger: 1,
        res: '你拿着名册点名，红姑一份份递出去。发到最后，缺的那份在册角画了个圈，旁边落了日期。',
        fx: (s) => {
          spend(s, 1);
          addFavor(s, 'steward', 10);
          gainMerit(s, 8);
          log(s, 'deed', '你帮红姑发完内门月例，少的那一份记在了名册上。', 'steward');
          ledgerAdd(s, {
            id: 'lg_fenli_steward', chain: 'fenli', kind: 'pact', who: 'steward', name: '红姑',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你帮红姑发完内门月例，少的那一份记在了名册上',
          });
        },
      },
      {
        t: '把自己这块月例先垫上（灵石 −1）',
        ledger: 1,
        cond: (s) => (ensure(s).lingshi || 0) >= 1,
        res: '你拿出一块灵石，用红纸包好，压在桌角。红姑看了你一眼，把纸包收进抽屉，在册上添了一笔。',
        fx: (s) => {
          spendLingshi(s, 1);
          addFavor(s, 'steward', 8);
          gainMerit(s, 6);
          log(s, 'deed', '你垫了一块灵石，把内门月例少的那一份先补上了。', 'steward');
          ledgerAdd(s, {
            id: 'lg_fenli_steward', chain: 'fenli', kind: 'favor', who: 'steward', name: '红姑',
            amount: 1, due: y(s) + 1, scene: 'any',
            note: '你垫了一块灵石，把内门月例少的那一份先补上了',
          });
        },
      },
      {
        t: '说月例的事别找自己',
        res: '你说月例的事别找自己。红姑把名册收回去，珠子在腕上响了一声，自己站到桌边继续点名。',
        fx: (s) => {
          addFavor(s, 'steward', -4);
          log(s, 'omen', '红姑让你帮着点月例，你说月例的事别找自己。', 'steward');
        },
      },
    ],
  },
];

/* =============================== 回响 =============================== */

export const LEDGER_RETURNS_EXT26 = {
  /* ---------- 姜蘅：嫁接口 → 分株 ---------- */
  jiezhi: [
    {
      title: '剪口',
      body: '一年后的春上，姜蘅把你叫到药圃。西边第三畦那株老药活了，接口处鼓出一圈新皮，新枝抽出两片叶，叶背有一层细白绒。她拿剪子对着老枝比了比，没剪，先问你：「这根老枝留着，新枝长不壮。你说剪哪边？」畦边那只瓦盆还在，盆里盛着去年收的半盆陈雨水。丹房来收药的人站在畦外，脚边放着空竹篓，出了一块灵石的价。',
      opts: [
        {
          t: '剪老枝，让新枝长（−1 年）',
          res: '你扶住老枝，她一剪下去，剪口平得像削的。新枝没晃，接口那圈新皮一点没伤。',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'herb_keeper', 12);
            gainMerit(s, 8);
            log(s, 'bond', '你替姜蘅剪了老枝，接口那圈新皮没伤着。', 'herb_keeper');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 0, note: '药圃那株嫁接的老药活了，新枝压过了老枝', stage: 1 });
          },
        },
        {
          t: '把新枝移进瓦盆',
          res: '你端着瓦盆，她拿小铲把新枝连根土起出来。土团没散，根须白生生地贴在盆底。',
          fx: (s, e) => {
            addFavor(s, 'herb_keeper', 10);
            gainMerit(s, 6);
            log(s, 'deed', '你帮姜蘅把新枝移进瓦盆，根上带着原畦的湿土。', 'herb_keeper');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 0, note: '药圃那株嫁接的新枝移进了瓦盆，根上的土没散', stage: 1 });
          },
        },
        {
          t: '说再等一年，让两根都长长',
          res: '丹房来收药的人走了，竹篓空着。姜蘅把剪子收进围裙口袋，说那就再等一年。',
          fx: (s, e) => {
            addFavor(s, 'herb_keeper', -2);
            e.due = y(s) + 3;
            e.shown = -99;
            log(s, 'omen', '丹房来收药，你说再等一年，姜蘅把剪子收了回去。', 'herb_keeper');
          },
        },
      ],
    },
    {
      title: '分株',
      body: '又过一年，姜蘅把根边的土扒开，露出一截指头粗的老根，根上分出三株小苗。丹房收药的人来过两回，价从一块灵石加到两块，她没卖。今天她把三株小苗并排摆在畦沿，湿布裹了根，麻绳只系了一道。「留一株在畦里，一株给丹房，一株……你要不要？」她把手在围裙上擦了擦，等你伸手。',
      opts: [
        {
          t: '收下那株小苗',
          res: '你接过湿布包着的小苗，根上的土沉甸甸的。她说拿回去先种普通土里，活了再说话。',
          fx: (s, e) => {
            addItem(s, 'herb', 1);
            addFavor(s, 'herb_keeper', 14);
            gainMerit(s, 6);
            log(s, 'bond', '姜蘅把三株小苗里的一株给了你，湿布裹着根。', 'herb_keeper');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '都留在药圃，不带走',
          res: '你把三株小苗放回畦沿。姜蘅把它们一株株栽回土里，麻绳解开，湿布收进瓦盆。',
          fx: (s, e) => {
            addFavor(s, 'herb_keeper', 18);
            gainMerit(s, 10);
            log(s, 'deed', '三株小苗你没要，姜蘅把它们栽回了第三畦。', 'herb_keeper');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '让丹房拿走一株（灵石 +2）',
          res: '丹房收药的人取走一株，留下两块灵石。姜蘅把灵石推到你手边，自己留下两株。',
          fx: (s, e) => {
            addLingshi(s, 2);
            addFavor(s, 'herb_keeper', 12);
            gainMerit(s, 4);
            log(s, 'deed', '丹房收药的人拿走了三株小苗里的一株，留下两块灵石。', 'herb_keeper');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 石大壮：火色发白 → 开刃 ---------- */
  tiepeng: [
    {
      title: '火色发白',
      body: '一年后你路过铁棚，石大壮正对着一块铁坯下锤。风箱换了新板，拉起来不响。铁坯在砧上翻了个面，火星溅到棚柱上。他看见你，把锤往砧边一搁，用胳膊擦了把汗：「来得巧。这块坯是你上回按风箱赶出来的。打刀还是打剑？」淬火桶冒着白汽，桶边搭着一把旧钳。棚角多了一只装井水的木桶，水面漂着半片落叶。砧子底下压着两块灵石，是山下人放下的定钱。他等你答话。',
      opts: [
        {
          t: '打一把没开刃的刀（−1 年）',
          res: '他落锤，你递钳。铁坯一点点收薄，刀形出来时还是暗红的，浸进水里，白汽冲上棚顶。',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'smith', 12);
            gainMerit(s, 8);
            log(s, 'deed', '石大壮把你在铁棚按风箱时的那块铁坯打成了刀。', 'smith');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 0, note: '铁棚那块铁坯打成了刀，刃口还没开', stage: 1 });
          },
        },
        {
          t: '替他把钳子递过去',
          res: '你把旧钳递到他手边。他夹住铁坯翻了个面，锤声一下一下，火色从橘红转到发白。',
          fx: (s, e) => {
            addFavor(s, 'smith', 10);
            gainMerit(s, 6);
            log(s, 'bond', '你替石大壮递了钳子，看着铁坯的火色转到发白。', 'smith');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 0, note: '铁棚那块铁坯打成了刀，石大壮一直没开刃', stage: 1 });
          },
        },
        {
          t: '说这铁坯太小，改日再看',
          res: '他点点头，把铁坯夹回炉边。炉火压低了，砧上的锤印还热着，定钱两块灵石他没动。',
          fx: (s, e) => {
            addFavor(s, 'smith', -2);
            e.due = y(s) + 3;
            e.shown = -99;
            log(s, 'omen', '石大壮问你要打什么，你说铁坯太小，改日再看。', 'smith');
          },
        },
      ],
    },
    {
      title: '开刃',
      body: '又过一年，铁棚门口挂着一把没开刃的刀，刀柄用旧布缠了三圈。石大壮坐在砧子边磨那块磨石，磨石中间已经凹下去一道槽。他说刀是老早打好的，一直没开刃，留着看火色用。今天他把刀取下来，刀刃对着风口，光在刃口上走了一寸。「拿去，还是留在棚里？留这儿，下一个人用得上。」他脚边放着半桶新水，桶沿结了一圈白碱。',
      opts: [
        {
          t: '收下那把没开刃的刀',
          res: '你把刀接过来，旧布缠得很紧。他说没开刃的刀不伤人，留着看个念想。',
          fx: (s, e) => {
            addFavor(s, 'smith', 14);
            gainMerit(s, 6);
            log(s, 'bond', '石大壮把那把没开刃的刀给了你，刀柄缠着旧布。', 'smith');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '让他开刃（灵石 −2）',
          res: '你放下两块灵石。他把刀按在磨石上，来回推了十几下，刃口亮了一线，能照见棚口的火。',
          fx: (s, e) => {
            spendLingshi(s, 2);
            addFavor(s, 'smith', 12);
            gainMerit(s, 8);
            log(s, 'deed', '石大壮收了两块灵石，把那把刀开了刃。', 'smith');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '留在铁棚，等下一个用得上的人',
          res: '你把刀挂回棚门。他重新拿旧布把刀柄缠了一道，说下回有人来，报你的名字就行。',
          fx: (s, e) => {
            addFavor(s, 'smith', 18);
            gainMerit(s, 10);
            log(s, 'deed', '那把没开刃的刀留在了铁棚门口，石大壮把旧布重新缠了一遍。', 'smith');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 阿拾：伞柄上的名字 → 撑回檐下 ---------- */
  yusan: [
    {
      title: '伞柄上的名字',
      body: '一年后，招领条早被雨打烂了，那把伞还靠在门房后头。阿拾把伞举起来，转着伞柄给你看：蓝布条底下刻着一个小字，笔画被手磨圆了，认不出是哪个姓。她说前几日有人来问过一把旧伞，站在阶下，没敢进门；前日又来了一个，自称是丢了伞那人的兄弟。伞修好了，伞骨是她自己削竹片换的。她把伞往你面前递了递：「给哪边，你拿个主意。」',
      opts: [
        {
          t: '让来问过的兄弟拿走（−1 年）',
          res: '你陪阿拾在门房等到日头偏西。那兄弟上来，手在伞柄上摸到那个字，点了头。阿拾把伞递过去。',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'sweeper', 12);
            gainMerit(s, 8);
            log(s, 'deed', '来问伞的兄弟认出了伞柄上的字，旧伞还了回去。', 'sweeper');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 0, note: '门房檐下那把旧伞还给了来认的人，伞骨是阿拾削的', stage: 1 });
          },
        },
        {
          t: '先问清楚伞骨是哪年断的',
          res: '你问了两句，兄弟答得清楚。阿拾把伞收回门房，说等下一回雨停了再给。',
          fx: (s, e) => {
            addFavor(s, 'sweeper', 10);
            gainMerit(s, 6);
            log(s, 'bond', '你把来认伞的人问清楚了，阿拾把旧伞留在了门房。', 'sweeper');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 0, note: '门房檐下那把旧伞修好了，等一个雨天送出去', stage: 1 });
          },
        },
        {
          t: '说记不清了，再放几天',
          res: '兄弟在阶下站了一会儿，走了。阿拾把伞靠回门房后头，蓝布条被风吹起来一截。',
          fx: (s, e) => {
            addFavor(s, 'sweeper', -2);
            e.due = y(s) + 2;
            e.shown = -99;
            log(s, 'omen', '来问旧伞的人站在阶下，你说记不清了，再放几天。', 'sweeper');
          },
        },
      ],
    },
    {
      title: '撑回檐下',
      body: '又过一年，那把旧伞修得七七八八，蓝布条换了新的，伞面上补的那块油纸颜色深一些。来问的人没有再上山。阿拾把伞撑开搁在门房檐下，伞柄靠着一块石头，说留着，谁雨天没带伞就拿着用。她脚边那把新竹帚比从前又高了一截，帚柄上照样缠着旧布。檐外雨停了，石阶上有人踩过，留着一串水印。她看着那把伞，等你开口。',
      opts: [
        {
          t: '把伞撑在檐下，留给过路人',
          res: '你把伞往檐外挪了半寸，雨珠顺着伞沿滴下来。阿拾把石头垫在伞柄下，说这样风刮不走。',
          fx: (s, e) => {
            addFavor(s, 'sweeper', 16);
            gainMerit(s, 10);
            log(s, 'bond', '那把旧伞撑在了山门门房的檐下，阿拾把伞柄靠石头立稳。', 'sweeper');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把伞收进门房木匣',
          res: '你把伞折好，收进木匣，匣盖合上时夹住了一角油纸。阿拾伸手把纸角抽出来，压回伞面。',
          fx: (s, e) => {
            addFavor(s, 'sweeper', 12);
            gainMerit(s, 8);
            log(s, 'deed', '阿拾把旧伞折好，收进了门房的木匣里。', 'sweeper');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '留一块灵石，换六根新伞骨（灵石 −1）',
          cond: (s) => (ensure(s).lingshi || 0) >= 1,
          res: '你留下一块灵石。第二天阿拾从山脚回来，手里攥着六根新削的伞骨，脚上的草鞋全湿了。',
          fx: (s, e) => {
            spendLingshi(s, 1);
            addFavor(s, 'sweeper', 14);
            gainMerit(s, 8);
            log(s, 'deed', '你留了一块灵石给阿拾，她第二天换回六根新伞骨。', 'sweeper');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 苏持：三更梆子 → 没写名字的一页 → 签还回来（三幕） ---------- */
  zhiye: [
    {
      branch: 'ye',
      title: '三更的梆子',
      body: '又到三更，梆子响了一声就断了。你提着风灯巡到供词房，窗纸破了一个洞，案上少了一页供词，地上落着半枚湿脚印，一直通到廊柱后头。廊柱后头缩着一个人，鞋帮上全是泥，手里攥着那张纸。苏持从廊那头走来，铜尺在袖口里露出半截。她看了一眼脚印，又看了一眼你：「按堂规，先记时辰地点。你说，怎么记？」风灯晃了一下，把廊柱的影子拉长。',
      opts: [
        {
          t: '把时辰地点写进堂簿（−1 年）',
          res: '你就着风灯把时辰、廊柱、湿脚印一一写进堂簿。苏持看完，把铜尺往案上一搁，让廊柱后的人先站着。',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'elder_su', 12);
            gainMerit(s, 10);
            log(s, 'deed', '三更供词房少了半页，你按苏持的话记了时辰地点。', 'elder_su');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 0, note: '三更供词房少了半页，你按堂规记下了时辰地点', stage: 1 });
          },
        },
        {
          t: '顺着湿脚印追到廊外',
          res: '你提灯追到廊外，脚印在石阶下没了。你回头，那人还站在廊柱后，手里的纸压得很弯。',
          fx: (s, e) => {
            addFavor(s, 'elder_su', 10);
            gainMerit(s, 6);
            log(s, 'deed', '你顺着三更的湿脚印追到廊外，把人带了回来。', 'elder_su');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 0, note: '三更的湿脚印追到廊外，人还站在廊柱后', stage: 1 });
          },
        },
        {
          t: '说夜深看不清，等天亮再查',
          res: '苏持没说什么，把铜尺收回袖里。廊柱后的人缩得更低，风灯里的油又短了一截。',
          fx: (s, e) => {
            addFavor(s, 'elder_su', -2);
            e.due = y(s) + 2;
            e.shown = -99;
            log(s, 'omen', '三更供词房少了半页，你说夜深看不清，等天亮再查。', 'elder_su');
          },
        },
      ],
    },
    {
      branch: 'ye',
      title: '没写名字的一页',
      body: '又过一年，供词房那页纸补回来了，字迹是那个师弟的，写的是一段旧事，末尾没署名。苏持把两张纸并排压在铜尺下，一张少了半页，一张多出一页。她让你选：把补的那页订进案卷，还是单独收着，等他自己来认。廊外扫地的声音停了，有人站在阶下没进来。苏持没抬头，笔尖在纸边顿了一下。',
      opts: [
        {
          t: '订进案卷（−1 年）',
          res: '你把补的那页对齐，浆糊抹在书脊上，压平。苏持拿铜尺在纸面上一按，没留印。',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'elder_su', 12);
            gainMerit(s, 10);
            log(s, 'deed', '你把三更补回来的那页供词订进了案卷。', 'elder_su');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 0, note: '三更补回来的那页供词订进了案卷，字迹没署名', stage: 2 });
          },
        },
        {
          t: '单独收着，等他来认',
          res: '你把那页折好，夹进自己的册子。阶下的人影动了动，还是没进来。苏持把铜尺挪开，让开路。',
          fx: (s, e) => {
            addFavor(s, 'elder_su', 10);
            gainMerit(s, 8);
            log(s, 'bond', '你把那页没署名的供词单独收了，等他自己来认。', 'elder_su');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 0, note: '那页没署名的供词单独收着，等写它的人来认', stage: 2 });
          },
        },
        {
          t: '说再压几天',
          res: '苏持把两张纸分开，少了半页的压在左边，多出一页的压在右边。阶下的脚步声退了。',
          fx: (s, e) => {
            addFavor(s, 'elder_su', -2);
            e.due = y(s) + 2;
            e.shown = -99;
            log(s, 'omen', '供词房那页纸补回来了，你说再压几天。', 'elder_su');
          },
        },
      ],
    },
    {
      branch: 'ye',
      title: '签还回来',
      body: '又过一年，那桩事结了。苏持把值夜签从墙上取下来，签尾的墨磨掉了一层。她把签放在案角，旁边是一小罐桐油和半块墨。「堂里添了一条：家人重病，可先支月例。这一条不是为谁写的，是给往后的人留的。签你还用不用？」廊外风灯换了新油，灯芯剪得很齐。案上的铜尺擦过一遍，尺缝里那点陈墨还在。',
      opts: [
        {
          t: '在堂簿上写下自己的名字',
          res: '你提笔写名字，墨蘸得刚好。苏持看了一眼，把铜尺压在那一页边上，说这样翻起来不散。',
          fx: (s, e) => {
            addFavor(s, 'elder_su', 14);
            gainMerit(s, 10);
            log(s, 'deed', '你在戒律堂的堂簿上写下了自己的名字。', 'elder_su');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把签挂回墙上',
          res: '你把木签挂回原来那枚钉子上，签尾朝外。苏持把风灯往墙边挪了挪，光正照在签上。',
          fx: (s, e) => {
            addFavor(s, 'elder_su', 16);
            gainMerit(s, 8);
            log(s, 'bond', '你把值夜签挂回了戒律堂墙上，签尾朝外。', 'elder_su');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '收下这枚旧签',
          res: '你把旧签收进袖里，签尾的墨蹭了一点在布上。苏持没拦，只说下回值夜还有新签。',
          fx: (s, e) => {
            addFavor(s, 'elder_su', 18);
            gainMerit(s, 6);
            log(s, 'bond', '你收下了戒律堂那枚三更值夜签，签尾的墨蹭在袖里。', 'elder_su');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 洛清：旧界桩 → 回帖 ---------- */
  mingtie: [
    {
      title: '旧界桩',
      body: '一年后，洛清又来了。这次车马只剩一辆，名帖还是原来那张，边角磨白了。她把你叫到山门外半里地，拨开一丛枯草，露出一截埋在土里的木桩。桩上刻着邻宗的旧名号，字被雨水泡得发胀，还认得出两个。她从袖里摸出一张缺了角的旧舆图，缺的那一块正好是这里。「我找了两年，不是找人，是找这条旧界。你肯不肯替我把桩子拔出来看看？」草丛里落着几片干叶，风一吹，桩边的土松了一层。',
      opts: [
        {
          t: '蹲下把界桩周围的土刨开（−1 年）',
          res: '你刨开浮土，桩底露出一截刻痕，刻着半个旧姓。洛清蹲下来，拿手指把泥一点点抹掉，记在随身的小册上。',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'noble_lady', 12);
            gainMerit(s, 8);
            log(s, 'deed', '你替洛清刨开山门外旧界桩的土，桩底刻着一个旧姓。', 'noble_lady');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 0, note: '山门外旧界桩底下的旧姓，被洛清抄进了小册', stage: 1 });
          },
        },
        {
          t: '先照旧舆图把缺的角描下来',
          res: '你把缺角的轮廓比在桩子上，洛清拿炭笔描了一遍。纸边被草叶划出一道毛口。',
          fx: (s, e) => {
            addFavor(s, 'noble_lady', 10);
            gainMerit(s, 6);
            log(s, 'bond', '你照旧舆图把山门外界桩缺的那一角描了下来。', 'noble_lady');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 0, note: '旧舆图缺的那一角描在了山门外界桩旁', stage: 1 });
          },
        },
        {
          t: '说界桩的事该问执事房',
          res: '你把枯草拨回去，盖住半截木桩。洛清把舆图折好，站着看了一会儿山门。',
          fx: (s, e) => {
            addFavor(s, 'noble_lady', -2);
            e.due = y(s) + 2;
            e.shown = -99;
            log(s, 'omen', '洛清让你看旧界桩，你说界桩的事该问执事房。', 'noble_lady');
          },
        },
      ],
    },
    {
      title: '回帖',
      body: '又过一年，洛清的车停在同一个地方。她递来一张回帖，四角还是包着锦，来意那一栏这回填了两个字：借道。帖里夹着两块灵石和一小块旧舆图角，图纸已经发黄。她说旧界桩底下那半截字，她抄回去了；剩下的事要等宗门回话。「这帖你替我压着。哪天山门肯借道，我再来取。」她把车帘放下一半，等你接帖。',
      opts: [
        {
          t: '收下回帖，替她压着',
          res: '你把回帖和舆图角收进袖里，两块灵石在掌心硌了一下。车帘落下，青布车慢慢下了山道。',
          fx: (s, e) => {
            addLingshi(s, 2);
            addFavor(s, 'noble_lady', 14);
            gainMerit(s, 6);
            log(s, 'bond', '你替洛清压着那张回帖和旧舆图角。', 'noble_lady');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把回帖送到执事房（−1 年）',
          res: '你把回帖送进执事房，来意那两个字被抄在簿上。执事说借道的事要等长老们议，帖子先压着。',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'noble_lady', 16);
            gainMerit(s, 10);
            log(s, 'deed', '你把洛清的回帖送到了执事房，来意那栏写着借道。', 'noble_lady');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把两块灵石还给她',
          res: '你把两块灵石推回车边。洛清看了你一眼，把灵石收回去，把回帖留在你手里。',
          fx: (s, e) => {
            addFavor(s, 'noble_lady', 12);
            gainMerit(s, 10);
            log(s, 'deed', '洛清在回帖里夹了两块灵石，你把灵石还了回去。', 'noble_lady');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 宋绫：少了半箱 → 红布还回来 ---------- */
  biaogi: [
    {
      title: '少了半箱',
      body: '一年后，宋绫的镖车停在山门外。她掀开货箱，箱底少了半箱，麻绳还系着，绳结却不是她打的。刀柄内侧的旧布掀开一角，露出八道浅痕，第九道只划了一半。她蹲在车边，把空出来的位置比了比，站起来笑了一下，笑得很短：「货主还等着。赔，还是把少的说清楚，你替我拿个主意。」镖旗还插在车辕上，红布褪了一层色。',
      opts: [
        {
          t: '陪她去见货主，把少的说了（−1 年）',
          res: '你陪她走了半天山路，把少掉的半箱一五一十说了。货主脸色不好看，最后还是把脚钱减了，没要她赔。',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'red_blade', 12);
            gainMerit(s, 10);
            log(s, 'deed', '你陪宋绫去见货主，把少掉的半箱货当面说清楚了。', 'red_blade');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 0, note: '少了半箱的那趟镖，你和宋绫去货主面前说了清楚', stage: 1 });
          },
        },
        {
          t: '拿出两块灵石补上（灵石 −2）',
          cond: (s) => (ensure(s).lingshi || 0) >= 2,
          res: '你把两块灵石放在货箱盖上。宋绫吹了声口哨，没推回来，说下趟镖脚钱分你一半。',
          fx: (s, e) => {
            spendLingshi(s, 2);
            addFavor(s, 'red_blade', 10);
            gainMerit(s, 4);
            log(s, 'deed', '你拿出两块灵石，补上了宋绫那半箱镖货。', 'red_blade');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 0, note: '少了半箱的那趟镖，你垫了两块灵石', stage: 1 });
          },
        },
        {
          t: '说等天亮再点数',
          res: '她把箱盖合上，蹲回车边。红布镖旗在风里响了一声，第九道刻痕还只划了一半。',
          fx: (s, e) => {
            addFavor(s, 'red_blade', -2);
            e.due = y(s) + 2;
            e.shown = -99;
            log(s, 'omen', '宋绫的镖少了半箱，你说等天亮再点数。', 'red_blade');
          },
        },
      ],
    },
    {
      title: '红布还回来',
      body: '又过一年，宋绫不押那趟镖了。她把刀柄上的旧布解下来，摊在掌心里，八道浅痕旁边添了第九道，刻得比前八道深。红布洗过一回，颜色淡了，边角还是毛的。她往你面前一递：「这布跟了我九年。你要，就拿走；不要，我把它系回刀柄上。」山道边的车辙里积着雨水，映着一小片天。',
      opts: [
        {
          t: '收下那块旧红布',
          res: '你把红布叠好，收进袖里。她笑了一下，红刀在肩上晃了晃，刀柄光着，没再缠布。',
          fx: (s, e) => {
            addFavor(s, 'red_blade', 14);
            gainMerit(s, 6);
            log(s, 'bond', '宋绫把跟了她九年的旧红布解下来，给了你。', 'red_blade');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '帮她把红布系回刀柄',
          res: '你替她把布缠回刀柄，缠到最后一道，她伸手把结拉紧。红布压在旧痕上，颜色淡，还能认。',
          fx: (s, e) => {
            addFavor(s, 'red_blade', 16);
            gainMerit(s, 8);
            log(s, 'deed', '你帮宋绫把旧红布系回了刀柄，结拉得很紧。', 'red_blade');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '让她留给下一趟镖',
          res: '她把红布折好，塞回车辕边的布袋里。布袋口有一道旧缝，她拿针线补了两针。',
          fx: (s, e) => {
            addFavor(s, 'red_blade', 18);
            gainMerit(s, 10);
            log(s, 'deed', '宋绫把那块旧红布留在了车辕边，等下一趟镖用。', 'red_blade');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 顾青：像上的脸 → 空着的那段路 → 画案空了（三幕） ---------- */
  shiqing: [
    {
      branch: 'qing',
      title: '像上的脸',
      body: '一年后，那张绢像挂在画案后头的竹竿上。顾青说家属来取过一趟，看了一眼，说眼睛不像；又有人来，说衣领上的褶子像。他把画翻过来，背面用炭写了两行小字，记的是来取画那年冬天下了几场雪。案上另有一张新绢，画的是个没脸的背影，衣角磨破了。「这张我画不下去。你替我看看，是脸记不清了，还是人本来就不该画出来？」缺口碗里这次添了新墨，笔洗边上搁着一块干硬的馍。',
      opts: [
        {
          t: '把像取下来，还给来取的那家（−1 年）',
          res: '你取下像，卷好，送到山下那家。开门的人接过画，看了很久，说眼睛不像，还是留着。',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'painter', 12);
            gainMerit(s, 8);
            log(s, 'deed', '你把顾青画完的那张像取下来，交还给了来取画的那家。', 'painter');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 0, note: '顾青画完的那张像送回了山下，眼睛不像也留着', stage: 1 });
          },
        },
        {
          t: '让他把背影也画完',
          res: '你把绢转过来，他蘸墨落笔，衣角的破口一笔一笔描出来。画完他把笔搁在缺口碗上，没再添脸。',
          fx: (s, e) => {
            addFavor(s, 'painter', 10);
            gainMerit(s, 6);
            log(s, 'bond', '你让顾青把那张没脸的背影画完，衣角那道破口留着。', 'painter');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 0, note: '顾青那张没脸的背影画完了，衣角破口留着', stage: 1 });
          },
        },
        {
          t: '说画不出的就别画',
          res: '他把新绢卷起来，压在石头底下。竹竿上那张像被风吹得一晃，背面炭字蹭掉了一点。',
          fx: (s, e) => {
            addFavor(s, 'painter', -2);
            e.due = y(s) + 2;
            e.shown = -99;
            log(s, 'omen', '顾青画不下去那张背影，你说画不出的就别画。', 'painter');
          },
        },
      ],
    },
    {
      branch: 'qing',
      title: '空着的那段路',
      body: '又过一年，顾青改画舆图。他把一张山道图铺在画案上，从山门到山外，路都画全了，只剩中间一段空着。他说那段近路他没走过，给多少钱也不画。案角压着一双新草鞋，鞋底还没沾泥。「你要真想把这段补上，就跟我走一趟。走完我落墨，走不完就让它空着。」山道上的风把图角掀起来，纸边压着一块石头。',
      opts: [
        {
          t: '陪他把那段近路走一遍（−1 年）',
          res: '你陪他走了一趟，草鞋底沾了泥。回来他把那段路添上，路边还标了一块界石，墨线画得细。',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'painter', 12);
            gainMerit(s, 8);
            log(s, 'deed', '你陪顾青走了一遍山门外那段近路，舆图上空着的一截落了墨。', 'painter');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 0, note: '顾青舆图上空着的那段近路落了墨，路边标了界石', stage: 2 });
          },
        },
        {
          t: '替他把图送到执事房，先不补',
          res: '你把图卷好，送到执事房，说这段路没走过。执事把图收进柜里，在封皮上记了日期。',
          fx: (s, e) => {
            addFavor(s, 'painter', 10);
            gainMerit(s, 6);
            log(s, 'deed', '顾青的舆图没补那段近路，你替他送到了执事房。', 'painter');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 0, note: '顾青的舆图送到了执事房，那段近路还空着', stage: 2 });
          },
        },
        {
          t: '说近路不必画',
          res: '他把图角压回石头下，把草鞋收进案底，说那就空着。山道上的风停了一会儿。',
          fx: (s, e) => {
            addFavor(s, 'painter', -2);
            e.due = y(s) + 2;
            e.shown = -99;
            log(s, 'omen', '顾青问要不要补那段近路，你说近路不必画。', 'painter');
          },
        },
      ],
    },
    {
      branch: 'qing',
      title: '画案空了',
      body: '又过一年，顾青不画活人了，只画山。画案上那张舆图已经画满，空着的那段路添了一道细墨，路边标了一块界石。他把笔搁进缺口碗里，洗了手，青衫袖口那圈墨还在。他说要上山住一阵，画案留给下一个肯坐下的人。案下压着一卷裁好的纸，用细麻绳捆着，纸边压得很平。山门外的风把画案上的灰吹开一层。他把纸卷往你这边推了推。',
      opts: [
        {
          t: '收下那卷裁好的纸',
          res: '你把纸卷接过来，麻绳系得很松。他说纸是给肯坐下来的人留的，别拿去垫桌脚。',
          fx: (s, e) => {
            addFavor(s, 'painter', 14);
            gainMerit(s, 8);
            log(s, 'bond', '顾青把那卷裁好的纸推给你，麻绳系得很松。', 'painter');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '帮他把画案搬到山门内',
          res: '你和他一人抬一头，把画案搬进山门廊下。案脚沾了泥，他拿袖子擦了两下，没擦干净。',
          fx: (s, e) => {
            addFavor(s, 'painter', 16);
            gainMerit(s, 10);
            log(s, 'deed', '你帮顾青把画案搬进了山门廊下，案脚还沾着泥。', 'painter');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把那张舆图交给执事房',
          res: '你把舆图卷好送去执事房。画案上只剩一块压纸的石头，石头底下压着半张废纸。',
          fx: (s, e) => {
            addFavor(s, 'painter', 18);
            gainMerit(s, 6);
            log(s, 'deed', '顾青画满的舆图，你替他交给了执事房。', 'painter');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 阿九：收件人 → 近处的信 ---------- */
  muxia: [
    {
      title: '收件人',
      body: '一年后，那只木匣又出现在门房外。麻绳换了一根新的，铁皮角多了一道磕痕。阿九把匣盖掀开一条缝，里头是几封用油纸包着的信，最上头那封封皮湿过又干了，字迹晕开一小块。她说那晚收件人把信烧了一封，剩下的退了回来；烧信的人如今不在山下了。「这匣子还得再送一回。规矩你懂，我还说：不问里头是什么。」她把匣子推过来，黑纱下的眼睛看着你。',
      opts: [
        {
          t: '再送一趟（−1 年）',
          res: '你提着木匣又走到石碑旁。这回收件人没烧信，把油纸包收进怀里，多放了一块灵石在石碑上。',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'night_walker', 12);
            gainMerit(s, 8);
            log(s, 'deed', '你又替阿九夜里送了一趟木匣，收件人收下了剩下的几封信。', 'night_walker');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 0, note: '退回的几封信又送了一趟，收件人收下了', stage: 1 });
          },
        },
        {
          t: '把退回的信送回原处',
          res: '你问清了信是从哪来的，连夜送回山外那个院子。门缝里塞进去时，屋里亮了一下灯。',
          fx: (s, e) => {
            addFavor(s, 'night_walker', 10);
            gainMerit(s, 6);
            log(s, 'bond', '你把退回的几封信送到了山外那个院子，门缝里亮了一下灯。', 'night_walker');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 0, note: '退回的几封信送回了山外院子，门缝里亮过灯', stage: 1 });
          },
        },
        {
          t: '说夜里不走那条路',
          res: '她把匣盖合上，麻绳重新系紧。门房外只有灯，山道上的石头黑着。',
          fx: (s, e) => {
            addFavor(s, 'night_walker', -2);
            e.due = y(s) + 2;
            e.shown = -99;
            log(s, 'omen', '阿九让你再送一趟木匣，你说夜里不走那条路。', 'night_walker');
          },
        },
      ],
    },
    {
      title: '近处的信',
      body: '又过一年，阿九只接山门附近的单了。她脚上的布鞋还是前掌厚后跟薄，鞋底沾着夜露。她把一块磨得发亮的木牌挂在门房钉子上，牌上刻着两个字：近处。她说远路的信送得慢，有时候人搬家了、不在了，信还没到；近处的信也有人等。木牌下压着一小卷麻绳，是她留给你捆东西用的。她把斗笠往肩后一推，等你说话。',
      opts: [
        {
          t: '收下那卷麻绳',
          res: '你把麻绳收进袖里，绳头还带着夜里的潮气。她把空木匣挎上肩，说下回有近处的单再叫你。',
          fx: (s, e) => {
            addFavor(s, 'night_walker', 14);
            gainMerit(s, 6);
            log(s, 'bond', '阿九把木牌下那卷麻绳留给了你，绳头带着夜露。', 'night_walker');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '帮她把木牌挂高一点',
          res: '你踩上门槛，把木牌往上挪了两寸，钉子敲紧。她退远两步看了看，说这回夜里也看得见。',
          fx: (s, e) => {
            addFavor(s, 'night_walker', 16);
            gainMerit(s, 8);
            log(s, 'deed', '你帮阿九把写着近处的木牌挂高了两寸。', 'night_walker');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '劝她再去接远路的单',
          res: '她想了想，说远路也走过，人没了信还在。木牌她没挪，只把斗笠往下压了压。',
          fx: (s, e) => {
            addFavor(s, 'night_walker', 12);
            gainMerit(s, 8);
            log(s, 'deed', '你劝阿九再去接远路的单，她说人没了信还在。', 'night_walker');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 符摊小妹：墨浮了 → 空纸一卷 ---------- */
  zhusha: [
    {
      title: '墨浮了',
      body: '一年后，摊前围了几个人。有人拿着一张画坏的符来闹，说花了钱画不成。小妹把那张纸接过去，对着日头一照，又用指甲在墨迹边刮了一下：「这是蘸了水画的。水多，墨浮，不是纸的事。」那人还要争，她也不吵，只把画坏的符压回摊角，从摊下抽出一张新纸。「你替我按住这张，让大家看清，新纸受不受墨。按不按？」木牌被风刮得晃了一下，摊边的竹夹少了一只。',
      opts: [
        {
          t: '按住新纸，让她当场画一道（−1 年）',
          res: '你按住纸角，她蘸朱砂落笔，一笔到底。围观的人没再说话，那人把空纸卷走，把画坏的留在摊上。',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'fu_shopgirl', 12);
            gainMerit(s, 8);
            log(s, 'deed', '你在符摊按住新纸，让小妹当场画了一道符给来闹的人看。', 'fu_shopgirl');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 0, note: '符摊上来闹的人被一张新纸当场画符堵了回去', stage: 1 });
          },
        },
        {
          t: '把画坏的符和墨碟都留下作证',
          res: '你把画坏的符摊在木板上，墨碟放在旁边。看的人多了，那人把纸收回去，嘀咕着走了。',
          fx: (s, e) => {
            addFavor(s, 'fu_shopgirl', 10);
            gainMerit(s, 6);
            log(s, 'bond', '你把画坏的符和墨碟留在摊上作证，小妹把纸折了起来。', 'fu_shopgirl');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 0, note: '画坏的符和墨碟留在了符摊上，来闹的人走了', stage: 1 });
          },
        },
        {
          t: '说多一事不如少一事',
          res: '你往后退了半步。小妹自己按住新纸，冲围观的人说看清了。那张画坏的符被风吹到了桌脚。',
          fx: (s, e) => {
            addFavor(s, 'fu_shopgirl', -2);
            e.due = y(s) + 2;
            e.shown = -99;
            log(s, 'omen', '有人拿着画坏的符来闹，你说多一事不如少一事。', 'fu_shopgirl');
          },
        },
      ],
    },
    {
      title: '空纸一卷',
      body: '又过一年，符摊挪回了原来的地方，木牌换了一块新的，漆还没干。小妹把一叠裁好的空纸理齐，用细麻绳捆成两卷，一卷压在摊角，一卷推到你面前。她说那年来闹的人后来成了回头客，买纸不问价。摊下那只竹筒换成了木桶，水面上漂着一片干叶。她把纸卷又往你这边推了推：「留着。哪天想写点什么，别写在墙上。」',
      opts: [
        {
          t: '收下那卷空纸',
          res: '你把纸卷接过来，细麻绳打了个活结。她低头继续裁下一叠，裁刀在木板上响了一声。',
          fx: (s, e) => {
            addFavor(s, 'fu_shopgirl', 14);
            gainMerit(s, 6);
            log(s, 'bond', '小妹把那卷裁好的空纸留给了你，细麻绳打了个活结。', 'fu_shopgirl');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把纸卷放回摊角，留给来买纸的人',
          res: '你把纸卷放回摊角，压平。她笑了一下，说那这卷不收钱，谁买空纸就搭一张试笔。',
          fx: (s, e) => {
            addFavor(s, 'fu_shopgirl', 16);
            gainMerit(s, 8);
            log(s, 'deed', '那卷空纸放回了符摊角，留给来买纸的人试笔。', 'fu_shopgirl');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '买下两卷，留一块灵石（灵石 −1）',
          cond: (s) => (ensure(s).lingshi || 0) >= 1,
          res: '你留下一块灵石，把两卷纸都拿走。她追上来，又往你袖里塞了一张裁好的空纸。',
          fx: (s, e) => {
            spendLingshi(s, 1);
            addFavor(s, 'fu_shopgirl', 18);
            gainMerit(s, 6);
            log(s, 'deed', '你留了一块灵石，买走了符摊的两卷空纸。', 'fu_shopgirl');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 掌门：补瓦人的名字 → 雨停之后 ---------- */
  duanyu: [
    {
      title: '补瓦人的名字',
      body: '一年后，主殿不漏雨了。掌门让人把梯子搬下来，梯脚那块旧布已经磨烂。他从梁上取下一片换下来的旧瓦，瓦背朝上，刻着三个人名，最上面那个被雨水泡得只剩一横。掌门用指腹在那一横上按了按：「补瓦的人换过三茬。你上回补的那块，瓦背是空的。」他把旧瓦和一把小刻刀并排放在案上，刀柄上缠着麻线。殿外檐铃被风吹得响了一声。',
      opts: [
        {
          t: '把自己的名字刻在瓦背（−1 年）',
          res: '你拿刻刀在瓦背划下名字，石粉落在指缝里。掌门看了一眼，把瓦翻过来，放回梁下那格。',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'zongzhu', 12);
            gainMerit(s, 8);
            log(s, 'deed', '你在主殿换下来的旧瓦背上刻了自己的名字。', 'zongzhu');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 0, note: '主殿换下来的旧瓦背上刻了你的名字', stage: 1 });
          },
        },
        {
          t: '把旧瓦留在殿角，不动名字',
          res: '你把旧瓦放回殿角，瓦背上的三个名字朝上。掌门把刻刀收回袖里，说留着也好，认得出从前的人。',
          fx: (s, e) => {
            addFavor(s, 'zongzhu', 10);
            gainMerit(s, 6);
            log(s, 'bond', '主殿那片旧瓦留在了殿角，瓦背上的名字没动。', 'zongzhu');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 0, note: '主殿那片旧瓦留在殿角，瓦背上的旧名字朝上', stage: 1 });
          },
        },
        {
          t: '说一块旧瓦留着没用',
          res: '掌门把瓦放回案上，说没用也压过三年雨。殿外的檐铃又响了一声。',
          fx: (s, e) => {
            addFavor(s, 'zongzhu', -2);
            e.due = y(s) + 2;
            e.shown = -99;
            log(s, 'omen', '掌门拿出补瓦的旧瓦，你说一块旧瓦留着没用。', 'zongzhu');
          },
        },
      ],
    },
    {
      title: '雨停之后',
      body: '又过一年，主殿又换过一回瓦。掌门把那片旧瓦从殿角取出来，瓦背上的名字被摩挲得发亮。他说这山门里换个瓦、修个桶都要有人做，名册上记的是大事，瓦背上记的是小事，小事也不能空着。他把瓦递到你面前，另一只手按着殿前的石栏。「这片瓦你收着，还是放回梁上？」殿前石阶被雨洗得发青，远处有人扫地。',
      opts: [
        {
          t: '收下那片旧瓦',
          res: '你把瓦接过来，瓦背上的名字朝下。掌门把手从石栏上收回去，说拿走就拿走，别嫌沉。',
          fx: (s, e) => {
            addFavor(s, 'zongzhu', 14);
            gainMerit(s, 6);
            log(s, 'bond', '掌门把主殿那片刻着补瓦人名字的旧瓦给了你。', 'zongzhu');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把瓦放回梁上',
          res: '你踩着梯子把瓦放回梁上那格，瓦背朝外。掌门在梯下扶着，说下回换瓦的人看得见。',
          fx: (s, e) => {
            addFavor(s, 'zongzhu', 16);
            gainMerit(s, 8);
            log(s, 'deed', '你把主殿那片旧瓦放回了梁上，瓦背朝外。', 'zongzhu');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把瓦交给执事房收着',
          res: '你把瓦送到执事房，登记在册。掌门在阶下站着，看执事把瓦放进木箱，才转身回殿。',
          fx: (s, e) => {
            addFavor(s, 'zongzhu', 18);
            gainMerit(s, 6);
            log(s, 'deed', '你把主殿那片旧瓦交给了执事房收着。', 'zongzhu');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 丹房婆婆：灰里的陶片 → 瓦罐满了 ---------- */
  luhui: [
    {
      title: '灰里的陶片',
      body: '一年后，丹房换了一回炉条。婆婆把那只瓦罐挪到灶边，揭开碎砖，罐里除了废丹，还压着半块陶片。陶片上有个烧进去的字，只剩半边，像「吴」也像「陈」。她把陶片在手里翻了两面，说这炉子换过三茬，炸过两回，姓吴的那回替陈执事添过柴。她把陶片搁在灶沿，问你：「留着压罐，还是扔回灰里？」炉膛里的火低了一寸，缺口碗里的水换清了。',
      opts: [
        {
          t: '把陶片压回罐口（−1 年）',
          res: '你把陶片放回罐口，压上碎砖。婆婆蹲下看了看，说压住好，罐里的苦味跑不出来。',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'dan_granny', 12);
            gainMerit(s, 8);
            log(s, 'deed', '你把灰里筛出的半块陶片压回了丹房那只瓦罐口。', 'dan_granny');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 0, note: '灰里筛出的半块陶片压回了瓦罐口，碎砖下面', stage: 1 });
          },
        },
        {
          t: '把陶片送去执事房问一句',
          res: '你把陶片送到执事房，执事翻了两页旧册，说炉条换过三回，添柴的人记不全了。',
          fx: (s, e) => {
            addFavor(s, 'dan_granny', 10);
            gainMerit(s, 6);
            log(s, 'deed', '你把灰里的半块陶片送去执事房问了一句，旧册上记不全。', 'dan_granny');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 0, note: '半块陶片送去执事房问过，旧册上记不全添柴的人', stage: 1 });
          },
        },
        {
          t: '说半块陶片认不出字，扔了',
          res: '你把陶片丢回灰筐，碰在碎炭上响了一声。婆婆没拦，把碎砖压回罐口。',
          fx: (s, e) => {
            addFavor(s, 'dan_granny', -2);
            e.due = y(s) + 2;
            e.shown = -99;
            log(s, 'omen', '灰里筛出半块陶片，你说认不出字，扔回了灰筐。', 'dan_granny');
          },
        },
      ],
    },
    {
      title: '瓦罐满了',
      body: '又过一年，那只瓦罐满了，废丹一层压一层，罐口的碎砖已经压不住。婆婆把罐子搬到丹房后头，灶边空出一块地方。她说这些丹都苦过一回，扔了可惜，埋了占地方，留着也没人吃。她拿了一把小铲，递给你：「你挖坑，还是我挖？」灶边的旧蒲扇只剩几根扇骨，她用布条重新缠过。后山根下的土很松，一铲就下去。',
      opts: [
        {
          t: '接过铲子挖坑',
          res: '你挖了个浅坑，把瓦罐放进去，填上土。婆婆往土上撒了把炉灰，说这样雨水冲不走。',
          fx: (s, e) => {
            addFavor(s, 'dan_granny', 14);
            gainMerit(s, 8);
            log(s, 'deed', '你在丹房后头挖了个坑，把那罐废丹埋了。', 'dan_granny');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把瓦罐搬进库房收着',
          res: '你把瓦罐抱进库房，放在最里头的木架上。婆婆跟在后头，把罐口的碎砖扶正。',
          fx: (s, e) => {
            addFavor(s, 'dan_granny', 16);
            gainMerit(s, 10);
            log(s, 'bond', '你把那罐废丹搬进了库房，婆婆把碎砖扶正了。', 'dan_granny');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '收下一颗废丹作念想',
          res: '婆婆从罐口拣了一颗裂丹给你，丹皮发黑，入手很轻。她说苦，别含太久。',
          fx: (s, e) => {
            addFavor(s, 'dan_granny', 12);
            gainMerit(s, 6);
            log(s, 'bond', '婆婆把瓦罐里的一颗废丹给了你，丹皮发黑，入手很轻。', 'dan_granny');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 老执事：雨点落在书上 → 竹片补书 ---------- */
  shaishu: [
    {
      title: '雨点落在书上',
      body: '一年后，藏经阁又晒书。日头正好，天边却压过来一片黑云。老执事抬头看了看，手里的竹片还没放下，第一滴雨已经落在最靠外那架书上，纸面洇出一个深点。他站在两架书中间，左边是旧经，右边是借抄的册子，哪一架都经不起淋。他冲你喊了一声，声音被风吹散了一半：「先收哪架？你替我拿个主意。」竹席边角被风卷起来，檐下的燕子窝空着。',
      opts: [
        {
          t: '先收旧经，用自己外衣盖住（−1 年）',
          res: '你脱下外衣盖住旧经，一趟趟搬进阁里。外衣湿透了，旧经的书页只沾了几点雨星。',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'lib_clerk', 12);
            gainMerit(s, 10);
            log(s, 'deed', '雨点落下来时你先收了旧经，用外衣盖着搬进了阁里。', 'lib_clerk');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 0, note: '那场急雨里你先收了旧经，外衣盖着搬进了阁', stage: 1 });
          },
        },
        {
          t: '先收借抄的册子，旧经有匣',
          res: '你把借抄的册子一摞摞抱进阁，旧经留在匣里。雨下密了，竹席上砸出一层白点。',
          fx: (s, e) => {
            addFavor(s, 'lib_clerk', 10);
            gainMerit(s, 8);
            log(s, 'deed', '雨点落下来时你先收了借抄的册子，旧经留在匣里。', 'lib_clerk');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 0, note: '那场急雨里你先收了借抄的册子，旧经留在匣里', stage: 1 });
          },
        },
        {
          t: '说雨说不定下不过来，先看看',
          res: '风把竹席掀翻了一张。老执事自己弯腰去按，雨点已经连成线。',
          fx: (s, e) => {
            addFavor(s, 'lib_clerk', -2);
            e.due = y(s) + 2;
            e.shown = -99;
            log(s, 'omen', '乌云压过来，你说雨下不过来，先看看。', 'lib_clerk');
          },
        },
      ],
    },
    {
      title: '竹片补书',
      body: '又过一年，上回那场急雨淋湿了半架书。老执事把受潮的册子一本本摊在案上，页角用竹片压平，裂开的书脊补了薄浆糊。他补书时眼睛离纸很近，鼻尖几乎碰上字。补完一本，他把竹片递给你，让你压住摊开的最后一页。「这页补了三回。纸能补，字补不回来。」案角那半块旧墨还在，墨面被磨出一个浅坑。窗外又阴了。',
      opts: [
        {
          t: '替他压住最后一页',
          res: '你按着竹片，他把裂开的页角对齐，浆糊抹得很薄。压了半晌，纸面平了，字迹没再晕。',
          fx: (s, e) => {
            addFavor(s, 'lib_clerk', 14);
            gainMerit(s, 8);
            log(s, 'bond', '你替老执事压住摊开的最后一页，纸面压平了。', 'lib_clerk');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '帮他把补好的书搬回架上',
          res: '你抱着一摞补好的书回架上，按旧位置一册册插回去。老执事跟在后面，手指在书脊上点了一遍。',
          fx: (s, e) => {
            addFavor(s, 'lib_clerk', 16);
            gainMerit(s, 10);
            log(s, 'deed', '你帮老执事把补好的书搬回了架上，一册册插回原位。', 'lib_clerk');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '收下那片压书的竹片',
          res: '你把竹片收进袖里，竹片被手磨得发亮。他说留着压纸，写坏了也能压平。',
          fx: (s, e) => {
            addFavor(s, 'lib_clerk', 18);
            gainMerit(s, 6);
            log(s, 'bond', '老执事把压书的那片竹片给了你，竹面磨得发亮。', 'lib_clerk');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 执尺长老：量错的那一回 → 尺尾的刻痕 ---------- */
  muchi: [
    {
      title: '量错的那一回',
      body: '一年后，执尺长老把乌木尺装进布袋，说要下山一趟。殿外石阶上站着个挑柴的汉子，手上有旧茧，是当年被他判成下品的人。长老站在殿门口，布袋攥在手里，没迈出去。他回头看你：「殿里还有三个人没量。你替我看着尺，还是跟我下山走一趟？」尺尾的红重新描过，颜色比从前亮。案上的瓷碟里还剩半撮朱砂，风吹过来，红末子贴着碟沿打转。',
      opts: [
        {
          t: '陪他下山走一趟（−1 年）',
          res: '你陪他走到山脚。挑柴的汉子看见他，把柴捆放下，叫了一声长老。两人站在路边说了几句话，谁也没提当年。',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'measure_elder', 12);
            gainMerit(s, 10);
            log(s, 'deed', '你陪执尺长老下山，去看了当年被他判成下品的那个人。', 'measure_elder');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 0, note: '执尺长老下山看了当年判错的人，当年的事没提', stage: 1 });
          },
        },
        {
          t: '替他把殿里三个人量完',
          res: '你扶着尺，他报名字。三个少年量完，手心全是汗。他把尺尾擦了擦，布袋留在案上。',
          fx: (s, e) => {
            addFavor(s, 'measure_elder', 10);
            gainMerit(s, 8);
            log(s, 'deed', '你替执尺长老把殿里剩下的三个少年量完了。', 'measure_elder');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 0, note: '殿里剩下的三个少年量完了，尺尾擦过一遍', stage: 1 });
          },
        },
        {
          t: '说过去的事就算了吧',
          res: '他把布袋放回案上，坐回椅子。殿外的挑柴汉子站了一会儿，担起柴走了。',
          fx: (s, e) => {
            addFavor(s, 'measure_elder', -2);
            e.due = y(s) + 2;
            e.shown = -99;
            log(s, 'omen', '执尺长老要下山，你说过去的事就算了。', 'measure_elder');
          },
        },
      ],
    },
    {
      title: '尺尾的刻痕',
      body: '又过一年，执尺长老把乌木尺尾的红磨平，重新描了一道。尺尾那道旧刻痕他留着了，说留着记得住错。殿里新来一批测灵根的少年，队伍排到门外，跟当年一样攥着衣角。他把尺放在案上，让你看尺尾：「量人的事，我干够了。往后这尺得换个人执。你说，该交给谁？」殿外日头偏西，石阶上的影子拉得很长。',
      opts: [
        {
          t: '说该交给记得住错的人',
          res: '他把尺往你这边推了推，尺尾的刻痕朝着你。他说记得住错的人，量人时手会慢一点。',
          fx: (s, e) => {
            addFavor(s, 'measure_elder', 14);
            gainMerit(s, 10);
            log(s, 'bond', '执尺长老问尺该交给谁，你说记得住错的人。', 'measure_elder');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '说该交给量得准的人',
          res: '他笑了一下，说自己量了三十年，准的时候多，错的那一回也记得。案上的朱砂碟被风推了半寸。',
          fx: (s, e) => {
            addFavor(s, 'measure_elder', 16);
            gainMerit(s, 8);
            log(s, 'deed', '执尺长老问尺该交给谁，你说量得准的人。', 'measure_elder');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '说这尺不如留在殿里',
          res: '他把尺收回布袋，挂在案后墙上。少年们排着队，一个接一个把手按上测灵石。',
          fx: (s, e) => {
            addFavor(s, 'measure_elder', 18);
            gainMerit(s, 6);
            log(s, 'deed', '你说乌木尺该留在测灵殿里，执尺长老把它挂回了墙上。', 'measure_elder');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],

  /* ---------- 红姑：红纸包 → 腕上的木珠 ---------- */
  fenli: [
    {
      title: '红纸包',
      body: '一年后，被圈了名字的人来领月例。红姑没翻册子，从桌下抽出一只红纸包，纸包上压着三块灵石，红纸折了四折。她说那人冒领过一回，扣三个月，如今补齐；补齐的数目一分不多，一分不少。她把纸包和名册一起推到你面前：「一年前发月例你也在场。这包是当面给他，还是让他自己来拿？」廊下那个人的影子投在门槛上，没进来。算盘上的珠子拨回原位，响了一声。',
      opts: [
        {
          t: '当面给他，把账点清（−1 年）',
          res: '你把红姑点好的三块灵石摊在桌上，一块块数给他看。红纸包空了，名册上画了个钩。',
          fx: (s, e) => {
            spend(s, 1);
            addFavor(s, 'steward', 12);
            gainMerit(s, 10);
            log(s, 'deed', '你当着冒领人的面把红纸包点清，三块灵石一块不少。', 'steward');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 0, note: '内门少的那份月例补齐了，红纸包里三块灵石当面点清', stage: 1 });
          },
        },
        {
          t: '让他自己来拿，先问清缘由',
          res: '那人走进来，把缘由说了一遍。红姑听完，把红纸包推过去，说三个月扣的是冒领，补的是该得。',
          fx: (s, e) => {
            addFavor(s, 'steward', 10);
            gainMerit(s, 8);
            log(s, 'bond', '你让冒领的人自己进来说清缘由，红姑把红纸包推了过去。', 'steward');
            ledgerSettle(s, e.id);
            next(s, e, { kind: 'favor', amount: 2, years: 0, note: '冒领的人进来说清缘由，红纸包推了过去', stage: 1 });
          },
        },
        {
          t: '说这事还是红姑自己定',
          res: '红姑把红纸包收回桌下，说那就再放几天。廊下的人影退到台阶下，没走远。',
          fx: (s, e) => {
            addFavor(s, 'steward', -2);
            e.due = y(s) + 2;
            e.shown = -99;
            log(s, 'omen', '红姑把补齐的红纸包推过来，你说这事还是她自己定。', 'steward');
          },
        },
      ],
    },
    {
      title: '腕上的木珠',
      body: '又过一年，年底补账。红姑把腕上的木珠串拆开，数了一遍，又串回去，少了两颗，她没找。桌上摆着补齐的月例册，每一页都盖了印，印泥盒换了新的。她说内门这么大，说到底就是谁住哪间、谁先吃饭。人走了账还挂着，欠着就记着。她从抽屉里摸出两颗木珠，搁在册子上：「你那年帮我发月例，这两颗该是你的。」窗外风停了，檐下木牌不再响。',
      opts: [
        {
          t: '收下两颗木珠',
          res: '你把木珠收进掌心，珠面被手磨得温。她把剩下的珠子串回腕上，说少两颗也照样数得清。',
          fx: (s, e) => {
            addFavor(s, 'steward', 14);
            gainMerit(s, 6);
            log(s, 'bond', '红姑从腕上拆下两颗木珠给了你，珠面磨得温。', 'steward');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把木珠串回她腕上',
          res: '你拿过木珠，顺着旧绳一颗颗串回去。红姑抬手看了看，说绳子松了，正好该换一根。',
          fx: (s, e) => {
            addFavor(s, 'steward', 16);
            gainMerit(s, 8);
            log(s, 'deed', '你把两颗木珠串回了红姑腕上，旧绳换了一根。', 'steward');
            ledgerSettle(s, e.id);
          },
        },
        {
          t: '把木珠压在月例册下',
          res: '你把木珠放在册角，压上算盘。红姑看了你一眼，把月例册合上，说那就记在册上，算你这个月的。',
          fx: (s, e) => {
            addFavor(s, 'steward', 18);
            gainMerit(s, 10);
            log(s, 'deed', '两颗木珠压在了内门月例册下，红姑把册子合上了。', 'steward');
            ledgerSettle(s, e.id);
          },
        },
      ],
    },
  ],
};
