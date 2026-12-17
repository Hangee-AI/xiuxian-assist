import fs from 'node:fs';
import * as L from '../../src/life.js';
const P = L.PEOPLE, ORDER = L.PEOPLE_ORDER;
const ser = (o) => { try { return JSON.stringify(o, (k, v) => typeof v === 'function' ? v.toString() : v); } catch { return ''; } };
const POOL_NAMES = ['EVENTS','STORY','CHAPTERS','CHAPTER_CARDS','NPCCARDS','RIVAL_CARDS','FOE_CARDS','GOAL_CARDS','KARMA_CARDS','ORIGIN_CARDS','SPIRIT_CARDS','WAY_CARDS'];
const POOLS = [];
for (const n of POOL_NAMES) { const v = L[n]; if (Array.isArray(v)) POOLS.push(...v); else if (v && typeof v === 'object') POOLS.push(v); }
const corpus = [ser(L.MINDS), ser(POOLS), ser(L.LEDGER_OPENERS), ser(L.LEDGER_RETURNS)].join('|');
const favSum = (id) => { let t = 0; for (const m of corpus.matchAll(new RegExp(`(?:addFavor|bond)\\s*\\(\\s*[a-zA-Z]\\s*,\\s*['"]${id}['"]\\s*,\\s*(-?\\d+)`, 'g'))) t += +m[1]; return t; };
const NPCS = new Set(Object.keys(L.NPCS || {}));

const rows = [];
for (const id of Object.keys(P)) {
  const p = P[id];
  const minds = L.MINDS.filter((m) => m.npc === id || (m.party || []).includes(id));
  const mindScenes = [...new Set(minds.map((m) => m.scene || '随身'))];
  // ledger
  const chains = new Set(); const chainScenes = new Set(); const openers = [];
  for (const o of L.LEDGER_OPENERS) {
    const txt = ser(o);
    const idx = [...txt.matchAll(new RegExp(`who\\s*:\\s*['"]${id}['"]`, 'g'))].map((m) => m.index);
    if (!idx.length) continue;
    openers.push(o.id);
    for (const i of idx) {
      const win = txt.slice(Math.max(0, i - 600), i + 50);
      const cs = [...win.matchAll(/chain\s*:\s*['"]([A-Za-z0-9_]+)['"]/g)].map((m) => m[1]);
      if (cs.length) chains.add(cs[cs.length - 1]);
    }
    for (const s of (o.scenes || [])) chainScenes.add(s);
  }
  // events (union of explicit who/favor and name mention); exclude pure ledger opener double count? keep unique event ids
  const ev = new Set(); const evScenes = new Set(); const evWho = new Set();
  for (const e of POOLS) {
    const t = ser({ t: e.title, b: e.body, o: e.opts });
    const hit = e.who === p.name || e.who === id || t.includes(p.name)
      || new RegExp(`(addFavor|bond)\\s*\\(\\s*[a-zA-Z]\\s*,\\s*['"]${id}['"]`).test(ser(e.opts));
    const whoHit = e.who === p.name || e.who === id || new RegExp(`(addFavor|bond)\\s*\\(\\s*[a-zA-Z]\\s*,\\s*['"]${id}['"]`).test(ser(e.opts));
    if (hit) { ev.add(e.id); if (whoHit) evWho.add(e.id); for (const s of (e.scenes || [])) evScenes.add(s); }
  }
  const inOrder = ORDER.includes(id);
  const contentSources = minds.length + chains.size + evWho.size;
  const cap = favSum(id);
  rows.push({
    id, name: p.name, title: p.title, scene: p.scene, inOrder,
    mindN: minds.length, mindScenes,
    chainN: chains.size, chains: [...chains], chainScenes: [...chainScenes],
    eventN: ev.size, eventWhoN: evWho.size, eventScenes: [...evScenes],
    contentSources, favCap: cap,
    ending: NPCS.has(id) ? (id === 'zhao' ? '△ 雷·尾句；推·正文点名' : id === 'laozu' ? '△ 雷·尾句；灯·正文点名' : '△ 雷·尾句（需亲疏≥35）') : '✗ 无',
  });
}
// sort: classic 11, then inOrder, then content desc
const rank = (r) => ORDER.includes(r.id) ? (['chen','shen','nvzi','laozu','xiao','baitang','jiangyi','peiqi','fu','zhao','qingwu'].includes(r.id) ? 0 : 1) : 2;
rows.sort((a, b) => rank(a) - rank(b) || (ORDER.indexOf(a.id) + 1 || 99) - (ORDER.indexOf(b.id) + 1 || 99) || a.id.localeCompare(b.id));

const favLabel = (r) => {
  if (r.inOrder) return r.contentSources > 0 ? `可涨（通用+专属触点${r.contentSources}）` : '可涨（仅通用：聊天/赠礼/拜访）';
  return `有限（不在人物栏；内容乐观上限 ${r.favCap}${r.favCap < 60 ? '，交心/生死之交不可达' : ''}）`;
};
const csvEsc = (s) => `"${String(s).replace(/"/g, '""')}"`;
const header = ['#', 'id', '姓名', '称谓', '档案场景', '亲疏档位', '心事条数', '心事场景', '账本链条数', '链名', '卡片触点数(事件/主线/人物卡)', '其中可交互', '结局可达', '人物栏/图鉴'];
const lines = [header.map(csvEsc).join(',')];
rows.forEach((r, i) => {
  lines.push([i + 1, r.id, r.name, r.title, r.scene, favLabel(r), r.mindN, r.mindScenes.join('/'), r.chainN, r.chains.join('/'), r.eventN, r.eventWhoN, r.ending, r.inOrder ? '是' : '否（不在PEOPLE_ORDER）'].map(csvEsc).join(','));
});
fs.writeFileSync('out/A-23/matrix.csv', lines.join('\n') + '\n');

const md = [];
md.push('| # | id | 姓名 | 档案场景 | 亲疏档位 | 心事 | 账本链 | 事件触点(含提及/可交互) | 结局可达 | 人物栏 |');
md.push('|---|---|---|---|---|---|---|---|---|---|');
rows.forEach((r, i) => md.push(`| ${i + 1} | \`${r.id}\` | ${r.name} | ${r.scene} | ${favLabel(r)} | ${r.mindN} | ${r.chainN}${r.chains.length ? '（' + r.chains.join('、') + '）' : ''} | ${r.eventN} / ${r.eventWhoN} | ${r.ending} | ${r.inOrder ? '✓' : '✗'} |`));
fs.writeFileSync('out/A-23/matrix.md', md.join('\n') + '\n');

const zero = rows.filter((r) => r.contentSources === 0);
const oneCard = rows.filter((r) => r.eventWhoN === 1 && r.chainN === 0 && r.mindN <= 1);
const oneWithChain = rows.filter((r) => r.eventWhoN === 1 && r.chainN > 0 && r.mindN <= 1);
const onlyMind = rows.filter((r) => r.eventN === 0 && r.chainN === 0 && r.mindN > 0);
const mentionOnly = rows.filter((r) => r.eventN > 0 && r.eventWhoN === 0 && r.chainN === 0 && r.mindN === 0);
fs.writeFileSync('out/A-23/groups.json', JSON.stringify({ zero, mentionOnly, oneCard, oneWithChain, onlyMind, rows }, null, 1));
console.log(JSON.stringify({ total: rows.length, inOrder: rows.filter(r=>r.inOrder).length, zero: zero.map(r=>r.id+'('+r.name+')'), mentionOnly: mentionOnly.map(r=>r.id+'('+r.name+')'), oneCard: oneCard.map(r=>r.id+'('+r.name+')'), oneWithChain: oneWithChain.map(r=>r.id+'('+r.name+')'), onlyMind: onlyMind.map(r=>r.id+'('+r.name+')') }, null, 1));
