/**
 * E-09 · 场景 × 年龄 可用卡矩阵（只读）
 * 用法：node out/E-09/matrix.mjs
 * 输出：out/E-09/MATRIX.txt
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
const SCENES = ['gate', 'plaza', 'map', 'library', 'alchemy', 'sword', 'realm', 'forest', 'tribulation', 'any'];
const BANDS = [[16, 25], [26, 35], [36, 45], [46, 55], [56, 65], [66, 80], [81, 200]];
const bandLabel = (b) => (b[1] >= 200 ? '81+' : `${b[0]}-${b[1]}`);
const covers = (c, b) => {
  const lo = Number(c.ageMin) || 0;
  const hi = c.ageMax === undefined || c.ageMax === null || c.ageMax === '' ? 200 : Number(c.ageMax);
  return lo <= b[1] && hi >= b[0];
};

let out = '';
const P = (s) => { out += s + '\n'; };
P('=== 场景 × 年龄带（ageMin/ageMax 覆盖即计） ===');
P(['场景', ...BANDS.map(bandLabel), '合计'].join('\t'));
for (const s of SCENES) {
  const cs = ALL.filter((c) => (c.scenes || []).includes(s));
  const row = BANDS.map((b) => cs.filter((c) => covers(c, b)).length);
  P([s, ...row, cs.length].join('\t'));
}
P('');
P('=== 每场景结构（覆盖 / 单场景专属 / 50+ 可用 / 单场景且 50+ / 一次性卡） ===');
P(['场景', '覆盖', '单场景', '50+', '单场景50+', 'once'].join('\t'));
for (const s of SCENES) {
  const cs = ALL.filter((c) => (c.scenes || []).includes(s));
  const single = cs.filter((c) => (c.scenes || []).length === 1);
  const old = cs.filter((c) => covers(c, [50, 80]));
  const oldSingle = single.filter((c) => covers(c, [50, 80]));
  P([s, cs.length, single.length, old.length, oldSingle.length, cs.filter((c) => c.once).length].join('\t'));
}
P('');
P('=== 场景覆盖 vs 均摊目标（目标 = 522 张 × 平均 2.53 场景 ÷ 10 池 ≈ 132） ===');
P(['场景', '覆盖', '目标', '差值'].join('\t'));
for (const s of SCENES) {
  const n = ALL.filter((c) => (c.scenes || []).includes(s)).length;
  P([s, n, 132, n - 132 >= 0 ? `+${n - 132}` : n - 132].join('\t'));
}
const avgScenes = ALL.reduce((n, c) => n + (c.scenes || []).length, 0) / ALL.length;
P(`平均每卡挂场景 ${avgScenes.toFixed(2)} 个；只挂 1 个场景的卡 ${ALL.filter((c) => (c.scenes || []).length === 1).length} 张`);
P('');
P('=== 只看 E-07/E-08 新增 48 张的场景×年龄 ===');
for (const s of ['library', 'alchemy', 'sword', 'tribulation', 'map', 'realm', 'forest']) {
  const cs = ALL.filter((c) => c._src !== 'main' && (c.scenes || []).includes(s));
  if (!cs.length) continue;
  P(`${s} | ${cs.map((c) => `${c.id}(${c.ageMin}-${c.ageMax},${c._src})`).join(' ')}`);
}
fs.writeFileSync('out/E-09/MATRIX.txt', out);
console.log(out);
