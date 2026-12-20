#!/usr/bin/env python3
"""R-23 C1.2 转场实测：落地 / 推门 / 进秘境 / 归秘境 / 回大世界（含可跳过点）。
记录点击→新页文档创建（performance.timeOrigin 差），避免 Playwright 轮询失真。"""
import http.server, socketserver, threading, os, json, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[5]; DIST = ROOT / 'dist'
OUT = ROOT / 'docs/review/r23/C1/after'; OUT.mkdir(parents=True, exist_ok=True)
CHROME = os.environ.get('CHROME_PATH', '/opt/google/chrome/google-chrome')

class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
        '.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json',
        '.woff2':'font/woff2','.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png',
        '.jpg':'image/jpeg','.mp3':'audio/mpeg','.glb':'model/gltf-binary'}
    def __init__(self,*a,**kw): super().__init__(*a,directory=str(DIST),**kw)
    def log_message(self,*a): pass
srv = socketserver.ThreadingTCPServer(('127.0.0.1',0),Handler); srv.daemon_threads=True
threading.Thread(target=srv.serve_forever,daemon=True).start()
BASE = f'http://127.0.0.1:{srv.server_address[1]}'

def wait_path(pg, suffix, timeout=60000, extra='true'):
    t=time.time()
    while time.time()-t<timeout:
        try:
            if pg.evaluate(f"()=>location.pathname.endsWith('{suffix}') && ({extra})"): return True
        except Exception: pass
        time.sleep(0.1)
    raise TimeoutError(suffix)

def main():
    res = {'env':'headless Chrome / SwiftShader', 'cases': {}}
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, headless=True, args=[
            '--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-gpu'])
        ctx = b.new_context(viewport={'width':1280,'height':720}, locale='zh-CN')
        pg = ctx.new_page()
        # 1) 落地回后山：不跳过（420ms）
        pg.goto(BASE+'/yunjian.html?debug=1&auto=1&q=low&spawn=backhill', wait_until='domcontentloaded', timeout=60000)
        pg.wait_for_function('()=>window.__yunjian && window.__yunjian.ready()', timeout=90000, polling=100)
        pg.evaluate("()=>{sessionStorage.setItem('m_land', String(performance.timeOrigin+performance.now())); window.__yunjian.land();}")
        wait_path(pg, '/backhill.html', extra="location.search.includes('from=yunjian')")
        nav1 = pg.evaluate("()=>Math.round(performance.timeOrigin - Number(sessionStorage.getItem('m_land')))")
        res['cases']['yunjian_land_normal'] = {'navMs': nav1, 'target': pg.url.split('/')[-1]}
        # 2) 落地可跳过：按 R 后 100ms 再按 Esc
        pg.goto(BASE+'/yunjian.html?debug=1&auto=1&q=low&spawn=backhill', wait_until='domcontentloaded', timeout=60000)
        pg.wait_for_function('()=>window.__yunjian && window.__yunjian.ready()', timeout=90000, polling=100)
        pg.evaluate("()=>{sessionStorage.setItem('m_skip', String(performance.timeOrigin+performance.now())); window.__yunjian.land(); setTimeout(()=>window.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',bubbles:true})), 100);}")
        wait_path(pg, '/backhill.html', extra="location.search.includes('from=yunjian')")
        nav2 = pg.evaluate("()=>Math.round(performance.timeOrigin - Number(sessionStorage.getItem('m_skip')))")
        res['cases']['yunjian_land_skip100ms'] = {'navMs': nav2, 'skipKey': 'Escape@100ms'}
        # 3) 回大世界正常 / 跳过
        pg.goto(BASE+'/backhill.html?from=lingxu2d&q=low', wait_until='domcontentloaded', timeout=60000)
        pg.wait_for_function('()=>window.__backhill && window.__backhill.ready', timeout=90000, polling=100)
        pg.evaluate("()=>{sessionStorage.setItem('m_yj', String(performance.timeOrigin+performance.now())); document.getElementById('btn-yunjian').dispatchEvent(new MouseEvent('click',{bubbles:true}));}")
        wait_path(pg, '/yunjian.html')
        nav3 = pg.evaluate("()=>Math.round(performance.timeOrigin - Number(sessionStorage.getItem('m_yj')))")
        res['cases']['backhill_to_yunjian_normal'] = {'navMs': nav3}
        pg.goto(BASE+'/backhill.html?from=lingxu2d&q=low', wait_until='domcontentloaded', timeout=60000)
        pg.wait_for_function('()=>window.__backhill && window.__backhill.ready', timeout=90000, polling=100)
        pg.evaluate("()=>{sessionStorage.setItem('m_yjskip', String(performance.timeOrigin+performance.now())); document.getElementById('btn-yunjian').dispatchEvent(new MouseEvent('click',{bubbles:true})); setTimeout(()=>window.dispatchEvent(new KeyboardEvent('keydown',{code:'Enter',bubbles:true})), 80);}")
        wait_path(pg, '/yunjian.html')
        nav4 = pg.evaluate("()=>Math.round(performance.timeOrigin - Number(sessionStorage.getItem('m_yjskip')))")
        res['cases']['backhill_to_yunjian_skip80ms'] = {'navMs': nav4, 'skipKey': 'Enter@80ms'}
        # 4) 后山 → 舆图 正常 / 跳过
        pg.goto(BASE+'/backhill.html?from=yunjian&q=low', wait_until='domcontentloaded', timeout=60000)
        pg.wait_for_function('()=>window.__backhill && window.__backhill.ready', timeout=90000, polling=100)
        pg.evaluate("()=>{sessionStorage.setItem('m_home', String(performance.timeOrigin+performance.now())); document.getElementById('btn-home').dispatchEvent(new MouseEvent('click',{bubbles:true}));}")
        wait_path(pg, '/scenes.html', extra="location.search.includes('scene=map')")
        nav5 = pg.evaluate("()=>Math.round(performance.timeOrigin - Number(sessionStorage.getItem('m_home')))")
        res['cases']['backhill_to_map_normal'] = {'navMs': nav5, 'url': pg.url.split('/')[-1]}
        pg.goto(BASE+'/backhill.html?from=yunjian&q=low', wait_until='domcontentloaded', timeout=60000)
        pg.wait_for_function('()=>window.__backhill && window.__backhill.ready', timeout=90000, polling=100)
        pg.evaluate("()=>{sessionStorage.setItem('m_homeskip', String(performance.timeOrigin+performance.now())); document.getElementById('btn-home').dispatchEvent(new MouseEvent('click',{bubbles:true})); setTimeout(()=>window.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',bubbles:true})), 80);}")
        wait_path(pg, '/scenes.html', extra="location.search.includes('scene=map')")
        nav6 = pg.evaluate("()=>Math.round(performance.timeOrigin - Number(sessionStorage.getItem('m_homeskip')))")
        res['cases']['backhill_to_map_skip80ms'] = {'navMs': nav6, 'skipKey':'Escape@80ms'}
        # 5) 推门即时反馈 + 跳过
        pg.goto(BASE+'/backhill.html?q=low', wait_until='domcontentloaded', timeout=60000)
        pg.wait_for_function('()=>window.__backhill && window.__backhill.ready', timeout=90000, polling=100)
        portal = pg.evaluate("""()=>new Promise((resolve)=>{
          const B=window.__backhill, el=document.getElementById('portal'), veil=document.querySelector('#portal .p-veil');
          const t0=performance.now(); B.open('grove');
          const openClsMs = window.__backhillPortalOpenClsMs;
          const cls = el.className; const disp = getComputedStyle(el).display;
          setTimeout(()=>veil.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})), 30);
          const check=()=>{ if(el.classList.contains('reveal')){ const tr=performance.now(); const timing=B.portalTiming(); B.close(); const tc=performance.now();
            const wc=()=>{ if(!el.classList.contains('open')) resolve({openClsMs, cls, disp, skipRevealMs:Math.round(tr-t0), closeMs:Math.round(performance.now()-tc), timing});
              else if(performance.now()-tc>5000) resolve({openClsMs,cls,disp,skipRevealMs:Math.round(tr-t0),closeMs:-1,timing}); else setTimeout(wc,20); }; wc();
          } else if(performance.now()-t0>6000) resolve({openClsMs,cls,disp,skipRevealMs:-1}); else setTimeout(check,20); };
          setTimeout(check,20);
        })""")
        res['cases']['portal_open_skip'] = portal
        ctx.close(); b.close()
    (OUT/'transitions_timing.json').write_text(json.dumps(res, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
    print(json.dumps(res, ensure_ascii=False, indent=1))

if __name__ == '__main__': main()
