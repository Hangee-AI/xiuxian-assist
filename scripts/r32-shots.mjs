// R-32 正式 before/after 对照截图（1440 & 390，10 主题：首页/全景/舆图/门在雾里/第一笔/事件/试炼/账本/大限/结局）
// usage: node scripts/r32-shots.mjs --base http://127.0.0.1:4181 --out docs/review/r32-a/after --mode after
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const require=createRequire(import.meta.url); let chromium;
try{({chromium}=require('playwright'));}catch{({chromium}=require('/opt/vm/preinstall/npm-global/lib/node_modules/playwright'));}
const a={}; const av=process.argv.slice(2); for(let i=0;i<av.length;i++){ if(av[i].startsWith('--')) a[av[i].slice(2)]=av[i+1]&&!av[i+1].startsWith('--')?av[++i]:true; }
const BASE=(a.base||'http://127.0.0.1:4181').replace(/\/$/,''); const OUT=a.out||'docs/review/r32-a/after'; const MODE=a.mode||'after';
fs.mkdirSync(OUT,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/local/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
const sleep=(p,ms)=>p.waitForTimeout(ms);
const shot=async(page,vp,step,name)=>{ const f=path.join(OUT,`${MODE}-${vp.id}-${step}-${name}.png`); await page.screenshot({path:f}); return f; };
async function closePanel(page){ await page.keyboard.press('Escape'); await sleep(page,250); if(await page.locator('#panel-root.open').count()){ await page.evaluate(()=>window.__scene?.close?.()); await sleep(page,250);} }
async function run(vp){
  const ctx=await browser.newContext({viewport:{width:vp.w,height:vp.h},deviceScaleFactor:1});
  const page=await ctx.newPage(); const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  // 01 首页
  await page.goto(BASE+'/?nointro=1',{waitUntil:'domcontentloaded',timeout:90000});
  await page.waitForSelector('#menu-new',{timeout:45000}); await sleep(page,1100);
  await shot(page,vp,'01','home');
  const homeInfo=await page.evaluate(()=>({ver:document.getElementById('title-version')?.textContent||'',bg:document.querySelector('#title-bg img')?.getAttribute('src')||'',titleA3:window.__titleA3?.version||'',bgId:window.__titleA3?.bgId||'',news:document.getElementById('menu-news')?.textContent||''}));
  console.log('HOME',vp.id,MODE,JSON.stringify(homeInfo));
  // 02 全景 + 身份门
  await page.locator('#menu-new').click();
  await page.waitForFunction(()=>location.pathname.includes('panorama')&&!!window.__pano,{timeout:60000});
  await sleep(page,800);
  for(const sk of ['#intro-tap-skip','#intro-skip']){
    if(await page.locator(sk+':visible').count()){ await page.locator(sk).click(); await sleep(page,500); break; }
  }
  // R-32 把山门身份提前到全景；rc.11 基线仍在 scenes 首局问身份
  let ggOn=false;
  if(MODE==='after'){
    await page.waitForSelector('#gender-gate.on',{timeout:20000}); ggOn=true; await sleep(page,350);
    await page.locator('[data-gender="女"]').click(); await page.locator('#gg-input').fill('阿青'); await page.locator('#gg-go').click();
    await page.waitForFunction(()=>!document.getElementById('gender-gate')?.classList.contains('on'),{timeout:12000});
  } else {
    ggOn=await page.locator('#gender-gate.on').isVisible().catch(()=>false);
    if(ggOn){ await page.locator('[data-gender="女"]').click(); await page.locator('#gg-input').fill('阿青'); await page.locator('#gg-go').click(); await sleep(page,700); }
  }
  await sleep(page,700);
  await shot(page,vp,'02','panorama');
  // 叩门 → 第一笔
  await page.evaluate(()=>{const p=window.__pano; p.observe(p.spots.find(s=>s.id==='gate'));});
  if(!ggOn){
    await page.waitForSelector('#first-run:not([hidden])',{timeout:45000}); await sleep(page,350);
    await page.locator('[data-fr-gender]').first().click(); await page.locator('#fr-name').fill('阿青'); await page.locator('#first-run-go').click();
  }
  await page.waitForFunction(()=>!!document.querySelector('#panel-root .ev-panel'),{timeout:60000}); await sleep(page,900);
  await shot(page,vp,'03','first-card');
  console.log('FIRSTCARD',vp.id,MODE,JSON.stringify(await page.evaluate(()=>({title:document.querySelector('#panel-root .ev-title')?.innerText||'',vn:!!document.querySelector('#panel-root .ev-vn'),origin:!!document.querySelector('#panel-root .ev-vn-origin'),portrait:!!document.querySelector('.ev-vn-portrait img'),opts:[...document.querySelectorAll('#panel-root [data-ev],#panel-root [data-op-shake]')].map(e=>e.innerText.trim()).slice(0,5)}))));
  // 出身摇签 → 结果 → 命格单签 → 上舆图
  await page.locator('[data-op-shake]').click(); await page.waitForSelector('[data-op-go]',{timeout:5000}); await page.locator('[data-op-go]').click();
  await page.waitForSelector('#panel-root .lx-card-done',{timeout:20000}); await page.locator('#ev-next').click();
  await page.waitForFunction(()=>{const el=document.getElementById('fate-pick'); return el&&!el.hidden&&el.dataset.mode==='tube';},{timeout:15000});
  await page.locator('[data-fp-draw]').click(); await page.waitForSelector('[data-fp-confirm]',{timeout:5000}); await page.locator('[data-fp-confirm]').click();
  await page.waitForSelector('#first-run-next:not([hidden])',{timeout:8000}); await page.locator('#first-run-next-go').click();
  await sleep(page,2200);
  if(!(await page.evaluate(()=>document.getElementById('spots')?.dataset.scene==='map'))){
    // rc.11 首局落点是广场；同一存档直接进舆图截图，新旧两边同主题对照
    await page.goto(BASE+'/scenes.html?scene=map&nointro=1',{waitUntil:'domcontentloaded',timeout:60000});
    await page.waitForFunction(()=>!!window.__scene,{timeout:30000});
    await sleep(page,2200);
  }
  await page.waitForFunction(()=>document.getElementById('spots')?.dataset.scene==='map'&&!document.getElementById('map-dock')?.hidden,{timeout:15000}); await sleep(page,1200);
  if(MODE==='before'){
    let clicks=0;
    for(let i=0;i<4;i++){
      const g=await page.evaluate(()=>{const el=document.getElementById('hour-guide'); return el&&!el.hidden?{mode:el.dataset.mode||'',html:el.innerText.slice(0,30)}:null;});
      if(!g) break;
      await page.evaluate(()=>document.querySelector('#hour-guide .hg-x')?.click());
      clicks++; await sleep(page,700);
    }
    console.log('GUIDE_CLOSED',vp.id,clicks,await page.evaluate(()=>{const el=document.getElementById('hour-guide');return el?el.hidden:true;}));
  }
  await shot(page,vp,'04','map');
  const mapInfo=await page.evaluate(()=>({spots:document.querySelectorAll('#spots .spot').length,withAct:document.querySelectorAll('#spots .spot[data-act]').length,tools:document.querySelectorAll('#dock-tools [data-dock-tool]').length,label:(document.querySelector('#spots .spot[data-act="plaza"]')?.innerText||'').replace(/\s+/g,' ').trim(),scene:document.getElementById('spots')?.dataset.scene||''}));
  console.log('MAP',vp.id,MODE,JSON.stringify(mapInfo));
  // 05 门在雾里（修行路线卡）
  await page.evaluate(()=>{ const ev=(window.__scene.events()||[]).find(e=>e.id==='wx_sword_3'); if(ev) window.__scene.card(ev,()=>{},()=>{}); return !!ev; });
  await page.waitForFunction(()=>/门在雾里/.test(document.querySelector('#panel-root .ev-title')?.innerText||''),{timeout:10000}); await sleep(page,900);
  await shot(page,vp,'05','door-fog');
  console.log('DOOR',vp.id,MODE,JSON.stringify(await page.evaluate(()=>({vn:!!document.querySelector('#panel-root .ev-vn'),wayVn:!!document.querySelector('#panel-root .ev-vn.way-vn'),oldCard:!!document.querySelector('#panel-root .yc-card'),portrait:!!document.querySelector('.ev-vn-portrait img'),portraitSrc:document.querySelector('.ev-vn-portrait img')?.getAttribute('src')||'',opts:document.querySelectorAll('#panel-root .ev-vn-opts .lx-opt').length,optsBox:document.querySelector('#panel-root .ev-vn-opts')?.getBoundingClientRect().toJSON?.()||null}))));
  await closePanel(page);
  // 06 事件（w75_zongzhu，有旧立绘 who 兜底）
  await page.evaluate(()=>{ const ev=(window.__scene.events()||[]).find(e=>e.id==='w75_zongzhu'); if(ev) window.__scene.card(ev,()=>{},()=>{}); return !!ev; });
  await page.waitForFunction(()=>/主殿阶下/.test(document.querySelector('#panel-root .ev-title')?.innerText||''),{timeout:10000}); await sleep(page,900);
  await shot(page,vp,'06','event');
  console.log('EVENT',vp.id,MODE,JSON.stringify(await page.evaluate(()=>({vn:!!document.querySelector('#panel-root .ev-vn'),portrait:!!document.querySelector('.ev-vn-portrait img'),portraitSrc:document.querySelector('.ev-vn-portrait img')?.getAttribute('src')||''}))));
  await closePanel(page);
  // 07 账本（ch1_coal ledger）
  await page.evaluate(()=>{ window.__scene.card({ id:'lg_demo_coal', ledger:1, ledgerKindName:'恩', ledgerWho:'炭房老孙', ledgerNote:'冬至那晚你把炭留给了老孙', kicker:'因果 · 恩', sig:true, scene:'gate', title:'冬至的账', body:'冬至前夜，炭房的炭只剩最后一块。老孙把炭夹到你炉边，自己屋里没生火。你说你那边还有，他说：「熬一夜就过去了。」他咳了两声，把门带上了。', opts:[{t:'把炭留给他',res:'你把炭放回他门口，没敲门。第二天一早，他那屋的烟囱冒了烟。',fx:()=>{}},{t:'抱走，说明年补他一炉',res:'你抱着炭回屋，走前说：明年我替你烧一炉。',fx:()=>{}}] },()=>{},()=>{}); });
  await page.waitForFunction(()=>/冬至的账/.test(document.querySelector('#panel-root .ev-title')?.innerText||''),{timeout:10000}); await sleep(page,900);
  await shot(page,vp,'07','ledger');
  console.log('LEDGER',vp.id,MODE,JSON.stringify(await page.evaluate(()=>({vn:!!document.querySelector('#panel-root .ev-vn'),ledgerMark:!!document.querySelector('.ledger-mark'),opts:document.querySelectorAll('#panel-root .ev-vn-opts .lx-opt').length}))));
  await closePanel(page);
  // 08 试炼（试炼斗法）
  await page.evaluate(()=>{ window.__scene.cardDuel({}); });
  await page.waitForSelector('#card-duel.on',{timeout:10000}); await sleep(page,900);
  await shot(page,vp,'08','trial');
  console.log('TRIAL',vp.id,MODE,JSON.stringify(await page.evaluate(()=>({duel:!!document.querySelector('#card-duel.on'),title:document.querySelector('#card-duel .cd-title,#card-duel h2,#card-duel')?.innerText?.replace(/\s+/g,' ').slice(0,80)||''}))));
  // 打完这场（点可用招式直到结算）再「收起」，回到舆图
  for(let i=0;i<14;i++){
    if(await page.locator('#card-duel [data-cd-close]').count()) break;
    const clicked=await page.evaluate(()=>{ const b=document.querySelector('#card-duel [data-cd]:not([disabled])'); if(!b) return false; b.click(); return true; });
    await sleep(page,260);
    if(!clicked) break;
  }
  if(await page.locator('#card-duel [data-cd-close]').count()) await page.evaluate(()=>document.querySelector('#card-duel [data-cd-close]')?.click());
  await sleep(page,450);
  await page.evaluate(()=>{ if(document.querySelector('#card-duel.on')&&!document.querySelector('#card-duel [data-cd-close]')) document.getElementById('card-duel')?.classList.remove('on'); });
  // 09 大限（如出现心魔三问，点跳过）
  await page.evaluate(()=>window.__scene.death());
  await sleep(page,500);
  if(await page.locator('#panel-root #hq-skip').isVisible().catch(()=>false)){ await page.evaluate(()=>document.getElementById('hq-skip')?.click()); await sleep(page,800); }
  await page.waitForFunction(()=>!!document.querySelector('#panel-root .lx-final,#panel-root .ev-panel'),{timeout:12000}); await sleep(page,900);
  await shot(page,vp,'09','death');
  console.log('DEATH',vp.id,MODE,JSON.stringify(await page.evaluate(()=>({title:(document.querySelector('#panel-root .lx-sheet-title,#panel-root .ev-title')?.innerText||'').slice(0,40),reborn:!!document.querySelector('#reborn'),html:(document.getElementById('panel-root')?.innerText||'').replace(/\s+/g,' ').slice(0,100)}))));
  // 10 结局（departed → 离山结局页）
  await page.evaluate(()=>{ const s=window.__scene.state(); const l=s.life||(s.life={}); l.year=70; l.story=l.story||{}; l.story.flags=l.story.flags||{}; l.story.flags.departed=1; window.__scene.death(); });
  await sleep(page,500);
  if(await page.locator('#panel-root #hq-skip').isVisible().catch(()=>false)){ await page.evaluate(()=>document.getElementById('hq-skip')?.click()); await sleep(page,800); }
  await page.waitForFunction(()=>!!document.querySelector('#panel-root .lx-final,#panel-root .ev-panel'),{timeout:12000}); await sleep(page,1000);
  await shot(page,vp,'10','ending');
  console.log('ENDING',vp.id,MODE,JSON.stringify(await page.evaluate(()=>({title:(document.querySelector('#panel-root .lx-sheet-title,#panel-root .ev-title')?.innerText||'').slice(0,40),chap:!!document.querySelector('.ec-seal'),html:(document.getElementById('panel-root')?.innerText||'').replace(/\s+/g,' ').slice(0,120)}))));
  console.log('DONE',vp.id,MODE,'errs='+errs.length,errs.slice(0,3).join(' | '));
  await ctx.close();
}
for(const vp of [{id:'1440',w:1440,h:900},{id:'390',w:390,h:844}]) await run(vp);
await browser.close();
