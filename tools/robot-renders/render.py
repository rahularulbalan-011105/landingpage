"""
Renders sharp pictures of the editor's starter robots for the landing page.

It opens each starter project (public/presets/*.json in the Imaginarium editor repo) in a
locally running copy of the editor, frames the whole robot the same way the editor's own
thumbnail tool does, and saves a large picture with the empty space trimmed away.

Needs the editor running locally (npm run dev in the editor repo, port 5173) and
`pip install playwright pillow`.

    python tools/robot-renders/render.py robot-dog humanoid mars-rover 2-wheel-chassis solarvision-rover

Writes public/robots/render/<name>.webp.
"""
import io, re, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parents[2]
BASE = "http://localhost:5173/Imaginarium/"
ZOOM = {"mars-rover": 1.35, "k-1000": 1.1, "2-wheel-chassis": 1.1, "4-wheel-chassis": 1.1}  # camera pull-back for robots that came out too close
FRONT =["robot-dog", "humanoid", "k-1000", "solarvision-rover"]  # robots that face -Z read best from the front

FRAME = """async ({ base, file, front, zoom }) => {
  const urls = performance.getEntriesByType('resource').map((e) => e.name)
  const mod = (path) => import(urls.find((u) => u.includes(path)) ?? base + path)
  const THREE = await mod('node_modules/.vite/deps/three.js')
  const { sceneManager } = await mod('src/managers/SceneManager.js')
  const { objectManager } = await mod('src/managers/ObjectManager.js')
  const { useSceneStore } = await mod('src/stores/sceneStore.js')
  const { useUiStore } = await mod('src/stores/uiStore.js')
  for (let i = 0; i < 80 && !sceneManager.camera; i++) await new Promise((r) => setTimeout(r, 250))
  useSceneStore.getState().selectObject?.(null)
  useUiStore.getState().setPanelOpen(false)
  if (useSceneStore.getState().gridVisible) useSceneStore.getState().toggleGrid()
  if (useSceneStore.getState().axesVisible) useSceneStore.getState().toggleAxes()
  const box = new THREE.Box3()
  for (const m of objectManager.getAllMeshes()) if (m.visible) box.expandByObject(m)
  const center = box.getCenter(new THREE.Vector3())
  const r = box.getBoundingSphere(new THREE.Sphere()).radius
  const cam = sceneManager.camera
  const dir = new THREE.Vector3(1, 0.85, front ? -1.2 : 1.2).normalize()
  const size = box.getSize(new THREE.Vector3())
  const tall = Math.max(1, size.y / Math.max(size.x, size.z) * 0.75)
  cam.position.copy(center).addScaledVector(dir, r / Math.sin((cam.fov * Math.PI) / 360) * 0.85 * tall * zoom)
  sceneManager.orbitControls.target.copy(center)
  sceneManager.orbitControls.update()
  sceneManager.requestRender?.(500)
  const style = document.createElement('style')
  style.textContent = 'header,nav,footer,[role=toolbar],[role=dialog],[aria-label="View cube"],.absolute:not(canvas){visibility:hidden!important}'
  document.head.appendChild(style)
}"""


def trim(im: Image.Image, margin: float = 0.05) -> Image.Image:
    """Cut away the empty background around the robot and leave an even margin."""
    im = im.convert("RGB")
    diff = ImageChops.difference(im, Image.new("RGB", im.size, im.getpixel((2, 2)))).convert("L").point(lambda v: 255 if v > 14 else 0)
    box = diff.getbbox()
    if not box:
        return im
    x0, y0, x1, y1 = box
    pad = int(max(x1 - x0, y1 - y0) * margin)
    return im.crop((max(0, x0 - pad), max(0, y0 - pad), min(im.width, x1 + pad), min(im.height, y1 + pad)))


def main(names):
    out = ROOT / "public" / "robots" / "render"
    out.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(channel="msedge", args=["--use-gl=angle", "--use-angle=d3d11", "--ignore-gpu-blocklist"])
        for name in names:
            page = b.new_page(viewport={"width": 1600, "height": 1000}, device_scale_factor=2)
            page.route(re.compile(r".*(script\.google\.com|google-analytics|googletagmanager).*"), lambda r: r.abort())
            page.goto(BASE, wait_until="networkidle")
            time.sleep(1.5)
            page.evaluate(
                """async ({ base, name }) => {
                  const data = await (await fetch(`${base}presets/${name}.json`)).json()
                  window.dispatchEvent(new CustomEvent('constructa:load-project', { detail: data }))
                }""",
                {"base": BASE, "name": name},
            )
            time.sleep(5)
            page.evaluate(FRAME, {"base": BASE, "file": name, "front": name in FRONT, "zoom": ZOOM.get(name, 1.0)})
            time.sleep(1.8)
            shot = Image.open(io.BytesIO(page.locator("canvas").first.screenshot()))
            result = trim(shot)
            result.thumbnail((1400, 1400), Image.LANCZOS)
            result.save(out / f"{name}.webp", "WEBP", quality=90, method=6)
            print(f"{name}: {result.size}  {(out / f'{name}.webp').stat().st_size // 1024} KB", flush=True)
            page.close()
        b.close()


if __name__ == "__main__":
    main(sys.argv[1:] or ["robot-dog", "humanoid", "mars-rover", "2-wheel-chassis", "solarvision-rover"])
