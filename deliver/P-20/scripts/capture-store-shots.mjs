#!/usr/bin/env node
/* P-20 商店截图实机截取脚本
 * ------------------------------------------------------------------
 * 用途：从本地真实运行的游戏页面（index.html / scenes.html）按 capture-manifest.json
 * 逐张截图，输出 1920×1080 PNG/sRGB。只读真实存档文件，不生成假档、不 P 字。
 *
 * 用法：
 *   node deliver/P-20/scripts/capture-store-shots.mjs --check
 *   node deliver/P-20/scripts/capture-store-shots.mjs --verify
 *   node deliver/P-20/scripts/capture-store-shots.mjs --base-url http://127.0.0.1:4173
 *   node deliver/P-20/scripts/capture-store-shots.mjs --shot store-01-event-cost
 *
 * 依赖：Node >= 18；截图机需 Playwright（npm i -D playwright && npx playwright install chromium），
 * 或设置 CHROME_PATH=/usr/local/bin/chromium 复用系统 Chromium。--check / --verify 不需要 Playwright。
 * 本脚本不启动服务器、不构建、不发布。
 */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const SCRIPT_DIR = path.dirname(new URL(import.meta.url).pathname);
const P20_DIR = path.resolve(SCRIPT_DIR, '..');
const DEFAULT_MANIFEST = path.join(P20_DIR, 'store', 'capture-manifest.json');
const OUT_W = 1920;
const OUT_H = 1080;
const SAVE_KEY = 'lingxu.save.v1';

function parseArgs(argv) {
  const out = { mode: 'capture' };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--check') out.mode = 'check';
    else if (a === '--verify') out.mode = 'verify';
    else if (a === '--base-url') out.baseUrl = argv[++i];
    else if (a === '--out') out.outDir = argv[++i];
    else if (a === '--manifest') out.manifest = argv[++i];
    else if (a === '--shot') out.shot = argv[++i];
    else if (a === '--viewport') out.viewport = argv[++i];
    else if (a === '--dsf') out.dsf = Number(argv[++i]);
    else if (a === '--chrome') out.chrome = argv[++i];
    else if (a === '--timeout') out.timeout = Number(argv[++i]);
    else if (a === '--help' || a === '-h') {
      console.log('用法: capture-store-shots.mjs [--check|--verify] [--shot <id>] [--base-url <url>] [--out <dir>] [--manifest <file>] [--viewport 1440x810] [--dsf 1.3333333333333333] [--chrome <path>] [--timeout 30000]');
      process.exit(0);
    } else {
      fail(`未知参数: ${a}`);
    }
  }
  return out;
}

function fail(msg) {
  console.error(`[P-20] ERROR: ${msg}`);
  process.exit(1);
}

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    fail(`读取 JSON 失败 ${file}: ${e.message}`);
  }
}

function isLocalBase(raw) {
  let u;
  try {
    u = new URL(raw);
  } catch {
    return false;
  }
  if (!['http:', 'https:'].includes(u.protocol)) return false;
  return ['127.0.0.1', 'localhost', '::1', '[::1]'].includes(u.hostname);
}

function normalizeShot(shot, idx) {
  if (!shot || typeof shot !== 'object') fail(`manifest 第 ${idx + 1} 项不是对象`);
  if (!shot.id) fail(`manifest 第 ${idx + 1} 项缺 id`);
  if (!shot.file) fail(`${shot.id} 缺 file（输出文件名）`);
  if (!/^store-[a-z0-9-]+\.png$/.test(shot.file)) fail(`${shot.id} file 命名不符合 store-*.png: ${shot.file}`);
  if (!shot.url) fail(`${shot.id} 缺 url`);
  if (!shot.caption) fail(`${shot.id} 缺 caption`);
  return shot;
}

function validateManifest(manifest, baseUrl, requireSaves = false) {
  if (!manifest || !Array.isArray(manifest.shots)) fail('manifest 缺 shots 数组');
  if (manifest.size && manifest.size !== `${OUT_W}x${OUT_H}`) fail(`manifest size 必须为 ${OUT_W}x${OUT_H}`);
  const ids = new Set();
  manifest.shots.forEach((shot, idx) => {
    normalizeShot(shot, idx);
    if (ids.has(shot.id)) fail(`重复 shot id: ${shot.id}`);
    ids.add(shot.id);
    const params = new URL(shot.url, baseUrl || 'http://127.0.0.1:4173').searchParams;
    for (const bad of ['debug', 'test', 'cg', 'npc']) {
      if (params.has(bad)) fail(`${shot.id} 使用了禁止的验收/调试参数 ?${bad}=`);
    }
    if (shot.caption.length > 20) fail(`${shot.id} 配文超过 20 字: ${shot.caption}`);
    if (shot.saveFile && shot.storageFiles) fail(`${shot.id} 同时给了 saveFile 与 storageFiles，二选一`);
    if (shot.saveFile && !shot.storageFiles) {
      shot._storageFiles = { [SAVE_KEY]: shot.saveFile };
    } else if (shot.storageFiles) {
      shot._storageFiles = shot.storageFiles;
    } else {
      shot._storageFiles = {};
    }
    for (const [key, rel] of Object.entries(shot._storageFiles)) {
      if (!key) fail(`${shot.id} storageFiles 有空 key`);
      if (typeof rel !== 'string') fail(`${shot.id} storageFiles.${key} 必须是文件路径`);
      const p = path.resolve(path.dirname(manifest._file), rel);
      shot._storagePaths = shot._storagePaths || {};
      shot._storagePaths[key] = p;
      if (!requireSaves) continue;
      if (!fs.existsSync(p)) fail(`${shot.id} 缺少真实存档文件 ${p}（先导出真实存档，不造假档）`);
      try {
        JSON.parse(fs.readFileSync(p, 'utf8'));
      } catch (e) {
        fail(`${shot.id} 存档 JSON 解析失败 ${p}: ${e.message}`);
      }
    }
  });
  return manifest;
}

function pngDimensions(file) {
  const buf = fs.readFileSync(file);
  if (buf.length < 24) fail(`PNG 太小: ${file}`);
  const sig = buf.subarray(0, 8).toString('hex');
  if (sig !== '89504e470d0a1a0a') fail(`不是 PNG: ${file}`);
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20), bytes: buf.length };
}

function verifyOutputs(manifest, outDir) {
  let ok = 0;
  const missing = [];
  for (const shot of manifest.shots) {
    if (shot.status !== 'READY' && !fs.existsSync(path.join(outDir, shot.file))) {
      missing.push(shot.file);
      continue;
    }
    const p = path.join(outDir, shot.file);
    if (!fs.existsSync(p)) {
      missing.push(shot.file);
      continue;
    }
    const d = pngDimensions(p);
    if (d.width !== OUT_W || d.height !== OUT_H) {
      fail(`${shot.file} 尺寸 ${d.width}x${d.height}，要求 ${OUT_W}x${OUT_H}`);
    }
    console.log(`[P-20] OK ${shot.file} ${d.width}x${d.height} ${d.bytes} bytes`);
    ok += 1;
  }
  if (missing.length) {
    console.log(`[P-20] PENDING（尚未出图，符合当前阶段）: ${missing.length} 张`);
    for (const m of missing) console.log(`  - ${m}`);
  }
  console.log(`[P-20] verified ${ok} / ${manifest.shots.length}（缺 ${missing.length} 张 PENDING）`);
}

function parseViewport(s) {
  const m = /^(\d+)x(\d+)$/.exec(s || '');
  if (!m) fail(`viewport 格式应为 1440x810，收到: ${s}`);
  return { width: Number(m[1]), height: Number(m[2]) };
}

async function loadPlaywright() {
  try {
    const mod = await import('playwright');
    return mod.chromium ? mod : mod.default;
  } catch {
    fail('未找到 playwright。截图机请执行: npm i -D playwright && npx playwright install chromium（或设置 --chrome 路径）');
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const manifestPath = path.resolve(args.manifest || DEFAULT_MANIFEST);
  const manifest = readJson(manifestPath);
  manifest._file = manifestPath;
  const outDir = path.resolve(args.outDir || path.join(P20_DIR, 'store', 'screenshots'));
  const baseUrl = args.baseUrl || manifest.baseUrl || 'http://127.0.0.1:4173';

  if (args.mode === 'verify') {
    validateManifest({ ...manifest, shots: manifest.shots }, baseUrl);
    verifyOutputs(manifest, outDir);
    return;
  }

  // --check 不要求存档已存在，只检查结构与命名
  if (args.mode === 'check') {
    if (!Array.isArray(manifest.shots)) fail('manifest 缺 shots 数组');
    const ids = new Set();
    let pending = 0;
    for (const [idx, raw] of manifest.shots.entries()) {
      const shot = normalizeShot(raw, idx);
      if (ids.has(shot.id)) fail(`重复 shot id: ${shot.id}`);
      ids.add(shot.id);
      const params = new URL(shot.url, baseUrl).searchParams;
      for (const bad of ['debug', 'test', 'cg', 'npc']) {
        if (params.has(bad)) fail(`${shot.id} 使用了禁止的验收/调试参数 ?${bad}=`);
      }
      if (shot.caption.length > 20) fail(`${shot.id} 配文超过 20 字: ${shot.caption}`);
      if (shot.status !== 'READY') pending += 1;
    }
    console.log(`[P-20] manifest check OK: ${manifest.shots.length} shots（PENDING ${pending}），输出 ${OUT_W}x${OUT_H}`);
    console.log(`[P-20] manifest: ${manifestPath}`);
    return;
  }

  // capture 模式
  if (!isLocalBase(baseUrl)) fail(`--base-url 必须是本地地址（localhost/127.0.0.1），收到: ${baseUrl}`);
  validateManifest(manifest, baseUrl, true);
  const shots = args.shot ? manifest.shots.filter((s) => s.id === args.shot) : manifest.shots;
  if (!shots.length) fail(`未找到 shot: ${args.shot}`);

  const { chromium } = await loadPlaywright();
  const viewport = parseViewport(args.viewport || manifest.viewport || '1440x810');
  const dsf = args.dsf || (viewport.width === 1440 && viewport.height === 810 ? OUT_W / 1440 : 1);
  const executablePath = args.chrome || process.env.CHROME_PATH || (fs.existsSync('/usr/local/bin/chromium') ? '/usr/local/bin/chromium' : undefined);
  const timeout = args.timeout || 30000;

  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({
    headless: true,
    executablePath,
    args: ['--hide-scrollbars', '--force-color-profile=srgb', '--font-render-hinting=none'],
  });

  let failures = 0;
  try {
    for (const shot of shots) {
      console.log(`\n[P-20] capture ${shot.id} -> ${shot.file}`);
      const context = await browser.newContext({
        viewport,
        deviceScaleFactor: dsf,
        locale: 'zh-CN',
        colorScheme: 'dark',
        reducedMotion: manifest.reducedMotion === false ? 'no-preference' : 'reduce',
      });
      const entries = {};
      for (const [key, p] of Object.entries(shot._storagePaths || {})) {
        entries[key] = fs.readFileSync(p, 'utf8');
      }
      if (Object.keys(entries).length) {
        await context.addInitScript((kv) => {
          try {
            for (const [k, v] of Object.entries(kv)) localStorage.setItem(k, v);
          } catch { /* ignore quota */ }
        }, entries);
      }
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
      page.on('console', (m) => {
        if (m.type() === 'error' && !shot.allowConsoleErrors) errors.push(`console.error: ${m.text()}`);
      });
      const target = new URL(shot.url, baseUrl).toString();
      try {
        await page.goto(target, { waitUntil: 'load', timeout });
        await page.waitForTimeout(shot.settleMs ?? 800);
        for (const step of shot.steps || []) {
          if (step.waitFor) await page.waitForSelector(step.waitFor, { timeout: timeout });
          else if (step.waitForFunction) await page.waitForFunction(step.waitForFunction, null, { timeout: timeout });
          else if (step.wait) await page.waitForTimeout(step.wait);
          else if (step.click) await page.click(step.click, { timeout: timeout });
          else if (step.clickText) await page.getByText(step.clickText, { exact: false }).first().click({ timeout: timeout });
          else if (step.press) await page.keyboard.press(step.press);
          else if (step.evaluate) await page.evaluate(step.evaluate);
          else fail(`${shot.id} 有未知 step: ${JSON.stringify(step)}`);
        }
        // 把指针移开，避免 hover 遮住卡片；隐藏输入光标
        await page.mouse.move(1, 1);
        await page.evaluate(() => {
          if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
        });
        await page.waitForTimeout(160);
        const outPath = path.join(outDir, shot.file);
        await page.screenshot({ path: outPath, type: 'png', fullPage: false, animations: 'disabled', caret: 'hide', scale: 'device' });
        const d = pngDimensions(outPath);
        if (d.width !== OUT_W || d.height !== OUT_H) fail(`${shot.file} 输出 ${d.width}x${d.height}，要求 ${OUT_W}x${OUT_H}`);
        if (errors.length) fail(`${shot.id} 页面报错:\n  ${errors.join('\n  ')}`);
        console.log(`[P-20] OK ${shot.file} ${d.width}x${d.height} ${d.bytes} bytes`);
      } catch (e) {
        failures += 1;
        console.error(`[P-20] FAIL ${shot.id}: ${e.message}`);
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }
  if (failures) fail(`${failures} 张截图失败，未完成。未改动已成功的 PNG。`);
  console.log(`\n[P-20] 全部完成 ${shots.length} 张 -> ${outDir}`);
  console.log('[P-20] 下一步：按 P-20 §8 验收，并把 captions.txt 状态从 PENDING 更新为已截。');
}

main().catch((e) => fail(e && e.stack ? e.stack : String(e)));
