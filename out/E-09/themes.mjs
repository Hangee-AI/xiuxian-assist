/**
 * E-09 · 母题 / 桥段聚类（只读）
 * 用法：node out/E-09/themes.mjs
 * 输出：out/E-09/THEMES.txt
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

const TAGS = {
  '借据/欠账': /借据|欠你|欠过|旧账|来还东西|借的|还不上|账房|讨|欠条/,
  '借书/抄本': /抄本|抄书|借书|页边|末页|归架|书放错|逾期/,
  '剑穗/挂名': /剑穗|挂名|借剑|剑柄|剑鞘/,
  '鞋': /脱鞋|鞋留在|草鞋|新鞋|一只鞋|鞋底/,
  '绳/结': /绳结|记号绳|旧绳|双结|打了.*结|绳子/,
  '灯/油': /灯|添油|灯油|灯罩|灯芯/,
  '舆图/路引': /舆图|路引|画图|路条|地图/,
  '秘境/石室/泉': /秘境|石室|石门|泉|石阶/,
  '猎棚/猎户': /猎棚|猎户|皮子|干粮/,
  '刻名/碑': /刻|名字.*石|碑|壁上/,
  '排期/名册/划名': /排期|名册|簿子|划掉|名字.*册/,
  '守台老人/问一句': /守台老人|守台|台下.*问|问.*一句/,
  '药圃/苗/种子': /药圃|苗|种子|黄芪|移栽/,
  '铁匠/旧铁': /铁匠|旧铁|打铁|铁器/,
  '信': /信|字条|纸.*写/,
  '马/坐骑': /马|坐骑|驴|骡/,
  '渡劫/雷': /渡劫|雷|上台|下台|台角/,
  '秘境守门人': /守门人|守门的/,
  '旧衣/被褥': /被褥|棉袄|旧被|衣裳/,
  '镜子': /镜子|铜镜|照见/,
  '石头': /石头|石墩|青石/,
};

const bodyOf = (c) => `${typeof c.title === 'string' ? c.title : ''}${typeof c.body === 'string' ? c.body : ''}`;

let out = '';
const P = (s) => { out += s + '\n'; };

P('=== 母题 × 场景（同场合同母题 ≥2 张） ===');
const groups = [];
for (const [tag, re] of Object.entries(TAGS)) {
  const hit = ALL.filter((c) => re.test(bodyOf(c)));
  const byScene = new Map();
  for (const c of hit) for (const s of c.scenes || []) {
    if (!byScene.has(s)) byScene.set(s, []);
    byScene.get(s).push(c);
  }
  for (const [s, v] of byScene) {
    const uniq = [...new Map(v.map((c) => [c.id, c])).values()];
    if (uniq.length >= 2) groups.push({ tag, scene: s, cards: uniq });
  }
}
groups.sort((a, b) => b.cards.length - a.cards.length);
for (const g of groups) {
  P(`[${g.tag} @ ${g.scene}] n=${g.cards.length}`);
  for (const c of g.cards) P(`   ${c.id} | ${c.ageMin ?? ''}-${c.ageMax ?? ''} | ${c._src} | ${c.title} | ${String(c.body || '').slice(0, 46)}`);
}
P('');
P('=== 标题共词（2 字以上，跨卡 ≥2） ===');
const titles = ALL.filter((c) => typeof c.title === 'string' && c.title);
const map = new Map();
for (const c of titles) {
  const t = c.title;
  const seen = new Set();
  for (let i = 0; i < t.length - 1; i++) {
    const g = t.slice(i, i + 2);
    if (seen.has(g)) continue;
    seen.add(g);
    if (!map.has(g)) map.set(g, []);
    map.get(g).push(c);
  }
}
const rows = [...map.entries()].filter(([g, v]) => v.length >= 2 && !/[的了是在一个你他我]$/.test(g)).sort((a, b) => b[1].length - a[1].length).slice(0, 40);
for (const [g, v] of rows) P(`${g} | ${v.length} | ${v.map((c) => `${c.id}「${c.title}」`).join(' ')}`);

fs.writeFileSync('out/E-09/THEMES.txt', out);
console.log(`groups ${groups.length}`);
console.log(out.split('\n').slice(0, 120).join('\n'));
