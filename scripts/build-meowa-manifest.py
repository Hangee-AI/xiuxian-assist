# -*- coding: utf-8 -*-
"""汇总所有 Meowa 素材为清单 JSON（供 embed-meowa-art.py 使用）。"""
import json, os, re, sys

ROOT = r'C:\Users\18007\Documents\deepseek-harness\default-workspace\lingxu\assets\meowa'
CGDIR = r'C:\mw\cg'
OUT = sys.argv[1] if len(sys.argv) > 1 else r'C:\Users\18007\AppData\Local\Temp\meowa-art.json'

def p(*parts):
    return os.path.join(ROOT, *parts).replace('\\', '/')

items = []
# 1) 武器（含暗版）
for cls in ['sword', 'blade', 'spear']:
    items.append({'key': f'weaponArt.{cls}', 'src': p('weapons', cls + '.png'), 'maxH': 640, 'quality': 90})
for cls in ['sword', 'blade', 'spear']:
    items.append({'key': f'weaponArtDark.{cls}', 'src': p('weapons', cls + '.png'), 'maxH': 640, 'quality': 85, 'darken': 0.42})
# 2) Boss 立绘
for key, f in [('peixuan', 'peixuan'), ('wujiu', 'wujiu'), ('duanfeng', 'duanfeng'), ('chenyuan', 'chenyuan'),
               ('baigu', 'baigu'), ('zhaoying', 'zhaoying'), ('chenfeng', 'chenfeng')]:
    items.append({'key': f'bossArt.{key}', 'src': p('bosses', f + '.png'), 'maxH': 720, 'quality': 86})
# 3) 角色立绘
for cls in ['sword', 'blade', 'spear']:
    items.append({'key': f'charArt.{cls}', 'src': p('chars', cls + '.png'), 'maxH': 720, 'quality': 88})
# 4) 技能图标（icon.<class>.<0-6>）
icdir = p('icons')
if os.path.isdir(icdir):
    for f in sorted(os.listdir(icdir)):
        m = re.match(r'(sword|blade|spear)_(\d)\.png$', f)
        if m:
            items.append({'key': f'icon.{m.group(1)}.{m.group(2)}', 'src': p('icons', f), 'maxW': 128, 'maxH': 128, 'quality': 90})
# 5) 章节 CG
CGMAP = [('lone_swordsman', 'cg_prologue'), ('ruined_wooden_covered_bridge', 'cg_s2'), ('bone_altar', 'cg_s3'),
         ('throne_of_skulls', 'cg_s4'), ('two_figures', 'cg_end')]
found = {}
if os.path.isdir(CGDIR):
    for root, _, files in os.walk(CGDIR):
        for f in files:
            if not f.endswith('.png'):
                continue
            full = os.path.join(root, f)
            if os.path.getsize(full) < 100000:
                continue
            low = (root + '/' + f).lower()
            for kw, key in CGMAP:
                if kw in low:
                    found.setdefault(key, full)
for _, key in CGMAP:
    if key in found:
        items.append({'key': 'CG.' + key, 'src': found[key].replace('\\', '/'), 'maxW': 1280, 'maxH': 720, 'quality': 82})
# 6) 每层 Boss 战场背景
for i in range(5):
    f = p('stages', f'stage_{i}.png')
    if os.path.exists(f):
        items.append({'key': f'stageBg.{i}', 'src': f, 'maxW': 1280, 'maxH': 720, 'quality': 82})

json.dump(items, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('manifest', len(items), 'items ->', OUT)
print('icons:', sum(1 for i in items if i['key'].startswith('icon.')))
print('cg:', [i['key'] for i in items if i['key'].startswith('CG.')])
