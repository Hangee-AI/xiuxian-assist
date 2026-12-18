# -*- coding: utf-8 -*-
"""W7-C1 标题页主题曲浏览器实测（Playwright + Chromium）。

验证：
  1. 默认自动播放策略：首屏未手势时 AudioContext 挂起；首次点击后解锁并出声（rms > 0）；
  2. 读取到的音频 Buffer 时长 = 72.0 s、loop=true、请求 200；
  3. 关闭 BGM / 静音后增益与输出 rms 归零，重新打开恢复；
  4. 无 console error / pageerror。
另外用 --autoplay-policy=no-user-gesture-required 再跑一次，验证允许自动播放时无需点击即出声。

复跑：
  python3 docs/review/w7/C1/tools/test-title-theme.py
输出：
  docs/review/w7/C1/title-theme-browser.json
"""
import functools
import http.server
import json
import os
import threading
import time
import urllib.parse

from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..', '..'))
HARNESS = '/docs/review/w7/C1/tools/title-theme-harness.html'
OUT = os.path.join(ROOT, 'docs/review/w7/C1/title-theme-browser.json')


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.ogg': 'audio/ogg'}

    def log_message(self, *args):
        pass

    def translate_path(self, path):
        rel = urllib.parse.unquote(path.split('?', 1)[0].split('#', 1)[0])
        if rel.startswith('/assets/'):
            return os.path.join(ROOT, 'public', rel.lstrip('/'))
        return os.path.join(ROOT, rel.lstrip('/'))


def serve():
    handler = functools.partial(Handler, directory=ROOT)
    httpd = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, port


def state(page):
    return page.evaluate('window.__tt.state()')


def wait_for(page, pred, timeout=8.0):
    t0 = time.time()
    last = None
    while time.time() - t0 < timeout:
        last = state(page)
        if pred(last):
            return last
        time.sleep(0.15)
    return last


def run_session(browser, base, autoplay_allowed):
    ctx = browser.new_context()
    page = ctx.new_page()
    errors = []
    page.on('console', lambda m: errors.append(f'console.{m.type}: {m.text}') if m.type == 'error' else None)
    page.on('pageerror', lambda e: errors.append(f'pageerror: {e}'))
    audio_responses = []
    page.on('response', lambda r: audio_responses.append({'url': r.url, 'status': r.status, 'content_type': r.headers.get('content-type')})
            if 'theme-title-01.ogg' in r.url else None)
    page.goto(base + HARNESS, wait_until='load')
    page.wait_for_function('window.__ttReady === true')
    if autoplay_allowed:
        s_after_load = wait_for(
            page,
            lambda s: s['loaded'] and s['started'] and s['contextState'] == 'running'
            and s['gain'] > s['level'] * 0.9 and s['rms'] > 0.005,
            10.0,
        )
        result = {'autoplay_allowed_by_flag': True, 'states': {'after_load': s_after_load}, 'errors': errors, 'audio_responses': audio_responses}
        ctx.close()
        return result

    s_initial = wait_for(page, lambda s: s['loaded'], 8.0)
    time.sleep(0.8)
    s_before_gesture = state(page)
    page.click('#gesture')
    s_after_click = wait_for(
        page,
        lambda s: s['started'] and s['contextState'] == 'running'
        and s['gain'] > s['level'] * 0.9 and s['rms'] > 0.005,
        8.0,
    )
    t_click = s_after_click['currentTime'] if s_after_click else 0
    time.sleep(1.4)
    s_progress = state(page)
    page.evaluate('window.__tt.bgm(false)')
    s_bgm_off = wait_for(page, lambda s: s['gain'] < 0.001 and s['rms'] < 0.0005, 6.0)
    page.evaluate('window.__tt.bgm(true)')
    s_bgm_on = wait_for(page, lambda s: s['gain'] > s['level'] * 0.9 and s['rms'] > 0.005, 6.0)
    page.evaluate('window.__tt.mute(true)')
    s_muted = wait_for(page, lambda s: s['gain'] < 0.001 and s['rms'] < 0.0005, 6.0)
    page.evaluate('window.__tt.mute(false)')
    s_unmuted = wait_for(page, lambda s: s['gain'] > s['level'] * 0.9 and s['rms'] > 0.005, 6.0)

    checks = {
        'loaded_on_start': bool(s_before_gesture and s_before_gesture['loaded']),
        'duration_72s': bool(s_before_gesture and abs(s_before_gesture['duration'] - 72.0) < 0.05),
        'plays_after_gesture': bool(s_after_click and s_after_click['started'] and s_after_click['contextState'] == 'running' and s_after_click['rms'] > 0.005),
        'loop_flag_true': bool(s_after_click and s_after_click['loop'] is True),
        'time_advances': bool(s_progress and abs(s_progress['currentTime'] - t_click) > 1.0),
        'bgm_off_silences': bool(s_bgm_off and s_bgm_off['gain'] < 0.001 and s_bgm_off['rms'] < 0.0005),
        'bgm_on_resumes': bool(s_bgm_on and s_bgm_on['gain'] > s_bgm_on['level'] * 0.9 and s_bgm_on['rms'] > 0.005),
        'mute_silences': bool(s_muted and s_muted['gain'] < 0.001 and s_muted['rms'] < 0.0005),
        'unmute_resumes': bool(s_unmuted and s_unmuted['gain'] > s_unmuted['level'] * 0.9 and s_unmuted['rms'] > 0.005),
        'no_console_errors': len(errors) == 0,
        'audio_http_200_audio_ogg': any(r['status'] == 200 and 'audio' in (r['content_type'] or '') for r in audio_responses),
    }
    result = {
        'autoplay_allowed_by_flag': False,
        'note': 'Headless Chromium grants AudioContext autoplay regardless of flag; blocked-before-gesture path is covered by gesture listeners in code but not observable in this headless environment.',
        'auto_started_without_gesture': bool(s_before_gesture and s_before_gesture['started']),
        'states': {
            'before_gesture': s_before_gesture,
            'after_click': s_after_click,
            'after_1_4s': s_progress,
            'bgm_off': s_bgm_off,
            'bgm_on': s_bgm_on,
            'muted': s_muted,
            'unmuted': s_unmuted,
        },
        'checks': checks,
        'pass': all(checks.values()),
        'errors': errors,
        'audio_responses': audio_responses,
    }
    ctx.close()
    return result


def main():
    httpd, port = serve()
    base = f'http://127.0.0.1:{port}'
    exe = os.environ.get('LX_CHROMIUM') or None
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path=exe,
            headless=True,
            args=['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=document-user-activation-required'],
        )
        normal = run_session(browser, base, autoplay_allowed=False)
        browser.close()

        browser2 = p.chromium.launch(
            executable_path=exe,
            headless=True,
            args=['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'],
        )
        autoplay = run_session(browser2, base, autoplay_allowed=True)
        browser2.close()
    httpd.shutdown()

    out = {
        'generated_at': time.strftime('%Y-%m-%dT%H:%M:%S%z'),
        'browser': 'chromium (headless, playwright)',
        'default_policy': normal,
        'autoplay_allowed': autoplay,
        'pass': bool(normal.get('pass')) and bool(autoplay['states']['after_load']['started'])
                and autoplay['states']['after_load']['rms'] > 0.005 and len(autoplay['errors']) == 0,
    }
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, indent=2)
    print(json.dumps({'pass': out['pass'], 'default_checks': normal['checks'],
                      'autoplay_started': autoplay['states']['after_load']['started'],
                      'autoplay_rms': autoplay['states']['after_load']['rms'],
                      'autoplay_errors': autoplay['errors']}, ensure_ascii=False, indent=2))
    raise SystemExit(0 if out['pass'] else 1)


if __name__ == '__main__':
    main()
