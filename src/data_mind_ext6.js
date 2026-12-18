/* 灵墟 · 心事扩展包 6（协作者内容区：M-07 重点旧人物二/三段 +18）；lead 只做接线）
 *
 * 字段与写法照搬 src/data_mind.js 的 MINDS 条目与 data_mind_ext4.js：
 *   { id: 'mx6_<slug>', npc: <people id 或 null>, title, say, call, need: [{key,n,text}], pay: {...}, due, weight, scene?, when?, chain?, step?, after?, next?, keepsake?, party? }
 * need.key 只可用：visit_gate|visit_map|visit_plaza|visit_library|visit_alchemy|visit_sword|visit_realm|visit_tribulation|visit_forest|copy|herb|brew|craft_fu|battle
 * pay 数值：bond 1~3、merit 5~10、karma ±1、log 一句人话；scene 只写 8 场景之一或省略；due 5~12；weight 3~9。
 * 已由 src/life.js 并入 MINDS 总表，写入即生效。
 * 自检：node --check src/data_mind_ext6.js；node scripts/validate-content.mjs；node scripts/sim-events.mjs 40。
 */
export const MINDS_EXT6 = [
  /* ================= 本包口径 =================
   * 9 位重点旧人 × 2 条 = 18 条；每条都是该人物既有线之后的一件小事，
   * 新开 chain、step 1，不接 M-06（mx5_）的条目，也不重复其物件：
   * 草鞋 / 磨刀石 / 碎瓦 / 药签 / 鞘上的旧绳 / 新蒸的饼 / 多出来的利钱 / 罐底的沙。
   * 赵阈 33 岁离场、陈执事 41 岁换人，两人的条目都落在离场前。
   */

  /* ---------------- 小满 · 过冬的草帘（接「一块木牌」） ---------------- */
  {
    id: 'mx6_xiao_winter_mat',
    npc: 'xiao',
    title: '过冬的草帘',
    say: '小满抱着一卷散了的旧草帘：「入冬前得把药圃盖一遍，帘子不够。你下山买两捆干草，回来我教你怎么压土。」',
    call: '药圃北边那几垄已经空了，土翻过。她把旧帘铺在地上量了量，边角都散了。',
    scene: 'forest', chain: 'xiaowinter', step: 1, after: 'xiao_name',
    need: [
      { key: 'visit_map', n: 1, text: '下山买两捆干草' },
      { key: 'visit_forest', n: 1, text: '回来把草帘盖到药圃上' },
    ],
    pay: {
      bond: 2, merit: 6,
      log: '干草买回来，她教你顺着风的方向压土，压一行踩一行。盖到最后一垄，她把散开的帘角掖好，说今年这几株能过冬了。',
    },
    due: 9,
    hint: '舆图买干草 · 回药圃盖帘',
    weight: 5,
    when: (l) => l.year >= 30,
  },

  /* ---------------- 小满 · 一包姜片（接「把根分开」） ---------------- */
  {
    id: 'mx6_xiao_ginger',
    npc: 'xiao',
    title: '一包姜片',
    say: '小满把一包晒干的姜片塞给你：「夜里守炉的人咳。你替我送一包过去，别说是我晒的。」',
    call: '窗台上摊着一层姜片，晒得卷了边。她用粗纸包了两包，一包揣回自己袖里。',
    scene: 'forest', chain: 'xiaoginger', step: 1, after: 'mx_xiao_share',
    need: [{ key: 'visit_plaza', n: 1, text: '把姜片送到斋堂给守夜的人' }],
    pay: {
      bond: 1, merit: 7,
      log: '斋堂的人接了纸包，问你哪来的。你说路上捡的。他笑了一声，把姜片倒进锅里，锅里的水刚烧开。',
    },
    due: 7,
    hint: '去广场斋堂 · 送一包姜片',
    weight: 4,
    when: (l) => l.year >= 35,
  },

  /* ---------------- 沈三 · 墙根下的酒（接「鞘押在柜上」） ---------------- */
  {
    id: 'mx6_shen_wine',
    npc: 'shen',
    title: '墙根下的酒',
    say: '沈三蹲在广场墙根下，用手刨了刨土：「这坛酒埋了十年。你挖出来，分给当年一起挨罚的那几个，我不去。」',
    call: '墙根下有块砖是松的。他蹲在旁边，没有动手，土从指缝里漏下去。',
    scene: 'plaza', chain: 'shenwine', step: 1, after: 'mx3_shen_sheath',
    need: [
      { key: 'visit_plaza', n: 1, text: '把墙根下那坛酒挖出来' },
      { key: 'visit_map', n: 1, text: '送到山道口给当年那两个人' },
    ],
    pay: {
      bond: 2, merit: 7,
      log: '坛口的泥封裂了，酒只剩半坛。你分给两个人，第三个已经不在山上。回来时沈三还蹲在原地，接过空坛，翻过来看了看坛底。',
    },
    due: 9,
    hint: '广场墙根 · 舆图山道口',
    weight: 5,
    when: (l) => l.year >= 45,
  },

  /* ---------------- 沈三 · 逾期的那本书（接「名册上的注」） ---------------- */
  {
    id: 'mx6_shen_latebook',
    npc: 'shen',
    title: '逾期的那本书',
    say: '沈三把一张借书条推过来：「这本书借了七年，逾期要罚钱。你替我还回去，钱我出，别替我说话。」',
    call: '借书条边角卷了，日期那一栏写着七年前。他把一小串钱压在条子上，手按了按。',
    scene: 'library', chain: 'shenbook', step: 1, after: 'mx_shen_roll',
    need: [{ key: 'visit_library', n: 1, text: '把书和罚钱送回藏经阁' }],
    pay: {
      bond: 1, merit: 7,
      log: '管阁的翻了翻册子，说这本书早就不在借出那一栏了。钱他没有收，只让你把条子留下。回来沈三问了一句，听说条子留下了，就没有再问。',
    },
    due: 8,
    hint: '藏经阁 · 还书',
    weight: 4,
    when: (l) => l.year >= 45,
  },

  /* ---------------- 青梧 · 补一张网（接「剩下一半」） ---------------- */
  {
    id: 'mx6_qingwu_net',
    npc: 'qingwu',
    title: '补一张网',
    say: '青梧把一张破网摊在溪边：「网眼破了三个。你替我买一卷线，我教你打结；打不好也别拆我的。」',
    call: '网摊在石头上，破口朝上。她坐在旁边，手里捏着一截旧线，一点一点理直。',
    scene: 'map', chain: 'qingwunet', step: 1, after: 'mx3_qingwu_half',
    need: [
      { key: 'visit_map', n: 1, text: '去山脚买一卷麻线' },
      { key: 'visit_forest', n: 1, text: '在林边把三个破口补完' },
    ],
    pay: {
      bond: 2, merit: 6,
      log: '她打的结跟你打的不一样，收得更紧。补到第三个破口，线不够了，她把自己那截旧线接上，颜色差一截。',
    },
    due: 8,
    hint: '舆图买线 · 林边补网',
    weight: 4,
    when: (l) => l.year >= 45,
  },

  /* ---------------- 青梧 · 对岸的芦苇（接「这回我自己去」） ---------------- */
  {
    id: 'mx6_qingwu_reed',
    npc: 'qingwu',
    title: '对岸的芦苇',
    say: '青梧指了指对岸：「那边的芦苇能编东西。你替我去割一捆，别踩水里，石头松。」',
    call: '溪水比上回涨了一指。对岸的芦苇被风压着，一片一片倒向水面。',
    scene: 'map', chain: 'qingwureed', step: 1, after: 'qingwu_shore',
    need: [{ key: 'visit_map', n: 1, text: '过溪割一捆芦苇回来' }],
    pay: {
      bond: 1, merit: 6,
      log: '芦苇割回来，她挑出最直的那几根，剩下的铺在溪边晾着。她说编什么还没想好，先放着。',
    },
    due: 8,
    hint: '舆图 · 溪对岸',
    weight: 4,
    when: (l) => l.year >= 35,
  },

  /* ---------------- 白棠 · 缠手的布（接「南边来的信」） ---------------- */
  {
    id: 'mx6_baitang_wrap',
    npc: 'baitang',
    title: '缠手的布',
    say: '白棠把肿着的手往袖里缩了缩：「缠手的布该换了。你去药圃要一卷新的，别跟人说我手疼。」',
    call: '她坐在石阶上，右手搁在膝盖上，指节比上回粗。旧布拆了一半，还缠着。',
    scene: 'plaza', chain: 'baitangwrap', step: 1, after: 'baitang_after',
    need: [
      { key: 'visit_forest', n: 1, text: '去药圃要一卷干净布' },
      { key: 'visit_plaza', n: 1, text: '回广场替她把旧布换下来' },
    ],
    pay: {
      bond: 2, merit: 6,
      log: '新布她自己缠的，缠得很紧，末端掖在掌心里。旧布她没扔，卷成一团塞进袖子，说还能垫东西。',
    },
    due: 8,
    hint: '药圃要布 · 回广场',
    weight: 5,
    when: (l) => l.year >= 40,
  },

  /* ---------------- 白棠 · 孩子的名字（接「她收的孩子」） ---------------- */
  {
    id: 'mx6_baitang_name',
    npc: 'baitang',
    title: '孩子的名字',
    say: '白棠把一个孩子推到你面前：「他没名字，册上一直空着。你替他起一个，别起得太大，压不住。」',
    call: '孩子站在她身后半步，衣服洗得发白。她按着孩子的肩，让他站直。',
    scene: 'plaza', chain: 'baitangname', step: 1, after: 'mx_baitang_guest',
    need: [{ key: 'copy', n: 1, text: '在名册上把名字写好' }],
    pay: {
      bond: 2, merit: 8,
      log: '你想了半天，写了一个平常的字。她把册子拿过去念了两遍，说行。孩子跟着念，念错了声调，她也没有纠正第二次。',
    },
    due: 10,
    hint: '广场 · 名册上写一个名字',
    weight: 5,
    when: (l) => l.year >= 50,
  },

  /* ---------------- 裴七 · 界石上的灯（接「换一块火石」） ---------------- */
  {
    id: 'mx6_peiqi_lantern',
    npc: 'peiqi',
    title: '界石上的灯',
    say: '裴七指了指界石：「夜里走这条路的人看不见石阶。你糊一盏灯挂上去；纸别糊太严，风要进得去。」',
    call: '界石上有个旧钉子，锈得只剩半截。他伸手试了试，钉子是松的。',
    scene: 'forest', chain: 'peiqilantern', step: 1, after: 'mx_peiqi_flint',
    need: [
      { key: 'craft_fu', n: 1, text: '糊一盏纸灯' },
      { key: 'visit_forest', n: 1, text: '把灯挂到界石上' },
    ],
    pay: {
      bond: 2, merit: 7,
      log: '灯糊得有点歪，火苗被风吹得贴着纸。点上以后，石阶那头一下能看清了。裴七站在灯下看了一会儿，说亮是亮了，就是费油。',
    },
    due: 9,
    hint: '制一盏纸灯 · 去界石挂上',
    weight: 4,
    when: (l) => l.year >= 45,
  },

  /* ---------------- 裴七 · 一罐凉水（接「最后一趟夜路」） ---------------- */
  {
    id: 'mx6_peiqi_water',
    npc: 'peiqi',
    title: '一罐凉水',
    say: '裴七把一只瓦罐放在界石下：「天热，过路的人喝不上水。你每天添一趟，添到入秋。」',
    call: '瓦罐搁在石影里，罐口盖着一片木。他掀开看了看，水只剩一个底。',
    scene: 'forest', chain: 'peiqwater', step: 1, after: 'peiqi_border',
    need: [
      { key: 'visit_map', n: 1, text: '去溪边打一罐水' },
      { key: 'visit_forest', n: 1, text: '把水添到界石下的罐里' },
    ],
    pay: {
      bond: 1, merit: 6,
      log: '你添了三天，第四天罐子里多了一枚铜钱。裴七把铜钱捡出来放在石头上，说不用给钱，喝水就行。',
    },
    due: 8,
    hint: '溪边打水 · 回界石',
    weight: 5,
    when: (l) => l.year >= 30,
  },

  /* ---------------- 绛衣 · 石缝里的草（接「门要封了」） ---------------- */
  {
    id: 'mx6_jiangyi_seam',
    npc: 'jiangyi',
    title: '石缝里的草',
    say: '绛衣蹲在封门前，指着一道缝：「草从里头长出来了。你替我拔了，根别断在里头，断了明年还长。」',
    call: '石缝里挤出几茎细草，叶子发黄。她伸手碰了碰，又缩回来。',
    scene: 'realm', chain: 'jiangyiseam', step: 1, after: 'jiangyi_seal',
    need: [{ key: 'visit_realm', n: 1, text: '把封门石缝里的草连根拔掉' }],
    pay: {
      bond: 1, merit: 7,
      log: '根比看着深，拔出来带着湿土。她接过去看了看，把草扔进袖袋，说这个能入药，别浪费。',
    },
    due: 8,
    hint: '后山秘境 · 封门石缝',
    weight: 4,
    when: (l) => l.year >= 35,
  },

  /* ---------------- 绛衣 · 改过的旧袍（接「补那一块」） ---------------- */
  {
    id: 'mx6_jiangyi_robe',
    npc: 'jiangyi',
    title: '改过的旧袍',
    say: '绛衣把一件旧袍扔给你：「下摆太长，我懒得改。你去山下找人改短，别让他们绣花样。」',
    call: '袍子叠得整齐，袖口磨白了。她坐在石阶上，没有要回去的意思。',
    scene: 'realm', chain: 'jiangyirobe', step: 1, after: 'mx3_jiangyi_balance',
    need: [{ key: 'visit_map', n: 1, text: '下山找裁缝把下摆改短' }],
    pay: {
      bond: 2, merit: 6,
      log: '改完的袍子短了一截，针脚很细。她套上试了试，抬脚走了两步，说这样不绊了。裁下来的那条布她留着，说能包东西。',
    },
    due: 9,
    hint: '舆图山脚 · 改衣',
    weight: 4,
    when: (l) => l.year >= 45,
  },

  /* ---------------- 赵阈 · 借来的书（接「磨掉的那几个字」，须在 33 岁离场前） ---------------- */
  {
    id: 'mx6_zhao_book',
    npc: 'zhao',
    title: '借来的书',
    say: '赵阈把一本册子往你怀里一塞：「借的，早该还了。你替我还回去；册上有我的名字，你别翻。」',
    call: '册子用布包着，边角磨圆。他递过来的时候，手在布上按了一下。',
    scene: 'library', chain: 'zhaobook', step: 1, after: 'zhao_copy',
    need: [{ key: 'visit_library', n: 1, text: '把册子还给藏经阁' }],
    pay: {
      bond: 1, merit: 6,
      log: '管阁的解开布，翻了第一页，抬眼看你一下，什么都没问。册子归架时，你看见封皮内侧写着一个名字，不是你，也不是他。',
    },
    due: 7,
    hint: '藏经阁 · 还一本册子',
    weight: 5,
    when: (l) => !!l.met.zhao || l.year >= 20,
  },

  /* ---------------- 赵阈 · 没开刃的剑（接「他把名字补上了」，须在 33 岁离场前） ---------------- */
  {
    id: 'mx6_zhao_blade',
    npc: 'zhao',
    title: '没开刃的剑',
    say: '赵阈把一柄没开刃的剑递给你：「插到剑冢东边第三排去。守冢的问了，就说是无主的。」',
    call: '剑用旧布裹着，没有鞘。他握着剑身中部，剑尖朝下。',
    scene: 'sword', chain: 'zhaoblade', step: 1, after: 'zhao_last',
    need: [{ key: 'visit_sword', n: 1, text: '把剑插到剑冢东边第三排' }],
    pay: {
      bond: 2, merit: 7,
      log: '守冢的问了一句，你说是无主的。她看了剑两眼，把土踩平，没有再多问。回来赵阈问插在哪一排，听你说了，点点头。',
    },
    due: 8,
    hint: '剑冢 · 东边第三排',
    weight: 5,
    when: (l) => !!l.met.zhao || l.year >= 20,
  },

  /* ---------------- 陈执事 · 抽屉上的字（接「一本火候手记」，须在 41 岁换人前） ---------------- */
  {
    id: 'mx6_chen_drawer',
    npc: 'chen',
    title: '抽屉上的字',
    say: '陈执事拉开药柜最下一层，抽屉上贴着发黄的纸签：「字都掉了。你照旧账重写一遍，别按我的记法，按库房的编。」',
    call: '抽屉一排排拉开，纸签有的只剩半个字。他把旧账摊在膝上，翻到药材那一页。',
    scene: 'alchemy', chain: 'chendrawer', step: 1, after: 'chen_last',
    need: [{ key: 'copy', n: 1, text: '照旧账重写一遍抽屉纸签' }],
    pay: {
      bond: 1, merit: 6,
      log: '写到第七个抽屉，他发现旧账上写的和你抄的不一样，想了半天，说库房后来改过一回编号。两张纸他都留着，一张贴在抽屉上，一张夹进账里。',
    },
    due: 9,
    hint: '丹房 · 抄一遍抽屉签',
    weight: 4,
    when: (l) => l.year >= 20 && l.year <= 40,
  },

  /* ---------------- 陈执事 · 一把铜药匙（接「给小满留一颗」，须在 41 岁换人前） ---------------- */
  {
    id: 'mx6_chen_spoon',
    npc: 'chen',
    title: '一把铜药匙',
    say: '陈执事把一把铜药匙放在你手里：「多出来的。你替我送给小满，她那把断了柄，用铜丝缠着。」',
    call: '药匙只有一指长，柄上刻着一个小小的记号。他用布擦了两遍才递过来。',
    scene: 'alchemy', chain: 'chenspoon', step: 1, after: 'chen_pill',
    need: [{ key: 'visit_forest', n: 1, text: '把药匙送到药圃' }],
    pay: {
      bond: 2, merit: 6,
      log: '小满接了药匙，先试了试分量，又翻过来看那个记号。她说这把比她爹留下的还沉。你没接话，回去只说送到了。',
    },
    due: 8,
    hint: '药圃 · 送一把药匙',
    weight: 4,
    when: (l) => l.year >= 20 && l.year <= 40,
  },

  /* ---------------- 沈红绡 · 过期的票（接「月底的利」） ---------------- */
  {
    id: 'mx6_lv02_expired',
    npc: 'lv_02',
    title: '过期的票',
    say: '沈红绡把一匣旧票倒在桌上：「过期的，押的东西没人来赎。你替我核一遍：能对上人的写下来，对不上的别猜。」',
    call: '票据用麻线捆成一札，纸脆得一碰就掉屑。她挑出最上面一张，对着光看。',
    scene: 'plaza', chain: 'lv02expired', step: 1, after: 'mx3_lv02_interest',
    need: [{ key: 'copy', n: 1, text: '把能对上人的票号抄下来' }],
    pay: {
      bond: 1, merit: 7,
      log: '一匣票核到天黑，对上人的只有四张。她把这四张单独压在镇纸下，其余的仍旧捆回去，放回柜子最里层。',
    },
    due: 10,
    hint: '广场钱铺 · 核一匣旧票',
    weight: 4,
    when: (l) => l.year >= 50,
  },

  /* ---------------- 沈红绡 · 她欠的那笔（接「月底的利」） ---------------- */
  {
    id: 'mx6_lv02_owed',
    npc: 'lv_02',
    title: '她欠的那笔',
    say: '沈红绡从柜底摸出一个小布包：「这钱我欠了很多年，人找不到了。你替我送到山下的茶摊，交给阿婆收着，别留我的名字。」',
    call: '布包里是几块碎银，用油纸包了两层。她把结解开又系上，系了三回。',
    scene: 'plaza', chain: 'lv02owed', step: 1, after: 'mx3_lv02_interest',
    need: [{ key: 'visit_map', n: 1, text: '把布包送到山下茶摊' }],
    pay: {
      bond: 2, merit: 8,
      log: '阿婆收了布包，问是谁托的，你说不知道。回来她只问了一句送到了没有，然后从账本上撕下一页，扔进炉里。',
    },
    due: 10,
    hint: '舆图山脚 · 茶摊',
    weight: 5,
    when: (l) => l.year >= 55,
  },
];
