/**
 * E-09 · 低质清单（只读）
 * 输入：out/E-09/cards.tsv（audit-events.mjs 产出）
 * 输出：out/E-09/ISSUES.tsv（每条问题一行，必带 id）+ stdout 统计
 * 用法：node out/E-09/issues.mjs
 */
import fs from 'fs';

const raw = fs.readFileSync('out/E-09/cards.tsv', 'utf8').trim().split('\n');
const rowsHeader = raw[0].split('\t');
const rows = raw.slice(1).map((l) => {
  const v = l.split('\t');
  return Object.fromEntries(rowsHeader.map((k, i) => [k, v[i]]));
});

const ISSUES = [];
const add = (r, category, detail, fix, priority) => ISSUES.push({ category, id: r.id, scene: r.scene, age: `${r.ageMin || ''}-${r.ageMax || ''}`, detail, fix, priority });

for (const r of rows) {
  if (Number(r.emptyOpt) > 0) add(r, 'EMPTY_OPT', `空 t/res ×${r.emptyOpt}`, '补全选项文案；空选项不能上屏', 'P0');
  if (Number(r.hasCost) === 0) add(r, 'NO_COST', `${r.opts} 个选项均无代价`, r.opts === '2' ? '两选项都是白拿：一项加 spend(s,1) 或 灵石 −2~4；纯氛围卡改 once:false 并降权' : '三选项都无代价：至少一项加 1 年 / 灵石 / 业力 +1', Number(r.opts) >= 3 ? 'P1' : 'P2');
  const len = Number(r.bodyLen);
  if (len && len < 60) add(r, 'SHORT_BODY', `正文 ${len} 字`, len < 20 ? '补到 60 字：具体物 + 在场人 + 一句后果' : len < 40 ? '补一句物件或动作，扩到 60–90 字' : '补一句后果；若同景已有同题长卡，走 §5 合并', len < 20 ? 'P1' : 'P2');
  if (len && !Number(r.dialogue) && !Number(r.action)) add(r, 'NARRATION', '无对白、无手上动作，纯说明', '加一句在场人物的话，或一个具体动作（伸手/放下/递过去）', 'P2');
  if (len && !Number(r.secondPerson)) add(r, 'NO_YOU', '全篇无「你」', '改第二人称；若是碑文/信文，用引号标成引文', 'P2');
  if (r.cliches) add(r, 'CLICHE', `套话：${r.cliches}`, '删掉套话，换成一个具体物或数字', 'P2');
  const nums = [
    ['merit', Number(r.meritMax), 8], ['wu', Number(r.wuMax), 2], ['karma', Number(r.karmaMax), 1],
    ['lingshi', Math.max(Number(r.lingshiMax), Number(r.spendLingshiMax)), 4],
    ['span', Number(r.spanMax), 1], ['trib', Number(r.tribMax), 0.2],
  ];
  for (const [k, v, cap] of nums) {
    if (v > cap) add(r, `NUM_${k.toUpperCase()}`, `${k} ${v} > ${cap}`, `${k} ${v}→≤${cap}（E-05 口径）`, v / cap >= 3 ? 'P0' : 'P1');
  }
}

const order = { P0: 0, P1: 1, P2: 2 };
ISSUES.sort((a, b) => order[a.priority] - order[b.priority] || a.category.localeCompare(b.category) || a.id.localeCompare(b.id));
const HEAD = ['priority', 'category', 'id', 'scene', 'age', 'detail', 'fix'];
fs.writeFileSync('out/E-09/ISSUES.tsv', [HEAD.join('\t'), ...ISSUES.map((x) => HEAD.map((k) => x[k]).join('\t'))].join('\n') + '\n');

const byCat = {};
const byPri = {};
const ids = new Set();
for (const x of ISSUES) {
  byCat[x.category] = (byCat[x.category] || 0) + 1;
  byPri[x.priority] = (byPri[x.priority] || 0) + 1;
  ids.add(x.id);
}
console.log('cards', rows.length, 'issues', ISSUES.length, 'distinct ids', ids.size);
console.log('by category', JSON.stringify(byCat));
console.log('by priority', JSON.stringify(byPri));
console.log('no-id rows', ISSUES.filter((x) => !x.id).length);
console.log('\n-- 正文最短 20 --');
for (const r of [...rows].filter((r) => Number(r.bodyLen) > 0).sort((a, b) => Number(a.bodyLen) - Number(b.bodyLen)).slice(0, 20)) {
  console.log(`${r.id} | ${r.scene} | ${r.bodyLen} 字 | ${r.title}`);
}
console.log('\n-- 无代价且 2 选项（最该补）15 --');
for (const r of rows.filter((r) => Number(r.hasCost) === 0 && r.opts === '2').slice(0, 15)) {
  console.log(`${r.id} | ${r.scene} | ${r.bodyLen} 字 | ${r.title}`);
}
