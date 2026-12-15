/**
 * A-13 · 12 类结局 · S-06 定局表枚举校验（只读 src，不改任何源码）
 *
 * 用法：
 *   node out/A-13/enum-endings.mjs
 *
 * 三件事：
 *   1) 把 S-06《endings-2-final.md》§1.3 的定局顺序照抄成一份「参考实现」，
 *      跑 §5.5 的 12 + 5 条用例（期望值来自 S-06 原文）。
 *   2) 用 src/life.js 的真实函数（setFlag / flagOf / ledgerAdd / ledgerMood /
 *      daoOf / realmIndex / setDisciple）造 12 个最小状态，看
 *        (a) 参考实现给哪个 key
 *        (b) 当前 src/life.js 的 endingOf 给哪个 key
 *      —— (b) 就是「今天的代码能不能落这一类」的硬证据。
 *   3) 对 9 个判定维度做全量笛卡尔枚举（23,040 组），统计：
 *        每类的「自称条件」命中数 / 实际定局数 / 被更高优先级吃掉的组数，
 *        以及两两同时成立时谁压谁（S-06 §1.3 的短路面）。
 *
 * 说明：参考实现只存在于本脚本，是「按 S-06 复核」的对照物；它不代表 src 现状。
 * S-06 只合到 deliver/S-06（未进 main），全部结论按该分支文件行号引用。
 */
import * as life from '../../src/life.js';
import * as craft from '../../src/craft.js';

/* ============================ 1. S-06 参考实现 ============================ */
/* 行号对 deliver/S-06:docs/lore/endings-2-final.md
 *   §1.3 定局顺序 = L57-L72
 *   dirty 口径    = L75
 *   darkTrack     = L76
 *   §5.4 参考代码 = L265-L295
 */
const darkTrackOf = (l) => ['dan', 'fu', 'zhen'].some(
  (p) => l.craft && l.craft.paths && l.craft.paths[p] && l.craft.paths[p].track === 'dark'
);

const dirtyOf = (state) => {
  const l = life.ensure(state);
  const m = life.ledgerMood(state);
  const due = (l.ledger || []).filter((e) => l.year >= e.due).length;
  return m.refused >= 1 || m.lapsed >= 1 || due >= 2;
};

function endingKeySpec(state) {
  const l = life.ensure(state);
  if (life.flagOf(state, 'departed')) return 'out';            // L58
  const trib = state.tribulation;
  if (!trib) {                                                 // L59
    const d = l.disciple;
    if ((d && d.alive !== false) || life.flagOf(state, 'heir')) return 'heir';
    return null;                                               // L61 无 key
  }
  if (!trib.ok) return 'thunder';                              // L62
  if (life.flagOf(state, 'well_guard')) return 'well';         // L63
  if (life.flagOf(state, 'lamp_keeper')) return 'lamp';        // L64
  const res = (l.story.flags || {}).resolve;
  if (res === 'up' && (l.karma || 0) >= 6 && darkTrackOf(l)) return 'demon'; // L65
  if (res === 'cut') return 'return';                          // L66
  if (res === 'swap') return 'push';                           // L67
  if (res === 'flee') return 'back';                           // L68
  if (res === 'up') return dirtyOf(state) ? 'bound' : 'stele'; // L69-L70
  return 'nameless';                                           // L71
}

/* ============================== 2. 造状态 ============================== */
function mkState() {
  const st = {
    merit: 0, done: {}, sword: null, tribulation: null,
    spirit: { purity: 20, traits: [], gradeName: '中品', rootName: '中品', element: 'metal' },
    life: life.newLife(),
  };
  life.ensure(st);
  return st;
}

const setResolve = (st, v) => life.setFlag(st, 'resolve', v);
const passTrib = (st, extra = {}) => { st.tribulation = { ok: true, rate: 0.5, ...extra }; };
const failTrib = (st) => { st.tribulation = { ok: false, rate: 0.2 }; };
const addDue = (st, n = 2) => {
  const l = life.ensure(st);
  for (let i = 0; i < n; i += 1) {
    life.ledgerAdd(st, { id: `due_${i}`, kind: 'debt', who: 'shen', name: '沈三', amount: 1, due: l.year });
  }
};

/* 12 个最小构造：只用 src 里真实存在的入口 */
const WITNESS = [
  ['stele', '渡劫成 + s13 选「我上去」 + 账干净', (st) => { passTrib(st); setResolve(st, 'up'); }],
  ['return', 's13 选「地脉能不能不填」(resolve=cut)', (st) => { passTrib(st); setResolve(st, 'cut'); }],
  ['push', 's13 选「换一个人上去」(resolve=swap)', (st) => { passTrib(st); setResolve(st, 'swap'); }],
  ['back', 's13 选「我不去」(resolve=flee)', (st) => { passTrib(st); setResolve(st, 'flee'); }],
  ['nameless', '没走过 s13 就登台（resolve 缺失）', (st) => { passTrib(st); }],
  ['thunder', '渡劫失败（tribulation.ok=false）', (st) => { failTrib(st); }],
  ['out', 'GATE_CARD「走出去」(departed=1)', (st) => { life.setFlag(st, 'departed'); }],
  ['bound', 'resolve=up + 2 笔到期账', (st) => { passTrib(st); setResolve(st, 'up'); addDue(st, 2); }],
  ['well', 'flag well_guard（S-02 q2_33 应有，未接线）', (st) => { passTrib(st); life.setFlag(st, 'well_guard'); }],
  ['lamp', 'flag lamp_keeper（S-02 q2_35 应有，未接线）', (st) => { passTrib(st); life.setFlag(st, 'lamp_keeper'); }],
  ['demon', 'resolve=up + karma 6 + 丹门 dark', (st) => {
    passTrib(st); setResolve(st, 'up'); life.ensure(st).karma = 6; craft.learnPath(st, 'dan', 'xie');
  }],
  ['heir', '没登台 + 徒弟活着', (st) => { life.setDisciple(st, { id: 'd_test', name: '测试徒弟' }, []); }],
];

/* ============================== 3. 输出工具 ============================== */
const pad = (s, n) => String(s).padEnd(n);
const padL = (s, n) => String(s).padStart(n);
const pct = (a, b) => (b ? `${(a / b * 100).toFixed(1)}%` : '—');
const OK = (b) => (b ? 'PASS' : 'FAIL');

/* ========================= 4. §5.5 用例（12 + 5） ========================= */
const CASES = [
  ['1', 'departed=1', 'out', (st) => life.setFlag(st, 'departed')],
  ['2', 'tribulation={ok:false}', 'thunder', (st) => failTrib(st)],
  ['3', 'ok + well_guard=1', 'well', (st) => { passTrib(st); life.setFlag(st, 'well_guard'); }],
  ['4', 'ok + lamp_keeper=1', 'lamp', (st) => { passTrib(st); life.setFlag(st, 'lamp_keeper'); }],
  ['5', 'ok + up + karma=6 + dark', 'demon', (st) => { passTrib(st); setResolve(st, 'up'); life.ensure(st).karma = 6; craft.learnPath(st, 'dan', 'xie'); }],
  ['6', "ok + resolve='cut'", 'return', (st) => { passTrib(st); setResolve(st, 'cut'); }],
  ['7', "ok + resolve='swap'", 'push', (st) => { passTrib(st); setResolve(st, 'swap'); }],
  ['8', "ok + resolve='flee'", 'back', (st) => { passTrib(st); setResolve(st, 'flee'); }],
  ['9', 'ok + up + 2 笔 due 账', 'bound', (st) => { passTrib(st); setResolve(st, 'up'); addDue(st, 2); }],
  ['10', 'ok + up + 干净账本', 'stele', (st) => { passTrib(st); setResolve(st, 'up'); }],
  ['11', 'ok + 无 resolve', 'nameless', (st) => passTrib(st)],
  ['12', '无 tribulation + disciple.alive + year>=span', 'heir', (st) => { life.setDisciple(st, { id: 'd_test', name: '测试徒弟' }, []); life.ensure(st).year = 80; }],
  ['C1', 'ok + cut + well_guard=1', 'well', (st) => { passTrib(st); setResolve(st, 'cut'); life.setFlag(st, 'well_guard'); }],
  ['C2', 'ok + up + karma=6 + 2 笔 due 账', 'demon', (st) => { passTrib(st); setResolve(st, 'up'); life.ensure(st).karma = 6; craft.learnPath(st, 'dan', 'xie'); addDue(st, 2); }],
  ['C3', 'ok + up + dirty + lamp_keeper=1', 'lamp', (st) => { passTrib(st); setResolve(st, 'up'); addDue(st, 2); life.setFlag(st, 'lamp_keeper'); }],
  ['C4', 'ok + up + karma=5 + dark', 'stele', (st) => { passTrib(st); setResolve(st, 'up'); life.ensure(st).karma = 5; craft.learnPath(st, 'dan', 'xie'); }],
  ['C5', '无 tribulation + 无徒弟 + 无 heir', 'null', (st) => { life.ensure(st).year = 80; }],
];

console.log('== A-13 · S-06 §5.5 用例（参考实现 vs src 现状） ==');
console.log(`${pad('用例', 5)}${pad('构造', 44)}${pad('期望', 9)}${pad('S-06参考', 10)}${pad('src endingOf', 13)}判定`);
let pass = 0;
for (const [id, label, want, build] of CASES) {
  const st = mkState();
  build(st);
  const got = endingKeySpec(st);
  const cur = life.endingOf(st, !!(st.tribulation && st.tribulation.ok)).key;
  const ok = String(got) === want;
  if (ok) pass += 1;
  console.log(`${pad(id, 5)}${pad(label, 44)}${pad(want, 9)}${pad(String(got), 10)}${pad(cur, 13)}${OK(ok)}`);
}
console.log(`§5.5 用例：${pass}/${CASES.length} PASS`);

/* ============================ 5. 12 个最小构造 ============================ */
console.log('\n== A-13 · 12 类最小构造：S-06 参考 vs src 现状 ==');
console.log(`${pad('key', 10)}${pad('构造路径', 40)}${pad('S-06', 8)}${pad('src endingOf', 13)}src 是否有这一类`);
const SRC_HAS = new Set(['stele', 'return', 'push', 'back', 'nameless', 'thunder', 'out']);
const WITNESS_OUT = [];
for (const [key, label, build] of WITNESS) {
  const st = mkState();
  build(st);
  const got = endingKeySpec(st);
  const cur = life.endingOf(st, !!(st.tribulation && st.tribulation.ok)).key;
  const inCodex = SRC_HAS.has(key);
  WITNESS_OUT.push({ key, label, spec: got, current: cur, srcHas: inCodex });
  console.log(`${pad(key, 10)}${pad(label, 40)}${pad(String(got), 8)}${pad(cur, 13)}${inCodex ? '有分支' : '无分支'}${got === key ? '' : '  参考实现与构造不符!'}`);
}

/* ========================== 6. 全量枚举 23,040 组 ========================== */
const DIMS = {
  departed: [0, 1],
  trib: [null, { ok: false }, { ok: true }],
  well: [0, 1],
  lamp: [0, 1],
  resolve: [null, 'blind', 'up', 'cut', 'swap', 'flee'],
  karma: [0, 5, 6, 9],
  dark: [0, 1],
  dirty: ['clean', 'refused1', 'lapsed1', 'due1', 'due2'],
  disciple: [0, 1],
  heirFlag: [0, 1],
};
const okOf = (v) => !!(v.trib && v.trib.ok);
const isDirty = (v) => v.dirty === 'refused1' || v.dirty === 'lapsed1' || v.dirty === 'due2';
const CLAIMS = {
  out: (v) => !!v.departed,
  heir: (v) => !v.trib && (!!v.disciple || !!v.heirFlag),
  thunder: (v) => !!v.trib && !v.trib.ok,
  well: (v) => okOf(v) && !!v.well,
  lamp: (v) => okOf(v) && !!v.lamp,
  demon: (v) => okOf(v) && v.resolve === 'up' && v.karma >= 6 && !!v.dark,
  return: (v) => okOf(v) && v.resolve === 'cut',
  push: (v) => okOf(v) && v.resolve === 'swap',
  back: (v) => okOf(v) && v.resolve === 'flee',
  bound: (v) => okOf(v) && v.resolve === 'up' && isDirty(v),
  stele: (v) => okOf(v) && v.resolve === 'up' && !isDirty(v),
  nameless: (v) => okOf(v) && (v.resolve === 'blind' || v.resolve === null),
};
const ORDER = ['out', 'heir', 'thunder', 'well', 'lamp', 'demon', 'return', 'push', 'back', 'bound', 'stele', 'nameless'];
const specOf = (v) => ORDER.find((k) => CLAIMS[k](v)) || null;

const keys = Object.keys(DIMS);
const total = keys.reduce((a, k) => a * DIMS[k].length, 1);
const claimN = Object.fromEntries(ORDER.map((k) => [k, 0]));
const gotN = Object.fromEntries(ORDER.map((k) => [k, 0]));
let nullN = 0;
let ambiguous = 0;
const absorb = new Map(); // "winner>loser" -> n
const pairConf = new Map(); // "A|B" -> { both, winner }
let seen = 0;

const vec = {};
(function walk(i) {
  if (i === keys.length) {
    seen += 1;
    const got = specOf(vec);
    const hits = ORDER.filter((k) => CLAIMS[k](vec));
    for (const k of hits) claimN[k] += 1;
    if (got) gotN[got] += 1; else nullN += 1;
    if (hits.length >= 2) {
      ambiguous += 1;
      for (const k of hits) if (k !== got) {
        const key2 = `${got}>${k}`;
        absorb.set(key2, (absorb.get(key2) || 0) + 1);
      }
      for (let a = 0; a < hits.length; a += 1) {
        for (let b = a + 1; b < hits.length; b += 1) {
          const pk = `${hits[a]}|${hits[b]}`;
          const rec = pairConf.get(pk) || { both: 0, winner: got };
          rec.both += 1;
          pairConf.set(pk, rec);
        }
      }
    }
    return;
  }
  const k = keys[i];
  for (const v of DIMS[k]) { vec[k] = v; walk(i + 1); }
})(0);

console.log('\n== A-13 · 全量枚举（9 维 23,040 组，S-06 参考实现） ==');
console.log(`枚举总量 ${seen}；无 key（大限页兜底）${nullN}；同时命中 ≥2 类（由 L57-L72 优先级裁决）${ambiguous}（${pct(ambiguous, total)}）`);
console.log(`${pad('key', 10)}${pad('自称条件命中', 14)}${pad('实际定局', 10)}${pad('被压掉', 10)}`);
for (const k of ORDER) {
  console.log(`${pad(k, 10)}${padL(claimN[k], 12)}${padL(gotN[k], 12)}${padL(claimN[k] - gotN[k], 10)}`);
}

console.log('\n== 优先级短路：「A 压过 B」的组数（仅列 >0，按组数降序） ==');
const absRows = [...absorb.entries()].sort((a, b) => b[1] - a[1]);
for (const [k, n] of absRows) console.log(`  ${pad(k, 22)}${padL(n, 7)} 组`);

/* ====================== 7. 当前 src 的 7 类是否仍可达 ====================== */
/* 只证明「src 有这条分支」，可达性由 sim.mjs 的 300 世表给。 */
console.log('\n== A-13 · src 现状：endingOf 的 key 集合 ==');
const SRC_KEYS = [];
for (const [key, , build] of WITNESS) {
  const st = mkState();
  build(st);
  const cur = life.endingOf(st, !!(st.tribulation && st.tribulation.ok)).key;
  if (!SRC_KEYS.includes(cur)) SRC_KEYS.push(cur);
}
console.log(`src endingOf 在 12 个构造上返回的 key：${SRC_KEYS.sort().join(', ')}（${SRC_KEYS.length} 种）`);
console.log('S-06 定稿 12 类：bound/demon/well/lamp/heir 五个 key 在 src/life.js:6508-6618 里没有分支。');
console.log('（行号对 src/life.js 当前 acc01e5；S-06 未合入 main，报告里统一标「按 deliver/S-06 复核」。）');

/* 机器可读汇总 */
console.log('\n__JSON__');
console.log(JSON.stringify({
  specCases: { total: CASES.length, pass },
  witness: WITNESS_OUT,
  enum: { total, nullN, ambiguous, claimN, gotN, absorb: absRows, pairs: [...pairConf.entries()].map(([k, v]) => ({ pair: k, both: v.both, winner: v.winner })) },
  srcKeys: SRC_KEYS.sort(),
}, null, 2));
