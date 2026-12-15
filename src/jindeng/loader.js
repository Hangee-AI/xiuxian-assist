/* 烬灯加载器：资源指纹映射 + 画质档位 + 加载失败兜底。
 * 构建脚本会把 __JINDENG_MANIFEST__ 替换为原路径 → 带指纹的外链路径。
 */
(function () {
  'use strict';

  const MANIFEST = /*__JINDENG_MANIFEST__*/ {};
  const params = new URLSearchParams(location.search);
  const q = params.get('q');
  const low = q === 'low';
  const medium = q === 'medium';
  const pixelCap = low ? 1 : medium ? 1.25 : 1.5;

  window.__JINDENG_QUALITY = {
    requested: q || 'auto',
    tier: low ? 2 : medium ? 1 : 0,
    low,
    pixelCap,
  };

  // 老 bundle 在 resize/init 时直接读 devicePixelRatio；低档在这里收口。
  const nativeDpr = window.devicePixelRatio || 1;
  try {
    Object.defineProperty(window, 'devicePixelRatio', {
      configurable: true,
      get: () => Math.min(nativeDpr, pixelCap),
    });
  } catch {
    /* 某些嵌入环境不允许重定义，忽略即可 */
  }

  const errEl = document.getElementById('err');
  const fail = (msg) => {
    if (!errEl) return;
    errEl.textContent = '烬灯加载失败：' + msg;
    errEl.style.display = 'block';
  };
  window.addEventListener('error', (e) => fail(e.message || '脚本错误'));
  window.addEventListener('unhandledrejection', (e) => fail(String(e.reason || '资源加载失败')));

  const lookup = (u) => {
    if (typeof u !== 'string') return undefined;
    const key = u.replace(/^\.\//, '').split('?')[0];
    if (MANIFEST[key]) return MANIFEST[key];
    // glTF 内部资源会以 hash 目录为基准解析；去掉 jindeng 前缀再查一次。
    const inner = key.replace(/^assets\/jindeng\//, 'assets/');
    return MANIFEST[inner] || undefined;
  };

  // 老 bundle 用 window.__A 给 THREE.LoadingManager 装 URL 改写器。
  // 这里改为返回带指纹的外链：兼容 Request 对象与 <img> 路径。
  window.__A = new Proxy({}, { get: (_, key) => lookup(key) });

  const mapUrl = (u) => lookup(u) || u;

  const nativeFetch = window.fetch.bind(window);
  window.fetch = function (u, o) {
    const target = mapUrl(u);
    return nativeFetch(target, o).catch((e) => {
      fail('资源 ' + (typeof u === 'string' ? u : '未知') + ' 读取失败');
      throw e;
    });
  };

  // bundle 在 ready 时只打日志；这里顺手记一次，供探针与超时兜底使用。
  const nativeLog = console.log.bind(console);
  const readyTimer = setTimeout(() => {
    if (!window.__JINDENG_READY) fail('资源加载超时，请检查 dist/assets/jindeng 是否完整');
  }, 120000);
  console.log = function (...args) {
    if (args[0] === '[jindeng] ready') {
      window.__JINDENG_READY = true;
      clearTimeout(readyTimer);
    }
    return nativeLog(...args);
  };
})();
