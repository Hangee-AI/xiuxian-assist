/**
 * 灵墟 · 本地预览包
 * ------------------------------------------------------------
 * 一条命令：build → 挑可玩最小集 → 写启动器/说明 → 打 zip
 *
 * 用法：node scripts/pack.mjs [--full]
 *   默认只装「灵墟主场景 + 2D 命簿」需要的资源（约 2 亿字节）；
 *   --full 连后山/心渊的大型场景资源一起装（1 GB 级，慎用）。
 *
 * 产物：out/灵墟-local-YYYY-MM-DD.zip
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(root, 'dist');
const FULL = process.argv.includes('--full');
const now = new Date();
const pad2 = (n) => String(n).padStart(2, '0');
const DAY = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
const STAGE = path.join(root, 'out', '灵墟-local');
const ZIP = path.join(root, 'out', `灵墟-local-${DAY}.zip`);

// W6-21 / P0-2：与 scripts/publish.sh 的 FORBIDDEN_AUDIO 保持一致；
// 无商用授权凭证的遗留音频不得进本地包，intro-amb.mp3 保留。
const FORBIDDEN_AUDIO = [
  'assets/voice/bgm/bgm-1.mp3',
  'assets/voice/bgm/bgm-2.mp3',
  'assets/voice/bgm/bgm-3.mp3',
  'assets/voice/bgm/bgm-4.mp3',
  'assets/voice/bgm/bgm-5.mp3',
  'assets/voice/bgm/bgm-6.mp3',
  'assets/voice/bgm/battle.mp3',
  'assets/voice/bgm/ending.mp3',
  'assets/music/tiyuan-01.mp3',
  'assets/voice/intro-a-full.mp3',
  'assets/voice/intro-b-full.mp3',
];
const forbiddenAudio = new Set(FORBIDDEN_AUDIO);

const mb = (n) => (n / 1048576).toFixed(1) + ' MB';

/* ------------------------------------------------------------------ *
 * 1. 先构建（构建失败直接停，不拿旧包凑数）
 * ------------------------------------------------------------------ */
console.log('\n[1/4] 构建并校验资源清单');
execFileSync(process.execPath, [path.join(root, 'scripts', 'build-standalone.mjs')], {
  cwd: root,
  stdio: 'inherit',
});
// R-22 v2：后山主入口必须随包，补打 dist/backhill.html + dist/backhill.js
execFileSync(process.execPath, [path.join(root, 'scripts', 'build-backhill.mjs')], {
  cwd: root,
  stdio: 'inherit',
});

/* ------------------------------------------------------------------ *
 * 2. 组包
 * ------------------------------------------------------------------ */
console.log('\n[2/4] 组装本地预览包');
fs.rmSync(STAGE, { recursive: true, force: true });
fs.mkdirSync(STAGE, { recursive: true });

const stat = { files: 0, bytes: 0 };
const missing = [];

function copyFile(rel) {
  if (forbiddenAudio.has(rel)) return;
  const src = path.join(DIST, rel);
  const dst = path.join(STAGE, 'dist', rel);
  if (!fs.existsSync(src)) {
    missing.push(rel);
    return;
  }
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
  stat.files++;
  stat.bytes += fs.statSync(dst).size;
}

function copyDir(rel) {
  const src = path.join(DIST, rel);
  if (!fs.existsSync(src)) {
    missing.push(rel + '/');
    return;
  }
  for (const ent of fs.readdirSync(src, { withFileTypes: true })) {
    const sub = rel + '/' + ent.name;
    if (forbiddenAudio.has(sub)) continue;
    if (ent.isDirectory()) copyDir(sub);
    else if (ent.isFile()) copyFile(sub);
  }
}

// 页面：3D 主场景 + 2D 命簿 + 后山主入口（R-22 v2 起必须进包）
for (const f of ['灵墟.html', 'scenes.html', 'scenes.js', 'backhill.html', 'backhill.js']) copyFile(f);

// GLB：heromanifest.js 里登场的每个节点
for (const f of ['hero.glb', 'gate.glb', 'alchemy.glb', 'sword.glb', 'realm.glb', 'tribulation.glb']) {
  copyFile(`assets/${f}`);
}
// 标题背景 / 场景插画 / 立绘 / 全景 / 序章视频 / 结局 CG
for (const d of ['scenes', 'pano', 'cg', 'hero', 'npc', 'video', 'voice', 'music', 'hdri', 'endings']) {
  copyDir(`assets/${d}`);
}
// 3D 天空全景（只在 manifest 里引用的那一张，不整目录拷 137 MB）
copyFile('assets/world/3FO4K4RLFN2C/3FO4K4RLFN2C-pano.jpg');

if (FULL) {
  for (const d of ['abyss', 'beasts', 'dungeon', 'mega', 'realm', 'models', 'views', 'slice', 'anim']) {
    copyDir(`assets/${d}`);
  }
  for (const f of ['abyss.html', 'abyss.js', 'dungeon.html']) {
    copyFile(f);
  }
}

if (missing.length) {
  console.error('\x1b[31m组包失败：以下资源在 dist 里不存在\x1b[0m');
  for (const m of missing) console.error('  - ' + m);
  process.exit(1);
}
// R-22 v2 硬断言：本地发布包不得包含风回原旧页/产物（petal2d / petal3d / petal*）
const petalLeaks = [];
{
  const walk = (dir) => {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(p);
      else if (/^petal/i.test(ent.name)) petalLeaks.push(path.relative(STAGE, p).split(path.sep).join('/'));
    }
  };
  walk(STAGE);
}
if (petalLeaks.length) {
  console.error('\x1b[31m组包失败：发布包不得包含 petal2d / petal3d / petal* 旧文件\x1b[0m');
  for (const f of petalLeaks) console.error('  - ' + f);
  process.exit(1);
}
for (const f of ['backhill.html', 'backhill.js']) {
  const p = path.join(STAGE, 'dist', f);
  if (!fs.existsSync(p) || fs.statSync(p).size === 0) {
    console.error(`\x1b[31m组包失败：发布包缺少后山主入口 ${f}\x1b[0m`);
    process.exit(1);
  }
}
console.log(`  ✓ ${stat.files} 个文件 · ${mb(stat.bytes)}`);

/* ------------------------------------------------------------------ *
 * 3. 启动器 + 说明
 * ------------------------------------------------------------------ */
console.log('\n[3/4] 写启动器与说明');

// 零依赖服务器随包走
fs.mkdirSync(path.join(STAGE, 'scripts'), { recursive: true });
fs.copyFileSync(path.join(root, 'scripts', 'serve.mjs'), path.join(STAGE, 'scripts', 'serve.mjs'));

// 启动器只用 ASCII，避免不同代码页把中文吞了
const CMD = `@echo off
setlocal
title Lingxu Local Preview
cd /d "%~dp0"
set "NODE_BIN="
where node >nul 2>nul && set "NODE_BIN=node"
if not defined NODE_BIN if exist "C:\\Users\\18007\\.dsh\\dsh-runtimes\\dsh-primary-runtime\\dependencies\\node\\bin\\node.exe" set "NODE_BIN=C:\\Users\\18007\\.dsh\\dsh-runtimes\\dsh-primary-runtime\\dependencies\\node\\bin\\node.exe"
if not defined NODE_BIN (
  echo [!] Node.js not found. Install Node 18+ first, then run this again.
  pause
  exit /b 1
)
echo Starting local preview at http://127.0.0.1:5291/ ...
echo Close this window or press Ctrl+C to stop.
"%NODE_BIN%" "%~dp0scripts\\serve.mjs"
if errorlevel 1 pause
`;
fs.writeFileSync(path.join(STAGE, '启动灵墟.cmd'), CMD, 'utf8');

const README = `灵墟 · 本地预览包（${DAY}）

一、启动
  1. 需要 Windows + Node.js 18 以上（双击会自己找；找不到会提示）
  2. 双击「启动灵墟.cmd」
  3. 浏览器自动打开 http://127.0.0.1:5291/灵墟.html
  4. 关掉黑窗口或按 Ctrl+C 即停止

  不要直接双击 dist/灵墟.html：
  file:// 协议读不了 GLB / 全景图（浏览器 CORS 限制），入墟后模型会退化成程序化替身。

二、存档在哪
  存在浏览器 localStorage，按 origin 分开，本包固定为 http://127.0.0.1:5291
    lingxu.save.v1          2D 命簿的主存档（标题页「继续」读它）
    lingxu.dungeon.last.v1  入墟 / 心渊的回写记录
  查看与备份：F12 → Application → Local Storage → http://127.0.0.1:5291
  注意：换端口等于换了一份新档；清理浏览器站点数据会清档。
  旧存档兼容：没有 life.dungeon 字段的老档会自动补默认值，可直接进游戏。

三、包里有什么
  灵墟.html                3D 主场景（单文件）
  scenes.html / scenes.js  2D 命簿
  assets/                  GLB、天空全景、场景插画、立绘、序章视频
${FULL ? '  含心渊等完整场景资源。' : '  未含：后山/心渊塔的大型场景资源（mega / realm 等），需要完整仓库另行分发。'}
  backhill.html / backhill.js  后山秘境主入口（三界门）

四、其它
  端口固定 5291；想换端口可设环境变量 PORT 后再启动。
  五张基准图回归见工程仓库 docs/screens/${DAY}/。
`;
fs.writeFileSync(path.join(STAGE, '启动说明.txt'), README, 'utf8');

/* ------------------------------------------------------------------ *
 * 4. 打 zip（用项目自带 zipdir，保证条目路径是正斜杠）
 * ------------------------------------------------------------------ */
console.log('\n[4/4] 打 zip');
fs.mkdirSync(path.join(root, 'out'), { recursive: true });
if (fs.existsSync(ZIP)) fs.rmSync(ZIP);
execFileSync(process.execPath, [path.join(root, 'scripts', 'zipdir.mjs'), STAGE, ZIP], {
  cwd: root,
  stdio: 'inherit',
});

const zipMb = mb(fs.statSync(ZIP).size);
console.log('');
console.log(`\x1b[32m✓ 本地预览包已生成\x1b[0m  ${path.relative(root, ZIP).replace(/\\/g, '/')}  ${zipMb}`);
console.log(`  解压后双击「启动灵墟.cmd」→ http://127.0.0.1:5291/灵墟.html`);
console.log('');
