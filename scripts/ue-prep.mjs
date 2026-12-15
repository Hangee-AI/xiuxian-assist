/**
 * 把心渊现有 GLB 整理成 UE 可直接导入的包：
 *   - 只保留 PNG/JPEG 贴图（不用 WebP），去掉 KHR_mesh_quantization 风险
 *   - 静态资产把轴心烘到“底面中心”，导入后按 End 即可落地
 *   - 蚀念蛛按实际比例放大到 0.95m
 *   - 主角把 Armature 根节点整体抬高 0.9m，使脚底落在 0
 *
 * 用法：node scripts/ue-prep.mjs
 * 输出：ue-import/environment、ue-import/characters、ue-import/ASSET_MANIFEST.csv
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outRoot = path.join(root, 'ue-import');

const KIT = [
  // ---- environment ----
  { src: 'public/assets/tower.glb', dir: 'environment', out: 'tower-pagoda-25m.glb', pivot: 'base', note: '九层八角塔，25m 高，主地标；建议 Nanite' },
  { src: 'public/assets/wall.glb', dir: 'environment', out: 'arena-platform-15m.glb', pivot: 'base', note: '圆形石台，15.6m 直径，可作为秘境主平台' },
  { src: 'public/assets/gate-ruin.glb', dir: 'environment', out: 'gate-ruin-5m.glb', pivot: 'base', note: '残破石门，5.06m 宽，入口/框景' },
  { src: 'public/assets/wall-niche.glb', dir: 'environment', out: 'wall-niche-panel.glb', pivot: 'base', note: '佛龛墙板，0.6×0.85m，墙面模块' },
  { src: 'public/assets/pillar-tall.glb', dir: 'environment', out: 'pillar-tall-2m2.glb', pivot: 'base', note: '完整石柱，2.2m 高' },
  { src: 'public/assets/pillar-broken.glb', dir: 'environment', out: 'pillar-broken-1m8.glb', pivot: 'base', note: '断柱，1.8m 高' },
  { src: 'public/assets/pillar-fallen.glb', dir: 'environment', out: 'pillar-fallen.glb', pivot: 'base', note: '倒塌柱段，横躺 1.2m' },
  { src: 'public/assets/rubble-pile.glb', dir: 'environment', out: 'rubble-pile.glb', pivot: 'base', note: '碎石堆，0.9m 宽' },
  { src: 'public/assets/stele.glb', dir: 'environment', out: 'stele-2m6.glb', pivot: 'base', note: '石碑，2.63m 高' },
  { src: 'public/assets/lantern-stone.glb', dir: 'environment', out: 'lantern-stone-1m5.glb', pivot: 'base', note: '石灯笼，1.5m 高，可配点光' },
  { src: 'public/assets/banner.glb', dir: 'environment', out: 'banner-6m6.glb', pivot: 'base', note: '破损长幡，6.63m；悬挂物，建议手动调轴心' },
  { src: 'public/assets/sword-giant.glb', dir: 'environment', out: 'sword-giant-5m.glb', pivot: 'base', note: '巨剑地标，4.96m 高' },

  // ---- characters ----
  { src: 'public/assets/hero.glb', dir: 'characters', out: 'hero-rigged.glb', pivot: 'hero', note: '主角，Mixamo 骨架 + idle/walk 两段动画；需 IK Retarget' },
  { src: 'C:/Users/18007/Downloads/textured (1).glb', dir: 'characters', out: 'enemy-sword-1m8.glb', pivot: 'base', note: '剑魇，持巨剑的破袍武者；静态网格，无骨骼' },
  { src: 'C:/Users/18007/Downloads/textured (14).glb', dir: 'characters', out: 'enemy-spider-0m95.glb', pivot: 'base', scale: 0.95 / 0.17, note: '蚀念蛛，原始仅 0.17m，已放大到 0.95m；静态网格' },
  { src: 'C:/Users/18007/Downloads/textured.glb', dir: 'characters', out: 'enemy-shade-1m9.glb', pivot: 'base', note: '心影，红眼黑袍亡魂；静态网格' },
  { src: 'C:/Users/18007/Downloads/textured (2).glb', dir: 'characters', out: 'boss-many-arms-2m2.glb', pivot: 'base', note: '多臂心魔 BOSS，2.2m 高；静态网格，建议做雕像或另行绑骨' },
  { src: 'C:/Users/18007/Downloads/textured (13).glb', dir: 'characters', out: 'enemy-hooded-specter-2m2.glb', pivot: 'base', note: '白披风幽影，备选精英怪；静态网格' },
  { src: 'C:/Users/18007/Downloads/textured (16).glb', dir: 'characters', out: 'elite-bones-armor-1m95.glb', pivot: 'base', note: '甲胄骷髅，1.95m；静态网格' },
  { src: 'C:/Users/18007/Downloads/textured (11).glb', dir: 'characters', out: 'elite-beast-bone-2m2.glb', pivot: 'base', note: '枯骨魔，2.2m；静态网格' },
];

/* ---------------- GLB 读写 ---------------- */
function readGlb(buf) {
  if (buf.readUInt32LE(0) !== 0x46546c67) throw new Error('not glb');
  const jsonLen = buf.readUInt32LE(12);
  const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
  const binStart = 20 + jsonLen;
  const binLen = buf.readUInt32LE(binStart);
  const binType = buf.readUInt32LE(binStart + 4);
  if (binType !== 0x004e4942) throw new Error('no BIN chunk');
  const bin = buf.subarray(binStart + 8, binStart + 8 + binLen);
  return { json, bin };
}

function writeGlb(json, bin) {
  const jsonRaw = Buffer.from(JSON.stringify(json), 'utf8');
  const pad = (4 - (jsonRaw.length % 4)) % 4;
  const jsonData = Buffer.concat([jsonRaw, Buffer.alloc(pad, 0x20)]);
  const binData = bin.length % 4 === 0 ? bin : Buffer.concat([bin, Buffer.alloc(4 - (bin.length % 4))]);
  const total = 12 + 8 + jsonData.length + 8 + binData.length;
  const head = Buffer.alloc(12);
  head.writeUInt32LE(0x46546c67, 0);
  head.writeUInt32LE(2, 4);
  head.writeUInt32LE(total, 8);
  const jc = Buffer.alloc(8);
  jc.writeUInt32LE(jsonData.length, 0);
  jc.writeUInt32LE(0x4e4f534a, 4);
  const bc = Buffer.alloc(8);
  bc.writeUInt32LE(binData.length, 0);
  bc.writeUInt32LE(0x004e4942, 4);
  return Buffer.concat([head, jc, jsonData, bc, binData]);
}

/* ---------------- 包围盒（同 glb-scan） ---------------- */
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
function bounds(json) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  const nodes = json.nodes || [];
  const scene = json.scenes?.[json.scene ?? 0];
  const accessors = json.accessors || [];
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
  for (const r of scene?.nodes || []) walk(r, I);
  if (min[0] === Infinity) return null;
  return {
    min,
    max,
    size: max.map((v, i) => v - min[i]),
    center: min.map((v, i) => (v + max[i]) / 2),
  };
}

function count(json) {
  const accessors = json.accessors || [];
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
  return { verts, tris };
}

async function prepare(entry) {
  const src = path.isAbsolute(entry.src) ? entry.src : path.join(root, entry.src);
  const buf = await readFile(src);
  const { json, bin } = readGlb(buf);

  const before = bounds(json);
  const s = entry.scale || 1;

  if (entry.pivot === 'hero') {
    // 主角：两个场景根节点同时上移 0.9m，动画不引用根节点，安全
    const shift = 0.9;
    for (const idx of json.scenes?.[json.scene ?? 0]?.nodes || []) {
      const n = json.nodes[idx];
      const t = n.translation || [0, 0, 0];
      n.translation = [t[0], t[1] + shift, t[2]];
    }
  } else if (entry.pivot === 'base' && json.nodes?.length === 1 && before) {
    const n = json.nodes[0];
    const t = n.translation || [0, 0, 0];
    n.translation = [
      +(t[0] - before.center[0] * s).toFixed(6),
      +(t[1] - before.min[1] * s).toFixed(6),
      +(t[2] - before.center[2] * s).toFixed(6),
    ];
  }
  if (entry.scale && s !== 1 && json.nodes?.length === 1) {
    const n = json.nodes[0];
    const sc = n.scale || [1, 1, 1];
    n.scale = [sc[0] * s, sc[1] * s, sc[2] * s];
  }

  const outDir = path.join(outRoot, entry.dir);
  await mkdir(outDir, { recursive: true });
  const outPath = path.join(outDir, entry.out);
  await writeFile(outPath, writeGlb(json, bin));

  const after = bounds(json);
  const stats = count(json);
  return {
    name: entry.out,
    dir: entry.dir,
    source: entry.src,
    size: after ? after.size.map((v) => +v.toFixed(2)) : null,
    minY: after ? +after.min[1].toFixed(3) : null,
    verts: stats.verts,
    tris: stats.tris,
    textures: (json.images || []).map((i) => i.mimeType || 'uri').join('|'),
    animations: (json.animations || []).map((a) => a.name || '(unnamed)').join('|'),
    extensions: (json.extensionsUsed || []).join('|'),
    note: entry.note,
  };
}

const rows = [];
for (const entry of KIT) {
  try {
    const r = await prepare(entry);
    rows.push(r);
    console.log(
      `ok ${r.dir}/${r.name}  ${r.size ? r.size.join('×') + 'm' : '?'}  minY=${r.minY}  ${r.tris} tris  ${r.textures}`
    );
  } catch (e) {
    console.error('fail', entry.out, e.message);
  }
}

const header = ['file', 'category', 'source', 'size_x_m', 'size_y_m', 'size_z_m', 'min_y_m', 'verts', 'tris', 'textures', 'animations', 'extensions', 'note'];
const csv = [header.join(',')].concat(
  rows.map((r) =>
    [
      r.name,
      r.dir,
      r.source,
      r.size?.[0] ?? '',
      r.size?.[1] ?? '',
      r.size?.[2] ?? '',
      r.minY ?? '',
      r.verts,
      r.tris,
      r.textures,
      r.animations,
      r.extensions,
      r.note,
    ]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`)
      .join(',')
  )
).join('\r\n');
await writeFile(path.join(outRoot, 'ASSET_MANIFEST.csv'), '\uFEFF' + csv, 'utf8');
console.log('\nmanifest:', path.join(outRoot, 'ASSET_MANIFEST.csv'));
