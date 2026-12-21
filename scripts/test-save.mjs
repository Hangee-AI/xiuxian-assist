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
  CODEX_KEY, ACH_KEY, RELIC_KEY, TRAIL_MARKS_KEY, SETTINGS_KEY,
  migrateSave, isValidSave, parseSaveJSON, exportSaveText, tryWriteSave,
  backupCurrentSave, listBackups, removeBackup, recoverSaveIfNeeded,
  readCorrupt, clearCorrupt, readSlotStore, writeSlotStore, flushSaveFromDisk, readSave,
} = S;

/* W8-A3：1.0.0 存档兼容与迁移终验（旧档 → 1.0.0 读取） */
const life = await import('../src/life.js');
const codex = await import('../src/codex.js');
const achievements = await import('../src/achievements.js');
const settings = await import('../src/settings.js');
const saves = await import('../src/saves.js');
const yujian = await import('../src/yujian-bridge.js');
const petal = await import('../src/petal/schema.js');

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

/* ==================================================================
 * W8-A3 · 0.3.1 / 0.4.0 / 1.0-rc1 / 1.0-rc2 旧档 → 1.0.0 读取迁移终验
 * 覆盖：命簿 / 账本 / 心事 / 图鉴 / 成就 / 多档 / 云游 / 后山 / 风回原 / 剑狱 / 设置
 * ================================================================== */

function legacyFixture(ver) {
  const now = Date.now();
  const bornAt = now - 120000;
  const l = {
    year: 34, span: 80, gender: '男', bornAt, seed: `legacy-${ver}`,
    wu: 12, karma: 0,
    chronicle: [{ year: 18, kind: 'deed', text: '上山' }],
    ledger: [{ id: `old_debt_${ver}`, kind: 'debt', who: '周砚', amount: 3, due: 34, opened: 30 }],
    ledgerDone: { old_done: { year: 22 } },
    mind: [{ id: 'm_old', at: 24 }],
    mindDone: { m_old: 30 }, mindCount: { m_old: 1 }, keepsakes: { m_old: '旧玉' },
    swordEcho: 2,
    flags: { legacyFlag: 1 },
    story: { seen: { s01_gate: 1 }, flags: { resolve: 'up' } },
    fate: { id: 'f1', act: 1, path: ['a'], at: 20, nextAt: 25 },
    way: 'sword', origin: 'herbalist',
  };
  if (ver !== '0.3.1') {
    l.shijing = {
      runs: 2, cleared: 1, tokens: 3, lamps: 1, demons: 0, swords: 0, arrays: 0,
      extras: 1, best: 2, lastAt: now - 500,
      history: [{ year: 30, tokens: 3, lamps: 1, years: 2, merit: 5, lingshi: 10 }],
      run: null,
    };
  }
  if (ver === '1.0-rc1' || ver === '1.0-rc2') {
    l.dungeon = { runs: 1, deepest: 2, cleared: false, lastAt: now - 2000, echoes: ['dungeon_1'] };
  }
  const saveVersion = ver === '0.3.1' ? 1 : 2;
  const save = {
    saveVersion, merit: 12, done: {}, spirit: { purity: 6, rootName: '金', name: '金', grade: '上品', root: '金' },
    sword: null, tribulation: null, life: l, unknownKeep: { legacy: ver },
  };
  return {
    save,
    side: {
      [CODEX_KEY]: { v: ver === '0.3.1' ? 1 : 2, cats: { endings: { stele: 1 } }, seeds: { [l.seed]: 1 }, totalYears: 50 },
      [ACH_KEY]: { v: 1, unlocked: { root: 1700000000000 }, endings: { stele: 1 }, seeds: { [l.seed]: 34 }, ended: { [l.seed]: { year: 34, ending: 'stele' } }, stats: { deaths: 1, finished: 1, totalYears: 34, bestYear: 34, bestRank: 2 } },
      [RELIC_KEY]: { keeps: ['旧玉'], party: [] },
      [TRAIL_MARKS_KEY]: { at: bornAt, marks: { sword: 2, abyss: 1, trial: 1 } },
      [SLOTS_KEY]: JSON.stringify([
        { at: now - 10000, label: '旧档一', data: { saveVersion, merit: 5, life: { year: 20, span: 80, chronicle: [] } } },
        { at: now - 20000, label: '旧档二', data: { saveVersion: 1, spirit: { purity: 3 }, life: { year: 17, span: 80 } } },
        null,
      ]),
      [SETTINGS_KEY]: JSON.stringify({ sound: false, bgm: true, volume: 60, musicVolume: 40, textScale: 'small', highContrast: false, reduceMotion: true, quality: 'low', difficulty: 'hard', flash: false, keymap: { confirm: 'Enter' }, digits: null, userExtra: 'keep' }),
      [yujian.YUJIAN_KEY]: JSON.stringify({ v: 1, seen: { gate_arch: true, giant_sword: true }, cgShown: true, routes: ['gate'], best: { gate: 120 }, landing: { id: 'yj-legacy', at: now - 3000, seen: ['gate_arch', 'giant_sword'], routes: ['gate'], broken: 1, duel: [] }, claimed: '', claimedSeen: {}, duelSeen: {}, trips: 2 }),
      'lingxu.backhill.npc.v1': JSON.stringify(['aheng']),
      'lingxu.backhill.trial.v1': JSON.stringify({ bestTime: 123, bestRank: '甲', bestSeals: 3, clears: 1, runs: 2 }),
      'lingxu.backhill.diff.v1': '2',
      'lingxu.dungeon.last.v1': JSON.stringify({ at: now - 1000, stage: 3, victory: true }),
      [petal.SAVE_KEY]: JSON.stringify({ best: 12, bestPetals: 5, totalPetals: 20, eggs: ['cliff', 'lamp'], news: ['cliff'], realms: ['peak', 'gate'], runs: 3, lastAt: now - 4000, trial: { bestTime: 55, bestRank: '乙', bestSeals: 2, clears: 1, runs: 2 } }),
    },
  };
}

for (const ver of ['0.3.1', '0.4.0', '1.0-rc1', '1.0-rc2']) {
  ok(`B-${ver} 命簿 / 账本 / 心事 / 后山 / 剑狱 / 设置 旧档迁移`, () => {
    reset();
    const { save, side } = legacyFixture(ver);
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    for (const [k, v] of Object.entries(side)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));

    // 命簿：版本升到 SAVE_VERSION，未知字段保留
    const migrated = readSave();
    assert.equal(migrated.saveVersion, SAVE_VERSION);
    assert.equal(migrated.life.year, 34);
    assert.deepEqual(migrated.unknownKeep, { legacy: ver });

    // life.ensure 补全旧档缺字段，合法数据一字不动
    const state = { saveVersion: SAVE_VERSION, ...migrated };
    life.ensure(state);
    const l = state.life;
    assert.equal(l.year, 34);
    assert.equal(l.ledger.length, 1);
    assert.equal(l.ledger[0].id, `old_debt_${ver}`);
    assert.equal(l.ledger[0].amount, 3);
    assert.equal(l.ledger[0].due, 34);
    assert.equal(l.ledger[0].stage, 0);
    assert.equal(l.ledger[0].shown, -99);
    assert.equal(l.ledger[0].scene, 'any');
    assert.equal(l.ledger[0].chain, `old_debt_${ver}`);
    assert.equal(l.ledgerDone.old_done.year, 22);
    assert.equal(l.mindDone.m_old, 30);
    assert.equal(l.keepsakes.m_old, '旧玉');
    assert.equal(l.flags.legacyFlag, 1);
    assert.equal(l.story.flags.resolve, 'up');
    assert.equal(l.shijing.runs, ver === '0.3.1' ? 0 : 2);
    assert.equal(l.way, 'sword');

    // 剑狱：旧档/新档都能回山结算（lingxu.dungeon.last.v1）
    const dungeonBefore = l.dungeon.runs;
    const synced = life.syncDungeon(state);
    assert.ok(synced, 'syncDungeon 应处理遗留回山记录');
    assert.equal(state.life.dungeon.runs, dungeonBefore + 1);
    assert.equal(state.life.dungeon.deepest, 3);

    // 设置：老 textScale small 折算 standard，未知字段保留
    const st = settings.readSettings();
    assert.equal(st.textScale, 'standard');
    assert.equal(st.volume, 60);
    assert.equal(st.difficulty, 'hard');
    assert.equal(st.reduceMotion, true);
    assert.equal(st.flash, false);
    assert.equal(st.sound, false);
    assert.equal(st.userExtra, 'keep');
  });

  ok(`B-${ver} 图鉴 / 成就 / 多档 / 云游 / 风回原 / 后山侧键 旧档读取`, () => {
    reset();
    const { save, side } = legacyFixture(ver);
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    for (const [k, v] of Object.entries(side)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));

    // 图鉴：旧 v1 档按现行口径统计，老条目仍在
    const ct = codex.totals();
    assert.ok(ct.got >= 1, '图鉴旧档应至少保留 stele 1 条');
    assert.ok(ct.all >= 244);

    // 成就：旧档已解锁条目保留；跨世统计可读
    const ach = achievements.summary();
    assert.ok(ach.got >= 1);
    assert.equal(ach.stats.totalYears, 34);
    assert.equal(ach.endings, 1);

    // 多档：旧槽位清洗/迁移后仍可读，spirit-only 旧档也合法
    const slots = saves.readVisibleSlots();
    assert.equal(slots.length, 3);
    assert.ok(slots[0] && slots[0].data.saveVersion === SAVE_VERSION);
    assert.ok(slots[1] && slots[1].data.spirit.purity === 3);
    assert.equal(slots[2], null);
    assert.match(saves.slotLabel(slots[0].data), /第 20 年/);
    const loaded = saves.loadSlot(0, { ensure: life.ensure });
    assert.equal(loaded.ok, true);
    assert.equal(loaded.data.life.year, 20);
    const afterLoad = readSave();
    assert.equal(afterLoad.life.year, 20);
    assert.equal(afterLoad.saveVersion, SAVE_VERSION);

    // 云游：旧档进度保留、落地奖励可领
    const yj = yujian.readYujianSave();
    assert.equal(yj.seen.gate_arch, true);
    assert.equal(yj.trips, 2);
    const prog = yujian.yujianProgress(yj);
    assert.equal(prog.seenCount, 2);
    assert.equal(prog.routeCount, 1);
    assert.equal(prog.pending, true);
    const claim = yujian.computeYujianClaim(yj);
    assert.ok(claim && claim.lingshi === 4 && claim.merit === 2);

    // 风回原：invalid id 被过滤但合法进度与最好成绩保留
    const pt = petal.readSave();
    assert.equal(pt.best, 12);
    assert.equal(pt.runs, 3);
    assert.deepEqual(pt.eggs, ['cliff', 'lamp']);
    assert.deepEqual(pt.realms, ['peak', 'gate']);
    assert.equal(pt.trial.bestTime, 55);

    // 后山侧键：npc/trial/diff 原样可读
    assert.deepEqual(JSON.parse(localStorage.getItem('lingxu.backhill.npc.v1')), ['aheng']);
    assert.equal(JSON.parse(localStorage.getItem('lingxu.backhill.trial.v1')).bestTime, 123);
    assert.equal(localStorage.getItem('lingxu.backhill.diff.v1'), '2');
  });

  ok(`B-${ver} 导出/导入封套：主档 + 侧键完整带走`, () => {
    reset();
    const { save, side } = legacyFixture(ver);
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    for (const [k, v] of Object.entries(side)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
    const data = readSave();
    const text = exportSaveText(data);
    const parsed = parseSaveJSON(text);
    assert.equal(parsed.error, undefined);
    assert.equal(parsed.data.saveVersion, SAVE_VERSION);
    assert.equal(parsed.data.life.year, 34);
    assert.ok(parsed.sidecars[CODEX_KEY] && parsed.sidecars[CODEX_KEY].cats.endings.stele === 1);
    assert.ok(parsed.sidecars[ACH_KEY] && parsed.sidecars[ACH_KEY].unlocked.root);
    assert.deepEqual(parsed.data.unknownKeep, { legacy: ver });
  });
}

ok('B-损坏档 安全降级：主档损坏逐级恢复/留底，各侧键坏值不崩', () => {
  reset();
  localStorage.setItem(SAVE_KEY, '{坏掉的 JSON');
  localStorage.setItem(CODEX_KEY, 'not json');
  localStorage.setItem(ACH_KEY, '{"v":1,"unlocked":null}');
  localStorage.setItem(SETTINGS_KEY, '{bad');
  localStorage.setItem(yujian.YUJIAN_KEY, 'bad');
  localStorage.setItem(petal.SAVE_KEY, '{bad');
  localStorage.setItem(SLOTS_KEY, 'not array');
  const rec = recoverSaveIfNeeded();
  assert.equal(rec.status, 'corrupt');
  assert.equal(localStorage.getItem(SAVE_KEY), null);
  assert.equal(readCorrupt().raw, '{坏掉的 JSON');
  assert.equal(readSave(), null);
  const ct = codex.totals();
  assert.equal(ct.got, 0);
  assert.equal(achievements.summary().got, 0);
  const st = settings.readSettings();
  assert.equal(st.textScale, 'standard');
  const yj = yujian.readYujianSave();
  assert.equal(yj.trips, 0);
  const pt = petal.readSave();
  assert.equal(pt.best, 0);
  assert.equal(saves.readVisibleSlots().length, 3);
  assert.ok(saves.readVisibleSlots().every((x) => x === null));
});

ok('B-未来版本档 安全降级：不降级版本、不丢字段、可读可用', () => {
  reset();
  const future = {
    saveVersion: 99,
    merit: 7,
    futureTop: { keep: 1 },
    life: { year: 44, span: 80, gender: '女', futureField: { x: 1 }, chronicle: [{ year: 20, kind: 'deed', text: '未来' }] },
  };
  localStorage.setItem(SAVE_KEY, JSON.stringify(future));
  const migrated = migrateSave(JSON.parse(localStorage.getItem(SAVE_KEY)));
  assert.equal(migrated.saveVersion, 99);
  const read = readSave();
  assert.equal(read.saveVersion, 99);
  assert.equal(read.life.year, 44);
  assert.deepEqual(read.life.futureField, { x: 1 });
  assert.deepEqual(read.futureTop, { keep: 1 });
  const rec = recoverSaveIfNeeded();
  assert.equal(rec.status, 'ok');
  assert.equal(JSON.parse(localStorage.getItem(SAVE_KEY)).saveVersion, 99);
  const state = { ...read };
  life.ensure(state);
  assert.equal(state.life.year, 44);
  assert.deepEqual(state.life.futureField, { x: 1 });
  assert.ok(Array.isArray(state.life.ledger));
  const parsed = parseSaveJSON(JSON.stringify(future));
  assert.equal(parsed.error, undefined);
  assert.equal(parsed.data.saveVersion, 99);
});

console.log(`\n===== ${pass} PASS / ${fail} FAIL =====`);
process.exit(fail ? 1 : 0);
