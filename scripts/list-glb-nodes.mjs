import fs from 'node:fs';

const b = fs.readFileSync(process.argv[2]);
const len = b.readUInt32LE(12);
const json = JSON.parse(b.slice(20, 20 + len).toString('utf8'));
const names = (json.nodes || []).map((n, i) => `${i}:${n.name || '?'}`);
console.log(names.join('\n'));
