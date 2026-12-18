#!/usr/bin/env python3
"""W7-B8 自检：图库 30 横 + 3 竖、文件规格/哈希、指标、before/after 截图、
走查清单、与 B1/L-02 兼容、未改热文件/路由/存档 key。

用法：python3 deliver/W7-B8/verify_w7_b8.py
输出：docs/review/w7/B8/verify-report.json（失败退出 1）
"""
from __future__ import annotations

import hashlib
import json
import subprocess
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
GALLERY = ROOT / "docs/packaging/W7-gallery"
REVIEW = ROOT / "docs/review/w7/B8"
DELIVER = ROOT / "deliver/W7-B8"
BASE = "d769fbb"

errors: list[str] = []
checks: list[dict] = []


def check(name: str, ok: bool, detail: str = "") -> None:
    checks.append({"name": name, "ok": bool(ok), "detail": str(detail)})
    if not ok:
        errors.append(f"{name}: {detail}")


def sha256(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def main() -> None:
    manifest = json.loads((GALLERY / "manifest.json").read_text(encoding="utf-8"))
    b8 = manifest.get("b8", {})
    horiz = b8.get("horizontal", [])
    vert = b8.get("vertical", [])

    # 1) B1 兼容：assets 仍为 6 条，B1 文件未改
    check("gallery manifest 保留 B1 assets=6", len(manifest.get("assets", {})) == 6, str(len(manifest.get("assets", {}))))
    b1_ok = True
    b1_detail = []
    for key, m in manifest.get("assets", {}).items():
        out = m.get("output")
        for ext in ("jpg", "webp"):
            gp = GALLERY / f"{out}.{ext}"
            ap = ROOT / "public/assets/art/w7" / f"{out}.{ext}"
            if not gp.exists() or not ap.exists():
                b1_ok = False
                b1_detail.append(f"missing {out}.{ext}")
                continue
            if sha256(gp) != m.get(f"{ext}_sha256") or sha256(ap) != m.get(f"{ext}_sha256"):
                b1_ok = False
                b1_detail.append(f"hash changed {out}.{ext}")
    check("B1 主视觉文件/Gallery 副本未被改写", b1_ok, "; ".join(b1_detail) or "6 assets × 2 formats unchanged")

    # 2) 横向 30 + 竖向 3
    check("横向 1920×1080 条目 = 30", len(horiz) == 30, str(len(horiz)))
    check("竖版 1080×1920 条目 = 3", len(vert) == 3, str(len(vert)))
    categories = {}
    for e in horiz:
        categories[e["category"]] = categories.get(e["category"], 0) + 1
    want_cats = {"主视觉": 3, "场景": 4, "CG": 6, "人物": 5, "UI": 6, "云游": 3, "后山": 3}
    check("分类覆盖 主视觉3/场景4/CG6/人物5/UI6/云游3/后山3", categories == want_cats, str(categories))

    file_errors = []
    max_jpg = 0
    max_webp = 0
    total_jpg = 0
    total_webp = 0
    for e in horiz:
        for ext, limit in (("jpg", 400_000), ("webp", 220_000)):
            key = f"file_{ext}"
            p = ROOT / e[key]
            if not p.exists():
                file_errors.append(f"{e['id']} missing {e[key]}")
                continue
            b = p.read_bytes()
            if ext == "jpg":
                max_jpg = max(max_jpg, len(b)); total_jpg += len(b)
                if b[:2] != b"\xff\xd8":
                    file_errors.append(f"{e['id']} bad jpg magic")
            else:
                max_webp = max(max_webp, len(b)); total_webp += len(b)
                if b[:4] != b"RIFF" or b[8:12] != b"WEBP":
                    file_errors.append(f"{e['id']} bad webp magic")
            if len(b) > limit:
                file_errors.append(f"{e['id']} {ext} {len(b)} > {limit}")
            if len(b) != e[f"{ext}_bytes"]:
                file_errors.append(f"{e['id']} {ext} bytes mismatch")
            if sha256(p) != e[f"{ext}_sha256"]:
                file_errors.append(f"{e['id']} {ext} sha mismatch")
            with Image.open(p) as im:
                if im.size != (1920, 1080):
                    file_errors.append(f"{e['id']} {ext} dims {im.size}")
    check("30 张横图文件存在/规格/哈希/体积", not file_errors,
          "; ".join(file_errors[:5]) or f"JPG sum={total_jpg:,} max={max_jpg:,}; WebP sum={total_webp:,} max={max_webp:,}")

    v_errors = []
    for v in vert:
        for ext in ("jpg", "webp"):
            p = ROOT / v[f"file_{ext}"]
            if not p.exists():
                v_errors.append(f"{v['id']} missing {ext}"); continue
            if sha256(p) != v[f"{ext}_sha256"]:
                v_errors.append(f"{v['id']} {ext} sha")
            with Image.open(p) as im:
                if im.size != (1080, 1920):
                    v_errors.append(f"{v['id']} {ext} dims {im.size}")
    check("竖版 3 张文件 1080×1920 且哈希一致", not v_errors, "; ".join(v_errors) or "3×jpg/webp ok")

    # 3) 指标完整 (每张 before/after)
    req = ["width", "height", "mean_lum", "contrast_std", "mean_sat", "edge_mean_lum", "center_mean_lum", "center_edge_ratio", "sharpness_proxy"]
    met_errors = []
    new_count = 0
    reuse_count = 0
    for e in horiz:
        m = e.get("metrics", {})
        for phase in ("before", "after"):
            mm = m.get(phase, {})
            missing = [k for k in req if k not in mm]
            if missing:
                met_errors.append(f"{e['id']} {phase} missing {missing}")
        if e["processing"] == "reused_b1_unchanged":
            reuse_count += 1
        else:
            new_count += 1
            if not e.get("deltas"):
                met_errors.append(f"{e['id']} missing deltas")
    check("逐张 before/after 指标完整", not met_errors, "; ".join(met_errors[:5]) or f"{len(horiz)} rows")
    check("新增 27 张 + 复用 B1 3 张", new_count == 27 and reuse_count == 3, f"new={new_count} reuse={reuse_count}")

    # 4) 证据文件
    evidence = [
        "before-1440x900.png", "after-1440x900.png", "before-390x844.png", "after-390x844.png",
        "audit-1440x900.png", "audit-390x844.png",
        "before-after-pairs.jpg", "contact-sheet-before.jpg", "contact-sheet-after.jpg",
        "metrics.json", "consistency-audit.json", "consistency-audit.md",
        "gallery-before.html", "gallery-after.html", "audit.html", "preview-check.json",
    ]
    ev_missing = [f for f in evidence if not (REVIEW / f).exists()]
    check("证据文件齐全", not ev_missing, str(ev_missing))
    shots = []
    for f in ("before-1440x900.png", "after-1440x900.png", "before-390x844.png", "after-390x844.png"):
        p = REVIEW / f
        if p.exists():
            with Image.open(p) as im:
                shots.append((f, im.size))
    shot_ok = all((f.startswith("before-1440") or f.startswith("after-1440")) and s == (1440, 900)
                  or (f.startswith("before-390") or f.startswith("after-390")) and s == (390, 844)
                  for f, s in shots)
    check("before/after 截图 1440×900 + 390×844", len(shots) == 4 and shot_ok, str(shots))

    pc = json.loads((REVIEW / "preview-check.json").read_text(encoding="utf-8"))
    check("预览页图片全载且无横向溢出", bool(pc.get("pass")) and all(c["overflowX"] == 0 and c["images_loaded"] == c["images_total"] for c in pc["checks"]),
          str([(c["page"], c["viewport"], c["images_loaded"], c["images_total"], c["overflowX"]) for c in pc["checks"]]))

    # 5) 走查清单
    audit = json.loads((REVIEW / "consistency-audit.json").read_text(encoding="utf-8"))
    check("还旧/不统一清单非空且带指标", audit.get("total_rows", 0) >= 20 and all(
        any(k in r for k in ("mean_lum", "mean_lum_range", "dimension_counts")) for r in audit.get("rows", [])
    ), f"rows={audit.get('total_rows')}")
    check("走查 md 存在且含要点", (REVIEW / "consistency-audit.md").exists() and "标题页还旧" in (REVIEW / "consistency-audit.md").read_text(encoding="utf-8"), "")

    # 6) README / 报告
    readme = (GALLERY / "README.md").read_text(encoding="utf-8")
    check("gallery README 含 B8 增补/F1-F2-F3", "# W7-B8 增补" in readme and "供 F1 / F2 / F3 使用" in readme, "")
    check("REPORT_W7-B8.md 存在", (ROOT / "docs/handoff/REPORT_W7-B8.md").exists(), "")

    # 7) L-02 台账未破坏（public/assets 未变）
    r = subprocess.run(["node", "scripts/verify-rights-ledger.mjs"], cwd=ROOT, capture_output=True, text=True)
    try:
        led = json.loads(r.stdout)
    except Exception:
        led = {"raw": r.stdout[-300:], "stderr": r.stderr[-300:]}
    check("L-02 授权台账 100% 一致（651/651，未改 public）",
          r.returncode == 0 and led.get("pass") and led.get("counts", {}).get("matched") == 651,
          f"rc={r.returncode} counts={led.get('counts')}")

    # 8) 未改禁改路径（相对基线 d769fbb）
    r2 = subprocess.run(["git", "-C", str(ROOT), "diff", "--name-only", BASE], capture_output=True, text=True)
    changed = [x for x in r2.stdout.splitlines() if x.strip()]
    allowed_prefixes = ("docs/packaging/W7-gallery/", "docs/review/w7/B8/", "deliver/W7-B8/")
    bad = [p for p in changed if not (p.startswith(allowed_prefixes) or p == "docs/handoff/REPORT_W7-B8.md")]
    check("未改热文件/路由/存档 key/public", not bad, str(bad))
    check("已改文件仅 B8 交付范围（tracked）", all(p.startswith(allowed_prefixes) or p == "docs/handoff/REPORT_W7-B8.md" for p in changed),
          f"changed={len(changed)}: {changed[:8]}")

    passed = sum(1 for c in checks if c["ok"])
    out = {
        "task": "W7-B8",
        "baseline": "lingxu/integration @ " + BASE,
        "pass": not errors,
        "pass_count": passed,
        "check_count": len(checks),
        "fail_count": len(errors),
        "errors": errors,
        "checks": checks,
    }
    (REVIEW / "verify-report.json").write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (DELIVER / "verify-report.json").write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    for c in checks:
        print(("PASS" if c["ok"] else "FAIL"), c["name"], "·", c["detail"])
    print(f"{'PASS' if not errors else 'FAIL'} {passed}/{len(checks)} checks")
    raise SystemExit(0 if not errors else 1)


if __name__ == "__main__":
    main()
