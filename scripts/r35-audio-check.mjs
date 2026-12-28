#!/usr/bin/env node
/* R-35 T1/T2 实机核对：设置页 24 类试听、经典合成切换、音量/静音持久化、8 新立绘加载。 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require('/opt/vm/preinstall/npm-global/lib/node_modules/playwright')); }
const BASE = (process.argv.find((a) => a.startsWith('--base='))?.split('=')[1] || 'http://127.0.0.1:4182').replace(/\/+$/, '');
const OUT = 'docs/review/r35-audio';
fs.mkdirSync(OUT, { recursive: true });
const report = { base: BASE, pages: {}, errors: [], classes: [], checks: [] };
const ok = (name, pass, detail) => { report.checks.push({ name, pass: !!pass, detail }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (detail ? ' · ' + JSON.stringify(detail) : '')); };
const browser = await chromium.launch({ executablePath: '/usr/local/bin/chromium', args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
for (const [id, w, h] of [['1440', 1440, 900], ['390', 390, 844]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => report.errors.push(id + ': ' + String(e)));
  await page.goto(BASE + '/index.html', { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(900);
  await page.click('#menu-more'); await page.waitForTimeout(250);
  await page.click('#menu-settings'); await page.waitForTimeout(700);
  await page.waitForSelector('[data-audio-mode]', { timeout: 8000 });
  await page.screenshot({ path: `${OUT}/${id}-settings-audio.png` });
  const labels = await page.evaluate(() => [...document.querySelectorAll('[data-sfx-class]')].map((b) => ({ id: b.dataset.sfxClass, text: b.textContent.trim() })));
  ok(`${id} 设置页 24 类试听按钮齐全`, labels.length === 24, labels.length);
  if (id === '1440') {
    // 点一遍 24 类（先等预载解码完成）
    await page.waitForFunction("window.__lxAudioDebug && window.__lxAudioDebug.classes().every(c => c.loaded || c.failed)", null, { timeout: 20000 }).catch(() => {});
    const before = await page.evaluate(() => window.__lxAudioDebug());
    for (const l of labels) { await page.click(`[data-sfx-class="${l.id}"]`); await page.waitForTimeout(80); }
    await page.waitForTimeout(500);
    const after = await page.evaluate(() => ({ dbg: window.__lxAudioDebug(), cls: window.__lxAudioDebug.classes() }));
    report.classes = after.cls.map((c) => ({ ...c, label: labels.find((x) => x.id === c.id)?.text }));
    ok('24 类真音效全部解码加载', after.cls.every((c) => c.loaded && !c.failed), after.cls.filter((c) => !c.loaded).map((c) => c.id));
    ok('24 类试听实际走文件播放', after.dbg.filePlays - before.filePlays >= 24, { before: before.filePlays, after: after.dbg.filePlays });
    // 切经典合成 → 不播文件
    await page.click('[data-audio-mode]'); await page.waitForTimeout(250);
    const mode = await page.evaluate(() => JSON.parse(localStorage.getItem('lingxu.audio.v1') || '{}').mode);
    ok('切换经典合成写入 lingxu.audio.v1', mode === 'classic', mode);
    const b2 = await page.evaluate(() => window.__lxAudioDebug());
    await page.evaluate(() => window.__lxAudioDebug.sfx('click', true));
    await page.waitForTimeout(150);
    const a2 = await page.evaluate(() => window.__lxAudioDebug());
    ok('经典合成下普通点击不播文件', a2.filePlays === b2.filePlays, { before: b2.filePlays, after: a2.filePlays });
    await page.click('[data-audio-mode]'); await page.waitForTimeout(250);
    const b3 = await page.evaluate(() => window.__lxAudioDebug());
    await page.evaluate(() => window.__lxAudioDebug.sfx('click', true));
    await page.waitForTimeout(200);
    const a3 = await page.evaluate(() => window.__lxAudioDebug());
    ok('切回真音效后点击走文件', a3.filePlays > b3.filePlays, { before: b3.filePlays, after: a3.filePlays });
    // 音量 + 静音持久化
    await page.evaluate(() => {
      const el = document.querySelector('#set-sfx-volume'); el.value = '37'; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await page.click('[data-audio-mute]'); await page.waitForTimeout(200);
    const pref = await page.evaluate(() => JSON.parse(localStorage.getItem('lingxu.audio.v1') || '{}'));
    ok('音量 37 + 静音写入偏好', pref.volume === 37 && pref.muted === true, pref);
    await page.reload({ waitUntil: 'networkidle' }); await page.waitForTimeout(700);
    const pref2 = await page.evaluate(() => JSON.parse(localStorage.getItem('lingxu.audio.v1') || '{}'));
    ok('刷新后音量/静音/模式保持', pref2.volume === 37 && pref2.muted === true && pref2.mode === 'real', pref2);
    await page.evaluate(() => localStorage.setItem('lingxu.audio.v1', JSON.stringify({ volume: 60, muted: false, mode: 'real' })));
  }
  // 新立绘加载检查（1440/390 各一次）
  const imgs = await page.evaluate(async () => {
    const list = ['elder_su', 'herb_keeper', 'sweeper', 'smith', 'noble_lady', 'red_blade', 'painter', 'night_walker'];
    return await Promise.all(list.map((k) => new Promise((res) => {
      const im = new Image(); im.onload = () => res({ k, ok: true, w: im.naturalWidth, h: im.naturalHeight }); im.onerror = () => res({ k, ok: false });
      im.src = './assets/npc/r35/' + k + '.png';
    })));
  });
  ok(`${id} 8 张新立绘全部加载 naturalWidth>0`, imgs.every((x) => x.ok && x.w > 0), imgs);
  report.pages[id] = { imgs, shot: `${OUT}/${id}-settings-audio.png` };
  await page.close();
}
report.errors = [...new Set(report.errors)];
ok('0 pageerror', report.errors.length === 0, report.errors);
fs.writeFileSync(`${OUT}/r35-audio-check.json`, JSON.stringify(report, null, 2));
await browser.close();
const fails = report.checks.filter((c) => !c.pass).length;
console.log(`==== 汇总 PASS ${report.checks.length - fails} / FAIL ${fails} ====`);
process.exit(fails ? 1 : 0);
