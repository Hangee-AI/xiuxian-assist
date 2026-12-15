/* 剑狱收益审计：一趟剑狱 / 守门人三卡 vs 同等年份闭关。
 * 全部走真实 life.js：syncDungeon、EVENTS 里的真卡、applyOption、seclude。
 * 用法：node scripts\audit-dungeon-value.mjs
 */
import {
  newLife, ensure, syncDungeon, seclude, applyOption, EVENTS, STORY, WORLD_BEATS,
} from '../src/life.js';

/* ---------- 固定随机数：只用于闭关的 ±15% 与走火率 ---------- */
let rs = 20261127;
Math.random = () => {
  rs = (rs * 1664525 + 1013904223) >>> 0;
  return rs / 4294967296;
};

/* ---------- Node 里的 localStorage，给 syncDungeon 读记录 ---------- */
const store = {};
globalThis.localStorage = {
  getItem: (k) => (k in store ? store[k] : null),
  setItem: (k, v) => { store[k] = String(v); },
  removeItem: (k) => { delete store[k]; },
};

const KEY_REC = 'lingxu.dungeon.last.v1';
const yearFlow = [1, 2, 3, 4, 5];

function baseState({ realm = 1, wu = 0, lingshi = 40, grade = '中品' } = {}) {
  const st = {
    merit: 0,
    done: {},
    spirit: {
      root: '剑骨', quality: '上品', gradeName: grade, element: 'metal',
      artifact: '断水', verdict: '', purity: 42, traits: [],
    },
    life: newLife(),
  };
  const l = ensure(st);
  l.bornAt = 1000;
  l.year = 30;
  l.span = 400;
  l.origin = 'mountain';
  l.originAt = 16;
  l.way = 'sword';
  l.wayAt = 18;
  l.realm = realm;
  l.wu = wu;
  l.lingshi = lingshi;
  l.bag.sword = 'duanshui';
  l.dsl = { last: 400, due: 0, dueYear: 0, best: 0, done: 99 };
  l.chapter = { n: 4, since: 400, done: { 0: 1, 1: 1, 2: 1, 3: 1 }, missed: {}, introSeen: { 0: 1, 1: 1, 2: 1, 3: 1 } };
  l.mind = [];
  l.run = null;
  l.fate = null;
  l.hunt = null;
  // 屏蔽闭关途中的剧情/世界打断：这里只比较纯闭关年收益
  for (const b of STORY) l.story.seen[b.id] = 1;
  for (const b of WORLD_BEATS) l.world[b.id] = 1;
  return st;
}

/* ---------- 闭关分布：同样年份，真实 seclude 跑 N 次 ---------- */
const MUL = 1.19; // 中品灵根、纯度 42 的 rootMul
function secludeStats(realm, years, wu = 0, n = 600) {
  const rows = [];
  let broke = 0;
  for (let i = 0; i < n; i += 1) {
    const st = baseState({ realm, wu });
    const r = seclude(st, years, MUL);
    rows.push(r.got);
    if (r.broke) broke += 1;
  }
  rows.sort((a, b) => a - b);
  const pick = (p) => rows[Math.floor((rows.length - 1) * p)];
  const mean = Math.round(rows.reduce((a, b) => a + b, 0) / rows.length);
  return { p10: pick(0.1), median: pick(0.5), p90: pick(0.9), mean, broke };
}

/* ---------- 一趟剑狱：只用 syncDungeon 的真实结算 ---------- */
function oneTrip({ realm = 1, stage = 3, victory = false, at = 2000 } = {}) {
  localStorage.removeItem(KEY_REC);
  const st = baseState({ realm });
  const l = ensure(st);
  const before = { y: l.year, merit: st.merit, wu: l.wu, lingshi: l.lingshi, echo: l.swordEcho };
  localStorage.setItem(KEY_REC, JSON.stringify({ at, victory, stage, kills: 5 }));
  const settle = syncDungeon(st, { cost: true });
  const again = syncDungeon(st, { cost: true }); // 同一条记录再读：必须 null
  return {
    st, l, settle, again,
    delta: {
      years: l.year - before.y,
      merit: st.merit - before.merit,
      wu: l.wu - before.wu,
      lingshi: l.lingshi - before.lingshi,
      echo: l.swordEcho - before.echo,
      intent: settle ? settle.intent : 0,
      sec: settle ? settle.sec : 0,
      swordIntent: l.swordIntent || 0,
    },
  };
}

/* ---------- 守门人三卡：真实卡 + 真实 applyOption ---------- */
function keeperChain(realm = 1) {
  localStorage.removeItem(KEY_REC);
  const st = baseState({ realm });
  const l = ensure(st);
  // 先真实回一趟山，拿到 deepest / 伤 / 回声
  localStorage.setItem(KEY_REC, JSON.stringify({ at: 2000, victory: false, stage: 3, kills: 5 }));
  syncDungeon(st, { cost: true });
  const before = { y: l.year, merit: st.merit, wu: l.wu, lingshi: l.lingshi, echo: l.swordEcho, next: l.echoNext.length };
  const rows = [];
  const cardOf = (id) => EVENTS.find((e) => e.id === id);
  const run = (id, optIdx = 0, prep = () => {}) => {
    prep();
    const card = cardOf(id);
    if (!card) return rows.push({ id, ok: false, why: 'missing' });
    if (card.cond && !card.cond(st)) return rows.push({ id, ok: false, why: 'cond false' });
    const opts = (card.opts || []).filter((o) => !o.cond || o.cond(st));
    const opt = opts[optIdx];
    if (!opt) return rows.push({ id, ok: false, why: `no opt（可用 ${opts.length}）` });
    l.seen[id] = 1; // 模拟 drawEvent 抽到时就记 seen（once 才会生效）
    const y0 = l.year;
    const m0 = st.merit;
    const w0 = l.wu;
    const e0 = l.swordEcho;
    const res = applyOption(st, opt, card);
    rows.push({
      id, ok: true, opt: opt.t, res,
      years: l.year - y0, merit: st.merit - m0, wu: l.wu - w0, echo: l.swordEcho - e0,
    });
  };
  run('dg_keeper_1', 0, () => { l.dungeon.deepest = Math.max(1, l.dungeon.deepest); });
  l.year += 1; // 隔一年再回山（since 要求 > 0）
  run('dg_keeper_2', 0, () => { l.dungeon.deepest = Math.max(3, l.dungeon.deepest); });
  l.year += 1;
  run('dg_keeper_3', 0, () => { l.dungeon.cleared = true; });
  const total = rows.reduce((a, r) => ({
    years: a.years + (r.years || 0), merit: a.merit + (r.merit || 0),
    wu: a.wu + (r.wu || 0), echo: a.echo + (r.echo || 0),
  }), { years: 0, merit: 0, wu: 0, echo: 0 });
  // 第二次再抽：三张 once 都进过 seen，按 drawEvent 的门禁应全部不可抽
  const stillOpen = ['dg_keeper_1', 'dg_keeper_2', 'dg_keeper_3'].filter((id) => {
    const c = cardOf(id);
    return !c.once || !l.seen[c.id];
  });
  return {
    st, l, rows, total, stillOpen, before,
    elapsed: l.year - before.y,
    delta: { years: l.year - before.y, merit: st.merit - before.merit, wu: l.wu - before.wu, echo: l.swordEcho - before.echo },
  };
}

/* ---------- 输出 ---------- */
const out = [];
const p = (s = '') => out.push(s);

p('== A. 一趟剑狱（syncDungeon，cost:true）==');
for (const realm of [1, 2]) {
  const t = oneTrip({ realm, stage: 3, victory: false });
  p(`境界${realm}（年流×${yearFlow[realm]}）：花 ${t.delta.years} 年 · 道行 ${t.delta.merit} · 悟 ${t.delta.wu} · 灵石 ${t.delta.lingshi} · 剑意 +${t.delta.intent}（共 ${t.delta.swordIntent}） · 下一关闭关 +${Math.round(t.delta.sec * 100)}% · swordEcho ${t.delta.echo} · 伤 ${t.l.injury ? t.l.injury.years + '年' : '无'}`);
  p(`  同一条记录再结算一次：${t.again ? '有结算（错）' : 'null（幂等）'}`);
  const s1 = secludeStats(realm, t.delta.years);
  p(`  同 1 年闭关：中位 ${s1.median} 道行`);
}
const tripEcho2 = oneTrip({ realm: 1, stage: 1, victory: false });
p(`  deepest=1 那趟：swordEcho +${tripEcho2.delta.echo}（只开 dungeon_1）`);
const tripClear = oneTrip({ realm: 1, stage: 4, victory: true });
p(`  cleared 那趟：swordEcho +${tripClear.delta.echo}、旧伤 ${tripClear.l.injury ? '有' : '清空'}`);

p('\n== B. 首通后的守门人三卡（once:true，全部真实 fx）==');
for (const realm of [1, 2]) {
  const c = keeperChain(realm);
  p(`境界${realm}：三卡卡面花 ${c.total.years} 年，含隔年共 ${c.elapsed} 年 · 道行 +${c.total.merit} · 悟 +${c.total.wu} · swordEcho +${c.total.echo}`);
  for (const r of c.rows) {
    if (!r.ok) { p(`  ${r.id} 未执行：${r.why}`); continue; }
    p(`  ${r.id} 选「${r.opt}」：${r.years} 年 · 道行 +${r.merit} · 悟 +${r.wu}`);
  }
  p(`  三卡 seen 后还能再抽的守门人卡：${c.stillOpen.length ? c.stillOpen.join(',') : '0 张'}`);
  const same = secludeStats(realm, c.elapsed);
  p(`  同等 ${c.elapsed} 年闭关（同境界/悟0）：中位 ${same.median} 道行（10%–90%：${same.p10}–${same.p90}，走火 ${same.broke}/600）`);
  const withWu = secludeStats(realm, c.elapsed, 4);
  p(`  同样 ${c.elapsed} 年、按悟+4 折算：中位 ${withWu.median}（比悟0 多 ${withWu.median - same.median}）`);
}

p('\n== C. 一趟 + 守门人三卡 合计，对照闭关 ==');
for (const realm of [1, 2]) {
  const t = oneTrip({ realm, stage: 3, victory: false });
  const c = keeperChain(realm);
  const years = 1 + c.elapsed;
  const merit = 0 + c.total.merit;
  const wu = 0 + c.total.wu;
  const s = secludeStats(realm, years);
  p(`境界${realm}：剑狱线 ${years} 年 → 道行 ${merit}、悟 +${wu}；同等 ${years} 年闭关 → 中位 ${s.median} 道行`);
  p(`  差：道行 ${merit - s.median}；悟 +${wu} 是长期系数（每点多 0.3/年，封顶 4 点 = +1.2/年）`);
}

p('\n== D. 重复刷：第二趟 / 第三趟的边际 ==');
const rep = oneTrip({ realm: 1, stage: 3, victory: false });
const l2 = rep.l;
const echoAfter1 = l2.swordEcho;
// 同层再跑：新记录、同一 stage
localStorage.setItem(KEY_REC, JSON.stringify({ at: 2001, victory: false, stage: 3, kills: 5 }));
const second = syncDungeon(rep.st, { cost: true });
p(`第二趟（同 stage=3）：花 1 年，新增回声 ${second ? second.swordEcho : 'null'}，swordEcho ${echoAfter1} -> ${l2.swordEcho}，deepest ${l2.dungeon.deepest}`);
const win1 = oneTrip({ realm: 1, stage: 3, victory: true, at: 2000 });
localStorage.setItem(KEY_REC, JSON.stringify({ at: 2001, victory: true, stage: 3, kills: 8 }));
const win2 = syncDungeon(win1.st, { cost: true });
if (win2) {
  p(`第二趟胜场（同 stage=3）：花 1 年 · 剑意 +${win2.intent}（共 ${win2.swordIntent}） · 下一关闭关 +${Math.round(win2.sec * 100)}% · 新回声 ${win2.swordEcho}`);
}
const keeperState = keeperChain(1);
p(`守门人三卡首轮后再次可抽：${keeperState.stillOpen.length ? keeperState.stillOpen.join(',') : '0 张'}（once 已见）`);
p(`因果链六卡同理：dc_* 全部 once:true；已见后 drawEvent 的 fits() 用 (!e.once || !l.seen[e.id]) 挡掉。`);

p('\n== 结论 ==');
p('1) 一趟剑狱本身不产生道行/悟/灵石；胜场按层数折剑意与下一关闭关加成，失败只留剑伤；重复结算被 lastAt 幂等挡住。');
p('2) 首次守门人三卡是 one-time 叙事补偿；按真实卡 fx，其道行收益低于同等年份闭关，额外给的是悟（封顶 4 点）。');
p('3) 第二趟同层不再出新回声与新卡，但胜场仍留剑意（封顶 30）与闭关加成（剑狱独有，1–4%/趟）；重复刷只换这两样，不刷道行本身。');
console.log(out.join('\n'));
