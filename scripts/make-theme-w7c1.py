# -*- coding: utf-8 -*-
"""W7-C1 · 《灵墟》主题曲《入墟》生成器（原创 / 程序化合成 / 无外部采样）。

规格（见 docs/handoff/DISPATCH_W7_BRILLIANT.md W7-C1）：
  - 72.000 s 整文件无缝循环（60 BPM × 18 小节 × 4 拍），D 宫五声（D E F# A B）
  - 结构：2 小节引子 → A 主题 → A' 变奏 → B 展开 → A'' 回落（主题动机 + 回落）
  - 音色：古琴式拨弦（加法合成）、箫（气声正弦）、远钟（非谐分音）、低音气垫、远混响
  - 所有音尾/混响/长音垫均按 72 s 环形写入（wrap-around），循环点首尾同相连续
  - 输出 public/assets/voice/bgm/theme-title-01.ogg，44.1 kHz / 立体声 / Vorbis q5（~104 kbps），≤1.2 MB

复跑：
  python3 scripts/make-theme-w7c1.py
（依赖：Python 3 + numpy；编码用系统 ffmpeg/libmp3lame。两者均不随游戏运行时分发。）
"""
import os
import re
import shutil
import sys
import subprocess
import tempfile
import wave

import numpy as np

SR = 44100
BPM = 60.0
BEAT = 60.0 / BPM
BARS = 18
DUR = BARS * 4 * BEAT          # 72.0 s
L = int(round(SR * DUR))       # 3,175,200 samples
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'assets', 'voice', 'bgm', 'theme-title-01.ogg')
TARGET_LUFS = -18.0
MAX_TRUE_PEAK_DB = -1.0

# D 宫五声：D E F# A B
NOTE = {
    'D2': 73.4162, 'A2': 110.0000, 'B2': 123.4708,
    'D3': 146.8324, 'E3': 164.8138, 'F#3': 184.9972, 'A3': 220.0000, 'B3': 246.9417,
    'D4': 293.6648, 'E4': 329.6276, 'F#4': 369.9944, 'A4': 440.0000, 'B4': 493.8833,
    'D5': 587.3295, 'E5': 659.2551, 'F#5': 739.9888, 'A5': 880.0000,
}

rng = np.random.default_rng(20261218)


def add_wrap(buf, sig, start_sec, gain=1.0):
    """把 sig 环形叠加到 buf（模 L），保证循环点连续。"""
    n = len(sig)
    if n <= 0:
        return
    s = int(round(start_sec * SR)) % L
    sig = sig * gain
    first = min(n, L - s)
    buf[s:s + first] += sig[:first]
    pos = first
    while pos < n:                 # 极长音尾绕回开头
        take = min(n - pos, L)
        buf[:take] += sig[pos:pos + take]
        pos += take


def pan_gains(pan):
    """pan ∈ [-1, 1]；线性声像，保留中置能量。"""
    p = float(np.clip(pan, -1, 1))
    return (1.0 - 0.55 * max(0.0, p), 1.0 + 0.55 * min(0.0, p))


def stereo_add(Lb, Rb, sig, start_sec, gain=1.0, pan=0.0):
    gl, gr = pan_gains(pan)
    add_wrap(Lb, sig, start_sec, gain * gl)
    add_wrap(Rb, sig, start_sec, gain * gr)


def pluck(freq, dur, vel=1.0, bright=1.0):
    """古琴式拨弦：加法合成 + 极短拨片噪声，高次泛音更快衰减。"""
    n = int(SR * dur)
    t = np.arange(n) / SR
    out = np.zeros(n)
    base_tau = 2.55 * (220.0 / max(freq, 55.0)) ** 0.22
    for k in range(1, 13):
        fk = freq * k * (1.0 + 0.00038 * k * k)
        if fk > 9500:
            break
        amp = (1.0 / (k ** 1.16)) * (0.92 + 0.08 * rng.random())
        if k > 4:
            amp *= bright
        tau = base_tau / (1.0 + 0.42 * (k - 1))
        phase = rng.uniform(0, 2 * np.pi)
        out += amp * np.sin(2 * np.pi * fk * t + phase) * np.exp(-t / tau)
    # 拨片起音：4ms 起音 + 短噪声
    atk = 0.004
    env = np.clip(t / atk, 0, 1) * np.exp(-t / (base_tau * 1.05))
    out *= env
    click_n = min(n, int(SR * 0.018))
    if click_n > 0:
        click = rng.standard_normal(click_n) * np.exp(-np.arange(click_n) / (SR * 0.0035))
        out[:click_n] += click * 0.08 * bright
    # 轻共鸣低通（一去高频刺）
    out = np.fft.irfft(np.fft.rfft(out) / np.sqrt(1.0 + (np.fft.rfftfreq(n, 1 / SR) / 3900.0) ** 4), n)
    fade = min(n, int(SR * 0.05))
    out[-fade:] *= np.linspace(1, 0, fade)
    peak = np.max(np.abs(out)) + 1e-12
    return out / peak * vel


def xiao(freq, dur, vel=1.0, breath=0.16):
    """箫：基音+弱泛音+气声，延迟进入的轻颤音。"""
    n = int(SR * dur)
    t = np.arange(n) / SR
    vib_onset = 0.28
    vib_env = np.clip((t - vib_onset) / 0.45, 0, 1)
    vib = 1.0 + 0.0032 * vib_env * np.sin(2 * np.pi * 4.7 * t + rng.uniform(0, 2 * np.pi))
    scoop = 1.0 - 0.012 * np.exp(-t / 0.06)          # 起音轻滑入
    f = freq * vib * scoop
    phase = 2 * np.pi * np.cumsum(f) / SR
    tone = np.sin(phase) + 0.16 * np.sin(2 * phase + 0.4) + 0.065 * np.sin(3 * phase + 0.9)
    # 气声：带通噪声随包络走
    noise = rng.standard_normal(n)
    X = np.fft.rfft(noise)
    fr = np.fft.rfftfreq(n, 1 / SR)
    band = np.exp(-0.5 * ((np.log(np.maximum(fr, 1.0)) - np.log(max(900.0, freq * 3.2))) / 0.55) ** 2)
    air = np.fft.irfft(X * band, n)
    air = air / (np.max(np.abs(air)) + 1e-12)
    atk = np.clip(t / 0.12, 0, 1)
    rel = np.clip((dur - t) / 0.28, 0, 1)
    env = atk * rel * (0.85 + 0.15 * np.sin(2 * np.pi * 0.23 * t + 0.6) ** 2)
    out = (tone + air * breath) * env
    peak = np.max(np.abs(out)) + 1e-12
    return out / peak * vel


def bell(freq, dur, vel=1.0):
    """远钟：非谐分音，慢起音、长尾。"""
    n = int(SR * dur)
    t = np.arange(n) / SR
    ratios = [1.0, 2.0, 2.76, 3.74, 5.42, 6.8]
    amps = [1.0, 0.42, 0.26, 0.16, 0.09, 0.05]
    taus = [4.6, 3.9, 2.9, 2.1, 1.5, 1.0]
    out = np.zeros(n)
    for r, a, tau in zip(ratios, amps, taus):
        out += a * np.sin(2 * np.pi * freq * r * t + rng.uniform(0, 2 * np.pi)) * np.exp(-t / tau)
    out *= np.clip(t / 0.018, 0, 1)
    out = np.fft.irfft(np.fft.rfft(out) / np.sqrt(1.0 + (np.fft.rfftfreq(n, 1 / SR) / 2200.0) ** 4), n)
    fade = min(n, int(SR * 0.35))
    out[-fade:] *= np.linspace(1, 0, fade)
    peak = np.max(np.abs(out)) + 1e-12
    return out / peak * vel


def pad_chord(notes, dur, vel=1.0):
    """暖低音垫：正弦+弱 2/3 次泛音，慢起慢收。"""
    n = int(SR * dur)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for i, freq in enumerate(notes):
        ph = rng.uniform(0, 2 * np.pi)
        det = 1.0 + (i - len(notes) / 2) * 0.0007
        w = 2 * np.pi * freq * det * t + ph
        out += np.sin(w) + 0.22 * np.sin(2 * w + 0.3) + 0.07 * np.sin(3 * w + 0.8)
    atk = np.clip(t / 1.6, 0, 1)
    rel = np.clip((dur - t) / 2.0, 0, 1)
    env = np.sin(0.5 * np.pi * atk) ** 1.5 * np.sin(0.5 * np.pi * rel) ** 1.5
    out *= env / max(1, len(notes))
    return out * vel


def circular_noise_band(n, lo, hi, seed):
    r = np.random.default_rng(seed)
    x = r.standard_normal(n)
    X = np.fft.rfft(x)
    fr = np.fft.rfftfreq(n, 1 / SR)
    mask = np.exp(-0.5 * ((np.log(np.maximum(fr, 1.0)) - np.log(np.sqrt(lo * hi))) / (0.5 * np.log(hi / lo))) ** 2)
    y = np.fft.irfft(X * mask, n)
    return y / (np.max(np.abs(y)) + 1e-12)


def circular_convolve(x, ir):
    n = len(x)
    return np.fft.irfft(np.fft.rfft(x) * np.fft.rfft(ir, n), n)


def make_reverb_ir(seconds, decay, seed, cutoff):
    n = int(SR * seconds)
    r = np.random.default_rng(seed)
    t = np.arange(n) / SR
    ir = r.standard_normal(n) * np.exp(-t / decay)
    X = np.fft.rfft(ir)
    fr = np.fft.rfftfreq(n, 1 / SR)
    ir = np.fft.irfft(X / np.sqrt(1.0 + (fr / cutoff) ** 4), n)
    ir[:int(SR * 0.012)] *= 0.2           # 预延迟（弱）
    ir /= np.sqrt(np.sum(ir ** 2)) + 1e-12
    return ir


def note_events(section_start, events):
    return [(section_start + b * BEAT, n, d, v) for b, n, d, v in events]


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

# ── 7. 环形总线处理：30Hz 高通 + 峰值归一（−1.2 dBFS）──
for ch in (Lmix, Rmix):
    X = np.fft.rfft(ch)
    fr = np.fft.rfftfreq(L, 1 / SR)
    hp = fr / np.sqrt(fr ** 2 + 28.0 ** 2)
    ch[:] = np.fft.irfft(X * hp, L)
peak = max(np.max(np.abs(Lmix)), np.max(np.abs(Rmix))) + 1e-12
target_peak = 10 ** (-1.2 / 20)       # ≈ 0.87096
g = target_peak / peak
Lmix *= g
Rmix *= g

# 轻柔软限幅（只碰极小概率峰值，不改循环周期）
Lmix = np.tanh(Lmix * 1.02) / 1.02
Rmix = np.tanh(Rmix * 1.02) / 1.02
peak = max(np.max(np.abs(Lmix)), np.max(np.abs(Rmix)))
if peak > 0:
    Lmix *= target_peak / peak * 0.999
    Rmix *= target_peak / peak * 0.999

def write_wav(path, l, r):
    pcm = np.clip(np.stack([l, r], axis=1), -1.0, 1.0)
    pcm16 = (pcm * 32767.0).round().astype(np.int16)
    with wave.open(path, 'wb') as f:
        f.setnchannels(2)
        f.setsampwidth(2)
        f.setframerate(SR)
        f.writeframes(pcm16.tobytes())


def measure_ebur128(path):
    r = subprocess.run(
        ['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-filter_complex', 'ebur128=peak=true', '-f', 'null', '-'],
        capture_output=True, text=True, check=True,
    )
    txt = r.stderr
    m_i = re.findall(r'I:\s*(-?\d+(?:\.\d+)?)\s*LUFS', txt)
    m_p = re.findall(r'Peak:\s*(-?\d+(?:\.\d+)?)\s*dBFS', txt)
    return float(m_i[-1]), float(m_p[-1])


out_abs = os.path.abspath(OUT)
os.makedirs(os.path.dirname(out_abs), exist_ok=True)
with tempfile.TemporaryDirectory(prefix='lx-theme-') as td:
    wav_path = os.path.join(td, 'theme.wav')
    write_wav(wav_path, Lmix, Rmix)
    lufs0, tp0 = measure_ebur128(wav_path)
    gain_db = TARGET_LUFS - lufs0
    if tp0 + gain_db > MAX_TRUE_PEAK_DB:
        gain_db = MAX_TRUE_PEAK_DB - tp0
    g2 = 10 ** (gain_db / 20.0)
    Lmix *= g2
    Rmix *= g2
    write_wav(wav_path, Lmix, Rmix)
    lufs1, tp1 = measure_ebur128(wav_path)
    wav_out = None
    if '--wav' in sys.argv:
        wav_out = sys.argv[sys.argv.index('--wav') + 1]
        os.makedirs(os.path.dirname(os.path.abspath(wav_out)), exist_ok=True)
        shutil.copyfile(wav_path, wav_out)
    cmd = [
        'ffmpeg', '-y', '-loglevel', 'error', '-i', wav_path,
        '-fflags', '+bitexact',
        '-map_metadata', '-1',
        '-metadata', 'title=灵墟 · 入墟',
        '-metadata', 'artist=灵墟项目组',
        '-metadata', 'comment=W7-C1 original procedural theme, 72s seamless loop, D gong pentatonic',
        '-codec:a', 'libvorbis', '-q:a', '5', '-ar', '44100', '-ac', '2', '-flags:a', '+bitexact',
        out_abs,
    ]
    subprocess.run(cmd, check=True)

size = os.path.getsize(out_abs)
print(f'wrote {out_abs}')
print(f'duration={DUR:.3f}s samples={L} bytes={size} ({size/1024:.1f} KB) lufs={lufs1:.1f} true_peak={tp1:.1f} dBFS')
print(f'dur_ok={60 <= DUR <= 90} size_ok={size <= 1200000} peak_ok={tp1 <= -1.0}')
