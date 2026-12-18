import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execSync } from 'node:child_process';

const DIST = '/workspace/build-d73/dist';
const BASE = 'https://xiuxian1-a10.pages.dev';
const files = execSync(`cd ${DIST} && find . -type f | sed 's#^\\./##' | sort`).toString().trim().split('\n');
const sha = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const localSha = {};
for (const f of files) {
  localSha[f] = { sha: sha(fs.readFileSync(path.join(DIST, f))), size: fs.statSync(path.join(DIST, f)).size };
}
const results = [];
let idx = 0;
async function worker() {
  while (idx < files.length) {
    const f = files[idx++];
    const url = BASE + '/' + f.split('/').map(encodeURIComponent).join('/');
    let status = 0, len = 0, h = null, ct = '', finalUrl = url, err = '';
    try {
      const res = await fetch(url, { redirect: 'follow' });
      status = res.status; ct = res.headers.get('content-type') || ''; finalUrl = res.url;
      const buf = Buffer.from(await res.arrayBuffer());
      len = buf.length; h = sha(buf);
    } catch (e) { err = String(e); }
    results.push({ file: f, status, len, localLen: localSha[f].size, match: h === localSha[f].sha, localSha: localSha[f].sha, onlineSha: h, ct, finalUrl: finalUrl === url ? '' : finalUrl, err });
  }
}
await Promise.all(Array.from({ length: 6 }, worker));
results.sort((a, b) => a.file.localeCompare(b.file));
fs.writeFileSync('/tmp/tools/online_compare.json', JSON.stringify(results, null, 2));
const match = results.filter((r) => r.match);
const diff = results.filter((r) => !r.match);
console.log('TOTAL', results.length, 'MATCH', match.length, 'DIFF', diff.length);
for (const r of diff) console.log('DIFF', r.file, 'local', r.localLen, 'online', r.status, r.len, r.err || '', r.finalUrl || '');
