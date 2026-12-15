/**
 * 故事逻辑体检：只做静态链路检查，不改任何运行时代码。
 *   1) 事件 id 重复
 *   2) cond 里 seen['x'] 指向不存在的事件
 *   3) 记号（story.flags）：读了却从没写过 / 写了却从没人读
 *   4) 心事线：after 指向不存在、chain+step 断档、npc 不在 PEOPLE
 *   5) 立绘文件缺失
 *   6) 年龄/年份窗口反了（ageMin > ageMax 等）
 */
import fs from 'node:fs';
import path from 'node:path';
// 先让 life.js 完成求值：它在模块顶层 EVENTS.push(...EARLY)，从 data_early 先导入会踩 TDZ
import '../src/life.js';
import { EARLY } from '../src/data_early.js';
import { MID } from '../src/data_mid.js';
import { CHAIN } from '../src/data_chain.js';
import { CHAIN2 } from '../src/data_chain2.js';
import { DARK_CARDS } from '../src/data_dark.js';
import { MINDS } from '../src/data_mind.js';
import { PEOPLE } from '../src/data_people.js';
import { EXPEDITIONS } from '../src/data_expedition.js';
import { DISCIPLE_EVENTS } from '../src/data_sect.js';
import { TRIAL } from '../src/data_trial.js';
import { WAY_CARDS, WAY_PICK } from '../src/data_way.js';

const SRC = path.join(process.cwd(), 'src');
const PUBLIC = path.join(process.cwd(), 'public', 'assets', 'npc');

const eventSets = [
  ['EARLY', EARLY], ['MID', MID], ['CHAIN', CHAIN], ['CHAIN2', CHAIN2],
  ['DARK_CARDS', DARK_CARDS], ['EXPEDITIONS', EXPEDITIONS], ['DISCIPLE_EVENTS', DISCIPLE_EVENTS],
  ['TRIAL', TRIAL], ['WAY_CARDS', WAY_CARDS], ['WAY_PICK', [WAY_PICK]],
];

const all = [];
const seenIds = new Map();
const problems = [];
const push = (level, msg) => problems.push({ level, msg });

for (const [setName, arr] of eventSets) {
  if (!Array.isArray(arr)) continue;
  for (const ev of arr) {
    if (!ev || !ev.id) { push('err', `${setName} 里有事件没有 id`); continue; }
    all.push({ set: setName, ev });
    if (seenIds.has(ev.id)) push('err', `事件 id 重复：${ev.id}（${seenIds.get(ev.id)} 与 ${setName}）`);
    else seenIds.set(ev.id, setName);
    if (!ev.title) push('warn', `${setName}/${ev.id} 没有 title`);
    if (!Array.isArray(ev.opts) || !ev.opts.length) push('warn', `${setName}/${ev.id} 没有可选项`);
    if (ev.ageMin !== undefined && ev.ageMax !== undefined && Number(ev.ageMin) > Number(ev.ageMax)) {
      push('err', `${setName}/${ev.id} 年龄窗口反了：ageMin ${ev.ageMin} > ageMax ${ev.ageMax}`);
    }
    if (ev.yearMin !== undefined && ev.yearMax !== undefined && Number(ev.yearMin) > Number(ev.yearMax)) {
      push('err', `${setName}/${ev.id} 年份窗口反了：yearMin ${ev.yearMin} > yearMax ${ev.yearMax}`);
    }
  }
}

/* ---------- 2) seen['x'] 指向 -------- */
for (const { set, ev } of all) {
  const src = String(ev.cond || '');
  for (const m of src.matchAll(/seen(?:\.(\w+)|\[\s*['"]([^'"]+)['"]\s*\])/g)) {
    const id = m[1] || m[2];
    if (id && !seenIds.has(id)) push('err', `${set}/${ev.id} 的 cond 引用了一个不存在的事件：seen['${id}']`);
  }
}

/* ---------- 3) 记号读写：扫源码 ---------- */
const files = fs.readdirSync(SRC).filter((f) => /^data_.*\.js$/.test(f)).concat(['life.js', 'scenes.js']);
const readKeys = new Map();
const writeKeys = new Map();
const add = (map, k, where) => {
  if (!map.has(k)) map.set(k, new Set());
  map.get(k).add(where);
};
for (const f of files) {
  const text = fs.readFileSync(path.join(SRC, f), 'utf8');
  for (const m of text.matchAll(/(?:since|gaps)\(\s*[\w.]+\s*,\s*['"]([^'"]+)['"]/g)) add(readKeys, m[1], f);
  for (const m of text.matchAll(/mark\(\s*[\w.]+\s*,\s*['"]([^'"]+)['"]/g)) add(writeKeys, m[1], f);
  for (const m of text.matchAll(/setFlag\(\s*[\w.]+\s*,\s*['"]([^'"]+)['"]/g)) add(writeKeys, m[1], f);
  for (const m of text.matchAll(/flagOf\(\s*[\w.]+\s*,\s*['"]([^'"]+)['"]/g)) add(readKeys, m[1], f);
  // 直接扫 story.flags.X / story.flags['X']，再按后面是否紧跟赋值判断读写（不能用 lookahead，会回溯吃掉末尾字符）
  const re = /story\.flags(?:\.(\w+)|\[\s*['"]([^'"]+)['"]\s*\])/g;
  let m;
  while ((m = re.exec(text))) {
    const key = m[1] || m[2];
    // 只看紧跟其后的字符，且必须是一个赋值号（不是 == / ===）
    const rest = text.slice(re.lastIndex);
    add(/^\s*=(?!=)/.test(rest) ? writeKeys : readKeys, key, f);
  }
}
for (const [k, where] of readKeys) {
  if (!writeKeys.has(k)) push('err', `记号「${k}」被读取（${[...where].join(', ')}），但从没有任何地方写入 —— 这条线永远不会触发`);
}
for (const [k, where] of writeKeys) {
  if (!readKeys.has(k)) push('warn', `记号「${k}」写入了（${[...where].join(', ')}），但没有任何卡片读它 —— 埋了不收`);
}

/* ---------- 4) 心事线 ---------- */
const mindIds = new Set(MINDS.map((m) => m.id));
const chains = new Map();
for (const m of MINDS) {
  if (!m.id) push('err', 'MINDS 里有心事没有 id');
  if (m.after && !mindIds.has(m.after)) push('err', `心事 ${m.id} 的 after 指向不存在的心事：${m.after}`);
  if (m.npc && !PEOPLE[m.npc]) push('err', `心事 ${m.id} 关联的 npc「${m.npc}」不在 PEOPLE 里`);
  if (!(Number(m.due) > 0)) push('err', `心事 ${m.id} 的期限 due 不是正数：${m.due}`);
  if (m.chain) {
    if (!chains.has(m.chain)) chains.set(m.chain, []);
    chains.get(m.chain).push(m);
  }
  // need 是“做到某件事”，cost 是“交出某件东西”，两者都算进度门槛；
  // 只有两样都没有，才是真的没法判定完成。
  const hasCost = m.cost && Object.keys(m.cost).length;
  if ((!Array.isArray(m.need) || !m.need.length) && !hasCost) push('warn', `心事 ${m.id} 既没有 need 条件也没有 cost`);
  if (m.party && (!PEOPLE[m.party[0]] || !PEOPLE[m.party[1]])) push('err', `心事 ${m.id} 的 party 里有不存在的人`);
}
for (const [chain, list] of chains) {
  const steps = list.map((m) => Number(m.step)).sort((a, b) => a - b);
  for (let i = 0; i < steps.length; i++) {
    if (steps[i] !== i + 1) { push('err', `心事线「${chain}」的 step 断档：${steps.join(',')}`); break; }
  }
  for (let i = 0; i < list.length; i++) {
    const m = list[i];
    const prev = list.find((x) => Number(x.step) === Number(m.step) - 1);
    if (Number(m.step) > 1 && !m.after) push('warn', `心事线「${chain}」第 ${m.step} 件（${m.id}）没写 after，前一件没做也能接`);
    if (Number(m.step) > 1 && m.after && prev && m.after !== prev.id) push('err', `心事线「${chain}」${m.id} 的 after 指向 ${m.after}，但上一件是 ${prev.id}`);
  }
}

/* ---------- 5) 立绘 ---------- */
const npcFiles = new Set(fs.readdirSync(PUBLIC));
for (const [id, p] of Object.entries(PEOPLE)) {
  if (!p.art) { push('warn', `人物 ${id} 没有 art`); continue; }
  if (!npcFiles.has(p.art)) push('err', `人物 ${id} 的立绘缺失：public/assets/npc/${p.art}`);
}

/* ---------- 6) 输出 ---------- */
const errs = problems.filter((p) => p.level === 'err');
const warns = problems.filter((p) => p.level === 'warn');
console.log(`\n故事链路体检：事件 ${all.length} 张 · 心事 ${MINDS.length} 件 · 人物 ${Object.keys(PEOPLE).length} 人 · 记号 ${writeKeys.size} 个`);
console.log(`硬问题 ${errs.length} 条，提醒 ${warns.length} 条\n`);
for (const p of errs) console.log('  [错误] ' + p.msg);
for (const p of warns) console.log('  [提醒] ' + p.msg);
if (!problems.length) console.log('  没有发现问题。');
