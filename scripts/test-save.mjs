/* K-05 存档健壮性破坏性测试（Node，无 DOM）
 * 运行：node scripts/test-save.mjs
 * 覆盖：坏 JSON / 缺字段 / 配额满 / 跨版本 / 导出后再导入 / 自动备份上限 / 坏档恢复 / 槽位清洗
 */
import assert from 'node:assert/strict';

class MemStorage {
  constructor(limit = 5 * 1024 * 1024) {
    this.limit = limit;
    this.map = new Map();
  }
  get length() { return this.map.size; }
  key(i) { return [...this.map.keys()][i] ?? null; }
  getItem(k) { return this.map.has(k) ? this.map.get(k) : null; }
  setItem(k, v) {
    const val = String(v);
    let total = 0;
    for (const [kk, vv] of this.map) if (kk !== k) total += kk.length + vv.length;
    total += String(k).length + val.length;
    if (total > this.limit) {
      const err = new Error('QuotaExceededError');
      err.name = 'QuotaExceededError';
      throw err;
    }
    this.map.set(String(k), val);
  }
  removeItem(k) { this.map.delete(String(k)); }
  clear() { this.map.clear(); }
}

const store = new MemStorage();
globalThis.localStorage = store;

const S = await import('../src/save-keys.js');
const {
  SAVE_KEY, SLOTS_KEY, BACKUP_KEY, CORRUPT_KEY, SAVE_VERSION, BACKUP_MAX,
  migrateSave, isValidSave, parseSaveJSON, exportSaveText, tryWriteSave,
  backupCurrentSave, listBackups, removeBackup, recoverSaveIfNeeded,
  readCorrupt, clearCorrupt, readSlotStore, writeSlotStore, flushSaveFromDisk,
} = S;

let pass = 0; let fail = 0;
function ok(name, fn) {
  try { fn(); pass += 1; console.log('PASS', name); }
  catch (e) { fail += 1; console.log('FAIL', name, '·', e.message); }
}
function reset(limit) {
  store.clear();
  store.limit = limit || 5 * 1024 * 1024;
}
function saveOf(year, extra = {}) {
  return { saveVersion: SAVE_VERSION, life: { year, span: 80, chronicle: [], gender: '男' }, ...extra };
}

ok('A1 坏数据 migrateSave 返回 null', () => {
  assert.equal(migrateSave(null), null);
  assert.equal(migrateSave('x'), null);
  assert.equal(migrateSave([]), null);
});

ok('A2 跨版本：v1 升到 v2，v99 保留', () => {
  const a = migrateSave({ saveVersion: 1, life: { year: 20 } });
  assert.equal(a.saveVersion, SAVE_VERSION);
  const b = migrateSave({ saveVersion: 99, life: { year: 20 } });
  assert.equal(b.saveVersion, 99);
  assert.equal(b.life.year, 20);
});

ok('A3 缺 life 但有 spirit 仍算可读；life 不是对象则拒绝', () => {
  assert.equal(isValidSave({ spirit: { purity: 5 } }), true);
  assert.equal(isValidSave({ life: [] }), false);
  assert.equal(isValidSave({ life: null }), false);
  assert.equal(isValidSave({ foo: 1 }), false);
});

ok('A4 导入 JSON：BOM/坏 JSON/缺字段', () => {
  assert.match(parseSaveJSON('not json').error, /JSON/);
  assert.match(parseSaveJSON('{}').error, /life|灵根/);
  const r = parseSaveJSON('\uFEFF' + JSON.stringify(saveOf(18)));
  assert.equal(r.error, undefined);
  assert.equal(r.data.life.year, 18);
});

ok('A5 自动备份上限 3 份，新的在前', () => {
  reset();
  for (let y = 16; y <= 24; y += 1) {
    localStorage.setItem(SAVE_KEY, JSON.stringify(saveOf(y)));
    backupCurrentSave('test');
  }
  const list = listBackups();
  assert.equal(list.length, BACKUP_MAX);
  assert.equal(list[0].year, 24);
  assert.equal(list[2].year, 22);
});

ok('A6 坏主档 + 有效备份：自动恢复、留底、未知字段不丢', () => {
  reset();
  localStorage.setItem(SAVE_KEY, JSON.stringify(saveOf(30, { unknown: { keep: 1 } })));
  backupCurrentSave('test');
  localStorage.setItem(SAVE_KEY, '{坏掉的 JSON');
  const rec = recoverSaveIfNeeded();
  assert.equal(rec.status, 'recovered');
  assert.equal(rec.from, 'backup');
  const back = JSON.parse(localStorage.getItem(SAVE_KEY));
  assert.equal(back.life.year, 30);
  assert.equal(back.unknown.keep, 1);
  assert.equal(readCorrupt().raw, '{坏掉的 JSON');
});

ok('A7 没有备份时从槽位恢复', () => {
  reset();
  localStorage.setItem(SLOTS_KEY, JSON.stringify([
    { at: Date.now(), label: '第 22 年', data: saveOf(22) },
  ]));
  localStorage.setItem(SAVE_KEY, '{bad');
  const rec = recoverSaveIfNeeded();
  assert.equal(rec.status, 'recovered');
  assert.equal(rec.from, 'slot');
  assert.equal(JSON.parse(localStorage.getItem(SAVE_KEY)).life.year, 22);
});

ok('A8 坏档且无可恢复：主键移除、留底、返回 corrupt', () => {
  reset();
  localStorage.setItem(SAVE_KEY, 'not-json');
  const rec = recoverSaveIfNeeded();
  assert.equal(rec.status, 'corrupt');
  assert.equal(localStorage.getItem(SAVE_KEY), null);
  assert.equal(readCorrupt().raw, 'not-json');
});

ok('A9 配额满：先清自动备份再写主档', () => {
  reset(1200);
  localStorage.setItem(SAVE_KEY, JSON.stringify(saveOf(30)));
  for (let i = 0; i < 3; i += 1) {
    localStorage.setItem(SAVE_KEY, JSON.stringify(saveOf(30 + i)));
    backupCurrentSave('test');
  }
  const big = saveOf(40, { pad: 'x'.repeat(900) });
  const r = tryWriteSave(big);
  assert.equal(r.ok, true);
  assert.equal(listBackups().length, 0);
  assert.equal(JSON.parse(localStorage.getItem(SAVE_KEY)).life.year, 40);
});

ok('A10 配额仍不够：返回失败，旧主档不被破坏', () => {
  reset(700);
  const old = JSON.stringify(saveOf(30));
  localStorage.setItem(SAVE_KEY, old);
  const huge = saveOf(40, { pad: 'x'.repeat(2000) });
  const r = tryWriteSave(huge);
  assert.equal(r.ok, false);
  assert.equal(localStorage.getItem(SAVE_KEY), old);
});

ok('A11 导出后再导入：年岁与未知字段保留', () => {
  reset();
  const src = saveOf(27, { unknown: { a: 1 }, spirit: { purity: 6, rootName: '火' } });
  localStorage.setItem(SAVE_KEY, JSON.stringify(src));
  const text = exportSaveText(JSON.parse(localStorage.getItem(SAVE_KEY)));
  const parsed = parseSaveJSON(text);
  assert.equal(parsed.error, undefined);
  const r = tryWriteSave(parsed.data);
  assert.equal(r.ok, true);
  const back = JSON.parse(localStorage.getItem(SAVE_KEY));
  assert.equal(back.life.year, 27);
  assert.deepEqual(back.unknown, { a: 1 });
  assert.equal(back.spirit.rootName, '火');
});

ok('A12 外部写入同步：flushSaveFromDisk 只补版本，不吞外部数据', () => {
  reset();
  localStorage.setItem(SAVE_KEY, JSON.stringify({ saveVersion: 1, life: { year: 33, mark: '外部写入' } }));
  flushSaveFromDisk();
  const back = JSON.parse(localStorage.getItem(SAVE_KEY));
  assert.equal(back.saveVersion, SAVE_VERSION);
  assert.equal(back.life.year, 33);
  assert.equal(back.life.mark, '外部写入');
});

ok('A13 槽位清洗：最多 9 个，坏项变空，合法项保留', () => {
  reset();
  const arr = Array.from({ length: 15 }, (_, i) => (i === 0
    ? { at: 1, label: '第 16 年', data: saveOf(16) }
    : i === 1 ? { at: 2, label: '坏', data: { life: [] } } : null));
  localStorage.setItem(SLOTS_KEY, JSON.stringify(arr));
  const slots = readSlotStore(9);
  assert.equal(slots.length, 9);
  assert.equal(slots[0].data.life.year, 16);
  assert.equal(slots[1], null);
  assert.equal(writeSlotStore(slots, 9), true);
});

ok('A14 单份存档超过备份上限时只留 1 份，不无限长', () => {
  reset();
  const huge = saveOf(50, { pad: 'x'.repeat(210000) });
  localStorage.setItem(SAVE_KEY, JSON.stringify(huge));
  backupCurrentSave('test');
  localStorage.setItem(SAVE_KEY, JSON.stringify(saveOf(51, { pad: 'x'.repeat(210000) })));
  backupCurrentSave('test');
  const list = listBackups();
  assert.equal(list.length, 1);
  assert.ok(list[0].raw.length <= 210000 + 200);
});

ok('A15 损坏留底可清掉；备份可单删', () => {
  reset();
  localStorage.setItem(SAVE_KEY, JSON.stringify(saveOf(30)));
  backupCurrentSave('test');
  assert.equal(listBackups().length, 1);
  removeBackup(0);
  assert.equal(listBackups().length, 0);
  localStorage.setItem(SAVE_KEY, '{bad');
  recoverSaveIfNeeded();
  assert.ok(readCorrupt());
  clearCorrupt();
  assert.equal(readCorrupt(), null);
});

console.log(`\n===== ${pass} PASS / ${fail} FAIL =====`);
process.exit(fail ? 1 : 0);
