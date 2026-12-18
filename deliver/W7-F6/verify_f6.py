#!/usr/bin/env python3
"""W7-F6 交付自检（纯本地文件 + ffprobe；不联网、不构建）。"""
import hashlib, json, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
EV = ROOT / 'docs/review/w7/F6'
DEL = ROOT / 'deliver/W7-F6'
PASS = 0
FAIL = 0
FAILS = []


def ok(name, cond, detail=''):
    global PASS, FAIL
    if cond:
        PASS += 1
        print(f'PASS {name}' + (f' · {detail}' if detail else ''))
    else:
        FAIL += 1
        FAILS.append(name)
        print(f'FAIL {name}' + (f' · {detail}' if detail else ''))


def sha256(p):
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''):
            h.update(b)
    return h.hexdigest()


def dur(p):
    try:
        return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
                                              '-of', 'default=noprint_wrappers=1:nokey=1', str(p)], text=True).strip())
    except Exception:
        return 0.0


def png_size(p):
    with open(p, 'rb') as f:
        head = f.read(24)
    if head[:8] != b'\x89PNG\r\n\x1a\n':
        return None
    return int.from_bytes(head[16:20], 'big'), int.from_bytes(head[20:24], 'big')


# 1. 源码修复与边界
life = (ROOT / 'src/life.js').read_text()
scenes = (ROOT / 'src/scenes.js').read_text()
ok('修复1 首账兜底在 life.js', '0.005a) 首账兜底' in life and 'l.year >= 21' in life)
ok('修复2 回声独立卡位在 life.js', '0.01c) 旧事回望' in life and 'anyLedgerDue' in life)
ok('修复3 灵根后下一步在 life.js', '3.1 灵根已测、愿未立' in life and "等十八岁立愿" in life)
ok('修复3 gateNextLine 统一读 nextStep', 'function gateNextLine' in scenes and 'const nx = life.nextStep(state);' in scenes
   and '十八岁那年立愿' not in scenes)
ok('未改存档 key / 路由', 'lingxu.save.v1' in (ROOT / 'src/save-keys.js').read_text())

# 2. 5 场景录屏 + 截图
sc = json.loads((EV / 'scenarios.json').read_text())
by_name = {x['name']: x for x in sc}
for name in ['01-first-card', '02-first-ledger', '03-first-echo', '04-first-breakthrough', '05-ending']:
    rec = by_name.get(name)
    ok(f'场景 {name} 有记录', bool(rec))
    if not rec:
        continue
    v = EV / rec.get('video', '')
    ok(f'{name} 录屏存在且 ≤60s', v.exists() and dur(v) <= 60.0, f'{dur(v):.2f}s')
    ok(f'{name} 录屏 sha256 一致', v.exists() and sha256(v) == rec.get('video_sha256'))
    ok(f'{name} 无 pageError', not rec.get('page_errors'), str(rec.get('page_errors')))

shots = sorted((EV / 'shots').glob('*.png'))
ok('场景截图 ≥18 张', len(shots) >= 18, f'{len(shots)} 张')
bad_shots = [p.name for p in shots if png_size(p) != (1440, 900)]
ok('截图均为 1440×900', not bad_shots, ','.join(bad_shots[:5]))

# 3. 冷启动 10 分钟
cs = json.loads((EV / 'coldstart-10min.json').read_text())
sm = cs['summary']
ok('冷启动时长 ≥590s', sm['duration_sec'] >= 590, f"{sm['duration_sec']}s")
ms = sm['milestones']
for k in ['firstcard', 'firstledger', 'firstecho_ledger', 'firstbreak']:
    ok(f'冷启动里程碑 {k}', bool(ms.get(k)), str(ms.get(k) and ms[k].get('t')))
ok('冷启动无 pageError', not sm.get('page_errors'), str(sm.get('page_errors'))[:100])

# 4. 回归日志
logs = EV / 'logs'
for t, pat in [('test-first-hour', 'PASS 88 · FAIL 0'), ('test-goals', 'PASS 41 · FAIL 0'),
               ('test-way-fallback', 'PASS 21 · FAIL 0'), ('test-fates', '87 PASS / 0 FAIL'),
               ('test-actions', '75 PASS / 0 FAIL'), ('test-endings', '99 PASS / 0 FAIL'),
               ('test-ledger', '222 PASS / 0 FAIL'), ('test-breaking', '108 PASS / 0 FAIL')]:
    p = logs / f'{t}.log'
    ok(f'回归 {t}', p.exists() and pat in p.read_text(), pat)
ok('validate-content ERROR 0', 'ERROR 0' in (logs / 'validate-content.log').read_text())
ok('check-chain 通过', 'OK' in (logs / 'check-chain.log').read_text())
ok('node --check 通过', 'ALL_CHECK_OK' in (logs / 'node-check.log').read_text())
probe = (logs / 'probe-echo-after.txt').read_text()
ok('探针 旧事回望 12/12', 'firstEcho 12/12' in probe)
ok('探针 世界回声 12/12', 'firstWorld 12/12' in probe)

# 5. 报告与口径
report = ROOT / 'docs/handoff/REPORT_W7-F6.md'
ok('报告存在', report.exists())
if report.exists():
    txt = report.read_text()
    ok('报告不拼跨口径数字（717/322,508）', not ('717' in txt and '322,508' in txt))
    ok('报告含 3 个劝退点', '劝退点' in txt and '首账' in txt and '首响' in txt)
ok('deliver 报告副本', (DEL / 'REPORT_W7-F6.md').exists())
ok('deliver manifest', (DEL / 'manifest.json').exists())
ok('deliver SHA256SUMS', (DEL / 'SHA256SUMS.txt').exists())

print(f'\nW7-F6 verify: PASS {PASS}/{PASS + FAIL}')
if FAIL:
    print('FAIL 项：' + ' / '.join(FAILS))
    sys.exit(1)
