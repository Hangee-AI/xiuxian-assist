import fs from 'node:fs';

const file = process.argv[2];
const b = fs.readFileSync(file);
const len = b.readUInt32LE(12);
const json = JSON.parse(b.slice(20, 20 + len).toString('utf8'));
console.log('file:', file);
console.log('animations:', (json.animations || []).map((a) => a.name));
console.log('meshes:', (json.meshes || []).length, 'nodes:', (json.nodes || []).length, 'skins:', (json.skins || []).length);
console.log('images:', (json.images || []).length, 'materials:', (json.materials || []).length);
console.log('extensionsUsed:', json.extensionsUsed);
console.log('accessors:', (json.accessors || []).length);
if (json.animations) {
  for (const a of json.animations) {
    const times = a.samplers.map((s) => json.accessors[s.input]).filter(Boolean);
    const max = Math.max(...times.map((t) => (t.max && t.max[0]) || 0));
    console.log('  clip', a.name, 'duration', max.toFixed(2), 'channels', a.channels.length);
  }
}
