#!/usr/bin/env python3
"""H-03 self-check: manifest / PNG dimensions / tool+seed+elapsed metadata / palette / docs."""
import hashlib
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
DELIVER = Path(__file__).resolve().parent

results = []
failed = 0


def ok(name, detail=""):
    results.append(f"PASS {name}" + (f" · {detail}" if detail else ""))


def fail(name, detail=""):
    global failed
    failed += 1
    results.append(f"FAIL {name}" + (f" · {detail}" if detail else ""))


def check(cond, name, detail=""):
    return ok(name, detail) if cond else fail(name, detail)


def sha256(path: Path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


prompts = json.loads((DELIVER / "prompts.json").read_text(encoding="utf-8"))
items = prompts["items"]
log = json.loads((DELIVER / "run-log.json").read_text(encoding="utf-8"))
manifest = json.loads((DELIVER / "manifest.json").read_text(encoding="utf-8"))
sel_json = json.loads((DELIVER / "selection.json").read_text(encoding="utf-8"))
sel_by_id = {x["id"]: x for x in sel_json["items"]}

check(len(items) == 16, "prompts.count", f"{len(items)}/16 (13 scenes + 3 keyart)")
ids = [it["id"] for it in items]
check(len(set(ids)) == len(ids), "prompts.unique_ids")
check(all("no text" in it["prompt"].lower() for it in items), "prompts.no_text_rule", "16/16 含 no text")
check("暗潮绘本" in prompts.get("direction", "") and "船长日志" in prompts.get("direction", ""),
      "prompts.direction", prompts.get("direction", ""))
check(prompts.get("palette_source", "").find("design-tokens-v2.json") >= 0,
      "prompts.palette_source", prompts.get("palette_source", ""))

env = log.get("environment", {})
check(bool(env.get("tool")) and bool(env.get("model")), "log.environment.tool_model",
      f"{env.get('tool')} / {env.get('model', '')[:48]}")
check(env.get("steps") == 6 and env.get("guidance_scale") == 1.5, "log.environment.params",
      f"steps={env.get('steps')} gs={env.get('guidance_scale')} scheduler={env.get('scheduler')}")

admitted = []
missing_files = []
meta_bad = []
dim_bad = []
checklist_bad = []
palette_bad = []
keyart_left_bad = []
scene_count = 0
keyart_count = 0

for it in items:
    iid = it["id"]
    if sel_by_id.get(iid, {}).get("status") != "admitted":
        continue
    entry = log.get("items", {}).get(iid, {})
    out = ROOT / it["out"]
    if not out.exists():
        missing_files.append(iid)
        continue
    # metadata: tool/params/seed/elapsed
    if not (entry.get("seed") == it["seed"] and entry.get("steps") == 6
            and entry.get("guidance_scale") == 1.5 and entry.get("elapsed_sec", 0) > 0
            and entry.get("prompt_tokens", 999) <= 77 and entry.get("raw_sha256")
            and entry.get("negative_prompt")
            and entry.get("grade", {}).get("crop_border_frac", 0) >= 0.08
            and entry.get("sha256") and entry.get("grade", {}).get("palette")):
        meta_bad.append(iid)
    # manifest sha matches file
    if entry.get("sha256") != sha256(out) or entry.get("bytes") != out.stat().st_size:
        meta_bad.append(iid + ":sha")
    # png magic + dimensions
    with open(out, "rb") as f:
        magic = f.read(8)
    check_png = magic == b"\x89PNG\r\n\x1a\n"
    im = Image.open(out)
    if not (check_png and im.width == it["width"] and im.height == it["height"]
            and out.stat().st_size >= 300_000):
        dim_bad.append(f"{iid}:{im.width}x{im.height}:{out.stat().st_size}")
    if im.mode not in ("P", "RGB"):
        dim_bad.append(f"{iid}:mode={im.mode}")
    card_jpg = ROOT / it["card_path"]
    if not card_jpg.exists():
        dim_bad.append(f"{iid}:missing-jpg")
    else:
        jim = Image.open(card_jpg)
        if jim.size != (it["width"], it["height"]):
            dim_bad.append(f"{iid}:jpg={jim.size}")
        if entry.get("card_jpg_sha256") != sha256(card_jpg):
            meta_bad.append(iid + ":jpg-sha")
    # checklist (human verified, recorded in manifest)
    m_item = next((x for x in manifest.get("images", []) if x["id"] == iid), None)
    cl = (m_item or {}).get("checklist", {})
    if not (m_item and all(cl.get(k) is True for k in
                           ("no_text", "no_watermark", "palette_ok", "composition_ok", "hud_safe_ok"))):
        checklist_bad.append(iid)
    # palette / low-key stats
    rgb = np.asarray(im.convert("RGB")).astype(np.float32)
    lum = 0.299 * rgb[:, :, 0] + 0.587 * rgb[:, :, 1] + 0.114 * rgb[:, :, 2]
    mean_lum = float(lum.mean() / 255.0)
    anchors = {
        "ink": (8, 12, 18), "qing_deep": (30, 58, 56), "qing": (79, 127, 120),
        "qing_hi": (127, 179, 168), "gold_deep": (201, 168, 106),
        "lamp": (224, 179, 106), "cinnabar": (178, 59, 50),
    }
    near = {}
    for k, (r, g, b) in anchors.items():
        d = np.sqrt((rgb[:, :, 0] - r) ** 2 + (rgb[:, :, 1] - g) ** 2 + (rgb[:, :, 2] - b) ** 2)
        near[k] = float((d < 42).mean())
    teal_gold = near["qing"] + near["qing_deep"] + near["qing_hi"] + near["gold_deep"] + near["lamp"]
    if not (mean_lum < 0.50 and near["ink"] > 0.03 and teal_gold > 0.08):
        palette_bad.append(f"{iid}:lum={mean_lum:.2f},ink={near['ink']:.2f},tg={teal_gold:.2f}")
    if it.get("keyart"):
        keyart_count += 1
        w = im.width
        left = float(lum[:, : int(w * 0.40)].mean())
        right = float(lum[:, int(w * 0.44):].mean())
        if not (left < right * 0.80):
            keyart_left_bad.append(f"{iid}:left={left:.0f},right={right:.0f}")
    else:
        scene_count += 1
    admitted.append(iid)

check(not missing_files, "images.exist", f"{len(admitted)}/16 存在" + (f" missing={missing_files}" if missing_files else ""))
check(len(admitted) >= 6, "images.min6", f"{len(admitted)} 张入库（要求 ≥6）")
check(scene_count >= 6 and keyart_count == 3, "images.scene_keyart",
      f"scenes={scene_count} keyart={keyart_count}")
check(not meta_bad, "images.metadata", "tool/steps/seed/elapsed/prompt_tokens/sha256 齐全" if not meta_bad else ",".join(meta_bad[:6]))
check(not dim_bad, "images.png_dimensions", "PNG 尺寸=卡面尺寸且 ≥300KB" if not dim_bad else ",".join(dim_bad[:6]))
check(not checklist_bad, "images.checklist", "无文字/无水印/色调/构图/HUD安全区 5 项通过" if not checklist_bad else ",".join(checklist_bad))
check(not palette_bad, "images.palette_lowkey", "低照度 + token 青绿/暗金覆盖率达标" if not palette_bad else ",".join(palette_bad[:6]))
check(not keyart_left_bad, "keyart.left_safe_area", "左 40% 亮度 < 右侧 80%" if not keyart_left_bad else ",".join(keyart_left_bad))

# manifest files integrity
man_files = manifest.get("files", [])
bad_hash = []
for mf in man_files:
    p = ROOT / mf["path"]
    if not p.exists() or p.stat().st_size != mf["bytes"] or sha256(p) != mf["sha256"]:
        bad_hash.append(mf["path"])
check(len(man_files) >= 19 and not bad_hash, "manifest.files",
      f"{len(man_files)} 个文件 sha256 校验通过" if not bad_hash else f"bad={bad_hash[:5]}")
check(len(manifest.get("images", [])) == len(admitted), "manifest.images",
      f"{len(manifest.get('images', []))} 条图片记录")

# docs exist and mention every id
for rel in ("docs/art/H-03-scenes-refresh.md", "docs/handoff/REPORT_H-03.md"):
    p = ROOT / rel
    if p.exists() and p.stat().st_size > 1500:
        txt = p.read_text(encoding="utf-8")
        miss = [i for i in ids if i not in txt]
        check(not miss, f"docs.{Path(rel).name}", "16/16 id 覆盖" if not miss else f"missing ids: {miss[:5]}")
    else:
        fail(f"docs.{Path(rel).name}", "missing or too small")

print("\n".join(results))
print(json.dumps({"passed": len(results) - failed, "failed": failed, "images": len(admitted),
                  "scenes": scene_count, "keyart": keyart_count}, ensure_ascii=False))
sys.exit(1 if failed else 0)
