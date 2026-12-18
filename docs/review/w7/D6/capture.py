#!/usr/bin/env python3
"""W7-D6 后山/云游入口前置 · 证据采集（真实 Chromium 点击 + 截图 + 录屏 + 耗时/遮挡度量）

用法（需先 build:all 产出 dist/）：
    python3 docs/review/w7/D6/capture.py

产出：
    docs/review/w7/D6/shots/*.png
    docs/review/w7/D6/videos/1440-d6-flow.mp4 / 390-d6-flow.mp4
    docs/review/w7/D6/browser-evidence.json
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

PORT = 4196
BASE = f'http://127.0.0.1:{PORT}'
CHROME = '/opt/google/chrome/chrome'

ALL_TIPS = ['actions', 'ledger', 'gift', 'break', 'alchemy', 'yujian', 'backhill']


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


class ReuseServer(socketserver.TCPServer):
    allow_reuse_address = True


httpd = ReuseServer(('127.0.0.1', PORT), functools.partial(QuietHandler, directory=str(DIST)))
threading.Thread(target=httpd.serve_forever, daemon=True).start()


def hide_onboarding(page):
    page.evaluate("""() => {
      try {
        const st = window.__scene && window.__scene.state && window.__scene.state();
        if (st && st.life) st.life.fateCardSkipped = true;
      } catch (e) {}
      for (const id of ['fate-pick', 'first-run', 'first-run-next', 'act-card', 'opening']) {
        const el = document.getElementById(id);
        if (el) { el.classList.remove('on'); el.hidden = true; el.style.display = 'none'; }
      }
      document.body.classList.remove('first-run', 'opening');
    }""")


def new_page(browser, width, height, settings=None, hour_done=None, video_dir=None,
             url='scenes.html?scene=map'):
    settings = settings or {'reduceMotion': False, 'quality': 'high'}
    done = {k: 1 for k in ALL_TIPS}
    if hour_done:
        done = dict(hour_done)
    hour = {'v': 1, 'done': done, 'introDone': True, 'earlyClosed': True}
    init = (
        "try {"
        f" localStorage.setItem('lingxu.settings.v1', {json.dumps(json.dumps(settings))});"
        f" localStorage.setItem('lingxu.hour.v1', {json.dumps(json.dumps(hour))});"
        " localStorage.setItem('lingxu.opened', '1');"
        f" localStorage.setItem('lingxu.guide.v2', {json.dumps(json.dumps({'v': 2, 'skipped': True, 'done': True, 'seen': True, 'step': 'done', 'at': 1}))});"
        " } catch (e) {}"
    )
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
    ctx.add_init_script(init)
    page = ctx.new_page()
    errors = {'page': [], 'console': []}
    page.on('pageerror', lambda e: errors['page'].append(str(e)))
    page.on('console', lambda m: errors['console'].append(m.text)
            if m.type == 'error' and 'Failed to load resource' not in m.text else None)
    page.goto(f'{BASE}/{url}', wait_until='domcontentloaded')
    page.wait_for_function('!!window.__scene', timeout=15000)
    page.wait_for_timeout(700)
    hide_onboarding(page)
    return ctx, page, errors


def open_plaza_roll(page):
    """在宗门广场面板按一次测灵石：真实的 16 岁测灵根流程，之后应出现后山引导。"""
    page.evaluate("window.__scene.open('gate')")
    page.wait_for_selector('.panel #roll', timeout=4000)
    page.wait_for_timeout(180)
    timing = page.evaluate("""() => {
      const t0 = performance.now();
      document.getElementById('roll').click();
      const t1 = performance.now();
      return { clickMs: +(t1 - t0).toFixed(2) };
    }""")
    page.wait_for_selector('.hour-tip[data-hour-tip="backhill"]', timeout=4000)
    # 等测灵根 toast（1.8s）收掉再截图，画面只留面板与引导
    page.wait_for_timeout(2000)
    return timing


def show_cloud_hint(page, auto=False):
    """把年份拨到 18，在舆图上等一次云游提示（走 syncHud → syncHourGuide）。"""
    page.evaluate("""() => {
      const st = window.__scene.state();
      st.life.year = 18;
      // 18 岁的择路兜底卡会盖住云游提示；这里先落定路线，单测入口提示本身
      st.life.way = 'sword';
    }""")
    res = page.evaluate("""(auto) => new Promise((resolve) => {
      const t0 = performance.now();
      window.__cloud = { shownAt: null, hiddenAt: null };
      const check = () => {
        const card = document.querySelector('#hour-guide:not([hidden]) .hg-card');
        if (card && window.__cloud.shownAt === null) {
          window.__cloud.shownAt = performance.now();
          if (!auto) resolve({ appearMs: +(window.__cloud.shownAt - t0).toFixed(2) });
        }
      };
      const obs = new MutationObserver(check);
      obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
      if (auto) {
        const timer = setInterval(() => {
          const guide = document.getElementById('hour-guide');
          if (window.__cloud.shownAt !== null && guide && guide.hidden) {
            window.__cloud.hiddenAt = performance.now();
            clearInterval(timer); obs.disconnect();
            resolve({
              appearMs: +(window.__cloud.shownAt - t0).toFixed(2),
              autoDismissMs: +(window.__cloud.hiddenAt - window.__cloud.shownAt).toFixed(2),
            });
          }
        }, 30);
      }
      window.__scene.render('map');
      setTimeout(() => { if (!auto && window.__cloud.shownAt === null) resolve({ appearMs: null }); }, 4000);
    })""", auto)
    if not auto:
        page.wait_for_selector('#hour-guide:not([hidden]) .hg-card', timeout=4000)
        page.wait_for_timeout(160)
    return res


def rect_info(page, sel):
    return page.evaluate("""(sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return {
        x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height),
        top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right),
        animationName: s.animationName,
        transitionDuration: s.transitionDuration,
        pointerEvents: s.pointerEvents,
        display: s.display,
        visibility: s.visibility,
        opacity: +Number(s.opacity).toFixed(3),
      };
    }""", sel)


def overlap(a, b):
    if not a or not b:
        return 0
    x = max(0, min(a['right'], b['right']) - max(a['left'], b['left']))
    y = max(0, min(a['bottom'], b['bottom']) - max(a['top'], b['top']))
    return x * y


def base_doc_metrics(page):
    return page.evaluate("""() => ({
      innerW: innerWidth, innerH: innerHeight,
      scrollW: document.documentElement.scrollWidth,
      scrollH: document.documentElement.scrollHeight,
      bodyCls: document.body.className,
      htmlMotion: document.documentElement.dataset.motion || '',
      htmlContrast: document.documentElement.dataset.contrast || '',
      qualityRoot: document.documentElement.dataset.quality || '',
    })""")


def read_tip(page, sel):
    return page.evaluate("""(sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      return {
        text: (el.innerText || '').replace(/\\s+/g, ' ').trim(),
        html: el.innerHTML.slice(0, 800),
        closeBtn: !!el.querySelector('[data-hour-tip-close]'),
        goBtn: el.querySelector('[data-hour-tip-go]')?.innerText?.trim() || '',
      };
    }""", sel)


def plaza_scenario(browser, width, height, name_suffix, settings=None, take_shot=True,
                   test_close=True, test_cta=False):
    hour_done = {k: 1 for k in ALL_TIPS if k != 'backhill'}
    ctx, page, errors = new_page(browser, width, height, settings=settings, hour_done=hour_done,
                                url='scenes.html?scene=plaza')
    try:
        timing = open_plaza_roll(page)
        tip = read_tip(page, '.hour-tip[data-hour-tip="backhill"]')
        tip_rect = rect_info(page, '.hour-tip[data-hour-tip="backhill"]')
        panel_rect = rect_info(page, '#panel-root .panel')
        go_rect = rect_info(page, '.hour-tip-go')
        doc = base_doc_metrics(page)
        if take_shot:
            page.screenshot(path=str(SHOTS / f'{width}-{name_suffix}.png'))
        out = {
            'viewport': [width, height],
            'scenario': name_suffix,
            'settings': settings or {'reduceMotion': False, 'quality': 'high'},
            'appearTiming': timing,
            'tip': tip,
            'tipRect': tip_rect,
            'panelRect': panel_rect,
            'goRect': go_rect,
            'doc': doc,
            'doneAfterShow': page.evaluate("JSON.parse(localStorage.getItem('lingxu.hour.v1')||'{}').done || {}"),
            'pageErrors': errors['page'],
            'consoleErrors': errors['console'],
        }
        if test_close:
            closeTiming = page.evaluate("""() => {
              const btn = document.querySelector('.hour-tip[data-hour-tip="backhill"] [data-hour-tip-close]');
              const t0 = performance.now();
              btn.click();
              const tipGone = !document.querySelector('.hour-tip[data-hour-tip="backhill"]');
              return { closeMs: +(performance.now() - t0).toFixed(2), tipGone };
            }""")
            out['closeTiming'] = closeTiming
            out['doneAfterClose'] = page.evaluate("JSON.parse(localStorage.getItem('lingxu.hour.v1')||'{}').done || {}")
            page.evaluate("window.__scene.open('gate')")
            page.wait_for_timeout(220)
            out['tipOnReopen'] = page.locator('.hour-tip[data-hour-tip="backhill"]').count()
            out['dueAfterClose'] = page.evaluate("window.__entryGuides.due()")
        if test_cta:
            cta = page.evaluate("""() => {
              const btn = document.querySelector('.hour-tip-go');
              const t0 = performance.now();
              btn.click();
              const done = JSON.parse(localStorage.getItem('lingxu.hour.v1') || '{}').done || {};
              return { clickMs: +(performance.now() - t0).toFixed(2), done };
            }""")
            page.wait_for_url(lambda u: '/shijing.html' in u, timeout=6000, wait_until='commit')
            out['ctaTiming'] = cta
            out['ctaUrl'] = page.url
            out['ctaDone'] = cta.get('done', {})
        return out
    finally:
        ctx.close()


def cloud_scenario(browser, width, height, name_suffix, settings=None, take_shot=True,
                   auto_measure=False, test_close=True):
    hour_done = {k: 1 for k in ALL_TIPS if k != 'yujian'}
    ctx, page, errors = new_page(browser, width, height, settings=settings, hour_done=hour_done,
                                url='scenes.html?scene=map')
    try:
        if auto_measure:
            # auto=False 时由 show_cloud_hint 内部走 render('map')；auto=True 额外等 14 秒自收
            res = show_cloud_hint(page, auto=True)
            out = {
                'viewport': [width, height],
                'scenario': name_suffix,
                'settings': settings or {'reduceMotion': False, 'quality': 'high'},
                'appearTiming': res,
                'tip': {'text': page.evaluate("window.__entryGuides && window.__entryGuides.yujian.text"), 'autoDismissed': True},
                'doc': base_doc_metrics(page),
                'pageErrors': errors['page'],
                'consoleErrors': errors['console'],
            }
            # 自收后再刷一次，确认不会重播
            page.evaluate("window.__hourGuide.refresh()")
            page.wait_for_timeout(300)
            out['tipAfterAutoDismiss'] = page.locator('#hour-guide:not([hidden]) .hg-card').count()
            out['doneAfterAuto'] = page.evaluate("JSON.parse(localStorage.getItem('lingxu.hour.v1')||'{}').done || {}")
            return out
        res = show_cloud_hint(page)
        tip = read_tip(page, '#hour-guide .hg-card')
        guide_rect = rect_info(page, '#hour-guide')
        card_rect = rect_info(page, '#hour-guide .hg-card')
        dock_rect = rect_info(page, '#map-dock')
        ok_btn = rect_info(page, '#hour-guide #hg-ok')
        x_btn = rect_info(page, '#hour-guide #hg-x')
        doc = base_doc_metrics(page)
        if take_shot:
            # 等 18 岁成就/提示 toast 收掉再截图，画面只留舆图与云游提示
            page.wait_for_timeout(2700)
            page.screenshot(path=str(SHOTS / f'{width}-{name_suffix}.png'))
        out = {
            'viewport': [width, height],
            'scenario': name_suffix,
            'settings': settings or {'reduceMotion': False, 'quality': 'high'},
            'appearTiming': res,
            'tip': tip,
            'guideRect': guide_rect,
            'cardRect': card_rect,
            'dockRect': dock_rect,
            'okBtn': ok_btn,
            'xBtn': x_btn,
            'overlapDockPx': overlap(guide_rect, dock_rect),
            'coveragePct': round(100 * (card_rect['w'] * card_rect['h']) / (doc['innerW'] * doc['innerH']), 2) if card_rect and doc['innerW'] else None,
            'doc': doc,
            'underlyingAtCenter': page.evaluate("""() => {
              const c = document.querySelector('#hour-guide .hg-card');
              if (!c) return null;
              const r = c.getBoundingClientRect();
              const el = document.elementFromPoint(r.left + r.width / 2, r.top + 8);
              return el ? { tag: el.tagName, id: el.id, cls: el.className } : null;
            }"""),
            'pageErrors': errors['page'],
            'consoleErrors': errors['console'],
        }
        if test_close:
            closeTiming = page.evaluate("""() => {
              const btn = document.querySelector('#hour-guide #hg-ok');
              const t0 = performance.now();
              btn.click();
              const hidden = document.getElementById('hour-guide').hidden;
              return { closeMs: +(performance.now() - t0).toFixed(2), hidden };
            }""")
            out['closeTiming'] = closeTiming
            out['doneAfterClose'] = page.evaluate("JSON.parse(localStorage.getItem('lingxu.hour.v1')||'{}').done || {}")
            page.evaluate("window.__hourGuide.refresh()")
            page.wait_for_timeout(300)
            out['tipAfterRefresh'] = page.locator('#hour-guide:not([hidden]) .hg-card').count()
            out['dueAfterClose'] = page.evaluate("window.__entryGuides.due()")
        return out
    finally:
        ctx.close()


def more_entries_scenario(browser, width, height):
    hour_done = {k: 1 for k in ALL_TIPS}
    ctx, page, errors = new_page(browser, width, height, hour_done=hour_done, url='scenes.html?scene=map')
    try:
        page.click('#btn-more')
        page.wait_for_selector('#hud-more:not([hidden])', timeout=3000)
        page.wait_for_timeout(160)
        page.screenshot(path=str(SHOTS / f'{width}-more-entries.png'))
        info = page.evaluate("""() => {
          const box = document.getElementById('hud-more');
          const pick = (id) => {
            const el = document.getElementById(id);
            if (!el) return null;
            const r = el.getBoundingClientRect();
            const s = getComputedStyle(el);
            return { text: el.innerText.trim(), visible: !!(r.width && r.height) && s.visibility !== 'hidden' && s.display !== 'none',
              rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] };
          };
          const r = box.getBoundingClientRect();
          return {
            drawer: { rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], scrollH: box.scrollHeight, clientH: box.clientHeight },
            shijing: pick('btn-shijing'), yujian: pick('btn-yujian'),
            allIds: [...box.querySelectorAll('button')].map((b) => b.id),
          };
        }""")
        info['viewport'] = [width, height]
        info['doc'] = base_doc_metrics(page)
        info['pageErrors'] = errors['page']
        info['consoleErrors'] = errors['console']
        return info
    finally:
        ctx.close()


def entry_nav_scenario(browser, width, height, btn_id, expect_part):
    hour_done = {k: 1 for k in ALL_TIPS}
    ctx, page, errors = new_page(browser, width, height, hour_done=hour_done, url='scenes.html?scene=map')
    try:
        page.click('#btn-more')
        page.wait_for_selector('#hud-more:not([hidden])', timeout=3000)
        page.click(f'#{btn_id}')
        page.wait_for_url(lambda u: expect_part in u, timeout=6000, wait_until='commit')
        return {
            'viewport': [width, height],
            'button': btn_id,
            'url': page.url,
            'ok': expect_part in page.url,
            'pageErrors': errors['page'],
            'consoleErrors': errors['console'],
        }
    finally:
        ctx.close()


def record_viewport(browser, width, height, filename):
    hour_done = {k: 1 for k in ALL_TIPS if k not in ('yujian', 'backhill')}
    raw_dir = VIDEOS / f'_raw_{width}'
    if raw_dir.exists():
        shutil.rmtree(raw_dir)
    raw_dir.mkdir(parents=True, exist_ok=True)
    ctx, page, errors = new_page(browser, width, height, hour_done=hour_done,
                                video_dir=raw_dir, url='scenes.html?scene=map')
    try:
        # 1) 更多抽屉：后山/云游两处常驻入口
        page.click('#btn-more')
        page.wait_for_timeout(900)
        page.click('#btn-more')
        page.wait_for_timeout(250)
        # 2) 18 岁云游提示
        show_cloud_hint(page)
        page.wait_for_timeout(1300)
        page.click('#hour-guide #hg-ok')
        page.wait_for_timeout(350)
        # 3) 16 岁宗门广场测灵根 → 后山引导 → 去后山
        page.goto(f'{BASE}/scenes.html?scene=plaza', wait_until='domcontentloaded')
        page.wait_for_function('!!window.__scene', timeout=15000)
        page.wait_for_timeout(700)
        hide_onboarding(page)
        open_plaza_roll(page)
        page.wait_for_timeout(1600)
        page.evaluate("document.querySelector('.hour-tip-go')?.click()")
        page.wait_for_timeout(1200)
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
        'bytes': (mp4 if mp4.exists() else webm).stat().st_size,
        'pageErrors': errors['page'],
        'consoleErrors': errors['console'],
    }


def main():
    results = {'plaza': [], 'cloud': [], 'more': [], 'nav': [], 'reduced': [], 'low': []}
    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=True, executable_path=CHROME, args=['--no-sandbox'])
        try:
            for w, h in [(1440, 900), (390, 844)]:
                results['plaza'].append(plaza_scenario(browser, w, h, 'plaza-backhill-guide', test_close=True))
                results['cloud'].append(cloud_scenario(browser, w, h, 'cloud-hint-18', test_close=True))
                results['more'].append(more_entries_scenario(browser, w, h))
                results['nav'].append(entry_nav_scenario(browser, w, h, 'btn-yujian', 'yujian.html?from=more'))
                results['nav'].append(entry_nav_scenario(browser, w, h, 'btn-shijing', 'shijing.html?from=scenes'))
                # reduceMotion
                results['reduced'].append(plaza_scenario(
                    browser, w, h, 'plaza-guide-reduced',
                    settings={'reduceMotion': True, 'quality': 'high'}, test_close=False))
                results['reduced'].append(cloud_scenario(
                    browser, w, h, 'cloud-hint-reduced',
                    settings={'reduceMotion': True, 'quality': 'high'}, test_close=False))
                # 低画质
                results['low'].append(plaza_scenario(
                    browser, w, h, 'plaza-guide-low',
                    settings={'reduceMotion': False, 'quality': 'low'}, test_close=False))
                results['low'].append(cloud_scenario(
                    browser, w, h, 'cloud-hint-low',
                    settings={'reduceMotion': False, 'quality': 'low'}, test_close=False))
            # 后山引导「去后山」行动（两视口）
            for w, h in [(1440, 900), (390, 844)]:
                results['plaza'].append(plaza_scenario(
                    browser, w, h, 'plaza-guide-cta', test_close=False, test_cta=True))
            # 云游提示 14 秒自动收起实测（1440 一次）
            auto = cloud_scenario(browser, 1440, 900, 'cloud-hint-autodismiss', take_shot=False, auto_measure=True)
            results['cloud'].append(auto)
            # 录屏
            v1440 = record_viewport(browser, 1440, 900, '1440-d6-flow')
            v390 = record_viewport(browser, 390, 844, '390-d6-flow')
        finally:
            browser.close()

    all_scenarios = [r for k in ('plaza', 'cloud', 'reduced', 'low') for r in results[k]]
    assertions = {
        'plazaGuideAppearsBothViewports': all(
            r['tip'] and '后山' in r['tip']['text'] and r['tip']['goBtn'] == '去后山'
            for r in results['plaza'] if 'cta' not in r['scenario']),
        'plazaGuideCloseableOnceOnly': all(
            r.get('closeTiming', {}).get('tipGone') and r.get('doneAfterClose', {}).get('backhill') == 1
            and r.get('tipOnReopen') == 0
            for r in results['plaza'] if 'cta' not in r['scenario']),
        'plazaCtaNavigatesAndMarksDone': all(
            'shijing.html?from=scenes' in r.get('ctaUrl', '') and r.get('ctaDone', {}).get('backhill') == 1
            for r in results['plaza'] if 'cta' in r['scenario']),
        'cloudHintOnlyAt18': all(
            r['tip'] and '云游' in r['tip']['text'] and '更多' in r['tip']['text']
            for r in results['cloud'] if r['scenario'] != 'cloud-hint-autodismiss'),
        'cloudHintDismissOnce': all(
            r.get('closeTiming', {}).get('hidden') and r.get('doneAfterClose', {}).get('yujian') == 1
            and r.get('tipAfterRefresh') == 0
            for r in results['cloud'] if 'autodismiss' not in r['scenario']),
        'cloudAutoDismissTarget': any(
            r.get('appearTiming', {}).get('autoDismissMs') is not None
            and 13000 <= r['appearTiming']['autoDismissMs'] <= 15500
            for r in results['cloud'] if r['scenario'] == 'cloud-hint-autodismiss'),
        'moreEntriesAlwaysPresent': all(
            r['shijing'] and r['shijing']['visible'] and r['yujian'] and r['yujian']['visible']
            for r in results['more']),
        'moreEntriesNavigate': all(n['ok'] for n in results['nav']),
        'cloudDoesNotOverlapDock': all(
            r.get('overlapDockPx', 0) == 0 for r in results['cloud'] if r['scenario'] != 'cloud-hint-autodismiss'),
        'noHorizontalOverflow': all(
            r['doc']['scrollW'] <= r['doc']['innerW'] for r in all_scenarios if r.get('doc')),
        'noPageErrors': all(not r.get('pageErrors') for r in all_scenarios + results['more'] + results['nav']),
        'reducedMotionStaticVisible': all(
            r.get('tip') and (r.get('tipRect') or r.get('cardRect')) is not None
            and (r.get('tipRect') or r.get('cardRect'))['animationName'] == 'none'
            for r in results['reduced']),
        'lowQualityStaticVisible': all(
            'q-low' in r['doc']['bodyCls'] and r.get('tip') is not None
            for r in results['low']),
    }
    summary = {
        'generatedAt': time.strftime('%Y-%m-%d %H:%M:%S'),
        'base': BASE,
        'scenarios': results,
        'videos': [v1440, v390],
        'assertions': assertions,
    }
    (HERE / 'browser-evidence.json').write_text(
        json.dumps(summary, ensure_ascii=False, indent=2), encoding='utf-8')
    print(json.dumps({'assertions': assertions, 'videos': [v1440, v390]}, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
