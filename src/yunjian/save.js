/* 灵墟山 · 云游（R-22 v2 B5）存档
 * ------------------------------------------------------------------
 * 唯一新键：lingxu.yunjian.v1
 * 旧键 lingxu.yujian.v1 只读迁移：首次进页且新键不存在时，读一次旧档、
 * 归一并写入新键；之后只认新键（不再读旧键、不双写、不删改旧键）。
 * 纯函数 + 可注入 storage，Node 单测不需要 DOM。
 */

export const YUNJIAN_KEY = 'lingxu.yunjian.v1';
export const LEGACY_YUJIAN_KEY = 'lingxu.yujian.v1';

/* 见闻 6 条（顺序即见闻册顺序）。 */
export const YUNJIAN_INSIGHTS = [
  { id: 'gate', label: '山门石阶', zone: 'gate' },
  { id: 'sword', label: '剑冢折剑', zone: 'sword' },
  { id: 'tower', label: '后山心渊塔', zone: 'backhill' },
  { id: 'lamps', label: '烬灯长明', zone: 'backhill' },
  { id: 'trib', label: '渡劫台孤峰', zone: 'trib' },
  { id: 'cloud', label: '云海', zone: 'yunhai' },
];

export const YUNJIAN_LABELS = Object.fromEntries(YUNJIAN_INSIGHTS.map((d) => [d.id, d.label]));
const INSIGHT_IDS = new Set(YUNJIAN_INSIGHTS.map((d) => d.id));

/* 旧 yujian 见闻 → 新见闻（旧 6 → 新 6 中语义相近的三条）。 */
export const LEGACY_SEEN_MAP = {
  gate_arch: 'gate',
  gate_steps: 'gate',
  giant_sword: 'sword',
  sword_array: 'sword',
  three_gates: 'tower',
  heart_tower: 'tower',
};

const DESTROY_TYPES = ['tree', 'rock', 'post', 'sword'];
const SAFE_SKIP = new Set(['__proto__', 'constructor', 'prototype']);
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

function defaultStorage() {
  try { return globalThis.localStorage || null; } catch { return null; }
}

function emptyDestroyed() {
  return { total: 0, tree: 0, rock: 0, post: 0, sword: 0 };
}

export function normalizeDestroyed(raw) {
  const out = emptyDestroyed();
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    out.total = Math.max(0, Math.round(raw));
    return out;
  }
  if (!isObj(raw)) return out;
  let sum = 0;
  for (const t of DESTROY_TYPES) {
    const n = Math.max(0, Math.round(Number(raw[t]) || 0));
    out[t] = n;
    sum += n;
  }
  out.total = Math.max(sum, Math.max(0, Math.round(Number(raw.total) || 0)));
  return out;
}

export function normalizeYunjianSave(raw, opts = {}) {
  const legacy = !!opts.legacy;
  const out = {
    v: 1,
    seen: {},
    destroyed: emptyDestroyed(),
    routes: [],
    best: {},
    landing: null,
    cgShown: false,
    trips: 0,
  };
  if (!isObj(raw)) return out;
  if (isObj(raw.seen)) {
    for (const [k, v] of Object.entries(raw.seen)) {
      if (!v || SAFE_SKIP.has(k)) continue;
      if (INSIGHT_IDS.has(k)) out.seen[k] = true;
      else if (legacy && LEGACY_SEEN_MAP[k]) out.seen[LEGACY_SEEN_MAP[k]] = true;
    }
  }
  out.destroyed = normalizeDestroyed(raw.destroyed || (isObj(raw.landing) ? raw.landing.broken : 0));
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
    };
  }
  out.cgShown = !!raw.cgShown;
  out.trips = Math.max(0, Math.round(Number(raw.trips) || 0));
  return out;
}

function parseJson(raw) {
  if (typeof raw !== 'string') return null;
  try {
    const v = JSON.parse(raw);
    return isObj(v) ? v : null;
  } catch {
    return null;
  }
}

/**
 * 读档（含只读迁移）：
 *   - 新键存在：只解析新键，绝不读取旧键、不写入；
 *   - 新键不存在且旧键存在：读旧键一次 → 归一 → 写新键一次（旧键原样保留）；
 *   - 两键皆无：返回默认值，不写。
 * 返回 { save, migrated, source }，source ∈ new | legacy | default | invalid-new。
 */
export function loadYunjianSave(storage = defaultStorage()) {
  if (!storage || typeof storage.getItem !== 'function') {
    return { save: normalizeYunjianSave(null), migrated: false, source: 'default' };
  }
  const rawNew = storage.getItem(YUNJIAN_KEY);
  if (rawNew !== null && rawNew !== undefined) {
    const parsed = parseJson(rawNew);
    if (parsed) return { save: normalizeYunjianSave(parsed), migrated: false, source: 'new' };
    // 新键已存在但损坏：只认新键，不回退读旧键、不覆写旧键。
    return { save: normalizeYunjianSave(null), migrated: false, source: 'invalid-new' };
  }
  const rawOld = storage.getItem(LEGACY_YUJIAN_KEY);
  if (rawOld !== null && rawOld !== undefined) {
    const parsed = parseJson(rawOld);
    const save = normalizeYunjianSave(parsed, { legacy: true });
    try {
      if (typeof storage.setItem === 'function') {
        storage.setItem(YUNJIAN_KEY, JSON.stringify(save));
      }
    } catch {
      /* 配额/禁用存储：迁移留在内存，下次再试；旧键不动 */
    }
    return { save, migrated: true, source: 'legacy' };
  }
  return { save: normalizeYunjianSave(null), migrated: false, source: 'default' };
}

export function readYunjianSave(storage = defaultStorage()) {
  return loadYunjianSave(storage).save;
}

/** 只写新键 lingxu.yunjian.v1；永不写旧键。 */
export function writeYunjianSave(save, storage = defaultStorage()) {
  if (!storage || typeof storage.setItem !== 'function') return false;
  try {
    storage.setItem(YUNJIAN_KEY, JSON.stringify(normalizeYunjianSave(save)));
    return true;
  } catch {
    return false;
  }
}

export function seenCount(save) {
  const s = normalizeYunjianSave(save);
  return YUNJIAN_INSIGHTS.reduce((n, d) => n + (s.seen[d.id] ? 1 : 0), 0);
}

export function markInsight(save, id) {
  const s = normalizeYunjianSave(save);
  if (!INSIGHT_IDS.has(id)) return s;
  s.seen[id] = true;
  return s;
}

export function addDestroyed(save, type, n = 1) {
  const s = normalizeYunjianSave(save);
  const k = DESTROY_TYPES.includes(type) ? type : null;
  const add = Math.max(0, Math.round(Number(n) || 0));
  if (k) s.destroyed[k] += add;
  s.destroyed.total += add;
  return s;
}

export function markLanding(save, meta = {}) {
  const s = normalizeYunjianSave(save);
  const now = Math.max(0, Number(meta.now) || Date.now());
  const id = String(meta.id || `yj-${now.toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`);
  s.landing = {
    id,
    at: now,
    seen: YUNJIAN_INSIGHTS.filter((d) => s.seen[d.id]).map((d) => d.id),
    routes: (Array.isArray(meta.routes) ? meta.routes : s.routes).filter((x) => typeof x === 'string').slice(0, 8),
    broken: s.destroyed.total,
  };
  s.trips = (s.trips || 0) + 1;
  s.cgShown = true;
  return s;
}
