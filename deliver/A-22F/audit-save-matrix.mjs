#!/usr/bin/env node
/* 灵墟 · A-22 老档兼容矩阵（可复跑）
 * 用法：node deliver/A-22/audit-save-matrix.mjs
 *
 * 口径：
 *   - 6 个年代夹具（同目录 fixture-*.json）× 3 个动作：加载 / 走一世到结算 / 再加载。
 *   - 只 import src 里的真实模块（life / codex / achievements / craft / alchemy / items / arts /
 *     save-keys / trial_marks），不碰 scenes.js 的 DOM；localStorage 用内存桩。
 *   - 加载流程尽量对齐 scenes.js 开场：recoverSaveIfNeeded → migrateSave → Object.assign 默认 state →
 *     life.ensure → fates.sync → syncLifeTrial（boot 第 619 行）→ 写盘 → initWorld（HUD 人物栏）→
 *     codex.observe + achievements.observe（syncHud）→ craft/alchemy/items/arts 的 ensure（面板默认）。
 *   - 走一世：用真实 life.actionList / actionOptions / resolveAction 年度行动推进到寿尽（含 drawEvent/applyOption）；
 *     结算走 showDeath 的真实调用顺序：codex.finishLife → life.settleDeath/recordEnding → codex.observe →
 *     achievements.observe → relicOf → save。
 *   - 再加载：从内存 localStorage 重新走同一套开场加载，检查字段/侧键保留。
 *   - 输出 matrix-6x3.json / matrix-6x3.tsv；所有随机与 Date.now 固定，可复跑。
 *   - 只报不改：本脚本不修改任何 src 文件。
 */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, '..', '..');

/* ------------------------------- 内存 localStorage ------------------------------- */
class MemStorage {
  constructor() { this.map = new Map(); }
  get length() { return this.map.size; }
  key(i) { return [...this.map.keys()][i] ?? null; }
  getItem(k) { return this.map.has(String(k)) ? this.map.get(String(k)) : null; }
  setItem(k, v) { this.map.set(String(k), String(v)); }
  removeItem(k) { this.map.delete(String(k)); }
  clear() { this.map.clear(); }
  keys() { return [...this.map.keys()].sort(); }
}
const store = new MemStorage();
globalThis.localStorage = store;

/* 固定随机与时间，保证复跑结果一致 */
const FIXED_NOW = 1790000000000;
let rngState = 1;
const origRandom = Math.random;
const origNow = Date.now;
function seedRng(seed) {
  rngState = (seed >>> 0) || 1;
  Math.random = () => {
    rngState = (rngState * 1664525 + 1013904223) >>> 0;
    return rngState / 4294967296;
  };
}
function installFixedClock() { Date.now = () => FIXED_NOW; }
function restoreGlobals() { Math.random = origRandom; Date.now = origNow; }

/* ------------------------------- 加载真实 src 模块 ------------------------------- */
const mod = async (p) => import(pathToFileURL(join(REPO, 'src', p)).href);
const life = await mod('life.js');
const codex = await mod('codex.js');
const achievements = await mod('achievements.js');
const craft = await mod('craft.js');
const alchemy = await mod('alchemy.js');
const items = await mod('items.js');
const arts = await mod('arts.js');
const SK = await mod('save-keys.js');
const trialMarks = await mod('trial_marks.js');

const ACH_KEY = achievements.ACH_KEY || 'lingxu.ach.v1';
const MARK_KEY = SK.TRAIL_MARKS_KEY || 'lingxu.trial.marks.v1';
const sideKeyToName = {
  [SK.CODEX_KEY]: 'codex',
  [ACH_KEY]: 'ach',
  [SK.RELIC_KEY]: 'relic',
  [MARK_KEY]: 'trialMarks',
};

/* ------------------------------- 工具 ------------------------------- */
const clone = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
const isPlain = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const sameValue = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function flatten(obj, prefix = '', out = {}) {
  if (Array.isArray(obj)) {
    if (!obj.length) { out[prefix] = []; return out; }
    obj.forEach((v, i) => flatten(v, `${prefix}[${i}]`, out));
    return out;
  }
  if (isPlain(obj)) {
    const ks = Object.keys(obj);
    if (!ks.length) { out[prefix] = {}; return out; }
    for (const k of ks) flatten(obj[k], prefix ? `${prefix}.${k}` : k, out);
    return out;
  }
  out[prefix] = obj;
  return out;
}

function diffFlat(beforeFlat, afterFlat) {
  const changed = [];
  const lost = [];
  const expanded = [];
  const afterKeys = Object.keys(afterFlat);
  for (const [p, v] of Object.entries(beforeFlat)) {
    if (!Object.prototype.hasOwnProperty.call(afterFlat, p)) {
      // 旧的 null / 空对象在加载后被补成对象（如 rival:null → {…}、people:{} → {…}）：
      // 路径本身不再是叶子，但下面的字段都在，不算丢失，单列为 expanded。
      const hasChild = afterKeys.some((k) => k.startsWith(p + '.') || k.startsWith(p + '['));
      if (hasChild) expanded.push({ path: p, from: v });
      else lost.push({ path: p, from: v });
    } else if (!sameValue(v, afterFlat[p])) {
      changed.push({ path: p, from: v, to: afterFlat[p] });
    }
  }
  return { changed, lost, expanded };
}

function groupPath(p) {
  const clean = p.replace(/\[\d+\]/g, '[]');
  const parts = clean.split('.');
  return parts.slice(0, 2).join('.') || clean;
}

function pathAllowed(path, allowed = []) {
  return allowed.some((a) => path === a.prefix || path.startsWith(a.prefix));
}

function resolvePath(snap, path) {
  if (!snap || !path) return undefined;
  const parts = path.split('.');
  const root = parts.shift();
  let cur;
  if (root === 'state') cur = snap.state;
  else if (root === 'life') cur = snap.state && snap.state.life;
  else if (root === 'codex') cur = snap.side && snap.side.codex;
  else if (root === 'ach') cur = snap.side && snap.side.ach;
  else if (root === 'relic') cur = snap.side && snap.side.relic;
  else if (root === 'trialMarks') cur = snap.side && snap.side.trialMarks;
  else return undefined;
  for (let part of parts) {
    if (cur == null) return undefined;
    if (part.startsWith('#')) {
      const body = part.slice(1);
      const idx = body.indexOf(':');
      const key = idx >= 0 ? body.slice(0, idx) : 'id';
      const val = idx >= 0 ? body.slice(idx + 1) : '';
      if (!Array.isArray(cur)) return undefined;
      cur = cur.find((x) => x && String(x[key]) === val);
      if (cur === undefined) return undefined;
      continue;
    }
    // 支持 ledger#id:lg_x.due 这种数组内按 id 定位的段
    let sel = null;
    const hash = part.indexOf('#');
    if (hash >= 0) {
      sel = part.slice(hash + 1);
      part = part.slice(0, hash);
    }
    const m = /^([^\[\]]+)((?:\[\d+\])*)$/.exec(part);
    if (!m) { cur = cur[part]; } else {
      cur = cur[m[1]];
      if (m[2]) {
        for (const ix of m[2].match(/\d+/g) || []) {
          if (cur == null) return undefined;
          cur = cur[Number(ix)];
        }
      }
    }
    if (sel) {
      const idx = sel.indexOf(':');
      const key = idx >= 0 ? sel.slice(0, idx) : 'id';
      const val = idx >= 0 ? sel.slice(idx + 1) : '';
      if (!Array.isArray(cur)) return undefined;
      cur = cur.find((x) => x && String(x[key]) === val);
      if (cur === undefined) return undefined;
    }
  }
  return cur;
}

function evalCheck(check, snap) {
  if (check.op === 'presentInAny') {
    const m = /#id:([^.\[]+)/.exec(check.path || '');
    const id = m ? m[1] : '';
    for (const p of check.paths || []) {
      const v = resolvePath(snap, p);
      if (Array.isArray(v) && v.some((x) => x && String(x.id) === id)) return { ok: true, got: `found in ${p}` };
      if (isPlain(v) && Object.prototype.hasOwnProperty.call(v, id)) return { ok: true, got: `key ${id} in ${p}` };
      if (v && typeof v === 'object' && v[id]) return { ok: true, got: `key ${id} in ${p}` };
    }
    return { ok: false, got: 'not found in any collection' };
  }
  const got = resolvePath(snap, check.path);
  if (check.op === 'eq') return { ok: sameValue(got, check.value), got };
  if (check.op === 'gte') return { ok: Number(got) >= Number(check.value), got };
  if (check.op === 'truthy') return { ok: !!got, got };
  return { ok: false, got: `unknown op ${check.op}` };
}

function runChecks(fixture, phase, snap) {
  const all = (fixture.checks || []).filter((c) => !c.phases || c.phases.includes(phase));
  let passed = 0;
  const failures = [];
  for (const c of all) {
    const r = evalCheck(c, snap);
    if (r.ok) passed += 1;
    else failures.push({ path: c.path, op: c.op, want: c.value, got: r.got, phases: c.phases });
  }
  return { total: all.length, passed, failed: failures.length, failures };
}

function readSide() {
  const parse = (k) => {
    const raw = store.getItem(k);
    if (raw == null) return null;
    try { return JSON.parse(raw); } catch { return { __parseError: true, raw }; }
  };
  const out = {};
  for (const [k, name] of Object.entries(sideKeyToName)) out[name] = parse(k);
  out.keys = store.keys();
  return out;
}

function snapshotOf(state) {
  return { state: clone(state), side: readSide() };
}

function legacyObservation(snap) {
  const st = snap && snap.state;
  const l = (st && st.life) || {};
  const codexData = snap && snap.side ? snap.side.codex : null;
  const ach = snap && snap.side ? snap.side.ach : null;
  let codexTotals = null;
  try { if (codexData) codexTotals = codex.totals(codexData); } catch { /* ignore */ }
  let alchemyMasteryRliaoshang = null;
  try {
    if (st && alchemy.RECIPE_BY_ID && alchemy.RECIPE_BY_ID.r_liaoshang) {
      alchemyMasteryRliaoshang = alchemy.successParts(st, alchemy.RECIPE_BY_ID.r_liaoshang).mastery;
    }
  } catch { /* ignore */ }
  const objKeys = (o) => (isPlain(o) ? Object.keys(o).sort() : []);
  return {
    year: l.year ?? null,
    span: l.span ?? null,
    doneFu: !!(st && st.done && st.done.fu),
    bagCharm: l.bag ? l.bag.charm ?? null : null,
    craftPaths: objKeys(l.craft && l.craft.paths),
    craftMade: l.craft && l.craft.made ? l.craft.made : null,
    craftTries: l.craft && l.craft.tries ? l.craft.tries : null,
    craftKnown: objKeys(l.craft && l.craft.known),
    fateCard: l.fateCard ?? null,
    fateBank: l.fateBank ?? null,
    fateBaseBank: l.fateBaseBank ?? null,
    fateSpent: l.fateSpent ?? null,
    fateUnlocked: objKeys(l.fateUnlocked),
    fateSeen: objKeys(l.fateSeen),
    daoLv: l.daoLv ?? null,
    ledgerIds: (Array.isArray(l.ledger) ? l.ledger : []).map((x) => x && x.id),
    ledgerLostKeys: objKeys(l.ledgerLost),
    ledgerDoneKeys: objKeys(l.ledgerDone),
    cgSeen: isPlain(l.cgSeen) ? l.cgSeen : null,
    itemQ: isPlain(l.itemQ) ? l.itemQ : null,
    items: isPlain(l.items) ? l.items : null,
    obsCount: isPlain(l.obs) ? Object.keys(l.obs).length : 0,
    trial: l.trial ?? null,
    grants: l.grants ?? null,
    duel: isPlain(l.duel) ? { runs: l.duel.runs, wins: l.duel.wins, losses: l.duel.losses, seen: objKeys(l.duel.seen) } : null,
    alchemy: isPlain(l.alchemy) ? { crafts: l.alchemy.crafts, made: l.alchemy.made, tries: l.alchemy.tries, failed: l.alchemy.failed } : null,
    alchemyMasteryRliaoshang,
    shijing: isPlain(l.shijing) ? {
      runs: l.shijing.runs, cleared: l.shijing.cleared, tokens: l.shijing.tokens,
      extras: l.shijing.extras, historyN: (l.shijing.history || []).length,
    } : null,
    sideYear: l.sideYear ?? null,
    sideTurn: l.sideTurn ?? null,
    sideN: l.sideN ?? null,
    codexV: codexData ? codexData.v : null,
    codexOld: codexData ? {
      peopleShen: codexData.cats && codexData.cats.people ? codexData.cats.people.shen ?? null : null,
      recipesRhuiqi: codexData.cats && codexData.cats.recipes ? codexData.cats.recipes.r_huiqi ?? null : null,
      endingsKeys: objKeys(codexData.cats && codexData.cats.endings),
      seedsN: objKeys(codexData.seeds).length,
      finishedN: objKeys(codexData.finished).length,
      totalYears: codexData.totalYears ?? null,
    } : null,
    codexTotals,
    achUnlocked: ach ? objKeys(ach.unlocked) : [],
    achStats: ach && ach.stats ? { ...ach.stats } : null,
    trialMarks: snap && snap.side && snap.side.trialMarks ? {
      at: snap.side.trialMarks.at, marks: snap.side.trialMarks.marks,
    } : null,
  };
}

/* ------------------------------- 加载 / 结算 / 重载 ------------------------------- */
function ensureModules(state, errors) {
  const list = [
    ['craft.ensureCraft', craft.ensureCraft],
    ['alchemy.ensureAlchemy', alchemy.ensureAlchemy],
    ['items.ensureItems', items.ensureItems],
    ['arts.ensureArts', arts.ensureArts],
  ];
  for (const [name, fn] of list) {
    if (typeof fn !== 'function') continue;
    try { fn(state); } catch (e) { errors.push(`${name}: ${e && e.stack ? e.stack : e}`); }
  }
}

function captureConsole(errors, warnings) {
  const ow = console.warn;
  const oe = console.error;
  const fmt = (args) => args.map((x) => (x && x.stack ? x.stack : String(x))).join(' ');
  console.warn = (...a) => { warnings.push(fmt(a)); };
  console.error = (...a) => { errors.push(fmt(a)); };
  return () => { console.warn = ow; console.error = oe; };
}

function bootFromStorage(opts = {}) {
  const errors = [];
  const warnings = [];
  const restore = captureConsole(errors, warnings);
  let state = null;
  let recovery = null;
  let codexNew = [];
  let achNew = [];
  let trialRes = null;
  try {
    recovery = SK.recoverSaveIfNeeded();
    let raw = null;
    try { raw = JSON.parse(store.getItem(SK.SAVE_KEY) || '{}'); } catch (e) { errors.push(`loadSave: ${e}`); raw = {}; }
    raw = SK.migrateSave(raw) || {};
    state = Object.assign(
      { merit: 0, done: {}, spirit: null, sword: null, tribulation: null, life: life.newLife() },
      raw
    );
    try { life.ensure(state); } catch (e) { errors.push(`life.ensure: ${e && e.stack ? e.stack : e}`); }
    try { life.fates.sync(state); } catch (e) { errors.push(`fates.sync: ${e && e.stack ? e.stack : e}`); }
    if (state.sword && !state.life.bag.sword) state.life.bag.sword = state.sword;
    try { trialRes = trialMarks.syncLifeTrial(state); } catch (e) { errors.push(`syncLifeTrial: ${e && e.stack ? e.stack : e}`); }
    state.saveVersion = SK.SAVE_VERSION;
    try { SK.tryWriteSave(state); } catch (e) { errors.push(`save(boot): ${e && e.stack ? e.stack : e}`); }
    try { life.initWorld(state); } catch (e) { errors.push(`initWorld: ${e && e.stack ? e.stack : e}`); }
    try { codexNew = codex.observe(state) || []; } catch (e) { errors.push(`codex.observe: ${e && e.stack ? e.stack : e}`); }
    try { achNew = achievements.observe(state) || []; } catch (e) { errors.push(`achievements.observe: ${e && e.stack ? e.stack : e}`); }
    ensureModules(state, errors);
    if (opts.saveAtEnd !== false) {
      state.saveVersion = SK.SAVE_VERSION;
      try { SK.tryWriteSave(state); } catch (e) { errors.push(`save(load-end): ${e && e.stack ? e.stack : e}`); }
    }
  } catch (e) {
    errors.push(`boot-fatal: ${e && e.stack ? e.stack : e}`);
  } finally {
    restore();
  }
  return { state, recovery, codexNew, achNew, trialRes, errors, warnings };
}

function loadFixtureIntoStorage(fixture) {
  store.clear();
  for (const [k, v] of Object.entries(fixture.storage || {})) {
    store.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
  }
}

function playLifeToDeath(state) {
  const errors = [];
  const warnings = [];
  const restore = captureConsole(errors, warnings);
  const stats = { actions: 0, events: 0, eventFails: 0, steps: 0, startYear: 0, endYear: 0, actionLog: [] };
  try {
    stats.startYear = Number(life.ensure(state).year) || 0;
    const acts = life.ANNUAL_ACTION_ORDER || ['seclude', 'travel', 'visit', 'work', 'explore', 'rest'];
    let guard = 0;
    while (!life.isDead(state) && guard < 500) {
      guard += 1;
      const l = life.ensure(state);
      const aid = acts[(guard - 1) % acts.length];
      let opts = [];
      try { opts = life.actionOptions(state, aid).filter((o) => !o.entry); } catch (e) { errors.push(`actionOptions ${aid}: ${e && e.stack ? e.stack : e}`); opts = []; }
      let r = null;
      if (opts.length) {
        const o = opts[(Number(l.year) + guard) % opts.length];
        try { r = life.resolveAction(state, aid, o.id); } catch (e) { errors.push(`resolveAction ${aid}/${o.id}: ${e && e.stack ? e.stack : e}`); }
        if (r && r.ok) {
          stats.actions += 1;
          if (stats.actionLog.length < 12) stats.actionLog.push(`${aid}/${o.id}@${l.year}→${life.ensure(state).year}`);
        }
      }
      if (!r || !r.ok || Number(life.ensure(state).year) <= Number(l.year)) {
        try { life.spend(state, 1, true); } catch (e) { errors.push(`spend: ${e && e.stack ? e.stack : e}`); }
      }
      if (life.isDead(state)) break;
      try {
        const ev = life.drawEvent(state, 'map');
        if (ev && Array.isArray(ev.opts) && ev.opts.length) {
          const opt = ev.opts.find((o) => {
            if (!o || typeof o !== 'object') return false;
            if (typeof o.cond !== 'function') return true;
            try { return !!o.cond(state); } catch { return false; }
          });
          if (opt) {
            life.applyOption(state, opt, ev);
            stats.events += 1;
          } else {
            stats.eventFails += 1;
          }
        }
      } catch (e) {
        stats.eventFails += 1;
        errors.push(`event: ${e && e.stack ? e.stack : e}`);
      }
    }
    let extra = 0;
    while (!life.isDead(state) && extra < 20) {
      extra += 1;
      try { life.spend(state, 1, true); } catch (e) { errors.push(`spend-final: ${e && e.stack ? e.stack : e}`); break; }
    }
    stats.steps = guard;
    stats.endYear = Number(life.ensure(state).year) || 0;
  } catch (e) {
    errors.push(`play-fatal: ${e && e.stack ? e.stack : e}`);
  } finally {
    restore();
  }
  return { stats, errors, warnings };
}

function settleLife(state) {
  const errors = [];
  const warnings = [];
  const restore = captureConsole(errors, warnings);
  let death = null;
  let relic = null;
  try {
    codex.finishLife(state);
  } catch (e) { errors.push(`codex.finishLife: ${e && e.stack ? e.stack : e}`); }
  try {
    if (life.flagOf(state, 'departed')) {
      life.recordEnding(state, 'out');
      death = { kind: 'departed', key: 'out', title: '出' };
    } else {
      death = life.settleDeath(state);
    }
  } catch (e) { errors.push(`settleDeath: ${e && e.stack ? e.stack : e}`); }
  try { codex.observe(state); } catch (e) { errors.push(`codex.observe(settle): ${e && e.stack ? e.stack : e}`); }
  try { achievements.observe(state); } catch (e) { errors.push(`achievements.observe(settle): ${e && e.stack ? e.stack : e}`); }
  ensureModules(state, errors);
  try { relic = life.relicOf(state); } catch (e) { errors.push(`relicOf: ${e && e.stack ? e.stack : e}`); }
  state.saveVersion = SK.SAVE_VERSION;
  try {
    const w = SK.tryWriteSave(state);
    if (!w || !w.ok) errors.push(`tryWriteSave(settle): ${w && w.error ? w.error : 'failed'}`);
  } catch (e) { errors.push(`save(settle): ${e && e.stack ? e.stack : e}`); }
  restore();
  return { death, relic, errors, warnings };
}

/* ------------------------------- 单夹具跑 6×3 中的 3 动作 ------------------------------- */
function sideDiffOriginal(fixture, snapAfter) {
  const beforeFlat = {};
  for (const [k, v] of Object.entries(fixture.storage || {})) {
    const name = sideKeyToName[k];
    if (!name) continue;
    const parsed = typeof v === 'string' ? (() => { try { return JSON.parse(v); } catch { return v; } })() : v;
    for (const [p, val] of Object.entries(flatten(parsed, name))) beforeFlat[p] = val;
  }
  const afterFlat = {};
  for (const name of Object.values(sideKeyToName)) {
    if (name === 'relic') continue;
    const obj = snapAfter.side && snapAfter.side[name];
    if (obj != null) for (const [p, val] of Object.entries(flatten(obj, name))) afterFlat[p] = val;
  }
  return diffFlat(beforeFlat, afterFlat);
}

function runFixture(fixture, fixtureIndex) {
  const cells = [];
  const sec = fixture.id;

  /* ---------- 1) 加载 ---------- */
  seedRng(0x1000 + fixtureIndex * 37);
  installFixedClock();
  loadFixtureIntoStorage(fixture);
  const rawSave = clone(fixture.storage[SK.SAVE_KEY]);
  const boot = bootFromStorage();
  const loadSnap = snapshotOf(boot.state);
  const rawFlat = flatten(rawSave || {});
  const loadStateFlat = flatten(loadSnap.state || {});
  const origDiff = diffFlat(rawFlat, loadStateFlat);
  const filledPaths = Object.keys(loadStateFlat).filter((p) => !Object.prototype.hasOwnProperty.call(rawFlat, p));
  const filledGroups = {};
  for (const p of filledPaths) {
    const g = groupPath(p);
    filledGroups[g] = (filledGroups[g] || 0) + 1;
  }
  const sideOrigDiff = sideDiffOriginal(fixture, loadSnap);
  const loadChecks = runChecks(fixture, 'load', loadSnap);
  // 默认允许的加载期改写：立绘补全（syncFolkFaces）属于显示层迁移，不是旧账被改。
  const DEFAULT_ALLOWED_CHANGES = [
    { prefix: 'life.folk', reason: 'syncFolkFaces / normalizeAdmirer 补立绘或归正性别' },
    { prefix: 'life.faceVer', reason: 'syncFolkFaces 版本号' },
    { prefix: 'saveVersion', reason: 'migrateSave 补版本' },
  ];
  const allowedLoad = [...DEFAULT_ALLOWED_CHANGES, ...(fixture.allowedLoadChanges || [])];
  const unexpectedLoadChanges = origDiff.changed.filter((c) => !pathAllowed(c.path, allowedLoad));
  cells.push({
    fixtureId: fixture.id,
    era: fixture.era,
    action: 'load',
    pass: boot.errors.length === 0 && loadChecks.failed === 0 && origDiff.lost.length === 0 && sideOrigDiff.lost.length === 0,
    checks: loadChecks,
    errors: boot.errors,
    warnings: boot.warnings,
    recovery: boot.recovery ? { status: boot.recovery.status, from: boot.recovery.from || null } : null,
    original: {
      preserved: Object.keys(rawFlat).length - origDiff.changed.length - origDiff.lost.length - origDiff.expanded.length,
      changed: origDiff.changed.length,
      lost: origDiff.lost.length,
      expanded: origDiff.expanded.length,
      changedList: origDiff.changed,
      lostList: origDiff.lost,
      expandedList: origDiff.expanded,
      unexpectedChanged: unexpectedLoadChanges.length,
      unexpectedChangedList: unexpectedLoadChanges,
    },
    filled: {
      count: filledPaths.length,
      groups: filledGroups,
      examples: filledPaths.slice(0, 30),
    },
    side: {
      keysBefore: Object.keys(fixture.storage || {}).sort(),
      keysAfter: loadSnap.side.keys,
      changed: sideOrigDiff.changed,
      lost: sideOrigDiff.lost,
    },
    codexNewAtLoad: (boot.codexNew || []).length,
    codexNewAtLoadNames: (boot.codexNew || []).slice(0, 40).map((x) => `${x.cat}:${x.id}`),
    achNewAtLoad: (boot.achNew || []).length,
    achNewAtLoadNames: (boot.achNew || []).slice(0, 40).map((x) => x.id),
    trialRes: boot.trialRes ? { bonus: boot.trialRes.bonus, grants: boot.trialRes.grants } : null,
    legacy: legacyObservation(loadSnap),
  });

  /* ---------- 2) 走一世到结算 ---------- */
  let settleCell;
  if (boot.state) {
    seedRng(0x2000 + fixtureIndex * 53);
    const play = playLifeToDeath(boot.state);
    const settled = settleLife(boot.state);
    const settleSnap = snapshotOf(boot.state);
    const settleChecks = runChecks(fixture, 'settle', settleSnap);
    const settleErrors = [...play.errors, ...settled.errors];
    settleCell = {
      fixtureId: fixture.id,
      era: fixture.era,
      action: 'settle',
      pass: settleErrors.length === 0 && settleChecks.failed === 0,
      checks: settleChecks,
      errors: settleErrors,
      warnings: [...play.warnings, ...settled.warnings],
      play: play.stats,
      death: settled.death ? { kind: settled.death.kind, key: settled.death.key || null, title: settled.death.title || '' } : null,
      relic: settled.relic ? {
        year: settled.relic.year, rank: settled.relic.rank, realm: settled.relic.realm,
        ending: settled.relic.ending, fates: settled.relic.fates, ledger: settled.relic.ledger,
      } : null,
      legacy: legacyObservation(settleSnap),
    };
    cells.push(settleCell);

    /* ---------- 3) 再加载 ---------- */
    seedRng(0x3000 + fixtureIndex * 71);
    const reload = bootFromStorage();
    const reloadSnap = snapshotOf(reload.state);
    const reloadChecks = runChecks(fixture, 'reload', reloadSnap);
    // 结算后 → 再加载：只统计丢失（字段 / 侧键）；数值变化（如存档补版本）单列
    const settleFlat = flatten(settleSnap.state || {});
    const reloadFlat = flatten(reloadSnap.state || {});
    const reloadDiff = diffFlat(settleFlat, reloadFlat);
    const sideSettleFlat = {};
    for (const name of ['codex', 'ach', 'trialMarks']) {
      const obj = settleSnap.side && settleSnap.side[name];
      if (obj != null) for (const [p, val] of Object.entries(flatten(obj, name))) sideSettleFlat[p] = val;
    }
    const sideReloadFlat = {};
    for (const name of ['codex', 'ach', 'trialMarks']) {
      const obj = reloadSnap.side && reloadSnap.side[name];
      if (obj != null) for (const [p, val] of Object.entries(flatten(obj, name))) sideReloadFlat[p] = val;
    }
    const sideReloadDiff = diffFlat(sideSettleFlat, sideReloadFlat);
    cells.push({
      fixtureId: fixture.id,
      era: fixture.era,
      action: 'reload',
      pass: reload.errors.length === 0 && reloadChecks.failed === 0 && reloadDiff.lost.length === 0 && sideReloadDiff.lost.length === 0,
      checks: reloadChecks,
      errors: reload.errors,
      warnings: reload.warnings,
      stateDiff: {
        changed: reloadDiff.changed.length,
        lost: reloadDiff.lost.length,
        expanded: reloadDiff.expanded.length,
        changedList: reloadDiff.changed.slice(0, 40),
        lostList: reloadDiff.lost,
        expandedList: reloadDiff.expanded.slice(0, 20),
      },
      sideDiff: {
        changed: sideReloadDiff.changed.length,
        lost: sideReloadDiff.lost.length,
        expanded: sideReloadDiff.expanded.length,
        changedList: sideReloadDiff.changed.slice(0, 40),
        lostList: sideReloadDiff.lost,
        expandedList: sideReloadDiff.expanded.slice(0, 20),
      },
      codexNewAtReload: (reload.codexNew || []).length,
      achNewAtReload: (reload.achNew || []).length,
      legacy: legacyObservation(reloadSnap),
    });
  } else {
    cells.push({
      fixtureId: fixture.id, era: fixture.era, action: 'settle', pass: false,
      checks: { total: 0, passed: 0, failed: 0, failures: [] },
      errors: ['no state after load'], warnings: [],
    });
    cells.push({
      fixtureId: fixture.id, era: fixture.era, action: 'reload', pass: false,
      checks: { total: 0, passed: 0, failed: 0, failures: [] },
      errors: ['no state after load'], warnings: [],
    });
  }
  restoreGlobals();
  return cells;
}

/* ------------------------------- 主流程 ------------------------------- */
const fixtureFiles = readdirSync(HERE).filter((f) => /^fixture-.*\.json$/.test(f)).sort();
const fixtures = fixtureFiles.map((f) => {
  const fx = JSON.parse(readFileSync(join(HERE, f), 'utf8'));
  fx.__file = f;
  return fx;
});
const allCells = [];
const fixtureResults = [];
fixtures.forEach((fx, i) => {
  const cells = runFixture(fx, i);
  allCells.push(...cells);
  fixtureResults.push({
    fixture: fx.__file,
    id: fx.id,
    era: fx.era,
    cells: cells.map((c) => ({ action: c.action, pass: c.pass, checks: `${c.checks.passed}/${c.checks.total}`, errors: c.errors.length })),
  });
});

const out = {
  task: 'A-22 存档兼容矩阵',
  baseline: 'deliver/K-19V @ 8923f25',
  script: 'deliver/A-22/audit-save-matrix.mjs',
  fixtures: fixtureFiles,
  fixedNow: FIXED_NOW,
  summary: {
    fixtures: fixtures.length,
    actionsPerFixture: 3,
    cells: allCells.length,
    pass: allCells.filter((c) => c.pass).length,
    fail: allCells.filter((c) => !c.pass).length,
  },
  fixtureResults,
  cells: allCells,
};

writeFileSync(join(HERE, 'matrix-6x3.json'), JSON.stringify(out, null, 2) + '\n');

const header = ['fixture', 'era', 'action', 'result', 'checks', 'errors', 'warnings', 'changedOriginal', 'lostOriginal', 'filledDefaults', 'note'];
const rows = [header.join('\t')];
for (const c of allCells) {
  let note = '';
  if (c.action === 'load') {
    note = `preserved=${c.original.preserved}/${c.original.preserved + c.original.changed + c.original.lost + c.original.expanded},changed=${c.original.changed},lost=${c.original.lost},expanded=${c.original.expanded},filled=${c.filled.count},sideLost=${c.side.lost.length},codexNew=${c.codexNewAtLoad},achNew=${c.achNewAtLoad}`;
  } else if (c.action === 'settle') {
    note = `year=${c.play ? c.play.startYear + '→' + c.play.endYear : ''},actions=${c.play ? c.play.actions : ''},events=${c.play ? c.play.events : ''},death=${c.death ? (c.death.key || c.death.kind) : ''}`;
  } else if (c.action === 'reload') {
    note = `stateLost=${c.stateDiff.lost},stateChanged=${c.stateDiff.changed},sideLost=${c.sideDiff.lost},sideChanged=${c.sideDiff.changed}`;
  }
  rows.push([
    c.fixtureId,
    c.era,
    c.action,
    c.pass ? 'PASS' : 'FAIL',
    `${c.checks.passed}/${c.checks.total}`,
    c.errors.length,
    c.warnings.length,
    c.action === 'load' ? c.original.changed : (c.action === 'reload' ? c.stateDiff.changed : ''),
    c.action === 'load' ? c.original.lost : (c.action === 'reload' ? c.stateDiff.lost : ''),
    c.action === 'load' ? c.filled.count : '',
    note,
  ].map((x) => String(x == null ? '' : x).replace(/\t|\n/g, ' ')).join('\t'));
}
writeFileSync(join(HERE, 'matrix-6x3.tsv'), rows.join('\n') + '\n');

/* 控制台摘要 */
console.log(`===== A-22 存档兼容矩阵 · ${fixtures.length} 夹具 × 3 动作 =====`);
for (const c of allCells) {
  const mark = c.pass ? 'PASS' : 'FAIL';
  const extra = c.action === 'load'
    ? `checks=${c.checks.passed}/${c.checks.total} changed=${c.original.changed} lost=${c.original.lost} filled=${c.filled.count} errors=${c.errors.length}`
    : c.action === 'settle'
      ? `checks=${c.checks.passed}/${c.checks.total} death=${c.death ? (c.death.key || c.death.kind) : '-'} errors=${c.errors.length}`
      : `checks=${c.checks.passed}/${c.checks.total} stateLost=${c.stateDiff.lost} stateChanged=${c.stateDiff.changed} errors=${c.errors.length}`;
  console.log(`${mark} ${c.fixtureId} [${c.action}] · ${extra}`);
  for (const f of c.checks.failures || []) console.log(`    CHECK FAIL ${f.path} want=${JSON.stringify(f.want)} got=${JSON.stringify(f.got)}`);
  for (const e of c.errors || []) console.log(`    ERROR ${String(e).split('\n')[0]}`);
}
console.log(`\n合计：${out.summary.pass} PASS / ${out.summary.fail} FAIL（${out.summary.cells} 格）`);
restoreGlobals();
process.exit(out.summary.fail ? 1 : 0);
