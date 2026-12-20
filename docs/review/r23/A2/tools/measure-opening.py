#!/usr/bin/env python3
"""R-23 A2 · 开场节拍实测：首卡中位秒数 / 旁白与 amb / 跳过干净 / 二周目是否自动缩短。
用法：python3 docs/review/r23/A2/tools/measure-opening.py [--runs 3]
输出：docs/review/r23/A2/opening-metrics.json
"""
import argparse
import json
import statistics
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

from serve_dist import start_server

ROOT = Path(__file__).resolve().parents[5]
DIST = ROOT / 'dist'
OUT = ROOT / 'docs/review/r23/A2'
OUT.mkdir(parents=True, exist_ok=True)
CHROME = '/opt/google/chrome/chrome'

INIT = r"""
try {
  localStorage.setItem('lingxu.hint.yujian.v1', '1');
  localStorage.setItem('lingxu.legal.health.v1', '1');
  window.__audios = [];
  window.__absStarts = [];
  window.__acCreated = 0;
  window.__playLog = [];
  const OA = window.Audio;
  window.Audio = function (src) {
    const a = new OA(src);
    try { a.__src = String(src); } catch (e) {}
    window.__audios.push(a);
    return a;
  };
  window.Audio.prototype = OA.prototype;
  const op = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    try {
      window.__playLog.push({ src: String(this.currentSrc || this.src || '').split('/').pop(), at: Math.round(performance.now()) });
    } catch (e) {}
    return op.apply(this, arguments);
  };
  const OAC = window.AudioContext || window.webkitAudioContext;
  if (OAC) {
    const W = function (...args) {
      window.__acCreated += 1;
      const c = new OAC(...args);
      try {
        const obs = c.createBufferSource.bind(c);
        c.createBufferSource = function () {
          const s = obs();
          const st = s.start.bind(s);
          s.start = function (...a) {
            window.__absStarts.push({ at: Date.now() });
            return st(...a);
          };
          return s;
        };
      } catch (e) {}
      return c;
    };
    W.prototype = OAC.prototype;
    window.AudioContext = W;
    if (window.webkitAudioContext) window.webkitAudioContext = W;
  }
} catch (e) {}
"""

AUDIO_STATE = """() => ({
  audios: (window.__audios || []).map((a) => ({
    src: (a.__src || a.src || '').split('/').pop(),
    paused: a.paused,
    currentTime: Number((a.currentTime || 0).toFixed(2)),
    volume: Number((a.volume || 0).toFixed(3)),
    readyState: a.readyState,
    loop: a.loop,
  })),
  absStarts: (window.__absStarts || []).length,
  acCreated: window.__acCreated || 0,
  playLog: (window.__playLog || []).slice(-12),
})"""


def new_context(browser, width, height, mobile):
    ctx = browser.new_context(viewport={'width': width, 'height': height}, device_scale_factor=1,
                              is_mobile=mobile, has_touch=mobile)
    ctx.add_init_script(INIT)
    return ctx


def click_or_tap(page, selector, mobile):
    if mobile:
        page.tap(selector)
    else:
        page.click(selector)


def click_center(page, mobile, width, height):
    if mobile:
        page.touchscreen.tap(width // 2, height // 2)
    else:
        page.mouse.click(width // 2, height // 2)


def click_spot(page, mobile):
    # 随机奇遇面板若弹起先关掉
    if page.evaluate("!!document.querySelector('#panel-root.open')"):
        page.keyboard.press('Escape')
        page.wait_for_timeout(250)
    try:
        page.wait_for_selector('.spot.near', timeout=6000)
    except Exception:
        pass
    pos = page.evaluate("""() => {
      const els = [...document.querySelectorAll('.spot.near')];
      if (!els.length) return null;
      const r = els[0].getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2, label: els[0].textContent };
    }""")
    if not pos:
        return None
    if mobile:
        page.touchscreen.tap(pos['x'], pos['y'])
    else:
        page.mouse.click(pos['x'], pos['y'])
    return pos


def finish_to_first_card(page, mobile, t0, events, errs, reqfail):
    """从 scenes 首局身份面板点到首卡。"""
    page.wait_for_url('**/scenes.html?first=1', timeout=15000)
    events['scenes'] = round(time.perf_counter() - t0, 2)
    page.wait_for_selector('#first-run.on', timeout=15000)
    events['identity'] = round(time.perf_counter() - t0, 2)
    click_or_tap(page, '[data-fr-gender="男"]', mobile)
    click_or_tap(page, '#first-run-go', mobile)
    page.wait_for_selector('#panel-root.open .lx-card', timeout=15000)
    events['firstCard'] = round(time.perf_counter() - t0, 2)
    card_title = page.evaluate("(document.querySelector('#panel-root.open .lx-card')?.innerText || '').slice(0, 80)")
    return card_title


def full_run(browser, base, width, height, mobile, skip_mode=None, keep_open_after=False):
    """mode: None=完整；'tap-skip'=点击门槛上跳过；'video-skip'=进场中跳过。"""
    tag = f'{width}x{height}'
    ctx = new_context(browser, width, height, mobile)
    page = ctx.new_page()
    errs, reqfail = [], []
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.on('requestfailed', lambda r: reqfail.append(r.url))
    events = {}
    t0 = time.perf_counter()
    page.goto(base + '/', wait_until='load', timeout=60000)
    page.evaluate('document.fonts.ready')
    page.wait_for_selector('.intro-title', timeout=10000)
    page.wait_for_timeout(350)
    events['titleReady'] = round(time.perf_counter() - t0, 2)

    click_or_tap(page, '#menu-new', mobile)
    events['newClick'] = round(time.perf_counter() - t0, 2)
    page.wait_for_url('**/panorama.html?first=1', timeout=15000)
    page.wait_for_selector('#intro-tap-skip', timeout=15000)
    page.wait_for_timeout(200)
    events['panoramaTapGate'] = round(time.perf_counter() - t0, 2)
    tap_gate_present = True

    if skip_mode == 'tap-skip':
        if mobile:
            page.tap('#intro-tap-skip')
        else:
            page.click('#intro-tap-skip')
        events['skipClick'] = round(time.perf_counter() - t0, 2)
        page.wait_for_function("() => { const e=document.querySelector('#intro'); return !e || e.classList.contains('gone') || e.style.display === 'none'; }", timeout=8000)
        events['introGone'] = round(time.perf_counter() - t0, 2)
        page.wait_for_timeout(450)
        skip_audio = page.evaluate(AUDIO_STATE)
        spot = click_spot(page, mobile)
        events['spotClick'] = round(time.perf_counter() - t0, 2)
        card_title = finish_to_first_card(page, mobile, t0, events, errs, reqfail)
        data = {
            'mode': skip_mode, 'viewport': tag, 'events': events, 'audioAfterSkip': skip_audio,
            'spot': spot, 'cardTitle': card_title, 'pageErrors': list(errs), 'requestFailed': list(reqfail),
            'firstCardFromNewClickSec': round(events['firstCard'] - events['newClick'], 2),
            'firstCardAfterSkipClickSec': round(events['firstCard'] - events['skipClick'], 2),
        }
        if not keep_open_after:
            ctx.close()
        return data, ctx, page

    click_center(page, mobile, width, height)
    events['introStart'] = round(time.perf_counter() - t0, 2)
    page.wait_for_function("() => { const v=document.querySelector('#intro-video'); return v && v.currentTime > 0.4; }", timeout=12000)

    if skip_mode == 'video-skip':
        page.wait_for_timeout(1200)
        click_or_tap(page, '#intro-skip', mobile)
        events['skipClick'] = round(time.perf_counter() - t0, 2)
        page.wait_for_function("() => { const e=document.querySelector('#intro'); return !e || e.classList.contains('gone') || e.style.display === 'none'; }", timeout=8000)
        events['introGone'] = round(time.perf_counter() - t0, 2)
        page.wait_for_timeout(450)
        skip_audio = page.evaluate(AUDIO_STATE)
        spot = click_spot(page, mobile)
        events['spotClick'] = round(time.perf_counter() - t0, 2)
        card_title = finish_to_first_card(page, mobile, t0, events, errs, reqfail)
        data = {
            'mode': skip_mode, 'viewport': tag, 'events': events, 'audioAfterSkip': skip_audio,
            'spot': spot, 'cardTitle': card_title, 'pageErrors': list(errs), 'requestFailed': list(reqfail),
            'firstCardFromNewClickSec': round(events['firstCard'] - events['newClick'], 2),
            'firstCardAfterSkipClickSec': round(events['firstCard'] - events['skipClick'], 2),
        }
        if not keep_open_after:
            ctx.close()
        return data, ctx, page

    # 完整链路：A 段取音频态
    page.wait_for_timeout(2200)
    state_a = page.evaluate(AUDIO_STATE)
    src_a = page.evaluate("document.querySelector('#intro-video').src")
    page.wait_for_function("(s) => document.querySelector('#intro-video').src !== s", arg=src_a, timeout=18000)
    events['introBStart'] = round(time.perf_counter() - t0, 2)
    page.wait_for_timeout(1900)
    state_b = page.evaluate(AUDIO_STATE)
    page.wait_for_function("() => document.querySelector('#intro').style.display === 'none'", timeout=26000)
    events['introHidden'] = round(time.perf_counter() - t0, 2)
    state_end = page.evaluate(AUDIO_STATE)
    spot = click_spot(page, mobile)
    events['spotClick'] = round(time.perf_counter() - t0, 2)
    card_title = finish_to_first_card(page, mobile, t0, events, errs, reqfail)
    page.wait_for_timeout(500)
    state_card = page.evaluate(AUDIO_STATE)
    data = {
        'mode': 'full', 'viewport': tag, 'events': events,
        'audioDuringA': state_a, 'audioDuringB': state_b,
        'audioAfterIntro': state_end, 'audioAtFirstCard': state_card,
        'tapGatePresent': tap_gate_present, 'spot': spot, 'cardTitle': card_title,
        'pageErrors': list(errs), 'requestFailed': list(reqfail),
        'firstCardFromNewClickSec': round(events['firstCard'] - events['newClick'], 2),
        'firstCardAfterIntroStartSec': round(events['firstCard'] - events['introStart'], 2),
        'firstCardInclLoadSec': events['firstCard'],
        'introVideoDurationSec': round(events['introHidden'] - events['introStart'], 2),
        'panoDwellSec': round(events['introStart'] - events['panoramaTapGate'], 2),
    }
    if not keep_open_after:
        ctx.close()
    return data, ctx, page


def second_run_test(browser, base, width, height, mobile):
    """第一遍跑完整链路到首卡 → 回标题页再点新开一世（确认覆盖旧档）→ 测第二遍是否自动缩短。"""
    first, ctx, page = full_run(browser, base, width, height, mobile, keep_open_after=True)
    # 回标题页（同一 localStorage，已有命簿）
    page.goto(base + '/', wait_until='load', timeout=60000)
    page.evaluate('document.fonts.ready')
    page.wait_for_selector('#menu-new', timeout=10000)
    page.wait_for_timeout(350)
    save_state = page.evaluate("({ save: !!localStorage.getItem('lingxu.save.v1'), keys: Object.keys(localStorage).sort() })")
    t0 = time.perf_counter()
    events = {}
    click_or_tap(page, '#menu-new', mobile)
    if page.evaluate("!!document.querySelector('#title-confirm') && !document.querySelector('#title-confirm').hidden"):
        click_or_tap(page, '#confirm-new', mobile)
    events['newClick'] = round(time.perf_counter() - t0, 2)
    page.wait_for_url('**/panorama.html?first=1', timeout=15000)
    page.wait_for_timeout(600)
    has_tap_gate = page.evaluate("!!document.querySelector('#intro-tap-skip')")
    events['panoramaLoaded'] = round(time.perf_counter() - t0, 2)
    if has_tap_gate:
        click_center(page, mobile, width, height)
        events['introStart'] = round(time.perf_counter() - t0, 2)
        page.wait_for_function("() => { const v=document.querySelector('#intro-video'); return v && v.currentTime > 0.4; }", timeout=12000)
        src1 = page.evaluate("document.querySelector('#intro-video').src")
        page.wait_for_function("(s) => document.querySelector('#intro-video').src !== s", arg=src1, timeout=18000)
        events['introBStart'] = round(time.perf_counter() - t0, 2)
        page.wait_for_function("() => document.querySelector('#intro').style.display === 'none'", timeout=26000)
        events['introHidden'] = round(time.perf_counter() - t0, 2)
        errs, reqfail = [], []
        click_spot(page, mobile)
        events['spotClick'] = round(time.perf_counter() - t0, 2)
        card_title = finish_to_first_card(page, mobile, t0, events, errs, reqfail)
    else:
        card_title = None
    after_keys = page.evaluate("Object.keys(localStorage).sort()")
    result = {
        'viewport': f'{width}x{height}', 'firstRunFirstCardFromNewClickSec': first['firstCardFromNewClickSec'],
        'secondRunTapGatePresent': has_tap_gate, 'secondRunEvents': events,
        'secondRunFirstCardFromNewClickSec': round(events.get('firstCard', 0) - events['newClick'], 2) if 'firstCard' in events else None,
        'secondRunCardTitle': card_title, 'saveBeforeSecond': save_state,
        'keysAfterSecond': after_keys,
        'autoShortened': (not has_tap_gate) or ('firstCard' in events and (events['firstCard'] - events['newClick']) < first['firstCardFromNewClickSec'] * 0.6),
    }
    ctx.close()
    return result


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--runs', type=int, default=3)
    ap.add_argument('--only', default='', help='只重测某一视口（1920x1080 / 390x844），合并进已有 JSON')
    args = ap.parse_args()
    srv, base = start_server(DIST)
    prev = {}
    out_file = OUT / 'opening-metrics.json'
    if args.only and out_file.exists():
        prev = json.loads(out_file.read_text(encoding='utf-8'))
    out = {'base': base, 'runsPerViewport': args.runs, 'capturedAt': time.strftime('%Y-%m-%d %H:%M:%S'),
           'viewports': dict(prev.get('viewports', {})), 'skip': dict(prev.get('skip', {})),
           'secondRun': dict(prev.get('secondRun', {}))}
    targets = [(1920, 1080, False), (390, 844, True)]
    if args.only:
        targets = [t for t in targets if f'{t[0]}x{t[1]}' == args.only]
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--disable-gpu', '--autoplay-policy=no-user-gesture-required'])
        for width, height, mobile in targets:
            tag = f'{width}x{height}'
            runs = []
            for i in range(args.runs):
                d, _, _ = full_run(browser, base, width, height, mobile)
                runs.append(d)
                print(tag, 'full run', i + 1, 'firstCardFromNewClick', d['firstCardFromNewClickSec'],
                      'afterIntroStart', d['firstCardAfterIntroStartSec'], 'errors', len(d['pageErrors']))
            out['viewports'][tag] = {
                'runs': runs,
                'median': {
                    'firstCardFromNewClickSec': round(statistics.median([r['firstCardFromNewClickSec'] for r in runs]), 2),
                    'firstCardAfterIntroStartSec': round(statistics.median([r['firstCardAfterIntroStartSec'] for r in runs]), 2),
                    'firstCardInclLoadSec': round(statistics.median([r['firstCardInclLoadSec'] for r in runs]), 2),
                    'introVideoDurationSec': round(statistics.median([r['introVideoDurationSec'] for r in runs]), 2),
                },
                'allFirstCardFromNewClick': [r['firstCardFromNewClickSec'] for r in runs],
            }
            # 跳过路径
            for mode in ('tap-skip', 'video-skip'):
                d, _, _ = full_run(browser, base, width, height, mobile, skip_mode=mode)
                out['skip'][f'{tag}:{mode}'] = d
                print(tag, mode, 'firstCardFromNewClick', d['firstCardFromNewClickSec'],
                      'firstCardAfterSkip', d['firstCardAfterSkipClickSec'], 'errors', len(d['pageErrors']))
            # 二周目
            sr = second_run_test(browser, base, width, height, mobile)
            out['secondRun'][tag] = sr
            print(tag, 'second run autoShortened=', sr['autoShortened'],
                  'secondFirstCard=', sr['secondRunFirstCardFromNewClickSec'],
                  'tapGate=', sr['secondRunTapGatePresent'])
        browser.close()
    srv.shutdown()
    (OUT / 'opening-metrics.json').write_text(json.dumps(out, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print('wrote', OUT / 'opening-metrics.json')


if __name__ == '__main__':
    main()
