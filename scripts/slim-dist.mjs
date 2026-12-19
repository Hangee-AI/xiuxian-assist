#!/usr/bin/env node
/**
 * W7-K1 · dist 资源瘦身入口（调用 scripts/slim-dist.py）。
 * 用法：node scripts/slim-dist.mjs [--quality 84] [--audio-quality 3] [--report <json>]
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const py = path.join(root, 'scripts', 'slim-dist.py');
const candidates = [
  process.env.PYTHON,
  'python3',
  'python',
].filter(Boolean);
let cmd = null;
for (const c of candidates) {
  const r = spawnSync(c, ['-c', 'import PIL; print("ok")'], { encoding: 'utf8' });
  if (r.status === 0) { cmd = c; break; }
}
if (!cmd) {
  console.error('✗ 找不到带 Pillow 的 Python（python3/python）。先安装：pip install pillow');
  process.exit(1);
}
const r = spawnSync(cmd, [py, '--root', root, ...process.argv.slice(2)], { stdio: 'inherit' });
process.exit(r.status ?? 1);
