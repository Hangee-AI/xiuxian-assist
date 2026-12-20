#!/usr/bin/env python3
"""R-23 A1 · 把字标 SVG（纯轮廓，无字体依赖）渲染为透明底 PNG，并生成对照预览图。"""
import re
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[5]
LOGO = ROOT / 'docs/packaging/logo'
SHOT = ROOT / 'docs/review/r23/A1/logo'
SHOT.mkdir(parents=True, exist_ok=True)
CHROME = '/opt/google/chrome/chrome'


def svg_size(svg_text):
    m = re.search(r'viewBox="([^"]+)"', svg_text)
    x, y, w, h = [float(v) for v in m.group(1).split()]
    return x, y, w, h


def render_svg(page, svg_text, out_path, width, height, bg='transparent'):
    x, y, w, h = svg_size(svg_text)
    html = f"""<!doctype html><html><head><meta charset="utf-8"><style>
      html,body{{margin:0;padding:0;background:{bg};}}
      svg{{display:block;width:{width}px;height:{height}px;}}
    </style></head><body>{svg_text}</body></html>"""
    page.set_viewport_size({'width': int(width), 'height': int(height)})
    page.set_content(html, wait_until='load')
    page.screenshot(path=str(out_path), omit_background=(bg == 'transparent'))


def main():
    assets = [
        ('lingxu-wordmark-horizontal-primary.svg', 1600),
        ('lingxu-wordmark-horizontal-mono.svg', 1600),
        ('lingxu-wordmark-horizontal-inverse.svg', 1600),
        ('lingxu-wordmark-square-primary.svg', 1200),
        ('lingxu-wordmark-square-mono.svg', 1200),
        ('lingxu-wordmark-square-inverse.svg', 1200),
        ('lingxu-icon.svg', 512),
        ('lingxu-icon.svg', 128),
        ('lingxu-icon.svg', 64),
        ('lingxu-icon.svg', 48),
        ('lingxu-icon.svg', 32),
    ]
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--disable-gpu'])
        page = browser.new_page(device_scale_factor=1)
        for name, width in assets:
            svg_text = (LOGO / name).read_text(encoding='utf-8')
            _, _, vw, vh = svg_size(svg_text)
            height = round(width * vh / vw)
            if name == 'lingxu-icon.svg':
                out = LOGO / f'lingxu-icon-{width}.png'
            else:
                out = LOGO / name.replace('.svg', '.png')
            render_svg(page, svg_text, out, width, height)
            print('rendered', out.name, f'{width}x{height}')

        # 对照预览：深底 / 浅底 + 小图标共存（32/48/64）+ 最小尺寸使用示意
        hp = (LOGO / 'lingxu-wordmark-horizontal-primary.svg').read_text(encoding='utf-8')
        hi = (LOGO / 'lingxu-wordmark-horizontal-inverse.svg').read_text(encoding='utf-8')
        hm = (LOGO / 'lingxu-wordmark-horizontal-mono.svg').read_text(encoding='utf-8')
        sp = (LOGO / 'lingxu-wordmark-square-primary.svg').read_text(encoding='utf-8')
        si = (LOGO / 'lingxu-wordmark-square-inverse.svg').read_text(encoding='utf-8')
        sm = (LOGO / 'lingxu-wordmark-square-mono.svg').read_text(encoding='utf-8')
        icon = (LOGO / 'lingxu-icon.svg').read_text(encoding='utf-8')

        def sized(svg_text, height):
            return svg_text.replace('<svg ', f'<svg style="height:{height}px;width:auto;display:block" ', 1)

        def icon_sized(px):
            return svg_text.replace('<svg ', f'<svg style="width:{px}px;height:{px}px;display:block" ', 1)

        preview = f"""<!doctype html><html><head><meta charset="utf-8"><style>
          *{{box-sizing:border-box}} body{{margin:0;font-family:sans-serif;background:#071018;color:#e8dcbf}}
          .sec{{padding:30px 44px 34px}}
          .light{{background:#f3eee4;color:#1d1711}}
          h2{{font-size:13px;letter-spacing:.2em;font-weight:400;opacity:.62;margin:0 0 16px}}
          .row{{display:flex;align-items:flex-end;gap:38px;flex-wrap:wrap;margin:14px 0 18px}}
          .item{{display:flex;flex-direction:column;gap:8px}}
          .cap{{font-size:10px;letter-spacing:.12em;opacity:.55}}
          .box{{display:flex;align-items:center;justify-content:center;padding:6px 12px}}
          .darkbox{{background:repeating-conic-gradient(#0c1820 0% 25%, #0a131a 0% 50%) 50% / 18px 18px}}
          .lightbox{{background:repeating-conic-gradient(#f6f2ea 0% 25%, #ece5d8 0% 50%) 50% / 18px 18px}}
          .coexist{{display:flex;align-items:center;gap:14px;padding:10px 16px;border:1px dashed rgba(232,201,138,.25)}}
        </style></head><body>
          <div class="sec" style="background:#071018">
            <h2>深底 · 主色（PRIMARY）与反白（INVERSE）</h2>
            <div class="row">
              <div class="item"><div class="box darkbox">{sized(hp, 132)}</div><div class="cap">横版主色 · 约 390×132</div></div>
              <div class="item"><div class="box darkbox">{sized(hi, 112)}</div><div class="cap">横版反白 · 约 330×112</div></div>
              <div class="item"><div class="box">{sized(sp, 168)}</div><div class="cap">方版主色 · 168×168</div></div>
              <div class="item"><div class="box">{sized(si, 140)}</div><div class="cap">方版反白 · 140×140</div></div>
            </div>
            <h2 style="margin-top:22px">与 32 / 48 / 64px 小图标共存（间距 = 0.5×图标高）</h2>
            <div class="row" style="align-items:flex-end">
              <div class="item"><div class="coexist" style="gap:32px">{icon_sized(64)}{sized(hp, 94)}</div><div class="cap">64px 图标 + 横版字标 242px（最小宽）</div></div>
              <div class="item"><div class="coexist" style="gap:24px">{icon_sized(48)}{sized(hp, 94)}</div><div class="cap">48px 图标 + 横版字标 242px（最小宽）</div></div>
              <div class="item"><div class="coexist" style="gap:16px">{icon_sized(32)}{sized(hp, 94)}</div><div class="cap">32px 图标 + 横版字标 242px（最小宽）</div></div>
            </div>
          </div>
          <div class="sec light">
            <h2>浅底 · 单色（MONO #14110D）</h2>
            <div class="row">
              <div class="item"><div class="box lightbox">{sized(hm, 132)}</div><div class="cap">横版单色 · 约 390×132</div></div>
              <div class="item"><div class="box">{sized(sm, 168)}</div><div class="cap">方版单色 · 168×168</div></div>
              <div class="item"><div class="box">{icon_sized(64)}</div><div class="cap">图标 64px</div></div>
            </div>
          </div>
        </body></html>"""
        page.set_viewport_size({'width': 1420, 'height': 900})
        page.set_content(preview, wait_until='load')
        full_h = page.evaluate('document.documentElement.scrollHeight')
        page.set_viewport_size({'width': 1420, 'height': full_h})
        page.screenshot(path=str(SHOT / 'logo-preview.png'), full_page=True)
        print('rendered logo-preview.png', 1420, full_h)
        browser.close()


if __name__ == '__main__':
    main()
