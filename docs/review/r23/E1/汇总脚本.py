#!/usr/bin/env python3
"""R-23 E1 试玩记录表汇总：读 03-记录表.csv，直接输出 1.1 / 1.2 判定表（Markdown）。
用法：python3 汇总脚本.py 03-记录表.csv [--out 汇总结果.md]
不联网、不补数据、不猜；有效样本为 0 时输出 BLOCKED（0/5 待用户组织）。
"""
import csv, sys, statistics
from pathlib import Path

def f(row, k):
    return (row.get(k) or '').strip()

def yes(v, opts):
    return v in opts

def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not args:
        print('用法：python3 汇总脚本.py 03-记录表.csv [--out 文件.md]'); return 2
    path = Path(args[0])
    out = None
    if '--out' in sys.argv:
        out = Path(sys.argv[sys.argv.index('--out') + 1])
    with path.open(encoding='utf-8-sig', newline='') as fh:
        rows = list(csv.DictReader(fh))

    pending, invalid, valid = [], [], []
    for row in rows:
        sid = f(row, '编号') or '?'
        st = f(row, '状态')
        answered = any(f(row, k) for k in [
            '开玩前_想点开','开玩前_像完成品','开玩前_能说出一句印象','开玩前_新旧二选一','开玩前_可读性',
            '无帮助完成首局','想再来一局','换流派','说出两种流派','记得的瞬间_能说出','好玩1_10','像不像完整游戏'])
        if '无效' in st:
            invalid.append(sid)
        elif (not st) or ('待填' in st) or ('未填' in st) or ('BLOCKED' in st.upper()) or not answered:
            pending.append(sid)
        else:
            valid.append((sid, row))

    L = []
    p = L.append
    p('# R-23 E1 试玩汇总结果（1.1 / 1.2 判定表）')
    p('')
    p(f'> 数据来源：`{path.name}`；总行数 {len(rows)}；有效 {len(valid)}；无效 {len(invalid)}；待填/BLOCKED {len(pending)}。')
    p('> 口径：对齐 DISPATCH_R23 `§1` 玩家面与 E1 卡；小样本只做方向判断，不补不猜。')
    p('')

    def line_rate(n, d):
        return f'{n}/{d}' if d else '—'

    if not valid:
        p('## 状态：BLOCKED（0/5 待用户组织）')
        p('')
        p('- 收到有效真人试玩记录 **0 份**；待填行：' + ('、'.join(pending) if pending else '无') + '。')
        p('- 未计算任何通过率、均分或 Top 问题；不写「已通过」、不编造结论。')
        p('')
        p('## 1.1 玩家面总判定')
        p('')
        p('| 判定项 | 通过线 | 实测 | 结论 |')
        p('|---|---|---:|---|')
        p('| 有效样本 | 5/5 | 0/5 | 待用户组织 |')
        p('| 未看过旧版 | ≥3/5 | — | BLOCKED |')
        p('| 正向（好玩≥7 且像完整 且想再来） | ≥4/5 | — | BLOCKED |')
        p('| 愿意推荐/购买 | ≥3/5 | — | BLOCKED |')
        p('| **1.1 总判定** | 以上全满足 | — | **BLOCKED（0/5 待用户组织）** |')
        p('')
        p('## 1.2 分项判定表')
        p('')
        p('| # | 分项 | 通过线 | 实测 | 结论 |')
        p('|---|---|---|---:|---|')
        items = [
            ('1','A1 想不想点开（很想/有点想）','≥4/5'),('2','A2 像不像完成品（像做完/有点像）','≥4/5'),
            ('3','A3 能说出一句印象','≥4/5'),('4','A4 新旧二选一','≥3/5 未看过旧版'),
            ('5','A5 可读性（一眼看清/勉强看清）','≥4/5'),('6','首卡 ≤20s','中位 ≤20s'),
            ('7','B1 无帮助完成首局','≥4/5'),('8','B2 想再来一局（想，马上/想，过会儿）','≥4/5'),
            ('9','B3 换流派（会/可能）','≥3/5'),('10','B4 能说出两种流派','≥4/5'),
            ('11','B5 记得的瞬间','≥4/5'),('12','B6 好玩 1–10（均分）','均分 ≥7.0'),
            ('13','B7 像不像完整游戏（像完整/基本像）','≥4/5'),('14','主动想再玩','仅记录'),
        ]
        for n, name, rule in items:
            p(f'| {n} | {name} | {rule} | — | 待回收 |')
        if out:
            out.write_text('\n'.join(L) + '\n', encoding='utf-8')
        print('\n'.join(L))
        return 0

    n = len(valid)
    vals = [row for _, row in valid]
    def cnt(pred):
        return sum(1 for r in vals if pred(r))
    unseen = cnt(lambda r: f(r,'是否看过旧版') == '否')
    want_open = cnt(lambda r: yes(f(r,'开玩前_想点开'), {'很想点','有点想'}))
    finished_look = cnt(lambda r: yes(f(r,'开玩前_像完成品'), {'像做完的','有点像'}))
    one_imp = cnt(lambda r: f(r,'开玩前_能说出一句印象') == '能')
    readable = cnt(lambda r: yes(f(r,'开玩前_可读性'), {'一眼看清','勉强看清'}))
    seen_old = [r for r in vals if f(r,'是否看过旧版') == '是']
    newer_better = sum(1 for r in seen_old if f(r,'开玩前_新旧二选一') == '新版更好')
    nohelp = cnt(lambda r: f(r,'无帮助完成首局') == '是')
    replay = cnt(lambda r: f(r,'想再来一局') in ('想，马上','想，过会儿'))
    switch = cnt(lambda r: f(r,'换流派') in ('会','可能会','会，想试别的'))
    two_paths = cnt(lambda r: f(r,'说出两种流派') == '能')
    moment = cnt(lambda r: f(r,'记得的瞬间_能说出') == '能')
    complete = cnt(lambda r: f(r,'像不像完整游戏') in ('像完整游戏','基本像'))
    def fun(r):
        try: return int(float(f(r,'好玩1_10')))
        except Exception: return None
    funs = [fun(r) for r in vals if fun(r) is not None]
    mean_fun = sum(funs)/len(funs) if funs else None
    med_fun = statistics.median(funs) if funs else None
    positive = sum(1 for r in vals
                   if (fun(r) is not None and fun(r) >= 7)
                   and f(r,'像不像完整游戏') in ('像完整游戏','基本像')
                   and f(r,'想再来一局') in ('想，马上','想，过会儿'))
    willing = sum(1 for r in vals
                  if f(r,'推荐意愿') == '会' or f(r,'购买意愿') in ('会买','等折扣'))
    secs = []
    for r in vals:
        try: secs.append(float(f(r,'首卡秒数')))
        except Exception: pass
    med_sec = statistics.median(secs) if secs else None
    max_sec = max(secs) if secs else None
    active_replay = {k: sum(1 for r in vals if f(r,'主动想再玩') == k) for k in ['是','问了才说','否']}

    def verdict(ok, pending_ok=False):
        return '满足' if ok else '不满足'

    full = (n == 5)
    overall_ok = full and unseen >= 3 and positive >= 4 and willing >= 3
    if full:
        overall = '通过' if overall_ok else '不通过'
    else:
        overall = f'待补样本（有效 {n}/5）'

    p('## 1.1 玩家面总判定')
    p('')
    p('| 判定项 | 通过线 | 实测 | 结论 |')
    p('|---|---|---:|---|')
    p(f'| 有效样本 | 5/5 | {n}/5 | {"满足" if full else "不足"} |')
    p(f'| 未看过旧版 | ≥3/5 | {line_rate(unseen, n)} | {verdict(unseen >= 3)} |')
    p(f'| 正向（好玩≥7 且像完整 且想再来） | ≥4/5 | {line_rate(positive, n)} | {verdict(positive >= 4)} |')
    p(f'| 愿意推荐/购买 | ≥3/5 | {line_rate(willing, n)} | {verdict(willing >= 3)} |')
    p(f'| **1.1 总判定** | 以上全满足 | — | **{overall}** |')
    p('')
    p('## 1.2 分项判定表')
    p('')
    p('| # | 分项 | 通过线 | 实测 | 结论 |')
    p('|---|---|---|---:|---|')
    def row(n_, name, rule, actual, ok):
        p(f'| {n_} | {name} | {rule} | {actual} | {verdict(ok)} |')
    row('1','A1 想不想点开（很想/有点想）','≥4/5', f'{want_open}/{n}', want_open >= 4)
    row('2','A2 像不像完成品（像做完/有点像）','≥4/5', f'{finished_look}/{n}', finished_look >= 4)
    row('3','A3 能说出一句印象','≥4/5', f'{one_imp}/{n}', one_imp >= 4)
    row('4','A4 新旧二选一','未看过旧版 ≥3/5；看过的里新版更好', f'未看过 {unseen}/{n}；看过的 {len(seen_old)} 人中新版更好 {newer_better}', unseen >= 3)
    row('5','A5 可读性（一眼看清/勉强看清）','≥4/5', f'{readable}/{n}', readable >= 4)
    row('6','首卡 ≤20s','中位 ≤20s', f'中位 {med_sec:.1f}s／最大 {max_sec:.1f}s（n={len(secs)}）' if secs else '未填', bool(secs) and med_sec <= 20)
    row('7','B1 无帮助完成首局','≥4/5', f'{nohelp}/{n}', nohelp >= 4)
    row('8','B2 想再来一局（想，马上/想，过会儿）','≥4/5', f'{replay}/{n}', replay >= 4)
    row('9','B3 换流派（会/可能）','≥3/5', f'{switch}/{n}', switch >= 3)
    row('10','B4 能说出两种流派','≥4/5', f'{two_paths}/{n}', two_paths >= 4)
    row('11','B5 记得的瞬间','≥4/5', f'{moment}/{n}', moment >= 4)
    row('12','B6 好玩 1–10（均分）','均分 ≥7.0', f'均分 {mean_fun:.2f}／中位 {med_fun:g}（n={len(funs)}）' if funs else '未填', bool(funs) and mean_fun >= 7.0)
    row('13','B7 像不像完整游戏（像完整/基本像）','≥4/5', f'{complete}/{n}', complete >= 4)
    p(f"| 14 | 主动想再玩 | 仅记录 | 是 {active_replay['是']}／问了才说 {active_replay['问了才说']}／否 {active_replay['否']} | — |")
    p('')
    p('## 2. 卡点与记得的瞬间（原始记录，去标识）')
    p('')
    for sid, r in valid:
        notes = []
        if f(r,'卡点1'): notes.append('卡点1：'+f(r,'卡点1'))
        if f(r,'卡点2'): notes.append('卡点2：'+f(r,'卡点2'))
        if f(r,'卡点3'): notes.append('卡点3：'+f(r,'卡点3'))
        if f(r,'记得的瞬间_原话'): notes.append('记得的瞬间：'+f(r,'记得的瞬间_原话'))
        if f(r,'原话/备注'): notes.append('备注：'+f(r,'原话/备注'))
        p(f"- **{sid}**：" + ('；'.join(notes) if notes else '（未填）'))
    p('')
    p('> 小样本（n≤5）只做方向判断，不外推；缺失项不补不猜。')
    text = '\n'.join(L) + '\n'
    if out:
        out.write_text(text, encoding='utf-8')
    print(text)
    return 0

if __name__ == '__main__':
    sys.exit(main())
