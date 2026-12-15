/**
 * E-09 · 数值越界明细（只读，比对 E-05 口径）
 * 口径：功德 ≤8、悟 ≤2、业力 ±1、灵石 ±4、寿元上限 ≤+1、渡劫加成 ≤0.2
 * 用法：node out/E-09/numeric.mjs
 * 输出：out/E-09/NUMERIC.txt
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

const CAP = { merit: 8, wu: 2, karma: 1, lingshi: 4, span: 1, trib: 0.2 };
let out = '';
const P = (s) => { out += s + '\n'; };
const hits = [];
const counts = {};

for (const c of ALL) {
  for (let i = 0; i < (c.opts || []).length; i++) {
    const o = c.opts[i];
    const src = typeof o.fx === 'function' ? o.fx.toString() : '';
    const nums = (re) => [...src.matchAll(re)].map((m) => Number(m[1]));
    const add = (k, v) => {
      if (!v || v <= CAP[k]) return;
      hits.push({ id: c.id, idx: i, kind: k, val: v, cap: CAP[k], t: o.t, src: c._src, scene: (c.scenes || []).join('|') });
      counts[k] = (counts[k] || 0) + 1;
    };
    for (const v of nums(/gainMerit\(\s*\w+\s*,\s*(\d+)/g)) add('merit', v);
    for (const v of nums(/\.wu\s*\+=\s*(\d+)/g)) add('wu', v);
    for (const v of nums(/karma\s*\+=\s*(\d+)/g)) add('karma', v);
    for (const v of nums(/karma\s*-=\s*(\d+)/g)) add('karma', v);
    for (const v of nums(/addLingshi\(\s*\w+\s*,\s*(\d+)/g)) add('lingshi', v);
    for (const v of nums(/spendLingshi\(\s*\w+\s*,\s*(\d+)/g)) add('lingshi', v);
    for (const v of nums(/addSpanYears\(\s*\w+\s*,\s*(\d+)/g)) add('span', v);
    for (const v of nums(/\.span\s*\+=\s*(\d+)/g)) add('span', v);
    for (const v of nums(/addTribBoost\(\s*\w+\s*,\s*([\d.]+)/g)) add('trib', v);
  }
}

hits.sort((a, b) => (b.val / b.cap) - (a.val / a.cap));
P(`cards ${ALL.length} | 越界条数 ${hits.length} | 按类 ${JSON.stringify(counts)}`);
P('按来源：');
const bySrc = {};
for (const h of hits) bySrc[h.src] = (bySrc[h.src] || 0) + 1;
P(JSON.stringify(bySrc));
P('');
for (const h of hits) P(`${h.id}#${h.idx} | ${h.kind} ${h.val} > ${h.cap} | ${h.scene} | ${h.src} | ${h.t}`);
fs.writeFileSync('out/E-09/NUMERIC.txt', out);
console.log(out.split('\n').slice(0, 60).join('\n'));
