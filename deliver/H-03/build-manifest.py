#!/usr/bin/env python3
"""Build deliver/H-03/manifest.json from prompts.json + run-log.json + selection.json."""
import hashlib
import json
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
prompts = json.loads((HERE / "prompts.json").read_text(encoding="utf-8"))
log = json.loads((HERE / "run-log.json").read_text(encoding="utf-8"))
sel = json.loads((HERE / "selection.json").read_text(encoding="utf-8"))
sel_by_id = {x["id"]: x for x in sel["items"]}


def sha256(path: Path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


images = []
candidates = []
for it in prompts["items"]:
    iid = it["id"]
    out = ROOT / it["out"]
    entry = log["items"][iid]
    s = sel_by_id.get(iid, {})
    if not out.exists():
        continue
    if s.get("status", "candidate") != "admitted":
        candidates.append({
            "id": iid, "title_zh": it["title_zh"], "file": it["out"],
            "width": it["width"], "height": it["height"], "bytes": out.stat().st_size,
            "sha256": sha256(out), "seed": entry["seed"], "elapsed_sec": entry["elapsed_sec"],
            "prompt": it["prompt"], "status": "candidate-not-admitted", "note": s.get("note", ""),
        })
        continue
    images.append({
        "id": iid,
        "title_zh": it["title_zh"],
        "file": it["out"],
        "card_path": it["card_path"],
        "width": it["width"],
        "height": it["height"],
        "bytes": out.stat().st_size,
        "sha256": sha256(out),
        "card_jpg_bytes": entry.get("card_jpg_bytes"),
        "card_jpg_sha256": (sha256(ROOT / it["card_path"]) if (ROOT / it["card_path"]).exists() else None),
        "seed": entry["seed"],
        "steps": entry["steps"],
        "guidance_scale": entry["guidance_scale"],
        "scheduler": entry["scheduler"],
        "elapsed_sec": entry["elapsed_sec"],
        "grade_sec": entry.get("grade_sec"),
        "prompt": it["prompt"],
        "negative_prompt": entry.get("negative_prompt", prompts["negative_recorded"]),
        "fallback": it["fallback"],
        "keyart": bool(it.get("keyart")),
        "status": s.get("status", "candidate"),
        "checklist": s.get("checklist", {}),
        "note": s.get("note", ""),
    })

env = log.get("environment", {})
manifest = {
    "card": "H-03",
    "baseline": "4f134a1f58735b0f3002db6fda096687f83d3c23",
    "branch": "deliver/H-03",
    "date": str(date.today()),
    "direction": prompts["direction"],
    "palette_source": prompts["palette_source"],
    "palette_hex": prompts["palette_hex"],
    "tool": env.get("tool"),
    "model": env.get("model"),
    "model_source": env.get("model_source"),
    "model_license": env.get("model_license"),
    "lora_license": env.get("lora_license"),
    "generation_params": {
        "steps": env.get("steps"),
        "guidance_scale": env.get("guidance_scale"),
        "scheduler": env.get("scheduler"),
        "native_size": env.get("native_size"),
        "postprocess": "crop 8% border -> LANCZOS resize to card size -> token palette grade (gamma 1.00, blend 0.22) -> vignette 0.26 -> grain sigma 0.006 -> sharpen 1.10 -> PNG-8 256 colors",
    },
    "source_statement": "Generated locally on CPU with DreamShaper-8 + LCM LoRA (local diffusion, no web/stock images). Prompts in prompts.json; raw renders reproducible with gen-h03.py.",
    "images": images,
    "candidates": candidates,
    "files": [],
}

files = [
    "deliver/H-03/prompts.json",
    "deliver/H-03/gen-h03.py",
    "deliver/H-03/run-log.json",
    "deliver/H-03/build-manifest.py",
    "deliver/H-03/check-h03.py",
    "deliver/H-03/selection.json",
    "deliver/H-03/contact-sheet.png",
    "deliver/H-03/fill-docs.py",
    "docs/art/H-03-scenes-refresh.md",
    "docs/handoff/REPORT_H-03.md",
] + [it["out"] for it in prompts["items"] if (ROOT / it["out"]).exists()]

files += [it["card_path"] for it in prompts["items"] if (ROOT / it["card_path"]).exists()]

for rel in files:
    p = ROOT / rel
    if p.exists():
        manifest["files"].append({"path": rel, "bytes": p.stat().st_size, "sha256": sha256(p)})

(HERE / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(f"manifest: {len(images)} images, {len(manifest['files'])} files")
