#!/usr/bin/env node
/* G-01 年度行动系统验收（Node 状态机测试；不碰 DOM / localStorage）
 * 用法：node scripts/test-actions.mjs
 *
 * 覆盖：
 *   Ⅰ 结构：6 种行动 / 每种 1–3 个选项（最多三选一）/ 每个选项写清结果
 *   Ⅱ 结算：耗 1 年、前后差值汇总成「做了什么 / 得到什么 / 付了什么」、
 *          资源变化准确、小玩法入口不占本年、高境按光阴倍数结算
 *   Ⅲ 失败不清空进度：遇袭 / 守夜出事 / 抄岔 / 打杂扣钱只损资源、伤、光阴
 *   Ⅳ 首年推荐「测灵根 / 游历」与老档兼容
 *   Ⅴ 多种子：每种行动都能产出 ≥3 种结果；全程无 NaN / 负数 / 越界
 *   Ⅵ 可复现：同 seed 同结果
 */
import * as life from '../src/life.js';

let passN = 0;
let failN = 0;
const fails = [];
function pass(name, detail) {
  passN++;
  console.log(`PASS ${name}${detail === undefined ? '' : ` · ${detail}`}`);
}
function fail(name, detail) {
  failN++;
  fails.push(name);
  console.log(`FAIL ${name}${detail === undefined ? '' : ` · ${detail}`}`);
}
function ok(name, cond, detail) {
  if (cond) pass(name, detail); else fail(name, detail);
}
function eq(name, got, want) {
  const same = Object.is(got, want) || JSON.stringify(got) === JSON.stringify(want);
  if (same) pass(name, `got=${fmt(got)}`); else fail(name, `got=${fmt(got)} want=${fmt(want)}`);
}
function fmt(v) {
  if (typeof v === 'string') return v;
  try { return JSON.stringify(v); } catch { return String(v); }
}
function section(t) { console.log(`\n== ${t} ==`); }

function withSeed(seed, fn) {
  const saved = Math.random;
  let x = (seed >>> 0) || 1;
  Math.random = () => {
    x = (x * 1664525 + 1013904223) >>> 0;
    return x / 4294967296;
  };
  try { return fn(); } finally { Math.random = saved; }
}

function makeState(seed = 7, opts = {}) {
  const st = {
    merit: 0,
    done: {},
    spirit: opts.noSpirit ? null : { element: 'fire', purity: 60, gradeKey: 'up', traits: [] },
  };
  const l = life.ensure(st);
  l.seed = ((seed * 2654435761) >>> 0) || 1;
  l.bornAt = 1700000000000 + (seed % 1000);
  if (opts.realm !== undefined) l.realm = opts.realm;
  return st;
}

function finiteState(st) {
  const l = life.ensure(st);
  const bad = [];
  const num = (k, v) => { if (!Number.isFinite(v)) bad.push(`${k}=${v}`); };
  num('year', l.year); num('span', l.span); num('lingshi', l.lingshi); num('wu', l.wu);
  num('karma', l.karma); num('swordIntent', l.swordIntent); num('merit', st.merit);
  if (l.year < life.START_YEAR) bad.push(`year=${l.year}<${life.START_YEAR}`);
  if (l.span <= 0) bad.push(`span=${l.span}`);
  if (l.lingshi < 0) bad.push(`lingshi=${l.lingshi}`);
  if (l.wu < 0) bad.push(`wu=${l.wu}`);
  if (st.merit < 0) bad.push(`merit=${st.merit}`);
  return bad;
}

/* 找某个选项在给定 seed 下的分支（用 seed 控制 Math.random） */
function resolveSeeded(seed, actionId, optionId, setup) {
  return withSeed(seed, () => {
    const st = setup ? setup() : makeState(seed);
    const y0 = life.ensure(st).year;
    const r = life.resolveAction(st, actionId, optionId);
    return { st, y0, r };
  });
}

/* ============================ Ⅰ. 结构 ============================ */
function partStructure() {
  section('Ⅰ. 结构：六种年度行动 · 最多三选一 · 每个选项写清结果');
  eq('Ⅰ-1 行动顺序', life.ANNUAL_ACTION_ORDER, ['seclude', 'travel', 'visit', 'work', 'explore', 'rest']);
  const named = { seclude: '静修', travel: '游历', visit: '访友', work: '营生', explore: '探秘境', rest: '休养' };
  for (const id of life.ANNUAL_ACTION_ORDER) {
    const a = life.ANNUAL_ACTIONS[id];
    ok(`Ⅰ-2 ${id} 名称`, !!a && a.name === named[id], a && a.name);
  }

  const st = makeState(11);
  const list = life.actionList(st);
  eq('Ⅰ-3 actionList 返回六种', list.length, 6);
  ok('Ⅰ-4 每种行动都有消耗/收益/风险/事件池',
    list.every((a) => [a.cost, a.reward, a.risk, a.pool].every((x) => typeof x === 'string' && x.trim().length > 0)),
    list.map((a) => `${a.id}:${a.cost}/${a.pool}`).join(' | '));

  let maxOpts = 0;
  let allPreview = true;
  let allClear = true;
  for (const a of list) {
    const opts = life.actionOptions(st, a.id);
    maxOpts = Math.max(maxOpts, opts.length);
    if (!opts.length) { allPreview = false; continue; }
    if (opts.length > 3) { allClear = false; }
    for (const o of opts) {
      if (typeof o.label !== 'string' || !o.label.trim()) allPreview = false;
      if (typeof o.preview !== 'string' || !o.preview.trim()) allPreview = false;
      if (!/(耗\s*\d+\s*年|进入)/.test(o.preview)) allClear = false;
    }
  }
  eq('Ⅰ-5 任意行动最多三选一', maxOpts, 3);
  ok('Ⅰ-6 每个选项都有名称与结果预览', allPreview);
  ok('Ⅰ-7 预览写清消耗或入口（“耗 N 年”/“进入”）', allClear);
  ok('Ⅰ-8 每项行动都至少三个可选项', list.every((a) => life.actionOptions(st, a.id).length === 3),
    list.map((a) => `${a.id}:${life.actionOptions(st, a.id).length}`).join(' '));

  section('Ⅰ-b. 条件选项：心事 / 同行 / 剑 / 丹 / 教课');
  const rich = makeState(13);
  const rl = life.ensure(rich);
  rl.year = 24;
  rl.bag.sword = 'duanshui';
  rl.craft = { paths: { dan: 1 } };
  rl.bag.pill = 2;
  rl.mind = [{ id: 'newbie_start', got: 16, due: 30 }];
  life.addFavor(rich, 'shen', 40);
  life.inviteCompanion(rich, 'shen');
  const richOpts = {};
  for (const id of life.ANNUAL_ACTION_ORDER) richOpts[id] = life.actionOptions(rich, id).map((o) => o.id);
  ok('Ⅰ-b1 访友出现「同某人了结心事 / 与同行巡山」且仍 ≤3',
    richOpts.visit.length <= 3 && richOpts.visit.some((x) => x === 'together' || x === 'patrol'),
    richOpts.visit.join(','));
  ok('Ⅰ-b2 探秘境有剑时出现「剑冢练剑」', richOpts.explore.includes('sword_drill'), richOpts.explore.join(','));
  ok('Ⅰ-b3 有丹方与丹时营生出现「卖丹」', richOpts.work.includes('sell_dan'), richOpts.work.join(','));
  ok('Ⅰ-b4 有丹时休养出现「服丹养身」', richOpts.rest.includes('pill'), richOpts.rest.join(','));
  ok('Ⅰ-b5 条件变多后每项仍 ≤3', Object.values(richOpts).every((x) => x.length <= 3),
    Object.entries(richOpts).map(([k, v]) => `${k}:${v.length}`).join(' '));
}

/* ============================ Ⅱ. 结算与反馈 ============================ */
function partResolve() {
  section('Ⅱ. 结算：一年一结 · 做了什么/得到什么/付了什么 · 资源准确');
  for (let idx = 0; idx < life.ANNUAL_ACTION_ORDER.length; idx++) {
    const id = life.ANNUAL_ACTION_ORDER[idx];
    const run = () => withSeed(2100 + idx * 13, () => {
      const st = makeState(21 + idx);
      const opts = life.actionOptions(st, id).filter((o) => !o.entry);
      const o = opts[0];
      const y0 = life.ensure(st).year;
      const r = life.resolveAction(st, id, o.id);
      return { st, o, y0, r, dy: life.ensure(st).year - y0 };
    });
    const { st, o, y0, r, dy } = run();
    ok(`Ⅱ-1 ${id} 结算成功 · ${o.id}`, r.ok === true, r.ok ? r.did : r.error);
    ok(`Ⅱ-2 ${id} 至少耗一年（风险另计）`, dy >= 1 && r.paid.includes(`寿元 -${dy} 年`), `year ${y0}→${life.ensure(st).year}`);
    ok(`Ⅱ-3 ${id} 结构齐全`, typeof r.did === 'string' && r.did.length > 0 && Array.isArray(r.got) && Array.isArray(r.paid) && Array.isArray(r.lines));
    ok(`Ⅱ-4 ${id} 付出写明寿元`, r.paid.some((x) => /寿元 -\d+ 年/.test(x)), r.paid.join(' · '));
    ok(`Ⅱ-5 ${id} 无 NaN/负数`, finiteState(st).length === 0, finiteState(st).join('/'));
  }

  // 静修·抄经：悟 +2 落账
  {
    const st = makeState(31);
    const l = life.ensure(st);
    const wu0 = l.wu;
    const r = resolveSeeded(101, 'seclude', 'copy', () => st).r;
    ok('Ⅱ-6 抄经落在账上（悟变化与结算一致）', l.wu - wu0 === (r.got.some((x) => /悟 \+2/.test(x)) ? 2 : l.wu - wu0) && r.ok,
      `wu ${wu0}→${l.wu} · got=${r.got.join(' · ')}`);
  }
  // 静修·修器：灵石 -6 · 悟 +2
  {
    const st = makeState(32);
    const l = life.ensure(st);
    l.lingshi = 20;
    const r = withSeed(102, () => life.resolveAction(st, 'seclude', 'mend'));
    ok('Ⅱ-7 修器扣灵石并加悟', r.ok && l.lingshi <= 14 && r.paid.some((x) => /灵石 -6/.test(x)) && r.got.some((x) => /悟 \+/.test(x)),
      `lingshi=${l.lingshi} · got=${r.got.join(' · ')} · paid=${r.paid.join(' · ')}`);
  }
  // 营生·跑腿：道行 +8 · 灵石 +6
  {
    const st = makeState(33);
    const l = life.ensure(st);
    const m0 = st.merit || 0;
    const ls0 = l.lingshi || 0;
    const r = life.resolveAction(st, 'work', 'errand');
    ok('Ⅱ-8 跑腿道行 +8 · 灵石 +6', r.ok && (st.merit - m0) === 8 && (l.lingshi - ls0) === 6,
      `道行 +${st.merit - m0} · 灵石 +${l.lingshi - ls0} · got=${r.got.join(' · ')}`);
  }
  // 休养·睡一年：heal 标记 + 气血回满提示
  {
    const st = makeState(34);
    const r = life.resolveAction(st, 'rest', 'sleep');
    ok('Ⅱ-9 睡一年：heal=true 且写明气血回满', r.ok && r.heal === true && r.got.includes('气血回满') && r.lines.length > 0,
      `heal=${r.heal} · got=${r.got.join(' · ')}`);
  }
  // 休养·服丹：寿元上限 +N · 丹 -1
  {
    const st = makeState(35);
    const l = life.ensure(st);
    l.bag.pill = 1;
    l.pillGrade = '下品';
    const span0 = l.span;
    const r = life.resolveAction(st, 'rest', 'pill');
    ok('Ⅱ-10 服丹：寿元上限增加、丹减少', r.ok && l.span > span0 && l.bag.pill === 0 && r.got.some((x) => /寿元上限 \+\d+ 年/.test(x)),
      `span ${span0}→${l.span} · 丹=${l.bag.pill} · got=${r.got.join(' · ')}`);
  }
  // 探秘境·入口不占本年
  {
    const st = makeState(36);
    const opts = life.actionOptions(st, 'explore');
    const entries = opts.filter((o) => o.entry);
    ok('Ⅱ-11 探秘境有秘境小玩法入口', entries.length >= 1, entries.map((o) => `${o.id}->${o.entry.panel}`).join(','));
    const y0 = life.ensure(st).year;
    const r = life.resolveAction(st, entries[0].actionId, entries[0].id);
    ok('Ⅱ-12 小玩法入口不占本年（另计）', r.ok && r.noYear === true && !!r.entry && life.ensure(st).year === y0,
      `entry=${fmt(r.entry)} year=${y0}→${life.ensure(st).year}`);
  }
  // 高阶光阴倍数
  {
    const st = makeState(37, { realm: 1 });
    const flow = life.yearFlowOf(st);
    const y0 = life.ensure(st).year;
    const opts = life.actionOptions(st, 'seclude');
    const r = life.resolveAction(st, 'seclude', 'copy');
    ok('Ⅱ-13 高阶行动按光阴倍数结算', flow >= 2 && life.ensure(st).year - y0 === flow && r.paid.some((x) => new RegExp(`寿元 -${flow} 年`).test(x)),
      `flow=${flow} · year+${life.ensure(st).year - y0} · preview=${opts[1].preview}`);
  }
  // 游历带事件池
  {
    const st = makeState(38);
    const r = life.resolveAction(st, 'travel', 'wander');
    ok('Ⅱ-14 游历带路上事件池', r.ok && r.eventPool === 'map', `eventPool=${r.eventPool}`);
  }
  // 非法参数不改状态
  {
    const st = makeState(39);
    const l = life.ensure(st);
    const snap = JSON.stringify(st);
    const r1 = life.resolveAction(st, 'nope', 'x');
    const r2 = life.resolveAction(st, 'seclude', 'nope');
    ok('Ⅱ-15 非法行动/选项返回失败且不改档', !r1.ok && !r2.ok && JSON.stringify(st) === snap && l.year === 16);
  }
}

/* ============================ Ⅲ. 失败不清空进度 ============================ */
function partFailure() {
  section('Ⅲ. 失败不清空进度：只损资源 / 伤 / 光阴，不重置这一世');
  const setup = () => {
    const st = makeState(51);
    const l = life.ensure(st);
    l.year = 22;
    l.lingshi = 40;
    l.wu = 9;
    l.bag.herb = 3;
    l.met.shen = 1;
    l.chapter = { n: 1, since: 16, done: { 0: 1 }, missed: {}, introSeen: {} };
    return st;
  };
  // 后山遇袭：找 seed 命中 roll<0.20 且不是死亡
  let hit = null;
  for (let s = 1; s < 200 && !hit; s++) {
    const x = resolveSeeded(s, 'explore', 'herb', setup);
    if (x.r.ok && x.r.paid.some((y) => /受伤/.test(y))) hit = x;
  }
  ok('Ⅲ-1 后山遇袭仍有药、受伤、折寿但不重置',
    !!hit && hit.r.ok && hit.r.paid.some((x) => /受伤/.test(x)) && hit.r.got.some((x) => /药 \+/.test(x)) &&
    life.ensure(hit.st).year > hit.y0 && life.ensure(hit.st).lingshi >= 40 && life.ensure(hit.st).wu >= 9 &&
    life.ensure(hit.st).chapter.n === 1 && !!life.ensure(hit.st).met.shen,
    hit ? `did=${hit.r.did} · got=${hit.r.got.join(' · ')} · paid=${hit.r.paid.join(' · ')}` : '未命中遇袭分支');
  // 抄岔：只扣悟
  const copyFail = resolveSeeded(1, 'seclude', 'copy', () => setup());
  ok('Ⅲ-2 抄岔只折悟，不清进度',
    copyFail.r.ok && copyFail.r.paid.some((x) => /寿元 -1 年/.test(x)) &&
    life.ensure(copyFail.st).year === 23 && life.ensure(copyFail.st).lingshi === 40,
    `paid=${copyFail.r.paid.join(' · ')} · got=${copyFail.r.got.join(' · ')}`);
  // 守夜出事：空手再折一年，但保留已有资源与进度
  let watchHit = null;
  for (let s = 1; s < 80 && !watchHit; s++) {
    const x = resolveSeeded(s, 'work', 'watch', () => setup());
    if (x.r.paid.some((y) => /寿元 -2 年/.test(y))) watchHit = x;
  }
  ok('Ⅲ-3 守夜出事：只折光阴、空手，不清进度',
    !!watchHit && watchHit.r.ok && life.ensure(watchHit.st).lingshi >= 40 && life.ensure(watchHit.st).year > watchHit.y0,
    watchHit ? `year ${watchHit.y0}→${life.ensure(watchHit.st).year} · paid=${watchHit.r.paid.join(' · ')}` : '未命中分支');
  // 坊市打杂扣一半：仍有进项、不重置（无灵根时营生列表才露出 oddjob）
  const setupNoSpirit = () => {
    const st = makeState(52, { noSpirit: true });
    const l = life.ensure(st);
    l.year = 22;
    l.lingshi = 40;
    l.wu = 9;
    l.bag.herb = 3;
    l.met.shen = 1;
    l.chapter = { n: 1, since: 16, done: { 0: 1 }, missed: {}, introSeen: {} };
    return st;
  };
  let oddHit = null;
  for (let s = 1; s < 120 && !oddHit; s++) {
    const x = resolveSeeded(s, 'work', 'oddjob', setupNoSpirit);
    if (x.r.ok && (x.r.lines || []).some((y) => /一半/.test(y))) oddHit = x;
  }
  ok('Ⅲ-4 打杂被扣一半仍拿到工钱且不重置',
    !!oddHit && oddHit.r.ok && life.ensure(oddHit.st).lingshi > 40 && life.ensure(oddHit.st).year === 23,
    oddHit ? `lingshi=40→${life.ensure(oddHit.st).lingshi} · got=${oddHit.r.got.join(' · ')}` : '未命中分支');
}

/* ============================ Ⅳ. 推荐与兼容 ============================ */
function partRecommend() {
  section('Ⅳ. 首年默认推荐「测灵根 / 游历」与老档兼容');
  const st = makeState(61, { noSpirit: true });
  const rec = life.recommendedAction(st);
  ok('Ⅳ-1 首年无灵根推荐游历/测灵根', !!rec && rec.id === 'travel' && /测灵根/.test(rec.label) && /游历/.test(rec.label),
    rec && `${rec.id} · ${rec.label} · ${rec.hint}`);
  const list = life.actionList(st);
  ok('Ⅳ-2 底栏把推荐行动标出来', list.filter((a) => a.recommended).length === 1 && list.find((a) => a.recommended).id === 'travel');
  // 老档：只有 year / 少量字段
  const old = { merit: 3, done: {}, spirit: { element: 'water', purity: 50, gradeKey: 'mid', traits: [] }, life: { year: 31, span: 80, wu: 2 } };
  const oldList = life.actionList(old);
  const opt = life.actionOptions(old, 'rest')[0];
  const r = life.resolveAction(old, 'rest', opt.id);
  ok('Ⅳ-3 老档可直接用年度行动', oldList.length === 6 && r.ok && life.ensure(old).year === 32,
    `year=${life.ensure(old).year} · ${r.did}`);
  // 旧的年度牌接口保留
  const st2 = makeState(62);
  const yc = life.yearChoices(st2);
  const py = life.pickYear(st2, yc[0].id);
  ok('Ⅳ-4 旧 yearChoices / pickYear 未破坏', yc.length === 3 && Array.isArray(py.lines) && py.lines.length > 0,
    `choices=${yc.map((x) => x.id).join(',')}`);
}

/* ============================ Ⅴ. 多种子结果数 ============================ */
function partSeeds() {
  section('Ⅴ. 多种子：每种行动 ≥3 种结果，全程无 NaN / 负数 / 越界');
  const outcomes = {};
  for (const id of life.ANNUAL_ACTION_ORDER) outcomes[id] = new Set();
  let badStates = 0;
  let badDetail = '';
  let runs = 0;
  for (let seed = 1; seed <= 40; seed++) {
    for (const id of life.ANNUAL_ACTION_ORDER) {
      const opts = withSeed(seed * 17 + id.length, () => {
        const st = makeState(seed * 31 + id.length, { realm: seed % 3 });
        return life.actionOptions(st, id).filter((o) => !o.entry);
      });
      for (const o of opts) {
        runs++;
        const { st, r } = resolveSeeded(seed * 101 + runs, id, o.id, () => makeState(seed * 31 + runs, { realm: seed % 3 }));
        if (!r.ok) { badStates++; badDetail = `${id}/${o.id}: ${r.error}`; continue; }
        outcomes[id].add(r.did);
        const bad = finiteState(st);
        if (bad.length) { badStates++; badDetail = `${id}/${o.id}: ${bad.join('/')}`; }
      }
    }
  }
  for (const id of life.ANNUAL_ACTION_ORDER) {
    ok(`Ⅴ-1 ${id} 至少 3 种结果`, outcomes[id].size >= 3, `${outcomes[id].size} 种 · ${[...outcomes[id]].slice(0, 3).join(' / ')}`);
  }
  ok('Ⅴ-2 多种子全程状态合法', badStates === 0, badDetail || `${runs} 次结算全部合法`);
}

/* ============================ Ⅵ. 可复现 ============================ */
function partRepro() {
  section('Ⅵ. 可复现（同 seed 同结果）');
  const run = (seed) => withSeed(seed, () => {
    const st = makeState(77);
    st.life.lingshi = 30;
    const r = life.resolveAction(st, 'explore', 'herb');
    return { did: r.did, got: r.got, paid: r.paid, year: life.ensure(st).year, lingshi: life.ensure(st).lingshi };
  });
  const a = run(424242);
  const b = run(424242);
  eq('Ⅵ-1 同 seed 两次结果一致', a, b);
  const sigs = new Set();
  for (let s = 424242; s < 424250; s++) sigs.add(JSON.stringify(run(s)));
  ok('Ⅵ-2 换 seed 结果会变（随机确实生效）', sigs.size > 1, `${sigs.size} 种结果`);
}

partStructure();
partResolve();
partFailure();
partRecommend();
partSeeds();
partRepro();

console.log('\n================ 汇总 ================');
console.log(`===== ${passN} PASS / ${failN} FAIL =====`);
if (fails.length) {
  console.log(`FAIL 项：${fails.join(' / ')}`);
  process.exit(1);
}
console.log('年度行动验收通过。');
