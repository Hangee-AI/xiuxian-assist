#!/usr/bin/env node
/* R-27 A-04 · 发布后自动核对（无第三方依赖）
 *
 * 核对项（全部硬门槛）：
 *   1) 线上 `/` 引用的 assets/index-*.js 与 index-*.css 与本地 dist/index.html 一致
 *   2) 线上 `/app-version.json` 的 webVersion 与本地 package.json 的 version 一致
 *   3) 线上 `/scenes.js` 的字节数与 sha1 与本地 dist/scenes.js 一致
 *   4) 线上 `/sw.js` 与本地 dist/sw.js 内容 sha1 一致（防老 SW 滞留）
 *   5) 关键页（同源 3xx 最多跟 3 跳，CF Pages Pretty URLs 会 308 *.html → 无后缀）最终 200 且不是 index SPA 回退
 *
 * 用法：node scripts/verify-live.mjs [--live https://xiuxian1-a10.pages.dev] [--wait 240] [--out docs/review/rc5-qa/audit/verify-live.json]
 *   --wait N  最多轮询 N 秒（每 10s 一轮），等 Cloudflare 部署生效；默认 0 = 只查一次
 * 退出码 = FAIL 数（0 表示线上与本地构建完全一致）。
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const argValue = (flag, def = '') => { const i = argv.indexOf(flag); return i >= 0 ? argv[i + 1] : def; };
const LIVE = (argValue('--live') || 'https://xiuxian1-a10.pages.dev').replace(/\/+$/, '');
const WAIT = Math.max(0, Number(argValue('--wait', '0')) || 0);
const OUT = argValue('--out', '');
const PAGES = ['/', '/scenes.html', '/panorama.html', '/shijing.html', '/yujian.html', '/petal2d.html', '/dungeon.html',
  '/r25-play.html', '/ui-r25.html', '/ui-lab.html', '/audio-audition/'];

const sha1 = (buf) => crypto.createHash('sha1').update(buf).digest('hex');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const localIndex = fs.readFileSync(path.join(root, 'dist/index.html'), 'utf8');
const localJs = (localIndex.match(/assets\/index-[A-Za-z0-9_-]+\.js/) || [''])[0];
const localCss = (localIndex.match(/assets\/index-[A-Za-z0-9_-]+\.css/) || [''])[0];
const localVer = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).version;
const localScenes = fs.readFileSync(path.join(root, 'dist/scenes.js'));
const localSw = fs.existsSync(path.join(root, 'dist/sw.js')) ? fs.readFileSync(path.join(root, 'dist/sw.js')) : null;

async function getText(url) {
  const r = await fetch(url, { redirect: 'manual', headers: { 'cache-control': 'no-cache' } });
  const buf = Buffer.from(await r.arrayBuffer());
  return { status: r.status, headers: r.headers, buf, text: buf.toString('utf8') };
}

async function followHtml(p) {
  let r = await getText(LIVE + p);
  const hops = [];
  for (let h = 0; h < 3 && [301, 302, 303, 307, 308].includes(r.status); h++) {
    const loc = r.headers.get('location') || '';
    if (!loc) break;
    const next = new URL(loc, LIVE + p).toString();
    if (!next.startsWith(LIVE)) break;
    hops.push(next.slice(LIVE.length) || '/');
    r = await getText(next);
  }
  const ct = (r.headers.get('content-type') || '').split(';')[0];
  const isHtml = ct === 'text/html';
  const isIndexFallback = isHtml && /<div id="app">/.test(r.text) && /assets\/index-[A-Za-z0-9_-]+\.js/.test(r.text) && p !== '/' && p !== '/index.html' && !hops.length;
  return { path: p, status: r.status, hops, ct, bytes: r.buf.length, fallbackToIndex: isIndexFallback };
}

async function runOnce() {
  const results = [];
  const check = (name, ok, detail = '') => {
    results.push({ name, ok: !!ok, detail: String(detail).slice(0, 300) });
    console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' · ' + String(detail).slice(0, 220) : ''}`);
  };
  const info = { live: LIVE, at: new Date().toISOString(), local: { indexJs: localJs, indexCss: localCss, version: localVer, scenesSha1: sha1(localScenes), scenesBytes: localScenes.length } };

  // 1) 首页 index hash
  try {
    const home = await getText(LIVE + '/');
    const js = (home.text.match(/assets\/index-[A-Za-z0-9_-]+\.js/g) || []).sort();
    const css = (home.text.match(/assets\/index-[A-Za-z0-9_-]+\.css/g) || []).sort();
    check('线上 / 引用 assets/index-*.js 与本地 dist 一致', home.status === 200 && js.includes(localJs), `live=${js.join(',') || '无'} local=${localJs}`);
    check('线上 / 引用 assets/index-*.css 与本地 dist 一致', home.status === 200 && css.includes(localCss), `live=${css.join(',') || '无'} local=${localCss}`);
    info.liveIndexJs = js; info.liveIndexCss = css;
  } catch (e) { check('线上 / 可访问', false, e.message); }

  // 2) app-version webVersion
  try {
    const av = await getText(LIVE + '/app-version.json');
    let v = ''; try { v = JSON.parse(av.text).webVersion || ''; } catch {}
    check('线上 /app-version.json webVersion == package.json version', av.status === 200 && v === localVer, `live=${v || '?'} local=${localVer}`);
  } catch (e) { check('线上 /app-version.json 可访问', false, e.message); }

  // 3) scenes.js sha1
  try {
    const sc = await getText(LIVE + '/scenes.js');
    const h = sha1(sc.buf);
    check('线上 /scenes.js sha1 == 本地 dist/scenes.js', sc.status === 200 && h === info.local.scenesSha1,
      `live=${sc.buf.length}B ${h.slice(0, 40)} local=${localScenes.length}B ${info.local.scenesSha1.slice(0, 40)}`);
  } catch (e) { check('线上 /scenes.js 可访问', false, e.message); }

  // 4) sw.js
  if (localSw) {
    try {
      const sw = await getText(LIVE + '/sw.js');
      const lv = (localSw.toString('utf8').match(/lingxu-shell-v\d+/) || [''])[0];
      const rv = (sw.text.match(/lingxu-shell-v\d+/) || [''])[0];
      check('线上 /sw.js 与本地 dist/sw.js 一致', sw.status === 200 && sha1(sw.buf) === sha1(localSw), `live=${rv || '?'} ${sw.buf.length}B local=${lv || '?'} ${localSw.length}B`);
    } catch (e) { check('线上 /sw.js 可访问', false, e.message); }
  }

  // 5) key pages
  const pages = [];
  for (const p of PAGES) {
    try { pages.push(await followHtml(p)); } catch (e) { pages.push({ path: p, status: 0, err: String(e.message || e) }); }
  }
  info.pages = pages;
  const bad = pages.filter((r) => r.status !== 200 || r.fallbackToIndex);
  check('关键页 11 个最终 200 且非 SPA 回退', bad.length === 0,
    bad.length ? bad.map((r) => `${r.path}:${r.status}${r.fallbackToIndex ? ':fb' : ''}`).join(' ') : `via 3xx: ${pages.filter((r) => r.hops && r.hops.length).map((r) => r.path + '→' + r.hops.join('')).join(' ') || '无'}`);

  const fail = results.filter((r) => !r.ok).length;
  info.results = results; info.fail = fail;
  return info;
}

let final = null;
const deadline = Date.now() + WAIT * 1000;
for (let round = 1; ; round++) {
  console.log(`== verify-live round ${round} · ${LIVE} ==`);
  final = await runOnce();
  if (final.fail === 0 || Date.now() + 10000 > deadline) break;
  console.log(`  … 还有 ${final.fail} 项未生效，10s 后重试（CF 部署中）`);
  await sleep(10000);
}
console.log(`\n==== verify-live: ${final.results.filter((r) => r.ok).length} PASS / ${final.fail} FAIL ====`);
if (OUT) {
  const abs = path.resolve(root, OUT);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, JSON.stringify(final, null, 2));
  console.log(`结果已写：${abs}`);
}
process.exit(final.fail);