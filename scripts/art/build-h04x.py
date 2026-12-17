#!/usr/bin/env python3
"""H-04X — 结局 / 大限 CG（4 个结局族：飞升 / 坐化 / 陨落 / 归隐）。

做法沿用 H-04C / H-03：
  - 本地 DreamShaper-8 (OpenRAIL-M) + LCM LoRA (MIT)，CPU 6 步出 768x432 底图
    （竖屏用 432x768，同像素预算原生竖构图，避免 16:9 裁切掉构图）。
  - 再用矢量层补关键元素（人物剪影 / 灯 / 剑 / 经卷 / 山门 / 炊烟），
    色值统一到 docs/art/design-tokens-v2.json 色板。
  - 后处理：裁纸边 -> LANCZOS 放大 -> 色板渐变映射 / 暗角 / 纸纹颗粒 -> 叠加矢量层 -> JPG。

全程本地，不接外部生成服务，不使用不可商用模型。

用法：
  python3 scripts/art/build-h04x.py raw [--only ascend,passing] [--force]
  python3 scripts/art/build-h04x.py compose [--only ascend] [--force]
  python3 scripts/art/build-h04x.py sheet
  python3 scripts/art/build-h04x.py all
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import os
import subprocess
import sys
import time
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "docs/art/gen/h04x"
RAW_DIR = OUT / "raw"
SVG_DIR = OUT / "layers/svg"
PNG_DIR = OUT / "layers/png"
PUBLIC_DIR = ROOT / "public/assets/endings"
MANIFEST = OUT / "manifest.json"
RUN_LOG = OUT / "run-log.json"

MODEL_DIR = Path(os.environ.get("H04X_MODEL_DIR", "/tmp/models/dreamshaper-8"))
LORA_DIR = Path(os.environ.get("H04X_LORA_DIR", "/tmp/models/lcm-lora-sdv1-5"))
CHROME = os.environ.get("H04X_CHROME", "/opt/google/chrome/chrome")

STEPS = 6
GUIDANCE = 1.5
NATIVE_LANDSCAPE = (768, 432)
NATIVE_PORTRAIT = (432, 768)

# design-tokens-v2 色板（docs/art/H-03-scenes-refresh.md 引用的 H-01 tokens 色值）
# bg.void #05070c / bg.ink #080c12 / accent.qing-deep #1e3a38 / accent.qing #4f7f78
# accent.qing-hi #7fb3a8 / accent.gold-deep #c9a86a / accent.gold #e8c98a
# accent.lamp #e0b36a / accent.cinnabar #b23b32
VOID = "#05070c"
INK = "#080c12"
QING_DEEP = "#1e3a38"
QING = "#4f7f78"
QING_HI = "#7fb3a8"
GOLD_DEEP = "#c9a86a"
GOLD = "#e8c98a"
LAMP = "#e0b36a"
CINNABAR = "#b23b32"
STEEL_D = "#3f4d51"
STEEL = "#8fa2a6"
STEEL_H = "#d5e0e1"
PAPER = "#d9cba8"
PAPER_D = "#b9a77f"

PALETTE = [
    (5, 7, 12),      # #05070c
    (8, 12, 18),     # #080c12
    (14, 28, 32),    # deep teal blend
    (30, 58, 56),    # #1e3a38
    (53, 95, 90),    # qing blend
    (79, 127, 120),  # #4f7f78
    (127, 179, 168), # #7fb3a8
    (201, 168, 106), # #c9a86a
    (224, 179, 106), # #e0b36a
    (232, 201, 138), # #e8c98a
]

STYLE = "Dark-tide storybook ink-wash, Chinese xianxia: "
NEGATIVE = (
    "text, letters, words, chinese characters, calligraphy, fake glyphs, plaque writing, "
    "book text, seal, stamp, watermark, logo, signature, UI, border, frame, "
    "people, person, human figure, face, crowd, modern buildings, neon purple, "
    "oversaturated gold, HDR, blurry, low resolution"
)

NEGATIVE_RETIRE = (
    "text, letters, words, chinese characters, calligraphy, fake glyphs, seal, stamp, watermark, logo, signature, UI, border, frame, "
    "people, person, face, crowd, temple, palace, pagoda, mansion, tower, castle, cliff, dramatic sunset, orange sky, "
    "neon purple, oversaturated gold, HDR, blurry, low resolution"
)

ITEMS = [
    {
        "key": "ascend",
        "title_zh": "飞升 / 破境成功",
        "zh_brief": "高远、留白多，人物剪影；云海、孤峰、将行的路与远山门",
        "seeds": {"landscape": 4421, "portrait": 4423},
        "vector_notes": "人物剪影、立足石、远山门（牌坊）、低雾带；统一色板 + 纸纹颗粒。",
        "prompts": {
            "landscape": STYLE + "lone mountain peak above vast sea of clouds at pale dawn, layered misty ridges fading to empty teal sky, faint warm gold glow on horizon, stone cliff ledge lower left, quiet, minimal, negative space, no text, no people",
            "portrait": STYLE + "tall pale dawn sky above vast sea of clouds, lone stone peak in lower third, layered misty ridges fading into haze, faint warm gold glow on horizon, quiet, minimal, negative space, no text, no people",
        },
    },
    {
        "key": "passing",
        "title_zh": "寿尽坐化",
        "zh_brief": "室内、灯、旧物；旧经卷、冷茶、靠墙的剑、暗处静坐的人",
        "seeds": {"landscape": 4431, "portrait": 4433},
        "vector_notes": "暗处静坐剪影、矮案、油灯、旧经卷（无字）、茶盏、靠墙长剑、地面蒲团影；暖灯作为唯一光源。",
        "prompts": {
            "landscape": STYLE + "quiet dim room at night, low wooden table, open old scroll, small clay teapot, paper lattice window, cold moonlit mist outside, deep teal shadows, stillness, painterly, no text, no people",
            "portrait": STYLE + "tall quiet dim room at night, paper lattice window above, low wooden table below, open old scroll, clay teapot, cold moonlight, deep teal shadows, stillness, painterly, no text, no people",
        },
    },
    {
        "key": "fall",
        "title_zh": "陨落 / 身死道消",
        "zh_brief": "克制、不血腥、重氛围；冷石阶、断剑、远雾里散去的影",
        "seeds": {"landscape": 4441, "portrait": 4443},
        "vector_notes": "断剑（半截钢刃/铁格/残布条）+ 散落碎刃 + 极少量青金微尘；无血、无尸体。",
        "prompts": {
            "landscape": STYLE + "cold misty mountain stone steps at dusk, wind-swept dark pines, heavy overcast clouds, faint pale cold light on horizon, wet stone, desolate stillness, restrained, painterly, no text, no people",
            "portrait": STYLE + "tall heavy overcast sky above misty mountain stone steps, wind-swept dark pines, faint pale cold light breaking through clouds, wet stone, desolate stillness, restrained, painterly, no text, no people",
        },
    },
    {
        "key": "retire",
        "title_zh": "归隐 / 寻常一世",
        "zh_brief": "山下、烟火、日常；茅屋暖窗、炊烟、归人、远山门",
        "seeds": {"landscape": 4455, "portrait": 4463},
        "negative": "retire",
        "vector_notes": "炊烟两缕、屋顶烟囱、远山脊小山门、沿村路走回的归人（扛锄）；暖窗沿用底图。",
        "prompts": {
            "landscape": STYLE + "tiny humble thatched farmhouse in quiet village at mountain foot, dusk, one warm lit window, thin cooking smoke, vegetable garden, low fence, dirt path, distant blue hills, plain, quiet, ordinary, painterly, no text, no people",
            "portrait": STYLE + "mountain-foot village at dusk, small thatched houses, warm lit windows, thin cooking smoke, winding path, small fields, low fence, tall dark misty mountains, quiet ordinary life, humble, painterly, no text, no people",
        },
    },
]

ORIENT = {
    "landscape": {"size": (1920, 1080), "native": NATIVE_LANDSCAPE, "suffix": ""},
    "portrait": {"size": (1080, 1920), "native": NATIVE_PORTRAIT, "suffix": "-portrait"},
}


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def load_json(path: Path, default):
    if path.exists():
        return json.loads(path.read_text(encoding="utf-8"))
    return default


def save_json(path: Path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def item_ids(only: str | None):
    if not only:
        return None
    return {x.strip() for x in only.split(",") if x.strip()}


def raw_path(key: str, orient: str) -> Path:
    return RAW_DIR / f"{key}-{orient}.png"


def cmd_raw(args):
    import torch
    from transformers import CLIPTokenizer
    from diffusers import StableDiffusionPipeline, LCMScheduler

    os.environ.setdefault("HF_HUB_OFFLINE", "1")
    log = load_json(RUN_LOG, {"items": {}})
    wanted = item_ids(args.only)
    items = [it for it in ITEMS if not wanted or it["key"] in wanted]
    if wanted:
        unknown = wanted - {it["key"] for it in ITEMS}
        if unknown:
            raise SystemExit(f"unknown keys: {sorted(unknown)}")

    pending = []
    for it in items:
        for orient in ("landscape", "portrait"):
            rp = raw_path(it["key"], orient)
            entry = log["items"].setdefault(f"{it['key']}-{orient}", {})
            if rp.exists() and not args.force and entry.get("raw_sha256"):
                continue
            pending.append((it, orient, rp, entry))
    if not pending:
        print("raw: nothing to do")
        return

    t0 = time.time()
    tok = CLIPTokenizer.from_pretrained(str(MODEL_DIR / "tokenizer"), local_files_only=True)
    pipe = StableDiffusionPipeline.from_pretrained(
        str(MODEL_DIR), variant="fp16", torch_dtype=torch.float32,
        safety_checker=None, feature_extractor=None,
        requires_safety_checker=False, local_files_only=True,
    )
    pipe.scheduler = LCMScheduler.from_config(pipe.scheduler.config)
    pipe.load_lora_weights(str(LORA_DIR), weight_name="pytorch_lora_weights.safetensors")
    pipe.fuse_lora()
    pipe.set_progress_bar_config(disable=True)
    pipe.enable_attention_slicing()
    print(f"model loaded in {time.time() - t0:.1f}s; pending {len(pending)}", flush=True)
    RAW_DIR.mkdir(parents=True, exist_ok=True)

    for it, orient, rp, entry in pending:
        prompt = it["prompts"][orient]
        ntok = len(tok(prompt, truncation=False)["input_ids"])
        if ntok > 77:
            raise SystemExit(f"{it['key']}-{orient} prompt too long: {ntok} tokens")
        w, h = ORIENT[orient]["native"]
        seed = it["seeds"][orient]
        t0 = time.time()
        img = pipe(
            prompt=prompt,
            negative_prompt=NEGATIVE,
            num_inference_steps=STEPS,
            guidance_scale=GUIDANCE,
            width=w, height=h,
            generator=torch.Generator("cpu").manual_seed(seed),
        ).images[0]
        elapsed = round(time.time() - t0, 2)
        img.save(rp)
        entry.update({
            "key": it["key"], "orient": orient,
            "raw_path": str(rp.relative_to(ROOT)),
            "raw_sha256": sha256_file(rp),
            "seed": seed, "steps": STEPS, "guidance_scale": GUIDANCE,
            "scheduler": "LCMScheduler (LCM LoRA fused)", "sampler": "LCM",
            "native_width": w, "native_height": h,
            "prompt": prompt, "prompt_tokens": ntok,
            "negative_prompt": NEGATIVE,
            "elapsed_sec": elapsed,
            "generated_at": datetime.now(timezone.utc).isoformat(),
        })
        save_json(RUN_LOG, log)
        print(f"✓ raw {it['key']}-{orient} · {elapsed}s · {ntok} tok · seed {seed}", flush=True)

    log["environment"] = {
        "tool": "local diffusion (PyTorch CPU + HuggingFace diffusers + LCM LoRA)",
        "model": "DreamShaper-8 (Lykon/dreamshaper-8, license creativeml-openrail-m, fp16 weights, fp32 CPU load)",
        "lora": "LCM LoRA (latent-consistency/lcm-lora-sdv1-5, MIT)",
        "model_source": "hf-mirror.com/Lykon/dreamshaper-8 + hf-mirror.com/latent-consistency/lcm-lora-sdv1-5",
        "torch": torch.__version__, "device": "cpu", "cpu_count": os.cpu_count(),
        "steps": STEPS, "guidance_scale": GUIDANCE, "scheduler": "LCMScheduler",
        "native_landscape": "768x432", "native_portrait": "432x768",
        "no_external_services": True,
        "generated_at": datetime.now(timezone.utc).isoformat(),
    }
    save_json(RUN_LOG, log)



# ============================================================ vector motifs
DEFS = f'''
<linearGradient id="gRobe" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#0d171b"/><stop offset="1" stop-color="#05090d"/>
</linearGradient>
<linearGradient id="gRim" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="{GOLD}" stop-opacity=".9"/>
  <stop offset=".55" stop-color="{QING_HI}" stop-opacity=".45"/>
  <stop offset="1" stop-color="{QING_HI}" stop-opacity="0"/>
</linearGradient>
<linearGradient id="gRimLamp" x1="1" y1="0" x2="0" y2="0">
  <stop offset="0" stop-color="{LAMP}" stop-opacity=".72"/>
  <stop offset="1" stop-color="{GOLD_DEEP}" stop-opacity=".1"/>
</linearGradient>
<linearGradient id="gSteel" x1="0" y1="0" x2="1" y2="0">
  <stop offset="0" stop-color="#2c383c"/><stop offset=".55" stop-color="#5d7176"/><stop offset="1" stop-color="#8fa2a5"/>
</linearGradient>
<linearGradient id="gScabbard" x1="0" y1="0" x2="1" y2="0">
  <stop offset="0" stop-color="#070d11"/><stop offset=".65" stop-color="#132327"/><stop offset="1" stop-color="#27434a"/>
</linearGradient>
<linearGradient id="gPaper" x1="0" y1="0" x2="1" y2="0">
  <stop offset="0" stop-color="#5d5949"/><stop offset=".35" stop-color="#968a6b"/><stop offset=".72" stop-color="#b7a983"/><stop offset="1" stop-color="#7e755f"/>
</linearGradient>
<linearGradient id="gWood" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#33261b"/><stop offset="1" stop-color="#120e0a"/>
</linearGradient>
<radialGradient id="gLampGlow" cx=".5" cy=".5" r=".5">
  <stop offset="0" stop-color="#ffe9bd" stop-opacity=".72"/>
  <stop offset=".2" stop-color="{LAMP}" stop-opacity=".44"/>
  <stop offset=".55" stop-color="{GOLD_DEEP}" stop-opacity=".15"/>
  <stop offset="1" stop-color="{GOLD_DEEP}" stop-opacity="0"/>
</radialGradient>
<linearGradient id="gMist" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="{QING_HI}" stop-opacity="0"/>
  <stop offset=".5" stop-color="{QING_HI}" stop-opacity=".14"/>
  <stop offset="1" stop-color="{QING_HI}" stop-opacity="0"/>
</linearGradient>
<radialGradient id="gSmoke" cx=".5" cy=".5" r=".5">
  <stop offset="0" stop-color="#d7ddd2" stop-opacity=".55"/>
  <stop offset=".35" stop-color="#b9c4bd" stop-opacity=".34"/>
  <stop offset=".7" stop-color="#9fb0ab" stop-opacity=".12"/>
  <stop offset="1" stop-color="#9fb0ab" stop-opacity="0"/>
</radialGradient>
<linearGradient id="gWindow" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#ffe4aa"/><stop offset=".55" stop-color="{LAMP}"/><stop offset="1" stop-color="#b97a3c"/>
</linearGradient>
<filter id="fBlur1" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.2"/></filter>
<filter id="fBlur2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.4"/></filter>
<filter id="fBlur4" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="4.5"/></filter>
'''

def svg(w, h, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">\n<defs>{DEFS}</defs>\n{body}\n</svg>\n'

def render(svg_text, out_png, w, h, bg="00000000"):
    Path(out_png).parent.mkdir(parents=True, exist_ok=True)
    sp = Path(str(out_png)+'.svg'); sp.write_text(svg_text, encoding='utf-8')
    cmd=[CHROME,"--headless=new","--no-sandbox","--disable-gpu","--hide-scrollbars",
         f"--window-size={w},{h}","--force-device-scale-factor=1",
         f"--default-background-color={bg}","--disable-dev-shm-usage",
         "--user-data-dir=/tmp/h04x-chrome", f"--screenshot={out_png}", sp.as_uri()]
    r=subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=120)
    if r.returncode!=0 or not Path(out_png).exists():
        raise RuntimeError(r.stderr.decode()[-800:])
    return Image.open(out_png).convert("RGBA")

def glow(cx, cy, r, extra=""):
    return f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="url(#gLampGlow)" {extra}/>'

# ---------------- figures ----------------
def figure_stand(x, y, h, rim="gRim", facing=1, opacity=1.0, sword=True, wind=1, slim=0.88):
    """Standing robed figure, back-three-quarter view, facing right (facing=1) or left (-1)."""
    fl = f'scale({-facing},1)' if facing < 0 else ''
    p = []
    # ground shadow
    p.append(f'<ellipse cx="0.02" cy="0.012" rx="0.30" ry="0.028" fill="#03070a" opacity=".55"/>')
    # ribbon / hair streamers (behind)
    p.append('<path d="M 0.018 -0.946 C 0.09 -0.962 0.155 -0.932 0.205 -0.872 C 0.245 -0.822 0.268 -0.772 0.292 -0.722 C 0.242 -0.782 0.195 -0.836 0.132 -0.878 C 0.088 -0.906 0.052 -0.918 0.016 -0.922 Z" fill="#0a1317"/>')
    p.append('<path d="M 0.012 -0.932 C 0.072 -0.942 0.128 -0.912 0.170 -0.858 C 0.142 -0.892 0.102 -0.916 0.012 -0.915 Z" fill="#0b1519" opacity=".88"/>')
    # robe body
    p.append('<path d="M -0.055 -0.845 C -0.102 -0.825 -0.146 -0.788 -0.162 -0.735 C -0.177 -0.67 -0.187 -0.58 -0.197 -0.48 C -0.212 -0.34 -0.238 -0.16 -0.275 0.006 C -0.17 0.022 -0.06 0.008 0.03 0.014 C 0.125 0.02 0.225 0.014 0.315 -0.012 C 0.272 -0.16 0.236 -0.34 0.216 -0.48 C 0.201 -0.58 0.186 -0.67 0.166 -0.735 C 0.15 -0.788 0.104 -0.825 0.055 -0.845 Z" fill="url(#gRobe)"/>')
    # right sleeve
    p.append('<path d="M 0.10 -0.792 C 0.17 -0.772 0.226 -0.72 0.246 -0.658 C 0.262 -0.60 0.248 -0.53 0.216 -0.47 C 0.202 -0.53 0.176 -0.60 0.146 -0.66 C 0.12 -0.72 0.09 -0.76 0.06 -0.792 Z" fill="#0b1418"/>')
    # left sleeve
    p.append('<path d="M -0.10 -0.792 C -0.16 -0.762 -0.19 -0.70 -0.196 -0.63 C -0.202 -0.56 -0.186 -0.50 -0.166 -0.46 C -0.156 -0.53 -0.14 -0.61 -0.115 -0.67 C -0.095 -0.72 -0.07 -0.76 -0.045 -0.792 Z" fill="#0a1216"/>')
    # sash
    p.append('<path d="M -0.182 -0.565 C -0.08 -0.545 0.06 -0.545 0.196 -0.565 L 0.202 -0.512 C 0.06 -0.494 -0.08 -0.494 -0.188 -0.512 Z" fill="#16282d"/>')
    p.append('<path d="M 0.04 -0.545 C 0.16 -0.535 0.29 -0.455 0.37 -0.365 C 0.27 -0.425 0.155 -0.478 0.035 -0.505 Z" fill="#101d21"/>')
    # robe folds
    p.append('<path d="M -0.10 -0.50 C -0.13 -0.34 -0.17 -0.16 -0.20 0.0" stroke="#182a2e" stroke-width="0.008" fill="none" opacity=".55"/>')
    p.append('<path d="M 0.02 -0.50 C 0.05 -0.34 0.09 -0.15 0.12 0.01" stroke="#182a2e" stroke-width="0.007" fill="none" opacity=".45"/>')
    p.append('<path d="M 0.12 -0.50 C 0.15 -0.34 0.20 -0.16 0.24 -0.01" stroke="#1b3035" stroke-width="0.007" fill="none" opacity=".5"/>')
    # head + topknot
    p.append('<ellipse cx="0.006" cy="-0.895" rx="0.056" ry="0.065" fill="#0a1216"/>')
    p.append('<ellipse cx="-0.008" cy="-0.974" rx="0.031" ry="0.027" fill="#0a1216"/>')
    p.append('<path d="M -0.048 -0.968 L 0.033 -0.980" stroke="#2c4044" stroke-width="0.009" stroke-linecap="round"/>')
    # rim light
    p.append(f'<path d="M 0.032 -0.953 C 0.065 -0.935 0.068 -0.86 0.046 -0.833" stroke="url(#{rim})" stroke-width="0.009" fill="none" stroke-linecap="round"/>')
    p.append(f'<path d="M 0.075 -0.80 C 0.165 -0.778 0.228 -0.72 0.25 -0.655 C 0.258 -0.605 0.25 -0.55 0.238 -0.50" stroke="url(#{rim})" stroke-width="0.011" fill="none" stroke-linecap="round"/>')
    p.append(f'<path d="M 0.206 -0.475 C 0.232 -0.34 0.266 -0.16 0.306 -0.018" stroke="{QING_HI}" stroke-width="0.008" fill="none" opacity=".34"/>')
    # sword (sheathed, held low in right hand)
    if sword:
        hx, hy = 0.228, -0.492
        dx, dy = 0.205, 0.445
        L = math.hypot(dx, dy); ux, uy = dx/L, dy/L; px, py = -uy, ux
        def pt(t, o):
            return (hx + ux*t + px*o, hy + uy*t + py*o)
        a=pt(-0.10, 0.010); b=pt(-0.10, -0.010); c=pt(0.50, -0.015); d=pt(0.50, 0.015)
        p.append(f'<path d="M {a[0]:.3f} {a[1]:.3f} L {b[0]:.3f} {b[1]:.3f} L {c[0]:.3f} {c[1]:.3f} L {d[0]:.3f} {d[1]:.3f} Z" fill="url(#gScabbard)" stroke="#04080b" stroke-width="0.004"/>')
        # guard
        g1=pt(0.045, 0.055); g2=pt(0.045, -0.055)
        p.append(f'<path d="M {g1[0]:.3f} {g1[1]:.3f} L {g2[0]:.3f} {g2[1]:.3f}" stroke="{QING_HI}" stroke-width="0.016" stroke-linecap="round" opacity=".85"/>')
        p.append(f'<path d="M {g1[0]:.3f} {g1[1]:.3f} L {g2[0]:.3f} {g2[1]:.3f}" stroke="{GOLD_DEEP}" stroke-width="0.006" stroke-linecap="round"/>')
        # grip
        gp=pt(-0.10, 0); p.append(f'<circle cx="{gp[0]:.3f}" cy="{gp[1]:.3f}" r="0.018" fill="{GOLD_DEEP}" stroke="#0a0f12" stroke-width="0.004"/>')
        for t in (-0.06,-0.03,0.0,0.03):
            q1=pt(t, 0.012); q2=pt(t+0.012, -0.012)
            p.append(f'<line x1="{q1[0]:.3f}" y1="{q1[1]:.3f}" x2="{q2[0]:.3f}" y2="{q2[1]:.3f}" stroke="#31464b" stroke-width="0.004"/>')
        # chape
        c1=pt(0.47, 0.018); c2=pt(0.47, -0.018)
        p.append(f'<line x1="{c1[0]:.3f}" y1="{c1[1]:.3f}" x2="{c2[0]:.3f}" y2="{c2[1]:.3f}" stroke="{GOLD_DEEP}" stroke-width="0.012" opacity=".8"/>')
        # tassel
        ts=pt(-0.12, 0)
        p.append(f'<path d="M {ts[0]:.3f} {ts[1]:.3f} C {ts[0]+0.03:.3f} {ts[1]+0.05:.3f} {ts[0]+0.02:.3f} {ts[1]+0.12:.3f} {ts[0]+0.07:.3f} {ts[1]+0.16:.3f}" stroke="#8b3d34" stroke-width="0.008" fill="none" stroke-linecap="round" opacity=".8"/>')
    tr = f'translate({x:.1f},{y:.1f}) scale({h*facing if facing>0 else h},{h})'
    # if facing<0, mirror inside group instead so x is not negated in translate
    tr = f'translate({x:.1f},{y:.1f}) scale({h},{h})'
    inner = f'<g transform="scale({(-slim if facing<0 else slim):.3f},1)">' + ''.join(p) + '</g>'
    return f'<g transform="{tr}" opacity="{opacity}">{inner}</g>'


def figure_sit(x, y, h, rim="gRimLamp", facing=1, opacity=1.0):
    p = []
    p.append('<ellipse cx="0.02" cy="0.006" rx="0.44" ry="0.035" fill="#02060a" opacity=".6"/>')
    # legs / cross-legged base
    p.append('<path d="M -0.34 0 C -0.385 -0.065 -0.365 -0.155 -0.285 -0.215 C -0.20 -0.27 -0.12 -0.30 -0.02 -0.30 C 0.10 -0.30 0.22 -0.262 0.30 -0.202 C 0.372 -0.142 0.392 -0.062 0.35 0 Z" fill="url(#gRobe)"/>')
    # torso with shoulders and neck
    p.append('<path d="M -0.17 -0.19 C -0.212 -0.32 -0.216 -0.48 -0.186 -0.62 C -0.172 -0.68 -0.152 -0.722 -0.122 -0.752 C -0.088 -0.778 -0.066 -0.792 -0.060 -0.825 L 0.060 -0.825 C 0.066 -0.792 0.088 -0.778 0.122 -0.752 C 0.152 -0.722 0.172 -0.68 0.186 -0.62 C 0.216 -0.48 0.212 -0.32 0.17 -0.19 Z" fill="url(#gRobe)"/>')
    # sleeves / arms resting in lap
    p.append('<path d="M -0.150 -0.735 C -0.248 -0.635 -0.276 -0.47 -0.222 -0.335 C -0.182 -0.276 -0.12 -0.25 -0.06 -0.262 C -0.118 -0.365 -0.132 -0.49 -0.098 -0.61 Z" fill="#0a1418"/>')
    p.append('<path d="M 0.150 -0.735 C 0.248 -0.635 0.276 -0.47 0.222 -0.335 C 0.182 -0.276 0.12 -0.25 0.06 -0.262 C 0.118 -0.365 0.132 -0.49 0.098 -0.61 Z" fill="#0b1519"/>')
    # hands / cuffs in lap
    p.append('<path d="M -0.075 -0.26 C -0.04 -0.285 0.04 -0.285 0.075 -0.26 C 0.04 -0.235 -0.04 -0.235 -0.075 -0.26 Z" fill="#101b1f"/>')
    p.append('<path d="M -0.045 -0.255 C -0.02 -0.272 0.02 -0.272 0.045 -0.255" stroke="#24383d" stroke-width="0.007" fill="none" opacity=".8"/>')
    # head bowed slightly, topknot
    p.append('<ellipse cx="0.016" cy="-0.905" rx="0.054" ry="0.062" fill="#0a1216" transform="rotate(7 0.016 -0.905)"/>')
    p.append('<ellipse cx="0.008" cy="-0.979" rx="0.029" ry="0.025" fill="#0a1216"/>')
    p.append('<path d="M -0.022 -0.973 L 0.040 -0.984" stroke="#2c4044" stroke-width="0.008" stroke-linecap="round"/>')
    # robe folds
    p.append('<path d="M -0.10 -0.20 C -0.17 -0.14 -0.24 -0.08 -0.28 -0.02" stroke="#182a2e" stroke-width="0.008" fill="none" opacity=".5"/>')
    p.append('<path d="M 0.10 -0.20 C 0.17 -0.14 0.24 -0.08 0.28 -0.02" stroke="#182a2e" stroke-width="0.008" fill="none" opacity=".5"/>')
    p.append('<path d="M 0.0 -0.56 C 0.02 -0.42 0.03 -0.30 0.02 -0.20" stroke="#182a2e" stroke-width="0.007" fill="none" opacity=".4"/>')
    p.append('<path d="M -0.085 -0.60 C -0.10 -0.50 -0.115 -0.40 -0.125 -0.31" stroke="#1c3035" stroke-width="0.007" fill="none" opacity=".45"/>')
    # cool rim from window on left
    p.append(f'<path d="M -0.030 -0.955 C -0.062 -0.930 -0.064 -0.878 -0.050 -0.848" stroke="{QING_HI}" stroke-width="0.008" fill="none" stroke-linecap="round" opacity=".38"/>')
    p.append(f'<path d="M -0.110 -0.752 C -0.170 -0.68 -0.205 -0.58 -0.205 -0.50" stroke="{QING_HI}" stroke-width="0.009" fill="none" stroke-linecap="round" opacity=".26"/>')
    # warm rim from lamp on right
    p.append(f'<path d="M 0.048 -0.955 C 0.080 -0.928 0.084 -0.875 0.068 -0.846" stroke="url(#{rim})" stroke-width="0.010" fill="none" stroke-linecap="round"/>')
    p.append(f'<path d="M 0.120 -0.752 C 0.186 -0.66 0.212 -0.50 0.196 -0.345 C 0.190 -0.295 0.174 -0.258 0.152 -0.235" stroke="url(#{rim})" stroke-width="0.013" fill="none" stroke-linecap="round"/>')
    p.append(f'<path d="M 0.245 -0.225 C 0.335 -0.175 0.382 -0.105 0.352 -0.015" stroke="url(#{rim})" stroke-width="0.012" fill="none" stroke-linecap="round" opacity=".62"/>')
    tr = f'translate({x:.1f},{y:.1f}) scale({h},{h})'
    inner = f'<g transform="scale({-1 if facing<0 else 1},1)">' + ''.join(p) + '</g>'
    return f'<g transform="{tr}" opacity="{opacity}">{inner}</g>'


def figure_kneel(x, y, h, rim="gRim", facing=1, opacity=0.62, blur="fBlur1"):
    p = []
    p.append('<path d="M -0.30 0 C -0.345 -0.095 -0.30 -0.235 -0.18 -0.34 C -0.115 -0.40 -0.095 -0.50 -0.035 -0.585 C 0.005 -0.665 0.065 -0.705 0.125 -0.685 C 0.19 -0.655 0.215 -0.565 0.18 -0.485 C 0.15 -0.41 0.135 -0.325 0.20 -0.245 C 0.285 -0.165 0.33 -0.08 0.32 0 Z" fill="url(#gRobe)"/>')
    p.append('<ellipse cx="0.135" cy="-0.625" rx="0.058" ry="0.062" fill="#0a1216" transform="rotate(18 0.135 -0.625)"/>')
    p.append('<ellipse cx="0.095" cy="-0.692" rx="0.028" ry="0.024" fill="#0a1216"/>')
    p.append(f'<path d="M 0.175 -0.665 C 0.205 -0.63 0.208 -0.585 0.19 -0.55" stroke="url(#{rim})" stroke-width="0.011" fill="none" opacity=".7"/>')
    p.append(f'<path d="M 0.135 -0.44 C 0.195 -0.36 0.25 -0.28 0.275 -0.19" stroke="url(#{rim})" stroke-width="0.010" fill="none" opacity=".42"/>')
    tr = f'translate({x:.1f},{y:.1f}) scale({h},{h})'
    inner = f'<g transform="scale({-1 if facing<0 else 1},1)">' + ''.join(p) + '</g>'
    return f'<g filter="url(#{blur})"><g transform="{tr}" opacity="{opacity}">{inner}</g></g>'


def figure_walk(x, y, h, rim="gRimLamp", facing=1, opacity=1.0, hoe=True):
    p = []
    p.append('<ellipse cx="0.02" cy="0.012" rx="0.30" ry="0.028" fill="#03070a" opacity=".5"/>')
    # slight forward lean via rotate
    p.append('<path d="M -0.06 -0.835 C -0.11 -0.81 -0.155 -0.77 -0.17 -0.715 C -0.185 -0.65 -0.19 -0.57 -0.195 -0.47 C -0.215 -0.33 -0.25 -0.16 -0.30 0.005 C -0.18 0.022 -0.07 0.008 0.02 0.012 C 0.12 0.018 0.23 0.012 0.33 -0.015 C 0.28 -0.15 0.23 -0.31 0.20 -0.45 C 0.18 -0.55 0.165 -0.65 0.145 -0.72 C 0.13 -0.775 0.095 -0.815 0.05 -0.835 Z" fill="url(#gRobe)"/>')
    # sleeve
    p.append('<path d="M 0.09 -0.79 C 0.16 -0.77 0.215 -0.715 0.235 -0.65 C 0.25 -0.59 0.238 -0.52 0.205 -0.46 C 0.19 -0.52 0.165 -0.59 0.135 -0.65 C 0.11 -0.71 0.08 -0.755 0.05 -0.79 Z" fill="#0b1418"/>')
    # split hem for stride
    p.append('<path d="M 0.02 -0.10 L 0.055 0.012 L -0.02 0.008 Z" fill="#05090d"/>')
    # head + bun
    p.append('<ellipse cx="0.005" cy="-0.885" rx="0.054" ry="0.062" fill="#0a1216"/>')
    p.append('<ellipse cx="-0.01" cy="-0.96" rx="0.030" ry="0.026" fill="#0a1216"/>')
    p.append(f'<path d="M 0.03 -0.94 C 0.062 -0.922 0.066 -0.852 0.044 -0.825" stroke="url(#{rim})" stroke-width="0.009" fill="none" stroke-linecap="round"/>')
    p.append(f'<path d="M 0.07 -0.79 C 0.155 -0.768 0.216 -0.715 0.238 -0.65 C 0.246 -0.60 0.238 -0.545 0.226 -0.495" stroke="url(#{rim})" stroke-width="0.011" fill="none" stroke-linecap="round"/>')
    p.append(f'<path d="M 0.196 -0.45 C 0.224 -0.31 0.264 -0.15 0.316 -0.018" stroke="{LAMP}" stroke-width="0.008" fill="none" opacity=".32"/>')
    if hoe:
        # hoe pole over right shoulder, head up-back
        p.append(f'<path d="M 0.15 -0.47 L 0.50 -0.99" stroke="#2c2118" stroke-width="0.022" stroke-linecap="round"/>')
        p.append(f'<path d="M 0.15 -0.47 L 0.50 -0.99" stroke="#6b5236" stroke-width="0.009" stroke-linecap="round" opacity=".8"/>')
        p.append(f'<path d="M 0.46 -0.99 L 0.58 -0.93 L 0.57 -0.905 L 0.45 -0.955 Z" fill="{STEEL}" stroke="#0a0f12" stroke-width="0.005"/>')
        p.append(f'<path d="M 0.50 -0.97 L 0.57 -0.925" stroke="{STEEL_H}" stroke-width="0.006" opacity=".7"/>')
    tr = f'translate({x:.1f},{y:.1f}) scale({h},{h})'
    inner = f'<g transform="scale({-1 if facing<0 else 1},1)">' + ''.join(p) + '</g>'
    return f'<g transform="{tr}" opacity="{opacity}">{inner}</g>'


# ---------------- props ----------------
def mountain_gate(x, y, w, color="#0b1a1f", opacity=0.68, blur="fBlur1", rim=QING_HI):
    """Three-bay stone paifang / mountain gate silhouette. (x,y)=ground center, w=overall width."""
    p = []
    # stone steps
    p.append(f'<path d="M -0.60 0 L 0.60 0 L 0.52 -0.050 L -0.52 -0.050 Z" fill="{color}"/>')
    p.append(f'<path d="M -0.52 -0.050 L 0.52 -0.050 L 0.45 -0.098 L -0.45 -0.098 Z" fill="{color}"/>')
    # pillars + plinths
    for px in (-0.42, -0.15, 0.15, 0.42):
        p.append(f'<rect x="{px-0.036:.3f}" y="-0.46" width="0.072" height="0.38" fill="{color}"/>')
        p.append(f'<rect x="{px-0.058:.3f}" y="-0.105" width="0.116" height="0.045" fill="{color}"/>')
    # heavy crossbeams + blank plaque
    p.append(f'<rect x="-0.56" y="-0.515" width="1.12" height="0.062" fill="{color}"/>')
    p.append(f'<rect x="-0.48" y="-0.385" width="0.96" height="0.052" fill="{color}"/>')
    p.append(f'<rect x="-0.135" y="-0.435" width="0.270" height="0.115" fill="{color}" opacity=".88"/>')
    # central roof (thick, upturned eaves)
    p.append(f'<path d="M -0.46 -0.505 C -0.36 -0.585 -0.24 -0.655 0 -0.700 C 0.24 -0.655 0.36 -0.585 0.46 -0.505 C 0.40 -0.465 0.30 -0.445 0.16 -0.440 L -0.16 -0.440 C -0.30 -0.445 -0.40 -0.465 -0.46 -0.505 Z" fill="{color}"/>')
    p.append(f'<path d="M -0.47 -0.500 C -0.545 -0.525 -0.585 -0.565 -0.600 -0.610 C -0.555 -0.575 -0.510 -0.545 -0.445 -0.525 Z" fill="{color}"/>')
    p.append(f'<path d="M 0.47 -0.500 C 0.545 -0.525 0.585 -0.565 0.600 -0.610 C 0.555 -0.575 0.510 -0.545 0.445 -0.525 Z" fill="{color}"/>')
    p.append(f'<path d="M -0.13 -0.690 L 0.13 -0.690 L 0.15 -0.718 L -0.15 -0.718 Z" fill="{color}"/>')
    # side roofs
    p.append(f'<path d="M -0.28 -0.475 C -0.38 -0.535 -0.50 -0.575 -0.625 -0.585 C -0.585 -0.545 -0.560 -0.505 -0.545 -0.455 L -0.28 -0.430 Z" fill="{color}"/>')
    p.append(f'<path d="M 0.28 -0.475 C 0.38 -0.535 0.50 -0.575 0.625 -0.585 C 0.585 -0.545 0.560 -0.505 0.545 -0.455 L 0.28 -0.430 Z" fill="{color}"/>')
    # subtle rim on roof
    p.append(f'<path d="M -0.44 -0.515 C -0.34 -0.590 -0.23 -0.652 0 -0.695 C 0.23 -0.652 0.34 -0.590 0.44 -0.515" stroke="{rim}" stroke-width="0.012" fill="none" opacity=".50"/>')
    p.append(f'<path d="M -0.56 -0.515 L 0.56 -0.515" stroke="{rim}" stroke-width="0.010" opacity=".38"/>')
    tr = f'translate({x:.1f},{y:.1f}) scale({w},{w})'
    inner = f'<g transform="{tr}">{ "".join(p) }</g>'
    if blur:
        return f'<g filter="url(#{blur})" opacity="{opacity}">{inner}</g>'
    return f'<g opacity="{opacity}">{inner}</g>'


def oil_lamp(x, y, h, glow_r=None):
    """Desk oil lamp with paper shade. (x,y)=base bottom center."""
    p = []
    if glow_r is None:
        glow_r = h * 3.4
    # warm pool on table
    p.append(f'<ellipse cx="0" cy="{0.02*h:.1f}" rx="{h*1.55:.1f}" ry="{h*0.28:.1f}" fill="{LAMP}" opacity=".10"/>')
    p.append(glow(x, y - 0.56*h, glow_r))
    p.append('<ellipse cx="0" cy="-0.012" rx="0.27" ry="0.052" fill="#0c1215"/>')
    p.append('<path d="M -0.27 -0.012 C -0.27 -0.055 -0.16 -0.085 0 -0.085 C 0.16 -0.085 0.27 -0.055 0.27 -0.012 C 0.20 0.022 -0.20 0.022 -0.27 -0.012 Z" fill="#1a2426" stroke="#05090c" stroke-width="0.008"/>')
    p.append('<path d="M -0.20 -0.025 C -0.12 -0.05 0.12 -0.05 0.20 -0.025" stroke="#3d5155" stroke-width="0.010" fill="none" opacity=".6"/>')
    # stem
    p.append('<path d="M -0.055 -0.07 C -0.045 -0.18 -0.040 -0.24 -0.035 -0.30 L 0.035 -0.30 C 0.040 -0.24 0.045 -0.18 0.055 -0.07 Z" fill="#182224" stroke="#05090c" stroke-width="0.006"/>')
    p.append('<ellipse cx="0" cy="-0.30" rx="0.115" ry="0.028" fill="#223034" stroke="#05090c" stroke-width="0.006"/>')
    p.append('<path d="M -0.09 -0.305 C -0.04 -0.325 0.04 -0.325 0.09 -0.305" stroke="{GOLD_DEEP}" stroke-width="0.009" fill="none" opacity=".55"/>')
    # shade frame
    p.append('<path d="M -0.155 -0.31 L -0.245 -0.72 L 0.245 -0.72 L 0.155 -0.31 Z" fill="#3a2c1c" fill-opacity=".82" stroke="#0a0f11" stroke-width="0.010"/>')
    p.append('<path d="M -0.245 -0.72 L -0.275 -0.77 L 0.275 -0.77 L 0.245 -0.72 Z" fill="#141c1e" stroke="#05090c" stroke-width="0.008"/>')
    p.append('<ellipse cx="0" cy="-0.77" rx="0.075" ry="0.022" fill="#1b2628" stroke="#05090c" stroke-width="0.006"/>')
    p.append('<circle cx="0" cy="-0.807" r="0.022" fill="#1b2628" stroke="#05090c" stroke-width="0.006"/>')
    # ribs
    for rx in (-0.10, 0.0, 0.10):
        p.append(f'<path d="M {rx*0.64:.3f} -0.32 L {rx*1.0:.3f} -0.71" stroke="#0b1113" stroke-width="0.010" opacity=".85"/>')
    p.append('<path d="M -0.20 -0.52 L 0.20 -0.52" stroke="#0b1113" stroke-width="0.008" opacity=".7"/>')
    # inner glow + flame
    p.append('<ellipse cx="0" cy="-0.50" rx="0.095" ry="0.12" fill="#ffdf9f" opacity=".32"/>')
    p.append('<ellipse cx="0" cy="-0.50" rx="0.055" ry="0.085" fill="#ffe9bd" opacity=".5"/>')
    p.append('<path d="M 0 -0.405 C -0.045 -0.47 -0.038 -0.535 0 -0.60 C 0.038 -0.535 0.045 -0.47 0 -0.405 Z" fill="#fff0c8"/>')
    p.append('<path d="M 0 -0.435 C -0.022 -0.478 -0.018 -0.52 0 -0.558 C 0.018 -0.52 0.022 -0.478 0 -0.435 Z" fill="#ffc46e"/>')
    tr = f'translate({x:.1f},{y:.1f}) scale({h},{h})'
    return f'<g transform="{tr}">{ "".join(p) }</g>'


def scroll(cx, cy, w, angle=0, lean_lit=0.0):
    """Unrolled handscroll on a table, centered (cx,cy), width w (height ~0.34w)."""
    h = w * 0.34
    p = []
    # soft contact shadow
    p.append(f'<ellipse cx="0" cy="{h*0.22:.1f}" rx="{w*0.52:.1f}" ry="{h*0.30:.1f}" fill="#02060a" opacity=".38"/>')
    # paper sheet with slightly curved edges
    p.append(f'<path d="M {-w*0.44:.1f} {-h*0.42:.1f} C {-w*0.15:.1f} {-h*0.50:.1f} {w*0.15:.1f} {-h*0.46:.1f} {w*0.44:.1f} {-h*0.44:.1f} L {w*0.44:.1f} {h*0.40:.1f} C {w*0.15:.1f} {h*0.48:.1f} {-w*0.15:.1f} {h*0.44:.1f} {-w*0.44:.1f} {h*0.44:.1f} Z" fill="url(#gPaper)" stroke="#2a2620" stroke-width="{max(1.0,w*0.004):.1f}"/>')
    # paper shading overlay (lit from right)
    p.append(f'<path d="M 0 -0.47 L {w*0.44:.1f} -0.44 L {w*0.44:.1f} {h*0.40:.1f} L 0 {h*0.45:.1f} Z" fill="{LAMP}" opacity="{0.10+0.12*max(0,lean_lit):.2f}"/>')
    # ruled columns (no glyphs)
    cols = 11
    for i in range(cols):
        x = -w*0.38 + i * (w*0.76/(cols-1))
        p.append(f'<line x1="{x:.1f}" y1="{-h*0.34:.1f}" x2="{x:.1f}" y2="{h*0.34:.1f}" stroke="#3b352b" stroke-width="{max(0.8,w*0.003):.1f}" opacity=".22"/>')
    # two faint horizontal guide lines
    for yy in (-h*0.30, h*0.30):
        p.append(f'<line x1="{-w*0.40:.1f}" y1="{yy:.1f}" x2="{w*0.40:.1f}" y2="{yy:.1f}" stroke="#3b352b" stroke-width="{max(0.8,w*0.003):.1f}" opacity=".18"/>')
    # a small ink wash blot / dry-brush stroke, abstract
    p.append(f'<path d="M {-w*0.30:.1f} {h*0.10:.1f} C {-w*0.16:.1f} {-h*0.04:.1f} {-w*0.06:.1f} {h*0.16:.1f} {w*0.04:.1f} {h*0.02:.1f}" stroke="#2f2a22" stroke-width="{max(1.0,w*0.006):.1f}" fill="none" opacity=".30" stroke-linecap="round"/>')
    # rollers (left/right)
    for sx in (-1, 1):
        rx = sx * w * 0.455
        p.append(f'<rect x="{rx - w*0.028:.1f}" y="{-h*0.60:.1f}" width="{w*0.056:.1f}" height="{h*1.20:.1f}" rx="{w*0.024:.1f}" fill="url(#gWood)" stroke="#05090c" stroke-width="{max(1.0,w*0.004):.1f}"/>')
        p.append(f'<rect x="{rx - w*0.034:.1f}" y="{-h*0.66:.1f}" width="{w*0.068:.1f}" height="{h*0.10:.1f}" rx="{w*0.03:.1f}" fill="{GOLD_DEEP}" opacity=".72"/>')
        p.append(f'<rect x="{rx - w*0.034:.1f}" y="{h*0.56:.1f}" width="{w*0.068:.1f}" height="{h*0.10:.1f}" rx="{w*0.03:.1f}" fill="{GOLD_DEEP}" opacity=".72"/>')
        p.append(f'<line x1="{rx - w*0.016:.1f}" y1="{-h*0.54:.1f}" x2="{rx - w*0.016:.1f}" y2="{h*0.54:.1f}" stroke="#5c4630" stroke-width="{max(0.8,w*0.004):.1f}" opacity=".5"/>')
    # ribbon tie hanging from left roller
    p.append(f'<path d="M {-w*0.455:.1f} {h*0.10:.1f} C {-w*0.50:.1f} {h*0.34:.1f} {-w*0.46:.1f} {h*0.56:.1f} {-w*0.52:.1f} {h*0.76:.1f}" stroke="#7d3a32" stroke-width="{max(1.6,w*0.012):.1f}" fill="none" stroke-linecap="round" opacity=".8"/>')
    tr = f'translate({cx:.1f},{cy:.1f}) rotate({angle})'
    return f'<g transform="{tr}">{ "".join(p) }</g>'


def sword_lean(x, y, h, angle=12):
    """Sheathed sword leaning against a wall. (x,y)=tip on floor, h=full length."""
    p = []
    # shadow
    p.append(f'<ellipse cx="0.03" cy="0.012" rx="0.20" ry="0.030" fill="#02060a" opacity=".45"/>')
    # scabbard (slightly tapered)
    p.append('<path d="M -0.040 -0.10 L -0.052 -0.86 L 0.052 -0.86 L 0.040 -0.10 L 0.0 0.01 Z" fill="url(#gScabbard)" stroke="#04080b" stroke-width="0.008"/>')
    # scabbard highlight
    p.append('<path d="M 0.028 -0.12 C 0.036 -0.40 0.042 -0.60 0.044 -0.83" stroke="#3e6068" stroke-width="0.010" fill="none" opacity=".32"/>')
    # gold chape & bands
    p.append('<path d="M -0.042 -0.10 L -0.048 -0.18 L 0.048 -0.18 L 0.042 -0.10 L 0.0 0.012 Z" fill="#6d582e" opacity=".8"/>')
    p.append('<rect x="-0.054" y="-0.64" width="0.108" height="0.030" fill="#7d6534" opacity=".65"/>')
    p.append('<rect x="-0.052" y="-0.80" width="0.104" height="0.026" fill="#7d6534" opacity=".65"/>')
    # guard (jade + gold)
    p.append('<rect x="-0.115" y="-0.905" width="0.230" height="0.050" rx="0.022" fill="#245e58" stroke="#05090c" stroke-width="0.008"/>')
    p.append('<rect x="-0.108" y="-0.900" width="0.216" height="0.016" rx="0.008" fill="{GOLD_DEEP}" opacity=".75"/>')
    # grip
    p.append('<rect x="-0.030" y="-1.035" width="0.060" height="0.135" rx="0.018" fill="#10181b" stroke="#04080b" stroke-width="0.006"/>')
    for i in range(5):
        yy = -1.025 + i * 0.025
        p.append(f'<line x1="-0.028" y1="{yy:.3f}" x2="0.028" y2="{yy+0.018:.3f}" stroke="#38515a" stroke-width="0.007" opacity=".75"/>')
    # pommel
    p.append('<ellipse cx="0" cy="-1.048" rx="0.046" ry="0.022" fill="#7d6534" stroke="#05090c" stroke-width="0.006"/>')
    # tassel
    p.append('<path d="M 0.02 -1.055 C 0.12 -1.04 0.16 -0.98 0.13 -0.90 C 0.10 -0.83 0.10 -0.79 0.12 -0.74" stroke="#6f3730" stroke-width="0.012" fill="none" stroke-linecap="round" opacity=".85"/>')
    p.append('<path d="M 0.12 -0.74 C 0.08 -0.70 0.07 -0.66 0.09 -0.61 M 0.12 -0.74 C 0.14 -0.69 0.15 -0.65 0.14 -0.60 M 0.12 -0.74 C 0.10 -0.69 0.10 -0.64 0.11 -0.60" stroke="#63302a" stroke-width="0.007" fill="none" opacity=".65"/>')
    p.append('<circle cx="0.02" cy="-1.055" r="0.020" fill="#8a7038"/>')
    tr = f'translate({x:.1f},{y:.1f}) rotate({angle}) scale({h},{h})'
    # rotate around tip? since local origin at tip (0,0), rotate rotates the whole blade around floor contact; good
    return f'<g transform="{tr}">{ "".join(p) }</g>'


def broken_sword(x, y, h, angle=-10):
    """Broken sword planted in stone: (x,y)=where blade meets stone. h=visible length above ground."""
    p = []
    # ground contact shadow
    p.append(f'<ellipse cx="0" cy="0.02" rx="0.28" ry="0.045" fill="#02060a" opacity=".45"/>')
    # blade (lower broken part, from y=0 up to break at -0.58)
    p.append('<path d="M -0.030 0.02 L -0.038 -0.56 L -0.018 -0.63 L 0.002 -0.575 L 0.020 -0.645 L 0.038 -0.555 L 0.030 0.02 Z" fill="url(#gSteel)" stroke="#0a1013" stroke-width="0.007"/>')
    p.append('<line x1="0" y1="0.0" x2="0" y2="-0.60" stroke="#cfdbdb" stroke-width="0.007" opacity=".3"/>')
    p.append('<line x1="-0.030" y1="0.02" x2="-0.036" y2="-0.56" stroke="#c0cdcf" stroke-width="0.005" opacity=".22"/>')
    # subtle nick
    p.append('<path d="M -0.032 -0.22 L -0.012 -0.25" stroke="#2a3538" stroke-width="0.006"/>')
    # guard
    p.append('<rect x="-0.16" y="-0.675" width="0.32" height="0.052" rx="0.022" fill="#232f32" stroke="#05090c" stroke-width="0.008"/>')
    p.append('<rect x="-0.15" y="-0.668" width="0.30" height="0.014" rx="0.007" fill="#7d6534" opacity=".45"/>')
    # grip
    p.append('<rect x="-0.032" y="-0.825" width="0.064" height="0.150" rx="0.018" fill="#0f171a" stroke="#04080b" stroke-width="0.006"/>')
    for i in range(5):
        yy = -0.815 + i * 0.028
        p.append(f'<line x1="-0.030" y1="{yy:.3f}" x2="0.030" y2="{yy+0.020:.3f}" stroke="#3a545c" stroke-width="0.007" opacity=".75"/>')
    # pommel
    p.append('<ellipse cx="0" cy="-0.842" rx="0.048" ry="0.024" fill="#6d582e" stroke="#05090c" stroke-width="0.006"/>')
    # torn cloth tied below guard, blowing right
    p.append('<path d="M 0.085 -0.635 C 0.24 -0.665 0.36 -0.625 0.50 -0.585 L 0.44 -0.555 L 0.49 -0.535 C 0.40 -0.50 0.34 -0.47 0.35 -0.425 C 0.27 -0.465 0.20 -0.51 0.10 -0.535 C 0.09 -0.57 0.088 -0.60 0.085 -0.635 Z" fill="#163036" opacity=".82"/>')
    p.append('<path d="M 0.10 -0.598 C 0.22 -0.612 0.34 -0.588 0.45 -0.562" stroke="#35545b" stroke-width="0.007" fill="none" opacity=".45"/>')
    # a tiny ember-like glint at the break + dissipating motes (teal/gold, very restrained)
    p.append(f'<circle cx="0.00" cy="-0.615" r="0.10" fill="url(#gLampGlow)" opacity=".45"/>')
    for mx, my, r, a in [(0.08,-0.72,0.012,.55),(0.17,-0.80,0.009,.42),(0.05,-0.92,0.008,.34),(0.24,-0.66,0.010,.40),(0.31,-0.78,0.006,.30),(-0.10,-0.74,0.007,.35)]:
        p.append(f'<circle cx="{mx:.2f}" cy="{my:.2f}" r="{r}" fill="{QING_HI}" opacity="{a}"/>')
    tr = f'translate({x:.1f},{y:.1f}) rotate({angle}) scale({h},{h})'
    return f'<g transform="{tr}">{ "".join(p) }</g>'


def smoke(x, y, s, opacity=0.5, drift=1.0):
    """Wispy curling chimney smoke, origin at chimney mouth, rising. Soft radial puffs + thin curl."""
    tg = f'translate({x:.1f},{y:.1f}) scale({s},{s})'
    puffs = [
        (0.00, -0.06, 0.10, 0.72),
        (-0.10 * drift, -0.24, 0.16, 0.68),
        (0.14 * drift, -0.44, 0.22, 0.60),
        (0.02 * drift, -0.66, 0.29, 0.47),
        (0.24 * drift, -0.90, 0.37, 0.34),
        (0.16 * drift, -1.16, 0.45, 0.23),
        (0.36 * drift, -1.42, 0.52, 0.14),
    ]
    p = [f'<g transform="{tg}" opacity="{opacity}">']
    for cx, cy, r, a in puffs:
        p.append(f'<ellipse cx="{cx:.3f}" cy="{cy:.3f}" rx="{r*1.30:.3f}" ry="{r*0.95:.3f}" fill="url(#gSmoke)" opacity="{min(0.85, a*1.28):.2f}"/>')
    p.append(f'<path d="M 0 0 C {-0.10*drift:.2f} {-0.22:.2f} {0.16*drift:.2f} {-0.42:.2f} {0.04*drift:.2f} {-0.64:.2f} C {-0.06*drift:.2f} {-0.82:.2f} {0.18*drift:.2f} {-0.98:.2f} {0.10*drift:.2f} {-1.18:.2f}" stroke="#c6d0c6" stroke-width="0.024" fill="none" stroke-linecap="round" opacity=".28"/>')
    p.append('</g>')
    return "".join(p)


def mist_band(x, y, w, h, opacity=1.0, rot=0):
    tr = f'translate({x:.1f},{y:.1f}) rotate({rot})'
    return f'<g transform="{tr}" opacity="{opacity}"><rect x="{-w/2:.1f}" y="{-h/2:.1f}" width="{w:.1f}" height="{h:.1f}" fill="url(#gMist)"/></g>'



def cottage(x, y, w, lit=1.0):
    """Small thatched cottage, origin at ground center, w=roof span."""
    p = []
    # warm halo from window
    p.append(glow(-0.14*w, -0.26*w, 0.85*w, f'opacity="{0.55*lit:.2f}"'))
    # wall
    p.append('<path d="M -0.34 -0.40 L 0.34 -0.40 L 0.36 0 L -0.36 0 Z" fill="#0b1417" stroke="#04080a" stroke-width="0.008"/>')
    # wall timber & plaster hints
    p.append('<path d="M -0.30 -0.36 L -0.31 -0.02 M 0.30 -0.36 L 0.31 -0.02 M -0.05 -0.38 L -0.05 -0.01" stroke="#1b2a2d" stroke-width="0.010" opacity=".7"/>')
    p.append('<path d="M -0.33 -0.05 L 0.33 -0.05" stroke="#142226" stroke-width="0.018" opacity=".8"/>')
    # door
    p.append('<rect x="0.10" y="-0.285" width="0.16" height="0.285" fill="#0a1013" stroke="#04070a" stroke-width="0.008"/>')
    p.append('<path d="M 0.125 -0.27 L 0.125 -0.01 M 0.155 -0.27 L 0.155 -0.01 M 0.185 -0.27 L 0.185 -0.01 M 0.215 -0.27 L 0.215 -0.01" stroke="#1d2c2f" stroke-width="0.008" opacity=".6"/>')
    # warm light leaking under door
    p.append('<rect x="0.105" y="-0.018" width="0.15" height="0.014" fill="{LAMP}" opacity="{0.55*lit:.2f}"/>'.replace('{LAMP}', LAMP).replace('{0.55*lit:.2f}', f'{0.55*lit:.2f}'))
    # window
    p.append('<rect x="-0.245" y="-0.315" width="0.175" height="0.145" fill="url(#gWindow)" opacity="{0.95*lit:.2f}"/>'.replace('{0.95*lit:.2f}', f'{0.95*lit:.2f}'))
    p.append('<rect x="-0.245" y="-0.315" width="0.175" height="0.145" fill="none" stroke="#0a1114" stroke-width="0.014"/>')
    p.append('<path d="M -0.1575 -0.315 L -0.1575 -0.17 M -0.245 -0.2425 L -0.07 -0.2425" stroke="#0a1114" stroke-width="0.012"/>')
    # thatch roof (ragged edge)
    p.append('<path d="M -0.56 -0.335 C -0.36 -0.45 -0.18 -0.55 0 -0.635 C 0.18 -0.55 0.36 -0.45 0.56 -0.335 L 0.52 -0.30 L 0.47 -0.318 L 0.42 -0.295 L 0.36 -0.315 L 0.30 -0.295 L 0.24 -0.318 L 0.18 -0.30 L 0.12 -0.32 L 0.06 -0.302 L 0 -0.322 L -0.06 -0.302 L -0.12 -0.32 L -0.18 -0.30 L -0.24 -0.318 L -0.30 -0.295 L -0.36 -0.315 L -0.42 -0.295 L -0.47 -0.318 L -0.52 -0.30 Z" fill="#20211b" stroke="#05080a" stroke-width="0.008"/>')
    # straw hatches
    for i in range(9):
        xx = -0.44 + i * 0.11
        p.append(f'<path d="M {xx:.2f} -0.34 C {xx*0.8:.2f} -0.44 {xx*0.5:.2f} -0.52 0 -0.60" stroke="#3a3829" stroke-width="0.008" fill="none" opacity=".28"/>')
    p.append('<path d="M 0 -0.635 L 0 -0.66" stroke="#2a2820" stroke-width="0.022" stroke-linecap="round"/>')
    # chimney
    p.append('<rect x="0.15" y="-0.60" width="0.085" height="0.16" fill="#10181a" stroke="#04080a" stroke-width="0.007"/>')
    p.append('<rect x="0.14" y="-0.615" width="0.105" height="0.03" fill="#1a2426" stroke="#04080a" stroke-width="0.006"/>')
    # warm rim on right roof/wall edge from window? subtle
    p.append(f'<path d="M 0.30 -0.30 L 0.34 -0.40" stroke="{LAMP}" stroke-width="0.010" opacity=".25"/>')
    tr = f'translate({x:.1f},{y:.1f}) scale({w},{w})'
    return f'<g transform="{tr}">{ "".join(p) }</g>'


def fence(x, y, w, h=0.28, posts=7, opacity=0.9):
    """Low wooden fence, origin left-bottom, width w, h relative to w?"""
    p = []
    # rails
    p.append(f'<path d="M 0 {-h*0.62:.3f} L {w:.1f} {-h*0.52:.3f}" stroke="#0a1215" stroke-width="{h*0.12:.2f}" stroke-linecap="round"/>')
    p.append(f'<path d="M 0 {-h*0.34:.3f} L {w:.1f} {-h*0.26:.3f}" stroke="#0a1215" stroke-width="{h*0.10:.2f}" stroke-linecap="round"/>')
    for i in range(posts):
        px = w * i / (posts - 1)
        ph = h * (0.95 - 0.12 * (i % 2))
        p.append(f'<path d="M {px:.1f} 0 L {px:.1f} {-ph:.1f}" stroke="#0a1215" stroke-width="{h*0.15:.2f}" stroke-linecap="round"/>')
        p.append(f'<path d="M {px-h*0.06:.1f} {-ph:.1f} L {px+h*0.06:.1f} {-ph:.1f}" stroke="#1a2c30" stroke-width="{h*0.06:.2f}" opacity=".5"/>')
    return f'<g transform="translate({x},{y})" opacity="{opacity}">{"".join(p)}</g>'


def low_table(x, y, w, warm=0.7):
    """Low wooden table in slight perspective. (x,y)=center of tabletop; w=front width."""
    p = []
    # shadow under table
    p.append(f'<ellipse cx="0" cy="0.145" rx="0.54" ry="0.060" fill="#02060a" opacity=".55"/>')
    # back legs (dimmer)
    p.append('<path d="M -0.40 0.03 L -0.425 0.19 L -0.385 0.19 L -0.365 0.03 Z" fill="#0d0b09"/>')
    p.append('<path d="M 0.40 0.03 L 0.425 0.19 L 0.385 0.19 L 0.365 0.03 Z" fill="#0d0b09"/>')
    # front legs
    p.append('<path d="M -0.465 0.055 L -0.495 0.225 L -0.445 0.225 L -0.415 0.055 Z" fill="#15110d" stroke="#05080a" stroke-width="0.004"/>')
    p.append('<path d="M 0.465 0.055 L 0.495 0.225 L 0.445 0.225 L 0.415 0.055 Z" fill="#15110d" stroke="#05080a" stroke-width="0.004"/>')
    # apron / front lip
    p.append('<path d="M -0.50 0.030 L 0.50 0.030 L 0.497 0.075 L -0.497 0.075 Z" fill="#100d0a" stroke="#04070a" stroke-width="0.004"/>')
    # top surface
    p.append('<path d="M -0.50 0.030 L -0.43 -0.060 L 0.43 -0.060 L 0.50 0.030 Z" fill="url(#gWood)" stroke="#05080a" stroke-width="0.005"/>')
    # warm sheen across top from lamp
    p.append(f'<path d="M -0.30 -0.015 L 0.22 -0.040 L 0.30 0.010 L -0.22 0.020 Z" fill="{LAMP}" opacity="{0.10+warm*0.14:.2f}"/>')
    # wood grain
    for i in range(6):
        yy = -0.045 + i * 0.012
        p.append(f'<path d="M {-0.40 + i*0.01:.2f} {yy:.3f} C -0.15 {yy-0.004:.3f} 0.15 {yy+0.004:.3f} {0.40 - i*0.01:.2f} {yy+0.004:.3f}" stroke="#3a2e22" stroke-width="0.0038" fill="none" opacity=".42"/>')
    # edge highlight
    p.append(f'<path d="M -0.50 0.030 L 0.50 0.030" stroke="{GOLD_DEEP}" stroke-width="0.004" opacity=".30"/>')
    tr = f'translate({x:.1f},{y:.1f}) scale({w},{w})'
    return f'<g transform="{tr}">{ "".join(p) }</g>'


def teacup(x, y, w, warm=True):
    """Small ceramic tea cup; (x,y)=bottom center; w=width."""
    p = []
    p.append(f'<ellipse cx="0" cy="{0.02:.2f}" rx="0.46" ry="0.09" fill="#02060a" opacity=".5"/>')
    p.append('<path d="M -0.40 -0.46 C -0.40 -0.18 -0.30 -0.04 0 -0.02 C 0.30 -0.04 0.40 -0.18 0.40 -0.46 Z" fill="#16262a" stroke="#05090c" stroke-width="0.025"/>')
    p.append('<ellipse cx="0" cy="-0.46" rx="0.40" ry="0.11" fill="#0b1417" stroke="#05090c" stroke-width="0.025"/>')
    p.append(f'<ellipse cx="0" cy="-0.45" rx="0.32" ry="0.08" fill="{"#3a2a18" if warm else "#142326"}" opacity=".9"/>')
    p.append(f'<path d="M -0.30 -0.42 C -0.30 -0.25 -0.24 -0.12 -0.10 -0.05" stroke="{GOLD_DEEP}" stroke-width="0.028" fill="none" opacity=".45"/>')
    p.append(f'<path d="M -0.34 -0.465 C -0.20 -0.52 0.20 -0.52 0.34 -0.465" stroke="{QING_HI}" stroke-width="0.030" fill="none" opacity=".55"/>')
    p.append(f'<path d="M 0.30 -0.38 C 0.38 -0.36 0.43 -0.29 0.41 -0.20 C 0.39 -0.13 0.33 -0.09 0.27 -0.08" stroke="{LAMP if warm else QING_HI}" stroke-width="0.035" fill="none" opacity=".45"/>')
    tr = f'translate({x:.1f},{y:.1f}) scale({w},{w})'
    return f'<g transform="{tr}">{ "".join(p) }</g>'


# ============================================================ vector layouts
def build_vector_body(key, orient, W, H):
    b = []
    if key == "ascend":
        if orient == "landscape":
            b.append(mist_band(1400, 880, 1100, 260, opacity=0.35, rot=-4))
            # 远山门：山脊上的小牌坊，雾里一点
            b.append(mountain_gate(1438, 350, 94, color="#0d242a", opacity=0.72, blur="fBlur1"))
            # 山脊上的立足石与人物剪影（背对镜头，望向云海）
            b.append('<path d="M 1150 616 L 1178 598 L 1214 594 L 1246 604 L 1272 625 L 1250 640 L 1175 636 Z" fill="#071014" opacity=".92"/>')
            b.append(figure_stand(1212, 603, 158, rim="gRim", facing=1))
            b.append(mist_band(900, 980, 1200, 220, opacity=0.22, rot=2))
        else:
            b.append(mist_band(540, 1700, 900, 260, opacity=0.28, rot=0))
            b.append(mountain_gate(766, 1034, 88, color="#121a1c", opacity=0.76, blur="fBlur1"))
            b.append('<path d="M 580 1482 L 600 1468 L 632 1466 L 656 1476 L 668 1490 L 640 1498 L 594 1496 Z" fill="#071014" opacity=".9"/>')
            b.append(figure_stand(620, 1472, 132, rim="gRim", facing=1))
            b.append(mist_band(520, 1780, 900, 220, opacity=0.22, rot=0))
    elif key == "passing":
        if orient == "landscape":
            # 暖灯铺开的一小片光；暗处静坐的人；矮案上的灯、旧经卷、冷茶；墙角斜靠的剑
            b.append(glow(1240, 790, 720, 'opacity=".75"'))
            b.append('<ellipse cx="690" cy="872" rx="190" ry="30" fill="#060d11" opacity=".85"/>')
            b.append(figure_sit(690, 862, 330, rim="gRimLamp", facing=1))
            b.append(low_table(1265, 898, 600, warm=0.8))
            b.append(oil_lamp(1150, 902, 205))
            b.append('<g opacity=".92">' + scroll(1378, 904, 290, angle=-3, lean_lit=1) + '</g>')
            b.append(teacup(1528, 908, 46, warm=True))
            b.append('<g opacity=".84">' + sword_lean(1750, 1008, 455, angle=12) + '</g>')
        else:
            b.append(glow(300, 1620, 880, 'opacity=".85"'))
            b.append(oil_lamp(245, 1820, 255))
            b.append('<g opacity=".92">' + scroll(722, 1762, 300, angle=-3, lean_lit=1) + '</g>')
            b.append(teacup(930, 1772, 50, warm=True))
            b.append('<g opacity=".82">' + sword_lean(1012, 1700, 500, angle=-8) + '</g>')
    elif key == "fall":
        if orient == "landscape":
            b.append(mist_band(700, 1010, 1000, 200, opacity=0.25, rot=0))
            b.append(broken_sword(700, 1002, 420, angle=-9))
            b.append('<path d="M 872 1014 L 930 1003 L 942 1012 L 896 1024 Z" fill="#6b7c80" opacity=".55"/>')
            b.append(mist_band(1250, 1020, 900, 160, opacity=0.18, rot=0))
        else:
            b.append(mist_band(540, 1830, 900, 180, opacity=0.22, rot=0))
            b.append('<path d="M 420 1762 L 470 1740 L 520 1748 L 540 1776 L 480 1790 Z" fill="#0b1519" opacity=".85"/>')
            b.append(broken_sword(478, 1748, 390, angle=-7))
            b.append('<path d="M 610 1760 L 652 1751 L 662 1758 L 626 1768 Z" fill="#6b7c80" opacity=".5"/>')
    elif key == "retire":
        if orient == "landscape":
            # 暖窗光晕（沿用底图窗灯）+ 炊烟两缕 + 远山雾里的山门 + 沿村路往家走的归人
            b.append(glow(565, 595, 210, 'opacity=".28"'))
            b.append(glow(690, 538, 230, 'opacity=".30"'))
            b.append(glow(118, 802, 200, 'opacity=".24"'))
            b.append(f'<rect x="600" y="440" width="14" height="30" fill="#0b1417" stroke="#05090c" stroke-width="3"/>')
            b.append(f'<rect x="597" y="436" width="20" height="7" fill="#18262a"/>')
            b.append(smoke(607, 434, 200, opacity=0.54, drift=0.75))
            b.append(f'<rect x="1042" y="438" width="14" height="28" fill="#0b1417" stroke="#05090c" stroke-width="3"/>')
            b.append(smoke(1049, 436, 128, opacity=0.32, drift=0.6))
            b.append(mist_band(820, 408, 760, 120, opacity=0.28, rot=-3))
            b.append('<path d="M 782 452 L 818 426 L 858 416 L 902 428 L 934 456 L 884 466 L 816 466 Z" fill="#091b20" opacity=".82"/>')
            b.append(mountain_gate(856, 418, 74, color="#0a1c21", opacity=0.40, blur="fBlur1"))
            b.append(figure_walk(764, 932, 118, rim="gRimLamp", facing=1, opacity=0.95, hoe=True))
            b.append(mist_band(900, 1060, 1200, 130, opacity=0.16, rot=0))
        else:
            # 暖窗光晕（沿用底图窗灯，只加一层柔和光晕）+ 炊烟 + 沿石路走回屋的归人
            b.append(glow(165, 1370, 235, 'opacity=".42"'))
            b.append(glow(425, 1480, 255, 'opacity=".48"'))
            b.append(glow(505, 1545, 170, 'opacity=".40"'))
            b.append(f'<rect x="292" y="1266" width="18" height="36" fill="#0a1114" stroke="#05090c" stroke-width="3"/>')
            b.append(smoke(301, 1262, 205, opacity=0.46, drift=0.50))
            b.append(smoke(848, 1496, 140, opacity=0.30, drift=0.45))
            b.append(figure_walk(586, 1792, 148, rim="gRimLamp", facing=-1, opacity=0.95, hoe=True))
    return "\n".join(b)


# ============================================================ post grade
GRADE_PARAMS = {
    "crop_border_frac": 0.06,
    "resize": "LANCZOS",
    "gamma": 1.0,
    "palette_blend": 0.24,
    "vignette": 0.26,
    "edge_fade": 0.055,
    "grain_sigma": 0.006,
    "final_grain_sigma": 0.004,
    "sharpen": 1.10,
    "vector_soften_px": 0.35,
}


def palette_lut(palette, n=256):
    stops = np.linspace(0, 1, len(palette))
    xs = np.linspace(0, 1, n)
    out = np.zeros((n, 3), np.float32)
    for c in range(3):
        out[:, c] = np.interp(xs, stops, [p[c] for p in palette])
    return out


def grade_base(raw: Path, size, seed: int) -> Image.Image:
    p = GRADE_PARAMS
    im = Image.open(raw).convert("RGB")
    cw, ch = im.size
    crop = p["crop_border_frac"]
    im = im.crop((int(cw * crop), int(ch * crop), int(cw * (1 - crop)), int(ch * (1 - crop))))
    im = im.resize(size, Image.LANCZOS)
    arr = np.asarray(im).astype(np.float32) / 255.0
    lum = 0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]
    lo, hi = np.percentile(lum, 2), np.percentile(lum, 98)
    ln = np.clip((lum - lo) / max(hi - lo, 1e-4), 0, 1)
    mapped = palette_lut(PALETTE, 256)[(ln * 255).astype(np.int32)] / 255.0
    arr = arr * (1 - p["palette_blend"]) + mapped * p["palette_blend"]
    h, w = arr.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    d = np.sqrt(((xx - w / 2) / (w * 0.62)) ** 2 + ((yy - h / 2) / (h * 0.62)) ** 2)
    v = np.clip((d - 0.52) / 0.78, 0, 1)[:, :, None]
    arr = arr * (1 - p["vignette"] * v) + np.array([5, 7, 12], np.float32) / 255.0 * (p["vignette"] * v)
    ex = np.minimum(xx, w - 1 - xx) / w
    ey = np.minimum(yy, h - 1 - yy) / h
    edge = np.minimum(ex, ey)
    ef = (np.clip((p["edge_fade"] - edge) / p["edge_fade"], 0, 1) ** 1.25) * 0.95
    arr = arr * (1 - ef[:, :, None]) + np.array([5, 7, 12], np.float32) / 255.0 * ef[:, :, None]
    rng = np.random.default_rng(20261216 + int(seed))
    arr = np.clip(arr + rng.normal(0, p["grain_sigma"], arr.shape[:2])[:, :, None], 0, 1)
    out = Image.fromarray((arr * 255).astype(np.uint8))
    return ImageEnhance.Sharpness(out).enhance(p["sharpen"])


def render_vector_png(key, orient, W, H):
    body = build_vector_body(key, orient, W, H)
    svg_text = svg(W, H, body)
    svg_path = SVG_DIR / f"{key}-{orient}.svg"
    png_path = PNG_DIR / f"{key}-{orient}.png"
    svg_path.parent.mkdir(parents=True, exist_ok=True)
    png_path.parent.mkdir(parents=True, exist_ok=True)
    svg_path.write_text(svg_text, encoding="utf-8")
    render(svg_text, str(png_path), W, H)
    stray = Path(str(png_path) + ".svg")
    if stray.exists():
        stray.unlink()
    return svg_path, png_path


def compose_one(it, orient, force=False):
    key = it["key"]
    info = ORIENT[orient]
    W, H = info["size"]
    suffix = info["suffix"]
    raw = raw_path(key, orient)
    if not raw.exists():
        raise SystemExit(f"missing raw: {raw}")
    final_path = PUBLIC_DIR / f"ending-{key}-v1{suffix}.jpg"
    final_path.parent.mkdir(parents=True, exist_ok=True)
    seed = it["seeds"][orient]
    base = grade_base(raw, (W, H), seed)
    svg_path, layer_png = render_vector_png(key, orient, W, H)
    layer = Image.open(layer_png).convert("RGBA")
    if layer.size != (W, H):
        layer = layer.resize((W, H), Image.LANCZOS)
    if GRADE_PARAMS["vector_soften_px"] > 0:
        layer = layer.filter(ImageFilter.GaussianBlur(GRADE_PARAMS["vector_soften_px"]))
    out = Image.alpha_composite(base.convert("RGBA"), layer).convert("RGB")
    # final unify grain over base + vector
    arr = np.asarray(out).astype(np.float32) / 255.0
    rng = np.random.default_rng(7700 + int(seed))
    arr = np.clip(arr + rng.normal(0, GRADE_PARAMS["final_grain_sigma"], arr.shape[:2])[:, :, None], 0, 1)
    out = Image.fromarray((arr * 255).astype(np.uint8))
    out.save(final_path, format="JPEG", quality=92, optimize=True, progressive=True, subsampling=1)
    return final_path, svg_path, layer_png


def cmd_compose(args):
    wanted = item_ids(args.only)
    items = [it for it in ITEMS if not wanted or it["key"] in wanted]
    if wanted:
        unknown = wanted - {it["key"] for it in ITEMS}
        if unknown:
            raise SystemExit(f"unknown keys: {sorted(unknown)}")
    log = load_json(RUN_LOG, {"items": {}})
    manifest = load_json(MANIFEST, {})
    existing = {f"{a['key']}-{a['orientation']}": a for a in manifest.get("assets", [])}
    for it in items:
        for orient in ("landscape", "portrait"):
            info = ORIENT[orient]
            W, H = info["size"]
            key = it["key"]
            aid = f"{key}-{orient}"
            final_path, svg_path, layer_png = compose_one(it, orient)
            raw = raw_path(key, orient)
            final = PUBLIC_DIR / f"ending-{key}-v1{info['suffix']}.jpg"
            log_entry = log.get("items", {}).get(aid, {})
            prompt = it["prompts"][orient]
            neg = NEGATIVE_RETIRE if it.get("negative") == "retire" else NEGATIVE
            entry = {
                "id": aid,
                "key": key,
                "title_zh": it["title_zh"],
                "zh_brief": it["zh_brief"],
                "orientation": orient,
                "final": str(final.relative_to(ROOT)),
                "final_sha256": sha256_file(final),
                "bytes": final.stat().st_size,
                "width": W,
                "height": H,
                "mode": "RGB",
                "format": "JPEG",
                "seed": it["seeds"][orient],
                "steps": STEPS,
                "guidance_scale": GUIDANCE,
                "scheduler": "LCMScheduler (LCM LoRA fused)",
                "native_width": ORIENT[orient]["native"][0],
                "native_height": ORIENT[orient]["native"][1],
                "prompt": prompt,
                "prompt_tokens": log_entry.get("prompt_tokens"),
                "negative_prompt": neg,
                "raw_path": str(raw.relative_to(ROOT)),
                "raw_sha256": sha256_file(raw),
                "svg_path": str(svg_path.relative_to(ROOT)),
                "svg_sha256": sha256_file(svg_path),
                "layer_png_path": str(layer_png.relative_to(ROOT)),
                "layer_png_sha256": sha256_file(layer_png),
                "grade": {
                    **GRADE_PARAMS,
                    "palette_tokens": [VOID, INK, QING_DEEP, QING, QING_HI, GOLD_DEEP, GOLD, LAMP, CINNABAR],
                },
                "vector_notes": it.get("vector_notes", ""),
            }
            existing[aid] = entry
            print(f"✓ compose {aid} -> {final.relative_to(ROOT)} · {entry['bytes']/1000:.0f}KB", flush=True)
    assets = []
    for it in ITEMS:
        for orient in ("landscape", "portrait"):
            aid = f"{it['key']}-{orient}"
            if aid in existing:
                assets.append(existing[aid])
    manifest.update({
        "task": "H-04X 结局 / 大限 CG（4 个结局族）",
        "date": "2026-12-17",
        "branch": "deliver/H-04X",
        "baseline": "deliver/H-04W @ 7ea5af1",
        "principle": "全程本地，不接外部生成服务；不使用不可商用模型（DreamShaper-8 OpenRAIL-M + LCM LoRA MIT）。",
        "model": "DreamShaper-8 (Lykon/dreamshaper-8, creativeml-openrail-m, fp16 weights, fp32 CPU load)",
        "lora": "LCM LoRA (latent-consistency/lcm-lora-sdv1-5, MIT)",
        "model_source": "hf-mirror.com/Lykon/dreamshaper-8 + hf-mirror.com/latent-consistency/lcm-lora-sdv1-5",
        "vector": "手写 SVG 矢量层（scripts/art/build-h04x.py 生成），本机 Chrome headless 光栅化，无第三方素材。",
        "palette_source": "docs/art/H-03-scenes-refresh.md 引用的 H-01 design-tokens-v2 色值（仓库中仍无独立 design-tokens-v2.json 文件，待 lead 定）",
        "palette_tokens": [VOID, INK, QING_DEEP, QING, QING_HI, GOLD_DEEP, GOLD, LAMP, CINNABAR],
        "naming_convention": {
            "landscape": "public/assets/endings/ending-<key>-v1.jpg (1920x1080)",
            "portrait": "public/assets/endings/ending-<key>-v1-portrait.jpg (1080x1920)",
            "keys": ["ascend", "passing", "fall", "retire"],
            "note": "接入留给后续卡；本卡不改 src/。",
        },
        "script": "scripts/art/build-h04x.py",
        "verify_script": "scripts/art/verify-h04x.mjs",
        "assets": assets,
    })
    save_json(MANIFEST, manifest)


def cmd_sheet(args):
    manifest = load_json(MANIFEST, {})
    if not manifest:
        raise SystemExit("manifest missing; run compose first")
    assets = {f"{a['key']}-{a['orientation']}": a for a in manifest.get("assets", [])}
    margin, gap, cell_w, cell_h, label_h = 24, 16, 960, 540, 34
    W = margin * 2 + cell_w * 2 + gap
    H = margin * 2 + (cell_h + label_h) * 2 + gap
    sheet = Image.new("RGB", (W, H), (5, 7, 12))
    dr = ImageDraw.Draw(sheet)
    font_path = "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc"
    try:
        font = ImageFont.truetype(font_path, 19)
    except Exception:
        font = ImageFont.load_default()
    cells = []
    for i, it in enumerate(ITEMS):
        r, c = divmod(i, 2)
        x = margin + c * (cell_w + gap)
        y = margin + r * (cell_h + label_h + gap)
        a = assets[f"{it['key']}-landscape"]
        p = ROOT / a["final"]
        im = Image.open(p).convert("RGB").resize((cell_w, cell_h), Image.LANCZOS)
        sheet.paste(im, (x, y))
        label = f"{it['title_zh']} · ending-{it['key']}-v1.jpg · seed {a['seed']}"
        dr.text((x + 2, y + cell_h + 7), label, fill=(201, 168, 106), font=font)
        cells.append({"key": it["key"], "file": a["final"], "cell": [x, y, cell_w, cell_h]})
    out_path = OUT / "contact-sheet-2x2.jpg"
    sheet.save(out_path, format="JPEG", quality=92, optimize=True, progressive=True, subsampling=1)
    manifest["contact_sheet"] = {
        "path": str(out_path.relative_to(ROOT)),
        "width": W,
        "height": H,
        "bytes": out_path.stat().st_size,
        "sha256": sha256_file(out_path),
        "layout": "2x2 landscape finals",
        "cells": cells,
    }
    save_json(MANIFEST, manifest)
    print(f"✓ sheet {out_path.relative_to(ROOT)} · {W}x{H} · {out_path.stat().st_size/1000:.0f}KB")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["raw", "compose", "sheet", "all"])
    ap.add_argument("--only", default="")
    ap.add_argument("--force", action="store_true")
    args = ap.parse_args()
    if args.cmd in ("raw", "all"):
        cmd_raw(args)
    if args.cmd in ("compose", "all"):
        cmd_compose(args)
    if args.cmd in ("sheet", "all"):
        cmd_sheet(args)


if __name__ == "__main__":
    main()
