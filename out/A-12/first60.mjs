/* A-12 · 首小时（0–60 分钟）脚本 v2
 * ------------------------------------------------------------
 * 口径 = 线上实测的沙漏：停在舆图上现实 60 秒，这一世过一年
 *   （src/scenes.js:6173 MS_PER_YEAR=60000；6217-6250 沙漏 loop）
 * 本脚本直接 import 真实 src/life.js，用真实事件池 / 年度牌 / 抽卡门禁跑，
 * 不复制任何卡片文本；每张卡的正文字数、选项数都是当场所见。
 *
 * 两种玩家：
 *   idle    —— 只吃沙漏：翻年 → 有卡读卡 → 年度牌三选一 → 回舆图
 *   explore —— 在 idle 之上，每 2 分钟手动换一个地点（1.32s 转场），
 *              换场景会调一次 life.drawEvent(state, 场景)（src/scenes.js:1544）
 *
 * 用法：node out/A-12/first60.mjs [runs]
 * 退出码：0 = 跑完；1 = 引擎抛错（会打印栈）
 */
const RUNS = Number(process.argv[2] || 24);
const SEED = Number(process.env.SEED || 20261215);

/* ---------- 时间模型（全部是显式假设，报告里同口径） ---------- */
const TICK_MS = 60000;        // 一沙漏格 = 一年（线上实测 62s 翻年，含一帧延迟）
const READ_CPS = 350 / 60;    // 350 汉字/分钟
const OPT_MS = 4500;          // 每个选项：读完 + 点（含 1.5s 点击余量）
const CARD_FLOOR_MS = 6000;   // 再短的卡也要 6s
const CARD_TAIL_MS = 1800;    // 卡片收起的过场
const YEAR_CARD_MS = 12000;   // 年度牌：3 张牌 + 「这一年做什么」
const SCENE_MS = 1320;        // 转场 900 + 420（src/scenes.js:1562-1568）
const HOUR_MS = 3600 * 1000;

/* ---------- 可复现随机 ---------- */
function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const life = await import('../../src/life.js');
const { WAY_FLAVOR } = await import('../../src/data_wayflavor.js');
const rng = makeRng(SEED);
Math.random = rng; // 让整轮可复现（life.js 内部也用 Math.random）

const textLen = (s) => String(s || '').replace(/<[^>]+>/g, '').replace(/\s/g, '').length;
const fmt = (n, d = 1) => Number(n).toFixed(d);

/* 选项口径照 scenes.js:5352-5356：原选项 + 路线风味选项，cond 过一遍，空了兜一张「继续」 */
function optionsOf(card, st) {
  const opts = [...(card.opts || []), ...(WAY_FLAVOR[card.id] || [])].filter((o) => !o.cond || o.cond(st));
  return opts.length ? opts : [{ t: '继续', res: '你站了一会儿，把这件事放下了。' }];
}

function cardCost(card, st) {
  const raw = typeof card.body === 'function' ? card.body(st) : card.body;
  const body = textLen(raw);
  const n = optionsOf(card, st).length;
  return Math.max(CARD_FLOOR_MS, (body / READ_CPS) * 1000 + n * OPT_MS) + CARD_TAIL_MS;
}

/* 一次「读卡 + 选一个选项」，结算走真实 life.applyOption（scenes.js:5492） */
function consumeCard(st, card, rng) {
  const raw = typeof card.body === 'function' ? card.body(st) : card.body;
  const body = textLen(raw);
  const opts = optionsOf(card, st);
  const idx = Math.floor(rng() * opts.length);
  let res = '';
  try { res = life.applyOption(st, opts[idx], card) || ''; } catch (e) { fxErrors.push(`${card.id}#${idx}: ${e.message}`); }
  return { chars: body + textLen(res), opts: opts.length, pick: opts[idx].t };
}

const fxErrors = [];

function runOne(profile) {
  const st = {
    merit: 0, done: {},
    // 灵根按「中品·火」这一档保守取：首小时玩家多半是下品/中品，火根在藏经阁线里是死路
    spirit: { element: 'fire', purity: 60, gradeKey: 'up', gradeName: '中品', traits: [] },
  };
  life.newLife(st);
  const l = life.ensure(st);

  const ticks = [];      // 每沙漏格一条
  const cards = [];      // 每张卡一条（带真实发生时刻 ms）
  const budget = { tick: 0, card: 0, year: 0, hop: 0 };
  let t = 0;
  let guard = 0;
  let nextHop = profile === 'explore' ? 90000 : Infinity; // 90 秒后才开始乱逛
  const hopScenes = ['plaza', 'library', 'sword', 'forest', 'alchemy', 'realm'];

  while (!life.isDead(st) && t < HOUR_MS && guard < 400) {
    guard += 1;
    const yearBefore = l.year;
    const tickAt = t;
    t += TICK_MS;                      // loop 里就是这一句（scenes.js:6219）
    budget.tick += TICK_MS;
    life.spend(st, 1);
    const flow = l.year - yearBefore;

    // 沙漏翻年后的那一抽
    let card = life.drawEvent(st, 'map');
    if (card) {
      const c = consumeCard(st, card, rng);
      const at = t;
      const cost = cardCost(card, st);
      cards.push({ at, minute: Math.floor(at / 60000), year: l.year, scene: 'map', id: card.id, title: card.title || card.kicker || card.id, ...c });
      t += cost;
      budget.card += cost;
      if (life.isDead(st)) { ticks.push({ year: l.year, flow, cards: 1, chars: c.chars, opts: c.opts, at: tickAt }); break; }
    }

    // 年度牌：三张里选一张（pickYear 只结算，不再推年；闭关类会自己 spend）
    const opts = life.yearChoices(st);
    if (opts.length) {
      const pick = opts[Math.floor(rng() * opts.length)];
      let lines = [];
      try {
        const r = life.pickYear(st, pick.id, life.yearFlowOf(st));
        lines = (r && r.lines) || [];
      } catch (e) { fxErrors.push(`year:${pick.id}: ${e.message}`); }
      const cost = YEAR_CARD_MS + textLen(lines.join('')) / READ_CPS * 1000;
      t += cost;
      budget.year += cost;
    }

    // 主动乱逛：每 2 分钟换一个地点，落地再抽一次（scenes.js:1544）
    if (profile === 'explore' && t >= nextHop && !life.isDead(st)) {
      const scene = hopScenes[Math.floor(rng() * hopScenes.length)];
      t += SCENE_MS;
      budget.hop += SCENE_MS;
      const c2 = life.drawEvent(st, scene);
      if (c2) {
        const c = consumeCard(st, c2, rng);
        const cost = cardCost(c2, st);
        cards.push({ at: t, minute: Math.floor(t / 60000), year: l.year, scene, id: c2.id, title: c2.title || c2.kicker || c2.id, ...c });
        t += cost;
        budget.card += cost;
      }
      nextHop = t + 120000;
    }

    ticks.push({ year: l.year, flow, cards: card ? 1 : 0, at: tickAt });
  }

  const endMinute = Math.min(60, Math.floor(t / 60000));
  const inHour = cards.filter((c) => c.at <= HOUR_MS);
  return {
    profile,
    endYear: l.year,
    endSpan: l.span,
    dead: life.isDead(st),
    endMinute,
    cards: inHour,
    ticks,
    budget,
    totalCards: inHour.length,
    totalOpts: inHour.reduce((n, c) => n + c.opts, 0),
    totalChars: inHour.reduce((n, c) => n + c.chars, 0),
  };
}

/* ---------- 跑 ---------- */
const runs = [];
for (let i = 0; i < RUNS; i++) {
  runs.push(runOne('idle'));
  runs.push(runOne('explore'));
}

console.log('== A-12 · 首小时脚本 v2 ==');
console.log(`参数：runs/档=${RUNS} seed=${SEED} TICK=60s 阅读=${(READ_CPS * 60).toFixed(0)}字/分 选项=${OPT_MS}ms 年度牌=${YEAR_CARD_MS}ms 转场=${SCENE_MS}ms`);
console.log(`引擎：src/life.js（EVENTS=${life.EVENTS.length}）`);
const ageBands = (pool, lo, hi) => pool.filter((e) => (!e.ageMin || e.ageMin <= hi) && (!e.ageMax || e.ageMax >= lo)).length;
console.log(`0–24 岁可用事件卡：全池 ${ageBands(life.EVENTS, 16, 24)} 张；map 场景 ${ageBands(life.EVENTS.filter((e) => e.scenes && (e.scenes.includes('map') || e.scenes.includes('any'))), 16, 24)} 张`);
console.log(`卡池场景分布（0–24 岁）：` + ['map', 'gate', 'plaza', 'library', 'alchemy', 'sword', 'forest', 'realm', 'tribulation']
  .map((s) => `${s}=${ageBands(life.EVENTS.filter((e) => e.scenes && (e.scenes.includes(s) || e.scenes.includes('any'))), 16, 24)}`).join(' '));
console.log('');

for (const profile of ['idle', 'explore']) {
  const rs = runs.filter((r) => r.profile === profile);
  const avg = (f) => rs.reduce((n, r) => n + f(r), 0) / rs.length;
  const years = rs.map((r) => r.endYear).sort((a, b) => a - b);
  const deaths = rs.filter((r) => r.dead).length;
  console.log(`-- ${profile} --`);
  console.log(`一世 60 分钟走到：年 ${years[0]}–${years[years.length - 1]}（中位 ${years[Math.floor(years.length / 2)]}），60 分钟内大限 ${deaths}/${rs.length}`);
  console.log(`事件卡 ${fmt(avg((r) => r.totalCards))} 张 / 选项 ${fmt(avg((r) => r.totalOpts))} 个 / 正文 ${fmt(avg((r) => r.totalChars), 0)} 字（均值，单世）`);
  const b = rs.reduce((acc, r) => {
    acc.tick += r.budget.tick; acc.card += r.budget.card; acc.year += r.budget.year; acc.hop += r.budget.hop;
    return acc;
  }, { tick: 0, card: 0, year: 0, hop: 0 });
  const bt = b.tick + b.card + b.year + b.hop;
  const ticksN = avg((r) => r.ticks.length);
  console.log(`沙漏格 ${fmt(ticksN)} 次/世；时间去向：沙漏 ${fmt(b.tick / bt * 100, 0)}% · 读卡 ${fmt(b.card / bt * 100, 0)}% · 年度牌 ${fmt(b.year / bt * 100, 0)}% · 转场 ${fmt(b.hop / bt * 100, 0)}%`);
  const perMin = (m) => rs.reduce((n, r) => n + r.cards.filter((c) => c.minute === m).length, 0) / rs.length;
  const perMinChars = (m) => rs.reduce((n, r) => n + r.cards.filter((c) => c.minute === m).reduce((x, c) => x + c.chars, 0), 0) / rs.length;
  const perMinOpts = (m) => rs.reduce((n, r) => n + r.cards.filter((c) => c.minute === m).reduce((x, c) => x + c.opts, 0), 0) / rs.length;
  const yearAt = (m) => {
    const v = rs.map((r) => {
      let y = 16;
      for (const t of r.ticks) { if (t.at <= m * 60000) y = t.year; else break; }
      return y;
    }).sort((a, b) => a - b);
    return `${v[0]}–${v[v.length - 1]}`;
  };
  console.log(`| 分钟 | 年龄(区间) | 事件卡 | 选项 | 正文 | 累计正文 |`);
  console.log(`|---|---|---|---|---|---|`);
  let acc = 0;
  for (let m = 0; m <= 60; m++) {
    const n = perMin(m), o = perMinOpts(m), c = perMinChars(m);
    acc += c;
    console.log(`| ${m} | ${yearAt(m)} | ${fmt(n)} | ${fmt(o)} | ${fmt(c, 0)} | ${fmt(acc, 0)} |`);
  }
  console.log('');
  const marks = ['o_pick', 'g_pick', 'w_pick', 'fate', 'b1', 'b2', 'b3', 'b4'];
  const firstMin = (pred) => {
    const arr = [];
    for (const r of rs) {
      const c = r.cards.find(pred);
      if (c) arr.push(c.minute);
    }
    if (!arr.length) return '未出现';
    arr.sort((a, b) => a - b);
    return `首见中位 ${arr[Math.floor(arr.length / 2)]} 分（${arr[0]}–${arr[arr.length - 1]}），${arr.length}/${rs.length} 世`;
  };
  const firstAge = (pred) => {
    const arr = [];
    for (const r of rs) {
      const c = r.cards.find(pred);
      if (c) arr.push(c.year);
    }
    if (!arr.length) return '未出现';
    arr.sort((a, b) => a - b);
    return `中位 ${arr[Math.floor(arr.length / 2)]} 岁（${arr[0]}–${arr[arr.length - 1]}）`;
  };
  console.log(`出身卡（o_pick）：${firstMin((c) => c.id === 'o_pick')}`);
  console.log(`立愿卡（goal_pick）：${firstMin((c) => c.id === 'goal_pick')}`);
  console.log(`择路卡（w_pick）：${firstMin((c) => c.id === 'w_pick')} · ${firstAge((c) => c.id === 'w_pick')}`);
  console.log(`命里人（fate*）：${firstMin((c) => /^fate/.test(c.id))}`);
  console.log(`主线幕（s\\d\\d_*）：${firstMin((c) => /^s\d\d_/.test(c.id))} · ${firstAge((c) => /^s\d\d_/.test(c.id))}`);
  console.log(`章节签名卡（ch*）：${firstMin((c) => /^ch\d/.test(c.id))} · ${firstAge((c) => /^ch\d/.test(c.id))}`);
  console.log(`账本开头（lg_*）：${firstMin((c) => /^lg_/.test(c.id))} · ${firstAge((c) => /^lg_/.test(c.id))}`);
  const top = new Map();
  for (const r of rs) for (const c of r.cards) top.set(c.id, (top.get(c.id) || 0) + 1);
  console.log(`最高频卡：${[...top.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${k}×${v}`).join(' ')}`);
  console.log('');
  const sample = rs[0];
  console.log(`样本一世的卡序（${profile} · 年 ${sample.endYear} · ${sample.totalCards} 张）：`);
  for (const c of sample.cards) {
    console.log(`  ${String(c.minute).padStart(2, '0')}分 年${c.year} ${c.scene.padEnd(8)} ${c.id.padEnd(14)} ${String(c.opts)}选 ${String(c.chars).padStart(3)}字  ${c.title}`);
  }
  console.log('');
}

console.log(`年度牌样本（三张一组，实时数据）：`);
for (const o of life.yearChoices(life.newLife())) console.log(`  - ${o.t}｜${o.s}${o.note ? `｜${o.note}` : ''}`);
console.log('');
console.log(`fx 抛错 ${fxErrors.length} 次`);
for (const e of fxErrors.slice(0, 10)) console.log(`  ! ${e}`);
process.exit(0);
