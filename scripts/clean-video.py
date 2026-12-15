"""
灵墟 · 视频去水印 + 转 H.264
- 从源视频逐帧读，对水印区域做 inpaint，再通过管道送给 ffmpeg 编码成浏览器能播的 H.264 mp4
用法:
    python scripts/clean-video.py <源视频> <输出.mp4> [水印框 x0,y0,x1,y1]
"""
import subprocess
import sys
import cv2
import numpy as np
import imageio_ffmpeg

src = sys.argv[1]
dst = sys.argv[2]
box = sys.argv[3] if len(sys.argv) > 3 else "1035,645,1280,720"

x0, y0, x1, y1 = [int(v) for v in box.split(",")]

cap = cv2.VideoCapture(src)
w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
fps = cap.get(cv2.CAP_PROP_FPS) or 24
n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))

mask = np.zeros((h, w), np.uint8)
mask[max(0, y0):min(h, y1), max(0, x0):min(w, x1)] = 255
mask = cv2.dilate(mask, np.ones((7, 7), np.uint8), iterations=2)

ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
cmd = [
    ffmpeg, "-y", "-loglevel", "error",
    "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{w}x{h}", "-r", str(fps), "-i", "-",
    "-an",
    "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-pix_fmt", "yuv420p",
    "-movflags", "+faststart",
    dst,
]
proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)

i = 0
while True:
    ok, f = cap.read()
    if not ok:
        break
    if mask.any():
        f = cv2.inpaint(f, mask, 4, cv2.INPAINT_TELEA)
    proc.stdin.write(f.tobytes())
    i += 1
    if i % 40 == 0:
        print(f"  {i}/{n} frames")
proc.stdin.close()
code = proc.wait()
cap.release()
if code != 0:
    print("ffmpeg failed:", code)
    sys.exit(1)
import os
print(f"done: {dst}  {os.path.getsize(dst)/1e6:.2f} MB  {w}x{h} {fps:.2f}fps  {i} frames")
