#!/usr/bin/env python3
"""C1 御剑/五技能/转场实测探针（headless Chrome + SwiftShader）。仅本地静态服务，不跑 publish。"""
import http.server, socketserver, threading, os, json, sys, urllib.parse, time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[5]
DIST = ROOT / 'dist'
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else (ROOT / 'docs/review/r23/C1/current')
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

def wait_yj(pg):
    pg.wait_for_function('()=>window.__yunjian && window.__yunjian.ready()', timeout=90000, polling=100)

def dump(name, obj):
    (OUT / name).write_text(json.dumps(obj, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

def main():
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, headless=True, args=[
            '--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader',
            '--disable-gpu', '--hide-scrollbars', '--force-color-profile=srgb'])
        ctx = b.new_context(viewport={'width': 1920, 'height': 1080}, device_scale_factor=1, locale='zh-CN', color_scheme='dark')
        pg = ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(BASE + '/yunjian.html?debug=1&auto=1&q=low', wait_until='commit', timeout=60000)
        wait_yj(pg)
        pg.evaluate('()=>{window.__yunjian.freeze(true); window.__yunjian.tick(0.05,true);}')
        timings = pg.evaluate('()=>window.__yunjian.timings()')
        # ---- 飞行曲线 ----
        flight = pg.evaluate('''()=>{
          const Y=window.__yunjian; Y.teleport(-16,372,24,2.70); Y.setView(2.70,0);
          Y.tick(0.5,false); // settle
          const out={throttle:[],brake:[],turn:[],climb:[],lowskim:[]};
          const key=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{code}));
          // 1) W 加速 3s
          key('keydown','KeyW');
          for(let i=0;i<=60;i++){ if(i) Y.tick(0.05,false); const s=Y.state(); out.throttle.push({t:+(i*0.05).toFixed(2),speed:s.speed,y:s.pos.y,agl:s.agl}); }
          key('keyup','KeyW');
          // 2) S 刹停 3s (from thrust speed)
          key('keydown','KeyS');
          for(let i=0;i<=60;i++){ if(i) Y.tick(0.05,false); const s=Y.state(); out.brake.push({t:+(i*0.05).toFixed(2),speed:s.speed,y:s.pos.y,agl:s.agl}); }
          key('keyup','KeyS');
          Y.tick(1.0,false);
          // 3) A 转向 2s
          key('keydown','KeyA');
          for(let i=0;i<=40;i++){ if(i) Y.tick(0.05,false); const s=Y.state(); out.turn.push({t:+(i*0.05).toFixed(2),yaw:s.yaw,roll:s.roll,speed:s.speed}); }
          key('keyup','KeyA');
          // 4) Space 爬升 2.5s
          const y0=Y.state().pos.y, t0=Y.timings;
          key('keydown','Space');
          for(let i=0;i<=50;i++){ if(i) Y.tick(0.05,false); const s=Y.state(); out.climb.push({t:+(i*0.05).toFixed(2),y:s.pos.y,agl:s.agl,pitch:s.pitch,speed:s.speed}); }
          key('keyup','Space');
          // 5) 贴地: teleport alt 3.0, pitch down, tick
          Y.teleport(-16,372,3.0,2.70); Y.setView(2.70,-0.35);
          for(let i=0;i<=40;i++){ if(i) Y.tick(0.05,false); const s=Y.state(); out.lowskim.push({t:+(i*0.05).toFixed(2),y:s.pos.y,agl:s.agl,pitch:s.pitch,speed:s.speed}); }
          return out;
        }''')
        dump('flight_before.json', {'timings': timings, 'flight': flight})

        # ---- 五技能 ----
        skill_out = pg.evaluate('''()=>{
          const Y=window.__yunjian; const ids=['nine','slash','orbit','seal','rain'];
          const res={};
          for(const id of ids){
            Y.skills.reset(); Y.teleport(-16,372,14,2.70); Y.tick(0.05,false);
            const s0=Y.state();
            const castAt=performance.now();
            const ok=Y.cast(id);
            let firstActive=null, firstHit=null, hitCount0=Y.skills.state().hits, maxHits=0;
            const samples=[];
            for(let i=0;i<=240;i++){
              const st=Y.tick(0.05,false);
              const sk=st.skills;
              if(firstActive===null && (sk.active[id] || sk.casts>0)) firstActive={t:+(i*0.05).toFixed(2), active:sk.active[id]};
              if(firstHit===null && sk.hits>hitCount0) firstHit={t:+(i*0.05).toFixed(2),hits:sk.hits-hitCount0};
              maxHits=Math.max(maxHits, sk.hits-hitCount0);
              if(i%4===0) samples.push({t:+(i*0.05).toFixed(2), cd:sk.cds[id], active:sk.active[id], hits:sk.hits-hitCount0});
            }
            const st=Y.state();
            res[id]={ok,inputLatencyMs:+(performance.now()-castAt).toFixed(1),firstActive,firstHit,maxHits,cdAfter2s:st.skills.cds[id],activeAfter12s:st.skills.active[id],feedback:document.querySelector('#feedback')?.textContent||'',buttons:[...document.querySelectorAll('.skill')].map(e=>({id:e.dataset.skill,cls:e.className,cd:e.querySelector('.cd-num')?.textContent}))};
          }
          return res;
        }''')
        dump('skills_before.json', skill_out)

        # ---- 落地转场计时 ----
        trans = pg.evaluate('''()=>{
          const Y=window.__yunjian; const r={};
          Y.teleport(-52,-238,22,2.48); Y.tick(0.05,false);
          r.canLand=Y.canLand();
          const t0=performance.now();
          r.landOk=Y.land();
          r.overlayAt0=getComputedStyle(document.querySelector('#transition')).opacity;
          r.overlayClass=document.querySelector('#transition').className;
          r.transitionMs=Y.timings().transitionMs;
          return r;
        }''')
        dump('transition_before.json', trans)
        dump('errors.json', {'errors': errs})
        b.close()
    print('done', OUT)

if __name__ == '__main__':
    main()
