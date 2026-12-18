#!/usr/bin/env python3
"""Build W7-F1 60s audio mix from real C1/C2 BGM + C3 SFX."""
import subprocess, json, os

C1 = '/workspace/assets/c1/public/assets/voice/bgm/theme-title-01.ogg'
C2 = '/workspace/assets/c2/public/assets/voice/bgm'
C3 = '/workspace/assets/c3/public/assets/voice/sfx'
OUT = '/workspace/work/audio_mix.wav'

# (file, delay_ms, volume)
SFX = [
    (f'{C3}/sfx-sword-ring.ogg', 3200, 0.50),
    (f'{C3}/sfx-card-flip.ogg', 7800, 0.36),
    (f'{C3}/sfx-paper-page.ogg', 12020, 0.32),
    (f'{C3}/sfx-seal-stamp.ogg', 13550, 0.32),
    (f'{C3}/sfx-yj-break.ogg', 17220, 0.48),
    (f'{C3}/sfx-thunder.ogg', 20050, 0.34),
    (f'{C3}/sfx-thunder.ogg', 21750, 0.24),
    (f'{C3}/sfx-yj-slash.ogg', 24100, 0.28),
    (f'{C3}/sfx-yj-pickup.ogg', 27100, 0.24),
    (f'{C3}/sfx-echo.ogg', 30150, 0.26),
    (f'{C3}/sfx-sword-ring.ogg', 34900, 0.24),
    (f'{C3}/sfx-thunder.ogg', 39400, 0.22),
    (f'{C3}/sfx-sword-ring.ogg', 43850, 0.44),
    (f'{C3}/sfx-thunder.ogg', 45150, 0.44),
    (f'{C3}/sfx-yj-slash.ogg', 46850, 0.34),
    (f'{C3}/sfx-yj-break.ogg', 48550, 0.30),
    (f'{C3}/sfx-thunder.ogg', 50100, 0.34),
    (f'{C3}/sfx-ending-bell.ogg', 54350, 0.52),
    (f'{C3}/sfx-ending-bell.ogg', 57550, 0.28),
]

inputs = ['-i', C1, '-i', f'{C2}/bgm-main-01.ogg', '-i', f'{C2}/bgm-tribulation-01.ogg']
for f, d, v in SFX:
    inputs += ['-i', f]

fc = []
fc.append('[0:a]asplit=2[c1a][c1b]')
fc.append('[c1a]atrim=0:30.0,asetpts=PTS-STARTPTS,volume=0.95,afade=t=in:st=0:d=0.4,afade=t=out:st=28.4:d=1.6[a0]')
fc.append('[1:a]atrim=0:17.5,asetpts=PTS-STARTPTS,volume=0.95,afade=t=in:st=0:d=1.5,afade=t=out:st=15.9:d=1.6,adelay=27500|27500[a1]')
fc.append('[2:a]atrim=0:11.0,asetpts=PTS-STARTPTS,volume=0.95,afade=t=in:st=0:d=1.5,afade=t=out:st=8.4:d=2.6,adelay=43500|43500[a2]')
fc.append('[c1b]atrim=64:72,asetpts=PTS-STARTPTS,volume=0.95,afade=t=in:st=0:d=2.2,afade=t=out:st=6.2:d=1.8,adelay=52000|52000[a3]')
g1, g2 = [], []
for i, (f, d, v) in enumerate(SFX):
    idx = 3 + i
    fc.append(f'[{idx}:a]volume={v:.2f},adelay={d}|{d}[s{i}]')
    (g1 if i < 10 else g2).append(f'[s{i}]')
fc.append(''.join(g1) + f'amix=inputs={len(g1)}:normalize=0:duration=longest[sg1]')
fc.append(''.join(g2) + f'amix=inputs={len(g2)}:normalize=0:duration=longest[sg2]')
mix_in = '[a0][a1][a2][a3][sg1][sg2]'
fc.append(mix_in + 'amix=inputs=6:normalize=0:duration=longest,'
          'atrim=0:60.0,afade=t=out:st=58.5:d=1.5,'
          'loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000[out]')

cmd = ['ffmpeg', '-y', '-loglevel', 'error'] + inputs + [
    '-filter_complex', ';'.join(fc), '-map', '[out]', '-t', '60.0',
    '-c:a', 'pcm_s16le', '-ar', '48000', '-ac', '2', OUT]
subprocess.run(cmd, check=True)
print('wrote', OUT, os.path.getsize(OUT))
