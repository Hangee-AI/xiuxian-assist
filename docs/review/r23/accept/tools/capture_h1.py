#!/usr/bin/env python3
"""R-23 验收 · H1 十二场景新旧对照（同一棵树 fb2852f 重拍/重取）。
- 旧：0.3.1/0.4.0 基线旧图原素材（从本树 public/assets 原样复制到 h1/old/）
- 现：rc.3 构建产物 dist/scenes.html?scene=<key> 实机 1920×1080 截图
用法: python3 docs/review/r23/accept/tools/capture_h1.py [--base http://127.0.0.1:8791]
输出: h1/old/*.jpg, h1/current/*.png, h1/h1-verify.json, h1/compare/*.jpg(如可用 PIL)
"""
import argparse, json, shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[5]
OUT = ROOT / 'docs/review/r23/accept/h1'
CHROME = '/opt/google/chrome/chrome'
SCENES = [
    ('01', 'map', '宗门 · 舆图', 'public/assets/scenes/sect-map-hi.jpg', 'sect-map-hi.jpg'),
    ('02', 'gate', '山门', 'public/assets/scenes/gate-v2.jpg', 'gate-v2.jpg'),
    ('03', 'plaza', '宗门广场', 'public/assets/scenes/plaza.jpg', 'plaza.jpg'),
    ('04', 'library', '藏经阁', 'public/assets/pano/library.jpg', 'library.jpg'),
    ('05', 'forest', '迷雾森林', 'public/assets/pano/forest.jpg', 'forest.jpg'),
    ('06', 'alchemy', '丹房', 'public/assets/pano/alchemy.jpg', 'alchemy.jpg'),
    ('07', 'sword', '剑冢', 'public/assets/pano/sword.jpg', 'sword.jpg'),
    ('08', 'realm', '秘境', 'public/assets/pano/realm.jpg', 'realm.jpg'),
    ('09', 'tribulation', '渡劫台', 'public/assets/scenes/tribulation.jpg', 'tribulation.jpg'),
    ('10', 'fu', '符山 · 朱砂崖', 'public/assets/pano/fu.jpg', 'fu.jpg'),
    ('11', 'zhen', '阵眼 · 旧阵窟', 'public/assets/pano/zhen.jpg', 'zhen.jpg'),
    ('12', 'shop', '百宝阁', 'public/assets/pano/shop.jpg', 'shop.jpg'),
]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--base', default='http://127.0.0.1:8791')
    args = ap.parse_args()
    for d in ('old', 'current', 'compare'):
        (OUT / d).mkdir(parents=True, exist_ok=True)
    fixture = json.loads((Path(__file__).resolve().parent / 'ls-fixture.json').read_text(encoding='utf-8'))
    init_js = "try{" + "".join(
        f"localStorage.setItem({json.dumps(k)}, {json.dumps(v)});" for k, v in fixture.items()
    ) + "}catch(e){}"
    results = []
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=CHROME, headless=True,
                                    args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for idx, key, label, old_rel, old_name in SCENES:
            old_src = ROOT / old_rel
            old_dst = OUT / 'old' / f'{idx}-{key}.jpg'
            if not old_src.exists():
                raise SystemExit(f'缺少旧图素材: {old_rel}')
            shutil.copyfile(old_src, old_dst)

            ctx = browser.new_context(viewport={'width': 1920, 'height': 1080}, device_scale_factor=1)
            ctx.add_init_script(init_js)
            page = ctx.new_page()
            page_errors, console_errors, http_errors = [], [], []
            page.on('pageerror', lambda e: page_errors.append(str(e)))
            page.on('console', lambda m: console_errors.append(m.text) if m.type == 'error' else None)
            page.on('response', lambda r: http_errors.append({'status': r.status, 'url': r.url}) if r.status >= 400 else None)
            page.goto(f'{args.base}/scenes.html?scene={key}', wait_until='load')
            page.wait_for_selector('#bg-img', timeout=15000)
            page.wait_for_timeout(1200)
            if page.locator('#fate-pick:not([hidden])').count():
                page.click('[data-fp-confirm]')
                page.wait_for_timeout(700)
            if page.locator('#panel-root.open').count():
                page.keyboard.press('Escape')
                page.wait_for_timeout(250)
            page.wait_for_function("() => { const i = document.querySelector('#bg-img'); return i && i.complete && i.naturalWidth > 0; }", timeout=15000)
            page.wait_for_timeout(900)
            info = page.evaluate("""() => {
              const img = document.querySelector('#bg-img');
              const fp = document.getElementById('fate-pick');
              const panel = document.getElementById('panel-root');
              return {
                currentSrc: img ? img.currentSrc : '',
                naturalWidth: img ? img.naturalWidth : 0,
                naturalHeight: img ? img.naturalHeight : 0,
                bodyClass: document.body.className,
                panelOpen: !!(panel && panel.classList.contains('open')),
                fatePickVisible: !!(fp && !fp.hidden && getComputedStyle(fp).display !== 'none'),
                bgAlt: img ? img.alt : '',
              };
            }""")
            shot = OUT / 'current' / f'{idx}-{key}.png'
            page.screenshot(path=str(shot))
            actual_name = info['currentSrc'].split('/')[-1].split('?')[0]
            results.append({
                'index': int(idx), 'scene': key, 'label': label,
                'oldSource': old_rel, 'oldPreview': str(old_dst.relative_to(ROOT)),
                'currentScreenshot': str(shot.relative_to(ROOT)),
                'expectedOldFile': old_name, 'actualCurrentFile': actual_name,
                'actualCurrentSrc': info['currentSrc'],
                'matchesOldArt': actual_name == old_name,
                'naturalWidth': info['naturalWidth'], 'naturalHeight': info['naturalHeight'],
                'bodyClass': info['bodyClass'], 'panelOpen': info['panelOpen'],
                'fatePickVisible': info['fatePickVisible'],
                'pageErrors': page_errors, 'consoleErrors': console_errors, 'httpErrors': http_errors,
            })
            print(json.dumps({'scene': key, 'actual': actual_name, 'matchesOldArt': actual_name == old_name,
                              'naturalWidth': info['naturalWidth'], 'httpErrors': len(http_errors),
                              'pageErrors': len(page_errors)}, ensure_ascii=False))
            ctx.close()
        browser.close()

    # 生成并排对照图（旧 | 现）；PIL 不可用时跳过，不影响 HTML
    try:
        from PIL import Image, ImageDraw
        for r in results:
            old_p = ROOT / r['oldPreview']
            cur_p = ROOT / r['currentScreenshot']
            W, H = 1920, 540
            canvas = Image.new('RGB', (W, H), (18, 16, 14))
            for i, src in enumerate((old_p, cur_p)):
                im = Image.open(src).convert('RGB')
                im.thumbnail((W // 2, H))
                x = i * (W // 2) + ((W // 2) - im.width) // 2
                y = (H - im.height) // 2
                canvas.paste(im, (x, y))
            d = ImageDraw.Draw(canvas)
            d.text((16, 12), f"OLD 0.3.1/0.4.0  |  {r['label']}  |  rc.3", fill=(232, 201, 138))
            out = OUT / 'compare' / f"{r['index']:02d}-{r['scene']}-old-vs-now.jpg"
            canvas.save(out, quality=88)
            r['compareImage'] = str(out.relative_to(ROOT))
    except Exception as e:
        print('compare image skipped:', e)

    (OUT / 'h1-verify.json').write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding='utf-8')


if __name__ == '__main__':
    main()
