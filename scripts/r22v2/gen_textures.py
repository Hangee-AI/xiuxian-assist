#!/usr/bin/env python3
"""R-22 v2 · B2 程序化 PBR 贴图集（1024² 基色 / 法线 / ORM，4×4 分区）。
每格 256px，按 TILE 顺序从下到上排布（与 Blender UV 的 v 轴一致）。
生成结果只供 scripts/r22v2/build_chars.py 内嵌进 GLB，不单独进发布树。
"""
import math
import os
import sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'textures')
W, H = 1280, 1024
COLS, ROWS = 5, 4
T = 256

TILES = [
    'cloth_ink', 'cloth_teal', 'cloth_gray', 'leather_dark',
    'skin_pale', 'stone_moss', 'metal_patina', 'metal_bronze',
    'wood_char', 'hair_ink', 'bandage', 'ash_dark',
    'cloth_blue', 'stone_lantern', 'smoke', 'skin_ash',
    'sash_red', 'ember_cloth', 'shadow_ink', 'shadow_wrap',
]
TILE_INDEX = {n: i for i, n in enumerate(TILES)}


def periodic_noise(n, cells, seed):
    """周期双线性插值噪声，值域 0..1。"""
    rng = np.random.default_rng(seed)
    g = rng.random((cells, cells))
    ys = np.linspace(0, cells, n, endpoint=False)
    xs = np.linspace(0, cells, n, endpoint=False)
    y0 = np.floor(ys).astype(int) % cells
    x0 = np.floor(xs).astype(int) % cells
    y1 = (y0 + 1) % cells
    x1 = (x0 + 1) % cells
    fy = (ys - np.floor(ys))[:, None]
    fx = (xs - np.floor(xs))[None, :]
    fy = fy * fy * (3 - 2 * fy)
    fx = fx * fx * (3 - 2 * fx)
    a = g[np.ix_(y0, x0)]
    b = g[np.ix_(y0, x1)]
    c = g[np.ix_(y1, x0)]
    d = g[np.ix_(y1, x1)]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy


def fbm(n, seed, cells=(4, 8, 16, 32), weights=(0.55, 0.26, 0.13, 0.06)):
    out = np.zeros((n, n))
    for c, w in zip(cells, weights):
        out += w * periodic_noise(n, c, seed + c * 17)
    return out / sum(weights)


def weave(n, freq=64, seed=1):
    yy, xx = np.mgrid[0:n, 0:n]
    w = 0.5 + 0.25 * np.sin(xx * math.tau * freq / n) + 0.25 * np.sin(yy * math.tau * (freq // 2) / n)
    rng = np.random.default_rng(seed)
    w += (rng.random((n, n)) - 0.5) * 0.12
    return np.clip(w, 0, 1)


def cloth_tile(base, seed, dark=0.55, light=1.25, weave_amt=0.10, stain=0.0, weave_freq=26):
    n = T
    f = fbm(n, seed)
    w = weave(n, weave_freq, seed + 3)
    v = (0.74 + 0.46 * f + weave_amt * (w - 0.5)) * dark
    if stain:
        st = np.clip((fbm(n, seed + 91, cells=(3, 6), weights=(0.6, 0.4)) - 0.52) * 5, 0, 1) * stain
        v = v * (1 - 0.35 * st)
    col = np.stack([base[0] * v, base[1] * v, base[2] * v], -1)
    hi = np.clip((f - 0.55) * 1.8, 0, 1) * (light - 1)
    col += hi[..., None] * np.array([base[0], base[1], base[2]]) * 0.35
    return np.clip(col, 0, 1), np.clip(0.64 + 0.28 * f + 0.03 * (w - 0.5), 0, 1)


def stone_tile(base, seed, moss=False, cracks=True, moss_k=0.6):
    n = T
    f = fbm(n, seed, cells=(4, 8, 16, 32, 64), weights=(0.3, 0.25, 0.2, 0.15, 0.1))
    v = 0.62 + 0.62 * f
    col = np.stack([base[0] * v, base[1] * v, base[2] * v], -1)
    # 细颗粒
    rng = np.random.default_rng(seed + 7)
    grain = 1 + (rng.random((n, n)) - 0.5) * 0.16
    col *= grain[..., None]
    h = 0.5 + 0.25 * (f - 0.5)
    if cracks:
        yy, xx = np.mgrid[0:n, 0:n] / n
        for k in range(5):
            rng2 = np.random.default_rng(seed * 31 + k)
            a = rng2.random() * 3.14
            x0, y0 = rng2.random(), rng2.random()
            dist = np.abs((xx - x0) * math.sin(a) - (yy - y0) * math.cos(a))
            wob = 0.012 * np.sin(xx * 31 + k * 2.1) + 0.008 * np.sin(yy * 43 + k)
            line = np.exp(-((dist + wob) / 0.006) ** 2)
            gate = (fbm(n, seed + 13 + k, cells=(3,), weights=(1,)) > 0.38).astype(float)
            m = np.clip(line * gate, 0, 1)
            col *= (1 - 0.55 * m)[..., None]
            h -= 0.25 * m
    if moss:
        g = fbm(n, seed + 55, cells=(4, 8, 16), weights=(0.5, 0.3, 0.2))
        m = np.clip((g - 0.58) * 5, 0, 1)
        moss_col = np.array([0.16, 0.24, 0.10])
        col = col * (1 - moss_k * m[..., None]) + moss_col * moss_k * m[..., None] * (0.7 + 0.5 * f[..., None])
        h += 0.15 * m
    return np.clip(col, 0, 1), np.clip(0.55 + 0.45 * f, 0, 1)


def metal_tile(base, seed, patina=0.0):
    n = T
    f = fbm(n, seed, cells=(4, 8, 16, 32), weights=(0.4, 0.3, 0.2, 0.1))
    w = weave(n, 32, seed + 5)
    v = 0.58 + 0.55 * f + 0.18 * (w - 0.5)
    col = np.stack([base[0] * v, base[1] * v, base[2] * v], -1)
    rng = np.random.default_rng(seed + 3)
    # 细划痕
    for _ in range(40):
        y = rng.integers(0, n)
        x0 = rng.integers(0, n)
        ln = rng.integers(20, 110)
        x1 = (x0 + ln) % n
        xs = (x0 + np.arange(ln)) % n
        col[y, xs, :] = np.clip(col[y, xs, :] * 1.18 + 0.02, 0, 1)
    if patina:
        g = fbm(n, seed + 71, cells=(6, 12, 24), weights=(0.5, 0.3, 0.2))
        m = np.clip((g - 0.46) * 5, 0, 1) * patina
        pcol = np.array([0.22, 0.36, 0.33])
        col = col * (1 - 0.7 * m[..., None]) + pcol * 0.7 * m[..., None] * (0.8 + 0.4 * f[..., None])
    h = 0.5 + 0.3 * (f - 0.5)
    return np.clip(col, 0, 1), np.clip(0.50 + 0.34 * f, 0, 1), np.clip(h, 0, 1)


def skin_tile(base, seed, ash=False):
    n = T
    f = fbm(n, seed, cells=(4, 8, 16), weights=(0.5, 0.3, 0.2))
    v = 0.82 + 0.26 * f
    col = np.stack([base[0] * v, base[1] * v, base[2] * v], -1)
    if ash:
        col = col * 0.82 + np.array([0.1, 0.14, 0.15]) * 0.18
    # 轻微血管/斑
    g = fbm(n, seed + 9, cells=(5, 10), weights=(0.6, 0.4))
    m = np.clip((g - 0.56) * 4, 0, 1)
    col *= (1 - 0.18 * m)[..., None]
    return np.clip(col, 0, 1), np.clip(0.55 + 0.2 * f, 0, 1)


def wood_tile(base, seed, ember=False):
    n = T
    yy, xx = np.mgrid[0:n, 0:n] / n
    streak = 0.5 + 0.5 * np.sin(xx * 24 + 2.2 * np.sin(yy * 9))
    f = fbm(n, seed, cells=(4, 8, 16), weights=(0.5, 0.3, 0.2))
    v = 0.5 + 0.42 * f + 0.22 * streak
    col = np.stack([base[0] * v, base[1] * v, base[2] * v], -1)
    if ember:
        g = fbm(n, seed + 31, cells=(6, 12, 24), weights=(0.5, 0.3, 0.2))
        m = np.clip((g - 0.68) * 6, 0, 1) * 0.55
        col = col * (1 - m[..., None]) + np.array([0.95, 0.36, 0.08]) * m[..., None]
    return np.clip(col, 0, 1), np.clip(0.6 + 0.3 * f, 0, 1)


def normal_from_height(h, strength=2.4):
    gx = np.roll(h, -1, axis=1) - np.roll(h, 1, axis=1)
    gy = np.roll(h, -1, axis=0) - np.roll(h, 1, axis=0)
    nx = -gx * strength
    ny = -gy * strength
    nz = np.ones_like(h)
    l = np.sqrt(nx * nx + ny * ny + nz * nz)
    n = np.stack([nx / l, ny / l, nz / l], -1)
    return np.clip((n * 0.5 + 0.5), 0, 1)


def main():
    os.makedirs(OUT, exist_ok=True)
    base = np.zeros((H, W, 3))
    height = np.full((H, W), 0.5)
    rough = np.zeros((H, W))
    metal = np.zeros((H, W))

    specs = {
        'cloth_ink': lambda: (*cloth_tile((0.052, 0.075, 0.112), 11, dark=0.86, weave_amt=0.06, stain=0.45), 0.0, 0.4),
        'cloth_teal': lambda: (*cloth_tile((0.055, 0.20, 0.215), 12, dark=0.95, weave_amt=0.05, stain=0.35), 0.0, 0.42),
        'cloth_gray': lambda: (*cloth_tile((0.46, 0.50, 0.46), 13, dark=1.0, weave_amt=0.04, stain=0.7), 0.0, 0.5),
        'cloth_blue': lambda: (*cloth_tile((0.075, 0.16, 0.20), 14, dark=0.95, weave_amt=0.05, stain=0.35), 0.0, 0.42),
        'leather_dark': lambda: (*cloth_tile((0.16, 0.12, 0.095), 15, dark=1.0, weave_amt=0.02, stain=0.5), 0.0, 0.68),
        'skin_pale': lambda: (*skin_tile((0.86, 0.74, 0.63), 16), 0.0, 0.55),
        'skin_ash': lambda: (*skin_tile((0.34, 0.43, 0.44), 17, ash=True), 0.0, 0.62),
        'stone_moss': lambda: (*stone_tile((0.34, 0.36, 0.32), 18, moss=True), 0.0, 0.9),
        'stone_lantern': lambda: (*stone_tile((0.42, 0.40, 0.35), 19, moss=True, moss_k=0.35), 0.0, 0.78),
        'metal_patina': lambda: (*metal_tile((0.155, 0.175, 0.185), 20, patina=0.35), 0.22, 0.4),
        'metal_bronze': lambda: (*metal_tile((0.27, 0.20, 0.105), 21, patina=0.25), 0.1, 0.42),
        'wood_char': lambda: (*wood_tile((0.20, 0.15, 0.11), 22, ember=False), 0.0, 0.82),
        'hair_ink': lambda: (*cloth_tile((0.035, 0.04, 0.055), 23, dark=1.0, weave_amt=0.0, stain=0.15, weave_freq=40), 0.0, 0.5),
        'bandage': lambda: (*cloth_tile((0.60, 0.58, 0.51), 24, dark=1.0, weave_amt=0.06, stain=0.75), 0.0, 0.85),
        'ash_dark': lambda: (*wood_tile((0.075, 0.078, 0.082), 25, ember=False), 0.0, 0.86),
        'smoke': lambda: (*cloth_tile((0.24, 0.36, 0.38), 26, dark=1.0, weave_amt=0.01, stain=0.2), 0.0, 0.95),
        'sash_red': lambda: (*cloth_tile((0.245, 0.048, 0.045), 27, dark=0.95, weave_amt=0.05, stain=0.5), 0.0, 0.62),
        'ember_cloth': lambda: (*wood_tile((0.105, 0.10, 0.10), 28, ember=False), 0.0, 0.9),
        'shadow_ink': lambda: (*cloth_tile((0.045, 0.085, 0.095), 29, dark=0.9, weave_amt=0.04, stain=0.3), 0.0, 0.5),
        'shadow_wrap': lambda: (*cloth_tile((0.14, 0.19, 0.20), 30, dark=0.95, weave_amt=0.04, stain=0.5), 0.0, 0.78),
    }

    for name, fn in specs.items():
        t = TILE_INDEX[name]
        col, r, *rest = fn()
        # col, rough, metallic, height
        if len(rest) == 2:
            mt, h = rest
        else:
            mt, h = 0.0, rest[0] if rest else 0.5
        if np.isscalar(h):
            h = np.full((T, T), float(h))
        col = np.clip(col, 0, 1).reshape(T, T, 3)
        # 图像坐标从上往下：tile 0 在最底一行
        row = (len(TILES) - 1 - t) // COLS if False else t // COLS
        col_i = t % COLS
        y0 = H - (row + 1) * T
        x0 = col_i * T
        base[y0:y0 + T, x0:x0 + T] = col
        height[y0:y0 + T, x0:x0 + T] = h.reshape(T, T)
        rough[y0:y0 + T, x0:x0 + T] = np.broadcast_to(np.asarray(r), (T, T))
        metal[y0:y0 + T, x0:x0 + T] = mt

    # 小格内边界轻微做旧，避免分区接缝过锐（仅基色）
    Image.fromarray((np.clip(base, 0, 1) * 255).astype(np.uint8), 'RGB').save(os.path.join(OUT, 'atlas_base.png'))
    nrm = normal_from_height(height, 2.2)
    Image.fromarray((nrm * 255).astype(np.uint8), 'RGB').save(os.path.join(OUT, 'atlas_normal.png'))
    orm = np.stack([np.ones((H, W)), np.clip(rough, 0.04, 1), np.clip(metal, 0, 1)], -1)
    Image.fromarray((orm * 255).astype(np.uint8), 'RGB').save(os.path.join(OUT, 'atlas_orm.png'))
    print('wrote atlas_base/normal/orm ->', OUT)


if __name__ == '__main__':
    main()
