/* 剑狱残响保底审计：回山后三年内必出一张专属卡（dg_/dc_/ts_）。
 * 用法：node scripts\audit-echo-guarantee.mjs
 * 直接跑真实 drawEvent，不裁剪卡池；每个场景一张一张抽，记录年份与卡 id。
 */
import { newLife, ensure, drawEvent } from '../src/life.js';
import { rollSpirit } from '../src/spirit.js';

const SCENE = 'map';
const isEcho = (id) => /^(dg_|dc_|ts_)/.test(id || '');

function makeState({ deepest, cleared, lastAt, runs = 1, flags = {}, injury = false }) {
  const st = {
    merit: 0, done: {}, spirit: rollSpirit(), sword: null, tribulation: null,
    life: newLife(),
  };
  const l = ensure(st);
  l.origin = 'mountain';
  l.originAt = 16;
  l.way = 'sword';
  l.wayAt = 18;
  l.goal = null;
  l.year = lastAt;
  l.realm = 1;
  l.bag.sword = l.bag.sword || 'duanshui';
  l.dungeon = { runs, deepest, lastAt, cleared, echoes: [] };
  l.trialAt = lastAt;
  l.swordEcho = deepest;
  l.story.flags = Object.assign({}, l.story.flags, flags);
  for (const k of Object.keys(flags)) l.seen[k] = 1;
  l.grants = l.grants || {};
  l.grants.sword = Math.max(Number(l.grants.sword) || 0, deepest);
  if (injury) l.injury = { hpPenalty: 0.11, years: 3, at: lastAt };
  return { st, l };
}

function run(name, cfg, years = 4, expectEcho = true) {
  const { st, l } = makeState(cfg);
  const rows = [];
  let first = null;
  const start = cfg.startAt || cfg.lastAt;
  for (let y = start; y <= cfg.lastAt + years; y += 1) {
    l.year = y;
    const card = drawEvent(st, SCENE);
    const id = card ? card.id : '—';
    rows.push(`${y}:${id}`);
    if (card && isEcho(card.id) && !first) {
      first = { year: y, id: card.id, delay: y - cfg.lastAt };
    }
  }
  const pass = expectEcho ? (!!first && first.delay <= 3) : !first;
  console.log(`\n[${pass ? 'PASS' : 'FAIL'}] ${name}`);
  console.log('  ' + rows.join('  '));
  console.log(`  首张专属：${first ? `${first.id} @ ${first.year}（回山后第 ${first.delay} 年）` : '无'}`);
  return pass;
}

const d = 30;
const results = [];
results.push(run('A 第一层返回 · 未通关', { deepest: 1, cleared: false, lastAt: d, injury: true }));
results.push(run('B 第三层返回 · 已见一阶段', {
  deepest: 3, cleared: false, lastAt: d, injury: true, flags: { dg_keeper_1: d - 1 },
}));
results.push(run('C 通关返回 · 已见二阶段', {
  deepest: 4, cleared: true, lastAt: d, flags: { dg_keeper_1: d - 6, dg_keeper_2: d - 1 },
}));
results.push(run('D 第一层都没看见 · 空手回山', { deepest: 0, cleared: false, lastAt: d }));
results.push(run('E 从没进过剑狱（对照）', { deepest: 0, cleared: false, lastAt: 0, runs: 0 }, 4, false));
results.push(run('F 回山后空两年才抽卡', { deepest: 1, cleared: false, lastAt: 28, startAt: 30, injury: true }, 4));

const ok = results.every(Boolean);
console.log(`\n汇总：${results.filter(Boolean).length}/${results.length} 通过`);
if (!ok) process.exit(1);
