#!/usr/bin/env python3
"""
A-26 · 剑狱 iframe 入口开合验证（附探针误判重试记录）
- 打开 /scenes.html?panel=realm，确认 #realm-dungeon 可见（若被 probeHtmlHead 误判隐藏则记录并最多重试 5 次）
- 点击 #realm-dungeon → iframe 加载 dungeon.html?from=lingxu2d&embed=1 → 点「归秘境」→ iframe 拆除并留在秘境面板
用法：python3 docs/handoff/A-26/verify-dungeon-embed.py
"""
import functools
import http.server
import json
import os
import socketserver
import threading
import time

from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
DIST = os.path.join(ROOT, 'dist')
FIXTURE_FILE = os.path.join(ROOT, 'docs', 'handoff', 'A-26', 'fixtures-save-021.json')
CHROME = '/opt/google/chrome/chrome'
ARGS = ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader',
        '--disable-dev-shm-usage', '--hide-scrollbars', '--no-first-run',
        '--no-default-browser-check', '--disable-extensions', '--disable-sync',
        '--disable-background-networking', '--disable-component-update']


class NoStore(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def log_message(self, *a):
        pass


class QuietServer(socketserver.ThreadingTCPServer):
    daemon_threads = True

    def handle_error(self, request, client_address):
        pass


def main():
    srv = QuietServer(('127.0.0.1', 0), functools.partial(NoStore, directory=DIST))
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{port}'
    fixture = json.load(open(FIXTURE_FILE, encoding='utf-8'))
    result = {'base': base, 'attempts': []}
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, headless=True, args=ARGS)
        for attempt in range(1, 6):
            ctx = b.new_context(viewport={'width': 1440, 'height': 900})
            ctx.add_init_script("(() => { try { if (!localStorage.getItem('__s')) { localStorage.setItem('lingxu.save.v1', " +
                                json.dumps(json.dumps(fixture)) + "); localStorage.setItem('lingxu.opened', '1'); localStorage.setItem('__s', '1'); } } catch(e) {} })();")
            page = ctx.new_page()
            logs = []
            page.on('pageerror', lambda e: logs.append(str(e)))
            page.goto(base + '/scenes.html?panel=realm', wait_until='domcontentloaded', timeout=30000)
            page.wait_for_function("!!window.__scene && document.getElementById('panel-root')?.classList.contains('open')", timeout=30000)
            time.sleep(2.0)
            info = page.evaluate("""(() => {
              const d = document.getElementById('realm-dungeon');
              return d ? {hidden: d.hidden, display: getComputedStyle(d).display, text: d.textContent.trim()} : null;
            })()""")
            result['attempts'].append({'attempt': attempt, 'dungeon_button': info, 'pageerrors': logs})
            if info and not info['hidden']:
                click_method = 'playwright-click'
                try:
                    page.click('#realm-dungeon', timeout=6000)
                except Exception:
                    click_method = 'dom-click'
                    page.evaluate("document.getElementById('realm-dungeon').click()")
                page.wait_for_selector('#dungeon-embed iframe', timeout=8000)
                frame = page.frame_locator('#dungeon-embed iframe')
                frame.locator('canvas').first.wait_for(timeout=30000)
                iframe_src = page.evaluate("document.querySelector('#dungeon-embed iframe')?.getAttribute('src')")
                iframe_title = page.evaluate("document.querySelector('#dungeon-embed iframe')?.contentDocument?.title || ''")
                close_method = 'playwright-click'
                try:
                    page.click('#dungeon-embed-close', timeout=6000)
                except Exception:
                    close_method = 'dom-click'
                    page.evaluate("document.getElementById('dungeon-embed-close').click()")
                page.wait_for_selector('#dungeon-embed', state='detached', timeout=10000)
                time.sleep(1.0)
                result['embed'] = {
                    'ok': True,
                    'open_method': click_method,
                    'close_method': close_method,
                    'iframe_src': iframe_src,
                    'iframe_title': iframe_title,
                    'panel_open_after_close': page.evaluate("document.getElementById('panel-root')?.classList.contains('open')"),
                    'panel_text': page.evaluate("(document.getElementById('panel-root')?.innerText || '').replace(/\\s+/g,' ').slice(0, 120)"),
                }
                ctx.close()
                break
            ctx.close()
        b.close()
    srv.shutdown()
    outfile = os.path.join(ROOT, 'docs/handoff/A-26/raw/dungeon-embed.json')
    json.dump(result, open(outfile, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
