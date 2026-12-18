/* W7-E4 卡面自检 + cards.json / cards.md 生成
 * 检查：14 条链 / 44 张卡（14 开头 + 30 回响；每条 2–3 张回响）、字段只用既有字段、
 *       id/标题唯一、无 E1 的 a2e15_/w7-e* artKey、禁用词 0、孤链 3 年内 ≥2 条回响。
 * 用法：node docs/review/w7/E4/tools/audit-cards.mjs [--json=out.json] [--md=out.md]
 */
import fs from 'node:fs';
import * as life from '../../../../../src/life.js';

const args = process.argv.slice(2);
const val = (k) => { const a = args.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : ''; };
const JSON_OUT = val('json');
const MD_OUT = val('md');
const CHAINS = ['jiezhi', 'tiepeng', 'yusan', 'zhiye', 'mingtie', 'biaogi', 'shiqing', 'muxia', 'zhusha', 'duanyu', 'luhui', 'shaishu', 'muchi', 'fenli'];
const ALLOWED_OPENER = new Set(['id', 'once', 'sig', 'scenes', 'ageMin', 'ageMax', 'title', 'body', 'opts']);
const ALLOWED_OPENER_OPT = new Set(['t', 'ledger', 'cond', 'res', 'fx']);
const ALLOWED_RETURN = new Set(['title', 'branch', 'body', 'opts']);
const ALLOWED_RETURN_OPT = new Set(['t', 'cond', 'res', 'fx']);
const BANNED = /仿佛|宛如|不禁|顿时|似乎|像是|仿佛在说|这一刻|刹那|命运|宿命|齿轮|救赎|怅然|释然|释怀|心底最柔软的地方|某种意义|微微|轻轻|淡淡|渐渐|缓缓|默默|悄悄/g;
const cjk = (s) => (String(s).match(/[\u4e00-\u9fff]/g) || []).length;
const src = (fn) => { try { return String(fn || ''); } catch { return ''; } };
const hasNext = (fn) => /(^|[^.\w])next\s*\(/.test(src(fn));
const hasSettle = (fn) => /ledgerSettle\s*\(/.test(src(fn));
const hasLedgerAdd = (fn) => /ledgerAdd\s*\(/.test(src(fn));
const KIND_NAME = { deed: '行', bond: '缘', evil: '业', omen: '兆' };

function effectOf(fn) {
  const s = src(fn);
  const out = [];
  const add = (x) => { if (x && !out.includes(x)) out.push(x); };
  for (const m of s.matchAll(/spend\(\s*s\s*,\s*(\d+)\s*\)/g)) add(`寿元 −${m[1]} 年`);
  for (const m of s.matchAll(/spendLingshi\(\s*s\s*,\s*(\d+)\s*\)/g)) add(`灵石 −${m[1]}`);
  for (const m of s.matchAll(/addLingshi\(\s*s\s*,\s*(\d+)\s*\)/g)) add(`灵石 +${m[1]}`);
  for (const m of s.matchAll(/gainMerit\(\s*s\s*,\s*(\d+)\s*\)/g)) add(`道行 +${m[1]}`);
  for (const m of s.matchAll(/addFavor\(\s*s\s*,\s*'([^']+)'\s*,\s*(-?\d+)\s*\)/g)) add(`亲疏(${m[1]}) ${Number(m[2]) >= 0 ? '+' : ''}${m[2]}`);
  for (const m of s.matchAll(/addItem\(\s*s\s*,\s*'([^']+)'\s*,\s*(\d+)\s*\)/g)) add(`物品(${m[1]}) +${m[2]}`);
  for (const m of s.matchAll(/log\(\s*s\s*,\s*'([a-z]+)'\s*,\s*'([^']+)'\s*\)/g)) add(`编年史·${KIND_NAME[m[1]] || m[1]}：${m[2]}`);
  if (/ledgerAdd\s*\(/.test(s)) add('记一笔账');
  if (/ledgerSettle\s*\(/.test(s)) add('账清');
  for (const m of s.matchAll(/next\s*\(/g)) { add('挂下一笔'); break; }
  if (/e\.shown\s*=\s*-99/.test(s)) add('延期');
  return out;
}

function freshState() {
  const s = {
    merit: 0, done: {},
    spirit: { element: 'water', subElement: 'metal', quality: '中品', grade: 1, traits: [] },
    life: null,
  };
  const l = life.ensure(s);
  l.year = 24; l.span = 90; l.realm = 1; l.lingshi = 999;
  l.bag.pill = 3; l.bag.herb = 5; l.bag.charm = 3;
  return s;
}

const issues = [];
const at = (id, issue) => issues.push({ id, issue });
const openerOut = [];
const returnOut = [];
const chainOut = [];
let totalCards = 0;

for (const chain of CHAINS) {
  const opener = life.LEDGER_OPENERS.find((o) => o.id === `lg_${chain}_open`);
  const returns = life.LEDGER_RETURNS[chain] || [];
  if (!opener) { at(chain, '缺开头卡'); continue; }
  if (!Array.isArray(returns) || returns.length < 2 || returns.length > 3) at(chain, `回响张数 ${returns.length} 不在 2–3`);
  totalCards += 1 + returns.length;

  for (const k of Object.keys(opener)) if (!ALLOWED_OPENER.has(k)) at(opener.id, `新增字段 ${k}`);
  if (!/^lg_[a-z0-9]+_open$/.test(opener.id)) at(opener.id, 'id 不是 lg_<chain>_open');
  if (opener.once !== true) at(opener.id, 'once 不是 true');
  if (opener.sig !== true) at(opener.id, 'sig 不是 true');
  if (!Array.isArray(opener.scenes) || !opener.scenes.length) at(opener.id, '缺 scenes');
  if (!Number.isFinite(opener.ageMin) || !Number.isFinite(opener.ageMax)) at(opener.id, '缺 ageMin/ageMax');
  if (!opener.title || !opener.body) at(opener.id, '缺 title/body');
  if ((opener.opts || []).length !== 3) at(opener.id, `选项数 ${(opener.opts || []).length} ≠ 3`);
  const ledgerOpts = (opener.opts || []).filter((o) => o.ledger);
  if (!ledgerOpts.length) at(opener.id, '没有 ledger:1 选项');
  if (ledgerOpts.length === 3) at(opener.id, '三个选项全记账');
  for (const o of opener.opts || []) {
    for (const k of Object.keys(o)) if (!ALLOWED_OPENER_OPT.has(k)) at(opener.id, `新增选项字段 ${k}`);
    if (!o.t || !o.res || typeof o.fx !== 'function') at(opener.id, '选项缺 t/res/fx');
    if (o.ledger && !hasLedgerAdd(o.fx)) at(opener.id, '标 ledger:1 却没 ledgerAdd');
    if (!o.ledger && hasLedgerAdd(o.fx)) at(opener.id, 'ledgerAdd 却没标 ledger:1');
  }
  if ('cg' in opener || 'artKey' in opener) at(opener.id, '出现了 cg/artKey（本卡不占 B2 图位）');
  const opText = [opener.title, opener.body, ...(opener.opts || []).map((o) => `${o.t}${o.res}`)].join('');

  returns.forEach((card, i) => {
    for (const k of Object.keys(card)) if (!ALLOWED_RETURN.has(k)) at(`${chain}[${i}]`, `新增字段 ${k}`);
    if (!card.title || !card.body) at(`${chain}[${i}]`, '缺 title/body');
    if ('cg' in card || 'artKey' in card) at(`${chain}[${i}]`, '出现了 cg/artKey');
    const bodyStr = typeof card.body === 'function' ? '（函数正文）' : card.body;
    const text = [card.title, bodyStr, ...(card.opts || []).map((o) => `${o.t}${o.res}`)].join('');
    if (typeof card.body === 'string') {
      const b = [...new Set(text.match(BANNED) || [])];
      if (b.length) at(`${chain}[${i}]`, `禁用词：${b.join('/')}`);
    }
    (card.opts || []).forEach((o) => {
      for (const k of Object.keys(o)) if (!ALLOWED_RETURN_OPT.has(k)) at(`${chain}[${i}]`, `新增选项字段 ${k}`);
      if (!o.t || !o.res || typeof o.fx !== 'function') at(`${chain}[${i}]`, '选项缺 t/res/fx');
    });
    const isLast = i === returns.length - 1;
    const anyBranch = returns.some((c) => c.branch);
    if (anyBranch) {
      // 分岔/三幕：前两幕至少各有 2 个 next；末幕全 settle、不再 next
      const last = returns[returns.length - 1];
      if (isLast) {
        for (const o of last.opts || []) {
          if (!hasSettle(o.fx)) at(`${chain}[${i}]`, '末幕选项没有 ledgerSettle');
          if (hasNext(o.fx)) at(`${chain}[${i}]`, '末幕选项仍在 next');
        }
      } else {
        const nn = (card.opts || []).filter((o) => hasNext(o.fx)).length;
        if (nn < 2) at(`${chain}[${i}]`, `第 ${i + 1} 幕只有 ${nn} 个 next（应 ≥2）`);
      }
    } else if (isLast) {
      for (const o of card.opts || []) {
        if (!hasSettle(o.fx)) at(`${chain}[${i}]`, '末幕选项没有 ledgerSettle');
        if (hasNext(o.fx)) at(`${chain}[${i}]`, '末幕选项仍在 next');
      }
    } else {
      const nn = (card.opts || []).filter((o) => hasNext(o.fx)).length;
      if (nn < 2) at(`${chain}[${i}]`, `第一幕只有 ${nn} 个 next（应 ≥2）`);
    }
    returnOut.push({
      chain, stage: i + 1, title: card.title, branch: card.branch || null,
      body: typeof card.body === 'string' ? card.body : '（函数正文）',
      bodyCJK: typeof card.body === 'string' ? cjk(card.body) : null,
      opts: (card.opts || []).map((o, k) => ({ n: k + 1, t: o.t, res: o.res, effects: effectOf(o.fx) })),
    });
  });

  const opBanned = [...new Set(opText.match(BANNED) || [])];
  if (opBanned.length) at(opener.id, `禁用词：${opBanned.join('/')}`);

  // 孤链：开头选 ledger 选项后，3 年内应弹 ≥2 张回响（只验时间与闭合，不改数据）
  let selfCheck = { ok: false, echoes: [], years: [] };
  const firstLedger = opener.opts.find((o) => o.ledger && (!o.cond || o.cond(freshState())));
  if (firstLedger) {
    const s = freshState();
    try {
      firstLedger.fx(s);
      const l = life.ensure(s);
      const seenTitles = new Set();
      const openedAt = l.year;
      for (let y = openedAt; y <= openedAt + 3; y++) {
        l.year = y;
        for (const row of l.ledger || []) if (row.due <= y) row.shown = -99;
        for (let guard = 0; guard < 4; guard++) {
          const card = life.ledgerEventFor(s, 'map');
          if (!card || seenTitles.has(card.title)) break;
          seenTitles.add(card.title);
          selfCheck.echoes.push({ title: card.title, year: l.year });
          const o = (card.opts || []).find((x) => !x.cond || x.cond(s));
          if (!o) break;
          o.fx(s);
        }
      }
      const echoYears = selfCheck.echoes.map((x) => x.year - openedAt);
      selfCheck = { ok: selfCheck.echoes.length >= 2, echoes: selfCheck.echoes, years: echoYears };
      if (!selfCheck.ok) at(chain, `孤链 3 年内回响 ${selfCheck.echoes.length} 条（应 ≥2）`);
    } catch (e) {
      at(chain, `孤链模拟抛错：${e.message}`);
    }
  } else {
    at(chain, '找不到可用的 ledger 开头选项');
  }

  chainOut.push({
    chain,
    opener: {
      id: opener.id, title: opener.title, scenes: opener.scenes, ageMin: opener.ageMin, ageMax: opener.ageMax,
      body: opener.body, bodyCJK: cjk(opener.body),
      opts: opener.opts.map((o, k) => ({ n: k + 1, t: o.t, ledger: !!o.ledger, res: o.res, effects: effectOf(o.fx) })),
    },
    returns: returns.map((c) => c.title),
    selfCheck,
  });
  openerOut.push({
    id: opener.id, chain, title: opener.title, scenes: opener.scenes, ageMin: opener.ageMin, ageMax: opener.ageMax,
    body: opener.body, bodyCJK: cjk(opener.body),
    opts: opener.opts.map((o, k) => ({ n: k + 1, t: o.t, ledger: !!o.ledger, res: o.res, effects: effectOf(o.fx) })),
  });
}

/* 标题/ id 去重（EVENTS 内 + 回响标题） */
const eventTitles = new Map();
for (const e of life.EVENTS) eventTitles.set(e.title, (eventTitles.get(e.title) || 0) + 1);
for (const o of openerOut) {
  if (eventTitles.get(o.title) > 1) at(o.id, `标题与既有事件重复：${o.title}`);
  const e = life.EVENTS.find((x) => x.id === o.id);
  if (!e) at(o.id, '开头卡不在 EVENTS 池（未接线）');
}
const allReturnTitles = new Map();
for (const [chain, cards] of Object.entries(life.LEDGER_RETURNS)) {
  for (const c of cards) allReturnTitles.set(c.title, (allReturnTitles.get(c.title) || 0) + 1);
}
for (const r of returnOut) if (allReturnTitles.get(r.title) > 1) at(`${r.chain}[${r.stage - 1}]`, `回响标题重名：${r.title}`);
/* 与 E1 高光卡 id/artKey 不撞：本包不写 a2e15_ / w7-e */
const e1Ids = life.EVENTS.filter((e) => /^a2e15_/.test(e.id));
if (e1Ids.length) {
  // 基线 2d1fa4f 没有 E1；若合并后同存，只检查本包不写 cg
  const bad = CHAINS.flatMap((c) => [life.LEDGER_OPENERS.find((o) => o.id === `lg_${c}_open`), ...(life.LEDGER_RETURNS[c] || [])]).filter((c) => c && c.cg);
  if (bad.length) at('artKey', '本包卡面出现 cg 字段，可能抢 B2 artKey');
}

const bodyCJK = openerOut.reduce((s, x) => s + x.bodyCJK, 0) + returnOut.reduce((s, x) => s + (x.bodyCJK || 0), 0);
const pass = issues.length === 0 && CHAINS.length === 14 && returnOut.length === 30 && totalCards === 44;
const summary = {
  chains: CHAINS.length,
  cards: totalCards,
  openers: openerOut.length,
  returns: returnOut.length,
  returnsByChain: Object.fromEntries(chainOut.map((c) => [c.chain, c.returns.length])),
  bodyCJK,
  issues,
  pass,
};
console.log(`chains=${CHAINS.length} cards=${totalCards} openers=${openerOut.length} returns=${returnOut.length} bodyCJK=${bodyCJK}`);
console.log(`returnsByChain=${JSON.stringify(summary.returnsByChain)}`);
console.log(`孤链3年内≥2回响: ${chainOut.filter((c) => c.selfCheck.ok).length}/${CHAINS.length}`);
console.log(`issues=${issues.length} ${issues.length ? JSON.stringify(issues.slice(0, 8)) : 'NONE'}`);
console.log(`PASS ${pass ? 'ALL' : 'FAIL'} · audit-cards`);

if (JSON_OUT) fs.writeFileSync(JSON_OUT, JSON.stringify({ ...summary, chainList: chainOut, openers: openerOut, returns: returnOut }, null, 2));
if (MD_OUT) {
  const L = [];
  L.push('# W7-E4 回响链 14 条 · 卡面清单');
  L.push('');
  L.push(`> 新增 ${CHAINS.length} 条链 / ${totalCards} 张卡（${openerOut.length} 张开头 + ${returnOut.length} 张回响），每条链 2–3 张回响；正文汉字合计 ${bodyCJK}。`);
  L.push('> 只用既有字段：`id/once/sig/scenes/ageMin/ageMax/title/body/opts`、账本 `kind/who/name/amount/due/scene/note/branch`；不新增系统字段/人物/物品/修为来源；不写 `cg/artKey`。');
  L.push('');
  for (const [i, c] of chainOut.entries()) {
    const o = c.opener;
    L.push(`## ${String(i + 1).padStart(2, '0')} · \`${c.chain}\` — ${o.title}`);
    L.push('');
    L.push(`- **开头 id**：\`${o.id}\` · 年龄 ${o.ageMin}–${o.ageMax} · 场景 \`${o.scenes.join('/')}\` · 正文 ${o.bodyCJK} 汉字`);
    L.push(`- **回响（${c.returns.length} 张）**：${c.returns.map((t) => `「${t}」`).join(' → ')}`);
    L.push(`- **孤链 3 年内回响**：${c.selfCheck.ok ? `PASS（${c.selfCheck.echoes.map((e) => `${e.title}@+${e.year - (c.selfCheck.echoes[0].year - (c.selfCheck.years[0] || 0))}`).join(' / ')}）` : 'FAIL'}`);
    L.push(`- **开头正文**：${o.body}`);
    L.push('- **开头选项**：');
    for (const x of o.opts) L.push(`  ${x.n}. **${x.t}**${x.ledger ? ' · 记账' : ''} —— ${x.res}${x.effects.length ? ` ｜ ${x.effects.join('；')}` : ''}`);
    const rs = returnOut.filter((r) => r.chain === c.chain);
    for (const r of rs) {
      L.push(`- **回响 ${r.stage}「${r.title}」**${r.bodyCJK != null ? `（${r.bodyCJK} 汉字）` : ''}：${r.body}`);
      for (const x of r.opts) L.push(`  ${x.n}. **${x.t}** —— ${x.res}${x.effects.length ? ` ｜ ${x.effects.join('；')}` : ''}`);
    }
    L.push('');
  }
  fs.writeFileSync(MD_OUT, L.join('\n'));
}
if (!pass) process.exitCode = 1;
