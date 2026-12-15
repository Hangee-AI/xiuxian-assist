/* 看一眼，也是一件事
 * 全景页与图集页里那些"只是看看"的点（匾额、碑、铃、云、灯……）不是摆设：
 * 第一次看，一定给点什么——道行、悟，或者一件东西。
 * 只给一次。看第二遍只给你那句话。
 */
import * as life from './life.js';

/* 稳定哈希：同一个点永远给同样的东西，不能存档刷 */
function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function seenAt(state, id) {
  const l = life.ensure(state);
  l.obs = l.obs || {};
  return l.obs[id] || 0;
}

/* 这个点第一次看给什么 */
export function rewardFor(id) {
  const h = hash(id);
  const merit = 1 + (h % 3);            // 1–3 道行：彩蛋是味道，不是主线
  const notes = [`道行 +${merit}`];
  let wu = 0; let herb = 0; let charm = 0; let tally = 0;
  if (h % 6 === 0) { wu = 1; notes.push('悟 +1'); }
  if (h % 7 === 0) { herb = 1; notes.push('药 +1'); }
  if (h % 13 === 0) { charm = 1; notes.push('符 +1'); }
  if (h % 23 === 0) { tally = 1; notes.push('信物 +1'); }
  return { merit, wu, herb, charm, tally, notes };
}

/* 看一次。第一次返回 first:true 与给出的东西；之后只返回 first:false */
/* 看过的点不会永久作废：隔几年再站到跟前，话还是那句，但意思会变一点。
   刷新期间隔（游戏内年） */
const REFRESH_YEARS = 8;

export function see(state, id, label) {
  const l = life.ensure(state);
  l.obs = l.obs || {};
  const last = l.obs[id];
  if (last) {
    if (l.year - last < REFRESH_YEARS) return { first: false, notes: [], line: '' };
    // 隔了几年又看一遍：只给一点道行，不重复给悟/物品
    l.obs[id] = l.year;
    state.merit = (state.merit || 0) + 1;
    life.log(state, 'deed', `第${l.year}年，你又去${label || '某处'}看了一眼。`);
    return { first: true, refresh: true, notes: ['又看了一遍 · 道行 +1'], line: '' };
  }
  const r = rewardFor(id);
  state.merit = (state.merit || 0) + r.merit;
  if (r.wu) l.wu = (l.wu || 0) + r.wu;
  if (r.herb) life.addItem(state, 'herb', r.herb);
  if (r.charm) life.addItem(state, 'charm', r.charm);
  if (r.tally) life.addItem(state, 'tally', r.tally);
  l.obs[id] = l.year;
  life.log(state, 'deed', `第${l.year}年，你在${label || '某处'}前站了一会儿。`);
  return { first: true, notes: r.notes };
}

/* 还有多少个点没看过、总共多少个（给面板做"这里还有东西"的提示） */
export function progress(state, ids) {
  const l = life.ensure(state);
  l.obs = l.obs || {};
  const total = ids.length;
  const got = ids.filter((id) => l.obs[id]).length;
  return { got, total };
}
