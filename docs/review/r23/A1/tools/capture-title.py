#!/usr/bin/env python3
"""R-23 A1 · 标题页三档视口实机截图 + 计算样式取样（Playwright + 系统 Chrome，读 dist）。"""
import json
import mimetypes
import re
import threading
import time
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[5]
DIST = ROOT / 'dist'
OUT = ROOT / 'docs/review/r23/A1'
SHOTS = OUT / 'shots'
SHOTS.mkdir(parents=True, exist_ok=True)
CHROME = '/opt/google/chrome/chrome'

INIT = r"""
try {
  localStorage.setItem('lingxu.hint.yujian.v1', '1');
  localStorage.setItem('lingxu.legal.health.v1', '1');
} catch (e) {}
window.__titleMetrics = { start: performance.now() };
(function poll() {
  try {
    const t = document.querySelector('.intro-title');
    const bg = document.querySelector('#title-bg img');
    const now = performance.now();
    if (t && !window.__titleMetrics.titleEl) {
      const r = t.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) window.__titleMetrics.titleEl = now;
    }
    if (t && !window.__titleMetrics.titleFont && document.fonts && document.fonts.status === 'loaded') {
      window.__titleMetrics.titleFont = now;
    }
    if (bg && bg.complete && bg.naturalWidth > 0 && !window.__titleMetrics.bgReady) {
      window.__titleMetrics.bgReady = now;
    }
  } catch (e) {}
  if (!window.__titleMetrics.titleEl || !window.__titleMetrics.bgReady) requestAnimationFrame(poll);
})();
"""

STYLE_JS = r"""
() => {
  const pick = (sel, el) => {
    const node = el || document.querySelector(sel);
    if (!node) return null;
    const cs = getComputedStyle(node);
    const r = node.getBoundingClientRect();
    return {
      selector: sel,
      fontFamily: cs.fontFamily,
      fontSize: cs.fontSize,
      fontWeight: cs.fontWeight,
      letterSpacing: cs.letterSpacing,
      lineHeight: cs.lineHeight,
      color: cs.color,
      textShadow: cs.textShadow,
      textIndent: cs.textIndent,
      backgroundColor: cs.backgroundColor,
      borderLeft: cs.borderLeft,
      borderBottom: cs.borderBottom,
      padding: cs.padding,
      margin: cs.margin,
      rect: { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1) },
      text: (node.innerText || '').trim().slice(0, 60),
    };
  };
  const primary = document.querySelector('#menu-new');
  const secondary = document.querySelector('#menu-continue');
  return {
    htmlDataset: { title: document.documentElement.dataset.title, fs: document.documentElement.dataset.fs },
    viewport: { w: innerWidth, h: innerHeight, dpr: devicePixelRatio },
    styles: [
      pick('.intro-seal'),
      pick('.intro-title'),
      pick('.title-en'),
      pick('.intro-sub'),
      pick('#menu-continue .ti-cn'),
      pick('#menu-continue .ti-en'),
      pick('#menu-new .ti-cn', primary ? primary.querySelector('.ti-cn') : null),
      pick('#menu-new .ti-en', primary ? primary.querySelector('.ti-en') : null),
      pick('.title-quick'),
      pick('.title-secondary button'),
      pick('.title-save .ts-label'),
      pick('.title-save .ts-text'),
      pick('.title-keys'),
      pick('.title-meta'),
      pick('.title-legal button'),
      pick('.title-scenes'),
      pick('.title-rail'),
    ],
    layout: (() => {
      const q = (s) => { const n = document.querySelector(s); if (!n) return null; const r = n.getBoundingClientRect(); return { top: +r.top.toFixed(1), bottom: +r.bottom.toFixed(1), left: +r.left.toFixed(1), right: +r.right.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1) }; };
      return {
        shell: q('.title-shell'),
        title: q('.intro-title'),
        foot: q('.title-foot'),
        menu: q('.title-menu'),
        secondary: q('.title-secondary'),
        save: q('.title-save'),
        docScrollW: document.documentElement.scrollWidth,
        innerW: innerWidth,
        overflowX: document.documentElement.scrollWidth > innerWidth + 1,
        titleScrollW: document.querySelector('.intro-title')?.scrollWidth,
        titleClientW: document.querySelector('.intro-title')?.clientWidth,
      };
    })(),
    fonts: {
      status: document.fonts.status,
      titleA: document.fonts.check('64px "Lingxu Title A"', '灵墟'),
      serif: document.fonts.check('16px "Lingxu Serif"', '灵墟'),
      loaded: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family),
    },
    metrics: window.__titleMetrics || {},
    menuItems: document.querySelectorAll('#intro .title-item, #intro .title-secondary button').length,
  };
}
"""


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def main():
    handler = partial(Handler, directory=str(DIST))
    srv = ThreadingHTTPServer(('127.0.0.1', 0), handler)
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{port}'
    result = {'base': base, 'capturedAt': time.strftime('%Y-%m-%d %H:%M:%S'), 'viewports': []}
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--disable-gpu', '--autoplay-policy=no-user-gesture-required'])
        for width, height, mobile in [(1920, 1080, False), (1366, 768, False), (390, 844, True)]:
            tag = f'{width}x{height}'
            ctx = browser.new_context(viewport={'width': width, 'height': height}, device_scale_factor=1, is_mobile=mobile, has_touch=mobile)
            ctx.add_init_script(INIT)
            page = ctx.new_page()
            errors, failed = [], []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.on('requestfailed', lambda r: failed.append(r.url))
            page.goto(base + '/', wait_until='load', timeout=60000)
            page.evaluate('document.fonts.ready')
            page.wait_for_timeout(900)
            shot = SHOTS / f'title-{tag}.png'
            page.screenshot(path=str(shot))
            data = page.evaluate(STYLE_JS)
            data['viewportKey'] = tag
            data['screenshot'] = str(shot.relative_to(ROOT))
            data['pageErrors'] = errors
            data['requestFailed'] = failed
            result['viewports'].append(data)
            print('captured', tag, 'errors', len(errors), 'failed', len(failed))
            ctx.close()
        browser.close()
    srv.shutdown()
    (OUT / 'title-styles.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print('wrote', OUT / 'title-styles.json')


if __name__ == '__main__':
    main()
