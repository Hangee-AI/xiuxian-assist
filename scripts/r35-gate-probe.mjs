#!/usr/bin/env node
/* R-35 快速探针：直达测灵根页，拍 idle / 仪式 / 结果，并检查结果卡是否可见。 */
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { fileURLToPath } from 'node:url'; import { spawn } from 'node:child_process';
import { resolveBrowser } from './lib/browser-env.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(root, 'dist'); const OUT = path.join(root, 'docs/review/r35-gate-probe'); fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const MIME = { '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf' };
const server = http.createServer((req,res)=>{ const u=new URL(req.url||'/','http://x'); let rel=decodeURIComponent(u.pathname); if(rel==='/') rel='/index.html'; const abs=path.resolve(DIST,'.'+rel); if(abs!==DIST && !abs.startsWith(DIST+path.sep)) return res.writeHead(403).end(); fs.stat(abs,(e,st)=>{ if(e||!st.isFile()) return res.writeHead(404).end(); res.writeHead(200,{'content-type':MIME[path.extname(abs).toLowerCase()]||'application/octet-stream','content-length':st.size,'cache-control':'no-store'}); fs.createReadStream(abs).pipe(res); }); });
const port = await new Promise(r=>server.listen(0,'127.0.0.1',()=>r(server.address().port)));
const cdpPort = 9950 + Math.floor(Math.random()*40); const userDir = fs.mkdtempSync(path.join(os.tmpdir(),'lx-gate-probe-'));
const chrome = spawn(resolveBrowser(''), ['--headless=new','--disable-gpu','--enable-unsafe-swiftshader','--hide-scrollbars','--no-first-run','--no-sandbox','--disable-dev-shm-usage',`--user-data-dir=${userDir}`,`--remote-debugging-port=${cdpPort}`,'--window-size=1440,900','about:blank'], { stdio:'ignore' });
let ws; let id=0; const pending=new Map();
const send=(method,params={},timeout=20000)=>new Promise(res=>{ const n=++id; const t=setTimeout(()=>{pending.delete(n);res(undefined);},timeout); pending.set(n,v=>{clearTimeout(t);res(v);}); ws.send(JSON.stringify({id:n,method,params})); });
const evalJs = async (expr) => { const r = await send('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true},15000); return r?.result?.result?.value; };
const shot = async (name) => { const r = await send('Page.captureScreenshot',{format:'png'}); if(r?.result?.data){ fs.writeFileSync(path.join(OUT,name), Buffer.from(r.result.data,'base64')); console.log('shot', name); } };
try {
  let target=null; for(let i=0;i<100;i++){ try{ const list=await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json(); const p=list.find(t=>t.type==='page'); if(p?.webSocketDebuggerUrl){target=p.webSocketDebuggerUrl;break;} }catch{} await sleep(150); }
  ws = new WebSocket(target); await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=rej;});
  ws.onmessage=(ev)=>{ const m=JSON.parse(ev.data); if(m.id && pending.has(m.id)){ pending.get(m.id)(m); pending.delete(m.id); } };
  await send('Page.enable'); await send('Runtime.enable');
  for (const vp of [{id:'1440x900',w:1440,h:900},{id:'390x844',w:390,h:844}]) {
    await send('Storage.clearDataForOrigin',{origin:`http://127.0.0.1:${port}`,storageTypes:'local_storage'});
    await send('Emulation.setDeviceMetricsOverride',{width:vp.w,height:vp.h,deviceScaleFactor:1,mobile:vp.w<600});
    await send('Page.navigate',{url:`http://127.0.0.1:${port}/scenes.html?scene=map`});
    let ready=false; for(let i=0;i<220;i++){ ready=await evalJs("!!(window.__scene && document.getElementById('lx-boot')?.classList.contains('done'))"); if(ready) break; await sleep(300); }
    console.log('ready', vp.id, ready);
    await evalJs("(()=>{const f=document.getElementById('fate-pick'); if(f) f.style.setProperty('display','none','important'); window.__scene && window.__scene.open('gate');})()"); await sleep(1300);
    await shot(`${vp.id}-gate-idle.png`);
    await evalJs("document.getElementById('roll')?.click()"); await sleep(900);
    await shot(`${vp.id}-gate-cine.png`);
    await evalJs("document.getElementById('spirit-cine-skip')?.click()"); await sleep(2600);
    await evalJs("(()=>{const f=document.getElementById('fate-pick'); if(f) f.style.setProperty('display','none','important');})()"); await sleep(150);
    await shot(`${vp.id}-gate-result.png`);
    const info = await evalJs(`(() => { const c=document.querySelector('.spirit-card'); if(!c) return {no:'card'}; const b=document.querySelector('.sp-body'); const r=c.getBoundingClientRect(); const cs=getComputedStyle(c); return {rect:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)], opacity:cs.opacity, color:cs.color, text:(c.innerText||'').replace(/\\s+/g,' ').slice(0,80), bodyOpacity:b?getComputedStyle(b).opacity:null, ptext:document.querySelector('.gp-result')?.innerText?.slice(0,120)}; })()`);
    console.log(vp.id, JSON.stringify(info));
    await evalJs("document.querySelector('#panel-root [data-close]')?.click()"); await sleep(400);
  }
} catch(e){ console.error('ERR', e); }
try{ws?.close();}catch{} try{chrome.kill('SIGKILL');}catch{} try{fs.rmSync(userDir,{recursive:true,force:true});}catch{} try{server.close();}catch{}
