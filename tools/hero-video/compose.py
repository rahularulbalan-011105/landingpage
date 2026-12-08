"""
Builds the hero video: four robots side by side on the editor's white background. One at a
time opens up large while the other three stay small beside it, then the next one takes its
place. All four stand still; only the switching moves. The dog and the Solarvision rover are
single frames of screen recordings of the editor's simulator.

    python tools/hero-video/compose.py            # writes public/hero/*

Needs `pip install opencv-python numpy imageio-ffmpeg`, dog-vd.mp4 and solarvision-vd.mp4 in
the project root, and final_mars-rover.png / final_humanoid.png in tools/hero-video/stills.
"""
import subprocess
from pathlib import Path

import cv2
import imageio_ffmpeg
import numpy as np

ROOT = Path(__file__).resolve().parents[2]
STILLS = Path(__file__).resolve().parent / "stills"
OUT = ROOT / "public" / "hero"
W, H, FPS = 1536, 900, 60
PERIOD, STEP, SLIDE = 6.0, 1.5, 0.8  # loop length, time per robot, length of one switch
WIDE, NARROW = 786, 250              # 786 + 3 * 250 = 1536


def ease(x):
    """CSS cubic-bezier(0.73, 0, 0.22, 1): slow start, quick middle, soft landing."""
    x = min(1.0, max(0.0, x))
    lo, hi = 0.0, 1.0
    for _ in range(30):
        u = (lo + hi) / 2
        if 3 * u * (1 - u) ** 2 * 0.73 + 3 * u * u * (1 - u) * 0.22 + u ** 3 < x:
            lo = u
        else:
            hi = u
    u = (lo + hi) / 2
    return 3 * u * u * (1 - u) + u ** 3


def clean(img, view, soft):
    """Keep only the 3D view, fade its edges out, and make the near-white background pure white.
    Returns the "ink" on white paper, which is what gets composited."""
    h, w = img.shape[:2]
    x0, y0, x1, y1 = view
    xs, ys = np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32)
    mask = np.clip(np.minimum(xs - x0, x1 - xs) / soft, 0, 1)[None, :] * np.clip(np.minimum(ys - y0, y1 - ys) / soft, 0, 1)[:, None]
    f = np.clip(img.astype(np.float32) * (255.0 / 251.0), 0, 255)
    return np.clip((255 - f) * mask[..., None], 0, 255).astype(np.uint8)


class Robot:
    """Pictures of one robot, with where it is and how big it is in each: (time, cx, top, bottom, width)."""

    def __init__(self, frames, keys, start=0.0, fps=1.0):
        self.keys, self.start, self.fps = keys, start, fps
        self.levels = []
        for f in frames:  # full, half and quarter size, so shrinking never shimmers
            half = cv2.resize(f, None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA)
            self.levels.append((f, half, cv2.resize(half, None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA)))

    def draw(self, size, t, x, y, openness):
        """The robot at recording time `t`, centred on (x, y) of a blank sheet of `size`."""
        i = min(len(self.levels) - 1.001, max(0.0, (t - self.start) * self.fps)) if len(self.levels) > 1 else 0.0
        i, a = int(i), i - int(i)
        times = [k[0] for k in self.keys]
        cx, top, bottom, width = (float(np.interp(t, times, [k[j] for k in self.keys])) for j in (1, 2, 3, 4))
        small = min(212 / width, 300 / (bottom - top))
        large = min(600 / width, 590 / (bottom - top))
        scale = small + (large - small) * openness
        level = 0 if scale > 0.7 else 1 if scale > 0.35 else 2
        f = 2 ** level
        img = self.levels[i][level]
        if a >= 0.5 and i + 1 < len(self.levels):  # nearest real frame: blending doubles the legs
            img = self.levels[i + 1][level]
        k = scale * f
        m = np.float32([[k, 0, x - cx / f * k], [0, k, y - (top + bottom) / 2 / f * k]])
        return cv2.warpAffine(img, m, size, flags=cv2.INTER_CUBIC if k > 1 else cv2.INTER_LINEAR)


def film(name, t0, t1, view, keys, cursor=None):
    cap = cv2.VideoCapture(str(ROOT / name))
    fps = cap.get(cv2.CAP_PROP_FPS)
    cap.set(cv2.CAP_PROP_POS_FRAMES, round(t0 * fps))
    frames = []
    for _ in range(round((t1 - t0) * fps)):
        ok, f = cap.read()
        if not ok:
            break
        if cursor:  # paint out the mouse pointer
            x0, y0, x1, y1 = cursor
            roi = f[y0:y1, x0:x1]
            dark = (cv2.cvtColor(roi, cv2.COLOR_BGR2GRAY) < 150).astype(np.uint8) * 255
            if dark.any():
                f[y0:y1, x0:x1] = cv2.inpaint(roi, cv2.dilate(dark, np.ones((7, 7), np.uint8)), 4, cv2.INPAINT_TELEA)
        frames.append(clean(f, view, 110))
    return Robot(frames, keys, t0, fps)


def still(name, box):
    img = cv2.imread(str(STILLS / f"final_{name}.png"))
    h, w = img.shape[:2]
    x0, y0, x1, y1 = box
    return Robot([clean(img, (0, 0, w, h), 260)], [(0, (x0 + x1) / 2, y0, y1, x1 - x0)])


def one_frame(name, t, view, key):
    cap = cv2.VideoCapture(str(ROOT / name))
    cap.set(cv2.CAP_PROP_POS_MSEC, t * 1000)
    return Robot([clean(cap.read()[1], view, 110)], [key])


def main():
    robots = [
        one_frame("dog-vd.mp4", 10.4, (20, 160, 1440, 826), (0, 785, 358, 722, 330)),
        still("mars-rover", (706, 477, 1900, 1603)),
        one_frame("solarvision-vd.mp4", 4.2, (20, 160, 1440, 712), (0, 608, 262, 590, 300)),
        still("humanoid", (1053, 260, 1748, 1786)),
    ]
    def weights(t):
        """How open each robot is. They always add up to 1."""
        t %= PERIOD
        i = int(t // STEP)
        k = ease((t - i * STEP - (STEP - SLIDE)) / SLIDE)
        w = [0.0] * 4
        w[i] += 1 - k
        w[(i + 1) % 4] += k
        return w

    def frame(t):
        w = weights(t)
        ink = np.zeros((H, W, 3), np.float32)
        left = 0.0
        for i, robot in enumerate(robots):
            width = NARROW + (WIDE - NARROW) * w[i]
            x0, x1 = left, left + width
            left = x1
            xs = np.arange(W, dtype=np.float32) + 0.5
            slot = np.clip((np.minimum(xs - x0, x1 - xs) + 20) / 40, 0, 1)  # a soft edge between neighbours
            a, b = max(0, int(x0) - 24), min(W, int(x1) + 24)
            args = ((x0 + x1) / 2 - a, 450.0, w[i])
            sheet = robot.draw((b - a, H), 0.0, *args).astype(np.float32)
            ink[:, a:b] += sheet * slot[a:b][None, :, None]
        return 255.0 - np.clip(ink, 0, 255)

    ff = imageio_ffmpeg.get_ffmpeg_exe()
    OUT.mkdir(parents=True, exist_ok=True)
    enc = [ff, "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-"]
    tags = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"]
    x264 = tags + ["-c:v", "libx264", "-preset", "slow", "-profile:v", "high", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an"]
    big = subprocess.Popen(enc + ["-vf", "scale=out_color_matrix=bt709:out_range=tv"] + x264 + ["-crf", "21", str(OUT / "hero.mp4")], stdin=subprocess.PIPE)
    small = subprocess.Popen(enc + ["-vf", "fps=30,scale=960:562:flags=lanczos:out_color_matrix=bt709:out_range=tv"] + x264 + ["-crf", "22", str(OUT / "hero-small.mp4")], stdin=subprocess.PIPE)
    for n in range(round(PERIOD * FPS)):
        data = np.clip(frame(n / FPS) + 0.5, 0, 255).astype(np.uint8)
        big.stdin.write(data.tobytes())
        small.stdin.write(data.tobytes())
        if n == int(0.5 * FPS):
            cv2.imwrite(str(OUT / "hero-poster.jpg"), data, [cv2.IMWRITE_JPEG_QUALITY, 90])
    for p in (big, small):
        p.stdin.close()
        p.wait()

    (ROOT / "src" / "components" / "landing" / "heroChapters.ts").write_text(
        "// Written by tools/hero-video/compose.py. When each robot opens in public/hero/hero.mp4, in seconds.\n"
        f"export const HERO_VIDEO = {{ dog: 0, rover: 1.1, solarvision: 2.6, humanoid: 4.1, dogAgain: 5.6, duration: {PERIOD} }} as const;\n",
        encoding="utf-8",
    )
    print({p.name: f"{p.stat().st_size / 1e6:.1f} MB" for p in OUT.iterdir() if p.is_file()})


if __name__ == "__main__":
    main()
