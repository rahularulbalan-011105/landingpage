import { useEffect, useRef } from "react";
import type * as T from "three";

/**
 * One line-following robot, start to finish, built from the editor's own part models
 * (Arduino UNO, L298N driver, BO motors, wheels, IR and ultrasonic sensors):
 * the body snaps together → electronics land and wire up → code uploads and it follows the line.
 *
 * This scene is only used to film the hero video (see HeroStage and tools/hero-video).
 * It draws one frame at a time on a fixed clock, so the video is perfectly smooth.
 * 1 unit = 10 mm.
 */

/** The floor colour behind everything: a soft grey-green, not glaring white. */
export const BACKDROP = 0xf0f4f2;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const easeOutBack = (t: number) => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2);
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const smooth = (t: number) => t * t * (3 - 2 * t);

// ── Timeline (shared with the panels so checklists tick in sync) ─────────────

export const STORY = {
  stepAt: [0, 0.26, 0.57],
  build: [
    { name: "Chassis plate", at: [0.03, 0.1] },
    { name: "BO motor ×4", at: [0.08, 0.17] },
    { name: "Wheels ×4", at: [0.15, 0.24] },
  ],
  // the last entry is always the jumper wires
  wire: [
    { name: "Arduino UNO", at: [0.27, 0.32] },
    { name: "L298N driver", at: [0.31, 0.36] },
    { name: "IR line sensors ×3", at: [0.35, 0.4] },
    { name: "HC-SR04 sonar", at: [0.39, 0.43] },
    { name: "Jumper wires", at: [0.43, 0.55] },
  ],
  code: { type: [0.58, 0.68], upload: [0.68, 0.76], drive: [0.76, 1] },
} as const;

const C = {
  chassis: 0x4fdb83,
  black: 0x1a1d1f,
  grid: 0xcfe8d6,
  line: 0x141a17,
  axisX: 0x2fb36b,
  axisZ: 0x3b82f6,
  ink: 0x141a17,
  orange: 0xff6b35,
};

// layout of the robot, in units of 10 mm
const WHEEL_R = 3.25; // Ø65 mm wheels
const WHEEL_X = 6.4; // wheelbase 128 mm
const WHEEL_Z = 6.9;
const MOTOR_Z = 3.9;
const DECK = 2.4; // top of the chassis plate
const SENSOR_X = 10.05; // how far ahead of the robot's centre the IR sensors sit
const SENSOR_Z = [-1.7, 0, 1.7];
const DRIVE_SPEED = 11; // units per second
const DRIVE_VIEW = 70; // camera distance while driving
const BEND_FROM = 12; // the track runs straight up to here, then weaves
const BEND_LENGTH = 64; // one full weave; a multiple of the grid spacing so the drive can loop unseen

type Part = {
  name: string;
  obj: T.Object3D;
  win: readonly [number, number];
  homeP: T.Vector3;
  homeQ: T.Quaternion;
  fromP: T.Vector3;
  fromQ: T.Quaternion;
};

type Props = {
  /** Story position, 0 → 1. */
  progressRef: React.MutableRefObject<number>;
  /** Element the upload packets fly out of (the code card). */
  sourceRef?: React.RefObject<HTMLElement | null>;
  className?: string;
  /** Where the part models are served from. */
  modelBase?: string;
  /**
   * Hands back a function that draws exactly one frame of the given length at a
   * given story position.
   */
  onFrameApi: (api: { advance: (dt: number, p: number) => void }) => void;
};

export function CarStoryStage({ progressRef, sourceRef, className, modelBase = "/__models/", onFrameApi }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    let teardown = () => {};

    const start = async () => {
      const THREE = await import("three");
      const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
      const { RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js");
      const { RoundedBoxGeometry: RoundedBox } = await import("three/examples/jsm/geometries/RoundedBoxGeometry.js");
      if (disposed) return;

      const renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setClearColor(BACKDROP);
      renderer.toneMappingExposure = 0.74;
      renderer.setPixelRatio(window.devicePixelRatio || 1);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.NeutralToneMapping;
      const canvas = renderer.domElement;
      canvas.style.display = "block";
      host.prepend(canvas);

      const disposables: { dispose(): void }[] = [];
      const keep = <X extends { dispose(): void }>(x: X) => (disposables.push(x), x);
      const std = (color: number, roughness = 0.55, metalness = 0) => keep(new THREE.MeshStandardMaterial({ color, roughness, metalness }));
      const mesh = (geo: T.BufferGeometry, mat: T.Material) => new THREE.Mesh(keep(geo), mat);
      const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

      // ── The real part models ──
      const loader = new GLTFLoader();
      const models: Record<string, T.Object3D> = {};
      await Promise.all(
        ["arduino_uno", "l298n", "ir_sensor", "motor_bo", "ultrasonic"].map(async (name) => {
          const gltf = await loader.loadAsync(`${modelBase}${name}.glb`);
          gltf.scene.traverse((o) => {
            const m = (o as T.Mesh).material as T.MeshStandardMaterial | undefined;
            if (!m) return;
            // the IR sensor stores its colours in an older material format; read them from there
            const old = (m.userData?.gltfExtensions as Record<string, { diffuseFactor?: number[] }> | undefined)?.KHR_materials_pbrSpecularGlossiness;
            if (old?.diffuseFactor) m.color.setRGB(old.diffuseFactor[0], old.diffuseFactor[1], old.diffuseFactor[2], THREE.LinearSRGBColorSpace);
            m.envMapIntensity = 0.6;
          });
          models[name] = gltf.scene;
        }),
      );
      if (disposed) return;

      /** A copy of a model, with the middle of its bounding box moved to the origin. */
      const centred = (name: string) => {
        const g = new THREE.Group();
        const inner = models[name].clone(true);
        const box = new THREE.Box3().setFromObject(inner);
        inner.position.sub(box.getCenter(new THREE.Vector3()));
        g.add(inner);
        return { g, inner, size: box.getSize(new THREE.Vector3()) };
      };
      /** Rests a group's lowest point at the given height. */
      const sitAt = (g: T.Object3D, y: number) => {
        g.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(g);
        g.position.y += y - box.min.y;
      };

      // ── Scene ──
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 600);
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = keep(pmrem.fromScene(new RoomEnvironment(), 0.04)).texture;
      scene.environmentIntensity = 0.36;
      scene.add(new THREE.HemisphereLight(0xffffff, 0xcdd6d1, 0.4));
      const sun = new THREE.DirectionalLight(0xffffff, 0.95);
      sun.position.set(14, 30, 12);
      scene.add(sun);

      const floor = new THREE.Group(); // travels with the robot so the floor never runs out
      const grid = new THREE.GridHelper(300, 150, C.grid, C.grid);
      keep(grid.geometry);
      keep(grid.material as T.Material);
      // dev-only film modes (tools/hero-video): "body" | "electronics" | "run" strip the editor furniture for clean product shots
      const clean = (typeof window !== "undefined" && (window as unknown as { __heroClean?: string }).__heroClean) || "";
      if (!clean) floor.add(grid);
      scene.add(floor);
      const axis = (pts: T.Vector3[], color: number) =>
        new THREE.Line(keep(new THREE.BufferGeometry().setFromPoints(pts)), keep(new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.85 })));
      if (!clean) scene.add(axis([V(-150, 0.01, 0), V(150, 0.01, 0)], C.axisX), axis([V(0, 0.01, -150), V(0, 0.01, 150)], C.axisZ));

      // ── The track: a black line on the floor, there from the first frame ──
      const bend = (x: number) => (x <= BEND_FROM ? 0 : 4 * (1 - Math.cos(((x - BEND_FROM) / BEND_LENGTH) * Math.PI * 2)));
      const trackCurve = new THREE.CatmullRomCurve3(Array.from({ length: 141 }, (_, i) => -60 + i * 2).map((x) => V(x, 0.04, bend(x))));
      const SAMPLES = 2400;
      const track = trackCurve.getSpacedPoints(SAMPLES);
      const trackStep = trackCurve.getLength() / SAMPLES;
      {
        const verts: number[] = [];
        const colors: number[] = [];
        const index: number[] = [];
        track.forEach((p, i) => {
          const a = track[Math.max(0, i - 1)];
          const b = track[Math.min(SAMPLES, i + 1)];
          const n = V(a.z - b.z, 0, b.x - a.x).normalize().multiplyScalar(0.8);
          verts.push(p.x + n.x, p.y, p.z + n.z, p.x - n.x, p.y, p.z - n.z);
          const alpha = smooth(seg(p.x, -25, -9)); // fades out well behind the start
          colors.push(1, 1, 1, alpha, 1, 1, 1, alpha);
          if (i < SAMPLES) index.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
        });
        const geo = keep(new THREE.BufferGeometry());
        geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
        geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 4));
        geo.setIndex(index);
        const ribbon = new THREE.Mesh(geo, keep(new THREE.MeshBasicMaterial({ color: C.line, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide })));
        ribbon.renderOrder = 1;
        if (clean !== "body" && clean !== "electronics") scene.add(ribbon);
      }
      let startAt = 0;
      track.forEach((p, i) => {
        if (Math.abs(p.x) < Math.abs(track[startAt].x)) startAt = i;
      });
      const onTrack = (distance: number, out: T.Vector3) => {
        const f = Math.min(SAMPLES - 0.001, Math.max(0, startAt + distance / trackStep));
        const i = Math.floor(f);
        return out.copy(track[i]).lerp(track[i + 1], f - i);
      };
      const distanceTo = (x: number) => (track.findIndex((p) => p.x >= x) - startAt) * trackStep;
      // after the second weave the robot hops back exactly one weave, which looks identical
      const loopEnd = distanceTo(BEND_FROM + BEND_LENGTH * 2);
      const loopLength = loopEnd - distanceTo(BEND_FROM + BEND_LENGTH);

      // ── The robot ──
      const car = new THREE.Group();
      scene.add(car);

      // a soft shadow painted once and carried under the robot
      const shadowTex = keep(
        (() => {
          const cv = document.createElement("canvas");
          cv.width = 320;
          cv.height = 256;
          const g = cv.getContext("2d")!;
          const blob = (x: number, y: number, w: number, h: number, blur: number, alpha: number) => {
            g.filter = `blur(${blur}px)`;
            g.fillStyle = `rgba(20,30,25,${alpha})`;
            g.beginPath();
            g.roundRect(x - w / 2, y - h / 2, w, h, 18);
            g.fill();
          };
          blob(160, 128, 210, 80, 22, 0.2);
          for (const x of [160 - 64, 160 + 64]) for (const y of [128 - 70, 128 + 70]) blob(x, y, 64, 36, 9, 0.24);
          return new THREE.CanvasTexture(cv);
        })(),
      );
      const shadowMat = keep(new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
      const shadow = new THREE.Mesh(keep(new THREE.PlaneGeometry(32, 25.6)), shadowMat);
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = 0.07;
      shadow.renderOrder = 2;
      if (clean !== "electronics") car.add(shadow);

      const parts: Part[] = [];
      const addPart = (name: string, obj: T.Object3D, win: readonly [number, number], from: T.Vector3, spin = 1) => {
        if (!(clean === "electronics" && /Chassis|BO gear|Wheel/.test(name))) car.add(obj);
        const fromQ = new THREE.Quaternion().setFromEuler(
          new THREE.Euler((Math.random() - 0.5) * 1.6 * spin, (Math.random() - 0.5) * 1.6 * spin, (Math.random() - 0.5) * 1.2 * spin),
        );
        parts.push({ name, obj, win, homeP: obj.position.clone(), homeQ: obj.quaternion.clone(), fromP: obj.position.clone().add(from), fromQ: fromQ.multiply(obj.quaternion.clone()) });
        obj.visible = false;
        return obj;
      };
      const [bChassis, bMotor, bWheel] = STORY.build.map((b) => b.at);
      const [wUno, wDriver, wIr, wSonar, wWires] = STORY.wire.map((b) => b.at);

      // 01 · the body
      const outline = new THREE.Shape();
      const half: [number, number][] = [[-9, 3.6], [7, 3.6], [8.2, 2.8], [8.8, 2.8]];
      [...half, ...half.map(([x, z]) => [x, -z] as [number, number]).reverse()].forEach(([x, z], i) => (i ? outline.lineTo(x, z) : outline.moveTo(x, z)));
      const plate = new THREE.ExtrudeGeometry(outline, { depth: 0.36, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 2 });
      plate.rotateX(-Math.PI / 2);
      const chassis = mesh(plate, std(C.chassis, 0.6));
      chassis.position.set(0, DECK - 0.36, 0);
      addPart("Chassis plate · 180 × 72 mm", chassis, bChassis, V(0, 16, 0), 0.4);

      // four BO motors, shafts pointing out to the wheels
      const motorSpots: [number, number][] = [[1, -1], [1, 1], [-1, -1], [-1, 1]];
      motorSpots.forEach(([sx, sz], n) => {
        const m = new THREE.Group();
        const inner = models.motor_bo.clone(true);
        inner.rotation.x = Math.PI / 2; // the model's shaft stands upright; lay it sideways
        inner.scale.setScalar(1.0);
        m.add(inner);
        if (sx < 0) m.rotation.y = Math.PI; // rear motors face the other way
        m.position.set(sx * WHEEL_X, WHEEL_R, sz * MOTOR_Z);
        const a = bMotor[0] + n * 0.012;
        addPart("BO gear motor · 1:48", m, [a, a + 0.05], V(sx * 4, 9, sz * 8));
      });

      // four round wheels: a black tyre on a silver six-spoke rim, centred exactly on the motor shaft
      const tyreGeo = (() => {
        const side: [number, number][] = [[1.72, 0.84], [1.82, 0.98], [2.08, 1.06], [2.3, 1.02], [2.43, 0.9]];
        const tread: [number, number][] = [];
        for (const y of [0.62, 0.31, 0, -0.31, -0.62]) {
          tread.push([2.5, y + 0.11], [2.5, y + 0.045], [2.43, y + 0.025], [2.43, y - 0.025], [2.5, y - 0.045], [2.5, y - 0.11]);
        }
        const profile = [...side, ...tread, ...[...side].reverse().map(([r, y]) => [r, -y] as [number, number])].reverse();
        return keep(new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 72));
      })();
      const rubber = keep(new THREE.MeshStandardMaterial({ color: 0x1d2023, roughness: 0.88, side: THREE.DoubleSide }));
      const rimMat = keep(new THREE.MeshStandardMaterial({ color: 0xb4bac0, roughness: 0.35, metalness: 0.6, side: THREE.DoubleSide }));
      const darkMat = std(0x16181a, 0.6);
      const hubMat = std(0x7b828a, 0.3, 0.7);
      const wheelSpins: T.Group[] = [];
      motorSpots.forEach(([sx, sz], n) => {
        const spin = new THREE.Group(); // turns about the shaft (the z axis)
        const add = (geo: T.BufferGeometry, mat: T.Material, z = 0) => {
          const o = mesh(geo, mat);
          o.position.z = z;
          spin.add(o);
          return o;
        };
        add(tyreGeo, rubber).rotation.x = Math.PI / 2;
        add(new THREE.CylinderGeometry(1.74, 1.74, 1.72, 48, 1, true), rimMat).rotation.x = Math.PI / 2;
        add(new THREE.CylinderGeometry(1.72, 1.72, 0.16, 48), darkMat, sz * 0.3).rotation.x = Math.PI / 2;
        add(new THREE.TorusGeometry(1.63, 0.11, 10, 48), rimMat, sz * 0.84);
        for (let k = 0; k < 6; k++) {
          const angle = (k * Math.PI) / 3;
          const spoke = add(new RoundedBox(0.36, 1.3, 0.2, 2, 0.08), rimMat, sz * 0.7);
          spoke.position.set(-Math.sin(angle) * 0.96, Math.cos(angle) * 0.96, sz * 0.7);
          spoke.rotation.z = angle;
        }
        add(new THREE.CylinderGeometry(0.52, 0.52, 0.42, 24), hubMat, sz * 0.68).rotation.x = Math.PI / 2;
        add(new THREE.CylinderGeometry(0.2, 0.2, 0.16, 16), rimMat, sz * 0.93).rotation.x = Math.PI / 2;
        const sized = new THREE.Group();
        sized.add(spin);
        sized.scale.setScalar(WHEEL_R / 2.5); // 2.5 is the radius the shape above is drawn at
        const wheel = new THREE.Group();
        wheel.add(sized);
        wheel.position.set(sx * WHEEL_X, WHEEL_R, sz * WHEEL_Z); // same x and height as the motor's shaft
        wheelSpins.push(spin);
        const w = bWheel[0] + n * 0.012;
        addPart("Wheel · Ø 65 mm", wheel, [w, w + 0.054], V(sx * 3, 7, sz * 12));
      });
      // 02 · electronics
      const uno = (() => {
        const { g } = centred("arduino_uno");
        g.rotation.x = -Math.PI / 2; // the board lies flat
        const o = new THREE.Group();
        o.add(g);
        o.scale.setScalar(5.89);
        o.position.set(1.4, 0, 0);
        sitAt(o, DECK + 0.3);
        return o;
      })();
      addPart("Arduino UNO R3", uno, wUno, V(0, 14, 0), 0.6);

      const driver = (() => {
        const { g } = centred("l298n");
        const o = new THREE.Group();
        o.add(g);
        o.position.set(-5.8, 0, 0);
        sitAt(o, DECK);
        return o;
      })();
      addPart("L298N motor driver", driver, wDriver, V(-9, 11, 0), 0.6);

      // three IR line sensors hang off the front, their LEDs facing the line
      const irBar = new THREE.Group();
      irBar.add(mesh(new THREE.BoxGeometry(0.35, 0.5, 7.0), std(C.black, 0.5)));
      irBar.position.set(9.25, 3.0, 0);
      const irLeds: T.MeshStandardMaterial[] = [];
      SENSOR_Z.forEach((z) => {
        const { g } = centred("ir_sensor");
        g.rotation.z = Math.PI; // LEDs down
        const o = new THREE.Group();
        o.add(g);
        o.rotation.y = Math.PI / 2; // board faces forward
        const holder = new THREE.Group();
        holder.add(o);
        holder.scale.setScalar(4.4);
        holder.position.set(SENSOR_X - 0.2, 0, z);
        sitAt(holder, 0.9);
        irBar.add(holder);
        holder.position.sub(irBar.position);
        const lamp = keep(new THREE.MeshStandardMaterial({ color: 0x5a1f1f, emissive: 0x000000, roughness: 0.35 }));
        const bulb = mesh(new THREE.SphereGeometry(0.22, 16, 10), lamp);
        bulb.position.set(SENSOR_X - 0.1 - irBar.position.x, 5.9 - irBar.position.y, z);
        irBar.add(bulb);
        irLeds.push(lamp);
      });
      // the holders were placed in world space, then moved into the bar's space (above)
      addPart("IR line sensors ×3", irBar, wIr, V(12, 5, 0), 0.5);

      const sonar = (() => {
        const { g } = centred("ultrasonic");
        const o = new THREE.Group();
        o.add(g);
        o.rotation.y = Math.PI / 2; // faces forward
        const h = new THREE.Group();
        h.add(o);
        h.scale.setScalar(1.57);
        h.position.set(7.6, 0, 0);
        sitAt(h, DECK + 0.2);
        return h;
      })();
      addPart("HC-SR04 ultrasonic", sonar, wSonar, V(11, 8, 0));

      // jumper wires, drawn on progressively
      const wireDefs: { pts: [number, number, number][]; color: number }[] = [
        { pts: [[-7.2, 3.6, -2.0], [0, 6.6, -3.6], [5.6, 4.7, -4.4]], color: 0xe5484d },
        { pts: [[-7.2, 3.6, 2.0], [0, 6.4, 3.6], [5.6, 4.7, 4.4]], color: 0x1f2937 },
        { pts: [[-7.4, 3.6, -1.4], [-6.4, 5.6, -3.0], [-5.6, 4.7, -4.4]], color: 0xf2a33a },
        { pts: [[-7.4, 3.6, 1.4], [-6.4, 5.6, 3.0], [-5.6, 4.7, 4.4]], color: 0xa855f7 },
        { pts: [[-4.8, 3.6, -0.8], [-3, 6.2, -1.6], [-0.6, 4.1, -2.3]], color: 0x3b82f6 },
        { pts: [[-4.8, 3.6, 0.4], [-2.4, 6.6, -1.2], [0.4, 4.1, -2.3]], color: 0x22c55e },
        { pts: [[SENSOR_X, 5.4, -1.7], [9, 6.8, -2.6], [4.4, 6.2, -2.8], [3.4, 4.1, 2.3]], color: 0x22c3e6 },
        { pts: [[SENSOR_X, 5.4, 0], [9, 7.2, 0.4], [4.8, 6.6, 1.6], [2.6, 4.1, 2.3]], color: 0xf2c230 },
        { pts: [[SENSOR_X, 5.4, 1.7], [9, 6.8, 2.8], [5.2, 6.0, 2.8], [1.8, 4.1, 2.3]], color: 0xff6b35 },
        { pts: [[7.4, 4.6, -0.4], [5.6, 6.6, -1.8], [3.0, 4.1, -2.3]], color: 0xe5484d },
      ];
      const wires = wireDefs.map((d, i) => {
        const curve = new THREE.CatmullRomCurve3(d.pts.map((p) => V(...p)));
        const geo = keep(new THREE.TubeGeometry(curve, 64, 0.13, 8));
        const m = new THREE.Mesh(geo, std(d.color, 0.45));
        m.visible = false;
        car.add(m);
        const span = (wWires[1] - wWires[0]) * 0.42;
        const a = wWires[0] + (i / (wireDefs.length - 1)) * (wWires[1] - wWires[0] - span);
        return { m, geo, count: geo.index!.count, win: [a, a + span] as const };
      });

      // CAD overlays: move gizmo + dimension lines
      const gizmo = new THREE.Group();
      for (const [dir, color] of [[V(1, 0, 0), 0xe5484d], [V(0, 1, 0), 0x2fb36b], [V(0, 0, 1), 0x3b82f6]] as const) {
        const arrow = new THREE.ArrowHelper(dir, V(0, 0, 0), 3.6, color, 0.9, 0.5);
        (arrow.line.material as T.Material).depthTest = false;
        (arrow.cone.material as T.Material).depthTest = false;
        arrow.renderOrder = 10;
        keep(arrow);
        gizmo.add(arrow);
      }
      if (!clean) car.add(gizmo);
      const dimMat = keep(new THREE.LineBasicMaterial({ color: C.ink, transparent: true, opacity: 0 }));
      const dim = (a: T.Vector3, b: T.Vector3, tick: T.Vector3) => {
        const l = new THREE.LineSegments(
          keep(new THREE.BufferGeometry().setFromPoints([a, b, a.clone().sub(tick), a.clone().add(tick), b.clone().sub(tick), b.clone().add(tick)])),
          dimMat,
        );
        if (!clean) car.add(l);
      };
      dim(V(-9, 0.08, 9.6), V(9, 0.08, 9.6), V(0, 0, 0.5));
      dim(V(-11.6, 0.08, -3.6), V(-11.6, 0.08, 3.6), V(0.5, 0, 0));
      const dimAnchors = [V(0, 0.08, 9.6), V(-11.6, 0.08, 0)];

      // 03 · upload packets and the sonar ping
      const usbPort = V(-1.9, DECK + 1.4, -1.4);
      const uploadCurve = new THREE.CatmullRomCurve3([V(-34, 24, 14), V(-20, 17, 6), V(-9, 10, 1), usbPort]);
      const packetMat = keep(new THREE.MeshBasicMaterial({ color: C.orange }));
      const packetGeo = keep(new THREE.SphereGeometry(0.34, 12, 8));
      const packets = Array.from({ length: 18 }, () => {
        const p = new THREE.Mesh(packetGeo, packetMat);
        p.visible = false;
        car.add(p);
        return p;
      });
      const pingMat = keep(new THREE.MeshBasicMaterial({ color: 0x29abe2, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
      const pingGeo = keep(new THREE.RingGeometry(0.85, 1.0, 40));
      const pings = [0, 1].map(() => {
        const r = new THREE.Mesh(pingGeo, pingMat.clone());
        keep(r.material as T.Material);
        r.rotation.y = Math.PI / 2;
        r.visible = false;
        car.add(r);
        return r;
      });

      // ── Camera path ──
      type Key = { t: number; dir: T.Vector3; dist: number; target: T.Vector3 };
      const KEYS: Key[] = [
        { t: 0.0, dir: V(0.8, 0.62, 0.95), dist: 66, target: V(1, 2.5, 0) },
        { t: 0.24, dir: V(0.62, 0.55, 0.9), dist: 57, target: V(1, 3, 0) },
        { t: 0.4, dir: V(0.35, 0.95, 0.6), dist: 50, target: V(2.5, 3.5, 0) },
        { t: 0.56, dir: V(0.3, 0.75, 0.85), dist: 52, target: V(2.5, 3.5, 0) },
        { t: 0.74, dir: V(-0.35, 0.65, 0.95), dist: 55, target: V(1, 3.5, 0) },
        { t: 0.86, dir: V(0.2, 0.85, 0.85), dist: 62, target: V(6, 1.5, 0) },
        { t: 1.0, dir: V(0.8, 0.6, 0.75), dist: 62, target: V(5, 1.5, 0) },
      ];
      KEYS.forEach((k) => k.dir.normalize());
      const camDir = new THREE.Vector3();
      const camTarget = new THREE.Vector3();
      const poseAt = (t: number) => {
        let i = 0;
        while (i < KEYS.length - 2 && t > KEYS[i + 1].t) i++;
        const a = KEYS[i];
        const b = KEYS[i + 1];
        const f = smooth(seg(t, a.t, b.t));
        camDir.copy(a.dir).lerp(b.dir, f).normalize();
        camTarget.copy(a.target).lerp(b.target, f);
        return a.dist + (b.dist - a.dist) * f;
      };

      let W = 1;
      let H = 1;
      const layout = () => {
        W = host.clientWidth;
        H = host.clientHeight;
        renderer.setSize(W, H, false);
        canvas.style.width = `${W}px`;
        canvas.style.height = `${H}px`;
        camera.aspect = W / H;
        camera.setViewOffset(W, H, -W * 0.2, -H * 0.02, W, H);
        camera.updateProjectionMatrix();
      };
      layout();

      const tmp = new THREE.Vector3();
      const here = new THREE.Vector3();
      const ahead = new THREE.Vector3();
      let time = 0;
      let travelled = 0;
      let speed = 0;
      let rolled = 0; // wheel angle, kept separate so it never jumps when the drive loops
      let chase = 0; // 0 → 1 as the camera settles into its driving view
      let followX = 0;
      let followZ = 0;
      const chaseDir = new THREE.Vector3(0.42, 0.66, 0.92).normalize();
      const chaseTarget = new THREE.Vector3(11, 1.5, 0);

      const placeLabel = (el: HTMLSpanElement | null, world: T.Vector3 | null, opacity: number) => {
        if (!el) return;
        if (!world || opacity <= 0.01) {
          el.style.opacity = "0";
          return;
        }
        tmp.copy(world).project(camera);
        el.style.opacity = String(opacity);
        el.style.transform = `translate(${((tmp.x + 1) / 2) * W}px, ${((1 - tmp.y) / 2) * H}px) translate(-50%, -50%)`;
      };

      const step = (dt: number, t: number) => {
        time += dt;

        // parts fly in and click into place
        let active: Part | null = null;
        for (const p of parts) {
          const k = seg(t, p.win[0], p.win[1]);
          p.obj.visible = k > 0;
          if (k > 0) {
            p.obj.position.lerpVectors(p.fromP, p.homeP, easeOutBack(k));
            p.obj.quaternion.slerpQuaternions(p.fromQ, p.homeQ, easeOutCubic(k));
            if (t < p.win[1] + 0.004) active = p;
          }
        }
        for (const w of wires) {
          const k = seg(t, w.win[0], w.win[1]);
          w.m.visible = k > 0;
          w.geo.setDrawRange(0, Math.floor((easeOutCubic(k) * w.count) / 6) * 6);
        }

        const buildActive = t < STORY.stepAt[1] && active;
        gizmo.visible = !!buildActive;
        if (buildActive) gizmo.position.copy(active!.obj.position).add(tmp.set(0, 3.2, 0));
        const dimO = seg(t, 0.07, 0.11) * (1 - seg(t, 0.25, 0.29));
        dimMat.opacity = dimO * 0.8;

        // code: upload, wake up, follow the line
        const up = seg(t, STORY.code.upload[0], STORY.code.upload[1]);
        const src = sourceRef?.current;
        if (up > 0 && up < 1 && src) {
          const r = src.getBoundingClientRect();
          const hr = host.getBoundingClientRect();
          if (r.width > 0) {
            const depth = tmp.copy(usbPort).applyMatrix4(car.matrixWorld).project(camera).z;
            const a = uploadCurve.points[0]
              .set(((r.right - hr.left) / W) * 2 - 1, -(((r.top + r.height * 0.35 - hr.top) / H) * 2 - 1), depth)
              .unproject(camera);
            car.worldToLocal(a);
            uploadCurve.points[1].lerpVectors(a, usbPort, 0.35).add(tmp.set(0, 6, 0));
            uploadCurve.points[2].lerpVectors(a, usbPort, 0.72).add(tmp.set(0, 3.6, 0));
          }
        }
        packets.forEach((p, i) => {
          const u = (i / packets.length + time * 0.9) % 1;
          p.visible = up > 0 && up < 1;
          uploadCurve.getPoint(u, p.position);
          p.scale.setScalar(Math.sin(Math.PI * u) * 1.1 + 0.1);
        });
        const alive = t >= STORY.code.upload[1] - 0.005;
        pings.forEach((r, i) => {
          const ph = (time * 1.4 + i * 0.5) % 1;
          r.visible = alive;
          r.position.set(9.6 + ph * 6, DECK + 1.4, 0);
          r.scale.setScalar(1 + ph * 2.6);
          (r.material as T.MeshBasicMaterial).opacity = (1 - ph) * 0.5;
        });

        // drive on the line once the code is on the board
        const driving = t >= STORY.code.drive[0];
        const before = travelled;
        if (driving) {
          speed += (DRIVE_SPEED - speed) * Math.min(1, dt * 2.6);
          travelled += speed * dt;
        } else {
          speed = 0;
          travelled = 0;
        }
        rolled += (travelled - before) / WHEEL_R;
        if (travelled > loopEnd) {
          travelled -= loopLength;
          followX -= BEND_LENGTH;
        }
        onTrack(travelled, here);
        onTrack(travelled + SENSOR_X, ahead);
        const wobble = Math.sin(rolled * 1.1) * 0.07 * (speed / DRIVE_SPEED);
        car.position.set(here.x, 0, here.z);
        car.rotation.y = -Math.atan2(ahead.z - here.z, ahead.x - here.x) + wobble;
        for (const spin of wheelSpins) spin.rotation.z = -rolled;
        car.updateMatrixWorld();
        floor.position.x = Math.round(here.x / 2) * 2;

        // each indicator lights while its sensor is over the line
        irLeds.forEach((m, i) => {
          let on = false;
          if (alive) {
            car.localToWorld(tmp.set(SENSOR_X, 0, SENSOR_Z[i]));
            const from = Math.max(0, startAt + Math.floor(travelled / trackStep));
            for (let j = from; j <= Math.min(SAMPLES, from + Math.ceil(16 / trackStep)) && !on; j++) {
              on = Math.hypot(track[j].x - tmp.x, track[j].z - tmp.z) < 0.9;
            }
          }
          m.emissive.setHex(on ? 0xff3b30 : 0x000000);
          m.emissiveIntensity = 2;
        });

        // camera follows the story, then settles into a view for the drive
        const storyDist = poseAt(Math.min(t, STORY.code.drive[0]));
        chase += ((driving ? 1 : 0) - chase) * Math.min(1, dt * 1.8);
        camDir.lerp(chaseDir, chase).normalize();
        camTarget.lerp(chaseTarget, chase);
        const dist = storyDist + (DRIVE_VIEW - storyDist) * chase;
        camDir.applyAxisAngle(tmp.set(0, 1, 0), Math.sin(time * 0.5) * 0.04 * (1 - chase));
        followX += (car.position.x - followX) * Math.min(1, dt * 1.6);
        followZ += (car.position.z - followZ) * Math.min(1, dt * 2.2);
        camTarget.x += followX;
        camTarget.z += followZ;
        camera.position.copy(camDir).multiplyScalar(dist).add(camTarget);
        camera.lookAt(camTarget);
        scene.fog = scene.fog ?? new THREE.Fog(BACKDROP, 80, 220);
        (scene.fog as T.Fog).near = dist + 14;
        (scene.fog as T.Fog).far = dist + 130;
        shadowMat.opacity = seg(t, STORY.build[0].at[0], STORY.build[0].at[1]);

        renderer.render(scene, camera);

        const labels = labelRefs.current;
        placeLabel(labels[0], active ? car.localToWorld(active.obj.position.clone().add(V(0, 5, 0))) : null, active && t < STORY.stepAt[2] ? 1 : 0);
        if (labels[0] && active) labels[0].textContent = active.name;
        placeLabel(labels[1], car.localToWorld(dimAnchors[0].clone()), dimO);
        placeLabel(labels[2], car.localToWorld(dimAnchors[1].clone()), dimO);
      };

      // prepare every material and shape now, so the first frame is not slow
      camera.position.set(50, 40, 60);
      camera.lookAt(0, 2, 0);
      scene.fog = new THREE.Fog(BACKDROP, 80, 220);
      parts.forEach((p) => (p.obj.visible = true));
      wires.forEach((w) => (w.m.visible = true));
      [...packets, ...pings].forEach((o) => (o.visible = true));
      renderer.render(scene, camera);

      onFrameApi({
        advance: (dt, p) => {
          progressRef.current = p;
          step(dt, p);
        },
      });

      teardown = () => {
        disposables.forEach((d) => d.dispose());
        renderer.dispose();
        canvas.remove();
      };
    };

    void start();
    return () => {
      disposed = true;
      teardown();
    };
  }, [progressRef, sourceRef, onFrameApi, modelBase]);

  const pill =
    "pointer-events-none absolute left-0 top-0 whitespace-nowrap rounded-[8px] border border-wb-line bg-white/95 px-2 py-1 font-key text-[11px] text-wb-ink-2 shadow-sm opacity-0";
  return (
    <div ref={hostRef} className={className} aria-hidden>
      <span ref={(el) => void (labelRefs.current[0] = el)} className={`${pill} text-wb-ink`} />
      <span ref={(el) => void (labelRefs.current[1] = el)} className={pill}>
        180 mm
      </span>
      <span ref={(el) => void (labelRefs.current[2] = el)} className={pill}>
        72 mm
      </span>
    </div>
  );
}
