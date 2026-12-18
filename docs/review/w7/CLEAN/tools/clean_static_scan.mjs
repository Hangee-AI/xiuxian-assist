#!/usr/bin/env node
/** W7-CLEAN · 静态引用盘查：把所有卡面/人物/NPC/图鉴/固定 HTML 引用与 dist 实际文件对齐。
 *  用法：node docs/review/w7/CLEAN/tools/clean_static_scan.mjs [--dist dist] [--out path] [--tag baseline]
 */
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const argv = process.argv.slice(2);
const argOf = (k, d) => {
  const eq = argv.find((a) => a.startsWith(`--${k}=`));
  if (eq) return eq.slice(k.length + 3);
  const i = argv.indexOf(`--${k}`);
  return i >= 0 && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--') ? argv[i + 1] : d;
};
const dist = path.resolve(root, argOf('dist', 'dist'));
const outFile = argOf('out', '');
const tag = argOf('tag', 'baseline');

const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
  clear: () => store.clear(),
  key: (i) => [...store.keys()][i] ?? null,
  get length() { return store.size; },
};

const life = await import(path.resolve(root, 'src/life.js'));
const npc = await import(path.resolve(root, 'src/npc_pool.js'));
const gallery = await import(path.resolve(root, 'src/gallery-data.js'));

const existsDist = (rel) => fs.existsSync(path.join(dist, rel));
const relFiles = (rel) => {
  const dir = path.join(dist, rel);
  return fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => fs.statSync(path.join(dir, f)).isFile()) : [];
};

const w7Files = new Set(relFiles('assets/npc/w7').filter((f) => /\.webp$/i.test(f)).map((f) => f.replace(/\.webp$/i, '')));
const h04rFiles = new Set(relFiles('assets/npc/h04r').filter((f) => /\.webp$/i.test(f)).map((f) => f.replace(/\.webp$/i, '')));
const cgFiles = new Set(relFiles('assets/cg').filter((f) => /\.webp$/i.test(f)).map((f) => f.replace(/\.webp$/i, '')));
const panoFiles = new Set(relFiles('assets/pano'));

// 与 src/scenes.js 当前映射一致
const W7_ART_MAP = {
  'b_01.png': 'shen', 'c_01.png': 'qingwu', 'c_03.png': 'baitang', 'w_herb_girl.png': 'xiaoman',
  'b_05.png': 'peiqi', 'a_01.png': 'zhaoyu', 'c_04.png': 'jiangyi', 'sword_girl.png': 'swordmaid',
  'lib_old_clerk.png': 'lib_clerk', 'zongzhu.png': 'zongzhu', 'aheng.png': 'aheng',
  'aheng-jing.png': 'aheng-jing', 'aheng-xiao.png': 'aheng-xiao',
  'aheng-shang.png': 'aheng-shang', 'aheng-jue.png': 'aheng-jue',
};
const W7_HINT_MAP = { zhouyan: 'zhouyan', '周砚': 'zhouyan', '小满': 'xiaoman', '赵阈': 'zhaoyu' };
const H04R_ART_MAP = {
  'elder_danfeng.png': 'chen', 'b_01.png': 'shen', 'b_06.png': 'nvzi', 'sword_keeper.png': 'nvzi', 'a_01.png': 'zhao',
  'c_01.png': 'qingwu', 'c_03.png': 'baitang', 'zongzhu.png': 'zongzhu',
};
const h04rSlotFile = { chen: 'h04r-chen', shen: '', nvzi: 'h04r-nvzi', zhao: '', qingwu: 'h04r-qingwu', baitang: 'h04r-baitang', zongzhu: 'h04r-zongzhu' };

function portraitUrl(art, hint = '') {
  if (!art) return '';
  const h = String(hint || '').trim();
  const w7 = (h && W7_HINT_MAP[h]) || (w7Files.has(art) ? art : W7_ART_MAP[art] || '');
  if (w7 && w7Files.has(w7)) return `assets/npc/w7/${w7}.webp`;
  const hk = H04R_ART_MAP[art];
  if (hk && h04rSlotFile[hk] && h04rFiles.has(h04rSlotFile[hk])) return `assets/npc/h04r/${h04rSlotFile[hk]}.webp`;
  return '';
}

const missing = {
  card_art: new Map(),
  card_cg: new Map(),
  derived_cg: new Map(),
  codex_cg: new Map(),
  npc_pool_art: new Map(),
  gallery_pano: new Map(),
  fixed_refs: new Map(),
};
const fallback = {
  card_art: new Map(),
  card_cg: new Map(),
  codex_cg: new Map(),
  npc_pool_art: new Map(),
  gallery_pano: new Map(),
};
const CG_SHIPPED = new Set(Array.from({ length: 30 }, (_, i) => `w7-e${i + 1}`));

const add = (map, key, where) => {
  const it = map.get(key) || { key, count: 0, where: new Set() };
  it.count += 1;
  it.where.add(where);
  map.set(key, it);
};

const cardSeen = new Set();
const cards = [];
for (const [name, val] of Object.entries(life)) {
  if (Array.isArray(val)) {
    for (const c of val) {
      if (c && typeof c === 'object' && (c.art || c.cg || c.img || c.id) && !cardSeen.has(c)) {
        cardSeen.add(c);
        cards.push({ ...c, _src: name });
      }
    }
  }
}
for (const [pid, p] of Object.entries(life.PEOPLE || {})) {
  if (!p || typeof p !== 'object' || !p.art) continue;
  const url = portraitUrl(p.art, pid);
  if (!url) add(fallback.card_art, p.art, `people:${pid}:${p.name || ''}`);
  else if (!existsDist(url)) add(missing.card_art, url, `people:${pid}:${p.name || ''}`);
}
for (const c of cards) {
  const where = c.id || c._src || '(no-id)';
  if (c.art) {
    const url = portraitUrl(c.art, c.who || c.pid || c.id || '');
    if (!url) add(fallback.card_art, c.art, where);
    else if (!existsDist(url)) add(missing.card_art, url, where);
  }
  let cg = c.cg || c.img || (c.id && /^s\d{2}_/.test(c.id) ? c.id : null);
  if (cg) {
    const base = String(cg).trim().replace(/^.*\//, '').replace(/\.(jpe?g|webp)$/i, '');
    if (!CG_SHIPPED.has(base)) add(fallback.card_cg, `assets/cg/${base}.webp`, where);
    else if (!cgFiles.has(base)) add(missing.card_cg, `assets/cg/${base}.webp`, where);
  }
}

const CG_LIST = [
  's01_gate', 's02_broom', 's03_refuse', 's04_bigmeet', 's05_oldman', 's06_zhao', 's07_stele',
  's08_chen', 's09_seventh', 's10_paper', 's11_book', 's12_cave', 's13_truth', 's14_night',
  'ch1_coal', 'ch2_rub', 'ch3_boy', 'ch4_tea', 'trib_q', 'trib_stage', 'death',
  'end_back', 'end_nameless', 'end_out', 'end_push', 'end_return', 'end_stele', 'end_thunder',
];
for (const name of CG_LIST) {
  if (!CG_SHIPPED.has(name)) add(fallback.codex_cg, `assets/cg/${name}.webp`, 'CG_LIST');
  else if (!cgFiles.has(name)) add(missing.codex_cg, `assets/cg/${name}.webp`, 'CG_LIST');
}

for (const n of npc.NPC_POOL || []) {
  if (!n.file) continue;
  const url = portraitUrl(n.file, n.pid || n.id || '');
  if (!url) add(fallback.npc_pool_art, n.file, `${n.id}:${n.name}`);
  else if (!existsDist(url)) add(missing.npc_pool_art, url, `${n.id}:${n.name}`);
}

for (const n of gallery.GALLERY || []) {
  const rel = `assets/pano/${n}`;
  // GALLERY_SHIPPED 当前为空：未随包文件走墨迹占位，不发请求
  add(fallback.gallery_pano, rel, 'GALLERY');
}

// 固定引用（HTML/JS 里的 ./assets/... 字面量，排除动态模板）
const fixedFiles = ['index.html', 'src/main.js', 'src/scenes.js', 'src/prologue.js', 'src/realm_map.js', 'src/realm_battle.js'];
const reUrl = /\.\/assets\/[A-Za-z0-9_./-]+\.(?:webp|jpe?g|png|mp4|mp3|ogg|woff2|svg)/g;
let scanIdx = 0;
for (const f of fixedFiles) {
  const fp = path.join(root, f);
  if (!fs.existsSync(fp)) continue;
  const text = fs.readFileSync(fp, 'utf8');
  for (const m of text.matchAll(reUrl)) {
    const url = m[0].replace(/^\.\//, '');
    if (!existsDist(url)) add(missing.fixed_refs, url, `${f}#${++scanIdx}`);
  }
}

const out = {
  generatedAt: new Date().toISOString(),
  tag,
  dist,
  summary: {
    card_art_unique: missing.card_art.size,
    card_cg_unique: missing.card_cg.size,
    codex_cg_unique: missing.codex_cg.size,
    npc_pool_art_unique: missing.npc_pool_art.size,
    gallery_pano_unique: missing.gallery_pano.size,
    fixed_refs_unique: missing.fixed_refs.size,
    total_unique: Object.values(missing).reduce((n, m) => n + m.size, 0),
    fallback_unique: Object.values(fallback).reduce((n, m) => n + m.size, 0),
  },
  fallback: Object.fromEntries(Object.entries(fallback).map(([k, m]) => [
    k,
    [...m.values()].map((x) => ({ key: x.key, count: x.count, where: [...x.where].slice(0, 12) })).sort((a, b) => a.key.localeCompare(b.key)),
  ])),
  missing: Object.fromEntries(Object.entries(missing).map(([k, m]) => [
    k,
    [...m.values()].map((x) => ({ key: x.key, count: x.count, where: [...x.where].slice(0, 12) })).sort((a, b) => a.key.localeCompare(b.key)),
  ])),
};
if (outFile) fs.writeFileSync(path.resolve(root, outFile), JSON.stringify(out, null, 2) + '\n');
console.log(JSON.stringify(out.summary, null, 2));
for (const [k, m] of Object.entries(missing)) {
  if (!m.size) continue;
  console.log(`\n[${k}] ${m.size}`);
  console.log([...m.values()].sort((a, b) => a.key.localeCompare(b.key)).map((x) => `${x.key}×${x.count}`).join(', '));
}
