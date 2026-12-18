#!/usr/bin/env python3
"""W7-D5 破境试炼演出 · 证据采集（真实 Chromium 点击 + 截图 + 录屏 + 时长度量）

用法（需先构建 dist/scenes.html + dist/scenes.js + dist/assets）：
    python3 docs/review/w7/D5/capture.py

产出：
    docs/review/w7/D5/shots/*.png
    docs/review/w7/D5/videos/1440-breaking.mp4 / 390-breaking.mp4
    docs/review/w7/D5/browser-evidence.json
"""
import os
import sys
import json
import time
import shutil
import threading
import functools
import http.server
import socketserver
import subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
DIST = ROOT / 'dist'
SHOTS = HERE / 'shots'
VIDEOS = HERE / 'videos'
SHOTS.mkdir(parents=True, exist_ok=True)
VIDEOS.mkdir(parents=True, exist_ok=True)

PORT = 4183
BASE = f'http://127.0.0.1:{PORT}'
CHROME = '/opt/google/chrome/chrome'

SEGMENTS = [
    {'realm': 0, 'id': 'zhuji', 'name': '练气→筑基', 'year': 30, 'span': 80, 'shot_at': 3.15},
    {'realm': 1, 'id': 'jindan', 'name': '筑基→金丹', 'year': 45, 'span': 200, 'shot_at': 3.40},
    {'realm': 2, 'id': 'yuanying', 'name': '金丹→元婴', 'year': 60, 'span': 320, 'shot_at': 3.60},
    {'realm': 3, 'id': 'huashen', 'name': '元婴→化神', 'year': 80, 'span': 440, 'shot_at': 3.70},
]


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


class ReuseServer(socketserver.TCPServer):
    allow_reuse_address = True


httpd = ReuseServer(('127.0.0.1', PORT), functools.partial(QuietHandler, directory=str(DIST)))
threading.Thread(target=httpd.serve_forever, daemon=True).start()


def hide_onboarding(page):
    page.evaluate("""() => {
      for (const id of ['fate-pick', 'first-run', 'first-run-next', 'act-card']) {
        const el = document.getElementById(id);
        if (el) { el.classList.remove('on'); el.hidden = true; el.style.display = 'none'; }
      }
    }""")


def setup_state(page, realm, year, span):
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


def install_measure(page, mode):
    page.evaluate("""(mode) => {
      window.__bc = { start: null, end: null };
      const obs = new MutationObserver(() => {
        const el = document.getElementById('break-cine');
        if (el && window.__bc.start === null) window.__bc.start = performance.now();
        if (el && el.style.pointerEvents === 'none' && window.__bc.end === null) window.__bc.end = performance.now();
      });
      obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class'] });
      window.__bcObs = obs;
      const orig = Math.random;
      Math.random = mode === 'fail' ? () => 0.99 : () => 0.01;
      window.__bcOrigRandom = orig;
    }""", mode)


def read_overlay(page):
    return page.evaluate("""() => {
      const el = document.getElementById('break-cine');
      if (!el) return null;
      const cs = (sel) => {
        const e = el.querySelector(sel);
        if (!e) return null;
        const s = getComputedStyle(e);
        const r = e.getBoundingClientRect();
        return {
          text: (e.innerText || '').replace(/\\s+/g, ' ').trim(),
          opacity: +Number(s.opacity).toFixed(3),
          display: s.display,
          visibility: s.visibility,
          rect: [Math.round(r.width), Math.round(r.height)],
          animation: s.animationName,
        };
      };
      return {
        cls: el.className,
        realm: el.dataset.realm,
        motif: el.dataset.motif,
        mode: el.dataset.mode,
        flash: el.dataset.flash,
        reduced: el.dataset.reduced,
        low: el.dataset.low,
        blockMsAttr: +el.dataset.blockMs,
        pose: el.querySelector('.bc-figure')?.dataset.pose || null,
        omen: cs('.bc-omen-label'),
        title: cs('.bc-rank'),
        line: cs('.bc-line'),
        gains: cs('.bc-gains'),
        inscription: cs('.bc-inscription'),
        seal: cs('.bc-seal'),
        flashEl: cs('.bc-flash'),
        skip: cs('.bc-skip'),
        figure: cs('.bc-figure'),
        scrollW: document.documentElement.scrollWidth,
        innerW: innerWidth,
        innerH: innerHeight,
      };
    }""")


def dismiss_result(page):
    page.evaluate("""() => {
      const b = document.getElementById('bt-clear');
      if (b) b.click();
    }""")
    page.wait_for_timeout(140)
    page.evaluate("window.__scene && window.__scene.close && window.__scene.close()")
    page.wait_for_timeout(140)


def new_page(browser, width, height, settings, video_dir=None):
    ctx_kwargs = {
        'viewport': {'width': width, 'height': height},
        'device_scale_factor': 1,
        'is_mobile': width <= 500,
        'has_touch': width <= 500,
    }
    if video_dir:
        ctx_kwargs['record_video_dir'] = str(video_dir)
        ctx_kwargs['record_video_size'] = {'width': width, 'height': height}
    ctx = browser.new_context(**ctx_kwargs)
    ctx.add_init_script(
        "try { localStorage.setItem('lingxu.settings.v1', JSON.stringify("
        + json.dumps(settings)
        + ")); } catch (e) {}"
    )
    page = ctx.new_page()
    errors = {'page': [], 'console': []}
    page.on('pageerror', lambda e: errors['page'].append(str(e)))
    page.on('console', lambda m: errors['console'].append(m.text)
            if m.type == 'error' and 'Failed to load resource' not in m.text else None)
    page.goto(BASE + '/scenes.html', wait_until='domcontentloaded')
    page.wait_for_function('!!window.__scene', timeout=15000)
    page.wait_for_timeout(1500)
    hide_onboarding(page)
    return ctx, page, errors


def run_scenario(browser, width, height, name, segment, ok=True, mode='steady',
                 settings=None, skip=False, shot_at=None, panel_shot=False):
    settings = settings or {'reduceMotion': False, 'quality': 'high', 'flash': True}
    ctx, page, errors = new_page(browser, width, height, settings)
    try:
        setup_state(page, segment['realm'], segment['year'], segment['span'])
        page.evaluate("window.__scene.open('breakthrough')")
        page.wait_for_timeout(350)
        if panel_shot:
            page.screenshot(path=str(SHOTS / f'{width}-break-panel.png'))
        install_measure(page, 'success' if ok else 'fail')
        page.click(f'[data-break-mode="{mode}"]')
        page.wait_for_selector('#break-cine.on', timeout=3000)
        if skip:
            page.wait_for_timeout(180)
            page.click('#break-cine .bc-skip')
        else:
            page.wait_for_timeout(int((shot_at if shot_at is not None else segment['shot_at']) * 1000))
            info = read_overlay(page)
            page.screenshot(path=str(SHOTS / f'{width}-{name}.png'))
        page.wait_for_function('window.__bc && window.__bc.end !== null', timeout=8000)
        page.wait_for_function('!document.getElementById("break-cine")', timeout=3000)
        block = page.evaluate('window.__bc')
        block_ms = round(block['end'] - block['start'], 1) if block['start'] is not None and block['end'] is not None else None
        if skip:
            info = {'skipped': True, 'blockMs': block_ms}
        else:
            info = info or {}
            info['blockMs'] = block_ms
        result = {
            'viewport': [width, height],
            'scenario': name,
            'realm': segment['id'],
            'realmName': segment['name'],
            'ok': ok,
            'mode': mode,
            'settings': settings,
            'skipped': skip,
            'measuredBlockMs': block_ms,
            'withinCap': block_ms is not None and block_ms <= 5000,
            'overlay': info,
            'pageErrors': errors['page'],
            'consoleErrors': errors['console'],
        }
        return result
    finally:
        ctx.close()


def record_viewport(browser, width, height, scenarios, filename):
    settings = {'reduceMotion': False, 'quality': 'high', 'flash': True}
    raw_dir = VIDEOS / f'_raw_{width}'
    if raw_dir.exists():
        shutil.rmtree(raw_dir)
    raw_dir.mkdir(parents=True, exist_ok=True)
    ctx, page, errors = new_page(browser, width, height, settings, video_dir=raw_dir)
    measured = []
    try:
        for idx, sc in enumerate(scenarios):
            if idx > 0:
                page.evaluate("localStorage.removeItem('lingxu.save.v1')")
                page.reload(wait_until='domcontentloaded')
                page.wait_for_function('!!window.__scene', timeout=15000)
                page.wait_for_timeout(1500)
                hide_onboarding(page)
            seg = SEGMENTS[sc['realm']]
            setup_state(page, seg['realm'], seg['year'], seg['span'])
            page.evaluate("window.__scene.open('breakthrough')")
            page.wait_for_timeout(420)
            install_measure(page, 'success' if sc.get('ok', True) else 'fail')
            page.click(f'[data-break-mode="{sc.get("mode", "steady")}"]')
            page.wait_for_selector('#break-cine.on', timeout=3000)
            if sc.get('skip'):
                page.wait_for_timeout(180)
                page.click('#break-cine .bc-skip')
            else:
                page.wait_for_timeout(3200 if sc.get('ok', True) else 3500)
            page.wait_for_function('window.__bc && window.__bc.end !== null', timeout=8000)
            page.wait_for_function('!document.getElementById("break-cine")', timeout=3000)
            b = page.evaluate('window.__bc')
            measured.append({
                'index': idx,
                'realm': seg['id'],
                'ok': sc.get('ok', True),
                'mode': sc.get('mode', 'steady'),
                'blockMs': round(b['end'] - b['start'], 1),
            })
            page.wait_for_timeout(300)
        page.wait_for_timeout(400)
        video = page.video
    finally:
        ctx.close()
    raw_path = Path(video.path())
    webm = VIDEOS / f'{filename}.webm'
    mp4 = VIDEOS / f'{filename}.mp4'
    shutil.copyfile(raw_path, webm)
    shutil.rmtree(raw_dir, ignore_errors=True)
    ff = shutil.which('ffmpeg')
    if ff:
        r = subprocess.run(
            [ff, '-y', '-i', str(webm), '-c:v', 'libx264', '-pix_fmt', 'yuv420p',
             '-preset', 'veryfast', '-crf', '28', '-movflags', '+faststart', str(mp4)],
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
        if r.returncode != 0:
            print('ffmpeg failed for', filename)
    return {
        'viewport': [width, height],
        'file': f'videos/{filename}.mp4' if mp4.exists() else f'videos/{filename}.webm',
        'scenarios': measured,
        'pageErrors': errors['page'],
        'consoleErrors': errors['console'],
    }


def capture_settings(browser, width, height):
    settings = {'reduceMotion': False, 'quality': 'high', 'flash': True}
    ctx, page, errors = new_page(browser, width, height, settings)
    try:
        page.evaluate("window.__scene.open('archive')")
        page.wait_for_timeout(300)
        page.click('[data-atab="settings"]')
        page.wait_for_timeout(350)
        row = page.locator('.craft-row', has=page.locator('b', has_text='破境闪白'))
        row.scroll_into_view_if_needed()
        page.wait_for_timeout(150)
        page.screenshot(path=str(SHOTS / f'{width}-settings-flash.png'))
        before = row.locator('button').inner_text().strip()
        row.locator('button').click()
        page.wait_for_timeout(150)
        off_value = page.evaluate("JSON.parse(localStorage.getItem('lingxu.settings.v1') || '{}').flash")
        after = row.locator('button').inner_text().strip()
        row.locator('button').click()
        page.wait_for_timeout(150)
        on_value = page.evaluate("JSON.parse(localStorage.getItem('lingxu.settings.v1') || '{}').flash")
        return {
            'viewport': [width, height],
            'buttonBefore': before,
            'buttonAfterOff': after,
            'storedAfterOff': off_value,
            'storedAfterOn': on_value,
            'pageErrors': errors['page'],
        }
    finally:
        ctx.close()


def main():
    results = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=True, executable_path=CHROME, args=['--no-sandbox'])
        try:
            # 1) 1440：面板 + 四境成功 + 强行失败 + reduceMotion + 低画质 + 闪白关 + 跳过
            for seg in SEGMENTS:
                results.append(run_scenario(
                    browser, 1440, 900, f'{seg["realm"] + 1}-{seg["id"]}-success', seg,
                    ok=True, panel_shot=(seg['realm'] == 0), shot_at=seg['shot_at'],
                ))
            results.append(run_scenario(
                browser, 1440, 900, 'fail-force-yuanying', SEGMENTS[2],
                ok=False, mode='force', shot_at=3.55,
            ))
            results.append(run_scenario(
                browser, 1440, 900, 'reduced-zhuji', SEGMENTS[0],
                ok=True, settings={'reduceMotion': True, 'quality': 'high', 'flash': True}, shot_at=1.2,
            ))
            results.append(run_scenario(
                browser, 1440, 900, 'low-zhuji', SEGMENTS[0],
                ok=True, settings={'reduceMotion': False, 'quality': 'low', 'flash': True}, shot_at=1.2,
            ))
            results.append(run_scenario(
                browser, 1440, 900, 'flashoff-zhuji', SEGMENTS[0],
                ok=True, settings={'reduceMotion': False, 'quality': 'high', 'flash': False}, shot_at=3.15,
            ))
            results.append(run_scenario(
                browser, 1440, 900, 'skip-zhuji', SEGMENTS[0], ok=True, skip=True,
            ))

            # 2) 390：面板 + 四境成功 + 强行失败 + reduceMotion + 低画质 + 闪白关 + 跳过
            for seg in SEGMENTS:
                results.append(run_scenario(
                    browser, 390, 844, f'{seg["realm"] + 1}-{seg["id"]}-success', seg,
                    ok=True, panel_shot=(seg['realm'] == 0), shot_at=seg['shot_at'],
                ))
            results.append(run_scenario(
                browser, 390, 844, 'fail-force-yuanying', SEGMENTS[2],
                ok=False, mode='force', shot_at=3.55,
            ))
            results.append(run_scenario(
                browser, 390, 844, 'reduced-zhuji', SEGMENTS[0],
                ok=True, settings={'reduceMotion': True, 'quality': 'high', 'flash': True}, shot_at=1.2,
            ))
            results.append(run_scenario(
                browser, 390, 844, 'low-zhuji', SEGMENTS[0],
                ok=True, settings={'reduceMotion': False, 'quality': 'low', 'flash': True}, shot_at=1.2,
            ))
            results.append(run_scenario(
                browser, 390, 844, 'flashoff-zhuji', SEGMENTS[0],
                ok=True, settings={'reduceMotion': False, 'quality': 'high', 'flash': False}, shot_at=3.15,
            ))
            results.append(run_scenario(
                browser, 390, 844, 'skip-zhuji', SEGMENTS[0], ok=True, skip=True,
            ))

            # 3) 设置面板：破境闪白开关（1440 / 390）
            settings_evidence = [
                capture_settings(browser, 1440, 900),
                capture_settings(browser, 390, 844),
            ]

            # 4) 录屏：1440 四境 + 强行失败；390 两境 + 强行失败 + 跳过
            v1440 = record_viewport(browser, 1440, 900, [
                {'realm': 0}, {'realm': 1}, {'realm': 2}, {'realm': 3},
                {'realm': 2, 'ok': False, 'mode': 'force'},
            ], '1440-breaking')
            v390 = record_viewport(browser, 390, 844, [
                {'realm': 0}, {'realm': 3},
                {'realm': 2, 'ok': False, 'mode': 'force'},
                {'realm': 0, 'skip': True},
            ], '390-breaking')
        finally:
            browser.close()

    summary = {
        'generatedAt': time.strftime('%Y-%m-%d %H:%M:%S'),
        'base': BASE,
        'maxAllowedBlockMs': 5000,
        'scenarios': results,
        'settingsFlashToggle': settings_evidence,
        'videos': [v1440, v390],
        'assertions': {
            'allWithinCap': all(r['withinCap'] for r in results),
            'allNoPageErrors': all(not r['pageErrors'] for r in results),
            'allNoHorizontalOverflow': all(
                (r['overlay'].get('scrollW', 0) <= r['overlay'].get('innerW', 1))
                for r in results if isinstance(r.get('overlay'), dict) and r['overlay'].get('innerW')
            ),
            'reducedRestrained': all(
                'restrained' in r['overlay'].get('cls', '') and r['overlay'].get('flash') == 'off'
                for r in results if r['scenario'].startswith('reduced-')
            ),
            'lowRestrained': all(
                'restrained' in r['overlay'].get('cls', '') and r['overlay'].get('flash') == 'off'
                for r in results if r['scenario'].startswith('low-')
            ),
            'flashOffNoFlash': all(
                r['overlay'].get('flash') == 'off' and r['overlay'].get('flashEl', {}).get('display') == 'none'
                for r in results if r['scenario'].startswith('flashoff-')
            ),
            'flashToggleWorks': all(
                s['buttonBefore'] == '开' and s['storedAfterOff'] is False and s['storedAfterOn'] is True
                for s in settings_evidence
            ),
        },
    }
    (HERE / 'browser-evidence.json').write_text(
        json.dumps(summary, ensure_ascii=False, indent=2), encoding='utf-8'
    )
    print(json.dumps({
        'scenarios': len(results),
        'assertions': summary['assertions'],
        'maxMeasuredBlockMs': max((r['measuredBlockMs'] or 0) for r in results),
        'minMeasuredBlockMs': min((r['measuredBlockMs'] or 99999) for r in results),
        'videos': [v1440['file'], v390['file']],
    }, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
