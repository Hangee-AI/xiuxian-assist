#!/usr/bin/env python3
"""R-23 C1 · 30s 御剑/五技能高光录屏（1920x1080，单段连续，无剪接）。
headless Chrome + SwiftShader；画面为真实页面逐帧渲染后 15fps 合成为 30s mp4。"""
import http.server, socketserver, threading, os, json, sys, time, shutil, subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[5]
DIST = ROOT / 'dist'
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else (ROOT / 'docs/review/r23/C1/after')
OUT.mkdir(parents=True, exist_ok=True)
SHOTS = OUT / 'shots'; SHOTS.mkdir(exist_ok=True)
FRAMES = Path('/tmp/r23c1_frames'); shutil.rmtree(FRAMES, ignore_errors=True); FRAMES.mkdir(parents=True)
CHROME = os.environ.get('CHROME_PATH', '/opt/google/chrome/google-chrome')
FPS = 15

class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
        '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
        '.woff2': 'font/woff2', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png',
        '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.glb': 'model/gltf-binary'}
    def __init__(self, *a, **kw): super().__init__(*a, directory=str(DIST), **kw)
    def log_message(self, *a): pass

srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), H); srv.daemon_threads = True
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{srv.server_address[1]}'

def main():
    meta = {'fps': FPS, 'durationSec': 30, 'viewport': [1920, 1080], 'frames': 0, 'phases': [], 'skills': {}}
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
        pg.evaluate('()=>{const Y=window.__yunjian; Y.freeze(true); Y.setInput({}); Y.teleport(-16,372,22,2.70); Y.setView(2.70,0.02); Y.tick(0.05,true);}')
        renderer = pg.evaluate('()=>window.__yunjian.timings()')
        meta['renderer'] = renderer
        n = 0
        def shot(keep=None):
            nonlocal n
            fpath = FRAMES / f'f{(n+1):05d}.jpg'
            pg.screenshot(path=str(fpath), type='jpeg', quality=82, timeout=60000)
            if keep:
                pg.screenshot(path=str(SHOTS / keep), type='png', timeout=60000)
            n += 1
            return n
        def phase(name, frames, setup=None):
            meta['phases'].append({'name': name, 'fromFrame': n, 'toFrame': n + frames})
            if setup:
                setup()
            for _ in range(frames):
                st = pg.evaluate('''()=>{const Y=window.__yunjian; const s=Y.tick(1/15,false); return {skill:s.skills, speed:s.speed, mode:s.mode, agl:s.agl};}''')
                shot()
                yield st
        # 0-4s 加速
        pg.evaluate("()=>{const Y=window.__yunjian; Y.teleport(-16,372,24,2.70); Y.setView(2.70,0.02); Y.setInput({throttle:true});}")
        for i in range(60):
            st = pg.evaluate('''()=>{const Y=window.__yunjian; const s=Y.tick(1/15,false); if(s.mode==='fly') Y.flight.pos.y=Math.max(Y.flight.pos.y, 46); return {speed:s.speed,agl:s.agl};}''')
            shot()
        # 4-8s 转向 + 爬升
        pg.evaluate("()=>{const Y=window.__yunjian; Y.setInput({throttle:true,left:true,up:true});}")
        for i in range(60):
            pg.evaluate('()=>window.__yunjian.tick(1/15,false)')
            st = pg.evaluate('()=>window.__yunjian.state()')
            if i in (0,20,40,59):
                meta.setdefault('turn_climb', []).append({'t': round(4+i/15,2), 'yaw': st['yaw'], 'y': st['pos']['y'], 'speed': st['speed']})
            shot()
        # 8-11s 贴地俯冲 + 回平
        pg.evaluate("()=>{const Y=window.__yunjian; Y.setInput({throttle:true,left:false,up:false}); Y.setView(2.70,-0.30);}")
        for i in range(45):
            st = pg.evaluate('()=>window.__yunjian.tick(1/15,false)')
            if i in (0,10,25,44): meta.setdefault('lowskim', []).append({'t': round(8+i/15,2), 'agl': st['agl'], 'pitch': st['pitch'], 'speed': st['speed']})
            shot()
        # 准备靶子
        pg.evaluate("()=>{const Y=window.__yunjian; Y.setInput({});}")
        target = pg.evaluate("()=>{const Y=window.__yunjian; const objs=Y.destruction.objects.filter(o=>o.alive&&o.type!=='tree'); const o=objs.find(o=>Math.hypot(o.x,o.z-180)<70)||objs[0]; return {x:o.x,y:o.y,z:o.z,type:o.type};}")
        # 技能序列：每技能 4.67s 左右（共 20s，11-30s）
        seq = [('nine', 55), ('slash', 55), ('orbit', 60), ('seal', 60), ('rain', 65)]
        px = pz = py = None
        for sid, frames in seq:
            setup = pg.evaluate('''(sid)=>{
              const Y=window.__yunjian; Y.skills.reset(); Y.setInput({});
              const objs=Y.destruction.objects.filter(o=>o.alive&&o.type!=='tree');
              const o=objs.find(o=>Math.hypot(o.x,o.z-180)<70)||objs[0];
              const faceDist = sid==='seal'?20:(sid==='rain'?16:(sid==='orbit'?8:12));
              const yaw=Math.atan2(o.x, o.z-180);
              const px=o.x-Math.sin(yaw)*faceDist, pz=o.z-Math.cos(yaw)*faceDist;
              const alt=(sid==='nine'||sid==='slash')?4.2:(sid==='orbit'?7:6);
              Y.teleport(px,pz,alt,yaw); Y.setView(yaw,0.03); Y.tick(0.05,true);
              window.__vidHold={px,pz,py:Y.flight.pos.y,sid};
              const ok=Y.cast(sid);
              return {ok,px,pz,py:Y.flight.pos.y,yaw,target:{x:o.x,y:o.y,z:o.z,type:o.type}};
            }''', sid)
            meta['skills'][sid] = {'setup': setup, 'frames': frames, 'firstHit': None, 'maxHits': 0, 'firstActive': None, 'windup': None}
            meta['phases'].append({'name': 'skill-' + sid, 'fromFrame': n, 'toFrame': n + frames})
            saved_peak = False
            hit0 = pg.evaluate('()=>window.__yunjian.skills.state().hits')
            for i in range(frames):
                st = pg.evaluate('''()=>{const Y=window.__yunjian; const h=window.__vidHold; Y.flight.speed=0; Y.flight.vy=0;
                  const s=Y.tick(1/15,false); Y.flight.pos.set(h.px,h.py,h.pz); Y.flight.vel.set(0,0,0); Y.render();
                  return {skill:s.skills, hits:s.skills.hits, feedback:document.querySelector('#feedback')?.textContent||''};}''')
                rec = meta['skills'][sid]
                if rec['windup'] is None and st['skill']['casting'][sid] is not None:
                    rec['windup'] = True
                if rec['firstActive'] is None and st['skill']['active'][sid]:
                    rec['firstActive'] = round(i / FPS, 2)
                hnow = st['hits'] - hit0
                if rec['firstHit'] is None and hnow > 0:
                    rec['firstHit'] = round(i / FPS, 2)
                if hnow > rec['maxHits']:
                    rec['maxHits'] = hnow
                    if not saved_peak:
                        saved_peak = True
                        # 峰值帧用 png 换存
                        pg.screenshot(path=str(SHOTS / f'skill-{sid}-hit-1920x1080.png'), timeout=60000)
                        shot()  # 已存 jpg for continuity
                        continue
                shot()
            meta['skills'][sid]['cdAfter'] = st['skill']['cds'][sid]
            meta['skills'][sid]['hits'] = st['hits'] - hit0
        # 结束：收束到后山方向（2s）
        pg.evaluate("()=>{const Y=window.__yunjian; Y.skills.reset(); Y.setInput({throttle:true}); Y.teleport(-52,-238,26,2.48); Y.setView(2.48,0.02);}")
        for i in range(30):
            pg.evaluate('()=>{window.__yunjian.flight.pos.set(-52,24,-238); const s=window.__yunjian.tick(1/15,false); return s;}')
            shot()
        b.close()
    meta['frames'] = n
    # 合成 30s mp4（丢帧时用末帧补齐）
    listfile = Path('/tmp/r23c1_frames.txt')
    # 目标 450 帧（30s*15fps）
    target_frames = 30 * FPS
    cnt = len(list(FRAMES.glob('*.jpg')))
    with listfile.open('w') as f:
        for i in range(target_frames):
            src = FRAMES / f'f{min(i+1, cnt):05d}.jpg'
            f.write(f"file '{src}'\nduration {1/FPS:.6f}\n")
        f.write(f"file '{FRAMES / f'f{cnt:05d}.jpg'}\n")
    outmp4 = OUT / 'yunjian_r23c1_highlight_1920x1080.mp4'
    subprocess.run(['ffmpeg', '-y', '-f', 'concat', '-safe', '0', '-i', str(listfile),
                    '-vf', f'fps={FPS},format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23',
                    '-movflags', '+faststart', str(outmp4)], check=True, capture_output=True)
    meta['video'] = str(outmp4.name)
    meta['framesRecorded'] = cnt
    meta['errors'] = errs
    (OUT / 'video_meta.json').write_text(json.dumps(meta, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print('frames', cnt, 'video', outmp4, 'errs', errs)

if __name__ == '__main__':
    main()
