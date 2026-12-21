#!/usr/bin/env python3
"""R-23 B5 · 36s 大世界环境飞行录屏（1920x1080，15fps，真实页面逐帧渲染）。
SwiftShader 无硬件 GPU；帧为真实渲染帧按 15fps 封装，不冒充真机连续 60fps。"""
import http.server, json, os, shutil, socketserver, subprocess, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[5]
DIST = ROOT / 'dist'
OUT = ROOT / 'docs/review/r23/B5/after'
FRAMES = Path('/tmp/r23b5_frames')
CHROME = os.environ.get('CHROME_PATH', '/opt/google/chrome/google-chrome')
FPS = 15
PHASE_SEC = 6

class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
        '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
        '.woff2': 'font/woff2', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png',
        '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.glb': 'model/gltf-binary'}
    def __init__(self, *a, **kw): super().__init__(*a, directory=str(DIST), **kw)
    def log_message(self, *a): pass

def main():
    OUT.mkdir(parents=True, exist_ok=True)
    shutil.rmtree(FRAMES, ignore_errors=True); FRAMES.mkdir(parents=True)
    srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), H); srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{srv.server_address[1]}'
    meta = {'fps': FPS, 'durationSec': PHASE_SEC * 6, 'viewport': [1920, 1080], 'tier': 'high',
            'phases': [], 'frames': 0, 'skills': {}}
    errs = []
    n = 0
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(executable_path=CHROME, headless=True, args=[
                '--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader',
                '--disable-gpu', '--hide-scrollbars', '--force-color-profile=srgb'])
            ctx = b.new_context(viewport={'width': 1920, 'height': 1080}, device_scale_factor=1,
                                locale='zh-CN', color_scheme='dark')
            pg = ctx.new_page()
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.on('console', lambda m: errs.append('console:' + m.text) if m.type == 'error' and '404' not in m.text else None)
            pg.goto(base + '/yunjian.html?debug=1&auto=1&q=high', wait_until='commit', timeout=60000)
            pg.wait_for_function('()=>window.__yunjian && window.__yunjian.ready()', timeout=120000, polling=100)
            pg.evaluate('()=>{const Y=window.__yunjian; Y.freeze(true); Y.tick(0.1,true);}')
            pg.wait_for_timeout(2700)
            meta['renderer'] = pg.evaluate('()=>window.__yunjian.timings()')
            meta['quality'] = pg.evaluate('()=>window.__yunjian.quality()')

            def shot():
                nonlocal n
                pg.screenshot(path=str(FRAMES / f'f{n+1:05d}.jpg'), type='jpeg', quality=84, timeout=60000)
                n += 1

            def frames(count, js):
                for _ in range(count):
                    pg.evaluate(js)
                    shot()

            # 1) 山门云阶起飞（0-6s）
            meta['phases'].append({'name': 'gate-climb', 'from': 0, 'to': PHASE_SEC})
            pg.evaluate("()=>{const Y=window.__yunjian; Y.teleport(-16,372,22,2.70); Y.setView(2.70,0.02); Y.setInput({throttle:true});}")
            frames(PHASE_SEC * FPS, "()=>{const Y=window.__yunjian; Y.flight.pos.y=Math.max(Y.flight.pos.y, 42); const s=Y.tick(1/15,false); Y.render(); return s;}")
            # 2) 峡谷雾带（6-12s）
            meta['phases'].append({'name': 'canyon-mist', 'from': PHASE_SEC, 'to': PHASE_SEC * 2})
            pg.evaluate("()=>{const Y=window.__yunjian; Y.teleport(-170,-40,20,2.20); Y.setView(2.20,-0.03); Y.setInput({throttle:true});}")
            frames(PHASE_SEC * FPS, "()=>{const Y=window.__yunjian; const s=Y.tick(1/15,false); Y.flight.pos.y=Math.max(Y.flight.pos.y, 20); Y.render(); return s;}")
            # 3) 贴海飞行（12-18s）
            meta['phases'].append({'name': 'sea-skim', 'from': PHASE_SEC * 2, 'to': PHASE_SEC * 3})
            pg.evaluate("()=>{const Y=window.__yunjian; Y.teleport(0,470,6,0.0); Y.setView(0.0,-0.05); Y.setInput({throttle:true,boost:true});}")
            frames(PHASE_SEC * FPS, "()=>{const Y=window.__yunjian; const s=Y.tick(1/15,false); Y.flight.pos.y=Math.max(Y.flight.pos.y, -13); Y.render(); return s;}")
            # 4) 剑冢 + 技能（18-24s）
            meta['phases'].append({'name': 'sword-skill', 'from': PHASE_SEC * 3, 'to': PHASE_SEC * 4})
            pg.evaluate("""()=>{const Y=window.__yunjian; Y.setInput({}); Y.skills.reset();
              const o=Y.destruction.objects.filter(o=>o.alive&&o.type!=='tree').find(o=>Math.hypot(o.x,o.z-180)<70)||Y.destruction.objects[0];
              const yaw=Math.atan2(o.x,o.z-180); const px=o.x-Math.sin(yaw)*18, pz=o.z-Math.cos(yaw)*18;
              Y.teleport(px,pz,7,yaw); Y.setView(yaw,0.03); Y.tick(0.05,false);
              window.__vidHold={px,pz,py:Y.flight.pos.y}; window.__vidHits0=Y.skills.state().hits; Y.cast('seal');}""")
            frames(PHASE_SEC * FPS, "()=>{const Y=window.__yunjian; const h=window.__vidHold; Y.flight.speed=0;Y.flight.vy=0; const s=Y.tick(1/15,false); Y.flight.pos.set(h.px,h.py,h.pz); Y.flight.vel.set(0,0,0); Y.render(); return s;}")
            meta['skills']['seal'] = pg.evaluate("()=>({hits:window.__yunjian.skills.state().hits-window.__vidHits0})")
            # 5) 后山三界门 + 心渊塔（24-30s）
            meta['phases'].append({'name': 'backhill', 'from': PHASE_SEC * 4, 'to': PHASE_SEC * 5})
            pg.evaluate("()=>{const Y=window.__yunjian; Y.setInput({}); Y.teleport(-52,-238,22,2.48); Y.setView(2.48,0.04); Y.setInput({throttle:true});}")
            frames(PHASE_SEC * FPS, "()=>{const Y=window.__yunjian; const s=Y.tick(1/15,false); Y.flight.pos.set(-52+Math.sin(Y.flight.yaw)*0, Math.max(24,Y.flight.pos.y), -238); Y.render(); return s;}")
            # 6) 渡劫台孤峰（30-36s）
            meta['phases'].append({'name': 'tribulation', 'from': PHASE_SEC * 5, 'to': PHASE_SEC * 6})
            pg.evaluate("()=>{const Y=window.__yunjian; Y.setInput({}); Y.teleport(286,-442,20,2.64); Y.setView(2.64,0.12);}")
            frames(PHASE_SEC * FPS, "()=>{const Y=window.__yunjian; const s=Y.tick(1/15,false); Y.flight.pos.set(286, Math.min(120, Y.flight.pos.y+0.25), -442); Y.render(); return s;}")
            meta['frames'] = n
            meta['errors'] = errs
            meta['state'] = pg.evaluate('()=>{const s=window.__yunjian.state(); return {quality:s.quality,drawCalls:s.drawCalls,triangles:s.triangles,errors:s.errors};}')
            b.close()
    finally:
        srv.shutdown()
    outmp4 = OUT / 'yunjian_r23b5_env_flight_1920x1080.mp4'
    subprocess.run([
        'ffmpeg', '-y', '-framerate', str(FPS), '-i', str(FRAMES / 'f%05d.jpg'),
        '-vf', 'format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22',
        '-movflags', '+faststart', str(outmp4),
    ], check=True, capture_output=True)
    meta['video'] = outmp4.name
    (OUT / 'video_meta.json').write_text(json.dumps(meta, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print('video done', outmp4, 'frames', n, 'errors', errs)

if __name__ == '__main__':
    main()
