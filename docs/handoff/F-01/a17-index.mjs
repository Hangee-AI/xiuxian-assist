/**
 * A-17 附录生成器：把 3000 世未出现的卡映射回 file:line + 门禁字段。
 * 用法：node docs/handoff/A-17/a17-index.mjs
 * 输出：docs/handoff/A-17/unreachable.txt（全部 id）、out/unreachable.json
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as life from '../../../src/life.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../..');
const OUT = path.join(HERE, 'raw');

/* 1) id -> file:line：扫 src 下所有 js，找 id: 'xxx' / id: "xxx" */
const index = new Map();
function walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) { if (!/node_modules|dist|assets/.test(p)) walk(p); continue; }
    if (!/\.js$/.test(ent.name)) continue;
    const text = fs.readFileSync(p, 'utf8');
    const lines = text.split('\n');
    lines.forEach((ln, i) => {
      const m = /id:\s*['"]([\w-]+)['"]/.exec(ln);
      if (m && !index.has(m[1])) index.set(m[1], `${path.relative(ROOT, p)}:${i + 1}`);
    });
  }
}
walk(path.join(ROOT, 'src'));

/* 2) 分类：排他分支（一世只能走一支）单独标出来，免得把设计当成 bug */
function cat(id) {
  if (id.startsWith('lg_') && id.endsWith('_open')) return '链开头';
  if (/^o_/.test(id)) return '出身·排他';
  if (/^sp_/.test(id)) return '灵根·排他';
  if (/^g_/.test(id)) return '愿·排他';
  if (/^w_|^wx_/.test(id)) return '择路·排他';
  if (/^a2/.test(id)) return '第二幕';
  if (/^c_/.test(id)) return '早年因果续篇';
  if (/^(ts_|ta_|tt_|dg_|dc_)/.test(id)) return '后山/小游戏';
  if (/^lineage/.test(id)) return '传承';
  if (/^f_/.test(id)) return '命里人';
  if (/^(d_|m_|e_|y_)/.test(id)) return '日常/晚年池';
  if (/^ch|^q2/.test(id)) return '章节/主线';
  return '其它';
}

const report = [];
for (const tag of ['life-3000-20261216', 'cover-3000-20261217']) {
  const d = JSON.parse(fs.readFileSync(path.join(OUT, `${tag}.json`), 'utf8'));
  const rows = d.neverEvents.map((id) => {
    const e = life.EVENTS.find((x) => x.id === id) || {};
    return {
      id,
      at: index.get(id) || '?',
      cat: cat(id),
      cond: e.cond ? 'y' : '',
      scenes: (e.scenes || []).join('/'),
      age: e.ageMin || e.ageMax ? `${e.ageMin || ''}-${e.ageMax || ''}` : '',
      once: e.once ? 'once' : '',
    };
  });
  rows.sort((a, b) => a.cat.localeCompare(b.cat) || a.id.localeCompare(b.id));
  report.push({ run: tag, never: rows.length, rows });
}

const txt = [];
txt.push('A-17 不可达卡全表（3000 世）');
txt.push('字段：id | file:line | 分类 | cond | scenes | 年龄窗 | once');
for (const r of report) {
  txt.push('');
  txt.push(`== ${r.run}：${r.never} 张 ==`);
  for (const x of r.rows) {
    txt.push([x.id, x.at, x.cat, x.cond, x.scenes, x.age, x.once].join(' | '));
  }
}
fs.writeFileSync(path.join(HERE, 'unreachable.txt'), `${txt.join('\n')}\n`);
fs.writeFileSync(path.join(OUT, 'unreachable.json'), JSON.stringify(report, null, 1));

/* 3) 终端摘要 */
for (const r of report) {
  const by = {};
  for (const x of r.rows) by[x.cat] = (by[x.cat] || 0) + 1;
  console.log(`\n${r.run}: ${r.never} 张`);
  console.log(Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}=${v}`).join('  '));
  const nonExclusive = r.rows.filter((x) => !x.cat.includes('排他'));
  console.log(`非排他：${nonExclusive.length} 张`);
}
console.log(`\n已写 unreachable.txt（${index.size} 个 id 有 file:line 索引）`);
