#!/usr/bin/env python3
"""Compute before/after image + render metrics for W7-B6 evidence."""
import json, os, sys
import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SCENES = ['back', 'abyss', 'grove', 'burn', 'deep']

def img_metrics(path):
    im = np.asarray(Image.open(path).convert('RGB')).astype(np.float32) / 255.0
    l = 0.2126 * im[:, :, 0] + 0.7152 * im[:, :, 1] + 0.0722 * im[:, :, 2]
    sat = im.max(2) - im.min(2)
    warm = (im[:, :, 0] > im[:, :, 2] * 1.12) & (l > 0.25)
    # Laplacian variance (detail/sharpness proxy on luma)
    lap = (-4 * l[1:-1, 1:-1] + l[:-2, 1:-1] + l[2:, 1:-1] + l[1:-1, :-2] + l[1:-1, 2:])
    return {
        'mean_luma': round(float(l.mean()), 4),
        'rms_contrast': round(float(l.std()), 4),
        'shadow_clip_ratio': round(float((l < 0.02).mean()), 5),
        'highlight_clip_ratio': round(float((l > 0.95).mean()), 5),
        'mean_saturation': round(float(sat.mean()), 4),
        'warm_light_area_ratio': round(float(warm.mean()), 4),
        'laplacian_var': round(float(lap.var()), 5),
    }

def diff_metrics(a_path, b_path):
    a = np.asarray(Image.open(a_path).convert('RGB')).astype(np.float32)
    b = np.asarray(Image.open(b_path).convert('RGB')).astype(np.float32)
    if a.shape != b.shape:
        return {'error': f'shape mismatch {a.shape} vs {b.shape}'}
    d = np.abs(a - b)
    lum = d.mean(axis=2)
    return {
        'mean_abs_diff_0_255': round(float(d.mean()), 3),
        'changed_pixel_ratio_gt8': round(float((lum > 8).mean()), 4),
    }

def load_json(path):
    with open(path) as f:
        return json.load(f)

def main():
    out = {}
    for vp in ['1440x900', '390x844']:
        before_json = load_json(os.path.join(ROOT, 'before', f'before-{vp}.json'))
        after_json = load_json(os.path.join(ROOT, 'after', f'after-{vp}.json'))
        out[vp] = {}
        for sc in SCENES:
            bp = os.path.join(ROOT, 'before', f'before-{sc}-{vp}.png')
            ap = os.path.join(ROOT, 'after', f'after-{sc}-{vp}.png')
            out[vp][sc] = {
                'before': img_metrics(bp),
                'after': img_metrics(ap),
                'diff': diff_metrics(bp, ap),
                'render_before': before_json.get(sc, {}).get('render'),
                'render_after': after_json.get(sc, {}).get('render'),
                'points_on_before': before_json.get(sc, {}).get('pointsOn'),
                'points_on_after': after_json.get(sc, {}).get('pointsOn'),
                'player_before': before_json.get(sc, {}).get('player'),
                'player_after': after_json.get(sc, {}).get('player'),
                'loadMs_before': before_json.get(sc, {}).get('loadMs'),
                'loadMs_after': after_json.get(sc, {}).get('loadMs'),
            }
    # bench (frame timing) if present
    bb = os.path.join(ROOT, 'metrics', 'before-bench.json')
    ba = os.path.join(ROOT, 'metrics', 'after-bench.json')
    if os.path.exists(bb) and os.path.exists(ba):
        bj, aj = load_json(bb), load_json(ba)
        out['frame_bench_1440'] = {
            sc: {
                'before_frame_ms': bj.get(sc, {}).get('frame_ms'),
                'after_frame_ms': aj.get(sc, {}).get('frame_ms'),
                'before_render': bj.get(sc, {}).get('render'),
                'after_render': aj.get(sc, {}).get('render'),
                'before_loadMs': bj.get(sc, {}).get('loadMs'),
                'after_loadMs': aj.get(sc, {}).get('loadMs'),
            } for sc in SCENES
        }
    outp = os.path.join(ROOT, 'metrics', 'metrics.json')
    with open(outp, 'w') as f:
        json.dump(out, f, ensure_ascii=False, indent=2)
    print('wrote', outp)
    # print compact table
    for vp in ['1440x900', '390x844']:
        print(f'\n== {vp} ==')
        print('scene  luma(b->a)  contrast(b->a)  warmArea(b->a)  shadow(b->a)  diff  changed')
        for sc in SCENES:
            m = out[vp][sc]
            b, a, d = m['before'], m['after'], m['diff']
            print(f"{sc:5s}  {b['mean_luma']:.3f}->{a['mean_luma']:.3f}  {b['rms_contrast']:.3f}->{a['rms_contrast']:.3f}  {b['warm_light_area_ratio']:.3f}->{a['warm_light_area_ratio']:.3f}  {b['shadow_clip_ratio']:.4f}->{a['shadow_clip_ratio']:.4f}  {d['mean_abs_diff_0_255']:.2f}  {d['changed_pixel_ratio_gt8']*100:.1f}%")

if __name__ == '__main__':
    main()
