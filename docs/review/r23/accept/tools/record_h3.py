#!/usr/bin/env python3
"""R-23 验收 · H3 进场 CG 30–60s 录屏（1920×1080 / 390×844），含旁白+amb 真实混音。
流程：标题 → 新开一世 → 山门全景（intro-a/b 进场 CG + 旁白 + amb）→ 叩门 → 身份 → 首卡。
说明：rc.3 当前实现中，12.5s 文字序章默认停用（仅 ?prologue=1 回看）；进场 CG 即 intro-a/b。
用法: python3 docs/review/r23/accept/tools/record_h3.py [--base http://127.0.0.1:8791]
输出: docs/review/r23/accept/h3/videos/h3-flow-{tag}.mp4, *-intro-audio.webm, h3-shots/*.png, h3-flow-audit.json, audio-levels.txt
"""
import argparse, base64, json, re, shutil, subprocess, tempfile, time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[5]
OUT = ROOT / 'docs/review/r23/accept/h3'
VID = OUT / 'videos'
SHOT = OUT / 'shots'
CHROME = '/opt/google/chrome/chrome'

INIT = r"""
try {
  localStorage.setItem('lingxu.hint.yujian.v1', '1');
  localStorage.setItem('lingxu.legal.health.v1', '1');
  localStorage.removeItem('lingxu.save.v1');
  window.__audios = [];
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
  let capCtx = null, capDest = null, recorder = null, chunks = [];
  window.__capStartedWall = 0;
  window.__capErr = null;
  window.__capStart = () => {
    try {
      if (recorder) return true;
      capCtx = new OAC();
      window.__acCreated += 1;
      capDest = capCtx.createMediaStreamDestination();
      try { recorder = new MediaRecorder(capDest.stream, { mimeType: 'audio/webm;codecs=opus' }); }
      catch (e) { recorder = new MediaRecorder(capDest.stream); }
      recorder.ondataavailable = (ev) => { if (ev.data && ev.data.size) chunks.push(ev.data); };
      recorder.start(200);
      window.__capStartedWall = Date.now();
      return true;
    } catch (e) { window.__capErr = String(e); return false; }
  };
  const origPlay = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    try {
      if (this.tagName === 'AUDIO' && capCtx) {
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
  window.__capStop = () => new Promise((resolve) => {
    if (!recorder) { resolve(null); return; }
    try {
      recorder.onstop = async () => {
        try {
          const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
          const buf = new Uint8Array(await blob.arrayBuffer());
          let bin = '';
          const step = 0x8000;
          for (let i = 0; i < buf.length; i += step) {
            bin += String.fromCharCode.apply(null, buf.subarray(i, i + step));
          }
          resolve({ b64: btoa(bin), mime: blob.type, size: blob.length, startedWall: window.__capStartedWall });
        } catch (e) { resolve(null); }
      };
      recorder.stop();
    } catch (e) { resolve(null); }
  });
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
  acCreated: window.__acCreated || 0,
  capErr: window.__capErr || null,
})"""


def run_viewport(browser, base, width, height, mobile=False):
    tag = f'{width}x{height}'
    tmp = tempfile.mkdtemp(prefix=f'lx-r23-h3-{width}-')
    ctx_args = dict(viewport={'width': width, 'height': height}, record_video_dir=tmp,
                    record_video_size={'width': width, 'height': height}, device_scale_factor=1)
    if mobile:
        ctx_args.update(is_mobile=True, has_touch=True)
    ctx = browser.new_context(**ctx_args)
    ctx.add_init_script(INIT)
    page = ctx.new_page()
    errs, console_errs, reqfail = [], [], []
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.on('console', lambda m: console_errs.append(m.text) if m.type == 'error' else None)
    page.on('requestfailed', lambda r: reqfail.append(r.url))

    t0 = time.time()
    page.goto(base + '/', wait_until='load')
    page.wait_for_selector('.intro-title', timeout=15000)
    page.evaluate('document.fonts.ready')
    page.wait_for_timeout(800)
    page.screenshot(path=str(SHOT / f'{tag}-01-title.png'))
    t_title = round(time.time() - t0, 2)

    if mobile:
        page.tap('#menu-new')
    else:
        page.click('#menu-new')
    page.wait_for_url('**/panorama.html?first=1', timeout=15000)
    page.wait_for_timeout(900)
    page.screenshot(path=str(SHOT / f'{tag}-02-pano-tap.png'))
    t_pano = round(time.time() - t0, 2)

    # 从点击「入墟」开始录音频（旁白 + amb）
    page.evaluate('window.__capStart()')
    t_cap_wall = int(time.time() * 1000)
    t_cap = round(time.time() - t0, 2)
    if mobile:
        page.touchscreen.tap(width // 2, height // 2)
    else:
        page.mouse.click(width // 2, height // 2)
    page.wait_for_function("() => { const v=document.querySelector('#intro-video'); return v && v.currentTime > 0.4; }", timeout=12000)
    page.wait_for_timeout(2500)
    state_a = page.evaluate(AUDIO_STATE)
    page.screenshot(path=str(SHOT / f'{tag}-03-intro-a.png'))
    t_intro_a = round(time.time() - t0, 2)

    src_a = page.evaluate("document.querySelector('#intro-video').src")
    page.wait_for_function("(s) => document.querySelector('#intro-video').src !== s", arg=src_a, timeout=18000)
    page.wait_for_timeout(2000)
    state_b = page.evaluate(AUDIO_STATE)
    page.screenshot(path=str(SHOT / f'{tag}-04-intro-b.png'))
    t_intro_b = round(time.time() - t0, 2)

    page.wait_for_function("document.querySelector('#intro').style.display === 'none'", timeout=28000)
    t_intro_end = round(time.time() - t0, 2)
    state_end = page.evaluate(AUDIO_STATE)
    page.screenshot(path=str(SHOT / f'{tag}-05-pano.png'))

    cap = page.evaluate('window.__capStop()')
    t_cap_stop = round(time.time() - t0, 2)
    audio_webm = VID / f'h3-flow-{tag}-intro-audio.webm'
    if cap and cap.get('b64'):
        audio_webm.write_bytes(base64.b64decode(cap['b64']))

    # 叩门：点击「山门 · 叩门入宗」热点
    if page.evaluate("!!document.querySelector('#panel-root.open')"):
        page.keyboard.press('Escape')
        page.wait_for_timeout(300)
    pos = page.evaluate("""() => {
      const els = [...document.querySelectorAll('.spot.near')];
      if (!els.length) return null;
      const r = els[0].getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2, label: els[0].textContent.trim() };
    }""")
    if pos:
        if mobile:
            page.touchscreen.tap(pos['x'], pos['y'])
        else:
            page.mouse.click(pos['x'], pos['y'])
        page.wait_for_url('**/scenes.html?first=1', timeout=12000)
    else:
        page.evaluate("window.__pano.observe(window.__pano.spots.find((x) => x.id === 'gate'))")
        page.wait_for_url('**/scenes.html?first=1', timeout=12000)
    t_scenes = round(time.time() - t0, 2)
    page.wait_for_selector('#first-run.on', timeout=12000)
    page.wait_for_timeout(450)
    t_identity = round(time.time() - t0, 2)
    page.screenshot(path=str(SHOT / f'{tag}-06-identity.png'))

    sel = '[data-fr-gender="男"]'
    if mobile:
        page.tap(sel)
    else:
        page.click(sel)
    page.evaluate("""() => { const inp = document.getElementById('fr-name'); if (inp) { inp.focus(); inp.value = '阿青'; inp.dispatchEvent(new Event('input', { bubbles: true })); } }""")
    if mobile:
        page.tap('#first-run-go')
    else:
        page.click('#first-run-go')
    page.wait_for_timeout(700)
    if page.locator('#fate-pick:not([hidden])').count():
        page.screenshot(path=str(SHOT / f'{tag}-06b-fate.png'))
        if mobile:
            page.tap('[data-fp-confirm]')
        else:
            page.click('[data-fp-confirm]')
    page.wait_for_selector('#panel-root.open .ev-panel', timeout=12000)
    page.wait_for_timeout(900)
    t_first_card = round(time.time() - t0, 2)
    page.screenshot(path=str(SHOT / f'{tag}-07-first-card.png'))
    card_title = page.evaluate("document.querySelector('#panel-root.open .ev-panel .ev-title')?.innerText?.trim() || (document.querySelector('#panel-root.open .ev-panel')?.innerText || '').slice(0, 60)")

    # 保证录屏 ≥31s（要求 30–60s）
    elapsed = time.time() - t0
    if elapsed < 31.0:
        page.wait_for_timeout(int((31.0 - elapsed) * 1000) + 200)
    t_done = round(time.time() - t0, 2)
    video_path = page.video.path()
    ctx.close()

    out_webm = VID / f'h3-flow-{tag}.webm'
    shutil.move(video_path, out_webm)
    out_mp4 = VID / f'h3-flow-{tag}.mp4'
    # 音画对齐：以 __capStart 的墙钟时刻相对页面起点 t0 作为偏移（video 录制自 new_page 起）
    offset = max(0.0, t_cap - 0.05)
    if audio_webm.exists() and audio_webm.stat().st_size > 0:
        subprocess.run([
            'ffmpeg', '-y', '-loglevel', 'error',
            '-i', str(out_webm), '-itsoffset', f'{offset:.3f}', '-i', str(audio_webm),
            '-map', '0:v:0', '-map', '1:a:0',
            '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p',
            '-c:a', 'aac', '-b:a', '128k', str(out_mp4),
        ], check=True)
    else:
        raise RuntimeError(f'音频采集为空: {tag}')
    try:
        out_webm.unlink()
    except OSError:
        pass
    dur = float(subprocess.check_output([
        'ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', str(out_mp4)
    ]).decode().strip())
    streams = subprocess.check_output([
        'ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,codec_name,width,height,sample_rate,channels,duration',
        '-of', 'json', str(out_mp4)
    ]).decode().strip()
    vol = subprocess.run(['ffmpeg', '-i', str(out_mp4), '-af', 'volumedetect', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    mean = re.search(r'mean_volume:\s*([-\d.]+) dB', vol)
    maxv = re.search(r'max_volume:\s*([-\d.]+) dB', vol)
    shutil.rmtree(tmp, ignore_errors=True)
    return {
        'viewport': tag,
        'timesInclLoadSec': {'titleReady': t_title, 'panoramaLoaded': t_pano, 'capStart': t_cap,
                             'introA': t_intro_a, 'introB': t_intro_b, 'introEnd': t_intro_end,
                             'capStop': t_cap_stop, 'scenes': t_scenes, 'identity': t_identity,
                             'firstCard': t_first_card, 'done': t_done},
        'audioCaptureOffsetSec': round(offset, 2),
        'audioDuringA': state_a, 'audioDuringB': state_b, 'audioAfterIntro': state_end,
        'spot': pos, 'cardTitle': card_title,
        'video': str(out_mp4.relative_to(ROOT)), 'videoDurationSec': round(dur, 2),
        'videoStreams': json.loads(streams),
        'audioCapture': str(audio_webm.relative_to(ROOT)),
        'audioLevels': {'mean_dB': mean.group(1) if mean else None, 'max_dB': maxv.group(1) if maxv else None},
        'pageErrors': errs, 'consoleErrors': console_errs, 'requestFailed': reqfail,
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--base', default='http://127.0.0.1:8791')
    args = ap.parse_args()
    VID.mkdir(parents=True, exist_ok=True)
    SHOT.mkdir(parents=True, exist_ok=True)
    results = []
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=CHROME, headless=True,
                                    args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for w, h, mobile in [(1920, 1080, False), (390, 844, True)]:
            res = run_viewport(browser, args.base, w, h, mobile)
            results.append(res)
            print(json.dumps({k: res[k] for k in ('viewport', 'videoDurationSec', 'audioLevels', 'timesInclLoadSec',
                                                   'pageErrors', 'consoleErrors')}, ensure_ascii=False))
        browser.close()
    (OUT / 'h3-flow-audit.json').write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding='utf-8')
    lines = []
    for r in results:
        lines.append(f"{r['viewport']} duration={r['videoDurationSec']}s mean={r['audioLevels']['mean_dB']} dB max={r['audioLevels']['max_dB']} dB offset={r['audioCaptureOffsetSec']}s")
    (OUT / 'audio-levels.txt').write_text('\n'.join(lines) + '\n', encoding='utf-8')


if __name__ == '__main__':
    main()
