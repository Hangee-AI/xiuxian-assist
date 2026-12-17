/* 灵墟 · 心事扩展包 8（协作者内容区：M-09 结局前/大限前/渡劫前 +16）；lead 只做接线）
 *
 * 字段与写法照搬 src/data_mind.js 的 MINDS 条目与 data_mind_ext4.js：
 *   { id: 'mx8_<slug>', npc: <people id 或 null>, title, say, call, need: [{key,n,text}], pay: {...}, due, weight, scene?, when?, chain?, step?, after?, next?, keepsake?, party? }
 * need.key 只可用：visit_gate|visit_map|visit_plaza|visit_library|visit_alchemy|visit_sword|visit_realm|visit_tribulation|visit_forest|copy|herb|brew|craft_fu|battle
 * pay 数值：bond 1~3、merit 5~10、karma ±1、log 一句人话；scene 只写 8 场景之一或省略；due 5~12；weight 3~9。
 * 已由 src/life.js 并入 MINDS 总表，写入即生效。
 * 自检：node --check src/data_mind_ext8.js；node scripts/validate-content.mjs；node scripts/sim-events.mjs 40。
 */
export const MINDS_EXT8 = [
  /* ================= 本包口径（触发条件写死在这三组） =================
   * A 大限前：余寿 ≤ 8 年（(l.span||80) - l.year <= 8，且年满 60）—— 放下、交代后事。
   * B 最后三年：余寿 ≤ 3 年（且年满 60）—— 托付、见最后一面。
   * C 渡劫前：年满 70 且尚未渡劫（!s.tribulation）—— 上台之前的一件小事。
   * 人物全部避开 M-05 已写的 16 人（shen/nvzi/xiao/fu/baitang/jiangyi/peiqi/qingwu/
   * elder_03/w_01/w_03/w_06/w_08/w_10/w_13/w_15），也避开 M-06/M-07/M-08 的物件。
   * 赵阈、陈执事、守台老人早已离场/身死，不做 70 岁后的条目。
   * 不用 after：本组是一次性的末段内容，不挂在别的线后面，避免先决条件缺失时永不出现。
   */

  /* ---------------- 掌门 · 玉牌压在谁手里（大限前） ---------------- */
  {
    id: 'mx8_zongzhu_token',
    npc: 'zongzhu',
    title: '玉牌压在谁手里',
    say: '掌门把玉牌放在案上，没有推过来：「我拿不动了。你替我把它压到名册最后一页上，压三天；三天后谁来接，就归谁。」',
    call: '主殿的窗关着一半，案上的名册摊在最末一页。他的手搭在玉牌上，指节发白。',
    scene: 'plaza',
    need: [{ key: 'visit_plaza', n: 1, text: '把玉牌压到名册最后一页' }],
    pay: {
      bond: 2, merit: 8,
      log: '三天里没有人来动那本册子。第四天早上，玉牌还在原处，他把手收回去，说压得住就好，然后让你把册子合上。',
    },
    due: 6,
    hint: '广场主殿 · 压三天',
    weight: 6,
    when: (l) => l.year >= 60 && (l.span || 80) - l.year <= 8,
  },

  /* ---------------- 老执事 · 一串钥匙（大限前） ---------------- */
  {
    id: 'mx8_libclerk_keys',
    npc: 'lib_clerk',
    title: '一串钥匙',
    say: '老执事把钥匙串解下来，一把一把摆在桌上：「这把开前架，这把开后架，这把开最里头那格，别记错。你替我数一遍，数完收走。」',
    call: '钥匙摆成一行，铜的都磨亮了，铁的那把生了锈。他数到第四把停了停。',
    scene: 'library',
    need: [{ key: 'visit_library', n: 2, text: '去藏经阁把三排架子各开一次' }],
    pay: {
      bond: 2, merit: 8,
      log: '你把三把钥匙都试了一遍，最里头那格开起来最涩。回来告诉他，他点点头，说那一格本来就不常开。钥匙串他没有再要回去。',
    },
    keepsake: { id: 'mx8k_lib_keys', name: '一串旧钥匙', desc: '四把钥匙，铁的那把生锈，齿口磨圆了。' },
    due: 7,
    hint: '藏经阁 · 试三把钥匙',
    weight: 6,
    when: (l) => l.year >= 60 && (l.span || 80) - l.year <= 8,
  },

  /* ---------------- 执尺长老 · 尺横在石上（大限前） ---------------- */
  {
    id: 'mx8_measure_rest',
    npc: 'measure_elder',
    title: '尺横在石上',
    say: '执尺长老把乌木尺横在测灵石上：「不量了。你把石头擦一遍，擦到能照见人；尺别动，就搁在这儿。」',
    call: '测灵石面上一层薄灰，边上有几道旧划痕。尺压在上面，尺尾的红几乎看不见了。',
    scene: 'plaza',
    need: [{ key: 'visit_plaza', n: 1, text: '把测灵石擦干净' }],
    pay: {
      bond: 1, merit: 7,
      log: '石头擦到第三遍才照得出人影。他站在石前看了自己一会儿，说这东西照人比量人准。走的时候他没有把尺带走。',
    },
    due: 6,
    hint: '广场 · 擦测灵石',
    weight: 5,
    when: (l) => l.year >= 60 && (l.span || 80) - l.year <= 8,
  },

  /* ---------------- 丹房婆婆 · 最后一炉火（大限前） ---------------- */
  {
    id: 'mx8_dan_lastfire',
    npc: 'dan_granny',
    title: '最后一炉火',
    say: '丹房婆婆坐在炉边，背对着门：「这一炉你别添柴，让它自己矮下去。火灭了再走，别提前灭。」',
    call: '炉里的炭已经红到发暗，火舌一缩一缩。她的手放在膝上，没有去够火钳。',
    scene: 'alchemy',
    need: [{ key: 'brew', n: 1, text: '守着这一炉，等它自己灭' }],
    pay: {
      bond: 2, merit: 8,
      log: '火灭得很慢，从红到灰用了大半个时辰。灭了以后她才回过头，说这个声她听了大半辈子，今天才算听清。',
    },
    due: 6,
    hint: '丹房 · 守一炉火到灭',
    weight: 6,
    when: (l) => l.year >= 60 && (l.span || 80) - l.year <= 8,
  },

  /* ---------------- 守剑婢 · 少的那一柄（大限前） ---------------- */
  {
    id: 'mx8_swordmaid_missing',
    npc: 'swordmaid',
    title: '少的那一柄',
    say: '守剑婢扶着剑架站起来：「东边第三排，我数了三遍，少一柄。你去山门口看看，是不是有人拔了忘在那边。」',
    call: '她数剑数到一半就要停下歇一歇。风口的土还是踩得很实，剑穗一排贴着鞘响。',
    scene: 'sword',
    need: [
      { key: 'visit_gate', n: 1, text: '去山门找那柄剑' },
      { key: 'visit_sword', n: 1, text: '回剑冢把剑插回第三排' },
    ],
    pay: {
      bond: 2, merit: 8,
      log: '剑落在山门石阶后头，鞘口塞着枯叶。你插回去时她在旁边数，数到那一柄，声音停了一下，才接着往下数。',
    },
    due: 7,
    hint: '山门找剑 · 回剑冢插回',
    weight: 6,
    when: (l) => l.year >= 60 && (l.span || 80) - l.year <= 8,
  },

  /* ---------------- 抄书人 · 抄错的那个字（大限前） ---------------- */
  {
    id: 'mx8_libscribe_wrongchar',
    npc: 'lib_scribe',
    title: '抄错的那个字',
    say: '抄书人把一册旧书翻到中间：「这个字我抄错二十年了，一直没改。你替我改过来；改完在页脚写一行小字，说是后补的。」',
    call: '错字在第三行，墨色比旁边深一点。她指尖按在那一行上，指甲缝里有洗不掉的墨。',
    scene: 'library',
    need: [{ key: 'copy', n: 1, text: '改掉那个字，页脚补一行小字' }],
    pay: {
      bond: 1, merit: 7,
      log: '改完她对着灯看了很久，说这样别人就知道不是原样了。她把书放回架上，位置比原来往里挪了一寸。',
    },
    due: 6,
    hint: '藏经阁 · 改一个字',
    weight: 5,
    when: (l) => l.year >= 60 && (l.span || 80) - l.year <= 8,
  },

  /* ---------------- 符摊小妹 · 摊布裁两半（大限前） ---------------- */
  {
    id: 'mx8_fushopgirl_cloth',
    npc: 'fu_shopgirl',
    title: '摊布裁两半',
    say: '符摊小妹把摊布铺开，用裁纸刀比着中线：「这布用了四十年，裁两半，一半我留着盖纸，一半你收着；别当抹布。」',
    call: '摊子已经收了，竹架靠在墙边。布上有几处朱砂印，洗不掉。',
    scene: 'plaza',
    need: [{ key: 'visit_plaza', n: 1, text: '帮她把摊布裁齐' }],
    pay: {
      bond: 2, merit: 7,
      log: '刀口裁得有点斜。她把两半并在一起看了看，说斜就斜，反正以后也不拼回去了。她把自己那半叠成方块，压在一摞空纸底下。',
    },
    keepsake: { id: 'mx8k_half_cloth', name: '半幅摊布', desc: '裁得有点斜，角上有洗不掉的朱砂印。' },
    due: 6,
    hint: '广场 · 裁摊布',
    weight: 5,
    when: (l) => l.year >= 60 && (l.span || 80) - l.year <= 8,
  },

  /* ---------------- 红姑 · 名册折角（大限前） ---------------- */
  {
    id: 'mx8_steward_corners',
    npc: 'steward',
    title: '名册折角',
    say: '红姑把内门名册推过来：「已经下山的人，我一页一页折个角。你替我折，折到折不动为止，别漏。」',
    call: '名册很厚，纸边硬了。她的木珠串搁在册子上，珠子少了几颗。',
    scene: 'plaza',
    need: [{ key: 'visit_plaza', n: 1, text: '把下山的人那一页页折角' }],
    pay: {
      bond: 2, merit: 7,
      log: '折到后半夜，手指发麻。她一直在旁边看着，偶尔说一句「这个没走」。折完她把册子合上，说这些角往后谁翻都看得见。',
    },
    due: 7,
    hint: '广场执事房 · 折名册角',
    weight: 5,
    when: (l) => l.year >= 60 && (l.span || 80) - l.year <= 8,
  },

  /* ---------------- 沈红绡 · 钱柜清最后一遍（最后三年） ---------------- */
  {
    id: 'mx8_lv02_lastcount',
    npc: 'lv_02',
    title: '钱柜清最后一遍',
    say: '沈红绡把钱柜钥匙放在你手里：「当我的面清一遍。缺的不用补，多的记下来，写清是哪一年多的。」',
    call: '钱柜里隔成三格，铜钱串得整齐。她坐在柜边的矮凳上，背靠着墙。',
    scene: 'plaza',
    need: [{ key: 'visit_plaza', n: 1, text: '当着她的面清一遍钱柜' }],
    pay: {
      bond: 2, merit: 8,
      log: '清出来多出七枚，最早的一枚是二十年前。她让你把年份写在纸上，夹进账本，说多的钱不归谁，归柜子。',
    },
    due: 5,
    hint: '广场钱铺 · 清钱柜',
    weight: 6,
    when: (l) => l.year >= 60 && (l.span || 80) - l.year <= 3,
  },

  /* ---------------- 师叔 · 旧腰牌挂回去（最后三年） ---------------- */
  {
    id: 'mx8_lv04_badge',
    npc: 'lv_04',
    title: '旧腰牌挂回去',
    say: '师叔把一块旧腰牌放在桌上：「当年我替你顶事，牌子收了；如今你替我挂回去，挂在原来那个钉子上，别挂歪。」',
    call: '腰牌上的字磨平了一半，绳子是后换的。他坐着，把腿伸直又弯回来，弯到一半停住。',
    scene: 'plaza',
    need: [{ key: 'visit_plaza', n: 1, text: '把旧腰牌挂回原来的钉子' }],
    pay: {
      bond: 2, merit: 7,
      log: '钉子还在，锈得发黑。你挂上去，牌子转了两圈才停。他在下面仰头看着，说歪了，又说不歪，就这样吧。',
    },
    due: 5,
    hint: '广场 · 挂回旧腰牌',
    weight: 5,
    when: (l) => l.year >= 60 && (l.span || 80) - l.year <= 3,
  },

  /* ---------------- 农妇 · 一张地契（最后三年） ---------------- */
  {
    id: 'mx8_w04_deed',
    npc: 'w_04',
    title: '一张地契',
    say: '农妇把一张折了四折的地契放进你手里：「那块地我种不动了。你替我交给村里管事的，别说是我给的，就说捡的。」',
    call: '地契的纸发黄，边角被虫蛀过。她的手很干，递过来的时候抖了一下。',
    scene: 'map',
    need: [{ key: 'visit_map', n: 1, text: '去村里把地契交给管事的' }],
    pay: {
      bond: 1, merit: 7,
      log: '管事的展开看了看，问哪来的，你说捡的。他没再问，把地契压在账册下面。回来农妇只问了一句交了没有，然后去灶上烧水。',
    },
    due: 5,
    hint: '舆图 · 村里交地契',
    weight: 5,
    when: (l) => l.year >= 60 && (l.span || 80) - l.year <= 3,
  },

  /* ---------------- 那个动手的人 · 一句赔话（最后三年） ---------------- */
  {
    id: 'mx8_w05_apology',
    npc: 'w_05',
    title: '一句赔话',
    say: '那人把手摊开给你看，掌心一道旧疤：「当年我下手重，打坏过一个人。你替我把这句话带到，别说我快死了，就当我还站在他门口。」',
    call: '他坐在门槛上，手一直摊着。疤从虎口斜到腕子，颜色发白。',
    scene: 'map',
    need: [{ key: 'visit_map', n: 1, text: '把那句话带到对方门口' }],
    pay: {
      bond: 2, merit: 8,
      log: '门开了半边，那人听完没有骂，也没有说原谅，只把门又关上。你回去照实说了，他点点头，把手收回袖子里。',
    },
    due: 5,
    hint: '舆图 · 带一句话',
    weight: 6,
    when: (l) => l.year >= 60 && (l.span || 80) - l.year <= 3,
  },

  /* ---------------- 盲厨子 · 最后一把盐（渡劫前） ---------------- */
  {
    id: 'mx8_w09_salt',
    npc: 'w_09',
    title: '最后一把盐',
    say: '盲厨子把盐罐递过来，罐底只剩一层：「今天这锅，你替我撒；撒完把罐子扣过来，让人看看是真见底了。」',
    call: '灶上汤正滚。他侧着耳朵听锅里的声，手搭在灶沿上。',
    scene: 'plaza',
    need: [{ key: 'visit_plaza', n: 1, text: '替他把最后一把盐撒进锅' }],
    pay: {
      bond: 1, merit: 7,
      log: '盐撒下去，汤面沉了一沉。他把空罐扣在案板上，敲了两下，说这个声他听了几十年，今天最响。',
    },
    due: 6,
    hint: '广场斋堂 · 撒一把盐',
    weight: 4,
    when: (l, s) => l.year >= 70 && !s.tribulation,
  },

  /* ---------------- 雾里的人 · 那件旧衣（渡劫前） ---------------- */
  {
    id: 'mx8_w11_coat',
    npc: 'w_11',
    title: '那件旧衣',
    say: '那人从床底拖出一件旧衣，血渍洗得只剩一点黄：「烧了。别在山上烧，去林子里，烧完把灰埋了。」',
    call: '衣服叠得很整齐，领口烂了一角。他提着袖子递过来，没有松手。',
    scene: 'forest',
    need: [
      { key: 'visit_forest', n: 1, text: '去林子深处把旧衣烧掉' },
      { key: 'visit_forest', n: 1, text: '把灰埋进土里' },
    ],
    pay: {
      bond: 2, merit: 8,
      log: '烧的时候没有风，烟直着往上走。灰埋在一棵歪树底下，他问埋在哪，你说了树的样子，他说知道那棵。',
    },
    due: 6,
    hint: '迷雾森林 · 烧衣埋灰',
    weight: 5,
    when: (l, s) => l.year >= 70 && !s.tribulation,
  },

  /* ---------------- 游方老道 · 最后一卦（渡劫前） ---------------- */
  {
    id: 'mx8_w12_lasthex',
    npc: 'w_12',
    title: '最后一卦',
    say: '游方老道给自己起了一卦，看完把卦签扣在桌上：「这一卦不给别人看。你替我收进袖里，别问上面写的什么。」',
    call: '卦签扣着，签尾有一道旧裂。他的手在签上按了一下，才推过来。',
    scene: 'map',
    need: [{ key: 'visit_map', n: 1, text: '收好卦签，走一趟山道' }],
    pay: {
      bond: 1, merit: 6,
      log: '走到山道口，签在袖里硌着腿。你没有拿出来看，回头时摊子已经收了，地上留着三个铜钱印。',
    },
    keepsake: { id: 'mx8k_hex_slip', name: '扣着的卦签', desc: '签尾有一道旧裂，从来没翻过来看过。' },
    due: 6,
    hint: '舆图山道 · 收一签',
    weight: 5,
    when: (l, s) => l.year >= 70 && !s.tribulation,
  },

  /* ---------------- 从秘境出来的人 · 画一张图（渡劫前） ---------------- */
  {
    id: 'mx8_w14_map',
    npc: 'w_14',
    title: '画一张图',
    say: '那人把一张空纸铺在膝上：「秘境的岔路我记不清了，只记得几处。你听我说，替我画下来，画错也画，留给后面进去的人。」',
    call: '纸是裁过的，边上还带着毛。他闭着眼想了很久，才说出第一处。',
    scene: 'realm',
    need: [{ key: 'copy', n: 1, text: '按他说的画一张岔路图' }],
    pay: {
      bond: 2, merit: 8,
      log: '图画得歪，有一处他前后说得不一样，你按后说的画了。他看完没有改，只说这处本来就会变，让后来的人自己看。',
    },
    due: 7,
    hint: '秘境 · 画岔路图',
    weight: 5,
    when: (l, s) => l.year >= 70 && !s.tribulation,
  },
];
