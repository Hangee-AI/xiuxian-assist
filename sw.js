/* A-18F · 《灵墟》网页版最小 Service Worker
 * 只做两件事：
 *   1) 首屏必要资源可离线打开（HTML network-first + 缓存回退；静态资源 stale-while-revalidate）
 *   2) 断网回退时通过 message 通知标题页显示离线提示
 * 缓存清单：
 *   预缓存 CORE：./、./index.html、./scenes.html、./scenes.js、./scenes-mobile-fix.css、./app-version.json
 *   运行时缓存：同源 GET 成功响应（标题页 hashed JS/CSS/字体/图、scenes.html 引用的场景资源等）
 * 版本变更时递增 CACHE_VERSION，激活阶段清理旧缓存。
 */
const CACHE_VERSION = 'lingxu-shell-v1';
const CORE_ASSETS = [
  './',
  './index.html',
  './scenes.html',
  './scenes.js',
  './scenes-mobile-fix.css',
  './app-version.json',
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_VERSION);
    await Promise.allSettled(CORE_ASSETS.map(async (url) => {
      try {
        const res = await fetch(url, { cache: 'reload' });
        if (res && res.ok) await cache.put(url, res.clone());
      } catch (_) { /* 缺某个文件不阻塞安装 */ }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

function notifyOffline() {
  try {
    self.clients.matchAll({ type: 'window' }).then((clients) => {
      for (const client of clients) client.postMessage({ type: 'offline-fallback' });
    });
  } catch (_) { /* ignore */ }
}

async function cacheFirst(req) {
  const cache = await caches.open(CACHE_VERSION);
  const cached = await cache.match(req, { ignoreSearch: true });
  const network = fetch(req).then(async (res) => {
    if (res && res.ok) await cache.put(req, res.clone());
    return res;
  }).catch(() => null);
  if (cached) return cached;
  const res = await network;
  return res || Response.error();
}

async function navigationFallback(req) {
  const cache = await caches.open(CACHE_VERSION);
  try {
    const res = await fetch(req);
    if (res && res.ok) {
      await cache.put(req, res.clone());
      return res;
    }
  } catch (_) { /* offline */ }
  notifyOffline();
  const direct = await cache.match(req, { ignoreSearch: true });
  if (direct) return direct;
  const url = new URL(req.url);
  if (url.pathname.startsWith('/scenes')) {
    const scenes = await cache.match('./scenes.html') || await cache.match('/scenes.html');
    if (scenes) return scenes;
  }
  if (url.pathname.startsWith('/shijing')) {
    const shijing = await cache.match('./shijing.html') || await cache.match('/shijing.html');
    if (shijing) return shijing;
  }
  return (await cache.match('./index.html')) || (await cache.match('/index.html')) || (await cache.match('./')) || Response.error();
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    event.respondWith(navigationFallback(req));
    return;
  }
  event.respondWith(cacheFirst(req));
});
