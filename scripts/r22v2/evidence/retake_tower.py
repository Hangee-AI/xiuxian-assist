import time, base64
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
    npcs=pg.evaluate('window.__backhill.npcs()')
    byid={n['id']:n for n in npcs}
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
    pg.evaluate('window.requestAnimationFrame = () => 0')
    time.sleep(0.5)
    def grab(name, cam, look, fov=36):
        data=pg.evaluate(f'''(() => {{
          const b = window.__backhill;
          b.camera.fov = {fov}; b.camera.updateProjectionMatrix();
          b.camera.position.set({cam[0]}, {cam[1]}, {cam[2]});
          b.camera.lookAt({look[0]}, {look[1]}, {look[2]});
          b.camera.updateMatrixWorld(true);
          b.composer.render();
          return b.renderer.domElement.toDataURL('image/png');
        }})()''')
        open(f'{B2}/backhill-{name}.png','wb').write(base64.b64decode(data.split(',')[1]))
        print('saved', name, len(data))
    tx,tz=byid['abyss']['x'], byid['abyss']['z']
    lx,lz=byid['grove']['x'], byid['grove']['z']
    ex,ez=byid['court']['x'], byid['court']['z']
    # 1) 守塔人 1920
    grab('tower-keeper-1920', (tx+1.35, 1.66, tz+3.9), (tx, 1.14, tz), 36)
    # 2) 灯婢 390
    pg.set_viewport_size({'width':390,'height':844})
    pg.evaluate('window.__backhill.renderer.setSize(innerWidth, innerHeight, false)')
    pg.evaluate('window.__backhill.composer.setSize(innerWidth, innerHeight)')
    time.sleep(0.3)
    grab('lantern-maiden-390', (lx+0.7, 1.15, lz+3.5), (lx, 0.78, lz), 44)
    # 3) 守塔人 390
    grab('tower-keeper-390', (tx+0.7, 1.7, tz+4.7), (tx, 1.15, tz), 46)
    # 4) 旧影 390
    pg.set_viewport_size({'width':390,'height':844})
    grab('old-shadow-390', (-4.0+0.65, 1.55, 20.8+4.0), (-4.0, 1.02, 20.8), 46)
    b.close()
