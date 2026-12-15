import os, io
from PIL import Image

root = r'C:\Users\18007\Documents\deepseek-harness\default-workspace\lingxu\public\assets\mega'
MAXD = 1024
alpha_keep = ('B-O', 'Billboard', 'Alpha', 'alpha', '_A.', 'Mask')
n_fast = 0
saved_before = 0
saved_after = 0
for dp, dn, fn in os.walk(root):
    for f in fn:
        ext = os.path.splitext(f)[1].lower()
        if ext not in ('.png', '.jpg', '.jpeg'):
            continue
        p = os.path.join(dp, f)
        sz = os.path.getsize(p)
        saved_before += sz
        try:
            im = Image.open(p)
            im.load()
            w, h = im.size
            scale = min(1.0, MAXD / max(w, h))
            if scale < 1.0:
                im = im.resize((max(1, int(w * scale)), max(1, int(h * scale))), Image.LANCZOS)
            has_alpha = im.mode in ('RGBA', 'LA') or (ext == '.png' and im.info.get('transparency') is not None)
            keep_alpha = has_alpha and any(k in f for k in alpha_keep)
            if keep_alpha:
                im.convert('RGBA').save(p, 'PNG', optimize=True)
            else:
                im.convert('RGB').save(p, 'JPEG', quality=88, optimize=True)
            n_fast += 1
        except Exception as e:
            print('skip', f, e)
        saved_after += os.path.getsize(p)
print('converted', n_fast, 'MB', round(saved_before / 1e6, 1), '->', round(saved_after / 1e6, 1))
