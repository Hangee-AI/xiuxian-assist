#!/usr/bin/env python3
"""W7-PK · 包内三件验证 + 离线冒烟（真实 Chromium，经包内 start.py 启动）。

用法：
  python3 deliver/W7-PK/verify_pk_browser.py --pkg <解压后的 lingxu-1.0.0-rc2-playable 目录> \
      --out docs/review/w7/PK
"""
import argparse
import json
import os
import shutil
import signal
import socket
import subprocess
import sys
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

CHROME = '/opt/google/chrome/chrome'


def wait_port(port, timeout=15):
    t0 = time.time()
    while time.time() - t0 < timeout:
        with socket.socket() as s:
            s.settimeout(0.3)
            if s.connect_ex(('127.0.0.1', port)) == 0:
                return True
        time.sleep(0.15)
    return False


def hide_onboarding(page):
    page.evaluate("""() => {
      for (const id of ['fate-pick', 'first-run', 'first-run-next', 'act-card', 'opening']) {
        const el = document.getElementById(id);
        if (el) { el.classList.remove('on'); el.hidden = true; el.style.display = 'none'; }
      }
      document.body.classList.remove('first-run', 'opening');
      const t = document.getElementById('toast');
      if (t) { t.classList.remove('show'); t.textContent = ''; }
    }""")


def setup_map(page, opts=None):
    opts = opts or {}
    page.evaluate("""(opts) => {
      for (const id of ['fate-pick', 'first-run', 'first-run-next', 'act-card', 'opening']) {
        const el = document.getElementById(id);
        if (el) { el.classList.remove('on'); el.hidden = true; el.style.display = 'none'; }
      }
      document.body.classList.remove('first-run', 'opening');
      const st = window.__scene.state();
      const l = st.life;
      l.year = opts.year ?? 22;
      l.span = opts.span ?? 80;
      l.realm = opts.realm ?? 0;
      l.lingshi = opts.lingshi ?? 8;
      l.wounds = opts.wounds === false ? [] : [{ name: '旧伤', until: (opts.year ?? 22) + 18, pen: 0.12 }];
      l.mind = opts.mind === false ? [] : [{ id: 'xiaoman_map', got: 16, due: (opts.year ?? 22) + 8 }];
      l.fateCardSkipped = true;
      l.way = 'sword';
      if (opts.sword) l.bag.sword = 'duanshui';
      st.merit = opts.merit ?? 20;
      window.__scene.render('map');
      const t = document.getElementById('toast');
      if (t) { t.classList.remove('show'); t.textContent = ''; }
    }""", opts)
    page.wait_for_timeout(400)


def setup_break_state(page, realm=0, year=30, span=80):
    page.evaluate("""({ realm, year, span }) => {
      const st = window.__scene.state();
      st.life.realm = realm;
      st.life.year = year;
      st.life.span = span;
      st.merit = 3000;
      st.life.dsl = Object.assign({}, st.life.dsl || {}, { done: 1 });
      st.tribulation = { ok: true, tries: 1 };
      st.life.heartDemon = 0;
      st.life.heartDemonQ = { done: { break: { qid: 'x', optionId: 'a', year } }, skipped: {}, history: [] };
      st.life.items = {};
      st.life.bag = Object.assign({}, st.life.bag || {}, { pill: 1, pillGrade: '中品' });
      st.life.flags = st.life.flags || {};
    }""", {'realm': realm, 'year': year, 'span': span})
    page.wait_for_timeout(200)


def new_ctx(browser, width=1440, height=900):
    ctx = browser.new_context(viewport={'width': width, 'height': height}, device_scale_factor=1)
    page = ctx.new_page()
    info = {'pageErrors': [], 'consoleErrors': [], 'externalRequests': [], 'badResponses': []}

    def on_request(req):
        u = req.url
        if u.startswith('http://127.0.0.1:') or u.startswith('data:') or u.startswith('blob:'):
            return
        info['externalRequests'].append(u)

    def on_response(resp):
        if resp.status >= 400:
            info['badResponses'].append({'status': resp.status, 'url': resp.url})

    page.on('pageerror', lambda e: info['pageErrors'].append(str(e)))
    page.on('console', lambda m: info['consoleErrors'].append(m.text) if m.type == 'error' and 'Failed to load resource' not in m.text else None)
    page.on('request', on_request)
    page.on('response', on_response)
    return ctx, page, info


def verify_title_and_first_card(browser, base, shots):
    ctx, page, info = new_ctx(browser, 1440, 900)
    result = {}
    try:
        page.goto(base + '/', wait_until='domcontentloaded')
        page.wait_for_timeout(900)
        page.evaluate("localStorage.clear()")
        page.reload(wait_until='domcontentloaded')
        page.wait_for_function("!!document.getElementById('title-version') && document.getElementById('title-version').textContent.trim().length > 0", timeout=15000)
        page.wait_for_timeout(300)
        footer = page.evaluate("document.getElementById('title-version').textContent.trim()")
        result['titleVersionText'] = footer
        result['titleVersionOk'] = ('v1.0.0-rc.1' in footer) and ('0.4.0' not in footer)
        page.screenshot(path=str(shots / 'footer-version-1440.png'))

        t0 = time.time()
        page.evaluate("document.getElementById('menu-new').click()")
        page.wait_for_timeout(180)
        page.evaluate("""(() => {
          const m = document.getElementById('title-confirm');
          if (m && !m.hidden) document.getElementById('confirm-new')?.click();
        })()""")
        page.wait_for_function("!!document.getElementById('lx-prologue')", timeout=10000)
        prologue_ms = round((time.time() - t0) * 1000)
        result['prologueStartMs'] = prologue_ms
        page.wait_for_function("!!document.querySelector('#first-run:not([hidden]) [data-fr-gender]')", timeout=22000)
        result['firstChoiceMs'] = round((time.time() - t0) * 1000)
        page.wait_for_timeout(400)
        page.screenshot(path=str(shots / 'first-run-1440.png'))

        page.evaluate("""(() => {
          document.querySelector('[data-fr-gender]').click();
          const i = document.getElementById('fr-name');
          if (i) { i.value = '阿青'; i.dispatchEvent(new Event('input', { bubbles: true })); }
        })()""")
        page.wait_for_timeout(180)
        page.evaluate("document.getElementById('first-run-go').click()")
        # W7-A2：首局先交出身卡（第一张事件卡），命格三选一后置到首卡结算之后
        page.wait_for_function("!!document.querySelector('#panel-root.open .lx-card')", timeout=12000)
        first_card_ms = round((time.time() - t0) * 1000)
        result['firstCardMs'] = first_card_ms
        result['firstCardWithin30s'] = first_card_ms <= 30000
        result['firstCardTitle'] = page.evaluate("document.querySelector('#panel-root.open .ev-title')?.innerText || document.querySelector('#panel-root.open .lx-card')?.innerText?.slice(0,80) || ''")
        page.screenshot(path=str(shots / 'first-card-1440.png'))
        result.update({k: info[k] for k in ('pageErrors', 'consoleErrors', 'externalRequests', 'badResponses')})
    finally:
        ctx.close()
    return result


def verify_breakthrough(browser, base, shots):
    ctx, page, info = new_ctx(browser, 1440, 900)
    result = {}
    try:
        page.goto(base + '/scenes.html', wait_until='domcontentloaded')
        page.wait_for_function('!!window.__scene', timeout=15000)
        page.wait_for_timeout(1200)
        hide_onboarding(page)
        setup_break_state(page, 0, 30, 80)
        page.evaluate("window.__scene.open('breakthrough')")
        page.wait_for_timeout(350)
        page.wait_for_selector('[data-break-mode="steady"]', timeout=5000)
        result['breakPanelOpened'] = True
        page.screenshot(path=str(shots / 'breakthrough-panel-1440.png'))
        page.click('[data-break-mode="steady"]')
        page.wait_for_selector('#break-cine.on', timeout=4000)
        page.wait_for_timeout(1600)
        overlay = page.evaluate("""() => {
          const el = document.getElementById('break-cine');
          if (!el) return null;
          const txt = (sel) => (el.querySelector(sel)?.innerText || '').replace(/\\s+/g, ' ').trim();
          return {
            cls: el.className,
            realm: el.dataset.realm || null,
            motif: el.dataset.motif || null,
            mode: el.dataset.mode || null,
            title: txt('.bc-rank'),
            omen: txt('.bc-omen-label'),
            line: txt('.bc-line'),
            inscription: txt('.bc-inscription'),
            seal: txt('.bc-seal'),
            skipVisible: !!el.querySelector('.bc-skip'),
          };
        }""")
        result['breakthroughCineOpened'] = bool(overlay and 'on' in overlay.get('cls', ''))
        result['breakthroughOverlay'] = overlay
        page.screenshot(path=str(shots / 'breakthrough-cine-1440.png'))
        # 可直接跳过并正常关闭
        if page.evaluate("!!document.querySelector('#break-cine .bc-skip')"):
            page.click('#break-cine .bc-skip')
        page.wait_for_function("!document.getElementById('break-cine')", timeout=5000)
        result['breakthroughClosed'] = True
        result.update({k: info[k] for k in ('pageErrors', 'consoleErrors', 'externalRequests', 'badResponses')})
    finally:
        ctx.close()
    return result


def verify_annual_cards(browser, base, shots):
    ctx, page, info = new_ctx(browser, 1440, 900)
    result = {}
    try:
        page.goto(base + '/scenes.html', wait_until='domcontentloaded')
        page.wait_for_function('!!window.__scene', timeout=15000)
        page.wait_for_timeout(1200)
        hide_onboarding(page)
        setup_map(page, {})
        page.click('#dock-cards')
        page.wait_for_selector('#panel-root.open .d4-panel[data-d4-mode="hand"]', timeout=4000)
        page.wait_for_timeout(500)
        hand = page.evaluate("""() => {
          const panel = document.querySelector('#panel-root.open .d4-panel');
          const cards = panel ? [...panel.querySelectorAll('.d4-card')] : [];
          return {
            open: !!panel,
            title: panel?.querySelector('.ev-title')?.innerText?.trim() || '',
            cardCount: cards.length,
            cards: cards.map(c => c.innerText.replace(/\\s+/g, ' ').trim().slice(0, 160)),
            panelText: (panel?.innerText || '').replace(/\\s+/g, ' ').trim().slice(0, 500),
          };
        }""")
        result['annualCardsOpened'] = bool(hand['open'] and hand['cardCount'] == 3)
        result['annualHand'] = hand
        page.screenshot(path=str(shots / 'annual-cards-1440.png'))
        page.click('#panel-root.open .d4-card')
        page.wait_for_selector('#panel-root.open .d4-confirm-panel', timeout=4000)
        page.wait_for_timeout(400)
        confirm = page.evaluate("""() => {
          const panel = document.querySelector('#panel-root.open .d4-confirm-panel');
          return {
            open: !!panel,
            text: (panel?.innerText || '').replace(/\\s+/g, ' ').trim().slice(0, 500),
          };
        }""")
        result['annualConfirmOpened'] = bool(confirm['open'])
        result['annualConfirm'] = confirm
        page.screenshot(path=str(shots / 'annual-confirm-1440.png'))
        result.update({k: info[k] for k in ('pageErrors', 'consoleErrors', 'externalRequests', 'badResponses')})
    finally:
        ctx.close()
    return result


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--pkg', required=True, help='解压后的 lingxu-1.0.0-rc2-playable 目录')
    ap.add_argument('--out', default=str(Path(__file__).resolve().parents[2] / 'docs' / 'review' / 'w7' / 'PK'))
    ap.add_argument('--port', type=int, default=4173)
    args = ap.parse_args()
    pkg = Path(args.pkg).resolve()
    out = Path(args.out).resolve()
    shots = out / 'shots'
    shots.mkdir(parents=True, exist_ok=True)
    if not (pkg / 'start.py').is_file() or not (pkg / 'dist' / 'index.html').is_file():
        print('包目录缺少 start.py 或 dist/index.html: ' + str(pkg), file=sys.stderr)
        return 2

    proc = subprocess.Popen(
        [sys.executable, str(pkg / 'start.py'), '--no-open', '--port', str(args.port)],
        cwd=str(pkg), stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True,
        start_new_session=True,
    )
    base = f'http://127.0.0.1:{args.port}'
    result = {
        'generatedAt': time.strftime('%Y-%m-%dT%H:%M:%S%z'),
        'packageRoot': str(pkg),
        'server': {'cmd': f'python3 start.py --no-open --port {args.port}', 'base': base},
    }
    try:
        if not wait_port(args.port):
            print('start.py 未能监听端口', file=sys.stderr)
            return 3
        with sync_playwright() as p:
            launch_args = ['--no-sandbox', '--disable-dev-shm-usage']
            browser = p.chromium.launch(executable_path=CHROME, headless=True, args=launch_args) if os.path.exists(CHROME) else p.chromium.launch(headless=True, args=launch_args)
            try:
                result['titleAndFirstCard'] = verify_title_and_first_card(browser, base, shots)
                result['breakthrough'] = verify_breakthrough(browser, base, shots)
                result['annualCards'] = verify_annual_cards(browser, base, shots)
            finally:
                browser.close()
    finally:
        try:
            os.killpg(proc.pid, signal.SIGTERM)
        except Exception:
            pass
        try:
            proc.wait(timeout=3)
        except Exception:
            try:
                os.killpg(proc.pid, signal.SIGKILL)
            except Exception:
                pass

    t = result.get('titleAndFirstCard', {})
    b = result.get('breakthrough', {})
    a = result.get('annualCards', {})
    checks = {
        'footerVersion': bool(t.get('titleVersionOk')),
        'firstCardWithin30s': bool(t.get('firstCardWithin30s')),
        'breakthroughCine': bool(b.get('breakthroughCineOpened') and b.get('breakthroughClosed')),
        'annualCards': bool(a.get('annualCardsOpened') and a.get('annualConfirmOpened')),
        'noPageErrors': all(not x.get('pageErrors') for x in (t, b, a)),
        'noExternalRequests': all(not x.get('externalRequests') for x in (t, b, a)),
    }
    result['checks'] = checks
    result['result'] = 'PASS' if all(checks.values()) else 'FAIL'
    out_file = out / 'offline-smoke.json'
    with open(out_file, 'w', encoding='utf-8') as f:
        json.dump(result, f, ensure_ascii=False, indent=2)
        f.write('\n')
    print(json.dumps({'result': result['result'], 'checks': checks, 'out': str(out_file)}, ensure_ascii=False, indent=2))
    print('titleVersionText =', t.get('titleVersionText'))
    print('firstCardMs =', t.get('firstCardMs'))
    print('breakthrough overlay title =', (b.get('breakthroughOverlay') or {}).get('title'))
    print('annual cards =', (a.get('annualHand') or {}).get('cardCount'))
    return 0 if result['result'] == 'PASS' else 1


if __name__ == '__main__':
    raise SystemExit(main())
