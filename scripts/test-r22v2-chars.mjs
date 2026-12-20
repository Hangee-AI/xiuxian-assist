#!/usr/bin/env node
/**
 * R-22 v2 · B2/B3 角色模型与动作绑定静态门禁：
 * - 五角色 GLB 存在（public/assets/backhill/char/<id>.glb），面数 / 贴图预算内
 * - Mixamo 22 主干骨 + 与 heromask-lite 同一 rest pose（容差 1e-3）
 * - 主角必备 clips；NPC 2–4 动作 + 守塔人/门卫挂 Sword_*
 * - hero.js 仅替换 HERO_URL，出招/施法/闪避参数与 IK 轨迹保留
 * - 旧 hero / 旧影模型有备份
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const charDir = path.join(root, 'public/assets/backhill/char');
const heromask = path.join(root, 'public/assets/models/heromask-lite.glb');

const MAIN_BONES = [
  'Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head',
  'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand',
  'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand',
  'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase',
  'RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase',
];
const REQUIRED_HERO = [
  'idle', 'walk', 'run', 'Sword_Regular_A', 'Sword_Regular_B', 'Sword_Regular_C',
  'Sword_Heavy_Combo', 'CAST_Q', 'CAST_E', 'CAST_R', 'dodge',
];
const NPC_MIN = { 'tower-keeper': 4, gatekeeper: 4, 'lantern-maiden': 4, 'ember-keeper': 4 };
const SPEC = {
  protagonist: { budget: 40000 },
  'tower-keeper': { budget: 20000, clips: ['idle', 'look', 'salute', 'guide', 'Sword_Regular_A', 'Sword_Regular_B', 'Sword_Regular_C'] },
  gatekeeper: { budget: 20000, clips: ['idle', 'look', 'salute', 'guide', 'Sword_Regular_A', 'Sword_Regular_B'] },
  'lantern-maiden': { budget: 20000, clips: ['idle', 'look', 'salute', 'guide'] },
  'ember-keeper': { budget: 20000, clips: ['idle', 'look', 'salute', 'guide'] },
};

let fails = 0;
const ok = (name, cond, extra = '') => {
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${extra ? ' · ' + extra : ''}`);
  if (!cond) fails++;
};

function readGlb(p) {
  const b = fs.readFileSync(p);
  if (b.readUInt32LE(0) !== 0x46546c67) throw new Error('bad glb ' + p);
  const len = b.readUInt32LE(8);
  let off = 12;
  const chunks = [];
  while (off < len) {
    const clen = b.readUInt32LE(off);
    const ctype = b.readUInt32LE(off + 4);
    off += 8;
    chunks.push({ type: ctype, data: b.subarray(off, off + clen) });
    off += clen;
  }
  return { json: JSON.parse(chunks[0].data.toString('utf8')), bin: chunks[1]?.data || Buffer.alloc(0), bytes: b.length };
}

function q2m(q) {
  const [x, y, z, w] = q;
  return [
    [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
    [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
    [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)],
  ];
}
const mul4 = (a, b) => {
  const r = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) r[i][j] += a[i][k] * b[k][j];
  return r;
};
function restWorld(js) {
  const nodes = js.nodes;
  const parent = {};
  nodes.forEach((n, i) => (n.children || []).forEach((c) => (parent[c] = i)));
  const idx = {};
  nodes.forEach((n, i) => (idx[n.name] = i));
  const out = {};
  for (const bn of MAIN_BONES) {
    const k = idx['mixamorig:' + bn];
    if (k === undefined) continue;
    const chain = [];
    for (let c = k; c !== undefined; c = parent[c]) chain.push(c);
    let M = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]];
    for (const ni of chain.reverse()) {
      const n = nodes[ni];
      const R = q2m(n.rotation || [0, 0, 0, 1]);
      const T = n.translation || [0, 0, 0];
      const L = [[R[0][0], R[0][1], R[0][2], T[0]], [R[1][0], R[1][1], R[1][2], T[1]],
        [R[2][0], R[2][1], R[2][2], T[2]], [0, 0, 0, 1]];
      M = mul4(M, L);
    }
    out[bn] = M;
  }
  return out;
}
function pngSize(buf) {
  if (buf.length > 24 && buf[0] === 0x89 && buf[1] === 0x50) return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
  return [0, 0];
}

const hm = readGlb(heromask);
const hmRest = restWorld(hm.json);

for (const [id, spec] of Object.entries(SPEC)) {
  const p = path.join(charDir, id + '.glb');
  ok(`${id} GLB 存在`, fs.existsSync(p), p);
  if (!fs.existsSync(p)) continue;
  const { json: js, bin } = readGlb(p);
  let tris = 0;
  let verts = 0;
  for (const m of js.meshes || []) {
    for (const pr of m.primitives) {
      verts += js.accessors[pr.attributes.POSITION].count;
      tris += (pr.indices !== undefined ? js.accessors[pr.indices].count : js.accessors[pr.attributes.POSITION].count) / 3;
    }
  }
  ok(`${id} 面数预算 ≤${spec.budget}`, tris <= spec.budget, `${tris} tris / ${verts} verts`);
  const skin = js.skins?.[0];
  const jn = (skin?.joints || []).map((i) => js.nodes[i].name.replace('mixamorig:', ''));
  ok(`${id} Mixamo 22 主干骨一致`, jn.length === 22 && MAIN_BONES.every((b) => jn.includes(b)), `${jn.length} joints`);
  const rest = restWorld(js);
  let maxDiff = 0;
  for (const b of MAIN_BONES) {
    if (!rest[b] || !hmRest[b]) { maxDiff = 9; continue; }
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) maxDiff = Math.max(maxDiff, Math.abs(rest[b][i][j] - hmRest[b][i][j]));
  }
  ok(`${id} rest pose 与 heromask 一致`, maxDiff < 1e-3, `maxDiff=${maxDiff.toExponential(2)}`);
  const maxTex = Math.max(0, ...(js.images || []).map((im) => {
    const bv = js.bufferViews[im.bufferView];
    const sz = pngSize(bin.subarray(bv.byteOffset || 0, (bv.byteOffset || 0) + bv.byteLength));
    return Math.max(sz[0], sz[1]);
  }));
  ok(`${id} 贴图 ≤2K`, maxTex > 0 && maxTex <= 2048, `${maxTex}px · ${js.images?.length || 0} maps`);
  const clips = (js.animations || []).map((a) => a.name);
  if (id === 'protagonist') {
    ok('主角必备 clips 齐备', REQUIRED_HERO.every((c) => clips.includes(c)), `缺: ${REQUIRED_HERO.filter((c) => !clips.includes(c))}`);
    ok('主角首 clip 为 idle（实机默认可播）', clips[0] === 'idle');
  } else {
    ok(`${id} NPC 动作 ≥${NPC_MIN[id]}`, clips.length >= NPC_MIN[id], clips.join(','));
    ok(`${id} NPC 动作齐备`, spec.clips.every((c) => clips.includes(c)), `缺: ${spec.clips.filter((c) => !clips.includes(c))}`);
    ok(`${id} 首 clip 为 idle`, clips[0] === 'idle');
  }
}

ok('旧主角模型已备份', fs.existsSync(path.join(charDir, '_backup/hero-old-heromask-lite.glb')));
ok('旧影旧模型已备份', fs.existsSync(path.join(charDir, '_backup/old-shadow-shade.glb')));
ok('旧模型原文件未删除', fs.existsSync(heromask) && fs.existsSync(path.join(root, 'public/assets/abyss/shade.glb')));

const hero = fs.readFileSync(path.join(root, 'src/abyss/hero.js'), 'utf8');
ok('hero.js 指向新主角 GLB', hero.includes("./assets/backhill/char/protagonist.glb"));
ok('hero.js 出招参数保留（A/B/C/重击）', ['dur: 0.43', 'dur: 0.53', 'dur: 0.77', 'dur: 1.02',
  'hitAt: 0.2', 'hitAt: 0.28', 'hitAt: 0.5', 'clipFrom: 2.05', 'clipTo: 3.78', 'clipSpeed: 1.2'].every((s) => hero.includes(s)));
ok('hero.js 施法参数保留（Q/E/R）', ['dur: 0.38', 'dur: 0.72', 'dur: 1.05', 'clipSpeed: 1.72', 'clipSpeed: 0.83', 'clipSpeed: 1.32'].every((s) => hero.includes(s)));
ok('hero.js 闪避 Roll 段与双骨 IK 保留', hero.includes("clip: 'Roll'") && hero.includes('clipFrom: 0.08') && hero.includes('clipTo: 0.85')
  && hero.includes('sampleSlash(') && hero.includes('_poseArms(') && hero.includes('_ikHand'));

const bh = fs.readFileSync(path.join(root, 'src/backhill/main.js'), 'utf8');
ok('backhill 接线新主角与 4 个 NPC 模型', ['backhill/char/protagonist.glb', 'backhill/char/tower-keeper.glb',
  'backhill/char/gatekeeper.glb', 'backhill/char/lantern-maiden.glb', 'backhill/char/ember-keeper.glb'].every((s) => bh.includes(s)));
ok('backhill NPC 动作状态机与旧影接入', ['playNpcAction', 'playGateAction', 'spawnGateShadow', 'trialTick'].every((s) => bh.includes(s)));

console.log(`\nR22V2-CHARS ${fails === 0 ? 'ALL PASS' : fails + ' FAIL'}`);
process.exit(fails === 0 ? 0 : 1);
