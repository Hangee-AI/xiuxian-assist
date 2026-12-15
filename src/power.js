/**
 * 战力：一个数，代表「这一世练成了多少」。
 *  - 口径照 docs/23：道行 ×0.6 + 灵根品阶加成 ×0.25 + 剑/法器 ×0.15
 *  - 气血不进这个式子——血是「还能不能打」的门槛，不是战力分母；写成分子，玩家就会为了堆血把寿元耗光
 *  - 这里只算数，一个字都不写存档：扣血由调用方走 vitals.hurt(state, dmg, reason)，
 *    死了由调用方走 life.isDead(state) 那一套结算，别再开第二条死亡流程。
 */
import { ensure } from './life.js';
import { WEAPON_VALUE, basePowerOf, trialBonusOfLife } from './power_wire.js';

/** 兵刃折成战力。无锋最重——钝的东西不吃刃口，吃的是力气 */
export function weaponValue(state) {
  const id = ensure(state).bag.sword;
  return WEAPON_VALUE[id || 'none'] ?? (id ? 24 : 0);
}

/** 我的战力：这一世练成的底子 + 后山四处试炼留下的印记。
 *  后半截加在乘法外面——试炼是"额外练出来的手上功夫"，不随神功倍率放大，
 *  否则一件残章就能把后山刷成战力永动机。 */
export function powerOf(state) {
  const l = ensure(state);
  return basePowerOf(state) + trialBonusOfLife(l);
}

/** 对面有多硬。
 *  妖兽在 pano.js 里只有一个 danger（−0.14~0.16）维度，先折成 18~36；
 *  depth 是「你往山里走了多远」——同一头骨鹿，六十岁那年碰见不该比十六岁那年好欺负。 */
export function foePower(foe, depth = 0) {
  return Math.round(24 + (foe && foe.danger ? foe.danger * 60 : 0) + depth * 8);
}

/** 它的血（绝对值，跟你的血条无关——是它自己的命）。
 *  定标：战力相当时一场打三四个回合，配 boutHurt 正好「一场掉三分之一条」，两场摸到 35% 那道门。 */
export function foeHpOf(foe) {
  return Math.round(20 + foe * 2);
}

/** 打赢的概率：差 30 点战力就是三七开，差 60 点基本没戏；上限 0.95，别写成必赢 */
export function winChance(my, foe) {
  return Math.max(0.05, Math.min(0.95, 0.5 + (my - foe) / 60));
}

/** 这一撞要从你身上拿掉多少气血（绝对值，直接丢给 vitals.hurt(state, dmg, reason)）。
 *  大头看对面多硬，小头看你多虚，再扣掉你比它强出来的那部分——
 *  写成纯比例的话，血厚就等于按比例挨打，品阶那几格气血就白给了；
 *  写成纯固定值的话，结丹之后就没有东西打得动你。
 *  定标（模拟器扫出来的，不是手感）：一场掉半条多一点 → 一世里 28% 会残血、1.8% 打空、
 *  1.7% 打败，三途通过率掉 1~1.5pp：疼，但不砸平衡。
 *  血厚一档就少挨一档：同样一场，天灵根（166）掉四成，下品（100）掉五成——品阶从此在血条上看得见。 */
export function boutHurt(my, foe, hpMaxValue) {
  return Math.max(3, Math.min(Math.round(hpMaxValue * 0.3), Math.round(foe * 0.25 + hpMaxValue * 0.05 - (my - foe) * 0.06)));
}

/** 斗法给血条换算用的「我的攻击」：战力高了，一剑才真的更重 */
export function swing(my) {
  return Math.max(3, Math.round(6 + my * 0.22));
}

/** 面板/文案用词，不报数：战力差说成人话 */
export function powerWord(my, foe) {
  const d = my - foe;
  if (d >= 40) return '压得住它';
  if (d >= 15) return '占些上风';
  if (d > -15) return '五五之数';
  if (d > -40) return '要吃亏';
  return '讨不了好';
}
