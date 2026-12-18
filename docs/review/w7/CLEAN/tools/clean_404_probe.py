#!/usr/bin/env python3
"""W7-CLEAN · 404 实机采集（标题 → 首小时全流程 → 图鉴（全 CG 已见）→ 结局终章页，1440/390）。

用法：
  python3 docs/review/w7/CLEAN/tools/clean_404_probe.py --dist /workspace/dist --out docs/review/w7/CLEAN --tag before
"""
import argparse
import json
import os
import signal
import socket
import subprocess
import sys
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

CHROME = '/opt/google/chrome/chrome'
VIEWPORTS = [('1440', 1440, 900), ('390', 390, 844)]

CODEX_SEED = {
    'v': 2,
    'cats': {
        'people': {'chen': 1, 'shen': 2, 'nvzi': 1},
        'close': {'chen': 1},
        'beasts': {'beast_01': 1, 'beast_02': 3},
        'recipes': {'r_huiqi': 1, 'r_ninglu': 2},
        'paths': {'dan': 1, 'fu': 1},
        'endings': {'stele': 1},
        'minds': {'xiaoman_map': 1, 'baitang_map': 1},
        'duel': {'sect_mate': 1, 'sword_spirit': 2},
        'g3_recipe': {'r_liaoshang': 1, 'r_huiqi': 1},
        'g3_product': {'p_liaoshang': 1},
        'scenery': {'sj_back_1': 20},
        'relics': {'t_grove': 1},
        'treasure': {'shijing_box': 1},
    },
    'seeds': {'gate-seed': 1},
}

CG_LIST_NAMES = [
    's01_gate', 's02_broom', 's03_refuse', 's04_bigmeet', 's05_oldman', 's06_zhao', 's07_stele',
    's08_chen', 's09_seventh', 's10_paper', 's11_book', 's12_cave', 's13_truth', 's14_night',
    'ch1_coal', 'ch2_rub', 'ch3_boy', 'ch4_tea', 'trib_q', 'trib_stage', 'death',
    'end_back', 'end_nameless', 'end_out', 'end_push', 'end_return', 'end_stele', 'end_thunder',
    'ending_ascend', 'ending_passing', 'ending_fall', 'ending_retire',
]


def wait_port(port, timeout=20):
    t0 = time.time()
    while time.time() - t0 < timeout:
        with socket.socket() as s:
            s.settimeout(0.3)
            if s.connect_ex(('127.0.0.1', port)) == 0:
                return True
        time.sleep(0.15)
    return False


def new_ctx(browser, width, height, init=None):
    ctx = browser.new_context(
        viewport={'width': width, 'height': height}, device_scale_factor=1,
        locale='zh-CN', is_mobile=width <= 500, has_touch=width <= 500,
    )
    if init:
        ctx.add_init_script(init)
    page = ctx.new_page()
    info = {'pageErrors': [], 'consoleErrors': [], 'consoleErrorsAll': [], 'badResponses': [], 'failedRequests': [], 'phase': 'init'}

    def on_response(resp):
        if resp.status >= 400:
            info['badResponses'].append({'phase': info['phase'], 'status': resp.status, 'url': resp.url})

    def on_requestfailed(req):
        info['failedRequests'].append({'phase': info['phase'], 'url': req.url, 'failure': (req.failure or '')[:200]})

    def on_console(m):
        if m.type == 'error':
            info['consoleErrorsAll'].append({'phase': info['phase'], 'text': m.text[:300]})
            if 'Failed to load resource' not in m.text:
                info['consoleErrors'].append({'phase': info['phase'], 'text': m.text[:300]})

    page.on('pageerror', lambda e: info['pageErrors'].append({'phase': info['phase'], 'error': str(e)[:300]}))
    page.on('console', on_console)
    page.on('response', on_response)
    page.on('requestfailed', on_requestfailed)
    return ctx, page, info


def overflow(page):
    return page.evaluate("() => ({scrollW: document.documentElement.scrollWidth, innerW: innerWidth, overflow: document.documentElement.scrollWidth > innerWidth})")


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


ENDING_SETUP = r"""
(key) => {
  const sc = window.__scene;
  const st = sc.state();
  const l = st.life;
  l.year = 84; l.span = 84; l.realm = 0; l.way = 'sword'; l.wayAt = 18; l.karma = 1;
  l.wu = 14; st.merit = 36;
  l.chronicle = [
    { year: 20, kind: 'deed', text: '你在山门口跪了一年，换了一个名字。' },
    { year: 33, kind: 'bond', text: '沈三把半块冷饼掰给你，说山上人多，别饿着。' },
    { year: 52, kind: 'deed', text: '你说：我上去。' },
    { year: 69, kind: 'omen', text: '你在井口站了很久，风从下面吹上来。' }
  ];
  l.choices = [
    { y: 20, id: 's02_broom', title: '扫地', t: '把那段路扫完' },
    { y: 52, id: 's13_truth', title: '山底下有东西', t: '我上去', key: 1 }
  ];
  l.mind = [];
  l.mindDone = { m_01: 1, m_02: 1, m_03: 1 };
  l.ledger = [];
  l.ledgerDone = { lg_a: 1, lg_b: 1, lg_c: 1, lg_d: 1 };
  l.ledgerLost = {};
  l.keepsakes = {
    zy_sword: { name: '周砚的剑', year: 60, from: '周砚' },
    hc_rub: { name: '无名经拓片', year: 43, from: '石室前辈' }
  };
  l.heartDemonQ = { done: { death: { qid: 'x', year: 0 }, leave: { qid: 'x', year: 0 }, break: { qid: 'x', year: 0 } }, skipped: {}, history: [] };
  l.heartDemon = 0;
  l.flags = { tribStarted: 1 };
  l.story = { seen: { s13_truth: 1 }, flags: { resolve: 'up' } };
  st.tribulation = { ok: true, rate: 0.75 };
  l.craft = l.craft || { paths: {} };
  l.craft.paths = l.craft.paths || {};
  if (key === 'stele') l.story.flags = { resolve: 'up' };
  try { sc.close(); } catch (e) {}
  l.story.flags = { ...l.story.flags, kneel: 1 };
  l.flags.endingRecorded = 0;
  sc.death();
  return true;
}
"""


def walk_viewport(browser, base, out, tag, w, h):
    ctx, page, info = new_ctx(browser, w, h)
    res = {'viewport': f'{w}x{h}', 'steps': {}, 'errors': info}
    try:
        info['phase'] = 'title'
        page.goto(base + '/', wait_until='domcontentloaded', timeout=60000)
        page.wait_for_timeout(800)
        page.evaluate("localStorage.clear()")
        page.reload(wait_until='domcontentloaded', timeout=60000)
        page.wait_for_function("!!document.getElementById('title-version') && document.getElementById('title-version').textContent.trim().length > 0", timeout=20000)
        page.wait_for_timeout(1200)
        res['steps']['title'] = {'footer': page.evaluate("document.getElementById('title-version').textContent.trim()"), 'overflow': overflow(page)}

        info['phase'] = 'first_hour'
        t0 = time.time()
        page.click('#menu-new')
        page.wait_for_timeout(220)
        page.evaluate("""() => { const m = document.getElementById('title-confirm'); if (m && !m.hidden) document.getElementById('confirm-new')?.click(); }""")
        page.wait_for_function("!!document.querySelector('#first-run:not([hidden]) [data-fr-gender]')", timeout=30000)
        page.evaluate("""() => {
          document.querySelector('[data-fr-gender]').click();
          const i = document.getElementById('fr-name');
          if (i) { i.value = '阿青'; i.dispatchEvent(new Event('input', { bubbles: true })); }
        }""")
        page.wait_for_timeout(180)
        page.click('#first-run-go')
        page.wait_for_function("!!document.querySelector('#panel-root.open .lx-card')", timeout=15000)
        page.wait_for_timeout(1100)
        res['steps']['first_card'] = {'ms': round((time.time() - t0) * 1000), 'title': page.evaluate("document.querySelector('#panel-root.open .lx-card .lx-card-title, #panel-root.open .lx-card .ev-title')?.innerText?.trim() || ''")}

        page.click('#panel-root.open [data-ev]')
        page.wait_for_selector('#panel-root.open .lx-card-done', timeout=8000)
        page.click('#ev-next')
        fate_visible = False
        try:
            page.wait_for_selector('#fate-pick:not([hidden])', timeout=8000)
            fate_visible = True
        except Exception:
            pass
        if fate_visible:
            page.wait_for_timeout(3200)
            page.locator('#fate-pick [data-fate-pick]').nth(1).click()
            page.wait_for_timeout(700)
            page.click('#fate-pick [data-fp-confirm]')
        res['steps']['fate_flip'] = {'visible': fate_visible}
        page.wait_for_selector('#first-run-next:not([hidden])', timeout=6000)
        page.click('#first-run-next-go')
        page.wait_for_timeout(1700)
        if page.locator('#roll').count() and page.locator('#roll').is_visible():
            page.click('#roll')
            page.wait_for_timeout(1100)
        for _ in range(6):
            state = page.evaluate("""() => {
              const r = document.getElementById('panel-root');
              const open = !!(r && r.classList.contains('open'));
              return { open, card: !!(r && r.querySelector('.lx-card')), d4: !!(r && r.querySelector('.d4-panel')), yc: !!(r && r.querySelector('.yc-panel')), close: !!(r && r.querySelector('[data-close]')) };
            }""")
            if not state['open']:
                break
            if state['card']:
                try:
                    if page.locator('#panel-root.open [data-ev]').count():
                        page.locator('#panel-root.open [data-ev]').first.click()
                        page.wait_for_selector('#panel-root.open .lx-card-done', timeout=4000)
                        page.click('#ev-next')
                    else:
                        page.keyboard.press('Escape')
                except Exception:
                    page.keyboard.press('Escape')
                page.wait_for_timeout(700)
            elif state['d4']:
                page.keyboard.press('Escape'); page.wait_for_timeout(400)
            elif state['yc']:
                page.locator('#panel-root.open [data-y]').first.click(); page.wait_for_timeout(300)
            elif state['close']:
                page.evaluate("() => document.querySelector('#panel-root.open [data-close]')?.click()"); page.wait_for_timeout(400)
            else:
                page.keyboard.press('Escape'); page.wait_for_timeout(400)
        page.evaluate("() => { try { window.__firstRun && window.__firstRun.release && window.__firstRun.release(); } catch(e) {} }")
        page.wait_for_timeout(500)
        page.evaluate("() => { try { window.__scene.go('map', '宗门 · 舆图'); } catch(e) {} }")
        page.wait_for_timeout(1300)
        for _ in range(8):
            state = page.evaluate("""() => {
              const r = document.getElementById('panel-root');
              const open = !!(r && r.classList.contains('open'));
              return { open, card: !!(r && r.querySelector('.lx-card')), d4: !!(r && r.querySelector('.d4-panel')), yc: !!(r && r.querySelector('.yc-panel')), close: !!(r && r.querySelector('[data-close]')) };
            }""")
            if not state['open']:
                break
            if state['card']:
                try:
                    if page.locator('#panel-root.open [data-ev]').count():
                        page.locator('#panel-root.open [data-ev]').first.click()
                        page.wait_for_selector('#panel-root.open .lx-card-done', timeout=4000)
                        page.click('#ev-next')
                    else:
                        page.keyboard.press('Escape')
                except Exception:
                    page.keyboard.press('Escape')
                page.wait_for_timeout(750)
            elif state['d4']:
                page.keyboard.press('Escape'); page.wait_for_timeout(400)
            elif state['yc']:
                page.locator('#panel-root.open [data-y]').first.click(); page.wait_for_timeout(300)
            elif state['close']:
                page.evaluate("() => document.querySelector('#panel-root.open [data-close]')?.click()"); page.wait_for_timeout(400)
            else:
                page.keyboard.press('Escape'); page.wait_for_timeout(400)
        page.wait_for_timeout(500)
        map_ok = False
        try:
            page.wait_for_selector('#dock-cards', state='visible', timeout=8000)
            map_ok = True
        except Exception:
            pass
        res['steps']['map'] = {'reached': map_ok}

        if map_ok:
            page.click('#dock-cards')
            page.wait_for_selector('#panel-root.open .d4-panel[data-d4-mode="hand"]', timeout=5000)
            page.wait_for_timeout(500)
            page.keyboard.press('Escape'); page.wait_for_timeout(450)
            page.keyboard.press('Escape'); page.wait_for_timeout(450)

        ledger_found = False
        for i in range(45):
            page.keyboard.press('n')
            page.wait_for_timeout(260)
            cur = page.evaluate("""() => {
              const root = document.getElementById('panel-root');
              const open = root && root.classList.contains('open');
              const card = root?.querySelector('.lx-card');
              const yc = root?.querySelector('.yc-panel');
              const d4 = root?.querySelector('.d4-panel');
              return { open, hasCard: !!card, hasD4: !!d4, hasYc: !!yc,
                isLedger: !!(card && (card.classList.contains('ledger') || card.querySelector('.ledger-mark'))),
                title: card?.querySelector('.lx-card-title, .ev-title')?.innerText?.trim() || '' };
            }""")
            if cur.get('hasD4'):
                page.keyboard.press('Escape'); page.wait_for_timeout(350); continue
            if cur['hasYc']:
                page.locator('#panel-root.open [data-y]').first.click(); page.wait_for_timeout(200); continue
            if not cur['hasCard']:
                continue
            if cur['isLedger']:
                page.wait_for_timeout(1100)
                try:
                    if page.locator('#panel-root.open .ledger-opt').count():
                        page.locator('#panel-root.open .ledger-opt').first.click()
                    elif page.locator('#panel-root.open [data-ev]').count():
                        page.locator('#panel-root.open [data-ev]').first.click()
                    else:
                        page.keyboard.press('Escape')
                    page.wait_for_selector('#panel-root.open .lx-card-done', timeout=8000)
                    page.click('#ev-next')
                except Exception:
                    page.keyboard.press('Escape')
                page.wait_for_timeout(900)
                for _ in range(3):
                    if not page.evaluate("() => document.getElementById('panel-root')?.classList.contains('open')"):
                        break
                    page.keyboard.press('Escape'); page.wait_for_timeout(300)
                try:
                    page.evaluate("() => document.getElementById('btn-ledger')?.click()")
                    page.wait_for_selector('#panel-root.open', timeout=5000)
                    page.wait_for_timeout(450)
                    page.keyboard.press('Escape'); page.wait_for_timeout(300)
                except Exception:
                    pass
                ledger_found = True
                break
            else:
                try:
                    if page.locator('#panel-root.open [data-ev]').count():
                        page.locator('#panel-root.open [data-ev]').first.click()
                        page.wait_for_selector('#panel-root.open .lx-card-done', timeout=5000)
                        page.click('#ev-next')
                    else:
                        page.keyboard.press('Escape')
                except Exception:
                    page.keyboard.press('Escape')
                page.wait_for_timeout(220)
        res['steps']['first_hour'] = {'ledgerFound': ledger_found}

        info['phase'] = 'ending'
        page.evaluate(ENDING_SETUP, 'stele')
        page.wait_for_timeout(1200)
        res['steps']['ending'] = page.evaluate("""() => {
          const ch = document.querySelector('.end-chapter');
          return { exists: !!ch, key: ch ? ch.getAttribute('data-ending-chapter') : '', overflowX: document.documentElement.scrollWidth > innerWidth };
        }""")
    except Exception as e:
        res['fatal'] = str(e)[:500]
        try:
            page.screenshot(path=str(out / 'shots' / f'clean-fatal-{tag}-{info["phase"]}.png'))
        except Exception:
            pass
    finally:
        ctx.close()
    return res


def codex_viewport(browser, base, out, tag, w, h):
    init = (
        "try { localStorage.setItem('lingxu.codex.v1', JSON.stringify(" + json.dumps(CODEX_SEED) + "));"
        " localStorage.setItem('lingxu.opened','1'); localStorage.setItem('lingxu.rail.closed','1'); } catch (e) {}"
    )
    ctx, page, info = new_ctx(browser, w, h, init=init)
    res = {'viewport': f'{w}x{h}', 'errors': info}
    try:
        info['phase'] = 'codex'
        page.goto(base + '/scenes.html', wait_until='domcontentloaded', timeout=60000)
        page.wait_for_function('!!window.__scene', timeout=20000)
        page.wait_for_timeout(1200)
        hide_onboarding(page)
        # 标记全部剧情 CG / 结局四族为已见，迫使图鉴把所有 CG 都请求一遍
        page.evaluate("""(names) => {
          const st = window.__scene.state();
          const l = st.life;
          l.cgSeen = l.cgSeen || {};
          for (const n of names) l.cgSeen[n] = 1;
          try { window.__scene.state().life = l; } catch (e) {}
        }""", CG_LIST_NAMES)
        page.evaluate("window.__scene.open('codex')")
        page.wait_for_selector('#panel-root .cx-prog', timeout=8000)
        page.wait_for_timeout(500)
        # 百册面板 → 点「CG 与实机掠影」进入 openCodex
        page.click('#panel-root [data-cx-cg]')
        page.wait_for_selector('#panel-root .cg-cell, #panel-root .cg-cell-pending', timeout=8000)
        page.wait_for_timeout(1800)
        # 滚到底，触发懒加载的实机掠影
        page.evaluate("""() => {
          const p = document.querySelector('#panel-root .panel');
          if (p) p.scrollTop = p.scrollHeight;
          window.scrollTo(0, document.body.scrollHeight);
        }""")
        page.wait_for_timeout(1500)
        res['codex'] = page.evaluate("""() => ({
          title: (document.querySelector('.panel-title')?.innerText || '').trim(),
          cgCells: document.querySelectorAll('.cg-cell').length,
          endCells: document.querySelectorAll('.cg-end-cell').length,
          galleryCells: document.querySelectorAll('.gal-cell[data-img]').length,
          overflowX: document.documentElement.scrollWidth > innerWidth
        })""")
    except Exception as e:
        res['fatal'] = str(e)[:400]
    finally:
        ctx.close()
    return res


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dist', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--tag', default='baseline')
    ap.add_argument('--port', type=int, default=4188)
    args = ap.parse_args()
    dist = Path(args.dist).resolve()
    out = Path(args.out).resolve()
    (out / 'shots').mkdir(parents=True, exist_ok=True)
    (out / 'json').mkdir(parents=True, exist_ok=True)

    proc = subprocess.Popen(
        [sys.executable, '-m', 'http.server', str(args.port), '--bind', '127.0.0.1', '--directory', str(dist)],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True,
    )
    base = f'http://127.0.0.1:{args.port}'
    result = {
        'generatedAt': time.strftime('%Y-%m-%dT%H:%M:%S%z'),
        'tag': args.tag,
        'dist': str(dist),
        'viewports': {},
    }
    try:
        if not wait_port(args.port):
            print('http.server 未能监听端口', file=sys.stderr)
            return 3
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=CHROME, headless=True, args=['--no-sandbox', '--disable-dev-shm-usage'])
            try:
                for tag, w, h in VIEWPORTS:
                    v = {}
                    v['walk'] = walk_viewport(browser, base, out, tag, w, h)
                    v['codex'] = codex_viewport(browser, base, out, tag, w, h)
                    result['viewports'][tag] = v
                    print(f'[{tag}] walk fatal={v["walk"].get("fatal")} codex fatal={v["codex"].get("fatal")}')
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
            pass

    # 汇总失败 URL（按 URL 去重，保留状态/视口/阶段）
    urls = {}
    for vtag, v in result['viewports'].items():
        for part in ('walk', 'codex'):
            errs = v[part].get('errors', {}) if part == 'walk' else v[part].get('errors', {})
            for b in errs.get('badResponses', []):
                key = b['url'].split('?')[0]
                it = urls.setdefault(key, {'url': key, 'statuses': [], 'phases': [], 'viewports': [], 'count': 0})
                if b['status'] not in it['statuses']:
                    it['statuses'].append(b['status'])
                if b['phase'] not in it['phases']:
                    it['phases'].append(b['phase'])
                if vtag not in it['viewports']:
                    it['viewports'].append(vtag)
                it['count'] += 1
    result['summary'] = {
        'unique404': len(urls),
        'total404Events': sum(x['count'] for x in urls.values()),
        'urls': sorted(urls.values(), key=lambda x: x['url']),
    }
    out_file = out / 'json' / f'probe-{args.tag}.json'
    with open(out_file, 'w', encoding='utf-8') as f:
        json.dump(result, f, ensure_ascii=False, indent=2)
        f.write('\n')
    print(json.dumps({'out': str(out_file), 'unique404': result['summary']['unique404'], 'total404Events': result['summary']['total404Events'], 'urls': [u['url'] for u in result['summary']['urls']]}, ensure_ascii=False, indent=2))
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
