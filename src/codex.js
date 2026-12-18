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
 * G-10 口径（不许悄悄改总数）：
 *   - 旧册 10 类 / 244 项 / 去重后 190 项：原样保留，不增不减；「前世余泽」仍只按旧册算。
 *   - 新玩法数据单列 6 类（G-02 斗法对手 16 / G-03 丹符方 16 / G-03 丹符产物 16 /
 *     G-04 后山观景 20 / G-04 信物 4 / G-04 后山宝匣 1 = 73 项），不混进旧册 244/190。
 *   - 全册口径 = 旧册 244 + 新玩法 73 = 317 项；去重后 = 190 + 73 = 263 项。
 *
 * 数据源：data_people.js / data_dan.js / data_runes.js / data_dark.js /
 *         data_mind.js / data_paths.js / data_duel.js / data_recipes.js /
 *         shijing/data.js / shijing/explore_data.js；新玩法解锁由 observe(state)
 *         只读这一世的既有账本（life.duel / life.alchemy / life.obs / life.shijing /
 *         life.chronicle）反推，不新增主档字段。
 */
import { PEOPLE, PEOPLE_ORDER } from './data_people.js';
import { DAN_RECIPES } from './data_dan.js';
import { CRAFT_RECIPES } from './data_runes.js';
import { DARK_RECIPES } from './data_dark.js';
import { MINDS } from './data_mind.js';
import { PATH_CARDS } from './data_paths.js';
import { ITEM_BY_ID } from './data_items.js';
import { DUEL_OPPONENTS, DUEL_TRIGGER_POOLS, DUEL_TRIGGER_TEXT } from './data_duel.js';
import {
  RECIPES as G3_RECIPES,
  OUTPUT_NAMES as G3_OUTPUT_NAMES,
  ALCHEMY_ITEMS as G3_ITEMS,
} from './data_recipes.js';
import { ALL_POINTS as SJ_POINTS, SCENE_BY_ID as SJ_SCENE_BY_ID } from './shijing/data.js';
import { EXPLORE_SCENES, TREASURE_BOX } from './shijing/explore_data.js';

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
  { id: 'stele', name: '碑', hint: '渡劫成功，在「山底下有东西」选「我上去」，且这一世的账已清', desc: '名字上了山门的碑，后人来时念得出，你便还在。' },
  { id: 'return', name: '还', hint: '拓下剑碑、抄完旧册、问过洞里的事，渡劫成功后在「山底下有东西」选「地脉能不能不填」', desc: '把道行倒回井里，像从未学过——只是水底多了个影。' },
  { id: 'push', name: '推', hint: '见过赵阈，渡劫成功后在「山底下有东西」选「换一个人上去」', desc: '台上站着的换了别人，你成了台下鼓掌里的一个。' },
  { id: 'back', name: '回', hint: '渡劫成功后在「山底下有东西」选「我不去」', desc: '下山时回头看了一眼，山门比来时远了些。' },
  { id: 'nameless', name: '无名', hint: '渡劫成功，但始终没在「山底下有东西」定下方向', desc: '名字刻在碑边，小得没人念得出。' },
  { id: 'thunder', name: '雷', hint: '渡劫失败，且再登台的机会已用完（或余寿不足 20 年）', desc: '雷落下来那一下，山里静得能听见自己从前说的话。' },
  { id: 'out', name: '出', hint: '化神 + 道行 900 + 心事清空 + 图鉴到门槛，后山门开时「走出去」', desc: '门后没有碑。走出去的人，不算死在这座山上。' },
  { id: 'bound', name: '账', hint: '渡劫成功、选「我上去」，但推过账 / 拖过期 / 到期账未清', desc: '雷没劈你，是因为它要把账留给你自己。碑上留了一块空。' },
  { id: 'well', name: '井', hint: '渡劫成功后，69 岁「井口的风」或 71 岁「井口无人」选「守下去」', desc: '没有上去，也没有下去。名册上你那一页一直空着。' },
  { id: 'lamp', name: '灯', hint: '渡劫成功后，74 岁「最后一盏灯」送到孤峰下，或 75 岁「最后一夜」把灯留给守台老人', desc: '替后来的人记名字，纸不够了自己带。' },
  { id: 'demon', name: '魔', hint: '走邪门（丹 / 符 / 阵任一门）+ 业力 ≥6 + 渡劫成功选「我上去」', desc: '雷到你头顶三寸，拐了个弯。账还在，只是不再有人来收。' },
  { id: 'heir', name: '传', hint: '从未登台，寿终时有人接着活（收徒 / 73 岁「写下来」/ 情种生死之交）', desc: '山门没有给你立碑。你教过的那一式，还留在剑冢的石头上。' },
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

/* 旧册 · 10 类（总数 244 / 去重 190；别改这张表） */
export const CATS = {
  people: { label: '众生', note: '人物志上说过话的人，换一世也认得', hint: '在各场景遇见此人并打开人物面板；说过话即入册', items: CAST },
  close: { label: '知己', note: '亲疏到过「交心」的人', hint: '与这位人物亲疏到 60（交心）', items: CAST },
  sworn: { label: '生死之交', note: '亲疏到过顶的人——不必开口也知道', hint: '与这位人物亲疏到 85（生死之交）', items: CAST },
  beasts: { label: '百妖', note: '斗过的与没斗过的，都在这山里', hint: '在舆图/后山遇到并与它斗过一回', items: BEASTS },
  recipes: { label: '方术', note: '亲手炼成过的方子（丹·符·阵·邪门）', hint: '在丹房 / 符山 / 邪道亲手炼成此方一次', items: RECIPES },
  adv: { label: '残页', note: '路上遇见、听懂了的残页', hint: '在路上拾得并读懂这页残卷', items: ADV },
  paths: { label: '道途', note: '拜过山门的手艺', hint: '在藏经阁或丹房拜入一门手艺', items: PATHS },
  mounts: { label: '坐骑', note: '收服过的兽', hint: '在洞府收服这只坐骑', items: MOUNTS },
  endings: { label: '结局', note: '一世收场的方式，据说有十二种', hint: '走完一世，在渡劫台或大限时收场', items: ENDINGS },
  minds: { label: '心事', note: '了结过的心事', hint: '在心事页了结这件心事', items: MIND_LIST },
};

/* -------------------------- G-02 / G-03 / G-04 新玩法单列 -------------------------- */

/* G-02 · 斗法对手 16：id 与 data_duel.js 的 DUEL_OPPONENTS 严格一致 */
const DUEL_TRIGGER_OF = {};
for (const [k, pool] of Object.entries(DUEL_TRIGGER_POOLS || {})) {
  for (const id of pool || []) if (!DUEL_TRIGGER_OF[id]) DUEL_TRIGGER_OF[id] = k;
}
const DUEL_ITEMS = DUEL_OPPONENTS.map((o) => {
  const tk = DUEL_TRIGGER_OF[o.id];
  const tname = (DUEL_TRIGGER_TEXT && DUEL_TRIGGER_TEXT[tk] && DUEL_TRIGGER_TEXT[tk].title) || o.sub || '试炼';
  return {
    id: o.id,
    name: o.name,
    sub: o.sub || '',
    desc: o.taunt || o.winLine || '',
    hint: `在「${tname}」遇到它并交手（胜、负、退都入册）`,
    source: `G-02 斗法 · ${tname}`,
  };
});

/* G-03 · 丹符方 16 / 丹符产物 16：id 与 data_recipes.js 严格一致 */
const G3_LINE_NAME = { dan: '丹道', fu: '制符' };
const MAT_LABEL = { herb: '药', blood: '兽血', hide: '兽皮', bone: '兽骨', pill: '丹' };
const matTxt = (k) => MAT_LABEL[k] || k.replace(/^m_/, '');
const G3_RECIPE_BY_ID = Object.fromEntries(G3_RECIPES.map((r) => [r.id, r]));
const G3_ITEMS_BY_ID = Object.fromEntries(G3_ITEMS.map((it) => [it.id, it]));

const G3_RECIPE_ITEMS = G3_RECIPES.map((r) => {
  const line = G3_LINE_NAME[r.line] || r.line;
  const need = Object.entries(r.need || {}).map(([k, n]) => `${matTxt(k)}×${n}`).join('、');
  return {
    id: r.id,
    name: r.name,
    sub: `${line} · ${'一二三'[r.tier - 1] || r.tier}阶`,
    desc: r.text || '',
    hint: `在炼丹房选「${r.name}」方并开炉成功（需 ${need || '按方投料'}；火候四档任选）`,
    source: `G-03 炼丹房 · ${line}`,
  };
});

const G3_PRODUCT_ORDER = [];
for (const r of G3_RECIPES) if (!G3_PRODUCT_ORDER.includes(r.out)) G3_PRODUCT_ORDER.push(r.out);
const G3_PRODUCT_ITEMS = G3_PRODUCT_ORDER.map((id) => {
  const def = G3_ITEMS_BY_ID[id] || ITEM_BY_ID[id] || {};
  const rnames = G3_RECIPES.filter((r) => r.out === id).map((r) => r.name);
  return {
    id,
    name: G3_OUTPUT_NAMES[id] || def.name || id,
    sub: String(id).startsWith('p_') ? '丹' : '符',
    desc: def.desc || def.text || '',
    hint: `在炼丹房炼成「${rnames.join(' / ') || '对应方子'}」后得到`,
    source: 'G-03 炼丹房 · 成丹 / 成符',
  };
});

/* G-04 · 后山观景 20 / 信物 4 / 宝匣 1：id 与 shijing 数据严格一致 */
const SJ_ITEMS = SJ_POINTS.map((p) => {
  const sc = SJ_SCENE_BY_ID[p.scene] || {};
  return {
    id: p.id,
    name: p.label,
    sub: `${sc.name || p.scene} · 观景 ${p.n}/4`,
    desc: p.text || '',
    hint: `去后山秘境「${sc.title || sc.name || p.scene}」走到这处观景（观景录收录）`,
    source: `G-04 后山秘境 · ${sc.short || sc.name || p.scene}`,
  };
});

const RELIC_ITEMS = Object.values(EXPLORE_SCENES)
  .filter((s) => s && s.token)
  .map((s) => {
    const how = s.id === 'burn' ? '点齐三盏长明灯'
      : s.id === 'abyss' ? '下潭破心魔（或以符/阵镇心，或以无锋/焚心）'
      : s.id === 'grove' ? '循线索寻得听雾铃'
      : '循线索拓下无字碑';
    return {
      id: s.token,
      name: s.tokenName,
      sub: s.short || s.name || s.id,
      desc: s.clueText || s.desc || '',
      hint: `入后山秘境「${s.name}」，${how}，带出山即入册`,
      source: `G-04 后山秘境 · ${s.short || s.name || s.id}`,
    };
  });

export const TREASURE_ID = 'shijing_box';
const TREASURE_ITEMS = [{
  id: TREASURE_ID,
  name: TREASURE_BOX.name,
  sub: '三信物换宝',
  desc: TREASURE_BOX.desc || '',
  hint: '集满 3 件信物，在后山出山页或主游戏秘境面板换一次后山宝匣',
  source: 'G-04 后山秘境 · 三信物换宝',
}];

/* 新玩法 6 类，单列在旧册之外；不参与「前世余泽」的旧口径 */
export const GAMEPLAY_CATS = {
  duel: {
    label: '斗法对手', note: 'G-02 斗法 · 试炼 / 仇账 / 渡劫 / 后山遇过的对手',
    hint: '在斗法里与它交手一次（胜、负、退都入册）', items: DUEL_ITEMS,
  },
  g3_recipe: {
    label: '丹符方', note: 'G-03 炼丹房 · 16 张方子（丹道 9 · 制符 7）',
    hint: '在炼丹房选方开炉并成功一次', items: G3_RECIPE_ITEMS,
  },
  g3_product: {
    label: '丹符产物', note: 'G-03 炼丹房 · 16 种新丹新符（9 丹 · 7 符）',
    hint: '在炼丹房炼成对应方子后得到', items: G3_PRODUCT_ITEMS,
  },
  scenery: {
    label: '后山观景', note: 'G-04 后山秘境 · 20 处观景点（观景录）',
    hint: '在后山秘境走到并观看这处景点', items: SJ_ITEMS,
  },
  relics: {
    label: '后山信物', note: 'G-04 后山秘境 · 四路信物（听雾铃 / 铁索扣 / 长明灯花 / 无字碑拓）',
    hint: '入后山秘境，在该路取得信物并带出山', items: RELIC_ITEMS,
  },
  treasure: {
    label: '后山宝匣', note: 'G-04 后山秘境 · 三信物换宝',
    hint: '集满 3 件信物，在后山结算页或秘境面板换一次宝匣', items: TREASURE_ITEMS,
  },
};

const ALL_DEFS = { ...CATS, ...GAMEPLAY_CATS };
const PLAY_ITEM_IDS = {};
for (const k of Object.keys(GAMEPLAY_CATS)) {
  PLAY_ITEM_IDS[k] = new Set(GAMEPLAY_CATS[k].items.map((it) => it.id));
}

function findItem(cat, id) {
  const def = ALL_DEFS[cat];
  if (!def) return null;
  return def.items.find((it) => it.id === id) || null;
}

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

/* 本世新收录：供大限/离山结算显示「这一世新收集」。
   键为 ^cat:id，不新增主档字段，跟着同一份百册存档走。 */
function lifeNewBucket(d, seed) {
  if (seed == null || seed === '') return null;
  if (!d.lifeNew || typeof d.lifeNew !== 'object' || Array.isArray(d.lifeNew)) d.lifeNew = {};
  const sk = String(seed);
  if (!d.lifeNew[sk] || typeof d.lifeNew[sk] !== 'object' || Array.isArray(d.lifeNew[sk])) d.lifeNew[sk] = {};
  return d.lifeNew[sk];
}

function markLifeNew(d, seed, cat, id) {
  const b = lifeNewBucket(d, seed);
  if (b) b[`${cat}:${id}`] = 1;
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
  if (!ALL_DEFS[cat] || !id) return false;
  const d = read();
  const l = state && state.life;
  if (l && l.seed) lifeCount(d, l.seed);
  const bucket = d.cats[cat] || (d.cats[cat] = {});
  const isNew = !bucket[id];
  bucket[id] = (bucket[id] || 0) + 1;
  if (isNew && l && l.seed) markLifeNew(d, l.seed, cat, id);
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
  const seed = l && l.seed;
  if (seed) lifeCount(d, seed);
  const bucket = d.cats.people || (d.cats.people = {});
  const wasNew = !bucket[id];
  bucket[id] = (bucket[id] || 0) + 1;
  if (wasNew && seed) markLifeNew(d, seed, 'people', id);
  const max = d.bondMax || (d.bondMax = {});
  const before = max[id] || 0;
  if (favor > before) max[id] = favor;
  let crossed = null;
  if (before < 85 && favor >= 85) crossed = 'sworn';
  else if (before < 60 && favor >= 60) crossed = 'close';
  if (crossed) {
    const b = d.cats[crossed] || (d.cats[crossed] = {});
    if (!b[id] && seed) markLifeNew(d, seed, crossed, id);
    b[id] = (b[id] || 0) + 1;
  }
  write(d);
  return crossed;
}

/** 跨世最高亲疏：人物条目上的角标用 */
export function bondMax(state) {
  return read().bondMax || {};
}

/* --------------------------- 新玩法：从这一世账本反推 --------------------------- */
/* 只读 state，不写主档；不碰 life.js / data_* 的内容池。
   每次 syncHud / 打开图鉴 / 成就观察时调用；只在首次解锁时写百册。 */
function chronicleText(l) {
  const c = (l && Array.isArray(l.chronicle)) ? l.chronicle : [];
  return c.map((x) => (x && x.text) || '').join('\n');
}

function derivedPairs(state) {
  const l = state && state.life;
  if (!l) return [];
  const out = [];
  const seen = new Set();
  const add = (cat, id) => {
    if (!PLAY_ITEM_IDS[cat] || !PLAY_ITEM_IDS[cat].has(id)) return;
    const k = `${cat}:${id}`;
    if (seen.has(k)) return;
    seen.add(k);
    out.push([cat, id]);
  };

  // G-02 斗法：交手过的对手（胜/负/退都记在 life.duel.seen）
  const duelSeen = (l.duel && l.duel.seen) || {};
  for (const o of DUEL_OPPONENTS) if (duelSeen[o.id]) add('duel', o.id);

  // G-03 丹道 / 制符：只认「成功炼成」的方子（alchemy.made 只在成功时 +1）
  const made = (l.alchemy && l.alchemy.made) || {};
  for (const rid of Object.keys(made)) {
    if (!(Number(made[rid]) > 0)) continue;
    const r = G3_RECIPE_BY_ID[rid];
    if (!r) continue;
    add('g3_recipe', rid);
    add('g3_product', r.out);
  }
  // 老档 / 捡到的产物：只要手里有过该产物（items / itemQ）也补登记产物
  const itemsMap = l.items || {};
  const iq = l.itemQ || {};
  for (const r of G3_RECIPES) {
    if (Number(itemsMap[r.out]) > 0 || iq[r.out]) add('g3_product', r.out);
  }

  // G-04 后山观景：life.obs 里记过的 20 个观景点
  const obs = l.obs || {};
  for (const p of SJ_POINTS) if (obs[p.id]) add('scenery', p.id);

  // G-04 信物：结算日志里写着带出的信物名；进行中的一趟也认
  const chron = chronicleText(l);
  const run = l.shijing && l.shijing.run;
  for (const s of Object.values(EXPLORE_SCENES)) {
    if (!s || !s.token) continue;
    const inRun = !!(run && run.tokens && run.tokens[s.id]);
    if (inRun || (s.tokenName && chron.includes(s.tokenName)) || chron.includes(s.token)) add('relics', s.token);
  }

  // G-04 后山宝匣：换宝会 +life.shijing.extras 并写一条日志
  if (Number(l.shijing && l.shijing.extras) > 0 || chron.includes(TREASURE_BOX.name)) add('treasure', TREASURE_ID);
  return out;
}

/**
 * 观测一次 current state：把 G-02/03/04 的既有账本折成百册新玩法条目。
 * 返回本次首次解锁的数组（[{ cat, id, name }]）；幂等，不重复计数。
 */
export function observe(state) {
  const l = state && state.life;
  if (!l) return [];
  const d = read();
  let dirty = lifeCount(d, l.seed);
  const newly = [];
  for (const [cat, id] of derivedPairs(state)) {
    const bucket = d.cats[cat] || (d.cats[cat] = {});
    if (bucket[id]) continue;
    bucket[id] = 1;
    if (l.seed) markLifeNew(d, l.seed, cat, id);
    const it = findItem(cat, id);
    newly.push({ cat, id, name: it ? it.name : id });
    dirty = true;
  }
  if (dirty) write(d);
  return newly;
}

/** 这一世新收录的条目（旧册 + 新玩法），供大限/离山页展示。 */
export function newThisLife(state) {
  const d = read();
  const l = (state && state.life) || {};
  const sk = l.seed != null ? String(l.seed) : '';
  const b = sk && d.lifeNew && d.lifeNew[sk] ? d.lifeNew[sk] : {};
  const out = [];
  for (const key of Object.keys(b)) {
    if (!b[key]) continue;
    const i = key.indexOf(':');
    if (i <= 0) continue;
    const cat = key.slice(0, i);
    const id = key.slice(i + 1);
    if (!ALL_DEFS[cat]) continue;
    const it = findItem(cat, id);
    if (!it) continue;
    out.push({ cat, id, name: it.name || id, label: ALL_DEFS[cat].label });
  }
  return out;
}

/* ------------------------------ 余泽 ------------------------------ */

/** 旧册去重口径：众生 / 知己 / 生死之交是同一批 27 人，只算一次；
 *  其余分类按各自 id 计。旧册 244 项去重后 = 190 项。 */
function baseUnique(d) {
  const peopleSeen = new Set();
  for (const k of ['people', 'close', 'sworn']) {
    const bucket = d.cats[k] || {};
    for (const it of CATS[k].items) if (bucket[it.id]) peopleSeen.add(it.id);
  }
  let got = peopleSeen.size;
  let all = CAST.length;
  for (const k of ['beasts', 'recipes', 'adv', 'paths', 'mounts', 'endings', 'minds']) {
    const bucket = d.cats[k] || {};
    const items = CATS[k].items;
    all += items.length;
    for (const it of items) if (bucket[it.id]) got++;
  }
  return { got, all };
}

/** totals() 的 got / all 仍然是旧册 244 口径（不影响前世余泽与门后判定）；
 *  新玩法单列在 playGot / playAll；全册合计另给 combined / dedup 字段。 */
export function totals(d = read()) {
  let got = 0;
  let all = 0;
  for (const k of Object.keys(CATS)) {
    const bucket = d.cats[k] || {};
    all += CATS[k].items.length;
    for (const it of CATS[k].items) if (bucket[it.id]) got++;
  }
  let playGot = 0;
  let playAll = 0;
  for (const k of Object.keys(GAMEPLAY_CATS)) {
    const bucket = d.cats[k] || {};
    playAll += GAMEPLAY_CATS[k].items.length;
    for (const it of GAMEPLAY_CATS[k].items) if (bucket[it.id]) playGot++;
  }
  const bu = baseUnique(d);
  return {
    got,
    all,
    baseGot: got,
    baseAll: all,
    baseDedupGot: bu.got,
    baseDedupAll: bu.all,
    playGot,
    playAll,
    combinedGot: got + playGot,
    combinedAll: all + playAll,
    dedupGot: bu.got + playGot,
    dedupAll: bu.all + playAll,
  };
}

const WU_STEP = 12;   // 每 12 条换 1 点悟
const WU_CAP = 3;     // 每世最多领 3 次

/** 这一世还能领几点悟（只按旧册口径，新增玩法不动既有余泽规则） */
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

/* H-04W：图鉴条目图标（丹道产物 / 制符产物 / 剑意相关条目）。
   与 src/scenes.js 的 H04R_ICONS 共用同一批 public/assets/npc/h04r/ 文件；
   缺图时 onerror 摘图露出字形占位（丹/符/剑），不出现裂图。 */
const H04R_ICON_DIR = './assets/npc/h04r/';
const H04R_ICON_DEF = {
  pill: ['h04r-icon-pill', '丹', '丹药'],
  talisman: ['h04r-icon-talisman', '符', '符箓'],
  sword: ['h04r-icon-sword', '剑', '剑意'],
};
function cxIcon(name, size = 16) {
  const d = H04R_ICON_DEF[name];
  if (!d) return '';
  const [file, glyph, label] = d;
  const suf = size <= 40 ? '-40' : '-256';
  const src = `${H04R_ICON_DIR}${file}${suf}.png`;
  const set = `${H04R_ICON_DIR}${file}-40.png 40w, ${H04R_ICON_DIR}${file}-256.png 256w, ${H04R_ICON_DIR}${file}.png 1024w`;
  return `<span class="lx-ico" style="width:${size}px;height:${size}px" data-icon="${name}" title="${label}" aria-hidden="true"><img src="${src}" srcset="${set}" sizes="${size}px" alt="" loading="lazy" decoding="async" onerror="this.remove()"><i>${glyph}</i></span>`;
}
function cxIconHtml(cat, id) {
  const out = [];
  if (cat === 'g3_product') {
    if (String(id).startsWith('p_')) out.push(cxIcon('pill'));
    else if (String(id).startsWith('t_') || String(id).startsWith('c_')) out.push(cxIcon('talisman'));
    if (id === 'p_jianyi' || id === 't_jianyi') out.push(cxIcon('sword'));
  } else if (cat === 'g3_recipe') {
    const r = G3_RECIPE_BY_ID[id];
    if (r) out.push(cxIcon(r.line === 'fu' ? 'talisman' : 'pill'));
    if (id === 'r_jianyi_dan' || id === 'r_jianyi_fu') out.push(cxIcon('sword'));
  } else if (cat === 'recipes') {
    const it = findItem(cat, id) || {};
    const nm = it.name || '';
    if (/剑/.test(nm)) out.push(cxIcon('sword'));
    else if (/丹/.test(nm)) out.push(cxIcon('pill'));
    else if (/符|箓/.test(nm)) out.push(cxIcon('talisman'));
  } else if (cat === 'adv') {
    const it = findItem(cat, id) || {};
    if (/剑/.test(it.name || '') || /剑/.test(it.desc || '')) out.push(cxIcon('sword'));
  }
  return out.join('');
}

function itemTip(it, seen, def) {
  if (!seen) return it.hint || def.hint || def.note || '尚未收录';
  return it.source || it.hint || def.note || '已收录';
}

function secHtml(k, def, bucket, d) {
  const items = def.items;
  const got = items.filter((it) => bucket[it.id]).length;
  const pct = items.length ? Math.round((got / items.length) * 100) : 0;
  const cast = k === 'people' || k === 'close' || k === 'sworn';
  const bmax = d.bondMax || {};
  const rows = items.map((it) => {
    const seen = bucket[it.id];
    if (!seen) {
      const hint = itemTip(it, false, def);
      return `<button type="button" class="cx-item" data-cx-cat="${k}" data-cx-id="${esc(it.id)}" title="${esc(hint)}" aria-label="未解锁">???</button>`;
    }
    const badge = cast && bmax[it.id] >= 85 ? ' · 生死' : cast && bmax[it.id] >= 60 ? ' · 交心' : '';
    return `<button type="button" class="cx-item on" data-cx-cat="${k}" data-cx-id="${esc(it.id)}" title="${esc(itemTip(it, true, def))}" aria-label="${esc(it.name)}">${cxIconHtml(k, it.id)}${esc(it.name)}${badge}</button>`;
  }).join('');
  return `<details class="cx-sec" data-cx-sec="${k}">
    <summary><b>${esc(def.label)}</b><span>${esc(def.note)}</span><em>${got} / ${items.length}</em></summary>
    <div class="cx-cbar" role="img" aria-label="${esc(def.label)}进度 ${got} / ${items.length}"><i style="width:${pct}%"></i></div>
    <div class="cx-grid">${rows}</div>
  </details>`;
}

/** 条目详情：已解锁可回看（描述 / 来源 / 次数），未解锁给出来源提示。 */
export function detailHtml(state, cat, id) {
  const def = ALL_DEFS[cat];
  const it = findItem(cat, id);
  if (!def || !it) return '';
  if (state) observe(state);
  const d = read();
  const seen = (d.cats[cat] || {})[id] || 0;
  if (!seen) {
    return `<div class="cx-d-head"><b>???</b><em>未解锁</em></div>
      <div class="cx-d-sub">${esc(def.label)} · 还没收录</div>
      <div class="cx-d-hint">${esc(it.hint || def.hint || def.note || '')}</div>
      <div class="cx-d-src">来源：${esc(def.note || '')}</div>`;
  }
  const cast = cat === 'people' || cat === 'close' || cat === 'sworn';
  const bmax = d.bondMax || {};
  const sub = [it.sub, it.title, cast && bmax[it.id] ? `跨世亲疏最高 ${bmax[it.id]}` : ''].filter(Boolean).join(' · ');
  return `<div class="cx-d-head"><b>${cxIconHtml(cat, it.id)}${esc(it.name)}</b><em>已录 · 见过 ${seen} 次</em></div>
    ${sub ? `<div class="cx-d-sub">${esc(sub)}</div>` : ''}
    ${it.desc ? `<div class="cx-d-desc">${esc(it.desc)}</div>` : ''}
    <div class="cx-d-src">来源：${esc(it.source || it.hint || def.note || '')}</div>`;
}

/** 各分类名录：默认全折叠；未解锁显示 ???；点条目在详情栏回看/看提示 */
export function panelHtml(state) {
  if (state) observe(state);
  const d = read();
  const t = totals(d);
  const claim = wuClaimable(state, d);
  const claimed = (state && state.life && state.life.codexWu) || 0;
  const basePct = t.baseAll ? Math.round((t.baseGot / t.baseAll) * 100) : 0;
  const playPct = t.playAll ? Math.round((t.playGot / t.playAll) * 100) : 0;
  const baseSecs = Object.keys(CATS).map((k) => secHtml(k, CATS[k], d.cats[k] || {}, d)).join('');
  const playSecs = Object.keys(GAMEPLAY_CATS).map((k) => secHtml(k, GAMEPLAY_CATS[k], d.cats[k] || {}, d)).join('');
  return `<div class="panel-title">百册 · 跨世图鉴<span>第 ${lives(state)} 世 · 旧册 10 类 244 项（去重 190）· 新玩法 6 类 73 项单列</span></div>
    <div class="panel-text">这是第 <b>${lives(state)}</b> 世。人、妖、方子、结局——见过一次就永远记在册子里，死了也不丢。点分类名展开名录；点任一条目，已录的能回看描述与出处，未解锁的会写清怎么遇到。</div>
    <div class="cx-prog">
      <div class="cx-pbar"><span>旧册</span><i><b style="width:${basePct}%"></b></i><em>${t.baseGot} / ${t.baseAll} · 去重 ${t.baseDedupGot} / ${t.baseDedupAll}</em></div>
      <div class="cx-pbar"><span>新玩法</span><i><b style="width:${playPct}%"></b></i><em>${t.playGot} / ${t.playAll}</em></div>
      <div class="cx-total">全册合计 ${t.combinedGot} / ${t.combinedAll} · 去重后 ${t.dedupGot} / ${t.dedupAll}（旧册 244 + 新玩法 73）</div>
    </div>
    <div class="cx-detail" id="cx-detail" aria-live="polite">点任一条目：已解锁的回看描述与出处，未解锁的看怎么遇到。</div>
    ${claim > 0
      ? `<button class="btn gold" id="cx-claim">领前世余泽 · 悟 +${claim}</button>`
      : `<div class="panel-text" style="opacity:.48">${claimed >= WU_CAP
          ? `这一世的 ${WU_CAP} 点已经领完，多录的留给下一世。`
          : `旧册还差 ${WU_STEP - (t.baseGot % WU_STEP)} 条就能再领 1 点悟（这一世已领 ${claimed} / ${WU_CAP}；新玩法单列，不计余泽）`}</div>`}
    <div class="cx-group-title">旧册 · 十类 <span>244 项 · 去重 190</span></div>
    ${baseSecs}
    <div class="cx-group-title">新玩法 · 六类 <span>73 项 · G-02 斗法 / G-03 丹符 / G-04 后山</span></div>
    ${playSecs}
    <div class="row" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
      <button class="btn ghost" data-cx-cg>CG 与实机掠影</button>
      <button class="btn ghost" data-close>收起（Esc）</button>
    </div>`;
}
