/* 灵墟 · 灵石与百宝阁（价格与买卖）
 * ------------------------------------------------------------
 * 价格就一条规矩：原料有行价，成品按阶算。
 * 买按全价、卖折六成——差价是阁子的 upkeep，也是你「先卖后买」的盘算。
 * 灵石只做钱：不进道行公式，不碰寿元，每世清零。
 */
import { ensure, addLingshi, spendLingshi, sectStandingOf } from './life.js';
import { BY_ID, count, take, add } from './items.js';
import * as craft from './craft.js';

/* 无名物的行价 */
export const BAG_PRICE = { herb: 2, blood: 3, hide: 2, bone: 4, pill: 8, charm: 6, tally: 5, jade: 12 };
export const BAG_NAME = { herb: '药材', blood: '兽血', hide: '兽皮', bone: '兽骨', pill: '无名丹', charm: '无名符', tally: '信物', jade: '玉' };

/* 材料的行价：按品类定基价，越稀有越贵（w 越小越难得）。
   原料也上阁，山上采得到、阁里买得到——灵石这才有了第二个用处。 */
const MAT_TAG_PRICE = { 药: 3, 矿: 4, 异: 6, 火: 5, 兽: 6, 符: 3, 阵: 5, 血: 7, 骨: 6, 人: 9 };
export const isMat = (id) => typeof id === 'string' && id.startsWith('m_');
export function matPrice(id) {
  const m = craft.MAT[id];
  if (!m) return 0;
  const base = MAT_TAG_PRICE[m.tag] || 4;
  return base + Math.max(0, 6 - (m.w || 1));
}

const TIER_BUY = { pill: { 1: 14, 2: 28, 3: 48 }, charm: { 1: 12, 2: 24, 3: 42 } };

export function itemName(id) {
  if (isMat(id)) return (craft.MAT[id] || {}).name || id;
  return BAG_NAME[id] || (BY_ID[id] && BY_ID[id].name) || id;
}
/** 全价。传 state 时按宗门地位打折：内门九五折，真传九折。 */
export function buyPrice(id, state) {
  let base = 0;
  if (BAG_PRICE[id] !== undefined) base = BAG_PRICE[id];
  else if (isMat(id)) base = matPrice(id);
  else {
    const it = BY_ID[id];
    if (!it) return 0;
    const t = TIER_BUY[it.kind] || TIER_BUY.charm;
    base = t[it.tier] || t[1];
  }
  if (state) {
    const cut = sectStandingOf(state).cut;
    if (cut > 0) return Math.max(1, Math.round(base * (1 - cut)));
  }
  return base;
}
export const sellPrice = (id) => Math.max(1, Math.floor(buyPrice(id) * 0.6));

/* 阁上常备的货 */
export const SHELF = [
  'herb', 'blood', 'hide', 'bone', 'pill', 'charm', 'tally', 'jade', 'p_huiqi', 't_pingan', 'a_dingjiao',
  // 原料也上阁：山上采得到，阁里买得到——灵石从此有了第二个用处
  'm_yuncao', 'm_zhusha', 'm_chenhui', 'm_tongyou', 'm_xueshen', 'm_fu_huangzhi', 'm_fu_yinzhu', 'm_zhen_qingshi',
];
/* 稀罕货：每六年换一件上架，看年份取，不随点随变 */
export const RARE = ['p_xisui', 'p_guyuan', 't_chiyan', 't_jinzhong', 'a_huchen', 'p_pojing'];
export function shelfOf(year) {
  const rare = RARE[Math.floor(Math.max(0, year || 0) / 6) % RARE.length];
  return [...SHELF, rare];
}

export function canBuy(state, id) {
  const l = ensure(state);
  return (l.lingshi || 0) >= buyPrice(id, state);
}
export function buy(state, id) {
  const price = buyPrice(id, state);
  if (!price) return { ok: false, why: '阁上没收过这东西。' };
  if (!spendLingshi(state, price)) return { ok: false, why: `灵石不够（要 ${price} 枚）。` };
  if (isMat(id)) {
    craft.addMat(state, id, 1);
    return { ok: true, name: itemName(id), price };
  }
  add(state, id, 1);
  return { ok: true, name: itemName(id), price };
}
/** 能卖的：储物袋的原料 + 有名字的丹符 + 采多了的料 */
export function sellList(state) {
  const l = ensure(state);
  const out = [];
  for (const k of Object.keys(BAG_PRICE)) {
    const n = count(state, k);
    if (n > 0) out.push({ id: k, name: itemName(k), n, price: sellPrice(k) });
  }
  for (const id of Object.keys(l.items || {})) {
    if (BY_ID[id] && !(id in BAG_PRICE) && (l.items[id] || 0) > 0) {
      out.push({ id, name: BY_ID[id].name, n: l.items[id], price: sellPrice(id) });
    }
  }
  for (const m of craft.matsOwned(state)) {
    out.push({ id: m.id, name: m.name, n: m.n, price: sellPrice(m.id) });
  }
  return out;
}
export function sell(state, id) {
  const price = sellPrice(id);
  if (isMat(id)) {
    if (!craft.takeMat(state, id, 1)) return { ok: false, why: '袋里没有这个。' };
    addLingshi(state, price);
    return { ok: true, name: itemName(id), price };
  }
  if (!take(state, id, 1)) return { ok: false, why: '袋里没有这个。' };
  addLingshi(state, price);
  return { ok: true, name: itemName(id), price };
}

/* 柜底那几卷残本：阁子不摆在架上，问一句才拿。
 * 一卷换一悟，卷与卷不一样，价一卷比一卷贵——悟是能折成道行的，阁子不傻。 */
export const JUAN_BASE = 24;
export const JUAN_STEP = 16;
export function juanPrice(state) {
  const l = ensure(state);
  return JUAN_BASE + JUAN_STEP * (l.juan || 0);
}
export function buyJuan(state) {
  const price = juanPrice(state);
  if (!spendLingshi(state, price)) return { ok: false, why: `灵石不够（要 ${price} 枚）。` };
  const l = ensure(state);
  l.juan = (l.juan || 0) + 1;
  l.wu = (l.wu || 0) + 1;
  return { ok: true, price, n: l.juan };
}
