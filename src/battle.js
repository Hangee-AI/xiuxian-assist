/**
 * 斗法：回合制小战斗（鬼谷八荒那种"你一下我一下"）
 *  - 三样东西决定你能做什么：学过的技艺（dan 炼丹 / fu 制符 / zhen 布阵）、身上的符与丹、手里的剑
 *  - 只读写 life 的既有字段：hp 走 vitals，符/丹走 bag，剑走 bag.sword
 *  - 攻防一律走 src/power.js 的战力口径：打得出多少、挨得下多少，都由「道行 + 灵根 + 兵器」推出来
 */
import * as vitals from './vitals.js';
import {
  ensure as lifeEnsure, takeItem, addItem, log as lifeLog, spend as lifeSpend, isDead as lifeIsDead,
  partyOf as lifePartyOf, personDefOf as lifePersonDefOf, addFavor as lifeAddFavor,
  partyMood as lifePartyMood, easePair as lifeEasePair,
} from './life.js';
import { hasPath } from './craft.js';
import { powerOf, foePower, foeHpOf, swing, boutHurt } from './power.js';
import { CRIT_RATE, CRIT_MULT, rollCrit, absorbGuard } from './combat-rules.js';
import { ensureItems, count as itemCount, take as itemTake, BY_ID } from './items.js';

/** 我的攻击：就是战力换算出来的那一下 */
export function playerAtk(state) {
  return swing(powerOf(state));
}


/* ---------------- 斗法里这些丹符各自打多少 ----------------
 * dmg 直接伤害 / heal 回气血 / atk 本场攻击加成 / def 本场减伤（每次挨打少掉这么多）
 * 没写在这张表里的，按 eff 兜底推一个数（见 combatEff）。
 */
export const COMBAT_ITEM = {
  // 丹
  p_huiqi: { heal: 14, note: '回气丹：回气血 14' },
  p_quhan: { heal: 8, atk: 1, note: '祛寒丹：回 8，攻 +1' },
  p_pozhang: { atk: 4, note: '破障丹：本场攻击 +4' },
  p_xisui: { heal: 26, atk: 2, note: '洗髓丹：回 26，攻 +2' },
  p_guyuan: { guard: 20, note: '固元丹：护体 20（挡满 20 点伤害为止）' },
  p_ranxue: { atk: 3, guard: 10, note: '燃血丹：攻 +3、护体 10' },
  p_pojing: { heal: 40, note: '破境丹：回气血 40' },
  // 第二批符
  t_yindun: { escape: true, note: '隐遁符：这一下必定脱身' },
  t_yinshou: { dmg: 14, guard: 18, note: '引兽符：招来的兽替你挡 18，撕它 14' },
  t_pojia: { dmg: 12, atk: 5, note: '破甲符：拆开护甲，本场攻击 +5' },
  t_jinzhong: { guard: 42, note: '金钟符：护体 42' },
  // 第二批阵
  a_juling: { heal: 12, guard: 12, note: '聚灵阵：回 12、护体 12' },
  a_mizong: { enemyMiss: true, note: '迷踪阵：它下一次必定落空' },
  a_fengling: { atkDown: 3, note: '封灵阵：本场它攻击 −3' },
  a_huchen: { guard: 46, note: '护尘阵：护体 46' },
  // 符
  t_chiyan: { dmg: 22, note: '赤炎符：灼伤 22' },
  t_zhenhun: { dmg: 14, guard: 10, note: '镇魂符：伤 14、护体 10' },
  t_tishen: { guard: 30, note: '替身符：护体 30（一次性的替身）' },
  t_zhenshan: { dmg: 18, note: '镇山符：砸出 18' },
  t_pingan: { heal: 18, note: '平安符：回气血 18' },
  t_quhan: { heal: 10, atk: 1, note: '祛寒符：回 10、攻 +1' },
  // 阵
  a_yinlei: { dmg: 30, note: '引雷阵：雷落 30' },
  a_dingjiao: { dmg: 10, guard: 15, note: '定脚阵：伤 10、护体 15' },
  a_zhenxin: { heal: 20, guard: 10, note: '镇心阵：回 20、护体 10' },
  a_fengmen: { guard: 35, note: '封门阵：护体 35' },
  x_xuezhen: { dmg: 26, atk: 2, note: '血阵（邪）：伤 26、攻 +2' },
  // 老存档里的无名物
  charm: { dmg: 12, note: '无名符：伤 12' },
  pill: { heal: 12, note: '无名丹：回气血 12' },
};

/** 兜底：按 eff 推一个战斗数值 */
function combatEff(it) {
  const hit = COMBAT_ITEM[it.id];
  if (hit) return hit;
  const e = it.eff || {};
  const t = it.tier || 1;
  if (e.guard) return { guard: 10 * e.guard, note: `${it.name}：护体 ${10 * e.guard}` };
  if (e.merit) return { dmg: 8 + t * 5, note: `${it.name}：伤 ${8 + t * 5}` };
  if (e.span) return { heal: 6 * t, note: `${it.name}：回气血 ${6 * t}` };
  return null;
}

/** 袋子里这一战能掏出来的东西 */
export function battleItems(state) {
  const l = ensureItems(state);
  // 两本账都得翻：有名字的丹符记在 items，捡来的、别人给的旧物记在 bag。
  // 以前只翻 items，bag 里的无名符就在囊里看得见、战斗栏里掏不出。
  const ids = new Set([...Object.keys(l.items || {}), ...Object.keys(l.bag || {}), 'charm', 'pill']);
  const out = [];
  for (const id of ids) {
    const n = itemCount(state, id);
    if (!n) continue;
    const it = BY_ID[id] || { id, name: id, tier: 1 };
    const c = combatEff(it);
    if (!c) continue;
    const kind = it.kind || (id === 'charm' || id === 'pill' ? id : 'charm');
    out.push({ id, name: it.name || id, n, kind, ...c });
  }
  // 排在前面的是"这一下最实在"的：伤害、回血之外，护体也算分量，否则金钟符会沉在最后一排
  const weight = (x) => (x.dmg || 0) + (x.heal || 0) + (x.guard || 0) * 0.5;
  out.sort((a, b) => weight(b) - weight(a));
  return out;
}

/** 用掉一件：返回 {text, dmg, heal, atk, def} */
export function useBattleItem(state, b, id) {
  const out = { text: '', dmg: 0, heal: 0 };
  const it = BY_ID[id];
  const c = it ? combatEff(it) : null;
  if (!it || !c) {
    out.text = '这东西在这一战里派不上用场。';
    return out;
  }
  if (itemCount(state, id) <= 0) {
    out.text = `袋里没有${it.name || '这东西'}了。`;
    return out;
  }
  // 只回血的东西，气血满着时掏出来就白扔一张：先不扣，让它留在袋里
  const pureHeal = c.heal && !c.dmg && !c.guard && !c.atk && !c.escape && !c.enemyMiss && !c.atkDown;
  if (pureHeal && vitals.hpOf(state) >= vitals.hpMax(state)) {
    out.text = `${it.name}此时用不上——气血没缺。`;
    return out;
  }
  itemTake(state, id, 1);
  if (c.escape) {
    b.over = 'flee';
    out.text = `${it.text || ''}　你从它眼皮底下挪开了。`;
    return out;
  }
  b.atkBonus = (b.atkBonus || 0) + (c.atk || 0);
  b.guard = (b.guard || 0) + (c.guard || 0);
  if (c.enemyMiss) b.enemyMiss = true;
  if (c.atkDown) b.enemyAtkDown = (b.enemyAtkDown || 0) + c.atkDown;
  if (c.heal) out.heal = vitals.heal(state, c.heal);
  if (c.dmg) {
    const dmg = Math.max(1, Math.round(c.dmg * (0.9 + Math.random() * 0.25)));
    b.enemyHp = Math.max(b.noEdge ? 1 : 0, b.enemyHp - dmg);
    out.dmg = dmg;
    out.text = `${it.text || ''}`;
  } else {
    out.text = `${it.text || ''}`;
  }
  // 掏出去的东西到底换来了什么：件数、护体余量、加了多少攻，都只在这一句里说一次，
  // 不说就得让人自己去猜那一张符是不是白烧了。已经打死就不再报身后的护体余量。
  const seen = [];
  if (out.dmg) seen.push(`伤 ${out.dmg}`);
  if (out.heal) seen.push(`气血 +${out.heal}`);
  if (b.enemyHp > 0) {
    if (b.guard) seen.push(`护体 ${b.guard}`);
    if (b.atkBonus) seen.push(`攻累计 +${b.atkBonus}`);
    if (b.enemyAtkDown) seen.push(`它攻 −${b.enemyAtkDown}`);
    if (b.enemyMiss) seen.push('它下一击落空');
  }
  if (seen.length) out.text += `（${seen.join(' · ')}）`;
  if (b.enemyHp <= 0) {
    b.over = 'win';
    out.text += '　它倒了。';
  } else if (b.noEdge && b.enemyHp <= 1) {
    // 无锋剑那一世：符火烧到它只剩一分，也是打退、不是杀死——和 act() 同一句收场
    b.over = 'win';
    out.text += '　它爬起来，跑了。';
  }
  return out;
}

export function newBattle(opts) {
  const { name, hp, atk, portrait = '', plate = false, danger = 0, depth = 0 } = opts;
  // 敌人不再是一组写死的数：danger 折成战力，战力再折成它的血和伤害。
  // 只有 pano 那类没带 danger 的调用方才回退到 hp/atk。
  const foe = Number.isFinite(danger) ? foePower({ danger }, depth) : Math.max(6, Math.round((atk || 8) * 1.6));
  const foeHp = Number.isFinite(danger) ? foeHpOf(foe) : Math.max(12, Math.round(hp || 30));
  return {
    name,
    portrait,
    plate,
    seed: Math.floor(Math.random() * 7), // 一场之内定下来的口味：同一头兽每次撞你的说法不重样，也不会在同一场里翻来覆去
    enemyHp: foeHp,
    enemyMax: foeHp,
    foe, // 它的战力：算伤害用，踏阵削的也是这个
    enemyAtk: foe,
    danger,
    turn: 0,
    log: [],
    over: null, // 'win' | 'lose' | 'flee'
  };
}

/* 剑三式：pano.js 用 b.turn % 3 取 arena 的 melee / melee2 / melee3 三个动作，
   文案按同一个下标走，看到的那一剑和读到的那一句才是同一件事。 */
const SWORD_STANCE = [
  (n) => `你横剑扫过去，划开它肋侧一道口子。（${n}）`,
  (n) => `斜劈的一剑砍在它肩背之间，震得你虎口发麻。（${n}）`,
  (n) => `抢半步突刺，剑尖进去半尺，抽出时带出一线血。（${n}）`,
];

/** 玩家动作：返回 {text, dmg, heal} */
export function act(state, b, kind) {
  const out = { text: '', dmg: 0, heal: 0 };
  if (b.over) return out;
  const my = powerOf(state);
  const sw = swing(my);

  if (kind === 'sword') {
    const crit = rollCrit(CRIT_RATE);
    const swB = sw + (b.atkBonus || 0);
    const base = Math.max(1, Math.round(swB * (0.85 + Math.random() * 0.35)));
    const dmg = crit ? Math.round(base * CRIT_MULT) : base;
    b.enemyHp = Math.max(b.noEdge ? 1 : 0, b.enemyHp - dmg);
    out.dmg = dmg;
    out.crit = crit;
    out.text = crit ? `一剑斩在它颈侧，血溅了你半身。（暴击 ${dmg}）` : SWORD_STANCE[b.turn % 3](dmg);
  } else if (kind === 'fu') {
    if (!itemCount(state, 'charm')) {
      out.text = '袋里的符用完了。';
      return out;
    }
    itemTake(state, 'charm', 1);
    // 符是一张一张攒出来的，烧掉的那一下理当比一剑重
    const dmg = Math.round((sw + (b.atkBonus || 0)) * 1.5 + 10 + Math.random() * 8);
    b.enemyHp = Math.max(b.noEdge ? 1 : 0, b.enemyHp - dmg);
    out.dmg = dmg;
    out.text = `你抖开一张符，贴在它身上。符纸烧尽，它退了半步。（${dmg}）`;
  } else if (kind === 'herb') {
    if (!itemCount(state, 'herb')) {
      out.text = '没有药了。';
      return out;
    }
    if (vitals.hpOf(state) >= vitals.hpMax(state)) {
      out.text = '气血没缺，生药先留着。';
      return out;
    }
    itemTake(state, 'herb', 1);
    const healed = vitals.heal(state, 8);
    out.heal = healed;
    out.text = healed ? `你咬了两口生药，苦得舌根发麻。（气血 +${healed}）` : '药嚼碎了，可你已经不需要它。';
  } else if (kind === 'dan') {
    if (!itemCount(state, 'pill')) {
      out.text = '没有丹了。';
      return out;
    }
    if (vitals.hpOf(state) >= vitals.hpMax(state)) {
      out.text = '气血没缺，这颗丹先留着。';
      return out;
    }
    itemTake(state, 'pill', 1);
    const healed = vitals.heal(state, Math.max(18, Math.round(vitals.hpMax(state) * 0.2)));
    out.heal = healed;
    out.text = healed ? `你咬碎一颗丹，血气翻上来。（气血 +${healed}）` : '丹吞下去了，可你已经不需要它。';
  } else if (kind === 'art') {
    // 神通：学过哪一途，就用哪一途的打法
    const arts = [];
    if (hasPath(state, 'fu')) arts.push('fu');
    if (hasPath(state, 'zhen')) arts.push('zhen');
    if (hasPath(state, 'dan')) arts.push('dan');
    if (!arts.length) {
      out.text = '你还没有学过任何一门手段。';
      return out;
    }
    const pick = arts[b.turn % arts.length];
    if (pick === 'fu') {
      const dmg = Math.round((sw + (b.atkBonus || 0)) * 1.25 + my * 0.1);
      b.enemyHp = Math.max(b.noEdge ? 1 : 0, b.enemyHp - dmg);
      out.dmg = dmg;
      out.text = `你以指点空，画了一道虚符。符成即燃，火舌卷过去。（${dmg}）`;
    } else if (pick === 'zhen') {
      b.foe = Math.max(6, b.foe - 5);
      b.enemyAtk = b.foe;
      out.text = '你退半步，脚下一踏，阵纹从鞋底铺开。它的动作慢了下来。（它战力 −5）';
    } else {
      // 炼丹 → 以丹气护身，回血并加一点伤害
      const healed = vitals.heal(state, Math.max(10, Math.round(vitals.hpMax(state) * 0.1)));
      const dmg = Math.max(2, Math.round(sw * 0.45 + (b.atkBonus || 0)));
      b.enemyHp = Math.max(b.noEdge ? 1 : 0, b.enemyHp - dmg);
      out.heal = healed;
      out.dmg = dmg;
      out.text = `丹气从掌心散出去，含着一点药力。（气血 +${healed}，敌 ${dmg}）`;
    }
  } else if (kind === 'flee') {
    const p = Math.max(0.15, 0.55 - b.danger * 0.5);
    if (Math.random() < p) {
      b.over = 'flee';
      out.text = '你退进雾里。它没有追。';
      return out;
    }
    out.text = '你转身想走，它比你快。';
  }

  if (b.enemyHp <= 0) {
    b.over = 'win';
    out.text += '　它倒了。';
    return out;
  }
  if (b.noEdge && b.enemyHp <= 1) {
    b.over = 'win';
    out.text += '　它爬起来，跑了。';
    return out;
  }
  return out;
}

/* 它怎么打你：水里的、有毒的、驮碑的、成骨的、雾里的，路数不该是同一句。
   另立一类 human——大比台上的是人影，不能拿「用角挑你」去写一个人。
   注意：pano.js 靠「护体」「扑了个空」这两个词来决定播格挡还是闪避特效，那两处措辞别改。 */
const FOE_HIT = {
  water: [
    '它从水里翻身撞上来，湿冷顺着骨头往里钻',
    '它一尾扫在你小腿上，你半个身子跌进潭水',
    '它张口咬住你的剑，水花溅了满脸',
  ],
  poison: [
    '它背上脓包一鼓，一团紫雾喷到你脸上',
    '它舌头一弹，粘物擦过你手臂，皮肉当场就木了',
    '它逼得你后退，腥甜的气味糊住满口',
  ],
  heavy: [
    '它压过来，像一堵会动的墙',
    '它一脚踏下，石阶裂了，你被震得耳中发鸣',
    '它拿肩撞你，你把剑横在小臂上才没飞出去',
  ],
  bone: [
    '它低头用角挑你，铃铛还是不响',
    '它四蹄一错，角从你肋下擦过去',
    '它转身再撞，骨头碰着骨头，响得很',
  ],
  mist: [
    '雾先动了，然后才是它',
    '它从你背后的雾里伸出来，先凉的是后颈',
    '影子长了一寸，那一寸正好落在你身上',
  ],
  beast: [
    '它扑上来，你举剑去挡',
    '它绕半步再撞，撞在你小臂上',
    '它直挺挺压过来，你退了两大步',
    '它爪子擦过腰侧，衣角留在了它手里',
  ],
  human: [
    '他剑走得快，你只看见袖口一动',
    '他一掌拍在你护腕上，虎口一热',
    '他抢了半步，肘尖撞进你肋下',
    '他指尖在你肩上一搭，半边身子跟着发麻',
  ],
};
function foeHitLine(b) {
  const kind = b.kind || (b.beast && b.beast.kind);
  const pool = FOE_HIT[kind] || (b.beast ? FOE_HIT.beast : FOE_HIT.human);
  // 按「这是第几下身」取句，不是按回合数：中间插一句格挡或落空之后，
  // 按回合数取会隔出三回合的整距，那一句就和上一句原样重复了。
  const i = ((b.seed || 0) + (b.hitN || 0)) % pool.length;
  b.hitN = (b.hitN || 0) + 1;
  return pool[i];
}

/** 敌人回合：返回 {text, dmg, dead} */
export function enemyTurn(state, b) {
  const out = { text: '', dmg: 0, dead: false };
  if (b.over) return out;
  b.turn += 1;
  const my = powerOf(state);
  const hpm = vitals.hpMax(state);
  if (b.enemyMiss) {
    b.enemyMiss = false;
    out.text = '它在阵里绕了一圈，扑了个空。';
    return out;
  }
  const hits = b.turn % 3 === 0 ? 2 : 1; // 每三回合一次连击
  const foeDown = Math.max(1, b.foe - (b.enemyAtkDown || 0));
  let total = 0;
  for (let i = 0; i < hits; i += 1) {
    total += boutHurt(my, foeDown, hpm) * (0.8 + Math.random() * 0.4);
  }
  let reduced = Math.max(1, Math.round(total));
  const grd = absorbGuard(b.guard || 0, reduced);
  const absorbed = grd.absorb;
  b.guard = grd.guard;
  reduced = grd.left;
  if (reduced <= 0) {
    out.text = `护体替你挡住了这一下。（护体 −${absorbed}，剩 ${b.guard}）`;
    if (b.guard <= 0) out.text += '　护体散了。';
    return out;
  }
  const res = vitals.hurt(state, reduced, `斗${b.name}`);
  out.dmg = res.dmg;
  out.dead = res.dead;
  const shield = absorbed ? `护体挡住 ${absorbed}，` : '';
  // 连击的尾巴不能带人称：human 那一池是「他」，接「它」就变成两个人打你一个人
  const hit = foeHitLine(b);
  out.text = hits > 1
    ? `${shield}${hit}，第二下紧跟着到。（气血 −${res.dmg}）`
    : `${shield}${hit}。（气血 −${res.dmg}）`;
  if (res.dead) {
    b.over = 'lose';
    out.text += '　视线黑了下去。';
  }
  return out;
}

/* 妖兽身上能取的东西：水属的多血、甲厚的多骨、雾里的多皮（没有明显属性的就血皮各半） */
const LOOT_BY_KIND = { water: 'blood', poison: 'blood', heavy: 'bone', bone: 'bone', mist: 'hide' };
/* BEASTS 里有一半没标属性。只按属性给料的话，这五头就永远掷血皮的对半，
   而布阵要用的兽骨只能从那几头身上找——所以按名分再补一张表：獠有牙、魈有骨、虎狐有皮、鸦有血。 */
const LOOT_BY_BEAST = {
  beast_01: 'bone', // 青面獠：獠牙
  beast_03: 'bone', // 独眼魈
  beast_04: 'hide', // 白额虎
  beast_07: 'hide', // 莲尾狐
  beast_09: 'blood', // 血鸦
};
const LOOT_META = {
  blood: { name: '兽血', verb: '取了' },
  hide: { name: '兽皮', verb: '剥下' },
  bone: { name: '兽骨', verb: '收了' },
};
function lootOf(b) {
  const beast = (b && b.beast) || {};
  const primary = LOOT_BY_KIND[beast.kind] || LOOT_BY_BEAST[beast.key] || (Math.random() < 0.5 ? 'blood' : 'hide');
  const drops = [{ id: primary, n: 1, ...LOOT_META[primary] }];
  // 凶一点的兽身上不止一件
  if (Math.random() < 0.45) {
    const rest = ['blood', 'hide', 'bone'].filter((k) => k !== primary);
    const extra = rest[Math.floor(Math.random() * rest.length)];
    drops.push({ id: extra, n: 1, ...LOOT_META[extra] });
  }
  if ((b.danger || 0) >= 0.06 && Math.random() < 0.35) drops[0].n += 1;
  return drops;
}

/** 战后结算：胜利拿妖兽材料，失败折寿。
 *  血打空 ≠ 身死：这里只折寿，真死了由 life.isDead() 那一套收场，不另开一条死亡流程。 */
export function settle(state, b) {
  const l = lifeEnsure(state);
  const lines = [];
  const mates = lifePartyOf(state);
  const lead = mates.length ? lifePersonDefOf(state, mates[0]) : null;
  const combat = (lead && lead.combat) || {};
  const mood = lifePartyMood(state);
  const inStep = (mood.gain || 1) >= 1; // 合得来才叫并肩；别扭只是刚好走在同一条路上
  if (b.over === 'win') {
    if (b.noEdge) {
      l.wu = (l.wu || 0) + 1;
      lines.push('你终究没取它的东西（无锋不染血，兽皮也割不下）');
      lines.push('悟 +1');
      lifeLog(state, 'deed', `你用一把没有刃口的剑打退了一头${b.name}，然后放它走了。`);
      return lines;
    }
    // 妖兽的血、皮、骨各有各的去处：制符要血与皮，布阵要骨。
    // 以前一年到头只掉一件，打十头兽也凑不齐两张符；现在按兽的种类给主材，再按危险度补量。
    const drops = lootOf(b);
    // 有人并肩：合得来才多剥下一件；合不来，各打各的
    if (mates.length) {
      lines.push(mood.lines.battle || combat.atk || `${lead.name}搭了把手`);
      if (inStep) {
        const first = drops[0];
        drops.push({ id: first.id, n: 1, ...LOOT_META[first.id] });
      } else {
        lines.push('两个人各收各的剑，没顾上多剥一件。');
      }
    }
    for (const d of drops) {
      addItem(state, d.id, d.n);
      lines.push(`${d.verb}${d.name} ×${d.n}`);
    }
    l.wu = (l.wu || 0) + 1;
    lines.push('悟 +1');
    if (mates.length) {
      for (const id of mates) lifeAddFavor(state, id, mood.tone === 'warm' ? 6 : 4);
      lines.push(combat.win || `${lead.name}收了手：「走吧。」`);
    }
    // 别扭的两人一起赢过两场，也就没什么好计较的了
    if (mates.length >= 2 && mood.tone === 'awkward') {
      const e = lifeEasePair(state, mates[0], mates[1], 1);
      if (e.line) lines.push(e.line);
    }
    lifeLog(state, 'deed', `你在雾里斗倒了一头${b.name}。${drops.map((d) => `${d.name}×${d.n}`).join('、')}。${mates.length ? `（${mates.map((id) => lifePersonDefOf(state, id).name).join('、')}同行）` : ''}`);
  } else if (b.over === 'lose') {
    // 合不来的人，互相补位慢半拍：照样有人挡，只是多折一年
    const cut = Math.max(1, 3 - mates.length + (mood.tone === 'awkward' ? 1 : 0));
    lifeSpend(state, cut);
    lines.push(`折寿 ${cut} 年`);
    if (mates.length) lines.push(combat.cover || `${lead.name}替你挡了一下`);
    if (lifeIsDead(state)) {
      lines.push('你没有再站起来');
      lifeLog(state, 'omen', `你被一头${b.name}打倒在雾里，这一次没能爬起来。`);
    } else {
      lifeLog(state, 'omen', `你被一头${b.name}打倒，在雾里躺了很久才爬起来。`);
    }
  } else {
    // 逃不是白逃的：认输最狼狈（折寿 + 丢材料），遁走成功也得留点买路的东西
    const DROP_NAME = { blood: '兽血', hide: '兽皮', bone: '兽骨' };
    const pool = ['blood', 'hide', 'bone'].filter((id) => (l.bag[id] || 0) > 0);
    const guarded = mates.length > 0 && inStep;
    const drop = guarded || !pool.length ? null : pool[Math.floor(Math.random() * pool.length)];
    if (mates.length) lines.push(guarded ? (combat.cover || `${lead.name}断后，你才走脱`) : '各有各的退路，谁也没顾上替谁断后。');
    if (b.surrender) {
      lifeSpend(state, 2);
      lines.push('折寿 2 年');
      if (drop) {
        takeItem(state, drop, 1);
        lines.push(`丢下${DROP_NAME[drop]} ×1`);
      }
      lifeLog(state, 'omen', `你向一头${b.name}认输，丢下东西才走脱。`);
    } else if (drop) {
      takeItem(state, drop, 1);
      lines.push(`跑得急，掉了${DROP_NAME[drop]} ×1`);
      lifeLog(state, 'deed', `你从一头${b.name}手底下退了出来，跑得急，掉了东西。`);
    } else {
      lifeSpend(state, 1);
      lines.push('折寿 1 年');
      lifeLog(state, 'deed', `你从一头${b.name}手底下退了出来，狼狈得很。`);
    }
  }
  return lines;
}

export function skillList(state) {
  const out = [];
  if (hasPath(state, 'dan')) out.push({ id: 'dan', name: '丹气', desc: '回一点血，顺手伤它' });
  if (hasPath(state, 'fu')) out.push({ id: 'fu', name: '虚符', desc: '画符成火，伤害最高' });
  if (hasPath(state, 'zhen')) out.push({ id: 'zhen', name: '踏阵', desc: '削弱它的攻击' });
  return out;
}
