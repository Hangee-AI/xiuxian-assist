#!/usr/bin/env python3
"""W7-D7 玩法可达性 · 浏览器证据采集（真实 Chromium，1440×900 / 390×844）

用法（需先 `npm run build:all` 生成 dist/）：
    python3 docs/review/w7/D7/capture.py

产出：
    docs/review/w7/D7/shots/*.png       — D1/D3/D5/D2 可达状态截图（两视口 + 降级）
    docs/review/w7/D7/videos/*.mp4      — 两视口总览录屏（≤60s）
    docs/review/w7/D7/browser-evidence.json
"""
import os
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

PORT = 4197
BASE = f'http://127.0.0.1:{PORT}'
CHROME = '/opt/google/chrome/chrome'


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


class ReuseServer(socketserver.TCPServer):
    allow_reuse_address = True


httpd = ReuseServer(('127.0.0.1', PORT), functools.partial(QuietHandler, directory=str(DIST)))
threading.Thread(target=httpd.serve_forever, daemon=True).start()

EVIDENCE = {
    'target': 'W7-D7 玩法可达性验证',
    'baseUrl': BASE,
    'note': 'D1/D3/D5 在 dist/scenes.html；D2 在 dist/yujian.html（无头 SwiftShader 下云游时间轴用 __yujian.sim 推进，输入走真实键鼠）。',
    'viewports': {},
    'videos': {},
}


def hide_onboarding(page):
    page.evaluate("""() => {
      for (const id of ['fate-pick', 'first-run', 'first-run-next', 'act-card']) {
        const el = document.getElementById(id);
        if (el) { el.classList.remove('on'); el.hidden = true; el.style.display = 'none'; }
      }
    }""")


def new_scene_page(browser, w, h, settings=None, record_dir=None):
    settings = settings or {'reduceMotion': False, 'quality': 'high', 'flash': True}
    ctx_kwargs = {
        'viewport': {'width': w, 'height': h},
        'device_scale_factor': 1,
        'is_mobile': w <= 500,
        'has_touch': w <= 500,
    }
    if record_dir:
        ctx_kwargs['record_video_dir'] = str(record_dir)
        ctx_kwargs['record_video_size'] = {'width': w, 'height': h}
    ctx = browser.new_context(**ctx_kwargs)
    ctx.add_init_script(
        "try { localStorage.setItem('lingxu.settings.v1', JSON.stringify("
        + json.dumps(settings) + ")); } catch (e) {}"
    )
    page = ctx.new_page()
    errors = {'page': [], 'console': []}
    page.on('pageerror', lambda e: errors['page'].append(str(e)))
    page.on('console', lambda m: errors['console'].append(m.text)
            if m.type == 'error' and 'Failed to load resource' not in m.text else None)
    page.goto(BASE + '/scenes.html', wait_until='domcontentloaded')
    page.wait_for_function('!!window.__scene', timeout=15000)
    page.wait_for_timeout(900)
    hide_onboarding(page)
    return ctx, page, errors


def panel_metrics(page, sel):
    return page.evaluate("""(sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return {
        rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)],
        areaPct: +((r.width * r.height) / (innerWidth * innerHeight) * 100).toFixed(2),
        scrollW: document.documentElement.scrollWidth,
        innerW: innerWidth,
        overflowX: document.documentElement.scrollWidth > innerWidth,
      };
    }""", sel)


def d1_setup(page):
    page.evaluate("""() => {
      const st = window.__scene.state();
      if (!st.life) st.life = {};
      const l = st.life;
      l.year = 18; l.span = 80; l.realm = 0;
      l.flags = l.flags || {};
      l.bag = Object.assign({}, l.bag || {}, { pill: 1, charm: 1, herb: 3 });
      l.hp = l.hp || 100;
      st.spirit = st.spirit || { element: 'fire', subElement: 'wood', purity: 70, gradeKey: 'up', gradeHp: 112, traits: [] };
      for (const id of ['fate-pick', 'first-run', 'act-card']) {
        const el = document.getElementById(id);
        if (el) el.remove();
      }
      void window.__scene.cardDuel({
        key: 'sect_mate', trigger: 'sect',
        title: '有人来试剑', text: '来人把剑横在身前：“点到为止。”',
        meta: { embedded: false, trigger: 'sect' },
      });
      return true;
    }""")


def d1_click(page):
    return page.evaluate("""() => {
      const b = document.querySelector('#card-duel .cd-act:not([disabled])');
      if (b) { b.click(); return true; }
      return false;
    }""")


def capture_d1(browser, w, h, record=False):
    ctx, page, errors = new_scene_page(browser, w, h)
    try:
        d1_setup(page)
        page.wait_for_selector('#card-duel.on .cd-panel', timeout=6000)
        page.wait_for_timeout(350)
        info = {
            'panel': panel_metrics(page, '#card-duel .cd-panel'),
            'kicker': page.evaluate("document.querySelector('.cd-kicker')?.textContent || ''"),
            'buttons': page.evaluate("[...document.querySelectorAll('#card-duel .cd-act')].map(b => b.dataset.cd)"),
        }
        page.screenshot(path=str(SHOTS / f'{w}-d1-duel-start.png'))
        d1_click(page)
        page.wait_for_timeout(760)
        page.screenshot(path=str(SHOTS / f'{w}-d1-duel-round2.png'))
        info['round2'] = page.evaluate("document.querySelector('.cd-kicker')?.textContent || ''")
        for _ in range(6):
            if page.evaluate("!!document.querySelector('#card-duel .cd-result')"):
                break
            if not d1_click(page):
                break
            page.wait_for_timeout(700)
        page.wait_for_timeout(250)
        page.screenshot(path=str(SHOTS / f'{w}-d1-duel-result.png'))
        info['result'] = page.evaluate("document.querySelector('.cd-result')?.innerText?.replace(/\\s+/g, ' ').slice(0, 160) || ''")
        info['errors'] = errors
        return info
    finally:
        ctx.close()


def d3_setup(page):
    page.evaluate("""() => {
      const st = window.__scene.state();
      const l = st.life;
      l.year = 16; l.span = 80;
      l.bag.herb = 6; l.bag.blood = 4; l.bag.hide = 4; l.bag.bone = 4;
      l.fateCardSkipped = 1;
      st.spirit = { element: 'earth', subElement: 'wood', purity: 60, gradeKey: 'up', gradeHp: 112, traits: [] };
      l.alchemy = { crafts: 0, byLine: { dan: 0, fu: 0 }, made: {}, failed: {}, tries: {} };
      if (l.items) { l.items.p_liaoshang = 0; }
      const fp = document.getElementById('fate-pick'); if (fp) fp.remove();
      window.__scene.open('alchemy');
      return true;
    }""")


def capture_d3(browser, w, h):
    ctx, page, errors = new_scene_page(browser, w, h)
    try:
        d3_setup(page)
        page.wait_for_timeout(420)
        page.screenshot(path=str(SHOTS / f'{w}-d3-alchemy-list.png'))
        t0 = time.time()
        page.click('[data-alch-pick="r_liaoshang"]')
        page.wait_for_timeout(300)
        page.screenshot(path=str(SHOTS / f'{w}-d3-alchemy-heat.png'))
        page.click('[data-alch-craft="wen"]')
        page.wait_for_selector('#alch-feed-btn', timeout=4000)
        page.click('#alch-feed-btn')
        page.wait_for_selector('#alch-firebar', timeout=5000)
        page.wait_for_timeout(180)
        page.screenshot(path=str(SHOTS / f'{w}-d3-alchemy-firebar.png'))
        info = {
            'panel': panel_metrics(page, '#panel-root .panel'),
            'heatToFirebarMs': round((time.time() - t0) * 1000, 1),
            'stageText': page.evaluate("document.querySelector('.alch-stage-line')?.textContent || ''"),
            'errors': errors,
        }
        return info
    finally:
        ctx.close()


def d5_setup(page, realm=0, year=30, span=80):
    page.evaluate("""({ realm, year, span }) => {
      const st = window.__scene.state();
      const l = st.life;
      l.realm = realm; l.year = year; l.span = span;
      st.merit = 3000;
      l.dsl = Object.assign({}, l.dsl || {}, { done: 1 });
      st.tribulation = { ok: true, tries: 1 };
      l.heartDemon = 0;
      l.heartDemonQ = { done: { break: { qid: 'x', optionId: 'a', year } }, skipped: {}, history: [] };
      l.items = {};
      l.bag = Object.assign({}, l.bag || {}, { pill: 1 });
      l.pillGrade = '中品';
      l.flags = l.flags || {};
      for (const id of ['fate-pick', 'first-run', 'act-card']) {
        const el = document.getElementById(id);
        if (el) el.remove();
      }
    }""", {'realm': realm, 'year': year, 'span': span})


def d5_install_measure(page, ok=True):
    page.evaluate("""(ok) => {
      window.__bc = { start: null, end: null };
      const obs = new MutationObserver(() => {
        const el = document.getElementById('break-cine');
        if (el && window.__bc.start === null) window.__bc.start = performance.now();
        if (el && el.style.pointerEvents === 'none' && window.__bc.end === null) window.__bc.end = performance.now();
      });
      obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class'] });
      Math.random = ok ? () => 0.01 : () => 0.99;
    }""", ok)


def capture_d5(browser, w, h, settings=None, tag='d5-break-cine'):
    ctx, page, errors = new_scene_page(browser, w, h, settings=settings)
    try:
        d5_setup(page)
        page.evaluate("window.__scene.open('breakthrough')")
        page.wait_for_timeout(300)
        if tag == 'd5-break-cine':
            page.screenshot(path=str(SHOTS / f'{w}-d5-break-panel.png'))
        d5_install_measure(page, True)
        page.click('[data-break-mode="steady"]')
        page.wait_for_selector('#break-cine.on', timeout=3000)
        page.wait_for_timeout(1700 if tag != 'd5-break-cine' else 3200)
        page.screenshot(path=str(SHOTS / f'{w}-{tag}.png'))
        info = page.evaluate("""() => {
          const el = document.getElementById('break-cine');
          if (!el) return null;
          return {
            cls: el.className,
            blockMsAttr: +el.dataset.blockMs,
            reduced: el.dataset.reduced,
            low: el.dataset.low,
            flash: el.dataset.flash,
            scrollW: document.documentElement.scrollWidth,
            innerW: innerWidth,
          };
        }""")
        page.wait_for_function('window.__bc && window.__bc.end !== null', timeout=8000)
        page.wait_for_function('!document.getElementById("break-cine")', timeout=3000)
        block = page.evaluate('window.__bc')
        block_ms = round(block['end'] - block['start'], 1) if block['start'] is not None and block['end'] is not None else None
        info.update({'measuredBlockMs': block_ms, 'withinCap': block_ms is not None and block_ms <= 5000, 'errors': errors})
        return info
    finally:
        ctx.close()


def new_yujian_page(browser, w, h, settings=None, record_dir=None):
    ctx_kwargs = {'viewport': {'width': w, 'height': h}}
    if record_dir:
        ctx_kwargs['record_video_dir'] = str(record_dir)
        ctx_kwargs['record_video_size'] = {'width': w, 'height': h}
    ctx = browser.new_context(**ctx_kwargs)
    if settings:
        ctx.add_init_script("try { localStorage.setItem('lingxu.settings.v1', " + json.dumps(json.dumps(settings)) + "); } catch (e) {}")
    page = ctx.new_page()
    errors = {'page': [], 'console': []}
    page.on('pageerror', lambda e: errors['page'].append(str(e)))
    page.on('console', lambda m: errors['console'].append(m.text)
            if m.type == 'error' and 'Failed to load resource' not in m.text else None)
    page.goto(BASE + '/yujian.html', wait_until='domcontentloaded')
    page.wait_for_function('window.__yujian && window.__yujian.ready', timeout=60000)
    page.wait_for_timeout(150)
    return ctx, page, errors


def yj_ui(page):
    return page.evaluate("""() => {
      const panel = document.querySelector('.duel-panel');
      const r = panel ? panel.getBoundingClientRect() : null;
      const duel = document.getElementById('duel');
      return {
        panelAreaPct: r ? +((r.width * r.height) / (innerWidth * innerHeight) * 100).toFixed(2) : null,
        panelRect: r ? [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] : null,
        reduced: duel ? duel.dataset.reduced : null,
        phase: duel ? duel.dataset.phase : null,
        scrollW: document.documentElement.scrollWidth,
        innerW: innerWidth,
        overflowX: document.documentElement.scrollWidth > innerWidth,
      };
    }""")


def yj_advance_hittable(page):
    return page.evaluate("""() => {
      for (let i = 0; i < 500; i++) {
        const info = window.__yujian.duelInfo();
        if (!info) return null;
        if (info.phase === 'result') return info;
        const r = info.round - 1;
        if (info.inWindow && !info.hitRounds[r]) return info;
        window.__yujian.sim(0.05);
      }
      return window.__yujian.duelInfo();
    }""")


def yj_advance_result(page):
    return page.evaluate("""() => {
      for (let i = 0; i < 700; i++) {
        const info = window.__yujian.duelInfo();
        if (!info) return null;
        if (info.phase === 'result') return info;
        window.__yujian.sim(0.05);
      }
      return window.__yujian.duelInfo();
    }""")


def yj_play_win(page):
    hits = []
    for n in range(3):
        yj_advance_hittable(page)
        if n == 1:
            box = page.evaluate("""() => { const p = document.querySelector('.duel-panel'); const r = p.getBoundingClientRect(); return { x: innerWidth * 0.5, y: innerHeight * 0.34 }; }""")
            page.mouse.click(box['x'], box['y'])
            mode = 'click'
        else:
            page.keyboard.press('Space')
            mode = 'space'
        page.wait_for_timeout(50)
        st = page.evaluate('window.__yujian.duelInfo()')
        hits.append({'n': n + 1, 'mode': mode, 'elapsedMs': st.get('elapsedMs'), 'hits': st.get('hits'), 'phase': st.get('phase')})
    res = yj_advance_result(page)
    return hits, res


def capture_d2(browser, w, h, settings=None, tag='d2-duel'):
    ctx, page, errors = new_yujian_page(browser, w, h, settings=settings)
    try:
        at = page.evaluate("window.__yujian.gotoDuel('gate')")
        page.wait_for_timeout(150)
        page.screenshot(path=str(SHOTS / f'{w}-{tag}-approach.png'))
        page.keyboard.press('Space')
        page.wait_for_timeout(100)
        yj_advance_hittable(page)
        page.wait_for_timeout(120)
        ui_window = yj_ui(page)
        page.screenshot(path=str(SHOTS / f'{w}-{tag}-window.png'))
        hits, res = yj_play_win(page)
        page.wait_for_timeout(120)
        page.screenshot(path=str(SHOTS / f'{w}-{tag}-win.png'))
        ui_win = yj_ui(page)
        info = {
            'duelId': at.get('id') if isinstance(at, dict) else at,
            'zone': at.get('zone') if isinstance(at, dict) else None,
            'uiWindow': ui_window,
            'uiWin': ui_win,
            'hits': hits,
            'final': {k: res.get(k) for k in ('outcome', 'hits', 'misses', 'elapsedMs', 'reduced')},
            'errors': errors,
        }
        return info
    finally:
        ctx.close()


def record_run(browser, w, h):
    raw_dir = VIDEOS / f'_raw_{w}'
    if raw_dir.exists():
        shutil.rmtree(raw_dir)
    raw_dir.mkdir(parents=True, exist_ok=True)
    settings = {'reduceMotion': False, 'quality': 'high', 'flash': True}
    ctx, page, errors = new_scene_page(browser, w, h, settings=settings, record_dir=raw_dir)
    steps = []
    try:
        # D1
        d1_setup(page)
        page.wait_for_selector('#card-duel.on .cd-panel', timeout=6000)
        page.wait_for_timeout(700)
        d1_click(page)
        page.wait_for_timeout(800)
        page.screenshot(path=str(SHOTS / f'{w}-d1-duel-round2.png'))
        for _ in range(5):
            if page.evaluate("!!document.querySelector('#card-duel .cd-result')"):
                break
            if not d1_click(page):
                break
            page.wait_for_timeout(650)
        page.wait_for_timeout(300)
        steps.append('D1')
        # reload for D3
        page.evaluate("localStorage.removeItem('lingxu.save.v1')")
        page.reload(wait_until='domcontentloaded')
        page.wait_for_function('!!window.__scene', timeout=15000)
        page.wait_for_timeout(900)
        hide_onboarding(page)
        d3_setup(page)
        page.wait_for_timeout(350)
        page.click('[data-alch-pick="r_liaoshang"]')
        page.wait_for_timeout(280)
        page.click('[data-alch-craft="wen"]')
        page.wait_for_selector('#alch-feed-btn', timeout=4000)
        page.click('#alch-feed-btn')
        page.wait_for_selector('#alch-firebar', timeout=5000)
        page.wait_for_timeout(900)
        steps.append('D3')
        # reload for D5
        page.evaluate("localStorage.removeItem('lingxu.save.v1')")
        page.reload(wait_until='domcontentloaded')
        page.wait_for_function('!!window.__scene', timeout=15000)
        page.wait_for_timeout(900)
        hide_onboarding(page)
        d5_setup(page)
        page.evaluate("window.__scene.open('breakthrough')")
        page.wait_for_timeout(350)
        d5_install_measure(page, True)
        page.click('[data-break-mode="steady"]')
        page.wait_for_selector('#break-cine.on', timeout=3000)
        page.wait_for_timeout(3800)
        page.wait_for_function('window.__bc && window.__bc.end !== null', timeout=8000)
        steps.append('D5')
    finally:
        pass
    try:
        # D2: goto yujian in same page/context (record_video still running)
        page.goto(BASE + '/yujian.html', wait_until='domcontentloaded')
        page.wait_for_function('window.__yujian && window.__yujian.ready', timeout=60000)
        page.wait_for_timeout(200)
        page.evaluate("window.__yujian.gotoDuel('gate')")
        page.wait_for_timeout(300)
        page.keyboard.press('Space')
        page.wait_for_timeout(120)
        yj_advance_hittable(page)
        page.wait_for_timeout(500)
        yj_play_win(page)
        page.wait_for_timeout(1400)
        steps.append('D2')
        video = page.video
    finally:
        ctx.close()
    raw_path = Path(video.path())
    stem = f'D7-reach-{w}'
    webm = VIDEOS / f'{stem}.webm'
    mp4 = VIDEOS / f'{stem}.mp4'
    shutil.copyfile(raw_path, webm)
    shutil.rmtree(raw_dir, ignore_errors=True)
    ff = shutil.which('ffmpeg')
    raw_probe = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', str(webm)],
                               capture_output=True, text=True)
    try:
        raw_dur = float(raw_probe.stdout.strip())
    except Exception:
        raw_dur = 0.0
    trim = {'start': 0.0, 'duration': raw_dur}
    cmd = [ff, '-y']
    if raw_dur > 60:
        keep = 59.5
        start = max(0.0, raw_dur - keep)
        trim = {'start': round(start, 2), 'duration': round(keep, 2)}
        cmd += ['-ss', f'{start:.2f}', '-t', f'{keep}']
    cmd += ['-i', str(webm), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'veryfast', '-crf', '28',
            '-movflags', '+faststart', str(mp4)]
    if ff:
        subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    probe = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration,size', '-of', 'json', str(mp4)],
                           capture_output=True, text=True)
    try:
        pr = json.loads(probe.stdout)
    except Exception:
        pr = None
    return {
        'file': f'videos/{mp4.name}' if mp4.exists() else f'videos/{webm.name}',
        'steps': steps,
        'rawDuration': round(raw_dur, 2),
        'trim': trim,
        'probe': pr,
        'errors': errors,
    }


def main():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=True, executable_path=CHROME, args=['--no-sandbox'])
        for w, h in [(1440, 900), (390, 844)]:
            key = f'{w}x{h}'
            print('capture', key, flush=True)
            vp = {}
            vp['d1'] = capture_d1(browser, w, h)
            print('  d1 ok', flush=True)
            vp['d3'] = capture_d3(browser, w, h)
            print('  d3 ok', flush=True)
            vp['d5'] = capture_d5(browser, w, h)
            print('  d5 ok', flush=True)
            vp['d5_reduced'] = capture_d5(browser, w, h, settings={'reduceMotion': True, 'quality': 'high', 'flash': True}, tag='d5-break-reduced')
            print('  d5_reduced ok', flush=True)
            vp['d5_low'] = capture_d5(browser, w, h, settings={'reduceMotion': False, 'quality': 'low', 'flash': True}, tag='d5-break-low')
            print('  d5_low ok', flush=True)
            vp['d2'] = capture_d2(browser, w, h)
            print('  d2 ok', flush=True)
            vp['d2_reduced'] = capture_d2(browser, w, h, settings={'reduceMotion': True, 'quality': 'high'}, tag='d2-duel-reduced')
            print('  d2_reduced ok', flush=True)
            vp['d2_low'] = capture_d2(browser, w, h, settings={'reduceMotion': False, 'quality': 'low'}, tag='d2-duel-low')
            print('  d2_low ok', flush=True)
            EVIDENCE['viewports'][key] = vp
            (HERE / 'browser-evidence.json').write_text(json.dumps(EVIDENCE, ensure_ascii=False, indent=2), encoding='utf-8')
            print('  video', key, flush=True)
            EVIDENCE['videos'][key] = record_run(browser, w, h)
            (HERE / 'browser-evidence.json').write_text(json.dumps(EVIDENCE, ensure_ascii=False, indent=2), encoding='utf-8')
        browser.close()
    print(json.dumps({
        'viewports': {
            k: {
                'd1PanelPct': v['d1']['panel']['areaPct'],
                'd3HeatMs': v['d3']['heatToFirebarMs'],
                'd5BlockMs': v['d5']['measuredBlockMs'],
                'd5ReducedBlockMs': v['d5_reduced']['measuredBlockMs'],
                'd5LowBlockMs': v['d5_low']['measuredBlockMs'],
                'd2WindowPct': v['d2']['uiWindow']['panelAreaPct'],
                'd2Final': v['d2']['final'],
                'd2ReducedPct': v['d2_reduced']['uiWindow']['panelAreaPct'],
                'd2LowPct': v['d2_low']['uiWindow']['panelAreaPct'],
            } for k, v in EVIDENCE['viewports'].items()
        },
        'videos': {k: {'file': v['file'], 'rawDuration': v['rawDuration'], 'trim': v['trim']} for k, v in EVIDENCE['videos'].items()},
    }, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
