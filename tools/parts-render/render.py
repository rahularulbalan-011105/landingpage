"""
Renders the part pictures in public/parts from the editor's own 3D models, at a size
that stays sharp on big screens. Transparent background, cropped to the part.

Needs: the dev server (npm run dev), `pip install playwright pillow`, and the editor
repo's assets-src/models folder (pass it with --models).

    python tools/parts-render/render.py --models <path to assets-src/models>
"""
import argparse, base64, io, re, sys
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
URL = "http://localhost:8080/parts-render"
SIZE = 1800  # drawn this big, then cropped and shrunk to MAX
MAX = 1000
# picture name -> model file
PARTS = {"arduino": "arduino_uno", "ultrasonic": "ultrasonic", "servo": "servo", "driver": "l298n", "motor": "motor_bo", "ir": "ir_sensor", "esp32": "esp32", "dht11": "dht11"}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--models", required=True)
    ap.add_argument("--only", nargs="*")
    ap.add_argument("--out", default=str(ROOT / "public" / "parts"))
    a = ap.parse_args()
    models, out = Path(a.models), Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(channel="msedge", args=["--use-gl=angle", "--use-angle=d3d11", "--ignore-gpu-blocklist"])
        pg = b.new_page(viewport={"width": 800, "height": 600})
        pg.route("**/__models/*", lambda r: r.fulfill(path=str(models / r.request.url.split("/")[-1]), content_type="model/gltf-binary"))
        pg.goto(URL, wait_until="load", timeout=120000)
        pg.wait_for_function("window.__shot !== undefined", timeout=60000)
        for name, model in PARTS.items():
            if a.only and name not in a.only:
                continue
            url = pg.evaluate("([m, px]) => window.__shot(m, px)", [model, SIZE])
            im = Image.open(io.BytesIO(base64.b64decode(url.split(",")[1]))).convert("RGBA")
            im = im.crop(im.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox())
            im.thumbnail((MAX, MAX), Image.LANCZOS)
            im.save(out / f"{name}.webp", "WEBP", quality=90, method=6)
            print(name, im.size)
        b.close()


if __name__ == "__main__":
    sys.exit(main())
