"""Cut the generated walkthrough into hero chapters and render the closing fade.

walk1.mp4 (MAGI-2, 1920x1080, 25 fps, 10 s) starts on scene-04's last frame.
scene-05 = 0-4 s (living room, turn past the lamp)
scene-06 = 4-10 s (doorway into the main bedroom)
scene-07 = slow push on the final bedroom frame, fading to the page colour.

usage: python3 -I cut_walk.py <walk1.mp4> <out_dir>
"""
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np

src, out = sys.argv[1], Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
BG = np.array((0x13, 0x0E, 0x15), np.uint8)  # #150E13, BGR (page ground)

cap = cv2.VideoCapture(src)
frames = []
while True:
    ok, f = cap.read()
    if not ok:
        break
    frames.append(f)
assert len(frames) >= 240, len(frames)


def encode(name, imgs, fps):
    for variant, (w, h, gop, crf) in {"": (1920, 1080, 8, 20), "-mobile": (1280, 720, 4, 23)}.items():
        cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{w}x{h}",
               "-r", str(fps), "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", str(crf),
               "-g", str(gop), "-bf", "2", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an",
               str(out / f"{name}{variant}.mp4")]
        p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
        for k, im in enumerate(imgs):
            im = im if im.shape[1] == w else cv2.resize(im, (w, h), interpolation=cv2.INTER_AREA)
            if k == 0:
                cv2.imwrite(str(out / f"{name}{variant}-poster.jpg"), im, [cv2.IMWRITE_JPEG_QUALITY, 88])
            p.stdin.write(im.tobytes())
        p.stdin.close()
        assert p.wait() == 0
        print("wrote", name + variant)


cut = 100  # 4.0 s at 25 fps
encode("scene-05", frames[: cut + 1], 25)  # shares its last frame with scene-06's first
encode("scene-06", frames[cut:], 25)

# closing: 3 s push-in on the final frame, fading to the page background
last = frames[-1]
n = 72
outro = []
for i in range(n):
    t = i / (n - 1)
    e = t * t * (3 - 2 * t)
    z = 1 + 0.12 * e
    m = cv2.getRotationMatrix2D((960, 600), 0, z)
    im = cv2.warpAffine(last, m, (1920, 1080), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    a = max(0.0, (t - 0.35) / 0.65)
    a = a * a * (3 - 2 * a)
    im = cv2.addWeighted(np.full_like(im, BG), a, im, 1 - a, 0)
    outro.append(im)
encode("scene-07", outro, 24)
