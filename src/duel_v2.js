/* 灵墟 · 试炼斗法 2.0（W7-D1）
 * ------------------------------------------------------------
 * 3 回合 × 每回合 2 选 1（攻 / 守 / 术），明示敌方意图，出招拆招。
 * 复用 duel_cards.js 的档案数值、data_duel.js 的对手与 life.js 的落账；
 * 旧的 5 回合六式状态机原样保留（duel_cards.js），默认路径不受影响。
 */
import { createCardDuel, guardAmount, fleeChance } from './duel_cards.js';
import { DUEL_INTENTS, DUEL_RULES } from './data_duel.js';

export const DUEL_V2_ROUNDS = 3;

export const DUEL_V2_ACTIONS = {
  attack: { id: 'attack', name: '攻', sub: '剑意', glyph: '剑', desc: '出剑直取；拆蓄势、汲血。' },
  guard: { id: 'guard', name: '守', sub: '护体', glyph: '守', desc: '收势护体；拆重击、出招。' },
  skill: { id: 'skill', name: '术', sub: '灵根术法', glyph: '术', desc: '引灵根术法；拆守势、虚招。' },
};

/* 每回合固定二选一：三回合里攻 / 守 / 术各出现两次。 */
export const DUEL_V2_OFFERS = [
  ['attack', 'guard'],
  ['attack', 'skill'],
  ['guard', 'skill'],
];

export const DUEL_V2_COUNTERS = {
  attack: ['charge', 'drain'],
  guard: ['strike', 'heavy'],
  skill: ['guard', 'feint'],
};

const COUNTER_OF = {
  charge: 'attack', drain: 'attack',
  strike: 'guard', heavy: 'guard',
  guard: 'skill', feint: 'skill',
};

export const DUEL_V2_SKILLS = {
  metal: { name: '庚金剑诀', kind: 'pierce', mul: 1.18, desc: '破护体，伤害更高' },
  wood: { name: '青木回春', kind: 'heal', mul: 0.88, healPct: 0.08, desc: '伤敌并回气血 8%' },
  water: { name: '玄水护身', kind: 'shield', mul: 0.92, shieldPct: 0.12, desc: '伤敌并得护体 12%' },
  fire: { name: '离火灼心', kind: 'burn', mul: 0.98, burnTurns: 2, desc: '伤敌并灼烧两回合' },
  earth: { name: '厚土镇岳', kind: 'guard', mul: 0.88, shieldPct: 0.15, desc: '伤敌并厚护体 15%' },
};

const FOE_ATK_MUL = 1.45;

const clamp = (v, a, b) => Math.max(a, Math.min(b, Number(v) || 0));
const num = (v, d = 0) => (Number.isFinite(+v) ? +v : d);
const r1 = (v) => Math.round(v);

function intentTypeAt(duel, round) {
  const pattern = (duel.foe && duel.foe.pattern) || [];
  return pattern[(Math.max(1, round) - 1) % Math.max(1, pattern.length)] || 'strike';
}

function counterHintFor(intentType) {
  if (intentType === 'charge') return '打断蓄势';
  if (intentType === 'drain') return '截断回血';
  if (intentType === 'strike') return '卸招反击';
  if (intentType === 'heavy') return '卸去重击';
  if (intentType === 'guard') return '破开护势';
  if (intentType === 'feint') return '识破虚招';
  return '看准动向';
}

function intentPower(duel, intentType) {
  const f = duel.foe;
  const mult = { strike: 1, heavy: 1.55, drain: 0.85, feint: 0.55, charge: 0, guard: 0 }[intentType];
  if (mult == null) return 0;
  return Math.max(0, r1(f.atk * mult * (1 + (f.momentum || 0) / 220) * (f.charged ? 1.3 : 1)));
}

export function createDuelV2(profile = {}, foeDef = {}, opts = {}) {
  const duel = createCardDuel(profile, foeDef, { ...opts, maxRounds: DUEL_V2_ROUNDS });
  duel.v = 2;
  duel.maxRounds = DUEL_V2_ROUNDS;
  duel.round = 1;
  duel.over = null;
  duel.endedRound = 0;
  // 3 回合节奏：对手气血沿用同一套缩放；攻击略提，让三回合内有来有回。
  duel.foe.hpMax = Math.max(1, r1(duel.foe.hpMax));
  duel.foe.hp = duel.foe.hpMax;
  duel.foe.atk = Math.max(1, r1(duel.foe.atk * FOE_ATK_MUL));
  duel.foe.shield = 0;
  duel.foe.momentum = 0;
  duel.foe.charged = false;
  duel.foe.burn = null;
  duel.foe.intentIdx = 1;
  duel.foe.intent = { type: intentTypeAt(duel, 1) };
  duel.player.shield = 0;
  duel.player.momentum = 0;
  duel.player.guarding = false;
  duel.player.charged = false;
  duel.log = [{
    round: 0, side: 'sys', tone: '',
    text: (foeDef && foeDef.taunt) || `${duel.foe.name}挡在你面前。`,
  }];
  duel.used = { attack: 0, guard: 0, skill: 0, retreat: 0 };
  return duel;
}

export function duelV2IntentView(duel) {
  const it = (duel && duel.foe && duel.foe.intent && duel.foe.intent.type) || 'strike';
  const base = DUEL_INTENTS[it] || DUEL_INTENTS.strike;
  const counterAction = COUNTER_OF[it] || 'guard';
  const act = DUEL_V2_ACTIONS[counterAction];
  return {
    ...base,
    type: it,
    counterAction,
    counterName: act.name,
    counterHint: `${act.name} · ${counterHintFor(it)}`,
    power: intentPower(duel, it),
  };
}

export function duelV2Actions(duel) {
  if (!duel) return [];
  const round = Math.min(DUEL_V2_ROUNDS, Math.max(1, Math.round(duel.round || 1)));
  const ids = DUEL_V2_OFFERS[round - 1] || DUEL_V2_OFFERS[0];
  const p = duel.player;
  const it = (duel.foe && duel.foe.intent && duel.foe.intent.type) || 'strike';
  const skill = DUEL_V2_SKILLS[p.element] || DUEL_V2_SKILLS.metal;
  return ids.map((id) => {
    const a = DUEL_V2_ACTIONS[id];
    const counter = (DUEL_V2_COUNTERS[id] || []).includes(it);
    let detail = a.desc;
    if (id === 'attack') {
      const base = p.atk * (1 + (p.momentum || 0) / 220) * (p.charged ? 1.35 : 1) * (counter ? 1.35 : 1);
      detail = `伤害约 ${Math.max(1, r1(base))}${counter ? ' · 拆招：打断' : ''}`;
    } else if (id === 'guard') {
      detail = `护体 +${guardAmount(duel)} · 减伤 ${counter ? 65 : 35}%${counter ? ' · 拆招：反击' : ''}`;
    } else if (id === 'skill') {
      detail = `${skill.name} · ${skill.desc}${counter ? ' · 拆招：破势' : ''}`;
    }
    // 2.0 保底：攻 / 守 / 术都不吃袋中资源，永远两式可选，不会卡死。
    return { ...a, detail, available: true, reason: '', count: null, counter };
  });
}

function hitFoe(duel, amount, opts = {}) {
  const f = duel.foe;
  let dmg = Math.max(0, r1(amount));
  let shieldLoss = 0;
  if (!opts.ignoreShield && f.shield > 0) {
    shieldLoss = Math.min(f.shield, dmg);
    f.shield -= shieldLoss;
    dmg -= shieldLoss;
  }
  const hpLoss = Math.min(f.hp, dmg);
  f.hp = Math.max(0, f.hp - hpLoss);
  return { hpLoss, shieldLoss };
}

function hitPlayer(duel, amount) {
  const p = duel.player;
  let dmg = Math.max(0, r1(amount));
  let shieldLoss = 0;
  if (p.shield > 0) {
    shieldLoss = Math.min(p.shield, dmg);
    p.shield -= shieldLoss;
    dmg -= shieldLoss;
  }
  const hpLoss = Math.min(p.hp, dmg);
  p.hp = Math.max(0, p.hp - hpLoss);
  return { hpLoss, shieldLoss, total: r1(amount) };
}

function finish(duel, outcome, playedRound) {
  duel.over = outcome;
  duel.endedRound = playedRound;
  duel.player.guarding = false;
  duel.player.guardCounter = false;
}

function pushLog(duel, lines, playedRound) {
  for (const l of lines) duel.log.push({ ...l, round: playedRound });
  if (!duel.over) return;
  const text = duel.over === 'win' ? '这一场，你站住了。' : duel.over === 'lose' ? '你没站住，退了下来。' : '你收手脱身。';
  duel.log.push({
    round: playedRound,
    side: 'sys',
    tone: duel.over === 'win' ? 'good' : duel.over === 'lose' ? 'bad' : 'warn',
    text,
  });
}

function foeTurnV2(duel, intentType, playerCounter, rng) {
  const p = duel.player;
  const f = duel.foe;
  const lines = [];

  if (f.burn && f.burn.turns > 0) {
    const br = hitFoe(duel, f.burn.dmg, { ignoreShield: true });
    f.burn.turns -= 1;
    if (!f.burn.turns) f.burn = null;
    lines.push({ side: 'sys', tone: 'good', text: `符火还在烧：${f.name}气血 −${br.hpLoss}。` });
    if (f.hp <= 0) return lines;
  }

  if (intentType === 'charge') {
    if (playerCounter) {
      lines.push({ side: 'foe', tone: 'warn', text: `${f.name}蓄势被一剑打断。` });
      return lines;
    }
    f.momentum = clamp((f.momentum || 0) + 24, 0, DUEL_RULES.momentumMax);
    f.charged = true;
    lines.push({ side: 'foe', tone: 'warn', text: `${f.name}站定不动，势在聚。` });
    return lines;
  }
  if (intentType === 'guard') {
    if (playerCounter) {
      lines.push({ side: 'foe', tone: 'warn', text: `${f.name}想收势护体，被术法破开了。` });
      return lines;
    }
    const gain = r1(6 + f.atk * 0.35);
    f.shield = Math.min(r1(f.hpMax * 0.45), (f.shield || 0) + gain);
    f.momentum = clamp((f.momentum || 0) + 10, 0, DUEL_RULES.momentumMax);
    lines.push({ side: 'foe', tone: 'warn', text: `${f.name}收势护体，护体 +${gain}。` });
    return lines;
  }
  if (intentType === 'feint' && playerCounter) {
    lines.push({ side: 'foe', tone: 'warn', text: `${f.name}虚晃一招，被术法看穿。` });
    return lines;
  }

  const mult = { strike: 1, heavy: 1.55, drain: 0.85, feint: 0.55 }[intentType] || 1;
  let raw = f.atk * (0.88 + rng() * 0.24) * (1 + (f.momentum || 0) / 220) * mult;
  if (f.charged) { raw *= 1.3; f.charged = false; }
  const guarding = !!p.guarding;
  const guardTake = guarding ? (p.guardCounter ? 0.35 : 0.65) : 1;
  const res = hitPlayer(duel, raw * guardTake);
  f.momentum = clamp((f.momentum || 0) + (intentType === 'heavy' ? 12 : 6), 0, DUEL_RULES.momentumMax);

  const name = (DUEL_INTENTS[intentType] || DUEL_INTENTS.strike).name;
  if (res.hpLoss > 0) {
    lines.push({
      side: 'foe', tone: 'bad',
      text: `${f.name}${name}，你气血 −${res.hpLoss}${guarding && playerCounter ? '（守势卸去大半）' : ''}。`,
    });
  } else if (res.shieldLoss > 0) {
    lines.push({ side: 'foe', tone: 'warn', text: `${f.name}${name}，护体替你挡了 ${res.shieldLoss}。` });
  } else {
    lines.push({ side: 'foe', tone: 'warn', text: `${f.name}${name}，被护体全接住了。` });
  }

  if (intentType === 'drain' && res.hpLoss > 0 && !playerCounter) {
    const heal = r1(res.hpLoss * 0.4);
    if (heal > 0) {
      f.hp = Math.min(f.hpMax, f.hp + heal);
      lines.push({ side: 'foe', tone: 'bad', text: `${f.name}汲走一气，回了 ${heal} 点气血。` });
    }
  } else if (intentType === 'drain' && playerCounter) {
    lines.push({ side: 'foe', tone: 'warn', text: `汲血被截断，${f.name}没回上气。` });
  }
  if (intentType === 'feint') {
    p.momentum = Math.max(0, (p.momentum || 0) - 12);
    lines.push({ side: 'foe', tone: 'warn', text: '虚招晃过，你的势散了 12。' });
  }
  if (guarding && playerCounter) {
    const counterDmg = r1(p.atk * 0.3);
    const cr = hitFoe(duel, counterDmg, { ignoreShield: false });
    if (cr.hpLoss > 0 || cr.shieldLoss > 0) {
      lines.push({
        side: 'me', tone: 'good',
        text: `你顺手续了一剑，${f.name}气血 −${cr.hpLoss}${cr.shieldLoss ? `（护体 −${cr.shieldLoss}）` : ''}。`,
      });
    }
  }
  return lines;
}

/* 出一式：改 duel，返回 { ok, lines, finished, outcome, counter }。 */
export function duelV2Choose(duel, actionId, rng = Math.random) {
  if (!duel) return { ok: false, error: '没有这一场斗法。', lines: [], finished: true, outcome: null };
  if (duel.over) return { ok: false, error: '这一场已经结束了。', lines: [], finished: true, outcome: duel.over };
  const round = Math.max(1, Math.min(DUEL_V2_ROUNDS, Math.round(duel.round || 1)));
  const offered = DUEL_V2_OFFERS[round - 1] || [];
  const isRetreat = actionId === 'retreat';
  if (!isRetreat && !offered.includes(actionId)) {
    return { ok: false, error: '这一回合只能二选一。', lines: [], finished: false, outcome: null };
  }

  const p = duel.player;
  const f = duel.foe;
  const intentType = (f.intent && f.intent.type) || intentTypeAt(duel, round);
  const counter = !isRetreat && (DUEL_V2_COUNTERS[actionId] || []).includes(intentType);
  const lines = [];
  p.guarding = false;
  p.guardCounter = false;
  duel.used = duel.used || {};
  duel.used[actionId] = (duel.used[actionId] || 0) + 1;

  if (isRetreat) {
    const luck = rng();
    if (luck < fleeChance(duel)) {
      lines.push({ side: 'me', tone: 'warn', text: '你收手退开，脱了身。' });
      finish(duel, 'flee', round);
      pushLog(duel, lines, round);
      return { ok: true, lines, finished: true, outcome: duel.over, consumed: null, counter: false };
    }
    p.momentum = Math.max(0, (p.momentum || 0) - 8);
    lines.push({ side: 'me', tone: 'warn', text: '你想退，对方先一步卡住了路。势 −8。' });
  } else if (actionId === 'attack') {
    const charged = !!p.charged;
    let raw = p.atk * (0.92 + rng() * 0.16) * (1 + (p.momentum || 0) / 220);
    if (charged) { raw *= 1 + DUEL_RULES.borrowMomentum / 100; p.charged = false; }
    const crit = rng() < (p.critRate || 0) + ((p.momentum || 0) >= 60 ? 0.08 : 0);
    if (crit) raw *= 1.6;
    if (counter) raw *= 1.35;
    const res = hitFoe(duel, raw, { ignoreShield: false });
    p.momentum = clamp((p.momentum || 0) + 8, 0, DUEL_RULES.momentumMax);
    lines.push({
      side: 'me', tone: crit ? 'crit' : 'good',
      text: `你出剑${crit ? '，正劈在实处' : ''}${charged ? '，借势压了下去' : ''}：${f.name}气血 −${res.hpLoss}${res.shieldLoss ? `（护体 −${res.shieldLoss}）` : ''}${counter ? ' · 拆招！' : ''}`,
    });
  } else if (actionId === 'guard') {
    const gain = guardAmount(duel);
    const cap = r1(p.hpMax * 0.45);
    const before = p.shield || 0;
    p.shield = Math.min(cap, before + gain);
    p.guarding = true;
    p.guardCounter = counter;
    p.momentum = clamp((p.momentum || 0) + DUEL_RULES.guardMomentum, 0, DUEL_RULES.momentumMax);
    lines.push({
      side: 'me', tone: 'good',
      text: `你收势护体：护体 +${p.shield - before}，势 +${DUEL_RULES.guardMomentum}${counter ? '，静待它撞上来（拆招）' : ''}。`,
    });
  } else if (actionId === 'skill') {
    const skill = DUEL_V2_SKILLS[p.element] || DUEL_V2_SKILLS.metal;
    let raw = p.atk * skill.mul * (0.94 + rng() * 0.12) * (1 + (p.momentum || 0) / 220);
    if (counter) raw *= 1.15;
    const res = hitFoe(duel, raw, { ignoreShield: skill.kind === 'pierce' || counter });
    p.momentum = clamp((p.momentum || 0) + 5, 0, DUEL_RULES.momentumMax);
    let extra = '';
    if (skill.kind === 'heal') {
      const heal = Math.min(p.hpMax - p.hp, r1(p.hpMax * skill.healPct));
      p.hp += heal;
      extra = `，气血 +${heal}`;
    } else if (skill.kind === 'shield' || skill.kind === 'guard') {
      const cap = r1(p.hpMax * 0.45);
      const before = p.shield || 0;
      p.shield = Math.min(cap, before + r1(p.hpMax * skill.shieldPct));
      extra = `，护体 +${p.shield - before}`;
    } else if (skill.kind === 'burn') {
      const dot = Math.max(2, r1(p.atk * 0.22));
      f.burn = { turns: skill.burnTurns || 2, dmg: dot };
      extra = `，起火（每回合 −${dot}）`;
    }
    lines.push({
      side: 'me', tone: 'good',
      text: `你运起${skill.name}：${f.name}气血 −${res.hpLoss}${res.shieldLoss ? `（护体 −${res.shieldLoss}）` : ''}${extra}${counter ? ' · 拆招！' : ''}`,
    });
  }

  if (f.hp <= 0) {
    finish(duel, 'win', round);
    pushLog(duel, lines, round);
    return { ok: true, lines, finished: true, outcome: duel.over, consumed: actionId, counter };
  }

  const foeLines = foeTurnV2(duel, intentType, counter, rng);
  lines.push(...foeLines);

  if (f.hp <= 0) {
    finish(duel, 'win', round);
    pushLog(duel, lines, round);
    return { ok: true, lines, finished: true, outcome: duel.over, consumed: actionId, counter };
  }
  if (p.hp <= 0) {
    finish(duel, 'lose', round);
    pushLog(duel, lines, round);
    return { ok: true, lines, finished: true, outcome: duel.over, consumed: actionId, counter };
  }

  p.guarding = false;
  p.guardCounter = false;
  if (round >= DUEL_V2_ROUNDS) {
    const my = p.hp / p.hpMax;
    const fo = f.hp / f.hpMax;
    const tie = ((p.momentum || 0) - (f.momentum || 0)) * 0.0005;
    finish(duel, my + tie >= fo ? 'win' : 'lose', round);
  } else {
    duel.round = round + 1;
    f.intentIdx = duel.round;
    f.intent = { type: intentTypeAt(duel, duel.round) };
  }
  pushLog(duel, lines, round);
  return { ok: true, lines, finished: !!duel.over, outcome: duel.over || null, consumed: actionId, counter };
}
