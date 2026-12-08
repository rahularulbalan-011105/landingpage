import { useEffect } from "react";
import { createFileRoute, redirect } from "@tanstack/react-router";

/**
 * Internal page used to render the cut-out part pictures in public/parts
 * (tools/parts-render/render.py). It only exists while developing.
 */
export const Route = createFileRoute("/parts-render")({
  beforeLoad: () => {
    if (!import.meta.env.DEV) throw redirect({ to: "/" });
  },
  component: PartsRender,
});

type Shot = (name: string, px: number, dir?: [number, number, number]) => Promise<string>;

function PartsRender() {
  useEffect(() => {
    let dead = false;
    (async () => {
      const THREE = await import("three");
      const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
      const { RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js");
      if (dead) return;
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.NeutralToneMapping;
      renderer.toneMappingExposure = 0.95;
      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environmentIntensity = 0.55;
      scene.add(new THREE.HemisphereLight(0xffffff, 0xd9dfdc, 0.55));
      const sun = new THREE.DirectionalLight(0xffffff, 1.1);
      sun.position.set(6, 12, 8);
      scene.add(sun);
      const camera = new THREE.PerspectiveCamera(22, 1, 0.01, 1000);
      const loader = new GLTFLoader();

      const shot: Shot = async (name, px, dir = [0.75, 0.8, 0.95]) => {
        const gltf = await loader.loadAsync(`/__models/${name}.glb`);
        const root = gltf.scene;
        root.traverse((o) => {
          const m = (o as import("three").Mesh).material as import("three").MeshStandardMaterial | undefined;
          if (!m) return;
          const old = (m.userData?.gltfExtensions as Record<string, { diffuseFactor?: number[] }> | undefined)?.KHR_materials_pbrSpecularGlossiness;
          if (old?.diffuseFactor) m.color.setRGB(old.diffuseFactor[0], old.diffuseFactor[1], old.diffuseFactor[2], THREE.LinearSRGBColorSpace);
          m.envMapIntensity = 0.7;
        });
        scene.add(root);
        const box = new THREE.Box3().setFromObject(root);
        const c = box.getCenter(new THREE.Vector3());
        const r = box.getSize(new THREE.Vector3()).length() / 2;
        const d = new THREE.Vector3(...dir).normalize();
        camera.position.copy(c).addScaledVector(d, (r / Math.sin((camera.fov * Math.PI) / 360)) * 1.02);
        camera.lookAt(c);
        camera.near = r / 50;
        camera.far = r * 20;
        camera.updateProjectionMatrix();
        sun.position.copy(c).add(new THREE.Vector3(0.5, 1, 0.7).multiplyScalar(r * 3));
        sun.target.position.copy(c);
        scene.add(sun.target);
        renderer.setSize(px, px, false);
        renderer.render(scene, camera);
        const url = renderer.domElement.toDataURL("image/png");
        scene.remove(root);
        return url;
      };
      (window as unknown as { __shot?: Shot }).__shot = shot;
    })();
    return () => {
      dead = true;
    };
  }, []);
  return <div className="p-4 text-sm">parts render</div>;
}
