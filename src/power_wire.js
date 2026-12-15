/* 战力口径的纯函数版。
 * power.js 负责给 2D 主体用；后山那几个小游戏（心渊 / 烬灯 / 试剑坪 / 剑狱）
 * 也要读同一个数，但它们不该把整本 life.js 和事件数据一起打进去。
 * 这里不引 life / spirit，只认一份存档长相的对象——
 * 公式与 power.js 同源，改口径只改这一处。
 */

import { wayPassive } from './data_way.js';

export const WEAPON_VALUE = { none: 0, duanshui: 30, fenxin: 40, wufeng: 52 };
export const GRADE_BONUS = { low: 0, mid: 6, high: 12, peak: 18, heaven: 26, mixed: 2 };

const num = (x) => (Number.isFinite(+x) ? +x : 0);
const n = (bag, key, each, cap) => Math.min(cap, num(bag && bag[key])) * each;

/** 灵根品阶折成战力里那 0.25 一档。读不到品阶就当凡身。 */
export function spiritGrades(spirit) {
  if (!spirit || typeof spirit !== 'object') return 0;
  return GRADE_BONUS[spirit.gradeKey] || 0;
}

/** 道行：和 life.daoOf 同一套（功德 + 悟 − 业力 + 器物折算，有封顶）。 */
export function daoFromSave(state) {
  if (!state || typeof state !== 'object') return 0;
  const l = state.life && typeof state.life === 'object' ? state.life : {};
  let v = num(state.merit) + num(l.wu) * 4 - num(l.karma) * 5;
  const bag = l.bag && typeof l.bag === 'object' ? l.bag : {};
  v += n(bag, 'pill', 1, 3);
  v += n(bag, 'charm', 2, 2);
  v += n(bag, 'tally', 4, 3);
  v += n(bag, 'jade', 3, 1);
  v += n(bag, 'sword', 4, 1);
  return Math.max(0, Math.round(v));
}

export function weaponValueOf(life) {
  const id = life && life.bag && life.bag.sword;
  return WEAPON_VALUE[id] ?? (id ? 24 : 0);
}

/** 不含试炼印记的底子：这一世练到哪一步。 */
export function basePowerOf(state) {
  if (!state || typeof state !== 'object') return 0;
  const l = state.life && typeof state.life === 'object' ? state.life : {};
  const base = daoFromSave(state) * 0.6 + spiritGrades(state.spirit) * 0.25 + weaponValueOf(l) * 0.15;
  const art = (l.artBonus && num(l.artBonus.power)) || 0;
  const relic = num(l.relicAtk);
  const way = wayPassive(l).power;
  return Math.round(base * (1 + art + relic + way));
}

/** 后山印记折成的那一截，上限 24。数由 trial_marks.syncLifeTrial 落到 life.trial。 */
export function trialBonusOfLife(life) {
  const v = num(life && life.trial);
  return Math.max(0, Math.min(24, Math.round(v)));
}

/** 后山小游戏读外面这个人现在有多能打。 */
export function powerOfSave(state) {
  return basePowerOf(state) + trialBonusOfLife(state && state.life);
}
