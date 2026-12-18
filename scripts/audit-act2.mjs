/* 第二幕 64 张中段事件的可触发性与选项结算审计（R-18-06 口径：事件 687 / 第二幕 64）。
 * 用法：node scripts/audit-act2.mjs
 * 逐卡可达性：按 drawEvent 同一套门禁（scene / 年龄窗 / cond / origin / spirit / goal /
 * namesGone / 26–75 中段池）验证每张 a2 卡至少有一个可达年份，并在克隆存档上跑每个选项 fx。
 * 末尾单世实跑（一年两抽）保留为观测，不作硬门禁。
 */
import {
  newLife, ensure, drawEvent, applyOption, spend, gainMerit, isDead, STORY, EVENTS,
  WORLD_BEATS, namesGone,
} from '../src/life.js';
import { rollSpirit } from '../src/spirit.js';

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

const EXPECTED_EVENTS = 687; // R-18-06 唯一口径
const EXPECTED_ACT2 = 64; // R-18-06 口径下第二幕卡数
const cards = EVENTS.filter((e) => e.id.startsWith('a2_'));
console.log(`事件总池：${EVENTS.length} 张 · 第二幕卡：${cards.length} 张`);
if (EVENTS.length !== EXPECTED_EVENTS) {
  console.log(`FAIL：事件总池 ${EVENTS.length} 张，不在 R-18-06 口径 ${EXPECTED_EVENTS} 张`);
  process.exit(1);
}
if (cards.length !== EXPECTED_ACT2) {
  console.log(`FAIL：第二幕卡 ${cards.length} 张，不在 R-18-06 口径 ${EXPECTED_ACT2} 张`);
  process.exit(1);
}

let ok = 0;
for (const card of cards) {
  const scene = (card.scenes && card.scenes[0]) || 'map';
  const { st, l } = baseState();
  const y0 = card.ageMin || 20;
  const y1 = card.ageMax || 60;
  const validYears = [];
  for (let y = y0; y <= y1; y += 1) {
    l.year = y;
    // 把世界离场（如赵阈 33 岁下山、陈执事 41 岁换管事）算进去，
    // 和 drawEvent 的 namesGone 门禁保持一致。
    l.world = {};
    for (const b of WORLD_BEATS) if (y >= b.at) l.world[b.id] = 1;
    if (card.origin && card.origin !== l.origin) continue;
    if (card.spirit && (!st.spirit || card.spirit !== st.spirit.element)) continue;
    if (card.goal && (!l.run || l.run.key !== card.goal || l.run.resolved)) continue;
    if (card.cond) {
      let condOk = false;
      try { condOk = !!card.cond(st); } catch { condOk = false; }
      if (!condOk) continue;
    }
    if (namesGone(l, card)) continue;
    validYears.push(y);
  }
  const found = validYears.length ? validYears[0] : null;
  const span = validYears.length ? `${validYears[0]}–${validYears[validYears.length - 1]}` : '无';
  const drawnIds = [`可达年份 ${span}`];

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
  console.log(`   ${found ? `首个可达年份 ${found}` : '年龄窗内无可行年份'} · 正文 ${String(body || '').length} 字 · 选项 ${(card.opts || []).length}`);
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
    l2.story.seen = l2.story.seen || {};
    for (const e of STORY) l2.story.seen[e.id] = 1;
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
