#!/usr/bin/env python3
"""W7-B7 · 390×844 最终 20 张证据截图（真实无头 Chrome / Playwright）"""
import functools, http.server, json, os, socketserver, sys, threading, time
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DIST = os.path.join(ROOT, 'dist')
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'docs/review/w7/B7/shots-390')
CHROME = os.environ.get('CHROME_PATH', '/opt/google/chrome/chrome')
os.makedirs(OUT, exist_ok=True)

SEED = {
    'lingxu.opened': '1', 'lingxu.guide.seen': '1',
    'lingxu.guide.v2': json.dumps({'v': 2, 'skipped': True, 'done': False, 'seen': True, 'step': '', 'at': 1700000000000}),
    'lingxu.hour.v1': json.dumps({'v': 1, 'done': {'actions': 1, 'ledger': 1, 'gift': 1, 'break': 1, 'alchemy': 1, 'yujian': 1}, 'introDone': True, 'earlyClosed': True}),
    'lingxu.settings.v1': json.dumps({'highContrast': False, 'reduceMotion': False, 'textScale': 'standard'}),
    'lingxu.ach.v1': json.dumps({'v': 1, 'codexSeeded': 1,
        'unlocked': {'root': 1, 'first_event': 1, 'first_year': 1, 'sword': 1, 'pill': 1, 'mind': 1,
                     'ledger': 1, 'way': 1, 'zhuji': 1, 'jindan': 1, 'age20': 1, 'end_stele': 1,
                     'duel_first': 1, 'duel_win': 1},
        'endings': {}, 'seeds': {'demo': 0}, 'ended': {},
        'stats': {'lives': 1, 'deaths': 0, 'finished': 0, 'totalYears': 20, 'bestYear': 20, 'bestRank': 1}}),
}


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def start_server():
    for port in range(8160, 8260):
        try:
            httpd = socketserver.TCPServer(('127.0.0.1', port), functools.partial(Quiet, directory=DIST))
            threading.Thread(target=httpd.serve_forever, daemon=True).start()
            time.sleep(0.3)
            return f'http://127.0.0.1:{port}', httpd
        except OSError:
            continue
    raise RuntimeError('no free port')


base, httpd = start_server()


def add_seed(ctx):
    payload = json.dumps(SEED)
    ctx.add_init_script(
        "(() => { if (!location.origin.startsWith('http')) return; try { if (sessionStorage.getItem('__b7_seeded')) return;"
        " const vals = " + payload + "; for (const [k, v] of Object.entries(vals)) localStorage.setItem(k, v);"
        " sessionStorage.setItem('__b7_seeded', '1'); } catch (e) {} })();"
    )


def dismiss_fate(page):
    try:
        if page.locator('#fate-pick:not([hidden])').count():
            page.click('[data-fp-skip]', timeout=2500)
            page.wait_for_timeout(350)
            page.evaluate("() => { const t = document.getElementById('toast'); if (t) t.classList.remove('show'); }")
            page.wait_for_timeout(250)
    except Exception:
        pass


def new_ctx(browser, seeded=False):
    ctx = browser.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1,
                              is_mobile=True, has_touch=True)
    if seeded:
        add_seed(ctx)
    p = ctx.new_page()
    p._errs = []
    p.on('pageerror', lambda e: p._errs.append(str(e)))
    return ctx, p


def shot(p, name, wait=450):
    p.wait_for_timeout(wait)
    p.screenshot(path=os.path.join(OUT, name), full_page=False)
    print('shot', name)


def inject_ledger(p):
    p.evaluate("""() => {
      const st = window.__scene && window.__scene.state && window.__scene.state();
      if (!st || !st.life) return 0;
      const y = st.life.year || 16;
      st.life.ledger = [
        { id: 'w7_debt', kind: 'debt', name: '陈执事借去三枚灵石', amount: 1, due: y + 4, opened: y - 1, note: '说好炼成一炉丹就还。', who: 'chen' },
        { id: 'w7_favor', kind: 'favor', name: '青梧记下的一盏茶', amount: 1, due: y + 6, opened: y, note: '溪边遇雨，她分你半盏。', who: 'qingwu' },
        { id: 'w7_grudge', kind: 'grudge', name: '赵阈没接的那封帖', amount: 1, due: y + 8, opened: y, note: '山门大比之后，他一直记着。', who: 'zhao' },
        { id: 'w7_pact', kind: 'pact', name: '与沈三约好同扫剑冢', amount: 1, due: y + 2, opened: y, note: '落叶时一起去。', who: 'shen' },
      ];
      st.life.ledgerDone = {}; st.life.ledgerLost = {};
      window.__scene.open('ledger');
      return st.life.ledger.length;
    }""")


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=CHROME, headless=True, args=['--no-sandbox', '--mute-audio'])
    errs = []

    # 01-02 title + title settings
    ctx, p = new_ctx(browser)
    p.goto(base + '/index.html', wait_until='load'); p.wait_for_timeout(1100)
    shot(p, '01-title.png', 200)
    p.click('#menu-settings'); shot(p, '02-title-settings.png')
    errs += p._errs; p.close(); ctx.close()

    # 03-07 prologue -> first run -> details -> event card -> long card
    ctx, p = new_ctx(browser)
    p.goto(base + '/scenes.html?first=1', wait_until='load'); p.wait_for_timeout(2300)
    shot(p, '03-prologue.png', 100)
    if p.locator('#lx-pg-skip').count(): p.click('#lx-pg-skip')
    p.wait_for_selector('#first-run:not([hidden])', timeout=9000); shot(p, '04-first-run.png')
    p.click('#first-run details summary'); shot(p, '05-first-run-details.png')
    p.click('#first-run details summary')
    p.click('[data-fr-gender]'); p.fill('#fr-name', '阿青'); p.click('#first-run-go')
    p.wait_for_selector('#panel-root .ev-panel', timeout=7000); shot(p, '06-event-card-first.png', 700)
    p.evaluate("""() => {
      const evs = window.__scene.events ? window.__scene.events() : [];
      const ev = evs.find((e) => e && e.id === 'lg_yaopu_open') || evs.find((e) => e && typeof e.body === 'string' && e.body.length > 260);
      if (ev) window.__scene.card(ev);
    }""")
    shot(p, '07-event-card-long.png', 700)
    errs += p._errs; p.close(); ctx.close()

    # 08 fate pick overlay after first card
    ctx, p = new_ctx(browser)
    p.goto(base + '/scenes.html?first=1', wait_until='load'); p.wait_for_timeout(2200)
    if p.locator('#lx-pg-skip').count(): p.click('#lx-pg-skip')
    p.wait_for_selector('#first-run:not([hidden])', timeout=9000)
    p.click('[data-fr-gender]'); p.fill('#fr-name', '阿青'); p.click('#first-run-go')
    p.wait_for_selector('#panel-root .ev-panel', timeout=7000); p.wait_for_timeout(500)
    p.click('[data-ev]')
    p.wait_for_selector('#panel-root .lx-card-done', timeout=8000)
    p.click('#ev-next')
    p.wait_for_selector('#fate-pick:not([hidden])', timeout=8000)
    p.wait_for_timeout(2100)
    shot(p, '08-fate-pick.png', 100)
    errs += p._errs; p.close(); ctx.close()

    # 09-10 map + more drawer
    ctx, p = new_ctx(browser, seeded=True)
    p.goto(base + '/scenes.html?scene=map', wait_until='load'); p.wait_for_timeout(1700)
    dismiss_fate(p); shot(p, '09-map.png')
    p.click('#btn-more'); shot(p, '10-map-more.png')
    errs += p._errs; p.close(); ctx.close()

    # 11-12 ledger
    ctx, p = new_ctx(browser, seeded=True)
    p.goto(base + '/scenes.html?panel=ledger', wait_until='load'); p.wait_for_timeout(1700)
    dismiss_fate(p); inject_ledger(p); shot(p, '11-ledger.png')
    p.evaluate("() => { const el = document.querySelector('#panel-root .panel'); if (el) el.scrollTop = 420; }")
    shot(p, '12-ledger-actions.png')
    errs += p._errs; p.close(); ctx.close()

    # 13-14 codex + item detail
    ctx, p = new_ctx(browser, seeded=True)
    p.goto(base + '/scenes.html?panel=codex', wait_until='load'); p.wait_for_timeout(1700)
    dismiss_fate(p); shot(p, '13-codex.png')
    try:
        p.evaluate("() => { const d = document.querySelector('#panel-root details.cx-sec'); if (d && !d.open) d.querySelector('summary')?.click(); }")
        p.wait_for_timeout(350)
        p.evaluate("() => { const b = document.querySelector('#panel-root .cx-item'); if (b) b.click(); }")
        p.wait_for_timeout(300)
        p.evaluate("() => { const d = document.querySelector('#cx-detail'); if (d) d.scrollIntoView({ block: 'center' }); }")
        shot(p, '14-codex-detail.png')
    except Exception as e:
        errs.append('codex-detail: ' + str(e))
    errs += p._errs; p.close(); ctx.close()

    # 15-16 bio + expression
    ctx, p = new_ctx(browser, seeded=True)
    p.goto(base + '/scenes.html?panel=bio', wait_until='load'); p.wait_for_timeout(1700)
    dismiss_fate(p); shot(p, '15-bio.png')
    p.evaluate("() => { document.querySelector('[data-hero-expr=\"xiao\"]')?.click(); }")
    shot(p, '16-bio-expression.png', 500)
    errs += p._errs; p.close(); ctx.close()

    # 17-18 settings (top + scrolled)
    ctx, p = new_ctx(browser, seeded=True)
    p.goto(base + '/scenes.html?panel=archive&tab=settings', wait_until='load'); p.wait_for_timeout(1700)
    dismiss_fate(p); shot(p, '17-settings.png')
    p.evaluate("() => { const el = document.querySelector('#panel-root .panel'); if (el) el.scrollTop = 520; }")
    shot(p, '18-settings-scroll.png')
    errs += p._errs; p.close(); ctx.close()

    # 19-20 yujian portrait hint + dismissed
    ctx, p = new_ctx(browser)
    p.goto(base + '/yujian.html?from=index', wait_until='load'); p.wait_for_timeout(2600)
    shot(p, '19-yujian-hint.png', 100)
    p.evaluate("() => document.getElementById('rotate-hint-dismiss')?.click()")
    shot(p, '20-yujian-dismissed.png', 500)
    errs += p._errs; p.close(); ctx.close()

    browser.close()
httpd.shutdown()
print('errors:', errs[:5], 'count=', len(errs))
