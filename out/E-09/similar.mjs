/**
 * E-09 · 撞车聚类（只读）
 * 口径：522 张（main 474 + E-07 24 + E-08 24）
 * 用法：node out/E-09/similar.mjs
 * 输出：out/E-09/SIMILAR.txt（聚类 + 高相似对 + 同 NPC 同场景）
 */
import fs from 'fs';
import * as life from '../../src/life.js';
import { EVENTS_EXT5 } from './_data/ext5.js';
import { EVENTS_EXT6 } from './_data/ext6.js';

const ALL = [
  ...life.EVENTS.map((c) => ({ ...c, _src: 'main' })),
  ...EVENTS_EXT5.map((c) => ({ ...c, _src: 'E-07' })),
  ...EVENTS_EXT6.map((c) => ({ ...c, _src: 'E-08' })),
];

const clean = (s) => String(s || '').replace(/[^\u3400-\u9fff]/g, '');
const grams = (s) => {
  const t = clean(s);
  const g = new Set();
  for (let i = 0; i < t.length - 1; i++) g.add(t.slice(i, i + 2));
  return g;
};
const jac = (a, b) => {
  let inter = 0;
  for (const x of a) if (b.has(x)) inter += 1;
  return inter / (a.size + b.size - inter || 1);
};
const text = (c) => `${typeof c.title === 'string' ? c.title : ''}${typeof c.body === 'string' ? c.body : ''}`;

const cards = ALL.map((c) => ({ c, g: grams(text(c)), scene: new Set(c.scenes || []), title: typeof c.title === 'string' ? c.title : '' }));

// 1. 完全同名
const byTitle = new Map();
for (const x of cards) {
  if (!x.title) continue;
  if (!byTitle.has(x.title)) byTitle.set(x.title, []);
  byTitle.get(x.title).push(x.c);
}

// 2. 高相似对（场景有交集或任一方 any）
const pairs = [];
for (let i = 0; i < cards.length; i++) {
  for (let j = i + 1; j < cards.length; j++) {
    const a = cards[i], b = cards[j];
    const share = [...a.scene].some((s) => b.scene.has(s));
    if (!share) continue;
    const s = jac(a.g, b.g);
    if (s >= 0.18) pairs.push({ s, a: a.c, b: b.c });
  }
}
pairs.sort((x, y) => y.s - x.s);

// 3. Union-Find 聚类
const parent = new Map(cards.map((x) => [x.c.id, x.c.id]));
const find = (x) => (parent.get(x) === x ? x : (parent.set(x, find(parent.get(x))), parent.get(x)));
const uni = (a, b) => { parent.set(find(a), find(b)); };
for (const p of pairs) uni(p.a.id, p.b.id);
const clusters = new Map();
for (const x of cards) {
  const r = find(x.c.id);
  if (!clusters.has(r)) clusters.set(r, []);
  clusters.get(r).push(x.c);
}
const big = [...clusters.values()].filter((g) => g.length > 1);

// 4. 同场景 + 同人物词
const NPC = ['守台老人', '老执事', '执事', '丹房婆婆', '婆婆', '守林人', '管图的', '门房', '师父', '师兄', '师姐', '同门', '守门人', '老猎户', '货郎', '账房', '婆婆'];
const npcGroups = new Map();
for (const c of ALL) {
  const body = typeof c.body === 'string' ? c.body : '';
  for (const s of c.scenes || []) {
    for (const n of NPC) {
      if (!body.includes(n)) continue;
      const k = `${s}::${n}`;
      if (!npcGroups.has(k)) npcGroups.set(k, []);
      npcGroups.get(k).push(c);
      break;
    }
  }
}
const npcHit = [...npcGroups.entries()].filter(([, v]) => v.length >= 3).sort((a, b) => b[1].length - a[1].length);

let out = '';
const P = (s) => { out += s + '\n'; };
P(`cards ${cards.length} | 高相似对(>=0.18, 同场景) ${pairs.length} | 聚类 ${big.length} 组`);
P('');
P('=== 完全同名 ===');
for (const [t, v] of byTitle) if (v.length > 1) P(`${t} | ${v.map((c) => `${c.id}(${c.ageMin ?? ''}-${c.ageMax ?? ''},${c._src})`).join(' | ')}`);
P('');
P('=== 聚类（组内 id / 场景 / 年龄） ===');
let gi = 0;
for (const g of big.sort((a, b) => b.length - a.length)) {
  gi += 1;
  P(`[G${gi}] n=${g.length}`);
  for (const c of g) P(`   ${c.id} | ${(c.scenes || []).join('|')} | ${c.ageMin ?? ''}-${c.ageMax ?? ''} | ${c._src} | ${c.title}`);
}
P('');
P('=== 高相似对 Top 40 ===');
for (const p of pairs.slice(0, 40)) P(`${p.s.toFixed(2)} | ${p.a.id}「${p.a.title}」 <> ${p.b.id}「${p.b.title}」`);
P('');
P('=== 同场景 × 同人物（≥3 张） ===');
for (const [k, v] of npcHit) P(`${k} | ${v.length} | ${v.map((c) => c.id).join(' ')}`);

fs.writeFileSync('out/E-09/SIMILAR.txt', out);
console.log(out.split('\n').slice(0, 90).join('\n'));
