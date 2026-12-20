#!/usr/bin/env python3
"""R-22 v2 B5 实机证据采集（灵墟山大世界）
用法：
  python3 docs/review/r22v2/B5/tools/capture_b5.py [--only shots|perf|flow1920|flow390|video|backhill]
默认全部跑。仅本地静态服务 + 真实页面/真实 WebGL；不跑 vite/build-* / publish。
本机无硬件 GPU，实测渲染器为 SwiftShader（脚本会如实写入 JSON）。
"""
import http.server, socketserver, threading, os, json, time, math, sys, shutil, subprocess, urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parents[5]
OUT = ROOT / 'docs' / 'review' / 'r22v2' / 'B5'
CHROME = '/opt/google/chrome/google-chrome'
ARGS = ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader', '--force-color-profile=srgb']

class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
        '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
        '.woff2': 'font/woff2', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png',
        '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.glb': 'model/gltf-binary'}
    def __init__(self, *a, **kw): super().__init__(*a, directory=str(ROOT), **kw)
    def log_message(self, *a): pass
    def translate_path(self, path):
        p = super().translate_path(path)
        if os.path.exists(p): return p
        rel = urllib.parse.urlparse(path).path.lstrip('/')
        cand = ROOT / 'public' / rel
        return str(cand) if cand.exists() else p

def start_server():
    srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), Handler)
    srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f'http://127.0.0.1:{srv.server_address[1]}'

def write_json(rel, obj):
    p = OUT / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(obj, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

def read_json(rel, default):
    p = OUT / rel
    if p.exists():
        try: return json.loads(p.read_text(encoding='utf-8'))
        except Exception: pass
    return default

def wait_yj(pg, timeout=60000):
    pg.wait_for_function("()=>window.__yunjian && window.__yunjian.ready()", timeout=timeout, polling=100)

def wait_bh(pg, timeout=90000):
    pg.wait_for_function("()=>window.__backhill && window.__backhill.ready", timeout=timeout, polling=100)

def shot(pg, rel, timeout=90000):
    p = OUT / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    pg.screenshot(path=str(p), timeout=timeout, animations='disabled')
    return str(p.relative_to(OUT))

def new_ctx(b, w, h, touch=False, init=()):
    kw = dict(viewport={'width': w, 'height': h}, device_scale_factor=1, locale='zh-CN', color_scheme='dark')
    if touch:
        kw['has_touch'] = True
        kw['is_mobile'] = True
    ctx = b.new_context(**kw)
    for s in init:
        ctx.add_init_script(s)
    return ctx

def attach_logs(pg):
    logs = []
    errs = []
    pg.on('console', lambda m: logs.append(m.type + ': ' + m.text))
    pg.on('pageerror', lambda e: errs.append(str(e)))
    return logs, errs

def backhill_stub_script():
    return "if (location.pathname.endsWith('backhill.html')) { window.requestAnimationFrame = function(){ return 0; }; }"

def seed_script(old):
    return ("(function(){try{if(!localStorage.getItem('__b5_seeded')){localStorage.setItem('lingxu.yujian.v1', %s);localStorage.setItem('__b5_seeded','1');}}catch(e){}})();"
            % json.dumps(json.dumps(old, ensure_ascii=False)))

OLD_SAVE = {
    'v': 1,
    'seen': {'gate_arch': True, 'gate_steps': True, 'giant_sword': True, 'sword_array': True, 'three_gates': True, 'heart_tower': True},
    'routes': ['gate', 'sword', 'backhill'],
    'cgShown': True,
    'trips': 2,
    'landing': {'id': 'yj-old-1', 'at': 1700000000000, 'seen': ['gate_arch'], 'routes': ['gate'], 'broken': 7, 'duel': []},
}

# ------------------------------ 截图 ------------------------------

VIEWS_1920 = [
    ('gate', -16, 372, 22, 2.70, 0.00),
    ('swordtomb', -30, 74, 18, 2.54, 0.10),
    ('backhill', -52, -238, 22, 2.48, 0.05),
    ('trib', 286, -442, 20, 2.64, 0.05),
]
VIEWS_390 = [
    ('gate', -12, 386, 24, 2.94, 0.02),
    ('swordtomb', -10, 112, 20, 3.02, 0.08),
    ('backhill', -22, -212, 22, 2.92, 0.04),
]

def stage_shots(b, base):
    from playwright.sync_api import sync_playwright
    res = {'views': {}, 'backhillPage': None}
    for tag, w, h, views in [('1920', 1920, 1080, VIEWS_1920), ('390', 390, 844, VIEWS_390)]:
        touch = (tag == '390')
        ctx = new_ctx(b, w, h, touch=touch)
        pg = ctx.new_page()
        logs, errs = attach_logs(pg)
        pg.goto(base + '/yunjian.html?debug=1&auto=1', wait_until='commit', timeout=60000)
        wait_yj(pg)
        pg.evaluate("()=>{const Y=window.__yunjian; Y.freeze(true); Y.tick(0.1,true);}")
        pg.wait_for_timeout(2600)  # 让开场 toast 自然淡出
        for name, x, z, alt, yaw, pitch in views:
            pg.evaluate("([x,z,alt,yaw,pitch])=>{const Y=window.__yunjian; Y.flight.speed=0; Y.teleport(x,z,alt,yaw); Y.setView(yaw,pitch); Y.tick(0.03,true);}", [x, z, alt, yaw, pitch])
            fn = shot(pg, f'shots/{tag}/anchor-{name}-{w}x{h}.png')
            st = pg.evaluate("()=>{const s=window.__yunjian.state();return {pos:s.pos,agl:s.agl,dc:s.drawCalls,tri:s.triangles,nearLore:s.nearLore,errors:s.errors}}")
            res['views'][f'{tag}:{name}'] = {'file': fn, **st}
        # 技能 + 破坏实机截图
        tgt = pg.evaluate("""()=>{const d=window.__yunjian.destruction.objects.find(o=>o.alive && o.type==='tree' && o.z>60 && o.z<300); return {x:d.x,z:d.z,y:d.y,id:d.id};}""")
        pg.evaluate("([x,z])=>{const Y=window.__yunjian; Y.flight.speed=0; Y.teleport(x, z+18, 8, Math.PI); Y.lookAt(x,z); Y.tick(0.03,true); Y.cast('seal'); Y.tick(0.55,true);}", [tgt['x'], tgt['z']])
        fn2 = shot(pg, f'shots/{tag}/skill-seal-{w}x{h}.png')
        st2 = pg.evaluate("()=>{const s=window.__yunjian.state();return {destroyed:s.destroyed,destruction:s.destruction,skills:s.skills}}")
        res['views'][f'{tag}:skill-seal'] = {'file': fn2, 'target': tgt, **st2}
        if tag == '1920':
            pg.evaluate("()=>{document.getElementById('transition').classList.add('show'); window.__yunjian.render();}")
            res['views']['1920:landing-overlay'] = {'file': shot(pg, 'shots/1920/landing-transition-1920x1080.png')}
            pg.evaluate("()=>{document.getElementById('transition').classList.remove('show');}")
        res['views'][f'{tag}:console'] = {'errors': errs, 'logs': logs[:20]}
        ctx.close()
    # backhill 页面（正常 rAF，960×540，单张实机图）
    try:
        ctx = new_ctx(b, 960, 540)
        pg = ctx.new_page()
        logs, errs = attach_logs(pg)
        pg.goto(base + '/backhill.html?from=yunjian', wait_until='commit', timeout=90000)
        wait_bh(pg, timeout=120000)
        pg.wait_for_timeout(1200)
        info = pg.evaluate("()=>({from:window.__backhill.fromYunjian(), btn:(()=>{const e=document.getElementById('btn-yunjian');const r=e.getBoundingClientRect();return [r.width,r.height];})()})")
        fn = shot(pg, 'shots/backhill-from-yunjian-960x540.png', timeout=120000)
        res['backhillPage'] = {'file': fn, 'info': info, 'errors': errs, 'logs': logs[:10]}
        ctx.close()
    except Exception as e:
        res['backhillPage'] = {'error': str(e)}
    write_json('flows/shots.json', res)
    print('SHOTS DONE', json.dumps({k: (v.get('file') if isinstance(v, dict) else v) for k, v in res['views'].items()}, ensure_ascii=False)[:600])

# ------------------------------ 性能 ------------------------------

def measure_page(pg):
    tim = pg.evaluate("""()=>{
      const Y=window.__yunjian;
      const s=Y.state();
      const paints=performance.getEntriesByType('paint').map(p=>({name:p.name,t:+p.startTime.toFixed(1)}));
      return {timings:Y.timings(), paint:paints, dc:s.drawCalls, tri:s.triangles, renderer:s.renderer, software:s.software};
    }""")
    return tim

def stage_perf(b, base):
    res = {'note': '本机无硬件 GPU：WebGL 渲染器为 SwiftShader；rAF 帧率受无头合成器节流，另给 gl.finish 单帧耗时与 drawCalls/triangles 供参考。',
           'views': {}}
    for tag, w, h in [('1920x1080', 1920, 1080), ('390x844', 390, 844), ('960x540', 960, 540)]:
        runs = []
        for i in range(3):
            ctx = new_ctx(b, w, h)
            pg = ctx.new_page()
            t0 = time.time()
            pg.goto(base + '/yunjian.html?debug=1&auto=1', wait_until='commit', timeout=60000)
            wait_yj(pg, timeout=60000)
            wall = (time.time() - t0) * 1000
            m = measure_page(pg)
            runs.append({'wallReadyMs': round(wall, 1), **m})
            if i == 0:
                # rAF 实时帧率采样 3s
                raf = pg.evaluate("""()=>new Promise((resolve)=>{
                  let n=0; const t0=performance.now(); let worst=0, last=t0;
                  function f(){ const now=performance.now(); worst=Math.max(worst, now-last); last=now; n++;
                    if(now-t0<3000) requestAnimationFrame(f);
                    else resolve({frames:n, ms:+(now-t0).toFixed(1), fps:+(n/((now-t0)/1000)).toFixed(2), worstFrameMs:+worst.toFixed(1)});
                  } requestAnimationFrame(f);
                })""")
                # 单帧渲染 + gl.finish 与纯 update 耗时
                cost = pg.evaluate("""()=>{
                  const Y=window.__yunjian; Y.freeze(true);
                  const gl=Y.renderer.getContext();
                  let t=performance.now(); for(let i=0;i<20;i++) Y.tick(1/60,false); const updateMs=+((performance.now()-t)/20).toFixed(2);
                  t=performance.now(); for(let i=0;i<5;i++){ Y.render(); gl.finish(); } const renderMs=+((performance.now()-t)/5).toFixed(1);
                  const s=Y.state(); return {updateMs, renderMs, dc:s.drawCalls, tri:s.triangles};
                }""")
                runs[-1]['raf'] = raf
                runs[-1]['cost'] = cost
            ctx.close()
        res['views'][tag] = {'runs': runs}
        print('PERF', tag, 'readyMs', [r['wallReadyMs'] for r in runs], 'firstFrame', [r['timings'].get('firstFrameAt') for r in runs])
    write_json('perf/first-frame-fps.json', res)

# ------------------------------ 验收流程 ------------------------------

def collect_state(pg):
    return pg.evaluate("()=>window.__yunjian.state()")

def find_target(pg, near_x=0, near_z=180):
    return pg.evaluate("""([nx,nz])=>{
      const objs=window.__yunjian.destruction.objects.filter(o=>o.alive && ['tree','rock','post'].includes(o.type));
      objs.sort((a,b)=>Math.hypot(a.x-nx,a.z-nz)-Math.hypot(b.x-nx,b.z-nz));
      const d=objs[0]; return {x:d.x,y:d.y,z:d.z,id:d.id,type:d.type};
    }""", [near_x, near_z])

def restore_script(raw_new, raw_old, tag):
    return ("(function(){try{if(!sessionStorage.getItem('__b5_restore_%s')){localStorage.setItem('lingxu.yunjian.v1', %s);"
            "localStorage.setItem('lingxu.yujian.v1', %s);sessionStorage.setItem('__b5_restore_%s','1');}}catch(e){}})();"
            % (tag, json.dumps(raw_new), json.dumps(raw_old), tag))

def run_desktop_flow(b, base):
    ctx = new_ctx(b, 1920, 1080, init=[seed_script(OLD_SAVE), backhill_stub_script()])
    pg = ctx.new_page()
    logs, pageerrs = attach_logs(pg)
    pg.set_default_timeout(20000)
    pg.goto(base + '/yunjian.html?debug=1', wait_until='commit', timeout=60000)
    wait_yj(pg)
    out = {'viewport': [1920, 1080], 'start': {}, 'migration': {}, 'flight': {}, 'skills': {}, 'destruction': {}, 'lore': {}, 'journal': {}, 'persistence': {}, 'landing': {}, 'return': {}, 'errors': []}

    # 起始页
    out['start'] = pg.evaluate("()=>({visible:!document.getElementById('start').classList.contains('hidden'), startText:document.getElementById('btn-start').textContent, mode:window.__yunjian.state().mode})")
    pg.evaluate("()=>document.getElementById('btn-start').click()")
    pg.evaluate("()=>{const Y=window.__yunjian; Y.freeze(true); Y.tick(0.1,true);}")
    out['start']['after'] = collect_state(pg)['mode']
    print('D progress start', flush=True)

    # 存档迁移（首进读旧写新）
    si = pg.evaluate("()=>window.__yunjian.saveInfo()")
    out['migration'] = {
        'source': si['source'],
        'migrated': si['migrated'],
        'newKeyExists': si['newKey'] is not None,
        'oldKeyExactUntouched': si['legacyKey'] == json.dumps(OLD_SAVE, ensure_ascii=False),
        'oldParsed': json.loads(si['legacyKey']) if si['legacyKey'] else None,
        'newParsed': json.loads(si['newKey']) if si['newKey'] else None,
    }
    new_after_mig = si['newKey']

    # 飞行手感：起飞 / 加速 / 升 / 降 / 转向 / 俯冲 / 收风 / 闪避 / 拖动
    f = {}
    def reset_sky():
        pg.evaluate("()=>{const Y=window.__yunjian; Y.flight.speed=28; Y.teleport(0,180,60,Math.PI); Y.tick(0.05);}")
    reset_sky(); f['base'] = collect_state(pg)['speed']
    pg.keyboard.down('w'); pg.evaluate("()=>window.__yunjian.tick(1.0)"); pg.keyboard.up('w')
    f['throttleSpeed'] = collect_state(pg)['speed']
    reset_sky(); pg.keyboard.down('Shift'); pg.keyboard.down('w'); pg.evaluate("()=>window.__yunjian.tick(1.5)")
    s0 = collect_state(pg); f['boost'] = {'speed': s0['speed'], 'boosting': s0['boosting'], 'fov': pg.evaluate("()=>window.__yunjian.camera.fov")}
    pg.keyboard.up('Shift'); pg.keyboard.up('w')
    reset_sky(); y0 = pg.evaluate("()=>window.__yunjian.pos().y"); pg.keyboard.down('Space'); pg.evaluate("()=>window.__yunjian.tick(0.8)"); pg.keyboard.up('Space')
    f['ascend'] = {'dy': round(pg.evaluate("()=>window.__yunjian.pos().y") - y0, 2)}
    y0 = pg.evaluate("()=>window.__yunjian.pos().y"); pg.keyboard.down('c'); pg.evaluate("()=>window.__yunjian.tick(0.8)"); pg.keyboard.up('c')
    f['descend'] = {'dy': round(pg.evaluate("()=>window.__yunjian.pos().y") - y0, 2)}
    reset_sky(); yaw0 = collect_state(pg)['yaw']; pg.keyboard.down('a'); pg.evaluate("()=>window.__yunjian.tick(0.6)"); pg.keyboard.up('a')
    yawA = collect_state(pg)['yaw']; pg.keyboard.down('d'); pg.evaluate("()=>window.__yunjian.tick(1.2)"); pg.keyboard.up('d')
    yawD = collect_state(pg)['yaw']
    f['turn'] = {'yaw0': round(yaw0, 3), 'afterA': round(yawA, 3), 'afterD': round(yawD, 3)}
    reset_sky(); pg.evaluate("()=>window.__yunjian.setView(Math.PI, -0.45)"); pg.evaluate("()=>window.__yunjian.tick(1.2)")
    sd0 = collect_state(pg); f['dive'] = {'speed': sd0['speed'], 'agl': sd0['agl']}
    reset_sky(); pg.keyboard.down('s'); pg.evaluate("()=>window.__yunjian.tick(1.5)"); pg.keyboard.up('s')
    f['brakeSpeed'] = collect_state(pg)['speed']
    reset_sky(); pg.keyboard.press('q'); pg.evaluate("()=>window.__yunjian.tick(0.05)")
    sd = collect_state(pg); f['dash'] = {'dashT': sd['dashT'], 'dashCd': sd['dashCd'], 'invuln': sd['invuln']}
    reset_sky(); before = collect_state(pg)
    pg.evaluate("""()=>{const c=document.getElementById('game');
      const ev=(t,x,y)=>new PointerEvent(t,{bubbles:true,pointerId:7,pointerType:'touch',clientX:x,clientY:y});
      c.dispatchEvent(ev('pointerdown',500,400)); c.dispatchEvent(ev('pointermove',640,430)); c.dispatchEvent(ev('pointerup',640,430));
    }""")
    pg.evaluate("()=>window.__yunjian.tick(0.25)")
    after = collect_state(pg); f['dragLook'] = {'dyaw': round(after['yaw']-before['yaw'],3), 'dpitch': round(after['pitch']-before['pitch'],3)}
    out['flight'] = f
    print('D progress flight', flush=True)

    # 五技能 + 破坏（真实键盘）
    tgt = find_target(pg, 0, 180)
    sks = {}
    before_destroyed = collect_state(pg)['destroyed']['total']
    for key, sid, wait in [('z', 'nine', 0.8), ('x', 'slash', 0.7), ('v', 'orbit', 0.6), ('b', 'seal', 0.7), ('n', 'rain', 1.4)]:
        pg.evaluate("([x,z])=>{const Y=window.__yunjian; Y.flight.speed=0; Y.teleport(x, z+18, 8, Math.PI); Y.lookAt(x,z); Y.tick(0.05);}", [tgt['x'], tgt['z']])
        c0 = collect_state(pg)['skills']['casts']
        pg.keyboard.press(key)
        pg.evaluate("(sec)=>window.__yunjian.tick(sec)", wait)
        st = collect_state(pg)
        sks[sid] = {'castDelta': st['skills']['casts'] - c0, 'last': st['skills']['last'], 'hits': st['skills']['hits'], 'cd': st['skills']['cds'][sid], 'active': st['skills']['active'][sid]}
    pg.evaluate("()=>window.__yunjian.tick(0.4)")
    st = collect_state(pg)
    out['skills'] = sks
    out['destruction'] = {
        'target': tgt,
        'worldTotal': st['destruction']['total'],
        'aliveBefore': st['destruction']['alive'] + st['destruction']['destroyed'],
        'destroyedBeforeSkills': before_destroyed,
        'destroyedAfter': st['destroyed']['total'],
        'sessionDestroyed': st['destruction']['destroyed'],
        'fragActive': st['destruction']['fragActive'],
        'craters': st['destruction']['craterNext'],
        'saveDestroyed': json.loads(pg.evaluate("()=>localStorage.getItem('lingxu.yunjian.v1')"))['destroyed'],
    }
    print('D progress skills', flush=True)

    # 见闻 6 条（真实 E 键）
    pts = pg.evaluate("()=>window.__yunjian.lore().points")
    lore = {}
    for pt in pts:
        off = 10 if pt['id'] != 'tower' else 12
        pg.evaluate("([x,z])=>{const Y=window.__yunjian; Y.flight.speed=0; Y.teleport(x, z, 8, Math.PI); Y.tick(0.08);}", [pt['x'], pt['z'] + off])
        near = collect_state(pg)['nearLore']
        pg.keyboard.press('e')
        pg.evaluate("()=>window.__yunjian.tick(0.05)")
        st = collect_state(pg)
        lore[pt['id']] = {'near': near, 'ok': pt['id'] in st['seen'], 'countAfter': st['loreCount']}
    out['lore'] = {'points': lore, 'count': collect_state(pg)['loreCount'], 'seen': collect_state(pg)['seen']}
    print('D progress lore', flush=True)

    # 见闻录面板
    pg.keyboard.press('j'); pg.evaluate("()=>window.__yunjian.tick(0.02)")
    jr = pg.evaluate("""()=>{const el=document.getElementById('journal'); const rows=[...document.querySelectorAll('#j-list .j-item')]; return {open:!el.classList.contains('hidden'), rows:rows.length, seen:rows.filter(r=>r.classList.contains('seen')).length, sum:document.getElementById('j-sum').textContent};}""")
    pg.keyboard.press('Escape'); pg.evaluate("()=>window.__yunjian.tick(0.02)")
    jr['closed'] = pg.evaluate("()=>document.getElementById('journal').classList.contains('hidden')")
    out['journal'] = jr
    print('D progress journal', flush=True)

    # 持久化：新档落盘、旧键未动
    raw_new = pg.evaluate("()=>localStorage.getItem('lingxu.yunjian.v1')")
    raw_old = pg.evaluate("()=>localStorage.getItem('lingxu.yujian.v1')")
    out['persistence'] = {
        'newKeyOnly': not raw_old.startswith(raw_new),
        'oldUntouched': raw_old == json.dumps(OLD_SAVE, ensure_ascii=False),
        'newSeenCount': len(json.loads(raw_new)['seen']),
        'newDestroyedTotal': json.loads(raw_new)['destroyed']['total'],
        'newChangedFromMigration': raw_new != new_after_mig,
    }
    ctx.close()

    # 刷新不回退（新上下文按落盘值恢复 localStorage）
    mutated_old = json.dumps({'v': 1, 'seen': {'gate_arch': True}, 'routes': ['x']})
    ctx2 = new_ctx(b, 1920, 1080, init=[restore_script(raw_new, raw_old, '1'), backhill_stub_script()])
    pg2 = ctx2.new_page(); pg2.set_default_timeout(20000)
    logs2, pageerrs2 = attach_logs(pg2)
    pg2.goto(base + '/yunjian.html?debug=1', wait_until='commit', timeout=60000)
    wait_yj(pg2)
    after_reload = pg2.evaluate("()=>({info:window.__yunjian.saveInfo(), state:window.__yunjian.state(), raw:localStorage.getItem('lingxu.yunjian.v1'), old:localStorage.getItem('lingxu.yujian.v1')})")
    out['persistence']['reload'] = {
        'source': after_reload['info']['source'],
        'migrated': after_reload['info']['migrated'],
        'seenCount': after_reload['state']['loreCount'],
        'destroyed': after_reload['state']['destroyed']['total'],
        'rawUnchanged': after_reload['raw'] == raw_new,
        'oldStillUntouched': after_reload['old'] == json.dumps(OLD_SAVE, ensure_ascii=False),
    }
    ctx2.close()
    print('D progress reload1', flush=True)

    # 旧键被改动也不影响新键（只认新键）→ 接着走落地/回大世界
    ctx3 = new_ctx(b, 1920, 1080, init=[restore_script(raw_new, mutated_old, '2'), backhill_stub_script()])
    pg = ctx3.new_page(); pg.set_default_timeout(20000)
    logs3, pageerrs3 = attach_logs(pg)
    pg.goto(base + '/yunjian.html?debug=1', wait_until='commit', timeout=60000)
    wait_yj(pg)
    after_mut = pg.evaluate("()=>({raw:localStorage.getItem('lingxu.yunjian.v1'), seen:window.__yunjian.state().seen, old:localStorage.getItem('lingxu.yujian.v1')})")
    out['persistence']['oldMutationIgnored'] = {'newUnchanged': after_mut['raw'] == raw_new, 'seenKept': len(after_mut['seen']) == 6, 'oldMutationStays': after_mut['old'] == mutated_old}
    print('D progress reload2', flush=True)

    # 落地联动
    pg.evaluate("()=>document.getElementById('btn-start').click()")
    pg.evaluate("()=>{const Y=window.__yunjian; Y.freeze(true); Y.tick(0.1,true);}")
    pg.keyboard.press('r'); pg.evaluate("()=>window.__yunjian.tick(0.1)")
    not_near = pg.evaluate("()=>({url:location.href, toast:document.getElementById('toast').textContent, toastShow:document.getElementById('toast').classList.contains('show'), mode:window.__yunjian.state().mode})")
    out['landing']['notNear'] = not_near
    reqs = []
    pg.on('request', lambda r: reqs.append((time.time(), r.url)))
    pg.evaluate("()=>{const Y=window.__yunjian; Y.flight.speed=0; Y.teleport(0,-300,20,Math.PI); Y.tick(0.08,true);}")
    can = pg.evaluate("()=>({canLand:window.__yunjian.canLand(), prompt:document.getElementById('prompt-text').textContent, promptShow:document.getElementById('prompt').classList.contains('show')})")
    reqs.clear(); t0 = time.time()
    pg.keyboard.press('r')
    pg.wait_for_url('**/backhill.html?from=yunjian', timeout=30000, wait_until='commit')
    t_nav = time.time() - t0
    req_delta = next((round(ts - t0, 3) for ts, u in reqs if 'backhill.html' in u), None)
    out['landing'].update({'canLand': can, 'url': pg.url, 'requestMs': req_delta, 'waitUrlMs': round(t_nav, 3)})
    print('D progress landed', req_delta, flush=True)
    wait_bh(pg, timeout=120000)
    pg.wait_for_timeout(900)
    bh = pg.evaluate("""()=>{const b=document.getElementById('btn-yunjian'); const r=b.getBoundingClientRect();
      return {from:window.__backhill.fromYunjian(), query:window.__backhill.query(), bodyClass:document.body.className, btn:{w:r.width,h:r.height,visible:r.width>0&&r.height>0}, toast:document.getElementById('toasts')?.textContent||''};}""")
    out['landing']['backhill'] = bh
    print('D progress backhill ready', flush=True)
    box = pg.evaluate("()=>{const r=document.getElementById('btn-yunjian').getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2];}")
    reqs.clear(); t1 = time.time()
    pg.mouse.click(box[0], box[1])
    pg.wait_for_url('**/yunjian.html?spawn=backhill', timeout=30000, wait_until='commit')
    t_nav2 = time.time() - t1
    req_delta2 = next((round(ts - t1, 3) for ts, u in reqs if 'yunjian.html' in u), None)
    wait_yj(pg, timeout=60000)
    pg.wait_for_timeout(300)
    st = collect_state(pg)
    print('D progress returned', req_delta2, flush=True)
    out['return'] = {'url': pg.url, 'requestMs': req_delta2, 'waitUrlMs': round(t_nav2, 3), 'mode': st['mode'], 'pos': st['pos'], 'agl': st['agl'], 'trips': json.loads(pg.evaluate("()=>localStorage.getItem('lingxu.yunjian.v1')"))['trips']}
    out['errors'] = pageerrs + pageerrs2 + pageerrs3
    out['consoleErrors'] = [l for l in (logs + logs2 + logs3) if l.startswith('error')][:10]
    write_json('flows/acceptance.json', {**read_json('flows/acceptance.json', {}), 'desktop1920': out})
    print('FLOW1920 DONE', json.dumps({'landingReqMs': req_delta, 'returnReqMs': req_delta2, 'lore': out['lore']['count'], 'skills': {k: v['castDelta'] for k, v in out['skills'].items()}, 'destroyed': out['destruction']['destroyedAfter']}, ensure_ascii=False))
    ctx3.close()

def run_mobile_flow(b, base):
    ctx = new_ctx(b, 390, 844, touch=True, init=[backhill_stub_script()])
    pg = ctx.new_page()
    logs, pageerrs = attach_logs(pg)
    pg.goto(base + '/yunjian.html?debug=1', wait_until='commit', timeout=60000)
    wait_yj(pg)
    out = {'viewport': [390, 844], 'layout': {}, 'flight': {}, 'skills': {}, 'lore': {}, 'landing': {}, 'return': {}, 'errors': []}
    def center(sel):
        return pg.evaluate("(s)=>{const e=document.querySelector(s); const r=e.getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2, r.width, r.height];}", sel)
    def tap(sel):
        c = center(sel)
        pg.touchscreen.tap(c[0], c[1])
        return c
    # 起始页布局
    out['layout']['startBtn'] = list(pg.evaluate("()=>{const r=document.getElementById('btn-start').getBoundingClientRect();return [r.width,r.height];}"))
    tap('#btn-start')
    pg.evaluate("()=>{const Y=window.__yunjian; Y.freeze(true); Y.tick(0.12,true);}")
    out['layout']['mode'] = collect_state(pg)['mode']
    # 布局与热区
    lay = pg.evaluate("""()=>{
      const vis=(e)=>{const r=e.getBoundingClientRect(); const cs=getComputedStyle(e); return r.width>0&&r.height>0&&cs.visibility!=='hidden'&&cs.display!=='none';};
      const els=[...document.querySelectorAll('[data-skill], [data-touch], #minimap-wrap')].filter(vis);
      const rects=els.map(e=>{const r=e.getBoundingClientRect(); return {id:e.dataset.skill?('skill:'+e.dataset.skill):e.dataset.touch?('touch:'+e.dataset.touch):e.id, x:r.x,y:r.y,w:r.width,h:r.height,btn:e.tagName==='BUTTON'};});
      const btns=rects.filter(r=>r.btn);
      const overlaps=[];
      for(let i=0;i<rects.length;i++) for(let j=i+1;j<rects.length;j++){
        const a=rects[i], b=rects[j];
        const ox=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x); const oy=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y);
        if(ox>1&&oy>1) overlaps.push([a.id,b.id,Math.round(ox),Math.round(oy)]);
      }
      const outBtns=btns.filter(r=>r.x<0||r.y<0||r.x+r.w>innerWidth+1||r.y+r.h>innerHeight+1).map(r=>r.id);
      return {inner:[innerWidth,innerHeight], scroll:[document.documentElement.scrollWidth,document.documentElement.scrollHeight], minTouch:Math.min(...btns.map(r=>Math.min(r.w,r.h))), btnCount:btns.length, overlaps, outBtns, rects:rects.map(r=>({id:r.id,w:Math.round(r.w),h:Math.round(r.h)}))};
    }""")
    out['layout']['boxes'] = lay
    # 触控飞行：升 / 降 / 借风 / 闪 / 拖动
    def touch_hold(sel, down=True):
        pg.evaluate("""([s,down])=>{const e=document.querySelector(s); e.dispatchEvent(new PointerEvent(down?'pointerdown':'pointerup',{bubbles:true,pointerId:21,pointerType:'touch'}));}""", [sel, down])
    pg.evaluate("()=>{const Y=window.__yunjian; Y.flight.speed=28; Y.teleport(0,180,60,Math.PI); Y.tick(0.05);}")
    y0 = pg.evaluate("()=>window.__yunjian.pos().y")
    touch_hold('[data-touch="up"]', True); pg.evaluate("()=>window.__yunjian.tick(0.8)"); touch_hold('[data-touch="up"]', False)
    yUp = pg.evaluate("()=>window.__yunjian.pos().y")
    touch_hold('[data-touch="down"]', True); pg.evaluate("()=>window.__yunjian.tick(0.8)"); touch_hold('[data-touch="down"]', False)
    yDown = pg.evaluate("()=>window.__yunjian.pos().y")
    touch_hold('[data-touch="boost"]', True); pg.evaluate("()=>window.__yunjian.tick(1.2)"); touch_hold('[data-touch="boost"]', False)
    stb = collect_state(pg)
    tap('[data-touch="dash"]'); pg.evaluate("()=>window.__yunjian.tick(0.05)"); std = collect_state(pg)
    # 拖拽转视角
    pg.evaluate("""()=>{const c=document.getElementById('game'); const ev=(t,x,y)=>new PointerEvent(t,{bubbles:true,pointerId:22,pointerType:'touch',clientX:x,clientY:y}); c.dispatchEvent(ev('pointerdown',200,400)); c.dispatchEvent(ev('pointermove',150,430)); c.dispatchEvent(ev('pointerup',150,430));}""")
    pg.evaluate("()=>window.__yunjian.tick(0.25)")
    stdr = collect_state(pg)
    out['flight'] = {'ascendDy': round(yUp - y0, 2), 'descendDy': round(yDown - yUp, 2), 'boost': {'speed': stb['speed'], 'boosting': stb['boosting']}, 'dash': {'dashT': std['dashT'], 'dashCd': std['dashCd'], 'invuln': std['invuln']}, 'dragYawDelta': round(stdr['yaw'] - std['yaw'], 2)}
    # 五技能触控按钮
    tgt = find_target(pg, 0, 180)
    wait_map = {'nine': 0.8, 'slash': 0.7, 'orbit': 0.6, 'seal': 0.7, 'rain': 1.4}
    sks = {}
    before = collect_state(pg)['destroyed']['total']
    for sid, wt in wait_map.items():
        pg.evaluate("([x,z])=>{const Y=window.__yunjian; Y.flight.speed=0; Y.teleport(x, z+18, 8, Math.PI); Y.lookAt(x,z); Y.tick(0.05);}", [tgt['x'], tgt['z']])
        c0 = collect_state(pg)['skills']['casts']
        tap(f'[data-skill="{sid}"]')
        pg.evaluate("(s)=>window.__yunjian.tick(s)", wt)
        st = collect_state(pg)
        sks[sid] = {'castDelta': st['skills']['casts'] - c0, 'hits': st['skills']['hits'], 'cd': st['skills']['cds'][sid], 'active': st['skills']['active'][sid]}
    out['skills'] = sks
    print('D progress skills', flush=True)
    out['destroyedAfterSkills'] = collect_state(pg)['destroyed']['total']
    # 见闻触控 + 落风触控
    pt = pg.evaluate("()=>window.__yunjian.lore().points.find(p=>p.id==='gate')")
    pg.evaluate("([x,z])=>{const Y=window.__yunjian; Y.flight.speed=0; Y.teleport(x,z+10,8,Math.PI); Y.tick(0.08);}", [pt['x'], pt['z']])
    tap('[data-touch="lore"]'); pg.evaluate("()=>window.__yunjian.tick(0.05)")
    out['lore'] = {'near': collect_state(pg)['nearLore'], 'count': collect_state(pg)['loreCount'], 'seen': collect_state(pg)['seen']}
    reqs = []
    pg.on('request', lambda r: reqs.append((time.time(), r.url)))
    pg.evaluate("()=>{const Y=window.__yunjian; Y.flight.speed=0; Y.teleport(0,-300,20,Math.PI); Y.tick(0.08,true);}")
    can = pg.evaluate("()=>({canLand:window.__yunjian.canLand(), prompt:document.getElementById('prompt-text').textContent})")
    pg.evaluate("""()=>{const el=document.querySelector('[data-touch="land"]'); el.addEventListener('pointerdown', ()=>{sessionStorage.setItem('__b5_landAt', String(Date.now()));}, {once:true, capture:true});}""")
    c_land = center('[data-touch="land"]')
    reqs.clear(); t0 = time.time()
    pg.touchscreen.tap(c_land[0], c_land[1])
    pg.wait_for_url('**/backhill.html?from=yunjian', timeout=30000, wait_until='commit')
    req_ts_land = next((ts for ts, u in reqs if 'backhill.html' in u), None)
    reqd = round(req_ts_land - t0, 3) if req_ts_land else None
    out['landing'] = {'canLand': can, 'url': pg.url, 'requestMsRaw': reqd}
    wait_bh(pg, timeout=120000)
    pg.wait_for_timeout(900)
    ev_land = pg.evaluate("()=>Number(sessionStorage.getItem('__b5_landAt')||0)")
    bhi = pg.evaluate("""()=>{const b=document.getElementById('btn-yunjian'); const r=b.getBoundingClientRect(); return {from:window.__backhill.fromYunjian(), btn:{w:r.width,h:r.height}, bodyClass:document.body.className};}""")
    out['landing']['backhill'] = bhi
    out['landing']['overlayToRequestMs'] = round(req_ts_land * 1000 - ev_land) if req_ts_land and ev_land else None
    pg.evaluate("""()=>{const el=document.getElementById('btn-yunjian'); el.addEventListener('pointerdown', ()=>{sessionStorage.setItem('__b5_retAt', String(Date.now()));}, {once:true, capture:true});}""")
    c = center('#btn-yunjian')
    reqs.clear(); t1 = time.time()
    pg.touchscreen.tap(c[0], c[1])
    pg.wait_for_url('**/yunjian.html?spawn=backhill', timeout=30000, wait_until='commit')
    req_ts_ret = next((ts for ts, u in reqs if 'yunjian.html' in u), None)
    reqd2 = round(req_ts_ret - t1, 3) if req_ts_ret else None
    wait_yj(pg, timeout=60000)
    pg.wait_for_timeout(300)
    ev_ret = pg.evaluate("()=>Number(sessionStorage.getItem('__b5_retAt')||0)")
    st = collect_state(pg)
    print('D progress returned', reqd2, 'eventMs', round(req_ts_ret * 1000 - ev_ret) if req_ts_ret and ev_ret else None, flush=True)
    out['return'] = {'url': pg.url, 'requestMsRaw': reqd2, 'overlayToRequestMs': round(req_ts_ret * 1000 - ev_ret) if req_ts_ret and ev_ret else None, 'mode': st['mode'], 'pos': st['pos'], 'agl': st['agl']}
    out['errors'] = pageerrs
    out['consoleErrors'] = [l for l in logs if l.startswith('error')][:10]
    write_json('flows/acceptance.json', {**read_json('flows/acceptance.json', {}), 'mobile390': out})
    print('FLOW390 DONE', json.dumps({'layout': {'minTouch': lay['minTouch'], 'overlaps': lay['overlaps'], 'outBtns': lay['outBtns'], 'scroll': lay['scroll']}, 'skills': {k: v['castDelta'] for k, v in sks.items()}, 'landingReqMs': reqd, 'returnReqMs': reqd2}, ensure_ascii=False))
    ctx.close()

# ------------------------------ 30s 录屏 ------------------------------

def stage_video(b, base):
    ctx = new_ctx(b, 960, 540)
    pg = ctx.new_page()
    logs, errs = attach_logs(pg)
    pg.goto(base + '/yunjian.html?debug=1&auto=1', wait_until='commit', timeout=60000)
    wait_yj(pg)
    pg.evaluate("()=>{const Y=window.__yunjian; Y.freeze(true); Y.tick(0.05,true);}")
    pg.wait_for_timeout(2500)  # 等开场 toast 淡出
    fdir = Path('/tmp/b5_frames')
    if fdir.exists(): shutil.rmtree(fdir)
    fdir.mkdir(parents=True)
    fps = 6
    frame_no = 0
    phases = []

    def step(n=1, render=False):
        nonlocal frame_no
        for _ in range(n):
            pg.evaluate("()=>window.__yunjian.tick(1/6, true)")
            pg.screenshot(path=str(fdir / f'f{frame_no:04d}.png'), animations='disabled')
            frame_no += 1

    # 起始：山门云阶上空，朝北掠过牌坊
    pg.evaluate("()=>{const Y=window.__yunjian; Y.flight.speed=40; Y.teleport(-28, 352, 30, 3.06); Y.setView(3.06, 0.0); Y.tick(0.02,true);}")
    phases.append({'name': 'gate-launch', 'fromFrame': frame_no})
    pg.keyboard.down('Shift'); pg.keyboard.down('w')
    step(28)  # 0-4.67s
    pg.keyboard.up('Shift'); pg.keyboard.up('w')
    phases.append({'name': 'sword-approach', 'fromFrame': frame_no})
    # 收风下降，看向剑冢
    pg.evaluate("()=>window.__yunjian.lookAt(0,30)")
    pg.keyboard.down('s'); pg.keyboard.down('c')
    step(18)
    pg.keyboard.up('s'); pg.keyboard.up('c')
    # 技能 + 破坏：找近处目标，九剑 / 斩空诀 / 翻天印
    tgt = find_target(pg, 0, 40)
    pg.evaluate("([x,z])=>{const Y=window.__yunjian; Y.flight.speed=8; Y.teleport(x, z+20, 8, Math.PI); Y.lookAt(x,z); Y.setView(Math.PI, -0.04); Y.tick(0.02,true);}", [tgt['x'], tgt['z']])
    phases.append({'name': 'skill-destruction', 'fromFrame': frame_no, 'target': tgt})
    pg.keyboard.press('z'); step(5)
    pg.keyboard.press('x'); step(5)
    pg.keyboard.press('b'); step(6)
    # 飞往后山
    phases.append({'name': 'fly-to-backhill', 'fromFrame': frame_no})
    pg.evaluate("()=>{const Y=window.__yunjian; Y.lookAt(0,-300);}")
    pg.keyboard.down('Shift'); pg.keyboard.down('w'); pg.keyboard.down('Space')
    step(10)
    pg.keyboard.up('Space')
    step(34)
    pg.keyboard.up('Shift'); pg.keyboard.up('w')
    # 后山全景：放慢，绕门楼与心渊塔
    phases.append({'name': 'backhill-view', 'fromFrame': frame_no})
    pg.evaluate("()=>{const Y=window.__yunjian; Y.flight.speed=4; Y.teleport(-26,-238,22,2.86); Y.setView(2.86, 0.03); Y.tick(0.02,true);}")
    step(14)
    pg.keyboard.press('e')
    step(10)
    pg.evaluate("()=>{const Y=window.__yunjian; Y.flight.speed=3; Y.teleport(-8,-304,15,3.14); Y.setView(3.14, 0.02); Y.tick(0.02,true);}")
    step(15)
    # 结尾回到三界门前，落风提示
    pg.evaluate("()=>{const Y=window.__yunjian; Y.flight.speed=2; Y.teleport(6,-256,15,2.98); Y.setView(2.98, 0.02); Y.tick(0.02,true);}")
    step(30)
    # 补足到 180 帧（30s @ 6fps）
    if frame_no < 180:
        step(180 - frame_no)
    st = collect_state(pg)
    phases.append({'name': 'end', 'toFrame': frame_no, 'state': {'destroyed': st['destroyed'], 'skills': st['skills'], 'loreCount': st['loreCount'], 'pos': st['pos']}})
    pg.keyboard.up('Shift'); pg.keyboard.up('w'); pg.keyboard.up('s'); pg.keyboard.up('c')
    ctx.close()

    vid = OUT / 'video' / 'walkthrough-30s.mp4'
    vid.parent.mkdir(parents=True, exist_ok=True)
    subprocess.check_call([
        'ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-framerate', str(fps),
        '-i', str(fdir / 'f%04d.png'), '-r', '30', '-c:v', 'libx264', '-pix_fmt', 'yuv420p',
        '-crf', '24', '-movflags', '+faststart', str(vid)
    ])
    dur = float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=nw=1:nk=1', str(vid)]).decode().strip())
    meta = {
        'file': str(vid.relative_to(OUT)), 'durationSec': round(dur, 2), 'frames': frame_no, 'sampleFps': fps,
        'viewport': [960, 540], 'renderer': st['renderer'], 'software': st['software'],
        'phases': phases,
        'skills': st['skills'], 'destroyed': st['destroyed'],
        'note': 'SwiftShader 无头下 rAF 合成器节流；录屏为真实渲染帧按 6fps 采样、30fps 封装，非连续真机 60fps。',
        'errors': errs,
    }
    write_json('video/walkthrough-30s.json', meta)
    print('VIDEO DONE', json.dumps({'frames': frame_no, 'duration': round(dur,2), 'destroyed': st['destroyed']['total'], 'casts': st['skills']['casts']}, ensure_ascii=False))

def main():
    os.makedirs(OUT, exist_ok=True)
    only = None
    if '--only' in sys.argv:
        only = sys.argv[sys.argv.index('--only') + 1]
    srv, base = start_server()
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch(headless=True, executable_path=CHROME, args=ARGS)
        if only in (None, 'shots'):
            stage_shots(b, base)
        if only in (None, 'perf'):
            stage_perf(b, base)
        if only in (None, 'flow1920'):
            run_desktop_flow(b, base)
        if only in (None, 'flow390'):
            run_mobile_flow(b, base)
        if only in (None, 'video'):
            stage_video(b, base)
        b.close()
    srv.shutdown()

if __name__ == '__main__':
    main()
