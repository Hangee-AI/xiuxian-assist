#!/usr/bin/env python3
"""H-04C — 立绘定稿：扩散底图 + 矢量补道具 / 图标矢量重画 / 拼版。

做法：
  - 底图沿用 H-04R 选定的 5 张头像（DreamShaper-8 + LCM LoRA，OpenRAIL 可商用，基线已有），
    只清理画错的旧道具，脸与衣纹保留原像素，不做重绘。
  - 道具层、3 个图标、苏持戒尺全部是手写 SVG 矢量（色值取 docs/ART_DIRECTION.md 与 src/style.css 的
    现有色板），用本机 Chrome headless 光栅化为 1024x1024 RGBA 透明层，再与底图合成。
  - 全程本地，无外部生成服务，不使用 SDXL-turbo 等不可商用权重。

复跑：
  python3 scripts/art/build-h04c.py
"""
from __future__ import annotations

import json
import math
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[2]
BASE_DIR = ROOT / "docs/art/gen/h04r"
OUT = ROOT / "docs/art/gen/h04c"
SVG_DIR = OUT / "layers/svg"
LAYER_DIR = OUT / "layers/png"
CLEAN_DIR = OUT / "layers/base_clean"
THUMB_DIR = OUT / "thumbs40"

CHROME = "/opt/google/chrome/chrome"
CJK_SERIF = "Noto Serif CJK SC"
CJK_SANS = "Noto Sans CJK SC"
FONT_SANS_FILE = "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc"
FONT_SANS_BOLD = "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"

# 色板（docs/ART_DIRECTION.md §3 + src/style.css 变量 + H-04R 底图取样）
INK = "#0e1015"
PAPER = "#efe2c4"
PAPER_LIGHT = "#f5ecd6"
PAPER_DARK = "#c9b78e"
GOLD = "#d9a94a"
GOLD_LIGHT = "#e8c98a"
GOLD_DARK = "#9c7430"
JADE = "#187073"
JADE_LIGHT = "#8fbfa8"
JADE_PALE = "#d3e8dd"
JADE_DARK = "#0f5356"
VERMILION = "#b84436"
STEEL = "#a9b5b9"
STEEL_DARK = "#718085"
STEEL_LIGHT = "#dbe4e6"
BAMBOO = "#d8b26a"
BAMBOO_DARK = "#8f6b33"
ROBE_DARK = "#080a10"
SKIN_WARM = "#e8b99a"


# ---------------------------------------------------------------- SVG helpers
def svg(body: str, w: int = 1024, h: int = 1024) -> str:
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" '
        f'viewBox="0 0 {w} {h}">\n{body}\n</svg>\n'
    )


def polar(cx, cy, r, deg):
    a = math.radians(deg)
    return (cx + r * math.cos(a), cy + r * math.sin(a))


def xy(p):
    return f"{p[0]:.1f} {p[1]:.1f}"


def annular(cx, cy, r_in, r_out, a0, a1):
    p0 = polar(cx, cy, r_out, a0)
    p1 = polar(cx, cy, r_out, a1)
    p2 = polar(cx, cy, r_in, a1)
    p3 = polar(cx, cy, r_in, a0)
    large = 1 if abs(a1 - a0) > 180 else 0
    return (
        f"M {xy(p0)} A {r_out} {r_out} 0 {large} 1 {xy(p1)} "
        f"L {xy(p2)} A {r_in} {r_in} 0 {large} 0 {xy(p3)} Z"
    )


def arc(cx, cy, r, a0, a1):
    p0 = polar(cx, cy, r, a0)
    p1 = polar(cx, cy, r, a1)
    large = 1 if abs(a1 - a0) > 180 else 0
    return f"M {xy(p0)} A {r} {r} 0 {large} 1 {xy(p1)}"


# ---------------------------------------------------------------- prop SVGs
def svg_chen():
    cx, cy = 922, 752
    a0, a1 = -130, -58
    r_in, r_out = 104, 282
    leaf = annular(cx, cy, r_in, r_out, a0, a1)
    leaf_band = annular(cx, cy, 250, r_out - 6, a0 + 2, a1 - 2)
    parts = []
    # 扇骨（纸面下的细骨：先画，再由纸叶压住外段）
    for i in range(9):
        ang = a0 + (a1 - a0) * i / 8
        pa = polar(cx, cy, 16, ang)
        pb = polar(cx, cy, r_out - 4, ang)
        parts.append(
            f'<line x1="{pa[0]:.1f}" y1="{pa[1]:.1f}" x2="{pb[0]:.1f}" y2="{pb[1]:.1f}" '
            f'stroke="{INK}" stroke-width="13" stroke-linecap="round"/>'
        )
        parts.append(
            f'<line x1="{pa[0]:.1f}" y1="{pa[1]:.1f}" x2="{pb[0]:.1f}" y2="{pb[1]:.1f}" '
            f'stroke="{BAMBOO}" stroke-width="6" stroke-linecap="round"/>'
        )
    # 大边骨
    for ang in (a0, a1):
        pa = polar(cx, cy, 10, ang)
        pb = polar(cx, cy, r_out + 2, ang)
        parts.append(
            f'<line x1="{pa[0]:.1f}" y1="{pa[1]:.1f}" x2="{pb[0]:.1f}" y2="{pb[1]:.1f}" '
            f'stroke="{INK}" stroke-width="20" stroke-linecap="round"/>'
        )
        parts.append(
            f'<line x1="{pa[0]:.1f}" y1="{pa[1]:.1f}" x2="{pb[0]:.1f}" y2="{pb[1]:.1f}" '
            f'stroke="{GOLD}" stroke-width="10" stroke-linecap="round"/>'
        )
    # 纸面
    parts.append(
        f'<path d="{leaf}" fill="{PAPER_LIGHT}" stroke="{INK}" stroke-width="13" '
        f'stroke-linejoin="round"/>'
    )
    parts.append(f'<path d="{leaf_band}" fill="#e3d2ab" opacity="0.75"/>')
    # 纸面折痕（细骨印）
    for i in range(1, 8):
        ang = a0 + (a1 - a0) * i / 8
        pa = polar(cx, cy, r_in + 4, ang)
        pb = polar(cx, cy, r_out - 6, ang)
        parts.append(
            f'<line x1="{pa[0]:.1f}" y1="{pa[1]:.1f}" x2="{pb[0]:.1f}" y2="{pb[1]:.1f}" '
            f'stroke="{PAPER_DARK}" stroke-width="3" opacity="0.8"/>'
        )
    # 扇面：水墨竹枝（扁平墨块，不写字）
    def fpt(r, ang):
        return polar(cx, cy, r, ang)

    stem1 = [fpt(118, -112), fpt(176, -116), fpt(236, -124)]
    stem2 = [fpt(126, -93), fpt(186, -91), fpt(246, -86)]
    parts.append(
        f'<path d="M {xy(stem1[0])} Q {xy(stem1[1])} {xy(stem1[2])}" fill="none" '
        f'stroke="#2b3433" stroke-width="7" stroke-linecap="round"/>'
    )
    parts.append(
        f'<path d="M {xy(stem2[0])} Q {xy(stem2[1])} {xy(stem2[2])}" fill="none" '
        f'stroke="#2b3433" stroke-width="6" stroke-linecap="round"/>'
    )
    for r, ang, rot in [
        (186, -121, -34), (206, -113, 28), (222, -127, -52),
        (196, -84, 36), (220, -90, -30), (238, -80, 24),
    ]:
        p = fpt(r, ang)
        parts.append(
            f'<ellipse cx="{p[0]:.1f}" cy="{p[1]:.1f}" rx="20" ry="6.5" '
            f'fill="#2b3433" transform="rotate({rot} {p[0]:.1f} {p[1]:.1f})"/>'
        )
    # 朱印
    sx, sy = fpt(238, -102)
    parts.append(
        f'<rect x="{sx - 15:.1f}" y="{sy - 15:.1f}" width="30" height="30" rx="4" '
        f'fill="{VERMILION}" stroke="{INK}" stroke-width="4"/>'
    )
    parts.append(
        f'<rect x="{sx - 8:.1f}" y="{sy - 8:.1f}" width="16" height="16" fill="none" '
        f'stroke="{PAPER_LIGHT}" stroke-width="3"/>'
    )
    # 扇轴钉
    parts.append(
        f'<circle cx="{cx}" cy="{cy}" r="14" fill="{GOLD}" stroke="{INK}" stroke-width="7"/>'
    )
    # 眉疤（跨右眉外段，在脸上不越界）；脸其余不动
    parts.append(
        f'<g id="brow-scar">'
        f'<path d="M 651 262 C 650 276 648 290 646 304" fill="none" '
        f'stroke="#e3b895" stroke-width="12" stroke-linecap="round"/>'
        f'<path d="M 656 236 C 653 258 650 280 645 304" fill="none" '
        f'stroke="#b56b55" stroke-width="4" stroke-linecap="round"/>'
        f'<path d="M 655 238 C 652 258 649 278 644 302" fill="none" '
        f'stroke="#f0d6c2" stroke-width="1.8" stroke-linecap="round"/>'
        f'<path d="M 655 254 L 663 249 M 650 282 L 658 277" fill="none" '
        f'stroke="#f1d8c4" stroke-width="3.5" stroke-linecap="round"/>'
        f'</g>'
    )
    return svg("\n".join(parts))


def svg_sword_keeper():
    # 轴：从肩后 B 指向上方断口 T；t 为横向（负=画面左）
    B = np.array([325.0, 400.0])
    T = np.array([152.0, 158.0])
    axis = T - B
    L = float(np.linalg.norm(axis))
    u = axis / L
    p = np.array([-u[1], u[0]])  # 屏幕左上侧为负? 固定方向即可
    # p = (0.813, -0.581)：正侧朝画面右上
    p = np.array([-u[1], u[0]])
    if p[0] < 0:
        p = -p

    def pt(s, t):
        v = B + axis * s + p * t
        return (float(v[0]), float(v[1]))

    def poly_pts(pts):
        return " ".join(f"{x:.1f},{y:.1f}" for x, y in pts)

    parts = []
    # 断剑剑身（钢）
    blade_pts = [pt(-0.10, -34), pt(0.88, -34)]
    # 断口锯齿（从 t=-34 向 +34）
    jag = [
        (1.03, -30), (0.92, -24), (1.00, -16), (0.90, -8), (1.06, 0),
        (0.93, 8), (1.02, 16), (0.91, 24), (0.99, 30), (0.93, 34),
    ]
    for s, t in jag:
        blade_pts.append(pt(s, t))
    blade_pts += [pt(-0.10, 34)]
    parts.append(
        f'<polygon points="{poly_pts(blade_pts)}" fill="{STEEL}" stroke="{INK}" '
        f'stroke-width="12" stroke-linejoin="round"/>'
    )
    # 钢面暗部与亮线
    shade = [pt(-0.08, 4), pt(0.86, 4), pt(0.93, 34), pt(-0.08, 34)]
    parts.append(f'<polygon points="{poly_pts(shade)}" fill="{STEEL_DARK}"/>')
    hl = [pt(-0.08, -26), pt(0.86, -26), pt(0.86, -17), pt(-0.08, -17)]
    parts.append(f'<polygon points="{poly_pts(hl)}" fill="{STEEL_LIGHT}" opacity="0.85"/>')
    # 裹布条：5 段，交错压叠
    bands = [
        (0.00, 0.19, 41, "#d9ccb1", -2),
        (0.15, 0.35, 43, "#c6b795", 3),
        (0.31, 0.51, 42, "#d9ccb1", -1),
        (0.47, 0.67, 43, "#c6b795", 2),
        (0.63, 0.83, 41, "#d9ccb1", -2),
    ]
    for s0, s1, w, fill, skew in bands:
        pts = [
            pt(s0, -w - 3), pt(s0 + 0.015, -w + 6), pt(s0 + 0.03, w - 4),
            pt(s1, w + 4), pt(s1 - 0.012, w - 8), pt(s1 + skew * 0.003, -w - 2),
            pt(s1 - 0.02, -w + 5),
        ]
        parts.append(
            f'<polygon points="{poly_pts(pts)}" fill="{fill}" stroke="{INK}" '
            f'stroke-width="9" stroke-linejoin="round"/>'
        )
        # 布褶
        for f, tt in [(0.45, -20), (0.50, 12)]:
            a = pt(s0 + (s1 - s0) * f, tt)
            b = pt(s0 + (s1 - s0) * f + 0.02, tt + 15)
            parts.append(
                f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" '
                f'stroke="#9c8d6e" stroke-width="4" stroke-linecap="round"/>'
            )
    # 布尾两条（飘向左）
    parts.append(
        f'<path d="M 172 240 C 146 232 126 214 100 222 L 96 238 C 122 232 142 254 166 260 Z" '
        f'fill="#d9ccb1" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    )
    parts.append(
        f'<path d="M 178 266 C 152 264 136 274 114 266 L 112 280 C 136 290 158 282 186 284 Z" '
        f'fill="#c6b795" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    )
    # 旧红绳束口
    c0, c1 = pt(0.065, -44), pt(0.115, 44)
    c2, c3 = pt(0.14, 44), pt(0.09, -44)
    parts.append(
        f'<polygon points="{poly_pts([c0, c1, c3, c2])}" fill="{VERMILION}" '
        f'stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>'
    )
    kn = pt(0.10, -45)
    parts.append(
        f'<circle cx="{kn[0]:.1f}" cy="{kn[1]:.1f}" r="11" fill="{VERMILION}" '
        f'stroke="{INK}" stroke-width="6"/>'
    )
    parts.append(
        f'<path d="M {kn[0]:.1f} {kn[1]:.1f} C {kn[0] - 26:.1f} {kn[1] + 6:.1f} '
        f'{kn[0] - 34:.1f} {kn[1] + 26:.1f} {kn[0] - 46:.1f} {kn[1] + 34:.1f}" '
        f'fill="none" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>'
    )
    parts.append(
        f'<path d="M {kn[0]:.1f} {kn[1]:.1f} C {kn[0] - 26:.1f} {kn[1] + 6:.1f} '
        f'{kn[0] - 34:.1f} {kn[1] + 26:.1f} {kn[0] - 46:.1f} {kn[1] + 34:.1f}" '
        f'fill="none" stroke="{VERMILION}" stroke-width="4" stroke-linecap="round"/>'
    )
    return svg("\n".join(parts))


def svg_qingwu():
    parts = []
    # 左侧纸卷与轴
    parts.append(
        f'<rect x="106" y="460" width="32" height="262" rx="12" fill="#e8d8b2" '
        f'stroke="{INK}" stroke-width="10"/>'
    )
    parts.append(
        f'<rect x="82" y="450" width="30" height="282" rx="14" fill="{JADE}" '
        f'stroke="{INK}" stroke-width="11"/>'
    )
    for cy in (444, 738):
        parts.append(
            f'<rect x="76" y="{cy - 12}" width="42" height="24" rx="10" fill="{GOLD}" '
            f'stroke="{INK}" stroke-width="9"/>'
        )
    # 右侧纸卷与轴
    parts.append(
        f'<rect x="402" y="452" width="30" height="250" rx="12" fill="#e8d8b2" '
        f'stroke="{INK}" stroke-width="10"/>'
    )
    parts.append(
        f'<rect x="424" y="440" width="30" height="274" rx="14" fill="{JADE}" '
        f'stroke="{INK}" stroke-width="11"/>'
    )
    for cy in (434, 720):
        parts.append(
            f'<rect x="416" y="{cy - 12}" width="44" height="24" rx="10" fill="{GOLD}" '
            f'stroke="{INK}" stroke-width="9"/>'
        )
    # 展开纸面
    paper = (
        "M 116 474 C 210 458 328 452 414 464 "
        "L 430 692 C 340 684 212 696 122 710 Z"
    )
    parts.append(
        f'<path d="{paper}" fill="{PAPER_LIGHT}" stroke="{INK}" stroke-width="13" '
        f'stroke-linejoin="round"/>'
    )
    parts.append(
        f'<path d="M 134 490 C 215 476 322 470 398 480 L 412 676 '
        f'C 336 670 222 680 138 692 Z" fill="none" stroke="{PAPER_DARK}" stroke-width="3"/>'
    )
    parts.append(
        f'<path d="M 116 474 L 150 478 L 156 700 L 122 710 Z" fill="#e6d7b4"/>'
    )
    # 竖排真字（两行，古字库字形，非伪字）
    parts.append(
        f'<g font-family="\'{CJK_SERIF}\', \'Noto Serif CJK SC\', serif" font-weight="700" '
        f'font-size="44" fill="#26221d" text-anchor="middle">'
    )
    for x, chars in ((378, "清静无为"), (322, "抱元守一")):
        for i, ch in enumerate(chars):
            parts.append(f'<text x="{x}" y="{516 + i * 48}">{ch}</text>')
    parts.append("</g>")
    # 朱印「梧」
    parts.append(
        f'<rect x="238" y="482" width="36" height="36" rx="4" fill="{VERMILION}" '
        f'stroke="{INK}" stroke-width="4"/>'
    )
    parts.append(
        f'<text x="256" y="509" font-family="\'{CJK_SERIF}\', serif" font-weight="700" '
        f'font-size="25" fill="{PAPER_LIGHT}" text-anchor="middle">梧</text>'
    )
    return svg("\n".join(parts))


def svg_baitang():
    # 斜背长剑：剑柄在左上空白区，剑身斜向下、没入肩后
    P0 = np.array([100.0, 120.0])
    G = np.array([196.0, 338.0])
    B = np.array([436.0, 812.0])
    axis = B - P0
    L = float(np.linalg.norm(axis))
    u = axis / L
    p = np.array([-u[1], u[0]])
    if p[0] > 0:
        p = -p  # p 指向画面左/下

    def pt(d, t):
        v = P0 + u * d + p * t
        return (float(v[0]), float(v[1]))

    def P(pts):
        return " ".join(f"{x:.1f},{y:.1f}" for x, y in pts)

    dpom = 0.0
    dguard = float(np.linalg.norm(G - P0))
    dtip = L
    parts = []
    # 剑身
    blade_pts = [
        pt(dguard + 6, -25), pt(dtip, -16), pt(dtip + 14, 0), pt(dtip, 16),
        pt(dguard + 6, 25),
    ]
    parts.append(
        f'<polygon points="{P(blade_pts)}" fill="{STEEL_LIGHT}" stroke="{INK}" '
        f'stroke-width="12" stroke-linejoin="round"/>'
    )
    # 血槽/暗面
    shade = [pt(dguard + 12, 5), pt(dtip - 6, 4), pt(dtip, 16), pt(dguard + 8, 25)]
    parts.append(f'<polygon points="{P(shade)}" fill="{STEEL}"/>')
    ridge_a, ridge_b = pt(dguard + 8, 0), pt(dtip + 4, 0)
    parts.append(
        f'<line x1="{ridge_a[0]:.1f}" y1="{ridge_a[1]:.1f}" x2="{ridge_b[0]:.1f}" '
        f'y2="{ridge_b[1]:.1f}" stroke="#5b676c" stroke-width="4"/>'
    )
    hl_a, hl_b = pt(dguard + 14, -15), pt(dtip - 16, -10)
    parts.append(
        f'<line x1="{hl_a[0]:.1f}" y1="{hl_a[1]:.1f}" x2="{hl_b[0]:.1f}" '
        f'y2="{hl_b[1]:.1f}" stroke="{PAPER_LIGHT}" stroke-width="5" opacity="0.85"/>'
    )
    # 剑格
    guard = [
        pt(dguard - 14, -62), pt(dguard + 10, -62), pt(dguard + 22, -34),
        pt(dguard + 22, 34), pt(dguard + 10, 62), pt(dguard - 14, 62),
        pt(dguard - 26, 34), pt(dguard - 26, -34),
    ]
    parts.append(
        f'<polygon points="{P(guard)}" fill="{PAPER_LIGHT}" stroke="{INK}" '
        f'stroke-width="11" stroke-linejoin="round"/>'
    )
    gc = pt(dguard, 0)
    parts.append(
        f'<circle cx="{gc[0]:.1f}" cy="{gc[1]:.1f}" r="15" fill="{JADE}" '
        f'stroke="{INK}" stroke-width="8"/>'
    )
    # 剑柄
    grip = [
        pt(6, -16), pt(dguard - 16, -15), pt(dguard - 16, 15), pt(6, 16),
    ]
    parts.append(
        f'<polygon points="{P(grip)}" fill="#171a21" stroke="{INK}" '
        f'stroke-width="11" stroke-linejoin="round"/>'
    )
    # 缠绳菱形纹
    for d in (34, 78, 122, 166, 206):
        a = pt(d - 20, -14)
        b = pt(d + 16, 14)
        c = pt(d - 20, 14)
        e = pt(d + 16, -14)
        parts.append(
            f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" '
            f'stroke="{PAPER}" stroke-width="7" stroke-linecap="round"/>'
        )
        parts.append(
            f'<line x1="{c[0]:.1f}" y1="{c[1]:.1f}" x2="{e[0]:.1f}" y2="{e[1]:.1f}" '
            f'stroke="{PAPER}" stroke-width="7" stroke-linecap="round"/>'
        )
    # 剑首
    parts.append(
        f'<circle cx="{P0[0]:.1f}" cy="{P0[1]:.1f}" r="22" fill="{STEEL_LIGHT}" '
        f'stroke="{INK}" stroke-width="11"/>'
    )
    parts.append(
        f'<circle cx="{P0[0]:.1f}" cy="{P0[1]:.1f}" r="8" fill="{JADE}" '
        f'stroke="{INK}" stroke-width="5"/>'
    )
    # 红穗
    parts.append(
        f'<path d="M 94 142 C 78 168 70 198 76 232" fill="none" stroke="{INK}" '
        f'stroke-width="11" stroke-linecap="round"/>'
    )
    parts.append(
        f'<path d="M 94 142 C 78 168 70 198 76 232" fill="none" stroke="{VERMILION}" '
        f'stroke-width="5" stroke-linecap="round"/>'
    )
    parts.append(
        f'<circle cx="76" cy="238" r="12" fill="{VERMILION}" stroke="{INK}" stroke-width="7"/>'
    )
    parts.append(
        f'<path d="M 66 248 C 54 278 48 306 46 336 L 60 342 C 64 312 70 282 78 256 Z" '
        f'fill="{VERMILION}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    )
    parts.append(
        f'<path d="M 80 254 C 78 286 76 314 78 344 L 94 342 C 94 314 94 284 92 252 Z" '
        f'fill="{VERMILION}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    )
    parts.append(
        f'<path d="M 96 250 C 104 280 108 310 112 334 L 124 326 C 120 300 112 272 104 246 Z" '
        f'fill="#a23a2e" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    )
    return svg("\n".join(parts))


def svg_zongzhu():
    parts = []
    # 挂绳（双股）
    for d in (
        "M 594 522 C 597 548 604 562 612 578",
        "M 628 522 C 625 548 618 562 612 578",
    ):
        parts.append(
            f'<path d="{d}" fill="none" stroke="#2b2011" stroke-width="13" stroke-linecap="round"/>'
        )
        parts.append(
            f'<path d="{d}" fill="none" stroke="{GOLD}" stroke-width="6" stroke-linecap="round"/>'
        )
    # 绳结（盘长结化繁为简：菱形 + 双耳）
    parts.append(
        f'<polygon points="612,556 640,588 612,620 584,588" fill="{VERMILION}" '
        f'stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    )
    parts.append(
        f'<polygon points="612,568 628,588 612,608 596,588" fill="none" '
        f'stroke="{GOLD_LIGHT}" stroke-width="5"/>'
    )
    parts.append(
        f'<path d="M 585 582 C 564 566 562 598 584 594" fill="none" stroke="{INK}" stroke-width="10"/>'
    )
    parts.append(
        f'<path d="M 585 582 C 564 566 562 598 584 594" fill="none" stroke="{GOLD}" stroke-width="5"/>'
    )
    parts.append(
        f'<path d="M 639 582 C 660 566 662 598 640 594" fill="none" stroke="{INK}" stroke-width="10"/>'
    )
    parts.append(
        f'<path d="M 639 582 C 660 566 662 598 640 594" fill="none" stroke="{GOLD}" stroke-width="5"/>'
    )
    # 金珠
    parts.append(
        f'<circle cx="612" cy="634" r="14" fill="{GOLD}" stroke="{INK}" stroke-width="7"/>'
    )
    parts.append(f'<circle cx="607" cy="629" r="4" fill="{GOLD_LIGHT}"/>')
    # 青玉璧
    parts.append(
        f'<circle cx="612" cy="678" r="49" fill="{JADE_LIGHT}" stroke="{INK}" stroke-width="11"/>'
    )
    parts.append(
        f'<circle cx="612" cy="678" r="18" fill="#0d1920" stroke="{INK}" stroke-width="9"/>'
    )
    parts.append(
        f'<path d="M 578 672 C 584 650 604 644 622 650" fill="none" stroke="{JADE_DARK}" '
        f'stroke-width="6" stroke-linecap="round"/>'
    )
    parts.append(
        f'<path d="M 646 686 C 640 706 620 714 602 708" fill="none" stroke="{JADE_DARK}" '
        f'stroke-width="6" stroke-linecap="round"/>'
    )
    parts.append(
        f'<path d="M 589 648 C 601 637 618 634 630 640" fill="none" stroke="{JADE_PALE}" '
        f'stroke-width="8" stroke-linecap="round"/>'
    )
    parts.append(
        f'<path d="M 572 678 A 40 40 0 0 1 590 646" fill="none" stroke="{PAPER_LIGHT}" '
        f'stroke-width="7" stroke-linecap="round"/>'
    )
    # 玉坠流苏
    parts.append(
        f'<line x1="612" y1="726" x2="612" y2="748" stroke="{INK}" stroke-width="12"/>'
    )
    parts.append(
        f'<line x1="612" y1="726" x2="612" y2="748" stroke="{GOLD}" stroke-width="5"/>'
    )
    parts.append(
        f'<rect x="594" y="746" width="36" height="20" rx="8" fill="{GOLD}" '
        f'stroke="{INK}" stroke-width="7"/>'
    )
    parts.append(
        f'<path d="M 598 766 C 588 794 586 822 590 846 L 634 846 C 638 822 636 794 626 766 Z" '
        f'fill="{JADE_LIGHT}" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>'
    )
    for x in (603, 612, 621, 629):
        parts.append(
            f'<line x1="{x}" y1="774" x2="{x - (x - 612) * 0.15:.1f}" y2="840" '
            f'stroke="{JADE_DARK}" stroke-width="3.5"/>'
        )
    return svg("\n".join(parts))


def svg_su_law_ruler():
    parts = []
    # 斜置戒尺：深木色 + 裂痕 + 红绳
    # 轴从下左到上右
    A = np.array([318.0, 872.0])
    Bp = np.array([700.0, 168.0])
    axis = Bp - A
    L = float(np.linalg.norm(axis))
    u = axis / L
    p = np.array([-u[1], u[0]])

    def pt(d, t):
        v = A + u * d + p * t
        return (float(v[0]), float(v[1]))

    def P(pts):
        return " ".join(f"{x:.1f},{y:.1f}" for x, y in pts)

    # 尺身（略带收腰）
    body = [
        pt(0, -58), pt(L * 0.45, -54), pt(L, -50), pt(L + 10, 0), pt(L, 50),
        pt(L * 0.55, 55), pt(0, 58), pt(-10, 0),
    ]
    parts.append(
        f'<polygon points="{P(body)}" fill="#5c3c2c" stroke="{INK}" '
        f'stroke-width="14" stroke-linejoin="round"/>'
    )
    # 亮面（左半）
    face = [
        pt(16, -50), pt(L * 0.5, -46), pt(L - 14, -43), pt(L - 14, 4),
        pt(L * 0.5, 6), pt(16, 8),
    ]
    parts.append(f'<polygon points="{P(face)}" fill="#7a5039"/>')
    # 高光条
    hl = [pt(30, -40), pt(L * 0.5, -37), pt(L - 30, -35), pt(L - 30, -26), pt(L * 0.5, -28), pt(30, -31)]
    parts.append(f'<polygon points="{P(hl)}" fill="#966447" opacity="0.85"/>')
    # 尺身刻度（短刻线，表明是尺不是棍）
    for k, ln in ((0.08, 40), (0.15, 28), (0.22, 28), (0.29, 40)):
        a, b = pt(L * k, 54), pt(L * k + 2, 54 - ln)
        parts.append(
            f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" '
            f'stroke="#3a2418" stroke-width="8" stroke-linecap="round"/>'
        )
    # 木纹两条
    for t in (-8, 26):
        a, b = pt(40, t), pt(L - 50, t + 4)
        parts.append(
            f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" '
            f'stroke="#4f2f20" stroke-width="4" opacity="0.75"/>'
        )
    # 裂纹（裂了的戒尺）
    crack = [
        pt(L * 0.42, -50), pt(L * 0.45, -22), pt(L * 0.41, -4), pt(L * 0.46, 16),
        pt(L * 0.43, 36), pt(L * 0.44, 55),
    ]
    parts.append(
        f'<polyline points="{P(crack)}" fill="none" stroke="{INK}" stroke-width="8" '
        f'stroke-linejoin="round" stroke-linecap="round"/>'
    )
    parts.append(
        f'<polyline points="{P([(x + 7, y) for x, y in crack])}" fill="none" '
        f'stroke="{PAPER_LIGHT}" stroke-width="3" opacity="0.7"/>'
    )
    # 顶部圆孔 + 红绳结
    hole = pt(L - 46, 0)
    parts.append(
        f'<circle cx="{hole[0]:.1f}" cy="{hole[1]:.1f}" r="16" fill="#2a1811" '
        f'stroke="{INK}" stroke-width="8"/>'
    )
    parts.append(
        f'<path d="M {hole[0]:.1f} {hole[1]:.1f} C {hole[0] + 14:.1f} {hole[1] + 36:.1f} '
        f'{hole[0] + 6:.1f} {hole[1] + 62:.1f} {hole[0] + 16:.1f} {hole[1] + 96:.1f}" '
        f'fill="none" stroke="{INK}" stroke-width="14" stroke-linecap="round"/>'
    )
    parts.append(
        f'<path d="M {hole[0]:.1f} {hole[1]:.1f} C {hole[0] + 14:.1f} {hole[1] + 36:.1f} '
        f'{hole[0] + 6:.1f} {hole[1] + 62:.1f} {hole[0] + 16:.1f} {hole[1] + 96:.1f}" '
        f'fill="none" stroke="{VERMILION}" stroke-width="7" stroke-linecap="round"/>'
    )
    parts.append(
        f'<circle cx="{hole[0] + 12:.1f}" cy="{hole[1] + 44:.1f}" r="13" fill="{VERMILION}" '
        f'stroke="{INK}" stroke-width="7"/>'
    )
    parts.append(
        f'<path d="M {hole[0] + 12:.1f} {hole[1] + 54:.1f} C {hole[0] + 2:.1f} {hole[1] + 78:.1f} '
        f'{hole[0] - 4:.1f} {hole[1] + 102:.1f} {hole[0] - 2:.1f} {hole[1] + 128:.1f} '
        f'L {hole[0] + 10:.1f} {hole[1] + 132:.1f} C {hole[0] + 10:.1f} {hole[1] + 106:.1f} '
        f'{hole[0] + 18:.1f} {hole[1] + 82:.1f} {hole[0] + 24:.1f} {hole[1] + 52:.1f} Z" '
        f'fill="{VERMILION}" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
    )
    return svg("\n".join(parts))


def svg_icon_pill():
    parts = []
    cx, cy, r = 512, 524, 286
    # 主丸体：青玉 / 暗金 双色平涂（沿用 H-04 青玉金丹的配色思路，不做 3D）
    parts.append(
        f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{GOLD}" stroke="{INK}" '
        f'stroke-width="28"/>'
    )
    # 下半青玉色块（斜切平涂）
    parts.append(
        f'<path d="M {cx - 280} {cy + 62} A 286 286 0 0 0 {cx + 235} {cy + 164} '
        f'L {cx + 4} {cy + 34} Z" fill="#1f7b78"/>'
    )
    # 高光：扁平月牙块
    parts.append(
        f'<path d="M {cx - 176} {cy - 150} A 190 190 0 0 1 {cx - 48} {cy - 220} '
        f'A 138 138 0 0 0 {cx - 132} {cy - 92} Z" fill="{PAPER_LIGHT}"/>'
    )
    # 丹纹：一道扁平旋纹
    parts.append(
        f'<path d="M {cx - 94} {cy + 8} C {cx - 50} {cy - 42} {cx + 30} {cy - 34} '
        f'{cx + 64} {cy + 18} C {cx + 88} {cy + 56} {cx + 52} {cy + 104} '
        f'{cx + 4} {cy + 86}" fill="none" stroke="{INK}" stroke-width="18" '
        f'stroke-linecap="round"/>'
    )
    # 暗部小弧（平面色块，不渐变、不做出 3D 球）
    parts.append(
        f'<path d="M {cx + 96} {cy + 236} A 252 252 0 0 0 {cx + 244} {cy + 78} '
        f'A 286 286 0 0 1 {cx + 40} {cy + 268} Z" fill="#15605f" opacity="0.9"/>'
    )
    # 药星
    star = (
        f'<path d="M 796 214 L 812 262 L 858 278 L 812 294 L 796 342 L 780 294 '
        f'L 736 278 L 780 262 Z" fill="{GOLD_LIGHT}" stroke="{INK}" stroke-width="16" '
        f'stroke-linejoin="round"/>'
    )
    parts.append(star)
    return svg("\n".join(parts))


def svg_icon_talisman():
    parts = []
    # 黄纸长条（底部燕尾缺口）
    paper = (
        "M 326 132 C 380 116 640 116 698 132 "
        "L 704 782 L 640 858 L 514 812 L 392 858 L 318 782 Z"
    )
    parts.append(
        f'<path d="{paper}" fill="#e6c65c" stroke="{INK}" stroke-width="26" '
        f'stroke-linejoin="round"/>'
    )
    # 折痕暗面
    parts.append(
        f'<path d="M 602 132 L 690 136 L 696 776 L 622 822 L 602 790 Z" '
        f'fill="#cfae45" opacity="0.75"/>'
    )
    parts.append(
        f'<path d="M 372 170 L 376 760" stroke="#f3dc8d" stroke-width="8" '
        f'stroke-linecap="round" opacity="0.9"/>'
    )
    # 朱砂符纹（扁平笔触，非文字）
    red = VERMILION
    ink_red = "#8f2f25"
    parts.append(f'<g stroke="{red}" fill="none" stroke-linecap="round" stroke-linejoin="round">')
    # 顶部三点
    for x, y, rr in ((430, 232, 20), (512, 214, 24), (594, 232, 20)):
        parts.append(f'<circle cx="{x}" cy="{y}" r="{rr}" fill="{red}" stroke="none"/>')
    # 主符干
    parts.append(f'<path d="M 512 276 L 512 730" stroke-width="26"/>')
    # 顶部横钩
    parts.append(f'<path d="M 416 304 C 462 282 562 282 608 304" stroke-width="24"/>')
    parts.append(f'<path d="M 442 344 L 512 314 L 582 344" stroke-width="22"/>')
    # 左环
    parts.append(f'<path d="M 512 392 C 442 376 398 432 430 478 C 456 514 512 494 512 450" stroke-width="24"/>')
    # 右环
    parts.append(f'<path d="M 512 508 C 580 494 622 548 592 594 C 566 630 512 610 512 566" stroke-width="24"/>')
    # 下收束
    parts.append(f'<path d="M 444 646 C 482 676 542 676 580 646" stroke-width="22"/>')
    parts.append(f'<path d="M 474 700 C 498 724 526 724 550 700" stroke-width="20"/>')
    parts.append("</g>")
    # 底部朱印方块
    for x, y, s in ((592, 656, 34),):
        parts.append(
            f'<rect x="{x}" y="{y}" width="{s}" height="{s}" rx="5" fill="{ink_red}" '
            f'stroke="{INK}" stroke-width="8"/>'
        )
        parts.append(
            f'<rect x="{x + 9}" y="{y + 9}" width="{s - 18}" height="{s - 18}" '
            f'fill="none" stroke="#e6c65c" stroke-width="5"/>'
        )
    return svg("\n".join(parts))


def svg_icon_sword_intent():
    parts = []
    # 青玉剑 + 斩痕气带（无圆环、无框）
    P0 = np.array([664.0, 842.0])
    B = np.array([372.0, 176.0])
    axis = B - P0
    L = float(np.linalg.norm(axis))
    u = axis / L
    p = np.array([-u[1], u[0]])
    if p[0] < 0:
        p = -p

    def pt(d, t):
        v = P0 + u * d + p * t
        return (float(v[0]), float(v[1]))

    def P(pts):
        return " ".join(f"{x:.1f},{y:.1f}" for x, y in pts)

    dguard = L * 0.20
    # 背后主剑气（平涂弧带，两端收尖）+ 一道细弧
    parts.append(
        f'<path d="M 262 822 C 300 560 468 306 778 138 C 628 276 512 454 452 686 '
        f'C 428 770 412 818 390 852 C 350 838 306 828 262 822 Z" '
        f'fill="{JADE}" stroke="{INK}" stroke-width="20" stroke-linejoin="round"/>'
    )
    parts.append(
        f'<path d="M 724 726 C 790 618 822 506 822 388 C 846 512 812 646 748 756 Z" '
        f'fill="{JADE_LIGHT}" stroke="{INK}" stroke-width="16" stroke-linejoin="round"/>'
    )
    # 剑身
    blade = [pt(dguard + 6, -46), pt(L * 0.86, -34), pt(L, 0), pt(L * 0.86, 34), pt(dguard + 6, 46)]
    parts.append(
        f'<polygon points="{P(blade)}" fill="{JADE_PALE}" stroke="{INK}" '
        f'stroke-width="22" stroke-linejoin="round"/>'
    )
    shade = [pt(dguard + 12, 8), pt(L * 0.86, 6), pt(L - 14, 0), pt(L * 0.86, 30), pt(dguard + 8, 44)]
    parts.append(f'<polygon points="{P(shade)}" fill="{JADE_LIGHT}"/>')
    ridge_a, ridge_b = pt(dguard + 14, 0), pt(L - 12, 0)
    parts.append(
        f'<line x1="{ridge_a[0]:.1f}" y1="{ridge_a[1]:.1f}" x2="{ridge_b[0]:.1f}" '
        f'y2="{ridge_b[1]:.1f}" stroke="{JADE_DARK}" stroke-width="8" stroke-linecap="round"/>'
    )
    # 剑格（金）
    guard = [
        pt(dguard - 20, -108), pt(dguard + 18, -108), pt(dguard + 38, -58),
        pt(dguard + 38, 58), pt(dguard + 18, 108), pt(dguard - 20, 108),
        pt(dguard - 40, 58), pt(dguard - 40, -58),
    ]
    parts.append(
        f'<polygon points="{P(guard)}" fill="{GOLD}" stroke="{INK}" '
        f'stroke-width="20" stroke-linejoin="round"/>'
    )
    gc = pt(dguard - 2, 0)
    parts.append(
        f'<circle cx="{gc[0]:.1f}" cy="{gc[1]:.1f}" r="26" fill="{JADE}" '
        f'stroke="{INK}" stroke-width="14"/>'
    )
    # 剑柄
    grip = [pt(10, -30), pt(dguard - 34, -28), pt(dguard - 34, 28), pt(10, 30)]
    parts.append(
        f'<polygon points="{P(grip)}" fill="#1b1e26" stroke="{INK}" '
        f'stroke-width="20" stroke-linejoin="round"/>'
    )
    for d in (70, 130, 190):
        a, b = pt(d - 24, -26), pt(d + 20, 26)
        parts.append(
            f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" '
            f'stroke="{GOLD_LIGHT}" stroke-width="12" stroke-linecap="round"/>'
        )
    # 剑首
    parts.append(
        f'<circle cx="{P0[0]:.1f}" cy="{P0[1]:.1f}" r="40" fill="{GOLD}" '
        f'stroke="{INK}" stroke-width="20"/>'
    )
    parts.append(
        f'<circle cx="{P0[0]:.1f}" cy="{P0[1]:.1f}" r="14" fill="{JADE}" '
        f'stroke="{INK}" stroke-width="8"/>'
    )
    return svg("\n".join(parts))


# ---------------------------------------------------------------- render
def render_svg(svg_path: Path, png_path: Path, size: int = 1024, bg: str = "00000000"):
    png_path.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        CHROME, "--headless=new", "--no-sandbox", "--disable-gpu",
        "--hide-scrollbars", f"--window-size={size},{size}",
        "--force-device-scale-factor=1", f"--default-background-color={bg}",
        "--disable-dev-shm-usage", "--user-data-dir=/tmp/h04c-chrome",
        f"--screenshot={png_path}", svg_path.as_uri(),
    ]
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=120)
    if res.returncode != 0 or not png_path.exists():
        raise RuntimeError(f"chrome render failed: {svg_path}\n{res.stderr.decode()[-800:]}")
    im = Image.open(png_path).convert("RGBA")
    if im.size != (size, size):
        im = im.resize((size, size), Image.LANCZOS)
    im.save(png_path, optimize=True)
    return im


# ---------------------------------------------------------------- image helpers
def feather_mask_poly(poly, size=1024, ss=4):
    m = Image.new("L", (size * ss, size * ss), 0)
    d = ImageDraw.Draw(m)
    d.polygon([(x * ss, y * ss) for x, y in poly], fill=255)
    m = m.resize((size, size), Image.LANCZOS)
    return m


def paste_poly(dst: Image.Image, src: Image.Image, poly, ss=4):
    m = feather_mask_poly(poly, dst.width, ss)
    dst.paste(src, (0, 0), m)
    return dst


def paste_mask(dst: Image.Image, src: Image.Image, mask: Image.Image):
    dst.paste(src, (0, 0), mask)
    return dst


def warm_skin_mask(base: Image.Image, polys, grow: int = 3):
    """只取出皮肤/手指像素（排除旧纸、米色扇骨、金饰、白底）。"""
    region = Image.new("L", base.size, 0)
    rd = ImageDraw.Draw(region)
    for poly in polys:
        rd.polygon(poly, fill=255)
    m = np.array(region) > 0
    arr = np.array(base).astype(int)
    r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]
    warm = (
        (r > 150) & (r - b > 28) & (b > 75) & (g - b < 60) & (g - b > -5)
        & (((r - g) > 32) | ((g - b) < 18))
    )
    line = (r > 55) & (r < 215) & (r - b > 25) & (r - g > 24) & (g - b < 32) & (b > 20) & (b < 110)
    mask = (warm | line) & m
    mi = Image.fromarray((mask * 255).astype("uint8"))
    mi = mi.filter(ImageFilter.MaxFilter(grow)).filter(ImageFilter.MinFilter(grow))
    # 填内部小洞（高光、指甲等未命中像素），但保留与外部连通的指缝
    pad = Image.new("L", (base.width + 2, base.height + 2), 0)
    pad.paste(mi, (1, 1))
    pad = pad.point(lambda v: 128 if v > 100 else 0)
    ImageDraw.floodfill(pad, (0, 0), 255)
    arrp = np.array(pad)
    holes = arrp[1:-1, 1:-1] == 0
    out = np.maximum(np.array(mi), (holes * 255).astype("uint8"))
    mi = Image.fromarray(out)
    mi = mi.filter(ImageFilter.GaussianBlur(0.6))
    return mi


def over(base: Image.Image, layer: Image.Image) -> Image.Image:
    b = base.convert("RGBA")
    b.alpha_composite(layer.convert("RGBA"))
    return b.convert("RGB")


def white_matte(img_rgba: Image.Image, bg=(255, 255, 255)) -> Image.Image:
    bgim = Image.new("RGBA", img_rgba.size, bg + (255,))
    bgim.alpha_composite(img_rgba.convert("RGBA"))
    return bgim.convert("RGB")


def curve_y(x, pts):
    for (x0, y0), (x1, y1) in zip(pts[:-1], pts[1:]):
        if x0 <= x <= x1:
            t = (x - x0) / (x1 - x0)
            return y0 + (y1 - y0) * t
    return pts[-1][1]


# ---------------------------------------------------------------- base cleaning
def clean_chen(base: Image.Image):
    img = base.copy()
    arr = np.array(img)
    # 扇子/旧手区域（x>=855, y 380..795）：除衣袍黑/金饰外全部擦白，
    # 旧竹骨扇、白缠带、旧纸边一次清干净；皮肤稍后由原图手部蒙版贴回。
    for y in range(380, 796):
        for x in range(855, 1024):
            r, g, b = map(int, arr[y, x])
            keep_dark = max(r, g, b) < 88
            keep_gold = r > 150 and g > 110 and b < 95 and (r - g) > 25
            if not (keep_dark or keep_gold):
                arr[y, x] = (255, 255, 255)
    clean = Image.fromarray(arr)
    # 遮挡：手与拇指（原底图像素，只贴皮肤）
    hand_poly = [
        (852, 760), (862, 738), (890, 730), (925, 730), (935, 720),
        (944, 704), (966, 695), (994, 695), (1012, 712), (1016, 742),
        (1008, 768), (1002, 790), (1012, 822), (1004, 856), (986, 888),
        (956, 918), (922, 940), (886, 952), (850, 946), (820, 920),
        (806, 886), (812, 846), (830, 806), (842, 780),
    ]
    return clean, hand_poly


def clean_sword_keeper(base: Image.Image):
    img = base.copy()
    arr = np.array(img)
    shoulder = [
        (120, 520), (140, 495), (160, 453), (180, 432), (205, 412),
        (230, 395), (255, 380), (280, 366), (305, 358), (330, 350),
        (360, 346), (395, 340), (430, 336),
    ]
    # 上方旧剑柄 + 米色布条 → 白；肩线附近米色残边 → 袍黑
    for x in range(130, 400):
        cy = curve_y(x, shoulder)
        for y in range(160, int(cy) + 1):
            arr[y, x] = (255, 255, 255)
        for y in range(int(cy) + 1, min(460, int(cy) + 75)):
            r, g, b = map(int, arr[y, x])
            if max(r, g, b) > 75:  # 米色/亮边 → 袍黑；保留原衣纹暗线
                arr[y, x] = (5, 5, 6)
    clean = Image.fromarray(arr)
    # 遮挡：肩线以下保留原图（新剑插在肩后）
    occ_poly = [(x, curve_y(x, shoulder)) for x in range(120, 431, 10)]
    occ_poly += [(430, 480), (120, 520)]
    return clean, occ_poly


def clean_qingwu(base: Image.Image):
    img = base.copy()
    mask = Image.new("L", img.size, 0)
    d = ImageDraw.Draw(mask)
    d.polygon(
        [(118, 650), (128, 610), (146, 580), (200, 540), (255, 502),
         (286, 480), (308, 492), (304, 524), (250, 590), (200, 652),
         (168, 672)],
        fill=255,
    )
    arr = np.array(img)
    arr[np.array(mask) > 0] = (255, 255, 255)
    clean = Image.fromarray(arr)
    # 遮挡：原图双手（盖在卷轴下沿，呈捧卷状）
    left_hand = [
        (80, 660), (92, 628), (122, 606), (164, 600), (194, 614),
        (204, 640), (190, 666), (166, 688), (152, 720), (148, 758),
        (162, 790), (152, 808), (122, 794), (96, 762), (80, 722), (74, 686),
    ]
    right_hand = [
        (182, 648), (202, 614), (240, 598), (278, 604), (310, 626),
        (328, 660), (336, 708), (336, 762), (320, 794), (292, 812),
        (256, 806), (222, 774), (200, 738), (186, 696),
    ]
    return clean, [left_hand, right_hand]


def clean_baitang(base: Image.Image):
    # 白棠底图无旧道具，底图直接保留
    clean = base.copy()
    body = [
        (360, 40), (1024, 0), (1024, 1024), (230, 1024), (235, 850),
        (247, 775), (310, 700), (354, 625), (337, 550), (325, 475),
        (299, 400), (271, 325), (269, 250), (301, 175), (386, 100),
    ]
    return clean, body


def clean_zongzhu(base: Image.Image):
    img = base.copy()
    d = ImageDraw.Draw(img)
    # 去掉原领口金扣（不是玉坠），用内袍暗色补齐
    d.ellipse((575, 556, 647, 628), fill=(13, 25, 32))
    # 抹掉金扣上方的一点亮边
    d.ellipse((592, 548, 632, 572), fill=(13, 25, 32))
    return img, None


# ---------------------------------------------------------------- build
def build():
    OUT.mkdir(parents=True, exist_ok=True)
    for p in (SVG_DIR, LAYER_DIR, CLEAN_DIR, THUMB_DIR):
        p.mkdir(parents=True, exist_ok=True)

    specs = [
        ("chen_fan_scar", svg_chen()),
        ("sword_keeper_wrapped_broken_sword", svg_sword_keeper()),
        ("qingwu_scroll", svg_qingwu()),
        ("baitang_sword", svg_baitang()),
        ("zongzhu_jade_pendant", svg_zongzhu()),
        ("su_law_ruler", svg_su_law_ruler()),
        ("icon_pill", svg_icon_pill()),
        ("icon_talisman", svg_icon_talisman()),
        ("icon_sword_intent", svg_icon_sword_intent()),
    ]
    layers = {}
    for name, content in specs:
        sp = SVG_DIR / f"{name}.svg"
        sp.write_text(content, encoding="utf-8")
        pp = LAYER_DIR / f"prop_{name}.png"
        layers[name] = render_svg(sp, pp)
        print(f"[svg] {name} -> {pp.relative_to(ROOT)}")

    here = Path(__file__).resolve().parent

    def load(n):
        return Image.open(BASE_DIR / f"portrait_{n}.png").convert("RGB")

    # ---- portraits
    comp = {}

    # 陈执事
    base = load("chen_danfeng")
    clean, hand_poly = clean_chen(base)
    clean.save(CLEAN_DIR / "base_clean_chen_danfeng.png")
    img = over(clean, layers["chen_fan_scar"])
    # 手在扇面之前：只取原底图皮肤像素（旧扇骨/白缠带不回流）
    hm = warm_skin_mask(base, [hand_poly])
    paste_mask(img, base, hm)
    comp["portrait_chen_danfeng"] = img

    # 守剑人
    base = load("sword_keeper")
    clean, shoulder_occ = clean_sword_keeper(base)
    clean.save(CLEAN_DIR / "base_clean_sword_keeper.png")
    img = over(clean, layers["sword_keeper_wrapped_broken_sword"])
    paste_poly(img, clean, shoulder_occ)
    # 肩线压一道袍色描边，让断剑“收进肩后”的切边干净
    dr = ImageDraw.Draw(img)
    shoulder_line = [(x, curve_y(x, [(120, 520), (140, 495), (160, 453), (180, 432), (205, 412), (230, 395), (255, 380), (280, 366), (305, 358), (330, 350), (360, 346), (395, 340), (430, 336)])) for x in range(250, 406, 5)]
    dr.line(shoulder_line, fill=(5, 5, 6), width=13, joint="curve")
    comp["portrait_sword_keeper"] = img

    # 青梧
    base = load("qingwu")
    clean, hand_polys = clean_qingwu(base)
    clean.save(CLEAN_DIR / "base_clean_qingwu.png")
    img = over(clean, layers["qingwu_scroll"])
    hm = warm_skin_mask(base, hand_polys)
    paste_mask(img, base, hm)
    comp["portrait_qingwu"] = img

    # 白棠
    base = load("baitang")
    clean, body_poly = clean_baitang(base)
    clean.save(CLEAN_DIR / "base_clean_baitang.png")
    img = over(clean, layers["baitang_sword"])
    paste_poly(img, base, body_poly)
    comp["portrait_baitang"] = img

    # 宗主
    base = load("zongzhu")
    clean, _ = clean_zongzhu(base)
    clean.save(CLEAN_DIR / "base_clean_zongzhu.png")
    img = over(clean, layers["zongzhu_jade_pendant"])
    comp["portrait_zongzhu"] = img

    for name, img in comp.items():
        img = img.convert("RGB")
        img.save(OUT / f"{name}.png", optimize=True)
        print(f"[png] {name}.png {img.size} {img.mode}")

    # ---- icons (RGBA)
    for icon in ("icon_pill", "icon_talisman", "icon_sword_intent"):
        im = layers[icon].convert("RGBA")
        im.save(OUT / f"{icon}.png", optimize=True)
        print(f"[png] {icon}.png {im.size} {im.mode}")

    # ---- 苏持戒尺独立道具层（H-04R 无可用底图，不硬凑立绘）
    ruler = layers["su_law_ruler"].convert("RGBA")
    ruler.save(OUT / "prop_su_law_ruler.png", optimize=True)
    print(f"[png] prop_su_law_ruler.png {ruler.size} {ruler.mode}")

    return layers, comp




# ---------------------------------------------------------------- sheets
SHEET_BG = (244, 239, 228, 255)
SHEET_INK = (20, 22, 26, 255)
SHEET_DIM = (108, 102, 92, 255)
SHEET_GOLD = (201, 168, 106, 255)
SHEET_DARK = (12, 17, 24, 255)


def font(path, size):
    return ImageFont.truetype(path, size)


def checker(size, sq=30, c1=(235, 231, 221, 255), c2=(220, 215, 203, 255)):
    im = Image.new("RGBA", (size, size), c1)
    d = ImageDraw.Draw(im)
    for y in range(0, size, sq):
        for x in range(0, size, sq):
            if ((x // sq) + (y // sq)) % 2:
                d.rectangle((x, y, x + sq - 1, y + sq - 1), fill=c2)
    return im


def fit_on(bg, fg, size, pad=0):
    f = fg.convert("RGBA")
    if f.size != (size, size):
        f = f.resize((size, size), Image.LANCZOS)
    bg.alpha_composite(f, (pad, pad))
    return bg


def label_center(d, cx, y, text, fnt, fill=SHEET_INK):
    w = d.textbbox((0, 0), text, font=fnt)[2]
    d.text((cx - w / 2, y), text, font=fnt, fill=fill)


def make_separation_sheet(layers, comp):
    cell = 360
    margin = 48
    lbl_w = 168
    gap = 28
    width = margin * 2 + lbl_w + cell * 3 + gap * 2
    header = 176
    row_h = cell + 34 + 26
    n_rows = 6
    height = header + n_rows * row_h + 40
    im = Image.new("RGBA", (width, height), SHEET_BG)
    d = ImageDraw.Draw(im)
    f_title = font(FONT_SANS_BOLD, 40)
    f_sub = font(FONT_SANS_FILE, 22)
    f_col = font(FONT_SANS_BOLD, 24)
    f_row = font(FONT_SANS_BOLD, 28)
    f_prop = font(FONT_SANS_FILE, 20)
    f_note = font(FONT_SANS_FILE, 19)

    d.text((margin, 30), "H-04C 分离示意：净底图 / 道具层 / 合成成图", font=f_title, fill=SHEET_INK)
    d.text(
        (margin, 88),
        "底图 = H-04R 选定头像（仅清旧道具，脸与衣纹保留原像素）；道具层 = 手写 SVG 矢量光栅化（1024² RGBA）。",
        font=f_sub, fill=SHEET_DIM,
    )
    cols = ["净底图（旧道具已清）", "道具层（透明，棋盘格底）", "合成成图（1024² RGB 白底）"]
    for i, c in enumerate(cols):
        x = margin + lbl_w + i * (cell + gap)
        d.text((x, header - 40), c, font=f_col, fill=SHEET_INK)

    rows = [
        ("陈执事", "折扇 + 眉疤", "base_clean_chen_danfeng.png", "chen_fan_scar", "portrait_chen_danfeng"),
        ("守剑人", "裹布断剑", "base_clean_sword_keeper.png", "sword_keeper_wrapped_broken_sword", "portrait_sword_keeper"),
        ("青梧", "展开经卷", "base_clean_qingwu.png", "qingwu_scroll", "portrait_qingwu"),
        ("白棠", "长剑（背剑）", "base_clean_baitang.png", "baitang_sword", "portrait_baitang"),
        ("宗主", "青玉坠 + 绳结", "base_clean_zongzhu.png", "zongzhu_jade_pendant", "portrait_zongzhu"),
    ]
    y0 = header + 8
    for r, (who, prop, base_file, prop_key, out_name) in enumerate(rows):
        y = y0 + r * row_h
        # row label
        d.rectangle((margin, y + 110, margin + 8, y + 250), fill=SHEET_GOLD)
        d.text((margin + 24, y + 122), who, font=f_row, fill=SHEET_INK)
        d.text((margin + 24, y + 164), prop, font=f_prop, fill=SHEET_DIM)
        # cells
        bx = margin + lbl_w
        base_clean = Image.open(CLEAN_DIR / base_file).convert("RGB").resize((cell, cell), Image.LANCZOS)
        cell1 = Image.new("RGBA", (cell, cell), (255, 255, 255, 255))
        cell1.paste(base_clean, (0, 0))
        im.paste(cell1, (bx, y))
        d.rectangle((bx, y, bx + cell - 1, y + cell - 1), outline=(210, 203, 188, 255), width=2)
        # prop on checker
        chk = checker(cell)
        pr = layers[prop_key].convert("RGBA").resize((cell, cell), Image.LANCZOS)
        chk.alpha_composite(pr)
        im.paste(chk, (bx + cell + gap, y))
        d.rectangle((bx + cell + gap, y, bx + 2 * cell + gap - 1, y + cell - 1), outline=(210, 203, 188, 255), width=2)
        # final
        fin = Image.open(OUT / f"{out_name}.png").convert("RGB").resize((cell, cell), Image.LANCZOS)
        cell3 = Image.new("RGBA", (cell, cell), (255, 255, 255, 255))
        cell3.paste(fin, (0, 0))
        im.paste(cell3, (bx + 2 * (cell + gap), y))
        d.rectangle((bx + 2 * (cell + gap), y, bx + 3 * cell + 2 * gap - 1, y + cell - 1), outline=(210, 203, 188, 255), width=2)

    # 苏持 戒尺（无可用底图）
    y = y0 + 5 * row_h
    d.rectangle((margin, y + 110, margin + 8, y + 250), fill=(184, 68, 54, 255))
    d.text((margin + 24, y + 122), "苏持", font=f_row, fill=SHEET_INK)
    d.text((margin + 24, y + 164), "戒尺（独立层）", font=f_prop, fill=SHEET_DIM)
    bx = margin + lbl_w
    ph = Image.new("RGBA", (cell, cell), (238, 234, 225, 255))
    dp = ImageDraw.Draw(ph)
    dp.rectangle((1, 1, cell - 2, cell - 2), outline=(200, 192, 176, 255), width=2)
    label_center(dp, cell / 2, 140, "无可用底图", font(FONT_SANS_BOLD, 28), SHEET_DIM)
    label_center(dp, cell / 2, 184, "H-04R 已弃（8 种子未画出）", font(FONT_SANS_FILE, 18), SHEET_DIM)
    label_center(dp, cell / 2, 216, "不硬凑立绘，待补底图", font(FONT_SANS_FILE, 18), SHEET_DIM)
    im.paste(ph, (bx, y))
    chk = checker(cell)
    chk.alpha_composite(layers["su_law_ruler"].convert("RGBA").resize((cell, cell), Image.LANCZOS))
    im.paste(chk, (bx + cell + gap, y))
    d.rectangle((bx + cell + gap, y, bx + 2 * cell + gap - 1, y + cell - 1), outline=(210, 203, 188, 255), width=2)
    note = Image.new("RGBA", (cell, cell), (248, 245, 239, 255))
    dn = ImageDraw.Draw(note)
    dn.rectangle((1, 1, cell - 2, cell - 2), outline=(200, 192, 176, 255), width=2)
    lines = ["戒尺已按矢量画好", "（木色 / 裂纹 / 刻度 / 红绳），", "叠到苏持底图即可成稿；", "", "当前状态：待 lead 定"]
    for i, ln in enumerate(lines):
        label_center(dn, cell / 2, 120 + i * 34, ln, font(FONT_SANS_FILE, 21), SHEET_INK if i < 4 else (150, 62, 50, 255))
    im.paste(note, (bx + 2 * (cell + gap), y))
    d.rectangle((bx + 2 * (cell + gap), y, bx + 3 * cell + 2 * gap - 1, y + cell - 1), outline=(200, 192, 176, 255), width=2)

    im.convert("RGB").save(OUT / "separation-sheet.png", optimize=True)
    return im.size


def make_overview_sheet(comp):
    cell = 360
    gap = 24
    margin = 48
    width = margin * 2 + cell * 5 + gap * 4
    header = 108
    row_h = cell + 64
    height = header + row_h * 2 + 44
    im = Image.new("RGBA", (width, height), SHEET_BG)
    d = ImageDraw.Draw(im)
    f_title = font(FONT_SANS_BOLD, 38)
    f_sub = font(FONT_SANS_FILE, 21)
    f_lbl = font(FONT_SANS_BOLD, 25)
    f_id = font(FONT_SANS_FILE, 17)
    d.text((margin, 28), "H-04C 总览 · 5 头像并排 + 3 图标并排", font=f_title, fill=SHEET_INK)
    d.text((margin, 78), "上排：扩散底图（H-04R）+ 矢量道具合成；下排：矢量重画图标（无圆环 / 无 3D / 透明底，放在深色 UI 底上看）", font=f_sub, fill=SHEET_DIM)
    portraits = [
        ("陈执事", "portrait_chen_danfeng", "折扇 · 眉疤"),
        ("守剑人", "portrait_sword_keeper", "裹布断剑"),
        ("青梧", "portrait_qingwu", "展开经卷"),
        ("白棠", "portrait_baitang", "长剑"),
        ("宗主", "portrait_zongzhu", "青玉坠"),
    ]
    y1 = header + 10
    for i, (name, key, prop) in enumerate(portraits):
        x = margin + i * (cell + gap)
        tile = Image.new("RGBA", (cell, cell), (255, 255, 255, 255))
        img = Image.open(OUT / f"{key}.png").convert("RGB").resize((cell, cell), Image.LANCZOS)
        tile.paste(img, (0, 0))
        im.paste(tile, (x, y1))
        d.rectangle((x, y1, x + cell - 1, y1 + cell - 1), outline=(214, 206, 190, 255), width=2)
        label_center(d, x + cell / 2, y1 + cell + 10, f"{name} · {prop}", f_lbl, SHEET_INK)
        label_center(d, x + cell / 2, y1 + cell + 42, key + ".png", f_id, SHEET_DIM)
    icons = [
        ("丹药", "icon_pill", "青玉金丹 · 单物件"),
        ("符箓", "icon_talisman", "黄纸长条 · 朱砂符纹"),
        ("剑意", "icon_sword_intent", "青玉剑 · 剑气"),
    ]
    total_w = cell * 3 + gap * 2
    x_start = (width - total_w) // 2
    y2 = header + 10 + row_h
    for i, (name, key, note) in enumerate(icons):
        x = x_start + i * (cell + gap)
        tile = Image.new("RGBA", (cell, cell), SHEET_DARK)
        ic = Image.open(OUT / f"{key}.png").convert("RGBA")
        pad = 26
        layout = Image.new("RGBA", (cell, cell), SHEET_DARK)
        fit_on(layout, ic, cell - pad * 2)
        # fit_on pads at (pad,pad)? redo properly
        layout = Image.new("RGBA", (cell, cell), SHEET_DARK)
        layout.alpha_composite(ic.resize((cell - pad * 2, cell - pad * 2), Image.LANCZOS), (pad, pad))
        im.paste(layout, (x, y2))
        d.rectangle((x, y2, x + cell - 1, y2 + cell - 1), outline=SHEET_GOLD, width=2)
        label_center(d, x + cell / 2, y2 + cell + 10, f"{name} · {note}", f_lbl, SHEET_INK)
        label_center(d, x + cell / 2, y2 + cell + 42, key + ".png · RGBA 1024²", f_id, SHEET_DIM)
    im.convert("RGB").save(OUT / "overview-sheet.png", optimize=True)
    return im.size


def make_thumbnails():
    names = [
        ("portrait_chen_danfeng", "陈执事", "p"),
        ("portrait_sword_keeper", "守剑人", "p"),
        ("portrait_qingwu", "青梧", "p"),
        ("portrait_baitang", "白棠", "p"),
        ("portrait_zongzhu", "宗主", "p"),
        ("icon_pill", "丹药", "i"),
        ("icon_talisman", "符箓", "i"),
        ("icon_sword_intent", "剑意", "i"),
    ]
    thumbs = {}
    for key, name, kind in names:
        im = Image.open(OUT / f"{key}.png")
        if kind == "p":
            t = im.convert("RGB").resize((40, 40), Image.LANCZOS)
            t.save(THUMB_DIR / f"{key}_40.png", optimize=True)
        else:
            t = im.convert("RGBA").resize((40, 40), Image.LANCZOS)
            t.save(THUMB_DIR / f"{key}_40.png", optimize=True)
        thumbs[key] = t

    W, H = 1180, 486
    im = Image.new("RGBA", (W, H), SHEET_BG)
    d = ImageDraw.Draw(im)
    f_title = font(FONT_SANS_BOLD, 30)
    f_sub = font(FONT_SANS_FILE, 18)
    f_lbl = font(FONT_SANS_BOLD, 17)
    d.text((36, 24), "H-04C 40px 缩略图验收（原尺寸 40×40）", font=f_title, fill=SHEET_INK)
    d.text((36, 64), "上排为实际 40px 像素；下排为同图 ×3 最近邻放大，仅便于观察，识别度请以上排为准。", font=f_sub, fill=SHEET_DIM)
    # upper row: actual 40px on 64px tiles
    x = 44
    y = 110
    for key, name, kind in names:
        tile_bg = (255, 255, 255, 255) if kind == "p" else SHEET_DARK
        d.rectangle((x, y, x + 63, y + 63), fill=tile_bg, outline=(205, 196, 178, 255) if kind == "p" else SHEET_GOLD, width=1)
        t = thumbs[key]
        if kind == "p":
            im.paste(t, (x + 12, y + 12))
        else:
            im.paste(t, (x + 12, y + 12), t)
        label_center(d, x + 32, y + 72, name, f_lbl, SHEET_INK)
        x += 88
    # lower row: 4x zoom tiles
    y2 = 240
    x = 44
    for key, name, kind in names:
        tile_bg = (255, 255, 255, 255) if kind == "p" else SHEET_DARK
        d.rectangle((x, y2, x + 127, y2 + 127), fill=tile_bg, outline=(205, 196, 178, 255) if kind == "p" else SHEET_GOLD, width=2)
        t = thumbs[key]
        z = t.resize((160, 160), Image.NEAREST)
        # crop 4px border? tile is 128, center 40*3? use 3x=120 inside 128
        z = t.resize((120, 120), Image.NEAREST)
        if kind == "p":
            im.paste(z, (x + 4, y2 + 4))
        else:
            im.paste(z, (x + 4, y2 + 4), z)
        label_center(d, x + 64, y2 + 136, name + " ×3", f_lbl, SHEET_INK)
        x += 140
    d.text((36, H - 40), "说明：缩略图由最终 1024² 成图 LANCZOS 缩到 40px；图标保留 RGBA 透明，头像白底。", font=f_sub, fill=SHEET_DIM)
    im.convert("RGB").save(OUT / "thumbs-40px.png", optimize=True)
    return im.size


def write_manifest(layers, comp):
    import hashlib

    def sha(p: Path):
        return hashlib.sha256(p.read_bytes()).hexdigest()

    assets = []
    portrait_meta = [
        ("portrait_chen_danfeng", "陈执事（elder_danfeng）", "chen_fan_scar", "折扇（竹骨改折扇，扇面水墨竹枝+朱印）+ 眉疤（右眉外段）"),
        ("portrait_sword_keeper", "守剑人（sword_keeper）", "sword_keeper_wrapped_broken_sword", "裹布断剑（裹布 5 段 + 断口锯齿钢面 + 布尾 + 旧红绳）"),
        ("portrait_qingwu", "青梧（c_01 / dao_lv_wenrou）", "qingwu_scroll", "展开经卷（木轴金帽 + 纸面 + 两列竖排真字「清静无为」「抱元守一」+ 朱印「梧」）"),
        ("portrait_baitang", "白棠（c_03 / dao_lv_swordgirl）", "baitang_sword", "长剑（青玉格 + 缠绳柄 + 钢刃 + 红穗，斜背没入肩后）"),
        ("portrait_zongzhu", "宗主（zongzhu）", "zongzhu_jade_pendant", "青玉坠（双股金绳 + 朱红绳结 + 青玉璧 + 流苏）"),
    ]
    for key, who, prop_key, prop_desc in portrait_meta:
        assets.append({
            "id": key,
            "who": who,
            "base": f"docs/art/gen/h04r/{key}.png (H-04R, DreamShaper-8 + LCM LoRA, OpenRAIL)",
            "base_sha256": sha(BASE_DIR / f"{key}.png"),
            "prop_svg": f"docs/art/gen/h04c/layers/svg/{prop_key}.svg",
            "prop_png": f"docs/art/gen/h04c/layers/png/prop_{prop_key}.png",
            "prop_desc": prop_desc,
            "output": f"docs/art/gen/h04c/{key}.png",
            "output_sha256": sha(OUT / f"{key}.png"),
            "size": [1024, 1024],
            "mode": "RGB",
            "background": "#ffffff",
        })
    for key, who, desc in [
        ("icon_pill", "丹药图标", "单颗青玉/暗金平涂丹丸 + 丹纹 + 药星；无底座、无圆环、无 3D"),
        ("icon_talisman", "符箓图标", "黄纸长条（燕尾缺口）+ 朱砂符纹 + 底部朱印；无框、无投影、无伪文字"),
        ("icon_sword_intent", "剑意图标", "青玉直剑（金格）+ 主剑气弧带 + 细弧；无黑圆环、无徽章底"),
    ]:
        assets.append({
            "id": key,
            "who": who,
            "prop_svg": f"docs/art/gen/h04c/layers/svg/{key}.svg",
            "prop_png": f"docs/art/gen/h04c/layers/png/prop_{key}.png",
            "prop_desc": desc,
            "output": f"docs/art/gen/h04c/{key}.png",
            "output_sha256": sha(OUT / f"{key}.png"),
            "size": [1024, 1024],
            "mode": "RGBA",
            "background": "transparent",
        })
    assets.append({
        "id": "prop_su_law_ruler",
        "who": "苏持（戒律堂首座，H-04R 无可用底图）",
        "prop_svg": "docs/art/gen/h04c/layers/svg/su_law_ruler.svg",
        "prop_png": "docs/art/gen/h04c/layers/png/prop_su_law_ruler.png",
        "prop_desc": "戒尺独立道具层（深木色 + 裂纹 + 刻度 + 红绳），1024² RGBA；因无底图未合成人物成图",
        "output": "docs/art/gen/h04c/prop_su_law_ruler.png",
        "output_sha256": sha(OUT / "prop_su_law_ruler.png"),
        "size": [1024, 1024],
        "mode": "RGBA",
        "status": "BLOCKED: 底图缺失（H-04R 两轮 8 种子无戒尺，未产出可用立绘）；待 lead 定",
    })

    manifest = {
        "task": "H-04C 立绘定稿：扩散底图 + 矢量补道具 / 图标矢量重画",
        "date": "2026-12-17",
        "branch": "deliver/H-04C",
        "baseline": "deliver/H-04R @ dd66ff6",
        "principle": "全程本地，不接任何外部生成服务；不使用 SDXL-turbo 等不可商用权重（仅作 H-04 历史对照，不进本交付）。",
        "base_license": "底图来自 H-04R：DreamShaper-8 (CreativeML OpenRAIL-M) + LCM LoRA (OpenRAIL++)，可商用并须遵守 OpenRAIL 使用限制。",
        "vector": "全部道具层 / 图标 / 戒尺为本任务手写 SVG 矢量（scripts/art/build-h04c.py 生成），本机 Chrome headless 光栅化，无第三方素材。",
        "fonts": "竖排经卷文字与朱印使用系统 Noto Serif CJK SC（SIL Open Font License），仅光栅化字形输出。",
        "palette_source": "docs/ART_DIRECTION.md §3 + src/style.css 变量 + H-04R 底图取样；仓库与共享盘均未找到 design-tokens-v2.json（待 lead 定）",
        "palette": {
            "ink": INK, "paper": PAPER, "paper_light": PAPER_LIGHT, "paper_dark": PAPER_DARK,
            "gold": GOLD, "gold_light": GOLD_LIGHT, "jade": JADE, "jade_light": JADE_LIGHT,
            "vermilion": VERMILION, "steel": STEEL, "steel_light": STEEL_LIGHT, "bamboo": BAMBOO,
        },
        "script": "scripts/art/build-h04c.py",
        "verify_script": "scripts/art/verify-h04c.mjs",
        "assets": assets,
        "sheets": {
            "separation": "docs/art/gen/h04c/separation-sheet.png",
            "overview": "docs/art/gen/h04c/overview-sheet.png",
            "thumbs_40px": "docs/art/gen/h04c/thumbs-40px.png",
            "thumbs_dir": "docs/art/gen/h04c/thumbs40/",
        },
        "notes": [
            "道具色值取仓库现有视觉规范与界面变量（design-tokens-v2.json 未找到）。",
            "苏持无可用底图：仅交付独立戒尺矢量道具层，未硬凑立绘；待 lead 定是否补底图。",
            "未改 src/，未接入游戏；若接入只需替换一处配置指向 docs/art/gen/h04c/（待 lead 定）。",
        ],
    }
    (OUT / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return manifest


def build_all():
    layers, comp = build()
    sep = make_separation_sheet(layers, comp)
    over_size = make_overview_sheet(comp)
    th = make_thumbnails()
    write_manifest(layers, comp)
    print(f"[sheet] separation-sheet.png {sep}")
    print(f"[sheet] overview-sheet.png {over_size}")
    print(f"[sheet] thumbs-40px.png {th}")
    print(f"[sheet] manifest.json")


if __name__ == "__main__":
    build_all()
