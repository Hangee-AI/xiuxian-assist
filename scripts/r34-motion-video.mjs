#!/usr/bin/env node
// R-34 X-07：首页 2.5D 动效 5s 实拍录屏（1440 / 390）
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require('/opt/vm/preinstall/npm-global/lib/node_modules/playwright')); }
const argv = process.argv.slice(2); const arg = (k,d)=>{const i=argv.indexOf('--'+k);return i>=0&&argv[i+1]?argv[i+1]:d;};
const BASE = arg('base','http://127.0.0.1:4181');
const OUT = arg('out','docs/review/r34-batch1/motion');
fs.mkdirSync(OUT,{recursive:true});
const browser = await chromium.launch({ executablePath:'/usr/local/bin/chromium', args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--mute-audio'] });
for (const vp of [{w:1440,h:900},{w:390,h:844}]) {
  const dir = path.join(OUT, `_raw-${vp.w}`); fs.rmSync(dir,{recursive:true,force:true});
  const ctx = await browser.newContext({ viewport:{width:vp.w,height:vp.h}, serviceWorkers:'block', recordVideo:{dir, size:{width:vp.w,height:vp.h}} });
  const page = await ctx.newPage(); await page.goto(`${BASE}/?nointro=1`,{waitUntil:'domcontentloaded',timeout:90000});
  await page.waitForSelector('#menu-new',{state:'visible',timeout:90000}); await page.waitForTimeout(6000);
  const vid = page.video(); await ctx.close(); const src = await vid.path();
  const dst = path.join(OUT, `home-motion-${vp.w}.webm`); fs.copyFileSync(src,dst); fs.rmSync(dir,{recursive:true,force:true});
  console.log('saved', dst, fs.statSync(dst).size);
}
await browser.close();
