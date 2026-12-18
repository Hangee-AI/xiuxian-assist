import fs from 'node:fs';
import { newPage, CDP } from './cdp.mjs';
const PORT=9222, BASE='https://xiuxian1-a10.pages.dev', OUT='/workspace/docs/review/w6/W6-06';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const out={};
const errors=[];
async function open(url){
  const page=await newPage('about:blank',PORT);
  const c=new CDP(page.webSocketDebuggerUrl); await c.connect();
  await c.send('Runtime.enable'); await c.send('Page.enable'); await c.send('Network.enable'); await c.send('Log.enable');
  c.on(m=>{
    if(m.method==='Runtime.exceptionThrown') errors.push(m.params.exceptionDetails?.exception?.description||m.params.exceptionDetails?.text);
    if(m.method==='Log.entryAdded'&&m.params.entry.level==='error') errors.push(m.params.entry.text);
  });
  await c.navigate(url, 2600);
  return c;
}
async function close(c){ try{ await c.send('Page.close'); }catch{} try{c.close();}catch{} }
async function snapInfo(c){
  return await c.evaluate(`(()=>{
    const he=document.getElementById('hour-guide'); const pr=document.getElementById('panel-root'); const dock=document.getElementById('map-dock');
    const vis=e=>{if(!e) return false; const r=e.getBoundingClientRect(),s=getComputedStyle(e); return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'&&s.opacity!=='0';};
    const rectOf=e=>{if(!e)return null; const r=e.getBoundingClientRect(); return {x:Math.round(r.left),y:Math.round(r.top),w:Math.round(r.width),h:Math.round(r.height)};};
    let save=null,guide=null; try{save=JSON.parse(localStorage.getItem('lingxu.save.v1'))}catch{}; try{guide=JSON.parse(localStorage.getItem('lingxu.guide.v2'))}catch{};
    const l=save&&save.life||{};
    return {
      url:location.href, w:innerWidth,h:innerHeight, scrollW:document.documentElement.scrollWidth, bodyCls:document.body.className,
      year:l.year, way:l.way||null, guide, guideStep:(()=>{const e=document.getElementById('btn-guide-step'); return e&&!e.hidden?{text:e.innerText,rect:rectOf(e),vis:vis(e)}:null})(),
      hourGuide: he&&!he.hidden&&vis(he)?{text:(he.innerText||'').replace(/\\n+/g,' | ').replace(/\\s+/g,' ').trim(), rect:rectOf(he), btns:[...he.querySelectorAll('button')].map(b=>({id:b.id,t:b.innerText.trim(),rect:rectOf(b)}))}:null,
      dock: dock&&!dock.hidden&&vis(dock)?{rect:rectOf(dock), btns:[...dock.querySelectorAll('button')].filter(b=>!b.hidden).map(b=>({id:b.id,act:b.dataset.action||'',t:b.innerText.replace(/\\s+/g,' ').trim().slice(0,20),rect:rectOf(b)})), guideBtn:(()=>{const e=document.getElementById('dock-guide'); return e?{hidden:e.hidden,text:e.innerText,rect:rectOf(e)}:null})()}:null,
      panelOpen:pr.classList.contains('open'), panelTitle:(pr.querySelector('.panel-title,.ev-title')?.innerText||'').trim(),
      card: (()=>{try{return JSON.parse(localStorage.getItem('lingxu.session.v1')||'{}').card||''}catch{return ''}})(),
      evTitle:(pr.querySelector('.ev-title')?.innerText||'').trim(),
      evNext:!!document.getElementById('ev-next'),
      evOpts:[...pr.querySelectorAll('[data-ev]')].length,
      actionOpts:[...pr.querySelectorAll('[data-aopt]')].length,
      overlayAct: (()=>{const e=document.getElementById('act-card'); return e&&!e.hidden?e.innerText.slice(0,80):null})(),
    };
  })()`);
}
async function click(c,sel){
  const rect=await c.evaluate(`(()=>{const el=document.querySelector(${JSON.stringify(sel)}); if(!el) return null; const r=el.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height,vis:r.width>0&&r.height>0};})()`);
  if(!rect||!rect.vis) throw new Error('not visible '+sel+' '+JSON.stringify(rect));
  if(rect.y<2||rect.y>innerHeightPls(rect)){}
  await c.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:rect.x,y:rect.y});
  await c.send('Input.dispatchMouseEvent',{type:'mousePressed',x:rect.x,y:rect.y,button:'left',clickCount:1});
  await c.send('Input.dispatchMouseEvent',{type:'mouseReleased',x:rect.x,y:rect.y,button:'left',clickCount:1});
}
function innerHeightPls(r){ return 10000; }

// ===== Part 1: narrow viewports (use persisted main save) =====
{
  const c = await open(BASE + '/scenes?scene=map');
  await sleep(800);
  // ensure main save exists
  const year0 = (await snapInfo(c)).year;
  for (const [w,h,name] of [[390,844,'30-mobile-390-map-next.png'],[768,1024,'31-tablet-768-map.png'],[820,1180,'32-tablet-820-map.png']]) {
    await c.send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<=820});
    await sleep(900);
    let info = await snapInfo(c);
    // if hour-guide not showing next (e.g. step done), force sync via __hourGuide.refresh
    if (!info.hourGuide) { await c.evaluate(`window.__hourGuide && window.__hourGuide.refresh()`); await sleep(400); info = await snapInfo(c); }
    out['viewport_'+w] = info;
    await c.screenshot(`${OUT}/${name}`);
  }
  // 390 map: click 带我去 and verify panel opens (next step action), then close
  await c.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await sleep(600);
  let info = await snapInfo(c);
  const hasCta = await c.evaluate(`(()=>{const b=document.getElementById('hg-cta'); return b&&b.getBoundingClientRect().width>0?b.innerText:null})()`);
  out.mobile390_cta = hasCta;
  if (hasCta) {
    await click(c,'#hg-cta'); await sleep(900);
    out.mobile390_after_cta = await snapInfo(c);
    await c.key('Escape','Escape',27); await sleep(500);
  }
  // 390 non-map scene gate
  await c.navigate(BASE + '/scenes?scene=gate', 2400);
  await sleep(700);
  out.viewport_390_gate = await snapInfo(c);
  await c.screenshot(`${OUT}/33-mobile-390-gate-next.png`);
  // reset viewport desktop
  await c.send('Emulation.clearDeviceMetricsOverride');
  await sleep(300);
  await close(c);
  out.mainSaveYear = year0;
}

// ===== Part 2: skipped guide + active annual action vs hourglass =====
{
  const c = await open(BASE + '/scenes?scene=map');
  await sleep(900);
  await c.evaluate(`(()=>{const g=JSON.parse(localStorage.getItem('lingxu.guide.v2')||'{"v":2,"skipped":false,"done":false,"seen":false,"step":"craft"}'); g.skipped=true; localStorage.setItem('lingxu.guide.v2',JSON.stringify(g));})()`);
  await c.navigate(BASE + '/scenes?scene=map', 2400);
  await sleep(600);
  let info = await snapInfo(c);
  out.skip_before = {year:info.year, way:info.way, guide:info.guide, guideStep:info.guideStep, hourGuide:info.hourGuide, wayDue: await c.evaluate(`window.__guide && window.__guide.wayDue()`)};
  // perform 2 annual actions (travel) and observe cards
  const actions=[];
  for (let k=0;k<2;k++){
    // if overlay/event open handle first
    for (let g=0; g<15; g++){
      const s = await snapInfo(c);
      if (s.evNext) { await click(c,'#ev-next'); await sleep(500); continue; }
      if (s.evOpts>0) { await click(c,'#panel-root [data-ev="0"]'); await sleep(450); await click(c,'#ev-next'); await sleep(500); continue; }
      if (s.actionOpts>0) { await click(c,'#panel-root [data-aopt]'); await sleep(650); continue; }
      if (s.overlayAct) { await click(c,'#ac-ok'); await sleep(400); continue; }
      break;
    }
    const st0 = await snapInfo(c);
    if (st0.panelOpen) { await c.key('Escape','Escape',27); await sleep(400); }
    try { await click(c,'#dock-actions [data-action="travel"]'); } catch(e){ actions.push({err:e.message}); break; }
    await sleep(450);
    const sa = await snapInfo(c);
    if (sa.actionOpts>0) {
      await click(c,'#panel-root [data-aopt]'); await sleep(650);
      // resolve cards up to 6 steps
      const seenCards=[];
      for (let g=0; g<12; g++){
        const s = await snapInfo(c);
        if (s.evOpts>0 && !s.evNext) { seenCards.push(s.card||s.evTitle); await click(c,'#panel-root [data-ev="0"]'); await sleep(450); continue; }
        if (s.evNext) { await click(c,'#ev-next'); await sleep(500); continue; }
        if (s.overlayAct) { await click(c,'#ac-ok'); await sleep(400); continue; }
        break;
      }
      actions.push({cards:seenCards});
    }
  }
  const after = await snapInfo(c);
  out.skip_active_actions = actions;
  out.skip_after = {year:after.year, way:after.way, guide:after.guide, guideStep:after.guideStep, hourGuide:after.hourGuide, wayDue: await c.evaluate(`window.__guide && window.__guide.wayDue()`)};
  await close(c);
  // hourglass path: reload with yearms=300 and tick until card; see if w_pick appears
  const c2 = await open(BASE + '/scenes?scene=map&yearms=300');
  await sleep(400);
  let found=false, seq=[];
  for (let i=0;i<80 && !found;i++){
    const s = await snapInfo(c2);
    if (s.card === 'w_pick' || /往哪边用力/.test(s.evTitle)) { found=true; out.skip_idle_wpick = s; await c2.screenshot(`${OUT}/34-skipped-way-idle.png`); break; }
    if (s.evOpts>0 && !s.evNext) { seq.push(s.card||s.evTitle); await click(c2,'#panel-root [data-ev="0"]'); await sleep(350); continue; }
    if (s.evNext) { await click(c2,'#ev-next'); await sleep(400); continue; }
    if (s.actionOpts>0) { await click(c2,'#panel-root [data-aopt]'); await sleep(350); continue; }
    if (s.overlayAct) { await click(c2,'#ac-ok'); await sleep(250); continue; }
    await sleep(200);
  }
  out.skip_idle_seq = seq;
  out.skip_idle_found = found;
  await close(c2);
}

// ===== Part 3: identity & card timer pause (?yearms=350) =====
{
  // clear origin storage on a scratch desktop page
  const c0 = await open(BASE + '/');
  await c0.evaluate(`localStorage.clear()`).catch(()=>{});
  await close(c0);
  const c = await open(BASE + '/scenes?first=1&yearms=350');
  await sleep(500);
  await c.evaluate(`window.__hourGuide && window.__hourGuide.reset()`).catch(()=>{});
  const readYear = async()=> await c.evaluate(`(()=>{try{const s=window.__scene.state(); return {year:s.life.year, firstRun:document.body.classList.contains('first-run'), panel:document.getElementById('panel-root').classList.contains('open')};}catch(e){return {err:e.message}}})()`);
  const visFirst = await c.evaluate(`(()=>{const e=document.getElementById('first-run'); return e&&!e.hidden})()`);
  const y0 = await readYear();
  await sleep(2100);
  const y1 = await readYear();
  out.identity_pause = {firstRunVisible:visFirst, y0, y1, paused: y0.year===y1.year};
  await c.screenshot(`${OUT}/35-identity-pause.png`);
  // click gender + go to fate overlay, wait 2.1s, check year
  await c.evaluate(`(()=>{const b=document.querySelector('[data-fr-gender]'); if(b)b.click(); const inp=document.getElementById('fr-name'); if(inp) inp.value='暂停测';})()`);
  await click(c,'#first-run-go'); await sleep(500);
  const y2 = await readYear();
  await sleep(2100);
  const y3 = await readYear();
  out.identity_pause_after_go = {y2, y3, paused: y2.year===y3.year};
  // confirm fate -> origin card, wait 2.1s check year
  const hasFate = await c.evaluate(`!document.getElementById('fate-pick').hidden`);
  if (hasFate) { await click(c,'[data-fp-confirm]'); await sleep(500); }
  const y4 = await readYear();
  await sleep(2100);
  const y5 = await readYear();
  out.card_pause = {y4, y5, paused: y4.year===y5.year, hasEvent: await c.evaluate(`!!document.querySelector('#panel-root .ev-panel')`)};
  await c.screenshot(`${OUT}/36-origin-card-pause.png`);
  await close(c);
}

out.errors = errors;
fs.mkdirSync('/tmp/w606',{recursive:true});
fs.writeFileSync('/tmp/w606/targeted-result.json', JSON.stringify(out,null,2));
console.log(JSON.stringify(out,null,1).slice(0,8000));
