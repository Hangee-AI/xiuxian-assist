import time, json
from playwright.sync_api import sync_playwright
BASE='http://127.0.0.1:8788'; B2='/workspace/repo/docs/review/r22v2/B2/ingame'
with sync_playwright() as p:
    b=p.firefox.launch(headless=True)
    pg=b.new_page(viewport={'width':1920,'height':1080})
    pg.goto(f'{BASE}/backhill.html', wait_until='load')
    t0=time.time()
    while time.time()-t0<120:
        try:
            if pg.evaluate('window.__backhill && window.__backhill.ready === true'): break
        except Exception: pass
        time.sleep(0.3)
    time.sleep(3.5)
    keys=pg.evaluate('Object.keys(window.__backhill)')
    print('keys', keys)
    # 准备各 NPC 的行礼姿态
    npcs=pg.evaluate('window.__backhill.npcs()')
    pg.evaluate('window.__backhill.teleport(-1.1, 23.6, 0)')
    for i,n in enumerate(npcs):
        pg.evaluate(f'window.__backhill.teleport({n["x"]}, {n["z"]+2.2}, 0)')
        pg.evaluate('window.__backhill.npcTick(1/30, 14)')
        pg.evaluate(f'window.__backhill.playNpcAction({i}, "salute")')
        pg.evaluate('window.__backhill.npcTick(1/30, 18)')
    pg.evaluate('window.__backhill.teleport(-4.0, 22.8, 0)')
    pg.evaluate('window.__backhill.npcTick(1/30, 14)')
    pg.evaluate('window.__backhill.playGateAction("salute")')
    pg.evaluate('window.__backhill.npcTick(1/30, 18)')
    # 冻结 rAF，直接摆机位拍照
    pg.evaluate('window.requestAnimationFrame = () => 0')
    time.sleep(0.5)
    def shoot(name, cam, look, fov=36):
        pg.evaluate(f'''(() => {{
          const b = window.__backhill;
          b.camera.fov = {fov}; b.camera.updateProjectionMatrix();
          b.camera.position.set({cam[0]}, {cam[1]}, {cam[2]});
          b.camera.lookAt({look[0]}, {look[1]}, {look[2]});
          b.composer.render();
        }})()''')
        time.sleep(0.25)
        pg.screenshot(path=f'{B2}/backhill-{name}-1920.png')
        print('shot', name)
    # 位置
    byid={n['id']: n for n in npcs}
    shoot('tower-keeper', (byid['abyss']['x']+1.25, 1.62, byid['abyss']['z']+3.7), (byid['abyss']['x'], 1.12, byid['abyss']['z']), 36)
    shoot('lantern-maiden', (byid['grove']['x']+0.95, 1.25, byid['grove']['z']+2.85), (byid['grove']['x'], 0.76, byid['grove']['z']), 36)
    shoot('ember-keeper', (byid['court']['x']+1.30, 1.62, byid['court']['z']+3.95), (byid['court']['x'], 1.14, byid['court']['z']), 36)
    shoot('old-shadow', (-4.0+1.15, 1.55, 20.8+3.35), (-4.0, 1.02, 20.8), 36)
    # 玩家背影与旧影同框的 spawn 机位（若原图已有则覆盖更清晰的）
    shoot('spawn', (-1.1+0.35, 2.05, 23.6+3.9), (-2.0, 1.15, 20.2), 44)
    # 390×844
    pg.set_viewport_size({'width':390,'height':844})
    time.sleep(0.5)
    def shoot_m(name, cam, look, fov=42):
        pg.evaluate(f'''(() => {{
          const b = window.__backhill;
          b.camera.fov = {fov}; b.camera.updateProjectionMatrix();
          b.camera.position.set({cam[0]}, {cam[1]}, {cam[2]});
          b.camera.lookAt({look[0]}, {look[1]}, {look[2]});
          b.composer.render();
        }})()''')
        time.sleep(0.25)
        pg.screenshot(path=f'{B2}/backhill-{name}-390.png')
        print('shot390', name)
    shoot_m('spawn', (-1.1+0.35, 2.05, 23.6+4.2), (-1.9, 1.1, 20.2), 50)
    shoot_m('tower-keeper', (byid['abyss']['x']+0.7, 1.6, byid['abyss']['z']+4.5), (byid['abyss']['x'], 1.12, byid['abyss']['z']), 46)
    b.close()
