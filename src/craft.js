/**
 * 三途：炼丹 / 制符 / 阵法
 *
 * 三条路都不是「点一下解锁」。它们各有一个人看你一眼，然后问你一句愿不愿意。
 * 学会之后：材料从哪儿来、配方从哪儿知道、炼坏了怎么办——都在这个文件里。
 *
 * 数据层：data_dan.js（药与丹方）、data_runes.js（符与阵）、data_paths.js（师承与机缘）
 * 这个文件只管规则，不碰 DOM。
 */
import * as life from './life.js';
import * as items from './items.js';
import * as arts from './arts.js';
import { DAN_MATERIALS, DAN_RECIPES, HEAT } from './data_dan.js';
import { CRAFT_MATERIALS, CRAFT_RECIPES } from './data_runes.js';
import { TEACHERS, PATH_CARDS, KNOWLEDGE, PATH_NAMES } from './data_paths.js';
import {
  DARK_MATERIALS,
  DARK_RECIPES,
  DARK_CARDS,
  DARK_TEACHER,
} from './data_dark.js';
import * as codex from './codex.js';

export { TEACHERS, PATH_CARDS, KNOWLEDGE, PATH_NAMES, HEAT, DARK_CARDS, DARK_TEACHER };

// 把"另一个师父"接进同一套表里：材料、方子、机缘卡都不用另起一套
TEACHERS.xie = DARK_TEACHER;
for (const card of DARK_CARDS) PATH_CARDS.push(card);

export const MATERIALS = [...DAN_MATERIALS, ...CRAFT_MATERIALS, ...DARK_MATERIALS];
export const RECIPES = [...DAN_RECIPES, ...CRAFT_RECIPES, ...DARK_RECIPES];
export const MAT = Object.fromEntries(MATERIALS.map((m) => [m.id, m]));
export const REC = Object.fromEntries(RECIPES.map((r) => [r.id, r]));

export const PATH_KEYS = ['dan', 'fu', 'zhen'];

/* 第四类：进阶机缘。
 * 那不是一门手艺——没人"学会"它。它是"你已经在门里了，才有人肯往下说"的几张残页。
 * 数据里 path 写 'shu'（别人的约定），在这里统一认成 ADV_KEY，不和三途混。 */
export const ADV_KEY = 'shu';
export const ADV_NAME = '路上遇见的残页';

const GRADE_ORDER = ['下品', '中品', '上品', '极品', '天灵根'];
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const roll = (p) => Math.random() < p;

export function ensureCraft(state) {
  const l = life.ensure(state);
  if (!l.craft || typeof l.craft !== 'object') l.craft = {};
  const c = l.craft;
  if (!c.paths) c.paths = {}; // { dan: { at: 年, teacher: 'dan' } }
  if (!c.mats) c.mats = {}; // { m_xxx: n }
  if (!c.known) c.known = {}; // { k_dan_1: 年 }
  if (!c.made) c.made = {}; // { dan: 次数 }
  if (!c.saw) c.saw = {}; // 见过的机缘卡，不重复弹
  if (!c.failed) c.failed = {}; // { dan: 次数 } 炼坏了多少次
  if (!c.tries) c.tries = {}; // { dan: 次数 } 一共动过几次手（成+败）
  if (!c.adv) c.adv = {}; // { p_jiaye: 年 } 见过的残页（进阶机缘，不算一门手艺）
  // 老存档：以前把失败也算进 made，这里把"成"这件事重新分离出来
  for (const p of Object.keys(c.made)) {
    if (c.tries[p] == null) c.tries[p] = c.made[p];
  }
  return c;
}

/* ------------------------------ 师承 ------------------------------ */

/** 灵根档位是否够 */
function gradeAtLeast(state, need) {
  const s = state.spirit || {};
  const have = GRADE_ORDER.indexOf(s.gradeName);
  const want = GRADE_ORDER.indexOf(need);
  if (have < 0 || want < 0) return false;
  return have >= want;
}

/** 卡片条件：声明式 req → 能不能弹 */
export function reqOk(state, req = {}) {
  const l = life.ensure(state);
  const s = state.spirit || {};
  const c = ensureCraft(state);
  // "或"：任意一条成立即可；外层其它字段仍是 AND
  if (req.any && !req.any.some((r) => reqOk(state, r))) return false;
  if (req.yearMin && l.year < req.yearMin) return false;
  if (req.yearMax && l.year > req.yearMax) return false;
  if (req.roots && req.roots.length) {
    const own = [s.element, s.subElement].filter(Boolean);
    if (!req.roots.some((r) => own.includes(r))) return false;
  }
  if (req.gradeAtLeast && !gradeAtLeast(state, req.gradeAtLeast)) return false;
  if (req.bond) for (const [k, v] of Object.entries(req.bond)) if ((life.bondOf(state, k) || 0) < v) return false;
  if (req.flags) for (const f of req.flags) if (!life.flagOf(state, f)) return false;
  if (req.knows) for (const k of req.knows) if (!c.known[k]) return false;
  // 到过才算：拜师这种事，不该在你还没走近那扇门的时候发生
  if (req.touched && !req.touched.some((k) => life.touchedOf(state, k) > 0)) return false;
  if (req.wuMin && l.wu < req.wuMin) return false;
  if (req.traits) {
    const t = (s.traits || []).map((x) => x.id);
    if (!req.traits.some((x) => t.includes(x))) return false;
  }
  if (req.leftMax != null && life.yearsLeft(state) > req.leftMax) return false;
  if (req.karmaMin != null && (l.karma || 0) < req.karmaMin) return false;
  return true;
}

export const hasPath = (state, p) => !!ensureCraft(state).paths[p];

export const teacherOf = (state, p) => {
  const rec = ensureCraft(state).paths[p];
  return rec ? TEACHERS[rec.teacher] || null : null;
};

export function learnPath(state, p, teacher) {
  const c = ensureCraft(state);
  if (c.paths[p]) return false;
  const l = life.ensure(state);
  const t = teacher || p;
  const dark = !!(TEACHERS[t] && TEACHERS[t].dark);
  c.paths[p] = { at: l.year, teacher: t, track: dark ? 'dark' : 'orth' };
  c.made[p] = c.made[p] || 0;
  c.tries[p] = c.tries[p] || 0;
  codex.record(state, 'paths', p);
  // 拜师不只是"能开炉了"：那位师父会先传你一门他自己那一路的东西
  if (!dark) {
    const a = arts.awardFromPath(state, p);
    if (a) c.gift = { id: a.id, name: a.name, year: l.year };
  }
  return true;
}

/** 这一门你学的是谁的：'orth' 正道 / 'dark' 邪门 */
export const trackOf = (state, p) => (ensureCraft(state).paths[p] || {}).track || null;

/** 卡片效果执行：数据里只写声明，这里统一落地 */
export function applyEff(state, eff = {}) {
  if (eff.track && eff.learn) {
    const c0 = ensureCraft(state);
    c0.paths[eff.learn] = c0.paths[eff.learn] || { at: life.ensure(state).year, teacher: 'xie' };
    c0.paths[eff.learn].track = eff.track;
    codex.record(state, 'paths', eff.learn);
  }
  if (eff.learn) {
    const p = eff.learn;
    // G-07：邪门机缘卡（eff.track==='dark'）拜的是山门外那位「xie」。
    // 以前 teacher 传成 p，learnPath 会把刚写好的 track:'dark' 覆回 'orth'，
    // 「魔」结局因此永远走不到；这里按 track 指定师父。
    const ok = learnPath(state, p, eff.track === 'dark' ? 'xie' : p);
    if (ok) {
      life.log(state, 'deed', `第 ${life.ensure(state).year} 年，你拜入${PATH_NAMES[p] ? PATH_NAMES[p].name : p}门下。`);
    }
  }
  if (eff.bond) for (const [k, v] of Object.entries(eff.bond)) life.bond(state, k, v);
  if (eff.wu) life.ensure(state).wu += eff.wu;
  if (eff.karma) life.ensure(state).karma += eff.karma;
  if (eff.items) for (const it of eff.items) {
    life.addItem(state, it.id, it.n || 1);
    // 心事里"亲手做一张符/炼一炉丹"靠这里记账
    if (it.id === 'charm') life.mindDo(state, 'craft_fu', 1);
    if (it.id === 'pill') life.mindDo(state, 'brew', 1);
  }
  if (eff.know) for (const k of [].concat(eff.know)) {
    ensureCraft(state).known[k] = life.ensure(state).year;
    const kn = KNOWLEDGE.find((x) => x.id === k);
    if (kn) life.log(state, 'omen', `你知道了${kn.name}。`);
  }
  if (eff.log) life.log(state, eff.log[0], eff.log[1]);
}

/** 把机缘卡变成普通事件卡（showEventCard 认识的形状） */
export function asEventCard(card) {
  return {
    ...card,
    act: null,
    card: 'path',
    // 选项一旦选了，这条机缘才算用掉：没选（关掉面板/被别的事打断）下次还会遇见他
    opts: card.opts.map((o) => ({
      t: o.t,
      res: o.res,
      cond: (s) => reqOk(s, o.req || {}),
      fx: (s) => {
        const c = ensureCraft(s);
        c.saw[card.id] = 1;
        if (card.path === ADV_KEY) {
          c.adv[card.id] = life.ensure(s).year;
          codex.record(s, 'adv', card.id);
        }
        applyEff(s, o.eff || {});
      },
    })),
  };
}

/** 进阶残页的门：它教哪一门，你就得已经在那门里；不教具体手艺的（只给药），只要有门就行 */
function advOpen(state, card) {
  const know = card.opts.map((o) => o.eff && o.eff.know).find(Boolean);
  if (know) {
    const k = KNOWLEDGE.find((x) => x.id === know);
    if (k && PATH_KEYS.includes(k.path)) return hasPath(state, k.path);
  }
  return PATH_KEYS.some((p) => hasPath(state, p));
}

/** 路上遇见的残页（带年份），给人物面板用 */
export function advOwned(state) {
  const c = ensureCraft(state);
  return Object.keys(c.adv)
    .map((id) => {
      const card = PATH_CARDS.find((x) => x.id === id);
      return { id, year: c.adv[id], title: card ? card.title : id };
    })
    .sort((a, b) => a.year - b.year);
}

/** 该不该弹师承机缘：条件满足 + 地点对 + 没见过 → 直接给（这是命，不是概率） */
export function drawPathCard(state, sceneId) {
  const c = ensureCraft(state);
  // 二十岁以前不谈手艺：这个年纪该在扫地、看雨，而不是被哪位高人收下
  if (life.ensure(state).year < 20) return null;
  for (const card of PATH_CARDS) {
    if (card.path !== ADV_KEY && hasPath(state, card.path)) continue;
    if (c.saw[card.id]) continue;
    if (card.scenes && !card.scenes.includes(sceneId)) continue;
    // 残页只往下说一半：手里没有那一门的人，听懂了也用不上
    if (card.path === ADV_KEY && !advOpen(state, card)) continue;
    // 手上沾过事的人，正道长老不会再看你一眼：邪门的门先开
    if (!card.dark && (life.ensure(state).karma || 0) >= 3) continue;
    if (!reqOk(state, card.req || {})) continue;
    return asEventCard(card);
  }
  return null;
}

/* ------------------------------ 材料 ------------------------------ */

export const matCount = (state, id) => ensureCraft(state).mats[id] || 0;

export function addMat(state, id, n = 1) {
  ensureCraft(state).mats[id] = matCount(state, id) + n;
}

export function takeMat(state, id, n = 1) {
  const c = ensureCraft(state);
  if ((c.mats[id] || 0) < n) return false;
  c.mats[id] -= n;
  if (c.mats[id] <= 0) delete c.mats[id];
  return true;
}

export function matsOwned(state) {
  const c = ensureCraft(state);
  return Object.keys(c.mats)
    .filter((id) => MAT[id])
    .map((id) => ({ ...MAT[id], n: c.mats[id] }));
}

/* 一个地点能采到哪些料：有些料写在「山道」「广场」这种名目下，
   站在山门前、翻旧册子时就算在那条路上——别名并进来，玩家才找得到。
   没有取材入口的地点以前只写着材料来源，却没人给按钮，等于把这些方子锁死了。 */
const PLACE_ALIAS = {
  gate: ['gate', 'plaza'],
  library: ['library', 'map'],
  sword: ['sword'],
  alchemy: ['alchemy'],
  forest: ['forest'],
  realm: ['realm'],
  fu: ['fu'],
  zhen: ['zhen'],
  tribulation: ['tribulation'],
};

export const placeMats = (sceneId) => {
  const ids = PLACE_ALIAS[sceneId] || [sceneId];
  return MATERIALS.filter((m) => ids.some((x) => m.from.includes(x)));
};

/** 这味料能去哪儿采：给玩家一句照着走就能到的话 */
export function matSources(id) {
  const m = MAT[id];
  if (!m) return [];
  const out = [];
  for (const pid of Object.keys(PLACE_ALIAS)) {
    if (placeMats(pid).some((x) => x.id === id)) {
      const nm = PLACE_NAME[pid];
      if (nm && !out.includes(nm)) out.push(nm);
    }
  }
  return out;
}

/** 现在能去取材的地方：面板上「材料从哪来」那块用它 */
export function gatherSpots() {
  return Object.keys(PLACE_ALIAS)
    .filter((pid) => placeMats(pid).length)
    .map((pid) => ({ id: pid, name: PLACE_NAME[pid], mats: placeMats(pid) }));
}

/** 手上知道的方子还缺哪几味料（方子给了你眼睛，在山里看见的就是这几味） */
export function neededMats(state) {
  const need = {};
  for (const r of recipesFor(state, null)) {
    for (const [id, n] of Object.entries(r.need || {})) need[id] = (need[id] || 0) + n - matCount(state, id);
  }
  return Object.keys(need).filter((id) => need[id] > 0 && MAT[id]);
}

/** 采料：在一个地点待一年，认得出方子就先拿一味，剩下按权重摸 */
export function gather(state, sceneId) {
  const l = life.ensure(state);
  const pool = placeMats(sceneId);
  if (!pool.length) return { ok: false, why: '这里没有能带走的东西。' };
  life.spend(state, 1);
  const got = [];
  const want = neededMats(state).filter((id) => pool.some((m) => m.id === id));
  let extra;
  if (want.length) {
    const id = want[Math.floor(Math.random() * want.length)];
    addMat(state, id, 1);
    got.push(id);
    extra = roll(0.35) ? 1 : 0; // 一年最多两味，和以前一样，只是不再全凭手气
  } else {
    extra = roll(0.35) ? 2 : 1;
  }
  for (let i = 0; i < extra; i++) {
    const bag = pool.filter((m) => !got.includes(m.id));
    if (!bag.length) break;
    const total = bag.reduce((a, m) => a + (m.w || 1), 0);
    let r = Math.random() * total;
    let pickM = bag[0];
    for (const m of bag) {
      r -= m.w || 1;
      if (r <= 0) {
        pickM = m;
        break;
      }
    }
    addMat(state, pickM.id, 1);
    got.push(pickM.id);
  }
  // 顺手捡到一点"知道"：抄经、看石壁、翻旧册子
  const kn = tryFindKnowledge(state, sceneId);
  const names = got.map((id) => MAT[id].name).join('、');
  life.log(state, 'deed', `第 ${l.year} 年，你在${PLACE_NAME[sceneId] || '山上'}取了${names}。`);
  return { ok: true, got, names, years: 1, know: kn };
}

export const PLACE_NAME = {
  gate: '山门前',
  map: '山道',
  plaza: '广场',
  library: '藏经阁',
  forest: '迷雾森林',
  alchemy: '丹房后山',
  sword: '剑冢石缝',
  realm: '秘境门边',
  tribulation: '渡劫台边',
  fu: '符山',
  zhen: '阵窟',
};

/** 一处地方有没有"还没知道的事" */
export function tryFindKnowledge(state, place, force = 0) {
  const c = ensureCraft(state);
  const list = KNOWLEDGE.filter((k) => !c.known[k.id] && (k.from || []).includes(place));
  if (!list.length) return null;
  if (!force && !roll(0.16)) return null;
  const k = list[Math.floor(Math.random() * list.length)];
  c.known[k.id] = life.ensure(state).year;
  life.log(state, 'omen', `你知道了${k.name}：${k.text}`);
  return k;
}

/* ------------------------------ 配方 ------------------------------ */

export function recipeKnown(state, r) {
  const c = ensureCraft(state);
  if (!hasPath(state, r.path)) return false;
  // 拜师那天师父先传的那张，直接算会
  const gift = c.gift && c.gift.recipes;
  if (Array.isArray(gift) && gift.includes(r.id)) return true;
  if (c.known[r.id]) return true;
  // 邪门 / 师承标记的方子：门里给你的，不用另学
  if (!r.known) return false;
  if (r.known.via === 'dark') return trackOf(state, r.path) === 'dark';
  // 走了邪门，就没人按正道的法子教你了——方子还在书上，但你已经不在那个门里
  if (r.known.via === 'teacher') return hasPath(state, r.path) && trackOf(state, r.path) !== 'dark';
  return !!c.known[r.known.key];
}

/** 学一张方子要花的年数：一阶 1 年、二阶 2 年、三阶 4 年 */
export const RECIPE_YEARS = { 1: 1, 2: 2, 3: 4 };

/** 能不能学这张方子（不看材料，只看师承、熟练、年岁） */
export function canLearnRecipe(state, r) {
  const c = ensureCraft(state);
  if (!hasPath(state, r.path)) return { ok: false, why: '你还没入这一门。' };
  if (c.known[r.id]) return { ok: false, why: '这张你已经会了。' };
  const tier = pathTier(state, r.path);
  if ((r.tier || 1) > tier) return { ok: false, why: `先把这一门做到「${TIER_NAME[tier] || ''}」，才看得懂这一张。` };
  if ((life.ensure(state).wu || 0) < 1) return { ok: false, why: '悟性不够（要 1 点）。' };
  return { ok: true, years: RECIPE_YEARS[r.tier || 1] || 1 };
}

/** 学一张方子：折年数、耗 1 点悟，记进 known */
export function learnRecipe(state, r) {
  const chk = canLearnRecipe(state, r);
  if (!chk.ok) return chk;
  const c = ensureCraft(state);
  const l = life.ensure(state);
  life.spend(state, chk.years);
  l.wu = Math.max(0, (l.wu || 0) - 1);
  c.known[r.id] = l.year;
  life.log(state, 'deed', `你花了 ${chk.years} 年，把《${r.name}》抄进心里。`);
  return { ok: true, years: chk.years };
}

/** 这一途的所有方子（含还没学的），给面板用 */
export function allRecipesFor(state, path) {
  return RECIPES.filter((r) => !path || r.path === path);
}

export function recipesFor(state, path) {
  return RECIPES.filter((r) => (!path || r.path === path) && recipeKnown(state, r));
}

/** 这一途的熟练度：做过几次就升一级，最多三级 */
export function pathTier(state, p) {
  const c = ensureCraft(state);
  const n = c.tries[p] || 0; // 熟练来自"动过手几次"，不是"成过几次"
  if (!c.paths[p]) return 0;
  if (n >= 9) return 3;
  if (n >= 4) return 2;
  return 1;
}

export const TIER_NAME = { 0: '未入门', 1: '入门', 2: '熟手', 3: '精通' };

export function pathProgress(state, p) {
  const c = ensureCraft(state);
  const n = c.tries[p] || 0;
  const tier = pathTier(state, p);
  const next = tier >= 3 ? null : tier === 1 ? 4 - n : 9 - n;
  return { tier, made: c.made[p] || 0, failed: c.failed[p] || 0, tries: n, next };
}

export function needDetail(state, r) {
  return Object.entries(r.need || {}).map(([id, n]) => ({
    id,
    name: (MAT[id] || {}).name || id,
    need: n,
    have: matCount(state, id),
    ok: matCount(state, id) >= n,
  }));
}

/** 失败率：熟练度、灵根、天赋、业力都在里面 */
export function failRate(state, r) {
  const l = life.ensure(state);
  const s = state.spirit || {};
  const tier = pathTier(state, r.path);
  let f = r.fail || 0.2;
  f -= (tier - 1) * 0.05; // 越熟越稳
  if (r.path === 'dan') {
    if (s.element === 'fire') f -= 0.04;
    if ((s.traits || []).some((t) => t.id === 'danxin')) f -= 0.04;
  }
  if (r.path === 'fu') {
    if (s.element === 'metal' || s.element === 'water') f -= 0.03;
  }
  if (r.path === 'zhen') {
    if ((s.traits || []).some((t) => t.id === 'shenshi')) f -= 0.04;
    if (s.element === 'earth') f -= 0.03;
  }
  f -= Math.min(0.12, (l.artBonus && l.artBonus.craft) || 0); // 静心咒：手不抖
  f += Math.min(0.08, (l.karma || 0) * 0.02); // 手上有事的人，手不稳
  if (life.yearsLeft(state) <= 15) f += 0.03; // 急了
  return clamp(f, 0.03, 0.6);
}

export function canCraft(state, rid) {
  const r = REC[rid];
  if (!r) return { ok: false, why: '没有这个配方。' };
  if (!hasPath(state, r.path)) return { ok: false, why: '你还没入这一门。' };
  if (!recipeKnown(state, r)) return { ok: false, why: '你不知道怎么起手。' };
  const need = needDetail(state, r);
  const lack = need.filter((x) => !x.ok);
  // 缺料要连「去哪拿」一起说：光说缺几味，等于把玩家推到无路可走
  if (lack.length) {
    const list = lack.map((x) => {
      const src = matSources(x.id).join('/');
      return `${x.name}×${x.need - x.have}${src ? `（${src}）` : ''}`;
    });
    return { ok: false, why: `还差：${list.join('、')}` };
  }
  return { ok: true };
}

/** 精通了就得有个说法：一门手艺做到精通，师父把这一门最高一张方子直接给你。
 *  以前精通只多 0.4% 渡劫加成，玩家感觉不到；现在它换一张三阶方子——
 *  三阶的料贵、活得久，正好把三系接回破境与门后那条线。 */
/** 只算“精通了会拿到哪张方子”，不发、不写档，给面板提前展示。 */
export function masteryGiftPreview(state, p) {
  const c = ensureCraft(state);
  if ((c.giftMastery || {})[p]) return null;
  if (pathTier(state, p) < 3) return null;
  return RECIPES.filter((r) => r.path === p && (r.tier || 1) >= 3)
    .sort((a, b) => (b.tier || 1) - (a.tier || 1))[0] || null;
}

export function masteryGift(state, p) {
  const c = ensureCraft(state);
  const g = c.giftMastery || (c.giftMastery = {});
  if (g[p]) return null;
  const top = masteryGiftPreview(state, p);
  if (!top) return null;
  g[p] = 1;
  c.known[top.id] = life.ensure(state).year;
  codex.record(state, 'recipes', top.id);
  return top;
}

/** 炼制一次：扣材料、扣年、掷成败 */
export function craft(state, rid) {
  const r = REC[rid];
  const ok = canCraft(state, rid);
  if (!ok.ok) return { ok: false, why: ok.why };
  const l = life.ensure(state);
  const c = ensureCraft(state);
  const fail = failRate(state, r);
  for (const [id, n] of Object.entries(r.need || {})) takeMat(state, id, n);
  life.spend(state, r.years || 1);
  c.tries[r.path] = (c.tries[r.path] || 0) + 1;
  const bad = roll(fail);
  if (bad) {
    c.failed[r.path] = (c.failed[r.path] || 0) + 1;
    life.log(state, 'omen', `第 ${l.year} 年，你${PATH_NAMES[r.path].name}坏了一炉：${r.name}。`);
    return { ok: true, bad: true, msg: r.failText || '坏了。', rid, fail };
  }
  c.made[r.path] = (c.made[r.path] || 0) + 1;
  codex.record(state, 'recipes', r.id);
  // 手熟只往上顶一档：一阶方子炼不出极品——成色是方子给的，不是运气给的
  const bump = { 下品: '中品', 中品: '上品', 上品: '极品', 极品: '极品' };
  const baseQ = r.out.quality || '中品';
  const fine = roll(0.18 + (pathTier(state, r.path) - 1) * 0.06) ? bump[baseQ] || baseQ : baseQ;
  // 炼出来的应该是有名字的那一件：回气丹就是回气丹，不是"丹 ×1"
  const outId = items.recipeItem(r) || r.out.id;
  items.add(state, outId, r.out.n || 1, fine);
  if (r.out.id === 'pill') life.notePill(state, fine);
  // 邪门的方子成了之后才收账：业力、寿元、以及"认识你的人"的看法
  if (r.cost) applyCost(state, r.cost);
  const dark = trackOf(state, r.path) === 'dark';
  life.log(
    state,
    dark ? 'omen' : 'deed',
    `第 ${l.year} 年，你${PATH_NAMES[r.path].name}成了${r.name}（${fine}）。`
  );
  // 这一门做到头了：师父把最高一张方子推过来（只推一次）
  const gift = masteryGift(state, r.path);
  if (gift) {
    life.log(state, 'omen', `你${PATH_NAMES[r.path].name}到头了。有人把《${gift.name}》按在你手边：「这张，我当年是抄了十年。」`);
  }
  return {
    ok: true,
    bad: false,
    msg: r.okText || '成了。',
    rid,
    item: outId,
    n: r.out.n || 1,
    quality: fine,
    fail,
    cost: r.cost || null,
    gift: gift ? { id: gift.id, name: gift.name, tier: gift.tier || 1 } : null,
  };
}

/* --------------------------- 取祭品（邪门的路子） --------------------------- */

/**
 * 不"采"，"取"：在一个地方待一年，拿走本来不该被拿走的东西。
 * 一年、业力 +1、东西更好找——这就是它比正道便宜的地方。
 */
export function harvest(state, sceneId) {
  const l = life.ensure(state);
  const pool = MATERIALS.filter((m) => m.id.startsWith('m_d_') && m.from.includes(sceneId));
  if (!pool.length) return { ok: false, why: '这里没有可以取的东西。' };
  life.spend(state, 1);
  const got = [];
  const n = roll(0.4) ? 2 : 1;
  for (let i = 0; i < n; i++) {
    const bag = pool.filter((m) => !got.includes(m.id));
    if (!bag.length) break;
    const total = bag.reduce((a, m) => a + (m.w || 1), 0);
    let r = Math.random() * total;
    let pickM = bag[0];
    for (const m of bag) {
      r -= m.w || 1;
      if (r <= 0) {
        pickM = m;
        break;
      }
    }
    addMat(state, pickM.id, 1);
    got.push(pickM.id);
  }
  const names = got.map((id) => MAT[id].name).join('、');
  // evil 账会自动 +1 业力
  life.log(state, 'evil', `第 ${l.year} 年，你在${PLACE_NAME[sceneId] || '山上'}取了${names}。`);
  return { ok: true, got, names, years: 1 };
}

/** 魔道方子的价钱：业力、寿元、以及"认识你的人"的看法 */
export function applyCost(state, cost = {}) {
  const l = life.ensure(state);
  if (cost.karma) l.karma += cost.karma;
  if (cost.span) l.span -= cost.span;
  if (cost.bondAll) {
    for (const id of Object.keys(l.npc || {})) {
      if ((l.npc[id] || 0) > 0) life.bond(state, id, cost.bondAll);
    }
  }
}

/** 渡劫加成：带在身上的东西，也算你这一世学过的手艺 */
export function tribBonus(state) {
  const c = ensureCraft(state);
  let add = 0;
  if (c.paths.dan) add += 0.02 + Math.min(0.02, (c.made.dan || 0) * 0.004);
  if (c.paths.fu) add += 0.015;
  if (c.paths.zhen) add += 0.015;
  return Math.min(0.07, add);
}
