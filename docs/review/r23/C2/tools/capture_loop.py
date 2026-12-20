#!/usr/bin/env python3
"""R-23 C2 · 标题 → 舆图 → 后山 → 大世界 → 落地回后山 → 回舆图 回路走查（连续录屏，无剪接）。
用法: python3 capture_loop.py 1920x1080|390x844
headless Chrome + SwiftShader；时间按页面 performance.timeOrigin 实测。"""
import http.server, socketserver, threading, os, json, sys, time, shutil, subprocess, hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[5]
DIST = ROOT / 'dist'
OUT = ROOT / 'docs/review/r23/C2/after'
OUT.mkdir(parents=True, exist_ok=True)
TAG = sys.argv[1] if len(sys.argv) > 1 else '1920x1080'
W, H = map(int, TAG.split('x'))
MOBILE = W < 500
CHROME = os.environ.get('CHROME_PATH', '/opt/google/chrome/google-chrome')

class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
        '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
        '.woff2': 'font/woff2', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png',
        '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.glb': 'model/gltf-binary'}
    def __init__(self, *a, **kw): super().__init__(*a, directory=str(DIST), **kw)
    def log_message(self, *a): pass

srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), Handler); srv.daemon_threads = True
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{srv.server_address[1]}'

AUDIO_WRAP = r"""
(() => {
  const Orig = window.Audio;
  window.__allAudios = [];
  function TrackedAudio(...args) {
    const a = new Orig(...args);
    window.__allAudios.push(a);
    return a;
  }
  TrackedAudio.prototype = Orig.prototype;
  window.Audio = TrackedAudio;
})();
"""

def new_ctx(b, mobile, seed, record_dir=None, video_size=None):
    kw = dict(viewport={'width': W, 'height': H}, device_scale_factor=1, locale='zh-CN', color_scheme='dark')
    if mobile:
        kw['has_touch'] = True
        kw['is_mobile'] = True
    if record_dir:
        kw['record_video_dir'] = record_dir
        kw['record_video_size'] = video_size or {'width': W, 'height': H}
    ctx = b.new_context(**kw)
    ctx.add_init_script(AUDIO_WRAP)
    if seed:
        ctx.add_init_script("(function(){try{localStorage.setItem('lingxu.save.v1', %s);}catch(e){}})();" % json.dumps(seed))
    return ctx

def seed_save(b):
    ctx = new_ctx(b, MOBILE, None)
    pg = ctx.new_page()
    pg.goto(BASE + '/scenes.html?scene=map', wait_until='domcontentloaded', timeout=60000)
    pg.wait_for_selector('#spots[data-scene="map"] .spot', timeout=45000)
    pg.wait_for_timeout(1700)
    try:
        if pg.evaluate("()=>{const e=document.getElementById('fate-pick'); return !!e && e.classList.contains('on');}"):
            pg.wait_for_function("()=>{const e=document.getElementById('fate-pick'); return !e || e.dataset.flip==='settled';}", timeout=12000)
            pg.wait_for_timeout(300)
            pg.evaluate("()=>document.querySelector('[data-fp-skip]')?.click()")
            pg.wait_for_timeout(600)
    except Exception as e:
        print('seed dismiss', e)
    s = pg.evaluate("()=>localStorage.getItem('lingxu.save.v1')")
    ctx.close()
    return s

def jump_t(J, tag):
    return f"()=>{{sessionStorage.setItem('r23_mark', JSON.stringify({{tag:'{tag}', t0: performance.timeOrigin + performance.now()}})); return true;}}"

def read_mark(pg):
    return pg.evaluate("()=>{try{return JSON.parse(sessionStorage.getItem('r23_mark')||'null')}catch(e){return null}}")

def stable_save(raw):
    try:
        d = json.loads(raw or '{}')
    except Exception:
        return {}
    l = d.get('life') or {}
    return {
        'name': l.get('name'), 'gender': l.get('gender'), 'year': l.get('year'), 'realm': l.get('realm'),
        'age': l.get('age'), 'hp': l.get('hp'), 'origin': (l.get('origin') or {}).get('id') if isinstance(l.get('origin'), dict) else l.get('origin'),
        'chronicle_len': len(l.get('chronicle') or []), 'bag': l.get('bag'), 'spirit': l.get('spirit'),
        'merit': d.get('merit'), 'done_keys': sorted((d.get('done') or {}).keys()),
    }

def dismiss_fate(pg):
    pg.wait_for_timeout(1500)
    try:
        if pg.evaluate("()=>{const e=document.getElementById('fate-pick'); return !!e && e.classList.contains('on');}"):
            pg.wait_for_function("()=>{const e=document.getElementById('fate-pick'); return !e || e.dataset.flip==='settled';}", timeout=12000)
            pg.wait_for_timeout(250)
            pg.evaluate("()=>document.querySelector('[data-fp-skip]')?.click()")
            pg.wait_for_timeout(500)
    except Exception as e:
        print('dismiss', e)

def main():
    shutil.rmtree('/tmp/r23c2_video_' + TAG, ignore_errors=True)
    vdir = Path('/tmp/r23c2_video_' + TAG); vdir.mkdir(parents=True)
    res = {'tag': TAG, 'viewport': [W, H], 'mobile': MOBILE, 'hops': [], 'checks': {}, 'errors': []}
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, headless=True, args=[
            '--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader',
            '--disable-gpu', '--hide-scrollbars', '--force-color-profile=srgb'])
        seed = seed_save(b)
        res['seedSaveLen'] = len(seed or '')
        ctx = new_ctx(b, MOBILE, seed, record_dir=str(vdir), video_size={'width': W, 'height': H})
        pg = ctx.new_page()
        pg.on('pageerror', lambda e: res['errors'].append(str(e)))
        def wait_path(suffix, timeout=120000, extra='true'):
            t = time.time()
            while time.time() - t < timeout:
                try:
                    if pg.evaluate(f"()=>location.pathname.endsWith('{suffix}') && ({extra})"):
                        return True
                except Exception:
                    pass
                time.sleep(0.12)
            raise TimeoutError(f'wait path {suffix}')
        def mark_nav(tag):
            pg.evaluate(f"()=>sessionStorage.setItem('r23_mark', JSON.stringify({{tag:'{tag}', t0: performance.timeOrigin + performance.now()}}))")
        # 标题
        t = time.time()
        pg.goto(BASE + '/index.html?nointro=1', wait_until='domcontentloaded', timeout=60000)
        pg.wait_for_selector('#menu-continue:not([disabled])', timeout=30000)
        pg.wait_for_timeout(600)
        res['hops'].append({'hop': 'load-title', 'wallMs': round((time.time()-t)*1000)})
        # 标题 -> 全景 (子跳)
        t = time.time(); pg.evaluate("()=>{sessionStorage.setItem('r23_t2p_t0', String(performance.timeOrigin+performance.now())); document.querySelector('#menu-continue').dispatchEvent(new MouseEvent('click',{bubbles:true}));}")
        wait_path('/panorama.html', timeout=60000)
        pg.wait_for_function('()=>window.__pano', timeout=30000)
        nav_ms = pg.evaluate("()=>Math.round(performance.timeOrigin - Number(sessionStorage.getItem('r23_t2p_t0')))")
        res['hops'].append({'hop': 'title->pano', 'wallMs': round((time.time()-t)*1000), 'navMs': nav_ms})
        # 跳过进场（若有）
        pg.wait_for_timeout(500)
        try:
            pg.evaluate("()=>{const s=document.getElementById('intro-skip'); if(s && s.offsetParent) s.click();}")
        except Exception: pass
        pg.wait_for_timeout(700)
        # 全景 -> 舆图（叩门）
        t = time.time(); pg.evaluate("()=>{sessionStorage.setItem('r23_p2m_t0', String(performance.timeOrigin+performance.now())); const p=window.__pano; const s=(p.spots||[]).find(x=>x.act==='enter'); if(s) p.observe(s);}")
        wait_path('/scenes.html', timeout=60000, extra="location.search.includes('scene=map')")
        pg.wait_for_selector('#spots[data-scene="map"] .spot', timeout=45000)
        nav_ms = pg.evaluate("()=>Math.round(performance.timeOrigin + performance.now() - Number(sessionStorage.getItem('r23_p2m_t0')))")
        res['hops'].append({'hop': 'pano->map', 'wallMs': round((time.time()-t)*1000), 'navMs': nav_ms})
        dismiss_fate(pg)
        save_before_loop = pg.evaluate("()=>localStorage.getItem('lingxu.save.v1')")
        res['checks']['mapSpots'] = pg.evaluate("()=>document.querySelectorAll('#spots[data-scene=\"map\"] .spot').length")
        # 舆图 -> 后山
        t = time.time(); pg.evaluate("()=>{sessionStorage.setItem('r23_map_t0', String(performance.timeOrigin+performance.now())); [...document.querySelectorAll('#spots .spot')].find(x=>x.textContent.includes('后山秘境')).click();}")
        wait_path('/backhill.html', timeout=90000)
        pg.wait_for_function('()=>window.__backhill && window.__backhill.ready', timeout=120000)
        backhill1 = pg.evaluate("()=>({ff:window.__backhill.firstFrame(), from:window.__backhill.query(), navMs: Math.round(performance.timeOrigin - Number(sessionStorage.getItem('r23_map_t0')))})")
        res['hops'].append({'hop': 'map->backhill', 'wallMs': round((time.time()-t)*1000), 'navMs': backhill1['navMs'], 'firstFrame': backhill1['ff'], 'from': backhill1['from']})
        # 后山 -> 大世界
        t = time.time(); pg.evaluate("()=>{sessionStorage.setItem('r23_b2y_t0', String(performance.timeOrigin + performance.now())); document.getElementById('btn-yunjian').dispatchEvent(new MouseEvent('click',{bubbles:true}));}")
        wait_path('/yunjian.html', timeout=90000)
        pg.wait_for_function('()=>window.__yunjian && window.__yunjian.ready()', timeout=120000)
        yj = pg.evaluate("()=>({timings:window.__yunjian.timings(), navMs: Math.round(performance.timeOrigin - Number(sessionStorage.getItem('r23_b2y_t0'))), url:location.href})")
        res['hops'].append({'hop': 'backhill->yunjian', 'wallMs': round((time.time()-t)*1000), 'navMs': yj['navMs'], 'timings': yj['timings'], 'url': yj['url']})
        # 大世界 -> 落地回后山
        t = time.time()
        pg.evaluate("()=>{sessionStorage.setItem('r23_y2b_t0', String(performance.timeOrigin + performance.now())); if(window.innerWidth<500) { document.querySelector('[data-touch=\"land\"]')?.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); } else { window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyR',bubbles:true})); }}")
        wait_path('/backhill.html', timeout=90000, extra="location.search.includes('from=yunjian')")
        pg.wait_for_function('()=>window.__backhill && window.__backhill.ready', timeout=120000)
        bh2 = pg.evaluate("()=>({ff:window.__backhill.firstFrame(), from:window.__backhill.query(), navMs: Math.round(performance.timeOrigin - Number(sessionStorage.getItem('r23_y2b_t0'))), transition:window.__backhill.transitionTiming(), fromYunjian:window.__backhill.fromYunjian()})")
        res['hops'].append({'hop': 'yunjian->backhill', 'wallMs': round((time.time()-t)*1000), 'navMs': bh2['navMs'], 'firstFrame': bh2['ff'], 'from': bh2['from'], 'fromYunjian': bh2['fromYunjian'], 'transition': bh2['transition']})
        res['checks']['backhillFromYunjianFlag'] = bool(bh2['fromYunjian'])
        # 后山 -> 舆图
        t = time.time(); pg.evaluate("()=>{sessionStorage.setItem('r23_b2m_t0', String(performance.timeOrigin + performance.now())); document.getElementById('btn-home').dispatchEvent(new MouseEvent('click',{bubbles:true}));}")
        wait_path('/scenes.html', timeout=90000, extra="location.search.includes('scene=map')")
        pg.wait_for_selector('#spots[data-scene="map"] .spot', timeout=45000)
        after = pg.evaluate("()=>({navMs: Math.round(performance.timeOrigin - Number(sessionStorage.getItem('r23_b2m_t0'))), url:location.href})")
        dismiss_fate(pg)
        res['hops'].append({'hop': 'backhill->map', 'wallMs': round((time.time()-t)*1000), 'navMs': after['navMs'], 'url': after['url']})
        save_after = pg.evaluate("()=>localStorage.getItem('lingxu.save.v1')")
        res['checks']['saveBeforeLen'] = len(save_before_loop or '')
        res['checks']['saveAfterLen'] = len(save_after or '')
        res['checks']['saveStableBefore'] = stable_save(save_before_loop)
        res['checks']['saveStableAfter'] = stable_save(save_after)
        res['checks']['saveStableEqual'] = res['checks']['saveStableBefore'] == res['checks']['saveStableAfter']
        res['checks']['savePresent'] = bool(save_after)
        # 截图（舆图回后）
        pg.screenshot(path=str(OUT / f'loop_map_return_{TAG}.png'), timeout=60000)
        # 舆图 -> 标题（BGM 叠音检查）
        mark_nav('map->title')
        t = time.time(); pg.goto(BASE + '/index.html', wait_until='domcontentloaded', timeout=60000)
        pg.wait_for_selector('#menu-continue', timeout=20000)
        pg.wait_for_timeout(700)
        pg.evaluate("()=>document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))")
        pg.evaluate("()=>document.body.dispatchEvent(new MouseEvent('click',{bubbles:true}))")
        audio_samples = []
        for i in range(5):
            pg.wait_for_timeout(900)
            audio_samples.append(pg.evaluate("()=>(window.__allAudios||[]).map(a=>({src:(a.src||'').split('/').pop(),paused:!!a.paused,ended:!!a.ended})).filter(a=>!a.paused&&!a.ended&&a.src)"))
        res['hops'].append({'hop': 'map->title', 'wallMs': round((time.time()-t)*1000)})
        res['checks']['titleAudioSamples'] = audio_samples
        res['checks']['titleMaxPlaying'] = max([len(s) for s in audio_samples] or [0])
        res['checks']['titleSustainedMulti'] = all(len(s) > 1 for s in audio_samples[1:]) if len(audio_samples) > 1 else False
        ctx.close()
        b.close()
    # 视频：Playwright 按页面导航可能落多个 webm；检查并合成
    vids = sorted(vdir.glob('*.webm'))
    res['checks']['videoParts'] = [v.name for v in vids]
    outmp4 = OUT / f'loop_{TAG}.mp4'
    if len(vids) == 1:
        subprocess.run(['ffmpeg','-y','-i',str(vids[0]),'-vf','fps=25,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','24','-movflags','+faststart',str(outmp4)], check=True, capture_output=True)
    elif len(vids) > 1:
        lst = Path(f'/tmp/r23c2_vids_{TAG}.txt')
        with lst.open('w') as f:
            for v in vids: f.write(f"file '{v}'\n")
        subprocess.run(['ffmpeg','-y','-f','concat','-safe','0','-i',str(lst),'-vf','fps=25,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','24','-movflags','+faststart',str(outmp4)], check=True, capture_output=True)
    res['video'] = str(outmp4.relative_to(ROOT)) if outmp4.exists() else None
    if outmp4.exists():
        pr = subprocess.run(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=width,height,duration','-of','json',str(outmp4)], capture_output=True, text=True)
        try: res['videoMeta'] = json.loads(pr.stdout)['streams'][0]
        except Exception: pass
    (OUT / f'loop_{TAG}.json').write_text(json.dumps(res, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(TAG, 'hops:', [(h['hop'], h.get('wallMs'), h.get('navMs')) for h in res['hops']])
    print('checks:', {k:res['checks'][k] for k in ['saveStableEqual','savePresent','titleMaxPlaying','titleSustainedMulti','backhillFromYunjianFlag','videoParts']})
    print('errors:', res['errors'][:5], 'video:', res.get('video'), res.get('videoMeta'))

def read_mark_after(pg, tag):
    return 0

if __name__ == '__main__':
    main()
