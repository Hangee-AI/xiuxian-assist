# -*- coding: utf-8 -*-
"""W7-C3 关键音效 24 条实测脚本。

逐条实测并落证据（docs/review/w7/C3/）：
  - 时长（ffprobe / 解码样本）
  - 峰值（采样峰值 dBFS + EBU R128 真峰 dBTP）
  - 响度（EBU R128 integrated LUFS）
  - 削波检查（|sample| >= 0.999 的样本数，应为 0）
  - 大小（≤ 60 KB/条）与 sha256
  - 音频副本 + 波形图 + ffprobe/ebur128

复跑：
  python3 scripts/make-sfx-w7c3.py
  python3 scripts/measure-sfx-w7c3.py
"""
import hashlib
import json
import math
import os
import re
import shutil
import subprocess

import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OUT_DIR = os.path.join(ROOT, 'public/assets/voice/sfx')
EVID = os.path.join(ROOT, 'docs/review/w7/C3')
AUDIO_DIR = os.path.join(EVID, 'audio')
WAVE_DIR = os.path.join(EVID, 'waveforms')
GEN = os.path.join(EVID, 'generation.json')
MAX_BYTES = 60 * 1024
SR = 44100


def ffprobe(path):
    r = subprocess.run(
        ['ffprobe', '-v', 'error', '-print_format', 'json', '-show_format', '-show_streams', path],
        capture_output=True, text=True, check=True,
    )
    return json.loads(r.stdout)


def ebur128(path):
    r = subprocess.run(
        ['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-filter_complex', 'ebur128=peak=true', '-f', 'null', '-'],
        capture_output=True, text=True, check=True,
    )
    txt = r.stderr
    m_i = re.findall(r'I:\s*(-?\d+(?:\.\d+)?)\s*LUFS', txt)
    m_p = re.findall(r'Peak:\s*(-?\d+(?:\.\d+)?)\s*dBFS', txt)
    return float(m_i[-1]), float(m_p[-1]), txt


def decode_pcm(path):
    r = subprocess.run(
        ['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
        capture_output=True, check=True,
    )
    return np.frombuffer(r.stdout, dtype='<f4').astype(np.float64)


def sha256(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for chunk in iter(lambda: f.read(65536), b''):
            h.update(chunk)
    return h.hexdigest()


def main():
    os.makedirs(AUDIO_DIR, exist_ok=True)
    os.makedirs(WAVE_DIR, exist_ok=True)
    gen = json.load(open(GEN, encoding='utf-8'))
    items = []
    ebur_lines = []
    all_ok = True
    for g in gen:
        path = os.path.join(ROOT, g['path'])
        pr = ffprobe(path)
        st = pr['streams'][0]
        fmt = pr['format']
        dur_ffprobe = float(fmt.get('duration', 0))
        dur_samples = float(st.get('duration', 0))
        lufs, tp, etxt = ebur128(path)
        pcm = decode_pcm(path)
        dur_dec = len(pcm) / SR
        peak = float(np.max(np.abs(pcm))) if len(pcm) else 0.0
        peak_dbfs = 20 * math.log10(peak) if peak > 0 else -999.0
        rms = float(np.sqrt(np.mean(pcm ** 2))) if len(pcm) else 0.0
        rms_dbfs = 20 * math.log10(rms) if rms > 0 else -999.0
        clip = int(np.sum(np.abs(pcm) >= 0.999))
        size = os.path.getsize(path)
        checks = {
            'size_ok': size <= MAX_BYTES,
            'lufs_ok': abs(lufs - (-16.0)) <= 0.5,
            'true_peak_ok': tp <= -1.0,
            'sample_peak_ok': peak < 0.999,
            'clipping_ok': clip == 0,
            'duration_ok': 0.4 <= dur_dec <= 3.0,
            'mono_44k_ok': int(st.get('sample_rate', 0)) == 44100 and int(st.get('channels', 0)) == 1,
        }
        ok = all(checks.values())
        all_ok = all_ok and ok
        shutil.copyfile(path, os.path.join(AUDIO_DIR, g['file']))
        # 波形图（480x96）
        subprocess.run(
            ['ffmpeg', '-y', '-loglevel', 'error', '-i', path, '-filter_complex',
             'showwavespic=s=480x96:colors=#c9a86a', '-frames:v', '1',
             os.path.join(WAVE_DIR, f"{g['key']}.png")],
            check=True,
        )
        ebur_lines.append(f"===== {g['key']} · {g['file']} =====")
        ebur_lines.append(etxt.strip())
        ebur_lines.append('')
        item = {
            'key': g['key'],
            'file': g['file'],
            'path': g['path'],
            'title': g['title'],
            'usage': g['usage'],
            'fallback': g['fallback'],
            'bytes': size,
            'sha256': sha256(path),
            'duration_s': round(dur_dec, 3),
            'duration_ffprobe_s': round(dur_ffprobe, 3),
            'format': f"{st.get('codec_name')} / {st.get('sample_rate')} Hz / {st.get('channels')} ch",
            'lufs_integrated': round(lufs, 1),
            'true_peak_dbtp': round(tp, 1),
            'sample_peak_dbfs': round(peak_dbfs, 2),
            'sample_peak_linear': round(peak, 4),
            'rms_dbfs': round(rms_dbfs, 2),
            'clipping_samples': clip,
            'checks': checks,
            'ok': ok,
        }
        items.append(item)
        print(f"{g['key']:13s} dur={dur_dec:5.2f}s  {size:6d} B  {lufs:6.1f} LUFS  tp={tp:5.1f} dBTP  peak={peak:.3f}  clip={clip}  ok={ok}")
    summary = {
        'task': 'W7-C3 关键音效 24 条',
        'date': '2026-12-18',
        'baseline': 'lingxu/integration @ 2d1fa4f',
        'target_lufs': -16.0,
        'max_bytes_per_file': MAX_BYTES,
        'count': len(items),
        'total_bytes': sum(i['bytes'] for i in items),
        'min_bytes': min(i['bytes'] for i in items),
        'max_bytes': max(i['bytes'] for i in items),
        'lufs_min': min(i['lufs_integrated'] for i in items),
        'lufs_max': max(i['lufs_integrated'] for i in items),
        'max_true_peak_dbtp': max(i['true_peak_dbtp'] for i in items),
        'clipping_samples_total': sum(i['clipping_samples'] for i in items),
        'all_ok': all_ok,
        'items': items,
    }
    with open(os.path.join(EVID, 'measure.json'), 'w', encoding='utf-8') as f:
        json.dump(summary, f, ensure_ascii=False, indent=2)
    with open(os.path.join(EVID, 'ebur128.txt'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(ebur_lines) + '\n')
    print(f"ALL_OK={all_ok} total_bytes={summary['total_bytes']} lufs={summary['lufs_min']}..{summary['lufs_max']} max_tp={summary['max_true_peak_dbtp']}")


if __name__ == '__main__':
    main()
