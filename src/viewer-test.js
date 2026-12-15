/* Aholo Viewer 试用：把 Aholo World 生成的 3DGS 真正渲染出来
 * ?f=ply 用 28.5MB 原始 ply（画质好），?f=spz 用 7.3MB 压缩 spz（体积小、锐度低）
 */
import {
  createViewer,
  setViewerConfig,
  PerspectiveCamera,
  BackgroundMode,
  Vector3,
  Color,
  SplatLoader,
  SplatUtils,
} from '@manycore/aholo-viewer';

const params = new URLSearchParams(location.search);
const fmt = (params.get('f') || 'ply').toLowerCase();
const isPly = fmt === 'ply';

const base = './assets/world/3FO4K4RLFN2C/3FO4K4RLFN2C';
const SPLAT_URL = new URL(isPly ? `${base}.ply` : `${base}.spz`, location.href).href;

const container = document.getElementById('viewer');
const tip = document.getElementById('tip');

function log(msg) {
  tip.textContent = msg;
  console.log('[viewer]', msg);
}

async function main() {
  const viewer = createViewer('lingxu-viewer', container, {});
  const aspect = container.clientWidth / Math.max(1, container.clientHeight);
  const camera = new PerspectiveCamera(55, aspect, 0.05, 4000);

  // 3DGS 常见朝上轴：upAxis=Z 时用 (0,0,1)
  camera.up.set(0, 0, 1);
  camera.position.set(0, -13, 3.2);
  camera.lookAt(new Vector3(0, 0, 1.6));

  const preset = (params.get('preset') || '').toLowerCase();

  setViewerConfig(viewer, {
    pipeline: {
      Background: {
        background: {
          active: BackgroundMode.BasicBackground,
          basic: { color: new Color(0.02, 0.03, 0.05) },
        },
        ground: { enabled: false },
      },
      Splatting:
        preset === 'max'
          ? {
              // 「极限效果」preset
              pack: {
                highPrecisionEnabled: true,
                cameraRelativeEnabled: false,
              },
              raster: {
                detailCullingThreshold: 0,
                focalAdjustment: 2,
              },
              sort: {
                highPrecisionEnabled: true,
              },
              composite: {
                enabled: true,
                highPrecisionEnabled: true,
              },
            }
          : { enabled: true },
      TAA: { enabled: preset === 'max' },
    },
  });

  log(`正在加载 ${fmt.toUpperCase()} …`);
  const t0 = performance.now();
  const data = await SplatLoader.parseSplatData(
    isPly ? SplatLoader.SplatFileType.PLY : SplatLoader.SplatFileType.SPZ,
    SPLAT_URL,
    SplatLoader.SplatPackType.Compressed
  );
  const splat = await SplatUtils.createSplat(data);
  splat.autoFreeResourceOnGpuPacked = true;
  log(`解析完成 ${(performance.now() - t0).toFixed(0)} ms，加入场景…`);

  viewer.getScene().add(splat);
  viewer.setCamera(camera);
  viewer.requestRenderHandler = function () {
    requestAnimationFrame(render);
  };

  let frames = 0;
  function render() {
    viewer.render();
    frames += 1;
    if (frames === 30) {
      log(`渲染稳定 · 已 ${frames} 帧`);
      window.__viewerReady = true;
    }
    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);
}

main().catch((err) => {
  log('失败：' + (err && err.message ? err.message : String(err)));
  window.__viewerError = String(err);
  console.error(err);
});
