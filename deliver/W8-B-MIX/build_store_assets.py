#!/usr/bin/env python3
"""W8-B-MIX · B2/B3 图像与媒体资产生成（新旧混排口径）。

- 截图全部取自 H5 真实构建走查证据 docs/review/r21/H5/shots/**（基线 1868dd9）。
- 主视觉 = H5 标题页实机（H2 定稿 A 马善政毛笔楷书 + keyart-title-16x9 背景）。
- 输出 docs/store/img、docs/store/capsule、docs/store/media、press-kit/screenshots、press-kit/keyart。
"""
from __future__ import annotations

import hashlib
import json
import math
import shutil
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
SHOTS = ROOT / "docs/review/r21/H5/shots/1920x1080"
SHOTS390 = ROOT / "docs/review/r21/H5/shots/390x844"
STORE_IMG = ROOT / "docs/store/img"
CAPSULE = ROOT / "docs/store/capsule"
MEDIA = ROOT / "docs/store/media"
PK = ROOT / "press-kit"
FPS = 30

GALLERY = [
    ("h5mix-s01-first-card-1920x1080.png", "07-first-card.png", "首卡「出身·进门 / 你从哪儿来」四个出身选项"),
    ("h5mix-s02-map-1920x1080.png", "14-map.png", "舆图（回旧 sect-map-hi）与年度行动底栏"),
    ("h5mix-s03-gate-1920x1080.png", "15-gate.png", "山门（回旧 gate-v2）"),
    ("h5mix-s04-library-1920x1080.png", "17-library.png", "藏经阁（回旧 pano/library）"),
    ("h5mix-s05-sword-1920x1080.png", "20-sword.png", "剑冢（回旧 pano/sword）"),
    ("h5mix-s06-trib-question-1920x1080.png", "30-trib-question.png", "渡劫三问·第一问"),
    ("h5mix-s07-trib-after-1920x1080.png", "33-trib-after.png", "渡劫台·雷散"),
    ("h5mix-s08-ending-1920x1080.png", "34-ending.png", "结局/大限页（大限·雷）"),
]

MOBILE = [
    ("h5mix-m01-first-card-390x844.png", "07-first-card.png", "390 宽首卡"),
    ("h5mix-m02-gate-390x844.png", "15-gate.png", "390 宽山门场景"),
]

PK_SHOTS = [
    ("lingxu-screenshot-01-title-1920x1080.png", "01-title.png", "标题页（H2 定稿 A 马善政毛笔楷书）"),
    ("lingxu-screenshot-02-intro-pano-1920x1080.png", "05-pano.png", "进场 CG 山门全景"),
    ("lingxu-screenshot-03-first-card-1920x1080.png", "07-first-card.png", "首卡「出身·进门」"),
    ("lingxu-screenshot-04-map-1920x1080.png", "14-map.png", "舆图（回旧 sect-map-hi）"),
    ("lingxu-screenshot-05-gate-1920x1080.png", "15-gate.png", "山门（回旧 gate-v2）"),
    ("lingxu-screenshot-06-alchemy-1920x1080.png", "19-alchemy.png", "丹房（回旧 pano/alchemy）"),
    ("lingxu-screenshot-07-tribulation-1920x1080.png", "30-trib-question.png", "渡劫三问"),
    ("lingxu-screenshot-08-ending-1920x1080.png", "34-ending.png", "结局/大限页"),
]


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


def copy_shots():
    items = []
    for dst, src, alt in GALLERY:
        s = SHOTS / src
        d = STORE_IMG / dst
        shutil.copyfile(s, d)
        items.append({
            "file": f"img/{dst}", "alt": alt, "dimensions": "1920×1080",
            "bytes": d.stat().st_size, "sha256": sha256(d),
            "source": f"docs/review/r21/H5/shots/1920x1080/{src}",
            "source_commit": "00ead95（H5 收敛走查证据）；基线 1868dd9",
        })
    for dst, src, alt in MOBILE:
        s = SHOTS390 / src
        d = STORE_IMG / dst
        shutil.copyfile(s, d)
        items.append({
            "file": f"img/{dst}", "alt": alt, "dimensions": "390×844",
            "bytes": d.stat().st_size, "sha256": sha256(d),
            "source": f"docs/review/r21/H5/shots/390x844/{src}",
            "source_commit": "00ead95（H5 收敛走查证据）；基线 1868dd9",
        })
    return items


def build_keyart():
    src = Image.open(SHOTS / "01-title.png").convert("RGB")
    assert src.size == (1920, 1080)
    out_jpg = STORE_IMG / "keyart-title-16x9.jpg"
    out_webp = STORE_IMG / "keyart-title-16x9.webp"
    src.save(out_jpg, quality=92)
    src.save(out_webp, quality=92, method=6)
    # press-kit 16:9
    pk_jpg = PK / "keyart/lingxu-keyart-16x9-1920x1080.jpg"
    pk_webp = PK / "keyart/lingxu-keyart-16x9-1920x1080.webp"
    src.save(pk_jpg, quality=92)
    src.save(pk_webp, quality=92, method=6)
    # press-kit 1:1：保留完整 H2 标题页（模糊压暗底 + 16:9 画框），不重排标题
    W = H = 1080
    bg = fit_cover(src, W, H).filter(ImageFilter.GaussianBlur(28))
    bg = Image.eval(bg, lambda v: int(v * 0.34)).convert("RGBA")
    fg = src.resize((1080, 608), Image.LANCZOS)
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(sh)
    sd.rounded_rectangle([(40, 246), (1040, 854)], radius=10, fill=(0, 0, 0, 180))
    sh = sh.filter(ImageFilter.GaussianBlur(20))
    bg.alpha_composite(sh)
    bg.paste(fg, (0, 236))
    d = ImageDraw.Draw(bg)
    d.rectangle([(0, 236), (1079, 843)], outline=(232, 201, 138, 120), width=2)
    sq = bg.convert("RGB")
    pk_sq_jpg = PK / "keyart/lingxu-keyart-1x1-1080x1080.jpg"
    pk_sq_webp = PK / "keyart/lingxu-keyart-1x1-1080x1080.webp"
    sq.save(pk_sq_jpg, quality=92)
    sq.save(pk_sq_webp, quality=92, method=6)
    return {
        "keyart-16x9": {
            "source": "docs/review/r21/H5/shots/1920x1080/01-title.png",
            "note": "H5 真实构建标题页：H2 定稿 A（马善政毛笔楷书）+ keyart-title-16x9 背景；未重排",
            "dimensions": "1920×1080",
            "files": [
                {"path": "docs/store/img/keyart-title-16x9.jpg", "bytes": out_jpg.stat().st_size, "sha256": sha256(out_jpg)},
                {"path": "docs/store/img/keyart-title-16x9.webp", "bytes": out_webp.stat().st_size, "sha256": sha256(out_webp)},
            ],
        },
        "keyart-1x1": {
            "source": "由 16:9 H5 标题页实机派生（模糊压暗底 + 完整 16:9 画框，不裁掉标题）",
            "dimensions": "1080×1080",
            "files": [
                {"path": "press-kit/keyart/lingxu-keyart-1x1-1080x1080.jpg", "bytes": pk_sq_jpg.stat().st_size, "sha256": sha256(pk_sq_jpg)},
                {"path": "press-kit/keyart/lingxu-keyart-1x1-1080x1080.webp", "bytes": pk_sq_webp.stat().st_size, "sha256": sha256(pk_sq_webp)},
            ],
        },
    }


def build_capsules():
    src = Image.open(SHOTS / "01-title.png").convert("RGB")
    CAPSULE.mkdir(parents=True, exist_ok=True)
    out = []
    # 616×353 / 460×215：整幅标题页等比缩放入画框
    for name, w, h in [("capsule_main_616x353.png", 616, 353), ("capsule_header_460x215.png", 460, 215)]:
        im = fit_cover(src, w, h)
        p = CAPSULE / name
        im.save(p, optimize=True)
        out.append({"file": name, "dimensions": f"{w}×{h}", "bytes": p.stat().st_size, "sha256": sha256(p)})
    # 1920×620：从 H5 标题页取 y=90..710（保留标题 A + 山门主体）
    hero = src.crop((0, 90, 1920, 710))
    assert hero.size == (1920, 620)
    p = CAPSULE / "capsule_hero_1920x620.png"
    hero.save(p, optimize=True)
    out.append({"file": "capsule_hero_1920x620.png", "dimensions": "1920×620", "bytes": p.stat().st_size, "sha256": sha256(p)})
    manifest = {
        "task": "W8-B-MIX",
        "title": "Steam 胶囊图（新旧混排：H2 标题定稿 A + keyart-title-16x9）",
        "source": "docs/review/r21/H5/shots/1920x1080/01-title.png",
        "source_commit": "00ead95（H5 真实构建走查）；基线 1868dd9",
        "note": "616×353 / 460×215 为整幅标题页等比缩放；1920×620 取标题页 y=90..710 保留标题与山门。清权/授权状态沿用 L-02（标题背景 keyart-title 系列 BLOCKED 待闭环），不宣称已清权。",
        "items": out,
    }
    (CAPSULE / "capsule-manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return out


def build_press_shots():
    items = []
    for dst, src, alt in PK_SHOTS:
        s = SHOTS / src
        d = PK / "screenshots" / dst
        shutil.copyfile(s, d)
        items.append({
            "path": f"screenshots/{dst}", "alt": alt, "dimensions": "1920×1080",
            "bytes": d.stat().st_size, "sha256": sha256(d),
            "source": f"docs/review/r21/H5/shots/1920x1080/{src}",
        })
    return items


def build_landing_loop():
    """12.0s 静音首屏循环（1080p），画面全部取自 H5 真实构建。"""
    seq = [
        ("01-title.png", 2.0),
        ("03-intro-a.png", 1.5),
        ("05-pano.png", 1.5),
        ("15-gate.png", 1.5),
        ("17-library.png", 1.5),
        ("20-sword.png", 1.5),
        ("33-trib-after.png", 1.0),
        ("34-ending.png", 1.5),
    ]
    W, H = 1920, 1080
    total = sum(d for _, d in seq)
    nframes = int(round(total * FPS))
    imgs = [(Image.open(SHOTS / n).convert("RGB"), d) for n, d in seq]
    MEDIA.mkdir(parents=True, exist_ok=True)
    out = MEDIA / "landing-loop-1080p.mp4"
    cmd = [
        "ffmpeg", "-y", "-v", "error",
        "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
        "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "21", "-pix_fmt", "yuv420p",
        "-movflags", "+faststart", "-t", f"{total:.3f}", str(out),
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    bounds = []
    t = 0.0
    for im, d in imgs:
        bounds.append((t, t + d))
        t += d
    for fi in range(nframes):
        tnow = fi / FPS
        for (a, b), (im, d) in zip(bounds, imgs):
            if a <= tnow < b or (b == total and tnow >= a):
                p = (tnow - a) / d
                e = p * p * (3 - 2 * p)
                z = 1.0 + 0.045 * e
                base = fit_cover(im, int(W * 1.06), int(H * 1.06))
                cw, ch = base.width / z, base.height / z
                x0 = (base.width - cw) / 2
                y0 = (base.height - ch) / 2
                frame = base.crop((int(x0), int(y0), int(x0 + cw), int(y0 + ch))).resize((W, H), Image.LANCZOS)
                break
        # 首尾淡入淡出
        if tnow < 0.5:
            k = tnow / 0.5
            frame = Image.eval(frame, lambda v, k=k: int(v * k))
        if tnow > total - 0.5:
            k = max(0.0, (total - tnow) / 0.5)
            frame = Image.eval(frame, lambda v, k=k: int(v * k))
        proc.stdin.write(frame.tobytes())
    proc.stdin.close()
    rc = proc.wait()
    if rc != 0:
        raise RuntimeError("ffmpeg failed for landing loop")
    return {"file": "docs/store/media/landing-loop-1080p.mp4", "duration": total, "bytes": out.stat().st_size, "sha256": sha256(out), "source": [f"docs/review/r21/H5/shots/1920x1080/{n}" for n, _ in seq]}


def main():
    STORE_IMG.mkdir(parents=True, exist_ok=True)
    PK.mkdir(parents=True, exist_ok=True)
    # 清理旧 w7f2 截图（口径禁用）
    for old in sorted(STORE_IMG.glob("w7f2-*")):
        old.unlink()
        print("removed", old.name)
    items = copy_shots()
    keyart = build_keyart()
    caps = build_capsules()
    pk_shots = build_press_shots()
    loop = build_landing_loop()
    manifest = {
        "task": "W8-B-MIX",
        "title": "B2 商店页截图画廊（H5 真实构建，新旧混排）",
        "source_baseline": "origin/deliver/R21-H5@1868dd9fd592f0426326bf8a684eb56c15bf924e",
        "screenshot_evidence_commit": "00ead95e31b1b14849807432785a6a7fa1b86c37",
        "license_note": "实机画面；画面内场景为 H1 回旧图、标题为 H2 定稿 A；W7 新增 AI 素材仍按 L-02 BLOCKED 披露，不宣称已清权。",
        "items": items,
        "keyart": keyart,
        "capsules": caps,
        "landing_loop": loop,
        "press_kit_screenshots": pk_shots,
    }
    (STORE_IMG / "h5mix-manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("done store assets:", len(items), "gallery/mobile;", len(caps), "capsules")


if __name__ == "__main__":
    main()
