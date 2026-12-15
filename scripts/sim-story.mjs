/**
 * 故事覆盖模拟：每年随机站一个地点抽一张卡，随机点一个选项，跑 N 世。
 * 只回答两件事：
 *   1) 哪些卡在几百世里一次都没出现过（写了但玩家见不到）
 *   2) 哪些人/哪条线出现得过多或过少
 * 用法：ELECTRON_RUN_AS_NODE=1 ... sim-story.mjs --runs=300
 */
import {
  newLife, ensure, spend, isDead, drawEvent, applyOption, EVENTS,
  breakthrough, daoOf, REALMS,
} from '../src/life.js';
import '../src/data_early.js';
import '../src/data_mid.js';
import '../src/data_chain.js';
import '../src/data_chain2.js';
import '../src/data_dark.js';

const argv = process.argv.slice(2);
const getArg = (k, d) => {
  const i = argv.indexOf('--' + k);
  if (i >= 0 && argv[i + 1] !== undefined) return Number(argv[i + 1]);
  const m = argv.find((a) => a.startsWith('--' + k + '='));
  return m ? Number(m.split('=')[1]) : d;
};
const RUNS = getArg('runs', 300);
const SEED = getArg('seed', 20261122);
const ALL = argv.includes('--all');
const WHY = argv.includes('--why');

let S = SEED >>> 0 || 1;
const rand = () => { S = (S * 1664525 + 1013904223) >>> 0; return S / 4294967296; };

const SCENES = ['gate', 'plaza', 'map', 'library', 'alchemy', 'sword', 'realm', 'forest', 'tribulation'];

// 统计
const seenLives = new Map();  // id -> 见过的世数
const firstYear = new Map();  // id -> 第一次出现的年份列表
const byNpc = new Map();
const fxErrors = [];
const origWarn = console.warn;
console.warn = (...a) => { fxErrors.push(a.join(' ')); };

let totalCards = 0;
for (let run = 0; run < RUNS; run++) {
  const st = { merit: 0, done: {}, spirit: null, sword: null, tribulation: null, life: newLife() };
  ensure(st);
  st.life.difficulty = 'normal';
  // 覆盖模拟只跑“普通抽卡”，会把这些系统门控卡误判成孤儿。
  // 给每条命随机一套常见子系统状态，专门检查条件/优先级，不代表真实数值平衡。
  const pickOne = (arr) => arr[Math.floor(rand() * arr.length)];
  const l0 = ensure(st);
  l0.origin = pickOne(['mountain', 'market', 'scholar', 'orphan']);
  l0.way = pickOne(['sword', 'dan', 'fu', 'body']);
  l0.wayAt = 18;
  l0.realm = Math.floor(rand() * 3);
  st.spirit = {
    element: pickOne(['metal', 'wood', 'water', 'fire', 'earth']),
    elementName: '测试',
    subElement: 'wood',
    subElementName: '测试',
    gradeName: '中品',
    purity: 72,
    traits: [{ id: 'danxin', name: '丹心', desc: '测试' }],
  };
  l0.dungeon = {
    runs: rand() < 0.55 ? 1 : 0,
    deepest: Math.floor(rand() * 4),
    cleared: rand() < 0.25,
    lastAt: 0,
    echoes: [],
  };
  l0.grants = { sword: Math.floor(rand() * 4) };
  l0.mount = rand() < 0.45 ? { id: 'test_mount', name: '青骢', bornYear: 18, span: 60 } : null;
  l0.run = rand() < 0.5
    ? { key: pickOne(['jindan', 'revenge', 'guard', 'find']), stage: Math.floor(rand() * 3), resolved: false }
    : null;
  l0.pendingLineage = rand() < 0.2 ? { keeps: ['旧剑'], from: { rank: '筑基', year: 40 } } : null;
  const inThisLife = new Set();
  let guard = 0;
  while (!isDead(st) && guard++ < 300) {
    const scene = SCENES[Math.floor(rand() * SCENES.length)];
    const card = drawEvent(st, scene);
    if (card) {
      totalCards++;
      if (!inThisLife.has(card.id)) {
        inThisLife.add(card.id);
        seenLives.set(card.id, (seenLives.get(card.id) || 0) + 1);
        if (!firstYear.has(card.id)) firstYear.set(card.id, []);
        firstYear.get(card.id).push(ensure(st).year);
      }
      if (card.npc) byNpc.set(card.npc, (byNpc.get(card.npc) || 0) + 1);
      // UI 不会把条件不满足的按钮摆出来；模拟也不能替玩家点这种按钮。
      const opts = (card.opts || []).filter((o) => !o.cond || o.cond(st));
      if (opts.length) applyOption(st, opts[Math.floor(rand() * opts.length)]);
    }
    if (!isDead(st)) {
      const l = ensure(st);
      // 覆盖模拟要按“会修炼的人”来跑：只抽卡不破境，所有 realm >= 1 的卡
      // 都会被误判成孤儿卡。每年攒一点悟，够了就试着破境；走火也算跑过。
      l.wu = (l.wu || 0) + 1;
      if (l.realm === 0 && daoOf(st) >= REALMS[1].dao) breakthrough(st);
      spend(st, 1);
    }
  }
}
console.warn = origWarn;

const allIds = [...new Set(EVENTS.map((e) => e.id))];
const never = allIds.filter((id) => !seenLives.has(id));
const rare = allIds.filter((id) => (seenLives.get(id) || 0) <= RUNS * 0.02 && seenLives.get(id));
const hot = allIds.filter((id) => (seenLives.get(id) || 0) >= RUNS * 0.5);

console.log(`\n故事覆盖模拟：${RUNS} 世，共抽到 ${totalCards} 张卡，事件池 ${allIds.length} 张\n`);
console.log(`一次都没出现：${never.length} 张`);
for (const id of (ALL ? never : never.slice(0, 40))) {
  const e = EVENTS.find((x) => x.id === id) || {};
  const why = WHY && e.cond ? ` cond: ${e.cond.toString().replace(/\s+/g, ' ')}` : '';
  console.log(`  · ${id}${e.title ? '《' + e.title + '》' : ''}${why}`);
}
if (!ALL && never.length > 40) console.log(`  …… 另有 ${never.length - 40} 张（--all 展开）`);
console.log(`\n出现率 ≤2%（几百世才见一次）：${rare.length} 张`);
for (const id of rare.slice(0, 20)) {
  const e = EVENTS.find((x) => x.id === id) || {};
  console.log(`  · ${id}《${e.title || ''}》 ${seenLives.get(id)}/${RUNS} 世`);
}
console.log(`\n出现率 ≥50%（每两世就撞一次，容易腻）：${hot.length} 张`);
for (const id of hot.slice(0, 20)) {
  const e = EVENTS.find((x) => x.id === id) || {};
  console.log(`  · ${id}《${e.title || ''}》 ${seenLives.get(id)}/${RUNS} 世`);
}
console.log(`\nNPC 出场次数：${[...byNpc.entries()].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}:${v}`).join('  ')}`);
if (fxErrors.length) console.log(`\n选项 fx 抛错 ${fxErrors.length} 次，例：${fxErrors[0]}`);
