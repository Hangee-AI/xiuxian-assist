#!/usr/bin/env python3
"""Capture shijing five-scene screenshots + render stats.
Usage: capture.py --out DIR --tag before [--width 1440 --height 900] [--frame-sample 0]
"""
import argparse, json, os, time
from playwright.sync_api import sync_playwright

SCENES = ['back', 'abyss', 'grove', 'burn', 'deep']
URL = 'http://127.0.0.1:5191/shijing.html?q=high'

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', required=True)
    ap.add_argument('--tag', required=True)
    ap.add_argument('--width', type=int, default=1440)
    ap.add_argument('--height', type=int, default=900)
    ap.add_argument('--frames', type=int, default=0, help='rAF frame sample count per scene (0=skip)')
    ap.add_argument('--no-shots', action='store_true')
    ap.add_argument('--url', default=URL)
    args = ap.parse_args()
    os.makedirs(args.out, exist_ok=True)
    results = {}
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/opt/google/chrome/chrome', headless=True,
            args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
        ctx = b.new_context(viewport={'width': args.width, 'height': args.height}, device_scale_factor=1)
        pg = ctx.new_page()
        pg.set_default_timeout(180000)
        errors = []
        pg.on('pageerror', lambda e: errors.append('pageerror: ' + str(e)))
        pg.on('console', lambda m: errors.append('console: ' + m.text) if m.type == 'error' else None)
        t0 = time.time()
        pg.goto(args.url, wait_until='load', timeout=180000)
        pg.wait_for_function("window.__shijing && window.__shijing.state().ready", timeout=180000)
        pg.wait_for_timeout(3200)
        for i, sc in enumerate(SCENES):
            if i > 0:
                pg.evaluate("(id) => window.__shijing.go(id, {instant: true})", sc)
                pg.wait_for_timeout(1800)
            st = pg.evaluate("window.__shijing.state()")
            # optional rAF frame timing
            if args.frames > 0:
                ft = pg.evaluate("""(n) => new Promise(res => {
                  const ts = [];
                  function tick(t) { ts.push(t); if (ts.length <= n) requestAnimationFrame(tick); else res(ts); }
                  requestAnimationFrame(tick);
                })""", args.frames)
                deltas = [round(ft[j+1]-ft[j], 1) for j in range(len(ft)-1)]
                frame_ms = round(sum(deltas)/len(deltas), 1)
            else:
                deltas = []
                frame_ms = None
            fn = os.path.join(args.out, f"{args.tag}-{sc}-{args.width}x{args.height}.png")
            if not args.no_shots:
                pg.screenshot(path=fn, timeout=180000)
            results[sc] = {
                'file': os.path.relpath(fn, os.path.dirname(args.out)),
                'scene': st.get('scene'),
                'loadMs': st.get('loadMs'),
                'quality': st.get('quality'),
                'render': st.get('render'),
                'pointsOn': sum(1 for p in st.get('points', []) if p.get('on')),
                'player': st.get('player'),
                'frame_ms': frame_ms,
                'frame_deltas_ms': deltas,
            }
            print(sc, 'calls', (st.get('render') or {}).get('calls'), 'tris', (st.get('render') or {}).get('triangles'), 'loadMs', st.get('loadMs'), 'frame_ms', frame_ms, flush=True)
        results['_meta'] = {'tag': args.tag, 'viewport': [args.width, args.height], 'url': args.url,
                            'errors': errors, 'elapsed_s': round(time.time()-t0, 1)}
        with open(os.path.join(args.out, f"{args.tag}-{args.width}x{args.height}.json"), 'w') as f:
            json.dump(results, f, ensure_ascii=False, indent=2)
        print('errors', errors[:10])
        b.close()

if __name__ == '__main__':
    main()
