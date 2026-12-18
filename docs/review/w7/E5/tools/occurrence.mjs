/* W7-E5 出现率探针（口径同 E1/E4：逐年 drawEvent + drawSideEvent，80 岁大限、固定种子可复跑）
 * 统计对象：W7-E5 核心 12 人弧线 48 张卡（12 初遇 + 24 共事/了结回响 + 12 名场面）。
 * 用法：node docs/review/w7/E5/tools/occurrence.mjs [runs=40] [--json=out.json]
 * 所有数字来自真实 src/life.js 运行时；不写存档、不改数据。
 */
import * as life from '../../../../../src/life.js';
import { rollSpirit } from '../../../../../src/spirit.js';

const args = process.argv.slice(2);
const RUNS = Number(args[0] || 40);
const jsonArg = args.find((a) => a.startsWith('--json='));
const JSON_OUT = jsonArg ? jsonArg.slice(7) : '';
const BASE = 20261216 >>> 0;
const SCENES = ['map', 'gate', 'plaza', 'library', 'alchemy', 'sword', 'realm', 'forest', 'tribulation'];
const REALM_AT = [[30, 1], [45, 2], [54, 3]];
Date.now = () => 1700000000000;

const PEOPLE = ['shen', 'qingwu', 'baitang', 'xiao', 'peiqi', 'zhouyan', 'zhao', 'jiangyi', 'swordmaid', 'lib_clerk', 'zongzhu', 'herb_keeper'];
const CHAIN_NAME = { herb_keeper: "e5jiangheng", lib_clerk: "e5libclerk" };
const CHAINS = PEOPLE.map((p) => ({ person: p, chain: CHAIN_NAME[p] || `e5${p}` }));
const OPENER = new Map(CHAINS.map(({ person, chain }) => [`lg_${chain}_open`, { person, chain }]));
const NAME_IDS = new Map(PEOPLE.map((p) => [`w75_${p === 'lib_clerk' ? 'libclerk' : p === 'herb_keeper' ? 'jiangheng' : p}`, p]));

const RETURN_BY_TITLE = new Map();
const RETURN_KEYS = [];
for (const { person, chain } of CHAINS) {
  const cards = life.LEDGER_RETURNS[chain] || [];
  cards.forEach((c, i) => {
    const key = `${chain}#${i + 1}`;
    RETURN_BY_TITLE.set(c.title, key);
    RETURN_KEYS.push({ key, person, chain, stage: i + 1, title: c.title });
  });
}
const OPEN_KEYS = life.LEDGER_OPENERS
  .filter((o) => OPENER.has(o.id))
  .map((o) => ({ key: o.id, person: OPENER.get(o.id).person, chain: OPENER.get(o.id).chain, title: o.title }));
const NAME_KEYS = life.EVENTS
  .filter((e) => NAME_IDS.has(e.id))
  .map((e) => ({ key: e.id, person: NAME_IDS.get(e.id), title: e.title }));
const ALL_KEYS = [...OPEN_KEYS.map((x) => x.key), ...RETURN_KEYS.map((x) => x.key), ...NAME_KEYS.map((x) => x.key)];
const KEY_PERSON = new Map([
  ...OPEN_KEYS.map((x) => [x.key, x.person]),
  ...RETURN_KEYS.map((x) => [x.key, x.person]),
  ...NAME_KEYS.map((x) => [x.key, x.person]),
]);

const costOf = (o) => { const m = /[−-]\s*(\d+)\s*年/.exec(o.t || ''); return m ? Number(m[1]) : 0; };
const yearsCostOf = (o) => {
  const t = o.t || '';
  if (/[−-]?\s*\d+\s*年/.test(t)) return 1;
  for (let i = 0; i < t.length; i++) {
    if (t[i] !== '年') continue;
    let j = i - 1, has = false;
    while (j >= 0 && /[一二两三四五六七八九十百]/.test(t[j])) { has = true; j--; }
    if (!has) continue;
    const prev = j >= 0 ? t[j] : '', next = t[i + 1] || '';
    if ('几明今当每这那上下前后半'.includes(prev)) continue;
    if (next === '的') continue;
    return 1;
  }
  return 0;
};
const hiddenSpendOf = (o) => (/\bspend\s*\(/.test(String(o.fx || '')) ? 1 : 0);

function oneLife(run) {
  const seed = ((BASE + run * 2654435761) >>> 0) || (run + 1);
  let rs = seed;
  const rnd = () => { rs = (rs * 1664525 + 1013904223) >>> 0; return rs / 4294967296; };
  const saved = Math.random;
  Math.random = rnd;
  try {
    const st = { merit: 0, done: {}, spirit: rollSpirit(), sword: null, tribulation: null, life: life.newLife() };
    const l = life.ensure(st);
    l.seed = seed;
    try { life.initWorld(st); } catch { /* 无世界也照跑 */ }
    l.origin = 'mountain'; l.originAt = 16;
    l.way = 'sword'; l.wayAt = 18;
    if (l.bag) l.bag.sword = l.bag.sword || 'duanshui';
    const ids = new Set();
    const met = new Set();
    const take = (card, tag) => {
      if (!card) return;
      const id = card.id || '';
      if (OPENER.has(id)) ids.add(id);
      else if (NAME_IDS.has(id)) ids.add(id);
      else if (RETURN_BY_TITLE.has(card.title)) ids.add(RETURN_BY_TITLE.get(card.title));
      const opts = (card.opts || []).filter((o) => {
        if (!o.cond) return true;
        try { return !!o.cond(st); } catch { return false; }
      });
      if (!opts.length) return;
      const isOpener = OPENER.has(id);
      const isReturn = RETURN_BY_TITLE.has(card.title);
      let opt;
      if (isOpener) {
        opt = opts.find((o) => o.ledger) || opts[0];
      } else if (isReturn) {
        opt = opts[0];
      } else if (tag === 'side') {
        opts.sort((a, b) => (yearsCostOf(a) + hiddenSpendOf(a)) - (yearsCostOf(b) + hiddenSpendOf(b)) || costOf(a) - costOf(b));
        opt = opts.find((o) => o.ledger) || opts[0];
      } else {
        opts.sort((a, b) => costOf(a) - costOf(b));
        opt = opts.find((o) => o.ledger) || opts[0];
      }
      try { life.applyOption(st, opt, card); } catch { /* 单卡异常不打断探针 */ }
      if (isOpener) met.add(OPENER.get(id).person);
      if (isReturn) met.add(KEY_PERSON.get(RETURN_BY_TITLE.get(card.title)));
      if (NAME_IDS.has(id)) met.add(NAME_IDS.get(id));
    };
    let step = 0, guard = 0;
    while (!life.isDead(st) && guard++ < 500) {
      for (const [y, v] of REALM_AT) if (l.year >= y) l.realm = Math.max(l.realm, v);
      const scene = step % 3 !== 2 ? 'map' : SCENES[(Math.floor(step / 3) % (SCENES.length - 1)) + 1];
      const card = life.drawEvent(st, scene);
      if (card) take(card, 'main');
      const side = life.drawSideEvent(st, scene);
      if (side) take(side, 'side');
      if (!life.isDead(st)) life.spend(st, 1, true);
      if (!life.isDead(st)) life.gainMerit(st, 1);
      step++;
    }
    return { ids: [...ids], met: [...met], endYear: l.year };
  } finally {
    Math.random = saved;
  }
}

const counts = new Map();
const personCards = new Map(PEOPLE.map((p) => [p, new Set()]));
const personMet = new Map(PEOPLE.map((p) => [p, 0]));
const perLife = [];
let livesWithAny = 0;

for (let i = 0; i < RUNS; i++) {
  const { ids, met, endYear } = oneLife(i);
  for (const id of ids) counts.set(id, (counts.get(id) || 0) + 1);
  const byPerson = new Map(PEOPLE.map((p) => [p, 0]));
  for (const id of ids) {
    const p = KEY_PERSON.get(id);
    if (!p) continue;
    byPerson.set(p, (byPerson.get(p) || 0) + 1);
    personCards.get(p).add(id);
  }
  for (const p of met) personMet.set(p, (personMet.get(p) || 0) + 1);
  const n = ids.length;
  perLife.push({ n, endYear });
  if (n > 0) livesWithAny++;
}

const pct = (n) => Math.round((n / RUNS) * 1000) / 10;
const rows = ALL_KEYS.map((key) => ({ key, person: KEY_PERSON.get(key), n: counts.get(key) || 0, pct: pct(counts.get(key) || 0) }));
const personRows = PEOPLE.map((p) => {
  const own = rows.filter((r) => r.person === p);
  const seenAny = own.filter((r) => r.n > 0).length;
  const cardsSeen = personCards.get(p).size;
  const open = own.find((r) => OPEN_KEYS.some((x) => x.key === r.key));
  const name = own.find((r) => NAME_KEYS.some((x) => x.key === r.key));
  const returns = own.filter((r) => RETURN_KEYS.some((x) => x.key === r.key));
  return {
    person: p,
    cards: own.length,
    cardsSeen,
    livesWithAnyCard: Math.max(...own.map((r) => r.n)),
    livesWithAnyPct: Math.max(...own.map((r) => r.pct)),
    openerPct: open ? open.pct : 0,
    namePct: name ? name.pct : 0,
    return1Pct: returns[0] ? returns[0].pct : 0,
    return2Pct: returns[1] ? returns[1].pct : 0,
    metPct: pct(personMet.get(p) || 0),
    allFourPct: 0,
  };
});
for (const row of personRows) {
  const own = rows.filter((r) => r.person === row.person);
  row.allFourPct = pct(own.reduce((m, r) => Math.min(m, r.n), RUNS));
}

const median = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)] ?? 0; };
const appeared = rows.filter((r) => r.n > 0).length;
const meanPct = Math.round((rows.reduce((s, r) => s + r.pct, 0) / Math.max(1, rows.length)) * 10) / 10;
const summary = {
  runs: RUNS,
  totalCards: ALL_KEYS.length,
  openers: OPEN_KEYS.length,
  returns: RETURN_KEYS.length,
  nameScenes: NAME_KEYS.length,
  livesWithAny,
  livesWithAnyPct: pct(livesWithAny),
  coverage: appeared,
  coveragePct: Math.round((appeared / Math.max(1, ALL_KEYS.length)) * 1000) / 10,
  meanCardPct: meanPct,
  perLifeMedian: median(perLife.map((x) => x.n)),
  perLifeMax: Math.max(...perLife.map((x) => x.n)),
  cardsOver80: rows.filter((r) => r.pct >= 80).length,
  cardsOver60: rows.filter((r) => r.pct >= 60).length,
  personRows,
  rows,
};
console.log(`RUNS=${RUNS} totalCards=${summary.totalCards} (openers=${OPEN_KEYS.length} returns=${RETURN_KEYS.length} nameScenes=${NAME_KEYS.length})`);
console.log(`livesWithAny=${livesWithAny}/${RUNS} (${summary.livesWithAnyPct}%) perLife median=${summary.perLifeMedian} max=${summary.perLifeMax}`);
console.log(`batchCoverage=${appeared}/${ALL_KEYS.length} (${summary.coveragePct}%) meanCardPct=${meanPct}% cards>=80%:${summary.cardsOver80}/${ALL_KEYS.length} >=60%:${summary.cardsOver60}/${ALL_KEYS.length}`);
console.log('byPerson:');
for (const p of personRows) console.log(`  ${p.person}: any=${p.livesWithAnyPct}% opener=${p.openerPct}% r1=${p.return1Pct}% r2=${p.return2Pct}% name=${p.namePct}% all4=${p.allFourPct}% met=${p.metPct}%`);
console.log('lowest:', [...rows].sort((a, b) => a.n - b.n || a.key.localeCompare(b.key)).slice(0, 10).map((x) => `${x.key}:${x.n}/${RUNS}(${x.pct}%)`).join(' '));
if (JSON_OUT) {
  const fs = await import('node:fs');
  fs.writeFileSync(JSON_OUT, JSON.stringify(summary, null, 2));
}
