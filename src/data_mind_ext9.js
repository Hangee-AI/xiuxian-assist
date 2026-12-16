/* 灵墟 · 心事扩展包 9（协作者内容区：M-10 三途/魔道/场景专供 +16）；lead 只做接线）
 *
 * 字段与写法照搬 src/data_mind.js 的 MINDS 条目与 data_mind_ext4.js：
 *   { id: 'mx9_<slug>', npc: <people id 或 null>, title, say, call, need: [{key,n,text}], pay: {...}, due, weight, scene?, when?, chain?, step?, after?, next?, keepsake?, party? }
 * need.key 只可用：visit_gate|visit_map|visit_plaza|visit_library|visit_alchemy|visit_sword|visit_realm|visit_tribulation|visit_forest|copy|herb|brew|craft_fu|battle
 * pay 数值：bond 1~3、merit 5~10、karma ±1、log 一句人话；scene 只写 8 场景之一或省略；due 5~12；weight 3~9。
 * 已由 src/life.js 并入 MINDS 总表，写入即生效。
 * 自检：node --check src/data_mind_ext9.js；node scripts/validate-content.mjs；node scripts/sim-events.mjs 40。
 */

/* 三途与邪门只读既有状态：l.craft.paths[path] = { at, teacher, track: 'orth' | 'dark' }
 * （见 src/craft.js learnPath / trackOf），不新增字段、不自行发道途、不给修为。 */
const pathTrack = (l, p) => {
  const paths = l && l.craft && l.craft.paths;
  return paths && paths[p] ? paths[p].track || 'orth' : null;
};
const hasOrth = (l, p) => pathTrack(l, p) === 'orth';
const hasDark = (l) => {
  const paths = l && l.craft && l.craft.paths;
  return !!paths && Object.keys(paths).some((k) => paths[k] && paths[k].track === 'dark');
};

export const MINDS_EXT9 = [
  /* ================= 本包口径 =================
   * 16 条 = 丹途 4 + 符途 4 + 阵途 4 + 邪门 4。
   * 丹/符/阵三条只在对应道途走的是正道时出现；邪门四条只在任一道途走的是
   * dark 时出现。没有选道途、或只学了山门外的邪门，则看不到另一组。
   * 全部用新 chain 或无 chain，不接 M-06~M-09 的 66 条，也不重复其物件。
   */

  /* ---------------- 丹途 · 火里那点蓝（丹房婆婆） ---------------- */
  {
    id: 'mx9_dan_blue',
    npc: 'dan_granny',
    title: '火里那点蓝',
    say: '丹房婆婆拿火钳敲了敲炉壁：「看火。红是烧，蓝是过了。蓝一起就得撤手，撤晚一步，这一炉就只剩苦味。」',
    call: '炉口的火从红转暗，边上浮起一线蓝。她没有动手，只让你把手放在炉门的铁环上。',
    scene: 'alchemy',
    need: [{ key: 'brew', n: 2, text: '守两炉，看到蓝就撤手' }],
    pay: {
      bond: 2, merit: 8,
      log: '第二炉蓝起得比第一炉早，你撤得快，丹成了七分。她捏起一颗看了看，说够本了，剩下的留给下一炉看火的人练手。',
    },
    due: 9,
    hint: '丹房 · 守两炉火',
    weight: 6,
    when: (l) => hasOrth(l, 'dan'),
  },

  /* ---------------- 丹途 · 药渣（小满） ---------------- */
  {
    id: 'mx9_dan_dregs',
    npc: 'xiao',
    title: '药渣',
    say: '小满把一筐熬过的药渣推到你脚边：「趁天好摊开晒，晒到一捏就碎，装罐封上。别倒，倒了下回还得买。」',
    call: '药渣还带着潮气，摊在瓦上冒着淡淡的热。她蹲下去用手背试了试瓦的温度。',
    scene: 'alchemy',
    need: [
      { key: 'herb', n: 1, text: '再采一把同类的药草对照' },
      { key: 'visit_alchemy', n: 1, text: '把药渣摊开晒干收罐' },
    ],
    pay: {
      bond: 1, merit: 7,
      log: '晒到下午，一捏就碎。她把碎的筛出来装罐，粗的留在瓦上再晒一天。罐口用布扎紧，写了个「渣」字。',
    },
    due: 8,
    hint: '采一把草 · 回丹房晒渣',
    weight: 5,
    when: (l) => hasOrth(l, 'dan'),
  },

  /* ---------------- 丹途 · 开炉后的一炷香（丹房婆婆） ---------------- */
  {
    id: 'mx9_dan_wait',
    npc: 'dan_granny',
    title: '开炉后的一炷香',
    say: '丹房婆婆把炉盖掀开一条缝，又盖上：「别急着掏。等一炷香，让丹自己把火气吐出来；你现在伸手，它就把火气吐在你手上。」',
    call: '炉盖缝里冒出一线白气，贴着炉沿散开。香插在炉边的灰里，刚点上。',
    scene: 'alchemy',
    need: [{ key: 'brew', n: 1, text: '守着这一炉，等香烧完再开' }],
    pay: {
      bond: 2, merit: 7,
      log: '香烧到一半，你伸手又缩回来。烧完掀盖，丹面是干的，没有裂。她把手凑近试了试温度，说这才叫成了。',
    },
    due: 8,
    hint: '丹房 · 等一炷香',
    weight: 5,
    when: (l) => hasOrth(l, 'dan'),
  },

  /* ---------------- 丹途 · 苦的那一味（小满） ---------------- */
  {
    id: 'mx9_dan_bitter',
    npc: 'xiao',
    title: '苦的那一味',
    say: '小满把三只小碟摆开：「这三味都苦。你尝，尝出哪一味苦在后头，那一味就是主药；尝不出，就别急着配伍。」',
    call: '碟里的药末颜色差不多，只有第二碟更细。她递过来一小碗清水，让你漱口。',
    scene: 'alchemy',
    need: [{ key: 'herb', n: 2, text: '采两把药草来对照着尝' }],
    pay: {
      bond: 1, merit: 7,
      log: '你尝到第三回才分出来，苦在后头的是第三碟。她点点头，说这个错大多数人都要犯两回，你一次就记住了。',
    },
    due: 8,
    hint: '采药 · 回丹房尝药',
    weight: 4,
    when: (l) => hasOrth(l, 'dan'),
  },

  /* ---------------- 符途 · 符纸的边（卖符的人） ---------------- */
  {
    id: 'mx9_fu_edge',
    npc: 'fu',
    title: '符纸的边',
    say: '卖符的人抽出一张符纸对着光：「看纹。顺着纹裁，边才不毛；逆着裁，落笔就吃墨。你裁二十张，裁到不用看为止。」',
    call: '纸摞在摊板上，边上压着一把旧裁刀。刀口有个小豁。',
    scene: 'fu',
    need: [{ key: 'craft_fu', n: 2, text: '裁两沓符纸，边要顺纹' }],
    pay: {
      bond: 2, merit: 7,
      log: '裁到第十五张，你才不用对着光看。他把毛边的那几张挑出来自己收着，说这些留着垫桌脚，别浪费。',
    },
    due: 9,
    hint: '符摊 · 裁两沓纸',
    weight: 5,
    when: (l) => hasOrth(l, 'fu'),
  },

  /* ---------------- 符途 · 朱砂调不开（卖符的人） ---------------- */
  {
    id: 'mx9_fu_cinnabar',
    npc: 'fu',
    title: '朱砂调不开',
    say: '卖符的人把砚台推过来，里头结着块：「水多了不显，水少了起粒。你研，研到笔尖挑起来能拉丝，再叫我。」',
    call: '朱砂块沉在砚底，边上有一圈旧的红。他坐在摊子后头，没有看你的手。',
    scene: 'fu',
    need: [
      { key: 'visit_map', n: 1, text: '去山脚打一壶清水' },
      { key: 'craft_fu', n: 1, text: '把朱砂研到能拉丝' },
    ],
    pay: {
      bond: 1, merit: 7,
      log: '研了小半个时辰，手腕发酸。笔尖挑起来，红丝断在半空。他看了一眼，说可以了，然后自己又补研了十几圈，说这叫收性。',
    },
    due: 9,
    hint: '打水 · 回符摊研朱砂',
    weight: 5,
    when: (l) => hasOrth(l, 'fu'),
  },

  /* ---------------- 符途 · 画废的符（符摊小妹） ---------------- */
  {
    id: 'mx9_fu_waste',
    npc: 'fu_shopgirl',
    title: '画废的符',
    say: '符摊小妹把一叠画废的符推过来：「这个不能乱扔，也不能留。你拿去斋堂的灶里烧，烧的时候别翻，让它自己卷起来。」',
    call: '废符的画错处都在同一笔上。她用手指点了一下，又收回去。',
    scene: 'fu',
    need: [
      { key: 'craft_fu', n: 1, text: '先自己画一张，认认错在哪一笔' },
      { key: 'visit_plaza', n: 1, text: '把废符送到斋堂灶里烧掉' },
    ],
    pay: {
      bond: 2, merit: 7,
      log: '符丢进灶里，先是边卷，然后整张缩成一小团。烧完灶底留了一圈红印，她用火钳拨了拨，说这样就干净了。',
    },
    due: 8,
    hint: '画一张符 · 斋堂烧废符',
    weight: 5,
    when: (l) => hasOrth(l, 'fu'),
  },

  /* ---------------- 符途 · 符灰（符摊小妹） ---------------- */
  {
    id: 'mx9_fu_ash',
    npc: 'fu_shopgirl',
    title: '符灰',
    say: '符摊小妹把一只小布袋递给你：「烧过的符灰装这里，一天一袋，别混。混了就分不出哪张灵过、哪张只是烧了。」',
    call: '袋口用细绳收着，袋底已经有一层灰。她把袋口撑开，等你伸手。',
    scene: 'fu',
    need: [{ key: 'craft_fu', n: 1, text: '画一张、烧一张，把灰收进袋' }],
    pay: {
      bond: 1, merit: 6,
      log: '灰落进袋里很轻，几乎没有声音。收满一袋她扎紧口，在袋角写了个日子，然后把袋子放进柜子最下层。',
    },
    due: 7,
    hint: '符摊 · 收一袋符灰',
    weight: 4,
    when: (l) => hasOrth(l, 'fu'),
  },

  /* ---------------- 阵途 · 东北角（游方老道） ---------------- */
  {
    id: 'mx9_zhen_corner',
    npc: 'w_12',
    title: '东北角',
    say: '游方老道蹲在旧阵窟里，用指节敲地面：「这个阵缺东北一角，缺得整齐，是被人抠走的。你照剩下的纹路描出那一角，别自己补。」',
    call: '地上的阵纹半明半灭，东北角空着一块，边缘很齐。他从袖里摸出一截炭条。',
    scene: 'zhen',
    need: [
      { key: 'visit_realm', n: 1, text: '再去阵窟看一遍残纹' },
      { key: 'copy', n: 1, text: '照剩下的纹路描出缺的那一角' },
    ],
    pay: {
      bond: 2, merit: 8,
      log: '描出来的那一角怎么也接不上最后一笔。他看了半天，说接不上才是对的，本来就是少一块，别硬补。',
    },
    due: 10,
    hint: '秘境阵窟 · 描一角',
    weight: 6,
    when: (l) => hasOrth(l, 'zhen'),
  },

  /* ---------------- 阵途 · 磁石翻身（游方老道） ---------------- */
  {
    id: 'mx9_zhen_magnet',
    npc: 'w_12',
    title: '磁石翻身',
    say: '游方老道把一块磁石放进你手里：「凑近石缝，它会自己翻。翻过几次、朝哪边翻，你记下来；记完把石头放回原处。」',
    call: '石缝里吹出来的风是斜的。磁石在掌心发凉，靠近缝口时动了一下。',
    scene: 'zhen',
    need: [{ key: 'visit_realm', n: 1, text: '拿磁石去石缝试三回' }],
    pay: {
      bond: 1, merit: 7,
      log: '三回都朝同一个方向翻。他听完点点头，说这条缝下面有东西，至于是什么，他也不知道，让你别去挖。',
    },
    due: 9,
    hint: '秘境阵窟 · 试磁石',
    weight: 5,
    when: (l) => hasOrth(l, 'zhen'),
  },

  /* ---------------- 阵途 · 窟心的位（面具客） ---------------- */
  {
    id: 'mx9_zhen_seat',
    npc: 'w_14',
    title: '窟心的位',
    say: '面具客站在窟心，脚不动：「落阵眼有次序，先东后西，最后才是中间。你替我数一遍石窟里的位，数错一个，这一座就废。」',
    call: '窟心有一块磨得发亮的圆石。他站上去，肩一高一低，像在等什么响。',
    scene: 'zhen',
    need: [{ key: 'copy', n: 1, text: '把窟里九个位照次序画下来' }],
    pay: {
      bond: 2, merit: 8,
      log: '你数到第七个时犹豫了一下。他没有催，等你画完才说，第七个本来就难认，因为被人踩得最多。',
    },
    due: 9,
    hint: '秘境阵窟 · 画九个位',
    weight: 5,
    when: (l) => hasOrth(l, 'zhen'),
  },

  /* ---------------- 阵途 · 阵纹的旧漆（面具客） ---------------- */
  {
    id: 'mx9_zhen_paint',
    npc: 'w_14',
    title: '阵纹的旧漆',
    say: '面具客指着地上褪色的线：「旧漆掉了一半，还看得出来。你照着残线描一遍，用淡的，别描重；描重了，后来的人就分不出哪是原来的。」',
    call: '阵纹的漆已经吃进石里，只剩一点暗红。他递过来一支细笔，笔尖很新。',
    scene: 'zhen',
    need: [
      { key: 'visit_realm', n: 1, text: '去阵窟看一遍褪色的线' },
      { key: 'copy', n: 1, text: '照残线淡描一遍' },
    ],
    pay: {
      bond: 1, merit: 7,
      log: '描完退开看，新描的线比旧的浅一层，正好衬在下面。他蹲下去摸了一遍，说这样将来掉了，也能看出哪一笔是后加的。',
    },
    due: 9,
    hint: '秘境阵窟 · 淡描阵纹',
    weight: 4,
    when: (l) => hasOrth(l, 'zhen'),
  },

  /* ---------------- 邪门 · 少踏一步（魔道女子） ---------------- */
  {
    id: 'mx9_dark_step',
    npc: 'w_07',
    title: '少踏一步',
    say: '魔道女子用脚尖点了点阵纹：「正路要踏九位，你少踏一位，阵也成，只是成的不是原来那一座。你敢不敢试？」',
    call: '她说话时没有看你，只看着地上的线。窟里的风从背后吹过来，火把歪了一下。',
    scene: 'zhen',
    need: [{ key: 'copy', n: 1, text: '照她说的少踏一位，记下阵的变化' }],
    pay: {
      bond: 1, merit: 5, karma: 1,
      log: '阵成了，比原来小一圈，光也暗。她把脚从最后一位上收回来，说这就是少一步的价钱：省了力，也省了别人替你留的那一位。',
    },
    due: 9,
    hint: '秘境阵窟 · 少踏一位',
    weight: 5,
    when: (l) => hasDark(l),
  },

  /* ---------------- 邪门 · 不亮的灯（绛衣） ---------------- */
  {
    id: 'mx9_dark_lamp',
    npc: 'jiangyi',
    title: '不亮的灯',
    say: '绛衣把一盏小灯放在井沿上，点上，火苗不动：「这灯不照路。你替我拎着走一圈，走到哪儿灭了，就记下那个地方。」',
    call: '灯油的颜色比寻常的深。火苗贴着灯芯，不晃，也不往上窜。',
    scene: 'realm',
    need: [{ key: 'visit_realm', n: 1, text: '拎着灯在秘境里走一圈' }],
    pay: {
      bond: 2, merit: 5, karma: 1,
      log: '走到第三道坎，灯灭了。她问清位置，用脚尖在土上划了一道，说这里以后别站人。灯她没有再点。',
    },
    due: 9,
    hint: '秘境 · 拎灯走一圈',
    weight: 5,
    when: (l) => hasDark(l),
  },

  /* ---------------- 邪门 · 借一个名字（面具客） ---------------- */
  {
    id: 'mx9_dark_name',
    npc: 'w_14',
    title: '借一个名字',
    say: '面具客把一张空符和一支笔放在你面前：「写一个名字，写别人的。符借他的名走一趟，走完这张就烧；写谁的，你自己定。」',
    call: '空符的纸比寻常的薄，透光能看见背面的纹。他没有催，只是把笔往你这边推了推。',
    scene: 'fu',
    need: [{ key: 'craft_fu', n: 1, text: '写一个别人的名字，把符画成' }],
    pay: {
      bond: 1, merit: 5, karma: 1,
      log: '符画成时，纸上那个名字的颜色比别处深。他看了一眼就把它折起来，说烧的时候别看着。你烧了，烟是往下的。',
    },
    due: 9,
    hint: '符摊 · 画一张借名的符',
    weight: 5,
    when: (l) => hasDark(l),
  },

  /* ---------------- 邪门 · 换来的东西（魔道女子） ---------------- */
  {
    id: 'mx9_dark_price',
    npc: 'w_07',
    title: '换来的东西',
    say: '魔道女子把一只小匣推过来，匣盖没开：「里头是你要的东西。代价我先替你垫了，往后你自己还；还不还，随你。」',
    call: '匣子很轻，晃一晃没有声音。她的指甲缝里有暗色的东西，洗得不干净。',
    scene: 'alchemy',
    need: [{ key: 'visit_alchemy', n: 1, text: '把匣子带回丹房，一个人开' }],
    pay: {
      bond: 2, merit: 5, karma: 1,
      log: '匣子里是一片干枯的叶子，认不出是什么。你把它收进抽屉，那一晚炉火总往一个方向偏。',
    },
    due: 9,
    hint: '丹房 · 开一只匣',
    weight: 6,
    when: (l) => hasDark(l),
  },
];
