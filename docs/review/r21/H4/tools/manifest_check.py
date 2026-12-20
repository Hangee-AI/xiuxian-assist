#!/usr/bin/env python3
"""R-21 H4 · 发布清单产物核对（不推送、不跑 publish.sh 的网络步骤）

按 scripts/publish.sh 第 3 步的实际拷贝/剔除/回补口径，在临时目录复现 dist-share，
并核对：
- 总文件数 / 总大小（dist-share 全量；另附音频/视频子集）
- 包内 .ogg = 0、sfx-* = 0
- 旧 8 首 BGM、intro-a/b.mp4、intro-a/b-full.mp3、intro-amb.mp3、chest_open.mp3 齐全
"""
import json
import re
import shutil
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[5]
OUT = ROOT / "docs" / "review" / "r21" / "H4"


def parse_var(src, name):
    m = re.search(rf'^{name}="([^"]*)"', src, re.M)
    return m.group(1).split() if m else []


def copy_file(src, dst, log):
    if not src.is_file():
        return
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)
    log.append(str(dst))


def main():
    publish = (ROOT / "scripts" / "publish.sh").read_text(encoding="utf-8")
    forbidden = parse_var(publish, "R21_FORBIDDEN_AUDIO")
    required = parse_var(publish, "R21_REQUIRED_AUDIO")
    font_files = parse_var(publish, "R21_FONT_FILES")
    if not forbidden or not required or not font_files:
        raise SystemExit("R21_FORBIDDEN_AUDIO / R21_REQUIRED_AUDIO / R21_FONT_FILES not found in publish.sh")

    dist = ROOT / "dist"
    tmp = Path(tempfile.mkdtemp(prefix="r21-h4-share-"))
    try:
        # 1) 页面 + 字体 + 许可
        for f in ["scenes.html", "scenes.js", "panorama.html", "pano.js", "scenes-mobile-fix.css", "sw.js", "pfx-lite.js"]:
            copy_file(dist / f, tmp / f, [])
        # 2) 只补缺失：public/assets 白名单目录
        for d in ["beasts", "npc", "pano", "scenes", "cg", "art", "video", "voice", "hero", "endings"]:
            src_dir = ROOT / "public" / "assets" / d
            if not src_dir.is_dir():
                continue
            for p in src_dir.rglob("*"):
                if not p.is_file():
                    continue
                rel = f"assets/{d}/{p.relative_to(src_dir).as_posix()}"
                if p.name.endswith("-v3.png") or p.name.startswith("keyart-v3-") and p.name.endswith(".png"):
                    continue
                if d == "scenes" and p.suffix.lower() == ".png":
                    continue
                if rel in forbidden or re.match(r"^assets/voice/sfx/sfx-.*\.ogg$", rel):
                    continue
                if rel == "assets/music/tiyuan-01.mp3":
                    continue
                dst = tmp / rel
                if not dst.exists():
                    copy_file(p, dst, [])
        # 3) W7-K1：用 dist 瘦身后的资源覆盖 scenes/cg/npc/endings/textures/voice
        for d in ["scenes", "cg", "npc", "endings", "textures", "voice"]:
            src_dir = dist / "assets" / d
            if not src_dir.is_dir():
                continue
            dst_dir = tmp / "assets" / d
            if dst_dir.exists():
                shutil.rmtree(dst_dir)
            shutil.copytree(src_dir, dst_dir)
        # 4) 清 scenes 源图 PNG + 清 W7 下线音频
        scenes_dir = tmp / "assets" / "scenes"
        if scenes_dir.is_dir():
            for p in scenes_dir.glob("*.png"):
                p.unlink()
        for rel in forbidden:
            p = tmp / rel
            if p.exists():
                p.unlink()
        sfx_dir = tmp / "assets" / "voice" / "sfx"
        if sfx_dir.is_dir():
            for p in sfx_dir.glob("sfx-*.ogg"):
                p.unlink()
        # 5) 回补 required（旧 8 首 + intro + intro-a/b.mp4）
        for rel in required:
            copy_file(ROOT / "public" / rel, tmp / rel, [])
        # 6) 字体同步（R21_FONT_FILES：4 woff2 + 4 LICENSE）
        for f in font_files:
            copy_file(ROOT / "public" / "assets" / "fonts" / f, tmp / "assets" / "fonts" / f, [])

        all_files = sorted(p for p in tmp.rglob("*") if p.is_file())
        rels = [p.relative_to(tmp).as_posix() for p in all_files]
        oggs = [r for r in rels if r.lower().endswith(".ogg")]
        sfx = [r for r in rels if re.search(r"(^|/)sfx-[^/]+$", r)]
        missing_req = [r for r in required if r not in rels]
        audio_video = [p for p in all_files if "/assets/voice/" in str(p) or "/assets/video/" in str(p)]
        font_paths = [p for p in all_files if "/assets/fonts/" in str(p)]
        font_missing = [f for f in font_files if f"assets/fonts/{f}" not in rels]
        result = {
            "task": "R-21 H4",
            "mode": "publish.sh step-3 manifest dry-run (dist-share simulation; no push)",
            "dist_present": (dist / "index.html").is_file(),
            "file_count": len(all_files),
            "total_bytes": sum(p.stat().st_size for p in all_files),
            "total_mb": round(sum(p.stat().st_size for p in all_files) / 1048576, 3),
            "audio_video_file_count": len(audio_video),
            "audio_video_bytes": sum(p.stat().st_size for p in audio_video),
            "audio_video_mb": round(sum(p.stat().st_size for p in audio_video) / 1048576, 3),
            "ogg_count": len(oggs),
            "ogg_files": oggs,
            "sfx_star_count": len(sfx),
            "sfx_star_files": sfx,
            "required_count": len(required),
            "required_missing": missing_req,
            "bgm_mp3": sorted(r for r in rels if r.startswith("assets/voice/bgm/")),
            "intro_files": sorted(r for r in rels if "intro-" in r),
            "font_file_count": len(font_paths),
            "font_bytes": sum(p.stat().st_size for p in font_paths),
            "font_files": sorted(p.name for p in font_paths),
            "font_missing": font_missing,
            "ok": len(oggs) == 0 and len(sfx) == 0 and not missing_req
                  and len(font_paths) == len(font_files) and not font_missing,
        }
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "manifest-check.json").write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    lines = [
        "R-21 H4 publish.sh step-3 manifest dry-run",
        f"dist_present={result['dist_present']}",
        f"files={result['file_count']} bytes={result['total_bytes']} ({result['total_mb']} MB)",
        f"audio_video_files={result['audio_video_file_count']} bytes={result['audio_video_bytes']} ({result['audio_video_mb']} MB)",
        f"ogg_count={result['ogg_count']} sfx_star_count={result['sfx_star_count']}",
        f"required_missing={result['required_missing']}",
        f"bgm_mp3={result['bgm_mp3']}",
        f"intro_files={result['intro_files']}",
        f"font_file_count={result['font_file_count']} font_bytes={result['font_bytes']} font_files={result['font_files']}",
        f"font_missing={result['font_missing']}",
        f"ok={result['ok']}",
    ]
    (OUT / "manifest-check.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("\n".join(lines))
    raise SystemExit(0 if result["ok"] else 1)


if __name__ == "__main__":
    main()
