/* W7-E5 卡面自检 + cards.json / cards.md 生成
 * 检查：12 人 ×（初遇 + 共事 + 了结 + 名场面）= 48 张；字段只用既有字段；
 *       名场面 500–800 汉字、3 选项、立绘/CG 位；回响链 3 年内闭合；禁词/桥段去重。
 * 用法：node docs/review/w7/E5/tools/audit-cards.mjs [--json=out.json] [--md=out.md]
 */
import fs from 'node:fs';
import * as life from '../../../../../src/life.js';

const args = process.argv.slice(2);
const val = (k) => { const a = args.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : ''; };
const JSON_OUT = val('json');
const MD_OUT = val('md');
const BANNED = /仿佛|宛如|不禁|顿时|似乎|像是|仿佛在说|这一刻|刹那|命运|宿命|齿轮|救赎|怅然|释然|释怀|心底最柔软的地方|某种意义|微微|轻轻|淡淡|渐渐|缓缓|默默|悄悄/g;
const cjk = (s) => (String(s).match(/[\u4e00-\u9fff]/g) || []).length;
const src = (fn) => { try { return String(fn || ''); } catch { return ''; } };
const hasNext = (fn) => /(^|[^.\w])next\s*\(/.test(src(fn));
const hasSettle = (fn) => /ledgerSettle\s*\(/.test(src(fn));
const hasLedgerAdd = (fn) => /ledgerAdd\s*\(/.test(src(fn));
const KIND_NAME = { deed: '行', bond: '缘', evil: '业', omen: '兆' };

const ROSTER = [
  { person: 'shen', name: '沈三', chain: 'e5shen', nameId: 'w75_shen' },
  { person: 'qingwu', name: '青梧', chain: 'e5qingwu', nameId: 'w75_qingwu' },
  { person: 'baitang', name: '白棠', chain: 'e5baitang', nameId: 'w75_baitang' },
  { person: 'xiao', name: '小满', chain: 'e5xiao', nameId: 'w75_xiao' },
  { person: 'peiqi', name: '裴七', chain: 'e5peiqi', nameId: 'w75_peiqi' },
  { person: 'zhouyan', name: '周砚', chain: 'e5zhouyan', nameId: 'w75_zhouyan' },
  { person: 'zhao', name: '赵阈', chain: 'e5zhao', nameId: 'w75_zhao' },
  { person: 'jiangyi', name: '绛衣', chain: 'e5jiangyi', nameId: 'w75_jiangyi' },
  { person: 'swordmaid', name: '守剑婢', chain: 'e5swordmaid', nameId: 'w75_swordmaid' },
  { person: 'lib_clerk', name: '老执事', chain: 'e5libclerk', nameId: 'w75_libclerk' },
  { person: 'zongzhu', name: '宗主', chain: 'e5zongzhu', nameId: 'w75_zongzhu' },
  { person: 'herb_keeper', name: '姜蘅（阿蘅）', chain: 'e5jiangheng', nameId: 'w75_jiangheng' },
];
const ALLOWED_OPENER = new Set(['id', 'once', 'sig', 'scenes', 'ageMin', 'ageMax', 'title', 'body', 'opts']);
const ALLOWED_OPENER_OPT = new Set(['t', 'ledger', 'cond', 'res', 'fx']);
const ALLOWED_RETURN = new Set(['title', 'branch', 'body', 'opts']);
const ALLOWED_RETURN_OPT = new Set(['t', 'cond', 'res', 'fx']);
const ALLOWED_EVENT = new Set(['id', 'once', 'scenes', 'who', 'art', 'cg', 'ageMin', 'ageMax', 'kicker', 'title', 'body', 'opts']);
const ALLOWED_EVENT_OPT = new Set(['t', 'cond', 'res', 'fx']);
const BRIDGES = [
  '名册上那道墨', '锅底', '钟绳', '布鞋', '第九百级', '玉扣', '剑脊', '拓纸', '剑鞘里的信', '指印',
  '雨里换剑', '剑鸣', '断口上的旧缺口', '井里敲', '崖缝', '七步', '半块干粮', '水里的左手', '半笛',
  '劈歪', '半炷香', '雷光', '借你一剑引雷', '指骨', '水洼', '竹帚', '锈住的剑', '没烧完的纸',
  '碗底两枚', '空白页', '嫁接口', '剪口', '分株', '风箱', '淬火桶', '旧伞', '值夜签', '名帖',
  '镖旗', '画像', '木匣', '朱砂', '漏雨', '补瓦', '炉灰', '竹席', '晒书', '乌木尺', '红纸包',
];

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
  for (const m of s.matchAll(/log\(\s*s\s*,\s*'([a-z]+)'\s*,\s*'([^']+)'\s*(?:,\s*'[^']+'\s*)?\)/g)) add(`编年史·${KIND_NAME[m[1]] || m[1]}：${m[2]}`);
  if (hasLedgerAdd(s)) add('记一笔账');
  if (hasSettle(s)) add('账清');
  if (hasNext(s)) add('挂下一笔');
  if (/e\.shown\s*=\s*-99/.test(s)) add('延期');
  return out;
}

function freshState() {
  const s = { merit: 0, done: {}, spirit: { element: 'water', subElement: 'metal', quality: '中品', grade: 1, traits: [] }, life: null };
  const l = life.ensure(s);
  l.year = 24; l.span = 90; l.realm = 1; l.lingshi = 999;
  l.bag.pill = 3; l.bag.herb = 5; l.bag.charm = 3;
  return s;
}

const issues = [];
const at = (id, issue) => issues.push({ id, issue });
const people = [];
const allEventTitles = new Map();
for (const e of life.EVENTS) allEventTitles.set(e.title, (allEventTitles.get(e.title) || 0) + 1);
const allReturnTitles = new Map();
for (const [, cards] of Object.entries(life.LEDGER_RETURNS)) for (const c of cards || []) allReturnTitles.set(c.title, (allReturnTitles.get(c.title) || 0) + 1);

let totalCards = 0;
let nameBodyCJK = 0;
let chainBodyCJK = 0;

for (const r of ROSTER) {
  const openerId = `lg_${r.chain}_open`;
  const opener = life.LEDGER_OPENERS.find((o) => o.id === openerId);
  const returns = life.LEDGER_RETURNS[r.chain] || [];
  const nameCard = life.EVENTS.find((e) => e.id === r.nameId);
  if (!opener) { at(openerId, '缺开头卡'); continue; }
  if (returns.length !== 2) at(r.chain, `回响张数 ${returns.length} ≠ 2`);
  if (!nameCard) { at(r.nameId, '缺名场面卡'); continue; }
  totalCards += 1 + returns.length + 1;

  /* ---- 初遇（开头） ---- */
  for (const k of Object.keys(opener)) if (!ALLOWED_OPENER.has(k)) at(opener.id, `新增字段 ${k}`);
  if (!/^lg_e5[a-z0-9]+_open$/.test(opener.id)) at(opener.id, 'id 不符合 lg_e5<chain>_open');
  if (opener.once !== true) at(opener.id, 'once 不是 true');
  if (opener.sig !== true) at(opener.id, 'sig 不是 true');
  if ((opener.opts || []).length !== 3) at(opener.id, `选项数 ${(opener.opts || []).length} ≠ 3`);
  if (!opener.opts.some((o) => o.ledger)) at(opener.id, '没有 ledger:1 选项');
  if (opener.opts.every((o) => o.ledger)) at(opener.id, '三个选项全记账');
  for (const o of opener.opts || []) {
    for (const k of Object.keys(o)) if (!ALLOWED_OPENER_OPT.has(k)) at(opener.id, `新增选项字段 ${k}`);
    if (!o.t || !o.res || typeof o.fx !== 'function') at(opener.id, '选项缺 t/res/fx');
    if (o.ledger && !hasLedgerAdd(o.fx)) at(opener.id, 'ledger:1 却没 ledgerAdd');
    if (!o.ledger && hasLedgerAdd(o.fx)) at(opener.id, 'ledgerAdd 却没标 ledger:1');
    if (!/log\(\s*s\s*,/.test(src(o.fx)) || !src(o.fx).includes(`'${r.person}'`)) at(opener.id, '选项未写人物编年史（这些年）');
  }
  if ('cg' in opener || 'artKey' in opener) at(opener.id, '开头卡写了 cg/artKey');
  const opBodyCJK = cjk(opener.body);
  chainBodyCJK += opBodyCJK;
  const opText = [opener.title, opener.body, ...opener.opts.map((o) => `${o.t}${o.res}`)].join('');
  const opBanned = [...new Set(opText.match(BANNED) || [])];
  if (opBanned.length) at(opener.id, `禁用词：${opBanned.join('/')}`);
  for (const b of BRIDGES) if (opText.includes(b)) at(opener.id, `与 E1/E4 桥段重复：${b}`);
  if (allEventTitles.get(opener.title) > 1) at(opener.id, `标题与既有事件重复：${opener.title}`);

  /* ---- 共事 / 了结（回响两幕） ---- */
  returns.forEach((card, i) => {
    for (const k of Object.keys(card)) if (!ALLOWED_RETURN.has(k)) at(`${r.chain}[${i}]`, `新增字段 ${k}`);
    if (!card.title || !card.body) at(`${r.chain}[${i}]`, '缺 title/body');
    if (card.branch) at(`${r.chain}[${i}]`, '本包不写 branch（固定三幕）');
    if ('cg' in card || 'artKey' in card) at(`${r.chain}[${i}]`, '回响卡写了 cg/artKey');
    const bodyCJK = cjk(card.body);
    chainBodyCJK += bodyCJK;
    if (bodyCJK < 80) at(`${r.chain}[${i}]`, `正文过短 ${bodyCJK}`);
    if (allReturnTitles.get(card.title) > 1) at(`${r.chain}[${i}]`, `回响标题重复：${card.title}`);
    const text = [card.title, card.body, ...(card.opts || []).map((o) => `${o.t}${o.res}`)].join('');
    const banned = [...new Set(text.match(BANNED) || [])];
    if (banned.length) at(`${r.chain}[${i}]`, `禁用词：${banned.join('/')}`);
    for (const b of BRIDGES) if (text.includes(b)) at(`${r.chain}[${i}]`, `与 E1/E4 桥段重复：${b}`);
    if ((card.opts || []).length !== 3) at(`${r.chain}[${i}]`, `选项数 ${(card.opts || []).length} ≠ 3`);
    (card.opts || []).forEach((o) => {
      for (const k of Object.keys(o)) if (!ALLOWED_RETURN_OPT.has(k)) at(`${r.chain}[${i}]`, `新增选项字段 ${k}`);
      if (!o.t || !o.res || typeof o.fx !== 'function') at(`${r.chain}[${i}]`, '选项缺 t/res/fx');
      if (!/log\(\s*s\s*,/.test(src(o.fx)) || !src(o.fx).includes(`'${r.person}'`)) at(`${r.chain}[${i}]`, '选项未写人物编年史（这些年）');
    });
    if (i === 0) {
      const nn = (card.opts || []).filter((o) => hasNext(o.fx)).length;
      if (nn < 2) at(`${r.chain}[0]`, `第一幕仅 ${nn} 个 next（应 ≥2）`);
    } else {
      for (const o of card.opts || []) {
        if (!hasSettle(o.fx)) at(`${r.chain}[1]`, '末幕选项没有 ledgerSettle');
        if (hasNext(o.fx)) at(`${r.chain}[1]`, '末幕选项仍在 next');
      }
    }
  });

  /* ---- 三幕闭合：孤链夹具 3 年内走完 ---- */
  const openedAt = 24;
  const sim = { ok: false, steps: [], years: [] };
  const ledgerOpt = opener.opts.find((o) => o.ledger && (!o.cond || o.cond(freshState())));
  if (!ledgerOpt) at(opener.id, '找不到可用的 ledger 开头选项');
  else {
    try {
      const s = freshState();
      ledgerOpt.fx(s);
      const l = life.ensure(s);
      l.year = openedAt;
      const firstRow = l.ledger.find((e) => e.chain === r.chain);
      if (!firstRow) at(opener.id, '开头选项没记上这笔账');
      else {
        for (let step = 0; step < 2; step++) {
          const row = l.ledger.find((e) => e.chain === r.chain);
          if (!row) { at(r.chain, `第 ${step + 1} 幕前账已不在`); break; }
          l.year = Math.max(l.year, row.due);
          if (l.year - openedAt > 3) { at(r.chain, `第 ${step + 1} 幕超过 3 年（+${l.year - openedAt}）`); break; }
          row.shown = -99;
          const c = life.ledgerEventFor(s, 'map');
          if (!c || c.title !== returns[step]?.title) { at(r.chain, `第 ${step + 1} 幕弹出不符：${c && c.title}`); break; }
          sim.steps.push(c.title);
          sim.years.push(l.year - openedAt);
          const opt = (c.opts || []).find((x) => !x.cond || x.cond(s));
          if (!opt) { at(r.chain, `第 ${step + 1} 幕无可点选项`); break; }
          opt.fx(s);
        }
        const done = Object.keys(l.ledgerDone || {}).some((k) => k.startsWith(`lg_${r.chain}_`))
          || Object.keys(l.ledgerLost || {}).some((k) => k.startsWith(`lg_${r.chain}_`));
        sim.ok = sim.steps.length === 2 && done && !(l.ledger || []).some((e) => e.chain === r.chain);
        if (!sim.ok) at(r.chain, '三幕夹具未在 3 年内闭合');
      }
    } catch (e) { at(r.chain, `夹具模拟抛错：${e.message}`); }
  }

  /* ---- 名场面卡 ---- */
  for (const k of Object.keys(nameCard)) if (!ALLOWED_EVENT.has(k)) at(nameCard.id, `新增字段 ${k}`);
  if (nameCard.once !== true) at(nameCard.id, 'once 不是 true');
  if (!Array.isArray(nameCard.scenes) || !nameCard.scenes.length) at(nameCard.id, '缺 scenes');
  if (!nameCard.who || nameCard.who !== r.name.replace('（阿蘅）', '')) at(nameCard.id, `who 与人物不符：${nameCard.who}`);
  if (!nameCard.art) at(nameCard.id, '缺立绘 art');
  if (!/^w7-e5-/.test(nameCard.cg || '')) at(nameCard.id, `cg/artKey 应为 w7-e5-*（不占 B2 w7-e1..e30）：${nameCard.cg}`);
  const nb = cjk(nameCard.body);
  nameBodyCJK += nb;
  if (nb < 500 || nb > 800) at(nameCard.id, `名场面 body 汉字 ${nb} 越界（500–800）`);
  const nTotal = cjk([nameCard.kicker, nameCard.title, nameCard.body, ...nameCard.opts.map((o) => o.t + o.res)].join(''));
  if (nTotal < 500 || nTotal > 800) at(nameCard.id, `名场面整卡汉字 ${nTotal} 越界（500–800）`);
  if ((nameCard.opts || []).length !== 3) at(nameCard.id, `选项数 ${(nameCard.opts || []).length} ≠ 3`);
  for (const o of nameCard.opts || []) {
    for (const k of Object.keys(o)) if (!ALLOWED_EVENT_OPT.has(k)) at(nameCard.id, `新增选项字段 ${k}`);
    if (!o.t || !o.res || typeof o.fx !== 'function') at(nameCard.id, '选项缺 t/res/fx');
    if (!/log\(\s*s\s*,/.test(src(o.fx)) || !src(o.fx).includes(`'${r.person}'`)) at(nameCard.id, '选项未写人物编年史（这些年）');
  }
  if (allEventTitles.get(nameCard.title) > 1) at(nameCard.id, `标题与既有事件重复：${nameCard.title}`);
  const nText = [nameCard.kicker, nameCard.title, nameCard.body, ...nameCard.opts.map((o) => `${o.t}${o.res}`)].join('');
  const nBanned = [...new Set(nText.match(BANNED) || [])];
  if (nBanned.length) at(nameCard.id, `禁用词：${nBanned.join('/')}`);
  for (const b of BRIDGES) if (nText.includes(b)) at(nameCard.id, `与 E1/E4 桥段重复：${b}`);
  if (life.namesGone(life.ensure(freshState()), nameCard)) at(nameCard.id, 'namesGone 误命中');

  people.push({
    person: r.person,
    name: r.name,
    chain: r.chain,
    opener: {
      id: opener.id, title: opener.title, scenes: opener.scenes, ageMin: opener.ageMin, ageMax: opener.ageMax,
      body: opener.body, bodyCJK: opBodyCJK,
      opts: opener.opts.map((o, k) => ({ n: k + 1, t: o.t, ledger: !!o.ledger, res: o.res, effects: effectOf(o.fx) })),
    },
    returns: returns.map((c, i) => ({
      stage: i + 1, title: c.title, body: c.body, bodyCJK: cjk(c.body),
      opts: (c.opts || []).map((o, k) => ({ n: k + 1, t: o.t, res: o.res, effects: effectOf(o.fx) })),
    })),
    selfCheck: sim,
    nameScene: {
      id: nameCard.id, title: nameCard.title, kicker: nameCard.kicker, who: nameCard.who,
      art: nameCard.art, artKey: nameCard.cg, artPath: `assets/cg/${nameCard.cg}.jpg`,
      ageMin: nameCard.ageMin, ageMax: nameCard.ageMax, body: nameCard.body, bodyCJK: nb,
      opts: nameCard.opts.map((o, k) => ({ n: k + 1, t: o.t, res: o.res, effects: effectOf(o.fx) })),
    },
  });
}

const pass = issues.length === 0 && totalCards === 48 && people.length === 12 && people.every((p) => p.selfCheck.ok);
const summary = {
  people: people.length,
  chains: people.length,
  cards: totalCards,
  openers: people.length,
  returns: people.reduce((s, p) => s + p.returns.length, 0),
  nameScenes: people.length,
  nameBodyCJK,
  chainBodyCJK,
  nameBodyMin: Math.min(...people.map((p) => p.nameScene.bodyCJK)),
  nameBodyMax: Math.max(...people.map((p) => p.nameScene.bodyCJK)),
  issues,
  pass,
};
console.log(`people=${people.length} chains=${people.length} cards=${totalCards} (openers=${summary.openers} returns=${summary.returns} nameScenes=${summary.nameScenes})`);
console.log(`nameBodyCJK=${nameBodyCJK} (${summary.nameBodyMin}–${summary.nameBodyMax}) chainBodyCJK=${chainBodyCJK}`);
console.log(`三个场景闭合 3 年内: ${people.filter((p) => p.selfCheck.ok).length}/${people.length}`);
console.log(`issues=${issues.length} ${issues.length ? JSON.stringify(issues.slice(0, 8)) : 'NONE'}`);
console.log(`PASS ${pass ? 'ALL' : 'FAIL'} · audit-cards`);

if (JSON_OUT) fs.writeFileSync(JSON_OUT, JSON.stringify({ ...summary, roster: people }, null, 2));
if (MD_OUT) {
  const L = [];
  L.push('# W7-E5 核心 12 人弧线 · 卡面清单（48 张）');
  L.push('');
  L.push(`> 12 人 ×（初遇 + 共事 + 了结 + 名场面）= 48 张；名场面正文汉字 ${nameBodyCJK}（单张 ${summary.nameBodyMin}–${summary.nameBodyMax}）；三幕链正文汉字 ${chainBodyCJK}。`);
  L.push('> 只用既有字段：三幕走既有因果账字段（id/once/sig/scenes/ageMin/ageMax/title/body/opts + ledgerAdd/next/ledgerSettle），名场面走既有事件字段（id/once/scenes/who/art/cg/kicker/title/body/opts）。');
  L.push('> 不新增人物/物品/修为来源/系统字段；不写 B2 的 `w7-e1..e30`；名场面 `cg` 为插画建议 `w7-e5-*`（缺图时 cgBanner 用统一墨迹兜底，不建 assets/cg 文件）。');
  L.push('');
  for (const [i, p] of people.entries()) {
    const o = p.opener;
    L.push(`## ${String(i + 1).padStart(2, '0')} · ${p.name}（\`${p.person}\` / \`${p.chain}\`）`);
    L.push('');
    L.push(`- **初遇 · ${o.title}**（\`${o.id}\`，${o.ageMin}–${o.ageMax} 岁，正文 ${o.bodyCJK} 汉字）`);
    L.push(`  - ${o.body}`);
    for (const x of o.opts) L.push(`  - 选项 ${x.n}：**${x.t}**${x.ledger ? ' · 记账' : ''} —— ${x.res}${x.effects.length ? ` ｜ 后果：${x.effects.join('；')}` : ''}`);
    for (const r of p.returns) {
      L.push(`- **${r.stage === 1 ? '共事' : '了结'} · ${r.title}**（正文 ${r.bodyCJK} 汉字）`);
      L.push(`  - ${r.body}`);
      for (const x of r.opts) L.push(`  - 选项 ${x.n}：**${x.t}** —— ${x.res}${x.effects.length ? ` ｜ 后果：${x.effects.join('；')}` : ''}`);
    }
    const n = p.nameScene;
    L.push(`- **名场面 · ${n.title}**（\`${n.id}\`，${n.ageMin}–${n.ageMax} 岁，正文 ${n.bodyCJK} 汉字）`);
    L.push(`  - 立绘：\`${n.art}\`（who: ${n.who}） ｜ 插画 artKey 建议：\`${n.artKey}\` → \`${n.artPath}\``);
    L.push(`  - ${n.body}`);
    for (const x of n.opts) L.push(`  - 选项 ${x.n}：**${x.t}** —— ${x.res}${x.effects.length ? ` ｜ 后果：${x.effects.join('；')}` : ''}`);
    L.push('');
  }
  fs.writeFileSync(MD_OUT, L.join('\n'));
}
if (!pass) process.exitCode = 1;
