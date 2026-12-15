/* 灵墟 · 宗门这一层（长老 / 徒弟 / 出门历练）
 * ------------------------------------------------------------
 * 金丹之后，山门会给你一个位子。位子不是奖励，是换了一种活法：
 *   你的道行开始按年涨，但你的时间不再全是自己的。
 * 徒弟会自己长大——你拦住他几次，他就长成什么样的人。
 * 出门历练不给你战斗力，只给你遇到的人、看见的东西，和"你不在的这几年"。
 * 这一层不碰画面，只出数据；面板在 scenes.js。
 */
import * as life from './life.js';
import * as arts from './arts.js';
import * as craft from './craft.js';
import * as codex from './codex.js';
import * as vitals from './vitals.js';
import { ELDER_TITLES, DISCIPLES, DISCIPLE_EVENTS } from './data_sect.js';
import { EXPEDITIONS } from './data_expedition.js';
import { drawRoadRisk } from './data_road.js';

export const ELDER_MIN_INDEX = 2; // 金丹
const rankIndex = (state) => Math.max(0, life.RANKS.indexOf(life.rankOf(state)));

/* ------------------------------- 通用结算 ------------------------------- */
/* 数据文件里的 eff 只写"意图"，算账都在这里，免得两份数据各写一套。 */
export function applyEff(state, eff) {
  if (!eff) return [];
  const l = life.ensure(state);
  const out = [];
  if (eff.years) {
    life.spend(state, Math.max(0, eff.years));
    out.push(`又过 ${eff.years} 年`);
  }
  if (eff.merit) {
    state.merit = (state.merit || 0) + eff.merit;
    out.push(`${eff.merit > 0 ? '道行 +' : '道行 '}${eff.merit}`);
  }
  if (eff.wu) {
    l.wu += eff.wu;
    out.push(`悟 +${eff.wu}`);
  }
  if (eff.karma) {
    l.karma = Math.max(0, (l.karma || 0) + eff.karma);
    out.push(`业 ${eff.karma > 0 ? '+' : ''}${eff.karma}`);
  }
  if (eff.items) {
    for (const [k, n] of Object.entries(eff.items)) {
      if (!n) continue;
      life.addItem(state, k, n);
      const nm = (life.ITEMS[k] && life.ITEMS[k].name) || k;
      out.push(`${nm}${n > 0 ? '+' : ''}${n}`);
    }
  }
  if (eff.bond) {
    for (const [k, n] of Object.entries(eff.bond)) {
      if (!n) continue;
      if (k === 'd' && l.disciple) {
        l.disciple.aff = (l.disciple.aff || 0) + n;
        out.push(n > 0 ? `${l.disciple.name}记着这份好` : `${l.disciple.name}记着这笔账`);
      } else life.bond(state, k, n);
    }
  }
  if (eff.disc && l.disciple) {
    l.disciple.aff = (l.disciple.aff || 0) + eff.disc;
    if (eff.disc < 0) l.disciple.need = Math.max(0, (l.disciple.need || 0) + 1);
  }
  if (eff.flag) l.flags[eff.flag] = 1;
  if (Array.isArray(eff.log) && eff.log.length === 2) {
    life.log(state, eff.log[0], eff.log[1]);
  }
  return out;
}

const pick = (arr) => (arr && arr.length ? arr[Math.floor(Math.random() * arr.length)] : null);

/* ------------------------------- 长老 ------------------------------- */
export function elderOpen(state) {
  return rankIndex(state) >= ELDER_MIN_INDEX;
}

export function elderWhy(state) {
  if (life.ensure(state).elder) return `你已经是${life.ensure(state).elder.name}了。`;
  if (!elderOpen(state)) {
    const need = life.RANKS[ELDER_MIN_INDEX];
    return `山门不收还没结丹的人做长老。你离${need.name}还差 ${Math.max(0, need.at - (state.merit || 0))} 道行。`;
  }
  return '';
}

export function elderOptions() {
  return ELDER_TITLES.slice();
}

export function becomeElder(state, id) {
  const t = ELDER_TITLES.find((x) => x.id === id);
  if (!t) return { ok: false, why: '没有这个位子。' };
  if (!elderOpen(state)) return { ok: false, why: elderWhy(state) };
  if (life.ensure(state).elder) return { ok: false, why: '你已经有位子了。' };
  life.setElder(state, { id: t.id, name: t.name, bonus: t.bonus || {} });
  // 位子带一点人情：接了位子，有人就跟你站在一边了
  if (t.bonus && t.bonus.bond) for (const [k, n] of Object.entries(t.bonus.bond)) if (n) life.bond(state, k, n);
  // 位子不只给年俸：山门会把这个位子上"该会的那一门"传给你
  const gift = arts.awardFromElder(state, t.id);
  return { ok: true, elder: life.ensure(state).elder, gift: gift || null };
}

/* ------------------------------- 徒弟 ------------------------------- */
export function discipleOpen(state) {
  const l = life.ensure(state);
  return !!(l.elder && !l.disciple);
}

export function canTakeDisciple(state) {
  const l = life.ensure(state);
  if (!l.elder) return { ok: false, why: '先有位子，才有资格收徒。' };
  if (l.disciple) return { ok: false, why: `你已经有一个徒弟了，${l.disciple.name}。` };
  if (life.yearsLeft(state) <= 10) return { ok: false, why: '你剩下的年岁，教不完一个人。' };
  return { ok: true };
}

export function disciplePool(state) {
  const l = life.ensure(state);
  const taken = l.disciple ? [l.disciple.id] : [];
  return DISCIPLES.filter((c) => !taken.includes(c.id)).slice(0, 3);
}

export function takeDisciple(state, id) {
  const c = DISCIPLES.find((x) => x.id === id);
  if (!c) return { ok: false, why: '没有这个人。' };
  const gate = canTakeDisciple(state);
  if (!gate.ok) return gate;
  life.setDisciple(state, c, c.stages || []);
  return { ok: true, disciple: life.ensure(state).disciple };
}

/** 徒弟那边出事：每隔几年抽一次，抽到就弹一张卡。 */
export function drawDiscipleCard(state) {
  const l = life.ensure(state);
  if (!l.disciple || !l.disciple.alive) return null;
  // 徒弟"那边有事"必须有一张必来的收尾卡：need 只会被加上、以前没有任何地方清掉，
  // 一旦徒弟带伤回来（18%）或者弟子事件扣了成长，出门历练就会被 busy() 永久拦住。
  if (l.disciple.need) return careCard(state);
  const gap = (l.year - (l.disciple.lastEv || l.disciple.at)) || 0;
  const chance = gap >= 8 ? 0.75 : gap >= 5 ? 0.45 : 0.15;
  if (Math.random() > chance) return null;
  const seen = l.disciple.lseen || (l.disciple.lseen = {});
  const cands = DISCIPLE_EVENTS.filter((e) => {
    if (seen[e.id]) return false;
    return (e.stage || [0]).includes(l.disciple.stage || 0);
  });
  const e = pick(cands);
  if (!e) return null;
  l.disciple.lastEv = l.year;
  l.disciple.lseen = l.disciple.lseen || {};
  l.disciple.lseen[e.id] = 1;
  return eventFromData(state, e, '徒弟');
}

/** 徒弟带着伤或心事回来：这张卡不解决，历练就一直被拦着。 */
function careCard(state) {
  const l = life.ensure(state);
  const d = l.disciple;
  return {
    id: 'de_need',
    kicker: '徒弟',
    title: '他那边的事',
    body: `${d.name}这几天没怎么出门。上回下山的伤还没好利索，夜里咳一声，你在这屋都听得见。你要走，得先把这边了了。`,
    opts: [
      {
        t: '放下手里的事，陪他几天（一年）',
        res: `${d.name}没说谢。第二天一早，院里扫得干干净净，药也煎上了。`,
        fx: (s) => {
          life.spend(s, 1);
          const dd = life.ensure(s).disciple;
          if (!dd) return;
          dd.need = 0;
          dd.aff = (dd.aff || 0) + 2;
          life.log(s, 'bond', `你放下手里的事，陪${dd.name}养了几天伤。`, dd.id);
        },
      },
      {
        t: '让他自己熬过去',
        res: `${d.name}应了一声。你出门的时候，他站在门口，没跟上来。`,
        fx: (s) => {
          const dd = life.ensure(s).disciple;
          if (!dd) return;
          dd.need = 0;
          dd.aff = (dd.aff || 0) - 1;
          life.log(s, 'bond', `${dd.name}那边的事，你让他自己熬过去了。`, dd.id);
        },
      },
    ],
  };
}

function eventFromData(state, e, kickerName) {
  const l = life.ensure(state);
  return {
    id: e.id,
    kicker: e.kicker || kickerName,
    title: e.title,
    body: String(e.body || '').replace('{name}', (l.disciple && l.disciple.name) || '他'),
    opts: (e.opts || []).map((o) => ({
      t: o.t,
      res: o.res,
      cond: o.cond,
      eff: o.eff, // 带上账：面板算得出代价，出门这一层也算得出带回多少
      fx: (s) => {
        const notes = applyEff(s, o.eff);
        if (notes.length) life.log(s, 'deed', notes.join('，'));
      },
    })),
  };
}

/* ------------------------------- 出门历练 ------------------------------- */
/* 出门这一层的账，两头都要做实：
 *   收获——走了几年，总得带点东西回来：材料、灵石、丹药，也许还有一张方子。
 *   危险——路上本来就有人等着：劫财的、寻仇的、看你顺眼要命的。
 * 早年这里只给"遇到的人"和"看见的东西"，一趟出去常常两手空空、毫发无伤，
 * 玩家说得出"每次出门都没什么收获或者危险"——那就得把账做实。
 */

/* 一趟能带回什么：跟着境界走。境界越高，能碰的东西越硬，带回来的也越多。
 * 材料给得不多——一趟只捎回一两份，还尽是些零碎：真正要某一味，
 * 还是得自己去那个地方采。 */
const TRAVEL_LOOT = {
  1: { mats: [1, 2], lingshi: [3, 9], merit: [2, 6], items: [['herb', 0.4]], wu: 0.12, gift: 0.1 },
  2: { mats: [1, 3], lingshi: [10, 22], merit: [4, 10], items: [['herb', 0.3], ['pill', 0.3]], wu: 0.16, gift: 0.14 },
  3: { mats: [2, 4], lingshi: [24, 52], merit: [6, 16], items: [['pill', 0.4], ['charm', 0.3], ['herb', 0.3]], wu: 0.22, gift: 0.18 },
};

/* 路上能采到什么：低境界去不了剑冢，也捡不着雷击木 */
const TRAVEL_PLACES = {
  1: ['forest', 'map', 'gate'],
  2: ['forest', 'map', 'gate', 'sword', 'plaza', 'library', 'fu'],
  3: ['forest', 'map', 'gate', 'sword', 'realm', 'tribulation', 'plaza', 'library', 'fu', 'zhen'],
};

const ri = (r) => r[0] + Math.floor(Math.random() * (r[1] - r[0] + 1));

export function travelTier(state) {
  const i = rankIndex(state);
  return i <= 1 ? 1 : i === 2 ? 2 : 3;
}

export function travelPool(state) {
  const tier = travelTier(state);
  return EXPEDITIONS.filter((e) => (e.tier || [1]).includes(tier));
}

export function canTravel(state) {
  const l = life.ensure(state);
  if (life.isDead(state)) return { ok: false, why: '你已经死了。' };
  const why = life.busy(state);
  if (why.length) return { ok: false, why };
  if (l.year - (l.exp.last || -99) < 2) {
    return { ok: false, why: ['你才刚回来，歇两年再说。'] };
  }
  if (life.yearsLeft(state) <= 3) return { ok: false, why: ['你剩下的年岁，不够走一趟。'] };
  return { ok: true };
}

/* ------------------------------ 这一趟的账 ------------------------------ */

/** 这一趟能捡到的材料：按地方筛，再按材料自己的分量抽（稀有的还是稀有） */
function rollMats(tier) {
  const places = TRAVEL_PLACES[tier] || TRAVEL_PLACES[1];
  const pool = craft.MATERIALS.filter(
    (m) => !m.id.startsWith('m_d_') && (m.from || []).some((f) => places.includes(f))
  );
  if (!pool.length) return {};
  const [lo, hi] = (TRAVEL_LOOT[tier] || TRAVEL_LOOT[1]).mats;
  const n = ri([lo, hi]);
  const out = {};
  for (let i = 0; i < n; i++) {
    const total = pool.reduce((a, m) => a + (m.w || 3), 0);
    let r = Math.random() * total;
    let hit = pool[pool.length - 1];
    for (const m of pool) {
      r -= m.w || 3;
      if (r <= 0) { hit = m; break; }
    }
    out[hit.id] = (out[hit.id] || 0) + 1;
  }
  return out;
}

/** 路上的机缘：撞上的人、捡到的方子、莫名其妙多出来的一笔横财 */
function rollGift(state, hasWu) {
  const opts = [];
  const paths = craft.PATH_KEYS.filter((p) => craft.hasPath(state, p));
  if (paths.length) opts.push('recipe');
  opts.push('friend', 'coin');
  if (!hasWu) opts.push('sign'); // 悟性这一趟已经给过了，就不重复
  const kind = opts[Math.floor(Math.random() * opts.length)];
  if (kind === 'recipe') {
    const p = paths[Math.floor(Math.random() * paths.length)];
    const list = craft.RECIPES.filter(
      (r) => r.path === p && !craft.recipeKnown(state, r) && (r.tier || 1) <= craft.pathTier(state, p)
    );
    if (list.length) {
      const r = list[Math.floor(Math.random() * list.length)];
      return { kind: 'recipe', id: r.id, name: r.name };
    }
    return { kind: 'coin' };
  }
  if (kind === 'friend') {
    const ids = Object.keys(life.NPCS).filter((k) => k !== 'xiao');
    const id = ids[Math.floor(Math.random() * ids.length)];
    return { kind: 'friend', id, name: (life.NPCS[id] || {}).name || '路上遇见的人' };
  }
  if (kind === 'coin') return { kind: 'coin' };
  return { kind: 'sign' };
}

/** 出门前先把这一趟的账抽好：带什么回来，路上摊上谁 */
function rollLoot(state, tier) {
  const T = TRAVEL_LOOT[tier] || TRAVEL_LOOT[1];
  const loot = { mats: rollMats(tier), lingshi: ri(T.lingshi), merit: ri(T.merit), items: {}, wu: 0, gift: null };
  for (const [id, p] of T.items) if (Math.random() < p) loot.items[id] = (loot.items[id] || 0) + 1;
  if (Math.random() < T.wu) loot.wu = 1;
  if (Math.random() < T.gift) loot.gift = rollGift(state, !!loot.wu);
  return loot;
}

/** 机缘落到账上 */
function applyGift(state, gift, notes) {
  const l = life.ensure(state);
  if (gift.kind === 'recipe') {
    craft.ensureCraft(state).known[gift.id] = l.year;
    codex.record(state, 'recipes', gift.id);
    notes.push(`学会了《${gift.name}》`);
    life.log(state, 'omen', `路上有人把《${gift.name}》讲给你听了。你记住了。`);
  } else if (gift.kind === 'friend') {
    life.bond(state, gift.id, 1);
    notes.push(`遇见了${gift.name}`);
  } else if (gift.kind === 'coin') {
    const n = 10 + Math.floor(Math.random() * 20);
    life.addLingshi(state, n);
    notes.push(`横财 ${n} 枚`);
  } else {
    l.wu = (l.wu || 0) + 1;
    notes.push('悟 +1');
  }
}

/** 把这一趟的收获落到账上：材料进储物、灵石进钱袋、方子进心里 */
function applyLoot(state, loot, mult = 1) {
  const notes = [];
  const mats = [];
  for (const [id, n] of Object.entries(loot.mats || {})) {
    const k = Math.round(n * mult);
    if (k <= 0) continue;
    craft.addMat(state, id, k);
    mats.push(`${(craft.MAT[id] || {}).name || id}×${k}`);
  }
  if (mats.length) notes.push(mats.join('、'));
  const ls = Math.round((loot.lingshi || 0) * mult);
  if (ls > 0) { life.addLingshi(state, ls); notes.push(`灵石 +${ls}`); }
  const mt = Math.round((loot.merit || 0) * mult);
  if (mt > 0) { const add = life.gainMerit(state, mt); if (add > 0) notes.push(`道行 +${add}`); }
  for (const [id, n] of Object.entries(loot.items || {})) {
    const k = Math.round(n * mult);
    if (k <= 0) continue;
    life.addItem(state, id, k);
    notes.push(`${(life.ITEMS[id] || {}).name || id}×${k}`);
  }
  if (loot.wu && mult >= 0.75) { const l = life.ensure(state); l.wu = (l.wu || 0) + loot.wu; notes.push(`悟 +${loot.wu}`); }
  if (loot.gift && mult >= 0.75) applyGift(state, loot.gift, notes);
  if (notes.length) life.log(state, 'deed', `这一趟带回来的：${notes.join('，')}。`);
  return notes;
}

/** 路上的做法决定能带回多少：亏心事办得越多，带回来的越少；多待几年，多带回一点 */
function spoilMult(eff) {
  if (!eff) return 1;
  let m = 1;
  if (eff.merit < 0) m *= 0.5;
  if (eff.karma > 0) m *= 0.75;
  if ((eff.years || 0) >= 2) m *= 1.15;
  return m;
}

/* ------------------------------ 路上的危险 ------------------------------ */

/** 路上会不会出事：出不出，看你身上有没有东西、身上有没有仇 */
export function travelRiskP(state) {
  const tier = travelTier(state);
  const l = life.ensure(state);
  const rich = Math.min(0.1, life.lingshiOf(state) * 0.005);
  const hated = Math.min(0.12, Math.max(0, l.karma || 0) * 0.03);
  const base = tier >= 3 ? 0.66 : tier === 2 ? 0.55 : 0.38;
  return Math.min(0.9, base + rich + hated);
}

/** 这一趟路上摊上的事：就是从前那层「人心」——劫、伤、仇家、假意好心 */
export function travelDanger(state) {
  if (Math.random() > travelRiskP(state)) return null;
  const card = drawRoadRisk(state, travelTier(state));
  if (card) card.kicker = '回山路上';
  return card;
}

/** 出门在外，磕着碰着是常事：不一定死人，但绝不是白走一趟 */
function travelWear(state) {
  if (Math.random() > 0.3) return;
  const hp = vitals.hpOf(state);
  const max = vitals.hpMax(state);
  const dmg = Math.max(1, Math.min(Math.round(max * 0.25), hp - 1));
  if (dmg <= 0) return;
  vitals.hurt(state, dmg, '路上');
  life.log(state, 'evil', `路上摔了一跤，伤了筋骨（气血 −${dmg}）。`);
}

/** 出门之前先把账说给玩家听：大概能带回什么，多大概会出事 */
export function travelForecast(state) {
  const tier = travelTier(state);
  const T = TRAVEL_LOOT[tier] || TRAVEL_LOOT[1];
  const p = Math.round(travelRiskP(state) * 100);
  const bits = [`材料 ${T.mats[0]}~${T.mats[1]} 份`, `灵石 ${T.lingshi[0]}~${T.lingshi[1]} 枚`];
  if (tier >= 2) bits.push('也许还有丹药');
  if (tier >= 3) bits.push('运气好能撞见别的');
  return `走一趟大概能带回：${bits.join('、')}。路上大约 ${p}% 的机会会出事——身上有东西的人，走夜路总有人跟着。`;
}

/** 出门：抽一件事，回来再说。 */
export function drawExpedition(state) {
  const l = life.ensure(state);
  const gate = canTravel(state);
  if (!gate.ok) return { ok: false, why: gate.why };
  const pool = travelPool(state);
  const fresh = pool.filter((e) => !l.seen[e.id]);
  const e = pick(fresh.length ? fresh : pool);
  if (!e) return { ok: false, why: ['路上没什么可走的。'] };
  l.seen[e.id] = 1;
  l.exp.count = (l.exp.count || 0) + 1;
  const tier = travelTier(state);
  const card = eventFromData(state, e, '路上');
  card.title = e.title;
  card.place = e.place;
  card.years = e.years;
  // 这一趟的账出门前就抽好：不管路上遇上什么，总得带点东西回来
  const loot = rollLoot(state, tier);
  card.body = `你走了 ${e.years} 年。${e.place ? '到了' + e.place + '。' : ''}${e.body || ''}\n\n${travelForecast(state)}`;
  // 结算：卡里那张牌的取舍照旧，再把这一趟的收获结掉
  card.opts = card.opts.map((o) => {
    const fx0 = o.fx;
    const mult = spoilMult(o.eff);
    return {
      ...o,
      fx: (s) => {
        if (fx0) fx0(s);
        applyLoot(s, loot, mult);
        travelWear(s);
      },
    };
  });
  // 出门前用掉的符（驱寒符）省下一年：省不省，看你身上带没带
  const save = l.expSave || 0;
  l.expSave = 0;
  const used = Math.max(1, (e.years || 1) - (save ? 1 : 0));
  // 这次出门本身要花年
  life.spend(state, used);
  l.exp.last = l.year; // 回来那一年起算，两年后才走得动
  life.log(state, 'deed', `第 ${l.year - (e.years || 1)} 年，你出了趟门，走了 ${e.years} 年。`);
  return { ok: true, card };
}
