#!/usr/bin/env python3
"""
A-27 无障碍复查（只读审计；不改 src/）
覆盖：字号三档 / 高对比度 / 减少动效 / 键位重绑（主操作 + 数字选卡）/ 键盘全流程
证据：docs/handoff/A-27/raw/*.json + docs/review/A-27/*.png

用法：
  python3 docs/handoff/A-27/audit-a27.py --out docs/handoff/A-27/raw
"""
import argparse
import functools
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
FIXTURE_FILE = os.path.join(ROOT, 'docs', 'handoff', 'A-26', 'fixtures-save-021.json')
SHOTS = os.path.join(ROOT, 'docs', 'review', 'A-27')
CHROME = '/opt/google/chrome/chrome'
CHROME_ARGS = [
    '--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader',
    '--disable-dev-shm-usage', '--hide-scrollbars', '--no-first-run',
    '--no-default-browser-check', '--disable-extensions', '--disable-sync',
    '--disable-background-networking', '--disable-component-update',
]


class NoStoreHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, max-age=0')
        super().end_headers()

    def log_message(self, *args):
        pass


class QuietServer(socketserver.ThreadingTCPServer):
    daemon_threads = True

    def handle_error(self, request, client_address):
        pass


class Server:
    def __init__(self, directory=DIST):
        self.httpd = QuietServer(
            ('127.0.0.1', 0), functools.partial(NoStoreHandler, directory=directory))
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


def attach(page, base):
    st = {'pageerrors': [], 'consoleErrors': [], 'httpFails': []}
    page.on('pageerror', lambda e: st['pageerrors'].append(str(e)))
    page.on('console', lambda m: st['consoleErrors'].append(m.text) if m.type == 'error' else None)
    page.on('response', lambda r: st['httpFails'].append({'status': r.status, 'url': r.url.replace(base, '')})
            if r.status >= 400 else None)
    return st


def make_ctx(browser, fixture, settings=None, width=1440, height=900, mobile=False):
    kw = {'viewport': {'width': width, 'height': height}}
    if mobile:
        kw.update({'is_mobile': True, 'has_touch': True})
    ctx = browser.new_context(**kw)
    save = json.dumps(fixture) if fixture is not None else 'null'
    sets = json.dumps(settings) if settings is not None else 'null'
    ctx.add_init_script(f"""
    (() => {{
      try {{
        if (!localStorage.getItem('__a27')) {{
          if ({save} !== null) localStorage.setItem('lingxu.save.v1', {json.dumps(save)});
          if ({sets} !== null) localStorage.setItem('lingxu.settings.v1', {json.dumps(sets)});
          localStorage.setItem('lingxu.opened', '1');
          localStorage.setItem('__a27', '1');
        }}
      }} catch (e) {{}}
    }})();
    """)
    return ctx


def read_settings(page):
    return page.evaluate("JSON.parse(localStorage.getItem('lingxu.settings.v1') || '{}')")


def open_scene(page, base, qs='?scene=map'):
    page.goto(base + '/scenes.html' + qs, wait_until='domcontentloaded', timeout=30000)
    page.wait_for_function("!!window.__scene && document.getElementById('spots')?.dataset.scene", timeout=30000)
    time.sleep(0.8)


def open_debug_card(page):
    page.evaluate("""window.__scene.card({
      debug: true, kicker: '无障碍测试', title: '字号与对比度样本',
      body: '山门外的雾还没有散。你把手按在石阶上，指尖沾了一点潮气。这一张卡只为检查正文、标题与选项在三档字号下是否清楚：标准、大、特大，都不该把字挤出纸面，也不该让按钮互相压住。',
      opts: [
        { t: '先看一眼四周', res: '你环顾四周，雾还没散。', fx: () => { window.__a27_pick = 0; } },
        { t: '记下这一笔', res: '你记下这一笔，纸面微潮。', fx: () => { window.__a27_pick = 1; } }
      ]
    })""")
    page.wait_for_selector('.ev-panel .ev-body', timeout=8000)
    time.sleep(0.35)


def run_settings(browser, base, fixture, log):
    out = {}
    for width, height in [(1440, 900), (390, 844)]:
        ctx = make_ctx(browser, fixture, settings={}, width=width, height=height,
                       mobile=(width == 390))
        page = ctx.new_page()
        st = attach(page, base)
        rec = {'viewport': f'{width}x{height}'}
        try:
            page.goto(base + '/', wait_until='domcontentloaded', timeout=30000)
            page.wait_for_function("document.getElementById('menu-settings')", timeout=15000)
            time.sleep(0.6)
            page.click('#menu-settings')
            page.wait_for_selector('.panel', timeout=5000)
            time.sleep(0.3)
            rec['controls'] = page.evaluate("""(() => ({
              panelOpen: document.getElementById('panel-root')?.classList.contains('open'),
              scales: [...document.querySelectorAll('[data-scale]')].map(b => b.dataset.scale),
              highContrast: !!document.querySelector('[data-toggle="highContrast"]'),
              reduceMotion: !!document.querySelector('[data-toggle="reduceMotion"]'),
              kbinds: [...document.querySelectorAll('[data-kbind]')].map(b => b.dataset.kbind),
              dbinds: [...document.querySelectorAll('[data-dbind]')].map(b => b.dataset.dbind),
              raw: JSON.parse(localStorage.getItem('lingxu.settings.v1') || '{}'),
            }))()""")
            page.screenshot(path=os.path.join(SHOTS, f'title-settings-standard-{width}.png'))
            rec['levels'] = {}
            for lv in ['standard', 'large', 'xlarge']:
                page.click(f'[data-scale="{lv}"]')
                time.sleep(0.25)
                info = page.evaluate("""(() => {
                  const cs = getComputedStyle(document.querySelector('.panel-body'));
                  const cs2 = getComputedStyle(document.querySelector('.set-row .sr-note') || document.querySelector('.set-row'));
                  return {
                    fs: document.documentElement.dataset.fs || '',
                    fsK: getComputedStyle(document.documentElement).getPropertyValue('--fs-k').trim(),
                    panelFs: getComputedStyle(document.documentElement).getPropertyValue('--panel-fs').trim(),
                    panelBodyFont: parseFloat(cs.fontSize),
                    rowNoteFont: parseFloat(cs2.fontSize),
                    overflow: document.documentElement.scrollWidth - window.innerWidth,
                    saved: (JSON.parse(localStorage.getItem('lingxu.settings.v1') || '{}')).textScale || '',
                  };
                })()""")
                rec['levels'][lv] = info
                if lv in ('standard', 'xlarge') or width == 390:
                    page.screenshot(path=os.path.join(SHOTS, f'title-settings-{lv}-{width}.png'))
            # 高对比度（保持 xlarge 以便同屏看字）
            colors_before = page.evaluate("""(() => {
              const el = document.querySelector('.panel-body');
              const row = document.querySelector('.set-row .sr-note') || el;
              const cs = getComputedStyle(row);
              const bg = getComputedStyle(document.querySelector('.panel'));
              return {color: cs.color, bg: bg.backgroundColor, panelBorder: bg.borderColor};
            })()""")
            page.click('[data-toggle="highContrast"]')
            time.sleep(0.3)
            colors_after = page.evaluate("""(() => {
              const el = document.querySelector('.panel-body');
              const row = document.querySelector('.set-row .sr-note') || el;
              const cs = getComputedStyle(row);
              const bg = getComputedStyle(document.querySelector('.panel'));
              return {color: cs.color, bg: bg.backgroundColor, panelBorder: bg.borderColor,
                      attr: document.documentElement.dataset.contrast || '',
                      saved: !!(JSON.parse(localStorage.getItem('lingxu.settings.v1') || '{}').highContrast)};
            })()""")
            rec['contrast'] = {'before': colors_before, 'after': colors_after}
            page.screenshot(path=os.path.join(SHOTS, f'title-settings-highcontrast-{width}.png'))
            # 减少动效
            motion_before = page.evaluate("""(() => {
              const b = document.querySelector('.set-toggle') || document.querySelector('.panel .btn');
              const cs = getComputedStyle(b);
              return {attr: document.documentElement.dataset.motion || '', trans: cs.transitionDuration, anim: cs.animationDuration};
            })()""")
            page.click('[data-toggle="reduceMotion"]')
            time.sleep(0.3)
            motion_after = page.evaluate("""(() => {
              const b = document.querySelector('.set-toggle') || document.querySelector('.panel .btn');
              const cs = getComputedStyle(b);
              return {attr: document.documentElement.dataset.motion || '', trans: cs.transitionDuration, anim: cs.animationDuration,
                      saved: !!(JSON.parse(localStorage.getItem('lingxu.settings.v1') || '{}').reduceMotion)};
            })()""")
            rec['motion'] = {'before': motion_before, 'after': motion_after}
            page.screenshot(path=os.path.join(SHOTS, f'title-settings-reducemotion-{width}.png'))
            rec['final_settings'] = read_settings(page)
            # reload 后仍生效
            page.reload(wait_until='domcontentloaded')
            page.wait_for_function("document.getElementById('menu-settings')", timeout=15000)
            time.sleep(0.5)
            rec['after_reload'] = page.evaluate("""(() => ({
              fs: document.documentElement.dataset.fs || '',
              contrast: document.documentElement.dataset.contrast || '',
              motion: document.documentElement.dataset.motion || '',
              settings: JSON.parse(localStorage.getItem('lingxu.settings.v1') || '{}'),
              overflow: document.documentElement.scrollWidth - window.innerWidth,
            }))()""")
            # 进主游戏确认三处共用同一份设置
            open_scene(page, base, '?scene=map')
            rec['scenes_apply'] = page.evaluate("""(() => ({
              fs: document.documentElement.dataset.fs || '',
              contrast: document.documentElement.dataset.contrast || '',
              motion: document.documentElement.dataset.motion || '',
              overflow: document.documentElement.scrollWidth - window.innerWidth,
              settings: JSON.parse(localStorage.getItem('lingxu.settings.v1') || '{}'),
            }))()""")
            if width == 1440:
                page.screenshot(path=os.path.join(SHOTS, 'scenes-map-accessibility-1440.png'))
        except Exception as e:
            rec['error'] = str(e)[:400]
            rec['trace'] = traceback.format_exc()[-600:]
        rec['pageerrors'] = st['pageerrors']
        rec['consoleErrors'] = st['consoleErrors']
        rec['httpFails'] = st['httpFails']
        out[f'settings_{width}'] = rec
        log(f"settings {width}: err={rec.get('error')} levels=" +
            str({k: (v.get('panelBodyFont'), v.get('overflow')) for k, v in rec.get('levels', {}).items()}) +
            f" contrast={rec.get('contrast', {}).get('after', {}).get('attr')} motion={rec.get('motion', {}).get('after', {}).get('attr')}")
        page.close()
        ctx.close()

    # 老档 textScale='small' → standard 兼容
    ctx = make_ctx(browser, fixture, settings={'textScale': 'small', 'highContrast': True}, width=1440, height=900)
    page = ctx.new_page()
    st = attach(page, base)
    rec = {}
    try:
        page.goto(base + '/', wait_until='domcontentloaded', timeout=30000)
        page.wait_for_function("document.getElementById('menu-settings')", timeout=15000)
        time.sleep(0.4)
        rec['legacy_small'] = page.evaluate("""(() => ({
          fs: document.documentElement.dataset.fs || '',
          contrast: document.documentElement.dataset.contrast || '',
          saved: JSON.parse(localStorage.getItem('lingxu.settings.v1') || '{}'),
        }))()""")
    except Exception as e:
        rec['error'] = str(e)[:300]
    rec['pageerrors'] = st['pageerrors']
    rec['consoleErrors'] = st['consoleErrors']
    out['legacy_small'] = rec
    log(f"legacy small: {rec.get('legacy_small')}")
    page.close()
    ctx.close()
    return out


def run_fontscale(browser, base, fixture, log):
    out = {}
    levels = ['standard', 'large', 'xlarge']
    for level in levels:
        for width, height in [(1440, 900), (390, 844)]:
            ctx = make_ctx(browser, fixture, settings={'textScale': level}, width=width, height=height,
                           mobile=(width == 390))
            page = ctx.new_page()
            st = attach(page, base)
            rec = {'level': level, 'viewport': f'{width}x{height}'}
            try:
                open_scene(page, base, '?scene=map')
                open_debug_card(page)
                rec['event'] = page.evaluate("""(() => {
                  const body = document.querySelector('.ev-body');
                  const title = document.querySelector('.ev-title');
                  const opt = document.querySelector('.lx-opt');
                  const panel = document.querySelector('.ev-panel');
                  const r = panel?.getBoundingClientRect();
                  return {
                    fs: document.documentElement.dataset.fs || '',
                    bodyFont: parseFloat(getComputedStyle(body).fontSize),
                    titleFont: parseFloat(getComputedStyle(title).fontSize),
                    optFont: parseFloat(getComputedStyle(opt).fontSize),
                    optHeight: Math.round(opt.getBoundingClientRect().height),
                    panelRect: r ? {x: Math.round(r.x), w: Math.round(r.width), h: Math.round(r.height)} : null,
                    overflow: document.documentElement.scrollWidth - window.innerWidth,
                    innerWidth: window.innerWidth,
                    bodyScroll: body ? {clientH: body.clientHeight, scrollH: body.scrollHeight} : null,
                  };
                })()""")
                page.screenshot(path=os.path.join(SHOTS, f'event-{level}-{width}.png'))
                # 高对比度叠加样式
                if level == 'xlarge':
                    page.evaluate("document.documentElement.dataset.contrast='high'")
                    time.sleep(0.2)
                    rec['contrast'] = page.evaluate("""(() => {
                    const b = document.querySelector('.ev-body');
                    const p = document.querySelector('.ev-panel');
                    const cs = getComputedStyle(b); const ps = getComputedStyle(p);
                    return {color: cs.color, bg: ps.backgroundColor, border: ps.borderColor,
                            overflow: document.documentElement.scrollWidth - window.innerWidth};
                  })()""")
                    page.screenshot(path=os.path.join(SHOTS, f'event-highcontrast-{width}.png'))
            except Exception as e:
                rec['error'] = str(e)[:400]
            rec['pageerrors'] = st['pageerrors']
            rec['consoleErrors'] = st['consoleErrors']
            out[f'{level}_{width}'] = rec
            log(f"fontscale {level} {width}: {rec.get('event', {}).get('bodyFont')} overflow={rec.get('event', {}).get('overflow')} err={rec.get('error')}")
            page.close()
            ctx.close()

    # 减少动效：舆图热点与动画时长
    ctx = make_ctx(browser, fixture, settings={'reduceMotion': True}, width=1440, height=900)
    page = ctx.new_page()
    st = attach(page, base)
    rec = {}
    try:
        open_scene(page, base, '?scene=map')
        rec['reduced'] = page.evaluate("""(() => {
          const spot = document.querySelector('#spots .spot');
          const cs = spot ? getComputedStyle(spot) : null;
          const all = [...document.querySelectorAll('#spots .spot')].length;
          return {
            attr: document.documentElement.dataset.motion || '',
            spotCount: all,
            spotAnim: cs ? cs.animationDuration : '',
            spotTrans: cs ? cs.transitionDuration : '',
            spotOpacity: cs ? cs.opacity : '',
            overflow: document.documentElement.scrollWidth - window.innerWidth,
          };
        })()""")
        page.screenshot(path=os.path.join(SHOTS, 'map-reduced-motion-1440.png'))
    except Exception as e:
        rec['error'] = str(e)[:300]
    rec['pageerrors'] = st['pageerrors']
    rec['consoleErrors'] = st['consoleErrors']
    out['reduced_motion'] = rec
    log(f"reduced motion: {rec.get('reduced')}")
    page.close()
    ctx.close()
    return out


def run_keys(browser, base, fixture, log):
    out = {}
    ctx = make_ctx(browser, fixture, width=1440, height=900)
    page = ctx.new_page()
    st = attach(page, base)
    rec = {}
    try:
        page.goto(base + '/', wait_until='domcontentloaded', timeout=30000)
        page.wait_for_function("document.getElementById('menu-settings')", timeout=15000)
        time.sleep(0.5)
        page.click('#menu-settings')
        page.wait_for_selector('[data-kbind="map"]', timeout=5000)
        time.sleep(0.2)
        rec['defaults'] = page.evaluate("""(() => ({
          keys: Object.fromEntries([...document.querySelectorAll('[data-kbind]')].map(b => [b.dataset.kbind, b.textContent.trim()])),
          digits: [...document.querySelectorAll('[data-dbind]')].map(b => b.textContent.trim()),
        }))()""")
        # 改 map -> J
        page.click('[data-kbind="map"]')
        page.keyboard.press('j')
        time.sleep(0.25)
        rec['map_to_j'] = page.evaluate("""(() => ({
          btn: document.querySelector('[data-kbind="map"]').textContent.trim(),
          keymap: (JSON.parse(localStorage.getItem('lingxu.settings.v1') || '{}').keymap) || {},
          toast: [...document.querySelectorAll('.toast')].pop()?.textContent || '',
        }))()""")
        # 冲突：bag 试图用 J（已被 map 占用）
        page.click('[data-kbind="bag"]')
        page.keyboard.press('j')
        time.sleep(0.25)
        rec['conflict_dup'] = page.evaluate("""(() => ({
          btn: document.querySelector('[data-kbind="bag"]').textContent.trim(),
          keymap: (JSON.parse(localStorage.getItem('lingxu.settings.v1') || '{}').keymap) || {},
          toast: [...document.querySelectorAll('.toast')].pop()?.textContent || '',
        }))()""")
        # 冲突：bio 试图用空格（保留键）
        page.click('[data-kbind="bio"]')
        page.keyboard.press('Space')
        time.sleep(0.25)
        rec['conflict_reserved'] = page.evaluate("""(() => ({
          btn: document.querySelector('[data-kbind="bio"]').textContent.trim(),
          keymap: (JSON.parse(localStorage.getItem('lingxu.settings.v1') || '{}').keymap) || {},
          toast: [...document.querySelectorAll('.toast')].pop()?.textContent || '',
        }))()""")
        # 数字选卡 1 -> Q
        page.click('[data-dbind="0"]')
        page.keyboard.press('q')
        time.sleep(0.25)
        rec['digit1_to_q'] = page.evaluate("""(() => ({
          btn: document.querySelector('[data-dbind="0"]').textContent.trim(),
          digits: JSON.parse(localStorage.getItem('lingxu.settings.v1') || '{}').digits || null,
          toast: [...document.querySelectorAll('.toast')].pop()?.textContent || '',
        }))()""")
        # 数字键冲突：2 试图也用 Q
        page.click('[data-dbind="1"]')
        page.keyboard.press('q')
        time.sleep(0.25)
        rec['digit_conflict'] = page.evaluate("""(() => ({
          btn: document.querySelector('[data-dbind="1"]').textContent.trim(),
          digits: JSON.parse(localStorage.getItem('lingxu.settings.v1') || '{}').digits || null,
          toast: [...document.querySelectorAll('.toast')].pop()?.textContent || '',
        }))()""")
        page.screenshot(path=os.path.join(SHOTS, 'keybind-settings-1440.png'))

        # 进入主游戏验证：M 已改到 J；默认 M 不再切舆图
        page.goto(base + '/scenes.html?scene=plaza', wait_until='domcontentloaded', timeout=30000)
        page.wait_for_function("!!window.__scene && document.getElementById('spots')?.dataset.scene === 'plaza'", timeout=30000)
        time.sleep(1.0)
        page.keyboard.press('m')
        time.sleep(1.2)
        rec['old_m_still_plaza'] = page.evaluate("({scene: document.getElementById('spots')?.dataset.scene, panel: document.getElementById('panel-root')?.classList.contains('open')})")
        page.keyboard.press('j')
        dismiss_steps = []
        scene_after = ''
        for _ in range(8):
            time.sleep(0.9)
            st_now = page.evaluate("({scene: document.getElementById('spots')?.dataset.scene, open: document.getElementById('panel-root')?.classList.contains('open'), dec: !!document.getElementById('dec-go'), text: (document.getElementById('panel-root')?.innerText || '').replace(/\\s+/g,' ').slice(0, 60)})")
            if st_now['open']:
                dismiss_steps.append({'panel': st_now['text'], 'decade': st_now['dec']})
                if st_now['dec']:
                    page.keyboard.press('Enter')
                else:
                    page.keyboard.press('Escape')
                continue
            scene_after = st_now['scene']
            if scene_after == 'map':
                break
        rec['key_switch_steps'] = dismiss_steps
        rec['new_j_to_map'] = scene_after
        time.sleep(1.2)
        # 默认 C 打开人物面板，Esc 关闭
        page.keyboard.press('c')
        time.sleep(0.8)
        rec['bio_open'] = page.evaluate("({open: document.getElementById('panel-root')?.classList.contains('open'), text:(document.getElementById('panel-root')?.textContent||'').slice(0,60)})")
        page.keyboard.press('Escape')
        time.sleep(0.6)
        rec['bio_closed'] = page.evaluate("!document.getElementById('panel-root')?.classList.contains('open')")
        # 数字选卡自定义 Q：开一张测试卡，按 Q 应选第 1 项
        open_debug_card(page)
        page.evaluate("window.__scene.close()")
        time.sleep(0.3)
        open_debug_card(page)
        page.keyboard.press('q')
        time.sleep(0.6)
        rec['digit_q_pick'] = page.evaluate("""(() => ({
          pick: window.__a27_pick ?? null,
          done: !!document.querySelector('.lx-card-done'),
          result: (document.querySelector('.lx-result')?.textContent || '').slice(0, 80),
        }))()""")
        page.screenshot(path=os.path.join(SHOTS, 'key-rebind-picked-1440.png'))
        # 默认数字 1 因自定义组已改，不应再触发（这里只记录）
        rec['settings_at_end'] = read_settings(page)
        # 回标题恢复默认键位/数字
        page.goto(base + '/', wait_until='domcontentloaded', timeout=30000)
        page.wait_for_function("document.getElementById('menu-settings')", timeout=15000)
        time.sleep(0.4)
        page.click('#menu-settings')
        page.wait_for_selector('#set-kreset', timeout=5000)
        page.click('#set-kreset')
        page.click('#set-dreset')
        time.sleep(0.3)
        rec['after_reset'] = page.evaluate("""(() => {
          const s = JSON.parse(localStorage.getItem('lingxu.settings.v1') || '{}');
          return {keymap: s.keymap, digits: s.digits,
                  mapBtn: document.querySelector('[data-kbind="map"]')?.textContent.trim(),
                  digit1: document.querySelector('[data-dbind="0"]')?.textContent.trim()};
        })()""")
    except Exception as e:
        rec['error'] = str(e)[:400]
        rec['trace'] = traceback.format_exc()[-600:]
    rec['pageerrors'] = st['pageerrors']
    rec['consoleErrors'] = st['consoleErrors']
    out['key_rebind'] = rec
    log(f"keys: err={rec.get('error')} map_to_j={rec.get('map_to_j', {}).get('keymap')} "
        f"conflict_dup={rec.get('conflict_dup', {}).get('keymap')} oldM={rec.get('old_m_still_plaza')} newJ={rec.get('new_j_to_map')} "
        f"digitPick={rec.get('digit_q_pick')}")
    page.close()
    ctx.close()
    return out


def run_keyboard(browser, base, fixture, log):
    out = {}
    # 1) 标题：Tab 顺序 + 设置面板焦点陷阱 / Esc 回焦
    ctx = make_ctx(browser, fixture, width=1440, height=900)
    page = ctx.new_page()
    st = attach(page, base)
    rec = {}
    try:
        page.goto(base + '/', wait_until='domcontentloaded', timeout=30000)
        page.wait_for_function("document.getElementById('menu-new')", timeout=15000)
        time.sleep(0.5)
        rec['tab_order'] = []
        for _ in range(12):
            page.keyboard.press('Tab')
            rec['tab_order'].append(page.evaluate("document.activeElement ? (document.activeElement.id || document.activeElement.tagName + ':' + (document.activeElement.textContent || '').trim().slice(0, 8)) : 'none'"))
        # 用键盘打开设置：先聚焦到 #menu-settings（通过 Tab 找）
        page.evaluate("document.getElementById('menu-new').focus()")
        ok_open = False
        for _ in range(16):
            if page.evaluate("document.activeElement?.id") == 'menu-settings':
                break
            page.keyboard.press('Tab')
        if page.evaluate("document.activeElement?.id") == 'menu-settings':
            page.keyboard.press('Enter')
            page.wait_for_selector('.panel', timeout=5000)
            time.sleep(0.4)
            ok_open = True
            rec['focus_inside_after_open'] = page.evaluate("document.getElementById('panel-root').contains(document.activeElement)")
            trap = []
            for _ in range(18):
                page.keyboard.press('Tab')
                trap.append(page.evaluate("document.getElementById('panel-root').contains(document.activeElement)"))
            rec['focus_trapped'] = all(trap)
            page.keyboard.press('Escape')
            time.sleep(0.5)
            rec['esc_closed'] = page.evaluate("!document.getElementById('panel-root').classList.contains('open')")
            rec['focus_returned'] = page.evaluate("document.activeElement?.id")
        rec['settings_opened_by_keyboard'] = ok_open
    except Exception as e:
        rec['error'] = str(e)[:400]
    rec['pageerrors'] = st['pageerrors']
    rec['consoleErrors'] = st['consoleErrors']
    out['title_keyboard'] = rec
    log(f"keyboard title: opened={rec.get('settings_opened_by_keyboard')} trapped={rec.get('focus_trapped')} esc={rec.get('esc_closed')} back={rec.get('focus_returned')} order={rec.get('tab_order')[:5]}")
    page.close()
    ctx.close()

    # 2) 键鼠全流程（键盘 only）：标题 → 启航 → 首局定身份 → 命格/首卡 → 选卡
    ctx = make_ctx(browser, None, width=1440, height=900)
    page = ctx.new_page()
    st = attach(page, base)
    rec = {'steps': []}
    try:
        page.goto(base + '/', wait_until='domcontentloaded', timeout=30000)
        page.wait_for_function("document.getElementById('menu-new')", timeout=15000)
        time.sleep(0.5)
        # Tab 到启航
        found = False
        for i in range(30):
            page.keyboard.press('Tab')
            if page.evaluate("document.activeElement?.id") == 'menu-new':
                found = True
                rec['steps'].append({'step': 'tab_to_menu_new', 'tabs': i + 1})
                break
        if not found:
            raise RuntimeError('Tab 未能聚焦 #menu-new')
        page.keyboard.press('Enter')
        page.wait_for_url('**/scenes.html?first=1', timeout=15000)
        page.wait_for_function("!!window.__scene && !document.getElementById('first-run').hidden", timeout=30000)
        time.sleep(0.8)
        rec['steps'].append({'step': 'arrived_first_run', 'url': page.url,
                             'focus': page.evaluate("document.activeElement?.id || document.activeElement?.tagName")})
        # 从名字输入框 Shift+Tab 回到性别按钮，Enter 选择
        page.wait_for_function("document.activeElement?.id === 'fr-name'", timeout=5000)
        page.keyboard.press('Shift+Tab')
        focus_gender = page.evaluate("document.activeElement?.dataset?.frGender || document.activeElement?.id || ''")
        page.keyboard.press('Enter')
        time.sleep(0.2)
        gender_info = page.evaluate("""(() => ({
          focus: document.activeElement?.dataset?.frGender || document.activeElement?.id || '',
          selected: [...document.querySelectorAll('#first-run [data-fr-gender]')].filter(b => b.classList.contains('on')).map(b => b.dataset.frGender),
          goDisabled: document.getElementById('first-run-go')?.disabled,
        }))()""")
        rec['steps'].append({'step': 'pick_gender', 'focus': focus_gender, 'info': gender_info})
        # Tab 回名字输入框再 Tab 到启航按钮
        page.keyboard.press('Tab')
        rec['steps'].append({'step': 'focus_name_again', 'focus': page.evaluate("document.activeElement?.id")})
        page.keyboard.press('Tab')
        rec['steps'].append({'step': 'focus_go', 'focus': page.evaluate("document.activeElement?.id")})
        page.keyboard.press('Enter')
        # 等命格浮层或事件卡
        page.wait_for_function("!document.getElementById('fate-pick').hidden || !!document.querySelector('.ev-panel')", timeout=15000)
        time.sleep(0.6)
        overlay = page.evaluate("({fate: !document.getElementById('fate-pick').hidden, card: !!document.querySelector('.ev-panel'), focus: document.activeElement?.tagName + '#' + (document.activeElement?.id || '')})")
        rec['steps'].append({'step': 'after_go', 'overlay': overlay})
        if overlay['fate']:
            # Tab 到“就定这个命格”或“先不选”并按 Enter
            pressed = None
            for i in range(40):
                page.keyboard.press('Tab')
                attr = page.evaluate("document.activeElement?.hasAttribute?.('data-fp-confirm') ? 'confirm' : (document.activeElement?.hasAttribute?.('data-fp-skip') ? 'skip' : '')")
                if attr:
                    # 优先确认（已默认选好命格），其次跳过
                    if attr == 'confirm' and page.evaluate("document.activeElement.disabled"):
                        continue
                    page.keyboard.press('Enter')
                    pressed = attr
                    rec['steps'].append({'step': 'fate_keyboard', 'button': attr, 'tabs': i + 1})
                    break
            if not pressed:
                raise RuntimeError('键盘未能选中命格按钮')
            time.sleep(0.8)
        page.wait_for_selector('.ev-panel', timeout=15000)
        time.sleep(0.4)
        card_info = page.evaluate("""(() => ({
          title: document.querySelector('.ev-title')?.textContent || '',
          opts: [...document.querySelectorAll('[data-ev]')].map(b => b.textContent.replace(/\\s+/g,' ').trim().slice(0, 30)),
        }))()""")
        rec['steps'].append({'step': 'first_card', 'card': card_info})
        page.screenshot(path=os.path.join(SHOTS, 'keyboard-first-card-1440.png'))
        before_choices = page.evaluate("window.__scene.state().life.choices.length")
        page.keyboard.press('1')
        time.sleep(0.7)
        rec['steps'].append({'step': 'pick_card_1', 'panel': page.evaluate("document.getElementById('panel-root')?.textContent?.replace(/\\s+/g,' ').trim().slice(0, 120)"),
                             'done': page.evaluate("!!document.querySelector('.lx-card-done')"),
                             'choices': page.evaluate("window.__scene.state().life.choices.length")})
        page.screenshot(path=os.path.join(SHOTS, 'keyboard-card-picked-1440.png'))
        # 回车继续到“第一笔已落”或下一张卡
        page.keyboard.press('Enter')
        time.sleep(1.2)
        rec['steps'].append({'step': 'continue_enter', 'next_visible': page.evaluate("!document.getElementById('first-run-next').hidden"),
                             'focus': page.evaluate("document.activeElement?.id || ''"),
                             'panel_open': page.evaluate("document.getElementById('panel-root')?.classList.contains('open')")})
        if page.evaluate("!document.getElementById('first-run-next').hidden"):
            # 焦点在 #first-run-next-go（220ms 后自动聚焦），直接 Enter
            time.sleep(0.4)
            page.keyboard.press('Enter')
            time.sleep(2.3)
            rec['steps'].append({'step': 'first_run_next_enter', 'focus': page.evaluate("document.activeElement?.id || ''"),
                                 'body_class': page.evaluate("document.body.className"),
                                 'scene': page.evaluate("document.getElementById('spots')?.dataset.scene || ''"),
                                 'panel_open': page.evaluate("document.getElementById('panel-root')?.classList.contains('open')"),
                                 'panel_text': page.evaluate("(document.getElementById('panel-root')?.innerText || '').replace(/\\s+/g,' ').slice(0, 80)")})
        rec['keyboard_flow_ok'] = True
    except Exception as e:
        rec['keyboard_flow_ok'] = False
        rec['error'] = str(e)[:500]
        rec['trace'] = traceback.format_exc()[-800:]
        try:
            page.screenshot(path=os.path.join(SHOTS, 'keyboard-flow-fail-1440.png'))
        except Exception:
            pass
    rec['pageerrors'] = st['pageerrors']
    rec['consoleErrors'] = st['consoleErrors']
    out['keyboard_first_run'] = rec
    log(f"keyboard flow: ok={rec.get('keyboard_flow_ok')} err={rec.get('error')} steps={len(rec.get('steps', []))}")
    page.close()
    ctx.close()
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default=os.path.join(os.path.dirname(__file__), 'raw'))
    ap.add_argument('--section', default='settings,fontscale,keys,keyboard')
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
            browser = p.chromium.launch(executable_path=CHROME, headless=True, args=CHROME_ARGS)
            results = {}
            if 'settings' in sections:
                results['settings'] = run_settings(browser, srv.base, fixture, log)
            if 'fontscale' in sections:
                results['fontscale'] = run_fontscale(browser, srv.base, fixture, log)
            if 'keys' in sections:
                results['keys'] = run_keys(browser, srv.base, fixture, log)
            if 'keyboard' in sections:
                results['keyboard'] = run_keyboard(browser, srv.base, fixture, log)
            json.dump({'generatedAt': time.strftime('%Y-%m-%dT%H:%M:%S%z'), 'results': results},
                      open(os.path.join(args.out, 'audit-a27.json'), 'w', encoding='utf-8'),
                      ensure_ascii=False, indent=2)
            browser.close()
    finally:
        srv.close()
        open(os.path.join(args.out, 'audit-a27.log'), 'w', encoding='utf-8').write('\n'.join(logs) + '\n')


if __name__ == '__main__':
    main()
