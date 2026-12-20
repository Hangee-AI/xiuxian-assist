#!/usr/bin/env python3
"""R23-A3 / R23-A4 自检：成片检测（blackdetect / ebur128 / 解码）、镜头表来源、Steam 素材尺寸与合规。"""
from __future__ import annotations

import hashlib
import json
import re
import subprocess
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
TRAILER = ROOT / "docs/store/trailer"
STEAM = ROOT / "docs/store/steam"
EV_A3 = ROOT / "docs/review/r23/A3"
EV_A4 = ROOT / "docs/review/r23/A4"


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def run(cmd: list[str]) -> subprocess.CompletedProcess:
    return subprocess.run(cmd, capture_output=True, text=True)


def probe(path: Path) -> dict:
    r = run([
        "ffprobe", "-v", "error", "-show_entries",
        "format=duration,size,bit_rate:stream=index,codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels,pix_fmt,profile",
        "-of", "json", str(path)
    ])
    if r.returncode != 0:
        raise RuntimeError(r.stderr)
    return json.loads(r.stdout)


def check_trailer_one(path: Path, tag: str, expect_w: int, expect_h: int, expect_dur: float) -> dict:
    info = probe(path)
    v = next(s for s in info["streams"] if s["codec_type"] == "video")
    a = next(s for s in info["streams"] if s["codec_type"] == "audio")
    dur = float(info["format"]["duration"])
    res = {
        "file": str(path.relative_to(ROOT)),
        "bytes": path.stat().st_size,
        "sha256": sha256(path),
        "width": v["width"], "height": v["height"],
        "fps": v["r_frame_rate"], "vcodec": v["codec_name"], "pix_fmt": v.get("pix_fmt"),
        "acodec": a["codec_name"], "sample_rate": a.get("sample_rate"), "channels": a.get("channels"),
        "duration": round(dur, 3),
    }
    assert v["width"] == expect_w and v["height"] == expect_h, (v["width"], v["height"])
    assert abs(dur - expect_dur) < 0.05, dur
    assert v["codec_name"] == "h264" and a["codec_name"] == "aac"
    assert v["r_frame_rate"] == "30/1"

    # blackdetect
    r = run(["ffmpeg", "-v", "info", "-i", str(path), "-vf", "blackdetect=d=0.1:pix_th=0.10", "-an", "-f", "null", "-"])
    (EV_A3 / f"blackdetect-{tag}.log").write_text(r.stderr, encoding="utf-8")
    blacks = re.findall(r"black_start:([0-9.]+)", r.stderr)
    res["blackdetect"] = {"result": "NO_BLACK" if not blacks else "BLACK_FOUND", "black_starts": blacks}

    # ebur128
    r2 = run(["ffmpeg", "-v", "info", "-i", str(path), "-filter_complex", "ebur128=peak=true", "-f", "null", "-"])
    (EV_A3 / f"ebur128-{tag}.log").write_text(r2.stderr, encoding="utf-8")
    i_matches = re.findall(r"Integrated loudness:\s*\n\s*I:\s*(-?[0-9.]+) LUFS", r2.stderr)
    lra_matches = re.findall(r"Loudness range:\s*\n\s*LRA:\s*(-?[0-9.]+) LU", r2.stderr)
    tp_matches = re.findall(r"True peak:\s*\n\s*Peak:\s*(-?[0-9.]+) dBFS", r2.stderr)
    if not (i_matches and lra_matches and tp_matches):
        raise RuntimeError(f"ebur128 parse failed for {path}: {r2.stderr[-1000:]}")
    res["ebur128"] = {
        "integrated_lufs": float(i_matches[-1]),
        "lra_lu": float(lra_matches[-1]),
        "true_peak_dbfs": float(tp_matches[-1]),
    }

    # decode
    r3 = run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "null", "-"])
    decode_ok = r3.returncode == 0 and r3.stderr.strip() == ""
    (EV_A3 / f"decode-{tag}.log").write_text(
        (r3.stderr.strip() or "(no output)") + f"\nEXIT={r3.returncode}\n" + ("DECODE_OK\n" if decode_ok else "DECODE_FAIL\n"),
        encoding="utf-8")
    res["decode"] = "DECODE_OK" if decode_ok else "DECODE_FAIL"
    assert decode_ok, r3.stderr
    assert res["blackdetect"]["result"] == "NO_BLACK"
    return res


def check_shotlist(md_path: Path, csv_path: Path, tag: str) -> dict:
    import csv
    with csv_path.open(encoding="utf-8-sig") as f:
        rows = list(csv.DictReader(f))
    assert rows, f"empty {csv_path}"
    missing = []
    forbidden_hits = []
    for r in rows:
        sf = r["source_file"]
        if not (ROOT / sf).exists():
            missing.append(sf)
        low = sf.lower()
        for bad in ["w7f2", "-v3", "yujian", "p20"]:
            if bad in low:
                forbidden_hits.append((r["shot"], sf, bad))
        assert r["source_timecode"].strip(), r
        for badnum in ["687", "322,508", "0.4.0", "rc.2"]:
            if badnum in r["subtitle"]:
                forbidden_hits.append((r["shot"], r["subtitle"], badnum))
    assert not missing, missing
    assert not forbidden_hits, forbidden_hits
    md = md_path.read_text(encoding="utf-8")
    return {
        "file": str(csv_path.relative_to(ROOT)),
        "rows": len(rows),
        "all_source_files_exist": True,
        "all_rows_have_source_timecode": True,
        "forbidden_hits": [],
        "md_bytes": md_path.stat().st_size,
        "csv_bytes": csv_path.stat().st_size,
    }


def extract_ai_disclosure_from_legal() -> list[str]:
    r = run(["node", "--input-type=module", "-e",
             "import {LEGAL_CONFIG} from './src/legal-config.js'; console.log(JSON.stringify(LEGAL_CONFIG.thirdParty.aiDisclosure));"])
    if r.returncode != 0:
        raise RuntimeError(r.stderr)
    return json.loads(r.stdout)


def parse_ai_disclosure_md() -> list[str]:
    txt = (STEAM / "AI-DISCLOSURE.md").read_text(encoding="utf-8")
    m = re.search(r"## 中文（商店页填写口径）\n\n(.*?)\n\n## 与", txt, re.S)
    if not m:
        raise RuntimeError("AI-DISCLOSURE.md section not found")
    return [ln.strip() for ln in m.group(1).strip().splitlines() if ln.strip()]


def check_steam() -> dict:
    manifest = json.loads((STEAM / "manifest.json").read_text(encoding="utf-8"))
    items = manifest["items"]
    expected_dims = {
        "capsules/header_920x430.png": (920, 430),
        "capsules/small_462x174.png": (462, 174),
        "capsules/main_1232x706.png": (1232, 706),
        "capsules/vertical_748x896.png": (748, 896),
        "capsules/library_capsule_600x900.png": (600, 900),
        "capsules/library_hero_3840x1240.png": (3840, 1240),
        "capsules/event_cover_800x450.png": (800, 450),
        "capsules/event_hero_1920x622.png": (1920, 622),
        "logo/library_logo_1280x720.png": (1280, 720),
    }
    by_file = {it["file"]: it for it in items}
    for f, dims in expected_dims.items():
        assert f in by_file, f"missing {f}"
        it = by_file[f]
        p = STEAM / f
        assert p.exists(), p
        im = Image.open(p)
        assert im.size == dims, (f, im.size, dims)
        assert p.stat().st_size == it["bytes"], f
        assert sha256(p) == it["sha256"], f
        if f.endswith("library_logo_1280x720.png"):
            assert im.mode == "RGBA", im.mode
            assert im.getchannel("A").getextrema()[0] == 0, "logo should have transparent background"
        else:
            assert im.format == "PNG", im.format
        tm = it.get("text_margin")
        if tm:
            for side in ["left_pct", "right_pct", "top_pct", "bottom_pct"]:
                assert tm[side] >= 5.0, (f, side, tm[side])
    shots = [it for it in items if it["file"].startswith("screenshots/")]
    assert len(shots) == 8, len(shots)
    for it in shots:
        p = STEAM / it["file"]
        im = Image.open(p)
        assert im.size == (1920, 1080), (it["file"], im.size)
        assert im.format == "PNG"
        assert p.stat().st_size == it["bytes"]
        assert sha256(p) == it["sha256"]
        assert it["edge_black_ratio"] < 0.5, (it["file"], it["edge_black_ratio"])
        assert (ROOT / it["source_local"]).exists(), it["source_local"]

    legal = extract_ai_disclosure_from_legal()
    md_lines = parse_ai_disclosure_md()
    exact = legal == md_lines
    assert exact, {"legal": legal, "md": md_lines}
    copy = (STEAM / "copy/store-page-zh.md").read_text(encoding="utf-8")
    copy_has_all = all(line in copy for line in legal)
    assert copy_has_all, "copy missing some AI disclosure lines"

    # 占位与旧数字 / 禁用词扫描
    assert "待用户定" in copy
    for field in ["价格", "发售日期", "运营主体", "发行 / 出版主体", "联系方式"]:
        assert field in copy, field
    bad_patterns = [r"¥\s?\d", r"\$\s?\d", r"687", r"322,508", r"w7f2", r"w7f2-"]
    hits = []
    for pat in bad_patterns:
        for m in re.finditer(pat, copy):
            hits.append((pat, m.group(0)))
    assert not hits, hits
    # 发售日 / 价格 / 主体所在行必须是「待用户定」，不得出现具体日期或数字价格
    for line in copy.splitlines():
        if any(k in line for k in ["发售日期", "发售日", "价格", "运营主体", "发行 / 出版主体"]):
            if line.strip().startswith("|") or "待用户定" in line:
                continue
            raise AssertionError(f"placeholder line missing 待用户定: {line}")
    # R-19-01 数字必须出现
    for token in ["755", "38.6", "129", "77–80", "95–98", "280", "11.43", "22.5"]:
        assert token in copy, token

    return {
        "assets_checked": len(items),
        "expected_specs": {k: list(v) for k, v in expected_dims.items()},
        "screenshots": len(shots),
        "all_dimensions_exact": True,
        "all_hashes_match_manifest": True,
        "all_text_margins_ge_5pct": True,
        "logo_transparent": True,
        "no_letterbox": True,
        "ai_disclosure": {
            "legal_config_lines": len(legal),
            "md_lines": len(md_lines),
            "exact_match": exact,
            "copy_contains_all_lines": copy_has_all,
        },
        "placeholders": manifest["placeholders"],
        "copy_forbidden_hits": [],
    }


def main():
    EV_A3.mkdir(parents=True, exist_ok=True)
    EV_A4.mkdir(parents=True, exist_ok=True)
    out_a3 = {"task": "R23-A3", "trailers": [], "shotlists": []}
    for fname, tag, w, h, dur in [
        ("lingxu-1.0-trailer-16x9-1080p.mp4", "16x9", 1920, 1080, 60.0),
        ("lingxu-1.0-trailer-9x16-30s.mp4", "9x16", 1080, 1920, 30.0),
    ]:
        out_a3["trailers"].append(check_trailer_one(TRAILER / fname, tag, w, h, dur))
    for md, csv, tag in [
        ("SHOTLIST-16x9.md", "SHOTLIST-16x9.csv", "16x9"),
        ("SHOTLIST-9x16.md", "SHOTLIST-9x16.csv", "9x16"),
    ]:
        out_a3["shotlists"].append(check_shotlist(TRAILER / md, TRAILER / csv, tag))
    out_a3["result"] = "PASS"
    (EV_A3 / "validation.json").write_text(json.dumps(out_a3, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    out_a4 = {"task": "R23-A4", **check_steam(), "result": "PASS"}
    (EV_A4 / "validation.json").write_text(json.dumps(out_a4, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"A3": out_a3["result"], "A4": out_a4["result"]}, ensure_ascii=False))


if __name__ == "__main__":
    main()
