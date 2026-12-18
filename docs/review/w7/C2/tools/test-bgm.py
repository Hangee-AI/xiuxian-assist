# -*- coding: utf-8 -*-
"""W7-C2 四首场景 BGM 浏览器实测（Playwright + Chromium）。

验证：
  1. 四首曲目按场景切换依次加载/循环/出声（loop=true、loopStart/loopEnd 与实测接缝一致、时长正确）；
  2. 交叉淡入淡出：切场景后旧曲淡出、新曲出声、无叠音轨；
  3. BGM 开关 / 静音：增益与输出 rms 归零，恢复后重新出声；
  4. 移动端（390×844 触屏）首次交互解锁后播；
  5. 无 console error / pageerror，音频请求均 200 audio/*。

复跑：
  python3 docs/review/w7/C2/tools/test-bgm.py
输出：
  docs/review/w7/C2/bgm-browser.json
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
HARNESS = '/docs/review/w7/C2/tools/bgm-harness.html'
OUT = os.path.join(ROOT, 'docs/review/w7/C2/bgm-browser.json')

EXPECT = {
    'gate': {'dur': 96.0, 'fileDur': 100.0, 'loopStart': 2.195057, 'loopEnd': 98.195057},
    'main': {'dur': 104.0, 'fileDur': 108.0, 'loopStart': 2.211995, 'loopEnd': 106.211995},
    'backhill': {'dur': 100.0, 'fileDur': 104.0, 'loopStart': 2.332177, 'loopEnd': 102.332177},
    'tribulation': {'dur': 112.0, 'fileDur': 116.0, 'loopStart': 2.052041, 'loopEnd': 114.052041},
}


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
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, port


def state(page):
    return page.evaluate('window.__bgm.state()')


def wait_for(page, pred, timeout=12.0):
    t0 = time.time()
    last = None
    while time.time() - t0 < timeout:
        last = state(page)
        if pred(last):
            return last
        time.sleep(0.15)
    return last


def new_session(browser, base, mobile=False):
    ctx = browser.new_context(
        viewport={'width': 390, 'height': 844} if mobile else {'width': 1440, 'height': 900},
        has_touch=bool(mobile),
        is_mobile=bool(mobile),
    )
    page = ctx.new_page()
    errors = []
    page.on('console', lambda m: errors.append(f'console.{m.type}: {m.text}') if m.type == 'error' else None)
    page.on('pageerror', lambda e: errors.append(f'pageerror: {e}'))
    responses = []
    page.on('response', lambda r: responses.append({
        'url': r.url, 'status': r.status,
        'content_type': r.headers.get('content-type'),
    }) if '/assets/voice/bgm/' in r.url else None)
    page.goto(base + HARNESS, wait_until='load')
    page.wait_for_function('window.__bgmReady === true')
    return ctx, page, errors, responses


def test_desktop(browser, base):
    ctx, page, errors, responses = new_session(browser, base, mobile=False)
    out = {'tracks': {}, 'errors': errors, 'audio_responses': responses}
    page.evaluate("window.__bgm.start({ scene: 'gate' })")
    page.click('#gesture')
    s = wait_for(page, lambda x: x['track'] == 'gate' and x['running'] and x['rms'] > 0.002 and x['contextState'] == 'running', 12.0)
    out['initial'] = s
    track_results = {}
    checks = {}
    for i, tid in enumerate(['gate', 'main', 'backhill', 'tribulation']):
        if i > 0:
            page.evaluate(f"window.__bgm.setScene('{tid}')")
        exp = EXPECT[tid]
        s = wait_for(
            page,
            lambda x, t=tid, e=exp: x['track'] == t and x['running'] and x['loaded'] and x['rms'] > 0.002
            and abs((x['loopEnd'] - x['loopStart']) - e['dur']) < 0.01,
            14.0,
        )
        t_pos = s['currentTime'] if s else 0
        time.sleep(1.2)
        s2 = state(page)
        track_results[tid] = {'state': s2, 'advanced_s': round(s2['currentTime'] - t_pos, 3)}
        e = EXPECT[tid]
        checks[f'{tid}_loaded_duration'] = bool(s and abs(s['duration'] - e['fileDur']) < 0.05)
        checks[f'{tid}_loop_region_matches'] = bool(s and abs(s['loopStart'] - e['loopStart']) < 0.01 and abs(s['loopEnd'] - e['loopEnd']) < 0.01)
        checks[f'{tid}_loop_flag'] = bool(s and s['loop'] is True)
        checks[f'{tid}_audible'] = bool(s2 and s2['rms'] > 0.002)
        checks[f'{tid}_advances'] = bool(abs(s2['currentTime'] - t_pos) > 0.5)
        checks[f'{tid}_no_error'] = bool(s2 and len(s2['errors']) == 0)
    out['tracks'] = track_results

    # 切场景交叉淡入淡出：从 tribulation -> main，旧曲应淡出（voices 旧增益下降/消失），新曲出声
    page.evaluate("window.__bgm.setScene('main')")
    s = wait_for(page, lambda x: x['track'] == 'main' and x['rms'] > 0.002, 10.0)
    time.sleep(1.0)
    s_after = state(page)
    checks['scene_switch_to_main'] = bool(s_after and s_after['track'] == 'main' and s_after['rms'] > 0.002 and s_after['scene'] == 'main')
    checks['no_voice_pileup'] = bool(s_after and len(s_after['voices']) <= 2)

    # 结局：playEnding 切到渡劫曲并保持 looping
    page.evaluate('window.__bgm.playEnding()')
    s = wait_for(page, lambda x: x['ending'] and x['track'] == 'tribulation' and x['rms'] > 0.002, 10.0)
    checks['ending_uses_tribulation'] = bool(s and s['ending'] is True and s['track'] == 'tribulation')
    page.evaluate("window.__bgm.setScene('main')")
    wait_for(page, lambda x: x['track'] == 'main' and not x['ending'], 10.0)

    # BGM 开关
    page.evaluate('window.__bgm.bgm(false)')
    s_off = wait_for(page, lambda x: x['masterGain'] < 0.001 and x['rms'] < 0.0005, 6.0)
    page.evaluate('window.__bgm.bgm(true)')
    s_on = wait_for(page, lambda x: x['masterGain'] > 0.05 and x['rms'] > 0.002, 6.0)
    # 静音
    page.evaluate('window.__bgm.mute(true)')
    s_mute = wait_for(page, lambda x: x['masterGain'] < 0.001 and x['rms'] < 0.0005, 6.0)
    page.evaluate('window.__bgm.mute(false)')
    s_unmute = wait_for(page, lambda x: x['masterGain'] > 0.05 and x['rms'] > 0.002, 6.0)
    checks['bgm_off_silences'] = bool(s_off and s_off['masterGain'] < 0.001 and s_off['rms'] < 0.0005)
    checks['bgm_on_resumes'] = bool(s_on and s_on['rms'] > 0.002)
    checks['mute_silences'] = bool(s_mute and s_mute['masterGain'] < 0.001 and s_mute['rms'] < 0.0005)
    checks['unmute_resumes'] = bool(s_unmute and s_unmute['rms'] > 0.002)

    checks['audio_http_200'] = bool(responses) and all(r['status'] == 200 and 'audio' in (r['content_type'] or '') for r in responses)
    checks['no_console_errors'] = len(errors) == 0
    out['checks'] = checks
    out['pass'] = all(checks.values())
    out['states'] = {'bgm_off': s_off, 'bgm_on': s_on, 'muted': s_mute, 'unmuted': s_unmute}
    ctx.close()
    return out


def test_mobile(browser, base):
    ctx, page, errors, responses = new_session(browser, base, mobile=True)
    out = {'errors': errors, 'audio_responses': responses}
    # 先调用 start（模拟页面加载即请求，但浏览器未手势可能挂起），再触摸解锁。
    page.evaluate("window.__bgm.start({ scene: 'backhill' })")
    wait_for(page, lambda x: x['loaded'] and x['targetTrack'] == 'backhill', 10.0)
    s_before = state(page)
    page.tap('#gesture')
    s = wait_for(page, lambda x: x['track'] == 'backhill' and x['running'] and x['rms'] > 0.002 and x['contextState'] == 'running', 12.0)
    time.sleep(0.8)
    s2 = state(page)
    checks = {
        'mobile_loaded_before_gesture': bool(s_before and s_before['loaded']),
        'mobile_plays_after_touch': bool(s and s['track'] == 'backhill' and s['rms'] > 0.002 and s['loop'] is True),
        'mobile_time_advances': bool(s2 and s2['currentTime'] != (s['currentTime'] if s else -1)),
        'mobile_scene_backhill': bool(s2 and s2['scene'] == 'backhill'),
        'mobile_no_console_errors': len(errors) == 0,
    }
    out['before'] = s_before
    out['after'] = s2
    out['checks'] = checks
    out['pass'] = all(checks.values())
    ctx.close()
    return out


def main():
    httpd, port = serve()
    base = f'http://127.0.0.1:{port}'
    exe = os.environ.get('LX_CHROMIUM') or None
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path=exe, headless=True,
            args=['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=document-user-activation-required'],
        )
        desktop = test_desktop(browser, base)
        mobile = test_mobile(browser, base)
        browser.close()
    httpd.shutdown()
    out = {
        'generated_at': time.strftime('%Y-%m-%dT%H:%M:%S%z'),
        'browser': 'chromium (headless, playwright)',
        'desktop': desktop,
        'mobile': mobile,
        'pass': bool(desktop.get('pass')) and bool(mobile.get('pass')),
    }
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, indent=2)
    print(json.dumps({'pass': out['pass'], 'desktop_checks': desktop['checks'],
                      'mobile_checks': mobile['checks']}, ensure_ascii=False, indent=2))
    raise SystemExit(0 if out['pass'] else 1)


if __name__ == '__main__':
    main()
