/**
 * 把 hero-char1.glb 的蒙皮权重重烘一遍，解决“衣摆碎成尖片”的问题。
 *
 * 原模型的权重是硬绑定：
 *   - 大片衣摆 / 飘带直接 100% 绑在 Hand 骨骼上，手一转就把布片拽成硬板；
 *   - 下摆同时混着 Hips / UpLeg / Leg / Foot，骨与骨交界处几乎没有过渡，
 *     走路时相邻顶点被拉向不同方向，三角面被拉成尖刺。
 *
 * 这里做三件事：
 *   1. 去掉布料上的 Hand / 手指影响（只保留“整块只有手部权重”的顶点，那是真手）；
 *   2. 腰线以下按高度平滑地收拢到 Hips，下摆作为整片裙摆随骨盆走；
 *   3. 全网格做两轮权重平滑，消掉其余硬边界。
 *
 * 用法：node scripts/bake-hero-cloth.mjs [input] [output]
 * 默认就地覆盖 public/assets/hero-char1.glb（原文件已备份到 .tmp-shots/hero-char1.orig.glb）。
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const input = path.resolve(root, process.argv[2] || 'public/assets/hero-char1.glb');
const output = path.resolve(root, process.argv[3] || input);

const buf = fs.readFileSync(input);
const jsonLen = buf.readUInt32LE(12);
const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
const binStart = 20 + jsonLen + 8;
const bin = buf.subarray(binStart);
// 复制一份可写的 BIN，最后重新拼 GLB
const outBin = Buffer.from(bin);

const CT = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
const NC = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
function accInfo(i) {
  const a = json.accessors[i];
  const bv = json.bufferViews[a.bufferView];
  const T = CT[a.componentType];
  const n = NC[a.type];
  const stride = bv.byteStride || T.BYTES_PER_ELEMENT * n;
  const off = (bv.byteOffset || 0) + (a.byteOffset || 0);
  return { a, bv, T, n, stride, off, count: a.count };
}
function readAcc(i) {
  const { T, n, off, count, stride } = accInfo(i);
  const tight = T.BYTES_PER_ELEMENT * n;
  if (stride === tight) return new T(outBin.buffer, outBin.byteOffset + off, count * n);
  const out = new T(count * n);
  for (let k = 0; k < count; k++) {
    const src = new T(outBin.buffer, outBin.byteOffset + off + k * stride, n);
    out.set(src, k * n);
  }
  return out;
}
function writeAcc(i, data) {
  const { T, n, off, count, stride } = accInfo(i);
  const tight = T.BYTES_PER_ELEMENT * n;
  if (stride === tight) {
    new T(outBin.buffer, outBin.byteOffset + off, count * n).set(data);
  } else {
    for (let k = 0; k < count; k++) {
      const dst = new T(outBin.buffer, outBin.byteOffset + off + k * stride, n);
      for (let j = 0; j < n; j++) dst[j] = data[k * n + j];
    }
  }
}

const mesh = json.meshes[0];
const prim = mesh.primitives[0];
const posInfo = accInfo(prim.attributes.POSITION);
const N = posInfo.count;
const pos = readAcc(prim.attributes.POSITION);
const joints = readAcc(prim.attributes.JOINTS_0);
const weights = Float32Array.from(readAcc(prim.attributes.WEIGHTS_0));
const jointsOut = new Uint8Array(joints.length);
jointsOut.set(joints);
const jointNames = json.skins[0].joints.map((j) => json.nodes[j].name);
const hips = jointNames.findIndex((n) => /Hips$/.test(n));
const isHand = (j) => /Hand/.test(jointNames[j] || '');
const isUpper = (j) => /Arm|Hand|Shoulder|Head|Neck/.test(jointNames[j] || '');

console.log('verts', N, 'joints', jointNames.length, 'hips', hips);

/* ---------- 1. 去掉布料上的手部权重 ---------- */
let removed = 0, keptHandOnly = 0;
for (let v = 0; v < N; v++) {
  let rest = 0;
  for (let k = 0; k < 4; k++) {
    const w = weights[v * 4 + k];
    if (w <= 0) continue;
    if (!isHand(joints[v * 4 + k])) rest += w;
  }
  if (rest <= 1e-4) { keptHandOnly++; continue; }
  if (rest >= 0.9999) continue;
  let sum = 0;
  for (let k = 0; k < 4; k++) {
    const j = joints[v * 4 + k];
    if (isHand(j)) weights[v * 4 + k] = 0;
    sum += weights[v * 4 + k];
  }
  if (sum > 0) for (let k = 0; k < 4; k++) weights[v * 4 + k] /= sum;
  removed++;
}
console.log('hand influence removed on', removed, 'verts; kept hand-only', keptHandOnly);

/* ---------- 2. 按“离骨骼多远”区分身体和布料 ----------
 * 这套模型没有真正露出来的手：绑在 Hand / 手指上的顶点全部离手骨 0.5~1.5，
 * 全是挂在袖子上的布条。腿也一样，贴近腿骨的才是腿，离得远的是裙摆。
 * 所以不再“保留手部顶点”，而是把离骨骼较远的布片往躯干上收：
 *   - 离手臂骨越远的布，越多地跟 Spine/Hips 走；
 *   - 离腿骨越远的裙摆，越多地跟 Hips 走；
 *   - 贴近骨骼的真实手臂/腿保持原样。
 */
function inv4Trans(m) {
  const a = [
    [m[0], m[4], m[8], m[12]],
    [m[1], m[5], m[9], m[13]],
    [m[2], m[6], m[10], m[14]],
    [m[3], m[7], m[11], m[15]],
  ];
  const inv = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]];
  for (let c = 0; c < 4; c++) {
    let p = c;
    for (let r = c + 1; r < 4; r++) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r;
    [a[c], a[p]] = [a[p], a[c]];
    [inv[c], inv[p]] = [inv[p], inv[c]];
    const d = a[c][c];
    for (let k = 0; k < 4; k++) { a[c][k] /= d; inv[c][k] /= d; }
    for (let r = 0; r < 4; r++) {
      if (r === c) continue;
      const f = a[r][c];
      for (let k = 0; k < 4; k++) { a[r][k] -= f * a[c][k]; inv[r][k] -= f * inv[c][k]; }
    }
  }
  return [inv[0][3], inv[1][3], inv[2][3]];
}
const ibm = readAcc(json.skins[0].inverseBindMatrices);
const jp = jointNames.map((_, i) => inv4Trans(ibm.subarray(i * 16, i * 16 + 16)));
const jointNodes = json.skins[0].joints;
const nodeParent = new Map();
json.nodes.forEach((n, i) => (n.children || []).forEach((c) => nodeParent.set(c, i)));
const parentJoint = new Int32Array(jointNames.length).fill(-1);
jointNodes.forEach((node, i) => {
  let p = nodeParent.get(node);
  while (p !== undefined) {
    const pi = jointNodes.indexOf(p);
    if (pi >= 0) { parentJoint[i] = pi; break; }
    p = nodeParent.get(p);
  }
});
const segs = [];
parentJoint.forEach((p, i) => { if (p >= 0) segs.push([p, i]); });
const ARM_RE = /Arm|Hand|Shoulder/;
const LEG_RE = /UpLeg|Leg|Foot|Toe/;
function segDist(p, a, b) {
  const abx = b[0] - a[0], aby = b[1] - a[1], abz = b[2] - a[2];
  const apx = p[0] - a[0], apy = p[1] - a[1], apz = p[2] - a[2];
  const den = abx * abx + aby * aby + abz * abz || 1;
  const t = Math.max(0, Math.min(1, (apx * abx + apy * aby + apz * abz) / den));
  return Math.hypot(px(apx, abx, t), px(apy, aby, t), px(apz, abz, t));
}
function px(ap, ab, t) { return ap - ab * t; }
function chainDist(p, re) {
  let md = Infinity;
  for (const [a, b] of segs) {
    if (!re.test(jointNames[a]) && !re.test(jointNames[b])) continue;
    const d = segDist(p, jp[a], jp[b]);
    if (d < md) md = d;
  }
  return md;
}
function smoothStep(x) {
  x = Math.max(0, Math.min(1, x));
  return x * x * (3 - 2 * x);
}
const spine = jointNames.findIndex((n) => /Spine$/.test(n));
const spine1 = jointNames.findIndex((n) => /Spine1$/.test(n));
const spine2 = jointNames.findIndex((n) => /Spine2$/.test(n));
const leftForeArm = jointNames.findIndex((n) => /LeftForeArm$/.test(n));
const rightForeArm = jointNames.findIndex((n) => /RightForeArm$/.test(n));
function torsoForY(y) {
  if (y > 1.15) return spine2 >= 0 ? spine2 : spine1;
  if (y > 0.62) return spine1 >= 0 ? spine1 : spine;
  return hips;
}
function blendTo(v, target, amount) {
  if (!(amount > 0) || target < 0) return;
  const rest = 1 - amount;
  let slot = -1, minSlot = 0, minW = Infinity;
  for (let k = 0; k < 4; k++) {
    const w = weights[v * 4 + k];
    weights[v * 4 + k] *= rest;
    if (jointsOut[v * 4 + k] === target && w > 0) slot = k;
    if (w < minW) { minW = w; minSlot = k; }
  }
  if (slot < 0) {
    slot = minSlot;
    jointsOut[v * 4 + slot] = target;
    weights[v * 4 + slot] = 0;
  }
  weights[v * 4 + slot] += amount;
  let sum = 0;
  for (let k = 0; k < 4; k++) sum += weights[v * 4 + k];
  if (sum > 0) for (let k = 0; k < 4; k++) weights[v * 4 + k] /= sum;
}
let handCloth = 0, armTorso = 0, legTorso = 0, spineTorso = 0;
for (let v = 0; v < N; v++) {
  const p = [pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]];
  const y = p[1];
  // 手部：模型里不存在贴近手骨的真实手部，全部视为袖口/挂布
  let hasHand = false;
  for (let k = 0; k < 4; k++) if (isHand(joints[v * 4 + k]) && weights[v * 4 + k] > 0) hasHand = true;
  if (hasHand) {
    handCloth++;
    const sideLeft = /Left/.test(jointNames[joints[v * 4]] + jointNames[joints[v * 4 + 1]] + jointNames[joints[v * 4 + 2]] + jointNames[joints[v * 4 + 3]]);
    for (let k = 0; k < 4; k++) {
      if (isHand(joints[v * 4 + k])) weights[v * 4 + k] = 0;
    }
    let sum = 0;
    for (let k = 0; k < 4; k++) sum += weights[v * 4 + k];
    if (sum <= 1e-4) {
      jointsOut[v * 4] = sideLeft ? leftForeArm : rightForeArm;
      weights[v * 4] = 1;
      for (let k = 1; k < 4; k++) { jointsOut[v * 4 + k] = hips; weights[v * 4 + k] = 0; }
    } else {
      for (let k = 0; k < 4; k++) weights[v * 4 + k] /= sum;
    }
  }

  // 主导骨骼（手部改绑之后）
  let best = 0, bw = -1;
  for (let k = 0; k < 4; k++) if (weights[v * 4 + k] > bw) { bw = weights[v * 4 + k]; best = k; }
  if (bw <= 0) continue;
  const jname = jointNames[jointsOut[v * 4 + best]] || '';
  if (ARM_RE.test(jname)) {
    const d = chainDist(p, ARM_RE);
    const f = smoothStep((d - 0.3) / 0.7) * 0.85;
    if (f > 0.01) { blendTo(v, torsoForY(y), f); armTorso++; }
  } else if (LEG_RE.test(jname)) {
    const d = chainDist(p, LEG_RE);
    const f = smoothStep((d - 0.35) / 0.6) * 0.9;
    if (f > 0.01) { blendTo(v, hips, f); legTorso++; }
  } else if (/Spine/.test(jname) && y < 0.6) {
    const f = smoothStep((0.6 - y) / 0.5) * 0.55;
    if (f > 0.01) { blendTo(v, hips, f); spineTorso++; }
  }
}
console.log('hand cloth rebound', handCloth, '| arm cloth to torso', armTorso, '| leg cloth to hips', legTorso, '| low spine to hips', spineTorso);

/* ---------- 3. 焊接重复顶点 + 邻接 ---------- */
const groupOf = new Int32Array(N);
const members = [];
const map = new Map();
for (let v = 0; v < N; v++) {
  const key =
    Math.round(pos[v * 3] * 4000) + '_' +
    Math.round(pos[v * 3 + 1] * 4000) + '_' +
    Math.round(pos[v * 3 + 2] * 4000);
  let g = map.get(key);
  if (g === undefined) { g = members.length; map.set(key, g); members.push([]); }
  groupOf[v] = g;
  members[g].push(v);
}
const G = members.length;
console.log('weld groups', G);

const adjSets = Array.from({ length: G }, () => new Set());
const idx = readAcc(prim.indices);
for (let t = 0; t < idx.length; t += 3) {
  const a = groupOf[idx[t]], b = groupOf[idx[t + 1]], c = groupOf[idx[t + 2]];
  if (a !== b) { adjSets[a].add(b); adjSets[b].add(a); }
  if (b !== c) { adjSets[b].add(c); adjSets[c].add(b); }
  if (c !== a) { adjSets[c].add(a); adjSets[a].add(c); }
}
let edgeSum = 0;
const adj = adjSets.map((s) => { edgeSum += s.size; return Array.from(s); });
console.log('adjacency edges', edgeSum >> 1);

/* ---------- 4. 按骨骼 id 聚合组权重 ---------- */
const J = jointNames.length;
const own = new Float32Array(G * 4);
const ownJ = new Uint8Array(G * 4);
for (let g = 0; g < G; g++) {
  const acc = new Float64Array(J);
  for (const v of members[g]) for (let k = 0; k < 4; k++) {
    const w = weights[v * 4 + k];
    if (w > 0) acc[jointsOut[v * 4 + k]] += w;
  }
  let sum = 0;
  for (let j = 0; j < J; j++) sum += acc[j];
  const top = [];
  for (let j = 0; j < J; j++) if (acc[j] > 0) top.push([j, acc[j]]);
  top.sort((a, b) => b[1] - a[1]);
  const top4 = top.slice(0, 4);
  let s4 = 0;
  for (const e of top4) s4 += e[1];
  for (let k = 0; k < 4; k++) {
    if (top4[k]) { own[g * 4 + k] = top4[k][1] / (s4 || 1); ownJ[g * 4 + k] = top4[k][0]; }
    else { own[g * 4 + k] = 0; ownJ[g * 4 + k] = 0; }
  }
}

/* ---------- 5. 两轮权重平滑 ---------- */
const LAMBDA = 0.5;
const ITERS = 2;
let cur = own, curJ = ownJ;
let nxt = new Float32Array(G * 4), nxtJ = new Uint8Array(G * 4);
const scratch = new Float64Array(J);
const touched = [];
for (let it = 0; it < ITERS; it++) {
  for (let g = 0; g < G; g++) {
    const nb = adj[g];
    for (const n of nb) {
      for (let k = 0; k < 4; k++) {
        const w = cur[n * 4 + k];
        if (w > 0) {
          const j = curJ[n * 4 + k];
          if (scratch[j] === 0) touched.push(j);
          scratch[j] += w;
        }
      }
    }
    let tot = 0;
    for (const j of touched) tot += scratch[j];
    // own * (1 - λ)
    const merged = new Float64Array(J);
    for (let k = 0; k < 4; k++) {
      const w = cur[g * 4 + k];
      if (w > 0) merged[curJ[g * 4 + k]] += (1 - LAMBDA) * w;
    }
    if (tot > 0) for (const j of touched) merged[j] += (LAMBDA * scratch[j]) / tot;
    // top 4
    const top = [];
    for (let j = 0; j < J; j++) if (merged[j] > 1e-6) top.push([j, merged[j]]);
    top.sort((a, b) => b[1] - a[1]);
    const top4 = top.slice(0, 4);
    let s = 0;
    for (const e of top4) s += e[1];
    for (let k = 0; k < 4; k++) {
      if (top4[k]) { nxt[g * 4 + k] = top4[k][1] / (s || 1); nxtJ[g * 4 + k] = top4[k][0]; }
      else { nxt[g * 4 + k] = 0; nxtJ[g * 4 + k] = 0; }
    }
    for (const j of touched) scratch[j] = 0;
    touched.length = 0;
  }
  [cur, nxt] = [nxt, cur];
  [curJ, nxtJ] = [nxtJ, curJ];
}
console.log('smoothing done', ITERS, 'x λ=' + LAMBDA);

/* ---------- 6. 写回顶点 ---------- */
let maxErr = 0;
for (let g = 0; g < G; g++) {
  for (const v of members[g]) {
    let sum = 0;
    for (let k = 0; k < 4; k++) {
      jointsOut[v * 4 + k] = curJ[g * 4 + k];
      weights[v * 4 + k] = cur[g * 4 + k];
      sum += weights[v * 4 + k];
    }
    maxErr = Math.max(maxErr, Math.abs(sum - 1));
  }
}
console.log('max weight-sum error', maxErr.toFixed(6));
if (maxErr > 0.001) throw new Error('weights not normalized');

writeAcc(prim.attributes.JOINTS_0, jointsOut);
writeAcc(prim.attributes.WEIGHTS_0, weights);

/* ---------- 7. 重新拼 GLB ---------- */
const jsonBuf = Buffer.from(JSON.stringify(json), 'utf8');
const padJson = (4 - (jsonBuf.length % 4)) % 4;
const jsonChunk = Buffer.concat([jsonBuf, Buffer.alloc(padJson, 0x20)]);
const padBin = (4 - (outBin.length % 4)) % 4;
const binChunk = Buffer.concat([outBin, Buffer.alloc(padBin, 0)]);
const totalLen = 12 + 8 + jsonChunk.length + 8 + binChunk.length;
const header = Buffer.alloc(12);
header.writeUInt32LE(0x46546c67, 0); // glTF
header.writeUInt32LE(2, 4);
header.writeUInt32LE(totalLen, 8);
const jh = Buffer.alloc(8);
jh.writeUInt32LE(jsonChunk.length, 0);
jh.writeUInt32LE(0x4e4f534a, 4); // JSON
const bh = Buffer.alloc(8);
bh.writeUInt32LE(binChunk.length, 0);
bh.writeUInt32LE(0x004e4942, 4); // BIN
const out = Buffer.concat([header, jh, jsonChunk, bh, binChunk]);
fs.writeFileSync(output, out);
console.log('wrote', output, (out.length / 1048576).toFixed(2) + 'MB');
