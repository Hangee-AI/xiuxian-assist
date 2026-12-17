from playwright.sync_api import sync_playwright
import json
EXE='/opt/google/chrome/chrome'; BASE='http://127.0.0.1:8765'
CLEAN="""() => { document.body.classList.remove('opening','first-run');
 const op=document.getElementById('opening'); if(op) op.style.display='none';
 const fp=document.getElementById('fate-pick'); if(fp){fp.hidden=true;fp.style.display='none';}
 const fr=document.getElementById('first-run'); if(fr) fr.hidden=true;
 const frn=document.getElementById('first-run-next'); if(frn) frn.hidden=true;
 const mc=document.getElementById('mind-call'); if(mc) mc.classList.remove('show');
}"""
res={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
    page=b.new_page(viewport={'width':1440,'height':900})
    errs=[]
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto(BASE+'/scenes.html?scene=map&nointro=1', wait_until='load')
    page.wait_for_timeout(1200); page.evaluate(CLEAN); page.wait_for_timeout(300)
    res['dead_nodes_absent']=page.evaluate("""()=>({
      nav: !document.getElementById('nav'),
      intro: !document.getElementById('intro'),
      galBtn: !document.getElementById('gal-btn'),
      btnTravel: !document.getElementById('btn-travel'),
      btnSclude: !document.getElementById('btn-seclude')
    })""")
    res['hudMoreIds']=page.evaluate("[...document.querySelectorAll('#hud-more button')].map(b=>b.id)")
    res['hotspotCount']=page.evaluate("document.querySelectorAll('.spot').length")
    # 6 annual actions clickable
    res['dockActions']=page.evaluate("[...document.querySelectorAll('#dock-actions [data-action]')].map(b=>b.dataset.action)")
    res['dockBreak']=page.evaluate("!!document.getElementById('dock-break')")
    # bio tabs
    page.click('#btn-bio'); page.wait_for_timeout(300)
    res['bioTabs']=page.evaluate("[...document.querySelectorAll('#panel-root .tabs button')].map(b=>b.textContent.trim())")
    res['bioHasCodexTab']=page.evaluate("!!document.querySelector('#panel-root [data-codex]')")
    # archive save UI intact
    page.evaluate("window.__scene.close()"); page.wait_for_timeout(200)
    page.evaluate("window.__scene.open('archive')"); page.wait_for_timeout(300)
    res['archiveSaveUI']=page.evaluate("""()=>({slots:document.querySelectorAll('[data-slot-save]').length,
      download:!!document.getElementById('ar-download'), import:!!document.getElementById('ar-import'),
      copy:!!document.getElementById('ar-copy'), wipe:!!document.getElementById('ar-wipe')})""")
    # settings duplicate save entry gone
    page.click('[data-atab="settings"]'); page.wait_for_timeout(300)
    res['settingsSaveEntryGone']=page.evaluate("""()=>({btn:!document.querySelector('[data-open-saves]'),
      text:!document.getElementById('panel-root').innerText.includes('打开存档页'),
      hasScale:!!document.querySelector('#panel-root .btn')})""")
    # codex -> gallery alternative path
    page.evaluate("window.__scene.close()"); page.wait_for_timeout(150)
    page.evaluate("window.__scene.open('codex')"); page.wait_for_timeout(300)
    res['codexHasGalleryEntry']=page.evaluate("!!document.querySelector('#panel-root [data-cx-cg]')")
    page.click('[data-cx-cg]'); page.wait_for_timeout(300)
    res['galleryViaCodex']=page.evaluate("""()=>({title:document.querySelector('#panel-root .panel-title')?.textContent,
      cells:document.querySelectorAll('#panel-root .gal-cell').length})""")
    # cast panel no longer registered (deep link fallback) and cast rows open person panel
    page.evaluate("window.__scene.close()"); page.wait_for_timeout(150)
    page.evaluate("window.__scene.open('cast','dan')"); page.wait_for_timeout(250)
    res['castDeepLink']=page.evaluate("document.querySelector('#panel-root .panel-title')?.textContent")
    res['pageerrors']=errs
    b.close()
print(json.dumps(res,ensure_ascii=False,indent=1))
