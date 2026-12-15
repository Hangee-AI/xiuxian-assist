/**
 * 灵根体系（贯穿全作的属性系统）
 * 灵根不是名字，而是四组数据：五行亲和、纯度、品阶、天赋。
 * 它们决定：炼丹命中区、剑冢可选剑、秘境提示、渡劫成功率、最终境界。
 */

export const ELEMENTS = [
  { key: 'metal', name: '金', color: '#e6d29a', desc: '锐利、杀伐，宜剑' },
  { key: 'wood', name: '木', color: '#8fc98a', desc: '生发、疗愈，宜丹' },
  { key: 'water', name: '水', color: '#8ab6d9', desc: '变化、感知，宜阵' },
  { key: 'fire', name: '火', color: '#e08a5a', desc: '炽烈、速成，宜炼' },
  { key: 'earth', name: '土', color: '#c8b07a', desc: '厚重、守成，宜体' },
];

/** 五行相生：甲 生 乙 */
export const SHENG = { wood: 'fire', fire: 'earth', earth: 'metal', metal: 'water', water: 'wood' };

/** 品阶：由纯度推导。hp 是这一档的「气血底数」——vitals.js 读它，不再自己写 100。
 *  口径照 docs/23：品阶越高血越厚，但差距控制在三成以内，别让它变成堆血的动机。 */
export const GRADES = [
  { min: 0, key: 'low', name: '下品', tone: '#9a8f7c', bonus: 0, hp: 100 },
  { min: 40, key: 'mid', name: '中品', tone: '#c8b98f', bonus: 6, hp: 112 },
  { min: 58, key: 'high', name: '上品', tone: '#dcd0a6', bonus: 12, hp: 124 },
  { min: 74, key: 'peak', name: '极品', tone: '#f0e2b4', bonus: 18, hp: 138 },
  { min: 88, key: 'heaven', name: '天灵根', tone: '#f7e9c0', bonus: 26, hp: 155 },
];

/** 杂灵根：走不到纯度那条有序表上去（那条是从低到高匹配的，塞一条 min 会全命中），所以单列。
 *  它不是「纯度低」，是「旁枝并旺、主根不显」——炼丹不挑火候，但血薄、雷也杂。 */
export const MIXED = { key: 'mixed', name: '杂灵根', tone: '#b6a88c', bonus: 2, hp: 88, brew: 10 };

/** 天赋：最多两条，直接改变玩法规则 */
export const TRAITS = [
  { id: 'danxin', name: '丹心', desc: '炼丹火候区间 +6%' },
  { id: 'jiangu', name: '剑骨', desc: '剑冢可拔「无锋」，剑意加成翻倍' },
  { id: 'shenshi', name: '神识', desc: '秘境开局自动点破一件信物' },
  { id: 'qiyun', name: '气运', desc: '渡劫失败不散功（保底一次）' },
  { id: 'tipo', name: '体魄', desc: '渡劫成功率 +10%' },
  { id: 'lingxi', name: '灵犀', desc: '功德获取 +20%' },
];

const rand = (n) => Math.random() * n;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

export function gradeOf(purity) {
  let g = GRADES[0];
  for (const it of GRADES) if (purity >= it.min) g = it;
  return g;
}

/** 生成一份灵根：主属性 + 副属性（弱）+ 纯度 + 天赋 */
export function rollSpirit() {
  const main = pick(ELEMENTS);
  const sheng = ELEMENTS.find((e) => e.key === SHENG[main.key]);
  const purity = Math.round(18 + rand(76));
  const traits = [];
  const pool = [...TRAITS];
  const count = purity >= 74 ? 2 : purity >= 45 ? 1 : rand(1) > 0.6 ? 1 : 0;
  for (let i = 0; i < count && pool.length; i++) {
    traits.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  }
  // 五维灵根：以前面板上那五根条是 Math.random() 画出来的假数字（每次刷新都不一样）。
  // 现在是真的：主根随纯度长，副根（相生）次之，其余是杂根。加总 100 左右。
  const roots = {};
  let used = 0;
  for (const el of ELEMENTS) {
    if (el.key === main.key || el.key === sheng.key) continue;
    const v = Math.round(3 + Math.random() * 14); // 3–17 杂根
    roots[el.key] = v;
    used += v;
  }
  const mainRoot = Math.max(40, Math.min(96, Math.round(36 + purity * 0.58)));
  const subRoot = Math.max(14, Math.min(mainRoot - 8, Math.round(14 + purity * 0.26)));
  roots[main.key] = mainRoot;
  roots[sheng.key] = subRoot;
  // 杂灵根：三根旁支全都旺（≥10），而主根又没长开（纯度 < 52）——旁枝压过主根，四五行都沾一点。
  // 出现率 ~7%，和天灵根（~9%）同一档稀有度，但方向相反。
  const off = ELEMENTS.filter((el) => el.key !== main.key && el.key !== sheng.key).map((el) => roots[el.key]);
  const mixed = off.every((v) => v >= 10) && purity < 52;
  const grade = mixed ? MIXED : gradeOf(purity);
  return {
    element: main.key,
    elementName: main.name,
    elementColor: main.color,
    subElement: sheng.key,
    subElementName: sheng.name,
    roots,
    purity,
    gradeKey: grade.key,
    gradeName: grade.name,
    gradeTone: grade.tone,
    gradeHp: grade.hp,
    traits,
    rootName: mixed ? `杂${main.name}灵根` : `${main.name}${grade.name === '天灵根' ? '天' : ''}灵根`,
    at: Date.now(),
  };
}

/** 把灵根翻译成玩法数值（各面板都读这里，别再各写一套） */
export function effects(spirit) {
  if (!spirit) return { brewZone: 0, tribulation: 0, realmHint: 0, meritMul: 1, swordTier: 0, grades: 0, power: 0, hp: 100 };
  const g = [...GRADES, MIXED].find((x) => x.key === spirit.gradeKey) || GRADES[0];
  const has = (id) => (spirit.traits || []).some((t) => t.id === id);
  return {
    // 杂灵根的补偿就在这一格：旁枝多，火头反而好喂——炼丹不挑火候
    brewZone: (spirit.element === 'fire' ? 6 : 0) + (has('danxin') ? 6 : 0) + (g.brew || 0),
    tribulation: g.bonus + (has('tipo') ? 10 : 0), // 渡劫成功率加成
    realmHint: has('shenshi') ? 1 : 0, // 秘境开局点破几件
    meritMul: has('lingxi') ? 1.2 : 1,
    swordTier: has('jiangu') ? 2 : 1, // 可拔剑的品阶上限
    grades: g.bonus,
    hp: g.hp, // 气血底数：vitals.hpMax 读这一个数
  };
}

/** 渡劫成功率：起点只给 30%，剩下的要这一世挣来（悟/丹/剑/人/境界都在 life.tribScore 里加） */
export function tribulationRate(spirit, merit) {
  if (!spirit) return 0.30;
  const e = effects(spirit);
  return Math.min(0.97, 0.30 + spirit.purity * 0.0015 + e.tribulation / 100 + (merit >= 105 ? 0.05 : 0));
}
