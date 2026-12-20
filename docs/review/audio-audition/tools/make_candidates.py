#!/usr/bin/env python3
"""R-21 H4 · 12 条关键音效候选生成器（每条 A/B/C，共 36 条）

原则：短（≤0.6s）、暖、木质/纸/铜/石/风；无电子蜂鸣、无刺耳高频、无长尾。
全部为项目原创程序化合成（numpy + ffmpeg 编码），无外部采样/录音/曲库。
输出：
  docs/review/audio-audition/audio/*.mp3
  docs/review/audio-audition/audio/metadata.json
  docs/review/audio-audition/index.html
  docs/review/audio-audition/choices.md
  docs/review/audio-audition/audio/README.md
"""
import json
import math
import os
import re
import subprocess
import tempfile
from pathlib import Path

import numpy as np

SR = 44100
ROOT = Path(__file__).resolve().parents[4]
OUT = ROOT / "docs" / "review" / "audio-audition"
AUDIO = OUT / "audio"
AUDIO.mkdir(parents=True, exist_ok=True)

rng = np.random.default_rng(20261219)


def t_axis(dur):
    n = int(round(dur * SR))
    return np.arange(n) / SR, n


def fade_edges(x, ms=6.0):
    n = len(x)
    k = max(1, int(SR * ms / 1000.0))
    k = min(k, n // 2)
    if k <= 0:
        return x
    ramp = np.linspace(0.0, 1.0, k)
    x = x.copy()
    x[:k] *= ramp
    x[-k:] *= ramp[::-1]
    return x


def band_noise(n, f_lo, f_hi, slope=2.0):
    x = rng.standard_normal(n)
    X = np.fft.rfft(x)
    freqs = np.fft.rfftfreq(n, 1.0 / SR)
    f = np.maximum(freqs, 1e-3)
    w = (1.0 / (1.0 + (f_lo / f) ** (2 * slope))) * (1.0 / (1.0 + (f / f_hi) ** (2 * slope)))
    y = np.fft.irfft(X * w, n)
    peak = np.max(np.abs(y)) + 1e-9
    return y / peak


def lowpass(x, cutoff, order=2.0):
    n = len(x)
    X = np.fft.rfft(x)
    freqs = np.fft.rfftfreq(n, 1.0 / SR)
    w = 1.0 / (1.0 + (freqs / cutoff) ** (2 * order))
    return np.fft.irfft(X * w, n)


def env(n, attack, decay, hold=0.0):
    """attack/decay in seconds; decay = exponential time constant."""
    t = np.arange(n) / SR
    e = np.ones(n)
    a = max(1e-4, attack)
    e *= np.minimum(1.0, t / a)
    d = max(1e-4, decay)
    e *= np.exp(-np.maximum(0.0, t - hold) / d)
    return e


def modal(freqs, decays, amps, dur, attack=0.003, detune=0.0, phase_rand=True):
    t, n = t_axis(dur)
    out = np.zeros(n)
    for i, (f, d, a) in enumerate(zip(freqs, decays, amps)):
        ff = f * (1.0 + (rng.uniform(-detune, detune) if detune else 0.0))
        ph = rng.uniform(0, 2 * math.pi) if phase_rand else 0.0
        out += a * np.sin(2 * math.pi * ff * t + ph) * np.exp(-t / max(1e-3, d))
    out *= np.minimum(1.0, t / max(1e-4, attack))
    return out


def sweep(f0, f1, dur, attack=0.004, decay=0.12, curve=2.0):
    t, n = t_axis(dur)
    u = np.clip(t / max(dur, 1e-6), 0.0, 1.0)
    f = f0 + (f1 - f0) * (u ** (1.0 / curve))
    phase = 2 * math.pi * np.cumsum(f) / SR
    return np.sin(phase) * env(n, attack, decay)


def soft_clip(x, drive=1.2):
    return np.tanh(x * drive) / math.tanh(drive)


def short_tail(x, mix=0.10, length_ms=90.0):
    """极短室内尾音：只做一点空间感，不做长混响。"""
    k = int(SR * length_ms / 1000.0)
    if k <= 1:
        return x
    tail = np.zeros(len(x) + k)
    tail[:len(x)] += x
    decay = np.exp(-np.arange(k) / (k * 0.28))
    tail[len(x):] += x[-1] * 0.0
    # 以最后一段做反馈式短尾，避免直接拼接爆音
    seed = band_noise(k, 180, 2200, 1.2) * decay
    tail[len(x):] += mix * np.max(np.abs(x)) * seed
    return tail


def finish(x, dur, lp=4200.0, drive=1.15, tail_mix=0.08, tail_ms=70.0):
    """统一收口：低通去刺、轻饱和、短尾、首尾淡入淡出。"""
    x = np.asarray(x, dtype=np.float64)
    if len(x) < int(dur * SR):
        x = np.pad(x, (0, int(dur * SR) - len(x)))
    else:
        x = x[: int(dur * SR)]
    x = lowpass(x, lp, order=2.0)
    x = x / (np.max(np.abs(x)) + 1e-9)
    x = soft_clip(x, drive)
    if tail_mix > 0:
        x = short_tail(x, mix=tail_mix, length_ms=tail_ms)
        x = x[: int(dur * SR)] if len(x) > int(dur * SR) else np.pad(x, (0, int(dur * SR) - len(x)))
    x = fade_edges(x, ms=5.0)
    x = x - np.mean(x)
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.92
    return x


def mix_at(total_n, parts):
    """parts: [(signal, start_sec, gain)]"""
    out = np.zeros(total_n)
    for sig, start, gain in parts:
        i = int(round(start * SR))
        j = min(total_n, i + len(sig))
        if j > i:
            out[i:j] += sig[: j - i] * gain
    return out


# ---------------- 12 类音效配方 ----------------

def click_confirm(variant):
    dur = 0.42
    n = int(dur * SR)
    if variant == "A":  # 木鱼轻点：暖木 + 一点纸气
        body = modal([520, 780, 1170], [0.045, 0.032, 0.018], [1.0, 0.45, 0.22], dur, attack=0.002, detune=0.01)
        air = band_noise(n, 900, 2400, 1.2) * env(n, 0.002, 0.018) * 0.18
        return finish(body + air, dur, lp=3600, tail_mix=0.05, tail_ms=50)
    if variant == "B":  # 竹片 + 纸：更轻更干
        body = modal([392, 610, 935], [0.038, 0.026, 0.014], [1.0, 0.5, 0.2], dur, attack=0.002, detune=0.015)
        paper = band_noise(n, 1400, 3600, 1.0) * env(n, 0.004, 0.03) * 0.22
        return finish(body + paper, dur, lp=3800, tail_mix=0.04, tail_ms=45)
    # C 小铜磬：短促暖铜
    body = modal([660, 990, 1320, 1980], [0.055, 0.042, 0.025, 0.012], [1.0, 0.42, 0.24, 0.1], dur, attack=0.003, detune=0.008)
    tick = band_noise(n, 1600, 3800, 1.2) * env(n, 0.002, 0.015) * 0.12
    return finish(body + tick, dur, lp=4400, tail_mix=0.06, tail_ms=60)


def upgrade(variant):
    dur = 0.54
    n = int(dur * SR)
    if variant == "A":  # 木琴上行二音
        p1 = modal([440, 660, 880], [0.11, 0.075, 0.05], [1.0, 0.4, 0.18], 0.3, attack=0.004, detune=0.01)
        p2 = modal([587.33, 880, 1174.66], [0.13, 0.085, 0.05], [1.0, 0.42, 0.2], 0.34, attack=0.004, detune=0.01)
        x = mix_at(n, [(p1, 0.0, 0.9), (p2, 0.16, 1.0)])
        return finish(x, dur, lp=4000, tail_mix=0.07, tail_ms=65)
    if variant == "B":  # 小铜磬二音
        p1 = modal([523.25, 784.88, 1046.5], [0.14, 0.10, 0.06], [1.0, 0.36, 0.18], 0.34, attack=0.004, detune=0.008)
        p2 = modal([659.25, 988.88, 1318.5], [0.16, 0.11, 0.07], [1.0, 0.34, 0.18], 0.36, attack=0.004, detune=0.008)
        x = mix_at(n, [(p1, 0.0, 0.85), (p2, 0.17, 1.0)])
        return finish(x, dur, lp=4300, tail_mix=0.08, tail_ms=70)
    # C 石磬 + 竹：低一点、更稳
    p1 = modal([349.23, 523.25, 698.46], [0.15, 0.10, 0.06], [1.0, 0.4, 0.16], 0.34, attack=0.005, detune=0.01)
    p2 = modal([440, 659.25, 880], [0.17, 0.12, 0.07], [1.0, 0.38, 0.17], 0.36, attack=0.005, detune=0.01)
    x = mix_at(n, [(p1, 0.0, 0.9), (p2, 0.18, 1.0)])
    return finish(x, dur, lp=3600, tail_mix=0.07, tail_ms=65)


def evolve(variant):
    dur = 0.6
    n = int(dur * SR)
    if variant == "A":  # 竹/木三连上行
        notes = [(440, 0.0), (587.33, 0.12), (739.99, 0.24)]
        parts = []
        for f, st in notes:
            s = modal([f, f * 1.5, f * 2.0], [0.14, 0.09, 0.05], [1.0, 0.4, 0.16], 0.34, attack=0.004, detune=0.012)
            parts.append((s, st, 0.9 if st < 0.2 else 1.0))
        x = mix_at(n, parts)
        return finish(x, dur, lp=4000, tail_mix=0.08, tail_ms=70)
    if variant == "B":  # 铜磬三连 + 轻风
        notes = [(523.25, 0.0), (659.25, 0.11), (783.99, 0.22)]
        parts = []
        for f, st in notes:
            s = modal([f, f * 1.5, f * 2.0, f * 3.0], [0.17, 0.11, 0.07, 0.04], [1.0, 0.34, 0.18, 0.08], 0.36, attack=0.005, detune=0.008)
            parts.append((s, st, 0.85 if st < 0.2 else 1.0))
        wind = band_noise(n, 400, 1800, 1.0) * env(n, 0.08, 0.24) * 0.08
        x = mix_at(n, parts) + wind
        return finish(x, dur, lp=4300, tail_mix=0.09, tail_ms=75)
    # C 石磬三连：更沉、更厚
    notes = [(392, 0.0), (523.25, 0.13), (659.25, 0.26)]
    parts = []
    for f, st in notes:
        s = modal([f, f * 1.5, f * 2.0], [0.19, 0.13, 0.08], [1.0, 0.42, 0.16], 0.34, attack=0.006, detune=0.01)
        parts.append((s, st, 0.9 if st < 0.2 else 1.0))
    x = mix_at(n, parts)
    return finish(x, dur, lp=3500, tail_mix=0.07, tail_ms=65)


def hit(variant):
    dur = 0.42
    n = int(dur * SR)
    if variant == "A":  # 木头闷响
        body = sweep(170, 70, dur, attack=0.002, decay=0.09, curve=1.6) * 0.9
        wood = modal([210, 320, 480], [0.05, 0.035, 0.02], [0.8, 0.4, 0.18], dur, attack=0.001, detune=0.02)
        grit = band_noise(n, 500, 1800, 1.0) * env(n, 0.002, 0.03) * 0.28
        return finish(body + wood + grit, dur, lp=3200, drive=1.3, tail_mix=0.05, tail_ms=50)
    if variant == "B":  # 石头闷撞
        body = sweep(130, 55, dur, attack=0.002, decay=0.11, curve=1.5) * 1.0
        stone = modal([150, 230, 360], [0.06, 0.04, 0.025], [0.7, 0.35, 0.15], dur, attack=0.002, detune=0.03)
        grit = band_noise(n, 350, 1500, 0.9) * env(n, 0.003, 0.04) * 0.3
        return finish(body + stone + grit, dur, lp=2800, drive=1.35, tail_mix=0.05, tail_ms=55)
    # C 木+铜混合受击
    body = sweep(190, 78, dur, attack=0.002, decay=0.085, curve=1.7) * 0.85
    bronze = modal([440, 660, 990], [0.05, 0.035, 0.02], [0.45, 0.22, 0.1], dur, attack=0.002, detune=0.01)
    grit = band_noise(n, 700, 2200, 1.0) * env(n, 0.002, 0.028) * 0.24
    return finish(body + bronze + grit, dur, lp=3600, drive=1.25, tail_mix=0.06, tail_ms=55)


def death(variant):
    dur = 0.6
    n = int(dur * SR)
    if variant == "A":  # 低沉石音下行 + 短风
        body = sweep(150, 62, dur, attack=0.01, decay=0.28, curve=1.8)
        low = modal([98, 147], [0.28, 0.2], [0.7, 0.3], dur, attack=0.012, detune=0.01)
        wind = band_noise(n, 180, 900, 0.8) * env(n, 0.06, 0.24) * 0.16
        return finish(body + low + wind, dur, lp=2200, drive=1.1, tail_mix=0.06, tail_ms=70)
    if variant == "B":  # 木音下行
        body = sweep(200, 80, dur, attack=0.008, decay=0.25, curve=1.7)
        wood = modal([130, 196, 294], [0.24, 0.16, 0.09], [0.75, 0.35, 0.14], dur, attack=0.01, detune=0.012)
        paper = band_noise(n, 600, 1800, 0.9) * env(n, 0.05, 0.2) * 0.1
        return finish(body + wood + paper, dur, lp=2800, drive=1.15, tail_mix=0.06, tail_ms=70)
    # C 低铜钟收束
    body = modal([110, 165, 220, 330], [0.32, 0.24, 0.16, 0.09], [1.0, 0.45, 0.22, 0.1], dur, attack=0.012, detune=0.006)
    low = sweep(120, 60, dur, attack=0.02, decay=0.3, curve=1.5) * 0.45
    wind = band_noise(n, 150, 700, 0.8) * env(n, 0.08, 0.25) * 0.12
    return finish(body + low + wind, dur, lp=2400, drive=1.1, tail_mix=0.08, tail_ms=75)


def pickup(variant):
    dur = 0.4
    n = int(dur * SR)
    if variant == "A":  # 木片轻挑
        p1 = modal([587.33, 880, 1174.66], [0.08, 0.055, 0.03], [1.0, 0.4, 0.16], 0.26, attack=0.003, detune=0.01)
        p2 = modal([739.99, 1109.99, 1480], [0.09, 0.06, 0.03], [1.0, 0.38, 0.15], 0.28, attack=0.003, detune=0.01)
        x = mix_at(n, [(p1, 0.0, 0.85), (p2, 0.1, 1.0)])
        return finish(x, dur, lp=4200, tail_mix=0.05, tail_ms=55)
    if variant == "B":  # 竹筒两响
        p1 = modal([440, 660, 880], [0.07, 0.05, 0.03], [1.0, 0.45, 0.18], 0.24, attack=0.002, detune=0.015)
        p2 = modal([554.37, 831.55, 1108.73], [0.08, 0.055, 0.03], [1.0, 0.42, 0.16], 0.26, attack=0.002, detune=0.015)
        x = mix_at(n, [(p1, 0.0, 0.9), (p2, 0.085, 1.0)])
        return finish(x, dur, lp=3800, tail_mix=0.04, tail_ms=45)
    # C 铜钱入袋（暖铜，不刺）
    p1 = modal([659.25, 988.88, 1318.5], [0.09, 0.06, 0.035], [1.0, 0.36, 0.16], 0.26, attack=0.003, detune=0.008)
    p2 = modal([830.61, 1245.9, 1661.2], [0.1, 0.065, 0.035], [1.0, 0.34, 0.15], 0.28, attack=0.003, detune=0.008)
    x = mix_at(n, [(p1, 0.0, 0.85), (p2, 0.09, 1.0)])
    return finish(x, dur, lp=4300, tail_mix=0.06, tail_ms=60)


def cannon(variant):
    dur = 0.52
    n = int(dur * SR)
    if variant == "A":  # 石炮闷响
        boom = sweep(95, 38, dur, attack=0.004, decay=0.16, curve=1.4) * 1.0
        grit = band_noise(n, 160, 1200, 0.8) * env(n, 0.004, 0.08) * 0.42
        wood = modal([120, 180, 260], [0.09, 0.06, 0.03], [0.55, 0.25, 0.1], dur, attack=0.003, detune=0.02)
        return finish(boom + grit + wood, dur, lp=2400, drive=1.35, tail_mix=0.07, tail_ms=65)
    if variant == "B":  # 木/纸炮：短促噗
        boom = sweep(115, 46, dur, attack=0.003, decay=0.14, curve=1.5) * 0.9
        paper = band_noise(n, 300, 1600, 0.9) * env(n, 0.006, 0.07) * 0.38
        wood = modal([150, 225, 330], [0.07, 0.045, 0.025], [0.5, 0.25, 0.1], dur, attack=0.002, detune=0.02)
        return finish(boom + paper + wood, dur, lp=2800, drive=1.3, tail_mix=0.06, tail_ms=60)
    # C 铜炮：低铜膛音
    boom = sweep(82, 34, dur, attack=0.004, decay=0.17, curve=1.4) * 1.0
    bronze = modal([110, 165, 220, 330], [0.13, 0.09, 0.06, 0.03], [0.7, 0.3, 0.15, 0.06], dur, attack=0.004, detune=0.01)
    grit = band_noise(n, 220, 1300, 0.8) * env(n, 0.005, 0.09) * 0.34
    return finish(boom + bronze + grit, dur, lp=2600, drive=1.35, tail_mix=0.08, tail_ms=70)


def impact(variant):
    dur = 0.4
    n = int(dur * SR)
    if variant == "A":  # 木头撞击
        body = sweep(220, 90, dur, attack=0.002, decay=0.085, curve=1.6) * 0.95
        crack = band_noise(n, 800, 2600, 1.0) * env(n, 0.001, 0.018) * 0.32
        wood = modal([260, 390, 560], [0.045, 0.03, 0.018], [0.7, 0.32, 0.14], dur, attack=0.001, detune=0.02)
        return finish(body + crack + wood, dur, lp=3400, drive=1.25, tail_mix=0.05, tail_ms=50)
    if variant == "B":  # 石块撞击
        body = sweep(170, 68, dur, attack=0.002, decay=0.1, curve=1.5) * 1.0
        grit = band_noise(n, 420, 1900, 0.9) * env(n, 0.002, 0.032) * 0.36
        stone = modal([190, 285, 420], [0.05, 0.035, 0.02], [0.65, 0.3, 0.13], dur, attack=0.002, detune=0.03)
        return finish(body + grit + stone, dur, lp=3000, drive=1.3, tail_mix=0.05, tail_ms=55)
    # C 纸/木闷撞
    body = sweep(250, 105, dur, attack=0.002, decay=0.075, curve=1.7) * 0.85
    paper = band_noise(n, 700, 2400, 1.0) * env(n, 0.003, 0.024) * 0.3
    wood = modal([320, 480, 700], [0.04, 0.028, 0.016], [0.6, 0.28, 0.12], dur, attack=0.001, detune=0.02)
    return finish(body + paper + wood, dur, lp=3600, drive=1.2, tail_mix=0.04, tail_ms=45)


def boss_phase(variant):
    dur = 0.6
    n = int(dur * SR)
    if variant == "A":  # 石鼓 + 低鸣
        gong = modal([72, 108, 144, 216], [0.34, 0.25, 0.17, 0.09], [1.0, 0.5, 0.25, 0.1], dur, attack=0.006, detune=0.008)
        swell = band_noise(n, 120, 800, 0.8) * env(n, 0.1, 0.28) * 0.16
        hit2 = modal([64, 96, 128], [0.22, 0.16, 0.1], [0.8, 0.35, 0.16], 0.34, attack=0.006, detune=0.008)
        x = mix_at(n, [(gong, 0.0, 0.95), (hit2, 0.2, 0.65)])
        return finish(x + swell, dur, lp=2200, drive=1.15, tail_mix=0.08, tail_ms=75)
    if variant == "B":  # 铜钟转阶段
        bell = modal([82.41, 123.47, 164.81, 246.94, 329.63], [0.36, 0.28, 0.19, 0.11, 0.06], [1.0, 0.46, 0.24, 0.12, 0.06], dur, attack=0.008, detune=0.006)
        hit2 = modal([98, 147, 196], [0.24, 0.17, 0.1], [0.7, 0.3, 0.14], 0.34, attack=0.006, detune=0.008)
        x = mix_at(n, [(bell, 0.0, 0.95), (hit2, 0.22, 0.6)])
        return finish(x, dur, lp=2600, drive=1.1, tail_mix=0.09, tail_ms=80)
    # C 木/风低鸣
    body = modal([65.41, 98, 130.81, 196], [0.32, 0.24, 0.16, 0.09], [1.0, 0.42, 0.2, 0.09], dur, attack=0.01, detune=0.012)
    wind = band_noise(n, 140, 700, 0.8) * env(n, 0.12, 0.26) * 0.18
    hit2 = modal([73.42, 110, 146.83], [0.2, 0.14, 0.09], [0.75, 0.32, 0.14], 0.32, attack=0.007, detune=0.012)
    x = mix_at(n, [(body, 0.0, 0.95), (hit2, 0.24, 0.6)])
    return finish(x + wind, dur, lp=2000, drive=1.1, tail_mix=0.07, tail_ms=70)


def wave_combo(variant):
    dur = 0.54
    n = int(dur * SR)
    if variant == "A":  # 木片四连，渐强
        parts = []
        for i, f in enumerate([440, 523.25, 587.33, 698.46]):
            s = modal([f, f * 1.5, f * 2.0], [0.075, 0.05, 0.028], [1.0, 0.38, 0.16], 0.26, attack=0.002, detune=0.012)
            parts.append((s, i * 0.085, 0.6 + i * 0.13))
        x = mix_at(n, parts)
        return finish(x, dur, lp=3800, tail_mix=0.05, tail_ms=55)
    if variant == "B":  # 竹筒四连
        parts = []
        for i, f in enumerate([392, 466.16, 523.25, 622.25]):
            s = modal([f, f * 1.5, f * 2.0], [0.07, 0.048, 0.026], [1.0, 0.42, 0.17], 0.25, attack=0.002, detune=0.016)
            parts.append((s, i * 0.08, 0.62 + i * 0.12))
        x = mix_at(n, parts)
        return finish(x, dur, lp=3400, tail_mix=0.04, tail_ms=50)
    # C 铜铃四连 + 轻风
    parts = []
    for i, f in enumerate([523.25, 659.25, 783.99, 880]):
        s = modal([f, f * 1.5, f * 2.0, f * 3.0], [0.09, 0.06, 0.035, 0.02], [1.0, 0.34, 0.16, 0.07], 0.27, attack=0.002, detune=0.008)
        parts.append((s, i * 0.09, 0.58 + i * 0.13))
    wind = band_noise(n, 500, 1900, 1.0) * env(n, 0.08, 0.22) * 0.07
    x = mix_at(n, parts) + wind
    return finish(x, dur, lp=4200, tail_mix=0.06, tail_ms=60)


def page_turn(variant):
    dur = 0.48
    n = int(dur * SR)
    if variant == "A":  # 单页纸
        paper = band_noise(n, 900, 4200, 0.8) * env(n, 0.06, 0.13) * 1.0
        flutter = band_noise(n, 1800, 5200, 1.0) * env(n, 0.02, 0.05) * 0.35
        x = lowpass(paper + flutter, 4200, 1.6)
        return finish(x, dur, lp=4200, drive=1.05, tail_mix=0.03, tail_ms=40)
    if variant == "B":  # 双页翻动
        n1 = band_noise(n, 800, 3600, 0.8) * env(n, 0.05, 0.1) * 0.9
        n2 = band_noise(n, 1100, 4400, 0.8) * env(n, 0.04, 0.09) * 0.7
        x = mix_at(n, [(n1, 0.0, 1.0), (n2, 0.16, 0.8)])
        return finish(x, dur, lp=4000, drive=1.05, tail_mix=0.03, tail_ms=40)
    # C 厚纸 + 木案轻碰
    paper = band_noise(n, 700, 3000, 0.8) * env(n, 0.05, 0.11) * 0.9
    tap = modal([220, 330, 470], [0.05, 0.035, 0.02], [0.55, 0.25, 0.1], 0.28, attack=0.002, detune=0.02)
    x = mix_at(n, [(paper, 0.0, 0.95), (tap, 0.19, 0.6)])
    return finish(x, dur, lp=3600, drive=1.05, tail_mix=0.04, tail_ms=45)


def error(variant):
    dur = 0.44
    n = int(dur * SR)
    if variant == "A":  # 木鱼两下闷响（非蜂鸣）
        p1 = modal([233.08, 349.23, 466.16], [0.09, 0.06, 0.035], [1.0, 0.42, 0.18], 0.26, attack=0.003, detune=0.012)
        p2 = modal([196, 293.66, 392], [0.1, 0.065, 0.038], [1.0, 0.4, 0.16], 0.28, attack=0.003, detune=0.012)
        x = mix_at(n, [(p1, 0.0, 0.9), (p2, 0.15, 1.0)])
        return finish(x, dur, lp=3000, drive=1.15, tail_mix=0.05, tail_ms=50)
    if variant == "B":  # 石木两下
        p1 = modal([185, 277.18, 370], [0.1, 0.07, 0.04], [1.0, 0.45, 0.18], 0.26, attack=0.004, detune=0.02)
        p2 = modal([164.81, 246.94, 329.63], [0.11, 0.075, 0.042], [1.0, 0.42, 0.16], 0.28, attack=0.004, detune=0.02)
        grit = band_noise(n, 350, 1300, 0.9) * env(n, 0.01, 0.06) * 0.12
        x = mix_at(n, [(p1, 0.0, 0.9), (p2, 0.16, 1.0)]) + grit
        return finish(x, dur, lp=2800, drive=1.2, tail_mix=0.05, tail_ms=55)
    # C 纸页折返 + 闷木
    p1 = modal([261.63, 392, 523.25], [0.08, 0.055, 0.03], [1.0, 0.38, 0.16], 0.25, attack=0.003, detune=0.012)
    p2 = modal([220, 329.63, 440], [0.09, 0.06, 0.035], [1.0, 0.36, 0.15], 0.27, attack=0.003, detune=0.012)
    paper = band_noise(n, 800, 2600, 0.9) * env(n, 0.01, 0.07) * 0.16
    x = mix_at(n, [(p1, 0.0, 0.9), (p2, 0.14, 1.0)]) + paper
    return finish(x, dur, lp=3400, drive=1.12, tail_mix=0.05, tail_ms=50)


CATEGORIES = [
    {
        "id": "01-click-confirm", "name": "点击 / 确认", "trigger": "菜单点击、选项确认、按钮反馈",
        "brief": "短、暖、不抢旁白；木质 / 竹片 / 小铜磬三种手感。",
        "variants": [
            ("A", "木鱼轻点", "暖木 + 一点纸气，圆润短促", click_confirm),
            ("B", "竹片 + 纸", "更轻更干，适合高频连点", click_confirm),
            ("C", "小铜磬", "短促暖铜，确认感更强", click_confirm),
        ],
    },
    {
        "id": "02-upgrade", "name": "升级", "trigger": "属性提升、技能升级、年度成长结算",
        "brief": "上行二音，木琴 / 铜磬 / 石磬，有“抬升”感但不刺耳。",
        "variants": [
            ("A", "木琴上行", "木琴二音，温和上扬", upgrade),
            ("B", "铜磬上行", "小铜磬二音，明亮但不刺", upgrade),
            ("C", "石磬 + 竹", "低一点、更稳的石磬二音", upgrade),
        ],
    },
    {
        "id": "03-evolve", "name": "进化", "trigger": "突破形态、进阶、重大蜕变",
        "brief": "三连上行，比升级更长更庄重；竹木 / 铜磬 / 石磬。",
        "variants": [
            ("A", "竹木三连", "三连上行，清润", evolve),
            ("B", "铜磬三连 + 风", "铜磬三连带轻风，仪式感", evolve),
            ("C", "石磬三连", "更沉更厚，适合大进阶", evolve),
        ],
    },
    {
        "id": "04-hit", "name": "受击", "trigger": "角色受伤、被命中、斗法吃招",
        "brief": "低频闷响 + 短促材质声；木 / 石 / 木铜，无电子尖啸。",
        "variants": [
            ("A", "木头闷响", "木质感受击，闷而短", hit),
            ("B", "石头闷撞", "更沉的石质受击", hit),
            ("C", "木 + 铜混合", "带一点铜边的受击", hit),
        ],
    },
    {
        "id": "05-death", "name": "死亡", "trigger": "大限、身死、斗法败北",
        "brief": "低音下行收束，短尾；石 / 木 / 低铜钟。",
        "variants": [
            ("A", "低沉石音", "下行石音 + 短风", death),
            ("B", "木音下行", "木质感下行，克制", death),
            ("C", "低铜钟收束", "低铜钟一记，庄重", death),
        ],
    },
    {
        "id": "06-pickup", "name": "拾取", "trigger": "拾取道具、灵石、残页、战利品",
        "brief": "轻快两响，暖木 / 竹 / 暖铜，短促不啰嗦。",
        "variants": [
            ("A", "木片轻挑", "木片两响，轻巧", pickup),
            ("B", "竹筒两响", "竹筒两响，干爽", pickup),
            ("C", "铜钱入袋", "暖铜两响，有收获感", pickup),
        ],
    },
    {
        "id": "07-cannon", "name": "炮击", "trigger": "炮击、重法术、远程爆发",
        "brief": "低频炮膛 + 短气浪；石 / 木纸 / 铜，短尾不轰头。",
        "variants": [
            ("A", "石炮闷响", "低频石炮 + 气浪", cannon),
            ("B", "木纸炮", "木纸质感短噗，轻一点", cannon),
            ("C", "铜炮膛音", "低铜膛音，厚重", cannon),
        ],
    },
    {
        "id": "08-impact", "name": "撞击", "trigger": "物体碰撞、落地、命中障碍",
        "brief": "中低频撞击 + 短裂纹噪声；木 / 石 / 纸木。",
        "variants": [
            ("A", "木头撞击", "木质撞击带短裂声", impact),
            ("B", "石块撞击", "石质撞击带砂砾", impact),
            ("C", "纸木闷撞", "纸木混合，偏轻", impact),
        ],
    },
    {
        "id": "09-boss-phase", "name": "Boss 转阶段", "trigger": "Boss 阶段切换、强敌登场",
        "brief": "低鸣 + 两记重音，石鼓 / 铜钟 / 木风，庄重短促。",
        "variants": [
            ("A", "石鼓 + 低鸣", "石鼓两记 + 低鸣", boss_phase),
            ("B", "铜钟转阶段", "铜钟两记，仪式感", boss_phase),
            ("C", "木风低鸣", "木风低鸣，内敛", boss_phase),
        ],
    },
    {
        "id": "10-wave-combo", "name": "潮涌 / 连杀", "trigger": "连续击杀、潮涌波次、连击累积",
        "brief": "四连渐强短音，木片 / 竹筒 / 铜铃，节奏清楚。",
        "variants": [
            ("A", "木片四连", "木片四连渐强", wave_combo),
            ("B", "竹筒四连", "竹筒四连，更干", wave_combo),
            ("C", "铜铃四连 + 风", "铜铃四连带轻风", wave_combo),
        ],
    },
    {
        "id": "11-page-turn", "name": "翻页", "trigger": "命簿翻页、事件卡翻面、卷页展开",
        "brief": "纸页摩擦为主，短、干、无长尾；单页 / 双页 / 厚纸木案。",
        "variants": [
            ("A", "单页纸", "单页翻动，干净", page_turn),
            ("B", "双页翻动", "双页连续翻动", page_turn),
            ("C", "厚纸 + 木案", "厚纸翻动带木案轻碰", page_turn),
        ],
    },
    {
        "id": "12-error", "name": "错误", "trigger": "操作失败、不可用、校验不通过",
        "brief": "两下低闷木/石，非蜂鸣、不刺耳；木鱼 / 石木 / 纸木。",
        "variants": [
            ("A", "木鱼两下", "木鱼两下，温和提醒", error),
            ("B", "石木两下", "石木两下，更沉", error),
            ("C", "纸木两下", "纸木两下，偏轻", error),
        ],
    },
]


def measure_lufs(path):
    """ffmpeg ebur128 integrated LUFS + true peak; fallback to RMS/peak if unavailable."""
    try:
        r = subprocess.run(
            ["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-filter_complex", "ebur128=peak=true", "-f", "null", "-"],
            capture_output=True, text=True, timeout=30,
        )
        out = r.stderr
        m = re.findall(r"I:\s*(-?[0-9.]+)\s*LUFS", out)
        p = re.findall(r"Peak:\s*(-?[0-9.]+)\s*dBFS", out)
        lufs = float(m[-1]) if m else None
        peak = float(p[-1]) if p else None
        if lufs is not None and lufs <= -60:
            lufs = None
        return lufs, peak
    except Exception:
        return None, None


def wav_rms_peak(path):
    # read back via ffmpeg to raw float32? simpler: use wave module on WAV
    import wave
    with wave.open(str(path), "rb") as w:
        raw = w.readframes(w.getnframes())
        sw = w.getsampwidth()
        if sw == 2:
            data = np.frombuffer(raw, dtype=np.int16).astype(np.float64) / 32768.0
        else:
            data = np.frombuffer(raw, dtype=np.int16).astype(np.float64) / 32768.0
    rms = float(np.sqrt(np.mean(data ** 2))) if len(data) else 0.0
    peak = float(np.max(np.abs(data))) if len(data) else 0.0
    return 20 * math.log10(rms + 1e-12), 20 * math.log10(peak + 1e-12)


def encode_and_measure(signal, mp3_path):
    with tempfile.TemporaryDirectory() as td:
        wav = Path(td) / "cand.wav"
        import wave
        pcm = np.clip(signal, -1.0, 1.0)
        pcm16 = (pcm * 32767.0).astype(np.int16)
        with wave.open(str(wav), "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(SR)
            w.writeframes(pcm16.tobytes())
        subprocess.run(
            ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(wav),
             "-codec:a", "libmp3lame", "-b:a", "128k", "-ac", "1", "-ar", str(SR), str(mp3_path)],
            check=True, timeout=30,
        )
    lufs, tp = measure_lufs(mp3_path)
    rms_db, peak_db = wav_rms_peak(Path(mp3_path)) if False else (None, None)
    # measure mp3 via ffmpeg volumedetect for fallback
    r = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", str(mp3_path), "-af", "volumedetect", "-f", "null", "-"],
        capture_output=True, text=True, timeout=30,
    )
    m = re.search(r"mean_volume:\s*(-?[0-9.]+)\s*dB", r.stderr)
    mx = re.search(r"max_volume:\s*(-?[0-9.]+)\s*dB", r.stderr)
    rms_db = float(m.group(1)) if m else None
    peak_db = float(mx.group(1)) if mx else tp
    dur = len(signal) / SR
    return {"duration": round(dur, 3), "lufs": round(lufs, 1) if lufs is not None else None,
            "rms_db": round(rms_db, 1) if rms_db is not None else None,
            "peak_db": round(peak_db, 1) if peak_db is not None else None,
            "bytes": os.path.getsize(mp3_path)}


def main():
    # clean old generated mp3s
    for old in AUDIO.glob("*.mp3"):
        old.unlink()
    meta = {"generated_at": "2026-12-19", "generator": "docs/review/audio-audition/tools/make_candidates.py",
            "format": "MP3 128 kbps / 44.1 kHz / mono", "license": "项目原创程序化合成（numpy），无外部采样/录音/曲库",
            "items": []}
    for idx, cat in enumerate(CATEGORIES, 1):
        item = {"id": cat["id"], "name": cat["name"], "trigger": cat["trigger"], "brief": cat["brief"], "candidates": []}
        for letter, style, desc, fn in cat["variants"]:
            sig = fn(letter)
            # target loudness: gentle normalize to about -18 LUFS (or -15 dB mean if LUFS unavailable)
            lufs0, tp0 = None, None
            fname = f"{cat['id']}-{letter}.mp3"
            out = AUDIO / fname
            # first pass at 0.92 peak
            info = encode_and_measure(sig, out)
            target = -18.0
            gain_db = 0.0
            if info["lufs"] is not None:
                gain_db = target - info["lufs"]
            elif info["rms_db"] is not None:
                gain_db = -18.0 - info["rms_db"]
            gain_db = max(-8.0, min(8.0, gain_db))
            if abs(gain_db) > 0.05:
                sig2 = np.clip(sig * (10 ** (gain_db / 20.0)), -0.98, 0.98)
                info = encode_and_measure(sig2, out)
            info.update({"id": letter, "style": style, "desc": desc, "file": f"audio/{fname}"})
            item["candidates"].append(info)
            print(f"{cat['id']}-{letter}: {info['duration']}s LUFS={info['lufs']} rms={info['rms_db']} peak={info['peak_db']} bytes={info['bytes']}")
        meta["items"].append(item)
    (AUDIO / "metadata.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
    write_index(meta)
    write_choices(meta)
    write_audio_readme(meta)


def fmt_loud(c):
    if c.get("lufs") is not None:
        return f"{c['lufs']} LUFS"
    if c.get("rms_db") is not None:
        return f"RMS {c['rms_db']} dBFS"
    return "—"


def write_index(meta):
    data = json.dumps(meta, ensure_ascii=False)
    html = """<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>灵墟 · 12 条关键音效试听页（R-21 H4）</title>
<style>
  :root { --bg:#16130f; --panel:#221c16; --panel2:#2b231b; --line:#4a3a2a; --gold:#e8c98a; --text:#efe6d6; --muted:#b9a98f; --red:#ff8a7a; }
  * { box-sizing: border-box; }
  body { margin:0; background:linear-gradient(180deg,#17130f,#100d0a); color:var(--text); font-family:"Noto Serif SC","Songti SC",serif; line-height:1.6; }
  header { position:sticky; top:0; z-index:5; background:rgba(22,19,15,.94); backdrop-filter:blur(6px); border-bottom:1px solid var(--line); padding:14px 20px; }
  h1 { margin:0 0 4px; font-size:20px; color:var(--gold); letter-spacing:.04em; }
  .sub { color:var(--muted); font-size:13px; }
  .warn { color:var(--red); font-weight:600; }
  main { max-width:1180px; margin:0 auto; padding:18px 18px 80px; }
  .toolbar { display:flex; flex-wrap:wrap; gap:10px; align-items:center; margin:14px 0 18px; padding:12px 14px; background:var(--panel); border:1px solid var(--line); border-radius:10px; }
  button { background:#3a2c1f; color:var(--text); border:1px solid #6a5137; border-radius:8px; padding:8px 12px; font:inherit; cursor:pointer; }
  button:hover { background:#4a3827; }
  .progress { color:var(--muted); font-size:13px; margin-left:auto; }
  .item { background:var(--panel); border:1px solid var(--line); border-radius:12px; padding:14px 16px; margin:0 0 14px; }
  .item-head { display:flex; flex-wrap:wrap; align-items:baseline; gap:10px; margin-bottom:6px; }
  .item-title { font-size:17px; color:var(--gold); font-weight:700; }
  .item-id { color:var(--muted); font-size:12px; font-family:ui-monospace,monospace; }
  .item-trigger { color:var(--muted); font-size:12.5px; }
  .item-brief { color:var(--muted); font-size:13px; margin:0 0 10px; }
  .cands { display:grid; grid-template-columns:repeat(auto-fit,minmax(300px,1fr)); gap:10px; }
  .cand { background:var(--panel2); border:1px solid #3c2f22; border-radius:10px; padding:10px 12px; }
  .cand.picked { border-color:var(--gold); box-shadow:0 0 0 1px rgba(232,201,138,.35) inset; }
  .cand-top { display:flex; align-items:center; gap:8px; margin-bottom:4px; }
  .letter { display:inline-flex; width:24px; height:24px; align-items:center; justify-content:center; border-radius:50%; background:#4a3827; color:var(--gold); font-weight:700; font-size:13px; }
  .style { font-weight:600; }
  .meta { color:var(--muted); font-size:12px; margin:4px 0 6px; }
  audio { width:100%; height:34px; }
  label.pick { display:flex; align-items:center; gap:6px; margin-top:8px; cursor:pointer; font-size:13px; color:var(--text); }
  label.pick input { accent-color:var(--gold); }
  .desc { color:var(--muted); font-size:12.5px; }
  textarea#out { width:100%; min-height:220px; background:#120f0c; color:var(--text); border:1px solid var(--line); border-radius:8px; padding:10px; font-family:ui-monospace,monospace; font-size:12px; }
  .foot { color:var(--muted); font-size:12px; margin-top:18px; }
  .foot a { color:var(--gold); }
</style>
</head>
<body>
<header>
  <h1>灵墟 · 12 条关键音效试听页（R-21 H4）</h1>
  <div class="sub">每条 A/B/C 三选一（2–3 个候选）；<span class="warn">未选中的音效不得上线</span>；当前线上使用旧 WebAudio 合成兜底。选择后导出 <code>choices.csv</code> / Markdown 表交给 lead。</div>
</header>
<main>
  <div class="toolbar">
    <button id="export-csv" type="button">导出选择表 CSV</button>
    <button id="copy-md" type="button">复制 Markdown 表</button>
    <button id="export-json" type="button">导出 JSON</button>
    <button id="clear" type="button">清空选择</button>
    <span class="progress" id="progress">已选 0 / 12</span>
  </div>
  <div id="items"></div>
  <div class="item">
    <div class="item-head"><span class="item-title">导出预览</span></div>
    <textarea id="out" readonly></textarea>
  </div>
  <div class="foot">
    生成：<code>docs/review/audio-audition/tools/make_candidates.py</code> · 说明：<a href="audio/README.md">audio/README.md</a> · 空表：<a href="choices.md">choices.md</a><br>
    试听文件为项目原创程序化合成（MP3 128 kbps / 44.1 kHz / 单声道），无外部采样/录音/曲库；时长、响度见每条标注。
  </div>
</main>
<script>
const DATA = __DATA__;
const KEY = 'lingxu.audio-audition.choices.v1';
const picked = (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } })();
const itemsEl = document.getElementById('items');
const outEl = document.getElementById('out');
const progressEl = document.getElementById('progress');

function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function fmt(c) { return c.lufs != null ? `${c.lufs} LUFS` : (c.rms_db != null ? `RMS ${c.rms_db} dBFS` : '—'); }

function render() {
  itemsEl.innerHTML = DATA.items.map((it, idx) => {
    const chosen = picked[it.id] || '';
    const cands = it.candidates.map((c) => `
      <div class="cand ${chosen === c.id ? 'picked' : ''}" data-item="${esc(it.id)}" data-cand="${esc(c.id)}">
        <div class="cand-top"><span class="letter">${esc(c.id)}</span><span class="style">${esc(c.style)}</span></div>
        <div class="desc">${esc(c.desc)}</div>
        <div class="meta">时长 ${c.duration}s · 响度 ${fmt(c)} · 峰值 ${c.peak_db != null ? c.peak_db + ' dBFS' : '—'} · ${(c.bytes/1024).toFixed(1)} KB</div>
        <audio controls preload="metadata" src="${esc(c.file)}"></audio>
        <label class="pick"><input type="radio" name="pick-${esc(it.id)}" value="${esc(c.id)}" ${chosen === c.id ? 'checked' : ''}> 选 ${esc(c.id)} · ${esc(c.style)}</label>
      </div>`).join('');
    return `<section class="item" id="item-${idx+1}">
      <div class="item-head"><span class="item-title">${idx+1}. ${esc(it.name)}</span><span class="item-id">${esc(it.id)}</span></div>
      <div class="item-trigger">触发：${esc(it.trigger)}</div>
      <p class="item-brief">${esc(it.brief)}</p>
      <div class="cands">${cands}</div>
    </section>`;
  }).join('');
  bind();
  updateOut();
}
function bind() {
  itemsEl.querySelectorAll('input[type=radio]').forEach((r) => {
    r.addEventListener('change', () => {
      const sec = r.closest('.item');
      const itemId = sec.querySelector('.cand').dataset.item;
      picked[itemId] = r.value;
      try { localStorage.setItem(KEY, JSON.stringify(picked)); } catch {}
      sec.querySelectorAll('.cand').forEach((c) => c.classList.toggle('picked', c.dataset.cand === r.value));
      updateOut();
    });
  });
  itemsEl.querySelectorAll('audio').forEach((a) => {
    a.addEventListener('play', () => {
      itemsEl.querySelectorAll('audio').forEach((b) => { if (b !== a) b.pause(); });
    });
  });
}
function rows() {
  return DATA.items.map((it, idx) => {
    const c = it.candidates.find((x) => x.id === picked[it.id]);
    return { no: idx + 1, id: it.id, name: it.name, choice: picked[it.id] || '', style: c ? c.style : '', file: c ? c.file : '', note: '' };
  });
}
function csv() {
  const lines = ['序号,音效ID,音效名称,选择(A/B/C),候选风格,试听文件,备注'];
  for (const r of rows()) lines.push([r.no, r.id, r.name, r.choice, r.style, r.file, r.note].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','));
  return lines.join('\\n') + '\\n';
}
function md() {
  const lines = ['| 序号 | 音效ID | 音效名称 | 选择(A/B/C) | 候选风格 | 备注 |', '|---:|---|---|---|---|---|'];
  for (const r of rows()) lines.push(`| ${r.no} | ${r.id} | ${r.name} | ${r.choice || ''} | ${r.style || ''} |  |`);
  return lines.join('\\n') + '\\n';
}
function updateOut() {
  const done = rows().filter((r) => r.choice).length;
  progressEl.textContent = `已选 ${done} / ${DATA.items.length}`;
  outEl.value = md();
}
function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
document.getElementById('export-csv').addEventListener('click', () => download('choices.csv', csv(), 'text/csv;charset=utf-8'));
document.getElementById('export-json').addEventListener('click', () => download('choices.json', JSON.stringify({ picked, rows: rows() }, null, 2), 'application/json'));
document.getElementById('copy-md').addEventListener('click', async () => {
  const text = md();
  try { await navigator.clipboard.writeText(text); } catch { outEl.select(); document.execCommand('copy'); }
});
document.getElementById('clear').addEventListener('click', () => {
  for (const k of Object.keys(picked)) delete picked[k];
  try { localStorage.removeItem(KEY); } catch {}
  render();
});
render();
</script>
</body>
</html>
"""
    html = html.replace("__DATA__", data)
    (OUT / "index.html").write_text(html, encoding="utf-8")


def write_choices(meta):
    lines = [
        "# 灵墟 · 12 条关键音效选择表（R-21 H4）",
        "",
        "> 用法：打开 [index.html](./index.html) 逐条试听 A/B/C，勾选后导出 CSV / Markdown，或直接把下表「选择」列填成 A/B/C。",
        "> **未选中的音效不得上线**；rc.3 期间线上继续使用旧 WebAudio 合成兜底（`src/audio.js` 的 `SOUND` 配方）。",
        "> 每条候选的时长 / 响度 / 峰值见 `index.html` 与 `audio/metadata.json`。",
        "",
        "| 序号 | 音效ID | 音效 | 候选 A | 候选 B | 候选 C | 选择（A/B/C） | 备注 |",
        "|---:|---|---|---|---|---|---|---|",
    ]
    for i, it in enumerate(meta["items"], 1):
        by = {c["id"]: c for c in it["candidates"]}
        def cell(k):
            c = by.get(k)
            return f"{c['style']}（{c['duration']}s / {fmt_loud(c)}）" if c else "—"
        lines.append(f"| {i} | `{it['id']}` | {it['name']} | {cell('A')} | {cell('B')} | {cell('C')} |  |  |")
    lines += ["", "## 导出格式", "", "- CSV：`序号,音效ID,音效名称,选择(A/B/C),候选风格,试听文件,备注`", "- Markdown：与上表同列", "- JSON：`{ picked, rows }`", ""]
    (OUT / "choices.md").write_text("\n".join(lines), encoding="utf-8")


def write_audio_readme(meta):
    lines = [
        "# 音频目录说明（R-21 H4 音效试听候选）",
        "",
        "- 目录：`docs/review/audio-audition/audio/`",
        "- 文件：12 条关键音效 × 3 个候选 = 36 个 MP3；命名 `<序号>-<类别>-<A|B|C>.mp3`",
        "- 格式：MP3 128 kbps / 44.1 kHz / 单声道（`ffmpeg libmp3lame` 编码）",
        "- 时长：全部 ≤ 0.60 s（短、暖、无长尾）；响度目标约 −18 LUFS，峰值 ≤ −1 dBFS",
        "- 音色：木质 / 纸 / 铜 / 石 / 风；无电子蜂鸣、无刺耳高频（统一低通 + 轻饱和 + 极短尾音）",
        "- 授权：全部为项目原创程序化合成（`tools/make_candidates.py`，numpy），无外部采样 / 录音 / 曲库 / AI 音乐",
        "- 状态：**候选，未上线**；用户逐条选定前不得接入 `src/audio.js`；当前线上使用旧 WebAudio 合成兜底",
        "- 复跑：`python3 docs/review/audio-audition/tools/make_candidates.py`（固定随机种子 20261219）",
        "- 元数据：`metadata.json`（每条时长 / LUFS / RMS / 峰值 / 字节数）",
        "",
        "## 逐条清单",
        "",
        "| 音效 | A | B | C |",
        "|---|---|---|---|",
    ]
    for it in meta["items"]:
        cells = []
        for c in it["candidates"]:
            cells.append(f"`{c['file'].split('/')[-1]}` {c['style']}（{c['duration']}s / {fmt_loud(c)}）")
        lines.append(f"| {it['name']} | {cells[0]} | {cells[1]} | {cells[2]} |")
    lines.append("")
    (AUDIO / "README.md").write_text("\n".join(lines), encoding="utf-8")


if __name__ == "__main__":
    main()
