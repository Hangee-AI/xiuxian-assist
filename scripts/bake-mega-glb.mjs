#!/usr/bin/env node
/* 把 UE 下载的 gltf + bin + 贴图烘焙成单文件 glb（贴图内嵌）。
 * 不依赖 gltf-transform，直接用 three 的 GLTFExporter 思路手写 GLB 容器。
 * 用法: node scripts/bake-mega-glb.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'public', 'assets', 'mega');
const out = path.join(src, 'glb');
fs.mkdirSync(out, { recursive: true });

const JOBS = [
  ['beech', 'Realistic_Beech_Tree_3D_Vegetation-b9989d64/scene.gltf'],
  ['rocks', 'Cliff_Rock_Boulder_Field-31a6384e/scene.gltf'],
  ['grass', 'Grass_Clumps-e6d0a66a/qmBr2_tier_2.gltf'],
];

function pad4(n) {
  return (4 - (n % 4)) % 4;
}

function bake(name, rel) {
  const file = path.join(src, rel);
  const dir = path.dirname(file);
  const json = JSON.parse(fs.readFileSync(file, 'utf8'));
  const chunks = [];
  let offset = 0;

  // 1) 原 bin 作为第一段
  const binUri = json.buffers?.[0]?.uri;
  if (!binUri) throw new Error(name + ': 没有 bin');
  const bin = fs.readFileSync(path.join(dir, binUri));
  chunks.push(bin);
  offset += bin.length;

  // 2) 图片追加到 bin，并改成 bufferView 引用
  for (const im of json.images || []) {
    const data = fs.readFileSync(path.join(dir, im.uri));
    const pad = pad4(offset);
    if (pad) {
      chunks.push(Buffer.alloc(pad));
      offset += pad;
    }
    const viewIndex = json.bufferViews.length;
    json.bufferViews.push({ buffer: 0, byteOffset: offset, byteLength: data.length });
    chunks.push(data);
    im.bufferView = viewIndex;
    im.mimeType = im.uri.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
    delete im.uri;
    offset += data.length;
  }

  const binChunk = Buffer.concat(chunks);
  json.buffers = [{ byteLength: binChunk.length }];

  // 3) 组装 GLB
  const jsonText = Buffer.from(JSON.stringify(json), 'utf8');
  const jsonPad = pad4(jsonText.length);
  const binPad = pad4(binChunk.length);
  const total = 12 + 8 + jsonText.length + jsonPad + 8 + binChunk.length + binPad;
  const glb = Buffer.alloc(total);
  let p = 0;
  glb.writeUInt32LE(0x46546c67, p); p += 4; // glTF
  glb.writeUInt32LE(2, p); p += 4;
  glb.writeUInt32LE(total, p); p += 4;
  glb.writeUInt32LE(jsonText.length + jsonPad, p); p += 4;
  glb.writeUInt32LE(0x4e4f534a, p); p += 4; // JSON
  jsonText.copy(glb, p); p += jsonText.length;
  if (jsonPad) { glb.fill(0x20, p, p + jsonPad); p += jsonPad; }
  glb.writeUInt32LE(binChunk.length + binPad, p); p += 4;
  glb.writeUInt32LE(0x004e4942, p); p += 4; // BIN
  binChunk.copy(glb, p);

  const dest = path.join(out, name + '.glb');
  fs.writeFileSync(dest, glb);
  console.log(`✓ ${name}.glb  ${(glb.length / 1024 / 1024).toFixed(1)} MB`);
}

for (const [name, rel] of JOBS) {
  try { bake(name, rel); } catch (e) { console.error(`✗ ${name}: ${e.message}`); }
}
