#!/usr/bin/env python3
"""W7-F4 交付自检：样本、27 张卡、8 张截图、manifest/hash、源码入口、边界文案。"""
import hashlib
import json
import re
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'docs' / 'review' / 'w7' / 'F4'
SAMPLES = OUT / 'samples'
CARDS = OUT / 'cards'
SHOTS = OUT / 'screenshots'

passed = 0
failed = []

def check(name, cond, detail=''):
    global passed
    if cond:
        passed += 1
    else:
        failed.append(f'{name}: {detail}')

def sha256_file(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for chunk in iter(lambda: f.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()

# 1. samples
idx = json.loads((SAMPLES / 'index.json').read_text(encoding='utf-8'))
samples = idx['samples']
check('samples count = 3', len(samples) == 3, str(len(samples)))
check('ending keys 碑/雷/传', [s['ending']['key'] for s in samples] == ['stele', 'thunder', 'heir'])
for s in samples:
    p = SAMPLES / s['file']
    check(f"sample exists {s['file']}", p.exists())
    if p.exists():
        raw = p.read_bytes()
        check(f"sample bytes {s['id']}", len(raw) == s['bytes'], f'{len(raw)} != {s["bytes"]}')
        check(f"sample sha256 {s['id']}", hashlib.sha256(raw).hexdigest() == s['sha256'])
        b = json.loads(raw)
        check(f"sample bundle {s['id']}", b.get('format') == 'lingxu.save.bundle' and isinstance(b.get('save', {}).get('life'), dict))
        check(f"sample codex sidecar {s['id']}", 'lingxu.codex.v1' in b.get('sidecars', {}))
        check(f"sample lifeNo {s['id']}", s['lifeNo'] in (3, 7, 12))

# 2. cards
manifest = json.loads((OUT / 'manifest.json').read_text(encoding='utf-8'))
cards = manifest['cards']
check('cards count = 27', len(cards) == 27, str(len(cards)))
check('cards sha unique = 27', len({c['sha256'] for c in cards}) == 27)
for c in cards:
    p = OUT / c['file']
    check(f"card exists {c['file']}", p.exists())
    if not p.exists():
        continue
    raw = p.read_bytes()
    check(f"png magic {c['file']}", raw[:8] == b'\x89PNG\r\n\x1a\n')
    check(f"bytes {c['file']}", len(raw) == c['bytes'], f'{len(raw)} != {c["bytes"]}')
    check(f"sha256 {c['file']}", hashlib.sha256(raw).hexdigest() == c['sha256'])
    im = Image.open(p)
    check(f"dims {c['file']}", im.size == (c['width'], c['height']), f'{im.size}')

# 3. coverage 3 layouts × 3 samples × 3 sizes
combos = {(c['sample'], c['layout'], c['width'], c['height']) for c in cards}
for s in samples:
    for layout in ('stele', 'ledger', 'gate'):
        for w, h in ((1080, 1440), (1080, 1920), (1080, 1350)):
            check(f"combo {s['id']} {layout} {w}x{h}", (s['id'], layout, w, h) in combos)

# 4. screenshots
shots = manifest['screenshots']
check('screenshots count >= 7', len(shots) >= 7, str(len(shots)))
for sh in shots:
    p = OUT / sh['file']
    check(f"shot exists {sh['file']}", p.exists())
    if p.exists():
        raw = p.read_bytes()
        check(f"shot bytes {sh['file']}", len(raw) == sh['bytes'])
        check(f"shot sha256 {sh['file']}", hashlib.sha256(raw).hexdigest() == sh['sha256'])
        im = Image.open(p)
        check(f"shot dims {sh['file']}", im.size == (sh['width'], sh['height']))
check('ending screenshots 3', sum(1 for x in shots if x['file'].startswith('screenshots/ending-') and 'modal' not in x['file']) == 3)
check('modal screenshots 3', sum(1 for x in shots if 'share-modal' in x['file']) == 3)

# 5. UI checks
for ui in manifest['uiChecks']:
    if 'pageErrors' in ui:
        check(f"ui no pageErrors {ui.get('sample', ui.get('interface'))}", not ui['pageErrors'], str(ui['pageErrors']))
    if 'initialSize' in ui:
        check(f"ui initial 1080x1440 {ui['sample']}", ui['initialSize'] == ['1080', '1440'], str(ui['initialSize']))
        check(f"ui switch 1080x1920 {ui['sample']}", ui['afterSwitchSize'] == ['1080', '1920'], str(ui['afterSwitchSize']))
        check(f"ui download name {ui['sample']}", '1080x1920.png' in ui.get('downloadName', ''), ui.get('downloadName', ''))
        check(f"ui copy status {ui['sample']}", '已复制' in ui.get('copyStatus', ''), ui.get('copyStatus', ''))
        check(f"ui boundary note {ui['sample']}", '本机生成' in ui.get('boundaryNote', '') and '不上传' in ui.get('boundaryNote', ''))

# 6. source integration
scenes = (ROOT / 'src' / 'scenes.js').read_text(encoding='utf-8')
main = (ROOT / 'src' / 'main.js').read_text(encoding='utf-8')
index = (ROOT / 'index.html').read_text(encoding='utf-8')
share_js = (ROOT / 'src' / 'share-card.js').read_text(encoding='utf-8')
share_model = (ROOT / 'src' / 'share-card-model.js').read_text(encoding='utf-8')
check('scenes import share-card-model', "from './share-card-model.js'" in scenes)
check('scenes import share-card', "from './share-card.js'" in scenes)
check('scenes ending button 2', scenes.count('id="share-card"') == 2)
check('scenes open dialog 2', scenes.count('openShareCardDialog(model') == 2)
check('index menu-share', 'id="menu-share"' in index and '分享卡' in index)
check('main title handler', 'openShareCardFromTitle' in main and "import('./share-card.js')" in main)
check('main dynamic import model', "import('./share-card-model.js')" in main)
check('share-card no network', not re.search(r'\bfetch\s*\(|XMLHttpRequest|sendBeacon', share_js))
check('share-card no storage write', not re.search(r'localStorage|sessionStorage|document\.cookie', share_js))
check('share-card boundary text', '只在本机生成，不上传任何存档或个人信息。' in share_js)
check('model no personal fields', not re.search(r'gender|bornAt|userAgent|navigator\.', share_model))
check('model has whitelist fields', all(k in share_model for k in ('lifeNo', 'age', 'realm', 'fate', 'ending', 'ledger', 'memorable')))
check('ui doc exists', (ROOT / 'docs' / 'packaging' / 'W7-F4-share-card.md').exists())
check('report exists', (ROOT / 'docs' / 'handoff' / 'REPORT_W7-F4.md').exists())
check('contact sheet exists', (OUT / 'contact-sheet-1440.png').exists())

# 7. copy text / model sanity from manifest sampleModels
for sid, m in manifest.get('sampleModels', {}).items():
    txt = m.get('copyText', '')
    check(f"copy has lifeNo {sid}", f"第 {m['lifeNo']} 世" in txt)
    check(f"copy has age/realm {sid}", f"享年 {m['age']} 岁" in txt and m['realm'] in txt)
    check(f"copy has ending {sid}", f"结局「{m['ending']['title']}」" in txt)
    check(f"copy has ledger {sid}", f"因果账 {m['ledger']['total']} 笔" in txt)
    check(f"copy has memorable {sid}", m['memorable']['title'] in txt)
    check(f"copy no personal {sid}", not re.search(r'性别|账号|IP|设备|seed|bornAt', txt))

print(f'PASS {passed} / {passed + len(failed)} checks')
if failed:
    for f in failed:
        print('FAIL', f)
    raise SystemExit(1)
