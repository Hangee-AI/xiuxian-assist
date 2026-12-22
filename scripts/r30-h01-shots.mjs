// R-30 W-03：进游戏实拍 16 岁首卡 + 17–19 岁 H-01 副卡卡面（1440 ×3，390 ×1）
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const require=createRequire(import.meta.url); let chromium;
try{({chromium}=require('playwright'));}catch{({chromium}=require('/opt/vm/preinstall/npm-global/lib/node_modules/playwright'));}
const a={}; const av=process.argv.slice(2); for(let i=0;i<av.length;i++){ if(av[i].startsWith('--')) a[av[i].slice(2)]=av[i+1]&&!av[i+1].startsWith('--')?av[++i]:true; }
const BASE=(a.base||'http://127.0.0.1:4180').replace(/\/$/,''); const OUT=a.out||'docs/review/r30-cards/after'; fs.mkdirSync(OUT,{recursive:true});
const browser=await chromium.launch({executablePath:'/usr/local/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
async function enter(page){
  await page.goto(BASE+'/?nointro=1',{waitUntil:'domcontentloaded',timeout:60000});
  await page.waitForSelector('#menu-new',{timeout:30000}); await page.locator('#menu-new').click();
  await page.waitForFunction(()=>location.pathname.includes('panorama')&&!!window.__pano,{timeout:30000});
  await page.waitForFunction(()=>window.__pano&&window.__pano.spots&&window.__pano.spots.some(s=>s.id==='gate'),{timeout:15000});
  await page.evaluate(()=>{const p=window.__pano; p.observe(p.spots.find(s=>s.id==='gate'));});
  await page.waitForSelector('#first-run:not([hidden])',{timeout:30000}); await page.waitForTimeout(200);
  await page.locator('[data-fr-gender]').first().click(); await page.locator('#fr-name').fill('阿青'); await page.locator('#first-run-go').click();
  await page.waitForSelector('#panel-root .ev-panel',{timeout:30000});
  await page.waitForFunction(()=>!document.getElementById('ink-wash')?.classList.contains('on'),{timeout:8000}).catch(()=>{});
  await page.waitForTimeout(600);
}
async function shoot(vp){
  const ctx=await browser.newContext({viewport:{width:vp.w,height:vp.h}}); const page=await ctx.newPage();
  const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  await enter(page);
  const firstTitle=await page.locator('#panel-root .ev-title').innerText();
  await page.screenshot({path:path.join(OUT,`h01-${vp.id}-16-first-card.png`)});
  // finish 16 first card -> fate pick -> skip -> close first-run-next overlay
  await page.locator('#panel-root [data-ev]').first().click();
  await page.waitForSelector('#panel-root .lx-card-done',{timeout:15000});
  await page.waitForTimeout(950);
  await page.locator('#ev-next').click();
  await page.waitForSelector('#fate-pick:not([hidden])',{timeout:20000});
  await page.locator('[data-fp-skip]').click().catch(()=>{});
  await page.waitForTimeout(700);
  await page.evaluate(()=>{ const n=document.getElementById('first-run-next'); if(n) n.hidden=true; document.body.classList.remove('first-run'); });
  await page.waitForTimeout(300);
  const years=vp.id==='1440'?[17,18,19]:[17];
  for(const y of years){
    await page.evaluate((yy)=>{ const l=window.__scene.state().life; l.year=yy; l.origin=l.origin||'qingshi'; l.h01At=0; l.h01SeenN=0; window.__scene.render(); }, y);
    await page.evaluate(()=>window.__scene.card({id:'r30_demo_main', title:'山门只收三个人', body:'执事把名册推到你面前，笔尖悬在纸上的那一行。', opts:[{t:'继续',fx:()=>{}}]}));
    await page.waitForTimeout(450);
    await page.locator('#panel-root [data-ev]').first().click();
    await page.waitForSelector('#panel-root .lx-card-done',{timeout:10000});
    await page.waitForTimeout(950);
    await page.locator('#ev-next').click();
    await page.waitForTimeout(1200);
    const title=await page.locator('#panel-root .ev-title').innerText();
    const isSide=!/山门只收三个人/.test(title);
    await page.screenshot({path:path.join(OUT,`h01-${vp.id}-${y}.png`)});
    console.log(`${vp.id} y${y} title=${title} side=${isSide} first=${firstTitle}`);
    // finish side card option -> result -> next -> close
    await page.locator('#panel-root [data-ev]').first().click().catch(()=>{});
    await page.waitForSelector('#panel-root .lx-card-done',{timeout:8000}).catch(()=>{});
    await page.waitForTimeout(600);
    await page.locator('#ev-next').click().catch(()=>{}); await page.waitForTimeout(900);
    await page.evaluate(()=>window.__scene.close()); await page.waitForTimeout(300);
  }
  console.log(`${vp.id} errs=${errs.length}`);
  await ctx.close();
}
await shoot({id:'1440',w:1440,h:900}); await shoot({id:'390',w:390,h:844});
await browser.close();
