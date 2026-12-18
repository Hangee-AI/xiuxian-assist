#!/usr/bin/env python3
"""W7-J00 · 浏览器功能回归（390 / 1440）：机位进/出、三机位切换、环境还原、键盘交还操控、落点回山、不溢出。
运行：python3 deliver/W7-J00/test_functional_browser.py --out docs/review/w7/J00/logs/browser-functional.json
"""
import argparse
import functools
import http.server
import json
import socketserver
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

CHROME = '/opt/google/chrome/chrome'


class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


class S(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True


def run_one(browser, base, w, h, mobile):
    ctx = browser.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, is_mobile=mobile, has_touch=mobile)
    page = ctx.new_page()
    errs = []
    page.on('pageerror', lambda e: errs.append('PAGE:' + str(e)))
    page.on('console', lambda m: errs.append('CON:' + m.text) if m.type == 'error' and 'Failed to load resource' not in m.text else None)
    try:
        page.goto(base + '/yujian.html?nointro=1', wait_until='domcontentloaded', timeout=60000)
        page.wait_for_function('window.__yujian && window.__yujian.ready', timeout=90000)
        page.wait_for_function("document.getElementById('loading').classList.contains('done')", timeout=30000)
        page.wait_for_timeout(750)
        page.evaluate("window.__yujian._renderer.render = () => {}")
        res = {}
        res['base'] = page.evaluate("""() => { const d = window.__yujian; return {
          shot: d.state.shot, fog: [d._scene.fog.color.getHexString(), +d._scene.fog.density.toFixed(4)],
          exp: +d._renderer.toneMappingExposure.toFixed(3), hud: getComputedStyle(document.getElementById('top')).display,
          btnShot: !!document.getElementById('btn-shot'), scrollW: document.documentElement.scrollWidth, innerW: innerWidth }; }""")
        page.click('#btn-shot')
        page.wait_for_timeout(800)
        res['ui_gate'] = page.evaluate("""() => { const d = window.__yujian; return {
          shot: d.state.shot, body: document.body.className, shotUi: getComputedStyle(document.getElementById('shot-ui')).display,
          cap: document.getElementById('shot-title').textContent,
          fog: [d._scene.fog.color.getHexString(), +d._scene.fog.density.toFixed(4)],
          exp: +d._renderer.toneMappingExposure.toFixed(3), fov: +d._scene.children.find(o => o.isCamera).fov.toFixed(1),
          scrollW: document.documentElement.scrollWidth, innerW: innerWidth,
          active: [...document.querySelectorAll('#shot-ui [data-shot].on')].map(b => b.dataset.shot) }; }""")
        page.click('[data-shot="sword"]')
        page.wait_for_timeout(800)
        res['ui_sword'] = page.evaluate("""() => { const d = window.__yujian; return {
          shot: d.state.shot, cap: document.getElementById('shot-title').textContent,
          fog: [d._scene.fog.color.getHexString(), +d._scene.fog.density.toFixed(4)],
          exp: +d._renderer.toneMappingExposure.toFixed(3),
          pos: d._scene.children.find(o => o.isCamera).position.toArray().map(v => +v.toFixed(2)),
          fov: +d._scene.children.find(o => o.isCamera).fov.toFixed(1),
          active: [...document.querySelectorAll('#shot-ui [data-shot].on')].map(b => b.dataset.shot) }; }""")
        page.click('[data-shot="backhill"]')
        page.wait_for_timeout(800)
        res['ui_backhill'] = page.evaluate("""() => { const d = window.__yujian; return {
          shot: d.state.shot, cap: document.getElementById('shot-title').textContent,
          fog: [d._scene.fog.color.getHexString(), +d._scene.fog.density.toFixed(4)],
          exp: +d._renderer.toneMappingExposure.toFixed(3),
          active: [...document.querySelectorAll('#shot-ui [data-shot].on')].map(b => b.dataset.shot) }; }""")
        page.click('#btn-shot-exit')
        page.wait_for_timeout(750)
        res['exited'] = page.evaluate("""() => { const d = window.__yujian; return {
          shot: d.state.shot, body: document.body.className, top: getComputedStyle(document.getElementById('top')).display,
          fog: [d._scene.fog.color.getHexString(), +d._scene.fog.density.toFixed(4)],
          exp: +d._renderer.toneMappingExposure.toFixed(3), fov: +d._scene.children.find(o => o.isCamera).fov.toFixed(1) }; }""")
        page.keyboard.press('KeyP')
        page.wait_for_timeout(700)
        res['p_enter'] = page.evaluate("window.__yujian.state.shot")
        page.keyboard.press('ArrowRight')
        page.wait_for_timeout(700)
        res['arrow_next'] = page.evaluate("window.__yujian.state.shot")
        page.keyboard.press('Escape')
        page.wait_for_timeout(700)
        res['esc_exit'] = page.evaluate("({shot: window.__yujian.state.shot, fov: +window.__yujian._scene.children.find(o => o.isCamera).fov.toFixed(1)})")
        page.keyboard.press('KeyP')
        page.wait_for_timeout(500)
        page.keyboard.down('KeyW')
        page.wait_for_timeout(160)
        res['w_exit'] = page.evaluate("window.__yujian.state.shot")
        page.keyboard.up('KeyW')
        res['w_move'] = page.evaluate("window.__yujian.sim(0.6)")
        page.evaluate("window.__yujian.teleport('backhill'); window.__yujian.landNow(); window.__yujian.sim(1.5)")
        res['landing'] = page.evaluate("""() => ({ cgPhase: window.__yujian.state.cgPhase, shot: window.__yujian.state.shot,
          links: [!!document.getElementById('cg-return'), !!document.getElementById('cg-shijing')],
          saveKeys: Object.keys(localStorage), zone: window.__yujian.state.zone })""")
        res['errors'] = errs[:5]
        return res
    finally:
        ctx.close()


def run_auto(browser, base):
    ctx = browser.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, is_mobile=True, has_touch=True)
    page = ctx.new_page()
    try:
        page.goto(base + '/yujian.html', wait_until='domcontentloaded', timeout=60000)
        page.wait_for_function('window.__yujian && window.__yujian.ready', timeout=90000)
        page.wait_for_function("document.getElementById('loading').classList.contains('done')", timeout=30000)
        page.evaluate("window.__yujian._renderer.render = () => {}")
        page.wait_for_timeout(800)
        r1 = page.evaluate("({shot: window.__yujian.state.shot, auto: window.__yujian.state.shotAuto, body: document.body.className})")
        page.wait_for_timeout(2600)
        r2 = page.evaluate("({shot: window.__yujian.state.shot, auto: window.__yujian.state.shotAuto, top: getComputedStyle(document.getElementById('top')).display})")
        return {'intro': r1, 'after2_6s': r2}
    finally:
        ctx.close()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', default=str(Path(__file__).resolve().parents[2]))
    ap.add_argument('--out', required=True)
    args = ap.parse_args()
    root = Path(args.root).resolve()
    httpd = S(('127.0.0.1', 0), functools.partial(H, directory=str(root)))
    port = httpd.server_address[1]
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{port}'
    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    report = {}
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(
                executable_path=CHROME, headless=True,
                args=['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader', '--no-sandbox', '--disable-dev-shm-usage'])
            report['390'] = run_one(browser, base, 390, 844, True)
            report['1440'] = run_one(browser, base, 1440, 900, False)
            report['auto_intro'] = run_auto(browser, base)
            browser.close()
    finally:
        httpd.shutdown()
    out.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
    print(json.dumps({k: (v if k == 'auto_intro' else {'errors': v.get('errors'), 'exited': v.get('exited'), 'landing': v.get('landing')}) for k, v in report.items()}, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    main()
