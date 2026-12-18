#!/usr/bin/env python3
"""W7-K1 视觉回归：改前/改后逐页 PSNR/SSIM + 左右对比图。"""
import json, math, os, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
BEFORE = ROOT / 'before'
AFTER = ROOT / 'after'
OUT = ROOT / 'compare'
OUT.mkdir(exist_ok=True)

def rgb(path):
    return np.asarray(Image.open(path).convert('RGB'), dtype=np.float32)

def psnr(a, b):
    mse = float(np.mean((a - b) ** 2))
    if mse == 0: return 99.0
    return 10 * math.log10(255.0 * 255.0 / mse)

def ssim_gray(a, b):
    # 8x8 非重叠窗口的简化 SSIM（足够做逐页回归量化）
    ga = a.mean(axis=2); gb = b.mean(axis=2)
    h, w = ga.shape
    h8, w8 = (h // 8) * 8, (w // 8) * 8
    if h8 == 0 or w8 == 0: return 1.0
    A = ga[:h8, :w8].reshape(h8 // 8, 8, w8 // 8, 8).transpose(0, 2, 1, 3).reshape(-1, 64)
    B = gb[:h8, :w8].reshape(h8 // 8, 8, w8 // 8, 8).transpose(0, 2, 1, 3).reshape(-1, 64)
    mu_a = A.mean(axis=1); mu_b = B.mean(axis=1)
    var_a = A.var(axis=1); var_b = B.var(axis=1)
    cov = ((A - mu_a[:, None]) * (B - mu_b[:, None])).mean(axis=1)
    c1 = (0.01 * 255) ** 2; c2 = (0.03 * 255) ** 2
    s = ((2 * mu_a * mu_b + c1) * (2 * cov + c2)) / ((mu_a ** 2 + mu_b ** 2 + c1) * (var_a + var_b + c2))
    return float(s.mean())

rows = []
for bf in sorted(BEFORE.glob('*.jpg')):
    af = AFTER / bf.name
    if not af.exists():
        rows.append({'name': bf.stem, 'missing': True})
        continue
    a, b = rgb(bf), rgb(af)
    if a.shape != b.shape:
        rows.append({'name': bf.stem, 'size_mismatch': [list(a.shape), list(b.shape)]})
        continue
    p = psnr(a, b); s = ssim_gray(a, b)
    mae = float(np.mean(np.abs(a - b)))
    # side-by-side
    ia, ib = Image.open(bf).convert('RGB'), Image.open(af).convert('RGB')
    w, h = ia.size
    canvas = Image.new('RGB', (w * 2 + 12, h + 34), (12, 14, 18))
    canvas.paste(ia, (0, 34)); canvas.paste(ib, (w + 12, 34))
    d = ImageDraw.Draw(canvas)
    d.text((10, 10), f'BEFORE  {bf.stem}  {w}x{h}', fill=(232, 201, 138))
    d.text((w + 22, 10), f'AFTER  {af.stem}  PSNR {p:.1f}dB  SSIM {s:.4f}', fill=(232, 201, 138))
    canvas.save(OUT / bf.name, quality=85)
    rows.append({'name': bf.stem, 'width': w, 'height': h, 'psnr': round(p, 2),
                 'ssim': round(s, 4), 'mae': round(mae, 3),
                 'beforeBytes': bf.stat().st_size, 'afterBytes': af.stat().st_size})
report = {'pairs': len(rows), 'rows': rows,
          'avgPsnr': round(sum(r['psnr'] for r in rows if 'psnr' in r) / max(1, sum(1 for r in rows if 'psnr' in r)), 2),
          'minPsnr': min((r['psnr'] for r in rows if 'psnr' in r), default=None),
          'avgSsim': round(sum(r['ssim'] for r in rows if 'ssim' in r) / max(1, sum(1 for r in rows if 'ssim' in r)), 4),
          'minSsim': min((r['ssim'] for r in rows if 'ssim' in r), default=None)}
(ROOT / 'visual-metrics.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), 'utf-8')
print(json.dumps(report, ensure_ascii=False, indent=2))
