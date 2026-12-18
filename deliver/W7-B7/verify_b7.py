#!/usr/bin/env python3
"""W7-B7 · 移动端 390 全套适配验收（真实无头 Chrome / Playwright）

用法：
  python3 deliver/W7-B7/verify_b7.py --out docs/review/w7/B7/after --label after
  python3 deliver/W7-B7/verify_b7.py --out /tmp/b7/before --label before --no-check
"""
import argparse, functools, http.server, json, os, socketserver, sys, threading, time
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DIST = os.path.join(ROOT, 'dist')
CHROME = os.environ.get('CHROME_PATH', '/opt/google/chrome/chrome')

METRICS_JS = r'''
() => {
  const vw = window.innerWidth, vh = window.innerHeight;
  const doc = document.documentElement;
  const vis = (el) => {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const path = (el) => {
    const bits = [];
    let e = el;
    for (let i = 0; i < 5 && e && e.nodeType === 1; i++) {
      let s = e.tagName.toLowerCase();
      if (e.id) { s += '#' + e.id; bits.unshift(s); break; }
      if (e.classList && e.classList.length) s += '.' + [...e.classList].slice(0, 3).join('.');
      bits.unshift(s);
      e = e.parentElement;
    }
    return bits.join(' > ');
  };
  const SKIP_OVER = '.title-bg, .tb-frame, #bg, #atmos, #people-rail, #stage, canvas, .cg-art, #cg, #fate-pick, #lx-prologue .lx-pg-scroll';
  const over = [];
  for (const el of document.querySelectorAll('body *')) {
    if (!vis(el)) continue;
    if (el.closest(SKIP_OVER)) continue;
    if (el.getAttribute('aria-hidden') === 'true') continue;
    const r = el.getBoundingClientRect();
    if (r.right > vw + 1 || r.left < -1) {
      over.push({ sel: path(el), left: Math.round(r.left), right: Math.round(r.right), w: Math.round(r.width) });
      if (over.length >= 15) break;
    }
  }
  const tsel = 'button, a[href], input, select, textarea, summary, [role="button"], [tabindex]';
  const small = [];
  let touchTotal = 0;
  for (const el of document.querySelectorAll(tsel)) {
    if (!vis(el) || el.disabled) continue;
    if (el.tagName.toLowerCase() === 'a' && !el.getAttribute('href')) continue;
    const r = el.getBoundingClientRect();
    touchTotal++;
    if (r.width < 43.5 || r.height < 43.5) {
      small.push({ sel: path(el), w: Math.round(r.width*10)/10, h: Math.round(r.height*10)/10,
        text: (el.innerText || el.value || el.getAttribute('aria-label') || '').trim().slice(0, 18) });
    }
  }
  const fonts = {};
  const tiny = [];
  let textTotal = 0;
  for (const el of document.querySelectorAll('body *')) {
    if (!vis(el)) continue;
    let hasText = false;
    for (const n of el.childNodes) { if (n.nodeType === 3 && n.textContent.trim()) { hasText = true; break; } }
    if (!hasText) continue;
    const fs = parseFloat(getComputedStyle(el).fontSize);
    if (!fs || fs < 1) continue;
    const k = Math.round(fs * 10) / 10;
    fonts[k] = (fonts[k] || 0) + 1;
    textTotal++;
    if (fs < 12) {
      tiny.push({ sel: path(el), fs: k, text: el.innerText.trim().slice(0, 24) });
      if (tiny.length >= 25) break;
    }
  }
  const fsOf = (sel) => {
    const el = document.querySelector(sel);
    if (!el || !vis(el)) return null;
    return Math.round(parseFloat(getComputedStyle(el).fontSize) * 10) / 10;
  };
  const keyFonts = {
    'event-body': fsOf('.ev-panel .ev-body'),
    'event-opt': fsOf('.ev-panel .ev-opts .btn'),
    'panel-text': fsOf('#panel-root .panel-text'),
    'codex-item': fsOf('#panel-root .cx-item'),
    'ledger-act': fsOf('#panel-root .lg-act'),
    'fr-goal': fsOf('.fr-goal'),
    'dock-act': fsOf('.dock-act'),
    'hud-btn': fsOf('#hud-btns button'),
    'yujian-skill': fsOf('.sk .sk-name'),
  };
  const rot = document.getElementById('rotate-hint');
  const rotateHint = rot ? {
    present: true,
    visible: vis(rot) && !rot.hidden,
    text: (rot.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80),
    dismiss: (() => { const b = rot.querySelector('button'); if (!b || !vis(b)) return null;
      const r = b.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) }; })(),
  } : { present: false, visible: false };
  return {
    url: location.href, title: document.title,
    vw, vh, scrollW: doc.scrollWidth, scrollH: doc.scrollHeight,
    overflowX: doc.scrollWidth - vw,
    contentOverflowCount: over.length, contentOverflow: over.slice(0, 8),
    touchTotal, smallCount: small.length, small: small.slice(0, 12),
    textTotal, tinyCount: tiny.length, tiny: tiny.slice(0, 12),
    fonts, keyFonts, rotateHint,
  };
}
'''

STATE_METRICS = ['overflowX', 'contentOverflowCount', 'smallCount', 'tinyCount']


def serve(dist):
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    port = 0
    for p in range(8150, 8250):
        try:
            httpd = socketserver.TCPServer(('127.0.0.1', p), functools.partial(Quiet, directory=dist))
            port = p
            threading.Thread(target=httpd.serve_forever, daemon=True).start()
            break
        except OSError:
            continue
    if not port:
        raise RuntimeError('no free port')
    time.sleep(0.3)
    return f'http://127.0.0.1:{port}', httpd


SEED = {
    'lingxu.opened': '1',
    'lingxu.guide.seen': '1',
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


def seed(page):
    page.evaluate("(vals) => { for (const [k, v] of Object.entries(vals)) localStorage.setItem(k, v); }", SEED)


def add_seed_script(ctx):
    payload = json.dumps(SEED)
    script = (
        "(() => { if (!location.origin.startsWith('http')) return;"
        " try { if (sessionStorage.getItem('__b7_seeded')) return;"
        " const vals = " + payload + ";"
        " for (const [k, v] of Object.entries(vals)) localStorage.setItem(k, v);"
        " sessionStorage.setItem('__b7_seeded', '1'); } catch (e) {} })();"
    )
    ctx.add_init_script(script)


def dismiss_fate(page):
    try:
        if page.locator('#fate-pick:not([hidden])').count():
            page.click('[data-fp-skip]', timeout=2500)
            page.wait_for_timeout(400)
            page.evaluate("() => { const t = document.getElementById('toast'); if (t) t.classList.remove('show'); }")
            page.wait_for_timeout(250)
            return True
    except Exception:
        pass
    return False


def inject_ledger(page):
    page.evaluate("""() => {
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


def new_page(ctx):
    p = ctx.new_page()
    p._errs = []
    p._pageerrs = []
    p.on('pageerror', lambda e: p._pageerrs.append('pageerror: ' + str(e)))

    def on_console(m):
        if m.type != 'error':
            return
        t = m.text or ''
        if 'Failed to load resource' in t or 'bad HTTP response code' in t:
            return
        p._errs.append('console: ' + t)

    p.on('console', on_console)
    return p


def run(out, label, check, dist=None):
    os.makedirs(out, exist_ok=True)
    base, httpd = serve(dist or DIST)
    res = {'label': label, 'base': base, 'states': {}, 'checks': []}

    def shot(page, vp, state, wait=650):
        page.wait_for_timeout(wait)
        page.screenshot(path=os.path.join(out, f'{vp}-{state}.png'), full_page=False)

    def record(p, vp, state):
        m = p.evaluate(METRICS_JS)
        m['errs'] = p._errs[-4:]
        m['pageErrors'] = p._pageerrs[-4:]
        res['states'][f'{vp}-{state}'] = m
        return m

    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=CHROME, headless=True,
                                     args=['--no-sandbox', '--mute-audio'])
        for vp, vw, vh, mobile in [('390x844', 390, 844, True), ('1440x900', 1440, 900, False)]:
            # title
            ctx = browser.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=1,
                                      is_mobile=mobile, has_touch=mobile)
            p = new_page(ctx)
            p.goto(base + '/index.html', wait_until='load')
            p.wait_for_timeout(1100)
            shot(p, vp, 'title'); record(p, vp, 'title')
            try:
                p.click('#menu-settings', timeout=3000)
                p.wait_for_timeout(450)
                shot(p, vp, 'title-settings'); record(p, vp, 'title-settings')
            except Exception as e:
                res['states'][f'{vp}-title-settings'] = {'error': str(e)}
            p.close(); ctx.close()

            # prologue / first-run / event-card / long-card
            ctx = browser.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=1,
                                      is_mobile=mobile, has_touch=mobile)
            p = new_page(ctx)
            p.goto(base + '/scenes.html?first=1', wait_until='load')
            p.wait_for_timeout(2400)
            shot(p, vp, 'prologue'); record(p, vp, 'prologue')
            try:
                if p.locator('#lx-pg-skip').count():
                    p.click('#lx-pg-skip')
                p.wait_for_selector('#first-run:not([hidden])', timeout=9000)
                p.wait_for_timeout(450)
                shot(p, vp, 'first-run'); record(p, vp, 'first-run')
                p.click('[data-fr-gender]')
                p.fill('#fr-name', '阿青')
                p.click('#first-run-go')
                p.wait_for_selector('#panel-root .ev-panel', timeout=7000)
                p.wait_for_timeout(700)
                shot(p, vp, 'event-card'); record(p, vp, 'event-card')
                p.evaluate("""() => {
                  const evs = window.__scene.events ? window.__scene.events() : [];
                  const ev = evs.find((e) => e && e.id === 'lg_yaopu_open') ||
                    evs.filter((e) => e && typeof e.body === 'string').sort((a, b) => b.body.length - a.body.length)[0];
                  if (ev) window.__scene.card(ev);
                }""")
                p.wait_for_timeout(700)
                shot(p, vp, 'long-card'); record(p, vp, 'long-card')
            except Exception as e:
                res['states'][f'{vp}-event-card'] = {'error': str(e), 'errs': p._errs[-3:]}
            res['states'][f'{vp}-prologue-errs'] = p._errs[-5:]
            p.close(); ctx.close()

            # seeded panels
            for state, url in [
                ('map', '/scenes.html?scene=map'),
                ('ledger', '/scenes.html?panel=ledger'),
                ('codex', '/scenes.html?panel=codex'),
                ('bio', '/scenes.html?panel=bio'),
                ('settings', '/scenes.html?panel=archive&tab=settings'),
            ]:
                ctx = browser.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=1,
                                          is_mobile=mobile, has_touch=mobile)
                p = new_page(ctx)
                add_seed_script(ctx)
                p.goto(base + url, wait_until='load')
                p.wait_for_timeout(1700)
                dismiss_fate(p)
                if state == 'ledger':
                    inject_ledger(p)
                    p.wait_for_timeout(500)
                if state == 'map':
                    p.wait_for_timeout(500)
                shot(p, vp, state); record(p, vp, state)
                res['states'][f'{vp}-{state}-errs'] = p._errs[-5:]
                p.close(); ctx.close()

            # yujian portrait
            ctx = browser.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=1,
                                      is_mobile=mobile, has_touch=mobile)
            p = new_page(ctx)
            p.goto(base + '/yujian.html?from=index', wait_until='load')
            p.wait_for_timeout(2600)
            shot(p, vp, 'yujian', wait=200)
            m = record(p, vp, 'yujian')
            if vp == '390x844':
                try:
                    btn = p.locator('#rotate-hint button').first
                    if btn.count() and btn.is_visible():
                        p.evaluate("() => document.getElementById('rotate-hint-dismiss')?.click()")
                        p.wait_for_timeout(500)
                        shot(p, vp, 'yujian-dismissed', wait=200)
                        m2 = record(p, vp, 'yujian-dismissed')
                        res['states']['390x844-yujian-dismissed-hint'] = p.evaluate(
                            "() => { const r = document.getElementById('rotate-hint'); return r ? !r.hidden && getComputedStyle(r).display !== 'none' : false; }")
                except Exception as e:
                    res['states']['390x844-yujian-dismissed-err'] = str(e)
            res['states'][f'{vp}-yujian-errs'] = p._errs[-5:]
            p.close(); ctx.close()

        # yujian landscape 844x390 (390 rotated)
        ctx = browser.new_context(viewport={'width': 844, 'height': 390}, device_scale_factor=1,
                                  is_mobile=True, has_touch=True)
        p = new_page(ctx)
        p.goto(base + '/yujian.html?from=index', wait_until='load')
        p.wait_for_timeout(2600)
        shot(p, '844x390', 'yujian', wait=200)
        record(p, '844x390', 'yujian')
        p.close(); ctx.close()
        browser.close()
    httpd.shutdown()

    # checks
    def add(name, ok, detail=''):
        res['checks'].append({'name': name, 'ok': bool(ok), 'detail': str(detail)})

    for vp in ['390x844', '1440x900']:
        for state in ['title', 'title-settings', 'prologue', 'first-run', 'event-card', 'long-card',
                      'map', 'ledger', 'codex', 'bio', 'settings', 'yujian']:
            m = res['states'].get(f'{vp}-{state}')
            if not m or 'error' in m:
                add(f'{vp} {state} 状态可达', False, (m or {}).get('error', 'missing'))
                continue
            add(f'{vp} {state} 无横向滚动', m['overflowX'] <= 0, f"overflowX={m['overflowX']}px")
            if vp == '390x844':
                add(f'{vp} {state} 内容无横向溢出', m['contentOverflowCount'] == 0,
                    f"count={m['contentOverflowCount']} {m['contentOverflow'][:2]}")
                add(f'{vp} {state} 触控均 ≥44px', m['smallCount'] == 0,
                    f"small={m['smallCount']} {m['small'][:2]}")
                add(f'{vp} {state} 字号均 ≥12px', m['tinyCount'] == 0,
                    f"tiny={m['tinyCount']} {m['tiny'][:2]}")
            add(f'{vp} {state} 无 JS error', len(m.get('errs') or []) == 0 and len(m.get('pageErrors') or []) == 0,
                ((m.get('errs') or []) + (m.get('pageErrors') or []))[:1])

    yj = res['states'].get('390x844-yujian', {})
    rot = yj.get('rotateHint', {})
    add('390x844 云游竖屏显示横屏提示', rot.get('present') and rot.get('visible'), rot)
    add('390x844 云游横屏提示文案含「横屏」', '横屏' in (rot.get('text') or ''), rot.get('text'))
    add('390x844 云游横屏提示按钮 ≥44px',
        bool(rot.get('dismiss') and rot['dismiss']['w'] >= 44 and rot['dismiss']['h'] >= 44), rot.get('dismiss'))
    add('390x844 云游可关闭横屏提示继续竖屏游玩',
        res['states'].get('390x844-yujian-dismissed-hint') is False,
        res['states'].get('390x844-yujian-dismissed-hint'))
    yjl = res['states'].get('844x390-yujian', {})
    add('844x390 云游横屏不显示横屏提示', not yjl.get('rotateHint', {}).get('visible'),
        yjl.get('rotateHint'))
    dtype = res['states'].get('1440x900-yujian', {})
    add('1440x900 云游桌面不显示横屏提示', not dtype.get('rotateHint', {}).get('visible'),
        dtype.get('rotateHint'))
    add('844x390 云游横屏无横向滚动', yjl.get('overflowX', 1) <= 0, yjl.get('overflowX'))

    with open(os.path.join(out, 'audit.json'), 'w') as f:
        json.dump(res, f, ensure_ascii=False, indent=2)

    failed = [c for c in res['checks'] if not c['ok']]
    print(f'== W7-B7 {label}: {len(res["checks"]) - len(failed)} PASS / {len(failed)} FAIL ==')
    for vp in ['390x844', '1440x900']:
        for state in ['title', 'title-settings', 'prologue', 'first-run', 'event-card', 'long-card',
                      'map', 'ledger', 'codex', 'bio', 'settings', 'yujian']:
            m = res['states'].get(f'{vp}-{state}')
            if m and 'error' not in m:
                print(f"  {vp:8s} {state:14s} ovX={m['overflowX']:3d} cOver={m['contentOverflowCount']:2d} "
                      f"small={m['smallCount']:3d} tiny={m['tinyCount']:3d} keyFonts={m['keyFonts']}")
    if failed:
        print(f'-- {len(failed)} failed --')
        for c in failed[:30]:
            print(f"  FAIL {c['name']} · {c['detail'][:140]}")
    return 0 if (not check or not failed) else 1


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default=os.path.join(ROOT, 'docs/review/w7/B7/after'))
    ap.add_argument('--label', default='after')
    ap.add_argument('--no-check', action='store_true')
    ap.add_argument('--dist', default='')
    args = ap.parse_args()
    sys.exit(run(os.path.abspath(args.out), args.label, not args.no_check, os.path.abspath(args.dist) if args.dist else None))
