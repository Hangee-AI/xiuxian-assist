#!/usr/bin/env python3
"""把线上 1.0-rc 静态构建打成 F5 离线试玩包（不运行任何构建脚本）。

用法：
  python3 deliver/W7-F5/make_playable.py --site /tmp/lx-deploy
"""
import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import zipfile
from datetime import datetime, timezone

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
TOP = 'lingxu-1.0-rc-playable'
DEFAULT_OUT = os.path.join(HERE, 'lingxu-1.0-rc-playable.zip')

DELIVER_FILES = [
    'README.md',
    'OFFLINE.md',
    'FEEDBACK.md',
    'feedback-template.csv',
    'start.py',
    'start.bat',
]

# 当前线上 1.0-rc 构建里无引用、或与保留副本逐字节相同的旧文件。
DEAD_FILES = [
    'assets/scenes/sect-map.jpg',
    'assets/scenes/gate-v2.jpg',
    'assets/scenes/gate-lite.webp',
    'assets/scenes/plaza-sky.jpg',
    'assets/scenes/sect-map2.jpg',
    'assets/pano/forest7.jpg',
    'assets/beasts/bear.jpg',
    'assets/beasts/serpent.jpg',
    'assets/beasts/toad.jpg',
    'assets/beasts/spider.jpg',
    'assets/gate-lite-DLIx-RSd.webp',
    'assets/video/intro-poster.jpg',
    'assets/video/intro-b-poster.jpg',
    '_headers',
]

DEAD_DIRS = [
    'assets/dungeon/hero3_meowa',
]


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b''):
            h.update(chunk)
    return h.hexdigest()


def git_out(site, *args):
    try:
        return subprocess.check_output(['git', '-C', site, *args], text=True, stderr=subprocess.DEVNULL).strip()
    except Exception:
        return ''


def prune(site_root):
    removed = []
    # 1) 剑狱/后山：有同名 webp 时只保留 webp（dungeon.html 优先取 webp）。
    for dp, _, fn in os.walk(os.path.join(site_root, 'assets', 'dungeon')):
        for f in fn:
            if not f.endswith('.webp'):
                continue
            stem = f[:-5]
            for ext in ('.jpg', '.jpeg', '.png'):
                sib = os.path.join(dp, stem + ext)
                if os.path.exists(sib):
                    os.remove(sib)
                    removed.append(os.path.relpath(sib, site_root))
    # 2) 明确未被当前构建引用的旧目录/旧文件。
    for rel in DEAD_DIRS:
        d = os.path.join(site_root, rel)
        if os.path.isdir(d):
            for dp, _, fn in os.walk(d):
                for f in fn:
                    p = os.path.join(dp, f)
                    removed.append(os.path.relpath(p, site_root))
            shutil.rmtree(d)
    for rel in DEAD_FILES:
        p = os.path.join(site_root, rel)
        if os.path.exists(p):
            os.remove(p)
            removed.append(rel)
    # 3) 旧哈希入口包：仅保留当前 HTML 引用到的 index-*.js/css。
    html_text = ''
    for f in os.listdir(site_root):
        if f.endswith('.html'):
            try:
                html_text += open(os.path.join(site_root, f), encoding='utf-8', errors='ignore').read()
            except Exception:
                pass
    assets_dir = os.path.join(site_root, 'assets')
    if os.path.isdir(assets_dir):
        for f in sorted(os.listdir(assets_dir)):
            if re.match(r'index-[A-Za-z0-9_-]+\.(js|css)$', f) and f not in html_text:
                p = os.path.join(assets_dir, f)
                os.remove(p)
                removed.append('assets/' + f)
    return sorted(set(removed))


def copy_site(site, dst):
    def ignore(_dir, names):
        skip = {'.git', 'node_modules'}
        return [n for n in names if n in skip or n.endswith('.map')]
    shutil.copytree(site, dst, ignore=ignore)


def make_zip(stage_dir, out_path):
    if os.path.exists(out_path):
        os.remove(out_path)
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    if shutil.which('zip'):
        subprocess.run(['zip', '-rq', '-9', '-X', out_path, TOP], cwd=stage_dir, check=True)
        return
    with zipfile.ZipFile(out_path, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        for dp, _, fn in os.walk(stage_dir):
            for f in sorted(fn):
                p = os.path.join(dp, f)
                zf.write(p, os.path.relpath(p, stage_dir))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--site', required=True, help='线上 1.0-rc 静态构建目录（不是源码目录）')
    ap.add_argument('--out', default=DEFAULT_OUT)
    args = ap.parse_args()
    site = os.path.abspath(args.site)
    if not os.path.isfile(os.path.join(site, 'index.html')):
        print('缺少 index.html：--site 必须指向已构建的静态站目录', file=sys.stderr)
        return 2
    if not os.path.isfile(os.path.join(site, 'assets', 'index-zR0I_6LY.js')):
        print('警告：未找到 1.0-rc 入口 assets/index-zR0I_6LY.js，请确认目录', file=sys.stderr)

    tmp = tempfile.mkdtemp(prefix='w7f5-pack-')
    try:
        stage = os.path.join(tmp, TOP)
        copy_site(site, stage)
        removed = prune(stage)
        for f in DELIVER_FILES:
            src = os.path.join(HERE, f)
            if not os.path.isfile(src):
                print('缺少交付文件：' + src, file=sys.stderr)
                return 2
            shutil.copy2(src, os.path.join(stage, f))
        os.chmod(os.path.join(stage, 'start.py'), 0o755)
        make_zip(tmp, os.path.abspath(args.out))
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

    out = os.path.abspath(args.out)
    files = 0
    raw_bytes = 0
    with zipfile.ZipFile(out) as zf:
        for info in zf.infolist():
            if not info.is_dir():
                files += 1
                raw_bytes += info.file_size
    meta = {
        'package': os.path.basename(out),
        'zip_bytes': os.path.getsize(out),
        'zip_sha256': sha256_file(out),
        'file_count': files,
        'uncompressed_bytes': raw_bytes,
        'top_level': TOP,
        'source_repo': 'Hangee-AI/xiuxian-little-game-',
        'source_commit': git_out(site, 'rev-parse', 'HEAD'),
        'source_subject': git_out(site, 'log', '-1', '--format=%s'),
        'entry_js': 'assets/index-zR0I_6LY.js',
        'pruned_count': len(removed),
        'pruned_files': removed,
        'generated_at': datetime.now(timezone.utc).isoformat(),
    }
    meta_path = os.path.join(HERE, 'pack-meta.json')
    with open(meta_path, 'w', encoding='utf-8') as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)
        f.write('\n')
    print(f"OK {out}")
    print(f"bytes={meta['zip_bytes']} files={files} sha256={meta['zip_sha256']}")
    print(f"pruned={len(removed)} source_commit={meta['source_commit'][:12]}")
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
