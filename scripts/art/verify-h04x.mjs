#!/usr/bin/env node
// H-04X zero-dependency verifier: JPEG/PNG magic, dimensions, sha256, naming convention.
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const MANIFEST_PATH = resolve(ROOT, 'docs/art/gen/h04x/manifest.json');

const KEYS = ['ascend', 'passing', 'fall', 'retire'];
const EXPECT = { landscape: [1920, 1080], portrait: [1080, 1920] };

let pass = 0;
let fail = 0;
function check(ok, msg) {
  if (ok) { pass++; console.log(`PASS  ${msg}`); }
  else { fail++; console.log(`FAIL  ${msg}`); }
}
function sha256(buf) { return createHash('sha256').update(buf).digest('hex'); }

function jpegSize(buf) {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) { i++; continue; }
    let m = buf[i + 1];
    while (m === 0xff) { i++; m = buf[i + 1]; }
    if (m === 0xd8 || m === 0x01 || (m >= 0xd0 && m <= 0xd7)) { i += 2; continue; }
    const len = buf.readUInt16BE(i + 2);
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
      const h = buf.readUInt16BE(i + 5);
      const w = buf.readUInt16BE(i + 7);
      return [w, h];
    }
    i += 2 + len;
  }
  return null;
}

function pngInfo(buf) {
  const magic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (buf.length < 24 || !magic.every((b, i) => buf[i] === b)) return null;
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20), magic: true };
}

function jpegMagic(buf) {
  return buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
}

console.log('=== verify-h04x ===');
if (!existsSync(MANIFEST_PATH)) {
  console.log('FAIL  manifest missing');
  process.exit(1);
}
const manifest = JSON.parse(readFileSync(MANIFEST_PATH, 'utf8'));
check(manifest.palette_tokens && manifest.palette_tokens.length >= 7, 'manifest palette_tokens (design-tokens-v2)');
check(manifest.assets && manifest.assets.length === 8, `manifest assets count 8 (got ${manifest.assets?.length})`);

const assetsByKey = new Map((manifest.assets || []).map((a) => [`${a.key}-${a.orientation}`, a]));

for (const key of KEYS) {
  for (const orientation of ['landscape', 'portrait']) {
    const id = `${key}-${orientation}`;
    const a = assetsByKey.get(id);
    check(!!a, `${id} manifest entry`);
    if (!a) continue;
    const expectName = orientation === 'landscape'
      ? `ending-${key}-v1.jpg`
      : `ending-${key}-v1-portrait.jpg`;
    const expectPath = resolve(ROOT, 'public/assets/endings', expectName);
    const finalAbs = resolve(ROOT, a.final);
    check(finalAbs === expectPath && a.final === `public/assets/endings/${expectName}`,
      `${id} naming convention public/assets/endings/${expectName}`);
    if (!existsSync(finalAbs)) { check(false, `${id} file exists`); continue; }
    const buf = readFileSync(finalAbs);
    check(jpegMagic(buf), `${id} JPEG magic FFD8FF`);
    const size = jpegSize(buf);
    const [ew, eh] = EXPECT[orientation];
    check(!!size && size[0] === ew && size[1] === eh,
      `${id} size ${ew}x${eh} (got ${size ? size.join('x') : 'unparsed'})`);
    check(sha256(buf) === a.final_sha256, `${id} sha256 matches manifest (${a.final_sha256.slice(0, 12)}…)`);
    check(buf.length === a.bytes, `${id} bytes matches manifest (${buf.length})`);
    check(!!a.seed && !!a.prompt && a.prompt_tokens <= 77, `${id} seed/prompt/tokens recorded (seed ${a.seed})`);

    // raw base + vector layer provenance
    if (a.raw_path) {
      const rawAbs = resolve(ROOT, a.raw_path);
      if (existsSync(rawAbs)) {
        const rb = readFileSync(rawAbs);
        const pi = pngInfo(rb);
        check(!!pi && pi.w === a.native_width && pi.h === a.native_height,
          `${id} raw PNG magic+size ${a.native_width}x${a.native_height}`);
        check(sha256(rb) === a.raw_sha256, `${id} raw sha256 matches manifest`);
      } else check(false, `${id} raw exists ${a.raw_path}`);
    }
    if (a.svg_path) {
      const svgAbs = resolve(ROOT, a.svg_path);
      check(existsSync(svgAbs), `${id} vector SVG exists`);
      if (existsSync(svgAbs)) {
        check(sha256(readFileSync(svgAbs)) === a.svg_sha256, `${id} vector SVG sha256 matches manifest`);
      }
    }
    if (a.layer_png_path) {
      const lp = resolve(ROOT, a.layer_png_path);
      if (existsSync(lp)) {
        const lb = readFileSync(lp);
        const pi = pngInfo(lb);
        check(!!pi && pi.w === a.width && pi.h === a.height, `${id} vector layer PNG magic+size`);
        check(sha256(lb) === a.layer_png_sha256, `${id} vector layer sha256 matches manifest`);
      } else check(false, `${id} vector layer exists`);
    }
  }
}

const sheet = manifest.contact_sheet;
if (sheet) {
  const sheetAbs = resolve(ROOT, sheet.path);
  check(existsSync(sheetAbs), `contact sheet exists ${sheet.path}`);
  if (existsSync(sheetAbs)) {
    const sb = readFileSync(sheetAbs);
    check(jpegMagic(sb), 'contact sheet JPEG magic FFD8FF');
    const sz = jpegSize(sb);
    check(!!sz && sz[0] === sheet.width && sz[1] === sheet.height,
      `contact sheet 2x2 size ${sheet.width}x${sheet.height} (got ${sz ? sz.join('x') : 'unparsed'})`);
    check(sha256(sb) === sheet.sha256, 'contact sheet sha256 matches manifest');
  }
}

console.log(`summary: pass=${pass} fail=${fail}`);
process.exit(fail ? 1 : 0);
