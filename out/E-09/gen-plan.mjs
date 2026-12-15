/**
 * E-09 · 可执行合并表生成 + 自检（只读）
 * 输出：out/E-09/merge-plan.json
 * 自检：522 全覆盖、每条问题带 id、合并不产生重复 id
 * 用法：node out/E-09/gen-plan.mjs
 */
import fs from 'fs';
import * as life from '../../src/life.js';
import { EVENTS_EXT5 } from './_data/ext5.js';
import { EVENTS_EXT6 } from './_data/ext6.js';

const ALL = [
  ...life.EVENTS.map((c) => ({ ...c, _src: 'main' })),
  ...EVENTS_EXT5.map((c) => ({ ...c, _src: 'E-07' })),
  ...EVENTS_EXT6.map((c) => ({ ...c, _src: 'E-08' })),
];
const byId = new Map(ALL.map((c) => [c.id, c]));

// 撞车组（人工判定，id 均来自 522 池）
const groups = [
  { g: 1, kind: '同名同题', ids: ['e_fire', 'm_gold_fire'], keep: 'm_gold_fire', why: '两卡同名「丹房起火」，e_fire 只有 17 字、无代价；m_gold_fire 是 50+ 完整卡', act: { action: '合并到', from: 'e_fire', to: 'm_gold_fire', detail: 'e_fire 的开场并入 m_gold_fire 第一句；m_gold_fire 改题「丹房塌了一角」以去同名' } },
  { g: 2, kind: '桥段同构', ids: ['a2e2_sweep_stage', 'a2e5_trib_sweep_ash'], keep: 'a2e2_sweep_stage', why: '同为「扫渡劫台 + 半枚铜钱 + 台角坑」，a2e2 年龄窗更宽（26–58）且有 bond', act: { action: '合并到', from: 'a2e5_trib_sweep_ash', to: 'a2e2_sweep_stage', detail: '把 a2e5 第三选项「埋在坑边」并进 a2e2；a2e5 退出抽卡池（源码保留）' } },
  { g: 3, kind: '意象 + 动作', ids: ['a2e2_tassel', 'a2e6_trib_debt_claim'], keep: 'a2e6_trib_debt_claim', why: '同为「讨剑穗 / 断穗 / 替死去的人问一句」；a2e6 是暮年专属 52–80', act: { action: '降权', from: 'a2e2_tassel', detail: '权重 0.4 + cond：未见过 a2e6_trib_debt_claim；剑冢场景仍需要它做早期来源' } },
  { g: 4, kind: '桥段同构', ids: ['a2e2_old_note', 'a2e6_map_debt_paper'], keep: 'a2e6_map_debt_paper', why: '选项一一对应（替还 / 不认 / 问那个人去哪），只换了「欠条↔借据」和场景', act: { action: '降权', from: 'a2e2_old_note', detail: '权重 0.4 + cond：未见过 a2e6_map_debt_paper' } },
  { g: 5, kind: '同一物（木牌）+ 托付', ids: ['a2e2_last_words', 'a2e6_trib_words_plaque'], keep: 'a2e6_trib_words_plaque', why: '同为上台前把话写在木牌上托人；a2e2 是「带下山」，a2e6 是「交代后事」', act: { action: '降权', from: 'a2e2_last_words', detail: '权重 0.5；两卡主题可共存，但同世都出会像重复' } },
  { g: 6, kind: '排期 / 换先后', ids: ['a2e2_wait_list', 'a2e3_name_on_wall', 'a2e5_trib_who_first'], keep: 'a2e2_wait_list', why: '三卡都在「木牌名次」上做文章；a2e3 是暮年回望，允许共存', act: { action: '降权', from: 'a2e5_trib_who_first', detail: '权重 0.5；「让先」与 a2e2「挪牌」最近，且同景同 NPC' } },
  { g: 7, kind: '同一意象（镜中更老的你）', ids: ['e_mirror', 'a2e3_mirror_old'], keep: 'a2e3_mirror_old', why: 'e_mirror 14 字、2 选项、无代价；a2e3 是完整暮年卡', act: { action: '降权', from: 'e_mirror', detail: '权重 0.3；若 K 轨要清短卡，可直接不派 e_mirror' } },
  { g: 8, kind: '同一动作（最后一次添油/交灯）', ids: ['a2e_night_lamps', 'lg_liudeng_open', 'lg_taikeep_open', 'a2e6_map_lamp_final', 'a2e6_forest_lamp_out'], keep: 'a2e6_map_lamp_final', why: '灯是高频意象：两张 lg_ 是链开头（保留），a2e6 两张同作者同桥段', act: { action: '降权', from: 'a2e6_forest_lamp_out', detail: '权重 0.4，改题「林口不再点灯」；a2e6_map_lamp_final 保留' } },
  { g: 9, kind: '同一物（末页/页边字迹）', ids: ['a2e_book_return', 'a2e5_lib_scribe_name', 'a2e5_lib_margin_note'], keep: 'a2e5_lib_scribe_name', why: '三卡都在「书的空白处多了字」；a2e_book_return 16–25，scribe_name 24–32，margin_note 25–35', act: { action: '降权', from: 'a2e5_lib_margin_note', detail: '权重 0.5；保留 a2e_book_return（还书）与 scribe_name（抄书署名）' } },
  { g: 10, kind: '母题（把自己的名字刻在物上）', ids: ['dc_mark_2', 'a2e3_old_tree', 'a2e3_grave_same_year', 'a2e6_realm_scratch_name'], keep: 'a2e3_old_tree', why: '四卡不同场景、不同动作（拓碑/看旧刻/看碑名/描或磨自己的名），只共享母题', act: { action: '降权', from: 'a2e6_realm_scratch_name', detail: '权重 0.7；低风险，仅防同世撞两次' } },
  { g: 11, kind: '同一 NPC 同场景（丹房婆婆）', ids: ['a2e5_alc_scale', 'a2e5_alc_borrow_fire', 'a2e5_alc_failed_batch'], keep: 'a2e5_alc_scale', why: 'E-07 六张 alchemy 里三张都是「丹房婆婆在门口/门后看着你」，同景同 NPC 密度过高', act: { action: '降权', from: 'a2e5_alc_borrow_fire', detail: '称谓改「看火的」；权重 0.6' } },
  { g: 11.1, kind: '同一 NPC 同场景（丹房婆婆）', ids: ['a2e5_alc_scale', 'a2e5_alc_borrow_fire', 'a2e5_alc_failed_batch'], keep: 'a2e5_alc_scale', why: '同上，第 3 张', act: { action: '降权', from: 'a2e5_alc_failed_batch', detail: '称谓改「管炉的」；权重 0.6' } },
  { g: 12, kind: '同一 NPC 同场景（守台老人 18 张）', ids: ['e_oldman', 'a2_trib_prep', 'a2e_carry_stones', 'a2e_count_steps', 'a2e2_watch_trib', 'a2e3_old_rope', 'a2e5_trib_first_watch', 'a2e6_trib_flat_stone'], keep: 'a2e5_trib_first_watch', why: '守台老人出现在 18 张 tribulation 卡里，结构多为「问一句→得半句→付一年」', act: { action: '降权', from: 'a2e_count_steps', detail: '称谓改「石匠」，权重 0.5；a2e_carry_stones 同步改「管事」' } },
  { g: 12.1, kind: '同一 NPC 同场景（守台老人 18 张）', ids: ['e_oldman', 'a2_trib_prep', 'a2e_carry_stones', 'a2e_count_steps', 'a2e2_watch_trib', 'a2e3_old_rope', 'a2e5_trib_first_watch', 'a2e6_trib_flat_stone'], keep: 'a2e5_trib_first_watch', why: '同上，搬石头那张', act: { action: '降权', from: 'a2e_carry_stones', detail: '称谓改「管事」，权重 0.6' } },
  { g: 13, kind: '同一拍（同辈上台没下来）', ids: ['a2e3_peer_ash', 'a2e6_trib_last_opponent'], keep: 'a2e3_peer_ash', why: 'a2e6 第三选项「他先上…台上没动静了」与 a2e3 整卡同拍', act: { action: '降权', from: 'a2e6_trib_last_opponent', detail: '第三选项改为「台下等」，权重 0.7' } },
];

const plan = [];
for (const g of groups) {
  plan.push({ group: g.g, collision: g.kind, keep: g.keep, ids: g.ids, why: g.why, ...g.act });
}

// 数值越界：逐条生成「改数值」
const numLines = fs.readFileSync('out/E-09/NUMERIC.txt', 'utf8').split('\n').filter((l) => /#\d+ \| /.test(l));
for (const l of numLines) {
  const m = /^(\S+)#(\d+) \| (\w+) ([\d.]+) > ([\d.]+) \|/.exec(l);
  if (!m) continue;
  plan.push({ group: 'num', collision: '数值越界', from: m[1], opt: Number(m[2]), field: m[3], value: Number(m[4]), cap: Number(m[5]), action: '改数值', detail: `${m[3]} ${m[4]} → ≤${m[5]}（E-05 口径）` });
}

// 低质：正文 <20 且无代价，给「降权」（不删源码）
const cards = fs.readFileSync('out/E-09/cards.tsv', 'utf8').trim().split('\n');
const head = cards[0].split('\t');
const rs = cards.slice(1).map((l) => Object.fromEntries(head.map((k, i) => [k, l.split('\t')[i]])));
const lowIds = new Set(plan.filter((p) => p.action === '降权').map((p) => p.from));
for (const r of rs) {
  if (Number(r.bodyLen) > 0 && Number(r.bodyLen) < 20 && Number(r.hasCost) === 0 && !lowIds.has(r.id)) {
    plan.push({ group: 'low', collision: '低质短卡', from: r.id, action: '降权', detail: `正文 ${r.bodyLen} 字、无代价：权重 0.3，或按 §2 补到 60 字后再放量` });
    lowIds.add(r.id);
  }
}

fs.writeFileSync('out/E-09/merge-plan.json', JSON.stringify(plan, null, 1));

// 自检
const errs = [];
const seenFrom = new Map();
for (const p of plan) {
  if (p.action === '合并到') {
    if (!byId.has(p.from) || !byId.has(p.to)) errs.push(`merge id 不存在: ${p.from} -> ${p.to}`);
    if (p.from === p.to) errs.push(`自合并: ${p.from}`);
    if (seenFrom.has(p.from)) errs.push(`重复处理: ${p.from}`);
    seenFrom.set(p.from, p.to);
  } else if (p.action === '降权' || p.action === '不派') {
    if (!byId.has(p.from)) errs.push(`id 不存在: ${p.from}`);
    if (seenFrom.has(p.from)) errs.push(`重复处理: ${p.from}`);
    seenFrom.set(p.from, p.action);
  } else if (p.action === '改数值') {
    const c = byId.get(p.from);
    if (!c) errs.push(`id 不存在: ${p.from}`);
    else if (!c.opts || !c.opts[p.opt]) errs.push(`选项越界: ${p.from}#${p.opt}`);
  }
  // 合并目标不能同时被合并掉
  if (p.to && seenFrom.has(p.to)) errs.push(`目标也被处理: ${p.to}`);
}
const mergeTargets = plan.filter((p) => p.action === '合并到').map((p) => p.from);
const dupTargets = mergeTargets.filter((x, i) => mergeTargets.indexOf(x) !== i);
const dupTo = {};
for (const p of plan.filter((x) => x.action === '合并到')) dupTo[p.to] = (dupTo[p.to] || 0) + 1;

console.log('cards', ALL.length, 'unique ids', byId.size);
console.log('plan entries', plan.length, 'by action', JSON.stringify(plan.reduce((o, p) => (o[p.action] = (o[p.action] || 0) + 1, o), {})));
console.log('collision groups', groups.length, 'collision entries', plan.filter((p) => p.group !== 'num' && p.group !== 'low').length);
console.log('errors', errs.length);
for (const e of errs) console.log('  !', e);
console.log('重复 from:', dupTargets.length, '| 被合并目标数:', Object.keys(dupTo).length);
const covered = new Set(rs.map((r) => r.id));
console.log('cards.tsv 覆盖', covered.size, '/', ALL.length, '| 缺口', ALL.filter((c) => !covered.has(c.id)).length);
