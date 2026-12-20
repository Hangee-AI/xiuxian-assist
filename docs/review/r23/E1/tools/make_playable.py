#!/usr/bin/env python3
"""R-23 E1 真人试玩包构建脚本。

前提：在仓库根目录（基线 origin/deliver/W8-INT2 @ fb2852f）已执行：
    ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm ci
    npm run build:all
产出：docs/review/r23/E1/lingxu-rc3-candidate-fb2852f-playtest.zip

做四件事（只在 /tmp 的 stage 目录改，不改 src/、index.html、scenes.html、vite.config.js）：
1. 按 scripts/publish.sh 的发布资源白名单从 dist/ 组包；剔除 R-21 已下线的 W7 ogg/sfx；
2. file:// 兼容：入口打成 IIFE 经典脚本；HTML 去掉 type=module/crossorigin；
   注入轻量 file:// shim（禁用无意义的本地 fetch 探针；内联 pano 贴图绕开 WebGL file CORS）；
3. 体积裁剪：npc/beasts PNG→WebP（改写引用）、dungeon 同名 WebP 已存在的 PNG/JPG 去重；
4. 写启动说明并打 zip（UTF-8 文件名、正斜杠路径）。

用法：python3 docs/review/r23/E1/tools/make_playable.py [--stage DIR] [--zip FILE]
"""
import argparse, base64, hashlib, os, re, shutil, subprocess, sys, zipfile
from pathlib import Path
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
HERE = Path(__file__).resolve().parent
REPO = Path(__file__).resolve().parents[5]
DIST = REPO / 'dist'
COMMIT = 'fb2852fbedc8c7a0f6f6525c2be71b679984fa83'

def copy_tree(src, dst, skip_rel=None, skip_suffix=()):
    skip_rel = skip_rel or set()
    for p in src.rglob('*'):
        if p.is_dir():
            continue
        rel = p.relative_to(src).as_posix()
        if any(rel == s or rel.startswith(s + '/') for s in skip_rel):
            continue
        if any(rel.endswith(s) for s in skip_suffix):
            continue
        out = dst / rel
        out.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(p, out)

SHIM = '''<script>
/* R23-E1 offline pack: file:// fetch is blocked by Chromium CORS; fail fast on local fetch
   so optional capability probes / audio fallbacks degrade cleanly with no console noise.
   http(s) fetch is left untouched so any accidental external request stays visible in audits. */
(function () {
  if (location.protocol !== 'file:') return;
  var orig = window.fetch;
  if (!orig) return;
  window.fetch = function (input, init) {
    var u = typeof input === 'string' ? input : (input && input.url) || String(input);
    if (/^https?:/i.test(u)) return orig.apply(this, arguments);
    return Promise.reject(new TypeError('offline-pack:file-fetch'));
  };
  try {
    var d = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'crossOrigin');
    if (d && d.set) Object.defineProperty(HTMLImageElement.prototype, 'crossOrigin', {
      get: function () { return d.get ? d.get.call(this) : null; },
      set: function () { /* file://: never switch local images into CORS mode */ },
      configurable: true
    });
  } catch (e) {}
})();
</script>
'''

PANO_SHIM_TMPL = '''<script>
/* R23-E1 offline pack: WebGL refuses file:// images as cross-origin; swap gate-sphere.jpg
   for an inline data URL so the 3D gate panorama renders without a local server. */
(function () {
  if (location.protocol !== 'file:') return;
  try {
    var DATA = 'data:image/jpeg;base64,%s';
    var d = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
    if (d && d.set) Object.defineProperty(HTMLImageElement.prototype, 'src', {
      get: function () { return d.get ? d.get.call(this) : ''; },
      set: function (v) {
        var s = String(v);
        if (s.indexOf('/assets/pano/gate-sphere.jpg') !== -1) v = DATA;
        d.set.call(this, v);
      },
      configurable: true
    });
  } catch (e) {}
})();
</script>
'''

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--stage', default='/tmp/r23e1/stage/lingxu-rc3-candidate-fb2852f')
    ap.add_argument('--zip', default=str(REPO / 'docs/review/r23/E1/lingxu-rc3-candidate-fb2852f-playtest.zip'))
    args = ap.parse_args()
    stage = Path(args.stage)
    zip_path = Path(args.zip)
    if not DIST.is_dir() or not (DIST / 'index.html').exists():
        raise SystemExit(f'缺少 dist/（先在 fb2852f 树上执行 npm ci + npm run build:all）：{DIST}')
    if stage.exists():
        shutil.rmtree(stage)
    stage.mkdir(parents=True)
    adir = stage / 'assets'
    adir.mkdir()

    # 1. 资源：对齐 publish.sh 白名单，剔除已下线音频与 dungeon 的 _old/mp4
    for d in ['npc', 'beasts', 'pano', 'scenes', 'cg', 'art', 'video', 'voice', 'fonts', 'hero', 'endings', 'dungeon']:
        src = DIST / 'assets' / d
        if not src.exists():
            print('WARN missing', src)
            continue
        if d == 'voice':
            skip = {'bgm/theme-title-01.ogg', 'bgm/bgm-gate-01.ogg', 'bgm/bgm-main-01.ogg',
                    'bgm/bgm-backhill-01.ogg', 'bgm/bgm-tribulation-01.ogg'}
            copy_tree(src, adir / d, skip_rel=skip, skip_suffix=('.ogg',))
        elif d == 'dungeon':
            copy_tree(src, adir / d, skip_rel={'cg/_old', '_old'}, skip_suffix=('.mp4',))
        else:
            copy_tree(src, adir / d)
    for name in ['gate-lite-CvrmtZB1.webp']:
        f = DIST / 'assets' / name
        if f.exists():
            shutil.copy2(f, adir / name)
    css_files = sorted((DIST / 'assets').glob('index-*.css'))
    if not css_files:
        raise SystemExit('缺少 Vite 构建的 index-*.css')
    shutil.copy2(css_files[-1], adir / 'app.css')
    for pat in ['pano/abyss-*', 'cg/PROMPTS.txt']:
        for f in adir.glob(pat):
            if f.is_file():
                f.unlink()

    # 2. 体积：npc/beasts PNG -> WebP，并改写 JS/HTML 引用；dungeon 同名 WebP 去重
    png_targets = [p for d in ['npc', 'beasts'] for p in (adir / d).glob('*.png')]
    renames = {}
    for p in png_targets:
        im = Image.open(p)
        has_alpha = im.mode in ('RGBA', 'LA', 'P') or 'transparency' in im.info
        if has_alpha:
            im = im.convert('RGBA')
            im.save(p.with_suffix('.webp'), format='WEBP', quality=84, method=4, alpha_quality=100)
        else:
            im = im.convert('RGB')
            im.save(p.with_suffix('.webp'), format='WEBP', quality=84, method=4)
        renames[p.name] = p.with_suffix('.webp').name
        p.unlink()
    print(f'  converted {len(renames)} PNG -> WebP')
    dup_removed = 0
    for p in list((adir / 'dungeon').rglob('*')):
        if p.is_file() and p.suffix.lower() in ('.png', '.jpg', '.jpeg') and p.with_suffix('.webp').exists():
            p.unlink()
            dup_removed += 1
    print(f'  pruned {dup_removed} dungeon fallback duplicates')

    # 3. HTML 页面 + 支持文件
    pages = {
        'index.html': 'assets/app.js', 'panorama.html': 'pano.js', 'scenes.html': 'scenes.js',
        'shijing.html': 'shijing.js', 'yujian.html': 'yujian.js', 'petal2d.html': 'petal2d.js',
        'dungeon.html': None,
    }
    for page in pages:
        shutil.copy2(DIST / page, stage / page)
    for f in ['scenes-mobile-fix.css', 'pfx-lite.js', 'sfx.js']:
        src = DIST / f
        if src.exists():
            shutil.copy2(src, stage / f)

    # 4. file:// 改造：去掉 module/crossorigin，注入 shim，替换入口脚本
    for page, entry in pages.items():
        p = stage / page
        html = p.read_text(encoding='utf-8')
        html = html.replace(' crossorigin', '')
        if page != 'dungeon.html':
            html = re.sub(r'<head([^>]*)>', lambda m: '<head' + m.group(1) + '>\n' + SHIM, html, count=1, flags=re.I)
        if page == 'index.html':
            html = re.sub(r'<script\s+type="module"[^>]*src="\./assets/[^"]+"[^>]*></script>', '', html)
            html = re.sub(r'<link\s+rel="stylesheet"[^>]*href="\./assets/[^"]+\.css"[^>]*>', '', html)
            html = html.replace('</head>', '    <link rel="stylesheet" href="./assets/app.css" />\n  </head>')
            html = html.replace('</body>', '    <script src="./assets/app.js"></script>\n  </body>')
            html = html.replace("if ('serviceWorker' in navigator) {", "if (location.protocol !== 'file:' && 'serviceWorker' in navigator) {")
            html = html.replace("var offline = forceOffline === true || navigator.onLine === false;",
                                "if (location.protocol === 'file:') { tip.hidden = true; return; }\n          var offline = forceOffline === true || navigator.onLine === false;")
        elif entry:
            pat = re.compile(r'<script\s+type="module"\s+src="\./' + re.escape(entry) + r'[^"]*"([^>]*)></script>')
            html, n = pat.subn(lambda m: '<script src="./' + entry + '"' + ((' ' + m.group(1).strip()) if m.group(1).strip() else '') + '></script>', html)
            if n == 0:
                print('WARN no module tag replaced in', page)
        p.write_text(html, encoding='utf-8')

    pano_b64 = base64.b64encode((adir / 'pano' / 'gate-sphere.jpg').read_bytes()).decode('ascii')
    pp = stage / 'panorama.html'
    ph = pp.read_text(encoding='utf-8')
    ph = re.sub(r'<head([^>]*)>', lambda m: '<head' + m.group(1) + '>\n' + (PANO_SHIM_TMPL % pano_b64), ph, count=1, flags=re.I)
    pp.write_text(ph, encoding='utf-8')

    # 5. 入口打成 IIFE
    node = subprocess.run(['node', str(HERE / 'build_iife.mjs'), str(stage), str(REPO)], cwd=str(REPO))
    if node.returncode != 0:
        raise SystemExit('IIFE 打包失败')

    # 改写引用（在 HTML/JS 里把被转换的 PNG 文件名换成 WebP）
    text_files = [p for p in stage.rglob('*') if p.is_file() and p.suffix.lower() in ('.js', '.html', '.css', '.json')]
    hits = 0
    for f in text_files:
        try:
            txt = f.read_text(encoding='utf-8')
        except Exception:
            continue
        orig = txt
        for k, v in renames.items():
            if k in txt:
                hits += txt.count(k)
                txt = txt.replace(k, v)
        if txt != orig:
            f.write_text(txt, encoding='utf-8')
    print(f'  rewrote {hits} PNG references')

    # 6. 启动说明
    readme = f'''《灵墟》真人试玩包 · R-23 E1
================================

【版本声明 · 先看这一行】
本包基于 rc.3 候选树 fb2852f 构建（基线 origin/deliver/W8-INT2 @ {COMMIT}，含 H1–H4 终版）。
rc.3 正式包尚未由 lead 发布；本包不是已发布版本，lead 发布 rc.3 正式包后请用正式包替换本包。
请勿把本包版本号当作正式发布版本对外引用。

一、怎么打开（不用联网）
  1. 把压缩包解压到一个你找得到的文件夹（不要在压缩包里直接点）。
  2. 双击本文件夹里的 index.html（建议用 Chrome 或 Edge 打开）。
  3. 标题页出现后：点「新开一世」→ 可点「跳过」开场 → 选少年/少女 → 就此入墟 → 点「山门 · 叩门入宗」→ 定身份/起名 → 落第一笔 → 第一张卡。
  4. 全程离线，不需要安装 Node / Python / 任何启动器，也不会上传任何数据。

二、已知说明
  - 本包做了 file:// 适配（入口为经典脚本、山门全景贴图内联）；请直接双击 index.html，不要改用别的地址或插件改写。
  - 存档保存在本机浏览器里（lingxu.save.v1，按本地文件路径区分）；换浏览器/换文件夹可能读不到旧档。
  - 想要干净新档：浏览器设置里清除本站点数据，或换一个浏览器窗口/用户配置。
  - 后山秘境 / 云游 / 风回原 / 剑狱等入口按 rc.3 候选树附带；如遇浏览器差异请记在记录表。
  - 本包不含 token、keystore、源码或上传逻辑。

三、包里有什么
  index.html / panorama.html / scenes.html   标题页、山门全景、2D 命簿主游戏
  shijing.html / yujian.html / petal2d.html / dungeon.html   后山秘境、云游、风回原、剑狱
  assets/                                   图片、字体、音乐、旁白、序章视频等
  启动说明.txt                              本文件（主持人请同时查看包外的问卷/记录表/隐私口径）
'''
    (stage / '启动说明.txt').write_text('\ufeff' + readme, encoding='utf-8')

    # 7. 打 zip
    zip_path.parent.mkdir(parents=True, exist_ok=True)
    if zip_path.exists():
        zip_path.unlink()
    top = stage.name
    files = sorted(p for p in stage.rglob('*') if p.is_file())
    with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
        for f in files:
            arc = top + '/' + f.relative_to(stage).as_posix()
            zf.write(f, arc)
    raw = sum(f.stat().st_size for f in files)
    h = hashlib.sha256(zip_path.read_bytes()).hexdigest()
    print(f'OK {zip_path}')
    print(f'bytes={zip_path.stat().st_size} files={len(files)} raw_bytes={raw} sha256={h}')
    print(f'stage={stage}')

if __name__ == '__main__':
    main()
