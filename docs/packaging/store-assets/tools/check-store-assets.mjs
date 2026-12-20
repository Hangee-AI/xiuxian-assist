#!/usr/bin/env node
/* W7-SS 商店素材包校验（沿用 V1 34 项结构，扩展到 36 张 + W7 新增 S15–S18）：
   - 36 张实机图：命名/尺寸/大小/SHA-256/manifest
     · S01 + S02–S08 + S10–S14 + S15–S18 = v1.0.0-rc.1 1920×1080 / 390×844
     · S09 = 保留 W6-12 v0.4.0 1440×900 / 390×844
   - manifest 36 条唯一 + sha256/version/console_errors=0/overflow_x=false/source_url
   - P-27-store-page-design 36 条截图链接全部存在且版本匹配，R-18-06 口径齐全
   - capsule 规格与生图 brief 完整；capsule 成品若尚未出图则标 PENDING（不伪造）
   用法：node docs/packaging/store-assets/tools/check-store-assets.mjs */
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const TOOLS = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(TOOLS, '../../../..');
const PKG = path.join(ROOT, 'docs/packaging');
const ASSETS = path.join(PKG, 'store-assets');
const SHOTS = path.join(ASSETS, 'screenshots');
const MANIFEST = path.join(ASSETS, 'capture-manifest.json');
const P27 = path.join(PKG, 'P-27-store-page-design.md');
const SPEC = path.join(ASSETS, 'CAPSULE-ASSETS-SPEC.md');
const BRIEF = path.join(ASSETS, 'CAPSULE-GEN-BRIEF.md');

const KEPT_LEGACY = new Set(['S09']);
const versionOf = (id) => (KEPT_LEGACY.has(id) ? 'v0.4.0' : 'v1.0.0-rc.1');
const desktopSizeOf = (id) => (KEPT_LEGACY.has(id) ? [1440, 900] : [1920, 1080]);
const TARGETS = [];
for (let i = 1; i <= 18; i++) {
  const id = `S${String(i).padStart(2, '0')}`;
  const [w, h] = desktopSizeOf(id);
  TARGETS.push([id, w, h], [id, 390, 844]);
}
const SLUGS = {
  S01: 'title', S02: 'map', S03: 'event', S04: 'ledger', S05: 'echo', S06: 'fate',
  S07: 'duel', S08: 'craft', S09: 'yujian', S10: 'backhill', S11: 'ending',
  S12: 'codex', S13: 'people', S14: 'trib', S15: 'fateflip', S16: 'annualcards',
  S17: 'breakcine', S18: 'endingchapter',
};
const CAPSULES = [
  ['C-01', 'Main Capsule', 1232, 706, 'capsule_main_1232x706.png'],
  ['C-02', 'Small Capsule', 462, 174, 'capsule_small_462x174.png'],
  ['C-03', 'Header Capsule', 920, 430, 'capsule_header_920x430.png'],
  ['C-04', 'Library Capsule', 600, 900, 'capsule_library_600x900.png'],
  ['C-05', 'Library Hero', 3840, 1240, 'hero_library_3840x1240.png'],
  ['C-06', 'Library Logo', 1280, 720, 'logo_library_1280x720.png'],
  ['C-07', 'Community Icon', 184, 184, 'icon_community_184x184.png'],
];

let bad = 0, ok = 0;
const fail = (msg) => { console.log('FAIL', msg); bad++; };
const pass = (msg) => { console.log('OK  ', msg); ok++; };

function pngSize(file) {
  const b = fs.readFileSync(file).subarray(0, 24);
  if (b.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') return null;
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
}
function sha256(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

// 1) screenshot files (36)
for (const [id, w, h] of TARGETS) {
  const ver = versionOf(id);
  const slug = SLUGS[id];
  const name = `p20-${id.toLowerCase()}-${slug}-${ver}-${w}x${h}.png`;
  const f = path.join(SHOTS, name);
  if (!fs.existsSync(f)) { fail(`missing screenshot ${name}`); continue; }
  const sz = pngSize(f);
  if (!sz || sz[0] !== w || sz[1] !== h) fail(`${name} size ${sz} want ${w}x${h}`);
  const bytes = fs.statSync(f).size;
  if (bytes > 8 * 1024 * 1024) fail(`${name} too big ${bytes}`);
  if (bytes < 40 * 1024) fail(`${name} suspiciously small ${bytes}`);
  if (!name.includes(ver) || !name.includes(`${w}x${h}`)) fail(`${name} name missing version/resolution`);
  pass(`${id} ${w}x${h} ${name}`);
}

// 1b) 旧 v0.4.0 图不应残留（S09 保留除外）
for (const id of Object.keys(SLUGS)) {
  if (KEPT_LEGACY.has(id)) continue;
  const slug = SLUGS[id];
  for (const oldName of fs.readdirSync(SHOTS)) {
    if (oldName.startsWith(`p20-${id.toLowerCase()}-${slug}-v0.4.0-`)) {
      fail(`stale v0.4.0 screenshot still present: ${oldName}`);
    }
  }
}
pass('no stale v0.4.0 screenshots except kept S09');

// 2) manifest
let manifest = null;
if (!fs.existsSync(MANIFEST)) fail('missing capture-manifest.json');
else {
  manifest = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
  if (manifest.total !== 36) fail(`manifest total ${manifest.total} != 36`);
  else pass('manifest total 36');
  if (manifest.version !== 'v1.0.0-rc.1') fail(`manifest version ${manifest.version}`);
  else pass('manifest version v1.0.0-rc.1');
  if (manifest.legacy_version !== 'v0.4.0') fail(`manifest legacy_version ${manifest.legacy_version}`);
  else pass('manifest legacy_version v0.4.0');
  if (!/^https:\/\/xiuxian1-a10\.pages\.dev/.test(manifest.base || '')) fail(`manifest base ${manifest.base}`);
  else pass('manifest base recorded');
  const seen = new Set();
  for (const e of manifest.screenshots || []) {
    const key = `${e.id}@${e.viewport}`; seen.add(key);
    const f = path.join(SHOTS, e.file);
    if (!fs.existsSync(f)) { fail(`manifest file missing ${e.file}`); continue; }
    if (sha256(f) !== e.sha256) fail(`manifest sha mismatch ${e.file}`);
    if (e.version !== versionOf(e.id)) fail(`entry version ${e.id}@${e.viewport}=${e.version}`);
    if (e.console_errors !== 0) fail(`console errors ${e.id}@${e.viewport}=${e.console_errors}`);
    if (e.overflow_x !== false) fail(`horizontal overflow ${e.id}@${e.viewport}=${e.overflow_x}`);
    if (!(e.scroll_width <= e.inner_width)) fail(`scroll width ${e.id}@${e.viewport}=${e.scroll_width}/${e.inner_width}`);
    const srcOk = /^https:\/\/xiuxian1-a10\.pages\.dev/.test(e.source_url || '')
      || /^http:\/\/127\.0\.0\.1:\d+\//.test(e.source_url || '');
    if (!srcOk) fail(`source url ${e.id}@${e.viewport}`);
    if ((e.warnings || []).some((x) => /overflow/i.test(x))) fail(`warning overflow ${e.id}@${e.viewport}`);
    if (!e.repro_path) fail(`missing repro_path ${e.id}@${e.viewport}`);
  }
  if (seen.size !== 36) fail(`manifest unique entries ${seen.size} != 36`);
  else pass('manifest 36 entries unique + sha256/version/console/overflow/repro verified');
}

// 3) P-27 link / copy checks
if (!fs.existsSync(P27)) fail('missing P-27');
else {
  const t = fs.readFileSync(P27, 'utf8');
  const links = [...t.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]).filter((s) => s.includes('screenshots/'));
  if (links.length !== 36) fail(`P-27 screenshot links ${links.length} != 36`);
  else pass('P-27 has 36 screenshot links');
  for (const l of links) {
    if (l.includes('v0.3.0')) fail(`P-27 still links old screenshot: ${l}`);
    const target = path.resolve(PKG, l);
    if (!fs.existsSync(target)) fail(`P-27 broken link: ${l}`);
    const isS09 = /s09-yujian/.test(l);
    const want = isS09 ? 'v0.4.0' : 'v1.0.0-rc.1';
    if (!l.includes(want)) fail(`P-27 link missing ${want}: ${l}`);
  }
  for (const line of t.split(/\r?\n/)) {
    if (line.includes('作废')) continue;
    for (const badTok of ['637', '588', '261,185', '21,876', '113 张', '纯读 49', '含决策 64', '687', '324,488', '118 卡', '纯读 65', '含决策 81', '0.13%']) {
      if (line.includes(badTok)) fail(`P-27 stale number "${badTok}": ${line.trim().slice(0, 100)}`);
    }
  }
  const required = ['755', '265', '44（栏 27 / NPCS 11）', '68', '72', '54', '244', '190', '385,679', '129 卡', '纯读 77', '含决策 95', '实读 80 / 98', '0.04%'];
  for (const r of required) {
    if (!t.includes(r)) fail(`P-27 missing R-19-01 token: ${r}`);
  }
  pass('P-27 R-19-01 + no stale v0.3.0 links');
}

// 4) capsule spec + brief
const specText = fs.existsSync(SPEC) ? fs.readFileSync(SPEC, 'utf8') : '';
if (!specText) fail('missing CAPSULE-ASSETS-SPEC.md');
else {
  let all = true;
  for (const [id, label, w, h] of CAPSULES) {
    if (!specText.includes(`${w}×${h}`)) { fail(`spec missing size ${w}×${h}`); all = false; }
  }
  if (all) pass('capsule spec lists all 7 required sizes');
  for (const token of ['PSD', 'SVG', '安全区', '构图', '文案层', 'PENDING_USER_ART']) {
    if (!specText.includes(token)) fail(`spec missing "${token}"`);
  }
  const aiLine = '本作在开发中使用生成式 AI 工具，全部内容在发售前生成完毕，游戏运行时不调用任何 AI 模型';
  if (!specText.includes(aiLine)) fail('spec missing P-02/P-04 AI disclosure line');
  if (fs.existsSync(BRIEF)) pass('CAPSULE-GEN-BRIEF.md exists');
  else fail('missing CAPSULE-GEN-BRIEF.md');
}

// 5) capsule finished assets: if present validate, else report pending (expected)
const capDir = path.join(ASSETS, 'capsule');
let present = 0;
for (const [id, label, w, h, name] of CAPSULES) {
  let found = null;
  const walk = (d) => {
    if (!fs.existsSync(d)) return;
    for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, ent.name);
      if (ent.isDirectory()) walk(p);
      else if (ent.name === name) found = p;
    }
  };
  walk(capDir);
  if (!found) continue;
  present++;
  const f = fs.readFileSync(found).subarray(0, 24);
  if (f.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') {
    const sz = [f.readUInt32BE(16), f.readUInt32BE(20)];
    if (sz[0] !== w || sz[1] !== h) fail(`${id} capsule size ${sz} want ${w}x${h}`);
    else pass(`${id} capsule ${name}`);
  } else if (f.subarray(0, 2).toString('hex') === 'ffd8') {
    pass(`${id} capsule JPEG ${name} (verify dimensions manually)`);
  } else fail(`${id} capsule bad format ${name}`);
}
if (present === 0) {
  if (!specText.includes('PENDING_USER_ART')) fail('capsule pending status not documented');
  else console.log(`PENDING capsule art: 0/7 present (expected; spec + brief delivered, user-side generation pending)`);
} else if (present < 7) {
  console.log(`PENDING capsule art: ${present}/7 present`);
}

console.log(`\nW7-SS store assets check: ${ok} OK, ${bad} FAIL -> ${bad === 0 ? 'PASS' : 'FAIL'}`);
process.exit(bad === 0 ? 0 : 1);
