/**
 * 用 Edge headless 给页面拍图，验证 3D 场景与 UI 是否正常。
 *
 * 用法：
 *   node scripts/shot.mjs 输出文件名 [--auto]
 *   node scripts/shot.mjs shot-intro.png          → 开场画面
 *   node scripts/shot.mjs shot-scene.png --auto   → 进入后的地图
 */
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const exec = promisify(execFile);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const args_ = process.argv.slice(2);
const auto = args_.includes('--auto');
const name = args_.find((a) => !a.startsWith('--')) ?? 'shot.png';
const out = path.resolve(root, name);

const file = pathToFileURL(path.join(root, '灵墟.html')).href + (auto ? '#auto' : '');

const args = [
  '--headless=new',
  '--disable-gpu',
  '--enable-unsafe-swiftshader',
  '--hide-scrollbars',
  '--force-device-scale-factor=1',
  '--window-size=1280,800',
  '--virtual-time-budget=7000',
  `--screenshot=${out}`,
  file,
];

try {
  await exec(EDGE, args, { timeout: 90_000 });
} catch (e) {
  // Edge 常以非 0 退出但截图已经写出来了
  if (!e.code) throw e;
}
console.log('shot →', out);
