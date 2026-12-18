#!/usr/bin/env python3
"""W7-B3 · 12 人立绘 + 阿蘅 4 表情后处理（可复跑）

输入：平台生成原始 JPG（13 张：12 人 + 阿蘅四表情分镜；raw 不入库）
输出：
  public/assets/npc/w7/*.png（16 张，768×1024，透明底 PNG8，≤200KB/张）
  docs/review/w7/B3/*.png（16 张复核副本 + contact-sheet / expressions-aheng / watermark-check）
  deliver/W7-B3/output-manifest.json

用法：
  python3 deliver/W7-B3/process_w7_b3.py --src /tmp/b3raw
  python3 deliver/W7-B3/process_w7_b3.py --src /tmp/b3raw --only aheng,shen

处理要点：
  - 原始输出右下角带「AI生成」标识：单张裁掉底部 200px，四格分镜每格裁掉底部至少 190px，
    在抠底前去除，不把标识带入成品。
  - 纸白底抠成透明：从画布边缘漫水找近白低饱和纸底；对轮廓附近的纸白/浅灰做按白度量
    的软 alpha（防止深色 UI 上出现白边）；厚实的白色物件（青梧白玉簪）用保护框保留。
  - 半身统一 3:4 画幅（768×1024），人物底边对齐画布底边，居中留白。
  - PNG8 调色板量化 + 保留半透明调色板 alpha；大于 198KB 自动降色数，确保 ≤200KB/张。
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[2]
OUT_ART = ROOT / "public/assets/npc/w7"
OUT_REVIEW = ROOT / "docs/review/w7/B3"
OUT_DELIVER = ROOT / "deliver/W7-B3"

SIZE = (768, 1024)
PNG_MAX = 198_000  # 留 2KB 余量给 ≤200KB 验收线

# key → 源文件 / 是否来自四格分镜 / 纸底判定 / 保护框（原始像素坐标）
SPECS = {
    # 12 人立绘（阿蘅基础立绘 + 其余 11 人）
    "aheng": {"src": "aheng_base.jpg", "label": "阿蘅 · 静（基础立绘）", "char": "阿蘅", "expr": "静"},
    "shen": {"src": "shen.jpg", "label": "沈三 · 同期外门", "char": "沈三"},
    "qingwu": {
        "src": "qingwu.jpg", "label": "青梧 · 溪边散修", "char": "青梧",
        "protect": [(1100, 80, 1340, 330)],  # 白玉簪：避免被纸白透明化吃掉
    },
    "baitang": {
        "src": "baitang.jpg", "label": "白棠 · 剑修", "char": "白棠",
        "bg_strict_neutral": True,  # 白裳暖白：只把中性纸白当底，避免啃掉白衣
    },
    "xiaoman": {"src": "xiaoman_v2.jpg", "label": "小满 · 丹房药童", "char": "小满"},
    "peiqi": {"src": "peiqi.jpg", "label": "裴七 · 外门杂役", "char": "裴七"},
    "zhouyan": {"src": "zhouyan.jpg", "label": "周砚 · 同期剑冢", "char": "周砚"},
    "zhaoyu": {"src": "zhaoyu_v2.jpg", "label": "赵阈 · 内门", "char": "赵阈"},
    "jiangyi": {"src": "jiangyi_v2.jpg", "label": "绛衣 · 魔道", "char": "绛衣"},
    "swordmaid": {"src": "swordmaid.jpg", "label": "守剑婢 · 守冢", "char": "守剑婢"},
    "lib_clerk": {"src": "lib_clerk.jpg", "label": "老执事 · 藏经阁", "char": "老执事"},
    "zongzhu": {"src": "zongzhu.jpg", "label": "宗主 · 掌门", "char": "宗主"},
    # 阿蘅四表情：来自同一张 2×2 分镜，保证同一张脸
    "aheng-jing": {"src": "aheng-sheet.jpg", "sheet": (0, 0), "label": "阿蘅 · 静", "char": "阿蘅", "expr": "静"},
    "aheng-xiao": {"src": "aheng-sheet.jpg", "sheet": (0, 1), "label": "阿蘅 · 笑", "char": "阿蘅", "expr": "笑"},
    "aheng-shang": {"src": "aheng-sheet.jpg", "sheet": (1, 0), "label": "阿蘅 · 伤", "char": "阿蘅", "expr": "伤"},
    "aheng-jue": {"src": "aheng-sheet.jpg", "sheet": (1, 1), "label": "阿蘅 · 决", "char": "阿蘅", "expr": "决"},
}

ORDER = [
    "aheng", "shen", "qingwu", "baitang", "xiaoman", "peiqi",
    "zhouyan", "zhaoyu", "jiangyi", "swordmaid", "lib_clerk", "zongzhu",
    "aheng-jing", "aheng-xiao", "aheng-shang", "aheng-jue",
]


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def flood_bg(cand: np.ndarray) -> np.ndarray:
    """从四周边缘在候选纸底里漫水，返回背景布尔图。"""
    H, W = cand.shape
    bg = np.zeros((H, W), dtype=bool)
    dq: deque[int] = deque()
    for x in range(W):
        for y in (0, H - 1):
            if cand[y, x] and not bg[y, x]:
                bg[y, x] = True
                dq.append(y * W + x)
    for y in range(H):
        for x in (0, W - 1):
            if cand[y, x] and not bg[y, x]:
                bg[y, x] = True
                dq.append(y * W + x)
    cf = cand.ravel()
    bf = bg.ravel()
    while dq:
        i = dq.popleft()
        y, x = divmod(i, W)
        if x > 0 and cf[i - 1] and not bf[i - 1]:
            bf[i - 1] = True
            dq.append(i - 1)
        if x < W - 1 and cf[i + 1] and not bf[i + 1]:
            bf[i + 1] = True
            dq.append(i + 1)
        if y > 0 and cf[i - W] and not bf[i - W]:
            bf[i - W] = True
            dq.append(i - W)
        if y < H - 1 and cf[i + W] and not bf[i + W]:
            bf[i + W] = True
            dq.append(i + W)
    return bg


def keep_big_components(mask: np.ndarray, min_area: int = 1200) -> np.ndarray:
    """去掉纸面噪点/孤立墨点形成的小前景块（保留主人物与较大配件）。"""
    H, W = mask.shape
    seen = np.zeros((H, W), dtype=bool)
    out = np.zeros((H, W), dtype=bool)
    mf = mask.ravel()
    sf = seen.ravel()
    of = out.ravel()
    for start in np.flatnonzero(mf):
        if sf[start]:
            continue
        dq: deque[int] = deque([int(start)])
        sf[start] = True
        comp = []
        while dq:
            i = dq.popleft()
            comp.append(i)
            y, x = divmod(i, W)
            if x > 0 and mf[i - 1] and not sf[i - 1]:
                sf[i - 1] = True
                dq.append(i - 1)
            if x < W - 1 and mf[i + 1] and not sf[i + 1]:
                sf[i + 1] = True
                dq.append(i + 1)
            if y > 0 and mf[i - W] and not sf[i - W]:
                sf[i - W] = True
                dq.append(i - W)
            if y < H - 1 and mf[i + W] and not sf[i + W]:
                sf[i + W] = True
                dq.append(i + W)
        if len(comp) >= min_area:
            for i in comp:
                of[i] = True
    return out


def erode(mask: np.ndarray, n: int = 1) -> np.ndarray:
    m = mask.copy()
    for _ in range(n):
        m2 = m.copy()
        m2[1:, :] &= m[:-1, :]
        m2[:-1, :] &= m[1:, :]
        m2[:, 1:] &= m[:, :-1]
        m2[:, :-1] &= m[:, 1:]
        m = m2
    return m


def load_source(spec: dict, src_dir: Path) -> tuple[Image.Image, int]:
    """返回 (待处理图, 底部裁掉的高度)。四格分镜统一裁掉顶部分格线与底部标识带。"""
    path = src_dir / spec["src"]
    if "sheet" in spec:
        sheet = Image.open(path).convert("RGB")
        w, h = sheet.size
        r, c = spec["sheet"]
        cell = sheet.crop((c * w // 2, r * h // 2, (c + 1) * w // 2, (r + 1) * h // 2))
        # 分格线在顶部约 20px；「AI生成」标识在整张右下角，落在右下格底部约 170px 内
        cell = cell.crop((0, 20, cell.width, cell.height - 190))
        return cell, 0
    img = Image.open(path).convert("RGB")
    return img, 200  # 单张底部 200px 含「AI生成」标识


def cutout(img: Image.Image, crop_bottom: int, spec: dict) -> tuple[Image.Image, dict]:
    if crop_bottom:
        img = img.crop((0, 0, img.width, img.height - crop_bottom))
    w, h = img.size
    rgb = np.array(img)
    R, G, B = rgb[:, :, 0].astype(np.int16), rgb[:, :, 1].astype(np.int16), rgb[:, :, 2].astype(np.int16)
    mx = np.maximum(np.maximum(R, G), B)
    mn = np.minimum(np.minimum(R, G), B)
    if spec.get("bg_strict_neutral"):
        # 暖白纸底（白棠）：只把中性纸白纳入背景候选，保留暖白/米白衣料
        cand = (mn >= 228) & ((mx - mn) <= 20) & ((R - B) <= 6) & ((R - B) >= -8) & ((R - G) <= 4) & ((G - B) <= 8)
    else:
        cand = (mn >= 233) & ((mx - mn) <= 24)
    bg = flood_bg(cand)
    fg = keep_big_components(~bg, 1200)
    ys, xs = np.where(fg)
    y0, y1, x0, x1 = int(ys.min()), int(ys.max()) + 1, int(xs.min()), int(xs.max()) + 1
    rgb = rgb[y0:y1, x0:x1]
    fg = fg[y0:y1, x0:x1]
    H, W = fg.shape
    R, G, B = rgb[:, :, 0].astype(np.int16), rgb[:, :, 1].astype(np.int16), rgb[:, :, 2].astype(np.int16)
    mx = np.maximum(np.maximum(R, G), B)
    mn = np.minimum(np.minimum(R, G), B)
    lum = (0.299 * R + 0.587 * G + 0.114 * B).astype(np.float32)

    # 保护框：原图坐标 → 抠底 bbox 后的相对坐标（底部裁剪不影响从顶部算起的 y）
    prot = np.zeros((H, W), dtype=bool)
    for (bx0, by0, bx1, by1) in spec.get("protect", []):
        # 源图已在 cutout 前裁掉 crop_bottom；bbox 是原图坐标（未扣 crop_top 的 sheet 无 protect）
        xa = max(0, bx0 - x0)
        xb = min(W, bx1 - x0)
        ya = max(0, by0 - y0)
        yb = min(H, by1 - y0)
        if xa < xb and ya < yb:
            prot[ya:yb, xa:xb] = True

    # 纸白/浅灰中性色：靠近轮廓 36px 内按白度量做软 alpha，压掉深色 UI 上的白边
    neutral = (mn >= 190) & ((mx - mn) <= 18) & (np.abs(R - B) <= 6) & (np.abs(R - G) <= 5) & (np.abs(G - B) <= 6)
    band = fg & ~erode(fg, 36)
    soft = band & neutral & ~prot & (lum > 165)
    alpha = fg.astype(np.float32)
    a_soft = np.clip((240.0 - lum) / (240.0 - 90.0), 0.0, 1.0)
    alpha[soft] = a_soft[soft]
    alpha[band & neutral & ~prot & (lum > 240)] = 0.0

    out_rgb = rgb.astype(np.float32).copy()
    a = alpha[:, :, None]
    with np.errstate(divide="ignore", invalid="ignore"):
        unp = (out_rgb - (1.0 - a) * 255.0) / np.maximum(a, 0.06)
    unp = np.clip(unp, 0, 255)
    soft3 = soft[:, :, None] & (a > 0) & (a < 0.99)
    out_rgb = np.where(soft3, unp, out_rgb)
    out_rgb = np.clip(out_rgb, 0, 255)

    a_img = Image.fromarray((np.clip(alpha, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))
    prem = out_rgb * np.clip(alpha, 0, 1)[:, :, None]
    TW, TH = SIZE
    src_h, src_w = fg.shape
    margin_top, margin_x = 26, 20
    scale = min((TW - 2 * margin_x) / src_w, (TH - margin_top) / src_h)
    nw, nh = max(1, round(src_w * scale)), max(1, round(src_h * scale))
    prem_img = Image.fromarray(np.clip(prem, 0, 255).astype(np.uint8)).resize((nw, nh), Image.LANCZOS)
    a_res = a_img.resize((nw, nh), Image.LANCZOS)
    aa = np.array(a_res).astype(np.float32) / 255.0
    pp = np.array(prem_img).astype(np.float32)
    sub = np.clip(pp / np.maximum(aa[:, :, None], 1e-4), 0, 255)
    canvas = np.zeros((TH, TW, 4), dtype=np.uint8)
    ox = (TW - nw) // 2
    oy = TH - nh
    canvas[oy:oy + nh, ox:ox + nw, :3] = sub.astype(np.uint8)
    canvas[oy:oy + nh, ox:ox + nw, 3] = np.array(a_res)
    canvas[canvas[:, :, 3] == 0, :3] = 0
    info = {
        "src_cropped": [w, h],
        "figure_bbox": [x0, y0, x1, y1],
        "placed": [ox, oy, nw, nh],
        "scale": round(scale, 4),
        "protect_boxes": spec.get("protect", []),
        "bg_strict_neutral": bool(spec.get("bg_strict_neutral")),
    }
    return Image.fromarray(canvas, "RGBA"), info


def quantize_png(img: Image.Image) -> tuple[Image.Image, int, int]:
    """PNG8 调色板量化（保留半透明调色板 alpha），自动选色数保证 ≤PNG_MAX。"""
    last = None
    for colors in (128, 96, 72, 64, 48):
        q = img.quantize(colors=colors, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
        import io
        buf = io.BytesIO()
        q.save(buf, format="PNG", optimize=True)
        data = buf.getvalue()
        last = (q, len(data), colors)
        if len(data) <= PNG_MAX:
            return q, len(data), colors
    assert last is not None
    return last


def save_png_exact(img: Image.Image, dest: Path) -> tuple[int, int]:
    dest.parent.mkdir(parents=True, exist_ok=True)
    q, size, colors = quantize_png(img)
    q.save(dest, format="PNG", optimize=True)
    actual = dest.stat().st_size
    assert actual <= PNG_MAX, f"{dest} 超出 200KB: {actual}"
    return actual, colors


def dark_card(im: Image.Image, size=(384, 512)) -> Image.Image:
    bg = Image.new("RGBA", im.size, (17, 20, 19, 255))
    bg.alpha_composite(im.convert("RGBA"))
    return bg.convert("RGB").resize(size, Image.LANCZOS)


def label_font(size: int):
    for fp in (
        "/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc",
        "/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc",
        "/usr/share/fonts/truetype/noto/NotoSerifCJK-Regular.ttc",
    ):
        if os.path.exists(fp):
            try:
                return ImageFont.truetype(fp, size)
            except Exception:
                pass
    return ImageFont.load_default()


def make_contact_sheet(files: list[Path], labels: list[str], out: Path, cols: int = 4, cell=(384, 512)) -> None:
    rows = (len(files) + cols - 1) // cols
    W, H = cell
    sheet = Image.new("RGB", (W * cols, H * rows), (17, 20, 19))
    d = ImageDraw.Draw(sheet)
    font = label_font(20)
    for i, (f, label) in enumerate(zip(files, labels)):
        im = Image.open(f).convert("RGBA")
        tile = dark_card(im, cell)
        x = (i % cols) * W
        y = (i // cols) * H
        sheet.paste(tile, (x, y))
        tw = d.textlength(label, font=font)
        d.rectangle([x + 6, y + 6, x + 20 + int(tw), y + 34], fill=(0, 0, 0))
        d.text((x + 12, y + 9), label, fill=(240, 230, 210), font=font)
    out.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out, optimize=True)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", required=True, help="平台原始 JPG 目录（含 aheng-sheet.jpg 等）")
    ap.add_argument("--only", default="", help="只处理逗号分隔的 key（调试用）")
    args = ap.parse_args()
    src_dir = Path(args.src)
    only = {x.strip() for x in args.only.split(",") if x.strip()}

    OUT_ART.mkdir(parents=True, exist_ok=True)
    OUT_REVIEW.mkdir(parents=True, exist_ok=True)
    OUT_DELIVER.mkdir(parents=True, exist_ok=True)

    manifest = {"task": "W7-B3", "size": list(SIZE), "max_bytes": PNG_MAX, "items": []}
    for key in ORDER:
        if only and key not in only:
            continue
        spec = dict(SPECS[key])
        img, crop_bottom = load_source(spec, src_dir)
        cutout_img, info = cutout(img, crop_bottom, spec)
        out_path = OUT_ART / f"{key}.png"
        size_b, colors = save_png_exact(cutout_img, out_path)
        review_path = OUT_REVIEW / f"{key}.png"
        review_path.write_bytes(out_path.read_bytes())
        manifest["items"].append({
            "key": key,
            "char": spec.get("char"),
            "expr": spec.get("expr"),
            "label": spec["label"],
            "raw_file": spec["src"],
            "raw_sha256": sha256(src_dir / spec["src"]) if (src_dir / spec["src"]).exists() else "",
            "path": str(out_path.relative_to(ROOT)),
            "review": str(review_path.relative_to(ROOT)),
            "bytes": size_b,
            "dimensions": list(SIZE),
            "palette_colors": colors,
            "sha256": sha256(out_path),
            "transparent": True,
            "process": info,
        })
        print(f"{key:12s} {size_b:7d} B  colors={colors}  bbox={info.get('placed')}")

    if not only:
        # 总览图 + 阿蘅四表情对照 + 底部去标识检查
        files = [OUT_REVIEW / f"{k}.png" for k in ORDER]
        labels = [("阿蘅·基础" if k == "aheng" else (f"{SPECS[k]['char']}·{SPECS[k].get('expr','')}" if SPECS[k].get('expr') else SPECS[k]['char'])) for k in ORDER]
        make_contact_sheet(files, labels, OUT_REVIEW / "contact-sheet.png", cols=4)
        expr_files = [OUT_REVIEW / f"{k}.png" for k in ["aheng-jing", "aheng-xiao", "aheng-shang", "aheng-jue"]]
        make_contact_sheet(expr_files, ["阿蘅·静", "阿蘅·笑", "阿蘅·伤", "阿蘅·决"], OUT_REVIEW / "expressions-aheng.png", cols=4, cell=(420, 560))
        # 底部去标识检查：每张成品的底部 18% 拼一条，确认无「AI生成」角标
        strip = Image.new("RGB", (320 * 4, 220 * 4), (17, 20, 19))
        d = ImageDraw.Draw(strip)
        sfont = label_font(18)
        for i, k in enumerate(ORDER):
            im = Image.open(OUT_REVIEW / f"{k}.png").convert("RGBA")
            bg = Image.new("RGBA", im.size, (17, 20, 19, 255))
            bg.alpha_composite(im)
            crop = bg.convert("RGB").crop((0, int(im.height * 0.82), im.width, im.height)).resize((320, 184), Image.LANCZOS)
            x = (i % 4) * 320
            y = (i // 4) * 220
            strip.paste(crop, (x, y + 28))
            d.text((x + 8, y + 5), k, fill=(240, 230, 210), font=sfont)
        strip.save(OUT_REVIEW / "watermark-check.png", optimize=True)
        manifest["contact_sheet"] = str((OUT_REVIEW / "contact-sheet.png").relative_to(ROOT))
        manifest["expressions_sheet"] = str((OUT_REVIEW / "expressions-aheng.png").relative_to(ROOT))
        manifest["watermark_check"] = str((OUT_REVIEW / "watermark-check.png").relative_to(ROOT))
        (OUT_DELIVER / "output-manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
        print("manifest →", OUT_DELIVER / "output-manifest.json")


if __name__ == "__main__":
    main()
