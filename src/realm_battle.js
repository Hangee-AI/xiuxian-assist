/* 灵墟 · 秘境斗法
 * ------------------------------------------------------------
 * 不是把「赢/输」掷一次骰子，而是让人真的出招：
 *   剑击、三门术法、守势、囊中物、退走。
 * 对面也会出招：有冷却、有前摇、有中毒/灼烧/虚弱/镇住。
 * 血是从 vitals 里借的，打完还剩多少就是多少——秘境里的账，外面认。
 */
import * as life from './life.js';
import * as vitals from './vitals.js';
import * as items from './items.js';
import * as craft from './craft.js';
import { powerOf } from './power.js';
import { sfx } from './audio.js';
import {
  skillsFor, battleItemsFor, BATTLE_ITEMS, rewardOf, describeRewards,
} from './realm_content.js';
import { setCut, preload } from './realm_art.js';
import { CRIT_RATE, rollCritWith, applyCrit, absorbGuard, guardPoints } from './combat-rules.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (rng, a, b) => a + rng() * (b - a);
const chance = (rng, p) => rng() < p;

/* ------------------------------ 数值 ------------------------------ */

export function playerAtkOf(state) {
  const l = life.ensure(state);
  const sp = state.spirit || {};
  const purity = sp.purity || 0;
  const weapon = l.bag.sword
    ? l.bag.sword === 'wufeng' ? 6 : l.bag.sword === 'fenxin' ? 5 : 4
    : 0;
  const art = (l.artBonus && l.artBonus.power) || 0;
  return Math.round(10 + powerOf(state) * 0.35 + purity * 0.06 + weapon + art * 12);
}

export function scaleFoe(state, foe) {
  const p = powerOf(state);
  const tier = Math.max(0, (p - 18) / 55);
  // 对面跟着你长，但别长过你的血条：血和攻都只放大到 1.85 / 1.55 倍。
  // 之前按 2.5 倍血、2.1 倍攻打，高战力的人一进内殿还是两下被拍死。
  const hpMul = 1 + Math.min(0.85, tier * 0.08);
  const atkMul = 1 + Math.min(0.55, tier * 0.06);
  const hp = Math.round((foe.hp || 50) * hpMul);
  return {
    ...foe,
    baseHp: foe.hp,
    baseAtk: foe.atk,
    hp,
    maxHp: hp,
    atk: Math.max(1, Math.round((foe.atk || 8) * atkMul)),
  };
}

export function createFight(state, foe, opts = {}) {
  const l = life.ensure(state);
  const scaled = scaleFoe(state, foe);
  const maxHp = vitals.hpMax(state);
  const hp = clamp(Math.round(vitals.hpOf(state)), 1, maxHp);
  l.hp = hp;
  const fight = {
    foe: {
      ...scaled,
      hp: scaled.hp,
      maxHp: scaled.maxHp,
      status: { poison: 0, burn: 0, weak: 0, stun: 0, guard: 0, bleed: 0 },
    },
    my: {
      hp,
      maxHp,
      atk: playerAtkOf(state),
      status: { poison: 0, burn: 0, weak: 0, stun: 0, guard: 0, bleed: 0 },
    },
    turn: 1,
    over: false,
    result: null,
    guard: 0,
    dodge: 0,
    power: 0,
    skills: skillsFor(state),
    cooldowns: {},
    foeCd: {},
    boss: !!scaled.boss,
    elite: !!scaled.elite,
    enraged: false,
    rng: opts.rng || Math.random,
    log: [],
    reward: null,
    powerOf: powerOf(state),
    healMul: craft.hasPath(state, 'dan') ? 1.25 : 1,
    statusMul: craft.hasPath(state, 'fu') ? 1.2 : 1,
  };
  fight.foePower = Math.round(24 + (scaled.danger || 0) * 60 + (scaled.elite ? 6 : 0) + (scaled.boss ? 14 : 0));
  // 阵修：开场脚下就有一座半成的阵
  if (craft.hasPath(state, 'zhen')) fight.guard = guardPoints(1);
  return fight;
}

export function fleeChance(fight) {
  if (!fight || fight.boss) return 0;
  const base = 0.45 + (fight.powerOf - fight.foePower) / 80 - (fight.elite ? 0.15 : 0);
  return Math.round(clamp(base, 0.2, 0.9) * 100);
}

export function myDodge(state) {
  const sp = state.spirit || {};
  return 0.04 + (sp.element === 'water' ? 0.05 : 0) + (sp.purity || 0) * 0.0008;
}

/* ------------------------------ 事件 ------------------------------ */
const say = (events, text, tone = '') => events.push({ t: 'log', text, tone });
const push = (events, e) => events.push(e);

function syncMe(fight, state) {
  fight.my.hp = Math.round(life.ensure(state).hp || 0);
}

function winFight(fight, state) {
  if (fight.over) return;
  fight.over = true;
  fight.result = 'win';
  fight.reward = rewardOf(state, fight.foe, fight.rng);
}

function loseFight(fight) {
  if (fight.over) return;
  fight.over = true;
  fight.result = 'lose';
}

function damageFoe(fight, events, n, opts = {}) {
  if (fight.foe.hp <= 0) return 0;
  let dmg = Math.max(1, Math.round(n));
  if (fight.foe.status.guard > 0 && !opts.ignoreGuard) {
    const grd = absorbGuard(fight.foe.status.guard, dmg);
    fight.foe.status.guard = grd.guard;
    if (grd.absorb > 0) say(events, `它身上的护体挡了 ${grd.absorb}。`, 'dim');
    dmg = grd.left;
  }
  if (dmg <= 0) return 0;
  fight.foe.hp = Math.max(0, fight.foe.hp - dmg);
  push(events, {
    t: 'dmg', who: 'foe', n: dmg, crit: !!opts.crit, kind: opts.kind || 'hit',
    text: opts.text || `它的气血 −${dmg}。`,
  });
  if (fight.foe.hp <= 0) winFight(fight, null);
  return dmg;
}

function damageMe(fight, state, events, n, opts = {}) {
  if (fight.over) return 0;
  if (fight.dodge > 0) {
    fight.dodge -= 1;
    push(events, { t: 'miss', who: 'me', text: '你侧身让开了。' });
    return 0;
  }
  if (chance(fight.rng, opts.passiveDodge || 0)) {
    push(events, { t: 'miss', who: 'me', text: '它的这一下落了空。' });
    return 0;
  }
  let dmg = Math.max(1, Math.round(n));
  const grd = absorbGuard(fight.guard, dmg);
  fight.guard = grd.guard;
  if (grd.absorb > 0) say(events, `护体替你挡了 ${grd.absorb}。`, 'dim');
  dmg = grd.left;
  if (dmg <= 0) {
    push(events, { t: 'guard', who: 'me', n: grd.absorb, text: '护体把这一下全接住了。' });
    return 0;
  }
  const out = vitals.hurt(state, dmg, opts.reason || '秘境斗法');
  syncMe(fight, state);
  push(events, {
    t: 'dmg', who: 'me', n: out.dmg, crit: !!opts.crit,
    text: opts.text || `你挨了一下，气血 −${out.dmg}。`,
  });
  if (fight.my.hp <= 0) loseFight(fight);
  return out.dmg;
}

function healMe(fight, state, events, n, text) {
  const real = vitals.heal(state, Math.max(0, Math.round(n * fight.healMul)));
  syncMe(fight, state);
  if (real > 0) push(events, { t: 'heal', who: 'me', n: real, text: text || `气血 +${real}。` });
  return real;
}

function healFoe(fight, events, n) {
  const before = fight.foe.hp;
  fight.foe.hp = Math.min(fight.foe.maxHp, fight.foe.hp + Math.max(0, Math.round(n)));
  const real = Math.round(fight.foe.hp - before);
  if (real > 0) push(events, { t: 'heal', who: 'foe', n: real, text: `它的伤合了一点。` });
  return real;
}

function statusFoe(fight, events, key, n) {
  if (!n) return;
  fight.foe.status[key] = Math.max(fight.foe.status[key] || 0, n);
  const name = { poison: '毒', burn: '火', weak: '虚', stun: '镇', bleed: '血', guard: '护' }[key] || key;
  push(events, { t: 'status', who: 'foe', key, n, text: `它沾上了${name}。` });
}

function statusMe(fight, events, key, n) {
  if (!n) return;
  fight.my.status[key] = Math.max(fight.my.status[key] || 0, n);
  const name = { poison: '毒', burn: '火', weak: '虚', stun: '镇', bleed: '血', guard: '护' }[key] || key;
  push(events, { t: 'status', who: 'me', key, n, text: `你沾上了${name}。` });
}

function playerDamage(fight, state, mul, opts = {}) {
  let dmg = fight.my.atk * (mul || 1) * rnd(fight.rng, 0.9, 1.1);
  if (fight.my.status.weak > 0) dmg *= 0.75;
  if (fight.power > 0 && !opts.noPower) {
    dmg *= 1.7;
    fight.power = 0;
  }
  if (opts.execute && fight.foe.hp / Math.max(1, fight.foe.maxHp) < 0.4) dmg *= 1.5;
  const el = (state.spirit && state.spirit.element) || 'earth';
  if (el === 'fire') dmg *= 1.08;
  if (el === 'metal') dmg *= 1.04;
  const critChance = CRIT_RATE + (((state.spirit && state.spirit.purity) || 0) * 0.0012) + (el === 'metal' ? 0.05 : 0);
  const crit = rollCritWith(fight.rng, critChance);
  return { dmg: applyCrit(Math.max(1, Math.round(dmg)), crit), crit };
}

function foeDamage(fight, state, skill) {
  let dmg = fight.foe.atk * (skill.dmg || 1) * rnd(fight.rng, 0.9, 1.1);
  if (fight.foe.status.weak > 0) dmg *= 0.72;
  const critChance = CRIT_RATE + (fight.elite ? 0.04 : 0) + (fight.boss ? 0.04 : 0);
  const crit = rollCritWith(fight.rng, critChance);
  return { dmg: applyCrit(Math.max(1, Math.round(dmg)), crit), crit };
}

function tickFoe(fight, state, events) {
  const st = fight.foe.status;
  let dmg = 0;
  if (st.poison > 0) dmg += Math.max(2, Math.round(fight.foe.maxHp * 0.035)) * st.poison;
  if (st.burn > 0) dmg += Math.max(2, Math.round(fight.foe.maxHp * 0.045)) * st.burn;
  if (st.bleed > 0) dmg += Math.max(2, Math.round(fight.foe.maxHp * 0.03)) * st.bleed;
  if (dmg > 0) {
    dmg = Math.round(dmg * fight.statusMul);
    damageFoe(fight, events, dmg, {
      kind: 'status', ignoreGuard: true,
      text: `毒火在它身上烧，气血 −${dmg}。`,
    });
  }
  if (st.poison > 0) st.poison -= 1;
  if (st.burn > 0) st.burn -= 1;
  if (st.bleed > 0) st.bleed -= 1;
  // 护体是点数池，和回合制/浮层一样挡满才散，不按回合衰减。
  if (fight.foe.hp <= 0) winFight(fight, state);
}

function tickMe(fight, state, events) {
  const st = fight.my.status;
  let dmg = 0;
  if (st.poison > 0) dmg += Math.max(2, Math.round(fight.my.maxHp * 0.03)) * st.poison;
  if (st.burn > 0) dmg += Math.max(2, Math.round(fight.my.maxHp * 0.04)) * st.burn;
  if (st.bleed > 0) dmg += Math.max(2, Math.round(fight.my.maxHp * 0.025)) * st.bleed;
  if (dmg > 0) {
    dmg = Math.round(dmg * 0.9);
    const out = vitals.hurt(state, dmg, '秘境毒火');
    syncMe(fight, state);
    push(events, { t: 'dmg', who: 'me', n: out.dmg, kind: 'status', text: `毒火在你身上走，气血 −${out.dmg}。` });
    if (fight.my.hp <= 0) loseFight(fight);
  }
  if (st.poison > 0) st.poison -= 1;
  if (st.burn > 0) st.burn -= 1;
  if (st.bleed > 0) st.bleed -= 1;
}

/* ------------------------------ 玩家回合 ------------------------------ */

function useSkill(fight, state, events, index) {
  const skill = fight.skills[index];
  if (!skill) return { ok: false, why: '没有这一式。' };
  const cd = fight.cooldowns[skill.id] || 0;
  if (cd > 0) return { ok: false, why: `${skill.name}还在冷却（${cd}）。` };
  fight.cooldowns[skill.id] = skill.cd || 0;
  say(events, skill.line || `你使出了${skill.name}。`, 'skill');

  if (skill.selfHpCost) {
    const n = Math.max(1, Math.round(fight.my.maxHp * skill.selfHpCost));
    const out = vitals.hurt(state, n, '秘境焚血');
    syncMe(fight, state);
    push(events, { t: 'dmg', who: 'me', n: out.dmg, text: `烧的是自己的血，气血 −${out.dmg}。` });
    if (fight.my.hp <= 0) { loseFight(fight); return { ok: true }; }
  }
  if (skill.heal) healMe(fight, state, events, fight.my.maxHp * skill.heal, `气血 +${Math.round(fight.my.maxHp * skill.heal)}。`);
  if (skill.cleanse) {
    fight.my.status.poison = 0;
    fight.my.status.burn = 0;
    fight.my.status.bleed = 0;
    say(events, '毒火从伤口里退了出去。', 'good');
  }
  if (skill.guard) {
    const n = guardPoints(skill.guard);
    fight.guard += n;
    push(events, { t: 'guard', who: 'me', n, text: `护体 +${n}。` });
  }
  if (skill.dodge) {
    fight.dodge = Math.max(fight.dodge, skill.dodge);
    push(events, { t: 'guard', who: 'me', n: skill.dodge, text: `闪身 ${skill.dodge} 次。` });
  }
  if (skill.power) {
    fight.power = Math.max(fight.power, skill.power);
    push(events, { t: 'power', who: 'me', n: skill.power, text: '下一击会更重。' });
  }
  if (skill.dmg) {
    const hits = skill.hits || 1;
    for (let i = 0; i < hits; i += 1) {
      if (fight.foe.hp <= 0) break;
      if (!skill.ignoreGuard && chance(fight.rng, fight.foe.dodge || 0)) {
        push(events, { t: 'miss', who: 'foe', text: '它闪开了。' });
        continue;
      }
      const hit = playerDamage(fight, state, skill.dmg, { execute: skill.execute });
      damageFoe(fight, events, hit.dmg, {
        crit: hit.crit, kind: 'skill', ignoreGuard: skill.ignoreGuard,
        text: hit.crit ? `这一式正中，它的气血 −${hit.dmg}。` : `${skill.name}落在它身上，气血 −${hit.dmg}。`,
      });
    }
  }
  if (skill.poison) statusFoe(fight, events, 'poison', skill.poison);
  if (skill.burn) statusFoe(fight, events, 'burn', skill.burn);
  if (skill.bleed) statusFoe(fight, events, 'bleed', skill.bleed);
  if (skill.weak) statusFoe(fight, events, 'weak', skill.weak);
  if (skill.stun) statusFoe(fight, events, 'stun', skill.stun);
  if (fight.foe.hp <= 0) winFight(fight, state);
  return { ok: true };
}

function useBattleItem(fight, state, events, id) {
  const fx = BATTLE_ITEMS[id];
  if (!fx) return { ok: false, why: '这东西在斗法里用不上。' };
  if (!items.count(state, id)) return { ok: false, why: '身上没有。' };
  if (items.BY_ID[id]) items.take(state, id, 1);
  else life.takeItem(state, id, 1);
  say(events, fx.line || `你用掉了${fx.name}。`, 'item');
  if (fx.heal) healMe(fight, state, events, fight.my.maxHp * fx.heal);
  if (fx.guard) {
    const n = guardPoints(fx.guard);
    fight.guard += n;
    push(events, { t: 'guard', who: 'me', n, text: `护体 +${n}。` });
  }
  if (fx.dodge) {
    fight.dodge = Math.max(fight.dodge, fx.dodge);
    push(events, { t: 'guard', who: 'me', n: fx.dodge, text: `闪身 ${fx.dodge} 次。` });
  }
  if (fx.power) {
    fight.power = Math.max(fight.power, fx.power);
    push(events, { t: 'power', who: 'me', n: fx.power, text: '下一击会更重。' });
  }
  if (fx.dmg) {
    const hit = playerDamage(fight, state, fx.dmg, { noPower: true });
    damageFoe(fight, events, hit.dmg, { crit: hit.crit, kind: 'item', text: `符火烧在它身上，气血 −${hit.dmg}。` });
  }
  if (fx.burn) statusFoe(fight, events, 'burn', fx.burn);
  if (fx.poison) statusFoe(fight, events, 'poison', fx.poison);
  if (fx.weak) statusFoe(fight, events, 'weak', fx.weak);
  if (fx.stun) statusFoe(fight, events, 'stun', fx.stun);
  if (fx.selfHurt) {
    const n = Math.max(1, Math.round(fight.my.maxHp * fx.selfHurt));
    const out = vitals.hurt(state, n, '秘境丹力反噬');
    syncMe(fight, state);
    push(events, { t: 'dmg', who: 'me', n: out.dmg, text: `丹力反噬，气血 −${out.dmg}。` });
    if (fight.my.hp <= 0) loseFight(fight);
  }
  if (fx.karma) {
    const l = life.ensure(state);
    l.karma = (l.karma || 0) + fx.karma;
    say(events, '符上沾了一点不干净的东西。', 'bad');
  }
  if (fight.foe.hp <= 0) winFight(fight, state);
  return { ok: true };
}

export function playerAct(fight, state, action, rng) {
  const events = [];
  if (!fight || fight.over) return { ok: false, events, over: true, result: fight && fight.result, why: '已经结束了。' };
  if (rng) fight.rng = rng;
  if (fight.my.status.stun > 0) {
    fight.my.status.stun -= 1;
    say(events, '你被镇住了，这一息动不了。', 'bad');
    tickFoe(fight, state, events);
    return { ok: true, events, over: fight.over, result: fight.result };
  }

  let accepted = false;
  if (action.kind === 'attack') {
    if (chance(fight.rng, fight.foe.dodge || 0)) {
      push(events, { t: 'miss', who: 'foe', text: '它闪开了你的剑。' });
      accepted = true;
    } else {
      const hit = playerDamage(fight, state, 1);
      damageFoe(fight, events, hit.dmg, {
        crit: hit.crit, kind: 'attack',
        text: hit.crit ? `一剑正中，它的气血 −${hit.dmg}。` : `你一剑削去它 ${hit.dmg} 点气血。`,
      });
      accepted = true;
    }
  } else if (action.kind === 'skill') {
    const r = useSkill(fight, state, events, action.index);
    accepted = !!r.ok;
    if (!r.ok) return { ok: false, events, over: fight.over, result: fight.result, why: r.why };
  } else if (action.kind === 'item') {
    const r = useBattleItem(fight, state, events, action.id);
    accepted = !!r.ok;
    if (!r.ok) return { ok: false, events, over: fight.over, result: fight.result, why: r.why };
  } else if (action.kind === 'guard') {
    const n = guardPoints(1);
    fight.guard += n;
    const healed = healMe(fight, state, events, fight.my.maxHp * 0.04);
    push(events, { t: 'guard', who: 'me', n, text: `你收剑护住心口，护体 +${n}。` });
    say(events, healed > 0 ? '你稳住呼吸，等它先动。' : '你稳住呼吸。', 'dim');
    accepted = true;
  } else if (action.kind === 'flee') {
    if (fight.boss) {
      return { ok: false, events, over: false, why: '内殿没有门。' };
    }
    const p = fleeChance(fight) / 100;
    if (chance(fight.rng, p)) {
      fight.over = true;
      fight.result = 'flee';
      say(events, '你退进黑暗里。它没有追。', 'good');
      push(events, { t: 'flee' });
      return { ok: true, events, over: true, result: 'flee' };
    }
    say(events, '你退了一步，它先追上来。', 'bad');
    accepted = true;
  }

  if (!accepted) return { ok: false, events, over: fight.over, result: fight.result };
  if (!fight.over) tickFoe(fight, state, events);
  if (fight.my.status.weak > 0) fight.my.status.weak -= 1;
  return { ok: true, events, over: fight.over, result: fight.result };
}

/* ------------------------------ 对面回合 ------------------------------ */

function chooseFoeSkill(fight) {
  const list = (fight.foe.skills || []).filter((s) => !(fight.foeCd[s.name] > 0));
  if (!list.length) return null;
  if (fight.foe.hp / Math.max(1, fight.foe.maxHp) <= 0.35) {
    const heal = list.find((s) => s.heal);
    if (heal) return heal;
  }
  const total = list.reduce((a, s) => a + (s.weight || 1), 0);
  let r = fight.rng() * total;
  for (const s of list) {
    r -= s.weight || 1;
    if (r <= 0) return s;
  }
  return list[list.length - 1];
}

export function enemyAct(fight, state, rng) {
  const events = [];
  if (!fight || fight.over) return { ok: false, events, over: true, result: fight && fight.result };
  if (rng) fight.rng = rng;

  if (fight.boss && !fight.enraged && fight.foe.hp / Math.max(1, fight.foe.maxHp) <= 0.5) {
    fight.enraged = true;
    fight.foe.atk = Math.round(fight.foe.atk * 1.2);
    say(events, '它忽然笑了一声。内殿的墙开始渗水。', 'bad');
    push(events, { t: 'enrage' });
  }

  if (fight.foe.status.stun > 0) {
    fight.foe.status.stun -= 1;
    say(events, '它被镇住了，动不了。', 'good');
  } else {
    const skill = chooseFoeSkill(fight);
    if (skill) {
      fight.foeCd[skill.name] = skill.cd || 0;
      if (skill.line) say(events, skill.line, 'bad');
      if (skill.heal) healFoe(fight, events, fight.foe.maxHp * skill.heal);
      if (skill.guard) {
        const n = guardPoints(skill.guard);
        fight.foe.status.guard += n;
        push(events, { t: 'guard', who: 'foe', n, text: `它收住了架势，护体 +${n}。` });
      }
      if (skill.dmg) {
        const hit = foeDamage(fight, state, skill);
        damageMe(fight, state, events, hit.dmg, {
          crit: hit.crit,
          reason: `秘境·${skill.name}`,
          passiveDodge: myDodge(state),
          text: hit.crit ? `${skill.name}正中，你气血 −${hit.dmg}。` : `${skill.name}打在你身上，气血 −${hit.dmg}。`,
        });
      }
      if (skill.poison) statusMe(fight, events, 'poison', skill.poison);
      if (skill.burn) statusMe(fight, events, 'burn', skill.burn);
      if (skill.bleed) statusMe(fight, events, 'bleed', skill.bleed);
      if (skill.weak) statusMe(fight, events, 'weak', skill.weak);
      if (skill.stun) statusMe(fight, events, 'stun', skill.stun);
    } else {
      const hit = foeDamage(fight, state, { dmg: 1 });
      damageMe(fight, state, events, hit.dmg, {
        crit: hit.crit,
        reason: '秘境·扑击',
        passiveDodge: myDodge(state),
        text: hit.crit ? `它扑上来，正撞在你胸口，气血 −${hit.dmg}。` : `它扑上来，你气血 −${hit.dmg}。`,
      });
    }
  }

  if (!fight.over) {
    tickMe(fight, state, events);
    if (fight.foe.status.weak > 0) fight.foe.status.weak -= 1;
    for (const k of Object.keys(fight.cooldowns)) fight.cooldowns[k] = Math.max(0, fight.cooldowns[k] - 1);
    for (const k of Object.keys(fight.foeCd)) fight.foeCd[k] = Math.max(0, fight.foeCd[k] - 1);
    fight.turn += 1;
  }
  return { ok: true, events, over: fight.over, result: fight.result };
}

/* ------------------------------ 界面 ------------------------------ */
let styleReady = false;

function ensureStyle() {
  if (styleReady || typeof document === 'undefined') return;
  styleReady = true;
  const style = document.createElement('style');
  style.id = 'rb-style';
  style.textContent = `
    #rb { position: fixed; inset: 0; z-index: 80; overflow: hidden; color: var(--ink, #d9d3c6); font-family: var(--sans, sans-serif); display: flex; flex-direction: column; background: #05070b; animation: rbIn .28s ease both; }
    @keyframes rbIn { from { opacity: 0; transform: scale(1.02); } to { opacity: 1; transform: none; } }
    body.in-realm-battle { overscroll-behavior: none; }
    .rb-bg { position: absolute; inset: -5%; background: url('./assets/pano/realm.jpg') center/cover no-repeat; filter: blur(7px) brightness(.24) saturate(.7); transform: scale(1.06); }
    .rb-bg::after { content: ""; position: absolute; inset: 0; background: radial-gradient(ellipse at 52% 38%, rgba(232,201,138,.13), transparent 52%), linear-gradient(180deg, rgba(4,6,10,.52), rgba(4,6,10,.92)); }
    .rb-fog { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse at 20% 70%, rgba(120,150,170,.10), transparent 45%), radial-gradient(ellipse at 80% 30%, rgba(180,120,90,.08), transparent 45%); animation: rbFog 9s ease-in-out infinite alternate; }
    @keyframes rbFog { from { opacity: .55; transform: translate3d(-1%, 0, 0) scale(1.02); } to { opacity: .9; transform: translate3d(1%, -1%, 0) scale(1.04); } }
    .rb-top { position: relative; z-index: 2; display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 16px 4vw 4px; font-size: 11px; letter-spacing: .18em; color: rgba(217,211,198,.5); }
    .rb-top b { color: var(--gold-hi, #f7e3b6); font-weight: 500; }
    .rb-title { font-family: var(--serif, serif); font-size: 13px; letter-spacing: .32em; color: rgba(232,201,138,.7); }
    .rb-round { min-width: 86px; }
    .rb-arena { position: relative; z-index: 2; flex: 1; min-height: 0; display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; padding: 0 6vw 10px; }
    .rb-side { position: relative; width: 38%; max-width: 380px; display: flex; flex-direction: column; gap: 7px; }
    .rb-side.foe { align-items: flex-end; text-align: right; }
    .rb-side.me { align-items: flex-start; }
    .rb-name { display: flex; flex-direction: column; gap: 2px; }
    .rb-name b { font-family: var(--serif, serif); font-size: 19px; font-weight: 400; letter-spacing: .14em; color: #f2e4c2; text-shadow: 0 2px 12px #000; }
    .rb-name span { font-size: 10.5px; letter-spacing: .18em; color: rgba(217,211,198,.5); }
    .rb-hp { width: 100%; height: 9px; border: 1px solid rgba(232,201,138,.2); background: rgba(0,0,0,.45); position: relative; overflow: hidden; }
    .rb-hp i { display: block; height: 100%; width: 100%; background: linear-gradient(90deg, #8fd0a8, #e8c98a); transition: width .32s cubic-bezier(.2,.8,.2,1); box-shadow: 0 0 14px rgba(143,208,168,.35); }
    .rb-side.foe .rb-hp i { background: linear-gradient(90deg, #d9736a, #8a3d3a); box-shadow: 0 0 14px rgba(217,115,106,.3); }
    .rb-hp span { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 9px; font-weight: 600; letter-spacing: .08em; color: #f6f1e4; text-shadow: 0 1px 2px #000, 0 0 4px rgba(0,0,0,.9); }
    .rb-status { min-height: 17px; display: flex; flex-wrap: wrap; gap: 4px; }
    .rb-side.foe .rb-status { justify-content: flex-end; }
    .rb-status i { font-style: normal; font-size: 9px; line-height: 15px; padding: 0 5px; border: 1px solid rgba(232,201,138,.25); border-radius: 2px; color: rgba(232,201,138,.8); background: rgba(0,0,0,.35); }
    .rb-status i.poison { color: #9fcf8f; border-color: rgba(159,207,143,.4); }
    .rb-status i.burn, .rb-status i.bleed { color: #e09a7a; border-color: rgba(224,154,122,.4); }
    .rb-status i.weak, .rb-status i.stun { color: #b6a8d8; border-color: rgba(182,168,216,.4); }
    .rb-status i.guard { color: #8fc4e8; border-color: rgba(143,196,232,.4); }
    .rb-arena::before { content: ""; position: absolute; left: -8%; right: -8%; bottom: -4%; height: 48%; background: radial-gradient(ellipse at 50% 100%, rgba(232,201,138,.075), transparent 62%); pointer-events: none; }
    .rb-arena::after { content: ""; position: absolute; left: 7%; right: 7%; bottom: 4px; height: 1px; background: linear-gradient(90deg, transparent, rgba(232,201,138,.2) 18%, rgba(232,201,138,.2) 82%, transparent); pointer-events: none; }
    .rb-avatar-slot { position: relative; height: min(32vh, 285px); display: flex; align-items: flex-end; justify-content: center; }
    .rb-avatar-slot::after { content: ""; position: absolute; bottom: -2px; width: 88%; height: 15px; border-radius: 50%; background: radial-gradient(ellipse, rgba(0,0,0,.85), transparent 70%); filter: blur(3px); }
    .rb-avatar-slot canvas, .rb-avatar-slot img { position: relative; z-index: 1; height: 100%; width: auto; max-width: 100%; object-fit: contain; image-rendering: auto; filter: drop-shadow(0 14px 18px rgba(0,0,0,.7)) drop-shadow(0 0 22px rgba(232,201,138,.22)); animation: rbBreathe 4.6s ease-in-out infinite; }
    @keyframes rbBreathe { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
    .rb-foe-art { position: relative; height: min(46vh, 435px); width: 100%; display: flex; align-items: flex-end; justify-content: flex-end; }
    .rb-foe-art::after { content: ""; position: absolute; right: 3%; bottom: -3px; width: 74%; height: 18px; border-radius: 50%; background: radial-gradient(ellipse, rgba(0,0,0,.8), transparent 70%); filter: blur(4px); }
    .rb-foe-art img { position: relative; z-index: 1; max-height: 100%; max-width: 100%; object-fit: contain; filter: drop-shadow(0 18px 22px rgba(0,0,0,.8)) drop-shadow(0 0 26px rgba(217,115,106,.12)); animation: rbFoeIdle 5.4s ease-in-out infinite; }
    @keyframes rbFoeIdle { 0%,100% { transform: translateY(0) scale(1); } 50% { transform: translateY(-7px) scale(1.004); } }
    .rb-shadow-fig { position: relative; width: min(26vh, 250px); height: min(38vh, 360px); align-self: flex-end; background: radial-gradient(ellipse at 50% 34%, #1a1b22 0, #0a0b10 42%, #030408 78%); border-radius: 48% 48% 34% 34% / 60% 60% 40% 40%; box-shadow: inset 0 0 70px #000, 0 0 70px rgba(217,115,106,.14); animation: rbShadow 3.4s ease-in-out infinite; }
    .rb-shadow-fig::before, .rb-shadow-fig::after { content: ""; position: absolute; top: 36%; width: 9%; height: 4px; border-radius: 50%; background: #d9736a; box-shadow: 0 0 12px rgba(217,115,106,.9), 0 0 30px rgba(217,115,106,.5); animation: rbEye 2.8s ease-in-out infinite; }
    .rb-shadow-fig::before { left: 34%; }
    .rb-shadow-fig::after { right: 34%; animation-delay: .14s; }
    @keyframes rbShadow { 0%,100% { transform: translateY(0) scale(1); filter: blur(0); } 50% { transform: translateY(-4px) scale(1.012); filter: blur(.3px); } }
    @keyframes rbEye { 0%, 88%, 100% { opacity: .9; } 90% { opacity: .1; } 92% { opacity: .9; } }
    .rb-feed { position: relative; z-index: 2; width: min(900px, calc(100vw - 48px)); margin: 0 auto 8px; min-height: 44px; max-height: 70px; overflow: hidden; display: flex; flex-direction: column; justify-content: flex-end; gap: 2px; font-size: 11.5px; line-height: 1.55; color: rgba(217,211,198,.58); text-align: center; }
    .rb-line { animation: rbLine .2s ease both; }
    .rb-line.good { color: #9fd8b8; }
    .rb-line.bad { color: #e09a8a; }
    .rb-line.dim { color: rgba(217,211,198,.4); }
    .rb-line.skill { color: #e8c98a; }
    .rb-line.item { color: #b6c8e0; }
    @keyframes rbLine { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
    .rb-controls { position: relative; z-index: 3; padding: 8px 4vw 20px; background: linear-gradient(180deg, transparent, rgba(4,6,10,.9) 26%); }
    .rb-actions { width: min(980px, 100%); margin: 0 auto; display: grid; grid-template-columns: repeat(auto-fit, minmax(96px, 1fr)); gap: 7px; }
    .rb-act { position: relative; min-height: 52px; padding: 8px 10px; text-align: left; border: 1px solid rgba(232,201,138,.22); border-radius: 2px; background: linear-gradient(160deg, rgba(28,31,40,.92), rgba(10,12,18,.94)); color: var(--ink, #d9d3c6); cursor: pointer; transition: border-color .16s ease, background .16s ease, transform .12s ease; }
    .rb-act:hover:not(:disabled) { border-color: rgba(232,201,138,.66); background: linear-gradient(160deg, rgba(52,47,38,.96), rgba(16,17,22,.96)); transform: translateY(-1px); }
    .rb-act:active:not(:disabled) { transform: translateY(0); }
    .rb-act:disabled { opacity: .34; cursor: not-allowed; }
    .rb-key { position: absolute; top: 4px; right: 6px; font-style: normal; font-size: 8px; line-height: 1; letter-spacing: .06em; color: rgba(232,201,138,.34); }
    .rb-act b { display: block; padding-right: 12px; font-family: var(--serif, serif); font-size: 15px; font-weight: 400; letter-spacing: .12em; color: #f2e4c2; }
    .rb-act span { display: block; margin-top: 2px; font-size: 9.5px; line-height: 1.35; color: rgba(217,211,198,.45); }
    .rb-act.attack { border-color: rgba(232,201,138,.42); }
    .rb-act.flee { border-color: rgba(143,196,232,.2); }
    .rb-act.flee b { color: #a8c7dc; }
    .rb-items { position: fixed; z-index: 5; left: 50%; bottom: 92px; transform: translateX(-50%); width: min(680px, calc(100vw - 32px)); max-height: 54vh; overflow-y: auto; padding: 16px; border: 1px solid rgba(232,201,138,.28); background: linear-gradient(180deg, rgba(18,21,29,.98), rgba(8,10,16,.99)); box-shadow: 0 -20px 70px rgba(0,0,0,.8); }
    .rb-items[hidden], .rb-result[hidden] { display: none; }
    .rb-items h4 { margin: 0 0 12px; font-family: var(--serif, serif); font-weight: 400; font-size: 15px; letter-spacing: .2em; color: var(--gold-hi, #f7e3b6); }
    .rb-item { width: 100%; display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding: 9px 10px; border: 1px solid rgba(232,201,138,.12); background: rgba(255,255,255,.015); color: var(--ink, #d9d3c6); cursor: pointer; text-align: left; margin-bottom: 6px; }
    .rb-item:hover { border-color: rgba(232,201,138,.45); background: rgba(232,201,138,.06); }
    .rb-item b { font-weight: 500; color: #e8d8b4; }
    .rb-item span { font-size: 10px; color: rgba(217,211,198,.42); }
    .rb-empty { padding: 12px 0 18px; text-align: center; color: rgba(217,211,198,.4); font-size: 12px; }
    .rb-back { width: 100%; padding: 8px; border: 1px solid rgba(232,201,138,.18); background: transparent; color: rgba(217,211,198,.6); cursor: pointer; }
    .rb-result { position: absolute; inset: 0; z-index: 8; display: flex; align-items: center; justify-content: center; background: rgba(3,4,8,.74); backdrop-filter: blur(4px); animation: rbIn .3s ease both; }
    .rb-result-card { width: min(440px, calc(100vw - 40px)); padding: 30px 26px 24px; text-align: center; border: 1px solid rgba(232,201,138,.28); background: linear-gradient(180deg, rgba(20,23,31,.98), rgba(8,10,15,.99)); box-shadow: 0 30px 90px rgba(0,0,0,.8); }
    .rb-stamp { width: 74px; height: 74px; margin: 0 auto 14px; display: flex; align-items: center; justify-content: center; border: 2px solid currentColor; border-radius: 50%; font-family: var(--serif, serif); font-size: 38px; transform: rotate(-6deg); }
    .rb-stamp.win { color: #8fd0a8; box-shadow: 0 0 30px rgba(143,208,168,.25), inset 0 0 18px rgba(143,208,168,.12); }
    .rb-stamp.lose { color: #d9736a; box-shadow: 0 0 30px rgba(217,115,106,.25), inset 0 0 18px rgba(217,115,106,.12); }
    .rb-stamp.flee { color: #8ab6d9; box-shadow: 0 0 30px rgba(138,182,217,.25), inset 0 0 18px rgba(138,182,217,.12); }
    .rb-result-card h3 { margin: 0 0 6px; font-family: var(--serif, serif); font-weight: 400; font-size: 21px; letter-spacing: .16em; color: var(--gold-hi, #f7e3b6); }
    .rb-result-card p { margin: 0 0 16px; font-size: 12.5px; line-height: 1.8; color: rgba(217,211,198,.58); }
    .rb-loot { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; margin-bottom: 18px; }
    .rb-loot span { padding: 3px 8px; border: 1px solid rgba(232,201,138,.18); font-size: 10.5px; color: rgba(232,201,138,.78); }
    .rb-result-card button { min-width: 140px; padding: 10px 18px; border: 1px solid rgba(232,201,138,.4); background: rgba(232,201,138,.08); color: var(--gold-hi, #f7e3b6); font-family: var(--serif, serif); letter-spacing: .2em; cursor: pointer; }
    .rb-result-card button:hover { background: rgba(232,201,138,.16); }
    .rb-float { position: absolute; z-index: 4; pointer-events: none; font-family: var(--serif, serif); font-size: 23px; font-weight: 600; color: #f0b48a; text-shadow: 0 2px 10px #000, 0 0 18px rgba(217,115,106,.4); animation: rbFloat 1s ease-out both; }
    .rb-float.heal { color: #9fd8b8; text-shadow: 0 2px 10px #000, 0 0 18px rgba(143,208,168,.4); }
    .rb-float.crit { font-size: 30px; color: #f7d38a; }
    .rb-float.miss { font-size: 15px; color: rgba(217,211,198,.7); letter-spacing: .1em; }
    @keyframes rbFloat { 0% { opacity: 0; transform: translate(-50%, 8px) scale(.9); } 18% { opacity: 1; } 100% { opacity: 0; transform: translate(-50%, -42px) scale(1.05); } }
    .rb-slash { position: absolute; z-index: 3; left: 50%; top: 38%; width: 46vw; height: 2px; transform: translate(-50%, -50%) rotate(-18deg); background: linear-gradient(90deg, transparent, #fff2cf, transparent); box-shadow: 0 0 18px rgba(255,242,207,.8); animation: rbSlash .5s ease-out both; pointer-events: none; }
    @keyframes rbSlash { 0% { opacity: 0; transform: translate(-50%, -50%) rotate(-18deg) scaleX(.2); } 30% { opacity: 1; } 100% { opacity: 0; transform: translate(-50%, -50%) rotate(-18deg) scaleX(1.3); } }
    #rb.rb-shake .rb-arena { animation: rbShake .32s ease; }
    @keyframes rbShake { 0%,100% { transform: translate(0,0); } 20% { transform: translate(-7px,3px); } 40% { transform: translate(6px,-3px); } 60% { transform: translate(-4px,2px); } 80% { transform: translate(3px,-1px); } }
    #rb.rb-hurt::after { content: ""; position: absolute; inset: 0; z-index: 1; pointer-events: none; background: radial-gradient(ellipse at 50% 55%, transparent 35%, rgba(180,40,30,.3)); animation: rbHurt .45s ease-out both; }
    @keyframes rbHurt { 0% { opacity: 0; } 30% { opacity: 1; } 100% { opacity: 0; } }
    .rb-side.me.rb-lunge { animation: rbLunge .36s ease; }
    .rb-side.foe.rb-lunge { animation: rbLungeFoe .36s ease; }
    @keyframes rbLunge { 0%,100% { transform: translateX(0); } 35% { transform: translateX(22px) translateY(-4px); } }
    @keyframes rbLungeFoe { 0%,100% { transform: translateX(0); } 35% { transform: translateX(-22px) translateY(-4px); } }
    @media (max-width: 720px) {
      .rb-arena { padding: 0 12px 6px; gap: 4px; }
      .rb-side { width: 47%; }
      .rb-name b { font-size: 15px; }
      .rb-name span { font-size: 9px; }
      .rb-avatar-slot { height: 20vh; }
      .rb-foe-art { height: 32vh; }
      .rb-shadow-fig { width: 22vh; height: 30vh; }
      .rb-feed { font-size: 10.5px; max-height: 54px; }
      .rb-controls { padding: 6px 10px 12px; }
      .rb-actions { grid-template-columns: repeat(3, 1fr); gap: 5px; }
      .rb-act { min-height: 46px; padding: 6px 7px; }
      .rb-act.flee { grid-column: 1 / -1; min-height: 38px; }
      .rb-act b { font-size: 13px; }
      .rb-act span { font-size: 8.5px; }
      .rb-top { font-size: 10px; padding: 10px 12px 2px; }
      .rb-title { display: none; }
    }
  `;
  document.head.appendChild(style);
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function floatText(el, who, text, cls = '') {
  const host = el.querySelector(who === 'foe' ? '.rb-side.foe' : '.rb-side.me');
  if (!host) return;
  const span = document.createElement('span');
  span.className = `rb-float ${cls}`;
  span.textContent = text;
  const top = 22 + Math.random() * 18;
  span.style.left = `${38 + Math.random() * 24}%`;
  span.style.top = `${top}%`;
  host.appendChild(span);
  setTimeout(() => span.remove(), 1000);
}

function shake(el, cls) {
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), 360);
}

function slash(el) {
  const s = document.createElement('div');
  s.className = 'rb-slash';
  el.querySelector('.rb-arena').appendChild(s);
  setTimeout(() => s.remove(), 540);
}

function statusChips(st, extra = {}) {
  const map = { poison: '毒', burn: '火', bleed: '血', weak: '虚', stun: '镇', guard: '护' };
  const bits = [];
  for (const [k, name] of Object.entries(map)) {
    const n = st[k] || 0;
    if (n > 0) bits.push(`<i class="${k}">${name}${n > 1 ? n : ''}</i>`);
  }
  if (extra.guard > 0) bits.push(`<i class="guard">护${extra.guard}</i>`);
  if (extra.dodge > 0) bits.push(`<i class="guard">闪${extra.dodge}</i>`);
  if (extra.power > 0) bits.push(`<i class="weak">势${extra.power}</i>`);
  return bits.join('');
}

/**
 * 打开一场斗法。
 * @returns {Promise<{result:'win'|'lose'|'flee', rewards?:object, fight:object}>}
 */
export function openBattle({ state, foe, mySub }) {
  ensureStyle();
  const fight = createFight(state, foe);
  const l = life.ensure(state);
  const meName = l.name || '无名';
  const meSub = mySub || life.rankOf(state).name;
  const el = document.createElement('div');
  el.id = 'rb';
  el.innerHTML = `
    <div class="rb-bg"></div>
    <div class="rb-fog"></div>
    <div class="rb-top">
      <div class="rb-round">第 <b data-rb-round>1</b> 回合</div>
      <div class="rb-title">秘境 · 斗法</div>
      <div class="rb-top-right">${foe.boss ? '内殿' : foe.elite ? '煞' : '野'}</div>
    </div>
    <div class="rb-arena">
      <div class="rb-side me">
        <div class="rb-avatar-slot"></div>
        <div class="rb-name"><b>${meName}</b><span>${meSub}</span></div>
        <div class="rb-hp"><i data-rb-my-hp></i><span data-rb-my-hp-text></span></div>
        <div class="rb-status" data-rb-status-me></div>
      </div>
      <div class="rb-side foe">
        <div class="rb-foe-art" data-rb-art></div>
        <div class="rb-name"><b>${foe.name || '拦路的东西'}</b><span>${foe.sub || (foe.elite ? '秘境 · 煞' : '秘境 · 野')}</span></div>
        <div class="rb-hp"><i data-rb-foe-hp></i><span data-rb-foe-hp-text></span></div>
        <div class="rb-status" data-rb-status-foe></div>
      </div>
    </div>
    <div class="rb-feed" data-rb-feed></div>
    <div class="rb-controls">
      <div class="rb-actions" data-rb-actions></div>
    </div>
    <div class="rb-items" data-rb-items hidden></div>
    <div class="rb-result" data-rb-result hidden></div>
  `;
  document.body.appendChild(el);
  document.body.classList.add('in-realm-battle');

  const slot = el.querySelector('.rb-avatar-slot');
  try {
    const hero = document.createElement('img');
    hero.src = './assets/hero/hero_idle_hd.png';
    hero.alt = '';
    slot.appendChild(hero);
  } catch {
    slot.innerHTML = '<div class="rb-shadow-fig"></div>';
  }

  const art = el.querySelector('[data-rb-art]');
  if (foe.art === 'shadow') {
    art.innerHTML = '<div class="rb-shadow-fig"></div>';
  } else {
    const img = document.createElement('img');
    img.alt = foe.name || '';
    art.appendChild(img);
    setCut(img, `./assets/beasts/${foe.art || 'beast_01.png'}`);
  }
  if (foe.art && foe.art !== 'shadow') preload([`./assets/beasts/${foe.art}`]);

  const feed = el.querySelector('[data-rb-feed]');
  const itemsPanel = el.querySelector('[data-rb-items]');
  const resultBox = el.querySelector('[data-rb-result]');
  const actions = el.querySelector('[data-rb-actions]');
  let busy = false;
  let settled = false;
  let resolveBattle = null;
  let itemsOpen = false;

  const promise = new Promise((resolve) => { resolveBattle = resolve; });

  const feedLine = (text, tone = '') => {
    if (!text) return;
    const d = document.createElement('div');
    d.className = `rb-line ${tone}`;
    d.textContent = text;
    feed.appendChild(d);
    while (feed.children.length > 6) feed.removeChild(feed.firstChild);
  };

  const paint = () => {
    const foePct = clamp((fight.foe.hp / Math.max(1, fight.foe.maxHp)) * 100, 0, 100);
    const myPct = clamp((fight.my.hp / Math.max(1, fight.my.maxHp)) * 100, 0, 100);
    const fh = el.querySelector('[data-rb-foe-hp]');
    const mh = el.querySelector('[data-rb-my-hp]');
    if (fh) fh.style.width = `${foePct}%`;
    if (mh) mh.style.width = `${myPct}%`;
    const ft = el.querySelector('[data-rb-foe-hp-text]');
    const mt = el.querySelector('[data-rb-my-hp-text]');
    if (ft) ft.textContent = `${Math.max(0, Math.round(fight.foe.hp))} / ${fight.foe.maxHp}`;
    if (mt) mt.textContent = `${Math.max(0, Math.round(fight.my.hp))} / ${fight.my.maxHp}`;
    const round = el.querySelector('[data-rb-round]');
    if (round) round.textContent = fight.turn;
    const sm = el.querySelector('[data-rb-status-me]');
    const sf = el.querySelector('[data-rb-status-foe]');
    if (sm) sm.innerHTML = statusChips(fight.my.status, { guard: fight.guard, dodge: fight.dodge, power: fight.power });
    if (sf) sf.innerHTML = statusChips(fight.foe.status, {});
    if (!fight.over) renderActions();
  };

  const renderActions = () => {
    if (fight.over) return;
    const fleetxt = fight.boss ? '走不掉' : `${fleeChance(fight)}%`;
    const itemCount = battleItemsFor(state).reduce((a, b) => a + b.n, 0);
    actions.innerHTML = `
      <button class="rb-act attack" data-rb-act="attack" ${busy ? 'disabled' : ''}><i class="rb-key">1</i><b>剑击</b><span>寻常一剑</span></button>
      ${fight.skills.map((s, i) => {
        const cd = fight.cooldowns[s.id] || 0;
        return `<button class="rb-act" data-rb-skill="${i}" ${cd > 0 || busy ? 'disabled' : ''}><i class="rb-key">${i + 2}</i><b>${s.name}</b><span>${cd > 0 ? `冷却 ${cd}` : (s.desc || '')}</span></button>`;
      }).join('')}
      <button class="rb-act" data-rb-act="guard" ${busy ? 'disabled' : ''}><i class="rb-key">Q</i><b>守势</b><span>挡下这一击，回一点气</span></button>
      <button class="rb-act" data-rb-open-items ${busy ? 'disabled' : ''}><i class="rb-key">E</i><b>囊中物</b><span>${itemCount ? `${itemCount} 件` : '空的'}</span></button>
      <button class="rb-act flee" data-rb-act="flee" ${fight.boss || busy ? 'disabled' : ''}><b>退走</b><span>${fleetxt}</span></button>
    `;
  };

  const renderItems = () => {
    const list = battleItemsFor(state);
    itemsPanel.hidden = false;
    itemsPanel.innerHTML = `<h4>囊中物</h4>` + (list.length
      ? list.map((it) => `<button class="rb-item" data-rb-item="${it.id}"><b>${it.name} ×${it.n}</b><span>${it.desc || ''}</span></button>`).join('')
      : '<div class="rb-empty">囊中无物。只剩这双手。</div>')
      + '<button class="rb-back" data-rb-back>收起来</button>';
    itemsOpen = true;
  };

  const closeItems = () => {
    itemsPanel.hidden = true;
    itemsOpen = false;
  };

  const renderEvents = (events) => {
    for (const e of events) {
      if (!e) continue;
      if (e.t === 'log') {
        feedLine(e.text, e.tone || '');
        continue;
      }
      if (e.t === 'dmg') {
        if (e.text) feedLine(e.text, e.who === 'me' ? 'bad' : 'good');
        if (e.who === 'foe') {
          floatText(el, 'foe', `−${e.n}${e.crit ? ' 暴' : ''}`, e.crit ? 'crit' : '');
          shake(el.querySelector('.rb-side.foe'), 'rb-lunge');
          slash(el);
          sfx(e.crit ? 'slash' : 'hit', true);
        } else {
          floatText(el, 'me', `−${e.n}`, '');
          shake(el, 'rb-shake');
          shake(el, 'rb-hurt');
          sfx('hurt');
        }
      } else if (e.t === 'heal') {
        if (e.text) feedLine(e.text, 'good');
        floatText(el, e.who === 'foe' ? 'foe' : 'me', `+${e.n}`, 'heal');
        sfx('good');
      } else if (e.t === 'miss') {
        if (e.text) feedLine(e.text, 'dim');
        floatText(el, e.who === 'foe' ? 'foe' : 'me', '闪开', 'miss');
      } else if (e.t === 'guard') {
        if (e.text) feedLine(e.text, 'dim');
      } else if (e.t === 'status') {
        if (e.text) feedLine(e.text, e.who === 'me' ? 'bad' : 'good');
        sfx('charm');
      } else if (e.t === 'power') {
        if (e.text) feedLine(e.text, 'skill');
      } else if (e.t === 'enrage') {
        sfx('thunder', true);
        shake(el, 'rb-shake');
      } else if (e.t === 'flee') {
        sfx('fog');
      }
    }
  };

  const cleanup = () => {
    document.removeEventListener('keydown', onKey, true);
    el.remove();
    document.body.classList.remove('in-realm-battle');
  };

  const settle = (result) => {
    if (settled) return;
    settled = true;
    const rewards = result === 'win' ? fight.reward : null;
    cleanup();
    resolveBattle({ result, rewards, fight });
  };

  const showResult = (result) => {
    const card = result === 'win' ? '胜' : result === 'lose' ? '败' : '退';
    const title = result === 'win' ? `${fight.foe.name}倒了` : result === 'lose' ? '你倒下了' : '你退走了';
    const line = result === 'win'
      ? (fight.boss ? '内殿安静下来。你听见自己的呼吸。' : '它没有再站起来。你收剑，手在抖。')
      : result === 'lose'
        ? '眼前一黑。再睁开时，门在身后。'
        : '你没有回头。黑暗把路重新合上。';
    const loot = result === 'win' ? describeRewards(state, fight.reward) : [];
    resultBox.hidden = false;
    resultBox.innerHTML = `<div class="rb-result-card">
      <div class="rb-stamp ${result}">${card}</div>
      <h3>${title}</h3>
      <p>${line}</p>
      ${loot.length ? `<div class="rb-loot">${loot.map((x) => `<span>${x}</span>`).join('')}</div>` : ''}
      <button data-rb-done>${result === 'win' ? '收剑' : '醒来'}</button>
    </div>`;
    resultBox.querySelector('[data-rb-done]').addEventListener('click', () => settle(result));
    resultBox.classList.add('on');
  };

  const finish = () => {
    busy = true;
    paint();
    if (fight.result === 'win') sfx('good', true);
    else if (fight.result === 'lose') sfx('down', true);
    else sfx('fog');
    setTimeout(() => showResult(fight.result), 420);
  };

  const doPlayer = async (action) => {
    if (busy || fight.over) return;
    busy = true;
    closeItems();
    if (action.kind === 'attack' || action.kind === 'skill') sfx('swing');
    const res = playerAct(fight, state, action);
    if (!res.ok) {
      busy = false;
      if (res.why) feedLine(res.why, 'dim');
      renderActions();
      return;
    }
    if (action.kind === 'attack' || action.kind === 'skill') {
      shake(el.querySelector('.rb-side.me'), 'rb-lunge');
    }
    renderEvents(res.events);
    paint();
    if (res.over) { finish(); return; }
    await wait(430);
    sfx('charge');
    const eres = enemyAct(fight, state);
    renderEvents(eres.events);
    paint();
    if (eres.over) { finish(); return; }
    busy = false;
    renderActions();
  };

  el.addEventListener('click', (e) => {
    const done = e.target.closest('[data-rb-done]');
    if (done) return;
    const back = e.target.closest('[data-rb-back]');
    if (back) { closeItems(); return; }
    const item = e.target.closest('[data-rb-item]');
    if (item) { doPlayer({ kind: 'item', id: item.dataset.rbItem }); return; }
    if (e.target.closest('[data-rb-open-items]')) { itemsOpen ? closeItems() : renderItems(); return; }
    if (e.target.closest('[data-rb-items]')) return;
    const act = e.target.closest('[data-rb-act]');
    if (act) {
      doPlayer({ kind: act.dataset.rbAct });
      return;
    }
    const sk = e.target.closest('[data-rb-skill]');
    if (sk) doPlayer({ kind: 'skill', index: Number(sk.dataset.rbSkill) });
  });

  const onKey = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      if (itemsOpen) closeItems();
      return;
    }
    if (e.key === '1') { e.preventDefault(); doPlayer({ kind: 'attack' }); }
    else if (e.key === '2') { e.preventDefault(); doPlayer({ kind: 'skill', index: 0 }); }
    else if (e.key === '3') { e.preventDefault(); doPlayer({ kind: 'skill', index: 1 }); }
    else if (e.key === '4') { e.preventDefault(); doPlayer({ kind: 'skill', index: 2 }); }
    else if (e.key === 'q' || e.key === 'Q') { e.preventDefault(); doPlayer({ kind: 'guard' }); }
    else if (e.key === 'e' || e.key === 'E') { e.preventDefault(); itemsOpen ? closeItems() : renderItems(); }
  };
  document.addEventListener('keydown', onKey, true);

  feedLine(fight.boss ? fight.foe.desc : `${fight.foe.desc || '它挡在路中间。'}`, 'dim');
  feedLine(fight.boss ? '它抬起头。你看见自己的脸。' : '它先动了。', 'bad');
  renderActions();
  paint();

  return promise;
}

export function battleActive() {
  return typeof document !== 'undefined' && !!document.getElementById('rb');
}
