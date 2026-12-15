/* 拉取 pixelfx 全量源码到 vendor：按 GitHub 树清单补全缺失文件 */
import { readFile, mkdir, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const TREE = 'C:\\Users\\18007\\AppData\\Local\\Temp\\pixelfx-tree.json';
const DEST = 'C:\\Users\\18007\\Documents\\deepseek-harness\\default-workspace\\lingxu\\vendor\\pixelfx';
const RAW = 'https://cdn.jsdelivr.net/gh/patch-gg/pixelfx@main/';

const tree = JSON.parse(await readFile(TREE, 'utf8'));
const files = tree.tree
  .filter((e) => e.type === 'blob')
  .filter((e) => /^src\/(fx|core)\/.*\.js$/.test(e.path))
  .map((e) => e.path);

const missing = [];
for (const p of files) {
  try { const s = await stat(join(DEST, p)); if (s.size > 0) continue; } catch {}
  missing.push(p);
}
console.log(`清单 ${files.length} 个，缺 ${missing.length} 个`);

let ok = 0; const fail = [];
let i = 0;
async function worker() {
  while (i < missing.length) {
    const p = missing[i++];
    try {
      const r = await fetch(RAW + p);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const buf = Buffer.from(await r.arrayBuffer());
      const out = join(DEST, p);
      await mkdir(dirname(out), { recursive: true });
      await writeFile(out, buf);
      ok++;
    } catch (e) { fail.push(p + ' :: ' + e.message); }
  }
}
await Promise.all(Array.from({ length: 10 }, worker));
console.log(`下载完成 ${ok} 个，失败 ${fail.length}`);
if (fail.length) console.log(fail.slice(0, 20).join('\n'));
