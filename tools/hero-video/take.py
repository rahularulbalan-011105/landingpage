import time, re, sys, subprocess, imageio_ffmpeg
from pathlib import Path
from playwright.sync_api import sync_playwright
out = Path(__file__).parent / "presets"
ff = imageio_ffmpeg.get_ffmpeg_exe()
BASE = "http://localhost:5173/Imaginarium/"
ZOOM = {"robot-dog": 0.82, "humanoid": 1.1, "mars-rover": 1.25}.get(sys.argv[1], 1)
STILL = sys.argv[1] != "robot-dog"
FRONT = sys.argv[1] in ("robot-dog", "humanoid", "k-1000", "solarvision-rover")
NAME = sys.argv[1]; KEYS = sys.argv[2] if len(sys.argv) > 2 else ""
DUR = 5.6
PREP = """async ({ base }) => {
  const urls = performance.getEntriesByType('resource').map((e) => e.name)
  const mod = (path) => import(urls.find((u) => u.includes(path)) ?? base + path)
  const THREE = await mod('node_modules/.vite/deps/three.js')
  const { sceneManager } = await mod('src/managers/SceneManager.js')
  for (let i = 0; i < 80 && !sceneManager.camera; i++) await new Promise((r) => setTimeout(r, 250))
  const objs = sceneManager.scene.children.filter(c => c.userData && c.userData.id)
  const order = [...objs.filter(o => o.type === 'Mesh'), ...objs.filter(o => o.type !== 'Mesh')]
  window.__objs = objs; window.__order = order
  window.__pop = (total = 1700, dur = 380) => {
    const gap = Math.min(150, Math.max(18, (total - dur) / order.length))
    order.forEach((o, i) => setTimeout(() => {
      const s0 = o.userData.__s ?? (o.userData.__s = o.scale.clone())
      o.visible = true; const t0 = performance.now()
      const step = () => { const k = Math.min(1, (performance.now() - t0) / dur); const e = 1 - Math.pow(1 - k, 3)
        o.scale.copy(s0).multiplyScalar(0.7 + 0.3 * e); if (k < 1) requestAnimationFrame(step) }
      step()
    }, i * gap))
  }
  objs.forEach(o => { o.userData.__s = o.scale.clone(); o.visible = false })
  if (__STILL__) { const oc = sceneManager.orbitControls, cam = sceneManager.camera; const box = new THREE.Box3(); objs.forEach(o => box.expandByObject(o)); const center = box.getCenter(new THREE.Vector3()); const r = box.getBoundingSphere(new THREE.Sphere()).radius; const size = box.getSize(new THREE.Vector3()); const tall = Math.max(1, size.y / Math.max(size.x, size.z) * 0.75); const dir = new THREE.Vector3(__DX__, 0.85, __FRONT__ ? -1.2 : 1.2).normalize(); cam.position.copy(center).addScaledVector(dir, r / Math.sin((cam.fov * Math.PI) / 360) * 0.85 * tall * __ZOOM__); oc.target.copy(center); oc.update() } else { const oc = sceneManager.orbitControls, cam = sceneManager.camera; cam.position.sub(oc.target).multiplyScalar(__ZOOM__).add(oc.target); oc.update() }
  sceneManager.orbitControls.autoRotate = true; sceneManager.orbitControls.autoRotateSpeed = __SPEED__
  const ctr = () => { let x=0,y=0,z=0; objs.forEach(o=>{x+=o.position.x;y+=o.position.y;z+=o.position.z}); const n=objs.length; return [x/n,y/n,z/n] }
  let c0 = ctr(); window.__follow = false
  const oc2 = sceneManager.orbitControls, cam2 = sceneManager.camera
  const loop = () => { if (window.__follow) { const c = ctr(); const d=[c[0]-oc2.target.x,0,c[2]-oc2.target.z]; oc2.target.x+=d[0]*0.1; oc2.target.z+=d[2]*0.1; cam2.position.x+=d[0]*0.1; cam2.position.z+=d[2]*0.1 } requestAnimationFrame(loop) }
  loop()
  return objs.length
}"""
def click(pg, txt, **k): pg.get_by_text(txt, exact=True).first.click(**k)
with sync_playwright() as p:
    b = p.chromium.launch(channel="msedge", headless=False, args=["--window-position=0,0","--window-size=1252,812","--use-gl=angle","--use-angle=d3d11","--ignore-gpu-blocklist"])
    ctx = b.new_context(no_viewport=True); pg = ctx.new_page()
    pg.route(re.compile(r".*(script\.google\.com|google-analytics|googletagmanager).*"), lambda r: r.abort())
    pg.goto(BASE, wait_until="networkidle"); time.sleep(2)
    pg.evaluate("""async ({ base, name }) => {
      const data = await (await fetch(`${base}presets/${name}.json`)).json()
      window.dispatchEvent(new CustomEvent('constructa:load-project', { detail: data }))
    }""", {"base": BASE, "name": NAME})
    time.sleep(4)
    try: pg.locator('button[aria-label="Close"]').first.click(timeout=2000)
    except Exception: pg.keyboard.press("Escape")
    time.sleep(.8)
    try: click(pg, "Got it", timeout=1500)
    except Exception: pass
    try: pg.locator('button[aria-label="Close panel"]').first.click(timeout=1500)
    except Exception: print("no panel close")
    time.sleep(.8)
    pg.mouse.move(600, 400); pg.keyboard.press("f"); time.sleep(1.2)
    print(pg.evaluate(PREP.replace("__ZOOM__", str(ZOOM)).replace("__STILL__", "true" if STILL else "false").replace("__FRONT__", "true" if FRONT else "false").replace("__DX__", "0.4" if sys.argv[1] == "humanoid" else "1").replace("__SPEED__", "0.35" if STILL else "1.4"), {"base": BASE})); time.sleep(.8)
    pg.mouse.move(1200, 780)
    rec = subprocess.Popen([ff,"-y","-loglevel","error","-f","gdigrab","-framerate","60","-draw_mouse","0","-i","desktop",
        "-vf","crop=1536:900:16:102","-c:v","libx264","-preset","veryfast","-crf","14","-pix_fmt","yuv420p",str(out/f"seg_{NAME}.mp4")], stdin=subprocess.PIPE)
    time.sleep(1.0)
    T0 = time.perf_counter()
    def at(t):
        d = t - (time.perf_counter() - T0)
        if d > 0: time.sleep(d)
    at(0.1); pg.evaluate("window.__pop(1700)")
    if STILL:
        at(5.0); rec.stdin.write(b"q"); rec.stdin.flush(); rec.wait(timeout=20); b.close(); sys.exit()
    at(2.0); pg.evaluate("window.__follow = true"); click(pg, "Simulate"); at(2.25); click(pg, "Lab floor")
    at(2.4)
    try: pg.locator("text=Simulating").first.locator("xpath=..").locator("button").first.click(timeout=2500)
    except Exception as e: print("collapse failed")
    if False:
        at(3.1); pg.keyboard.down("ArrowUp"); at(4.9); pg.keyboard.up("ArrowUp")
    at(DUR)
    rec.stdin.write(b"q"); rec.stdin.flush(); rec.wait(timeout=20)
    b.close()
