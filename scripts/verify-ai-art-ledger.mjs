#!/usr/bin/env node
/* W8-D1 复核：AI-ART-LEDGER-v3.md 逐条表 ↔ L-02-rights-ledger.json 88 条 BLOCKED
 * 校验：88 条双向覆盖、必填字段、处置分布、附录字节/sha256、源文件字节/sha256、A-21 同步标记
 * 用法：node scripts/verify-ai-art-ledger.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = process.cwd();
const LEDGER_JSON = 'docs/packaging/L-02-rights-ledger.json';
const V3_MD = 'docs/packaging/AI-ART-LEDGER-v3.md';
const A21_MD = 'docs/packaging/A-21-rights-ledger.md';
const ALLOWED = new Set(['可发布', '需标注', '替换', '留待用户提交']);
const EXPECTED_DISPOSITION = {
  w7_b1: { value: '留待用户提交', count: 12 },
  w7_b2: { value: '需标注', count: 60 },
  w7_b3: { value: '需标注', count: 16 },
};
const EXPECTED_TOTAL_BYTES = 15408128;

const errors = [];
const fail = (msg) => errors.push(msg);
const stripTicks = (s) => String(s || '').trim().replace(/^`|`$/g, '');
const sha256 = (abs) => crypto.createHash('sha256').update(fs.readFileSync(abs)).digest('hex');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

let ledger;
try {
  ledger = JSON.parse(read(LEDGER_JSON));
} catch (e) {
  console.error(JSON.stringify({ pass: false, errors: [`read ${LEDGER_JSON}: ${e.message}`] }, null, 2));
  process.exit(1);
}
if (!fs.existsSync(path.join(ROOT, V3_MD))) {
  console.error(JSON.stringify({ pass: false, errors: [`missing ${V3_MD}`] }, null, 2));
  process.exit(1);
}
const v3 = read(V3_MD);
const blocked = (ledger.assets || []).filter((a) => a.clearance === 'BLOCKED');
const blockedByPath = new Map(blocked.map((a) => [a.path, a]));

if (blocked.length !== 88) fail(`L-02 BLOCKED count ${blocked.length} != 88`);
const groupCounts = {};
for (const a of blocked) groupCounts[a.group] = (groupCounts[a.group] || 0) + 1;
for (const [g, exp] of Object.entries(EXPECTED_DISPOSITION)) {
  if (groupCounts[g] !== exp.count) fail(`L-02 group ${g} count ${groupCounts[g]} != ${exp.count}`);
}
const totalBytes = blocked.reduce((s, a) => s + a.bytes, 0);
if (totalBytes !== EXPECTED_TOTAL_BYTES) fail(`L-02 BLOCKED bytes ${totalBytes} != ${EXPECTED_TOTAL_BYTES}`);

/* 逐条处置表：| # | 组 | 路径 | 来源 | 当前状态 | 用途 | 处置 | 依据 | 剩余风险 | */
const rows = [];
for (const line of v3.split(/\r?\n/)) {
  if (!/^\|\s*\d+\s*\|\s*W7-B[123]\s*\|/.test(line)) continue;
  const cells = line.split('|').slice(1, -1).map((s) => s.trim());
  if (cells.length !== 9) {
    fail(`row columns ${cells.length} != 9: ${line.slice(0, 80)}`);
    continue;
  }
  rows.push({
    num: Number(cells[0]),
    groupLabel: cells[1],
    path: stripTicks(cells[2]),
    source: cells[3],
    status: cells[4],
    usage: cells[5],
    disposition: cells[6],
    basis: cells[7],
    risk: cells[8],
  });
}
if (rows.length !== 88) fail(`v3 ledger table rows ${rows.length} != 88`);

const seen = new Set();
const actualDisposition = { 可发布: 0, 需标注: 0, 替换: 0, 留待用户提交: 0 };
const groupLabelMap = { 'W7-B1': 'w7_b1', 'W7-B2': 'w7_b2', 'W7-B3': 'w7_b3' };
for (const r of rows) {
  if (seen.has(r.path)) fail(`duplicate path in v3 table: ${r.path}`);
  seen.add(r.path);
  if (!blockedByPath.has(r.path)) fail(`v3 path not in L-02 BLOCKED: ${r.path}`);
  for (const [k, v] of Object.entries({ source: r.source, status: r.status, usage: r.usage, disposition: r.disposition, basis: r.basis, risk: r.risk })) {
    if (!v) fail(`empty ${k} for ${r.path}`);
  }
  if (!ALLOWED.has(r.disposition)) fail(`invalid disposition ${r.disposition} for ${r.path}`);
  else actualDisposition[r.disposition] += 1;
  const g = groupLabelMap[r.groupLabel];
  if (!g) fail(`unknown group ${r.groupLabel} for ${r.path}`);
  else {
    if (blockedByPath.get(r.path)?.group !== g) fail(`group mismatch for ${r.path}: v3=${r.groupLabel}, L-02=${blockedByPath.get(r.path)?.group}`);
    if (r.disposition !== EXPECTED_DISPOSITION[g].value) fail(`disposition for ${r.path} is ${r.disposition}, expected ${EXPECTED_DISPOSITION[g].value}`);
  }
  if (!/BLOCKED/.test(r.status)) fail(`status for ${r.path} does not retain BLOCKED`);
  if (!/sha256 见附录 A/.test(r.basis)) fail(`basis for ${r.path} missing appendix reference`);
}
for (const p of blockedByPath.keys()) if (!seen.has(p)) fail(`L-02 BLOCKED path missing from v3 table: ${p}`);

/* 附录 A：| # | 路径 | 字节 | sha256 | */
const appendix = new Map();
for (const line of v3.split(/\r?\n/)) {
  if (!/^\|\s*\d+\s*\|\s*`public\/assets\//.test(line)) continue;
  const cells = line.split('|').slice(1, -1).map((s) => s.trim());
  if (cells.length !== 4) {
    fail(`appendix columns ${cells.length} != 4: ${line.slice(0, 80)}`);
    continue;
  }
  const p = stripTicks(cells[1]);
  const bytes = Number(cells[2]);
  const hash = stripTicks(cells[3]);
  if (appendix.has(p)) fail(`duplicate appendix path: ${p}`);
  appendix.set(p, { bytes, sha256: hash });
}
if (appendix.size !== 88) fail(`appendix rows ${appendix.size} != 88`);

const fileMismatch = [];
for (const a of blocked) {
  const ap = appendix.get(a.path);
  if (!ap) { fail(`appendix missing ${a.path}`); continue; }
  if (ap.bytes !== a.bytes) fail(`appendix bytes mismatch ${a.path}`);
  if (ap.sha256 !== a.sha256) fail(`appendix sha256 mismatch ${a.path}`);
  const abs = path.join(ROOT, a.path);
  if (!fs.existsSync(abs)) { fail(`file missing: ${a.path}`); continue; }
  const st = fs.statSync(abs);
  const h = sha256(abs);
  if (st.size !== a.bytes || h !== a.sha256) fileMismatch.push({ path: a.path, size: st.size, ledger_bytes: a.bytes, hash: h, ledger_sha256: a.sha256 });
}
if (fileMismatch.length) fail(`source file mismatch: ${fileMismatch.length}`);

/* A-21 同步标记 */
let a21 = '';
if (!fs.existsSync(path.join(ROOT, A21_MD))) fail(`missing ${A21_MD}`);
else {
  a21 = read(A21_MD);
  if (!a21.includes('AI-ART-LEDGER-v3.md')) fail('A-21 missing link to AI-ART-LEDGER-v3.md');
  if (!a21.includes('W8-D1')) fail('A-21 missing W8-D1 sync marker');
  if (!/88\s*条/.test(a21)) fail('A-21 missing 88 条 sync mention');
  for (const token of ['可发布 0', '需标注 76', '替换 0', '留待用户提交 12']) {
    if (!a21.includes(token)) fail(`A-21 missing disposition summary: ${token}`);
  }
}

const expected = { 可发布: 0, 需标注: 76, 替换: 0, 留待用户提交: 12 };
for (const [k, v] of Object.entries(expected)) {
  if (actualDisposition[k] !== v) fail(`disposition ${k} count ${actualDisposition[k]} != ${v}`);
}

const result = {
  task: 'W8-D1 verify-ai-art-ledger',
  generated_at: new Date().toISOString(),
  ledger: LEDGER_JSON,
  document: V3_MD,
  blocked_total: blocked.length,
  group_counts: groupCounts,
  blocked_bytes: totalBytes,
  rows_in_v3: rows.length,
  appendix_rows: appendix.size,
  dispositions: actualDisposition,
  source_files_checked: blocked.length,
  source_file_mismatch: fileMismatch,
  a21_synced: errors.every((e) => !e.includes('A-21')),
  errors,
  pass: errors.length === 0,
};
process.stdout.write(JSON.stringify(result, null, 2) + '\n');
process.exit(result.pass ? 0 : 1);
