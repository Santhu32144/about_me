import * as THREE from "three";
import type { VehicleKind } from "./physics";

/** Both vehicles are drawn from code. Length runs along z, with the front at +z. */

export type VehicleModel = {
  group: THREE.Group;
  /** Everything above the wheels; it leans in corners and dips under braking. */
  shell: THREE.Group;
  wheels: { spin: THREE.Object3D; steer?: THREE.Object3D; radius: number }[];
  brake: THREE.MeshStandardMaterial;
  headlight: THREE.Vector3;
};

const std = (color: string, o: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.15, ...o });

/** Extrudes a side profile, given as [z, y] points, to the given width. */
const slab = (points: [number, number][], width: number, mat: THREE.Material, bevel = 0.07) => {
  const s = new THREE.Shape(points.map(([z, y]) => new THREE.Vector2(z, y)));
  const g = new THREE.ExtrudeGeometry(s, { depth: width - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3 });
  g.translate(0, 0, -(width - bevel * 2) / 2);
  g.rotateY(-Math.PI / 2);
  const m = new THREE.Mesh(g, mat);
  m.castShadow = true;
  return m;
};

const box = (w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  return m;
};

const plate = (text: string) => {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 72;
  const x = c.getContext("2d")!;
  x.fillStyle = "#f3f1ea";
  x.fillRect(0, 0, 256, 72);
  x.strokeStyle = "#11131a";
  x.lineWidth = 6;
  x.strokeRect(5, 5, 246, 62);
  x.fillStyle = "#11131a";
  x.font = "800 46px Archivo, sans-serif";
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.fillText(text, 128, 39);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.175), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.25 }));
};

const wheel = (radius: number, width: number, hubColor: string) => {
  const spin = new THREE.Group();
  const tyre = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 20), std("#0b0c10", { roughness: 0.9 }));
  tyre.rotation.z = Math.PI / 2;
  tyre.castShadow = true;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.58, radius * 0.58, width + 0.03, 10), std(hubColor, { metalness: 0.5 }));
  hub.rotation.z = Math.PI / 2;
  spin.add(tyre, hub);
  // Spokes make the spin visible
  for (let i = 0; i < 3; i++) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(width + 0.05, radius * 1.05, radius * 0.16), std("#2a2f3d"));
    s.rotation.x = (i / 3) * Math.PI;
    spin.add(s);
  }
  return spin;
};

const makeCar = (): VehicleModel => {
  const group = new THREE.Group();
  const shell = new THREE.Group();
  const paint = std("#ffa52e", { roughness: 0.32, metalness: 0.05, emissive: "#ff8a10", emissiveIntensity: 0.1 });
  const dark = std("#10131d", { roughness: 0.6 });
  const glass = std("#1b2b45", { roughness: 0.08, metalness: 0.6, emissive: "#16314f", emissiveIntensity: 0.35 });
  const lamp = std("#fff3d6", { emissive: "#ffe6b0", emissiveIntensity: 2.4 });
  const brake = std("#5c0f12", { emissive: "#ff2b2b", emissiveIntensity: 0.7 });

  shell.add(slab([[-1.98, 0.42], [-2.02, 0.98], [-1.62, 1.06], [0.72, 1.02], [1.72, 0.86], [2.0, 0.66], [2.0, 0.42]], 1.82, paint, 0.1));
  shell.add(slab([[-1.72, 1.03], [-1.28, 1.6], [0.2, 1.62], [0.98, 1.03]], 1.56, glass, 0.06));
  shell.add(slab([[-1.36, 1.58], [-1.26, 1.7], [0.12, 1.71], [0.3, 1.6]], 1.6, paint, 0.04));
  // Pillars, sills, bumpers
  for (const s of [-1, 1]) {
    const p = box(0.07, 0.66, 0.1, s * 0.77, 1.33, -0.52, paint);
    shell.add(p, box(0.1, 0.12, 2.0, s * 0.9, 0.42, 0, dark));
    shell.add(box(0.44, 0.14, 0.08, s * 0.6, 0.76, 2.0, lamp), box(0.46, 0.13, 0.08, s * 0.6, 0.86, -2.09, brake));
    shell.add(box(0.2, 0.13, 0.14, s * 1.0, 1.12, 0.62, dark));
  }
  shell.add(box(1.66, 0.2, 0.16, 0, 0.42, 2.06, dark), box(1.66, 0.2, 0.16, 0, 0.44, -2.06, dark));
  shell.add(box(1.5, 0.06, 0.36, 0, 1.34, -1.86, dark));
  for (const s of [-1, 1]) shell.add(box(0.06, 0.3, 0.2, s * 0.58, 1.2, -1.8, dark));
  const back = plate("SANTHU");
  back.position.set(0, 0.68, -2.14);
  back.rotation.y = Math.PI;
  shell.add(back);
  group.add(shell);

  const wheels: VehicleModel["wheels"] = [];
  for (const [x, z, front] of [[-0.86, 1.28, 1], [0.86, 1.28, 1], [-0.86, -1.24, 0], [0.86, -1.24, 0]]) {
    const steer = new THREE.Group();
    const spin = wheel(0.4, 0.3, "#c9ced9");
    steer.position.set(x, 0.4, z);
    steer.add(spin);
    group.add(steer);
    wheels.push({ spin, steer: front ? steer : undefined, radius: 0.4 });
  }
  return { group, shell, wheels, brake, headlight: new THREE.Vector3(0, 0.8, 2.1) };
};

const makeAuto = (): VehicleModel => {
  const group = new THREE.Group();
  const shell = new THREE.Group();
  const green = std("#1fa257", { roughness: 0.4, emissive: "#0c7a3c", emissiveIntensity: 0.12 });
  const yellow = std("#ffc81f", { roughness: 0.55, emissive: "#ffae00", emissiveIntensity: 0.1 });
  const dark = std("#12141c", { roughness: 0.7 });
  const glass = std("#7fa6c9", { roughness: 0.05, transparent: true, opacity: 0.28, depthWrite: false });
  const seat = std("#5a2330", { roughness: 0.9 });
  const lamp = std("#fff3d6", { emissive: "#ffe6b0", emissiveIntensity: 2.6 });
  const brake = std("#5c0f12", { emissive: "#ff2b2b", emissiveIntensity: 0.7 });

  // Lower tub, tapering to the single front wheel
  shell.add(slab([[-1.38, 0.38], [-1.42, 1.0], [-0.55, 1.02], [-0.5, 0.52], [0.42, 0.5], [0.46, 0.42]], 1.44, green, 0.06));
  shell.add(slab([[0.36, 0.42], [0.42, 1.08], [0.82, 1.06], [1.16, 0.72], [1.18, 0.5]], 0.96, green, 0.1));
  // Canopy
  shell.add(slab([[-1.46, 1.0], [-1.5, 1.86], [-1.34, 2.06], [0.34, 2.1], [0.6, 1.98], [0.56, 1.92], [0.3, 2.0], [-1.28, 1.96], [-1.38, 1.8], [-1.36, 1.0]], 1.5, yellow, 0.03));
  for (const s of [-1, 1]) {
    shell.add(box(0.06, 0.98, 0.7, s * 0.72, 1.5, -1.06, yellow));
    const post = box(0.05, 0.98, 0.05, s * 0.62, 1.5, 0.5, dark);
    post.rotation.x = 0.16;
    shell.add(post);
    shell.add(box(0.05, 0.05, 1.1, s * 0.7, 1.2, -0.2, dark));
    shell.add(box(0.16, 0.12, 0.07, s * 0.52, 0.8, -1.5, brake));
    shell.add(box(0.12, 0.1, 0.05, s * 0.66, 1.52, 0.72, dark));
  }
  // Rear window, and the black trim every auto here seems to have
  const pane = std("#141a28", { roughness: 0.2, metalness: 0.4 });
  shell.add(box(1.0, 0.42, 0.05, 0, 1.52, -1.52, pane), box(1.54, 0.07, 0.07, 0, 1.03, -1.5, dark));
  for (const s of [-1, 1]) shell.add(box(0.05, 0.36, 0.42, s * 0.752, 1.56, -1.04, pane));
  shell.add(box(1.3, 0.12, 0.12, 0, 0.42, -1.5, dark));
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.84), glass);
  screen.position.set(0, 1.52, 0.5);
  screen.rotation.x = 0.16;
  shell.add(screen);
  shell.add(box(1.3, 0.16, 0.5, 0, 0.92, -0.86, seat), box(1.3, 0.56, 0.14, 0, 1.22, -1.2, seat));
  shell.add(box(0.6, 0.14, 0.4, 0, 0.86, 0.02, seat));
  const bar = box(0.7, 0.05, 0.05, 0, 1.18, 0.4, dark);
  shell.add(bar);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), lamp);
  head.position.set(0, 0.86, 1.08);
  head.scale.z = 0.6;
  shell.add(head);
  const back = plate("SANTHU");
  back.position.set(0, 0.6, -1.5);
  back.rotation.y = Math.PI;
  shell.add(back);
  group.add(shell);

  const wheels: VehicleModel["wheels"] = [];
  const steer = new THREE.Group();
  const front = wheel(0.32, 0.17, "#d9dde6");
  steer.position.set(0, 0.32, 1.02);
  steer.add(front);
  const guard = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.26, 16, 1, true, -Math.PI / 2, Math.PI), std("#1c8a4b", { side: THREE.DoubleSide }));
  guard.rotation.z = Math.PI / 2;
  guard.rotation.y = 0;
  steer.add(guard);
  group.add(steer);
  wheels.push({ spin: front, steer, radius: 0.32 });
  for (const s of [-1, 1]) {
    const w = wheel(0.32, 0.18, "#d9dde6");
    w.position.set(s * 0.64, 0.32, -0.95);
    group.add(w);
    wheels.push({ spin: w, radius: 0.32 });
  }
  return { group, shell, wheels, brake, headlight: new THREE.Vector3(0, 0.86, 1.2) };
};

export const makeVehicle = (kind: VehicleKind) => (kind === "car" ? makeCar() : makeAuto());
