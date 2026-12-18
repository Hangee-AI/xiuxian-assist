/* J-01 · 云游 · 御剑 ↔ 主游戏桥
 * ------------------------------------------------------------------
 * 云游进度只写 lingxu.yujian.v1；主游戏只读这一个键，绝不改
 * lingxu.save.v1 的既有字段语义（只在归来结算时走正常账本/奖励入口）。
 * 纯函数 + 可注入 storage，Node 测试无需 DOM。
 */

import { YUJIAN_DUELS } from './yujian/duel.js';

export const YUJIAN_KEY = 'lingxu.yujian.v1';

/* 与 src/yujian/world.js 的 INSIGHT_DEFS 一一对应（顺序即见闻册顺序）。 */
export const YUJIAN_INSIGHTS = [
  { id: 'gate_arch', label: '山门牌坊', zone: 'gate' },
  { id: 'gate_steps', label: '石阶云海', zone: 'gate' },
  { id: 'giant_sword', label: '剑冢巨剑', zone: 'sword' },
  { id: 'sword_array', label: '剑阵石台', zone: 'sword' },
  { id: 'three_gates', label: '三界门', zone: 'backhill' },
  { id: 'heart_tower', label: '心渊塔', zone: 'backhill' },
];

/* W7-D2：三区斗法见闻（与 6 条探索见闻分开记，主册仍 6 条；胜利首次 +灵石）。 */
export const YUJIAN_DUEL_INSIGHTS = YUJIAN_DUELS.map((d) => ({
  id: d.insightId, label: d.insightLabel, zone: d.zone, lingshi: d.lingshi,
}));

export const YUJIAN_LABELS = Object.fromEntries([...YUJIAN_INSIGHTS, ...YUJIAN_DUEL_INSIGHTS].map((d) => [d.id, d.label]));

export const YUJIAN_ROUTE_NAMES = {
  gate: '山门 · 云阶',
  sword: '剑冢 · 万剑',
  backhill: '后山 · 三界门',
};

const SAFE_SKIP = new Set(['__proto__', 'constructor', 'prototype']);
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

function defaultStorage() {
  try { return globalThis.localStorage || null; } catch { return null; }
}

export function normalizeYujianSave(raw) {
  const out = {
    v: 1,
    seen: {},
    cgShown: false,
    routes: [],
    best: {},
    landing: null,
    claimed: '',
    claimedSeen: {},
    duelSeen: {},
    trips: 0,
  };
  if (!isObj(raw)) return out;
  if (isObj(raw.seen)) {
    for (const [k, v] of Object.entries(raw.seen)) {
      if (!SAFE_SKIP.has(k) && v) out.seen[k] = true;
    }
  }
  if (isObj(raw.duelSeen)) {
    for (const [k, v] of Object.entries(raw.duelSeen)) {
      if (!SAFE_SKIP.has(k) && v) out.duelSeen[k] = true;
    }
  }
  out.cgShown = !!raw.cgShown;
  if (Array.isArray(raw.routes)) {
    out.routes = [...new Set(raw.routes.filter((x) => typeof x === 'string' && x))].slice(0, 8);
  }
  if (isObj(raw.best)) out.best = { ...raw.best };
  if (isObj(raw.landing)) {
    out.landing = {
      id: String(raw.landing.id || ''),
      at: Math.max(0, Number(raw.landing.at) || 0),
      seen: Array.isArray(raw.landing.seen) ? raw.landing.seen.filter((x) => typeof x === 'string') : [],
      routes: Array.isArray(raw.landing.routes) ? raw.landing.routes.filter((x) => typeof x === 'string') : [],
      broken: Math.max(0, Math.round(Number(raw.landing.broken) || 0)),
      duel: Array.isArray(raw.landing.duel) ? raw.landing.duel.filter((x) => typeof x === 'string') : [],
    };
  }
  out.claimed = typeof raw.claimed === 'string' ? raw.claimed : '';
  if (isObj(raw.claimedSeen)) {
    for (const [k, v] of Object.entries(raw.claimedSeen)) {
      if (!SAFE_SKIP.has(k) && v) out.claimedSeen[k] = true;
    }
  }
  out.trips = Math.max(0, Math.round(Number(raw.trips) || 0));
  return out;
}

export function readYujianSave(storage = defaultStorage()) {
  if (!storage || typeof storage.getItem !== 'function') return normalizeYujianSave(null);
  try {
    return normalizeYujianSave(JSON.parse(storage.getItem(YUJIAN_KEY) || 'null'));
  } catch {
    return normalizeYujianSave(null);
  }
}

export function writeYujianSave(save, storage = defaultStorage()) {
  if (!storage || typeof storage.setItem !== 'function') return false;
  try {
    storage.setItem(YUJIAN_KEY, JSON.stringify(normalizeYujianSave(save)));
    return true;
  } catch {
    return false;
  }
}

export function yujianSeenList(save) {
  const s = normalizeYujianSave(save);
  return YUJIAN_INSIGHTS.filter((d) => s.seen[d.id]).map((d) => d.id);
}

export function yujianDuelSeenList(save) {
  const s = normalizeYujianSave(save);
  return YUJIAN_DUEL_INSIGHTS.filter((d) => s.duelSeen[d.id]).map((d) => d.id);
}

export function yujianProgress(save) {
  const s = normalizeYujianSave(save);
  const seen = yujianSeenList(s);
  const routes = [...new Set(s.routes.filter((r) => YUJIAN_ROUTE_NAMES[r]))];
  return {
    seen,
    seenCount: seen.length,
    routes,
    routeCount: routes.length,
    cgShown: s.cgShown,
    trips: s.trips,
    pending: !!(s.landing && s.landing.id && s.claimed !== s.landing.id),
  };
}

/* 落地时由云游页写入一条归来记录；id 每次落地都不同。 */
export function markYujianLanding(save, meta = {}) {
  const out = normalizeYujianSave(save);
  const now = Math.max(0, Number(meta.now) || Date.now());
  const id = String(meta.id || `yj-${now.toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`);
  out.landing = {
    id,
    at: now,
    seen: yujianSeenList(out),
    routes: (Array.isArray(meta.routes) ? meta.routes : out.routes).filter((x) => typeof x === 'string').slice(0, 8),
    broken: Math.max(0, Math.round(Number(meta.broken) || 0)),
    duel: yujianDuelSeenList(out),
  };
  out.trips = (out.trips || 0) + 1;
  out.cgShown = true;
  return out;
}

/* 主游戏读取归来记录：只有「已落地且尚未领取」才有待领奖励。
 * 见闻每条折算 灵石 +2 / 道行 +1（最多 +6）；一次带回 ≥3 条另悟 +1。 */
export function computeYujianClaim(save) {
  const s = normalizeYujianSave(save);
  if (!s.landing || !s.landing.id || s.claimed === s.landing.id) return null;
  const allSeen = yujianSeenList(s);
  const fresh = allSeen.filter((id) => !s.claimedSeen[id]);
  const n = fresh.length;
  const duelLanding = Array.isArray(s.landing.duel) ? s.landing.duel : [];
  const duelFresh = YUJIAN_DUEL_INSIGHTS
    .filter((d) => duelLanding.includes(d.id) && !s.claimedSeen[d.id])
    .map((d) => d.id);
  const duelLingshi = YUJIAN_DUEL_INSIGHTS
    .filter((d) => duelFresh.includes(d.id))
    .reduce((sum, d) => sum + d.lingshi, 0);
  return {
    id: s.landing.id,
    fresh,
    allSeen,
    seenCount: allSeen.length,
    routes: s.landing.routes.slice(),
    broken: s.landing.broken,
    lingshi: n * 2,
    merit: Math.min(6, n),
    wu: n >= 3 ? 1 : 0,
    duelFresh,
    duelLingshi,
  };
}

export function commitYujianClaim(save, claim) {
  const out = normalizeYujianSave(save);
  if (!claim || !claim.id) return out;
  out.claimed = claim.id;
  for (const id of [...(claim.fresh || []), ...(claim.duelFresh || [])]) {
    if (!SAFE_SKIP.has(id)) out.claimedSeen[id] = true;
  }
  return out;
}

/* 从云游回主游戏：优先回进云游前记下的 scenes 地址；没有就回舆图。
 * 无论哪条都带上 yujian=return，主游戏据此弹「云游归来」并结算。 */
export function appendYujianReturn(href) {
  const base = String(href || '').trim();
  if (!/(^|\/)scenes\.html(?:[?#]|$)/.test(base)) return './scenes.html?scene=map&yujian=return';
  const hashIdx = base.indexOf('#');
  const hash = hashIdx >= 0 ? base.slice(hashIdx) : '';
  const main = hashIdx >= 0 ? base.slice(0, hashIdx) : base;
  const qIdx = main.indexOf('?');
  const pathPart = qIdx >= 0 ? main.slice(0, qIdx) : main;
  const query = qIdx >= 0 ? main.slice(qIdx + 1) : '';
  const params = new URLSearchParams(query);
  params.set('yujian', 'return');
  if (!params.get('scene') && !params.get('panel')) params.set('scene', 'map');
  return `${pathPart}?${params.toString()}${hash}`;
}
