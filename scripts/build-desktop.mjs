#!/usr/bin/env node
/**
 * 《灵墟》桌面版打包：electron-builder，Windows x64，产物落 release/。
 *
 * 前置：dist/ 已由完整工作区构建（vite build + build-viewer / build:all）。
 * 本脚本只做「检查 dist → 调 electron-builder」，不触发 vite / 其它 build-*。
 *
 * 用法：
 *   node scripts/build-desktop.mjs              # NSIS 安装包（默认）
 *   node scripts/build-desktop.mjs --portable   # 免安装单文件 exe
 *   node scripts/build-desktop.mjs --dir        # 只出解包目录，自己跑 electron 冒烟
 *
 * 不进包的：node_modules、src/、docs/、public/、android-app/、release/、token、keystore。
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(root, 'dist');
const pkgPath = path.join(root, 'package.json');
const args = new Set(process.argv.slice(2));

const log = (s = '') => console.log(s);
const ok = (s) => log(`  \x1b[32m✓\x1b[0m ${s}`);
const bad = (s) => log(`  \x1b[31m✗\x1b[0m ${s}`);
const warn = (s) => log(`  \x1b[33m!\x1b[0m ${s}`);

if (args.has('--help') || args.has('-h')) {
  log('用法：node scripts/build-desktop.mjs [--portable] [--dir]');
  log('  --portable  打免安装 exe（默认打 NSIS 安装包）');
  log('  --dir       只出 release/win-unpacked 解包目录，不生成安装器');
  process.exit(0);
}

/* 1. 前置检查 ------------------------------------------------------------ */
log('[1/3] 检查构建前置');

let pkg;
try {
  pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
} catch (error) {
  bad(`读不到 package.json：${error.message}`);
  process.exit(1);
}

const indexHtml = path.join(distDir, 'index.html');
if (!existsSync(indexHtml)) {
  bad('dist/index.html 不存在，桌面壳没有页面可加载。');
  log('');
  log('  桌面版用的是网页构建产物，先在完整工作区（有素材/依赖）里跑：');
  log('    npm run build        # vite 出 dist/index.html + 首页资源');
  log('    npm run build:viewer # 出 dist/scenes.html、panorama.html 等子页');
  log('  或者一次跑全量：npm run build:all');
  log('');
  log('  clone 快照里没有 dist/，这一步在快照里必然失败（不是脚本 bug）。');
  process.exit(1);
}
const indexSize = statSync(indexHtml).size;
if (indexSize < 1024) warn(`dist/index.html 只有 ${indexSize} B，可能不是完整构建产物`);
else ok(`dist/index.html（${(indexSize / 1024).toFixed(1)} KB）`);

for (const page of ['scenes.html', 'panorama.html']) {
  if (existsSync(path.join(distDir, page))) ok(`dist/${page}`);
  else warn(`dist/${page} 缺失：标题页能开，但对应入口会 404（先跑 npm run build:viewer）`);
}

if (pkg.main !== 'desktop/main.cjs') {
  bad(`package.json 的 main 应为 desktop/main.cjs，当前是 ${JSON.stringify(pkg.main)}`);
  process.exit(1);
}
ok('package.json main = desktop/main.cjs');

if (!pkg.devDependencies || !pkg.devDependencies.electron) {
  bad('package.json 缺少 devDependencies.electron（版本锁定后请 npm i）');
  process.exit(1);
}
ok(`electron ${pkg.devDependencies.electron}`);

let builder;
try {
  const require = createRequire(import.meta.url);
  require.resolve('electron-builder');
  const mod = await import('electron-builder');
  // electron-builder 是 CJS 包，动态 import 时命名导出可能挂在 default 上。
  builder = mod.build ? mod : mod.default;
  if (!builder || typeof builder.build !== 'function') throw new Error('electron-builder 导出异常');
} catch (error) {
  bad(`electron-builder 不可用（${error.message}）。在完整工作区执行：npm i`);
  process.exit(1);
}
ok('electron-builder 已安装');

/* 2. 组装 electron-builder 配置 ----------------------------------------- */
log('');
log('[2/3] 组装打包配置');

const isPortable = args.has('--portable');
const isDir = args.has('--dir');
const target = isPortable ? 'portable' : 'nsis';
const iconPath = path.join(root, 'desktop', 'build', 'icon.ico');

/** @type {import('electron-builder').Configuration} */
const config = {
  appId: 'com.hangeeai.lingxu',
  productName: 'LingXu',
  copyright: 'Copyright © 2026 Hangee-AI',
  directories: {
    output: 'release',
    buildResources: 'desktop/build',
  },
  // 白名单：只给运行期需要的 dist 与壳；源码、素材源、文档、token、keystore 都不进包。
  files: [
    'dist/**/*',
    'desktop/**/*',
    'package.json',
    '!node_modules/**/*',
    '!**/*.map',
    '!**/.publish-token',
    '!**/*.jks',
    '!**/*.keystore',
  ],
  asar: true,
  compression: 'normal',
  npmRebuild: false,
  buildDependenciesFromSource: false,
  removePackageScripts: true,
  publish: null,
  win: {
    target: [{ target, arch: ['x64'] }],
    executableName: 'LingXu',
    requestedExecutionLevel: 'asInvoker',
  },
  nsis: {
    oneClick: false,
    perMachine: false,
    allowElevation: true,
    allowToChangeInstallationDirectory: true,
    createDesktopShortcut: true,
    createStartMenuShortcut: true,
    shortcutName: '灵墟',
    artifactName: 'LingXu-Setup-${version}.${ext}',
    uninstallDisplayName: '灵墟 LingXu',
  },
  portable: {
    artifactName: 'LingXu-Portable-${version}.${ext}',
  },
};

if (existsSync(iconPath)) {
  config.win.icon = iconPath;
  ok('使用 desktop/build/icon.ico');
} else {
  warn('desktop/build/icon.ico 不存在，先用 Electron 默认图标（待美术给图标后补）');
}

if (isDir) ok('模式：只出解包目录（--dir）');
else ok(`模式：${isPortable ? 'portable 免安装' : 'NSIS 安装包'}`);
ok(`版本：${pkg.version} · 输出 release/`);

/* 3. 打包 ---------------------------------------------------------------- */
log('');
log('[3/3] 调用 electron-builder（首次会下载 Electron 运行时，需联网）');
log('');

try {
  const result = await builder.build({
    targets: builder.Platform.WINDOWS.createTarget([target], builder.Arch.x64),
    config,
    publish: 'never',
    dir: isDir,
  });
  const artifacts = (result || []).flatMap((r) => r.artifacts || []);
  if (artifacts.length === 0) {
    warn('electron-builder 没有报错，但没返回产物路径；检查 release/ 目录');
  } else {
    for (const artifact of artifacts) {
      const size = existsSync(artifact) ? ` · ${(statSync(artifact).size / 1048576).toFixed(1)} MB` : '';
      ok(`${path.relative(root, artifact)}${size}`);
    }
  }
  log('');
  log('打包完成。体积预期与验收清单见 docs/DESKTOP.md。');
} catch (error) {
  log('');
  bad('打包失败：');
  log(String(error && error.stack ? error.stack : error));
  log('');
  log('常见原因：');
  log('  · 首次打包要下载 Electron / NSIS / winCodeSign，网络不通会失败');
  log('  · 在 Linux/macOS 上打 Windows 包需要 wine；建议在 Windows 10/11 上打');
  process.exit(1);
}
