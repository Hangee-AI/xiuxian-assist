#!/usr/bin/env node
/* R-27 B-02 · 三型 seed 实录（均衡 / 偏科 / 随缘）各 1 世到 60+ 或大限。
 * 用法：node scripts/r27-b02-seeds.mjs [--out path]
 * 说明：固定随机种子 + 固定选法，跑真实 life.js 的 drawEvent/applyOption/spend/breakGate/breakthrough；
 *       记录触发卡数、回响链、心事、账本、结局、空窗年份、首次因果/心事/破境时点与 H-01 命中。
 */
import fs from 'node:fs';
import path from 'node:path';
import * as life from '../src/life.js';

const args = process.argv.slice(2);
const outArg = args.indexOf('--out');
const OUT = outArg >= 0 ? args[outArg + 1] : 'docs/review/rc7-qa/b02-seeds.json';

function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const PROFILES = [
  { id: 'balanced', name: '均衡', seed: 270201, pick: (opts, st, card, turn) => opts[(turn + (card.id.length || 0)) % opts.length] },
  { id: 'focused', name: '偏科', seed: 270202, pick: (opts) => opts[0] },
  { id: 'casual', name: '随缘', seed: 270203, pick: (opts) => opts[Math.floor(Math.random() * opts.length)] },
];

function runOne(profile) {
  const origRandom = Math.random;
  Math.random = mulberry32(profile.seed);
  try {
    const st = { merit: 0, done: {}, spirit: { element: 'fire', purity: 60, gradeKey: 'up', traits: [] }, sword: null, tribulation: null, life: life.newLife() };
    life.ensure(st);
    const l = life.ensure(st);
    l.difficulty = 'normal';
    try { life.initWorld(st); } catch { /* ignore */ }
    const seenIds = [];
    const chainIds = new Set();
    const blankYears = [];
    let blankRun = 0;
    let turn = 0;
    let firstLedgerYear = null;
    let firstMindYear = null;
    let firstBreakYear = null;
    let firstBreakRealm = null;
    let h01 = 0;
    let guard = 0;
    while (!life.isDead(st) && l.year < 400 && guard++ < 600) {
      const y = l.year;
      const scene = ['map', 'plaza', 'forest', 'library'][turn % 4];
      const card = life.drawEvent(st, scene);
      if (card) {
        turn += 1;
        seenIds.push(card.id);
        if (card.id.startsWith('r27_h01_')) h01 += 1;
        if (card.id.startsWith('lg_')) chainIds.add(card.id.replace(/_open$/, '').replace(/_\d+$/, ''));
        const opts = (card.opts || []).filter((o) => !o.cond || (() => { try { return o.cond(st); } catch { return false; } })());
        const opt = profile.pick(opts.length ? opts : (card.opts || []), st, card, turn);
        if (opt) { try { life.applyOption(st, opt, card); } catch { /* 选项 fx 缺前置时跳过 */ } }
      } else {
        blankRun += 1;
      }
      if (blankRun >= 2) blankYears.push(y);
      const curYear = l.year;
      if (firstLedgerYear == null && (l.ledger || []).length) firstLedgerYear = curYear;
      if (firstMindYear == null && ((l.mind || []).length > 1 || Object.keys(l.mindDone || {}).length)) firstMindYear = curYear;
      const gate = life.breakGate(st);
      if (gate && gate.ok) {
        const r = life.breakthrough(st, 'steady');
        if (r && r.ok && firstBreakYear == null) { firstBreakYear = l.year; firstBreakRealm = (life.RANKS[life.realmIndex(st)] || {}).name || '筑基'; }
      }
      if (!life.isDead(st)) life.spend(st, 1);
      if (l.year === y && !life.isDead(st)) l.year += 1; // 防某些选项不走年
    }
    const led = l.ledger || [];
    const chains = new Set(led.map((x) => x.chain).filter(Boolean));
    return {
      profile: profile.name, seed: profile.seed,
      finalYear: l.year, age: l.year, realm: (life.RANKS[life.realmIndex(st)] || {}).name || '练气', realmIdx: life.realmIndex(st), dao: life.daoOf(st), lingshi: l.lingshi || 0,
      cards: seenIds.length, uniqueCards: new Set(seenIds).size, h01,
      ledgerRows: led.length, chains: chains.size, chainIds: [...chainIds].slice(0, 20),
      mindsHeld: (l.mind || []).length, mindsDone: Object.keys(l.mindDone || {}).length,
      blankYears, blankYearCount: blankYears.length,
      firstLedgerYear, firstMindYear, firstBreakYear, firstBreakRealm,
      endReason: life.isDead(st) ? '大限/身死' : 'guard',
      ending: st.ending || st.endingKind || (l.ending && l.ending.kind) || null,
    };
  } finally { Math.random = origRandom; }
}

const rows = PROFILES.map(runOne);
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify({ generated_at: new Date().toISOString(), note: 'R-27 B-02 三型 seed 实录（固定种子，真实 life.js 抽卡/选项/破境/年轮；未走渡劫台，因此多为单次破境）', rows }, null, 2));
console.log('== R-27 B-02 三型 seed 实录 ==');
for (const r of rows) console.log(`${r.profile} seed=${r.seed} 到 ${r.age} 岁 ${r.endReason} · 卡 ${r.cards}（唯一 ${r.uniqueCards}）· H-01 ${r.h01} · 账本 ${r.ledgerRows} 行/${r.chains} 链 · 心事 ${r.mindsHeld}（成 ${r.mindsDone}）· 空窗年 ${r.blankYearCount} · 首因果 ${r.firstLedgerYear} / 首心事 ${r.firstMindYear} / 首破境 ${r.firstBreakYear ?? '未破'}（${r.firstBreakRealm || '—'}）`);
console.log(`写入 ${OUT}`);
