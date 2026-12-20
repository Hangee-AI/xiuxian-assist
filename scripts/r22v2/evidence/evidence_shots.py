#!/usr/bin/env python3
"""R-22 v2 B2/B3 实机截图：1920×1080 + 390×844（backhill / abyss）。"""
import json, os, time
from playwright.sync_api import sync_playwright

BASE = 'http://127.0.0.1:8788'
B2 = '/workspace/repo/docs/review/r22v2/B2/ingame'
B3 = '/workspace/repo/docs/review/r22v2/B3/shots'
os.makedirs(B2, exist_ok=True)
os.makedirs(B3, exist_ok=True)

def wait_menu(pg, expr, timeout=100):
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
    # ---------------- BACKHILL ----------------
    pg = b.new_page(viewport={'width': 1920, 'height': 1080})
    pg.goto(f'{BASE}/backhill.html', wait_until='load')
    ok = wait_menu(pg, 'window.__backhill && window.__backhill.ready === true', 110)
    print('backhill ready', ok, flush=True)
    time.sleep(1.0)
    log = {}
    log['characters'] = pg.evaluate('window.__backhill.characters()')
    log['heroAnim'] = pg.evaluate('window.__heroAnim')

    # 1) 出生点（主角 + 远处旧影）
    pg.evaluate('window.__backhill.teleport(-1.1, 23.6, 0)')
    pg.evaluate('window.__backhill.npcTick(1/30, 12)')
    time.sleep(0.4)
    pg.screenshot(path=f'{B2}/backhill-spawn-1920.png')

    # 2) 走近旧影（注目/行礼）
    pg.evaluate('window.__backhill.teleport(-4.0, 23.1, 0)')
    pg.evaluate('window.__backhill.npcTick(1/30, 20)')
    pg.evaluate('window.__backhill.playGateAction("salute")')
    pg.evaluate('window.__backhill.npcTick(1/30, 20)')
    time.sleep(0.3)
    pg.screenshot(path=f'{B2}/backhill-old-shadow-1920.png')
    log['gateSalute'] = pg.evaluate('window.__backhill.gateState()')

    # 3) 三位故人（行礼姿态）
    npcs = pg.evaluate('window.__backhill.npcs()')
    names = {'abyss': 'tower-keeper', 'grove': 'lantern-maiden', 'court': 'ember-keeper'}
    for i, n in enumerate(npcs):
        pg.evaluate(f'window.__backhill.teleport({n["x"]}, {n["z"] + 2.5}, 0)')
        pg.evaluate('window.__backhill.npcTick(1/30, 24)')
        pg.evaluate(f'window.__backhill.playNpcAction({i}, "salute")')
        pg.evaluate('window.__backhill.npcTick(1/30, 20)')
        time.sleep(0.3)
        pg.screenshot(path=f'{B2}/backhill-{names[n["id"]]}-1920.png')
        log[f'npc_{n["id"]}'] = pg.evaluate(f'window.__backhill.characters().npcs[{i}].action')

    # 4) 试剑坪：连段 / 闪避 / 受击
    pg.evaluate('window.__backhill.teleport(0, 16, 0)')
    time.sleep(0.3)
    pg.evaluate('window.__backhill.startWithPact("nope")')
    time.sleep(0.4)
    pg.evaluate('window.__backhill.groupEnemies(1.7)')
    pg.evaluate('window.__backhill.cast("J")')
    pg.evaluate('window.__backhill.trialTick(1/30, 5)')
    pg.evaluate('window.__backhill.groupEnemies(1.7)')
    pg.evaluate('window.__backhill.cast("J")')
    pg.evaluate('window.__backhill.trialTick(1/30, 4)')
    pg.evaluate('window.__backhill.cast("J")')
    pg.evaluate('window.__backhill.trialTick(1/30, 6)')
    pg.evaluate('window.__backhill.groupEnemies(1.7)')
    pg.screenshot(path=f'{B3}/backhill-trial-combo-1920.png')
    log['trialCombo'] = json.loads(pg.evaluate('window.__backhill.trialTick(1/30, 1)'))
    pg.evaluate('window.__backhill.cast("SPACE")')
    pg.evaluate('window.__backhill.trialTick(1/30, 4)')
    pg.screenshot(path=f'{B3}/backhill-trial-dodge-1920.png')
    log['trialDodge'] = json.loads(pg.evaluate('window.__backhill.trialTick(1/30, 1)'))
    pg.evaluate('window.__backhill.groupEnemies(1.55)')
    hit = None
    for i in range(26):
        r = json.loads(pg.evaluate('window.__backhill.trialTick(1/30, 10)'))
        if r['hitsTaken'] > 0 or r['hp'] < r['hpMax']:
            hit = r
            break
        if i % 4 == 3:
            pg.evaluate('window.__backhill.groupEnemies(1.55)')
    log['trialHit'] = hit
    pg.screenshot(path=f'{B3}/backhill-trial-hit-1920.png')

    # 5) 390×844 移动端
    pg.set_viewport_size({'width': 390, 'height': 844})
    time.sleep(0.8)
    pg.evaluate('window.__backhill.teleport(-1.1, 23.6, 0)')
    pg.evaluate('window.__backhill.npcTick(1/30, 12)')
    time.sleep(0.3)
    pg.screenshot(path=f'{B2}/backhill-spawn-390.png')
    pg.evaluate('window.__backhill.teleport(5.8, -8.6 + 2.5, 0)')
    pg.evaluate('window.__backhill.npcTick(1/30, 24)')
    pg.evaluate('window.__backhill.playNpcAction(0, "salute")')
    pg.evaluate('window.__backhill.npcTick(1/30, 18)')
    time.sleep(0.3)
    pg.screenshot(path=f'{B2}/backhill-tower-keeper-390.png')
    pg.evaluate('window.__backhill.teleport(0, 16, 0)')
    pg.evaluate('window.__backhill.cast("J")')
    pg.evaluate('window.__backhill.trialTick(1/30, 5)')
    pg.screenshot(path=f'{B3}/backhill-trial-390.png')
    pg.close()

    # ---------------- ABYSS ----------------
    pg = b.new_page(viewport={'width': 1920, 'height': 1080})
    pg.goto(f'{BASE}/abyss.html', wait_until='load')
    ok = wait_menu(pg, "window.__abyss && window.__abyss.state === 'menu'", 60)
    print('abyss menu', ok, flush=True)
    pg.evaluate('window.__abyss.start()')
    ok = wait_menu(pg, 'window.__abyssHero && window.__abyssHero.ready === true', 40)
    print('abyss hero ready', ok, flush=True)
    time.sleep(0.4)

    def tick(sec=0.02, step=0.02):
        pg.evaluate(f'window.__abyss.tick({sec}, {step})')

    # 靠近敌人：留 3 只近处敌人便于出招画面
    tick(0.1, 0.05)
    pg.keyboard.down('w'); tick(0.9, 0.03); pg.keyboard.up('w')
    pg.evaluate('window.__abyss.enemyList().forEach((e,i)=>{ e.pos.x = -2.2 + i*1.5; e.pos.z = window.__abyssHero.pos.z - 2.4; })')
    tick(0.05, 0.02)
    pg.keyboard.press('j'); time.sleep(0.08); tick(0.04, 0.02)
    tick(0.18, 0.02)
    pg.keyboard.press('j'); time.sleep(0.08)
    for _ in range(16):
        tick(0.03, 0.02)
        if pg.evaluate('window.__abyssHero.act && window.__abyssHero.act.type === "light2"'): break
    tick(0.22, 0.02)
    pg.keyboard.press('j'); time.sleep(0.08)
    for _ in range(20):
        tick(0.03, 0.02)
        if pg.evaluate('window.__abyssHero.act && window.__abyssHero.act.type === "light3"'): break
    tick(0.30, 0.02)
    pg.screenshot(path=f'{B3}/abyss-combo-1920.png')
    tick(1.0, 0.04)
    # 重击
    pg.evaluate('window.__abyss.enemyList().forEach((e,i)=>{ e.pos.x = -2.0 + i*1.4; e.pos.z = window.__abyssHero.pos.z - 2.2; })')
    pg.keyboard.press('k'); time.sleep(0.08); tick(0.35, 0.02)
    pg.screenshot(path=f'{B3}/abyss-heavy-1920.png')
    tick(1.4, 0.05)
    # 施法 Q / R
    pg.evaluate('window.__abyss.enemyList().forEach((e,i)=>{ e.pos.x = -2.0 + i*1.4; e.pos.z = window.__abyssHero.pos.z - 2.4; })')
    pg.evaluate('window.__abyssHero.energy = 100; window.__abyssHero.stamina = 100')
    pg.keyboard.press('q'); time.sleep(0.08); tick(0.12, 0.02)
    pg.screenshot(path=f'{B3}/abyss-cast-q-1920.png')
    tick(0.8, 0.04)
    pg.evaluate('window.__abyssHero.energy = 100; window.__abyssHero.stamina = 100')
    pg.keyboard.press('r'); time.sleep(0.08); tick(0.42, 0.02)
    pg.screenshot(path=f'{B3}/abyss-cast-r-1920.png')
    tick(2.2, 0.05)
    # 闪避
    pg.evaluate('window.__abyssHero.stamina = 100')
    pg.keyboard.press(' '); time.sleep(0.08); tick(0.16, 0.02)
    pg.screenshot(path=f'{B3}/abyss-dodge-1920.png')
    tick(1.2, 0.04)
    # 受击
    pg.evaluate('window.__abyssHero.iframes = 0')
    pg.evaluate('(() => { const h = window.__abyssHero; const v = h.pos.clone(); v.z += 1; return h.takeDamage(26, v); })()')
    tick(0.08, 0.02)
    pg.screenshot(path=f'{B3}/abyss-hit-1920.png')
    tick(1.0, 0.04)

    # 390×844
    pg.set_viewport_size({'width': 390, 'height': 844})
    time.sleep(0.8)
    pg.evaluate('window.__abyss.enemyList().forEach((e,i)=>{ e.pos.x = -1.0 + i*1.0; e.pos.z = window.__abyssHero.pos.z - 2.0; })')
    pg.keyboard.press('j'); time.sleep(0.08); tick(0.22, 0.02)
    pg.screenshot(path=f'{B3}/abyss-combo-390.png')
    tick(1.0, 0.04)
    pg.evaluate('window.__abyssHero.energy = 100; window.__abyssHero.stamina = 100')
    pg.keyboard.press('q'); time.sleep(0.08); tick(0.14, 0.02)
    pg.screenshot(path=f'{B3}/abyss-cast-390.png')
    pg.close()
    b.close()
    print('DONE', json.dumps(log, ensure_ascii=False)[:800])
