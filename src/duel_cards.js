/* 灵墟 · 斗法状态机（G-02）
 * ------------------------------------------------------------
 * 纯函数 / 不碰 DOM / 不碰存档：同一份 duel 丢进 Node 就能跑完。
 * 一回合一式：玩家先出，再结算对手的路数；5 回合封顶，血厚者胜。
 * 所有随机数都从参数 rng 取（默认 Math.random），测试可以注种子复现。
 */
import {
  DUEL_RULES, DUEL_ACTIONS, DUEL_BY_ID, DUEL_CHARM, DUEL_INTENTS, DUEL_TRIGGER_TEXT,
} from './data_duel.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, Number(v) || 0));
const num = (v, d = 0) => (Number.isFinite(+v) ? +v : d);
const r1 = (v) => Math.round(v);

export function playerAttack(profile = {}) {
  const rankIdx = clamp(profile.rankIdx, 0, 4);
  const si = Math.max(0, num(profile.swordIntent));
  const dao = Math.max(0, num(profile.dao));
  return DUEL_RULES.baseAtk + si * DUEL_RULES.intentAtk + dao * DUEL_RULES.daoAtk + rankIdx * DUEL_RULES.rankAtk;
}

export function guardAmount(duel) {
  const p = duel.player;
  return r1(DUEL_RULES.guardBase + p.dao * DUEL_RULES.guardDao + p.purity * DUEL_RULES.guardPurity + p.rankIdx * 1.2);
}

export function borrowGain(duel) {
  const p = duel.player;
  return Math.max(6, r1(
    DUEL_RULES.borrowBase + p.purity * DUEL_RULES.borrowPurity + p.dao / DUEL_RULES.borrowDao
    + (p.qiyun ? DUEL_RULES.borrowQi : 0) + p.rankIdx
  ));
}

export function fleeChance(duel) {
  const p = duel.player;
  let c = 0.55 + p.purity * 0.0015 + p.momentum * 0.002 + (p.qiyun ? 0.08 : 0);
  if (duel.trigger === 'tribulation' || duel.foe.kind === 'tribulation') c -= 0.15;
  if (duel.trigger === 'grudge' || duel.foe.kind === 'grudge') c -= 0.05;
  return clamp(c, 0.25, 0.95);
}

export function pillHealRate(duel) {
  const used = Math.max(0, r1(duel.player.pillUsed));
  return [0.25, 0.18, 0.12, 0.08][Math.min(used, 3)];
}

export function charmDamage(duel, ch) {
  const p = duel.player;
  return r1(num(ch.dmg) + p.atk * 0.25 + p.dao * 0.03);
}

export function createCardDuel(profile = {}, foeDef = {}, opts = {}) {
  const atk = playerAttack(profile);
  const hpMax = Math.max(1, r1(num(profile.hpMax, 100)));
  const hp = clamp(r1(num(profile.hp, hpMax)), 1, hpMax);
  const rankIdx = clamp(profile.rankIdx, 0, 4);
  const swordIntent = Math.max(0, num(profile.swordIntent));
  const dao = Math.max(0, num(profile.dao));
  const purity = clamp(profile.purity, 0, 100);
  const traits = profile.traits || [];
  const qiyun = profile.qiyun != null ? !!profile.qiyun : traits.some((t) => (t && t.id) === 'qiyun');
  const jiangu = profile.jiangu != null ? !!profile.jiangu : traits.some((t) => (t && t.id) === 'jiangu');

  const def = foeDef || DUEL_BY_ID[opts.opponentId] || {};
  const foeBase = num(def.hp, 62);
  const hpScale = 1 + dao / DUEL_RULES.daoHpDiv + swordIntent / DUEL_RULES.intentHpDiv + rankIdx * DUEL_RULES.rankHp;
  const foeHpMax = Math.max(r1(atk * DUEL_RULES.minHits), r1(foeBase * hpScale * DUEL_RULES.hpBaseMul));
  const foeAtk = Math.max(1, num(def.atk, 8) * (1 + dao / DUEL_RULES.daoAtkDiv + rankIdx * DUEL_RULES.rankAtkMul) * DUEL_RULES.atkMul);
  const pattern = Array.isArray(def.pattern) && def.pattern.length ? def.pattern.slice() : ['strike', 'guard', 'heavy'];

  const player = {
    name: profile.name || '无名',
    rankName: profile.rankName || '',
    hp,
    hpMax,
    shield: 0,
    momentum: 0,
    atk,
    dao,
    swordIntent,
    rankIdx,
    purity,
    element: DUEL_CHARM[profile.element] ? profile.element : 'metal',
    qiyun,
    jiangu,
    critRate: clamp(0.05 + swordIntent * 0.004 + (jiangu ? 0.04 : 0), 0.05, 0.35),
    charm: Math.max(0, r1(num(profile.charm))),
    pill: Math.max(0, r1(num(profile.pill))),
    charmUsed: 0,
    pillUsed: 0,
    borrows: 0,
    guarding: false,
    charged: false,
  };
  const foe = {
    id: def.id || opts.opponentId || 'foe',
    name: def.name || '来人',
    sub: def.sub || '',
    kind: def.kind || 'foe',
    hp: foeHpMax,
    hpMax: foeHpMax,
    shield: 0,
    momentum: 0,
    atk: foeAtk,
    pattern,
    intentIdx: 1,
    intent: { type: pattern[0] },
    charged: false,
    burn: null,
  };
  const trigger = opts.trigger || def.trigger || 'manual';
  const text = opts.text || (DUEL_TRIGGER_TEXT[trigger] && DUEL_TRIGGER_TEXT[trigger].text) || def.taunt || '';
  const duel = {
    round: 1,
    maxRounds: Math.max(1, r1(num(opts.maxRounds, DUEL_RULES.maxRounds))),
    over: null,
    endedRound: 0,
    trigger,
    title: opts.title || (DUEL_TRIGGER_TEXT[trigger] && DUEL_TRIGGER_TEXT[trigger].title) || def.name || '斗法',
    text,
    player,
    foe,
    log: [{ round: 0, side: 'sys', tone: '', text: def.taunt || `${foe.name}挡在你面前。` }],
    used: { attack: 0, guard: 0, borrow: 0, charm: 0, pill: 0, retreat: 0 },
  };
  return duel;
}

export function duelActions(duel) {
  if (!duel) return [];
  const p = duel.player;
  const ch = DUEL_CHARM[p.element] || DUEL_CHARM.metal;
  return DUEL_ACTIONS.map((a) => {
    let available = true;
    let reason = '';
    let detail = a.desc;
    let count = null;
    if (a.id === 'attack') {
      detail = `伤害约 ${r1(p.atk * (1 + p.momentum / 220))}${p.charged ? ' · 借势已满' : ''}`;
    } else if (a.id === 'guard') {
      detail = `护体 +${guardAmount(duel)} · 势 +${DUEL_RULES.guardMomentum} · 减伤 ${r1((1 - DUEL_RULES.guardReduce) * 100)}%`;
    } else if (a.id === 'borrow') {
      detail = `势 +${borrowGain(duel)} · 下一剑 +${r1((DUEL_RULES.borrowMomentum / 100) * 100)}%`;
    } else if (a.id === 'charm') {
      count = p.charm;
      available = p.charm > 0;
      reason = available ? '' : '袋里没有符';
      detail = `${ch.name} · ${ch.detail}`;
    } else if (a.id === 'pill') {
      count = p.pill;
      available = p.pill > 0;
      reason = available ? '' : '袋里没有丹';
      detail = `气血 +${r1(p.hpMax * pillHealRate(duel))} · 势 +6`;
    } else if (a.id === 'retreat') {
      detail = `成功率 ${r1(fleeChance(duel) * 100)}%`;
    }
    return { ...a, available, reason, detail, count };
  });
}

/* 对手这一回合的出招标签，给 UI 显示「对手动向」。 */
export function duelIntentView(duel) {
  const it = duel && duel.foe && duel.foe.intent && duel.foe.intent.type;
  return DUEL_INTENTS[it] || DUEL_INTENTS.strike;
}

export function duelWinChance(duel) {
  if (!duel) return 0;
  if (duel.over === 'win') return 100;
  if (duel.over === 'lose' || duel.over === 'flee') return 0;
  const p = duel.player;
  const f = duel.foe;
  const me = Math.max(0, p.hp) + p.shield * 0.9 + p.momentum * 0.22 + (p.guarding ? p.hpMax * 0.03 : 0);
  const fo = Math.max(0, f.hp) + f.shield * 0.9 + f.momentum * 0.22;
  const base = me / (me + fo || 1);
  const pct = 100 * clamp(base + 0.04 + (p.momentum - f.momentum) * 0.0012, 0.02, 0.98);
  return r1(pct);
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
  if (p.guarding) dmg = r1(dmg * DUEL_RULES.guardReduce);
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

function advanceIntent(f) {
  const t = f.pattern[f.intentIdx % f.pattern.length];
  f.intentIdx += 1;
  f.intent = { type: t };
}

function foeTurn(duel, rng) {
  const p = duel.player;
  const f = duel.foe;
  const lines = [];
  const intent = f.intent || { type: 'strike' };

  if (f.burn && f.burn.turns > 0) {
    const br = hitFoe(duel, f.burn.dmg, { ignoreShield: true });
    f.burn.turns -= 1;
    if (!f.burn.turns) f.burn = null;
    lines.push({ side: 'sys', tone: 'good', text: `符火还在烧：${f.name} 气血 −${br.hpLoss}。` });
    if (f.hp <= 0) return lines;
  }

  if (intent.type === 'charge') {
    f.momentum = clamp(f.momentum + 24, 0, DUEL_RULES.momentumMax);
    f.charged = true;
    lines.push({ side: 'foe', tone: 'warn', text: `${f.name}站定不动，势在聚。` });
    return lines;
  }
  if (intent.type === 'guard') {
    const gain = r1(6 + f.atk * 0.35);
    f.shield = Math.min(r1(f.hpMax * 0.45), f.shield + gain);
    f.momentum = clamp(f.momentum + 10, 0, DUEL_RULES.momentumMax);
    lines.push({ side: 'foe', tone: 'warn', text: `${f.name}收势护体，护体 +${gain}。` });
    return lines;
  }

  const mult = { strike: 1, heavy: 1.55, drain: 0.85, feint: 0.55 }[intent.type] || 1;
  let raw = f.atk * (0.88 + rng() * 0.24) * (1 + f.momentum / 220) * mult;
  if (f.charged) { raw *= 1.3; f.charged = false; }
  const res = hitPlayer(duel, raw);
  f.momentum = clamp(f.momentum + (intent.type === 'heavy' ? 12 : 6), 0, DUEL_RULES.momentumMax);

  const name = (DUEL_INTENTS[intent.type] || DUEL_INTENTS.strike).name;
  if (res.hpLoss > 0) {
    lines.push({ side: 'foe', tone: 'bad', text: `${f.name}${name}，你气血 −${res.hpLoss}。` });
  } else if (res.shieldLoss > 0) {
    lines.push({ side: 'foe', tone: 'warn', text: `${f.name}${name}，护体替你挡了 ${res.shieldLoss}。` });
  } else {
    lines.push({ side: 'foe', tone: 'warn', text: `${f.name}${name}，被护体全接住了。` });
  }

  if (intent.type === 'drain' && res.hpLoss > 0) {
    const heal = r1(res.hpLoss * 0.4);
    if (heal > 0) {
      f.hp = Math.min(f.hpMax, f.hp + heal);
      lines.push({ side: 'foe', tone: 'bad', text: `${f.name}汲走一气，回了 ${heal} 点气血。` });
    }
  }
  if (intent.type === 'feint') {
    p.momentum = Math.max(0, p.momentum - 12);
    lines.push({ side: 'foe', tone: 'warn', text: `虚招晃过，你的势散了 12。` });
  }
  if (p.guarding) {
    const counter = r1(p.atk * 0.16);
    const cr = hitFoe(duel, counter);
    if (cr.hpLoss > 0) lines.push({ side: 'me', tone: 'good', text: `你顺手续了一剑，${f.name}气血 −${cr.hpLoss}。` });
  }
  return lines;
}

function finish(duel, outcome) {
  duel.over = outcome;
  duel.endedRound = duel.round;
  duel.player.guarding = false;
}

function pushRoundLog(duel, lines, playedRound, outcome) {
  for (const l of lines) duel.log.push({ ...l, round: playedRound });
  if (!outcome) return;
  const text = outcome === 'win' ? '这一场，你站住了。' : outcome === 'lose' ? '你没站住，退了下来。' : '你收手脱身。';
  duel.log.push({ round: playedRound, side: 'sys', tone: outcome === 'win' ? 'good' : outcome === 'lose' ? 'bad' : 'warn', text });
}

/* 出一式：改 duel，返回 { ok, lines, finished, outcome }。 */
export function duelChoose(duel, actionId, rng = Math.random) {
  if (!duel) return { ok: false, error: '没有这一场斗法。', lines: [], finished: true, outcome: null };
  if (duel.over) return { ok: false, error: '这一场已经结束了。', lines: [], finished: true, outcome: duel.over };
  const act = DUEL_ACTIONS.find((a) => a.id === actionId);
  if (!act) return { ok: false, error: '不认得这一式。', lines: [], finished: false, outcome: null };
  const p = duel.player;
  const f = duel.foe;
  if (actionId === 'charm' && p.charm <= 0) {
    return { ok: false, error: '袋里没有符了。', lines: [], finished: false, outcome: null };
  }
  if (actionId === 'pill' && p.pill <= 0) {
    return { ok: false, error: '袋里没有丹了。', lines: [], finished: false, outcome: null };
  }

  const playedRound = duel.round;
  const lines = [];
  p.guarding = false;
  duel.used[actionId] = (duel.used[actionId] || 0) + 1;

  if (actionId === 'attack') {
    let raw = p.atk * (0.88 + rng() * 0.24) * (1 + p.momentum / 220);
    let charged = false;
    if (p.charged) {
      raw *= 1 + DUEL_RULES.borrowMomentum / 100;
      p.charged = false;
      charged = true;
    }
    const crit = rng() < p.critRate + (p.momentum >= 60 ? 0.08 : 0);
    if (crit) raw *= 1.6;
    const res = hitFoe(duel, raw);
    p.momentum = clamp(p.momentum + 8, 0, DUEL_RULES.momentumMax);
    if (res.hpLoss > 0) {
      lines.push({
        side: 'me', tone: crit ? 'crit' : 'good',
        text: `你出剑${crit ? '，正劈在实处' : ''}${charged ? '，借势压了下去' : ''}：${f.name}气血 −${res.hpLoss}。`,
      });
    } else if (res.shieldLoss > 0) {
      lines.push({ side: 'me', tone: 'warn', text: `剑被护体挡住了 ${res.shieldLoss}。` });
    } else {
      lines.push({ side: 'me', tone: 'warn', text: `这一剑被${f.name}的护体全接了。` });
    }
  } else if (actionId === 'guard') {
    const gain = guardAmount(duel);
    const cap = r1(p.hpMax * 0.45);
    const before = p.shield;
    p.shield = Math.min(cap, p.shield + gain);
    p.guarding = true;
    p.momentum = clamp(p.momentum + DUEL_RULES.guardMomentum, 0, DUEL_RULES.momentumMax);
    lines.push({
      side: 'me', tone: 'good',
      text: `你收势护体，护体 +${p.shield - before}${p.shield - before < gain ? '（已到上限）' : ''}，势 +${DUEL_RULES.guardMomentum}。`,
    });
  } else if (actionId === 'borrow') {
    const gain = borrowGain(duel);
    const before = p.momentum;
    p.momentum = clamp(p.momentum + gain, 0, DUEL_RULES.momentumMax);
    p.charged = true;
    p.borrows += 1;
    f.momentum = Math.max(0, f.momentum - 6);
    lines.push({
      side: 'me', tone: 'good',
      text: `你借道行与灵根起势：势 +${p.momentum - before}，下一剑更重${p.qiyun ? '；气运在身，手很稳' : ''}。`,
    });
  } else if (actionId === 'charm') {
    const ch = DUEL_CHARM[p.element] || DUEL_CHARM.metal;
    p.charm -= 1;
    p.charmUsed += 1;
    p.momentum = clamp(p.momentum + 5, 0, DUEL_RULES.momentumMax);
    if (ch.kind === 'pierce') {
      const res = hitFoe(duel, charmDamage(duel, ch), { ignoreShield: true });
      lines.push({ side: 'me', tone: 'good', text: `你甩出${ch.name}，破开护体：${f.name}气血 −${res.hpLoss}。` });
    } else if (ch.kind === 'heal') {
      const dmg = hitFoe(duel, charmDamage(duel, ch));
      const heal = Math.min(p.hpMax - p.hp, r1(p.hpMax * ch.healPct));
      p.hp += heal;
      lines.push({ side: 'me', tone: 'good', text: `你贴出${ch.name}：气血 +${heal}，${f.name}气血 −${dmg.hpLoss}。` });
    } else if (ch.kind === 'shield') {
      const dmg = hitFoe(duel, charmDamage(duel, ch));
      const cap = r1(p.hpMax * 0.45);
      const before = p.shield;
      p.shield = Math.min(cap, p.shield + ch.shield);
      lines.push({ side: 'me', tone: 'good', text: `你化开${ch.name}：护体 +${p.shield - before}，${f.name}气血 −${dmg.hpLoss}。` });
    } else if (ch.kind === 'burn') {
      const dmg = hitFoe(duel, charmDamage(duel, ch));
      const dot = Math.max(2, r1(p.atk * 0.28));
      f.burn = { turns: 2, dmg: dot };
      lines.push({ side: 'me', tone: 'good', text: `你掷出${ch.name}：${f.name}气血 −${dmg.hpLoss}，身上起火（每回合 −${dot}）。` });
    } else {
      const cap = r1(p.hpMax * 0.45);
      const before = p.shield;
      p.shield = Math.min(cap, p.shield + ch.shield);
      p.momentum = clamp(p.momentum + 10, 0, DUEL_RULES.momentumMax);
      lines.push({ side: 'me', tone: 'good', text: `你祭出${ch.name}：护体 +${p.shield - before}，势 +10。` });
    }
  } else if (actionId === 'pill') {
    p.pill -= 1;
    const rate = pillHealRate(duel);
    p.pillUsed += 1;
    const heal = Math.min(p.hpMax - p.hp, r1(p.hpMax * rate));
    p.hp += heal;
    p.momentum = clamp(p.momentum + 6, 0, DUEL_RULES.momentumMax);
    lines.push({ side: 'me', tone: 'good', text: `你咽下一颗丹：气血 +${heal}，势 +6。${p.pillUsed > 1 ? '药力比头一颗淡。' : ''}` });
  } else if (actionId === 'retreat') {
    const luck = rng();
    if (luck < fleeChance(duel)) {
      lines.push({ side: 'me', tone: 'warn', text: '你收手退开，脱了身。' });
      finish(duel, 'flee');
      pushRoundLog(duel, lines, playedRound, duel.over);
      return { ok: true, lines, finished: true, outcome: duel.over, consumed: null };
    }
    p.momentum = Math.max(0, p.momentum - 8);
    lines.push({ side: 'me', tone: 'warn', text: '你想退，对方先一步卡住了路。势 −8。' });
  }

  if (f.hp <= 0) {
    finish(duel, 'win');
    pushRoundLog(duel, lines, playedRound, duel.over);
    return { ok: true, lines, finished: true, outcome: duel.over, consumed: actionId };
  }

  const foeLines = foeTurn(duel, rng);

  if (f.hp <= 0) {
    lines.push(...foeLines);
    finish(duel, 'win');
    pushRoundLog(duel, lines, playedRound, duel.over);
    return { ok: true, lines, finished: true, outcome: duel.over, consumed: actionId };
  }
  if (p.hp <= 0) {
    lines.push(...foeLines);
    finish(duel, 'lose');
    pushRoundLog(duel, lines, playedRound, duel.over);
    return { ok: true, lines, finished: true, outcome: duel.over, consumed: actionId };
  }

  lines.push(...foeLines);
  p.guarding = false;
  if (duel.round >= duel.maxRounds) {
    const my = p.hp / p.hpMax;
    const fo = f.hp / f.hpMax;
    const tie = (p.momentum - f.momentum) * 0.0005;
    finish(duel, my + tie >= fo ? 'win' : 'lose');
  } else {
    duel.round += 1;
    advanceIntent(f);
  }
  pushRoundLog(duel, lines, playedRound, duel.over);
  return { ok: true, lines, finished: !!duel.over, outcome: duel.over || null, consumed: actionId };
}
