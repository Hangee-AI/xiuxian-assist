/**
 * 灵墟 · 五张基准图回归探针
 * ------------------------------------------------------------
 * 跑：标题页 / 入墟 / 命簿 / 事件卡 / 大限页，五张图都要求
 * console error = 0、uncaught = 0；顺带验证一份「没有 life.dungeon 的旧存档」能进游戏。
 *
 * 用法：
 *   node scripts/regress.mjs            # 无头 Edge，自动起本地服务
 *   node scripts/regress.mjs --shot     # 同上（默认就截图）
 *   node scripts/regress.mjs --base https://host --browser <path>  # 线上冒烟 / 指定浏览器
 *
 * 产物：docs/screens/YYYY-MM-DD/01-title.png … 05-death.png + _log.json
 * 退出码：0 = 全绿；1 = 有 console error / uncaught / 旧存档不兼容
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawn, execFileSync } from 'node:child_process';
import { resolveBrowser, BROWSER_HINT } from './lib/browser-env.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(root, 'dist');
const argv = process.argv.slice(2);
const argValue = (flag) => {
  const i = argv.indexOf(flag);
  return i >= 0 ? argv[i + 1] : null;
};
const REMOTE_BASE = argValue('--base') || process.env.QA_BASE || '';
const EDGE = resolveBrowser(argValue('--browser') || '') || (argValue('--browser') || process.env.LX_BROWSER || '');
if (!EDGE) { console.error(BROWSER_HINT); process.exit(1); }

const now = new Date();
const pad2 = (n) => String(n).padStart(2, '0');
const DAY = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
const OUT_DIR = path.join(root, 'docs', 'screens', DAY);
fs.mkdirSync(OUT_DIR, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ------------------------------------------------------------------ *
 * 1. 静态服务（随机的空闲端口，只给本次回归用）
 * ------------------------------------------------------------------ */
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.bin': 'application/octet-stream',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mp3': 'audio/mpeg',
};

let server = null;
let BASE = (REMOTE_BASE || '').replace(/\/$/, '');
if (!BASE) {
  server = http.createServer((req, res) => {
    const rel = decodeURIComponent((req.url || '/').split('?')[0]);
    const abs = path.resolve(DIST, '.' + rel);
    if (abs !== DIST && !abs.startsWith(DIST + path.sep)) {
      res.writeHead(403).end();
      return;
    }
    fs.stat(abs, (err, st) => {
      if (err || !st.isFile()) {
        res.writeHead(404).end('404');
        return;
      }
      res.writeHead(200, {
        'content-type': MIME[path.extname(abs).toLowerCase()] || 'application/octet-stream',
        'content-length': st.size,
        'cache-control': 'no-store',
      });
      fs.createReadStream(abs).pipe(res);
    });
  });
  const PORT = await new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve(server.address().port));
  });
  BASE = `http://127.0.0.1:${PORT}`;
}

/* ------------------------------------------------------------------ *
 * 2. 起无头 Edge + CDP
 * ------------------------------------------------------------------ */
const CDP_PORT = 9400 + Math.floor(Math.random() * 300);
const userDir = path.join(os.tmpdir(), `lx-regress-${CDP_PORT}-${Date.now()}`);
const edge = spawn(
  EDGE,
  [
    '--headless=new',
    '--disable-gpu',
    '--enable-unsafe-swiftshader',
    /* R-26：容器里 /dev/shm 只有 ~225MB，1440×900 软渲染大贴图页会把它用爆（net::ERR_INSUFFICIENT_RESOURCES / 截图无响应）；
       改用 /tmp 共享内存 + 关沙箱，与 qa-walk / qa-state 等脚本一致。 */
    '--disable-dev-shm-usage',
    '--no-sandbox',
    '--mute-audio',
    '--hide-scrollbars',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    '--disable-sync',
    '--disable-background-networking',
    '--disable-component-update',
    '--no-service-autorun',
    '--disable-default-apps',
    '--metrics-recording-only',
    `--user-data-dir=${userDir}`,
    `--remote-debugging-port=${CDP_PORT}`,
    '--window-size=1440,900',
    'about:blank',
  ],
  { stdio: 'ignore' }
);

/** 连子进程一起收掉，避免无头 Edge 越积越多把内存吃光 */
function stopEdge() {
  try {
    if (process.platform === 'win32') {
      execFileSync('taskkill', ['/PID', String(edge.pid), '/T', '/F'], { stdio: 'ignore' });
    } else {
      edge.kill('SIGKILL');
    }
  } catch { /* 已经退了 */ }
}

async function getJSON(p) {
  const r = await fetch(`http://127.0.0.1:${CDP_PORT}${p}`);
  return r.json();
}

let targetWs = null;
for (let i = 0; i < 80; i++) {
  try {
    const list = await getJSON('/json/list');
    // 优先挑 about:blank 那个标签页，别被 Edge 自己的提示页抢走
    const page = list.find((t) => t.type === 'page' && t.url === 'about:blank')
      || list.find((t) => t.type === 'page' && t.url.startsWith('http://127.0.0.1'));
    if (page?.webSocketDebuggerUrl) {
      targetWs = page.webSocketDebuggerUrl;
      break;
    }
  } catch { /* 还没起来 */ }
  await sleep(250);
}
if (!targetWs) {
  edge.kill();
  server?.close();
  throw new Error('Edge CDP 没起来');
}

const ws = new WebSocket(targetWs);
await new Promise((res, rej) => {
  ws.onopen = res;
  ws.onerror = rej;
});

let msgId = 0;
const pending = new Map();
let current = null; // 当前阶段的日志桶

function send(method, params = {}, timeout = 15000) {
  const id = ++msgId;
  return new Promise((resolve) => {
    // 页面 reload / 关闭时，上一个上下文的响应可能永远不来，兜底超时避免卡死
    const timer = setTimeout(() => {
      pending.delete(id);
      resolve(undefined);
    }, timeout);
    pending.set(id, (v) => {
      clearTimeout(timer);
      resolve(v);
    });
    ws.send(JSON.stringify({ id, method, params }));
  });
}

ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg.result);
    pending.delete(msg.id);
    return;
  }
  if (!current) return;
  if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
    current.console.push(
      msg.params.args
        .map((a) => (a.value !== undefined ? a.value : a.description ?? a.type))
        .join(' ')
    );
  }
  if (msg.method === 'Runtime.exceptionThrown') {
    const d = msg.params.exceptionDetails;
    current.uncaught.push(d.exception?.description ?? d.text);
  }
  if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') {
    current.console.push(`[log] ${msg.params.entry.text}`);
  }
};

await send('Runtime.enable');
await send('Log.enable');
await send('Page.enable');

// 浏览器崩溃/被关掉时，挂起的 CDP 调用全部放行，由上层报明确错误
let browserGone = false;
ws.onclose = () => {
  browserGone = true;
  for (const resolve of pending.values()) resolve(undefined);
  pending.clear();
};

process.on('unhandledRejection', (err) => {
  console.error('\x1b[31m回归异常：\x1b[0m', err?.message || err);
  stopEdge();
  try { server?.close(); } catch { /* ignore */ }
  process.exit(1);
});

async function evaluate(expression, { awaitPromise = true } = {}) {
  const r = await send('Runtime.evaluate', {
    expression,
    awaitPromise,
    returnByValue: true,
  });
  if (r?.exceptionDetails) {
    const d = r.exceptionDetails;
    throw new Error(d.exception?.description ?? d.text ?? 'evaluate failed');
  }
  return r?.result?.value;
}

async function waitFor(expr, timeout = 15000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    try {
      if (await evaluate(expr, { awaitPromise: false })) return true;
    } catch { /* 页面还在跳 */ }
    await sleep(300);
  }
  return false;
}

const stages = [];
const failures = [];

/**
 * 打开一页 → 等稳定 → （可选）执行动作 → 截图
 */
async function stage(name, file, url, { settle = 1600, act = null, wait = 1200, navigate = true } = {}) {
  current = { console: [], uncaught: [] };
  if (navigate) {
    await send('Page.navigate', { url });
    await waitFor("document.readyState === 'complete'", 20000);
  }
  await sleep(settle);
  if (act) {
    await act();
    await sleep(wait);
  }
  const shot = await send('Page.captureScreenshot', { format: 'png' }, 60000);
  if (!shot?.data) {
    console.error(`  \x1b[31m✗\x1b[0m ${name} 截图失败（浏览器可能已崩溃${browserGone ? '，CDP 已断开' : ''}）`);
    failures.push(name);
    current = null;
    return;
  }
  const out = path.join(OUT_DIR, file);
  fs.writeFileSync(out, Buffer.from(shot.data, 'base64'));

  const rec = {
    name,
    url,
    shot: path.relative(root, out).replace(/\\/g, '/'),
    console: current.console.length,
    uncaught: current.uncaught.length,
    consoleMessages: current.console.slice(0, 10),
    uncaughtMessages: current.uncaught.slice(0, 10),
  };
  stages.push(rec);
  if (rec.console || rec.uncaught) failures.push(name);
  console.log(
    `  ${rec.console === 0 && rec.uncaught === 0 ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'}` +
      ` ${name.padEnd(10)} console ${rec.console} / uncaught ${rec.uncaught}  → ${rec.shot}`
  );
  current = null;
  return rec;
}

console.log('');
console.log(`五张基准图回归 · ${DAY}`);
console.log('');

/* 1. 标题页（R-26：W7 标题页 2.0 起入口改名 index.html；旧 灵墟.html 只在 standalone 构建里才有，dist 里没有 → 之前拍到的是 404 空页） */
await stage('标题页', '01-title.png', `${BASE}/index.html`, {
  settle: 2000,
  act: async () => {
    await waitFor("!!(document.getElementById('menu-new') || document.getElementById('menu-continue'))", 8000);
  },
  wait: 300,
});

/* 2. 命簿（全新一档下拍基线） */
await stage('命簿', '03-ledger.png', `${BASE}/scenes.html?panel=archive&tab=save`, {
  settle: 2200,
  act: async () => {
    await waitFor(
      "document.querySelector('.panel-title')?.textContent?.includes('命簿')",
      8000
    );
  },
  wait: 400,
});

/* 5. 事件卡 */
await stage('事件卡', '04-event-card.png', `${BASE}/scenes.html?scene=gate`, {
  settle: 2200,
  act: async () => {
    /* R-26：先等主场景挂载（window.__scene 就绪）再调 API，别在脚本还没加载完时调出 undefined */
    await waitFor('!!window.__scene', 10000);
    const r = await evaluate(`(() => {
      const ev = window.__scene?.draw('gate', true);
      if (!ev) return 'no-event';
      window.__scene.card(ev);
      return ev.id || ev.title || 'card-opened';
    })()`);
    console.log('      事件卡：' + r);
  },
  wait: 900,
});

/* 6. 大限页 */
await stage('大限页', '05-death.png', `${BASE}/scenes.html?scene=gate`, {
  settle: 2200,
  act: async () => {
    await evaluate('window.__scene?.death(); "ok"');
  },
  wait: 1200,
});

/* 7. 旧存档兼容：只给 life，没有 life.dungeon。
   在「同源 404 空页」上写档，避开 scenes 页卸载时自动存档把种子盖掉。 */
const legacy = { ok: false, detail: '' };
current = { console: [], uncaught: [] };
const OLD_SAVE = {
  merit: 3,
  done: { gate: true },
  spirit: '火',
  sword: null,
  life: { bornAt: 1, year: 7, seed: 12345 },
};
await send('Page.navigate', { url: `${BASE}/__seed__` });
await waitFor("document.readyState === 'complete'", 10000);
await sleep(400);
await evaluate(`localStorage.setItem('lingxu.save.v1', ${JSON.stringify(JSON.stringify(OLD_SAVE))}); 'seeded'`);
current = { console: [], uncaught: [] }; // 种子页自身的 404 日志不算旧档加载错误
await send('Page.navigate', { url: `${BASE}/scenes.html?scene=gate` });
await waitFor("document.readyState === 'complete'", 20000);
const ready = await waitFor('!!window.__scene', 20000);
await sleep(1000);
try {
  const diag = JSON.parse(await evaluate(`(() => {
    const s = window.__scene?.state();
    const l = s?.life;
    return JSON.stringify({
      merit: s?.merit,
      year: l?.year,
      hasDungeonKey: l ? ('dungeon' in l) : false,
      dungeonType: typeof l?.dungeon,
      dungeon: l?.dungeon ?? null,
      rawHead: (localStorage.getItem('lingxu.save.v1') || '').slice(0, 60),
    });
  })()`));
  const parsed = diag.dungeon;
  legacy.ok = diag.merit === 3 && !!parsed && parsed.runs === 0 && parsed.deepest === 0;
  legacy.detail = `旧档 merit=${diag.merit} / year=${diag.year} / dungeon键=${
    diag.hasDungeonKey ? '有' : '无'
  }(${diag.dungeonType}) ${
    parsed ? `runs ${parsed.runs} / deepest ${parsed.deepest}` : '仍为空'
  }${ready ? '' : '（__scene 未就绪）'}`;
  if (!legacy.ok) legacy.detail += `；存档头=${diag.rawHead}`;
} catch (e) {
  legacy.detail = String(e.message || e);
}
if (current.console.length || current.uncaught.length) {
  legacy.ok = false;
  legacy.detail += `；旧存档加载 console ${current.console.length} / uncaught ${current.uncaught.length}：${[
    ...current.console,
    ...current.uncaught,
  ].slice(0, 2).join(' | ')}`;
}
current = null;
console.log(
  `  ${legacy.ok ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} 旧存档兼容  ${legacy.detail}`
);
if (!legacy.ok) failures.push('旧存档兼容');

/* 存档损坏回退：塞一段坏 JSON，页面必须回退到干净档而不是白屏/抛异常。 */
const corrupt = { ok: false, detail: '' };
current = { console: [], uncaught: [] };
await send('Page.navigate', { url: `${BASE}/__seed__` });
await waitFor("document.readyState === 'complete'", 10000);
await sleep(300);
await evaluate(`localStorage.setItem('lingxu.save.v1', '{ this is not json'); 'seeded'`);
current = { console: [], uncaught: [] }; // 种子页的 404 不计入
await send('Page.navigate', { url: `${BASE}/scenes.html?scene=gate` });
await waitFor("document.readyState === 'complete'", 20000);
const corruptReady = await waitFor('!!window.__scene', 20000);
await sleep(800);
try {
  const diag = JSON.parse(await evaluate(`(() => {
    const s = window.__scene?.state();
    return JSON.stringify({
      year: s?.life?.year,
      merit: s?.merit,
      rawHead: (localStorage.getItem('lingxu.save.v1') || '').slice(0, 40),
    });
  })()`));
  corrupt.ok = corruptReady && typeof diag.year === 'number';
  corrupt.detail = `坏档 year=${diag.year} / merit=${diag.merit} / 存档头=${diag.rawHead}${corruptReady ? '' : '（__scene 未就绪）'}`;
} catch (e) {
  corrupt.detail = String(e.message || e);
}
if (current.console.length || current.uncaught.length) {
  corrupt.ok = false;
  corrupt.detail += `；console ${current.console.length} / uncaught ${current.uncaught.length}：${[
    ...current.console,
    ...current.uncaught,
  ].slice(0, 2).join(' | ')}`;
}
current = null;
console.log(
  `  ${corrupt.ok ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} 存档损坏回退  ${corrupt.detail}`
);
if (!corrupt.ok) failures.push('存档损坏回退');

/* 8. 入墟（放最后：GLB 最吃内存，真崩了也不连累前五张基准图）
   调试时可用 SKIP_HEAVY=1 跳过这一张，跑得快些。
   不绑死具体按钮 id：有档点「继续命途」，无档点「新开一世」；标题页改版也不受影响。 */
if (process.env.SKIP_HEAVY !== '1') await stage('入墟', '02-enter.png', `${BASE}/index.html`, {
  settle: 2000,
  act: async () => {
    await waitFor("!!(document.getElementById('menu-new') || document.getElementById('menu-continue'))", 8000);
    await evaluate(`(() => {
      const c = document.getElementById('menu-continue');
      if (c && !c.disabled) { c.click(); return 'continue'; }
      const n = document.getElementById('menu-new');
      if (n) { n.click(); return 'new'; }
      return 'no-entry';
    })()`);
    await waitFor("location.pathname.includes('scenes.html')", 15000);
    await waitFor("document.readyState === 'complete'", 15000);
    await sleep(3500); // 等 2D 主体首屏落位
  },
  wait: 200,
});

/* ------------------------------------------------------------------ *
 * 3. 收尾报告
 * ------------------------------------------------------------------ */
const logFile = path.join(OUT_DIR, '_log.json');
fs.writeFileSync(
  logFile,
  JSON.stringify({ date: DAY, at: now.toISOString(), stages, legacy, corrupt }, null, 2),
  'utf8'
);

console.log('');
if (failures.length) {
  console.log(`\x1b[31m回归失败：${failures.join('、')}\x1b[0m`);
  console.log(`明细：${path.relative(root, logFile)}`);
} else {
  console.log('\x1b[32m回归通过：5 张基准图 console error 0 / uncaught 0，旧存档兼容，坏存档可回退\x1b[0m');
  console.log(`输出：${path.relative(root, OUT_DIR)}/`);
}

ws.close();
stopEdge();
server?.close();
await sleep(300);
process.exit(failures.length ? 1 : 0);
