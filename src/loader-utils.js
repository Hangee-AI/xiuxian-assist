/* 灵墟 · 共享加载工具
 * 各子系统仍保留自己的兜底（秘境占位、心渊跳过、风回原程序化资产），
 * 这里只统一最底层的“失败重试 + 结构化告警”，避免三份 loader 各写一套。
 */
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function warn(label, attempt, retries, err) {
  if (typeof console === 'undefined') return;
  const where = label ? `[loader] ${label}` : '[loader]';
  console.warn(`${where} 第 ${attempt}/${retries + 1} 次失败：${err?.message || err}`);
}

/** GLTFLoader.loadAsync + 指数退避重试；仍失败则把最后一个错误抛给调用方兜底。 */
export async function loadGLTFWithRetry(loader, url, { retries = 1, delay = 180, label = '' } = {}) {
  let last;
  for (let i = 0; i <= retries; i += 1) {
    try {
      return await loader.loadAsync(url);
    } catch (err) {
      last = err;
      warn(label || url, i + 1, retries, err);
      if (i < retries) await wait(delay * (i + 1));
    }
  }
  throw last;
}

/** fetch + arrayBuffer + 重试；非 2xx 也视为一次失败。 */
export async function fetchArrayBufferWithRetry(url, { retries = 1, delay = 180, label = '' } = {}) {
  let last;
  for (let i = 0; i <= retries; i += 1) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.arrayBuffer();
    } catch (err) {
      last = err;
      warn(label || url, i + 1, retries, err);
      if (i < retries) await wait(delay * (i + 1));
    }
  }
  throw last;
}
