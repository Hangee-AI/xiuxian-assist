import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';

const BASE = 'https://xiuxian1-a10.pages.dev';
const OUT = '/workspace/repo/docs/review/w6/W6-01';
fs.mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function runViewport(browser, label, width, height) {
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 1, isMobile: width <= 500, hasTouch: width <= 500 });
  const cdp = await page.createCDPSession();
  await cdp.send('Network.enable');
  await cdp.send('Network.setBypassServiceWorker', { bypass: true });

  const consoleErrors = [];
  const pageErrors = [];
  const httpErrors = [];
  const failedRequests = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push({ text: msg.text(), loc: msg.location() });
  });
  page.on('pageerror', (err) => pageErrors.push(String(err && err.stack || err)));
  page.on('response', (res) => {
    if (res.status() >= 400) httpErrors.push({ status: res.status(), url: res.url() });
  });
  page.on('requestfailed', (req) => {
    failedRequests.push({ url: req.url(), err: req.failure()?.errorText || '' });
  });

  const result = {
    viewport: [width, height],
    steps: {},
    consoleErrors,
    pageErrors,
    httpErrors,
    failedRequests,
  };
  const shot = async (name) => {
    const file = path.join(OUT, `${name}-${label}.png`);
    await page.screenshot({ path: file });
    return file;
  };
  const dims = () => page.evaluate(() => ({
    innerW: window.innerWidth,
    innerH: window.innerHeight,
    scrollW: document.documentElement.scrollWidth,
    scrollH: document.documentElement.scrollHeight,
  }));
  const state = () => page.evaluate(() => {
    const st = window.__scene ? window.__scene.state() : null;
    if (!st) return null;
    const l = st.life || {};
    return {
      year: l.year, span: l.span, ledger: l.ledger || [], seen: l.seen || {},
      seenArr: Object.keys(l.seen || {}), origin: l.origin, gender: l.gender, name: l.name,
      flags: l.flags || {}, tribulation: st.tribulation || null, hasTop: { year: st.year, span: st.span },
    };
  });
  const waitVisible = async (sel, timeout = 8000) => {
    await page.waitForFunction((s) => {
      const el = document.querySelector(s);
      if (!el) return false;
      const st = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return st.display !== 'none' && st.visibility !== 'hidden' && Number(st.opacity) > 0.05 && r.width > 0 && r.height > 0;
    }, { timeout }, sel);
  };
  const click = async (sel) => {
    await waitVisible(sel, 8000);
    await page.click(sel);
  };
  const clearSW = async () => {
    try {
      await page.evaluate(async () => {
        for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister();
        for (const k of await caches.keys()) await caches.delete(k);
      });
    } catch {}
  };
  const gotoTitle = async () => {
    await clearSW();
    await page.goto(BASE + '/?nointro=1', { waitUntil: 'networkidle2', timeout: 60000 });
    await waitVisible('#menu-shijing', 10000);
    await page.waitForFunction(() => !!document.getElementById('title-version')?.textContent.trim(), { timeout: 10000 });
    await sleep(700);
  };
  const navClick = async (sel, pat) => {
    await click(sel);
    try {
      await page.waitForFunction((p) => location.pathname.includes(p), { timeout: 12000 }, pat);
      return true;
    } catch (e) {
      const cur = await page.evaluate(() => ({ url: location.href, title: document.title, panel: !!document.querySelector('#panel-root.open') }));
      result.steps['navFail_' + pat] = { cur, clicked: sel };
      await page.keyboard.press('Escape').catch(() => {});
      await sleep(300);
      return false;
    }
  };

  console.log(label, 'title');
  // 1. Title
  await gotoTitle();
  result.steps.title = await page.evaluate(() => ({
    title: document.title,
    version: document.getElementById('title-version')?.textContent.trim(),
    menu: [...document.querySelectorAll('.title-menu .title-item .ti-cn')].map((x) => x.textContent.trim()),
    secondary: [...document.querySelectorAll('.title-secondary button')].map((x) => x.textContent.trim()),
    legal: [...document.querySelectorAll('.title-legal button')].map((x) => x.textContent.trim()),
    ageBadge: document.getElementById('legal-age-badge')?.textContent.trim(),
    hintVisible: !document.getElementById('title-yujian-hint')?.hidden,
    dims: { innerW: innerWidth, scrollW: document.documentElement.scrollWidth },
  }));
  await shot('01-title');

  // Settings panel check
  await click('#menu-settings');
  await waitVisible('#panel-root .panel');
  await sleep(300);
  result.steps.settings = await page.evaluate(() => ({
    title: document.querySelector('#panel-root .panel-title')?.textContent.trim(),
    text: document.querySelector('#panel-root .panel')?.innerText.slice(0, 800),
    hasFs: !!document.querySelector('#panel-root'),
    dims: { innerW: innerWidth, scrollW: document.documentElement.scrollWidth },
  }));
  result.steps.settings.hasFontOptions = await page.evaluate(() => {
    const t = document.querySelector('#panel-root')?.innerText || '';
    return ['字号', '高对比度', '减少动效', '键位'].filter((k) => t.includes(k));
  });
  await shot('02-settings');
  // toggle high contrast then check
  const contrastBtn = await page.$('[data-set-contrast], #set-contrast, [data-contrast-toggle]');
  if (contrastBtn) {
    await contrastBtn.click();
    await sleep(200);
    result.steps.settings.contrastAfter = await page.evaluate(() => document.documentElement.dataset.contrast || null);
    await contrastBtn.click();
  }
  await page.keyboard.press('Escape');
  await sleep(400);

  // Legal panel via age badge
  await click('#legal-age-badge');
  await waitVisible('#panel-root .panel');
  await sleep(200);
  result.steps.legalPanel = await page.evaluate(() => ({
    title: document.querySelector('#panel-root .panel-title')?.textContent.trim(),
    text: document.querySelector('#panel-root .panel')?.innerText.slice(0, 400),
  }));
  await page.keyboard.press('Escape');
  await sleep(300);

  console.log(label, 'yujian');
  // 2. Yu Jian from title
  await navClick('#menu-yujian', 'yujian');
  await sleep(2500);
  result.steps.yujianTitle = await page.evaluate(() => ({
    url: location.href,
    title: document.title,
    bodyText: (document.body.innerText || '').slice(0, 400),
    zones: [...document.querySelectorAll('[data-zone], .yj-zone, .zone-btn')].map((x) => x.innerText.trim()).filter(Boolean).slice(0, 10),
    dims: { innerW: innerWidth, scrollW: document.documentElement.scrollWidth },
  }));
  await shot('03-yujian');
  await gotoTitle();

  console.log(label, 'shijing');
  // 3. Shijing from title
  await navClick('#menu-shijing', 'shijing');
  await sleep(2500);
  result.steps.shijingTitle = await page.evaluate(() => ({
    url: location.href,
    title: document.title,
    bodyText: (document.body.innerText || '').slice(0, 400),
    dims: { innerW: innerWidth, scrollW: document.documentElement.scrollWidth },
  }));
  await shot('04-shijing');
  await gotoTitle();

  console.log(label, 'dungeon');
  // 4. Sword prison via 说明 → 附录
  await click('#menu-about');
  await waitVisible('#panel-root .panel');
  await sleep(200);
  result.steps.about = await page.evaluate(() => ({
    title: document.querySelector('#panel-root .panel-title')?.textContent.trim(),
    hasDungeon: /剑狱/.test(document.querySelector('#panel-root')?.innerText || ''),
    dungeonHref: [...document.querySelectorAll('#panel-root a')].map((a) => ({ text: a.innerText.trim(), href: a.getAttribute('href') })).filter((x) => /dungeon|剑狱/.test(x.href + x.text)),
  }));
  await click('#panel-root .about-appendix summary');
  await sleep(350);
  const dLink = await page.$('#panel-root a[href*="dungeon.html"]');
  if (dLink) {
    let navOk = true;
    try {
      await dLink.click();
      await page.waitForFunction(() => location.pathname.includes('dungeon'), { timeout: 12000 });
    } catch (e) {
      navOk = false;
      result.steps.dungeonClickFail = await page.evaluate(() => ({ url: location.href, title: document.title, detailsOpen: document.querySelector('.about-appendix')?.open }));
      await page.goto(BASE + '/dungeon?from=index', { waitUntil: 'domcontentloaded', timeout: 30000 });
    }
    await sleep(1500);
    result.steps.dungeon = await page.evaluate((ok) => ({
      clickedNavOk: ok,
      url: location.href,
      title: document.title,
      bodyText: (document.body.innerText || '').slice(0, 300),
      dims: { innerW: innerWidth, scrollW: document.documentElement.scrollWidth },
    }), navOk);
    await shot('05-dungeon');
  }
  await gotoTitle();

  console.log(label, 'firstRun');
  // 5. First run: 启航
  await clearSW();
  await page.evaluate(() => { try { localStorage.clear(); sessionStorage.clear(); } catch {} });
  await gotoTitle();
  await click('#menu-new');
  await page.waitForFunction(() => location.pathname.includes('scenes'), { timeout: 20000 });
  await waitVisible('#first-run', 15000);
  await sleep(500);
  result.steps.identity = await page.evaluate(() => ({
    kicker: document.querySelector('#first-run .fr-kicker')?.textContent.trim(),
    goal: document.querySelector('#first-run .fr-goal')?.textContent.trim(),
    note: document.querySelector('#first-run .fr-note')?.textContent.trim(),
    buttons: [...document.querySelectorAll('#first-run [data-fr-gender]')].map((b) => b.textContent.trim()),
    goDisabled: document.getElementById('first-run-go')?.disabled,
    dims: { innerW: innerWidth, scrollW: document.documentElement.scrollWidth },
  }));
  await shot('06-identity');

  // Fill identity
  await click('[data-fr-gender="男"]');
  await page.type('#fr-name', '验收');
  await sleep(150);
  await click('#first-run-go');

  console.log(label, 'fate');
  // Fate pick
  await waitVisible('#fate-pick .fp-wrap', 10000);
  await sleep(500);
  result.steps.fate = await page.evaluate(() => {
    const btn = document.querySelector('[data-fp-confirm]');
    const r = btn?.getBoundingClientRect();
    return {
      title: document.querySelector('.fp-title')?.textContent.trim(),
      cards: [...document.querySelectorAll('[data-fate-pick]')].map((x) => x.innerText.replace(/\s+/g, ' ').trim().slice(0, 120)),
      confirmText: btn?.textContent.trim(),
      confirmVisible: !!r && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth,
      confirmBox: r ? { top: Math.round(r.top), bottom: Math.round(r.bottom) } : null,
      wrap: (() => { const w = document.querySelector('.fp-wrap'); return w ? [w.clientHeight, w.scrollHeight] : null; })(),
      dims: { innerW: innerWidth, scrollW: document.documentElement.scrollWidth },
    };
  });
  await shot('07-fate');
  await click('[data-fp-confirm]');
  await sleep(700);

  console.log(label, 'firstCard');
  // First card (origin)
  await waitVisible('#panel-root.open .lx-card', 10000);
  await sleep(500);
  result.steps.firstCard = await page.evaluate(() => ({
    kicker: document.querySelector('.ev-kicker')?.textContent.trim(),
    title: document.querySelector('.lx-card-title')?.textContent.trim(),
    opts: [...document.querySelectorAll('.lx-card [data-ev]')].map((b) => b.innerText.replace(/\s+/g, ' ').trim()),
    year: window.__scene.state().life?.year,
    dims: { innerW: innerWidth, scrollW: document.documentElement.scrollWidth },
  }));
  await shot('08-first-card');
  await click('.lx-card [data-ev="0"]');
  await waitVisible('#ev-next', 10000);
  await sleep(400);
  await shot('09-first-card-done');
  await click('#ev-next');
  await waitVisible('#first-run-next', 10000);
  await sleep(300);
  result.steps.firstRunNext = await page.evaluate(() => ({
    text: document.querySelector('#first-run-next .fr-card')?.innerText.replace(/\s+/g, ' ').trim(),
    dims: { innerW: innerWidth, scrollW: document.documentElement.scrollWidth },
  }));
  await shot('10-first-run-next');
  await click('#first-run-next-go');

  console.log(label, 'spirit');
  // Spirit panel
  await waitVisible('#roll', 12000);
  await sleep(400);
  result.steps.spiritPanel = await page.evaluate(() => ({
    title: document.querySelector('#panel-root .panel-title')?.textContent.trim(),
    text: document.querySelector('#panel-root')?.innerText.slice(0, 300),
    year: window.__scene.state().life?.year,
    dims: { innerW: innerWidth, scrollW: document.documentElement.scrollWidth },
  }));
  await shot('11-spirit-panel');
  await click('#roll');
  await page.waitForSelector('.spirit-card', { timeout: 10000 });
  await sleep(900);
  result.steps.spiritResult = await page.evaluate(() => ({
    text: document.querySelector('#panel-root')?.innerText.replace(/\s+/g, ' ').trim().slice(0, 450),
    year: window.__scene.state().life?.year,
    dims: { innerW: innerWidth, scrollW: document.documentElement.scrollWidth },
  }));
  await shot('12-spirit-result');
  await click('#panel-root [data-close]');
  await sleep(800);

  console.log(label, 'map');
  // Hour guide + map
  let guideVisible = false;
  try {
    await waitVisible('#hour-guide', 5000);
    guideVisible = true;
  } catch {}
  await sleep(300);
  result.steps.mapBeforeMove = await page.evaluate((gv) => {
    const g = document.getElementById('hour-guide');
    const lg = document.getElementById('life-goal');
    return {
      guideVisible: gv && !g.hidden,
      guideText: g?.innerText.replace(/\s+/g, ' ').trim(),
      guideClose: !!g?.querySelector('#hg-x, .hg-x'),
      guideCta: g?.querySelector('#hg-cta')?.textContent.trim(),
      goalVisible: !!lg && !lg.hidden,
      goalText: lg?.innerText.replace(/\s+/g, ' ').trim(),
      dims: { innerW: innerWidth, scrollW: document.documentElement.scrollWidth },
    };
  }, guideVisible);
  await shot('13-hour-guide');
  // Click CTA to go back to map, settling any road/decade card that opens on the way
  if (await page.$('#hg-cta')) {
    await page.click('#hg-cta');
    await sleep(1200);
  } else if (await page.$('#hour-guide #hg-x, #hour-guide .hg-x')) {
    await page.click('#hour-guide #hg-x, #hour-guide .hg-x');
    await sleep(300);
  }
  const mapPathCards = [];
  for (let k = 0; k < 8; k++) {
    const onMap = await page.evaluate(() => document.body.classList.contains('on-map'));
    if (onMap) break;
    const info = await page.evaluate(() => {
      const cardDone = document.querySelector('#panel-root.open .lx-card-done');
      const card = document.querySelector('#panel-root.open .lx-card:not(.lx-card-done)');
      const el = cardDone || card;
      return {
        hasDone: !!cardDone,
        hasCard: !!card,
        title: el?.querySelector('.lx-card-title, .ev-title')?.textContent.trim(),
        ac: !!document.getElementById('act-card') && !document.getElementById('act-card').hidden,
        hq: !!document.getElementById('hq-skip'),
      };
    });
    if (info.hasDone) { await page.click('#ev-next').catch(() => {}); await sleep(650); continue; }
    if (info.hasCard) {
      mapPathCards.push(info.title);
      await page.click('.lx-card [data-ev="0"]').catch(() => {});
      await sleep(500);
      continue;
    }
    if (info.hq) { await page.click('#hq-skip').catch(() => {}); await sleep(500); continue; }
    if (info.ac) { await page.click('#ac-ok').catch(() => {}); await sleep(400); continue; }
    await sleep(300);
  }
  result.steps.mapPathCards = mapPathCards;
  // ensure we are on map without events (test navigation aid, disclosed)
  if (!(await page.evaluate(() => document.body.classList.contains('on-map')))) {
    await page.evaluate(() => window.__scene.go('map', '宗门 · 舆图', true)).catch(() => {});
    await sleep(1200);
  }
  await sleep(500);
  result.steps.map = await page.evaluate(() => {
    const g = document.getElementById('hour-guide');
    const lg = document.getElementById('life-goal');
    const spotsText = document.body.innerText;
    return {
      onMap: document.body.classList.contains('on-map'),
      guideStillVisible: !!g && !g.hidden,
      guideText: g?.hidden ? '' : g?.innerText.replace(/\s+/g, ' ').trim(),
      goalVisible: !!lg && !lg.hidden,
      goalText: lg?.innerText.replace(/\s+/g, ' ').trim(),
      sixActions: [...document.querySelectorAll('#dock-actions [data-action]')].map((b) => b.innerText.replace(/\s+/g, ' ').trim()),
      youAreHere: /你在这里/.test(spotsText),
      dims: { innerW: innerWidth, scrollW: document.documentElement.scrollWidth },
    };
  });
  await shot('14-map');
  // Test guide close if still visible
  if (await page.evaluate(() => { const g = document.getElementById('hour-guide'); return !!g && !g.hidden && !!g.querySelector('#hg-x, .hg-x'); })) {
    await page.click('#hour-guide #hg-x, #hour-guide .hg-x');
    await sleep(500);
    result.steps.guideCloseAfter = await page.evaluate(() => document.getElementById('hour-guide').hidden);
    await shot('14b-map-guide-closed');
  } else {
    result.steps.guideCloseAfter = { note: 'guide already dismissed by CTA', closeButtonWasPresent: result.steps.mapBeforeMove.guideClose };
  }

  console.log(label, 'advance');
  // Advance to 18 / first ledger
  const advanceLog = [];
  let firstLedger = null;
  let ledgerShotDone = false;
  const settleCards = async (tag) => {
    for (let k = 0; k < 12; k++) {
      const info = await page.evaluate(() => {
        const cardDone = document.querySelector('#panel-root.open .lx-card-done');
        const card = document.querySelector('#panel-root.open .lx-card:not(.lx-card-done)');
        const cardEl = cardDone || card;
        const opts = card ? [...card.querySelectorAll('[data-ev]')].map((b) => b.innerText.replace(/\s+/g, ' ').trim()) : [];
        return {
          hasDone: !!cardDone,
          hasCard: !!card,
          title: cardEl?.querySelector('.lx-card-title, .ev-title')?.textContent.trim(),
          kicker: cardEl?.querySelector('.ev-kicker')?.textContent.trim(),
          isLedger: !!cardEl?.classList.contains('ledger') || !!cardEl?.querySelector('.ledger-mark') || /炉边那碗药/.test(cardEl?.querySelector('.lx-card-title, .ev-title')?.textContent || ''),
          opts,
          lifeYear: window.__scene.state()?.life?.year,
          lifeLedger: window.__scene.state()?.life?.ledger || [],
          year: window.__scene.state()?.life?.year,
          stateLedger: window.__scene.state()?.ledger || [],
          acVisible: !!document.getElementById('act-card') && !document.getElementById('act-card').hidden,
          mindVisible: (() => { const m = document.getElementById('mind-call'); return !!m && getComputedStyle(m).display !== 'none' && m.getBoundingClientRect().width > 0; })(),
        };
      });
      if (info.acVisible) {
        await page.click('#ac-ok').catch(() => {});
        await sleep(300);
        continue;
      }
      if (info.hasDone) {
        if (info.isLedger && !ledgerShotDone) {
          await shot('16-first-ledger-result');
          ledgerShotDone = true;
        }
        await click('#ev-next');
        await sleep(650);
        continue;
      }
      if (info.hasCard) {
        advanceLog.push({ tag, title: info.title, kicker: info.kicker, isLedger: info.isLedger, opts: info.opts, year: info.year });
        if (info.isLedger && !firstLedger) {
          firstLedger = { title: info.title, year: info.year, opts: info.opts, seenBefore: info.year };
          await sleep(250);
          await shot('15-first-ledger');
        }
        await click('.lx-card [data-ev="0"]');
        await sleep(500);
        continue;
      }
      if (info.mindVisible) {
        const btn = await page.$('#mind-call button');
        if (btn) { await btn.click().catch(() => {}); await sleep(400); continue; }
      }
      break;
    }
  };

  for (let round = 0; round < 8; round++) {
    const st = await state();
    if (!st) break;
    if ((st.ledger || []).length > 0) break;
    if ((st.year || 0) >= 28) break;
    // settle any leftover card/overlay first
    await settleCards('pre-round' + round);
    // close open panel if any
    const open = await page.evaluate(() => !!document.querySelector('#panel-root.open'));
    if (open) { await page.keyboard.press('Escape'); await sleep(300); }
    await click('#dock-actions [data-action="travel"]');
    await sleep(500);
    const hasOpts = await page.evaluate(() => !!document.querySelector('#panel-root.open [data-aopt]'));
    if (hasOpts) {
      const optLabel = await page.evaluate(() => document.querySelector('#panel-root.open [data-aopt]')?.innerText.replace(/\s+/g, ' ').trim());
      advanceLog.push({ tag: 'action-panel', option: optLabel, year: (await state())?.year });
      await click('#panel-root.open [data-aopt]');
      await sleep(700);
    }
    await settleCards('round' + round);
    await sleep(400);
  }
  await sleep(400);
  const finalState = await state();
  result.steps.advance = {
    log: advanceLog,
    firstLedgerCard: firstLedger,
    year: finalState?.year,
    span: finalState?.span,
    ledger: finalState?.ledger,
    seenHasLedgerOpen: (finalState?.seenArr || []).includes('lg_med_open'),
    dims: await dims(),
  };

  console.log(label, 'ledgerPanel');
  // Ensure clean map state before opening panels
  await settleCards('pre-panel').catch(() => {});
  await page.keyboard.press('Escape').catch(() => {});
  await sleep(300);
  if (!(await page.evaluate(() => document.body.classList.contains('on-map')))) {
    await page.evaluate(() => window.__scene.go('map', '宗门 · 舆图', true)).catch(() => {});
    await sleep(1200);
  }
  // Ledger panel
  try {
    await click('#btn-ledger');
    await waitVisible('#panel-root.open .panel', 6000);
    await sleep(300);
    result.steps.ledgerPanel = await page.evaluate(() => ({
      title: document.querySelector('#panel-root .panel-title')?.textContent.trim(),
      text: document.querySelector('#panel-root')?.innerText.replace(/\s+/g, ' ').trim().slice(0, 500),
      dims: { innerW: innerWidth, scrollW: document.documentElement.scrollWidth },
    }));
    await shot('17-ledger-panel');
    await page.keyboard.press('Escape');
    await sleep(300);
  } catch (e) {
    result.steps.ledgerPanel = { error: String(e) };
  }

  console.log(label, 'yujianMap');
  // Yujian from map via 更多
  try {
    // ensure map state / panel closed
    await page.keyboard.press('Escape');
    await sleep(200);
    await click('#btn-more');
    await sleep(250);
    await click('#btn-yujian');
    await page.waitForFunction(() => location.pathname.includes('yujian'), { timeout: 15000 });
    await sleep(2500);
    result.steps.yujianMap = await page.evaluate(() => ({
      url: location.href,
      title: document.title,
      bodyText: (document.body.innerText || '').slice(0, 350),
      dims: { innerW: innerWidth, scrollW: document.documentElement.scrollWidth },
    }));
    await shot('18-yujian-from-map');
    try {
      await page.goBack({ waitUntil: 'domcontentloaded', timeout: 15000 });
    } catch {
      await page.goto(BASE + '/scenes?first=1', { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {});
    }
    await sleep(1500);
  } catch (e) {
    result.steps.yujianMap = { error: String(e) };
  }

  console.log(label, 'codex');
  // Codex
  try {
    await waitVisible('#btn-more', 8000);
    await click('#btn-more');
    await sleep(250);
    await click('#btn-codex');
    await waitVisible('#panel-root.open .panel', 6000);
    await sleep(500);
    result.steps.codex = await page.evaluate(() => ({
      title: document.querySelector('#panel-root .panel-title')?.textContent.trim(),
      text: document.querySelector('#panel-root')?.innerText.replace(/\s+/g, ' ').trim().slice(0, 500),
      dims: { innerW: innerWidth, scrollW: document.documentElement.scrollWidth },
    }));
    await shot('19-codex');
    await page.keyboard.press('Escape');
    await sleep(300);
  } catch (e) {
    result.steps.codex = { error: String(e) };
  }

  console.log(label, 'ending');
  // Ending (state injection, disclosed)
  try {
    await settleCards('pre-ending').catch(() => {});
    await page.keyboard.press('Escape').catch(() => {});
    await sleep(300);
    await page.evaluate(() => {
      const st = window.__scene.state();
      const l = st.life;
      l.year = l.span;
      st.tribulation = { ok: true, retried: false };
      if (l.story && l.story.flags) l.story.flags.resolve = 'up';
      if (l.ledger) l.ledger.length = 0;
      window.__scene.death();
    });
    await sleep(800);
    const hq = await page.$('#hq-skip');
    let heartQ = null;
    if (hq) {
      heartQ = await page.evaluate(() => document.querySelector('#panel-root')?.innerText.replace(/\s+/g, ' ').trim().slice(0, 300));
      await shot('20-heart-question');
      await hq.click();
      await sleep(900);
    }
    await waitVisible('#panel-root.open .lx-final', 8000);
    await sleep(700);
    result.steps.ending = await page.evaluate((hqText) => ({
      heartQuestion: hqText,
      title: document.querySelector('.lx-sheet-title')?.textContent.trim(),
      seal: document.querySelector('.lx-seal')?.textContent.trim(),
      bodyText: document.querySelector('#panel-root')?.innerText.replace(/\s+/g, ' ').trim().slice(0, 500),
      panel: (() => { const p = document.querySelector('#panel-root .panel'); return p ? [p.clientHeight, p.scrollHeight] : null; })(),
      dims: { innerW: innerWidth, scrollW: document.documentElement.scrollWidth },
    }), heartQ);
    await shot('21-ending');
  } catch (e) {
    result.steps.ending = { error: String(e) };
  }

  console.log(label, 'sw');
  // SW / PWA cache + offline
  try {
    console.log(label, 'sw');
    const swCtx = await browser.createBrowserContext();
    const swPage = await swCtx.newPage();
    await swPage.setViewport({ width, height, deviceScaleFactor: 1, isMobile: width <= 500, hasTouch: width <= 500 });
    await swPage.goto(BASE + '/?nointro=1', { waitUntil: 'networkidle2', timeout: 60000 });
    const swInfo = await swPage.evaluate(async () => {
      if (!('serviceWorker' in navigator)) return { supported: false };
      const reg = await Promise.race([
        navigator.serviceWorker.ready,
        new Promise((r) => setTimeout(() => r(null), 25000)),
      ]);
      await new Promise((r) => setTimeout(r, 2500));
      const keys = await caches.keys();
      let total = 0;
      const sample = [];
      for (const k of keys) {
        const c = await caches.open(k);
        const reqs = await c.keys();
        total += reqs.length;
        for (const r of reqs.slice(0, 30)) sample.push(new URL(r.url).pathname);
      }
      return {
        supported: true,
        controllerBefore: !!navigator.serviceWorker.controller,
        regActive: !!reg && !!reg.active,
        swUrl: reg?.active?.scriptURL || '',
        cacheKeys: keys,
        cachedRequests: total,
        sample,
      };
    });
    // Reload: now SW controls the page
    await swPage.reload({ waitUntil: 'networkidle2', timeout: 60000 });
    await sleep(1200);
    const ctrlAfterReload = await swPage.evaluate(() => !!navigator.serviceWorker.controller);
    // Try clicking title -> shijing while SW controls
    await swPage.click('#menu-shijing').catch(() => {});
    await sleep(3500);
    const navFail = await swPage.evaluate(() => ({
      url: location.href,
      title: document.title,
      body: (document.body.innerText || '').slice(0, 150),
    })).catch((e) => ({ evalErr: String(e) }));
    await swPage.screenshot({ path: path.join(OUT, `23-sw-nav-fail-${label}.png`) }).catch(() => {});

    // Offline test in another page under same SW
    const offPage = await swCtx.newPage();
    await offPage.setViewport({ width, height, deviceScaleFactor: 1 });
    await offPage.goto(BASE + '/?nointro=1', { waitUntil: 'networkidle2', timeout: 60000 });
    await sleep(1000);
    await offPage.setOfflineMode(true);
    let offlineTitle = null;
    try {
      await offPage.reload({ waitUntil: 'domcontentloaded', timeout: 20000 });
      await sleep(1200);
      offlineTitle = await offPage.evaluate(() => ({
        title: document.title,
        version: document.getElementById('title-version')?.textContent.trim(),
        bodyText: (document.body.innerText || '').slice(0, 200),
        offlineTipVisible: !document.getElementById('offline-tip')?.hidden,
        hasMenu: !!document.getElementById('menu-new'),
        controller: !!navigator.serviceWorker.controller,
      }));
      await offPage.screenshot({ path: path.join(OUT, `22-offline-title-${label}.png`) });
    } catch (e) {
      offlineTitle = { error: String(e) };
    }
    let offlineScenes = null;
    try {
      await offPage.goto(BASE + '/scenes.html?first=1', { waitUntil: 'domcontentloaded', timeout: 15000 });
      await sleep(1200);
      offlineScenes = await offPage.evaluate(() => ({
        url: location.href,
        title: document.title,
        hasFirstRun: !!document.getElementById('first-run'),
        bodyText: (document.body.innerText || '').slice(0, 180),
      }));
    } catch (e) {
      offlineScenes = { error: String(e) };
    }
    await offPage.setOfflineMode(false).catch(() => {});
    result.steps.sw = {
      ...swInfo,
      ctrlAfterReload,
      navFailWhileControlled: navFail,
      offlineTitle,
      offlineScenes,
    };
    await swCtx.close();
  } catch (e) {
    result.steps.sw = { error: String(e) };
  }

  await context.close().catch(() => {});
  return result;
}

const browser = await puppeteer.launch({
  executablePath: '/opt/google/chrome/chrome',
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required', '--lang=zh-CN'],
});

const out = {};
for (const [label, w, h] of [['1440', 1440, 900], ['390', 390, 844]]) {
  console.log('running', label);
  out[label] = await runViewport(browser, label, w, h);
  fs.writeFileSync('/tmp/tools/w6_live_results.json', JSON.stringify(out, null, 2));
  console.log('done', label, 'errors', out[label].consoleErrors.length, 'pageerrors', out[label].pageErrors.length, 'http', out[label].httpErrors.length);
}
await browser.close();
fs.writeFileSync('/tmp/tools/w6_live_results.json', JSON.stringify(out, null, 2));
console.log('wrote /tmp/tools/w6_live_results.json');
