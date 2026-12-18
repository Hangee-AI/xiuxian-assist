/* W7-B8F 自检：B1 主视觉接入标题页三帧 + P0 清单核实 + 时序未改 + 证据齐全。
 * 用法：node deliver/W7-B8F/verify_w7_b8f.mjs [--json]
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const rel = (p) => path.join(root, p);
const read = (p) => fs.readFileSync(rel(p), 'utf8');
const exists = (p) => fs.existsSync(rel(p));
const sha256 = (p) => crypto.createHash('sha256').update(fs.readFileSync(rel(p))).digest('hex');

const checks = [];
const check = (name, ok, detail = '') => {
  checks.push({ name, ok: !!ok, detail });
  if (!process.argv.includes('--json')) console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` · ${detail}` : ''}`);
};

/* 1) B1 资产 12 文件未被改动（sha256 与 W7-B1 交付一致） */
const B1_SHA = {
  'public/assets/art/w7/keyart-title-16x9.jpg': 'de94ae61e6c90332669e4cd34c7566b977268ee26668f491419a250102b12d0d',
  'public/assets/art/w7/keyart-title-16x9.webp': 'b836be4474d73f6f4ff984b5f72af647a626295a79f2e73c5f14ff7d3120d916',
  'public/assets/art/w7/keyart-title-9x16.jpg': 'd0c31e217f44874385d075bfb9f68a6a2c5df808fb86bff11dd0653abf19fcc8',
  'public/assets/art/w7/keyart-title-9x16.webp': '0f407c834c6f1c8d7a5edb2870469e6629bc508b56e3f608171b6fd8abd645e3',
  'public/assets/art/w7/keyart-yujian-16x9.jpg': '5aea9729fdfb9117c49c149887e8ab029b1c63541312c665bc0dcbffdc099799',
  'public/assets/art/w7/keyart-yujian-16x9.webp': '7c0d10a2949cd64531c46c7b8e9efad2b33dcaa7bdf91c4a8e57ba669acaa41e',
  'public/assets/art/w7/keyart-yujian-9x16.jpg': '64946887d7b6bd39b39e435fe4ccd0255e028231587f95524226dc7ca8abe695',
  'public/assets/art/w7/keyart-yujian-9x16.webp': 'd0eb90e3475a26ab5b14f5cef481a891ff7d0f6d74a1914d6bf55ed6660fd528',
  'public/assets/art/w7/keyart-backhill-16x9.jpg': '6b3bb88ebabd04e07bd7e0f17a65ed9794beac8424e921b5080ba11c56e9fcb0',
  'public/assets/art/w7/keyart-backhill-16x9.webp': '403f6fd81e8a93b93adc1ffebf31dfc684979f6145406b2aa62de7a644ab553b',
  'public/assets/art/w7/keyart-backhill-9x16.jpg': 'aada8a4653eda567f4a52fee424253dd685882f57acc58ff60410ac8832fb98f',
  'public/assets/art/w7/keyart-backhill-9x16.webp': 'b3dc9766f43449c0842ef0ef15c69db9496f3ccdc04f42c20a8f827965227f48',
};
const badSha = Object.entries(B1_SHA).filter(([p, h]) => !exists(p) || sha256(p) !== h).map(([p]) => p);
check('B1 主视觉 12 文件存在且 sha256 未变', badSha.length === 0, badSha.length ? badSha.join(', ') : '12/12');

/* 2) 图片尺寸/魔数（不重编码，只读校验） */
const dimsOf = (p) => {
  const b = fs.readFileSync(rel(p));
  if (b[0] === 0x89 && b.toString('ascii', 1, 4) === 'PNG') {
    return { w: b.readUInt32BE(16), h: b.readUInt32BE(20), magic: 'png' };
  }
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const m = b[i + 1];
      if (m === 0xc0 || m === 0xc1 || m === 0xc2) {
        return { w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5), magic: 'jpeg' };
      }
      if (m >= 0xd0 && m <= 0xd9) { i += 2; continue; }
      const len = b.readUInt16BE(i + 2);
      if (len < 2) break;
      i += 2 + len;
    }
    return { w: 0, h: 0, magic: 'jpeg?' };
  }
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
    const kind = b.toString('ascii', 12, 16);
    if (kind === 'VP8X') {
      return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3), magic: 'webp' };
    }
    if (kind === 'VP8 ') {
      return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff, magic: 'webp' };
    }
    if (kind === 'VP8L') {
      const bits = b.readUInt32LE(21);
      return { w: (bits & 0x3fff) + 1, h: ((bits >> 14) & 0x3fff) + 1, magic: 'webp' };
    }
  }
  return { w: 0, h: 0, magic: 'unknown' };
};
const badDims = [];
for (const [p, h] of Object.entries(B1_SHA)) {
  const want = p.includes('-16x9.') ? [1920, 1080] : [1080, 1920];
  const d = dimsOf(p);
  if (d.w !== want[0] || d.h !== want[1] || d.magic === 'unknown') badDims.push(`${p}=${d.w}x${d.h}`);
}
check('B1 主视觉尺寸 1920×1080 / 1080×1920', badDims.length === 0, badDims.length ? badDims.join(', ') : '12/12');

/* 3) 标题页代码：旧 P0 路径已清零，B1 路径已接入 */
const index = read('index.html');
const main = read('src/main.js');
const oldCodeRefs = [...index.matchAll(/\.\/assets\/scenes\/(?:resp\/)?(?:keyart-v3-[a-z0-9-]+|forest-v3-[a-z0-9-]+)\.(?:webp|jpg)/gi),
  ...main.matchAll(/\.\/assets\/scenes\/(?:resp\/)?(?:keyart-v3-[a-z0-9-]+|forest-v3-[a-z0-9-]+)\.(?:webp|jpg)/gi)];
check('标题页代码不再引用旧 H-03 keyart-v3 / forest-v3', oldCodeRefs.length === 0, `${oldCodeRefs.length} 处`);

const requiredRefs = [
  ['./assets/art/w7/keyart-title-16x9.webp', index],
  ['./assets/art/w7/keyart-title-16x9.jpg', index],
  ['./assets/art/w7/keyart-title-9x16.webp', index],
  ['./assets/art/w7/keyart-title-9x16.jpg', index],
  ['./assets/art/w7/keyart-yujian-16x9.webp', main],
  ['./assets/art/w7/keyart-yujian-16x9.jpg', main],
  ['./assets/art/w7/keyart-yujian-9x16.webp', main],
  ['./assets/art/w7/keyart-yujian-9x16.jpg', main],
  ['./assets/art/w7/keyart-backhill-16x9.webp', main],
  ['./assets/art/w7/keyart-backhill-16x9.jpg', main],
  ['./assets/art/w7/keyart-backhill-9x16.webp', main],
  ['./assets/art/w7/keyart-backhill-9x16.jpg', main],
];
const missingRefs = requiredRefs.filter(([r, src]) => !src.includes(r)).map(([r]) => r);
check('标题页三帧已引用 B1 横/竖 12 条路径', missingRefs.length === 0, missingRefs.length ? missingRefs.join(', ') : '12/12');

/* 4) 三帧时序未改 */
const timingOk = index.includes('transition: opacity 1900ms cubic-bezier(.4, 0, .2, 1)')
  && index.includes('#intro .tb-frame.on.active { animation: titleFramePush 9.2s ease-out both; }')
  && main.includes("readSettings().quality === 'low' ? 9000 : 7200");
check('三帧时序未改（1900ms 淡入 / 9.2s 慢推 / 7200ms 轮换）', timingOk);

/* 5) 热文件顶部标注 */
check('热文件顶部标注（index.html / src/main.js）',
  index.split('\n').slice(0, 5).some((l) => l.includes('W7-B8F 标注段'))
  && main.split('\n').slice(0, 5).some((l) => l.includes('W7-B8F 标注段')));

/* 6) release-check / publish.sh 口径 */
const release = read('scripts/release-check.mjs');
const publish = read('scripts/publish.sh');
const publishMissing = Object.keys(B1_SHA).filter((p) => {
  const rel = p.replace(/^public\//, '');
  return !publish.includes(`cp -f "$ROOT/public/${rel}" "$ROOT/dist-share/${rel}"`);
});
check('release-check 识别 B1 keyart 路径', release.includes('art\\/w7\\/') && release.includes("assets/art/w7/keyart-title-16x9.webp"));
check('publish.sh 显式覆盖同步 12 个 B1 文件', publishMissing.length === 0, publishMissing.length ? publishMissing.join(', ') : '12/12');

/* 7) P0 逐条核实记录 */
let p0 = null;
try { p0 = JSON.parse(read('docs/review/w7/B8F/p0-verification.json')); } catch { /* ignore */ }
check('P0 核实记录：9 条 / 基线均存在 / 标题页旧引用 8→0',
  !!p0 && p0.p0_count === 9 && p0.still_present_at_baseline === 9
  && p0.title_page_refs_before === 8 && p0.title_page_refs_after === 0,
  p0 ? `${p0.p0_count} 条 · before ${p0.title_page_refs_before} → after ${p0.title_page_refs_after}` : '缺文件');

/* 8) 截图证据 */
const shots = [
  ['docs/review/w7/B8F/before-1920x1080.png', 1920, 1080],
  ['docs/review/w7/B8F/after-1920x1080.png', 1920, 1080],
  ['docs/review/w7/B8F/after-1920x1080-frame-yun.png', 1920, 1080],
  ['docs/review/w7/B8F/after-1920x1080-frame-back.png', 1920, 1080],
  ['docs/review/w7/B8F/after-390x844.png', 390, 844],
];
const badShots = [];
for (const [p, w, h] of shots) {
  if (!exists(p)) { badShots.push(`${p} 缺失`); continue; }
  const d = dimsOf(p);
  if (d.w !== w || d.h !== h) badShots.push(`${p}=${d.w}x${d.h}`);
}
check('before/after 截图齐全且尺寸正确（1920×1080 + 390×844）', badShots.length === 0, badShots.length ? badShots.join(', ') : `${shots.length}/${shots.length}`);

/* 9) test-title-page 证据 31/0 */
let titleJson = null;
try { titleJson = JSON.parse(read('docs/review/w7/B8F/test-title-page.json')); } catch { /* ignore */ }
check('test-title-page 证据：31 PASS / 0 FAIL', !!titleJson && titleJson.pass === 31 && titleJson.fail === 0,
  titleJson ? `${titleJson.pass} PASS / ${titleJson.fail} FAIL` : '缺 test-title-page.json');

/* 10) 旧 P0 文件保留未删 */
const oldFiles = [
  'public/assets/scenes/resp/keyart-v3-a-960.webp',
  'public/assets/scenes/resp/keyart-v3-a-1600.webp',
  'public/assets/scenes/resp/keyart-v3-a-1600.jpg',
  'public/assets/scenes/keyart-v3-a.jpg',
  'public/assets/scenes/resp/keyart-v3-c-960.webp',
  'public/assets/scenes/resp/keyart-v3-c-960.jpg',
  'public/assets/scenes/keyart-v3-c.jpg',
  'public/assets/scenes/resp/forest-v3-1440.jpg',
  'public/assets/scenes/forest-v3.jpg',
];
const gone = oldFiles.filter((p) => !exists(p));
check('P0 旧文件 9 个保留未删（只换引用）', gone.length === 0, gone.length ? gone.join(', ') : '9/9');

const pass = checks.filter((c) => c.ok).length;
const fail = checks.length - pass;
if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ task: 'W7-B8F', pass, fail, checks }, null, 2));
} else {
  console.log(`\n================ 汇总 ================\nPASS ${pass} · FAIL ${fail}`);
}
process.exit(fail ? 1 : 0);
