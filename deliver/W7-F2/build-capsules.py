#!/usr/bin/env python3
"""W7-F2 胶囊/头图/库资产派生（底图来自 W7-B1 主视觉，不改 B1 分支）。

用法：python3 deliver/W7-F2/build-capsules.py --src /tmp/w7f2-src
输入：keyart-title-16x9.jpg、keyart-title-9x16.jpg、keyart-backhill-16x9.jpg（B1 成品副本）
输出：deliver/W7-F2/capsule/ 与 docs/review/w7/F2/capsule/
说明：只做尺寸裁切 + 字标「灵墟」/朱砂「墟」印；不新增 AI 生成，不改 B1 文件。
"""
import argparse, hashlib, json, pathlib, shutil
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT1 = ROOT / 'deliver' / 'W7-F2' / 'capsule'
OUT2 = ROOT / 'docs' / 'review' / 'w7' / 'F2' / 'capsule'
FONT = '/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc'
FONT_INDEX = 2  # Noto Serif CJK SC
INK = (5, 7, 12)
GOLD = (232, 201, 138)
CREAM = (242, 230, 201)
SEAL = (178, 59, 50)


def font(size):
    return ImageFont.truetype(FONT, size, index=FONT_INDEX)


def cover_crop(img, tw, th, cx=0.5, cy=0.5):
    """按 cover 方式裁切并缩放到目标尺寸；cx/cy 为保留焦点（0..1）。"""
    sw, sh = img.size
    scale = max(tw / sw, th / sh)
    nw, nh = round(sw * scale), round(sh * scale)
    im = img.resize((nw, nh), Image.LANCZOS)
    x = round((nw - tw) * cx)
    y = round((nh - th) * cy)
    return im.crop((x, y, x + tw, y + th))


def draw_tracked(draw, xy, text, fnt, fill, tracking=0.16, anchor='lt'):
    """逐字绘制，tracking 为字距（相对字号）。"""
    x, y = xy
    size = fnt.size
    step = round(size * tracking)
    total_w = sum(draw.textlength(ch, font=fnt) for ch in text) + step * (len(text) - 1)
    if anchor[0] == 'm':
        x -= total_w / 2
    elif anchor[0] == 'r':
        x -= total_w
    # 垂直基线按 bbox 修正
    for ch in text:
        bbox = draw.textbbox((0, 0), ch, font=fnt)
        draw.text((x, y - bbox[1]), ch, font=fnt, fill=fill)
        x += draw.textlength(ch, font=fnt) + step
    return total_w


def draw_seal(base, x, y, size):
    layer = Image.new('RGBA', base.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    r = max(3, size // 14)
    d.rounded_rectangle((x, y, x + size, y + size), radius=r, fill=SEAL + (235,))
    # 细边线
    d.rounded_rectangle((x + 3, y + 3, x + size - 3, y + size - 3), radius=max(2, r - 1),
                        outline=(247, 227, 182, 90), width=max(1, size // 48))
    f = font(round(size * 0.62))
    bbox = d.textbbox((0, 0), '墟', font=f)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    d.text((x + (size - tw) / 2 - bbox[0], y + (size - th) / 2 - bbox[1]), '墟', font=f, fill=(247, 231, 200, 245))
    base.alpha_composite(layer) if base.mode == 'RGBA' else base.paste(layer, (0, 0), layer)


def add_wordmark(img, size, left, top, seal_size, gap=None, tracking=0.16, shadow=True):
    """在 img（RGB）左上区域叠「灵墟」+ 印。"""
    base = img.convert('RGBA')
    layer = Image.new('RGBA', base.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    f = font(size)
    step = round(size * tracking)
    chars = '灵墟'
    widths = [d.textlength(ch, font=f) for ch in chars]
    word_w = sum(widths) + step
    if gap is None:
        gap = max(10, round(size * 0.14))
    # 柔和暗影
    if shadow:
        sh = Image.new('RGBA', base.size, (0, 0, 0, 0))
        ds = ImageDraw.Draw(sh)
        x = left
        for ch, w in zip(chars, widths):
            bb = ds.textbbox((0, 0), ch, font=f)
            ds.text((x + max(2, size // 40), top - bb[1] + max(2, size // 40)), ch, font=f, fill=(0, 0, 0, 150))
            x += w + step
        layer = Image.alpha_composite(layer, sh)
        d = ImageDraw.Draw(layer)
    # 主字
    x = left
    for ch, w in zip(chars, widths):
        bb = d.textbbox((0, 0), ch, font=f)
        d.text((x, top - bb[1]), ch, font=f, fill=CREAM + (245,))
        x += w + step
    base = Image.alpha_composite(base, layer)
    # 印放在字标右侧、底部对齐
    seal_x = round(left + word_w + gap)
    seal_y = round(top + size * 0.42)
    draw_seal(base, seal_x, seal_y, seal_size)
    return base.convert('RGB'), word_w, seal_x + seal_size


def make_capsules(src):
    OUT1.mkdir(parents=True, exist_ok=True)
    OUT2.mkdir(parents=True, exist_ok=True)
    title_h = Image.open(src / 'keyart-title-16x9.jpg').convert('RGB')
    title_v = Image.open(src / 'keyart-title-9x16.jpg').convert('RGB')
    backhill = Image.open(src / 'keyart-backhill-16x9.jpg').convert('RGB')
    items = []

    # Main Capsule 1232×706：字标组 360–460，左 96–140，四边 ≥64
    main = cover_crop(title_h, 1232, 706, cx=0.5, cy=0.5)
    main, ww, right = add_wordmark(main, 132, 112, 268, 76, gap=18)
    items.append(('capsule_main_1232x706.png', main, 'Main Capsule', '1232×706', 'keyart-title-16x9.jpg',
                  f'字标组宽 {ww + 18 + 76:.0f}px；左 112 / 上 268；四边安全边 ≥64'))

    # Header Capsule 920×430：字标组 280–360，四边 ≥44
    header = cover_crop(title_h, 920, 430, cx=0.5, cy=0.46)
    header, ww, right = add_wordmark(header, 88, 62, 168, 54, gap=12)
    items.append(('capsule_header_920x430.png', header, 'Header Capsule', '920×430', 'keyart-title-16x9.jpg',
                  f'字标组宽 {ww + 12 + 54:.0f}px；左 62 / 上 168；四边安全边 ≥44'))

    # Small Capsule 462×174：字标占宽 70–78%，120×45 可辨
    small = cover_crop(title_h, 462, 174, cx=0.5, cy=0.42)
    small, ww, right = add_wordmark(small, 66, 34, 48, 38, gap=8)
    items.append(('capsule_small_462x174.png', small, 'Small Capsule', '462×174', 'keyart-title-16x9.jpg',
                  f'字标组宽 {ww + 8 + 38:.0f}px；左 34 / 上 48；四边安全边 ≥24'))

    # Library Capsule 600×900：竖幅，字标靠上距边 ≥48
    lib = cover_crop(title_v, 600, 900, cx=0.5, cy=0.18)
    lib, ww, right = add_wordmark(lib, 84, 76, 82, 52, gap=10)
    items.append(('capsule_library_600x900.png', lib, 'Library Capsule', '600×900', 'keyart-title-9x16.jpg',
                  f'字标组宽 {ww + 10 + 52:.0f}px；左 76 / 上 82；距边 ≥48'))

    # Library Hero 3840×1240：无文字，中心安全区放主体
    hero = cover_crop(backhill, 3840, 1240, cx=0.5, cy=0.52)
    items.append(('hero_library_3840x1240.png', hero, 'Library Hero', '3840×1240', 'keyart-backhill-16x9.jpg',
                  '无文字；中心 860×380 安全区覆盖三界门主体；由 B1 16:9 2× 派生'))

    # Library Logo 1280×720 透明底：字标宽约 300 + 印 148
    logo = Image.new('RGBA', (1280, 720), (0, 0, 0, 0))
    d = ImageDraw.Draw(logo)
    f = font(150)
    tracking = 0.16
    step = round(150 * tracking)
    widths = [d.textlength(ch, font=f) for ch in '灵墟']
    word_w = sum(widths) + step
    gap = 26
    seal_size = 148
    total_w = word_w + gap + seal_size
    x0 = round((1280 - total_w) / 2)
    y0 = 250
    x = x0
    for ch, w in zip('灵墟', widths):
        bb = d.textbbox((0, 0), ch, font=f)
        d.text((x, y0 - bb[1]), ch, font=f, fill=CREAM + (255,))
        x += w + step
    draw_seal(logo, round(x0 + word_w + gap), round(y0 + 150 * 0.42), seal_size)
    items.append(('logo_library_1280x720.png', logo, 'Library Logo', '1280×720', 'wordmark+seal',
                  f'透明底；字标宽 {word_w:.0f}px；印 148×148；透明边距 ≥96'))

    # Community Icon 184×184：深墨底 + 朱砂/暗金「墟」
    icon = Image.new('RGB', (184, 184), INK)
    d = ImageDraw.Draw(icon)
    # 轻微径向暗角感：中心稍亮
    for r in range(92, 0, -1):
        a = int(10 * (1 - r / 92))
        d.ellipse((92 - r, 92 - r, 92 + r, 92 + r), fill=(8 + a, 12 + a, 18 + a))
    # 印 112×112 居中
    size = 112
    x = (184 - size) // 2
    y = (184 - size) // 2
    d.rounded_rectangle((x, y, x + size, y + size), radius=9, fill=SEAL)
    d.rounded_rectangle((x + 4, y + 4, x + size - 4, y + size - 4), radius=6, outline=(247, 227, 182), width=2)
    f2 = font(78)
    bb = d.textbbox((0, 0), '墟', font=f2)
    tw, th = bb[2] - bb[0], bb[3] - bb[1]
    d.text((x + (size - tw) / 2 - bb[0], y + (size - th) / 2 - bb[1]), '墟', font=f2, fill=(247, 231, 200))
    items.append(('icon_community_184x184.png', icon, 'Community Icon', '184×184', 'wordmark+seal',
                  '深墨底 + 朱砂「墟」印 112×112 居中'))

    manifest = {'task': 'W7-F2', 'derived_from': 'deliver/W7-B1（未改 B1 分支）', 'items': []}
    for name, im, label, dims, source, note in items:
        p1 = OUT1 / name
        im.save(p1, 'PNG', optimize=True)
        shutil.copy2(p1, OUT2 / name)
        manifest['items'].append({
            'file': name, 'slot': label, 'dimensions': dims, 'source': source,
            'note': note, 'bytes': p1.stat().st_size,
            'sha256': hashlib.sha256(p1.read_bytes()).hexdigest(),
            'clearance': 'BLOCKED（底图来自 W7-B1，平台生图模型/条款未归档；见 L-02 w7_b1 12 条 BLOCKED）',
        })
        print('OK', name, im.size, p1.stat().st_size)
    (OUT2 / 'capsule-manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    shutil.copy2(OUT2 / 'capsule-manifest.json', OUT1 / 'capsule-manifest.json')

    # 预览联系表（960×??）便于复核
    thumbs = []
    for name, im, label, dims, source, note in items:
        im2 = im.convert('RGB')
        im2.thumbnail((460, 300), Image.LANCZOS)
        thumbs.append((name, im2.copy()))
    cols = 2
    rows = (len(thumbs) + 1) // 2
    sheet = Image.new('RGB', (960, rows * 330), (16, 20, 26))
    ds = ImageDraw.Draw(sheet)
    fsmall = font(18)
    for i, (name, im2) in enumerate(thumbs):
        cx = (i % cols) * 480 + 10
        cy = (i // cols) * 330 + 10
        sheet.paste(im2, (cx, cy))
        ds.text((cx, cy + im2.size[1] + 6), name, font=fsmall, fill=(220, 210, 190))
    sheet.save(OUT2 / 'capsule-contact-sheet.png', 'PNG')
    shutil.copy2(OUT2 / 'capsule-contact-sheet.png', OUT1 / 'capsule-contact-sheet.png')
    print('contact sheet ->', OUT2 / 'capsule-contact-sheet.png')


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--src', default='/tmp/w7f2-src')
    a = ap.parse_args()
    make_capsules(pathlib.Path(a.src))
