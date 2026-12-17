#!/usr/bin/env python3
"""H-03 scene/keyart generator (local SD-Turbo CPU, reproducible).

Usage:
  /tmp/artvenv/bin/python deliver/H-03/gen-h03.py raw [--only id,id] [--force]
  /tmp/artvenv/bin/python deliver/H-03/gen-h03.py grade [--only id,id] [--force]
  /tmp/artvenv/bin/python deliver/H-03/gen-h03.py all [--only id,id] [--force]

Model: DreamShaper-8 (Lykon/dreamshaper-8, creativeml-openrail-m, fp16 weights) + LCM LoRA
(latent-consistency/lcm-lora-sdv1-5), loaded fp32 on CPU. 6 inference steps, guidance_scale=1.5.
Raw render 768x432 -> border crop -> Pillow LANCZOS upscale -> token palette grade -> 256-color PNG.
"""
import argparse
import hashlib
import json
import os
import time
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
from PIL import Image, ImageEnhance, ImageDraw, ImageFont, PngImagePlugin

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
PROMPTS_JSON = HERE / "prompts.json"
RUN_LOG = HERE / "run-log.json"
RAW_DIR = Path("/tmp/h03-raw")
MODEL_DIR = Path(os.environ.get("H03_MODEL_DIR", "/tmp/models/dreamshaper-8"))
LORA_DIR = Path(os.environ.get("H03_LORA_DIR", "/tmp/models/lcm-lora-sdv1-5"))

STEPS = 6
GUIDANCE = 1.5
NATIVE_W, NATIVE_H = 768, 432

# Palette anchors from docs/art/design-tokens-v2.json (H-01 bundle).
PALETTE = [
    (5, 7, 12),      # bg.void #05070c
    (8, 12, 18),     # bg.ink #080c12
    (14, 28, 32),    # ink-2 / deep teal blend
    (30, 58, 56),    # accent.qing-deep #1e3a38
    (53, 95, 90),    # qing blend
    (79, 127, 120),  # accent.qing #4f7f78
    (127, 179, 168), # accent.qing-hi #7fb3a8
    (201, 168, 106), # accent.gold-deep #c9a86a
    (224, 179, 106), # accent.lamp #e0b36a
]


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def load_log():
    if RUN_LOG.exists():
        return json.loads(RUN_LOG.read_text(encoding="utf-8"))
    return {"items": {}}


def save_log(log):
    RUN_LOG.write_text(json.dumps(log, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def load_items(only=None):
    data = json.loads(PROMPTS_JSON.read_text(encoding="utf-8"))
    items = data["items"]
    if only:
        wanted = {x.strip() for x in only.split(",") if x.strip()}
        items = [it for it in items if it["id"] in wanted]
        missing = wanted - {it["id"] for it in items}
        if missing:
            raise SystemExit(f"unknown ids: {sorted(missing)}")
    return data, items


def palette_lut(palette, n=256):
    stops = np.linspace(0, 1, len(palette))
    xs = np.linspace(0, 1, n)
    out = np.zeros((n, 3), np.float32)
    for c in range(3):
        out[:, c] = np.interp(xs, stops, [p[c] for p in palette])
    return out


def grade_image(src: Path, dst: Path, item, direction: str, meta_extra=None):
    """Post-process raw 768x432 render into final card-size PNG."""
    t0 = time.time()
    im = Image.open(src).convert("RGB")
    # DreamShaper storybook prompts add a thin deckled paper border; crop 4% each side.
    crop_frac = float(item.get("crop_frac", 0.08))
    cw, ch = im.size
    im = im.crop((int(cw * crop_frac), int(ch * crop_frac),
                  int(cw * (1 - crop_frac)), int(ch * (1 - crop_frac))))
    target = (int(item["width"]), int(item["height"]))
    im = im.resize(target, Image.LANCZOS)
    arr = np.asarray(im).astype(np.float32) / 255.0
    # Low-key curve tuned for DreamShaper's already-dark output.
    gamma = 1.00
    arr = np.power(np.clip(arr, 0, 1), gamma)

    # Palette gradient-map blend anchored to design-tokens-v2 anchors.
    lum = 0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]
    lo, hi = np.percentile(lum, 2), np.percentile(lum, 98)
    ln = np.clip((lum - lo) / max(hi - lo, 1e-4), 0, 1)
    lut = palette_lut(PALETTE, 256)
    mapped = lut[(ln * 255).astype(np.int32)] / 255.0
    gw = 0.22
    arr = arr * (1 - gw) + mapped * gw

    h, w = arr.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    # Vignette toward bg.void #05070c (HUD-safe darkened corners).
    d = np.sqrt(((xx - w / 2) / (w * 0.62)) ** 2 + ((yy - h / 2) / (h * 0.62)) ** 2)
    v = np.clip((d - 0.52) / 0.78, 0, 1)[:, :, None]
    vig = 0.26
    arr = arr * (1 - vig * v) + np.array([5, 7, 12], np.float32) / 255.0 * (vig * v)

    # Edge fade to bg.void: removes any residual paper-border wash and frames the plate.
    edge_x = np.minimum(xx, w - 1 - xx) / w
    edge_y = np.minimum(yy, h - 1 - yy) / h
    edge = np.minimum(edge_x, edge_y)
    ef = (np.clip((0.055 - edge) / 0.055, 0, 1) ** 1.25) * 0.95
    arr = arr * (1 - ef[:, :, None]) + np.array([5, 7, 12], np.float32) / 255.0 * ef[:, :, None]

    # Keyart: darken left 0-40% safe area (title/menu overlay zone).
    if item.get("keyart"):
        x = xx / w
        al = (np.clip((0.52 - x) / 0.52, 0, 1) ** 1.1) * 0.90
        arr = arr * (1 - al[:, :, None]) + np.array([5, 7, 12], np.float32) / 255.0 * al[:, :, None]

    # Paper grain ("captain's log" texture).
    rng = np.random.default_rng(20261216 + int(item["seed"]))
    arr = np.clip(arr + rng.normal(0, 0.006, arr.shape[:2])[:, :, None], 0, 1)

    out_im = Image.fromarray((arr * 255).astype(np.uint8))
    out_im = ImageEnhance.Sharpness(out_im).enhance(1.10)

    # PNG-8 (256-color palette) keeps a 1920x1080 illustration around ~1.4MB.
    out_im = out_im.quantize(colors=256, method=Image.Quantize.MEDIANCUT,
                             dither=Image.Dither.FLOYDSTEINBERG)

    dst.parent.mkdir(parents=True, exist_ok=True)
    info = PngImagePlugin.PngInfo()
    info.add_text("Title", f"H-03 {item['id']} {item['title_zh']}")
    info.add_text("Description", direction)
    info.add_text("Software", "Lingxu H-03 local DreamShaper-8 + LCM LoRA (diffusers) + Pillow grade")
    info.add_text("Comment", json.dumps({
        "prompt": item["prompt"],
        "seed": item["seed"],
        "steps": STEPS,
        "guidance_scale": GUIDANCE,
        "native": f"{NATIVE_W}x{NATIVE_H}",
        "final": f"{item['width']}x{item['height']}",
        "palette_tokens": ["#05070c", "#080c12", "#1e3a38", "#4f7f78", "#7fb3a8", "#c9a86a", "#e0b36a"],
        **(meta_extra or {}),
    }, ensure_ascii=False))
    out_im.save(dst, format="PNG", optimize=True, compress_level=9, pnginfo=info)
    # Also export the card-specified .jpg path for direct web use (RGB, quality 90).
    card_jpg = ROOT / item["card_path"]
    card_jpg.parent.mkdir(parents=True, exist_ok=True)
    out_im.convert("RGB").save(card_jpg, format="JPEG", quality=90, optimize=True, progressive=True, subsampling=1)
    return {
        "grade_sec": round(time.time() - t0, 2),
        "bytes": dst.stat().st_size,
        "sha256": sha256_file(dst),
        "card_jpg_bytes": card_jpg.stat().st_size,
        "card_jpg_sha256": sha256_file(card_jpg),
        "width": int(item["width"]),
        "height": int(item["height"]),
        "mode": out_im.mode,
        "quantize_colors": 256,
        "grade": {
            "crop_border_frac": crop_frac,
            "resize": "LANCZOS",
            "gamma": gamma,
            "palette_blend": gw,
            "palette": ["#05070c", "#080c12", "#1e3a38", "#4f7f78", "#7fb3a8", "#c9a86a", "#e0b36a"],
            "vignette": vig,
            "edge_fade": 0.055,
            "keyart_left_safe_area": bool(item.get("keyart")),
            "keyart_left_alpha": 0.90 if item.get("keyart") else 0,
            "grain_sigma": 0.006,
            "sharpen": 1.10,
        },
    }


def cmd_raw(args, items, data):
    import torch
    from transformers import CLIPTokenizer
    from diffusers import StableDiffusionPipeline, LCMScheduler

    os.environ.setdefault("HF_HUB_OFFLINE", "1")
    log = load_log()
    tok = CLIPTokenizer.from_pretrained(str(MODEL_DIR / "tokenizer"), local_files_only=True)
    pipe = StableDiffusionPipeline.from_pretrained(
        str(MODEL_DIR), variant="fp16", torch_dtype=torch.float32,
        safety_checker=None, requires_safety_checker=False, local_files_only=True,
    )
    pipe.scheduler = LCMScheduler.from_config(pipe.scheduler.config)
    pipe.load_lora_weights(str(LORA_DIR), weight_name="pytorch_lora_weights.safetensors")
    pipe.fuse_lora()
    pipe.set_progress_bar_config(disable=True)
    pipe.enable_attention_slicing()
    RAW_DIR.mkdir(parents=True, exist_ok=True)
    negative = data.get("negative_recorded", "")

    for it in items:
        raw = RAW_DIR / f"{it['id']}.png"
        entry = log["items"].setdefault(it["id"], {})
        if raw.exists() and not args.force and entry.get("raw_sha256"):
            print(f"· skip raw {it['id']} (exists)", flush=True)
            continue
        ntok = len(tok(it["prompt"], truncation=False)["input_ids"])
        if ntok > 77:
            raise SystemExit(f"{it['id']} prompt too long for CLIP: {ntok} tokens")
        item_negative = negative + (", " + it["negative_extra"] if it.get("negative_extra") else "")
        t0 = time.time()
        img = pipe(
            prompt=it["prompt"],
            negative_prompt=item_negative,
            num_inference_steps=STEPS,
            guidance_scale=GUIDANCE,
            width=int(it["native_width"]),
            height=int(it["native_height"]),
            generator=torch.Generator("cpu").manual_seed(int(it["seed"])),
        ).images[0]
        elapsed = round(time.time() - t0, 2)
        img.save(raw)
        entry.update({
            "raw_path": str(raw),
            "raw_sha256": sha256_file(raw),
            "elapsed_sec": elapsed,
            "seed": int(it["seed"]),
            "steps": STEPS,
            "guidance_scale": GUIDANCE,
            "scheduler": "LCMScheduler (LCM LoRA fused)",
            "sampler": "LCM",
            "native_width": int(it["native_width"]),
            "native_height": int(it["native_height"]),
            "prompt_tokens": ntok,
            "negative_prompt": item_negative,
            "generated_at": datetime.now(timezone.utc).isoformat(),
        })
        print(f"✓ raw {it['id']} · {elapsed}s · {ntok} tok · seed {it['seed']}", flush=True)
        save_log(log)
    log["environment"] = {
        "tool": "local diffusion (PyTorch CPU + HuggingFace diffusers + LCM LoRA)",
        "model": "DreamShaper-8 (Lykon/dreamshaper-8, license creativeml-openrail-m, fp16 weights, fp32 CPU load) + LCM LoRA (latent-consistency/lcm-lora-sdv1-5)",
        "model_source": "hf-mirror.com/Lykon/dreamshaper-8 + hf-mirror.com/latent-consistency/lcm-lora-sdv1-5",
        "model_license": "creativeml-openrail-m (commercial use permitted under OpenRAIL-M use restrictions)",
        "lora_license": "MIT (latent-consistency/lcm-lora-sdv1-5)",
        "torch": torch.__version__,
        "device": "cpu",
        "cpu_count": os.cpu_count(),
        "steps": STEPS,
        "guidance_scale": GUIDANCE,
        "scheduler": "LCMScheduler",
        "native_size": f"{NATIVE_W}x{NATIVE_H}",
        "note": "DreamShaper-8 SD1.5 fine-tune (OpenRAIL-M); LCM LoRA distilled sampler at 6 steps, CFG 1.5, negative prompt applied.",
        "generated_at": datetime.now(timezone.utc).isoformat(),
    }
    save_log(log)


def cmd_grade(args, items, data):
    log = load_log()
    direction = data.get("direction", "")
    for it in items:
        raw = RAW_DIR / f"{it['id']}.png"
        if not raw.exists():
            raise SystemExit(f"missing raw for {it['id']}: {raw}")
        out = ROOT / it["out"]
        entry = log["items"].setdefault(it["id"], {})
        if out.exists() and not args.force and entry.get("sha256") and entry.get("bytes"):
            print(f"· skip grade {it['id']} (exists)", flush=True)
            continue
        meta = grade_image(raw, out, it, direction, meta_extra={
            "tool": "local diffusion (DreamShaper-8 + LCM LoRA) + Pillow post-grade",
        })
        entry.update(meta)
        entry.update({
            "out": it["out"],
            "card_path": it["card_path"],
            "fallback": it["fallback"],
            "title_zh": it["title_zh"],
            "prompt": it["prompt"],
            "status": "admitted",
            "direction": direction,
            "graded_at": datetime.now(timezone.utc).isoformat(),
        })
        print(f"✓ grade {it['id']} -> {it['out']} · {meta['bytes']/1e6:.2f}MB · {meta['grade_sec']}s", flush=True)
        save_log(log)
    save_log(log)


def make_contact_sheet(items, log, out_path):
    sheet_path = out_path
    cols, rows = 4, 4
    tw, th = 480, 270
    pad, label_h = 10, 26
    W = cols * tw + (cols + 1) * pad
    H = rows * (th + label_h) + (rows + 1) * pad
    sheet = Image.new("RGB", (W, H), (5, 7, 12))
    dr = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 14)
    except Exception:
        font = ImageFont.load_default()
    for i, it in enumerate(items):
        r, c = divmod(i, cols)
        x = pad + c * (tw + pad)
        y = pad + r * (th + label_h + pad)
        p = ROOT / it["out"]
        if p.exists():
            im = Image.open(p).convert("RGB").resize((tw, th), Image.LANCZOS)
            sheet.paste(im, (x, y))
        sec = log.get("items", {}).get(it["id"], {}).get("elapsed_sec", "?")
        dr.text((x, y + th + 4), f"{it['id']} · seed {it['seed']} · {sec}s", fill=(232, 201, 138), font=font)
    sheet.save(sheet_path, format="PNG", optimize=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["raw", "grade", "all", "sheet"])
    ap.add_argument("--only", default="")
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--sheet-out", default=str(ROOT / "deliver/H-03/contact-sheet.png"))
    args = ap.parse_args()
    data, items = load_items(args.only or None)
    if args.cmd in ("raw", "all"):
        cmd_raw(args, items, data)
    if args.cmd in ("grade", "all"):
        cmd_grade(args, items, data)
    if args.cmd in ("sheet", "all"):
        make_contact_sheet(items, load_log(), Path(args.sheet_out))
        print(f"✓ sheet {args.sheet_out}", flush=True)


if __name__ == "__main__":
    main()
