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

/* ---------- 2. 腰线以下收拢到 Hips ---------- */
const WAIST = 0.3, SPAN = 3.0, MAXF = 0.92;
let locked = 0;
for (let v = 0; v < N; v++) {
  let best = 0, bw = -1;
  for (let k = 0; k < 4; k++) {
    const w = weights[v * 4 + k];
    if (w > bw) { bw = w; best = k; }
  }
  if (bw <= 0) continue;
  if (isUpper(joints[v * 4 + best])) continue;
  const y = pos[v * 3 + 1];
  let f = (WAIST - y) / SPAN;
  f = Math.max(0, Math.min(1, f));
  f = f * f * (3 - 2 * f) * MAXF;
  if (f <= 0.001) continue;
  locked++;
  const rest = 1 - f;
  let hasHips = false, sum = 0;
  for (let k = 0; k < 4; k++) {
    const w = weights[v * 4 + k];
    if (w <= 0) continue;
    if (joints[v * 4 + k] === hips) hasHips = true;
  }
  if (!hasHips) {
    // 替换最小的那一档
    let mi = -1, mw = Infinity;
    for (let k = 0; k < 4; k++) {
      if (weights[v * 4 + k] > 0 && weights[v * 4 + k] < mw) { mw = weights[v * 4 + k]; mi = k; }
    }
    if (mi >= 0) { jointsOut[v * 4 + mi] = hips; weights[v * 4 + mi] = 0; }
  }
  for (let k = 0; k < 4; k++) weights[v * 4 + k] *= rest;
  let added = false;
  for (let k = 0; k < 4; k++) {
    if (jointsOut[v * 4 + k] === hips && (weights[v * 4 + k] > 0 || added === false)) {
      if (!added) { weights[v * 4 + k] += f; added = true; }
    }
  }
  for (let k = 0; k < 4; k++) sum += weights[v * 4 + k];
  if (sum > 0) for (let k = 0; k < 4; k++) weights[v * 4 + k] /= sum;
}
console.log('lower-body hips lock on', locked, 'verts');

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
