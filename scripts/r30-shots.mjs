// R-30 W-01/W-02 before/after screenshots（1440/390，默认/悬停/按下/结果/reduced-motion）
// usage: node scripts/r30-shots.mjs --base http://127.0.0.1:4180 --out docs/review/r30-cards/after --tag after
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const require=createRequire(import.meta.url); let chromium;
try{({chromium}=require('playwright'));}catch{({chromium}=require('/opt/vm/preinstall/npm-global/lib/node_modules/playwright'));}
const a={}; const av=process.argv.slice(2); for(let i=0;i<av.length;i++){ if(av[i].startsWith('--')) a[av[i].slice(2)]=av[i+1]&&!av[i+1].startsWith('--')?av[++i]:true; }
const BASE=(a.base||'http://127.0.0.1:4180').replace(/\/$/,''); const OUT=a.out||'docs/review/r30-cards/after'; const TAG=a.tag||'after';
fs.mkdirSync(OUT,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/local/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
async function enter(page){
  await page.goto(BASE+'/?nointro=1',{waitUntil:'domcontentloaded',timeout:60000});
  await page.waitForSelector('#menu-new',{timeout:30000}); await page.locator('#menu-new').click();
  await page.waitForFunction(()=>location.pathname.includes('panorama')&&!!window.__pano,{timeout:30000});
  await page.waitForFunction(()=>window.__pano&&window.__pano.spots&&window.__pano.spots.some(s=>s.id==='gate'),{timeout:15000});
  await page.evaluate(()=>{const p=window.__pano; p.observe(p.spots.find(s=>s.id==='gate'));});
  await page.waitForSelector('#first-run:not([hidden])',{timeout:90000}); await page.waitForTimeout(250);
  await page.locator('[data-fr-gender]').first().click();
  await page.locator('#fr-name').fill('阿青');
  await page.locator('#first-run-go').click();
  await page.waitForSelector('#panel-root .ev-panel',{timeout:60000});
  await page.waitForFunction(()=>!document.getElementById('ink-wash')?.classList.contains('on'),{timeout:8000}).catch(()=>{});
  await page.waitForTimeout(700);
}
async function run(vp, reduced){
  const ctx=await browser.newContext({viewport:{width:vp.w,height:vp.h}});
  const page=await ctx.newPage(); const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  if (reduced) await ctx.addInitScript(()=>{ try{localStorage.setItem('lingxu.settings.v1',JSON.stringify({reduceMotion:true}));}catch{} });
  await enter(page);
  const suf=reduced?'-reduced':'';
  await page.screenshot({path:path.join(OUT,`${TAG}-${vp.id}-01-card-default${suf}.png`)});
  if(!reduced){
    const opt=page.locator('#panel-root [data-ev]').first();
    await opt.hover(); await page.waitForTimeout(260);
    await page.screenshot({path:path.join(OUT,`${TAG}-${vp.id}-02-card-hover.png`)});
    const box=await opt.boundingBox();
    if(box){ await page.mouse.move(box.x+box.width/2,box.y+box.height/2); await page.mouse.down(); await page.waitForTimeout(120);
      await page.screenshot({path:path.join(OUT,`${TAG}-${vp.id}-03-card-active.png`)}); await page.mouse.up(); }
    else await opt.click();
  } else { await page.locator('#panel-root [data-ev]').first().click(); }
  await page.waitForSelector('#panel-root .lx-card-done',{timeout:20000});
  await page.waitForTimeout(reduced?300:1100);
  await page.screenshot({path:path.join(OUT,`${TAG}-${vp.id}-04-result${suf}.png`)});
  const info=await page.evaluate(()=>({title:document.querySelector('#panel-root .ev-title')?.innerText||'',chips:document.querySelectorAll('#panel-root .lx-chip').length,hasNext:!!document.getElementById('ev-next')}));
  console.log(`${TAG} ${vp.id}${suf} errs=${errs.length} ${JSON.stringify(info)}`);
  await ctx.close();
}
for(const vp of [{id:'1440',w:1440,h:900},{id:'390',w:390,h:844}]) await run(vp,false);
if(a.reduced) await run({id:'1440',w:1440,h:900},true);
await browser.close();
