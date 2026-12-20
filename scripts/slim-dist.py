#!/usr/bin/env python3
"""W7-K1 · dist 资源瘦身（WebP 去重 + BGM 重压 + 运行时未引用派生剪枝）。

原则：不删内容、不降分辨率、不降画质到可感知。
  - W7-B1 / W7-B2 双份格式只留 WebP（现代浏览器 / Electron 33 / Chrome 均支持；不支持时
    页面已有墨迹/渐变占位兜底）；
  - 场景 / 结局 / h04r 立绘 JPG → 同分辨率 WebP（高质量 q84）；W7-B3 立绘 PNG8 →
   无损 WebP（像素一致）；
  - BGM Ogg Vorbis q6 ≈127kbps → 同编码 q3（保留时长与循环点，AB 证据见 docs/review/w7/K1）；
  - 运行时实际不加载的派生（icons/w7 404 文件、h04r 位图图标、3DGS 调试页、遗留在
    dist 的 petal-2d.js、未引用 stone/wood 贴图）从 dist 剪掉，源文件仍留在 public/。

用法：python3 scripts/slim-dist.py [--root <repo>] [--quality 84] [--audio-quality 3] [--report <json>]
"""
import argparse
import json
import os
import shutil
import subprocess
import tempfile
from pathlib import Path

from PIL import Image

Image.MAX_IMAGE_PIXELS = None

SCRIPT_DIR = Path(__file__).resolve().parent
DEFAULT_ROOT = SCRIPT_DIR.parent

# 只保留 JPG 的例外（首页 release-check 口径：keyart-v3-a 仍引 JPG）
KEEP_JPG = {
    "assets/scenes/keyart-v3-a.jpg",
    "assets/scenes/resp/keyart-v3-a-960.jpg",
    "assets/scenes/resp/keyart-v3-a-1600.jpg",
}

# R-21 H5 收敛：这 4 张旧图仍是 SCENES[*].img / 尾景 / 面板头图的 primary 路径；
# slim-dist 转 WebP 后若删掉原 JPG，dist 首次进场景会先 404 再走 oldImg 兜底。
# 保留原 JPG（同时产出 WebP 供 oldImg 兜底），把主图 404 清到 0。
KEEP_ORIG_SCENE_JPG = {
    "gate-v2.jpg",
    "plaza.jpg",
    "sect-map-hi.jpg",
    "tribulation.jpg",
}

# 3DGS 调参/画质对比页：非默认可玩入口，可按需用 npm run build:viewer 再产出
DEBUG_3DGS = [
    "walk.js", "walk.html",
    "viewer.js", "viewer.html",
    "model.js", "model.html",
    "transcoder-worker.js", "splat-worker.js", "splat-sort-worker.js",
]


def webp_from(src: Path, dst: Path, quality: int, lossless: bool = False):
    im = Image.open(src)
    has_alpha = im.mode in ("RGBA", "LA", "P") or "transparency" in im.info
    if has_alpha:
        im = im.convert("RGBA")
        if lossless:
            im.save(dst, format="WEBP", lossless=True, method=6, quality=100, exact=True)
        else:
            im.save(dst, format="WEBP", quality=quality, method=6, alpha_quality=100)
    else:
        im = im.convert("RGB")
        if lossless:
            im.save(dst, format="WEBP", lossless=True, method=6, quality=100)
        else:
            im.save(dst, format="WEBP", quality=quality, method=6)
    return dst.stat().st_size


def rel_files(base: Path, patterns):
    out = []
    for pat in patterns:
        out.extend(sorted(base.glob(pat)))
    return [p for p in out if p.is_file()]


def probe_duration(path: Path):
    exe = shutil.which("ffprobe")
    if not exe:
        return None
    r = subprocess.run(
        [exe, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
        capture_output=True, text=True,
    )
    if r.returncode != 0:
        return None
    try:
        return float(r.stdout.strip())
    except ValueError:
        return None


def encode_ogg(src: Path, dst: Path, quality: int, ffmpeg: str):
    tmp = dst.with_name(dst.stem + ".slim.tmp.ogg")
    r = subprocess.run(
        [ffmpeg, "-y", "-v", "error", "-i", str(src), "-map_metadata", "0",
         "-c:a", "libvorbis", "-q:a", str(quality), str(tmp)],
        capture_output=True, text=True,
    )
    if r.returncode != 0 or not tmp.exists():
        tmp.unlink(missing_ok=True)
        raise RuntimeError(f"ffmpeg 失败：{src.name} {r.stderr[:200]}")
    d1, d2 = probe_duration(src), probe_duration(tmp)
    if d1 is not None and d2 is not None and abs(d1 - d2) > 0.05:
        tmp.unlink(missing_ok=True)
        raise RuntimeError(f"时长不一致：{src.name} {d1} -> {d2}")
    dst.parent.mkdir(parents=True, exist_ok=True)
    os.replace(tmp, dst)
    return dst.stat().st_size


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default=str(DEFAULT_ROOT))
    ap.add_argument("--quality", type=int, default=84)
    ap.add_argument("--audio-quality", type=int, default=3)
    ap.add_argument("--report", default="")
    args = ap.parse_args()

    root = Path(args.root).resolve()
    dist = root / "dist"
    pub = root / "public"
    if not dist.is_dir():
        raise SystemExit(f"dist 不存在：{dist}")

    groups = []

    def add_group(gid, kind, before, after, files, note=""):
        groups.append({
            "id": gid, "kind": kind, "files": files,
            "beforeBytes": before, "afterBytes": after,
            "savedBytes": before - after, "note": note,
        })
        print(f"  {gid:24} {files:4d}  {before/1048576:7.2f} -> {after/1048576:7.2f} MiB"
              f"  (-{(before-after)/1048576:6.2f})")

    print("W7-K1 slim-dist：")
    print(f"  dist = {dist}")

    # 1) 双份格式只留 WebP：CG / W7-B1
    for gid, sub, label in [("cg_dedupe", "assets/cg", "W7-B2 CG 只留 WebP"),
                            ("art_w7_dedupe", "assets/art/w7", "W7-B1 主视觉只留 WebP")]:
        d = dist / sub
        removed = 0
        before = 0
        if d.is_dir():
            for jpg in sorted(d.glob("*.jpg")):
                webp = jpg.with_suffix(".webp")
                if not webp.exists():
                    raise RuntimeError(f"缺少配套 WebP，拒绝删 {jpg}")
                before += jpg.stat().st_size
                jpg.unlink()
                removed += 1
        add_group(gid, "dedupe", before, 0, removed, label)

    # 2) 图标：运行时只走 icons-w7.js 内联 SVG，public 派生文件仍留在源目录
    icons_dir = dist / "assets/icons"
    before = sum(p.stat().st_size for p in icons_dir.rglob("*") if p.is_file()) if icons_dir.is_dir() else 0
    cnt = sum(1 for p in icons_dir.rglob("*") if p.is_file()) if icons_dir.is_dir() else 0
    if icons_dir.is_dir():
        shutil.rmtree(icons_dir)
    add_group("icons_runtime", "prune", before, 0, cnt, "B4 404 派生不进 dist（运行时内联 SVG）")

    # 3) 其余运行时未引用的派生
    prune_files = []
    h04r_icons = rel_files(dist / "assets/npc/h04r", ["h04r-icon-*.png"])
    prune_files.extend(h04r_icons)
    for name in ["assets/textures/stone.jpg", "assets/textures/wood.jpg", "petal-2d.js"]:
        p = dist / name
        if p.exists():
            prune_files.append(p)
    for name in DEBUG_3DGS:
        p = dist / name
        if p.exists():
            prune_files.append(p)
    for extra in ["assets/cg/PROMPTS.txt"]:
        p = dist / extra
        if p.exists():
            prune_files.append(p)
    before = sum(p.stat().st_size for p in prune_files)
    for p in prune_files:
        p.unlink(missing_ok=True)
    add_group("unused_derivatives", "prune", before, 0, len(prune_files),
              "h04r 位图图标 / stone,wood / 3DGS 调试页 / petal-2d.js / prompts")

    # 4) JPG / PNG → WebP（同分辨率，从 public 源文件重编码，保证重复构建幂等）
    def convert_group(gid, dist_rel_dir, src_rel_dir, patterns, ext_in, ext_out,
                      quality, lossless, skip_names, note, keep_orig=()):
        ddir = dist / dist_rel_dir
        sdir = pub / src_rel_dir
        files = 0
        before = 0
        after = 0
        ddir.mkdir(parents=True, exist_ok=True)
        for pat in patterns:
            for src in sorted(sdir.glob(pat)):
                if not src.is_file():
                    continue
                rel = src.relative_to(sdir)
                if rel.as_posix() in skip_names or src.name in skip_names:
                    continue
                dst = ddir / rel.with_suffix(ext_out)
                dst.parent.mkdir(parents=True, exist_ok=True)
                size = webp_from(src, dst, quality, lossless=lossless)
                before += src.stat().st_size
                after += size
                files += 1
                old = dist / dist_rel_dir / rel
                if old != dst and old.exists() and src.name not in keep_orig:
                    old.unlink()
        add_group(gid, "webp", before, after, files, note)

    q = args.quality
    convert_group("scenes_root_webp", "assets/scenes", "assets/scenes", ["*.jpg"], ".jpg", ".webp",
                  q, False, {"keyart-v3-a.jpg"}, "场景 1920 原图 → WebP", keep_orig=KEEP_ORIG_SCENE_JPG)
    convert_group("scenes_resp_webp", "assets/scenes/resp", "assets/scenes/resp", ["*.jpg"], ".jpg", ".webp",
                  q, False, {"keyart-v3-a-960.jpg", "keyart-v3-a-1600.jpg"}, "场景响应式派生 → WebP")
    convert_group("endings_webp", "assets/endings", "assets/endings", ["*.jpg"], ".jpg", ".webp",
                  q, False, set(), "四族结局 CG（横/竖 8 张）→ WebP")
    convert_group("h04r_webp", "assets/npc/h04r", "assets/npc/h04r", ["*.jpg"], ".jpg", ".webp",
                  q, False, set(), "H-04R 立绘 1024/256/40 → WebP")
    # 注意：上面 skip_names 用文件名；keyart-v3-a.jpg 在 root 目录正确跳过。
    convert_group("npc_w7_webp", "assets/npc/w7", "assets/npc/w7", ["*.png"], ".png", ".webp",
                  100, True, set(), "W7-B3 16 张 PNG8 立绘 → 无损 WebP（像素一致）")

    # 4.5) 清理 vite 历史 hash 产物（只清明确命名且全 dist 文本无引用的）
    import re
    hay = []
    for dp, _dn, fns in os.walk(dist):
        for fn in fns:
            if fn.endswith((".html", ".js", ".css", ".json", ".webmanifest")):
                try:
                    hay.append((Path(dp) / fn).read_text("utf-8", errors="ignore"))
                except OSError:
                    pass
    hay = "\n".join(hay)
    stale = []
    assets_dir = dist / "assets"
    hash_re = re.compile(r"^(?:index|share-card|share-card-model)-[A-Za-z0-9_-]+\.(?:js|css)$")
    for p in sorted(assets_dir.glob("*")) if assets_dir.is_dir() else []:
        if not p.is_file():
            continue
        if not (hash_re.match(p.name) or re.match(r"^gate-lite-[A-Za-z0-9_-]+\.webp$", p.name)):
            continue
        if p.name not in hay:
            stale.append(p)
    before = sum(p.stat().st_size for p in stale)
    for p in stale:
        p.unlink(missing_ok=True)
    add_group("stale_hash_assets", "prune", before, 0, len(stale), "历史 hash 产物（无引用）")

    # 5) BGM 按现有编码重压（Ogg Vorbis q3）
    ffmpeg = shutil.which("ffmpeg")
    before = after = files = 0
    if ffmpeg:
        sdir = pub / "assets/voice/bgm"
        for src in sorted(sdir.glob("*.ogg")):
            dst = dist / "assets/voice/bgm" / src.name
            size = encode_ogg(src, dst, args.audio_quality, ffmpeg)
            before += src.stat().st_size
            after += size
            files += 1
    else:
        print("  ! 未找到 ffmpeg，跳过 BGM 重压")
    add_group("bgm_reencode", "audio", before, after, files, f"Ogg Vorbis q{args.audio_quality}")

    total_before = sum(g["beforeBytes"] for g in groups)
    total_after = sum(g["afterBytes"] for g in groups)
    report = {
        "generatedAt": "2026-12-19",
        "quality": q,
        "audioQuality": args.audio_quality,
        "groups": groups,
        "totalBeforeBytes": total_before,
        "totalAfterBytes": total_after,
        "totalSavedBytes": total_before - total_after,
    }
    if args.report:
        rp = Path(args.report)
        if not rp.is_absolute():
            rp = root / rp
        rp.parent.mkdir(parents=True, exist_ok=True)
        rp.write_text(json.dumps(report, ensure_ascii=False, indent=2), "utf-8")
    print(f"  合计 -{(total_before-total_after)/1048576:.2f} MiB"
          f"（{total_before/1048576:.2f} -> {total_after/1048576:.2f} MiB）")


if __name__ == "__main__":
    main()
