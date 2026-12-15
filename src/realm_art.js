/* 灵墟 · 秘境用的透明化素材
 * ------------------------------------------------------------
 * 妖兽图是白底 RGBA，直接摆在夜里就是一块白。
 * 这里在浏览器里从四边泛洪，把连成一片的白底去掉，
 * 只处理一次，结果按 URL 缓存；带 .cut. 的图原样使用。
 */
const cache = new Map();
const pending = new Map();

function processImage(img, src) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return src;
  // 地图上的妖兽最多也就一百来像素，斗法里也就三百上下——
  // 按原图 1500×2000 去泛洪太慢，先缩到 640 以内，画质够用，速度快一个量级
  const scale = Math.min(1, 640 / Math.max(iw, ih));
  const w = Math.max(1, Math.round(iw * scale));
  const h = Math.max(1, Math.round(ih * scale));
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  if (!g) return src;
  g.drawImage(img, 0, 0, w, h);
  let data;
  try {
    data = g.getImageData(0, 0, w, h);
  } catch {
    return src; // file:// 下 canvas 可能被污染，退回原图
  }
  const px = data.data;
  const seen = new Uint8Array(w * h);
  const stack = [];
  const light = (i) => {
    const p = i * 4;
    if (px[p + 3] === 0) return false;
    const r = px[p];
    const g2 = px[p + 1];
    const b = px[p + 2];
    const min = Math.min(r, g2, b);
    const max = Math.max(r, g2, b);
    // 白底之外，原图脚下那圈灰影也要一起去掉：
    // 只认「够亮 + 几乎不带颜色」的像素，别把石碑和龟壳的灰也吃了。
    return min >= 176 && max - min <= 22;
  };
  const push = (x, y) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const i = y * w + x;
    if (!seen[i]) { seen[i] = 1; stack.push(i); }
  };
  for (let x = 0; x < w; x += 1) { push(x, 0); push(x, h - 1); }
  for (let y = 0; y < h; y += 1) { push(0, y); push(w - 1, y); }
  while (stack.length) {
    const i = stack.pop();
    // 已经是透明的像素也要当成路：透明底外面常常还围着一圈不透明白，
    // 如果在这里停住，外面那圈白就永远泛洪不到。
    const clear = px[i * 4 + 3] === 0;
    if (!clear) {
      if (!light(i)) continue;
      px[i * 4 + 3] = 0;
    }
    const x = i % w;
    const y = (i / w) | 0;
    push(x - 1, y); push(x + 1, y); push(x, y - 1); push(x, y + 1);
  }
  // 脚下那圈「假影子」有时会被深色的爪子和自身的灰色渐变围死在里头，
  // 四边泛洪够不着，最后就剩一块发白的椭圆。这里把没连着外边、
  // 又够亮够中性的封闭色块一并清掉；只收下半张图、面积够大的，
  // 免得把白毛、眼睛高光当成影子吃掉。
  const brightNeutral = (i) => {
    const p = i * 4;
    if (px[p + 3] === 0) return false;
    const mn = Math.min(px[p], px[p + 1], px[p + 2]);
    const mx = Math.max(px[p], px[p + 1], px[p + 2]);
    return mn >= 176 && mx - mn <= 26;
  };
  const mark = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i += 1) {
    if (mark[i] || !brightNeutral(i)) continue;
    const stack2 = [i];
    const comp = [];
    let minY = h;
    mark[i] = 1;
    while (stack2.length) {
      const j = stack2.pop();
      comp.push(j);
      const x = j % w;
      const y = (j / w) | 0;
      if (y < minY) minY = y;
      if (x > 0 && !mark[j - 1] && brightNeutral(j - 1)) { mark[j - 1] = 1; stack2.push(j - 1); }
      if (x < w - 1 && !mark[j + 1] && brightNeutral(j + 1)) { mark[j + 1] = 1; stack2.push(j + 1); }
      if (y > 0 && !mark[j - w] && brightNeutral(j - w)) { mark[j - w] = 1; stack2.push(j - w); }
      if (y < h - 1 && !mark[j + w] && brightNeutral(j + w)) { mark[j + w] = 1; stack2.push(j + w); }
    }
    if (minY >= h * 0.55 && comp.length >= Math.max(120, w * h * 0.0012)) {
      for (const j of comp) px[j * 4 + 3] = 0;
    }
  }
  // 边缘软化：贴着透明区的浅色像素按亮度给一半透明，免得留下白边
  const edge = [];
  for (let i = 0; i < w * h; i += 1) {
    if (px[i * 4 + 3] === 0) continue;
    const x = i % w;
    const y = (i / w) | 0;
    const near =
      (x > 0 && px[(i - 1) * 4 + 3] === 0) ||
      (x < w - 1 && px[(i + 1) * 4 + 3] === 0) ||
      (y > 0 && px[(i - w) * 4 + 3] === 0) ||
      (y < h - 1 && px[(i + w) * 4 + 3] === 0);
    if (!near) continue;
    const p = i * 4;
    const min = Math.min(px[p], px[p + 1], px[p + 2]);
    if (min > 205) edge.push([i, Math.max(0, Math.min(255, Math.round((255 - min) * 8)))]);
  }
  for (const [i, a] of edge) px[i * 4 + 3] = Math.min(px[i * 4 + 3], a);
  g.putImageData(data, 0, 0);
  try {
    return c.toDataURL('image/png');
  } catch {
    return src;
  }
}

/** 把白底图变成透明图。返回 Promise<dataURL>。 */
export function cut(src) {
  if (!src || /\.cut\./i.test(src)) return Promise.resolve(src);
  if (cache.has(src)) return Promise.resolve(cache.get(src));
  if (pending.has(src)) return pending.get(src);
  const p = new Promise((resolve) => {
    if (typeof document === 'undefined') { resolve(src); return; }
    const img = new Image();
    img.onload = () => {
      const out = processImage(img, src);
      cache.set(src, out);
      pending.delete(src);
      resolve(out);
    };
    img.onerror = () => { pending.delete(src); resolve(src); };
    img.src = src;
  });
  pending.set(src, p);
  return p;
}

/** 给 <img> 换透明图：先藏起来，处理好再露面，避免白底闪一下 */
export function setCut(img, src) {
  if (!img || !src) return;
  img.dataset.cutSrc = src;
  if (/\.cut\./i.test(src)) {
    img.src = src;
    img.style.visibility = '';
    return;
  }
  if (cache.has(src)) {
    img.src = cache.get(src);
    img.style.visibility = '';
    return;
  }
  img.style.visibility = 'hidden';
  cut(src).then((url) => {
    if (!img.isConnected || img.dataset.cutSrc !== src) return;
    img.src = url;
    img.style.visibility = '';
  }).catch(() => {
    if (img.dataset.cutSrc !== src) return;
    img.src = src;
    img.style.visibility = '';
  });
}

export function preload(list) {
  if (typeof document === 'undefined') return Promise.resolve([]);
  const uniq = [...new Set((list || []).filter(Boolean))];
  return Promise.all(uniq.map((s) => cut(s)));
}
