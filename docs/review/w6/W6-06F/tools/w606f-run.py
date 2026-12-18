import json, os, sys, time, threading, functools, http.server, socketserver
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = str(Path(__file__).resolve().parents[5])
OUT = os.path.join(ROOT, 'docs/review/w6/W6-06F')
os.makedirs(OUT, exist_ok=True)
PORT = 4174
BASE = f'http://127.0.0.1:{PORT}'

Handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=os.path.join(ROOT, 'dist'))
class ReuseServer(socketserver.TCPServer):
    allow_reuse_address = True
httpd = ReuseServer(('127.0.0.1', PORT), Handler)
threading.Thread(target=httpd.serve_forever, daemon=True).start()

READ_JS = r"""(() => {
  const pr = document.getElementById('panel-root');
  let save = {}, session = {}, guide = {};
  try { save = JSON.parse(localStorage.getItem('lingxu.save.v1') || '{}'); } catch {}
  try { session = JSON.parse(localStorage.getItem('lingxu.session.v1') || '{}'); } catch {}
  try { guide = JSON.parse(localStorage.getItem('lingxu.guide.v2') || '{}'); } catch {}
  const l = save.life || {};
  const vis = (el) => { if (!el || el.hidden) return false; const r = el.getBoundingClientRect(), s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.display !== 'none' && s.visibility !== 'hidden'; };
  const evOpts = [...pr.querySelectorAll('[data-ev]')].map(b => ({
    idx: b.dataset.ev,
    t: (b.querySelector('.lx-opt-t')?.innerText || b.innerText || '').replace(/\s+/g, ' ').trim(),
    chip: (b.querySelector('.ev-chip')?.innerText || '').replace(/\s+/g, ' ').trim(),
    full: (b.innerText || '').replace(/\s+/g, ' ').trim(),
  }));
  const aopts = [...pr.querySelectorAll('[data-aopt]')].map(b => ({
    id: b.dataset.aopt,
    t: (b.querySelector('.yc-main b')?.innerText || b.innerText || '').replace(/\s+/g, ' ').trim(),
    preview: (b.querySelector('.yc-main em')?.innerText || '').replace(/\s+/g, ' ').trim(),
    chip: (b.querySelector('.ev-chip')?.innerText || '').replace(/\s+/g, ' ').trim(),
    full: (b.innerText || '').replace(/\s+/g, ' ').trim(),
  }));
  const yopts = [...pr.querySelectorAll('[data-y]')].map(b => ({ id: b.dataset.y, full: (b.innerText || '').replace(/\s+/g, ' ').trim() }));
  const fate = document.getElementById('fate-pick');
  const fr = document.getElementById('first-run');
  const frn = document.getElementById('first-run-next');
  const ac = document.getElementById('act-card');
  const duel = document.getElementById('card-duel');
  const yr = document.getElementById('year-result');
  return {
    year: l.year, way: l.way || null, wayAt: l.wayAt || 0, span: l.span,
    origin: l.origin || null, gender: l.gender || '', name: l.name || '',
    spirit: !!save.spirit,
    sessionCard: session.card || '',
    panelOpen: pr.classList.contains('open'), pid: pr.dataset.pid || '',
    evTitle: (pr.querySelector('.ev-title')?.innerText || '').replace(/\s+/g, ' ').trim(),
    evKicker: (pr.querySelector('.ev-kicker')?.innerText || '').replace(/\s+/g, ' ').trim(),
    evAge: (pr.querySelector('.ev-age')?.innerText || '').replace(/\s+/g, ' ').trim(),
    evBody: (pr.querySelector('.ev-body')?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 200),
    evOpts, evNext: !!document.getElementById('ev-next'),
    lxResult: (pr.querySelector('.lx-result')?.innerText || '').replace(/\s+/g, ' ').trim(),
    aopts, yopts,
    panelText: (pr.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 300),
    firstRun: !!(fr && !fr.hidden), firstRunNext: !!(frn && !frn.hidden),
    fate: !!(fate && !fate.hidden), actCard: !!(ac && !ac.hidden),
    duel: !!(duel && duel.classList.contains('on')),
    duelBtns: duel && duel.classList.contains('on') ? [...duel.querySelectorAll('button')].map(b => ({ id: b.dataset.cd || '', t: (b.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 20), disabled: !!b.disabled })) : [],
    roll: !!document.getElementById('roll'),
    dockTravel: !!document.querySelector('#dock-actions [data-action="travel"]'),
    yearResult: yr && yr.classList.contains('show') ? (yr.innerText || '').replace(/\s+/g, ' ').trim() : null,
    bodyCls: document.body.className,
    guideSkipped: !!guide.skipped,
    guideWayDue: (() => { try { return window.__guide && window.__guide.wayDue(); } catch { return null; } })(),
    toast: [...document.querySelectorAll('.toast')].filter(vis).map(e => e.innerText.trim()).slice(-3),
  };
})()"""


def run_flow(page, skipped=False, label='main'):
    page.goto(BASE + '/', wait_until='domcontentloaded')
    page.wait_for_timeout(1200)
    page.evaluate("localStorage.clear()")
    page.reload(wait_until='domcontentloaded')
    page.wait_for_timeout(1200)
    # title -> 启航
    if page.query_selector('#menu-new'):
        page.evaluate("document.getElementById('menu-new').click()")
        page.wait_for_timeout(1200)
    else:
        page.goto(BASE + '/scenes.html?first=1', wait_until='domcontentloaded')
        page.wait_for_timeout(1200)
    if skipped:
        page.evaluate("localStorage.setItem('lingxu.guide.v2', JSON.stringify({v:2,skipped:true,done:false,seen:true,step:'',at:Date.now()}))")

    cards = []
    w_pick_shots = []
    actions = []
    notes = []
    console_errors = []
    page_errors = []
    page.on('console', lambda msg: console_errors.append(msg.text) if msg.type == 'error' else None)
    page.on('pageerror', lambda err: page_errors.append(str(err)))

    last_sig = ''
    guard = 0
    action_seq = ['travel', 'travel', 'seclude', 'travel', 'visit', 'travel', 'work', 'travel', 'rest', 'travel', 'explore']
    act_i = 0
    way_year = None
    after_way_until = None
    start = time.time()
    while guard < 1500 and time.time() - start < 240:
        guard += 1
        st = page.evaluate(READ_JS)
        year = st.get('year')
        if st.get('way') and way_year is None:
            way_year = st.get('wayAt') or year
            after_way_until = (year or 0) + 3
        if way_year is not None and year is not None and year >= after_way_until:
            break
        if year is not None and year >= 40:
            break
        # identity first-run
        if st['firstRun']:
            page.evaluate("(() => { const b=document.querySelector('[data-fr-gender]'); if(b) b.click(); const inp=document.getElementById('fr-name'); if(inp){inp.value='阿青'; inp.dispatchEvent(new Event('input',{bubbles:true}));} })()")
            page.wait_for_timeout(150)
            page.evaluate("document.getElementById('first-run-go')?.click()")
            page.wait_for_timeout(800)
            continue
        if st['fate']:
            page.evaluate("document.querySelector('[data-fp-confirm]')?.click()")
            page.wait_for_timeout(700)
            continue
        if st['firstRunNext']:
            page.evaluate("document.getElementById('first-run-next-go')?.click()")
            page.wait_for_timeout(1800)
            continue
        if st['duel']:
            # retreat then close
            btns = st.get('duelBtns') or []
            rb = next((b for b in btns if b['id'] == 'retreat' and not b['disabled']), None)
            if rb:
                page.evaluate("document.querySelector('#card-duel [data-cd=\"retreat\"]')?.click()")
            else:
                page.evaluate("document.querySelector('#card-duel [data-cd-close]')?.click()")
            page.wait_for_timeout(450)
            continue
        if st['actCard']:
            page.evaluate("document.getElementById('ac-ok')?.click()")
            page.wait_for_timeout(300)
            continue
        if st['panelOpen'] and st['evNext']:
            # result screen -> continue
            page.evaluate("document.getElementById('ev-next')?.click()")
            page.wait_for_timeout(650)
            continue
        if st['panelOpen'] and st['evOpts']:
            cid = st.get('sessionCard') or ''
            sig = f"{cid}|{st.get('evTitle')}|{year}|{len(st['evOpts'])}"
            if sig != last_sig:
                last_sig = sig
                rec = {
                    'index': len(cards) + 1,
                    'id': cid,
                    'title': st.get('evTitle'),
                    'kicker': st.get('evKicker'),
                    'age': st.get('evAge'),
                    'year': year,
                    'options': [o['t'] for o in st['evOpts']],
                }
                cards.append(rec)
                if cid == 'w_pick':
                    page.screenshot(path=os.path.join(OUT, f'{label}-w-pick-{year}.png'))
                    w_pick_shots.append({'file': f'{label}-w-pick-{year}.png', 'year': year, 'title': st.get('evTitle')})
                    notes.append(f"w_pick appeared at year {year}")
            # choose option
            idx = 0
            if cid != 'w_pick':
                # prefer non-duel option, low extra-year cost
                best = None
                for o in st['evOpts']:
                    txt = (o.get('t') or '') + ' ' + (o.get('chip') or '')
                    score = 0
                    if '斗法' in txt: score += 100
                    if '年' in (o.get('t') or ''): score += 5
                    if best is None or score < best[0]:
                        best = (score, o['idx'])
                if best is not None:
                    idx = best[1]
            page.evaluate(f"document.querySelector('#panel-root [data-ev=\"{idx}\"]')?.click()")
            page.wait_for_timeout(600)
            continue
        if st['panelOpen'] and st['aopts']:
            opts = st['aopts']
            o = next((x for x in opts if x.get('chip') == '选它'), opts[0] if opts else None)
            if o:
                actions.append({'year': year, 'action': st.get('pid'), 'kicker': st.get('evKicker'), 'option': o.get('id'), 'label': o.get('t')})
                page.evaluate(f"document.querySelector('#panel-root [data-aopt=\"{o['id']}\"]')?.click()")
                page.wait_for_timeout(750)
            continue
        if st['panelOpen'] and st['yopts']:
            page.evaluate("document.querySelector('#panel-root [data-y]')?.click()")
            page.wait_for_timeout(750)
            continue
        if st['panelOpen'] and st['roll']:
            page.evaluate("document.getElementById('roll')?.click()")
            page.wait_for_timeout(800)
            page.keyboard.press('Escape')
            page.wait_for_timeout(600)
            continue
        if st['panelOpen']:
            # plain panel (guide/fate etc.) -> escape
            page.keyboard.press('Escape')
            page.wait_for_timeout(350)
            continue
        if st['yearResult']:
            page.evaluate("document.getElementById('year-result')?.click()")
            page.wait_for_timeout(120)
            continue
        if st['dockTravel']:
            act = action_seq[act_i % len(action_seq)]
            act_i += 1
            # fallback if button missing/hidden
            ok = page.evaluate(f"(() => {{ const b=document.querySelector('#dock-actions [data-action=\"{act}\"]'); if(!b) return false; b.click(); return true; }})()")
            if not ok:
                page.evaluate("document.querySelector('#dock-actions [data-action=\"travel\"]')?.click()")
            page.wait_for_timeout(550)
            continue
        # maybe opening overlay / fog transition / scene not map
        page.wait_for_timeout(300)

    final = page.evaluate(READ_JS)
    page.screenshot(path=os.path.join(OUT, f'{label}-final.png'))
    return {
        'label': label,
        'skippedGuide': skipped,
        'way': final.get('way'),
        'wayAt': final.get('wayAt'),
        'finalYear': final.get('year'),
        'guideWayDue': final.get('guideWayDue'),
        'cards': cards,
        'wPickSeen': any(c['id'] == 'w_pick' for c in cards),
        'wPickCount': sum(1 for c in cards if c['id'] == 'w_pick'),
        'wPickShots': w_pick_shots,
        'actions': actions,
        'notes': notes,
        'consoleErrors': console_errors,
        'pageErrors': page_errors,
        'wallSec': round(time.time() - start, 1),
    }


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/opt/google/chrome/chrome', headless=True, args=['--no-sandbox', '--disable-gpu'])
    ctx = browser.new_context(viewport={'width': 1440, 'height': 900})
    page = ctx.new_page()
    main = run_flow(page, skipped=False, label='main')
    print('MAIN', json.dumps({k: main[k] for k in ['way','wayAt','finalYear','wPickSeen','wPickCount','wallSec','consoleErrors','pageErrors']}, ensure_ascii=False))
    print('cards:', len(main['cards']), [f"{c['id']}@{c['year']}" for c in main['cards'][:30]])
    # skipped guide targeted flow
    page2 = ctx.new_page()
    skip = run_flow(page2, skipped=True, label='skipped')
    print('SKIPPED', json.dumps({k: skip[k] for k in ['way','wayAt','finalYear','wPickSeen','wPickCount','wallSec','consoleErrors','pageErrors']}, ensure_ascii=False))
    print('skip cards:', len(skip['cards']), [f"{c['id']}@{c['year']}" for c in skip['cards'][:30]])
    browser.close()

httpd.shutdown()
with open(os.path.join(OUT, 'way-fallback-result.json'), 'w', encoding='utf-8') as f:
    json.dump({'main': main, 'skippedGuide': skip}, f, ensure_ascii=False, indent=2)
print('saved', os.path.join(OUT, 'way-fallback-result.json'))
