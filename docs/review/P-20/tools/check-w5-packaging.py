#!/usr/bin/env python3
"""W5 包装交付检查：禁用词、旧口径数字、P-20 截图存在与尺寸。"""
import re, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[4]
BANNED = ['开放世界','3A','联机','PvP','PVP','pvp','多人','多语言','收益','返利','稳赚','必赚','暴利','回本','保本','绝对','顶级','极致','唯一','100%','百分百','国家级','世界级','永久','史上','全球','全网','第一','最']
OLD = ['588','240,121','240121','188']
IDS = ['20','23','24','25','26','27','28','29']
files = []
for i in IDS:
    files += sorted((ROOT/'docs'/'packaging').glob(f'P-{i}-*.md'))
    f = ROOT/'docs'/'handoff'/f'REPORT_P-{i}.md'
    if f.exists(): files.append(f)
bad = 0
for f in files:
    t = f.read_text(encoding='utf-8')
    for w in BANNED + OLD:
        for m in re.finditer(re.escape(w), t):
            line = t.count('\n',0,m.start())+1
            print(f'FAIL {f.name}:{line} [{w}] {t.splitlines()[line-1][:100]}')
            bad += 1
# screenshots
shots = sorted((ROOT/'docs'/'review'/'P-20').glob('p20-s*.png')) if (ROOT/'docs'/'review'/'P-20').exists() else []
ok = 0
for p in shots:
    b = p.read_bytes()[:24]
    if b[:8] != b'\x89PNG\r\n\x1a\n': continue
    w = int.from_bytes(b[16:20],'big'); h = int.from_bytes(b[20:24],'big')
    if (w,h) in [(1440,900),(390,844)] and 'v0.3.0' in p.name: ok += 1
print(f'P-20 shots: {ok} valid / {len(shots)} found (expect 28)')
if len(files) and len(shots) and ok < 28: bad += 1
print('files checked:', len(files), 'issues:', bad)
sys.exit(1 if bad else 0)
