#!/usr/bin/env python3
"""W7-F4 · 用真实 Canvas（src/share-card.js）导出 3 版式 × 3 样本 × 3 尺寸 PNG，
并拍 3 张结局页测试截图 + 标题页入口截图。

用法：python3 deliver/W7-F4/export-cards.py
依赖：playwright（Python）、Pillow、/opt/google/chrome/chrome。
不跑 vite / build-*；本地静态服务器只做三件事：
  - 把 /assets/* 映射到 public/assets/*（与发布树一致）
  - 把 scenes.html 的 ./scenes.js 指向 /src/scenes.js（源码直跑）
  - 把 index.html 的 /src/main.js 去掉 import './style.css' 并挂 <link>
"""
import base64
import hashlib
import http.server
import io
import json
import mimetypes
import os
import posixpath
import socketserver
import threading
import time
import urllib.parse
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'docs' / 'review' / 'w7' / 'F4'
CARDS = OUT / 'cards'
SHOTS = OUT / 'screenshots'
SAMPLES = OUT / 'samples'
for d in (CARDS, SHOTS):
    d.mkdir(parents=True, exist_ok=True)

CHROME = '/opt/google/chrome/chrome'
LAYOUTS = ['stele', 'ledger', 'gate']
SIZES = [('tall', 1080, 1440), ('story', 1080, 1920), ('card', 1080, 1350)]


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, fmt, *args):
        pass

    def translate_path(self, path):
        parsed = urllib.parse.urlparse(path)
        rel = urllib.parse.unquote(parsed.path)
        if rel.startswith('/assets/'):
            p = ROOT / 'public' / rel.lstrip('/')
            if p.exists():
                return str(p)
        if rel == '/scenes.js':
            return str(ROOT / 'src' / 'scenes.js')
        return super().translate_path(path)

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        rel = urllib.parse.unquote(parsed.path)
        if rel == '/scenes.html':
            html = (ROOT / 'scenes.html').read_text(encoding='utf-8')
            html = html.replace('src="./scenes.js?v=20261124"', 'src="/src/scenes.js?v=20261124"')
            data = html.encode('utf-8')
            self.send_response(200)
            self.send_header('Content-Type', 'text/html; charset=utf-8')
            self.send_header('Content-Length', str(len(data)))
            self.end_headers()
            self.wfile.write(data)
            return
        if rel == '/index.html':
            html = (ROOT / 'index.html').read_text(encoding='utf-8')
            html = html.replace('</head>', '  <link rel="stylesheet" href="/src/style.css" />\n</head>')
            data = html.encode('utf-8')
            self.send_response(200)
            self.send_header('Content-Type', 'text/html; charset=utf-8')
            self.send_header('Content-Length', str(len(data)))
            self.end_headers()
            self.wfile.write(data)
            return
        if rel == '/src/main.js':
            js = (ROOT / 'src' / 'main.js').read_text(encoding='utf-8')
            js = js.replace("import './style.css';\n", '')
            data = js.encode('utf-8')
            self.send_response(200)
            self.send_header('Content-Type', 'application/javascript; charset=utf-8')
            self.send_header('Content-Length', str(len(data)))
            self.end_headers()
            self.wfile.write(data)
            return
        return super().do_GET()

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


class Server(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True


def start_server():
    srv = Server(('127.0.0.1', 0), Handler)
    port = srv.server_address[1]
    t = threading.Thread(target=srv.serve_forever, daemon=True)
    t.start()
    return srv, port


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for chunk in iter(lambda: f.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()


def save_data_url(data_url, path):
    assert data_url.startswith('data:image/png;base64,')
    raw = base64.b64decode(data_url.split(',', 1)[1])
    path.write_bytes(raw)
    im = Image.open(io.BytesIO(raw))
    return im.size, len(raw)


def main():
    srv, port = start_server()
    base = f'http://127.0.0.1:{port}'
    samples_index = json.loads((SAMPLES / 'index.json').read_text(encoding='utf-8'))
    samples = samples_index['samples']
    manifest = {
        'generatedBy': 'deliver/W7-F4/export-cards.py',
        'renderer': 'src/share-card.js renderShareCardCanvas (Canvas 2D)',
        'layouts': LAYOUTS,
        'sizes': [{'id': s, 'width': w, 'height': h} for s, w, h in SIZES],
        'cards': [],
        'screenshots': [],
        'uiChecks': [],
    }

    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=CHROME, headless=True, args=['--no-sandbox', '--disable-gpu'])
        # ---------- 1) 导出全部卡片 ----------
        page = browser.new_page(viewport={'width': 1200, 'height': 900})
        page.goto(f'{base}/deliver/W7-F4/export-harness.html', wait_until='networkidle')
        page.evaluate('window.__ready')
        for s in samples:
            bundle = json.loads((SAMPLES / s['file']).read_text(encoding='utf-8'))
            model = page.evaluate('(b) => window.__buildModel(b)', bundle)
            copy_text = page.evaluate('(m) => window.__copyText(m)', model)
            for layout in LAYOUTS:
                for sid, w, h in SIZES:
                    res = page.evaluate(
                        '([m, o]) => window.__renderDataUrl(m, o)',
                        [model, {'layout': layout, 'width': w, 'height': h}],
                    )
                    fname = f"{s['id']}-{layout}-{w}x{h}.png"
                    fpath = CARDS / fname
                    (rw, rh), nbytes = save_data_url(res['dataUrl'], fpath)
                    assert (rw, rh) == (w, h), (fname, rw, rh)
                    manifest['cards'].append({
                        'sample': s['id'],
                        'ending': s['ending']['key'],
                        'layout': layout,
                        'size': sid,
                        'width': rw,
                        'height': rh,
                        'file': f'cards/{fname}',
                        'bytes': nbytes,
                        'sha256': sha256_file(fpath),
                    })
            manifest.setdefault('sampleModels', {})[s['id']] = {
                'lifeNo': model['lifeNo'],
                'age': model['age'],
                'realm': model['realm'],
                'fate': model['fate'],
                'ending': model['ending'],
                'ledger': model['ledger'],
                'memorable': model['memorable'],
                'copyText': copy_text,
            }
            print(f"cards {s['id']}: 9 png")
        page.close()

        # ---------- 2) 结局页 + 标题页 真实 UI 截图 ----------
        for s in samples:
            bundle = json.loads((SAMPLES / s['file']).read_text(encoding='utf-8'))
            save = json.loads(json.dumps(bundle.get('save', bundle), ensure_ascii=False))
            sidecars = bundle.get('sidecars', {}) if isinstance(bundle, dict) else {}
            # 截图注入：样本本身已在大限结算（year == span）；启动时本世目标奖励会补 3 年寿元，
            # 这里只把寿元上限临时压到当前年龄以下以进入大限页（卡片不展示寿元上限，数值不变）。
            if save.get('life'):
                l = save['life']
                yr = int(l.get('year') or 1)
                l['span'] = max(1, yr)
                # 截图时先记下五幕目标已结算/已看，避免启动时补发寿元把大限页顶回去
                l.setdefault('seen', {})
                for gid in ('gate', 'inner', 'abyss', 'well', 'stage'):
                    l['seen'][f'actgoal_done_{gid}'] = yr
                    l['seen'][f'actgoal_shown_{gid}'] = yr
            ctx = browser.new_context(viewport={'width': 1440, 'height': 900}, device_scale_factor=1)
            init = {
                'lingxu.save.v1': json.dumps(save, ensure_ascii=False),
                'lingxu.settings.v1': json.dumps({'textScale': 'standard', 'reduceMotion': True, 'sound': False, 'bgm': False}),
                'lingxu.opened': '1',
                'lingxu.guide.v2': json.dumps({'v': 2, 'skipped': True, 'done': True, 'seen': True, 'step': '', 'at': 1}),
            }
            for k, v in (sidecars or {}).items():
                init[k] = json.dumps(v, ensure_ascii=False)
            ctx.add_init_script(script="(() => { const items = " + json.dumps(init, ensure_ascii=False) + "; try { for (const [k,v] of Object.entries(items)) localStorage.setItem(k, v); } catch(e) {} })()")
            pg = ctx.new_page()
            errors = []
            pg.on('pageerror', lambda e: errors.append(str(e)))
            pg.goto(f'{base}/scenes.html?scene=gate', wait_until='domcontentloaded', timeout=60000)
            pg.wait_for_timeout(1200)
            # 收掉启动时可能弹出的本世目标/命格/云游回执层，避免挡住底栏
            for sel in ('#ac-ok', '[data-fp-skip]', '[data-yujian-return-close]'):
                for _ in range(2):
                    loc = pg.locator(sel)
                    if loc.count() and loc.first.is_visible():
                        loc.first.click()
                        pg.wait_for_timeout(250)
            # 触发大限/结局页：点人物按钮 → openPanel('bio') → isDead → showDeath
            pg.locator('#btn-bio').click()
            pg.wait_for_timeout(500)
            # 若心魔三问先弹出，点「先不理它」
            for _ in range(3):
                if pg.locator('#hq-skip').count() and pg.locator('#hq-skip').is_visible():
                    pg.locator('#hq-skip').click()
                    pg.wait_for_timeout(400)
            pg.wait_for_selector('#share-card', timeout=8000)
            # 等「先不理它」的 toast 散掉，再把结局面板滚到底露出「生成分享卡」按钮
            pg.wait_for_timeout(2300)
            loc = pg.locator('#ac-ok')
            if loc.count() and loc.first.is_visible():
                loc.first.click()
                pg.wait_for_timeout(250)
            pg.locator('#panel-root .panel').evaluate('el => { el.scrollTop = el.scrollHeight; }')
            pg.wait_for_timeout(350)
            shot1 = SHOTS / f"ending-{s['id']}-{s['ending']['key']}.png"
            pg.screenshot(path=str(shot1), full_page=False)
            # 打开分享卡弹窗
            pg.locator('#share-card').click()
            pg.wait_for_selector('.lx-share-overlay canvas', timeout=8000)
            pg.wait_for_timeout(300)
            shot2 = SHOTS / f"ending-{s['id']}-{s['ending']['key']}-share-modal.png"
            pg.screenshot(path=str(shot2), full_page=False)
            # UI 检查：版式/尺寸切换、下载、复制文案
            checks = {}
            canvas0 = pg.locator('.lx-share-overlay canvas')
            checks['initialSize'] = [canvas0.get_attribute('width'), canvas0.get_attribute('height')]
            pg.locator('.lx-share-overlay [data-layout="ledger"]').click()
            pg.wait_for_timeout(200)
            pg.locator('.lx-share-overlay [data-size="story"]').click()
            pg.wait_for_timeout(200)
            canvas1 = pg.locator('.lx-share-overlay canvas')
            checks['afterSwitchSize'] = [canvas1.get_attribute('width'), canvas1.get_attribute('height')]
            checks['boundaryNote'] = pg.locator('.lx-share-note').inner_text()
            try:
                with pg.expect_download(timeout=5000) as dl:
                    pg.locator('.lx-share-overlay [data-role="download"]').click()
                d = dl.value
                checks['downloadName'] = d.suggested_filename
            except Exception as e:
                checks['downloadError'] = str(e)
            pg.locator('.lx-share-overlay [data-role="copy"]').click()
            pg.wait_for_timeout(400)
            checks['copyStatus'] = pg.locator('.lx-share-overlay [data-role="status"]').inner_text()
            checks['pageErrors'] = errors
            manifest['uiChecks'].append({'sample': s['id'], 'ending': s['ending']['key'], **checks})
            for shot in (shot1, shot2):
                im = Image.open(shot)
                manifest['screenshots'].append({
                    'sample': s['id'], 'file': f'screenshots/{shot.name}',
                    'width': im.size[0], 'height': im.size[1],
                    'bytes': shot.stat().st_size, 'sha256': sha256_file(shot),
                })
            print(f"screenshots {s['id']}: {shot1.name}, {shot2.name}")
            ctx.close()

        # 标题页入口截图（用第一个样本的已收场命簿）
        s0 = samples[0]
        bundle0 = json.loads((SAMPLES / s0['file']).read_text(encoding='utf-8'))
        save0 = bundle0.get('save', bundle0)
        sidecars0 = bundle0.get('sidecars', {}) if isinstance(bundle0, dict) else {}
        ctx = browser.new_context(viewport={'width': 1440, 'height': 900}, device_scale_factor=1)
        init = {
            'lingxu.save.v1': json.dumps(save0, ensure_ascii=False),
            'lingxu.settings.v1': json.dumps({'textScale': 'standard', 'reduceMotion': True, 'sound': False, 'bgm': False}),
            'lingxu.opened': '1',
            'lingxu.guide.v2': json.dumps({'v': 2, 'skipped': True, 'done': True, 'seen': True, 'step': '', 'at': 1}),
        }
        for k, v in (sidecars0 or {}).items():
            init[k] = json.dumps(v, ensure_ascii=False)
        ctx.add_init_script(script="(() => { const items = " + json.dumps(init, ensure_ascii=False) + "; try { for (const [k,v] of Object.entries(items)) localStorage.setItem(k, v); } catch(e) {} })()")
        pg = ctx.new_page()
        errors = []
        pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.goto(f'{base}/index.html', wait_until='domcontentloaded', timeout=60000)
        pg.wait_for_timeout(1000)
        shot_title = SHOTS / 'title-share-entry-button.png'
        pg.screenshot(path=str(shot_title), full_page=False)
        im_t = Image.open(shot_title)
        manifest['screenshots'].append({
            'sample': s0['id'], 'file': f'screenshots/{shot_title.name}',
            'width': im_t.size[0], 'height': im_t.size[1],
            'bytes': shot_title.stat().st_size, 'sha256': sha256_file(shot_title),
        })
        pg.locator('#menu-share').click()
        pg.wait_for_selector('.lx-share-overlay canvas', timeout=8000)
        pg.wait_for_timeout(300)
        shot = SHOTS / 'title-share-entry.png'
        pg.screenshot(path=str(shot), full_page=False)
        im = Image.open(shot)
        manifest['screenshots'].append({
            'sample': s0['id'], 'file': f'screenshots/{shot.name}',
            'width': im.size[0], 'height': im.size[1],
            'bytes': shot.stat().st_size, 'sha256': sha256_file(shot),
        })
        manifest['uiChecks'].append({'interface': 'title', 'pageErrors': errors})
        print('screenshot title-share-entry.png')
        ctx.close()
        browser.close()

    srv.shutdown()

    # 3×3 联系表（1440 档：三版式 × 三样本）
    try:
        thumb_w, thumb_h = 360, 480
        sheet = Image.new('RGB', (thumb_w * 3, thumb_h * 3), (8, 12, 15))
        order = [(s['id'], layout) for s in samples for layout in LAYOUTS]
        for idx, (sid, layout) in enumerate(order):
            p = CARDS / f'{sid}-{layout}-1080x1440.png'
            im = Image.open(p).convert('RGB').resize((thumb_w, thumb_h), Image.LANCZOS)
            sheet.paste(im, ((idx % 3) * thumb_w, (idx // 3) * thumb_h))
        cs = OUT / 'contact-sheet-1440.png'
        sheet.save(cs, 'PNG', optimize=True)
        manifest['contactSheet'] = {
            'file': 'contact-sheet-1440.png', 'width': sheet.size[0], 'height': sheet.size[1],
            'bytes': cs.stat().st_size, 'sha256': sha256_file(cs),
        }
    except Exception as e:
        manifest['contactSheetError'] = str(e)

    # manifest + SHA256SUMS
    (OUT / 'manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    lines = []
    for c in manifest['cards']:
        lines.append(f"{c['sha256']}  {c['bytes']:>8}  {c['width']}x{c['height']}  {c['file']}")
    for s in manifest['screenshots']:
        lines.append(f"{s['sha256']}  {s['bytes']:>8}  {s['width']}x{s['height']}  {s['file']}")
    (OUT / 'SHA256SUMS.txt').write_text('\n'.join(lines) + '\n', encoding='utf-8')
    print(f"manifest written: {len(manifest['cards'])} cards, {len(manifest['screenshots'])} screenshots")


if __name__ == '__main__':
    main()
