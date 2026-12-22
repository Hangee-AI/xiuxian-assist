// R-29 visible evidence shots: title / news / H-01 side card after a year-17 main card.
// usage: node scripts/r29-shots.mjs --base http://127.0.0.1:4178 --out docs/review/r29-batch1 --tag after
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require('/opt/vm/preinstall/npm-global/lib/node_modules/playwright')); }
const a = {}; const av = process.argv.slice(2); for (let i=0;i<av.length;i++){ if(av[i].startsWith('--')) a[av[i].slice(2)] = av[i+1] && !av[i+1].startsWith('--') ? av[++i] : true; }
const BASE=(a.base||'http://127.0.0.1:4178').replace(/\/$/,''); const OUT=a.out||'docs/review/r29-batch1'; const TAG=a.tag||'after';
fs.mkdirSync(OUT,{recursive:true});
const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN||'/usr/local/bin/chromium', args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage'] });
const log=[];
for (const vp of [{id:'1440',w:1440,h:900},{id:'390',w:390,h:844}]) {
  if (TAG==='before' && vp.id==='390') continue;
  const page=await browser.newPage({viewport:{width:vp.w,height:vp.h}});
  const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  await page.goto(BASE+'/index.html',{waitUntil:'domcontentloaded',timeout:40000});
  for(let i=0;i<90;i++){ if(await page.evaluate(()=>document.getElementById('lx-boot')?.classList.contains('done')).catch(()=>false)) break; await page.waitForTimeout(1000); }
  await page.waitForTimeout(1200);
  await page.screenshot({path:path.join(OUT,`${TAG}-${vp.id}-01-title.png`)});
  if (await page.locator('#menu-news').count()) {
    await page.locator('#menu-news').click(); await page.waitForTimeout(700);
    await page.screenshot({path:path.join(OUT,`${TAG}-${vp.id}-02-news.png`)});
    log.push(`${vp.id} news panel textLen=${(await page.locator('body').innerText()).length}`);
    await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  }
  // year-17 main card -> continue -> H-01 side (rc.9) / map (rc.8)
  if (!(await page.evaluate(() => !!window.__scene))) {
    await page.locator('#menu-new').click().catch(()=>{});
    await page.waitForTimeout(2500);
  }
  if (await page.evaluate(() => !!window.__scene)) {
    await page.evaluate(() => {
      const st = window.__scene.state(); const l = st.life;
      if (l) { l.year = 17; l.origin = l.origin || 'qingshi'; l.h01At = 0; l.h01SeenN = 0; }
    });
    await page.evaluate(() => window.__scene.card({ id:'r29_demo_main', title:'山门只收三个人', text:'执事把名册推到你面前，笔尖悬在纸上的那一行。', opts:[{ t:'继续', fx:()=>{} }] }));
    await page.waitForTimeout(700);
    await page.screenshot({path:path.join(OUT,`${TAG}-${vp.id}-03-year17-main.png`)});
    const btn = page.locator('button').filter({ hasText: /^(继续|继续 ·|往下|收起)$/ }).last();
    if (await btn.count()) await btn.click().catch(()=>{});
    await page.waitForTimeout(900);
    await page.screenshot({path:path.join(OUT,`${TAG}-${vp.id}-04-after-main.png`)});
  } else { log.push(`${vp.id} __scene not mounted on title`); }
  log.push(`${vp.id} errs=${errs.length} ${errs.slice(0,2).join('|')}`);
  await page.close();
}
await browser.close();
console.log(log.join('\n'));
