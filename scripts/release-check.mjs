/** 发布前本地一致性检查：只检查，不发布，不联网。 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(root, p));
let bad = 0;
const check = (name, ok, note = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${note ? ` · ${note}` : ''}`);
  if (!ok) bad += 1;
};

// 云游（3D 御剑外景）：独立页面与打包产物存在性
check('yujian.html 存在', exists('yujian.html'));
check('yujian.js 存在', exists('yujian.js'), exists('yujian.js') ? `${(fs.statSync(path.join(root, 'yujian.js')).size / 1024).toFixed(0)} KB` : '先跑 node scripts/build-yujian.mjs');

// clone 里没有 dist：不要在这里抛 ENOENT 的栈，直接把「缺构建产物」报成 FAIL。
if (!exists('dist/index.html')) {
  console.log('FAIL dist 首页缺失 · 先跑构建（vite build），本检查只读 dist');
  console.log('\n1 项失败');
  process.exit(1);
}
const index = read('dist/index.html');
const js = index.match(/assets\/(index-[A-Za-z0-9_-]+\.js)/);
const css = index.match(/assets\/(index-[A-Za-z0-9_-]+\.css)/);
const lite = index.match(/assets\/(gate-lite-[A-Za-z0-9_-]+\.webp)/);
check('dist 首页使用 hash JS', !!js, js ? js[1] : '未找到');
check('dist 首页使用 hash CSS', !!css, css ? css[1] : '未找到');
check('dist 首页引用轻量动态背景', !!lite, lite ? lite[1] : '未找到');
if (js) check('hash JS 文件存在', exists(`dist/assets/${js[1]}`));
if (css) check('hash CSS 文件存在', exists(`dist/assets/${css[1]}`));
if (lite) check('hash WebP 文件存在', exists(`dist/assets/${lite[1]}`));

// W7-V1 版本一致性：package.json 是唯一真源 → legal-config 读取 → 构建入口内嵌；
// 对外随包的 THIRD_PARTY_LICENSES / app-version.json Web 口径必须同版本。
const EXPECTED_VERSION = '1.0.0-rc.1';
const pkgVersion = JSON.parse(read('package.json')).version;
check('package.json 版本 = 1.0.0-rc.1', pkgVersion === EXPECTED_VERSION, pkgVersion);
const legalSrc = read('src/legal-config.js');
check('legal-config 版本读取 package.json',
  /from\s+['"]\.\.\/package\.json['"]/.test(legalSrc) && /version:\s*`v\$\{pkg\.version\}`/.test(legalSrc));
const licenseHead = read('THIRD_PARTY_LICENSES.txt').split('\n').slice(0, 4).join('\n');
check('THIRD_PARTY_LICENSES 版本与 package.json 一致', licenseHead.includes(`版本：${pkgVersion}`),
  licenseHead.split('\n')[2] || '未找到版本行');
const appVersion = JSON.parse(read('app-version.json'));
check('app-version.json Web 口径与 package.json 一致',
  appVersion.webVersion === pkgVersion && Number.isInteger(appVersion.version),
  `webVersion=${appVersion.webVersion} / Android 旧包序号=${appVersion.version}`);
if (js && exists(`dist/assets/${js[1]}`)) {
  const entry = read(`dist/assets/${js[1]}`);
  check('构建入口内嵌当前版本', entry.includes(`"${pkgVersion}"`), js[1]);
  check('构建入口无旧版本 0.4.0 残留', !entry.includes('"0.4.0"'));
}
if (exists('dist/scenes.js')) {
  const scenesJs = read('dist/scenes.js');
  check('主游戏 scenes.js 内嵌当前版本', scenesJs.includes(pkgVersion));
  check('主游戏 scenes.js 无旧版本 0.4.0 残留', !scenesJs.includes('0.4.0'));
}

// 轻量动态背景源文件：必须存在且是真 WebP（防 publish.sh 的 cp 中止、防首页第二层破图）。
const pubLite = path.join(root, 'public/assets/scenes/gate-lite.webp');
const pubBuf = fs.existsSync(pubLite) ? fs.readFileSync(pubLite) : null;
const pubSize = pubBuf ? pubBuf.length : 0;
const pubIsWebp = !!pubBuf && pubBuf.length > 12 &&
  pubBuf.toString('ascii', 0, 4) === 'RIFF' && pubBuf.toString('ascii', 8, 12) === 'WEBP';
check('public gate-lite 存在且为 WebP', pubIsWebp, pubSize ? `${pubSize} B` : '缺失');
const publish = read('scripts/publish.sh');
const shareSyncLine = 'cp -f "$ROOT/public/assets/scenes/gate-lite.webp" "$ROOT/dist-share/assets/scenes/gate-lite.webp"';
check('publish.sh 显式覆盖同步 gate-lite', publish.includes(shareSyncLine));
// dist-share 是 publish.sh 阶段的目录，build:all / 干净 clone 里本来就没有；
// 若尚未生成，只校验源文件有效（发布阶段会由上面的 cp -f 覆盖同步）；
// 若已存在，仍逐字节比对，防止残留旧的 388KB 版被一起推上线。
const shareLite = path.join(root, 'dist-share/assets/scenes/gate-lite.webp');
if (fs.existsSync(shareLite)) {
  const shareBuf = fs.readFileSync(shareLite);
  check('发布目录 gate-lite 与 public 同步', !!pubBuf && pubBuf.equals(shareBuf),
    `${pubSize} / ${shareBuf.length}`);
} else {
  check('发布目录 gate-lite 与 public 同步', pubIsWebp, 'dist-share 未生成（发布阶段显式覆盖同步）');
}

// H-03W 起首页主视觉改为 keyart-v3-a（WebP + JPG 兜底，响应式多档）。
// 检查口径跟着当前页面走：引用必须存在，且每个被引用文件必须真实落盘（防 404）。
const keyartRefs = [...new Set(
  [...index.matchAll(/\.\/assets\/scenes\/(?:resp\/)?keyart-v3-[a-z0-9-]+\.(?:webp|jpg)/gi)]
    .map((m) => m[0]),
)];
const keyartWebp = keyartRefs.filter((p) => /\.webp$/i.test(p)).length;
const keyartJpg = keyartRefs.filter((p) => /\.jpe?g$/i.test(p)).length;
check('dist 首页引用主视觉 keyart',
  keyartRefs.length > 0 && keyartWebp > 0 && keyartJpg > 0,
  keyartRefs.length ? `${keyartRefs.length} 项（WebP ${keyartWebp} / JPG ${keyartJpg}）` : '未找到');

const imageOk = (p) => {
  if (!exists(p)) return false;
  const buf = fs.readFileSync(path.join(root, p));
  if (buf.length < 12) return false;
  if (/\.webp$/i.test(p)) return buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP';
  if (/\.jpe?g$/i.test(p)) return buf[0] === 0xff && buf[1] === 0xd8;
  return true;
};
const missingKeyart = keyartRefs.filter((ref) => !imageOk('dist/' + ref.replace(/^\.\//, '')));
check('首页主视觉文件存在（防 404）',
  keyartRefs.length > 0 && missingKeyart.length === 0,
  keyartRefs.length ? (missingKeyart.length ? `缺失/坏图：${missingKeyart.join(', ')}` : `${keyartRefs.length} 项均在 dist 落盘`) : '无引用');

// 标题主视觉源文件（publish.sh 显式覆盖 + 发布目录同步校验共用）
const KEYART_SOURCES = [
  'assets/scenes/resp/keyart-v3-a-960.webp',
  'assets/scenes/resp/keyart-v3-a-1600.webp',
  'assets/scenes/resp/keyart-v3-a-960.jpg',
  'assets/scenes/resp/keyart-v3-a-1600.jpg',
  'assets/scenes/keyart-v3-a.jpg',
];
const badKeyartSrc = KEYART_SOURCES.filter((rel) => !imageOk('public/' + rel));
check('public 主视觉源文件完整且为有效图片',
  badKeyartSrc.length === 0,
  badKeyartSrc.length ? `缺失/坏图：${badKeyartSrc.join(', ')}` : `${KEYART_SOURCES.length} 项`);

const hashLike = (f) => /^(index-[A-Za-z0-9_-]+\.(?:js|css)|gate-v2-[A-Za-z0-9_-]+\.jpg|gate-lite-[A-Za-z0-9_-]+\.webp)$/.test(f);
const referencedAssets = new Set([...index.matchAll(/(?:src|href)="\.\/assets\/([^"]+)"/g)].map((m) => m[1]));
const stale = (exists('dist/assets') ? fs.readdirSync(path.join(root, 'dist/assets')) : [])
  .filter((f) => hashLike(f) && !referencedAssets.has(f));
check('dist 无历史 hash 产物', stale.length === 0, stale.join(', '));

check('publish.sh 复制 dist 首页', publish.includes('cp -f "$ROOT/dist/index.html" "$PORT/index.html"'));
check('publish.sh 不同步 dist-share 首页', !publish.includes('cp -f "$ROOT/dist-share/index.html" "$PORT/index.html"'));
check('publish.sh 按 index 引用同步资源', publish.includes('grep -oE') && publish.includes('dist/index.html'));
check('publish.sh 不拷贝历史 hash 通配',
  !publish.includes('cp -f "$ROOT/dist/assets/index-"*.js'));

// 标题主视觉同步：publish.sh 必须对每个主视觉文件显式覆盖（「只补缺失」不会覆盖旧同名文件），
// dist-share 已生成时还必须逐字节一致，源改了发布产物没跟 → FAIL。
const missingPublishCp = KEYART_SOURCES.filter((rel) =>
  !publish.includes(`cp -f "$ROOT/public/${rel}" "$ROOT/dist-share/${rel}"`));
check('publish.sh 显式覆盖同步 keyart',
  missingPublishCp.length === 0,
  missingPublishCp.length ? `未显式覆盖：${missingPublishCp.join(', ')}` : `${KEYART_SOURCES.length} 项`);

if (exists('dist-share')) {
  const staleKeyart = [];
  for (const rel of KEYART_SOURCES) {
    const src = path.join(root, 'public', rel);
    const dst = path.join(root, 'dist-share', rel);
    if (!fs.existsSync(dst) || !fs.readFileSync(dst).equals(fs.readFileSync(src))) {
      staleKeyart.push(`${rel}（${fs.existsSync(dst) ? `${fs.statSync(dst).size} / ${fs.statSync(src).size} B` : '缺失'}）`);
    }
  }
  check('发布目录 keyart 与 public 同步', staleKeyart.length === 0,
    staleKeyart.length ? `不一致：${staleKeyart.join(', ')}` : `${KEYART_SOURCES.length} 项逐字节一致`);
} else {
  check('发布目录 keyart 与 public 同步', badKeyartSrc.length === 0,
    'dist-share 未生成（发布阶段显式覆盖同步）');
}

// W6-18 / P0-3：结局 CG 白名单（W6-17 终审：publish.sh 第 5 步发布树白名单漏 endings，
// dist 存在的 assets/endings/* 必须被拷贝，8 个文件）。
const ENDINGS_EXPECTED = [
  'ending-ascend-v1.jpg',
  'ending-ascend-v1-portrait.jpg',
  'ending-passing-v1.jpg',
  'ending-passing-v1-portrait.jpg',
  'ending-fall-v1.jpg',
  'ending-fall-v1-portrait.jpg',
  'ending-retire-v1.jpg',
  'ending-retire-v1-portrait.jpg',
];
const endingsDir = 'dist/assets/endings';
const endingsFiles = exists(endingsDir)
  ? fs.readdirSync(path.join(root, endingsDir)).filter((f) => fs.statSync(path.join(root, endingsDir, f)).isFile()).sort()
  : [];
const endingsMissing = ENDINGS_EXPECTED.filter((f) => !endingsFiles.includes(f));
const endingsExtra = endingsFiles.filter((f) => !ENDINGS_EXPECTED.includes(f));
check('dist/assets/endings 结局 CG 齐全（8 个文件）',
  endingsFiles.length === 8 && endingsMissing.length === 0 && endingsExtra.length === 0,
  endingsFiles.length
    ? `${endingsFiles.length} 个${endingsMissing.length ? `，缺：${endingsMissing.join(', ')}` : ''}${endingsExtra.length ? `，多：${endingsExtra.join(', ')}` : ''}`
    : 'dist/assets/endings 缺失');

const shareLoop = publish.match(/for d in ([^;]+); do\s*\n\s*src="public\/assets\/\$d"/);
const portLoop = publish.match(/mkdir -p "\$PORT\/assets"\s*\n(?:# [^\n]*\n)*for d in ([^;]+); do/);
const loopHas = (m, d) => !!m && m[1].split(/\s+/).includes(d);
check('publish.sh dist-share 白名单含 endings', loopHas(shareLoop, 'endings'));
check('publish.sh 第 5 步发布树白名单含 endings（dist 的 8 张结局 CG 必须被拷贝）',
  loopHas(portLoop, 'endings'));
if (exists('dist-share/assets/endings')) {
  const shareEndings = fs.readdirSync(path.join(root, 'dist-share/assets/endings'));
  const missingShare = endingsFiles.filter((f) => !shareEndings.includes(f));
  check('发布目录 endings 覆盖 dist 全部结局 CG（8 个文件）',
    endingsFiles.length === 8 && missingShare.length === 0,
    missingShare.length ? `缺少：${missingShare.join(', ')}` : `${shareEndings.length} 个`);
}
const packSrc = read('scripts/pack.mjs');
const packDirs = packSrc.match(/for \(const d of \[([^\]]+)\]\) \{\s*\n\s*copyDir\(`assets\/\$\{d\}`\)/);
check('pack.mjs 打包目录包含 endings', !!packDirs && /'endings'/.test(packDirs[1]));

// W6-21 / P0-2：pack.mjs 与 publish.sh 的禁止音频清单必须一致（11 个路径）
const publishForbiddenMatch = publish.match(/^FORBIDDEN_AUDIO="([^"]+)"/m);
const publishForbidden = publishForbiddenMatch
  ? publishForbiddenMatch[1].trim().split(/\s+/).sort()
  : [];
const packForbiddenMatch = packSrc.match(/const FORBIDDEN_AUDIO = \[([\s\S]*?)\];/);
const packForbidden = packForbiddenMatch
  ? [...packForbiddenMatch[1].matchAll(/['"]([^'"]+)['"]/g)].map((m) => m[1]).sort()
  : [];
const forbiddenDiff = [...new Set([...publishForbidden, ...packForbidden])]
  .filter((f) => !publishForbidden.includes(f) || !packForbidden.includes(f));
check('pack.mjs 与 publish.sh 禁止音频清单一致（11 个）',
  publishForbidden.length === 11 && packForbidden.length === 11 && forbiddenDiff.length === 0,
  publishForbidden.length === 11 && packForbidden.length === 11 && forbiddenDiff.length === 0
    ? '11 个路径一致'
    : `publish.sh=${publishForbidden.length} / pack.mjs=${packForbidden.length}${forbiddenDiff.length ? `，差异：${forbiddenDiff.join(', ')}` : ''}`);

// 玩法逻辑在 scenes.js，灵根金光层等样式在 scenes.html，两处合并检查。
const scenes = `${exists('dist/scenes.js') ? read('dist/scenes.js') : ''}\n${exists('dist/scenes.html') ? read('dist/scenes.html') : ''}`;
for (const [name, needle] of [
  ['命簿总览', '这一世的账'],
  ['命簿记忆点', 'memoryDebtHtml'],
  ['命簿多账显示', 'memory-debts'],
  ['裴七欠一夜因果链', 'lg_night_open'],
  ['灵根金光层', 'goldCgOut'],
  ['拔剑字卡', 'playSwordReveal'],
  ['剑狱回山字卡', 'playDungeonReturn'],
  ['精通礼字卡', 'playCraftMasteryReveal'],
  ['系统卡四年保底', 'systemAt'],
  ['因果账可操作', 'ledgerAct'],
  ['账本问心', 'ledgerMood'],
  ['因果操作按钮', 'data-lg-act'],
]) check(`构建含 ${name}`, scenes.includes(needle));

console.log(`\n${bad ? `${bad} 项失败` : '全部通过'}`);
process.exit(bad ? 1 : 0);
