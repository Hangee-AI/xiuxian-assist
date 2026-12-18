#!/usr/bin/env python3
"""
灵墟 · W7-G4F 触控 44px 清单实测脚本（只读页面，不改源码）

对 G4 清单 25 处逐项输出：
  - getBoundingClientRect（w/h/x/y）
  - elementFromPoint 9 点（中心 + 四边内缩 2px + 四角内缩 2px）是否命中自身/后代
  - 与同组相邻控件的矩形重叠（>0.5px 记 overlap）
并截取 1440×900 / 390×844 的 before/after 截图。

用法：
  python3 deliver/W7-G4F/verify_g4f.py --dist dist --out docs/review/w7/G4F/after --label after
  python3 deliver/W7-G4F/verify_g4f.py --dist /tmp/dist-before --out docs/review/w7/G4F/before --label before
"""
import argparse
import functools
import http.server
import json
import os
import socketserver
import threading
from datetime import datetime, timezone

from playwright.sync_api import sync_playwright

CHROME = '/opt/google/chrome/chrome'
THRESHOLD = 44.0

STATES = [
    {
        'id': 'title',
        'path': '/',
        'targets': ['.title-legal button', '.hn-more', '.hn-close'],
        'group': '.title-legal button, .hn-more, .hn-close',
    },
    {
        'id': 'title-settings',
        'path': '/',
        'action': ('click', '#menu-settings'),
        'targets': ['#panel-root .legal-btn-row .btn'],
        'group': '#panel-root .legal-btn-row .btn',
    },
    {
        'id': 'title-legal',
        'path': '/',
        'action': ('click_first', '.title-legal button'),
        'targets': ['#panel-root .legal-tab'],
        'group': '#panel-root .legal-tab',
    },
    {
        'id': 'scenes-initial',
        'path': '/scenes.html?first=1',
        'wait': 2600,
        'hide_selector': '#lx-prologue',
        'targets': ['#hg-x', '#hg-ok'],
        'group': '#hour-guide button',
    },
    {
        'id': 'scenes-identity',
        'path': '/scenes.html?first=1',
        'prep_identity': True,
        'targets': ['#fr-name'],
        'group': '#first-run button, #first-run input',
    },
    {
        'id': 'petal2d',
        'path': '/petal2d.html',
        'wait': 2400,
        'targets': ['#btn-start', '#btn-calm', '#btn-journal-start'],
        'group': '#scr-start button',
    },
    {
        'id': 'walk',
        'path': '/walk.html',
        'wait': 2600,
        'targets': ['#slow a', '#fallback a'],
        'group': '#slow a, #fallback a',
    },
]

JS_MEASURE = r"""
({targetSelectors, groupSelector}) => {
  const vis = (e) => {
    const r = e.getBoundingClientRect();
    const s = getComputedStyle(e);
    if (r.width <= 0 || r.height <= 0) return false;
    if (s.visibility === 'hidden' || s.display === 'none' || parseFloat(s.opacity) === 0) return false;
    if (s.pointerEvents === 'none') return false;
    if (e.closest('[hidden]')) return false;
    return true;
  };
  const desc = (e) => e ? {
    tag: e.tagName,
    id: e.id || '',
    cls: typeof e.className === 'string' ? e.className.slice(0, 60) : '',
    text: (e.innerText || e.value || e.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 24),
  } : null;
  const rectOf = (e) => {
    const r = e.getBoundingClientRect();
    return {
      x: Math.round(r.x * 10) / 10, y: Math.round(r.y * 10) / 10,
      w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10,
      right: Math.round(r.right * 10) / 10, bottom: Math.round(r.bottom * 10) / 10,
    };
  };
  const targets = [];
  for (const sel of targetSelectors) {
    for (const el of document.querySelectorAll(sel)) {
      if (!vis(el)) continue;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const ci = Math.min(10, r.width / 4, r.height / 4);
      const pts = [
        ['center', cx, cy],
        ['left', r.left + 2, cy],
        ['right', r.right - 2, cy],
        ['top', cx, r.top + 2],
        ['bottom', cx, r.bottom - 2],
        ['tl', r.left + ci, r.top + ci],
        ['tr', r.right - ci, r.top + ci],
        ['bl', r.left + ci, r.bottom - ci],
        ['br', r.right - ci, r.bottom - ci],
      ];
      const probes = pts.map(([name, x, y]) => {
        const hit = document.elementFromPoint(x, y);
        const ok = !!(hit && (hit === el || el.contains(hit)));
        return { name, x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, ok, hit: desc(hit) };
      });
      const cs = getComputedStyle(el);
      const b = getComputedStyle(el, '::before');
      const a = getComputedStyle(el, '::after');
      targets.push({
        selector: sel,
        rect: rectOf(el),
        pass44: r.width >= 44 && r.height >= 44,
        probes,
        allProbeHit: probes.every((p) => p.ok),
        visual: {
          fontSize: cs.fontSize,
          fontWeight: cs.fontWeight,
          color: cs.color,
          beforeContent: b.content,
          beforeHeight: b.height,
          beforeWidth: b.width,
          beforeBorderColor: b.borderTopColor,
          beforeBackground: b.backgroundColor,
        },
        desc: desc(el),
      });
    }
  }
  const group = [...document.querySelectorAll(groupSelector)].filter(vis).map((e) => ({ el: e, rect: e.getBoundingClientRect(), desc: desc(e) }));
  const overlaps = [];
  for (let i = 0; i < targets.length; i++) {
    const selEls = [...document.querySelectorAll(targetSelectors.join(','))].filter(vis);
    const el = selEls[i];
    if (!el) continue;
    const r = el.getBoundingClientRect();
    for (const g of group) {
      if (g.el === el || g.el.contains(el) || el.contains(g.el)) continue;
      const ix = Math.max(0, Math.min(r.right, g.rect.right) - Math.max(r.left, g.rect.left));
      const iy = Math.max(0, Math.min(r.bottom, g.rect.bottom) - Math.max(r.top, g.rect.top));
      const area = ix * iy;
      if (area > 0.5) {
        overlaps.push({
          target: desc(el),
          other: g.desc,
          overlapW: Math.round(ix * 10) / 10,
          overlapH: Math.round(iy * 10) / 10,
          area: Math.round(area),
        });
      }
    }
  }
  return { targets, overlaps };
}
"""


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


def start_server(dist):
    handler = functools.partial(QuietHandler, directory=dist)
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), handler)
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f'http://127.0.0.1:{port}'


def goto_state(page, base, state):
    page.goto(base + state['path'], wait_until='domcontentloaded', timeout=30000)
    page.wait_for_timeout(state.get('wait', 1800))
    if state.get('prep_identity'):
        if page.locator('#lx-pg-skip').count() > 0 and page.locator('#lx-pg-skip').is_visible():
            page.click('#lx-pg-skip', timeout=5000)
            page.wait_for_timeout(900)
        page.wait_for_selector('#first-run:not([hidden])', timeout=12000)
        page.locator('[data-fr-gender]').first.click(timeout=5000)
        page.wait_for_timeout(300)
    hide = state.get('hide_selector')
    if hide:
        page.evaluate("(sel) => { const el = document.querySelector(sel); if (el) el.style.display = 'none'; }", hide)
        page.wait_for_timeout(200)
    action = state.get('action')
    if action:
        kind, sel = action
        if kind == 'click':
            page.click(sel, timeout=5000)
        elif kind == 'click_first':
            page.locator(sel).first.click(timeout=5000)
        page.wait_for_timeout(900)


def capture(browser, base, shots_dir, viewport, is_mobile, state, measure):
    ctx = browser.new_context(
        viewport=viewport,
        is_mobile=is_mobile,
        has_touch=is_mobile,
        service_workers='block',
    )
    try:
        page = ctx.new_page()
        goto_state(page, base, state)
        shot = os.path.join(shots_dir, f'{viewport["width"]}-{state["id"]}.png')
        page.screenshot(path=shot)
        entry = {'screenshot': os.path.relpath(shot, os.path.dirname(shots_dir))}
        if measure:
            entry.update(page.evaluate(JS_MEASURE, {
                'targetSelectors': state['targets'],
                'groupSelector': state['group'],
            }))
        return entry
    finally:
        try:
            ctx.close()
        except Exception:
            pass


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dist', default='dist')
    ap.add_argument('--out', default='docs/review/w7/G4F/after')
    ap.add_argument('--label', default='after')
    ap.add_argument('--no-1440', action='store_true')
    args = ap.parse_args()
    dist = os.path.abspath(args.dist)
    out_dir = os.path.abspath(args.out)
    shots_dir = os.path.join(out_dir, 'screenshots')
    os.makedirs(shots_dir, exist_ok=True)
    if not os.path.exists(os.path.join(dist, 'index.html')):
        raise SystemExit(f'缺少 {dist}/index.html')

    srv, base = start_server(dist)
    result = {
        'label': args.label,
        'generatedAt': datetime.now(timezone.utc).isoformat(),
        'dist': dist,
        'thresholdPx': THRESHOLD,
        'viewport390': '390x844',
        'states': {},
    }
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(
                executable_path=CHROME, headless=True,
                args=['--no-sandbox', '--disable-gpu', '--enable-unsafe-swiftshader', '--mute-audio'],
            )
            try:
                for state in STATES:
                    entry = capture(
                        browser, base, shots_dir,
                        {'width': 390, 'height': 844}, True, state, True,
                    )
                    if not args.no_1440:
                        entry['shot1440'] = capture(
                            browser, base, shots_dir,
                            {'width': 1440, 'height': 900}, False, state, False,
                        )['screenshot']
                    result['states'][state['id']] = entry
            finally:
                try:
                    browser.close()
                except Exception:
                    pass
    finally:
        try:
            srv.shutdown()
            srv.server_close()
        except Exception:
            pass

    totals = {'targets': 0, 'pass44': 0, 'fail44': 0, 'probeAllOk': 0, 'probeFail': 0, 'overlapPairs': 0}
    small = []
    for sid, st in result['states'].items():
        for t in st.get('targets', []):
            totals['targets'] += 1
            if t['pass44']:
                totals['pass44'] += 1
            else:
                totals['fail44'] += 1
                small.append({
                    'state': sid,
                    'selector': t['selector'],
                    'desc': t['desc'],
                    'rect': t['rect'],
                })
            if t['allProbeHit']:
                totals['probeAllOk'] += 1
            else:
                totals['probeFail'] += 1
        totals['overlapPairs'] += len(st.get('overlaps', []))
    result['summary'] = totals
    result['smallTargets'] = small

    out_json = os.path.join(out_dir, 'g4f-measure.json')
    with open(out_json, 'w', encoding='utf-8') as f:
        json.dump(result, f, ensure_ascii=False, indent=2)
    print(f'{args.label}: targets={totals["targets"]} pass44={totals["pass44"]} fail44={totals["fail44"]} '
          f'probeAllOk={totals["probeAllOk"]} probeFail={totals["probeFail"]} overlapPairs={totals["overlapPairs"]}')
    for s in small:
        print(f'  SMALL [{s["state"]}] {s["selector"]} {s["desc"].get("text")} {s["rect"]["w"]}x{s["rect"]["h"]}')
    print(f'written: {out_json}')


if __name__ == '__main__':
    main()
