#!/usr/bin/env python3
"""W7-A1 序章 30 秒「入墟」· 真实浏览器验收。

用法：
    python3 docs/review/w7/A1/tools/verify-a1.py --root dist --out docs/review/w7/A1

--root 指向已构建站点的根目录（含 index.html / scenes.html / assets/）。
会给 --out 写 screenshots、a1-result.json 与 1440×900 录屏（ffmpeg 可用时转 mp4）。
"""
import argparse, functools, http.server, json, os, shutil, socketserver, subprocess, sys, threading, time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT_REPO = Path(__file__).resolve().parents[5]
KNOWN_404 = {'/assets/video/intro-a-poster.jpg', '/assets/hero/hero_face.png'}
CHROME = '/opt/google/chrome/chrome'


def launch(p):
    args = ['--no-sandbox', '--disable-dev-shm-usage']
    if os.path.exists(CHROME):
        return p.chromium.launch(executable_path=CHROME, headless=True, args=args)
    return p.chromium.launch(headless=True, args=args)


def make_server(root, port):
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    handler = functools.partial(Quiet, directory=str(root))
    class Reuse(socketserver.TCPServer):
        allow_reuse_address = True
    httpd = Reuse(('127.0.0.1', port), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def is_visible(page, sel):
    return page.evaluate("""(sel) => {
      const el = document.querySelector(sel);
      if (!el || el.hidden) return false;
      const r = el.getBoundingClientRect(), s = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && s.display !== 'none' && s.visibility !== 'hidden' && Number(s.opacity) > 0;
    }""", sel)


def clear_and_title(page, base):
    page.goto(base + '/', wait_until='domcontentloaded')
    page.wait_for_timeout(700)
    page.evaluate("localStorage.clear()")
    page.reload(wait_until='domcontentloaded')
    page.wait_for_timeout(850)


def click_new(page):
    page.evaluate("document.getElementById('menu-new').click()")


def handle_confirm(page):
    try:
        page.wait_for_timeout(150)
        page.evaluate("""(() => {
          const m = document.getElementById('title-confirm');
          if (m && !m.hidden) document.getElementById('confirm-new')?.click();
        })()""")
    except Exception:
        pass  # 已开始导航（新档无确认框），直接等 scenes 页


def run_viewport(browser, base, out, vw, vh, label):
    shots = out / 'shots'
    shots.mkdir(parents=True, exist_ok=True)
    errors, console_errors, bad_responses = [], [], []
    ctx = browser.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=1)
    page = ctx.new_page()
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: console_errors.append(m.text) if m.type == 'error' else None)
    page.on('response', lambda r: bad_responses.append((r.status, r.url)) if r.status >= 400 else None)

    clear_and_title(page, base)
    t0 = time.time()
    click_new(page)
    handle_confirm(page)
    page.wait_for_function("!!document.getElementById('lx-prologue')", timeout=10000)
    prologue_ms = round((time.time() - t0) * 1000)

    # 分镜截图：卷轴展开中 → 标题落定 → 旁白 → 尾句
    # 用页面内 startedAt 对齐时间轴，避免截图耗时把后续镜头推过 12.5s 收尾。
    def wait_elapsed(ms):
        rem = page.evaluate("(ms) => Math.max(0, ms - (performance.now() - (window.__prologue?.startedAt || performance.now())))", ms)
        if rem > 0:
            page.wait_for_timeout(rem)

    wait_elapsed(600)
    page.screenshot(path=str(shots / f'01-scroll-{vw}.png'))
    wait_elapsed(2300)
    page.screenshot(path=str(shots / f'02-title-{vw}.png'))
    wait_elapsed(8600)
    page.screenshot(path=str(shots / f'03-narration-{vw}.png'))
    wait_elapsed(11400)
    page.screenshot(path=str(shots / f'04-endline-{vw}.png'))

    page.wait_for_function("!!document.querySelector('#first-run:not([hidden]) [data-fr-gender]')", timeout=20000)
    first_choice_ms = round((time.time() - t0) * 1000)
    page.wait_for_timeout(450)
    page.screenshot(path=str(shots / f'05-first-run-{vw}.png'))

    info = page.evaluate("""(() => ({
      body: document.body.className,
      prologueGone: !document.getElementById('lx-prologue'),
      firstRun: !document.getElementById('first-run').hidden,
      firstRunOn: document.getElementById('first-run').classList.contains('on'),
      genderBtnH: document.querySelector('[data-fr-gender]')?.getBoundingClientRect().height || 0,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      audio: window.__prologue?.audio?.() || null,
    }))()""")

    # 交回既有首局流程：选「你是谁」→ 落第一笔 → 命格 → 第一张事件卡
    page.evaluate("""(() => {
      document.querySelector('[data-fr-gender]').click();
      const i = document.getElementById('fr-name');
      if (i) { i.value = '阿青'; i.dispatchEvent(new Event('input', { bubbles: true })); }
    })()""")
    page.wait_for_timeout(180)
    page.evaluate("document.getElementById('first-run-go').click()")
    page.wait_for_timeout(900)
    fate = page.evaluate("!!document.getElementById('fate-pick') && !document.getElementById('fate-pick').hidden")
    if fate:
        page.evaluate("document.querySelector('[data-fp-confirm]')?.click()")
        page.wait_for_timeout(1100)
    page.wait_for_timeout(1300)
    handoff = page.evaluate("""(() => ({
      firstRunNext: !document.getElementById('first-run-next')?.hidden,
      panelOpen: document.getElementById('panel-root')?.classList.contains('open') || false,
      card: !!document.querySelector('#panel-root.open .lx-card'),
      cardTitle: document.querySelector('.ev-title')?.innerText || '',
    }))()""")
    first_card_ms = round((time.time() - t0) * 1000)
    page.screenshot(path=str(shots / f'06-first-card-{vw}.png'))
    ctx.close()

    known_404 = sorted({u.split(base)[-1] for st, u in bad_responses if st == 404 and u.split(base)[-1] in KNOWN_404})
    unexpected_bad = [(st, u) for st, u in bad_responses if not (st == 404 and u.split(base)[-1] in KNOWN_404)]
    return {
        'viewport': f'{vw}x{vh}',
        'prologueMs': prologue_ms,
        'firstChoiceMs': first_choice_ms,
        'firstCardMs': first_card_ms,
        'within31s': first_choice_ms <= 31000,
        'within31sIdeal': first_choice_ms <= 30000,
        'prologueGone': info['prologueGone'],
        'firstRunOn': info['firstRunOn'],
        'genderBtnH': info['genderBtnH'],
        'horizontalOverflow': info['overflow'],
        'audio': info['audio'],
        'audioCues': [x.get('kind') for x in (info['audio'] or {}).get('last', [])],
        'handoff': handoff,
        'pageErrors': errors,
        'consoleErrors': console_errors,
        'known404': known_404,
        'unexpectedBad': unexpected_bad,
    }


def run_skip_and_guards(browser, base, out):
    results = {}
    # 跳过按钮
    ctx = browser.new_context(viewport={'width': 1440, 'height': 900})
    page = ctx.new_page()
    errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))
    clear_and_title(page, base)
    t0 = time.time()
    click_new(page)
    handle_confirm(page)
    page.wait_for_function("!!document.getElementById('lx-pg-skip')", timeout=10000)
    page.wait_for_timeout(1000)
    page.click('#lx-pg-skip')
    page.wait_for_function("!!document.querySelector('#first-run:not([hidden]) [data-fr-gender]')", timeout=8000)
    results['skipButton'] = {
        'firstChoiceMs': round((time.time() - t0) * 1000),
        'prologueGone': page.evaluate("!document.getElementById('lx-prologue')"),
        'pageErrors': errs,
    }
    ctx.close()

    # 键盘 Esc 跳过
    ctx = browser.new_context(viewport={'width': 1440, 'height': 900})
    page = ctx.new_page()
    errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))
    clear_and_title(page, base)
    t0 = time.time()
    click_new(page)
    handle_confirm(page)
    page.wait_for_function("!!document.getElementById('lx-prologue')", timeout=10000)
    page.wait_for_timeout(800)
    page.keyboard.press('Escape')
    page.wait_for_function("!!document.querySelector('#first-run:not([hidden]) [data-fr-gender]')", timeout=8000)
    results['skipEsc'] = {
        'firstChoiceMs': round((time.time() - t0) * 1000),
        'prologueGone': page.evaluate("!document.getElementById('lx-prologue')"),
        'pageErrors': errs,
    }
    ctx.close()

    # reduceMotion：短静帧版，仍出现「你是谁」
    ctx = browser.new_context(viewport={'width': 1440, 'height': 900})
    page = ctx.new_page()
    errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto(base + '/', wait_until='domcontentloaded')
    page.wait_for_timeout(600)
    page.evaluate("localStorage.clear(); localStorage.setItem('lingxu.settings.v1', JSON.stringify({reduceMotion:true}));")
    page.reload(wait_until='domcontentloaded')
    page.wait_for_timeout(800)
    t0 = time.time()
    click_new(page)
    handle_confirm(page)
    page.wait_for_function("!!document.getElementById('lx-prologue')", timeout=10000)
    reduced = page.evaluate("!!window.__prologue?.reduced")
    page.wait_for_function("!!document.querySelector('#first-run:not([hidden]) [data-fr-gender]')", timeout=8000)
    results['reduceMotion'] = {
        'reduced': reduced,
        'firstChoiceMs': round((time.time() - t0) * 1000),
        'prologueGone': page.evaluate("!document.getElementById('lx-prologue')"),
        'pageErrors': errs,
    }
    ctx.close()

    # ?nointro=1 直通旧首局
    ctx = browser.new_context(viewport={'width': 1440, 'height': 900})
    page = ctx.new_page()
    errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto(base + '/', wait_until='domcontentloaded')
    page.wait_for_timeout(600)
    page.evaluate("localStorage.clear()")
    ctx.close()

    ctx = browser.new_context(viewport={'width': 1440, 'height': 900})
    page = ctx.new_page()
    errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto(base + '/scenes.html?first=1&nointro=1', wait_until='domcontentloaded')
    page.wait_for_function("!!document.querySelector('#first-run:not([hidden]) [data-fr-gender]')", timeout=8000)
    results['nointro'] = {
        'prologueSeen': page.evaluate("!!document.getElementById('lx-prologue')"),
        'firstRun': page.evaluate("!document.getElementById('first-run').hidden"),
        'pageErrors': errs,
    }
    ctx.close()
    return results


def run_recording(browser, base, out):
    """录 1440×900 全流程：标题 → 序章 → 你是谁 → 命格 → 第一张卡 → 测灵根入口。"""
    video_dir = out / '.video-tmp'
    if video_dir.exists():
        shutil.rmtree(video_dir)
    video_dir.mkdir(parents=True, exist_ok=True)
    ctx = browser.new_context(
        viewport={'width': 1440, 'height': 900},
        device_scale_factor=1,
        record_video_dir=str(video_dir),
        record_video_size={'width': 1440, 'height': 900},
    )
    page = ctx.new_page()
    errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))
    clear_and_title(page, base)
    page.wait_for_timeout(1400)
    click_new(page)
    handle_confirm(page)
    page.wait_for_function("!!document.getElementById('lx-prologue')", timeout=10000)
    # 完整序章 12.5s + 自然淡出
    page.wait_for_function("!!document.querySelector('#first-run:not([hidden]) [data-fr-gender]')", timeout=20000)
    page.wait_for_timeout(1600)
    page.evaluate("""(() => {
      document.querySelector('[data-fr-gender]').click();
      const i = document.getElementById('fr-name');
      if (i) { i.value = '阿青'; i.dispatchEvent(new Event('input', { bubbles: true })); }
    })()""")
    page.wait_for_timeout(900)
    page.evaluate("document.getElementById('first-run-go').click()")
    page.wait_for_timeout(1300)
    if page.evaluate("!!document.getElementById('fate-pick') && !document.getElementById('fate-pick').hidden"):
        page.wait_for_timeout(1500)
        page.evaluate("document.querySelector('[data-fp-confirm]')?.click()")
        page.wait_for_timeout(1300)
    page.wait_for_timeout(2600)
    # 第一张卡：读一会儿，点第一项、看结果、继续
    if page.evaluate("!!document.querySelector('#panel-root.open .lx-card')"):
        page.wait_for_timeout(2800)
        page.evaluate("document.querySelector('#panel-root [data-ev]')?.click()")
        page.wait_for_timeout(2400)
        if page.evaluate("!!document.getElementById('ev-next')"):
            page.evaluate("document.getElementById('ev-next').click()")
            page.wait_for_timeout(1400)
    if page.evaluate("!!document.getElementById('first-run-next') && !document.getElementById('first-run-next').hidden"):
        page.wait_for_timeout(1600)
        page.evaluate("document.getElementById('first-run-next-go')?.click()")
        page.wait_for_timeout(2600)
    page.wait_for_timeout(2200)
    page.screenshot(path=str(out / 'shots' / '07-recording-end-1440.png'))
    ctx.close()

    vids = sorted(video_dir.glob('*.webm'))
    webm = vids[0] if vids else None
    mp4 = None
    if webm and webm.exists():
        final_webm = out / 'prologue-flow-1440.webm'
        shutil.copy2(webm, final_webm)
        ff = shutil.which('ffmpeg')
        if ff:
            mp4_path = out / 'prologue-flow-1440.mp4'
            subprocess.run([
                ff, '-y', '-i', str(final_webm), '-c:v', 'libx264', '-preset', 'medium',
                '-crf', '27', '-pix_fmt', 'yuv420p', '-an', '-movflags', '+faststart', str(mp4_path),
            ], check=False, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            if mp4_path.exists():
                mp4 = mp4_path
        if mp4:
            final_webm.unlink(missing_ok=True)
    shutil.rmtree(video_dir, ignore_errors=True)
    duration = None
    target = mp4 or (out / 'prologue-flow-1440.webm')
    if target.exists():
        try:
            r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
                                '-of', 'default=nw=1:nk=1', str(target)], capture_output=True, text=True)
            duration = round(float(r.stdout.strip()), 2)
        except Exception:
            pass
    return {
        'recording': str(target.relative_to(ROOT_REPO)) if target.exists() else None,
        'recordingBytes': target.stat().st_size if target.exists() else 0,
        'durationSec': duration,
        'pageErrors': errs,
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', required=True, help='built site root')
    ap.add_argument('--out', default=str(ROOT_REPO / 'docs/review/w7/A1'))
    ap.add_argument('--port', type=int, default=4191)
    ap.add_argument('--no-video', action='store_true')
    args = ap.parse_args()
    root = Path(args.root).resolve()
    out = Path(args.out).resolve()
    out.mkdir(parents=True, exist_ok=True)
    httpd = make_server(root, args.port)
    base = f'http://127.0.0.1:{args.port}'

    result = {'generatedAt': time.strftime('%Y-%m-%dT%H:%M:%S%z'), 'root': str(root)}
    try:
        try:
            result['commit'] = subprocess.check_output(['git', '-C', str(ROOT_REPO), 'rev-parse', '--short', 'HEAD'], text=True).strip()
        except Exception:
            result['commit'] = ''
        with sync_playwright() as p:
            browser = launch(p)
            result['viewports'] = [
                run_viewport(browser, base, out, 1440, 900, '1440'),
                run_viewport(browser, base, out, 390, 844, '390'),
            ]
            result['guards'] = run_skip_and_guards(browser, base, out)
            if not args.no_video:
                result['recording'] = run_recording(browser, base, out)
            browser.close()
    finally:
        httpd.shutdown()

    # 汇总判定
    checks = []
    for v in result['viewports']:
        checks.append(('first choice <=31s @' + v['viewport'], v['within31s'], f"{v['firstChoiceMs']}ms"))
        checks.append(('no JS pageerror @' + v['viewport'], len(v['pageErrors']) == 0, str(v['pageErrors'][:2])))
        checks.append(('prologue removed @' + v['viewport'], v['prologueGone'], ''))
        checks.append(('first-run on @' + v['viewport'], v['firstRunOn'], ''))
        checks.append(('no horizontal overflow @' + v['viewport'], v['horizontalOverflow'] <= 0, f"{v['horizontalOverflow']}px"))
        checks.append(('touch target >=44px @' + v['viewport'], v['genderBtnH'] >= 44, f"{v['genderBtnH']}px"))
        checks.append(('audio cues played @' + v['viewport'], any(k in v['audioCues'] for k in ('bell', 'omen', 'seal')), ','.join(v['audioCues'])))
        checks.append(('first card handoff @' + v['viewport'], bool(v['handoff']['card'] or v['handoff']['firstRunNext']), str(v['handoff'])))
        checks.append(('no unexpected 4xx/5xx @' + v['viewport'], len(v['unexpectedBad']) == 0, str(v['unexpectedBad'][:2])))
    g = result['guards']
    checks += [
        ('skip button works', g['skipButton']['firstChoiceMs'] < 5000 and g['skipButton']['prologueGone'], str(g['skipButton'])),
        ('Esc skips', g['skipEsc']['firstChoiceMs'] < 5000 and g['skipEsc']['prologueGone'], str(g['skipEsc'])),
        ('reduceMotion short version', g['reduceMotion']['reduced'] and g['reduceMotion']['firstChoiceMs'] < 8000, str(g['reduceMotion'])),
        ('?nointro=1 bypasses prologue', (not g['nointro']['prologueSeen']) and g['nointro']['firstRun'], str(g['nointro'])),
    ]
    if result.get('recording'):
        rec = result['recording']
        checks.append(('recording exists <=60s', bool(rec['recording']) and (rec['durationSec'] or 0) <= 60, str(rec)))
    result['checks'] = [{'name': n, 'pass': bool(ok), 'detail': d} for n, ok, d in checks]
    failed = [c for c in result['checks'] if not c['pass']]
    result['summary'] = {'pass': len(result['checks']) - len(failed), 'fail': len(failed)}

    (out / 'a1-result.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print('\n'.join(f"{'PASS' if c['pass'] else 'FAIL'} {c['name']} · {c['detail']}" for c in result['checks']))
    print(f"\n{result['summary']['pass']} PASS / {result['summary']['fail']} FAIL")
    print('result:', out / 'a1-result.json')
    sys.exit(0 if not failed else 1)


if __name__ == '__main__':
    main()
