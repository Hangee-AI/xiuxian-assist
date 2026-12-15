/**
 * E-09 · 事件池质量审计（只读）
 * 口径：origin/main 474 + E-07 24 + E-08 24 = 522 张
 * 用法：node out/E-09/audit-events.mjs
 * 输出：out/E-09/cards.tsv 全量逐卡指标；stdout 汇总 + 问题清单
 */
import fs from 'fs';
import * as life from '../../src/life.js';
import { EVENTS_EXT5 } from './_data/ext5.js';
import { EVENTS_EXT6 } from './_data/ext6.js';

const cjk = (s) => (String(s).match(/[\u3400-\u9fff]/g) || []).length;
const ALL = [
  ...life.EVENTS.map((c) => ({ ...c, _src: 'main' })),
  ...EVENTS_EXT5.map((c) => ({ ...c, _src: 'E-07' })),
  ...EVENTS_EXT6.map((c) => ({ ...c, _src: 'E-08' })),
];

const COST = [/spend\(/, /spendLingshi\(/, /karma\s*\+=/, /karma\s*-=/, /addFavor\([^)]*-\s*\d/, /bond\([^)]*-\s*\d/, /\.span\s*-=/, /addSpanYears\([^)]*-\s*\d/];
const CLICHE = ['五味杂陈', '仿佛', '这一刻', '不知为何', '说不清', '道不明', '忽然明白', '心里一紧', '心头一', '命运', '岁月', '说不出话', '说不出的', '某种', '久久', '像是什么', '不知过了多久', '眼神', '缓缓', '默默', '不禁'];
const ACT = /(走|站|坐|拿|看|说|问|递|放|推|拉|抬|蹲|背|搬|摸|翻|写|烧|埋|扫|系|解|喝|吃|砍|挖|缝|擦|数|敲|拽|拎|抱|接|塞|折|撕|踩|跨|退|停|等|听|望|点头|摇头)/;

const rows = [];
const flags = { emptyOpt: [], noCost: [], shortBody: [], cliche: [], narration: [], noSecond: [], merit: [], wu: [], karma: [], lingshi: [], span: [], trib: [] };

for (const c of ALL) {
  const src = c.opts || [];
  const fxs = src.map((o) => (typeof o.fx === 'function' ? o.fx.toString() : ''));
  const joined = fxs.join('\n');
  const body = typeof c.body === 'function' ? '' : String(c.body || '');
  const bodyLen = cjk(body);
  const optLens = src.map((o) => cjk(o.t) + cjk(o.res));
  const emptyOpt = src.filter((o) => !o.t || !String(o.t).trim() || !o.res || !String(o.res).trim()).length;
  const hasCost = COST.some((re) => re.test(joined));
  const nums = (re) => [...joined.matchAll(re)].map((m) => Number(m[1]));
  const meritMax = Math.max(0, ...nums(/gainMerit\(\s*\w+\s*,\s*(\d+)/g));
  const wuMax = Math.max(0, ...nums(/\.wu\s*\+=\s*(\d+)/g));
  const karmaMax = Math.max(0, ...nums(/karma\s*\+=?\s*(\d+)/g));
  const lingshiMax = Math.max(0, ...nums(/addLingshi\(\s*\w+\s*,\s*(\d+)/g));
  const spendLingshiMax = Math.max(0, ...nums(/spendLingshi\(\s*\w+\s*,\s*(\d+)/g));
  const spanMax = Math.max(0, ...nums(/addSpanYears\(\s*\w+\s*,\s*(\d+)/g), ...nums(/\.span\s*\+=\s*(\d+)/g));
  const tribMax = Math.max(0, ...nums(/addTribBoost\(\s*\w+\s*,\s*([\d.]+)/g));
  const cliches = CLICHE.filter((k) => body.includes(k));
  const row = {
    id: c.id, src: c._src, scene: (c.scenes || []).join('|'), ageMin: c.ageMin ?? '', ageMax: c.ageMax ?? '',
    once: c.once ? 1 : 0, kicker: c.kicker || '', title: typeof c.title === 'function' ? '[fn]' : String(c.title || ''),
    bodyLen, opts: src.length, minOptLen: optLens.length ? Math.min(...optLens) : 0, optLens: optLens.join(','),
    emptyOpt, hasCost: hasCost ? 1 : 0, meritMax, wuMax, karmaMax, lingshiMax, spendLingshiMax, spanMax, tribMax,
    cliches: cliches.join('/'), secondPerson: body.includes('你') ? 1 : 0, dialogue: /[“”「」]/.test(body) ? 1 : 0,
    action: ACT.test(body) ? 1 : 0, cond: c.cond ? 1 : 0,
  };
  rows.push(row);

  if (emptyOpt) flags.emptyOpt.push(row);
  if (!hasCost) flags.noCost.push(row);
  if (bodyLen && bodyLen < 60) flags.shortBody.push(row);
  if (cliches.length) flags.cliche.push(row);
  if (bodyLen && !row.dialogue && !row.action) flags.narration.push(row);
  if (bodyLen && !row.secondPerson) flags.noSecond.push(row);
  if (meritMax > 8) flags.merit.push(row);
  if (wuMax > 2) flags.wu.push(row);
  if (karmaMax > 1) flags.karma.push(row);
  if (lingshiMax > 4 || spendLingshiMax > 4) flags.lingshi.push(row);
  if (spanMax > 1) flags.span.push(row);
  if (tribMax > 0.2) flags.trib.push(row);
}

const header = Object.keys(rows[0]);
fs.writeFileSync('out/E-09/cards.tsv', [header.join('\t'), ...rows.map((r) => header.map((k) => r[k]).join('\t'))].join('\n') + '\n');

const bySrc = {};
const scenes = {};
const bands = ['0-19', '20-29', '30-39', '40-49', '50-59', '60-69', '70-80', '81+'];
const bandOf = (a) => (a >= 81 ? '81+' : a >= 70 ? '70-80' : a >= 60 ? '60-69' : a >= 50 ? '50-59' : a >= 40 ? '40-49' : a >= 30 ? '30-39' : a >= 20 ? '20-29' : '0-19');
const bandCount = Object.fromEntries(bands.map((b) => [b, 0]));
for (const r of rows) {
  bySrc[r.src] = (bySrc[r.src] || 0) + 1;
  for (const s of String(r.scene).split('|').filter(Boolean)) scenes[s] = (scenes[s] || 0) + 1;
  const lo = Number(r.ageMin) || 0, hi = r.ageMax === '' ? 200 : Number(r.ageMax);
  for (const b of bands) {
    const [bl, bh] = b === '81+' ? [81, 200] : b.split('-').map(Number);
    if (lo <= bh && hi >= bl) bandCount[b] += 1;
  }
}
const lens = rows.map((r) => r.bodyLen).filter((n) => n > 0).sort((a, b) => a - b);
const pct = (p) => lens[Math.floor((lens.length - 1) * p)];
const optDist = {};
for (const r of rows) optDist[r.opts] = (optDist[r.opts] || 0) + 1;

console.log('=== 总量 ===');
console.log('cards', rows.length, 'unique ids', new Set(rows.map((r) => r.id)).size, 'sources', JSON.stringify(bySrc));
console.log('=== 场景（多场景卡按 scenes 各计一次） ===');
console.log(JSON.stringify(scenes));
console.log('=== 年龄带（ageMin..ageMax 覆盖即计） ===');
console.log(JSON.stringify(bandCount));
console.log('=== 正文长度 ===');
console.log('min', lens[0], 'p25', pct(0.25), 'median', pct(0.5), 'p75', pct(0.75), 'max', lens[lens.length - 1], '<60', lens.filter((n) => n < 60).length);
console.log('=== 选项数 ===', JSON.stringify(optDist));
console.log('=== 问题计数 ===');
for (const [k, v] of Object.entries(flags)) console.log(k, v.length);
console.log('\n=== 卡片级问题（id 列表） ===');
const dump = (k, r) => console.log(`[${k}] ${r.id} | ${r.scene} | ${r.ageMin}-${r.ageMax} | body ${r.bodyLen} | opts ${r.opts} | merit ${r.meritMax} wu ${r.wuMax} karma ${r.karmaMax} lingshi ${r.lingshiMax}/${r.spendLingshiMax} span ${r.spanMax} | ${r.title}`);
for (const k of ['emptyOpt', 'noCost', 'shortBody', 'cliche', 'narration', 'noSecond', 'merit', 'wu', 'karma', 'lingshi', 'span', 'trib']) {
  if (!flags[k].length) { console.log(`[${k}] 0`); continue; }
  for (const r of flags[k]) dump(k, r);
}
