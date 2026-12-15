/* 灵墟 · 宗门大比名册（纯数据）
 * ------------------------------------------------------------
 * 台上的都是黑影，可每一个都有名字、修为、武器、灵根——
 * 也都有自己的一桩机缘：一件法宝、一颗丹。
 * 你见过的，他报真名上台；没见过的，由这些影子替你记着。
 * relicKind: atk 法宝添威 / guard 法宝护身 / miss 法宝一次落空
 */
export const DSL_POOL = [
  { id: 'd_litie', name: '李铁', cult: '练气五层', root: '金灵根', weapon: '缺口阔剑', relic: '铁壳符', relicKind: 'guard', pill: '回气丹', tier: 0, bias: 0.02 },
  { id: 'd_wangxiaoshun', name: '王小顺', cult: '练气三层', root: '水灵根', weapon: '渔网', relic: '', relicKind: '', pill: '', tier: 0, bias: -0.04 },
  { id: 'd_zhoumanzi', name: '周满子', cult: '练气四层', root: '土灵根', weapon: '短锄', relic: '', relicKind: '', pill: '祛寒丹', tier: 0, bias: 0 },
  { id: 'd_wujiuniang', name: '吴九娘', cult: '练气六层', root: '木灵根', weapon: '银针', relic: '穿星针', relicKind: 'atk', pill: '', tier: 0, bias: 0.04 },
  { id: 'd_zhengdachu', name: '郑大柱', cult: '练气七层', root: '火土双灵根', weapon: '铁杖', relic: '', relicKind: '', pill: '燃血丹', tier: 0, bias: 0.06 },
  { id: 'd_sunxiaoer', name: '孙小二', cult: '练气二层', root: '金木双灵根', weapon: '双短刀', relic: '', relicKind: 'miss', pill: '', tier: 0, bias: -0.06 },
  { id: 'd_baijing', name: '白璟', cult: '筑基初期', root: '金灵根', weapon: '素面剑', relic: '照影镜', relicKind: 'guard', pill: '破障丹', tier: 1, bias: 0.02 },
  { id: 'd_hejiujin', name: '何九斤', cult: '筑基初期', root: '土灵根', weapon: '石锤', relic: '压浪锤', relicKind: 'atk', pill: '', tier: 1, bias: 0.05 },
  { id: 'd_lanyipin', name: '蓝一品', cult: '筑基中期', root: '水灵根', weapon: '残琴', relic: '定心阵盘', relicKind: 'miss', pill: '固元丹', tier: 1, bias: 0.08 },
  { id: 'd_qinsanlang', name: '秦三郎', cult: '筑基初期', root: '火灵根', weapon: '环首刀', relic: '', relicKind: '', pill: '洗髓丹', tier: 1, bias: 0 },
  /* 金丹一档：金丹期也点一次名（这一档原先根本没有，见下）。
   * 名号取的是山上真有的那种叫法——不是"某某真人"，是"老怪""三娘""瞎子"。 */
  { id: 'd_mowang', name: '莫望', cult: '金丹初期', root: '土灵根', weapon: '铜杖', relic: '镇山印', relicKind: 'guard', pill: '培元丹', tier: 2, bias: 0.02 },
  { id: 'd_sanniang', name: '柳三娘', cult: '金丹初期', root: '木灵根', weapon: '缠丝鞭', relic: '缠丝', relicKind: 'atk', pill: '', tier: 2, bias: 0.05 },
  { id: 'd_xiangzi', name: '瞎子', cult: '金丹中期', root: '金灵根', weapon: '短剑', relic: '', relicKind: 'miss', pill: '明目丹', tier: 2, bias: 0.08 },
  { id: 'd_laoguai', name: '老怪', cult: '金丹中期', root: '火灵根', weapon: '烟杆', relic: '引魂幡', relicKind: 'atk', pill: '还魂丹', tier: 2, bias: 0.06 },
  { id: 'd_qingwu', name: '青梧', cult: '金丹初期', root: '水木双灵根', weapon: '木剑', relic: '', relicKind: '', pill: '凝神丹', tier: 2, bias: 0 },
  { id: 'd_yinshi', name: '殷十', cult: '筑基后期', root: '金火双灵根', weapon: '双刀', relic: '裂石符', relicKind: 'atk', pill: '', tier: 1, bias: 0.04 },
  { id: 'd_xiaoman', name: '小满', cult: '练气九层', root: '木灵根', weapon: '竹尺', relic: '', relicKind: '', pill: '凝气丹', tier: 0, bias: -0.02 },
];
