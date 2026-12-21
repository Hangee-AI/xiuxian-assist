#!/usr/bin/env python3
"""R-23 B5 · 三档（high/mid/low）飞行/技能/落地与双视口可用性实测（SwiftShader）。"""
import http.server, json, os, socketserver, threading, time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[5]
DIST = ROOT / 'dist'
OUT = ROOT / 'docs/review/r23/B5/after'
CHROME = os.environ.get('CHROME_PATH', '/opt/google/chrome/google-chrome')

class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
        '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
        '.woff2': 'font/woff2', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png',
        '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.glb': 'model/gltf-binary'}
    def __init__(self, *a, **kw): super().__init__(*a, directory=str(DIST), **kw)
    def log_message(self, *a): pass

def start_server():
    srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), H); srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f'http://127.0.0.1:{srv.server_address[1]}'

def run_tier(b, base, tier, w, h, touch):
    ctx = b.new_context(viewport={'width': w, 'height': h}, has_touch=touch, is_mobile=touch,
                        device_scale_factor=1, locale='zh-CN', color_scheme='dark')
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append('console:' + m.text) if m.type == 'error' and '404' not in m.text else None)
    pg.goto(f'{base}/yunjian.html?debug=1&auto=1&q={tier}', wait_until='commit', timeout=60000)
    pg.wait_for_function('()=>window.__yunjian && window.__yunjian.ready()', timeout=120000, polling=100)
    pg.evaluate('()=>{const Y=window.__yunjian; Y.freeze(true); Y.setInput({});}')
    res = {'tier': tier, 'viewport': [w, h], 'quality': pg.evaluate('()=>window.__yunjian.quality()')}
    # 1) 飞行：W + 借风
    fly = pg.evaluate('''()=>{const Y=window.__yunjian; Y.teleport(-16,372,24,2.70); Y.setView(2.70,0);
      const p0=Y.pos(); Y.setInput({throttle:true,boost:true});
      for(let i=0;i<40;i++) Y.tick(0.05,false);
      const p1=Y.pos(); Y.setInput({});
      return {v0:p0.speed,v1:p1.speed,moved:+Math.hypot(p1.x-p0.x,p1.z-p0.z).toFixed(1),boosting:Y.state().boosting};}''')
    res['fly'] = fly
    # 2) 技能命中破坏物
    skill = pg.evaluate('''()=>{const Y=window.__yunjian; Y.skills.reset();
      const objs=Y.destruction.objects.filter(o=>o.alive && o.type!=='tree');
      const o=objs.find(o=>Math.hypot(o.x,o.z-180)<70)||objs[0];
      const yaw=Math.atan2(o.x, o.z-180);
      const px=o.x-Math.sin(yaw)*18, pz=o.z-Math.cos(yaw)*18;
      Y.teleport(px,pz,6,yaw); Y.setView(yaw,0.03); Y.tick(0.05,false);
      const h0=Y.skills.state().hits; const ok=Y.cast('seal');
      let firstHit=null;
      for(let i=0;i<60;i++){Y.flight.speed=0;Y.flight.vy=0;const s=Y.tick(0.03,false);Y.flight.pos.set(px,Y.flight.pos.y,pz);Y.render();
        if(s.skills.hits>h0){firstHit=+(i*0.03).toFixed(2);break;}}
      const st=Y.state();
      return {ok,firstHit,hits:st.skills.hits-h0,destroyed:st.destroyed.total,dc:st.drawCalls,tri:st.triangles};}''')
    res['skill'] = skill
    # 3) 落地：传送到后山 -> canLand -> land -> 跳转 backhill.html?from=yunjian
    pg.evaluate('()=>{const Y=window.__yunjian; Y.teleport(0,-234,14,Math.PI); Y.tick(0.05,false);}')
    can = pg.evaluate('()=>{const Y=window.__yunjian; const c=Y.canLand(); const r=Y.land(); return {canLand:c,leaving:Y.leave()};}')
    nav_ok = False
    try:
        pg.wait_for_url('**/backhill.html?from=yunjian**', timeout=8000)
        nav_ok = True
    except Exception:
        nav_ok = False
    res['land'] = {'canLand': can.get('canLand'), 'landCall': can.get('leaving'), 'navigated': nav_ok, 'url': pg.url}
    res['errors'] = errs
    ctx.close()
    return res

def main():
    OUT.mkdir(parents=True, exist_ok=True)
    srv, base = start_server()
    out = {}
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(executable_path=CHROME, headless=True, args=[
                '--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader',
                '--disable-gpu', '--hide-scrollbars', '--force-color-profile=srgb'])
            for tier in ('high', 'mid', 'low'):
                out[f'{tier}:1920'] = run_tier(b, base, tier, 1920, 1080, False)
                print(tier, '1920', out[f'{tier}:1920']['fly'], out[f'{tier}:1920']['skill'], out[f'{tier}:1920']['land'], out[f'{tier}:1920']['errors'])
            for tier in ('high', 'mid', 'low'):
                out[f'{tier}:390'] = run_tier(b, base, tier, 390, 844, True)
                print(tier, '390', out[f'{tier}:390']['fly'], out[f'{tier}:390']['skill'], out[f'{tier}:390']['land'], out[f'{tier}:390']['errors'])
            # 三档额外静帧（1920 gate + sea + canyon；390 gate）
            for tier in ('high', 'mid', 'low'):
                ctx = b.new_context(viewport={'width': 1920, 'height': 1080}, device_scale_factor=1, locale='zh-CN', color_scheme='dark')
                pg = ctx.new_page()
                pg.goto(f'{base}/yunjian.html?debug=1&auto=1&q={tier}', wait_until='commit', timeout=60000)
                pg.wait_for_function('()=>window.__yunjian && window.__yunjian.ready()', timeout=120000, polling=100)
                pg.evaluate('()=>{const Y=window.__yunjian; Y.freeze(true); Y.tick(0.1,true);}')
                pg.wait_for_timeout(2700)
                for name, x, z, alt, yaw, pitch in [
                    ('gate', -16, 372, 22, 2.70, 0.00),
                    ('sea', 0, 480, 6, 0.00, -0.06),
                    ('canyon', -200, -40, 18, 2.20, -0.04),
                ]:
                    pg.evaluate("""([x,z,alt,yaw,pitch])=>{const Y=window.__yunjian; Y.flight.speed=0;Y.flight.vy=0;Y.teleport(x,z,alt,yaw);Y.setView(yaw,pitch);}""", [x, z, alt, yaw, pitch])
                    pg.screenshot(path=str(OUT / 'shots' / f'{name}-{tier}-1920x1080.png'), timeout=120000)
                ctx.close()
            b.close()
    finally:
        srv.shutdown()
    (OUT / 'tiers_verify.json').write_text(json.dumps(out, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print('tiers verify done')

if __name__ == '__main__':
    main()
