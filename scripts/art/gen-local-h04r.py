#!/usr/bin/env python3
"""H-04R local art generator (CPU, DreamShaper-8 + LCM LoRA, commercially usable).

Same 10 assets / same QA table as H-04, re-rendered on a commercially licensed
base model instead of SDXL-turbo (Stability Non-Commercial license).

  # 1) generate 4 seed candidates per asset (single model load, keep process alive)
  python3 scripts/art/gen-local-h04r.py --mode candidates \
      --spec docs/art/gen/h04r/prompts.json \
      --raw-dir /tmp/h04r_candidates

  # 2) after QA picks one seed per asset (assets[].seed in prompts.json),
  #    post-process: 2x Lanczos upscale, white-bg -> transparent cutout for icons,
  #    contact sheet + SDXL-vs-DreamShaper comparison sheet
  python3 scripts/art/gen-local-h04r.py --mode finalize \
      --spec docs/art/gen/h04r/prompts.json \
      --raw-dir /tmp/h04r_candidates \
      --out-dir docs/art/gen/h04r

Model: DreamShaper-8 fp16 diffusers dir + LCM LoRA (latent-consistency/lcm-lora-sdv1-5),
loaded fp32 on CPU. LCMScheduler, 6 steps, guidance_scale=1.5, 512x512 native.
"""
import argparse
import json
import os
import resource
import time
from collections import deque

import numpy as np
from PIL import Image, ImageDraw, ImageFont

DEFAULT_MODEL_DIR = os.environ.get("H04R_MODEL_DIR", "/tmp/models/dreamshaper-8")
DEFAULT_LORA_DIR = os.environ.get("H04R_LORA_DIR", "/tmp/models/lcm-lora-sdv1-5")
DEFAULT_STEPS = 6
DEFAULT_SIZE = 512
DEFAULT_GUIDANCE = 1.5
MAX_TOKENS = 77

NEGATIVE_BY_TYPE = {
    "portrait": (
        "photorealistic, 3d render, soft shading, gradient background, paper texture, "
        "frame, border, circle, medallion, wood background, text, letters, watermark, multiple people, extra face, "
        "deformed hands, extra fingers, blurry"
    ),
    "icon": (
        "photorealistic, 3d render, soft shading, gradient background, paper texture, "
        "frame, border, text, letters, watermark, multiple objects, blurry"
    ),
    "ending_cg": (
        "photorealistic, 3d render, gradient background, paper texture, frame, border, "
        "text, letters, watermark, people, blurry"
    ),
    "scene": (
        "photorealistic, 3d render, gradient background, paper texture, frame, border, "
        "text, letters, watermark, people, blurry"
    ),
}
NEGATIVE_EXTRA = {
    "portrait_qingwu": "flowers, scenery, modern clothing",
    "portrait_zongzhu": "halo, gold ring, scenery",
    "portrait_chen_danfeng": "scenery",
    "portrait_sword_keeper": "scenery",
    "portrait_baitang": "scenery",
    "portrait_su_law": "scenery, brush",
    "icon_pill": "capsule, dish, bowl",
    "icon_talisman": "calligraphy, border",
    "icon_sword_intent": "ornament, border",
}


def count_tokens(pipe, prompt):
    ids = pipe.tokenizer(prompt, truncation=False, add_special_tokens=True)["input_ids"]
    return len(ids)


def make_grid(paths, labels, out_path, tile=512):
    cols = 2
    rows = (len(paths) + 1) // 2
    pad = 8
    label_h = 28
    sheet = Image.new("RGB", (cols * tile + pad * (cols + 1),
                              rows * (tile + label_h) + pad * (rows + 1)),
                      (245, 242, 232))
    draw = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 16)
    except Exception:
        font = ImageFont.load_default()
    for i, p in enumerate(paths):
        r, c = divmod(i, cols)
        x = pad + c * (tile + pad)
        y = pad + r * (tile + label_h + pad)
        im = Image.open(p).convert("RGB")
        sheet.paste(im, (x, y + label_h))
        draw.text((x + 4, y + 4), labels[i], fill=(20, 30, 40), font=font)
    sheet.save(out_path, "PNG")


def remove_white_bg(img, tolerance=26):
    """Remove near-white background connected to image borders -> RGBA."""
    rgb = np.asarray(img.convert("RGB")).astype(np.int16)
    h, w, _ = rgb.shape
    mn = rgb.min(axis=2)
    mx = rgb.max(axis=2)
    near_white = (mn >= 255 - tolerance) & ((mx - mn) <= tolerance)
    visited = np.zeros((h, w), dtype=bool)
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if near_white[y, x] and not visited[y, x]:
                visited[y, x] = True
                q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if near_white[y, x] and not visited[y, x]:
                visited[y, x] = True
                q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and near_white[ny, nx]:
                visited[ny, nx] = True
                q.append((ny, nx))
    alpha = np.where(visited, 0, 255).astype(np.uint8)
    rgba = np.dstack([np.asarray(img.convert("RGB")), alpha])
    return Image.fromarray(rgba, "RGBA")


def clean_white_bg(img, tolerance=38):
    """Flood-remove corner-colored backdrop + near-white sticker margin, keep the
    largest foreground component, composite onto pure white."""
    rgb = np.asarray(img.convert("RGB")).astype(np.int16)
    h, w, _ = rgb.shape
    corners = np.concatenate([
        rgb[:8, :8].reshape(-1, 3), rgb[:8, -8:].reshape(-1, 3),
        rgb[-8:, :8].reshape(-1, 3), rgb[-8:, -8:].reshape(-1, 3),
    ])
    bg = corners.mean(axis=0)
    dist = np.abs(rgb - bg).max(axis=2)
    mn = rgb.min(axis=2)
    mx = rgb.max(axis=2)
    bg_like = (dist <= tolerance) | ((mn >= 228) & ((mx - mn) <= 25))
    vis = np.zeros((h, w), dtype=bool)
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if bg_like[y, x] and not vis[y, x]:
                vis[y, x] = True
                q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if bg_like[y, x] and not vis[y, x]:
                vis[y, x] = True
                q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and not vis[ny, nx] and bg_like[ny, nx]:
                vis[ny, nx] = True
                q.append((ny, nx))
    fg = ~vis
    lab = np.zeros((h, w), np.int32)
    cur = 0
    sizes = {}
    for y in range(h):
        for x in range(w):
            if fg[y, x] and lab[y, x] == 0:
                cur += 1
                dq = deque([(y, x)])
                lab[y, x] = cur
                cnt = 0
                while dq:
                    cy, cx = dq.popleft()
                    cnt += 1
                    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        ny, nx = cy + dy, cx + dx
                        if 0 <= ny < h and 0 <= nx < w and fg[ny, nx] and lab[ny, nx] == 0:
                            lab[ny, nx] = cur
                            dq.append((ny, nx))
                sizes[cur] = cnt
    keep = max(sizes, key=sizes.get) if sizes else 0
    final = lab == keep
    out = np.full_like(rgb, 255)
    out[final] = rgb[final]
    return Image.fromarray(out.astype(np.uint8))


def clean_portrait_bg(img, lo=105, hi=242, chroma=18):
    """Flood-remove a neutral light/gray studio backdrop connected to the border
    and composite onto pure white. Keeps skin, beard, robes and bold ink lines."""
    rgb = np.asarray(img.convert("RGB")).astype(np.int16)
    h, w, _ = rgb.shape
    mx = rgb.max(axis=2)
    mn = rgb.min(axis=2)
    lum = rgb.mean(axis=2)
    bg_like = ((mx - mn) <= chroma) & (lum >= lo) & (lum <= hi)
    vis = np.zeros((h, w), dtype=bool)
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if bg_like[y, x] and not vis[y, x]:
                vis[y, x] = True
                q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if bg_like[y, x] and not vis[y, x]:
                vis[y, x] = True
                q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and not vis[ny, nx] and bg_like[ny, nx]:
                vis[ny, nx] = True
                q.append((ny, nx))
    out = rgb.copy()
    out[vis] = 255
    return Image.fromarray(out.astype(np.uint8))


def upscale(img, factor=2):
    w, h = img.size
    return img.resize((w * factor, h * factor), Image.LANCZOS)


def cmd_candidates(args):
    import torch
    from diffusers import StableDiffusionPipeline, LCMScheduler

    torch.set_num_threads(int(args.threads))
    with open(args.spec, "r", encoding="utf-8") as f:
        spec = json.load(f)
    assets = [a for a in spec["assets"] if not a.get("dropped")] + list(spec.get("bonus_assets", []))
    if args.only:
        keep = set(args.only.split(","))
        assets = [a for a in assets if a["id"] in keep]
    overrides = {}
    if args.new_seeds:
        for part in args.new_seeds.split(";"):
            if not part.strip():
                continue
            aid, seeds = part.split(":")
            overrides[aid.strip()] = [int(s) for s in seeds.split(",")]

    os.makedirs(args.raw_dir, exist_ok=True)
    t0 = time.time()
    pipe = StableDiffusionPipeline.from_pretrained(
        args.model_dir,
        variant="fp16",
        torch_dtype=torch.float32,
        safety_checker=None,
        requires_safety_checker=False,
        local_files_only=True,
    )
    pipe.scheduler = LCMScheduler.from_config(pipe.scheduler.config)
    pipe.load_lora_weights(args.lora_dir, weight_name="pytorch_lora_weights.safetensors")
    pipe.fuse_lora()
    pipe.set_progress_bar_config(disable=True)
    pipe.enable_attention_slicing()
    load_s = time.time() - t0
    print(f"load_s {load_s:.2f}", flush=True)

    for a in assets:
        prompt = a["prompt"]
        tok = count_tokens(pipe, prompt)
        if tok > MAX_TOKENS:
            raise SystemExit(f"[{a['id']}] prompt is {tok} tokens > {MAX_TOKENS}: {prompt!r}")
        negative = NEGATIVE_BY_TYPE.get(a["type"], NEGATIVE_BY_TYPE["portrait"])
        extra = a.get("negative_extra") or NEGATIVE_EXTRA.get(a["id"], "")
        if extra:
            negative = negative + ", " + extra
        seeds = overrides.get(a["id"]) or [c["seed"] for c in a.get("candidates", [])] or [a["seed"], a["seed"] + 1, a["seed"] + 2, a["seed"] + 3]
        paths, labels = [], []
        for seed in seeds:
            outp = os.path.join(args.raw_dir, f"{a['id']}__s{seed}.png")
            ts = time.time()
            g = torch.Generator(device="cpu").manual_seed(int(seed))
            image = pipe(
                prompt=prompt,
                negative_prompt=negative,
                num_inference_steps=int(a.get("steps", DEFAULT_STEPS)),
                guidance_scale=float(a.get("guidance", DEFAULT_GUIDANCE)),
                width=int(a.get("width", DEFAULT_SIZE)),
                height=int(a.get("height", DEFAULT_SIZE)),
                generator=g,
            ).images[0]
            gen_s = time.time() - ts
            image.save(outp, "PNG")
            rss_gb = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 1024 / 1024
            rec = {
                "asset": a["id"],
                "seed": int(seed),
                "raw": outp,
                "prompt_tokens": tok,
                "steps": int(a.get("steps", DEFAULT_STEPS)),
                "guidance": float(a.get("guidance", DEFAULT_GUIDANCE)),
                "negative": negative,
                "size": [image.size[0], image.size[1]],
                "gen_s": round(gen_s, 2),
                "maxrss_gb": round(rss_gb, 2),
            }
            print(json.dumps(rec, ensure_ascii=False), flush=True)
            paths.append(outp)
            labels.append(f"{a['id']} seed {seed} {gen_s:.1f}s")
            with open(os.path.join(args.raw_dir, "timings.jsonl"), "a", encoding="utf-8") as tf:
                tf.write(json.dumps(rec, ensure_ascii=False) + "\n")
        grid = os.path.join(args.raw_dir, f"{a['id']}__grid.png")
        make_grid(paths, labels, grid, tile=512)
        print(f"grid {grid}", flush=True)
    print(f"done total_s {time.time() - t0:.1f}", flush=True)


def cmd_finalize(args):
    with open(args.spec, "r", encoding="utf-8") as f:
        spec = json.load(f)
    os.makedirs(args.out_dir, exist_ok=True)
    timings_path = os.path.join(args.raw_dir, "timings.jsonl")
    timings = {}
    if os.path.exists(timings_path):
        with open(timings_path, "r", encoding="utf-8") as f:
            for line in f:
                if line.strip():
                    r = json.loads(line)
                    timings[(r["asset"], r["seed"])] = r

    finals = []
    for a in spec["assets"]:
        aid = a["id"]
        if a.get("dropped") or not a.get("seed"):
            continue
        if args.only and aid not in set(args.only.split(",")):
            continue
        seed = int(a["seed"])
        raw = os.path.join(args.raw_dir, f"{aid}__s{seed}.png")
        if not os.path.exists(raw):
            raise SystemExit(f"missing raw candidate: {raw}")
        img = Image.open(raw).convert("RGB")
        if a.get("crop_frac"):
            cf = float(a["crop_frac"])
            cw, ch = img.size
            img = img.crop((int(cw * cf), int(ch * cf), int(cw * (1 - cf)), int(ch * (1 - cf))))
            img = img.resize((int(a.get("width", DEFAULT_SIZE)), int(a.get("height", DEFAULT_SIZE))), Image.LANCZOS)
        if a.get("post") == "clean_white":
            img = clean_white_bg(img)
        elif a.get("post") == "portrait_white":
            img = clean_portrait_bg(img)
        elif a.get("cutout"):
            img = remove_white_bg(img)
        out_img = upscale(img, 2)
        out_path = os.path.join(args.out_dir, a["file"])
        out_img.save(out_path, "PNG", optimize=True)
        rec = {
            "id": aid,
            "file": a["file"],
            "seed": seed,
            "size_out": list(out_img.size),
            "mode": out_img.mode,
            "cutout": bool(a.get("cutout")),
            "post": a.get("post"),
            "raw": raw,
            "gen_s": timings.get((aid, seed), {}).get("gen_s"),
        }
        print(json.dumps(rec, ensure_ascii=False), flush=True)
        finals.append((aid, out_path))

    if finals:
        tile = 384
        label_h = 34
        cols = 5
        rows = (len(finals) + cols - 1) // cols
        pad = 14
        sheet = Image.new("RGB", (cols * tile + (cols + 1) * pad,
                                  rows * (tile + label_h) + (rows + 1) * pad),
                          (238, 232, 216))
        draw = ImageDraw.Draw(sheet)
        try:
            font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 16)
        except Exception:
            font = ImageFont.load_default()
        for i, (aid, p) in enumerate(finals):
            r, c = divmod(i, cols)
            x = pad + c * (tile + pad)
            y = pad + r * (tile + label_h + pad)
            im = Image.open(p).convert("RGBA")
            bg = Image.new("RGB", im.size, (150, 160, 168))
            bg.paste(im, (0, 0), im)
            bg = bg.resize((tile, tile), Image.LANCZOS)
            sheet.paste(bg, (x, y + label_h))
            draw.text((x + 4, y + 6), aid, fill=(20, 28, 36), font=font)
        sheet_path = os.path.join(args.out_dir, "contact-sheet.png")
        sheet.save(sheet_path, "PNG")
        print(f"contact_sheet {sheet_path} size {sheet.size}", flush=True)

        # Comparison sheet: H-04 SDXL-turbo (non-commercial reference) vs H-04R DreamShaper-8.
        h04_dir = os.path.join(os.path.dirname(os.path.abspath(args.out_dir)), "h04")
        if not os.path.isdir(h04_dir):
            h04_dir = "docs/art/gen/h04"
        pairs = []
        for aid, p in finals:
            old = os.path.join(h04_dir, os.path.basename(p))
            if os.path.exists(old):
                pairs.append((aid, old, p))
        if pairs:
            ctile = 300
            clabel = 22
            pair_w = ctile * 2 + 8
            pair_h = ctile + clabel + 26
            pad = 14
            cols = 2
            rows = (len(pairs) + cols - 1) // cols
            comp = Image.new("RGB", (cols * pair_w + (cols + 1) * pad,
                                     rows * pair_h + (rows + 1) * pad + 34), (238, 232, 216))
            cd = ImageDraw.Draw(comp)
            try:
                cfont = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 14)
                hfont = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 18)
            except Exception:
                cfont = hfont = ImageFont.load_default()
            cd.text((pad, 10), "LEFT: H-04 SDXL-turbo (Stability Non-Commercial — REFERENCE ONLY, NOT SHIPPABLE)   RIGHT: H-04R DreamShaper-8 + LCM LoRA (commercial OK)",
                    fill=(120, 20, 20), font=cfont)
            for i, (aid, old, new) in enumerate(pairs):
                r, c = divmod(i, cols)
                x0 = pad + c * (pair_w + pad)
                y0 = 34 + pad + r * (pair_h + pad)
                for j, (src, tag, col) in enumerate(((old, "SDXL-turbo [NON-COMMERCIAL]", (170, 30, 30)),
                                                     (new, "DreamShaper-8+LCM [H-04R]", (20, 80, 60)))):
                    im = Image.open(src).convert("RGBA")
                    bg = Image.new("RGB", im.size, (235, 232, 222))
                    bg.paste(im, (0, 0), im)
                    bg = bg.resize((ctile, ctile), Image.LANCZOS)
                    x = x0 + j * (ctile + 8)
                    comp.paste(bg, (x, y0 + clabel))
                    cd.text((x + 2, y0), f"{aid}", fill=col, font=cfont)
                    cd.text((x + 2, y0 + clabel + ctile + 4), tag, fill=col, font=cfont)
            comp_path = os.path.join(args.out_dir, "compare-sdxl-vs-ds8.png")
            comp.save(comp_path, "PNG")
            print(f"compare_sheet {comp_path} size {comp.size}", flush=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--mode", choices=["candidates", "finalize"], required=True)
    ap.add_argument("--spec", default="docs/art/gen/h04r/prompts.json")
    ap.add_argument("--model-dir", default=DEFAULT_MODEL_DIR)
    ap.add_argument("--lora-dir", default=DEFAULT_LORA_DIR)
    ap.add_argument("--raw-dir", default="/tmp/h04r_candidates")
    ap.add_argument("--out-dir", default="docs/art/gen/h04r")
    ap.add_argument("--threads", default="5")
    ap.add_argument("--only", default="", help="comma separated asset ids")
    ap.add_argument("--new-seeds", default="", help="id:s1,s2,s3,s4;id2:... (candidates mode override)")
    args = ap.parse_args()
    if args.mode == "candidates":
        cmd_candidates(args)
    else:
        cmd_finalize(args)


if __name__ == "__main__":
    main()
