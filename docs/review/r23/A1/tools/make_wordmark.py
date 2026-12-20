#!/usr/bin/env python3
"""R-23 A1 · 用仓库内 OFL 子集字体的真实字形轮廓生成字标 SVG（无外链、无系统字体依赖）。
输出：docs/packaging/logo/*.svg
字形来源：
  - 主字标「灵墟」：public/assets/fonts/MaShanZheng-subset.woff2（Ma Shan Zheng，OFL 1.1）
  - 副标「LINGXU · 仙途」/ 图标「墟」：public/assets/fonts/NotoSerifSC-subset.woff2（OFL 1.1）
"""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

ROOT = Path(__file__).resolve().parents[5]
OUT = ROOT / 'docs/packaging/logo'
FONT_TITLE = ROOT / 'public/assets/fonts/MaShanZheng-subset.woff2'
FONT_SERIF = ROOT / 'public/assets/fonts/NotoSerifSC-subset.woff2'

COL_GOLD = '#E8C98A'
COL_SUB = '#C7B594'
COL_MONO = '#14110D'
COL_INV = '#FFFFFF'

_fonts = {}


def font(path):
    key = str(path)
    if key not in _fonts:
        tt = TTFont(path)
        _fonts[key] = (tt, tt.getBestCmap(), tt.getGlyphSet(), tt['hmtx'], tt['head'].unitsPerEm)
    return _fonts[key]


def text_run(text, font_path, size, x, baseline, tracking, color, anchor='start', opacity=None):
    """返回 (svg_group, (minx, miny, maxx, maxy))。坐标 y 向下。"""
    tt, cmap, gs, hm, upem = font(font_path)
    scale = size / upem
    # 先量总 advance width
    total = 0.0
    items = []
    for ch in text:
        gname = cmap.get(ord(ch))
        if not gname:
            # 缺字直接跳过但保留一个字宽，避免版面塌陷
            adv = 1000 * scale
            items.append((ch, None, adv, 0.0))
            total += adv + tracking
            continue
        adv = hm[gname][0] * scale
        items.append((ch, gname, adv, 0.0))
        total += adv + tracking
    if items:
        total -= tracking
    start_x = x - (total / 2 if anchor == 'middle' else total if anchor == 'end' else 0)

    paths = []
    cur_x = start_x
    minx = miny = 1e9
    maxx = maxy = -1e9
    for ch, gname, adv, _ in items:
        if gname:
            spen = SVGPathPen(gs)
            tpen = TransformPen(spen, (scale, 0, 0, -scale, cur_x, baseline))
            gs[gname].draw(tpen)
            d = spen.getCommands()
            if d:
                paths.append(d)
            bpen = BoundsPen(gs)
            tpen2 = TransformPen(bpen, (scale, 0, 0, -scale, cur_x, baseline))
            gs[gname].draw(tpen2)
            if bpen.bounds:
                bx0, by0, bx1, by1 = bpen.bounds
                minx = min(minx, bx0)
                maxx = max(maxx, bx1)
                miny = min(miny, by0)
                maxy = max(maxy, by1)
        cur_x += adv + tracking
    if not paths:
        return '', (0, 0, 0, 0)
    op = f' fill-opacity="{opacity}"' if opacity is not None else ''
    d_all = ' '.join(paths)
    grp = f'<g fill="{color}"{op}><path d="{d_all}"/></g>'
    return grp, (minx, miny, maxx, maxy)


def union(boxes):
    boxes = [b for b in boxes if b]
    return (
        min(b[0] for b in boxes),
        min(b[1] for b in boxes),
        max(b[2] for b in boxes),
        max(b[3] for b in boxes),
    )


def svg_doc(viewbox, elements, title='灵墟 · LINGXU'):
    x, y, w, h = viewbox
    return (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x:.2f} {y:.2f} {w:.2f} {h:.2f}" '
        f'width="{w:.2f}" height="{h:.2f}" role="img" aria-label="{title}">\n'
        f'  <title>{title}</title>\n'
        + '\n'.join('  ' + e for e in elements)
        + '\n</svg>\n'
    )


def write_svg(name, text):
    (OUT / name).write_text(text, encoding='utf-8')
    print('wrote', name)


def make_horizontal(variant, main_color, sub_color):
    # 横版：左「灵墟」大字，右两行小字 LINGXU / 仙途（副标块与主字垂直居中，宽高比约 3:1）
    main_grp, main_box = text_run('灵墟', FONT_TITLE, 200, 0, 210, 30, main_color)
    _, b1 = text_run('LINGXU', FONT_SERIF, 28, 0, 0, 13, sub_color)
    _, b2 = text_run('仙途', FONT_SERIF, 30, 0, 0, 16, sub_color)
    h1, h2, gap = b1[3] - b1[1], b2[3] - b2[1], 16
    total_h = h1 + gap + h2
    main_c = (main_box[1] + main_box[3]) / 2
    top = main_c - total_h / 2
    base1 = top - b1[1]
    base2 = top + h1 + gap - b2[1]
    sub_x = main_box[2] + 44
    sub1, sb1 = text_run('LINGXU', FONT_SERIF, 28, sub_x - b1[0], base1, 13, sub_color)
    sub2, sb2 = text_run('仙途', FONT_SERIF, 30, sub_x - b2[0], base2, 16, sub_color)
    sub_grp = sub1 + sub2
    sub_box = union([sb1, sb2])
    box = union([main_box, sub_box])
    X = main_box[3] - main_box[1]          # 主字标墨迹高度
    pad = 0.25 * X                          # 净空区 = 0.25X，已烘进透明边距
    x0, y0 = box[0] - pad, box[1] - pad
    w, h = (box[2] - box[0]) + 2 * pad, (box[3] - box[1]) + 2 * pad
    doc = svg_doc((x0, y0, w, h), [main_grp, sub_grp], '灵墟 · LINGXU · 仙途（横版字标）')
    write_svg(f'lingxu-wordmark-horizontal-{variant}.svg', doc)
    return {'variant': variant, 'box': [round(v, 2) for v in box], 'viewBox': [round(x0, 2), round(y0, 2), round(w, 2), round(h, 2)],
            'mainInkHeight': round(X, 2), 'clearSpacePxInSvg': round(pad, 2)}


def make_square(variant, main_color, sub_color):
    # 600×600 方版：内容居中，透明边距即净空区（≥0.5X）
    W = H = 600
    # 先按内容中心摆放，再整体平移到画布中心
    main_size, main_track = 178, 18
    sub_size, sub_track = 24, 10.5
    # 先算原始墨迹包围盒（基线临时 0）
    g_main, b_main = text_run('灵墟', FONT_TITLE, main_size, 0, 0, main_track, main_color, anchor='middle')
    g_sub, b_sub = text_run('LINGXU · 仙途', FONT_SERIF, sub_size, 0, 0, sub_track, sub_color, anchor='middle')
    bx0, by0, bx1, by1 = union([b_main, b_sub])
    cw, ch = bx1 - bx0, by1 - by0
    # 目标：整体包围盒中心落在 (300, 300)，主字标在上、副标在下（间距由基线差给）
    target_cx, target_cy = W / 2, H / 2
    # 内容总高 = 主字墨迹高 + gap + 副标墨迹高
    main_h = b_main[3] - b_main[1]
    sub_h = b_sub[3] - b_sub[1]
    gap = 34
    total_h = main_h + gap + sub_h
    top = target_cy - total_h / 2
    # 主字基线：让主字墨迹顶对齐 top
    main_baseline = top - b_main[1]
    sub_top = top + main_h + gap
    sub_baseline = sub_top - b_sub[1]
    # 水平居中（以墨迹包围盒中心对齐 300）
    main_shift_x = target_cx - (b_main[0] + b_main[2]) / 2
    sub_shift_x = target_cx - (b_sub[0] + b_sub[2]) / 2
    g_main, bm2 = text_run('灵墟', FONT_TITLE, main_size, main_shift_x, main_baseline, main_track, main_color, anchor='middle')
    g_sub, bs2 = text_run('LINGXU · 仙途', FONT_SERIF, sub_size, sub_shift_x, sub_baseline, sub_track, sub_color, anchor='middle')
    doc = svg_doc((0, 0, W, H), [g_main, g_sub], '灵墟 · LINGXU · 仙途（方版字标）')
    write_svg(f'lingxu-wordmark-square-{variant}.svg', doc)
    return {'variant': variant, 'viewBox': [0, 0, W, H], 'mainInkHeight': round(main_h, 2),
            'contentBox': [round(min(bm2[0], bs2[0]), 2), round(min(bm2[1], bs2[1]), 2),
                           round(max(bm2[2], bs2[2]), 2), round(max(bm2[3], bs2[3]), 2)],
            'clearSpaceMinPxInSvg': round(min((W - (max(bm2[2], bs2[2]) - min(bm2[0], bs2[0]))) / 2,
                                               (H - (max(bm2[3], bs2[3]) - min(bm2[1], bs2[1]))) / 2), 2)}


def make_icon():
    W = H = 512
    # 墨色圆角方底 + 朱砂印 + 宋体「墟」（与小尺寸图标同一套几何）
    seal_x, seal_y, seal_s = 118, 118, 276
    # 度量「墟」
    tt, cmap, gs, hm, upem = font(FONT_SERIF)
    gname = cmap[ord('墟')]
    bpen = BoundsPen(gs)
    gs[gname].draw(bpen)
    bx0, by0, bx1, by1 = bpen.bounds
    size = 224
    scale = size / upem
    gw, gh = (bx1 - bx0) * scale, (by1 - by0) * scale
    gx = seal_x + seal_s / 2 - gw / 2 - bx0 * scale
    gy = seal_y + seal_s / 2 + gh / 2 + by0 * scale  # y 向下，基线换算
    spen = SVGPathPen(gs)
    tpen = TransformPen(spen, (scale, 0, 0, -scale, gx, gy))
    gs[gname].draw(tpen)
    d = spen.getCommands()
    elements = [
        f'<rect x="0" y="0" width="{W}" height="{H}" rx="104" fill="#0A1118"/>',
        f'<rect x="10" y="10" width="{W-20}" height="{H-20}" rx="96" fill="none" stroke="#1D2A33" stroke-width="3"/>',
        f'<rect x="{seal_x}" y="{seal_y}" width="{seal_s}" height="{seal_s}" rx="20" fill="#A63D30"/>',
        f'<rect x="{seal_x+7}" y="{seal_y+7}" width="{seal_s-14}" height="{seal_s-14}" rx="15" fill="none" stroke="#E8C98A" stroke-width="6"/>',
        f'<rect x="{seal_x+24}" y="{seal_y+24}" width="{seal_s-48}" height="{seal_s-48}" rx="8" fill="none" stroke="#E8C98A" stroke-opacity="0.45" stroke-width="2"/>',
        f'<g fill="#F4E8DE"><path d="{d}"/></g>',
    ]
    doc = svg_doc((0, 0, W, H), elements, '灵墟图标（墟印）')
    write_svg('lingxu-icon.svg', doc)
    return {'viewBox': [0, 0, W, H], 'glyphBox': [round(gx + bx0 * scale, 2), round(gy - by1 * scale, 2),
                                                     round(gx + bx1 * scale, 2), round(gy - by0 * scale, 2)]}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    manifest = {'fonts': {
        'title': 'public/assets/fonts/MaShanZheng-subset.woff2 (Ma Shan Zheng, OFL 1.1)',
        'serif': 'public/assets/fonts/NotoSerifSC-subset.woff2 (Noto Serif SC, OFL 1.1)',
    }, 'assets': []}
    manifest['assets'].append(make_horizontal('primary', COL_GOLD, COL_SUB))
    manifest['assets'].append(make_horizontal('mono', COL_MONO, COL_MONO))
    manifest['assets'].append(make_horizontal('inverse', COL_INV, COL_INV))
    manifest['assets'].append(make_square('primary', COL_GOLD, COL_SUB))
    manifest['assets'].append(make_square('mono', COL_MONO, COL_MONO))
    manifest['assets'].append(make_square('inverse', COL_INV, COL_INV))
    manifest['assets'].append(make_icon())
    import json
    (OUT / 'logo-metrics.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print('wrote logo-metrics.json')


if __name__ == '__main__':
    main()
