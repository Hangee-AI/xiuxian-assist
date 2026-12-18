#!/usr/bin/env python3
"""W7-G1 交付纪律只读审计复算脚本。

用法:
  git fetch --filter=blob:none origin \
    '+refs/heads/main:refs/remotes/origin/main' \
    '+refs/heads/lingxu/integration:refs/remotes/origin/lingxu/integration' \
    '+refs/heads/deliver/W7-*:refs/remotes/origin/deliver/W7-*' \
    '+refs/heads/assistant/W7-*:refs/remotes/origin/assistant/W7-*'
  python3 docs/review/w7/G1/tools/audit_w7_g1.py

只读本地 origin/* 引用，不访问网络、不写仓库。
"""
import subprocess
import sys

CARDS = {
    'A1': 'P0', 'A2': 'P0', 'A3': 'P0', 'A4': 'P1', 'A5': 'P1', 'A6': 'P0', 'A7': 'P0',
    'B1': 'P0', 'B2': 'P0', 'B3': 'P0', 'B4': 'P1', 'B5': 'P0', 'B6': 'P1', 'B7': 'P1', 'B8': 'P0',
    'C1': 'P0', 'C2': 'P0', 'C3': 'P1', 'C4': 'P1', 'C5': 'P1',
    'D1': 'P0', 'D2': 'P1', 'D3': 'P1', 'D4': 'P1', 'D5': 'P0', 'D6': 'P1', 'D7': 'P0',
    'E1': 'P0', 'E2': 'P0', 'E3': 'P0', 'E4': 'P1', 'E5': 'P1', 'E6': 'P1', 'E7': 'P1',
    'F1': 'P0', 'F2': 'P0', 'F3': 'P1', 'F4': 'P0', 'F5': 'P0', 'F6': 'P1', 'F7': 'P0',
    'G1': 'P0', 'G2': 'P0', 'G3': 'P1', 'G4': 'P1', 'G5': 'P0',
}


def git(*args):
    p = subprocess.run(['git'] + list(args), capture_output=True, text=True)
    return p.stdout.strip(), p.returncode


def ref_exists(ref):
    _, rc = git('rev-parse', '--verify', '--quiet', ref)
    return rc == 0


def ls_tree(ref, *paths):
    out, _ = git('ls-tree', '-r', '--name-only', ref, '--', *paths)
    return [x for x in out.splitlines() if x]


def main():
    integ = 'origin/lingxu/integration'
    main = 'origin/main'
    if not ref_exists(integ):
        print('ERROR: missing origin/lingxu/integration', file=sys.stderr)
        return 2
    fp = set(git('rev-list', '--first-parent', integ)[0].splitlines())
    rows = []
    for cid in sorted(CARDS, key=lambda x: (x[0], int(x[1:]))):
        pri = CARDS[cid]
        branch = None
        for cand in (f'deliver/W7-{cid}', f'assistant/W7-{cid}'):
            if ref_exists('origin/' + cand):
                branch = cand
                break
        if not branch:
            if cid == 'A5':
                has_rep = bool(ls_tree(integ, 'docs/handoff/REPORT_W7-A5.md'))
                ev = len(ls_tree(integ, 'docs/review/w7/A5'))
                rows.append((cid, pri, '(bundle->2729edd)', 'YES', '-', '-', 'N', int(has_rep), ev, 'remote branch absent; merged via 2729edd'))
            else:
                rows.append((cid, pri, '-', 'NO', '-', '-', '-', 0, 0, 'MISSING'))
            continue
        ref = 'origin/' + branch
        tip, _ = git('rev-parse', ref)
        merged = 'YES' if git('merge-base', '--is-ancestor', ref, integ)[1] == 0 else 'NO'
        # fork base: walk first-parent until hitting integration first-parent
        cur = tip
        base = None
        stacked = set()
        for _ in range(100):
            if cur in fp:
                base = cur
                break
            subj, _ = git('log', '-1', '--format=%s', cur)
            import re
            for token in re.findall(r'W7-[A-Z]\d+', subj):
                if token != f'W7-{cid}':
                    stacked.add(token)
            par, _ = git('log', '-1', '--format=%P', cur)
            if not par:
                break
            cur = par.split()[0]
        rep_b = int(bool(ls_tree(ref, f'docs/handoff/REPORT_W7-{cid}.md')))
        rep_i = int(bool(ls_tree(integ, f'docs/handoff/REPORT_W7-{cid}.md')))
        ev_b = len(ls_tree(ref, f'docs/review/w7/{cid}'))
        ev_i = len(ls_tree(integ, f'docs/review/w7/{cid}'))
        rows.append((cid, pri, branch, merged, (base or '?')[:7], ','.join(sorted(stacked)) or '-', 'N' if not stacked else 'Y', rep_b, ev_b, f'report_integ={rep_i} ev_integ={ev_i}'))
    print('id\tpri\tbranch\tmerged\tbase\tstacked_other\tstacked\treport_branch\tevidence_branch\tnote')
    for r in rows:
        print('\t'.join(map(str, r)))

    present = [r for r in rows if r[2] not in ('-', '(bundle->2729edd)')]
    missing = [r[0] for r in rows if r[2] == '-']
    bad_base = [r[0] for r in present if r[4] == '?']
    bad_rep = [r[0] for r in present if r[7] != 1 or r[8] == 0]
    print()
    print(f'SUMMARY existing_branches={len(present)} report_or_evidence_missing={bad_rep} base_not_on_integration_first_parent={bad_base}')
    print(f'MISSING_CARDS={",".join(missing)}')
    print(f'ASSISTANT_BRANCHES={",".join(r[0] for r in rows if r[2].startswith("assistant/"))}')
    print(f'STACKED_BRANCHES={",".join(r[0] for r in rows if r[6] == "Y")}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
