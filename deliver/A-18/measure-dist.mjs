#!/usr/bin/env node
/**
 * 灵墟 · A-18 静态包体测量（在完整工作区执行；本 clone 无 dist/ 时输出 BLOCKED）
 * 用法：
 *   node deliver/A-18/measure-dist.mjs            # 默认量仓库根下 dist / dist-share / public/assets
 *   node deliver/A-18/measure-dist.mjs --root /path/to/full-workspace
 * 输出：<root>/deliver/A-18/results/static-dist.json + 控制台 Markdown 表
 * 指标：总大小（≤400MB 预算）、文件数、按目录/扩展名分布、Top 20 大文件、单文件 >5MB 清单
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const argVal = (f) => { const i = argv.indexOf(f); return i >= 0 ? argv[i + 1] : null; };
const ROOT = path.resolve(argVal('--root') || path.resolve(__dirname, '../..'));
const OUT = path.join(ROOT, 'deliver', 'A-18', 'results');
const BUDGET = 400 * 1024 * 1024;
const TEXT_EXT = new Set(['.js', '.mjs', '.css', '.html', '.json', '.svg', '.txt', '.md']);
const MIME_GROUP = {
  '.html': 'html', '.js': 'js', '.mjs': 'js', '.css': 'css', '.json': 'json',
  '.png': 'image', '.jpg': 'image', '.jpeg': 'image', '.webp': 'image', '.gif': 'image', '.svg': 'image', '.avif': 'image',
  '.woff2': 'font', '.woff': 'font', '.ttf': 'font', '.otf': 'font',
  '.mp3': 'audio', '.ogg': 'audio', '.wav': 'audio', '.m4a': 'audio',
  '.mp4': 'video', '.webm': 'video',
  '.glb': 'model', '.gltf': 'model', '.bin': 'model', '.ply': 'model', '.spz': 'model',
  '.wasm': 'wasm',
};

function walk(dir, acc = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, acc);
    else if (ent.isFile()) {
      const st = fs.statSync(p);
      acc.push({ path: p, rel: path.relative(ROOT, p), bytes: st.size, ext: path.extname(ent.name).toLowerCase() });
    }
  }
  return acc;
}
function fmtMB(n) { return (n / 1024 / 1024).toFixed(2) + ' MB'; }
function gzipSize(file, bytes) {
  if (bytes > 8 * 1024 * 1024) return null;
  try { return zlib.gzipSync(fs.readFileSync(file), { level: 6 }).length; } catch { return null; }
}

const targets = ['dist', 'dist-share', 'public/assets', 'assets'].map((d) => path.join(ROOT, d));
const existing = targets.filter((d) => fs.existsSync(d) && fs.statSync(d).isDirectory());
const report = {
  measuredAt: new Date().toISOString(),
  root: ROOT,
  budgetBytes: BUDGET,
  targets: {},
  missing: targets.filter((d) => !existing.includes(d)).map((d) => path.relative(ROOT, d)),
  blocked: existing.length === 0,
};
let allBytes = 0;
const allFiles = [];
for (const dir of existing) {
  const files = walk(dir);
  const bytes = files.reduce((a, f) => a + f.bytes, 0);
  allBytes += bytes;
  allFiles.push(...files);
  report.targets[path.relative(ROOT, dir)] = { bytes, files: files.length, mb: +(bytes / 1048576).toFixed(2) };
}
if (report.blocked) {
  report.note = 'BLOCKED：未找到 dist/、dist-share/、public/assets/ 或 assets/。请在有素材的完整工作区执行 npm run build:all 后再跑本脚本。';
} else {
  const byGroup = {};
  const byExt = {};
  for (const f of allFiles) {
    const g = MIME_GROUP[f.ext] || 'other';
    byGroup[g] = byGroup[g] || { files: 0, bytes: 0 };
    byGroup[g].files++;
    byGroup[g].bytes += f.bytes;
    byExt[f.ext || '(none)'] = byExt[f.ext || '(none)'] || { files: 0, bytes: 0 };
    byExt[f.ext || '(none)'].files++;
    byExt[f.ext || '(none)'].bytes += f.bytes;
  }
  const top = [...allFiles].sort((a, b) => b.bytes - a.bytes).slice(0, 20).map((f) => ({
    rel: f.rel, bytes: f.bytes, mb: +(f.bytes / 1048576).toFixed(2),
    gzipBytes: TEXT_EXT.has(f.ext) ? gzipSize(f.path, f.bytes) : null,
  }));
  report.totalBytes = allBytes;
  report.totalMB = +(allBytes / 1048576).toFixed(2);
  report.totalFiles = allFiles.length;
  report.underBudget = allBytes <= BUDGET;
  report.overBudgetByMB = allBytes > BUDGET ? +((allBytes - BUDGET) / 1048576).toFixed(2) : 0;
  report.byGroup = Object.fromEntries(Object.entries(byGroup).sort((a, b) => b[1].bytes - a[1].bytes).map(([k, v]) => [k, { ...v, mb: +(v.bytes / 1048576).toFixed(2) }]));
  report.byExt = Object.fromEntries(Object.entries(byExt).sort((a, b) => b[1].bytes - a[1].bytes).map(([k, v]) => [k, { ...v, mb: +(v.bytes / 1048576).toFixed(2) }]));
  report.top20 = top;
  report.over5MB = allFiles.filter((f) => f.bytes > 5 * 1024 * 1024).sort((a, b) => b.bytes - a.bytes).map((f) => ({ rel: f.rel, mb: +(f.bytes / 1048576).toFixed(2) }));
}
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'static-dist.json'), JSON.stringify(report, null, 2), 'utf8');
console.log('A-18 静态包体测量 @', ROOT);
if (report.blocked) {
  console.log('BLOCKED：', report.note);
  console.log('缺失目录：', report.missing.join(', '));
} else {
  console.log(`总计：${report.totalMB} MB / ${report.totalFiles} 个文件 / 预算 ${fmtMB(BUDGET)} → ${report.underBudget ? 'PASS' : 'FAIL(+' + report.overBudgetByMB + ' MB)'}`);
  for (const [d, v] of Object.entries(report.targets)) console.log(`- ${d}: ${v.mb} MB (${v.files} files)`);
  console.log('\n| 扩展名 | 文件数 | 体积 |\n|---|---:|---:|');
  for (const [k, v] of Object.entries(report.byExt)) console.log(`| ${k} | ${v.files} | ${v.mb} MB |`);
  console.log('\n| Top 20 大文件 | 体积 | gzip |\n|---|---:|---:|');
  for (const f of report.top20) console.log(`| ${f.rel} | ${f.mb} MB | ${f.gzipBytes ? (f.gzipBytes / 1024).toFixed(0) + ' KB' : '—'} |`);
}
