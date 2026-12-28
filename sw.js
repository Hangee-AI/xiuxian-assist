/* A-18F / K-19S · 《灵墟》网页版 Service Worker
 *   1) 首访即预缓存核心页面 + 主 JS/CSS（含 vite hash 产物）+ 字体子集（存在时）
 *   2) 断网时 shijing / yujian / dungeon / backhill 等核心页可直接离线进入，
 *      不再统一回退标题页
 *   3) 运行时同源 GET 成功响应继续补进缓存
 * 版本变更时递增 CACHE_VERSION，激活阶段清理旧缓存。
 */
const CACHE_VERSION = 'lingxu-shell-v10';

/* 核心页面：断网可直达 */
const CORE_PAGES = [
  './',
  './index.html',
  './scenes.html',
  './panorama.html',
  './shijing.html',
  './yujian.html',
  './dungeon.html',
  './backhill.html',
  './petal2d.html',
  './abyss.html',
  './secret-realm.html',
];

/* 主 JS/CSS（非 hashed 部分；hashed index-*.js/css 由安装期解析 HTML 自动补齐） */
const CORE_ASSETS = [
  './scenes.js',
  './scenes-mobile-fix.css',
  './pano.js',
  './shijing.js',
  './yujian.js',
  './petal2d.js',
  './backhill.js',
  './abyss.js',
  './secret-realm.js',
  './sfx.js',
  './pfx-lite.js',
  /* W7-K1_CHUNKS */
];

/* 首屏与标题关键图：只缓存关键几张，不全量图片，保证断网时首页/后山/云游主视觉不塌 */
const KEY_IMAGES = [
  /* R-33：首页新视角主视觉与 2.5D 雾带（横/竖 + 桌面/竖版雾层），离线也不塌 */
  './assets/scenes/title-r33-landscape.webp',
  './assets/scenes/title-r33-portrait.webp',
  './assets/scenes/title-r33-mist-far.webp',
  './assets/scenes/title-r33-mist-mid.webp',
  './assets/scenes/title-r33-mist-near.webp',
  './assets/scenes/title-r33-mist-far-v.webp',
  './assets/scenes/title-r33-mist-mid-v.webp',
  './assets/scenes/title-r33-mist-near-v.webp',
  './assets/scenes/resp/realm-v3-960.webp',
];

/* 字体子集：当前仓库缺失，存在时安装期自动缓存；缺失时忽略 404 */
const FONT_ASSETS = [
  './assets/fonts/NotoSerifSC-subset.woff2',
];

async function putIfOk(cache, url, res) {
  if (res && res.ok) {
    try { await cache.put(url, res.clone()); } catch (_) { /* ignore */ }
  }
}

/* W6-01F：Cloudflare 会把 `*.html` 308 重定向到无后缀路径。浏览器禁止把
   redirected=true 的响应直接交给 navigation 请求（会 net::ERR_FAILED），
   所以跟随重定向拿到最终响应后重新包一层普通 Response，去掉 redirected 标记；
   重定向响应写进缓存前也必须先清洗，否则离线从缓存取出的仍会触发同样错误。 */
function cleanResponse(res) {
  if (!res || !res.redirected) return res;
  const headers = new Headers(res.headers);
  headers.delete('content-encoding');
  headers.delete('content-length');
  return new Response(res.body, {
    status: res.status,
    statusText: res.statusText,
    headers,
  });
}

async function precacheUrl(cache, url) {
  try {
    const res = cleanResponse(await fetch(url, { cache: 'reload' }));
    if (res && res.ok) {
      await putIfOk(cache, url, res);
      return res;
    }
  } catch (_) { /* 缺某个文件不阻塞安装 */ }
  return null;
}

function localAssetRefs(html) {
  const refs = [];
  for (const m of html.matchAll(/(?:src|href)=["']([^"']+)["']/g)) {
    let raw = m[1];
    if (!raw || /^(?:[a-z]+:|\/\/|data:|#)/i.test(raw)) continue;
    raw = raw.split('?')[0].split('#')[0];
    if (!/\.(?:js|css)$/i.test(raw)) continue;
    if (raw.startsWith('/') || raw.includes('..')) continue;
    refs.push('./' + raw.replace(/^\.\//, ''));
  }
  return refs;
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_VERSION);
    const done = new Set();

    /* 1. 核心页面：同时解析 HTML 里的本地 JS/CSS（vite hash 产物等） */
    const discovered = new Set([...CORE_PAGES, ...CORE_ASSETS]);
    await Promise.all(CORE_PAGES.map(async (url) => {
      const res = await precacheUrl(cache, url);
      done.add(url);
      if (!res || !/\.html$|\/$/.test(url)) return;
      try {
        const html = await res.clone().text();
        for (const ref of localAssetRefs(html)) {
          if (!done.has(ref)) discovered.add(ref);
        }
      } catch (_) { /* ignore */ }
    }));

    /* 2. 补齐明确列出的 JS/CSS 与 HTML 中发现的新产物 */
    const rest = [...discovered].filter((u) => !done.has(u) && !CORE_PAGES.includes(u));
    await Promise.allSettled(rest.map(async (url) => {
      await precacheUrl(cache, url);
      done.add(url);
    }));

    /* 3. 首屏/标题关键图 + 字体子集：文件存在则缓存；缺失时 404 不阻塞 */
    await Promise.allSettled([
      ...KEY_IMAGES.map((url) => precacheUrl(cache, url)),
      ...FONT_ASSETS.map((url) => precacheUrl(cache, url)),
    ]);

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
    if (res && res.ok) {
      /* A-26F：调用方可能只读首块就取消流（Firefox 下 res.clone()/cache.put 会抛
         NS_BASE_STREAM_CLOSED）。克隆/写入失败不能影响返回给页面的响应。 */
      try {
        const copy = res.clone();
        cache.put(req, copy).catch(() => { /* ignore */ });
      } catch (_) { /* ignore */ }
    }
    return res;
  }).catch(() => null);
  if (cached) return cached;
  const res = await network;
  return res || Response.error();
}

/* R-27：JS/CSS/JSON 走网络优先，断网再回缓存。
   旧版 cacheFirst 会让发版后的第一屏继续用上一版 scenes.js（用户曾看到旧场景图），
   也因此把新版本迟迟挡在缓存后面。图片/字体/音频仍走 cacheFirst。 */
async function networkFirst(req) {
  const cache = await caches.open(CACHE_VERSION);
  try {
    const res = await fetch(req);
    if (res && res.ok) {
      try { cache.put(req, res.clone()).catch(() => { /* ignore */ }); } catch (_) { /* ignore */ }
      return res;
    }
  } catch (_) { /* offline */ }
  const cached = (await cache.match(req)) || (await cache.match(req, { ignoreSearch: true }));
  return cached || Response.error();
}

async function cachedPage(cache, name) {
  const res = (await cache.match('./' + name)) || (await cache.match('/' + name)) || null;
  return cleanResponse(res);
}

async function navigationFallback(req) {
  const cache = await caches.open(CACHE_VERSION);
  try {
    const res = cleanResponse(await fetch(req));
    if (res && res.ok) {
      await cache.put(req, res.clone());
      return res;
    }
  } catch (_) { /* offline */ }
  notifyOffline();
  const direct = cleanResponse(await cache.match(req, { ignoreSearch: true }));
  if (direct) return direct;
  const url = new URL(req.url);
  const p = url.pathname.replace(/^\/+/, '');
  if (p && p !== 'index.html') {
    const known = await cachedPage(cache, p);
    if (known) return known;
  }
  for (const prefix of ['scenes', 'shijing', 'yujian', 'dungeon', 'backhill', 'petal2d', 'abyss', 'secret-realm', 'panorama']) {
    if (url.pathname.startsWith('/' + prefix)) {
      const page = await cachedPage(cache, prefix + '.html');
      if (page) return page;
    }
  }
  return (await cachedPage(cache, 'index.html'))
    || cleanResponse(await cache.match('./'))
    || Response.error();
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  /* A-26F：no-store 探测（probeHtmlHead）直连网络，不经过 SW 缓存路径，
     避免 Firefox 下被拦截流取消时报 NS_BASE_STREAM_CLOSED。 */
  if (req.cache === 'no-store') return;
  if (req.mode === 'navigate') {
    event.respondWith(navigationFallback(req));
    return;
  }
  if (/\.(?:js|css|json)$/i.test(url.pathname)) {
    event.respondWith(networkFirst(req));
    return;
  }
  event.respondWith(cacheFirst(req));
});
