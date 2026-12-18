#!/usr/bin/env python3
"""W7-B5 · 加载页与场景过场 证据采集（真实 Chromium / Playwright）

用法（需先构建 dist）：
    python3 deliver/W7-B5/capture_w7_b5.py --dist dist --mode after --out docs/review/w7/B5/after
    python3 deliver/W7-B5/capture_w7_b5.py --dist /workspace/baseline/dist --mode before --out docs/review/w7/B5/before
    python3 deliver/W7-B5/capture_w7_b5.py --dist dist --mode after --out /tmp/after1920 --viewports 1920x1080 --no-video
"""
import argparse
import functools
import http.server
import json
import shutil
import socketserver
import subprocess
import threading
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

CHROME = '/opt/google/chrome/chrome'
DELAY_RULES = []   # [(substring, ms)]：在服务端线程里延迟，不阻塞 Playwright
ABORT_RULES = []   # [substring]：返回空脚本，用于稳定截取加载页（不启动 WebGL）


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        for sub in list(ABORT_RULES):
            if sub in self.path:
                self.send_response(200)
                self.send_header('Content-Type', 'application/javascript; charset=utf-8')
                self.send_header('Content-Length', '0')
                self.send_header('Cache-Control', 'no-store')
                self.end_headers()
                return
        for sub, ms in list(DELAY_RULES):
            if sub in self.path:
                time.sleep(ms / 1000.0)
                break
        return super().do_GET()


class ReuseServer(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True


def start_server(dist: Path):
    handler = functools.partial(QuietHandler, directory=str(dist))
    httpd = ReuseServer(('127.0.0.1', 0), handler)
    port = httpd.server_address[1]
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, port


def convert_video(webm: Path, mp4: Path):
    ff = shutil.which('ffmpeg')
    if not ff:
        return webm
    r = subprocess.run(
        [ff, '-y', '-i', str(webm), '-c:v', 'libx264', '-pix_fmt', 'yuv420p',
         '-preset', 'veryfast', '-crf', '28', '-movflags', '+faststart', str(mp4)],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    if r.returncode == 0 and mp4.exists():
        try:
            webm.unlink()
        except OSError:
            pass
        return mp4
    return webm


INIT_SCRIPT = """
(() => {
  try {
    if (navigator.serviceWorker) {
      navigator.serviceWorker.register = () => Promise.reject(new Error('capture: sw disabled'));
    }
  } catch (e) {}
  const orig = window.requestAnimationFrame.bind(window);
  window.__lxRafFrozen = false;
  window.requestAnimationFrame = (cb) => {
    if (window.__lxRafFrozen) return 0;
    return orig(cb);
  };
  (function tick() { orig(tick); })();
})();
"""


def new_page(ctx, errors):
    page = ctx.new_page()
    page.add_init_script(INIT_SCRIPT)
    page.on('pageerror', lambda e: errors['page'].append(str(e)))
    page.on('console', lambda m: errors['console'].append(m.text)
            if m.type == 'error' and 'Failed to load resource' not in m.text else None)
    return page


def shot(page, out: Path, name: str, log: list, animations=None):
    p = out / name
    try:
        kw = {'path': str(p), 'timeout': 20000}
        if animations:
            kw['animations'] = animations
        page.screenshot(**kw)
        log.append({'shot': name, 'ok': True})
        print('SHOT', p)
    except Exception as e:
        log.append({'shot': name, 'ok': False, 'error': str(e)})
        print('SHOT FAIL', name, e)


def hide_onboarding(page):
    page.evaluate("""() => {
      for (const id of ['fate-pick', 'first-run', 'first-run-next', 'act-card',
                        'hour-guide', 'mind-call', 'toast', 'opening', 'year-result', 'prompt']) {
        const el = document.getElementById(id);
        if (el) { el.classList.remove('on', 'show', 'in'); el.hidden = true; el.style.display = 'none'; }
      }
    }""")


def capture_screens(browser, base, width, height, mode, out: Path, tag):
    out.mkdir(parents=True, exist_ok=True)
    errors = {'page': [], 'console': []}
    log = []
    ctx = browser.new_context(viewport={'width': width, 'height': height},
                              device_scale_factor=1, is_mobile=width <= 500, has_touch=width <= 500)
    try:
        if mode == 'before':
            # 00 标题页
            ABORT_RULES[:] = []
            DELAY_RULES[:] = []
            p = new_page(ctx, errors)
            p.goto(base + '/?nointro=1', wait_until='domcontentloaded', timeout=60000)
            p.wait_for_timeout(500)
            shot(p, out, f'{tag}-00-title.png', log)
            p.close()
            # 02 旧云游静态加载页（入口脚本返回空，停在加载页）
            ABORT_RULES[:] = ['yujian.js']
            p = new_page(ctx, errors)
            p.goto(base + '/yujian.html', wait_until='commit', timeout=60000)
            p.wait_for_selector('#loading', timeout=15000)
            p.wait_for_timeout(380)
            shot(p, out, f'{tag}-02-yujian-loading.png', log)
            p.close()
            # 03 旧后山加载遮罩
            ABORT_RULES[:] = ['backhill.js']
            p = new_page(ctx, errors)
            p.goto(base + '/backhill.html', wait_until='commit', timeout=60000)
            p.wait_for_selector('#veil', timeout=15000)
            p.wait_for_timeout(320)
            shot(p, out, f'{tag}-03-backhill-loading.png', log)
            p.close()
            ABORT_RULES[:] = []
            # 04 旧白雾换景
            p = new_page(ctx, errors)
            p.goto(base + '/scenes.html?scene=map', wait_until='domcontentloaded', timeout=60000)
            p.wait_for_function('!!window.__scene', timeout=60000)
            try:
                p.wait_for_function("document.getElementById('bg-img')?.classList.contains('ready')", timeout=8000)
            except Exception:
                pass
            p.wait_for_timeout(300)
            hide_onboarding(p)
            # 直接呈现基线 fogTo 的白雾层（#fog.in），避免定时器在截图期间把雾撤掉
            p.evaluate("""() => {
              const f = document.getElementById('fog');
              if (f) { f.style.transition = 'none'; f.classList.add('in'); }
            }""")
            p.wait_for_timeout(120)
            shot(p, out, f'{tag}-04-scenes-transition-fog.png', log)
            p.close()
            # 05 基线无轻量版（仍是静态加载页）
            ABORT_RULES[:] = ['yujian.js']
            p = new_page(ctx, errors)
            p.goto(base + '/yujian.html?lite=1', wait_until='commit', timeout=60000)
            p.wait_for_selector('#loading', timeout=15000)
            p.wait_for_timeout(320)
            shot(p, out, f'{tag}-05-yujian-lite.png', log)
            p.close()
            ABORT_RULES[:] = []
        else:
            # 01 标题 → 云游：到站过场（用真实组件定帧，再走真实点击导航）
            ABORT_RULES[:] = []
            DELAY_RULES[:] = []
            p = new_page(ctx, errors)
            p.goto(base + '/?nointro=1', wait_until='domcontentloaded', timeout=60000)
            p.wait_for_timeout(500)
            p.wait_for_function('!!window.__lxW7B5', timeout=15000)
            p.evaluate("window.__lxW7B5.previewTransition('yujian')")
            p.wait_for_function(
                "(() => { const i = document.querySelector('.lx-tr-art img'); return i && i.complete && i.naturalWidth > 0; })()",
                timeout=8000,
            )
            p.wait_for_timeout(160)
            shot(p, out, f'{tag}-01-title-transition-yujian.png', log)
            p.close()
            # 02 云游加载页：真实进度 + B1 主视觉
            p = new_page(ctx, errors)
            p.goto(base + '/yujian.html?from=index', wait_until='commit', timeout=60000)
            p.wait_for_selector('#loading', timeout=15000)
            try:
                p.wait_for_function(
                    "window.__lxLoading && window.__lxLoading.percent >= 20 && !window.__lxLoading.finished",
                    timeout=30000,
                )
                p.wait_for_function(
                    "document.getElementById('ld-img') && document.getElementById('ld-img').complete && "
                    "document.getElementById('ld-img').naturalWidth > 0",
                    timeout=5000,
                )
            except Exception as e:
                print('yujian progress wait:', e)
            p.evaluate('window.__lxRafFrozen = true')
            p.wait_for_timeout(180)
            shot(p, out, f'{tag}-02-yujian-loading.png', log)
            p.close()
            # 03 后山加载页：真实进度停在等待真实 GLB 请求
            DELAY_RULES[:] = [('heromask-lite.glb', 4000)]
            p = new_page(ctx, errors)
            p.goto(base + '/backhill.html', wait_until='commit', timeout=60000)
            p.wait_for_selector('#veil', timeout=15000)
            try:
                p.wait_for_function(
                    "window.__lxLoading && window.__lxLoading.percent >= 10",
                    timeout=12000,
                )
            except Exception as e:
                print('backhill progress wait:', e)
            p.wait_for_timeout(200)
            shot(p, out, f'{tag}-03-backhill-loading.png', log)
            p.close()
            DELAY_RULES[:] = []
            # 04 主游戏首屏加载页：延迟真实场景图，进度停在 57%
            DELAY_RULES[:] = [('sect-map', 8000)]
            p = new_page(ctx, errors)
            p.goto(base + '/scenes.html?scene=map', wait_until='commit', timeout=60000)
            p.wait_for_selector('#lx-boot', timeout=15000)
            p.wait_for_timeout(450)
            shot(p, out, f'{tag}-04-scenes-boot-loading.png', log)
            p.close()
            DELAY_RULES[:] = []
            # 05 主游戏：场景墨迹到站过场
            p = new_page(ctx, errors)
            p.goto(base + '/scenes.html?scene=map', wait_until='domcontentloaded', timeout=60000)
            p.wait_for_function('!!window.__scene', timeout=60000)
            p.wait_for_function("document.getElementById('lx-boot')?.classList.contains('done')", timeout=15000)
            p.wait_for_timeout(700)
            hide_onboarding(p)
            p.evaluate('window.__lxSceneHold = true')
            p.evaluate("window.__scene.go('library', '藏经阁', true)")
            p.wait_for_selector('.lx-tr.scene-tr', timeout=3000)
            p.wait_for_timeout(160)
            p.evaluate("document.querySelector('.lx-tr.scene-tr')?.classList.add('still')")
            p.wait_for_timeout(100)
            shot(p, out, f'{tag}-05-scenes-transition-ink.png', log)
            p.evaluate("document.querySelector('.lx-tr.scene-tr')?.remove(); window.__lxSceneHold = false")
            p.close()
            # 06 轻量版加载页（?lite=1：不拉主视觉，真实进度）
            p = new_page(ctx, errors)
            p.goto(base + '/yujian.html?lite=1', wait_until='commit', timeout=60000)
            p.wait_for_selector('#loading', timeout=15000)
            try:
                p.wait_for_function(
                    "window.__lxLoading && window.__lxLoading.percent >= 20 && !window.__lxLoading.finished",
                    timeout=30000,
                )
            except Exception as e:
                print('yujian lite progress wait:', e)
            p.evaluate('window.__lxRafFrozen = true')
            p.wait_for_timeout(180)
            shot(p, out, f'{tag}-06-yujian-lite.png', log)
            p.close()
    finally:
        ctx.close()
    return {'viewport': [width, height], 'mode': mode, 'shots': log,
            'pageErrors': errors['page'], 'consoleErrors': errors['console']}


def record_video(browser, base, width, height, mode, video_dir: Path, tag):
    video_dir.mkdir(parents=True, exist_ok=True)
    raw_dir = video_dir / f'_raw_{mode}_{tag}'
    if raw_dir.exists():
        shutil.rmtree(raw_dir)
    raw_dir.mkdir(parents=True, exist_ok=True)
    errors = {'page': [], 'console': []}
    ctx = browser.new_context(
        viewport={'width': width, 'height': height}, device_scale_factor=1,
        is_mobile=width <= 500, has_touch=width <= 500,
        record_video_dir=str(raw_dir), record_video_size={'width': width, 'height': height},
    )
    page = new_page(ctx, errors)
    video = page.video
    try:
        ABORT_RULES[:] = []
        DELAY_RULES[:] = []
        if mode == 'before':
            page.goto(base + '/?nointro=1', wait_until='domcontentloaded', timeout=60000)
            page.wait_for_timeout(1200)
            ABORT_RULES[:] = ['yujian.js']
            page.evaluate("document.getElementById('menu-yujian').click()")
            page.wait_for_url('**/yujian.html**', wait_until='commit', timeout=30000)
            page.wait_for_selector('#loading', timeout=15000)
            page.wait_for_timeout(1600)
            ABORT_RULES[:] = ['backhill.js']
            page.goto(base + '/backhill.html', wait_until='commit', timeout=60000)
            page.wait_for_selector('#veil', timeout=15000)
            page.wait_for_timeout(1600)
            ABORT_RULES[:] = []
            page.goto(base + '/scenes.html?scene=map', wait_until='domcontentloaded', timeout=60000)
            page.wait_for_function('!!window.__scene', timeout=60000)
            page.wait_for_timeout(1200)
            hide_onboarding(page)
            page.evaluate("window.__scene.go('library', '藏经阁', true)")
            page.wait_for_timeout(1800)
            ABORT_RULES[:] = ['yujian.js']
            page.goto(base + '/yujian.html?lite=1', wait_until='commit', timeout=60000)
            page.wait_for_selector('#loading', timeout=15000)
            page.wait_for_timeout(1400)
            ABORT_RULES[:] = []
        else:
            page.goto(base + '/?nointro=1', wait_until='domcontentloaded', timeout=60000)
            page.wait_for_timeout(900)
            page.evaluate("document.getElementById('menu-yujian').click()")
            page.wait_for_timeout(360)  # 到站墨迹过场中段
            page.wait_for_url('**/yujian.html**', wait_until='commit', timeout=30000)
            page.wait_for_selector('#loading', timeout=15000)
            page.wait_for_timeout(2600)  # 云游真实进度
            DELAY_RULES[:] = [('heromask-lite.glb', 3000)]
            page.goto(base + '/backhill.html', wait_until='commit', timeout=60000)
            page.wait_for_selector('#veil', timeout=15000)
            page.wait_for_timeout(2200)  # 后山真实进度
            DELAY_RULES[:] = []
            DELAY_RULES[:] = [('sect-map', 2600)]
            page.goto(base + '/scenes.html?scene=map', wait_until='commit', timeout=60000)
            page.wait_for_selector('#lx-boot', timeout=15000)
            page.wait_for_timeout(2000)  # 主游戏首屏加载页
            DELAY_RULES[:] = []
            page.wait_for_function('!!window.__scene', timeout=60000)
            page.wait_for_function("document.getElementById('lx-boot')?.classList.contains('done')", timeout=15000)
            page.wait_for_timeout(900)
            hide_onboarding(page)
            page.evaluate("window.__scene.go('library', '藏经阁', true)")
            page.wait_for_timeout(1700)  # 墨迹换景
            ABORT_RULES[:] = ['yujian.js']
            page.goto(base + '/yujian.html?lite=1', wait_until='commit', timeout=60000)
            page.wait_for_selector('#loading', timeout=15000)
            page.wait_for_timeout(1600)  # 轻量版加载页
            ABORT_RULES[:] = []
        page.wait_for_timeout(400)
    finally:
        ctx.close()
    raw = Path(video.path())
    mp4 = video_dir / f'{tag}-{mode}.mp4'
    out = convert_video(raw, mp4)
    return {'viewport': [width, height], 'mode': mode, 'video': str(out),
            'pageErrors': errors['page'], 'consoleErrors': errors['console']}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dist', default='dist')
    ap.add_argument('--mode', choices=['before', 'after'], required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--viewports', default='1440x900,390x844')
    ap.add_argument('--no-video', action='store_true')
    args = ap.parse_args()

    dist = Path(args.dist).resolve()
    out = Path(args.out).resolve()
    out.mkdir(parents=True, exist_ok=True)
    video_dir = out / 'videos'
    if not args.no_video:
        video_dir.mkdir(parents=True, exist_ok=True)
    httpd, port = start_server(dist)
    base = f'http://127.0.0.1:{port}'
    results = []
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path=CHROME, headless=True,
            args=['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader',
                  '--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'],
        )
        for vp in args.viewports.split(','):
            w, h = [int(x) for x in vp.lower().split('x')]
            tag = f'{w}'
            print(f'== {args.mode} {vp} screenshots ==')
            res = capture_screens(browser, base, w, h, args.mode, out, tag)
            results.append(res)
            if not args.no_video:
                print(f'== {args.mode} {vp} video ==')
                vres = record_video(browser, base, w, h, args.mode, video_dir, tag)
                res['video'] = vres['video']
                res['videoErrors'] = {'page': vres['pageErrors'], 'console': vres['consoleErrors']}
            print(json.dumps({k: res[k] for k in ('viewport', 'mode', 'video', 'pageErrors', 'consoleErrors') if k in res}, ensure_ascii=False))
        browser.close()
    httpd.shutdown()
    report = out / f'capture-{args.mode}.json'
    report.write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding='utf-8')
    print('WROTE', report)


if __name__ == '__main__':
    main()
