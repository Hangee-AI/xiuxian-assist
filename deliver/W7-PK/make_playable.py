#!/usr/bin/env python3
"""W7-PK · 从当前 dist 打 1.0.0-rc.1 离线试玩包（不运行任何构建脚本）。

用法：
  python3 deliver/W7-PK/make_playable.py --dist dist
"""
import argparse
import hashlib
import json
import os
import shutil
import subprocess
import sys
import tempfile
import zipfile
from datetime import datetime, timezone

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
TOP = 'lingxu-1.0.0-rc2-playable'
DEFAULT_OUT = os.path.join(HERE, 'lingxu-1.0.0-rc2-playable.zip')

DELIVER_FILES = [
    'START.md',
    'OFFLINE.md',
    'FEEDBACK.md',
    'feedback-template.csv',
    'start.py',
    'start.bat',
]


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b''):
            h.update(chunk)
    return h.hexdigest()


def sha1_file(path):
    h = hashlib.sha1()
    with open(path, 'rb') as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b''):
            h.update(chunk)
    return h.hexdigest()


def git_out(*args):
    try:
        return subprocess.check_output(['git', '-C', ROOT, *args], text=True, stderr=subprocess.DEVNULL).strip()
    except Exception:
        return ''


def make_zip(stage_dir, out_path):
    if os.path.exists(out_path):
        os.remove(out_path)
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    if shutil.which('zip'):
        subprocess.run(['zip', '-rq', '-9', '-X', out_path, TOP], cwd=stage_dir, check=True)
        return
    with zipfile.ZipFile(out_path, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        for dp, dirs, fn in os.walk(stage_dir):
            dirs.sort()
            for f in sorted(fn):
                p = os.path.join(dp, f)
                zf.write(p, os.path.relpath(p, stage_dir))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dist', default=os.path.join(ROOT, 'dist'))
    ap.add_argument('--out', default=DEFAULT_OUT)
    args = ap.parse_args()
    dist = os.path.abspath(args.dist)
    if not os.path.isfile(os.path.join(dist, 'index.html')):
        print('缺少 index.html：--dist 必须指向已构建的静态目录', file=sys.stderr)
        return 2

    dist_files = []
    dist_bytes = 0
    for dp, dirs, fn in os.walk(dist):
        dirs.sort()
        for f in sorted(fn):
            p = os.path.join(dp, f)
            dist_files.append(os.path.relpath(p, dist).replace('\\', '/'))
            dist_bytes += os.path.getsize(p)

    tmp = tempfile.mkdtemp(prefix='w7pk-pack-')
    try:
        stage = os.path.join(tmp, TOP)
        os.makedirs(stage)
        shutil.copytree(dist, os.path.join(stage, 'dist'))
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
    entries = 0
    raw_bytes = 0
    with zipfile.ZipFile(out) as zf:
        for info in zf.infolist():
            entries += 1
            if not info.is_dir():
                files += 1
                raw_bytes += info.file_size

    entry_js = ''
    assets = os.path.join(dist, 'assets')
    if os.path.isdir(assets):
        for name in sorted(os.listdir(assets)):
            if name.startswith('index-') and name.endswith('.js'):
                entry_js = 'assets/' + name
                break
    meta = {
        'package': os.path.basename(out),
        'zip_bytes': os.path.getsize(out),
        'zip_sha256': sha256_file(out),
        'file_count': files,
        'zip_entries': entries,
        'uncompressed_bytes': raw_bytes,
        'top_level': TOP,
        'dist_file_count': len(dist_files),
        'dist_bytes': dist_bytes,
        'deliver_files': DELIVER_FILES,
        'source_repo': 'Hangee-AI/xiuxian-assist',
        'source_branch': 'lingxu/integration',
        'source_commit': git_out('rev-parse', 'origin/lingxu/integration'),
        'source_subject': git_out('log', '-1', '--format=%s', 'origin/lingxu/integration'),
        'source_version': '1.0.0-rc.1',
        'entry_js': entry_js,
        'entry_js_sha1': sha1_file(os.path.join(dist, entry_js)) if entry_js else '',
        'scenes_js_sha1': sha1_file(os.path.join(dist, 'scenes.js')),
        'generated_at': datetime.now(timezone.utc).isoformat(),
    }
    with open(os.path.join(HERE, 'pack-meta.json'), 'w', encoding='utf-8') as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)
        f.write('\n')
    print(f"OK {out}")
    print(f"bytes={meta['zip_bytes']} files={files} sha256={meta['zip_sha256']}")
    print(f"dist_files={len(dist_files)} dist_bytes={dist_bytes} source_commit={meta['source_commit'][:12]}")
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
