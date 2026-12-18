import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
const BASE='https://xiuxian1-a10.pages.dev';
const OUT='/workspace/repo/docs/review/w6/W6-01';
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
const browser=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const out={};
for (const [label,w,h] of [['1440',1440,900],['390',390,844]]) {
  const ctx=await browser.createBrowserContext();
  const p=await ctx.newPage();
  await p.setViewport({width:w,height:h,deviceScaleFactor:1,isMobile:w<=500,hasTouch:w<=500});
  const cdp=await p.createCDPSession(); await cdp.send('Network.enable'); await cdp.send('Network.setBypassServiceWorker',{bypass:true});
  await p.goto(BASE+'/?nointro=1',{waitUntil:'networkidle2',timeout:60000});
  await p.waitForFunction(()=>!!document.getElementById('title-version')?.textContent.trim(),{timeout:15000});
  await sleep(500);
  // hint close test
  const hintBefore=await p.evaluate(()=>!document.getElementById('title-yujian-hint')?.hidden);
  let hintAfter=null;
  if (hintBefore && await p.$('#title-yujian-close')) { await p.click('#title-yujian-close'); await sleep(300); hintAfter=await p.evaluate(()=>document.getElementById('title-yujian-hint')?.hidden); }
  // settings toggles
  await p.click('#menu-settings'); await p.waitForSelector('#panel-root.open .panel',{timeout:8000}); await sleep(300);
  const setInfo=await p.evaluate(()=>{
    const t=document.querySelector('#panel-root').innerText;
    return {controls:{ scale:[...document.querySelectorAll('#set-scale button')].map(b=>({t:b.textContent.trim(),on:b.classList.contains('on')})), contrast:!!document.querySelector('[data-toggle="highContrast"]'), motion:!!document.querySelector('[data-toggle="reduceMotion"]'), keybinds:document.querySelectorAll('[data-kbind]').length, digits:document.querySelectorAll('[data-dbind]').length, volume:!!document.querySelector('#set-volume'), mute:!!document.querySelector('[data-audio-mute]'), fullscreen:!!document.querySelector('#set-full') }, dims:{innerW:innerWidth,scrollW:document.documentElement.scrollWidth} };
  });
  await p.click('#set-scale [data-scale="xlarge"]'); await sleep(150);
  const afterFs=await p.evaluate(()=>({fs:document.documentElement.dataset.fs,panelFs:getComputedStyle(document.documentElement).getPropertyValue('--panel-fs').trim(),stored:JSON.parse(localStorage.getItem('lingxu.settings.v1')||'{}').textScale}));
  await p.click('[data-toggle="highContrast"]'); await sleep(150);
  const afterContrast=await p.evaluate(()=>({contrast:document.documentElement.dataset.contrast||null}));
  await p.click('[data-toggle="reduceMotion"]'); await sleep(150);
  const afterMotion=await p.evaluate(()=>({motion:document.documentElement.dataset.motion||null}));
  await p.keyboard.press('Escape'); await sleep(300);
  // legal panel screenshot
  await p.click('#legal-age-badge'); await p.waitForSelector('#panel-root.open .panel',{timeout:8000}); await sleep(350);
  const legalInfo=await p.evaluate(()=>{
    const t=document.querySelector('#panel-root').innerText;
    return {title:document.querySelector('#panel-root .panel-title')?.textContent.trim(), todos:(t.match(/TODO\(用户填写\)/g)||[]).length, snippet:t.replace(/\s+/g,' ').slice(0,500), dims:{innerW:innerWidth,scrollW:document.documentElement.scrollWidth}};
  });
  await p.screenshot({path:`${OUT}/02b-legal-${label}.png`});
  out[label]={hintBefore,hintAfter,settings:setInfo,afterFs,afterContrast,afterMotion,legal:legalInfo};
  await ctx.close();
}
await browser.close();
fs.writeFileSync('/tmp/tools/w6_extra_results.json',JSON.stringify(out,null,2));
console.log(JSON.stringify(out,null,2));
