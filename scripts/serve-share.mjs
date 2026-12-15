/**
 * 灵墟 · 分享服务器（给外网试玩用，省流+缓存）
 * ------------------------------------------------------------
 * 和本地 serve.mjs 的区别：
 *   · 绑定 0.0.0.0，可被隧道/局域网访问；
 *   · 文本资源 gzip（scenes.js 490KB → 约 110KB，pano.js 1.1MB → 约 260KB）；
 *   · 图片长缓存（回看不重复下载），html/js 走 ETag 304；
 *   · 支持 byte range（视频/大图可暂停续传）。
 *
 * 用法：
 *   ROOT=dist-share PORT=5180 node scripts/serve-share.mjs
 *   默认 ROOT=dist、PORT=5180
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(process.env.ROOT || path.join(HERE, '..', 'dist'));
const PORT = Number(process.env.PORT || 5180);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.bin': 'application/octet-stream',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};
const COMPRESSIBLE = new Set(['.html', '.js', '.mjs', '.css', '.json', '.svg']);

function resolveFile(urlPath) {
  let rel = decodeURIComponent(urlPath.split('?')[0].split('#')[0]);
  if (rel === '/' || rel === '') rel = '/scenes.html';
  const abs = path.join(ROOT, rel);
  if (!abs.startsWith(ROOT)) return null;
  return abs;
}

/** 文件内容的 etag（大小+时间够用，够快） */
function etagOf(st) {
  return '"' + crypto.createHash('sha1').update(st.size + ':' + st.mtimeMs).digest('hex').slice(0, 16) + '"';
}

const server = http.createServer((req, res) => {
  const abs = resolveFile(req.url || '/');
  if (!abs) {
    res.writeHead(403).end('forbidden');
    return;
  }
  fs.stat(abs, (err, st) => {
    if (err || !st.isFile()) {
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('404 ' + req.url);
      return;
    }
    const ext = path.extname(abs).toLowerCase();
    const etag = etagOf(st);
    const isText = COMPRESSIBLE.has(ext);

    // 图片/字体/模型：一周强缓存，回看不重复下载
    const cache = isText ? 'public, max-age=0, must-revalidate' : 'public, max-age=604800, immutable';

    if (isText && req.headers['if-none-match'] === etag) {
      res.writeHead(304, { etag, 'cache-control': cache }).end();
      return;
    }

    const acceptGz = /\bgzip\b/.test(req.headers['accept-encoding'] || '');
    const headers = {
      'content-type': MIME[ext] || 'application/octet-stream',
      'cache-control': cache,
      etag,
      'accept-ranges': 'bytes',
    };

    // Range（视频拖动、大图分块）
    const range = req.headers.range;
    if (range && /^bytes=\d*-\d*$/.test(range)) {
      const [s, e] = range.replace('bytes=', '').split('-');
      const start = s ? parseInt(s, 10) : 0;
      const end = e ? Math.min(parseInt(e, 10), st.size - 1) : st.size - 1;
      if (start >= st.size) {
        res.writeHead(416, { 'content-range': `bytes */${st.size}` }).end();
        return;
      }
      headers['content-range'] = `bytes ${start}-${end}/${st.size}`;
      headers['content-length'] = end - start + 1;
      res.writeHead(206, headers);
      fs.createReadStream(abs, { start, end }).pipe(res);
      return;
    }

    if (isText && acceptGz) {
      const raw = fs.readFileSync(abs);
      const gz = zlib.gzipSync(raw, { level: 9 });
      headers['content-encoding'] = 'gzip';
      headers['content-length'] = gz.length;
      headers.vary = 'accept-encoding';
      res.writeHead(200, headers).end(gz);
      return;
    }

    headers['content-length'] = st.size;
    res.writeHead(200, headers);
    fs.createReadStream(abs).pipe(res);
  });
});

function lanAddresses() {
  const out = [];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const net of list || []) if (net.family === 'IPv4' && !net.internal) out.push(net.address);
  }
  return out;
}

server.on('error', (err) => {
  if (err && err.code === 'EADDRINUSE') {
    console.error(`\n  端口 ${PORT} 已被占用\n`);
    process.exit(1);
  }
  throw err;
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('');
  console.log(`  灵墟 · 分享服务已启动  root=${ROOT}`);
  console.log('  本机：    http://127.0.0.1:' + PORT + '/scenes.html');
  for (const ip of lanAddresses()) console.log('  局域网：  http://' + ip + ':' + PORT + '/scenes.html');
  console.log('');
});
