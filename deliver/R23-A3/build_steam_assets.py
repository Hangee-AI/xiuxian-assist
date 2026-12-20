#!/usr/bin/env python3
"""R23-A4 · Steam 素材包（rc.3 新画面，按平台规格出齐）。

用法（仓库根目录）：python3 deliver/R23-A3/build_steam_assets.py
输出：docs/store/steam/{capsules,logo,screenshots}/**、manifest.json、dimensions.tsv

规格（Steamworks / docs/packaging/P-20-store-assets-v1.md §4）：
  Header Capsule 920×430、Small Capsule 462×174、Main Capsule 1232×706、
  Vertical Capsule 748×896（附赠）、Library Capsule 600×900、Library Hero 3840×1240、
  Library Logo 1280×720 透明、Event Cover 800×450（Steamworks 活动封面必需）、
  Event Hero 1920×622（活动形象图建议）。
底图只用 rc.3 标题页主视觉背景 `public/assets/art/w7/keyart-title-16x9.jpg`
与 `keyart-title-9x16.jpg`；字标用 H2 定稿 A 同款 MaShanZheng（OFL）+ 朱砂「墟」印；
除字标与印外不烧任何文字、副标、日期、价格、平台标识（P-20 §4）。
"""
from __future__ import annotations

import hashlib
import json
import math
import shutil
import subprocess
from pathlib import Path

from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "docs/store/steam"
CAPS = OUT / "capsules"
LOGO = OUT / "logo"
SHOTS = OUT / "screenshots"
TMP = Path("/tmp/r23_a4_build")

KEYART_16 = ROOT / "public/assets/art/w7/keyart-title-16x9.jpg"
KEYART_9 = ROOT / "public/assets/art/w7/keyart-title-9x16.jpg"
MA_WOFF = ROOT / "public/assets/fonts/MaShanZheng-subset.woff2"
NOTO_BOLD = "/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc"
NOTO_INDEX_SC = 2

GOLD = (232, 201, 138)
SEAL_RED = (163, 58, 48)
INK = (6, 8, 14)


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def fit_cover(im: Image.Image, w: int, h: int) -> Image.Image:
    im = im.convert("RGB")
    sw, sh = im.size
    scale = max(w / sw, h / sh)
    nw, nh = math.ceil(sw * scale), math.ceil(sh * scale)
    im = im.resize((nw, nh), Image.LANCZOS)
    x = (nw - w) // 2
    y = (nh - h) // 2
    return im.crop((x, y, x + w, y + h))


def make_wordmark() -> Image.Image:
    """渲染 H2 方案 A 同款字标：MaShanZheng「灵墟」+ 朱砂「墟」印。"""
    TMP.mkdir(parents=True, exist_ok=True)
    ttf = TMP / "MaShanZheng.ttf"
    if not ttf.exists():
        f = TTFont(MA_WOFF)
        f.flavor = None
        f.save(ttf)
    F = 420
    f_wm = ImageFont.truetype(str(ttf), F)
    f_seal = ImageFont.truetype(NOTO_BOLD, int(F * 0.42), index=NOTO_INDEX_SC)
    tmp = Image.new("RGBA", (2400, 900), (0, 0, 0, 0))
    d = ImageDraw.Draw(tmp)
    # 逐字渲染，保留标题页的字距感
    x = 0
    for ch in "灵墟":
        bbox = d.textbbox((0, 0), ch, font=f_wm, stroke_width=4)
        w = bbox[2] - bbox[0]
        d.text((x - bbox[0], 150 - bbox[1]), ch, font=f_wm, fill=GOLD + (255,),
               stroke_width=4, stroke_fill=INK + (170,))
        x += w + int(F * 0.14)
    wm_box = tmp.getbbox()
    wm = tmp.crop(wm_box)

    # 朱砂「墟」印
    side = int(wm.height * 0.62)
    seal = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    ds = ImageDraw.Draw(seal)
    r = max(8, side // 12)
    ds.rounded_rectangle([(4, 4), (side - 5, side - 5)], radius=r, fill=SEAL_RED + (255,),
                         outline=GOLD + (255,), width=max(4, side // 28))
    sb = ds.textbbox((0, 0), "墟", font=f_seal)
    sw, sh = sb[2] - sb[0], sb[3] - sb[1]
    ds.text(((side - sw) / 2 - sb[0], (side - sh) / 2 - sb[1]), "墟", font=f_seal,
            fill=GOLD + (255,))

    gap = int(F * 0.16)
    total_w = seal.width + gap + wm.width
    total_h = max(seal.height, wm.height)
    canvas = Image.new("RGBA", (total_w, total_h), (0, 0, 0, 0))
    canvas.alpha_composite(seal, (0, (total_h - seal.height) // 2))
    canvas.alpha_composite(wm, (seal.width + gap, (total_h - wm.height) // 2))
    return canvas


def add_wordmark(bg: Image.Image, wm: Image.Image, target_w_ratio: float,
                 center_xy: tuple[float, float]) -> tuple[Image.Image, dict]:
    W, H = bg.size
    target_w = int(W * target_w_ratio)
    scale = target_w / wm.width
    tw, th = int(round(wm.width * scale)), int(round(wm.height * scale))
    wm_r = wm.resize((tw, th), Image.LANCZOS)
    cx, cy = int(W * center_xy[0]), int(H * center_xy[1])
    x0, y0 = cx - tw // 2, cy - th // 2
    if x0 < 0 or y0 < 0 or x0 + tw > W or y0 + th > H:
        raise ValueError("wordmark out of bounds")
    # 阴影
    shadow = Image.new("RGBA", bg.size, (0, 0, 0, 0))
    alpha = wm_r.getchannel("A").point(lambda a: int(a * 0.50))
    sh = Image.new("RGBA", (tw, th), (0, 0, 0, 0))
    sh.putalpha(alpha)
    shadow.paste(sh, (x0, y0 + max(3, H // 260)))
    shadow = shadow.filter(ImageFilter.GaussianBlur(max(4, W // 200)))
    out = bg.convert("RGBA")
    out.alpha_composite(shadow)
    out.alpha_composite(wm_r, (x0, y0))
    margin = {
        "left_px": x0, "right_px": W - (x0 + tw),
        "top_px": y0, "bottom_px": H - (y0 + th),
        "left_pct": round(x0 / W * 100, 2), "right_pct": round((W - (x0 + tw)) / W * 100, 2),
        "top_pct": round(y0 / H * 100, 2), "bottom_pct": round((H - (y0 + th)) / H * 100, 2),
    }
    return out.convert("RGB"), margin


def darken(bg: Image.Image, alpha: int = 46) -> Image.Image:
    W, H = bg.size
    ov = Image.new("RGBA", (W, H), (3, 5, 9, alpha))
    # 四角暗角
    d = ImageDraw.Draw(ov)
    for i in range(60):
        a = int(90 * (i / 60) ** 1.4)
        inset = int(min(W, H) * 0.35 * (1 - i / 60))
        if inset > 0:
            d.rectangle([inset, inset, W - inset, H - inset], outline=(3, 5, 9, a), width=max(1, int(min(W, H) * 0.02)))
    out = bg.convert("RGBA")
    out.alpha_composite(ov)
    return out.convert("RGB")


def build_assets():
    CAPS.mkdir(parents=True, exist_ok=True)
    LOGO.mkdir(parents=True, exist_ok=True)
    SHOTS.mkdir(parents=True, exist_ok=True)
    wm = make_wordmark()
    key16 = Image.open(KEYART_16).convert("RGB")
    key9 = Image.open(KEYART_9).convert("RGB")
    items = []

    def add_capsule(name: str, W: int, H: int, src: Image.Image, ratio: float,
                    center: tuple[float, float], purpose: str, text: bool = True,
                    extra_note: str = ""):
        bg = darken(fit_cover(src, W, H))
        if text:
            out, margin = add_wordmark(bg, wm, ratio, center)
        else:
            out, margin = bg, None
        path = CAPS / name
        out.save(path, format="PNG", optimize=True)
        items.append({
            "file": f"capsules/{name}",
            "dimensions": f"{W}×{H}",
            "width": W, "height": H,
            "format": "PNG",
            "bytes": path.stat().st_size,
            "sha256": sha256(path),
            "purpose": purpose,
            "source": "public/assets/art/w7/keyart-title-9x16.jpg" if src is key9 else "public/assets/art/w7/keyart-title-16x9.jpg",
            "text_margin": margin,
            "note": extra_note,
        })

    add_capsule("header_920x430.png", 920, 430, key16, 0.46, (0.50, 0.49),
                "Header Capsule 头图（Steam 顶部展示，自动派生 460×215）")
    add_capsule("small_462x174.png", 462, 174, key16, 0.72, (0.50, 0.50),
                "Small Capsule 小头图（自动派生 231×87 / 184×69 / 120×45）")
    add_capsule("main_1232x706.png", 1232, 706, key16, 0.50, (0.50, 0.48),
                "Main Capsule 主视觉（Steam 主胶囊，展示约 616×353）")
    add_capsule("vertical_748x896.png", 748, 896, key9, 0.68, (0.50, 0.32),
                "Vertical Capsule 竖版主胶囊（Steam 最新规格，销售/活动位）")
    add_capsule("library_capsule_600x900.png", 600, 900, key9, 0.76, (0.50, 0.32),
                "Library Capsule 库胶囊（玩家库竖图，自动 300×450）")
    add_capsule("library_hero_3840x1240.png", 3840, 1240, key16, 0.0, (0.5, 0.5),
                "Library Hero 库主页图（无任何文字，主体居中）", text=False,
                extra_note="无文字；按 P-20 §4 要求，主体落在安全区。")
    add_capsule("event_cover_800x450.png", 800, 450, key16, 0.52, (0.50, 0.49),
                "Event Cover 活动封面图（Steamworks 活动图像资产·必需，800×450）")
    add_capsule("event_hero_1920x622.png", 1920, 622, key16, 0.36, (0.50, 0.50),
                "Event Hero 活动形象图（Steamworks 活动图像资产·建议，1920×622）")

    # Library Logo 1280×720 透明
    W, H = 1280, 720
    logo = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    target_w = int(W * 0.40)
    scale = target_w / wm.width
    tw, th = int(round(wm.width * scale)), int(round(wm.height * scale))
    wm_r = wm.resize((tw, th), Image.LANCZOS)
    x0, y0 = (W - tw) // 2, (H - th) // 2
    logo.alpha_composite(wm_r, (x0, y0))
    logo_path = LOGO / "library_logo_1280x720.png"
    logo.save(logo_path, format="PNG", optimize=True)
    items.append({
        "file": "logo/library_logo_1280x720.png",
        "dimensions": f"{W}×{H}",
        "width": W, "height": H,
        "format": "PNG RGBA（透明底）",
        "bytes": logo_path.stat().st_size,
        "sha256": sha256(logo_path),
        "purpose": "Library Logo 库徽标（Steam 库主页透明 logo，1280×720）",
        "source": "MaShanZheng（OFL）+ 朱砂「墟」印（与 H2 定稿 A 同款）",
        "text_margin": {
            "left_px": x0, "right_px": W - (x0 + tw), "top_px": y0, "bottom_px": H - (y0 + th),
            "left_pct": round(x0 / W * 100, 2), "right_pct": round((W - (x0 + tw)) / W * 100, 2),
            "top_pct": round(y0 / H * 100, 2), "bottom_pct": round((H - (y0 + th)) / H * 100, 2),
        },
        "alpha_bbox": list(logo.getbbox()),
        "note": "透明底；仅字标 + 印，无其他文字。",
    })

    # 截图 8 张 1920×1080（全部 rc.3 实机）
    shots_def = [
        ("01-title-1920x1080.png", ROOT / "docs/review/rc3-accept/h2/H2-default-A-1920x1080.png",
         "标题页（H2 定稿 A）", "rc.3 h2/H2-default-A-1920x1080.png", "walkthrough 01-title @ 1.36s"),
        ("02-intro-pano-1920x1080.png", ROOT / "docs/review/rc3-accept/h3/shots/1920x1080-05-pano.png",
         "进场 CG 山门全景", "rc.3 h3/shots/1920x1080-05-pano.png", "walkthrough 02-gate-panorama @ 5.89s"),
        ("03-first-card-1920x1080.png", ROOT / "docs/review/rc3-accept/h3/shots/1920x1080-07-first-card.png",
         "首卡「你从哪儿来」", "rc.3 h3/shots/1920x1080-07-first-card.png", "H3 flow @ 40.09s / walkthrough 首卡 @ 11.30s"),
        ("04-map-1920x1080.png", ROOT / "docs/review/rc3-accept/h1/current/01-map.png",
         "舆图（回旧 sect-map-hi）", "rc.3 h1/current/01-map.png", "walkthrough 05-map @ 16.19s"),
        ("05-duel-1920x1080.png", ROOT / "docs/review/r23/A3/sources/1920x1080-08-duel.jpg",
         "斗法（剑冢试剑）", "R23-ACCEPT walkthrough/shots/1920x1080-08-duel.jpg", "walkthrough 08-duel @ 113.16s"),
        ("06-tribulation-1920x1080.png", ROOT / "docs/review/r23/A3/sources/1920x1080-09-tribulation-q1.jpg",
         "渡劫台·第一问", "R23-ACCEPT walkthrough/shots/1920x1080-09-tribulation-q1.jpg", "walkthrough 09-tribulation-q1 @ 114.80s"),
        ("07-backhill-1920x1080.png", ROOT / "docs/review/r23/A3/sources/1920x1080-07-backhill.jpg",
         "后山秘境（rc.3 当前主入口 shijing）", "R23-ACCEPT walkthrough/shots/1920x1080-07-backhill.jpg", "walkthrough 07-backhill @ 89.63s"),
        ("08-ending-1920x1080.png", ROOT / "docs/review/r23/A3/sources/1920x1080-10-settlement.jpg",
         "大限/结算页", "R23-ACCEPT walkthrough/shots/1920x1080-10-settlement.jpg", "walkthrough 10-settlement @ 117.87s"),
    ]
    for name, src_path, alt, src_rel, tc in shots_def:
        im = Image.open(src_path).convert("RGB")
        if im.size != (1920, 1080):
            raise ValueError(f"{src_path} size {im.size} != 1920x1080")
        dst = SHOTS / name
        if src_path.suffix.lower() == ".png":
            shutil.copyfile(src_path, dst)
        else:
            im.save(dst, format="PNG", optimize=True)
        # 无黑边 / 无 letterbox 检查
        small = im.resize((192, 108))
        px = small.load()
        edge_black = 0
        edge_total = 0
        for x in range(192):
            for y in (0, 107):
                edge_total += 1
                r, g, b = px[x, y]
                if r + g + b < 12:
                    edge_black += 1
        for y in range(108):
            for x in (0, 191):
                edge_total += 1
                r, g, b = px[x, y]
                if r + g + b < 12:
                    edge_black += 1
        edge_black_ratio = round(edge_black / edge_total, 4)
        items.append({
            "file": f"screenshots/{name}",
            "dimensions": "1920×1080",
            "width": 1920, "height": 1080,
            "format": "PNG",
            "bytes": dst.stat().st_size,
            "sha256": sha256(dst),
            "purpose": f"商店截图 · {alt}",
            "source": src_rel,
            "source_local": str(src_path.relative_to(ROOT)),
            "source_timecode": tc,
            "edge_black_ratio": edge_black_ratio,
            "note": "rc.3 实机全帧截图；无裁切、无黑边。",
        })

    manifest = {
        "task": "R23-A4",
        "title": "《灵墟》Steam 素材包（rc.3 新画面）",
        "baseline": "deliver/W8-INT2@fb2852fbedc8c7a0f6f6525c2be71b679984fa83",
        "generated_at": "2026-12-20",
        "spec_source": "Steamworks 图形资产 / 活动图像资产 + docs/packaging/P-20-store-assets-v1.md §4",
        "placeholders": {
            "price": "待用户定",
            "release_date": "待用户定",
            "operator": "待用户定",
            "publisher": "待用户定",
            "platform": "Steam（待定）",
        },
        "ai_disclosure_source": "src/legal-config.js thirdParty.aiDisclosure（逐行一致，见 AI-DISCLOSURE.md）",
        "rights_note": "标题背景 keyart-title 系列沿用 L-02 BLOCKED（待用户提交 Steamworks AI 披露回执与平台条款确认）；不宣称已清权；未新增未授权素材。",
        "items": items,
    }
    (OUT / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    rows = ["file\tdimensions\tformat\tbytes\tsha256\tpurpose"]
    for it in items:
        rows.append(f"{it['file']}\t{it['dimensions']}\t{it['format']}\t{it['bytes']}\t{it['sha256']}\t{it['purpose']}")
    (OUT / "dimensions.tsv").write_text("\n".join(rows) + "\n", encoding="utf-8")
    print(f"built {len(items)} assets")


if __name__ == "__main__":
    build_assets()
