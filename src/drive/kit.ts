import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** Small helpers for building the city out of simple shapes. */

export const AMBER = "#ffb547";
export const SIGNAL = "#3ddbd9";
export const FOG = "#0b1224";
export const FONT = "Archivo, system-ui, sans-serif";

export const std = (color: string, o: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0.05, ...o });

export const canvasTexture = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  draw(el.getContext("2d")!);
  const t = new THREE.CanvasTexture(el);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};

export const photo = (url: string) => {
  const t = new THREE.TextureLoader().load(url);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};

/** A word on a transparent plane, `height` units tall. */
export const wordMesh = (text: string, height: number, mat: (t: THREE.Texture) => THREE.Material) => {
  const px = 150;
  const font = `expanded 800 ${px}px ${FONT}`;
  const probe = document.createElement("canvas").getContext("2d")!;
  probe.font = font;
  const w = Math.ceil(probe.measureText(text).width) + 24;
  const h = Math.round(px * 1.2);
  const t = canvasTexture(w, h, (c) => {
    c.font = font;
    c.textBaseline = "middle";
    c.fillStyle = "#fff";
    c.fillText(text, 12, h / 2 + px * 0.02);
  });
  return new THREE.Mesh(new THREE.PlaneGeometry((height * w) / h, height), mat(t));
};

/** Flat strip that follows a curve. `side` shifts it sideways. */
export const strip = (curve: THREE.Curve<THREE.Vector3>, width: number, y: number, n: number, side = 0) => {
  const pos: number[] = [];
  const nor: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const len = curve.getLength();
  for (let i = 0; i <= n; i++) {
    const p = curve.getPointAt(i / n);
    const t = curve.getTangentAt(i / n);
    for (const s of [-1, 1]) {
      const o = side + (s * width) / 2;
      pos.push(p.x + t.z * o, y, p.z - t.x * o);
      nor.push(0, 1, 0);
      uv.push((s + 1) / 2, (i / n) * len);
    }
    if (i < n) {
      const a = i * 2;
      idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
};

/** Joins static meshes that share a material, to keep draw calls down. Anything marked `live` is left alone. */
export const bake = (group: THREE.Object3D) => {
  group.updateMatrixWorld(true);
  const inv = group.matrixWorld.clone().invert();
  const byMat = new Map<THREE.Material, { geos: THREE.BufferGeometry[]; cast: boolean }>();
  const gone: THREE.Mesh[] = [];
  group.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || Array.isArray(m.material)) return;
    for (let q: THREE.Object3D | null = m; q && q !== group; q = q.parent) if (q.userData.live) return;
    let g = m.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld));
    if (g.index) g = g.toNonIndexed();
    for (const k of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(k)) g.deleteAttribute(k);
    g.clearGroups();
    const e = byMat.get(m.material) ?? { geos: [], cast: false };
    e.geos.push(g);
    e.cast ||= m.castShadow;
    byMat.set(m.material, e);
    gone.push(m);
  });
  gone.forEach((m) => {
    m.removeFromParent();
    m.geometry.dispose();
  });
  byMat.forEach((e, mat) => {
    const m = new THREE.Mesh(mergeGeometries(e.geos), mat);
    m.castShadow = e.cast;
    m.receiveShadow = true;
    group.add(m);
  });
};

type Rot = [number, number, number];

export const kit = (parent: THREE.Object3D) => {
  const add = (g: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, rot: Rot = [0, 0, 0], live = false) => {
    const m = new THREE.Mesh(g, mat);
    m.position.set(x, y, z);
    m.rotation.set(...rot);
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData.live = live;
    parent.add(m);
    return m;
  };
  return {
    add,
    box: (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number, rot?: Rot, live?: boolean) =>
      add(new THREE.BoxGeometry(w, h, d), mat, x, y, z, rot, live),
    tube: (r1: number, r2: number, h: number, mat: THREE.Material, x: number, y: number, z: number, seg = 16, rot?: Rot, live?: boolean) =>
      add(new THREE.CylinderGeometry(r1, r2, h, seg), mat, x, y, z, rot, live),
  };
};

export const disposeTree = (root: THREE.Object3D) =>
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    m.geometry?.dispose();
    const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
    mats.forEach((x) => {
      for (const v of Object.values(x)) if (v instanceof THREE.Texture) v.dispose();
      x.dispose();
    });
  });
