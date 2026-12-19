#!/usr/bin/env python3
"""R-21 H3 · 标题 → 山门全景（intro-a/b + 旁白 + amb）→ 叩门 → 身份 → 首卡 录屏与音频证据。

用法： python3 docs/review/r21/H3/tools/record-flow.py [--base http://127.0.0.1:5199]
输出： docs/review/r21/H3/videos/*.mp4、*-audio.webm、shots/*.png、flow-audit.json
"""
import argparse, base64, json, os, shutil, subprocess, tempfile, time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[5]
OUT = ROOT / 'docs/review/r21/H3'
VID_DIR = OUT / 'videos'
SHOT_DIR = OUT / 'shots'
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
          for (let i = 0; i < buf.length; i += step) {
            bin += String.fromCharCode.apply(null, buf.subarray(i, i + step));
          }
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


def run_viewport(browser, base, width, height, mobile=False):
    tag = f'{width}x{height}'
    tmp = tempfile.mkdtemp(prefix=f'lx-h3-{width}-')
    ctx_args = dict(
        viewport={'width': width, 'height': height},
        record_video_dir=tmp,
        record_video_size={'width': width, 'height': height},
        device_scale_factor=1,
    )
    if mobile:
        ctx_args.update(is_mobile=True, has_touch=True)
    ctx = browser.new_context(**ctx_args)
    ctx.add_init_script(INIT)
    page = ctx.new_page()
    errs, reqfail = [], []
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.on('console', lambda m: errs.append('console:' + m.text) if m.type == 'error' else None)
    page.on('requestfailed', lambda r: reqfail.append(r.url))

    wall0 = int(time.time() * 1000)
    t0 = time.time()
    page.goto(base + '/', wait_until='networkidle')
    page.evaluate('document.fonts.ready')
    page.wait_for_timeout(700)
    page.screenshot(path=str(SHOT_DIR / f'{tag}-01-title.png'))
    t_title = round(time.time() - t0, 2)

    if mobile:
        page.tap('#menu-new')
    else:
        page.click('#menu-new')
    page.wait_for_url('**/panorama.html?first=1', timeout=12000)
    page.wait_for_timeout(700)
    t_pano = round(time.time() - t0, 2)
    page.screenshot(path=str(SHOT_DIR / f'{tag}-02-pano-tap.png'))

    # taps: start with sound (center)
    t_tap = round(time.time() - t0, 2)
    if mobile:
        page.touchscreen.tap(width // 2, height // 2)
    else:
        page.mouse.click(width // 2, height // 2)
    page.wait_for_function("() => { const v=document.querySelector('#intro-video'); return v && v.currentTime > 0.4; }", timeout=10000)
    page.wait_for_timeout(2600)
    state_a = page.evaluate(AUDIO_STATE)
    page.screenshot(path=str(SHOT_DIR / f'{tag}-03-intro-a.png'))
    t_intro_a = round(time.time() - t0, 2)

    src_a = page.evaluate("document.querySelector('#intro-video').src")
    page.wait_for_function("(s) => document.querySelector('#intro-video').src !== s", arg=src_a, timeout=16000)
    page.wait_for_timeout(1900)
    state_b = page.evaluate(AUDIO_STATE)
    page.screenshot(path=str(SHOT_DIR / f'{tag}-04-intro-b.png'))
    t_intro_b = round(time.time() - t0, 2)

    page.wait_for_function("document.querySelector('#intro').style.display === 'none'", timeout=24000)
    t_intro_end = round(time.time() - t0, 2)
    state_end = page.evaluate(AUDIO_STATE)
    cap = page.evaluate("window.__cap.stop()")
    cap_wall = page.evaluate("window.__capStartedAt")
    page.screenshot(path=str(SHOT_DIR / f'{tag}-05-pano.png'))

    audio_webm = VID_DIR / f'flow-{tag}-intro-audio.webm'
    if cap and cap.get('b64'):
        audio_webm.write_bytes(base64.b64decode(cap['b64']))

    # 随机奇遇面板可能在入场结束后 2.6s 弹起挡住点击：先关掉再点「山门 · 叩门入宗」
    if page.evaluate("!!document.querySelector('#panel-root.open')"):
        page.keyboard.press('Escape')
        page.wait_for_timeout(350)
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
    page.wait_for_url('**/scenes.html?first=1', timeout=12000)
    t_scenes = round(time.time() - t0, 2)
    page.wait_for_selector('#first-run.on', timeout=12000)
    page.wait_for_timeout(500)
    t_identity = round(time.time() - t0, 2)
    page.screenshot(path=str(SHOT_DIR / f'{tag}-06-identity.png'))

    sel = '[data-fr-gender="男"]'
    if mobile:
        page.tap(sel)
        page.tap('#first-run-go')
    else:
        page.click(sel)
        page.click('#first-run-go')
    page.wait_for_selector('#panel-root.open .lx-card', timeout=12000)
    page.wait_for_timeout(1200)
    t_first_card = round(time.time() - t0, 2)
    page.screenshot(path=str(SHOT_DIR / f'{tag}-07-first-card.png'))
    card_title = page.evaluate("(document.querySelector('#panel-root.open .lx-card')?.innerText || '').slice(0, 60)")

    video_path = page.video.path()
    ctx.close()
    out_webm = VID_DIR / f'flow-{tag}.webm'
    shutil.move(video_path, out_webm)
    out_mp4 = VID_DIR / f'flow-{tag}.mp4'
    if audio_webm.exists():
        # 录屏从页面首帧开始；旁白/环境音在点击「入墟」时才开始，按点击时刻对齐，
        # 不加 -shortest（音频只覆盖入场段，后半段保持静音但不能截掉首卡画面）。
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
    shutil.rmtree(tmp, ignore_errors=True)
    dur = float(subprocess.check_output([
        'ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', str(out_mp4)
    ]).decode().strip())
    streams = subprocess.check_output([
        'ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,codec_name,width,height,sample_rate,channels',
        '-of', 'json', str(out_mp4)
    ]).decode().strip()
    try:
        out_webm.unlink()
    except OSError:
        pass
    return {
        'viewport': tag,
        'timesInclLoadSec': {
            'titleReady': t_title, 'panoramaLoaded': t_pano, 'introTap': t_tap, 'introA': t_intro_a,
            'introB': t_intro_b, 'introEnd': t_intro_end, 'scenes': t_scenes,
            'identity': t_identity, 'firstCard': t_first_card,
        },
        'firstCardAfterIntroStartSec': round(t_first_card - t_tap, 2),
        'audioDuringA': state_a,
        'audioDuringB': state_b,
        'audioAfterIntro': state_end,
        'spot': pos,
        'cardTitle': card_title,
        'video': str(out_mp4.relative_to(ROOT)),
        'videoDurationSec': round(dur, 2),
        'videoStreams': json.loads(streams),
        'audioCapture': str(audio_webm.relative_to(ROOT)) if audio_webm.exists() else None,
        'pageErrors': errs,
        'requestFailed': reqfail,
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--base', default='http://127.0.0.1:5199')
    args = ap.parse_args()
    VID_DIR.mkdir(parents=True, exist_ok=True)
    SHOT_DIR.mkdir(parents=True, exist_ok=True)
    results = []
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path=CHROME,
            args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'],
        )
        for width, height, mobile in [(1920, 1080, False), (390, 844, True)]:
            res = run_viewport(browser, args.base, width, height, mobile)
            results.append(res)
            print(json.dumps(res, ensure_ascii=False, indent=2))
        browser.close()
    (OUT / 'flow-audit.json').write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding='utf-8')


if __name__ == '__main__':
    main()
