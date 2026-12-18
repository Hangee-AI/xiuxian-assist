#!/usr/bin/env python3
"""发布目录瘦身：同格式重编码，文件名与路径都不变，无需改任何引用。

    python scripts/slim-release.py                # 处理 dist-share/assets
    python scripts/slim-release.py --dry-run      # 只报预估体积，不落盘
    python scripts/slim-release.py --force        # 忽略清单，全部重做
    python scripts/slim-release.py --dir <path>   # 指定别的资源目录

PNG 转 256 色调色板（保留 alpha + 抖动），JPG 转渐进式 q80，MP3 重编码 96k。
处理过的文件记在 scripts/slim-manifest.json，重复运行不会二次损伤画质。
"""
import argparse
import json
import os
import shutil
import subprocess
from pathlib import Path

from PIL import Image

Image.MAX_IMAGE_PIXELS = None

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = ROOT / "scripts" / "slim-manifest.json"
PNG_MIN = 60_000
JPG_MIN = 60_000
MP3_MIN = 200_000
SAVE_RATIO = 0.95


def human(n):
    return f"{n / 1048576:.2f} MB" if n >= 1048576 else f"{n / 1024:.0f} KB"


def ffmpeg_path():
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        return shutil.which("ffmpeg")


def swap(path, tmp, before, dry, kind, stats):
    after = tmp.stat().st_size
    if after >= before * SAVE_RATIO:
        tmp.unlink(missing_ok=True)
        stats["skip"] += 1
        return None
    saved = before - after
    stats["before"] += before
    stats["after"] += after
    stats["count"] += 1
    if not dry:
        os.replace(tmp, path)
    else:
        tmp.unlink(missing_ok=True)
    print(f"  {kind:4} {path.name[:42]:42} {human(before):>9} -> {human(after):>9}  -{saved / before * 100:4.0f}%")
    return after


def slim_png(path, before, dry, stats):
    tmp = path.with_name(path.stem + ".slim.tmp")
    with Image.open(path) as src:
        if src.mode == "P":
            stats["skip"] += 1
            return None
        im = src.convert("RGBA")
    q = im.quantize(colors=256, method=Image.Quantize.FASTOCTREE,
                    dither=Image.Dither.FLOYDSTEINBERG)
    q.save(tmp, format="PNG", optimize=True, compress_level=9)
    return swap(path, tmp, before, dry, "png", stats)


def slim_jpg(path, before, dry, stats):
    tmp = path.with_name(path.stem + ".slim.tmp")
    with Image.open(path) as src:
        im = src.convert("RGB")
        icc = src.info.get("icc_profile")
        exif = src.info.get("exif")
    kw = {"format": "JPEG", "quality": 80, "optimize": True,
          "progressive": True, "subsampling": 2}
    if icc:
        kw["icc_profile"] = icc
    if exif:
        kw["exif"] = exif
    im.save(tmp, **kw)
    return swap(path, tmp, before, dry, "jpg", stats)


def slim_mp3(path, before, dry, stats, exe):
    tmp = path.with_name(path.stem + ".slim.mp3")
    r = subprocess.run(
        [exe, "-y", "-v", "error", "-i", str(path), "-codec:a", "libmp3lame",
         "-b:a", "96k", "-map_metadata", "0", str(tmp)],
        capture_output=True, text=True,
    )
    if r.returncode != 0 or not tmp.exists():
        tmp.unlink(missing_ok=True)
        print(f"  mp3  ffmpeg 失败：{path.name} {r.stderr[:120]}")
        stats["skip"] += 1
        return None
    return swap(path, tmp, before, dry, "mp3", stats)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dir", default="dist-share/assets")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--no-audio", action="store_true")
    args = ap.parse_args()

    base = (ROOT / args.dir).resolve()
    if not base.is_dir():
        raise SystemExit(f"目录不存在：{base}")

    done = json.loads(MANIFEST.read_text("utf-8")) if MANIFEST.exists() else {}
    changed = dict(done)
    files = sorted(p for p in base.rglob("*") if p.is_file()
                   and p.suffix.lower() in {".png", ".jpg", ".jpeg", ".mp3"}
                   and not p.name.startswith("_slim"))

    stats = {"before": 0, "after": 0, "count": 0, "skip": 0}
    before_all = sum(p.stat().st_size for p in base.rglob("*") if p.is_file())
    exe = None if args.no_audio else ffmpeg_path()
    if not exe and any(p.suffix.lower() == ".mp3" for p in files):
        print("  找不到 ffmpeg，跳过 MP3（可 pip install imageio-ffmpeg）")

    print(f"目录：{base}")
    print(f"待检查 {len(files)} 个文件{'（dry-run）' if args.dry_run else ''}\n")
    for p in files:
        key = p.relative_to(ROOT).as_posix()
        size = p.stat().st_size
        # H-03W：keyart 源图与发布目录必须逐字节一致（release-check 校验），不参与瘦身重编码
        if p.name.startswith("keyart-"):
            stats["skip"] += 1
            continue
        if not args.force and done.get(key, {}).get("out") == size:
            stats["skip"] += 1
            continue
        ext = p.suffix.lower()
        if ext == ".png" and size >= PNG_MIN:
            out = slim_png(p, size, args.dry_run, stats)
        elif ext in {".jpg", ".jpeg"} and size >= JPG_MIN:
            out = slim_jpg(p, size, args.dry_run, stats)
        elif ext == ".mp3" and exe and size >= MP3_MIN:
            out = slim_mp3(p, size, args.dry_run, stats, exe)
        else:
            stats["skip"] += 1
            continue
        if out and not args.dry_run:
            changed[key] = {"out": out}

    if not args.dry_run:
        MANIFEST.write_text(json.dumps(changed, ensure_ascii=False, indent=2), "utf-8")

    print(f"\n处理 {stats['count']} 个，跳过 {stats['skip']} 个")
    print(f"这些文件：{human(stats['before'])} -> {human(stats['after'])}"
          f"（省 {human(stats['before'] - stats['after'])}）")
    if args.dry_run:
        print(f"预计目录：{human(before_all)} -> {human(before_all - stats['before'] + stats['after'])}")
    else:
        after_all = sum(p.stat().st_size for p in base.rglob("*") if p.is_file())
        print(f"目录总体：{human(before_all)} -> {human(after_all)}")


if __name__ == "__main__":
    main()
