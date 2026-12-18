#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""W7-CX 图鉴数字口径：浏览器证据采集（1440x900 / 390x844，改前/改后）
用法：python3 docs/review/w7/CX/tools/capture_codex.py <before|after>
需先 npm run build:all 生成 dist/。
"""
import sys, os, json, time, threading, functools, http.server, socketserver
from pathlib import Path
from playwright.sync_api import sync_playwright

LABEL = sys.argv[1] if len(sys.argv) > 1 and sys.argv[1] in ('before', 'after') else 'after'
HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
DIST = ROOT / 'dist'
OUT = HERE.parent / LABEL
OUT.mkdir(parents=True, exist_ok=True)
CHROME = os.environ.get('LX_CHROMIUM', '/opt/google/chrome/chrome')
if not Path(CHROME).exists():
    CHROME = '/opt/google/chrome/chrome'

class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass
    def translate_path(self, path):
        import urllib.parse
        rel = urllib.parse.unquote(path.split('?', 1)[0].split('#', 1)[0])
        return os.path.join(str(DIST), rel.lstrip('/') or 'index.html')

class ReuseServer(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True

httpd = ReuseServer(('127.0.0.1', 0), Handler)
PORT = httpd.server_address[1]
BASE = f'http://127.0.0.1:{PORT}'
threading.Thread(target=httpd.serve_forever, daemon=True).start()

# 固定百册存档：旧册若干条 + 新玩法若干条，非零便于逐项核对
CODEX = {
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
    'seeds': {'cx-seed': 1},
}
INIT = (
    "try { localStorage.setItem('lingxu.settings.v1', JSON.stringify({reduceMotion:true,quality:'low',flash:false}));"
    " localStorage.setItem('lingxu.codex.v1', JSON.stringify(" + json.dumps(CODEX) + ")); } catch (e) {}"
)

def hide_overlays(page):
    page.evaluate("""() => {
      for (const id of ['fate-pick', 'first-run', 'first-run-next', 'act-card', 'hour-guide']) {
        const el = document.getElementById(id);
        if (el) { el.classList.remove('on'); el.hidden = true; el.style.display = 'none'; }
      }
    }""")

def extract(page):
    return page.evaluate("""() => {
      const q = (s) => document.querySelector(s);
      const txt = (s) => (q(s)?.innerText || '').replace(/\\s+/g, ' ').trim();
      const secs = [...document.querySelectorAll('.cx-sec')].map(d => ({
        sec: d.dataset.cxSec,
        label: (d.querySelector('summary b')?.innerText || '').trim(),
        count: (d.querySelector('summary em')?.innerText || '').replace(/\\s+/g, ' ').trim(),
        note: (d.querySelector('summary span')?.innerText || '').trim(),
      }));
      const groups = [...document.querySelectorAll('.cx-group-title')].map(el => el.innerText.replace(/\\s+/g, ' ').trim());
      const pbars = [...document.querySelectorAll('.cx-prog .cx-pbar')].map(el => el.innerText.replace(/\\s+/g, ' ').trim());
      return {
        title: txt('.panel-title'),
        panelTexts: [...document.querySelectorAll('.panel-text')].map(e => e.innerText.replace(/\\s+/g, ' ').trim()).filter(Boolean),
        pbars,
        total: txt('.cx-total'),
        groups,
        sections: secs,
        buttons: [...document.querySelectorAll('#panel-root button')].map(b => b.innerText.replace(/\\s+/g, ' ').trim()).filter(Boolean),
        overflowX: document.documentElement.scrollWidth > innerWidth,
        scrollW: document.documentElement.scrollWidth,
        innerW: innerWidth,
      };
    }""")

def capture(browser, w, h):
    ctx = browser.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, is_mobile=w <= 500, has_touch=w <= 500)
    ctx.add_init_script(INIT)
    page = ctx.new_page()
    errors = {'page': [], 'console': []}
    page.on('pageerror', lambda e: errors['page'].append(str(e)))
    page.on('console', lambda m: errors['console'].append(m.text) if m.type == 'error' and 'Failed to load resource' not in m.text else None)
    page.goto(BASE + '/scenes.html', wait_until='domcontentloaded')
    page.wait_for_function('!!window.__scene', timeout=20000)
    page.wait_for_timeout(1200)
    hide_overlays(page)
    page.evaluate("window.__scene.open('codex')")
    page.wait_for_selector('#panel-root .cx-prog', timeout=8000)
    page.wait_for_timeout(600)
    info = extract(page)
    page.screenshot(path=str(OUT / f'codex-{w}-top.png'))
    # 滚动到旧册 / 新玩法分组
    page.evaluate("""() => {
      const root = document.querySelector('#panel-root .panel') || document.querySelector('#panel-root');
      const g = [...document.querySelectorAll('.cx-group-title')].find(x => x.innerText.includes('新玩法'));
      if (g) g.scrollIntoView({block:'start'});
      else if (root) root.scrollTop = root.scrollHeight;
    }""")
    page.wait_for_timeout(400)
    page.screenshot(path=str(OUT / f'codex-{w}-groups.png'))
    # 展开旧册第一个分类与详情，拍到条目级计数
    page.evaluate("""() => {
      const root = document.querySelector('#panel-root .panel') || document.querySelector('#panel-root');
      const first = document.querySelector('.cx-sec');
      if (first) { first.open = true; first.scrollIntoView({block:'start'}); }
    }""")
    page.wait_for_timeout(400)
    page.screenshot(path=str(OUT / f'codex-{w}-section.png'))
    # 滚到底部（结局 / 命格）
    page.evaluate("""() => {
      const root = document.querySelector('#panel-root .panel') || document.querySelector('#panel-root');
      const f = [...document.querySelectorAll('.cx-group-title')].find(x => x.innerText.includes('命格'));
      if (f) f.scrollIntoView({block:'start'});
      else if (root) root.scrollTop = root.scrollHeight;
    }""")
    page.wait_for_timeout(400)
    page.screenshot(path=str(OUT / f'codex-{w}-bottom.png'))
    info['errors'] = errors
    ctx.close()
    return info

result = {'target': 'W7-CX 图鉴数字口径', 'label': LABEL, 'baseUrl': BASE, 'viewports': {}}
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--disable-dev-shm-usage'])
    for (w, h) in [(1440, 900), (390, 844)]:
        result['viewports'][f'{w}x{h}'] = capture(browser, w, h)
    browser.close()

(OUT / 'display.json').write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps(result, ensure_ascii=False, indent=2))
