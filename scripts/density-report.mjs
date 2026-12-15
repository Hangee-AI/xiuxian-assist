/* 一世卡密度诊断（可复跑）
 * 用法：node scripts\density-report.mjs [--seed=7] [--end=60]
 * 真实存档形状（newLife + rollSpirit）跑 16→60，逐年抽一次卡，
 * 记录：年份 / 卡 id / 是否重复 / 是否空档；并统计各场景「无新卡可抽」的年份。
 */
import {
  newLife, ensure, spend, drawEvent, applyOption, gainMerit, isDead, EVENTS,
} from '../src/life.js';
import { rollSpirit } from '../src/spirit.js';

const argv = process.argv.slice(2);
const EQ = {};
for (const a of argv) {
  const m = /^--([\w-]+)=(.*)$/.exec(a);
  if (m) EQ[m[1]] = m[2];
}
const SEED = Number(EQ.seed || 7) >>> 0 || 7;
const END = Number(EQ.end || 60);
const START = 16;
const REC_FROM = 18;

let rs = SEED;
Math.random = () => {
  rs = (rs * 1664525 + 1013904223) >>> 0;
  return rs / 4294967296;
};

const SCENES = ['map', 'gate', 'plaza', 'library', 'alchemy', 'sword', 'realm', 'forest', 'tribulation'];
const EVERY = ['gate', 'plaza', 'map', 'library', 'alchemy', 'sword', 'realm', 'forest', 'tribulation'];
const ANY = 'any';

const st = {
  merit: 0,
  done: {},
  spirit: rollSpirit(),
  sword: null,
  tribulation: null,
  life: newLife(),
};
const l = ensure(st);
/* 真实存档形状：已经走完出身与择路，剑修，身上有断水。
 * 只跳过这两张必见卡，其余全部交给 drawEvent 真抽。 */
l.origin = 'mountain';
l.originAt = 16;
l.way = 'sword';
l.wayAt = 18;
l.goal = null;
if (l.bag) l.bag.sword = l.bag.sword || 'duanshui';

/* 按普通玩家进度给境界，不额外占年份（报告里会写明这条假设） */
const REALM_AT = [[30, 1], [45, 2], [54, 3]];
function ageRealm() {
  let r = 0;
  for (const [y, v] of REALM_AT) if (l.year >= y) r = v;
  if (l.realm < r) l.realm = r;
}

const DEBUG = argv.includes('--debug');

const rows = [];
const rowByYear = new Map();
const actionYears = new Set();
const seenIds = new Set();
const dupIds = [];
const sceneLog = new Map(); // scene -> {draws, nulls, ids:Set}
const textStat = { cards: 0, title: 0, body: 0, opts: 0, res: 0 };

const costOf = (o) => {
  const m = /[−-]\s*(\d+)\s*年/.exec(o.t || '');
  return m ? Number(m[1]) : 0;
};
function optFor(card) {
  const opts = (card.opts || []).filter((o) => {
    if (!o.cond) return true;
    try { return !!o.cond(st); } catch { return false; }
  });
  if (!opts.length) return null;
  return opts.slice().sort((a, b) => costOf(a) - costOf(b))[0];
}

let step = 0;
while (l.year < END && !isDead(st)) {
  const year = l.year;
  ageRealm();
  if (DEBUG && year >= REC_FROM) {
    console.log(`# ${year} origin=${l.origin} way=${l.way} run=${l.run && l.run.key} realm=${l.realm} wu=${l.wu} merit=${st.merit}`);
  }

  // 场景节奏：三分之二走 map（doYear 的真实落点），其余轮换九景
  let scene;
  if (step % 3 !== 2) scene = 'map';
  else scene = SCENES[(Math.floor(step / 3) % (SCENES.length - 1)) + 1];
  if (!EVERY.includes(scene)) scene = 'map';

  const card = drawEvent(st, scene);
  let opt = null;
  let res = '';
  if (card) {
    opt = optFor(card);
    if (opt) {
      try { res = applyOption(st, opt, card) || ''; } catch (e) { res = 'FX_ERR:' + e.message; }
    } else {
      res = 'NO_OPT';
    }
  }

  if (year >= REC_FROM) {
    const dup = !!(card && seenIds.has(card.id));
    if (card) {
      if (dup) dupIds.push({ year, id: card.id });
      seenIds.add(card.id);
    }
    if (!sceneLog.has(scene)) sceneLog.set(scene, { draws: 0, nulls: 0, ids: new Set() });
    const sl = sceneLog.get(scene);
    sl.draws += 1;
    if (!card) sl.nulls += 1; else sl.ids.add(card.id);

    const row = {
      year,
      id: card ? card.id : null,
      title: card ? card.title : '',
      dup,
      scene,
      opt: opt ? opt.t : '',
      res,
      action: 0,
    };
    rows.push(row);
    rowByYear.set(year, row);
    if (card) {
      textStat.cards += 1;
      textStat.title += (card.title || '').length;
      textStat.body += (card.body || '').length;
      textStat.opts += (card.opts || []).reduce((a, o) => a + (o.t || '').length, 0);
    }
    textStat.res += (res || '').length;
  }

  const before = l.year;
  if (!isDead(st)) spend(st, 1, true);
  if (!isDead(st)) gainMerit(st, 1);
  const after = l.year;
  const skipped = Math.max(0, after - year - 1);
  if (year >= REC_FROM && skipped > 0) {
    const row = rowByYear.get(year);
    if (row) row.action = skipped;
    for (let y = year + 1; y < after; y += 1) actionYears.add(y);
    if (DEBUG) console.log(`#   ${year} 选「${opt ? opt.t : '—'}」占 ${skipped} 年 → ${after}`);
  }
  step += 1;
  if (after === before) break; // 防御：不推进就停
}

/* ---- 静态：每个场景每年还有几张「没看过」的卡可抽 ---- */
const pickLike = (c) => !!(c.wayPick || c.originPick || c.goalPick || c.pick);
const clone = () => JSON.parse(JSON.stringify(st));
function fitsNow(card, state, scene) {
  const ll = ensure(state);
  if (card.debug || pickLike(card)) return false;
  if (card.origin && card.origin !== ll.origin) return false;
  if (card.spirit && (!state.spirit || card.spirit !== state.spirit.element)) return false;
  if (card.goal && card.goal !== ll.goal) return false;
  if (card.ageMin && ll.year < card.ageMin) return false;
  if (card.ageMax && ll.year > card.ageMax) return false;
  const scenes = card.scenes || [card.scene || 'map'];
  if (!scenes.includes(ANY) && !scenes.includes(scene)) return false;
  if (ll.seen[card.id] || ll.story.seen[card.id]) return false;
  if (card.cond) { try { return !!card.cond(state); } catch { return false; } }
  return true;
}
const sceneZero = new Map(SCENES.map((s) => [s, []]));
const sceneOnlyZero = new Map(SCENES.map((s) => [s, []]));
const sceneOnlyAt = { 20: {}, 30: {}, 40: {}, 50: {}, 60: {} };
for (let y = REC_FROM; y <= END; y += 1) {
  const cl = clone();
  ensure(cl).year = y;
  for (const s of SCENES) {
    let n = 0;
    let only = 0;
    for (const c of EVENTS) {
      if (!fitsNow(c, cl, s)) continue;
      n += 1;
      const sc = c.scenes || [c.scene || 'map'];
      if (sc.includes(s) && !sc.includes(ANY)) only += 1;
    }
    if (n === 0) sceneZero.get(s).push(y);
    if (only === 0) sceneOnlyZero.get(s).push(y);
    if (sceneOnlyAt[y]) sceneOnlyAt[y][s] = only;
  }
}
const zeroRuns = {};
for (const [s, ys] of sceneZero) {
  const runs = [];
  let start = null;
  let prev = null;
  for (const y of ys) {
    if (start == null) { start = y; prev = y; continue; }
    if (y === prev + 1) { prev = y; continue; }
    runs.push([start, prev]);
    start = y; prev = y;
  }
  if (start != null) runs.push([start, prev]);
  zeroRuns[s] = { years: ys.length, runs: runs.filter(([a, b]) => b - a + 1 >= 2), longest: runs.reduce((m, [a, b]) => Math.max(m, b - a + 1), 0) };
}
const onlyRuns = {};
for (const [s, ys] of sceneOnlyZero) {
  const runs = [];
  let start = null;
  let prev = null;
  for (const y of ys) {
    if (start == null) { start = y; prev = y; continue; }
    if (y === prev + 1) { prev = y; continue; }
    runs.push([start, prev]);
    start = y; prev = y;
  }
  if (start != null) runs.push([start, prev]);
  onlyRuns[s] = { years: ys.length, runs: runs.filter(([a, b]) => b - a + 1 >= 2), longest: runs.reduce((m, [a, b]) => Math.max(m, b - a + 1), 0) };
}

/* ---- 汇总 ---- */
const full = [];
for (let y = REC_FROM; y <= Math.min(END, l.year); y += 1) {
  const r = rowByYear.get(y);
  if (r) full.push({ y, ...r, kind: r.id ? 'card' : 'gap' });
  else if (actionYears.has(y)) full.push({ y, kind: 'action' });
  else full.push({ y, kind: 'missing' });
}
const gapRuns = [];
let run = null;
for (const r of full) {
  if (r.kind === 'gap') {
    if (!run) run = { from: r.y, to: r.y, len: 0 };
    run.to = r.y;
    run.len += 1;
  } else if (run) {
    gapRuns.push(run);
    run = null;
  }
}
if (run) gapRuns.push(run);

/* ---- 输出 ---- */
console.log(`seed=${SEED} 停年=${l.year} 境界=${l.realm} 灵根=${st.spirit && st.spirit.gradeName}/${st.spirit && st.spirit.element} 出身=${l.origin} 路线=${l.way}`);
console.log('YEAR\tCARD\tTITLE\tDUP\tSCENE\tACTION_YEARS');
for (const r of full) {
  if (r.kind === 'card') {
    console.log(`${r.y}\t${r.id}\t${r.title}\t${r.dup ? 'Y' : ''}\t${r.scene}\t${r.action || ''}`);
  } else if (r.kind === 'gap') {
    console.log(`${r.y}\t—\t空档\t\t${r.scene}\t`);
  } else {
    console.log(`${r.y}\t·\t行动占用\t\t\t`);
  }
}
console.log(`\n记录 ${REC_FROM}-${Math.min(END, l.year)}：有卡 ${full.filter((r) => r.kind === 'card').length} 年，抽卡空档 ${full.filter((r) => r.kind === 'gap').length} 年，行动占用 ${full.filter((r) => r.kind === 'action').length} 年，异常未记 ${full.filter((r) => r.kind === 'missing').length} 年`);
console.log(`唯一卡=${seenIds.size} 重复=${dupIds.length}（重复率=${rows.length ? (dupIds.length / rows.length * 100).toFixed(1) : 0}%）`);
console.log(`主线 missed=${Object.keys(l.story.missed || {}).length}${Object.keys(l.story.missed || {}).length ? '：' + Object.keys(l.story.missed).join(',') : ''}`);

/* ---- 计时：文字阅读 + 决策/转场，不含小游戏 ---- */
const totalChars = textStat.title + textStat.body + textStat.opts + textStat.res;
const secFor = (cpm, decide, trans) => (totalChars / cpm) * 60 + textStat.cards * (decide + trans);
console.log('\n== 计时（文字阅读 + 决策/转场，不含小游戏）==');
console.log(`卡 ${textStat.cards} 张 · 标题 ${textStat.title} · 正文 ${textStat.body} · 选项 ${textStat.opts} · 结算 ${textStat.res} · 合计 ${totalChars} 字`);
console.log(`快（600 字/分，3s 决策 + 1s 转场）：${(secFor(600, 3, 1) / 60).toFixed(1)} 分钟`);
console.log(`中（450 字/分，6s 决策 + 2s 转场）：${(secFor(450, 6, 2) / 60).toFixed(1)} 分钟`);
console.log(`慢（300 字/分，10s 决策 + 3s 转场）：${(secFor(300, 10, 3) / 60).toFixed(1)} 分钟`);

const SLICE_IDS = [
  'dg_keeper_1', 'dg_keeper_2', 'dg_keeper_3',
  'dc_sword_1', 'dc_sword_2', 'dc_wound_1', 'dc_wound_2', 'dc_mark_1', 'dc_mark_2',
];
let sliceChars = 0;
for (const e of EVENTS) {
  if (!SLICE_IDS.includes(e.id)) continue;
  sliceChars += (e.title || '').length + (e.body || '').length
    + (e.opts || []).reduce((a, o) => a + (o.t || '').length, 0);
}
console.log(`剑狱支线 9 卡静态文字：${sliceChars} 字（不含结算文案，非单世实测）`);
console.log(`  若 9 卡都看：快 ${(sliceChars / 600 + 9 * 4 / 60).toFixed(1)} / 中 ${(sliceChars / 450 + 9 * 8 / 60).toFixed(1)} / 慢 ${(sliceChars / 300 + 9 * 13 / 60).toFixed(1)} 分钟（阅读 + 决策，不含小游戏）`);
for (const g of gapRuns.filter((x) => x.len >= 2)) console.log(`  连续空档 ${g.from}-${g.to}（${g.len} 年）`);
for (const [s, v] of sceneLog) console.log(`  场景 ${s}: 抽 ${v.draws} 次，空 ${v.nulls} 次，出过 ${v.ids.size} 张`);
console.log('\n静态：该年该场景 0 张未看卡');
for (const s of SCENES) {
  const z = zeroRuns[s];
  console.log(`  ${s}: 0 张年数=${z.years} 最长连续=${z.longest} 连续段=${z.runs.map(([a, b]) => a + '-' + b).join(',') || '无'}`);
}
console.log('\n静态：该年该场景 0 张「本场景专属」未看卡（不算 any）');
for (const s of SCENES) {
  const z = onlyRuns[s];
  console.log(`  ${s}: 0 张年数=${z.years} 最长连续=${z.longest} 连续段=${z.runs.map(([a, b]) => a + '-' + b).join(',') || '无'}`);
}
console.log('\n本场景专属可用卡数（20/30/40/50/60 岁）');
console.log('SCENE\t20\t30\t40\t50\t60');
for (const s of SCENES) {
  console.log(`${s}\t${sceneOnlyAt[20][s]}\t${sceneOnlyAt[30][s]}\t${sceneOnlyAt[40][s]}\t${sceneOnlyAt[50][s]}\t${sceneOnlyAt[60][s]}`);
}
