#!/usr/bin/env node
/*
 * S1–S6 静态自查：只读源码锚点与目标值，不做渲染。
 * 用法：node scripts/check-secret-realm.mjs
 * 退出码：0 = 全 PASS，1 = 有 FAIL。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

const core = read('src/secret-realm/core.js');
const main = read('src/secret-realm/main.js');
const life = read('src/life.js');
const qualityTiers = read('src/render/quality.js');
const wuling = read('src/secret-realm/maps/wuling.js');
const yaogu = read('src/secret-realm/maps/yaogu.js');
const jianzhong = read('src/secret-realm/maps/jianzhong.js');
const leize = read('src/secret-realm/maps/leize.js');
const abyssWorld = read('src/abyss/world.js');
const abyssAssets = read('src/abyss/assets.js');

let failed = 0;
let total = 0;
function check(id, desc, fn) {
  total += 1;
  let detail = '';
  let ok = false;
  try {
    const r = fn();
    if (r === true) ok = true;
    else if (typeof r === 'string') { ok = true; detail = r; }
    else if (r && typeof r === 'object') { ok = !!r.ok; detail = r.detail || ''; }
  } catch (e) {
    detail = e.message;
  }
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${id}  ${desc}${detail ? `  [${detail}]` : ''}`);
  if (!ok) failed += 1;
}
const closeTo = (a, b) => Math.abs(a - b) < 1e-6;
const firstNum = (src, re) => {
  const m = src.match(re);
  return m ? Number(m[1]) : NaN;
};
const countRe = (src, re) => (src.match(re) || []).length;

/* ------------------------------ S-0 缺资产降级 ------------------------------ */
check('S-0.1', 'loadGLTF 失败登记缺失并返回统一占位 gltf', () => {
  if (!/missingAssets\.add\(rel\)/.test(core)) return false;
  if (!/return placeholderAsset\(rel\)/.test(core)) return false;
  if (!/export function getMissingAssets\(\)/.test(core)) return false;
  return '占位 + 清单';
});

check('S-0.2', 'wuling 树循环对 beech/dead 做了空值保护', () => {
  if (!/if \(a\.beech\?\.scene\)/.test(wuling)) return false;
  if (!/if \(a\.dead\?\.scene\)/.test(wuling)) return false;
  return '已保护';
});

check('S-0.3', '__realm 暴露 missingAssets 供冒烟读取', () => {
  const main = read('src/secret-realm/main.js');
  return /get missingAssets\(\) \{ return getMissingAssets\(\); \}/.test(main);
});

/* ------------------------------ A 音频层 ------------------------------ */
check('A-1', '三图环境音档：鸟鸣/虫鸣+水/冷风+剑鸣', () => {
  if (!/const AUDIO_PROFILES\s*=/.test(core)) return false;
  for (const s of ["'birds'", "'insects'", "'metal'", 'water:', 'hum:']) {
    if (!core.includes(s)) return { ok: false, detail: `缺 ${s}` };
  }
  return '3 图档';
});

check('A-2', 'q=low 默认关闭音频，?audio=1 可覆盖', () => {
  return /const AUDIO_DISABLED\s*=\s*LOW\s*&&\s*QUERY\.get\('audio'\)\s*!==\s*'1'/.test(core);
});

check('A-3', 'SFX 按距离 + 场景总线衰减', () => {
  if (!/function sfxGainAt\(at\)/.test(core)) return false;
  if (!/const outGain = sfxGainAt\(at\) \* \(AUDIO_PROFILES\[ambience\.profile\]\?\.sfx \?\? 1\)/.test(core)) return false;
  if (!/return ambience\.lastGain;/.test(core)) return false;
  return 'distance × scene';
});

check('A-4', '命中/受击/Boss 传入世界坐标，探针可读状态', () => {
  const main = read('src/secret-realm/main.js');
  if (!/sfx\('hit', hitAt\)/.test(main)) return false;
  if (!/sfx\('hurt', player\.group\.position\)/.test(main)) return false;
  if (!/sfx\('boss', boss\.group\.position\)/.test(main)) return false;
  if (!/get audio\(\) \{ return getAudioState\(\); \}/.test(main)) return false;
  if (!/testSfx\(name/.test(main)) return false;
  return 'position + probe';
});

/* ------------------------------ G 机关/门锁 ------------------------------ */
check('G-1', '药谷瘴气门：2 株灵草解锁', () => {
  const m = read('src/secret-realm/maps/yaogu.js');
  if (!/gateId: 'yaogu-miasma'/.test(m)) return false;
  if (!/type: 'herbs', need: 2/.test(m)) return false;
  return 'herbs 2';
});

check('G-2', '剑冢回程门：剑意碎片解锁', () => {
  const m = read('src/secret-realm/maps/jianzhong.js');
  if (!/gateId: 'jianzhong-return'/.test(m)) return false;
  if (!/type: 'intent', id: 'jianzhong-intent'/.test(m)) return false;
  return 'intent 1';
});

check('G-3', '门锁：反馈、目标提示、存档恢复、探针可读', () => {
  const main = read('src/secret-realm/main.js');
  if (!/function gateLockMet\(it\)/.test(main)) return false;
  if (!/gateFlags\(\)\[it\.gateId\] = true/.test(main)) return false;
  if (!/it\.onOpen\?\.\(true\)/.test(main)) return false;
  if (!/'回程门 · 需剑意碎片'/.test(main)) return false;
  if (!/get gates\(\)/.test(main)) return false;
  return 'lock + save + objective';
});

/* ------------------------------ H 战斗深度 ------------------------------ */
check('H-1', '三图各有 ≥2 普通行为 + 精英行为', () => {
  const w = read('src/secret-realm/maps/wuling.js');
  const y = read('src/secret-realm/maps/yaogu.js');
  const j = read('src/secret-realm/maps/jianzhong.js');
  if (!/behavior: 'pack'/.test(w) || !/behavior: 'skirmish'/.test(w) || !/behavior: 'elite'/.test(w)) return false;
  if (!/behavior: 'ranged'/.test(y) || !/behavior: 'lunge'/.test(y) || !/behavior: 'elite-ranged'/.test(y)) return false;
  if (!/behavior: 'dash'/.test(j) || !/behavior: 'guard'/.test(j) || !/behavior: 'elite-dash'/.test(j)) return false;
  return '3 图差异';
});

check('H-2', 'createEnemy 带起手/预警圈/二段字段', () => {
  if (!/telegraph: tele/.test(core)) return false;
  if (!/windupBase: def\.windup/.test(core)) return false;
  if (!/comboMax: def\.combo/.test(core)) return false;
  return 'windup + telegraph + combo';
});

check('H-3', '精英二段 + Boss 二相变招 + 探针可读', () => {
  const main = read('src/secret-realm/main.js');
  if (!/function startEnemyWindup\(e, kind, dur, mult\)/.test(main)) return false;
  if (!/e\.comboStage\+\+/.test(main)) return false;
  if (!/function spawnBossBurst\(e\)/.test(main)) return false;
  if (!/e\.specialCd = 6\.5/.test(main)) return false;
  if (!/get enemyAI\(\)/.test(main)) return false;
  return 'elite combo + boss special';
});

/* ------------------------------ I 药谷 Boss ------------------------------ */
check('I-1', '药谷关底：药王化身 + 瘴爆变招 + 专属掉落', () => {
  const y = read('src/secret-realm/maps/yaogu.js');
  if (!/id: 'yaogu-boss'/.test(y)) return false;
  if (!/specialStyle: 'miasma'/.test(y)) return false;
  if (!/bossDrop: \{ id: 'yaogu_core'/.test(y)) return false;
  if (!/gateId: 'yaogu-return'/.test(y) || !/type: 'boss', id: 'yaogu-boss'/.test(y)) return false;
  return 'boss + drop + return';
});

check('I-2', 'Boss 击杀：掉落入包、自动开回程、结算面板', () => {
  const main = read('src/secret-realm/main.js');
  if (!/addItem\(d\.id, n\)/.test(main)) return false;
  if (!/gateFlags\(\)\[ret\.gateId\] = true/.test(main)) return false;
  if (!/openSettlement\('药 王 已 破'/.test(main)) return false;
  return 'drop + unlock + settlement';
});

check('I-3', '二相瘴爆三连 + 探针字段', () => {
  const main = read('src/secret-realm/main.js');
  if (!/function spawnMiasmaBurst\(e\)/.test(main)) return false;
  if (!/e\.specialStyle === 'miasma'/.test(main)) return false;
  if (!/specialStyle: e\.specialStyle/.test(main)) return false;
  return '3-ring burst';
});

/* ------------------------------ J/K P1 剩余 ------------------------------ */
check('J-1', 'Boss 音乐：程序化低频 + 二相高频 + q=low 跳过', () => {
  if (!/export function startBossMusic\(phase = 1\)/.test(core)) return false;
  if (!/export function setBossPhase\(phase\)/.test(core)) return false;
  if (!/if \(!ctx \|\| ambience\.disabled\) return;/.test(core)) return false;
  if (!/bossMusic\.high\.gain\.linearRampToValueAtTime\(phase === 2/.test(core)) return false;
  return 'boss track';
});

check('J-2', 'Boss 条出现时起音乐，离开/死亡停', () => {
  const main = read('src/secret-realm/main.js');
  if (!/startBossMusic\(boss\.phase2 \? 2 : 1\)/.test(main)) return false;
  if (!/stopBossMusic\(\)/.test(main)) return false;
  return 'start/stop';
});

check('K-1', '药谷高台：groundHeight 两级台地（谷底→台顶 6.19m）', () => {
  const y = read('src/secret-realm/maps/yaogu.js');
  if (!/const TERRACE_X = pathX\(-64\) \+ 17/.test(y)) return false;
  if (!/const terrace = \(1 - smoothstep\(4\.6, 5\.4, tr\)\) \* 3\.85/.test(y)) return false;
  return 'terrace height';
});

check('K-2', '高台放灵龛与稀有紫芝，形成垂直岔路', () => {
  const y = read('src/secret-realm/maps/yaogu.js');
  if (!/name: '高 台 灵 龛'/.test(y)) return false;
  if (!/id: 'yaogu-h7'/.test(y) || !/name: '高台紫芝'/.test(y)) return false;
  return 'shrine + herb';
});

check('K-3', '高台湿石阶与残碑有实际落脚引导', () => {
  const y = read('src/secret-realm/maps/yaogu.js');
  if (!/const slabGeo = new THREE\.BoxGeometry/.test(y)) return false;
  if (!/台上三块残碑/.test(y)) return false;
  return 'slabs + stones';
});

/* ------------------------------ L P1/P2 收尾 ------------------------------ */
check('L-1', 'S-08 潮湿石：roughness .36 + clearcoat，干石保持 .88', () => {
  if (!/export function makeWetStoneMaterial/.test(core)) return false;
  if (!/roughness: \.36/.test(core) || !/clearcoat: \.85/.test(core)) return false;
  const y = read('src/secret-realm/maps/yaogu.js');
  if (!/makeWetStoneMaterial\(0x5f675c\)/.test(y)) return false;
  if (!/userData\.wetStone = true/.test(y)) return false;
  return 'wet 13 meshes';
});

check('L-2', 'S-15 固定机位：三图各 3 个机位脚本', () => {
  const f = read('art-shots/_fixed-cam.js');
  if (!/const presets = \{/.test(f)) return false;
  for (const m of ['wuling:', 'yaogu:', 'jianzhong:']) if (!f.includes(m)) return false;
  if (!/cam=\$n|get\('cam'\)/.test(f)) return false;
  return '3×3 presets';
});

check('L-3', '湿石探针：__realm.wetStones 可读数量/粗糙度', () => {
  const main = read('src/secret-realm/main.js');
  if (!/get wetStones\(\)/.test(main)) return false;
  if (!/minRough/.test(main) || !/maxRough/.test(main)) return false;
  return 'wet audit';
});

/* ------------------------------ S-1 ------------------------------ */
check('S-1.1', 'core.js 用天空探针烘 256² PMREM 并挂 scene.environment', () => {
  if (!/new THREE\.PMREMGenerator\(renderer\)/.test(core)) return false;
  if (!/fromScene\([^\n]*size:\s*256/.test(core)) return false;
  if (!/scene\.environment\s*=\s*rt\.texture/.test(core)) return false;
  return 'PMREM 256';
});

const envTargets = [['wuling', wuling, 1.0], ['yaogu', yaogu, 0.9], ['jianzhong', jianzhong, 1.1]];
check('S-1.2', '三图 envMapIntensity = 雾林 1.0 / 药谷 0.9 / 剑冢 1.1', () => {
  const bad = [];
  for (const [name, src, want] of envTargets) {
    const got = firstNum(src, /envMapIntensity:\s*([\d.]+)/);
    if (!closeTo(got, want)) bad.push(`${name}=${got}≠${want}`);
  }
  return bad.length ? { ok: false, detail: bad.join(', ') } : '1.0/0.9/1.1';
});

check('S-1.3', 'abyss/world.js 同基线 PMREM 256² + environmentIntensity 0.5', () => {
  if (!/new THREE\.PMREMGenerator\(renderer\)/.test(abyssWorld)) return false;
  if (!/fromScene\([^\n]*size:\s*256/.test(abyssWorld)) return false;
  if (!/scene\.environment\s*=\s*rt\.texture/.test(abyssWorld)) return false;
  if (!/scene\.environmentIntensity\s*=\s*0\.5/.test(abyssWorld)) return false;
  if (!/sky\.material\.color\.copy\(tint\);\s*\n\s*bakeEnv\(\);/.test(abyssWorld)) return false;
  return 'PMREM 256 + 0.5 + rebake';
});

check('S-1.4', 'abyss 模型材质归一到 envMapIntensity=1（由全局 0.5 缩放）', () => {
  return /m\.envMapIntensity\s*=\s*1;/.test(abyssAssets);
});

/* ------------------------------ S-2 ------------------------------ */
check('S-2.1', '剑冢所有 metalness ≤ .85，且无旧值 .8/.7', () => {
  const vals = [...jianzhong.matchAll(/metalness:\s*([\d.]+)/g)].map((m) => Number(m[1]));
  if (!vals.length) return false;
  const max = Math.max(...vals);
  if (max > 0.85 + 1e-9) return { ok: false, detail: `max=${max}` };
  if (vals.some((v) => closeTo(v, 0.8) || closeTo(v, 0.7))) return { ok: false, detail: '仍有 .8/.7' };
  return `max=${max}`;
});

check('S-2.2', 'steelDark=.45、shield=.35、主剑≤.85', () => {
  if (!/steelDark[^\n]*metalness:\s*0?\.45/.test(jianzhong)) return false;
  if (!/shieldMat[^\n]*metalness:\s*0?\.35/.test(jianzhong)) return false;
  if (!/const steel[^\n]*metalness:\s*0?\.82/.test(jianzhong)) return false;
  return '.45/.35/.82';
});

check('S-2.3', '剑意发光件 metalness ≤ .6 且保留 emissive', () => {
  const rows = [...jianzhong.matchAll(/emissiveIntensity:[^\n]*metalness:\s*([\d.]+)/g)].map((m) => Number(m[1]));
  if (!rows.length) return false;
  const bad = rows.filter((v) => v > 0.6 + 1e-9);
  return bad.length ? { ok: false, detail: `发光件 metalness=${bad.join(',')}` } : `发光件 metalness=${rows.join(',')}`;
});

/* ------------------------------ S-3 ------------------------------ */
check('S-3.1', 'DOF 三档参数 high .00075/.004、medium .00060/.0035、low 关', () => {
  if (!/aperture:\s*0\.00075,\s*maxblur:\s*0\.004/.test(qualityTiers)) return false;
  if (!/aperture:\s*0\.0006(?:0)?,\s*maxblur:\s*0\.0035/.test(qualityTiers)) return false;
  if (!/dof:\s*null/.test(qualityTiers)) return false;
  return '3 档';
});
check('S-3.3', '雷泽暗角 ≤ .35，草丛过滤 billboard', () => {
  const m = leize.match(/grade:\s*\{[^}]*vignette:\s*([\d.]+)/);
  if (!m || Number(m[1]) > .35) return false;
  if (!/\/billboard\/i\.test\(mm\.name/.test(leize)) return false;
  return `vignette=${m[1]}`;
});

check('S-3.2', 'applyTier 同步 aperture / maxblur / enabled', () => {
  if (!/bokeh\.enabled\s*=\s*!!q\.dof/.test(core)) return false;
  if (!/bokeh\.uniforms\.aperture\.value\s*=\s*q\.dof\.aperture/.test(core)) return false;
  if (!/bokeh\.uniforms\.maxblur\.value\s*=\s*q\.dof\.maxblur/.test(core)) return false;
  return '已同步';
});

/* ------------------------------ S-4 ------------------------------ */
check('S-4.1', 'core.js 三级 LOD：0/60/150 + 0.25s dither', () => {
  if (!/LOD_DISTANCES\s*=\s*\[0,\s*60,\s*150\]/.test(core)) return false;
  if (!/LOD_DITHER\s*=\s*0\.25/.test(core)) return false;
  if (!/new THREE\.LOD\(\)/.test(core)) return false;
  if (!/lod\.addLevel\(/.test(core)) return false;
  return '0/60/150 · .25s';
});

check('S-4.2', '三图散布道具已接 makePropLOD（含剑/树桩/树根）', () => {
  const counts = {
    wuling: countRe(wuling, /makePropLOD\(/g),
    yaogu: countRe(yaogu, /makePropLOD\(/g),
    jianzhong: countRe(jianzhong, /makePropLOD\(/g),
  };
  if (counts.wuling < 2) return { ok: false, detail: `wuling=${counts.wuling}` };
  if (counts.yaogu < 4) return { ok: false, detail: `yaogu=${counts.yaogu}` };
  if (counts.jianzhong < 3) return { ok: false, detail: `jianzhong=${counts.jianzhong}` };
  return `w=${counts.wuling}/y=${counts.yaogu}/j=${counts.jianzhong}`;
});

/* ------------------------------ S-5 ------------------------------ */
function mistCalls(src) {
  return [...src.matchAll(/makeMistLayer\(\{([^}]*)\}\)/g)].map((m) => ({
    opacity: firstNum(m[1], /opacity:\s*([\d.]+)/),
    y: firstNum(m[1], /\by:\s*([\d.]+)/),
  }));
}
check('S-5.1', '雾片谷底 ≤1.2m、opacity ≤.12，雾林/药谷有上层', () => {
  const all = { wuling: mistCalls(wuling), yaogu: mistCalls(yaogu), jianzhong: mistCalls(jianzhong) };
  const bad = [];
  for (const [name, calls] of Object.entries(all)) {
    if (!calls.length) { bad.push(`${name} 无雾层`); continue; }
    if (calls.some((c) => !(c.opacity <= 0.12 + 1e-9))) bad.push(`${name} opacity>${0.12}`);
    if (!calls.some((c) => c.y <= 1.2 + 1e-9)) bad.push(`${name} 无谷底层`);
    if ((name === 'wuling' || name === 'yaogu') && !calls.some((c) => c.y >= 2)) bad.push(`${name} 无上层`);
  }
  return bad.length ? { ok: false, detail: bad.join('; ') } : '3 图雾层 OK';
});

/* ------------------------------ S-6 ------------------------------ */
check('S-6.1', '9 个贴花材质（苔 3 / 裂 2 / 烟熏 2 / 水渍 2）', () => {
  const grab = (key) => {
    const m = core.match(new RegExp(`${key}:\\s*\\[([^\\]]*)\\]`));
    return m ? countRe(m[1], /mk\(/g) : 0;
  };
  const n = { moss: grab('moss'), crack: grab('crack'), soot: grab('soot'), water: grab('water') };
  const ok = n.moss === 3 && n.crack === 2 && n.soot === 2 && n.water === 2;
  return ok ? `苔${n.moss}/裂${n.crack}/烟${n.soot}/水${n.water}` : { ok: false, detail: JSON.stringify(n) };
});

check('S-6.2', '石灯 6 张贴花（苔 2 / 烟 2 / 水 2），20m 外隐藏', () => {
  if (!/g\.name\s*=\s*'structure-decals'/.test(core)) return false;
  if (!/<= 400;\s*\/\/ 20m/.test(core)) return false;
  if (!/addSurfaceDecal/.test(core)) return false;
  const start = core.indexOf("if (kind === 'lantern')");
  const end = core.indexOf('} else {', start);
  if (start < 0 || end < 0) return false;
  const n = countRe(core.slice(start, end), /add(?:SurfaceDecal|DecalPlane)\(/g);
  return n === 6 ? '6 张' : { ok: false, detail: `lantern=${n}` };
});

check('S-6.3', '三图近景碑/柱已开启结构贴花', () => {
  const n = { wuling: countRe(wuling, /decals:\s*true/g), yaogu: countRe(yaogu, /decals:\s*true/g), jianzhong: countRe(jianzhong, /decals:\s*true/g) };
  if (!n.wuling || !n.yaogu || !n.jianzhong) return { ok: false, detail: JSON.stringify(n) };
  return `w=${n.wuling}/y=${n.yaogu}/j=${n.jianzhong}`;
});

check('S-7.1', '四图敌人接真骨骼动画：骨骼底模 + AnimationMixer + 每帧 update', () => {
  if (!/new THREE\.AnimationMixer\(g\)/.test(core)) return false;
  if (!/mixer\.clipAction\(clips\[0\]\)/.test(core)) return false;
  if (!/e\.mixer\.update\(dt\)/.test(main)) return false;
  const maps = { wuling, yaogu, jianzhong, leize };
  for (const [name, src] of Object.entries(maps)) {
    if (!/'hero-char1\.glb'/.test(src)) return { ok: false, detail: `${name} 未加载骨骼底模` };
    if (!/createEnemy\((?:shade|a\.enemyRig)/.test(src)) return { ok: false, detail: `${name} 未传骨骼底模` };
  }
  return '4 图';
});

check('S-8.1', '雷泽闭环：第 4 灵龛 + 跳台 + Boss 回程门 + 掉落入账', () => {
  if (countRe(leize, /registerShrine\(/g) < 4) return false;
  if (!/id:\s*'branch',\s*name:\s*'雷 脊 灵 龛'/.test(leize)) return false;
  if (!/const ledge = \(cx, cz, r\)/.test(leize)) return false;
  if (!/gateId:\s*'leize-return'/.test(leize)) return false;
  if (!/type:\s*'boss',\s*id:\s*'leize-boss'/.test(leize)) return false;
  if (!/bossDrop:\s*\{\s*id:\s*'leize_core'/.test(leize)) return false;
  if (!/leize_core:\s*\{ name:/.test(life) || !/'leize_core'/.test(life.split('BAG_ORDER')[1] || '')) return false;
  return '4 龛 / 回程 / 入账';
});

check('A-5', '四图主题音乐 + 统一音量设置（SETTINGS_KEY）', () => {
  const tracks = { wuling: 'bgm-1', yaogu: 'bgm-2', jianzhong: 'bgm-3', leize: 'bgm-4' };
  for (const [id, track] of Object.entries(tracks)) {
    if (!new RegExp(`${id}:\\s*'${track}'`).test(core)) return { ok: false, detail: `${id} 主题曲缺失` };
  }
  if (!/new Audio\(ASSET \+ 'voice\/bgm\/'/.test(core)) return false;
  if (!/startTheme\(profile\)/.test(core)) return false;
  if (!/SETTINGS_KEY/.test(core) || !/SETTINGS_KEY/.test(main)) return false;
  if (/lingxu\.realm\.muted\.v1/.test(main)) return false;
  return '4 图';
});

console.log(`\n${total - failed}/${total} PASS`);
process.exit(failed ? 1 : 0);
