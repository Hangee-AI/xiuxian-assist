#!/usr/bin/env python3
"""W7-PK 交付自检：试玩包结构/哈希/逐字节一致、版本与文档、P-21 引用、浏览器冒烟证据。"""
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

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
ZIP = os.path.join(HERE, 'lingxu-1.0.0-rc2-playable.zip')
TOP = 'lingxu-1.0.0-rc2-playable'
DIST = os.path.join(ROOT, 'dist')
EVIDENCE = os.path.join(ROOT, 'docs', 'review', 'w7', 'PK')
REPORT = os.path.join(ROOT, 'docs', 'handoff', 'REPORT_W7-PK.md')
P21 = os.path.join(ROOT, 'docs', 'packaging', 'P-21-playtest-kit.md')
P21V3 = os.path.join(ROOT, 'docs', 'packaging', 'P-21-v3')
LEGAL = os.path.join(ROOT, 'src', 'legal-config.js')

REQUIRED_TOP = ['START.md', 'OFFLINE.md', 'FEEDBACK.md', 'feedback-template.csv', 'start.py', 'start.bat']
EXPECTED_DIST_FILES = 224
EXPECTED_DIST_BYTES = 29169087
ZIP_LIMIT = 60_000_000

checks = []


def check(ok, label, detail=''):
    checks.append({'ok': bool(ok), 'label': label, 'detail': str(detail)})
    if not ok:
        print(f'FAIL {label} {detail}')


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b''):
            h.update(chunk)
    return h.hexdigest()


def read(path):
    with open(path, encoding='utf-8', errors='ignore') as f:
        return f.read()


def parse_ai_disclosure():
    text = read(LEGAL)
    m = re.search(r'aiDisclosure:\s*\[(.*?)\n\s*\],', text, re.S)
    if not m:
        return []
    return [s.replace("\\'", "'").replace('\\\\', '\\') for s in re.findall(r"'((?:[^'\\]|\\.)*)'", m.group(1))]


def list_dist_files(root):
    out = {}
    for dp, dirs, fn in os.walk(root):
        dirs.sort()
        for f in sorted(fn):
            p = os.path.join(dp, f)
            out[os.path.relpath(p, root).replace('\\', '/')] = sha256_file(p)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--write-evidence', action='store_true')
    args = ap.parse_args()

    meta = json.load(open(os.path.join(HERE, 'pack-meta.json'), encoding='utf-8'))
    smoke = json.load(open(os.path.join(EVIDENCE, 'offline-smoke.json'), encoding='utf-8'))

    # --- 包体基础 ---
    check(os.path.isfile(ZIP), 'zip 存在', ZIP)
    if not os.path.isfile(ZIP):
        return finish(args, meta, smoke)
    zbytes = os.path.getsize(ZIP)
    zsha = sha256_file(ZIP)
    check(zbytes <= ZIP_LIMIT, 'zip ≤60MB (60,000,000 B)', f'{zbytes} B')
    check(zbytes == meta['zip_bytes'], 'pack-meta zip_bytes 一致', zbytes)
    check(zsha == meta['zip_sha256'], 'pack-meta zip_sha256 一致', zsha)

    with zipfile.ZipFile(ZIP) as zf:
        bad = zf.testzip()
        check(bad is None, 'zip 完整性 testzip 通过', bad or '')
        infos = zf.infolist()
        files = [i for i in infos if not i.is_dir()]
        names = [i.filename for i in infos]
        file_names = [i.filename for i in files]
        check(len(files) == meta['file_count'] == 230, '包内文件数 = 230', len(files))
        for req in REQUIRED_TOP:
            check(f'{TOP}/{req}' in file_names, f'顶层文件 {req}')
        check(f'{TOP}/dist/index.html' in file_names, '顶层 dist/index.html')
        dist_entries = [n for n in file_names if n.startswith(f'{TOP}/dist/')]
        check(len(dist_entries) == EXPECTED_DIST_FILES, '包内 dist 文件数 = 224', len(dist_entries))
        dist_raw = sum(i.file_size for i in files if i.filename.startswith(f'{TOP}/dist/'))
        check(dist_raw == EXPECTED_DIST_BYTES, '包内 dist 解压字节 = 29,169,087', dist_raw)
        bad_paths = [n for n in names if any(x in n.lower() for x in ('.git/', 'node_modules/', '.map', 'github' + '_pat_', 'x-access' + '-token'))]
        check(not bad_paths, '无源码/.git/node_modules/source map/token', bad_paths[:5])
        check(len(names) == meta['zip_entries'], 'zip 条目数一致', len(names))

        # 解压到临时目录，与工作区 dist 逐字节一致
        tmp = tempfile.mkdtemp(prefix='w7pk-verify-')
        try:
            zf.extractall(tmp)
            ext_dist = os.path.join(tmp, TOP, 'dist')
            ws = list_dist_files(DIST)
            ex = list_dist_files(ext_dist)
            check(set(ws) == set(ex), '解压 dist 文件清单与工作区 dist 一致', f'ws={len(ws)} ex={len(ex)}')
            diff = [k for k in ws if ex.get(k) != ws[k]]
            check(not diff, '解压 dist 与工作区 dist 逐字节一致', diff[:5])
            top_diff = [n for n in REQUIRED_TOP if sha256_file(os.path.join(tmp, TOP, n)) != sha256_file(os.path.join(HERE, n))]
            check(not top_diff, '包内顶层交付文件与 deliver/W7-PK 源文件一致', top_diff)
            check(len(ws) == EXPECTED_DIST_FILES, '工作区 dist 文件数 = 224', len(ws))
            # 版本字符串
            idx_js = os.path.join(ext_dist, 'assets', 'index-D2QucCYV.js')
            check(os.path.isfile(idx_js), '入口 assets/index-D2QucCYV.js 存在')
            js = read(idx_js) if os.path.isfile(idx_js) else ''
            check('1.0.0-rc.1' in js, '入口 JS 含 1.0.0-rc.1')
            all_hits = []
            for rel in ['index.html', 'scenes.html', 'assets/index-D2QucCYV.js', 'scenes.js']:
                p = os.path.join(ext_dist, rel)
                if os.path.isfile(p) and '0.4.0' in read(p):
                    all_hits.append(rel)
            check(not all_hits, '构建产物无 0.4.0 残留', all_hits)
            check(meta['entry_js'] == 'assets/index-D2QucCYV.js', 'pack-meta entry_js')
        finally:
            shutil.rmtree(tmp, ignore_errors=True)

    # 包内文档与 P-21 一致性
    check(sha256_file(os.path.join(HERE, 'FEEDBACK.md')) == sha256_file(os.path.join(P21V3, '03-feedback-form.md')), 'FEEDBACK.md 与 P-21-v3/03 一致')
    for name in ['01-host-script-15min.md', '02-observe-sheet.md', '03-feedback-form.md', '04-recovery-template.md', '04-summary-template.csv', '05-consent-and-privacy-15min.md']:
        check(sha256_file(os.path.join(HERE, 'host', name)) == sha256_file(os.path.join(P21V3, name)), f'host/{name} 与 P-21-v3 一致')

    p21 = read(P21)
    check('lingxu-1.0.0-rc2-playable.zip' in p21, 'P-21 引用新包名')
    check('22,162,423' in p21, 'P-21 引用新包大小')
    check(zsha in p21, 'P-21 引用新 sha256')
    check('v1.0.0-rc.1' in p21 and '1.0.0-rc.1' in p21, 'P-21 引用新版本号')
    check('deliver/W7-PK' in p21, 'P-21 引用 deliver/W7-PK')
    check('lingxu-1.0-rc-playable.zip' not in p21 and '96afb3ea' not in p21 and '57,156,216' not in p21, 'P-21 无旧包名/sha/大小残留')
    p21v3 = ''.join(read(os.path.join(P21V3, f)) for f in os.listdir(P21V3) if f.endswith(('.md', '.csv')))
    check('lingxu-1.0.0-rc2-playable.zip' in p21v3 and 'v1.0.0-rc.1' in p21v3, 'P-21-v3 引用新包与版本')
    check('lingxu-1.0-rc-playable.zip' not in p21v3, 'P-21-v3 无旧包名残留')
    check('57,156,216' not in p21v3 and '96afb3ea' not in p21v3, 'P-21-v3 无旧包大小/sha 残留')

    ai = parse_ai_disclosure()
    check(len(ai) == 7, 'legal-config aiDisclosure 7 条', len(ai))
    offline = read(os.path.join(HERE, 'OFFLINE.md'))
    check(all(line in offline for line in ai), 'OFFLINE.md 逐条包含 AI 披露原文')
    check('v1.0.0-rc.1' in read(os.path.join(HERE, 'START.md')), 'START.md 含版本 v1.0.0-rc.1')
    check('88 条 `BLOCKED`' in offline and '0/5（BLOCKED）' in offline, 'OFFLINE 保留 88 BLOCKED / 0/5')

    # 浏览器冒烟证据
    check(smoke.get('result') == 'PASS', 'offline-smoke.json result=PASS', smoke.get('result'))
    for k, v in (smoke.get('checks') or {}).items():
        check(bool(v), f'offline-smoke check {k}', v)
    t = smoke.get('titleAndFirstCard', {})
    check(t.get('titleVersionText') == 'v1.0.0-rc.1 · 存档只留本机', '页脚显示 v1.0.0-rc.1', t.get('titleVersionText'))
    check(isinstance(t.get('firstCardMs'), (int, float)) and t['firstCardMs'] <= 30000, '首卡 ≤30s', t.get('firstCardMs'))
    check((smoke.get('breakthrough') or {}).get('breakthroughCineOpened') is True, '破境演出打开')
    check((smoke.get('annualCards') or {}).get('annualCardsOpened') is True, '年度行动卡打开')
    shots = os.path.join(EVIDENCE, 'shots')
    for shot in ['footer-version-1440.png', 'first-card-1440.png', 'breakthrough-cine-1440.png', 'annual-cards-1440.png']:
        check(os.path.isfile(os.path.join(shots, shot)), f'证据截图 {shot}')

    # 报告 & 证据存在
    check(os.path.isfile(REPORT), 'REPORT_W7-PK.md 存在')
    check(not os.path.exists(os.path.join(HERE, 'BLOCKED.md')), '旧 BLOCKED.md 已移除')

    # 密钥扫描
    token_pat = 'github' + '_pat_'
    access_pat = 'x-access' + '-token'
    for base in (HERE, EVIDENCE):
        for dp, _, fn in os.walk(base):
            for f in fn:
                if f.endswith(('.md', '.json', '.txt', '.py', '.csv')):
                    p = os.path.join(dp, f)
                    if token_pat in read(p) or access_pat in read(p):
                        check(False, f'无 token 泄露 {p}')
    return finish(args, meta, smoke)


def finish(args, meta, smoke):
    passed = sum(1 for c in checks if c['ok'])
    total = len(checks)
    result = 'PASS' if passed == total else 'FAIL'
    summary = f'W7-PK verify: {result} {passed}/{total}'
    print(summary)
    if args.write_evidence:
        os.makedirs(EVIDENCE, exist_ok=True)
        with open(os.path.join(EVIDENCE, 'verify-output.txt'), 'w', encoding='utf-8') as f:
            f.write(summary + '\n')
        manifest = {
            'card': 'W7-PK',
            'result': result,
            'checks_summary': {'passed': passed, 'total': total, 'result': result},
            'checks': checks,
            'zip': {
                'path': 'deliver/W7-PK/lingxu-1.0.0-rc2-playable.zip',
                'bytes': meta.get('zip_bytes'),
                'sha256': meta.get('zip_sha256'),
                'entries': meta.get('zip_entries'),
                'files': meta.get('file_count'),
                'dist_files': meta.get('dist_file_count'),
                'dist_bytes': meta.get('dist_bytes'),
                'top_level': meta.get('top_level'),
            },
            'source': {
                'repo': meta.get('source_repo'),
                'branch': meta.get('source_branch'),
                'commit': meta.get('source_commit'),
                'subject': meta.get('source_subject'),
                'version': meta.get('source_version'),
                'entry_js': meta.get('entry_js'),
                'entry_js_sha1': meta.get('entry_js_sha1'),
                'scenes_js_sha1': meta.get('scenes_js_sha1'),
            },
            'browser_smoke': {
                'result': smoke.get('result'),
                'checks': smoke.get('checks'),
                'titleVersionText': smoke.get('titleAndFirstCard', {}).get('titleVersionText'),
                'firstCardMs': smoke.get('titleAndFirstCard', {}).get('firstCardMs'),
                'firstCardTitle': smoke.get('titleAndFirstCard', {}).get('firstCardTitle'),
                'breakthroughTitle': (smoke.get('breakthrough', {}).get('breakthroughOverlay') or {}).get('title'),
                'annualCards': (smoke.get('annualCards', {}).get('annualHand') or {}).get('cardCount'),
            },
        }
        with open(os.path.join(EVIDENCE, 'manifest.json'), 'w', encoding='utf-8') as f:
            json.dump(manifest, f, ensure_ascii=False, indent=2)
            f.write('\n')
        with open(os.path.join(HERE, 'manifest.json'), 'w', encoding='utf-8') as f:
            json.dump(manifest, f, ensure_ascii=False, indent=2)
            f.write('\n')
        with zipfile.ZipFile(ZIP) as zf:
            with open(os.path.join(EVIDENCE, 'zip-listing.txt'), 'w', encoding='utf-8') as f:
                for name in zf.namelist():
                    f.write(name + '\n')
        # SHA256SUMS.txt：交付文件 + P-21 + 证据 + zip
        files = []
        for dp, dirs, fn in os.walk(HERE):
            dirs.sort()
            for f in sorted(fn):
                if f == 'SHA256SUMS.txt':
                    continue
                files.append(os.path.relpath(os.path.join(dp, f), ROOT))
        for p in [P21] + [os.path.join(P21V3, f) for f in sorted(os.listdir(P21V3))]:
            files.append(os.path.relpath(p, ROOT))
        for dp, dirs, fn in os.walk(EVIDENCE):
            dirs.sort()
            for f in sorted(fn):
                if f in ('SHA256SUMS.txt', 'sha256.txt'):
                    continue
                files.append(os.path.relpath(os.path.join(dp, f), ROOT))
        files.append(os.path.relpath(REPORT, ROOT))
        files = sorted(set(files))
        with open(os.path.join(HERE, 'SHA256SUMS.txt'), 'w', encoding='utf-8') as f:
            for rel in files:
                f.write(f'{sha256_file(os.path.join(ROOT, rel))}  {rel}\n')
        key = [
            os.path.relpath(ZIP, ROOT),
            'docs/review/w7/PK/offline-smoke.json',
            'docs/review/w7/PK/manifest.json',
            'docs/review/w7/PK/baseline-check.json',
            'docs/review/w7/PK/sim-endings-280.json',
            'docs/review/w7/PK/shots/footer-version-1440.png',
            'docs/review/w7/PK/shots/first-card-1440.png',
            'docs/review/w7/PK/shots/breakthrough-cine-1440.png',
            'docs/review/w7/PK/shots/annual-cards-1440.png',
        ]
        with open(os.path.join(EVIDENCE, 'sha256.txt'), 'w', encoding='utf-8') as f:
            for rel in key:
                f.write(f'{sha256_file(os.path.join(ROOT, rel))}  {rel}\n')
    return 0 if result == 'PASS' else 1


if __name__ == '__main__':
    raise SystemExit(main())
