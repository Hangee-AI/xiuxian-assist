import fs from 'node:fs';
import { newPage, CDP } from './cdp.mjs';

const PORT = Number(process.env.CDP_PORT || 9222);
const BASE = 'https://xiuxian1-a10.pages.dev';
const OUTDIR = process.env.OUTDIR || '/workspace/docs/review/w6/W6-06';
const MINUTES = Number(process.argv.find(a=>a.startsWith('--minutes='))?.split('=')[1] || 60);
const LIMIT_SEC = MINUTES * 60;
const CPM = 450; // 字/分（R-18-06 / sim-pace 同口径）
const CPS = CPM / 60;
const CARD_DECISION = 6;
const CARD_TRANSITION = 2;
const sleep = ms => new Promise(r => setTimeout(r, ms));

const page = await newPage('about:blank', PORT);
const c = new CDP(page.webSocketDebuggerUrl);
await c.connect();
await c.send('Runtime.enable');
await c.send('Page.enable');
await c.send('Network.enable');
await c.send('Log.enable');
const consoleErrors = [];
const pageErrors = [];
const netFails = [];
c.on(m => {
  if (m.method === 'Runtime.exceptionThrown') pageErrors.push(m.params.exceptionDetails?.exception?.description || m.params.exceptionDetails?.text || 'exception');
  if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') consoleErrors.push(m.params.entry.text);
  if (m.method === 'Network.loadingFailed') {
    const p = m.params;
    if (!p.canceled) netFails.push(`${p.errorText} ${p.type || ''}`);
  }
});

let playerSec = 0;
const timeline = [];
const cards = [];
const guides = [];
const panels = [];
const notes = [];
const checkpoints = {};
const stateChanges = [];
let wall0 = Date.now();
const ms = () => Date.now() - wall0;

function nchars(s){ return [...String(s||'').replace(/\s+/g,'')].length; }
function addTime(sec, kind, label, extra={}) {
  sec = Math.max(0, Number(sec) || 0);
  playerSec += sec;
  const row = { t: Math.round(playerSec*10)/10, wall_ms: ms(), sec: Math.round(sec*10)/10, kind, label, ...extra };
  timeline.push(row);
  return row;
}
function note(label, extra={}) { notes.push({ t: Math.round(playerSec*10)/10, wall_ms: ms(), label, ...extra }); }
function snapNow(name) {
  if (checkpoints[name]) return;
  checkpoints[name] = summary();
}
const sleepShort = async (msArg=350) => sleep(msArg);

async function ev(js) {
  return await c.evaluate(js);
}
async function waitFor(expr, timeout=12000, interval=120) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    try { if (await c.evaluate(expr)) return true; } catch {}
    await sleep(interval);
  }
  return false;
}
async function click(sel) {
  let rect = await c.evaluate(`(()=>{const el=document.querySelector(${JSON.stringify(sel)}); if(!el) return null; const r=el.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height,vis:r.width>0&&r.height>0&&getComputedStyle(el).visibility!=='hidden'&&getComputedStyle(el).display!=='none'};})()`);
  if (!rect || !rect.vis) throw new Error('not visible: ' + sel + ' ' + JSON.stringify(rect));
  if (rect.y < 2 || rect.y > 898) {
    await c.evaluate(`(()=>{const el=document.querySelector(${JSON.stringify(sel)}); if(el) el.scrollIntoView({block:'center',inline:'center'});})()`);
    await sleep(120);
    rect = await c.evaluate(`(()=>{const el=document.querySelector(${JSON.stringify(sel)}); if(!el) return null; const r=el.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height,vis:r.width>0&&r.height>0};})()`);
    if (!rect || !rect.vis) throw new Error('not visible after scroll: ' + sel);
  }
  await c.send('Input.dispatchMouseEvent', {type:'mouseMoved', x:rect.x, y:rect.y});
  await c.send('Input.dispatchMouseEvent', {type:'mousePressed', x:rect.x, y:rect.y, button:'left', clickCount:1});
  await c.send('Input.dispatchMouseEvent', {type:'mouseReleased', x:rect.x, y:rect.y, button:'left', clickCount:1});
  return rect;
}
async function clickEval(js) {
  const r = await c.evaluate(`(()=>{const el=(${js}); if(!el) return null; const b=el.getBoundingClientRect(); if(!(b.width>0&&b.height>0)) return {bad:true}; el.click(); return {ok:true,tag:el.tagName,id:el.id,cls:el.className};})()`);
  return r;
}
async function screenshot(name) {
  await sleep(150);
  await c.screenshot(`${OUTDIR}/${name}`);
}

async function readState() {
  const raw = await c.evaluate(`(()=>{
    const he=document.getElementById('hour-guide');
    const pr=document.getElementById('panel-root');
    const vis=e=>{if(!e) return false; const r=e.getBoundingClientRect(), s=getComputedStyle(e); return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'&&s.opacity!=='0';};
    let save=null, session=null, hour=null, guide=null;
    try{save=JSON.parse(localStorage.getItem('lingxu.save.v1')||'null')}catch{}
    try{session=JSON.parse(localStorage.getItem('lingxu.session.v1')||'null')}catch{}
    try{hour=JSON.parse(localStorage.getItem('lingxu.hour.v1')||'null')}catch{}
    try{guide=JSON.parse(localStorage.getItem('lingxu.guide.v2')||'null')}catch{}
    const l=save&&save.life||{};
    const goal=document.getElementById('life-goal');
    const evPanel=pr.querySelector('.ev-panel');
    const ycPanel=pr.querySelector('.yc-panel');
    const optEv=[...pr.querySelectorAll('[data-ev]')].map(b=>({
      idx:b.dataset.ev,
      t:(b.querySelector('.lx-opt-t')?.innerText||b.innerText||'').replace(/\\s+/g,' ').trim(),
      chip:(b.querySelector('.ev-chip')?.innerText||'').replace(/\\s+/g,' ').trim(),
      full:(b.innerText||'').replace(/\\s+/g,' ').trim(),
    }));
    const optA=[...pr.querySelectorAll('[data-aopt]')].map(b=>({
      id:b.dataset.aopt,
      t:(b.querySelector('.yc-main b')?.innerText||b.innerText||'').replace(/\\s+/g,' ').trim(),
      preview:(b.querySelector('.yc-main em')?.innerText||'').replace(/\\s+/g,' ').trim(),
      chip:(b.querySelector('.ev-chip')?.innerText||'').replace(/\\s+/g,' ').trim(),
      full:(b.innerText||'').replace(/\\s+/g,' ').trim(),
    }));
    const optY=[...pr.querySelectorAll('[data-y]')].map(b=>({
      id:b.dataset.y,
      full:(b.innerText||'').replace(/\\s+/g,' ').trim(),
    }));
    const hourTipEl=pr.querySelector('.hour-tip');
    const hgCard=he&&!he.hidden?he.querySelector('.hg-card'):null;
    const hgKicker=hgCard?(hgCard.querySelector('.hg-kicker')?.innerText||'').trim():'';
    const hgText=hgCard?(hgCard.querySelector('.hg-text')?.innerText||'').replace(/\\s+/g,' ').trim():'';
    const hgActs=hgCard?[...hgCard.querySelectorAll('button')].map(b=>({id:b.id,t:(b.innerText||'').trim()})):[];
    const actCard=document.getElementById('act-card');
    const yr=document.getElementById('year-result');
    const toast=[...document.querySelectorAll('#toast,.toast')].filter(vis).map(e=>(e.innerText||'').replace(/\\s+/g,' ').trim()).filter(Boolean);
    return {
      url:location.href,
      bodyCls:document.body.className,
      onMap:document.body.classList.contains('on-map'),
      saveYear:l.year, saveSpan:l.span, merit:save&&save.merit,
      dao: (()=>{try{return window.__scene?null:null}catch{return null}})(),
      ledgerIds:(l.ledger||[]).map(e=>e.id),
      ledgerDue:(l.ledger||[]).map(e=>({id:e.id,due:e.due,shown:e.shown,who:e.who,note:e.note})),
      seenIds:Object.keys(l.seen||{}),
      seenN:Object.keys(l.seen||{}).length,
      way:l.way||null, run:l.run||null, fate:l.fate||null, metN:Object.keys(l.met||{}).length,
      echoAt:l.echoAt||0, pathEchoAt:l.pathEchoAt||0,
      gender:l.gender||'', name:l.name||'', origin:l.origin||'',
      spirit:save&&save.spirit||null,
      guide, hour,
      panelOpen:pr.classList.contains('open'),
      panelPid:pr.dataset.pid||'',
      panelClass:(pr.firstElementChild&&pr.firstElementChild.className)||'',
      panelText:(pr.innerText||'').replace(/\\n{2,}/g,'\\n').trim(),
      panelTitle:(pr.querySelector('.panel-title,.ev-title,.lx-sheet-title')?.innerText||'').replace(/\\s+/g,' ').trim(),
      panelKicker:(pr.querySelector('.ev-kicker')?.innerText||'').replace(/\\s+/g,' ').trim(),
      panelAge:(pr.querySelector('.ev-age')?.innerText||'').replace(/\\s+/g,' ').trim(),
      evTitle:(pr.querySelector('.ev-title')?.innerText||'').replace(/\\s+/g,' ').trim(),
      evBody:(pr.querySelector('.ev-body')?.innerText||'').replace(/\\s+/g,' ').trim(),
      evOpts:optEv,
      evNext:!!document.getElementById('ev-next'),
      lxResult:(pr.querySelector('.lx-result')?.innerText||'').replace(/\\s+/g,' ').trim(),
      evDiff:(pr.querySelector('.ev-diff')?.innerText||'').replace(/\\s+/g,' ').trim(),
      evCheck:(pr.querySelector('.check-badge')?.innerText||'').trim(),
      isEvent:!!evPanel && !ycPanel,
      yearChoice:!!ycPanel && optY.length>0 && !pr.querySelector('[data-aopt]'),
      actionPanel:!!ycPanel && optA.length>0,
      optA, optY,
      hourTip: hourTipEl ? {key:hourTipEl.dataset.hourTip, text:(hourTipEl.innerText||'').replace(/\\s+/g,' ').trim()} : null,
      panelBtns:[...pr.querySelectorAll('button')].map(b=>({id:b.id,t:(b.innerText||'').replace(/\\s+/g,' ').trim().slice(0,40),cls:b.className,close:b.hasAttribute('data-close'),acopt:b.dataset.aopt,ev:b.dataset.ev,y:b.dataset.y})),
      hourGuide: (he&&!he.hidden&&vis(he)) ? {
        kicker:hgKicker, text:hgText, acts:hgActs,
        pointerEvents:getComputedStyle(he).pointerEvents,
        rect:(()=>{const r=he.getBoundingClientRect(); return {x:r.left,y:r.top,w:r.width,h:r.height}})()
      } : null,
      upcoming: (()=>{const e=document.getElementById('pr-events'); return e&&e.innerText.trim() ? e.innerText.replace(/\\n+/g,' | ').replace(/\\s+/g,' ').trim() : null;})(),
      goalBar: (goal&&!goal.hidden) ? {text:(goal.innerText||'').replace(/\\n+/g,' | ').replace(/\\s+/g,' ').trim(), top:goal.getBoundingClientRect().top} : null,
      firstRunNext: (()=>{const e=document.getElementById('first-run-next'); return e&&!e.hidden ? (e.innerText||'').replace(/\s+/g,' ').trim() : null;})(),
      actCard: actCard&&!actCard.hidden ? {kicker:(document.getElementById('ac-kicker')?.innerText||''),title:(document.getElementById('ac-title')?.innerText||''),body:(document.getElementById('ac-body')?.innerText||''),reward:(document.getElementById('ac-reward')?.innerText||''),btns:[...actCard.querySelectorAll('button')].map(b=>({id:b.id,t:b.innerText}))} : null,
      yearResult: yr&&yr.classList.contains('show') ? (yr.innerText||'').replace(/\\s+/g,' ').trim() : null,
      cardDuel: document.getElementById('card-duel')?.classList.contains('on') || false,
      duelText: document.getElementById('card-duel')?.innerText?.replace(/\\s+/g,' ').slice(0,300) || '',
      duelBtns: document.getElementById('card-duel')?.classList.contains('on') ? [...document.querySelectorAll('#card-duel button')].map(b=>({id:b.dataset.cd||'',cls:b.className,t:(b.innerText||'').replace(/\\s+/g,' ').trim().slice(0,30),disabled:b.disabled})) : [],
      death: /death|大限|终/.test(document.body.className) || !!document.querySelector('#death-screen:not([hidden]),.death-screen:not([hidden])'),
      toast,
      hourGuideElStyle: he ? {hidden:he.hidden, disp:getComputedStyle(he).display} : null,
      dock: (()=>{const d=document.getElementById('map-dock'); if(!d||d.hidden) return null; return {visible:vis(d), btns:[...d.querySelectorAll('button')].filter(b=>!b.hidden).map(b=>({id:b.id,act:b.dataset.action||'',t:(b.innerText||'').replace(/\\s+/g,' ').trim().slice(0,30),cls:b.className})), nextLabel:(document.getElementById('dock-next-label')?.innerText||'').trim()};})(),
      scrollW: document.documentElement.scrollWidth, innerW: innerWidth, innerH: innerHeight,
    };
  })()`);
  return raw;
}

// track state deltas
const _ledgerSeen = new Set();
function diffState(prev, now) {
  if (!now) return;
  for (const id of now.ledgerIds || []) {
    if (!_ledgerSeen.has(id)) {
      _ledgerSeen.add(id);
      const row = (now.ledgerDue||[]).find(x=>x.id===id) || {id};
      stateChanges.push({t:Math.round(playerSec*10)/10, kind:'ledger_add', id, detail:row, year:now.saveYear});
      note(`ledger_add:${id}`, {year:now.saveYear, detail:row});
    }
  }
}

function summary() {
  const cardCards = cards;
  const cardChars = cardCards.reduce((a,x)=>a+x.chars,0);
  const pureSec = cardChars / CPS;
  const inclSec = pureSec + cardCards.length * (CARD_DECISION + CARD_TRANSITION);
  const cats = {};
  for (const x of cardCards) cats[x.cat] = (cats[x.cat]||0)+1;
  return {
    t: Math.round(playerSec*10)/10,
    minutes: Math.round(playerSec/60*10)/10,
    cards: cardCards.length,
    cardChars,
    cardPureMin: Math.round(pureSec/60*10)/10,
    cardInclMin: Math.round(inclSec/60*10)/10,
    decisions: cardCards.filter(x=>x.chosen!=null).length,
    yearActions: timeline.filter(x=>x.kind==='annual_action_pick').length,
    guides: guides.map(g=>({key:g.key, mode:g.mode, t:g.t, method:g.method})),
    years: stateChanges.filter(x=>x.kind==='ledger_add').length,
    ledgerAdds: stateChanges.filter(x=>x.kind==='ledger_add'),
    cardCats: cats,
    ledgerAddsAll: stateChanges.filter(x=>x.kind==='ledger_add').length,
    wallSec: Math.round(ms()/1000),
  };
}

function catOf(id) {
  id = id || '';
  if (/^lg_/.test(id)) return 'ledger';
  if (/^s\d|^q2_|^ch\d/.test(id)) return 'story';
  if (/^o_pick|^goal_pick|^w_pick|^fate_pick|^lineage_pick/.test(id)) return 'pick';
  if (/^wx_|^dg_|^dc_|^ts_|^rv_|^w_/.test(id)) return 'way';
  if (/^a2_|^a2e/.test(id)) return 'mid';
  if (/^e_|^m_|^d_|^y_/.test(id)) return 'daily';
  if (/^c_/.test(id) || /_2$/.test(id)) return 'chain';
  if (/^echo_/.test(id)) return 'echo';
  return 'other';
}

function parseYearCost(text) {
  const t = String(text||'');
  const m = /[−-]\s*(\d+)\s*年/.exec(t);
  if (m) return Number(m[1]);
  // 中文数字一年 etc.
  if (/（[一二两三四五六七八九十百]+年）/.test(t) || /耗[一二两三四五六七八九十百]+年/.test(t)) return 1;
  return 0;
}
function isEchoId(id){ return /^lg_lg_/.test(id) || /^echo_/.test(id); }
function echoKind(id){
  if (/^lg_lg_/.test(id)) return '账本到期回响';
  if (/^echo_(evil|bond|omen)_/.test(id)) return '旧事回望';
  if (/^echo_(origin|way|goal|resolve|road)_/.test(id)) return '世界回声';
  return null;
}

// ============ 1. Title ============
await c.send('Storage.clearDataForOrigin', {origin: BASE, storageTypes: 'all'});
await c.send('Emulation.setDeviceMetricsOverride', {width:1440, height:900, deviceScaleFactor:1, mobile:false});
await c.navigate(BASE + '/', 2600);
await waitFor(`!!document.getElementById('menu-new') && document.body.classList.contains('title-mode')`, 8000);
const titleInfo = await c.evaluate(`(()=>({version:(document.getElementById('title-version')?.innerText||document.querySelector('.title-meta')?.innerText||'').trim(), body:document.body.innerText.slice(0,500), scripts:[...document.scripts].map(s=>s.src).filter(Boolean)}))()`);
addTime(5, 'title', '标题页阅读与点启航', {version:titleInfo.version});
timeline[timeline.length-1].version = titleInfo.version;
await screenshot('01-title-1440.png');
console.log('title', titleInfo.version, titleInfo.scripts.filter(x=>/index-/.test(x)));

// ============ 2. Click 启航 ============
await click('#menu-new');
await waitFor(`!!document.getElementById('first-run') && !document.getElementById('first-run').hidden && document.body.classList.contains('first-run')`, 8000);
addTime(1.2, 'transition', '标题→首局身份层');
const fr = await readState();
const frText = await c.evaluate(`document.getElementById('first-run').innerText.replace(/\\s+/g,' ').trim()`);
const frChars = nchars(frText);
addTime(frChars / CPS + 2, 'identity_read', '首局身份层阅读', {chars:frChars});
note('identity:first-run visible', {year:fr.saveYear, frNote: (frText.match(/名字与来处[^]*?本机/)||[''])[0]});
await screenshot('02-first-run-identity-1440.png');
// choose gender + name
await click(`[data-fr-gender]`);
await c.evaluate(`(()=>{const inp=document.getElementById('fr-name'); if(inp){inp.focus(); inp.value='阿青'; inp.dispatchEvent(new Event('input',{bubbles:true}));}})()`);
addTime(6, 'identity_input', '选身份与起名');
const frBeforeGo = await readState();

// ============ 3. 落第一笔 → fate overlay / origin card ============
await click('#first-run-go');
await waitFor(`!document.getElementById('fate-pick').hidden || !!document.querySelector('#panel-root .ev-panel')`, 6000);
let st = await readState();
let fateText = '';
if (await c.evaluate(`!document.getElementById('fate-pick').hidden`)) {
  fateText = await c.evaluate(`document.getElementById('fate-pick').innerText.replace(/\\s+/g,' ').trim()`);
  const fateChars = nchars(fateText);
  addTime(fateChars / CPS + 6, 'fate_read', '命格三选一阅读与决定', {chars:fateChars});
  await screenshot('03-fate-pick-1440.png');
  await click('[data-fp-confirm]');
  await sleep(500);
  await waitFor(`!!document.querySelector('#panel-root .ev-panel')`, 5000);
  st = await readState();
}
addTime(1.0, 'transition', '落第一笔→第一张卡');
// reconstruct first-card time from start: use playerSec; check <=60
const firstCardTime = playerSec;
note('first_card_visible', {playerSec:Math.round(firstCardTime*10)/10, within60: firstCardTime<=60});
console.log('first card at playerSec', firstCardTime.toFixed(1));

// ============ helpers for card handling ============
let prevState = st;
let lastCardKey = '';
let lastEventSig = '';
let inResult = false;
let currentCardRec = null;
let pendingDecisionKind = null; // 'action' etc.
let guideSeenKeys = new Set();
let hourTipSeen = {};
let early3ActionDone = false;
let firstCardDone = false;
let actionPlan = [];
let cycle = 0;
let lastTipDismissMethod = {};
let scrCount = 0;
const savedShots = new Set();

async function ensureShot(name) {
  if (savedShots.has(name)) return;
  savedShots.add(name);
  await screenshot(name);
}

async function handleEventCard(st) {
  const cardId = (st.saveYear != null ? await c.evaluate(`(()=>{try{return JSON.parse(localStorage.getItem('lingxu.session.v1')||'{}').card||''}catch{return ''}})()`) : '');
  if (st.evNext) {
    // result stage
    if (!currentCardRec) {
      // result stage after click
      addTime(nchars(st.lxResult + st.evDiff)/CPS + 2, 'card_result', (st.evTitle||'卡')+' · 结果', {chars:nchars(st.lxResult+st.evDiff)});
      await click('#ev-next');
      await sleep(650);
      return;
    }
    const resChars = nchars(st.lxResult) + nchars(st.evDiff);
    currentCardRec.resChars = resChars;
    currentCardRec.res = st.lxResult;
    currentCardRec.diff = st.evDiff;
    currentCardRec.chars = currentCardRec.titleChars + currentCardRec.bodyChars + currentCardRec.optChars + resChars;
    addTime(resChars / CPS + CARD_TRANSITION, 'card_result', currentCardRec.id + ' · 结果', {chars:resChars, id:currentCardRec.id});
    // update summary
    if (currentCardRec.ledgerAdded) {}
    await click('#ev-next');
    await sleep(650);
    inResult = false;
    return;
  }
  // new card
  const sig = `${cardId}|${st.evTitle}|${st.evBody.slice(0,40)}|${st.evOpts.length}`;
  if (sig === lastEventSig) { await sleep(250); return; }
  lastEventSig = sig;
  const titleChars = nchars(st.evTitle);
  const bodyChars = nchars(st.evBody);
  const opts = st.evOpts.map(o=>({...o, tChars:nchars(o.t)}));
  const optChars = opts.reduce((a,o)=>a+o.tChars,0);
  const charsNoRes = titleChars + bodyChars + optChars;
  const readSec = charsNoRes / CPS;
  const isEcho = isEchoId(cardId);
  const rec = {
    id: cardId, cat: catOf(cardId), year: st.saveYear, tStart: Math.round(playerSec*10)/10, tEnd: null,
    title: st.evTitle, kicker: st.panelKicker, age: st.panelAge,
    titleChars, bodyChars, optChars, chars: charsNoRes, resChars: 0,
    opts: opts.map(o=>({t:o.t, chip:o.chip})),
    chosen: null, chosenText: '', res: '', diff: '', source:'event',
  };
  // pick option
  let pickIdx = 0;
  if (/^lg_.*_open$/.test(cardId)) {
    pickIdx = 0; // 第一个选项为记账/开链
  } else if (cardId === 'goal_pick') {
    pickIdx = 0; // 结丹
  } else if (cardId === 'w_pick') {
    pickIdx = 0; // 剑
  } else {
    // lowest extra-year cost, avoid 斗法 chip if possible
    let best = 0, bestCost = 999, bestDuel = 9;
    opts.forEach((o,i)=>{
      const cost = parseYearCost(o.full);
      const duel = /斗法/.test(o.chip) ? 1 : 0;
      const score = cost*10 + duel;
      if (score < bestCost*10 + bestDuel) { best = i; bestCost = cost; bestDuel = duel; }
    });
    pickIdx = best;
  }
  const chosenOpt = opts[pickIdx] || opts[0];
  rec.chosen = pickIdx;
  rec.chosenText = chosenOpt ? chosenOpt.t : '';
  rec.readSec = Math.round(readSec*10)/10;
  rec.decisionSec = CARD_DECISION;
  cards.push(rec);
  currentCardRec = rec;
  addTime(readSec + CARD_DECISION, 'card', `${cardId||'?'} · ${st.evTitle}`, {chars:charsNoRes, id:cardId, cat:rec.cat});
  console.log(`[card t=${Math.round(playerSec)}s y=${st.saveYear}] ${cardId||'?'} · ${st.evTitle} (${charsNoRes}c, pick=${pickIdx})`);
  // screenshots for key checkpoints
  if (cardId === 'goal_pick') { await ensureShot('11-goal-pick-1440.png'); note('goal_pick options', {opts:opts.map(o=>o.t)}); }
  if (cardId === 'w_pick') { await ensureShot('12-way-pick-1440.png'); }
  if (isEcho) { await ensureShot(`echo-${cardId}.png`); note('echo_card:'+cardId, {kind:echoKind(cardId), year:st.saveYear}); }
  if (/^lg_.*_open$/.test(cardId)) { await ensureShot(`ledger-open-${cardId}-1440.png`); note('ledger_opener:'+cardId, {year:st.saveYear}); }
  if (/^s\d\d_/.test(cardId) && !savedShots.has('first-main-story-1440.png')) { await ensureShot('13-first-main-story-1440.png'); }
  // click chosen
  await click(`#panel-root [data-ev="${pickIdx}"]`);
  await sleep(450);
  const st2 = await readState();
  if (st2.evNext) {
    // capture result now
    const resChars = nchars(st2.lxResult) + nchars(st2.evDiff);
    rec.resChars = resChars;
    rec.res = st2.lxResult;
    rec.diff = st2.evDiff;
    rec.chars = titleChars + bodyChars + optChars + resChars;
    addTime(resChars / CPS + CARD_TRANSITION, 'card_result', (cardId||'?') + ' · 结果', {chars:resChars, id:cardId});
    // goal checkpoint
    if (cardId === 'goal_pick') {
      const s3 = await readState();
      note('after_goal', {goalBar:s3.goalBar, run:s3.run});
    }
    await click('#ev-next');
    await sleep(650);
    currentCardRec = null;
    inResult = false;
    return;
  }
  // some cards open duel etc; fall through
  currentCardRec = null;
}

async function handleActionPanel(st) {
  const ptext = st.panelText;
  const chars = nchars(ptext);
  addTime(chars / CPS + 6, 'annual_action_pick', st.panelKicker || st.panelTitle || '年度行动', {chars});
  // choose option: prefer chip '选它' (non-entry), first
  const opts = st.optA;
  let idx = opts.findIndex(o=>o.chip==='选它');
  if (idx < 0) idx = 0;
  const o = opts[idx] || opts[0];
  timeline[timeline.length-1].actOption = o ? o.id : '';
  timeline[timeline.length-1].actLabel = o ? o.t : '';
  if (o) await click(`#panel-root [data-aopt="${o.id}"]`);
  console.log(`[action t=${Math.round(playerSec)}s y=${st.saveYear}] ${o?o.id:''} ${st.panelKicker||''}`);
  await sleep(650);
}

async function handleYearChoice(st) {
  const chars = nchars(st.panelText);
  addTime(chars / CPS + 6, 'year_choice', '沙漏年牌', {chars});
  const o = st.optY[0];
  if (o) await click(`#panel-root [data-y="${o.id}"]`);
  await sleep(650);
}

async function handleGuide(st) {
  const g = st.hourGuide;
  if (!g) return;
  const kicker = g.kicker || '';
  let mode = 'unknown', key = kicker;
  if (/第一世 · 第一年/.test(kicker)) { mode = 'intro'; key = 'intro'; }
  else if (/第一段 · 前三年/.test(kicker)) { mode = 'early3'; key = 'early3'; }
  else if (/新手指引/.test(kicker)) { mode = 'tip'; key = /六行动/.test(kicker)?'actions':/因果账/.test(kicker)?'ledger':/人情/.test(kicker)?'gift':/破境/.test(kicker)?'break':/丹道/.test(kicker)?'alchemy':/云游/.test(kicker)?'yujian':'tip'; }
  else if (/下一步/.test(kicker)) { mode = 'next'; key = 'next'; }
  const tShow = Math.round(playerSec*10)/10;
  // non-blocking check if map dock visible
  let nonBlock = null;
  if (st.dock && st.dock.visible) {
    nonBlock = await c.evaluate(`(()=>{const b=document.querySelector('#dock-actions [data-action="travel"]'); if(!b) return null; const r=b.getBoundingClientRect(); const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2); return {hit:e?e.closest('#dock-actions [data-action]')?'dock-action':'other':'none', hitId:e?e.id:'', hitCls:e?e.className:'', pe:getComputedStyle(document.getElementById('hour-guide')).pointerEvents};})()`);
  }
  const rec = {t:tShow, mode, key, kicker, text:g.text, acts:g.acts, nonBlock, dismissedAt:null, method:null};
  guides.push(rec);
  if (mode === 'tip' && hourTipSeen[key]) { note('GUIDE_DUPLICATE', {key, t:tShow}); }
  hourTipSeen[key] = (hourTipSeen[key]||0)+1;
  const gchars = nchars(g.kicker + g.text + g.acts.map(a=>a.t).join(''));
  console.log(`[guide t=${tShow}s] ${mode}:${key}`);
  // screenshot selected tips
  if (mode === 'intro') await ensureShot('08-year1-intro-1440.png');
  if (mode === 'early3') await ensureShot('09-early3-tip-1440.png');
  if (mode === 'tip') await ensureShot(`10-tip-${key}-1440.png`);
  if (mode === 'tip' && key === 'actions' && !rec.dismissedAt && !globalThis.__actionsNonBlockTested) {
    globalThis.__actionsNonBlockTested = true;
    // test non-blocking: click dock travel directly while tip visible
    const dockRect = await clickEval(`document.querySelector('#dock-actions [data-action="travel"]')`);
    addTime(1.5, 'guide_nonblock_click', '提示浮层在场时直接点底栏游历', {});
    await sleep(500);
    const stAfter = await readState();
    note('actions_tip_nonblock', {elementFromPoint:nonBlock, panelOpened:stAfter.actionPanel, panelTitle:stAfter.panelTitle, pe:nonBlock&&nonBlock.pe});
    // close panel with Esc
    await c.key('Escape','Escape',27);
    await sleep(500);
    // tip should reappear or still visible
    const stAfterClose = await readState();
    note('actions_tip_after_esc', {hourGuide:stAfterClose.hourGuide});
    // dismiss now
    const dismissBtn = stAfterClose.hourGuide?.acts?.find(a=>a.id==='hg-ok') ? '#hg-ok' : (stAfterClose.hourGuide?.acts?.find(a=>a.id==='hg-x') ? '#hg-x' : '#hg-ok');
    addTime(gchars / CPS + 1.5, 'guide_dismiss', '关闭六行动提示', {chars:gchars});
    await click(dismissBtn);
    await sleep(500);
    rec.method = dismissBtn; rec.dismissedAt = Math.round(playerSec*10)/10;
    return;
  }
  if (mode === 'intro') {
    // click CTA: 回舆图 / 第一步
    addTime(gchars / CPS + 2, 'guide_action', '第一年账本一句 · 主按钮', {chars:gchars});
    const cta = g.acts.find(a=>a.id==='hg-cta');
    if (cta) await click('#hg-cta'); else await click('#hg-ok');
    await sleep(700);
    rec.method = cta ? '#hg-cta' : '#hg-ok'; rec.dismissedAt = Math.round(playerSec*10)/10;
    // if fog to map transition
    if (!(await readState()).actionPanel) await sleep(900);
    return;
  }
  if (mode === 'early3') {
    addTime(gchars / CPS + 2, 'guide_action', '前三年目标与账本提示', {chars:gchars});
    if (!early3ActionDone) {
      early3ActionDone = true;
      // click 看因果 to open ledger panel
      const cta = g.acts.find(a=>a.id==='hg-cta');
      if (cta) { await click('#hg-cta'); await sleep(650); }
      const stPanel = await readState();
      if (stPanel.panelOpen && stPanel.hourTip) {
        note('ledger_panel_inline_tip', {key:stPanel.hourTip.key, text:stPanel.hourTip.text});
        addTime(nchars(stPanel.hourTip.text)/CPS + 1.5, 'panel_tip_read', '因果页内嵌提示', {chars:nchars(stPanel.hourTip.text)});
        await ensureShot('14-ledger-panel-tip-1440.png');
        // close tip via × then close panel
        const hasX = await c.evaluate(`!!document.querySelector('#panel-root [data-hour-tip-close]')`);
        if (hasX) await click('#panel-root [data-hour-tip-close]'); else await click('#panel-root [data-close]');
        await sleep(250);
        await c.key('Escape','Escape',27);
        await sleep(450);
      } else if (stPanel.panelOpen) {
        await c.key('Escape','Escape',27);
        await sleep(400);
      }
      rec.method = '看因果→面板×'; rec.dismissedAt = Math.round(playerSec*10)/10;
      return;
    }
    // later early3: dismiss
    await click('#hg-ok');
    await sleep(400);
    rec.method = '#hg-ok'; rec.dismissedAt = Math.round(playerSec*10)/10;
    return;
  }
  if (mode === 'tip') {
    addTime(gchars / CPS + 1.5, 'guide_dismiss', `关闭提示:${key}`, {chars:gchars});
    // Some tips test panel-embedded path
    if (key === 'alchemy' && !globalThis.__alchemyPanelTested) {
      globalThis.__alchemyPanelTested = true;
      // open alchemy panel via dock-next-go if available else #btn-more? Use __scene.open('alchemy')? To mimic player, click dock-next-go
      const goBtn = await c.evaluate(`(()=>{const b=document.getElementById('dock-next-go'); return b&&!b.hidden?b.innerText.trim():null})()`);
      if (goBtn) { await click('#dock-next-go'); await sleep(600); }
      else { await c.evaluate(`window.__scene && window.__scene.open('alchemy')`); await sleep(300); }
      const stP = await readState();
      if (stP.panelOpen && stP.hourTip) {
        note('alchemy_panel_inline_tip', {key:stP.hourTip.key, panelTitle:stP.panelTitle, text:stP.hourTip.text});
        await ensureShot('15-alchemy-panel-tip-1440.png');
        addTime(nchars(stP.hourTip.text)/CPS + 1.5, 'panel_tip_read', '炼丹房内嵌提示', {chars:nchars(stP.hourTip.text)});
        await click('#panel-root [data-hour-tip-close]');
        await sleep(200);
        await c.key('Escape','Escape',27);
        await sleep(400);
        rec.method = '底栏去炼丹房→面板×'; rec.dismissedAt = Math.round(playerSec*10)/10;
        return;
      }
      if (stP.panelOpen) { await c.key('Escape','Escape',27); await sleep(300); }
    }
    if (key === 'break' && !globalThis.__breakPanelTested) {
      globalThis.__breakPanelTested = true;
      await click('#btn-break'); await sleep(600);
      const stP = await readState();
      if (stP.panelOpen && stP.hourTip) {
        note('break_panel_inline_tip', {key:stP.hourTip.key, panelTitle:stP.panelTitle, text:stP.hourTip.text});
        await ensureShot('16-break-panel-tip-1440.png');
        addTime(nchars(stP.hourTip.text)/CPS + 1.5, 'panel_tip_read', '破境内嵌提示', {chars:nchars(stP.hourTip.text)});
        await click('#panel-root [data-hour-tip-close]');
        await sleep(200);
        await c.key('Escape','Escape',27);
        await sleep(400);
        rec.method = '破境面板×'; rec.dismissedAt = Math.round(playerSec*10)/10;
        return;
      }
      if (stP.panelOpen) { await c.key('Escape','Escape',27); await sleep(300); }
    }
    // default dismiss (alternate × / 知道了)
    const useX = key === 'gift';
    const sel = useX && g.acts.some(a=>a.id==='hg-x') ? '#hg-x' : '#hg-ok';
    await click(sel);
    await sleep(400);
    rec.method = sel; rec.dismissedAt = Math.round(playerSec*10)/10;
    return;
  }
  if (mode === 'next') {
    // desktop shouldn't see; dismiss/click
    addTime(gchars / CPS + 1.5, 'guide_next', '窄屏下一步', {chars:gchars});
    if (g.acts.some(a=>a.id==='hg-cta')) await click('#hg-cta'); else await click('#hg-ok');
    await sleep(450);
    rec.method = '#hg-cta'; rec.dismissedAt = Math.round(playerSec*10)/10;
    return;
  }
  await click('#hg-ok'); await sleep(300);
}

// ============ main loop ============
let stcur = await readState();
let lastLoopSig = '';
let sameLoopN = 0;
let prevSt = stcur;
let idleGuard = 0;
let lastActionYear = -1;
let actionCycle = 0;
let seq = 0;
cards._ = null;
// remove accidental key
delete cards._;

async function handlePlainPanel(st) {
  // opened deliberately; close it via Esc (robust for long panels)
  await c.key('Escape','Escape',27);
  await sleep(400);
}

while (playerSec < LIMIT_SEC && seq++ < 5000) {
  const st = await readState();
  const loopSig = [st.bodyCls, st.saveYear, st.panelOpen, st.panelClass, st.panelTitle, st.evTitle, st.hourGuide&&st.hourGuide.kicker, st.actionPanel, st.yearChoice, st.firstRunNext, st.hourTip&&st.hourTip.key, Math.round(playerSec)].join('|');
  if (loopSig === lastLoopSig) { sameLoopN++; if (sameLoopN > 25) { note('STUCK_LOOP', {sig:loopSig, st:{url:st.url, bodyCls:st.bodyCls, panelTitle:st.panelTitle, hourGuide:st.hourGuide, hourTip:st.hourTip, toast:st.toast}}); console.log('STUCK', loopSig); break; } } else { sameLoopN = 0; lastLoopSig = loopSig; }
  diffState(prevSt, st);
  prevSt = st;
  // checkpoints
  if (playerSec >= 1800) snapNow('30min');
  if (playerSec >= 3600) snapNow('60min');
  if (playerSec >= LIMIT_SEC) break;

  if (st.cardDuel) {
    // handle card duel: try retreat or attack
    note('card_duel', {text:st.duelText, btns:st.duelBtns.map(b=>b.t)});
    const closeBtn = st.duelBtns.find(b=>b.cls.includes('cd-close'));
    if (closeBtn) { await clickEval(`document.querySelector('#card-duel [data-cd-close]')`); await sleep(400); continue; }
    const retreat = st.duelBtns.find(b=>b.id==='retreat' && !b.disabled);
    if (retreat) { await clickEval(`document.querySelector('#card-duel [data-cd="retreat"]')`); await sleep(300); continue; }
    const atk = st.duelBtns.find(b=>b.id==='attack' && !b.disabled) || st.duelBtns.find(b=>!b.disabled && b.cls.includes('cd-act'));
    if (atk) { await clickEval(`document.querySelector('#card-duel [data-cd="${atk.id}"]')`); await sleep(250); continue; }
    await sleep(250); continue;
  }
  if (st.death) { note('DEATH', {year:st.saveYear, t:playerSec}); break; }
  if (st.actCard) {
    // G-11 act card overlay: count read + close
    const t = st.actCard.kicker + st.actCard.title + st.actCard.body + st.actCard.reward;
    const chars = nchars(t);
    addTime(chars / CPS + 2, 'act_card', st.actCard.title || '五幕目标卡', {chars});
    note('act_card', st.actCard);
    await ensureShot('17-act-card-1440.png');
    await click('#ac-ok'); await sleep(400); continue;
  }
  if (st.isEvent && st.panelOpen) {
    await handleEventCard(st);
    continue;
  }
  if (st.actionPanel) {
    await handleActionPanel(st);
    continue;
  }
  if (st.yearChoice) {
    await handleYearChoice(st);
    continue;
  }
  if (st.firstRunNext) {
    const chars = nchars(st.firstRunNext);
    addTime(chars / CPS + 2, 'first_run_next', '第一笔已落 · 去广场', {chars});
    note('first_run_next', {text: st.firstRunNext});
    await ensureShot('05-first-run-next-1440.png');
    await click('#first-run-next-go');
    await sleep(2300);
    continue;
  }
  const gateBtn = st.panelOpen ? await c.evaluate(`(()=>{const b=document.getElementById('roll'); return b&&b.getBoundingClientRect().width>0?true:false})()`) : false;
  if (gateBtn) {
    const chars = nchars(st.panelText);
    addTime(chars / CPS + 6, 'gate_panel', '测灵根前阅读', {chars});
    await ensureShot('06-gate-panel-1440.png');
    await click('#roll');
    await sleep(650);
    const sp = await readState();
    const schars = nchars(sp.panelText);
    addTime(schars / CPS + 4, 'spirit_result', '测灵根结果', {chars:schars});
    const nextLine = (sp.panelText.match(/下一步：[^\n]+/)||[''])[0];
    note('spirit_result', {saveSpirit:sp.spirit, nextLine, panelText:sp.panelText, toast:sp.toast});
    await ensureShot('07-spirit-result-1440.png');
    await c.key('Escape','Escape',27);
    await sleep(700);
    continue;
  }
  if (st.panelOpen) {
    // unexpected plain panel (e.g., fate? or opening); handle inline tip maybe
    if (st.hourTip) note('panel_inline_tip_other', {key:st.hourTip.key, title:st.panelTitle});
    await handlePlainPanel(st);
    continue;
  }
  if (st.hourGuide) {
    await handleGuide(st);
    continue;
  }
  if (st.yearResult) {
    const chars = nchars(st.yearResult);
    addTime(chars / CPS + 1, 'year_result', '年结反馈', {chars});
    note('year_result', {text:st.yearResult, year:st.saveYear});
    await clickEval(`document.getElementById('year-result')`);
    await sleep(150);
    continue;
  }
  if (!st.onMap) {
    // non-map scene: return to map
    if (await c.evaluate(`!!document.getElementById('back-map')`)) { await click('#back-map'); await sleep(900); }
    else { await sleep(300); }
    continue;
  }
  // on map, idle: choose annual action or deliberate panel check
  const year = st.saveYear || 16;
  if (st.dock) {
    // deliberate ledger panel check once when ledger exists
    if (!globalThis.__ledgerPanelChecked && (st.ledgerIds||[]).length > 0) {
      globalThis.__ledgerPanelChecked = true;
      await click('#btn-ledger'); await sleep(600);
      const sp = await readState();
      note('ledger_panel_open', {title:sp.panelTitle, text:sp.panelText.slice(0,400), hourTip:sp.hourTip});
      await ensureShot('18-ledger-panel-1440.png');
      if (sp.hourTip) {
        addTime(nchars(sp.hourTip.text)/CPS + 1.5, 'panel_tip_read', '因果账内嵌提示', {chars:nchars(sp.hourTip.text)});
        await click('#panel-root [data-hour-tip-close]'); await sleep(200);
      }
      await c.key('Escape','Escape',27); await sleep(400);
      continue;
    }
    // deliberate bio check after goal chosen
    if (!globalThis.__bioChecked && st.run && st.run.key) {
      globalThis.__bioChecked = true;
      await click('#btn-bio'); await sleep(600);
      const sp = await readState();
      note('bio_panel_after_goal', {title:sp.panelTitle, text:sp.panelText.slice(0,1200), goalBar:sp.goalBar, upcoming:sp.upcoming});
      await ensureShot('19-bio-after-goal-1440.png');
      await c.key('Escape','Escape',27); await sleep(400);
      continue;
    }
    // choose annual action
    let actionId = 'travel';
    const actionSeq = ['travel','travel','travel','travel','travel','travel','travel','travel','seclude','travel','visit','travel','work','travel','rest','travel','explore'];
    actionId = actionSeq[actionCycle % actionSeq.length];
    actionCycle++;
    // if action unavailable (no options) fallback to travel next time
    const okBtn = await c.evaluate(`(()=>{const b=document.querySelector('#dock-actions [data-action="${actionId}"]'); if(!b) return null; const r=b.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2,vis:r.width>0&&r.height>0};})()`);
    if (!okBtn || !okBtn.vis) { actionId = 'travel'; }
    let clicked = null;
    try { clicked = await click(`#dock-actions [data-action="${actionId}"]`); } catch { clicked = null; }
    if (!clicked) { await sleep(300); continue; }
    await sleep(500);
    const after = await readState();
    if (!after.actionPanel) {
      // toast e.g. action unavailable; fallback next loop
      note('action_not_open', {actionId, toast:after.toast, year});
      await sleep(250);
    }
    continue;
  }
  // no dock? maybe narrow? or still loading
  await sleep(300);
  idleGuard++;
  if (idleGuard > 50) { note('STUCK_no_dock', {bodyCls:st.bodyCls, url:st.url, hourGuide:st.hourGuide}); break; }
}

// final state
const stFinal = await readState();
diffState(prevState, stFinal);
if (playerSec >= 3600) snapNow('60min');
else snapNow('end');
await screenshot('20-final-1440.png');

const result = {
  meta: {
    base: BASE, port: PORT, viewport:'1440x900', minutes: MINUTES,
    cpm: CPM, cardDecisionSec: CARD_DECISION, cardTransitionSec: CARD_TRANSITION,
    startedAt: new Date().toISOString(), wallSec: Math.round(ms()/1000),
  },
  titleInfo,
  firstCardTime: Math.round(firstCardTime*10)/10,
  totalSec: Math.round(playerSec*10)/10,
  summary: summary(),
  checkpoints,
  guides,
  noteList: notes,
  stateChanges,
  cards,
  timeline,
  finalSave: {
    year: stFinal.saveYear, span: stFinal.saveSpan, merit: stFinal.merit, way: stFinal.way, run: stFinal.run,
    ledger: stFinal.ledgerDue, seenN: stFinal.seenN, fate: stFinal.fate, origin: stFinal.origin, spirit: stFinal.spirit,
    hour: stFinal.hour, guide: stFinal.guide,
  },
  consoleErrors, pageErrors, netFails,
};
fs.mkdirSync('/tmp/w606',{recursive:true});
fs.writeFileSync('/tmp/w606/main-run-result.json', JSON.stringify(result, null, 2));
fs.writeFileSync(`${OUTDIR}/first-hour-timeline.json`, JSON.stringify(result, null, 2));
try { await c.send('Page.close'); } catch {}
c.close();
console.log('DONE', JSON.stringify(result.summary, null, 1));
console.log('checkpoints', Object.keys(checkpoints).map(k=>`${k}: cards=${checkpoints[k].cards} pure=${checkpoints[k].cardPureMin} incl=${checkpoints[k].cardInclMin} min=${checkpoints[k].minutes}`).join(' | '));
console.log('errors', consoleErrors.length, pageErrors.length, netFails.length, consoleErrors.slice(0,3), pageErrors.slice(0,3), netFails.slice(0,3));
