// R25 评审页冒烟：ui-r25-review.html（在线或本地 base）+ 美术样张页图片加载
// 用法：node scripts/qa-r25-review.mjs --base https://xiuxian1-a10.pages.dev --out docs/review/rc8-qa/r25-review.json
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require('/opt/vm/preinstall/npm-global/lib/node_modules/playwright')); }
import path from 'node:path';
const args = {}; const av = process.argv.slice(2); for (let i=0;i<av.length;i++){ if(!av[i].startsWith('--')) continue; const k=av[i].slice(2); if(av[i+1] && !av[i+1].startsWith('--')){ args[k]=av[++i]; } else { const eq=k.indexOf('='); if(eq>0){ args[k.slice(0,eq)]=k.slice(eq+1); } else args[k]=true; } }
const BASE = (args.base || 'http://127.0.0.1:4173').replace(/\/$/, '');
const OUT = args.out || 'docs/review/rc8-qa/r25-review.json';
const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || '/usr/local/bin/chromium', args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage', '--mute-audio'] });
const checks = [];
const check = (name, ok, info='') => checks.push({ name, ok: !!ok, info: String(info) });
for (const vp of [{ id:'1440', w:1440, h:900 }, { id:'390', w:390, h:844 }]) {
  const page = await browser.newPage({ viewport: { width: vp.w, height: vp.h } });
  const errs = [];
  page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('response', r => { if (r.status() >= 400) errs.push(`HTTP ${r.status()} ${r.url()}`); });
  const res = await page.goto(BASE + '/ui-r25-review.html', { waitUntil: 'domcontentloaded', timeout: 30000 });
  check(`${vp.id} 评审页 200`, res && res.status() === 200, res && res.status());
  await page.waitForTimeout(800);
  const f0 = await page.locator('#frame').getAttribute('src');
  await page.locator('#dir-bar button[data-dir="B"]').click();
  await page.waitForTimeout(250);
  const f1 = await page.locator('#frame').getAttribute('src');
  await page.locator('#scr-bar button[data-screen="map"]').click();
  await page.waitForTimeout(250);
  const f2 = await page.locator('#frame').getAttribute('src');
  check(`${vp.id} 切 B 方向 iframe 更新`, f1.includes('dir=B'), f1);
  check(`${vp.id} 切舆图 iframe 更新`, f2.includes('screen=map') && f2.includes('dir=B'), f2);
  const frame = await (await page.locator('#frame').elementHandle()).contentFrame();
  let frText = '';
  for (let i = 0; i < 40; i++) {
    frText = await frame.locator('body').innerText().catch(() => '');
    if (frText.trim().length > 10) break;
    await page.waitForTimeout(400);
  }
  check(`${vp.id} 原型 iframe 渲染非空`, frText.trim().length > 10, frText.slice(0, 40).replace(/\s+/g, ' '));
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check(`${vp.id} 无横向溢出`, overflow <= 2, 'overflow=' + overflow);
  // 原型直接打开（非 embed）
  const p2 = await browser.newPage({ viewport: { width: vp.w, height: vp.h } });
  p2.on('pageerror', e => errs.push('proto pageerror: ' + e.message));
  const r2 = await p2.goto(BASE + '/ui-r25.html?dir=B&screen=notes', { waitUntil: 'domcontentloaded', timeout: 30000 });
  check(`${vp.id} 原型说明屏 200`, r2 && r2.status() === 200, r2 && r2.status());
  await p2.waitForTimeout(500);
  const bodyLen = (await p2.locator('body').innerText()).trim().length;
  check(`${vp.id} 原型说明屏有内容`, bodyLen > 30, 'len=' + bodyLen);
  check(`${vp.id} 无 console/HTTP/页面错误`, errs.length === 0, errs.slice(0, 4).join(' | '));
  await p2.close();
  await page.close();
}
const pass = checks.filter(c => c.ok).length, fail = checks.length - pass;
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify({ base: BASE, at: new Date().toISOString(), pass, fail, checks }, null, 2));
for (const c of checks) console.log((c.ok ? 'PASS' : 'FAIL') + ' ' + c.name + (c.info ? ' · ' + c.info.slice(0, 120) : ''));
console.log(`\n==== PASS ${pass} / FAIL ${fail} ====`);
await browser.close();
process.exit(fail ? 1 : 0);
