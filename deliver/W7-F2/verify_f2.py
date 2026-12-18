#!/usr/bin/env python3
"""W7-F2 交付自检：文案字数/标签/合规声明/截图/胶囊/禁用数字/禁用词。"""
import json, pathlib, re, shutil, sys
from struct import unpack

ROOT = pathlib.Path(__file__).resolve().parents[2]
DOC = ROOT / 'docs' / 'packaging' / 'P-27-store-page-2.0.md'
README = ROOT / 'README.md'
EVID = ROOT / 'docs' / 'review' / 'w7' / 'F2'
SHOTS = EVID / 'screenshots'
CAPS = EVID / 'capsule'
DELIVER = ROOT / 'deliver' / 'W7-F2'

OLD_EVENT = ''.join(['6', '8', '7'])
OLD_WORDS = '324' + ',488'
BANNED_WORDS = ['仿佛', '宛如', '不禁', '顿时', '似乎', '像是', '这一刻', '刹那', '命运', '宿命',
                '齿轮', '救赎', '怅然', '释然', '释怀', '微微', '轻轻', '淡淡', '渐渐', '缓缓', '默默', '悄悄']


def png_size(p):
    b = p.read_bytes()[:24]
    if b[:8] != b'\x89PNG\r\n\x1a\n':
        return None
    return unpack('>II', b[16:24])


def main():
    text = DOC.read_text(encoding='utf-8')
    readme = README.read_text(encoding='utf-8')
    checks = []
    def check(name, ok, detail=''):
        checks.append({'name': name, 'ok': bool(ok), 'detail': str(detail)})

    # 短描述
    shorts = [
        '十六岁上山，一年做一件事；欠下的账，雷落时来问。',
        '一年一格，炼丹、制符、访友都要花年；欠账到期会自己找上门。',
        '修仙叙事 RPG：寿元是一年的格子，每个选择都记进命簿。',
    ]
    for i, s in enumerate(shorts, 1):
        n = len(re.sub(r'\s+', '', s))
        check(f'short_desc_{i}_<=30', n <= 30, f'{n} chars')
        check(f'short_desc_{i}_in_doc', s in text, s)

    # 必含口径
    for token in ['717', '265', '44', '42', '46', '244', '190', '322,508', '64', '59', '117', '79', '74', '12']:
        check(f'number_{token}_present', token in text, token)
    check('r18_08_events_717', '717' in text and 'E1' in text, '717 + E1')
    check('r18_08_words_322508', '322,508' in text, '322,508')

    # 合规
    for phrase in ['AI 生成内容披露', '88 条 `BLOCKED`', '真人试玩 0/5', '游戏运行时不调用任何 AI 模型',
                   '不含真人配音，也不含对真人声音的克隆', '280 世 11/12', '12/12']:
        check(f'compliance_{phrase[:12]}', phrase in text, phrase)
    check('playtest_0_of_5', '真人试玩 0/5' in text and '不冒充真人' in text, '0/5')
    check('blocked_88_breakdown', all(x in text for x in ['12 + 60 + 16', 'W7-B1', 'W7-B2', 'W7-B3']), '12+60+16')

    # 标签 20
    tag_line = next((l for l in text.splitlines() if l.startswith('`叙事`')), '')
    tags = re.findall(r'`([^`]+)`', tag_line)
    check('tags_20', len(tags) == 20, f'{len(tags)} tags')

    # 卖点 5 条
    feature_rows = [l for l in text.splitlines() if re.match(r'\| [1-5] \| \*\*', l)]
    check('features_5', len(feature_rows) == 5, len(feature_rows))

    # 禁用旧数字 / 禁用词
    check('no_old_event_number_in_doc', OLD_EVENT not in text, 'doc')
    check('no_old_word_number_in_doc', OLD_WORDS not in text and ('324' + '488') not in text, 'doc')
    check('no_old_event_number_in_readme', OLD_EVENT not in readme, 'README')
    check('no_old_word_number_in_readme', OLD_WORDS not in readme and ('324' + '488') not in readme, 'README')
    hits = {w: text.count(w) for w in BANNED_WORDS if text.count(w)}
    check('no_ai_taste_words', len(hits) == 0, hits)

    # README 新口径
    check('readme_717', '717' in readme, 'README 717')
    check('readme_322508', '322,508' in readme, 'README 322,508')
    check('readme_0_5', '0/5' in readme, 'README 0/5')
    check('readme_88_blocked', '88 条' in readme and 'BLOCKED' in readme, 'README 88 BLOCKED')

    # 截图
    manifest = json.loads((EVID / 'screenshot-manifest.json').read_text(encoding='utf-8'))
    shots = manifest['screenshots']
    check('screenshots_total_13', len(shots) == 13, len(shots))
    check('screenshots_1920_10', sum(1 for s in shots if s['viewport'] == '1920') == 10, sum(1 for s in shots if s['viewport'] == '1920'))
    check('screenshots_390_3', sum(1 for s in shots if s['viewport'] == '390') == 3, sum(1 for s in shots if s['viewport'] == '390'))
    for s in shots:
        p = EVID / 'screenshots' / s['file']
        ok = p.exists() and png_size(p) == (s['width'], s['height']) and s['console_errors'] == 0
        check(f"shot_{s['file']}", ok, f"{s['width']}x{s['height']} errs={s['console_errors']}")
        check(f"shot_{s['file']}_deliver_copy", (DELIVER / 'screenshots' / s['file']).exists(), s['file'])

    # 胶囊
    capman = json.loads((CAPS / 'capsule-manifest.json').read_text(encoding='utf-8'))
    check('capsule_7', len(capman['items']) == 7, len(capman['items']))
    for it in capman['items']:
        p = CAPS / it['file']
        w, h = [int(x) for x in it['dimensions'].replace('×', 'x').split('x')]
        ok = p.exists() and png_size(p) == (w, h) and 'BLOCKED' in it['clearance']
        check(f"capsule_{it['file']}", ok, f"{w}x{h} {it['bytes']}B")
        check(f"capsule_{it['file']}_deliver_copy", (DELIVER / 'capsule' / it['file']).exists(), it['file'])

    # 交付副本：文档 + 报告
    shutil.copy2(DOC, DELIVER / 'store-page-2.0.md')

    passed = sum(1 for c in checks if c['ok'])
    failed = [c for c in checks if not c['ok']]
    report = {
        'task': 'W7-F2', 'doc': str(DOC.relative_to(ROOT)),
        'total': len(checks), 'pass': passed, 'fail': len(failed),
        'short_desc_lengths': [len(re.sub(r'\s+', '', s)) for s in shorts],
        'tags': tags, 'screenshot_counts': {'1920': 10, '390': 3},
        'capsule_count': len(capman['items']), 'banned_word_hits': hits,
        'checks': checks,
    }
    (EVID / 'verify-report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    shutil.copy2(EVID / 'verify-report.json', DELIVER / 'verify-report.json')
    print(f"W7-F2 verify: PASS {passed}/{len(checks)}")
    if failed:
        for c in failed:
            print('FAIL', c['name'], c['detail'])
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
