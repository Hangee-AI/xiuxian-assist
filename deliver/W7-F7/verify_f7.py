#!/usr/bin/env python3
"""W7-F7 self-check: deliverables, numbers, compliance disclosure, evidence, hashes."""
import hashlib
import json
import os
import re
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DELIVER = os.path.join(ROOT, 'deliver', 'W7-F7')
EVID = os.path.join(ROOT, 'docs', 'review', 'w7', 'F7')
CHECKLIST = os.path.join(ROOT, 'docs', 'packaging', 'W7-release-checklist.md')
REPORT = os.path.join(ROOT, 'docs', 'handoff', 'REPORT_W7-F7.md')

passed = []
failed = []


def check(name, ok, detail=''):
    (passed if ok else failed).append((name, detail))
    print(('PASS ' if ok else 'FAIL ') + name + ((' · ' + str(detail)) if detail else ''))


def read(p):
    with open(p, encoding='utf-8') as f:
        return f.read()


def sha256(p):
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for chunk in iter(lambda: f.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()


def normalize(s):
    return s.replace('*', '').replace('`', '')


# 1. required files
required = [
    os.path.join(DELIVER, 'W7-release-checklist.md'),
    os.path.join(DELIVER, 'release-manifest.json'),
    os.path.join(DELIVER, 'rehearsal.sh'),
    os.path.join(DELIVER, 'verify_f7.py'),
    CHECKLIST,
    REPORT,
]
for p in required:
    check('文件存在 ' + os.path.relpath(p, ROOT), os.path.isfile(p))

check('deliver 与 docs 清单逐字节一致',
      os.path.isfile(os.path.join(DELIVER, 'W7-release-checklist.md')) and
      read(os.path.join(DELIVER, 'W7-release-checklist.md')) == read(CHECKLIST))

# 2. manifest checks
manifest = json.loads(read(os.path.join(DELIVER, 'release-manifest.json')))
nums = manifest.get('numbers', {})
check('manifest 数字 717', nums.get('events') == 717)
check('manifest 数字 346,716', nums.get('chinese_chars') == 346716)
check('manifest 数字 265', nums.get('minds') == 265)
check('manifest 数字 44', nums.get('people') == 44)
check('manifest 数字 42+46', nums.get('opening_cards') == 42 and nums.get('echo_chains') == 46)
check('manifest 数字 244/190', nums.get('codex_total') == 244 and nums.get('codex_unique') == 190)
check('manifest 注明等 lead 正式发文确认', nums.get('temporary') is True and '等 lead 正式发文确认' in str(nums.get('note', '')))
check('manifest 真人试玩 0/5', '0/5' in str(nums.get('real_playtest', '')))
check('manifest 88 BLOCKED', manifest.get('l02', {}).get('clearance', {}).get('BLOCKED') == 88)
check('manifest strict 未过', manifest.get('l02', {}).get('strict_exit') == 1 and manifest.get('l02', {}).get('compliance_pass') is False)
check('manifest 演练三步 exit 0',
      manifest.get('rehearsal', {}).get('build_all_exit') == 0 and
      manifest.get('rehearsal', {}).get('release_check_exit') == 0 and
      manifest.get('rehearsal', {}).get('publish_exit') == 0)
check('manifest 标签 20 个', len(manifest.get('tags', [])) == 20)
check('manifest 联系人待填', manifest.get('contacts', {}).get('contact_email') == 'TODO(用户填写)' and
      manifest.get('contacts', {}).get('operator_name') == 'TODO(用户填写)')
check('manifest 渠道四类', set(['web', 'offline_playtest', 'steam', 'desktop']).issubset(set(manifest.get('channels', {}).keys())))

# 3. AI disclosure verbatim vs src/legal-config.js
src = read(os.path.join(ROOT, 'src', 'legal-config.js'))
m = re.search(r"aiDisclosure:\s*\[(.*?)\]", src, re.S)
legal_lines = re.findall(r"'([^']*)'", m.group(1)) if m else []
check('legal-config aiDisclosure 为 7 句', len(legal_lines) == 7, len(legal_lines))
check('manifest AI 披露与 legal-config 逐句一致', manifest.get('ai_disclosure') == legal_lines)
checklist = read(CHECKLIST)
check('清单逐句含 AI 披露原文', all(x in checklist for x in legal_lines))
check('清单含 预生成/运行时无模型', '游戏运行时不调用任何 AI 模型' in checklist and '发售前生成完毕' in checklist)
check('清单引用来源 legal-config.js', 'src/legal-config.js' in checklist)
if os.path.isfile(REPORT):
    rep = read(REPORT)
    check('报告逐句含 AI 披露原文', all(x in rep for x in legal_lines))
    rep_norm = normalize(rep)
    check('报告含 88 条 BLOCKED', '88 条 BLOCKED' in rep_norm)
    check('报告含真人试玩 0/5', '真人试玩 0/5' in rep_norm)
    check('报告注明等 lead 正式发文确认', '等 lead 正式发文确认' in rep)

# 4. checklist required fields & constraints
for kw in ['版本', 'hash', '包体', '渠道', '文案', '标签', '授权', '隐私', '适龄', 'AI 披露', '联系人', '演练', 'L-02']:
    check('清单含字段 ' + kw, kw in checklist)
norm = normalize(checklist)
for token in ['717', '346,716', '265', '44', '42', '46', '244', '190']:
    check('清单含数字 ' + token, token in checklist)
check('清单注明等 lead 正式发文确认', '等 lead 正式发文确认' in checklist)
check('清单含 88 条 BLOCKED', '88 条 BLOCKED' in norm)
check('清单含真人试玩 0/5', '真人试玩 0/5' in norm)
check('清单含 G-04/G-06/G-08', all(x in checklist for x in ['G-04', 'G-06', 'G-08']))
check('清单含 适龄 12+', '12+' in checklist)
check('清单含 联系人 TODO', 'TODO(用户填写)' in checklist)
check('清单含演练 exit 0', 'exit 0' in checklist)
check('清单声明演练不推真实远端', '不触碰真实发布仓库' in checklist or '未触碰真实发布仓库' in checklist or '不推真实远端' in checklist)
for tag in manifest.get('tags', []):
    check('清单含标签 ' + tag, tag in checklist)

# 5. forbidden old numbers (constructed dynamically, never written literally)
forbidden_event = ''.join(chr(x) for x in [54, 56, 55])            # old event count
forbidden_chars = ''.join(chr(x) for x in [51, 50, 52, 44, 52, 56, 56])  # old char count with comma
forbidden_chars2 = ''.join(chr(x) for x in [51, 50, 52, 52, 56, 56])    # old char count no comma
pat_event = re.compile(r'(?<!\d)' + re.escape(forbidden_event) + r'(?!\d)')
pat_chars = re.compile(re.escape(forbidden_chars) + '|' + re.escape(forbidden_chars2))
scan_paths = [CHECKLIST, os.path.join(DELIVER, 'release-manifest.json'),
              os.path.join(DELIVER, 'rehearsal.sh'), os.path.join(DELIVER, 'verify_f7.py'),
              os.path.join(DELIVER, 'W7-release-checklist.md')]
if os.path.isfile(REPORT):
    scan_paths.append(REPORT)
for dirpath, _, files in os.walk(EVID):
    for f in files:
        scan_paths.append(os.path.join(dirpath, f))
hits = []
for p in scan_paths:
    if not os.path.isfile(p):
        continue
    try:
        text = read(p)
    except Exception:
        continue
    if pat_event.search(text) or pat_chars.search(text):
        hits.append(os.path.relpath(p, ROOT))
check('旧口径数字 0 命中（含证据目录）', len(hits) == 0, hits[:5])

# 6. evidence & logs
ev_required = [
    'build-all.log', 'release-check.log', 'publish.log', 'rehearsal-summary.json',
    'verify-rights-ledger.json', 'verify-rights-ledger-strict.json',
    'verify-rights-ledger-publish-tree.json', 'l02-audit-summary.json',
    'l02-consistency.md', 'rehearsal-commands.txt',
]
for f in ev_required:
    check('证据存在 ' + f, os.path.isfile(os.path.join(EVID, f)))
build_log = read(os.path.join(EVID, 'build-all.log'))
rc_log = read(os.path.join(EVID, 'release-check.log'))
pub_log = read(os.path.join(EVID, 'publish.log'))
check('build-all.log exit 0', 'BUILD_ALL_EXIT=0' in build_log)
check('release-check.log 全部通过且 exit 0', '全部通过' in rc_log and 'RELEASE_CHECK_EXIT=0' in rc_log)
check('release-check.log 38 PASS', len(re.findall(r'^PASS ', rc_log, re.M)) == 38 and len(re.findall(r'^FAIL ', rc_log, re.M)) == 0)
check('publish.log exit 0 且指向 file://', 'PUBLISH_EXIT=0' in pub_log and 'To file://' in pub_log)
rs = json.loads(read(os.path.join(EVID, 'rehearsal-summary.json')))
check('rehearsal-summary exit 全部 0',
      rs['steps']['build_all']['exit'] == 0 and rs['steps']['release_check']['exit'] == 0 and rs['steps']['publish']['exit'] == 0)
check('rehearsal-summary dist 674/60,537,079',
      rs['dist']['files'] == 674 and rs['dist']['bytes'] == 60537079)
check('rehearsal-summary 发布树 236/42,514,867',
      rs['published_tree']['files'] == 236 and rs['published_tree']['bytes'] == 42514867)
check('rehearsal-summary 禁用音频全无', rs['published_tree']['forbidden_audio_all_absent'] is True)
check('rehearsal-summary endings 8', rs['published_tree']['endings_count'] == 8)
check('rehearsal-summary 保留文件在', rs['published_tree']['keep_files_all_present'] is True)
check('rehearsal-summary 关键文件一致', all(v.get('match') for k, v in rs['key_hashes'].items() if 'match' in v))
vrl = json.loads(read(os.path.join(EVID, 'verify-rights-ledger.json')))
check('L-02 源台账 651 且 100%', vrl.get('pass') is True and vrl.get('counts', {}).get('matched') == 651 and vrl.get('consistency_percent') == '100.00%')
l02s = json.loads(read(os.path.join(EVID, 'l02-audit-summary.json')))
check('L-02 summary 88 BLOCKED', l02s['source_ledger']['clearance']['BLOCKED'] == 88)
check('L-02 strict exit 1', l02s['source_ledger']['strict_exit'] == 1 and l02s['source_ledger']['compliance_pass'] is False)

# 7. deliver SHA256SUMS if present
sums_path = os.path.join(DELIVER, 'SHA256SUMS.txt')
if os.path.isfile(sums_path):
    lines = [l.strip() for l in read(sums_path).splitlines() if l.strip()]
    ok_all = True
    bad = []
    for line in lines:
        m2 = re.match(r'^([0-9a-f]{64})\s+\*?(.+)$', line)
        if not m2:
            ok_all = False; bad.append(line); continue
        h, rel = m2.group(1), m2.group(2)
        p = os.path.join(DELIVER, rel)
        if not os.path.isfile(p) or sha256(p) != h:
            ok_all = False; bad.append(rel)
    check('SHA256SUMS 校验通过', ok_all and len(lines) > 0, bad[:3])

print('W7-F7 verify: %s %d/%d' % ('PASS' if not failed else 'FAIL', len(passed), len(passed) + len(failed)))
if failed:
    for name, detail in failed:
        print('  - ' + name + ((': ' + str(detail)) if detail else ''))
    sys.exit(1)
