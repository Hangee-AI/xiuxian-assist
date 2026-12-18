from playwright.sync_api import sync_playwright
import json, os, sys
tag = sys.argv[1] if len(sys.argv)>1 else 'before'
EXE='/opt/google/chrome/chrome'
BASE='http://127.0.0.1:8765'
OUT=f'/workspace/xiuxian-assist/docs/review/I-07/{tag}'
os.makedirs(OUT, exist_ok=True)
FREEZE = "() => { try { document.getAnimations().forEach(a => { try { a.finish(); } catch(e) {} }); } catch(e) {} }"
CLEAN = """() => {
  document.body.classList.remove('opening','first-run');
  const op=document.getElementById('opening'); if(op) op.style.display='none';
  const fp=document.getElementById('fate-pick'); if(fp){fp.hidden=true; fp.style.display='none';}
  const fr=document.getElementById('first-run'); if(fr) fr.hidden=true;
  const frn=document.getElementById('first-run-next'); if(frn) frn.hidden=true;
  const mc=document.getElementById('mind-call'); if(mc) mc.classList.remove('show');
  const t=document.getElementById('toast'); if(t){t.classList.remove('show'); t.style.opacity='0';}
}"""

def snap(page, name, vp):
    page.evaluate(FREEZE)
    page.wait_for_timeout(250)
    page.screenshot(path=f'{OUT}/{name}-{vp}.png')

def prep(page):
    page.goto(BASE+'/scenes.html?scene=map&nointro=1', wait_until='load')
    page.wait_for_timeout(1200)
    page.evaluate(CLEAN)
    page.wait_for_timeout(400)

def go_state(page, state):
    prep(page)
    if state=='map':
        pass
    elif state=='more':
        page.click('#btn-more'); page.wait_for_timeout(250)
    elif state=='travel':
        page.click('#dock-actions [data-action="travel"]'); page.wait_for_timeout(350)
    elif state=='event':
        page.evaluate("""() => { const evs=window.__scene.events(); const card=evs.find(e=>e.id==='lg_med_open')||evs.find(e=>(e.opts||[]).length===3); window.__scene.card(card); }""")
        page.wait_for_timeout(500)
    elif state=='bio':
        page.click('#btn-bio'); page.wait_for_timeout(350)
    elif state=='codex':
        page.click('#btn-more'); page.wait_for_timeout(150); page.click('#btn-codex'); page.wait_for_timeout(350)
    elif state=='archive':
        page.click('#btn-more'); page.wait_for_timeout(150); page.click('#btn-archive'); page.wait_for_timeout(350)
    elif state=='settings':
        page.click('#btn-more'); page.wait_for_timeout(150); page.click('#btn-archive'); page.wait_for_timeout(300)
        page.click('[data-atab="settings"]'); page.wait_for_timeout(350)
        if page.query_selector('[data-open-saves]'):
            page.evaluate("document.querySelector('[data-open-saves]').scrollIntoView({block:'center'})")
        else:
            page.evaluate("document.querySelector('[data-setting=\"skipIntro\"]')?.scrollIntoView({block:'center'})")
        page.wait_for_timeout(200)
    elif state=='gallery':
        page.click('#btn-bio'); page.wait_for_timeout(300)
        if page.query_selector('[data-codex]'):
            page.click('[data-codex]'); page.wait_for_timeout(350)
        else:
            page.evaluate("window.__scene.close()")
            page.wait_for_timeout(120)
            if page.query_selector('#panel-root.open'):
                page.evaluate("window.__scene.close()")
            page.evaluate("window.__scene.open('codex')")
            page.wait_for_timeout(350)
            page.click('[data-cx-cg]'); page.wait_for_timeout(350)

STATES=['map','more','travel','event','bio','codex','archive','settings','gallery']
meta={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
    for vp, w, h in [('1440',1440,900),('390',390,844)]:
        for st in STATES:
            page=b.new_page(viewport={'width':w,'height':h})
            errs=[]
            page.on('pageerror', lambda e: errs.append(str(e)))
            try:
                go_state(page, st)
                snap(page, st, vp)
                meta[f'{st}-{vp}']={'ok':True,'errors':errs}
            except Exception as e:
                meta[f'{st}-{vp}']={'ok':False,'error':str(e),'errors':errs}
            page.close()
    b.close()
print(json.dumps(meta,ensure_ascii=False,indent=1))
