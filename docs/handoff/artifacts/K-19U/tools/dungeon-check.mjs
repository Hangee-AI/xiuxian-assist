import { spawn } from 'node:child_process';
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
const PORT=9337;
class CDP{constructor(ws){this.ws=ws;this.id=0;this.pending=new Map();this.h=[];ws.addEventListener('message',ev=>{const m=JSON.parse(ev.data);if(m.id&&this.pending.has(m.id)){const p=this.pending.get(m.id);this.pending.delete(m.id);m.error?p.reject(new Error(JSON.stringify(m.error))):p.resolve(m.result);}else if(m.method)for(const f of this.h)f(m);});}send(method,params={}){const id=++this.id;return new Promise((resolve,reject)=>{this.pending.set(id,{resolve,reject});this.ws.send(JSON.stringify({id,method,params}));});}on(f){this.h.push(f);}}
const srv=spawn('node',['/workspace/out/k19u/static-server.mjs','/workspace/repo/repo-tmp/dist','5299'],{stdio:'ignore'});
await sleep(600);
const t=await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`,{method:'PUT'})).json();
const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.addEventListener('open',r);ws.addEventListener('error',j);});
const c=new CDP(ws);const errs=[],warns=[],excs=[];
c.on(m=>{if(m.method==='Runtime.consoleAPICalled'){const s=m.params.args.map(a=>a.value??a.description??'').join(' ').slice(0,200);if(m.params.type==='error')errs.push(s);if(m.params.type==='warning')warns.push(s);}if(m.method==='Runtime.exceptionThrown')excs.push((m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text||'').slice(0,200));});
await c.send('Page.enable');await c.send('Runtime.enable');
await c.send('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
await c.send('Page.navigate',{url:'http://127.0.0.1:5299/dungeon.html'});
await sleep(4500);
const r=await c.send('Runtime.evaluate',{expression:`(()=>{const c=document.querySelector('canvas');if(!c)return {noCanvas:true};const g=c.getContext('2d');let nonblank=0;try{const d=g.getImageData(0,0,c.width,c.height).data;const step=4*97;for(let i=0;i<d.length;i+=step){if(d[i]||d[i+1]||d[i+2]||d[i+3])nonblank++;}}catch(e){return {err:e.message}}return {w:c.width,h:c.height,nonblank,fallback:!!window.__lxArtFallback,dbg:!!window.__lxDebug};})()`,returnByValue:true});
console.log(JSON.stringify({eval:r.result.value,errs,warns:warns.slice(0,5),excs},null,2));
ws.close();srv.kill();
