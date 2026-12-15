/* 三把开局兵刃的同批种子审计：出场率（强制样本占比）、通关率、平均清层。
   用法：node scripts/audit-weapons.mjs */
import fs from 'node:fs';

const ROOT = process.env.ROWS_DIR || 'art-refs/verify';
const WEAPONS = [
  ['sword', '剑修 · 青霜剑'],
  ['blade', '刀客 · 饮血刀'],
  ['spear', '枪仙 · 游龙枪'],
];
const rows = {};
for (const [id] of WEAPONS) {
  const p = `${ROOT}/audit-weapons-${id}-rows.jsonl`;
  if (!fs.existsSync(p)) throw new Error('missing ' + p);
  rows[id] = fs.readFileSync(p, 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse);
}
const total = WEAPONS.reduce((n, [id]) => n + rows[id].length, 0);

const out = {};
for (const [id, label] of WEAPONS) {
  const a = rows[id];
  const wins = a.filter(r => r.victory).length;
  const dead = a.filter(r => r.dead).length;
  const timeouts = a.filter(r => !r.dead && !r.victory).length;
  const deathDist = {};
  const timeoutDist = {};
  let picks = 0, armP = 0, armO = 0, offers = 0, armsRuns = 0;
  for (const r of a) {
    if (r.dead && r.deathLayer) deathDist[r.deathLayer] = (deathDist[r.deathLayer] || 0) + 1;
    if (!r.dead && !r.victory && r.timeoutLayer) timeoutDist[r.timeoutLayer] = (timeoutDist[r.timeoutLayer] || 0) + 1;
    picks += (r.picks || []).length;
    offers += (r.offers || []).length;
    let n = 0;
    for (const x of (r.picks || [])) if (x.cat === '兵刃') { armP++; n++; }
    for (const o of (r.offers || [])) if (String(o).startsWith('arms')) armO++;
    if (n >= 2) armsRuns++;
  }
  const avgLayers = a.reduce((s, r) => s + (r.clearedLayers || 0), 0) / a.length;
  out[id] = {
    label, n: a.length, share: a.length / total,
    wins, clearRate: wins / a.length,
    dead, timeouts, deathDist, timeoutDist,
    avgLayers,
    avgPicks: picks / a.length,
    armsPickShare: armP / Math.max(1, picks),
    armsOfferShare: armO / Math.max(1, offers),
    armsRuns,
  };
}

const fmt = pct => (pct * 100).toFixed(1) + '%';
const best = Math.max(...Object.values(out).map(x => x.clearRate));
const worst = Math.min(...Object.values(out).map(x => x.clearRate));
const perArm = Math.min(...Object.values(out).map(x => x.n));
const seeds = Object.values(out)[0]?.n ?? perArm;
const ci = Math.round(1.96 * 100 * Math.sqrt(.25 / Math.max(1, perArm)));
const noise = Math.round(ci * 1.15);
const lines = [];
lines.push(`# 剑狱 · 三兵刃 ${perArm} 种子审计（元婴一层）`);
lines.push('');
lines.push(`> 口径：每把兵各 ${perArm} 局，同批种子 1–${seeds}；每局 \`GEAR.revive=0\`，每批清空 localStorage。`);
lines.push('> **出场率说明**：开局是玩家三选一，没有随机/遥测；表中 1/3 是强制样本占比，不是真实玩家偏好。');
lines.push('> 因此“没人用”按胜率/清层显著落后推断，不当作真实使用率。');
lines.push('');
lines.push('| 兵刃 | 强制样本 | 出场率 | 通关 | 通关率 | 平均清层 | 死亡 | 超时 | 死亡层分布 |');
lines.push('|---|---|---|---|---|---|---|---|---|');
for (const [id] of WEAPONS) {
  const x = out[id];
  lines.push(`| ${x.label} | ${x.n} | ${fmt(x.share)} | ${x.wins}/${x.n} | **${fmt(x.clearRate)}** | **${x.avgLayers.toFixed(2)}** | ${x.dead} | ${x.timeouts} | ${Object.entries(x.deathDist).map(([k, v]) => `L${k}×${v}`).join('、') || '—'} |`);
}
lines.push('');
lines.push('## 兵刃卡/构筑');
lines.push('');
lines.push('| 兵刃 | 平均三选一 | 兵刃选取率 | 兵刃提供率 | ≥2 张兵刃的局 |');
lines.push('|---|---|---|---|---|');
for (const [id] of WEAPONS) {
  const x = out[id];
  lines.push(`| ${x.label} | ${x.avgPicks.toFixed(1)} | ${fmt(x.armsPickShare)} | ${fmt(x.armsOfferShare)} | ${x.armsRuns}/${x.n} |`);
}
lines.push('');
lines.push('## 失衡判断（先报数，不改）');
lines.push('');
for (const [id] of WEAPONS) {
  const x = out[id];
  const delta = x.clearRate - best;
  let tag = '—';
  if (x.clearRate === best) tag = '最高';
  if (x.clearRate < 0.6 && best >= 0.7) tag = '明显偏弱/事实避用';
  if (best - worst >= 0.25 && x.clearRate === worst) tag = '明显落后';
  lines.push(`- ${x.label}：通关率 ${fmt(x.clearRate)}，平均 ${x.avgLayers.toFixed(2)} 层，较最高 ${delta >= 0 ? '+' : ''}${(delta * 100).toFixed(1)} 点 → ${tag}`);
}
lines.push('');
lines.push(`> ${perArm} 局样本的 95% 置信区间约 ±${ci} 个百分点；小于 ~${noise} 点的差距先当噪声，不据此改数值。`);
lines.push('');

const STAMP = process.env.STAMP || '2026-12-02';
fs.writeFileSync(`${ROOT}/weapon-audit-${STAMP}.md`, lines.join('\n'));
fs.writeFileSync(`${ROOT}/weapon-audit-${STAMP}.json`, JSON.stringify(out, null, 2));
console.log(lines.join('\n'));
