#!/usr/bin/env python3
"""A-18 1h memory soak (temporary runner) — live site scenes autoplay + memory sampling."""
import argparse, csv, json, os, random, sys, time
from datetime import datetime, timezone, timedelta

from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument('--url', default='https://xiuxian1-a10.pages.dev/scenes?first=1')
ap.add_argument('--minutes', type=float, default=60)
ap.add_argument('--interval', type=float, default=60)
ap.add_argument('--action-ms', type=int, default=3000)
ap.add_argument('--out', default='/tmp/a18-soak.csv')
ap.add_argument('--meta', default='/tmp/a18-soak-meta.json')
ap.add_argument('--browser', default='/opt/google/chrome/chrome')
a = ap.parse_args()

FIELDS = ['elapsed_min', 'ts_utc', 'heap_used_mb', 'heap_total_mb', 'js_heap_cdp_mb', 'nodes', 'listeners',
          'documents', 'layouts', 'layout_dur_ms', 'recalc_styles', 'year', 'hp', 'events_done', 'actions', 'errors']
t0 = time.time()
start = datetime.now(timezone.utc)
rows = []
errors = []

def flush_row(row, first=False):
    exists = os.path.exists(a.out)
    with open(a.out, 'a', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=FIELDS)
        if not exists or first:
            w.writeheader()
        w.writerow(row)
        f.flush()
        os.fsync(f.fileno())

os.makedirs(os.path.dirname(a.out) or '.', exist_ok=True)
# truncate on new run
with open(a.out, 'w', newline='', encoding='utf-8'):
    pass

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=a.browser, headless=True, args=[
        '--no-sandbox', '--enable-unsafe-swiftshader', '--hide-scrollbars',
        '--autoplay-policy=no-user-gesture-required', '--mute-audio',
        '--js-flags=--expose-gc',
    ])
    ctx = b.new_context(viewport={'width': 1440, 'height': 900}, device_scale_factor=1)
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errors.append(str(e)[:160]))
    pg.on('console', lambda m: errors.append('console:' + m.text[:160]) if m.type == 'error' else None)
    pg.goto(a.url, wait_until='load', timeout=120000)
    pg.wait_for_timeout(1500)
    cdp = ctx.new_cdp_session(pg)
    cdp.send('Performance.enable')
    # enter first-run if shown
    try:
        if pg.locator('#first-run').is_visible():
            pg.locator('[data-fr-gender="男"]').click(timeout=2000)
            pg.wait_for_timeout(200)
            pg.locator('#first-run-go').click(timeout=2000)
            pg.wait_for_timeout(1200)
            if pg.locator('.lx-opt').count():
                pg.locator('.lx-opt').first.click(timeout=2000)
                pg.wait_for_timeout(600)
            if pg.locator('#ev-next').count():
                pg.locator('#ev-next').click(timeout=2000)
                pg.wait_for_timeout(600)
            if pg.locator('#first-run-next').is_visible():
                pg.locator('#first-run-next-go').click(timeout=2000)
                pg.wait_for_timeout(2500)
            if pg.locator('#panel-root [data-close]').count():
                try:
                    pg.keyboard.press('Escape')
                except Exception:
                    pass
            pg.wait_for_timeout(800)
    except Exception as e:
        errors.append('enter_first_run: ' + str(e)[:140])

    actions = 0
    last_sample = 0.0
    rnd = random.Random(18)

    def sample(elapsed):
        try:
            perf = cdp.send('Performance.getMetrics')['metrics']
            perf = {m['name']: m['value'] for m in perf}
            mem = pg.evaluate('''() => ({
                used: (performance.memory && performance.memory.usedJSHeapSize) || 0,
                total: (performance.memory && performance.memory.totalJSHeapSize) || 0,
                year: (window.__scene && window.__scene.state && window.__scene.state().year) || null,
                hp: (window.__scene && window.__scene.state && window.__scene.state().hp) || null,
                done: (window.__scene && window.__scene.state && window.__scene.state().done) || 0,
            })''')
            row = {
                'elapsed_min': round(elapsed / 60, 2),
                'ts_utc': datetime.now(timezone.utc).isoformat(timespec='seconds'),
                'heap_used_mb': round(mem['used'] / 1048576, 2),
                'heap_total_mb': round(mem['total'] / 1048576, 2),
                'js_heap_cdp_mb': round(perf.get('JSHeapUsedSize', 0) / 1048576, 2),
                'nodes': int(perf.get('Nodes', 0)),
                'listeners': int(perf.get('JSEventListeners', 0)),
                'documents': int(perf.get('Documents', 0)),
                'layouts': int(perf.get('LayoutCount', 0)),
                'layout_dur_ms': round(perf.get('LayoutDuration', 0) * 1000, 1),
                'recalc_styles': int(perf.get('RecalcStyleCount', 0)),
                'year': mem['year'],
                'hp': mem['hp'],
                'events_done': mem['done'],
                'actions': actions,
                'errors': len(errors),
            }
        except Exception as e:
            row = {k: '' for k in FIELDS}
            row.update({'elapsed_min': round(elapsed / 60, 2), 'ts_utc': datetime.now(timezone.utc).isoformat(timespec='seconds'),
                        'actions': actions, 'errors': len(errors) + 1})
            errors.append('sample: ' + str(e)[:140])
        flush_row(row, first=(len(rows) == 0))
        rows.append(row)
        print(json.dumps(row, ensure_ascii=False), flush=True)

    def do_action():
        # fixed-safe priority; diversify with panels/spot clicks
        if pg.locator('#first-run').is_visible():
            if pg.locator('#first-run-go').is_enabled():
                pg.locator('#first-run-go').click(timeout=1500); return 'fr-go'
            pg.locator('[data-fr-gender="男"]').click(timeout=1500); return 'gender'
        if pg.locator('#first-run-next').is_visible():
            pg.locator('#first-run-next-go').click(timeout=1500); return 'fr-next'
        if pg.locator('#ev-next').is_visible():
            pg.locator('#ev-next').click(timeout=1500); return 'ev-next'
        if pg.locator('.lx-opt').count() > 0:
            opts = pg.locator('.lx-opt')
            n = opts.count()
            opts.nth(rnd.randrange(min(n, 4))).click(timeout=1500); return 'opt'
        # panel open? close or click a panel-primary
        pr = pg.locator('#panel-root')
        if pr.count() and pr.evaluate("e => e && e.children.length > 0 && e.getBoundingClientRect().height > 20"):
            if actions % 5 == 0:
                pg.keyboard.press('Escape'); return 'esc-panel'
            btn = pg.locator('#panel-root button:visible, #panel-root .btn:visible')
            if btn.count() > 0:
                idx = rnd.randrange(min(btn.count(), 5))
                btn.nth(idx).click(timeout=1500); return 'panel-btn'
            pg.keyboard.press('Escape'); return 'esc-panel'
        # alternate: open a panel / click spot / year
        m = actions % 12
        try:
            if m in (3, 8):
                for sel in ['#btn-mind', '#btn-ledger', '#btn-bio', '#btn-bag', '#btn-break']:
                    if pg.locator(sel).is_visible():
                        pg.locator(sel).click(timeout=1500); return 'open ' + sel
            if m == 10:
                spots = pg.locator('.spot:visible')
                if spots.count() > 0:
                    spots.nth(rnd.randrange(min(spots.count(), 4))).click(timeout=1500); return 'spot'
            if pg.locator('#btn-year').is_visible():
                pg.locator('#btn-year').click(timeout=1500); return 'year'
        except Exception:
            try: pg.keyboard.press('Escape')
            except Exception: pass
        return None

    total_sec = a.minutes * 60
    sample(0.0)
    last_sample = 0.0
    last_action = time.time()
    while True:
        elapsed = time.time() - t0
        if elapsed >= total_sec:
            break
        try:
            if pg.is_closed():
                errors.append('page_closed')
                break
            if time.time() - last_action >= a.action_ms / 1000:
                try:
                    act = do_action()
                    if act: actions += 1
                except Exception as e:
                    errors.append('action: ' + str(e)[:140])
                last_action = time.time()
            if elapsed - last_sample >= a.interval:
                sample(elapsed)
                last_sample = elapsed
            pg.wait_for_timeout(400)
        except Exception as e:
            errors.append('loop: ' + str(e)[:160])
            try:
                pg.wait_for_timeout(2000)
            except Exception:
                break
    sample(time.time() - t0)
    meta = {
        'url': a.url, 'start_utc': start.isoformat(timespec='seconds'),
        'end_utc': datetime.now(timezone.utc).isoformat(timespec='seconds'),
        'planned_minutes': a.minutes, 'actual_seconds': round(time.time() - t0, 1),
        'samples': len(rows), 'actions': actions, 'errors': errors[:50],
        'error_count': len(errors),
        'first_sample': rows[0] if rows else None,
        'last_sample': rows[-1] if rows else None,
    }
    with open(a.meta, 'w', encoding='utf-8') as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)
    try:
        b.close()
    except Exception:
        pass
    print('DONE', json.dumps({k: meta[k] for k in ('actual_seconds', 'samples', 'actions', 'error_count')}, ensure_ascii=False), flush=True)
