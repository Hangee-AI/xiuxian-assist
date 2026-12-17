/* A-22F 回归用例（Node，无 DOM）
 * 运行：node scripts/test-a22f.mjs
 * 覆盖：
 *   A 缺 lingxu.trial.marks.v1 时从旧 life.trial/grants 派生侧键，旧值不被清零（A-22 夹具 ⑤）
 *   B 导出升版 + 侧键往返 + 合并而非覆盖 + 旧导出仍可导入 + 槽位/备份携带侧键
 *   C worldReady=1 且 folk=[] 不崩；TypeError 等关键错误不被 worldTick 吞成 warn
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, '..');

class MemStorage {
  constructor() { this.map = new Map(); }
  get length() { return this.map.size; }
  key(i) { return [...this.map.keys()][i] ?? null; }
  getItem(k) { return this.map.has(String(k)) ? this.map.get(String(k)) : null; }
  setItem(k, v) { this.map.set(String(k), String(v)); }
  removeItem(k) { this.map.delete(String(k)); }
  clear() { this.map.clear(); }
}
const store = new MemStorage();
globalThis.localStorage = store;

const S = await import('../src/save-keys.js');
const life = await import('../src/life.js');
const trialMarks = await import('../src/trial_marks.js');
const {
  SAVE_KEY, CODEX_KEY, ACH_KEY, RELIC_KEY, TRAIL_MARKS_KEY, SIDECAR_KEYS,
  EXPORT_FORMAT, EXPORT_VERSION,
  exportSaveText, parseSaveJSON, tryWriteSave, mergeSidecars, collectSidecars,
  writeSlotStore, readSlotStore, backupCurrentSave, listBackups,
} = S;

let pass = 0; let fail = 0;
function ok(name, fn) {
  try { fn(); pass += 1; console.log('PASS', name); }
  catch (e) { fail += 1; console.log('FAIL', name, '·', e.message); }
}
const reset = () => store.clear();

ok('A 缺侧键：夹具 ⑤ 的 trial 6 / grants.sword 2 / grants.abyss 1 原值保留并补写侧键', () => {
  reset();
  const fx = JSON.parse(readFileSync(join(REPO, 'deliver', 'A-22', 'fixture-05-pre-g01.json'), 'utf8'));
  for (const [k, v] of Object.entries(fx.storage || {})) {
    store.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
  }
  assert.equal(store.getItem(TRAIL_MARKS_KEY), null);
  const raw = JSON.parse(store.getItem(SAVE_KEY));
  const state = Object.assign(
    { merit: 0, done: {}, spirit: null, sword: null, tribulation: null, life: life.newLife() },
    raw
  );
  life.ensure(state);
  assert.equal(state.life.trial, 6);
  assert.equal(state.life.grants.sword, 2);
  assert.equal(state.life.grants.abyss, 1);
  const first = trialMarks.syncLifeTrial(state);
  assert.equal(state.life.trial, 6, 'sync 后 life.trial 不能丢');
  assert.equal(state.life.grants.sword, 2);
  assert.equal(state.life.grants.abyss, 1);
  assert.equal(state.life.grants.trial, 0);
  const side = JSON.parse(store.getItem(TRAIL_MARKS_KEY));
  assert.equal(side.at, state.life.bornAt);
  assert.deepEqual(side.marks, { sword: 2, abyss: 1, trial: 0 });
  assert.equal(first.bonus, 6);
  // 第二次加载/同步仍必须保持旧值（侧键已存在也不能把 6 折算回 3）
  const second = trialMarks.syncLifeTrial(state);
  assert.equal(state.life.trial, 6);
  assert.equal(state.life.grants.sword, 2);
  assert.equal(state.life.grants.abyss, 1);
  assert.equal(second.bonus, 6);
  const save = JSON.parse(store.getItem(SAVE_KEY));
  assert.equal(save.life.trial, 6);
  assert.equal(save.life.grants.sword, 2);
  assert.equal(save.life.grants.abyss, 1);
});

ok('B 导出升版带四侧键；导入合并而非覆盖；旧导出仍可导入；槽位/备份带侧键', () => {
  reset();
  const bornAt = 1790000000000;
  const save = { saveVersion: 2, life: { year: 44, span: 80, bornAt, gender: '男', chronicle: [] } };
  store.setItem(SAVE_KEY, JSON.stringify(save));
  store.setItem(CODEX_KEY, JSON.stringify({ v: 2, cats: { people: { shen: 2 } }, seeds: { seedA: 1 } }));
  store.setItem(ACH_KEY, JSON.stringify({
    v: 1, unlocked: { root: 7 }, endings: { stele: 1 }, seeds: { seedA: 1 }, ended: {},
    stats: { lives: 1, totalYears: 80 },
  }));
  store.setItem(RELIC_KEY, JSON.stringify({ from: '导出的前世', keeps: ['x'] }));
  store.setItem(TRAIL_MARKS_KEY, JSON.stringify({ at: bornAt, marks: { sword: 2, abyss: 1, trial: 0 } }));

  const text = exportSaveText(save);
  const obj = JSON.parse(text);
  assert.equal(obj.format, EXPORT_FORMAT);
  assert.equal(obj.exportVersion, EXPORT_VERSION);
  assert.deepEqual(Object.keys(obj.sidecars).sort(), SIDECAR_KEYS.slice().sort());

  // 目标机已有自己的收集：应合并，不能覆盖
  store.setItem(CODEX_KEY, JSON.stringify({ v: 2, cats: { people: { shen: 1 }, recipes: { r_local: 1 } }, seeds: { seedB: 2 } }));
  store.setItem(ACH_KEY, JSON.stringify({
    v: 1, unlocked: { first_year: 9 }, endings: {}, seeds: { seedB: 2 }, ended: {}, stats: { lives: 1, totalYears: 40 },
  }));
  store.setItem(RELIC_KEY, JSON.stringify({ from: '本机的前世' }));
  store.setItem(TRAIL_MARKS_KEY, JSON.stringify({ at: bornAt, marks: { sword: 1, abyss: 3, trial: 1 } }));

  const parsed = parseSaveJSON(text);
  assert.equal(parsed.error, undefined);
  assert.equal(parsed.data.life.year, 44);
  assert.equal(parsed.sidecars[CODEX_KEY].cats.people.shen, 2);
  assert.equal(tryWriteSave(parsed.data).ok, true);
  mergeSidecars(parsed.sidecars, parsed.data);

  const codex = JSON.parse(store.getItem(CODEX_KEY));
  assert.equal(codex.cats.people.shen, 2);
  assert.equal(codex.cats.recipes.r_local, 1);
  assert.equal(codex.seeds.seedA, 1);
  assert.equal(codex.seeds.seedB, 2);
  const ach = JSON.parse(store.getItem(ACH_KEY));
  assert.equal(ach.unlocked.root, 7);
  assert.equal(ach.unlocked.first_year, 9);
  assert.equal(JSON.parse(store.getItem(RELIC_KEY)).from, '本机的前世');
  assert.deepEqual(JSON.parse(store.getItem(TRAIL_MARKS_KEY)).marks, { sword: 2, abyss: 3, trial: 1 });

  const old = parseSaveJSON(JSON.stringify(save));
  assert.equal(old.error, undefined);
  assert.equal(old.data.life.year, 44);
  assert.equal(old.sidecars, undefined);

  writeSlotStore([{ at: 1, label: 'x', data: save, sidecars: collectSidecars() }], 9);
  const slot = readSlotStore(9)[0];
  assert.equal(slot.data.life.year, 44);
  assert.equal(slot.sidecars[CODEX_KEY].cats.recipes.r_local, 1);
  assert.equal(slot.sidecars[ACH_KEY].unlocked.first_year, 9);

  store.setItem(SAVE_KEY, JSON.stringify(save));
  assert.equal(backupCurrentSave('test'), true);
  const bak = listBackups()[0];
  assert.equal(bak.sidecars[CODEX_KEY].cats.recipes.r_local, 1);
  assert.equal(bak.sidecars[ACH_KEY].unlocked.root, 7);
  assert.equal(bak.sidecars[TRAIL_MARKS_KEY].marks.abyss, 3);
});

ok('C worldReady=1 且 folk=[] 不崩；TypeError 等关键错误不被 worldTick 吞成 warn', () => {
  reset();
  const st = { saveVersion: 2, merit: 0, done: {}, spirit: null, sword: null, tribulation: null, life: life.newLife() };
  st.life.year = 60;
  st.life.span = 80;
  st.life.bornAt = 1790000000000;
  st.life.worldReady = 1;
  st.life.folk = [];
  st.life.tickYear = 0;
  st.life.jiaziLog = {};
  st.life.jiaziOffset = 0;
  life.ensure(st);
  assert.doesNotThrow(() => life.initWorld(st));
  assert.ok(st.life.folk.length > 0, '空 folk 应被补齐');
  st.life.tickYear = 0;
  st.life.year = 100;
  assert.doesNotThrow(() => life.worldTick(st));

  const badState = { saveVersion: 2, merit: 0, done: {}, spirit: null, sword: null, tribulation: null, life: life.newLife() };
  badState.life.year = 20;
  badState.life.span = 100;
  badState.life.bornAt = 1790000000100;
  badState.life.worldReady = 1;
  life.ensure(badState);
  const bad = { id: 'f0', gender: '男', name: '甲' };
  Object.defineProperty(bad, 'state', { get() { throw new TypeError('injected folk failure'); } });
  badState.life.folk = [bad];
  badState.life.tickYear = 0;
  badState.life.jiaziLog = {};
  const oldError = console.error;
  let logged = 0;
  console.error = () => { logged += 1; };
  try {
    assert.throws(() => life.worldTick(badState), /injected folk failure/);
  } finally {
    console.error = oldError;
  }
  assert.ok(logged >= 1, '关键错误应留 console.error');
});

console.log(`\n===== ${pass} PASS / ${fail} FAIL =====`);
process.exit(fail ? 1 : 0);
