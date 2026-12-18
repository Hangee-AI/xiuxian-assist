#!/usr/bin/env python3
"""W7-B3 验收自检：16 张资产 / 透明底 / ≤200KB / 台账 / 实机截图 / 未碰禁改文件。

用法：python3 deliver/W7-B3/verify_w7_b3.py
输出：docs/review/w7/B3/verify-report.json（失败退出 1）
"""
from __future__ import annotations

import hashlib
import json
import subprocess
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
ART = ROOT / "public/assets/npc/w7"
REVIEW = ROOT / "docs/review/w7/B3"
BASE = "2d1fa4f"

EXPECTED = [
    "aheng", "shen", "qingwu", "baitang", "xiaoman", "peiqi",
    "zhouyan", "zhaoyu", "jiangyi", "swordmaid", "lib_clerk", "zongzhu",
    "aheng-jing", "aheng-xiao", "aheng-shang", "aheng-jue",
]
SHOT_NAME = {
    **{k: f"person-{k}" for k in ["shen", "qingwu", "baitang", "xiaoman", "peiqi", "zhouyan", "zhaoyu", "jiangyi", "swordmaid", "lib_clerk", "zongzhu"]},
    "aheng": "eventcard-aheng",
    "aheng-jing": "eventcard-aheng-jing",
    "aheng-xiao": "eventcard-aheng-xiao",
    "aheng-shang": "eventcard-aheng-shang",
    "aheng-jue": "eventcard-aheng-jue",
}

errors: list[str] = []
warnings: list[str] = []
report: dict = {"task": "W7-B3", "baseline": BASE, "checks": {}}


def sha256(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


# 1) 资产
man = json.loads((ROOT / "deliver/W7-B3/output-manifest.json").read_text(encoding="utf-8"))
by_key = {it["key"]: it for it in man["items"]}
actual_files = sorted(p.name for p in ART.glob("*") if p.is_file())
want_files = sorted(f"{k}.png" for k in EXPECTED)
if actual_files != want_files:
    errors.append(f"w7 目录文件不符：actual={actual_files} want={want_files}")
asset_rows = []
for k in EXPECTED:
    p = ART / f"{k}.png"
    if not p.exists():
        errors.append(f"缺文件 {p}")
        continue
    it = by_key.get(k)
    size = p.stat().st_size
    im = Image.open(p)
    rgba = im.convert("RGBA")
    alpha = rgba.getchannel("A")
    hist = alpha.histogram()
    transparent = sum(hist[:16])
    partial = sum(hist[16:240])
    opaque = sum(hist[240:])
    total = im.width * im.height
    row = {
        "key": k,
        "file": str(p.relative_to(ROOT)),
        "bytes": size,
        "dimensions": [im.width, im.height],
        "format": im.format,
        "mode": im.mode,
        "has_transparency": bool("transparency" in im.info or "transparency" in im.info),
        "transparent_ratio": round(transparent / total, 4),
        "partial_alpha_ratio": round(partial / total, 4),
        "sha256": sha256(p),
        "claims": it,
    }
    asset_rows.append(row)
    if size > 200_000:
        errors.append(f"{k} 超 200KB: {size}")
    if (im.width, im.height) != (768, 1024):
        errors.append(f"{k} 尺寸不是 768×1024: {im.size}")
    if im.format != "PNG":
        errors.append(f"{k} 非 PNG")
    if transparent / total < 0.05:
        errors.append(f"{k} 透明像素过少: {transparent/total:.3f}")
    if partial < 100:
        warnings.append(f"{k} 半透明边缘像素仅 {partial}，可能为二值 alpha")
    if not it:
        errors.append(f"{k} 不在 output-manifest.json")
    else:
        if it["bytes"] != size:
            errors.append(f"{k} manifest 字节不符 {it['bytes']} != {size}")
        if it["sha256"] != row["sha256"]:
            errors.append(f"{k} manifest sha256 不符")
report["checks"]["assets"] = {
    "count": len(asset_rows),
    "total_bytes": sum(r["bytes"] for r in asset_rows),
    "max_bytes": max((r["bytes"] for r in asset_rows), default=0),
    "min_bytes": min((r["bytes"] for r in asset_rows), default=0),
    "items": asset_rows,
}

# 2) 源码落位（热文件标注段 + 16 槽 + 周砚 hint）
scenes = (ROOT / "src/scenes.js").read_text(encoding="utf-8")
code_checks = {
    "hot_header_banner": "W7-B3 触碰标注段" in scenes,
    "W7B3_PORTRAITS_block": "const W7B3_PORTRAITS = {" in scenes,
    "hero_expr_bar": "w7b3HeroExprBar" in scenes,
    "zhouyan_hint": "hintMap: { zhouyan: 'zhouyan', '周砚': 'zhouyan' }" in scenes,
    "all_16_keys": all(f"{k}:" in scenes or f"'{k}':" in scenes for k in EXPECTED),
    "event_card_no_placeholder_for_w7": "hasW7 ? '' :" in scenes,
}
for ck, ok in code_checks.items():
    if not ok:
        errors.append(f"代码检查失败：{ck}")
report["checks"]["code"] = code_checks

# 3) 未碰 B1 / A3 / 禁改文件（相对基线 2d1fa4f）
def git_changed() -> list[str]:
    r = subprocess.run(["git", "-C", str(ROOT), "diff", "--name-only", BASE], capture_output=True, text=True)
    return [x for x in r.stdout.splitlines() if x.strip()]

changed = git_changed()
forbidden = [p for p in changed if p.startswith("public/assets/art/w7/") or p in ("index.html", "src/main.js")]
if forbidden:
    errors.append(f"碰到禁改文件/目录：{forbidden}")
report["checks"]["forbidden_paths_changed"] = forbidden
report["checks"]["changed_files_head"] = changed

# 4) 授权台账
r = subprocess.run(["node", "scripts/verify-rights-ledger.mjs"], cwd=ROOT, capture_output=True, text=True)
try:
    led = json.loads(r.stdout)
except Exception:
    led = {"raw": r.stdout[-500:], "stderr": r.stderr[-500:]}
if not (r.returncode == 0 and led.get("pass")):
    errors.append(f"授权台账校验未过：rc={r.returncode} counts={led.get('counts')}")
report["checks"]["rights_ledger"] = {"rc": r.returncode, "counts": led.get("counts"), "pass": led.get("pass")}
ledger_json = json.loads((ROOT / "docs/packaging/L-02-rights-ledger.json").read_text(encoding="utf-8"))
w7_entries = [a for a in ledger_json["assets"] if a.get("group") == "w7_b3"]
if len(w7_entries) != 16:
    errors.append(f"台账 w7_b3 条目数不是 16：{len(w7_entries)}")
if any(a.get("clearance") != "BLOCKED" for a in w7_entries):
    errors.append("台账 w7_b3 存在非 BLOCKED 条目（不得伪标 CLEAR）")
report["checks"]["ledger_w7_b3"] = {"count": len(w7_entries), "clearance": sorted({a.get("clearance") for a in w7_entries})}

# 5) 截图（16 张 × 2 视口）
scr = json.loads((REVIEW / "screens.json").read_text(encoding="utf-8"))
recs = scr["records"]
shot_rows = []
for vp in ("1440", "390"):
    vp_dir = REVIEW / "screens" / vp
    found = {}
    for rrec in recs:
        if rrec.get("viewport") and str(rrec["viewport"][0]) == vp:
            found[rrec["name"]] = rrec
    for k in EXPECTED:
        nm = SHOT_NAME[k]
        rec = found.get(nm)
        if not rec:
            errors.append(f"[{vp}] 缺截图 {nm}")
            continue
        p = ROOT / rec["path"]
        if not p.exists():
            errors.append(f"[{vp}] 截图文件不存在 {rec['path']}")
            continue
        if not str(rec.get("src", "")).endswith(f"/assets/npc/w7/{k}.png"):
            errors.append(f"[{vp}] {nm} 图片 src 非 {k}.png: {rec.get('src')}")
        if not rec.get("naturalWidth"):
            errors.append(f"[{vp}] {nm} 图片未加载 naturalWidth=0")
        if rec.get("placeholder"):
            errors.append(f"[{vp}] {nm} 仍出现「立绘暂缺」")
        im = Image.open(p)
        if im.width != int(vp):
            warnings.append(f"[{vp}] {nm} 截图宽 {im.width}（期望 {vp}）")
        shot_rows.append({
            "viewport": int(vp), "asset": k, "shot": rec["path"],
            "shot_size": [im.width, im.height],
            "display_size": [rec.get("displayWidth"), rec.get("displayHeight")],
            "src": rec.get("src"), "natural": [rec.get("naturalWidth"), rec.get("naturalHeight")],
            "placeholder": rec.get("placeholder"),
        })
report["checks"]["screens"] = {
    "records": len(recs),
    "required_pairs": len(EXPECTED) * 2,
    "pairs_ok": sum(1 for rrow in shot_rows if not rrow["placeholder"] and rrow["natural"][0]),
    "rows": shot_rows,
}

report["warnings"] = warnings
report["errors"] = errors
report["pass"] = not errors
out = REVIEW / "verify-report.json"
out.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(json.dumps({
    "pass": report["pass"],
    "assets": report["checks"]["assets"]["count"],
    "asset_bytes": report["checks"]["assets"]["total_bytes"],
    "asset_max_bytes": report["checks"]["assets"]["max_bytes"],
    "ledger": report["checks"]["rights_ledger"],
    "screens_pairs": report["checks"]["screens"]["pairs_ok"],
    "warnings": len(warnings),
    "errors": errors,
}, ensure_ascii=False, indent=2))
sys.exit(0 if report["pass"] else 1)
