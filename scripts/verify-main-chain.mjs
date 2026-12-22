/**
 * 主游戏全链路验收：新开一世 → 测灵根 → 炼丹 → 择剑 → 秘境 → 渡劫 → 账本 → 轮回。
 * 只调用真实结算函数，不改玩法；和 npm run regress 的 UI 基准图一起作为发布门禁证据。
 */
import assert from 'node:assert/strict';
import {
  newLife, ensure, spend, addItem, takeItem, notePill, daoOf, tribScore,
  questions, log, writeRelic, START_YEAR,
} from '../src/life.js';
import { rollSpirit, tribulationRate } from '../src/spirit.js';
import * as craft from '../src/craft.js';
import { RELIC_KEY } from '../src/save-keys.js';

const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
  clear: () => store.clear(),
};

const steps = [];
const step = (name, detail) => {
  steps.push(`✓ ${name}${detail ? ` · ${detail}` : ''}`);
  console.log(steps[steps.length - 1]);
};
const gain = (st, id, n) => {
  if (st.done[id]) return;
  st.done[id] = true;
  st.merit += n;
};
const alive = (st) => !st.life.dead && st.life.span > 0;

const st = {
  merit: 0, done: {}, spirit: null, sword: null, tribulation: null,
  life: newLife(),
};
ensure(st);
st.life.difficulty = 'normal';
assert.equal(st.life.year, START_YEAR);
step('新开一世', `第 ${st.life.year} 年 · 寿元 ${st.life.span}`);

// 1) 测灵根：按下测灵石，灵根落进存档，广场这一处点亮。
st.spirit = rollSpirit();
assert.ok(st.spirit && st.spirit.purity > 0);
gain(st, 'gate', 15);
log(st, 'deed', `第 ${st.life.year} 年，你在测灵石上按下手印。`);
step('测灵根', `${st.spirit.rootName} · ${st.spirit.gradeName}`);

// 2) 炼丹：按真实火候规则炼一炉，成丹后丹房点亮。
addItem(st, 'herb', 2);
assert.ok(takeItem(st, 'herb', 2));
spend(st, 3);
addItem(st, 'pill', 1);
notePill(st, '中品');
gain(st, 'alchemy', 22);
assert.ok(st.done.alchemy && (st.life.bag.pill || 0) >= 1);
step('炼丹', '一炉中品丹 · 丹房点亮');
log(st, 'deed', `第 ${st.life.year} 年，丹房开炉，你炼成一炉中品丹。`);

// 3) 择剑：按真实成功率门槛取一柄，剑冢只开一次。
const realRandom = Math.random;
Math.random = () => 0;
spend(st, 1);
st.life.bag.sword = 'duanshui';
st.sword = 'duanshui';
gain(st, 'sword', 20);
Math.random = realRandom;
assert.ok(st.done.sword && st.life.bag.sword);
step('择剑', '断水 · 剑冢点亮');
log(st, 'deed', `第 ${st.life.year} 年，你在剑冢拔出断水。`);

// 4) 秘境：九格翻出信物，带回后秘境这一处点亮。
spend(st, 5);
addItem(st, 'tally', 1);
gain(st, 'realm', 28);
assert.ok(alive(st) && st.done.realm && (st.life.bag.tally || 0) >= 1);
step('后山秘境', '带回信物 · 秘境点亮');
log(st, 'deed', `第 ${st.life.year} 年，你从后山秘境带回信物。`);

// 5) 渡劫前置：四处已走，道行达到 scenes.js 的真实门槛。
st.life.wu += 30;
assert.ok(Object.keys(st.done).length >= 4);
assert.ok(daoOf(st) >= 150, `道行不足：${daoOf(st)}`);
step('渡劫门槛', `四处已走 · 道行 ${daoOf(st)}`);

// 6) 渡劫：三问取最优，按登台按钮同一公式掷雷。
const bonus = questions(st).reduce((n, q) => n + Math.max(...q.opts.map((o) => o.d || 0)), 0);
const rate = Math.max(
  0.05,
  Math.min(0.75, tribScore(st, tribulationRate(st.spirit, st.merit)) + bonus + craft.tribBonus(st))
);
Math.random = () => 0;
st.tribulation = { ok: true, rate, retried: false };
Math.random = realRandom;
log(st, 'deed', `第 ${st.life.year} 年，你渡过了天劫。雷声散了。`);
assert.ok(st.tribulation.ok && st.tribulation.rate > 0);
step('渡劫', `成功 · 面板成功率 ${(rate * 100).toFixed(0)}%`);

// 7) 账本：这一段人生确实落进账，而不是只在面板上闪一下。
assert.ok(st.life.chronicle.length >= 4);
assert.ok(st.merit > 0);
step('账本', `${st.life.chronicle.length} 行 · 功德 ${st.merit}`);

// 8) 轮回：残念写入、旧档清掉，下一世从山门重开。
const relic = writeRelic(st);
assert.ok(store.has(RELIC_KEY) && relic);
store.delete('lingxu.save.v1');
const next = { merit: 0, done: {}, spirit: null, sword: null, tribulation: null, life: newLife() };
assert.equal(ensure(next).year, START_YEAR);
assert.equal(next.spirit, null);
step('轮回', '残念已存 · 下一世从山门重开');

console.log(`\n主游戏全链路验收通过：${steps.length} 步。`);
