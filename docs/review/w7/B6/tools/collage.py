#!/usr/bin/env python3
from PIL import Image, ImageDraw, ImageFont
import os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SCENES = [
    ('back', '后山 · 山坳'),
    ('abyss', '心渊 · 守塔人'),
    ('grove', '雾林 · 听雾'),
    ('burn', '烬灯 · 长明'),
    ('deep', '后山深处 · 石阵'),
]
W, H = 720, 450
M = 24
TOP = 64
LBL = 36
TITLE = 'W7-B6 后山五景画质升级 · 0.4.0（before） vs W7-B6（after） · 1440×900'
font_title = ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc', 26)
font_lbl = ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc', 20)
out_w = W * 2 + M * 3
out_h = TOP + len(SCENES) * (H + LBL) + M
canvas = Image.new('RGB', (out_w, out_h), (8, 12, 18))
d = ImageDraw.Draw(canvas)
d.text((M, 18), TITLE, font=font_title, fill=(242, 230, 201))
for i, (sc, name) in enumerate(SCENES):
    y = TOP + i * (H + LBL)
    d.text((M, y + 4), f'{name} · before（0.4.0）', font=font_lbl, fill=(201, 168, 106))
    d.text((M + W + M, y + 4), f'{name} · after（W7-B6）', font=font_lbl, fill=(240, 215, 154))
    b = Image.open(os.path.join(ROOT, 'before', f'before-{sc}-1440x900.png')).convert('RGB').resize((W, H), Image.LANCZOS)
    a = Image.open(os.path.join(ROOT, 'after', f'after-{sc}-1440x900.png')).convert('RGB').resize((W, H), Image.LANCZOS)
    canvas.paste(b, (M, y + LBL - 4))
    canvas.paste(a, (M + W + M, y + LBL - 4))
outp = os.path.join(ROOT, 'compare-0.4.0-vs-W7-B6.jpg')
canvas.save(outp, quality=90, optimize=True)
print('wrote', outp, canvas.size, os.path.getsize(outp))
