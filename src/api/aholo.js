/**
 * Aholo 接入层
 *
 * 现在：本地 mock，保证无网络、无 API Key 也能跑通全流程。
 * 之后：把 USE_MOCK 改成 false，并接上你自己的后端代理（API Key 不能放前端）。
 *
 * 真接入时的最小链路（浏览器不能直连，需要一层 serverless 代理）：
 *   1) 前端把照片上传到你的代理 → 代理调 Lux3D imgTo3d → 拿 glb
 *   2) 前端把 glb 挂到场景里，替换掉现在的 mock 结果卡
 * 参考：https://labs.aholo3d.cn/api-docs/sdk/typescript
 */

const USE_MOCK = true;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const ROOTS = [
  { root: '青木灵根', element: '木', quality: '上品' },
  { root: '炎髓火灵根', element: '火', quality: '天灵根' },
  { root: '玄冰灵根', element: '冰', quality: '上品' },
  { root: '厚土灵根', element: '土', quality: '中品' },
  { root: '庚金灵根', element: '金', quality: '上品' },
  { root: '雷髓灵根', element: '雷', quality: '天灵根' },
  { root: '沧浪水灵根', element: '水', quality: '中品' },
  { root: '混元五灵根', element: '五行', quality: '杂灵根' },
];

const ARTIFACTS = [
  '青冥剑', '焚天炉', '九霄铃', '沧浪笛', '镇岳印',
  '斩月刀', '太虚镜', '玄铁伞', '落星弓', '无字碑',
];

const VERDICTS = [
  '灵台清明，可承大道。',
  '心有挂碍，剑却很快。',
  '根骨寻常，气运极盛。',
  '不宜速成，宜久炼。',
  '此子与山有缘。',
];

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

export function rollSpirit() {
  const r = pick(ROOTS);
  return {
    root: r.root,
    element: r.element,
    quality: r.quality,
    artifact: pick(ARTIFACTS),
    verdict: pick(VERDICTS),
  };
}

/**
 * 测灵根
 * @param {{ imageFile?: File|null, onProgress?: (s: string) => void }} opts
 */
export async function measureSpiritRoot({ imageFile, onProgress } = {}) {
  const steps = imageFile
    ? ['解析影像…', '提取形神…', '推演灵根…', '锻造本命法器…']
    : ['引气入体…', '推演灵根…', '锻造本命法器…'];

  for (const s of steps) {
    onProgress?.(s);
    await sleep(520);
  }

  if (!USE_MOCK) return measureSpiritRootReal({ imageFile });
  return rollSpirit();
}

/**
 * 真实接入示例（伪代码，接线时替换）
 *
 * async function measureSpiritRootReal({ imageFile }) {
 *   const fd = new FormData();
 *   if (imageFile) fd.append('image', imageFile);
 *   const res = await fetch('/api/measure', { method: 'POST', body: fd });
 *   if (!res.ok) throw new Error('测灵失败');
 *   return res.json(); // { root, element, quality, artifact, verdict }
 * }
 *
 * 代理端（Node）示例：
 *   const { createLux3dClient } = require('@manycore/aholo-sdk-lux3d');
 *   const lux3d = createLux3dClient({ apiKey: process.env.AHOLO_API_KEY, region: 'cn' });
 *   const taskId = await lux3d.imgTo3d.createFromFile(tmpPath, { version: 'G1-Turbo', outputFormat: ['glb'] });
 *   const task = await lux3d.tasks.waitFor(taskId);
 */
