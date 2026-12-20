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

/* ===================== R-22 v2 · 入口收口与发布包硬断言 ===================== */
{
  const mainSrc = read('src/main.js');
  const scenesSrc = read('src/scenes.js');
  const indexHtml = read('index.html');
  const scenesHtml = read('scenes.html');
  const pubSrc = read('scripts/publish.sh');
  const packNow = read('scripts/pack.mjs');

  check('标题页「后山秘境」入口指向 backhill.html',
    /transitionTo\('\.\/backhill\.html\?from=lingxu2d'/.test(mainSrc));
  check('舆图/秘境「后山秘境」入口指向 backhill.html',
    /label: '后山秘境', act: 'backhill'/.test(scenesSrc) &&
    /'\.\/backhill\.html\?from=lingxu2d'/.test(scenesSrc) &&
    /'\.\/backhill\.html\?from=lingxu2d'/.test(scenesSrc));
  const oldEntryLeaks = [];
  for (const [name, txt] of [['index.html', indexHtml], ['scenes.html', scenesHtml], ['src/main.js', mainSrc], ['src/scenes.js', scenesSrc]]) {
    if (/petal/i.test(txt)) oldEntryLeaks.push(`${name}: petal`);
    if (/yujian\.html/.test(txt)) oldEntryLeaks.push(`${name}: yujian.html`);
  }
  check('主流程页面/入口不再引用 petal 或 yujian.html',
    oldEntryLeaks.length === 0, oldEntryLeaks.length ? oldEntryLeaks.join(' | ') : '4 个文件均 0 处');
  check('shijing.html 五景不再是后山入口（仅图鉴 / ?raw=1 直达）',
    /href="\.\/shijing\.html\?raw=1"/.test(scenesSrc) &&
    !/transitionTo\('\.\/shijing\.html/.test(scenesSrc) &&
    !/shijing\.html\?from=/.test(scenesSrc + mainSrc));

  const swSrc = read('sw.js');
  const corePages = (/const CORE_PAGES = \[([\s\S]*?)\];/.exec(swSrc) || [null, ''])[1];
  const coreAssets = (/const CORE_ASSETS = \[([\s\S]*?)\];/.exec(swSrc) || [null, ''])[1];
  check('sw.js CORE_PAGES 含 backhill.html、清掉 yujian/petal 旧页',
    /'\.\/backhill\.html'/.test(corePages) && !/yujian/.test(corePages) && !/petal/i.test(corePages));
  check('sw.js CORE_ASSETS 含 backhill.js、清掉 yujian/petal 旧产物',
    /'\.\/backhill\.js'/.test(coreAssets) && !/yujian/.test(coreAssets) && !/petal/i.test(coreAssets));
  check('sw.js 未缓存旧页不再回落标题页冒充',
    /离线：该页面未随本版交付/.test(swSrc) && !/petal2d/.test(swSrc) && !/yujian\.html/.test(swSrc));

  check('publish.sh 强制 backhill.html/backhill.js 进发布包',
    /for f in backhill\.html backhill\.js/.test(pubSrc) &&
    /\[ ! -s "\$PORT\/\$f" \]/.test(pubSrc) &&
    /for f in backhill\.html backhill\.js shijing\.html shijing\.js/.test(pubSrc));
  check('publish.sh 硬断言禁止发布包含 petal2d/petal3d/petal*',
    /find "\$PORT" -maxdepth 1 -name 'petal\*'/.test(pubSrc) &&
    /发布树仍含已下线的风回原文件（petal2d \/ petal3d \/ petal\*）/.test(pubSrc));
  check('publish.sh 不再构建/拷贝 petal 与 yujian 页面',
    !/build-petal2d\.mjs/.test(pubSrc) && !/build-petal3d\.mjs/.test(pubSrc) &&
    !/build-yujian\.mjs/.test(pubSrc) && !/petal2d\.html/.test(pubSrc) && !/yujian\.html/.test(pubSrc));
  check('pack.mjs 必带 backhill.html/backhill.js 且无 petal 拷贝',
    /'backhill\.html', 'backhill\.js'/.test(packNow) &&
    /发布包不得包含 petal2d \/ petal3d \/ petal\*/.test(packNow) &&
    !/['"]petal\.(?:html|js)['"]/.test(packNow) &&
    !/['"]petal2d['"]/.test(packNow));

  const listAll = (rel) => {
    const abs = path.join(root, rel);
    if (!fs.existsSync(abs)) return [];
    const out = [];
    const rec = (d) => {
      for (const e of fs.readdirSync(d, { withFileTypes: true })) {
        const p = path.join(d, e.name);
        if (e.isDirectory()) rec(p);
        else out.push(path.relative(abs, p).split(path.sep).join('/'));
      }
    };
    rec(abs);
    return out;
  };
  const distPetal = listAll('dist').filter((f) => /(^|\/)petal/i.test(f));
  check('dist 构建包不得包含 petal2d/petal3d/petal*',
    distPetal.length === 0, distPetal.length ? `违规：${distPetal.slice(0, 12).join(', ')}` : '0 个');
  check('dist 包含 backhill.html 与 backhill.js（非空）',
    exists('dist/backhill.html') && fs.statSync(path.join(root, 'dist/backhill.html')).size > 0 &&
    exists('dist/backhill.js') && fs.statSync(path.join(root, 'dist/backhill.js')).size > 0,
    `html=${exists('dist/backhill.html') ? fs.statSync(path.join(root, 'dist/backhill.html')).size : 0} B / js=${exists('dist/backhill.js') ? fs.statSync(path.join(root, 'dist/backhill.js')).size : 0} B`);
  if (exists('dist-share')) {
    const sharePetal = listAll('dist-share').filter((f) => /(^|\/)petal/i.test(f));
    check('发布目录 dist-share 不得包含 petal2d/petal3d/petal*',
      sharePetal.length === 0, sharePetal.length ? `违规：${sharePetal.slice(0, 12).join(', ')}` : '0 个');
    check('发布目录 dist-share 包含 backhill.html 与 backhill.js',
      exists('dist-share/backhill.html') && exists('dist-share/backhill.js'));
  }
}

// W7-V1 版本一致性：package.json 是唯一真源 → legal-config 读取 → 构建入口内嵌；
// 对外随包的 THIRD_PARTY_LICENSES / app-version.json Web 口径必须同版本。
const EXPECTED_VERSION = '1.0.0-rc.2';
const pkgVersion = JSON.parse(read('package.json')).version;
check('package.json 版本 = 1.0.0-rc.2', pkgVersion === EXPECTED_VERSION, pkgVersion);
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

// W7-B8F 起标题页主视觉接 B1 keyart（public/assets/art/w7/）；
// W7-K1 包体瘦身只留 WebP（JPG 双份不进 dist），兼容旧 H-03 keyart-v3 路径（若页面仍引用也必须真实落盘）。
// 检查口径跟着当前页面走：引用必须存在，且每个被引用文件必须真实落盘（防 404）。
const keyartRefs = [...new Set(
  [...index.matchAll(/\.\/assets\/(?:art\/w7\/|scenes\/(?:resp\/)?)keyart-[a-z0-9-]+\.(?:webp|jpg)/gi)]
    .map((m) => m[0]),
)];
const keyartWebp = keyartRefs.filter((p) => /\.webp$/i.test(p)).length;
const keyartJpg = keyartRefs.filter((p) => /\.jpe?g$/i.test(p)).length;
check('dist 首页引用主视觉 keyart',
  keyartRefs.length > 0 && keyartWebp > 0,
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
// W7-B8F：标题页三帧已接 B1 keyart；旧 H-03 keyart-v3-a 仍被序章/破境演出引用，保留校验。
const KEYART_SOURCES = [
  'assets/art/w7/keyart-title-16x9.webp',
  'assets/art/w7/keyart-title-16x9.jpg',
  'assets/art/w7/keyart-title-9x16.webp',
  'assets/art/w7/keyart-title-9x16.jpg',
  'assets/art/w7/keyart-yujian-16x9.webp',
  'assets/art/w7/keyart-yujian-16x9.jpg',
  'assets/art/w7/keyart-yujian-9x16.webp',
  'assets/art/w7/keyart-yujian-9x16.jpg',
  'assets/art/w7/keyart-backhill-16x9.webp',
  'assets/art/w7/keyart-backhill-16x9.jpg',
  'assets/art/w7/keyart-backhill-9x16.webp',
  'assets/art/w7/keyart-backhill-9x16.jpg',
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
/* W7-K1：结局 CG 统一转 WebP（8 张，内容/分辨率不变） */
const ENDINGS_EXPECTED = [
  'ending-ascend-v1.webp',
  'ending-ascend-v1-portrait.webp',
  'ending-passing-v1.webp',
  'ending-passing-v1-portrait.webp',
  'ending-fall-v1.webp',
  'ending-fall-v1-portrait.webp',
  'ending-retire-v1.webp',
  'ending-retire-v1-portrait.webp',
];
const endingsDir = 'dist/assets/endings';
const endingsFiles = exists(endingsDir)
  ? fs.readdirSync(path.join(root, endingsDir)).filter((f) => fs.statSync(path.join(root, endingsDir, f)).isFile()).sort()
  : [];
/* W7 起 webp 与 jpg 源图并存（8 webp + 8 jpg），缺 webp 才算缺，多出的 jpg 视为源图 */
const ENDINGS_ALLOWED = [...ENDINGS_EXPECTED, ...ENDINGS_EXPECTED.map((f) => f.replace(/\.webp$/, '.jpg'))];
const endingsMissing = ENDINGS_EXPECTED.filter((f) => !endingsFiles.includes(f));
const endingsExtra = endingsFiles.filter((f) => !ENDINGS_ALLOWED.includes(f));
check('dist/assets/endings 结局 CG 齐全（8 webp + jpg 源图）',
  endingsMissing.length === 0 && endingsExtra.length === 0,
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
  check('发布目录 endings 覆盖 dist 全部结局 CG（至少 8 个文件）',
    endingsFiles.length >= 8 && missingShare.length === 0,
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

// 玩法逻辑在 scenes.js（W7-K1 起共享代码在 dist/chunks/*.js），灵根金光层等样式在 scenes.html，合并检查。
const chunkDir = path.join(root, 'dist/chunks');
const chunkText = exists('dist/chunks')
  ? fs.readdirSync(chunkDir).filter((f) => /\.js$/.test(f))
    .map((f) => { try { return fs.readFileSync(path.join(chunkDir, f), 'utf8'); } catch { return ''; } }).join('\n')
  : '';
const scenes = `${exists('dist/scenes.js') ? read('dist/scenes.js') : ''}\n${chunkText}\n${exists('dist/scenes.html') ? read('dist/scenes.html') : ''}`;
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

/* ===================== W7-G2 · 门禁升级（R-18-08） ===================== */
// 逐项断言：首卡 ≤30s、分享卡、预告片/封面/图库 30 张、BGM 授权登记、
// 40/300 世节奏、12 结局、D1/D3/D5 测试、1920 截图 ≥10、metrics:gate 口径。
const jread = (p, fallback = null) => { try { return JSON.parse(fs.readFileSync(path.join(root, p), 'utf8')); } catch { return fallback; } };
const imgDims = (abs) => {
  let buf;
  try { buf = fs.readFileSync(abs); } catch { return null; }
  if (buf.length < 24) return null;
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  }
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) { i += 1; continue; }
      const m = buf[i + 1];
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
        return { w: buf.readUInt16BE(i + 7), h: buf.readUInt16BE(i + 5) };
      }
      const len = buf.readUInt16BE(i + 2);
      if (len < 2) break;
      i += 2 + len;
    }
  }
  return null;
};
const walkFiles = (rel) => {
  const abs = path.join(root, rel);
  if (!fs.existsSync(abs)) return [];
  const out = [];
  const rec = (dir) => {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, ent.name);
      if (ent.isDirectory()) rec(p);
      else if (ent.isFile()) out.push(path.relative(root, p).split(path.sep).join('/'));
    }
  };
  rec(abs);
  return out;
};

// 1) 首卡 ≤30s（W7-A2）
check('首卡 ≤30s 测试脚本存在', exists('scripts/test-first-card.mjs'));
const firstCardResult = jread('docs/review/w7/A2/first-card-result.json') || jread('deliver/W7-A2/evidence/first-card-result.json');
const fcChecks = (firstCardResult?.results || []).filter((r) => /首卡 ≤30s/.test(r.name || ''));
const fcSecs = fcChecks.map((r) => ({ name: r.name, ok: !!r.ok, sec: Number((/([0-9.]+)\s*s/.exec(r.detail || '') || [])[1]) }));
const firstCardOk = !!firstCardResult && firstCardResult.fail === 0 && fcSecs.length >= 2 &&
  fcSecs.every((x) => x.ok && Number.isFinite(x.sec) && x.sec <= 30);
check('首卡 ≤30s 验收结果（1440/390 两视口）', firstCardOk,
  firstCardResult ? `PASS ${firstCardResult.pass} / FAIL ${firstCardResult.fail} · ${fcSecs.map((x) => `${x.name}=${Number.isFinite(x.sec) ? x.sec : '?'}s`).join(' / ')}` : '缺 first-card-result.json');

// 2) 分享卡生成（W7-F4）
const shareCards = exists('docs/review/w7/F4/cards')
  ? fs.readdirSync(path.join(root, 'docs/review/w7/F4/cards')).filter((f) => /\.png$/i.test(f))
  : [];
const shareDims = shareCards.map((f) => imgDims(path.join(root, 'docs/review/w7/F4/cards', f))).filter(Boolean);
const shareHas1350 = shareDims.some((d) => d.w === 1080 && d.h === 1350);
check('分享卡生成（模块 + 3 版式/3 样本/3 尺寸 PNG）',
  exists('src/share-card.js') && exists('src/share-card-model.js') && shareCards.length >= 27 && shareHas1350,
  `modules=${exists('src/share-card.js') && exists('src/share-card-model.js')} · cards=${shareCards.length} · 1080x1350=${shareHas1350}`);

// 3) 预告片 / 封面 / 图库 30 张（W7-F1 / F2 / B8）
const mediaDirs = ['deliver/W7-F1', 'docs/packaging/trailer'];
const findMedia = (name) => mediaDirs.map((d) => `${d}/${name}`).find((rel) => exists(rel)) || null;
const trailerH = findMedia('lingxu-trailer-60s-1920x1080.mp4');
const trailerV = findMedia('lingxu-trailer-60s-1080x1920.mp4');
const trailerMaxB = 40 * 1024 * 1024;
const trailerSizesOk = !!trailerH && !!trailerV &&
  fs.statSync(path.join(root, trailerH)).size <= trailerMaxB && fs.statSync(path.join(root, trailerV)).size <= trailerMaxB;
check('60s 预告片成片（横 1920×1080 + 竖 1080×1920，各 ≤40MB）', trailerSizesOk,
  trailerSizesOk ? `${trailerH} + ${trailerV}` : `缺 ${!trailerH ? '横版' : ''}${!trailerV ? (trailerH ? '' : ' / ') + '竖版' : ''}（W7-F1）`);

const coverH = findMedia('cover-1920x1080.jpg');
const coverV = findMedia('cover-1080x1920.jpg');
check('预告片封面（横 1920×1080 + 竖 1080×1920）', !!coverH && !!coverV,
  coverH && coverV ? `${coverH} + ${coverV}` : `缺封面（W7-F1）`);

const galleryImgs = walkFiles('docs/packaging/W7-gallery').filter((f) => /\.(jpe?g|png)$/i.test(f));
const galleryDims = galleryImgs.map((f) => ({ f, ...imgDims(path.join(root, f)) })).filter((x) => x.w);
const galleryPortrait = galleryDims.filter((x) => x.h > x.w).length;
check('对外图库 ≥30 张（含 ≥3 张竖图）', galleryImgs.length >= 30 && galleryPortrait >= 3,
  `jpg/png=${galleryImgs.length}（竖图 ${galleryPortrait}）· 目标 ≥30 张（W7-B8 30 张，当前 W7-gallery 仅 B1 主视觉）`);

// 4) BGM 授权登记（W7-C1/C2）
const ledger = jread('docs/packaging/L-02-rights-ledger.json');
const bgmEntries = (ledger?.assets || []).filter((a) => a.status === 'in_package' && /\/voice\/bgm\/[^/]+\.(ogg|mp3)$/i.test(a.path || ''));
const bgmClear = bgmEntries.filter((a) => a.clearance === 'CLEAR');
const bgmNames = bgmClear.map((a) => path.basename(a.path || ''));
const bgmExpect = ['theme-title-01.ogg', 'bgm-gate-01.ogg', 'bgm-main-01.ogg', 'bgm-backhill-01.ogg', 'bgm-tribulation-01.ogg'];
const bgmMissing = bgmExpect.filter((n) => !bgmNames.includes(n));
check('BGM 授权登记（主题曲 1 + 场景 BGM 4 全 CLEAR）',
  exists('src/bgm.js') && bgmEntries.length >= 5 && bgmClear.length === bgmEntries.length && bgmMissing.length === 0,
  `ledger=${bgmEntries.length} / CLEAR=${bgmClear.length}${bgmMissing.length ? ` · 缺 ${bgmMissing.join(', ')}` : ''} · src/bgm.js=${exists('src/bgm.js')}`);

// 5) 40 / 300 世节奏证据（G2 / sim-pace）
const pace40Json = jread('docs/review/w7/G2/evidence/sim-pace-40.json');
const pace300Json = jread('docs/review/w7/G2/evidence/sim-pace-300.json');
const paceEvOk = !!pace40Json && !!pace300Json &&
  pace40Json.summary?.runs === 40 && pace300Json.summary?.runs === 300 &&
  pace40Json.summary?.blankYears === 0 && pace300Json.summary?.blankYears === 0 &&
  (pace40Json.summary?.dedup?.repeatRatePct ?? 99) <= 2 && (pace300Json.summary?.dedup?.repeatRatePct ?? 99) <= 2;
check('40/300 世节奏证据（空档年 0、重复 ≤2%、含 40/300 两档）',
  exists('scripts/sim-pace.mjs') && paceEvOk,
  pace40Json && pace300Json
    ? `40世中位 ${pace40Json.summary.cards.median} 卡/重复 ${pace40Json.summary.dedup.repeatRatePct}% · 300世中位 ${pace300Json.summary.cards.median} 卡/重复 ${pace300Json.summary.dedup.repeatRatePct}%`
    : '缺 docs/review/w7/G2/evidence/sim-pace-40.json / -300.json');

// 6) 12 结局（W7-E2 / R-18-08：1.0 正式版必须 12/12）
const metricsGateEv = jread('docs/review/w7/G2/evidence/metrics-gate.json');
const end280 = metricsGateEv?.endings?.r1802?.multi_seed_280;
const testEndingsSrc = exists('scripts/test-endings.mjs') ? read('scripts/test-endings.mjs') : '';
check('12 结局（test-endings + 280 世 7 seed 12/12）',
  exists('scripts/test-endings.mjs') && exists('scripts/sim-endings.mjs') &&
    /E12 出/.test(testEndingsSrc) && end280?.kinds === 12,
  end280 ? `280 世 ${end280.kinds}/${end280.kinds_expected}${end280.missing?.length ? ` · 缺 ${end280.missing.join(', ')}（W7-E2）` : ''}` : '缺 metrics-gate.json（先跑 metrics:gate 并留证据）');

// 7) D1 / D3 / D5 测试脚本（W7-D1/D3/D5）
check('D1 试炼斗法 2.0 测试（test-duel）', exists('scripts/test-duel.mjs') && exists('src/duel_v2.js'), exists('scripts/test-duel.mjs') ? 'scripts/test-duel.mjs + src/duel_v2.js' : '缺 test-duel.mjs');
check('D3 丹道/制符手感测试（test-alchemy-feel + test-alchemy）',
  exists('scripts/test-alchemy-feel.mjs') && exists('scripts/test-alchemy.mjs'),
  `feel=${exists('scripts/test-alchemy-feel.mjs')} · alchemy=${exists('scripts/test-alchemy.mjs')}`);
check('D5 破境试炼演出测试（test-breaking-cine + test-breaking）',
  exists('scripts/test-breaking-cine.mjs') && exists('scripts/test-breaking.mjs'),
  `cine=${exists('scripts/test-breaking-cine.mjs')} · breaking=${exists('scripts/test-breaking.mjs')}`);

// 8) 1920 截图数 ≥10（按真实像素统计；排除 contact-sheet / keyart / watermark 检查图）
const shotRoots = ['docs/review/w7', 'docs/packaging/W7-gallery', 'docs/store'];
const shotFiles = shotRoots.flatMap((d) => walkFiles(d))
  .filter((f) => /\.(png|jpe?g)$/i.test(f))
  .filter((f) => !/^(contact[-_]sheet|keyart-|corners-watermark)/i.test(path.basename(f)));
const shot1920 = shotFiles.filter((f) => {
  const d = imgDims(path.join(root, f));
  return d && d.w === 1920 && d.h === 1080;
});
check('1920×1080 截图数 ≥10', shot1920.length >= 10,
  `${shot1920.length} 张（实际 1920×1080，不含 contact-sheet/keyart/watermark）· 目标 ≥10`);

// 9) metrics:gate 按 R-18-08
const metricsSrc = exists('scripts/metrics-content.mjs') ? read('scripts/metrics-content.mjs') : '';
check('metrics:gate 按 R-18-08（322,508 字 / 实读门槛 / R-18-08 标注）',
  /R-18-08/.test(metricsSrc) && /322508/.test(metricsSrc) && /visible_pure_minutes/.test(metricsSrc) && /visible_incl_decision_minutes/.test(metricsSrc),
  'scripts/metrics-content.mjs 含 R-18-08 / 322508 / 实读门槛');

console.log(`\n${bad ? `${bad} 项失败` : '全部通过'}`);
process.exit(bad ? 1 : 0);
