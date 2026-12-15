/* 剑狱 J-08 色相白名单检查（只读源码，不改玩法）
   规则：
   - 玩家剑气池（wSword/wBlade/wSpear）只允许青白；
   - impact* 池只允许暖橙/红；
   - 任何池不得把玩家青白色板接到命中/敌方特效上。
   用法：node scripts/audit-hue.mjs [dungeon.html] */
import fs from 'node:fs';

const file = process.argv[2] || new URL('../dungeon.html', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const src = fs.readFileSync(file, 'utf8');
const lines = src.split(/\r?\n/);

function hsl(hex) {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  let h = m[1];
  if (h.length === 3) h = h.split('').map(c => c + c).join('');
  const r = parseInt(h.slice(0, 2), 16) / 255, g = parseInt(h.slice(2, 4), 16) / 255, b = parseInt(h.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  let hue = 0;
  if (d !== 0) {
    if (max === r) hue = ((g - b) / d) % 6;
    else if (max === g) hue = (b - r) / d + 2;
    else hue = (r - g) / d + 4;
    hue *= 60; if (hue < 0) hue += 360;
  }
  return { h: hue, s, l };
}
const isNeutral = c => c.s < 0.18 || c.l > 0.92 || c.l < 0.06;
const isQi = c => isNeutral(c) || (c.h >= 140 && c.h <= 200);
const isWarm = c => isNeutral(c) || c.h <= 45 || c.h >= 345;

const hexes = s => [...s.matchAll(/#[0-9a-fA-F]{6}/g)].map(m => m[0]);
const report = [];
let fail = 0;

/* 1) 玩家剑气：QI_PAL + 四系 WEAPON_FX.spark */
const qiLine = lines.find(l => /^const QI_PAL\s*=/.test(l.trim()));
if (!qiLine) { report.push('FAIL 找不到 QI_PAL'); fail++; }
const weaponLines = lines.filter(l => /^(sword|blade|spear|staff):\{spark:/.test(l.trim()));
for (const l of weaponLines) {
  const name = l.trim().split(':')[0];
  const bad = hexes(l).map(c => ({ c, v: hsl(c) })).filter(x => !isQi(x.v));
  report.push(`${bad.length ? 'FAIL' : 'PASS'} 玩家剑气 ${name}: ${hexes(l).length} 色, ${bad.length} 越界`);
  if (bad.length) { fail++; report.push('      ' + bad.map(x => `${x.c}@${x.v.h.toFixed(0)}°`).join(' ')); }
}

/* 2) IMPACT_PAL：暖橙/红 */
const impactLine = lines.find(l => /^const IMPACT_PAL\s*=/.test(l.trim()));
if (!impactLine) { report.push('FAIL 找不到 IMPACT_PAL'); fail++; }
else {
  const bad = hexes(impactLine).map(c => ({ c, v: hsl(c) })).filter(x => !isWarm(x.v));
  report.push(`${bad.length ? 'FAIL' : 'PASS'} 命中 IMPACT_PAL: ${hexes(impactLine).length} 色, ${bad.length} 越界`);
  if (bad.length) { fail++; report.push('      ' + bad.map(x => `${x.c}@${x.v.h.toFixed(0)}°`).join(' ')); }
}

/* 3) 调用点：w* 必须 QI，impact* 必须暖色板 */
let sites = 0;
for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  if (!line.includes('palette:') || !/spawn(Pool|Pfx)\(/.test(line)) continue;
  const poolM = /spawn(?:Pool|Pfx)\(\s*(?:fam==='blade'\?'wBlade':fam==='spear'\?'wSpear':'wSword'|'([^']+)')/.exec(line);
  const pool = poolM ? (poolM[1] || 'wSwitch') : '?';
  const isWeapon = /^w/.test(pool) || pool === 'wSwitch';
  const isImpact = /^impact/.test(pool) || /impacts\//.test(line);
  if (!isWeapon && !isImpact) continue;
  sites++;
  const pal = (/palette:([^,}]+)/.exec(line) || [])[1] || '';
  if (isWeapon && !/QI_PAL|weaponFx\(\)\.spark/.test(pal)) { fail++; report.push(`FAIL L${i + 1} 玩家池 ${pool} 用了非青白色板: ${pal.trim()}`); }
  if (isImpact) {
    const inline = hexes(pal);
    const warmOk = /IMPACT_PAL/.test(pal) || (inline.length > 0 && inline.every(c => isWarm(hsl(c))));
    if (!warmOk) { fail++; report.push(`FAIL L${i + 1} 命中池 ${pool} 用了非暖色板: ${pal.trim()}`); }
  }
}
report.push(`${fail ? 'FAIL' : 'PASS'} 调用点检查: ${sites} 处（w* 青白 / impact* 暖橙红）`);

console.log(report.join('\n'));
process.exit(fail ? 1 : 0);
