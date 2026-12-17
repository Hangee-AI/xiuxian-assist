#!/usr/bin/env python3
"""
A-28 性能预算审计（只读；不改 src/）
- dist 体积 / JS-CSS 体积（原样 + gzip）
- 首屏、云游首进（冷/缓存后）、后山完整初始化耗时
- 后山五景帧率（SwiftShader 软渲染，明确标注非真机 GPU）
- 内存（Chromium CDP Performance.getMetrics + performance.memory）
说明：冷启可交互的权威口径同 K-14 由 scripts/perf-k14.mjs 产出（另存 raw/perf-k14.json）；
本脚本补充 K-14 没覆盖的「后山场景完整就绪」「五景帧率」「内存」「云游缓存后」。

用法：
  python3 docs/handoff/A-28/audit-a28.py --out docs/handoff/A-28/raw
"""
import argparse
import functools
import gzip
import http.server
import json
import os
import socketserver
import threading
import time
import traceback

from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
DIST = os.path.join(ROOT, 'dist')
SHOTS = os.path.join(ROOT, 'docs', 'review', 'A-28')
CHROME = '/opt/google/chrome/chrome'
CHROME_ARGS = [
    '--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader',
    '--disable-dev-shm-usage', '--hide-scrollbars', '--no-first-run',
    '--no-default-browser-check', '--disable-extensions', '--disable-sync',
    '--disable-background-networking', '--disable-component-update',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
]


class NoStoreHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, max-age=0')
        super().end_headers()

    def log_message(self, *args):
        pass


class Server:
    def __init__(self, directory=DIST):
        self.httpd = socketserver.ThreadingTCPServer(
            ('127.0.0.1', 0), functools.partial(NoStoreHandler, directory=directory))
        self.httpd.daemon_threads = True
        self.port = self.httpd.server_address[1]
        threading.Thread(target=self.httpd.serve_forever, daemon=True).start()
        self.base = f'http://127.0.0.1:{self.port}'

    def close(self):
        try:
            self.httpd.shutdown()
        except Exception:
            pass
        try:
            self.httpd.server_close()
        except Exception:
            pass


def walk_dist():
    items = []
    for root, dirs, files in os.walk(DIST):
        for name in files:
            p = os.path.join(root, name)
            rel = os.path.relpath(p, DIST).replace(os.sep, '/')
            items.append((rel, os.path.getsize(p)))
    return sorted(items)


def inventory():
    items = walk_dist()
    total = sum(sz for _, sz in items)
    by_dir = {}
    by_type = {}
    for rel, sz in items:
        top = rel.split('/')[0] if '/' in rel else '(root)'
        if top == 'assets' and rel.count('/') >= 2:
            top = '/'.join(rel.split('/')[:2])
        by_dir.setdefault(top, [0, 0])
        by_dir[top][0] += 1
        by_dir[top][1] += sz
        ext = os.path.splitext(rel)[1].lower() or '(none)'
        by_type.setdefault(ext, [0, 0])
        by_type[ext][0] += 1
        by_type[ext][1] += sz
    def fmt(groups):
        rows = []
        for k, (n, b) in sorted(groups.items(), key=lambda kv: -kv[1][1]):
            rows.append({'name': k, 'files': n, 'bytes': b, 'mib': round(b / 1048576, 2), 'kb': round(b / 1024, 1)})
        return rows
    js_css = {}
    for rel, sz in items:
        if rel.lower().endswith(('.js', '.css', '.html')):
            raw = open(os.path.join(DIST, rel), 'rb').read()
            gz = gzip.compress(raw, 6)
            js_css[rel] = {'bytes': sz, 'gzip_bytes': len(gz), 'gzip_ratio': round(len(gz) / max(1, sz), 3)}
    def type_totals(exts):
        rows = [x for x in by_type.items() if x[0] in exts]
        return {'files': sum(v[0] for _, v in rows), 'bytes': sum(v[1] for _, v in rows)}
    big_css = sorted([(k, v) for k, v in js_css.items() if k.lower().endswith('.css')], key=lambda kv: -kv[1]['bytes'])
    big_js = sorted([(k, v) for k, v in js_css.items() if k.lower().endswith('.js')], key=lambda kv: -kv[1]['bytes'])
    out = {
        'dist': DIST,
        'files': len(items),
        'bytes': total,
        'mib': round(total / 1048576, 2),
        'byDir': fmt(by_dir),
        'byType': fmt(by_type),
        'typeTotals': {
            'js': type_totals({'.js'}),
            'css': type_totals({'.css'}),
            'html': type_totals({'.html'}),
            'js_css': {'files': type_totals({'.js', '.css'})['files'],
                       'bytes': type_totals({'.js', '.css'})['bytes']},
        },
        'top15': [{'path': p, 'bytes': b, 'mib': round(b / 1048576, 2)} for p, b in sorted(items, key=lambda x: -x[1])[:15]],
        'css': [{'path': k, **v} for k, v in big_css],
        'jsTop15': [{'path': k, **v} for k, v in big_js[:15]],
        'jsCssTotals': {
            'raw_bytes': sum(v['bytes'] for v in js_css.values() if k.lower().endswith(('.js', '.css')) for k in [v['path']]) if False else None,
        },
    }
    # JS/CSS totals (raw + gzip) excluding html
    jc = [(k, v) for k, v in js_css.items() if k.lower().endswith(('.js', '.css'))]
    out['jsCssTotals'] = {
        'files': len(jc),
        'raw_bytes': sum(v['bytes'] for _, v in jc),
        'raw_mib': round(sum(v['bytes'] for _, v in jc) / 1048576, 2),
        'gzip_bytes': sum(v['gzip_bytes'] for _, v in jc),
        'gzip_kib': round(sum(v['gzip_bytes'] for _, v in jc) / 1024, 1),
    }
    return out


READY_JS = {
    'title': "!!document.getElementById('menu-new') && document.getElementById('menu-continue')?.disabled === true",
    'scenes': "!!window.__scene && document.getElementById('spots')?.dataset.scene === 'map'",
    'yujian': "!!window.__yujian && window.__yujian.ready === true",
    'shijing': "!!window.__shijing && typeof window.__shijing.scene === 'function'",
}
PATHS = {
    'title': '/',
    'scenes': '/scenes.html?scene=map',
    'yujian': '/yujian.html',
    'shijing': '/shijing.html',
}


def install_ready_probe(page, cond):
    page.add_init_script(f"""
    (() => {{
      window.__a28 = {{ ready: false, at: 0 }};
      const cond = () => {{ try {{ return !!({cond}); }} catch (e) {{ return false; }} }};
      const mark = () => {{
        if (window.__a28.ready) return true;
        if (cond()) {{ window.__a28.ready = true; window.__a28.at = performance.now(); return true; }}
        return false;
      }};
      const loop = () => {{
        if (mark()) return;
        if (document.readyState === 'loading') requestAnimationFrame(loop);
        else setTimeout(loop, 5);
      }};
      requestAnimationFrame(loop);
      setTimeout(loop, 0);
    }})();
    """)


def measure_page(browser, base, name):
    ctx = browser.new_context(viewport={'width': 1440, 'height': 900})
    page = ctx.new_page()
    st = {'pageerrors': [], 'consoleErrors': [], 'httpFails': []}
    page.on('pageerror', lambda e: st['pageerrors'].append(str(e)))
    page.on('console', lambda m: st['consoleErrors'].append(m.text) if m.type == 'error' else None)
    page.on('response', lambda r: st['httpFails'].append({'status': r.status, 'url': r.url.replace(base, '')})
            if r.status >= 400 else None)
    cdp = ctx.new_cdp_session(page)
    cdp.send('Performance.enable')
    install_ready_probe(page, READY_JS[name])
    t0 = time.time()
    page.goto(base + PATHS[name], wait_until='domcontentloaded', timeout=90000)
    page.wait_for_function('window.__a28 && window.__a28.ready === true', timeout=90000)
    wall = int((time.time() - t0) * 1000)
    ready_at = page.evaluate('Math.round(window.__a28.at)')
    time.sleep(2.0)
    nav = page.evaluate("""(() => {
      const n = performance.getEntriesByType('navigation')[0] || {};
      const paint = performance.getEntriesByType('paint');
      const fcp = paint.find(p => p.name === 'first-contentful-paint');
      return {dcl: Math.round(n.domContentLoadedEventEnd || 0), load: Math.round(n.loadEventEnd || 0),
              fcp: Math.round(fcp?.startTime || 0),
              now: Math.round(performance.now()),
              mem: performance.memory ? {used: performance.memory.usedJSHeapSize, total: performance.memory.totalJSHeapSize, limit: performance.memory.jsHeapSizeLimit} : null};
    })()""")
    metrics = cdp.send('Performance.getMetrics')
    m = {x['name']: x['value'] for x in metrics['metrics']}
    mem = {
        'jsHeapUsedSize': int(m.get('JSHeapUsedSize', 0)),
        'jsHeapTotalSize': int(m.get('JSHeapTotalSize', 0)),
        'jsHeapUsedMiB': round(m.get('JSHeapUsedSize', 0) / 1048576, 2),
        'nodes': int(m.get('Nodes', 0)),
        'documents': int(m.get('Documents', 0)),
        'layoutCount': int(m.get('LayoutCount', 0)),
        'taskDuration': round(m.get('TaskDuration', 0), 3),
        'performance_memory': nav.get('mem'),
    }
    extra = {}
    if name == 'yujian':
        extra = page.evaluate("({loadMs: window.__yujian.loadMs, buildMs: window.__yujian.buildMs, fps: window.__yujian.fps})")
    if name == 'shijing':
        extra = page.evaluate("({scene: window.__shijing.scene(), quality: window.__shijing.quality})")
    rec = {'name': name, 'path': PATHS[name], 'wall_ms': wall, 'ready_at_ms': ready_at,
           'dcl': nav['dcl'], 'load': nav['load'], 'fcp': nav['fcp'], 'memory': mem, 'extra': extra,
           'pageerrors': st['pageerrors'], 'consoleErrors': st['consoleErrors'], 'httpFails': st['httpFails']}
    page.close()
    ctx.close()
    return rec


def measure_yujian_warm(browser, base):
    ctx = browser.new_context(viewport={'width': 1440, 'height': 900})
    out = {}
    # 冷：新 context、空缓存
    p1 = ctx.new_page()
    install_ready_probe(p1, READY_JS['yujian'])
    t0 = time.time()
    p1.goto(base + '/yujian.html', wait_until='domcontentloaded', timeout=90000)
    p1.wait_for_function('window.__a28 && window.__a28.ready === true', timeout=90000)
    out['cold_wall_ms'] = int((time.time() - t0) * 1000)
    out['cold_ready_at_ms'] = p1.evaluate('Math.round(window.__a28.at)')
    out['yujian_loadMs_cold'] = p1.evaluate("({loadMs: window.__yujian.loadMs, buildMs: window.__yujian.buildMs})")
    p1.close()
    time.sleep(0.4)
    # 热：同一 context（共享 HTTP 缓存）再开一页
    p2 = ctx.new_page()
    install_ready_probe(p2, READY_JS['yujian'])
    t1 = time.time()
    p2.goto(base + '/yujian.html', wait_until='domcontentloaded', timeout=90000)
    p2.wait_for_function('window.__a28 && window.__a28.ready === true', timeout=90000)
    out['warm_wall_ms'] = int((time.time() - t1) * 1000)
    out['warm_ready_at_ms'] = p2.evaluate('Math.round(window.__a28.at)')
    out['yujian_loadMs_warm'] = p2.evaluate("({loadMs: window.__yujian.loadMs, buildMs: window.__yujian.buildMs})")
    p2.close()
    ctx.close()
    return out


def measure_fps_backhill(browser, base):
    ctx = browser.new_context(viewport={'width': 1440, 'height': 900})
    page = ctx.new_page()
    st = {'pageerrors': [], 'consoleErrors': []}
    page.on('pageerror', lambda e: st['pageerrors'].append(str(e)))
    page.on('console', lambda m: st['consoleErrors'].append(m.text) if m.type == 'error' else None)
    page.goto(base + '/shijing.html', wait_until='domcontentloaded', timeout=90000)
    page.wait_for_function("!!window.__shijing && typeof window.__shijing.scene === 'function'", timeout=90000)
    time.sleep(2.0)
    scenes = page.evaluate("window.__shijing.scenes")
    out = {'scenes': scenes, 'quality': page.evaluate("window.__shijing.quality"),
           'viewport': page.evaluate("({w: innerWidth, h: innerHeight, dpr: devicePixelRatio})"),
           'renderer': page.evaluate("""(() => { try { const c=document.createElement('canvas'); const g=c.getContext('webgl'); const e=g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER); } catch(e) { return 'unknown'; } })()"""),
           'perScene': {}}
    for sc in scenes:
        t0 = time.time()
        try:
            page.evaluate("(id) => window.__shijing.go(id, { instant: true })", sc)
            page.wait_for_function("(id) => window.__shijing.scene() === id", arg=sc, timeout=60000)
            switch_ms = int((time.time() - t0) * 1000)
            time.sleep(1.5)
            fps = page.evaluate("""() => new Promise(resolve => {
              let frames = 0; const t0 = performance.now();
              const tick = (t) => {
                frames++;
                if (t - t0 >= 2500) resolve({frames, ms: Math.round(t - t0), fps: +(frames * 1000 / (t - t0)).toFixed(1)});
                else requestAnimationFrame(tick);
              };
              requestAnimationFrame(tick);
              setTimeout(() => resolve({frames, ms: Math.round(performance.now() - t0), fps: +(frames * 1000 / Math.max(1, performance.now() - t0)).toFixed(1), timeout: true}), 8000);
            })""")
            out['perScene'][sc] = {'switch_ms': switch_ms, **fps}
            if sc in ('back', 'deep'):
                try:
                    page.screenshot(path=os.path.join(SHOTS, f'shijing-{sc}-1440.png'))
                except Exception:
                    pass
        except Exception as e:
            out['perScene'][sc] = {'error': str(e)[:300]}
    out['pageerrors'] = st['pageerrors']
    out['consoleErrors'] = st['consoleErrors']
    page.close()
    ctx.close()
    return out


def measure_yujian_fps(browser, base):
    ctx = browser.new_context(viewport={'width': 1440, 'height': 900})
    page = ctx.new_page()
    page.goto(base + '/yujian.html', wait_until='domcontentloaded', timeout=90000)
    page.wait_for_function("!!window.__yujian && window.__yujian.ready === true", timeout=90000)
    time.sleep(1.5)
    fps = page.evaluate("""() => new Promise(resolve => {
      let frames = 0; const t0 = performance.now();
      const tick = (t) => {
        frames++;
        if (t - t0 >= 2500) resolve({frames, ms: Math.round(t - t0), fps: +(frames * 1000 / (t - t0)).toFixed(1)});
        else requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      setTimeout(() => resolve({frames, ms: Math.round(performance.now() - t0), fps: +(frames * 1000 / Math.max(1, performance.now() - t0)).toFixed(1), timeout: true}), 8000);
    })""")
    extra = page.evaluate("({stateFps: window.__yujian.fps, loadMs: window.__yujian.loadMs, buildMs: window.__yujian.buildMs})")
    page.close()
    ctx.close()
    return {'fps': fps, **extra}


def run_browser(browser, base, log):
    out = {'entries': {}, 'yujian_warm': None, 'backhill_fps': None, 'yujian_fps': None}
    for name in ['title', 'scenes', 'yujian', 'shijing']:
        try:
            rec = measure_page(browser, base, name)
            out['entries'][name] = rec
            log(f"perf {name}: ready={rec['ready_at_ms']}ms wall={rec['wall_ms']}ms heap={rec['memory']['jsHeapUsedMiB']}MiB nodes={rec['memory']['nodes']} extra={rec['extra']}")
        except Exception as e:
            out['entries'][name] = {'error': str(e)[:400], 'trace': traceback.format_exc()[-600:]}
            log(f"perf {name}: ERROR {str(e)[:160]}")
    try:
        out['yujian_warm'] = measure_yujian_warm(browser, base)
        log(f"yujian warm: {out['yujian_warm']}")
    except Exception as e:
        out['yujian_warm'] = {'error': str(e)[:400]}
        log(f"yujian warm ERROR {str(e)[:160]}")
    try:
        out['backhill_fps'] = measure_fps_backhill(browser, base)
        log(f"backhill fps: { {k: v.get('fps') for k, v in out['backhill_fps']['perScene'].items()} } quality={out['backhill_fps'].get('quality')} renderer={out['backhill_fps'].get('renderer')}")
    except Exception as e:
        out['backhill_fps'] = {'error': str(e)[:400], 'trace': traceback.format_exc()[-600:]}
        log(f"backhill fps ERROR {str(e)[:160]}")
    try:
        out['yujian_fps'] = measure_yujian_fps(browser, base)
        log(f"yujian fps: {out['yujian_fps']}")
    except Exception as e:
        out['yujian_fps'] = {'error': str(e)[:400]}
        log(f"yujian fps ERROR {str(e)[:160]}")
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default=os.path.join(os.path.dirname(__file__), 'raw'))
    ap.add_argument('--section', default='inventory,browser')
    args = ap.parse_args()
    os.makedirs(args.out, exist_ok=True)
    os.makedirs(SHOTS, exist_ok=True)
    sections = set(x.strip() for x in args.section.split(',') if x.strip())
    logs = []

    def log(msg):
        line = f"[{time.strftime('%H:%M:%S')}] {msg}"
        print(line, flush=True)
        logs.append(line)

    if 'inventory' in sections:
        inv = inventory()
        json.dump(inv, open(os.path.join(args.out, 'dist-inventory.json'), 'w', encoding='utf-8'),
                  ensure_ascii=False, indent=2)
        log(f"inventory: {inv['files']} files / {inv['bytes']} B ({inv['mib']} MiB) "
            f"js={inv['typeTotals']['js']} css={inv['typeTotals']['css']} jsCss={inv['jsCssTotals']}")
    if 'browser' in sections:
        srv = Server(DIST)
        log(f"server {srv.base} dist={DIST}")
        try:
            with sync_playwright() as p:
                browser = p.chromium.launch(executable_path=CHROME, headless=True, args=CHROME_ARGS)
                res = run_browser(browser, srv.base, log)
                json.dump({'generatedAt': time.strftime('%Y-%m-%dT%H:%M:%S%z'), 'results': res},
                          open(os.path.join(args.out, 'browser-perf.json'), 'w', encoding='utf-8'),
                          ensure_ascii=False, indent=2)
                browser.close()
        finally:
            srv.close()
    open(os.path.join(args.out, 'audit-a28.log'), 'w', encoding='utf-8').write('\n'.join(logs) + '\n')


if __name__ == '__main__':
    main()
