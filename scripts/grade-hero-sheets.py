import io, os, sys
from PIL import Image, ImageFilter, ImageEnhance
import numpy as np

ROOT = r'C:\Users\18007\Documents\deepseek-harness\default-workspace\lingxu'
SRC = os.path.join(ROOT, 'public', 'assets', 'dungeon', 'xianxia', 'hero3')
DST = os.path.join(ROOT, 'public', 'assets', 'dungeon', 'hero3_graded')

SHADOW = (14, 19, 25)
RIM = (47, 211, 162)


def grade(im: Image.Image) -> Image.Image:
    im = im.convert('RGBA')
    a = np.asarray(im.getchannel('A')).astype(np.float32) / 255.0
    rgb = np.asarray(im.convert('RGB')).astype(np.float32) / 255.0

    # 压暗部、抬中间调（gamma 0.9），再加 8% 饱和
    rgb = np.clip(rgb ** 1.05, 0, 1)
    lum = (rgb * np.array([0.299, 0.587, 0.114], np.float32)).sum(axis=2, keepdims=True)
    rgb = np.clip(lum + (rgb - lum) * 1.08, 0, 1)
    # 阴影向 #0E1319 收
    shadow_w = np.clip(1.0 - lum / 0.35, 0, 1) * 0.25
    rgb = rgb * (1 - shadow_w) + np.array([c / 255 for c in SHADOW], np.float32) * shadow_w

    graded = Image.fromarray((np.clip(rgb, 0, 1) * 255).astype(np.uint8), 'RGB')

    # alpha 膨胀 1px 做深色描边（只在原图透明区外的外缘）
    alpha = im.getchannel('A')
    dil = alpha.filter(ImageFilter.MaxFilter(3))
    edge = np.asarray(dil).astype(np.int16) - np.asarray(alpha).astype(np.int16)
    edge = np.clip(edge, 0, 255).astype(np.uint8)

    outline = Image.new('RGBA', im.size, SHADOW + (255,))
    outline.putalpha(Image.fromarray((np.asarray(edge, np.float32) * 0.72).astype(np.uint8)))

    # 右上 1px 轮廓光：alpha 膨胀后与自身的差，取右上方向
    a_arr = np.asarray(alpha)
    shift = np.zeros_like(a_arr)
    h, w = a_arr.shape
    shift[:, 1:] = a_arr[:, :-1]      # 右邻
    shift[1:, :] = np.maximum(shift[1:, :], a_arr[:-1, :])  # 下邻（屏幕下方）
    rim_mask = np.clip(shift.astype(np.int16) - a_arr.astype(np.int16), 0, 255).astype(np.uint8)
    rim_layer = Image.new('RGBA', im.size, RIM + (255,))
    rim_layer.putalpha(Image.fromarray((np.asarray(rim_mask, np.float32) * 0.51).astype(np.uint8)))

    out = Image.new('RGBA', im.size, (0, 0, 0, 0))
    out = Image.alpha_composite(out, outline)
    out = Image.alpha_composite(out, graded.convert('RGBA'))
    out = Image.alpha_composite(out, rim_layer)
    # 用原 alpha 收边，避免 outline 把整体扩成大一圈
    out.putalpha(alpha)
    return out


def main():
    os.makedirs(DST, exist_ok=True)
    n = 0
    for cls in ('sword', 'blade', 'spear'):
        src_dir = os.path.join(SRC, cls)
        dst_dir = os.path.join(DST, cls)
        os.makedirs(dst_dir, exist_ok=True)
        for name in sorted(os.listdir(src_dir)):
            if not name.lower().endswith('.png'):
                continue
            src = os.path.join(src_dir, name)
            im = Image.open(src)
            g = grade(im)
            g.save(os.path.join(dst_dir, name))
            g.save(os.path.join(dst_dir, name[:-4] + '.webp'), 'WEBP', quality=90, method=4)
            n += 1
    print('graded', n, 'sheets x2 formats')


if __name__ == '__main__':
    main()
