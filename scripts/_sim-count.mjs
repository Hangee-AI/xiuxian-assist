import fs from 'node:fs';
const src = fs.readFileSync(new URL('./sim-life.mjs', import.meta.url), 'utf8')
  .replace("} from '../src/life.js';", "} from '../.tmp-copy/life-wrap.mjs';");
fs.writeFileSync(new URL('./_sim-count-body.mjs', import.meta.url), src + `
process.on('exit', () => {
  const all = globalThis.__EVCOUNT || {};
  const total = Object.values(all).reduce((a,b)=>a+b,0);
  const rows = Object.entries(all).sort((a,b)=>b[1]-a[1]).slice(0,60);
  console.log('=== EVCOUNT === draws', total, 'unique', Object.keys(all).length);
  for (const [k,v] of rows) console.log(String(v).padStart(7), k);
});
`, 'utf8');
await import('./_sim-count-body.mjs');