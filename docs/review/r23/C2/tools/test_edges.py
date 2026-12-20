#!/usr/bin/env python3
"""R-23 C2 边界：断网 / 刷新 / 返回键 / 失败兜底 / 存档不丢。"""
import http.server, socketserver, threading, os, json, time, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[5]; DIST = ROOT / 'dist'
OUT = ROOT / 'docs/review/r23/C2/after'; OUT.mkdir(parents=True, exist_ok=True)
CHROME = os.environ.get('CHROME_PATH', '/opt/google/chrome/google-chrome')
STATE = {'offline': False, 'block_backhill': False}

class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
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
        if STATE['block_backhill'] and self.path.split('?')[0].endswith('/backhill.html'):
            self.send_response(404); self.end_headers(); self.wfile.write(b'blocked'); return
        return super().do_GET()
    def do_HEAD(self):
        if STATE['offline']:
            try: self.connection.close()
            except Exception: pass
            return
        if STATE['block_backhill'] and self.path.split('?')[0].endswith('/backhill.html'):
            self.send_response(404); self.end_headers(); return
        return super().do_HEAD()

srv = socketserver.ThreadingTCPServer(('127.0.0.1',0),Handler); srv.daemon_threads=True
threading.Thread(target=srv.serve_forever,daemon=True).start()
BASE = f'http://127.0.0.1:{srv.server_address[1]}'

def stable(raw):
    try: d=json.loads(raw or '{}')
    except Exception: return {}
    l=d.get('life') or {}
    return {'name':l.get('name'),'gender':l.get('gender'),'year':l.get('year'),'realm':l.get('realm'),
            'hp':l.get('hp'),'chronicle_len':len(l.get('chronicle') or []),'bag':l.get('bag'),'merit':d.get('merit')}

def wait_path(pg, suffix, timeout=120000, extra='true'):
    t=time.time()
    while time.time()-t<timeout:
        try:
            if pg.evaluate(f"()=>location.pathname.endsWith('{suffix}') && ({extra})"): return True
        except Exception: pass
        time.sleep(0.12)
    raise TimeoutError(suffix)

def dismiss_fate(pg):
    pg.wait_for_timeout(1400)
    try:
        if pg.evaluate("()=>{const e=document.getElementById('fate-pick'); return !!e && e.classList.contains('on');}"):
            pg.wait_for_function("()=>{const e=document.getElementById('fate-pick'); return !e || e.dataset.flip==='settled';}", timeout=12000, polling=100)
            pg.wait_for_timeout(250)
            pg.evaluate("()=>document.querySelector('[data-fp-skip]')?.click()")
            pg.wait_for_timeout(500)
    except Exception: pass

def launch(p):
    return p.chromium.launch(executable_path=CHROME, headless=True, args=[
        '--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader',
        '--disable-gpu','--hide-scrollbars','--force-color-profile=srgb'])

def seed_save(b, mobile=False):
    kw=dict(viewport={'width':1280,'height':720}, locale='zh-CN')
    ctx=b.new_context(**kw); pg=ctx.new_page()
    pg.goto(BASE+'/scenes.html?scene=map', wait_until='domcontentloaded', timeout=60000)
    pg.wait_for_selector('#spots[data-scene="map"] .spot', timeout=45000)
    dismiss_fate(pg)
    s=pg.evaluate("()=>localStorage.getItem('lingxu.save.v1')")
    ctx.close(); return s

def main():
    res={'checks': {}, 'scenarios': {}}
    with sync_playwright() as p:
        b=launch(p)
        seed=seed_save(b)
        # ---------- 1) 刷新（后山页 reload） ----------
        ctx=b.new_context(viewport={'width':1280,'height':720}, locale='zh-CN')
        ctx.add_init_script("(function(){try{localStorage.setItem('lingxu.save.v1', %s);}catch(e){}})();" % json.dumps(seed))
        pg=ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(BASE+'/backhill.html?from=lingxu2d&q=low', wait_until='domcontentloaded', timeout=60000)
        pg.wait_for_function('()=>window.__backhill && window.__backhill.ready', timeout=120000, polling=100)
        before=pg.evaluate("()=>localStorage.getItem('lingxu.save.v1')")
        t=time.time(); pg.reload(wait_until='domcontentloaded', timeout=60000)
        pg.wait_for_function('()=>window.__backhill && window.__backhill.ready', timeout=120000, polling=100)
        after=pg.evaluate("()=>localStorage.getItem('lingxu.save.v1')")
        res['scenarios']['refresh_backhill']={
            'url': pg.url, 'ready': True, 'reloadWallMs': round((time.time()-t)*1000),
            'saveStableEqual': stable(before)==stable(after), 'savePresent': bool(after), 'errors': errs[:3],
            'firstFrame': pg.evaluate('()=>window.__backhill.firstFrame()'),
        }
        ctx.close()

        # ---------- 2) 返回键（舆图→后山→浏览器后退回舆图） ----------
        ctx=b.new_context(viewport={'width':1280,'height':720}, locale='zh-CN')
        ctx.add_init_script("(function(){try{localStorage.setItem('lingxu.save.v1', %s);}catch(e){}})();" % json.dumps(seed))
        pg=ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(BASE+'/scenes.html?scene=map', wait_until='domcontentloaded', timeout=60000)
        pg.wait_for_selector('#spots[data-scene="map"] .spot', timeout=45000); dismiss_fate(pg)
        s0=pg.evaluate("()=>localStorage.getItem('lingxu.save.v1')")
        pg.evaluate("()=>[...document.querySelectorAll('#spots .spot')].find(x=>x.textContent.includes('后山秘境')).click()")
        wait_path(pg, '/backhill.html'); pg.wait_for_function('()=>window.__backhill && window.__backhill.ready', timeout=120000, polling=100)
        t=time.time(); pg.go_back(wait_until='domcontentloaded', timeout=60000)
        wait_path(pg, '/scenes.html'); pg.wait_for_selector('#spots[data-scene="map"] .spot', timeout=45000)
        pg.wait_for_timeout(800)
        s1=pg.evaluate("()=>localStorage.getItem('lingxu.save.v1')")
        res['scenarios']['back_key']={
            'returnedUrl': pg.url, 'mapSpots': pg.evaluate("()=>document.querySelectorAll('#spots[data-scene=\"map\"] .spot').length"),
            'backWallMs': round((time.time()-t)*1000), 'saveStableEqual': stable(s0)==stable(s1),
            'savePresent': bool(s1), 'errors': errs[:3],
        }
        ctx.close()

        # ---------- 3) 失败兜底 A：后山页 404 时舆图入口退回 2D 石室 ----------
        STATE['block_backhill']=True
        ctx=b.new_context(viewport={'width':1280,'height':720}, locale='zh-CN')
        ctx.add_init_script("(function(){try{localStorage.setItem('lingxu.save.v1', %s);}catch(e){}})();" % json.dumps(seed))
        pg=ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(BASE+'/scenes.html?scene=map', wait_until='domcontentloaded', timeout=60000)
        pg.wait_for_selector('#spots[data-scene="map"] .spot', timeout=45000); dismiss_fate(pg)
        pg.wait_for_timeout(2200)  # 等 afterFirstPaint 探测结束
        pg.evaluate("()=>[...document.querySelectorAll('#spots .spot')].find(x=>x.textContent.includes('后山秘境')).click()")
        pg.wait_for_timeout(1200)
        res['scenarios']['fallback_backhill_404']={
            'url': pg.url,
            'toast': pg.evaluate("()=>document.querySelector('#toast')?.textContent||''"),
            'panelOpen': pg.evaluate("()=>{const p=document.querySelector('#panel-root .panel'); return p?p.textContent.slice(0,80):''}"),
            'errors': errs[:3],
        }
        ctx.close(); STATE['block_backhill']=False

        # ---------- 4) 失败兜底 B：大世界不在后山锚点按落风 → 提示不跳 ----------
        ctx=b.new_context(viewport={'width':1280,'height':720}, locale='zh-CN')
        pg=ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(BASE+'/yunjian.html?debug=1&auto=1&q=low', wait_until='domcontentloaded', timeout=60000)
        pg.wait_for_function('()=>window.__yunjian && window.__yunjian.ready()', timeout=90000, polling=100)
        pg.evaluate("()=>{const Y=window.__yunjian; Y.freeze(true); Y.tick(0.05,false);}")
        far=pg.evaluate("()=>{const Y=window.__yunjian; const r=Y.land(); Y.tick(0.02,false); return {r, leave:Y.leave(), feedback:document.querySelector('#feedback')?.textContent||'', toast:document.querySelector('#toast')?.textContent||'', canLand:Y.state().canLand};}")
        res['scenarios']['fallback_land_far']={'landResult': far, 'url': pg.url, 'errors': errs[:3]}
        ctx.close()

        # ---------- 5) 失败兜底 C：后山无来源参数 → 回标题 ----------
        ctx=b.new_context(viewport={'width':1280,'height':720}, locale='zh-CN')
        pg=ctx.new_page()
        pg.goto(BASE+'/backhill.html?q=low', wait_until='domcontentloaded', timeout=60000)
        pg.wait_for_function('()=>window.__backhill && window.__backhill.ready', timeout=120000, polling=100)
        pg.evaluate("()=>{sessionStorage.setItem('m_nofrom', String(performance.timeOrigin+performance.now())); document.getElementById('btn-home').dispatchEvent(new MouseEvent('click',{bubbles:true}));}")
        wait_path(pg, '/index.html')
        pg.wait_for_selector('#menu-continue', timeout=30000)
        cnt=pg.evaluate("()=>document.querySelectorAll('body').length")
        res['scenarios']['fallback_backhill_no_from']={'url': pg.url, 'hasTitle': cnt==1}
        ctx.close()

        # 断网走查见 test_offline.py（单独预热 SW 后全回路离线）
        ctx.close()
        b.close()
    (OUT/'edges.json').write_text(json.dumps(res, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
    print(json.dumps(res, ensure_ascii=False, indent=1)[:4000])

if __name__=='__main__': main()
