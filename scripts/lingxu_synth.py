# -*- coding: utf-8 -*-
"""《灵墟》程序化音乐合成共用库（W7-C1 主题曲 + W7-C2 场景 BGM）。

原创 / 无外部采样：只使用代码生成的正弦、噪声、FFT 滤波、环形卷积与固定随机种子。
C1《入墟》与 C2 四首场景 BGM 共用同一套音色、混音、响度校准与 Ogg 编码流程。
"""
import re
import subprocess
import wave

import numpy as np

SR = 44100
BPM = 60.0
BEAT = 60.0 / BPM

# D 宫五声：D E F# A B
NOTE = {
    'D2': 73.4162, 'A2': 110.0000, 'B2': 123.4708,
    'D3': 146.8324, 'E3': 164.8138, 'F#3': 184.9972, 'A3': 220.0000, 'B3': 246.9417,
    'D4': 293.6648, 'E4': 329.6276, 'F#4': 369.9944, 'A4': 440.0000, 'B4': 493.8833,
    'D5': 587.3295, 'E5': 659.2551, 'F#5': 739.9888, 'A5': 880.0000,
}

rng = np.random.default_rng(20261218)


def seed(value):
    """重置全局随机种子（每个曲目固定种子，输出可复现）。"""
    global rng
    rng = np.random.default_rng(value)


def add_wrap(buf, sig, start_sec, gain=1.0):
    """把 sig 环形叠加到 buf（模 L），保证循环点连续。"""
    n = len(sig)
    if n <= 0:
        return
    s = int(round(start_sec * SR)) % len(buf)
    sig = sig * gain
    first = min(n, len(buf) - s)
    buf[s:s + first] += sig[:first]
    pos = first
    while pos < n:                 # 极长音尾绕回开头
        take = min(n - pos, len(buf))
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


def circular_noise_band(n, lo, hi, seed_value):
    r = np.random.default_rng(seed_value)
    x = r.standard_normal(n)
    X = np.fft.rfft(x)
    fr = np.fft.rfftfreq(n, 1 / SR)
    mask = np.exp(-0.5 * ((np.log(np.maximum(fr, 1.0)) - np.log(np.sqrt(lo * hi))) / (0.5 * np.log(hi / lo))) ** 2)
    y = np.fft.irfft(X * mask, n)
    return y / (np.max(np.abs(y)) + 1e-12)


def circular_convolve(x, ir):
    n = len(x)
    return np.fft.irfft(np.fft.rfft(x) * np.fft.rfft(ir, n), n)


def make_reverb_ir(seconds, decay, seed_value, cutoff):
    n = int(SR * seconds)
    r = np.random.default_rng(seed_value)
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


def master_to_target(Lmix, Rmix, target_lufs=-18.0, max_true_peak_db=-1.0):
    """按目标响度整体缩放（遇真峰上限则让位），返回 (L, R, lufs, true_peak)。"""
    for ch in (Lmix, Rmix):
        X = np.fft.rfft(ch)
        fr = np.fft.rfftfreq(len(ch), 1 / SR)
        hp = fr / np.sqrt(fr ** 2 + 28.0 ** 2)
        ch[:] = np.fft.irfft(X * hp, len(ch))
    peak = max(np.max(np.abs(Lmix)), np.max(np.abs(Rmix))) + 1e-12
    target_peak = 10 ** (-1.2 / 20)       # ≈ 0.87096
    g = target_peak / peak
    Lmix *= g
    Rmix *= g
    # 轻柔软限幅（只碰极小概率峰值，不改循环周期）
    Lmix[:] = np.tanh(Lmix * 1.02) / 1.02
    Rmix[:] = np.tanh(Rmix * 1.02) / 1.02
    peak = max(np.max(np.abs(Lmix)), np.max(np.abs(Rmix)))
    if peak > 0:
        Lmix *= target_peak / peak * 0.999
        Rmix *= target_peak / peak * 0.999
    return Lmix, Rmix


def encode_track(Lmix, Rmix, out_abs, metadata, wav_save=None, q=5,
                 target_lufs=-18.0, max_true_peak_db=-1.0, guard_s=0.0):
    """统一响度校准 + Ogg Vorbis 编码流程（C1/C2 共用）。

    guard_s > 0 时在编码前首尾各接 guard_s 秒原始循环内容（环形上下文），
    运行时/实测从 guard_s 开始取一个循环周期；这样 Ogg 编码器自身的首尾块
    边缘误差落在 guard 区，循环接缝位于码流内部，无损于循环点连续性。
    C1 主题曲 guard_s=0（整文件循环，保持既有产物 sha256 不变）。
    """
    import os
    import shutil
    import tempfile

    os.makedirs(os.path.dirname(os.path.abspath(out_abs)), exist_ok=True)
    with tempfile.TemporaryDirectory(prefix='lx-bgm-') as td:
        wav_path = os.path.join(td, 'track.wav')
        if guard_s > 0:
            g = int(round(guard_s * SR))
            Lext = np.concatenate([Lmix[-g:], Lmix, Lmix[:g]])
            Rext = np.concatenate([Rmix[-g:], Rmix, Rmix[:g]])
        else:
            Lext, Rext = Lmix, Rmix
        write_wav(wav_path, Lext, Rext)
        lufs0, tp0 = measure_ebur128(wav_path)
        gain_db = target_lufs - lufs0
        if tp0 + gain_db > max_true_peak_db:
            gain_db = max_true_peak_db - tp0
        g2 = 10 ** (gain_db / 20.0)
        Lext = Lext * g2
        Rext = Rext * g2
        write_wav(wav_path, Lext, Rext)
        lufs1, tp1 = measure_ebur128(wav_path)
        if wav_save:
            os.makedirs(os.path.dirname(os.path.abspath(wav_save)), exist_ok=True)
            shutil.copyfile(wav_path, wav_save)
        cmd = [
            'ffmpeg', '-y', '-loglevel', 'error', '-i', wav_path,
            '-fflags', '+bitexact',
            '-map_metadata', '-1',
        ]
        for k, v in metadata.items():
            cmd += ['-metadata', f'{k}={v}']
        cmd += [
            '-codec:a', 'libvorbis', '-q:a', str(q), '-ar', '44100', '-ac', '2', '-flags:a', '+bitexact',
            out_abs,
        ]
        subprocess.run(cmd, check=True)
    return lufs1, tp1
