/* 灵墟 · 心事扩展包 5（协作者内容区：M-06 新人物二段线 +16：N-06/N-07 的 8 人（zongzhu/lib_clerk/measure_elder/dan_granny/swordmaid/lib_scribe/fu_shopgirl/steward）+ 旧人 8 条二段线）；lead 只做接线）
 *
 * 字段与写法照搬 src/data_mind.js 的 MINDS 条目与 data_mind_ext4.js：
 *   { id: 'mx5_<slug>', npc: <people id 或 null>, title, say, call, need: [{key,n,text}], pay: {...}, due, weight, scene?, when?, chain?, step?, after?, next?, keepsake?, party? }
 * need.key 只可用：visit_gate|visit_map|visit_plaza|visit_library|visit_alchemy|visit_sword|visit_realm|visit_tribulation|visit_forest|copy|herb|brew|craft_fu|battle
 * pay 数值：bond 1~3、merit 5~10、karma ±1、log 一句人话；scene 只写 8 场景之一或省略；due 5~12；weight 3~9。
 * 已由 src/life.js 并入 MINDS 总表，写入即生效。
 * 自检：node --check src/data_mind_ext5.js；node scripts/validate-content.mjs；node scripts/sim-events.mjs 40。
 */
export const MINDS_EXT5 = [
  /* ================= W3 新 8 人 · 每人 1 条 =================
   * 「二段线」按 R-M-06：每人 1 条，接在一段旧心事/旧人物线之后；
   * 不是每人起头 + 承接两件。掌门、丹婆已按 lead 要求从 ec0f7b4 换回真 id。
   */

  /* ---------------- 掌门 · 除名那一页（接沈三「名册上的注」） ---------------- */
  {
    id: 'mx5_zongzhu_name_page',
    npc: 'zongzhu',
    title: '除名那一页',
    say: '掌门把一本旧册推到你面前：「沈三那页除名，是我签的。你替我把这页抄下来，旁边的注一个字也别删。」',
    call: '主殿的案上摊着内门旧册，沈三的名字被一道墨划掉，旁边压着掌门玉牌。',
    scene: 'plaza', chain: 'zongzhupage', step: 1, after: 'mx_shen_roll',
    need: [{ key: 'copy', n: 2, text: '去藏经阁把除名那一页抄两卷' }],
    pay: {
      bond: 2, merit: 8,
      log: '你抄到除名那两个字，掌门忽然说，墨是他让落的，注也是他留的。抄完他把纸折好，让你自己收着：「往后他回来，拿这个给我看。」',
    },
    due: 10,
    hint: '藏经阁抄两卷 · 回广场主殿',
    weight: 7,
    when: (l) => l.year >= 45,
  },

  /* ---------------- 丹房婆婆 · 半罐废丹（接陈执事「开一次炉」） ---------------- */
  {
    id: 'mx5_dan_granny_dregs',
    npc: 'dan_granny',
    title: '半罐废丹',
    say: '丹房婆婆从灶下摸出半罐废丹：「你头一回开炉炸的那些，我都捡着呢。如今手稳了，再开一炉，能回的回，不能回的埋，别都倒进沟里。」',
    call: '灶边的瓦罐压着半块砖。婆婆把罐口的布解开，里头的丹有的裂了，有的只凝了一半。',
    scene: 'alchemy', chain: 'dandregs', step: 1, after: 'chen_brew',
    need: [{ key: 'brew', n: 1, text: '在丹房开一炉，拣出能回炉的废丹' }],
    pay: {
      bond: 1, merit: 8,
      log: '你拣出三颗还能入炉的，其余埋在药圃后头。她把空罐翻过来，罐底刻着好几个年份，最深的一道是今年。',
    },
    due: 8,
    hint: '丹房 · 开一炉',
    weight: 6,
    when: (l) => l.year >= 40,
  },

  /* ---------------- 藏经阁老执事 · 缺的那一页 ---------------- */
  {
    id: 'mx5_lib_clerk_missing_page',
    npc: 'lib_clerk',
    title: '缺的那一页',
    say: '老执事把《引气》翻到断行处：「师叔当年停在筑基那年，不是写不下去，是这一页被人撕了。你照另一本抄，别替她往下续。」',
    call: '最里侧的书架开着一半，砚台旁压着两片虫蛀的纸。他把书脊扶直，等你坐下。',
    scene: 'library', chain: 'libclerkpage', step: 1, after: 'mx2_lv04_cover',
    need: [{ key: 'copy', n: 2, text: '照旧本把缺页抄两卷，不添新句' }],
    pay: {
      bond: 1, merit: 7,
      log: '你抄完，他逐字对过，把其中一卷夹回原书，另一卷压在砚台底下。纸边仍旧缺着，他没有补，只在缺口处写了个小小的「缺」字。',
    },
    due: 10,
    hint: '藏经阁 · 抄两卷旧页',
    weight: 6,
    when: (l) => l.year >= 35,
  },

  /* ---------------- 执尺长老 · 旧判词 ---------------- */
  {
    id: 'mx5_measure_old_verdict',
    npc: 'measure_elder',
    title: '旧判词',
    say: '执尺长老把一张发黄的判词压在尺下：「赵阈的新碑刻好了，旧判词还在我这儿。你替我抄一份，当年写的什么就抄什么，别把后来的事添进去。」',
    call: '测灵石旁的桌上摆着旧历、判词和那把乌木尺。尺尾的红磨淡了，他用指腹按住纸角。',
    scene: 'plaza', chain: 'measureverdict', step: 1, after: 'zhao_newstele',
    need: [{ key: 'copy', n: 1, text: '把旧判词原样抄一份' }],
    pay: {
      bond: 1, merit: 7,
      log: '他看完抄纸，没有改一个字，只在背面记下新碑落成的年份。两张纸叠在一起，一张写灵根，一张写名字，中间隔着二十多年。',
    },
    due: 9,
    hint: '藏经阁抄一份 · 回测灵石',
    weight: 5,
    when: (l) => l.year >= 40,
  },

  /* ---------------- 守剑婢 · 剑鞘上的名字 ---------------- */
  {
    id: 'mx5_swordmaid_name_tags',
    npc: 'swordmaid',
    title: '剑鞘上的名字',
    say: '守剑婢抱着一摞削薄的木片：「东边第三排，有几柄剑的名牌烂了。你去把旧册上的名字抄来；查不到的留空，别随手编。」',
    call: '风口的土踩得很实。她蹲在一排剑前，把烂掉的木牌一片片拣进布兜，剑没有拔。',
    scene: 'sword', chain: 'swordmaidtags', step: 1, after: 'mx_nvzi_count',
    need: [
      { key: 'copy', n: 1, text: '从旧册抄下还能查到的剑主名字' },
      { key: 'visit_sword', n: 1, text: '去第三排核对剑鞘和木牌' },
    ],
    pay: {
      bond: 2, merit: 8,
      log: '你对上两个名字，另有三柄查不到。她把有字的木牌系好，空着的也系了，只是绳结打得不一样。风一吹，木片轻轻碰着剑鞘。',
    },
    due: 10,
    hint: '抄旧册 · 去剑冢第三排',
    weight: 6,
    when: (l) => l.year >= 40,
  },

  /* ---------------- 抄书人 · 缺的结尾 ---------------- */
  {
    id: 'mx5_lib_scribe_ending',
    npc: 'lib_scribe',
    title: '缺的结尾',
    say: '抄书人把一册说书本子推过来：「后半册是我抄的，结尾却缺了。你去茶摊听一回，别照他添的那些神仙写法记，只记他最后说了什么。」',
    call: '她桌上摊着半册话本，页脚有一行很轻的小字。笔尖干了，她也没有去蘸墨。',
    scene: 'library', chain: 'libscribeending', step: 1, after: 'mx2_w06_book',
    need: [
      { key: 'visit_plaza', n: 1, text: '去茶摊听说书人讲完那一段' },
      { key: 'copy', n: 1, text: '把结尾补在裁剩的纸条上' },
    ],
    pay: {
      bond: 1, merit: 6,
      log: '你把听来的结尾念给她。她写完最后一行，又把纸裁齐，没有署自己的名。那一册仍缺半页，只是夹层里多了一张可以抽出来的结尾。',
    },
    due: 9,
    hint: '广场茶摊 · 回藏经阁抄录',
    weight: 5,
    when: (l) => l.year >= 30,
  },

  /* ---------------- 符摊小妹 · 怕湿的纸 ---------------- */
  {
    id: 'mx5_fu_shopgirl_wet_tally',
    npc: 'fu_shopgirl',
    title: '怕湿的纸',
    say: '符摊小妹抱着一摞赊条：「他那本账淋了雨，字都花了。你帮我把还能认的抄一份，别替他添数；认不出的留着墨团，他自己认得。」',
    call: '竹架下挂着一排湿纸，墨色往下晕。她把赊条按在木板上，用吸水的粗纸一张张隔着。',
    scene: 'plaza', chain: 'fushopgirlpaper', step: 1, after: 'mx_fu_tally',
    need: [
      { key: 'copy', n: 1, text: '把仍能辨认的赊条抄一份' },
      { key: 'visit_plaza', n: 1, text: '帮她把湿纸挪到背风处' },
    ],
    pay: {
      bond: 2, merit: 7,
      log: '你抄完七张，剩下两张只剩墨团。她把原件仍夹回那本账，抄件另用麻绳捆好：「账是他的，纸是我的。这样湿一回，至少还剩一份。」',
    },
    due: 8,
    hint: '广场符摊 · 抄录并晾纸',
    weight: 5,
    when: (l) => l.year >= 30,
  },

  /* ---------------- 红姑 · 空着的门牌 ---------------- */
  {
    id: 'mx5_steward_door_tag',
    npc: 'steward',
    title: '空着的门牌',
    say: '红姑把一串钥匙在掌心拨了一下：「师叔下山了，门牌还挂着。你替我取回来，销假和停俸我来写；屋里的东西先别动。」',
    call: '执事房的桌上放着名册和一只空木匣。门边那枚旧门牌被手摸得发亮，红姑没有立刻把它放进匣里。',
    scene: 'plaza', chain: 'stewarddoortag', step: 1, after: 'mx2_lv04_cover',
    need: [{ key: 'visit_plaza', n: 1, text: '去师叔旧居把门牌取回执事房' }],
    pay: {
      bond: 1, merit: 7,
      log: '你把门牌放到桌上，她核对了编号，在名册上勾掉一行。门牌没有融进新牌堆，而是单独放进木匣。那间屋子仍锁着，她没安排别人住进去。',
    },
    due: 8,
    hint: '广场旧居 · 回执事房',
    weight: 5,
    when: (l) => l.year >= 35,
  },

  /* ================= 旧人 8 条 · 其余 6 条新增 ================= */

  /* ---------------- 卖符的人 · 多出来的利钱（接「赊账本」） ---------------- */
  {
    id: 'mx5_fu_interest',
    npc: 'fu',
    title: '多出来的利钱',
    say: '卖符的人把账本翻到夹着铜钱的那一页：「早年赊符的人托人送钱来了，多给了一倍。我手抖，你替我跑一趟，把多的退回去。」',
    call: '藏经阁下的摊子还支着。他把一小串铜钱数了两遍，又用布包上，线头咬得很短。',
    scene: 'library', chain: 'furepay', step: 1, after: 'mx_fu_tally',
    need: [{ key: 'visit_map', n: 1, text: '去山道口追那个送钱的人' }],
    pay: {
      bond: 2, merit: 8,
      log: '你追到山道口，来人已经上了车。你把多的钱放在车辕上，他回头说那是利钱。你没再追，回来把话学了。卖符的人翻开账本，把「利钱」两个字也记上了。',
    },
    due: 9,
    hint: '舆图走一趟 · 回藏经阁',
    weight: 5,
    when: (l) => l.year >= 40,
  },

  /* ---------------- 农妇 · 新蒸的饼（接「背篓里的饼」） ---------------- */
  {
    id: 'mx5_w04_new_cake',
    npc: 'w_04',
    title: '新蒸的饼',
    say: '农妇把篮子往身前挪了挪：「上回那篮饼，他吃了。如今我又蒸了几个，你替我送去；人若不在，就搁在伙房，别再背回来。」',
    call: '山门外的石阶上放着一只盖蓝布的篮子。农妇坐在旁边，鞋底的泥还没干。',
    scene: 'map', chain: 'w04cake', step: 1, after: 'mx2_w04_cake',
    need: [{ key: 'visit_plaza', n: 1, text: '去宗门广场和伙房送这篮饼' }],
    pay: {
      bond: 1, merit: 6,
      log: '伙房的人说，他前年就下山了。你把篮子留在灶边，没再背回山门。农妇问起，你只说搁下了。她点点头，把盖篮子的蓝布叠成四折，塞进袖里。',
    },
    due: 8,
    hint: '去广场打听 · 回舆图山门',
    weight: 4,
    when: (l) => l.year >= 40,
  },

  /* ---------------- 沈三 · 鞘上的旧绳（接「鞘押在柜上」） ---------------- */
  {
    id: 'mx5_shen_sheath_cord',
    npc: 'shen',
    title: '鞘上的旧绳',
    say: '沈三从鞘环上解下那根旧绳，比了比，断口起了毛：「客栈掌柜那儿还有一根。你替我取回来，别再拿玉去换，一根绳不值当。」',
    call: '他把空鞘放在膝上，鞘口的漆掉了一块。旧绳绕在指间，他解了两次才解开。',
    scene: 'map', chain: 'shencord', step: 1, after: 'mx3_shen_sheath',
    need: [{ key: 'visit_map', n: 1, text: '去山门外客栈向掌柜要另一根绳' }],
    pay: {
      bond: 2, merit: 6,
      log: '掌柜从账本夹层里找出一根蜡绳，说这是去年欠下的，不用再给钱。沈三把两根绳并在一起比了比，只接了新的那根，旧绳仍缠在鞘环里。',
    },
    due: 8,
    hint: '舆图 · 山门外客栈',
    weight: 5,
    when: (l) => l.year >= 45,
  },

  /* ---------------- 小满 · 药签上的名（接「赔一垄」） ---------------- */
  {
    id: 'mx5_xiao_seed_labels',
    npc: 'xiao',
    title: '药签上的名',
    say: '小满抱着一把削好的木签：「新栽的两株，过些日子就认不出了。你照药圃旧账写签，别写贵的名字，写它们原来叫什么。」',
    call: '那垄新苗边插着两根枯枝。她把木签、墨和半截炭摆在地上，手上的泥还没洗。',
    scene: 'forest', chain: 'xiaolabels', step: 1, after: 'mx3_xiao_makeup',
    need: [
      { key: 'copy', n: 1, text: '照药圃旧账写一排药签' },
      { key: 'visit_forest', n: 1, text: '把药签插到新栽的那一垄' },
    ],
    pay: {
      bond: 2, merit: 7,
      log: '你写到最后一张，她让你把木签削短些，别高出药苗。写坏的几张她都收进围裙里，说还能当引火的柴。新签插好，她蹲在垄边看了一会儿，才把水桶提走。',
    },
    due: 9,
    hint: '抄旧账 · 去迷雾森林药圃插签',
    weight: 5,
    when: (l) => l.year >= 45,
  },

  /* ---------------- 白棠 · 一块磨刀石（接「南边来的信」） ---------------- */
  {
    id: 'mx5_baitang_whetstone',
    npc: 'baitang',
    title: '一块磨刀石',
    say: '白棠把剑横在膝上，没有拔：「溪边有块青石，细的那头能磨剑。你替我搬回来，别又顺手跟人打一场，石头碎了不好找。」',
    call: '她坐在广场石阶上，剑尖抵着地。旁边放着半瓢水，瓢沿有一道新磕的口。',
    scene: 'plaza', chain: 'baitangstone', step: 1, after: 'baitang_after',
    need: [{ key: 'visit_map', n: 1, text: '去溪边把那块青石搬回广场' }],
    pay: {
      bond: 2, merit: 7,
      log: '石头搬回来时沾着沙。白棠用水冲净，先磨了磨木剑的端头，又把真剑推回鞘里。她说今天不磨刃，只把石面磨平，省得下回磨偏。',
    },
    due: 9,
    hint: '舆图溪边 · 回广场',
    weight: 5,
    when: (l) => l.year >= 40,
  },

  /* ---------------- 青梧 · 罐底的沙（接「剩下一半」） ---------------- */
  {
    id: 'mx5_qingwu_jar_sand',
    npc: 'qingwu',
    title: '罐底的沙',
    say: '青梧把那只空罐倒过来，磕出几粒湿沙：「底上还粘着。你替我去溪边刷干净，别拿硬物刮，裂口再大就盛不住水了。」',
    call: '罐口的旧布已经换过，裂处仍缠着原来那一道。她用指甲抠了抠罐底，沙没有掉下来。',
    scene: 'map', chain: 'qingwujar', step: 1, after: 'mx3_qingwu_half',
    need: [{ key: 'visit_map', n: 1, text: '去溪边用清水把空罐刷净' }],
    pay: {
      bond: 1, merit: 6,
      log: '你用手掬水冲了几遍，罐底的沙才松。她把罐子倒扣在石上晾着，没有立刻收起来。临走时又回头看了一眼，像怕风把它吹进溪里。',
    },
    due: 8,
    hint: '舆图 · 溪边洗罐',
    weight: 4,
    when: (l) => l.year >= 45,
  },

  /* ---------------- 绛衣 · 碎瓦上的字（接「补那一块」） ---------------- */
  {
    id: 'mx5_jiangyi_tile_mark',
    npc: 'jiangyi',
    title: '碎瓦上的字',
    say: '绛衣从袖里摸出一块碎瓦：「井底还有几块，背面也有印。你去照原样画下来，别把瓦带出来。我倒要看看，这些东西是不是同一窑烧的。」',
    call: '她把碎瓦翻过来，背面有半个模糊的印记。封门石上的灰已经擦净，她手里还捏着一小截炭条。',
    scene: 'realm', chain: 'jiangyitile', step: 1, after: 'mx3_jiangyi_balance',
    need: [
      { key: 'visit_realm', n: 1, text: '再去一次秘境井底看碎瓦' },
      { key: 'copy', n: 1, text: '把几个印记照着画在纸上' },
    ],
    pay: {
      bond: 2, merit: 8,
      log: '你把三张画纸摊开，她逐个对过，最后说那不是字，是窑户压在瓦背的记号。她把自己那块碎瓦也放回布袋，没有再提井里是不是有水。',
    },
    due: 10,
    hint: '秘境井底 · 回来拓画印记',
    weight: 4,
    when: (l) => l.year >= 45,
  },

  /* ---------------- 裴七 · 一双草鞋（接「换一块火石」） ---------------- */
  {
    id: 'mx5_peiqi_straw_shoes',
    npc: 'peiqi',
    title: '一双草鞋',
    say: '裴七把脚往草里缩了缩：「鞋底透了。山道口有编草鞋的，你替我带一双，别买贵的，大一指也行，塞把干草就能走。」',
    call: '界石边放着他脱下来的旧鞋，鞋底磨穿一个洞，边缘用藤条补过两回。火镰仍挂在腰间。',
    scene: 'forest', chain: 'peiqishoes', step: 1, after: 'mx_peiqi_flint',
    need: [{ key: 'visit_map', n: 1, text: '去山道口买一双结实的草鞋' }],
    pay: {
      bond: 2, merit: 7,
      log: '新鞋大了一指，他果然塞了干草，站起来踩了两下。旧鞋没扔，挂在界石旁的矮树上，说等哪天回来再拆那两根还能用的藤条。',
    },
    due: 8,
    hint: '舆图山道口 · 回迷雾森林界石',
    weight: 4,
    when: (l) => l.year >= 45,
  },
];
