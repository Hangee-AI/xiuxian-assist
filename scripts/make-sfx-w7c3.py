# -*- coding: utf-8 -*-
"""《灵墟》W7-C3 关键音效 24 条 · 程序化合成生成器。

原创 / 无外部采样：仅用代码生成的正弦、噪声、FFT 滤波、短混响与固定随机种子。
音色语汇与 W7-C1《入墟》/ W7-C2 四首场景 BGM 保持一致：
  - D 宫五声（D E F# A B）；
  - 木（wood block / 纸页 / 落笔）、石（stone thud / 碎裂）、铜（bronze bell / 剑鸣）质感；
  - 骨架只用正弦/三角，噪声一律先过滤波，不用方波/锯齿。

输出：public/assets/voice/sfx/sfx-*.ogg（24 条，单声道 44.1 kHz，Vorbis q4，≤60 KB/条）。
每条统一响度目标约 −16 LUFS（EBU R128 integrated），真峰 ≤ −1.0 dBFS，无削波。

复跑：
  python3 scripts/make-sfx-w7c3.py
  python3 scripts/measure-sfx-w7c3.py
"""
import json
import os
import re
import shutil
import subprocess
import tempfile
import wave

import numpy as np

SR = 44100
TARGET_LUFS = -16.0
MAX_TRUE_PEAK = -1.5
MAX_BYTES = 60 * 1024

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OUT_DIR = os.path.join(ROOT, 'public/assets/voice/sfx')
REPORT_DIR = os.path.join(ROOT, 'docs/review/w7/C3')

# D 宫五声：D E F# A B
NOTE = {
    'D2': 73.4162, 'A2': 110.0000, 'B2': 123.4708,
    'D3': 146.8324, 'E3': 164.8138, 'F#3': 184.9972, 'A3': 220.0000, 'B3': 246.9417,
    'D4': 293.6648, 'E4': 329.6276, 'F#4': 369.9944, 'A4': 440.0000, 'B4': 493.8833,
    'D5': 587.3295, 'E5': 659.2551, 'F#5': 739.9888, 'A5': 880.0000,
    'B5': 987.7666, 'D6': 1174.6591, 'E6': 1318.5102, 'F#6': 1479.9777, 'A6': 1760.0000,
}


def seed_rng(value):
    return np.random.default_rng(value)


def tvec(dur):
    n = int(round(SR * dur))
    return np.arange(n) / SR


def fade_edges(x, atk=0.002, rel=0.02):
    n = len(x)
    a = min(n, int(SR * atk))
    r = min(n, int(SR * rel))
    if a > 0:
        x[:a] *= np.linspace(0, 1, a)
    if r > 0:
        x[-r:] *= np.linspace(1, 0, r)
    return x


def fft_filter(x, lo=None, hi=None, slope=0.35):
    """静态频带滤波（对数高斯/高低通），用于噪声整形。"""
    n = len(x)
    X = np.fft.rfft(x)
    fr = np.fft.rfftfreq(n, 1 / SR)
    mask = np.ones_like(fr)
    if lo is not None and lo > 0:
        mask *= 1.0 / (1.0 + (lo / np.maximum(fr, 1.0)) ** 4)
    if hi is not None and hi > 0:
        mask *= 1.0 / (1.0 + (fr / hi) ** 4)
    return np.fft.irfft(X * mask, n)


def noise_band(dur, lo, hi, rng, atk=0.004, dec=None, curve=2.0):
    n = int(round(SR * dur))
    x = rng.standard_normal(n)
    x = fft_filter(x, lo, hi)
    x /= np.max(np.abs(x)) + 1e-12
    t = np.arange(n) / SR
    env = np.clip(t / max(1e-4, atk), 0, 1)
    if dec is None:
        env *= np.clip((dur - t) / max(1e-4, dur * 0.25), 0, 1)
    else:
        env *= np.exp(-t / dec)
    return x * env


def wood_block(freq, dur, rng, vel=1.0, tau=0.075, click=0.22):
    t = tvec(dur)
    out = np.zeros(len(t))
    for k, amp, tk in ((1.0, 1.0, 1.0), (2.32, 0.28, 0.55), (3.87, 0.12, 0.32)):
        out += amp * np.sin(2 * np.pi * freq * k * t + rng.uniform(0, 2 * np.pi)) * np.exp(-t / (tau * tk))
    out *= np.clip(t / 0.0015, 0, 1)
    c = noise_band(min(dur, 0.035), max(400, freq * 1.4), min(9000, freq * 5.0), rng, atk=0.0008, dec=0.006)
    out[:len(c)] += c * click
    return fade_edges(out / (np.max(np.abs(out)) + 1e-12) * vel, 0.001, 0.015)


def stone_thud(freq, dur, rng, vel=1.0, tau=0.16, noise_amt=0.5):
    t = tvec(dur)
    out = np.sin(2 * np.pi * freq * t) * np.exp(-t / tau)
    out += 0.32 * np.sin(2 * np.pi * freq * 1.51 * t + 0.4) * np.exp(-t / (tau * 0.55))
    out += 0.16 * np.sin(2 * np.pi * freq * 0.5 * t) * np.exp(-t / (tau * 0.8))
    out *= np.clip(t / 0.002, 0, 1)
    n = noise_band(min(dur, 0.22), 60, 520, rng, atk=0.0015, dec=tau * 0.55)
    out[:len(n)] += n * noise_amt
    return fade_edges(out / (np.max(np.abs(out)) + 1e-12) * vel, 0.001, 0.02)


def bronze_bell(freq, dur, rng, vel=1.0, tau=1.0, strike=0.16, bright=1.0):
    t = tvec(dur)
    ratios = [1.0, 2.0, 2.76, 3.74, 5.42, 6.8, 8.3]
    amps = [1.0, 0.44, 0.27, 0.17, 0.10, 0.06, 0.035]
    taus = [1.0, 0.82, 0.62, 0.46, 0.34, 0.24, 0.16]
    out = np.zeros(len(t))
    for r, a, tk in zip(ratios, amps, taus):
        f = freq * r
        if f > 15500:
            break
        out += a * (bright if r > 3 else 1.0) * np.sin(2 * np.pi * f * t + rng.uniform(0, 2 * np.pi)) * np.exp(-t / (tau * tk))
    out *= np.clip(t / 0.003, 0, 1)
    c = noise_band(min(dur, 0.05), max(1200, freq * 2.2), min(12000, freq * 7.5), rng, atk=0.001, dec=0.012)
    out[:len(c)] += c * strike
    out = fft_filter(out, None, 5200)
    return fade_edges(out / (np.max(np.abs(out)) + 1e-12) * vel, 0.0015, 0.04)


def pluck(freq, dur, rng, vel=1.0, bright=1.0, tau=0.5):
    t = tvec(dur)
    out = np.zeros(len(t))
    for k in range(1, 10):
        fk = freq * k * (1.0 + 0.00035 * k * k)
        if fk > 11000:
            break
        amp = (1.0 / (k ** 1.18)) * (bright if k > 3 else 1.0)
        tk = tau / (1.0 + 0.42 * (k - 1))
        out += amp * np.sin(2 * np.pi * fk * t + rng.uniform(0, 2 * np.pi)) * np.exp(-t / tk)
    out *= np.clip(t / 0.002, 0, 1)
    c = noise_band(min(dur, 0.025), 800, 5200, rng, atk=0.0008, dec=0.006)
    out[:len(c)] += c * 0.1 * bright
    return fade_edges(out / (np.max(np.abs(out)) + 1e-12) * vel, 0.001, 0.02)


def chime(freq, dur, rng, vel=1.0, tau=0.45):
    t = tvec(dur)
    w = 2 * np.pi * freq * t
    out = np.sin(w) + 0.22 * np.sin(2 * w + 0.4) + 0.08 * np.sin(3 * w + 0.9)
    out *= np.exp(-t / tau) * np.clip(t / 0.003, 0, 1)
    return fade_edges(out / (np.max(np.abs(out)) + 1e-12) * vel, 0.001, 0.02)


def pad(notes, dur, rng, vel=1.0):
    t = tvec(dur)
    out = np.zeros(len(t))
    for i, f in enumerate(notes):
        ph = rng.uniform(0, 2 * np.pi)
        det = 1.0 + (i - len(notes) / 2) * 0.0008
        w = 2 * np.pi * f * det * t + ph
        out += np.sin(w) + 0.2 * np.sin(2 * w + 0.3)
    out *= np.clip(t / min(0.15, dur * 0.25), 0, 1) * np.clip((dur - t) / min(0.25, dur * 0.35), 0, 1)
    return out / max(1, len(notes)) * vel


def make_ir(seconds, decay, rng, cutoff=3600):
    n = int(SR * seconds)
    t = np.arange(n) / SR
    ir = rng.standard_normal(n) * np.exp(-t / decay)
    ir = fft_filter(ir, None, cutoff)
    ir[:int(SR * 0.012)] *= 0.25
    ir /= np.sqrt(np.sum(ir ** 2)) + 1e-12
    return ir


def add_reverb(x, wet=0.2, decay=0.35, seed=7, cutoff=3600):
    n = len(x)
    ir = make_ir(max(0.2, decay * 3.2), decay, seed_rng(seed), cutoff)
    m = n + len(ir) - 1
    y = np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(ir, m), m)[:n]
    return x + y * wet


def mix(parts, dur=None):
    if dur is None:
        dur = max(start + len(sig) / SR for start, sig in parts)
    n = int(round(SR * dur))
    out = np.zeros(n)
    for start, sig in parts:
        s = int(round(start * SR))
        if s >= n:
            continue
        take = min(len(sig), n - s)
        out[s:s + take] += sig[:take]
    return out


def norm(x, peak=0.8):
    x = x - np.mean(x)
    return x / (np.max(np.abs(x)) + 1e-12) * peak


# ---------------------------------------------------------------------------
# 24 条音效配方（key, 文件名, 时长, 合成函数）
# ---------------------------------------------------------------------------

def sfx_btn_click(rng):
    dur = 0.50
    body = wood_block(NOTE['D5'] * 1.18, dur, rng, tau=0.055, click=0.28)
    tick = noise_band(0.04, 1400, 5200, rng, atk=0.0008, dec=0.005)
    return norm(mix([(0, body), (0.002, tick * 0.16)], dur))


def sfx_card_flip(rng):
    dur = 0.58
    air = noise_band(0.22, 900, 5200, rng, atk=0.012, dec=0.075)
    air2 = noise_band(0.2, 380, 2200, rng, atk=0.02, dec=0.09)
    flap = wood_block(NOTE['A3'], 0.3, rng, tau=0.065, click=0.12)
    return norm(mix([(0, air * 0.55), (0.06, air2 * 0.4), (0.16, flap * 0.55)], dur))


def sfx_paper_page(rng):
    dur = 0.62
    a = noise_band(0.24, 1200, 4800, rng, atk=0.02, dec=0.08)
    b = noise_band(0.2, 800, 3600, rng, atk=0.015, dec=0.07)
    c = noise_band(0.18, 1500, 6200, rng, atk=0.01, dec=0.05)
    return norm(mix([(0, a * 0.5), (0.15, b * 0.36), (0.33, c * 0.26)], dur))


def sfx_brush_write(rng):
    dur = 0.68
    stroke = noise_band(0.5, 420, 1800, rng, atk=0.09, dec=0.24)
    stroke2 = noise_band(0.42, 900, 3200, rng, atk=0.12, dec=0.2)
    low = chime(NOTE['A3'], 0.55, rng, tau=0.2)
    return norm(mix([(0, stroke * 0.65), (0.08, stroke2 * 0.28), (0.02, low * 0.18)], dur))


def sfx_seal_stamp(rng):
    dur = 0.72
    thud = stone_thud(NOTE['D3'] * 0.62, 0.55, rng, tau=0.15, noise_amt=0.55)
    block = wood_block(NOTE['D4'] * 0.9, 0.35, rng, tau=0.085, click=0.15)
    ring = chime(NOTE['A4'], 0.45, rng, tau=0.22)
    return norm(mix([(0, thud), (0.005, block * 0.42), (0.03, ring * 0.14)], dur))


def sfx_ledger_settle(rng):
    dur = 1.02
    clack = wood_block(NOTE['A4'], 0.3, rng, tau=0.06, click=0.22)
    clack2 = wood_block(NOTE['D5'], 0.25, rng, tau=0.055, click=0.2)
    coin = chime(NOTE['D6'], 0.55, rng, tau=0.25)
    bell = bronze_bell(NOTE['D4'], 0.9, rng, tau=0.5, strike=0.08)
    return norm(mix([(0, clack * 0.5), (0.075, clack2 * 0.36), (0.12, coin * 0.2), (0.03, bell * 0.34)], dur))


def sfx_echo(rng):
    dur = 1.65
    b1 = bronze_bell(NOTE['D4'], 1.5, rng, tau=0.75, strike=0.1)
    b2 = bronze_bell(NOTE['A4'], 1.25, rng, tau=0.6, strike=0.07)
    x = mix([(0, b1 * 0.8), (0.22, b2 * 0.48)], dur)
    x = add_reverb(x, wet=0.36, decay=0.55, seed=31)
    # 再叠一层回声，像旧事回头
    out = mix([(0, x), (0.34, x * 0.26), (0.68, x * 0.12)], dur)
    return norm(out)


def sfx_break_ok(rng):
    dur = 1.42
    parts = []
    for i, nm in enumerate(['D4', 'F#4', 'A4', 'D5']):
        p = pluck(NOTE[nm], 1.0, rng, tau=0.55, bright=1.15)
        parts.append((i * 0.09, p * (0.62 - i * 0.07)))
    shimmer = bronze_bell(NOTE['A5'], 1.1, rng, tau=0.55, strike=0.06, bright=1.2)
    air = noise_band(0.7, 700, 4200, rng, atk=0.18, dec=0.35)
    parts += [(0.2, shimmer * 0.22), (0.05, air * 0.16)]
    x = mix(parts, dur)
    x = add_reverb(x, wet=0.2, decay=0.4, seed=11)
    return norm(x)


def sfx_break_fail(rng):
    dur = 1.25
    thud = stone_thud(NOTE['D2'], 0.9, rng, tau=0.28, noise_amt=0.5)
    t = tvec(0.85)
    f = np.geomspace(NOTE['D4'], NOTE['D3'], len(t))
    fall = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.35) * np.clip(t / 0.02, 0, 1)
    fall += 0.18 * np.sin(2 * np.pi * np.cumsum(f * 0.5) / SR) * np.exp(-t / 0.3)
    air = noise_band(0.7, 180, 1100, rng, atk=0.04, dec=0.25)
    return norm(mix([(0, thud * 0.85), (0.03, fall * 0.55), (0.0, air * 0.28)], dur))


def sfx_thunder(rng):
    dur = 1.85
    low = noise_band(1.6, 40, 260, rng, atk=0.015, dec=0.62)
    roll = noise_band(1.3, 70, 460, rng, atk=0.08, dec=0.48)
    crack = noise_band(0.32, 900, 5200, rng, atk=0.002, dec=0.06)
    sub = chime(NOTE['D2'], 1.5, rng, tau=0.6)
    return norm(mix([(0, low * 0.9), (0.1, roll * 0.55), (0.03, crack * 0.32), (0, sub * 0.35)], dur))


def sfx_sword_ring(rng):
    dur = 1.25
    ring = bronze_bell(NOTE['D6'], 1.15, rng, tau=0.55, strike=0.16, bright=1.35)
    ring2 = bronze_bell(NOTE['A6'], 0.9, rng, tau=0.38, strike=0.08, bright=1.2)
    slash = noise_band(0.22, 1400, 7200, rng, atk=0.008, dec=0.065)
    x = mix([(0, ring * 0.7), (0.03, ring2 * 0.3), (0, slash * 0.3)], dur)
    x = add_reverb(x, wet=0.18, decay=0.32, seed=23)
    return norm(x)


def sfx_yj_nine(rng):
    dur = 0.74
    ring = bronze_bell(NOTE['D5'], 0.68, rng, tau=0.24, strike=0.14, bright=1.25)
    whoosh = noise_band(0.2, 1000, 6000, rng, atk=0.006, dec=0.06)
    tick = wood_block(NOTE['A5'], 0.2, rng, tau=0.035, click=0.2)
    return norm(mix([(0, ring * 0.62), (0, whoosh * 0.34), (0.015, tick * 0.22)], dur))


def sfx_yj_slash(rng):
    dur = 0.84
    wide = noise_band(0.34, 500, 4200, rng, atk=0.008, dec=0.1)
    bright = noise_band(0.22, 1800, 8200, rng, atk=0.004, dec=0.055)
    ring = bronze_bell(NOTE['A5'], 0.7, rng, tau=0.28, strike=0.1, bright=1.3)
    low = stone_thud(NOTE['D3'], 0.35, rng, tau=0.09, noise_amt=0.2)
    return norm(mix([(0, wide * 0.55), (0.015, bright * 0.38), (0.04, ring * 0.28), (0, low * 0.25)], dur))


def sfx_yj_rain(rng):
    dur = 1.45
    parts = []
    seq = ['D6', 'B5', 'A5', 'F#5', 'A5', 'D5']
    for i, nm in enumerate(seq):
        p = bronze_bell(NOTE[nm], 0.45, rng, tau=0.16, strike=0.12, bright=1.2)
        w = noise_band(0.12, 1400, 6500, rng, atk=0.003, dec=0.03)
        parts.append((i * 0.11, p * (0.42 - i * 0.035)))
        parts.append((i * 0.11 + 0.01, w * 0.12))
    air = noise_band(0.9, 600, 3800, rng, atk=0.1, dec=0.3)
    parts.append((0, air * 0.16))
    x = mix(parts, dur)
    x = add_reverb(x, wet=0.15, decay=0.25, seed=41)
    return norm(x)


def sfx_yj_seal(rng):
    dur = 1.52
    bell = bronze_bell(NOTE['D3'], 1.45, rng, tau=0.8, strike=0.16, bright=1.15)
    thud = stone_thud(NOTE['D2'] * 1.05, 0.9, rng, tau=0.32, noise_amt=0.6)
    crack = noise_band(0.35, 700, 3600, rng, atk=0.003, dec=0.09)
    ring = chime(NOTE['A5'], 0.7, rng, tau=0.32)
    x = mix([(0, bell * 0.68), (0.01, thud * 0.55), (0, crack * 0.2), (0.05, ring * 0.12)], dur)
    x = add_reverb(x, wet=0.2, decay=0.45, seed=53)
    return norm(x)


def sfx_yj_allsword(rng):
    dur = 2.05
    low = noise_band(1.8, 35, 240, rng, atk=0.02, dec=0.72)
    roll = noise_band(1.2, 90, 520, rng, atk=0.06, dec=0.45)
    crack = noise_band(0.4, 800, 5200, rng, atk=0.003, dec=0.08)
    bell = bronze_bell(NOTE['D3'], 1.9, rng, tau=1.0, strike=0.12, bright=1.1)
    sword = bronze_bell(NOTE['D6'], 1.4, rng, tau=0.6, strike=0.12, bright=1.35)
    x = mix([(0, low * 0.72), (0.12, roll * 0.42), (0, crack * 0.28), (0.02, bell * 0.55), (0.12, sword * 0.22)], dur)
    x = add_reverb(x, wet=0.18, decay=0.5, seed=67)
    return norm(x)


def sfx_yj_break(rng):
    dur = 0.92
    crack = noise_band(0.3, 600, 3800, rng, atk=0.002, dec=0.07)
    thud = stone_thud(NOTE['D3'] * 0.8, 0.6, rng, tau=0.18, noise_amt=0.6)
    debris = noise_band(0.5, 1200, 4200, rng, atk=0.02, dec=0.16)
    clink = bronze_bell(NOTE['A5'], 0.35, rng, tau=0.12, strike=0.08, bright=1.1)
    return norm(mix([(0, crack * 0.55), (0, thud * 0.72), (0.05, debris * 0.24), (0.03, clink * 0.18)], dur))


def sfx_yj_pickup(rng):
    dur = 0.82
    parts = []
    for i, nm in enumerate(['D5', 'A5', 'D6']):
        c = chime(NOTE[nm], 0.72, rng, tau=0.3)
        parts.append((i * 0.07, c * (0.55 - i * 0.1)))
    pop = wood_block(NOTE['A4'], 0.22, rng, tau=0.045, click=0.2)
    parts.append((0, pop * 0.3))
    x = mix(parts, dur)
    x = add_reverb(x, wet=0.14, decay=0.25, seed=71)
    return norm(x)


def sfx_yj_insight(rng):
    dur = 1.12
    paper = noise_band(0.38, 900, 4200, rng, atk=0.03, dec=0.14)
    ch1 = chime(NOTE['D5'], 0.95, rng, tau=0.42)
    ch2 = chime(NOTE['A5'], 0.85, rng, tau=0.36)
    warm = pad([NOTE['D4'], NOTE['A4']], 0.95, rng)
    x = mix([(0, paper * 0.38), (0.1, ch1 * 0.42), (0.16, ch2 * 0.24), (0.05, warm * 0.3)], dur)
    x = add_reverb(x, wet=0.2, decay=0.35, seed=79)
    return norm(x)


def sfx_ending_bell(rng):
    dur = 2.45
    bell = bronze_bell(NOTE['D3'], 2.4, rng, tau=1.25, strike=0.12, bright=1.0)
    bell2 = bronze_bell(NOTE['A3'], 2.1, rng, tau=1.0, strike=0.06, bright=0.9)
    low = chime(NOTE['D2'], 2.2, rng, tau=1.1)
    x = mix([(0, bell * 0.78), (0.04, bell2 * 0.28), (0, low * 0.2)], dur)
    x = add_reverb(x, wet=0.3, decay=0.75, seed=83)
    return norm(x)


def sfx_talk_tick(rng):
    dur = 0.50
    tick = wood_block(NOTE['A4'] * 1.35, 0.28, rng, tau=0.032, click=0.18)
    soft = noise_band(0.05, 1200, 3600, rng, atk=0.001, dec=0.008)
    return norm(mix([(0, tick * 0.8), (0.001, soft * 0.12)], dur))


def sfx_alchemy_done(rng):
    dur = 1.15
    parts = []
    for i, nm in enumerate(['D4', 'F#4', 'A4', 'D5']):
        c = chime(NOTE[nm], 1.0, rng, tau=0.48)
        parts.append((i * 0.075, c * (0.5 - i * 0.07)))
    bubble = noise_band(0.5, 420, 1600, rng, atk=0.05, dec=0.2)
    steam = noise_band(0.7, 1500, 4800, rng, atk=0.16, dec=0.3)
    parts += [(0.05, bubble * 0.2), (0.1, steam * 0.1)]
    x = mix(parts, dur)
    x = add_reverb(x, wet=0.2, decay=0.38, seed=89)
    return norm(x)


def sfx_fail(rng):
    dur = 0.95
    thud = stone_thud(NOTE['D3'] * 0.75, 0.75, rng, tau=0.2, noise_amt=0.5)
    t = tvec(0.7)
    f = np.geomspace(NOTE['A3'], NOTE['D3'] * 0.82, len(t))
    fall = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.28) * np.clip(t / 0.015, 0, 1)
    fall += 0.2 * np.sin(2 * np.pi * np.cumsum(f * 0.5) / SR) * np.exp(-t / 0.24)
    air = noise_band(0.5, 160, 900, rng, atk=0.03, dec=0.18)
    return norm(mix([(0, thud * 0.8), (0.02, fall * 0.5), (0, air * 0.22)], dur))


def sfx_codex_open(rng):
    dur = 1.02
    paper = noise_band(0.32, 800, 4200, rng, atk=0.025, dec=0.12)
    ch1 = bronze_bell(NOTE['D5'], 0.9, rng, tau=0.45, strike=0.08, bright=1.1)
    ch2 = chime(NOTE['A5'], 0.8, rng, tau=0.36)
    warm = pad([NOTE['D4'], NOTE['F#4'], NOTE['A4']], 0.85, rng)
    x = mix([(0, paper * 0.34), (0.09, ch1 * 0.46), (0.16, ch2 * 0.2), (0.03, warm * 0.26)], dur)
    x = add_reverb(x, wet=0.22, decay=0.36, seed=97)
    return norm(x)


# key, file, duration, generator, title, usage/trigger, fallback key in src/audio.js
TRACKS = [
    ('btn', 'sfx-btn-click.ogg', 0.50, sfx_btn_click, '按钮轻点', '按钮/菜单/选项确认（src/audio.js:click）', 'click'),
    ('card_flip', 'sfx-card-flip.ogg', 0.58, sfx_card_flip, '翻牌', '事件卡/年度行动卡/行动卡落入（card_in）', 'card_in'),
    ('paper_page', 'sfx-paper-page.ogg', 0.62, sfx_paper_page, '纸页', '命簿/纸页翻动（page、archive）', 'page'),
    ('brush_write', 'sfx-brush-write.ogg', 0.68, sfx_brush_write, '落笔', '把这一世抄下来/命簿落笔（brush_write）', 'brush_write'),
    ('seal_stamp', 'sfx-seal-stamp.ogg', 0.72, sfx_seal_stamp, '盖印', '换章/必见卡/剑冢/精通落印（seal）', 'seal'),
    ('ledger_settle', 'sfx-ledger-settle.ogg', 1.02, sfx_ledger_settle, '账本结算', '因果账了结/以物抵/缓/推成功（ledger_settle）', 'ledger_settle'),
    ('echo', 'sfx-echo.ogg', 1.65, sfx_echo, '回响', '旧事回响卡出现（echo）', 'echo'),
    ('break_ok', 'sfx-break-ok.ogg', 1.42, sfx_break_ok, '破境成', '破境试炼成功（break_ok）', 'break_ok'),
    ('break_fail', 'sfx-break-fail.ogg', 1.25, sfx_break_fail, '破境败', '破境试炼失败（break_fail）', 'break_fail'),
    ('trib_thunder', 'sfx-thunder.ogg', 1.85, sfx_thunder, '雷劫', '渡劫台落雷（trib_thunder）', 'trib_thunder'),
    ('sword_ring', 'sfx-sword-ring.ogg', 1.25, sfx_sword_ring, '剑鸣', '剑冢拔剑/剑鸣（sword_ring）', 'sword_ring'),
    ('yj_nine', 'sfx-yj-nine.ogg', 0.74, sfx_yj_nine, '云游·九剑', '云游技能 1 九剑（src/yujian/fx.js:Sound.skill）', 'yj_nine'),
    ('yj_slash', 'sfx-yj-slash.ogg', 0.84, sfx_yj_slash, '云游·斩空诀', '云游技能 2 斩空诀', 'yj_slash'),
    ('yj_rain', 'sfx-yj-rain.ogg', 1.45, sfx_yj_rain, '云游·七十二剑', '云游技能 3 七十二剑', 'yj_rain'),
    ('yj_seal', 'sfx-yj-seal.ogg', 1.52, sfx_yj_seal, '云游·翻天印', '云游技能 4 翻天印', 'yj_seal'),
    ('yj_allsword', 'sfx-yj-allsword.ogg', 2.05, sfx_yj_allsword, '云游·万剑归一', '云游技能 5 万剑归一', 'yj_allsword'),
    ('yj_break', 'sfx-yj-break.ogg', 0.92, sfx_yj_break, '破坏', '云游可破坏物/巨构破坏（breakObj）', 'yj_break'),
    ('yj_pickup', 'sfx-yj-pickup.ogg', 0.82, sfx_yj_pickup, '拾取', '云游收集见闻光点（pickup）', 'yj_pickup'),
    ('yj_insight', 'sfx-yj-insight.ogg', 1.12, sfx_yj_insight, '见闻', '云游见闻录展开（insight）', 'yj_insight'),
    ('ending_bell', 'sfx-ending-bell.ogg', 2.45, sfx_ending_bell, '结局钟', '大限/离山结局（ending_bell）', 'ending_bell'),
    ('talk_tick', 'sfx-talk-tick.ogg', 0.50, sfx_talk_tick, '人物说话「嗒」', '人物面板闲聊（talk_tick）', 'talk_tick'),
    ('alchemy_done', 'sfx-alchemy-done.ogg', 1.15, sfx_alchemy_done, '成丹', '炼丹/制符成功（alchemy_done）', 'alchemy_done'),
    ('fail', 'sfx-fail.ogg', 0.95, sfx_fail, '失败', '通用负向结算/失败（bad）', 'bad'),
    ('codex_open', 'sfx-codex-open.ogg', 1.02, sfx_codex_open, '图鉴开启', '百册/图鉴面板打开（codex_open）', 'codex_open'),
]


def measure_ebur128(path):
    r = subprocess.run(
        ['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-filter_complex', 'ebur128=peak=true', '-f', 'null', '-'],
        capture_output=True, text=True, check=True,
    )
    txt = r.stderr
    m_i = re.findall(r'I:\s*(-?\d+(?:\.\d+)?)\s*LUFS', txt)
    m_p = re.findall(r'Peak:\s*(-?\d+(?:\.\d+)?)\s*dBFS', txt)
    return float(m_i[-1]), float(m_p[-1])


def write_wav(path, x):
    pcm = np.clip(x, -1.0, 1.0)
    pcm16 = (pcm * 32767.0).round().astype(np.int16)
    with wave.open(path, 'wb') as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(SR)
        f.writeframes(pcm16.tobytes())


def encode_ogg(wav_path, out_path, q=4):
    cmd = [
        'ffmpeg', '-y', '-loglevel', 'error', '-i', wav_path,
        '-fflags', '+bitexact', '-map_metadata', '-1',
        '-metadata', 'title=Lingxu W7-C3 SFX',
        '-metadata', 'artist=Lingxu project (procedural synthesis)',
        '-codec:a', 'libvorbis', '-q:a', str(q), '-ar', str(SR), '-ac', '1', '-flags:a', '+bitexact',
        out_path,
    ]
    subprocess.run(cmd, check=True)


def master_and_encode(x, out_path, q=4):
    """迭代校准到目标 LUFS（以编码后实测为准），真峰 ≤ -1.5 dBFS。

    短促瞬态（按钮/翻牌/说话嗒）若只靠线性增益，会先撞真峰上限而到不了 −16 LUFS；
    这里用 ceiling=0.80 的软限幅（tanh）把峰值压住，再按实测 LUFS 迭代校准，
    既统一响度又保证不削波。"""
    x = fade_edges(np.array(x, dtype=float), 0.002, 0.02)
    x = x - np.mean(x)
    peak = np.max(np.abs(x)) + 1e-12
    x = x / peak * 0.7
    ceiling = 10 ** (-1.8 / 20.0)   # ≈ 0.8128
    gain_db = 0.0
    last = (-70.0, 0.0)
    with tempfile.TemporaryDirectory(prefix='lx-sfx-') as td:
        wav_path = os.path.join(td, 'sfx.wav')
        for _ in range(10):
            g = 10 ** (gain_db / 20.0)
            y = np.tanh(x * g / ceiling) * ceiling
            write_wav(wav_path, y)
            encode_ogg(wav_path, out_path, q=q)
            lufs, tp = measure_ebur128(out_path)
            last = (lufs, tp)
            dl = TARGET_LUFS - lufs
            if abs(dl) <= 0.15 and tp <= MAX_TRUE_PEAK + 0.1:
                break
            # 软限幅已把峰值压在 ceiling 附近；主要按响度差调增益
            gain_db += dl
    return last


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    os.makedirs(REPORT_DIR, exist_ok=True)
    summary = []
    for idx, (key, fname, dur, fn, title, usage, fallback) in enumerate(TRACKS):
        rng = seed_rng(20261218 + idx * 101)
        x = fn(rng)
        out_path = os.path.join(OUT_DIR, fname)
        lufs, tp = master_and_encode(x, out_path, q=4)
        size = os.path.getsize(out_path)
        if size > MAX_BYTES:
            lufs, tp = master_and_encode(x, out_path, q=3)
            size = os.path.getsize(out_path)
        summary.append({
            'key': key,
            'file': fname,
            'path': f'public/assets/voice/sfx/{fname}',
            'title': title,
            'usage': usage,
            'fallback': fallback,
            'bytes': size,
            'lufs': round(lufs, 1),
            'true_peak_dbfs': round(tp, 1),
            'size_ok': size <= MAX_BYTES,
        })
        print(f'{key:13s} {fname:22s} {size:6d} B  {lufs:6.1f} LUFS  {tp:5.1f} dBTP  size_ok={size <= MAX_BYTES}')
    with open(os.path.join(REPORT_DIR, 'generation.json'), 'w', encoding='utf-8') as f:
        json.dump(summary, f, ensure_ascii=False, indent=2)
    print(f'generated {len(summary)} sfx -> {OUT_DIR}')


if __name__ == '__main__':
    main()
