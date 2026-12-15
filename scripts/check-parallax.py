"""
Lingxu video check: parallax detection (ASCII output, safe on Windows console)
Usage: python scripts/check-parallax.py <video path>
"""
import sys
import cv2
import numpy as np


def analyze(path):
    cap = cv2.VideoCapture(path)
    if not cap.isOpened():
        print("cannot open:", path)
        return
    n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    fps = cap.get(cv2.CAP_PROP_FPS) or 24
    w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    print(f"video: {w}x{h}  frames={n}  fps={fps:.2f}  dur={n / fps:.2f}s")

    picks = [0, n // 4, n // 2, (3 * n) // 4, n - 1]
    cap.set(cv2.CAP_PROP_POS_FRAMES, 0)

    def grab(i):
        cap.set(cv2.CAP_PROP_POS_FRAMES, i)
        ok, f = cap.read()
        return f if ok else None

    frames = [grab(i) for i in picks]
    frames = [f for f in frames if f is not None]
    if len(frames) < 2:
        print("frame grab failed")
        return
    gray = [cv2.cvtColor(cv2.resize(f, (960, 540)), cv2.COLOR_BGR2GRAY) for f in frames]

    print("\ninterval   zoom   flow_px   residual_parallax   verdict")
    residuals = []
    for k in range(len(gray) - 1):
        a, b = gray[k], gray[k + 1]
        pts = cv2.goodFeaturesToTrack(a, maxCorners=1200, qualityLevel=0.01, minDistance=7)
        if pts is None:
            continue
        nxt, st, _ = cv2.calcOpticalFlowPyrLK(a, b, pts, None)
        good = st.reshape(-1) == 1
        p0 = pts.reshape(-1, 2)[good]
        p1 = nxt.reshape(-1, 2)[good]
        if len(p0) < 30:
            continue
        H, mask = cv2.findHomography(p0, p1, cv2.RANSAC, 2.0)
        if H is None:
            continue
        inl = mask.reshape(-1) == 1
        if inl.sum() < 20:
            continue
        cx, cy = 480.0, 270.0
        T = np.array([[1, 0, -cx], [0, 1, -cy], [0, 0, 1]], np.float64)
        Hn = np.linalg.inv(T) @ H @ T
        s = float(np.sqrt(max(abs(Hn[0, 0] * Hn[1, 1] - Hn[0, 1] * Hn[1, 0]), 1e-9)))
        flow = p1 - p0
        move = float(np.median(np.linalg.norm(flow[inl], axis=1)))
        # residual after removing the best global homography (zoom/rotate/pan removed)
        pred = cv2.perspectiveTransform(p0.reshape(-1, 1, 2), H).reshape(-1, 2)
        resid = np.linalg.norm(p1 - pred, axis=1)[inl]
        residual = float(np.median(resid))
        # normalise by flow so a pure zoom is not counted as parallax
        ratio = residual / max(move, 1e-6)
        residuals.append(residual)
        if residual < 0.8:
            verdict = "none"
        elif ratio < 0.06:
            verdict = "none (pure zoom/pan)"
        elif residual < 2.5:
            verdict = "weak"
        else:
            verdict = "ok"
        print(f"{k}->{k+1}   {s:5.3f}   {move:7.2f}   {residual:8.2f} (ratio {ratio:5.3f})   {verdict}")
    cap.release()

    if not residuals:
        print("no usable pairs")
        return
    avg = float(np.mean(residuals))
    print(f"\navg residual = {avg:.2f} px")
    if avg >= 2.5:
        print("RESULT: OK -> camera really moved through space, reconstruction is viable")
    elif avg >= 0.8:
        print("RESULT: WEAK -> reconstruction will be flat-ish, need more real movement")
    else:
        print("RESULT: FAIL -> almost no parallax (only zoom/shake); a 3D world cannot be built from this")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)
    analyze(sys.argv[1])
