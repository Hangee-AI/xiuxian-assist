/* W7-E7 内容 QA 审计（错字/口径/禁词/称谓/性别代词/时长）
 *
 * 用法：
 *   node docs/review/w7/E7/tools/qa-audit.mjs --root=/workspace/repo --scope=e1 --json=... --md=...
 *   --scope=e1       W7-E1 高光事件 30 张（src/data_events_ext15.js）
 *   --scope=e4       W7-E4 回响链 14 条 / 44 张（data_ledger_ext26.js）
 *   --scope=e5       W7-E5 核心 12 人 / 48 张（data_events_ext16.js + data_ledger_ext27.js）
 *   --scope=endings  十二结局页（src/life.js ENDING_TALES）
 *
 * 只读检查，不改数据；时长按 300 汉字/分钟（5 字/秒）折算。
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const arg = (k, d = '') => {
  const hit = args.find((x) => x.startsWith(`--${k}=`));
  return hit ? hit.slice(k.length + 3) : d;
};
const ROOT = path.resolve(arg('root', process.cwd()));
const SCOPE = arg('scope', 'e1');
const JSON_OUT = arg('json');
const MD_OUT = arg('md');

const BANNED = /仿佛|宛如|不禁|顿时|似乎|像是|这一刻|刹那|命运|宿命|齿轮|救赎|怅然|释然|释怀|心底最柔软的地方|某种意义|微微|轻轻|淡淡|渐渐|缓缓|默默|悄悄/g;
const GENDERED = /(?:说|叫|让|称|喊)(?:师姐|师兄|姑娘|公子)/g;
const CJK = (s) => ((String(s || '').match(/[\u4e00-\u9fff]/g) || []).length);
const READ_SEC = (n) => Math.round((n / 300) * 60);
const textOf = (c) => [c.kicker, c.title, c.body, ...(c.opts || []).map((o) => `${o.t || ''}${o.res || ''}`)].filter((x) => typeof x === 'string').join('');

function dupSentences(text) {
  const out = [];
  const sents = String(text || '').split(/[。！？\n]/).map((x) => x.trim()).filter((x) => CJK(x) >= 10);
  const seen = new Set();
  for (const s of sents) {
    if (seen.has(s)) out.push(s);
    seen.add(s);
  }
  return out;
}

function checkCard(label, card, kind) {
  const issues = [];
  const body = typeof card.body === 'function' ? '（函数正文，运行时展开）' : String(card.body || '');
  const bodyCJK = CJK(body);
  const text = textOf({ ...card, body });
  const banned = [...new Set(text.match(BANNED) || [])];
  if (banned.length) issues.push(`禁词：${banned.join('/')}`);
  const dup = dupSentences(body);
  if (dup.length) issues.push(`重复句：${dup[0].slice(0, 30)}`);
  const gendered = [...new Set(text.match(GENDERED) || [])];
  if (gendered.length) issues.push(`性别称谓：${gendered.join('/')}`);
  const opts = card.opts || [];
  if (kind === 'event' && opts.length !== 3) issues.push(`选项数 ${opts.length} ≠ 3`);
  if (kind === 'ledger' && opts.length < 2) issues.push(`选项数 ${opts.length} < 2`);
  if (kind === 'e1' && (bodyCJK < 500 || bodyCJK > 800)) issues.push(`body 汉字 ${bodyCJK} 越界（500–800）`);
  if (kind === 'e5-event' && (bodyCJK < 500 || bodyCJK > 800)) issues.push(`body 汉字 ${bodyCJK} 越界（500–800）`);
  if (kind === 'e1' && !card.cg) issues.push('缺 cg');
  if (kind === 'e1' && !card.once) issues.push('once 不是 true');
  if (!card.title) issues.push('缺 title');
  if (!body.trim()) issues.push('body 为空');
  // 字段白名单（只用既有字段）
  const allow = {
    e1: new Set(['id', 'once', 'scenes', 'ageMin', 'ageMax', 'kicker', 'title', 'cg', 'body', 'opts']),
    'e5-event': new Set(['id', 'once', 'scenes', 'ageMin', 'ageMax', 'who', 'art', 'cg', 'kicker', 'title', 'body', 'opts']),
    opener: new Set(['id', 'once', 'sig', 'scenes', 'ageMin', 'ageMax', 'title', 'body', 'opts']),
    ret: new Set(['title', 'branch', 'body', 'opts']),
  }[kind];
  if (allow) {
    const extra = Object.keys(card).filter((k) => !allow.has(k));
    if (extra.length) issues.push(`新增字段：${extra.join('/')}`);
  }
  return {
    label, id: card.id || '', title: card.title || '', kind,
    bodyCJK, readSec: READ_SEC(bodyCJK), optCount: opts.length,
    issues, ok: issues.length === 0,
  };
}

const lifeUrl = pathToFileURL(path.join(ROOT, 'src/life.js')).href;
const life = await import(lifeUrl);
const rows = [];

if (SCOPE === 'e1') {
  const cards = life.EVENTS.filter((e) => e.id && e.id.startsWith('a2e15_'));
  for (const [i, c] of cards.entries()) {
    rows.push({ n: i + 1, scene: c.kicker || '', ...checkCard('e1', c, 'e1') });
  }
} else if (SCOPE === 'e4') {
  const mod = await import(pathToFileURL(path.join(ROOT, 'src/data_ledger_ext26.js')).href);
  const openers = mod.LEDGER_OPENERS_EXT26 || [];
  const returns = mod.LEDGER_RETURNS_EXT26 || {};
  let n = 0;
  for (const c of openers) rows.push({ n: ++n, scene: `开头·${c.id}`, ...checkCard('e4-opener', c, 'opener') });
  for (const [chain, arr] of Object.entries(returns)) {
    for (const c of arr) rows.push({ n: ++n, scene: `回响·${chain}`, ...checkCard(`e4-return:${chain}`, c, 'ret') });
  }
} else if (SCOPE === 'e5') {
  const ev = await import(pathToFileURL(path.join(ROOT, 'src/data_events_ext16.js')).href);
  const lg = await import(pathToFileURL(path.join(ROOT, 'src/data_ledger_ext27.js')).href);
  let n = 0;
  for (const c of ev.EVENTS_EXT16 || []) rows.push({ n: ++n, scene: `名场面·${c.who || ''}`, ...checkCard('e5-name', c, 'e5-event') });
  for (const c of lg.LEDGER_OPENERS_EXT27 || []) rows.push({ n: ++n, scene: `初遇·${c.id}`, ...checkCard('e5-opener', c, 'opener') });
  for (const [chain, arr] of Object.entries(lg.LEDGER_RETURNS_EXT27 || {})) {
    for (const c of arr) rows.push({ n: ++n, scene: `弧线·${chain}`, ...checkCard(`e5-return:${chain}`, c, 'ret') });
  }
} else if (SCOPE === 'endings') {
  const order = life.ENDING_ORDER || Object.keys(life.ENDING_TALES || {});
  for (const [i, key] of order.entries()) {
    const t = life.ENDING_TALES?.[key] || {};
    const txt = [...(t.verdicts || []), t.epilogue || ''].join('');
    const bodyCJK = CJK(txt);
    const banned = [...new Set(txt.match(BANNED) || [])];
    const dup = dupSentences(txt);
    const issues = [];
    if (banned.length) issues.push(`禁词：${banned.join('/')}`);
    if (dup.length) issues.push(`重复句：${dup[0].slice(0, 30)}`);
    if ((t.verdicts || []).length !== 3) issues.push(`判词数 ${(t.verdicts || []).length} ≠ 3`);
    if (!t.epilogue) issues.push('缺 epilogue');
    if (!t.sceneName) issues.push('缺 sceneName');
    rows.push({
      n: i + 1, label: 'ending', id: key, title: t.sceneName || key, kind: 'ending',
      bodyCJK, readSec: READ_SEC(bodyCJK), optCount: 0, issues, ok: issues.length === 0,
      scene: t.sceneName || '',
    });
  }
} else {
  console.error(`unknown scope: ${SCOPE}`);
  process.exit(2);
}

const bad = rows.filter((r) => !r.ok);
const bodyMin = Math.min(...rows.map((r) => r.bodyCJK));
const bodyMax = Math.max(...rows.map((r) => r.bodyCJK));
const readMin = Math.min(...rows.map((r) => r.readSec));
const readMax = Math.max(...rows.map((r) => r.readSec));
const summary = {
  scope: SCOPE,
  root: ROOT,
  total: rows.length,
  pass: rows.length - bad.length,
  fail: bad.length,
  bodyCJK: { min: bodyMin, max: bodyMax, total: rows.reduce((s, r) => s + r.bodyCJK, 0) },
  readSec: { min: readMin, max: readMax, minPerMin: '300 汉字/分' },
  issues: bad.flatMap((r) => r.issues.map((x) => ({ id: r.id, title: r.title, issue: x }))),
};

console.log(`scope=${SCOPE} total=${summary.total} pass=${summary.pass} fail=${summary.fail} bodyCJK=${bodyMin}–${bodyMax} readSec=${readMin}–${readMax}`);
for (const r of bad) console.log(`  FAIL ${r.id || r.title}: ${r.issues.join(' / ')}`);

if (JSON_OUT) {
  fs.mkdirSync(path.dirname(path.resolve(JSON_OUT)), { recursive: true });
  fs.writeFileSync(JSON_OUT, JSON.stringify({ ...summary, rows }, null, 2));
}
if (MD_OUT) {
  const L = [];
  L.push(`# W7-E7 QA 审计 · ${SCOPE}`);
  L.push('');
  L.push(`> 共 ${summary.total} 项；通过 ${summary.pass}；待改 ${summary.fail}；正文 ${bodyMin}–${bodyMax} 汉字；实读时长估算 ${readMin}–${readMax} 秒（300 汉字/分）。`);
  L.push('');
  L.push('| # | 类型/场景 | id / 标题 | 汉字 | 实读秒 | 选项 | 结果 |');
  L.push('|---:|---|---|---:|---:|---:|---|');
  for (const r of rows) {
    L.push(`| ${r.n} | ${r.scene || r.kind} | \`${r.id || '-'}\` ${r.title} | ${r.bodyCJK} | ${r.readSec} | ${r.optCount} | ${r.ok ? 'PASS' : 'FAIL：' + r.issues.join('；')} |`);
  }
  if (bad.length) {
    L.push('');
    L.push('## 待改明细');
    L.push('');
    for (const r of bad) L.push(`- \`${r.id || r.title}\`：${r.issues.join('；')}`);
  }
  fs.mkdirSync(path.dirname(path.resolve(MD_OUT)), { recursive: true });
  fs.writeFileSync(MD_OUT, L.join('\n'));
}
if (bad.length) process.exitCode = 1;
