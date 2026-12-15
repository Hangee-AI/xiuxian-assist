"""把 review-materials 抓到的逐帧 JPEG 编成 120fps MP4 + 帧表 + 400% 目检图。"""
import json, os, subprocess, shutil
from PIL import Image, ImageDraw, ImageFont
import imageio_ffmpeg

ROOT = os.path.abspath('art-refs/verify/review-2026-12-02')
META = json.load(open(os.path.join(ROOT, 'capture-meta.json'), encoding='utf-8'))
VID = os.path.join(ROOT, 'videos'); os.makedirs(VID, exist_ok=True)
ZOOM = os.path.join(ROOT, 'zoom'); os.makedirs(ZOOM, exist_ok=True)
FF = imageio_ffmpeg.get_ffmpeg_exe()
try:
    FONT = ImageFont.truetype('C:/Windows/Fonts/consola.ttf', 22)
except Exception:
    FONT = ImageFont.load_default()

def annotate(src, dst, text):
    im = Image.open(src).convert('RGB')
    dr = ImageDraw.Draw(im)
    dr.rectangle([10, 10, 760, 46], fill=(0, 0, 0))
    dr.text((16, 14), text, font=FONT, fill=(120, 255, 255))
    im.save(dst, quality=94)

for cid, c in META['clips'].items():
    d = os.path.join(ROOT, '_frames', cid)
    ann = os.path.join(ROOT, '_frames', cid + '_ann')
    os.makedirs(ann, exist_ok=True)
    for i in range(c['frames']):
        hs = max(0.0, c['trace'][i]['hitstop'])
        st = c['trace'][i]['slowT']
        annotate(os.path.join(d, f'f{i:03d}.jpg'), os.path.join(ann, f'f{i:03d}.jpg'),
                 f'{cid.upper()}  F{i:03d}/071   hitstop {hs:.4f}s   slow {st:.2f}')
    out = os.path.join(VID, f'clip-{cid}-120fps.mp4')
    cmd = [FF, '-y', '-framerate', '120', '-i', os.path.join(ann, 'f%03d.jpg'),
           '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p',
           '-r', '120', '-movflags', '+faststart', out]
    p = subprocess.run(cmd, capture_output=True, text=True)
    if p.returncode != 0:
        print('ffmpeg FAIL', cid, p.stderr[-800:]); raise SystemExit(1)
    print('video', out, os.path.getsize(out))

    # 帧表：第 8–27 帧，4×5，带帧号与 hitstop，方便一屏数冻结帧
    tw, th = 280, 150
    sheet = Image.new('RGB', (tw * 4, th * 5), (12, 14, 18))
    dr = ImageDraw.Draw(sheet)
    for k, idx in enumerate(range(8, 28)):
        im = Image.open(os.path.join(d, f'f{idx:03d}.jpg')).convert('RGB').resize((tw, th), Image.LANCZOS)
        x, y = (k % 4) * tw, (k // 4) * th
        sheet.paste(im, (x, y))
        hs = max(0.0, c['trace'][idx]['hitstop'])
        dr.rectangle([x, y, x + tw, y + 20], fill=(0, 0, 0))
        dr.text((x + 4, y + 3), f'F{idx:03d}  hs={hs:.3f}', font=FONT, fill=(120, 255, 255))
    sheet.save(os.path.join(VID, f'clip-{cid}-framesheet.png'))
    print('sheet', cid)

# 400% 目检：NEAREST 放大，保留像素边缘
def zoom(src, box, name, scale=4):
    im = Image.open(os.path.join(ROOT, 'screenshots', src)).convert('RGB')
    crop = im.crop(box)
    crop.resize((crop.width * scale, crop.height * scale), Image.NEAREST).save(os.path.join(ZOOM, name))
    print('zoom', name, crop.size)

zoom('combat-1.png', (300, 270, 500, 480), 'zoom-1-character-400.png')
zoom('combat-1.png', (0, 60, 380, 300), 'zoom-2-background-400.png')
zoom('combat-2.png', (450, 260, 720, 470), 'zoom-3-impact-400.png')
zoom('combat-1.png', (0, 0, 300, 130), 'zoom-4-hud-400.png')
zoom('ui-pause.png', (700, 80, 1040, 405), 'zoom-5-settings-400.png')

# 清掉临时帧（保留 capture-meta.json 便于复现）
for cid in META['clips']:
    shutil.rmtree(os.path.join(ROOT, '_frames', cid), ignore_errors=True)
    shutil.rmtree(os.path.join(ROOT, '_frames', cid + '_ann'), ignore_errors=True)
try:
    os.rmdir(os.path.join(ROOT, '_frames'))
except OSError:
    pass
