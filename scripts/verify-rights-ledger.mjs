#!/usr/bin/env node
/* L-02 授权台账自动校验：台账 JSON ↔ 包内 public/assets 文件
 * 输出机器可读 JSON；一致率 = matched / (matched + missing + hash_mismatch + extra + size_mismatch + duplicates)
 * 用法：node scripts/verify-rights-ledger.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = process.cwd();
const LEDGER_PATH = path.join(ROOT, 'docs/packaging/L-02-rights-ledger.json');
const SCOPE = 'public/assets';
const args = process.argv.slice(2);
const getArg = (name, def) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : def;
};
const PUBLISH_TREE = getArg('--publish-tree', '');
const PUBLISH_LEDGER_PATH = path.join(ROOT, 'docs/packaging/L-02-publish-tree-ledger.json');
const STRICT = args.includes('--strict');

// W6-18 / P0-2：无商用授权凭证的遗留音频（W6-15 判 BLOCKED），发布树不得包含。
// intro-amb.mp3 为项目脚本合成，保留。
const FORBIDDEN_PUBLISH_AUDIO = [
  'assets/voice/bgm/bgm-1.mp3',
  'assets/voice/bgm/bgm-2.mp3',
  'assets/voice/bgm/bgm-3.mp3',
  'assets/voice/bgm/bgm-4.mp3',
  'assets/voice/bgm/bgm-5.mp3',
  'assets/voice/bgm/bgm-6.mp3',
  'assets/voice/bgm/battle.mp3',
  'assets/voice/bgm/ending.mp3',
  'assets/music/tiyuan-01.mp3',
  'assets/voice/intro-a-full.mp3',
  'assets/voice/intro-b-full.mp3',
];

const out = {
  task: 'L-02',
  generated_at: new Date().toISOString(),
  ledger: path.relative(ROOT, LEDGER_PATH),
  scope: `${SCOPE}/**`,
  pass: false,
};

function sha256(abs) {
  return crypto.createHash('sha256').update(fs.readFileSync(abs)).digest('hex');
}
function exists(rel) {
  return fs.existsSync(path.join(ROOT, rel));
}
function walk(dirRel) {
  const abs = path.join(ROOT, dirRel);
  if (!fs.existsSync(abs)) return [];
  const files = [];
  const walkRec = (dir) => {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, ent.name);
      if (ent.isDirectory()) walkRec(p);
      else if (ent.isFile()) files.push(path.relative(ROOT, p).split(path.sep).join('/'));
    }
  };
  walkRec(abs);
  return files.sort();
}
function readJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
}

const ledger = readJson('docs/packaging/L-02-rights-ledger.json');
const inPackage = (ledger.assets || []).filter((a) => a.status === 'in_package');
const requiredFields = ['path', 'source', 'license', 'license_version', 'acquired_date', 'commercial_use', 'modifications', 'attribution', 'evidence', 'sha256', 'bytes'];

const incomplete = [];
const duplicates = [];
const seen = new Set();
const missingInPackage = [];
const sizeMismatch = [];
const hashMismatch = [];
let matched = 0;

const badClearance = [];
const VALID_CLEARANCE = new Set(['CLEAR', 'BLOCKED', 'REMOVED']);
for (const a of inPackage) {
  const bad = requiredFields.filter((k) => a[k] === undefined || a[k] === null || a[k] === '');
  if (bad.length) incomplete.push({ path: a.path || '(no path)', missing_fields: bad });
  if (!VALID_CLEARANCE.has(a.clearance)) badClearance.push({ path: a.path || '(no path)', clearance: a.clearance });
  if (seen.has(a.path)) duplicates.push(a.path);
  seen.add(a.path);
  const abs = path.join(ROOT, a.path || '');
  if (!a.path || !fs.existsSync(abs)) {
    missingInPackage.push(a.path || '(no path)');
    continue;
  }
  const st = fs.statSync(abs);
  if (st.size !== a.bytes) sizeMismatch.push({ path: a.path, ledger: a.bytes, actual: st.size });
  const h = sha256(abs);
  if (h !== a.sha256) hashMismatch.push({ path: a.path, ledger: a.sha256, actual: h });
  if (st.size === a.bytes && h === a.sha256) matched += 1;
}

const packageFiles = walk(SCOPE);
const packageSet = new Set(packageFiles);
const filesNotInLedger = packageFiles.filter((f) => !seen.has(f));
const ledgerCount = inPackage.length;
const mismatchedTotal = missingInPackage.length + sizeMismatch.length + hashMismatch.length + filesNotInLedger.length + duplicates.length;
const denom = matched + mismatchedTotal;
const rate = denom === 0 ? 0 : matched / denom;

out.counts = {
  package_files: packageFiles.length,
  ledger_in_package_entries: ledgerCount,
  matched,
  missing_in_package: missingInPackage.length,
  files_not_in_ledger: filesNotInLedger.length,
  hash_mismatches: hashMismatch.length,
  size_mismatches: sizeMismatch.length,
  duplicates: duplicates.length,
  incomplete_entries: incomplete.length,
  package_bytes: packageFiles.reduce((s, f) => s + fs.statSync(path.join(ROOT, f)).size, 0),
};
out.consistency_rate = Number(rate.toFixed(6));
out.consistency_percent = `${(rate * 100).toFixed(2)}%`;
out.missing_in_package = missingInPackage;
out.files_not_in_ledger = filesNotInLedger;
out.hash_mismatches = hashMismatch;
out.size_mismatches = sizeMismatch;
out.duplicates = duplicates;
out.incomplete_entries = incomplete;

/* record_only（已移除 BGM）与禁用素材（SDXL-turbo） */
const recordOnly = [];
for (const r of ledger.record_only || []) {
  if (!VALID_CLEARANCE.has(r.clearance)) badClearance.push({ path: r.path || '(no path)', clearance: r.clearance });
  const present = exists(r.path);
  recordOnly.push({
    id: r.id,
    path: r.path,
    expected_absent: true,
    present,
    ok: !present,
    license: r.license,
    blocker_if_restored: r.blocker_if_restored || null,
  });
}
const bgmFiles = packageFiles.filter((f) => /\/voice\/bgm\//.test(f) && /\.(mp3|ogg|wav|m4a)$/i.test(f));
/* W7-C1 起允许项目自研/已清权的 BGM 进包，但每一首都必须在台账里状态 CLEAR；未登记/未清权仍判 FAIL。 */
const ledgerByPath = new Map(inPackage.map((a) => [a.path, a]));
const bgmUncleared = bgmFiles.filter((f) => {
  const e = ledgerByPath.get(f);
  return !e || e.clearance !== 'CLEAR';
});
const prohibitedFound = [];
for (const p of ledger.prohibited || []) {
  for (const pat of p.patterns || []) {
    const re = new RegExp('^' + pat.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$', 'i');
    for (const f of packageFiles) if (re.test(f)) prohibitedFound.push({ id: p.id, pattern: pat, file: f });
  }
}
const bgmSrc = exists('src/bgm.js') ? fs.readFileSync(path.join(ROOT, 'src/bgm.js'), 'utf8') : '';
out.record_only = {
  entries: recordOnly,
  all_absent: recordOnly.every((r) => r.ok),
  bgm_audio_files_in_package: bgmFiles.length,
  bgm_files: bgmFiles,
  bgm_files_all_ledger_cleared: bgmUncleared.length === 0,
  bgm_files_uncleared: bgmUncleared,
  src_bgm_fallback_present: /function startSynth\(/.test(bgmSrc) && /startSynth\(\)/.test(bgmSrc),
};
out.prohibited = {
  entries: (ledger.prohibited || []).map((p) => ({ id: p.id, status: p.status })),
  files_found: prohibitedFound,
  ok: prohibitedFound.length === 0,
};

/* 代码接线与凭证核对 */
const fontsJs = exists('src/fonts.js') ? fs.readFileSync(path.join(ROOT, 'src/fonts.js'), 'utf8') : '';
const shijing = exists('shijing.html') ? fs.readFileSync(path.join(ROOT, 'shijing.html'), 'utf8') : '';
const ofl = exists('public/assets/fonts/LICENSE-NotoSerifSC.txt')
  ? fs.readFileSync(path.join(ROOT, 'public/assets/fonts/LICENSE-NotoSerifSC.txt'), 'utf8')
  : '';
const publishSh = exists('scripts/publish.sh') ? fs.readFileSync(path.join(ROOT, 'scripts/publish.sh'), 'utf8') : '';
const audioJs = exists('src/audio.js') ? fs.readFileSync(path.join(ROOT, 'src/audio.js'), 'utf8') : '';
out.code_checks = {
  src_fonts_face_present: /@font-face/.test(fontsJs),
  src_fonts_url_points_to_package_file: /\.\/assets\/fonts\/NotoSerifSC-subset\.woff2/.test(fontsJs),
  shijing_font_face_present: /@font-face/.test(shijing),
  ofl_full_text_present: /SIL OPEN FONT LICENSE Version 1\.1/.test(ofl) && /Copyright 2012 Google Inc/.test(ofl),
  publish_syncs_ofl_license: /LICENSE-NotoSerifSC\.txt/.test(publishSh),
  audio_chest_file_sfx_wired: /chest:\s*'\.\/assets\/voice\/sfx\/chest_open\.mp3'/.test(audioJs),
  package_font_license_exists: exists('public/assets/fonts/LICENSE-NotoSerifSC.txt'),
};

/* 与各来源 manifest 交叉核对 */
const manifestChecks = { h03: { checked: 0, mismatch: [] }, h04x: { checked: 0, mismatch: [] }, h04c: { checked: 0, mismatch: [] }, h07: { checked: 0, mismatch: [] } };
if (exists('deliver/H-03/manifest.json')) {
  const m = readJson('deliver/H-03/manifest.json');
  for (const it of m.images || []) {
    for (const [file, exp] of [[it.file, it.sha256], [it.card_path, it.card_jpg_sha256]]) {
      manifestChecks.h03.checked += 1;
      if (!exists(file) || sha256(path.join(ROOT, file)) !== exp) manifestChecks.h03.mismatch.push(file);
    }
  }
}
if (exists('docs/art/gen/h04x/manifest.json')) {
  const m = readJson('docs/art/gen/h04x/manifest.json');
  for (const it of m.assets || []) {
    manifestChecks.h04x.checked += 1;
    if (!exists(it.final) || sha256(path.join(ROOT, it.final)) !== it.final_sha256) manifestChecks.h04x.mismatch.push(it.final);
  }
}
if (exists('docs/art/gen/h04c/manifest.json')) {
  const m = readJson('docs/art/gen/h04c/manifest.json');
  for (const it of m.assets || []) {
    if (!it.output || !it.output_sha256) continue;
    manifestChecks.h04c.checked += 1;
    if (!exists(it.output) || sha256(path.join(ROOT, it.output)) !== it.output_sha256) manifestChecks.h04c.mismatch.push(it.output);
  }
  /* 3 个图标 public 与 H-04C master 逐字节一致 */
  const iconMap = {
    'public/assets/npc/h04r/h04r-icon-pill.png': 'docs/art/gen/h04c/icon_pill.png',
    'public/assets/npc/h04r/h04r-icon-talisman.png': 'docs/art/gen/h04c/icon_talisman.png',
    'public/assets/npc/h04r/h04r-icon-sword.png': 'docs/art/gen/h04c/icon_sword_intent.png',
  };
  manifestChecks.h04c.icon_byte_equal = [];
  for (const [pub, master] of Object.entries(iconMap)) {
    const ok = exists(pub) && exists(master) && sha256(path.join(ROOT, pub)) === sha256(path.join(ROOT, master));
    manifestChecks.h04c.icon_byte_equal.push({ public: pub, master, equal: ok });
  }
}
/* H-07 台账列出的 7 个进包文件 sha256 锚点 */
const h07Anchors = {
  'public/assets/fonts/NotoSerifSC-subset.woff2': '6f4494c4f9677e8a1ce4370ab0f350be530b33071314b99d56fc1ed8ae6e8761',
  'public/assets/fonts/LICENSE-NotoSerifSC.txt': '5e0da210fb04058a8c0087985d2d456b931c2579811a49655721d3cf0c36b6d6',
  'public/assets/textures/stone.jpg': 'c7b816c82de597675477094c8f5aa3276500a7ed5464156f37a8574ac9346e3a',
  'public/assets/textures/wood.jpg': '149af0045766740e75f9e4ef20fb8de344d1b1a1f90f6b0d9c58470791a64771',
  'public/assets/textures/paper.jpg': '513903a8925e105486da378af20ba898e7c9e43220f6cc3b035a028ec5e41f41',
  'public/assets/textures/cloud.jpg': '2d408f8773ab22397fba5617cd2e74ad6bbced7ca07957d598306548e36c2d91',
  'public/assets/voice/sfx/chest_open.mp3': 'baa1d592417834d8c986ffd85cda7d694ffb11bab8c133c5ca123fc93ddc705a',
};
for (const [f, exp] of Object.entries(h07Anchors)) {
  manifestChecks.h07.checked += 1;
  if (!exists(f) || sha256(path.join(ROOT, f)) !== exp) manifestChecks.h07.mismatch.push(f);
}
out.source_manifest_checks = manifestChecks;

/* 根 assets 镜像 / 署名元数据（不计入 130 包内文件） */
out.root_assets = {
  gate_lite_mirror_exists: exists('assets/scenes/gate-lite.webp'),
  gate_lite_mirror_sha_matches_public:
    exists('assets/scenes/gate-lite.webp') && exists('public/assets/scenes/gate-lite.webp')
      ? sha256(path.join(ROOT, 'assets/scenes/gate-lite.webp')) === sha256(path.join(ROOT, 'public/assets/scenes/gate-lite.webp'))
      : false,
  credits_md_exists: exists('assets/CREDITS.md'),
};

const sourceChecksOk =
  manifestChecks.h03.mismatch.length === 0 &&
  manifestChecks.h04x.mismatch.length === 0 &&
  manifestChecks.h04c.mismatch.length === 0 &&
  manifestChecks.h04c.icon_byte_equal.every((x) => x.equal) &&
  manifestChecks.h07.mismatch.length === 0;

/* —— W6-15：clearance 字段、第三方许可、OpenRAIL 取证、发布树逐文件对账 —— */
out.clearance = {
  valid_values: ['CLEAR', 'BLOCKED', 'REMOVED'],
  baseline_assets_clear: inPackage.filter((a) => a.clearance === 'CLEAR').length,
  record_only_removed: (ledger.record_only || []).filter((r) => r.clearance === 'REMOVED').length,
  invalid: badClearance,
  ok: badClearance.length === 0,
};

const thirdPartyPath = 'THIRD_PARTY_LICENSES.txt';
const thirdParty = exists(thirdPartyPath) ? fs.readFileSync(path.join(ROOT, thirdPartyPath), 'utf8') : '';
const thirdPartySha = exists(thirdPartyPath) ? sha256(path.join(ROOT, thirdPartyPath)) : '';
out.third_party_licenses = {
  path: thirdPartyPath,
  exists: exists(thirdPartyPath),
  bytes: exists(thirdPartyPath) ? fs.statSync(path.join(ROOT, thirdPartyPath)).size : 0,
  sha256: thirdPartySha,
  contains_three_mit: /three\.js 0\.170\.0/.test(thirdParty) && /Copyright © 2010-2024 three\.js authors/.test(thirdParty),
  contains_pixelfx_mit: /pixelfx/.test(thirdParty) && /Copyright \(c\) 2026 Patch/.test(thirdParty),
  contains_noto_ofl: /SIL OPEN FONT LICENSE Version 1\.1/.test(thirdParty) && /Copyright 2012 Google Inc/.test(thirdParty),
  contains_vite_mit: /Vite 5\.4\.21/.test(thirdParty) && /VoidZero Inc\. and Vite contributors/.test(thirdParty),
  contains_esbuild_mit: /esbuild 0\.28\.2/.test(thirdParty) && /Copyright \(c\) 2020 Evan Wallace/.test(thirdParty),
  publish_sh_syncs: /THIRD_PARTY_LICENSES\.txt/.test(publishSh),
  ledger_sha_matches: ledger.w6_15?.third_party_licenses?.sha256 === thirdPartySha,
};
out.third_party_licenses.ok = Object.entries(out.third_party_licenses)
  .filter(([k]) => k !== 'path' && k !== 'bytes' && k !== 'sha256')
  .every(([, v]) => v === true);

const openrailDir = 'docs/packaging/asset-receipts/openrail';
const readOpt = (p) => (exists(p) ? fs.readFileSync(path.join(ROOT, p), 'utf8') : '');
const orM = readOpt(`${openrailDir}/CreativeML-OpenRAIL-M.txt`);
const orPP = readOpt(`${openrailDir}/CreativeML-OpenRAIL++-M.txt`);
const dsCard = readOpt(`${openrailDir}/DreamShaper-8-model-card.md`);
const lcmCard = readOpt(`${openrailDir}/LCM-LoRA-sdv1-5-model-card.md`);
let weightsJson = null;
try { weightsJson = JSON.parse(readOpt(`${openrailDir}/weights.json`) || 'null'); } catch { weightsJson = null; }
out.openrail_receipts = {
  dir: openrailDir,
  openrail_m_full: /CreativeML Open RAIL-M/.test(orM) && /Section I: PREAMBLE/.test(orM) && /Use Restrictions/.test(orM),
  openrail_pp_m_full: /CreativeML Open RAIL\+\+-M License/.test(orPP) && /Section I: PREAMBLE/.test(orPP) && /Use Restrictions/.test(orPP),
  dreamshaper_card_license: /license:\s*creativeml-openrail-m/.test(dsCard),
  lcm_card_license: /license:\s*openrail\+\+/.test(lcmCard),
  weights_prefix_checks_all_match: !!weightsJson &&
    Array.isArray(weightsJson.report_h04r_prefix_checks) &&
    weightsJson.report_h04r_prefix_checks.length === 4 &&
    weightsJson.report_h04r_prefix_checks.every((x) => x.match === true),
  h04r_archive_present: exists('docs/packaging/asset-receipts/h04r/prompts.json') &&
    exists('docs/packaging/asset-receipts/h04r/REPORT_H-04R.md') &&
    exists('docs/packaging/asset-receipts/h04r/base-sha256.txt'),
};
out.openrail_receipts.ok = Object.entries(out.openrail_receipts)
  .filter(([k]) => k !== 'dir')
  .every(([, v]) => v === true);

/* —— W6-18 / P0-2：发布树未授权音频硬前置检查（--publish-tree 或默认 ../.publish-tree） —— */
const defaultPublishTree = path.resolve(ROOT, '..', '.publish-tree');
const forbiddenTree = PUBLISH_TREE ? path.resolve(PUBLISH_TREE) : (fs.existsSync(defaultPublishTree) ? defaultPublishTree : null);
const forbiddenAudioFound = [];
if (forbiddenTree && fs.existsSync(forbiddenTree)) {
  for (const rel of FORBIDDEN_PUBLISH_AUDIO) {
    if (fs.existsSync(path.join(forbiddenTree, rel))) forbiddenAudioFound.push(rel);
  }
}
out.forbidden_publish_audio = {
  paths: FORBIDDEN_PUBLISH_AUDIO,
  tree: forbiddenTree,
  found: forbiddenAudioFound,
  ok: forbiddenAudioFound.length === 0,
};
if (forbiddenAudioFound.length) {
  console.error(`发布树含 ${forbiddenAudioFound.length} 个未授权音频（P0-2，须移除后重建）：`);
  for (const f of forbiddenAudioFound) console.error(`  - ${f}`);
}

let publishAudit = null;
if (PUBLISH_TREE) {
  const treeAbs = path.resolve(PUBLISH_TREE);
  const pl = exists('docs/packaging/L-02-publish-tree-ledger.json')
    ? JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/packaging/L-02-publish-tree-ledger.json'), 'utf8'))
    : null;
  if (!pl || !fs.existsSync(treeAbs)) {
    publishAudit = { ok: false, error: !pl ? '发布树台账 JSON 缺失' : '发布树目录不存在' };
  } else {
    const walkAbs = (dir) => {
      const list = [];
      const rec = (d) => {
        for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
          if (ent.name === '.git') continue;
          const p = path.join(d, ent.name);
          if (ent.isDirectory()) rec(p);
          else if (ent.isFile()) list.push(path.relative(treeAbs, p).split(path.sep).join('/'));
        }
      };
      rec(dir);
      return list.sort();
    };
    const actual = walkAbs(treeAbs);
    const map = new Map((pl.files || []).map((e) => [e.path, e]));
    const missingInTree = [];
    const notInLedger = [];
    const hashMismatch = [];
    const sizeMismatch = [];
    const invalidStatus = [];
    const unknownCategory = [];
    let pMatched = 0;
    for (const e of pl.files || []) {
      if (!e.clearance || !['CLEAR', 'BLOCKED', 'REMOVED'].includes(e.clearance)) {
        invalidStatus.push({ path: e.path, clearance: e.clearance });
      }
      if (e.category === 'unknown') unknownCategory.push(e.path);
      const abs = path.join(treeAbs, e.path);
      if (!fs.existsSync(abs)) { missingInTree.push(e.path); continue; }
      const st = fs.statSync(abs);
      if (st.size !== e.bytes) sizeMismatch.push({ path: e.path, ledger: e.bytes, actual: st.size });
      const h = sha256(abs);
      if (h !== e.sha256) hashMismatch.push({ path: e.path, ledger: e.sha256, actual: h });
      if (st.size === e.bytes && h === e.sha256) pMatched += 1;
    }
    for (const rel of actual) if (!map.has(rel)) notInLedger.push(rel);
    const sdxlHits = actual.filter((f) => /sdxl|compare-sdxl/i.test(f));
    const audioFiles = actual.filter((f) => /\.(mp3|wav|ogg|m4a)$/i.test(f));
    const p0 = (pl.files || []).filter((e) => /P0_/.test(e.status || ''));
    const denom = pMatched + missingInTree.length + notInLedger.length + hashMismatch.length + sizeMismatch.length;
    publishAudit = {
      tree: treeAbs,
      ledger: 'docs/packaging/L-02-publish-tree-ledger.json',
      release_commit: pl.release_tree?.commit,
      counts: { total: actual.length, matched: pMatched, missing_in_tree: missingInTree.length, not_in_ledger: notInLedger.length, hash_mismatches: hashMismatch.length, size_mismatches: sizeMismatch.length, invalid_status: invalidStatus.length, unknown_category: unknownCategory.length },
      consistency_percent: denom ? `${(pMatched / denom * 100).toFixed(2)}%` : '0.00%',
      clearance: {
        CLEAR: (pl.files || []).filter((e) => e.clearance === 'CLEAR').length,
        BLOCKED: (pl.files || []).filter((e) => e.clearance === 'BLOCKED').length,
        REMOVED: (pl.files || []).filter((e) => e.clearance === 'REMOVED').length,
      },
      p0_count: p0.length,
      p0_files: p0.map((e) => ({ path: e.path, bytes: e.bytes, status: e.status })),
      audio_files: audioFiles.length,
      sdxl_hits: sdxlHits,
      third_party_present: actual.includes('THIRD_PARTY_LICENSES.txt'),
      endings_present: actual.some((f) => f.startsWith('assets/endings/')),
      baseline_not_in_tree: pl.baseline_not_in_publish_tree || [],
      missing_required_files: pl.missing_required_files || [],
      forbidden_audio_found: forbiddenAudioFound,
      ok: missingInTree.length === 0 && notInLedger.length === 0 && hashMismatch.length === 0 &&
        sizeMismatch.length === 0 && invalidStatus.length === 0 && unknownCategory.length === 0 && sdxlHits.length === 0 &&
        forbiddenAudioFound.length === 0,
    };
  }
}
out.publish_tree = publishAudit;

const blockers = (ledger.w6_15?.blockers_w6_15 || []).map((b) => ({ id: b.id, name: b.name, status: b.status }));
const p0Open = (ledger.w6_15?.audio_publish_tree || []).filter((a) => /P0_/.test(a.status || '')).map((a) => a.path);
const openBlockers = blockers.filter((b) => b.status !== 'PASS');
out.w6_15 = {
  blockers,
  open_blockers: openBlockers,
  p0_audio_files_in_publish_tree: p0Open,
  steam_ai_disclosure_status: ledger.w6_15?.steam_ai_disclosure?.status || 'UNKNOWN',
  compliance_pass: openBlockers.length === 0 && p0Open.length === 0,
};

out.pass =
  missingInPackage.length === 0 &&
  filesNotInLedger.length === 0 &&
  hashMismatch.length === 0 &&
  sizeMismatch.length === 0 &&
  duplicates.length === 0 &&
  incomplete.length === 0 &&
  out.clearance.ok &&
  out.record_only.all_absent &&
  out.record_only.bgm_files_all_ledger_cleared &&
  out.record_only.src_bgm_fallback_present &&
  out.prohibited.ok &&
  out.code_checks.src_fonts_face_present &&
  out.code_checks.src_fonts_url_points_to_package_file &&
  out.code_checks.shijing_font_face_present &&
  out.code_checks.ofl_full_text_present &&
  out.code_checks.publish_syncs_ofl_license &&
  out.code_checks.audio_chest_file_sfx_wired &&
  out.code_checks.package_font_license_exists &&
  out.third_party_licenses.ok &&
  out.openrail_receipts.ok &&
  out.forbidden_publish_audio.ok &&
  (!publishAudit || publishAudit.ok) &&
  sourceChecksOk &&
  out.root_assets.gate_lite_mirror_sha_matches_public;

process.stdout.write(JSON.stringify(out, null, 2) + '\n');
process.exit(STRICT ? (out.pass && out.w6_15.compliance_pass ? 0 : 1) : (out.pass ? 0 : 1));
