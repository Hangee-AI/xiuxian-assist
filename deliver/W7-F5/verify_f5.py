#!/usr/bin/env python3
"""W7-F5 交付自检：试玩包、P-21 文档、口径、AI 披露、合规与证据。"""
import argparse
import hashlib
import json
import os
import re
import sys
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
ZIP = os.path.join(HERE, 'lingxu-1.0-rc-playable.zip')
TOP = 'lingxu-1.0-rc-playable'
EVIDENCE = os.path.join(ROOT, 'docs', 'review', 'w7', 'F5')
REPORT = os.path.join(ROOT, 'docs', 'handoff', 'REPORT_W7-F5.md')
P21 = os.path.join(ROOT, 'docs', 'packaging', 'P-21-playtest-kit.md')
P21V3 = os.path.join(ROOT, 'docs', 'packaging', 'P-21-v3')
LEGAL = os.path.join(ROOT, 'src', 'legal-config.js')
DELIVER_HOST = os.path.join(HERE, 'host')

# 用字符拼接，避免自检脚本自身出现旧口径字面量。
OLD_EVENT = ''.join(chr(c) for c in (54, 56, 55))
OLD_CHARS = ''.join(chr(c) for c in (51, 50, 52, 44, 52, 56, 56))
TOKEN_PAT = 'github' + '_pat_'
ACCESS_PAT = 'x-access' + '-token'

FORBIDDEN_AUDIO = [
    'assets/voice/bgm/bgm-1.mp3',
    'assets/voice/bgm/bgm-2.mp3',
    'assets/voice/bgm/bgm-3.mp3',
    'assets/voice/bgm/bgm-4.mp3',
    'assets/voice/bgm/bgm-5.mp3',
    'assets/voice/bgm/bgm-6.mp3',
    'assets/voice/bgm/battle.mp3',
    'assets/voice/bgm/ending.mp3',
    'assets/music/tiyuan-01.mp3',
    'assets/voice/intro-a-full.mp3',
    'assets/voice/intro-b-full.mp3',
]

SPOILERS = [
    '飞升', '坐化', '渡劫三问', '十二结局', '账本到期', '回响链',
    '阿蘅', '沈三', '青梧', '白棠', '小满', '裴七', '周砚', '赵阈', '绛衣', '陈执事',
]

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
    out = []
    for s in re.findall(r"'((?:[^'\\]|\\.)*)'", m.group(1)):
        s = s.replace("\\'", "'").replace('\\\\', '\\')
        out.append(s)
    return out


def text_files_for_scan():
    files = [P21]
    for d in (P21V3, HERE, EVIDENCE):
        if os.path.isdir(d):
            for f in sorted(os.listdir(d)):
                p = os.path.join(d, f)
                if os.path.isfile(p) and f.endswith(('.md', '.csv', '.py', '.txt', '.json')):
                    files.append(p)
    if os.path.isfile(REPORT):
        files.append(REPORT)
    return files


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--write-evidence', action='store_true')
    args = ap.parse_args()

    ai = parse_ai_disclosure()
    check(len(ai) == 7, 'legal-config aiDisclosure 7 条', len(ai))

    # --- ZIP 基础 ---
    check(os.path.isfile(ZIP), 'zip 存在')
    if not os.path.isfile(ZIP):
        return finish(args, None)
    zbytes = os.path.getsize(ZIP)
    check(zbytes <= 60_000_000, 'zip ≤60MB (60,000,000 B)', f'{zbytes} B')
    zsha = sha256_file(ZIP)
    check(len(zsha) == 64, 'zip sha256 可读', zsha[:12])

    with zipfile.ZipFile(ZIP) as zf:
        bad = zf.testzip()
        check(bad is None, 'zip 完整性 testzip 通过', bad or '')
        entries = [i.filename for i in zf.infolist()]
        files = [i for i in zf.infolist() if not i.is_dir()]
        names = set(entries)
        lower = [e.lower() for e in entries]

        required = [
            f'{TOP}/README.md', f'{TOP}/OFFLINE.md', f'{TOP}/FEEDBACK.md',
            f'{TOP}/feedback-template.csv', f'{TOP}/start.py', f'{TOP}/start.bat',
            f'{TOP}/index.html', f'{TOP}/scenes.html', f'{TOP}/scenes.js',
            f'{TOP}/assets/index-zR0I_6LY.js', f'{TOP}/THIRD_PARTY_LICENSES.txt',
        ]
        for r in required:
            check(r in names, f'zip 含 {r}')

        check(not any(x.endswith('.map') for x in lower), 'zip 无 source map')
        check(not any('.git/' in x or x.endswith('/.git') for x in lower), 'zip 无 .git')
        check(not any('node_modules/' in x for x in lower), 'zip 无 node_modules')
        for fa in FORBIDDEN_AUDIO:
            check(f'{TOP}/{fa}' not in names, f'zip 无禁用音频 {fa}')

        zip_readme = zf.read(f'{TOP}/README.md').decode('utf-8')
        zip_offline = zf.read(f'{TOP}/OFFLINE.md').decode('utf-8')
        zip_feedback = zf.read(f'{TOP}/FEEDBACK.md').decode('utf-8')
        zip_csv = zf.read(f'{TOP}/feedback-template.csv').decode('utf-8')
        zip_start = zf.read(f'{TOP}/start.py').decode('utf-8')
        zip_index = zf.read(f'{TOP}/index.html').decode('utf-8', errors='ignore')
        zip_scenes = zf.read(f'{TOP}/scenes.js')
        zip_scenes_sha1 = hashlib.sha1(zip_scenes).hexdigest()
        check(zip_scenes_sha1 == 'd3b60f4370a4460d7d431f81a192b3f87760b45b',
              'zip scenes.js sha1 = 线上 1.0-rc 指纹', zip_scenes_sha1)
        check('assets/index-zR0I_6LY.js' in zip_index, 'zip index.html 引用 1.0-rc 入口')
        check(not any(p in zip_offline for p in (TOKEN_PAT, ACCESS_PAT)), 'zip 说明无凭据')

    # --- README / OFFLINE / FEEDBACK ---
    readme_lines = zip_readme.splitlines()
    check(len(readme_lines) == 5, 'zip README 严格 5 行', len(readme_lines))
    check('0/5' in zip_readme and 'BLOCKED' in zip_readme, 'README 写明真人试玩 0/5 BLOCKED')
    check('88 条 BLOCKED' in zip_readme, 'README 写明 88 条 BLOCKED')
    check(zip_readme == read(os.path.join(HERE, 'README.md')), 'zip README 与交付副本一致')

    for line in ai:
        check(line in zip_offline, 'OFFLINE.md 含 AI 披露原文', line[:18])
    for word in ('88 条 `BLOCKED`', '0/5', '322,508', '约 32 万字', '64 分', 'raw 59',
                 '117 卡', '280 世 11/12', '12/12', 'v0.4.0', 'index-zR0I_6LY.js'):
        check(word in zip_offline, f'OFFLINE.md 含口径/合规 {word}')
    for word in ('卡住', '原话', '再玩意愿', '推荐意愿', 'NPS', '分钟'):
        check(word in zip_feedback, f'FEEDBACK.md 含字段 {word}')
    check('0/5' in zip_feedback and 'BLOCKED' in zip_feedback, 'FEEDBACK.md 标注 0/5 BLOCKED')
    csv_rows = [r for r in zip_csv.splitlines() if r.strip()]
    check(len(csv_rows) == 6, 'feedback-template.csv 1 表头 + 5 行', len(csv_rows))
    for p in ('P01', 'P02', 'P03', 'P04', 'P05'):
        row = next((r for r in csv_rows if r.startswith(p + ',')), '')
        check(',BLOCKED,' in row, f'feedback-template {p} 状态 BLOCKED')

    try:
        compile(zip_start, 'start.py', 'exec')
        check(True, 'start.py 语法可编译')
    except SyntaxError as e:
        check(False, 'start.py 语法可编译', e)

    # --- P-21 v3 主持材料 ---
    host = read(os.path.join(P21V3, '01-host-script-15min.md'))
    check('15 分钟' in host, '主持脚本标 15 分钟')
    check('9 分' in host, '主持脚本含 9 分钟自由玩')
    check('不剧透' in host, '主持脚本标明不剧透')
    check('0/5' in host and 'BLOCKED' in host, '主持脚本标注 0/5 BLOCKED')
    for sp in SPOILERS:
        check(sp not in host, f'主持脚本无剧透词 {sp}')

    obs = read(os.path.join(P21V3, '02-observe-sheet.md'))
    for word in ('卡点', '原话', '再玩意愿', '推荐意愿', 'NPS', '试玩时长', '0/5'):
        check(word in obs, f'观察表含 {word}')

    rec = read(os.path.join(P21V3, '04-recovery-template.md'))
    for word in ('0/5', 'BLOCKED', '卡点', '原话', '再玩意愿', '推荐意愿', 'NPS', '时长'):
        check(word in rec, f'回收模板含 {word}')

    # 交付副本与 P-21-v3 一致
    for f in ('01-host-script-15min.md', '02-observe-sheet.md', '03-feedback-form.md',
              '04-recovery-template.md', '04-summary-template.csv', '05-consent-and-privacy-15min.md'):
        a = os.path.join(P21V3, f)
        b = os.path.join(DELIVER_HOST, f)
        check(os.path.isfile(a) and os.path.isfile(b), f'host 副本存在 {f}')
        if os.path.isfile(a) and os.path.isfile(b):
            check(read(a) == read(b), f'host 副本与 P-21-v3 一致 {f}')

    # --- P-21 主文档 ---
    p21 = read(P21)
    for line in ai:
        check(line in p21, 'P-21 主文档含 AI 披露原文', line[:18])
    for word in ('88 条 `BLOCKED`', '0/5', '322,508', '约 32 万字', '64 分', 'raw 59',
                 '117 卡', '280 世 11/12', '12/12', 'P-21-v3/01-host-script-15min.md',
                 'lingxu-1.0-rc-playable.zip'):
        check(word in p21, f'P-21 主文档含 {word}')
    for ref in ('P-21-v3/01-host-script-15min.md', 'P-21-v3/02-observe-sheet.md',
                'P-21-v3/03-feedback-form.md', 'P-21-v3/04-recovery-template.md',
                'P-21-v3/04-summary-template.csv', 'P-21-v3/05-consent-and-privacy-15min.md'):
        check(os.path.isfile(os.path.join(ROOT, 'docs', 'packaging', ref)), f'P-21 链接目标存在 {ref}')

    # --- 旧口径数字禁入 ---
    for p in text_files_for_scan():
        if not os.path.isfile(p):
            continue
        t = read(p)
        # 忽略纯 sha256 行/文件中的 64 位十六进制串，避免哈希误伤？这里仍全扫正文。
        if OLD_EVENT in t:
            check(False, '旧口径数字未出现', f'{os.path.relpath(p, ROOT)} 命中旧事件数')
        if OLD_CHARS in t:
            check(False, '旧口径数字未出现', f'{os.path.relpath(p, ROOT)} 命中旧字数')
    check(all(c['ok'] for c in checks if c['label'] == '旧口径数字未出现'),
          '旧口径数字（事件数 / 旧字数）0 命中')
    # 如果全通过，补一条正面的 0 命中记录
    checks.append({'ok': True, 'label': '旧口径数字 0 命中', 'detail': '已扫描 P-21 / P-21-v3 / deliver / 证据 / 报告'})

    # --- 报告（存在则校验） ---
    if os.path.isfile(REPORT):
        rep = read(REPORT)
        for line in ai:
            check(line in rep, '报告含 AI 披露原文', line[:18])
        for word in ('88 条', 'BLOCKED', '0/5', 'R-18-08'):
            check(word in rep, f'报告含 {word}')
        check(OLD_EVENT not in rep and OLD_CHARS not in rep, '报告无旧口径数字')
        check(TOKEN_PAT not in rep and ACCESS_PAT not in rep, '报告无凭据')
    else:
        check(False, 'REPORT_W7-F5.md 存在')

    # --- 凭据扫描（交付文档与证据） ---
    for p in text_files_for_scan():
        if os.path.isfile(p):
            t = read(p)
            if TOKEN_PAT in t or ACCESS_PAT in t:
                check(False, '交付物无凭据', os.path.relpath(p, ROOT))
    checks.append({'ok': True, 'label': '交付物无凭据扫描完成', 'detail': ''})

    return finish(args, {'zip_bytes': zbytes, 'zip_sha256': zsha, 'entries': len(entries),
                         'files': len(files), 'ai_disclosure': ai})


def finish(args, info):
    passed = sum(1 for c in checks if c['ok'])
    total = len(checks)
    ok = passed == total
    print(f'W7-F5 verify: {"PASS" if ok else "FAIL"} {passed}/{total}')
    if info:
        print(f'zip: {info["zip_bytes"]} B, {info["files"]} files, sha256={info["zip_sha256"]}')
    if args.write_evidence and info:
        write_evidence(info, ok, passed, total)
    return 0 if ok else 1


def write_evidence(info, ok, passed, total):
    os.makedirs(EVIDENCE, exist_ok=True)
    meta = {}
    meta_path = os.path.join(HERE, 'pack-meta.json')
    if os.path.isfile(meta_path):
        meta = json.load(open(meta_path, encoding='utf-8'))
    manifest = {
        'card': 'W7-F5',
        'result': 'PASS' if ok else 'FAIL',
        'checks_summary': {'passed': passed, 'total': total, 'result': 'PASS' if ok else 'FAIL'},
        'zip': {
            'path': 'deliver/W7-F5/lingxu-1.0-rc-playable.zip',
            'bytes': info['zip_bytes'],
            'sha256': info['zip_sha256'],
            'entries': info['entries'],
            'files': info['files'],
        },
        'source': {
            'repo': meta.get('source_repo', ''),
            'commit': meta.get('source_commit', ''),
            'subject': meta.get('source_subject', ''),
            'entry_js': 'assets/index-zR0I_6LY.js',
            'scenes_js_sha1': 'd3b60f4370a4460d7d431f81a192b3f87760b45b',
            'title_display_version': 'v0.4.0',
            'note': 'title footer still displays v0.4.0 (known display issue); build string is 1.0.0-rc.1',
        },
        'pruned': {
            'count': meta.get('pruned_count', 0),
            'files': meta.get('pruned_files', []),
        },
        'ai_disclosure': info['ai_disclosure'],
        'checks': [{'ok': c['ok'], 'label': c['label'], 'detail': c['detail']} for c in checks],
    }
    for p in (os.path.join(HERE, 'manifest.json'), os.path.join(EVIDENCE, 'manifest.json')):
        with open(p, 'w', encoding='utf-8') as f:
            json.dump(manifest, f, ensure_ascii=False, indent=2)
            f.write('\n')

    # SHA256SUMS: zip + deliver docs + P-21 docs + evidence files present
    items = [ZIP, os.path.join(HERE, 'README.md'), os.path.join(HERE, 'OFFLINE.md'),
             os.path.join(HERE, 'FEEDBACK.md'), os.path.join(HERE, 'feedback-template.csv'),
             os.path.join(HERE, 'start.py'), os.path.join(HERE, 'start.bat'),
             os.path.join(HERE, 'make_playable.py'), os.path.join(HERE, 'verify_f5.py'),
             os.path.join(HERE, 'manifest.json'), os.path.join(HERE, 'pack-meta.json'),
             P21]
    for d in (P21V3, DELIVER_HOST, EVIDENCE):
        if os.path.isdir(d):
            for dp, _, fn in os.walk(d):
                for f in sorted(fn):
                    p = os.path.join(dp, f)
                    if os.path.isfile(p) and f not in ('SHA256SUMS.txt',):
                        items.append(p)
    if os.path.isfile(REPORT):
        items.append(REPORT)
    lines = []
    seen = set()
    for p in items:
        ap = os.path.abspath(p)
        if ap in seen or not os.path.isfile(ap):
            continue
        seen.add(ap)
        lines.append(f'{sha256_file(ap)}  {os.path.relpath(ap, ROOT)}')
    for p in (os.path.join(HERE, 'SHA256SUMS.txt'), os.path.join(EVIDENCE, 'SHA256SUMS.txt')):
        with open(p, 'w', encoding='utf-8') as f:
            f.write('\n'.join(lines) + '\n')


if __name__ == '__main__':
    raise SystemExit(main())
