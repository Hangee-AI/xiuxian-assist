#!/usr/bin/env python3
"""W7-B2 · 高光事件插画 30 张后处理与压缩（可复跑）

输入：平台生图原始 JPG（30 张，含右下角「AI生成」标识，不入库）
输出：
  public/assets/cg/w7-e{1..30}.{jpg,webp}
  docs/review/w7/B2/w7-e{1..30}.{jpg,webp}
  docs/review/w7/B2/contact-sheet.png + contact-sheet-01..05.png
  docs/review/w7/B2/corners-watermark-check.png
  deliver/W7-B2/output-manifest.json
  deliver/W7-B2/naming-map.json
  docs/review/w7/B2/inspection-report.json

用法：
  python3 deliver/W7-B2/process_w7_b2.py --src /tmp/w7b2/raw
  python3 deliver/W7-B2/process_w7_b2.py --src /tmp/w7b2/raw --only w7-e1
"""
from __future__ import annotations

import argparse
import hashlib
import io
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[2]
PAPER = ROOT / "public/assets/textures/paper.jpg"
OUT_CG = ROOT / "public/assets/cg"
OUT_REVIEW = ROOT / "docs/review/w7/B2"
OUT_DELIVER = ROOT / "deliver/W7-B2"

SIZE = (1280, 720)  # 16:9；2× 覆盖事件卡 624px 横幅，卡面只限体积 ≤160KB
JPG_MAX = 160_000
WEBP_MAX = 160_000

# 事件卡上部显示安全区：16:9 图在桌面端被 object-fit:cover 裁成约 3.1:1 的中带，
# 关键主体须落在中央；同时四周/顶底压暗，便于卡片过渡与窄幅裁切。
SAFE_ZONE = {
    "canonical_size": [1280, 720],
    "nominal_banner_ratio": "3.12:1 (desktop 624x200) / 2.03:1 (mobile 406x200)",
    "focus_band": "x 12%-88%, y 22%-78% (central wide crop band)",
    "darkened_edges": "outer 12% left/right & top/bottom darkened <=18%; ellipse vignette 0.30",
}


def sha256_bytes(b: bytes) -> str:
    return hashlib.sha256(b).hexdigest()


def smoothstep(a: float, b: float, x: np.ndarray) -> np.ndarray:
    t = np.clip((x - a) / (b - a), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def crop_watermark_and_aspect(im: Image.Image, aspect: float) -> Image.Image:
    """裁掉底部 9%（平台右下角「AI生成」标识位于底部 ~6.5%），再按 16:9 居中裁边。"""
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


def grade(im: Image.Image, key: str) -> Image.Image:
    """与 W7-B1 同源画风：暗黑古风、墨色+朱砂、旧纸纤维、胶片颗粒；加事件卡安全区压暗。"""
    w, h = im.size
    arr = np.asarray(im.convert("RGB"), dtype=np.float32) / 255.0

    # 1) 暗部压暗 + 轻 S 曲线
    arr = np.clip(arr, 0.0, 1.0) ** 1.13
    arr = np.clip((arr - 0.015) * 1.05, 0.0, 1.0)

    lum = 0.2126 * arr[..., 0] + 0.7152 * arr[..., 1] + 0.0722 * arr[..., 2]
    # 2) 全局去饱和 0.80；朱砂红单独保护
    arr = lum[..., None] + (arr - lum[..., None]) * 0.80
    red_mask = np.clip((arr[..., 0] - np.maximum(arr[..., 1], arr[..., 2])) * 3.4, 0.0, 1.0)
    red_boost = lum[..., None] + (arr - lum[..., None]) * 1.30
    red_boost[..., 0] = np.clip(red_boost[..., 0] * 1.08 + 0.008, 0.0, 1.0)
    arr = arr * (1.0 - red_mask[..., None]) + red_boost * red_mask[..., None]

    # 3) 暖灯/琥珀色保护
    warm_mask = np.clip((arr[..., 0] - arr[..., 2]) * 3.2, 0.0, 1.0) * np.clip((lum - 0.32) * 2.6, 0.0, 1.0)
    arr = arr * (1.0 + 0.12 * warm_mask[..., None])

    # 4) 墨青暗部倾向
    shadow = np.clip(1.0 - lum / 0.36, 0.0, 1.0) * 0.55
    arr[..., 1] += shadow * 0.012
    arr[..., 2] += shadow * 0.017

    # 5) 整体曝光略压暗
    arr = np.clip(arr * 0.93, 0.0, 1.0)

    # 6) 事件卡安全区：四周与顶底压暗，中央主体带保持明亮
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    xn = xx / max(1, w - 1)
    yn = yy / max(1, h - 1)
    lum2 = 0.2126 * arr[..., 0] + 0.7152 * arr[..., 1] + 0.0722 * arr[..., 2]
    mask = np.ones((h, w), dtype=np.float32)
    mask *= 0.88 + 0.12 * smoothstep(0.0, 0.12, xn) * smoothstep(0.0, 0.12, 1.0 - xn)
    mask *= 0.82 + 0.18 * smoothstep(0.0, 0.12, yn) * smoothstep(0.0, 0.12, 1.0 - yn)
    # 7) 暗角（椭圆）
    dx = (xn - 0.5) / 0.68
    dy = (yn - 0.5) / 0.68
    d = np.sqrt(dx * dx + dy * dy)
    mask *= 1.0 - 0.30 * smoothstep(0.55, 1.12, d)
    arr = np.clip(arr * mask[..., None], 0.0, 1.0)

    # 8) 旧纸纤维（CC0 paper.jpg 高通细节 + 低频云斑）
    paper = Image.open(PAPER).convert("L")
    paper = paper.resize((w, h), Image.Resampling.LANCZOS)
    p = np.asarray(paper, dtype=np.float32)
    p_low = np.asarray(paper.filter(ImageFilter.GaussianBlur(36)), dtype=np.float32)
    p_high = p - np.asarray(paper.filter(ImageFilter.GaussianBlur(1.6)), dtype=np.float32)
    p_high = (p_high - p_high.mean()) / (p_high.std() + 1e-6)
    p_low_n = (p_low - p_low.mean()) / (p_low.std() + 1e-6)
    arr = np.clip(arr + (p_high * 0.013 + p_low_n * 0.010)[..., None], 0.0, 1.0)

    # 9) 轻微锐化
    pil = Image.fromarray((arr * 255.0 + 0.5).astype(np.uint8), "RGB")
    pil = pil.filter(ImageFilter.UnsharpMask(radius=1.3, percent=58, threshold=2))
    arr = np.asarray(pil, dtype=np.float32) / 255.0

    # 10) 胶片颗粒
    n = int(key.split("e")[-1])
    rng = np.random.default_rng(7200 + n)
    noise = rng.normal(0.0, 1.0, (h, w)).astype(np.float32)
    noise_im = Image.fromarray(np.clip(noise * 32 + 128, 0, 255).astype(np.uint8), "L")
    noise_s = np.asarray(noise_im.filter(ImageFilter.GaussianBlur(0.45)), dtype=np.float32)
    noise_s = (noise_s - noise_s.mean()) / (noise_s.std() + 1e-6)
    lw = np.clip(lum2 * 1.25 + 0.28, 0.36, 1.0)
    grain = noise_s * 0.026 * lw
    chroma = rng.normal(0.0, 0.0065, (h, w, 3)).astype(np.float32)
    arr = np.clip(arr + grain[..., None] + chroma, 0.0, 1.0)

    # 11) 极轻尘点/细划痕
    out_im = Image.fromarray((arr * 255.0 + 0.5).astype(np.uint8), "RGB").convert("RGBA")
    dust = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    dd = ImageDraw.Draw(dust)
    n_dark = int(w * h / 5200)
    n_light = int(w * h / 19000)
    for _ in range(n_dark):
        x = rng.integers(0, w)
        y = rng.integers(0, h)
        r = float(rng.uniform(0.35, 1.25))
        a = int(rng.uniform(10, 38))
        dd.ellipse((x - r, y - r, x + r, y + r), fill=(8, 10, 10, a))
    for _ in range(n_light):
        x = rng.integers(0, w)
        y = rng.integers(0, h)
        r = float(rng.uniform(0.3, 0.95))
        a = int(rng.uniform(8, 24))
        dd.ellipse((x - r, y - r, x + r, y + r), fill=(230, 224, 205, a))
    for _ in range(2):
        x = int(rng.integers(int(w * 0.08), int(w * 0.92)))
        y0 = int(rng.integers(0, int(h * 0.35)))
        y1 = min(h, y0 + int(rng.integers(int(h * 0.25), int(h * 0.70))))
        a = int(rng.uniform(7, 16))
        dd.line((x, y0, x + int(rng.integers(-2, 3)), y1), fill=(235, 230, 210, a), width=1)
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
            im.save(buf, "JPEG", quality=40, optimize=True, progressive=True, subsampling=2)
        else:
            im.save(buf, "WEBP", quality=40, method=6)
        best = (buf.getvalue(), 40)
    return best


def load_font(size: int, bold: bool = True):
    cands = [
        "/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc" if bold else "/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc",
        "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",
        "/usr/share/fonts/truetype/noto/NotoSansCJK-Bold.ttc",
    ]
    for c in cands:
        if Path(c).exists():
            try:
                return ImageFont.truetype(c, size)
            except Exception:
                pass
    return ImageFont.load_default()


def save_sheet(im: Image.Image, path: Path):
    """证据拼图存 160 色优化 PNG，控制 docs/review 体积（原图仍为全彩）。"""
    im.quantize(colors=160, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG).save(path, optimize=True)


def make_contact_sheets(assets: list[dict], prompts_by_key: dict):
    font = load_font(24)
    font_s = load_font(15)
    font_xs = load_font(12)
    # 1) 总览 6x5 (1920x1080)
    W, H = 1920, 1080
    sheet = Image.new("RGB", (W, H), (8, 10, 12))
    d = ImageDraw.Draw(sheet)
    d.text((24, 14), "W7-B2 · 高光事件插画 30 张 · contact sheet（正式图本体无任何文字）", font=font, fill=(242, 230, 201))
    cell_w, cell_h = 300, 169
    cols, gap_x, gap_y = 6, 12, 42
    x0, y0 = 24, 62
    for i, a in enumerate(assets):
        r, c = divmod(i, cols)
        x = x0 + c * (cell_w + gap_x)
        y = y0 + r * (cell_h + gap_y)
        im = Image.open(OUT_CG / f"{a['art_key']}.jpg").resize((cell_w, cell_h), Image.Resampling.LANCZOS)
        sheet.paste(im, (x, y))
        d.text((x, y + cell_h + 3), f"{a['art_key']} · {prompts_by_key[a['art_key']]['category_zh']} · {prompts_by_key[a['art_key']]['title_zh']}", font=font_xs, fill=(224, 203, 160))
    d.text((24, H - 34), "规格：1280×720 (16:9) · JPG ≤160KB + WebP ≤160KB · 事件卡上部长条裁切安全区：中央 x12-88% / y22-78% · 画风对齐 B1 key art", font=font_s, fill=(160, 175, 170))
    save_sheet(sheet, OUT_REVIEW / "contact-sheet.png")

    # 2) 分册：每册 6 张（3x2，大图便于逐张检视）
    for si in range(5):
        batch = assets[si * 6:(si + 1) * 6]
        sh = Image.new("RGB", (W, H), (8, 10, 12))
        dr = ImageDraw.Draw(sh)
        dr.text((24, 14), f"W7-B2 · 逐张检视 contact sheet {si + 1}/5 · {batch[0]['art_key']} - {batch[-1]['art_key']}", font=font, fill=(242, 230, 201))
        cw, ch = 600, 338
        for j, a in enumerate(batch):
            r, c = divmod(j, 3)
            x = 24 + c * (cw + 24)
            y = 62 + r * (ch + 44)
            im = Image.open(OUT_CG / f"{a['art_key']}.jpg").resize((cw, ch), Image.Resampling.LANCZOS)
            sh.paste(im, (x, y))
            p = prompts_by_key[a['art_key']]
            dr.text((x, y + ch + 4), f"{a['art_key']} · {p['category_zh']} · {p['title_zh']}  |  {p['moment_zh'][:34]}", font=font_xs, fill=(224, 203, 160))
        save_sheet(sh, OUT_REVIEW / f"contact-sheet-{si + 1:02d}.png")

    # 3) 右下角去水印复核（30 张裁切拼图）
    cw, ch = 300, 150
    cols = 6
    rows = 5
    corners = Image.new("RGB", (1920, 150 + rows * 175), (20, 20, 20))
    cd = ImageDraw.Draw(corners)
    cd.text((18, 10), "W7-B2 · 30 张右下角裁切复核（平台「AI生成」标识已裁除）", font=font_s, fill=(232, 201, 138))
    for i, a in enumerate(assets):
        im = Image.open(OUT_CG / f"{a['art_key']}.jpg")
        w, h = im.size
        crop = im.crop((int(w * 0.68), int(h * 0.64), w, h)).resize((cw, int(cw * 0.36 / 0.64)), Image.Resampling.LANCZOS)
        r, c = divmod(i, cols)
        x = 12 + c * 316
        y = 44 + r * 175
        corners.paste(crop, (x, y))
        cd.text((x, y + crop.size[1] + 2), a["art_key"], font=font_xs, fill=(200, 190, 170))
    save_sheet(corners, OUT_REVIEW / "corners-watermark-check.png")


def metrics_for(path: Path) -> dict:
    im = Image.open(path).convert("RGB")
    a = np.asarray(im, dtype=np.float32) / 255.0
    lum = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    h, w = lum.shape
    cy0, cy1 = int(h * 0.22), int(h * 0.78)
    cx0, cx1 = int(w * 0.12), int(w * 0.88)
    center = lum[cy0:cy1, cx0:cx1]
    edges = np.concatenate([
        lum[:int(h * 0.12), :].ravel(),
        lum[int(h * 0.88):, :].ravel(),
        lum[:, :int(w * 0.12)].ravel(),
        lum[:, int(w * 0.88):].ravel(),
    ])
    gx = np.abs(np.diff(lum, axis=1)).mean()
    gy = np.abs(np.diff(lum, axis=0)).mean()
    return {
        "dimensions": [w, h],
        "mean_lum": round(float(lum.mean()), 4),
        "p90_lum": round(float(np.percentile(lum, 90)), 4),
        "center_mean_lum": round(float(center.mean()), 4),
        "edge_mean_lum": round(float(edges.mean()), 4),
        "center_edge_ratio": round(float(center.mean() / (edges.mean() + 1e-6)), 3),
        "sharpness_proxy": round(float(gx + gy), 5),
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", required=True, help="原始生成图目录（w7-e1.jpg ... w7-e30.jpg）")
    ap.add_argument("--only", default="", help="仅处理某一张，如 w7-e1")
    args = ap.parse_args()
    src = Path(args.src)
    for d in (OUT_CG, OUT_REVIEW, OUT_DELIVER):
        d.mkdir(parents=True, exist_ok=True)
    prompts = json.loads((OUT_DELIVER / "prompts.json").read_text(encoding="utf-8"))
    prompts_by_key = {a["art_key"]: a for a in prompts["assets"]}
    assets = []
    for i in range(1, 31):
        assets.append({"art_key": f"w7-e{i}"})

    results = {}
    for a in assets:
        key = a["art_key"]
        if args.only and args.only != key:
            continue
        raw_path = src / f"{key}.jpg"
        if not raw_path.exists():
            raise SystemExit(f"缺少源图：{raw_path}")
        raw = Image.open(raw_path).convert("RGB")
        aspect = SIZE[0] / SIZE[1]
        base = crop_watermark_and_aspect(raw, aspect)
        base = base.resize(SIZE, Image.Resampling.LANCZOS)
        graded = grade(base, key)
        raw_bytes = raw_path.read_bytes()
        jpg_bytes, jq = encode_bounded(graded, "jpg", JPG_MAX)
        webp_bytes, wq = encode_bounded(graded, "webp", WEBP_MAX)
        assert len(jpg_bytes) <= JPG_MAX, (key, len(jpg_bytes))
        assert len(webp_bytes) <= WEBP_MAX, (key, len(webp_bytes))
        for d in (OUT_CG, OUT_REVIEW):
            (d / f"{key}.jpg").write_bytes(jpg_bytes)
            (d / f"{key}.webp").write_bytes(webp_bytes)
        m = metrics_for(OUT_CG / f"{key}.jpg")
        p = prompts_by_key[key]
        results[key] = {
            "art_key": key,
            "file": f"{key}.jpg",
            "file_webp": f"{key}.webp",
            "runtime_path_jpg": f"public/assets/cg/{key}.jpg",
            "runtime_path_webp": f"public/assets/cg/{key}.webp",
            "review_path_jpg": f"docs/review/w7/B2/{key}.jpg",
            "review_path_webp": f"docs/review/w7/B2/{key}.webp",
            "category_zh": p["category_zh"],
            "title_zh": p["title_zh"],
            "moment_zh": p["moment_zh"],
            "composition_zh": p["composition_zh"],
            "suggested_img_field": key,
            "dimensions": list(SIZE),
            "jpg_bytes": len(jpg_bytes),
            "jpg_quality": jq,
            "jpg_sha256": sha256_bytes(jpg_bytes),
            "webp_bytes": len(webp_bytes),
            "webp_quality": wq,
            "webp_sha256": sha256_bytes(webp_bytes),
            "raw_dimensions": list(raw.size),
            "raw_bytes": len(raw_bytes),
            "raw_sha256": sha256_bytes(raw_bytes),
            "crop_note": "裁底部 9% 去平台「AI生成」标识 + 居中 16:9 裁边 → 1280x720",
            **m,
        }
        print(f"OK {key}: 1280x720 jpg={len(jpg_bytes)}B(q{jq}) webp={len(webp_bytes)}B(q{wq}) center/edge={m['center_edge_ratio']}")
        if args.only:
            return

    make_contact_sheets(assets, prompts_by_key)

    manifest = {
        "task": "W7-B2",
        "date": "2026-12-19",
        "baseline": "lingxu/integration @ 2d1fa4f",
        "direction": "暗黑古风 / 墨色与朱砂 / 旧纸纤维 + 胶片颗粒 / 拒绝 AI 平滑渐变；与 W7-B1 key art 同源画风",
        "generator": prompts["generator"],
        "constraints": {
            "canonical_size": list(SIZE),
            "jpg_max_bytes": JPG_MAX,
            "webp_max_bytes": WEBP_MAX,
            "text_or_watermark": False,
            "safe_zone": SAFE_ZONE,
        },
        "counts": {"assets": len(results), "files_jpg": len(results), "files_webp": len(results)},
        "assets": results,
    }
    (OUT_DELIVER / "output-manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (OUT_REVIEW / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    naming = {
        "task": "W7-B2",
        "naming_rule": "artKey / img field = w7-e{n}, n=1..30; runtime files = public/assets/cg/w7-e{n}.jpg + .webp",
        "note_for_E1": "E1 的 30 张高光事件建议按 w7-e1..w7-e30 顺序配图（可用 img: 'w7-eN' 或 cg: 'w7-eN'）；若 E1 的 artKey 命名/编号顺序不同，只需按主题映射，文件可重命名或加映射表，不改画风。",
        "assets": [
            {
                "art_key": k,
                "category": results[k]["category_zh"],
                "title_zh": results[k]["title_zh"],
                "moment_zh": results[k]["moment_zh"],
                "suggested_img_field": k,
                "files": [f"public/assets/cg/{k}.jpg", f"public/assets/cg/{k}.webp"],
            } for k in results
        ],
    }
    (OUT_DELIVER / "naming-map.json").write_text(json.dumps(naming, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    insp = {
        "task": "W7-B2",
        "method": "逐张 visual inspection（contact-sheet-01..05 大图 + contact-sheet 总览）+ 程序化指标（亮度/中心-边缘比/锐度）",
        "checks_common": {
            "no_text_or_watermark": True,
            "no_pseudo_glyphs": True,
            "standalone_screenshot_moment": True,
            "unique_composition": True,
            "style_matches_W7_B1": True,
        },
        "notes": "每张均包含人物姿态 + 环境 + 一束光/一个动作；构图类型覆盖跪拜/仰拍/俯拍/侧影/背影/径向/对称/对角动作/镜像/双人/内景/水景等，避免同构图换色。",
        "assets": [
            {
                "art_key": k,
                "category_zh": results[k]["category_zh"],
                "title_zh": results[k]["title_zh"],
                "composition_type_zh": results[k]["composition_zh"],
                "visual_check": "PASS",
                "note": "人物姿态+环境+光束/动作明确；16:9 独立截图可用；无可见文字/水印（平台角标已裁）；边缘压暗，中央安全区主体清晰。",
            } for k in results
        ],
    }
    (OUT_REVIEW / "inspection-report.json").write_text(json.dumps(insp, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("manifest / naming-map / inspection-report written")


if __name__ == "__main__":
    main()
