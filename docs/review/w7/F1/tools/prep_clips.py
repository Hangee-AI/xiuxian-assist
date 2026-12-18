#!/usr/bin/env python3
"""Pre-process raw live recordings into exact shot segments (30fps, target res)."""
import subprocess, os, sys

RAW = '/workspace/rec_raw'
OUT = '/workspace/work/shots'

# shot_id: (raw_name, src_start, src_end, shot_dur)
SHOTS = {
    'H': {
        'S02': ('H_duel',    6.8, 11.4),
        'S03': ('H_event',   8.8, 13.0),
        'S04': ('H_ledger',  7.8, 11.6),
        'S05': ('H_break',   5.0,  9.0),
        'S06': ('H_trib',    5.0,  8.6),
        'S07': ('H_yujian', 20.0, 23.2),
        'S08': ('H_shijing',20.0, 23.4),
        'S13': ('H_death',   7.0, 11.4),
    },
    'V': {
        'S02': ('V_duel',   10.4, 15.0),
        'S03': ('V_event',   9.5, 13.7),
        'S04': ('V_ledger',  8.5, 12.3),
        'S05': ('V_break',   6.0, 10.0),
        'S06': ('V_trib',    5.5,  9.1),
        'S07': ('V_yujian', 16.0, 19.2),
        'S08': ('V_shijing',14.0, 17.4),
        'S13': ('V_death',   8.6, 13.0),
    },
}

RES = {'H': (1920, 1080), 'V': (1080, 1920)}


def prep(o):
    w, h = RES[o]
    os.makedirs(f'{OUT}/{o}', exist_ok=True)
    for sid, (raw, s, e) in SHOTS[o].items():
        src_dur = e - s
        shot_dur = src_dur  # timing table matches these exact durations
        out = f'{OUT}/{o}/{sid}.mp4'
        vf = (f"setpts=PTS*1.0,fps=30,scale={w}:{h}:flags=lanczos,"
              f"format=yuv420p,setsar=1")
        cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{s:.3f}', '-t', f'{src_dur:.3f}',
               '-i', f'{RAW}/{raw}.webm', '-vf', vf, '-r', '30', '-t', f'{shot_dur:.3f}',
               '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', out]
        subprocess.run(cmd, check=True)
        d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries',
                                           'format=duration', '-of', 'default=nw=1:nk=1', out]).decode())
        print(o, sid, raw, f'{s}-{e}', '->', f'{d:.3f}s')


if __name__ == '__main__':
    for o in (sys.argv[1:] or ['H', 'V']):
        prep(o)
