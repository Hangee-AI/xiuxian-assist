/**
 * W7-F4 · 生成 3 个真实存档样本（碑 / 雷 / 传）
 *
 * 全部走真实 src/life.js + craft.js + codex.js + spirit.js 的抽卡 / 结算 / 渡劫 / 大限函数，
 * 不是手写假 JSON。每个样本都带一份真实的 lingxu.codex.v1 侧键（决定「第 N 世」），
 * 最后用游戏自己的 exportSaveText() 封成 lingxu.save.bundle（exportVersion 2）。
 *
 * 用法：node deliver/W7-F4/gen-samples.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const fromRoot = (p) => import(pathToFileURL(path.join(ROOT, p)).href);
const life = await fromRoot('src/life.js');
const craft = await fromRoot('src/craft.js');
const codex = await fromRoot('src/codex.js');
const { rollSpirit, tribulationRate } = await fromRoot('src/spirit.js');
const { exportSaveText } = await fromRoot('src/save-keys.js');
const { buildShareCardModel } = await fromRoot('src/share-card-model.js');

const OUT = path.join(ROOT, 'docs/review/w7/F4/samples');
fs.mkdirSync(OUT, { recursive: true });

const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
  clear: () => store.clear(),
  key: (i) => [...store.keys()][i] ?? null,
  get length() { return store.size; },
};

const BASE = 20261218;
const SCENES = ['map', 'gate', 'plaza', 'library', 'alchemy', 'sword', 'realm', 'forest'];
const PLACES = ['gate', 'alchemy', 'sword', 'realm'];

const costOf = (o) => {
  const t = o.t || '';
  const m = /[−-]\s*(\d+)\s*年/.exec(t);
  if (m) return Number(m[1]);
  const cn = /([一二两三四五六七八九十]+)\s*年/.exec(t);
  if (cn) {
    const map = { 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 };
    return cn[1].split('').reduce((a, c) => a + (map[c] || 0), 0);
  }
  return 0;
};

const chooseOption = (st, card, opts, route) => {
  if (!opts || !opts.length) return null;
  const by = (needle) => opts.find((o) => (o.t || '').includes(needle));
  const id = card && card.id;
  if (id === 's13_truth') {
    if (route === 'return') return by('地脉') || by('我上去');
    if (route === 'push') return by('换一个人') || by('我上去');
    if (route === 'back') return by('我不去');
    return by('我上去') || opts[0];
  }
  if (id === 's07_stele') return route === 'return' ? (by('拓下来') || opts[0]) : (by('把手收回来') || opts[0]);
  if (id === 's11_book') return route === 'return' ? (by('照他写的路走') || opts[0]) : (by('合上') || opts[0]);
  if (id === 's12_cave') return route === 'return' ? (by('问他') || opts[0]) : (by('退出来') || opts[0]);
  if (id === 's17_well' || id === 'q2_71_lastwatch') {
    if (route === 'well') return by('守下去') || opts[0];
    return opts.find((o) => o.t === '走' || (o.t || '').includes('走开')) || by('下井看看') || by('留给自己') || opts[0];
  }
  if (id === 'q2_73_lastlight') return route === 'lamp' ? (by('送到孤峰下') || opts[0]) : (by('留给自己') || by('给山门') || opts[0]);
  if (id === 's18_last') return route === 'lamp' ? (by('守台老人') || opts[0]) : (by('什么都不留') || opts[0]);
  if (id === 's19_heir' || id === 'q2_72_heir') return route === 'heir' ? (by('写下来') || opts[0]) : (by('说给他听') || by('不说') || opts[0]);
  if (id === 'gate') return route === 'out' ? (by('走出去') || opts[0]) : (by('转身回山') || opts[0]);
  if (route === 'demon') {
    const curK = life.ensure(st).karma || 0;
    let best = opts[0], bestScore = -1e9;
    for (const o of opts) {
      const p = life.previewOption(st, o);
      const dk = p ? (p.karma.max > 0 ? p.karma.max : p.karma.min < 0 ? p.karma.min : 0) : 0;
      let ks = 0;
      if (curK < 6) ks = dk > 0 ? 6 + dk : dk < 0 ? -4 : 0;
      else ks = dk > 0 ? -20 : dk < 0 ? 2 : 0;
      const sc = ks - costOf(o) * 0.5;
      if (sc > bestScore) { bestScore = sc; best = o; }
    }
    return best;
  }
  const isQ = id === 'q';
  let best = opts[0], bs = -1e9;
  for (const o of opts) {
    let k = 0, fav = 0;
    if (!isQ) {
      try {
        const p = life.previewOption(st, o);
        if (p) {
          k = p.karma.max > 0 ? p.karma.max : p.karma.min < 0 ? p.karma.min : 0;
          for (const f of (p.favor || [])) fav += Math.max(0, f.max || 0);
        }
      } catch { /* ignore */ }
    }
    let score = -costOf(o) * 2 - Math.max(0, k) * 8 + Math.min(0, k) * 0.2;
    if (route === 'collector') score += fav * 0.6;
    if (route === 'thunder' && isQ && typeof o.d === 'number') score = -o.d * 10;
    if (score > bs) { bs = score; best = o; }
  }
  return best;
};

const learnRecipes = (st) => {
  for (const p of ['dan', 'fu', 'zhen']) {
    if (!craft.hasPath(st, p)) continue;
    const all = craft.allRecipesFor(st, p).filter((r) => !craft.recipeKnown(st, r));
    all.sort((a, b) => (a.tier || 1) - (b.tier || 1));
    for (const r of all) {
      try { const chk = craft.canLearnRecipe(st, r); if (chk.ok) { craft.learnRecipe(st, r); break; } } catch { /* ignore */ }
    }
  }
};
const craftRound = (st, scene, rnd) => {
  const paths = ['dan', 'fu', 'zhen'].filter((p) => craft.hasPath(st, p));
  if (!paths.length) return;
  for (const p of paths) {
    let known = [];
    try { known = craft.recipesFor(st, p); } catch { /* ignore */ }
    const can = known.find((r) => { try { return craft.canCraft(st, r.id).ok; } catch { return false; } });
    if (can) { try { craft.craft(st, can.id); } catch { /* ignore */ } return; }
  }
  try { if (craft.placeMats(scene).length && rnd() < 0.4) craft.gather(st, scene); } catch { /* ignore */ }
};

const drainStory = (st, route, profile, max = 2) => {
  for (let i = 0; i < max; i += 1) {
    const beat = life.nextBeat(st);
    if (!beat) break;
    const l = life.ensure(st);
    l.story.seen[beat.id] = 1;
    l.evCount += 1; l.lastEv = l.year;
    const opts = (beat.opts || []).filter((o) => !o.cond || (() => { try { return !!o.cond(st); } catch { return false; } })());
    if (!opts.length) continue;
    if (route === 'nameless' && beat.id === 's13_truth') continue;
    profile && profile.seen && profile.seen.add(beat.id);
    const o = chooseOption(st, beat, opts, route);
    if (o) life.applyOption(st, o, beat);
    if (life.isDead(st)) break;
  }
};

const cleanLedgers = (st) => {
  const l = life.ensure(st);
  for (const e of [...(l.ledger || [])]) {
    if (l.year < e.due) continue;
    for (const act of ['settle', 'barter', 'standin', 'life', 'karma']) {
      const r = life.ledgerAct(st, e.id, act);
      if (r && r.ok) break;
    }
  }
};

function runOne({ route, seed, fateId, lifeNo, allowBreak = true }) {
  // 重置 localStorage，先放 codex 侧键（前 N-1 世），让「第 N 世」来自真实百册计数
  store.clear();
  const priorSeeds = {};
  for (let i = 1; i < lifeNo; i += 1) priorSeeds[`sample_prev_${i}`] = 1;
  store.set('lingxu.codex.v1', JSON.stringify({ v: 2, cats: {}, seeds: priorSeeds }));

  let rs = seed >>> 0;
  const rnd = () => { rs = (rs * 1664525 + 1013904223) >>> 0; return rs / 4294967296; };
  const savedRandom = Math.random;
  Math.random = rnd;
  try {
    const st = { merit: 0, done: {}, spirit: rollSpirit(), sword: null, tribulation: null, life: life.newLife() };
    const l = life.ensure(st);
    l.seed = seed >>> 0;
    l.difficulty = (route === 'out' || route === 'well' || route === 'lamp') ? 'easy' : 'normal';
    try { life.initWorld(st); } catch { /* ignore */ }
    // 命格：先摆三张再定，避免 chooseFate 内部再摇一次消耗随机数
    l.fateOffers = ['jiangu', 'fuyuan', 'qingzhong'];
    try { life.fates.chooseFate(st, fateId, { force: true }); } catch (err) { console.warn('chooseFate failed', err); }

    const pushStory = (card) => {
      if (card && card.id && (String(card.id).startsWith('s') || String(card.id).startsWith('q2_'))) {
        profile.seen.add(card.id);
      }
    };
    const profile = { seen: new Set() };
    const takeOption = (card, opts) => {
      if (!opts || !opts.length) return;
      const o = chooseOption(st, card, opts, route);
      if (o) { try { life.applyOption(st, o, card); } catch { /* ignore */ } }
    };
    const actPlace = (scene) => {
      const d = st.done || (st.done = {});
      if (scene === 'gate' && !d.gate) { d.gate = true; life.gainMerit(st, 15); return; }
      if (scene === 'sword' && !d.sword) { life.spend(st, 1); if (!life.isDead(st)) { st.life.bag.sword = 'duanshui'; d.sword = true; life.gainMerit(st, 20); } return; }
      if (scene === 'forest') { life.spend(st, 2); if (!life.isDead(st)) { life.addItem(st, 'herb', 2); d.forest = true; life.gainMerit(st, 12); } return; }
      if (scene === 'alchemy' && !d.alchemy && (st.life.bag.herb || 0) >= 2) {
        life.takeItem(st, 'herb', 2); life.spend(st, 3);
        if (!life.isDead(st)) { life.addItem(st, 'pill', 1); life.notePill(st, '中品'); d.alchemy = true; life.gainMerit(st, 22); }
        return;
      }
      if (scene === 'realm' && !d.realm) { life.spend(st, 5); if (!life.isDead(st)) { life.addItem(st, 'tally', 1); d.realm = true; life.gainMerit(st, 28); } return; }
      if (scene === 'library' && !d.library) { life.spend(st, 3); if (!life.isDead(st)) { st.life.wu += 1; d.library = true; life.gainMerit(st, 10); } return; }
      if (scene === 'library' && PLACES.every((k) => d[k]) && life.daoOf(st) < 150) { life.spend(st, 3); if (!life.isDead(st)) { st.life.wu += 1; life.gainMerit(st, 10); } return; }
    };
    const nextScene = () => {
      const d = st.done || {};
      if (!d.gate) return 'gate';
      if (!d.forest && !d.alchemy) return (step % 2 ? 'forest' : 'alchemy');
      if (!d.sword) return 'sword';
      if (!d.realm) return 'realm';
      if (life.daoOf(st) < 150) return 'library';
      return SCENES[step % SCENES.length];
    };
    const tryTrib = () => {
      const l2 = life.ensure(st);
      if (st.tribulation) return;
      const doneN = PLACES.filter((k) => st.done[k]).length;
      if (doneN < 4 || life.daoOf(st) < 150) return;
      if (route === 'heir') return;
      drainStory(st, route, profile, 6);
      if (life.isDead(st)) return;
      if (route !== 'thunder' && !l2.flags.pillEaten && (l2.bag.pill || 0) > 0) {
        life.takeItem(st, 'pill', 1);
        l2.flags.pillEaten = 1;
        l2.flags.pillUsed = l2.pillGrade || '中品';
      }
      l2.flags.tribStarted = 1;
      const qs = life.questions(st);
      let bonus = 0;
      for (const q of qs) {
        const oo = chooseOption(st, { id: 'q' }, q.opts, route);
        if (oo) bonus += Math.max(0, oo.d || 0);
        if (oo && oo.karma) life.karma(st, oo.karma);
        if (oo && oo.years) life.spend(st, oo.years);
        if (life.isDead(st)) return;
      }
      const base = tribulationRate(st.spirit, st.merit);
      const rate = life.tribChance(st, base, bonus + craft.tribBonus(st));
      let ok = rnd() < rate;
      let retried = false;
      if (!ok && route !== 'thunder' && !l2.flags.tribRetryUsed && life.yearsLeft(st) >= 20) {
        l2.flags.tribRetryUsed = 1; retried = true;
        life.spend(st, 12, true);
        l2.wu = Math.max(0, l2.wu - 1);
        life.gainMerit(st, -40);
        if (life.isDead(st)) { st.tribulation = { ok: false, rate, retried }; return; }
        const rate2 = life.tribChance(st, tribulationRate(st.spirit, st.merit), 0 + craft.tribBonus(st));
        ok = rnd() < rate2;
      }
      st.tribulation = { ok, rate, retried };
    };

    const tryBreak = () => {
      const l2 = life.ensure(st);
      if ((l2.realm || 0) >= 3) return;
      if ((l2.realm || 0) >= 1 && !(l2.dsl && l2.dsl.done >= 1) && life.daoOf(st) >= 80) {
        try { life.dslFinish(st, 1, 3); } catch { /* ignore */ }
      }
      const gate = life.breakGate(st);
      if (gate.ok) life.breakthrough(st, 'steady');
    };

    let step = 0, guard = 0;
    while (!life.isDead(st) && guard++ < 6000) {
      if (allowBreak) { try { tryBreak(); } catch { /* ignore */ } }
      if (life.isDead(st)) break;
      const scene = nextScene();
      actPlace(scene);
      if (life.isDead(st)) break;
      try {
        const pc = craft.drawPathCard(st, scene);
        if (pc) {
          const opts = (pc.opts || []).filter((o) => !o.cond || (() => { try { return !!o.cond(st); } catch { return false; } })());
          if (opts.length) {
            const pick = pc.dark ? (route === 'demon' ? opts[0] : opts[1] || opts[0]) : opts[0];
            life.applyOption(st, pick, pc);
          }
        }
      } catch { /* ignore */ }
      if (life.isDead(st)) break;
      drainStory(st, route, profile, 2);
      try {
        const call = life.mindSceneCall(st, scene);
        if (call) {
          if (call.kind === 'offer' && route !== 'out' && (route === 'collector' || rnd() < 0.55)) life.mindOffer(st, call.id);
          else if (call.kind === 'ready') { const mr = life.mindFinish(st, call.id); if (mr && mr.ok) { try { codex.record(st, 'minds', call.id); } catch { /* ignore */ } } }
        }
        for (const m of [...(life.ensure(st).mind || [])]) {
          if (life.mindReady(st, m)) {
            const mr = life.mindFinish(st, m.id);
            if (mr && mr.ok) { try { codex.record(st, 'minds', m.id); } catch { /* ignore */ } }
          }
        }
      } catch { /* ignore */ }
      try { learnRecipes(st); } catch { /* ignore */ }
      try { craftRound(st, scene, rnd); } catch { /* ignore */ }
      if ((route === 'collector' || route === 'out') && rnd() < 0.5) {
        try { life.resolveAction(st, 'visit', 'visit'); } catch { /* ignore */ }
      }
      try { codex.observe(st); } catch { /* ignore */ }
      try { tryTrib(); } catch { /* ignore */ }
      if (life.isDead(st)) break;
      let card = null;
      try { card = life.drawEvent(st, scene); } catch { /* ignore */ }
      if (card) {
        pushStory(card);
        const opts = (card.opts || []).filter((o) => !o.cond || (() => { try { return !!o.cond(st); } catch { return false; } })());
        if (route === 'nameless' && card.id === 's13_truth') { /* Esc 跳过 */ }
        else takeOption(card, opts);
      }
      if (!life.isDead(st)) {
        let side = null;
        try { side = life.drawSideEvent(st, scene); } catch { /* ignore */ }
        if (side) {
          pushStory(side);
          const opts = (side.opts || []).filter((o) => !o.cond || (() => { try { return !!o.cond(st); } catch { return false; } })());
          takeOption(side, opts);
        }
      }
      if (!life.isDead(st)) {
        if (['stele', 'return', 'push', 'back', 'well', 'lamp', 'heir', 'out', 'demon', 'casual', 'collector'].includes(route)) cleanLedgers(st);
      }
      if (!life.isDead(st)) life.spend(st, 1);
      if (!life.isDead(st)) life.gainMerit(st, 1);
      if (life.ensure(st).year >= 5000) break;
      step += 1;
    }
    codex.finishLife(st);
    const death = life.settleDeath(st);
    life.ensure(st);
    return { st, death };
  } finally {
    Math.random = savedRandom;
  }
}

const TARGETS = [
  { key: 'stele', route: 'stele', fate: 'jiangu', lifeNo: 3, runHint: 1, label: '碑' },
  { key: 'thunder', route: 'thunder', fate: 'fuyuan', lifeNo: 7, runHint: 32, label: '雷' },
  { key: 'heir', route: 'heir', fate: 'qingzhong', lifeNo: 12, runHint: 27, label: '传', allowBreak: false },
];

const index = [];
for (let ti = 0; ti < TARGETS.length; ti += 1) {
  const t = TARGETS[ti];
  let found = null;
  const tryRuns = [t.runHint, ...Array.from({ length: 40 }, (_, i) => i).filter((i) => i !== t.runHint)];
  for (const run of tryRuns) {
    const seed = ((BASE + run * 2654435761) >>> 0) || (run + 1);
    const r = runOne({ route: t.route, seed, fateId: t.fate, lifeNo: t.lifeNo, allowBreak: t.allowBreak !== false });
    if (r.death && r.death.key === t.key) {
      found = { ...r, run, seed };
      break;
    }
  }
  if (!found) throw new Error(`没有找到 ${t.key} 结局的样本`);
  const { st, death, run, seed } = found;
  const model = buildShareCardModel(st);
  const bundle = exportSaveText(st);
  const fname = `sample-0${ti + 1}-${t.key}.json`;
  const fpath = path.join(OUT, fname);
  fs.writeFileSync(fpath, bundle);
  const buf = fs.readFileSync(fpath);
  const meta = {
    id: `sample-0${ti + 1}`,
    file: fname,
    label: t.label,
    ending: { key: death.key, title: death.title, verdict: death.verdict || '' },
    route: t.route,
    runIndex: run,
    seed,
    lifeNo: model.lifeNo,
    age: model.age,
    realm: model.realm,
    fate: model.fate,
    ledger: model.ledger,
    memorable: model.memorable,
    bytes: buf.length,
    sha256: crypto.createHash('sha256').update(buf).digest('hex'),
  };
  index.push(meta);
  console.log(`OK ${fname}: 第${meta.lifeNo}世 ${meta.age}岁 ${meta.realm} 命格=${meta.fate} 结局=${meta.ending.title} 账=${meta.ledger.total} 卡=${meta.memorable?.title || '—'} bytes=${meta.bytes}`);
}
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify({ generatedBy: 'deliver/W7-F4/gen-samples.mjs', baseSeed: BASE, samples: index }, null, 2) + '\n');
console.log('samples index written');
