#!/usr/bin/env python3
"""W7-B1 · 主视觉 3 张后处理与压缩（可复跑）

输入：平台生图原始 JPG（6 张，含右下角「AI生成」标识，不入库）
输出：
  public/assets/art/w7/keyart-{title,yujian,backhill}-{16x9,9x16}.{jpg,webp}
  docs/packaging/W7-gallery/keyart-*.{jpg,webp}
  docs/review/w7/B1/keyart-*.jpg + contact-sheet.png + corners-watermark-check.png

用法：
  python3 deliver/W7-B1/process_w7_b1.py --src /tmp/w7b1/raw
  python3 deliver/W7-B1/process_w7_b1.py --src /tmp/w7b1/raw --only title-16x9
"""
from __future__ import annotations

import argparse
import hashlib
import io
import json
import math
import os
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[2]
PAPER = ROOT / "public/assets/textures/paper.jpg"
OUT_ART = ROOT / "public/assets/art/w7"
OUT_GALLERY = ROOT / "docs/packaging/W7-gallery"
OUT_REVIEW = ROOT / "docs/review/w7/B1"

# 源文件 → 输出名 / 目标尺寸 / 构图安全区（left/top/bottom 压暗）
SPECS = {
    "title-16x9": {"out": "keyart-title-16x9", "size": (1920, 1080), "qual": "title"},
    "title-9x16": {"out": "keyart-title-9x16", "size": (1080, 1920), "qual": "title"},
    "yujian-16x9": {"out": "keyart-yujian-16x9", "size": (1920, 1080), "qual": "scene"},
    "yujian-9x16": {"out": "keyart-yujian-9x16", "size": (1080, 1920), "qual": "scene"},
    "backhill-16x9": {"out": "keyart-backhill-16x9", "size": (1920, 1080), "qual": "scene"},
    "backhill-9x16": {"out": "keyart-backhill-9x16", "size": (1080, 1920), "qual": "scene"},
}

# 每张固定噪声种子，保证复跑一致（仅用于颗粒/纸纤维/尘点）
SEEDS = {
    "title-16x9": 18401,
    "title-9x16": 18402,
    "yujian-16x9": 18403,
    "yujian-9x16": 18404,
    "backhill-16x9": 18405,
    "backhill-9x16": 18406,
}

JPG_MAX = 400_000
WEBP_MAX = 150_000

USAGE = {
    "title-16x9": {
        "usage": "标题页 2.0（W7-A3）首屏三帧之一（山门云阶）+ 开场 30 秒（W7-A1）主视觉底图；商店头图/社媒备选",
        "placement": "全屏背景 1920×1080（object-fit: cover / background-size: cover）；左侧 0–46% 已压暗，叠标题「灵墟」与主菜单；4:3/16:10 居中裁切保留右侧山门",
        "how": "优先 <picture> WebP（≤150KB）+ JPG 兜底（≤400KB）；不烘焙文字；可由 W7-A3 三帧慢推/交叉淡入",
    },
    "title-9x16": {
        "usage": "标题页/开场竖屏（移动端 390×844 全屏背景与竖版海报）；社媒竖图备选",
        "placement": "1080×1920（9:16）全屏竖幅；顶部 0–26% 已压暗叠标题，底部 0–6% 压暗留给按钮/安全区",
        "how": "移动端首屏/竖版传播用，独立构图（非 16:9 中心裁切）；<picture> WebP + JPG",
    },
    "yujian-16x9": {
        "usage": "标题页三帧之一（云游）+ 云游入口/加载页背景（配合 W7-B5 机位/加载页）；商店图库/胶囊备选",
        "placement": "1920×1080 背景（cover）；左侧 0–42% 已压暗放置入口文案/返回；主体御剑与巨构在右中",
        "how": "云游加载页可叠加载进度条于底部暗区；标题页三帧交叉淡入；WebP + JPG",
    },
    "yujian-9x16": {
        "usage": "云游竖屏入口/加载页（移动端）与竖版海报；标题页移动端三帧之一",
        "placement": "1080×1920 竖幅；顶部 0–16% 与底部 0–12% 已压暗留标题/进度/按钮",
        "how": "独立竖构图（御剑在下半、巨构在上半）；WebP + JPG",
    },
    "backhill-16x9": {
        "usage": "标题页三帧之一（后山）+ 后山秘境入口/加载页/过场底图（配合 W7-B6）；商店图库备选",
        "placement": "1920×1080 背景（cover）；左侧 0–42% 已压暗放置入口文案/返回；三界门与心渊塔居中右",
        "how": "后山入口/加载页可叠标题与进入按钮于左侧暗区；标题页三帧交叉淡入；WebP + JPG",
    },
    "backhill-9x16": {
        "usage": "后山竖屏入口/加载页（移动端）与竖版海报；标题页移动端三帧之一",
        "placement": "1080×1920 竖幅；顶部 0–16% 与底部 0–12% 已压暗留标题/按钮",
        "how": "独立竖构图（石阶人影在下、三界门/塔居中）；WebP + JPG",
    },
}


def sha256_bytes(b: bytes) -> str:
    return hashlib.sha256(b).hexdigest()


def smoothstep(a: float, b: float, x: np.ndarray) -> np.ndarray:
    t = np.clip((x - a) / (b - a), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def crop_watermark_and_aspect(im: Image.Image, aspect: float) -> Image.Image:
    """裁掉底部 9%（平台右下角「AI生成」标识位于底部 ~6.5%），再按目标画幅居中裁边。"""
    w, h = im.size
    top = im.crop((0, 0, w, int(round(h * 0.91))))
    w, h = top.size
    cur = w / h
    if cur > aspect:
        nw = int(round(h * aspect))
        x0 = (w - nw) // 2
        top = top.crop((x0, 0, x0 + nw, h))
    elif cur < aspect:
        nh = int(round(w / aspect))
        y0 = (h - nh) // 2
        top = top.crop((0, y0, w, y0 + nh))
    return top


def grade(im: Image.Image, key: str, qual: str, grain_scale: float = 1.0, dust_scale: float = 1.0,
          paper_scale: float = 1.0, sharpen_percent: int = 58) -> Image.Image:
    """暗黑古风、墨色+朱砂：压暗中间调、墨青阴影、朱砂/暖灯保护、轻微去饱和。"""
    w, h = im.size
    arr = np.asarray(im.convert("RGB"), dtype=np.float32) / 255.0

    # 1) 暗部压暗 + 轻 S 曲线
    arr = np.clip(arr, 0.0, 1.0) ** 1.13
    arr = np.clip((arr - 0.015) * 1.05, 0.0, 1.0)

    lum = 0.2126 * arr[..., 0] + 0.7152 * arr[..., 1] + 0.0722 * arr[..., 2]
    # 2) 全局去饱和 0.80；朱砂红单独保护（避免被洗成灰）
    arr = lum[..., None] + (arr - lum[..., None]) * 0.80
    red_mask = np.clip((arr[..., 0] - np.maximum(arr[..., 1], arr[..., 2])) * 3.4, 0.0, 1.0)
    red_boost = lum[..., None] + (arr - lum[..., None]) * 1.30
    red_boost[..., 0] = np.clip(red_boost[..., 0] * 1.08 + 0.008, 0.0, 1.0)
    arr = arr * (1.0 - red_mask[..., None]) + red_boost * red_mask[..., None]

    # 3) 暖灯/琥珀色保护（只提暖色高光，不做全图泛黄）
    warm_mask = np.clip((arr[..., 0] - arr[..., 2]) * 3.2, 0.0, 1.0) * np.clip((lum - 0.32) * 2.6, 0.0, 1.0)
    arr = arr * (1.0 + 0.12 * warm_mask[..., None])

    # 4) 墨青暗部倾向（#061014 方向）
    shadow = np.clip(1.0 - lum / 0.36, 0.0, 1.0) * 0.55
    arr[..., 1] += shadow * 0.012
    arr[..., 2] += shadow * 0.017

    # 5) 整体曝光略压暗，保留雾/灯的高光层次
    arr = np.clip(arr * 0.93, 0.0, 1.0)

    # 6) 构图安全区压暗（标题页叠字 / 页面顶底 UI）
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    xn = xx / max(1, w - 1)
    yn = yy / max(1, h - 1)
    lum2 = 0.2126 * arr[..., 0] + 0.7152 * arr[..., 1] + 0.0722 * arr[..., 2]
    mask = np.ones((h, w), dtype=np.float32)
    if w >= h:  # 16:9
        if qual == "title":
            mask *= 0.50 + 0.50 * smoothstep(0.00, 0.46, xn)
            mask *= 0.88 + 0.12 * smoothstep(0.0, 0.12, yn)
        else:
            mask *= 0.60 + 0.40 * smoothstep(0.00, 0.42, xn)
            mask *= 0.84 + 0.16 * smoothstep(0.0, 0.12, yn)
            mask *= 0.86 + 0.14 * smoothstep(0.0, 0.08, 1.0 - yn)
    else:  # 9:16
        if qual == "title":
            mask *= 0.50 + 0.50 * smoothstep(0.00, 0.26, yn)
            mask *= 0.86 + 0.14 * smoothstep(0.0, 0.06, 1.0 - yn)
        else:
            mask *= 0.70 + 0.30 * smoothstep(0.00, 0.16, yn)
            mask *= 0.80 + 0.20 * smoothstep(0.00, 0.12, 1.0 - yn)
    # 7) 暗角（椭圆）
    dx = (xn - 0.5) / 0.68
    dy = (yn - 0.5) / 0.68
    d = np.sqrt(dx * dx + dy * dy)
    mask *= 1.0 - 0.34 * smoothstep(0.55, 1.12, d)
    arr = np.clip(arr * mask[..., None], 0.0, 1.0)

    # 8) 旧纸纤维（CC0 paper.jpg 高通细节 + 低频云斑）
    paper = Image.open(PAPER).convert("L")
    paper = paper.resize((w, h), Image.Resampling.LANCZOS)
    p = np.asarray(paper, dtype=np.float32)
    p_low = np.asarray(paper.filter(ImageFilter.GaussianBlur(36)), dtype=np.float32)
    p_high = p - np.asarray(paper.filter(ImageFilter.GaussianBlur(1.6)), dtype=np.float32)
    p_high = (p_high - p_high.mean()) / (p_high.std() + 1e-6)
    p_low_n = (p_low - p_low.mean()) / (p_low.std() + 1e-6)
    arr = np.clip(arr + (p_high * 0.013 * paper_scale + p_low_n * 0.010)[..., None], 0.0, 1.0)

    # 9) 轻微锐化（干笔/墨线更利）
    pil = Image.fromarray((arr * 255.0 + 0.5).astype(np.uint8), "RGB")
    pil = pil.filter(ImageFilter.UnsharpMask(radius=1.3, percent=sharpen_percent, threshold=2))
    arr = np.asarray(pil, dtype=np.float32) / 255.0

    # 10) 胶片颗粒（单色主颗粒 + 极轻色噪，暗部/中间调更明显）
    rng = np.random.default_rng(SEEDS.get(key, 1))
    noise = rng.normal(0.0, 1.0, (h, w)).astype(np.float32)
    noise_im = Image.fromarray(np.clip(noise * 32 + 128, 0, 255).astype(np.uint8), "L")
    noise_s = np.asarray(noise_im.filter(ImageFilter.GaussianBlur(0.45)), dtype=np.float32)
    noise_s = (noise_s - noise_s.mean()) / (noise_s.std() + 1e-6)
    lw = np.clip(lum2 * 1.25 + 0.28, 0.36, 1.0)
    grain = noise_s * 0.026 * grain_scale * lw
    chroma = rng.normal(0.0, 0.0065 * grain_scale, (h, w, 3)).astype(np.float32)
    arr = np.clip(arr + grain[..., None] + chroma, 0.0, 1.0)

    # 11) 极轻尘点/细划痕（胶片质感，不破坏画面）
    out_im = Image.fromarray((arr * 255.0 + 0.5).astype(np.uint8), "RGB").convert("RGBA")
    dust = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    dd = ImageDraw.Draw(dust)
    n_dark = int(w * h / 4200 * dust_scale)
    n_light = int(w * h / 16000 * dust_scale)
    for _ in range(n_dark):
        x = rng.integers(0, w)
        y = rng.integers(0, h)
        r = float(rng.uniform(0.35, 1.35))
        a = int(rng.uniform(12, 44))
        dd.ellipse((x - r, y - r, x + r, y + r), fill=(8, 10, 10, a))
    for _ in range(n_light):
        x = rng.integers(0, w)
        y = rng.integers(0, h)
        r = float(rng.uniform(0.3, 1.0))
        a = int(rng.uniform(8, 26))
        dd.ellipse((x - r, y - r, x + r, y + r), fill=(230, 224, 205, a))
    for _ in range(3):
        x = int(rng.integers(int(w * 0.08), int(w * 0.92)))
        y0 = int(rng.integers(0, int(h * 0.35)))
        y1 = min(h, y0 + int(rng.integers(int(h * 0.25), int(h * 0.75))))
        a = int(rng.uniform(8, 18))
        dd.line((x, y0, x + int(rng.integers(-2, 3)), y1), fill=(235, 230, 210, a), width=1)
    out_im = Image.alpha_composite(out_im, dust).convert("RGB")
    return out_im


def encode_bounded(im: Image.Image, fmt: str, max_bytes: int) -> tuple[bytes, int]:
    """二分 quality，压到体积上限内（优先保证画质，其次质量步进）。"""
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
            im.save(buf, "JPEG", quality=40, optimize=True, progressive=True, subsampling=2)
        else:
            im.save(buf, "WEBP", quality=40, method=6)
        best = (buf.getvalue(), 40)
    return best


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", required=True, help="原始生成图目录（含 title-16x9.jpg 等 6 张）")
    ap.add_argument("--only", default="", help="仅处理某一张，如 title-16x9")
    args = ap.parse_args()
    src = Path(args.src)
    for d in (OUT_ART, OUT_GALLERY, OUT_REVIEW):
        d.mkdir(parents=True, exist_ok=True)

    results = {}
    for key, spec in SPECS.items():
        if args.only and args.only != key:
            continue
        raw_path = src / f"{key}.jpg"
        if not raw_path.exists():
            raise SystemExit(f"缺少源图：{raw_path}")
        raw = Image.open(raw_path).convert("RGB")
        aspect = spec["size"][0] / spec["size"][1]
        base = crop_watermark_and_aspect(raw, aspect)
        base = base.resize(spec["size"], Image.Resampling.LANCZOS)
        graded = grade(base, key, spec["qual"], grain_scale=1.0, dust_scale=1.0)
        graded_webp = grade(base, key, spec["qual"], grain_scale=0.55, dust_scale=0.4,
                            paper_scale=0.12, sharpen_percent=12)
        out_name = spec["out"]
        jpg_bytes, jq = encode_bounded(graded, "jpg", JPG_MAX)
        webp_bytes, wq = encode_bounded(graded_webp, "webp", WEBP_MAX)
        assert len(jpg_bytes) <= JPG_MAX, (key, len(jpg_bytes))
        assert len(webp_bytes) <= WEBP_MAX, (key, len(webp_bytes))
        for d in (OUT_ART, OUT_GALLERY, OUT_REVIEW):
            (d / f"{out_name}.jpg").write_bytes(jpg_bytes)
            (d / f"{out_name}.webp").write_bytes(webp_bytes)
        # 供报告/校验的统计
        results[key] = {
            "output": out_name,
            "dimensions": list(spec["size"]),
            "jpg_bytes": len(jpg_bytes),
            "jpg_quality": jq,
            "jpg_sha256": sha256_bytes(jpg_bytes),
            "webp_bytes": len(webp_bytes),
            "webp_quality": wq,
            "webp_sha256": sha256_bytes(webp_bytes),
            "raw": str(raw_path),
            "raw_dimensions": list(raw.size),
            "crop_note": "底部 9% 裁去平台「AI生成」标识 + 按画幅裁边后缩放",
            **USAGE[key],
        }
        print(f"OK {key}: {spec['size'][0]}x{spec['size'][1]} jpg={len(jpg_bytes)}B(q{jq}) webp={len(webp_bytes)}B(q{wq})")

    if args.only:
        return

    # contact sheet（3 横 + 3 竖，带标注，证据用；非交付图）
    W, H = 1920, 1080
    sheet = Image.new("RGB", (W, H), (8, 10, 12))
    d = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype("/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc", 22)
        font_s = ImageFont.truetype("/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc", 16)
    except Exception:
        font = ImageFont.load_default()
        font_s = font
    # 上排：3 张 16:9（每张 608x342）
    for i, key in enumerate(["title-16x9", "yujian-16x9", "backhill-16x9"]):
        im = Image.open(OUT_ART / f"{SPECS[key]['out']}.jpg").resize((608, 342), Image.Resampling.LANCZOS)
        x = 24 + i * 628
        y = 56
        sheet.paste(im, (x, y))
        d.text((x, 20), f"{SPECS[key]['out']} 1920x1080", font=font_s, fill=(232, 201, 138))
    # 下排：3 张 9:16（每张 202x360）+ 右侧用途/落位说明
    for i, key in enumerate(["title-9x16", "yujian-9x16", "backhill-9x16"]):
        im = Image.open(OUT_ART / f"{SPECS[key]['out']}.jpg").resize((202, 360), Image.Resampling.LANCZOS)
        x = 36 + i * 222
        y = 470
        sheet.paste(im, (x, y))
        d.text((x, 438), f"{key.replace('-9x16', '')} 9:16 1080x1920", font=font_s, fill=(232, 201, 138))
    usage = [
        ("用途 / 落位（仅交素材；接入归 W7-A3/B5/B6/B8/F 轨）", (232, 201, 138)),
        ("① 标题主视觉 keyart-title：标题页 2.0 首屏三帧之一（山门）+ 开场 30s 底图；", (220, 214, 196)),
        ("   16:9 叠标题/菜单于左 46% 暗区；9:16 叠于顶部 26% 暗区。", (220, 214, 196)),
        ("② 云游主视觉 keyart-yujian：云游入口/加载页/标题页三帧之一（御剑穿云+巨构）；", (220, 214, 196)),
        ("   16:9 左侧 42% 压暗；9:16 顶 16% / 底 12% 压暗。", (220, 214, 196)),
        ("③ 后山主视觉 keyart-backhill：后山入口/加载页/标题页三帧之一（三界门+心渊塔）；", (220, 214, 196)),
        ("   16:9 左侧 42% 压暗；9:16 顶 16% / 底 12% 压暗。", (220, 214, 196)),
        ("规格：JPG ≤400KB + WebP ≤150KB；2560×1440 / 1440×2560 源下采样；无文字/无水印。", (160, 175, 170)),
    ]
    ty = 474
    for text, col in usage:
        d.text((740, ty), text, font=font_s, fill=col)
        ty += 34
    d.text((24, 880), "W7-B1 · Key Art 3 张 · 16:9 + 9:16 竖裁 · 无文字/无水印 · 墨色×朱砂×胶片颗粒", font=font, fill=(242, 230, 201))
    d.text((24, 930), "交付：public/assets/art/w7/ · docs/packaging/W7-gallery/ · 证据：docs/review/w7/B1/", font=font_s, fill=(160, 175, 170))
    d.text((24, 970), "本图仅作评审 contact sheet，含标注；正式 key art 本体无任何文字。", font=font_s, fill=(160, 175, 170))
    sheet.save(OUT_REVIEW / "contact-sheet.png", optimize=True)

    # 右下角复核（裁后应无水印标识）
    corners = Image.new("RGB", (1920, 420), (20, 20, 20))
    cd = ImageDraw.Draw(corners)
    for i, key in enumerate(["title-16x9", "yujian-16x9", "backhill-16x9", "title-9x16", "yujian-9x16", "backhill-9x16"]):
        im = Image.open(OUT_ART / f"{SPECS[key]['out']}.jpg")
        w, h = im.size
        cw, ch = int(w * 0.24), int(h * 0.14)
        c = im.crop((w - cw, h - ch, w, h)).resize((300, 200), Image.Resampling.LANCZOS)
        x = (i % 6) * 320 + 10
        y = 40
        corners.paste(c, (x, y))
        cd.text((x, 12), key + " bottom-right", font=font_s, fill=(232, 201, 138))
    corners.save(OUT_REVIEW / "corners-watermark-check.png", optimize=True)

    # manifest（含 verdict 字段由 check 脚本补；这里写基础事实）
    manifest = {
        "task": "W7-B1",
        "date": "2026-12-18",
        "baseline": "lingxu/integration @ 2d1fa4f",
        "direction": "暗黑古风 / 墨色与朱砂 / 胶片颗粒 / 旧纸纤维 / 无 AI 平滑渐变",
        "assets": results,
        "constraints": {"jpg_max_bytes": JPG_MAX, "webp_max_bytes": WEBP_MAX, "text_or_watermark": False},
    }
    (OUT_GALLERY / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (ROOT / "deliver/W7-B1/output-manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("manifest written")


if __name__ == "__main__":
    main()
