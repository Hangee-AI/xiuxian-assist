from playwright.sync_api import sync_playwright
import json, sys, os
EXE='/opt/google/chrome/chrome'
BASE='http://127.0.0.1:8765'
OUT='/tmp/shots-after'
os.makedirs(OUT, exist_ok=True)
FREEZE = "() => { try { document.getAnimations().forEach(a => { try { a.finish(); } catch(e) {} }); } catch(e) {} }"
def clean(page):
    page.evaluate("""() => {
      document.body.classList.remove('opening','first-run');
      const op = document.getElementById('opening'); if (op) op.style.display='none';
      const fp = document.getElementById('fate-pick'); if (fp) { fp.hidden = true; fp.style.display='none'; }
      const fr = document.getElementById('first-run'); if (fr) fr.hidden = true;
      const frn = document.getElementById('first-run-next'); if (frn) frn.hidden = true;
      const mc = document.getElementById('mind-call'); if (mc) mc.classList.remove('show');
    }""")
def open_kind(page, kind):
    if kind=='title':
        page.goto(BASE+'/index.html', wait_until='load'); page.wait_for_timeout(1500)
    else:
        page.goto(BASE+'/scenes.html?scene=map&nointro=1', wait_until='load'); page.wait_for_timeout(1200); clean(page); page.wait_for_timeout(500)
        if kind=='event':
            page.evaluate("""() => { const evs=window.__scene.events(); const card=evs.find(e=>e.id==='lg_med_open')||evs.find(e=>(e.opts||[]).length===3); window.__scene.card(card); }""")
            page.wait_for_timeout(700)
    page.evaluate(FREEZE); page.wait_for_timeout(250)

res={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=EXE,args=['--no-sandbox','--disable-dev-shm-usage'])
    # width overflow matrix
    widths=[375,390,750,768,820,1100,1440]
    overflow={}
    for kind in ['title','map','event']:
        for w in widths:
            h = 900 if w>=750 else 844
            page=b.new_page(viewport={'width':w,'height':h})
            open_kind(page,kind)
            sw,iw=page.evaluate('[document.documentElement.scrollWidth, window.innerWidth]')
            overflow[f'{kind}@{w}']={'sw':sw,'iw':iw,'ok':sw<=iw+1}
            page.close()
    res['overflow']=overflow
    # click target + typography checks at 390x844
    targets={}
    for kind in ['title','map','event']:
        page=b.new_page(viewport={'width':390,'height':844})
        open_kind(page,kind)
        if kind=='title':
            sel=['.title-menu .title-item','.title-secondary button','#title-yujian-hint .th-open','#title-yujian-hint .th-close']
            targets[kind]=page.evaluate("""(sels)=>{const out=[];for(const s of sels){for(const e of document.querySelectorAll(s)){if(!e.getClientRects().length)continue;const r=e.getBoundingClientRect();if(r.width===0||r.height===0)continue;out.push({sel:s,t:e.textContent.trim().slice(0,10),w:Math.round(r.width),h:Math.round(r.height)});}}return out;}""", sel)
        elif kind=='map':
            sel=['.spot','#hud-btns button','#map-dock button','#dock-actions button','.dock-act','#people-toggle','#back-map:not([hidden])']
            targets[kind]=page.evaluate("""(sels)=>{const out=[];for(const s of sels){for(const e of document.querySelectorAll(s)){if(!e.getClientRects().length)continue;const r=e.getBoundingClientRect();if(r.width===0||r.height===0)continue;out.push({sel:s,t:e.textContent.trim().slice(0,10),w:Math.round(r.width),h:Math.round(r.height)});}}return out;}""", sel)
            # overlap check spots vs dock/vitalcard/hud
            targets['map_overlap']=page.evaluate("""()=>{const rs=[];const rect=e=>e.getBoundingClientRect();const spots=[...document.querySelectorAll('.spot')].map(e=>({t:e.textContent.trim().slice(0,8),r:rect(e)}));const blocks=['vitalcard','hud-btns','hud-line','map-dock'].map(id=>{const e=document.getElementById(id);return e?{id,r:rect(e)}:null}).filter(Boolean);const hit=[];for(const s of spots){for(const b of blocks){const a=s.r,c=b.r;if(a.left<c.right&&a.right>c.left&&a.top<c.bottom&&a.bottom>c.top)hit.push(s.t+' x '+b.id);}}return hit;}""")
        else:
            sel=['.lx-opt']
            targets[kind]=page.evaluate("""(sels)=>{const out=[];for(const s of sels){for(const e of document.querySelectorAll(s)){if(!e.getClientRects().length)continue;const r=e.getBoundingClientRect();out.push({sel:s,t:e.textContent.trim().slice(0,12),w:Math.round(r.width),h:Math.round(r.height),fs:getComputedStyle(e).fontSize});}}return out;}""", sel)
            targets['typography']=page.evaluate("""()=>{const b=document.querySelector('.lx-card-body');const cs=getComputedStyle(b);const card=document.querySelector('.lx-card');const opts=[...document.querySelectorAll('.lx-opt')];const tails=[...document.querySelectorAll('.ev-tail,.ev-note,.ev-chip,.ev-keyhint')].filter(e=>e.getClientRects().length).map(e=>({c:e.className,fs:getComputedStyle(e).fontSize}));return {body:{fs:cs.fontSize,lh:cs.lineHeight,w:Math.round(b.getBoundingClientRect().width),h:Math.round(b.getBoundingClientRect().height)}, card:{w:Math.round(card.getBoundingClientRect().width),h:Math.round(card.getBoundingClientRect().height)}, minOpts:Math.min(...opts.map(e=>e.getBoundingClientRect().height)), tails};}""")
        page.close()
    res['targets390']=targets
    # accessibility states quickly
    acc={}
    for kind in ['title','map','event']:
        page=b.new_page(viewport={'width':1440,'height':900})
        page.add_init_script("localStorage.setItem('lingxu.settings.v1', JSON.stringify({textScale:'xlarge',highContrast:true,reduceMotion:true}))")
        open_kind(page,kind)
        acc[kind]=page.evaluate("""()=>({fs:document.documentElement.dataset.fs,contrast:document.documentElement.dataset.contrast,motion:document.documentElement.dataset.motion,k:getComputedStyle(document.documentElement).getPropertyValue('--fs-k').trim(),sw:document.documentElement.scrollWidth,iw:innerWidth,body:document.querySelector('.lx-card-body')?getComputedStyle(document.querySelector('.lx-card-body')).fontSize:null})""")
        page.screenshot(path=f'{OUT}/a11y-{kind}-1440x900.png')
        page.close()
    res['a11y']=acc
    # re-shoot after screenshots
    for vname,vp in [('1440x900',{'width':1440,'height':900}),('390x844',{'width':390,'height':844})]:
        for kind in ['title','map','event']:
            page=b.new_page(viewport=vp)
            open_kind(page,kind)
            page.screenshot(path=f'{OUT}/after-{kind}-{vname}.png')
            page.close()
    b.close()
print(json.dumps(res,ensure_ascii=False,indent=1))
