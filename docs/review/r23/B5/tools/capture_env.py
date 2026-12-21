#!/usr/bin/env python3
"""R-23 B5 · 大世界环境验收采集（headless Chrome + SwiftShader）。

用法：
  python3 docs/review/r23/B5/tools/capture_env.py --out docs/review/r23/B5/before --mode shots
  python3 docs/review/r23/B5/tools/capture_env.py --out docs/review/r23/B5/after --mode shots,perf
  python3 docs/review/r23/B5/tools/capture_env.py --out docs/review/r23/B5/after --mode flow,video

说明：本机无硬件 GPU（SwiftShader），性能数据如实记录，真机 GPU 标 BLOCKED，不外推。
"""
import argparse, http.server, json, math, os, shutil, socketserver, subprocess, sys, threading, time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[5]
DIST = ROOT / 'dist'
CHROME = os.environ.get('CHROME_PATH', '/opt/google/chrome/google-chrome')

VIEWS_1920 = [
    ('gate', -16, 372, 22, 2.70, 0.00),
    ('sword', -30, 74, 18, 2.54, 0.10),
    ('backhill', -52, -238, 22, 2.48, 0.05),
    ('trib', 286, -442, 20, 2.64, 0.05),
    ('sea', 0, 480, 6, 0.00, -0.06),
    ('canyon', -200, -40, 18, 2.20, -0.04),
    ('overview', -110, 300, 120, 3.02, -0.18),
]
VIEWS_390 = [
    ('gate', -12, 386, 24, 2.94, 0.02),
    ('sword', -10, 112, 20, 3.02, 0.08),
    ('backhill', -22, -212, 22, 2.92, 0.04),
    ('trib', 286, -442, 20, 2.64, 0.05),
    ('sea', 0, 480, 6, 0.00, -0.06),
    ('canyon', -200, -40, 18, 2.20, -0.04),
    ('overview', -110, 300, 120, 3.02, -0.18),
]

class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
        '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
        '.woff2': 'font/woff2', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png',
        '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.glb': 'model/gltf-binary'}
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=str(DIST), **kw)
    def log_message(self, *a):
        pass

def start_server():
    srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), H)
    srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f'http://127.0.0.1:{srv.server_address[1]}'

def launch(p):
    return p.chromium.launch(executable_path=CHROME, headless=True, args=[
        '--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader',
        '--disable-gpu', '--hide-scrollbars', '--force-color-profile=srgb'])

def wait_ready(pg):
    pg.wait_for_function('()=>window.__yunjian && window.__yunjian.ready()', timeout=120000, polling=100)

def shot(pg, path, timeout=120000):
    path.parent.mkdir(parents=True, exist_ok=True)
    pg.screenshot(path=str(path), timeout=timeout)

def capture_shots(b, base, out, tier='high'):
    res = {'tier': tier, 'views': {}}
    for tag, w, h, views in [('1920', 1920, 1080, VIEWS_1920), ('390', 390, 844, VIEWS_390)]:
        touch = (tag == '390')
        ctx = b.new_context(viewport={'width': w, 'height': h}, has_touch=touch, is_mobile=touch,
                            device_scale_factor=1, locale='zh-CN', color_scheme='dark')
        pg = ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append('console:' + m.text) if m.type == 'error' and '404' not in m.text else None)
        pg.goto(f'{base}/yunjian.html?debug=1&auto=1&q={tier}', wait_until='commit', timeout=60000)
        wait_ready(pg)
        pg.evaluate('()=>{const Y=window.__yunjian; Y.freeze(true); Y.tick(0.1,true);}')
        pg.wait_for_timeout(2700)
        for name, x, z, alt, yaw, pitch in views:
            pg.evaluate("""([x,z,alt,yaw,pitch])=>{const Y=window.__yunjian; Y.flight.speed=0; Y.flight.vy=0;
                Y.teleport(x,z,alt,yaw); Y.setView(yaw,pitch);}""", [x, z, alt, yaw, pitch])
            fn = out / 'shots' / f'{name}-{w}x{h}.png'
            shot(pg, fn)
            st = pg.evaluate("""()=>{const s=window.__yunjian.state();return {pos:s.pos,agl:s.agl,dc:s.drawCalls,tri:s.triangles,
                quality:window.__yunjian.quality?window.__yunjian.quality():null,errors:s.errors};}""")
            try:
                rel = str(fn.relative_to(ROOT))
            except ValueError:
                rel = str(fn)
            res['views'][f'{tag}:{name}'] = {'file': rel, **st}
        res[f'errors_{tag}'] = errs
        ctx.close()
    (out / f'shots_{tier}.json').write_text(json.dumps(res, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print('shots done', out, 'errors', res.get('errors_1920'), res.get('errors_390'))

PERF_JS = """()=>{
  const Y = window.__yunjian;
  const scene = Y.scene;
  const renderer = Y.renderer;
  let meshes=0, instanced=0, sprites=0, points=0, lines=0, lights=0, tris=0, instTris=0;
  scene.traverse(o=>{
    if (o.isLight) lights++;
    if (o.isInstancedMesh) {
      instanced++; meshes++;
      const g=o.geometry;
      const n=(g.index?g.index.count:g.attributes.position.count)/3;
      instTris += n * o.count;
    } else if (o.isMesh) {
      meshes++;
      const g=o.geometry;
      if (g && g.attributes && g.attributes.position) tris += (g.index?g.index.count:g.attributes.position.count)/3;
    } else if (o.isSprite) sprites++;
    else if (o.isPoints) points++;
    else if (o.isLine) lines++;
  });
  const info = renderer.info;
  return {
    quality: Y.quality ? Y.quality() : null,
    meshes, instanced, sprites, points, lines, lights,
    staticTris: Math.round(tris + instTris),
    instancedTris: Math.round(instTris),
    drawCalls: info.render.calls,
    triangles: info.render.triangles,
    pointsRendered: info.render.points,
    geometries: info.memory.geometries,
    textures: info.memory.textures,
    programs: info.programs ? info.programs.length : null,
    renderer: Y.timings ? Y.timings().renderer : '',
    software: Y.timings ? Y.timings().software : null,
    world: Y.world && Y.world.stats ? Y.world.stats() : null,
    timings: Y.timings ? Y.timings() : null,
  };
}"""

def capture_perf(b, base, out, tier='high', viewport=(1920, 1080)):
    ctx = b.new_context(viewport={'width': viewport[0], 'height': viewport[1]}, device_scale_factor=1,
                        locale='zh-CN', color_scheme='dark')
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append('console:' + m.text) if m.type == 'error' and '404' not in m.text else None)
    pg.goto(f'{base}/yunjian.html?debug=1&auto=1&q={tier}', wait_until='commit', timeout=60000)
    wait_ready(pg)
    pg.evaluate('()=>{const Y=window.__yunjian; Y.freeze(true); Y.teleport(-16,372,22,2.70); Y.setView(2.70,0.0); Y.tick(0.05,true);}')
    # warm up a couple of frames
    pg.evaluate('()=>{const Y=window.__yunjian; for(let i=0;i<2;i++){Y.tick(0.02,true);}}')
    data = pg.evaluate(PERF_JS)
    # rAF sample over 3s (page loop running; freeze off)
    pg.evaluate('()=>{const Y=window.__yunjian; Y.freeze(false);}')
    fps = pg.evaluate("""()=>new Promise(res=>{
      let n=0; const t0=performance.now();
      function step(t){ n++; if(t-t0>=3000) res({frames:n, ms:+(t-t0).toFixed(1), fps:+(n/((t-t0)/1000)).toFixed(2)}); else requestAnimationFrame(step); }
      requestAnimationFrame(step);
    })""")
    # single-frame gl.finish timing (repeat 3)
    frame_ms = pg.evaluate("""()=>{
      const Y=window.__yunjian; const gl=Y.renderer.getContext(); const out=[];
      for(let i=0;i<3;i++){ const t0=performance.now(); Y.tick(1/60,true); gl.finish(); out.push(+(performance.now()-t0).toFixed(2)); }
      return out;
    }""")
    data['fpsSample'] = fps
    data['frameMs'] = frame_ms
    data['errors'] = errs
    data['viewport'] = list(viewport)
    data['tier'] = tier
    (out / f'perf_{tier}_{viewport[0]}x{viewport[1]}.json').write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    ctx.close()
    print('perf done', tier, viewport, 'dc', data.get('drawCalls'), 'tri', data.get('triangles'), 'meshes', data.get('meshes'))

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default=str(ROOT / 'docs/review/r23/B5/after'))
    ap.add_argument('--mode', default='shots,perf')
    ap.add_argument('--tier', default='high')
    args = ap.parse_args()
    out = Path(args.out).resolve()
    out.mkdir(parents=True, exist_ok=True)
    modes = set(args.mode.split(','))
    srv, base = start_server()
    try:
        with sync_playwright() as p:
            b = launch(p)
            if 'shots' in modes:
                capture_shots(b, base, out, args.tier)
            if 'perf' in modes:
                for tier in ('high', 'mid', 'low'):
                    capture_perf(b, base, out, tier, (1920, 1080))
                for tier in ('high', 'mid', 'low'):
                    capture_perf(b, base, out, tier, (390, 844))
            b.close()
    finally:
        srv.shutdown()

if __name__ == '__main__':
    main()
