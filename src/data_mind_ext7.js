/* 灵墟 · 心事扩展包 7（协作者内容区：M-08 长线/跨世/传承 +16）；lead 只做接线）
 *
 * 字段与写法照搬 src/data_mind.js 的 MINDS 条目与 data_mind_ext4.js：
 *   { id: 'mx7_<slug>', npc: <people id 或 null>, title, say, call, need: [{key,n,text}], pay: {...}, due, weight, scene?, when?, chain?, step?, after?, next?, keepsake?, party? }
 * need.key 只可用：visit_gate|visit_map|visit_plaza|visit_library|visit_alchemy|visit_sword|visit_realm|visit_tribulation|visit_forest|copy|herb|brew|craft_fu|battle
 * pay 数值：bond 1~3、merit 5~10、karma ±1、log 一句人话；scene 只写 8 场景之一或省略；due 5~12；weight 3~9。
 * 已由 src/life.js 并入 MINDS 总表，写入即生效。
 * 自检：node --check src/data_mind_ext7.js；node scripts/validate-content.mjs；node scripts/sim-events.mjs 40。
 */
export const MINDS_EXT7 = [
  /* ================= 本包口径 =================
   * 16 条 = 长线续篇 10 条 + 跨世/传承 6 条。
   * 只用心事既有字段（npc/need/pay/due/weight/scene/when/chain/step/after/keepsake），
   * 不新增系统字段、不给修为来源；跨世只体现在文本与既有状态判断上：
   *   前世旧物用 l.relicMemo，上一世存在性用 l.lineage.from（S-13 口径：
   *   旧世留记录不留关系，似曾相识只给一句话，不宣布转世）。
   * 不接 M-06（mx5_）/M-07（mx6_）的条目，也不重复其物件。
   */

  /* ---------------- 沈三 · 册子的下一页（接「鞘押在柜上」） ---------------- */
  {
    id: 'mx7_shen_next_page',
    npc: 'shen',
    title: '册子的下一页',
    say: '沈三把一本翻了边的小册推过来：「这一页我写不下去了。你看看，该往下添谁的名字；添完别署我的名。」',
    call: '册子摊在石栏上，最后一页只写了两行。他把笔搁在纸边，没有递到你手里。',
    scene: 'plaza', chain: 'shennextpage', step: 1, after: 'mx3_shen_sheath',
    need: [{ key: 'copy', n: 1, text: '在册子最后一页往下添一行' }],
    pay: {
      bond: 2, merit: 7,
      log: '你添了两个名字，都是这山上还在的人。他把册子合上，用布包好，说往后谁接着管这摊事，就把它交给谁，别锁在柜子里。',
    },
    due: 10,
    hint: '广场 · 册子添一行',
    weight: 5,
    when: (l) => l.year >= 45,
  },

  /* ---------------- 小满 · 认三种苗（接「一块木牌」） ---------------- */
  {
    id: 'mx7_xiao_teach',
    npc: 'xiao',
    title: '认三种苗',
    say: '小满把三株苗摆成一排：「这三种叶子像，认错要出人命。你跟我认一遍，认对了自己分一垄；分完这垄归你管。」',
    call: '苗摆在石板上，根上还带着土。她用手指一片一片点叶背，点到第三株停住，让你自己说。',
    scene: 'forest', chain: 'xiaoteach', step: 1, after: 'xiao_name',
    need: [{ key: 'visit_forest', n: 2, text: '去药圃分两趟苗' }],
    pay: {
      bond: 2, merit: 7,
      log: '分到第三把，你还是弄错了一株。她拔出来重新栽回去，没说什么。分完她把这一垄的竹牌插到你脚边，牌上一个字也没写。',
    },
    due: 9,
    hint: '药圃 · 分两趟苗',
    weight: 5,
    when: (l) => l.year >= 35,
  },

  /* ---------------- 青梧 · 压在石头下的信（接「这回我自己去」） ---------------- */
  {
    id: 'mx7_qingwu_letter',
    npc: 'qingwu',
    title: '压在石头下的信',
    say: '青梧把一张折好的纸递给你：「写给还没来的人。你抄一份留底，原本压到溪边那块青石下面，别封死，潮气出得去。」',
    call: '纸上的字不多，末尾没有落款。她把石头的位置说得很细，说到第几步停了一下。',
    scene: 'map', chain: 'qingwuletter', step: 1, after: 'qingwu_shore',
    need: [
      { key: 'copy', n: 1, text: '把那封信抄一份留底' },
      { key: 'visit_map', n: 1, text: '把原本压到溪边青石下' },
    ],
    pay: {
      bond: 2, merit: 7,
      log: '石头比看着沉，掀起来底下是干的。你把纸放平，四角压了小石子，再把石头放回去。回去她只问了一句石头有没有挪回原位。',
    },
    due: 9,
    hint: '抄一份 · 溪边青石',
    weight: 5,
    when: (l) => l.year >= 40,
  },

  /* ---------------- 白棠 · 鞘里的地址（接「南边来的信」） ---------------- */
  {
    id: 'mx7_baitang_address',
    npc: 'baitang',
    title: '鞘里的地址',
    say: '白棠把剑横过来，抽出半寸：「鞘里侧空着。你下山问一趟，南边那条巷子第几户；问准了，替我刻在里头，别刻在外头。」',
    call: '剑鞘内壁磨得发亮，一道浅槽正好容下一行小字。她捏着鞘口，没有松手。',
    scene: 'sword', chain: 'baitangaddress', step: 1, after: 'baitang_after',
    need: [
      { key: 'visit_map', n: 1, text: '下山问清南边那条巷子的门牌' },
      { key: 'visit_sword', n: 1, text: '回剑冢把地址刻进鞘里' },
    ],
    pay: {
      bond: 2, merit: 7,
      log: '刻到一半刀口偏了，那个字缺了一角。她拿过去对着光看了看，说缺就缺着，认得出就行。鞘合上以后，从外头看不出里头有字。',
    },
    due: 10,
    hint: '舆图问路 · 剑冢刻字',
    weight: 5,
    when: (l) => l.year >= 40,
  },

  /* ---------------- 裴七 · 界石后头的名字（接「换一块火石」） ---------------- */
  {
    id: 'mx7_peiqi_names',
    npc: 'peiqi',
    title: '界石后头的名字',
    say: '裴七把界石转了个面，背面刻着一排小字：「走过这条路的，我记一个。今年这个你替我刻，刻浅些，别让人一眼看见。」',
    call: '石头背面被手摸得发黑，字一层压一层，最早那几个已经平了。他把凿子递过来。',
    scene: 'forest', chain: 'peiqinames', step: 1, after: 'mx_peiqi_flint',
    need: [{ key: 'visit_forest', n: 1, text: '在界石背面刻一个名字' }],
    pay: {
      bond: 2, merit: 7,
      log: '你刻完他伸手摸了一遍，说深了。他没让你改，只把自己的手指在字上按了一会儿，像要把它按回石头里去。',
    },
    due: 9,
    hint: '迷雾森林 · 界石背面',
    weight: 4,
    when: (l) => l.year >= 45,
  },

  /* ---------------- 绛衣 · 钥匙交给谁（接「门要封了」） ---------------- */
  {
    id: 'mx7_jiangyi_key',
    npc: 'jiangyi',
    title: '钥匙交给谁',
    say: '绛衣把一把钥匙放在石缝里，又拿出来：「我想不好交给谁。你说一个名字，我听听；说得不对，我就还放回去。」',
    call: '钥匙很短，齿口磨圆了。她蹲在封门前，把钥匙在两只手之间倒了两回。',
    scene: 'realm', chain: 'jiangyikey', step: 1, after: 'jiangyi_seal',
    need: [{ key: 'visit_realm', n: 1, text: '去封门前听她把话说完' }],
    pay: {
      bond: 1, merit: 6,
      log: '你说了一个名字，她想了很久，说这个人不行，记性差。最后钥匙还是塞回石缝，位置比原来深了一指。',
    },
    due: 8,
    hint: '后山秘境 · 封门前',
    weight: 4,
    when: (l) => l.year >= 35,
  },

  /* ---------------- 赵阈 · 石阶上的剑印（接「带一句话」，须在 33 岁离场前） ---------------- */
  {
    id: 'mx7_zhao_print',
    npc: 'zhao',
    title: '石阶上的剑印',
    say: '赵阈指着石阶上一道浅痕：「我在这儿摔过一跤，剑磕出来的。你调点石灰把印子填白，往后有人问，就说这里摔过人。」',
    call: '那道印子只有半指深，边上长了一圈青苔。他蹲下去用指甲刮了刮，刮不干净。',
    scene: 'plaza', chain: 'zhaoprint', step: 1, after: 'zhao_word',
    need: [
      { key: 'visit_plaza', n: 1, text: '调石灰把石阶上的剑印填白' },
      { key: 'visit_map', n: 1, text: '去山脚买一小袋石灰' },
    ],
    pay: {
      bond: 2, merit: 6,
      log: '石灰填进去，印子白得显眼。他站在阶下看了半天，说太白了，过两年踩脏了正好。走的时候他绕开那道印子下阶。',
    },
    due: 8,
    hint: '舆图买石灰 · 回广场填印',
    weight: 5,
    when: (l) => !!l.met.zhao || l.year >= 20,
  },

  /* ---------------- 陈执事 · 手记的空白页（接「一本火候手记」，须在 41 岁换人前） ---------------- */
  {
    id: 'mx7_chen_blank',
    npc: 'chen',
    title: '手记的空白页',
    say: '陈执事把手记翻到最后：「后头还有七页空白。你替我抄一份目录，贴在第一页，往后谁接手，翻得着就行。」',
    call: '手记的纸角卷了，边上有几处被火燎黄。他把目录那一栏留给你，自己退到炉边看火。',
    scene: 'alchemy', chain: 'chenblank', step: 1, after: 'chen_last',
    need: [{ key: 'copy', n: 1, text: '抄一份手记目录贴回第一页' }],
    pay: {
      bond: 1, merit: 7,
      log: '目录抄到第四行，他插了一句，说那一节写错了，别照抄。你按他说的改了，他把手记合上，说剩下的页他不写了。',
    },
    due: 9,
    hint: '丹房 · 抄手记目录',
    weight: 4,
    when: (l) => l.year >= 20 && l.year <= 40,
  },

  /* ---------------- 沈红绡 · 账本最后一行（接「月底的利」） ---------------- */
  {
    id: 'mx7_lv02_lastline',
    npc: 'lv_02',
    title: '账本最后一行',
    say: '沈红绡把账本推到案角：「最后一行空着，你自己写。写名字，写今年，写你在这山上做过什么，三样别少。」',
    call: '账本最后一页只剩一行格。她压着纸边，笔是新的，墨已经研好。',
    scene: 'plaza', chain: 'lv02lastline', step: 1, after: 'mx3_lv02_interest',
    need: [{ key: 'copy', n: 1, text: '在账本最后一行写下名字、年份和一件事' }],
    pay: {
      bond: 2, merit: 8,
      log: '你写完，她把账本转过去看了一遍，没有改，只在旁边点了一个小点。合上之前她说，这一行往后翻得到，别写得让人看不懂。',
    },
    due: 10,
    hint: '广场钱铺 · 账本最后一行',
    weight: 5,
    when: (l) => l.year >= 45,
  },

  /* ---------------- 守台老人 · 留给下一个上台的人（接「一叠纸」，须在 49 岁前） ---------------- */
  {
    id: 'mx7_laozu_next',
    npc: 'laozu',
    title: '留给下一个上台的人',
    say: '守台老人把一张纸折了两折：「台上风大，话留不住。你把这几句抄在纸上，压到台脚那块砖下面；下一个上来的人自己会找。」',
    call: '台脚的砖有一块是松的。他弯腰试了试，膝盖响了一声，还是蹲下去了。',
    scene: 'tribulation', chain: 'laozunext', step: 1, after: 'laozu_paper',
    need: [
      { key: 'copy', n: 1, text: '把台上的几句话抄下来' },
      { key: 'visit_tribulation', n: 1, text: '把纸压到台脚砖下' },
    ],
    pay: {
      bond: 2, merit: 8,
      log: '砖下已经有几张纸，最旧的那张字迹糊了。你把新纸放在最上面，砖压回去，缝里挤出一线灰。老人说压得平，风吹不走。',
    },
    due: 10,
    hint: '渡劫台 · 抄几句压到砖下',
    weight: 5,
    when: (l) => l.year >= 25 && l.year <= 48,
  },

  /* ---------------- 自己 · 认不出的旧物（跨世：前世旧物只在 l.relicMemo） ---------------- */
  {
    id: 'mx7_self_relic',
    npc: null,
    title: '认不出的旧物',
    say: '你在箱底摸到一件东西：不是这一世置办的，边角却磨得正合你的手。你认不出它，也舍不得扔。',
    call: '东西用旧布包着，布的颜色在这一世没见过。解开以后，里头是一件平常物件，握上去有点熟。',
    scene: 'map', chain: 'selfrelic', step: 1, after: 'mx_self_roofs',
    need: [{ key: 'visit_map', n: 1, text: '带着它走一趟舆图，想想是谁的' }],
    pay: {
      bond: 1, merit: 6,
      log: '走了一圈，还是没想起来。你把它重新包好放回箱底，布结打得比原先紧。',
    },
    due: 9,
    hint: '舆图走一趟',
    weight: 4,
    when: (l) => (l.relicMemo || []).length > 0,
  },

  /* ---------------- 老执事 · 上一世的名字（跨世：l.lineage.from 存在时） ---------------- */
  {
    id: 'mx7_libclerk_prior',
    npc: 'lib_clerk',
    title: '上一世的名字',
    say: '老执事把一本旧册摊在架上：「你说你好像来过。册子里记着一些名字，你自己翻，翻到眼熟的抄下来，别问我是不是你。」',
    call: '册子很厚，纸边发脆。他搬来一张矮凳，把灯挪近了些，就回自己的位置去了。',
    scene: 'library', chain: 'libclerkprior', step: 1, after: 'mx2_lv04_cover',
    need: [{ key: 'copy', n: 2, text: '在旧册里抄下眼熟的名字，抄两份' }],
    pay: {
      bond: 1, merit: 6,
      log: '你抄了两个名字，其中一个的字迹和你现在的很像。老执事接过去看了一眼，把其中一张夹回册子，另一张让你带走。',
    },
    due: 10,
    hint: '藏经阁 · 翻旧册抄名',
    weight: 4,
    when: (l) => !!(l.lineage && l.lineage.from),
  },

  /* ---------------- 陈执事 · 旧物认人（跨世：前世旧物 + 离场前） ---------------- */
  {
    id: 'mx7_chen_relic',
    npc: 'chen',
    title: '旧物认人',
    say: '陈执事看见你袖口露出的那件东西，手停在半空：「这个……你从哪儿得的？」他问完自己先摇头，「算了，别答。」',
    call: '炉火正旺，他的影子落在药柜上。那件东西还在你袖里，没拿出来。',
    scene: 'alchemy', chain: 'chenrelic', step: 1, after: 'mx_chen_leaf',
    need: [{ key: 'visit_alchemy', n: 1, text: '带那件旧物去丹房站一会儿' }],
    pay: {
      bond: 1, merit: 6,
      log: '他没有再问，只让你把东西收好。临走时他往炉里添了一块炭，说炉子认火，不认人，你记着这句。',
    },
    due: 8,
    hint: '丹房 · 见一面',
    weight: 4,
    when: (l) => l.year >= 20 && l.year <= 40 && (l.relicMemo || []).length > 0,
  },

  /* ---------------- 那个女子 · 风里的声音（接「少三块碑」） ---------------- */
  {
    id: 'mx7_nvzi_wind',
    npc: 'nvzi',
    title: '风里的声音',
    say: '那个女子把剑往土里按了按：「风大的夜里，风口这边能听见有人叫名字。你替我守一夜，听见了什么，天亮再说。」',
    call: '风从三排剑之间穿过去，剑穗贴着鞘响。她坐在碑后，把外袍裹紧了些。',
    scene: 'sword', chain: 'nvziwind', step: 1, after: 'mx_nvzi_count',
    need: [{ key: 'visit_sword', n: 1, text: '在剑冢风口守一夜' }],
    pay: {
      bond: 2, merit: 7,
      log: '后半夜风停了，什么也没听见。天亮时她说，她守了这么多年，也只听见过两回。至于是不是名字，她自己也不确定。',
    },
    due: 9,
    hint: '剑冢 · 守一夜',
    weight: 4,
    when: (l) => l.year >= 40,
  },

  /* ---------------- 卖符的人 · 不是你的字（接「赊账本」） ---------------- */
  {
    id: 'mx7_fu_hand',
    npc: 'fu',
    title: '不是你的字',
    say: '卖符的人把账本翻到中间一页：「这一行不是我写的，也不是我媳妇的字。你替我认认，认不出就照着描下来。」',
    call: '那一行的墨比旁边的淡，笔锋收得很急。他把灯挪近，纸面反光。',
    scene: 'library', chain: 'fuhand', step: 1, after: 'mx_fu_tally',
    need: [{ key: 'copy', n: 1, text: '把那一行字照着描下来' }],
    pay: {
      bond: 1, merit: 6,
      log: '描完他说不像。你把两张纸并排看，确实不像，可那一笔的收尾又对得上。他把描的那张折起来，夹回原页。',
    },
    due: 9,
    hint: '藏经阁 · 描一行字',
    weight: 4,
    when: (l) => l.year >= 40,
  },

  /* ---------------- 掌门 · 封进匣子的一句（接「名册上的注」） ---------------- */
  {
    id: 'mx7_zongzhu_seal',
    npc: 'zongzhu',
    title: '封进匣子的一句',
    say: '掌门把一只空木匣推过来：「你写一句，写什么都行，别署名字。我封起来，压在玉牌底下；下一个人接这摊事，自己会开。」',
    call: '匣子里衬着旧布，布上有几处压痕。他把纸和笔摆好，转身去看墙上的旧历。',
    scene: 'plaza', chain: 'zongzhusel', step: 1, after: 'mx_shen_roll',
    need: [{ key: 'copy', n: 1, text: '写一句，放进木匣' }],
    pay: {
      bond: 2, merit: 8,
      log: '你写完，他没有看，直接合上匣盖，用一道旧绳捆了两圈。捆完他把匣子放到架子最上层，说这一层不常开。',
    },
    keepsake: { id: 'mx7k_sealed_slip', name: '封口的纸', desc: '纸背有一句话，封在匣里，没写收信人。' },
    due: 10,
    hint: '广场主殿 · 写一句封匣',
    weight: 5,
    when: (l) => l.year >= 45,
  },
];
