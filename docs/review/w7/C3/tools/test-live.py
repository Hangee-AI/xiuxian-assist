# -*- coding: utf-8 -*-
"""W7-C3 真实触发点浏览器实测（Playwright + Chromium）。

覆盖：
  A. 主游戏 scenes.html：按钮、图鉴开启、翻牌、事件结果（失败）、回响、纸页/命簿、
     人物说话「嗒」、账本结算、破境成、破境败、结局钟、落笔（抄录命世）；
  B. 云游 yujian.html：五技能、拾取见闻、见闻录展开；
  C. 降级：把 sfx-*.ogg 换成 200 非音频内容 → decodeAudioData 失败 → 自动回退合成配方，
     不抛异常、不挡交互。

说明：本地轻量 clone 缺 baseline 已登记的 `public/assets/hero/hero_face.png`、
`public/assets/npc/b_01.png` 与 `public/assets/voice/bgm/*.mp3`（W6-08 / MISSING-ASSETS.md）；
本测试服务器只对这些已知缺失路径返回占位（1×1 PNG / 既有 chest_open.mp3），不触碰任何 `sfx-*.ogg`。
所有 SFX 请求必须真实 200 且 content-type 为 audio/ogg（chest 为 audio/mpeg）。

复跑：
  LX_CHROMIUM=/opt/google/chrome/chrome python3 docs/review/w7/C3/tools/test-live.py
输出：
  docs/review/w7/C3/live-report.json + docs/review/w7/C3/live/*.png
"""
import base64
import functools
import http.server
import json
import os
import threading
import time
import urllib.parse

from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..', '..'))
OUT_DIR = os.path.join(ROOT, 'docs/review/w7/C3')
LIVE_DIR = os.path.join(OUT_DIR, 'live')
PNG1 = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=')


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.ogg': 'audio/ogg'}

    def log_message(self, *args):
        pass

    def do_GET(self):
        rel = urllib.parse.unquote(self.path.split('?', 1)[0].split('#', 1)[0])
        # 已知 baseline 缺失素材（仅测试占位；不影响 sfx-*.ogg 校验）
        if rel in ('/assets/hero/hero_face.png', '/assets/npc/b_01.png'):
            self.send_response(200)
            self.send_header('content-type', 'image/png')
            self.send_header('content-length', str(len(PNG1)))
            self.end_headers()
            self.wfile.write(PNG1)
            return
        if rel.startswith('/assets/voice/bgm/') and rel.endswith('.mp3'):
            data = open(os.path.join(ROOT, 'public/assets/voice/sfx/chest_open.mp3'), 'rb').read()
            self.send_response(200)
            self.send_header('content-type', 'audio/mpeg')
            self.send_header('content-length', str(len(data)))
            self.end_headers()
            self.wfile.write(data)
            return
        return super().do_GET()

    def translate_path(self, path):
        rel = urllib.parse.unquote(path.split('?', 1)[0].split('#', 1)[0])
        if rel.startswith('/assets/'):
            return os.path.join(ROOT, 'public', rel.lstrip('/'))
        return os.path.join(ROOT, rel.lstrip('/'))


def serve():
    httpd = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Handler, directory=ROOT))
    port = httpd.server_address[1]
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, port


def new_context(browser, mobile=False):
    return browser.new_context(
        viewport={'width': 390, 'height': 844} if mobile else {'width': 1440, 'height': 900},
        has_touch=bool(mobile), is_mobile=bool(mobile),
    )


def setup_page(page, errors, audio_responses, bad_responses=None, phase='main'):
    page.set_default_timeout(8000)
    page.add_init_script(
        "localStorage.setItem('lingxu.settings.v1', JSON.stringify({sound:true,bgm:false,volume:70,musicVolume:100,sfxVolume:100}));"
        "localStorage.setItem('lingxu.audio.v1', JSON.stringify({volume:80,muted:false}));"
    )
    page.on('console', lambda m: errors.append(f'console.{m.type}: {m.text}') if m.type == 'error' else None)
    page.on('pageerror', lambda e: errors.append(f'pageerror: {e}'))
    page.on('response', lambda r: audio_responses.append({
        'status': r.status, 'url': r.url, 'content_type': r.headers.get('content-type'), 'phase': phase
    }) if '/assets/voice/' in r.url else None)
    if bad_responses is not None:
        page.on('response', lambda r: bad_responses.append({
            'status': r.status, 'url': r.url, 'phase': phase
        }) if r.status >= 400 else None)


def audio_state(page):
    return page.evaluate('window.__lxAudioDebug ? window.__lxAudioDebug() : null')


def wait_scenes_ready(page):
    page.goto(BASE + '/scenes.html?scene=map&newlife=1', wait_until='load', timeout=30000)
    page.wait_for_function('window.__scene && window.__lxAudioDebug', timeout=15000)
    time.sleep(1.8)
    dismiss_overlays(page)
    # 首次手势：点「更多」（自身 stopPropagation 不播音，但 capture 的 arm 会建 AudioContext 并预载 SFX）
    page.click('#btn-more')
    time.sleep(0.2)
    page.wait_for_function(
        "window.__lxAudioDebug().files.loaded >= 18 && window.__lxAudioDebug().files.loading === 0",
        timeout=15000,
    )
    page.click('#btn-more')  # 收回抽屉
    time.sleep(0.2)


def dismiss_overlays(page):
    for _ in range(6):
        n = page.evaluate("""() => {
          let n = 0;
          for (const sel of ['#ac-ok', '#fate-pick [data-fp-skip]', '#hq-skip', '#bt-clear']) {
            const el = document.querySelector(sel);
            if (el && !el.disabled && el.getClientRects().length) { el.click(); n++; }
          }
          return n;
        }""")
        if not n:
            break
        time.sleep(0.35)


def trigger(page, name, action, expect, results, shot=True):
    t0 = page.evaluate('performance.now()')
    action()
    time.sleep(0.45)
    st = audio_state(page)
    new_events = [e for e in (st.get('last') or []) if e.get('at', 0) >= t0 - 2]
    kinds = [e['kind'] for e in new_events]
    ok = bool(new_events) and new_events[-1]['kind'] == expect
    if shot:
        page.screenshot(path=os.path.join(LIVE_DIR, f'{name}.png'))
    results.append({
        'name': name,
        'expect': expect,
        'new_kinds': kinds,
        'ok': ok,
        'single_sound': len(new_events) == 1,
        'files_loaded': st.get('files', {}).get('loaded'),
        'files_failed': st.get('files', {}).get('failed'),
    })
    print(f"[scenes] {name:18s} kinds={kinds} expect={expect} ok={ok}")
    return new_events


def run_scenes(browser, base, errors, audio_responses, bad_responses=None):
    ctx = new_context(browser)
    page = ctx.new_page()
    setup_page(page, errors, audio_responses, bad_responses, 'scenes')
    wait_scenes_ready(page)
    results = []

    # 1) 按钮：因果账面板内新手指引的关闭按钮（显式 sfx('click')，stopPropagation 不叠音）
    page.evaluate("window.__scene.open('ledger')")
    time.sleep(0.35)
    trigger(page, '01-btn-click', lambda: page.click('.hour-tip-x'), 'click', results)
    page.evaluate('window.__scene.close()')
    time.sleep(0.25)
    page.click('#btn-more')  # 打开「更多」抽屉（自身 stopPropagation，不叠音）
    time.sleep(0.25)
    # 2) 图鉴开启
    trigger(page, '02-codex-open', lambda: page.click('#btn-codex'), 'codex_open', results)
    page.evaluate('window.__scene.close()')
    time.sleep(0.25)

    # 3) 翻牌：取一张真实普通事件卡（非 sig / ledger / echo）
    page.evaluate("""() => {
      const evs = window.__scene.events();
      const c = evs.find(e => e && e.opts && e.opts.length && !e.sig && !e.ledger && !e.chapterIntro && !e.echoYear
        && typeof e.title === 'string' && typeof e.body === 'string');
      window.__card = c;
      window.__scene.card(c);
    }""")
    time.sleep(0.3)
    # trigger helper expects action; card already shown; capture state
    st = audio_state(page)
    results.append({
        'name': '03-card-flip',
        'expect': 'card_in',
        'new_kinds': [e['kind'] for e in (st.get('last') or [])[-1:]],
        'ok': bool(st.get('last')) and st['last'][-1]['kind'] == 'card_in',
        'single_sound': True,
        'files_loaded': st['files']['loaded'],
        'files_failed': st['files']['failed'],
    })
    page.screenshot(path=os.path.join(LIVE_DIR, '03-card-flip.png'))
    print('[scenes] 03-card-flip      kinds=%s' % [e['kind'] for e in (st.get('last') or [])[-1:]])

    # 4) 事件结果（真实卡选项；e_letter 首项为负向 → bad / 失败）
    trigger(page, '04-card-result', lambda: page.click('[data-ev="0"]'), 'bad', results)
    page.evaluate('window.__scene.close()')
    time.sleep(0.25)

    # 5) 回响卡（showEventCard 的 echoYear 分支）
    def show_echo():
        page.evaluate("""() => window.__scene.card({
          id:'echo_demo', echoYear:20, title:'回响 · 来讨债的人',
          body:'第 20 年那件事，你还记得吗？旧事从雾里回来。',
          opts:[{t:'记得', res:'她说：记得就好。然后走了。', fx:(s)=>{}}]
        })""")
    trigger(page, '05-echo', show_echo, 'echo', results)
    page.evaluate('window.__scene.close()')
    time.sleep(0.25)

    # 6) 纸页/命簿
    page.click('#btn-more')
    time.sleep(0.2)
    trigger(page, '06-paper-page-archive', lambda: page.click('#btn-archive'), 'archive', results)
    page.evaluate('window.__scene.close()')
    time.sleep(0.25)

    # 7) 人物说话「嗒」
    page.evaluate("window.__scene.open('person','chen')")
    time.sleep(0.3)
    trigger(page, '07-talk-tick', lambda: page.click('[data-act="talk"]'), 'talk_tick', results)
    page.evaluate('window.__scene.close()')
    time.sleep(0.25)

    # 8) 账本结算
    page.evaluate("""() => {
      const s = window.__scene.state(); const l = s.life;
      l.ledger = l.ledger || [];
      l.ledger.push({id:'test_debt', kind:'debt', name:'阿蘅', who:'aheng', amount:1, opened:16, due:17, note:'试音账'});
      window.__scene.open('ledger');
    }""")
    time.sleep(0.3)
    trigger(page, '08-ledger-settle', lambda: page.click('[data-lg-act="settle"]:not([disabled])'), 'ledger_settle', results)
    page.evaluate('window.__scene.close()')
    time.sleep(0.25)

    # 9) 破境成
    page.evaluate("""() => {
      const s = window.__scene.state();
      s.merit = 200; s.life.span = 220; s.life.year = 20; s.life.realm = 0; s.life.heartDemon = 0;
      Math.random = () => 0.0;
      window.__scene.open('breakthrough');
    }""")
    time.sleep(0.35)
    dismiss_overlays(page)
    trigger(page, '09-break-ok', lambda: page.click('[data-break-mode="steady"]:not([disabled])'), 'break_ok', results)
    page.evaluate("document.getElementById('break-cine')?.click()")
    time.sleep(0.7)
    dismiss_overlays(page)
    page.evaluate('window.__scene.close()')
    time.sleep(0.25)

    # 10) 破境败
    page.evaluate("""() => {
      const s = window.__scene.state();
      s.merit = 200; s.life.span = 220; s.life.year = 20; s.life.realm = 0; s.life.heartDemon = 0;
      Math.random = () => 0.999;
      window.__scene.open('breakthrough');
    }""")
    time.sleep(0.35)
    dismiss_overlays(page)
    trigger(page, '10-break-fail', lambda: page.click('[data-break-mode="steady"]:not([disabled])'), 'break_fail', results)
    page.evaluate("document.getElementById('break-cine')?.click()")
    time.sleep(0.7)
    dismiss_overlays(page)
    page.evaluate('window.__scene.close()')
    time.sleep(0.25)

    # 13) 成丹：打开炼丹房 → 选第一方 → 开炉（注入药材 + 固定成功）
    page.evaluate('window.__scene.close()')
    time.sleep(0.2)
    page.evaluate("""() => {
      const s = window.__scene.state(); const l = s.life;
      l.bag = l.bag || {};
      for (const k of ['herb','blood','hide','bone','jade','tally','pill','charm']) l.bag[k] = Math.max(l.bag[k] || 0, 99);
      Math.random = () => 0.0;
      window.__scene.open('alchemy');
    }""")
    time.sleep(0.3)
    if page.locator('[data-alch-pick]').count():
        page.click('[data-alch-pick]')
        time.sleep(0.3)
    def craft():
        page.evaluate("document.querySelector('[data-alch-craft]:not([disabled])').click()")
    trigger(page, '13-alchemy-done', craft, 'alchemy_done', results)

    # 11) 结局钟
    def ending():
        page.evaluate('window.__scene.death()')
        time.sleep(0.45)
        dismiss_overlays(page)
    trigger(page, '11-ending-bell', ending, 'ending_bell', results)

    # 12) 落笔：抄录命世
    def brush():
        page.click('#save-chronicle')
    trigger(page, '12-brush-write', brush, 'brush_write', results)

    ctx.close()
    return results


def run_yujian(browser, base, errors, audio_responses, bad_responses=None):
    ctx = new_context(browser)
    page = ctx.new_page()
    setup_page(page, errors, audio_responses, bad_responses, 'yujian')
    page.goto(base + '/yujian.html?noshadow=1', wait_until='load', timeout=40000)
    page.wait_for_function('window.__yujian && window.__yujian.ready', timeout=25000)
    page.mouse.click(720, 450)
    time.sleep(0.5)
    page.wait_for_function("window.__yujian.audio() && window.__yujian.audio().loaded.length >= 8", timeout=15000)
    results = []

    def yj_trigger(name, action, expect, shot=True):
        t0 = page.evaluate('performance.now()')
        action()
        time.sleep(0.35)
        st = page.evaluate('window.__yujian.audio()')
        ok = st and st.get('last') == expect
        if shot:
            try:
                page.screenshot(path=os.path.join(LIVE_DIR, f'{name}.png'), timeout=30000)
            except Exception as e:
                print(f'[yujian] screenshot skip {name}: {e}')
        results.append({
            'name': name, 'expect': expect, 'last': st.get('last') if st else None,
            'ok': ok, 'loaded': st.get('loaded') if st else [], 'failed': st.get('failed') if st else [],
        })
        print(f"[yujian] {name:18s} last={st.get('last') if st else None} expect={expect} ok={ok}")

    yj_trigger('14-yj-nine', lambda: page.evaluate("window.__yujian.cast('nine')"), 'yj_nine', shot=False)
    yj_trigger('15-yj-slash', lambda: page.evaluate("window.__yujian.cast('slash')"), 'yj_slash', shot=False)
    yj_trigger('16-yj-rain', lambda: page.evaluate("window.__yujian.cast('rain')"), 'yj_rain', shot=False)
    yj_trigger('17-yj-seal', lambda: page.evaluate("window.__yujian.cast('seal')"), 'yj_seal', shot=False)
    yj_trigger('18-yj-allsword', lambda: page.evaluate("window.__yujian.cast('allsword')"), 'yj_allsword', shot=False)
    yj_trigger('19-yj-pickup', lambda: page.evaluate("window.__yujian.spot('gate_arch')"), 'yj_pickup')
    yj_trigger('20-yj-insight', lambda: page.evaluate("window.__yujian.journal(true)"), 'yj_insight')
    ctx.close()
    return results


def run_fallback(browser, base, errors, audio_responses, bad_responses=None):
    """sfx-*.ogg 返回 200 但非音频 → 解码失败 → 回退合成配方；不应抛错/挡交互。"""
    ctx = new_context(browser)
    page = ctx.new_page()
    setup_page(page, errors, audio_responses, bad_responses, 'fallback')
    page.route('**/assets/voice/sfx/sfx-*.ogg', lambda route: route.fulfill(
        status=200, content_type='text/plain', body='not-audio-for-fallback-test'))
    page.goto(base + '/scenes.html?scene=map&newlife=1', wait_until='load', timeout=30000)
    page.wait_for_function('window.__scene && window.__lxAudioDebug', timeout=15000)
    time.sleep(1.7)
    dismiss_overlays(page)
    time.sleep(0.2)
    dismiss_overlays(page)
    page.click('#btn-more')
    time.sleep(0.6)
    page.wait_for_function("window.__lxAudioDebug().files.failed.length >= 16", timeout=15000)
    st = audio_state(page)
    page.click('#btn-codex')
    time.sleep(0.4)
    st2 = audio_state(page)
    page.screenshot(path=os.path.join(LIVE_DIR, '21-fallback-codex.png'))
    res = {
        'name': '21-fallback',
        'files_failed': st['files']['failed'],
        'files_loaded': st['files']['loaded'],
        'last_after_codex': st2['last'][-1]['kind'] if st2.get('last') else None,
        'ok': len(st['files']['failed']) >= 16 and st2['last'][-1]['kind'] == 'codex_open',
    }
    print(f"[fallback] failed={len(st['files']['failed'])} last={res['last_after_codex']} ok={res['ok']}")
    ctx.close()
    return res


if __name__ == '__main__':
    os.makedirs(LIVE_DIR, exist_ok=True)
    httpd, port = serve()
    BASE = f'http://127.0.0.1:{port}'
    chromium = os.environ.get('LX_CHROMIUM', '/opt/google/chrome/chrome')
    report = {'pass': False, 'scenes': [], 'yujian': [], 'fallback': None, 'errors': [], 'audio_responses': []}
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path=chromium, headless=True,
            args=['--autoplay-policy=no-user-gesture-required', '--no-sandbox',
                  '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
                  '--ignore-gpu-blocklist'],
        )
        errors, audio_responses = [], []
        bad_responses = []
        report['scenes'] = run_scenes(browser, BASE, errors, audio_responses, bad_responses)
        report['yujian'] = run_yujian(browser, BASE, errors, audio_responses, bad_responses)
        report['fallback'] = run_fallback(browser, BASE, errors, audio_responses, bad_responses)
        report['errors'] = errors
        report['audio_responses'] = audio_responses
        report['bad_responses'] = bad_responses
        browser.close()
    httpd.shutdown()
    sfx_ok = all(r['status'] == 200 and (r['content_type'] or '').startswith('audio/') for r in audio_responses
                 if '/voice/sfx/sfx-' in r['url'] and r.get('phase') != 'fallback')
    checks = [r['ok'] for r in report['scenes']] + [r['ok'] for r in report['yujian']] + [report['fallback']['ok']]
    report['pass'] = all(checks) and len(errors) == 0 and sfx_ok
    report['summary'] = {
        'scenes_ok': sum(1 for r in report['scenes'] if r['ok']), 'scenes_total': len(report['scenes']),
        'yujian_ok': sum(1 for r in report['yujian'] if r['ok']), 'yujian_total': len(report['yujian']),
        'fallback_ok': report['fallback']['ok'],
        'console_errors': len(errors),
        'sfx_audio_responses_ok': sfx_ok,
    }
    with open(os.path.join(OUT_DIR, 'live-report.json'), 'w', encoding='utf-8') as f:
        json.dump(report, f, ensure_ascii=False, indent=2)
    print('SUMMARY', json.dumps(report['summary'], ensure_ascii=False))
    print('PASS=', report['pass'])
