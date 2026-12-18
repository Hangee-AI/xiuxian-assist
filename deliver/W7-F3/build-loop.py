#!/usr/bin/env python3
"""Build the silent 15-20s hero loop for the W7-F3 landing page.

Input: real 1.0-rc screenshots (W7-F2) + W7-B1 key art, 1920x1080.
Output: docs/store/media/landing-loop-1080p.mp4 (1280x720, no audio, 17.55s).
The loop is an honest still-frame edit (slow push + crossfade), not live footage.
"""
import subprocess
import sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
IMG = ROOT / "docs/store/img"
OUT = ROOT / "docs/store/media/landing-loop-1080p.mp4"

SCENES = [
    ("keyart-title-16x9.jpg", "in"),
    ("w7f2-s02-map-1920x1080.png", "in"),
    ("w7f2-s03-event-1920x1080.png", "out"),
    ("w7f2-s05-echo-1920x1080.png", "in"),
    ("w7f2-s04-ledger-1920x1080.png", "out"),
    ("w7f2-s14-trib-1920x1080.png", "in"),
    ("w7f2-s07-duel-1920x1080.png", "out"),
    ("w7f2-s08-craft-1920x1080.png", "in"),
]
W, H = 1280, 720
FPS = 24
SCENE = 2.5
XF = 0.35
TOTAL = len(SCENES) * SCENE - (len(SCENES) - 1) * XF
NFRAMES = round(TOTAL * FPS)


def load_frame(path: Path) -> Image.Image:
    im = Image.open(path).convert("RGB")
    # cover-crop to 16:9 at 1920x1080 then scale for speed
    if im.width * 9 != im.height * 16:
        target_ratio = 16 / 9
        ratio = im.width / im.height
        if ratio > target_ratio:
            nw = int(im.height * target_ratio)
            left = (im.width - nw) // 2
            im = im.crop((left, 0, left + nw, im.height))
        else:
            nh = int(im.width / target_ratio)
            top = (im.height - nh) // 2
            im = im.crop((0, top, im.width, top + nh))
    return im.resize((W * 2, H * 2), Image.LANCZOS)


def render_scene(im: Image.Image, t: float, direction: str) -> Image.Image:
    p = min(max(t / SCENE, 0.0), 1.0)
    p = p * p * (3 - 2 * p)
    zoom = 1.07 - 0.05 * (p if direction == "in" else 1 - p)
    cw, ch = im.width / zoom, im.height / zoom
    # slight horizontal drift
    drift = (p - 0.5) * (im.width - cw) * 0.35
    left = min(max((im.width - cw) / 2 + drift, 0), im.width - cw)
    top = (im.height - ch) / 2
    box = (left, top, left + cw, top + ch)
    return im.resize((W, H), Image.BILINEAR, box=box)


def main() -> int:
    frames = [load_frame(IMG / name) for name, _ in SCENES]
    stem = SCENE - XF
    step = W * H * 3

    cmd = [
        "ffmpeg", "-y", "-loglevel", "error",
        "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
        "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "24",
        "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(OUT),
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    assert proc.stdin is not None

    for n in range(NFRAMES):
        t = n / FPS
        active = []
        for i, (_name, direction) in enumerate(SCENES):
            start = i * stem
            if start <= t < start + SCENE or (i == len(SCENES) - 1 and t >= start):
                local = t - start
                active.append((i, local))
        if not active:
            active = [(0, 0.0)]
        out = render_scene(frames[active[0][0]], active[0][1], SCENES[active[0][0]][1])
        if len(active) > 1:
            i2, local2 = active[1]
            nxt = render_scene(frames[i2], local2, SCENES[i2][1])
            start2 = i2 * stem
            elapsed = t - start2
            alpha = min(max(elapsed / XF, 0.0), 1.0)
            out = Image.blend(out, nxt, alpha)
        proc.stdin.write(out.tobytes())
    proc.stdin.close()
    rc = proc.wait()
    if rc != 0:
        print(f"ffmpeg failed: {rc}", file=sys.stderr)
        return rc
    print(f"built {OUT} frames={NFRAMES} duration={TOTAL:.2f}s size={OUT.stat().st_size}B")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
