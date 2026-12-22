/* ============================================================================
 * 灵墟 · 内容统一校验（K-03）
 * ----------------------------------------------------------------------------
 * 直接 import src/life.js，用运行时那份「合并后的真数据」做校验：
 *   EVENTS（含各 ext）、MINDS（含各 ext）、LEDGER_OPENERS / LEDGER_RETURNS（含各 ext）、
 *   PEOPLE / NPCS / ITEMS。
 *
 * 用法：
 *   node scripts/validate-content.mjs              # 人读报告
 *   node scripts/validate-content.mjs --json       # 机器读（只输出 JSON）
 *   node scripts/validate-content.mjs --verbose    # 附因果链模拟路径
 *
 * 退出码：全部通过 = 0；有 ERROR = 1。WARN 不影响退出码。
 *
 * 三类问题：
 *   ERROR  结构坏了 / 链闭不上 / id 重了 / 引用了不存在的人或物品 —— 必须改。
 *   WARN   内容规范建议（brief §7：选项数、数值区间、前缀写法等）—— 建议改。
 *
 * 因果链分两套写法，校验器分开对待（详见 docs/handoff/VALIDATE.md）：
 *   新格式  open → 第一幕 → 第二幕 → settle（账本 2.0 之后写的链，有 lg_<chain>_open）
 *   旧链    coal / rub / boy / tea：开头写死在章节卡里，只有一幕回响；
 *           swordlend / herbhelp / jiangdan：开头按选项分 2–3 支，每支 1–2 幕。
 *   旧链放行：只查结构（有卡、有 fx、幕尾能 settle），不要求「两幕」。
 * ========================================================================== */
import * as life from '../src/life.js';
import { EVENTS_EXT } from '../src/data_events_ext.js';
import { EVENTS_EXT2 } from '../src/data_events_ext2.js';
import { EVENTS_EXT3 } from '../src/data_events_ext3.js';
import { EVENTS_EXT4 } from '../src/data_events_ext4.js';
import { EVENTS_EXT5 } from '../src/data_events_ext5.js';
import { EVENTS_EXT6 } from '../src/data_events_ext6.js';
import { EVENTS_EXT7 } from '../src/data_events_ext7.js';
import { EVENTS_EXT8 } from '../src/data_events_ext8.js';
import { EVENTS_EXT9 } from '../src/data_events_ext9.js';
import { EVENTS_EXT10 } from '../src/data_events_ext10.js';
import { EVENTS_EXT11 } from '../src/data_events_ext11.js';
import { EVENTS_EXT12 } from '../src/data_events_ext12.js';
import { EVENTS_EXT13 } from '../src/data_events_ext13.js';
import { EVENTS_EXT14 } from '../src/data_events_ext14.js';
import { EVENTS_EXT15 } from '../src/data_events_ext15.js';
import { EVENTS_EXT16 } from '../src/data_events_ext16.js';
import { EVENTS_EXT17 } from '../src/data_events_ext17.js';
import { EVENTS_EXT18 } from '../src/data_events_ext18.js';
import { MINDS_EXT } from '../src/data_mind_ext.js';
import { MINDS_EXT2 } from '../src/data_mind_ext2.js';
import { MINDS_EXT3 } from '../src/data_mind_ext3.js';
import { MINDS_EXT4 } from '../src/data_mind_ext4.js';
import { MINDS_EXT5 } from '../src/data_mind_ext5.js';
import { MINDS_EXT6 } from '../src/data_mind_ext6.js';
import { MINDS_EXT7 } from '../src/data_mind_ext7.js';
import { MINDS_EXT8 } from '../src/data_mind_ext8.js';
import { MINDS_EXT9 } from '../src/data_mind_ext9.js';
import { MINDS_EXT10 } from '../src/data_mind_ext10.js';
import * as LX1 from '../src/data_ledger_ext.js';
import * as LX2 from '../src/data_ledger_ext2.js';
import * as LX3 from '../src/data_ledger_ext3.js';
import * as LX4 from '../src/data_ledger_ext4.js';
import * as LX5 from '../src/data_ledger_ext5.js';
import * as LX6 from '../src/data_ledger_ext6.js';
import * as LX7 from '../src/data_ledger_ext7.js';
import * as LX8 from '../src/data_ledger_ext8.js';
import * as LX9 from '../src/data_ledger_ext9.js';
import * as LX10 from '../src/data_ledger_ext10.js';
import * as LX11 from '../src/data_ledger_ext11.js';
import * as LX12 from '../src/data_ledger_ext12.js';
import * as LX13 from '../src/data_ledger_ext13.js';
import * as LX14 from '../src/data_ledger_ext14.js';
import * as LX15 from '../src/data_ledger_ext15.js';
import * as LX16 from '../src/data_ledger_ext16.js';
import * as LX17 from '../src/data_ledger_ext17.js';
import * as LX18 from '../src/data_ledger_ext18.js';
import * as LX19 from '../src/data_ledger_ext19.js';
import * as LX20 from '../src/data_ledger_ext20.js';
import * as LX21 from '../src/data_ledger_ext21.js';
import * as LX22 from '../src/data_ledger_ext22.js';
import * as LX23 from '../src/data_ledger_ext23.js';
import * as LX24 from '../src/data_ledger_ext24.js';
import * as LX25 from '../src/data_ledger_ext25.js';
import * as LX26 from '../src/data_ledger_ext26.js';
import * as LX27 from '../src/data_ledger_ext27.js';
import * as LX28 from '../src/data_ledger_ext28.js';

const JSON_OUT = process.argv.includes('--json');
const VERBOSE = process.argv.includes('--verbose');

/* ------------------------------ 合法值表 ------------------------------ */
/* 场景以 src/scenes.js 的 SCENES 为准（另有 'any' = 不挑地方、'library-in' = 藏经阁内景图池）。 */
const VALID_SCENES = new Set([
  'gate', 'map', 'plaza', 'library', 'forest', 'alchemy', 'sword', 'realm', 'tribulation',
  'fu', 'zhen', 'shop', 'any', 'library-in',
]);
/* need.key 白名单：与 life.js mindDo() 的调用点、TASKS_MULTI_AGENT / BACKLOG 一致。 */
const VALID_NEED = new Set([
  'visit_gate', 'visit_map', 'visit_plaza', 'visit_library', 'visit_alchemy', 'visit_sword',
  'visit_realm', 'visit_tribulation', 'visit_forest', 'copy', 'herb', 'brew', 'craft_fu', 'battle',
]);
/* 编年史 kind 以 life.KIND 为准：deed / bond / evil / omen（brief 里写的 'grudge' 并不存在）。 */
const VALID_LOG = new Set(Object.keys(life.KIND));
const ITEMS = new Set(Object.keys(life.ITEMS));
const PEOPLE_IDS = new Set(Object.keys(life.PEOPLE));
const NPC_IDS = new Set(Object.keys(life.NPCS));
/* 因果开头卡也躺在 EVENTS 里，但它们有专属的账本检查，别在这儿重复报。 */
const OPENER_IDS = new Set((life.LEDGER_OPENERS || []).map((o) => o.id));

/* 数值硬上限：超过基本可以断定是笔误或通胀。 */
const CAP = { favor: 20, merit: 30, lingshi: 100, spendLingshi: 100, span: 5, trib: 0.1, intent: 10, wu: 5 };
/* 新内容（ext 文件）建议区间：超出只记 WARN，不挡交付。 */
const SOFT = { favor: 18, merit: 12, lingshi: 4, span: 1, trib: 0.05, intent: 3, wu: 2 };

/* ------------------------------ 收集器 ------------------------------ */
const errors = [];
const warnings = [];
const checks = [];
const chainReports = [];

const err = (where, msg) => errors.push({ level: 'ERROR', where, msg });
const warn = (where, msg) => warnings.push({ level: 'WARN', where, msg });

function section(name, fn) {
  const before = { e: errors.length, w: warnings.length };
  let info = {};
  try {
    info = fn() || {};
  } catch (e) {
    err(name, `校验过程抛错：${e && e.message ? e.message : e}`);
  }
  checks.push({
    name, ...info,
    errors: errors.length - before.e,
    warnings: warnings.length - before.w,
  });
}

const src = (fn) => {
  try { return typeof fn === 'function' ? Function.prototype.toString.call(fn) : ''; } catch { return ''; }
};
const hasSettle = (fn) => /ledgerSettle\s*\(/.test(src(fn));
const hasNext = (fn) => /(^|[^.\w])next\s*\(/.test(src(fn));
const hasLedgerAdd = (fn) => /ledgerAdd\s*\(/.test(src(fn));
const chainOfOpener = (id) => (/^lg_(.+)_open$/.exec(id || '') || [])[1] || null;

/* ------------------------------ 1. 事件卡 ------------------------------ */
const eventIds = new Set();
section('事件卡 EVENTS', () => {
  const EVENTS = life.EVENTS || [];
  const titles = new Map();
  for (const e of EVENTS) {
    const at = `EVENTS:${e && e.id ? e.id : '(无 id)'}`;
    if (!e || typeof e !== 'object') { err(at, '不是对象'); continue; }
    if (!e.id || typeof e.id !== 'string') err(at, '缺 id');
    else if (eventIds.has(e.id)) err(at, `id 重复（第 ${eventIds.size + 1} 张）`);
    else eventIds.add(e.id);

    if (!e.title || typeof e.title !== 'string') err(at, '缺 title');
    if (e.body === undefined) err(at, '缺 body');
    else if (typeof e.body === 'string' && !e.body.trim()) err(at, 'body 为空');
    else if (typeof e.body !== 'string' && typeof e.body !== 'function') err(at, 'body 既不是字符串也不是函数');

    const scenes = e.scenes || (e.scene ? [e.scene] : []);
    if (!Array.isArray(scenes) || !scenes.length) err(at, '缺 scenes / scene');
    for (const sc of scenes) if (!VALID_SCENES.has(sc)) err(at, `scenes 不合法：'${sc}'`);

    if (e.ageMin != null && !Number.isFinite(e.ageMin)) err(at, 'ageMin 不是数字');
    if (e.ageMax != null && !Number.isFinite(e.ageMax)) err(at, 'ageMax 不是数字');
    if (Number.isFinite(e.ageMin) && (e.ageMin < 16 || e.ageMin > 90)) err(at, `ageMin 越界：${e.ageMin}`);
    /* 老卡用 999 表示「不限年龄」（例如 rv_meet_4），不算错。 */
    if (Number.isFinite(e.ageMax) && ((e.ageMax < 16 || e.ageMax > 90) && e.ageMax !== 999)) err(at, `ageMax 越界：${e.ageMax}`);
    if (Number.isFinite(e.ageMin) && Number.isFinite(e.ageMax) && e.ageMin > e.ageMax) err(at, 'ageMin > ageMax');

    if (!Array.isArray(e.opts) || !e.opts.length) { err(at, 'opts 为空'); continue; }
    e.opts.forEach((o, i) => {
      const oa = `${at}.opt${i}`;
      if (!o || typeof o !== 'object') { err(oa, '选项不是对象'); return; }
      if (!o.t || typeof o.t !== 'string') err(oa, '缺 t');
      if (o.res === undefined) err(oa, '缺 res');
      else if (typeof o.res !== 'string' && typeof o.res !== 'function') err(oa, 'res 类型不对');
      if (typeof o.fx !== 'function') err(oa, '缺 fx');
      if (o.cond !== undefined && typeof o.cond !== 'function') err(oa, 'cond 不是函数');
      /* 记账的选项要挂 ledger:1，否则卡面不显示账本样式、玩家也看不出会记一笔。 */
      if (typeof o.fx === 'function' && !OPENER_IDS.has(e.id)) {
        if (o.ledger && !hasLedgerAdd(o.fx)) err(oa, '标了 ledger:1 却没有 ledgerAdd');
        if (!o.ledger && hasLedgerAdd(o.fx)) err(oa, '调了 ledgerAdd 却没标 ledger:1');
      }
    });

    if (e.title) titles.set(e.title, (titles.get(e.title) || 0) + 1);
  }
  let dupTitle = 0;
  for (const [t, n] of titles) if (n > 1) { dupTitle++; warn('EVENTS', `标题重复 ${n} 次：「${t}」`); }
  return { total: EVENTS.length, note: `id 唯一 ${eventIds.size} / 标题重复 ${dupTitle}` };
});

/* ------------------------------ 2. 心事 ------------------------------ */
const mindIds = new Set();
section('心事 MINDS', () => {
  const MINDS = life.MINDS || [];
  const byId = new Map(MINDS.map((d) => [d.id, d]));
  const titles = new Map();
  for (const d of MINDS) {
    const at = `MINDS:${d && d.id ? d.id : '(无 id)'}`;
    if (!d || typeof d !== 'object') { err(at, '不是对象'); continue; }
    if (!d.id || typeof d.id !== 'string') err(at, '缺 id');
    else if (mindIds.has(d.id)) err(at, 'id 重复');
    else mindIds.add(d.id);

    if (!d.title || typeof d.title !== 'string') err(at, '缺 title');
    if (!d.say || typeof d.say !== 'string') err(at, '缺 say');
    if (d.npc != null && d.npc !== life.RIVAL_ID && !PEOPLE_IDS.has(d.npc)) err(at, `npc 不存在：'${d.npc}'`);
    if (!Array.isArray(d.need)) err(at, 'need 不是数组');
    else {
      for (const n of d.need) {
        const na = `${at}.need`;
        if (!n || !n.key) { err(na, 'need 缺 key'); continue; }
        if (!VALID_NEED.has(n.key)) err(na, `need.key 不合法：'${n.key}'`);
        if (n.n != null && !(Number.isFinite(n.n) && n.n > 0)) err(na, `need.n 不是正数：${n.n}`);
        if (!n.text || typeof n.text !== 'string') err(na, 'need 缺 text');
      }
      if (!d.need.length) {
        const cost = d.cost && typeof d.cost === 'object' ? Object.keys(d.cost) : [];
        if (!cost.length) err(at, 'need 为空且没有 cost（这条心事永远接不了）');
        for (const k of cost) if (!ITEMS.has(k)) err(at, `cost 物品不存在：'${k}'`);
      }
    }
    if (!d.pay || typeof d.pay !== 'object') err(at, '缺 pay');
    else {
      for (const k of Object.keys(d.pay)) {
        if (!['bond', 'merit', 'karma', 'item', 'log'].includes(k)) err(at, `pay 未知字段：'${k}'`);
      }
      const it = d.pay.item;
      if (Array.isArray(it)) { if (!ITEMS.has(it[0])) err(at, `pay.item 物品不存在：'${it[0]}'`); }
      else if (it && !ITEMS.has(it)) err(at, `pay.item 物品不存在：'${it}'`);
      if (d.pay.due != null) err(at, 'pay.due 不是心事字段（期限写在外层 due）');
    }
    if (!Number.isFinite(d.due)) err(at, '缺 due');
    else if (d.due < 1 || d.due > 30) err(at, `due 越界：${d.due}（建议 5–14）`);
    if (d.weight != null && (!Number.isFinite(d.weight) || d.weight < 0 || d.weight > 20)) err(at, `weight 越界：${d.weight}`);
    if (d.scene != null && !VALID_SCENES.has(d.scene)) err(at, `scene 不合法：'${d.scene}'`);
    if (d.chain != null) {
      if (!d.step || !Number.isFinite(d.step)) err(at, '有 chain 但没有 step');
      if (d.after) {
        const a = byId.get(d.after);
        if (!a) err(at, `after 指向不存在的心事：'${d.after}'`);
        else {
          const sameChain = !(d.chain && a.chain && d.chain !== a.chain);
          if (sameChain) {
            if (d.step && a.step && d.step !== a.step + 1) err(at, `step 不连续：本件 ${d.step}，上一件 ${a.step}`);
          } else if (!(d.chain && d.step === 1)) {
            err(at, `after 的心事不属于同一 chain：'${d.after}'（跨链续写须新开 chain 且 step 为 1）`);
          }
        }
      }
    }
    if (d.next && !byId.has(d.next)) err(at, `next 指向不存在的心事：'${d.next}'`);
    for (const p of d.party || []) if (!PEOPLE_IDS.has(p)) err(at, `party 里的人不存在：'${p}'`);
    if (d.keepsake) {
      if (!d.keepsake.id || !d.keepsake.name) err(at, 'keepsake 缺 id/name');
    }
    if (d.title) titles.set(d.title, (titles.get(d.title) || 0) + 1);
  }
  for (const [t, n] of titles) if (n > 1) warn('MINDS', `标题重复 ${n} 次：「${t}」`);
  return { total: MINDS.length, note: `id 唯一 ${mindIds.size}` };
});

/* ------------------------------ 3. 人物 ------------------------------ */
section('人物 PEOPLE', () => {
  const PEOPLE = life.PEOPLE || {};
  const list = Object.entries(PEOPLE);
  const need = ['name', 'title', 'role', 'scene', 'intro', 'bio', 'traits', 'like', 'hate', 'lines', 'gift', 'invite', 'join', 'combat'];
  for (const [id, p] of list) {
    const at = `PEOPLE:${id}`;
    if (!p || typeof p !== 'object') { err(at, '不是对象'); continue; }
    for (const f of need) if (p[f] === undefined) err(at, `缺字段 ${f}`);
    if (p.scene && !VALID_SCENES.has(p.scene)) err(at, `scene 不合法：'${p.scene}'`);
    if (p.art && typeof p.art !== 'string') err(at, 'art 不是字符串');
    if (Array.isArray(p.bio)) {
      // 5 段为底（0/15/35/60/85）；W4 人物深化可用 bioExtra 追加 45 / 70 两段（N-09 口径）。
      const ats = p.bio.map((b) => b && b.at);
      const want = [0, 15, 35, 60, 85];
      const extra = [45, 70];
      const baseOk = want.every((v) => ats.includes(v));
      const allOk = ats.every((v) => want.includes(v) || extra.includes(v)) && ats.every((v, i) => i === 0 || v > ats[i - 1]);
      if (p.bio.length !== 5 && p.bio.length !== 7) warn(at, `bio 应为 5 段（现 ${p.bio.length} 段）`);
      if (!baseOk || !allOk) warn(at, `bio.at 应为 0/15/35/60/85（深化可加 45/70；现 ${ats.join('/')}）`);
      p.bio.forEach((b, i) => { if (!b || !b.text) err(`${at}.bio${i}`, '缺 text'); });
    } else err(at, 'bio 不是数组');
    for (const f of ['like', 'hate']) {
      if (!Array.isArray(p[f])) { err(at, `${f} 不是数组`); continue; }
      for (const it of p[f]) if (!ITEMS.has(it)) err(at, `${f} 物品不存在：'${it}'`);
    }
    if (p.lines) {
      for (const k of ['0', '1', '2', '3', '4']) {
        if (typeof p.lines[k] !== 'string' || !p.lines[k]) err(at, `lines[${k}] 缺失`);
      }
    }
    if (p.gift) for (const f of ['like', 'ok', 'hate']) if (!p.gift[f]) err(at, `gift.${f} 缺失`);
    if (p.invite) {
      if (!Number.isFinite(p.invite.need)) err(at, 'invite.need 不是数字');
      if (!p.invite.accept || !p.invite.refuse) err(at, 'invite.accept/refuse 缺失');
    }
    if (p.combat) for (const f of ['role', 'power', 'atk', 'win', 'cover']) if (p.combat[f] === undefined) err(at, `combat.${f} 缺失`);
  }
  for (const id of life.PEOPLE_ORDER || []) if (!PEOPLE[id]) err('PEOPLE_ORDER', `指向不存在的人物：'${id}'`);
  for (const id of NPC_IDS) if (!PEOPLE_IDS.has(id)) err('NPCS', `NPCS 里的 '${id}' 不在 PEOPLE`);
  return { total: list.length, note: `PEOPLE_ORDER ${(life.PEOPLE_ORDER || []).length} 人 / NPCS ${NPC_IDS.size} 人` };
});

/* ------------------------ 4. 因果链：结构 + 旧链识别 ------------------------ */
const openersByChain = new Map();
/* 旧链开头散落在章节卡 / 事件卡的 fx 里，按 `id: 'lg_x_y'` + `chain: 'x'` 收集。 */
const embeddedOpeners = new Map(); // chain -> Set(openerId)
function scanEmbedded(cards, label) {
  for (const c of cards || []) {
    for (const o of c.opts || []) {
      const s = src(o.fx);
      if (!s || !/ledgerAdd\s*\(/.test(s)) continue;
      const chains = [...s.matchAll(/chain:\s*'([a-z0-9_]+)'/g)].map((m) => m[1]);
      const ids = [...s.matchAll(/id:\s*'(lg_[a-z0-9_]+)'/g)].map((m) => m[1]);
      for (const ch of chains) {
        if (!embeddedOpeners.has(ch)) embeddedOpeners.set(ch, new Set());
        for (const id of ids) embeddedOpeners.get(ch).add(id);
      }
      if (chains.length !== 1) warn(`CHAIN:${c.id}`, `${label} 的记账选项里 chain 写了 ${chains.length} 个（应为 1）`);
    }
  }
}

section('因果链 · 结构', () => {
  /* 开头卡自己在 LEDGER_OPENERS 里单独查；这里只从别的事件/章节卡里找「埋着的开头」，
   * 否则一张链的开头会被它自己重复算成 embedded。 */
  const openerIdSet = new Set((life.LEDGER_OPENERS || []).map((o) => o.id));
  scanEmbedded((life.EVENTS || []).filter((e) => !openerIdSet.has(e.id)), 'EVENTS');
  scanEmbedded(life.CHAPTER_CARDS, 'CHAPTER_CARDS');

  for (const op of life.LEDGER_OPENERS || []) {
    const at = `LEDGER_OPENERS:${op.id}`;
    const chain = chainOfOpener(op.id);
    if (!chain) { err(at, '开头卡 id 必须是 lg_<chain>_open'); continue; }
    if (openersByChain.has(chain)) err(at, `chain '${chain}' 有不止一张开头卡`);
    else openersByChain.set(chain, op);

    if (!op.title || typeof op.title !== 'string') err(at, '缺 title');
    if (op.body === undefined) err(at, '缺 body');
    if (op.once !== true) warn(at, '开头卡建议 once: true');
    if (op.sig !== true) warn(at, '开头卡建议 sig: true');
    const scenes = op.scenes || [];
    if (!Array.isArray(scenes) || !scenes.length) err(at, '缺 scenes');
    for (const sc of scenes) if (!VALID_SCENES.has(sc)) err(at, `scenes 不合法：'${sc}'`);
    if (!Number.isFinite(op.ageMin) || !Number.isFinite(op.ageMax)) err(at, '缺 ageMin / ageMax');
    else if (op.ageMin > op.ageMax) err(at, 'ageMin > ageMax');
    if (!Array.isArray(op.opts) || op.opts.length < 2) { err(at, 'opts 少于 2 个'); continue; }
    if (op.opts.length !== 3) warn(at, `开头卡建议恰好 3 个选项（现 ${op.opts.length} 个）`);
    const ledgerOpts = op.opts.filter((o) => o.ledger);
    if (!ledgerOpts.length) err(at, '没有一个选项标 ledger:1');
    op.opts.forEach((o, i) => {
      const oa = `${at}.opt${i}`;
      if (!o.t || !o.res) err(oa, '缺 t / res');
      if (typeof o.fx !== 'function') { err(oa, '缺 fx'); return; }
      if (o.ledger && !hasLedgerAdd(o.fx)) err(oa, '标了 ledger:1 却没有 ledgerAdd');
      if (!o.ledger && hasLedgerAdd(o.fx)) err(oa, '调了 ledgerAdd 却没标 ledger:1');
      /* 记账内容：kind 必须存在、who 必须是真人、amount 克制、note 要有。 */
      if (o.ledger && typeof o.fx === 'function') {
        const s = src(o.fx);
        for (const m of s.matchAll(/kind:\s*'([a-z]+)'/g)) {
          if (!life.LEDGER_KINDS[m[1]]) err(oa, `账 kind 不合法：'${m[1]}'`);
        }
        for (const m of s.matchAll(/who:\s*'([a-z0-9_]+)'/g)) {
          if (!PEOPLE_IDS.has(m[1]) && !NPC_IDS.has(m[1]) && m[1] !== life.RIVAL_ID) err(oa, `账 who 不存在：'${m[1]}'`);
        }
        for (const m of s.matchAll(/amount:\s*(\d+)/g)) {
          const n = Number(m[1]);
          if (n < 1 || n > 12) err(oa, `账 amount 越界：${n}（1–12）`);
        }
        if (!/note:/.test(s)) err(oa, '记账没有 note（账本上会是一条没名字的账）');
      }
    });
  }

  const returns = life.LEDGER_RETURNS || {};
  for (const [chain, cards] of Object.entries(returns)) {
    const at = `LEDGER_RETURNS.${chain}`;
    if (!Array.isArray(cards) || !cards.length) { err(at, '回响为空'); continue; }
    const hasOpener = openersByChain.has(chain);
    const embedded = embeddedOpeners.get(chain);
    const style = cards.some((c) => c.branch) ? 'branched' : (cards.length === 1 ? 'legacy-single' : (hasOpener ? 'three-act' : 'legacy-multi'));

    if (!hasOpener && !embedded) {
      if (cards.length >= 2 && !cards.some((c) => c.branch)) {
        err(at, `有两幕回响却没有 lg_${chain}_open 开头卡（旧链请确认开头写在章节卡里）`);
      } else {
        err(at, '找不到开头来源（既没有 lg_<chain>_open，也没有任何事件/章节卡的 ledgerAdd 写这个 chain）');
      }
    }
    if (!hasOpener && style === 'three-act') err(at, '有两幕回响却没有 lg_<chain>_open 开头卡');

    cards.forEach((c, i) => {
      const ca = `${at}[${i}]${c.branch ? `(${c.branch})` : ''}`;
      if (!c.title || typeof c.title !== 'string') err(ca, '缺 title');
      if (c.body === undefined) err(ca, '缺 body');
      else if (typeof c.body !== 'string' && typeof c.body !== 'function') err(ca, 'body 类型不对');
      if (c.scene != null && !VALID_SCENES.has(c.scene)) err(ca, `scene 不合法：'${c.scene}'`);
      if (!Array.isArray(c.opts) || !c.opts.length) { err(ca, 'opts 为空'); return; }
      c.opts.forEach((o, j) => {
        const oa = `${ca}.opt${j}`;
        if (!o.t || !o.res) err(oa, '缺 t / res');
        if (typeof o.fx !== 'function') err(oa, '缺 fx');
      });
    });

    if (style === 'three-act') {
      if (cards.length !== 2) err(at, `新格式链应「开头 + 两幕」（现有 ${cards.length} 张回响）`);
      const first = cards[0];
      const nextN = (first.opts || []).filter((o) => hasNext(o.fx)).length;
      if ((first.opts || []).length < 2) err(at, '第一幕选项少于 2 个');
      if (!nextN) err(at, '第一幕没有一个选项挂第二笔（缺 next()）');
      else if (nextN < 2) warn(at, `第一幕只有 ${nextN} 个选项挂第二笔（brief 建议 ≥2）`);
      const last = cards[cards.length - 1];
      if ((last.opts || []).length < 2) err(at, '第二幕选项少于 2 个');
      (last.opts || []).forEach((o, j) => {
        if (!hasSettle(o.fx)) err(`${at}.last.opt${j}`, '第二幕选项没有 ledgerSettle');
        if (hasNext(o.fx)) err(`${at}.last.opt${j}`, '第二幕不应该再 next()');
      });
    } else if (style === 'branched') {
      const groups = new Map();
      cards.forEach((c) => {
        const b = c.branch || '(none)';
        if (!groups.has(b)) groups.set(b, []);
        groups.get(b).push(c);
      });
      for (const [b, list] of groups) {
        const ga = `${at}.branch:${b}`;
        if (list.length > 3) warn(ga, `这一支有 ${list.length} 幕（建议 ≤3）`);
        const last = list[list.length - 1];
        (last.opts || []).forEach((o, j) => {
          if (!hasSettle(o.fx)) err(`${ga}.last.opt${j}`, '幕尾选项没有 ledgerSettle');
          if (hasNext(o.fx)) err(`${ga}.last.opt${j}`, '幕尾不应该再 next()');
        });
        if (list.length >= 2) {
          const nn = (list[0].opts || []).filter((o) => hasNext(o.fx)).length;
          if (!nn) err(ga, '第一幕没有选项挂下一幕');
        }
      }
    } else if (style === 'legacy-single') {
      /* 旧链：一卡收束。只查「每个选项都能把账了掉」。 */
      const c = cards[0];
      if ((c.opts || []).length < 2) warn(at, '只有 1 个选项的旧链回响，玩家没有选择余地');
      (c.opts || []).forEach((o, j) => {
        if (!hasSettle(o.fx)) err(`${at}.opt${j}`, '旧链回响选项没有 ledgerSettle（账会永远挂着）');
      });
    } else {
      warn(at, '没有开头卡、也不是单幕旧链：按旧链放行，请确认开头在哪张章节卡里');
    }
    chainReports.push({ chain, style, cards: cards.length, hasOpener, embedded: embedded ? [...embedded] : [] });
  }

  /* 「三个选项全记账」只对新格式（不分岔）提示；分岔旧链本来就三支各记一笔。 */
  for (const [chain, op] of openersByChain.entries()) {
    const style = chainReports.find((r) => r.chain === chain)?.style;
    if (style !== 'three-act') continue;
    const opts = op.opts || [];
    if (opts.length && opts.every((o) => o.ledger)) warn(`LEDGER_OPENERS:${op.id}`, '所有选项都记账：缺「不按对方期待来」的分支');
  }

  for (const chain of openersByChain.keys()) {
    if (!returns[chain]) err(`LEDGER_RETURNS.${chain}`, '有开头卡但没有回响表');
  }
  const styles = {};
  for (const r of chainReports) styles[r.style] = (styles[r.style] || 0) + 1;
  return {
    total: chainReports.length,
    note: `开头 ${openersByChain.size} 张 / 回响 ${Object.keys(returns).length} 链 · ` +
      Object.entries(styles).map(([k, v]) => `${k} ${v}`).join(' · '),
  };
});

/* ------------------------ 5. 因果链：运行时闭合（模拟） ------------------------ */
/* 只对新格式（有 lg_<chain>_open）跑：真的执行开头选项、推到 due、抽回响、逐个选项跑 fx，
 * 看第二幕收束、账清、没有第三笔。旧链（开头在章节卡里）不做自动模拟，避免误杀。 */
function freshState() {
  const s = {
    spirit: { element: 'water', subElement: 'metal', quality: '中品', grade: 1, traits: [] },
    life: null, merit: 0, done: {},
  };
  const l = life.ensure(s);
  l.year = 24;
  l.span = 90;
  l.realm = 1;
  l.lingshi = 999;
  l.bag.pill = 3;
  l.bag.herb = 5;
  l.bag.charm = 3;
  return s;
}

function simulate(chain, opener, opt, optIndex) {
  const s0 = freshState();
  if (opt.cond && !opt.cond(s0)) return { optIndex, skipped: true };
  try { opt.fx(s0); } catch (e) { return { optIndex, error: `开头选项执行抛错：${e.message}` }; }
  let s = s0;
  let row = life.ensure(s).ledger.find((r) => r.chain === chain);
  if (!row) return { optIndex, error: '开头选项记了账，但账本里没有这条链（ledgerAdd 的 chain 写错？）' };
  const steps = [];
  for (let depth = 0; depth < 4; depth++) {
    const list = (life.LEDGER_RETURNS[chain] || []).filter((c) => !c.branch || c.branch === row.branch);
    const stage = Math.min(row.stage, list.length - 1);
    const expected = list[stage];
    if (!expected) return { optIndex, error: `第 ${depth + 1} 幕没有可用回响（stage ${row.stage}）`, steps };
    const l = life.ensure(s);
    l.year = Math.max(l.year, row.due);
    row.shown = -99;
    const scene = row.scene && row.scene !== 'any' ? row.scene : 'map';
    const card = life.ledgerEventFor(s, scene);
    if (!card) return { optIndex, error: `第 ${depth + 1} 幕到期弹不出卡（due ${row.due} / scene ${scene}）`, steps };
    if (card.title !== expected.title) {
      return { optIndex, error: `第 ${depth + 1} 幕来的不是本支回响（期望「${expected.title}」，实际「${card.title}」）`, steps };
    }
    const oldDue = row.due;
    const rowId = row.id;
    const optStatus = [];
    let advance = null;
    let settledState = null;
    for (let i = 0; i < card.opts.length; i++) {
      const s2 = structuredClone(s);
      const l2 = life.ensure(s2);
      const r2 = l2.ledger.find((r) => r.chain === chain);
      if (!r2) { optStatus.push({ i, status: 'missing-row' }); continue; }
      l2.year = Math.max(l2.year, r2.due);
      r2.shown = -99;
      const c2 = life.ledgerEventFor(s2, scene);
      const io = c2 && c2.opts[i];
      if (!io) { optStatus.push({ i, status: 'unreachable' }); continue; }
      if (io.cond && !io.cond(s2)) { optStatus.push({ i, status: 'cond-false' }); continue; }
      try { io.fx(s2); } catch (e) { optStatus.push({ i, status: 'throw', msg: e.message }); continue; }
      const l3 = life.ensure(s2);
      const after = l3.ledger.find((r) => r.chain === chain);
      const settled = !!(l3.ledgerDone[rowId] || l3.ledgerLost[rowId]);
      let status;
      if (!after) status = settled ? 'settled' : 'gone';
      else if (after.id !== rowId) status = 'advanced';
      else if (after.due !== oldDue || after.shown === -99) status = 'deferred';
      else status = 'noop';
      optStatus.push({ i, status, ...(status === 'advanced' ? { nextId: after.id, nextStage: after.stage } : {}) });
      if (status === 'advanced' && !advance) advance = { s: s2, row: after };
      if (status === 'settled' && !settledState) settledState = s2;
    }
    steps.push({ title: card.title, globalIndex: (life.LEDGER_RETURNS[chain] || []).indexOf(expected), opts: optStatus });
    if (!advance) {
      /* 最后一幕：收束发生在某个选项的状态里，收尾要看那份状态。 */
      if (settledState) s = settledState;
      break;
    }
    s = advance.s;
    row = advance.row;
  }
  const lend = life.ensure(s);
  const active = lend.ledger.find((r) => r.chain === chain);
  const closed = !active && !!(
    Object.keys(lend.ledgerDone || {}).some((id) => id.startsWith(`lg_${chain}_`)) ||
    Object.keys(lend.ledgerLost || {}).some((id) => id.startsWith(`lg_${chain}_`))
  );
  return { optIndex, steps, closed, branch: row.branch || null };
}

section('因果链 · 运行时闭合', () => {
  let simChains = 0;
  let simRuns = 0;
  for (const [chain, opener] of openersByChain.entries()) {
    const cards = life.LEDGER_RETURNS[chain] || [];
    if (!cards.length) continue; // 结构那节已经报过
    simChains++;
    const reached = new Set();
    const runs = [];
    opener.opts.forEach((o, i) => {
      if (!o.ledger) return;
      const r = simulate(chain, opener, o, i);
      runs.push(r);
      simRuns++;
      if (r.skipped) return;
      if (r.error) { err(`SIM:${chain}`, `开头选项 ${i}：${r.error}`); return; }
      for (const step of r.steps) {
        if (step.globalIndex >= 0) reached.add(step.globalIndex);
        for (const st of step.opts) {
          if (st.status === 'throw') err(`SIM:${chain}`, `「${step.title}」选项 ${st.i} 执行抛错：${st.msg}`);
          if (st.status === 'noop') err(`SIM:${chain}`, `「${step.title}」选项 ${st.i} 对这笔账毫无作用（没 settle、没 next、没延期）`);
          if (st.status === 'gone') err(`SIM:${chain}`, `「${step.title}」选项 ${st.i} 把账删了却没进 ledgerDone/ledgerLost`);
          if (st.status === 'missing-row') err(`SIM:${chain}`, `「${step.title}」选项 ${st.i} 执行前这笔账已经不在了`);
        }
      }
      if (!r.closed) err(`SIM:${chain}`, `开头选项 ${i} 走的这条路没有收束（${r.steps.map((x) => x.title).join(' → ') || '无回响'}）`);
      if (chainReports.find((c) => c.chain === chain)?.style === 'three-act' && r.steps.length > 2) {
        err(`SIM:${chain}`, `开头选项 ${i} 走了 ${r.steps.length} 幕（新格式应为两幕）`);
      }
    });
    (life.LEDGER_RETURNS[chain] || []).forEach((c, idx) => {
      if (!reached.has(idx)) err(`SIM:${chain}`, `回响卡「${c.title}」在任何一条路上都到不了`);
    });
    const rep = chainReports.find((c) => c.chain === chain);
    if (rep) rep.sim = runs;
  }
  return { total: simChains, note: `模拟 ${simChains} 条 / ${simRuns} 个开头选项` };
});

/* ------------------------------ 6. 扩展包接线与前缀 ------------------------------ */
section('扩展包接线 / id 前缀', () => {
  const eventSet = new Set((life.EVENTS || []).map((e) => e.id));
  const mindSet = new Set((life.MINDS || []).map((d) => d.id));
  const openerSet = new Set((life.LEDGER_OPENERS || []).map((o) => o.id));

  const families = [
    { file: 'src/data_events_ext.js', prefix: /^a2e_/, loose: /^a2e1_/, list: EVENTS_EXT, wired: eventSet, kind: '事件' },
    { file: 'src/data_events_ext2.js', prefix: /^a2e2_/, list: EVENTS_EXT2, wired: eventSet, kind: '事件' },
    { file: 'src/data_events_ext3.js', prefix: /^a2e3_/, list: EVENTS_EXT3, wired: eventSet, kind: '事件' },
    { file: 'src/data_events_ext4.js', prefix: /^a2e4_/, list: EVENTS_EXT4, wired: eventSet, kind: '事件' },
    { file: 'src/data_events_ext5.js', prefix: /^a2e5_/, list: EVENTS_EXT5, wired: eventSet, kind: '事件' },
    { file: 'src/data_events_ext6.js', prefix: /^a2e6_/, list: EVENTS_EXT6, wired: eventSet, kind: '事件' },
    { file: 'src/data_events_ext7.js', prefix: /^a2e7_/, list: EVENTS_EXT7, wired: eventSet, kind: '事件' },
    { file: 'src/data_mind_ext.js', prefix: /^mx_/, list: MINDS_EXT, wired: mindSet, kind: '心事' },
    { file: 'src/data_mind_ext2.js', prefix: /^mx2_/, list: MINDS_EXT2, wired: mindSet, kind: '心事' },
    { file: 'src/data_mind_ext3.js', prefix: /^mx3_/, list: MINDS_EXT3, wired: mindSet, kind: '心事' },
    { file: 'src/data_mind_ext4.js', prefix: /^mx4_/, list: MINDS_EXT4, wired: mindSet, kind: '心事' },
    { file: 'src/data_events_ext8.js', prefix: /^a2e8_/, list: EVENTS_EXT8, wired: eventSet, kind: '事件' },
    { file: 'src/data_events_ext9.js', prefix: /^a2e9_/, list: EVENTS_EXT9, wired: eventSet, kind: '事件' },
    { file: 'src/data_events_ext10.js', prefix: /^(a2e\d*_|e1[2-6]_)/, list: EVENTS_EXT10, wired: eventSet, kind: '事件' },
    { file: 'src/data_events_ext11.js', prefix: /^(a2e\d*_|e1[2-6]_)/, list: EVENTS_EXT11, wired: eventSet, kind: '事件' },
    { file: 'src/data_events_ext12.js', prefix: /^(a2e\d*_|e1[2-6]_)/, list: EVENTS_EXT12, wired: eventSet, kind: '事件' },
    { file: 'src/data_events_ext13.js', prefix: /^(a2e\d*_|e1[2-6]_)/, list: EVENTS_EXT13, wired: eventSet, kind: '事件' },
    { file: 'src/data_events_ext14.js', prefix: /^(a2e\d*_|e1[2-6]_)/, list: EVENTS_EXT14, wired: eventSet, kind: '事件' },
    { file: 'src/data_events_ext15.js', prefix: /^a2e15_/, list: EVENTS_EXT15, wired: eventSet, kind: '事件' },
    { file: 'src/data_events_ext16.js', prefix: /^w75_/, list: EVENTS_EXT16, wired: eventSet, kind: '事件' },
    { file: 'src/data_events_ext17.js', prefix: /^r27_/, list: EVENTS_EXT17, wired: eventSet, kind: '事件' },
    { file: 'src/data_events_ext18.js', prefix: /^r27_h03_/, list: EVENTS_EXT18, wired: eventSet, kind: '事件' },
    { file: 'src/data_mind_ext5.js', prefix: /^mx5_/, list: MINDS_EXT5, wired: mindSet, kind: '心事' },
    { file: 'src/data_mind_ext6.js', prefix: /^mx6_/, list: MINDS_EXT6, wired: mindSet, kind: '心事' },
    { file: 'src/data_mind_ext7.js', prefix: /^mx7_/, list: MINDS_EXT7, wired: mindSet, kind: '心事' },
    { file: 'src/data_mind_ext8.js', prefix: /^mx8_/, list: MINDS_EXT8, wired: mindSet, kind: '心事' },
    { file: 'src/data_mind_ext9.js', prefix: /^mx9_/, list: MINDS_EXT9, wired: mindSet, kind: '心事' },
    { file: 'src/data_mind_ext10.js', prefix: /^mx10_/, list: MINDS_EXT10, wired: mindSet, kind: '心事' },
  ];
  for (const f of families) {
    if (!Array.isArray(f.list)) { err(f.file, '没有导出数组'); continue; }
    for (const c of f.list) {
      if (!c || !c.id) { err(f.file, '有一条没有 id'); continue; }
      if (!f.prefix.test(c.id)) {
        if (f.loose && f.loose.test(c.id)) warn(f.file, `id '${c.id}' 用了 a2e1_ 前缀；BACKLOG 写的是 a2e_（待 lead 定，先放行）`);
        else err(f.file, `id '${c.id}' 前缀不对（应为 ${f.prefix}）`);
      }
      if (!f.wired.has(c.id)) err(f.file, `id '${c.id}' 没被 life.js 接线（import 了但不在 ${f.kind} 池里）`);
    }
  }

  const ledgerFiles = [
    ['src/data_ledger_ext.js', LX1], ['src/data_ledger_ext2.js', LX2], ['src/data_ledger_ext3.js', LX3],
    ['src/data_ledger_ext4.js', LX4], ['src/data_ledger_ext5.js', LX5], ['src/data_ledger_ext6.js', LX6],
    ['src/data_ledger_ext7.js', LX7], ['src/data_ledger_ext8.js', LX8], ['src/data_ledger_ext9.js', LX9],
    ['src/data_ledger_ext10.js', LX10],
    ['src/data_ledger_ext11.js', LX11],
    ['src/data_ledger_ext12.js', LX12],
    ['src/data_ledger_ext13.js', LX13],
    ['src/data_ledger_ext14.js', LX14],
    ['src/data_ledger_ext15.js', LX15],
    ['src/data_ledger_ext16.js', LX16],
    ['src/data_ledger_ext17.js', LX17],
    ['src/data_ledger_ext18.js', LX18],
    ['src/data_ledger_ext19.js', LX19],
    ['src/data_ledger_ext20.js', LX20],
    ['src/data_ledger_ext21.js', LX21],
    ['src/data_ledger_ext22.js', LX22],
    ['src/data_ledger_ext23.js', LX23],
    ['src/data_ledger_ext24.js', LX24],
    ['src/data_ledger_ext25.js', LX25],
    ['src/data_ledger_ext26.js', LX26],
    ['src/data_ledger_ext27.js', LX27],
    ['src/data_ledger_ext28.js', LX28],
  ];
  let extOpeners = 0;
  let extChains = 0;
  for (const [file, mod] of ledgerFiles) {
    const openers = Object.entries(mod).filter(([k]) => /^LEDGER_OPENERS_EXT\d*$/.test(k)).flatMap(([, v]) => v || []);
    const returns = Object.entries(mod).filter(([k]) => /^LEDGER_RETURNS_EXT\d*$/.test(k)).flatMap(([, v]) => Object.entries(v || {}));
    extOpeners += openers.length;
    extChains += returns.length;
    for (const o of openers) {
      if (!/^lg_[a-z0-9]+_open$/.test(o.id || '')) err(file, `开头卡 id '${o.id}' 应为 lg_<chain>_open`);
      if (!openerSet.has(o.id)) err(file, `开头卡 '${o.id}' 没被 life.js 接线`);
    }
    for (const [chain, cards] of returns) {
      if (!Array.isArray(cards) || !cards.length) { err(file, `chain '${chain}' 回响为空`); continue; }
      if (!(life.LEDGER_RETURNS || {})[chain]) err(file, `chain '${chain}' 没被 life.js 接线`);
    }
  }
  return { total: extOpeners + extChains, note: `ext 开头 ${extOpeners} / ext 链 ${extChains}` };
});

/* ------------------------------ 7. 数值与文风 ------------------------------ */
section('数值阈值 / log 类型', () => {
  /* 每个 fx 单独看；ext 里写的按新内容建议区间再提一次 WARN。 */
  const extFx = new Set();
  const markExt = (cards) => {
    for (const c of cards || []) for (const o of c.opts || []) if (typeof o.fx === 'function') extFx.add(o.fx);
  };
  markExt(EVENTS_EXT); markExt(EVENTS_EXT2); markExt(EVENTS_EXT3); markExt(EVENTS_EXT4); markExt(EVENTS_EXT5); markExt(EVENTS_EXT6); markExt(EVENTS_EXT7);
  markExt(EVENTS_EXT8); markExt(EVENTS_EXT9); markExt(EVENTS_EXT10); markExt(EVENTS_EXT11); markExt(EVENTS_EXT12); markExt(EVENTS_EXT13); markExt(EVENTS_EXT14); markExt(EVENTS_EXT15); markExt(EVENTS_EXT16); markExt(EVENTS_EXT17); markExt(EVENTS_EXT18);
  markExt(MINDS_EXT); markExt(MINDS_EXT2); markExt(MINDS_EXT3); markExt(MINDS_EXT4); markExt(MINDS_EXT5); markExt(MINDS_EXT6); markExt(MINDS_EXT7); markExt(MINDS_EXT8); markExt(MINDS_EXT9); markExt(MINDS_EXT10);

  const items = [];
  const push = (where, fn) => { if (typeof fn === 'function') items.push([where, fn]); };
  for (const e of life.EVENTS || []) for (const o of e.opts || []) push(`EVENTS:${e.id}`, o.fx);
  for (const o of life.LEDGER_OPENERS || []) for (const x of o.opts || []) push(`LEDGER:${o.id}`, x.fx);
  for (const [chain, cards] of Object.entries(life.LEDGER_RETURNS || {})) {
    for (const c of cards) for (const o of c.opts || []) push(`LEDGER:${chain}`, o.fx);
  }
  for (const c of life.CHAPTER_CARDS || []) for (const o of c.opts || []) push(`CHAPTER:${c.id}`, o.fx);

  let scanned = 0;
  const seen = new Set();
  for (const [where, fn] of items) {
    if (seen.has(fn)) continue;
    seen.add(fn);
    const s = src(fn);
    if (!s) continue;
    scanned++;
    const softNote = extFx.has(fn);
    const grab = (re) => {
      const out = [];
      let m;
      re.lastIndex = 0;
      while ((m = re.exec(s))) out.push(Number(m[1]));
      return out;
    };
    const checksN = {
      favor: /addFavor\(\s*s\s*,\s*'[^']*'\s*,\s*(-?\d+)\s*\)/g,
      merit: /gainMerit\(\s*s\s*,\s*(-?\d+)\s*\)/g,
      lingshi: /addLingshi\(\s*s\s*,\s*(-?\d+)\s*\)/g,
      spendLingshi: /spendLingshi\(\s*s\s*,\s*(-?\d+)\s*\)/g,
      span: /addSpanYears\(\s*s\s*,\s*(-?\d+)\s*\)/g,
      trib: /addTribBoost\(\s*s\s*,\s*(-?[\d.]+)\s*\)/g,
      intent: /addIntent\(\s*s\s*,\s*(-?\d+)\s*\)/g,
      wu: /\.wu\s*\+=\s*(-?[\d.]+)/g,
    };
    for (const [key, re] of Object.entries(checksN)) {
      for (const v of grab(re)) {
        if (Math.abs(v) > CAP[key]) err(where, `${key} 数值 ${v} 超过硬上限 ${CAP[key]}`);
        else if (softNote && Math.abs(v) > SOFT[key]) warn(where, `${key} 数值 ${v} 超过新内容建议上限 ${SOFT[key]}`);
      }
    }
    for (const m of s.matchAll(/log\(\s*s\s*,\s*'([a-z]+)'/g)) {
      if (!VALID_LOG.has(m[1])) err(where, `log 的 kind '${m[1]}' 不合法（可用：${[...VALID_LOG].join('/')}）`);
    }
  }
  return { total: scanned, note: `扫描 ${scanned} 个 fx · 硬上限 ${JSON.stringify(CAP)}` };
});

/* ------------------------------ 输出 ------------------------------ */
if (JSON_OUT) {
  const report = {
    ok: errors.length === 0,
    when: new Date().toISOString(),
    stats: {
      events: (life.EVENTS || []).length,
      minds: (life.MINDS || []).length,
      openers: (life.LEDGER_OPENERS || []).length,
      chains: Object.keys(life.LEDGER_RETURNS || {}).length,
      people: Object.keys(life.PEOPLE || {}).length,
    },
    checks: checks.map((c) => ({ name: c.name, total: c.total || 0, note: c.note || '', errors: c.errors, warnings: c.warnings })),
    chains: chainReports.map((c) => ({ chain: c.chain, style: c.style, cards: c.cards, hasOpener: c.hasOpener })),
    errors,
    warnings,
  };
  console.log(JSON.stringify(report, null, 2));
} else {
  const line = '='.repeat(64);
  console.log(line);
  console.log('灵墟 · 内容统一校验（K-03）');
  console.log(line);
  console.log(`事件 ${(life.EVENTS || []).length} · 心事 ${(life.MINDS || []).length} · ` +
    `账本开头 ${(life.LEDGER_OPENERS || []).length} · 回响链 ${Object.keys(life.LEDGER_RETURNS || {}).length} · ` +
    `人物 ${Object.keys(life.PEOPLE || {}).length}`);
  console.log('');
  checks.forEach((c, i) => {
    const flag = c.errors ? 'FAIL' : 'PASS';
    console.log(`-- ${i + 1}. ${c.name} --`);
    console.log(`   [${flag}] ${c.total != null ? c.total + ' 项' : ''}${c.note ? ' · ' + c.note : ''}` +
      ` · 错误 ${c.errors} · 提示 ${c.warnings}`);
  });
  console.log('');

  const issues = [...errors, ...warnings];
  if (issues.length) {
    console.log('-- 问题明细 --');
    for (const it of issues) console.log(`   [${it.level}] ${it.where} — ${it.msg}`);
    console.log('');
  }

  /* 因果链一览：每条链一行，旧链标明放行原因。 */
  console.log('-- 因果链一览 --');
  for (const r of chainReports) {
    const tag = r.style === 'three-act' ? '新格式'
      : r.style === 'branched' ? '旧链·分岔'
        : r.style === 'legacy-single' ? '旧链·单幕' : '旧链·待确认';
    console.log(`   ${r.chain.padEnd(10)} ${tag}  回响 ${r.cards} 张` +
      `${r.hasOpener ? '' : '  开头在章节/事件卡'}`);
  }
  console.log('');

  if (VERBOSE) {
    console.log('-- 模拟路径（--verbose） --');
    for (const r of chainReports) {
      for (const run of r.sim || []) {
        if (run.skipped) { console.log(`   ${r.chain} 开头选项 ${run.optIndex}：条件不满足，跳过`); continue; }
        if (run.error) { console.log(`   ${r.chain} 开头选项 ${run.optIndex}：${run.error}`); continue; }
        const path = run.steps.map((s) => `「${s.title}」[${s.opts.map((o) => o.status).join('/')}]`).join(' → ');
        console.log(`   ${r.chain} 开头选项 ${run.optIndex}：${path} ${run.closed ? '→ 收束' : '→ 未收束'}`);
      }
    }
    console.log('');
  }

  console.log(line);
  console.log(`汇总：ERROR ${errors.length} · WARN ${warnings.length}`);
  if (!errors.length) console.log('全绿：内容校验通过（退出码 0）');
  else console.log('未通过：先修 ERROR（退出码 1）');
  console.log(line);
}

if (errors.length) process.exitCode = 1;
