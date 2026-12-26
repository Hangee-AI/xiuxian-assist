#!/usr/bin/env node
/* R-34 批 1：1440/390 before/after 实拍。用法：
 *   node scripts/r34-shots.mjs --base http://127.0.0.1:4181 --out docs/review/r34-batch1/after --mode after
 * 依赖 scripts/r34-seed.json 或 --seed（首卡完成后的 localStorage 快照，用于直接进入舆图态）。
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require('/opt/vm/preinstall/npm-global/lib/node_modules/playwright')); }
const argv = process.argv.slice(2);
const arg = (k, d) => { const i = argv.indexOf(`--${k}`); if (i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--')) return argv[i + 1]; const m = argv.find((a) => a.startsWith(`--${k}=`)); return m ? m.split('=').slice(1).join('=') : d; };
const BASE = arg('base', 'http://127.0.0.1:4181').replace(/\/+$/, '');
const OUT = arg('out', 'docs/review/r34-batch1/after');
const MODE = arg('mode', 'after');
const VPS = arg('vp', '1440,390').split(',').map((x) => Number(x)).filter(Boolean).map((w) => ({ w, h: w >= 1000 ? 900 : 844, id: String(w) }));
const seedPath = fs.existsSync('/tmp/r34-seed.json') ? '/tmp/r34-seed.json' : path.resolve('scripts/r34-seed.json');
const seed = JSON.parse(fs.readFileSync(seedPath, 'utf8')).ls;
fs.mkdirSync(OUT, { recursive: true });
const report = { base: BASE, mode: MODE, generated_at: new Date().toISOString(), viewports: {}, errors: [] };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch({ executablePath: '/usr/local/bin/chromium', args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--mute-audio'] });
for (const vp of VPS) {
  const vrep = { shots: [], errors: [], oldRequests: [] };
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => { vrep.errors.push(String(e.message || e).slice(0, 200)); });
  page.on('request', (r) => { if (/(gate-v2|gate-lite|keyart-v3-a|keyart-title|art\/w7\/keyart)/.test(r.url())) vrep.oldRequests.push(r.url()); });
  const shot = async (name) => { const f = path.join(OUT, `${vp.id}-${name}.png`); await page.screenshot({ path: f, fullPage: false }); vrep.shots.push(path.basename(f)); };
  const waitTitle = async () => { await page.waitForSelector('#menu-new', { state: 'visible', timeout: 90000 }); await sleep(700); };

  // ---- 标题页 + 更多菜单 + 设置（音效试听） ----
  await page.goto(`${BASE}/?nointro=1`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await waitTitle(); await shot('01-home');
  if (await page.locator('#menu-more').isVisible().catch(() => false)) { await page.locator('#menu-more').click(); await sleep(350); await shot('02-home-more'); }
  else { await shot('02-home-more'); }
  if (await page.locator('#menu-settings').isVisible().catch(() => false)) {
    await page.locator('#menu-settings').click(); await page.waitForSelector('.panel-body', { timeout: 8000 }).catch(() => {}); await sleep(400);
    await shot('03-settings');
    const preview = page.locator('[data-sfx-preview]').first();
    if (await preview.count()) { await preview.scrollIntoViewIfNeeded().catch(() => {}); await sleep(350); await shot('03b-settings-audio'); }
    await page.keyboard.press('Escape'); await sleep(300);
  }
  await ctx.close();

  // ---- 游戏内：种子存档直接进舆图 ----
  const ctx2 = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, serviceWorkers: 'block' });
  await ctx2.addInitScript((ls) => { try { for (const k in ls) localStorage.setItem(k, ls[k]); } catch (_) {} }, seed);
  const p = await ctx2.newPage();
  p.on('pageerror', (e) => { vrep.errors.push(String(e.message || e).slice(0, 200)); });
  const pshot = async (name) => { const f = path.join(OUT, `${vp.id}-${name}.png`); await p.screenshot({ path: f, fullPage: false }); vrep.shots.push(path.basename(f)); };
  const gotoMap = async (extra = '') => {
    await p.goto(`${BASE}/scenes.html?scene=map&nointro=1${extra}`, { waitUntil: 'domcontentloaded', timeout: 90000 });
    await p.waitForFunction(() => !!(window.__scene && window.__scene.state), { timeout: 60000 });
    await p.waitForTimeout(650);
    if (await p.evaluate(() => document.getElementById('panel-root')?.classList.contains('open'))) { await p.keyboard.press('Escape'); await p.waitForTimeout(250); }
  };
  const resetSeed = async (extra = '') => {
    await p.evaluate((ls) => { try { localStorage.clear(); for (const k in ls) localStorage.setItem(k, ls[k]); } catch (_) {} }, seed).catch(() => {});
    await gotoMap(extra);
  };
  const mapState = await (async () => { try { await gotoMap(); return 'ok'; } catch (e) { vrep.errors.push('map:' + String(e.message || e).slice(0, 120)); return 'fail'; } })();
  await pshot('04-map');

  // 年度行动：三张行动卡 → 确认页 → 六种行动签条
  if (mapState === 'ok') {
    await p.evaluate(() => window.__scene.openAnnualCards());
    await p.waitForSelector('[data-d4-card]', { timeout: 8000 }); await p.waitForTimeout(450);
    await pshot('05-annual-hand');
    let confirmOk = false;
    for (let i = 0; i < 3 && !confirmOk; i++) {
      const cards = p.locator('[data-d4-card]');
      if (!(await cards.count())) break;
      await cards.nth(i).click(); await p.waitForTimeout(450);
      if (await p.locator('[data-d4-confirm]').count()) { confirmOk = true; break; }
      if (await p.locator('[data-d4-back]').count()) { await p.locator('[data-d4-back]').first().click(); await p.waitForTimeout(300); }
    }
    if (confirmOk) {
      await pshot('06-annual-confirm');
      let altOk = false;
      for (let i = 0; i < 3 && !altOk; i++) {
        if (await p.locator('[data-d4-alt]').count()) { altOk = true; break; }
        await p.locator('[data-d4-back]').first().click(); await p.waitForTimeout(300);
        const cards = p.locator('[data-d4-card]'); if (!(await cards.count())) break;
        await cards.nth((i + 1) % (await cards.count())).click(); await p.waitForTimeout(350);
      }
      if (altOk) {
        await p.locator('[data-d4-alt]').first().click(); await p.waitForSelector('[data-aopt]', { timeout: 6000 }); await p.waitForTimeout(450);
        await pshot('07-annual-action');
      } else { vrep.errors.push('annual-action: alt not found'); }
    }
  }

  // 年关三选一：加速沙漏，遇事件就选第一项 / 关结果页，直到 [data-y]
  if (mapState === 'ok') {
    try {
      await resetSeed('&yearms=200');
      let yearOk = false;
      for (let i = 0; i < 90; i++) {
        const st = await p.evaluate(() => {
          const pr = document.getElementById('panel-root');
          const open = !!pr && pr.classList.contains('open');
          return { open, y: !!pr?.querySelector('[data-y]'), hq: !!pr?.querySelector('[data-hq-opt]'), d4: !!pr?.querySelector('[data-d4-card]'), ev: !!pr?.querySelector('.ev-vn'), res: !!pr?.querySelector('#ev-next, [data-ev-next], .ev-vn-result'), close: !!pr?.querySelector('[data-close]'), anyOpt: !!pr?.querySelector('button.lx-opt, [data-op], .ev-panel button') };
        });
        if (st.y) { yearOk = true; break; }
        if (!st.open) { await p.waitForTimeout(220); continue; }
        if (st.hq) { await p.locator('#hq-skip').click().catch(() => {}); await p.waitForTimeout(250); continue; }
        if (st.d4) { await p.keyboard.press('Escape'); await p.waitForTimeout(250); continue; }
        if (st.res) { await p.locator('#ev-next, [data-ev-next]').first().click().catch(() => p.keyboard.press('Escape')); await p.waitForTimeout(300); continue; }
        if (st.anyOpt) {
          const b = p.locator('#panel-root .ev-vn-opts button.lx-opt:not([data-close]), #panel-root [data-op], #panel-root .ev-panel button:not([data-close])').first();
          if (await b.count()) { await b.click().catch(() => {}); await p.waitForTimeout(300); continue; }
        }
        await p.keyboard.press('Escape'); await p.waitForTimeout(250);
      }
      if (yearOk) { await p.waitForTimeout(450); await pshot('08-year-choice'); }
      else vrep.errors.push('year-choice: not reached');
    } catch (e) { vrep.errors.push('year:' + String(e.message || e).slice(0, 120)); }
  }

  // 心魔三问：death() 在终局前先弹心魔三问
  if (mapState === 'ok') {
    try {
      await resetSeed();
      await p.evaluate(() => { const s = window.__scene.state(); s.life.lingshi = Math.max(8, s.life.lingshi || 0); window.__scene.death(); });
      await p.waitForSelector('[data-hq-opt]', { timeout: 8000 }); await p.waitForTimeout(450);
      await pshot('09-heartq');
    } catch (e) { vrep.errors.push('heartq:' + String(e.message || e).slice(0, 120)); }
  }

  // 渡劫三问：补足四事与道行后打开
  if (mapState === 'ok') {
    try {
      await resetSeed();
      await p.evaluate(() => { const s = window.__scene.state(); s.merit = 200; s.life.wu = Math.max(10, s.life.wu || 0); s.done.gate = true; s.done.alchemy = true; s.done.sword = true; s.done.realm = true; window.__scene.open('tribulation', { _raw: 1 }); });
      await p.waitForSelector('[data-ans]', { timeout: 8000 }); await p.waitForTimeout(450);
      await pshot('10-trib-q');
    } catch (e) { vrep.errors.push('trib:' + String(e.message || e).slice(0, 120)); }
  }

  // 破境
  if (mapState === 'ok') {
    try {
      await resetSeed();
      await p.evaluate(() => { const s = window.__scene.state(); s.merit = 200; s.life.wu = Math.max(10, s.life.wu || 0); s.spirit = s.spirit || { element: 'fire', purity: 60, gradeKey: 'up', traits: [] }; window.__scene.open('breakthrough', { _raw: 1 }); });
      await p.waitForSelector('[data-break-mode]', { timeout: 8000 }); await p.waitForTimeout(450);
      await pshot('11-breakthrough');
    } catch (e) { vrep.errors.push('break:' + String(e.message || e).slice(0, 120)); }
  }

  // 立绘抽检：周砚 / 沈三 / 8 位新人物（10 张卡）
  const samples = [
    ['zhouyan', '周砚', 'rv_meet'],
    ['shen', '沈三', 'w75_shen'],
    ['elder_su', '苏持', 'demo_elder_su'],
    ['herb_keeper', '姜蘅', 'w75_jiangheng'],
    ['sweeper', '阿拾', 'demo_sweeper'],
    ['smith', '石大壮', 'demo_smith'],
    ['noble_lady', '洛清', 'demo_noble_lady'],
    ['red_blade', '宋绫', 'demo_red_blade'],
    ['painter', '顾青', 'demo_painter'],
    ['night_walker', '阿九', 'demo_night_walker'],
  ];
  if (mapState === 'ok') {
    try {
      await resetSeed();
      for (const [key, who, cid] of samples) {
        const info = await p.evaluate(({ who, cid }) => {
          const lifeEvents = window.__scene.events();
          let card = lifeEvents.find((c) => c.id === cid);
          if (!card) card = lifeEvents.find((c) => c.who === who);
          const synthetic = !card;
          if (!card) card = { id: cid, title: `人物立绘验收 · ${who}`, kicker: 'R-34 X-04 · 立绘抽检', who, body: `这里只验收「${who}」的卡面立绘与 who 兜底：场景、人物名与立绘都应自动出现。`, opts: [{ t: '继续', res: '看过了。' }] };
          window.__scene.close && window.__scene.close();
          window.__scene.card(Object.assign({}, card, { _r34proof: true }));
          return { synthetic, id: card.id, who };
        }, { who, cid });
        await p.waitForSelector('.ev-vn-portrait img', { timeout: 5000 }).catch(() => {});
        await p.waitForTimeout(700);
        const img = await p.evaluate(() => { const im = document.querySelector('.ev-vn-portrait img'); return im ? { src: im.getAttribute('src'), nw: im.naturalWidth, shown: getComputedStyle(im).display !== 'none' } : null; });
        vrep['portrait_' + key] = { ...info, img };
        await pshot('12-portrait-' + key);
        await p.keyboard.press('Escape'); await p.waitForTimeout(220);
      }
    } catch (e) { vrep.errors.push('portraits:' + String(e.message || e).slice(0, 150)); }
  }

  await ctx2.close();
  vrep.errors = [...new Set(vrep.errors)];
  report.viewports[vp.id] = vrep;
  report.errors.push(...vrep.errors.map((e) => `${vp.id}:${e}`));
  console.log(vp.id, 'shots', vrep.shots.length, 'errors', vrep.errors.length, vrep.errors.slice(0, 4), 'oldReq', vrep.oldRequests.length);
}
report.errors = [...new Set(report.errors)];
fs.writeFileSync(path.join(OUT, `r34-${MODE}.json`), JSON.stringify(report, null, 2));
await browser.close();
console.log('DONE', MODE, 'errors', report.errors.length, report.errors.slice(0, 6));
