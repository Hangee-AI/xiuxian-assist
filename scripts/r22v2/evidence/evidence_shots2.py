#!/usr/bin/env python3
"""补齐/重拍 B2 实机图与 B3 出招图（等过场结束、拉近镜头）。"""
import json, os, time
from playwright.sync_api import sync_playwright

BASE = 'http://127.0.0.1:8788'
B2 = '/workspace/repo/docs/review/r22v2/B2/ingame'
B3 = '/workspace/repo/docs/review/r22v2/B3/shots'

def wait_menu(pg, expr, timeout=110):
    t0 = time.time()
    while time.time() - t0 < timeout:
        try:
            if pg.evaluate(expr):
                return True
        except Exception:
            pass
        time.sleep(0.3)
    return False

with sync_playwright() as p:
    b = p.firefox.launch(headless=True)
    pg = b.new_page(viewport={'width': 1920, 'height': 1080})
    pg.goto(f'{BASE}/backhill.html', wait_until='load')
    ok = wait_menu(pg, 'window.__backhill && window.__backhill.ready === true', 110)
    print('ready', ok, flush=True)
    time.sleep(4.0)
    # 确认加载盖层已退
    pg.evaluate('window.__backhill.teleport(-1.1, 23.6, 0)')
    pg.evaluate('window.__backhill.look(0, 0.12, 0.82)')
    time.sleep(1.6)
    pg.evaluate('window.__backhill.npcTick(1/30, 10)')
    time.sleep(0.4)
    pg.screenshot(path=f'{B2}/backhill-spawn-1920.png')

    # 旧影
    pg.evaluate('window.__backhill.teleport(-4.0, 23.2, 0)')
    pg.evaluate('window.__backhill.look(0, 0.12, 0.7)')
    time.sleep(1.3)
    pg.evaluate('window.__backhill.npcTick(1/30, 16)')
    pg.evaluate('window.__backhill.playGateAction("salute")')
    pg.evaluate('window.__backhill.npcTick(1/30, 18)')
    time.sleep(0.4)
    pg.screenshot(path=f'{B2}/backhill-old-shadow-1920.png')

    npcs = pg.evaluate('window.__backhill.npcs()')
    names = {'abyss': 'tower-keeper', 'grove': 'lantern-maiden', 'court': 'ember-keeper'}
    for i, n in enumerate(npcs):
        pg.evaluate(f'window.__backhill.teleport({n["x"]}, {n["z"] + 2.5}, 0)')
        pg.evaluate('window.__backhill.look(0, 0.10, 0.68)')
        time.sleep(1.3)
        pg.evaluate('window.__backhill.npcTick(1/30, 20)')
        pg.evaluate(f'window.__backhill.playNpcAction({i}, "salute")')
        pg.evaluate('window.__backhill.npcTick(1/30, 20)')
        time.sleep(0.4)
        pg.screenshot(path=f'{B2}/backhill-{names[n["id"]]}-1920.png')

    # 390 重拍（加载层已退）
    pg.set_viewport_size({'width': 390, 'height': 844})
    time.sleep(0.8)
    pg.evaluate('window.__backhill.teleport(-1.1, 23.6, 0)')
    pg.evaluate('window.__backhill.look(0, 0.12, 0.9)')
    time.sleep(1.2)
    pg.evaluate('window.__backhill.npcTick(1/30, 10)')
    time.sleep(0.3)
    pg.screenshot(path=f'{B2}/backhill-spawn-390.png')
    pg.evaluate('window.__backhill.teleport(5.8, -8.6 + 2.5, 0)')
    pg.evaluate('window.__backhill.look(0, 0.10, 0.72)')
    time.sleep(1.2)
    pg.evaluate('window.__backhill.npcTick(1/30, 20)')
    pg.evaluate('window.__backhill.playNpcAction(0, "salute")')
    pg.evaluate('window.__backhill.npcTick(1/30, 18)')
    time.sleep(0.3)
    pg.screenshot(path=f'{B2}/backhill-tower-keeper-390.png')
    pg.close()

    # ---------------- ABYSS shots ----------------
    pg = b.new_page(viewport={'width': 1920, 'height': 1080})
    pg.goto(f'{BASE}/abyss.html', wait_until='load')
    ok = wait_menu(pg, "window.__abyss && window.__abyss.state === 'menu'", 60)
    pg.evaluate('window.__abyss.start()')
    ok = wait_menu(pg, 'window.__abyssHero && window.__abyssHero.ready === true', 40)
    time.sleep(0.4)

    def tick(sec=0.02, step=0.02):
        pg.evaluate(f'window.__abyss.tick({sec}, {step})')

    def press_tick(key, dt=0.04):
        pg.keyboard.press(key); time.sleep(0.08); tick(dt, 0.02)

    def wait_playing(max_t=6.0):
        t = 0.0
        while t < max_t:
            st = pg.evaluate('window.__abyss.state')
            if st == 'playing': return True
            tick(0.1, 0.05); t += 0.1
        return False

    tick(0.1, 0.05)
    pg.keyboard.down('w'); tick(0.9, 0.03); pg.keyboard.up('w')
    # 放 3 个敌人到面前
    pg.evaluate('window.__abyss.enemyList().forEach((e,i)=>{ e.pos.x = -2.0 + i*1.5; e.pos.z = window.__abyssHero.pos.z - 2.4; })')
    tick(0.05, 0.02)
    press_tick('j'); tick(0.16, 0.02); press_tick('j')
    for _ in range(18):
        tick(0.03, 0.02)
        if pg.evaluate('window.__abyssHero.act && window.__abyssHero.act.type === "light2"') and not pg.evaluate('window.__abyssHero.act && window.__abyssHero.act.type === "light3"'): break
    tick(0.2, 0.02); press_tick('j')
    for _ in range(20):
        tick(0.03, 0.02)
        if pg.evaluate('window.__abyssHero.act && window.__abyssHero.act.type === "light3"') or pg.evaluate('window.__abyssHero.act && window.__abyssHero.act.type === "light2"'): break
    tick(0.28, 0.02)
    pg.screenshot(path=f'{B3}/abyss-combo-1920.png')
    tick(1.2, 0.04)
    # Q 施法
    pg.evaluate('window.__abyss.enemyList().forEach((e,i)=>{ e.pos.x = -2.0 + i*1.4; e.pos.z = window.__abyssHero.pos.z - 2.4; }); window.__abyssHero.energy = 100; window.__abyssHero.stamina = 100')
    pg.keyboard.press('q'); time.sleep(0.08); tick(0.14, 0.02)
    pg.screenshot(path=f'{B3}/abyss-cast-q-1920.png')
    wait_playing(2.0); tick(1.0, 0.04)
    # E 施法
    pg.evaluate('window.__abyss.enemyList().forEach((e,i)=>{ e.pos.x = -2.0 + i*1.4; e.pos.z = window.__abyssHero.pos.z - 2.4; }); window.__abyssHero.energy = 100; window.__abyssHero.stamina = 100')
    pg.keyboard.press('e'); time.sleep(0.08); tick(0.34, 0.02)
    pg.screenshot(path=f'{B3}/abyss-cast-e-1920.png')
    tick(1.6, 0.04)
    # 闪避
    pg.evaluate('window.__abyssHero.stamina = 100')
    pg.keyboard.press(' '); time.sleep(0.08); tick(0.14, 0.02)
    pg.screenshot(path=f'{B3}/abyss-dodge-1920.png')
    tick(1.2, 0.04)
    # 受击
    pg.evaluate('window.__abyssHero.iframes = 0')
    pg.evaluate('(() => { const h = window.__abyssHero; const v = h.pos.clone(); v.z += 1; return h.takeDamage(26, v); })()')
    tick(0.08, 0.02)
    pg.screenshot(path=f'{B3}/abyss-hit-1920.png')
    tick(1.0, 0.04)
    # 390 移动端
    pg.set_viewport_size({'width': 390, 'height': 844})
    time.sleep(0.8)
    pg.evaluate('window.__abyss.enemyList().forEach((e,i)=>{ e.pos.x = -1.0 + i*1.0; e.pos.z = window.__abyssHero.pos.z - 2.0; }); window.__abyssHero.stamina = 100')
    pg.keyboard.press('j'); time.sleep(0.08); tick(0.22, 0.02)
    pg.screenshot(path=f'{B3}/abyss-combo-390.png')
    tick(1.0, 0.04)
    pg.evaluate('window.__abyssHero.energy = 100; window.__abyssHero.stamina = 100')
    pg.keyboard.press('q'); time.sleep(0.08); tick(0.14, 0.02)
    pg.screenshot(path=f'{B3}/abyss-cast-390.png')
    pg.close()
    b.close()
    print('DONE2')
