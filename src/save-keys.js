/* 灵墟 · 存档键、版本迁移与坏档恢复
 * ------------------------------------------------------------------
 * 所有 localStorage 键集中在这里，避免多个页面各写一份字符串。
 * 迁移只补版本号，不擅自改玩法字段；老存档照常进游戏。
 *
 * K-05 新增（都只写新键，不动主档格式）：
 *   - 自动备份：BACKUP_KEY 最多 3 份，按时间新→旧；单份过大时只留 1 份。
 *   - 坏档留底：CORRUPT_KEY 保留最近一次读不出来的原文，供导出排查。
 *   - 恢复：recoverSaveIfNeeded() 先备份、再槽位，逐份验结构，恢复后写回主档。
 *   - 导入：parseSaveJSON() 统一验 JSON/结构/版本；tryWriteSave() 原子写并回读校验。
 *   - 槽位：sanitizeSlots() 固定上限 9，坏项置空，不让一条烂数据拖垮整排。
 *
 * 注意：flushSaveFromDisk() 的语义保持不变——读主档、补版本、原样写回，
 *       不碰备份/槽位，避免把别的标签页或调试写入吃掉。
 */

export const SAVE_KEY = 'lingxu.save.v1';
export const RELIC_KEY = 'lingxu.relic.v1';
export const SETTINGS_KEY = 'lingxu.settings.v1';
export const SLOTS_KEY = 'lingxu.slots.v1';
export const SESSION_KEY = 'lingxu.session.v1';
export const CODEX_KEY = 'lingxu.codex.v1';
export const ACH_KEY = 'lingxu.ach.v1';
export const ABYSS_SAVE_KEY = 'lingxu.abyss.save.v1';
export const ABYSS_LASTRUN_KEY = 'lingxu.abyss.lastrun.v1';
export const ABYSS_REWARD_KEY = 'lingxu.abyss.reward.v1';
export const REALM_SAVE_KEY = 'lingxu.secret-realm.v2';
export const PETAL_SAVE_KEY = 'lingxu.petal.save.v1';
export const TRAIL_MARKS_KEY = 'lingxu.trial.marks.v1';
/* 导出/导入、档位、备份一起带走的侧键：百册 / 成就 / 遗泽 / 试炼印记。 */
export const SIDECAR_KEYS = [CODEX_KEY, ACH_KEY, RELIC_KEY, TRAIL_MARKS_KEY];
export const EXPORT_FORMAT = 'lingxu.save.bundle';
export const EXPORT_VERSION = 2;
export const BACKHILL_NPC_KEY = 'lingxu.backhill.npc.v1';
export const BACKHILL_TRIAL_KEY = 'lingxu.backhill.trial.v1';
export const BACKHILL_DIFF_KEY = 'lingxu.backhill.diff.v1';
export const RAIL_KEY = 'lingxu.rail.closed';
export const REALM_MUTED_KEY = 'lingxu.realm.muted.v1';

/* 自动备份与坏档留底：与主档分开，老代码不认识也不影响。 */
export const BACKUP_KEY = 'lingxu.save.backup.v1';
export const CORRUPT_KEY = 'lingxu.save.corrupt.v1';

export const SAVE_VERSION = 2;
export const CODEX_VERSION = 2;
export const SLOT_MAX = 9;
export const BACKUP_MAX = 3;
/* localStorage 一般按 UTF-16 计，200k 字符约 400KB；三份最多约 1.2MB。 */
export const BACKUP_MAX_CHARS = 200000;
export const CORRUPT_MAX_CHARS = 200000;

/* 心渊三张表各自的版本：老档没有 schemaVersion，读取时按 1 迁移。 */
export const ABYSS_META_VERSION = 2;
export const ABYSS_LASTRUN_VERSION = 1;
export const ABYSS_REWARD_VERSION = 1;

/** 结构上是不是一份可读的命簿：有 life 对象，或有带灵根的 spirit（旧 3D 档）。 */
export function isValidSave(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
  const lifeOk = raw.life && typeof raw.life === 'object' && !Array.isArray(raw.life);
  const spiritOk = raw.spirit && typeof raw.spirit === 'object' && !Array.isArray(raw.spirit);
  return !!(lifeOk || spiritOk);
}

/** 老存档补版本号；未来版本不降级；坏数据返回 null，交给调用方当新档处理。 */
export function migrateSave(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const v = Number(raw.saveVersion);
  if (!Number.isFinite(v) || v < SAVE_VERSION) raw.saveVersion = SAVE_VERSION;
  else raw.saveVersion = Math.floor(v);
  return raw;
}

/** 图鉴老档补版本与空集；坏数据返回 null，让调用方从空册开始。 */
export function migrateCodex(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (!raw.cats || typeof raw.cats !== 'object') raw.cats = {};
  if (!raw.seeds || typeof raw.seeds !== 'object') raw.seeds = {};
  raw.v = CODEX_VERSION;
  return raw;
}

/** 跨页前把磁盘上的那一世再写一遍：只补版本号，不覆盖内存里的新账。
 *  有内存 state 的页面仍应调用自己的 save()。
 *  刻意不碰自动备份/槽位：这里只做“外部写入同步”，不能把别的标签页写进来的账吃掉。 */
export function flushSaveFromDisk() {
  try {
    const raw = readSave();
    if (raw) localStorage.setItem(SAVE_KEY, JSON.stringify(raw));
  } catch { /* 隐私模式忽略 */ }
}

/** 读主档：解析失败或结构不对都返回 null，不让白屏。纯读，不做恢复/写入。 */
export function readSave() {
  try {
    return migrateSave(JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'));
  } catch {
    return null;
  }
}

/* ---------------------------- 侧键（百册/成就/遗泽/印记） ---------------------------- */

const SAFE_SKIP = new Set(['__proto__', 'constructor', 'prototype']);
const isPlainObject = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

function readJSONObject(key) {
  try {
    const raw = JSON.parse(localStorage.getItem(key) || 'null');
    return isPlainObject(raw) ? raw : null;
  } catch {
    return null;
  }
}

function writeJSONObject(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/** 只保留认识的四条侧键，且只接受对象值；坏值丢掉，不拖垮导入。 */
export function cleanSidecars(sidecars) {
  const out = {};
  if (!isPlainObject(sidecars)) return out;
  for (const key of SIDECAR_KEYS) {
    if (isPlainObject(sidecars[key])) out[key] = sidecars[key];
  }
  return out;
}

/** 当前机器上的侧键快照；导出、槽位、自动备份共用。 */
export function collectSidecars() {
  const out = {};
  for (const key of SIDECAR_KEYS) {
    const value = readJSONObject(key);
    if (value) out[key] = value;
  }
  return out;
}

function mergeNumMap(a, b) {
  const out = {};
  const aa = isPlainObject(a) ? a : {};
  const bb = isPlainObject(b) ? b : {};
  for (const key of new Set([...Object.keys(aa), ...Object.keys(bb)])) {
    if (!key || SAFE_SKIP.has(key)) continue;
    const v = Math.max(Number(aa[key]) || 0, Number(bb[key]) || 0);
    if (v) out[key] = v;
  }
  return out;
}

function mergeCodex(cur, inc) {
  const a = isPlainObject(cur) ? cur : {};
  const b = isPlainObject(inc) ? inc : {};
  const out = { ...a };
  out.v = Math.max(Number(a.v) || 0, Number(b.v) || 0, CODEX_VERSION);
  const ac = isPlainObject(a.cats) ? a.cats : {};
  const bc = isPlainObject(b.cats) ? b.cats : {};
  out.cats = {};
  for (const cat of new Set([...Object.keys(ac), ...Object.keys(bc)])) {
    if (SAFE_SKIP.has(cat)) continue;
    out.cats[cat] = mergeNumMap(ac[cat], bc[cat]);
  }
  out.seeds = mergeNumMap(a.seeds, b.seeds);
  out.finished = mergeNumMap(a.finished, b.finished);
  out.endings = mergeNumMap(a.endings, b.endings);
  out.totalYears = Math.max(Number(a.totalYears) || 0, Number(b.totalYears) || 0);
  if (isPlainObject(a.lifeNew) || isPlainObject(b.lifeNew)) {
    const al = isPlainObject(a.lifeNew) ? a.lifeNew : {};
    const bl = isPlainObject(b.lifeNew) ? b.lifeNew : {};
    out.lifeNew = {};
    for (const seed of new Set([...Object.keys(al), ...Object.keys(bl)])) {
      if (SAFE_SKIP.has(seed)) continue;
      out.lifeNew[seed] = mergeNumMap(al[seed], bl[seed]);
    }
  }
  return out;
}

function mergeAch(cur, inc) {
  const a = isPlainObject(cur) ? cur : {};
  const b = isPlainObject(inc) ? inc : {};
  const out = { ...a };
  out.v = Math.max(Number(a.v) || 0, Number(b.v) || 0, 1);
  out.unlocked = mergeNumMap(a.unlocked, b.unlocked);
  out.endings = mergeNumMap(a.endings, b.endings);
  out.seeds = mergeNumMap(a.seeds, b.seeds);
  const ended = {};
  for (const src of [a.ended, b.ended]) {
    if (!isPlainObject(src)) continue;
    for (const [key, value] of Object.entries(src)) {
      if (!key || SAFE_SKIP.has(key) || !isPlainObject(value)) continue;
      if (!ended[key] || (Number(value.year) || 0) > (Number(ended[key].year) || 0)) ended[key] = value;
    }
  }
  out.ended = ended;
  const sa = isPlainObject(a.stats) ? a.stats : {};
  const sb = isPlainObject(b.stats) ? b.stats : {};
  out.stats = {};
  for (const key of ['deaths', 'finished', 'totalYears', 'bestYear', 'bestRank']) {
    out.stats[key] = Math.max(Number(sa[key]) || 0, Number(sb[key]) || 0);
  }
  out.stats.lives = Math.max(1, Number(sa.lives) || 0, Number(sb.lives) || 0, Object.keys(out.seeds).length);
  out.codexSeeded = (a.codexSeeded || b.codexSeeded) ? 1 : 0;
  return out;
}

function mergeTrialMarks(cur, inc, saveBornAt) {
  const a = isPlainObject(cur) ? cur : null;
  const b = isPlainObject(inc) ? inc : null;
  if (!a) return b;
  if (!b) return a;
  const cap = { sword: 6, abyss: 6, trial: 3 };
  const ma = isPlainObject(a.marks) ? a.marks : {};
  const mb = isPlainObject(b.marks) ? b.marks : {};
  const clamp = (kind, v) => Math.max(0, Math.min(cap[kind], Math.round(Number(v) || 0)));
  const merged = {
    sword: Math.max(clamp('sword', ma.sword), clamp('sword', mb.sword)),
    abyss: Math.max(clamp('abyss', ma.abyss), clamp('abyss', mb.abyss)),
    trial: Math.max(clamp('trial', ma.trial), clamp('trial', mb.trial)),
  };
  const ca = Number(a.at) || 0;
  const cb = Number(b.at) || 0;
  const born = Number(saveBornAt) || 0;
  if (ca && cb && ca === cb) return { at: ca, marks: merged };
  if (born && cb === born) return { at: cb, marks: merged };
  if (born && ca === born) return { at: ca, marks: merged };
  const hasB = !!(mb.sword || mb.abyss || mb.trial);
  if (!ca && cb && hasB) return { at: cb, marks: merged };
  return ca ? { at: ca, marks: merged } : { at: cb, marks: merged };
}

/** 导入侧键：与现有侧键合并（取并集/较大值），不覆盖本机已有的收集与成就。 */
export function mergeSidecars(sidecars, saveData) {
  const incoming = cleanSidecars(sidecars);
  let changed = false;
  for (const key of Object.keys(incoming)) {
    const cur = readJSONObject(key);
    let merged = null;
    if (key === CODEX_KEY) merged = mergeCodex(cur || { v: CODEX_VERSION, cats: {}, seeds: {} }, incoming[key]);
    else if (key === ACH_KEY) {
      merged = mergeAch(cur || { v: 1, unlocked: {}, endings: {}, seeds: {}, ended: {}, stats: {} }, incoming[key]);
    } else if (key === RELIC_KEY) merged = cur || incoming[key];
    else if (key === TRAIL_MARKS_KEY) {
      merged = mergeTrialMarks(cur, incoming[key], saveData && saveData.life && saveData.life.bornAt);
    }
    if (merged && writeJSONObject(key, merged)) changed = true;
  }
  return changed;
}

/** 导出：带版本封套 + 侧键；旧版纯主档 JSON 仍由 parseSaveJSON 接受。 */
export function exportSaveText(data, opts = {}) {
  const sidecars = isPlainObject(opts && opts.sidecars)
    ? cleanSidecars(opts.sidecars)
    : collectSidecars();
  return JSON.stringify({
    format: EXPORT_FORMAT,
    exportVersion: EXPORT_VERSION,
    save: data,
    sidecars,
  }, null, 2);
}

/** 解析导入文本：BOM、空串、坏 JSON、缺 life/灵根都在这里拦住。 */
export function parseSaveJSON(text) {
  if (typeof text !== 'string') return { error: '不是有效的 JSON。' };
  const clean = text.replace(/^\uFEFF/, '').trim();
  if (!clean) return { error: '存档是空的。' };
  let parsed;
  try { parsed = JSON.parse(clean); } catch { return { error: '不是有效的 JSON。' }; }
  let sidecars = null;
  let data = parsed;
  if (isPlainObject(parsed) && parsed.format === EXPORT_FORMAT && isPlainObject(parsed.save)) {
    sidecars = isPlainObject(parsed.sidecars) ? cleanSidecars(parsed.sidecars) : {};
    data = parsed.save;
  }
  if (!isValidSave(data)) return { error: '这不像灵墟的存档：缺少 life 或灵根。' };
  return sidecars ? { data: migrateSave(data), sidecars } : { data: migrateSave(data) };
}

/* ---------------------------- 自动备份 / 坏档留底 ---------------------------- */

function parseRawSave(raw) {
  if (typeof raw !== 'string' || !raw) return null;
  try {
    const data = migrateSave(JSON.parse(raw));
    return isValidSave(data) ? data : null;
  } catch { return null; }
}

function backupLabel(data) {
  const l = data && data.life;
  if (!l) return '只有灵根';
  return `第 ${Math.max(0, Number(l.year) || 0)} 年 · ${l.gender || '未定'}`;
}

/** 备份列表：新→旧，只返回能解析、结构完整的；坏条目直接丢掉。 */
export function listBackups() {
  try {
    const a = JSON.parse(localStorage.getItem(BACKUP_KEY) || '[]');
    if (!Array.isArray(a)) return [];
    return a
      .filter((b) => b && typeof b === 'object' && typeof b.raw === 'string' && parseRawSave(b.raw))
      .map((b) => {
        const data = parseRawSave(b.raw);
        return {
          at: Number.isFinite(Number(b.at)) ? Number(b.at) : 0,
          reason: typeof b.reason === 'string' ? b.reason : 'auto',
          year: Number(data.life?.year) || 0,
          label: backupLabel(data),
          saveVersion: data.saveVersion,
          bytes: b.raw.length,
          raw: b.raw,
          sidecars: cleanSidecars(b.sidecars),
        };
      })
      .sort((x, y) => y.at - x.at)
      .slice(0, BACKUP_MAX);
  } catch { return []; }
}

function writeBackupList(list) {
  const trimmed = list.slice(0, BACKUP_MAX);
  try {
    localStorage.setItem(BACKUP_KEY, JSON.stringify(trimmed));
    return true;
  } catch {
    // 配额紧：先只保最新一份，别让备份把主档挤掉
    try {
      if (trimmed.length) localStorage.setItem(BACKUP_KEY, JSON.stringify(trimmed.slice(0, 1)));
      else localStorage.removeItem(BACKUP_KEY);
      return true;
    } catch { return false; }
  }
}

/** 把当前主档留一份自动备份；内容与最新一份相同则不重复写。 */
export function backupCurrentSave(reason = 'auto') {
  let raw = null;
  try { raw = localStorage.getItem(SAVE_KEY); } catch { return false; }
  if (!raw || !parseRawSave(raw)) return false;
  const list = listBackups();
  const sidecars = collectSidecars();
  if (list[0] && list[0].raw === raw && JSON.stringify(list[0].sidecars || {}) === JSON.stringify(sidecars)) return false;
  const data = parseRawSave(raw);
  const next = [
    { at: Date.now(), reason: String(reason || 'auto'), year: Number(data.life?.year) || 0, raw, sidecars },
    ...list.filter((b) => !(b.raw === raw && JSON.stringify(b.sidecars || {}) === JSON.stringify(sidecars))),
  ].slice(0, BACKUP_MAX);
  // 总字符上限：从新到旧保留，超出的旧份丢掉；最新一份再大也至少留一份
  let total = 0;
  const kept = [];
  for (const b of next) {
    if (kept.length && total + b.raw.length > BACKUP_MAX_CHARS) continue;
    kept.push(b);
    total += b.raw.length;
  }
  return writeBackupList(kept);
}

/** 配额满时先丢自动备份（keep=0 全丢），主档优先。 */
export function pruneBackups(keep = 0) {
  const n = Math.max(0, Math.min(BACKUP_MAX, Number(keep) || 0));
  try {
    if (!n) localStorage.removeItem(BACKUP_KEY);
    else {
      const list = listBackups().slice(0, n).map((b) => ({ at: b.at, reason: b.reason, year: b.year, raw: b.raw, sidecars: b.sidecars }));
      localStorage.setItem(BACKUP_KEY, JSON.stringify(list));
    }
    return true;
  } catch { return false; }
}

/** 单删一份自动备份（UI 用）。 */
export function removeBackup(index) {
  const list = listBackups().map((b) => ({ at: b.at, reason: b.reason, year: b.year, raw: b.raw, sidecars: b.sidecars }));
  const i = Number(index);
  if (!Number.isInteger(i) || i < 0 || i >= list.length) return false;
  list.splice(i, 1);
  return writeBackupList(list);
}

/** 读坏档留底：只留最近一次，raw 可能被截到上限。 */
export function readCorrupt() {
  try {
    const o = JSON.parse(localStorage.getItem(CORRUPT_KEY) || 'null');
    return o && typeof o === 'object' && typeof o.raw === 'string' ? o : null;
  } catch { return null; }
}

export function stashCorrupt(raw) {
  const text = String(raw == null ? '' : raw);
  try {
    localStorage.setItem(CORRUPT_KEY, JSON.stringify({
      at: Date.now(),
      bytes: text.length,
      raw: text.slice(0, CORRUPT_MAX_CHARS),
    }));
    return true;
  } catch { return false; }
}

export function clearCorrupt() {
  try { localStorage.removeItem(CORRUPT_KEY); } catch { /* 隐私模式忽略 */ }
}

/* ---------------------------- 槽位 ---------------------------- */

/** 槽位清洗：固定上限、坏项变空、合法项补版本；格式保持 [{at,label,data}]。 */
export function sanitizeSlots(value, max = SLOT_MAX) {
  const n = Math.max(0, Math.min(SLOT_MAX, Number(max) || SLOT_MAX));
  const arr = Array.isArray(value) ? value.slice(0, n) : [];
  const out = Array(n).fill(null);
  for (let i = 0; i < arr.length; i += 1) {
    const e = arr[i];
    if (!e || typeof e !== 'object' || Array.isArray(e)) continue;
    if (!isValidSave(e.data)) continue;
    const entry = {
      at: Number.isFinite(Number(e.at)) ? Number(e.at) : 0,
      label: typeof e.label === 'string' ? e.label.slice(0, 80) : '',
      data: migrateSave(e.data),
    };
    const sidecars = cleanSidecars(e.sidecars);
    if (Object.keys(sidecars).length) entry.sidecars = sidecars;
    out[i] = entry;
  }
  return out;
}

export function readSlotStore(max = SLOT_MAX) {
  const n = Math.max(0, Math.min(SLOT_MAX, Number(max) || SLOT_MAX));
  try {
    return sanitizeSlots(JSON.parse(localStorage.getItem(SLOTS_KEY) || '[]'), n);
  } catch {
    return Array(n).fill(null);
  }
}

export function writeSlotStore(arr, max = SLOT_MAX) {
  try {
    localStorage.setItem(SLOTS_KEY, JSON.stringify(sanitizeSlots(arr, max)));
    return true;
  } catch { return false; }
}

/* ---------------------------- 写主档 / 恢复 ---------------------------- */

/**
 * 写主档：先验结构，再写，再回读比对。
 * 配额满时默认先清自动备份重试一次；allowPrune=false 用于“正在从备份恢复”，
 * 避免还没写成就把唯一的备份删掉。
 */
export function tryWriteSave(data, opts = {}) {
  const migrated = migrateSave(data);
  if (!isValidSave(migrated)) return { ok: false, error: new Error('invalid-save') };
  const text = JSON.stringify(migrated);
  const allowPrune = opts.allowPrune !== false;
  const attempt = () => {
    localStorage.setItem(SAVE_KEY, text);
    if (localStorage.getItem(SAVE_KEY) !== text) throw new Error('readback-mismatch');
  };
  try {
    attempt();
    return { ok: true, text };
  } catch (e) {
    if (allowPrune) pruneBackups(0);
    try {
      attempt();
      return { ok: true, text, pruned: allowPrune };
    } catch (e2) {
      return { ok: false, error: e2 || e, text };
    }
  }
}

/**
 * 开场恢复：主档能读就什么都不做；读不出来依次试自动备份、槽位。
 * 恢复成功会写回主档；失败会把主键移除（让这一世按新档开），原文进坏档留底。
 * 返回 {status:'ok'|'empty'|'recovered'|'corrupt', data?, from?, at?}
 */
export function recoverSaveIfNeeded() {
  let raw = null;
  try { raw = localStorage.getItem(SAVE_KEY); } catch { return { status: 'empty' }; }
  if (!raw) return { status: 'empty' };
  let data = null;
  try { data = migrateSave(JSON.parse(raw)); } catch { /* 坏 JSON */ }
  if (isValidSave(data)) return { status: 'ok', data };

  let stashed = stashCorrupt(raw);

  for (const b of listBackups()) {
    const d = parseRawSave(b.raw);
    if (!d) continue;
    const w = tryWriteSave(d, { allowPrune: false });
    if (w.ok) {
      mergeSidecars(b.sidecars, d);
      if (!stashed) stashCorrupt(raw);
      return { status: 'recovered', from: 'backup', at: b.at, data: d };
    }
  }

  const slots = readSlotStore(SLOT_MAX);
  for (let i = 0; i < slots.length; i += 1) {
    const s = slots[i];
    if (!s) continue;
    const w = tryWriteSave(s.data, { allowPrune: false });
    if (w.ok) {
      mergeSidecars(s.sidecars, s.data);
      if (!stashed) stashCorrupt(raw);
      return { status: 'recovered', from: 'slot', slot: i, at: s.at, data: s.data };
    }
  }

  // 都救不回来：先留底，再移走主键，让新一世能正常开局
  try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ }
  if (!stashed) stashCorrupt(raw);
  return { status: 'corrupt' };
}
