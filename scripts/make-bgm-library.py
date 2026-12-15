# -*- coding: utf-8 -*-
"""曲库工具：把剪映导出的音乐处理成线上曲库 public/assets/voice/bgm/。
 - 响度统一（loudnorm I=-20），循环无缝（首 0.6s 淡入、尾 2.5s 淡出）
 - 压到 112kbps
用法：改好 JOBS 映射后 python scripts/make-bgm-library.py
"""
import os
import re
import subprocess

import imageio_ffmpeg

FF = imageio_ffmpeg.get_ffmpeg_exe()
SRC = r"C:\Users\18007\Music"
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "assets", "voice", "bgm")
os.makedirs(OUT, exist_ok=True)

JOBS = [
    ("11月9日(1).mp3", "bgm-1.mp3"),
    ("11月9日(2).mp3", "bgm-2.mp3"),
    ("11月9日(3).mp3", "bgm-3.mp3"),
    ("11月9日(5).mp3", "bgm-4.mp3"),
    ("11月9日(6).mp3", "bgm-5.mp3"),
    ("战斗.mp3", "battle.mp3"),
    ("结束语.mp3", "ending.mp3"),
]


def dur_of(path):
    r = subprocess.run([FF, "-hide_banner", "-i", path], capture_output=True)
    txt = r.stderr.decode("utf-8", errors="replace")
    m = re.search(r"Duration: (\d+):(\d+):([\d.]+)", txt)
    if not m:
        return 0.0
    return int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3))


for src, dst in JOBS:
    s = os.path.join(SRC, src)
    d = os.path.join(OUT, dst)
    if not os.path.exists(s):
        print(f"SKIP {dst}  <- 源不存在: {src}")
        continue
    dur = dur_of(s)
    fade_out = max(0.0, dur - 2.5)
    af = (f"loudnorm=I=-20:TP=-3:LRA=8,"
          f"afade=t=in:st=0:d=0.6,afade=t=out:st={fade_out:.2f}:d=2.5")
    subprocess.run([FF, "-y", "-loglevel", "error", "-i", s,
                    "-af", af, "-codec:a", "libmp3lame", "-b:a", "112k", d], check=True)
    print(f"{dst:12s} {dur:6.1f}s  {os.path.getsize(d)//1024:5d}KB  <- {src}")

total = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT))
print(f"total {total/1024/1024:.1f} MB")
