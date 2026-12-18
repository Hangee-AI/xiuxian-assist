#!/usr/bin/env python3
"""W7-J00 · 云游三机位证据采集（真实 Chromium / Playwright，无 GPU 沙箱走 SwiftShader）

用法（先在仓库根目录跑 node scripts/build-yujian.mjs）：
    python3 deliver/W7-J00/capture_w7_j00.py --out docs/review/w7/J00
    python3 deliver/W7-J00/capture_w7_j00.py --out docs/review/w7/J00 --no-video --no-1920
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
SHOTS = ['gate', 'sword', 'backhill']


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


class ReuseServer(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True


def start_server(root: Path):
    handler = functools.partial(QuietHandler, directory=str(root))
    httpd = ReuseServer(('127.0.0.1', 0), handler)
    port = httpd.server_address[1]
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, port


def convert_video(webm: Path, mp4: Path, trim_sec=0):
    ff = shutil.which('ffmpeg')
    if not ff:
        return webm
    cmd = [ff, '-y']
    if trim_sec > 0:
        cmd += ['-ss', f'{trim_sec:.2f}']
    cmd += ['-i', str(webm), '-c:v', 'libx264', '-pix_fmt', 'yuv420p',
            '-preset', 'veryfast', '-crf', '27', '-movflags', '+faststart', str(mp4)]
    r = subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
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
})();
"""


def launch(p):
    return p.chromium.launch(
        executable_path=CHROME, headless=True,
        args=['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader',
              '--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'],
    )


def new_page(ctx, errors):
    page = ctx.new_page()
    page.add_init_script(INIT_SCRIPT)
    page.on('pageerror', lambda e: errors['page'].append(str(e)))
    page.on('console', lambda m: errors['console'].append(m.text)
            if m.type == 'error' and 'Failed to load resource' not in m.text else None)
    return page


def wait_ready(page):
    page.wait_for_function('window.__yujian && window.__yujian.ready', timeout=120000)
    page.wait_for_function("document.getElementById('loading')?.classList.contains('done')", timeout=60000)
    page.wait_for_timeout(850)


def shot_metrics(page, sid, clean=True, do_render=True):
    return page.evaluate("""({sid, clean, doRender}) => {
      const d = window.__yujian;
      const r = d.shot(sid, { clean, instant: true });
      if (!r) return { error: 'shot failed' };
      const scene = d._scene;
      const cam = scene.children.find(o => o.isCamera);
      if (doRender) d._renderer.render(scene, cam);
      const env = d._world.env;
      const sky = d._world.ctx && d._world.ctx.sky ? d._world.ctx.sky.u : null;
      const info = d._renderer.info;
      return {
        id: sid,
        clean,
        camera: {
          pos: cam.position.toArray().map(v => +v.toFixed(2)),
          fov: +cam.fov.toFixed(1),
          target: r.camera.target,
        },
        state: {
          shot: d.state.shot, zone: d.state.zone, shotClean: d.state.shotClean,
          bodyClass: document.body.className, dataShot: document.body.dataset.shot || '',
        },
        env: {
          exposure: +d._renderer.toneMappingExposure.toFixed(3),
          fogColor: '#' + scene.fog.color.getHexString(),
          fogDensity: +scene.fog.density.toFixed(4),
          background: '#' + scene.background.getHexString(),
          sunColor: '#' + env.sun.color.getHexString(),
          sunIntensity: +env.sun.intensity.toFixed(2),
          sunOffset: env.sunOff.toArray().map(v => +v.toFixed(1)),
          hemiSky: '#' + env.hemi.color.getHexString(),
          hemiGround: '#' + env.hemi.groundColor.getHexString(),
          hemiIntensity: +env.hemi.intensity.toFixed(2),
          sky: sky ? {
            top: '#' + sky.uTop.value.getHexString(),
            mid: '#' + sky.uMid.value.getHexString(),
            horizon: '#' + sky.uHorizon.value.getHexString(),
            bottom: '#' + sky.uBottom.value.getHexString(),
            sunGlow: +sky.uSunGlow.value.toFixed(2),
            cloudAmt: +sky.uCloudAmt.value.toFixed(2),
            stars: +sky.uStars.value.toFixed(2),
          } : null,
        },
        renderInfo: {
          calls: info.render.calls, triangles: info.render.triangles, points: info.render.points,
          geometries: info.memory.geometries, textures: info.memory.textures,
        },
      };
    }""", {'sid': sid, 'clean': clean, 'doRender': do_render})


def capture_static(browser, base, width, height, out: Path, tag):
    out.mkdir(parents=True, exist_ok=True)
    errors = {'page': [], 'console': []}
    ctx = browser.new_context(
        viewport={'width': width, 'height': height}, device_scale_factor=1,
        is_mobile=width <= 500, has_touch=width <= 500,
    )
    result = {'viewport': [width, height], 'shots': {}, 'errors': errors}
    try:
        page = new_page(ctx, errors)
        page.goto(base + '/yujian.html?nointro=1', wait_until='domcontentloaded', timeout=120000)
        wait_ready(page)
        # 软件渲染下实测 FPS（真机口径标 BLOCKED）
        page.wait_for_timeout(2500)
        result['softwareFps'] = page.evaluate("({fps: window.__yujian.state.fps, renderer: (() => { const gl = window.__yujian._renderer.getContext(); const e = gl.getExtension('WEBGL_debug_renderer_info'); return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); })(), loadMs: window.__yujian.state.loadMs, buildMs: window.__yujian.state.buildMs})")
        # 正常 HUD 截图（含顶栏「机位」入口）
        page.screenshot(path=str(out / f'{tag}-00-normal-hud.png'), timeout=60000)
        page.evaluate("window.__yujian.pause(true)")
        for i, sid in enumerate(SHOTS, 1):
            m = shot_metrics(page, sid, clean=True)
            page.screenshot(path=str(out / f'{tag}-0{i}-{sid}.png'), timeout=90000)
            result['shots'][sid] = m
            print('SHOT', sid, m.get('camera'), m.get('renderInfo'))
        # UI 态（机位字幕 + 机位条）
        ui = shot_metrics(page, 'gate', clean=False)
        page.screenshot(path=str(out / f'{tag}-04-shot-ui.png'), timeout=90000)
        result['uiShot'] = ui
        # 退出机位还原 + CPU 帧预算（sim 30 步/秒，不含 GPU 渲染）
        restore = page.evaluate("""() => {
          const d = window.__yujian;
          d.shotExit();
          const cam = d._scene.children.find(o => o.isCamera);
          const t0 = performance.now();
          const s = d.sim(1.0);
          const simMs = performance.now() - t0;
          return {
            shot: d.state.shot, bodyClass: document.body.className,
            fog: ['#' + d._scene.fog.color.getHexString(), +d._scene.fog.density.toFixed(4)],
            exposure: +d._renderer.toneMappingExposure.toFixed(3),
            fov: +cam.fov.toFixed(1),
            sim30Ms: +simMs.toFixed(2), simStepMs: +(simMs / 30).toFixed(3),
            shotSim: s,
          };
        }""")
        result['restore'] = restore
        page.close()
    finally:
        ctx.close()
    return result


def record_video(browser, base, width, height, video_dir: Path, tag):
    video_dir.mkdir(parents=True, exist_ok=True)
    raw_dir = video_dir / f'_raw_{tag}'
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
    log = []
    # 软件渲染下 1440 约 0.2 fps / 390 约 1.2 fps：每个动作后主动 force render 并多等帧，
    # 保证录屏里每一机位都真的出现（不是拿静图拼）。
    settle = 5200 if width >= 1000 else 1800
    t_start = time.time()

    def force_and_wait(ms):
        try:
            page.evaluate("""() => {
              const d = window.__yujian; if (!d) return;
              const cam = d._scene.children.find(o => o.isCamera);
              if (cam && d._renderer) d._renderer.render(d._scene, cam);
            }""")
        except Exception:
            pass
        page.wait_for_timeout(ms)

    def step_after(ms=900):
        page.wait_for_timeout(ms)
        force_and_wait(settle)

    trim_sec = 0

    def snap_shot(sid):
        # 软件渲染下 rAF 1440 约 0.2 fps，等不到 720ms 过渡帧；录屏采集时把同一机位立即落位再强制渲染。
        page.evaluate("""(sid) => {
          const d = window.__yujian; if (!d) return;
          d.shot(sid, { instant: true, clean: false });
        }""", sid)
        force_and_wait(settle)

    def snap_normal():
        page.evaluate("""() => {
          const d = window.__yujian; if (!d) return;
          if (d.state.shot) d.shotExit();
          d.look();
        }""")
        force_and_wait(settle)

    try:
        page.goto(base + '/yujian.html?nointro=1&noshadow=1', wait_until='domcontentloaded', timeout=120000)
        wait_ready(page)
        trim_sec = max(0.0, time.time() - t_start + 0.3)
        page.wait_for_timeout(900)
        force_and_wait(settle)
        # 用真实按钮/键盘走完整流程：机位入口 → 三机位切换 → 退出 → 操控 → 再进机位
        page.click('#btn-shot', force=True)
        page.wait_for_timeout(950)
        if page.evaluate("window.__yujian.state.shot") != 'gate':
            snap_shot('gate')
        else:
            page.evaluate("window.__yujian.shot('gate', { instant: true, clean: false })")
            force_and_wait(settle)
        log.append({'step': 'enter-gate', 'state': page.evaluate("window.__yujian.state.shot")})
        for sid in ['sword', 'backhill']:
            page.click(f'[data-shot="{sid}"]', force=True)
            page.wait_for_timeout(950)
            snap_shot(sid)
            log.append({'step': 'switch-' + sid, 'state': page.evaluate("window.__yujian.state.shot")})
        page.click('#btn-shot-exit', force=True)
        page.wait_for_timeout(1200)
        snap_normal()
        log.append({'step': 'exit', 'state': page.evaluate("window.__yujian.state.shot")})
        page.keyboard.down('KeyW')
        page.wait_for_timeout(900)
        page.keyboard.up('KeyW')
        log.append({'step': 'fly', 'pos': page.evaluate("window.__yujian.state.pos")})
        page.keyboard.press('KeyP')
        page.wait_for_timeout(950)
        snap_shot('gate')
        log.append({'step': 'p-enter', 'state': page.evaluate("window.__yujian.state.shot")})
        page.keyboard.press('ArrowRight')
        page.wait_for_timeout(950)
        snap_shot('sword')
        log.append({'step': 'arrow-next', 'state': page.evaluate("window.__yujian.state.shot")})
        page.keyboard.press('Escape')
        page.wait_for_timeout(1200)
        snap_normal()
        log.append({'step': 'esc-exit', 'state': page.evaluate("window.__yujian.state.shot")})
    finally:
        ctx.close()
    raw = Path(video.path())
    mp4 = video_dir / f'{tag}-j00.mp4'
    out = convert_video(raw, mp4, trim_sec=trim_sec)
    return {'viewport': [width, height], 'video': str(out), 'trimSec': round(trim_sec, 2), 'steps': log, 'errors': errors}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', default=str(Path(__file__).resolve().parents[2]))
    ap.add_argument('--out', required=True)
    ap.add_argument('--no-video', action='store_true')
    ap.add_argument('--no-1920', action='store_true')
    ap.add_argument('--only-video', action='store_true')
    args = ap.parse_args()
    root = Path(args.root).resolve()
    out = Path(args.out).resolve()
    out.mkdir(parents=True, exist_ok=True)
    httpd, port = start_server(root)
    base = f'http://127.0.0.1:{port}'
    report_path = out / 'capture.json'
    if args.only_video and report_path.exists():
        report = json.loads(report_path.read_text(encoding='utf-8'))
        report['videos'] = []
    else:
        report = {'generatedAt': time.strftime('%Y-%m-%d %H:%M:%S'), 'root': str(root), 'static': [], 'videos': [], 'keyart1920': None}
    try:
        with sync_playwright() as p:
            browser = launch(p)
            for w, h, tag in [(1440, 900, '1440'), (390, 844, '390')]:
                if not args.only_video:
                    res = capture_static(browser, base, w, h, out / tag, tag)
                    report['static'].append(res)
                    print('CAPTURED', tag, len(res['shots']))
                if not args.no_video:
                    vres = record_video(browser, base, w, h, out / 'videos', tag)
                    report['videos'].append(vres)
                    print('VIDEO', tag, vres['video'], 'steps', len(vres['steps']))
            if not args.no_1920 and not args.only_video:
                res1920 = capture_static(browser, base, 1920, 1080, out / '1920', '1920')
                report['keyart1920'] = res1920
                print('CAPTURED 1920')
            browser.close()
    finally:
        httpd.shutdown()
    report_path = out / 'capture.json'
    report_path.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
    print('WROTE', report_path)


if __name__ == '__main__':
    main()
