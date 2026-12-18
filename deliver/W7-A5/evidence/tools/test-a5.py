import json, time, os
from playwright.sync_api import sync_playwright

BASE = 'http://127.0.0.1:8765'
SHOTS = '/workspace/xiuxian-assist/docs/review/w7/A5/shots'
os.makedirs(SHOTS, exist_ok=True)
results = []
def check(name, ok, detail=''):
    results.append({'name': name, 'ok': bool(ok), 'detail': str(detail)})
    print(('PASS' if ok else 'FAIL'), name, '·', detail)

def dismiss(pg):
    pg.evaluate("""() => {
      const fp = document.getElementById('fate-pick');
      if (fp && !fp.hidden) { const b = fp.querySelector('[data-fp-skip]'); if (b) b.click(); else fp.hidden = true; }
      if (!document.querySelector('#panel-root.open .ev-panel')) {
        try { window.__scene && window.__scene.close && window.__scene.close(); } catch(e) {}
      }
      const ac = document.getElementById('act-card'); if (ac && !ac.hidden) ac.hidden = true;
    }""")
    pg.wait_for_timeout(120)

def prep(pg, w, h):
    pg.set_viewport_size({'width': w, 'height': h})
    pg.add_init_script("try{localStorage.setItem('lingxu.opened','1');}catch(e){}")
    pg.goto(BASE + '/scenes.html?scene=map', wait_until='load')
    pg.wait_for_timeout(1500)
    dismiss(pg)

def ink_state(pg):
    return pg.evaluate("""() => {
      const el = document.getElementById('ink-wash');
      if (!el) return {exists:false};
      return {exists:true, on: el.classList.contains('on'), out: el.classList.contains('out'),
        css: el.classList.contains('css-only'),
        title: (el.querySelector('.ink-title')||{}).textContent || '',
        line: (el.querySelector('.ink-line')||{}).textContent || '',
        kicker: (el.querySelector('.ink-kicker')||{}).textContent || ''};
    }""")

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/google/chrome/chrome', args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 1440, 'height': 900})
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    prep(pg, 1440, 900)

    # --- 1. card appear / collapse real flow ---
    pg.evaluate("""() => window.__scene.card({
      id: 'a5_test_card', kicker: '测试 · 一页', title: '事至测试',
      body: '纸上落下一笔，命就拐了个弯。',
      opts: [{ t: '选一', res: '第一选落定。' }, { t: '选二', res: '第二选落定。' }]
    })""")
    pg.wait_for_timeout(220)
    st = ink_state(pg)
    check('cardIn 出现墨幕+题字', st.get('on') and st.get('title') == '事至', st)
    pg.screenshot(path=f'{SHOTS}/flow-card-in-1440.png')
    pg.wait_for_timeout(650)
    st = ink_state(pg)
    check('cardIn 0.62s 后自动收', not st.get('on'), st)
    check('事件卡已打开', pg.locator('#panel-root.open .ev-panel').count() == 1, pg.locator('#panel-root.open .ev-panel').count())
    # keyboard during ink: reopen and press 2 immediately
    pg.keyboard.press('Escape')
    pg.wait_for_timeout(200)
    pg.evaluate("""() => window.__scene.card({
      id: 'a5_test_card2', kicker: '测试 · 一页', title: '键盘不挡测试',
      body: '数字键应在墨幕里也能直接选。',
      opts: [{ t: '选一', res: '第一选落定。' }, { t: '选二', res: '第二选落定。' }]
    })""")
    pg.wait_for_timeout(60)
    pg.keyboard.press('2')
    pg.wait_for_timeout(120)
    done_html = pg.locator('#panel-root.open .lx-card-done').inner_text() if pg.locator('#panel-root.open .lx-card-done').count() else ''
    check('墨幕期间按 2 直接选中第二项（不挡键盘）', '第二选落定' in done_html, done_html[:80])
    # collapse via 继续
    pg.wait_for_timeout(400)
    pg.click('#ev-next')
    pg.wait_for_timeout(160)
    st = ink_state(pg)
    check('cardOut 收合墨幕+落账', st.get('on') and st.get('title') == '落账', st)
    pg.screenshot(path=f'{SHOTS}/flow-card-out-1440.png')
    pg.wait_for_timeout(600)
    check('cardOut 后事件卡已收', pg.locator('#panel-root.open .ev-panel').count() == 0)

    # --- 2. skip by key ---
    pg.evaluate("""() => window.__scene.card({
      id: 'a5_test_card3', kicker: '测试', title: '跳过测试', body: '按任意键跳过墨幕。',
      opts: [{ t: '继续', res: '好。' }]
    })""")
    pg.wait_for_timeout(80)
    check('跳过前墨幕在', ink_state(pg).get('on'))
    pg.keyboard.press('x')
    pg.wait_for_timeout(60)
    st = ink_state(pg)
    check('按键立即跳过墨幕（卡仍在）', (not st.get('on')) and pg.locator('#panel-root.open .ev-panel').count() == 1, st)
    pg.keyboard.press('Escape')
    pg.wait_for_timeout(200)

    # --- 3. backhill out / in ---
    pg.evaluate("document.getElementById('btn-shijing').click()")
    pg.wait_for_timeout(260)
    st = ink_state(pg)
    check('backhillOut 入山墨幕', st.get('on') and st.get('title') == '入山', st)
    pg.screenshot(path=f'{SHOTS}/flow-backhill-out-1440.png')
    pg.wait_for_url('**/shijing.html*', wait_until='commit', timeout=8000)
    check('后山页已跳转', 'shijing.html' in pg.url, pg.url)
    pg.goto(BASE + '/scenes.html?scene=map', wait_until='load')
    pg.wait_for_timeout(260)
    st = ink_state(pg)
    check('backhillIn 出山墨幕', st.get('on') and st.get('title') == '出山', st)
    dismiss(pg)
    pg.screenshot(path=f'{SHOTS}/flow-backhill-in-1440.png')
    pg.wait_for_timeout(1000)
    check('backhillIn 1s 后收', not ink_state(pg).get('on'))
    prep(pg, 1440, 900)

    # --- 4. yujian out / in ---
    pg.evaluate("document.getElementById('btn-yujian').click()")
    pg.wait_for_timeout(260)
    st = ink_state(pg)
    check('yujianOut 御剑墨幕', st.get('on') and st.get('title') == '御剑', st)
    pg.screenshot(path=f'{SHOTS}/flow-yujian-out-1440.png')
    pg.wait_for_url('**/yujian.html*', wait_until='commit', timeout=10000)
    check('云游页已跳转', 'yujian.html' in pg.url, pg.url)
    pg.goto(BASE + '/scenes.html?scene=map&yujian=return', wait_until='load')
    pg.wait_for_timeout(260)
    st = ink_state(pg)
    check('yujianIn 落地墨幕', st.get('on') and st.get('title') == '落地', st)
    dismiss(pg)
    pg.screenshot(path=f'{SHOTS}/flow-yujian-in-1440.png')
    pg.wait_for_timeout(1000)
    prep(pg, 1440, 900)

    # --- 5. break ---
    pg.evaluate("window.__scene.breakCine({ok:true,title:'筑基',kicker:'出 关',gains:[['境界','练气 → 筑基']]})")
    pg.wait_for_timeout(260)
    st = ink_state(pg)
    check('break 破境墨幕', st.get('on') and st.get('title') == '破境', st)
    pg.screenshot(path=f'{SHOTS}/flow-break-1440.png')
    pg.wait_for_timeout(950)
    check('break 墨幕后字卡在', (not ink_state(pg).get('on')) and pg.locator('#break-cine.on').count() == 1)
    pg.keyboard.press('Escape')
    pg.wait_for_timeout(600)
    prep(pg, 1440, 900)

    # --- 6. trib ---
    pg.evaluate("window.__scene.tribCine('pass','雷散','云从中间裂开，光落下来。你站在台上，没有倒。',[['渡劫','过了']])")
    pg.wait_for_timeout(260)
    st = ink_state(pg)
    check('trib 渡劫墨幕', st.get('on') and st.get('title') == '渡劫', st)
    pg.screenshot(path=f'{SHOTS}/flow-trib-1440.png')
    pg.wait_for_timeout(950)
    check('trib 墨幕后雷云字卡在', (not ink_state(pg).get('on')) and pg.locator('#trib-cine.on').count() == 1)
    pg.keyboard.press('Escape')
    pg.wait_for_timeout(600)
    prep(pg, 1440, 900)

    # --- 7. death ---
    pg.evaluate("window.__scene.death()")
    pg.wait_for_timeout(180)
    if pg.locator('#hq-skip').count():
        pg.click('#hq-skip')
        pg.wait_for_timeout(260)
    else:
        pg.wait_for_timeout(120)
    st = ink_state(pg)
    check('death 大限墨幕', st.get('on') and st.get('title') in ('终','大限','传','灯','井','碑','雷','出'), st)
    pg.screenshot(path=f'{SHOTS}/flow-death-1440.png')
    pg.wait_for_timeout(1000)
    check('death 墨幕后大限页在', (not ink_state(pg).get('on')) and pg.locator('#panel-root.open .lx-final').count() == 1)
    prep(pg, 1440, 900)

    # --- 8. all keys hold at 1440 & 390 ---
    keys = [
        ('backhillOut', '入山'), ('backhillIn', '出山'),
        ('yujianOut', '御剑'), ('yujianIn', '落地'),
        ('cardIn', '事至'), ('cardOut', '落账'),
        ('break', '破境'), ('trib', '渡劫'), ('death', '大限'),
    ]
    for w, h, tag in [(1440, 900, '1440'), (390, 844, '390')]:
        prep(pg, w, h)
        for key, title in keys:
            pg.evaluate("k => window.__scene.ink(k, {hold:true})", key)
            pg.wait_for_timeout(260)
            st = ink_state(pg)
            check(f'{tag} hold {key} 题字={title}', st.get('on') and st.get('title') == title, st)
            pg.screenshot(path=f'{SHOTS}/ink-{key}-{tag}.png')
            pg.evaluate("window.__scene.inkOff()")
            pg.wait_for_timeout(120)
            check(f'{tag} inkOff {key} 已收', not ink_state(pg).get('on'))

    # --- 9. reduce motion degradation ---
    ctx2 = b.new_context(viewport={'width': 1440, 'height': 900})
    pg2 = ctx2.new_page()
    pg2.add_init_script("try{localStorage.setItem('lingxu.opened','1');localStorage.setItem('lingxu.settings.v1', JSON.stringify({reduceMotion:true}));}catch(e){}")
    pg2.goto(BASE + '/scenes.html?scene=map', wait_until='load')
    pg2.wait_for_timeout(1500)
    dismiss(pg2)
    pg2.evaluate("window.__scene.ink('cardIn',{hold:true})")
    pg2.wait_for_timeout(120)
    st = ink_state(pg2)
    check('reduceMotion 降级：墨幕不演', not st.get('on'), st)
    ctx2.close()

    # --- 10. no-canvas CSS fallback ---
    ctx3 = b.new_context(viewport={'width': 1440, 'height': 900})
    pg3 = ctx3.new_page()
    pg3.add_init_script("try{localStorage.setItem('lingxu.opened','1');}catch(e){}; HTMLCanvasElement.prototype.getContext = function(){ return null; };")
    pg3.goto(BASE + '/scenes.html?scene=map', wait_until='load')
    pg3.wait_for_timeout(1500)
    dismiss(pg3)
    pg3.evaluate("window.__scene.ink('cardIn',{hold:true})")
    pg3.wait_for_timeout(260)
    st = ink_state(pg3)
    check('无 Canvas 降级：css-only 墨幕+题字', st.get('on') and st.get('css') and st.get('title') == '事至', st)
    pg3.screenshot(path=f'{SHOTS}/fallback-css-only-1440.png')
    ctx3.close()

    check('无 JS 运行时错误', len(errs) == 0, errs[:3])
    ctx.close()
    b.close()

print('SUMMARY', sum(1 for r in results if r['ok']), '/', len(results))
with open('/tmp/a5/results.json', 'w') as f:
    json.dump(results, f, ensure_ascii=False, indent=1)
if not all(r['ok'] for r in results):
    raise SystemExit(1)
