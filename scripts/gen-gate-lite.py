#!/usr/bin/env python3
"""生成标题页轻量动态背景 gate-lite.webp（程序化占位，待正式美术替换）。

源图用仓库已有的 H-03 山门图 public/assets/scenes/gate-v3.jpg，
输出 24 帧、720×405 的循环 WebP（约 150–180 KB）：
- 缓慢呼吸缩放 + 轻微横纵漂移（首尾周期闭合，循环无跳帧）
- 叠加确定性低频雾气层（屏幕混合），给静态图一点风摆与呼吸感
同时写到：
  assets/scenes/gate-lite.webp          # Vite 构建时参与内容哈希，首页引用
  public/assets/scenes/gate-lite.webp   # publish.sh 显式同步到 dist-share 的源

用法：python3 scripts/gen-gate-lite.py
"""
from pathlib import Path
import io
import math
import random

from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public" / "assets" / "scenes" / "gate-v3.jpg"
OUTS = [
    ROOT / "assets" / "scenes" / "gate-lite.webp",
    ROOT / "public" / "assets" / "scenes" / "gate-lite.webp",
]
W, H = 720, 405
FRAMES = 24
QUALITY = 52
DURATION_MS = 60


def build_frames():
    src = Image.open(SRC).convert("RGB")
    base = src.resize((W, H), Image.LANCZOS)

    # 确定性低频雾气：46 个随机椭圆 → 高斯模糊；每帧裁不同偏移，形成缓慢流动
    random.seed(20261217)
    fog_w, fog_h = W + 160, H + 120
    blobs = Image.new("L", (fog_w, fog_h), 0)
    draw = ImageDraw.Draw(blobs)
    for _ in range(46):
        x = random.randint(-80, fog_w + 80)
        y = random.randint(-40, fog_h + 80)
        r = random.randint(30, 110)
        v = random.randint(18, 55)
        draw.ellipse((x - r, y - r * 0.55, x + r, y + r * 0.55), fill=v)
    blobs = blobs.filter(ImageFilter.GaussianBlur(34))

    frames = []
    for i in range(FRAMES):
        t = i / FRAMES
        # 周期函数保证第 N 帧接回第 0 帧不跳
        z = 1.018 + 0.018 * math.sin(2 * math.pi * t)
        cx = W / 2 + 10 * math.sin(2 * math.pi * t)
        cy = H / 2 + 5 * math.cos(2 * math.pi * t)
        cw, ch = W / z, H / z
        box = (
            max(0.0, cx - cw / 2),
            max(0.0, cy - ch / 2),
            min(float(W), cx + cw / 2),
            min(float(H), cy + ch / 2),
        )
        fr = base.crop(tuple(int(round(v)) for v in box)).resize((W, H), Image.BICUBIC)

        ox = int(80 + 35 * math.sin(2 * math.pi * t))
        oy = int(60 + 12 * math.cos(2 * math.pi * t))
        fog = blobs.crop((ox, oy, ox + W, oy + H))
        fog_rgb = Image.merge(
            "RGB",
            (
                fog.point(lambda v: int(v * 0.95)),
                fog.point(lambda v: int(v * 1.05)),
                fog.point(lambda v: int(v * 1.12)),
            ),
        )
        fr = ImageChops.screen(fr, fog_rgb.point(lambda v: int(v * 0.55)))
        frames.append(fr)
    return frames


def main():
    frames = build_frames()
    buf = io.BytesIO()
    frames[0].save(
        buf,
        format="WEBP",
        save_all=True,
        append_images=frames[1:],
        duration=DURATION_MS,
        loop=0,
        quality=QUALITY,
        method=4,
    )
    data = buf.getvalue()
    for out in OUTS:
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_bytes(data)
        print(f"✓ {out.relative_to(ROOT)} · {len(data)} B · {W}×{H} · {FRAMES} 帧")


if __name__ == "__main__":
    main()
