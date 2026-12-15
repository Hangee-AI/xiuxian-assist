/**
 * 扫描 GLB 头信息，输出扩展、贴图格式、骨骼/动画和网格统计。
 * 用法：node scripts/glb-scan.mjs <file-or-dir> [more...]
 */
import { readFile, stat, readdir } from 'node:fs/promises';
import path from 'node:path';

/* ---- 4x4 矩阵（列主序，glTF 约定） ---- */
const I = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
function mul(a, b) {
  const o = new Array(16).fill(0);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
      for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
  return o;
}
function fromTRS(n) {
  if (n.matrix) return n.matrix.slice();
  const t = n.translation || [0, 0, 0];
  const q = n.rotation || [0, 0, 0, 1];
  const s = n.scale || [1, 1, 1];
  const [x, y, z, w] = q;
  const x2 = x + x, y2 = y + y, z2 = z + z;
  const xx = x * x2, xy = x * y2, xz = x * z2;
  const yy = y * y2, yz = y * z2, zz = z * z2;
  const wx = w * x2, wy = w * y2, wz = w * z2;
  return [
    (1 - (yy + zz)) * s[0], (xy + wz) * s[0], (xz - wy) * s[0], 0,
    (xy - wz) * s[1], (1 - (xx + zz)) * s[1], (yz + wx) * s[1], 0,
    (xz + wy) * s[2], (yz - wx) * s[2], (1 - (xx + yy)) * s[2], 0,
    t[0], t[1], t[2], 1,
  ];
}
function xform(m, p) {
  return [
    m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12],
    m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13],
    m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14],
  ];
}

async function scan(file) {
  const buf = await readFile(file);
  if (buf.readUInt32LE(0) !== 0x46546c67) throw new Error('not glb');
  const jsonLen = buf.readUInt32LE(12);
  const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));

  const accessors = json.accessors || [];

  /* 世界包围盒：遍历默认场景，拼节点矩阵 */
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  const nodes = json.nodes || [];
  const scene = json.scenes?.[json.scene ?? 0];
  function walk(idx, parent) {
    const node = nodes[idx];
    if (!node) return;
    const world = mul(parent, fromTRS(node));
    if (node.mesh != null) {
      for (const p of json.meshes[node.mesh].primitives || []) {
        const acc = accessors[p.attributes?.POSITION];
        if (!acc?.min || !acc?.max) continue;
        for (const cx of [acc.min[0], acc.max[0]])
          for (const cy of [acc.min[1], acc.max[1]])
            for (const cz of [acc.min[2], acc.max[2]]) {
              const w = xform(world, [cx, cy, cz]);
              for (let i = 0; i < 3; i++) {
                if (w[i] < min[i]) min[i] = w[i];
                if (w[i] > max[i]) max[i] = w[i];
              }
            }
      }
    }
    for (const c of node.children || []) walk(c, world);
  }
  for (const root of scene?.nodes || []) walk(root, I);
  const size = min[0] === Infinity ? null : max.map((v, i) => +(v - min[i]).toFixed(2));
  const bmin = min[0] === Infinity ? null : min.map((v) => +v.toFixed(2));
  const center = bmin ? bmin.map((v, i) => +(v + size[i] / 2).toFixed(2)) : null;
  const pivot = bmin ? [-center[0], -bmin[1], -center[2]].map((v) => +v.toFixed(2)) : null;

  const images = (json.images || []).map((img) => img.mimeType || (img.uri ? 'uri' : 'unknown'));
  let verts = 0;
  let tris = 0;
  for (const mesh of json.meshes || []) {
    for (const p of mesh.primitives || []) {
      const pos = accessors[p.attributes?.POSITION];
      if (pos) verts += pos.count || 0;
      if (p.indices != null) tris += Math.floor((accessors[p.indices]?.count || 0) / 3);
      else if (pos) tris += Math.floor((pos.count || 0) / 3);
    }
  }
  const imgCounts = images.reduce((m, t) => ((m[t] = (m[t] || 0) + 1), m), {});
  return {
    file: path.basename(file),
    mb: +(buf.length / 1048576).toFixed(2),
    extensions: json.extensionsUsed || [],
    images: imgCounts,
    materials: (json.materials || []).length,
    meshes: (json.meshes || []).length,
    nodes: (json.nodes || []).length,
    skins: (json.skins || []).length,
    animations: (json.animations || []).map((a) => a.name || '(unnamed)'),
    verts,
    tris,
    size,
    bmin,
    center,
    pivot,
  };
}

const args = process.argv.slice(2);
const files = [];
for (const arg of args) {
  try {
    const s = await stat(arg);
    if (s.isDirectory()) {
      for (const f of await readdir(arg)) if (f.toLowerCase().endsWith('.glb')) files.push(path.join(arg, f));
    } else files.push(arg);
  } catch {
    console.error('skip', arg);
  }
}

const rows = [];
for (const f of files) {
  try {
    rows.push(await scan(f));
  } catch (e) {
    rows.push({ file: path.basename(f), error: String(e.message || e) });
  }
}
for (const r of rows) console.log(JSON.stringify(r));
