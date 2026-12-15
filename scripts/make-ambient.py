"""合成入场环境音 intro-amb.mp3：山风（棕噪声+阵风起伏）+ 松涛（高频沙沙）+ 远钟（非谐分音，带回声）。
64 秒无缝循环， stereo，mp3。"""
import os
import subprocess
import wave

import imageio_ffmpeg
import numpy as np

SR = 44100
DUR = 66.0          # 多出 2s 用来首尾交叉淡化，最终 64s
XFADE = 2.0

rng = np.random.default_rng(11)
n = int(SR * DUR)
t = np.arange(n) / SR

def bandpass(x, lo, hi):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    lo_m = 1 / (1 + np.exp(-(f - lo) / max(lo * 0.5, 4)))
    hi_m = 1 / (1 + np.exp((f - hi) / max(hi * 0.5, 4)))
    return np.fft.irfft(X * lo_m * hi_m, len(x))

def norm(x, p=0.95):
    m = np.max(np.abs(x)) + 1e-12
    return x / m * p

# —— 山风：棕噪声 + 周期性阵风（整周期，循环无接缝）——
brown = np.cumsum(rng.standard_normal(n))
brown = bandpass(norm(brown), 55, 480)
gust = np.zeros(n)
for k, a in [(2, 0.5), (3, 0.3), (5, 0.2), (9, 0.1)]:
    gust += a * np.sin(2 * np.pi * k * t / 64.0 + rng.uniform(0, 2 * np.pi))
gust = 0.62 + 0.38 * norm(gust)
wind = brown * gust

# —— 松涛：高频风穿松林 ——
hiss = bandpass(norm(rng.standard_normal(n)), 1400, 4200)
pine = hiss * (gust ** 2.2) * 0.16

# —— 低频压舱（沉重感）——
rumble = bandpass(norm(brown * 0.9 + rng.standard_normal(n) * 0.1), 25, 60) * 0.22

mix = wind + pine + rumble

# —— 远钟：非谐分音 + 0.9s 回声，离首尾远一点保证循环干净 ——
def bell(f0, when, pan_l, gain):
    seg = np.zeros(n)
    ratios = [1.0, 2.0, 2.74, 3.76, 5.4]
    amps = [1.0, 0.5, 0.32, 0.2, 0.1]
    taus = [7.0, 5.5, 4.2, 3.0, 2.0]
    i0 = int(when * SR)
    ln = int(10 * SR)
    tt = np.arange(ln) / SR
    hit = np.zeros(ln)
    for r, a, tau in zip(ratios, amps, taus):
        hit += a * np.sin(2 * np.pi * f0 * r * tt) * np.exp(-tt / tau)
    env = np.minimum(tt / 0.02, 1)          # 20ms 起音
    hit *= env
    hit = bandpass(norm(hit), 80, 1600)     # 远 → 高频糊掉
    for off, g in [(0, 1.0), (0.9, 0.45), (2.1, 0.22)]:   # 一响带两声回声
        s = i0 + int(off * SR)
        if s + ln < n:
            seg[s:s + ln] += hit * g
    return seg * gain, pan_l

for when, f0, pan, g in [(10, 174, 0.62, 0.5), (26.5, 146.8, 0.4, 0.42), (44, 174, 0.58, 0.46)]:
    b, pl = bell(f0, when, pan, g)
    b = norm(b) * g
    mix += b * pl
    mix += b * (1 - pl) * 0.98  # 近似单声道：钟声只做极轻微的摆位差

# —— 收敛、无缝循环 ——
mix = norm(mix, 0.5)
N = int(XFADE * SR)
w = np.linspace(0, 1, N)
mix = mix[:-N].copy()
mix[:N] = mix[:N] * (1 - w) + norm(mix[-N:], 0.5) * w
mix[-int(1.2 * SR):] *= np.linspace(1, 0.85, int(1.2 * SR))   # 轻收尾
mix[:int(1.2 * SR)] *= np.linspace(0.85, 1, int(1.2 * SR))

# 立体声：右声道稍暗一点，制造宽度
st = np.stack([mix, np.roll(mix, int(0.011 * SR)) * 0.97], axis=1)
pcm = (np.clip(st, -1, 1) * 32767).astype(np.int16)

out_dir = os.path.join(os.path.dirname(__file__), "..", "public", "assets", "voice")
os.makedirs(out_dir, exist_ok=True)
wav_path = os.path.join(out_dir, "intro-amb.wav")
mp3_path = os.path.join(out_dir, "intro-amb.mp3")
with wave.open(wav_path, "wb") as f:
    f.setnchannels(2)
    f.setsampwidth(2)
    f.setframerate(SR)
    f.writeframes(pcm.tobytes())

ff = imageio_ffmpeg.get_ffmpeg_exe()
subprocess.run([ff, "-y", "-loglevel", "error", "-i", wav_path,
                "-codec:a", "libmp3lame", "-b:a", "112k", mp3_path], check=True)
os.remove(wav_path)
print("done", mp3_path, round(os.path.getsize(mp3_path) / 1024), "KB")
