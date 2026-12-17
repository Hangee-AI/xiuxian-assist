#!/usr/bin/env python3
"""
A-26 · 复现「页面存在性探测只看首个流块」导致剑狱入口被隐藏（P2）
思路：静态服务把 /dungeon.html 的首个响应块切成 60 字节（不含 <title>），其余正常；
      scenes.js 的 probeHtmlHead() 只读第一个 reader.read() 就判正则 → false
      → syncRealmAppendix() 把 #realm-dungeon 设为 hidden。
用法：python3 docs/handoff/A-26/repro-probe-chunk.py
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


class SplitHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def log_message(self, *a):
        pass

    def do_GET(self):
        path = self.path.split('?')[0]
        if path != '/dungeon.html':
            return super().do_GET()
        full = os.path.join(self.directory, 'dungeon.html')
        data = open(full, 'rb').read()
        self.send_response(200)
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        try:
            self.wfile.write(data[:60])
            self.wfile.flush()
            time.sleep(0.35)
            self.wfile.write(data[60:])
            self.wfile.flush()
        except Exception:
            pass


class QuietServer(socketserver.ThreadingTCPServer):
    daemon_threads = True

    def handle_error(self, request, client_address):
        pass


def main():
    srv = QuietServer(('127.0.0.1', 0), functools.partial(SplitHandler, directory=DIST))
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{port}'
    fixture = json.load(open(FIXTURE_FILE, encoding='utf-8'))
    out = {'base': base, 'first_chunk_bytes': 60, 'first_chunk_has_title': b'<title>' in open(os.path.join(DIST, 'dungeon.html'), 'rb').read(60)}
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, headless=True, args=ARGS)
        ctx = b.new_context(viewport={'width': 1440, 'height': 900})
        ctx.add_init_script("(() => { try { if (!localStorage.getItem('__s')) { localStorage.setItem('lingxu.save.v1', " +
                            json.dumps(json.dumps(fixture)) + "); localStorage.setItem('lingxu.opened', '1'); localStorage.setItem('__s', '1'); } } catch(e) {} })();")
        page = ctx.new_page()
        page.goto(base + '/scenes.html?scene=map', wait_until='domcontentloaded', timeout=30000)
        page.wait_for_function("!!window.__scene && document.getElementById('spots')?.dataset.scene === 'map'", timeout=30000)
        time.sleep(2.5)
        page.evaluate("window.__scene.open('realm')")
        time.sleep(1.5)
        out['realm_dungeon'] = page.evaluate("""(() => {
          const d = document.getElementById('realm-dungeon');
          if (!d) return null;
          const b = d.getBoundingClientRect();
          return {hidden: d.hidden, display: getComputedStyle(d).display, w: Math.round(b.width), h: Math.round(b.height),
                  text: d.textContent.trim(), appendixHidden: document.getElementById('realm-appendix')?.hidden};
        })()""")
        page.screenshot(path=os.path.join(ROOT, 'docs/review/A-26/probe-chunk-realm-hidden-1440.png'))
        ctx.close()
        b.close()
    srv.shutdown()
    outfile = os.path.join(ROOT, 'docs/handoff/A-26/raw/probe-chunk-repro.json')
    json.dump(out, open(outfile, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    print(json.dumps(out, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
