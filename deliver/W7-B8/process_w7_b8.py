#!/usr/bin/env python3
"""W7-B8 · 对外图库 30 张：统一裁剪 / 压暗 / 调色 + 指标 + 走查清单。

输入：
  - 既有 W7-B1 主视觉（只读复用，不覆盖）
  - 既有场景 / W7-B2 CG / W7-B3 立绘（只读）
  - deliver/W7-B8/sources/ 下由 capture_sources.py 采集的 1920×1080 实机源图
输出：
  - docs/packaging/W7-gallery/gallery-*.{jpg,webp}（27 张新增；主视觉 3 张沿用 B1）
  - docs/packaging/W7-gallery/manifest.json（保留 B1 的 assets 6 条；新增 b8 段）
  - docs/review/w7/B8/metrics.json、consistency-audit.json、consistency-audit.md
  - docs/review/w7/B8/contact-sheet-before.jpg / contact-sheet-after.jpg / before-after-pairs.jpg
  - deliver/W7-B8/manifest.json、metrics.json、audit.json

用法：python3 deliver/W7-B8/process_w7_b8.py
"""
from __future__ import annotations

import hashlib
import io
import json
import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[2]
GALLERY = ROOT / "docs/packaging/W7-gallery"
REVIEW = ROOT / "docs/review/w7/B8"
DELIVER = ROOT / "deliver/W7-B8"
SOURCES = DELIVER / "sources"
PAPER = ROOT / "public/assets/textures/paper.jpg"
CLOUD = ROOT / "public/assets/textures/cloud.jpg"

W, H = 1920, 1080
JPG_MAX = 400_000
WEBP_MAX = 220_000
DATE = "2026-12-19"
BASELINE = "lingxu/integration @ d769fbb"

# 30 张横向对外图：3 主视觉（复用 B1）+ 27 张 B8 统一裁切/压暗
# key: 输出 slug；source: 相对仓库路径；kind: b1_reuse / scene / cg / char / ui / yujian / shijing
ENTRIES = [
    # 主视觉 3（B1，只读复用）
    dict(slug="01-keyart-title", category="主视觉", title="标题 · 山门云阶 + 剑修背影 + 云海",
         kind="b1_reuse", source="public/assets/art/w7/keyart-title-16x9.jpg", clearance="BLOCKED",
         license_note="沿用 W7-B1：平台生图模型/条款未归档，按 B1 口径 BLOCKED", f1=True, f2=True, f3=True),
    dict(slug="02-keyart-yujian", category="主视觉", title="云游 · 御剑穿云 + 巨构",
         kind="b1_reuse", source="public/assets/art/w7/keyart-yujian-16x9.jpg", clearance="BLOCKED",
         license_note="沿用 W7-B1：平台生图模型/条款未归档，按 B1 口径 BLOCKED", f1=True, f2=True, f3=True),
    dict(slug="03-keyart-backhill", category="主视觉", title="后山 · 三界门 + 心渊塔",
         kind="b1_reuse", source="public/assets/art/w7/keyart-backhill-16x9.jpg", clearance="BLOCKED",
         license_note="沿用 W7-B1：平台生图模型/条款未归档，按 B1 口径 BLOCKED", f1=True, f2=True, f3=True),
    # 场景 4（基线 H-03 v3，旧画风，B8 统一压暗）
    dict(slug="04-scene-gate", category="场景", title="场景 · 山门",
         kind="scene", source="public/assets/scenes/gate-v3.jpg", clearance="CLEAR",
         license_note="基线 H-03 本地扩散已登记 CLEAR（DreamShaper-8 OpenRAIL-M + LCM）；B8 裁切/压暗 + CC0 paper 纹理", f1=True, f2=True, f3=True),
    dict(slug="05-scene-plaza", category="场景", title="场景 · 宗门广场",
         kind="scene", source="public/assets/scenes/plaza-v3.jpg", clearance="CLEAR",
         license_note="基线 H-03 本地扩散已登记 CLEAR；B8 裁切/压暗 + CC0 paper 纹理", f1=True, f2=True, f3=True),
    dict(slug="06-scene-library", category="场景", title="场景 · 藏经阁",
         kind="scene", source="public/assets/scenes/library-v3.jpg", clearance="CLEAR",
         license_note="基线 H-03 本地扩散已登记 CLEAR；B8 裁切/压暗 + CC0 paper 纹理", f1=True, f2=True, f3=True),
    dict(slug="07-scene-tribulation", category="场景", title="场景 · 渡劫台",
         kind="scene", source="public/assets/scenes/tribulation-v3.jpg", clearance="CLEAR",
         license_note="基线 H-03 本地扩散已登记 CLEAR；B8 裁切/压暗 + CC0 paper 纹理", f1=True, f2=True, f3=True),
    # CG 6（W7-B2，1280×720 放大 1.5×）
    dict(slug="08-cg-e1", category="CG", title="CG · 山门 · 叩山门",
         kind="cg", source="public/assets/cg/w7-e1.jpg", clearance="BLOCKED",
         license_note="沿用 W7-B2：平台生图模型/条款未归档，按 B1 口径 BLOCKED", f1=True, f2=True, f3=True),
    dict(slug="09-cg-e7", category="CG", title="CG · 剑冢 · 拔古剑",
         kind="cg", source="public/assets/cg/w7-e7.jpg", clearance="BLOCKED",
         license_note="沿用 W7-B2：平台生图模型/条款未归档，按 B1 口径 BLOCKED", f1=True, f2=True, f3=True),
    dict(slug="10-cg-e13", category="CG", title="CG · 后山 · 三界门开",
         kind="cg", source="public/assets/cg/w7-e13.jpg", clearance="BLOCKED",
         license_note="沿用 W7-B2：平台生图模型/条款未归档，按 B1 口径 BLOCKED", f1=True, f2=True, f3=True),
    dict(slug="11-cg-e19", category="CG", title="CG · 渡劫 · 雷云聚顶",
         kind="cg", source="public/assets/cg/w7-e19.jpg", clearance="BLOCKED",
         license_note="沿用 W7-B2：平台生图模型/条款未归档，按 B1 口径 BLOCKED", f1=True, f2=True, f3=True),
    dict(slug="12-cg-e24", category="CG", title="CG · 渡劫 · 剑开天门",
         kind="cg", source="public/assets/cg/w7-e24.jpg", clearance="BLOCKED",
         license_note="沿用 W7-B2：平台生图模型/条款未归档，按 B1 口径 BLOCKED", f1=True, f2=True, f3=True),
    dict(slug="13-cg-e30", category="CG", title="CG · 暮年 · 传灯",
         kind="cg", source="public/assets/cg/w7-e30.jpg", clearance="BLOCKED",
         license_note="沿用 W7-B2：平台生图模型/条款未归档，按 B1 口径 BLOCKED", f1=True, f2=True, f3=True),
    # 人物 5（W7-B3 透明底 PNG → 统一背景合成）
    dict(slug="14-char-aheng", category="人物", title="人物 · 阿蘅（静）",
         kind="char", source="public/assets/npc/w7/aheng-jing.png", clearance="BLOCKED",
         license_note="沿用 W7-B3：平台生图模型/条款未归档，按 B1 口径 BLOCKED；B8 仅合成背景", f1=True, f2=True, f3=True),
    dict(slug="15-char-shen", category="人物", title="人物 · 沈三",
         kind="char", source="public/assets/npc/w7/shen.png", clearance="BLOCKED",
         license_note="沿用 W7-B3：平台生图模型/条款未归档，按 B1 口径 BLOCKED；B8 仅合成背景", f1=True, f2=True, f3=True),
    dict(slug="16-char-qingwu", category="人物", title="人物 · 青梧",
         kind="char", source="public/assets/npc/w7/qingwu.png", clearance="BLOCKED",
         license_note="沿用 W7-B3：平台生图模型/条款未归档，按 B1 口径 BLOCKED；B8 仅合成背景", f1=True, f2=True, f3=True),
    dict(slug="17-char-baitang", category="人物", title="人物 · 白棠",
         kind="char", source="public/assets/npc/w7/baitang.png", clearance="BLOCKED",
         license_note="沿用 W7-B3：平台生图模型/条款未归档，按 B1 口径 BLOCKED；B8 仅合成背景", f1=True, f2=True, f3=True),
    dict(slug="18-char-zhouyan", category="人物", title="人物 · 周砚",
         kind="char", source="public/assets/npc/w7/zhouyan.png", clearance="BLOCKED",
         license_note="沿用 W7-B3：平台生图模型/条款未归档，按 B1 口径 BLOCKED；B8 仅合成背景", f1=True, f2=True, f3=True),
    # UI 6（B8 实机重拍 1920×1080；画面含 W7 素材，保守 BLOCKED）
    dict(slug="19-ui-map", category="UI", title="UI · 舆图",
         kind="ui", source="deliver/W7-B8/sources/ui-map.jpg", clearance="BLOCKED",
         license_note="B8 实机截图（源含 H-03 场景与 W7-B4 图标）；画面若含 W7-B1/B2/B3 素材则继承 BLOCKED，保守标 BLOCKED", f1=True, f2=True, f3=True),
    dict(slug="20-ui-fate", category="UI", title="UI · 命格三选一",
         kind="ui", source="deliver/W7-B8/sources/ui-fate.jpg", clearance="BLOCKED",
         license_note="B8 实机截图（含 W7-B4 图标）；保守 BLOCKED", f1=False, f2=True, f3=False),
    dict(slug="21-ui-codex", category="UI", title="UI · 百册图鉴",
         kind="ui", source="deliver/W7-B8/sources/ui-codex.jpg", clearance="BLOCKED",
         license_note="B8 实机截图（含 W7-B4 图标）；保守 BLOCKED", f1=False, f2=True, f3=False),
    dict(slug="22-ui-ledger", category="UI", title="UI · 因果账",
         kind="ui", source="deliver/W7-B8/sources/ui-ledger.jpg", clearance="BLOCKED",
         license_note="B8 实机截图（含 W7-B4 图标）；保守 BLOCKED", f1=True, f2=True, f3=True),
    dict(slug="23-ui-bio", category="UI", title="UI · 人物/本事",
         kind="ui", source="deliver/W7-B8/sources/ui-bio.jpg", clearance="BLOCKED",
         license_note="B8 实机截图（含 W7-B3 立绘/B4 图标）；保守 BLOCKED", f1=False, f2=True, f3=False),
    dict(slug="24-ui-event-card", category="UI", title="UI · 名场面事件卡",
         kind="ui", source="deliver/W7-B8/sources/ui-event-card.jpg", clearance="BLOCKED",
         license_note="B8 实机截图（事件卡含 W7-B2 CG w7-e7）；继承 B2 BLOCKED", f1=True, f2=True, f3=True),
    # 云游 3（纯代码 3D 实机截图）
    dict(slug="25-yujian-gate", category="云游", title="云游 · 山门 · 云阶",
         kind="yujian", source="deliver/W7-B8/sources/yujian-gate.jpg", clearance="CLEAR",
         license_note="项目代码渲染（three.js 程序化场景，无外部模型/贴图）；B8 压暗统一", f1=True, f2=True, f3=True),
    dict(slug="26-yujian-sword", category="云游", title="云游 · 剑冢 · 万剑",
         kind="yujian", source="deliver/W7-B8/sources/yujian-sword.jpg", clearance="CLEAR",
         license_note="项目代码渲染（three.js 程序化场景，无外部模型/贴图）；B8 压暗统一", f1=True, f2=True, f3=True),
    dict(slug="27-yujian-backhill", category="云游", title="云游 · 后山 · 三界门",
         kind="yujian", source="deliver/W7-B8/sources/yujian-backhill.jpg", clearance="CLEAR",
         license_note="项目代码渲染（three.js 程序化场景，无外部模型/贴图）；B8 压暗统一", f1=True, f2=True, f3=True),
    # 后山 3（后山五景纯代码实机截图）
    dict(slug="28-shijing-back", category="后山", title="后山 · 山坳 · 三界门径",
         kind="shijing", source="deliver/W7-B8/sources/shijing-back.jpg", clearance="CLEAR",
         license_note="项目代码渲染（后山五景纯代码，无外部模型/贴图）；B8 压暗统一", f1=True, f2=True, f3=True),
    dict(slug="29-shijing-abyss", category="后山", title="后山 · 心渊 · 守塔人",
         kind="shijing", source="deliver/W7-B8/sources/shijing-abyss.jpg", clearance="CLEAR",
         license_note="项目代码渲染（后山五景纯代码，无外部模型/贴图）；B8 压暗统一", f1=True, f2=True, f3=True),
    dict(slug="30-shijing-grove", category="后山", title="后山 · 雾林 · 听雾",
         kind="shijing", source="deliver/W7-B8/sources/shijing-grove.jpg", clearance="CLEAR",
         license_note="项目代码渲染（后山五景纯代码，无外部模型/贴图）；B8 压暗统一", f1=True, f2=True, f3=True),
]

VERTICAL = [
    dict(id="gallery-v01", title="主视觉竖版 · 标题", file_jpg="keyart-title-9x16.jpg", file_webp="keyart-title-9x16.webp",
         source="public/assets/art/w7/keyart-title-9x16.jpg", clearance="BLOCKED", note="沿用 W7-B1（不改不重做）"),
    dict(id="gallery-v02", title="主视觉竖版 · 云游", file_jpg="keyart-yujian-9x16.jpg", file_webp="keyart-yujian-9x16.webp",
         source="public/assets/art/w7/keyart-yujian-9x16.jpg", clearance="BLOCKED", note="沿用 W7-B1（不改不重做）"),
    dict(id="gallery-v03", title="主视觉竖版 · 后山", file_jpg="keyart-backhill-9x16.jpg", file_webp="keyart-backhill-9x16.webp",
         source="public/assets/art/w7/keyart-backhill-9x16.jpg", clearance="BLOCKED", note="沿用 W7-B1（不改不重做）"),
]

# 分类处理参数：统一暗调/墨青/压暗/轻颗粒；UI 降权保可读
PROFILES = {
    "scene":  dict(gamma=1.18, desat=0.78, mul=0.90, edge=0.86, vig=0.32, grain=0.020, paper=0.012, sharpen=58, dust=0.9),
    "cg":     dict(gamma=1.04, desat=0.94, mul=0.96, edge=0.90, vig=0.18, grain=0.010, paper=0.006, sharpen=35, dust=0.4),
    "char":   dict(gamma=1.05, desat=0.86, mul=0.95, edge=0.88, vig=0.26, grain=0.014, paper=0.008, sharpen=45, dust=0.5),
    "ui":     dict(gamma=1.01, desat=0.99, mul=0.97, edge=0.95, vig=0.14, grain=0.004, paper=0.002, sharpen=20, dust=0.12),
    "yujian": dict(gamma=1.18, desat=0.76, mul=0.86, edge=0.82, vig=0.34, grain=0.020, paper=0.010, sharpen=50, dust=0.6),
    "shijing":dict(gamma=1.08, desat=0.86, mul=0.92, edge=0.86, vig=0.26, grain=0.014, paper=0.007, sharpen=45, dust=0.5),
}


def sha256_bytes(b: bytes) -> str:
    return hashlib.sha256(b).hexdigest()


def sha256_file(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def smoothstep(a: float, b: float, x: np.ndarray) -> np.ndarray:
    t = np.clip((x - a) / (b - a), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def lum_array(arr: np.ndarray) -> np.ndarray:
    return 0.2126 * arr[..., 0] + 0.7152 * arr[..., 1] + 0.0722 * arr[..., 2]


def image_metrics(im: Image.Image) -> dict:
    arr = np.asarray(im.convert("RGB"), dtype=np.float32) / 255.0
    h, w = arr.shape[:2]
    lum = lum_array(arr)
    mx = arr.max(axis=2)
    mn = arr.min(axis=2)
    sat = np.where(mx > 1e-5, (mx - mn) / (mx + 1e-5), 0.0)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    xn = xx / max(1, w - 1)
    yn = yy / max(1, h - 1)
    edge_mask = (xn < 0.12) | (xn > 0.88) | (yn < 0.12) | (yn > 0.88)
    center_mask = (np.abs(xn - 0.5) < 0.25) & (np.abs(yn - 0.5) < 0.25)
    edge_lum = float(lum[edge_mask].mean())
    center_lum = float(lum[center_mask].mean())
    # 锐度代理：灰度一阶差分平均绝对值
    gray = lum
    gx = np.abs(np.diff(gray, axis=1)).mean()
    gy = np.abs(np.diff(gray, axis=0)).mean()
    return {
        "width": w,
        "height": h,
        "mean_lum": round(float(lum.mean()), 4),
        "contrast_std": round(float(lum.std()), 4),
        "mean_sat": round(float(sat.mean()), 4),
        "edge_mean_lum": round(edge_lum, 4),
        "center_mean_lum": round(center_lum, 4),
        "center_edge_ratio": round(center_lum / max(1e-6, edge_lum), 3),
        "sharpness_proxy": round(float(gx + gy), 5),
    }


def crop_to_aspect(im: Image.Image, aspect: float, anchor_y: float = 0.5) -> Image.Image:
    w, h = im.size
    cur = w / h
    if abs(cur - aspect) < 1e-4:
        return im
    if cur > aspect:
        nw = int(round(h * aspect))
        x0 = (w - nw) // 2
        return im.crop((x0, 0, x0 + nw, h))
    nh = int(round(w / aspect))
    y0 = int(round((h - nh) * anchor_y))
    y0 = max(0, min(h - nh, y0))
    return im.crop((0, y0, w, y0 + nh))


def build_char_background() -> Image.Image:
    """人物卡统一底：暗墨青旧纸 + 云纹 + 微弱青/暖/朱砂光晕（无文字）。"""
    paper = Image.open(PAPER).convert("RGB").resize((W, H), Image.Resampling.LANCZOS)
    cloud = Image.open(CLOUD).convert("RGB").resize((W, H), Image.Resampling.LANCZOS)
    a = np.asarray(paper, dtype=np.float32) / 255.0
    b = np.asarray(cloud, dtype=np.float32) / 255.0
    base = a * 0.42 + b * 0.18
    base *= np.array([0.55, 0.78, 0.80], dtype=np.float32)  # 墨青倾向
    base = np.clip(base * 0.38, 0.0, 1.0)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    xn = xx / (W - 1)
    yn = yy / (H - 1)
    def glow(cx, cy, rx, ry, color, strength):
        d = np.sqrt(((xn - cx) / rx) ** 2 + ((yn - cy) / ry) ** 2)
        g = np.exp(-(d ** 2) * 2.2) * strength
        return g[..., None] * np.array(color, dtype=np.float32)
    base += glow(0.64, 0.38, 0.34, 0.46, (0.18, 0.42, 0.40), 0.34)
    base += glow(0.56, 0.66, 0.30, 0.36, (0.78, 0.58, 0.32), 0.18)
    base += glow(0.22, 0.78, 0.32, 0.28, (0.55, 0.16, 0.13), 0.12)
    base += np.array([0.012, 0.020, 0.024], dtype=np.float32)
    return Image.fromarray((np.clip(base, 0, 1) * 255 + 0.5).astype(np.uint8), "RGB")


def compose_char(src_path: Path) -> Image.Image:
    bg = build_char_background().convert("RGBA")
    fg = Image.open(src_path).convert("RGBA")
    # 人物高度约占画面 88%，右侧偏中放置，左侧留暗区（无叠字）
    target_h = int(H * 0.90)
    scale = target_h / fg.height
    target_w = int(round(fg.width * scale))
    fg2 = fg.resize((target_w, target_h), Image.Resampling.LANCZOS)
    x = int(W * 0.62 - target_w / 2)
    y = H - target_h - int(H * 0.03)
    # 柔和落影
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    sd.ellipse((x + target_w * 0.16, y + target_h * 0.90, x + target_w * 0.84, y + target_h * 1.01),
               fill=(0, 0, 0, 120))
    shadow = shadow.filter(ImageFilter.GaussianBlur(28))
    out = Image.alpha_composite(bg, shadow)
    out.alpha_composite(fg2, (x, y))
    return out.convert("RGB")


def unified_grade(im: Image.Image, key: str, profile_name: str) -> Image.Image:
    p = PROFILES[profile_name]
    w, h = im.size
    arr = np.asarray(im.convert("RGB"), dtype=np.float32) / 255.0
    arr = np.clip(arr, 0.0, 1.0) ** p["gamma"]
    lum = lum_array(arr)
    # 去饱和（保留朱砂红/暖灯）
    arr = lum[..., None] + (arr - lum[..., None]) * p["desat"]
    red_mask = np.clip((arr[..., 0] - np.maximum(arr[..., 1], arr[..., 2])) * 3.4, 0.0, 1.0)
    red_boost = lum[..., None] + (arr - lum[..., None]) * 1.25
    red_boost[..., 0] = np.clip(red_boost[..., 0] * 1.06 + 0.006, 0.0, 1.0)
    arr = arr * (1.0 - red_mask[..., None]) + red_boost * red_mask[..., None]
    warm_mask = np.clip((arr[..., 0] - arr[..., 2]) * 3.2, 0.0, 1.0) * np.clip((lum - 0.32) * 2.6, 0.0, 1.0)
    arr = arr * (1.0 + 0.10 * warm_mask[..., None])
    shadow = np.clip(1.0 - lum / 0.36, 0.0, 1.0) * 0.55
    arr[..., 1] += shadow * 0.012
    arr[..., 2] += shadow * 0.017
    arr = np.clip(arr * p["mul"], 0.0, 1.0)

    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    xn = xx / max(1, w - 1)
    yn = yy / max(1, h - 1)
    mask = np.ones((h, w), dtype=np.float32)
    # 统一外缘压暗 10%
    mask *= p["edge"] + (1.0 - p["edge"]) * (
        smoothstep(0.0, 0.10, xn) * smoothstep(0.0, 0.10, 1.0 - xn)
        * smoothstep(0.0, 0.10, yn) * smoothstep(0.0, 0.10, 1.0 - yn)
    )
    # 椭圆暗角
    dx = (xn - 0.5) / 0.68
    dy = (yn - 0.5) / 0.68
    d = np.sqrt(dx * dx + dy * dy)
    mask *= 1.0 - p["vig"] * smoothstep(0.55, 1.12, d)
    arr = np.clip(arr * mask[..., None], 0.0, 1.0)

    # 旧纸纤维/云斑（CC0）
    paper = Image.open(PAPER).convert("L").resize((w, h), Image.Resampling.LANCZOS)
    p_arr = np.asarray(paper, dtype=np.float32)
    p_low = np.asarray(paper.filter(ImageFilter.GaussianBlur(36)), dtype=np.float32)
    p_high = p_arr - np.asarray(paper.filter(ImageFilter.GaussianBlur(1.6)), dtype=np.float32)
    p_high = (p_high - p_high.mean()) / (p_high.std() + 1e-6)
    p_low_n = (p_low - p_low.mean()) / (p_low.std() + 1e-6)
    ps = p["paper"]
    arr = np.clip(arr + (p_high * ps * 1.3 + p_low_n * ps)[..., None], 0.0, 1.0)

    pil = Image.fromarray((arr * 255.0 + 0.5).astype(np.uint8), "RGB")
    pil = pil.filter(ImageFilter.UnsharpMask(radius=1.3, percent=p["sharpen"], threshold=2))
    arr = np.asarray(pil, dtype=np.float32) / 255.0

    # 胶片颗粒
    seed = int(hashlib.sha256(key.encode()).hexdigest()[:8], 16) % 100000
    rng = np.random.default_rng(seed)
    noise = rng.normal(0.0, 1.0, (h, w)).astype(np.float32)
    noise_im = Image.fromarray(np.clip(noise * 32 + 128, 0, 255).astype(np.uint8), "L")
    noise_s = np.asarray(noise_im.filter(ImageFilter.GaussianBlur(0.45)), dtype=np.float32)
    noise_s = (noise_s - noise_s.mean()) / (noise_s.std() + 1e-6)
    lum2 = lum_array(arr)
    lw = np.clip(lum2 * 1.25 + 0.28, 0.36, 1.0)
    grain = noise_s * p["grain"] * lw
    chroma = rng.normal(0.0, p["grain"] * 0.20, (h, w, 3)).astype(np.float32)
    arr = np.clip(arr + grain[..., None] + chroma, 0.0, 1.0)

    out_im = Image.fromarray((arr * 255.0 + 0.5).astype(np.uint8), "RGB").convert("RGBA")
    dust = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    dd = ImageDraw.Draw(dust)
    n_dark = int(w * h / 5200 * p["dust"])
    n_light = int(w * h / 20000 * p["dust"])
    for _ in range(n_dark):
        x = rng.integers(0, w)
        y = rng.integers(0, h)
        r = float(rng.uniform(0.35, 1.2))
        a = int(rng.uniform(10, 34))
        dd.ellipse((x - r, y - r, x + r, y + r), fill=(8, 10, 10, a))
    for _ in range(n_light):
        x = rng.integers(0, w)
        y = rng.integers(0, h)
        r = float(rng.uniform(0.3, 1.0))
        a = int(rng.uniform(8, 24))
        dd.ellipse((x - r, y - r, x + r, y + r), fill=(232, 224, 206, a))
    out_im = Image.alpha_composite(out_im, dust).convert("RGB")
    return out_im


def encode_bounded(im: Image.Image, fmt: str, max_bytes: int) -> tuple[bytes, int]:
    lo, hi = 5, 95
    best = None
    while lo <= hi:
        q = (lo + hi) // 2
        buf = io.BytesIO()
        if fmt == "jpg":
            im.save(buf, "JPEG", quality=q, optimize=True, progressive=True, subsampling=1)
        else:
            im.save(buf, "WEBP", quality=q, method=6)
        b = buf.getvalue()
        if len(b) <= max_bytes:
            best = (b, q)
            lo = q + 1
        else:
            hi = q - 1
    if best is None:
        buf = io.BytesIO()
        if fmt == "jpg":
            im.save(buf, "JPEG", quality=30, optimize=True, progressive=True, subsampling=2)
        else:
            im.save(buf, "WEBP", quality=15, method=6)
        best = (buf.getvalue(), 15)
    return best


def prepare_source(entry: dict) -> tuple[Image.Image, dict]:
    """返回处理前 RGB 图（before 指标基准）与源元数据。"""
    src = ROOT / entry["source"]
    if not src.exists():
        raise SystemExit(f"缺少源文件：{src}")
    src_bytes = src.stat().st_size
    if entry["kind"] == "char":
        before = compose_char(src)
        src_info = {
            "source_dimensions": list(Image.open(src).size),
            "source_mode": Image.open(src).mode,
            "source_bytes": src_bytes,
            "note": "W7-B3 透明底 PNG 合成到统一暗墨青旧纸底（1920×1080），再做统一压暗",
        }
    else:
        before = Image.open(src).convert("RGB")
        src_info = {
            "source_dimensions": list(before.size),
            "source_bytes": src_bytes,
        }
    aspect = W / H
    if before.size != (W, H):
        before = crop_to_aspect(before, aspect, anchor_y=0.5)
        before = before.resize((W, H), Image.Resampling.LANCZOS)
    return before, src_info


def contact_sheet(items: list[dict], out_path: Path, which: str) -> None:
    cols = 5
    rows = math.ceil(len(items) / cols)
    cell_w, cell_h = 384, 248
    sheet = Image.new("RGB", (cols * cell_w, rows * cell_h + 64), (8, 10, 12))
    d = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype("/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc", 22)
        font_s = ImageFont.truetype("/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc", 14)
    except Exception:
        font = ImageFont.load_default()
        font_s = font
    title = "W7-B8 对外图库 30 张 · BEFORE（原图/未统一）" if which == "before" else "W7-B8 对外图库 30 张 · AFTER（1920×1080 统一裁剪/压暗）"
    d.text((20, 16), title, fill=(232, 201, 138), font=font)
    for i, it in enumerate(items):
        r, c = divmod(i, cols)
        x = c * cell_w + 8
        y = r * cell_h + 64
        path = ROOT / (it["_before_path"] if which == "before" else it["file_jpg"])
        im = Image.open(path).convert("RGB")
        # 统一缩略图区 368×207（保持完整取景，不二次裁切）
        thumb = Image.new("RGB", (368, 207), (4, 6, 8))
        t = im.copy()
        t.thumbnail((368, 207), Image.Resampling.LANCZOS)
        thumb.paste(t, ((368 - t.width) // 2, (207 - t.height) // 2))
        sheet.paste(thumb, (x, y + 18))
        label = f"{it['id']} · {it['category']} · {it['title']}"
        d.text((x, y), label[:42], fill=(224, 216, 200), font=font_s)
    sheet.save(out_path, "JPEG", quality=88, optimize=True, progressive=True)
    print("contact sheet ->", out_path.relative_to(ROOT))


def before_after_pairs(sel: list[dict], out_path: Path) -> None:
    rows = len(sel)
    Wp, row_h = 1920, 264
    sheet = Image.new("RGB", (Wp, rows * row_h + 64), (8, 10, 12))
    d = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype("/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc", 20)
        font_s = ImageFont.truetype("/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc", 14)
    except Exception:
        font = ImageFont.load_default()
        font_s = font
    d.text((20, 16), "W7-B8 before → after（统一裁剪/压暗；逐张指标见 metrics.json）", fill=(232, 201, 138), font=font)
    for i, it in enumerate(sel):
        y = 64 + i * row_h
        before = Image.open(ROOT / it["_before_path"]).convert("RGB")
        after = Image.open(ROOT / it["file_jpg"]).convert("RGB")
        for j, (im, tag) in enumerate(((before, "BEFORE"), (after, "AFTER"))):
            t = im.copy()
            t.thumbnail((820, 210), Image.Resampling.LANCZOS)
            x = 20 + j * 900
            sheet.paste(t, (x, y + 24))
            d.text((x, y + 2), f"{it['id']} · {it['category']} · {it['title']} · {tag}", fill=(224, 216, 200), font=font_s)
        mb, ma = it["metrics"]["before"], it["metrics"]["after"]
        info = (f"dim {mb['width']}×{mb['height']} → {ma['width']}×{ma['height']} | "
                f"lum {mb['mean_lum']:.3f} → {ma['mean_lum']:.3f} | "
                f"contrast {mb['contrast_std']:.3f} → {ma['contrast_std']:.3f} | "
                f"sat {mb['mean_sat']:.3f} → {ma['mean_sat']:.3f} | "
                f"out JPG {it['jpg_bytes']} B / WebP {it['webp_bytes']} B")
        d.text((20, y + 238), info, fill=(169, 179, 184), font=font_s)
    sheet.save(out_path, "JPEG", quality=88, optimize=True, progressive=True)
    print("before/after ->", out_path.relative_to(ROOT))


def audit_asset(path_rel: str, issue: str, severity: str, action: str, owner: str) -> dict:
    p = ROOT / path_rel
    if not p.exists():
        return {"path": path_rel, "missing": True, "issue": issue, "severity": severity, "b8_action": action, "owner": owner}
    with Image.open(p) as im:
        met = image_metrics(im)
        fmt = im.format
    return {
        "path": path_rel,
        "format": fmt,
        "bytes": p.stat().st_size,
        "dimensions": [met["width"], met["height"]],
        "mean_lum": met["mean_lum"],
        "contrast_std": met["contrast_std"],
        "mean_sat": met["mean_sat"],
        "edge_mean_lum": met["edge_mean_lum"],
        "center_edge_ratio": met["center_edge_ratio"],
        "issue": issue,
        "severity": severity,
        "b8_action": action,
        "owner": owner,
    }


def build_audit(gallery_entries: list[dict]) -> dict:
    rows: list[dict] = []

    # 1) 标题页三帧仍走旧 H-03 素材（A3 未接 B1）
    title_paths = [
        "public/assets/scenes/resp/keyart-v3-a-960.webp",
        "public/assets/scenes/resp/keyart-v3-a-1600.webp",
        "public/assets/scenes/resp/keyart-v3-a-1600.jpg",
        "public/assets/scenes/keyart-v3-a.jpg",
        "public/assets/scenes/resp/keyart-v3-c-960.webp",
        "public/assets/scenes/resp/keyart-v3-c-960.jpg",
        "public/assets/scenes/keyart-v3-c.jpg",
        "public/assets/scenes/resp/forest-v3-1440.jpg",
        "public/assets/scenes/forest-v3.jpg",
    ]
    for rel in title_paths:
        r = audit_asset(rel, "还旧：标题页三帧仍用 H-03 keyart-v3-a/c / forest-v3（A3 待接 B1 主视觉）",
                        "P0", "B8 不改 A3/index；清单登记，待 lead 合入后按 A3 残留项 ① 替换为 B1 keyart", "W7-A3 / lead")
        r["category"] = "标题页还旧素材"
        rows.append(r)

    # 2) 旧场景 v3（15 张 JPG）
    for p in sorted((ROOT / "public/assets/scenes").glob("*-v3.jpg")):
        rel = str(p.relative_to(ROOT))
        r = audit_asset(rel, "旧画风：H-03 亮调厚涂/高饱和，与 W7-B1/B2 暗墨青+颗粒不一致；B8 仅选 4 张压暗入图库，游戏内未替换",
                        "P1", "B8 图库对所选 4 张统一压暗；全量替换需 B5/B6 或后续美术卡", "W7-B5/B6")
        r["category"] = "旧场景 v3"
        rows.append(r)

    # 3) 旧 NPC h04r（24 文件）
    for p in sorted((ROOT / "public/assets/npc/h04r").glob("*")):
        if p.is_file():
            rel = str(p.relative_to(ROOT))
            r = audit_asset(rel, "旧人物/旧图标：h04r 1024/256/40 方形旧画风；主界面已接 W7-B3/B4，但旧文件仍在包内",
                            "P2", "B8 不改/不删；保留台账引用，清理归 B4/lead", "W7-B4 / lead")
            r["category"] = "旧 NPC/图标残留"
            rows.append(r)

    # 4) 旧结局 CG v1（8 张）
    for p in sorted((ROOT / "public/assets/endings").glob("*.jpg")):
        rel = str(p.relative_to(ROOT))
        r = audit_asset(rel, "旧结局 CG v1：画风/色调与 W7-B1/B2 同批不一致（未进 B8 图库）",
                        "P1", "B8 不改；如需统一，另开美术卡重制结局 CG", "lead")
        r["category"] = "旧结局 CG v1"
        rows.append(r)

    # 5) B2 CG 源分辨率（1280×720）与 B8 放大损失
    b2_rows = []
    for p in sorted((ROOT / "public/assets/cg").glob("w7-e*.jpg")):
        with Image.open(p) as im:
            m = image_metrics(im)
        b2_rows.append({"path": str(p.relative_to(ROOT)), "dimensions": [m["width"], m["height"]],
                        "bytes": p.stat().st_size, "mean_lum": m["mean_lum"], "mean_sat": m["mean_sat"]})
    if b2_rows:
        sizes = [r["bytes"] for r in b2_rows]
        lums = [r["mean_lum"] for r in b2_rows]
        sats = [r["mean_sat"] for r in b2_rows]
        rows.append({
            "path": "public/assets/cg/w7-e1..e30.jpg",
            "category": "W7-B2 源分辨率不足",
            "count": len(b2_rows),
            "dimensions": [1280, 720],
            "bytes_total": sum(sizes),
            "bytes_min": min(sizes),
            "bytes_max": max(sizes),
            "mean_lum_range": [min(lums), max(lums)],
            "mean_sat_range": [min(sats), max(sats)],
            "issue": "B2 按事件卡 1280×720 交付；B8 图库需 1920×1080，放大 1.5× 会损失锐度",
            "severity": "P1",
            "b8_action": "B8 选 6 张 Lanczos 放大到 1920×1080 并记录锐度代理 before/after；根治需 B2 原始 2560×1440 raw 重出",
            "owner": "W7-B2 / lead",
        })
    # 6) B3 立绘源尺寸（768×1024 透明底）
    b3_rows = []
    for p in sorted((ROOT / "public/assets/npc/w7").glob("*.png")):
        with Image.open(p) as im:
            m = image_metrics(im)
        b3_rows.append({"path": str(p.relative_to(ROOT)), "dimensions": [m["width"], m["height"]],
                        "bytes": p.stat().st_size, "mean_lum": m["mean_lum"], "mean_sat": m["mean_sat"]})
    if b3_rows:
        rows.append({
            "path": "public/assets/npc/w7/*.png",
            "category": "W7-B3 透明底源尺寸",
            "count": len(b3_rows),
            "dimensions": [768, 1024],
            "bytes_total": sum(r["bytes"] for r in b3_rows),
            "bytes_min": min(r["bytes"] for r in b3_rows),
            "bytes_max": max(r["bytes"] for r in b3_rows),
            "mean_lum_range": [min(r["mean_lum"] for r in b3_rows), max(r["mean_lum"] for r in b3_rows)],
            "mean_sat_range": [min(r["mean_sat"] for r in b3_rows), max(r["mean_sat"] for r in b3_rows)],
            "issue": "源为 768×1024 透明底角色 PNG，不能直接铺满 1920×1080 横幅；需统一背景合成",
            "severity": "P1",
            "b8_action": "B8 选 5 张合成到统一暗墨青旧纸底（1920×1080）再压暗；源文件只读未改",
            "owner": "W7-B3 / W7-B8",
        })

    # 7) 历史截图尺寸分布（docs/review/w6/W6-09 + docs/review/yujian）
    from collections import Counter
    dim_counts = Counter()
    shot_rows = []
    for base in ("docs/review/w6/W6-09", "docs/review/yujian"):
        d = ROOT / base
        if not d.exists():
            continue
        for p in sorted(d.rglob("*")):
            if p.is_file() and p.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp"):
                with Image.open(p) as im:
                    dim_counts[im.size] += 1
                    shot_rows.append((str(p.relative_to(ROOT)), im.size, p.stat().st_size))
    if dim_counts:
        rows.append({
            "path": "docs/review/w6/W6-09 + docs/review/yujian",
            "category": "历史截图尺寸不统一",
            "count": sum(dim_counts.values()),
            "dimension_counts": {f"{w}x{h}": c for (w, h), c in dim_counts.most_common()},
            "issue": "历史 UI/云游截图混用 1440×900 / 1280×720 / 390×844 等尺寸，不能直接作为 1920×1080 对外图",
            "severity": "P1",
            "b8_action": "B8 按 1920×1080 重拍 6 张 UI + 3 张云游 + 3 张后山；旧截图保留为历史证据",
            "owner": "W7-B8",
        })

    # 8) 3D 云游 / 后山风格差（以 B8 源图指标对比 B1 目标）
    for label, paths in (
        ("云游 3D 低模风格", [f"deliver/W7-B8/sources/yujian-{z}.jpg" for z in ("gate", "sword", "backhill")]),
        ("后山五景程序化风格", [f"deliver/W7-B8/sources/shijing-{z}.jpg" for z in ("back", "abyss", "grove")]),
    ):
        ms = []
        for rel in paths:
            if (ROOT / rel).exists():
                with Image.open(ROOT / rel) as im:
                    ms.append(image_metrics(im))
        if ms:
            rows.append({
                "path": ", ".join(paths),
                "category": label,
                "count": len(ms),
                "dimensions": [1920, 1080],
                "mean_lum_range": [min(m["mean_lum"] for m in ms), max(m["mean_lum"] for m in ms)],
                "mean_sat_range": [min(m["mean_sat"] for m in ms), max(m["mean_sat"] for m in ms)],
                "contrast_range": [min(m["contrast_std"] for m in ms), max(m["contrast_std"] for m in ms)],
                "issue": "低模/程序化 3D 与 B1/B2 水墨插画存在画风差（B5/B6 如已更新机位/质感，图库需替换）",
                "severity": "P1",
                "b8_action": "B8 用统一压暗/去饱和/颗粒/暗角拉近色调并记录 before/after 指标；未改 3D 代码",
                "owner": "W7-B5/B6",
            })

    summary = {
        "task": "W7-B8",
        "date": DATE,
        "baseline": BASELINE,
        "total_rows": len(rows),
        "severity_counts": dict(Counter(r.get("severity", "INFO") for r in rows)),
        "category_counts": dict(Counter(r.get("category", "other") for r in rows)),
        "b5_b6_b7_remote_status": "git ls-remote origin --heads 未发现 deliver/W7-B5 / W7-B6 / W7-B7 分支（2026-12-19 核对）",
        "rows": rows,
    }
    return summary


def main() -> None:
    REVIEW.mkdir(parents=True, exist_ok=True)
    DELIVER.mkdir(parents=True, exist_ok=True)
    GALLERY.mkdir(parents=True, exist_ok=True)

    entries_out: list[dict] = []
    for idx, e in enumerate(ENTRIES, start=1):
        entry = dict(e)
        entry["id"] = f"gallery-{idx:02d}"

        if e["kind"] == "b1_reuse":
            # 只读复用 B1 既有文件，不重写/不重编码
            jpg_name = Path(e["source"]).name
            webp_name = jpg_name.rsplit(".", 1)[0] + ".webp"
            jpg_path = GALLERY / jpg_name
            webp_path = GALLERY / webp_name
            with Image.open(jpg_path) as im:
                met = image_metrics(im)
            entry.update({
                "file_jpg": f"docs/packaging/W7-gallery/{jpg_name}",
                "file_webp": f"docs/packaging/W7-gallery/{webp_name}",
                "dimensions": [met["width"], met["height"]],
                "jpg_bytes": jpg_path.stat().st_size,
                "webp_bytes": webp_path.stat().st_size,
                "jpg_sha256": sha256_file(jpg_path),
                "webp_sha256": sha256_file(webp_path),
                "processing": "reused_b1_unchanged",
                "metrics": {"before": met, "after": met},
                "source_dimensions": [met["width"], met["height"]],
                "source_bytes": jpg_path.stat().st_size,
                "_before_path": str(jpg_path.relative_to(ROOT)),
            })
            entries_out.append(entry)
            print(f"OK {entry['id']} {entry['slug']} (B1 reuse) {met['width']}x{met['height']}")
            continue

        before, src_info = prepare_source(e)
        before_metrics = image_metrics(before)
        after = unified_grade(before, entry["slug"], e["kind"])
        after_metrics = image_metrics(after)
        jpg_bytes, jq = encode_bounded(after, "jpg", JPG_MAX)
        webp_bytes, wq = encode_bounded(after, "webp", WEBP_MAX)

        jpg_name = f"{entry['slug']}-16x9.jpg"
        webp_name = f"{entry['slug']}-16x9.webp"
        jpg_path = GALLERY / jpg_name
        webp_path = GALLERY / webp_name
        jpg_path.write_bytes(jpg_bytes)
        webp_path.write_bytes(webp_bytes)

        # 证据用 before 副本（缩小到 1920×1080 的 JPEG q88，便于预览不占大体积）
        before_dir = REVIEW / "before"
        before_dir.mkdir(parents=True, exist_ok=True)
        before_jpg = before_dir / f"{entry['slug']}-before.jpg"
        before.save(before_jpg, "JPEG", quality=88, optimize=True, progressive=True)

        entry.update({
            "file_jpg": f"docs/packaging/W7-gallery/{jpg_name}",
            "file_webp": f"docs/packaging/W7-gallery/{webp_name}",
            "dimensions": [W, H],
            "jpg_bytes": len(jpg_bytes),
            "jpg_quality": jq,
            "jpg_sha256": sha256_bytes(jpg_bytes),
            "webp_bytes": len(webp_bytes),
            "webp_quality": wq,
            "webp_sha256": sha256_bytes(webp_bytes),
            "processing": "crop_1920x1080_unified_grade",
            "metrics": {"before": before_metrics, "after": after_metrics},
            "deltas": {
                "mean_lum_delta": round(after_metrics["mean_lum"] - before_metrics["mean_lum"], 4),
                "mean_lum_pct": round((after_metrics["mean_lum"] / max(1e-6, before_metrics["mean_lum"]) - 1) * 100, 1),
                "contrast_delta": round(after_metrics["contrast_std"] - before_metrics["contrast_std"], 4),
                "mean_sat_delta": round(after_metrics["mean_sat"] - before_metrics["mean_sat"], 4),
                "center_edge_ratio": after_metrics["center_edge_ratio"],
                "sharpness_delta_pct": round((after_metrics["sharpness_proxy"] / max(1e-6, before_metrics["sharpness_proxy"]) - 1) * 100, 1),
            },
            **src_info,
            "_before_path": str(before_jpg.relative_to(ROOT)),
        })
        entries_out.append(entry)
        print(f"OK {entry['id']} {entry['slug']} {src_info['source_dimensions']}→{W}x{H} "
              f"jpg={len(jpg_bytes)}B(q{jq}) webp={len(webp_bytes)}B(q{wq}) "
              f"lum {before_metrics['mean_lum']:.3f}→{after_metrics['mean_lum']:.3f}")

    # 体积超限提醒（如发生）
    over = [e["id"] for e in entries_out if e["jpg_bytes"] > JPG_MAX or e["webp_bytes"] > WEBP_MAX]
    if over:
        print("WARN over cap:", over)

    # 竖图 3 张（复用 B1，不改不重做）
    vertical_out = []
    for v in VERTICAL:
        pj = GALLERY / v["file_jpg"]
        pw = GALLERY / v["file_webp"]
        with Image.open(pj) as im:
            m = image_metrics(im)
        vertical_out.append({
            **v,
            "file_jpg": f"docs/packaging/W7-gallery/{v['file_jpg']}",
            "file_webp": f"docs/packaging/W7-gallery/{v['file_webp']}",
            "dimensions": [m["width"], m["height"]],
            "jpg_bytes": pj.stat().st_size,
            "webp_bytes": pw.stat().st_size,
            "jpg_sha256": sha256_file(pj),
            "webp_sha256": sha256_file(pw),
            "metrics": m,
        })

    # 汇总
    categories = {}
    for e in entries_out:
        c = categories.setdefault(e["category"], {"count": 0, "jpg_bytes": 0, "webp_bytes": 0})
        c["count"] += 1
        c["jpg_bytes"] += e["jpg_bytes"]
        c["webp_bytes"] += e["webp_bytes"]
    summary = {
        "task": "W7-B8",
        "date": DATE,
        "baseline": BASELINE,
        "horizontal_count": len(entries_out),
        "vertical_count": len(vertical_out),
        "new_files_horizontal": 27,
        "reused_b1_horizontal": 3,
        "source_summary": "主视觉 3（B1 复用）+ 场景 4 + CG 6 + 人物 5 + UI 6 + 云游 3 + 后山 3 = 30；竖版 3（B1 复用）",
        "formats": {"jpg": "1920×1080 ≤400,000 B", "webp": "1920×1080 ≤220,000 B", "vertical": "1080×1920（B1 既有）"},
        "categories": categories,
        "clearance_counts": {
            "BLOCKED": sum(1 for e in entries_out if e["clearance"] == "BLOCKED"),
            "CLEAR": sum(1 for e in entries_out if e["clearance"] == "CLEAR"),
        },
        "license_note": "生图拿不到平台条款的 W7-B1/B2/B3 衍生图按 B1 口径标 BLOCKED；不伪标 CLEAR。UI 实机截图保守标 BLOCKED；纯代码 3D（云游/后山）与基线 H-03 场景标 CLEAR 并在条目内注明依据。",
    }

    # 更新 gallery manifest.json（保留 assets 6 条，不破坏 B1 校验）
    manifest_path = GALLERY / "manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    manifest["b8"] = {
        **summary,
        "processing": {
            "target_size": [W, H],
            "crop": "16:9 居中裁切后 Lanczos 缩放至 1920×1080",
            "grade": "统一压暗/墨青暗部/去饱和（保留朱砂与暖灯）/外缘 10% 压暗/椭圆暗角/CC0 旧纸纤维/胶片颗粒/轻锐化",
            "profiles": PROFILES,
            "b1_reuse": "主视觉 3 张与竖版 3 张沿用 B1 原文件，不重写、不覆盖",
        },
        "horizontal": entries_out,
        "vertical": vertical_out,
        "usage": {
            "F1": "预告片镜头底图优先：01-03 主视觉（过场/标题）、08-13 CG、25-30 云游/后山；均 1920×1080，可裁 16:9",
            "F2": "商店页 10 张 1920 截图可从 19-24 UI + 25-30 场景/云游/后山选取；竖版 3 张用 gallery-v01..v03（1080×1920）或 F2 390 竖图",
            "F3": "落地页 8 张画廊建议：04-07 场景、08/11/13 CG、19/22/24 UI、25/28 云游/后山；WebP 优先 + JPG 兜底",
        },
    }
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # 写出 metrics / manifest / audit
    metrics_doc = {
        "task": "W7-B8",
        "date": DATE,
        "baseline": BASELINE,
        "note": "before=统一处理前（源图或合成底）；after=1920×1080 统一压暗后；指标含尺寸/体积/均值亮度/对比度/饱和度/边缘亮度/中心边缘比/锐度代理",
        "summary": summary,
        "horizontal": [
            {
                "id": e["id"], "slug": e["slug"], "category": e["category"], "title": e["title"],
                "kind": e["kind"], "source": e["source"], "clearance": e["clearance"],
                "dimensions": e["dimensions"], "jpg_bytes": e["jpg_bytes"], "webp_bytes": e["webp_bytes"],
                "jpg_quality": e.get("jpg_quality"), "webp_quality": e.get("webp_quality"),
                "metrics": e["metrics"], "deltas": e.get("deltas"),
            }
            for e in entries_out
        ],
        "vertical": [
            {"id": v["id"], "title": v["title"], "file_jpg": v["file_jpg"], "file_webp": v["file_webp"],
             "dimensions": v["dimensions"], "jpg_bytes": v["jpg_bytes"], "webp_bytes": v["webp_bytes"],
             "metrics": v["metrics"], "clearance": v["clearance"], "note": v["note"]}
            for v in vertical_out
        ],
    }
    (REVIEW / "metrics.json").write_text(json.dumps(metrics_doc, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (DELIVER / "metrics.json").write_text(json.dumps(metrics_doc, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    deliver_manifest = {
        "task": "W7-B8",
        "date": DATE,
        "baseline": BASELINE,
        "deliverables": {
            "gallery": "docs/packaging/W7-gallery/",
            "manifest": "docs/packaging/W7-gallery/manifest.json",
            "readme": "docs/packaging/W7-gallery/README.md",
            "evidence": "docs/review/w7/B8/",
            "report": "docs/handoff/REPORT_W7-B8.md",
            "scripts": ["deliver/W7-B8/capture_sources.py", "deliver/W7-B8/process_w7_b8.py", "deliver/W7-B8/verify_w7_b8.py"],
        },
        "summary": summary,
        "horizontal": [
            {k: v for k, v in e.items() if not k.startswith("_")} for e in entries_out
        ],
        "vertical": vertical_out,
    }
    (DELIVER / "manifest.json").write_text(json.dumps(deliver_manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    audit = build_audit(entries_out)
    (REVIEW / "consistency-audit.json").write_text(json.dumps(audit, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (DELIVER / "audit.json").write_text(json.dumps(audit, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # 生成 contact sheets 与 before/after 对比
    contact_sheet(entries_out, REVIEW / "contact-sheet-after.jpg", "after")
    contact_sheet(entries_out, REVIEW / "contact-sheet-before.jpg", "before")
    sel_slugs = {"04-scene-gate", "09-cg-e7", "14-char-aheng", "19-ui-map", "24-ui-event-card",
                 "26-yujian-sword", "28-shijing-back"}
    sel = [e for e in entries_out if e["slug"] in sel_slugs]
    before_after_pairs(sel, REVIEW / "before-after-pairs.jpg")

    # 写一份人读走查清单
    lines = [
        "# W7-B8 视觉一致性走查 · 「还旧 / 不统一」清单",
        "",
        f"> {DATE} · 基线 `{BASELINE}` · 交付分支 `deliver/W7-B8`",
        "> 指标口径：尺寸 / 体积 / 平均亮度(mean_lum) / 对比度(contrast_std) / 平均饱和度(mean_sat) / 边缘亮度 / 中心边缘比；全部由 `deliver/W7-B8/process_w7_b8.py` 实测。",
        "",
        "## 结论摘要",
        "",
        f"- 清单条目：**{audit['total_rows']}** 条（按文件/组）；严重度：" + "、".join(f"{k} {v}" for k, v in sorted(audit['severity_counts'].items())),
        "- **B5/B6/B7 分支状态**：`git ls-remote origin --heads` 未发现 `deliver/W7-B5` / `deliver/W7-B6` / `deliver/W7-B7`；本卡未读取/修改它们，仅登记交集风险。",
        "- 处理原则：只补不改——B1/B2/B3/B4 资产未改写；B8 仅新增图库衍生文件 + 走查文档；未改 `src/**`、`index.html`、路由与存档 key。",
        "",
        "## 逐项清单（节选；完整逐路径见 `consistency-audit.json`）",
        "",
        "| # | 类别 | 路径 / 范围 | 数量 | 尺寸 | 体积 | 亮度 / 对比 / 饱和 | 问题 | 处置 / 归属 |",
        "|---:|---|---|---:|---|---:|---|---|---|",
    ]
    for i, r in enumerate(audit["rows"][:28], start=1):
        dims = "×".join(map(str, r.get("dimensions", []))) if r.get("dimensions") else "—"
        if "bytes_total" in r:
            vol = f"{r['bytes_total']} B（{r.get('bytes_min')}–{r.get('bytes_max')}）"
        elif "bytes" in r:
            vol = f"{r['bytes']} B"
        else:
            vol = "—"
        if "mean_lum_range" in r:
            m = f"{r['mean_lum_range'][0]:.3f}–{r['mean_lum_range'][1]:.3f}"
            c = f"{r.get('contrast_range', ['—'])[0]}" if "contrast_range" in r else "—"
            s = f"{r['mean_sat_range'][0]:.3f}–{r['mean_sat_range'][1]:.3f}"
            tri = f"{m} / {c} / {s}"
        elif "mean_lum" in r:
            tri = f"{r['mean_lum']:.3f} / {r['contrast_std']:.3f} / {r['mean_sat']:.3f}"
        else:
            tri = f"{r.get('dimension_counts', {})}"
        path_txt = r["path"]
        if len(path_txt) > 70:
            path_txt = path_txt[:67] + "…"
        lines.append(f"| {i} | {r.get('category','')} | `{path_txt}` | {r.get('count',1)} | {dims} | {vol} | {tri} | {r['issue']} | {r['b8_action']}（{r['owner']}） |")
    if len(audit["rows"]) > 28:
        lines.append(f"| … | 其余 {len(audit['rows']) - 28} 条 | 见 `consistency-audit.json` | — | — | — | — | — | — |")
    lines.extend([
        "",
        "## 与 B8 图库的关系",
        "",
        "- 已入 B8 图库的旧素材（场景 4 / CG 6 / 人物 5 / UI 6 / 云游 3 / 后山 3）均经统一 1920×1080 裁剪/压暗/去饱和/暗角/颗粒处理，逐张 before/after 指标见 `metrics.json`；",
        "- 未入图库的旧素材（标题页旧 keyart、其余场景、h04r 旧立绘/图标、结局 CG v1）只登记不改，待对应卡（A3/B4/B5/B6/lead）处理；",
        "- 生成图授权：B1/B2/B3 平台生图模型/条款拿不到 → 图库条目按 B1 口径标 `BLOCKED`，未伪标 `CLEAR`。",
        "",
    ])
    (REVIEW / "consistency-audit.md").write_text("\n".join(lines), encoding="utf-8")

    print("wrote manifest/metrics/audit/contact sheets; audit rows =", audit["total_rows"])


if __name__ == "__main__":
    main()
