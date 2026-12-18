// Minimal CDP client (zero deps, Node 22 WebSocket)
export async function listPages(port=9333){
  const r = await fetch(`http://127.0.0.1:${port}/json`);
  return await r.json();
}
export async function newPage(url='about:blank', port=9333){
  const r = await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(url)}`, {method:'PUT'});
  return await r.json();
}
export class CDP {
  constructor(wsUrl){ this.wsUrl=wsUrl; this.id=0; this.pending=new Map(); this.events=[]; this.listeners=[]; }
  async connect(){
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((res,rej)=>{ this.ws.onopen=()=>res(); this.ws.onerror=(e)=>rej(new Error('ws error')); });
    this.ws.onmessage = (ev)=>{
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const {res,rej} = this.pending.get(msg.id); this.pending.delete(msg.id);
        if (msg.error) rej(new Error(JSON.stringify(msg.error))); else res(msg.result);
      } else if (msg.method) {
        this.events.push(msg);
        for (const fn of this.listeners) fn(msg);
      }
    };
    return this;
  }
  send(method, params={}){
    const id=++this.id;
    return new Promise((res,rej)=>{ this.pending.set(id,{res,rej}); this.ws.send(JSON.stringify({id,method,params})); });
  }
  on(fn){ this.listeners.push(fn); }
  async evaluate(expression, awaitPromise=true, returnByValue=true){
    const r = await this.send('Runtime.evaluate', {expression, awaitPromise, returnByValue, userGesture:true});
    if (r.exceptionDetails) throw new Error('EVAL: '+(r.exceptionDetails.exception?.description||JSON.stringify(r.exceptionDetails)));
    return r.result?.value;
  }
  async navigate(url, waitMs=1500){
    await this.send('Page.enable');
    await this.send('Page.navigate', {url});
    await new Promise(r=>setTimeout(r, waitMs));
  }
  async screenshot(path){
    const {data} = await this.send('Page.captureScreenshot', {format:'png'});
    const fs = await import('node:fs');
    fs.writeFileSync(path, Buffer.from(data,'base64'));
    return path;
  }
  async setViewport(width,height,deviceScaleFactor=1,mobile=false){
    await this.send('Emulation.setDeviceMetricsOverride', {width,height,deviceScaleFactor,mobile});
  }
  async clickSelector(sel){
    const rect = await this.evaluate(`(()=>{const el=document.querySelector(${JSON.stringify(sel)}); if(!el) return null; const r=el.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height,vis: r.width>0&&r.height>0};})()`);
    if (!rect || !rect.vis) throw new Error('not visible: '+sel+' '+JSON.stringify(rect));
    for (const type of ['mousePressed','mouseReleased']) {
      await this.send('Input.dispatchMouseEvent', {type, x:rect.x, y:rect.y, button:'left', clickCount:1});
    }
    return rect;
  }
  async key(key, code, keyCode){
    await this.send('Input.dispatchKeyEvent', {type:'keyDown', key, code, windowsVirtualKeyCode:keyCode, nativeVirtualKeyCode:keyCode});
    await this.send('Input.dispatchKeyEvent', {type:'keyUp', key, code, windowsVirtualKeyCode:keyCode, nativeVirtualKeyCode:keyCode});
  }
  async waitFor(expr, timeout=15000, interval=100){
    const t0=Date.now();
    while(Date.now()-t0<timeout){
      try { if (await this.evaluate(expr)) return true; } catch {}
      await new Promise(r=>setTimeout(r,interval));
    }
    return false;
  }
  close(){ try{this.ws.close();}catch{} }
}
export async function connectNew(url='about:blank', port=9333){
  const page = await newPage(url, port);
  const c = new CDP(page.webSocketDebuggerUrl);
  await c.connect();
  await c.send('Runtime.enable');
  await c.send('Page.enable');
  await c.send('Log.enable');
  await c.send('Network.enable');
  return {c, page};
}
