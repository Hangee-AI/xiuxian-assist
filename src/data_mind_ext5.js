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
  /* ================= 第一版 4 条样板（待反馈） =================
   * 按派发要求先交 4 条：2 位 W3 新人 + 2 位旧人。
   * 新人尚无自己的前置心事，先接在相关旧人物线之后；
   * 旧人各续一件小事，不重复 M-04/M-05 的暮年与结局前主题。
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
];
