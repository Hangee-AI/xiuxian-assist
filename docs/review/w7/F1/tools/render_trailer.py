#!/usr/bin/env python3
"""Render W7-F1 60s trailer frames (1920x1080 and 1080x1920) with PIL.

- Real gameplay clips (pre-processed from live v0.4.0 recordings)
- B1 key art, B2 illustrations, B3 portraits
- Baked bilingual title cards/slogans; dialogue lines are delivered as
  selectable Chinese/English soft subtitle tracks (separate SRT + mux).
"""
import os, subprocess, sys, math, json
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
import numpy as np

ROOT = '/workspace'
B1 = f'{ROOT}/assets/b1/public/assets/art/w7'
B2 = f'{ROOT}/assets/b2/public/assets/cg'
B3 = f'{ROOT}/assets/b3/public/assets/npc/w7'
CLIPS = f'{ROOT}/work/shots'

SERIF_B = '/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc'
SERIF_R = '/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc'
LATIN_B = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'
LATIN_R = '/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf'

# timeline: id -> (start, end, kind, note)
SHOTS = [
    ('S01', 0.0,  3.2,  'still',   'B1 keyart-title'),
    ('S02', 3.2,  7.8,  'clip',    'duel'),
    ('S03', 7.8,  12.0, 'clip',    'event'),
    ('S04', 12.0, 15.8, 'clip',    'ledger'),
    ('S05', 15.8, 19.8, 'clip',    'break'),
    ('S06', 19.8, 23.4, 'clip',    'trib'),
    ('S07', 23.4, 26.6, 'clip',    'yujian'),
    ('S08', 26.6, 30.0, 'clip',    'shijing'),
    ('S09', 30.0, 34.6, 'comp',    'e18+aheng'),
    ('S10', 34.6, 39.2, 'comp',    'e22+shen'),
    ('S11', 39.2, 43.8, 'comp',    'e21+jiangyi'),
    ('S12', 43.8, 50.0, 'montage', 'e19/e20/e12/e30'),
    ('S13', 50.0, 54.4, 'clip',    'ending'),
    ('S14', 54.4, 57.6, 'still',   'e27+slogan'),
    ('S15', 57.6, 60.0, 'still',   'endcard'),
]

LABELS = {
    'S01': 'W7-B1 主视觉',
    'S02': '实机 v0.4.0 · 存档布景',
    'S03': '实机 v0.4.0 · 存档布景',
    'S04': '实机 v0.4.0 · 存档布景',
    'S05': '实机 v0.4.0 · 存档布景',
    'S06': '实机 v0.4.0 · 存档布景',
    'S07': '实机 v0.4.0 · 3D {src}→{dst} 上采样',
    'S08': '实机 v0.4.0 · 3D {src}→{dst} 上采样',
    'S09': 'W7-B2 插画 · W7-B3 立绘',
    'S10': 'W7-B2 插画 · W7-B3 立绘',
    'S11': 'W7-B2 插画 · W7-B3 立绘',
    'S12': 'W7-B2 高光插画',
    'S13': '实机 v0.4.0 · 结局 · 存档布景',
    'S14': 'W7-B2 插画',
    'S15': 'W7-B1 主视觉',
}

PAPER = (238, 232, 216, 255)
GOLD = (212, 178, 112, 255)
MUTED = (180, 172, 152, 255)

_font_cache = {}

def font(path, size, index=0):
    k = (path, size, index)
    if k not in _font_cache:
        _font_cache[k] = ImageFont.truetype(path, size, index=index)
    return _font_cache[k]

def cfont(size, bold=True):
    return font(SERIF_B if bold else SERIF_R, size, index=2)

def lfont(size, bold=False):
    return font(LATIN_B if bold else LATIN_R, size, index=0)


def fit_cover(im, W, H):
    iw, ih = im.size
    s = max(W / iw, H / ih)
    nw, nh = int(math.ceil(iw * s)), int(math.ceil(ih * s))
    im2 = im.resize((nw, nh), Image.LANCZOS)
    x = (nw - W) // 2
    y = (nh - H) // 2
    return im2.crop((x, y, x + W, y + H))


def add_shadow_portrait(p, h, side, canvas_w):
    """Return (rgba portrait, x, y) with soft shadow handled by caller."""
    ow, oh = p.size
    scale = h / oh
    nw, nh = int(round(ow * scale)), int(round(oh * scale))
    return p.resize((nw, nh), Image.LANCZOS)


def make_h_composite(bg_path, portrait_path=None, side='right', dim=0.10, pheight=920, py=None):
    W, H = 1920, 1080
    bg = Image.open(bg_path).convert('RGB')
    base = fit_cover(bg, W, H).convert('RGBA')
    if dim:
        ov = Image.new('RGBA', (W, H), (0, 0, 0, int(255 * dim)))
        base = Image.alpha_composite(base, ov)
    if portrait_path:
        p = Image.open(portrait_path).convert('RGBA')
        p = add_shadow_portrait(p, pheight, side, W)
        # shadow layer
        alpha = p.getchannel('A')
        shadow = Image.new('RGBA', p.size, (0, 0, 0, 0))
        shadow.putalpha(alpha.point(lambda a: int(a * 0.55)))
        shadow = shadow.filter(ImageFilter.GaussianBlur(18))
        x = (W - p.width - 70) if side == 'right' else 70
        y = (H - p.height - 8) if py is None else py
        base.alpha_composite(shadow, (x + 8, y + 14))
        base.alpha_composite(p, (x, y))
    # bottom gradient for safety
    grad = Image.new('RGBA', (1, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(grad)
    for yy in range(H):
        u = max(0.0, (yy - H * 0.65) / (H * 0.35))
        gd.point((0, yy), fill=(0, 0, 0, int(110 * u * u)))
    grad = grad.resize((W, H))
    base = Image.alpha_composite(base, grad)
    return base.convert('RGB')


def make_v_composite(bg_path, portrait_path=None, side='right', pheight=720, py=820):
    W, H = 1080, 1920
    src = Image.open(bg_path).convert('RGB')
    bg = fit_cover(src, W, H).filter(ImageFilter.GaussianBlur(26))
    bg = ImageEnhance.Brightness(bg).enhance(0.30).convert('RGBA')
    # vignette-ish dark overlay
    bg = Image.alpha_composite(bg, Image.new('RGBA', (W, H), (0, 0, 0, 60)))
    # 16:9 panel
    pw, ph = 1080, 608
    panel = src.resize((pw, ph), Image.LANCZOS).convert('RGBA')
    # soft fade top/bottom edges
    mask = Image.new('L', (pw, ph), 255)
    md = ImageDraw.Draw(mask)
    for yy in range(26):
        md.line([(0, yy), (pw, yy)], fill=int(255 * yy / 26))
        md.line([(0, ph - 1 - yy), (pw, ph - 1 - yy)], fill=int(255 * yy / 26))
    panel.putalpha(mask)
    py_panel = 430
    # panel shadow
    sh = Image.new('RGBA', (pw + 60, ph + 60), (0, 0, 0, 0))
    sh.paste((0, 0, 0, 150), (30, 30, 30 + pw, 30 + ph))
    sh = sh.filter(ImageFilter.GaussianBlur(14))
    bg.alpha_composite(sh, (-30, py_panel - 30))
    bg.alpha_composite(panel, (0, py_panel))
    if portrait_path:
        p = Image.open(portrait_path).convert('RGBA')
        p = add_shadow_portrait(p, pheight, side, W)
        alpha = p.getchannel('A')
        shadow = Image.new('RGBA', p.size, (0, 0, 0, 0))
        shadow.putalpha(alpha.point(lambda a: int(a * 0.6)))
        shadow = shadow.filter(ImageFilter.GaussianBlur(20))
        x = (W - p.width - 46) if side == 'right' else 46
        bg.alpha_composite(shadow, (x + 8, py + 16))
        bg.alpha_composite(p, (x, py))
    # bottom/edge gradients
    grad = Image.new('RGBA', (1, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(grad)
    for yy in range(H):
        u = max(0.0, (yy - H * 0.55) / (H * 0.45))
        gd.point((0, yy), fill=(0, 0, 0, int(170 * u * u)))
    grad = grad.resize((W, H))
    bg = Image.alpha_composite(bg, grad)
    return bg.convert('RGB')


def make_v_panel_only(img_path):
    """Vertical layout for montage images (no portrait): blurred bg + 16:9 panel."""
    W, H = 1080, 1920
    src = Image.open(img_path).convert('RGB')
    bg = fit_cover(src, W, H).filter(ImageFilter.GaussianBlur(26))
    bg = ImageEnhance.Brightness(bg).enhance(0.28).convert('RGBA')
    bg = Image.alpha_composite(bg, Image.new('RGBA', (W, H), (0, 0, 0, 70)))
    pw, ph = 1080, 608
    panel = src.resize((pw, ph), Image.LANCZOS).convert('RGBA')
    mask = Image.new('L', (pw, ph), 255)
    md = ImageDraw.Draw(mask)
    for yy in range(26):
        md.line([(0, yy), (pw, yy)], fill=int(255 * yy / 26))
        md.line([(0, ph - 1 - yy), (pw, ph - 1 - yy)], fill=int(255 * yy / 26))
    panel.putalpha(mask)
    py_panel = 560
    sh = Image.new('RGBA', (pw + 60, ph + 60), (0, 0, 0, 0))
    sh.paste((0, 0, 0, 140), (30, 30, 30 + pw, 30 + ph))
    sh = sh.filter(ImageFilter.GaussianBlur(14))
    bg.alpha_composite(sh, (-30, py_panel - 30))
    bg.alpha_composite(panel, (0, py_panel))
    grad = Image.new('RGBA', (1, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(grad)
    for yy in range(H):
        u = max(0.0, (yy - H * 0.55) / (H * 0.45))
        gd.point((0, yy), fill=(0, 0, 0, int(170 * u * u)))
    bg = Image.alpha_composite(bg, grad.resize((W, H)))
    return bg.convert('RGB')


def ken_burns(img, u, W, H, z0=1.0, z1=1.06, px=0.0, py=0.0):
    z = z0 + (z1 - z0) * u
    iw, ih = img.size
    cw, ch = iw / z, ih / z
    cx = iw / 2 + px * (u - 0.5) * iw
    cy = ih / 2 + py * (u - 0.5) * ih
    x0 = max(0.0, min(iw - cw, cx - cw / 2))
    y0 = max(0.0, min(ih - ch, cy - ch / 2))
    box = (x0, y0, x0 + cw, y0 + ch)
    return img.resize((W, H), Image.BILINEAR, box=box)


def spaced_text(draw, center_x, y, text, fnt, fill, gap=18, anchor_y='a', stroke=3, stroke_fill=(0, 0, 0, 200)):
    # measure
    widths = [draw.textlength(ch, font=fnt) for ch in text]
    total = sum(widths) + gap * (len(text) - 1)
    x = center_x - total / 2
    for ch, w in zip(text, widths):
        draw.text((x, y), ch, font=fnt, fill=fill, anchor='l' + anchor_y,
                  stroke_width=stroke, stroke_fill=stroke_fill)
        x += w + gap


def text_center(draw, x, y, text, fnt, fill, stroke=2, stroke_fill=(0, 0, 0, 190)):
    draw.text((x, y), text, font=fnt, fill=fill, anchor='mm',
              stroke_width=stroke, stroke_fill=stroke_fill)


def build_opening_overlay(orient):
    W, H = (1920, 1080) if orient == 'H' else (1080, 1920)
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    # subtle left/top text shadow gradient
    if orient == 'H':
        grad = Image.new('RGBA', (900, H), (0, 0, 0, 0))
        gd = ImageDraw.Draw(grad)
        for xx in range(900):
            a = int(178 * (1 - xx / 900) ** 1.55)
            gd.line([(xx, 0), (xx, H)], fill=(0, 0, 0, a))
        ov = Image.alpha_composite(ov, Image.new('RGBA', (W, H), (0, 0, 0, 0)))
        tmp = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        tmp.alpha_composite(grad, (0, 0))
        ov = Image.alpha_composite(ov, tmp)
        d = ImageDraw.Draw(ov)
        spaced_text(d, 530, 130, '灵墟', cfont(200), PAPER, gap=28, anchor_y='a', stroke=4)
        spaced_text(d, 530, 400, 'LINGXU', lfont(42, True), GOLD, gap=16, anchor_y='a', stroke=2)
        d.line([(150, 478), (910, 478)], fill=(212, 178, 112, 150), width=2)
        text_center(d, 530, 570, '你只有一辈子。', cfont(80), PAPER, stroke=4)
        text_center(d, 530, 676, 'You only get one life.', lfont(34), MUTED, stroke=2)
    else:
        tmp = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        gd = ImageDraw.Draw(tmp)
        for yy in range(780):
            a = int(195 * (1 - yy / 780) ** 1.35)
            gd.line([(0, yy), (W, yy)], fill=(0, 0, 0, a))
        ov = Image.alpha_composite(ov, tmp)
        d = ImageDraw.Draw(ov)
        spaced_text(d, 540, 130, '灵墟', cfont(176), PAPER, gap=26, anchor_y='a', stroke=4)
        spaced_text(d, 540, 356, 'LINGXU', lfont(36, True), GOLD, gap=14, anchor_y='a', stroke=2)
        d.line([(260, 424), (820, 424)], fill=(212, 178, 112, 150), width=2)
        text_center(d, 540, 520, '你只有一辈子。', cfont(74), PAPER, stroke=4)
        text_center(d, 540, 615, 'You only get one life.', lfont(30), MUTED, stroke=2)
    return ov


def build_slogan_overlay(orient):
    W, H = (1920, 1080) if orient == 'H' else (1080, 1920)
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    if orient == 'H':
        text_center(d, 960, 385, '你只有一辈子。', cfont(108), PAPER, stroke=4)
        text_center(d, 960, 535, '每一笔，都算数。', cfont(108), GOLD, stroke=4)
        d.line([(720, 630), (1200, 630)], fill=(212, 178, 112, 140), width=2)
        text_center(d, 960, 690, 'One life. Every choice counts.', lfont(36), MUTED, stroke=2)
    else:
        text_center(d, 540, 620, '你只有一辈子。', cfont(94), PAPER, stroke=4)
        text_center(d, 540, 760, '每一笔，都算数。', cfont(94), GOLD, stroke=4)
        d.line([(290, 850), (790, 850)], fill=(212, 178, 112, 140), width=2)
        text_center(d, 540, 910, 'One life. Every choice counts.', lfont(30), MUTED, stroke=2)
    return ov


def build_endcard_overlay(orient):
    W, H = (1920, 1080) if orient == 'H' else (1080, 1920)
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    if orient == 'H':
        spaced_text(d, 960, 85, '灵墟', cfont(176), PAPER, gap=28, anchor_y='a', stroke=4)
        spaced_text(d, 960, 342, 'LINGXU', lfont(38, True), GOLD, gap=14, anchor_y='a', stroke=2)
        d.line([(760, 408), (1160, 408)], fill=(212, 178, 112, 150), width=2)
        text_center(d, 960, 485, '一世的账本 · 修仙人生叙事 RPG', cfont(38), PAPER, stroke=2)
        text_center(d, 960, 705, '简体中文 · 单人 · 离线 · 12+', cfont(28), MUTED, stroke=2)
        text_center(d, 960, 770, '网页试玩现已开放 · v0.4.0', cfont(34), GOLD, stroke=2)
        text_center(d, 960, 940, '实机画面 v0.4.0  ｜  主视觉 W7-B1  ｜  插画 W7-B2  ｜  立绘 W7-B3  ｜  音乐 W7-C1/C2',
                    cfont(20, False), (168, 162, 146, 255), stroke=1)
    else:
        spaced_text(d, 540, 330, '灵墟', cfont(168), PAPER, gap=26, anchor_y='a', stroke=4)
        spaced_text(d, 540, 548, 'LINGXU', lfont(36, True), GOLD, gap=14, anchor_y='a', stroke=2)
        d.line([(300, 612), (780, 612)], fill=(212, 178, 112, 150), width=2)
        text_center(d, 540, 690, '一世的账本', cfont(40), PAPER, stroke=2)
        text_center(d, 540, 752, '修仙人生叙事 RPG', cfont(32), MUTED, stroke=2)
        text_center(d, 540, 1135, '简体中文 · 单人 · 离线 · 12+', cfont(27), MUTED, stroke=2)
        text_center(d, 540, 1205, '网页试玩现已开放 · v0.4.0', cfont(34), GOLD, stroke=2)
        text_center(d, 540, 1620, '实机画面 v0.4.0 ｜ 主视觉 W7-B1', cfont(21, False), (168, 162, 146, 255), stroke=1)
        text_center(d, 540, 1662, '插画 W7-B2 ｜ 立绘 W7-B3 ｜ 音乐 W7-C1/C2', cfont(21, False), (168, 162, 146, 255), stroke=1)
    return ov


def build_label(text, W, H):
    f = cfont(22, False)
    tmp = Image.new('RGBA', (10, 10))
    d = ImageDraw.Draw(tmp)
    tw = d.textlength(text, font=f)
    pad_x, pad_y = 14, 8
    lw, lh = int(tw + pad_x * 2), 40
    lab = Image.new('RGBA', (lw, lh), (0, 0, 0, 0))
    ld = ImageDraw.Draw(lab)
    ld.rounded_rectangle([0, 0, lw - 1, lh - 1], radius=8, fill=(8, 10, 14, 172),
                         outline=(212, 178, 112, 70), width=1)
    ld.text((pad_x, lh // 2), text, font=f, fill=(232, 226, 210, 238), anchor='lm')
    return lab


def build_vignette(W, H, strength=0.22):
    y, x = np.ogrid[:H, :W]
    cx, cy = W / 2, H / 2
    d = np.sqrt(((x - cx) / (W * 0.62)) ** 2 + ((y - cy) / (H * 0.62)) ** 2)
    v = np.clip((d - 0.42) / 0.72, 0, 1) ** 1.7
    alpha = (v * 255 * strength / 0.22).astype(np.uint8)
    return Image.fromarray(alpha, 'L')


class ClipReader:
    def __init__(self, path, W, H):
        self.W, self.H = W, H
        self.size = W * H * 3
        self.p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-i', path,
                                   '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                                  stdout=subprocess.PIPE)
        self.last = None
        self.done = False

    def next(self):
        if self.done:
            return self.last
        data = self.p.stdout.read(self.size)
        if len(data) < self.size:
            self.done = True
            try:
                self.p.stdout.close()
            except Exception:
                pass
            return self.last
        im = Image.frombytes('RGB', (self.W, self.H), data)
        self.last = im
        return im

    def close(self):
        try:
            self.p.kill()
        except Exception:
            pass
        try:
            self.p.stdout.close()
        except Exception:
            pass


def build_shot_resources(orient, shot):
    sid, st, en, kind, note = shot
    W, H = (1920, 1080) if orient == 'H' else (1080, 1920)
    res = {'kind': kind, 'sid': sid, 'dur': en - st}
    if kind == 'clip':
        path = f'{CLIPS}/{orient}/{sid}.mp4'
        res['path'] = path
        return res
    if sid == 'S01':
        key = 'keyart-title-16x9.jpg' if orient == 'H' else 'keyart-title-9x16.jpg'
        im = Image.open(f'{B1}/{key}').convert('RGB')
        res['img'] = fit_cover(im, W, H)
        res['overlay'] = build_opening_overlay(orient)
        res['ov_fade'] = (0.15, 0.95)
        return res
    if sid == 'S09':
        if orient == 'H':
            res['img'] = make_h_composite(f'{B2}/w7-e18.jpg', f'{B3}/aheng-xiao.png', 'right', 0.08, 930)
        else:
            res['img'] = make_v_composite(f'{B2}/w7-e18.jpg', f'{B3}/aheng-xiao.png', 'right', 720, 800)
        return res
    if sid == 'S10':
        if orient == 'H':
            res['img'] = make_h_composite(f'{B2}/w7-e22.jpg', f'{B3}/shen.png', 'left', 0.08, 930)
        else:
            res['img'] = make_v_composite(f'{B2}/w7-e22.jpg', f'{B3}/shen.png', 'left', 720, 800)
        return res
    if sid == 'S11':
        if orient == 'H':
            res['img'] = make_h_composite(f'{B2}/w7-e21.jpg', f'{B3}/jiangyi.png', 'right', 0.05, 880, 190)
        else:
            res['img'] = make_v_composite(f'{B2}/w7-e21.jpg', f'{B3}/jiangyi.png', 'right', 700, 815)
        return res
    if sid == 'S12':
        names = ['w7-e19.jpg', 'w7-e20.jpg', 'w7-e12.jpg', 'w7-e30.jpg']
        res['subs'] = []
        if orient == 'H':
            for n in names:
                res['subs'].append(fit_cover(Image.open(f'{B2}/{n}').convert('RGB'), W, H))
        else:
            for n in names:
                res['subs'].append(make_v_panel_only(f'{B2}/{n}'))
        return res
    if sid == 'S14':
        im = Image.open(f'{B2}/w7-e27.jpg').convert('RGB')
        im = fit_cover(im, W, H)
        im = ImageEnhance.Brightness(im).enhance(0.52)
        im = ImageEnhance.Color(im).enhance(0.9)
        # dark overlay
        dark = Image.new('RGBA', (W, H), (6, 8, 12, 120))
        im = Image.alpha_composite(im.convert('RGBA'), dark).convert('RGB')
        res['img'] = im
        res['overlay'] = build_slogan_overlay(orient)
        res['ov_fade'] = (0.10, 0.55)
        return res
    if sid == 'S15':
        key = 'keyart-title-16x9.jpg' if orient == 'H' else 'keyart-title-9x16.jpg'
        im = fit_cover(Image.open(f'{B1}/{key}').convert('RGB'), W, H)
        im = ImageEnhance.Brightness(im).enhance(0.38)
        im = ImageEnhance.Color(im).enhance(0.85)
        dark = Image.new('RGBA', (W, H), (6, 8, 12, 105))
        im = Image.alpha_composite(im.convert('RGBA'), dark).convert('RGB')
        res['img'] = im
        res['overlay'] = build_endcard_overlay(orient)
        res['ov_fade'] = (0.12, 0.55)
        return res
    raise ValueError(sid)


def render(orient, preview_times=None, out_path=None):
    W, H = (1920, 1080) if orient == 'H' else (1080, 1920)
    vign = build_vignette(W, H, 0.20)
    black = Image.new('RGB', (W, H), (0, 0, 0))
    white = Image.new('RGB', (W, H), (250, 248, 242))
    # frames flash windows (global t, duration, strength)
    flashes = [(3.2, 0.32, 0.55), (15.8, 0.20, 0.38), (43.8, 0.26, 0.55), (50.0, 0.30, 0.45)]
    dips = [(54.4, 0.35, 0.75), (57.6, 0.32, 0.65), (0.0, 0.35, 0.0)]

    encoder = None
    if out_path:
        cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24',
               '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-an', '-c:v', 'libx264',
               '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p',
               '-movflags', '+faststart', out_path]
        encoder = subprocess.Popen(cmd, stdin=subprocess.PIPE)

    labels = {}
    for sid, st, en, kind, note in SHOTS:
        if sid in LABELS:
            txt = LABELS[sid].format(src='960×540' if orient == 'H' else '630×1120',
                                     dst='1920×1080' if orient == 'H' else '1080×1920')
            labels[sid] = build_label(txt, W, H)

    frame_idx = 0
    for shot in SHOTS:
        sid, st, en, kind, note = shot
        dur = en - st
        nframes = int(round(dur * 30))
        res = build_shot_resources(orient, shot)
        reader = ClipReader(res['path'], W, H) if kind == 'clip' else None
        label = labels.get(sid)
        lx, ly = 26, 24
        for k in range(nframes):
            tl = k / 30.0
            tg = st + tl
            u = tl / dur if dur > 0 else 0
            if frame_idx % 30 == 0 and preview_times is None and nframes > 0:
                pass
            # base frame
            if kind == 'clip':
                im = reader.next()
                if im is None:
                    im = res.get('_last')
                res['_last'] = im
                im = im.copy()
            elif kind == 'still':
                im = ken_burns(res['img'], u, W, H, 1.01, 1.06, px=0.03, py=0.02)
            elif kind == 'comp':
                im = ken_burns(res['img'], u, W, H, 1.02, 1.07, px=0.02, py=0.015)
            elif kind == 'montage':
                sub_idx = min(3, int(tl / (dur / 4)))
                sub_u = (tl - sub_idx * (dur / 4)) / (dur / 4)
                im = ken_burns(res['subs'][sub_idx], sub_u, W, H, 1.02, 1.06, px=0.02, py=0.01)
            else:
                im = black.copy()
            # vignette
            im = Image.composite(black, im, vign)
            # label
            if label is not None:
                im.paste(label, (lx, ly), label)
            # baked text overlay with fade
            if 'overlay' in res:
                a0, a1 = res['ov_fade']
                if tl < a1:
                    a = max(0.0, (tl - a0) / (a1 - a0))
                    ov = res['overlay']
                    alpha = ov.getchannel('A').point(lambda v: int(v * a))
                    ov2 = ov.copy()
                    ov2.putalpha(alpha)
                    im.paste(ov2, (0, 0), ov2)
                else:
                    im.paste(res['overlay'], (0, 0), res['overlay'])
            # flashes / dips
            for ft, fd, fs in flashes:
                if ft <= tg < ft + fd:
                    a = fs * (1 - (tg - ft) / fd) ** 2
                    im = Image.blend(im, white, a)
            for dt, dd, ds in dips:
                if dt <= tg < dt + dd:
                    a = ds * (1 - (tg - dt) / dd)
                    im = Image.blend(im, black, a)
            # global fade in / out
            if tg < 0.35:
                im = Image.blend(black, im, tg / 0.35)
            if tg > 59.45:
                a = max(0.0, (60.0 - tg) / 0.55)
                im = Image.blend(black, im, a)
            # output
            if preview_times is not None:
                for pt in preview_times:
                    if abs(tg - pt) < 1.0 / 60:
                        im.save(f'{ROOT}/work/preview/{orient}_{sid}_{pt:.1f}.jpg', quality=88)
            else:
                encoder.stdin.write(im.tobytes())
            frame_idx += 1
        if reader:
            reader.close()
    if encoder:
        encoder.stdin.close()
        rc = encoder.wait()
        print('encoded', orient, out_path, 'rc', rc, 'frames', frame_idx)


if __name__ == '__main__':
    os.makedirs(f'{ROOT}/work/preview', exist_ok=True)
    mode = sys.argv[1] if len(sys.argv) > 1 else 'preview'
    orient = sys.argv[2] if len(sys.argv) > 2 else 'H'
    if mode == 'preview':
        times = [0.5, 2.5, 5.0, 10.0, 14.0, 17.5, 21.0, 25.0, 28.5, 32.0, 37.0, 41.0, 45.0, 48.5, 52.0, 56.0, 59.0]
        render(orient, preview_times=times)
    else:
        out = sys.argv[3] if len(sys.argv) > 3 else f'{ROOT}/work/video_{orient}.mp4'
        render(orient, out_path=out)
