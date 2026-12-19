/**
 * G-07 · 十二结局 40 世模拟（可复跑）
 *
 * 口径（W7-E2 更新）：
 *   - 状态 / 卡牌 / 选项 / 破境 / 渡劫 / 账本 / 百册全部调用真实 src/*.js 函数；
 *     40 世共用同一份 localStorage（百册跨世累计，如真实游戏）。
 *   - 每世按一份玩家轮廓（碑/账/还/推/回/井/灯/魔/传/无名/雷/出）选择真实卡牌选项；
 *     主线旧事通过 nextBeat（对应 UI 打开渡劫台/出关时的 drainStory）补完。
 *   - 轮廓按十二结局均衡各 2–4 世（40 世），不再让「碑」占 8 世；结局判定本身不改。
 *   - 统一用「逍遥」（easy，寿元 +20）跑：渡劫失败时留得出 20 年再登台一次，
 *     避免多数世在余寿 <20 时白白失去重试而堆成「雷」。
 *   - 门后「出」是跨世百册结局：4 个 out 轮廓按「老档（百册已到门槛）」跑，
 *     用 codex.record 记既有旧册条目补足门槛；修炼用真实年度行动
 *     resolveAction('seclude','copy') + 破境（选当前成算最高的可用方式）走到
 *     化神 + 道行 900 + 心事清空，再走 GATE_CARD「走出去」。
 *   - 谨慎轮廓会在到期前清账（先了结/以物抵/托还/以命抵/背业/缓），
 *     并避开会把账推掉（refused）的选项；「雷」轮廓走业重难渡的选法。
 *   - 种子固定：seed = (BASE + run * 2654435761) >>> 0；同参数复跑同一结果。
 *
 * 用法：node scripts/sim-endings.mjs [--runs=40] [--seed=20261216] [--verbose] [--json=out.json]
 */
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fromRoot = (p) => import(pathToFileURL(path.join(ROOT, p)).href);
const life = await fromRoot('src/life.js');
const craft = await fromRoot('src/craft.js');
const codex = await fromRoot('src/codex.js');
const { rollSpirit, tribulationRate, effects } = await fromRoot('src/spirit.js');

const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k), clear: () => store.clear(),
  key: (i) => [...store.keys()][i] ?? null, get length() { return store.size; },
};

const argv = process.argv.slice(2);
const argOf = (k, d) => {
  const eq = argv.find((a) => a.startsWith(`--${k}=`));
  if (eq) return eq.slice(k.length + 3);
  const i = argv.indexOf(`--${k}`);
  return i >= 0 && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--') ? argv[i + 1] : d;
};
const RUNS = Number(argOf('runs', 40)) || 40;
const BASE = Number(argOf('seed', 20261216)) >>> 0;
const SCENES = ['map', 'gate', 'plaza', 'library', 'alchemy', 'sword', 'realm', 'forest'];
const PLACES = ['gate', 'alchemy', 'sword', 'realm'];

const ROUTES = ['stele', 'stele', 'stele', 'stele', 'bound', 'bound', 'bound', 'return', 'return', 'return', 'return', 'push', 'push', 'push', 'push', 'back', 'back', 'back', 'back', 'well', 'well', 'well', 'well', 'lamp', 'lamp', 'lamp', 'lamp', 'demon', 'demon', 'heir', 'heir', 'heir', 'nameless', 'nameless', 'thunder', 'thunder', 'out', 'out', 'out', 'out']; // 40
const ROUTE = ROUTES.slice(0, RUNS);

const costOf = (o) => {
  const t = o.t || '';
  const m = /[−-]\s*(\d+)\s*年/.exec(t);
  if (m) return Number(m[1]);
  const cn = /([一二两三四五六七八九十]+)\s*年/.exec(t);
  if (cn) {
    const map = { 一:1, 二:2, 两:2, 三:3, 四:4, 五:5, 六:6, 七:7, 八:8, 九:9, 十:10 };
    return cn[1].split('').reduce((a,c)=>a+(map[c]||0),0);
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

  // demon: build karma to ~6 but no further; avoid year cost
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
  // generic: avoid karma / year cost; collector prefers favor
  const isQ = id === 'q';
  const cleanRoute = ['stele', 'return', 'push', 'back', 'well', 'lamp', 'heir', 'out', 'demon', 'collector'].includes(route);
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
      } catch {}
    }
    let score = -costOf(o) * 2 - Math.max(0, k) * 8 + Math.min(0, k) * 0.2;
    if (cleanRoute && /refused/.test(String(o.fx || ''))) score -= 60;
    if (route === 'thunder') score = Math.max(0, k) * 10 - costOf(o) * 0.5;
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
      try { const chk = craft.canLearnRecipe(st, r); if (chk.ok) { craft.learnRecipe(st, r); break; } } catch {}
    }
  }
};
const craftRound = (st, scene, rnd) => {
  const paths = ['dan', 'fu', 'zhen'].filter((p) => craft.hasPath(st, p));
  if (!paths.length) return;
  for (const p of paths) {
    let known = [];
    try { known = craft.recipesFor(st, p); } catch {}
    const can = known.find((r) => { try { return craft.canCraft(st, r.id).ok; } catch { return false; } });
    if (can) { try { craft.craft(st, can.id); } catch {} return; }
  }
  try { if (craft.placeMats(scene).length && rnd() < 0.4) craft.gather(st, scene); } catch {}
};

const drainStory = (st, route, profile, max = 2) => {
  for (let i = 0; i < max; i++) {
    const beat = life.nextBeat(st);
    if (!beat) break;
    const l = life.ensure(st);
    l.story.seen[beat.id] = 1;
    l.evCount += 1; l.lastEv = l.year;
    const opts = (beat.opts || []).filter((o) => !o.cond || (() => { try { return !!o.cond(st); } catch { return false; } })());
    if (!opts.length) continue;
    if (route === 'nameless' && beat.id === 's13_truth') continue; // Esc 跳过，不留 resolve
    profile && profile.seen && profile.seen.add(beat.id);
    const o = chooseOption(st, beat, opts, route);
    if (o) life.applyOption(st, o, beat);
    if (life.isDead(st)) break;
  }
};

const cleanLedgers = (st) => {
  const l = life.ensure(st);
  const flow = life.yearFlowOf ? life.yearFlowOf(st) : 1;
  for (const e of [...(l.ledger || [])]) {
    // 谨慎的玩家会在到期前把账了掉；还没到期的链账先「缓几年」，别让它在最后一岁堵上门
    if (l.year + 1 + flow < e.due) continue;
    for (const act of ['settle', 'barter', 'standin', 'life', 'karma', 'roll']) {
      const r = life.ledgerAct(st, e.id, act);
      if (r && r.ok) break;
    }
  }
};

function oneLife(run) {
  const seed = ((BASE + run * 2654435761) >>> 0) || (run + 1);
  let rs = seed;
  const rnd = () => { rs = (rs * 1664525 + 1013904223) >>> 0; return rs / 4294967296; };
  const saved = Math.random;
  Math.random = rnd;
  const route = ROUTE[run] || 'casual';
  try {
    const st = { merit: 0, done: {}, spirit: rollSpirit(), sword: null, tribulation: null, life: life.newLife() };
    const l = life.ensure(st);
    l.seed = seed;
    l.difficulty = 'easy';
    try { life.initWorld(st); } catch {}
    // 门后「出」是跨世百册结局：老档玩家进场时百册已到门槛（既有旧册条目，用 codex.record 记）
    if (route === 'out') {
      const needRatio = life.gateCodexRatio(st);
      for (const cat of Object.keys(codex.CATS)) {
        if (cat === 'endings') continue;
        for (const it of codex.CATS[cat].items) {
          const t = codex.totals();
          if (t.got / Math.max(1, t.all) >= needRatio) break;
          codex.record(st, cat, it.id);
        }
      }
    }
    let step = 0, guard = 0;
    const storySeen = new Set();
    const profile = { seen: storySeen };
    const pushStory = (card) => { if (card && card.id && (String(card.id).startsWith('s') || String(card.id).startsWith('q2_'))) storySeen.add(card.id); };
    const takeOption = (card, opts, tag) => {
      if (!opts || !opts.length) return;
      const o = chooseOption(st, card, opts, route);
      if (o) { try { life.applyOption(st, o, card); } catch (e) {} }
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
      if (scene === 'library' && PLACES.every((k) => d[k]) && life.daoOf(st) < 150) {
        try { life.resolveAction(st, 'seclude', 'copy', { noDuel: true }); } catch {}
        return;
      }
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
      // 上台前把该说的旧事补完（对应 UI 的 drainStory）
      drainStory(st, route, profile, 6);
      if (life.isDead(st)) return;
      // 台前那颗无名丹（scenes.js 的 eat 按钮）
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
        if (life.isDead(st)) { return; }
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
    const trainCopy = () => {
      const r = life.resolveAction(st, 'seclude', 'copy', { noDuel: true });
      cleanLedgers(st);
      return !!(r && r.ok);
    };
    const doOut = () => {
      const l2 = life.ensure(st);
      // 先走完四处、登台
      if (!st.tribulation) return false;
      if (!st.tribulation.ok) return false;
      const flow = life.yearFlowOf(st);
      if ((l2.realm || 0) < 4) {
        // 金丹前需一次大比
        if (!l2.dsl || !(l2.dsl.done >= 1)) { try { life.dslFinish(st, 1, 3); } catch {} }
        const g = life.breakGate(st);
        if (g.ok) {
          let mode = 'steady';
          try {
            const infos = life.breakTrialOptions(st);
            const avail = infos.filter((x) => x.available);
            if (avail.length) mode = avail.sort((a, b) => b.success - a.success)[0].id;
          } catch {}
          life.breakthrough(st, mode);
          cleanLedgers(st);
          return true;
        }
        const next = life.REALMS[life.realmIndex(st) + 1];
        const reserve = (next ? next.cost : 0) + flow + 2;
        if (g.code === 'dao' && life.yearsLeft(st) > reserve) return trainCopy();
        return false;
      }
      if ((l2.realm || 0) >= 4 && life.daoOf(st) < 900) {
        if (life.yearsLeft(st) > flow + 1) return trainCopy();
        return false;
      }
      return false;
    };
    while (!life.isDead(st) && guard++ < 6000) {
      const routeNow = route;
      if (routeNow === 'out') {
        const acted = doOut();
        if (life.isDead(st)) break;
        if (acted) continue;
        if (!st.tribulation) { /* fall through to place actions */ }
        else if ((life.ensure(st).realm || 0) >= 4 && life.daoOf(st) >= 900) {
          // 图鉴不够时继续过日子/抽卡攒勾连；够了就开门走出去
          if (!life.gateReady(st)) {
            // fall through to normal small life
          } else {
            if (!life.flagOf(st, 'gateOpen')) life.setFlag(st, 'gateOpen');
            const walk = life.GATE_CARD.opts.find((o) => o.t === '走出去');
            life.applyOption(st, walk, life.GATE_CARD);
            break;
          }
        }
      }
      const scene = nextScene();
      actPlace(scene);
      if (life.isDead(st)) break;
      // 师承/邪门机缘卡（scenes fogTo 里的一步）
      try {
        const pc = craft.drawPathCard(st, scene);
        if (pc) {
          const opts = (pc.opts || []).filter((o) => !o.cond || (() => { try { return !!o.cond(st); } catch { return false; } })());
          if (opts.length) {
            // 邪门卡：只有走「魔」的人学；其余人点「走开 / 我不知道」，不占正道师承
            const pick = pc.dark ? (routeNow === 'demon' ? opts[0] : opts[1] || opts[0]) : opts[0];
            life.applyOption(st, pick, pc);
          }
        }
      } catch {}
      if (life.isDead(st)) break;
      // 旧事补完（对应打开渡劫台/出关时的 drainStory）
      drainStory(st, routeNow, profile, 2);
      // 心事：场景里叫住 → 接 / 交差；交差时记百册（与 scenes.js 同口径）
      try {
        const call = life.mindSceneCall(st, scene);
        if (call) {
          if (call.kind === 'offer' && routeNow !== 'out' && (routeNow === 'collector' || rnd() < 0.55)) life.mindOffer(st, call.id);
          else if (call.kind === 'ready') { const mr = life.mindFinish(st, call.id); if (mr && mr.ok) { try { codex.record(st, 'minds', call.id); } catch {} } }
        }
        for (const m of [...(life.ensure(st).mind || [])]) {
          if (life.mindReady(st, m)) {
            const mr = life.mindFinish(st, m.id);
            if (mr && mr.ok) { try { codex.record(st, 'minds', m.id); } catch {} }
          }
        }
      } catch {}
      // 三途：抄方子 / 采料 / 开炉（与 scenes.js 的日常一致），百册方术由 craft.js 记账
      try { learnRecipes(st); } catch {}
      try { craftRound(st, scene, rnd); } catch {}
      // 访友：把认识的人关系走下去（年度行动的真实入口）
      if ((routeNow === 'collector' || routeNow === 'out') && rnd() < 0.5) {
        try { life.resolveAction(st, 'visit', 'visit'); } catch {}
      }
      try { codex.observe(st); } catch {}
      if (routeNow === 'out' && (life.ensure(st).realm || 0) >= 4 && life.daoOf(st) >= 900 && life.gateReady(st)) {
        if (!life.flagOf(st, 'gateOpen')) life.setFlag(st, 'gateOpen');
        const walk = life.GATE_CARD.opts.find((o) => o.t === '走出去');
        life.applyOption(st, walk, life.GATE_CARD);
        break;
      }
      // 登台
      try { tryTrib(); } catch {}
      if (life.isDead(st)) break;
      // 主拍 + 余拍
      let card = null;
      try { card = life.drawEvent(st, scene); } catch {}
      if (card) {
        pushStory(card);
        const opts = (card.opts || []).filter((o) => !o.cond || (() => { try { return !!o.cond(st); } catch { return false; } })());
        if (routeNow === 'nameless' && card.id === 's13_truth') { /* Esc 跳过 */ }
        else takeOption(card, opts, 'main');
      }
      if (!life.isDead(st)) {
        let side = null;
        try { side = life.drawSideEvent(st, scene); } catch {}
        if (side) {
          pushStory(side);
          const opts = (side.opts || []).filter((o) => !o.cond || (() => { try { return !!o.cond(st); } catch { return false; } })());
          takeOption(side, opts, 'side');
        }
      }
      if (!life.isDead(st)) {
        // 账本清理：要碑/回/推/还的人把到期的账了掉；要账的人故意留着
        if (['stele', 'return', 'push', 'back', 'well', 'lamp', 'heir', 'out', 'demon', 'casual', 'collector'].includes(routeNow)) cleanLedgers(st);
      }
      if (!life.isDead(st)) life.spend(st, 1);
      if (!life.isDead(st)) life.gainMerit(st, 1);
      if (life.ensure(st).year >= 5000) break;
      step += 1;
    }
    const d = life.settleDeath(st);
    return { run, route, d, year: life.ensure(st).year, resolve: life.flagOf(st, 'resolve'), flags: { ...life.ensure(st).story.flags }, storySeen: [...storySeen], codex: codex.totals(), karma: life.ensure(st).karma, realm: life.ensure(st).realm, track: ['dan','fu','zhen'].map(p=>craft.trackOf(st,p)) };
  } finally {
    Math.random = saved;
  }
}

const counts = {};
const rows = [];
for (let i = 0; i < RUNS; i++) {
  const r = oneLife(i);
  const key = r.d.key || ('none_' + r.d.kind);
  counts[key] = (counts[key] || 0) + 1;
  rows.push(r);
  if (process.argv.includes('--verbose')) console.log(i, r.route, '=>', key, r.year, 'resolve=' + r.resolve, 'story=' + r.storySeen.length, 'realm=' + r.realm, 'karma=' + r.karma, 'track=' + r.track.join(','));
}
console.log('RUNS', RUNS, 'counts', counts);
const tot = Object.values(counts).reduce((a,b)=>a+b,0);
console.log('shares', Object.fromEntries(Object.entries(counts).sort((a,b)=>b[1]-a[1]).map(([k,v])=>[k,(v/tot*100).toFixed(1)+'%'])));
console.log('codex totals at end', codex.totals());
const jsonArg = process.argv.find((a) => a.startsWith('--json='));
if (jsonArg) {
  const fs = await import('node:fs');
  fs.writeFileSync(jsonArg.slice(7), JSON.stringify({
    runs: RUNS, seedBase: BASE,
    counts, shares: Object.fromEntries(Object.entries(counts).map(([k, v]) => [k, Number((v / RUNS * 100).toFixed(1))])),
    lives: rows.map((r) => ({ run: r.run, route: r.route, ending: r.d.key || ('none_' + r.d.kind), year: r.year, resolve: r.resolve || '', realm: r.realm, karma: r.karma })),
  }, null, 2) + '\n');
}
