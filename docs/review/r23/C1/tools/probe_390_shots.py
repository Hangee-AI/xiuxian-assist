#!/usr/bin/env python3
"""R-23 C1 · 390x844 技能/御剑截图（SwiftShader）。"""
import http.server, socketserver, threading, json, time
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[5]; DIST=ROOT/'dist'
OUT=ROOT/'docs/review/r23/C1/after/shots'; OUT.mkdir(parents=True, exist_ok=True)
class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript','.glb':'model/gltf-binary'}
    def __init__(self,*a,**kw): super().__init__(*a,directory=str(DIST),**kw)
    def log_message(self,*a): pass
srv=socketserver.ThreadingTCPServer(('127.0.0.1',0),Handler); srv.daemon_threads=True
threading.Thread(target=srv.serve_forever,daemon=True).start()
BASE=f'http://127.0.0.1:{srv.server_address[1]}'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/google/chrome/google-chrome',headless=True,args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-gpu'])
    ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,device_scale_factor=1)
    pg=ctx.new_page()
    pg.goto(BASE+'/yunjian.html?debug=1&auto=1&q=low',wait_until='domcontentloaded',timeout=60000)
    pg.wait_for_function('()=>window.__yunjian && window.__yunjian.ready()',timeout=90000,polling=100)
    pg.evaluate("()=>{const Y=window.__yunjian; Y.freeze(true); Y.setInput({}); Y.teleport(-30,74,18,2.54); Y.setView(2.54,0.08); Y.tick(0.05,true);}")
    pg.screenshot(path=str(OUT/'flight-390x844.png'),timeout=90000)
    r=pg.evaluate("""()=>{const Y=window.__yunjian; Y.skills.reset(); const objs=Y.destruction.objects.filter(o=>o.alive&&o.type!=='tree'); const o=objs.find(o=>Math.hypot(o.x,o.z-180)<70)||objs[0];
      const yaw=Math.atan2(o.x,o.z-180); const px=o.x-Math.sin(yaw)*20, pz=o.z-Math.cos(yaw)*20;
      Y.teleport(px,pz,6,yaw); Y.setView(yaw,0.03); Y.tick(0.05,false); const ok=Y.cast('seal');
      const h0=Y.skills.state().hits; for(let i=0;i<40;i++){Y.flight.speed=0;Y.flight.vy=0;const s=Y.tick(0.03,false);Y.flight.pos.set(px,Y.flight.pos.y,pz);Y.render(); if(s.skills.hits>h0) return {ok,hitAt:i,state:s.skills};}
      return {ok,hitAt:null,state:Y.skills.state()};}""")
    pg.wait_for_timeout(150)
    pg.screenshot(path=str(OUT/'skill-seal-hit-390x844.png'),timeout=90000)
    (OUT/'shots_390.json').write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print('done', r.get('hitAt'))
    b.close()
