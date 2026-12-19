#!/usr/bin/env python3
"""W8-B1 · 1.0 主预告片（16:9 56s / 9:16 30s）构建脚本。

用法（在仓库根目录）：python3 deliver/W8-B1/build_trailer.py
输出：docs/store/trailer/*.mp4 / cover-*.jpg / SHOTLIST-*.md/.csv
依赖：python3 + Pillow + numpy + ffmpeg；字体 Noto Serif CJK SC（OFL）。
只用仓库内 W7 素材（W7-B1/B2/B3/B5/B8 图与 C1/C2/C3 音频）+ 1.0.0-rc.1 实机截图；
不访问网络，不改 src/ 与任何源素材。
"""
from __future__ import annotations

import csv
import math
import os
import shutil
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "docs/store/trailer"
SRC = ROOT / "deliver/W8-B1/sources"
GALLERY = ROOT / "docs/packaging/W7-gallery"
IMG = ROOT / "docs/store/img"
CG = ROOT / "public/assets/cg"
NPC = ROOT / "public/assets/npc/w7"
ART = ROOT / "public/assets/art/w7"
BGM = ROOT / "public/assets/voice/bgm"
SFX = ROOT / "public/assets/voice/sfx"

FONT_BOLD = "/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc"
FONT_REG = "/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc"
FONT_INDEX_SC = 2
FPS = 30
SR = 48000

CREAM = (242, 234, 216)
GOLD = (232, 201, 138)
DIM = (200, 191, 174)
INK = (6, 8, 14)


def font(size: int, bold: bool = True) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(FONT_BOLD if bold else FONT_REG, size, index=FONT_INDEX_SC)


def fit_cover(im: Image.Image, w: int, h: int) -> Image.Image:
    im = im.convert("RGB")
    sw, sh = im.size
    scale = max(w / sw, h / sh)
    nw, nh = math.ceil(sw * scale), math.ceil(sh * scale)
    im = im.resize((nw, nh), Image.LANCZOS)
    x = (nw - w) // 2
    y = (nh - h) // 2
    return im.crop((x, y, x + w, y + h))


def ease(p: float) -> float:
    p = max(0.0, min(1.0, p))
    return p * p * (3 - 2 * p)


def ken_burns(src: Image.Image, W: int, H: int, p: float, zoom_end: float = 1.06,
              pan_x: float = 0.0, pan_y: float = 0.0) -> Image.Image:
    """src 先放大 8% 作安全边，再按进度做轻微推拉/平移。"""
    if not hasattr(ken_burns, "_cache"):
        ken_burns._cache = {}
    key = (id(src), W, H)
    base = ken_burns._cache.get(key)
    if base is None:
        base = fit_cover(src, int(W * 1.08), int(H * 1.08))
        ken_burns._cache[key] = base
    e = ease(p)
    z = 1.0 + (zoom_end - 1.0) * e
    cw, ch = base.width / z, base.height / z
    cx_frac = 0.5 + pan_x * (e - 0.5) * 0.5
    cy_frac = 0.5 + pan_y * (e - 0.5) * 0.5
    x0 = (base.width - cw) * max(0.0, min(1.0, cx_frac))
    y0 = (base.height - ch) * max(0.0, min(1.0, cy_frac))
    return base.crop((int(x0), int(y0), int(x0 + cw), int(y0 + ch))).resize((W, H), Image.LANCZOS)


def draw_centered_lines(draw: ImageDraw.ImageDraw, cx: int, cy: int, lines: list[str],
                        fnt: ImageFont.FreeTypeFont, fill, stroke_fill=(4, 6, 10),
                        stroke_width: int = 3, gap: int = 14):
    ascent, descent = fnt.getmetrics()
    lh = ascent + descent
    total = len(lines) * lh + (len(lines) - 1) * gap
    y = cy - total / 2
    for line in lines:
        bbox = draw.textbbox((0, 0), line, font=fnt, stroke_width=stroke_width)
        w = bbox[2] - bbox[0]
        x = cx - w / 2 - bbox[0]
        draw.text((x, y - bbox[1]), line, font=fnt, fill=fill, stroke_width=stroke_width, stroke_fill=stroke_fill)
        y += lh + gap


def draw_tracked(draw: ImageDraw.ImageDraw, cx: int, cy: int, text: str, fnt: ImageFont.FreeTypeFont,
                 fill, tracking: int = 10, stroke_width: int = 2, stroke_fill=(4, 6, 10)):
    widths = []
    for ch in text:
        b = draw.textbbox((0, 0), ch, font=fnt)
        widths.append(b[2] - b[0])
    total = sum(widths) + tracking * (len(text) - 1)
    x = cx - total / 2
    ascent, descent = fnt.getmetrics()
    for ch, w in zip(text, widths):
        draw.text((x, cy - (ascent + descent) / 2), ch, font=fnt, fill=fill,
                  stroke_width=stroke_width, stroke_fill=stroke_fill)
        x += w + tracking


def make_gradient(W: int, H: int, vertical: bool) -> Image.Image:
    g = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(g)
    if not vertical:
        for y in range(H):
            a = 0
            if y > H * 0.62:
                a = int(185 * ((y - H * 0.62) / (H * 0.38)) ** 1.1)
            if y < H * 0.16:
                a = max(a, int(120 * (1 - y / (H * 0.16))))
            if a:
                d.line([(0, y), (W, y)], fill=(3, 5, 9, a))
    else:
        for y in range(H):
            a = 0
            if y < H * 0.24:
                a = int(190 * (1 - y / (H * 0.24)))
            if y > H * 0.64:
                a = max(a, int(205 * ((y - H * 0.64) / (H * 0.36)) ** 1.1))
            if a:
                d.line([(0, y), (W, y)], fill=(3, 5, 9, a))
    return g


def make_text_layer_h(shot: dict) -> Image.Image:
    W, H = 1920, 1080
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    layout = shot.get("layout", "subtitle")
    if layout == "title_hook":
        f_title = font(196)
        draw_centered_lines(d, 330, 270, ["灵墟"], f_title, GOLD, stroke_width=6)
        draw_tracked(d, 330, 420, "LINGXU", font(52), CREAM, tracking=14)
        draw_centered_lines(d, W // 2, 930, ["你只有一辈子。"], font(76), CREAM, stroke_width=4)
        draw_centered_lines(d, W // 2, 1010, ["一世的账本 · 修仙人生叙事 RPG"], font(34, False), DIM, stroke_width=2)
        d.text((W - 96, 78), "1.0 正式版", font=font(34, False), fill=GOLD, anchor="ra",
               stroke_width=2, stroke_fill=(4, 6, 10))
        return layer
    if layout == "endcard":
        # 压暗底图
        shade = Image.new("RGBA", (W, H), (4, 6, 10, 150))
        layer.alpha_composite(shade)
        d = ImageDraw.Draw(layer)
        draw_centered_lines(d, W // 2, 255, ["灵墟"], font(184), GOLD, stroke_width=6)
        draw_tracked(d, W // 2, 392, "LINGXU", font(50), CREAM, tracking=14)
        draw_centered_lines(d, W // 2, 470, ["一世的账本 · 修仙人生叙事 RPG"], font(42, False), CREAM, stroke_width=2)
        d.line([(760, 520), (1160, 520)], fill=(232, 201, 138, 160), width=2)
        draw_centered_lines(d, W // 2, 600, ["755 张事件卡 · 约 38.6 万字 · 12 类结局"], font(52), CREAM, stroke_width=3)
        draw_centered_lines(d, W // 2, 700, ["简体中文 · 单人 · 离线 · 12+ · 1.0 正式版"], font(40, False), GOLD, stroke_width=2)
        draw_centered_lines(d, W // 2, 960,
                            ["AI 辅助美术（人工筛选/修整）· 程序化音效 · 原创文本"],
                            font(30, False), DIM, stroke_width=2)
        return layer
    # standard subtitle
    sub = shot.get("subtitle") or shot.get("sub", "")
    lines = sub.split("\n") if sub else []
    if lines:
        size = shot.get("sub_size", 58)
        draw_centered_lines(d, W // 2, 950, lines, font(size), CREAM, stroke_width=4, gap=16)
    small = shot.get("small")
    if small:
        draw_centered_lines(d, W // 2, 1028, [small], font(30, False), DIM, stroke_width=2)
    return layer


def vertical_base(src: Image.Image, src_kind: str) -> Image.Image:
    """1080x1920 画布：虚化压暗底 + 居中 16:9 画框（1000x563）。"""
    W, H = 1080, 1920
    bg = fit_cover(src, W, H).filter(ImageFilter.GaussianBlur(26))
    bg = Image.eval(bg, lambda v: int(v * 0.36))
    canvas = bg.convert("RGBA")
    # 画框投影
    fg = fit_cover(src, 1000, 563)
    shadow = Image.new("RGBA", (1080, 600), (0, 0, 0, 0))
    ds = ImageDraw.Draw(shadow)
    ds.rounded_rectangle([(30, 15), (1050, 585)], radius=8, fill=(0, 0, 0, 170))
    shadow = shadow.filter(ImageFilter.GaussianBlur(18))
    canvas.alpha_composite(shadow, (0, 640))
    canvas.paste(fg, (40, 665))
    dd = ImageDraw.Draw(canvas)
    dd.rectangle([(40, 665), (1040, 665 + 563)], outline=(232, 201, 138, 120), width=2)
    return canvas.convert("RGB")


def make_text_layer_v(shot: dict) -> Image.Image:
    W, H = 1080, 1920
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    layout = shot.get("layout", "subtitle")
    if layout == "v_title":
        draw_centered_lines(d, W // 2, 430, ["灵墟"], font(198), GOLD, stroke_width=6)
        draw_tracked(d, W // 2, 620, "LINGXU", font(52), CREAM, tracking=14)
        draw_centered_lines(d, W // 2, 1190, ["你只有一辈子。"], font(78), CREAM, stroke_width=4)
        draw_centered_lines(d, W // 2, 1310, ["一世的账本 · 修仙人生叙事 RPG"], font(36, False), DIM, stroke_width=2)
        draw_centered_lines(d, W // 2, 1700, ["1.0 正式版"], font(38, False), GOLD, stroke_width=2)
        return layer
    if layout == "v_end":
        shade = Image.new("RGBA", (W, H), (4, 6, 10, 140))
        layer.alpha_composite(shade)
        d = ImageDraw.Draw(layer)
        draw_centered_lines(d, W // 2, 380, ["灵墟"], font(176), GOLD, stroke_width=6)
        draw_tracked(d, W // 2, 545, "LINGXU", font(48), CREAM, tracking=14)
        draw_centered_lines(d, W // 2, 640, ["一世的账本 · 修仙人生叙事 RPG"], font(38, False), CREAM, stroke_width=2)
        d.line([(380, 730), (700, 730)], fill=(232, 201, 138, 160), width=2)
        draw_centered_lines(d, W // 2, 820, ["755 张事件卡"], font(52), CREAM, stroke_width=3)
        draw_centered_lines(d, W // 2, 895, ["约 38.6 万字 · 12 类结局"], font(52), CREAM, stroke_width=3)
        draw_centered_lines(d, W // 2, 1050, ["简体中文 · 单人 · 离线 · 12+"], font(40, False), GOLD, stroke_width=2)
        draw_centered_lines(d, W // 2, 1135, ["1.0 正式版"], font(44), GOLD, stroke_width=2)
        draw_centered_lines(d, W // 2, 1560, ["AI 辅助美术（人工筛选/修整）"], font(30, False), DIM, stroke_width=2)
        draw_centered_lines(d, W // 2, 1610, ["程序化音效 · 原创文本"], font(30, False), DIM, stroke_width=2)
        return layer
    sub = shot.get("subtitle") or shot.get("sub", "")
    lines = sub.split("\n") if sub else []
    if lines:
        size = shot.get("sub_size", 66)
        draw_centered_lines(d, W // 2, 360, lines, font(size), CREAM, stroke_width=4, gap=18)
    small = shot.get("small")
    if small:
        draw_centered_lines(d, W // 2, 1350, [small], font(36, False), DIM, stroke_width=2)
    return layer


# ---------------- composite sources ----------------

def compose_character(illu: str, portrait: str, out_path: Path, portrait_h: int = 1010) -> Path:
    W, H = 1920, 1080
    bg = fit_cover(Image.open(ROOT / illu), W, H).convert("RGBA")
    # 右侧压暗渐变
    grad = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(grad)
    for x in range(900, W):
        a = int(150 * ((x - 900) / (W - 900)) ** 1.3)
        gd.line([(x, 0), (x, H)], fill=(4, 6, 10, a))
    bg.alpha_composite(grad)
    p = Image.open(ROOT / portrait).convert("RGBA")
    nh = portrait_h
    nw = int(p.width * nh / p.height)
    p = p.resize((nw, nh), Image.LANCZOS)
    px = W - nw - 96
    py = H - nh - 10
    # soft shadow
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(sh)
    sd.ellipse([(px + 20, H - 90), (px + nw - 20, H + 30)], fill=(0, 0, 0, 170))
    sh = sh.filter(ImageFilter.GaussianBlur(24))
    bg.alpha_composite(sh)
    bg.alpha_composite(p, (px, py))
    bg.convert("RGB").save(out_path, quality=95)
    return out_path


def prepare_transition_frames(mp4: Path, out_dir: Path):
    out_dir.mkdir(parents=True, exist_ok=True)
    for f in out_dir.glob("*.jpg"):
        f.unlink()
    subprocess.run([
        "ffmpeg", "-y", "-v", "error", "-i", str(mp4),
        "-vf", "fps=30", "-q:v", "2", str(out_dir / "f%04d.jpg")
    ], check=True)
    return sorted(out_dir.glob("*.jpg"))


# ---------------- shot definitions ----------------

def build_shot_defs():
    char12 = compose_character("public/assets/cg/w7-e18.jpg", "public/assets/npc/w7/aheng.png",
                               ROOT / "deliver/W8-B1/sources/_comp-e18-aheng.jpg")
    char13 = compose_character("public/assets/cg/w7-e22.jpg", "public/assets/npc/w7/shen.png",
                               ROOT / "deliver/W8-B1/sources/_comp-e22-shen.jpg")
    tx_frames = prepare_transition_frames(SRC / "transition-yujian-1440-1.4s.mp4",
                                          Path("/tmp/w8b1_tx_frames"))

    def img(path, zoom=1.06, pan=(0.0, 0.0), kind="image"):
        return {"kind": kind, "path": str(ROOT / path) if not os.path.isabs(path) else path,
                "zoom": zoom, "pan": pan, "src": path}

    shots_h = [
        dict(id="H01", dur=3.5, layout="title_hook", segs=[img("public/assets/art/w7/keyart-title-16x9.jpg", 1.05)],
             source="W7-B1 keyart-title-16x9", sub="你只有一辈子。", audio="C1 theme 淡入"),
        dict(id="H02", dur=4.0, segs=[img("docs/packaging/W7-gallery/08-cg-e1-16x9.jpg", 1.06)],
             source="W7-gallery 08 CG·山门·叩山门", sub="十六岁上山，寿元有限。", audio="C1 theme + sfx-paper-page"),
        dict(id="H03", dur=3.5, segs=[img("docs/store/img/w7f2-s03-event-1920x1080.png", 1.05, (0.0, -0.2))],
             source="1.0-rc.1 实机 事件卡（W7-F2 S03）", sub="每个选择，都标着价。", audio="C1 theme + sfx-card-flip"),
        dict(id="H04", dur=3.5, segs=[img("docs/store/img/w7f2-s04-ledger-1920x1080.png", 1.05, (0.0, -0.2))],
             source="1.0-rc.1 实机 因果账（W7-F2 S04）", sub="欠下的、答应的，都写进命簿。", audio="C1 theme + sfx-paper-page/seal"),
        dict(id="H05", dur=3.5, segs=[img("docs/store/img/w7f2-s05-echo-1920x1080.png", 1.05, (0.0, -0.2))],
             source="1.0-rc.1 实机 到期回响（W7-F2 S05）", sub="到期的账，自己找上来。", audio="C1 theme→C2 bgm-main 交叉 + sfx-echo"),
        dict(id="H06", dur=3.5, segs=[
                dict(img("docs/store/img/w7f2-s07-duel-1920x1080.png", 1.05), dur=1.2),
                dict(img("docs/store/img/w7f2-s08-craft-1920x1080.png", 1.05), dur=1.2),
                dict(img("docs/packaging/W7-gallery/28-shijing-back-16x9.jpg", 1.05), dur=1.1),
             ],
             source="1.0-rc.1 实机 斗法/丹道 + W7-gallery 后山 3D", sub="剑、丹、符，还有后山。",
             audio="C2 bgm-main + sfx-sword-ring/alchemy-done"),
        dict(id="H07", dur=3.0, segs=[img("docs/packaging/W7-gallery/11-cg-e19-16x9.jpg", 1.07)],
             source="W7-gallery 11 CG·渡劫·雷云聚顶", sub="上台那天，雷问你三句。", audio="C2 bgm-main + sfx-thunder"),
        dict(id="H08", dur=2.5, segs=[img("docs/store/img/w7f2-s14-trib-1920x1080.png", 1.05)],
             source="1.0-rc.1 实机 渡劫三问（W7-F2 S14）", sub="你怕死吗？你悔过吗？\n你还修吗？", audio="C2 bgm-main + sfx-thunder"),
        dict(id="H09", dur=3.0, segs=[img("docs/packaging/W7-gallery/12-cg-e24-16x9.jpg", 1.07)],
             source="W7-gallery 12 CG·渡劫·剑开天门", sub="问的，都是你真写下过的话。", audio="C2 bgm-main→tribulation 交叉 + sfx-thunder"),
        dict(id="H10", dur=3.0, segs=[img("deliver/W8-B1/sources/p20-s18-endingchapter-v1.0.0-rc.1-1920x1080.png", 1.04, (0.0, -0.25))],
             source="1.0-rc.1 实机 结局终章页（W7-SS S18）", sub="12 类结局，各有判词。", audio="C2 bgm-main→tribulation 交叉 + sfx-ending-bell"),
        dict(id="H11", dur=3.0, segs=[img("docs/packaging/W7-gallery/13-cg-e30-16x9.jpg", 1.07)],
             source="W7-gallery 13 CG·暮年·传灯", sub="这一世，停在这里。", audio="C2 bgm-main + sfx-ending-bell"),
        dict(id="H12", dur=3.5, segs=[img(str(char12), 1.05, (0.0, -0.1))],
             source="W7-B2 e18 忘川放灯 + W7-B3 阿蘅立绘", sub="山上的人，都记着账。", audio="C2 bgm-main + sfx-echo"),
        dict(id="H13", dur=3.5, segs=[img(str(char13), 1.05, (0.0, -0.1))],
             source="W7-B2 e22 同门护法 + W7-B3 沈三立绘", sub="也有人，只欠你一句交代。", audio="C2 bgm-main→tribulation 交叉 + sfx-sword-ring"),
        dict(id="H14", dur=4.0, segs=[
                {"kind": "video", "frames": tx_frames, "dur": 1.4, "src": "W7-B5 过场·御剑穿云加载"},
                dict(img("docs/packaging/W7-gallery/25-yujian-gate-16x9.jpg", 1.05), dur=1.3),
                dict(img("docs/packaging/W7-gallery/28-shijing-back-16x9.jpg", 1.05), dur=1.3),
             ],
             source="W7-B5 过场 + W7-gallery 25/28 云游/后山", sub="山门外，还有一段云游。",
             audio="C2 bgm-tribulation + sfx-yj-slash"),
        dict(id="H15", dur=4.0, segs=[
                dict(img("docs/store/img/w7f2-s06-fate-1920x1080.png", 1.05), dur=2.0),
                dict(img("docs/packaging/W7-gallery/21-ui-codex-16x9.jpg", 1.05), dur=2.0),
             ],
             source="1.0-rc.1 实机 命格三选一 + W7-gallery 21 图鉴", sub="一世一世，换一种活法。",
             audio="C2 bgm-tribulation→C1 theme 尾段 + sfx-codex-open"),
        dict(id="H16", dur=5.0, layout="endcard",
             segs=[img("public/assets/art/w7/keyart-title-16x9.jpg", 1.04)],
             source="W7-B1 keyart-title-16x9（压暗片尾）", sub="", audio="C1 theme 尾段 + sfx-ending-bell 淡出"),
    ]

    shots_v = [
        dict(id="V01", dur=3.0, layout="v_title", full=True,
             segs=[img("public/assets/art/w7/keyart-title-9x16.jpg", 1.04)],
             source="W7-B1 keyart-title-9x16", sub="你只有一辈子。", audio="C1 theme 淡入"),
        dict(id="V02", dur=3.5, segs=[img("docs/packaging/W7-gallery/08-cg-e1-16x9.jpg", 1.05)],
             source="W7-gallery 08 CG·山门·叩山门", sub="十六岁上山，一年一格。", audio="C1 + sfx-paper-page"),
        dict(id="V03", dur=3.5, segs=[img("docs/store/img/w7f2-s03-event-1920x1080.png", 1.05)],
             source="1.0-rc.1 实机 事件卡", sub="每个选择，都标着价。", audio="C1 theme + sfx-card-flip"),
        dict(id="V04", dur=3.5, segs=[img("docs/store/img/w7f2-s04-ledger-1920x1080.png", 1.05)],
             source="1.0-rc.1 实机 因果账", sub="欠下的，都记进命簿。", audio="C1 theme→C2 bgm-main 交叉 + sfx-paper-page/seal"),
        dict(id="V05", dur=3.5, segs=[img("docs/store/img/w7f2-s05-echo-1920x1080.png", 1.05)],
             source="1.0-rc.1 实机 到期回响", sub="到期的账，自己找上来。", audio="C2 bgm-main + sfx-echo"),
        dict(id="V06", dur=3.5, segs=[img("docs/store/img/w7f2-s14-trib-1920x1080.png", 1.05)],
             source="1.0-rc.1 实机 渡劫三问", sub="雷问你三句。\n你怕死吗？你悔过吗？\n你还修吗？", sub_size=60,
             audio="C2 bgm-main + sfx-thunder"),
        dict(id="V07", dur=3.5, segs=[img("docs/packaging/W7-gallery/12-cg-e24-16x9.jpg", 1.06)],
             source="W7-gallery 12 CG·渡劫·剑开天门", sub="问的，都是你真写下过的话。", audio="C2 bgm-main→tribulation 交叉 + sfx-thunder"),
        dict(id="V08", dur=3.0, segs=[img("deliver/W8-B1/sources/p20-s18-endingchapter-v1.0.0-rc.1-1920x1080.png", 1.05)],
             source="1.0-rc.1 实机 结局终章页（W7-SS S18）", sub="12 类结局，各有判词。", audio="C2 bgm-tribulation→C1 theme 尾段 + sfx-ending-bell"),
        dict(id="V09", dur=3.0, layout="v_end", full=True,
             segs=[img("public/assets/art/w7/keyart-title-9x16.jpg", 1.04)],
             source="W7-B1 keyart-title-9x16（压暗片尾）", sub="", audio="C1 theme 尾段 + sfx-ending-bell 淡出"),
    ]
    return shots_h, shots_v


# ---------------- render ----------------

def render_video(shots, W, H, vertical: bool, out_path: Path, audio_wav: Path,
                 cover_at: float, cover_path: Path):
    total = sum(s["dur"] for s in shots)
    nframes = int(round(total * FPS))
    grad = make_gradient(W, H, vertical)
    text_layers = [make_text_layer_v(s) if vertical else make_text_layer_h(s) for s in shots]
    # 预加载源图 & 竖版 base
    loaded = []
    for s in shots:
        segs = []
        for seg in s["segs"]:
            if seg["kind"] == "video":
                segs.append(seg)
            else:
                im = Image.open(seg["path"]).convert("RGB")
                if vertical and not s.get("full"):
                    im = vertical_base(im, "image")
                segs.append({**seg, "img": im})
        loaded.append(segs)

    # timeline boundaries
    bounds = []
    t = 0.0
    for s in shots:
        bounds.append((t, t + s["dur"]))
        t += s["dur"]

    cover_frame = None
    cmd = [
        "ffmpeg", "-y", "-v", "error",
        "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
        "-i", str(audio_wav),
        "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
        "-profile:v", "high", "-level", "4.1", "-movflags", "+faststart",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
        "-t", f"{total:.3f}", str(out_path)
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)

    for fi in range(nframes):
        tnow = fi / FPS
        # locate shot
        si = 0
        for i, (a, b) in enumerate(bounds):
            if a <= tnow < b or i == len(bounds) - 1:
                si = i
                if a <= tnow < b:
                    break
        s = shots[si]
        a, b = bounds[si]
        lt = tnow - a
        dur = s["dur"]
        segs = loaded[si]
        # locate segment
        if len(segs) == 1:
            seg = segs[0]
            st = lt
            sdur = dur
        else:
            acc = 0.0
            seg = segs[-1]
            st = 0.0
            sdur = seg.get("dur", dur)
            for sg in segs:
                sd = sg.get("dur", dur)
                if lt < acc + sd or sg is segs[-1]:
                    seg = sg
                    st = lt - acc
                    sdur = sd
                    break
                acc += sd
        p = st / max(sdur, 1e-6)
        if seg["kind"] == "video":
            frames = seg["frames"]
            idx = min(len(frames) - 1, max(0, int(st * FPS)))
            frame = Image.open(frames[idx]).convert("RGB")
            frame = fit_cover(frame, W, H)
        else:
            frame = ken_burns(seg["img"], W, H, p, zoom_end=seg.get("zoom", 1.06),
                              pan_x=seg["pan"][0], pan_y=seg["pan"][1])
        frame = frame.convert("RGBA")
        frame.alpha_composite(grad)
        frame.alpha_composite(text_layers[si])
        frame = frame.convert("RGB")
        # global fade in/out
        if tnow < 0.7:
            k = tnow / 0.7
            frame = Image.eval(frame, lambda v, k=k: int(v * k))
        if tnow > total - 0.9:
            k = max(0.0, (total - tnow) / 0.9)
            frame = Image.eval(frame, lambda v, k=k: int(v * k))
        if cover_frame is None and tnow >= cover_at:
            cover_frame = frame.copy()
        proc.stdin.write(frame.tobytes())
        if fi % 150 == 0:
            print(f"  {out_path.name}: {fi}/{nframes} frames", flush=True)
    proc.stdin.close()
    rc = proc.wait()
    if rc != 0:
        raise RuntimeError(f"ffmpeg failed rc={rc}")
    if cover_frame is not None:
        cover_frame.save(cover_path, quality=92)
    print(f"done {out_path} ({total:.2f}s, {out_path.stat().st_size} B)")


# ---------------- audio ----------------

def decode_audio(path: Path, sr: int = SR) -> np.ndarray:
    cmd = ["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "2", "-ar", str(sr), "-"]
    raw = subprocess.check_output(cmd)
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()


def add_clip(dest: np.ndarray, clip: np.ndarray, start: float, gain: float = 1.0,
             fade_in: float = 0.0, fade_out: float = 0.0, sr: int = SR):
    i0 = int(round(start * sr))
    n = min(len(clip), len(dest) - i0)
    if n <= 0:
        return
    seg = clip[:n].copy() * gain
    if fade_in > 0:
        m = min(n, int(fade_in * sr))
        seg[:m] *= np.linspace(0.0, 1.0, m, dtype=np.float32)[:, None]
    if fade_out > 0:
        m = min(n, int(fade_out * sr))
        seg[-m:] *= np.linspace(1.0, 0.0, m, dtype=np.float32)[:, None]
    dest[i0:i0 + n] += seg


def slice_clip(clip: np.ndarray, t0: float, t1: float, sr: int = SR) -> np.ndarray:
    return clip[int(t0 * sr):int(t1 * sr)].copy()


def build_audio_h(total: float, out_wav: Path):
    n = int(round(total * SR))
    mix = np.zeros((n, 2), dtype=np.float32)
    theme = decode_audio(BGM / "theme-title-01.ogg")
    main = decode_audio(BGM / "bgm-main-01.ogg")
    trib = decode_audio(BGM / "bgm-tribulation-01.ogg")
    # BGM 段落（交叉淡化）
    add_clip(mix, slice_clip(theme, 0.0, 22.0), 0.0, gain=0.80, fade_in=1.2, fade_out=2.2)
    add_clip(mix, slice_clip(main, 0.0, 22.0), 20.0, gain=0.85, fade_in=2.0, fade_out=2.0)
    add_clip(mix, slice_clip(trib, 0.0, 13.0), 40.0, gain=0.82, fade_in=2.0, fade_out=2.2)
    add_clip(mix, slice_clip(theme, 64.0, 71.2), 49.0, gain=0.95, fade_in=2.2, fade_out=2.2)
    # SFX
    def sfx(name, at, gain=0.45):
        add_clip(mix, decode_audio(SFX / f"sfx-{name}.ogg"), at, gain=gain, fade_out=0.08)
    sfx("paper-page", 3.55, 0.35)
    sfx("card-flip", 7.50, 0.5)
    sfx("paper-page", 11.0, 0.4)
    sfx("seal-stamp", 12.1, 0.45)
    sfx("echo", 14.55, 0.5)
    sfx("sword-ring", 18.0, 0.42)
    sfx("alchemy-done", 19.2, 0.42)
    sfx("thunder", 21.5, 0.32)
    sfx("thunder", 24.6, 0.28)
    sfx("thunder", 27.15, 0.4)
    sfx("sword-ring", 28.0, 0.32)
    sfx("ending-bell", 30.0, 0.42)
    sfx("echo", 36.0, 0.42)
    sfx("sword-ring", 39.6, 0.36)
    sfx("yj-slash", 43.2, 0.42)
    sfx("codex-open", 47.0, 0.42)
    sfx("card-flip", 49.0, 0.36)
    sfx("ending-bell", 51.3, 0.4)
    write_wav(out_wav, mix, SR)
    normalize_wav(out_wav)


def build_audio_v(total: float, out_wav: Path):
    n = int(round(total * SR))
    mix = np.zeros((n, 2), dtype=np.float32)
    theme = decode_audio(BGM / "theme-title-01.ogg")
    main = decode_audio(BGM / "bgm-main-01.ogg")
    trib = decode_audio(BGM / "bgm-tribulation-01.ogg")
    add_clip(mix, slice_clip(theme, 0.0, 13.0), 0.0, gain=0.85, fade_in=0.8, fade_out=1.5)
    add_clip(mix, slice_clip(main, 0.0, 12.0), 11.5, gain=0.85, fade_in=1.5, fade_out=1.8)
    add_clip(mix, slice_clip(trib, 0.0, 9.0), 21.0, gain=0.82, fade_in=1.5, fade_out=1.8)
    add_clip(mix, slice_clip(theme, 64.0, 72.0), 24.0, gain=0.95, fade_in=1.5, fade_out=1.8)

    def sfx(name, at, gain=0.45):
        add_clip(mix, decode_audio(SFX / f"sfx-{name}.ogg"), at, gain=gain, fade_out=0.08)
    sfx("paper-page", 3.05, 0.35)
    sfx("card-flip", 6.5, 0.5)
    sfx("paper-page", 10.0, 0.4)
    sfx("seal-stamp", 11.0, 0.42)
    sfx("echo", 13.55, 0.5)
    sfx("thunder", 17.1, 0.36)
    sfx("thunder", 20.55, 0.34)
    sfx("ending-bell", 24.05, 0.42)
    sfx("ending-bell", 27.1, 0.42)
    write_wav(out_wav, mix, SR)
    normalize_wav(out_wav)


def write_wav(path: Path, data: np.ndarray, sr: int):
    clipped = np.clip(data, -0.98, 0.98)
    pcm = (clipped * 32767.0).astype(np.int16)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())


def normalize_wav(path: Path, target: float = -16.0):
    tmp = path.with_suffix(".norm.wav")
    subprocess.run([
        "ffmpeg", "-y", "-v", "error", "-i", str(path),
        "-af", f"loudnorm=I={target}:TP=-1.5:LRA=11",
        "-ar", "48000", "-ac", "2", str(tmp)
    ], check=True)
    tmp.replace(path)


# ---------------- shotlists ----------------

def write_shotlist(shots, path_md: Path, path_csv: Path, title: str, W: int, H: int, total: float):
    lines = [
        f"# {title}",
        "",
        f"> W8-B1 · {W}×{H} · {FPS}fps · {total:.1f}s · 字幕烧录 · 音轨 = W7-C1/C2 BGM + W7-C3 SFX（程序化合成，CLEAR）",
        "> 口径：R-19-01（755 事件 / 约 38.6 万字 / 12 类结局）。素材：W7-B1/B2/B3/B5/B8 与 1.0.0-rc.1 实机截图；无第三方音乐/视频。",
        "",
        "| 镜号 | 入点 | 出点 | 时长(s) | 画面来源 | 字幕 | 音乐/音效 |",
        "|---|---|---|---:|---|---|---|",
    ]
    t = 0.0
    rows = []
    for s in shots:
        a = t
        b = t + s["dur"]
        sub = s.get("sub", "").replace("\n", " / ")
        lines.append(f"| {s['id']} | {a:05.2f} | {b:05.2f} | {s['dur']:.1f} | {s['source']} | {sub or '—'} | {s['audio']} |")
        rows.append([s["id"], f"{a:.2f}", f"{b:.2f}", f"{s['dur']:.1f}", s["source"], sub, s["audio"]])
        t = b
    lines += ["", f"合计 **{total:.1f}s**；{'硬切' if total < 40 else '硬切 + 首尾淡入淡出'}；无旁白（字幕即文案）。"]
    path_md.write_text("\n".join(lines) + "\n", encoding="utf-8")
    with path_csv.open("w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f)
        w.writerow(["shot", "in", "out", "dur_s", "source", "subtitle", "audio"])
        w.writerows(rows)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    shots_h, shots_v = build_shot_defs()
    total_h = sum(s["dur"] for s in shots_h)
    total_v = sum(s["dur"] for s in shots_v)
    assert 45 <= total_h <= 60, total_h
    assert abs(total_v - 30.0) < 1e-6, total_v

    tmp = Path("/tmp/w8b1_build")
    tmp.mkdir(parents=True, exist_ok=True)
    audio_h = tmp / "audio_h.wav"
    audio_v = tmp / "audio_v.wav"
    print("mixing audio ...")
    build_audio_h(total_h, audio_h)
    build_audio_v(total_v, audio_v)

    out_h = OUT / "lingxu-1.0-trailer-16x9-1080p.mp4"
    out_v = OUT / "lingxu-1.0-trailer-9x16-30s.mp4"
    print("rendering 16:9 ...")
    render_video(shots_h, 1920, 1080, False, out_h, audio_h, cover_at=1.6,
                 cover_path=OUT / "cover-16x9.jpg")
    print("rendering 9:16 ...")
    render_video(shots_v, 1080, 1920, True, out_v, audio_v, cover_at=1.4,
                 cover_path=OUT / "cover-9x16.jpg")

    write_shotlist(shots_h, OUT / "SHOTLIST-16x9.md", OUT / "SHOTLIST-16x9.csv",
                   "W8-B1 主预告片 16:9 镜头表", 1920, 1080, total_h)
    write_shotlist(shots_v, OUT / "SHOTLIST-9x16.md", OUT / "SHOTLIST-9x16.csv",
                   "W8-B1 竖屏短版 9:16 镜头表", 1080, 1920, total_v)
    print("all done.")


if __name__ == "__main__":
    main()
