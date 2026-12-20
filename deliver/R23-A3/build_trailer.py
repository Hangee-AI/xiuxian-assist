#!/usr/bin/env python3
"""R23-A3 · 预告片 rc.3 重剪（60s 16:9 主片 + 30s 9:16 竖版）。

用法（仓库根目录）：python3 deliver/R23-A3/build_trailer.py
输出：docs/store/trailer/lingxu-1.0-trailer-16x9-1080p.mp4（60.0s）
      docs/store/trailer/lingxu-1.0-trailer-9x16-30s.mp4（30.0s）
      docs/store/trailer/cover-16x9.jpg / cover-9x16.jpg
      docs/store/trailer/SHOTLIST-16x9.md/.csv / SHOTLIST-9x16.md/.csv

画面只用 rc.3 实机素材：
  - 标题方案 A：docs/review/rc3-accept/h2/H2-default-A-1920x1080.png
  - 恢复的进场 CG：docs/review/rc3-accept/h3/shots/1920x1080-0{3,4,5,7}-*.png
  - 回旧 12 场景：docs/review/rc3-accept/h1/current/01-map.png … 12-shop.png
  - 斗法/渡劫/大限/图鉴：docs/review/r23/A3/sources/1920x1080-*.jpg
    （取自 deliver/R23-ACCEPT 的 rc.3 走查，基线同为 deliver/W8-INT2@fb2852f）
音频只用 H4 回旧 8 首 BGM（bgm-1..6 / battle / ending）+ intro-amb.mp3
  + 项目原创程序化音效（docs/review/audio-audition/audio/*.mp3，metadata 标项目原创）。
不使用 W7 .ogg（ASSET-VETO）、不使用 w7f2-* / *-v3 场景背景 / P20 纸卡 UI / 云游画面。
"""
from __future__ import annotations

import csv
import math
import subprocess
import wave
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "docs/store/trailer"
RC3 = ROOT / "docs/review/rc3-accept"
H2 = RC3 / "h2/H2-default-A-1920x1080.png"
H3 = RC3 / "h3/shots"
H1 = RC3 / "h1/current"
WALK = ROOT / "docs/review/r23/A3/sources"
BGM = ROOT / "public/assets/voice/bgm"
VOICE = ROOT / "public/assets/voice"
SFX = ROOT / "docs/review/audio-audition/audio"

FONT_BOLD = "/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc"
FONT_REG = "/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc"
FONT_INDEX_SC = 2
FPS = 30
SR = 48000

CREAM = (242, 234, 216)
GOLD = (232, 201, 138)
DIM = (200, 191, 174)

SCENES = [
    ("01-map.png", "舆图", "01-map"),
    ("02-gate.png", "山门", "02-gate"),
    ("03-plaza.png", "宗门广场", "03-plaza"),
    ("04-library.png", "藏经阁", "04-library"),
    ("05-forest.png", "迷雾森林", "05-forest"),
    ("06-alchemy.png", "丹房", "06-alchemy"),
    ("07-sword.png", "剑冢", "07-sword"),
    ("08-realm.png", "秘境", "08-realm"),
    ("09-tribulation.png", "渡劫台", "09-tribulation"),
    ("10-fu.png", "符山", "10-fu"),
    ("11-zhen.png", "阵眼", "11-zhen"),
    ("12-shop.png", "百宝阁", "12-shop"),
]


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
        shade = Image.new("RGBA", (W, H), (4, 6, 10, 178))
        layer.alpha_composite(shade)
        d = ImageDraw.Draw(layer)
        d.line([(620, 132), (1300, 132)], fill=(232, 201, 138, 150), width=2)
        draw_centered_lines(d, W // 2, 212, ["755 张事件卡 · 约 38.6 万字 · 12 类结局"], font(48), CREAM, stroke_width=3)
        draw_centered_lines(d, W // 2, 304, ["单世 129 卡 · 纯读 77–80 分 · 含决策 95–98 分"], font(36, False), GOLD, stroke_width=2)
        draw_centered_lines(d, W // 2, 374, ["280 世 12/12 · 合并最高 11.43%（单 seed 最坏 22.5%，随机方差）"], font(32, False), CREAM, stroke_width=2)
        d.line([(760, 438), (1160, 438)], fill=(232, 201, 138, 120), width=2)
        # 发售信息位：价格 / 发售日 / 主体一律占位，不编造
        draw_centered_lines(d, W // 2, 520, ["发售日期：待用户定 · 价格：待用户定"], font(36), GOLD, stroke_width=2)
        draw_centered_lines(d, W // 2, 592, ["平台：Steam（待定）· 运营 / 发行主体：待用户定"], font(30, False), CREAM, stroke_width=2)
        draw_centered_lines(d, W // 2, 668, ["简体中文 · 单人 · 离线 · 12+"], font(34, False), GOLD, stroke_width=2)
        d.line([(660, 728), (1260, 728)], fill=(232, 201, 138, 100), width=2)
        draw_centered_lines(d, W // 2, 880,
                            ["本作在开发中使用了生成式 AI 工具，全部内容在发售前生成完毕，游戏运行时不调用任何 AI 模型。"],
                            font(28, False), DIM, stroke_width=2)
        draw_centered_lines(d, W // 2, 936, ["完整披露见游戏内「合规与授权」"], font(26, False), DIM, stroke_width=2)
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
        draw_centered_lines(d, W // 2, 360, ["你只有一辈子。"], font(70), CREAM, stroke_width=4)
        draw_centered_lines(d, W // 2, 1360, ["一世的账本 · 修仙人生叙事 RPG"], font(36, False), DIM, stroke_width=2)
        return layer
    if layout == "v_end":
        shade = Image.new("RGBA", (W, H), (4, 6, 10, 118))
        layer.alpha_composite(shade)
        d = ImageDraw.Draw(layer)
        d.line([(340, 66), (740, 66)], fill=(232, 201, 138, 150), width=2)
        draw_centered_lines(d, W // 2, 136, ["755 张事件卡"], font(50), CREAM, stroke_width=3)
        draw_centered_lines(d, W // 2, 210, ["约 38.6 万字 · 12 类结局"], font(42), CREAM, stroke_width=3)
        draw_centered_lines(d, W // 2, 316, ["单世 129 卡"], font(32, False), GOLD, stroke_width=2)
        draw_centered_lines(d, W // 2, 368, ["纯读 77–80 分 · 含决策 95–98 分"], font(30, False), CREAM, stroke_width=2)
        draw_centered_lines(d, W // 2, 456, ["280 世 12/12 · 合并最高 11.43%"], font(30, False), GOLD, stroke_width=2)
        draw_centered_lines(d, W // 2, 510, ["单 seed 最坏 22.5%（随机方差）"], font(26, False), DIM, stroke_width=2)
        d.line([(340, 566), (740, 566)], fill=(232, 201, 138, 110), width=2)
        draw_centered_lines(d, W // 2, 636, ["发售日期：待用户定"], font(32), GOLD, stroke_width=2)
        draw_centered_lines(d, W // 2, 690, ["价格：待用户定"], font(32), GOLD, stroke_width=2)
        draw_centered_lines(d, W // 2, 744, ["平台：Steam（待定）· 主体：待用户定"], font(28, False), CREAM, stroke_width=2)
        draw_centered_lines(d, W // 2, 1270, ["简体中文 · 单人 · 离线 · 12+"], font(32, False), GOLD, stroke_width=2)
        draw_centered_lines(d, W // 2, 1650,
                            ["本作在开发中使用了生成式 AI 工具，全部内容在发售前生成完毕，"],
                            font(26, False), DIM, stroke_width=2)
        draw_centered_lines(d, W // 2, 1698,
                            ["游戏运行时不调用任何 AI 模型。"],
                            font(26, False), DIM, stroke_width=2)
        draw_centered_lines(d, W // 2, 1746, ["完整披露见游戏内「合规与授权」"], font(24, False), DIM, stroke_width=2)
        return layer
    sub = shot.get("subtitle") or shot.get("sub", "")
    lines = sub.split("\n") if sub else []
    if lines:
        size = shot.get("sub_size", 52)
        draw_centered_lines(d, W // 2, 360, lines, font(size), CREAM, stroke_width=4, gap=16)
    small = shot.get("small")
    if small:
        draw_centered_lines(d, W // 2, 1390, [small], font(32, False), DIM, stroke_width=2)
    return layer


def img_shot(path: Path, source_rel: str, timecode: str, label: str,
             zoom: float = 1.05, pan=(0.0, 0.0), dur: float | None = None) -> dict:
    d = {"kind": "image", "path": str(path), "zoom": zoom, "pan": pan,
         "src": source_rel, "timecode": timecode, "label": label}
    if dur is not None:
        d["dur"] = dur
    return d


def build_shot_defs():
    scenes_h = []
    for fname, label, _ in SCENES:
        scenes_h.append(img_shot(
            H1 / fname,
            f"docs/review/rc3-accept/h1/current/{fname}",
            "walkthrough 12 场景段 @ 35.67s（rc.3 场景实机截图）",
            f"回旧场景·{label}", zoom=1.03, dur=0.7,
        ))
    scenes_v = []
    for fname, label, _ in SCENES:
        scenes_v.append(img_shot(
            H1 / fname,
            f"docs/review/rc3-accept/h1/current/{fname}",
            "walkthrough 12 场景段 @ 35.67s（rc.3 场景实机截图）",
            f"回旧场景·{label}", zoom=1.03, dur=0.4,
        ))

    shots_h = [
        dict(id="H01", dur=1.8, layout="title_hook",
             segs=[img_shot(H2, "docs/review/rc3-accept/h2/H2-default-A-1920x1080.png",
                            "walkthrough 01-title @ 1.36s（H2 定稿 A）", "标题页（方案 A）", zoom=1.04)],
             source="rc.3 实机 标题页（H2 定稿 A：马善政毛笔楷书 + keyart-title-16x9）",
             audio="bgm-1 淡入 + intro-amb + 原创点击音"),
        dict(id="H02", dur=2.4,
             segs=[img_shot(H3 / "1920x1080-05-pano.png",
                            "docs/review/rc3-accept/h3/shots/1920x1080-05-pano.png",
                            "walkthrough 02-gate-panorama @ 5.89s / H3 intro flow", "山门全景", zoom=1.04)],
             source="rc.3 实机 山门全景（H3 恢复进场 CG / panorama）",
             sub="十六岁上山，山门在雾里。", audio="bgm-1 + intro-amb"),
        dict(id="H03", dur=3.6,
             segs=[img_shot(H3 / "1920x1080-03-intro-a.png",
                            "docs/review/rc3-accept/h3/shots/1920x1080-03-intro-a.png",
                            "H3 flow @ 13.64s（intro-a 段）", "进场 CG intro-a", zoom=1.04)],
             source="rc.3 实机 进场 CG intro-a（H3 恢复）",
             sub="翻过九十九座山。", audio="bgm-1 → bgm-2 交叉 + intro-amb"),
        dict(id="H04", dur=3.2,
             segs=[img_shot(H3 / "1920x1080-04-intro-b.png",
                            "docs/review/rc3-accept/h3/shots/1920x1080-04-intro-b.png",
                            "H3 flow @ 22.80s（intro-b 段）", "进场 CG intro-b", zoom=1.05)],
             source="rc.3 实机 进场 CG intro-b（H3 恢复）",
             sub="山门之内，各凭灵根。", audio="bgm-2"),
        dict(id="H05", dur=3.8,
             segs=[img_shot(H3 / "1920x1080-07-first-card.png",
                            "docs/review/rc3-accept/h3/shots/1920x1080-07-first-card.png",
                            "H3 flow @ 40.09s / walkthrough 首卡 @ 11.30s", "首卡「你从哪儿来」", zoom=1.05)],
             source="rc.3 实机 首卡「出身·进门 / 你从哪儿来」",
             sub="每个选择，都标着价。", audio="bgm-2 → bgm-3 + 原创翻页音"),
        dict(id="H06", dur=8.4, segs=scenes_h,
             source="rc.3 实机 回旧 12 场景：舆图/山门/广场/藏经阁/森林/丹房/剑冢/秘境/渡劫台/符山/阵眼/百宝阁",
             sub="宗门十二景，都是你走过的地方。", audio="bgm-3 → bgm-4 → bgm-5 → bgm-6 + 原创拾取音"),
        dict(id="H07", dur=2.6,
             segs=[img_shot(H1 / "01-map.png", "docs/review/rc3-accept/h1/current/01-map.png",
                            "walkthrough 05-map @ 16.19s（rc.3 舆图实机）", "舆图", zoom=1.04)],
             source="rc.3 实机 舆图（H1 回旧 sect-map-hi + 年度行动栏）",
             sub="一年，只够做一件事。", audio="bgm-6 → battle 过渡"),
        dict(id="H08", dur=4.6,
             segs=[img_shot(WALK / "1920x1080-08-duel.jpg",
                            "docs/review/r23/A3/sources/1920x1080-08-duel.jpg",
                            "walkthrough 08-duel @ 113.16s（剑冢试剑·第 1/3 回合）", "斗法", zoom=1.05)],
             source="rc.3 实机 剑冢试剑·斗法（walkthrough 08-duel）",
             sub="剑冢试剑，三回合见分晓。", audio="battle + 原创受击/撞击/炮击音"),
        dict(id="H09", dur=2.8,
             segs=[img_shot(H1 / "09-tribulation.png", "docs/review/rc3-accept/h1/current/09-tribulation.png",
                            "walkthrough 12 场景段 @ 35.67s（tribulation 场景）", "渡劫台", zoom=1.05)],
             source="rc.3 实机 渡劫台场景（H1 回旧 tribulation）",
             sub="上台那天，雷云压城。", audio="battle + 原创 Boss 转阶段音"),
        dict(id="H10", dur=4.4,
             segs=[img_shot(WALK / "1920x1080-09-tribulation-q1.jpg",
                            "docs/review/r23/A3/sources/1920x1080-09-tribulation-q1.jpg",
                            "walkthrough 09-tribulation-q1 @ 114.80s", "渡劫台·第一问", zoom=1.04)],
             source="rc.3 实机 渡劫台·第一问（你怕死吗？）",
             sub="你怕死吗？你悔过吗？你还修吗？", sub_size=48,
             audio="battle + 原创雷/炮击音"),
        dict(id="H11", dur=3.8,
             segs=[img_shot(WALK / "1920x1080-09-tribulation-stage.jpg",
                            "docs/review/r23/A3/sources/1920x1080-09-tribulation-stage.jpg",
                            "walkthrough 09-tribulation-stage @ 114.80s", "渡劫台·登台", zoom=1.04)],
             source="rc.3 实机 渡劫台·登台面板",
             sub="问的，都是你真写下过的话。", audio="battle → ending 过渡"),
        dict(id="H12", dur=4.6,
             segs=[img_shot(WALK / "1920x1080-10-settlement.jpg",
                            "docs/review/r23/A3/sources/1920x1080-10-settlement.jpg",
                            "walkthrough 10-settlement @ 117.87s", "大限/结算", zoom=1.04)],
             source="rc.3 实机 大限/结算页（大限·第 80 年）",
             sub="12 类结局，各有判词。", audio="ending + 原创收束音"),
        dict(id="H13", dur=3.2,
             segs=[img_shot(WALK / "1920x1080-11-codex.jpg",
                            "docs/review/r23/A3/sources/1920x1080-11-codex.jpg",
                            "walkthrough 11-codex @ 118.98s", "百册·跨世图鉴", zoom=1.04)],
             source="rc.3 实机 百册·跨世图鉴",
             sub="下一世，换一种活法。", audio="ending + 原创升级/翻页音"),
        dict(id="H14", dur=10.8, layout="endcard",
             segs=[img_shot(H2, "docs/review/rc3-accept/h2/H2-default-A-1920x1080.png",
                            "walkthrough 01-title @ 1.36s（H2 定稿 A）", "片尾落版", zoom=1.03)],
             source="rc.3 实机 标题页（H2 定稿 A）压暗片尾 + R-19-01 数字 + 发售信息占位",
             audio="ending 淡出 + intro-amb + 原创收束音"),
    ]

    shots_v = [
        dict(id="V01", dur=1.8, layout="v_title",
             segs=[img_shot(H2, "docs/review/rc3-accept/h2/H2-default-A-1920x1080.png",
                            "walkthrough 01-title @ 1.36s（H2 定稿 A）", "标题页（方案 A）", zoom=1.04)],
             source="rc.3 实机 标题页（H2 定稿 A，竖屏画框）",
             audio="bgm-1 淡入 + intro-amb"),
        dict(id="V02", dur=2.6,
             segs=[img_shot(H3 / "1920x1080-05-pano.png",
                            "docs/review/rc3-accept/h3/shots/1920x1080-05-pano.png",
                            "walkthrough 02-gate-panorama @ 5.89s / H3 intro flow", "山门全景", zoom=1.04)],
             source="rc.3 实机 山门全景",
             sub="十六岁上山，山门在雾里。", audio="bgm-1 → bgm-2"),
        dict(id="V03", dur=2.4,
             segs=[img_shot(H3 / "1920x1080-03-intro-a.png",
                            "docs/review/rc3-accept/h3/shots/1920x1080-03-intro-a.png",
                            "H3 flow @ 13.64s（intro-a 段）", "进场 CG intro-a", zoom=1.04)],
             source="rc.3 实机 进场 CG intro-a",
             sub="一年只够做一件事。", audio="bgm-2 → bgm-3"),
        dict(id="V04", dur=2.6,
             segs=[img_shot(H3 / "1920x1080-07-first-card.png",
                            "docs/review/rc3-accept/h3/shots/1920x1080-07-first-card.png",
                            "H3 flow @ 40.09s / walkthrough 首卡 @ 11.30s", "首卡", zoom=1.05)],
             source="rc.3 实机 首卡「你从哪儿来」",
             sub="每个选择，都标着价。", audio="bgm-3 → bgm-4 + 原创翻页音"),
        dict(id="V05", dur=4.8, segs=scenes_v,
             source="rc.3 实机 回旧 12 场景（舆图→百宝阁）",
             sub="宗门十二景。", audio="bgm-4 → bgm-5 → bgm-6"),
        dict(id="V06", dur=2.8,
             segs=[img_shot(WALK / "1920x1080-08-duel.jpg",
                            "docs/review/r23/A3/sources/1920x1080-08-duel.jpg",
                            "walkthrough 08-duel @ 113.16s", "斗法", zoom=1.05)],
             source="rc.3 实机 斗法（剑冢试剑）",
             sub="剑冢试剑，出招拆招。", audio="battle + 原创受击音"),
        dict(id="V07", dur=3.0,
             segs=[img_shot(WALK / "1920x1080-09-tribulation-q1.jpg",
                            "docs/review/r23/A3/sources/1920x1080-09-tribulation-q1.jpg",
                            "walkthrough 09-tribulation-q1 @ 114.80s", "渡劫台·第一问", zoom=1.04)],
             source="rc.3 实机 渡劫台·第一问",
             sub="上台那天，雷问你三句。", audio="battle + 原创炮击音"),
        dict(id="V08", dur=2.8,
             segs=[img_shot(WALK / "1920x1080-10-settlement.jpg",
                            "docs/review/r23/A3/sources/1920x1080-10-settlement.jpg",
                            "walkthrough 10-settlement @ 117.87s", "大限/结算", zoom=1.04)],
             source="rc.3 实机 大限/结算页",
             sub="12 类结局，各有判词。", audio="ending + 原创收束音"),
        dict(id="V09", dur=2.0,
             segs=[img_shot(WALK / "1920x1080-11-codex.jpg",
                            "docs/review/r23/A3/sources/1920x1080-11-codex.jpg",
                            "walkthrough 11-codex @ 118.98s", "图鉴", zoom=1.04)],
             source="rc.3 实机 百册·跨世图鉴",
             sub="下一世，换一种活法。", audio="ending"),
        dict(id="V10", dur=5.2, layout="v_end",
             segs=[img_shot(H2, "docs/review/rc3-accept/h2/H2-default-A-1920x1080.png",
                            "walkthrough 01-title @ 1.36s（H2 定稿 A）", "片尾落版", zoom=1.03)],
             source="rc.3 实机 标题页（H2 定稿 A）压暗片尾 + R-19-01 数字 + 发售信息占位",
             audio="ending 淡出"),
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
            if vertical and s.get("layout") == "v_end":
                bg = fit_cover(im, W, H).filter(ImageFilter.GaussianBlur(30))
                bg = Image.eval(bg, lambda v: int(v * 0.58)).convert("RGB")
                im = bg
            elif vertical and not s.get("full"):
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
        floor = 0.68 if vertical else 0.55
        out_floor = 0.95 if vertical else 0.55
        if tnow < 0.6:
            k = floor + (1 - floor) * (tnow / 0.6)
            frame = Image.eval(frame, lambda v, k=k: int(v * k))
        if tnow > total - 0.8:
            k = out_floor + (1 - out_floor) * max(0.0, (total - tnow) / 0.8)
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
    if i0 < 0:
        clip = clip[-i0:]
        i0 = 0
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


def load_sfx(name: str) -> np.ndarray:
    return decode_audio(SFX / name)


def build_audio_h(total: float, out_wav: Path):
    n = int(round(total * SR))
    mix = np.zeros((n, 2), dtype=np.float32)
    tracks = {k: decode_audio(BGM / f"{k}.mp3") for k in
              ["bgm-1", "bgm-2", "bgm-3", "bgm-4", "bgm-5", "bgm-6", "battle", "ending"]}
    amb = decode_audio(VOICE / "intro-amb.mp3")
    # H4 回旧 8 首全部入混：6 首日常曲铺前半段，battle 接斗法/渡劫，ending 收束
    add_clip(mix, slice_clip(tracks["bgm-1"], 0.0, 9.0), 0.0, gain=0.78, fade_in=1.0, fade_out=1.8)
    add_clip(mix, slice_clip(tracks["bgm-2"], 8.0, 15.0), 7.0, gain=0.78, fade_in=1.5, fade_out=1.8)
    add_clip(mix, slice_clip(tracks["bgm-3"], 10.0, 18.0), 12.0, gain=0.76, fade_in=1.5, fade_out=1.8)
    add_clip(mix, slice_clip(tracks["bgm-4"], 4.0, 12.0), 17.0, gain=0.74, fade_in=1.5, fade_out=1.8)
    add_clip(mix, slice_clip(tracks["bgm-5"], 0.0, 7.0), 22.0, gain=0.74, fade_in=1.5, fade_out=1.8)
    add_clip(mix, slice_clip(tracks["bgm-6"], 20.0, 27.0), 25.8, gain=0.74, fade_in=1.5, fade_out=1.8)
    add_clip(mix, slice_clip(tracks["battle"], 0.0, 16.0), 28.0, gain=0.72, fade_in=1.8, fade_out=2.2)
    add_clip(mix, slice_clip(tracks["ending"], 0.0, 18.0), 42.0, gain=0.86, fade_in=2.0, fade_out=2.4)
    add_clip(mix, slice_clip(amb, 0.0, min(60.0, total)), 0.0, gain=0.20, fade_in=1.5, fade_out=2.5)
    # 项目原创程序化音效（docs/review/audio-audition/audio，metadata 标项目原创）
    sfx_events = [
        (0.25, "01-click-confirm-C.mp3", 0.35, 0.0, 0.3),
        (11.0, "11-page-turn-B.mp3", 0.50, 0.05, 0.2),
        (14.8, "01-click-confirm-A.mp3", 0.40, 0.05, 0.2),
        (15.4, "06-pickup-A.mp3", 0.34, 0.05, 0.2),
        (17.5, "06-pickup-B.mp3", 0.34, 0.05, 0.2),
        (19.6, "06-pickup-C.mp3", 0.34, 0.05, 0.2),
        (21.7, "06-pickup-A.mp3", 0.34, 0.05, 0.2),
        (25.8, "11-page-turn-A.mp3", 0.40, 0.05, 0.2),
        (26.6, "04-hit-A.mp3", 0.55, 0.03, 0.2),
        (28.4, "08-impact-B.mp3", 0.55, 0.03, 0.2),
        (29.6, "07-cannon-A.mp3", 0.55, 0.03, 0.2),
        (31.2, "09-boss-phase-A.mp3", 0.55, 0.03, 0.2),
        (33.4, "07-cannon-C.mp3", 0.55, 0.03, 0.2),
        (37.8, "09-boss-phase-B.mp3", 0.50, 0.03, 0.2),
        (42.0, "05-death-C.mp3", 0.55, 0.03, 0.3),
        (46.2, "02-upgrade-B.mp3", 0.45, 0.05, 0.2),
        (49.2, "03-evolve-B.mp3", 0.45, 0.05, 0.3),
        (49.4, "01-click-confirm-C.mp3", 0.30, 0.05, 0.2),
    ]
    for t0, name, gain, fi, fo in sfx_events:
        add_clip(mix, load_sfx(name), t0, gain=gain, fade_in=fi, fade_out=fo)
    write_wav(out_wav, mix, SR)
    normalize_wav(out_wav)


def build_audio_v(total: float, out_wav: Path):
    n = int(round(total * SR))
    mix = np.zeros((n, 2), dtype=np.float32)
    tracks = {k: decode_audio(BGM / f"{k}.mp3") for k in
              ["bgm-1", "bgm-2", "bgm-3", "bgm-4", "bgm-5", "bgm-6", "battle", "ending"]}
    amb = decode_audio(VOICE / "intro-amb.mp3")
    add_clip(mix, slice_clip(tracks["bgm-1"], 0.0, 6.0), 0.0, gain=0.78, fade_in=0.8, fade_out=1.5)
    add_clip(mix, slice_clip(tracks["bgm-2"], 8.0, 13.0), 4.0, gain=0.78, fade_in=1.2, fade_out=1.5)
    add_clip(mix, slice_clip(tracks["bgm-3"], 10.0, 15.0), 7.5, gain=0.76, fade_in=1.2, fade_out=1.5)
    add_clip(mix, slice_clip(tracks["bgm-4"], 4.0, 9.0), 10.5, gain=0.74, fade_in=1.2, fade_out=1.5)
    add_clip(mix, slice_clip(tracks["bgm-5"], 0.0, 5.0), 13.5, gain=0.74, fade_in=1.2, fade_out=1.5)
    add_clip(mix, slice_clip(tracks["bgm-6"], 20.0, 25.0), 16.0, gain=0.74, fade_in=1.2, fade_out=1.5)
    add_clip(mix, slice_clip(tracks["battle"], 0.0, 8.0), 17.0, gain=0.72, fade_in=1.4, fade_out=1.8)
    add_clip(mix, slice_clip(tracks["ending"], 0.0, 9.0), 22.0, gain=0.86, fade_in=1.5, fade_out=1.8)
    add_clip(mix, slice_clip(amb, 0.0, 30.0), 0.0, gain=0.18, fade_in=0.8, fade_out=1.8)
    sfx_events = [
        (0.25, "01-click-confirm-C.mp3", 0.35, 0.0, 0.2),
        (6.8, "11-page-turn-B.mp3", 0.45, 0.05, 0.2),
        (9.4, "01-click-confirm-A.mp3", 0.35, 0.05, 0.2),
        (10.2, "06-pickup-A.mp3", 0.30, 0.05, 0.2),
        (12.0, "06-pickup-B.mp3", 0.30, 0.05, 0.2),
        (13.8, "06-pickup-C.mp3", 0.30, 0.05, 0.2),
        (17.0, "04-hit-A.mp3", 0.50, 0.03, 0.2),
        (18.4, "07-cannon-A.mp3", 0.50, 0.03, 0.2),
        (20.0, "09-boss-phase-A.mp3", 0.50, 0.03, 0.2),
        (22.0, "05-death-C.mp3", 0.50, 0.03, 0.2),
        (24.2, "02-upgrade-B.mp3", 0.40, 0.05, 0.2),
        (24.8, "03-evolve-B.mp3", 0.40, 0.05, 0.2),
    ]
    for t0, name, gain, fi, fo in sfx_events:
        add_clip(mix, load_sfx(name), t0, gain=gain, fade_in=fi, fade_out=fo)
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
        f"> R23-A3 · rc.3 重剪 · {W}×{H} · {FPS}fps · {total:.1f}s · 字幕烧录",
        "> 画面全部取自 rc.3 实机：标题方案 A（`docs/review/rc3-accept/h2/`）、恢复的进场 CG（`h3/shots/`）、回旧 12 场景（`h1/current/`）、斗法/渡劫/大限/图鉴（`docs/review/r23/A3/sources/`，取自 `deliver/R23-ACCEPT` rc.3 走查，基线同为 `fb2852f`）。",
        "> 音轨 = H4 回旧 8 首 BGM（`bgm-1..6` / `battle` / `ending`）+ `intro-amb.mp3` + 项目原创程序化音效（`docs/review/audio-audition/audio/*.mp3`）；不使用 W7 `.ogg`（ASSET-VETO）。",
        "> 口径：R-19-01（755 事件 / 约 38.6 万字 / 12 类结局 / 单世 129 卡 / 280 世 12/12 / 合并最高 11.43% / 单 seed 最坏 22.5%）。价格、发售日、主体为占位「待用户定」。",
        "",
        "| 镜号 | 入点 | 出点 | 时长(s) | 画面来源（文件） | 源时间码 / 说明 | 画面 | 字幕 | 音乐/音效 |",
        "|---|---|---|---:|---|---|---|---|---|",
    ]
    t = 0.0
    rows = []
    for s in shots:
        a = t
        b = t + s["dur"]
        sub = s.get("sub", "").replace("\n", " / ")
        segs = s["segs"]
        if len(segs) == 1:
            seg = segs[0]
            lines.append(
                f"| {s['id']} | {a:05.2f} | {b:05.2f} | {s['dur']:.1f} | `{seg['src']}` | {seg['timecode']} | {seg.get('label', '')} | {sub or '—'} | {s['audio']} |"
            )
            rows.append([s["id"], f"{a:.2f}", f"{b:.2f}", f"{s['dur']:.1f}", seg["src"],
                         seg["timecode"], seg.get("label", ""), sub, s["audio"]])
        else:
            acc = 0.0
            for i, seg in enumerate(segs):
                sd = seg.get("dur", s["dur"] / len(segs))
                sa = a + acc
                sb = min(b, sa + sd)
                acc += sd
                sid = f"{s['id']}.{i + 1:02d}"
                lines.append(
                    f"| {sid} | {sa:05.2f} | {sb:05.2f} | {sd:.2f} | `{seg['src']}` | {seg['timecode']} | {seg.get('label', '')} | {sub or '—'} | {s['audio']} |"
                )
                rows.append([sid, f"{sa:.2f}", f"{sb:.2f}", f"{sd:.2f}", seg["src"],
                             seg["timecode"], seg.get("label", ""), sub, s["audio"]])
        t = b
    lines += ["", f"合计 **{total:.1f}s**；硬切 + 首尾淡入淡出；无旁白（字幕即文案）；片尾含 R-19-01 数字、发售信息占位与 AI 披露（与 `src/legal-config.js` 同口径）。"]
    path_md.write_text("\n".join(lines) + "\n", encoding="utf-8")
    with path_csv.open("w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f)
        w.writerow(["shot", "in", "out", "dur_s", "source_file", "source_timecode", "label", "subtitle", "audio"])
        w.writerows(rows)


def main():
    import sys
    only = sys.argv[1] if len(sys.argv) > 1 else None
    OUT.mkdir(parents=True, exist_ok=True)
    shots_h, shots_v = build_shot_defs()
    total_h = sum(s["dur"] for s in shots_h)
    total_v = sum(s["dur"] for s in shots_v)
    assert abs(total_h - 60.0) < 1e-6, total_h
    assert abs(total_v - 30.0) < 1e-6, total_v

    tmp = Path("/tmp/r23_a3_build")
    tmp.mkdir(parents=True, exist_ok=True)
    audio_h = tmp / "audio_h.wav"
    audio_v = tmp / "audio_v.wav"
    print("mixing audio ...")
    build_audio_h(total_h, audio_h)
    build_audio_v(total_v, audio_v)

    out_h = OUT / "lingxu-1.0-trailer-16x9-1080p.mp4"
    out_v = OUT / "lingxu-1.0-trailer-9x16-30s.mp4"
    if only in (None, "16x9"):
        print("rendering 16:9 (60s) ...")
        render_video(shots_h, 1920, 1080, False, out_h, audio_h, cover_at=1.2,
                     cover_path=OUT / "cover-16x9.jpg")
    if only in (None, "9x16"):
        print("rendering 9:16 (30s) ...")
        render_video(shots_v, 1080, 1920, True, out_v, audio_v, cover_at=1.0,
                     cover_path=OUT / "cover-9x16.jpg")

    write_shotlist(shots_h, OUT / "SHOTLIST-16x9.md", OUT / "SHOTLIST-16x9.csv",
                   "R23-A3 主预告片 16:9 镜头表（rc.3 重剪 · 60s）", 1920, 1080, total_h)
    write_shotlist(shots_v, OUT / "SHOTLIST-9x16.md", OUT / "SHOTLIST-9x16.csv",
                   "R23-A3 竖屏短版 9:16 镜头表（rc.3 重剪 · 30s）", 1080, 1920, total_v)
    print("all done.")


if __name__ == "__main__":
    main()
