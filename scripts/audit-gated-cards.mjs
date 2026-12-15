/** 门控卡条件审计：不靠随机模拟，直接给一套合法中后期状态，跑卡片真实 cond。 */
import { newLife, ensure, EVENTS, initWorld } from '../src/life.js';
import '../src/data_early.js';
import '../src/data_mid.js';
import '../src/data_chain.js';
import '../src/data_chain2.js';
import '../src/data_dark.js';

const ids = process.argv.slice(2);
const st = {
  merit: 0,
  done: {},
  spirit: {
    element: 'metal', elementName: '金', subElement: 'wood', subElementName: '木',
    gradeName: '中品', purity: 72, traits: [{ id: 'danxin', name: '丹心', desc: '测试' }],
  },
  sword: null,
  life: newLife(),
};
const l = ensure(st);
l.year = 30;
l.span = 300;
l.realm = 2;
l.origin = 'mountain';
l.way = 'sword';
l.wayAt = 18;
l.run = { key: 'jindan', stage: 0, resolved: null, due: 80, target: '测试' };
l.dungeon = { runs: 3, deepest: 4, cleared: true, lastAt: 20, echoes: [] };
l.grants = { sword: 6, abyss: 6, trial: 6 };
l.swordEcho = 4;
l.bag.sword = 1;
l.injury = { years: 5, at: 25, hpPenalty: 0.1 };
l.mount = { id: 'm_test', name: '青骢', bornYear: 5, span: 60 };
l.karma = 3;
l.lingshi = 50;
l.wu = 5;
l.dsl = { done: 1, best: 2, last: 30 };
l.story.flags = {
  gateOpen: 1, gateAsked: 1, lineage_enemy: 20, mount_rain: 1,
  d_village: 1, mid_asked_oldman: 1, mid_named: 1, mid_leyard_north: 1,
  mid_tablet: 1, mid_shadow: 1, mid_sit_cross: 1, mid_shadow: 1,
  dc_sword_1a: 1, dc_wound_1a: 1, dc_mark_1a: 1, bt_help: 1, jy_hide: 1,
  pq_over: 1, hc_seek: 1, a2_night_watch: 1,
};
l.seen = {
  e_dao1: 1, e_dao3: 1, e_bt2: 1, e_jy2: 1, e_pq2: 1,
  dc_sword_1a: 1, dc_wound_1a: 1, dc_mark_1a: 1, lineage_pick: 1,
};
l.seenYear = {};
l.seenCount = {};
l.pendingLineage = { keeps: ['旧剑'], from: { rank: '筑基', year: 40 } };
const w = initWorld(st);
// initWorld 会补/重置部分世界字段；把审计用到的门派数据放最后，避免被默认值盖掉。
l.dsl = { done: 1, best: 2, last: 30 };
const f = (w.folk || []).find((x) => x.state === '在山里') || (w.folk || [])[0];
if (f) {
  f.state = '在山里';
  l.daoLv = f.id;
  l.disciple = {
    id: 'd_test', name: '徒弟', alive: true, stage: 1,
    stageNames: ['入门', '出师'], mission: null,
  };
}

// 有些 data_* 模块会在导入时补默认值；检查前再落一次，避免被初始化覆盖。
l.dsl = { done: 1, best: 2, last: 30 };
const all = [
  ...ids,
  ...(ids.length ? [] : [
    'a2_night_watch', 'o_mtn_1', 'sp_metal_1', 'w_sword_3', 'w_sig_sword',
    'g_jd_1', 'dg_keeper_1', 'dc_sword_1', 'dc_mark_1', 'ts_abyss',
    'd_guard', 'e_dao1', 'e_disc1', 'lineage_pick', 'lineage_enemy',
    'c_dsl_after',
  ]),
];
let bad = 0;
for (const id of all) {
  const e = EVENTS.find((x) => x.id === id);
  if (!e) {
    console.log(`MISSING ${id}`);
    bad += 1;
    continue;
  }
  let ok = true;
  let why = '';
  try {
    if (e.cond) ok = !!e.cond(st);
  } catch (err) {
    ok = false;
    why = String(err.message || err);
  }
  if (ok && e.origin && e.origin !== l.origin) ok = false;
  if (ok && e.spirit && (!st.spirit || e.spirit !== st.spirit.element)) ok = false;
  if (ok && e.ageMin && l.year < e.ageMin) ok = false;
  if (ok && e.ageMax && l.year > e.ageMax) ok = false;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${id}${why ? ` · ${why}` : ''}`);
  if (!ok) bad += 1;
}
console.log(`\n${all.length - bad}/${all.length} PASS`);
process.exit(bad ? 1 : 0);
