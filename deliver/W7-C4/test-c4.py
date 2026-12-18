# -*- coding: utf-8 -*-
"""W7-C4 音画与无障碍兜底 · 浏览器实测（Playwright + Chromium，跑构建后的 dist）

覆盖：
  A. 首次交互解锁 autoplay（桌面 1920×1080）：手势前 AudioContext 未建/无输出，首次手势后
     audio.js + bgm.js 同帧解锁、BGM 加载出声；同时记录常规过场耗时作对照。
  B. 移动端（390×844 触屏）安全音量：touch 解锁出声；BGM/SFX 输出上限 0.7（与桌面同设置对比）。
  C. reduceMotion：CSS 动画/过渡 1ms、#stage::after 隐藏、renderScene / fogTo 无过场、
     showMoment 不演出、SFX 输出 0.6 且实测峰值低于常规。
  D. 音量/静音/记忆：设置面板改音乐音量、音效音量、静音、减少动效 → 即时生效 →
     刷新后仍保留并继续生效；再取消静音恢复出声。
  E. 音频缺失（全部 /assets/voice/** 404）与解码失败（200 非音频）：SFX 回退 SOUND 合成、
     BGM 回退 startSynth 古琴合成，界面/面板仍可正常使用；无 JS 异常。
输出：docs/review/w7/C4/c4-report.json + docs/review/w7/C4/live/*.png
复跑：python3 docs/review/w7/C4/tools/test-c4.py
"""
import base64
import functools
import http.server
import json
import os
import threading
import time

from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..', '..'))
DIST = os.path.join(ROOT, 'dist')
OUT_DIR = os.path.join(ROOT, 'docs/review/w7/C4')
LIVE_DIR = os.path.join(OUT_DIR, 'live')
PNG1 = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=')
CHROMIUM = os.environ.get('LX_CHROMIUM', '/opt/google/chrome/chrome')
URL = '/scenes.html?scene=map&newlife=1'


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
                      '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.webp': 'image/webp'}

    def log_message(self, *args):
        pass


def serve():
    httpd = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Handler, directory=DIST))
    port = httpd.server_address[1]
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, port


def add_common_routes(page, audio_mode='ok'):
    # 本地轻量 clone 缺 baseline 登记的两张立绘（W6-08 / MISSING-ASSETS.md），仅测试给占位图；
    # 不触碰任何 /assets/voice/ 音频路径。
    page.route('**/assets/hero/hero_face.png', lambda r: r.fulfill(status=200, content_type='image/png', body=PNG1))
    page.route('**/assets/npc/b_01.png', lambda r: r.fulfill(status=200, content_type='image/png', body=PNG1))
    if audio_mode == 'missing_404':
        page.route('**/assets/voice/**', lambda r: r.fulfill(status=404, content_type='text/plain', body='missing'))
    elif audio_mode == 'decode_fail':
        page.route('**/assets/voice/**', lambda r: r.fulfill(status=200, content_type='text/plain', body='not-audio'))


def new_page(browser, mobile=False, settings=None, prefs=None, audio_mode='ok'):
    ctx = browser.new_context(
        viewport={'width': 390, 'height': 844} if mobile else {'width': 1920, 'height': 1080},
        has_touch=bool(mobile), is_mobile=bool(mobile),
    )
    page = ctx.new_page()
    page.set_default_timeout(20000)
    if settings is not None or prefs is not None:
        s = settings if settings is not None else {}
        p = prefs if prefs is not None else {}
        page.add_init_script(
            "(function(){ try { if (sessionStorage.getItem('__c4_seeded') === '1') return;"
            f"localStorage.setItem('lingxu.settings.v1', JSON.stringify({json.dumps(s)}));"
            f"localStorage.setItem('lingxu.audio.v1', JSON.stringify({json.dumps(p)}));"
            "sessionStorage.setItem('__c4_seeded', '1'); } catch (e) {} })();"
        )
    # 不屏蔽浏览器自动播放策略，让「首次手势解锁」走真实路径
    logs = {'console_errors': [], 'page_errors': [], 'audio_responses': []}
    page.on('console', lambda m: logs['console_errors'].append(m.text) if m.type == 'error' else None)
    page.on('pageerror', lambda e: logs['page_errors'].append(str(e)))
    page.on('response', lambda r: logs['audio_responses'].append({
        'status': r.status, 'url': r.url, 'content_type': r.headers.get('content-type'),
    }) if '/assets/voice/' in r.url else None)
    add_common_routes(page, audio_mode)
    return ctx, page, logs


def goto_scenes(page, base):
    page.goto(base + URL, wait_until='load', timeout=30000)
    page.wait_for_function('window.__scene && window.__lxAudioDebug && window.__lingxuBgm', timeout=15000)
    time.sleep(1.6)
    dismiss_overlays(page)


def dismiss_overlays(page):
    # 仅用 DOM 隐藏测试准备期的引导/开场/命格浮层，不触发 click/pointer 手势，
    # 这样「手势前」状态不会被测试脚本自己解锁。
    page.evaluate("""() => {
      for (const sel of ['#ac-card', '#act-card', '#fate-pick', '#first-run', '#first-run-next',
                         '#opening', '#hour-guide', '#yujian-return', '#year-result']) {
        const el = document.querySelector(sel);
        if (el) { el.hidden = true; el.style.display = 'none'; }
      }
      const p = document.getElementById('panel-root');
      if (p && p.classList.contains('open') && typeof window.__scene?.close === 'function') {
        try { window.__scene.close(); } catch (e) {}
      }
    }""")
    time.sleep(0.15)


def wait_for(fn, pred, timeout=12.0, interval=0.12):
    t0 = time.time()
    last = None
    while time.time() - t0 < timeout:
        last = fn()
        if pred(last):
            return last
        time.sleep(interval)
    return last


def audio_state(page):
    return page.evaluate('window.__lxAudioDebug()')


def bgm_state(page):
    return page.evaluate('window.__lingxuBgm.state()')


def measure_peak(page, kind='echo', ms=720):
    return page.evaluate("""async ([kind, ms]) => {
      let peak = 0;
      window.__lxAudioDebug.sfx(kind, true);
      const t0 = performance.now();
      while (performance.now() - t0 < ms) {
        const p = window.__lxAudioDebug().peakAmp;
        if (p > peak) peak = p;
        await new Promise(r => setTimeout(r, 10));
      }
      return Math.round(peak * 10000) / 10000;
    }""", [kind, ms])


def unlock_via_more(page):
    page.click('#btn-more')
    time.sleep(0.25)
    page.click('#btn-more')  # 收回「更多」抽屉，避免挡住后续点击
    time.sleep(0.2)
    page.evaluate("(() => { const p = document.getElementById('panel-root'); if (p && p.classList.contains('open')) window.__scene.close(); })()")
    time.sleep(0.15)


def open_settings(page):
    page.evaluate("window.__scene.open('archive')")
    time.sleep(0.25)
    page.click('[data-atab="settings"]')
    page.wait_for_selector('#ar-sfx-volume', timeout=8000)
    time.sleep(0.2)


def close_panel(page):
    page.evaluate("(() => { try { window.__scene.close(); } catch {} })()")
    time.sleep(0.2)


def css_motion(page):
    return page.evaluate("""() => {
      const one = (sel, pseudo) => {
        const el = sel === ':root' ? document.documentElement : document.querySelector(sel);
        if (!el) return null;
        const cs = getComputedStyle(el, pseudo || null);
        return { transition: cs.transitionDuration, animation: cs.animationDuration, display: cs.display };
      };
      return {
        htmlMotion: document.documentElement.dataset.motion || null,
        bg: one('#bg'),
        fog: one('#fog'),
        spot: one('.spot'),
        stageAfter: one('#stage', '::after'),
      };
    }""")


def max_seconds(s):
    if not s:
        return 0.0
    out = 0.0
    for part in str(s).split(','):
        part = part.strip()
        try:
            if part.endswith('ms'):
                out = max(out, float(part[:-2]) / 1000.0)
            elif part.endswith('s'):
                out = max(out, float(part[:-1]))
        except ValueError:
            pass
    return out


def timing_render(page):
    return page.evaluate("""async () => {
      const target = document.getElementById('spots').dataset.scene === 'gate' ? 'map' : 'gate';
      const t0 = performance.now();
      window.__scene.render(target);
      const sync = document.getElementById('spots').dataset.scene === target;
      while (performance.now() - t0 < 1200) {
        if (document.getElementById('spots').dataset.scene === target) {
          return { target, sync, ms: Math.round((performance.now() - t0) * 10) / 10 };
        }
        await new Promise(r => setTimeout(r, 2));
      }
      return { target, sync, ms: -1 };
    }""")


def timing_fog(page):
    return page.evaluate("""async () => {
      const cur = document.getElementById('spots').dataset.scene || 'map';
      const target = cur === 'gate' ? 'map' : 'gate';
      const t0 = performance.now();
      window.__scene.go(target, '', true);
      while (performance.now() - t0 < 2500) {
        const fogIn = document.getElementById('fog').classList.contains('in');
        if (document.getElementById('spots').dataset.scene === target && !fogIn) {
          return { target, ms: Math.round((performance.now() - t0) * 10) / 10, fogStuck: false };
        }
        await new Promise(r => setTimeout(r, 5));
      }
      return { target, ms: -1, fogStuck: document.getElementById('fog').classList.contains('in') };
    }""")


def timing_moment(page):
    return page.evaluate("""async () => {
      const t0 = performance.now();
      return await new Promise((resolve) => {
        let done = false;
        window.__scene.moment('crack', '测试', '减少动效不应停留', () => {
          done = true;
          resolve({ called: true, ms: Math.round((performance.now() - t0) * 10) / 10,
                    hasEl: !!document.querySelector('.moment') });
        });
        setTimeout(() => {
          if (!done) resolve({ called: false, ms: Math.round((performance.now() - t0) * 10) / 10,
                               hasEl: !!document.querySelector('.moment') });
        }, 1600);
      });
    }""")


def filter_errors(logs, audio_mode):
    console_errors = logs['console_errors']
    if audio_mode == 'missing_404':
        unexpected_console = [e for e in console_errors
                              if not ('Failed to load resource' in e and '404' in e)]
        expected_404 = len(console_errors) - len(unexpected_console)
    else:
        unexpected_console = list(console_errors)
        expected_404 = 0
    return {
        'page_errors': logs['page_errors'],
        'console_errors_raw': len(console_errors),
        'console_errors_unexpected': unexpected_console,
        'console_errors_expected_audio_404': expected_404,
    }


def scenario_autoplay(browser, base):
    ctx, page, logs = new_page(
        browser,
        settings={'sound': True, 'bgm': True, 'volume': 100, 'musicVolume': 100, 'sfxVolume': 100},
        prefs={'volume': 100, 'muted': False},
    )
    goto_scenes(page, base)
    before_audio = audio_state(page)
    before_bgm = bgm_state(page)
    page.screenshot(path=os.path.join(LIVE_DIR, '01a-desktop-before-gesture.png'))

    unlock_via_more(page)
    after_audio = wait_for(lambda: audio_state(page),
                           lambda s: s and s.get('unlocked') and s.get('ctx') == 'running', 8)
    after_bgm = wait_for(lambda: bgm_state(page),
                         lambda s: s and s.get('unlocked') and s.get('contextState') == 'running'
                         and s.get('playing') and s.get('rms', 0) > 0.002, 15)
    wait_for(lambda: audio_state(page), lambda s: s and s.get('files', {}).get('loaded', 0) >= 18, 15)
    time.sleep(0.3)
    peak = measure_peak(page, 'echo')
    audio_after_probe = audio_state(page)
    page.screenshot(path=os.path.join(LIVE_DIR, '01-desktop-unlocked-audio.png'))
    # 常规（非 reduceMotion）过场耗时作对照
    t_render = timing_render(page)
    t_fog = timing_fog(page)
    t_moment = timing_moment(page)
    time.sleep(0.4)
    err = filter_errors(logs, 'ok')
    ctx.close()
    return {
        'before': {'audio': before_audio, 'bgm': before_bgm},
        'after_audio': after_audio,
        'after_bgm': after_bgm,
        'after_audio_probe': audio_after_probe,
        'peak_echo': peak,
        'timings': {'render': t_render, 'fog': t_fog, 'moment': t_moment},
        'errors': err,
    }


def scenario_mobile(browser, base, desktop_bgm, desktop_peak):
    ctx, page, logs = new_page(
        browser, mobile=True,
        settings={'sound': True, 'bgm': True, 'volume': 100, 'musicVolume': 100, 'sfxVolume': 100},
        prefs={'volume': 100, 'muted': False},
    )
    goto_scenes(page, base)
    before_audio = audio_state(page)
    before_bgm = bgm_state(page)
    page.touchscreen.tap(200, 420)
    time.sleep(0.4)
    dismiss_overlays(page)
    after_audio = wait_for(lambda: audio_state(page),
                           lambda s: s and s.get('unlocked') and s.get('ctx') == 'running', 8)
    after_bgm = wait_for(lambda: bgm_state(page),
                         lambda s: s and s.get('unlocked') and s.get('contextState') == 'running'
                         and s.get('playing') and s.get('rms', 0) > 0.002, 15)
    wait_for(lambda: audio_state(page), lambda s: s and s.get('files', {}).get('loaded', 0) >= 18, 15)
    time.sleep(0.3)
    peak = measure_peak(page, 'echo')
    open_settings(page)
    page.screenshot(path=os.path.join(LIVE_DIR, '03-mobile-390-settings.png'))
    mobile_settings = page.evaluate("""() => ({
      scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth,
      text: document.querySelector('#panel-root .panel')?.innerText?.slice(0, 600) || ''
    })""")
    close_panel(page)
    err = filter_errors(logs, 'ok')
    ctx.close()
    dl = desktop_bgm.get('level') or 0
    ml = after_bgm.get('level') or 0
    return {
        'before': {'audio': before_audio, 'bgm': before_bgm},
        'after_audio': after_audio,
        'after_bgm': after_bgm,
        'peak_echo': peak,
        'desktop_peak_for_compare': desktop_peak,
        'level_ratio_vs_desktop': round(ml / dl, 3) if dl else None,
        'peak_ratio_vs_desktop': round(peak / desktop_peak, 3) if desktop_peak else None,
        'settings': mobile_settings,
        'errors': err,
    }


def scenario_reduce_motion(browser, base, desktop_peak):
    ctx, page, logs = new_page(
        browser,
        settings={'sound': True, 'bgm': True, 'volume': 100, 'musicVolume': 100, 'sfxVolume': 100,
                  'reduceMotion': True},
        prefs={'volume': 100, 'muted': False},
    )
    goto_scenes(page, base)
    css = css_motion(page)
    audio_before = audio_state(page)
    unlock_via_more(page)
    wait_for(lambda: audio_state(page), lambda s: s and s.get('files', {}).get('loaded', 0) >= 18, 15)
    time.sleep(0.3)
    peak = measure_peak(page, 'echo')
    audio_after = audio_state(page)
    t_render = timing_render(page)
    t_fog = timing_fog(page)
    t_moment = timing_moment(page)
    open_settings(page)
    page.screenshot(path=os.path.join(LIVE_DIR, '04-desktop-reduced-motion-settings.png'))
    panel_text = page.evaluate("document.querySelector('#panel-root .panel')?.innerText || ''")
    close_panel(page)
    err = filter_errors(logs, 'ok')
    ctx.close()
    return {
        'css': css,
        'audio_before': audio_before,
        'audio_after': audio_after,
        'peak_echo': peak,
        'desktop_peak_for_compare': desktop_peak,
        'peak_ratio_vs_desktop': round(peak / desktop_peak, 3) if desktop_peak else None,
        'timings': {'render': t_render, 'fog': t_fog, 'moment': t_moment},
        'panel_mentions_reduce_audio': ('压低到 60%' in panel_text),
        'errors': err,
    }


def scenario_volume_mute_memory(browser, base):
    ctx, page, logs = new_page(
        browser,
        settings={'sound': True, 'bgm': True, 'volume': 100, 'musicVolume': 100, 'sfxVolume': 100},
        prefs={'volume': 80, 'muted': False},
    )
    goto_scenes(page, base)
    unlock_via_more(page)
    bgm0 = wait_for(lambda: bgm_state(page),
                    lambda s: s and s.get('playing') and s.get('rms', 0) > 0.002, 15)
    time.sleep(0.3)
    open_settings(page)
    page.screenshot(path=os.path.join(LIVE_DIR, '02-desktop-settings.png'))

    # 1) 静音 → BGM 增益归零、偏好落盘
    page.click('[data-audio-mute]')
    time.sleep(0.6)
    muted_bgm = bgm_state(page)
    prefs_muted = page.evaluate("JSON.parse(localStorage.getItem('lingxu.audio.v1') || '{}')")
    page.screenshot(path=os.path.join(LIVE_DIR, '05-desktop-settings-muted.png'))

    # 2) 音效音量滑杆 35
    page.evaluate("""() => {
      const el = document.getElementById('ar-sfx-volume');
      el.value = '35';
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }""")
    time.sleep(0.25)
    # 3) 音乐音量 100 → 0 → 25 → 50（按钮循环）
    for _ in range(3):
        page.click('[data-volume="musicVolume"]')
        time.sleep(0.12)
    # 4) 减少动效开
    page.click('[data-motion-toggle]')
    time.sleep(0.3)
    settings_saved = page.evaluate("JSON.parse(localStorage.getItem('lingxu.settings.v1') || '{}')")
    prefs_saved = page.evaluate("JSON.parse(localStorage.getItem('lingxu.audio.v1') || '{}')")
    motion_live = {
        'htmlMotion': page.evaluate("document.documentElement.dataset.motion || null"),
        'audio': audio_state(page),
        'css': css_motion(page),
    }
    close_panel(page)

    # 5) 刷新后记忆仍在、并继续生效
    page.reload(wait_until='load', timeout=30000)
    page.wait_for_function('window.__scene && window.__lxAudioDebug && window.__lingxuBgm', timeout=15000)
    time.sleep(1.5)
    dismiss_overlays(page)
    after_reload_local = {
        'settings': page.evaluate("JSON.parse(localStorage.getItem('lingxu.settings.v1') || '{}')"),
        'prefs': page.evaluate("JSON.parse(localStorage.getItem('lingxu.audio.v1') || '{}')"),
        'htmlMotion': page.evaluate("document.documentElement.dataset.motion || null"),
    }
    unlock_via_more(page)
    time.sleep(1.0)
    after_reload_bgm = bgm_state(page)
    muted_after_reload = bgm_state(page)
    open_settings(page)
    panel_text = page.evaluate("document.querySelector('#panel-root .panel')?.innerText || ''")
    page.screenshot(path=os.path.join(LIVE_DIR, '08-desktop-settings-persisted.png'))
    # 6) 取消静音：BGM 恢复出声
    page.click('[data-audio-mute]')
    time.sleep(0.8)
    unmuted_bgm = wait_for(lambda: bgm_state(page),
                           lambda s: s and s.get('masterGain', 0) > 0.2, 5)
    close_panel(page)
    err = filter_errors(logs, 'ok')
    ctx.close()
    return {
        'baseline_bgm': bgm0,
        'muted_bgm': muted_bgm,
        'prefs_after_mute': prefs_muted,
        'settings_saved': settings_saved,
        'prefs_saved': prefs_saved,
        'motion_live': motion_live,
        'after_reload_local': after_reload_local,
        'after_reload_bgm': after_reload_bgm,
        'muted_after_reload': muted_after_reload,
        'unmuted_bgm': unmuted_bgm,
        'panel_text_persisted': panel_text[:900],
        'errors': err,
    }


def scenario_fallback(browser, base, audio_mode, shot_name):
    ctx, page, logs = new_page(
        browser,
        settings={'sound': True, 'bgm': True, 'volume': 100, 'musicVolume': 100, 'sfxVolume': 100},
        prefs={'volume': 100, 'muted': False},
        audio_mode=audio_mode,
    )
    goto_scenes(page, base)
    unlock_via_more(page)
    wait_for(lambda: audio_state(page),
             lambda s: s and len(s.get('files', {}).get('failed', [])) >= 18 and s.get('files', {}).get('loading', 0) == 0, 15)
    bgm = wait_for(lambda: bgm_state(page),
                   lambda s: s and s.get('unlocked') and s.get('synthFallback') and s.get('playing')
                   and s.get('rms', 0) > 0.001, 15)
    time.sleep(0.4)
    peak = measure_peak(page, 'echo')
    audio = audio_state(page)
    # 界面仍可用：打开图鉴面板
    page.click('#btn-more')
    time.sleep(0.25)
    page.click('#btn-codex')
    time.sleep(0.5)
    ui = page.evaluate("""() => {
      const p = document.getElementById('panel-root');
      return { open: !!(p && p.classList.contains('open')), textLen: (p?.innerText || '').trim().length,
               hasTitle: !!(p && p.querySelector('.panel-title')) };
    }""")
    page.screenshot(path=os.path.join(LIVE_DIR, shot_name))
    close_panel(page)
    err = filter_errors(logs, audio_mode)
    audio_responses = logs['audio_responses']
    ctx.close()
    return {
        'audio': audio,
        'bgm': bgm,
        'peak_echo_fallback': peak,
        'ui': ui,
        'errors': err,
        'audio_requests': len(audio_responses),
        'audio_request_statuses': sorted({r['status'] for r in audio_responses}),
    }


def main():
    os.makedirs(LIVE_DIR, exist_ok=True)
    if not os.path.exists(os.path.join(DIST, 'scenes.html')):
        raise SystemExit('缺少 dist/scenes.html，请先运行 npm run build:all')
    httpd, port = serve()
    base = f'http://127.0.0.1:{port}'
    report = {'tool': 'docs/review/w7/C4/tools/test-c4.py', 'base_url': base, 'results': {}, 'checks': []}

    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path=CHROMIUM, headless=True,
            args=['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader',
                  '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
        )
        try:
            a = scenario_autoplay(browser, base)
            report['results']['autoplay_desktop'] = a
            desktop_peak = a['peak_echo']
            desktop_level = a['after_bgm'].get('level', 0)

            b = scenario_mobile(browser, base, a['after_bgm'], desktop_peak)
            report['results']['mobile_safe_volume'] = b

            c = scenario_reduce_motion(browser, base, desktop_peak)
            report['results']['reduce_motion'] = c

            d = scenario_volume_mute_memory(browser, base)
            report['results']['volume_mute_memory'] = d

            e = scenario_fallback(browser, base, 'missing_404', '06-missing-audio-fallback.png')
            report['results']['missing_audio_404'] = e

            f = scenario_fallback(browser, base, 'decode_fail', '07-decode-failure-fallback.png')
            report['results']['decode_failure'] = f
        finally:
            browser.close()
    httpd.shutdown()

    def add(name, ok, note=''):
        report['checks'].append({'name': name, 'ok': bool(ok), 'note': str(note)})
        print(f"{'PASS' if ok else 'FAIL'} {name}{(' · ' + str(note)) if note else ''}")

    # A. 首次交互解锁
    add('A1 手势前 audio.js 未解锁且未建 AudioContext',
        a['before']['audio'].get('unlocked') is False and a['before']['audio'].get('ctx') == 'none',
        f"unlocked={a['before']['audio'].get('unlocked')} ctx={a['before']['audio'].get('ctx')}")
    add('A2 手势前 bgm 未建 AudioContext 且无输出',
        a['before']['bgm'].get('contextState') == 'none' and a['before']['bgm'].get('rms', 0) == 0,
        f"ctx={a['before']['bgm'].get('contextState')} rms={a['before']['bgm'].get('rms')}")
    add('A3 首次手势后 audio.js 解锁并 running',
        bool(a['after_audio'] and a['after_audio'].get('unlocked') and a['after_audio'].get('ctx') == 'running'),
        f"ctx={a['after_audio'].get('ctx') if a['after_audio'] else None}")
    add('A4 首次手势后 bgm 起播并出声（loop）',
        bool(a['after_bgm'] and a['after_bgm'].get('playing') and a['after_bgm'].get('rms', 0) > 0.002
             and a['after_bgm'].get('loop') is True),
        f"track={a['after_bgm'].get('track')} rms={a['after_bgm'].get('rms')}")
    add('A5 SFX 文件加载并出声',
        a['after_audio_probe']['files']['loaded'] >= 18 and a['peak_echo'] > 0.1,
        f"loaded={a['after_audio_probe']['files']['loaded']} peak={a['peak_echo']}")
    add('A6 常规过场/停顿计时对照（非 reduceMotion）',
        a['timings']['render']['ms'] >= 150 and a['timings']['fog']['ms'] >= 800 and a['timings']['moment']['ms'] >= 300,
        f"render={a['timings']['render']['ms']}ms fog={a['timings']['fog']['ms']}ms moment={a['timings']['moment']['ms']}ms")
    add('A7 桌面场景无 JS 异常',
        not a['errors']['page_errors'] and not a['errors']['console_errors_unexpected'],
        f"pageErrors={len(a['errors']['page_errors'])} console={len(a['errors']['console_errors_unexpected'])}")

    # B. 移动端安全音量
    add('B1 移动端手势前未解锁',
        b['before']['audio'].get('unlocked') is False and b['before']['bgm'].get('contextState') == 'none',
        f"unlocked={b['before']['audio'].get('unlocked')}")
    add('B2 移动端首次触摸解锁并出声',
        bool(b['after_audio'] and b['after_audio'].get('unlocked') and b['after_audio'].get('ctx') == 'running'
             and b['after_bgm'] and b['after_bgm'].get('playing') and b['after_bgm'].get('rms', 0) > 0.002),
        f"track={b['after_bgm'].get('track')} rms={b['after_bgm'].get('rms')}")
    add('B3 移动端识别与安全限幅 0.7',
        b['after_audio'].get('mobile') is True and b['after_audio'].get('safeScale') == 0.7
        and b['after_audio'].get('outputScale') == 0.7 and b['after_bgm'].get('safeScale') == 0.7,
        f"mobile={b['after_audio'].get('mobile')} safeScale={b['after_audio'].get('safeScale')}")
    add('B4 同设置下移动端 BGM 电平约为桌面 0.7 倍',
        bool(b['level_ratio_vs_desktop'] and 0.65 <= b['level_ratio_vs_desktop'] <= 0.75),
        f"level des={desktop_level} mob={b['after_bgm'].get('level')} ratio={b['level_ratio_vs_desktop']}")
    add('B5 同设置下移动端 SFX 峰值明显低于桌面',
        bool(b['peak_ratio_vs_desktop'] and b['peak_ratio_vs_desktop'] < 0.85),
        f"peak des={b['desktop_peak_for_compare']} mob={b['peak_echo']} ratio={b['peak_ratio_vs_desktop']}")
    add('B6 390×844 设置面板无横向溢出',
        b['settings']['scrollW'] <= b['settings']['innerW'] + 1,
        f"scrollW={b['settings']['scrollW']} innerW={b['settings']['innerW']}")
    add('B7 移动端场景无 JS 异常',
        not b['errors']['page_errors'] and not b['errors']['console_errors_unexpected'],
        f"pageErrors={len(b['errors']['page_errors'])} console={len(b['errors']['console_errors_unexpected'])}")

    # C. reduceMotion
    css = c['css']
    add('C1 html[data-motion=reduce] 已应用',
        css.get('htmlMotion') == 'reduce', f"htmlMotion={css.get('htmlMotion')}")
    add('C2 CSS 动画/过渡压到 1ms、#stage::after 隐藏',
        css.get('bg') and max_seconds(css['bg']['transition']) <= 0.01
        and css.get('fog') and max_seconds(css['fog']['transition']) <= 0.01
        and css.get('spot') and max_seconds(css['spot']['animation']) <= 0.01
        and css.get('stageAfter') and css['stageAfter']['display'] == 'none',
        f"bgT={css['bg']['transition'] if css.get('bg') else None} fogT={css['fog']['transition'] if css.get('fog') else None} "
        f"spotA={css['spot']['animation'] if css.get('spot') else None} stageAfter={css['stageAfter']['display'] if css.get('stageAfter') else None}")
    add('C3 renderScene 在 reduceMotion 下同步换画面（无 260ms 过场）',
        c['timings']['render'].get('sync') is True and 0 <= c['timings']['render'].get('ms', 999) <= 60,
        f"sync={c['timings']['render'].get('sync')} ms={c['timings']['render'].get('ms')} normal={a['timings']['render']['ms']}ms")
    add('C4 fogTo 在 reduceMotion 下无过场（≤60ms 完成）',
        0 <= c['timings']['fog'].get('ms', 9999) <= 60,
        f"ms={c['timings']['fog'].get('ms')} normal={a['timings']['fog']['ms']}ms")
    add('C5 showMoment 在 reduceMotion 下不留停顿/演出层',
        c['timings']['moment'].get('called') is True and c['timings']['moment'].get('hasEl') is False
        and c['timings']['moment'].get('ms', 999) < 80,
        f"ms={c['timings']['moment'].get('ms')} hasEl={c['timings']['moment'].get('hasEl')} normal={a['timings']['moment']['ms']}ms")
    add('C6 reduceMotion 下音效缩放 0.6',
        c['audio_after'].get('motionScale') == 0.6 and c['audio_after'].get('outputScale') == 0.6
        and c['audio_before'].get('motionReduced') is True,
        f"motionScale={c['audio_after'].get('motionScale')} outputScale={c['audio_after'].get('outputScale')}")
    add('C7 reduceMotion 下实测 SFX 峰值低于常规',
        bool(c['peak_ratio_vs_desktop'] and c['peak_ratio_vs_desktop'] < 0.85),
        f"peak des={c['desktop_peak_for_compare']} reduced={c['peak_echo']} ratio={c['peak_ratio_vs_desktop']}")
    add('C8 设置面板文案写明减少动效时音效压低 60%',
        c['panel_mentions_reduce_audio'] is True)
    add('C9 reduceMotion 场景无 JS 异常',
        not c['errors']['page_errors'] and not c['errors']['console_errors_unexpected'],
        f"pageErrors={len(c['errors']['page_errors'])} console={len(c['errors']['console_errors_unexpected'])}")

    # D. 音量/静音/记忆
    d_saved = d['settings_saved']
    p_saved = d['prefs_saved']
    add('D1 静音即时生效（BGM masterGain→0）且写入 lingxu.audio.v1',
        d['prefs_after_mute'].get('muted') is True and d['muted_bgm'].get('masterGain', 1) <= 0.01,
        f"muted={d['prefs_after_mute'].get('muted')} masterGain={d['muted_bgm'].get('masterGain')}")
    add('D2 音量滑杆/档位写入原键（音乐 50 / 音效 35）',
        d_saved.get('musicVolume') == 50 and p_saved.get('volume') == 35,
        f"musicVolume={d_saved.get('musicVolume')} sfxVolume={p_saved.get('volume')}")
    add('D3 减少动效开关即时生效并写入设置',
        d_saved.get('reduceMotion') is True and d['motion_live']['htmlMotion'] == 'reduce'
        and d['motion_live']['audio'].get('motionScale') == 0.6,
        f"reduceMotion={d_saved.get('reduceMotion')} html={d['motion_live']['htmlMotion']}")
    add('D4 刷新后设置与偏好仍保留（记忆）',
        d['after_reload_local']['settings'].get('musicVolume') == 50
        and d['after_reload_local']['settings'].get('reduceMotion') is True
        and d['after_reload_local']['prefs'].get('volume') == 35
        and d['after_reload_local']['prefs'].get('muted') is True
        and d['after_reload_local']['htmlMotion'] == 'reduce',
        f"local={d['after_reload_local']['prefs']} html={d['after_reload_local']['htmlMotion']}")
    add('D5 刷新后静音继续生效；取消静音后 BGM 恢复出声',
        d['muted_after_reload'].get('masterGain', 1) <= 0.01
        and d['unmuted_bgm'].get('masterGain', 0) > 0.2,
        f"mutedGain={d['muted_after_reload'].get('masterGain')} unmutedGain={d['unmuted_bgm'].get('masterGain')}")
    add('D6 刷新后面板显示记忆值（音乐 50% / 音效 35% / 减少动效 开 / 静音 开）',
        '音乐音量 · 50%' in d['panel_text_persisted'] and '35%' in d['panel_text_persisted']
        and '减少动效 · 开' in d['panel_text_persisted'] and '静音 · 开' in d['panel_text_persisted'])
    add('D7 音量/静音场景无 JS 异常',
        not d['errors']['page_errors'] and not d['errors']['console_errors_unexpected'],
        f"pageErrors={len(d['errors']['page_errors'])} console={len(d['errors']['console_errors_unexpected'])}")

    # E/F. 降级
    for tag, res in [('E 音频缺失(404)', e), ('F 解码失败(200非音频)', f)]:
        add(f'{tag}1 SFX 文件全部失败并回退合成配方出声',
            len(res['audio']['files']['failed']) >= 18 and res['audio']['files']['loaded'] == 0
            and res['audio']['fallbackPlays'] >= 1 and res['peak_echo_fallback'] > 0.005,
            f"failed={len(res['audio']['files']['failed'])} fallbackPlays={res['audio']['fallbackPlays']} "
            f"peak={res['peak_echo_fallback']}")
        add(f'{tag}2 BGM 回退 startSynth 古琴并出声',
            bool(res['bgm'] and res['bgm'].get('synthFallback') and res['bgm'].get('playing')
                 and res['bgm'].get('rms', 0) > 0.001 and res['bgm'].get('failedTracks')),
            f"synthFallback={res['bgm'].get('synthFallback')} rms={res['bgm'].get('rms')} "
            f"failedTracks={res['bgm'].get('failedTracks')}")
        add(f'{tag}3 界面仍可操作（图鉴面板正常打开）',
            res['ui'].get('open') is True and res['ui'].get('textLen', 0) > 20 and res['ui'].get('hasTitle') is True,
            f"open={res['ui'].get('open')} textLen={res['ui'].get('textLen')}")
        add(f'{tag}4 无 JS 异常（故障符合预期）',
            not res['errors']['page_errors'] and not res['errors']['console_errors_unexpected'],
            f"pageErrors={len(res['errors']['page_errors'])} "
            f"unexpectedConsole={len(res['errors']['console_errors_unexpected'])} "
            f"expectedAudio404={res['errors']['console_errors_expected_audio_404']}")

    passed = sum(1 for x in report['checks'] if x['ok'])
    failed = len(report['checks']) - passed
    report['summary'] = {'pass': passed, 'fail': failed, 'total': len(report['checks']), 'ok': failed == 0}
    with open(os.path.join(OUT_DIR, 'c4-report.json'), 'w', encoding='utf-8') as fp:
        json.dump(report, fp, ensure_ascii=False, indent=2)
    print(f"\nSUMMARY {json.dumps(report['summary'], ensure_ascii=False)}")
    print('PASS=', report['summary']['ok'])
    raise SystemExit(0 if report['summary']['ok'] else 1)


if __name__ == '__main__':
    main()
