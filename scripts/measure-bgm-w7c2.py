# -*- coding: utf-8 -*-
"""W7-C2 · 四首场景 BGM 实测：时长 / 大小 / 峰值 / 响度 / 频谱 / 循环接缝。

用法：
  python3 scripts/measure-bgm-w7c2.py
输出：docs/review/w7/C2/<id>/{measure.json,ffprobe.json,ebur128.txt,spectrum.png,waveform.png,loop-seam.png,<file>.ogg}
      docs/review/w7/C2/measure-summary.json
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

SPECS = [
    {
        'id': 'gate', 'file': 'bgm-gate-01.ogg', 'title': '山门',
        'scene': 'panorama.html（山门全景，pano.js）',
        'usage': '山门/舆图/开场之后的静远底色；与 C1 主题曲同为 D 宫五声 60 BPM 语汇',
        'loop_point': '编码文件内循环区 [2.000 s, 98.000 s)（loopStart=2.0/loopEnd=98.0；首尾各 2 s 为编码 guard，96 s 整周期）',
        'loop_dur': 96.0, 'guard_s': 2.0,
    },
    {
        'id': 'main', 'file': 'bgm-main-01.ogg', 'title': '案上灯（主游戏）',
        'scene': 'scenes.html（2D 主游戏，scenes.js）',
        'usage': '案上灯/砚心日常：古琴分解和弦 + 暖垫，山门/后山/渡劫之外的主游戏默认曲',
        'loop_point': '编码文件内循环区 [2.000 s, 106.000 s)（loopStart=2.0/loopEnd=106.0；首尾各 2 s 为编码 guard，104 s 整周期）',
        'loop_dur': 104.0, 'guard_s': 2.0,
    },
    {
        'id': 'backhill', 'file': 'bgm-backhill-01.ogg', 'title': '后山灯火',
        'scene': 'backhill.html / shijing.html（后山秘境 3D 与五景）',
        'usage': '后山幽深 + 远处灯火双音主题，低音区古琴与长笛',
        'loop_point': '编码文件内循环区 [2.000 s, 102.000 s)（loopStart=2.0/loopEnd=102.0；首尾各 2 s 为编码 guard，100 s 整周期）',
        'loop_dur': 100.0, 'guard_s': 2.0,
    },
    {
        'id': 'tribulation', 'file': 'bgm-tribulation-01.ogg', 'title': '渡劫',
        'scene': 'scenes.html / pano.js 渡劫面板与大限/结局（playEnding/setMode）',
        'usage': '紧张（低音脉冲/雷云涌动）→ 开阔（云开分解和弦）→ 收束（主题回归）',
        'loop_point': '编码文件内循环区 [2.000 s, 114.000 s)（loopStart=2.0/loopEnd=114.0；首尾各 2 s 为编码 guard，112 s 整周期）',
        'loop_dur': 112.0, 'guard_s': 2.0,
    },
]


def run(cmd, text=False):
    return subprocess.run(cmd, check=True, capture_output=not text, text=text)


def measure_one(root, src, outdir, spec, sr=44100):
    os.makedirs(outdir, exist_ok=True)
    audio = os.path.join(outdir, os.path.basename(src))
    if os.path.abspath(audio) != os.path.abspath(src):
        shutil.copy2(src, audio)

    probe = json.loads(run([
        'ffprobe', '-v', 'error', '-show_entries',
        'format=duration,size,bit_rate,format_name:stream=codec_name,sample_rate,channels,bit_rate,codec_type',
        '-of', 'json', src,
    ]).stdout)
    with open(os.path.join(outdir, 'ffprobe.json'), 'w', encoding='utf-8') as f:
        json.dump(probe, f, ensure_ascii=False, indent=2)

    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-f', 'f32le', '-ac', '2', '-ar', str(sr), '-'],
                         check=True, capture_output=True).stdout
    xfull = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)
    file_dur = len(xfull) / float(sr)
    guard_s = float(spec.get('guard_s', 0.0))
    loop_start_s = float(spec.get('loop_start_s', guard_s))
    loop_dur = float(spec.get('loop_dur', spec.get('loop_duration_s', file_dur - 2 * guard_s)))
    start_idx = int(round(loop_start_s * sr))
    loop_n = int(round(loop_dur * sr))
    x = xfull[start_idx:start_idx + loop_n]
    n = len(x)
    dur_dec = n / float(sr)
    loop_end_s = loop_start_s + dur_dec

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
    seam_win = int(0.005 * sr)
    seam_seg = np.concatenate([x[-seam_win:], x[:seam_win]], axis=0)
    d2 = np.max(np.abs(np.diff(seam_seg, n=2, axis=0)), axis=1)
    d2_all = np.max(np.abs(np.diff(x, n=2, axis=0)), axis=1)
    w100 = int(0.1 * sr)
    rms_tail = float(np.sqrt(np.mean(x[-w100:] ** 2)))
    rms_head = float(np.sqrt(np.mean(x[:w100] ** 2)))
    X = np.fft.rfft(x[:, 0])
    fr = np.fft.rfftfreq(n, 1 / sr)
    Xh = X * (fr > 6000)
    hp = np.fft.irfft(Xh, n)
    hp_win = int(0.005 * sr)
    hp_seam = np.sqrt(np.mean(np.concatenate([hp[-hp_win:], hp[:hp_win]]) ** 2))
    hp_all = np.sqrt(np.mean(hp ** 2))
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

    mono = x.mean(axis=1)
    nfft, hop = 8192, 4096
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
    peak_idx = [i for i in range(2, len(avg) - 2) if avg[i] > avg[i - 1] and avg[i] > avg[i + 1]]
    peak_idx.sort(key=lambda i: avg[i], reverse=True)
    top_peaks = [{'hz': round(float(freqs[i]), 2),
                  'rel_db': round(float(10 * np.log10((avg[i] + 1e-12) / (avg[peak_idx[0]] + 1e-12))), 2)}
                 for i in peak_idx[:10]]
    centroid = float(np.sum(freqs * avg) / (np.sum(avg) + 1e-12))

    size = os.path.getsize(src)
    lufs = float(m_i[-1]) if m_i else None
    tp = float(m_tp[-1]) if m_tp else None
    metrics = {
        'id': spec['id'],
        'title': spec['title'],
        'scene': spec['scene'],
        'usage': spec['usage'],
        'loop_point': f"编码文件内循环区 [{loop_start_s:.6f} s, {loop_end_s:.6f} s)（AudioBufferSourceNode loopStart/loopEnd；首尾各 {guard_s:.1f} s 编码 guard，{dur_dec:.3f} s 整周期）",
        'file': os.path.relpath(src, root).replace(os.sep, '/'),
        'sha256': hashlib.sha256(open(src, 'rb').read()).hexdigest(),
        'bytes': size,
        'size_kb': round(size / 1024.0, 2),
        'file_duration_s': round(file_dur, 6),
        'decoded_duration_s': round(dur_dec, 6),
        'decoded_samples': n,
        'guard_s': guard_s,
        'loop_start_s': loop_start_s,
        'loop_end_s': round(loop_end_s, 6),
        'sample_rate': sr,
        'channels': 2,
        'duration_ok_90_120': 90.0 <= dur_dec <= 120.0,
        'peak_linear': round(peak, 6),
        'peak_dbfs': round(float(20 * np.log10(peak + 1e-12)), 3),
        'rms_dbfs': round(float(20 * np.log10(rms + 1e-12)), 3),
        'clipped_samples_ge_0_999': clip_count,
        'true_peak_dbfs': tp,
        'integrated_lufs': lufs,
        'lra_lu': float(m_lra[-1]) if m_lra else None,
        'loop_boundary': boundary,
        'spectrum': {
            'method': '8192-pt Hann frames, hop 4096, averaged power spectrum (loop region)',
            'spectral_centroid_hz': round(centroid, 2),
            'band_energy_percent': band_energy,
            'top_peaks_hz': top_peaks,
        },
        'checks': {
            'duration_90_120': 90.0 <= dur_dec <= 120.0,
            'no_clipping': clip_count == 0,
            'true_peak_le_minus1dbfs': bool(tp is not None and tp <= -1.0),
            'loudness_same_standard_c1_minus17_9': bool(lufs is not None and abs(lufs - (-17.9)) <= 0.35),
            'loop_boundary_within_p99': boundary['boundary_step'] <= boundary['adjacent_step_p99'],
            'loop_d2_within_3x_p999': boundary['d2_seam_max'] <= boundary['d2_all_p999'] * 3.0,
            'seam_hf_no_spike_under_3db': boundary['hf_seam_to_all_db'] < 3.0,
            'seam_rms_within_3db': abs(boundary['rms_head_tail_ratio_db']) < 3.0,
        },
    }

    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', src, '-lavfi',
                    'showspectrumpic=s=1600x700:legend=1:color=intensity:scale=log',
                    os.path.join(outdir, 'spectrum.png')], check=True)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', src, '-lavfi',
                    'showwavespic=s=1600x320:colors=#e8c98a',
                    os.path.join(outdir, 'waveform.png')], check=True)

    half = int(0.4 * sr)
    seg = np.concatenate([mono[-half:], mono[:half]])
    W, H = 1600, 420
    img = Image.new('RGB', (W, H), (8, 11, 16))
    dr = ImageDraw.Draw(img)
    mid = H // 2
    for k in range(1, 8):
        x0 = int(W * k / 8)
        dr.line([(x0, 0), (x0, H)], fill=(24, 32, 42))
    for k in range(1, 4):
        y0 = int(H * k / 4)
        dr.line([(0, y0), (W, y0)], fill=(24, 32, 42))
    per = len(seg) / W
    scale = (H * 0.42) / max(1e-9, np.max(np.abs(seg)))
    for px in range(W):
        a = int(px * per)
        b = max(a + 1, int((px + 1) * per))
        chunk = seg[a:b]
        lo = float(np.min(chunk))
        hi = float(np.max(chunk))
        dr.line([(px, int(mid - hi * scale)), (px, int(mid - lo * scale))], fill=(232, 201, 138))
    sx = W // 2
    dr.line([(sx, 0), (sx, H)], fill=(220, 90, 80), width=2)
    dr.text((sx - 180, 12), f"loop seam ({spec['id']}): tail 0.4s | head 0.4s", fill=(242, 223, 178))
    img.save(os.path.join(outdir, 'loop-seam.png'))

    with open(os.path.join(outdir, 'measure.json'), 'w', encoding='utf-8') as f:
        json.dump(metrics, f, ensure_ascii=False, indent=2)
    return metrics


def main():
    root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
    ap = argparse.ArgumentParser()
    ap.add_argument('--only', default='')
    ap.add_argument('--outroot', default=os.path.join(root, 'docs/review/w7/C2'))
    args = ap.parse_args()
    only = set(args.only.split(',')) if args.only else None
    outroot = os.path.abspath(args.outroot)
    lp_path = os.path.join(outroot, 'loop-points.json')
    lp = {}
    if os.path.exists(lp_path):
        for item in json.load(open(lp_path, encoding='utf-8')).get('tracks', []):
            lp[item['id']] = item
    summary = []
    for spec in SPECS:
        if only and spec['id'] not in only:
            continue
        if spec['id'] in lp:
            spec = {**spec, **{k: lp[spec['id']][k] for k in ('loop_start_s', 'loop_end_s', 'loop_duration_s') if k in lp[spec['id']]}}
        src = os.path.join(root, 'public/assets/voice/bgm', spec['file'])
        m = measure_one(root, src, os.path.join(outroot, spec['id']), spec)
        summary.append({
            'id': m['id'], 'file': m['file'], 'sha256': m['sha256'], 'bytes': m['bytes'],
            'duration_s': m['decoded_duration_s'],
            'file_duration_s': m['file_duration_s'],
            'loop_start_s': m['loop_start_s'], 'loop_end_s': m['loop_end_s'],
            'lufs': m['integrated_lufs'],
            'true_peak_dbfs': m['true_peak_dbfs'], 'loop_ratio_d2': m['loop_boundary']['d2_ratio_to_p999'],
            'loop_hf_db': m['loop_boundary']['hf_seam_to_all_db'], 'checks': m['checks'],
        })
        print(json.dumps({'id': m['id'], 'dur': m['decoded_duration_s'], 'bytes': m['bytes'],
                          'lufs': m['integrated_lufs'], 'tp': m['true_peak_dbfs'],
                          'seam_d2_ratio': m['loop_boundary']['d2_ratio_to_p999'],
                          'seam_hf_db': m['loop_boundary']['hf_seam_to_all_db'],
                          'all_ok': all(m['checks'].values())}, ensure_ascii=False))
    if not only or len(summary) == 4:
        with open(os.path.join(outroot, 'measure-summary.json'), 'w', encoding='utf-8') as f:
            json.dump(summary, f, ensure_ascii=False, indent=2)


if __name__ == '__main__':
    main()
