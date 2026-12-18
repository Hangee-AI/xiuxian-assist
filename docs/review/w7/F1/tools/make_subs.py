#!/usr/bin/env python3
"""Generate Chinese/English SRT subtitle tracks for W7-F1 (dialogue lines S02-S13).

Opening hook and closing slogan are baked bilingual title treatments; all
dialogue lines are selectable soft subtitle tracks.
"""
LINES = [
    (3.55, 7.35, '出手，就要认账。', 'Strike — and own what follows.'),
    (8.05, 11.65, '每个选择，都标着价。', 'Every choice has a price.'),
    (12.25, 15.50, '欠下的，都会记进命簿。', 'Every debt is written in the ledger.'),
    (16.05, 19.50, '道行到了，就该破境。', 'When your path is full, you break through.'),
    (20.05, 23.10, '上台那天，雷问你三句。', 'On the platform, thunder asks three questions.'),
    (23.65, 26.30, '山门外，还有云海。', 'Beyond the gate lies a sea of clouds.'),
    (26.85, 29.70, '后山五景，灯火未熄。', 'Five scenes behind the mountain; the lamps still burn.'),
    (30.25, 34.30, '有人记得你说过什么。', 'Someone remembers what you said.'),
    (34.85, 38.90, '也有人，只欠你一句交代。', 'And someone still owes you an answer.'),
    (39.45, 43.50, '最难过的关，是你自己。', 'The hardest trial is yourself.'),
    (44.05, 49.70, '一世一世，活成自己的样子。', 'Life after life, you become who you are.'),
    (50.25, 54.05, '这一世，停在这里。', 'This life ends here.'),
]


def ts(t):
    ms = int(round(t * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f'{h:02d}:{m:02d}:{s:02d},{ms:03d}'


def write(path, idx):
    with open(path, 'w', encoding='utf-8') as f:
        for i, line in enumerate(LINES, 1):
            f.write(f'{i}\n{ts(line[0])} --> {ts(line[1])}\n{line[idx]}\n\n')


write('/workspace/work/subs_zh.srt', 2)
write('/workspace/work/subs_en.srt', 3)
print('ok')
