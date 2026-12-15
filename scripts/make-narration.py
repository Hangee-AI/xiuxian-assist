"""用 edge-tts（云健：低沉纪录片男声）生成入场旁白 6 句，再压低、加混响、统一响度。
输出 public/assets/voice/intro-a-1..3.mp3 / intro-b-1..3.mp3"""
import asyncio
import os
import subprocess

import edge_tts
import imageio_ffmpeg
import numpy as np  # noqa: F401

VOICE = "zh-CN-YunjianNeural"
RATE = "-18%"
PITCH = "-22Hz"

LINES = {
    "intro-a-1": "三年了。",
    "intro-a-2": "翻过九十九座山，",
    "intro-a-3": "终于站在这条石阶底下。",
    "intro-b-1": "他们都说是假的。",
    "intro-b-2": "可山风里，确实有松香与钟声。",
    "intro-b-3": "原来世上，真有修仙宗门。",
}

FF = imageio_ffmpeg.get_ffmpeg_exe()
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "assets", "voice")


async def tts(name, text):
    mp3 = os.path.join(OUT, f"_{name}.mp3")
    await edge_tts.Communicate(text, VOICE, rate=RATE, pitch=PITCH).save(mp3)
    return mp3


async def main():
    os.makedirs(OUT, exist_ok=True)
    jobs = [tts(k, v) for k, v in LINES.items()]
    files = await asyncio.gather(*jobs)

    for name, raw in zip(LINES, files):
        dst = os.path.join(OUT, f"{name}.mp3")
        # asetrate 压音高（再沉一点）→ atempo 补回语速 → aecho 山谷混响 → 响度归一
        subprocess.run([
            FF, "-y", "-loglevel", "error", "-i", raw,
            "-af", "asetrate=44100*0.92,aresample=44100,atempo=1.06,"
                   "aecho=0.7:0.5:180|340:0.22|0.12,"
                   "loudnorm=I=-21:TP=-3:LRA=6",
            "-codec:a", "libmp3lame", "-b:a", "96k", dst,
        ], check=True)
        os.remove(raw)
        print(name, os.path.getsize(dst) // 1024, "KB")


asyncio.run(main())
