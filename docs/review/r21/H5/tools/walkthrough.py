#!/usr/bin/env python3
"""R-21 H5 · 玩家路径完整走查（1920×1080 + 390×844）
标题 → 新开一世 → 山门全景(intro-a/b+旁白+amb) → 叩门 → 身份 → 首卡 → 命格 → 测灵根 → 舆图
→ 十二场景逐个进 → 后山 → 云游 → 战斗/渡劫 → 结算 → 图鉴
用法：python3 docs/review/r21/H5/tools/walkthrough.py
输出：docs/review/r21/H5/shots/*、videos/*、walkthrough.json
"""
import argparse, base64, json, os, shutil, subprocess, tempfile, threading, time, http.server, socketserver
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[5]
OUT = ROOT / 'docs/review/r21/H5'
SHOT_ROOT = OUT / 'shots'
VID_DIR = OUT / 'videos'
CHROME = '/opt/google/chrome/chrome'
DIST = ROOT / 'dist'

SCENE_KEYS = ['map', 'gate', 'plaza', 'library', 'forest', 'alchemy', 'sword', 'realm', 'tribulation', 'fu', 'zhen', 'shop']

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
        '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
        '.json': 'application/json', '.woff2': 'font/woff2', '.webp': 'image/webp',
        '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg',
        '.mp4': 'video/mp4', '.ogg': 'audio/ogg'}
    def __init__(self, *a, **kw): super().__init__(*a, directory=str(DIST), **kw)
    def log_message(self, *a): pass

def start_server():
    srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), QuietHandler)
    srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f'http://127.0.0.1:{srv.server_address[1]}'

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
    try { a.__src = String(src == null ? '' : src); } catch (e) {}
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
      const src = (this.__src || this.src || '');
      if (this.tagName === 'AUDIO' && /intro-(a-full|b-full|amb)/.test(src)) {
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
    src: String(a.__src || a.src || '').split('/').pop(),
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

def tap_or_click(page, sel, mobile):
    if mobile:
        page.locator(sel).first.tap()
    else:
        page.locator(sel).first.click()

def js_click(page, sel):
    page.evaluate("(s) => { const e = document.querySelector(s); if (e) e.click(); }", sel)

def dismiss_goal_only(page, log=print, limit=8):
    for i in range(limit):
        page.wait_for_timeout(400)
        ac = page.evaluate("!!document.querySelector('#ac-ok') && !!document.querySelector('#act-card') && !document.querySelector('#act-card').hidden")
        if ac:
            try: page.click('#ac-ok', timeout=4000)
            except Exception as e: log(f'  ac-ok click err {e}')
            continue
        fate = page.evaluate("!!document.querySelector('#fate-pick:not([hidden])')")
        if fate:
            page.click('[data-fp-confirm]'); continue
        break

def dismiss_event_cards(page, log=print, limit=12):
    """关闭事件卡/面板/本世目标等，直到回到可操作场景。"""
    for i in range(limit):
        page.wait_for_timeout(450)
        st = page.evaluate("""() => ({
          ac: !!document.querySelector('#ac-ok') && !!document.querySelector('#act-card') && !document.querySelector('#act-card').hidden,
          fate: !!document.querySelector('#fate-pick:not([hidden])'),
          cardDone: !!document.querySelector('#panel-root.open .lx-card-done'),
          card: !!document.querySelector('#panel-root.open .lx-card'),
          panel: !!document.querySelector('#panel-root.open'),
          storyClose: !!document.querySelector('#panel-root.open [data-close]'),
          evOpt: !!document.querySelector('#panel-root.open [data-ev]'),
          next: !!document.querySelector('#ev-next'),
        })""")
        if st['ac']:
            page.click('#ac-ok'); continue
        if st['fate']:
            page.click('[data-fp-confirm]'); continue
        if st['cardDone'] and st['next']:
            page.click('#ev-next'); page.wait_for_timeout(600); continue
        if st['card'] and st['evOpt']:
            page.click('#panel-root.open [data-ev]'); page.wait_for_timeout(700); continue
        if st['panel']:
            if st['storyClose']:
                page.click('#panel-root.open [data-close]')
            else:
                page.keyboard.press('Escape')
            page.wait_for_timeout(500); continue
        break

def finish_mp4(webm_path, out_mp4, audio_webm=None, offset=0.0, log=print):
    if audio_webm and Path(audio_webm).exists() and Path(audio_webm).stat().st_size > 512:
        subprocess.run([
            'ffmpeg', '-y', '-loglevel', 'error',
            '-i', str(webm_path), '-itsoffset', f'{max(0.0, offset):.3f}', '-i', str(audio_webm),
            '-map', '0:v:0', '-map', '1:a:0',
            '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p',
            '-c:a', 'aac', '-b:a', '128k', str(out_mp4)
        ], check=True)
    else:
        subprocess.run([
            'ffmpeg', '-y', '-loglevel', 'error', '-i', str(webm_path),
            '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p', str(out_mp4)
        ], check=True)
    dur = float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=nw=1:nk=1',str(out_mp4)]).decode().strip())
    streams = json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','stream=codec_type,codec_name,width,height,sample_rate,channels','-of','json',str(out_mp4)]).decode())
    return dur, streams

def main_flow(browser, base, width, height, mobile):
    tag = f'{width}x{height}'
    shots = SHOT_ROOT / tag
    shots.mkdir(parents=True, exist_ok=True)
    tmp = tempfile.mkdtemp(prefix=f'lx-h5-{width}-')
    ctx_args = dict(
        viewport={'width': width, 'height': height},
        record_video_dir=tmp,
        record_video_size={'width': width, 'height': height},
        device_scale_factor=1,
        service_workers='block',
    )
    if mobile:
        ctx_args.update(is_mobile=True, has_touch=True)
    ctx = browser.new_context(**ctx_args)
    ctx.add_init_script(INIT)
    page = ctx.new_page()
    errs, reqfail, console_errs = [], [], []
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.on('console', lambda m: console_errs.append(m.text) if m.type == 'error' else None)
    page.on('requestfailed', lambda r: reqfail.append(r.url))

    res = {'viewport': tag, 'steps': {}, 'errors': errs, 'consoleErrors': console_errs, 'requestFailed': reqfail}
    t0 = time.time()
    def mark(name): return round(time.time() - t0, 2)
    def snap(name):
        page.screenshot(path=str(shots / f'{name}.png'))

    # BGM 音频起播后 media 请求可能保持长连接，networkidle 会偶发永不到达；
    # 用 load + 标题节点/字体就绪判定首屏，不靠网络静默。
    page.goto(base + '/', wait_until='load')
    page.wait_for_function("document.readyState === 'complete' && !!document.querySelector('.intro-title')", timeout=15000)
    page.evaluate('document.fonts.ready')
    page.wait_for_timeout(450)
    snap('01-title')
    res['steps']['titleReady'] = mark('titleReady')
    res['title'] = page.evaluate("() => ({title: document.querySelector('.intro-title')?.innerText||'', family: getComputedStyle(document.querySelector('.intro-title')).fontFamily, dataTitle: document.documentElement.dataset.title||'', bg: document.querySelector('.title-bg img, .title-frame img, #title-bg img')?.currentSrc || [...document.querySelectorAll('.title-frame img')].map(i=>i.currentSrc).filter(Boolean).slice(0,3)})")
    res['audioTitle'] = page.evaluate(AUDIO_STATE)

    tap_or_click(page, '#menu-new', mobile)
    page.wait_for_url('**/panorama.html?first=1', timeout=12000)
    page.wait_for_timeout(450)
    res['steps']['panorama'] = mark('panorama')
    snap('02-pano-tap')

    t_tap = round(time.time() - t0, 2)
    if mobile:
        page.touchscreen.tap(width // 2, height // 2)
    else:
        page.mouse.click(width // 2, height // 2)
    page.wait_for_function("() => { const v=document.querySelector('#intro-video'); return v && v.currentTime > 0.4; }", timeout=12000)
    page.wait_for_timeout(1500)
    snap('03-intro-a')
    res['steps']['introA'] = mark('introA')
    res['audioIntroA'] = page.evaluate(AUDIO_STATE)

    src_a = page.evaluate("document.querySelector('#intro-video').src")
    page.wait_for_function("(s) => document.querySelector('#intro-video').src !== s", arg=src_a, timeout=18000)
    page.wait_for_timeout(1100)
    snap('04-intro-b')
    res['steps']['introB'] = mark('introB')
    res['audioIntroB'] = page.evaluate(AUDIO_STATE)

    page.wait_for_function("document.querySelector('#intro').style.display === 'none'", timeout=26000)
    res['steps']['introEnd'] = mark('introEnd')
    res['audioAfterIntro'] = page.evaluate(AUDIO_STATE)
    cap = page.evaluate("window.__cap.stop()")
    audio_webm = VID_DIR / f'flow-{tag}-intro-audio.webm'
    if cap and cap.get('b64'):
        audio_webm.write_bytes(base64.b64decode(cap['b64']))
    page.wait_for_timeout(300)
    snap('05-pano')

    if page.evaluate("!!document.querySelector('#panel-root.open')"):
        page.keyboard.press('Escape'); page.wait_for_timeout(350)
    pos = page.evaluate("""() => {
      const els = [...document.querySelectorAll('.spot.near')];
      if (!els.length) return null;
      const r = els[0].getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2, label: els[0].textContent };
    }""")
    res['spot'] = pos
    if pos:
        if mobile: page.touchscreen.tap(pos['x'], pos['y'])
        else: page.mouse.click(pos['x'], pos['y'])
    page.wait_for_url('**/scenes.html?first=1', timeout=14000)
    res['steps']['scenes'] = mark('scenes')
    page.wait_for_selector('#first-run.on', timeout=14000)
    page.wait_for_timeout(300)
    snap('06-identity')
    res['steps']['identity'] = mark('identity')
    res['identityText'] = page.evaluate("document.querySelector('#first-run.on')?.innerText?.slice(0,160)||''")

    tap_or_click(page, '[data-fr-gender="男"]', mobile)
    page.fill('#fr-name', '阿青')
    tap_or_click(page, '#first-run-go', mobile)
    page.wait_for_selector('#panel-root.open .lx-card', timeout=14000)
    page.wait_for_timeout(650)
    snap('07-first-card')
    res['steps']['firstCard'] = mark('firstCard')
    res['firstCardTitle'] = page.evaluate("document.querySelector('#panel-root.open .lx-card')?.innerText?.slice(0,100)||''")

    # 首卡选第一项 → 结算 → 继续
    page.click('#panel-root.open [data-ev]')
    page.wait_for_selector('#panel-root.open .lx-card-done', timeout=9000)
    page.wait_for_timeout(350)
    snap('08-first-card-done')
    page.click('#ev-next')
    page.wait_for_timeout(650)
    if page.evaluate("!!document.querySelector('#fate-pick:not([hidden])')"):
        snap('09-fate-pick')
        res['fatePickShown'] = True
        page.click('[data-fp-confirm]')
    else:
        res['fatePickShown'] = False
    page.wait_for_selector('#first-run-next.on', timeout=10000)
    page.wait_for_timeout(300)
    snap('10-first-run-next')
    page.click('#first-run-next-go')
    page.wait_for_selector('#panel-root.open #roll', timeout=12000)
    page.wait_for_timeout(400)
    snap('11-spirit-panel')
    page.click('#roll')
    page.wait_for_timeout(800)
    snap('12-spirit-result')
    page.keyboard.press('Escape')
    page.wait_for_timeout(1200)
    dismiss_event_cards(page, log=lambda *a: None, limit=10)
    # 回舆图
    if page.evaluate("!!document.querySelector('#back-map')"):
        js_click(page, '#back-map')
    page.wait_for_timeout(1100)
    dismiss_event_cards(page, log=lambda *a: None, limit=10)
    page.wait_for_timeout(700)
    snap('13-map')
    res['steps']['map'] = mark('map')
    res['mapState'] = page.evaluate("""() => ({
      url: location.href,
      body: document.body.className,
      dockHidden: document.querySelector('#map-dock')?.hidden,
      spots: [...document.querySelectorAll('.spot')].map(e=>e.textContent.trim()).slice(0,20),
      bg: document.querySelector('#bg-img')?.getAttribute('src') || '',
      bgCurrent: document.querySelector('#bg-img')?.currentSrc || '',
      bgW: document.querySelector('#bg-img')?.naturalWidth || 0,
    })""")
    res['audioAfterMap'] = page.evaluate(AUDIO_STATE)

    # 保证录屏 30–60s
    elapsed = time.time() - t0
    if elapsed < 30.5:
        page.wait_for_timeout(int((30.5 - elapsed) * 1000))
    storage = ctx.storage_state()
    vid_path = page.video.path()
    ctx.close()
    out_webm = VID_DIR / f'flow-{tag}.webm'
    shutil.move(vid_path, out_webm)
    out_mp4 = VID_DIR / f'flow-{tag}.mp4'
    offset = max(0.0, t_tap - 0.2)
    dur, streams = finish_mp4(out_webm, out_mp4, audio_webm, offset)
    try: out_webm.unlink()
    except OSError: pass
    shutil.rmtree(tmp, ignore_errors=True)
    res['video'] = str(out_mp4.relative_to(ROOT))
    res['videoDurationSec'] = round(dur, 2)
    res['videoStreams'] = streams
    res['audioCapture'] = str(audio_webm.relative_to(ROOT)) if audio_webm.exists() else None
    res['storageState'] = storage
    return res

def rest_of_path(browser, base, width, height, mobile, storage_state, log):
    tag = f'{width}x{height}'
    shots = SHOT_ROOT / tag
    res = {'viewport': tag, 'scenes': {}, 'errors': [], 'consoleErrors': [], 'requestFailed': []}
    ctx_args = dict(viewport={'width': width, 'height': height}, device_scale_factor=1, service_workers='block')
    if mobile: ctx_args.update(is_mobile=True, has_touch=True)
    ctx = browser.new_context(storage_state=storage_state, **ctx_args)
    ctx.add_init_script(INIT)
    page = ctx.new_page()
    page.on('pageerror', lambda e: res['errors'].append(str(e)))
    page.on('console', lambda m: res['consoleErrors'].append(m.text) if m.type == 'error' else None)
    page.on('requestfailed', lambda r: res['requestFailed'].append(r.url))

    # 1) 12 个 2D 场景逐个进（深链是仓库既有的 ?scene= 玩家/兜底路径，见 H1 报告）
    for idx, key in enumerate(SCENE_KEYS, 1):
        page.goto(base + f'/scenes.html?scene={key}', wait_until='domcontentloaded')
        page.wait_for_timeout(1000)
        dismiss_goal_only(page, log=log, limit=4)
        page.wait_for_timeout(350)
        page.wait_for_function("() => { const im=document.querySelector('#bg-img'); return im && im.complete && im.naturalWidth > 0; }", timeout=12000)
        page.wait_for_timeout(450)
        fname = f'{13+idx:02d}-{key}'
        page.screenshot(path=str(shots / f'{fname}.png'))
        res['scenes'][key] = page.evaluate("""() => {
          const im = document.querySelector('#bg-img');
          return {
            url: location.href,
            src: im?.getAttribute('src') || '',
            currentSrc: im?.currentSrc || '',
            naturalWidth: im?.naturalWidth || 0,
            spots: [...document.querySelectorAll('.spot')].map(e => e.textContent.trim()).slice(0, 8),
            body: document.body.className,
            dockHidden: document.querySelector('#map-dock')?.hidden,
          };
        }""")

    # 2) 舆图热点真实点击（宗门广场 -> panorama.html?pano=plaza）
    page.goto(base + '/scenes.html?scene=map', wait_until='domcontentloaded')
    page.wait_for_timeout(1000)
    dismiss_goal_only(page, log=log, limit=4)
    hotspot = page.evaluate("""() => {
      const els = [...document.querySelectorAll('.spot')];
      const e = els.find(x => x.textContent.includes('宗门广场'));
      if (!e) return null;
      const r = e.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2, label: e.textContent.trim() };
    }""")
    res['mapHotspot'] = hotspot
    if hotspot:
        if mobile: page.touchscreen.tap(hotspot['x'], hotspot['y'])
        else: page.mouse.click(hotspot['x'], hotspot['y'])
        try:
            page.wait_for_url('**/panorama.html?pano=plaza*', timeout=9000)
            res['mapHotspotRoute'] = page.url
        except Exception as e:
            res['mapHotspotRoute'] = 'NO_NAV:' + page.url
        page.wait_for_timeout(1000)
        try: page.screenshot(path=str(shots / '25-map-hotspot-plaza.png'))
        except Exception: pass

    # 3) 后山（更多 → 后山秘境）
    page.goto(base + '/scenes.html?scene=map', wait_until='domcontentloaded')
    page.wait_for_timeout(1000)
    dismiss_goal_only(page, log=log, limit=4)
    js_click(page, '#btn-more'); page.wait_for_timeout(300)
    js_click(page, '#btn-shijing')
    try:
        page.wait_for_function("() => location.pathname.includes('shijing.html')", timeout=12000)
        page.wait_for_timeout(4500)
        try:
            page.screenshot(path=str(shots / '26-backhill.png'), timeout=60000)
        except Exception:
            page.wait_for_timeout(1500)
            page.screenshot(path=str(shots / '26-backhill.png'), timeout=60000)
        res['backhill'] = page.evaluate("""() => ({
          url: location.href, title: document.title,
          canvases: document.querySelectorAll('canvas').length,
          text: (document.body.innerText || '').slice(0, 160),
        })""")
    except Exception as e:
        res['backhill'] = {'error': str(e), 'url': page.url}

    # 4) 云游（更多 → 御剑云游）
    page.goto(base + '/scenes.html?scene=map', wait_until='domcontentloaded')
    page.wait_for_timeout(1000)
    dismiss_goal_only(page, log=log, limit=4)
    js_click(page, '#btn-more'); page.wait_for_timeout(300)
    js_click(page, '#btn-yujian')
    try:
        page.wait_for_function("() => location.pathname.includes('yujian.html')", timeout=12000)
        page.wait_for_timeout(4500)
        try:
            page.screenshot(path=str(shots / '27-yujian.png'), timeout=60000)
        except Exception:
            page.wait_for_timeout(1500)
            page.screenshot(path=str(shots / '27-yujian.png'), timeout=60000)
        res['yujian'] = page.evaluate("""() => ({
          url: location.href, title: document.title,
          canvases: document.querySelectorAll('canvas').length,
          text: (document.body.innerText || '').slice(0, 160),
        })""")
    except Exception as e:
        res['yujian'] = {'error': str(e), 'url': page.url}

    # 5) 图鉴（更多 → 图鉴）
    page.goto(base + '/scenes.html?scene=map', wait_until='domcontentloaded')
    page.wait_for_timeout(1000)
    dismiss_goal_only(page, log=log, limit=4)
    js_click(page, '#btn-more'); page.wait_for_timeout(300)
    js_click(page, '#btn-codex')
    page.wait_for_timeout(1200)
    page.screenshot(path=str(shots / '28-codex.png'))
    res['codex'] = page.evaluate("""() => ({
      open: !!document.querySelector('#panel-root.open'),
      title: document.querySelector('#panel-root.open .panel-title')?.innerText || '',
      text: (document.querySelector('#panel-root.open')?.innerText || '').slice(0, 140),
    })""")
    ctx.close()
    return res

def state_of(page):
    return page.evaluate("Object.fromEntries(Object.keys(localStorage).map(k => [k, localStorage.getItem(k)]))")

def load_state_ctx(browser, base, width, height, mobile, save_or_store, log):
    ctx_args = dict(viewport={'width': width, 'height': height}, device_scale_factor=1, service_workers='block')
    if mobile: ctx_args.update(is_mobile=True, has_touch=True)
    ctx = browser.new_context(**ctx_args)
    if isinstance(save_or_store, dict) and 'origins' in save_or_store:
        ctx.close()
        ctx = browser.new_context(storage_state=save_or_store, **ctx_args)
    elif save_or_store is not None:
        ctx.add_init_script("localStorage.setItem('lingxu.save.v1', %s); localStorage.setItem('lingxu.opened','1'); localStorage.setItem('lingxu.legal.health.v1','1'); localStorage.setItem('lingxu.hint.yujian.v1','1');" % json.dumps(json.dumps(save_or_store)))
    ctx.add_init_script(INIT)
    page = ctx.new_page()
    errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))
    return ctx, page, errs

def combat_trib_ending(browser, base, width, height, mobile, states, log):
    tag = f'{width}x{height}'
    shots = SHOT_ROOT / tag
    res = {}
    # 战斗（斗法）：mid 存档 → 剑冢 → 拔剑 → 剑冢试剑·斗法
    ctx, page, errs = load_state_ctx(browser, base, width, height, mobile, states['mid'], log)
    try:
        page.goto(base + '/scenes.html?panel=sword', wait_until='domcontentloaded')
        page.wait_for_timeout(2600)
        dismiss_goal_only(page, log=log)
        page.wait_for_timeout(600)
        res['duel'] = {'panelTitle': page.evaluate("document.querySelector('#panel-root.open .panel-title')?.innerText || ''")}
        if not page.evaluate("!!document.querySelector('#sword-duel')"):
            # 兜底：若面板被路遇卡顶掉，先收卡再看剑冢试剑按钮
            dismiss_event_cards(page, log=log, limit=6)
            js_click(page, '#btn-more')
        if page.evaluate("!!document.querySelector('#sword-duel')"):
            js_click(page, '#sword-duel')
            page.wait_for_timeout(1800)
        res['duel']['cardDuelOpen'] = page.evaluate("document.querySelector('#card-duel')?.classList.contains('on') || false")
        res['duel']['duelClass'] = page.evaluate("document.querySelector('#duel')?.className || ''")
        res['duel']['text'] = page.evaluate("(document.querySelector('#card-duel.on')?.innerText || document.querySelector('#panel-root.open')?.innerText || '').slice(0,160)")
        page.screenshot(path=str(shots / '29-battle-duel.png'))
        res['duel']['errors'] = errs
    except Exception as e:
        res['duel'] = {'error': str(e), 'url': page.url, 'errors': errs}
    ctx.close()

    # 渡劫：trib 存档 → 渡劫台 → 三问 → 引雷
    ctx, page, errs = load_state_ctx(browser, base, width, height, mobile, states['trib'], log)
    try:
        page.goto(base + '/scenes.html?panel=tribulation', wait_until='domcontentloaded')
        page.wait_for_timeout(2600)
        dismiss_goal_only(page, log=log)
        page.wait_for_timeout(500)
        q0 = page.evaluate("document.querySelector('#panel-root.open .panel-title')?.innerText || ''")
        page.screenshot(path=str(shots / '30-trib-question.png'))
        for qi in range(3):
            if page.evaluate("!!document.querySelector('[data-ans]')"):
                page.click('[data-ans]'); page.wait_for_timeout(900)
        res['trib'] = {
            'firstQuestion': q0,
            'panelBefore': page.evaluate("document.querySelector('#panel-root.open .panel-title')?.innerText || ''"),
            'hasDujie': page.evaluate("!!document.querySelector('#dujie')"),
        }
        page.screenshot(path=str(shots / '31-trib-panel.png'))
        if res['trib']['hasDujie']:
            js_click(page, '#dujie')
            page.wait_for_timeout(1300)
            page.screenshot(path=str(shots / '32-trib-cine.png'))
            page.wait_for_timeout(5200)
            res['trib']['panelAfter'] = page.evaluate("document.querySelector('#panel-root.open .panel-title')?.innerText || ''")
            page.screenshot(path=str(shots / '33-trib-after.png'))
        res['trib']['errors'] = errs
    except Exception as e:
        res['trib'] = {'error': str(e), 'url': page.url, 'errors': errs}
    ctx.close()

    # 结算（大限）：ending 存档 → showDeath → 心魔三问跳过 → 结局页 → 图鉴
    ctx, page, errs = load_state_ctx(browser, base, width, height, mobile, states['ending'], log)
    try:
        page.goto(base + '/scenes.html?scene=map', wait_until='domcontentloaded')
        page.wait_for_timeout(2600)
        dismiss_goal_only(page, log=log)
        page.evaluate("window.__scene.death()")
        page.wait_for_timeout(1000)
        if page.evaluate("!!document.querySelector('#hq-skip')"):
            res_hq = True
            page.click('#hq-skip'); page.wait_for_timeout(1600)
        else:
            res_hq = False
        res['ending'] = {
            'hqSkipped': res_hq,
            'panelTitle': page.evaluate("document.querySelector('#panel-root.open .lx-sheet-title')?.innerText || document.querySelector('#panel-root.open .panel-title')?.innerText || ''"),
            'bodyClass': page.evaluate("document.body.className"),
            'hasFinal': page.evaluate("!!document.querySelector('#panel-root.open .lx-final')"),
        }
        page.screenshot(path=str(shots / '34-ending.png'))
        if page.evaluate("!!document.querySelector('#open-codex-end')"):
            js_click(page, '#open-codex-end')
            page.wait_for_timeout(1200)
            res['codexAfterEnding'] = {
                'title': page.evaluate("document.querySelector('#panel-root.open .panel-title')?.innerText || ''"),
                'text': page.evaluate("(document.querySelector('#panel-root.open')?.innerText || '').slice(0, 140)"),
            }
            page.screenshot(path=str(shots / '35-codex-from-ending.png'))
        else:
            res['codexAfterEnding'] = {'error': 'no #open-codex-end'}
        res['ending']['errors'] = errs
    except Exception as e:
        res['ending'] = {'error': str(e), 'url': page.url, 'errors': errs}
    ctx.close()
    return res

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--only', default='')
    args = ap.parse_args()
    srv, base = start_server()
    print('BASE', base)
    states = {}
    for k in ['mid', 'trib', 'ending']:
        p = Path('/tmp/lxstates') / f'{k}.json'
        if p.exists():
            states[k] = json.loads(p.read_text(encoding='utf-8'))['save']
    out = {'base': base, 'viewports': {}, 'combat': {}}
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for width, height, mobile in [(1920, 1080, False), (390, 844, True)]:
            tag = f'{width}x{height}'
            if args.only and args.only != tag:
                continue
            print('=== main flow', tag)
            mf = main_flow(browser, base, width, height, mobile)
            storage = mf.pop('storageState')
            print('  main flow done', mf.get('video'), mf.get('videoDurationSec'), 'firstCard', mf['steps'].get('firstCard'), 'map', mf['steps'].get('map'))
            print('  errors', mf['errors'][:3], 'reqfail', mf['requestFailed'][:3])
            print('=== rest of path', tag)
            rest = rest_of_path(browser, base, width, height, mobile, storage, print)
            print('  scenes ok', len(rest['scenes']), 'backhill', rest.get('backhill', {}).get('url'), 'yujian', rest.get('yujian', {}).get('url'), 'codex', rest.get('codex', {}).get('open'))
            print('  errors', rest['errors'][:3])
            print('=== combat/trib/ending', tag)
            ct = combat_trib_ending(browser, base, width, height, mobile, states, print)
            print('  duel', ct.get('duel', {}).get('cardDuelOpen'), ct.get('duel', {}).get('panelTitle'), 'trib', ct.get('trib', {}).get('panelAfter'), 'ending', ct.get('ending', {}).get('panelTitle'), ct.get('ending', {}).get('hasFinal'))
            out['viewports'][tag] = {'main': mf, 'rest': rest}
            out['combat'][tag] = ct
        browser.close()
    srv.shutdown()
    (OUT / 'walkthrough.json').write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding='utf-8')
    print('WROTE', OUT / 'walkthrough.json')

if __name__ == '__main__':
    main()
