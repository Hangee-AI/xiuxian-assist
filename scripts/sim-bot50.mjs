/**
 * 剑狱 · 固定种子 autoplay 抽样（可并行、可断点续跑）
 * 用法：node scripts/sim-bot50.mjs 50 [weapon] [workers]
 * 每跑完一局立刻追加到 art-refs/verify/sim50-rows.jsonl，进程被杀也能续。
 * 依赖：dungeon.html 在 8124 端口、Chrome 调试口（CDP_BASE）与 ?test=1 的 __lxTest.bot。
 */
import fs from 'node:fs';
const BASE = process.env.CDP_BASE || 'http://127.0.0.1:9334';
const PAGE = process.env.PAGE_URL || 'http://127.0.0.1:8124/dungeon.html?test=1';
const N = +(process.argv[2] || 50);
const WEAPON = process.argv[3] || 'sword';
const WORKERS = Math.max(1, +(process.argv[4] || process.env.WORKERS || 1));
/* 境界：不传按空档（练气/筑基）跑；REALM=2/3 分别是金丹/元婴。
   剑狱的层门槛按境界结算，空档角色在第二层会被煞气压死，抽样必须写明境界。 */
const REALM = process.env.REALM != null && process.env.REALM !== '' ? +process.env.REALM : null;
const ROWS = process.env.OUT || ('art-refs/verify/sim50-rows' + (REALM != null ? '-realm' + REALM : '') + '.jsonl');
const ARMS = new Set(['armsEdge', 'armsSwift', 'armsReach', 'armsHeavy', 'armsBreak', 'armsBlood', 'armsBleed', 'armsKill']);

const done = new Set();
if (fs.existsSync(ROWS)) for (const line of fs.readFileSync(ROWS, 'utf8').split('\n')) {
  if (!line.trim()) continue;
  try { done.add(JSON.parse(line).seed); } catch (e) {}
}
const seeds = Array.from({ length: N }, (_, i) => i + 1).filter(s => !done.has(s));
if (!seeds.length) { console.error('all seeds done'); }

async function openPage() {
  const t = await (await fetch(BASE + '/json/new?' + encodeURIComponent(PAGE + '&v=' + Date.now()), { method: 'PUT' })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  let id = 0;
  const pend = new Map();
  const errs = [];
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
    else if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  };
  const send = (m, p = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
  /* 页面/浏览器中途死掉时，未返回的 CDP 调用不能永远挂着：
     统一用 __closed 唤醒，让 worker 直接退出，由外层重开浏览器续跑。 */
  ws.onclose = () => { for (const [, r] of pend) r({ __closed: true }); pend.clear(); };
  const ev = async x => {
    /* 120s 硬超时：某一局若卡进异常循环，别把整批 50 局一起拖死。 */
    const r = await send('Runtime.evaluate', { expression: x, returnByValue: true, timeout: 120000 });
    if (r && r.__closed) throw new Error('CDP closed');
    if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text);
    return r.result?.result?.value;
  };
  await new Promise(r => ws.onopen = r);
  await send('Runtime.enable');
  await send('Page.bringToFront');
  await new Promise(r => setTimeout(r, 8000));
  /* 每批都从干净的本地进度起步：只留本批注入的灵墟境界，避免上一批的
     回魂香/元宝/图鉴把这一批抬高。 */
  await ev('localStorage.clear()');
  if (REALM != null) {
    const DAO = [0, 80, 200, 380, 560][REALM] || 0;
    const save = { merit: DAO, life: { realm: REALM, lingshi: 50, wu: 0, karma: 0, bag: {}, bornAt: 1 } };
    await ev('localStorage.setItem("lingxu.save.v1",' + JSON.stringify(JSON.stringify(save)) + ')');
  }
  await send('Page.reload', { ignoreCache: true });
  await new Promise(r => setTimeout(r, 9000));
  /* 抽样只走逻辑：粒子压到 10%，不改变任何战斗数值，只减少更新开销。 */
  try { await ev('__lxTest.setDensity(10)') } catch (e) {}
  return { ws, ev, errs, id: t.id };
}

async function worker(id, list) {
  const p = await openPage();
  try {
    for (const s of list) {
      try {
        const r = JSON.parse(await p.ev('JSON.stringify(__lxTest.bot(' + s + ',"' + WEAPON + '"))'));
        fs.appendFileSync(ROWS, JSON.stringify(r) + '\n');
      } catch (e) {
        const msg = String(e && e.message || e);
        /* 浏览器死了不是这一局的成绩：不落行，直接让外层重开后续跑。 */
        if (msg.includes('CDP closed')) throw e;
        fs.appendFileSync(ROWS, JSON.stringify({ seed: s, error: msg, victory: false, dead: false, clearedLayers: 0, picks: [], offers: [] }) + '\n');
      }
      console.error('done seed', s, 'total', done.size + 1);
    }
  } finally {
    p.ws.close();
    /* 关掉这一局的标签页：旧页留着会在后台跑完并回写灵墟存档，污染下一批抽样。 */
    try { await fetch(BASE + '/json/close/' + p.id) } catch (e) {}
  }
  return p.errs;
}

const buckets = Array.from({ length: WORKERS }, () => []);
seeds.forEach((s, i) => buckets[i % WORKERS].push(s));
const errsAll = [];
await Promise.all(buckets.filter(b => b.length).map((b, i) => worker(i, b).then(e => errsAll.push(...e)).catch(e => errsAll.push(String(e)))));

const rows = fs.readFileSync(ROWS, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)).sort((a, b) => a.seed - b.seed);
const clear = rows.filter(r => r.victory).length;
const avg = rows.reduce((a, r) => a + r.clearedLayers, 0) / rows.length;
const byLayer = {};
for (const r of rows) if (r.dead) byLayer[r.deathLayer] = (byLayer[r.deathLayer] || 0) + 1;
const picks = {};
let armsTotal = 0, armsRuns = 0;
for (const r of rows) {
  let n = 0;
  for (const pc of r.picks) { picks[pc.id] = (picks[pc.id] || 0) + 1; if (ARMS.has(pc.id)) n++; }
  armsTotal += n;
  if (n >= 2) armsRuns++;
}
const summary = {
  n: rows.length, weapon: WEAPON, realm: REALM,
  clear, clearRate: +(clear / rows.length).toFixed(3),
  avgLayers: +avg.toFixed(2),
  deathsByLayer: byLayer,
  timeouts: rows.filter(r => r.timeoutLayer).length,
  armsTotal, armsRuns,
  namedArms: { changfeng: picks.armsReach || 0, qingshen: picks.armsSwift || 0, mofeng: picks.armsEdge || 0 },
  topPicks: Object.entries(picks).sort((a, b) => b[1] - a[1]).slice(0, 12),
  errs: errsAll.slice(0, 3),
};
console.log(JSON.stringify(summary, null, 1));
if (rows.length >= N) fs.writeFileSync('art-refs/verify/sim50-' + WEAPON + (REALM != null ? '-realm' + REALM : '') + '-summary.json', JSON.stringify(summary, null, 2));
