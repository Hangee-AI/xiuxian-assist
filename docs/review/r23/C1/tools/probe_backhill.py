#!/usr/bin/env python3
"""R-23 C1.4：后山三界门 hub 首帧 / 行走帧率 / 推门 / 归秘境 / 回大世界盖层实测。无 GPU：SwiftShader 口径。"""
import http.server, socketserver, threading, os, json, sys, time, hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[5]
DIST = ROOT / 'dist'
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else (ROOT / 'docs/review/r23/C1/after')
OUT.mkdir(parents=True, exist_ok=True)

class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
        '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
        '.woff2': 'font/woff2', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png',
        '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.glb': 'model/gltf-binary'}
    def __init__(self, *a, **kw): super().__init__(*a, directory=str(DIST), **kw)
    def log_message(self, *a): pass

srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), Handler)
srv.daemon_threads = True
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{srv.server_address[1]}'
CHROME = os.environ.get('CHROME_PATH', '/opt/google/chrome/google-chrome')

def main():
    res = {'env': {'rendererExpected': 'SwiftShader (no hardware GPU)', 'note': 'headless Chrome SwiftShader; fps 不代表真机'}, 'cases': {}}
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, headless=True, args=[
            '--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader',
            '--disable-gpu', '--hide-scrollbars', '--force-color-profile=srgb'])
        for tag, w, h, q, mobile in [
            ('1920x1080_default', 1920, 1080, '', False),
            ('1920x1080_q_low', 1920, 1080, '&q=low', False),
            ('390x844_default', 390, 844, '', True),
        ]:
            kw = dict(viewport={'width': w, 'height': h}, device_scale_factor=1, locale='zh-CN', color_scheme='dark')
            if mobile:
                kw['has_touch'] = True
                kw['is_mobile'] = True
            ctx = b.new_context(**kw)
            pg = ctx.new_page()
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            t0 = time.time()
            pg.goto(BASE + f'/backhill.html?debug=1{q}', wait_until='commit', timeout=60000)
            pg.wait_for_function('()=>window.__backhill && window.__backhill.ready', timeout=120000, polling=100)
            wallReady = round((time.time() - t0) * 1000)
            ff = pg.evaluate('()=>window.__backhill.firstFrame()')
            # 等首帧真正画出来
            try:
                pg.wait_for_function('()=>window.__backhill.firstFrameMs > 0', timeout=90000, polling=100)
            except Exception:
                pass
            ff2 = pg.evaluate('()=>window.__backhill.firstFrame()')
            qual = pg.evaluate('()=>window.__backhill.quality ? window.__backhill.quality() : null')
            # 行走帧率：真实按键 W 持续走 4 秒，页面内 rAF 计帧
            pg.evaluate("()=>window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW',key:'w',bubbles:true}))")
            fps = pg.evaluate('''()=>new Promise((resolve)=>{
              let n=0; const t0=performance.now(); let worst=0; let last=t0;
              const step=(now)=>{ n++; const d=now-last; last=now; if(d>worst) worst=d; if(now-t0<4000) requestAnimationFrame(step); else resolve({frames:n, ms:+(now-t0).toFixed(1), fps:+(n/((now-t0)/1000)).toFixed(2), worstFrameMs:+worst.toFixed(1)}); };
              requestAnimationFrame(step);
            })''')
            pg.evaluate("()=>window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW',key:'w',bubbles:true}))")
            # 推门：openPortal + 等待 reveal + 关闭
            portal = pg.evaluate('''()=>new Promise((resolve)=>{
              const B=window.__backhill, el=document.getElementById('portal');
              const t0=performance.now();
              const ok=B.open('grove');
              const openCls=el.className;
              const check=()=>{
                if(el.classList.contains('reveal')) {
                  const timing=B.portalTiming();
                  const tReveal=performance.now();
                  B.close();
                  const tClose=performance.now();
                  const waitClose=()=>{
                    if(!el.classList.contains('open')) resolve({ok,openCls,revealMs:Math.round(tReveal-t0), closeCallMs:Math.round(tClose-tReveal), closeMs:Math.round(performance.now()-tClose), timing});
                    else if(performance.now()-tClose>8000) resolve({ok,openCls,revealMs:Math.round(tReveal-t0),closeMs:-1,timing});
                    else setTimeout(waitClose, 40);
                  };
                  waitClose();
                } else if(performance.now()-t0>15000) resolve({ok,openCls,revealMs:-1,timeout:true,className:el.className});
                else setTimeout(check, 40);
              };
              setTimeout(check, 50);
            })''')

            # 推门可跳过点：打开后 30ms 点盖层，应立刻 reveal
            skip = pg.evaluate("""()=>new Promise((resolve)=>{
              const B=window.__backhill, el=document.getElementById('portal'), veil=document.querySelector('#portal .p-veil');
              const t0=performance.now();
              B.open('grove');
              setTimeout(()=>{ veil.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); }, 30);
              const check=()=>{
                if(el.classList.contains('reveal')) {
                  const tReveal=performance.now();
                  const timing=B.portalTiming();
                  B.close();
                  setTimeout(()=>resolve({skipRevealMs:Math.round(tReveal-t0), classNow:el.className, timing}), 400);
                } else if(performance.now()-t0>6000) resolve({skipRevealMs:-1,classNow:el.className});
                else setTimeout(check, 20);
              };
              setTimeout(check, 20);
            })""")
            # 截图（行走完毕、门关后）
            shot = str(OUT / f'backhill_hub_{tag}.png')
            try:
                pg.screenshot(path=shot, timeout=60000)
            except Exception as e:
                shot = f'ERR {e}'
            res['cases'][tag] = {
                'viewport': [w, h], 'q': q or 'default',
                'wallReadyMs': wallReady,
                'firstFrame': ff2, 'firstFrameAtReady': ff,
                'quality': qual,
                'walk4s': fps,
                'portal': portal,
                'portalSkip': skip,
                'screenshot': shot,
                'pageErrors': errs,
            }
            print(tag, 'ready', wallReady, 'ff', ff2.get('firstFrameMs'), 'fps', fps, 'portal', portal.get('revealMs'), portal.get('closeMs'), 'skip', skip.get('skipRevealMs'))
            ctx.close()
        b.close()
    (OUT / 'backhill_perf.json').write_text(json.dumps(res, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print('done', OUT)

if __name__ == '__main__':
    main()
