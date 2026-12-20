from playwright.sync_api import sync_playwright
import time, os
OUT='/workspace/repo/docs/review/r22v2/B2/models'
SPECS=[
 ('protagonist','idle',1.0,3.7,0.95),
 ('tower-keeper','idle',1.0,5.3,1.25),
 ('gatekeeper','idle',1.0,4.5,1.0),
 ('lantern-maiden','idle',1.0,4.6,0.95),
 ('ember-keeper','idle',1.0,5.9,1.28),
]
with sync_playwright() as p:
    b=p.firefox.launch(headless=True)
    for vid,w,h in [('1920',1920,1080),('390',390,844)]:
        ctx=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1)
        pg=ctx.new_page()
        for cid,clip,scale,dist,ty in SPECS:
            url=f'http://127.0.0.1:8777/ref/viewer.html?glb=/repo/public/assets/backhill/char/{cid}.glb&clip={clip}&t=0.9&scale={scale}&yaw=0.48&pitch=0.04&dist={dist}&ty={ty}'
            pg.goto(url, wait_until='load')
            t0=time.time()
            while time.time()-t0<40:
                try:
                    if pg.evaluate('window.__ready === true'): break
                except Exception: pass
                time.sleep(0.2)
            time.sleep(0.6)
            info=pg.evaluate('window.__info')
            out=f'{OUT}/{cid}-{vid}.png'
            pg.screenshot(path=out)
            print('shot', out, 'tris', round(info['tris']), 'clips', len(info['clips']))
        ctx.close()
    b.close()
