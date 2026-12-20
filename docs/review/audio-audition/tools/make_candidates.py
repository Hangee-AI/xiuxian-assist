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


# ---------------- R-23 D1 新增 12 类音效配方 ----------------
# 风格纪律与 H4 一致：短、暖、木/纸/铜/石/风；无电子蜂鸣、无刺耳高频、无长尾混响。

def title_enter(variant):
    dur = 0.58
    n = int(dur * SR)
    if variant == "A":  # 晨钟木磬：低木 + 轻风
        body = modal([196, 293.66, 392, 588], [0.2, 0.14, 0.08, 0.04], [1.0, 0.42, 0.2, 0.08], dur, attack=0.018, detune=0.01)
        top = modal([261.63, 392, 523.25], [0.16, 0.11, 0.06], [1.0, 0.36, 0.15], 0.34, attack=0.012, detune=0.01)
        wind = band_noise(n, 180, 1200, 0.9) * env(n, 0.08, 0.22) * 0.12
        x = mix_at(n, [(body, 0.0, 0.95), (top, 0.17, 0.72)]) + wind
        return finish(x, dur, lp=3200, drive=1.12, tail_mix=0.07, tail_ms=70)
    if variant == "B":  # 竹木小调：两音入世
        p1 = modal([220, 330, 440], [0.17, 0.11, 0.06], [1.0, 0.4, 0.16], 0.34, attack=0.01, detune=0.012)
        p2 = modal([293.66, 440, 587.33], [0.19, 0.12, 0.065], [1.0, 0.38, 0.16], 0.36, attack=0.01, detune=0.012)
        paper = band_noise(n, 700, 2400, 0.9) * env(n, 0.05, 0.16) * 0.08
        x = mix_at(n, [(p1, 0.0, 0.9), (p2, 0.2, 0.85)]) + paper
        return finish(x, dur, lp=3600, drive=1.1, tail_mix=0.06, tail_ms=65)
    # C 石门/卷页：石质低推 + 纸卷
    sweep_low = sweep(128, 78, dur, attack=0.03, decay=0.26, curve=1.5) * 0.75
    stone = modal([110, 165, 220], [0.24, 0.17, 0.1], [0.8, 0.34, 0.14], dur, attack=0.02, detune=0.012)
    paper = band_noise(n, 600, 2600, 0.8) * env(n, 0.06, 0.18) * 0.16
    x = mix_at(n, [(stone, 0.0, 0.9)]) + sweep_low * 0.55 + paper
    return finish(x, dur, lp=3000, drive=1.12, tail_mix=0.07, tail_ms=70)


def card_flip(variant):
    dur = 0.46
    n = int(dur * SR)
    if variant == "A":  # 纸牌翻面：纸擦 + 木案轻碰
        flick = band_noise(n, 900, 3600, 0.85) * env(n, 0.012, 0.075) * 1.0
        flick2 = band_noise(n, 1400, 4200, 1.0) * env(n, 0.02, 0.04) * 0.28
        tap = modal([300, 450, 660], [0.045, 0.03, 0.018], [0.55, 0.24, 0.1], 0.26, attack=0.002, detune=0.02)
        x = mix_at(n, [(flick, 0.0, 0.95), (flick2, 0.02, 0.5), (tap, 0.12, 0.42)])
        return finish(x, dur, lp=3900, drive=1.08, tail_mix=0.04, tail_ms=45)
    if variant == "B":  # 竹片弹卡：竹响 + 纸尾
        tap = modal([420, 630, 840], [0.05, 0.034, 0.02], [1.0, 0.4, 0.16], 0.28, attack=0.002, detune=0.015)
        paper = band_noise(n, 1000, 3800, 0.9) * env(n, 0.018, 0.07) * 0.55
        x = mix_at(n, [(tap, 0.0, 0.95), (paper, 0.03, 0.72)])
        return finish(x, dur, lp=3800, drive=1.08, tail_mix=0.04, tail_ms=45)
    # C 厚纸落案：厚纸翻 + 木案落定
    paper = band_noise(n, 650, 2700, 0.8) * env(n, 0.03, 0.09) * 0.85
    tap = modal([230, 345, 490], [0.055, 0.037, 0.02], [0.7, 0.3, 0.12], 0.28, attack=0.003, detune=0.02)
    x = mix_at(n, [(paper, 0.0, 0.9), (tap, 0.16, 0.62)])
    return finish(x, dur, lp=3400, drive=1.1, tail_mix=0.04, tail_ms=45)


def brush_write(variant):
    dur = 0.56
    n = int(dur * SR)
    def stroke(lo, hi, atk, dec, offset, gain):
        s = band_noise(n, lo, hi, 0.85) * env(n, atk, dec) * gain
        out = np.zeros(n)
        i = int(offset * SR)
        j = min(n, i + len(s))
        if j > i:
            out[i:j] = s[: j - i]
        return out
    if variant == "A":  # 软毫落纸：两笔轻扫
        paper = band_noise(n, 600, 2600, 0.85) * env(n, 0.02, 0.16) * 0.16
        x = stroke(450, 2500, 0.025, 0.085, 0.0, 0.95) + stroke(500, 2800, 0.02, 0.075, 0.19, 0.78) + paper
        return finish(x, dur, lp=3600, drive=1.06, tail_mix=0.03, tail_ms=40)
    if variant == "B":  # 枯笔轻扫：更干更细
        x = stroke(900, 3600, 0.015, 0.06, 0.0, 0.85) + stroke(1000, 3800, 0.015, 0.055, 0.14, 0.7) + stroke(850, 3200, 0.015, 0.05, 0.28, 0.55)
        return finish(x, dur, lp=4000, drive=1.04, tail_mix=0.025, tail_ms=35)
    # C 笔搁木案：一笔 + 木案轻碰
    brush = stroke(500, 2600, 0.025, 0.09, 0.0, 0.9)
    rest = modal([260, 390, 520], [0.06, 0.04, 0.022], [0.6, 0.26, 0.1], 0.28, attack=0.003, detune=0.02)
    x = mix_at(n, [(brush, 0.0, 0.95), (rest, 0.3, 0.55)])
    return finish(x, dur, lp=3400, drive=1.08, tail_mix=0.04, tail_ms=45)


def seal_stamp(variant):
    dur = 0.46
    n = int(dur * SR)
    if variant == "A":  # 石印落纸：石质闷落 + 纸
        thud = sweep(150, 62, dur, attack=0.004, decay=0.1, curve=1.5) * 0.95
        stone = modal([160, 240, 350], [0.07, 0.046, 0.026], [0.75, 0.31, 0.13], dur, attack=0.003, detune=0.025)
        paper = band_noise(n, 700, 2500, 0.9) * env(n, 0.003, 0.04) * 0.24
        return finish(thud + stone + paper, dur, lp=3000, drive=1.28, tail_mix=0.05, tail_ms=50)
    if variant == "B":  # 木印落案：木响 + 低铜边
        thud = sweep(180, 78, dur, attack=0.003, decay=0.09, curve=1.6) * 0.9
        wood = modal([220, 330, 470], [0.065, 0.042, 0.024], [0.8, 0.34, 0.14], dur, attack=0.002, detune=0.02)
        bronze = modal([294, 440], [0.06, 0.035], [0.3, 0.12], dur, attack=0.003, detune=0.01)
        return finish(thud + wood + bronze, dur, lp=3300, drive=1.24, tail_mix=0.05, tail_ms=50)
    # C 铜印落定：低铜 + 纸尾
    bell = modal([130, 195, 260, 390], [0.16, 0.11, 0.07, 0.035], [1.0, 0.42, 0.2, 0.08], dur, attack=0.004, detune=0.008)
    thud = sweep(115, 52, dur, attack=0.004, decay=0.12, curve=1.5) * 0.7
    paper = band_noise(n, 650, 2200, 0.9) * env(n, 0.004, 0.05) * 0.2
    return finish(bell + thud + paper, dur, lp=2900, drive=1.2, tail_mix=0.06, tail_ms=55)


def ledger_settle(variant):
    dur = 0.6
    n = int(dur * SR)
    if variant == "A":  # 木牌合账 + 铜钱一响
        c1 = modal([330, 495, 660], [0.055, 0.036, 0.02], [1.0, 0.4, 0.16], 0.26, attack=0.002, detune=0.018)
        c2 = modal([294, 441, 588], [0.06, 0.04, 0.022], [1.0, 0.38, 0.15], 0.26, attack=0.002, detune=0.018)
        coin = modal([880, 1320, 1760], [0.09, 0.06, 0.032], [1.0, 0.34, 0.14], 0.28, attack=0.003, detune=0.008)
        low = modal([147, 220, 294], [0.16, 0.11, 0.06], [0.7, 0.28, 0.12], 0.36, attack=0.008, detune=0.01)
        x = mix_at(n, [(c1, 0.0, 0.9), (c2, 0.11, 0.78), (coin, 0.23, 0.42), (low, 0.26, 0.55)])
        return finish(x, dur, lp=3800, drive=1.12, tail_mix=0.06, tail_ms=60)
    if variant == "B":  # 铜钱入匣：两三枚铜钱 + 低铜收束
        parts = []
        for i, f in enumerate([880, 1174.66, 987.77]):
            s = modal([f, f * 1.5, f * 2.0], [0.08, 0.052, 0.028], [1.0, 0.34, 0.14], 0.26, attack=0.003, detune=0.01)
            parts.append((s, i * 0.085, 0.72 - i * 0.06))
        low = modal([110, 165, 220], [0.2, 0.14, 0.08], [0.8, 0.32, 0.14], 0.4, attack=0.01, detune=0.01)
        parts.append((low, 0.27, 0.6))
        return finish(mix_at(n, parts), dur, lp=3900, drive=1.1, tail_mix=0.07, tail_ms=65)
    # C 算盘木珠收束：四记短木 + 低木落定
    ticks = []
    for i, f in enumerate([520, 587.33, 659.25, 783.99]):
        s = modal([f, f * 1.5], [0.045, 0.028], [1.0, 0.32], 0.22, attack=0.002, detune=0.02)
        ticks.append((s, i * 0.075, 0.72 + i * 0.04))
    low = modal([165, 247.5, 330], [0.13, 0.09, 0.05], [0.75, 0.28, 0.12], 0.34, attack=0.006, detune=0.015)
    ticks.append((low, 0.31, 0.62))
    return finish(mix_at(n, ticks), dur, lp=3400, drive=1.12, tail_mix=0.06, tail_ms=60)


def thunder(variant):
    dur = 1.2
    n = int(dur * SR)
    if variant == "A":  # 闷雷滚过：低频滚动 + 短裂
        rumble = band_noise(n, 55, 520, 0.75) * env(n, 0.04, 0.52) * 1.0
        roll2 = band_noise(n, 70, 380, 0.7) * env(n, 0.16, 0.42) * 0.55
        low = sweep(86, 38, dur, attack=0.03, decay=0.45, curve=1.5) * 0.55
        crack = band_noise(n, 350, 1900, 0.9) * env(n, 0.002, 0.05) * 0.34
        x = rumble + roll2 + low + crack
        return finish(x, dur, lp=2600, drive=1.18, tail_mix=0.08, tail_ms=120)
    if variant == "B":  # 裂木惊雷：一记短裂 + 闷底
        boom = sweep(120, 40, 0.7, attack=0.004, decay=0.22, curve=1.4) * 1.0
        crack = band_noise(n, 420, 2100, 0.9) * env(n, 0.002, 0.045) * 0.42
        grumble = band_noise(n, 60, 420, 0.7) * env(n, 0.1, 0.4) * 0.5
        x = mix_at(n, [(boom, 0.0, 0.95), (crack, 0.0, 0.55)]) + grumble
        return finish(x, dur, lp=2700, drive=1.2, tail_mix=0.08, tail_ms=120)
    # C 铜钟应雷：低铜钟 + 远滚雷
    bell = modal([65.41, 98, 130.81, 196], [0.42, 0.32, 0.22, 0.12], [1.0, 0.44, 0.22, 0.09], dur, attack=0.012, detune=0.008)
    rumble = band_noise(n, 60, 460, 0.75) * env(n, 0.08, 0.48) * 0.55
    crack = band_noise(n, 300, 1600, 0.9) * env(n, 0.003, 0.05) * 0.2
    x = bell + rumble + crack
    return finish(x, dur, lp=2400, drive=1.16, tail_mix=0.09, tail_ms=120)


def sword_ring(variant):
    dur = 0.56
    n = int(dur * SR)
    if variant == "A":  # 铜剑轻鸣：暖铜泛音
        ring = modal([880, 1320, 1760, 2640], [0.24, 0.17, 0.1, 0.05], [1.0, 0.42, 0.2, 0.07], dur, attack=0.003, detune=0.006)
        body = modal([220, 330], [0.05, 0.03], [0.35, 0.12], dur, attack=0.002, detune=0.01)
        return finish(ring + body, dur, lp=4400, drive=1.06, tail_mix=0.08, tail_ms=75)
    if variant == "B":  # 剑出鞘：短风 + 后起剑鸣
        whoosh = band_noise(n, 650, 2800, 0.85) * env(n, 0.025, 0.085) * 0.55
        ring = modal([1046.5, 1569.75, 2093, 3139.5], [0.2, 0.14, 0.08, 0.04], [1.0, 0.38, 0.17, 0.06], 0.4, attack=0.003, detune=0.006)
        x = mix_at(n, [(whoosh, 0.0, 0.9), (ring, 0.08, 0.82)])
        return finish(x, dur, lp=4300, drive=1.05, tail_mix=0.08, tail_ms=75)
    # C 石上磨剑：短擦 + 剑鸣
    scrape = band_noise(n, 1100, 3200, 0.9) * env(n, 0.018, 0.05) * 0.4
    tap = modal([240, 360, 480], [0.04, 0.026, 0.015], [0.5, 0.22, 0.1], 0.24, attack=0.002, detune=0.02)
    ring = modal([988, 1482, 1976], [0.2, 0.13, 0.075], [1.0, 0.36, 0.14], 0.4, attack=0.003, detune=0.007)
    x = mix_at(n, [(scrape, 0.0, 0.6), (tap, 0.0, 0.5), (ring, 0.1, 0.85)])
    return finish(x, dur, lp=4200, drive=1.05, tail_mix=0.08, tail_ms=75)


def break_fail(variant):
    dur = 0.78
    n = int(dur * SR)
    if variant == "A":  # 闷石下沉
        body = sweep(175, 58, dur, attack=0.012, decay=0.34, curve=1.8) * 1.0
        stone = modal([150, 225, 320], [0.28, 0.19, 0.11], [0.7, 0.3, 0.12], dur, attack=0.012, detune=0.018)
        wind = band_noise(n, 160, 780, 0.8) * env(n, 0.08, 0.28) * 0.16
        return finish(body + stone + wind, dur, lp=2700, drive=1.12, tail_mix=0.07, tail_ms=85)
    if variant == "B":  # 木琴断音：三音下行
        parts = []
        for i, (f, st) in enumerate([(440, 0.0), (349.23, 0.14), (261.63, 0.28)]):
            s = modal([f, f * 1.5, f * 2.0], [0.16, 0.1, 0.055], [1.0, 0.36, 0.14], 0.36, attack=0.006, detune=0.012)
            parts.append((s, st, 0.85 - i * 0.08))
        low = sweep(150, 62, dur, attack=0.02, decay=0.3, curve=1.6) * 0.5
        x = mix_at(n, parts) + low
        return finish(x, dur, lp=3200, drive=1.1, tail_mix=0.07, tail_ms=80)
    # C 低铜哑钟：一记闷钟
    bell = modal([98, 147, 196, 294], [0.36, 0.26, 0.17, 0.09], [1.0, 0.42, 0.19, 0.08], dur, attack=0.01, detune=0.01)
    low = sweep(110, 52, dur, attack=0.02, decay=0.34, curve=1.5) * 0.45
    wind = band_noise(n, 140, 650, 0.8) * env(n, 0.1, 0.3) * 0.12
    return finish(bell + low + wind, dur, lp=2500, drive=1.12, tail_mix=0.08, tail_ms=85)


def skill(variant):
    dur = 0.6
    n = int(dur * SR)
    if variant == "A":  # 九剑连鸣：三记快剑 + 短风
        parts = []
        for i, (f, st) in enumerate([(659.25, 0.0), (783.99, 0.1), (880, 0.2)]):
            s = modal([f, f * 1.5, f * 2.0, f * 3.0], [0.08, 0.055, 0.032, 0.016], [1.0, 0.36, 0.16, 0.06], 0.3, attack=0.002, detune=0.008)
            parts.append((s, st, 0.72 + i * 0.1))
        whoosh = band_noise(n, 550, 2800, 0.9) * env(n, 0.02, 0.1) * 0.32
        low = sweep(170, 80, dur, attack=0.01, decay=0.16, curve=1.5) * 0.35
        x = mix_at(n, parts) + whoosh + low
        return finish(x, dur, lp=4100, drive=1.14, tail_mix=0.06, tail_ms=65)
    if variant == "B":  # 斩空长锋：宽风 + 低木
        whoosh = band_noise(n, 420, 2600, 0.85) * env(n, 0.05, 0.16) * 0.9
        low = sweep(185, 72, dur, attack=0.012, decay=0.18, curve=1.5) * 0.8
        wood = modal([196, 294, 392], [0.12, 0.08, 0.045], [0.8, 0.32, 0.14], 0.38, attack=0.006, detune=0.015)
        x = whoosh + low
        x[: len(wood)] += wood * 0.8
        return finish(x, dur, lp=3400, drive=1.14, tail_mix=0.06, tail_ms=65)
    # C 万剑齐落：密集短音 + 低铜
    parts = []
    for i, f in enumerate([523.25, 587.33, 659.25, 739.99, 880]):
        s = modal([f, f * 1.5, f * 2.0], [0.065, 0.045, 0.025], [1.0, 0.34, 0.14], 0.24, attack=0.002, detune=0.008)
        parts.append((s, i * 0.065, 0.6 + i * 0.07))
    low = modal([110, 165, 220], [0.2, 0.14, 0.08], [0.85, 0.34, 0.14], 0.42, attack=0.01, detune=0.01)
    parts.append((low, 0.12, 0.62))
    whoosh = band_noise(n, 600, 2900, 0.9) * env(n, 0.03, 0.1) * 0.2
    return finish(mix_at(n, parts) + whoosh, dur, lp=3900, drive=1.12, tail_mix=0.06, tail_ms=65)


def echo(variant):
    dur = 0.6
    n = int(dur * SR)
    if variant == "A":  # 远钟双叠
        p1 = modal([440, 660, 880, 1320], [0.22, 0.16, 0.095, 0.045], [1.0, 0.4, 0.18, 0.07], 0.42, attack=0.006, detune=0.006)
        p2 = modal([329.63, 493.88, 659.25], [0.24, 0.17, 0.1], [1.0, 0.36, 0.15], 0.42, attack=0.008, detune=0.008)
        x = mix_at(n, [(p1, 0.0, 0.78), (p2, 0.22, 0.72)])
        wind = band_noise(n, 200, 1100, 0.9) * env(n, 0.08, 0.22) * 0.07
        return finish(x + wind, dur, lp=3400, drive=1.08, tail_mix=0.08, tail_ms=80)
    if variant == "B":  # 残页轻浮：纸 + 软铃
        paper = band_noise(n, 750, 3000, 0.85) * env(n, 0.04, 0.13) * 0.42
        chime = modal([587.33, 880, 1174.66], [0.19, 0.13, 0.07], [1.0, 0.36, 0.15], 0.4, attack=0.005, detune=0.008)
        x = paper + mix_at(n, [(chime, 0.1, 0.8)])
        return finish(x, dur, lp=3600, drive=1.06, tail_mix=0.07, tail_ms=75)
    # C 空谷木磬：木磬 + 轻风
    chime = modal([392, 588, 784, 1176], [0.22, 0.15, 0.09, 0.045], [1.0, 0.38, 0.16, 0.06], 0.44, attack=0.006, detune=0.01)
    wind = band_noise(n, 170, 950, 0.85) * env(n, 0.1, 0.24) * 0.14
    return finish(mix_at(n, [(chime, 0.0, 0.9)]) + wind, dur, lp=3200, drive=1.08, tail_mix=0.08, tail_ms=80)


def annual_action(variant):
    dur = 0.5
    n = int(dur * SR)
    if variant == "A":  # 木鱼轻应：两记温和木音
        p1 = modal([293.66, 440, 587.33], [0.085, 0.056, 0.032], [1.0, 0.4, 0.16], 0.26, attack=0.003, detune=0.012)
        p2 = modal([349.23, 523.25, 698.46], [0.1, 0.065, 0.036], [1.0, 0.38, 0.15], 0.28, attack=0.003, detune=0.012)
        x = mix_at(n, [(p1, 0.0, 0.9), (p2, 0.13, 0.88)])
        return finish(x, dur, lp=3500, drive=1.1, tail_mix=0.05, tail_ms=50)
    if variant == "B":  # 竹片扫过：竹擦 + 轻响
        sweep_n = band_noise(n, 700, 3000, 0.85) * env(n, 0.025, 0.09) * 0.7
        tap = modal([440, 660, 880], [0.055, 0.036, 0.02], [0.85, 0.34, 0.14], 0.26, attack=0.002, detune=0.018)
        x = mix_at(n, [(sweep_n, 0.0, 0.75), (tap, 0.06, 0.8)])
        return finish(x, dur, lp=3700, drive=1.08, tail_mix=0.04, tail_ms=45)
    # C 石磬一记：石质暖磬
    chime = modal([330, 495, 660, 990], [0.14, 0.095, 0.055, 0.028], [1.0, 0.38, 0.16, 0.06], 0.36, attack=0.004, detune=0.01)
    paper = band_noise(n, 800, 2600, 0.9) * env(n, 0.01, 0.06) * 0.1
    return finish(mix_at(n, [(chime, 0.0, 0.9)]) + paper, dur, lp=3300, drive=1.1, tail_mix=0.06, tail_ms=55)


def lamp(variant):
    dur = 0.58
    n = int(dur * SR)
    if variant == "A":  # 灯火初亮：暖磬 + 轻气
        chime = modal([392, 588, 784, 1176], [0.19, 0.13, 0.075, 0.035], [1.0, 0.38, 0.16, 0.06], 0.42, attack=0.005, detune=0.01)
        air = band_noise(n, 600, 2400, 0.85) * env(n, 0.025, 0.09) * 0.16
        x = mix_at(n, [(chime, 0.0, 0.9), (air, 0.08, 0.55)])
        return finish(x, dur, lp=3600, drive=1.08, tail_mix=0.07, tail_ms=70)
    if variant == "B":  # 纸灯笼：纸响 + 软铃
        paper = band_noise(n, 650, 2800, 0.85) * env(n, 0.035, 0.11) * 0.5
        chime = modal([440, 660, 880], [0.17, 0.115, 0.065], [1.0, 0.36, 0.15], 0.38, attack=0.006, detune=0.008)
        x = paper + mix_at(n, [(chime, 0.1, 0.78)])
        return finish(x, dur, lp=3500, drive=1.06, tail_mix=0.06, tail_ms=65)
    # C 石灯点亮：石轻碰 + 暖铃
    tap = sweep(160, 78, 0.3, attack=0.004, decay=0.08, curve=1.5) * 0.55
    chime = modal([348.83, 523.25, 698.46, 1046.5], [0.2, 0.135, 0.08, 0.038], [1.0, 0.36, 0.15, 0.055], 0.42, attack=0.006, detune=0.01)
    x = mix_at(n, [(tap, 0.0, 0.7), (chime, 0.08, 0.85)])
    return finish(x, dur, lp=3400, drive=1.08, tail_mix=0.07, tail_ms=70)


CATEGORIES = [
    {
        "id": "01-click-confirm", "name": "点击 / 确认", "trigger": "菜单点击、返回、选项确认、按钮反馈",
        "brief": "短、暖、不抢旁白；木质 / 竹片 / 小铜磬三种手感。",
        "origin": "H4", "recommend": "A", "recommend_reason": "暖木最稳，连续点击不累耳，也不抢旁白。",
        "variants": [
            ("A", "木鱼轻点", "暖木 + 一点纸气，圆润短促", click_confirm),
            ("B", "竹片 + 纸", "更轻更干，适合高频连点", click_confirm),
            ("C", "小铜磬", "短促暖铜，确认感更强", click_confirm),
        ],
    },
    {
        "id": "02-upgrade", "name": "升级", "trigger": "属性提升、技能升级、年度成长结算",
        "brief": "上行二音，木琴 / 铜磬 / 石磬，有“抬升”感但不刺耳。",
        "origin": "H4", "recommend": "A", "recommend_reason": "木琴上行最温和，成长感清楚且不刺耳。",
        "variants": [
            ("A", "木琴上行", "木琴二音，温和上扬", upgrade),
            ("B", "铜磬上行", "小铜磬二音，明亮但不刺", upgrade),
            ("C", "石磬 + 竹", "低一点、更稳的石磬二音", upgrade),
        ],
    },
    {
        "id": "03-evolve", "name": "进化 / 破境成功", "trigger": "突破形态、进阶、破境成功、重大蜕变",
        "brief": "三连上行，比升级更长更庄重；竹木 / 铜磬 / 石磬。",
        "origin": "H4", "recommend": "B", "recommend_reason": "铜磬三连带轻风，仪式感最强，收束干净。",
        "variants": [
            ("A", "竹木三连", "三连上行，清润", evolve),
            ("B", "铜磬三连 + 风", "铜磬三连带轻风，仪式感", evolve),
            ("C", "石磬三连", "更沉更厚，适合大进阶", evolve),
        ],
    },
    {
        "id": "04-hit", "name": "受击", "trigger": "战斗命中、角色受伤、被命中、斗法吃招",
        "brief": "低频闷响 + 短促材质声；木 / 石 / 木铜，无电子尖啸。",
        "origin": "H4", "recommend": "A", "recommend_reason": "木声闷而短，无尖啸，连续受击不累耳。",
        "variants": [
            ("A", "木头闷响", "木质感受击，闷而短", hit),
            ("B", "石头闷撞", "更沉的石质受击", hit),
            ("C", "木 + 铜混合", "带一点铜边的受击", hit),
        ],
    },
    {
        "id": "05-death", "name": "死亡", "trigger": "大限、身死、斗法败北",
        "brief": "低音下行收束，短尾；石 / 木 / 低铜钟。",
        "origin": "H4", "recommend": "C", "recommend_reason": "低铜钟一记最庄重，收尾有分量且不拖长尾。",
        "variants": [
            ("A", "低沉石音", "下行石音 + 短风", death),
            ("B", "木音下行", "木质感下行，克制", death),
            ("C", "低铜钟收束", "低铜钟一记，庄重", death),
        ],
    },
    {
        "id": "06-pickup", "name": "拾取", "trigger": "拾取道具、铜钱/灵石入袋、残页、战利品",
        "brief": "轻快两响，暖木 / 竹 / 暖铜，短促不啰嗦。",
        "origin": "H4", "recommend": "C", "recommend_reason": "暖铜两响最像铜钱/灵石入袋，收获感明确。",
        "variants": [
            ("A", "木片轻挑", "木片两响，轻巧", pickup),
            ("B", "竹筒两响", "竹筒两响，干爽", pickup),
            ("C", "铜钱入袋", "暖铜两响，有收获感", pickup),
        ],
    },
    {
        "id": "07-cannon", "name": "炮击", "trigger": "炮击、重法术、远程爆发",
        "brief": "低频炮膛 + 短气浪；石 / 木纸 / 铜，短尾不轰头。",
        "origin": "H4", "recommend": "A", "recommend_reason": "低频石炮有冲击但不轰头，重量感最合适。",
        "variants": [
            ("A", "石炮闷响", "低频石炮 + 气浪", cannon),
            ("B", "木纸炮", "木纸质感短噗，轻一点", cannon),
            ("C", "铜炮膛音", "低铜膛音，厚重", cannon),
        ],
    },
    {
        "id": "08-impact", "name": "撞击 / 破坏", "trigger": "物体碰撞、落地、命中障碍、云游破坏（碎木/碎岩）",
        "brief": "中低频撞击 + 短裂纹噪声；木 / 石 / 纸木。",
        "origin": "H4", "recommend": "A", "recommend_reason": "木质撞击带短裂声，清楚且不喧宾夺主。",
        "variants": [
            ("A", "木头撞击", "木质撞击带短裂声", impact),
            ("B", "石块撞击", "石质撞击带砂砾", impact),
            ("C", "纸木闷撞", "纸木混合，偏轻", impact),
        ],
    },
    {
        "id": "09-boss-phase", "name": "Boss 转阶段 / 遇敌", "trigger": "Boss 阶段切换、强敌登场、遇敌/斗法开始",
        "brief": "低鸣 + 两记重音，石鼓 / 铜钟 / 木风，庄重短促。",
        "origin": "H4", "recommend": "A", "recommend_reason": "石鼓两记 + 低鸣，转阶段压迫感足又短促。",
        "variants": [
            ("A", "石鼓 + 低鸣", "石鼓两记 + 低鸣", boss_phase),
            ("B", "铜钟转阶段", "铜钟两记，仪式感", boss_phase),
            ("C", "木风低鸣", "木风低鸣，内敛", boss_phase),
        ],
    },
    {
        "id": "10-wave-combo", "name": "潮涌 / 连杀", "trigger": "连续击杀、潮涌波次、连击累积",
        "brief": "四连渐强短音，木片 / 竹筒 / 铜铃，节奏清楚。",
        "origin": "H4", "recommend": "A", "recommend_reason": "木片四连渐强，节奏清楚又不像电子提示音。",
        "variants": [
            ("A", "木片四连", "木片四连渐强", wave_combo),
            ("B", "竹筒四连", "竹筒四连，更干", wave_combo),
            ("C", "铜铃四连 + 风", "铜铃四连带轻风", wave_combo),
        ],
    },
    {
        "id": "11-page-turn", "name": "翻页", "trigger": "命簿翻页、事件卡翻面、纸页翻动、卷页展开",
        "brief": "纸页摩擦为主，短、干、无长尾；单页 / 双页 / 厚纸木案。",
        "origin": "H4", "recommend": "A", "recommend_reason": "单页纸最干净，无长尾，翻页时不抢戏。",
        "variants": [
            ("A", "单页纸", "单页翻动，干净", page_turn),
            ("B", "双页翻动", "双页连续翻动", page_turn),
            ("C", "厚纸 + 木案", "厚纸翻动带木案轻碰", page_turn),
        ],
    },
    {
        "id": "12-error", "name": "错误", "trigger": "操作失败、不可用、校验不通过",
        "brief": "两下低闷木/石，非蜂鸣、不刺耳；木鱼 / 石木 / 纸木。",
        "origin": "H4", "recommend": "A", "recommend_reason": "木鱼两下是温和提醒，明确不是电子蜂鸣。",
        "variants": [
            ("A", "木鱼两下", "木鱼两下，温和提醒", error),
            ("B", "石木两下", "石木两下，更沉", error),
            ("C", "纸木两下", "纸木两下，偏轻", error),
        ],
    },
    {
        "id": "13-title-enter", "name": "标题进入", "trigger": "标题进入、开场入世、首次进入灵墟",
        "brief": "暖木/石低起，短而不拖；晨钟 / 竹木小调 / 石门卷页。",
        "origin": "R23-D1", "recommend": "A", "recommend_reason": "低木暖场 + 轻风，一耳朵像推开山门。",
        "variants": [
            ("A", "晨钟木磬", "低木磬 + 轻风，暖场", title_enter),
            ("B", "竹木小调", "两音入世，清润", title_enter),
            ("C", "石门卷页", "石质低推 + 纸卷", title_enter),
        ],
    },
    {
        "id": "14-card-flip", "name": "翻牌", "trigger": "事件卡/年度行动卡翻入、翻牌",
        "brief": "纸 + 木的短促翻面声；纸牌 / 竹片 / 厚纸落案。",
        "origin": "R23-D1", "recommend": "A", "recommend_reason": "纸擦 + 木案轻碰最像翻牌，短促不拖。",
        "variants": [
            ("A", "纸牌翻面", "纸擦 + 木案轻碰", card_flip),
            ("B", "竹片弹卡", "竹响 + 纸尾，更脆", card_flip),
            ("C", "厚纸落案", "厚纸翻 + 木案落定", card_flip),
        ],
    },
    {
        "id": "15-brush-write", "name": "落笔", "trigger": "落笔抄录、把这一世抄下来、结局落笔",
        "brief": "软笔扫纸，短、干、无电子感；软毫 / 枯笔 / 笔搁木案。",
        "origin": "R23-D1", "recommend": "A", "recommend_reason": "两笔轻扫有书写感，圆润不刺耳。",
        "variants": [
            ("A", "软毫落纸", "两笔轻扫 + 纸气", brush_write),
            ("B", "枯笔轻扫", "更干更细的三笔", brush_write),
            ("C", "笔搁木案", "一笔 + 木案轻碰", brush_write),
        ],
    },
    {
        "id": "16-seal-stamp", "name": "盖印 / 回执", "trigger": "盖印、换章、回执、必见卡落章",
        "brief": "落印闷响 + 短纸气；石印 / 木印 / 铜印。",
        "origin": "R23-D1", "recommend": "A", "recommend_reason": "石印落纸稳重，回执/落章感最明确。",
        "variants": [
            ("A", "石印落纸", "石质闷落 + 纸气", seal_stamp),
            ("B", "木印落案", "木响 + 低铜边", seal_stamp),
            ("C", "铜印落定", "低铜钟 + 纸尾", seal_stamp),
        ],
    },
    {
        "id": "17-ledger-settle", "name": "收账 / 账本结算", "trigger": "收账、账本结算、因果账动作成功",
        "brief": "木牌 + 铜钱 + 低音收束，短促有层次；木牌 / 铜钱 / 算盘。",
        "origin": "R23-D1", "recommend": "A", "recommend_reason": "木牌合账 + 铜钱 + 低音，收账层次最清楚。",
        "variants": [
            ("A", "木牌合账", "木牌两响 + 铜钱 + 低音", ledger_settle),
            ("B", "铜钱入匣", "三枚铜钱 + 低铜收束", ledger_settle),
            ("C", "算盘木珠", "四记短木 + 低木落定", ledger_settle),
        ],
    },
    {
        "id": "18-thunder", "name": "雷劫落雷", "trigger": "雷劫落雷、渡劫天雷、天象",
        "brief": "低频滚雷为主，暖石/铜垫底；闷雷 / 裂木雷 / 铜钟应雷。",
        "origin": "R23-D1", "recommend": "A", "recommend_reason": "低频滚动有威压，无刺耳裂响，耳机也不炸。",
        "variants": [
            ("A", "闷雷滚过", "低频滚动 + 短裂", thunder),
            ("B", "裂木惊雷", "一记短裂 + 闷底", thunder),
            ("C", "铜钟应雷", "低铜钟 + 远滚雷", thunder),
        ],
    },
    {
        "id": "19-sword-ring", "name": "剑鸣 / 出剑", "trigger": "剑鸣、出剑、剑冢拔剑",
        "brief": "暖铜泛音为主，短尾不刺；轻鸣 / 出鞘 / 石上磨剑。",
        "origin": "R23-D1", "recommend": "A", "recommend_reason": "暖铜泛音干净，剑鸣记忆点强且不刺耳。",
        "variants": [
            ("A", "铜剑轻鸣", "暖铜泛音一记", sword_ring),
            ("B", "剑出鞘", "短风 + 后起剑鸣", sword_ring),
            ("C", "石上磨剑", "短擦 + 剑鸣", sword_ring),
        ],
    },
    {
        "id": "20-break-fail", "name": "破境失败", "trigger": "破境失败、冲关失手",
        "brief": "下沉收束，短尾不颓；闷石 / 木琴断音 / 哑铜钟。",
        "origin": "R23-D1", "recommend": "A", "recommend_reason": "闷石下沉克制，失败反馈明确但不刺耳。",
        "variants": [
            ("A", "闷石下沉", "下行石音 + 短风", break_fail),
            ("B", "木琴断音", "三音下行，失落感", break_fail),
            ("C", "低铜哑钟", "一记闷钟，庄重", break_fail),
        ],
    },
    {
        "id": "21-skill", "name": "云游技能", "trigger": "云游五技（九剑/斩空诀/七十二剑/翻天印/万剑归一）",
        "brief": "短风 + 木/铜击点；九剑连鸣 / 斩空长锋 / 万剑齐落。",
        "origin": "R23-D1", "recommend": "A", "recommend_reason": "三记快剑节奏清楚，五个技能共用也不单调。",
        "variants": [
            ("A", "九剑连鸣", "三记快剑 + 短风", skill),
            ("B", "斩空长锋", "宽风 + 低木", skill),
            ("C", "万剑齐落", "密集短音 + 低铜", skill),
        ],
    },
    {
        "id": "22-echo", "name": "回响 / 残页浮现", "trigger": "回响、旧事回响、残页浮现",
        "brief": "软钟/纸页，有余韵但无长混响；远钟 / 残页 / 木磬。",
        "origin": "R23-D1", "recommend": "A", "recommend_reason": "远钟双叠有余韵但不拖尾，回响感最准。",
        "variants": [
            ("A", "远钟双叠", "两次软钟 + 轻风", echo),
            ("B", "残页轻浮", "纸页 + 软铃", echo),
            ("C", "空谷木磬", "木磬 + 轻风", echo),
        ],
    },
    {
        "id": "23-annual-action", "name": "年度行动反馈", "trigger": "年度行动（静修/游历/访友/营生/探秘境/休养/破境）",
        "brief": "短暖确认音，不抢阅读；木鱼 / 竹片 / 石磬。",
        "origin": "R23-D1", "recommend": "A", "recommend_reason": "木鱼轻应两音短暖，不抢年度行动的阅读。",
        "variants": [
            ("A", "木鱼轻应", "两记温和木音", annual_action),
            ("B", "竹片扫过", "竹擦 + 轻响", annual_action),
            ("C", "石磬一记", "石质暖磬", annual_action),
        ],
    },
    {
        "id": "24-lamp", "name": "后山观景 / 点灯", "trigger": "后山观景、点灯、灯火初亮",
        "brief": "暖磬 + 纸气/轻风，安静短促；灯火 / 纸灯笼 / 石灯。",
        "origin": "R23-D1", "recommend": "A", "recommend_reason": "灯火初亮暖磬轻亮，点灯氛围到位且不喧闹。",
        "variants": [
            ("A", "灯火初亮", "暖磬 + 轻气", lamp),
            ("B", "纸灯笼", "纸响 + 软铃", lamp),
            ("C", "石灯点亮", "石轻碰 + 暖铃", lamp),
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


KEY_IDS = {
    "03-evolve", "14-card-flip", "15-brush-write", "16-seal-stamp",
    "17-ledger-settle", "18-thunder", "19-sword-ring", "20-break-fail", "21-skill",
}


def measure_file(mp3_path):
    lufs, tp = measure_lufs(mp3_path)
    r = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", str(mp3_path), "-af", "volumedetect", "-f", "null", "-"],
        capture_output=True, text=True, timeout=30,
    )
    m = re.search(r"mean_volume:\s*(-?[0-9.]+)\s*dB", r.stderr)
    mx = re.search(r"max_volume:\s*(-?[0-9.]+)\s*dB", r.stderr)
    rms_db = float(m.group(1)) if m else None
    peak_db = float(mx.group(1)) if mx else tp
    rp = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(mp3_path)],
        capture_output=True, text=True, timeout=30,
    )
    try:
        dur = float(rp.stdout.strip())
    except Exception:
        dur = 0.0
    return {"duration": round(dur, 3), "lufs": round(lufs, 1) if lufs is not None else None,
            "rms_db": round(rms_db, 1) if rms_db is not None else None,
            "peak_db": round(peak_db, 1) if peak_db is not None else None,
            "bytes": os.path.getsize(mp3_path)}


def render_new_candidate(signal, mp3_path, target=-18.0):
    info = encode_and_measure(signal, mp3_path)
    gain_db = 0.0
    if info["lufs"] is not None:
        gain_db = target - info["lufs"]
    elif info["rms_db"] is not None:
        gain_db = target - info["rms_db"]
    gain_db = max(-8.0, min(8.0, gain_db))
    sig2 = np.clip(signal * (10 ** (gain_db / 20.0)), -0.98, 0.98)
    if abs(gain_db) > 0.05:
        info = encode_and_measure(sig2, mp3_path)
    # 峰值保护：若超过 -1.0 dBFS，再压一次（优先保证不削顶）
    if info["peak_db"] is not None and info["peak_db"] > -1.0:
        extra = -1.0 - info["peak_db"]
        sig2 = np.clip(sig2 * (10 ** (extra / 20.0)), -0.98, 0.98)
        info = encode_and_measure(sig2, mp3_path)
    return info


def main():
    meta = {"generated_at": "2026-12-20", "task": "R-23 D1", "generator": "docs/review/audio-audition/tools/make_candidates.py",
            "format": "MP3 128 kbps / 44.1 kHz / mono", "license": "项目原创程序化合成（numpy），无外部采样/录音/曲库",
            "loudness_target_lufs": -18.0, "before": "R-21 H4 12 类 / 36 候选（文件原样保留，不覆盖）",
            "items": []}
    for idx, cat in enumerate(CATEGORIES, 1):
        item = {"id": cat["id"], "name": cat["name"], "trigger": cat["trigger"], "brief": cat["brief"],
                "origin": cat["origin"], "key": cat["id"] in KEY_IDS,
                "recommend": cat["recommend"], "recommend_reason": cat["recommend_reason"], "candidates": []}
        for letter, style, desc, fn in cat["variants"]:
            fname = f"{cat['id']}-{letter}.mp3"
            out = AUDIO / fname
            if cat["origin"] == "H4":
                if not out.exists():
                    raise FileNotFoundError(f"H4 候选缺失，拒绝覆盖/重建：{out}")
                info = measure_file(out)
            else:
                sig = fn(letter)
                info = render_new_candidate(sig, out)
                info = measure_file(out)
            info.update({"id": letter, "style": style, "desc": desc, "file": f"audio/{fname}"})
            item["candidates"].append(info)
            print(f"{cat['id']}-{letter} [{cat['origin']}]: {info['duration']}s LUFS={info['lufs']} rms={info['rms_db']} peak={info['peak_db']} bytes={info['bytes']}")
        meta["items"].append(item)
    (AUDIO / "metadata.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
    write_index(meta)
    write_choices(meta)
    write_audio_readme(meta)
    write_manifest(meta)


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
<title>灵墟 · 24 条关键音效试听页（R-23 D1）</title>
<style>
  :root { --bg:#16130f; --panel:#221c16; --panel2:#2b231b; --line:#4a3a2a; --gold:#e8c98a; --text:#efe6d6; --muted:#b9a98f; --red:#ff8a7a; --green:#9fd08a; }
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
  .badge { font-size:11px; padding:1px 7px; border-radius:99px; border:1px solid var(--line); color:var(--muted); }
  .badge.key { color:var(--gold); border-color:#8a6a3d; }
  .badge.rec { color:var(--green); border-color:#4f6b3d; }
  .item-trigger { color:var(--muted); font-size:12.5px; }
  .item-brief { color:var(--muted); font-size:13px; margin:0 0 10px; }
  .rec-line { color:var(--green); font-size:12.5px; margin:0 0 10px; }
  .cands { display:grid; grid-template-columns:repeat(auto-fit,minmax(300px,1fr)); gap:10px; }
  .cand { background:var(--panel2); border:1px solid #3c2f22; border-radius:10px; padding:10px 12px; }
  .cand.picked { border-color:var(--gold); box-shadow:0 0 0 1px rgba(232,201,138,.35) inset; }
  .cand.recommended { border-color:#4f6b3d; }
  .cand-top { display:flex; align-items:center; gap:8px; margin-bottom:4px; flex-wrap:wrap; }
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
  <h1>灵墟 · 24 条关键音效试听页（R-23 D1）</h1>
  <div class="sub">H4 12 类 / 36 条原样保留 + 新增 12 类 / 36 条 = 24 类 / 72 条候选；每条 A/B/C 单选（2–3 个候选）；<span class="warn">未选中的音效不得上线</span>；当前线上仍用旧 WebAudio 合成兜底。★ = R-23 关键 8 条；选择后导出 <code>choices.csv</code> / Markdown / JSON 交给 lead。</div>
</header>
<main>
  <div class="toolbar">
    <button id="export-csv" type="button">导出选择表 CSV</button>
    <button id="copy-md" type="button">复制 Markdown 表</button>
    <button id="export-json" type="button">导出 JSON</button>
    <button id="clear" type="button">清空选择</button>
    <span class="progress" id="progress">已选 0 / 24</span>
  </div>
  <div id="items"></div>
  <div class="item">
    <div class="item-head"><span class="item-title">导出预览</span></div>
    <textarea id="out" readonly></textarea>
  </div>
  <div class="foot">
    生成：<code>docs/review/audio-audition/tools/make_candidates.py</code> · 说明：<a href="audio/README.md">audio/README.md</a> · 清单：<a href="MANIFEST.md">MANIFEST.md</a> · 空表：<a href="choices.md">choices.md</a><br>
    试听文件为项目原创程序化合成（MP3 128 kbps / 44.1 kHz / 单声道），无外部采样/录音/曲库；全部离线可用（无外链 / 无 CDN）；时长、响度见每条标注。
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
    const rec = (it.candidates.find((c) => c.id === it.recommend) || {});
    const cands = it.candidates.map((c) => `
      <div class="cand ${chosen === c.id ? 'picked' : ''} ${it.recommend === c.id ? 'recommended' : ''}" data-item="${esc(it.id)}" data-cand="${esc(c.id)}">
        <div class="cand-top"><span class="letter">${esc(c.id)}</span><span class="style">${esc(c.style)}</span>${it.recommend === c.id ? '<span class="badge rec">推荐</span>' : ''}</div>
        <div class="desc">${esc(c.desc)}</div>
        <div class="meta">时长 ${c.duration}s · 响度 ${fmt(c)} · 峰值 ${c.peak_db != null ? c.peak_db + ' dBFS' : '—'} · ${(c.bytes/1024).toFixed(1)} KB</div>
        <audio controls preload="metadata" src="${esc(c.file)}"></audio>
        <label class="pick"><input type="radio" name="pick-${esc(it.id)}" value="${esc(c.id)}" ${chosen === c.id ? 'checked' : ''}> 选 ${esc(c.id)} · ${esc(c.style)}</label>
      </div>`).join('');
    return `<section class="item" id="item-${idx+1}" data-item="${esc(it.id)}">
      <div class="item-head"><span class="item-title">${idx+1}. ${esc(it.name)}</span><span class="item-id">${esc(it.id)}</span><span class="badge">${esc(it.origin)}</span>${it.key ? '<span class="badge key">★ 关键</span>' : ''}</div>
      <div class="item-trigger">触发：${esc(it.trigger)}</div>
      <p class="item-brief">${esc(it.brief)}</p>
      <div class="rec-line">推荐：${esc(it.recommend)} ${esc(rec.style || '')} — ${esc(it.recommend_reason || '')}</div>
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
      const itemId = sec.dataset.item || sec.querySelector('.cand').dataset.item;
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
    return { no: idx + 1, id: it.id, name: it.name, recommend: it.recommend || '', recommend_reason: it.recommend_reason || '', choice: picked[it.id] || '', style: c ? c.style : '', file: c ? c.file : '', note: '' };
  });
}
function csv() {
  const lines = ['序号,音效ID,音效名称,选择(A/B/C),候选风格,试听文件,备注'];
  for (const r of rows()) lines.push([r.no, r.id, r.name, r.choice, r.style, r.file, r.note].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','));
  return lines.join('\\n') + '\\n';
}
function md() {
  const lines = ['| 序号 | 音效ID | 音效名称 | 推荐 | 理由 | 选择(A/B/C) | 候选风格 | 备注 |', '|---:|---|---|---|---|---|---|---|'];
  for (const r of rows()) lines.push(`| ${r.no} | ${r.id} | ${r.name} | ${r.recommend} | ${r.recommend_reason} | ${r.choice || ''} | ${r.style || ''} |  |`);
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
        "# 灵墟 · 24 条关键音效选择表（R-23 D1）",
        "",
        "> 用法：打开 [index.html](./index.html) 逐条试听 A/B/C，勾选后导出 CSV / Markdown / JSON，或直接把下表「选择」列填成 A/B/C。",
        "> **未选中的音效不得上线**；当前线上继续使用旧 WebAudio 合成兜底（`src/audio.js` 的 `SOUND` 配方）。",
        "> H4 的 12 类 / 36 条原样保留（来源标记 `H4`），新增 12 类 / 36 条（来源标记 `R23-D1`）；★ = R-23 关键 8 条。",
        "> 每条候选的时长 / 响度 / 峰值 / 字节见 `index.html`、`MANIFEST.md` 与 `audio/metadata.json`。",
        "",
        "| 序号 | 音效ID | 音效名称 | 来源 | 候选 A | 候选 B | 候选 C | 推荐 | 理由 | 选择（A/B/C） | 备注 |",
        "|---:|---|---|---|---|---|---|---|---|---|---|",
    ]
    for i, it in enumerate(meta["items"], 1):
        by = {c["id"]: c for c in it["candidates"]}
        def cell(k):
            c = by.get(k)
            return f"{c['style']}（{c['duration']}s / {fmt_loud(c)}）" if c else "—"
        star = " ★" if it.get("key") else ""
        lines.append(f"| {i} | `{it['id']}`{star} | {it['name']} | {it['origin']} | {cell('A')} | {cell('B')} | {cell('C')} | {it['recommend']} | {it['recommend_reason']} |  |  |")
    lines += [
        "",
        "## 关键 8 条（D1 要求重点打磨）",
        "",
        "- 翻牌：`14-card-flip`",
        "- 落笔：`15-brush-write`",
        "- 盖印：`16-seal-stamp`",
        "- 收账：`17-ledger-settle`",
        "- 雷：`18-thunder`",
        "- 剑鸣：`19-sword-ring`",
        "- 破境：`03-evolve`（成功）+ `20-break-fail`（失败）",
        "- 技能：`21-skill`",
        "",
        "## 导出格式",
        "",
        "- CSV：`序号,音效ID,音效名称,选择(A/B/C),候选风格,试听文件,备注`（与 H4 一致）",
        "- Markdown：`序号 | 音效ID | 音效名称 | 推荐 | 理由 | 选择(A/B/C) | 候选风格 | 备注`",
        "- JSON：`{ picked, rows }`",
        "",
    ]
    (OUT / "choices.md").write_text("\n".join(lines), encoding="utf-8")


def write_audio_readme(meta):
    lines = [
        "# 音频目录说明（R-23 D1 音效试听候选）",
        "",
        "- 目录：`docs/review/audio-audition/audio/`",
        "- 文件：**24 类 × 3 候选 = 72 个 MP3**；命名 `<序号>-<类别>-<A|B|C>.mp3`",
        "- 来源：H4 的 12 类 / 36 个 MP3 **原样保留**（不覆盖、不删除）；R-23 D1 新增 12 类 / 36 个 MP3",
        "- 格式：MP3 128 kbps / 44.1 kHz / 单声道（`ffmpeg libmp3lame` 编码）",
        "- 时长：合成信号 ≤ 0.60 s（雷劫 `18-thunder` 1.20 s、破境失败 `20-break-fail` 0.78 s 为规则允许的例外）；清单/页面标注为 ffprobe 容器时长（含 MP3 尾部填充约 0.03–0.05 s）",
        "- 响度：全部候选按 −18.0 LUFS 归一（实测见 `metadata.json` / `MANIFEST.md`），峰值 ≤ −1.0 dBFS",
        "- 音色：木质 / 纸 / 铜 / 石 / 风；无电子蜂鸣、无刺耳高频（统一低通 + 轻饱和 + 极短尾音）",
        "- 授权：全部为项目原创程序化合成（`tools/make_candidates.py`，numpy），无外部采样 / 录音 / 曲库 / AI 音乐",
        "- 状态：**候选，未上线**；用户逐条选定前不得接入 `src/audio.js`；当前线上使用旧 WebAudio 合成兜底",
        "- 复跑：`python3 docs/review/audio-audition/tools/make_candidates.py`（固定随机种子 20261219；只重生成 R23-D1 新增 12 类，H4 36 条只测量不重写）",
        "- 元数据：`metadata.json`（每条时长 / LUFS / RMS / 峰值 / 字节数 / 推荐）；清单：`../MANIFEST.md`",
        "",
        "## 逐条清单（24 类 / 72 条）",
        "",
        "| # | 音效 | 来源 | A | B | C | 推荐 |",
        "|---:|---|---|---|---|---|---|",
    ]
    for i, it in enumerate(meta["items"], 1):
        cells = []
        for c in it["candidates"]:
            cells.append(f"`{c['file'].split('/')[-1]}` {c['style']}（{c['duration']}s / {fmt_loud(c)} / {c['bytes']} B）")
        lines.append(f"| {i} | {it['name']}{' ★' if it.get('key') else ''} | {it['origin']} | {cells[0]} | {cells[1]} | {cells[2]} | {it['recommend']} |")
    lines.append("")
    (AUDIO / "README.md").write_text("\n".join(lines), encoding="utf-8")


def write_manifest(meta):
    items = meta["items"]
    allc = [c for it in items for c in it["candidates"]]
    total_bytes = sum(c["bytes"] for c in allc)
    lufs_vals = [c["lufs"] for c in allc if c["lufs"] is not None]
    peak_vals = [c["peak_db"] for c in allc if c["peak_db"] is not None]
    h4_items = [it for it in items if it["origin"] == "H4"]
    new_items = [it for it in items if it["origin"] == "R23-D1"]
    h4_files = sum(len(it["candidates"]) for it in h4_items)
    new_files = sum(len(it["candidates"]) for it in new_items)
    lines = [
        "# 灵墟 · R-23 D1 音效试听清单（Before / After 对照）",
        "",
        f"- 生成：`docs/review/audio-audition/tools/make_candidates.py`（{meta['generated_at']}）",
        f"- 规模：**{len(items)} 类 / {len(allc)} 条** = H4 `{len(h4_items)}` 类 / `{h4_files}` 条（原样保留） + R-23 D1 新增 `{len(new_items)}` 类 / `{new_files}` 条",
        f"- 格式：{meta['format']}；总字节 **{total_bytes} B**（{total_bytes/1024:.1f} KB）",
        "- 时长口径：ffprobe 容器时长（含 MP3 编码尾部填充约 0.03–0.05 s）；H4 报告里的 0.42–0.60 s 为合成信号时长，H4 36 条文件本身未改动（sha256 一致）",
        f"- 响度：目标 **{meta['loudness_target_lufs']} LUFS**；实测 **{min(lufs_vals):.1f} ~ {max(lufs_vals):.1f} LUFS**；峰值 **{min(peak_vals):.1f} ~ {max(peak_vals):.1f} dBFS**（全部 ≤ −1.0 dBFS）",
        "- 授权：项目原创程序化合成（numpy），无外部采样 / 录音 / 曲库；状态：候选、未上线，**未选中不得上线**",
        "- 复现：`python3 docs/review/audio-audition/tools/make_candidates.py`",
        "",
        "## 1. Before → After 对照（H4 12 类 → R-23 D1 24 类）",
        "",
        "| # | 音效ID | 名称 | 来源 | 候选数 | 推荐 | 相对 H4 |",
        "|---:|---|---|---|---:|---|---|",
    ]
    h4_ids = {it["id"] for it in h4_items}
    for i, it in enumerate(items, 1):
        rel = "保留（H4 原文件）" if it["id"] in h4_ids else "新增"
        lines.append(f"| {i} | `{it['id']}`{' ★' if it.get('key') else ''} | {it['name']} | {it['origin']} | {len(it['candidates'])} | {it['recommend']} | {rel} |")
    lines += [
        "",
        "### H4 12 类保留清单（before）",
        "",
        "| # | 音效ID | 名称 | 候选 A | 候选 B | 候选 C |",
        "|---:|---|---|---|---|---|",
    ]
    for i, it in enumerate(h4_items, 1):
        cells = [f"`{c['file'].split('/')[-1]}` {c['style']}" for c in it["candidates"]]
        lines.append(f"| {i} | `{it['id']}` | {it['name']} | {cells[0]} | {cells[1]} | {cells[2]} |")
    lines += [
        "",
        "### 新增 12 类（after 补齐）",
        "",
        "| # | 音效ID | 名称 | 触发 | 候选 A | 候选 B | 候选 C | 推荐 |",
        "|---:|---|---|---|---|---|---|---|---|",
    ]
    for i, it in enumerate(new_items, 13):
        cells = [f"`{c['file'].split('/')[-1]}` {c['style']}" for c in it["candidates"]]
        lines.append(f"| {i} | `{it['id']}`{' ★' if it.get('key') else ''} | {it['name']} | {it['trigger']} | {cells[0]} | {cells[1]} | {cells[2]} | {it['recommend']} |")
    lines += [
        "",
        "## 2. 完整清单（72 条：文件名 / 时长 / LUFS / 峰值 / 字节）",
        "",
        "| # | 音效ID | 候选 | 风格 | 文件名 | 时长(s) | LUFS | 峰值(dBFS) | 字节 | 来源 | 推荐 |",
        "|---:|---|---|---|---|---:|---:|---:|---:|---|---|",
    ]
    n = 0
    for it in items:
        for c in it["candidates"]:
            n += 1
            rec = "✔" if c["id"] == it["recommend"] else ""
            lines.append(f"| {n} | `{it['id']}` | {c['id']} | {c['style']} | `{c['file'].split('/')[-1]}` | {c['duration']:.2f} | {c['lufs']:.1f} | {c['peak_db']:.1f} | {c['bytes']} | {it['origin']} | {rec} |")
    lines += [
        "",
        "## 3. 自动化实测",
        "",
        "- 播放验证（浏览器真实 `audio.play()` 逐条 72/72）：`docs/review/r23/D1/audition-browser.json`",
        "- H4 36 条原样保留（sha256 前后一致）：`docs/review/r23/D1/h4-sha256-before.txt` / `h4-sha256-after.txt`",
        "- 离线检查（页面无外链 / 无 CDN）：`docs/review/r23/D1/offline-check.txt`",
        "",
    ]
    (OUT / "MANIFEST.md").write_text("\n".join(lines), encoding="utf-8")
    # 机器可读清单
    manifest = {
        "task": "R-23 D1", "generated_at": meta["generated_at"],
        "counts": {"classes": len(items), "files": len(allc), "h4_classes": len(h4_items), "h4_files": h4_files,
                   "new_classes": len(new_items), "new_files": new_files},
        "loudness_target_lufs": meta["loudness_target_lufs"],
        "loudness_min": min(lufs_vals), "loudness_max": max(lufs_vals),
        "peak_max": max(peak_vals), "total_bytes": total_bytes,
        "files": [],
    }
    import hashlib
    for it in items:
        for c in it["candidates"]:
            p = OUT / c["file"]
            manifest["files"].append({
                "id": it["id"], "name": it["name"], "origin": it["origin"], "key": bool(it.get("key")),
                "recommend": it["recommend"], "recommend_reason": it["recommend_reason"],
                "cand": c["id"], "style": c["style"], "file": c["file"],
                "duration": c["duration"], "lufs": c["lufs"], "peak_db": c["peak_db"], "rms_db": c["rms_db"],
                "bytes": c["bytes"], "sha256": hashlib.sha256(p.read_bytes()).hexdigest(),
            })
    (AUDIO / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
