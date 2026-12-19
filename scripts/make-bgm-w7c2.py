# -*- coding: utf-8 -*-
"""W7-C2 · 《灵墟》四首场景 BGM 生成器（与 W7-C1 主题曲同一调性 / 配器 / 流程）。

四首（全部 D 宫五声 D E F# A B，60 BPM，4/4，整小节，90–120 s 无缝循环）：
  - gate        山门（古琴/笛，静远）              24 小节 = 96 s
  - main        主游戏（砚心/案上灯，温暖）        26 小节 = 104 s
  - backhill    后山（幽深/灯火）                  25 小节 = 100 s
  - tribulation 渡劫/结局（紧张→开阔/收束）       28 小节 = 112 s

与 C1《入墟》共用 scripts/lingxu_synth.py 的音色、环形写入、环形混响、−18 LUFS 校准与
Ogg Vorbis q5 编码流程；无任何外部采样、录音、曲库或 AI 音乐素材。

复跑：
  python3 scripts/make-bgm-w7c2.py
"""
import json
import os
import subprocess
import sys

import numpy as np

import lingxu_synth as synth
from lingxu_synth import (
    BEAT, NOTE, SR, bell, circular_convolve, circular_noise_band, encode_track,
    make_reverb_ir, note_events, pad_chord, pluck, stereo_add, xiao,
)

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OUT_DIR = os.path.join(ROOT, 'public', 'assets', 'voice', 'bgm')
TARGET_LUFS = -17.9
MAX_TRUE_PEAK_DB = -1.0

TRACKS = [
    {
        'id': 'gate',
        'file': 'bgm-gate-01.ogg',
        'title': '灵墟 · 山门',
        'comment': 'W7-C2 original procedural BGM: mountain gate, 96s seamless loop, D gong pentatonic, 60 BPM',
        'bars': 24,
        'seed': 20261221,
        'reverb': (2.8, 0.66, 303, 4600.0, 0.82, 0.38),
        'guard_s': 2.0,
        'q': 6,
    },
    {
        'id': 'main',
        'file': 'bgm-main-01.ogg',
        'title': '灵墟 · 案上灯',
        'comment': 'W7-C2 original procedural BGM: main game warm study lamp, 104s seamless loop, D gong pentatonic, 60 BPM',
        'bars': 26,
        'seed': 20261222,
        'reverb': (2.5, 0.60, 305, 5000.0, 0.82, 0.34),
        'guard_s': 2.0,
        'q': 6,
    },
    {
        'id': 'backhill',
        'file': 'bgm-backhill-01.ogg',
        'title': '灵墟 · 后山灯火',
        'comment': 'W7-C2 original procedural BGM: backhill deep with warm lamps, 100s seamless loop, D gong pentatonic, 60 BPM',
        'bars': 25,
        'seed': 20261223,
        'reverb': (3.2, 0.72, 307, 4200.0, 0.76, 0.44),
        'guard_s': 2.0,
        'q': 6,
    },
    {
        'id': 'tribulation',
        'file': 'bgm-tribulation-01.ogg',
        'title': '灵墟 · 渡劫',
        'comment': 'W7-C2 original procedural BGM: tribulation to ending, tension-open-resolve, 112s seamless loop, D gong pentatonic, 60 BPM',
        'bars': 28,
        'seed': 20261224,
        'reverb': (3.0, 0.68, 309, 4400.0, 0.80, 0.38),
        'guard_s': 2.0,
        'q': 6,
    },
]


def add_guqin(L, R, layer, start, events, gain=0.24, tail=1.8, alt_pan=0.18, shift=0.0):
    for i, (when, name, dur, vel) in enumerate(note_events(start + shift, events)):
        sig = pluck(NOTE[name], max(2.2, dur + tail), vel, bright=0.9 + 0.1 * synth.rng.random())
        pan = (-alt_pan if i % 2 == 0 else alt_pan) + synth.rng.uniform(-0.04, 0.04)
        stereo_add(L, R, sig, when, gain, pan=pan)


def add_xiao(L, R, layer, start, events, gain=0.26, pan=-0.10, stretch=0.3, shift=0.0):
    for when, name, dur, vel in note_events(start + shift, events):
        stereo_add(L, R, xiao(NOTE[name], dur * BEAT + stretch, vel), when, gain, pan=pan)


def add_bells(L, R, events, dur=9.5, shift=0.0):
    for when, name, vel, pan in events:
        stereo_add(L, R, bell(NOTE[name], dur, vel), when + shift, 1.0, pan=pan)


def add_pads(L, R, pads, gain=0.44):
    for when, notes, dur, vel in pads:
        stereo_add(L, R, pad_chord([NOTE[x] for x in notes], dur, vel), when, gain, pan=0.0)


def add_bass(L, R, bars, start_bar=1, step=2, gain=0.13, shift=0.0):
    for bar in range(start_bar, bars, step):
        root = 'D2' if (bar // step) % 2 == 0 else 'A2'
        fifth = 'A2' if root == 'D2' else 'D3'
        stereo_add(L, R, pluck(NOTE[root], 3.0, 0.52, bright=0.55), bar * 4.0 + shift, gain, pan=0.02)
        stereo_add(L, R, pluck(NOTE[fifth], 2.6, 0.38, bright=0.5), bar * 4.0 + 2.0 + shift, gain * 0.8, pan=-0.04)


def add_drone_and_wind(L, R, t, dur, drone_gain=0.044, wind_gain=0.020, wind_seed=111,
                       drone_lfo=(3, 5), noise_band=(70, 420)):
    # 把 drone 频率吸附到整数周期（f × dur 为整数），保证首尾采样严格同相、循环无跳变。
    f_d2 = round(NOTE['D2'] * dur) / dur
    f_a2 = round(NOTE['A2'] * dur) / dur
    f_d3 = round(NOTE['D3'] * dur) / dur
    drone = (
        0.50 * np.sin(2 * np.pi * f_d2 * t)
        + 0.16 * np.sin(2 * np.pi * (f_d2 * 2) * t + 0.4)
        + 0.26 * np.sin(2 * np.pi * f_a2 * t + 1.1)
        + 0.10 * np.sin(2 * np.pi * f_d3 * t + 2.0)
    )
    lfo = 0.78 + 0.22 * np.sin(2 * np.pi * drone_lfo[0] * t / dur + 0.3) * np.sin(2 * np.pi * drone_lfo[1] * t / dur + 1.2)
    L += drone * lfo * drone_gain
    R += drone * lfo * drone_gain
    n = len(L)
    wl = circular_noise_band(n, noise_band[0], noise_band[1], wind_seed + 1)
    wr = circular_noise_band(n, noise_band[0], noise_band[1], wind_seed + 2)
    wg = 0.55 + 0.45 * np.sin(2 * np.pi * 4 * t / dur + 0.8) * np.sin(2 * np.pi * 7 * t / dur + 0.1)
    L += wl * wg * wind_gain
    R += wr * wg * wind_gain


# ══════════════════════════════════════════════════════════════════
#  1. 山门 · 96 s（24 小节）——古琴/笛，静远
# ══════════════════════════════════════════════════════════════════
def arrange_gate(L, R, t, dur):
    n = len(L)
    add_drone_and_wind(L, R, t, dur, drone_gain=0.043, wind_gain=0.020, wind_seed=111)

    add_pads(L, R, [
        (0.0, ['D3', 'A3', 'D4'], 8.0, 0.38),
        (8.0, ['D3', 'A3', 'D4', 'F#4'], 8.0, 0.32),
        (16.0, ['B2', 'F#3', 'B3', 'D4'], 8.0, 0.34),
        (24.0, ['D3', 'A3', 'D4', 'F#4'], 8.0, 0.34),
        (32.0, ['D3', 'A3', 'D4', 'F#4'], 8.0, 0.36),
        (40.0, ['B2', 'F#3', 'B3', 'D4'], 8.0, 0.34),
        (48.0, ['D3', 'A3', 'D4', 'F#4'], 8.0, 0.36),
        (56.0, ['B2', 'F#3', 'B3', 'D4'], 8.0, 0.32),
        (64.0, ['D3', 'A3', 'D4', 'F#4'], 8.0, 0.34),
        (72.0, ['D3', 'A3', 'D4'], 8.0, 0.30),
        (80.0, ['B2', 'F#3', 'B3', 'D4'], 8.0, 0.30),
        (88.0, ['D3', 'A3', 'D4'], 8.0, 0.28),
    ], gain=0.42)

    add_bells(L, R, [
        (0.60, 'D4', 0.19, -0.15), (24.0, 'A3', 0.15, 0.22),
        (48.0, 'D4', 0.17, -0.22), (72.0, 'A3', 0.14, 0.18),
        (88.0, 'D4', 0.16, -0.12),
    ])

    # 古琴主题：C1 动机的静远变体
    add_guqin(L, R, 'g', 8.0, [
        (0.0, 'D4', 2.0, 0.88), (2.0, 'A4', 1.5, 0.82), (3.5, 'F#4', 1.5, 0.80), (5.0, 'E4', 2.0, 0.78),
        (7.0, 'D4', 2.0, 0.86), (9.0, 'A3', 1.5, 0.70), (10.5, 'E4', 1.5, 0.76), (12.0, 'F#4', 2.0, 0.80),
        (14.0, 'E4', 1.0, 0.72), (15.0, 'D4', 1.0, 0.70),
    ], gain=0.25)
    add_guqin(L, R, 'g', 24.0, [
        (0.0, 'A4', 1.5, 0.84), (1.5, 'B4', 1.25, 0.80), (2.75, 'A4', 1.25, 0.78), (4.0, 'F#4', 1.5, 0.76),
        (5.5, 'E4', 1.5, 0.74), (7.0, 'D4', 2.0, 0.82), (9.0, 'A3', 1.25, 0.66), (10.25, 'E4', 1.5, 0.74),
        (11.75, 'F#4', 1.25, 0.76), (13.0, 'E4', 1.25, 0.72), (14.25, 'D4', 1.75, 0.78),
    ], gain=0.24)
    add_guqin(L, R, 'g', 40.0, [
        (0.0, 'D4', 1.5, 0.80), (1.5, 'E4', 1.0, 0.74), (2.5, 'F#4', 1.5, 0.78), (4.0, 'A4', 2.0, 0.82),
        (6.0, 'F#4', 1.25, 0.76), (7.25, 'E4', 1.25, 0.72), (8.5, 'D4', 2.0, 0.78), (10.5, 'A3', 1.5, 0.64),
        (12.0, 'E4', 1.5, 0.72), (13.5, 'F#4', 1.5, 0.74), (15.0, 'D4', 1.0, 0.70),
    ], gain=0.22)
    add_guqin(L, R, 'g', 56.0, [
        (0.0, 'D4', 2.0, 0.84), (2.0, 'A4', 1.5, 0.78), (3.5, 'F#4', 1.5, 0.76), (5.0, 'E4', 2.0, 0.74),
        (7.0, 'D4', 2.0, 0.82), (9.0, 'A3', 1.5, 0.68), (10.5, 'E4', 1.5, 0.72), (12.0, 'F#4', 1.5, 0.76),
        (13.5, 'E4', 1.0, 0.70), (14.5, 'D4', 1.5, 0.72),
    ], gain=0.23)
    add_guqin(L, R, 'g', 72.0, [
        (0.0, 'A4', 2.0, 0.80), (2.0, 'F#4', 1.5, 0.74), (3.5, 'E4', 1.5, 0.72), (5.0, 'D4', 2.0, 0.76),
        (7.0, 'E4', 1.5, 0.70), (8.5, 'F#4', 1.5, 0.72), (10.0, 'D4', 3.0, 0.74), (13.0, 'A3', 1.5, 0.62),
        (14.5, 'D4', 1.5, 0.66),
    ], gain=0.21)
    add_guqin(L, R, 'g', 88.0, [
        (0.0, 'D4', 2.0, 0.72), (2.0, 'A3', 2.0, 0.60), (4.0, 'E4', 1.5, 0.66), (5.5, 'D4', 3.0, 0.68),
    ], gain=0.20)

    # 低音拨弦（每 2 小节）
    add_bass(L, R, 24, start_bar=1, step=2, gain=0.12)

    # 笛/箫：引子与长音对位；中段高音区挑一次
    add_xiao(L, R, 'x', 0.0, [
        (1.5, 'A4', 3.0, 0.30), (5.0, 'F#4', 2.5, 0.28), (8.5, 'D4', 3.5, 0.30),
    ], gain=0.22, pan=-0.10)
    add_xiao(L, R, 'x', 40.0, [
        (0.0, 'D5', 2.0, 0.74), (2.0, 'B4', 1.0, 0.66), (3.0, 'A4', 1.0, 0.66),
        (4.0, 'F#4', 1.5, 0.64), (5.5, 'A4', 0.5, 0.60), (6.0, 'B4', 1.0, 0.68), (7.0, 'D5', 1.0, 0.72),
        (8.0, 'E5', 1.5, 0.72), (9.5, 'D5', 0.5, 0.66), (10.0, 'B4', 1.0, 0.66), (11.0, 'A4', 1.0, 0.64),
        (12.0, 'B4', 1.0, 0.66), (13.0, 'A4', 1.0, 0.64), (14.0, 'F#4', 1.0, 0.60), (15.0, 'E4', 1.0, 0.58),
    ], gain=0.26, pan=0.12, stretch=0.28)
    add_xiao(L, R, 'x', 56.0, [
        (0.0, 'A4', 3.0, 0.38), (4.0, 'F#4', 3.0, 0.34), (8.0, 'A4', 2.5, 0.36),
        (11.0, 'F#4', 2.5, 0.32), (14.0, 'D4', 3.0, 0.34),
    ], gain=0.20, pan=-0.08)
    add_xiao(L, R, 'x', 88.0, [
        (0.0, 'D4', 3.5, 0.30), (4.5, 'A3', 3.0, 0.26),
    ], gain=0.18, pan=0.05)


# ══════════════════════════════════════════════════════════════════
#  2. 主游戏 · 104 s（26 小节）——砚心/案上灯，温暖
# ══════════════════════════════════════════════════════════════════
def arrange_main(L, R, t, dur):
    n = len(L)
    add_drone_and_wind(L, R, t, dur, drone_gain=0.040, wind_gain=0.016, wind_seed=211)

    add_pads(L, R, [
        (0.0, ['D3', 'A3', 'D4'], 8.0, 0.38),
        (8.0, ['D3', 'A3', 'D4', 'F#4'], 8.0, 0.34),
        (16.0, ['B2', 'F#3', 'B3', 'D4'], 8.0, 0.36),
        (24.0, ['D3', 'A3', 'D4', 'F#4'], 8.0, 0.35),
        (32.0, ['D3', 'A3', 'D4', 'F#4'], 8.0, 0.36),
        (40.0, ['B2', 'F#3', 'B3', 'D4'], 8.0, 0.35),
        (48.0, ['D3', 'A3', 'D4', 'F#4'], 8.0, 0.36),
        (56.0, ['B2', 'F#3', 'B3', 'D4'], 8.0, 0.35),
        (64.0, ['D3', 'A3', 'D4', 'F#4'], 8.0, 0.38),
        (72.0, ['B2', 'F#3', 'B3', 'D4'], 8.0, 0.37),
        (80.0, ['D3', 'A3', 'D4', 'F#4'], 8.0, 0.36),
        (88.0, ['D3', 'A3', 'D4'], 8.0, 0.33),
        (96.0, ['D3', 'A3', 'D4'], 8.0, 0.30),
    ], gain=0.46)

    # 案上灯：每小节轻分解和弦（古琴），像笔尖落在纸上
    arp_roots = {
        0: ['D3', 'A3', 'D4', 'F#4'],
        1: ['B2', 'F#3', 'B3', 'D4'],
    }
    for bar in range(26):
        base = bar * 4.0 + 0.25
        notes = arp_roots[0] if (bar // 2) % 2 == 0 else arp_roots[1]
        seq = [(0.0, notes[0]), (1.0, notes[1]), (2.0, notes[2]), (3.0, notes[3])]
        if bar % 4 == 3:
            seq = [(0.0, notes[0]), (1.0, notes[1]), (2.0, notes[2]), (2.5, notes[3]), (3.0, notes[2])]
        for j, (off, name) in enumerate(seq):
            stereo_add(L, R, pluck(NOTE[name], 2.4, 0.34, bright=0.66), base + off, 0.105,
                       pan=0.22 if (bar + j) % 2 else -0.22)

    add_bells(L, R, [
        (0.5, 'D4', 0.16, -0.12), (16.0, 'A3', 0.13, 0.18),
        (32.0, 'D4', 0.15, -0.18), (48.0, 'A3', 0.13, 0.16),
        (64.0, 'D4', 0.15, -0.15), (80.0, 'A3', 0.12, 0.14),
        (96.0, 'D4', 0.13, -0.10),
    ], dur=8.5, shift=0.25)

    # 主题 A（0–16 s），温暖完整
    add_guqin(L, R, 'g', 0.0, [
        (0.0, 'D4', 1.5, 0.88), (1.5, 'A4', 0.75, 0.80), (2.25, 'F#4', 0.75, 0.78), (3.0, 'E4', 1.0, 0.76),
        (4.0, 'D4', 1.25, 0.86), (5.25, 'A3', 0.75, 0.68), (6.0, 'E4', 1.0, 0.76), (7.0, 'F#4', 1.0, 0.78),
        (8.0, 'A4', 1.0, 0.84), (9.0, 'B4', 0.75, 0.78), (9.75, 'A4', 0.75, 0.76), (10.5, 'F#4', 0.75, 0.74),
        (11.25, 'E4', 0.75, 0.72), (12.0, 'F#4', 1.0, 0.80), (13.0, 'E4', 0.75, 0.74), (13.75, 'D4', 2.25, 0.82),
    ], gain=0.25, shift=0.25)
    # A'（32–48 s）：加花变奏
    add_guqin(L, R, 'g', 32.0, [
        (0.0, 'D4', 0.75, 0.80), (0.75, 'E4', 0.75, 0.74), (1.5, 'F#4', 0.75, 0.78), (2.25, 'A4', 1.25, 0.84),
        (3.5, 'F#4', 0.5, 0.70), (4.0, 'E4', 0.75, 0.76), (4.75, 'D4', 0.75, 0.74), (5.5, 'E4', 0.75, 0.74),
        (6.25, 'F#4', 1.25, 0.80), (8.0, 'B4', 0.75, 0.82), (8.75, 'A4', 0.75, 0.78), (9.5, 'F#4', 0.75, 0.76),
        (10.25, 'E4', 0.75, 0.72), (11.0, 'D4', 1.0, 0.76), (12.0, 'E4', 0.75, 0.74), (12.75, 'F#4', 0.75, 0.78),
        (13.5, 'A4', 1.0, 0.82), (14.5, 'A3', 1.25, 0.64),
    ], gain=0.24, shift=0.25)
    # B（64–80 s）：箫展开，古琴高八度回声
    add_xiao(L, R, 'x', 64.0, [
        (0.0, 'D5', 2.0, 0.82), (2.0, 'B4', 1.0, 0.74), (3.0, 'A4', 1.0, 0.74),
        (4.0, 'F#4', 1.5, 0.72), (5.5, 'A4', 0.5, 0.68), (6.0, 'B4', 1.0, 0.76), (7.0, 'D5', 1.0, 0.80),
        (8.0, 'E5', 1.5, 0.80), (9.5, 'D5', 0.5, 0.74), (10.0, 'B4', 1.0, 0.74), (11.0, 'A4', 1.0, 0.72),
        (12.0, 'B4', 1.0, 0.74), (13.0, 'A4', 1.0, 0.72), (14.0, 'F#4', 1.0, 0.68), (15.0, 'E4', 1.0, 0.64),
    ], gain=0.27, pan=0.12, stretch=0.28, shift=0.25)
    # A''（88–104 s）：主题回落
    add_guqin(L, R, 'g', 88.0, [
        (0.0, 'D4', 1.5, 0.80), (1.5, 'A4', 0.75, 0.74), (2.25, 'F#4', 0.75, 0.72), (3.0, 'E4', 1.0, 0.70),
        (4.0, 'D4', 1.25, 0.78), (5.25, 'A3', 0.75, 0.62), (6.0, 'E4', 1.0, 0.70), (7.0, 'F#4', 1.0, 0.72),
        (8.0, 'A4', 1.0, 0.76), (9.0, 'B4', 0.75, 0.72), (9.75, 'A4', 0.75, 0.70), (10.5, 'F#4', 0.75, 0.68),
        (11.25, 'E4', 0.75, 0.66), (12.0, 'F#4', 1.0, 0.72), (13.0, 'E4', 0.75, 0.68), (13.75, 'D4', 2.25, 0.74),
    ], gain=0.22, shift=0.25)

    add_xiao(L, R, 'x', 0.0, [
        (0.0, 'D4', 4.0, 0.28), (8.0, 'F#4', 4.0, 0.26),
    ], gain=0.17, pan=-0.12, shift=0.25)
    add_xiao(L, R, 'x', 32.0, [
        (0.0, 'A4', 4.0, 0.30), (8.0, 'F#4', 4.0, 0.28),
    ], gain=0.17, pan=0.12, shift=0.25)
    add_xiao(L, R, 'x', 88.0, [
        (0.0, 'A4', 3.0, 0.32), (4.0, 'F#4', 3.0, 0.30), (8.0, 'A4', 2.5, 0.30), (11.0, 'F#4', 2.5, 0.28),
        (14.0, 'D4', 3.0, 0.28),
    ], gain=0.18, pan=-0.08, shift=0.25)

    add_bass(L, R, 26, start_bar=1, step=2, gain=0.13, shift=0.25)


# ══════════════════════════════════════════════════════════════════
#  3. 后山 · 100 s（25 小节）——幽深/灯火
# ══════════════════════════════════════════════════════════════════
def arrange_backhill(L, R, t, dur):
    n = len(L)
    add_drone_and_wind(L, R, t, dur, drone_gain=0.056, wind_gain=0.032, wind_seed=311,
                       drone_lfo=(2, 3), noise_band=(50, 300))

    add_pads(L, R, [
        (0.0, ['D3', 'A3', 'D4'], 8.0, 0.36),
        (8.0, ['B2', 'F#3', 'B3', 'D4'], 8.0, 0.34),
        (16.0, ['D3', 'A3', 'D4'], 8.0, 0.32),
        (24.0, ['B2', 'F#3', 'B3', 'D4'], 8.0, 0.34),
        (32.0, ['D3', 'A3', 'D4', 'F#4'], 8.0, 0.36),
        (40.0, ['B2', 'F#3', 'B3', 'D4'], 8.0, 0.34),
        (48.0, ['D3', 'A3', 'D4'], 8.0, 0.32),
        (56.0, ['B2', 'F#3', 'B3', 'D4'], 8.0, 0.34),
        (64.0, ['D3', 'A3', 'D4', 'F#4'], 8.0, 0.34),
        (72.0, ['B2', 'F#3', 'B3', 'D4'], 8.0, 0.32),
        (80.0, ['D3', 'A3', 'D4'], 8.0, 0.30),
        (88.0, ['B2', 'F#3', 'B3', 'D4'], 8.0, 0.42),  # 末段 A 垫
        (96.0, ['D3', 'A3', 'D4'], 8.0, 0.26),
    ], gain=0.44)

    add_bells(L, R, [
        (1.2, 'D3', 0.16, -0.20), (13.0, 'A3', 0.12, 0.24),
        (25.0, 'D4', 0.14, -0.18), (37.0, 'A3', 0.12, 0.20),
        (49.0, 'D3', 0.14, -0.16), (61.0, 'A3', 0.12, 0.18),
        (73.0, 'D4', 0.13, -0.14),
    ], dur=11.0)

    # 灯火：弱起双音（D4+A4 / F#4+A4），像远处一盏灯闪一下
    for i, when in enumerate([4.0, 12.0, 20.0, 28.0, 36.0, 44.0, 52.0, 60.0, 68.0, 76.0, 84.0, 92.0]):
        pair = ['D4', 'A4'] if i % 2 == 0 else ['F#4', 'A4']
        stereo_add(L, R, pluck(NOTE[pair[0]], 2.0, 0.42, bright=0.6), when, 0.085, pan=-0.24)
        stereo_add(L, R, pluck(NOTE[pair[1]], 1.8, 0.32, bright=0.55), when + 0.5, 0.068, pan=0.24)

    # 低音区古琴：幽深，留白大
    add_guqin(L, R, 'g', 8.0, [
        (0.0, 'D3', 2.5, 0.80), (2.5, 'A3', 2.0, 0.72), (4.5, 'F#3', 2.0, 0.70), (6.5, 'E3', 2.5, 0.68),
        (9.0, 'D3', 2.5, 0.76), (11.5, 'A3', 2.0, 0.66), (13.5, 'E3', 1.0, 0.62), (14.5, 'D3', 1.5, 0.64),
    ], gain=0.24, tail=2.2)
    add_guqin(L, R, 'g', 32.0, [
        (0.0, 'D4', 2.0, 0.76), (2.0, 'A4', 1.5, 0.68), (3.5, 'F#4', 1.5, 0.66), (5.0, 'E4', 2.0, 0.64),
        (7.0, 'D4', 2.5, 0.72), (9.5, 'A3', 1.5, 0.58), (11.0, 'E4', 1.5, 0.62), (12.5, 'F#4', 1.5, 0.64),
        (14.0, 'D4', 2.0, 0.62),
    ], gain=0.22, tail=2.2)
    add_guqin(L, R, 'g', 56.0, [
        (0.0, 'A3', 2.0, 0.70), (2.0, 'D4', 2.0, 0.72), (4.0, 'F#4', 1.5, 0.68), (5.5, 'E4', 2.0, 0.64),
        (7.5, 'D4', 2.5, 0.70), (10.0, 'A3', 2.0, 0.58), (12.0, 'E4', 1.5, 0.60), (13.5, 'D3', 2.5, 0.60),
    ], gain=0.21, tail=2.2)
    add_guqin(L, R, 'g', 80.0, [
        (0.0, 'D4', 2.0, 0.68), (2.0, 'A4', 1.5, 0.62), (3.5, 'F#4', 1.5, 0.60), (5.0, 'E4', 2.0, 0.58),
        (7.0, 'D4', 3.0, 0.64),
    ], gain=0.20, tail=2.2)

    add_xiao(L, R, 'x', 0.0, [
        (2.0, 'A3', 4.0, 0.34), (8.0, 'D4', 4.0, 0.32), (14.0, 'F#4', 3.0, 0.30),
    ], gain=0.22, pan=-0.12, stretch=0.35)
    add_xiao(L, R, 'x', 48.0, [
        (0.0, 'D4', 4.0, 0.36), (4.0, 'A4', 3.0, 0.34), (8.0, 'F#4', 3.5, 0.32),
        (12.0, 'E4', 3.0, 0.30), (16.0, 'D4', 4.0, 0.32),
    ], gain=0.22, pan=0.12, stretch=0.35)
    add_xiao(L, R, 'x', 80.0, [
        (0.0, 'A4', 3.5, 0.32), (4.0, 'F#4', 3.0, 0.30), (8.0, 'D4', 4.0, 0.30),
    ], gain=0.20, pan=-0.06, stretch=0.35)

    add_bass(L, R, 25, start_bar=1, step=2, gain=0.12)


# ══════════════════════════════════════════════════════════════════
#  4. 渡劫 / 结局 · 112 s（28 小节）——紧张 → 开阔 → 收束
# ══════════════════════════════════════════════════════════════════
def arrange_tribulation(L, R, t, dur):
    n = len(L)
    add_drone_and_wind(L, R, t, dur, drone_gain=0.058, wind_gain=0.024, wind_seed=411,
                       drone_lfo=(2, 5), noise_band=(45, 260))

    # 雷云低频涌动：两段低通噪声包络（环形，无高频刺）
    rumble_l = circular_noise_band(n, 32, 170, 421)
    rumble_r = circular_noise_band(n, 32, 170, 422)
    swell = np.zeros(n)
    for center, width, amp in [(20.0, 7.0, 0.5), (40.0, 6.0, 0.85), (58.0, 5.0, 1.0), (76.0, 6.0, 0.4)]:
        dist = np.minimum(np.abs(t - center), dur - np.abs(t - center))
        swell += amp * np.exp(-0.5 * (dist / width) ** 2)
    L += rumble_l * swell * 0.050
    R += rumble_r * swell * 0.050

    # 和声垫：前段偏暗（D/Bm 低），中后段开阔（D 大五声）
    add_pads(L, R, [
        (0.0, ['D3', 'A3', 'D4'], 8.0, 0.40),
        (8.0, ['B2', 'F#3', 'B3', 'D4'], 8.0, 0.42),
        (16.0, ['D3', 'A3', 'D4'], 8.0, 0.42),
        (24.0, ['B2', 'F#3', 'B3', 'D4'], 8.0, 0.44),
        (32.0, ['D3', 'A3', 'D4', 'F#4'], 8.0, 0.46),
        (40.0, ['B2', 'F#3', 'B3', 'D4'], 8.0, 0.46),
        (48.0, ['D3', 'A3', 'D4', 'F#4'], 8.0, 0.50),
        (56.0, ['D3', 'A3', 'D4', 'F#4'], 8.0, 0.54),
        (64.0, ['D3', 'A3', 'D4', 'F#4', 'A4'], 10.0, 0.56),
        (74.0, ['D3', 'A3', 'D4', 'F#4', 'B4'], 10.0, 0.52),
        (84.0, ['D3', 'A3', 'D4', 'F#4'], 10.0, 0.46),
        (94.0, ['D3', 'A3', 'D4'], 10.0, 0.38),
        (104.0, ['D3', 'A3', 'D4'], 8.0, 0.40),
    ], gain=0.48)

    add_bells(L, R, [
        (0.8, 'D4', 0.18, -0.18), (12.0, 'A3', 0.16, 0.20),
        (24.0, 'D4', 0.20, -0.20), (36.0, 'A3', 0.18, 0.18),
        (48.0, 'D4', 0.22, -0.16), (58.0, 'A3', 0.20, 0.16),
        (68.0, 'D5', 0.20, -0.12), (78.0, 'A4', 0.16, 0.14),
        (88.0, 'D4', 0.18, -0.12), (100.0, 'A3', 0.14, 0.10),
        (108.0, 'D4', 0.12, -0.08),
    ], dur=9.0, shift=0.25)

    # 紧张段（0–60 s）：低音古琴脉冲 ostinato，逐步加密/加强
    pulse = ['D2', 'A2', 'D2', 'A2', 'D2', 'A2', 'E3', 'A2']
    for bar in range(15):
        base = bar * 4.0 + 0.25
        if bar < 4:
            hits = [(0.0, 'D2'), (2.0, 'A2')]
            g, b = 0.16, 0.6
        elif bar < 8:
            hits = [(0.0, 'D2'), (1.0, 'A2'), (2.0, 'D2'), (3.0, 'A2')]
            g, b = 0.18, 0.64
        elif bar < 12:
            hits = [(0.0, 'D2'), (0.5, 'A2'), (1.0, 'D2'), (1.5, 'E3'),
                    (2.0, 'D2'), (2.5, 'A2'), (3.0, 'D2'), (3.5, 'A2')]
            g, b = 0.20, 0.68
        else:
            hits = [(0.0, 'D2'), (0.5, 'A2'), (1.0, 'D3'), (1.5, 'E3'),
                    (2.0, 'D2'), (2.5, 'A2'), (3.0, 'D3'), (3.5, 'F#3')]
            g, b = 0.21, 0.72
        for j, (off, name) in enumerate(hits):
            stereo_add(L, R, pluck(NOTE[name], 1.8, 0.56 + 0.002 * bar, bright=b),
                       base + off, g, pan=0.10 if j % 2 else -0.10)

    # 紧张 → 顶点（0–64 s）：古琴/箫短句上行
    add_guqin(L, R, 'g', 16.0, [
        (0.0, 'D4', 1.0, 0.78), (1.0, 'E4', 1.0, 0.72), (2.0, 'F#4', 1.0, 0.76), (3.0, 'A4', 1.0, 0.80),
        (4.0, 'B4', 1.5, 0.82), (5.5, 'A4', 0.5, 0.76), (6.0, 'F#4', 1.0, 0.74), (7.0, 'E4', 1.0, 0.70),
        (8.0, 'D4', 1.0, 0.74), (9.0, 'E4', 1.0, 0.70), (10.0, 'F#4', 1.0, 0.74), (11.0, 'A4', 1.0, 0.78),
        (12.0, 'B4', 1.0, 0.80), (13.0, 'D5', 1.5, 0.84), (14.5, 'B4', 1.5, 0.76),
    ], gain=0.22, shift=0.25)
    add_guqin(L, R, 'g', 32.0, [
        (0.0, 'D4', 0.75, 0.80), (0.75, 'E4', 0.75, 0.76), (1.5, 'F#4', 0.75, 0.78), (2.25, 'A4', 0.75, 0.82),
        (3.0, 'B4', 1.0, 0.84), (4.0, 'A4', 0.75, 0.78), (4.75, 'F#4', 0.75, 0.76), (5.5, 'E4', 0.75, 0.72),
        (6.25, 'F#4', 0.75, 0.74), (7.0, 'A4', 1.0, 0.80), (8.0, 'B4', 0.75, 0.82), (8.75, 'D5', 0.75, 0.86),
        (9.5, 'B4', 0.75, 0.80), (10.25, 'A4', 0.75, 0.78), (11.0, 'F#4', 1.0, 0.76),
        (12.0, 'E4', 0.75, 0.74), (12.75, 'F#4', 0.75, 0.78), (13.5, 'A4', 0.75, 0.82),
        (14.25, 'B4', 0.75, 0.84), (15.0, 'D5', 1.0, 0.86),
    ], gain=0.23, shift=0.25)
    add_guqin(L, R, 'g', 48.0, [
        (0.0, 'D5', 1.5, 0.88), (1.5, 'B4', 0.75, 0.80), (2.25, 'A4', 0.75, 0.78), (3.0, 'F#4', 0.75, 0.76),
        (3.75, 'A4', 0.75, 0.80), (4.5, 'B4', 0.75, 0.84), (5.25, 'D5', 0.75, 0.88), (6.0, 'E5', 1.0, 0.90),
        (7.0, 'D5', 0.75, 0.84), (7.75, 'B4', 0.75, 0.80), (8.5, 'A4', 1.0, 0.78),
        (9.5, 'F#4', 0.75, 0.76), (10.25, 'A4', 0.75, 0.80), (11.0, 'B4', 0.75, 0.84),
        (11.75, 'D5', 0.75, 0.88), (12.5, 'E5', 1.0, 0.90), (13.5, 'D5', 0.75, 0.84),
        (14.25, 'B4', 0.75, 0.80), (15.0, 'A4', 1.0, 0.78),
    ], gain=0.24, shift=0.25)

    # 顶点：箫长音冲高（48–68 s），随后开阔段（64–96 s）放晴
    add_xiao(L, R, 'x', 48.0, [
        (0.0, 'D4', 2.0, 0.80), (2.0, 'F#4', 2.0, 0.84), (4.0, 'A4', 2.0, 0.88),
        (6.0, 'B4', 2.0, 0.90), (8.0, 'D5', 3.0, 0.92), (11.0, 'E5', 2.0, 0.92),
        (13.0, 'D5', 3.0, 0.90),
    ], gain=0.28, pan=-0.08, stretch=0.35, shift=0.25)
    add_xiao(L, R, 'x', 64.0, [
        (0.0, 'D5', 2.5, 0.86), (2.5, 'B4', 2.0, 0.78), (4.5, 'A4', 2.5, 0.78),
        (7.0, 'F#4', 2.0, 0.74), (9.0, 'A4', 2.5, 0.78), (11.5, 'B4', 2.0, 0.80),
        (13.5, 'D5', 2.5, 0.84),
    ], gain=0.27, pan=0.12, stretch=0.30, shift=0.25)
    add_xiao(L, R, 'x', 76.0, [
        (0.0, 'E5', 2.5, 0.82), (2.5, 'D5', 2.0, 0.78), (4.5, 'B4', 2.5, 0.76),
        (7.0, 'A4', 2.5, 0.74), (9.5, 'F#4', 2.0, 0.70), (11.5, 'E4', 2.0, 0.66),
        (13.5, 'D4', 2.5, 0.64),
    ], gain=0.25, pan=-0.08, stretch=0.30, shift=0.25)

    # 开阔段：古琴宽分解和弦（64–96 s），稀疏如云开
    open_arp = [
        (64.0, 'D3'), (64.75, 'A3'), (65.5, 'D4'), (66.25, 'F#4'), (67.0, 'A4'), (68.0, 'F#4'),
        (70.0, 'B3'), (70.75, 'D4'), (71.5, 'F#4'), (72.25, 'A4'), (73.0, 'B4'), (74.0, 'A4'),
        (76.0, 'E4'), (76.75, 'A4'), (77.5, 'B4'), (78.25, 'D5'), (79.0, 'E5'), (80.0, 'D5'),
        (82.0, 'B4'), (82.75, 'A4'), (83.5, 'F#4'), (84.25, 'E4'), (85.0, 'D4'), (86.0, 'A3'),
        (88.0, 'D4'), (88.75, 'A4'), (89.5, 'F#4'), (90.25, 'E4'), (91.0, 'D4'),
    ]
    for i, (when, name) in enumerate(open_arp):
        stereo_add(L, R, pluck(NOTE[name], 2.6, 0.46, bright=0.72), when + 0.25, 0.14,
                   pan=0.26 if i % 2 else -0.26)

    # 收束段（96–112 s）：主题动机回归，渐疏
    add_guqin(L, R, 'g', 96.0, [
        (0.0, 'D4', 1.5, 0.78), (1.5, 'A4', 1.0, 0.72), (2.5, 'F#4', 1.0, 0.70), (3.5, 'E4', 1.5, 0.68),
        (5.0, 'D4', 2.0, 0.74), (7.0, 'A3', 1.5, 0.60), (8.5, 'E4', 1.5, 0.64), (10.0, 'D4', 2.5, 0.66),
        (12.5, 'A3', 1.5, 0.56), (14.0, 'D4', 2.0, 0.58),
    ], gain=0.21, tail=2.2, shift=0.25)

    # 低音：前段密、后段疏
    for bar in range(28):
        if bar < 16:
            step = 1
        elif bar < 24:
            step = 2
        else:
            step = 4
        if bar % step == 0:
            root = 'D2' if bar % (2 * step) == 0 else 'A2'
            gain = 0.15 if bar < 16 else 0.10
            stereo_add(L, R, pluck(NOTE[root], 3.0, 0.54, bright=0.55), bar * 4.0 + 0.25, gain, pan=0.02)


ARRANGERS = {
    'gate': arrange_gate,
    'main': arrange_main,
    'backhill': arrange_backhill,
    'tribulation': arrange_tribulation,
}


def find_loop_offset(out_abs, guard_s, dur_s, search_s=0.5):
    """在解码后的 Ogg 中微调循环起点（±search_s 内），使码流内部循环接缝最平滑。

    编码前已在首尾各加 guard_s 秒环形上下文，因此 loopStart 可在 [guard, guard+search]
    内移动而仍保持精确周期 dur_s；返回 (offset_samples, loop_start_s, loop_end_s)。
    """
    raw = subprocess.run(
        ['ffmpeg', '-v', 'error', '-i', out_abs, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
        check=True, capture_output=True,
    ).stdout
    x = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)
    g = int(round(guard_s * SR))
    D = int(round(dur_s * SR))
    max_k = min(int(round(search_s * SR)), g, len(x) - g - D)
    w = int(0.005 * SR)

    def score(idx):
        seg = np.concatenate([x[idx - w:idx], x[idx + D:idx + D + w]], axis=0)
        d2 = np.max(np.abs(np.diff(seg, n=2, axis=0)))
        step = np.max(np.abs(x[idx] - x[idx + D - 1]))
        return float(d2 + step)

    step = 50
    best = (float('inf'), 0)
    for k in range(-max_k, max_k + 1, step):
        sc = score(g + k)
        if sc < best[0]:
            best = (sc, k)
    bk = best[1]
    lo = max(-max_k, bk - step)
    hi = min(max_k, bk + step)
    for k in range(lo, hi + 1):
        sc = score(g + k)
        if sc < best[0]:
            best = (sc, k)
    k = best[1]
    return k, guard_s + k / float(SR), guard_s + k / float(SR) + dur_s


def render_track(spec, wav_dir=None):
    bars = spec['bars']
    dur = bars * 4 * BEAT
    n = int(round(SR * dur))
    synth.seed(spec['seed'])
    L = np.zeros(n)
    R = np.zeros(n)
    t = np.arange(n) / SR
    ARRANGERS[spec['id']](L, R, t, dur)

    sec, decay, ir_seed, cutoff, dry_gain, wet_gain = spec['reverb']
    irL = make_reverb_ir(sec, decay, ir_seed, cutoff)
    irR = make_reverb_ir(sec, decay, ir_seed + 1, cutoff - 300.0)
    wetL = circular_convolve(L, irL)
    wetR = circular_convolve(R, irR)
    Lmix = L * dry_gain + wetL * wet_gain
    Rmix = R * dry_gain + wetR * wet_gain
    Lmix, Rmix = synth.master_to_target(Lmix, Rmix, TARGET_LUFS, MAX_TRUE_PEAK_DB)

    out_abs = os.path.join(OUT_DIR, spec['file'])
    wav_save = os.path.join(wav_dir, spec['id'] + '.wav') if wav_dir else None
    guard_s = spec.get('guard_s', 0.0)
    lufs1, tp1 = encode_track(
        Lmix, Rmix, out_abs,
        {
            'title': spec['title'], 'artist': '灵墟项目组', 'comment': spec['comment'],
        },
        wav_save=wav_save, target_lufs=TARGET_LUFS, max_true_peak_db=MAX_TRUE_PEAK_DB,
        guard_s=guard_s, q=spec.get('q', 6),
    )
    size = os.path.getsize(out_abs)
    offset, loop_start_s, loop_end_s = find_loop_offset(out_abs, guard_s, dur)
    print(f"{spec['id']:12s} {dur:7.3f}s {n} samples  {size:8d} B ({size/1024:7.1f} KB)  "
          f"lufs={lufs1:.1f} true_peak={tp1:.1f} dBFS  loop=[{loop_start_s:.6f}, {loop_end_s:.6f})  "
          f"dur_ok={90 <= dur <= 120}")
    return {
        'id': spec['id'], 'file': spec['file'], 'dur': dur, 'bytes': size, 'lufs': lufs1, 'tp': tp1,
        'guard_s': guard_s, 'loop_offset_samples': offset,
        'loop_start_s': round(loop_start_s, 6), 'loop_end_s': round(loop_end_s, 6),
        'loop_duration_s': round(dur, 6),
    }


def main():
    only = set()
    if '--only' in sys.argv:
        only = set(sys.argv[sys.argv.index('--only') + 1].split(','))
    wav_dir = None
    if '--wav-dir' in sys.argv:
        wav_dir = sys.argv[sys.argv.index('--wav-dir') + 1]
        os.makedirs(wav_dir, exist_ok=True)
    os.makedirs(OUT_DIR, exist_ok=True)
    lp_path = os.path.join(ROOT, 'docs', 'review', 'w7', 'C2', 'loop-points.json')
    os.makedirs(os.path.dirname(lp_path), exist_ok=True)
    existing = {}
    if os.path.exists(lp_path):
        try:
            for item in json.load(open(lp_path, encoding='utf-8')).get('tracks', []):
                existing[item['id']] = item
        except Exception:
            existing = {}
    for spec in TRACKS:
        if only and spec['id'] not in only:
            continue
        rec = render_track(spec, wav_dir)
        existing[spec['id']] = rec
    ordered = [existing[t['id']] for t in TRACKS if t['id'] in existing]
    with open(lp_path, 'w', encoding='utf-8') as f:
        json.dump({'generated_by': 'scripts/make-bgm-w7c2.py', 'tracks': ordered}, f, ensure_ascii=False, indent=2)
    print(f'output dir: {OUT_DIR}')
    print(f'loop points: {lp_path}')


if __name__ == '__main__':
    main()
