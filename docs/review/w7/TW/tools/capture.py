#!/usr/bin/env python3
"""W7-TW · 390 视口改前/改后截图 + 单屏度量（真实 Chromium）。

用法：
  python3 docs/review/w7/TW/tools/capture.py --dist dist --out docs/review/w7/TW/before/390 --ids w75_zhao,a2e15_gate_roster
  python3 docs/review/w7/TW/tools/capture.py --dist dist --out docs/review/w7/TW/after/390 --ids ...
"""
import argparse, functools, http.server, json, os, socketserver, threading, time
from pathlib import Path
from playwright.sync_api import sync_playwright

CHROME = "/opt/google/chrome/chrome"

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dist', default='dist')
    ap.add_argument('--out', required=True)
    ap.add_argument('--ids', required=True)
    ap.add_argument('--cards-json', default='')
    ap.add_argument('--viewport', default='390x844')
    ap.add_argument('--prefix', default='')
    ap.add_argument('--force-fallback', action='store_true')
    args = ap.parse_args()
    w, h = [int(x) for x in args.viewport.split('x')]
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    ids = [x.strip() for x in args.ids.split(',') if x.strip()]
    fallback = {}
    if args.cards_json and Path(args.cards_json).exists():
        fallback = json.loads(Path(args.cards_json).read_text(encoding='utf-8'))
    srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(Path(args.dist).resolve())))
    srv.daemon_threads = True
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    result = {'viewport': args.viewport, 'cards': []}
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, headless=True,
            args=['--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars'])
        ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1,
            is_mobile=(w <= 500), has_touch=(w <= 500))
        ctx.add_init_script("try { localStorage.setItem('lingxu.opened','1'); localStorage.setItem('lingxu.intro.seen','1'); } catch {}")
        page = ctx.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(f'http://127.0.0.1:{port}/scenes.html?scene=gate', wait_until='load', timeout=40000)
        page.wait_for_function('() => !!window.__scene', timeout=20000)
        time.sleep(1.0)
        page.evaluate("""() => {
          const fp = document.querySelector('#fate-pick');
          if (fp && !fp.hidden) { fp.querySelector('[data-fp-skip]')?.click(); }
          for (const sel of ['#first-run','#first-run-next','#lx-prologue','#hour-guide']) {
            const el = document.querySelector(sel); if (el) el.hidden = true;
          }
        }""")
        time.sleep(0.8)
        for cid in ids:
            page.evaluate("""(payload) => {
              const { id, fallback, forceFallback } = payload;
              const ev = (window.__scene.events() || []).find(e => e.id === id);
              let card = forceFallback ? null : ev;
              if (!card && fallback) {
                card = { ...fallback, opts: (fallback.opts || []).map(o => ({ ...o, fx: () => {} })) };
              }
              if (!card) return false;
              if (window.__scene.close) { try { window.__scene.close(); } catch {} }
              for (const sel of ['#fate-pick','#first-run','#first-run-next','#lx-prologue','#hour-guide']) {
                const el = document.querySelector(sel); if (el) el.hidden = true;
              }
              window.__scene.card(card);
              return true;
            }""", {'id': cid, 'fallback': fallback.get(cid), 'forceFallback': args.force_fallback})
            time.sleep(1.25)
            st = page.evaluate("""() => {
              const q = s => document.querySelector(s);
              const body = q('#panel-root.open .ev-body');
              const panel = q('#panel-root.open .lx-card');
              const opts = [...document.querySelectorAll('#panel-root.open [data-ev]')];
              const txt = el => (el ? (el.innerText || '').replace(/\\s+/g, '') : '');
              const fold = body ? body.querySelector('details') : null;
              const bodyAll = body ? (body.textContent || '').replace(/\\s+/g, '') : '';
              const bodyVis = body ? txt(body) : '';
              const r = panel ? panel.getBoundingClientRect() : null;
              return {
                title: (q('#panel-root.open .lx-card-title')?.innerText || q('#panel-root.open .ev-title')?.innerText || '').trim(),
                bodyVisibleChars: [...bodyVis].length,
                bodyAllChars: [...bodyAll].length,
                foldChars: fold ? [...(fold.querySelector('.bf-body')?.textContent || '').replace(/\\s+/g, '')].length : 0,
                hasFold: !!fold,
                foldOpen: !!(fold && fold.open),
                bodyScrollH: body ? body.scrollHeight : 0,
                bodyClientH: body ? body.clientHeight : 0,
                bodyScrollable: body ? body.scrollHeight > body.clientHeight + 1 : false,
                panelH: r ? Math.round(r.height) : 0,
                panelBottom: r ? Math.round(r.bottom) : 0,
                viewportH: window.innerHeight,
                fitsViewport: r ? (r.top >= 0 && r.bottom <= window.innerHeight + 1) : false,
                optsVisible: opts.filter(o => { const b = o.getBoundingClientRect(); return b.top >= 0 && b.bottom <= window.innerHeight + 1; }).length,
                optsCount: opts.length,
                overflowX: document.documentElement.scrollWidth - window.innerWidth,
              };
            }""")
            name = f"{args.prefix}{cid}.png"
            page.screenshot(path=str(out / name))
            result['cards'].append({'id': cid, **st, 'shot': name})
            print(f"{cid}: bodyVis={st['bodyVisibleChars']} bodyAll={st['bodyAllChars']} fold={st['foldChars']} "
                  f"scroll={st['bodyScrollable']} fits={st['fitsViewport']} opts={st['optsVisible']}/{st['optsCount']} panelH={st['panelH']}")
        result['pageErrors'] = errors
        ctx.close(); b.close()
    srv.shutdown(); srv.server_close()
    (out / 'capture.json').write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding='utf-8')

if __name__ == '__main__':
    main()
