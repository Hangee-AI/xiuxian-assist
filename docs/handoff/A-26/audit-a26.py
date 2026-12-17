#!/usr/bin/env python3
"""
A-26 发布回归矩阵（只读审计；不改 src/）
- 浏览器/视口矩阵：Chromium(系统 Chrome 157) + Firefox(Playwright 151)
- 视口：1440x900 / 390x844 / 768x1024
- 页面：标题 / 主游戏舆图 / 云游 / 后山秘境 / 剑狱 / 山门全景
- 断网 SW：四入口（标题/主游戏/云游/后山/剑狱）
- 旧档迁移：0.2.1 真实存档（fixtures-save-021.json）→ 0.3.0 基线
- 入口互跳：标题/主游戏/云游/后山/剑狱

用法：
  python3 docs/handoff/A-26/audit-a26.py --out docs/handoff/A-26/raw
  python3 docs/handoff/A-26/audit-a26.py --section nav
"""
import argparse
import functools
import http.server
import json
import os
import socketserver
import sys
import threading
import time
import traceback

from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
DIST = os.path.join(ROOT, 'dist')
FIXTURE_FILE = os.path.join(os.path.dirname(__file__), 'fixtures-save-021.json')
SHOTS = os.path.join(ROOT, 'docs', 'review', 'A-26')

CHROME = '/opt/google/chrome/chrome'
CHROME_ARGS = [
    '--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader',
    '--disable-dev-shm-usage', '--hide-scrollbars', '--no-first-run',
    '--no-default-browser-check', '--disable-extensions', '--disable-sync',
    '--disable-background-networking', '--disable-component-update',
]

# clone 故意不带 / 缺件属预期（DISPATCH_W5_VISIBLE §1.2）
EXPECTED_MISSING_SUBSTRS = (
    '/assets/video/',
    '/assets/voice/bgm/',
    '/assets/dungeon/',
    '/public/assets/dungeon/',
    '/assets/world/',
    '/assets/pano/',
    '/assets/hero/hero_face.png',
    '/assets/scenes/resp/realm-v3-960.jpg',
    '/assets/fonts/',
    '/mingw64/',
)
EXPECTED_MISSING_EXACT = set()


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
        self.thread = threading.Thread(target=self.httpd.serve_forever, daemon=True)
        self.thread.start()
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


def classify_failure(url, base):
    rel = url.replace(base, '')
    if any(s in rel for s in EXPECTED_MISSING_SUBSTRS) or rel in EXPECTED_MISSING_EXACT:
        return 'expected_clone_missing'
    return 'unexpected'


def launch(browser, engine):
    if engine == 'chromium':
        return browser.chromium.launch(executable_path=CHROME, headless=True, args=CHROME_ARGS)
    return browser.firefox.launch(headless=True)


def fixture_script(fixture, sidecars=True):
    fj = json.dumps(fixture)
    old_settings = json.dumps({'textScale': 'small', 'highContrast': True})
    old_codex = json.dumps({'v': 1, 'cats': {}, 'seeds': {}})
    old_yujian = json.dumps({'v': 1, 'seen': {'gate_arch': True}, 'routes': ['gate']})
    inject = ""
    if sidecars:
        inject = f"""
        localStorage.setItem('lingxu.settings.v1', '{old_settings.replace("'", "\\'")}');
        localStorage.setItem('lingxu.codex.v1', '{old_codex.replace("'", "\\'")}');
        localStorage.setItem('lingxu.yujian.v1', '{old_yujian.replace("'", "\\'")}');
        """
    return f"""
    (() => {{
      try {{
        if (!localStorage.getItem('__a26_seeded')) {{
          localStorage.setItem('lingxu.save.v1', {json.dumps(fj)});
          {inject}
          localStorage.setItem('lingxu.opened', '1');
          localStorage.setItem('__a26_seeded', '1');
        }}
      }} catch (e) {{}}
    }})();
    """


def make_context(br, engine, width, height, fixture=None, mobile=False):
    kw = {'viewport': {'width': width, 'height': height}}
    if mobile and engine == 'chromium':
        kw.update({'is_mobile': True, 'has_touch': True})
    ctx = br.new_context(**kw)
    if fixture is not None:
        ctx.add_init_script(fixture_script(fixture, sidecars=True))
    return ctx


def attach_listeners(page, base):
    state = {'pageerrors': [], 'consoleErrors': [], 'httpFails': [], 'reqFails': []}

    def on_pageerror(e):
        state['pageerrors'].append(str(e))

    def on_console(m):
        if m.type == 'error':
            state['consoleErrors'].append(m.text)

    def on_response(r):
        if r.status >= 400:
            rel = r.url.replace(base, '')
            state['httpFails'].append({
                'status': r.status, 'url': rel,
                'class': classify_failure(r.url, base),
            })

    def on_reqfail(r):
        err = r.failure or ''
        if 'ERR_ABORTED' in err or 'NS_BINDING_ABORTED' in err:
            return
        rel = r.url.replace(base, '')
        state['reqFails'].append({
            'url': rel, 'error': err,
            'class': classify_failure(r.url, base),
        })

    page.on('pageerror', on_pageerror)
    page.on('console', on_console)
    page.on('response', on_response)
    page.on('requestfailed', on_reqfail)
    return state


def wait_ready(page, name, timeout=60000):
    if name == 'title':
        page.wait_for_function(
            "document.getElementById('menu-new') && document.getElementById('title-version')?.textContent.length > 0",
            timeout=timeout)
    elif name == 'scenes':
        page.wait_for_function(
            "!!window.__scene && document.getElementById('spots')?.dataset.scene === 'map'",
            timeout=timeout)
    elif name == 'yujian':
        page.wait_for_function("!!window.__yujian && window.__yujian.ready === true", timeout=timeout)
    elif name == 'shijing':
        page.wait_for_function(
            "!!window.__shijing && typeof window.__shijing.scene === 'function'", timeout=timeout)
    elif name == 'dungeon':
        page.wait_for_function(
            "document.title.includes('剑狱') && !!document.querySelector('canvas')", timeout=timeout)
    elif name == 'panorama':
        page.wait_for_function("document.title.includes('山门')", timeout=timeout)
    else:
        page.wait_for_load_state('load', timeout=timeout)


def click(page, sel, force=False, timeout=15000):
    return page.locator(sel).first.click(force=force, timeout=timeout)


def js_click(page, sel):
    page.evaluate("(sel)=>{const el=document.querySelector(sel); if(!el) throw new Error('missing '+sel); el.click();}", sel)


def mouse_click(page, sel, timeout=15000):
    el = page.locator(sel).first
    el.wait_for(state='visible', timeout=timeout)
    box = el.bounding_box()
    if not box:
        raise RuntimeError(f'no bounding box for {sel}')
    page.mouse.click(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2)


def quiet_yujian(page):
    """导航/交互验证时停掉 3D 软件渲染（只影响帧渲染开销，不改逻辑；矩阵截图另跑）。"""
    try:
        page.evaluate("window.__yujian._renderer.render = function () {}")
    except Exception:
        pass


PAGES = [
    ('title', '/'),
    ('scenes', '/scenes.html?scene=map'),
    ('yujian', '/yujian.html'),
    ('shijing', '/shijing.html'),
    ('dungeon', '/dungeon.html?from=index'),
    ('panorama', '/panorama.html'),
]


def detail_js(name):
    if name == 'title':
        return """(() => {
          const r = (sel) => { const el = document.querySelector(sel); if (!el) return null;
            const b = el.getBoundingClientRect(); return {w: Math.round(b.width), h: Math.round(b.height), visible: b.width > 0 && b.height > 0}; };
          return {version: document.getElementById('title-version')?.textContent || '',
                  continueDisabled: document.getElementById('menu-continue')?.disabled,
                  saveText: document.getElementById('title-save-text')?.textContent || '',
                  newBtn: r('#menu-new'), yujianBtn: r('#menu-yujian'), shijingBtn: r('#menu-shijing')};
        })()"""
    if name == 'scenes':
        return """(() => ({scene: document.getElementById('spots')?.dataset.scene || '',
          sceneTitle: document.querySelector('#scene-title, .scene-title, h1')?.textContent?.trim().slice(0, 40) || '',
          hudVisible: !!document.querySelector('#hud-btns') && getComputedStyle(document.getElementById('hud-btns')).display !== 'none',
          dockVisible: !!document.getElementById('map-dock') && !document.getElementById('map-dock').hidden,
          spots: document.querySelectorAll('#spots .spot').length,
          bodyClass: document.body.className}))()"""
    if name == 'yujian':
        return """(() => { const tp = document.getElementById('touch-pad');
          return {ready: !!window.__yujian?.ready, zone: window.__yujian?.state?.zone || '',
                  loadMs: window.__yujian?.loadMs || 0, buildMs: window.__yujian?.buildMs || 0,
                  canvas: !!document.querySelector('canvas'),
                  touchPad: tp ? getComputedStyle(tp).display : 'none',
                  hint: document.getElementById('btn-map')?.getAttribute('href') || ''}; })()"""
    if name == 'shijing':
        return """(() => ({ready: !!window.__shijing, scene: window.__shijing?.scene?.() || '',
          quality: window.__shijing?.quality || '', canvas: !!document.querySelector('canvas'),
          switchBtns: document.querySelectorAll('.sw').length}))()"""
    if name == 'dungeon':
        return """(() => ({title: document.title, canvas: !!document.querySelector('canvas'),
          hasLeave: typeof window.leaveDungeon === 'function',
          fromIndex: location.search}))()"""
    if name == 'panorama':
        return """(() => ({title: document.title, canvas: !!document.querySelector('canvas'),
          bodyClass: document.body.className}))()"""
    return '({})'


SCREENSHOT_PLAN = {
    ('chromium', 'title'): [1440, 390, 768],
    ('chromium', 'scenes'): [1440, 390, 768],
    ('chromium', 'yujian'): [1440, 390],
    ('chromium', 'shijing'): [1440, 390],
    ('chromium', 'dungeon'): [1440, 390],
    ('chromium', 'panorama'): [1440, 390],
    ('firefox', 'title'): [1440, 390],
    ('firefox', 'scenes'): [1440, 390, 768],
    ('firefox', 'yujian'): [1440],
    ('firefox', 'shijing'): [1440],
    ('firefox', 'dungeon'): [1440],
    ('firefox', 'panorama'): [1440],
}

VIEWPORTS = [(1440, 900), (390, 844), (768, 1024)]


def run_matrix(browsers, base, fixture, log):
    out = []
    for engine in ['chromium', 'firefox']:
        for (w, h) in VIEWPORTS:
            ctx = make_context(browsers[engine], engine, w, h, fixture=fixture,
                               mobile=(w == 390 and engine == 'chromium'))
            for name, path in PAGES:
                # Firefox 3D/全景在 390/768 省掉重复，避免 20s/次的软渲染重复；Chromium 全矩阵
                if engine == 'firefox' and name in ('yujian', 'shijing', 'dungeon', 'panorama') and w != 1440:
                    continue
                page = ctx.new_page()
                st = attach_listeners(page, base)
                rec = {'engine': engine, 'viewport': f'{w}x{h}', 'page': name, 'path': path}
                t0 = time.time()
                try:
                    page.goto(base + path, wait_until='domcontentloaded', timeout=60000)
                    wait_ready(page, name, timeout=60000)
                    rec['ready'] = True
                except Exception as e:
                    rec['ready'] = False
                    rec['ready_error'] = str(e)[:300]
                rec['elapsed_ms'] = int((time.time() - t0) * 1000)
                time.sleep(2.0 if name in ('shijing', 'yujian') else 1.2)
                try:
                    rec['detail'] = page.evaluate(detail_js(name))
                    rec['overflow'] = page.evaluate(
                        'document.documentElement.scrollWidth - window.innerWidth')
                    rec['title'] = page.title()
                except Exception as e:
                    rec['detail_error'] = str(e)[:200]
                rec['pageerrors'] = st['pageerrors']
                rec['consoleErrors'] = st['consoleErrors']
                rec['httpFails'] = st['httpFails']
                rec['reqFails'] = st['reqFails']
                rec['unexpected_fails'] = [x for x in st['httpFails'] + st['reqFails']
                                           if x.get('class') != 'expected_clone_missing']
                if w in SCREENSHOT_PLAN.get((engine, name), []):
                    safe_w = f'{w}x{h}'
                    shot = os.path.join(SHOTS, f'matrix-{engine}-{safe_w}-{name}.png')
                    try:
                        page.screenshot(path=shot, full_page=False)
                        rec['screenshot'] = os.path.relpath(shot, ROOT)
                    except Exception as e:
                        rec['screenshot_error'] = str(e)[:120]
                out.append(rec)
                log(f"matrix {engine} {w}x{h} {name}: ready={rec['ready']} overflow={rec.get('overflow')} "
                    f"errs={len(rec['pageerrors'])}+{len(rec['consoleErrors'])} unexpected={len(rec['unexpected_fails'])}")
                page.close()
            ctx.close()
    return out


def run_migration(browsers, base, fixture, log):
    out = {}
    for engine in ['chromium', 'firefox']:
        ctx = make_context(browsers[engine], engine, 1440, 900, fixture=fixture)
        page = ctx.new_page()
        st = attach_listeners(page, base)
        rec = {'engine': engine}
        try:
            page.goto(base + '/', wait_until='domcontentloaded', timeout=60000)
            wait_ready(page, 'title', 30000)
            time.sleep(0.6)
            rec['title'] = page.evaluate("""(() => ({
              continueDisabled: document.getElementById('menu-continue')?.disabled,
              saveText: document.getElementById('title-save-text')?.textContent || '',
              version: document.getElementById('title-version')?.textContent || '',
              fs: document.documentElement.dataset.fs || '',
              contrast: document.documentElement.dataset.contrast || '',
              settings: JSON.parse(localStorage.getItem('lingxu.settings.v1') || '{}')
            }))()""")
            if engine == 'chromium':
                page.screenshot(path=os.path.join(SHOTS, 'migration-021-title-1440.png'))
            # 直接进主游戏舆图（带旧档）
            page.goto(base + '/scenes.html?scene=map', wait_until='domcontentloaded', timeout=60000)
            wait_ready(page, 'scenes', 60000)
            time.sleep(2.0)
            rec['scenes_before_play'] = page.evaluate("""(() => {
              const st = window.__scene.state(); const l = st.life;
              return {
                year: l.year, name: l.name, gender: l.gender, origin: l.origin,
                lingshi: l.lingshi, wu: l.wu, karma: l.karma, merit: st.merit,
                spirit: st.spirit && st.spirit.rootName, saveVersion: st.saveVersion,
                legacyMarker: st.legacyMarker, chronicle: (l.chronicle || []).length,
                ledger: (l.ledger || []).length, seenKeys: Object.keys(l.seen || {}).length,
                metKeys: Object.keys(l.met || {}).length,
                hasHeartDemonQ: !!l.heartDemonQ, hasAlchemy: !!l.alchemy,
                hasShijing: !!l.shijing, hasFateFields: 'fateCard' in l,
                hasDuelFields: !!l.duel, hasActFields: !!l.actGoals || !!l.act,
                lifeKeys: Object.keys(l).length,
                scene: document.getElementById('spots')?.dataset.scene || '',
                fs: document.documentElement.dataset.fs || '',
                contrast: document.documentElement.dataset.contrast || '',
              };
            })()""")
            # 打开百册（旧 codex v1）与人物面板，确认旧侧键可读不崩
            page.evaluate("window.__scene.open('codex')")
            time.sleep(0.8)
            rec['codex_panel'] = page.evaluate("""(() => {
              const p = document.getElementById('panel-root');
              return {open: p?.classList.contains('open'), textLen: (p?.textContent || '').length,
                      hasCodex: /百册|图鉴|结局/.test(p?.textContent || '')};
            })()""")
            page.keyboard.press('Escape')
            time.sleep(0.4)
            # 触发一次存档写入：切到广场再回舆图（走真实 renderScene/save 路径）
            page.evaluate("window.__scene.go('plaza')")
            time.sleep(1.8)
            page.evaluate("window.__scene.go('map')")
            time.sleep(1.8)
            rec['after_save'] = page.evaluate("""(() => {
              const raw = JSON.parse(localStorage.getItem('lingxu.save.v1') || '{}');
              const codex = JSON.parse(localStorage.getItem('lingxu.codex.v1') || '{}');
              const yj = JSON.parse(localStorage.getItem('lingxu.yujian.v1') || '{}');
              return {saveVersion: raw.saveVersion, year: raw.life?.year, name: raw.life?.name,
                      marker: raw.legacyMarker, chronicle: (raw.life?.chronicle || []).length,
                      codexV: codex.v, codexCats: !!codex.cats, codexCatsType: typeof codex.cats,
                      yujianV: yj.v, yujianSeen: yj.seen?.gate_arch === true,
                      settingsFs: (JSON.parse(localStorage.getItem('lingxu.settings.v1') || '{}')).textScale};
            })()""")
            # 再刷一次确认稳定
            page.reload(wait_until='domcontentloaded')
            wait_ready(page, 'scenes', 60000)
            time.sleep(1.5)
            rec['after_reload'] = page.evaluate("""(() => {
              const st = window.__scene.state(); const l = st.life;
              return {year: l.year, name: l.name, legacyMarker: st.legacyMarker,
                      chronicle: (l.chronicle || []).length, saveVersion: st.saveVersion,
                      scene: document.getElementById('spots')?.dataset.scene || ''};
            })()""")
            if engine == 'chromium':
                page.screenshot(path=os.path.join(SHOTS, 'migration-021-scenes-map-1440.png'))
        except Exception as e:
            rec['error'] = str(e)[:400]
            rec['trace'] = traceback.format_exc()[-800:]
        rec['pageerrors'] = st['pageerrors']
        rec['consoleErrors'] = st['consoleErrors']
        rec['httpFails'] = st['httpFails']
        rec['reqFails'] = st['reqFails']
        rec['unexpected_fails'] = [x for x in st['httpFails'] + st['reqFails']
                                   if x.get('class') != 'expected_clone_missing']
        out[engine] = rec
        log(f"migration {engine}: error={rec.get('error')} title_cont={rec.get('title', {}).get('continueDisabled')} "
            f"sv={rec.get('after_save', {}).get('saveVersion')} marker={rec.get('after_save', {}).get('marker')}")
        page.close()
        ctx.close()
    return out


def run_nav(browsers, base, fixture, log):
    out = {}

    def fresh(engine='chromium', w=1440, h=900, mobile=False):
        ctx = make_context(browsers[engine], engine, w, h, fixture=fixture, mobile=mobile)
        page = ctx.new_page()
        st = attach_listeners(page, base)
        return ctx, page, st

    def record(name, fn):
        engine = 'chromium'
        ctx, page, st = fresh()
        rec = {'flow': name}
        t0 = time.time()
        try:
            fn(page, rec)
            rec['ok'] = True
        except Exception as e:
            rec['ok'] = False
            rec['error'] = str(e)[:400]
        rec['elapsed_ms'] = int((time.time() - t0) * 1000)
        rec['pageerrors'] = st['pageerrors']
        rec['consoleErrors'] = st['consoleErrors']
        rec['httpFails'] = st['httpFails']
        rec['reqFails'] = st['reqFails']
        rec['unexpected_fails'] = [x for x in st['httpFails'] + st['reqFails']
                                   if x.get('class') != 'expected_clone_missing']
        out[name] = rec
        log(f"nav {name}: ok={rec['ok']} url={rec.get('final_url', '')} err={rec.get('error', '')}")
        page.close()
        ctx.close()

    def go(page, path, wait_name=None, timeout=60000):
        page.goto(base + path, wait_until='domcontentloaded', timeout=timeout)
        if wait_name:
            wait_ready(page, wait_name, timeout=timeout)
            time.sleep(0.8)

    def flow_title_yujian_title(page, rec):
        go(page, '/', 'title')
        rec['from_title'] = page.url
        page.click('#menu-yujian')
        page.wait_for_url('**/yujian.html?from=index', timeout=15000)
        wait_ready(page, 'yujian', 60000)
        quiet_yujian(page)
        time.sleep(0.5)
        rec['yujian_url'] = page.url
        rec['session'] = page.evaluate("({from: sessionStorage.getItem('lingxu.yujian.from'), ret: sessionStorage.getItem('lingxu.yujian.return')})")
        click(page, '#btn-title')
        page.wait_for_url(lambda u: u.rstrip('/').endswith('/index.html') or u.rstrip('/') == base, timeout=15000)
        wait_ready(page, 'title', 30000)
        rec['final_url'] = page.url
        rec['back_title_ok'] = True

    def flow_title_shijing_scenes(page, rec):
        go(page, '/', 'title')
        page.click('#menu-shijing')
        page.wait_for_url('**/shijing.html?from=index', timeout=15000)
        wait_ready(page, 'shijing', 60000)
        time.sleep(0.5)
        rec['shijing_url'] = page.url
        rec['shijing_ready'] = page.evaluate("!!window.__shijing")
        time.sleep(2.2)
        js_click(page, '#btn-map')
        page.wait_for_url('**/scenes.html?scene=map', timeout=15000)
        wait_ready(page, 'scenes', 60000)
        rec['final_url'] = page.url
        rec['scene'] = page.evaluate("document.getElementById('spots')?.dataset.scene")

    def flow_scenes_spot_yujian_return(page, rec):
        go(page, '/scenes.html?scene=map', 'scenes')
        spot = page.locator('#spots .spot', has_text='御剑云游').first
        rec['spot_count'] = page.locator('#spots .spot', has_text='御剑云游').count()
        spot.click(timeout=8000)
        page.wait_for_url('**/yujian.html?from=scenes', timeout=15000)
        wait_ready(page, 'yujian', 60000)
        quiet_yujian(page)
        rec['yujian_url'] = page.url
        rec['session_ret'] = page.evaluate("sessionStorage.getItem('lingxu.yujian.return')")
        rec['btn_map_href'] = page.evaluate("document.getElementById('btn-map')?.getAttribute('href')")
        click(page, '#btn-map')
        page.wait_for_url(lambda u: 'scenes.html' in u and 'scene=map' in u, timeout=15000)
        wait_ready(page, 'scenes', 60000)
        time.sleep(0.5)
        rec['final_url'] = page.url
        rec['scene'] = page.evaluate("document.getElementById('spots')?.dataset.scene")

    def flow_scenes_more_shijing(page, rec):
        go(page, '/scenes.html?scene=map', 'scenes')
        page.click('#btn-more')
        page.wait_for_selector('#hud-more:not([hidden])', timeout=5000)
        page.click('#btn-shijing')
        page.wait_for_url('**/shijing.html?from=scenes', timeout=15000)
        wait_ready(page, 'shijing', 60000)
        rec['shijing_url'] = page.url
        time.sleep(2.2)
        js_click(page, '#btn-map')
        page.wait_for_url('**/scenes.html?scene=map', timeout=15000)
        wait_ready(page, 'scenes', 60000)
        rec['final_url'] = page.url

    def flow_scenes_more_yujian(page, rec):
        go(page, '/scenes.html?scene=map', 'scenes')
        page.click('#btn-more')
        page.wait_for_selector('#hud-more:not([hidden])', timeout=5000)
        page.click('#btn-yujian')
        page.wait_for_url('**/yujian.html?from=more', timeout=15000)
        wait_ready(page, 'yujian', 60000)
        quiet_yujian(page)
        rec['yujian_url'] = page.url
        rec['btn_map_href'] = page.evaluate("document.getElementById('btn-map')?.getAttribute('href')")
        click(page, '#btn-map')
        page.wait_for_url(lambda u: 'scenes.html' in u and 'scene=map' in u, timeout=15000)
        wait_ready(page, 'scenes', 60000)
        rec['final_url'] = page.url

    def flow_scenes_realm_yujian(page, rec):
        # J-01 卡面口径：从真实深链 ?panel=realm 进秘境面板 -> 云游 -> 回原处
        go(page, '/scenes.html?panel=realm', None)
        page.wait_for_function("!!window.__scene && document.getElementById('panel-root')?.classList.contains('open')", timeout=30000)
        page.wait_for_selector('#realm-yujian', timeout=8000)
        time.sleep(0.4)
        page.click('#realm-yujian')
        page.wait_for_url('**/yujian.html?from=realm', timeout=15000)
        wait_ready(page, 'yujian', 60000)
        quiet_yujian(page)
        rec['yujian_url'] = page.url
        rec['session_ret'] = page.evaluate("sessionStorage.getItem('lingxu.yujian.return')")
        rec['btn_map_href'] = page.evaluate("document.getElementById('btn-map')?.getAttribute('href')")
        click(page, '#btn-map')
        page.wait_for_url('**/scenes.html?panel=realm**', timeout=15000)
        page.wait_for_function("!!window.__scene && document.getElementById('panel-root')?.classList.contains('open')", timeout=30000)
        time.sleep(0.8)
        rec['final_url'] = page.url
        rec['panel_open'] = page.evaluate("document.getElementById('panel-root')?.classList.contains('open')")
        rec['panel_realm'] = page.evaluate("/秘境|后山|剑狱/.test(document.getElementById('panel-root')?.textContent || '')")

    def flow_scenes_map_realm_panel_yujian(page, rec):
        # 实际玩家路径：舆图点开后山秘境面板（URL 仍 ?scene=map）-> 云游 -> 回舆图
        go(page, '/scenes.html?scene=map', 'scenes')
        time.sleep(1.2)
        page.evaluate("window.__scene.open('realm')")
        page.wait_for_selector('#realm-yujian', timeout=8000)
        time.sleep(0.4)
        page.click('#realm-yujian')
        page.wait_for_url('**/yujian.html?from=realm', timeout=15000)
        wait_ready(page, 'yujian', 60000)
        quiet_yujian(page)
        rec['session_ret'] = page.evaluate("sessionStorage.getItem('lingxu.yujian.return')")
        rec['btn_map_href'] = page.evaluate("document.getElementById('btn-map')?.getAttribute('href')")
        click(page, '#btn-map')
        page.wait_for_url(lambda u: 'scenes.html' in u, timeout=15000)
        wait_ready(page, 'scenes', 60000)
        time.sleep(0.8)
        rec['final_url'] = page.url
        rec['panel_open'] = page.evaluate("document.getElementById('panel-root')?.classList.contains('open')")
        rec['scene'] = page.evaluate("document.getElementById('spots')?.dataset.scene || ''")

    def flow_scenes_realm_dungeon_embed(page, rec):
        go(page, '/scenes.html?scene=map', 'scenes')
        time.sleep(1.5)
        page.evaluate("window.__scene.open('realm')")
        page.wait_for_selector('#realm-dungeon:not([hidden])', timeout=15000)
        time.sleep(0.5)
        rec['dungeon_hidden'] = page.evaluate("document.getElementById('realm-dungeon')?.hidden")
        page.click('#realm-dungeon')
        page.wait_for_selector('#dungeon-embed iframe', timeout=8000)
        frame = page.frame_locator('#dungeon-embed iframe')
        frame.locator('canvas').first.wait_for(timeout=30000)
        rec['iframe_src'] = page.evaluate("document.querySelector('#dungeon-embed iframe')?.getAttribute('src')")
        rec['iframe_title'] = page.evaluate("document.querySelector('#dungeon-embed iframe')?.contentDocument?.title || ''")
        page.click('#dungeon-embed-close')
        page.wait_for_selector('#dungeon-embed', state='detached', timeout=10000)
        time.sleep(0.8)
        rec['final_url'] = page.url
        rec['panel_open'] = page.evaluate("document.getElementById('panel-root')?.classList.contains('open')")
        rec['panel_realm'] = page.evaluate("/秘境|后山|剑狱/.test(document.getElementById('panel-root')?.textContent || '')")

    def flow_title_about_dungeon_back(page, rec):
        go(page, '/', 'title')
        page.click('#menu-about')
        page.wait_for_selector('.about-appendix', timeout=5000)
        page.evaluate("document.querySelectorAll('.about-appendix').forEach(d => d.open = true)")
        time.sleep(0.3)
        link = page.locator('a[href="./dungeon.html?from=index"]').first
        rec['about_dungeon_links'] = page.locator('a[href="./dungeon.html?from=index"]').count()
        link.click()
        page.wait_for_url('**/dungeon.html?from=index', timeout=15000)
        wait_ready(page, 'dungeon', 60000)
        rec['dungeon_url'] = page.url
        # 走真实 leaveDungeon 路径（from=index → ./index.html）
        page.evaluate("window.leaveDungeon()")
        page.wait_for_url(lambda u: u.rstrip('/').endswith('/index.html') or u.rstrip('/') == base, timeout=15000)
        wait_ready(page, 'title', 30000)
        rec['final_url'] = page.url

    def flow_yujian_cg_shijing(page, rec):
        go(page, '/yujian.html?from=scenes', 'yujian', timeout=60000)
        quiet_yujian(page)
        page.evaluate("window.__yujian.landNow(); window.__yujian.pause(true); window.__yujian.sim(2)")
        page.wait_for_function("window.__yujian?.state?.cgPhase === 'show'", timeout=10000)
        rec['cg_phase'] = page.evaluate("window.__yujian.state.cgPhase")
        rec['cg_buttons'] = page.evaluate("""(() => [...document.querySelectorAll('#cg-shijing,#cg-return')].map(b => ({id:b.id, text:b.textContent.trim(), w:Math.round(b.getBoundingClientRect().width), h:Math.round(b.getBoundingClientRect().height)})))()""")
        click(page, '#cg-shijing', force=True)
        page.wait_for_url('**/shijing.html?from=yujian', timeout=15000)
        wait_ready(page, 'shijing', 60000)
        rec['shijing_url'] = page.url
        rec['shijing_ready'] = page.evaluate("!!window.__shijing")
        time.sleep(2.2)
        js_click(page, '#btn-map')
        page.wait_for_url('**/scenes.html?scene=map', timeout=15000)
        wait_ready(page, 'scenes', 60000)
        rec['final_url'] = page.url

    def flow_yujian_cg_return(page, rec):
        go(page, '/yujian.html?from=scenes', 'yujian', timeout=60000)
        quiet_yujian(page)
        before = page.evaluate("localStorage.getItem('lingxu.save.v1')")
        page.evaluate("window.__yujian.spot('gate_arch'); window.__yujian.spot('giant_sword'); window.__yujian.spot('three_gates'); window.__yujian.landNow(); window.__yujian.pause(true); window.__yujian.sim(2)")
        page.wait_for_function("window.__yujian?.state?.cgPhase === 'show'", timeout=10000)
        click(page, '#cg-return', force=True)
        page.wait_for_url(lambda u: 'scenes.html' in u and 'yujian=return' in u, timeout=15000)
        wait_ready(page, 'scenes', 60000)
        time.sleep(1.2)
        rec['final_url'] = page.url
        rec['panel_open'] = page.evaluate("document.getElementById('panel-root')?.classList.contains('open')")
        rec['yujian_return_panel'] = page.evaluate("document.getElementById('yujian-return')?.textContent?.trim().slice(0, 160) || ''")
        rec['panel_text'] = page.evaluate("(document.getElementById('panel-root')?.textContent || '').slice(0, 200)")
        rec['yujian_save'] = page.evaluate("(() => { const y=JSON.parse(localStorage.getItem('lingxu.yujian.v1')||'{}'); return {v:y.v, claimed:!!y.claimed, seen:Object.keys(y.seen||{}).length}; })()")
        rec['save_before_len'] = len(before or '')
        rec['save_after_changed'] = page.evaluate("localStorage.getItem('lingxu.save.v1')") != before

    def flow_first_run(page, rec):
        ctx2 = make_context(browsers['chromium'], 'chromium', 1440, 900, fixture=None)
        p2 = ctx2.new_page()
        st2 = attach_listeners(p2, base)
        try:
            p2.goto(base + '/', wait_until='domcontentloaded', timeout=60000)
            wait_ready(p2, 'title', 30000)
            p2.click('#menu-new')
            p2.wait_for_url('**/scenes.html?first=1', timeout=15000)
            p2.wait_for_function('!!window.__scene', timeout=30000)
            p2.wait_for_selector('#first-run:not([hidden])', timeout=8000)
            time.sleep(0.5)
            rec['first_run_visible'] = p2.evaluate("!document.getElementById('first-run').hidden")
            rec['first_run_text'] = p2.evaluate("document.getElementById('first-run')?.textContent?.replace(/\\s+/g,' ').trim().slice(0,120) || ''")
            rec['final_url'] = p2.url
            rec['fresh_pageerrors'] = st2['pageerrors']
            rec['fresh_consoleErrors'] = st2['consoleErrors']
            rec['fresh_unexpected'] = [x for x in st2['httpFails'] + st2['reqFails']
                                       if x.get('class') != 'expected_clone_missing']
        finally:
            p2.close()
            ctx2.close()

    def flow_shijing_link_inventory(page, rec):
        go(page, '/shijing.html', 'shijing')
        rec['shijing_links'] = page.evaluate("""(() => [...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')).filter(h => /yujian|dungeon|shijing|scenes|index/.test(h)))()""")
        go(page, '/yujian.html', 'yujian')
        rec['yujian_links'] = page.evaluate("""(() => [...document.querySelectorAll('a[href],button[onclick]')].map(a => a.id || a.getAttribute('href') || '').filter(Boolean).slice(0,30))()""")
        go(page, '/dungeon.html?from=index', 'dungeon')
        rec['dungeon_title'] = page.title()
        rec['final_url'] = page.url

    record('title_to_yujian_to_title', flow_title_yujian_title)
    record('title_to_shijing_to_scenes', flow_title_shijing_scenes)
    record('scenes_spot_yujian_return', flow_scenes_spot_yujian_return)
    record('scenes_more_shijing_return', flow_scenes_more_shijing)
    record('scenes_more_yujian_return', flow_scenes_more_yujian)
    record('scenes_realm_yujian_return_panel', flow_scenes_realm_yujian)
    record('scenes_map_realm_panel_yujian_return', flow_scenes_map_realm_panel_yujian)
    record('scenes_realm_dungeon_embed_close', flow_scenes_realm_dungeon_embed)
    record('title_about_dungeon_leave_back', flow_title_about_dungeon_back)
    record('yujian_landing_cg_to_shijing', flow_yujian_cg_shijing)
    record('yujian_landing_cg_return_reward', flow_yujian_cg_return)
    record('title_new_first_run', flow_first_run)
    record('cross_entry_link_inventory', flow_shijing_link_inventory)
    return out


def run_offline(browsers, base, log):
    """浏览器层断网（Playwright set_offline）+ SW 控制下四入口可进。"""
    out = {}
    for engine in ['chromium', 'firefox']:
        ctx = make_context(browsers[engine], engine, 1440, 900, fixture=None)
        page = ctx.new_page()
        st = attach_listeners(page, base)
        rec = {'engine': engine}
        try:
            page.goto(base + '/', wait_until='load', timeout=60000)
            ready = page.evaluate("navigator.serviceWorker.ready.then(r => !!r.active)")
            rec['sw_ready'] = bool(ready)
            time.sleep(1.0)
            # 第二次进 title，确保 controller 接管
            page.goto(base + '/', wait_until='load', timeout=60000)
            time.sleep(1.0)
            rec['controller'] = page.evaluate("!!navigator.serviceWorker.controller")
            rec['cache'] = page.evaluate("""(async () => {
              const keys = await caches.keys();
              if (!keys.length) return {keys: [], entries: 0, has: {}};
              const c = await caches.open(keys[0]);
              const reqs = await c.keys();
              const paths = reqs.map(r => new URL(r.url).pathname);
              const has = {};
              for (const p of ['/index.html','/scenes.html','/shijing.html','/yujian.html','/dungeon.html','/panorama.html']) has[p] = paths.includes(p);
              return {keys, entries: reqs.length, has};
            })()""")
            ctx.set_offline(True)
            rec['pages'] = {}
            for name, path in [('title', '/'), ('scenes', '/scenes.html?scene=map'),
                               ('yujian', '/yujian.html'), ('shijing', '/shijing.html'),
                               ('dungeon', '/dungeon.html?from=index')]:
                sub = attach_listeners(page, base)
                p2 = ctx.new_page()
                pst = attach_listeners(p2, base)
                t0 = time.time()
                try:
                    p2.goto(base + path, wait_until='domcontentloaded', timeout=60000)
                    wait_ready(p2, name, timeout=60000)
                    ok = True
                except Exception as e:
                    ok = False
                    rec['pages'][name] = {'ok': False, 'error': str(e)[:200]}
                if ok:
                    time.sleep(1.0)
                    rec['pages'][name] = {
                        'ok': True,
                        'elapsed_ms': int((time.time() - t0) * 1000),
                        'title': p2.title(),
                        'detail': p2.evaluate(detail_js(name)),
                        'overflow': p2.evaluate('document.documentElement.scrollWidth - window.innerWidth'),
                    }
                rec['pages'][name]['pageerrors'] = pst['pageerrors']
                rec['pages'][name]['consoleErrors'] = pst['consoleErrors']
                rec['pages'][name]['httpFails'] = pst['httpFails']
                p2.close()
            ctx.set_offline(False)
        except Exception as e:
            rec['error'] = str(e)[:400]
            rec['trace'] = traceback.format_exc()[-600:]
        rec['pageerrors'] = st['pageerrors']
        rec['consoleErrors'] = st['consoleErrors']
        out[engine] = rec
        log(f"offline {engine}: sw={rec.get('sw_ready')} controller={rec.get('controller')} "
            f"entries={rec.get('cache', {}).get('entries')} pages={ {k: v.get('ok') for k, v in rec.get('pages', {}).items()} }")
        page.close()
        ctx.close()
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default=os.path.join(os.path.dirname(__file__), 'raw'))
    ap.add_argument('--section', default='matrix,migration,nav,offline')
    ap.add_argument('--only-engine', default='')
    args = ap.parse_args()
    os.makedirs(args.out, exist_ok=True)
    os.makedirs(SHOTS, exist_ok=True)
    fixture = json.load(open(FIXTURE_FILE, encoding='utf-8'))
    sections = set(x.strip() for x in args.section.split(',') if x.strip())
    srv = Server(DIST)
    logs = []

    def log(msg):
        line = f"[{time.strftime('%H:%M:%S')}] {msg}"
        print(line, flush=True)
        logs.append(line)

    log(f"server {srv.base} dist={DIST}")
    try:
        with sync_playwright() as p:
            browsers = {
                'chromium': p.chromium.launch(executable_path=CHROME, headless=True, args=CHROME_ARGS),
                'firefox': p.firefox.launch(headless=True),
            }
            if 'matrix' in sections:
                res = run_matrix(browsers, srv.base, fixture, log)
                json.dump({'generatedAt': time.strftime('%Y-%m-%dT%H:%M:%S%z'),
                           'base': srv.base, 'records': res},
                          open(os.path.join(args.out, 'matrix.json'), 'w', encoding='utf-8'),
                          ensure_ascii=False, indent=2)
            if 'migration' in sections:
                res = run_migration(browsers, srv.base, fixture, log)
                json.dump({'generatedAt': time.strftime('%Y-%m-%dT%H:%M:%S%z'),
                           'fixture': os.path.relpath(FIXTURE_FILE, ROOT),
                           'records': res},
                          open(os.path.join(args.out, 'migration.json'), 'w', encoding='utf-8'),
                          ensure_ascii=False, indent=2)
            if 'nav' in sections:
                res = run_nav(browsers, srv.base, fixture, log)
                json.dump({'generatedAt': time.strftime('%Y-%m-%dT%H:%M:%S%z'),
                           'records': res},
                          open(os.path.join(args.out, 'nav.json'), 'w', encoding='utf-8'),
                          ensure_ascii=False, indent=2)
            if 'offline' in sections:
                res = run_offline(browsers, srv.base, log)
                json.dump({'generatedAt': time.strftime('%Y-%m-%dT%H:%M:%S%z'),
                           'records': res},
                          open(os.path.join(args.out, 'offline-browser.json'), 'w', encoding='utf-8'),
                          ensure_ascii=False, indent=2)
            for b in browsers.values():
                try:
                    b.close()
                except Exception:
                    pass
    finally:
        srv.close()
        open(os.path.join(args.out, 'audit-a26.log'), 'w', encoding='utf-8').write('\n'.join(logs) + '\n')


if __name__ == '__main__':
    main()
