/* W7-TW · 首小时（16–30 岁）卡池正文字数测量（改前/改后通用）
 * 用法：node docs/review/w7/TW/tools/measure-lengths.mjs <repoRoot> <outCsv>
 * 口径：
 *   - 卡池 = EVENTS + STORY + ORIGIN_PICK/GOAL_PICK/WAY_PICK + 其它导出的卡数组（去重、去 debug）
 *   - 年龄窗口与 [16,30] 有交集（缺省 ageMin=16 / ageMax=999）
 *   - body_visible_chars：玩家首屏可见正文（不含 <details> 折叠内文字，去 HTML 标签与空白）
 *   - body_total_chars：整段正文（含折叠内文字，去标签与空白）
 *   - body_raw_len：body 字符串原始长度（含 HTML 标签，sim-pace 口径）
 */
import fs from 'node:fs';
import path from 'node:path';
const [rootArg, outCsv] = process.argv.slice(2);
const root = path.resolve(rootArg || '.');
const life = await import(path.join(root, 'src/life.js'));
const { rollSpirit } = await import(path.join(root, 'src/spirit.js'));
const st = { merit: 0, done: {}, spirit: rollSpirit(), sword: null, tribulation: null, life: life.newLife() };
const l = life.ensure(st); l.year = 20; l.origin = 'mountain'; l.way = 'sword';
try { life.initWorld(st); } catch {}

const byId = new Map();
function add(card, source) {
  if (!card || typeof card !== 'object' || !card.id || card.debug) return;
  if (!byId.has(card.id)) byId.set(card.id, { card, sources: new Set([source]) });
  else byId.get(card.id).sources.add(source);
}
for (const c of (life.EVENTS || [])) add(c, 'EVENTS');
for (const c of (life.STORY || [])) add(c, 'STORY');
for (const k of ['ORIGIN_PICK','GOAL_PICK','WAY_PICK','GATE_CARD','LINEAGE_CARD','LINEAGE_ECHO']) {
  const v = life[k]; if (v && v.id) add(v, k);
}
for (const k of ['CHAPTER_CARDS','ORIGIN_CARDS','WAY_CARDS','GOAL_CARDS','SPIRIT_CARDS','RIVAL_CARDS','TRIAL','ACT2','FOE_CARDS','KARMA_CARDS','NPCCARDS']) {
  const v = life[k]; if (Array.isArray(v)) for (const c of v) add(c, k);
}
function bodyOf(card) {
  try { return typeof card.body === 'function' ? String(card.body(st) || '') : String(card.body || ''); }
  catch { return String(card.body || ''); }
}
function stripTags(s) { return String(s).replace(/<[^>]*>/g, ''); }
function plainLen(s) { return [...stripTags(s).replace(/\s+/g, '')].length; }
function visiblePart(raw) {
  return String(raw).replace(/<details\b[\s\S]*?<\/details>/gi, '');
}
function foldPart(raw) {
  const out = [];
  const re = /<details\b[\s\S]*?<\/details>/gi;
  let m;
  while ((m = re.exec(String(raw)))) out.push(stripTags(m[0]).replace(/^\s*细看\s*/, ''));
  return out.join('');
}
const rows = [];
for (const [id, { card, sources }] of byId) {
  const ageMin = card.ageMin ?? (card.at != null ? card.at : 16);
  const ageMax = card.ageMax ?? 999;
  if (!(ageMin <= 30 && ageMax >= 16)) continue;
  const raw = bodyOf(card);
  const vis = visiblePart(raw);
  const fold = foldPart(raw);
  rows.push({
    id,
    title: card.title || '',
    source: [...sources].join('+'),
    ageMin, ageMax,
    scenes: (card.scenes || [card.scene || '']).join('|'),
    flags: [card.early && 'early', card.chain && 'chain', card.ledger && 'ledger', card.way && `way:${card.way}`, card.origin && `origin:${card.origin}`, card.spirit && `spirit:${card.spirit}`, card.goal && `goal:${card.goal}`].filter(Boolean).join('|'),
    body_visible_chars: plainLen(vis),
    body_total_chars: plainLen(raw),
    fold_chars: plainLen(fold),
    body_raw_len: raw.length,
    has_fold: /<details\b/i.test(raw) ? 1 : 0,
    over_200_visible: plainLen(vis) > 200 ? 1 : 0,
    over_300_visible: plainLen(vis) > 300 ? 1 : 0,
    over_200_total: plainLen(raw) > 200 ? 1 : 0,
    over_300_total: plainLen(raw) > 300 ? 1 : 0,
  });
}
rows.sort((a, b) => b.body_visible_chars - a.body_visible_chars || a.id.localeCompare(b.id));
const cols = ['id','title','source','ageMin','ageMax','scenes','flags','body_visible_chars','body_total_chars','fold_chars','body_raw_len','has_fold','over_200_visible','over_300_visible','over_200_total','over_300_total'];
const esc = (v) => { const s = String(v ?? ''); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const csv = [cols.join(','), ...rows.map(r => cols.map(c => esc(r[c])).join(','))].join('\n') + '\n';
fs.writeFileSync(outCsv, csv, 'utf8');
const vals = rows.map(r => r.body_visible_chars).sort((a, b) => a - b);
const q = (p) => vals[Math.min(vals.length - 1, Math.floor(p * (vals.length - 1)))];
const totals = rows.map(r => r.body_total_chars).sort((a, b) => a - b);
const qt = (p) => totals[Math.min(totals.length - 1, Math.floor(p * (totals.length - 1)))];
const summary = {
  root, cards: rows.length,
  visible: { min: vals[0], p25: q(.25), median: q(.5), p75: q(.75), p90: q(.9), max: vals[vals.length - 1], over200: rows.filter(r => r.over_200_visible).length, over300: rows.filter(r => r.over_300_visible).length },
  total: { median: qt(.5), p90: qt(.9), max: totals[totals.length - 1], over200: rows.filter(r => r.over_200_total).length, over300: rows.filter(r => r.over_300_total).length },
  folded: rows.filter(r => r.has_fold).length,
};
console.log(JSON.stringify(summary, null, 2));
fs.writeFileSync(outCsv.replace(/\.csv$/, '.summary.json'), JSON.stringify({ summary, rows }, null, 2), 'utf8');
