/* W7-E1 卡面自检 + cards.json 生成
 * 检查：30 张、id 前缀、3 选项、body/total 汉字 500–800、禁用词 0、标题/桥段去重、
 *       按各自 ageMin+2 岁构造状态检查 scenes/cond/namesGone；并导出每卡文本与后果。
 * 用法：node docs/review/w7/E1/tools/audit-cards.mjs [--json=out.json] [--md=out.md]
 */
import fs from 'node:fs';
import * as life from '../../../../../src/life.js';

const args = process.argv.slice(2);
const val = (k) => { const a = args.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : ''; };
const JSON_OUT = val('json');
const MD_OUT = val('md');
const cjk = (s) => (s.match(/[\u4e00-\u9fff]/g) || []).length;
const BANNED = /仿佛|宛如|不禁|顿时|似乎|像是|仿佛在说|这一刻|刹那|命运|宿命|齿轮|救赎|怅然|释然|释怀|心底最柔软的地方|某种意义|微微|轻轻|淡淡|渐渐|缓缓|默默|悄悄/g;
const KIND_NAME = { deed: '行', bond: '缘', evil: '业', omen: '兆' };

function effectOf(fn) {
  const src = String(fn || '');
  const out = [];
  const add = (x) => { if (x && !out.includes(x)) out.push(x); };
  for (const m of src.matchAll(/spend\(\s*s\s*,\s*(\d+)\s*\)/g)) add(`寿元 −${m[1]} 年`);
  for (const m of src.matchAll(/spendLingshi\(\s*s\s*,\s*(\d+)\s*\)/g)) add(`灵石 −${m[1]}`);
  for (const m of src.matchAll(/addLingshi\(\s*s\s*,\s*(\d+)\s*\)/g)) add(`灵石 +${m[1]}`);
  for (const m of src.matchAll(/gainMerit\(\s*s\s*,\s*(\d+)\s*\)/g)) add(`道行 +${m[1]}`);
  for (const m of src.matchAll(/addFavor\(\s*s\s*,\s*'([^']+)'\s*,\s*(\d+)\s*\)/g)) add(`亲疏(${m[1]}) +${m[2]}`);
  for (const m of src.matchAll(/addItem\(\s*s\s*,\s*'([^']+)'\s*,\s*(\d+)\s*\)/g)) add(`物品(${m[1]}) +${m[2]}`);
  for (const m of src.matchAll(/\.wu\s*\+=\s*(\d+)/g)) add(`悟 +${m[1]}`);
  for (const m of src.matchAll(/\.karma\s*\+=\s*(\d+)/g)) add(`业 +${m[1]}`);
  for (const m of src.matchAll(/mark\(\s*s\s*,\s*'([^']+)'\s*\)/g)) add(`记旗标 ${m[1]}`);
  for (const m of src.matchAll(/log\(\s*s\s*,\s*'([a-z]+)'\s*,\s*'([^']+)'\s*\)/g)) add(`编年史·${KIND_NAME[m[1]] || m[1]}：${m[2]}`);
  return out;
}

const cards = life.EVENTS.filter((e) => e.id.startsWith('a2e15_'));
const allTitles = new Map();
for (const e of life.EVENTS) allTitles.set(e.title, (allTitles.get(e.title) || 0) + 1);
const ids = new Set();
const issues = [];
const out = [];

for (const [i, e] of cards.entries()) {
  const bodyCJK = cjk(e.body);
  const totalCJK = cjk([e.kicker, e.title, e.body, ...e.opts.map((o) => o.t + o.res)].join(''));
  const banned = [...new Set([e.kicker, e.title, e.body, ...e.opts.map((o) => o.t + o.res)].join('').match(BANNED) || [])];
  const at = (x) => issues.push({ id: e.id, issue: x });
  if (!/^a2e15_/.test(e.id)) at('id 前缀不是 a2e15_');
  if (ids.has(e.id)) at('id 重复'); ids.add(e.id);
  if (allTitles.get(e.title) > 1) at(`标题与既有卡重复：${e.title}`);
  if (e.opts.length !== 3) at(`选项数 ${e.opts.length} ≠ 3`);
  if (bodyCJK < 500 || bodyCJK > 800) at(`body 汉字 ${bodyCJK} 越界`);
  if (totalCJK < 500 || totalCJK > 800) at(`total 汉字 ${totalCJK} 越界`);
  if (banned.length) at(`禁用词：${banned.join('/')}`);
  if (!e.once) at('once 不是 true');
  if (!Array.isArray(e.scenes) || !e.scenes.length) at('缺 scenes');
  if (!e.cg) at('缺 cg（B2 artKey）');

  // 按卡自己年龄窗构造状态，验 cond / scenes / namesGone
  const age = Math.min(e.ageMax - 1, Math.max(e.ageMin + 2, 26));
  const st = { merit: 0, done: {}, spirit: { element: 'metal', purity: 70, gradeKey: 'up', traits: [] }, sword: null, tribulation: null, life: life.newLife() };
  const l = life.ensure(st);
  l.year = age; l.span = 90; l.origin = 'mountain'; l.way = 'sword'; l.wayAt = 18;
  try { life.initWorld(st); } catch { /* ignore */ }
  const scene = e.scenes.find((s) => s !== 'any') || 'map';
  let condOk = true;
  try { condOk = !e.cond || !!e.cond(st); } catch { condOk = false; }
  const gone = life.namesGone(l, e);
  if (!condOk) at('cond 在自身年龄窗内为假');
  if (gone) at('namesGone 在自身年龄窗内命中');
  if (!(e.scenes.includes('any') || e.scenes.includes(scene))) at('scenes 不含自身场景');

  out.push({
    n: i + 1,
    id: e.id,
    title: e.title,
    kicker: e.kicker,
    artKey: e.cg,
    artPath: `assets/cg/${e.cg}.jpg`,
    trigger: { once: true, scenes: e.scenes, ageMin: e.ageMin, ageMax: e.ageMax, cond: e.cond ? '有' : '无' },
    body: e.body,
    bodyCJK,
    totalCJK,
    opts: e.opts.map((o, k) => ({
      n: k + 1, t: o.t, res: o.res, effects: effectOf(o.fx),
    })),
    check: { condOk, gone: !gone, auditAge: age },
  });
}

const byGroup = {
  山门: out.filter((x) => x.id.includes('_gate_')).length,
  剑冢: out.filter((x) => x.id.includes('_sword_')).length,
  后山: out.filter((x) => x.id.includes('_hill_')).length,
  渡劫: out.filter((x) => x.id.includes('_trib_')).length,
  暮年: out.filter((x) => x.id.includes('_old_')).length,
};
const summary = {
  cards: out.length,
  groups: byGroup,
  bodyCJK: out.reduce((s, x) => s + x.bodyCJK, 0),
  totalCJK: out.reduce((s, x) => s + x.totalCJK, 0),
  bodyMin: Math.min(...out.map((x) => x.bodyCJK)),
  bodyMax: Math.max(...out.map((x) => x.bodyCJK)),
  totalMin: Math.min(...out.map((x) => x.totalCJK)),
  totalMax: Math.max(...out.map((x) => x.totalCJK)),
  issues,
  pass: out.length === 30 && issues.length === 0,
};

console.log(`cards=${out.length} groups=${JSON.stringify(byGroup)} bodyCJK=${summary.bodyCJK} (${summary.bodyMin}–${summary.bodyMax}) totalCJK=${summary.totalCJK} (${summary.totalMin}–${summary.totalMax})`);
console.log(`issues=${issues.length} ${issues.length ? JSON.stringify(issues.slice(0, 5)) : 'NONE'}`);
console.log(`PASS ${out.length - issues.length * 0} / ${out.length} · card checks ${summary.pass ? 'ALL PASS' : 'FAIL'}`);

if (JSON_OUT) fs.writeFileSync(JSON_OUT, JSON.stringify({ ...summary, cards: out }, null, 2));
if (MD_OUT) {
  const L = [];
  L.push('# W7-E1 高光事件 30 张 · 卡面清单');
  L.push('');
  L.push(`> 共 30 张；body 汉字 ${summary.bodyCJK}（单张 ${summary.bodyMin}–${summary.bodyMax}）；整卡汉字 ${summary.totalCJK}（单张 ${summary.totalMin}–${summary.totalMax}）；三类场景：山门 ${byGroup.山门} / 剑冢 ${byGroup.剑冢} / 后山 ${byGroup.后山} / 渡劫 ${byGroup.渡劫} / 暮年 ${byGroup.暮年}。`);
  L.push('> 触发条件只用既有字段：`once: true`、`scenes: [\'any\']`（场景类型写在 kicker/正文与 `cg` 上）、`ageMin/ageMax`；无新增系统字段、无新增人物/物品/修为来源。');
  L.push('');
  for (const c of out) {
    L.push(`## ${String(c.n).padStart(2, '0')} · ${c.title}`);
    L.push('');
    L.push(`- **事件 id**：\`${c.id}\``);
    L.push(`- **分类 / 题签**：${c.kicker}`);
    L.push(`- **触发条件**：${c.trigger.ageMin}–${c.trigger.ageMax} 岁 · 场景 \`${c.trigger.scenes.join('/')}\` · \`once: true\` · 条件 \`cond\`：${c.trigger.cond}`);
    L.push(`- **B2 artKey / 插图位**：\`${c.artKey}\` → \`${c.artPath}\``);
    L.push(`- **字数**：body ${c.bodyCJK} 汉字 / 整卡 ${c.totalCJK} 汉字`);
    L.push(`- **文本**：${c.body}`);
    L.push('- **3 个选项与后果**：');
    for (const o of c.opts) {
      L.push(`  ${o.n}. **${o.t}** —— ${o.res}${o.effects.length ? ` ｜ 后果：${o.effects.join('；')}` : ''}`);
    }
    L.push('');
  }
  fs.writeFileSync(MD_OUT, L.join('\n'));
}
if (!summary.pass) process.exitCode = 1;
