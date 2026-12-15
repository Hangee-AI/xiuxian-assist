/**
 * 宗门大比 · 擂台运行时
 *  - 金丹之前每六年一次（周期/打断/罚灵石在 life.js，这里只管打）
 *  - 对手全是黑影：battle.newBattle({portrait:''})，但名号、修为、武器、灵根、法宝、丹药都真
 *  - 见过的宗门熟人优先上台；没见过的从 DSL_POOL 里按境界取影子
 *  - 每人一条自己的线：法宝改开局（护体/添威/一次落空），丹药在残血时咬一口
 */
import * as life from './life.js';
import * as battle from './battle.js';
import { duel } from './duel.js';
import * as craft from './craft.js';
import { PEOPLE } from './data_people.js';
import { DSL_POOL } from './data_dsl.js';

/* 确定性洗牌：同一届大比的名次不随刷新变 */
function seededShuffle(arr, seed) {
  const a = arr.slice();
  let s = (seed || 1) * 2654435761 % 4294967296;
  const rnd = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** 本届名册：2~3 场递进。筑基期打满三场，练气期两场。
 *  atYear 不给就按当前年份算；给一个年份，就用那一届的种子——
 *  这样「下一届名册」在台边提前看得到，真到了那年还是同一批人。 */
export function roster(state, atYear) {
  const l = life.ensure(state);
  // 金丹也上台：两百年到五百岁那一段原本没有大比，境界越高越没有事做
  const tier = Math.min(2, life.realmIndex(state));
  const rounds = tier >= 1 ? 3 : 2;
  const seed = (atYear || l.year) * 7 + (l.dsl.done || 0) * 13 + 1;
  const met = seededShuffle(
    Object.keys(l.met || {}).filter((id) => l.met[id] && PEOPLE[id] && PEOPLE[id].dsl && !life.isGone(l, id)),
    seed,
  );
  const pool = seededShuffle(DSL_POOL.filter((p) => p.tier === tier), seed + 1);
  const out = [];
  const takeMet = Math.min(met.length, 2);
  for (let i = 0; i < takeMet; i++) {
    const p = PEOPLE[met[i]].dsl;
    out.push({
      who: met[i], name: PEOPLE[met[i]].name, shadow: false,
      cult: p.cult, root: p.root, weapon: p.weapon, relic: p.relic || '', relicKind: p.relicKind || '', pill: p.pill || '',
    });
  }
  while (out.length < rounds && pool.length) {
    const p = pool.pop();
    out.push({
      who: p.id, name: p.name, shadow: true,
      cult: p.cult, root: p.root, weapon: p.weapon, relic: p.relic, relicKind: p.relicKind, pill: p.pill, bias: p.bias,
    });
  }
  // 由弱到强：前一场留手，后一场才认真
  out.sort((a, b) => (a.bias || 0) - (b.bias || 0));
  const base = tier >= 2 ? 0.07 : tier >= 1 ? 0.04 : 0;
  return out.slice(0, rounds).map((p, i) => ({ ...p, danger: base - 0.06 + i * 0.06 + (p.bias || 0) }));
}

/* ------------------------------ 擂台状态 ------------------------------ */
let D = null;
export const cur = () => D;
export function start(state) {
  D = { list: roster(state), round: -1, b: null, lines: [], phase: 'intro', won: 0, purse: 0 };
  return D;
}
export function reset() { D = null; }

/** 自愈：出剑面板不该在「已经结束」的状态下出现。渲染前调一次。 */
export function healPhase() {
  if (!D) return;
  if (D.phase !== 'fight') return;
  if (!D.b) { D.phase = 'intro'; return; }
  if (D.b.over) D.phase = D.round + 1 >= D.list.length ? 'done' : 'rest';
}

function foeName(p) { return p.shadow === false ? p.name : `黑影 · ${p.name}`; }

/** 上一场：开场（法宝生效）。 */
export function beginRound(state) {
  if (!D || D.round + 1 >= D.list.length) { D && (D.phase = 'done'); return; }
  D.round += 1;
  const p = D.list[D.round];
  const b = battle.newBattle({ name: foeName(p), portrait: '', danger: p.danger });
  b.relicMiss = p.relicKind === 'miss';
  if (p.relicKind === 'guard') b.guard = 18;
  if (p.relicKind === 'atk') { b.foe += 5; b.enemyAtk = b.foe; }
  D.b = b;
  D.phase = 'fight';
  D.lines.push(`${foeName(p)}上了台。${p.cult}，${p.root}，手里是${p.weapon}。`);
  if (p.relic) D.lines.push(p.relicKind === 'guard' ? `${p.relic}在他身上罩出一层暗光。` : p.relicKind === 'atk' ? `${p.relic}出鞘，比人先动了半寸。` : `他袖里那件${p.relic}你没见过第二次。`);
  return D;
}

/** 玩家一招：出手 → 对面回手 → 丹药判定。返回 {texts, dead} */
export function act(state, kind) {
  const out = { texts: [], dead: false };
  if (!D || !D.b || D.b.over) return out;
  const b = D.b;
  const r = battle.act(state, b, kind);
  out.texts.push(r.text);
  if (!b.over) {
    // 迷踪一般：miss 法宝让他第一回合必定落空一次
    if (b.relicMiss && b.turn === 1) { b.enemyMiss = true; b.relicMiss = false; }
    const e = battle.enemyTurn(state, b);
    out.texts.push(e.text);
    out.dead = !!e.dead;
    if (!b.over && b.enemyHp > 0 && b.enemyHp <= b.enemyMax * 0.3) {
      const p = D.list[D.round];
      if (p.pill && !b.pillUsed) {
        b.pillUsed = true;
        b.enemyHp = Math.min(b.enemyMax, b.enemyHp + Math.round(b.enemyMax * 0.25));
        out.texts.push(`${foeName(p)}退开半步，咬了一枚${p.pill}。黑影的颜色沉了下去。`);
      }
    }
  }
  D.lines.push(...out.texts);
  const tail = settleOver(state);
  D.lines.push(...tail);
  if (D.lines.length > 40) D.lines.splice(0, D.lines.length - 40);
  return out;
}

/**
 * 一场打完后的收尾：彩头、材料、道行、记档。
 * act()（文字回合）与 fight()（斗法浮层）共用这一段，免得两边各写一份对不上。
 */
function settleOver(state) {
  const texts = [];
  if (!D || !D.b) return texts;
  const b = D.b;
  if (b.over === 'win') {
    try {
      const p = D.list[D.round];
      const gain = 6 + D.round * 4;
      life.addLingshi(state, gain);
      D.won += 1;
      D.purse += gain;
      texts.push(`${foeName(p)}散了。台下的名册上，你的名字往前挪了一格。得灵石 ${gain} 枚。`);
      // 执事顺手丢给你一味料：优先给方子上正缺的那味——上擂台也是采药的地方
      // 金丹一档打个折：金丹修士自己会采，执事房不必再补贴。
      const lack = craft.neededMats(state);
      if (lack.length && (String(p.cult || '').includes('金丹') ? Math.random() < 0.5 : true)) {
        const id = lack[Math.floor(Math.random() * lack.length)];
        craft.addMat(state, id, 1);
        texts.push(`执事丢给你一味${(craft.MAT[id] || {}).name || id}：「擂台上的，比山上的干净。」`);
      }
      if (p.who && PEOPLE[p.who]) life.addFavor(state, p.who, 1); // 并肩过一场，也算说过话
      if (D.round + 1 >= D.list.length) {
        D.phase = 'done';
        const dao = 6 + D.won * 2;
        life.gainMerit(state, dao);
        // 名次是有重量的东西：全连胜和险胜，说出来该是两句话
        texts.push(D.won >= D.list.length
          ? '名册上你的名字被朱笔圈了一圈。台下没人叫好，也没人走。'
          : '你把最后一场打完了。名册上你的名字停在第二行，圈了个半圈。');
        life.log(state, 'deed', `第 ${life.ensure(state).year} 年，宗门大比，你连胜 ${D.won} 场，收了 ${D.purse} 枚灵石彩头。道行 +${dao}。`);
        life.dslFinish(state, D.won, D.list.length);
      } else {
        D.phase = 'rest';
      }
    } finally {
      // 无论彩头/材料发放是否出岔子，都不能把玩家锁在出剑面板上
      if (D.phase === 'fight') D.phase = D.round + 1 >= D.list.length ? 'done' : 'rest';
    }
  } else if (b.over === 'lose' || b.over === 'flee') {
    D.phase = 'done';
    // 输了也要有个交代：名次、榜上的位置、下台时台下人的眼睛
    const round = D.round + 1;
    texts.push(b.over === 'flee'
      ? '你退了半步，自己走下了台。执事在名册上记了一笔，没有抬头。'
      : round <= 1
        ? '第一场就停下了。台下没人说话，也没人走。'
        : `你停在第 ${round} 场。名册上你的名字被划了一道，划得不重。`);
    life.log(state, 'deed', `第 ${life.ensure(state).year} 年，宗门大比，你停在了第 ${round} 场。彩头 ${D.purse} 枚灵石。`);
    life.dslFinish(state, D.won, D.list.length);
  }
  return texts;
}

/**
 * 用斗法浮层打这一场（和路上决斗同一套操作）。
 * 打完把结果折算成 b.over，再走 settleOver，所以彩头/道行/记档与文字回合完全一致。
 * @returns {Promise<{res:'win'|'lose'|'flee', texts:string[]}|null>}
 */
export async function fight(state) {
  if (!D || !D.b || D.b.over) return null;
  const b = D.b;
  const p = D.list[D.round];
  const res = await duel({
    state,
    mySub: p.cult || '',
    foe: {
      name: `${foeName(p)}`,
      sub: `${p.cult} · ${p.root} · ${p.weapon}`,
      hp: Math.max(1, Math.round(b.enemyHp)),
      atk: Math.max(1, Math.round(b.enemyAtk || b.foe || 6)),
      // 文字回合里法宝给的护体 / 必闪 / 削攻，浮层里也得跟着走，
      // 否则同一件法宝点「出手」和点「上台·拔剑」是两种效果。
      guard: Math.max(0, Math.round(b.guard || 0)),
      relicMiss: !!b.relicMiss,
      atkDown: Math.max(0, Math.round(b.enemyAtkDown || 0)),
      myAtkBonus: Math.max(0, Math.round(b.atkBonus || 0)),
      kind: 'peer',
    },
  });
  if (res === 'win') {
    b.over = 'win';
    b.enemyHp = 0;
    D.lines.push(`你把它按在台上。${foeName(p)}的影子散了。`);
  } else if (res === 'flee') {
    b.over = 'flee';
    D.lines.push('你退了半步，没有接着打。');
  } else {
    b.over = 'lose';
    D.lines.push('你力竭跪在台上。');
  }
  const texts = settleOver(state);
  D.lines.push(...texts);
  if (D.lines.length > 40) D.lines.splice(0, D.lines.length - 40);
  return { res, texts };
}

/** 认输下台：这一场算输。 */
export function yield_(state) {
  if (!D || !D.b || D.b.over) return;
  D.b.over = 'lose';
  D.phase = 'done';
  life.log(state, 'deed', `第 ${life.ensure(state).year} 年，宗门大比，你在第 ${D.round + 1} 场认了输。彩头 ${D.purse} 枚灵石。`);
  life.dslFinish(state, D.won, D.list.length);
}

/** 中途下台：打过几场算几场，结清到期。 */
export function retire(state) {
  if (!D) return;
  if (D.phase === 'rest' || D.phase === 'intro') {
    life.log(state, 'deed', `第 ${life.ensure(state).year} 年，宗门大比，你打了 ${D.won} 场就下了台。彩头 ${D.purse} 枚灵石。`);
    life.dslFinish(state, D.won, D.list.length);
  }
  D = null;
}

/** 收场：清擂台状态（到期已在 done 时结清）。面板「下台」按钮调用。 */
export function finish() {
  D = null;
}
