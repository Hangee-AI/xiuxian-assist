#!/usr/bin/env python3
"""W7-B1 · 主视觉交付校验（无需原始生成图）

校验：
  1. 6 张主视觉 × JPG/WebP 共 12 个文件存在，横 1920×1080 / 竖 1080×1920；
  2. JPG ≤ 400,000 B、WebP ≤ 150,000 B，magic bytes 正确；
  3. public/assets/art/w7、docs/packaging/W7-gallery、docs/review/w7/B1 三处副本逐字节一致；
  4. manifest.json / prompts.json 完整，哈希/字节与实物一致；
  5. contact-sheet.png = 1920×1080，corners-watermark-check.png 存在；
  6. L-02-rights-ledger.json 已登记 12 个文件且 sha256/bytes 一致。

用法：python3 deliver/W7-B1/verify_w7_b1.py
"""
from __future__ import annotations

import hashlib
import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
ART = ROOT / "public/assets/art/w7"
GALLERY = ROOT / "docs/packaging/W7-gallery"
REVIEW = ROOT / "docs/review/w7/B1"

EXPECTED = {
    "keyart-title-16x9": (1920, 1080),
    "keyart-title-9x16": (1080, 1920),
    "keyart-yujian-16x9": (1920, 1080),
    "keyart-yujian-9x16": (1080, 1920),
    "keyart-backhill-16x9": (1920, 1080),
    "keyart-backhill-9x16": (1080, 1920),
}
JPG_MAX = 400_000
WEBP_MAX = 150_000


def sha256(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def main():
    errors: list[str] = []
    checks: list[dict] = []

    def check(name: str, ok: bool, detail: str = ""):
        checks.append({"name": name, "ok": bool(ok), "detail": detail})
        if not ok:
            errors.append(f"{name}: {detail}")

    manifest = json.loads((GALLERY / "manifest.json").read_text(encoding="utf-8"))
    prompts = json.loads((ROOT / "deliver/W7-B1/prompts.json").read_text(encoding="utf-8"))
    ledger = json.loads((ROOT / "docs/packaging/L-02-rights-ledger.json").read_text(encoding="utf-8"))
    ledger_by_path = {a.get("path"): a for a in ledger.get("assets", [])}

    check("manifest has 6 assets", len(manifest.get("assets", {})) == 6, str(len(manifest.get("assets", {}))))
    check("prompts has 6 assets", len(prompts.get("assets", {})) == 6, str(len(prompts.get("assets", {}))))

    for name, (w, h) in EXPECTED.items():
        m = manifest["assets"].get(name.replace("keyart-", ""))
        check(f"manifest entry {name}", m is not None and m.get("output") == name, str(m is not None))
        for ext in ("jpg", "webp"):
            fn = f"{name}.{ext}"
            p_art = ART / fn
            p_gal = GALLERY / fn
            p_rev = REVIEW / fn
            exists = p_art.exists() and p_gal.exists() and p_rev.exists()
            check(f"{fn} exists (art/gallery/review)", exists,
                  f"art={p_art.exists()} gallery={p_gal.exists()} review={p_rev.exists()}")
            if not exists:
                continue
            b1, b2, b3 = p_art.read_bytes(), p_gal.read_bytes(), p_rev.read_bytes()
            check(f"{fn} copies byte-equal", b1 == b2 == b3, f"{len(b1)}/{len(b2)}/{len(b3)}")
            check(f"{fn} magic", (b1[:2] == b"\xff\xd8" if ext == "jpg" else (b1[:4] == b"RIFF" and b1[8:12] == b"WEBP")),
                  b1[:12].hex())
            limit = JPG_MAX if ext == "jpg" else WEBP_MAX
            check(f"{fn} <= {limit}B", len(b1) <= limit, f"{len(b1)} B")
            with Image.open(p_art) as im:
                check(f"{fn} dimensions {w}x{h}", im.size == (w, h), f"{im.size}")
            if m:
                check(f"{fn} manifest bytes/sha",
                      m.get(f"{ext}_bytes") == len(b1) and m.get(f"{ext}_sha256") == sha256(p_art),
                      f"bytes={len(b1)} sha={sha256(p_art)[:12]}")
            entry = ledger_by_path.get(f"public/assets/art/w7/{fn}")
            check(f"{fn} in L-02 ledger", entry is not None, "missing")
            if entry:
                check(f"{fn} L-02 bytes/sha match ledger",
                      entry.get("bytes") == len(b1) and entry.get("sha256") == sha256(p_art),
                      f"ledger={entry.get('bytes')}/{str(entry.get('sha256'))[:12]}")
                check(f"{fn} L-02 clearance valid",
                      entry.get("clearance") in ("CLEAR", "BLOCKED", "REMOVED"),
                      str(entry.get("clearance")))

    with Image.open(REVIEW / "contact-sheet.png") as im:
        check("contact-sheet.png 1920x1080", im.size == (1920, 1080), f"{im.size}")
    check("corners-watermark-check.png exists", (REVIEW / "corners-watermark-check.png").exists(), "")
    check("prompts contain 6 prompts",
          all(isinstance(v.get("prompt"), str) and len(v["prompt"]) > 200 for v in prompts["assets"].values()),
          "")
    check("gallery README exists", (GALLERY / "README.md").exists(), "")
    check("report exists", (ROOT / "docs/handoff/REPORT_W7-B1.md").exists(), "")

    passed = sum(1 for c in checks if c["ok"])
    out = {
        "task": "W7-B1",
        "check_count": len(checks),
        "pass_count": passed,
        "fail_count": len(errors),
        "pass": not errors,
        "errors": errors,
        "checks": checks,
    }
    (REVIEW / "verify-report.json").write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    for c in checks:
        if not c["ok"]:
            print(f"FAIL {c['name']} · {c['detail']}")
    print(f"{'PASS' if not errors else 'FAIL'} {passed}/{len(checks)} checks")
    raise SystemExit(0 if not errors else 1)


if __name__ == "__main__":
    main()
