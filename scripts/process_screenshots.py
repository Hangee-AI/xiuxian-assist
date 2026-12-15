#!/usr/bin/env python3
# 把 3D 游戏实机截图（带 UI）处理成文字版 viewer 的水墨风背景：
# 1) 裁掉顶部标题条 + 底部操作提示  2) 裁到 16:9  3) 缩成 1600x900
# 4) 降饱和 + 冷蓝/暖金分离调 + 暗角，模拟水墨
import glob, os, math
from PIL import Image, ImageEnhance

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "lingxu") if os.path.isdir(os.path.join(ROOT, "lingxu")) else ROOT
OUT = os.path.join(ROOT, "dist-share", "assets", "pano")
os.makedirs(OUT, exist_ok=True)

# 调色参数全部开放为命令行参数，方便「看不见成片」时快速试浓淡
import argparse
ap = argparse.ArgumentParser(description="3D 截图 → 水墨风 viewer 背景（裁UI+分离调+暗角+噪点）")
ap.add_argument('--sat', type=float, default=0.5, help='饱和度保留比例（0=灰度,1=原彩）')
ap.add_argument('--tint', type=float, default=0.20, help='冷青灰/暖金分离调混入比例')
ap.add_argument('--vignette', type=float, default=0.5, help='径向暗角强度（边缘压暗下限=1-该值）')
ap.add_argument('--noise', type=float, default=0.012, help='微噪点强度（防 JPEG 色带）')
ap.add_argument('--top', type=float, default=0.11, help='裁掉顶部标题条的比例')
ap.add_argument('--bot', type=float, default=0.13, help='裁掉底部操作提示的比例')
ap.add_argument('--corner', type=float, default=0.22, help='四角额外压暗（埋角落 HUD）')
ap.add_argument('--q', type=int, default=88, help='JPEG 质量')
ARGS = ap.parse_args()
SAT, TINT, VIG, NOISE, TOP, BOT, CORNER, Q = (
    ARGS.sat, ARGS.tint, ARGS.vignette, ARGS.noise, ARGS.top, ARGS.bot, ARGS.corner, ARGS.q)

# 待处理原图：用户下载到项目根的 3D 截图
PATTERNS = [os.path.join(ROOT, "abyss*.png"), os.path.join(ROOT, "realm8.png")]
files = []
for p in PATTERNS:
    files += sorted(glob.glob(p))
assert files, "没找到 abyss-*.png / realm8.png"

try:
    import numpy as np
    HAVE_NP = True
except Exception:
    HAVE_NP = False

TOP, BOT = ARGS.top, ARGS.bot  # 裁掉顶部标题条 / 底部操作提示的比例（默认 0.11/0.13）


def vignette(w, h):
    if HAVE_NP:
        cx, cy = w / 2, h / 2
        ys, xs = np.mgrid[0:h, 0:w]
        d = np.sqrt((xs - cx) ** 2 + (ys - cy) ** 2) / math.hypot(cx, cy)
        v = 1 - 0.55 * np.clip((d - 0.55) / 0.45, 0, 1)
        return (v * 255).astype("uint8")
    return None


def corner_mask(w, h, strength):
    """四角额外压暗：游戏 HUD（血条/小地图）常躲在角落，径向暗角够不到。"""
    if not strength or strength <= 0:
        return np.zeros((h, w), dtype=np.float32)
    ys, xs = np.mgrid[0:h, 0:w]
    dx = np.minimum(xs, w - 1 - xs)
    dy = np.minimum(ys, h - 1 - ys)
    d = np.sqrt(dx * dx + dy * dy) / (min(w, h) * 0.42)
    m = np.clip(1 - d, 0, 1)
    return (m * m * strength).astype(np.float32)


stems = []
for f in files:
    stem = os.path.splitext(os.path.basename(f))[0]
    im = Image.open(f).convert("RGB")
    W, H = im.size
    im = im.crop((0, int(H * TOP), W, H - int(H * BOT)))
    W, H = im.size
    if W / H > 16 / 9:  # 太宽：裁两侧
        nw = int(H * 16 / 9)
        x = (W - nw) // 2
        im = im.crop((x, 0, x + nw, H))
    else:  # 太高：裁上下
        nh = int(W * 9 / 16)
        y = (H - nh) // 2
        im = im.crop((0, y, W, y + nh))
    # 水墨化：降饱和 → 微调对比 → 冷青灰暗部/暖金亮部分离调 → 暗角 → 极淡噪点
    if HAVE_NP:
        a = np.asarray(im.resize((1600, 900), Image.LANCZOS).convert("RGB"), dtype=np.float32) / 255.0
        lum = a[..., 0] * 0.299 + a[..., 1] * 0.587 + a[..., 2] * 0.114
        gray = np.stack([lum, lum, lum], -1)
        a = a * SAT + gray * (1 - SAT)                 # 饱和度
        a = np.clip((a - 0.5) * 0.97 + 0.5, 0, 1)      # 轻微降对比，画面更柔
        lum2 = np.clip(a[..., 0] * 0.299 + a[..., 1] * 0.587 + a[..., 2] * 0.114, 0, 1)
        shadow = np.array([0.11, 0.17, 0.31])         # 暗部：夜色青灰
        high = np.array([0.86, 0.74, 0.47])            # 亮部：一点暖金
        tint = (1 - lum2)[..., None] * shadow + lum2[..., None] * high
        a = a * (1 - TINT) + tint * TINT                # 分离调混入比例
        vig = vignette(1600, 900).astype(np.float32) / 255.0
        edge = (1 - VIG) + VIG * vig[..., None]         # 径向暗角（边缘压到 1-VIG）
        cm = corner_mask(1600, 900, CORNER)             # 四角额外压暗，藏 HUD
        a = a * np.clip(edge - cm[..., None], 0, 1)
        a = np.clip(a + np.random.normal(0, NOISE, a.shape).astype(np.float32), 0, 1)
        im = Image.fromarray((a * 255).astype("uint8"), "RGB")
    else:
        im = ImageEnhance.Color(im).enhance(0.5)
        im = ImageEnhance.Contrast(im).enhance(0.97)
        vig = vignette(1600, 900)
        if vig is not None:
            mask = Image.fromarray(vig, "L")
            im = Image.composite(im, ImageEnhance.Brightness(im).enhance(0.5), mask)
        tint = Image.new("RGB", (1600, 900), (38, 52, 78))
        im = Image.blend(im, tint, 0.06)
    out = os.path.join(OUT, stem + ".jpg")
    im.save(out, "JPEG", quality=Q)
    stems.append(stem)
    print(f"  {stem}.jpg  <-  {os.path.basename(f)}")

# 导出画廊清单（被 src/gallery-data.js 引用，esbuild 会打进 bundle，离线可用）
stems.sort()
with open(os.path.join(ROOT, "src", "gallery-data.js"), "w", encoding="utf-8") as g:
    g.write("// 自动生成（scripts/process_screenshots.py），请勿手改\n")
    g.write("export const GALLERY = [\n")
    g.write("".join(f"  {s!r},\n" for s in stems))
    g.write("];\n")
print("清单已写 src/gallery-data.js，共", len(stems), "张")
print("完成，输出到", OUT)

