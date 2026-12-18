# -*- coding: utf-8 -*-
"""W7-C1 · 《灵墟》主题曲《入墟》生成器（原创 / 程序化合成 / 无外部采样）。

规格（见 docs/handoff/DISPATCH_W7_BRILLIANT.md W7-C1）：
  - 72.000 s 整文件无缝循环（60 BPM × 18 小节 × 4 拍），D 宫五声（D E F# A B）
  - 结构：2 小节引子 → A 主题 → A' 变奏 → B 展开 → A'' 回落（主题动机 + 回落）
  - 音色：古琴式拨弦（加法合成）、箫（气声正弦）、远钟（非谐分音）、低音气垫、远混响
  - 所有音尾/混响/长音垫均按 72 s 环形写入（wrap-around），循环点首尾同相连续
  - 输出 public/assets/voice/bgm/theme-title-01.ogg，44.1 kHz / 立体声 / Vorbis q5，≤1.2 MB

复跑：
  python3 scripts/make-theme-w7c1.py
（依赖：Python 3 + numpy；编码用系统 ffmpeg/libvorbis。两者均不随游戏运行时分发。）
合成器/响度/编码共用 scripts/lingxu_synth.py（与 W7-C2 四首场景 BGM 同一套流程）。
"""
import os
import sys

import numpy as np

import lingxu_synth as synth
from lingxu_synth import (
    BEAT, NOTE, SR, add_wrap, bell, circular_convolve, circular_noise_band,
    encode_track, make_reverb_ir, note_events, pad_chord, pluck, stereo_add, xiao,
)

BARS = 18
DUR = BARS * 4 * BEAT          # 72.0 s
L = int(round(SR * DUR))       # 3,175,200 samples
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'assets', 'voice', 'bgm', 'theme-title-01.ogg')
TARGET_LUFS = -18.0
MAX_TRUE_PEAK_DB = -1.0

synth.seed(20261218)
rng = synth.rng


# 主题 A（4 小节 = 16 拍，8–24 s）
MOTIF_A = [
    (0.0, 'D4', 1.5, 0.92), (1.5, 'A4', 0.75, 0.84), (2.25, 'F#4', 0.75, 0.82), (3.0, 'E4', 1.0, 0.80),
    (4.0, 'D4', 1.25, 0.90), (5.25, 'A3', 0.75, 0.72), (6.0, 'E4', 1.0, 0.80), (7.0, 'F#4', 1.0, 0.82),
    (8.0, 'A4', 1.0, 0.88), (9.0, 'B4', 0.75, 0.82), (9.75, 'A4', 0.75, 0.80), (10.5, 'F#4', 0.75, 0.78), (11.25, 'E4', 0.75, 0.76),
    (12.0, 'F#4', 1.0, 0.84), (13.0, 'E4', 0.75, 0.78), (13.75, 'D4', 2.25, 0.86),
]
# A' 变奏（24–40 s）
VAR_A = [
    (0.0, 'D4', 0.75, 0.84), (0.75, 'E4', 0.75, 0.78), (1.5, 'F#4', 0.75, 0.82), (2.25, 'A4', 1.25, 0.88), (3.5, 'F#4', 0.5, 0.74),
    (4.0, 'E4', 0.75, 0.80), (4.75, 'D4', 0.75, 0.78), (5.5, 'E4', 0.75, 0.78), (6.25, 'F#4', 1.25, 0.84),
    (8.0, 'B4', 0.75, 0.86), (8.75, 'A4', 0.75, 0.82), (9.5, 'F#4', 0.75, 0.80), (10.25, 'E4', 0.75, 0.76), (11.0, 'D4', 1.0, 0.80),
    (12.0, 'E4', 0.75, 0.78), (12.75, 'F#4', 0.75, 0.82), (13.5, 'A4', 1.0, 0.86), (14.5, 'A3', 1.25, 0.68),
]
# B 展开（40–56 s）：箫在高音区唱主题变体，古琴分解和弦托底
XIAO_B = [
    (0.0, 'D5', 2.0, 0.86), (2.0, 'B4', 1.0, 0.78), (3.0, 'A4', 1.0, 0.78),
    (4.0, 'F#4', 1.5, 0.76), (5.5, 'A4', 0.5, 0.72), (6.0, 'B4', 1.0, 0.80), (7.0, 'D5', 1.0, 0.84),
    (8.0, 'E5', 1.5, 0.84), (9.5, 'D5', 0.5, 0.78), (10.0, 'B4', 1.0, 0.78), (11.0, 'A4', 1.0, 0.76),
    (12.0, 'B4', 1.0, 0.78), (13.0, 'A4', 1.0, 0.76), (14.0, 'F#4', 1.0, 0.72), (15.0, 'E4', 1.0, 0.68),
]
# A'' 回落（56–72 s）：古琴主题再现、渐疏，箫轻声应和
RETURN_A = [
    (0.0, 'D4', 1.0, 0.80), (1.0, 'A4', 1.0, 0.76), (2.0, 'F#4', 1.0, 0.74), (3.0, 'E4', 1.0, 0.70),
    (4.0, 'D4', 2.0, 0.78), (6.0, 'A3', 1.0, 0.62), (7.0, 'E4', 1.0, 0.68),
    (8.0, 'F#4', 1.0, 0.72), (9.0, 'A4', 1.0, 0.72), (10.0, 'B4', 1.0, 0.70), (11.0, 'A4', 1.0, 0.66),
    (12.0, 'F#4', 1.0, 0.66), (13.0, 'E4', 1.0, 0.62), (14.0, 'D4', 3.6, 0.68),
]
XIAO_RETURN = [
    (0.0, 'A4', 3.0, 0.40), (4.0, 'F#4', 3.0, 0.36), (8.0, 'A4', 2.5, 0.38), (11.0, 'F#4', 2.5, 0.34), (14.0, 'D4', 3.0, 0.36),
]
XIAO_INTRO = [
    (2.5, 'A4', 3.0, 0.30), (6.0, 'F#4', 2.5, 0.28), (9.5, 'D4', 3.5, 0.30),
]

# 和声垫（按 2/4 小节布置；D 宫五声内的 D / Bm / Asus）
PADS = [
    (0.0, ['D3', 'A3', 'D4'], 8.0, 0.40),
    (8.0, ['D3', 'A3', 'D4', 'F#4'], 8.0, 0.34),
    (16.0, ['D3', 'A3', 'D4', 'F#4'], 8.0, 0.34),
    (24.0, ['B2', 'F#3', 'B3', 'D4'], 8.0, 0.36),
    (32.0, ['D3', 'A3', 'D4', 'F#4'], 8.0, 0.34),
    (40.0, ['D3', 'A3', 'D4', 'F#4'], 8.0, 0.38),
    (48.0, ['B2', 'F#3', 'B3', 'D4'], 8.0, 0.38),
    (56.0, ['D3', 'A3', 'D4', 'F#4'], 8.0, 0.34),
    (64.0, ['D3', 'A3', 'D4'], 8.0, 0.30),
]

Ldry, Rdry = np.zeros(L), np.zeros(L)

# ── 1. 低音 drone + 山风（整周期，循环连续）──
t = np.arange(L) / SR
drone = (
    0.50 * np.sin(2 * np.pi * NOTE['D2'] * t)
    + 0.16 * np.sin(2 * np.pi * NOTE['D2'] * 2 * t + 0.4)
    + 0.26 * np.sin(2 * np.pi * NOTE['A2'] * t + 1.1)
    + 0.10 * np.sin(2 * np.pi * NOTE['D3'] * t + 2.0)
)
lfo = 0.78 + 0.22 * np.sin(2 * np.pi * 3 * t / DUR + 0.3) * np.sin(2 * np.pi * 5 * t / DUR + 1.2)
Ldry += drone * lfo * 0.047
Rdry += drone * lfo * 0.047
wind_l = circular_noise_band(L, 70, 420, 101)
wind_r = circular_noise_band(L, 70, 420, 202)
wg = 0.55 + 0.45 * np.sin(2 * np.pi * 4 * t / DUR + 0.8) * np.sin(2 * np.pi * 7 * t / DUR + 0.1)
Ldry += wind_l * wg * 0.022
Rdry += wind_r * wg * 0.022

# ── 2. 和声垫 ──
for when, notes, dur, vel in PADS:
    sig = pad_chord([NOTE[x] for x in notes], dur, vel)
    stereo_add(Ldry, Rdry, sig, when, 0.46, pan=0.0)

# ── 3. 远钟 ──
bells = [
    (0.60, 'D4', 0.20, -0.15), (16.0, 'A3', 0.16, 0.22), (32.0, 'D4', 0.18, -0.22),
    (48.0, 'A3', 0.15, 0.18), (56.0, 'D4', 0.17, -0.12),
]
for when, name, vel, pan in bells:
    stereo_add(Ldry, Rdry, bell(NOTE[name], 9.5, vel), when, 1.0, pan=pan)
# 极远的钟声回响（第二遍，低音量错开 0.7s，作空间感）
for when, name, vel, pan in [(1.30, 'D4', 0.07, 0.35), (48.7, 'A3', 0.06, -0.32)]:
    stereo_add(Ldry, Rdry, bell(NOTE[name], 8.0, vel), when, 1.0, pan=pan)

# ── 4. 古琴拨弦：主题/变奏/展开分解/回落 ──
for i, (when, name, dur, vel) in enumerate(note_events(8.0, MOTIF_A) + note_events(24.0, VAR_A) + note_events(56.0, RETURN_A)):
    sig = pluck(NOTE[name], max(2.2, dur + 1.8), vel, bright=0.9 + 0.1 * rng.random())
    pan = (-0.18 if i % 2 == 0 else 0.18) + rng.uniform(-0.05, 0.05)
    stereo_add(Ldry, Rdry, sig, when, 0.26, pan=pan)

# 低音拨弦：每小节第 1/3 拍（D/A 交替），轻
for bar in range(BARS):
    if bar < 1:
        continue
    root = 'D2' if bar % 2 == 0 else 'A2'
    fifth = 'A2' if root == 'D2' else 'D3'
    stereo_add(Ldry, Rdry, pluck(NOTE[root], 3.0, 0.55, bright=0.55), bar * 4.0, 0.14, pan=0.02)
    stereo_add(Ldry, Rdry, pluck(NOTE[fifth], 2.6, 0.40, bright=0.5), bar * 4.0 + 2.0, 0.11, pan=-0.04)

# 展开段 B 的分解和弦（古琴轻托底）
ARP_B = [
    (40.0, 'D3'), (41.0, 'A3'), (42.0, 'D4'), (43.0, 'F#4'),
    (44.0, 'D3'), (45.0, 'A3'), (46.0, 'F#4'), (47.0, 'A4'),
    (48.0, 'B2'), (49.0, 'F#3'), (50.0, 'B3'), (51.0, 'D4'),
    (52.0, 'B2'), (53.0, 'F#3'), (54.0, 'D4'), (55.0, 'F#4'),
]
for i, (when, name) in enumerate(ARP_B):
    stereo_add(Ldry, Rdry, pluck(NOTE[name], 2.2, 0.44, bright=0.75), when, 0.13, pan=0.24 if i % 2 else -0.24)

# 主题 A 的轻微高八度泛音回声（让主题更亮一点）
for when, name, dur, vel in note_events(8.0, MOTIF_A):
    if vel >= 0.82 and dur >= 1.0 and name in ('D4', 'A4', 'F#4'):
        up = {'D4': 'D5', 'A4': 'A5', 'F#4': 'F#5'}[name]
        stereo_add(Ldry, Rdry, pluck(NOTE[up], 1.8, vel * 0.55, bright=0.6), when + 1.5 * BEAT, 0.055, pan=0.28)

# ── 5. 箫 ──
for when, name, dur, vel in note_events(0.0, XIAO_INTRO) + note_events(8.0, MOTIF_A[:0]):
    stereo_add(Ldry, Rdry, xiao(NOTE[name], dur * BEAT + 0.3, vel), when, 0.24, pan=-0.10)
for when, name, dur, vel in note_events(40.0, XIAO_B):
    stereo_add(Ldry, Rdry, xiao(NOTE[name], dur * BEAT + 0.28, vel), when, 0.30, pan=0.14)
for when, name, dur, vel in note_events(56.0, XIAO_RETURN):
    stereo_add(Ldry, Rdry, xiao(NOTE[name], dur * BEAT + 0.35, vel), when, 0.22, pan=-0.08)
# A' 的箫对位长音（很轻，避免抢古琴）
for when, name, dur, vel in [(24.0, 'D4', 6.0, 0.28), (30.0, 'F#4', 5.0, 0.24), (34.0, 'A4', 5.5, 0.26)]:
    stereo_add(Ldry, Rdry, xiao(NOTE[name], dur, vel), when, 0.17, pan=0.18)

# ── 6. 环形混响（IR 与干线均 72s 环形卷积，尾音自动绕回开头）──
irL = make_reverb_ir(2.6, 0.62, 301, 4800.0)
irR = make_reverb_ir(2.6, 0.62, 302, 4500.0)
wetL = circular_convolve(Ldry, irL)
wetR = circular_convolve(Rdry, irR)
Lmix = Ldry * 0.80 + wetL * 0.36
Rmix = Rdry * 0.80 + wetR * 0.36

# ── 7. 环形总线处理：30Hz 高通 + 峰值归一（−1.2 dBFS）+ 轻软限幅 ──
Lmix, Rmix = synth.master_to_target(Lmix, Rmix)

out_abs = os.path.abspath(OUT)
wav_out = None
if '--wav' in sys.argv:
    wav_out = sys.argv[sys.argv.index('--wav') + 1]
lufs1, tp1 = encode_track(
    Lmix, Rmix, out_abs,
    {
        'title': '灵墟 · 入墟',
        'artist': '灵墟项目组',
        'comment': 'W7-C1 original procedural theme, 72s seamless loop, D gong pentatonic',
    },
    wav_save=wav_out, target_lufs=TARGET_LUFS, max_true_peak_db=MAX_TRUE_PEAK_DB,
)

size = os.path.getsize(out_abs)
print(f'wrote {out_abs}')
print(f'duration={DUR:.3f}s samples={L} bytes={size} ({size/1024:.1f} KB) lufs={lufs1:.1f} true_peak={tp1:.1f} dBFS')
print(f'dur_ok={60 <= DUR <= 90} size_ok={size <= 1200000} peak_ok={tp1 <= -1.0}')
