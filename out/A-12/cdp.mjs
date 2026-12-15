// minimal CDP helper for A-12 live probes (no deps; Node >= 22)
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const PORT = 9333;
const BASE = `http://127.0.0.1:${PORT}`;

export async function launch() {
  const proc = spawn('/opt/google/chrome/chrome', [
    '--headless=new', `--remote-debugging-port=${PORT}`,
    '--user-data-dir=/tmp/a12-chrome', '--no-sandbox', '--disable-gpu',
    '--disable-dev-shm-usage', '--hide-scrollbars',
    '--window-size=1440,900', 'about:blank',
  ], { stdio: 'ignore', detached: true });
  proc.unref();
  for (let i = 0; i < 60; i++) {
    try { const r = await fetch(`${BASE}/json/version`); if (r.ok) return proc; } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('chromium did not start');
}

export async function newTab(url = 'about:blank') {
  const r = await fetch(`${BASE}/json/new?${encodeURIComponent(url)}`, { method: 'PUT' });
  return r.json();
}

export class Tab {
  constructor(info) { this.info = info; this.id = 0; this.pending = new Map(); }
  async open() {
    this.ws = new WebSocket(this.info.webSocketDebuggerUrl);
    await new Promise((res, rej) => { this.ws.onopen = res; this.ws.onerror = rej; });
    this.ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { res, rej } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        msg.error ? rej(new Error(JSON.stringify(msg.error))) : res(msg.result);
      }
    };
    await this.send('Page.enable');
    await this.send('Runtime.enable');
    return this;
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((res, rej) => {
      this.pending.set(id, { res, rej });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expr) {
    const r = await this.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text + ' ' + (r.exceptionDetails.exception?.description || ''));
    return r.result.value;
  }
  async goto(url, wait = 2500) {
    await this.send('Page.navigate', { url });
    await new Promise((r) => setTimeout(r, wait));
  }
  async shot(path) {
    const r = await this.send('Page.captureScreenshot', { format: 'png' });
    writeFileSync(path, Buffer.from(r.data, 'base64'));
  }
}

export async function closeTab(info) { await fetch(`${BASE}/json/close/${info.id}`); }
