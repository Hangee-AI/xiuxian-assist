#!/usr/bin/env python3
"""R-23 C2 断网走查：SW 预热后服务端真断网，走 标题→舆图→后山→大世界→落地后山→回舆图。"""
import http.server, socketserver, threading, json, time, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[5]; DIST = ROOT / 'dist'
OUT = ROOT / 'docs/review/r23/C2/after'; OUT.mkdir(parents=True, exist_ok=True)
CHROME = '/opt/google/chrome/google-chrome'
STATE={'offline':False}

class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,
        '.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json',
        '.woff2':'font/woff2','.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png',
        '.jpg':'image/jpeg','.mp3':'audio/mpeg','.glb':'model/gltf-binary','.wasm':'application/wasm'}
    def __init__(self,*a,**kw): super().__init__(*a,directory=str(DIST),**kw)
    def log_message(self,*a): pass
    def do_GET(self):
        if STATE['offline']:
            try: self.connection.close()
            except Exception: pass
            return
        return super().do_GET()
    def do_HEAD(self):
        if STATE['offline']:
            try: self.connection.close()
            except Exception: pass
            return
        return super().do_HEAD()
srv=socketserver.ThreadingTCPServer(('127.0.0.1',0),Handler); srv.daemon_threads=True
threading.Thread(target=srv.serve_forever,daemon=True).start()
BASE=f'http://127.0.0.1:{srv.server_address[1]}'

def wait_path(pg, suffix, timeout=120000, extra='true'):
    t=time.time()
    while time.time()-t<timeout:
        try:
            if pg.evaluate(f"()=>location.pathname.endsWith('{suffix}') && ({extra})"): return True
        except Exception: pass
        time.sleep(0.1)
    raise TimeoutError(suffix)
def dismiss_fate(pg):
    pg.wait_for_timeout(1400)
    try:
        if pg.evaluate("()=>{const e=document.getElementById('fate-pick'); return !!e && e.classList.contains('on');}"):
            pg.wait_for_function("()=>{const e=document.getElementById('fate-pick'); return !e || e.dataset.flip==='settled';}", timeout=12000, polling=100)
            pg.wait_for_timeout(250); pg.evaluate("()=>document.querySelector('[data-fp-skip]')?.click()"); pg.wait_for_timeout(500)
    except Exception: pass

def main():
    res={'steps': [], 'errors': []}
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=CHROME, headless=True, args=[
            '--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader',
            '--disable-gpu','--hide-scrollbars','--force-color-profile=srgb'])
        # seed save
        c0=b.new_context(viewport={'width':1280,'height':720}, locale='zh-CN'); p0=c0.new_page()
        p0.goto(BASE+'/scenes.html?scene=map', wait_until='domcontentloaded', timeout=60000)
        p0.wait_for_selector('#spots[data-scene="map"] .spot', timeout=45000); dismiss_fate(p0)
        seed=p0.evaluate("()=>localStorage.getItem('lingxu.save.v1')"); c0.close()
        ctx=b.new_context(viewport={'width':1280,'height':720}, locale='zh-CN')
        ctx.add_init_script("(function(){try{localStorage.setItem('lingxu.save.v1', %s);}catch(e){}})();" % json.dumps(seed))
        pg=ctx.new_page(); pg.on('pageerror', lambda e: res['errors'].append(str(e)))
        # 在线预热（SW install + 页面/资源运行时缓存）
        for url, check in [
            ('/index.html?nointro=1', None),
            ('/panorama.html?nointro=1', '()=>window.__pano'),
            ('/scenes.html?scene=map', None),
            ('/backhill.html?from=lingxu2d&q=low', '()=>window.__backhill && window.__backhill.ready'),
            ('/yunjian.html?spawn=backhill&debug=1&q=low', '()=>window.__yunjian && window.__yunjian.ready()'),
        ]:
            pg.goto(BASE+url, wait_until='domcontentloaded', timeout=60000)
            if check: pg.wait_for_function(check, timeout=120000, polling=100)
            pg.wait_for_timeout(700)
        pg.goto(BASE+'/index.html?nointro=1', wait_until='domcontentloaded', timeout=60000)
        pg.wait_for_function('()=>navigator.serviceWorker && navigator.serviceWorker.ready', timeout=60000, polling=150)
        pg.wait_for_timeout(800)
        try:
            pg.reload(wait_until='domcontentloaded', timeout=45000)
            pg.wait_for_function('()=>!!navigator.serviceWorker.controller', timeout=30000, polling=150)
        except Exception: pass
        res['swController']=pg.evaluate("()=>!!navigator.serviceWorker.controller")
        # 断网
        STATE['offline']=True
        try:
            pg.reload(wait_until='domcontentloaded', timeout=45000)
            pg.wait_for_selector('#menu-continue:not([disabled])', timeout=30000)
            res['steps'].append({'hop':'offline-title','ok':True,'title':pg.title()})
            pg.evaluate("()=>document.querySelector('#menu-continue').dispatchEvent(new MouseEvent('click',{bubbles:true}))")
            wait_path(pg, '/panorama.html', timeout=60000); pg.wait_for_function('()=>window.__pano', timeout=30000)
            try: pg.evaluate("()=>{const s=document.getElementById('intro-skip'); if(s&&s.offsetParent)s.click();}")
            except Exception: pass
            pg.wait_for_timeout(600)
            pg.evaluate("()=>{const p=window.__pano; const s=(p.spots||[]).find(x=>x.act==='enter'); if(s) p.observe(s);}")
            wait_path(pg, '/scenes.html', timeout=60000, extra="location.search.includes('scene=map')")
            pg.wait_for_selector('#spots[data-scene="map"] .spot', timeout=45000); dismiss_fate(pg)
            res['steps'].append({'hop':'offline-title->map','ok':True,'url':pg.url})
            pg.evaluate("()=>[...document.querySelectorAll('#spots .spot')].find(x=>x.textContent.includes('后山秘境')).click()")
            wait_path(pg, '/backhill.html', timeout=90000)
            pg.wait_for_function('()=>window.__backhill && window.__backhill.ready', timeout=120000, polling=100)
            res['steps'].append({'hop':'offline-map->backhill','ok':True,'ff':pg.evaluate('()=>window.__backhill.firstFrame()')})
            pg.evaluate("()=>document.getElementById('btn-yunjian').dispatchEvent(new MouseEvent('click',{bubbles:true}))")
            wait_path(pg, '/yunjian.html', timeout=90000)
            pg.wait_for_function('()=>window.__yunjian && window.__yunjian.ready()', timeout=120000, polling=100)
            res['steps'].append({'hop':'offline-backhill->yunjian','ok':True,'timings':pg.evaluate('()=>window.__yunjian.timings()')})
            pg.evaluate("()=>{sessionStorage.setItem('m_off_land', String(performance.timeOrigin+performance.now())); window.__yunjian.land();}")
            wait_path(pg, '/backhill.html', timeout=90000, extra="location.search.includes('from=yunjian')")
            pg.wait_for_function('()=>window.__backhill && window.__backhill.ready', timeout=120000, polling=100)
            res['steps'].append({'hop':'offline-yunjian->backhill','ok':True,'navMs':pg.evaluate("()=>Math.round(performance.timeOrigin-Number(sessionStorage.getItem('m_off_land')))")})
            pg.evaluate("()=>document.getElementById('btn-home').dispatchEvent(new MouseEvent('click',{bubbles:true}))")
            wait_path(pg, '/scenes.html', timeout=90000, extra="location.search.includes('scene=map')")
            pg.wait_for_selector('#spots[data-scene="map"] .spot', timeout=45000)
            res['steps'].append({'hop':'offline-backhill->map','ok':True,'url':pg.url})
        except Exception as e:
            res['error']=str(e)[:400]
            try: res['urlAtError']=pg.url
            except Exception: pass
        finally:
            STATE['offline']=False
        res['pageErrors']=res['errors'][:5]
        ctx.close(); b.close()
    (OUT/'offline.json').write_text(json.dumps(res, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
    print(json.dumps(res, ensure_ascii=False, indent=1)[:3000])

if __name__=='__main__': main()
