#!/usr/bin/env python3
"""R-22 v2 · B3 录屏：Playwright Firefox 1280×720 实机录制，ffmpeg 裁掉加载段后转 mp4。
软件渲染帧率低，游戏逻辑辅以调试 tick 确定性推进（动作与命中判定与实机一致）。"""
import glob, json, os, shutil, subprocess, time
from playwright.sync_api import sync_playwright

BASE = 'http://127.0.0.1:8788'
OUT = '/workspace/repo/docs/review/r22v2/B3/video'
TMP = '/tmp/r22v2_rec'
os.makedirs(OUT, exist_ok=True)
if os.path.exists(TMP):
    shutil.rmtree(TMP)
os.makedirs(TMP, exist_ok=True)

def wait_cond(pg, expr, timeout=120):
    t0 = time.time()
    while time.time() - t0 < timeout:
        try:
            if pg.evaluate(expr):
                return True
        except Exception:
            pass
        time.sleep(0.3)
    return False

def encode(webm, out, start, dur=None, speed=None):
    cmd = ['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-ss', f'{start:.2f}', '-i', webm]
    if dur:
        cmd += ['-t', f'{dur:.2f}']
    vf = ['format=yuv420p']
    if speed:
        vf.insert(0, f'setpts={speed}*PTS')
    cmd += ['-vf', ','.join(vf), '-r', '30', '-c:v', 'libx264', '-preset', 'medium', '-crf', '21',
            '-movflags', '+faststart', out]
    subprocess.run(cmd, check=True)
    d = subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
                                 '-of', 'default=nw=1:nk=1', out]).decode().strip()
    print('encoded', out, 'duration', d, 'bytes', os.path.getsize(out), flush=True)

with sync_playwright() as p:
    b = p.firefox.launch(headless=True)
    # ---------------- BACKHILL ----------------
    ctx = b.new_context(viewport={'width': 1280, 'height': 720},
                        record_video_dir=TMP, record_video_size={'width': 1280, 'height': 720})
    pg = ctx.new_page()
    t_start = time.time()
    pg.goto(f'{BASE}/backhill.html', wait_until='load')
    ok = wait_cond(pg, 'window.__backhill && window.__backhill.ready === true', 120)
    print('bh ready', ok, flush=True)
    t_ready = time.time() - t_start + 1.5  # 等加载层淡出
    time.sleep(2.0)

    def npt(sec):
        pg.evaluate(f'window.__backhill.npcTick(1/30, {max(1, round(sec * 30))})')
    def tpt(sec):
        return json.loads(pg.evaluate(f'window.__backhill.trialTick(1/30, {max(1, round(sec * 30))})'))
    def play_anim(n, fn, sec, settle=0.18):
        for _ in range(n):
            fn(sec); time.sleep(settle)

    pg.evaluate('window.__backhill.teleport(-1.1, 23.6, 0)')
    pg.evaluate('window.__backhill.look(0, 0.12, 0.86)')
    time.sleep(0.8)
    play_anim(6, npt, 0.33)
    pg.keyboard.down('w')
    for _ in range(18):
        time.sleep(0.15)
    pg.keyboard.down('Shift')
    for _ in range(10):
        time.sleep(0.15)
    pg.keyboard.up('Shift'); pg.keyboard.up('w')

    npcs = pg.evaluate('window.__backhill.npcs()')
    for i, n in enumerate(npcs):
        pg.evaluate(f'window.__backhill.teleport({n["x"]}, {n["z"] + 2.5}, 0)')
        pg.evaluate('window.__backhill.look(0, 0.10, 0.74)')
        time.sleep(0.7)
        play_anim(4, npt, 0.30)
        pg.evaluate(f'window.__backhill.playNpcAction({i}, "salute")')
        play_anim(6, npt, 0.30)
    pg.evaluate('window.__backhill.teleport(-4.0, 23.1, 0)')
    pg.evaluate('window.__backhill.look(0, 0.10, 0.72)')
    time.sleep(0.7)
    play_anim(4, npt, 0.30)
    pg.evaluate('window.__backhill.playGateAction("salute")')
    play_anim(5, npt, 0.30)
    pg.evaluate('window.__backhill.playGateAction("guide")')
    play_anim(4, npt, 0.30)

    pg.evaluate('window.__backhill.teleport(0, 16, 0)')
    pg.evaluate('window.__backhill.look(0, 0.10, 0.74)')
    time.sleep(0.7)
    pg.evaluate('window.__backhill.startWithPact("nope")')
    time.sleep(0.4)
    pg.evaluate('window.__backhill.groupEnemies(1.7)')
    pg.evaluate('window.__backhill.cast("J")')
    play_anim(8, tpt, 0.06, 0.20)
    pg.evaluate('window.__backhill.groupEnemies(1.7)')
    pg.evaluate('window.__backhill.cast("J")')
    play_anim(8, tpt, 0.06, 0.20)
    pg.evaluate('window.__backhill.cast("J")')
    play_anim(8, tpt, 0.06, 0.20)
    pg.evaluate('window.__backhill.groupEnemies(1.7)')
    pg.evaluate('window.__backhill.cast("SPACE")')
    play_anim(6, tpt, 0.05, 0.20)
    pg.evaluate('window.__backhill.groupEnemies(1.55)')
    for i in range(16):
        r = tpt(0.1)
        time.sleep(0.22)
        if r['hitsTaken'] > 0 and i > 5:
            break
    play_anim(4, tpt, 0.08, 0.22)
    t_end = time.time() - t_start
    ctx.close()
    webm = glob.glob(TMP + '/*.webm')[0]
    dur = max(30.0, min(60.0, t_end - t_ready))
    encode(webm, f'{OUT}/backhill-walk-npc-trial-1280x720.mp4', t_ready, dur)
    os.rename(webm, '/tmp/bh_rec.webm')

    # ---------------- ABYSS ----------------
    ctx = b.new_context(viewport={'width': 1280, 'height': 720},
                        record_video_dir=TMP, record_video_size={'width': 1280, 'height': 720})
    pg = ctx.new_page()
    t_start = time.time()
    pg.goto(f'{BASE}/abyss.html', wait_until='load')
    ok = wait_cond(pg, "window.__abyss && window.__abyss.state === 'menu'", 60)
    pg.evaluate('window.__abyss.start()')
    ok = wait_cond(pg, 'window.__abyssHero && window.__abyssHero.ready === true', 40)
    print('abyss ready', ok, flush=True)
    t_ready = time.time() - t_start + 0.4
    time.sleep(0.4)

    def tick(sec=0.05, step=0.025):
        pg.evaluate(f'window.__abyss.tick({sec}, {step})')
    def idle_wait(max_t=3.0):
        t = 0.0
        while t < max_t:
            if pg.evaluate('window.__abyssHero.act === null'):
                return
            tick(0.06, 0.03); t += 0.06
    def press(key):
        pg.keyboard.press(key); time.sleep(0.10)
    def play(fn, n, dt, settle=0.18):
        for _ in range(n):
            fn(dt); time.sleep(settle)

    play(tick, 8, 0.06)
    pg.keyboard.down('w')
    for _ in range(18):
        tick(0.08, 0.03); time.sleep(0.14)
    pg.keyboard.up('w')

    pg.evaluate('window.__abyss.enemyList().forEach((e,i)=>{ e.pos.x = -2.0 + i*1.4; e.pos.z = window.__abyssHero.pos.z - 2.3; })')
    tick(0.05); time.sleep(0.1)
    press('j'); play(tick, 10, 0.04)
    press('j')
    for _ in range(8):
        tick(0.03); time.sleep(0.12)
    press('j'); play(tick, 12, 0.04)
    idle_wait(2.5)
    pg.evaluate('window.__abyss.enemyList().forEach((e,i)=>{ e.pos.x = -2.0 + i*1.4; e.pos.z = window.__abyssHero.pos.z - 2.2; })')
    press('k'); play(tick, 14, 0.05)
    idle_wait(2.5)
    pg.evaluate('window.__abyss.enemyList().forEach((e,i)=>{ e.pos.x = -2.0 + i*1.4; e.pos.z = window.__abyssHero.pos.z - 2.4; }); window.__abyssHero.energy = 100; window.__abyssHero.stamina = 100')
    press('q'); play(tick, 8, 0.05)
    idle_wait(2.0)
    pg.evaluate('window.__abyssHero.energy = 100; window.__abyssHero.stamina = 100')
    press('e'); play(tick, 12, 0.05)
    idle_wait(2.5)
    pg.evaluate('window.__abyssHero.stamina = 100')
    press(' '); play(tick, 8, 0.04)
    idle_wait(2.0)
    pg.evaluate('window.__abyssHero.iframes = 0')
    pg.evaluate('''(() => { const h = window.__abyssHero; const v = h.pos.clone(); v.z += 1; return h.takeDamage(26, v); })()''')
    play(tick, 6, 0.04)
    pg.evaluate('window.__abyss.enemyList().forEach((e,i)=>{ e.pos.x = -1.6 + i*1.3; e.pos.z = window.__abyssHero.pos.z - 1.9; })')
    for k in range(32):
        if k % 10 == 0:
            press('j')
        tick(0.08, 0.03); time.sleep(0.14)
    t_end = time.time() - t_start
    ctx.close()
    webms = sorted(glob.glob(TMP + '/*.webm'))
    webm = webms[0]
    dur = max(30.0, min(60.0, t_end - t_ready))
    encode(webm, f'{OUT}/abyss-walk-combo-cast-dodge-1280x720.mp4', t_ready, dur)
    b.close()
    print('VIDEO DONE')
