#!/usr/bin/env python3
"""R-23 A2 · 开场整链录屏（1920×1080 / 390×844）+ 30s 切片 + 分镜截图 + 音频状态审计。"""
import base64
import json
import shutil
import subprocess
import tempfile
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

from serve_dist import start_server

ROOT = Path(__file__).resolve().parents[5]
DIST = ROOT / 'dist'
OUT = ROOT / 'docs/review/r23/A2'
VID = OUT / 'videos'
SHOT = OUT / 'shots'
VID.mkdir(parents=True, exist_ok=True)
SHOT.mkdir(parents=True, exist_ok=True)
CHROME = '/opt/google/chrome/chrome'

INIT = r"""
try {
  localStorage.setItem('lingxu.hint.yujian.v1', '1');
  localStorage.setItem('lingxu.legal.health.v1', '1');
  window.__audios = [];
  window.__absStarts = [];
  window.__acCreated = 0;
  const OA = window.Audio;
  window.Audio = function (src) {
    const a = new OA(src);
    try { a.__src = String(src); } catch (e) {}
    window.__audios.push(a);
    return a;
  };
  window.Audio.prototype = OA.prototype;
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
          s.start = function (...a) { window.__absStarts.push({ at: Date.now() }); return st(...a); };
          return s;
        };
      } catch (e) {}
      return c;
    };
    W.prototype = OAC.prototype;
    window.AudioContext = W;
    if (window.webkitAudioContext) window.webkitAudioContext = W;
  }
  let capCtx = null, capDest = null, recorder = null, chunks = [];
  window.__capStartedAt = 0;
  function ensureCap() {
    if (capCtx) return;
    capCtx = new OAC();
    capDest = capCtx.createMediaStreamDestination();
    try { recorder = new MediaRecorder(capDest.stream, { mimeType: 'audio/webm;codecs=opus' }); }
    catch (e) { recorder = new MediaRecorder(capDest.stream); }
    recorder.ondataavailable = (ev) => { if (ev.data && ev.data.size) chunks.push(ev.data); };
    recorder.start(250);
    window.__capStartedAt = Date.now();
  }
  const origPlay = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    try {
      if (this.tagName === 'AUDIO') {
        ensureCap();
        if (!this.__capNode) {
          const node = capCtx.createMediaElementSource(this);
          node.connect(capCtx.destination);
          node.connect(capDest);
          this.__capNode = node;
        }
        if (capCtx.state === 'suspended') capCtx.resume().catch(() => {});
      }
    } catch (e) { window.__capErr = String(e); }
    return origPlay.apply(this, arguments);
  };
  window.__cap = {
    stop: () => new Promise((resolve) => {
      if (!recorder) { resolve(null); return; }
      recorder.onstop = async () => {
        try {
          const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
          const buf = new Uint8Array(await blob.arrayBuffer());
          let bin = '';
          const step = 0x8000;
          for (let i = 0; i < buf.length; i += step) bin += String.fromCharCode.apply(null, buf.subarray(i, i + step));
          resolve({ b64: btoa(bin), mime: blob.type, size: blob.length });
        } catch (e) { resolve(null); }
      };
      try { recorder.stop(); } catch (e) { resolve(null); }
    }),
  };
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
  capErr: window.__capErr || null,
})"""


def ffprobe_duration(path):
    return float(subprocess.check_output([
        'ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', str(path)
    ]).decode().strip())


def ffprobe_streams(path):
    return json.loads(subprocess.check_output([
        'ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,codec_name,width,height,sample_rate,channels',
        '-of', 'json', str(path)
    ]).decode().strip())


def run_viewport(browser, base, width, height, mobile):
    tag = f'{width}x{height}'
    tmp = tempfile.mkdtemp(prefix=f'lx-r23a2-{width}-')
    ctx_args = dict(viewport={'width': width, 'height': height}, record_video_dir=tmp,
                    record_video_size={'width': width, 'height': height}, device_scale_factor=1)
    if mobile:
        ctx_args.update(is_mobile=True, has_touch=True)
    ctx = browser.new_context(**ctx_args)
    ctx.add_init_script(INIT)
    page = ctx.new_page()
    errs, reqfail = [], []
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.on('console', lambda m: errs.append('console:' + m.text) if m.type == 'error' else None)
    page.on('requestfailed', lambda r: reqfail.append(r.url))

    t0 = time.time()
    page.goto(base + '/', wait_until='load', timeout=60000)
    page.evaluate('document.fonts.ready')
    page.wait_for_timeout(750)
    page.screenshot(path=str(SHOT / f'{tag}-01-title.png'))
    t_title = round(time.time() - t0, 2)

    if mobile:
        page.tap('#menu-new')
    else:
        page.click('#menu-new')
    page.wait_for_url('**/panorama.html?first=1', timeout=15000)
    page.wait_for_selector('#intro-tap-skip', timeout=15000)
    page.wait_for_timeout(700)
    page.screenshot(path=str(SHOT / f'{tag}-02-pano-tap.png'))
    t_pano = round(time.time() - t0, 2)

    t_tap = round(time.time() - t0, 2)
    if mobile:
        page.touchscreen.tap(width // 2, height // 2)
    else:
        page.mouse.click(width // 2, height // 2)
    page.wait_for_function("() => { const v=document.querySelector('#intro-video'); return v && v.currentTime > 0.4; }", timeout=12000)
    page.wait_for_timeout(2600)
    state_a = page.evaluate(AUDIO_STATE)
    page.screenshot(path=str(SHOT / f'{tag}-03-intro-a.png'))
    t_intro_a = round(time.time() - t0, 2)

    src_a = page.evaluate("document.querySelector('#intro-video').src")
    page.wait_for_function("(s) => document.querySelector('#intro-video').src !== s", arg=src_a, timeout=18000)
    page.wait_for_timeout(1900)
    state_b = page.evaluate(AUDIO_STATE)
    page.screenshot(path=str(SHOT / f'{tag}-04-intro-b.png'))
    t_intro_b = round(time.time() - t0, 2)

    page.wait_for_function("() => document.querySelector('#intro').style.display === 'none'", timeout=26000)
    t_intro_end = round(time.time() - t0, 2)
    state_end = page.evaluate(AUDIO_STATE)
    cap = page.evaluate("window.__cap.stop()")
    page.screenshot(path=str(SHOT / f'{tag}-05-pano.png'))
    audio_webm = VID / f'opening-{tag}-intro-audio.webm'
    if cap and cap.get('b64'):
        audio_webm.write_bytes(base64.b64decode(cap['b64']))

    if page.evaluate("!!document.querySelector('#panel-root.open')"):
        page.keyboard.press('Escape')
        page.wait_for_timeout(350)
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
    if pos:
        if mobile:
            page.touchscreen.tap(pos['x'], pos['y'])
        else:
            page.mouse.click(pos['x'], pos['y'])
    page.wait_for_url('**/scenes.html?first=1', timeout=15000)
    t_scenes = round(time.time() - t0, 2)
    page.wait_for_selector('#first-run.on', timeout=15000)
    page.wait_for_timeout(500)
    t_identity = round(time.time() - t0, 2)
    page.screenshot(path=str(SHOT / f'{tag}-06-identity.png'))

    sel = '[data-fr-gender="男"]'
    if mobile:
        page.tap(sel)
        page.tap('#first-run-go')
    else:
        page.click(sel)
        page.click('#first-run-go')
    page.wait_for_selector('#panel-root.open .lx-card', timeout=15000)
    page.wait_for_timeout(1200)
    t_first_card = round(time.time() - t0, 2)
    page.screenshot(path=str(SHOT / f'{tag}-07-first-card.png'))
    card_title = page.evaluate("(document.querySelector('#panel-root.open .lx-card')?.innerText || '').slice(0, 80)")

    video_path = page.video.path()
    ctx.close()
    out_webm = VID / f'opening-full-{tag}.webm'
    shutil.move(video_path, out_webm)
    out_mp4 = VID / f'opening-full-{tag}.mp4'
    if audio_webm.exists():
        offset = max(0.0, t_tap - 0.2)
        subprocess.run([
            'ffmpeg', '-y', '-loglevel', 'error',
            '-i', str(out_webm), '-itsoffset', f'{offset:.3f}', '-i', str(audio_webm),
            '-map', '0:v:0', '-map', '1:a:0',
            '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p',
            '-c:a', 'aac', '-b:a', '128k', str(out_mp4),
        ], check=True)
    else:
        subprocess.run([
            'ffmpeg', '-y', '-loglevel', 'error', '-i', str(out_webm),
            '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p', str(out_mp4),
        ], check=True)
    # 30 秒切片（从开场第 0 秒起，重编码保证精确 30s）
    out_30 = VID / f'opening-30s-{tag}.mp4'
    subprocess.run([
        'ffmpeg', '-y', '-loglevel', 'error', '-i', str(out_mp4), '-t', '30',
        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p',
        '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', str(out_30),
    ], check=True)
    try:
        out_webm.unlink()
    except OSError:
        pass
    shutil.rmtree(tmp, ignore_errors=True)
    return {
        'viewport': tag,
        'timesInclLoadSec': {
            'titleReady': t_title, 'panoramaLoaded': t_pano, 'introTap': t_tap, 'introA': t_intro_a,
            'introB': t_intro_b, 'introEnd': t_intro_end, 'scenes': t_scenes,
            'identity': t_identity, 'firstCard': t_first_card,
        },
        'firstCardFromNewClickSec': round(t_first_card - t_title, 2),
        'firstCardAfterIntroStartSec': round(t_first_card - t_tap, 2),
        'audioDuringA': state_a, 'audioDuringB': state_b, 'audioAfterIntro': state_end,
        'cardTitle': card_title, 'spot': pos,
        'videoFull': str((VID / f'opening-full-{tag}.mp4').relative_to(ROOT)),
        'video30s': str((VID / f'opening-30s-{tag}.mp4').relative_to(ROOT)),
        'videoFullDurationSec': round(ffprobe_duration(out_mp4), 2),
        'video30sDurationSec': round(ffprobe_duration(out_30), 2),
        'videoStreams': ffprobe_streams(out_mp4),
        'audioCapture': str(audio_webm.relative_to(ROOT)),
        'pageErrors': list(errs), 'requestFailed': list(reqfail),
    }


def main():
    srv, base = start_server(DIST)
    audit = {'base': base, 'recordedAt': time.strftime('%Y-%m-%d %H:%M:%S'), 'viewports': []}
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--disable-gpu', '--autoplay-policy=no-user-gesture-required'])
        for width, height, mobile in [(1920, 1080, False), (390, 844, True)]:
            r = run_viewport(browser, base, width, height, mobile)
            audit['viewports'].append(r)
            print(r['viewport'], 'firstCard', r['timesInclLoadSec']['firstCard'],
                  'full', r['videoFullDurationSec'], '30s', r['video30sDurationSec'],
                  'errors', len(r['pageErrors']), 'reqfail', len(r['requestFailed']))
        browser.close()
    srv.shutdown()
    (OUT / 'record-audit.json').write_text(json.dumps(audit, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print('wrote', OUT / 'record-audit.json')


if __name__ == '__main__':
    main()
