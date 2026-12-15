import os, glob, shutil, json

root = r'C:\古风\megascans\VaultCache\FabLibrary'
dst_root = r'C:\Users\18007\Documents\deepseek-harness\default-workspace\lingxu\public\assets\mega'
os.makedirs(dst_root, exist_ok=True)

manifest = {}
total_mb = 0.0
for pkg in sorted(os.listdir(root)):
    d = os.path.join(root, pkg)
    if not os.path.isdir(d):
        continue
    cands = [g for g in glob.glob(os.path.join(d, '**', '*.gltf'), recursive=True) if 'extracted' in g.lower()]
    if not cands:
        continue
    best = None
    for g in cands:
        b = os.path.splitext(g)[0] + '.bin'
        sz = os.path.getsize(b) if os.path.exists(b) else 0
        if sz and (best is None or sz > best[1]):
            best = (g, sz)
    if not best:
        continue
    g = best[0]
    src_dir = os.path.dirname(g)
    out = os.path.join(dst_root, pkg)
    if not os.path.isdir(out):
        shutil.copytree(src_dir, out)
    rel = os.path.relpath(g, src_dir)
    rel = rel.replace(os.sep, '/')
    manifest[pkg] = rel
    total_mb += best[1] / 1e6

open(os.path.join(dst_root, 'manifest.json'), 'w', encoding='utf-8').write(
    json.dumps(manifest, ensure_ascii=False, indent=1))
print(len(manifest), round(total_mb, 1), 'MB bins')
print(json.dumps(manifest, ensure_ascii=False)[:600])
