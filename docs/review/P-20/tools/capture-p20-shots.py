#!/usr/bin/env python3
"""P-20 实机截图复跑脚本（当前集成版 v0.3.0）。
用法：
  python3 docs/review/P-20/tools/capture-p20-shots.py --verify   # 仅校验 28 张文件/尺寸/命名
  python3 docs/review/P-20/tools/capture-p20-shots.py            # 重新截取（需 Playwright + Chrome + Node）
说明：本脚本只在本地静态预览当前仓库源码与 public/ 资源，不运行 build-* / vite / release-check / publish.sh。
截图使用真实 UI 与合法存档（lingxu.save.v1，由 tools/make-states.mjs 生成），不使用 ?debug/?cg/?npc 美术验收页。
"""
import sys, os, json, re, threading, tempfile, subprocess, urllib.request, http.server, socketserver, urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
OUT = ROOT / 'docs' / 'review' / 'P-20'
TOOLS = Path(__file__).resolve().parent
VERSION = 'v0.3.0'
EXPECT = []
for i, slug in enumerate(['title','map','event','ledger','echo','fate','duel','craft','yujian','backhill','ending','codex','people','trib'], 1):
    for w, h in [(1440,900),(390,844)]:
        EXPECT.append((f'p20-s{i:02d}-{slug}-{VERSION}-{w}x{h}.png', w, h))

def png_size(p):
    b = Path(p).read_bytes()[:24]
    if b[:8] != b'\x89PNG\r\n\x1a\n': return None
    return int.from_bytes(b[16:20],'big'), int.from_bytes(b[20:24],'big')

def verify():
    ok = 0; bad = 0
    for name, w, h in EXPECT:
        f = OUT / name
        if not f.exists():
            print('MISSING', name); bad += 1; continue
        sz = png_size(f)
        if sz != (w,h):
            print('BADSIZE', name, sz, 'want', (w,h)); bad += 1; continue
        ok += 1
    print(f'P-20 screenshots verify: {ok}/{len(EXPECT)} OK, {bad} bad -> {OUT}')
    return 0 if bad == 0 else 1

def load_three():
    cands = [ROOT/'node_modules'/'three'/'build'/'three.module.js', Path('/tmp/lxshim/three.module.js')]
    for c in cands:
        if c.exists(): return c.read_bytes()
    url = 'https://unpkg.com/three@0.170.0/build/three.module.js'
    data = urllib.request.urlopen(url, timeout=60).read()
    tmp = Path(tempfile.gettempdir())/'lxshim'/'three.module.js'
    tmp.parent.mkdir(parents=True, exist_ok=True); tmp.write_bytes(data)
    return data

def make_server(three_bytes):
    class H(http.server.SimpleHTTPRequestHandler):
        extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
          '.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json',
          '.woff2':'font/woff2','.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg'}
        def __init__(self,*a,**kw): super().__init__(*a, directory=str(ROOT), **kw)
        def log_message(self,*a): pass
        def translate_path(self, path):
            p = super().translate_path(path)
            if os.path.exists(p): return p
            rel = urllib.parse.urlparse(path).path.lstrip('/')
            cand = ROOT / 'public' / rel
            return str(cand) if cand.exists() else p
        def send_bytes(self, body, ctype):
            self.send_response(200); self.send_header('Content-Type', ctype)
            self.send_header('Content-Length', str(len(body))); self.send_header('Cache-Control','no-store')
            self.end_headers(); self.wfile.write(body)
        def do_GET(self):
            path = urllib.parse.urlparse(self.path).path
            if path == '/__three/three.module.js': return self.send_bytes(three_bytes, 'text/javascript')
            if path == '/src/main.js':
                src = (ROOT/'src'/'main.js').read_bytes().replace(b"import './style.css';", b"/* css injected by preview shim */")
                return self.send_bytes(src, 'text/javascript')
            if path in ('/index.html', '/'):
                html = (ROOT/'index.html').read_text(encoding='utf-8')
                html = html.replace('<link rel="icon"', '<link rel="stylesheet" href="/src/style.css">\n    <link rel="icon"', 1)
                return self.send_bytes(html.encode(), 'text/html; charset=utf-8')
            if path == '/scenes.html':
                html = (ROOT/'scenes.html').read_text(encoding='utf-8')
                html = re.sub(r'<script type="module" src="\./scenes\.js[^"]*"></script>', '<script type="module" src="/src/scenes.js"></script>', html)
                html = html.replace('</head>', '<script type="importmap">{"imports":{"three":"/__three/three.module.js"}}</script>\n</head>', 1)
                return self.send_bytes(html.encode(), 'text/html; charset=utf-8')
            if path == '/yujian.html':
                html = (ROOT/'yujian.html').read_text(encoding='utf-8')
                html = re.sub(r'<script src="\./yujian\.js"></script>', '<script type="importmap">{"imports":{"three":"/__three/three.module.js"}}</script>\n<script type="module" src="/src/yujian/main.js"></script>', html)
                return self.send_bytes(html.encode(), 'text/html; charset=utf-8')
            if path == '/shijing.html':
                html = (ROOT/'shijing.html').read_text(encoding='utf-8')
                html = re.sub(r'<script src="\./shijing\.js"></script>', '<script type="importmap">{"imports":{"three":"/__three/three.module.js"}}</script>\n<script type="module" src="/src/shijing.js"></script>', html)
                return self.send_bytes(html.encode(), 'text/html; charset=utf-8')
            return super().do_GET()
    srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), H); srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f'http://127.0.0.1:{srv.server_address[1]}'

def init_script(store):
    lines = []
    for k, v in store.items():
        val = v if isinstance(v, str) else json.dumps(v, ensure_ascii=False)
        lines.append(f'localStorage.setItem({json.dumps(k)}, {json.dumps(val)});')
    return '(()=>{' + ''.join(lines) + '})()'

def capture():
    tmp = Path(tempfile.mkdtemp(prefix='p20-states-'))
    subprocess.check_call(['node', str(TOOLS/'make-states.mjs'), str(tmp)], cwd=str(ROOT))
    def load_state(name): return json.loads((tmp/f'{name}.json').read_text(encoding='utf-8'))
    codex = json.loads((tmp/'codex.json').read_text(encoding='utf-8'))
    def store_for(name, with_codex=False):
        st = {'lingxu.save.v1': load_state(name)['save'], 'lingxu.opened':'1', 'lingxu.rail.closed':'1'}
        if with_codex: st['lingxu.codex.v1'] = codex
        return st
    targets = {
      'title': dict(url='/index.html', state=None, store={'lingxu.opened':'1','lingxu.rail.closed':'1','lingxu.legal.health.v1':'1','lingxu.hint.yujian.v1':'1'}, wait=2600),
      'map': dict(url='/scenes.html?scene=map', state='mid', wait=2200, after="""()=>{const b=document.querySelector('[data-mc="later"]'); if(b) b.click();}"""),
      'event': dict(url='/scenes.html?scene=alchemy', state='mid', wait=2200, after="""async ()=>{const l=await import('/src/life.js'); const c=l.EVENTS.find(x=>x.id==='lg_med_open'); window.__scene.card(c);}"""),
      'ledger': dict(url='/scenes.html?panel=ledger', state='mid', wait=2200),
      'echo': dict(url='/scenes.html?scene=map', state='echo', wait=2200, after="""async ()=>{const l=await import('/src/life.js'); const st=window.__scene.state(); const c=l.ledgerEventFor(st,'map'); if(c) window.__scene.card(c);}"""),
      'fate': dict(url='/scenes.html?panel=fate', state='fatefresh', wait=2200),
      'duel': dict(url='/scenes.html?scene=map', state='mid', wait=2200, after="""()=>{window.__scene.cardDuel({opponentId:'sect_mate', title:'试炼 · 斗法', text:'演武场上，同门递来一柄木剑。'});}"""),
      'craft': dict(url='/scenes.html?panel=alchemy', state='mid', wait=2200),
      'yujian': dict(url='/yujian.html', state='mid', wait=3800),
      'backhill': dict(url='/shijing.html', state='mid', wait=3800),
      'ending': dict(url='/scenes.html?scene=map', state='ending', wait=2200, after="""async ()=>{window.__scene.death(); await new Promise(r=>setTimeout(r,700)); const imgs=[...document.querySelectorAll('.end-cg img')]; imgs.forEach(i=>{i.loading='eager'; const s=i.src; i.src=''; i.src=s;}); await Promise.all(imgs.map(i=>i.decode().catch(()=>{})));}"""),
      'codex': dict(url='/scenes.html?panel=codex', state='mid', codex=True, wait=2200),
      'people': dict(url='/scenes.html?panel=bio', state='mid', wait=2200),
      'trib': dict(url='/scenes.html?panel=tribulation', state='trib', wait=3600),
    }
    from playwright.sync_api import sync_playwright
    three = load_three(); srv, base = make_server(three)
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(headless=True, executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--force-color-profile=srgb'])
            for i, slug in enumerate(['title','map','event','ledger','echo','fate','duel','craft','yujian','backhill','ending','codex','people','trib'], 1):
                t = targets[slug]
                for vpname, vw, vh in [('1440',1440,900),('390',390,844)]:
                    ctx = b.new_context(viewport={'width':vw,'height':vh}, device_scale_factor=1, locale='zh-CN', color_scheme='dark')
                    st = t.get('store') or store_for(t['state'], t.get('codex', False))
                    ctx.add_init_script(init_script(st))
                    pg = ctx.new_page()
                    pg.goto(base + t['url'], wait_until='load', timeout=40000)
                    pg.wait_for_timeout(t['wait'])
                    if t.get('after'):
                        pg.evaluate(t['after']); pg.wait_for_timeout(1600)
                    try:
                        pg.wait_for_function("()=>{const t=document.getElementById('toast'); return !t || !t.classList.contains('show');}", timeout=5000)
                    except Exception: pass
                    pg.evaluate("()=>{const p=document.querySelector('#panel-root .panel'); if(p) p.scrollTop=0;}")
                    pg.wait_for_timeout(150)
                    pg.mouse.move(2,2)
                    out = OUT / f'p20-s{i:02d}-{slug}-{VERSION}-{vw}x{vh}.png'
                    pg.screenshot(path=str(out), animations='disabled')
                    sz = png_size(out)
                    if sz != (vw, vh): raise RuntimeError(f'{out.name} size {sz}')
                    print('OK', out.name, sz)
                    ctx.close()
            b.close()
    finally:
        srv.shutdown()
    return verify()

if __name__ == '__main__':
    if '--verify' in sys.argv: sys.exit(verify())
    sys.exit(capture())
