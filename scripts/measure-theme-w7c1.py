# -*- coding: utf-8 -*-
"""W7-C1 · 主题曲实测：时长 / 码率 / 峰值 / 响度 / 频谱 / 循环接缝。

用法：
  python3 scripts/measure-theme-w7c1.py
  python3 scripts/measure-theme-w7c1.py --input public/assets/voice/bgm/theme-title-01.ogg --outdir docs/review/w7/C1
输出：measure.json、ffprobe.json、ebur128.txt、spectrum.png、waveform.png、loop-seam.png
并把音频副本拷进证据目录（theme-title-01.ogg）。
"""
import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess

import numpy as np
from PIL import Image, ImageDraw


def run(cmd, text=False):
    return subprocess.run(cmd, check=True, capture_output=not text, text=text)


def main():
    root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
    ap = argparse.ArgumentParser()
    ap.add_argument('--input', default=os.path.join(root, 'public/assets/voice/bgm/theme-title-01.ogg'))
    ap.add_argument('--outdir', default=os.path.join(root, 'docs/review/w7/C1'))
    args = ap.parse_args()
    src = os.path.abspath(args.input)
    outdir = os.path.abspath(args.outdir)
    os.makedirs(outdir, exist_ok=True)

    audio = os.path.join(outdir, os.path.basename(src))
    if os.path.abspath(audio) != src:
        shutil.copy2(src, audio)

    # ffprobe
    probe = json.loads(run([
        'ffprobe', '-v', 'error', '-show_entries',
        'format=duration,size,bit_rate,format_name:stream=codec_name,sample_rate,channels,bit_rate,codec_type',
        '-of', 'json', src,
    ]).stdout)
    with open(os.path.join(outdir, 'ffprobe.json'), 'w', encoding='utf-8') as f:
        json.dump(probe, f, ensure_ascii=False, indent=2)

    # decode PCM (float32 stereo)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-f', 'f32le', '-ac', '2', '-ar', '44100', '-'],
                         check=True, capture_output=True).stdout
    x = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)
    n = len(x)
    dur_dec = n / 44100.0
    sr = 44100

    lufs_txt = subprocess.run(
        ['ffmpeg', '-hide_banner', '-nostats', '-i', src, '-filter_complex', 'ebur128=peak=true', '-f', 'null', '-'],
        check=True, capture_output=True, text=True,
    ).stderr
    with open(os.path.join(outdir, 'ebur128.txt'), 'w', encoding='utf-8') as f:
        f.write(lufs_txt)
    m_i = re.findall(r'I:\s*(-?\d+(?:\.\d+)?)\s*LUFS', lufs_txt)
    m_lra = re.findall(r'LRA:\s*(-?\d+(?:\.\d+)?)\s*LU', lufs_txt)
    m_tp = re.findall(r'Peak:\s*(-?\d+(?:\.\d+)?)\s*dBFS', lufs_txt)

    peak = float(np.max(np.abs(x)))
    rms = float(np.sqrt(np.mean(x ** 2)))
    clip_count = int(np.sum(np.abs(x) >= 0.999))

    # 循环接缝：首尾一步差 vs 全曲相邻步差分布
    step = np.max(np.abs(np.diff(x, axis=0)), axis=1)
    boundary_step = float(np.max(np.abs(x[0] - x[-1])))
    # 5ms 高通过零/能量尖峰检查：跨接缝窗口 vs 全曲同宽窗口
    seam_win = int(0.005 * sr)
    seam_seg = np.concatenate([x[-seam_win:], x[:seam_win]], axis=0)
    # 二阶差分（尖峰/咔哒声更敏感）
    d2 = np.max(np.abs(np.diff(seam_seg, n=2, axis=0)), axis=1)
    d2_all = np.max(np.abs(np.diff(x, n=2, axis=0)), axis=1)
    # 首尾 100ms RMS 对比（能量突变检查）
    w100 = int(0.1 * sr)
    rms_tail = float(np.sqrt(np.mean(x[-w100:] ** 2)))
    rms_head = float(np.sqrt(np.mean(x[:w100] ** 2)))
    # 高频尖峰：1ms 窗口在接缝处的高频能量 vs 中位
    # 高通 6kHz（简单 FFT）
    X = np.fft.rfft(x[:, 0])
    fr = np.fft.rfftfreq(n, 1 / sr)
    Xh = X * (fr > 6000)
    hp = np.fft.irfft(Xh, n)
    hp_win = int(0.005 * sr)
    hp_seam = np.sqrt(np.mean(np.concatenate([hp[-hp_win:], hp[:hp_win]]) ** 2))
    hp_all = np.sqrt(np.mean(hp ** 2))
    # 接缝 50ms 频谱通量 vs 全曲中位？简化：RMS 局部
    boundary = {
        'seam': 'last_sample -> first_sample',
        'boundary_step': round(boundary_step, 6),
        'adjacent_step_median': round(float(np.median(step)), 6),
        'adjacent_step_p99': round(float(np.percentile(step, 99)), 6),
        'adjacent_step_p999': round(float(np.percentile(step, 99.9)), 6),
        'adjacent_step_max': round(float(np.max(step)), 6),
        'boundary_step_percentile': round(float(np.mean(step < boundary_step) * 100), 3),
        'd2_seam_max': round(float(np.max(d2)), 6),
        'd2_all_p999': round(float(np.percentile(d2_all, 99.9)), 6),
        'd2_ratio_to_p999': round(float(np.max(d2) / (np.percentile(d2_all, 99.9) + 1e-12)), 3),
        'rms_tail_100ms': round(rms_tail, 6),
        'rms_head_100ms': round(rms_head, 6),
        'rms_head_tail_ratio_db': round(float(20 * np.log10((rms_head + 1e-12) / (rms_tail + 1e-12))), 3),
        'hf_6k_rms_seam_5ms': round(float(hp_seam), 8),
        'hf_6k_rms_all': round(float(hp_all), 8),
        'hf_seam_to_all_db': round(float(20 * np.log10((hp_seam + 1e-12) / (hp_all + 1e-12))), 3),
    }

    # 频谱：4 秒帧 Hann 平均
    mono = x.mean(axis=1)
    nfft = 8192
    hop = 4096
    specs = []
    win = np.hanning(nfft)
    for i in range(0, n - nfft + 1, hop):
        seg = mono[i:i + nfft] * win
        specs.append(np.abs(np.fft.rfft(seg)) ** 2)
    avg = np.mean(specs, axis=0)
    freqs = np.fft.rfftfreq(nfft, 1 / sr)
    total_pow = float(np.sum(avg))
    bands = [(0, 60), (60, 250), (250, 2000), (2000, 8000), (8000, 22050)]
    band_energy = {}
    for lo, hi in bands:
        sel = (freqs >= lo) & (freqs < hi)
        band_energy[f'{lo}-{hi}Hz'] = round(float(np.sum(avg[sel]) / total_pow * 100), 3)
    # top peaks（局部极大）
    peak_idx = [i for i in range(2, len(avg) - 2) if avg[i] > avg[i - 1] and avg[i] > avg[i + 1]]
    peak_idx.sort(key=lambda i: avg[i], reverse=True)
    top_peaks = [{'hz': round(float(freqs[i]), 2), 'rel_db': round(float(10 * np.log10((avg[i] + 1e-12) / (avg[peak_idx[0]] + 1e-12))), 2)} for i in peak_idx[:10]]
    centroid = float(np.sum(freqs * avg) / (np.sum(avg) + 1e-12))

    metrics = {
        'file': os.path.relpath(src, root),
        'sha256': hashlib.sha256(open(src, 'rb').read()).hexdigest(),
        'bytes': os.path.getsize(src),
        'size_kb': round(os.path.getsize(src) / 1024.0, 2),
        'size_limit_bytes': 1200000,
        'size_ok': os.path.getsize(src) <= 1200000,
        'decoded_duration_s': round(dur_dec, 6),
        'decoded_samples': n,
        'sample_rate': sr,
        'channels': 2,
        'duration_ok_60_90': 60.0 <= dur_dec <= 90.0,
        'peak_linear': round(peak, 6),
        'peak_dbfs': round(float(20 * np.log10(peak + 1e-12)), 3),
        'rms_dbfs': round(float(20 * np.log10(rms + 1e-12)), 3),
        'clipped_samples_ge_0_999': clip_count,
        'true_peak_dbfs': float(m_tp[-1]) if m_tp else None,
        'integrated_lufs': float(m_i[-1]) if m_i else None,
        'lra_lu': float(m_lra[-1]) if m_lra else None,
        'loop_boundary': boundary,
        'spectrum': {
            'method': '8192-pt Hann frames, hop 4096, averaged power spectrum (full decoded MP3)',
            'spectral_centroid_hz': round(centroid, 2),
            'band_energy_percent': band_energy,
            'top_peaks_hz': top_peaks,
        },
        'checks': {
            'duration_60_90': 60.0 <= dur_dec <= 90.0,
            'size_le_1_2mb': os.path.getsize(src) <= 1200000,
            'no_clipping': clip_count == 0,
            'true_peak_le_minus1dbfs': (m_tp and float(m_tp[-1]) <= -1.0),
            'loop_boundary_within_p99': boundary['boundary_step'] <= boundary['adjacent_step_p99'],
            'loop_d2_within_3x_p999': boundary['d2_seam_max'] <= boundary['d2_all_p999'] * 3.0,
            'seam_hf_no_spike_under_3db': boundary['hf_seam_to_all_db'] < 3.0,
            'seam_rms_within_3db': abs(boundary['rms_head_tail_ratio_db']) < 3.0,
        },
    }

    # 频谱图 / 波形图（ffmpeg）
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', src, '-lavfi',
                    'showspectrumpic=s=1600x700:legend=1:color=intensity:scale=log',
                    os.path.join(outdir, 'spectrum.png')], check=True)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', src, '-lavfi',
                    'showwavespic=s=1600x320:colors=#e8c98a',
                    os.path.join(outdir, 'waveform.png')], check=True)

    # 循环接缝波形图：末 0.4s + 首 0.4s，中线为接缝
    half = int(0.4 * sr)
    seg = np.concatenate([mono[-half:], mono[:half]])
    W, H = 1600, 420
    img = Image.new('RGB', (W, H), (8, 11, 16))
    dr = ImageDraw.Draw(img)
    mid = H // 2
    # 网格
    for k in range(1, 8):
        x0 = int(W * k / 8)
        dr.line([(x0, 0), (x0, H)], fill=(24, 32, 42))
    for k in range(1, 4):
        y0 = int(H * k / 4)
        dr.line([(0, y0), (W, y0)], fill=(24, 32, 42))
    # 波形（按列取 min/max）
    pts = []
    per = len(seg) / W
    for px in range(W):
        a = int(px * per)
        b = max(a + 1, int((px + 1) * per))
        chunk = seg[a:b]
        lo = float(np.min(chunk))
        hi = float(np.max(chunk))
        pts.append((px, lo, hi))
    scale = (H * 0.42) / max(1e-9, np.max(np.abs(seg)))
    for px, lo, hi in pts:
        y0 = int(mid - hi * scale)
        y1 = int(mid - lo * scale)
        dr.line([(px, y0), (px, y1)], fill=(232, 201, 138))
    sx = W // 2
    dr.line([(sx, 0), (sx, H)], fill=(220, 90, 80), width=2)
    dr.text((sx - 160, 12), 'loop seam: tail 0.4s | head 0.4s', fill=(242, 223, 178))
    img.save(os.path.join(outdir, 'loop-seam.png'))

    with open(os.path.join(outdir, 'measure.json'), 'w', encoding='utf-8') as f:
        json.dump(metrics, f, ensure_ascii=False, indent=2)
    print(json.dumps(metrics['checks'], ensure_ascii=False, indent=2))
    print(json.dumps({'duration': metrics['decoded_duration_s'], 'bytes': metrics['bytes'],
                      'lufs': metrics['integrated_lufs'], 'true_peak': metrics['true_peak_dbfs'],
                      'boundary_step': boundary['boundary_step'], 'p99_step': boundary['adjacent_step_p99']},
                     ensure_ascii=False))


if __name__ == '__main__':
    main()
