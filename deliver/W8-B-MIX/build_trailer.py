#!/usr/bin/env python3
"""W8-B-MIX · B1 预告片重剪（新旧混排口径）。

用法（仓库根目录）：python3 deliver/W8-B-MIX/build_trailer.py
输出：docs/store/trailer/lingxu-1.0-trailer-16x9-1080p.mp4
      docs/store/trailer/lingxu-1.0-trailer-9x16-30s.mp4
      docs/store/trailer/cover-16x9.jpg / cover-9x16.jpg
      docs/store/trailer/SHOTLIST-16x9.md/.csv / SHOTLIST-9x16.md/.csv
素材：仅 H5 真实构建截图（docs/review/r21/H5/shots/**，核心提交 00ead95 / 基线 1868dd9）
      + 基线 public/assets/voice/bgm 旧 8 首 mp3 与 intro-amb.mp3（H4 音频回旧口径）。
不使用 W7 .ogg 音频（ASSET-VETO 1.2/1.3）、不使用 w7f2-* 旧图、不使用 P20 纸卡 UI、
不使用云游画面（J3/J4 不纳入本轮）。
"""
from __future__ import annotations

import csv
import math
import os
import subprocess
import wave
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "docs/store/trailer"
SHOTS = ROOT / "docs/review/r21/H5/shots/1920x1080"
SHOTS390 = ROOT / "docs/review/r21/H5/shots/390x844"
BGM = ROOT / "public/assets/voice/bgm"
VOICE = ROOT / "public/assets/voice"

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


def ken_burns(src: Image.Image, W: int, H: int, p: float, zoom_end: float = 1.05,
              pan_x: float = 0.0, pan_y: float = 0.0) -> Image.Image:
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


def make_gradient(W: int, H: int, vertical: bool) -> Image.Image:
    g = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(g)
    for y in range(H):
        a = 0
        if not vertical:
            if y > H * 0.72:
                a = int(170 * ((y - H * 0.72) / (H * 0.28)) ** 1.1)
            if y < H * 0.12:
                a = max(a, int(90 * (1 - y / (H * 0.12))))
        else:
            if y > H * 0.62:
                a = int(170 * ((y - H * 0.62) / (H * 0.38)) ** 1.1)
            if y < H * 0.22:
                a = max(a, int(140 * (1 - y / (H * 0.22))))
        if a:
            d.line([(0, y), (W, y)], fill=(3, 5, 9, a))
    return g


def make_text_layer_h(shot: dict) -> Image.Image:
    W, H = 1920, 1080
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    layout = shot.get("layout", "subtitle")
    if layout == "title_hook":
        draw_centered_lines(d, W // 2, 880, ["你只有一辈子。"], font(78), CREAM, stroke_width=4)
        draw_centered_lines(d, W // 2, 975, ["一世的账本 · 修仙人生叙事 RPG"], font(34, False), DIM, stroke_width=2)
        return layer
    if layout == "endcard":
        shade = Image.new("RGBA", (W, H), (4, 6, 10, 168))
        layer.alpha_composite(shade)
        d = ImageDraw.Draw(layer)
        d.line([(660, 206), (1260, 206)], fill=(232, 201, 138, 150), width=2)
        draw_centered_lines(d, W // 2, 290, ["755 张事件卡 · 约 38.6 万字 · 12 类结局"], font(50), CREAM, stroke_width=3)
        draw_centered_lines(d, W // 2, 392, ["单世 129 卡 · 纯读 77–80 分 · 含决策 95–98 分"], font(38, False), GOLD, stroke_width=2)
        draw_centered_lines(d, W // 2, 474, ["280 世 12/12 · 合并最高 11.43%（单 seed 最坏 22.5%，随机方差）"], font(34, False), CREAM, stroke_width=2)
        draw_centered_lines(d, W // 2, 566, ["简体中文 · 单人 · 离线 · 12+"], font(36, False), GOLD, stroke_width=2)
        d.line([(760, 642), (1160, 642)], fill=(232, 201, 138, 120), width=2)
        draw_centered_lines(d, W // 2, 960,
                            ["AI 辅助美术（人工筛选/修整）· 程序化音效 · 原创文本"],
                            font(30, False), DIM, stroke_width=2)
        return layer
    sub = shot.get("subtitle") or shot.get("sub", "")
    lines = sub.split("\n") if sub else []
    if lines:
        size = shot.get("sub_size", 50)
        draw_centered_lines(d, W // 2, 990, lines, font(size), CREAM, stroke_width=4, gap=16)
    small = shot.get("small")
    if small:
        draw_centered_lines(d, W // 2, 1050, [small], font(28, False), DIM, stroke_width=2)
    return layer


def vertical_base(src: Image.Image) -> Image.Image:
    W, H = 1080, 1920
    bg = fit_cover(src, W, H).filter(ImageFilter.GaussianBlur(26))
    bg = Image.eval(bg, lambda v: int(v * 0.36))
    canvas = bg.convert("RGBA")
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
        draw_centered_lines(d, W // 2, 380, ["你只有一辈子。"], font(70), CREAM, stroke_width=4)
        draw_centered_lines(d, W // 2, 1360, ["一世的账本 · 修仙人生叙事 RPG"], font(36, False), DIM, stroke_width=2)
        return layer
    if layout == "v_end":
        shade = Image.new("RGBA", (W, H), (4, 6, 10, 150))
        layer.alpha_composite(shade)
        d = ImageDraw.Draw(layer)
        d.line([(340, 86), (740, 86)], fill=(232, 201, 138, 150), width=2)
        draw_centered_lines(d, W // 2, 160, ["755 张事件卡"], font(52), CREAM, stroke_width=3)
        draw_centered_lines(d, W // 2, 236, ["约 38.6 万字 · 12 类结局"], font(44), CREAM, stroke_width=3)
        draw_centered_lines(d, W // 2, 350, ["单世 129 卡"], font(34, False), GOLD, stroke_width=2)
        draw_centered_lines(d, W // 2, 404, ["纯读 77–80 分 · 含决策 95–98 分"], font(32, False), CREAM, stroke_width=2)
        draw_centered_lines(d, W // 2, 500, ["280 世 12/12 · 合并最高 11.43%"], font(32, False), GOLD, stroke_width=2)
        draw_centered_lines(d, W // 2, 556, ["单 seed 最坏 22.5%（随机方差）"], font(28, False), DIM, stroke_width=2)
        draw_centered_lines(d, W // 2, 1350, ["简体中文 · 单人 · 离线 · 12+"], font(34, False), GOLD, stroke_width=2)
        draw_centered_lines(d, W // 2, 1680, ["AI 辅助美术（人工筛选/修整）"], font(30, False), DIM, stroke_width=2)
        draw_centered_lines(d, W // 2, 1730, ["程序化音效 · 原创文本"], font(30, False), DIM, stroke_width=2)
        return layer
    sub = shot.get("subtitle") or shot.get("sub", "")
    lines = sub.split("\n") if sub else []
    if lines:
        size = shot.get("sub_size", 52)
        draw_centered_lines(d, W // 2, 370, lines, font(size), CREAM, stroke_width=4, gap=16)
    small = shot.get("small")
    if small:
        draw_centered_lines(d, W // 2, 1390, [small], font(32, False), DIM, stroke_width=2)
    return layer


def shot_img(name: str, zoom: float = 1.05, pan=(0.0, 0.0)) -> dict:
    return {"kind": "image", "path": str(SHOTS / name), "zoom": zoom, "pan": pan,
            "src": f"docs/review/r21/H5/shots/1920x1080/{name}"}


SCENES = [
    ("14-map.png", "舆图"),
    ("15-gate.png", "山门"),
    ("16-plaza.png", "宗门广场"),
    ("17-library.png", "藏经阁"),
    ("18-forest.png", "迷雾森林"),
    ("19-alchemy.png", "丹房"),
    ("20-sword.png", "剑冢"),
    ("21-realm.png", "秘境"),
    ("22-tribulation.png", "渡劫台"),
    ("23-fu.png", "符山"),
    ("24-zhen.png", "阵眼"),
    ("25-shop.png", "百宝阁"),
]


def build_shot_defs():
    scene_segs_h = [shot_img(n, 1.03) for n, _ in SCENES]
    scene_segs_v = [shot_img(n, 1.03) for n, _ in SCENES]

    shots_h = [
        dict(id="H01", dur=4.0, layout="title_hook", segs=[shot_img("01-title.png", 1.04)],
             source="H5 实机 标题页（H2 定稿 A：马善政毛笔楷书 + keyart-title-16x9）",
             sub="", audio="bgm-1（H4 旧曲库）淡入 + intro-amb"),
        dict(id="H02", dur=3.5, segs=[shot_img("03-intro-a.png", 1.04)],
             source="H5 实机 进场 CG intro-a（山门全景+旁白字幕）",
             sub="十六岁上山，山门在雾里。", audio="bgm-1 + intro-amb"),
        dict(id="H03", dur=3.5, segs=[shot_img("04-intro-b.png", 1.05)],
             source="H5 实机 进场 CG intro-b（石阶与山门）",
             sub="一年只够做一件事。", audio="bgm-1 → bgm-2 交叉"),
        dict(id="H04", dur=3.5, segs=[shot_img("05-pano.png", 1.04)],
             source="H5 实机 山门全景（panorama.html 真实构建）",
             sub="山门之内，各凭灵根。", audio="bgm-2"),
        dict(id="H05", dur=3.5, segs=[shot_img("07-first-card.png", 1.05)],
             source="H5 实机 首卡「出身·进门 / 你从哪儿来」",
             sub="每个选择，都标着价。", audio="bgm-2"),
        dict(id="H06", dur=8.4, segs=scene_segs_h,
             source="H5 实机 12 场景回旧图：舆图/山门/广场/藏经阁/森林/丹房/剑冢/秘境/渡劫台/符山/阵眼/百宝阁",
             sub="宗门十二景，都是你走过的地方。", audio="bgm-2"),
        dict(id="H07", dur=3.2, segs=[shot_img("28-codex.png", 1.04)],
             source="H5 实机 图鉴（百册·跨世图鉴）",
             sub="一世一世，都记进图鉴。", audio="bgm-2 → battle 过渡"),
        dict(id="H08", dur=3.6, segs=[shot_img("30-trib-question.png", 1.04)],
             source="H5 实机 渡劫三问·第一问",
             sub="上台那天，雷问你三句。\n你怕死吗？你悔过吗？你还修吗？", sub_size=48,
             audio="battle（渡劫/战斗曲）"),
        dict(id="H09", dur=3.2, segs=[shot_img("31-trib-panel.png", 1.04)],
             source="H5 实机 渡劫台·登台面板",
             sub="问的，都是你真写下过的话。", audio="battle"),
        dict(id="H10", dur=3.2, segs=[shot_img("33-trib-after.png", 1.04)],
             source="H5 实机 渡劫台·雷散",
             sub="雷散之后，账还在。", audio="battle → ending 过渡"),
        dict(id="H11", dur=3.8, segs=[shot_img("34-ending.png", 1.04)],
             source="H5 实机 结局/大限页（大限·雷）",
             sub="12 类结局，各有判词。", audio="ending"),
        dict(id="H12", dur=3.2, segs=[shot_img("35-codex-from-ending.png", 1.04)],
             source="H5 实机 结算→图鉴",
             sub="下一世，换一种活法。", audio="ending"),
        dict(id="H13", dur=5.4, layout="endcard", segs=[shot_img("01-title.png", 1.03)],
             source="H5 实机 标题页（H2 定稿 A）压暗片尾 + R-19-01 数字",
             sub="", audio="ending 淡出 + intro-amb"),
    ]

    shots_v = [
        dict(id="V01", dur=2.5, layout="v_title", segs=[shot_img("01-title.png", 1.04)],
             source="H5 实机 标题页（H2 定稿 A，竖屏画框）",
             sub="", audio="bgm-1 淡入 + intro-amb"),
        dict(id="V02", dur=2.4, segs=[shot_img("03-intro-a.png", 1.04)],
             source="H5 实机 进场 CG intro-a",
             sub="十六岁上山，山门在雾里。", audio="bgm-1 + intro-amb"),
        dict(id="V03", dur=2.0, segs=[shot_img("05-pano.png", 1.04)],
             source="H5 实机 山门全景",
             sub="一年只够做一件事。", audio="bgm-1"),
        dict(id="V04", dur=2.5, segs=[shot_img("07-first-card.png", 1.05)],
             source="H5 实机 首卡",
             sub="每个选择，都标着价。", audio="bgm-1 → bgm-2"),
        dict(id="V05", dur=4.8, segs=scene_segs_v,
             source="H5 实机 12 场景回旧图（舆图→百宝阁）",
             sub="宗门十二景。", audio="bgm-2"),
        dict(id="V06", dur=2.2, segs=[shot_img("28-codex.png", 1.04)],
             source="H5 实机 图鉴",
             sub="一世一世，都记进图鉴。", audio="bgm-2 → battle"),
        dict(id="V07", dur=2.8, segs=[shot_img("30-trib-question.png", 1.04)],
             source="H5 实机 渡劫三问",
             sub="雷问你三句：\n你怕死吗？你悔过吗？", sub_size=46,
             audio="battle"),
        dict(id="V08", dur=2.4, segs=[shot_img("33-trib-after.png", 1.04)],
             source="H5 实机 渡劫台·雷散",
             sub="雷散之后，账还在。", audio="battle → ending"),
        dict(id="V09", dur=2.4, segs=[shot_img("34-ending.png", 1.04)],
             source="H5 实机 结局/大限页",
             sub="12 类结局，各有判词。", audio="ending"),
        dict(id="V10", dur=6.0, layout="v_end", segs=[shot_img("01-title.png", 1.03)],
             source="H5 实机 标题页（H2 定稿 A）压暗片尾 + R-19-01 数字",
             sub="", audio="ending 淡出"),
    ]
    return shots_h, shots_v


def render_video(shots, W, H, vertical: bool, out_path: Path, audio_wav: Path,
                 cover_at: float, cover_path: Path):
    total = sum(s["dur"] for s in shots)
    nframes = int(round(total * FPS))
    grad = make_gradient(W, H, vertical)
    text_layers = [make_text_layer_v(s) if vertical else make_text_layer_h(s) for s in shots]
    loaded = []
    for s in shots:
        segs = []
        for seg in s["segs"]:
            im = Image.open(seg["path"]).convert("RGB")
            if vertical and not s.get("full"):
                im = vertical_base(im)
            segs.append({**seg, "img": im})
        loaded.append(segs)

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
        frame = ken_burns(seg["img"], W, H, p, zoom_end=seg.get("zoom", 1.05),
                          pan_x=seg["pan"][0], pan_y=seg["pan"][1])
        if s.get("layout") in ("endcard", "v_end"):
            frame = frame.filter(ImageFilter.GaussianBlur(6))
        frame = frame.convert("RGBA")
        frame.alpha_composite(grad)
        frame.alpha_composite(text_layers[si])
        frame = frame.convert("RGB")
        if tnow < 0.6:
            k = 0.55 + 0.45 * (tnow / 0.6)
            frame = Image.eval(frame, lambda v, k=k: int(v * k))
        if tnow > total - 0.8:
            k = 0.55 + 0.45 * max(0.0, (total - tnow) / 0.8)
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
    bgm1 = decode_audio(BGM / "bgm-1.mp3")
    bgm2 = decode_audio(BGM / "bgm-2.mp3")
    battle = decode_audio(BGM / "battle.mp3")
    ending = decode_audio(BGM / "ending.mp3")
    amb = decode_audio(VOICE / "intro-amb.mp3")
    add_clip(mix, slice_clip(bgm1, 0.0, 22.0), 0.0, gain=0.78, fade_in=1.2, fade_out=2.2)
    add_clip(mix, slice_clip(bgm2, 12.0, 33.0), 19.0, gain=0.80, fade_in=2.0, fade_out=2.2)
    add_clip(mix, slice_clip(battle, 0.0, 13.0), 37.0, gain=0.72, fade_in=1.8, fade_out=2.0)
    add_clip(mix, slice_clip(ending, 0.0, 12.0), 47.2, gain=0.86, fade_in=2.0, fade_out=2.4)
    add_clip(mix, slice_clip(amb, 0.0, min(56.0, total)), 0.0, gain=0.22, fade_in=1.5, fade_out=2.5)
    write_wav(out_wav, mix, SR)
    normalize_wav(out_wav)


def build_audio_v(total: float, out_wav: Path):
    n = int(round(total * SR))
    mix = np.zeros((n, 2), dtype=np.float32)
    bgm1 = decode_audio(BGM / "bgm-1.mp3")
    bgm2 = decode_audio(BGM / "bgm-2.mp3")
    battle = decode_audio(BGM / "battle.mp3")
    ending = decode_audio(BGM / "ending.mp3")
    amb = decode_audio(VOICE / "intro-amb.mp3")
    add_clip(mix, slice_clip(bgm1, 0.0, 12.0), 0.0, gain=0.78, fade_in=0.8, fade_out=1.8)
    add_clip(mix, slice_clip(bgm2, 12.0, 23.0), 10.0, gain=0.80, fade_in=1.5, fade_out=2.0)
    add_clip(mix, slice_clip(battle, 0.0, 9.0), 18.4, gain=0.72, fade_in=1.4, fade_out=1.8)
    add_clip(mix, slice_clip(ending, 0.0, 7.0), 24.2, gain=0.86, fade_in=1.5, fade_out=1.8)
    add_clip(mix, slice_clip(amb, 0.0, 30.0), 0.0, gain=0.20, fade_in=0.8, fade_out=1.8)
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


def write_shotlist(shots, path_md: Path, path_csv: Path, title: str, W: int, H: int, total: float):
    lines = [
        f"# {title}",
        "",
        f"> W8-B-MIX · {W}×{H} · {FPS}fps · {total:.1f}s · 字幕烧录 · 画面全部取自 H5 真实构建（基线 1868dd9 / 走查证据 00ead95）",
        "> 音轨 = 基线旧 8 首 BGM（H4 回旧：bgm-1/bgm-2/battle/ending）+ intro-amb.mp3；不使用 W7 .ogg（ASSET-VETO）。",
        "> 口径：R-19-01（755 事件 / 约 38.6 万字 / 12 类结局 / 单世 129 卡 / 280 世 12/12 / 合并最高 11.43% / 单 seed 最坏 22.5%）。",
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
    lines += ["", f"合计 **{total:.1f}s**；硬切 + 首尾淡入淡出；无旁白（字幕即文案）；片尾含 R-19-01 数字与 AI 披露短句。"]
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

    tmp = Path("/tmp/w8bmix_build")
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
                   "W8-B-MIX 主预告片 16:9 镜头表（新旧混排）", 1920, 1080, total_h)
    write_shotlist(shots_v, OUT / "SHOTLIST-9x16.md", OUT / "SHOTLIST-9x16.csv",
                   "W8-B-MIX 竖屏短版 9:16 镜头表（新旧混排）", 1080, 1920, total_v)
    print("all done.")


if __name__ == "__main__":
    main()
