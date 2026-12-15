/* 第二幕 10 张中段事件的可触发性与选项结算审计。
 * 用法：node scripts\audit-act2.mjs
 * 真实 drawEvent：先封掉主线（STORY 全部标记 seen），再看每张 a2 卡能否在
 * 自己的年龄窗口里被抽到；每张卡的每个选项都在克隆存档上跑一遍 fx。
 *
 * 每年抽两次：一次是「过一年」，一次是「走一趟」（scenes.js 里转场也会抽卡）。
 * 主线一幕一年只走一次，所以第二次抽卡才是日常池真正的落点；
 * 只按一年一抽来审，会把所有中段池都判死。
 */
import {
  newLife, ensure, drawEvent, applyOption, spend, gainMerit, isDead, STORY, EVENTS,
} from '../src/life.js';
import { rollSpirit } from '../src/spirit.js';

const DRAWS_PER_YEAR = 2;

const SCENE_NAMES = {
  map: '山中', gate: '山门', plaza: '广场', library: '藏经阁', alchemy: '丹峰',
  sword: '剑冢', realm: '境界', forest: '后山', tribulation: '渡劫台',
};

function baseState() {
  const st = {
    merit: 0, done: {}, spirit: rollSpirit(), sword: null, tribulation: null,
    life: newLife(),
  };
  const l = ensure(st);
  l.origin = 'none';
  l.originAt = 16;
  l.way = 'sword';
  l.wayAt = 18;
  l.goal = 'jindan';
  l.realm = 1;
  l.bag.sword = l.bag.sword || 'duanshui';
  l.story.seen = l.story.seen || {};
  for (const e of STORY) l.story.seen[e.id] = 1;
  l.seen.goal_pick = 1;
  l.seen.fate_pick = 1;
  l.seen.origin_pick = 1;
  l.seen.way_pick = 1;
  return { st, l };
}

const cards = EVENTS.filter((e) => e.id.startsWith('a2_'));
console.log(`第二幕卡：${cards.length} 张`);
if (cards.length < 8 || cards.length > 12) {
  console.log('FAIL：数量不在 8–12 之间');
  process.exit(1);
}

let ok = 0;
for (const card of cards) {
  const scene = (card.scenes && card.scenes[0]) || 'map';
  const { st, l } = baseState();
  let found = null;
  const drawnIds = [];
  for (let y = card.ageMin || 20; y <= Math.min(card.ageMax || 60, (card.ageMin || 20) + 26); y += 1) {
    l.year = y;
    for (let d = 0; d < DRAWS_PER_YEAR; d += 1) {
      l.sawSlice = 0;
      const drawn = drawEvent(st, scene);
      if (!drawn) { drawnIds.push(`${y}:—`); continue; }
      drawnIds.push(`${y}:${drawn.id}`);
      if (drawn.id === 'goal_pick' || drawn.id === 'fate_pick') {
        const opt = (drawn.opts || []).find((o) => !o.cond) || (drawn.opts || [])[0];
        if (opt) applyOption(st, opt, drawn);
        drawnIds[drawnIds.length - 1] += '→';
        continue;
      }
      if (drawn.id !== card.id) {
        l.seen[drawn.id] = 1;
        const opt = (drawn.opts || []).find((o) => !o.cond) || (drawn.opts || [])[0];
        if (opt) {
          try { applyOption(st, opt, drawn); } catch { /* 审计只关心能否轮到 a2 */ }
        }
        continue;
      }
      found = y;
      break;
    }
    if (found) break;
  }

  // fx 逐个跑：每张卡、每个选项单独克隆存档。
  const fxErr = [];
  for (const opt of card.opts || []) {
    const cl = JSON.parse(JSON.stringify(st));
    const ll = ensure(cl);
    ll.year = card.ageMin || 20;
    try {
      applyOption(cl, opt, card);
    } catch (e) {
      fxErr.push(`${opt.t}: ${e.message}`);
    }
  }

  const body = typeof card.body === 'function' ? card.body(st) : card.body;
  const pass = !!found && fxErr.length === 0;
  if (pass) ok += 1;
  console.log(`${pass ? 'PASS' : 'FAIL'} ${card.id} · ${card.title} · ${SCENE_NAMES[scene] || scene} · 年龄 ${card.ageMin}–${card.ageMax}`);
  console.log(`   ${found ? `抽到年份 ${found}` : '十次内未抽到'} · 正文 ${String(body || '').length} 字 · 选项 ${(card.opts || []).length}`);
  console.log('   ' + drawnIds.join('  '));
  if (fxErr.length) console.log('   fx 错误：' + fxErr.join(' / '));
}
console.log(`\n汇总：${ok}/${cards.length} 通过`);
if (ok !== cards.length) process.exit(1);

/* ---- 单世实跑：一年两抽，看中段卡在一次正常人生里能撞见几张 ---- */
const costOf = (o) => {
  const m = /[−-]\s*(\d+)\s*年/.exec(o.t || '');
  return m ? Number(m[1]) : 0;
};
function optFor(state, card) {
  const opts = (card.opts || []).filter((o) => {
    if (!o.cond) return true;
    try { return !!o.cond(state); } catch { return false; }
  });
  if (!opts.length) return null;
  return opts.slice().sort((a, b) => costOf(a) - costOf(b))[0];
}
function playLife(seed) {
  let rs = seed >>> 0;
  const rnd = Math.random;
  Math.random = () => { rs = (rs * 1664525 + 1013904223) >>> 0; return rs / 4294967296; };
  try {
    const st2 = {
      merit: 0, done: {}, spirit: rollSpirit(), sword: null, tribulation: null, life: newLife(),
    };
    const l2 = ensure(st2);
    l2.origin = 'mountain';
    l2.originAt = 16;
    l2.way = 'sword';
    l2.wayAt = 18;
    const hits = [];
    while (l2.year < 60 && !isDead(st2)) {
      const y = l2.year;
      for (const scene of ['map', 'plaza']) {
        if (isDead(st2)) break;
        const c = drawEvent(st2, scene);
        if (c) {
          if (c.id.startsWith('a2_')) hits.push(`${y}:${c.id}`);
          const o = optFor(st2, c);
          if (o) { try { applyOption(st2, o, c); } catch { /* 只看中段卡能不能出来 */ } }
        }
      }
      const before = l2.year;
      if (!isDead(st2)) spend(st2, 1, true);
      if (!isDead(st2)) gainMerit(st2, 1);
      if (l2.year === before) break;
    }
    return hits;
  } finally {
    Math.random = rnd;
  }
}
console.log('\n单世实跑（一年两抽，16→60）：');
const lifeHits = [];
for (let s = 1; s <= 10; s += 1) {
  const hits = playLife(s);
  lifeHits.push(hits.length);
  console.log(`  seed=${s} 中段卡 ${hits.length} 张${hits.length ? '：' + hits.join(' ') : ''}`);
}
console.log(`  平均 ${(lifeHits.reduce((a, b) => a + b, 0) / lifeHits.length).toFixed(1)} 张/世`);
