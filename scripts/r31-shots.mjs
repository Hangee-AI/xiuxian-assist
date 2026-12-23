// R-31 首页/等待页/前5分钟 before/after 截图（1440 & 390）
// usage: node scripts/r31-shots.mjs --base https://... --out dir --mode before|after
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const require=createRequire(import.meta.url); let chromium;
try{({chromium}=require('playwright'));}catch{({chromium}=require('/opt/vm/preinstall/npm-global/lib/node_modules/playwright'));}
const a={}; const av=process.argv.slice(2); for(let i=0;i<av.length;i++){ if(av[i].startsWith('--')) a[av[i].slice(2)]=av[i+1]&&!av[i+1].startsWith('--')?av[++i]:true; }
const BASE=(a.base||'http://127.0.0.1:4181').replace(/\/$/,''); const OUT=a.out||'docs/review/r31-a/after'; const MODE=a.mode||'after';
fs.mkdirSync(OUT,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/local/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
const sleep=(p,ms)=>p.waitForTimeout(ms);
async function titleAndWait(page,vp,suf){
  await page.goto(BASE+'/?nointro=0',{waitUntil:'domcontentloaded',timeout:90000});
  await page.waitForSelector('#menu-new',{timeout:45000});
  await sleep(page,900);
  await page.screenshot({path:path.join(OUT,`${suf}-${vp.id}-01-home.png`)});
  const info=await page.evaluate(()=>({ver:window.__titleA3?.version||'',frames:window.__titleA3?.frames||[],bg:document.querySelector('.title-v3-art')?.getAttribute('src')||'',motion:document.querySelector('.title-bg-motion')?.getAttribute('src')||'',mored:!document.getElementById('title-secondary')?.hidden,news:document.getElementById('menu-news')?.textContent||'',buttons:[...document.querySelectorAll('.title-menu .title-item,#menu-more,#menu-news')].map(e=>e.textContent.trim()).length}));
  console.log('TITLE',vp.id,suf,JSON.stringify(info));
  await page.locator('#menu-new').click();
  await sleep(page,700);
  let waitInfo={oldFlow:true};
  try{ waitInfo=await page.evaluate(()=>({v2:!!document.getElementById('lx-wait-v2'),wait:!!window.__lxWait,path:location.pathname,pano:!!window.__pano,img:document.querySelector('#lx-wait-v2 .wx-frame.on img')?.getAttribute('src')||'',tip:document.getElementById('wx-tip')?.textContent||''})); }catch(e){ waitInfo={oldFlowNav:true,path:'navigating'}; }
  console.log('WAIT',vp.id,suf,JSON.stringify(waitInfo));
  try{ await page.screenshot({path:path.join(OUT,`${suf}-${vp.id}-02-wait.png`)}); }catch(e){}
  await sleep(page,2200);
}
async function run(vp){
  const suf=MODE; const ctx=await browser.newContext({viewport:{width:vp.w,height:vp.h}}); const page=await ctx.newPage(); const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  await titleAndWait(page,vp,suf);
  // 前5分钟：跳过开场视频，从山门全景进
  await page.goto(BASE+'/?nointro=1',{waitUntil:'domcontentloaded',timeout:90000});
  await page.waitForSelector('#menu-new',{timeout:45000}); await sleep(page,500);
  await page.locator('#menu-new').click();
  await page.waitForFunction(()=>location.pathname.includes('panorama')&&!!window.__pano,{timeout:60000});
  await page.waitForFunction(()=>window.__pano&&window.__pano.spots&&window.__pano.spots.some(s=>s.id==='gate'),{timeout:30000});
  if(MODE==='after'){
    await page.waitForSelector('#gender-gate.on',{timeout:30000}); await sleep(page,350);
    await page.screenshot({path:path.join(OUT,`${suf}-${vp.id}-03-identity-gate.png`)});
    await page.locator('[data-gender="女"]').click();
    await page.locator('#gg-input').fill('阿青');
    await page.locator('#gg-go').click();
    await sleep(page,900);
    await page.evaluate(()=>{const p=window.__pano; p.observe(p.spots.find(s=>s.id==='gate'));});
    await page.waitForSelector('#panel-root .ev-panel',{timeout:90000});
    await sleep(page,900);
    await page.screenshot({path:path.join(OUT,`${suf}-${vp.id}-04-first-card-origin.png`)});
    const cardInfo=await page.evaluate(()=>({title:document.querySelector('#panel-root .ev-title')?.innerText||'',hasVN:!!document.querySelector('#panel-root .ev-vn'),portrait:!!document.querySelector('.ev-vn-portrait img'),shake:!!document.querySelector('[data-op-shake]'),slots:document.querySelectorAll('.op-slot').length,locked:document.querySelectorAll('.op-slot.locked').length}));
    console.log('CARD',vp.id,suf,JSON.stringify(cardInfo));
    await page.locator('[data-op-shake]').click(); await sleep(page,500);
    await page.screenshot({path:path.join(OUT,`${suf}-${vp.id}-05-origin-drawn.png`)});
    await page.locator('[data-op-go]').click();
    await page.waitForSelector('#panel-root .lx-card-done',{timeout:30000}); await sleep(page,1100);
    await page.screenshot({path:path.join(OUT,`${suf}-${vp.id}-06-first-result.png`)});
    console.log('RESULT',vp.id,suf,await page.evaluate(()=>({title:document.querySelector('#panel-root .ev-title')?.innerText||'',hasVN:!!document.querySelector('.ev-vn-result')})));
    await page.locator('#ev-next').click(); await sleep(page,900);
    const fateVisible=await page.evaluate(()=>{const el=document.getElementById('fate-pick'); return !!(el&&!el.hidden&&!el.classList.contains('off'));});
    if(fateVisible){
      await page.screenshot({path:path.join(OUT,`${suf}-${vp.id}-07-fate-tube.png`)});
      await page.locator('[data-fp-draw]').click(); await sleep(page,500);
      await page.screenshot({path:path.join(OUT,`${suf}-${vp.id}-08-fate-slip.png`)});
      console.log('FATE',vp.id,suf,await page.evaluate(()=>({cards:document.querySelectorAll('#fate-pick .fate-card').length,drawn:document.getElementById('fate-pick')?.dataset.drawn||'',confirm:!!document.querySelector('[data-fp-confirm]')})));
    } else console.log('FATE',vp.id,suf,'not-visible');
  } else {
    await page.evaluate(()=>{const p=window.__pano; p.observe(p.spots.find(s=>s.id==='gate'));});
    await page.waitForSelector('#first-run:not([hidden])',{timeout:90000}); await sleep(page,350);
    await page.screenshot({path:path.join(OUT,`${suf}-${vp.id}-03-identity-firstrun.png`)});
    await page.locator('[data-fr-gender]').first().click(); await page.locator('#fr-name').fill('阿青'); await page.locator('#first-run-go').click();
    await page.waitForFunction(()=>!(document.getElementById('fate-pick')?.hidden)||!!document.querySelector('#panel-root .ev-panel'),{timeout:30000});
    const fv=await page.evaluate(()=>{const el=document.getElementById('fate-pick'); return !!(el&&!el.hidden);});
    if(fv){ await sleep(page,500); await page.screenshot({path:path.join(OUT,`${suf}-${vp.id}-04-fate-old.png`)}); const fc=page.locator('#fate-pick .fate-card').first(); if(await fc.count()) await fc.click(); await sleep(page,300); const cb=page.locator('[data-fp-confirm]'); if(await cb.count()) await cb.click(); await sleep(page,500); }
    await page.waitForSelector('#panel-root .ev-panel',{timeout:30000}); await sleep(page,800);
    await page.screenshot({path:path.join(OUT,`${suf}-${vp.id}-05-first-card-old.png`)});
    console.log('CARD',vp.id,suf,await page.evaluate(()=>({title:document.querySelector('#panel-root .ev-title')?.innerText||'',hasVN:!!document.querySelector('.ev-vn'),opts:document.querySelectorAll('#panel-root [data-ev]').length})));
    const opt=page.locator('#panel-root [data-ev]').first(); await opt.click();
    await page.waitForSelector('#panel-root .lx-card-done',{timeout:30000}); await sleep(page,1000);
    await page.screenshot({path:path.join(OUT,`${suf}-${vp.id}-06-first-result-old.png`)});
  }
  console.log('DONE',vp.id,suf,'errs='+errs.length,errs.slice(0,2).join(' | '));
  await ctx.close();
}
for(const vp of [{id:'1440',w:1440,h:900},{id:'390',w:390,h:844}]) await run(vp);
await browser.close();
