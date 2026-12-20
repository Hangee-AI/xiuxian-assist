#!/usr/bin/env python3
"""R-23 C1 after: 御剑/五技能/转场实测（headless Chrome + SwiftShader）。"""
import http.server, socketserver, threading, os, json, sys, math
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
        pg.wait_for_function('()=>window.__yunjian && window.__yunjian.ready()', timeout=90000, polling=100)
        pg.evaluate('()=>{window.__yunjian.freeze(true); window.__yunjian.tick(0.05,true);}')
        timings = pg.evaluate('()=>window.__yunjian.timings()')
        tuning = pg.evaluate('()=>window.__yunjian.tuning()')

        flight = pg.evaluate('''()=>{
          const Y=window.__yunjian; Y.teleport(-16,372,24,2.70); Y.setView(2.70,0);
          Y.setInput({throttle:false,brake:false,left:false,right:false,boost:false,up:false,down:false});
          Y.tick(0.5,false);
          const out={throttle:[],brake:[],turn:[],climb:[],lowskim:[],boost:[]};
          // 1) W 加速 3s
          Y.setInput({throttle:true});
          for(let i=0;i<=60;i++){ if(i) Y.tick(0.05,false); const s=Y.state(); out.throttle.push({t:+(i*0.05).toFixed(2),speed:s.speed,y:s.pos.y,agl:s.agl}); }
          Y.setInput({throttle:false});
          // 1b) 松手回落 2.5s
          for(let i=0;i<=50;i++){ if(i) Y.tick(0.05,false); const s=Y.state(); out.boost.push({t:+(i*0.05).toFixed(2),speed:s.speed}); }
          // 2) S 刹停 3s
          Y.setInput({throttle:true}); Y.tick(1.2,false); Y.setInput({throttle:false});
          const b0=Y.state().speed;
          Y.setInput({brake:true});
          for(let i=0;i<=60;i++){ if(i) Y.tick(0.05,false); const s=Y.state(); out.brake.push({t:+(i*0.05).toFixed(2),speed:s.speed}); }
          Y.setInput({brake:false});
          Y.tick(1.0,false);
          // 3) A 转向 2s
          Y.setInput({left:true});
          for(let i=0;i<=40;i++){ if(i) Y.tick(0.05,false); const s=Y.state(); out.turn.push({t:+(i*0.05).toFixed(2),yaw:s.yaw,roll:s.roll,speed:s.speed}); }
          Y.setInput({left:false});
          // 4) Space 爬升 2.5s
          Y.setInput({up:true});
          for(let i=0;i<=50;i++){ if(i) Y.tick(0.05,false); const s=Y.state(); out.climb.push({t:+(i*0.05).toFixed(2),y:s.pos.y,agl:s.agl,pitch:s.pitch,speed:s.speed}); }
          Y.setInput({up:false});
          // 5) 贴地: alt 3.0 pitch down
          Y.teleport(-16,372,3.0,2.70); Y.setView(2.70,-0.35);
          for(let i=0;i<=40;i++){ if(i) Y.tick(0.05,false); const s=Y.state(); out.lowskim.push({t:+(i*0.05).toFixed(2),y:s.pos.y,agl:s.agl,pitch:s.pitch,speed:s.speed}); }
          out.brakeFrom=b0;
          return out;
        }''')
        dump('flight_after.json', {'timings': timings, 'tuning': tuning, 'flight': flight})

        skill_out = pg.evaluate("""()=>{
          const Y=window.__yunjian; const ids=['nine','slash','orbit','seal','rain'];
          const res={};
          for(const id of ids){
            Y.skills.reset(); Y.setInput({brake:false,throttle:false});
            // 选一处未破坏的靶（尽量落到地面/木桩/残剑）；没靶就重载后位置
            const objs=Y.destruction.objects.filter(o=>o.alive && o.type!=='tree');
            const o=objs.find(o=>Math.hypot(o.x,o.z-180)<70)||objs[0];
            const faceDist = id==='seal'?20:(id==='rain'?16:(id==='orbit'?8:12));
            const yaw=Math.atan2(o.x, o.z-180);
            const px=o.x-Math.sin(yaw)*faceDist, pz=o.z-Math.cos(yaw)*faceDist;
            const alt = (id==='nine'||id==='slash')?4.2:(id==='orbit'?7:6);
            Y.teleport(px,pz,alt,yaw); Y.setView(yaw,0); Y.tick(0.05,false);
            const target={x:o.x,y:o.y,z:o.z,type:o.type,faceDist,yaw:+yaw.toFixed(3),px:+px.toFixed(1),pz:+pz.toFixed(1)};
            const hit0=Y.skills.state().hits;
            const castAt=performance.now();
            const ok=Y.cast(id);
            let firstCast=null, firstActive=null, firstHit=null, maxHits=0;
            let blockedAt05=null, blockFeedback='';
            const samples=[];
            for(let i=0;i<=250;i++){
              // 悬停在当前坐标：只测技能，不让飞行把靶甩到身后
              Y.flight.speed=0; Y.flight.vy=0;
              const st=Y.tick(0.02,false);
              Y.flight.pos.set(px, Y.flight.pos.y, pz);
              const sk=st.skills;
              if(firstCast===null && sk.casting[id]) firstCast={t:+((i+1)*0.02).toFixed(2)};
              if(firstActive===null && sk.active[id]) firstActive={t:+((i+1)*0.02).toFixed(2)};
              if(firstHit===null && sk.hits>hit0) firstHit={t:+((i+1)*0.02).toFixed(2),hits:sk.hits-hit0};
              maxHits=Math.max(maxHits, sk.hits-hit0);
              if(i===25){ // 0.52s 后再按一次：前摇/冷却中应按不出第二发，并有反馈
                const before=Y.skills.state().casts;
                blockedAt05=Y.cast(id);
                blockFeedback=document.querySelector('#feedback')?.textContent||'';
                if(Y.skills.state().casts!==before) console.error('double cast');
              }
              if(i%10===0) samples.push({t:+((i+1)*0.02).toFixed(2), cd:sk.cds[id], windup:sk.windup[id], active:sk.active[id], casting:sk.casting[id], hits:sk.hits-hit0});
            }
            const st=Y.state();
            const btn=document.querySelector(`[data-skill="${id}"]`);
            res[id]={ok,blockedAt05,blockFeedback,inputLatencyMs:+(performance.now()-castAt).toFixed(1),firstCast,firstActive,firstHit,maxHits,
              target,cdAfter5s:st.skills.cds[id], activeAfter5s:st.skills.active[id], tuning:st.skills.tuning[id],
              button:{cls:btn.className,cd:btn.querySelector('.cd-num')?.textContent,fill:btn.querySelector('.cd-fill')?.style.width,cdVar:btn.style.getPropertyValue('--cd')},
              samples};
          }
          return res;
        }""")
        dump('skills_after.json', skill_out)

        # transition landing: measure overlay class, skip behavior via debug API (not navigating)
        trans = pg.evaluate('''()=>{
          const Y=window.__yunjian; const r={};
          Y.teleport(-52,-238,22,2.48); Y.tick(0.05,false);
          r.canLand=Y.canLand();
          const t0=performance.now();
          r.landOk=Y.land();
          const el=document.querySelector('#transition');
          r.overlayClass=el.className;
          r.overlayStyle=getComputedStyle(el).transition;
          r.leave=Y.leave();
          r.transitionMs=Y.timings().transitionMs;
          r.tuningTransition={ms:Y.tuning().TRANSITION_MS, skipMs:Y.tuning().TRANSITION_SKIP_MS};
          return r;
        }''')
        dump('transition_after.json', trans)
        dump('errors.json', {'errors': errs})
        b.close()
    print('done', OUT)

if __name__ == '__main__':
    main()
