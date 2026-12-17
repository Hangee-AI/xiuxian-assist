/* 《灵墟 · 后山秘境》寻物试炼 · 纯状态机（G-04）
 * ------------------------------------------------------------
 * 不碰 DOM / 不碰 localStorage：同一份 run 丢进 Node 能跑完一局。
 * 规则：入山一次（3–5 分钟）从山坳选路，四景各有信物与线索；
 *       气力有限，伤重/力竭会被迫退出；出山时统一结算到主账本。
 *
 * 所有随机数都从参数 rng 取（默认 Math.random），测试可注种子复现。
 */
import * as life from '../life.js';
import * as vitals from '../vitals.js';
import { effects } from '../spirit.js';
import { see as observeSee } from '../observe.js';
import { SCENE_BY_ID } from './data.js';
import {
  SHIJING_RULES as R, EXPLORE_SCENES, SCENE_ORDER, POINT_CLUES,
  SWORD_PICKS, SWORD_BY_ID, NAMED_RELIC_POOL, NAMED_RELIC_NAMES,
  DEMON_CHARM_IDS, DEMON_CHARM_NAMES, ARRIVE_OMEN_CHANCE, ARRIVE_OMENS,
} from './explore_data.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const num = (v, d = 0) => (Number.isFinite(+v) ? +v : d);
const round2 = (v) => Math.round(v * 100) / 100;
const pct = (v) => `${Math.round(v * 100)}%`;

function hasTrait(state, id) {
  const sp = state && state.spirit;
  const traits = sp && Array.isArray(sp.traits) ? sp.traits : [];
  return traits.some((t) => t && t.id === id);
}

function scenePoints(sceneId) {
  const sc = SCENE_BY_ID[sceneId];
  return sc && Array.isArray(sc.points) ? sc.points : [];
}

function allSceneSeen(state, sceneId) {
  const obs = (life.ensure(state).obs) || {};
  const pts = scenePoints(sceneId);
  return pts.length > 0 && pts.every((p) => !!obs[p.id]);
}

function pushLog(run, lines, tone) {
  if (!run.log) run.log = [];
  const arr = Array.isArray(lines) ? lines : [lines];
  for (const text of arr) {
    if (!text) continue;
    run.log.push({ scene: run.scene || 'back', text: String(text), tone: tone || '' });
  }
  if (run.log.length > 36) run.log = run.log.slice(-36);
}

export function maxStamina(state) {
  return R.staminaMax + (hasTrait(state, 'tipo') ? 1 : 0);
}

export function tokenList(run) {
  const out = [];
  for (const [scene, got] of Object.entries((run && run.tokens) || {})) {
    if (!got) continue;
    const info = EXPLORE_SCENES[scene];
    out.push({ scene, token: info && info.token, name: (info && info.tokenName) || scene });
  }
  return out;
}

export function tokenOdds(state, run, scene) {
  const base = R.tokenBase[scene] || 0;
  if (!base) return 0;
  let p = base;
  if (run.clues && run.clues[scene]) p += R.tokenClueBonus[scene] || 0;
  if (run.favored === scene) p += R.favoredBonus;
  if (hasTrait(state, 'shenshi')) p += R.shenshiBonus;
  return clamp(round2(p), 0.05, 0.95);
}

export function swordOdds(state, run, swordId) {
  const sw = SWORD_BY_ID[swordId];
  if (!sw) return 0;
  const sp = state.spirit || {};
  let p = sp.element && sp.element === sw.element ? sw.matchOdds : sw.baseOdds;
  if (run.clues && run.clues.deep) p += R.swordClueBonus;
  if (run.favored === 'deep') p += R.swordFavoredBonus;
  return clamp(round2(p), 0.05, 0.98);
}

export function swordUnlocked(state, swordId) {
  const sw = SWORD_BY_ID[swordId];
  if (!sw) return false;
  if (!sw.needTrait) return true;
  return effects(state.spirit).swordTier >= 2;
}

export function findDemonCharm(state) {
  const l = life.ensure(state);
  for (const id of DEMON_CHARM_IDS) {
    if ((l.items && (l.items[id] || 0)) > 0) {
      return { kind: 'item', id, name: DEMON_CHARM_NAMES[id] || id };
    }
  }
  if ((l.bag && (l.bag.charm || 0)) > 0) return { kind: 'bag', id: 'charm', name: '符' };
  return null;
}

/* ------------------------------- 开局 ------------------------------- */

export function createRun(state, opts = {}) {
  const l = life.ensure(state);
  const rng = typeof opts.rng === 'function' ? opts.rng : Math.random;
  if (!opts.fresh && l.shijing.run && typeof l.shijing.run === 'object' && l.shijing.run.v === R.version && !l.shijing.run.done) {
    return l.shijing.run;
  }
  if (life.isDead(state)) return null;
  const favored = SCENE_ORDER[Math.floor(clamp(Number(rng()) || 0, 0, 0.999999) * SCENE_ORDER.length)] || SCENE_ORDER[0];
  const clues = {};
  const readyClues = [];
  for (const sc of SCENE_ORDER) {
    if (allSceneSeen(state, sc)) { clues[sc] = true; readyClues.push(sc); }
  }
  const maxS = maxStamina(state);
  const run = {
    v: R.version,
    scene: 'back',
    stamina: maxS,
    maxStamina: maxS,
    tokens: {},
    clues,
    favored,
    favoredKnown: false,
    lamps: 0,
    gathers: 0,
    arrayDone: false,
    relicFound: false,
    demonCleared: false,
    demonTried: false,
    swordTried: false,
    swordGained: null,
    swordTrialDone: false,
    observed: [],
    sceneAllBonus: {},
    restUsed: false,
    phase: null,
    pending: null,
    rewards: {
      lingshi: 0, herb: 0, charm: 0, pill: 0, wu: 0, merit: 0,
      swordIntent: 0, tribBoost: 0, namedItems: {},
    },
    wounds: [],
    hurt: 0,
    extraYears: 0,
    steps: 0,
    done: false,
    fail: null,
    log: [],
    startedYear: l.year,
  };
  if (hasTrait(state, 'shenshi')) {
    const pickScene = SCENE_ORDER[Math.floor(clamp(Number(rng()) || 0, 0, 0.999999) * SCENE_ORDER.length)] || SCENE_ORDER[0];
    run.tokens[pickScene] = true;
    run.autoToken = pickScene;
    pushLog(run, [`神识一动：${EXPLORE_SCENES[pickScene].tokenName}所在之处，你自己先看见了。`], 'good');
  }
  if (readyClues.length) {
    pushLog(run, [`观景录里看全的景，这一趟自带线索：${readyClues.map((s) => EXPLORE_SCENES[s].short).join('、')}。`], 'good');
  }
  l.shijing.run = run;
  return run;
}

/* ------------------------------- 选项 ------------------------------- */

function choice(id, label, hint, cost = 0, extra = {}) {
  return { id, label, hint, cost, ...extra };
}

function canPay(run, cost) {
  return (Number(run.stamina) || 0) >= (Number(cost) || 0);
}

function lockedIf(c, run) {
  if (c.disabled) return c;
  if (!canPay(run, c.cost)) return { ...c, disabled: true, reason: `气力不够（要 ${c.cost} 点）` };
  return c;
}

export function choicesFor(state, run) {
  if (!run || run.done) return [];
  const l = life.ensure(state);
  if (run.phase === 'sword_pick') {
    const out = [];
    for (const sw of SWORD_PICKS) {
      const unlocked = swordUnlocked(state, sw.id);
      const odds = swordOdds(state, run, sw.id);
      out.push(lockedIf(choice(
        `sword:pick:${sw.id}`,
        `拔「${sw.name}」`,
        `${sw.desc} 成算 ${pct(odds)} · 失手受伤`,
        R.swordCost,
        { tone: 'risky', disabled: !unlocked, reason: unlocked ? '' : '无「剑骨」拔不动', sword: sw.id },
      ), run));
    }
    out.push(choice('sword:back', '退回石阵', '不拔剑，不耗气力', 0, { tone: 'safe' }));
    return out;
  }

  const scene = run.scene || 'back';
  const info = EXPLORE_SCENES[scene] || EXPLORE_SCENES.back;
  const out = [];

  if (scene === 'back') {
    const backPts = scenePoints('back');
    const backObs = l.obs || {};
    const unseenBack = backPts.find((p) => !backObs[p.id]);
    if (unseenBack || !run.clues.back) {
      out.push(lockedIf(choice(
        'observe',
        unseenBack ? `循光观景 · ${unseenBack.label}（山风指路）` : '再看一眼 · 山坳旧景',
        `气力 -${R.observeCost} · 观景录 +1 · 山风会指出今日风顺`,
        R.observeCost, { tone: 'observe' },
      ), run));
    }
    for (const sc of SCENE_ORDER) {
      const meta = EXPLORE_SCENES[sc];
      const got = !!run.tokens[sc];
      const favor = run.favoredKnown && run.favored === sc ? ' · 今日风顺' : '';
      out.push(lockedIf(choice(
        `enter:${sc}`,
        `入${meta.name}${got ? ' · 信物已得' : ''}`,
        `气力 -${R.enterCost} · ${meta.tokenName}${favor}`,
        R.enterCost,
        { tone: 'route', scene: sc },
      ), run));
    }
    const rest = lockedIf(choice(
      'back:rest',
      '古松下歇一口气',
      run.restUsed ? '此趟已歇过' : `寿元 -${R.restYears} 年 · 气力 +${R.restStamina}（此趟一次）`,
      0,
      { tone: 'safe', disabled: run.restUsed || run.stamina >= run.maxStamina, reason: run.restUsed ? '此趟已歇过' : '气力已满' },
    ), run);
    out.push(rest);
    out.push(choice('exit', `收束此行 · 出山结算${tokenList(run).length ? `（信物 ${tokenList(run).length}/${R.needTokens}）` : ''}`, '带出已得之物；入山 1 年寿元', 0, { tone: 'exit' }));
    return out;
  }

  // 观景 / 线索
  const pts = scenePoints(scene);
  const obs = l.obs || {};
  const unseen = pts.find((p) => !obs[p.id]);
  if (unseen || !run.clues[scene]) {
    const label = unseen ? `循光观景 · ${unseen.label}` : `再看一眼 · ${info.short}旧景`;
    out.push(lockedIf(choice(
      'observe',
      label,
      run.clues[scene] ? `气力 -${R.observeCost} · 观景录再记一处` : `气力 -${R.observeCost} · 观景录 +1 · 得${info.short}线索`,
      R.observeCost,
      { tone: 'observe' },
    ), run));
  }

  // 信物
  if (scene === 'grove' && !run.tokens.grove) {
    const p = tokenOdds(state, run, 'grove');
    out.push(lockedIf(choice(
      'token:grove', '寻听雾铃（信物）',
      `气力 -${R.tokenCost} · 成算 ${pct(p)}${run.clues.grove ? ' · 已得线索' : ' · 无线索易失手'} · 失手受伤`,
      R.tokenCost, { tone: 'token' },
    ), run));
  }
  if (scene === 'deep' && !run.tokens.deep) {
    const p = tokenOdds(state, run, 'deep');
    out.push(lockedIf(choice(
      'token:deep', '拓无字碑（信物）',
      `气力 -${R.tokenCost} · 成算 ${pct(p)}${run.clues.deep ? ' · 已得线索' : ' · 无线索易失手'} · 失手受伤`,
      R.tokenCost, { tone: 'token' },
    ), run));
  }
  if (scene === 'burn' && !run.tokens.burn) {
    const n = clamp(num(run.lamps), 0, R.lampMax);
    out.push(lockedIf(choice(
      'burn:lamp', `点一盏长明灯（${n}/${R.lampMax}）`,
      `气力 -${R.lampCost} · 道行 +${1 + (run.clues.burn ? 1 : 0)}${n + 1 >= R.lampMax ? ` · 第 ${R.lampMax} 盏得${info.tokenName}` : ''}${run.clues.burn ? '' : ` · ${Math.round(R.burnScaldChance * 100)}% 灯油爆手`}`,
      R.lampCost, { tone: 'token' },
    ), run));
  }
  if (scene === 'abyss' && !run.tokens.abyss) {
    const sword = l.bag.sword;
    if (run.demonTried && !run.demonCleared) {
      out.push({ id: 'demon:duel', label: '下潭 · 心魔试炼（信物）', hint: '此行心魔未破，不可再试', cost: R.tokenCost, tone: 'token', disabled: true, reason: '此行心魔未破' });
    } else if (sword === 'wufeng') {
      out.push(lockedIf(choice('demon:wufeng', '无锋在手 · 直入深潭（信物）', `气力 -${R.tokenCost} · 心魔看不见你`, R.tokenCost, { tone: 'token' }), run));
    } else if (sword === 'fenxin') {
      out.push(lockedIf(choice('demon:fenxin', '焚心斩魔（信物）', `气力 -${R.tokenCost} · 折寿 2 年 · 心魔迎面即斩`, R.tokenCost, { tone: 'risky' }), run));
    } else {
      const charm = findDemonCharm(state);
      if (charm) {
        out.push(lockedIf(choice('demon:charm', `以${charm.name}镇心（信物）`, `气力 -${R.tokenCost} · 耗一件${charm.name} · 免斗法`, R.tokenCost, { tone: 'token' }), run));
      }
      out.push(lockedIf(choice('demon:duel', '下潭 · 心魔试炼（信物）', `气力 -${R.tokenCost} · 斗法：心魔${run.clues.abyss ? ' · 线索：先守一息' : ''} · 仅此一次`, R.tokenCost, { tone: 'risky' }), run));
    }
  }

  // 各景小动作
  if (scene === 'grove' && run.gathers < R.herbMax) {
    const nHerb = 1 + (run.clues.grove ? 1 : 0) + (run.favored === 'grove' ? 1 : 0);
    out.push(lockedIf(choice(
      'grove:herb', `采药（${run.gathers}/${R.herbMax}）`,
      `气力 -${R.herbCost} · 药 +${nHerb}${run.clues.grove ? '' : ` · ${Math.round(R.groveAmbushChance * 100)}% 兽袭`}`,
      R.herbCost, { tone: 'side' },
    ), run));
  }
  if (scene === 'deep' && !run.arrayDone) {
    const p = clamp(0.60 + (run.clues.deep ? 0.30 : 0) + (run.favored === 'deep' ? 0.10 : 0), 0.05, 0.95);
    out.push(lockedIf(choice(
      'deep:array', '解九宫石阵',
      `气力 -${R.arrayCost} · 成算 ${pct(p)} · 悟 +1 · 灵石 3–6${run.favored === 'deep' ? ' · 今日风顺' : ''} · 失手受创`,
      R.arrayCost, { tone: 'side' },
    ), run));
  }
  if (scene === 'deep') {
    if (!l.bag.sword && !run.swordGained && !run.swordTried) {
      out.push(choice('deep:sword', '剑冢拾剑 · 查看三柄剑', `气力 -${R.swordCost} 拔剑 · 三选一 · 成算看灵根`, 0, { tone: 'sword' }));
    } else if (l.bag.sword && !run.swordTrialDone) {
      out.push(lockedIf(choice('sword:trial', '剑冢试剑（斗法）', `气力 -${R.swordCost} · 斗法：剑冢剑灵 · 胜得剑意`, R.swordCost, { tone: 'risky' }), run));
    } else if (!l.bag.sword && run.swordTried && !run.swordGained) {
      out.push({ id: 'deep:sword', label: '剑冢拾剑 · 此行已试过一次', hint: '剑还插在石里，下一趟再来', cost: R.swordCost, tone: 'sword', disabled: true, reason: '此行已试过一次' });
    }
  }

  out.push(choice('back', '转回山坳', '气力不耗 · 换一条路', 0, { tone: 'safe' }));
  out.push(choice('exit', `收束此行 · 出山结算${tokenList(run).length ? `（信物 ${tokenList(run).length}/${R.needTokens}）` : ''}`, '带出已得之物；入山 1 年寿元', 0, { tone: 'exit' }));
  return out;
}

/* ------------------------------- 状态视图 ------------------------------- */

export function view(state, run) {
  const l = life.ensure(state);
  const scene = (run && run.scene) || 'back';
  const meta = EXPLORE_SCENES[scene] || EXPLORE_SCENES.back;
  const toks = tokenList(run);
  return {
    scene,
    sceneName: meta.name,
    sceneShort: meta.short,
    sceneDesc: meta.desc,
    stamina: num(run.stamina),
    maxStamina: num(run.maxStamina, maxStamina(state)),
    hp: vitals.hpOf(state),
    hpMax: vitals.hpMax(state),
    projectedHp: Math.max(1, vitals.hpOf(state) - num(run.hurt)),
    tokens: toks,
    tokenCount: toks.length,
    needTokens: R.needTokens,
    lamps: num(run.lamps),
    lampMax: R.lampMax,
    clues: Object.keys(run.clues || {}).filter((k) => run.clues[k]),
    clueText: run.clues && run.clues[scene] ? meta.clueText : '',
    favoredKnown: !!run.favoredKnown,
    favored: run.favoredKnown ? run.favored : null,
    favoredName: run.favoredKnown ? (EXPLORE_SCENES[run.favored] || {}).short : '',
    phase: run.phase || null,
    choices: choicesFor(state, run),
    log: (run.log || []).slice(-8),
    steps: num(run.steps),
    done: !!run.done,
    fail: run.fail || null,
    year: num(l.year),
    wounds: (run.wounds || []).map((w) => w.name || '旧伤'),
  };
}

/* ------------------------------- 行动 ------------------------------- */

function grantToken(state, run, scene) {
  if (run.tokens[scene]) return false;
  run.tokens[scene] = true;
  run.rewards.merit += 3;
  if (run.favored === scene) {
    run.rewards.lingshi += 2;
    run.rewards.wu += 1;
  }
  return true;
}

function checkForced(run) {
  if (run.done) return;
  if ((run.wounds || []).length >= R.woundLimit) {
    run.done = true;
    run.fail = 'wound';
    pushLog(run, ['伤重得走不动了。你扶着石壁往外挪，眼前一阵阵发黑。'], 'bad');
    return;
  }
  if (num(run.stamina) <= 0) {
    run.done = true;
    run.fail = 'stamina';
    pushLog(run, ['气力见底。你在山坳边坐下，缓了很久才站起来。'], 'warn');
  }
}

function observeAction(state, run, rng) {
  const l = life.ensure(state);
  const scene = run.scene || 'back';
  const meta = EXPLORE_SCENES[scene] || EXPLORE_SCENES.back;
  const pts = scenePoints(scene);
  const obs = l.obs || {};
  const at = pts.find((p) => !obs[p.id]) || pts[0];
  if (!at) return { lines: ['这里没有什么可看的。'] };
  const beforeObs = !!obs[at.id];
  let res = null;
  if (!beforeObs) {
    try { res = observeSee(state, at.id, at.label); } catch { res = null; }
  }
  if (run.observed && !run.observed.includes(at.id)) run.observed.push(at.id);
  const lines = [];
  const pointText = (SCENE_BY_ID[scene] && pts.find((p) => p.id === at.id) || {}).text || '';
  lines.push(`你站到「${at.label}」前。${pointText}`);
  const clueLine = POINT_CLUES[at.id] || meta.clueText;
  lines.push(`线索：${clueLine}`);
  if (!run.clues[scene]) {
    run.clues[scene] = true;
    if (!beforeObs || (res && res.first && !res.refresh)) {
      lines.push(`记下这条线索：${meta.short}的信物/关窍，这一趟有底了。`);
    }
  }
  if (res && res.notes && res.notes.length) {
    lines.push(`观景入账：${res.notes.join(' · ')}`);
    if (!Array.isArray(run.observeNotes)) run.observeNotes = [];
    for (const note of res.notes) run.observeNotes.push(note);
  } else if (res && res.refresh) {
    lines.push('旧景重看，道行 +1。');
    if (!Array.isArray(run.observeNotes)) run.observeNotes = [];
    run.observeNotes.push('旧景重看 · 道行 +1');
  }
  if (beforeObs && !(res && (res.first || res.refresh))) lines.push('此处早已看全，这次只算温故。');
  const nowAll = allSceneSeen(state, scene);
  if (nowAll && !run.sceneAllBonus[scene]) {
    run.sceneAllBonus[scene] = true;
    run.rewards.wu += R.observeSceneBonusWu;
    lines.push(`这一景四处旧观都看全了。心里多了一点什么：悟 +${R.observeSceneBonusWu}（以后入山自带此景线索）。`);
  }
  if (scene === 'back') {
    if (!run.favoredKnown) {
      run.favoredKnown = true;
      const fav = EXPLORE_SCENES[run.favored] || {};
      lines.push(`山风绕过三道门，替你指了路：今日风顺 · ${fav.short || run.favored}。`);
    }
  }
  return { lines };
}

function handleBattle(state, run, id) {
  const pend = {
    type: 'battle',
    key: 'inner_demon',
    trigger: 'demon',
    title: '心渊 · 心魔试炼',
    text: '它从你影子里站起来，脸也是你的脸。',
    boon: run.clues && run.clues.abyss ? { shield: 12, momentum: 12 } : null,
  };
  if (id === 'sword:trial') {
    pend.key = 'sword_spirit';
    pend.trigger = 'sword';
    pend.title = '深处 · 剑冢试剑';
    pend.text = '碑后有人把剑横过来，剑身上一层旧霜。';
    pend.boon = run.clues && run.clues.deep ? { momentum: 10 } : null;
  }
  run.pending = pend;
  return pend;
}

export function choose(state, run, id, rng = Math.random) {
  if (!run) return { ok: false, error: '还没有入山。' };
  if (run.done) return { ok: false, error: '这一趟已经收束了。' };
  const l = life.ensure(state);
  const choices = choicesFor(state, run);
  const ch = choices.find((c) => c.id === id);
  if (!ch) return { ok: false, error: `没有这个选项：${id}` };
  if (ch.disabled) return { ok: false, error: ch.reason || '现在做不了。' };
  const cost = num(ch.cost);
  if (cost > num(run.stamina)) return { ok: false, error: '气力不够。' };

  run.stamina = Math.max(0, num(run.stamina) - cost);
  run.steps = num(run.steps) + 1;
  const lines = [];
  let battle = null;
  let tone = '';
  const roll = () => clamp(Number(rng()) || 0, 0, 0.999999);

  if (id === 'exit') {
    run.done = true;
    run.exitReason = 'manual';
    pushLog(run, ['你收住脚步，顺着旧径走回山坳。'], '');
    return { ok: true, id, lines, done: true, fail: null, battle: null, scene: run.scene };
  }

  if (id === 'back') {
    run.scene = 'back';
    pushLog(run, [EXPLORE_SCENES.back.enterLine], '');
    return { ok: true, id, lines, done: false, fail: null, battle: null, scene: 'back' };
  }

  if (id === 'back:rest') {
    if (run.restUsed) return { ok: false, error: '此趟已歇过。' };
    run.restUsed = true;
    run.extraYears += R.restYears;
    const before = run.stamina;
    run.stamina = Math.min(run.maxStamina, run.stamina + R.restStamina);
    const gained = run.stamina - before;
    lines.push(`你在古松下坐了一阵。松针落在膝上，气力 +${gained}，这一趟多折 ${R.restYears} 年。`);
    pushLog(run, lines, '');
    return { ok: true, id, lines, done: false, fail: null, battle: null, scene: run.scene };
  }

  if (id.startsWith('enter:')) {
    const sc = id.slice(6);
    if (!EXPLORE_SCENES[sc] || sc === 'back') return { ok: false, error: '没有这条路。' };
    run.scene = sc;
    run.phase = null;
    lines.push(EXPLORE_SCENES[sc].enterLine);
    if (run.clues[sc]) lines.push(`你带着线索入${EXPLORE_SCENES[sc].name}，脚下比别处稳。`);
    if (run.favoredKnown && run.favored === sc) lines.push('今日风顺的一处，雾与灯都给你让了半步。');
    // 入景小意外：25% 撞上一件小事（不改变主线，只让同一趟路不完全一样）
    const omens = ARRIVE_OMENS[sc] || [];
    if (omens.length && roll() < ARRIVE_OMEN_CHANCE) {
      const om = omens[Math.floor(roll() * omens.length)] || omens[0];
      lines.push(om.text);
      const g = om.gain || {};
      if (g.herb) run.rewards.herb += g.herb;
      if (g.lingshi) run.rewards.lingshi += g.lingshi;
      if (g.wu) run.rewards.wu += g.wu;
      if (g.swordIntent) run.rewards.swordIntent += g.swordIntent;
      if (om.hurt) run.hurt += om.hurt;
      tone = om.tone || '';
    }
    pushLog(run, lines, tone);
    checkForced(run);
    return { ok: true, id, lines, done: !!run.done, fail: run.fail, battle: null, scene: sc };
  }

  if (id === 'observe') {
    const r = observeAction(state, run, rng);
    lines.push(...r.lines);
    tone = 'good';
    pushLog(run, lines, tone);
    checkForced(run);
    return { ok: true, id, lines, done: !!run.done, fail: run.fail, battle: null, scene: run.scene, point: r.point };
  }

  if (id === 'token:grove') {
    const chance = tokenOdds(state, run, 'grove');
    if (roll() < chance) {
      grantToken(state, run, 'grove');
      run.rewards.herb += 1;
      lines.push('你拨开枯骨旁的葫芦，半截红绳下面挂着一只旧铃。铃声很轻，像有人在你耳边叹了口气。');
      lines.push(`得信物「${EXPLORE_SCENES.grove.tokenName}」，另拾药 +1。`);
      tone = 'good';
    } else {
      run.hurt += R.groveTokenFailHurt;
      lines.push(`你在树后摸了空。雾里有东西踩断枯枝，你回身时被树枝划了一道。气血 -${R.groveTokenFailHurt}。`);
      if (roll() < 0.15) {
        run.wounds.push({ name: '雾里跌的伤', years: 2, pen: 0.08, note: '膝盖磕在树根上。' });
        lines.push('膝盖磕在树根上，落下了一处伤。');
      }
      tone = 'bad';
    }
    pushLog(run, lines, tone);
    checkForced(run);
    return { ok: true, id, lines, done: !!run.done, fail: run.fail, battle: null, scene: run.scene };
  }

  if (id === 'token:deep') {
    const chance = tokenOdds(state, run, 'deep');
    if (roll() < chance) {
      grantToken(state, run, 'deep');
      run.rewards.wu += 1;
      lines.push('你趁雾薄把墨压在无字碑上，揭下来时，纸背面多了一道谁也认不出的纹。');
      lines.push(`得信物「${EXPLORE_SCENES.deep.tokenName}」，悟 +1。`);
      tone = 'good';
    } else {
      run.hurt += R.deepTokenFailHurt;
      lines.push(`墨还没压稳，碑面沁出一层凉水，拓纸全花了。你起身时撞在碑角。气血 -${R.deepTokenFailHurt}。`);
      if (roll() < 0.10) {
        run.wounds.push({ name: '碑角撞伤', years: 2, pen: 0.09, note: '额角肿了一块。' });
        lines.push('额角肿了一块，落下一处伤。');
      }
      tone = 'bad';
    }
    pushLog(run, lines, tone);
    checkForced(run);
    return { ok: true, id, lines, done: !!run.done, fail: run.fail, battle: null, scene: run.scene };
  }

  if (id === 'burn:lamp') {
    run.lamps = Math.min(R.lampMax, num(run.lamps) + 1);
    const meritGain = 1 + (run.clues.burn ? 1 : 0);
    run.rewards.merit += meritGain;
    lines.push(`你剪了剪灯芯，把第 ${run.lamps} 盏长明灯点起来。灯焰朝你偏了一下，道行 +${meritGain}。`);
    if (!run.clues || !run.clues.burn) {
      if (roll() < R.burnScaldChance) {
        run.hurt += R.burnScaldHurt;
        lines.push(`灯油忽然爆了一下，手背烫出一片红。气血 -${R.burnScaldHurt}。`);
      }
    }
    if (run.lamps >= R.lampMax && grantToken(state, run, 'burn')) {
      run.rewards.wu += 1;
      run.rewards.tribBoost = round2(num(run.rewards.tribBoost) + R.lampTribBoost);
      if (run.favored === 'burn') run.rewards.lingshi += 2;
      lines.push(`三盏灯齐亮，灯海往后退了一线。最亮的那朵灯花落进你掌心——得信物「${EXPLORE_SCENES.burn.tokenName}」，悟 +1，引雷 +${Math.round(R.lampTribBoost * 100)}%。`);
      tone = 'good';
    } else if (run.lamps < R.lampMax) {
      lines.push(`灯海还没认你。再点 ${R.lampMax - run.lamps} 盏，长明灯花才会落下来。`);
    }
    pushLog(run, lines, tone);
    checkForced(run);
    return { ok: true, id, lines, done: !!run.done, fail: run.fail, battle: null, scene: run.scene };
  }

  if (id === 'grove:herb') {
    run.gathers = num(run.gathers) + 1;
    const n = 1 + (run.clues.grove ? 1 : 0) + (run.favored === 'grove' ? 1 : 0);
    run.rewards.herb += n;
    lines.push(`你在树根背风处采到 ${n} 株药，叶背还带着雾水。`);
    if (!run.clues || !run.clues.grove) {
      if (roll() < R.groveAmbushChance) {
        run.hurt += R.groveAmbushHurt;
        lines.push(`雾里窜出一头灰影，你护住药篓退了两步。气血 -${R.groveAmbushHurt}。`);
        if (roll() < 0.12) {
          run.wounds.push({ name: '雾里兽爪伤', years: 2, pen: 0.10, note: '小臂上三道血痕。' });
          lines.push('小臂被划出三道血痕，落下一处伤。');
        }
        tone = 'bad';
      }
    }
    pushLog(run, lines, tone);
    checkForced(run);
    return { ok: true, id, lines, done: !!run.done, fail: run.fail, battle: null, scene: run.scene };
  }

  if (id === 'deep:array') {
    run.arrayDone = true;
    const chance = clamp(0.60 + (run.clues.deep ? 0.30 : 0) + (run.favored === 'deep' ? 0.10 : 0), 0.05, 0.95);
    if (roll() < chance) {
      const stones = 3 + Math.floor(roll() * 4);
      run.rewards.wu += 1;
      run.rewards.lingshi += stones;
      lines.push(`你踏进空着的阵眼，石上凿痕依次亮了一下。悟 +1，石缝里抠出 ${stones} 枚灵石。`);
      if (!run.relicFound && roll() < 0.20) {
        run.relicFound = true;
        const pool = NAMED_RELIC_POOL;
        const rid = pool[Math.floor(roll() * pool.length)] || pool[0];
        run.rewards.namedItems[rid] = (run.rewards.namedItems[rid] || 0) + 1;
        lines.push(`阵眼底下还压着一件旧物：${NAMED_RELIC_NAMES[rid] || rid} ×1。`);
      }
      tone = 'good';
    } else {
      run.hurt += R.deepArrayHurt;
      lines.push(`你踏错半步，石阵里像有人推了你一把。气血 -${R.deepArrayHurt}。`);
      if (roll() < 0.20) {
        run.wounds.push({ name: '石阵反噬', years: 2, pen: 0.10, note: '半边身子发麻。' });
        lines.push('半边身子发麻，落下一处伤。');
      }
      tone = 'bad';
    }
    pushLog(run, lines, tone);
    checkForced(run);
    return { ok: true, id, lines, done: !!run.done, fail: run.fail, battle: null, scene: run.scene };
  }

  if (id === 'deep:sword') {
    run.phase = 'sword_pick';
    lines.push('三柄剑半埋在石里：水纹的一柄、剑身微红的一柄、无刃的一柄。你只拔得动一柄。');
    pushLog(run, lines, '');
    return { ok: true, id, lines, done: false, fail: null, battle: null, scene: run.scene };
  }

  if (id === 'sword:back') {
    run.phase = null;
    return { ok: true, id, lines: ['你把手从剑柄上收回来。'], done: false, fail: null, battle: null, scene: run.scene };
  }

  if (id.startsWith('sword:pick:')) {
    const sid = id.slice('sword:pick:'.length);
    const sw = SWORD_BY_ID[sid];
    if (!sw) return { ok: false, error: '没有这柄剑。' };
    if (!swordUnlocked(state, sid)) return { ok: false, error: '剑纹丝不动——你缺一门「剑骨」。' };
    run.phase = null;
    run.swordTried = true;
    const chance = swordOdds(state, run, sid);
    if (roll() < chance) {
      run.swordGained = sid;
      run.rewards.swordIntent += 1;
      run.rewards.merit += 12;
      lines.push(`你顺着石纹一拔到底。「${sw.name}」出石时没有声音，剑柄在你掌心里慢慢变温。`);
      lines.push(`剑冢得剑：${sw.name} · 剑意 +1 · 道行 +12。${sw.rule}`);
      tone = 'good';
    } else {
      run.hurt += R.swordFailHurt;
      run.wounds.push({ name: '拔剑震伤', years: 2, pen: 0.12, note: '虎口裂开，血顺着剑柄往下走。' });
      lines.push(`剑纹丝不动，反震的力道顺着虎口涌上来。气血 -${R.swordFailHurt}，落下一处伤。`);
      tone = 'bad';
    }
    pushLog(run, lines, tone);
    checkForced(run);
    return { ok: true, id, lines, done: !!run.done, fail: run.fail, battle: null, scene: run.scene, sword: run.swordGained };
  }

  if (id === 'demon:duel' || id === 'sword:trial') {
    if (id === 'demon:duel') {
      if (run.demonTried || run.demonCleared) return { ok: false, error: '此行心魔已了。' };
      run.demonTried = true;
    }
    battle = handleBattle(state, run, id);
    lines.push(id === 'demon:duel'
      ? '你解下铁索，顺着最浅的那根往下走。潭底有东西站了起来。'
      : '你在剑碑前站定，碑后有人把剑横过来。');
    pushLog(run, lines, '');
    return { ok: true, id, lines, done: false, fail: null, battle, scene: run.scene };
  }

  if (id === 'demon:charm') {
    const charm = findDemonCharm(state);
    if (!charm) return { ok: false, error: '身上没有镇心的符或阵。' };
    if (charm.kind === 'bag') life.takeItem(state, 'charm', 1);
    else {
      l.items[charm.id] = Math.max(0, (l.items[charm.id] || 0) - 1);
      if (!l.items[charm.id]) delete l.items[charm.id];
    }
    run.demonCleared = true;
    grantToken(state, run, 'abyss');
    run.rewards.wu += 1;
    run.rewards.merit += 3;
    lines.push(`你把${charm.name}摆开。心魔走近三步，停在原处，像被什么按住了肩。`);
    lines.push(`心魔散了。得信物「${EXPLORE_SCENES.abyss.tokenName}」，悟 +1，道行 +3。`);
    tone = 'good';
    pushLog(run, lines, tone);
    checkForced(run);
    return { ok: true, id, lines, done: !!run.done, fail: run.fail, battle: null, scene: run.scene };
  }

  if (id === 'demon:wufeng') {
    run.demonCleared = true;
    grantToken(state, run, 'abyss');
    run.rewards.wu += 1;
    run.rewards.merit += 4;
    lines.push('无锋没有刃，心魔看不见它，也看不见你。你从它影子里直走过去，铁索扣自己浮上水面。');
    lines.push(`得信物「${EXPLORE_SCENES.abyss.tokenName}」，悟 +1，道行 +4。`);
    tone = 'good';
    pushLog(run, lines, tone);
    checkForced(run);
    return { ok: true, id, lines, done: !!run.done, fail: run.fail, battle: null, scene: run.scene };
  }

  if (id === 'demon:fenxin') {
    run.demonCleared = true;
    run.extraYears += 2;
    grantToken(state, run, 'abyss');
    run.rewards.swordIntent += 1;
    run.rewards.merit += 2;
    lines.push('焚心出鞘，先烧的是你自己的寿元。心魔在火里散了，铁索扣落进火灰。');
    lines.push(`得信物「${EXPLORE_SCENES.abyss.tokenName}」，剑意 +1，折寿 2 年。`);
    tone = 'risky';
    pushLog(run, lines, tone);
    checkForced(run);
    return { ok: true, id, lines, done: !!run.done, fail: run.fail, battle: null, scene: run.scene };
  }

  run.stamina = Math.min(run.maxStamina, run.stamina + cost); // 未知选项不扣气力
  return { ok: false, error: '这一式还没写。' };
}

/* 斗法收场后回填到寻物 run。结果由 life.startDuel / duelStep / duelSettleCard 产生。 */
export function resolveBattle(state, run, result = {}) {
  if (!run) return { ok: false, error: '没有这一趟。' };
  const pend = run.pending;
  if (!pend) return { ok: false, error: '没有待了结的斗法。' };
  run.pending = null;
  const outcome = result.outcome || 'flee';
  const l = life.ensure(state);
  const lines = [];
  let tone = '';
  if (outcome === 'win') {
    if (pend.key === 'inner_demon') {
      run.demonCleared = true;
      grantToken(state, run, 'abyss');
      run.rewards.wu += R.demonWinWu;
      run.rewards.swordIntent += R.demonWinIntent;
      run.rewards.merit += R.demonWinMerit;
      lines.push('心魔散了。铁索扣从潭底浮上来，落在你掌心。');
      lines.push(`得信物「${EXPLORE_SCENES.abyss.tokenName}」，悟 +${R.demonWinWu}，剑意 +${R.demonWinIntent}，道行 +${R.demonWinMerit}。`);
    } else {
      run.swordTrialDone = true;
      run.rewards.swordIntent += R.swordTrialWinIntent;
      run.rewards.merit += R.swordTrialWinMerit;
      lines.push('剑灵退开半步，把碑后的路让出来。');
      lines.push(`剑冢试剑胜，剑意 +${R.swordTrialWinIntent}，道行 +${R.swordTrialWinMerit}。`);
    }
    tone = 'good';
  } else if (outcome === 'lose') {
    if (pend.key === 'inner_demon') {
      run.wounds.push({ name: '心魔留下的痕', years: 2, pen: 0.12, note: '夜里总听见有人叫你。' });
      run.hurt += 10;
      lines.push('心魔走近了一步。你看见自己退了一步。气血 -10，落下一处伤。');
    } else {
      run.wounds.push({ name: '剑灵震伤', years: 2, pen: 0.12, note: '虎口裂了一道口子。' });
      run.hurt += 10;
      lines.push('剑灵一振，你被震退三步。气血 -10，落下一处伤。');
    }
    tone = 'bad';
  } else {
    run.hurt += 4;
    run.stamina = Math.max(0, run.stamina - 1);
    lines.push('你收了手，退开几步，气力又耗去一点。气血 -4。');
    tone = 'warn';
  }
  if (result.settle && Array.isArray(result.settle.bits) && result.settle.bits.length) {
    lines.push(`斗法：${result.settle.bits.join(' · ')}`);
  }
  pushLog(run, lines, tone);
  checkForced(run);
  return { ok: true, outcome, lines, done: !!run.done, fail: run.fail, scene: run.scene };
}

/* ------------------------------- 结算 ------------------------------- */

export function settle(state, run) {
  if (!run) return { ok: false, error: '没有这一趟。' };
  if (run._settled && run._summary) return run._summary;
  const l = life.ensure(state);
  const s = l.shijing;
  const fail = run.fail || null;
  let tokenScenes = Object.keys(run.tokens || {});
  const tokensLost = [];
  let lostTokenScene = null;
  if (fail === 'wound' && tokenScenes.length > 0) {
    lostTokenScene = tokenScenes[tokenScenes.length - 1];
    tokenScenes = tokenScenes.filter((x) => x !== lostTokenScene);
    tokensLost.push(lostTokenScene);
  }
  const years = R.entryYears + Math.max(0, num(run.extraYears)) + (fail ? R.exitFailYears : 0);

  // 1) 寿元（先扣，走真实年；raw 免光阴倍数）
  const yearBefore = num(l.year);
  if (years > 0) life.spend(state, years, true);
  const yearsSpent = num(l.year) - yearBefore;

  // 2) 伤、气血、旧伤
  let hurtApplied = 0;
  if (num(run.hurt) > 0) {
    const hpNow = vitals.hpOf(state);
    const amt = Math.min(Math.round(num(run.hurt)), Math.max(0, hpNow - 1));
    if (amt > 0) {
      vitals.hurt(state, amt, '后山秘境');
      hurtApplied = amt;
    }
  }
  const woundsAdded = [];
  for (const w of run.wounds || []) {
    const row = life.addWound(state, w);
    woundsAdded.push(row.name || '旧伤');
  }

  // 3) 剑、信物、资源
  let swordGained = null;
  if (run.swordGained && !l.bag.sword) {
    l.bag.sword = run.swordGained;
    state.sword = run.swordGained;
    swordGained = run.swordGained;
  }
  const bagBefore = {
    tally: l.bag.tally || 0, herb: l.bag.herb || 0, charm: l.bag.charm || 0, pill: l.bag.pill || 0,
  };
  for (let i = 0; i < tokenScenes.length; i += 1) life.addItem(state, 'tally', 1);
  const rw = run.rewards || {};
  const lingshiGot = rw.lingshi ? life.addLingshi(state, rw.lingshi) : 0;
  if (rw.herb) life.addItem(state, 'herb', rw.herb);
  if (rw.charm) life.addItem(state, 'charm', rw.charm);
  if (rw.pill) life.addItem(state, 'pill', rw.pill);
  const wuGot = Math.max(0, num(rw.wu));
  if (wuGot) l.wu = num(l.wu) + wuGot;
  const meritGot = rw.merit ? life.gainMerit(state, rw.merit) : 0;
  const intentGot = rw.swordIntent ? life.addIntent(state, rw.swordIntent) : 0;
  const tribGot = rw.tribBoost ? life.addTribBoost(state, rw.tribBoost) : 0;
  const namedGot = {};
  for (const [id, n] of Object.entries(rw.namedItems || {})) {
    const k = Math.max(0, Math.round(num(n)));
    if (!k) continue;
    l.items = l.items || {};
    l.items[id] = (l.items[id] || 0) + k;
    namedGot[id] = k;
  }
  const bagGot = {
    tally: (l.bag.tally || 0) - bagBefore.tally,
    herb: (l.bag.herb || 0) - bagBefore.herb,
    charm: (l.bag.charm || 0) - bagBefore.charm,
    pill: (l.bag.pill || 0) - bagBefore.pill,
  };

  // 4) 本世后山账
  const tokenNames = tokenScenes.map((sc) => (EXPLORE_SCENES[sc] || {}).tokenName || sc);
  const lostName = lostTokenScene ? ((EXPLORE_SCENES[lostTokenScene] || {}).tokenName || lostTokenScene) : '';
  s.runs = num(s.runs) + 1;
  if (tokenScenes.length >= R.needTokens) s.cleared = num(s.cleared) + 1;
  s.tokens = num(s.tokens) + tokenScenes.length;
  s.lamps = num(s.lamps) + Math.max(0, num(run.lamps));
  if (run.demonCleared) s.demons = num(s.demons) + 1;
  if (swordGained) s.swords = num(s.swords) + 1;
  if (run.arrayDone) s.arrays = num(s.arrays) + 1;
  const score = tokenScenes.length * 100 + num(run.lamps) * 10 + (run.demonCleared ? 20 : 0) + (swordGained ? 30 : 0);
  s.best = Math.max(num(s.best), score);
  s.lastAt = num(l.year);

  const summary = {
    ok: true,
    years: yearsSpent,
    fail,
    tokens: tokenNames,
    tokenCount: tokenScenes.length,
    tokensLost: tokensLost.map((sc) => (EXPLORE_SCENES[sc] || {}).tokenName || sc),
    tokensLostCount: tokensLost.length,
    lostToken: lostName,
    tokensAddedToBag: bagGot.tally,
    lingshi: lingshiGot,
    merit: meritGot,
    wu: wuGot,
    swordIntent: intentGot,
    tribBoost: round2(tribGot),
    herb: bagGot.herb,
    charm: bagGot.charm,
    pill: bagGot.pill,
    namedItems: namedGot,
    namedNames: Object.fromEntries(Object.keys(namedGot).map((id) => [id, NAMED_RELIC_NAMES[id] || id])),
    hurt: hurtApplied,
    wounds: woundsAdded,
    sword: swordGained,
    swordName: swordGained ? ((SWORD_BY_ID[swordGained] || {}).name || swordGained) : '',
    lamps: num(run.lamps),
    demonCleared: !!run.demonCleared,
    arrayDone: !!run.arrayDone,
    dead: life.isDead(state),
    year: num(l.year),
    lines: [],
  };

  const bits = [];
  if (yearsSpent) bits.push(`寿元 -${yearsSpent} 年`);
  if (summary.tokenCount) bits.push(`信物 +${summary.tokenCount}（${summary.tokens.join('、')}）`);
  if (summary.lostToken) bits.push(`伤重掉了一枚信物（${summary.lostToken}）`);
  if (lingshiGot) bits.push(`灵石 +${lingshiGot}`);
  if (bagGot.herb) bits.push(`药 +${bagGot.herb}`);
  if (summary.wu) bits.push(`悟 +${summary.wu}`);
  if (meritGot) bits.push(`道行 +${meritGot}`);
  if (intentGot) bits.push(`剑意 +${intentGot}`);
  if (tribGot) bits.push(`引雷 +${Math.round(tribGot * 100)}%`);
  if (swordGained) bits.push(`得剑 ${summary.swordName}`);
  if (summary.lamps) bits.push(`长明灯 ${summary.lamps}/${R.lampMax}`);
  if (summary.demonCleared) bits.push('心魔已破');
  if (summary.hurt) bits.push(`气血 -${summary.hurt}`);
  if (woundsAdded.length) bits.push(`伤：${woundsAdded.join('、')}`);
  if (fail === 'wound') bits.push('伤重被迫出山');
  if (fail === 'stamina') bits.push('气力耗尽被迫出山');

  summary.lines = [];
  summary.lines.push(`寿元 -${yearsSpent} 年`);
  if (summary.tokens.length) summary.lines.push(`信物 +${summary.tokens.length}：${summary.tokens.join('、')}`);
  if (summary.lostToken) summary.lines.push(`伤重掉了一枚信物：${summary.lostToken}`);
  if (lingshiGot) summary.lines.push(`灵石 +${lingshiGot}`);
  if (bagGot.herb) summary.lines.push(`药 +${bagGot.herb}`);
  if (summary.charm) summary.lines.push(`符 +${summary.charm}`);
  if (summary.pill) summary.lines.push(`丹 +${summary.pill}`);
  if (summary.wu) summary.lines.push(`悟 +${summary.wu}`);
  if (meritGot) summary.lines.push(`道行/名声 +${meritGot}`);
  if (intentGot) summary.lines.push(`剑意 +${intentGot}`);
  if (tribGot) summary.lines.push(`引雷 +${Math.round(tribGot * 100)}%`);
  if (swordGained) summary.lines.push(`剑冢得剑：${summary.swordName}`);
  for (const [id, n] of Object.entries(namedGot)) summary.lines.push(`旧物：${NAMED_RELIC_NAMES[id] || id} ×${n}`);
  const observeNotes = [...new Set(Array.isArray(run.observeNotes) ? run.observeNotes : [])];
  if (observeNotes.length) summary.lines.push(`观景所得：${observeNotes.join(' · ')}`);
  if (summary.lamps) summary.lines.push(`长明灯 ${summary.lamps}/${R.lampMax}`);
  if (summary.demonCleared) summary.lines.push('心魔已破');
  if (summary.hurt) summary.lines.push(`气血 -${summary.hurt}`);
  if (woundsAdded.length) summary.lines.push(`落伤：${woundsAdded.join('、')}`);
  if (fail === 'wound') summary.lines.push('伤重被迫出山');
  if (fail === 'stamina') summary.lines.push('气力耗尽被迫出山');

  s.history = [
    ...(Array.isArray(s.history) ? s.history : []),
    {
      year: num(l.year),
      tokens: summary.tokenCount,
      lost: summary.tokensLostCount,
      lamps: summary.lamps,
      years: yearsSpent,
      merit: meritGot,
      lingshi: lingshiGot,
      sword: swordGained || '',
      demon: !!run.demonCleared,
      fail: fail || '',
    },
  ].slice(-R.historyMax);

  life.log(
    state,
    fail ? 'omen' : 'deed',
    `第 ${num(l.year)} 年，你入后山秘境${fail === 'wound' ? '，伤重被人抬出山' : fail === 'stamina' ? '，气力耗尽扶着山石退出来' : tokenScenes.length >= R.needTokens ? '，三件信物齐全，见好就收' : '，见好就收'}。${bits.length ? `带回：${bits.join('，')}。` : '空着手出来，只沾了一身山雾。'}`,
  );

  run._settled = true;
  run._summary = summary;
  run.done = true;
  l.shijing.run = null;
  if (run.pending) run.pending = null;
  return summary;
}

/* 给页面/测试用的轻量状态。 */
export function exploreStatus(state) {
  const l = life.ensure(state);
  const s = l.shijing;
  return {
    runs: num(s.runs),
    cleared: num(s.cleared),
    tokens: num(s.tokens),
    tally: num(l.bag.tally),
    lamps: num(s.lamps),
    demons: num(s.demons),
    swords: num(s.swords),
    arrays: num(s.arrays),
    extras: num(s.extras),
    best: num(s.best),
    active: !!s.run,
    activeScene: s.run ? s.run.scene : null,
    lastAt: num(s.lastAt),
  };
}

/* 把 run 的当前选择摘要拼成可读文本（调试/测试用）。 */
export function choiceIds(state, run) {
  return choicesFor(state, run).filter((c) => !c.disabled).map((c) => c.id);
}
