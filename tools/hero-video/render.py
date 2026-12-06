"""
Films the hero video for the landing page.

The 3D robot used to run live in every visitor's browser, which is what made it
stutter on slower computers. Here it is filmed once, frame by frame on a fixed
clock, so the finished video is perfectly smooth anywhere.

Needs: the dev server running (npm run dev), `pip install playwright pillow imageio-ffmpeg`,
and the editor's part models in tools/hero-video/models (arduino_uno, l298n, ir_sensor,
motor_bo, ultrasonic and wheel_full .glb, from the editor repo's assets-src/models).

    python tools/hero-video/render.py              # film everything (~3 minutes)
    python tools/hero-video/render.py --stills     # just save a few test pictures

Writes public/hero/hero.mp4, hero-small.mp4, hero-poster.jpg and
src/components/landing/heroChapters.ts (the chapter times the page reads).
"""
import argparse, json, shutil, subprocess, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright
import imageio_ffmpeg

ROOT = Path(__file__).resolve().parents[2]
URL = "http://localhost:8080/hero-render"
MODELS = Path(__file__).resolve().parent / "models"
FPS = 30
SCALE = 2.0  # filmed at 2240x1400 and shrunk to 1600x1000, which smooths every edge

# Story positions (the same numbers the scene uses) and how long each part lasts, in seconds.
STEP_WIRE, STEP_CODE = 0.26, 0.57
CAD_END, WIRE_END, TYPE_END, UPLOAD_END = 0.245, 0.57, 0.68, 0.76
LEAD, CAD, HOLD, WIRE, TYPE, UPLOAD, DRIVE = 0.2, 2.2, 0.2, 3.0, 1.4, 1.0, 4.4
FADE_IN, FADE_OUT = 0.25, 0.5


def position(t: float) -> float:
    """Where the story is at time t."""
    marks = [(LEAD, 0.0), (LEAD + CAD, CAD_END), (LEAD + CAD + HOLD, CAD_END)]
    marks.append((marks[-1][0] + WIRE, WIRE_END))
    marks.append((marks[-1][0] + TYPE, TYPE_END))
    marks.append((marks[-1][0] + UPLOAD, UPLOAD_END))
    marks.append((marks[-1][0] + DRIVE, 1.0))
    if t <= marks[0][0]:
        return 0.0
    for (t0, p0), (t1, p1) in zip(marks, marks[1:]):
        if t <= t1:
            return p0 + (p1 - p0) * (t - t0) / (t1 - t0) if t1 > t0 else p1
    return 1.0


def chapters():
    wire_at = LEAD + CAD + HOLD
    code_at = wire_at + WIRE
    return {"cad": 0.0, "wire": round(wire_at - 0.15, 2), "code": round(code_at - 0.15, 2), "duration": round(code_at + TYPE + UPLOAD + DRIVE, 2)}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--stills", action="store_true", help="save a few test pictures instead of filming")
    args = ap.parse_args()
    total = chapters()["duration"]
    n = int(total * FPS)
    work = Path(__file__).resolve().parent / "_frames"
    shutil.rmtree(work, ignore_errors=True)
    work.mkdir(parents=True)

    with sync_playwright() as p:
        b = p.chromium.launch(channel="msedge", args=["--use-gl=angle", "--use-angle=d3d11", "--ignore-gpu-blocklist"])
        page = b.new_page(viewport={"width": 1120, "height": 700}, device_scale_factor=SCALE)
        page.route("**/script.google.com/**", lambda r: r.abort())  # keep this out of the analytics
        # the editor's own part models (copied from its repo) are served to the film page from here
        page.route("**/__models/*", lambda r: r.fulfill(path=str(MODELS / r.request.url.split("/")[-1]), content_type="model/gltf-binary"))
        page.goto(URL, wait_until="networkidle", timeout=120000)
        page.wait_for_function("window.__hero !== undefined", timeout=60000)
        frame = page.locator("#hero-frame")
        picks = {int(x * n) for x in (0.05, 0.1, 0.16, 0.25, 0.4, 0.5, 0.6, 0.7, 0.8, 0.95)} if args.stills else None
        started = time.time()
        for i in range(n):
            t = i / FPS
            page.evaluate("([dt, p]) => window.__hero.render(dt, p)", [1 / FPS, position(t)])
            if picks is None or i in picks:
                frame.screenshot(path=str(work / f"f{i:05d}.jpg"), type="jpeg", quality=96)
            if i % 60 == 0:
                print(f"frame {i}/{n}  {time.time() - started:.0f}s", flush=True)
        b.close()

    if args.stills:
        print("stills in", work)
        return

    ff = imageio_ffmpeg.get_ffmpeg_exe()
    out = ROOT / "public" / "hero"
    out.mkdir(parents=True, exist_ok=True)
    fades = f"fade=t=in:st=0:d={FADE_IN}:color=white,fade=t=out:st={total - FADE_OUT:.2f}:d={FADE_OUT}:color=white"
    for name, size, crf in (("hero.mp4", "1600:1000", 27), ("hero-small.mp4", "960:600", 25)):
        subprocess.run(
            [ff, "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", str(work / "f%05d.jpg"),
             "-vf", f"scale={size}:flags=lanczos,{fades},format=yuv420p",
             "-c:v", "libx264", "-preset", "slow", "-crf", str(crf), "-profile:v", "high", "-movflags", "+faststart", "-an", str(out / name)],
            check=True,
        )
    # the picture shown before the video loads, and for people who prefer no motion: the finished wiring
    still = int((LEAD + CAD + HOLD + WIRE + 0.6) * FPS)
    subprocess.run([ff, "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", str(work / "f%05d.jpg"), "-vf", f"select=eq(n\\,{still}),scale=1600:1000:flags=lanczos", "-frames:v", "1", "-q:v", "3", str(out / "hero-poster.jpg")], check=True)

    c = chapters()
    (ROOT / "src" / "components" / "landing" / "heroChapters.ts").write_text(
        "// Written by tools/hero-video/render.py. Start time, in seconds, of each step in public/hero/hero.mp4.\n"
        f"export const HERO_VIDEO = {json.dumps(c)} as const;\n",
        encoding="utf-8",
    )
    shutil.rmtree(work, ignore_errors=True)
    print("done:", {f.name: f"{f.stat().st_size / 1e6:.1f} MB" for f in out.iterdir()}, c)


if __name__ == "__main__":
    sys.exit(main())


