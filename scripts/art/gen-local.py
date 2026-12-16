#!/usr/bin/env python3
"""H-04 local art generator (CPU, SDXL-turbo 4 steps 512x512).

Re-runnable pipeline used for docs/art/gen/h04/:

  # 1) generate 4 seed candidates per asset (single model load, keep process alive)
  python3 scripts/art/gen-local.py --mode candidates \
      --spec docs/art/gen/h04/prompts.json \
      --raw-dir /tmp/h04_candidates

  # 2) after QA picks one seed per asset (assets[].seed in prompts.json),
  #    post-process: 2x Lanczos upscale, white-bg -> transparent cutout for icons,
  #    contact sheet + manifest
  python3 scripts/art/gen-local.py --mode finalize \
      --spec docs/art/gen/h04/prompts.json \
      --raw-dir /tmp/h04_candidates \
      --out-dir docs/art/gen/h04

Model: AI-ModelScope/sdxl-turbo fp16 diffusers dir (local path via --model-dir
or H04_MODEL_DIR, default /tmp/sdxl-turbo). No GPU required; ~7.4 GB RAM peak.
"""
import argparse
import json
import os
import resource
import time
from collections import deque

import numpy as np
from PIL import Image, ImageDraw, ImageFont

DEFAULT_MODEL_DIR = os.environ.get("H04_MODEL_DIR", "/tmp/sdxl-turbo")
DEFAULT_STEPS = 4
DEFAULT_SIZE = 512
DEFAULT_GUIDANCE = 1.0
MAX_TOKENS = 77


def count_tokens(pipe, prompt):
    """SDXL uses two CLIP tokenizers; report max token count (incl. BOS/EOS)."""
    counts = []
    for tok in (pipe.tokenizer, pipe.tokenizer_2):
        ids = tok(prompt, truncation=False, add_special_tokens=True)["input_ids"]
        counts.append(len(ids))
    return max(counts)


def make_grid(paths, labels, out_path, tile=512):
    """2x2 candidate grid for visual QA."""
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
    # light edge feather: 1px erosion on the opaque side, then blur-free soften
    rgba = np.dstack([np.asarray(img.convert("RGB")), alpha])
    return Image.fromarray(rgba, "RGBA")


def clean_white_bg(img, tolerance=38):
    """Flood-remove corner-colored backdrop + near-white sticker margin, keep the
    largest foreground component, composite onto pure white. Used for pass-2
    portraits that came out as die-cut stickers on a tinted backdrop."""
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


def upscale(img, factor=2):
    w, h = img.size
    return img.resize((w * factor, h * factor), Image.LANCZOS)


def cmd_candidates(args):
    import torch
    from diffusers import StableDiffusionXLPipeline

    torch.set_num_threads(int(args.threads))
    with open(args.spec, "r", encoding="utf-8") as f:
        spec = json.load(f)
    assets = [a for a in spec["assets"] if not a.get("dropped")]
    if args.only:
        keep = set(args.only.split(","))
        assets = [a for a in assets if a["id"] in keep]
    if args.new_seeds:
        # override candidate seeds from CLI: --new-seeds "id:seed1,seed2;id2:..."
        overrides = {}
        for part in args.new_seeds.split(";"):
            if not part.strip():
                continue
            aid, seeds = part.split(":")
            overrides[aid.strip()] = [int(s) for s in seeds.split(",")]
    else:
        overrides = {}

    os.makedirs(args.raw_dir, exist_ok=True)
    t0 = time.time()
    pipe = StableDiffusionXLPipeline.from_pretrained(
        args.model_dir,
        torch_dtype=torch.bfloat16,
        variant="fp16",
        use_safetensors=True,
        add_watermarker=False,
        low_cpu_mem_usage=True,
    )
    pipe.set_progress_bar_config(disable=True)
    load_s = time.time() - t0
    print(f"load_s {load_s:.2f}", flush=True)

    for a in assets:
        prompt = a["prompt"]
        tok = count_tokens(pipe, prompt)
        if tok > MAX_TOKENS:
            raise SystemExit(f"[{a['id']}] prompt is {tok} tokens > {MAX_TOKENS}: {prompt!r}")
        seeds = overrides.get(a["id"]) or [c["seed"] for c in a.get("candidates", [])] or a.get("seeds", [])
        if not seeds:
            seeds = [a["seed"], a["seed"] + 1, a["seed"] + 2, a["seed"] + 3]
        paths, labels, cand_meta = [], [], []
        for seed in seeds:
            outp = os.path.join(args.raw_dir, f"{a['id']}__s{seed}.png")
            ts = time.time()
            g = torch.Generator(device="cpu").manual_seed(int(seed))
            image = pipe(
                prompt=prompt,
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
                "size": [image.size[0], image.size[1]],
                "gen_s": round(gen_s, 2),
                "maxrss_gb": round(rss_gb, 2),
            }
            print(json.dumps(rec, ensure_ascii=False), flush=True)
            cand_meta.append(rec)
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
        # cutout for icons (and any asset marked cutout); portraits keep pure white bg
        if a.get("post") == "clean_white":
            img = clean_white_bg(img)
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

    # contact sheet of all selected finals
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
            # checker-ish light gray so transparent icons stay visible
            bg = Image.new("RGB", im.size, (150, 160, 168))
            bg.paste(im, (0, 0), im)
            bg = bg.resize((tile, tile), Image.LANCZOS)
            sheet.paste(bg, (x, y + label_h))
            draw.text((x + 4, y + 6), aid, fill=(20, 28, 36), font=font)
        sheet_path = os.path.join(args.out_dir, "contact-sheet.png")
        sheet.save(sheet_path, "PNG")
        print(f"contact_sheet {sheet_path} size {sheet.size}", flush=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--mode", choices=["candidates", "finalize"], required=True)
    ap.add_argument("--spec", default="docs/art/gen/h04/prompts.json")
    ap.add_argument("--model-dir", default=DEFAULT_MODEL_DIR)
    ap.add_argument("--raw-dir", default="/tmp/h04_candidates")
    ap.add_argument("--out-dir", default="docs/art/gen/h04")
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
