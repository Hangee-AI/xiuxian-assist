/**
 * 跨世图鉴 ·「百册」
 * ------------------------------------------------------------------
 * 每一世都会忘，这一册不会。和「传承」一样单独存一份 localStorage，
 * 记的是「你曾经见过 / 斗过 / 炼成 / 了结」，一世一世地攒。
 *
 * 规则：
 *   - 只记名字，不碰任何核心数值。唯一的回报是「前世余泽」：
 *     按已录条目数每 12 条换 1 点悟，每世最多领 3 次（领没领记在这一世身上）。
 *   - 没解锁的一律显示 ???，总数如实写，让人知道还差多少。
 *   - 各分类默认折叠（原生 <details>），点开才看名录。
 *
 * 数据源：data_people.js / data_dan.js / data_runes.js / data_dark.js /
 *         data_mind.js / data_paths.js；妖兽与结局名录定义在页面与命簿里，
 *         这里抄一份用于展示——改那两处时记得同步改这里。
 */
import { PEOPLE, PEOPLE_ORDER } from './data_people.js';
import { DAN_RECIPES } from './data_dan.js';
import { CRAFT_RECIPES } from './data_runes.js';
import { DARK_RECIPES } from './data_dark.js';
import { MINDS } from './data_mind.js';
import { PATH_CARDS } from './data_paths.js';

import { CODEX_KEY as KEY, CODEX_VERSION, migrateCodex } from './save-keys.js';

/* 与 pano.js 的 BEASTS 一一对应（key 相同）。desc 是图鉴视角的志怪小记，
 * 与战斗时的 desc 不同角度：那是它如何伤你，这是山里人如何传它。 */
const BEASTS = [
  { id: 'beast_01', name: '青面獠', desc: '据守山人讲，它专挑雪夜下山，不为食，只为听人间的爆竹。' },
  { id: 'beast_02', name: '雾中影', desc: '雾起时它才显形；你数清它有几条腿，雾就散了。' },
  { id: 'beast_03', name: '独眼魈', desc: '独眼能看阳，也能看阴。它盯着你，是在替谁认人。' },
  { id: 'beast_04', name: '白额虎', desc: '守山人信它识得每一条下山的路，却从没见它真的走过。' },
  { id: 'beast_05', name: '青鳞蛟', desc: '旱了三季的潭里它盘着，像在等一个该来的人。' },
  { id: 'beast_06', name: '赤背蟾', desc: '背上的朱砂是药也是毒；采药人绕着走，走疾了反而遇得上。' },
  { id: 'beast_07', name: '莲尾狐', desc: '尾尖那朵莲是真是假没人说清，它自己大约也忘了。' },
  { id: 'beast_08', name: '负碑龟', desc: '碑上无字，它驮了不知多少年，像在等碑自己说话。' },
  { id: 'beast_09', name: '血鸦', desc: '一群血鸦盘旋，多半是山里刚有人过了劫——或是快了。' },
  { id: 'beast_10', name: '骨鹿', desc: '鹿角是白的，踩过的雪地不留印；猎户说它本不该在这山。' },
];

/* 与 life.js endingOf 的 key 一一对应 */
const ENDINGS = [
  { id: 'stele', name: '碑', hint: '名字刻上山门的那一种', desc: '名字上了山门的碑，后人来时念得出，你便还在。' },
  { id: 'return', name: '还', hint: '把道行倒回井里的那一种', desc: '把道行倒回井里，像从未学过——只是水底多了个影。' },
  { id: 'push', name: '推', hint: '台上站着别人的那一种', desc: '台上站着的换了别人，你成了台下鼓掌里的一个。' },
  { id: 'back', name: '回', hint: '下了山的那一种', desc: '下山时回头看了一眼，山门比来时远了些。' },
  { id: 'nameless', name: '无名', hint: '没有名字的那一种', desc: '没有名字的那一种，连碑都懒得刻你。' },
  { id: 'thunder', name: '雷', hint: '雷落下来的那一种', desc: '雷落下来那一下，山里静得能听见自己从前说的话。' },
  { id: 'out', name: '出', hint: '从门后走出去的那一种', desc: '门后没有碑。走出去的人，不算死在这座山上。' },
  { id: 'bound', name: '账', hint: '站住了、账没清的那一种', desc: '雷没劈你，是因为它要把账留给你自己。碑上留了一块空。' },
  { id: 'well', name: '井', hint: '守着井口的那一种', desc: '没有上去，也没有下去。名册上你那一页一直空着。' },
  { id: 'lamp', name: '灯', hint: '接下守台老人那盏火的那一种', desc: '替后来的人记名字，纸不够了自己带。' },
  { id: 'demon', name: '魔', hint: '用邪门的路站住了的那一种', desc: '雷到你头顶三寸，拐了个弯。账还在，只是不再有人来收。' },
  { id: 'heir', name: '传', hint: '没上台、有人接着活的那一种', desc: '山门没有给你立碑。你教过的那一式，还留在剑冢的石头上。' },
];

const PATHS = [
  { id: 'dan', name: '炼丹', desc: '炉火不欺人，火候差一分，成的是药还是毒，烧过才知道。' },
  { id: 'fu', name: '制符', desc: '朱砂落纸成界，一道符管的是人管不了的事。' },
  { id: 'zhen', name: '阵法', desc: '阵是借天地之力，布好了，山自己替你守。' },
  { id: 'xie', name: '邪门', desc: '旁门左道不是不能走，只是走一步，回头路就少一步。' },
];

const MOUNTS = [
  { id: 'crane', name: '白鹤', desc: '它落你肩头的那刻，山门到云海就只是一跃。' },
  { id: 'deer', name: '青鹿', desc: '它认得雾里的路；你只管闭眼，它带你出去。' },
  { id: 'fox', name: '赤狐', desc: '它载你跑起来像一道火，林子里的兽都让开。' },
];

const RECIPES = [...DAN_RECIPES, ...CRAFT_RECIPES, ...DARK_RECIPES].map((r) => ({ id: r.id, name: r.name }));
const ADV = PATH_CARDS.filter((c) => c.path === 'shu').map((c) => ({ id: c.id, name: c.title }));
/* 众生 = 人物志上有名有姓的固定人物：脸换世不换，才值得跨世记 */
const CAST = PEOPLE_ORDER.map((id) => ({ id, name: PEOPLE[id].name, title: PEOPLE[id].title }));
const MIND_LIST = MINDS.map((m) => ({ id: m.id, name: m.title }));

export const CATS = {
  people: { label: '众生', note: '人物志上说过话的人，换一世也认得', items: CAST },
  close: { label: '知己', note: '亲疏到过「交心」的人', items: CAST },
  sworn: { label: '生死之交', note: '亲疏到过顶的人——不必开口也知道', items: CAST },
  beasts: { label: '百妖', note: '斗过的与没斗过的，都在这山里', items: BEASTS },
  recipes: { label: '方术', note: '亲手炼成过的方子（丹·符·阵·邪门）', items: RECIPES },
  adv: { label: '残页', note: '路上遇见、听懂了的残页', items: ADV },
  paths: { label: '道途', note: '拜过山门的手艺', items: PATHS },
  mounts: { label: '坐骑', note: '收服过的兽', items: MOUNTS },
  endings: { label: '结局', note: '一世收场的方式，据说有十二种', items: ENDINGS },
  minds: { label: '心事', note: '了结过的心事', items: MIND_LIST },
};

/* ------------------------------ 读写 ------------------------------ */

function read() {
  try {
    const d = migrateCodex(JSON.parse(localStorage.getItem(KEY) || 'null'));
    if (d) return d;
  } catch { /* 隐私模式 / 坏档 */ }
  return { v: CODEX_VERSION, cats: {}, seeds: {} };
}

function write(d) {
  d.v = CODEX_VERSION;
  try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* 写不进去就算了 */ }
}

/** 这一世见过几世了：按稳定 seed 计数，当前一世也算在内 */
function lifeCount(d, seed) {
  if (seed != null && !d.seeds[seed]) { d.seeds[seed] = 1; return true; }
  return false;
}

export function lives(state) {
  const d = read();
  return Object.keys(d.seeds).length || 1;
}

/** 一世走完时记账：按 seed 防重，累计活过的年数——「出」的跨世总结算用 */
export function finishLife(state) {
  const d = read();
  const l = state && state.life;
  if (!l || !l.seed || !l.year) return;
  const done = d.finished || (d.finished = {});
  if (done[l.seed]) return;
  done[l.seed] = 1;
  d.totalYears = (d.totalYears || 0) + l.year;
  write(d);
}

/** 跨世总结算：第几世、合计几年（在世的那一世也计入，死了没点的不会重算） */
export function lifeSum(state) {
  const d = read();
  const l = (state && state.life) || {};
  const cur = l.seed && d.finished && d.finished[l.seed] ? 0 : (l.year || 0);
  return { lives: lives(state), totalYears: (d.totalYears || 0) + cur };
}

/** 记一笔：state 用来认「这是哪一世」。返回是否首次解锁。 */
export function record(state, cat, id) {
  if (!CATS[cat] || !id) return false;
  const d = read();
  const l = state && state.life;
  if (l && l.seed) lifeCount(d, l.seed);
  const bucket = d.cats[cat] || (d.cats[cat] = {});
  const isNew = !bucket[id];
  bucket[id] = (bucket[id] || 0) + 1;
  write(d);
  return isNew;
}

export function unlocked(state, cat, id) {
  const d = read();
  return !!((d.cats[cat] || {})[id]);
}

/** 亲疏进册：addFavor 的唯一钩子。只记人物志上的固定人物。
 *  返回这次新越过的档（'close' / 'sworn' / null），页面可据此提示。 */
export function recordBond(state, id, favor) {
  if (!PEOPLE[id]) return null;
  const d = read();
  const l = state && state.life;
  if (l && l.seed) lifeCount(d, l.seed);
  const bucket = d.cats.people || (d.cats.people = {});
  bucket[id] = (bucket[id] || 0) + 1;
  const max = d.bondMax || (d.bondMax = {});
  const before = max[id] || 0;
  if (favor > before) max[id] = favor;
  let crossed = null;
  if (before < 85 && favor >= 85) crossed = 'sworn';
  else if (before < 60 && favor >= 60) crossed = 'close';
  if (crossed) {
    const b = d.cats[crossed] || (d.cats[crossed] = {});
    b[id] = (b[id] || 0) + 1;
  }
  write(d);
  return crossed;
}

/** 跨世最高亲疏：人物条目上的角标用 */
export function bondMax(state) {
  return read().bondMax || {};
}

/* ------------------------------ 余泽 ------------------------------ */

export function totals(d = read()) {
  let got = 0, all = 0;
  for (const k of Object.keys(CATS)) {
    const bucket = d.cats[k] || {};
    all += CATS[k].items.length;
    for (const it of CATS[k].items) if (bucket[it.id]) got++;
  }
  return { got, all };
}

const WU_STEP = 12;   // 每 12 条换 1 点悟
const WU_CAP = 3;     // 每世最多领 3 次

/** 这一世还能领几点悟 */
export function wuClaimable(state, d = read()) {
  const l = state && state.life ? state.life : {};
  const reached = Math.min(WU_CAP, Math.floor(totals(d).got / WU_STEP));
  return Math.max(0, reached - (l.codexWu || 0));
}

/** 领取：加进这一世的悟。返回领到的点数（0 = 没得领）。 */
export function claimWu(state) {
  const d = read();
  const gain = wuClaimable(state, d);
  if (!gain) return 0;
  const l = state.life;
  l.codexWu = (l.codexWu || 0) + gain;
  l.wu = (l.wu || 0) + gain;
  return gain;
}

/* ------------------------------ 渲染 ------------------------------ */

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

/** 各分类名录：默认全折叠；未解锁显示 ??? */
export function panelHtml(state) {
  const d = read();
  const t = totals(d);
  const claim = wuClaimable(state, d);
  const claimed = (state && state.life && state.life.codexWu) || 0;
  const bmax = d.bondMax || {};
  const secs = Object.keys(CATS).map((k) => {
    const bucket = d.cats[k] || {};
    const items = CATS[k].items;
    const got = items.filter((it) => bucket[it.id]).length;
    const cast = k === 'people' || k === 'close' || k === 'sworn';
    const rows = items.map((it) => {
      const seen = bucket[it.id];
      if (!seen) return `<span class="cx-item" title="还没遇到过">???</span>`;
      const badge = cast && bmax[it.id] >= 85 ? ' · 生死' : cast && bmax[it.id] >= 60 ? ' · 交心' : '';
      const tip = cast
        ? `跨世亲疏最高 ${bmax[it.id] || 0}${it.title ? ' · ' + it.title : ''}`
        : `见过 ${seen} 次`;
      const sub = !cast && it.desc
        ? `<span style="display:block;opacity:.62;font-size:11px;line-height:1.45;margin-top:3px;font-style:italic">${esc(it.desc)}</span>`
        : '';
      return `<span class="cx-item on" title="${esc(tip)}">${esc(it.name)}${badge}${sub}</span>`;
    }).join('');
    return `<details class="cx-sec">
      <summary><b>${CATS[k].label}</b><span>${CATS[k].note}</span><em>${got} / ${items.length}</em></summary>
      <div class="cx-grid">${rows}</div>
    </details>`;
  }).join('');
  return `<div class="panel-title">百册 · 跨世图鉴</div>
    <div class="panel-text">这是第 <b>${lives(state)}</b> 世。人、妖、方子、结局——见过一次就永远记在册子里，死了也不丢。</div>
    <div class="bar"><span>已录</span><i><b style="width:${Math.min(100, (t.got / Math.max(1, t.all)) * 100)}%"></b></i><em>${t.got} / ${t.all}</em></div>
    ${claim > 0
      ? `<button class="btn gold" id="cx-claim">领前世余泽 · 悟 +${claim}</button>`
      : `<div class="panel-text" style="opacity:.48">${claimed >= WU_CAP
          ? `这一世的 ${WU_CAP} 点已经领完，多录的留给下一世。`
          : `还差 ${WU_STEP - (t.got % WU_STEP)} 条就能再领 1 点悟（这一世已领 ${claimed} / ${WU_CAP}）`}</div>`}
    ${secs}
    <button class="btn ghost" data-close>收起（Esc）</button>`;
}
