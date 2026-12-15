#!/usr/bin/env node
/* 打包「烬灯 · 夜叩山门」
 * ------------------------------------------------------------
 * 旧 jindeng.html 是 62 MB 单文件：HTML + 55 个 base64 资源 + 内联 Three.js bundle。
 * 这里把它拆成：
 *   dist/jindeng.html          小模板，外链 JS/loader
 *   dist/jindeng.js            原 bundle，带版本参数
 *   dist/jindeng-loader.js     资源指纹映射 + 画质/错误兜底
 *   dist/assets/jindeng/**     从 base64 解出的资源，文件名带内容指纹
 * 源模板与脚本放在 src/jindeng/；旧 jindeng.html 仍作为资源归档保留。
 */
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MIME_EXT = {
  'model/gltf-binary': '.glb',
  'model/gltf+json': '.gltf',
  'application/json': '.json',
  'application/octet-stream': '.bin',
  'image/webp': '.webp',
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'text/javascript': '.js',
  'application/javascript': '.js',
  'application/wasm': '.wasm',
};

// 旧单文件只内嵌了这两个 glTF，没内嵌它们引用的 bin/贴图；从仓库补齐。
const GLTF_EXTRA_ROOTS = new Map([
  ['assets/ue/grass-clumps/standard/qmBr2_tier_2_nonUE.gltf', 'public/assets/mega/Grass_Clumps-e6d0a66a/standard'],
  ['assets/ue/wild-grass/standard/vlkhcbxia_tier_2_nonUE.gltf', 'public/assets/mega/Wild_Grass-50d9a417/standard'],
]);

function hash(buf) {
  return createHash('sha256').update(buf).digest('hex').slice(0, 12);
}

function writeIfChanged(abs, buf) {
  const need = !fs.existsSync(abs) || !fs.readFileSync(abs).equals(buf);
  if (need) {
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, buf);
  }
  return need;
}

export async function buildJindeng() {
  const legacy = fs.readFileSync(path.join(root, 'jindeng.html'), 'utf8');
  const template = fs.readFileSync(path.join(root, 'src/jindeng/template.html'), 'utf8');
  const mainJs = fs.readFileSync(path.join(root, 'src/jindeng/main.js'), 'utf8');
  const loaderTpl = fs.readFileSync(path.join(root, 'src/jindeng/loader.js'), 'utf8');

  const dist = path.join(root, 'dist');
  const distShare = path.join(root, 'dist-share');
  fs.mkdirSync(dist, { recursive: true });
  fs.mkdirSync(distShare, { recursive: true });

  const manifest = {};
  let written = 0;
  let bytes = 0;
  const tags = [...legacy.matchAll(/<script type="text\/plain" data-asset="([^"]+)">([\s\S]*?)<\/script>/g)];
  for (const [, rawName, rawData] of tags) {
    const m = /^data:([^;,]+);base64,([\s\S]+)$/.exec(rawData.trim());
    if (!m) continue;
    const original = rawName.replace(/\\/g, '/').replace(/^\.\//, '');
    const mime = m[1];
    let buf = Buffer.from(m[2], 'base64');
    const extraRoot = GLTF_EXTRA_ROOTS.get(original);
    if (extraRoot && mime === 'model/gltf+json') {
      const json = JSON.parse(buf.toString('utf8'));
      const base = original.replace(/^assets\//, '').replace(/\.[^.]+$/, '');
      const gltfDir = path.posix.dirname(`assets/jindeng/${base}`);
      for (const group of ['buffers', 'images']) {
        for (const item of json[group] || []) {
          if (!item.uri || item.uri.startsWith('data:')) continue;
          const uri = item.uri.split('?')[0];
          const src = path.resolve(root, extraRoot, uri);
          if (!fs.existsSync(src)) {
            throw new Error(`烬灯 glTF 依赖缺失：${original} -> ${uri}`);
          }
          const dep = fs.readFileSync(src);
          const depHash = hash(dep);
          const depExt = path.extname(uri) || '.bin';
          const resolved = path.posix.normalize(path.posix.join(gltfDir, uri));
          const depRel = `${resolved.slice(0, -depExt.length)}-${depHash}${depExt}`;
          for (const outRoot of [dist, distShare]) {
            writeIfChanged(path.join(outRoot, depRel), dep);
          }
          item.uri = `${path.posix.relative(gltfDir, depRel)}?v=${depHash}`;
        }
      }
      buf = Buffer.from(JSON.stringify(json), 'utf8');
    }
    const h = hash(buf);
    const ext = MIME_EXT[mime] || path.extname(original) || '.bin';
    const base = original.replace(/^assets\//, '').replace(/\.[^.]+$/, '');
    const outRel = `assets/jindeng/${base}-${h}${ext}`;
    const plainRel = `assets/jindeng/${original.replace(/^assets\//, '')}`;
    for (const outRoot of [dist, distShare]) {
      writeIfChanged(path.join(outRoot, outRel), buf);
      // 保留原相对路径副本，兼容仍按旧 URI 解析的资源。
      writeIfChanged(path.join(outRoot, plainRel), buf);
    }
    manifest[original] = `./${outRel}?v=${h}`;
    written += 1;
    bytes += buf.length;
  }

  const manifestJson = JSON.stringify(manifest, null, 2);
  const loader = loaderTpl.replace('/*__JINDENG_MANIFEST__*/ {}', () => manifestJson);
  const jsVersion = hash(Buffer.from(mainJs, 'utf8')).slice(0, 10);
  const loaderVersion = hash(Buffer.from(loader, 'utf8')).slice(0, 10);
  const html = template
    .replace('__JINDENG_JS_VERSION__', () => jsVersion)
    .replace('__JINDENG_LOADER_VERSION__', () => loaderVersion);

  for (const outRoot of [dist, distShare]) {
    writeIfChanged(path.join(outRoot, 'jindeng.js'), Buffer.from(mainJs, 'utf8'));
    writeIfChanged(path.join(outRoot, 'jindeng-loader.js'), Buffer.from(loader, 'utf8'));
    writeIfChanged(path.join(outRoot, 'jindeng.html'), Buffer.from(html, 'utf8'));
  }

  const kb = (n) => (n / 1024).toFixed(1);
  console.log(
    `✓ dist/jindeng.html (${kb(Buffer.byteLength(html, 'utf8'))} KB) + jindeng.js (${kb(Buffer.byteLength(mainJs, 'utf8'))} KB)` +
    ` + ${written} assets (${kb(bytes)} KB)`
  );
  return { assets: written, bytes, htmlBytes: Buffer.byteLength(html, 'utf8') };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await buildJindeng();
}
