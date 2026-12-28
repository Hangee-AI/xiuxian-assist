/* 灵墟 · 命格状态机（G-05）
 * ------------------------------------------------------------------
 * 只做四件事：
 *   1) 开局三选一 / 刷新 / 跳过 / 传承点解锁（接 K-09 遗泽）；
 *   2) 把命格落成真实的属性、权重、事件抉择与系统联动；
 *   3) 给 life.js 的各条既有结算提供 no-op 安全的钩子（无命格 = 原样）；
 *   4) 给命簿 / 图鉴 / 开局浮层提供只读信息。
 *
 * 与 l.fate（命里人）分开：命格存 l.fateCard。
 * 注意：本模块会被 life.js import，也会在函数体内回调 life.js；
 * 与 data_fate.js 同一种循环引用写法，模块求值时不要调用 life 的任何函数。
 */
import * as life from './life.js';
import {
  FATES, FATE_ORDER, FATE_RECOMMEND, FATE_RULES,
} from './data_fates.js';

const has = (o, k) => !!(o && Object.prototype.hasOwnProperty.call(o, k));
const num = (v, d = 0) => (Number.isFinite(+v) ? +v : d);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function isFate(id) {
  return typeof id === 'string' && !!FATES[id];
}

export function fateOf(id) {
  return isFate(id) ? FATES[id] : null;
}

/** 当前这一世的命格（没选就是 null） */
export function current(state) {
  const l = state && state.life;
  return l && isFate(l.fateCard) ? FATES[l.fateCard] : null;
}

function L(state) {
  return life.ensure(state);
}

function mods(state) {
  const def = current(state);
  return (def && def.mods) || {};
}

function bump(state, key, n = 1) {
  const l = L(state);
  if (!l.fateActs || typeof l.fateActs !== 'object') l.fateActs = {};
  l.fateActs[key] = (l.fateActs[key] || 0) + n;
  return l.fateActs[key];
}

/* ------------------------------ 开局三选一 ------------------------------ */

export function isFirstLife(state) {
  const l = state && state.life;
  if (!l) return true;
  const seen = l.fateSeen && typeof l.fateSeen === 'object' ? Object.keys(l.fateSeen) : [];
  return seen.length === 0 && !(Number(l.fateBaseBank) > 0);
}

function availableIds(l) {
  return FATE_ORDER.filter((id) => {
    const f = FATES[id];
    if (!f) return false;
    if (f.tier === 'rare') return !!l.fateUnlocked[id];
    return true;
  });
}

function shuffle(arr, rng) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(clamp(num(rng(), 0), 0, 0.999999) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** 摇这一世的三张命格。reroll=true 时扣 1 点传承点（多周目）。 */
export function rollFates(state, opts = {}) {
  const l = L(state);
  const def = current(state);
  if (def && opts.reroll) return { ok: false, why: '这一世命格已定，改不了。' };
  const cost = FATE_RULES.rerollCost;
  if (opts.reroll) {
    if (!def && l.fateOffers && l.fateOffers.length && (l.fateBank || 0) < cost) {
      return { ok: false, why: `传承点不够（刷新要 ${cost} 点）。` };
    }
    if ((l.fateBank || 0) < cost) return { ok: false, why: `传承点不够（刷新要 ${cost} 点）。` };
    l.fateBank = Math.max(0, (l.fateBank || 0) - cost);
    l.fateSpent = (l.fateSpent || 0) + cost;
  }
  const rng = typeof opts.rng === 'function' ? opts.rng : Math.random;
  const first = isFirstLife(state);
  const pool = shuffle(availableIds(l), rng);
  let pick;
  if (first && FATES[FATE_RECOMMEND]) {
    const rest = pool.filter((id) => id !== FATE_RECOMMEND);
    pick = [FATE_RECOMMEND, ...rest.slice(0, 2)];
  } else {
    pick = pool.slice(0, 3);
    // 上一世刚走过的那张，尽量别原样再摆一遍（池子够大时）
    const last = l.fateLast || (l.fateSeen && Object.keys(l.fateSeen).slice(-1)[0]) || '';
    if (last && pick.length && pick[0] === last && pool.length > 3) {
      const alt = pool.find((id) => !pick.includes(id));
      if (alt) pick[0] = alt;
    }
    // 已解锁的传承命格：有机会出现在三张里，让多周目真的看得到
    const rares = pool.filter((id) => FATES[id] && FATES[id].tier === 'rare' && !pick.includes(id));
    const hasRare = pick.some((id) => FATES[id] && FATES[id].tier === 'rare');
    if (!hasRare && rares.length && num(rng(), 0) < 0.5) {
      pick[pick.length - 1] = rares[0];
    }
  }
  l.fateOffers = pick.filter(isFate).slice(0, 3);
  l.fateOfferedAt = l.year;
  return { ok: true, offers: l.fateOffers.slice(), firstLife: first, bank: l.fateBank || 0 };
}

/** 当前三张（没有就先摇一次；老档也不会被强行改数值，只是有得选） */
export function offers(state, opts = {}) {
  const l = L(state);
  if (!Array.isArray(l.fateOffers) || l.fateOffers.length < 3 || l.fateOffers.some((id) => !isFate(id))) {
    rollFates(state, opts);
  }
  return l.fateOffers.filter(isFate).map((id) => FATES[id]);
}

export function skipFate(state) {
  const l = L(state);
  if (l.fateCard) return { ok: false, why: '这一世命格已定。' };
  l.fateCardSkipped = true;
  return { ok: true };
}

/** 把命格自带的天赋写进灵根（测灵根之后也会再补一次，幂等） */
export function sync(state) {
  const l = state && state.life;
  if (!l || !isFate(l.fateCard)) return false;
  const sp = state.spirit;
  if (!sp || typeof sp !== 'object') return false;
  const def = FATES[l.fateCard];
  if (!def.trait) return false;
  if (!Array.isArray(sp.traits)) sp.traits = [];
  if (sp.traits.some((t) => t && t.id === def.trait.id)) return false;
  sp.traits.push({ ...def.trait, fate: def.id });
  return true;
}

function addOldDebt(state) {
  const l = L(state);
  life.ledgerAdd(state, {
    id: 'fate_old_debt',
    chain: 'fate_old',
    kind: 'pact',
    name: '山门',
    amount: 1,
    due: l.year + 12,
    scene: 'any',
    note: '你带着前世的旧账上山，山门记着。到日子前，得有个交代。',
  });
}

/** 定下命格：开局属性 / 天赋 / 特殊账本落账。返回 { ok, fate }。 */
export function chooseFate(state, id, opts = {}) {
  const l = L(state);
  if (l.fateCard) return { ok: false, why: '这一世命格已定。' };
  const def = FATES[id];
  if (!def) return { ok: false, why: '没有这个命格。' };
  if (!Array.isArray(l.fateOffers) || l.fateOffers.length < 3) offers(state, opts);
  if (!opts.force && !l.fateOffers.includes(id)) return { ok: false, why: '只能从这一世的三张命格里选。' };
  if (def.tier === 'rare' && !l.fateUnlocked[id]) {
    return { ok: false, why: '这是传承命格，得先在命格页用 1 点传承点解锁。' };
  }
  l.fateCard = id;
  l.fatePickedAt = l.year;
  l.fateCardSkipped = false;
  l.fateSeen = l.fateSeen && typeof l.fateSeen === 'object' ? l.fateSeen : {};
  l.fateSeen[id] = (l.fateSeen[id] || 0) + 1;

  const st = def.start || {};
  if (st.span) l.span = Math.max(l.year + 1, (l.span || 80) + num(st.span));
  if (st.wu) l.wu = Math.max(0, (l.wu || 0) + num(st.wu));
  if (st.swordIntent) l.swordIntent = clamp((l.swordIntent || 0) + num(st.swordIntent), 0, 30);
  if (st.lingshi) l.lingshi = Math.max(0, (l.lingshi || 0) + num(st.lingshi));
  if (st.karma) l.karma = Math.max(0, (l.karma || 0) + num(st.karma));
  if (st.expSave) l.expSave = (l.expSave || 0) + num(st.expSave);
  if (st.herb) {
    l.bag = l.bag || {};
    l.bag.herb = (l.bag.herb || 0) + num(st.herb);
  }
  if (mods(state).oldDebt) addOldDebt(state);
  sync(state);
  life.log(state, 'omen', `命格既定 · ${def.name}：${def.good.title}，${def.bad.title}。`);
  return { ok: true, fate: def };
}

/** 用 1 点传承点永久解锁一个传承命格（记在本世，随遗泽带走） */
export function unlockFate(state, id) {
  const l = L(state);
  const def = FATES[id];
  if (!def) return { ok: false, why: '没有这个命格。' };
  if (def.tier !== 'rare') return { ok: false, why: '常命不需要解锁。' };
  if (l.fateUnlocked && l.fateUnlocked[id]) return { ok: false, why: '这个命格已经解锁了。' };
  const cost = num(def.unlockCost, FATE_RULES.unlockCost);
  if ((l.fateBank || 0) < cost) return { ok: false, why: `传承点不够（解锁要 ${cost} 点）。` };
  l.fateBank = Math.max(0, (l.fateBank || 0) - cost);
  l.fateSpent = (l.fateSpent || 0) + cost;
  if (!l.fateUnlocked || typeof l.fateUnlocked !== 'object') l.fateUnlocked = {};
  l.fateUnlocked[id] = 1;
  life.log(state, 'omen', `你用 ${cost} 点传承，解开了命格「${def.name}」。`);
  return { ok: true, fate: def };
}

export function unlockInfo(state, id) {
  const l = state && state.life;
  const def = FATES[id];
  const cost = num(def && def.unlockCost, FATE_RULES.unlockCost);
  const unlocked = !!(def && def.tier === 'rare' && l && l.fateUnlocked && l.fateUnlocked[id]);
  return { rare: !!(def && def.tier === 'rare'), unlocked, cost, can: !!(def && def.tier === 'rare' && !unlocked && ((l && l.fateBank) || 0) >= cost) };
}

export function seenCount(state, id) {
  const l = state && state.life;
  return (l && l.fateSeen && num(l.fateSeen[id])) || 0;
}

/** 一世结束能挣到多少传承点（写进 K-09 遗泽） */
export function earnedPoints(state) {
  const l = L(state);
  const p = FATE_RULES.points;
  let n = 0;
  if (num(l.year) >= p.surviveYear) n += 1;
  if (life.realmIndex(state) >= p.realmAt) n += 1;
  if (state.tribulation || (l.story && l.story.flags && l.story.flags.departed) || (l.flags && l.flags.endingRecorded)) n += 1;
  return n;
}

/** relicOf 用：把这一世命格折成下一世能读的遗泽字段（幂等，不读旧遗泽） */
export function lineageRecord(state) {
  const l = L(state);
  const earned = earnedPoints(state);
  const base = Math.max(num(l.fateBaseBank), num(l.fateBank) + num(l.fateSpent));
  const bank = Math.max(0, base - num(l.fateSpent) + earned);
  return {
    key: isFate(l.fateCard) ? l.fateCard : '',
    seen: { ...(l.fateSeen || {}) },
    unlocked: { ...(l.fateUnlocked || {}) },
    bank,
    earned,
    last: isFate(l.fateCard) ? l.fateCard : (l.fateLast || ''),
  };
}

/** applyLineage 用：读遗泽里的命格字段（老遗泽没有就全空/0） */
export function lineageFromRelic(r) {
  const f = r && r.fates && typeof r.fates === 'object' ? r.fates : {};
  return {
    bank: Math.max(0, Math.round(num(f.bank))),
    seen: f.seen && typeof f.seen === 'object' ? { ...f.seen } : {},
    unlocked: f.unlocked && typeof f.unlocked === 'object' ? { ...f.unlocked } : {},
    last: typeof f.last === 'string' ? f.last : '',
  };
}

/* ------------------------------ 数值 / 规则钩子 ------------------------------ */

export function favorMul(state) {
  const m = mods(state);
  return clamp(num(m.favorMul, 1), FATE_RULES.favorMulMin, FATE_RULES.favorMulMax);
}

export function lingshiMul(state) {
  return clamp(num(mods(state).lingshiMul, 1), 0.25, 3);
}

export function meritMul(state) {
  const m = mods(state);
  const l = L(state);
  let mul = num(m.meritMul, 1);
  if (m.splitAt) {
    if (l.year < m.splitAt) mul *= num(m.meritMulEarly, 1);
    else mul *= num(m.meritMulLate, 1);
  }
  if (m.soloMeritMul) {
    const partyN = ((l.party && l.party.ids) || []).length;
    if (!partyN) mul *= m.soloMeritMul;
  }
  return clamp(mul, 0.25, 3);
}

export function secludeMul(state) {
  return clamp(num(mods(state).secludeMul, 1), 0.5, 3);
}

export function pillSpanMul(state) {
  return clamp(num(mods(state).pillSpanMul, 1), 0.25, 2);
}

export function pillDiminishHalf(state) {
  return !!mods(state).pillDiminishHalf;
}

export function tribAdd(state) {
  const m = mods(state);
  const l = L(state);
  let add = num(m.tribAdd);
  if (m.tribAddLate && l.year >= num(m.splitAt, 40)) add += num(m.tribAddLate);
  return add;
}

export function gateRatio(state) {
  const r = num(mods(state).gateRatio, 0.4);
  return clamp(r, 0.1, 0.9);
}

export function fleeYearCut(state) {
  return Math.max(0, num(mods(state).fleeYearCut));
}

export function settleLingshiMul(state) {
  return clamp(num(mods(state).settleLingshiMul, 1), 0.5, 3);
}

export function treasureLingshiMul(state) {
  return clamp(num(mods(state).treasureLingshiMul, 1), 0.5, 3);
}

export function settleMerit(state) {
  return Math.max(0, num(mods(state).settleMerit));
}

export function moodUpMul(state) {
  return clamp(num(mods(state).moodUpMul, 1), 1, 3);
}

export function woundSoften(state) {
  return !!mods(state).woundSoften;
}

export function pillHealWound(state) {
  return !!mods(state).pillHealWound;
}

export function fuyuanWard(state, rng) {
  if (!mods(state).fuyuanWard) return false;
  const r = typeof rng === 'function' ? rng : Math.random;
  return num(r(), 1) < FATE_RULES.fuyuanWard;
}

export function refuseRule(state) {
  const m = mods(state);
  return {
    voidRefuse: !!m.refuseVoid,
    extraKarma: Math.max(0, num(m.refuseExtraKarma)),
    extraFavor: Math.min(0, num(m.refuseExtraFavor)),
  };
}

export function hasParty(state) {
  const l = L(state);
  return !!((l.party && l.party.ids && l.party.ids.length));
}

export function duelAtkMul(state) {
  const def = current(state);
  if (!def) return 1;
  const c = def.combat || {};
  if (c.partyAtk != null && hasParty(state)) return c.partyAtk;
  return num(c.atk, 1);
}

export function duelCritAdd(state) {
  const def = current(state);
  return def && def.combat ? num(def.combat.crit) : 0;
}

export function duelBadge(state) {
  const def = current(state);
  if (!def) return null;
  return { id: def.id, name: def.name, glyph: def.glyph };
}

/* ------------------------------ 结局钩子 ------------------------------ */

export function heirAllowed(state) {
  return !mods(state).heirLocked;
}

/** 情种：没有徒弟时，亲疏 ≥85 的生死之交可以替你续下「传」 */
export function heirViaSworn(state) {
  if (!mods(state).heirViaSworn) return null;
  const l = L(state);
  const ids = Object.keys(l.people || {});
  let best = null;
  for (const id of ids) {
    const p = l.people[id];
    const fav = num(p && p.favor);
    if (fav < 85) continue;
    if (!best || fav > best.favor) best = { id, favor: fav };
  }
  if (!best) return null;
  let name = best.id;
  try {
    const d = life.personDefOf(state, best.id);
    if (d && d.name) name = d.name;
  } catch { /* 人物志读不到就退回 id */ }
  return { id: best.id, name, favor: best.favor };
}

export function endingLine(state) {
  const def = current(state);
  return def ? def.endingLine || '' : '';
}

/* ------------------------------ 事件权重 / 择卡 ------------------------------ */

const RX = {
  sword: /剑|剑冢|拔剑|试剑|剑灵|无锋|焚心|断水/,
  alchemy: /丹|炉|炼|火候|炸炉|方子/,
  herb: /药|草|采药|药圃|草药|瘴|毒/,
  dan: /炼丹|成丹|丹方|服丹|丹药/,
  money: /灵石|钱|买卖|工钱|铺子|百宝阁|贩|价钱/,
  ledger: /账|债|欠|还|人情|旧账|了结/,
  lore: /藏经|经卷|经书|残卷|残页|书页|抄本|抄经|古卷|旧卷|典册|字帖|碑文|卷轴/,
  study: /抄经|读书|考校|先生|学堂|悟道/,
  social: /同门|朋友|友人|好友|师父|师傅|师兄|师姐|师弟|师妹|徒弟|弟子|亲人|家人|相亲|情意|嫁|娶|送别|交心|同行|夜话|作伴|结伴|人情/,
  road: /路|山道|出门|远行|游历|江湖|经商|关上/,
  demon: /魔|心魔|血|邪|煞/,
  grudge: /仇|讨债|报仇|寻仇|记恨/,
  trib: /雷|渡劫|登台/,
  seclude: /闭关|静修|清修|洞府|打坐|守一/,
  solo: /独|一人|孤|自己|独自/,
};

export function cardTags(card, titleOnly = false) {
  const tags = new Set();
  if (!card) return tags;
  const id = String(card.id || '');
  const text = titleOnly ? String(card.title || '') : `${card.title || ''} ${typeof card.body === 'string' ? card.body : ''}`;
  if (/^lg_/.test(id)) { tags.add('ledger'); tags.add('event'); }
  if (/^o_/.test(id)) { tags.add('event'); }
  if (/^sp_/.test(id)) { tags.add('spirit'); }
  if (/^w_/.test(id)) { tags.add('way'); }
  if (/^dg_|^dc_|^ts_/.test(id)) { tags.add('echo'); tags.add('event'); }
  if (/^a2_|^a2e/.test(id)) tags.add('mid');
  if (/^c_/.test(id)) { tags.add('event'); tags.add('ledger'); }
  if (card.early) tags.add('early');
  if (card.way) { tags.add('way'); tags.add(`way:${card.way}`); }
  if (card.way === 'sword') tags.add('sword');
  if (card.origin) tags.add('origin');
  if (card.chain) tags.add('event');
  if (card.trial) { tags.add('trial'); tags.add('shijing'); }
  if (card.ledger) tags.add('ledger');
  if (card.npc) tags.add('npc');
  if (card.ageMax && card.ageMax <= 28) tags.add('early');
  if (card.ageMin && card.ageMin >= 38) tags.add('late');
  if (card.scenes && card.scenes.includes('library')) tags.add('lore');
  if (card.scenes && card.scenes.includes('forest')) tags.add('herb');
  if (card.scenes && card.scenes.includes('sword')) tags.add('sword');
  if (card.scenes && card.scenes.includes('alchemy')) tags.add('alchemy');
  if (card.scenes && card.scenes.includes('tribulation')) tags.add('trib');
  if (card.duel) tags.add('duel');
  for (const [k, rx] of Object.entries(RX)) {
    if (rx.test(text)) tags.add(k);
  }
  if (tags.has('grudge') || tags.has('demon')) tags.add('solo');
  if (!tags.size) tags.add('event');
  return tags;
}

/** 命格把某类事件的权重抬高或压低：1 = 原样；无命格时不会走到这里。 */
export function weightOf(state, card) {
  const def = current(state);
  if (!def || !def.bias) return 1;
  const tags = cardTags(card);
  let w = 1;
  for (const [tag, mul] of Object.entries(def.bias)) {
    if (tags.has(tag)) w *= num(mul, 1);
  }
  return clamp(w, 0.05, 6);
}

/** 带命格权重的抽卡；没选命格时与原来完全同一套均匀抽（同一个随机数消耗） */
export function weightedPick(state, arr) {
  if (!Array.isArray(arr) || !arr.length) return null;
  const def = current(state);
  if (!def || !def.bias) return arr[Math.floor(Math.random() * arr.length)];
  const ws = arr.map((c) => weightOf(state, c));
  let total = 0;
  for (const w of ws) total += w;
  let r = Math.random() * total;
  for (let i = 0; i < arr.length; i += 1) {
    r -= ws[i];
    if (r <= 0) return arr[i];
  }
  return arr[arr.length - 1];
}

/* ------------------------------ 事件里的命格抉择 ------------------------------ */

function tagPick(tags) {
  return {
    sword: tags.has('sword') || tags.has('duel'),
    herb: tags.has('herb') || tags.has('alchemy') || tags.has('dan'),
    social: tags.has('social') || tags.has('npc') || tags.has('mind'),
    lone: tags.has('grudge') || tags.has('demon') || tags.has('solo'),
    lucky: tags.has('early') || tags.has('road') || tags.has('event') || tags.has('gift'),
    money: tags.has('money') || tags.has('ledger') || tags.has('work'),
    lore: tags.has('lore') || tags.has('study') || tags.has('echo'),
    early: tags.has('early') || tags.has('origin') || tags.has('study'),
    late: tags.has('late') || tags.has('mid') || tags.has('trial'),
    love: tags.has('social') || tags.has('npc') || tags.has('mind') || tags.has('way:fate'),
    alch: tags.has('alchemy') || tags.has('dan') || tags.has('herb'),
    road: tags.has('road') || tags.has('travel') || tags.has('ledger') || tags.has('shijing'),
    sit: tags.has('seclude') || tags.has('mountain') || tags.has('chapter'),
  };
}

function fateOption(state, card, def) {
  // 命格抉择只看卡的明面主题（标题/结构化字段/场景），不因正文提了一嘴「剑」「药」就硬塞选项。
  const tags = cardTags(card, true);
  const t = tagPick(tags);
  const id = def.id;
  const addChoice = (s) => bump(s, 'choice');
  const logIt = (s, text, kind = 'deed') => life.log(s, kind, text);
  const favorWho = (s, n) => {
    const l = L(s);
    let who = card.npc || (l.fate && l.fate.id) || null;
    if (!who) {
      // 卡上没有点名的人：落在眼下最亲近的那一位（或本世同行者）身上
      const keys = Object.keys(l.people || {})
        .filter((id) => l.people[id] && (Number(l.people[id].favor) || 0) > 0)
        .sort((a, b) => (Number(l.people[b].favor) || 0) - (Number(l.people[a].favor) || 0));
      who = keys[0] || (l.folk && l.folk[0] && l.folk[0].id) || 'shen';
    }
    if (who) life.addFavor(s, who, n);
  };
  switch (id) {
    case 'jiangu':
      if (!t.sword) return null;
      return {
        t: '以骨试剑（−1 年 · 剑意 +2）',
        res: '你顺着骨头里那声剑鸣抬手。招式是生来的，接得比想的稳。',
        fate: id,
        fx: (s) => {
          life.spend(s, 1);
          const got = life.addIntent(s, 2);
          addChoice(s);
          logIt(s, `你依「剑骨」硬接了这一下。剑意 +${got || 2}。`);
        },
      };
    case 'yaoren':
      if (!t.herb) return null;
      return {
        t: '以血养药（−1 年 · 药 +2 · 养好一处旧伤）',
        res: '你划开指尖，把血滴进药里。草叶以看得见的速度舒展开。',
        fate: id,
        fx: (s) => {
          life.spend(s, 1);
          life.addItem(s, 'herb', 2);
          life.healWound(s);
          addChoice(s);
          logIt(s, '你以血养药：药 +2，一处旧伤也合上了。');
        },
      };
    case 'tiansha':
      if (t.social) {
        return {
          t: '断这一缘（亲疏 −10 · 剑意 +2）',
          res: '你把那点软意咽了回去。对方愣在原地，你先转身。',
          fate: id,
          fx: (s) => {
            favorWho(s, -10);
            life.addIntent(s, 2);
            addChoice(s);
            logIt(s, '天煞孤星：你亲手断了这一缘。剑意 +2。', 'omen');
          },
        };
      }
      if (t.lone) {
        return {
          t: '一人了断（−1 年 · 道行 +6 · 业 −1）',
          res: '没有叫任何人。你把袖子挽起来，一个人把这件事做完了。',
          fate: id,
          fx: (s) => {
            life.spend(s, 1);
            life.gainMerit(s, 6);
            const l = L(s);
            l.karma = Math.max(0, (l.karma || 0) - 1);
            addChoice(s);
            logIt(s, '天煞孤星：你一个人了断了这件事。道行 +6，业 −1。');
          },
        };
      }
      return null;
    case 'fuyuan':
      if (t.social && !t.lucky) {
        return {
          t: '分一份福（亲疏 +6 · 道行 +2）',
          res: '你把手里的福气分了一半出去。对方记下了。',
          fate: id,
          fx: (s) => {
            favorWho(s, 6);
            life.gainMerit(s, 2);
            addChoice(s);
            logIt(s, '福缘深厚：你把福气分出去一份。');
          },
        };
      }
      if (!t.lucky && !t.road && !tags.has('event')) return null;
      return {
        t: '顺福缘走（−1 年 · 灵石 +12 · 悟 +1）',
        res: '你顺着那点说不清的直觉多走了半步。石缝里果然压着东西。',
        fate: id,
        fx: (s) => {
          life.spend(s, 1);
          life.addLingshi(s, 12);
          const l = L(s);
          l.wu = (l.wu || 0) + 1;
          addChoice(s);
          logIt(s, '福缘深厚：你顺着那点气运多走了半步。灵石 +12，悟 +1。');
        },
      };
    case 'shoucai':
      if (!t.money && !t.social) return null;
      return {
        t: '先算利钱（灵石 +8 · 亲疏 −2）',
        res: '你先在心里把账算了一遍，才抬头说话。该拿的一文没少。',
        fate: id,
        fx: (s) => {
          life.addLingshi(s, 8);
          favorWho(s, -2);
          addChoice(s);
          logIt(s, '守财奴：你先把利钱算足了。灵石 +8。');
        },
      };
    case 'canjuan':
      if (!t.lore) return null;
      return {
        t: '翻到残卷背面（−1 年 · 悟 +2 · 道行 +4）',
        res: '纸背还有半行字，墨比正面淡，像是写的人自己也拿不准。',
        fate: id,
        fx: (s) => {
          life.spend(s, 1);
          const l = L(s);
          l.wu = (l.wu || 0) + 2;
          life.gainMerit(s, 4);
          addChoice(s);
          logIt(s, '残卷命格：你翻到纸背那半行。悟 +2，道行 +4。');
        },
      };
    case 'zaohui':
      if (!t.early) return null;
      return {
        t: '先说破（道行 +4 · 悟 +1 · 亲疏 −3）',
        res: '你把后面的关节一口气说破。众人还没回过神来，你已经把话收住。',
        fate: id,
        fx: (s) => {
          life.gainMerit(s, 4);
          const l = L(s);
          l.wu = (l.wu || 0) + 1;
          favorWho(s, -3);
          addChoice(s);
          logIt(s, '早慧：你一口气说破了关节。道行 +4，悟 +1。');
        },
      };
    case 'wancheng':
      if (!t.late) return null;
      return {
        t: '再等十年（−2 年 · 寿元 +4 · 道行 +6）',
        res: '你没有马上动手。柴要烧透才旺，你比谁都清楚。',
        fate: id,
        fx: (s) => {
          life.spend(s, 2);
          life.addSpanYears(s, 4);
          life.gainMerit(s, 6);
          addChoice(s);
          logIt(s, '晚成：你按住了性子。寿元 +4、道行 +6。');
        },
      };
    case 'qingzhong':
      if (!t.love && !t.social) return null;
      return {
        t: '把话说透（亲疏 +10 · −1 年）',
        res: '你把藏在心里的那句话说了。说出口以后，反倒轻了。',
        fate: id,
        fx: (s) => {
          life.spend(s, 1);
          favorWho(s, 10);
          addChoice(s);
          logIt(s, '情种：你把话说透了。亲疏 +10。');
        },
      };
    case 'danxin':
      if (!t.alch) return null;
      return {
        t: '守这一炉火（−1 年 · 悟 +2 · 道行 +3）',
        res: '你没有离炉，盯住火色最暗的那一息。炉里传来一声轻响。',
        fate: id,
        fx: (s) => {
          life.spend(s, 1);
          const l = L(s);
          l.wu = (l.wu || 0) + 2;
          life.gainMerit(s, 3);
          addChoice(s);
          logIt(s, '丹心：你守住了这一炉火。悟 +2，道行 +3。');
        },
      };
    case 'jianghu':
      if (!t.road && !t.social) return null;
      return {
        t: '走野路绕开（灵石 +6 · 亲疏 −2）',
        res: '你认得一条不在舆图上的小路。绕出去的时候，顺手捡了点东西。',
        fate: id,
        fx: (s) => {
          life.addLingshi(s, 6);
          favorWho(s, -2);
          addChoice(s);
          logIt(s, '江湖客：你走了条野路。灵石 +6。');
        },
      };
    case 'kuxiu':
      if (!t.sit && !tags.has('seclude')) return null;
      return {
        t: '闭死关（−2 年 · 道行 +10 · 悟 +1）',
        res: '你把门从里面顶上。这两年，外头的事与你无关。',
        fate: id,
        fx: (s) => {
          life.spend(s, 2);
          life.gainMerit(s, 10);
          const l = L(s);
          l.wu = (l.wu || 0) + 1;
          addChoice(s);
          logIt(s, '苦修者：你闭了两年死关。道行 +10，悟 +1。');
        },
      };
    case 'wuzi':
      if (!t.lore && !t.money) return null;
      return {
        t: '不写名字（业 −1 · 亲疏 −4）',
        res: '你把手缩了回来。名册上那一行空着，像从来没有人来过。',
        fate: id,
        fx: (s) => {
          const l = L(s);
          l.karma = Math.max(0, (l.karma || 0) - 1);
          favorWho(s, -4);
          addChoice(s);
          logIt(s, '无字命：你没有把名字写上去。业 −1。');
        },
      };
    case 'chengye':
      if (!t.money && !t.lore) return null;
      return {
        t: '接下旧账（记一笔账 · 道行 +8）',
        res: '你把那笔没人认的旧账翻过来，写上了自己的名字。',
        fate: id,
        fx: (s) => {
          const l = L(s);
          life.ledgerAdd(s, {
            id: `fate_choice_${l.year}_${l.drawN || 0}`,
            chain: 'fate_choice',
            kind: 'pact',
            name: '山门旧账',
            amount: 1,
            due: l.year + 8,
            scene: 'any',
            note: '承业命格：你主动把一笔旧账接到了自己名下。',
          });
          life.gainMerit(s, 8);
          addChoice(s);
          logIt(s, '承业：你接下了一笔旧账。道行 +8。');
        },
      };
    default:
      return null;
  }
}

/** 同一张事件卡，在不同命格下会多出不同的「命格抉择」。没有命格 / 已有命格选项时不注入。 */
export function fateOptionFor(state, card) {
  const def = current(state);
  if (!def || !card || card.debug) return null;
  if (card.act || card.chapterIntro) return null; // 主线幕与换章不抢叙事
  if (!Array.isArray(card.opts) || card.opts.length < 1) return null;
  if (card.opts.some((o) => o && o.fate)) return null;
  if (card.id === 'fate_pick') return null;
  if (card.id === 'goal_pick') return null; // 立愿卡保持干净的四愿，不塞命格选项
  // 命格抉择是稀客：同一年只给一张卡，两次之间至少隔 3 年；同一张卡刷新续玩仍可看到。
  const l = L(state);
  const year = Number(l.year) || 0;
  const sameCard = l.fateOptYear === year && l.fateOptCardId === card.id;
  if (!sameCard) {
    if (l.fateOptLast != null && year - Number(l.fateOptLast) < 3) return null;
    if (l.fateOptYear === year) return null;
  }
  const opt = fateOption(state, card, def);
  if (opt) {
    l.fateOptYear = year;
    l.fateOptLast = year;
    l.fateOptCardId = card.id || '';
  }
  return opt;
}

/* ------------------------------ 账本联动 ------------------------------ */

export function ledgerOffer(state, e, chainLocked = false) {
  const def = current(state);
  const l = L(state);
  if (!def || !e) return null;
  const id = def.id;
  const who = e.name || '那个人';
  if (chainLocked && (id === 'shoucai' || id === 'tiansha')) return null;
  if (id === 'shoucai' && (e.kind === 'debt' || e.kind === 'favor')) {
    const base = Math.max(2, (e.amount || 1) * 2);
    const extra = Math.round(base * lingshiMul(state));
    return {
      key: 'fate',
      label: `加收利钱（灵石 +${extra} · 亲疏 −4）`,
      ok: true,
      note: '守财奴：把这一笔的利钱先算足。账清了，人也得罪了一点。',
    };
  }
  if (id === 'canjuan' && !e.fateRead) {
    return {
      key: 'fate',
      label: '翻旧账背面（−1 年 · 悟 +1 · 道行 +3）',
      ok: true,
      note: '残卷命格：旧账背面还有半行别人没写下的字。',
    };
  }
  if (id === 'fuyuan' && e.who && !e.fateHelp && (l.lingshi || 0) >= 2) {
    return {
      key: 'fate',
      label: '先帮一把（灵石 −2 · 亲疏 +5 · 道行 +2）',
      ok: true,
      note: '福缘深厚：你先伸手，福气才会回头。',
    };
  }
  if (id === 'qingzhong' && e.who && !e.fateTalk) {
    return {
      key: 'fate',
      label: '把话说开（−1 年 · 亲疏 +10）',
      ok: true,
      note: '情种：有些话不说，会压很多年。',
    };
  }
  if (id === 'tiansha' && e.kind === 'grudge' && !e.fateSolo) {
    return {
      key: 'fate',
      label: '一刀两断（剑意 +2 · 业 +1 · 账清）',
      ok: true,
      note: '天煞孤星：不赔礼，不绕弯，只留刀口。',
    };
  }
  return null;
}

/** 执行命格的账本专属动作；不是命格动作返回 null 交给 life.ledgerAct 的原有分支。 */
export function ledgerAct(state, e, opts = {}) {
  const def = current(state);
  if (!def || !e) return null;
  const id = def.id;
  const who = e.name || '那个人';
  const l = L(state);
  if (opts.chainLock) {
    if (id === 'shoucai' || id === 'tiansha') {
      return { ok: false, msg: '链上的旧事还没找上门：等它自己来过，或到期之后再动。' };
    }
  }
  if (id === 'shoucai' && (e.kind === 'debt' || e.kind === 'favor')) {
    const base = Math.max(2, (e.amount || 1) * 2);
    const got = life.addLingshi(state, base);
    if (e.who) life.addFavor(state, e.who, -4);
    life.ledgerSettle(state, e.id);
    life.log(state, 'deed', `你按守财奴的规矩，向${who}加收了 ${got} 块灵石的利钱。账清了，人也没那么亲近了。`, e.who);
    return { ok: true, msg: `利钱加收：灵石 +${got}，账清。亲疏 −4。` };
  }
  if (id === 'canjuan' && !e.fateRead) {
    e.fateRead = 1;
    life.spend(state, 1);
    l.wu = (l.wu || 0) + 1;
    life.gainMerit(state, 3);
    life.log(state, 'omen', `你把${who}那笔旧账翻过来，背面还有半行字。悟 +1，道行 +3。`, e.who);
    return { ok: true, msg: '翻到旧账背面：悟 +1，道行 +3。账还挂着。' };
  }
  if (id === 'fuyuan' && e.who && !e.fateHelp) {
    if (!life.spendLingshi(state, 2)) return { ok: false, msg: '袋里不足 2 块灵石。' };
    e.fateHelp = 1;
    life.addFavor(state, e.who, 5);
    life.gainMerit(state, 2);
    life.log(state, 'deed', `你先替${who}垫了 2 块灵石。亲疏 +5，道行 +2。`, e.who);
    return { ok: true, msg: '先帮了一把：亲疏 +5，道行 +2。账还挂着。' };
  }
  if (id === 'qingzhong' && e.who && !e.fateTalk) {
    e.fateTalk = 1;
    life.spend(state, 1);
    life.addFavor(state, e.who, 10);
    life.log(state, 'bond', `你把和${who}之间那句话说开了。亲疏 +10。`, e.who);
    return { ok: true, msg: '把话说开：亲疏 +10。账还挂着。' };
  }
  if (id === 'tiansha' && e.kind === 'grudge' && !e.fateSolo) {
    e.fateSolo = 1;
    life.addIntent(state, 2);
    l.karma = (l.karma || 0) + 1;
    life.ledgerSettle(state, e.id);
    life.log(state, 'omen', `你没有给${who}赔礼，也没有躲。一刀两断，账清了。`, e.who);
    return { ok: true, msg: '一刀两断：剑意 +2，业 +1，账清。' };
  }
  return null;
}

/* ------------------------------ 面板摘要 ------------------------------ */

export function summary(state) {
  const l = L(state);
  const def = current(state);
  return {
    fate: def,
    bank: l.fateBank || 0,
    spent: l.fateSpent || 0,
    offers: (l.fateOffers || []).filter(isFate),
    skipped: !!l.fateCardSkipped,
    firstLife: isFirstLife(state),
    seen: { ...(l.fateSeen || {}) },
    unlocked: { ...(l.fateUnlocked || {}) },
    acts: { ...(l.fateActs || {}) },
    earnedThisLife: earnedPoints(state),
  };
}
