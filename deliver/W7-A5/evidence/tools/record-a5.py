import os, shutil
from playwright.sync_api import sync_playwright

BASE = 'http://127.0.0.1:8765'
OUT = '/workspace/xiuxian-assist/docs/review/w7/A5/rec'
os.makedirs(OUT, exist_ok=True)

def dismiss(pg):
    pg.evaluate("""() => {
      const fp = document.getElementById('fate-pick');
      if (fp && !fp.hidden) { const b = fp.querySelector('[data-fp-skip]'); if (b) b.click(); else fp.hidden = true; }
      if (!document.querySelector('#panel-root.open .ev-panel')) {
        try { window.__scene && window.__scene.close && window.__scene.close(); } catch(e) {}
      }
    }""")
    pg.wait_for_timeout(120)

def run(p, w, h, tag, full):
    vdir = f'/tmp/a5/video-{tag}'
    shutil.rmtree(vdir, ignore_errors=True)
    ctx = p.chromium.launch(executable_path='/opt/google/chrome/chrome', args=['--no-sandbox']) if False else None
    b = p.chromium.launch(executable_path='/opt/google/chrome/chrome', args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': w, 'height': h},
                        record_video_dir=vdir, record_video_size={'width': w, 'height': h})
    pg = ctx.new_page()
    pg.add_init_script("try{localStorage.setItem('lingxu.opened','1');}catch(e){}")
    pg.goto(BASE + '/scenes.html?scene=map', wait_until='load')
    pg.wait_for_timeout(1500)
    dismiss(pg)
    pg.wait_for_timeout(400)

    # 1. 事件卡出现 + 收合
    pg.evaluate("""() => window.__scene.card({
      id: 'a5_rec_card', kicker: '路上 · 一页', title: '山门下的那盏灯',
      body: '夜里有人在山门下留了一盏灯。灯下压着一张字条，只写了半句话。',
      opts: [{ t: '把灯提回去', res: '你提着灯往回走。风小了一些。' }, { t: '不去动它', res: '灯留在原地，亮了一夜。' }]
    })""")
    pg.wait_for_timeout(1500)
    pg.keyboard.press('1')
    pg.wait_for_timeout(900)
    pg.click('#ev-next')
    pg.wait_for_timeout(1300)

    # 2. 破境
    pg.evaluate("window.__scene.breakCine({ok:true,title:'筑基',kicker:'出 关',gains:[['境界','练气 → 筑基'],['寿元','80 → 120 年']]})")
    pg.wait_for_timeout(1600)
    pg.keyboard.press('Escape')
    pg.wait_for_timeout(600)

    # 3. 渡劫
    pg.evaluate("window.__scene.tribCine('pass','雷散','云从中间裂开，光落下来。你站在台上，没有倒。',[['渡劫','过了'],['余寿','60 年']])")
    pg.wait_for_timeout(1600)
    pg.keyboard.press('Escape')
    pg.wait_for_timeout(600)

    if full:
        # 4. 进/出后山
        pg.evaluate("document.getElementById('btn-shijing').click()")
        pg.wait_for_timeout(1200)
        pg.wait_for_url('**/shijing.html*', wait_until='commit', timeout=8000)
        pg.wait_for_timeout(1500)
        pg.goto(BASE + '/scenes.html?scene=map', wait_until='load')
        pg.wait_for_timeout(1600)
        dismiss(pg)
        pg.wait_for_timeout(500)
        # 5. 进/出云游
        pg.evaluate("document.getElementById('btn-yujian').click()")
        pg.wait_for_timeout(1200)
        pg.wait_for_url('**/yujian.html*', wait_until='commit', timeout=10000)
        pg.wait_for_timeout(600)
        pg.goto(BASE + '/scenes.html?scene=map&yujian=return', wait_until='load')
        pg.wait_for_timeout(1600)
        dismiss(pg)
        pg.wait_for_timeout(500)

    # 6. 大限
    pg.evaluate("window.__scene.death()")
    pg.wait_for_timeout(200)
    if pg.locator('#hq-skip').count():
        pg.click('#hq-skip')
    pg.wait_for_timeout(1800)
    ctx.close()
    vid = pg.video.path()
    dst = f'{OUT}/A5-{tag}.webm'
    shutil.copy(vid, dst)
    b.close()
    print('video', dst, os.path.getsize(dst), 'bytes')

with sync_playwright() as p:
    run(p, 1440, 900, '1440x900', True)
    run(p, 390, 844, '390x844', False)
