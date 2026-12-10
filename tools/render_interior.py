"""Render interior continuation clips (scenes 05-07) from real frames of scene-04.

Each clip is a camera move (Catmull-Rom path through keyframes of centre x/y and
zoom) over a still taken from the existing film, with optional in-clip
crossfades between stills and a fade to the page background at the end.
Frames are piped to ffmpeg as raw BGR.

usage: python3 -I render_interior.py <frames_dir> <out_dir>
"""
import math
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np

FPS = 24
BG = (0x26, 0x1A, 0x0E)  # #0E1A26 in BGR

frames_dir = Path(sys.argv[1])
out_dir = Path(sys.argv[2])
out_dir.mkdir(parents=True, exist_ok=True)

SRC = {
    "window": cv2.imread(str(frames_dir / "last04.png")),  # final frame of scene-04
    "wide": cv2.imread(str(frames_dir / "f04_1.6.png")),   # living / kitchen / dining
}
for k, v in SRC.items():
    assert v is not None and v.shape[:2] == (1080, 1920), k


def ease(t):
    # smootherstep: zero velocity at clip ends only
    t = min(1.0, max(0.0, t))
    return t * t * t * (t * (6 * t - 15) + 10)


def catmull(points, u):
    """points: list of (t, x, y, logz). u in 0..1 (already eased)."""
    ts = [p[0] for p in points]
    i = 0
    while i < len(points) - 2 and u > ts[i + 1]:
        i += 1
    p0 = points[max(i - 1, 0)]
    p1 = points[i]
    p2 = points[i + 1]
    p3 = points[min(i + 2, len(points) - 1)]
    span = max(p2[0] - p1[0], 1e-6)
    s = (u - p1[0]) / span
    out = []
    for k in range(1, 4):
        a, b, c, d = p0[k], p1[k], p2[k], p3[k]
        out.append(0.5 * ((2 * b) + (-a + c) * s + (2 * a - 5 * b + 4 * c - d) * s * s
                          + (-a + 3 * b - 3 * c + d) * s ** 3))
    return out


def view(src, cx, cy, z, w, h):
    """Crop centred (cx,cy) at zoom z (1 = full 1920 width) resized to w x h."""
    sh, sw = src.shape[:2]
    cw = sw / z
    ch = cw * h / w
    cx = min(max(cx, cw / 2), sw - cw / 2)
    cy = min(max(cy, ch / 2), sh - ch / 2)
    s = w / cw
    m = np.float32([[s, 0, w / 2 - s * cx], [0, s, h / 2 - s * cy]])
    return cv2.warpAffine(src, m, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)


def track(src, keys):
    pts = [(t, x, y, math.log(z)) for (t, x, y, z) in keys]
    return src, pts


def render(name, seconds, layers, w, h, fade_out=None, gop=8, crf=20):
    """layers: list of (src_key, keys, alpha_fn(u)) composited in order."""
    n = round(seconds * FPS)
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24",
           "-s", f"{w}x{h}", "-r", str(FPS), "-i", "-",
           "-vf", "unsharp=5:5:0.35:5:5:0",
           "-c:v", "libx264", "-preset", "veryfast", "-crf", str(crf),
           "-g", str(gop), "-bf", "2", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
           "-an", str(out_dir / f"{name}.mp4")]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    bg = np.full((h, w, 3), BG, np.uint8)
    for i in range(n):
        t = i / (n - 1)
        u = ease(t)
        frame = None
        for key, keys, alpha in layers:
            x, y, lz = catmull([(k[0], k[1], k[2], math.log(k[3])) for k in keys], u)
            img = view(SRC[key], x, y, math.exp(lz), w, h)
            a = alpha(t)
            if frame is None or a >= 1:
                frame = img
            elif a > 0:
                frame = cv2.addWeighted(img, a, frame, 1 - a, 0)
        if fade_out is not None and t > fade_out:
            a = ease((t - fade_out) / (1 - fade_out))
            frame = cv2.addWeighted(bg, a, frame, 1 - a, 0)
        if i == 0:
            cv2.imwrite(str(out_dir / f"{name}-poster.jpg"), frame, [cv2.IMWRITE_JPEG_QUALITY, 88])
        proc.stdin.write(frame.tobytes())
    proc.stdin.close()
    assert proc.wait() == 0, name


def ramp(a, b):
    return lambda t: ease((t - a) / (b - a))


ON = lambda t: 1.0

# ---- keyframes: (u, cx, cy, zoom) in 1920x1080 source pixels ----
PLAN = {
    "desktop": {
        "05": [("window", [(0, 960, 540, 1.0), (0.45, 820, 500, 1.14), (1, 1182, 600, 1.3)], ON)],
        "06": [
            ("window", [(0, 1182, 600, 1.3), (1, 1260, 620, 1.42)], ON),
            ("wide", [(0, 900, 560, 1.2), (0.55, 1000, 600, 1.38), (1, 1320, 630, 1.62)], ramp(0.0, 0.3)),
        ],
        "07": [
            ("wide", [(0, 1320, 630, 1.62), (1, 1360, 600, 1.75)], ON),
            ("window", [(0, 860, 520, 1.12), (0.5, 800, 480, 1.3), (1, 780, 470, 1.55)], ramp(0.08, 0.38)),
        ],
    },
    # phones show only the centre ~26% of a 16:9 frame, so subjects are centred
    "mobile": {
        "05": [("window", [(0, 960, 540, 1.0), (0.45, 800, 520, 1.2), (1, 1280, 640, 1.5)], ON)],
        "06": [
            ("window", [(0, 1280, 640, 1.5), (1, 1330, 650, 1.6)], ON),
            ("wide", [(0, 950, 600, 1.35), (0.5, 1040, 640, 1.55), (1, 1500, 640, 2.2)], ramp(0.0, 0.3)),
        ],
        "07": [
            ("wide", [(0, 1500, 640, 2.2), (1, 1520, 620, 2.35)], ON),
            ("window", [(0, 820, 520, 1.25), (0.5, 780, 490, 1.45), (1, 770, 470, 1.7)], ramp(0.08, 0.38)),
        ],
    },
}
SECONDS = {"05": 3.5, "06": 4.0, "07": 3.5}

for variant, (w, h, gop, crf) in {"desktop": (1920, 1080, 8, 21), "mobile": (1280, 720, 4, 23)}.items():
    for sid, layers in PLAN[variant].items():
        name = f"scene-{sid}" + ("-mobile" if variant == "mobile" else "")
        render(name, SECONDS[sid], layers, w, h, fade_out=0.72 if sid == "07" else None, gop=gop, crf=crf)
        print("rendered", name)
