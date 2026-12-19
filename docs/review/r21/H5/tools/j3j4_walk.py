#!/usr/bin/env python3
"""R-21 H5 · J3/J4 合入复走（1920×1080 + 390×844）
标题 → 云游 → 风回原 → 三锚点（山门云阶 / 剑冢万剑 / 后山三界门）
→ 打碎树 / 石 / 木桩 / 残剑各一次 → 五技能各放一次 → 落风 → 落地 CG → 山门全景。

用法：
  python3 docs/review/r21/H5/tools/j3j4_walk.py --vp both --mode both
输出：
  docs/review/r21/H5/j3j4/j3j4-walk.json
  docs/review/r21/H5/j3j4/videos/j3j4-walk-<vp>.mp4（正常速度，剪掉等待）
  docs/review/r21/H5/j3j4/shots/<vp>/*.png
"""
import argparse, json, shutil, socketserver, subprocess, tempfile, threading, time, http.server
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[5]
DIST = ROOT / 'dist'
OUT = ROOT / 'docs/review/r21/H5/j3j4'
SHOTS = OUT / 'shots'
VID = OUT / 'videos'
CHROME = '/opt/google/chrome/chrome'

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
        '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
        '.json': 'application/json', '.woff2': 'font/woff2', '.webp': 'image/webp',
        '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg',
        '.mp4': 'video/mp4', '.ogg': 'audio/ogg', '.glb': 'model/gltf-binary'}
    def __init__(self, *a, **kw): super().__init__(*a, directory=str(DIST), **kw)
    def log_message(self, *a): pass

def start_server():
    srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), QuietHandler)
    srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f'http://127.0.0.1:{srv.server_address[1]}'

INIT = r"""
try {
  localStorage.setItem('lingxu.legal.health.v1', '1');
  localStorage.setItem('lingxu.hint.yujian.v1', '1');
  if (location.pathname.includes('petal3d')) {
    const origHas = URLSearchParams.prototype.has;
    URLSearchParams.prototype.has = function (k) { return k === 'debug' ? true : origHas.call(this, k); };
  }
} catch (e) {}
"""

def probe_dur(p):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
                                          '-of', 'default=nw=1:nk=1', str(p)]).decode().strip())

def info_of(p):
    raw = subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries',
        'stream=width,height,avg_frame_rate:format=duration', '-of', 'json', str(p)]).decode()
    d = json.loads(raw)
    st = (d.get('streams') or [{}])[0]
    return {'duration': round(float(d['format']['duration']), 2), 'width': st.get('width'), 'height': st.get('height'),
            'fps': st.get('avg_frame_rate')}

def now():
    return time.perf_counter()

def touch_or_click(page, sel, mobile):
    if mobile:
        box = page.locator(sel).first.bounding_box(timeout=15000)
        if not box:
            raise RuntimeError(f'no bbox for {sel}')
        page.touchscreen.tap(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2)
    else:
        page.locator(sel).first.click(timeout=15000)

def freezelock(page):
    page.evaluate("() => { if (window.__petal) window.__petal.freeze(true); }")

def active_play(page, ms):
    """在页内定时解冻 ms 毫秒后再冻结；返回页面冻结完成的 promise。"""
    page.evaluate("""(ms) => new Promise((resolve) => {
      const p = window.__petal;
      p.freeze(false);
      setTimeout(() => { p.freeze(true); resolve(true); }, ms);
    })""", int(ms))

def get_state(page):
    return page.evaluate("() => window.__petal.state()")

def teleport(page, view):
    page.evaluate("""(v) => {
      const p = window.__petal;
      p.teleport(v.x, v.z, v.alt, v.yaw);
      const f = p.debug.flight;
      f.pitch = 0; f.roll = 0; f.speed = 0.1; f.vel.set(0, 0, 0); f.agl = v.alt;
      if (Number.isFinite(v.cam)) p.setCam(v.cam);
      p.tick(0.02, true);
    }""", view)

def anchor_view_for(tag, key):
    # 相机朝向锚点主体；竖屏 purposely 拉远，避免只看到局部。
    mobile = tag == '390x844'
    if key == 'cloudstair':
        x, z, alt = (-140, 1060, 85)
        tx, tz = -150, 597
    elif key == 'swordtomb':
        if mobile:
            x, z, alt = (560, -140, 42)
        else:
            x, z, alt = (500, -130, 45)
        tx, tz = 640, -260
    else:
        x, z, alt = (-694, -568, 36 if mobile else 30)
        tx, tz = -560, -700
    import math
    yaw = math.atan2(tx - x, tz - z)
    if key == 'swordtomb':
        yaw -= 0.20 if mobile else 0.25  # 巨剑略偏出画面中心，避免被角色完全挡住
    if key == 'threegate':
        yaw -= 0.20  # 三界门偏左，避免被角色挡在正中
    return {'x': x, 'z': z, 'alt': alt, 'yaw': yaw}

def pick_objects(page):
    return page.evaluate("""() => window.__petal.destruction.objects.filter(o => o.alive).map(o => ({
      id: o.id, type: o.type, x: o.x, y: o.y, z: o.z, h: o.height, r: o.radius
    }))""")

def pick_target(objs, typ, ax, az):
    import math
    cands = [o for o in objs if o['type'] == typ]
    cands.sort(key=lambda o: math.hypot(o['x'] - ax, o['z'] - az))
    return cands[0] if cands else None

def target_view(page, o, ax, az):
    import math
    dx, dz = o['x'] - ax, o['z'] - az
    n = math.hypot(dx, dz)
    if n < 1:
        dx, dz, n = 0.0, 1.0, 1.0
    # 站到目标外侧（锚点在目标背后），面向目标
    px = o['x'] + dx / n * 10.0
    pz = o['z'] + dz / n * 10.0
    gy = page.evaluate("(a) => window.__petal.surface(a[0], a[1])", [px, pz])
    ty = o['y'] + min(4.0, max(1.7, o['h'] * 0.5))
    alt = max(1.75, ty - gy)
    yaw = math.atan2(o['x'] - px, o['z'] - pz)
    return {'x': px, 'z': pz, 'alt': alt, 'yaw': yaw, 'ty': ty}

def pick_cluster(page, objs, near=(-140, 640)):
    """在云阶附近选一个可破坏物最密的点，供五技能施放。"""
    import math
    pool = [o for o in objs if math.hypot(o['x'] - near[0], o['z'] - near[1]) < 220]
    if not pool:
        pool = objs
    best = None
    for o in pool:
        cnt = sum(1 for q in pool if math.hypot(q['x'] - o['x'], q['z'] - o['z']) < 30)
        score = (cnt, -math.hypot(o['x'] - near[0], o['z'] - near[1]))
        if best is None or score > best[0]:
            best = (score, o)
    c = best[1]
    # 从南侧看过去，面向密集点
    px, pz = c['x'] + 22.0, c['z'] + 22.0
    gy = page.evaluate("(a) => window.__petal.surface(a[0], a[1])", [px, pz])
    alt = max(6.0, c['y'] + 6.0 - gy)
    yaw = math.atan2(c['x'] - px, c['z'] - pz)
    return {'x': px, 'z': pz, 'alt': alt, 'yaw': yaw, 'center': {'x': c['x'], 'z': c['z']}}

def run_record(browser, base, w, h, mobile, tag, out):
    tmp = tempfile.mkdtemp(prefix=f'lx-j3j4-rec-{tag}-')
    kw = dict(viewport={'width': w, 'height': h}, device_scale_factor=1, service_workers='block',
              record_video_dir=tmp, record_video_size={'width': w, 'height': h})
    if mobile:
        kw.update(is_mobile=True, has_touch=True)
    ctx = browser.new_context(**kw)
    ctx.add_init_script(INIT)
    page = ctx.new_page()
    errs, cerrs, herrs = [], [], []
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.on('console', lambda m: cerrs.append(m.text) if m.type == 'error' else None)
    page.on('response', lambda r: herrs.append(f'{r.status} {r.url}') if r.status >= 400 else None)
    t_pc = now()
    res = {'viewport': tag, 'mode': 'record', 'steps': {}, 'segments': [], 'errors': errs,
           'consoleErrors': cerrs, 'httpErrors': herrs}

    def mark(k, t):
        res['steps'][k] = round(t - t_pc, 2)

    def seg(name, start):
        end = now()
        res['segments'].append({'name': name, 'start': round(start - t_pc, 2), 'end': round(end - t_pc, 2)})
        mark(name, end)
        return end

    try:
        t_nav = now()
        page.goto(base + '/', wait_until='load')
        page.wait_for_selector('#menu-yujian', timeout=25000)
        page.evaluate('document.fonts.ready')
        page.wait_for_timeout(450)
        t_title_ready = now()
        mark('titleReady', t_title_ready)
        res['titleUrl'] = page.url
        page.wait_for_timeout(1500)  # 标题页停留 1.5s，录屏里可清楚看到标题与「云游」入口

        # 标题 → 云游（真实点击/触控）
        touch_or_click(page, '#menu-yujian', mobile)
        page.wait_for_url('**/petal3d.html?from=index*', timeout=30000)
        res['entryUrl'] = page.url
        page.wait_for_function('window.__petalReady === true', timeout=180000)
        page.wait_for_timeout(600)
        mark('petalReady', now())
        res['petalReadyAt'] = page.evaluate('window.__petalReadyAt')
        t_title_seg = t_title_ready - 0.2
        t_pre_start = now()
        res['segments'].append({'name': 'title-to-petal', 'start': round(t_title_seg - t_pc, 2),
                                'end': round(t_pre_start - t_pc, 2)})

        # 启动页：固定住模拟，点「御风一趟」，再正常速度放 1.5s 开场飞行
        freezelock(page)
        touch_or_click(page, '#btn-start', mobile)
        res['modeAfterStart'] = page.evaluate("() => window.__petal.state().mode")
        t = now()
        active_play(page, 1500)
        seg('start-flight', t)
        res['openingState'] = get_state(page)

        # 三锚点各看 2s
        res['anchors'] = {}
        for key in ['cloudstair', 'swordtomb', 'threegate']:
            v = anchor_view_for(tag, key)
            teleport(page, v)
            st0 = get_state(page)
            t = now()
            active_play(page, 1700)
            seg(f'anchor-{key}', t)
            res['anchors'][key] = {
                'view': {k: round(v[k], 3) for k in ('x', 'z', 'alt', 'yaw')},
                'state': {k: st0.get('anchors', {}).get(k) for k in ('hum', 'atmoStrength', 'gateTint')},
                'agls': round(st0.get('agl', 0), 2),
            }

        # 四类破坏：各选一个存活目标，站位后真实炮击
        objs = pick_objects(page)
        res['destruction'] = {'before': get_state(page)['destruction'], 'targets': {}}
        # 目标选取：树/石/木桩取靠近云阶的，残剑取靠近剑冢的
        anchors = [('tree', -140, 640), ('rock', -140, 640), ('post', -140, 640), ('sword', 640, -260)]
        for typ, ax, az in anchors:
            o = pick_target(objs, typ, ax, az)
            if not o:
                raise RuntimeError(f'no live object for {typ}')
            tv = target_view(page, o, ax, az)
            # 炮击冷却按游戏时钟计时；冻结期要手动推进掉上一次冷却，否则下一次 fireCannon 会被吞。
            cd = get_state(page)['cannonCd']
            if cd > 0:
                page.evaluate("(s) => window.__petal.tick(s, false)", cd + 0.05)
            teleport(page, tv)
            page.evaluate("() => { const p=window.__petal; p.debug.flight.speed=0.1; p.debug.flight.vel.set(0,0,0); }")
            if mobile:
                touch_or_click(page, '[data-touch="cannon"]', mobile)
            else:
                page.keyboard.press('f')
            cd_after = get_state(page)['cannonCd']
            t = now()
            active_play(page, 900)
            seg(f'destroy-{typ}', t)
            alive = page.evaluate("(id) => { const o=window.__petal.destruction.objects.find(x=>x.id===id); return o ? o.alive : null; }", o['id'])
            st = get_state(page)
            res['destruction']['targets'][typ] = {
                'id': o['id'], 'cannonCdAfterFire': cd_after, 'aliveAfter': alive,
                'destroyed': st['destruction']['destroyed'], 'alive': st['destruction']['alive']
            }
            # 若因软件渲染帧数不足未结算，先推进 0.45s 物理；仍存活则重试一次。
            if alive:
                page.evaluate("() => window.__petal.tick(0.45, false)")
                alive = page.evaluate("(id) => { const o=window.__petal.destruction.objects.find(x=>x.id===id); return o ? o.alive : null; }", o['id'])
                res['destruction']['targets'][typ]['aliveAfterSettle'] = alive
            if alive:
                cd = get_state(page)['cannonCd']
                if cd > 0:
                    page.evaluate("(s) => window.__petal.tick(s, false)", cd + 0.05)
                teleport(page, tv)
                page.evaluate("() => { const p=window.__petal; p.debug.flight.speed=0.1; p.debug.flight.vel.set(0,0,0); }")
                if mobile:
                    touch_or_click(page, '[data-touch="cannon"]', mobile)
                else:
                    page.keyboard.press('f')
                t = now()
                active_play(page, 900)
                seg(f'destroy-{typ}-retry', t)
                page.evaluate("() => window.__petal.tick(0.45, false)")
                alive = page.evaluate("(id) => { const o=window.__petal.destruction.objects.find(x=>x.id===id); return o ? o.alive : null; }", o['id'])
                res['destruction']['targets'][typ]['aliveAfterRetry'] = alive
                res['destruction']['targets'][typ]['destroyedRetry'] = get_state(page)['destruction']['destroyed']
        res['destruction']['after'] = get_state(page)['destruction']

        # 五技能各放一次（真实键盘 / 触屏按钮）
        pre_skill_state = get_state(page)
        res['elapsedBeforeSkills'] = pre_skill_state.get('elapsed')
        if (pre_skill_state.get('elapsed') or 0) > 45:
            # 本地 SwiftShader 下跑步墙钟被拉长，90 息计时器会在技能中段自动落风；
            # 这里用 debug.start(false) 重开一趟，保证五技能与落风-CG 在标准一趟内取全。
            res['debugRestartBeforeSkills'] = {
                'elapsedBefore': pre_skill_state.get('elapsed'),
                'reason': 'local SwiftShader wall time put standard 90s run timer at risk before skills (elapsed > 45s safety threshold)'
            }
            page.evaluate("() => window.__petal.start(false)")
            res['modeAfterRestart'] = get_state(page).get('mode')
        objs = pick_objects(page)
        cl = pick_cluster(page, objs)
        res['skills'] = {'cluster': {k: round(v, 2) if isinstance(v, float) else v for k, v in cl.items() if k != 'center'}}
        teleport(page, {**cl, 'cam': 0})
        skill_defs = [('nine', 'z', 780), ('slash', 'x', 620), ('orbit', 'v', 1050), ('seal', 'b', 980), ('rain', 'n', 1400)]
        for sid, key, ms in skill_defs:
            before_casts = get_state(page)['skills']['casts']
            if mobile:
                touch_or_click(page, f'button.skill-btn[data-skill="{sid}"]', mobile)
            else:
                page.keyboard.press(key)
            after_casts = get_state(page)['skills']['casts']
            if after_casts <= before_casts:
                # 键盘事件偶发丢失时，用真实按钮点击补齐（仍是玩家可点的界面）
                touch_or_click(page, f'button.skill-btn[data-skill="{sid}"]', mobile)
                after_casts = get_state(page)['skills']['casts']
            t = now()
            active_play(page, ms)
            seg(f'skill-{sid}', t)
            st = get_state(page)
            res['skills'][sid] = {'casts': st['skills']['casts'], 'last': st['skills']['last'],
                                  'hits': st['skills']['hits'], 'cd': st['skills']['cds'].get(sid),
                                  'destruction': st['destruction']}
            # 技能期间角色会前移；每放完一个稍微拉回集群前
            if sid != 'rain':
                teleport(page, {**cl, 'cam': 0})

        # 落风（桌面 Q；390 走暂停页「落风结算」）
        if mobile:
            touch_or_click(page, '[data-touch="pause"]', mobile)
            page.wait_for_timeout(120)
            touch_or_click(page, '#btn-pause-finish', mobile)
        else:
            page.keyboard.press('q')
        t = now()
        active_play(page, 950)
        seg('end-screen', t)
        st = get_state(page)
        res['end'] = {
            'mode': st['mode'],
            'endVisible': page.evaluate("() => !document.getElementById('scr-end').classList.contains('hidden')"),
            'take': page.evaluate("() => document.getElementById('end-take')?.innerText || ''"),
            'home': page.evaluate("() => document.getElementById('btn-home')?.innerText || ''"),
            'reward': page.evaluate("() => { try { return JSON.parse(localStorage.getItem('lingxu.petal.reward.v1') || 'null'); } catch { return null; } }"),
            'yujianKey': page.evaluate("() => localStorage.getItem('lingxu.yujian.v1')"),
        }

        # 落地 CG：点「归 · 山门」后按游戏时钟 3.6s 正常速度逐帧渲染（软件渲染单帧过慢，
        # 这里不做加速；24 帧 × 0.15s = 3.6s，合成后按 1× 播放）。
        touch_or_click(page, '#btn-home', mobile)
        cg_state = get_state(page)
        res['cgStart'] = cg_state.get('cg')
        cg_dir = Path(tempfile.mkdtemp(prefix=f'lx-j3j4-cg-{tag}-'))
        cg_frames = 24
        cg_step = 0.15
        page.evaluate("() => window.__petal.tick(0.001, true)")
        for i in range(cg_frames):
            page.screenshot(path=str(cg_dir / f'frame_{i:03d}.png'), timeout=180000)
            if i < cg_frames - 1:
                page.evaluate("(s) => window.__petal.tick(s, true)", cg_step)
        cg_mid = get_state(page).get('cg')
        res['cgMid'] = cg_mid
        cg_clip = VID / f'j3j4-cg-{tag}.mp4'
        subprocess.run([
            'ffmpeg', '-y', '-loglevel', 'error', '-framerate', f'{1.0 / cg_step:.6f}',
            '-i', str(cg_dir / 'frame_%03d.png'), '-vf', 'fps=25,format=yuv420p',
            '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-r', '25', '-an', str(cg_clip)
        ], check=True)
        res['cgClip'] = str(cg_clip.relative_to(ROOT))
        res['cgClipInfo'] = info_of(cg_clip)
        shutil.rmtree(cg_dir, ignore_errors=True)
        try:
            page.evaluate("() => window.__petal.tick(0.4, true)")
        except Exception:
            pass
        page.wait_for_url('**/panorama.html?pano=gate&nointro=1*', timeout=45000)
        t_cg_end = now()
        res['panoramaUrl'] = page.url

        page.wait_for_load_state('load', timeout=45000)
        page.wait_for_function("!!window.__pano", timeout=60000)
        page.wait_for_selector('#stage canvas', timeout=60000)
        page.wait_for_timeout(1600)
        t_pano_ready = now()
        mark('panoramaReady', t_pano_ready)
        res['panorama'] = page.evaluate("""() => ({
          title: document.title,
          introHidden: (() => { const e=document.getElementById('intro'); return !e || getComputedStyle(e).display==='none'; })(),
          hasCanvas: !!document.querySelector('#stage canvas'),
          pano: window.__pano ? 'ready' : 'none',
        })""")
        page.wait_for_timeout(2200)
        # 全景停留段（1× 原速，保留从就绪到录制结束的真实时长）
        res['segments'].append({'name': 'panorama-hold', 'start': round(t_pano_ready - t_pc, 2),
                                'end': round(now() - t_pc, 2)})

        video_src = page.video.path()
        t_close0 = now()
        ctx.close()
        t_close1 = now()
        raw = VID / f'j3j4-walk-{tag}.raw.webm'
        shutil.move(video_src, raw)
        info = info_of(raw)
        res['rawVideo'] = {'path': str(raw.relative_to(ROOT)), **info, 'wallStart': round(t_nav - t_pc, 2),
                           'wallClose': round(t_close1 - t_pc, 2)}
        # 保留 raw 的时长信息；按段剪掉等待（不加速）
        mp4 = VID / f'j3j4-walk-{tag}.mp4'
        res['video'] = str(mp4.relative_to(ROOT))
        res['videoTrimmed'] = False
    except Exception as e:
        res['error'] = f'{type(e).__name__}: {e}'
        try:
            (SHOTS / tag).mkdir(parents=True, exist_ok=True)
            page.screenshot(path=str(SHOTS / tag / 'record-ERROR.png'), timeout=60000)
        except Exception:
            pass
        try:
            vid = page.video.path()
            ctx.close()
            shutil.copy(vid, VID / f'j3j4-walk-{tag}-ERROR.webm')
        except Exception:
            try: ctx.close()
            except Exception: pass
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    return res


def run_shots(browser, base, w, h, mobile, tag):
    shots = SHOTS / tag
    shots.mkdir(parents=True, exist_ok=True)
    kw = dict(viewport={'width': w, 'height': h}, device_scale_factor=1, service_workers='block')
    if mobile:
        kw.update(is_mobile=True, has_touch=True)
    ctx = browser.new_context(**kw)
    ctx.add_init_script(INIT)
    page = ctx.new_page()
    errs, cerrs, herrs = [], [], []
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.on('console', lambda m: cerrs.append(m.text) if m.type == 'error' else None)
    page.on('response', lambda r: herrs.append(f'{r.status} {r.url}') if r.status >= 400 else None)
    res = {'viewport': tag, 'mode': 'shots', 'shots': [], 'errors': errs, 'consoleErrors': cerrs, 'httpErrors': herrs}
    def snap(name):
        page.screenshot(path=str(shots / f'{name}.png'), timeout=180000)
        res['shots'].append(name)

    try:
        page.goto(base + '/', wait_until='load')
        page.wait_for_selector('#menu-yujian', timeout=25000)
        page.evaluate('document.fonts.ready')
        page.wait_for_timeout(350)
        snap('01-title')
        touch_or_click(page, '#menu-yujian', mobile)
        page.wait_for_url('**/petal3d.html?from=index*', timeout=30000)
        page.wait_for_function('window.__petalReady === true', timeout=180000)
        page.wait_for_timeout(500)
        snap('02-petal3d-start')
        freezelock(page)
        touch_or_click(page, '#btn-start', mobile)
        # 让开场提示（4.2s 真实定时器）先走完，避免盖在锚点截图上
        page.evaluate("() => window.__petal.tick(4.6, false)")
        page.wait_for_timeout(4300)
        # 三锚点
        for i, key in enumerate(['cloudstair', 'swordtomb', 'threegate']):
            teleport(page, anchor_view_for(tag, key))
            snap(f'0{3+i}-anchor-{key}')
        # 四类破坏（用 debug 触发炮击 → 推进到碎片可见）
        objs = pick_objects(page)
        res['destruction'] = {}
        for i, (typ, ax, az) in enumerate([('tree', -140, 640), ('rock', -140, 640), ('post', -140, 640), ('sword', 640, -260)]):
            o = pick_target(objs, typ, ax, az)
            tv = target_view(page, o, ax, az)
            cd = get_state(page).get('cannonCd', 0)
            if cd and cd > 0:
                page.evaluate("(s) => window.__petal.tick(s, false)", cd + 0.05)
            teleport(page, tv)
            page.evaluate("() => { const p=window.__petal; p.debug.flight.speed=0.1; p.debug.flight.vel.set(0,0,0); }")
            page.keyboard.press('f')
            page.evaluate("() => window.__petal.tick(0.36, true)")
            alive = page.evaluate("(id) => { const o=window.__petal.destruction.objects.find(x=>x.id===id); return o ? o.alive : null; }", o['id'])
            if alive:
                page.evaluate("() => window.__petal.tick(0.4, true)")
                alive = page.evaluate("(id) => { const o=window.__petal.destruction.objects.find(x=>x.id===id); return o ? o.alive : null; }", o['id'])
            st = get_state(page)
            res['destruction'][typ] = {'id': o['id'], 'aliveAfter': alive, 'destroyed': st['destruction']['destroyed']}
            snap(f'0{6+i}-destroy-{typ}')
            if alive:
                # 再补一炮
                cd = get_state(page).get('cannonCd', 0)
                if cd and cd > 0:
                    page.evaluate("(s) => window.__petal.tick(s, false)", cd + 0.05)
                page.keyboard.press('f')
                page.evaluate("() => window.__petal.tick(0.36, true)")
                res['destruction'][typ]['aliveAfterRetry'] = page.evaluate(
                    "(id) => { const o=window.__petal.destruction.objects.find(x=>x.id===id); return o ? o.alive : null; }", o['id'])
                snap(f'0{6+i}-destroy-{typ}-retry')
        # 五技能
        objs = pick_objects(page)
        cl = pick_cluster(page, objs)
        res['skills'] = {}
        for i, (sid, ms) in enumerate([('nine', 0.34), ('slash', 0.22), ('orbit', 0.5), ('seal', 0.42), ('rain', 0.95)]):
            teleport(page, {**cl, 'cam': 0})
            page.evaluate("(sid) => { const p=window.__petal; p.skills.reset(); p.skill(sid); p.tick(%s, true); }" % ms, sid)
            st = get_state(page)
            res['skills'][sid] = {'casts': st['skills']['casts'], 'hits': st['skills']['hits'],
                                  'active': st['skills']['active'], 'destruction': st['destruction']}
            snap(f'{10+i}-skill-{sid}')
        # 结算页
        teleport(page, {**cl, 'cam': 0})
        page.evaluate("() => { const p=window.__petal; p.skills.reset(); p.finish(); p.tick(0.12, true); }")
        snap('15-end')
        # 落地 CG 三帧
        page.evaluate("() => { const p=window.__petal; p.playCG(); p.tick(0.8, true); }")
        res['cg'] = [get_state(page).get('cg')]
        snap('16-cg-1')
        page.evaluate("() => window.__petal.tick(1.15, true)")
        res['cg'].append(get_state(page).get('cg'))
        snap('17-cg-2')
        page.evaluate("() => window.__petal.tick(1.05, true)")
        res['cg'].append(get_state(page).get('cg'))
        snap('18-cg-3')
        # 推进 CG 结束 → 自动跳山门全景
        try:
            page.evaluate("() => window.__petal.tick(0.7, true)")
        except Exception:
            pass
        page.wait_for_url('**/panorama.html?pano=gate&nointro=1*', timeout=45000)
        page.wait_for_load_state('load', timeout=45000)
        page.wait_for_function("!!window.__pano", timeout=60000)
        page.wait_for_selector('#stage canvas', timeout=60000)
        page.wait_for_timeout(1200)
        res['panoramaUrl'] = page.url
        snap('19-panorama-gate')
    except Exception as e:
        res['error'] = f'{type(e).__name__}: {e}'
        try:
            page.screenshot(path=str(shots / 'shots-ERROR.png'), timeout=60000)
        except Exception:
            pass
    finally:
        try: ctx.close()
        except Exception: pass
    return res


def _make_clip(raw, out, a, b, wall_clock, cap):
    """单段剪辑：wall_clock 原速保留；3D 段保留真实运动帧，仅把长静态 wait 截到 cap 秒。"""
    base = f"trim=start={a:.3f}:end={b:.3f},setpts=PTS-STARTPTS"
    if wall_clock:
        vf = base + ',fps=25'
    else:
        vf = (base + ",mpdecimate,setpts='if(eq(N,0),0,"
              f"PREV_OUTPTS+min(PTS-PREV_INPTS,{cap}/TB))',fps=25")
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(raw), '-vf', vf,
                    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23',
                    '-pix_fmt', 'yuv420p', '-an', '-r', '25', str(out)], check=True)
    return probe_dur(out)


def _make_clips(raw, segments, tmp, prefix, offset_guess, pad, wall_names, cap):
    dur = probe_dur(raw)
    clips, durations = [], {}
    last_b = 0.0
    for i, s in enumerate(sorted(segments, key=lambda x: x['start'])):
        a = max(0.0, s['start'] - offset_guess - pad)
        b = min(dur, s['end'] - offset_guess + pad)
        if a < last_b:
            a = last_b
        if b - a <= 0.25:
            continue
        out = tmp / f'{prefix}_{len(clips)}.mp4'
        durations[s['name']] = round(_make_clip(raw, out, a, b, s['name'] in wall_names, cap), 2)
        clips.append(out)
        last_b = b
    return clips, durations


def build_final_video(raw, final_mp4, segments, cg_clip, offset_guess=0.0, pad=0.35, cap=0.8):
    """标题→结算（1× 运动速度，仅截掉软件渲染长等待）+ 落地 CG（3.6s 游戏时钟）+ 山门全景。"""
    tmp = Path(tempfile.mkdtemp(prefix='lx-j3j4-edit-'))
    try:
        pre = [s for s in segments if s['name'] != 'panorama-hold']
        pano = [s for s in segments if s['name'] == 'panorama-hold']
        wall_names = {'title-to-petal', 'panorama-hold'}
        pre_clips, pre_durs = _make_clips(raw, pre, tmp, 'pre', offset_guess, pad, wall_names, cap)
        pano_clips, pano_durs = _make_clips(raw, pano, tmp, 'pano', offset_guess, pad, wall_names, cap) if pano else ([], {})
        parts = list(pre_clips)
        if cg_clip and Path(cg_clip).exists():
            parts.append(Path(cg_clip))
        parts += pano_clips
        if not parts:
            return 0.0
        if len(parts) == 1:
            shutil.copy(parts[0], final_mp4)
        else:
            cmd = ['ffmpeg', '-y', '-loglevel', 'error']
            for p in parts:
                cmd += ['-i', str(p)]
            ins = ''.join(f'[{i}:v]' for i in range(len(parts)))
            filt = f'{ins}concat=n={len(parts)}:v=1:a=0[out]'
            cmd += ['-filter_complex', filt, '-map', '[out]', '-c:v', 'libx264', '-preset', 'veryfast',
                    '-crf', '23', '-pix_fmt', 'yuv420p', '-an', '-r', '25', str(final_mp4)]
            subprocess.run(cmd, check=True)
        return {'pre': round(sum(pre_durs.values()), 2), 'pano': round(sum(pano_durs.values()), 2),
                'clipDurations': {**pre_durs, **pano_durs}, 'parts': len(parts)}
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--vp', default='both', choices=['both', '1920x1080', '390x844'])
    ap.add_argument('--mode', default='both', choices=['both', 'record', 'shots'])
    ap.add_argument('--trim', action='store_true', help='录屏按段剪掉等待（默认只生成 raw，再手工/同轮修剪）')
    args = ap.parse_args()
    OUT.mkdir(parents=True, exist_ok=True); SHOTS.mkdir(parents=True, exist_ok=True); VID.mkdir(parents=True, exist_ok=True)
    srv, base = start_server()
    print('BASE', base, flush=True)
    jpath = OUT / 'j3j4-walk.json'
    data = json.loads(jpath.read_text()) if jpath.exists() else {'viewports': {}}
    data['base'] = base
    vps = {'1920x1080': (1920, 1080, False), '390x844': (390, 844, True)}
    targets = list(vps.items()) if args.vp == 'both' else [(args.vp, vps[args.vp])]
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=CHROME,
            args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for tag, (w, h, mobile) in targets:
            slot = data['viewports'].setdefault(tag, {})
            if args.mode in ('both', 'record'):
                print('=== RECORD', tag, flush=True)
                rec = run_record(browser, base, w, h, mobile, tag, slot)
                slot['record'] = rec
                print('  rec error=', rec.get('error'), 'mjs=', rec.get('steps'), 'segments=', len(rec.get('segments', [])),
                      'video=', rec.get('rawVideo'), flush=True)
                if not rec.get('error') and rec.get('rawVideo'):
                    raw = ROOT / rec['rawVideo']['path']
                    mp4 = VID / f'j3j4-walk-{tag}.mp4'
                    # 视频起点≈page.goto；CG 段按游戏时钟单独合成，其余按段 1x 修剪
                    start_guess = rec['rawVideo'].get('wallStart', 0.0)
                    trim_info = build_final_video(raw, mp4, rec.get('segments', []),
                                                  rec.get('cgClip'), offset_guess=start_guess, pad=0.35)
                    slot['record']['videoTrimmed'] = True
                    slot['record']['trimInfo'] = trim_info
                    slot['record']['videoInfo'] = info_of(mp4)
                    slot['record']['segmentsRaw'] = rec.get('segments')
                    print('  final=', slot['record']['videoInfo'], 'trim=', trim_info, flush=True)
                jpath.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding='utf-8')
            if args.mode in ('both', 'shots'):
                print('=== SHOTS', tag, flush=True)
                sh = run_shots(browser, base, w, h, mobile, tag)
                slot['shots'] = sh
                print('  shots error=', sh.get('error'), 'count=', len(sh.get('shots', [])), flush=True)
                jpath.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding='utf-8')
        browser.close()
    srv.shutdown()
    print('WROTE', jpath, flush=True)

if __name__ == '__main__':
    main()
