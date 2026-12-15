/**
 * 灵墟 · 本地一键预览服务（零依赖，只用 Node 内置模块）
 * ------------------------------------------------------------
 * 为什么需要它：浏览器出于安全限制，双击打开的 file:// 页面读不了
 * 同目录下的 .glb / 全景图（CORS），入墟后模型会退化成程序化替身。
 * 通过本地 http 打开就没有这个限制。
 *
 * 用法（交付包里双击「启动灵墟.cmd」即可，不用手敲）：
 *   node scripts/serve.mjs
 * 固定地址：http://127.0.0.1:5291/灵墟.html
 * 停止：Ctrl+C（或直接关掉黑窗口）
 *
 * 可选环境变量：
 *   PORT=xxxx   换端口（默认固定 5291）
 *   NO_OPEN=1   不自动开浏览器
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const PORT = Number(process.env.PORT || 5291);
const ENTRY = '灵墟.html';
const URL_BASE = `http://127.0.0.1:${PORT}`;

if (!fs.existsSync(path.join(ROOT, ENTRY))) {
  console.error('');
  console.error(`  找不到 dist/${ENTRY}。`);
  if (fs.existsSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'build-standalone.mjs'))) {
    console.error('  先跑一次构建：node scripts/build-standalone.mjs');
  } else {
    console.error('  压缩包可能没解压完整，请重新解压后再双击启动。');
  }
  console.error('');
  process.exit(1);
}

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
  '.ico': 'image/x-icon',
  '.wasm': 'application/wasm',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.txt': 'text/plain; charset=utf-8',
};

/** URL 路径 → 磁盘路径（防目录穿越） */
function resolveFile(urlPath) {
  let rel = decodeURIComponent(urlPath.split('?')[0].split('#')[0]);
  if (rel === '/' || rel === '') rel = '/' + ENTRY;
  const abs = path.resolve(ROOT, '.' + rel);
  if (abs !== ROOT && !abs.startsWith(ROOT + path.sep)) return null;
  return abs;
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
      res.end('404 ' + decodeURIComponent(req.url || '/'));
      return;
    }
    const type = MIME[path.extname(abs).toLowerCase()] || 'application/octet-stream';
    const range = req.headers.range;
    // 视频拖动进度需要 Range；其余文件也顺手支持，逻辑一样
    if (range) {
      const m = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (m) {
        let start = m[1] ? Number(m[1]) : 0;
        let end = m[2] ? Number(m[2]) : st.size - 1;
        if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= st.size) {
          res.writeHead(416, { 'content-range': `bytes */${st.size}` }).end();
          return;
        }
        end = Math.min(end, st.size - 1);
        res.writeHead(206, {
          'content-type': type,
          'content-length': end - start + 1,
          'content-range': `bytes ${start}-${end}/${st.size}`,
          'accept-ranges': 'bytes',
          'cache-control': 'no-store',
        });
        fs.createReadStream(abs, { start, end }).pipe(res);
        return;
      }
    }
    res.writeHead(200, {
      'content-type': type,
      'content-length': st.size,
      'accept-ranges': 'bytes',
      'cache-control': 'no-store',
    });
    fs.createReadStream(abs).pipe(res);
  });
});

server.on('error', (err) => {
  if (err && err.code === 'EADDRINUSE') {
    console.error('');
    console.error(`  端口 ${PORT} 已被占用（可能已经开着一个预览服务）。`);
    console.error(`  直接访问 ${URL_BASE}/${ENTRY} 试试；或先关掉之前的窗口。`);
    console.error('');
    process.exit(1);
  }
  throw err;
});

function openBrowser(url) {
  const candidates = [
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  ];
  const browser = candidates.find((p) => fs.existsSync(p));
  try {
    if (browser) {
      spawn(browser, [url], { detached: true, stdio: 'ignore' }).unref();
    } else {
      spawn('cmd', ['/c', 'start', '', url], { detached: true, stdio: 'ignore' }).unref();
    }
  } catch {
    /* 打不开就算了，手动复制地址也能看 */
  }
}

server.listen(PORT, '127.0.0.1', () => {
  const entryUrl = `${URL_BASE}/${ENTRY}`;
  console.log('');
  console.log('  灵墟 · 本地预览已启动');
  console.log('  ' + entryUrl);
  const extra = ['scenes.html', 'panorama.html']
    .filter((f) => fs.existsSync(path.join(ROOT, f)))
    .map((f) => `${URL_BASE}/${f}`);
  if (extra.length) console.log('  其他页面：' + extra.join('  '));
  console.log('  按 Ctrl+C 退出（关掉这个窗口也会停）。');
  console.log('');
  if (!process.env.NO_OPEN) openBrowser(entryUrl);
});

let closing = false;
function shutdown() {
  if (closing) return;
  closing = true;
  console.log('\n  已停止本地预览。');
  server.close(() => process.exit(0));
  // 有长连接（视频/大 GLB）挂着时 close 会等很久，兜底强退
  setTimeout(() => process.exit(0), 400).unref();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
