#!/usr/bin/env node
/* R-22 v2 B5 · 灵墟山大世界存档迁移单测 + 页面契约静态检查（Node，无 DOM）
 * 覆盖：旧键只读迁移 / 新键只认一次 / 不双写 / 刷新不回退 / 坏键处理 / 见闻与破坏持久化。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  YUNJIAN_KEY, LEGACY_YUJIAN_KEY, YUNJIAN_INSIGHTS,
  normalizeYunjianSave, loadYunjianSave, readYunjianSave, writeYunjianSave,
  seenCount, markInsight, addDestroyed, markLanding,
} from '../src/yunjian/save.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let pass = 0;
let fail = 0;
const fails = [];
function ok(name, cond, detail) {
  if (cond) { pass++; console.log(`PASS ${name}${detail === undefined ? '' : ` · ${detail}`}`); }
  else { fail++; fails.push(name); console.log(`FAIL ${name}${detail === undefined ? '' : ` · ${detail}`}`); }
}
function eq(name, got, want) {
  ok(name, JSON.stringify(got) === JSON.stringify(want), `got=${JSON.stringify(got)}`);
}
function section(t) { console.log(`\n== ${t} ==`); }

class SpyStorage {
  constructor(init = {}) {
    this.map = new Map(Object.entries(init));
    this.gets = [];
    this.sets = [];
  }
  getItem(k) { this.gets.push(k); return this.map.has(k) ? this.map.get(k) : null; }
  setItem(k, v) { this.sets.push(k); this.map.set(String(k), String(v)); }
  removeItem(k) { this.map.delete(k); }
  snapshot() { return Object.fromEntries(this.map); }
}

const OLD_SAVE = {
  v: 1,
  seen: {
    gate_arch: true,
    gate_steps: true,
    giant_sword: true,
    sword_array: true,
    three_gates: true,
    heart_tower: true,
  },
  routes: ['gate', 'sword', 'backhill'],
  cgShown: true,
  trips: 2,
  landing: { id: 'yj-old-1', at: 1700000000000, seen: ['gate_arch'], routes: ['gate'], broken: 7, duel: [] },
  claimed: 'yj-old-0',
  claimedSeen: { gate_arch: true },
};

section('Ⅰ 首次进页：旧档只读一次 → 写新键 → 旧键不动');
{
  const st = new SpyStorage({ [LEGACY_YUJIAN_KEY]: JSON.stringify(OLD_SAVE) });
  const r = loadYunjianSave(st);
  ok('识别为迁移来源', r.migrated === true && r.source === 'legacy');
  eq('旧 6 见闻映射到新 3 条', Object.keys(r.save.seen).sort(), ['gate', 'sword', 'tower']);
  eq('旧 routes/trips/cgShown 保留', [r.save.routes, r.save.trips, r.save.cgShown], [['gate', 'sword', 'backhill'], 2, true]);
  eq('旧 landing.broken 迁到 destroyed', r.save.destroyed, { total: 7, tree: 0, rock: 0, post: 0, sword: 0 });
  ok('只读旧键一次', st.gets.filter((k) => k === LEGACY_YUJIAN_KEY).length === 1, JSON.stringify(st.gets));
  ok('只写新键一次', st.sets.length === 1 && st.sets[0] === YUNJIAN_KEY, JSON.stringify(st.sets));
  ok('不写旧键', !st.sets.includes(LEGACY_YUJIAN_KEY));
  eq('旧键字节原样保留', st.getItem(LEGACY_YUJIAN_KEY), JSON.stringify(OLD_SAVE));
  ok('新键已落盘', typeof st.getItem(YUNJIAN_KEY) === 'string' && JSON.parse(st.getItem(YUNJIAN_KEY)).v === 1);
}

section('Ⅱ 二次进入/刷新：只认新键，不再读旧键、不回退、不重复写');
{
  const st = new SpyStorage({ [LEGACY_YUJIAN_KEY]: JSON.stringify(OLD_SAVE) });
  const first = loadYunjianSave(st);
  st.gets.length = 0;
  st.sets.length = 0;
  // 迁移后在旧键里塞入干扰数据：新键存在时不应受影响
  st.map.set(LEGACY_YUJIAN_KEY, JSON.stringify({ v: 1, seen: { gate_arch: true }, routes: ['x'] }));
  const second = loadYunjianSave(st);
  ok('二次读不读写旧键', !st.gets.includes(LEGACY_YUJIAN_KEY) && !st.sets.includes(LEGACY_YUJIAN_KEY), JSON.stringify(st.gets));
  ok('二次读不写新键（无副作用）', st.sets.length === 0, JSON.stringify(st.sets));
  ok('二次读来源为新键', second.migrated === false && second.source === 'new');
  eq('二次读内容不回退', Object.keys(second.save.seen).sort(), Object.keys(first.save.seen).sort());
  ok('新档追加见闻后刷新不回退', (() => {
    const s2 = markInsight(second.save, 'lamps');
    writeYunjianSave(s2, st);
    st.gets.length = 0; st.sets.length = 0;
    const s3 = readYunjianSave(st);
    return s3.seen.lamps === true && s3.seen.gate === true && st.gets.length === 1 && st.gets[0] === YUNJIAN_KEY;
  })());
}

section('Ⅲ 不双写：保存只写 lingxu.yunjian.v1');
{
  const st = new SpyStorage({ [LEGACY_YUJIAN_KEY]: JSON.stringify(OLD_SAVE) });
  let save = loadYunjianSave(st).save;
  st.sets.length = 0;
  save = markInsight(save, 'trib');
  save = addDestroyed(save, 'tree', 2);
  save = markLanding(save, { id: 'yj-test-1', now: 1700000001000, routes: ['backhill'] });
  ok('writeYunjianSave 成功', writeYunjianSave(save, st));
  eq('写入键集合仅新键', [...new Set(st.sets)], [YUNJIAN_KEY]);
  eq('旧键未被写', st.getItem(LEGACY_YUJIAN_KEY), JSON.stringify(OLD_SAVE));
  const back = JSON.parse(st.getItem(YUNJIAN_KEY));
  ok('新见闻持久化', back.seen.trib === true);
  eq('破坏计数持久化', back.destroyed, { total: 9, tree: 2, rock: 0, post: 0, sword: 0 });
  eq('落地记录写入', back.landing.id, 'yj-test-1');
  eq('见闻计数', seenCount(back), 4);
}

section('Ⅳ 新键存在但损坏：不回退旧键、不双写');
{
  const st = new SpyStorage({ [YUNJIAN_KEY]: '{bad json', [LEGACY_YUJIAN_KEY]: JSON.stringify(OLD_SAVE) });
  const r = loadYunjianSave(st);
  ok('标记 invalid-new', r.source === 'invalid-new' && r.migrated === false);
  ok('未读旧键', !st.gets.includes(LEGACY_YUJIAN_KEY), JSON.stringify(st.gets));
  ok('未写任何键', st.sets.length === 0, JSON.stringify(st.sets));
  eq('新档回默认结构', [r.save.v, r.save.seen, r.save.destroyed.total], [1, {}, 0]);
}

section('Ⅴ 两键皆无 / 坏旧键');
{
  const empty = new SpyStorage();
  const r0 = loadYunjianSave(empty);
  ok('空存储不写键', r0.source === 'default' && empty.sets.length === 0);
  const badOld = new SpyStorage({ [LEGACY_YUJIAN_KEY]: '{bad' });
  const r1 = loadYunjianSave(badOld);
  ok('坏旧键归一为默认并只写新键一次', r1.migrated === true && r1.source === 'legacy' && badOld.sets.length === 1 && badOld.sets[0] === YUNJIAN_KEY);
  ok('旧键坏数据保留不删', badOld.getItem(LEGACY_YUJIAN_KEY) === '{bad');
  const n = normalizeYunjianSave({ seen: { __proto__: true, nope: true, gate: true }, destroyed: { tree: 3, total: 5 } });
  eq('归一过滤未知见闻与原型污染', [Object.keys(n.seen), n.destroyed], [['gate'], { total: 5, tree: 3, rock: 0, post: 0, sword: 0 }]);
}

section('Ⅵ 页面与联动契约静态检查');
{
  const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
  ok('yunjian.html 存在', fs.existsSync(path.join(ROOT, 'yunjian.html')));
  const yjHtml = read('yunjian.html');
  const yjMain = read('src/yunjian/main.js');
  const bhHtml = read('backhill.html');
  const bhMain = read('src/backhill/main.js');
  ok('新页引用 yunjian 包', /src\/yunjian\/main\.js|\.\/yunjian\.js/.test(yjHtml));
  ok('五技能触控按钮齐全', ['nine', 'slash', 'orbit', 'seal', 'rain'].every((id) => new RegExp(`data-skill="${id}"`).test(yjHtml)));
  ok('新页落地转场目标 backhill.html?from=yunjian', /backhill\.html\?from=yunjian/.test(yjMain));
  ok('新页只认新键 module', /from '\.\/save\.js'/.test(yjMain));
  ok('backhill 有回大世界出口', /id="btn-yunjian"/.test(bhHtml) && /yunjian\.html\?spawn=backhill/.test(bhMain));
  ok('backhill 识别 from=yunjian', /from.*yunjian|FROM_QUERY/.test(bhMain));
  ok('大世界见闻 6 条', YUNJIAN_INSIGHTS.length === 6);
  ok('旧 petal3d / yujian 文件未删', fs.existsSync(path.join(ROOT, 'src/petal3d/main.js')) && fs.existsSync(path.join(ROOT, 'yujian.html')));
  ok('破坏总数 ≥12 处（普通档 4 类实例化）', /tree:\s*44,\s*rock:\s*40,\s*post:\s*40,\s*sword:\s*40/.test(read('src/yunjian/destruction.js')));
  ok('yunjian 入口含 1920/390 响应式与触控按钮', /@media \(pointer: coarse\)/.test(yjHtml) && /data-touch="boost"/.test(yjHtml) && /data-touch="land"/.test(yjHtml));
}

console.log(`\nR22v2-B5 灵墟山存档/契约：PASS ${pass} · FAIL ${fail}`);
if (fail) { console.log('FAILS:', fails.join(' / ')); process.exit(1); }
