/* 斗法共享口径：暴击与护体只在这里定一次。
 * battle / duel / dsl 都走同一套数值，避免同一件法宝在不同面板里两种效果。 */
export const CRIT_RATE = 0.18;
export const CRIT_MULT = 1.8;

export function rollCritWith(rng = Math.random, rate = CRIT_RATE) {
  return rng() < rate;
}

export function rollCrit(rate = CRIT_RATE) {
  return rollCritWith(Math.random, rate);
}

export function applyCrit(dmg, crit, mult = CRIT_MULT) {
  return crit ? Math.round(dmg * mult) : dmg;
}

/** 秘境里按「挡几击」写的老数据，换算成同一套点数护体。 */
export const GUARD_PER_LAYER = 10;
export function guardPoints(layers = 0) {
  return Math.max(0, Math.round(layers * GUARD_PER_LAYER));
}

/** 点数护体：挡满为止，不按百分比打折。 */
export function absorbGuard(guard, dmg) {
  const pool = Math.max(0, Math.round(guard || 0));
  const hit = Math.max(0, Math.round(dmg || 0));
  const absorb = Math.min(pool, hit);
  return { absorb, left: hit - absorb, guard: pool - absorb };
}
